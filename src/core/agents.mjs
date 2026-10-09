/**
 * Launch commands for the two agents, the in-app counterpart of
 * .oktober/bin/launch/{boss,manager}.bat: same kickoff prompts, same PATH
 * additions as paths.bat, plus model and effort from the owner's settings.
 *
 * Returns argument arrays only; nothing here goes through a shell.
 */
import { delimiter } from 'node:path';
import { extraBinDirs, which } from '../vendor/oktober-lib/doctor.mjs';

export const AGENTS = ['claude', 'codex'];

// Identical to the hub launchers (boss.bat / manager.bat).
export const KICKOFF = {
  claude: 'Oktober kickoff: you are the Boss half. Follow the Kickoff section in CLAUDE.md now.',
  codex: 'Oktober kickoff: you are the Manager half. Follow the Kickoff section in AGENTS.md now.',
};

const LABEL = { claude: 'Claude Code („claude“)', codex: 'Codex („codex“)' };

// Variables of the Electron host that must not leak into the agents' Node processes.
const STRIP_ENV = ['ELECTRON_RUN_AS_NODE', 'ELECTRON_NO_ATTACH_CONSOLE', 'NODE_OPTIONS', 'npm_lifecycle_event', 'npm_lifecycle_script', 'INIT_CWD'];

/** process.env plus the install folders paths.bat adds, minus Electron internals. */
export function agentEnv(base = process.env) {
  const env = { ...base };
  for (const k of STRIP_ENV) delete env[k];
  // Session markers of a surrounding Claude Code (e.g. the app started from a
  // terminal that runs Claude) would make the agent think it is a child session.
  for (const k of Object.keys(env)) if (/^(CLAUDECODE$|CLAUDE_CODE_|CLAUDE_PID$|CLAUDE_EFFORT$)/.test(k)) delete env[k];
  const pathKey = Object.keys(env).find((k) => k.toUpperCase() === 'PATH') || 'PATH';
  const parts = String(env[pathKey] || '').split(delimiter).filter(Boolean);
  for (const dir of extraBinDirs(env)) if (!parts.includes(dir)) parts.push(dir);
  env[pathKey] = parts.join(delimiter);
  // Like Windows Terminal: no TERM on Windows, but announce 24-bit colour (xterm.js renders it).
  env.COLORTERM = env.COLORTERM || 'truecolor';
  return env;
}

/**
 * @returns {{ agent, file, args, env, cwd, model, effort } | { agent, missing: true, error: string, model, effort }}
 */
export function buildLaunch(agent, { root, settings, env = process.env, find = which }) {
  if (!AGENTS.includes(agent)) throw new Error(`Unbekannter Agent „${agent}“.`);
  const cfg = settings.agents[agent];
  const runEnv = agentEnv(env);
  const file = find(agent, runEnv);
  if (!file) {
    return { agent, missing: true, model: cfg.model, effort: cfg.effort, error: `${LABEL[agent]} wurde nicht gefunden. Bitte im Oktober-Ordner einrichten.bat ausführen.` };
  }
  if (!/\.exe$/i.test(file) && process.platform === 'win32') {
    // A .cmd/.bat shim would need cmd.exe and its quoting rules; refuse instead of guessing.
    return { agent, missing: true, model: cfg.model, effort: cfg.effort, error: `${LABEL[agent]} liegt nur als Skript vor (${file}). Bitte mit einrichten.bat neu installieren.` };
  }

  let args;
  if (agent === 'claude') {
    args = ['--model', cfg.model, '--effort', cfg.effort, KICKOFF.claude];
    if (cfg.subagentModel) runEnv.CLAUDE_CODE_SUBAGENT_MODEL = cfg.subagentModel;
  } else {
    // -c values are TOML; bare words fall back to strings, so no quotes are needed.
    args = ['-m', cfg.model, '-c', `model_reasoning_effort=${cfg.effort}`];
    // D-016: the owner is often away; with full access Codex never stops at an approval prompt.
    if (cfg.fullAccess) args.push('--ask-for-approval', 'never', '--sandbox', 'danger-full-access');
    if (cfg.subagentModel) args.push('-c', `agents.default_subagent_model=${cfg.subagentModel}`);
    args.push(KICKOFF.codex);
  }
  return { agent, file, args, env: runEnv, cwd: root, model: cfg.model, effort: cfg.effort };
}
