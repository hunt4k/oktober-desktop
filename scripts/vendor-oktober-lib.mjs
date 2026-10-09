#!/usr/bin/env node
/**
 * Copy the reviewed Oktober protocol library from the hub into
 * src/vendor/oktober-lib/ and record its provenance (D-009).
 *
 * The app never imports protocol code from an opened project or the hub at
 * runtime; it only uses this vendored copy. Re-run after a hub update, review
 * the diff, then commit.
 *
 * Usage: node scripts/vendor-oktober-lib.mjs [--hub <path>]
 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const FILES = ['bus.mjs', 'config.mjs', 'frontmatter.mjs', 'doctor.mjs', 'scaffold.mjs'];
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEST = join(ROOT, 'src', 'vendor', 'oktober-lib');

function hubFromArgs() {
  const i = process.argv.indexOf('--hub');
  if (i > 0 && process.argv[i + 1]) return resolve(process.argv[i + 1]);
  const cfg = JSON.parse(readFileSync(join(ROOT, 'oktober.config.json'), 'utf8'));
  return cfg.hub;
}

const hub = hubFromArgs();
const src = join(hub, '.oktober', 'bin', 'lib');
if (!existsSync(src)) {
  console.error(`Hub library not found: ${src}`);
  process.exit(1);
}

let commit = null;
try {
  commit = execFileSync('git', ['-C', hub, 'log', '-1', '--format=%h', '--', '.oktober/bin/lib'], { encoding: 'utf8' }).trim() || null;
} catch {
  // hub without git: provenance is the hashes alone
}

mkdirSync(DEST, { recursive: true });
const files = {};
for (const name of FILES) {
  copyFileSync(join(src, name), join(DEST, name));
  files[name] = createHash('sha256').update(readFileSync(join(DEST, name))).digest('hex');
}
const version = { source: 'hub .oktober/bin/lib', commit, vendoredAt: new Date().toISOString().slice(0, 10), files };
writeFileSync(join(DEST, 'VERSION.json'), `${JSON.stringify(version, null, 2)}\n`);
console.log(`Vendored ${FILES.length} files from ${src} (commit ${commit ?? 'unknown'}).`);
