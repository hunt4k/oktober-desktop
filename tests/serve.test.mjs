// Tests for src/core/serve.mjs (Claude's own code, OKTOBER.md §3).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { resolveServedPath } from '../src/core/serve.mjs';

const ROOT = join('C:', 'App Root', 'Oktober Ü');

test('serves files below allowed folders', () => {
  assert.equal(resolveServedPath('oktober://app/ui/index.html', ROOT), join(ROOT, 'ui', 'index.html'));
  assert.equal(resolveServedPath('oktober://app/node_modules/@xterm/xterm/lib/xterm.mjs', ROOT), join(ROOT, 'node_modules', '@xterm', 'xterm', 'lib', 'xterm.mjs'));
  assert.equal(resolveServedPath('oktober://app/assets/fonts/Inter%20Var.woff2', ROOT), join(ROOT, 'assets', 'fonts', 'Inter Var.woff2'));
});

test('rejects other hosts, folders and traversal', () => {
  for (const url of [
    'oktober://evil/ui/index.html',
    'oktober://app/src/core/state.mjs',
    'oktober://app/.oktober/goals.md',
    'oktober://app/node_modules/node-pty/lib/index.js',
    'oktober://app/ui/../src/main/main.mjs',
    'oktober://app/ui/%2e%2e/%2e%2e/secret.txt',
    'oktober://app/ui%5C..%5C..%5Csecret.txt',
    'oktober://app/ui/%E0%A4%A',
    'not a url',
  ]) {
    assert.equal(resolveServedPath(url, ROOT), null, url);
  }
});
