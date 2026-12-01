// Claude's own test for its doctor code (OKTOBER.md §3: tests for own code).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MIN_CODEX, olderThan } from '../.oktober/bin/lib/doctor.mjs';

test('olderThan compares dotted versions numerically', () => {
  assert.equal(olderThan('0.160.1', MIN_CODEX), true);
  assert.equal(olderThan('0.99.9', '0.172.0'), true);
  assert.equal(olderThan('0.172.0', MIN_CODEX), false);
  assert.equal(olderThan('0.172.1', '0.172.0'), false);
  assert.equal(olderThan('1.0.0', '0.172.0'), false);
});
