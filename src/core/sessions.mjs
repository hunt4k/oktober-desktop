/**
 * Agent sessions: one pseudo-terminal per agent (node-pty / ConPTY).
 *
 * States (AgentSession in src/contract.md): missing → stopped → starting
 * (spawned, no output yet) → running (has printed) → exited | stopped.
 * `busy` = output within the last BUSY_MS.
 *
 * Process-tree policy: stop, restart, project switch and quit end the agent
 * and every child (`taskkill /T /F` on Windows). start() refuses while an old
 * process for the same agent is still alive.
 */
import { execFile, execFileSync } from 'node:child_process';
import { EventEmitter } from 'node:events';
import { isoLocal } from '../vendor/oktober-lib/bus.mjs';
import { AGENTS } from './agents.mjs';

const BUFFER_LIMIT = 200_000;
const BUSY_MS = 4000;
const STOP_GRACE_MS = 3000;

/** End a process and all its children. Resolves when taskkill returned (or on non-Windows after SIGTERM). */
export function killTree(pid, { platform = process.platform, run = execFile } = {}) {
  return new Promise((resolve) => {
    if (!pid) return resolve(false);
    if (platform === 'win32') {
      run('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true }, () => resolve(true));
    } else {
      try {
        process.kill(-pid, 'SIGTERM');
      } catch {
        try {
          process.kill(pid, 'SIGTERM');
        } catch {}
      }
      resolve(true);
    }
  });
}

const clampInt = (v, lo, hi) => {
  const n = Math.trunc(Number(v));
  if (!Number.isFinite(n) || n < lo || n > hi) throw new Error(`Ungültige Terminalgröße (${v}).`);
  return n;
};

export class SessionManager extends EventEmitter {
  /**
   * @param {object} deps
   * @param {(file: string, args: string[], opts: object) => object} deps.spawn node-pty's spawn (injectable for tests)
   * @param {(pid: number) => Promise<boolean>} [deps.kill]
   * @param {() => Date} [deps.now]
   */
  constructor({ spawn, kill = killTree, now = () => new Date() }) {
    super();
    this.spawnPty = spawn;
    this.kill = kill;
    this.now = now;
    this.size = Object.fromEntries(AGENTS.map((a) => [a, { cols: 120, rows: 32 }]));
    this.s = Object.fromEntries(AGENTS.map((a) => [a, this.#blank(a)]));
    this.busyTimer = setInterval(() => this.#checkBusy(), 1000);
    this.busyTimer.unref?.();
  }

  #blank(agent, prev = {}) {
    return {
      agent,
      state: 'stopped',
      busy: false,
      pid: null,
      startedAt: null,
      exitCode: null,
      model: prev.model || '',
      effort: prev.effort || '',
      error: null,
      // private
      pty: null,
      buffer: prev.buffer || '',
      lastOutput: 0,
      cursor: 0, // characters emitted by this session so far (snapshot/onData alignment)
      stopping: false,
      exited: null,
    };
  }

  #public(s) {
    const { pty, buffer, lastOutput, cursor, stopping, exited, ...pub } = s;
    return { ...pub };
  }

  #emitStatus(s) {
    this.emit('status', this.#public(s));
  }

  #need(agent) {
    if (!AGENTS.includes(agent)) throw new Error(`Unbekannter Agent „${agent}“.`);
    return this.s[agent];
  }

  list() {
    return AGENTS.map((a) => this.#public(this.s[a]));
  }

  get(agent) {
    return this.#public(this.#need(agent));
  }

  buffer(agent) {
    return this.#need(agent).buffer;
  }

  /**
   * Buffer plus the cursor at its end. A renderer subscribes to `data` first,
   * then takes the snapshot and appends only the chunk parts past `cursor`.
   */
  snapshot(agent) {
    const s = this.#need(agent);
    return { data: s.buffer, cursor: s.cursor, startedAt: s.startedAt };
  }

  /** Start from a launch spec (agents.mjs buildLaunch). */
  start(launch) {
    const s = this.#need(launch.agent);
    if (s.pty) throw new Error(`${launch.agent === 'claude' ? 'Claude' : 'Codex'} läuft bereits.`);
    s.model = launch.model;
    s.effort = launch.effort;
    if (launch.missing) {
      Object.assign(s, { state: 'missing', error: launch.error, pid: null, busy: false });
      this.#emitStatus(s);
      return this.#public(s);
    }
    let pty;
    try {
      pty = this.spawnPty(launch.file, launch.args, {
        name: 'xterm-256color',
        cols: this.size[launch.agent].cols,
        rows: this.size[launch.agent].rows,
        cwd: launch.cwd,
        env: launch.env,
        useConpty: true,
      });
    } catch (err) {
      Object.assign(s, { state: 'exited', exitCode: null, error: `Start fehlgeschlagen: ${err.message}`, pid: null, busy: false });
      this.#emitStatus(s);
      return this.#public(s);
    }
    Object.assign(s, {
      state: 'starting',
      busy: false,
      pid: pty.pid,
      startedAt: isoLocal(this.now()),
      exitCode: null,
      error: null,
      pty,
      stopping: false,
      lastOutput: 0,
      cursor: 0,
      buffer: '', // a new session starts with an empty screen
    });
    s.exited = new Promise((resolve) => {
      pty.onExit(({ exitCode }) => {
        const wasStopping = s.stopping;
        Object.assign(s, { pty: null, pid: null, busy: false, exitCode, state: wasStopping ? 'stopped' : 'exited' });
        if (!wasStopping && exitCode !== 0) s.error = `Beendet mit Code ${exitCode}.`;
        this.#emitStatus(s);
        resolve();
      });
    });
    pty.onData((chunk) => {
      s.buffer = (s.buffer + chunk).slice(-BUFFER_LIMIT);
      s.cursor += chunk.length;
      s.lastOutput = Date.now();
      const changed = s.state === 'starting' || !s.busy;
      if (s.state === 'starting') s.state = 'running';
      s.busy = true;
      this.emit('data', s.agent, chunk, s.cursor);
      if (changed) this.#emitStatus(s);
    });
    this.#emitStatus(s);
    return this.#public(s);
  }

  /** Raw terminal input (keys from xterm or composer text). */
  write(agent, data) {
    const s = this.#need(agent);
    if (!s.pty || !['starting', 'running'].includes(s.state)) throw new Error(`${agent === 'claude' ? 'Claude' : 'Codex'} läuft nicht.`);
    s.pty.write(String(data));
    return true;
  }

  resize(agent, cols, rows) {
    const c = clampInt(cols, 10, 500);
    const r = clampInt(rows, 5, 200);
    const s = this.#need(agent);
    this.size[agent] = { cols: c, rows: r }; // a new session starts with the last known size
    if (s.pty) {
      try {
        s.pty.resize(c, r);
      } catch {
        // the process may have just exited
      }
    }
    return true;
  }

  /** End the agent and its process tree; resolves when it is gone. */
  async stop(agent) {
    const s = this.#need(agent);
    if (!s.pty) {
      if (s.state !== 'missing') {
        Object.assign(s, { state: 'stopped', busy: false });
        this.#emitStatus(s);
      }
      return this.#public(s);
    }
    s.stopping = true;
    const pid = s.pid;
    const exited = s.exited;
    await this.kill(pid);
    const gone = await Promise.race([exited.then(() => true), new Promise((r) => setTimeout(() => r(false), STOP_GRACE_MS))]);
    if (!gone && s.pty) {
      try {
        s.pty.kill();
      } catch {
        // node-pty throws if the process already died; nothing left to end
      }
      Object.assign(s, { pty: null, pid: null, busy: false, state: 'stopped' });
      this.#emitStatus(s);
    }
    return this.#public(s);
  }

  async restart(launch) {
    await this.stop(launch.agent);
    return this.start(launch);
  }

  async stopAll() {
    await Promise.all(AGENTS.map((a) => this.stop(a)));
  }

  /** Forget output and errors, e.g. when another project opens. */
  reset() {
    for (const a of AGENTS) {
      if (this.s[a].pty) throw new Error('Erst alle Agenten stoppen.');
      this.s[a] = this.#blank(a);
      this.#emitStatus(this.s[a]);
    }
  }

  /** Last resort on process exit (no awaiting possible): end every live tree synchronously. */
  killAllSync() {
    for (const a of AGENTS) {
      const pid = this.s[a].pid;
      if (!pid) continue;
      try {
        if (process.platform === 'win32') execFileSync('taskkill', ['/PID', String(pid), '/T', '/F'], { windowsHide: true, stdio: 'ignore', timeout: 5000 });
        else process.kill(pid, 'SIGKILL');
      } catch {
        // already gone
      }
    }
  }

  running() {
    return AGENTS.filter((a) => this.s[a].pty);
  }

  #checkBusy() {
    const t = Date.now();
    for (const a of AGENTS) {
      const s = this.s[a];
      if (s.busy && t - s.lastOutput > BUSY_MS) {
        s.busy = false;
        this.#emitStatus(s);
      }
    }
  }

  dispose() {
    clearInterval(this.busyTimer);
  }
}
