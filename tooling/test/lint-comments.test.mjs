import assert from 'node:assert/strict';
import { test } from 'node:test';
import { lintComments } from '../lint-comments.mjs';

const rules = (src, name = 'a.mjs') => lintComments(name, `const first = 1;\n${src}\n`).map((f) => f.rule);

test('a comment that excuses, narrates, restates or divides is refused', () => {
  assert.deepEqual(rules('// workaround: the cache is stale on the second read\nreload();'), ['workaround']);
  assert.deepEqual(rules('// the digest used to return early here\nsend();'), ['history']);
  assert.deepEqual(rules('// write the scope\nwriteScope(scope);'), ['restates']);
  assert.deepEqual(rules('// ──── helpers ────\nconst x = 2;'), ['banner']);
  assert.deepEqual(rules('// const y = compute();\nconst x = 2;'), ['dead-code']);
  assert.deepEqual(rules('// one\n// two\n// three\n// four\n// five\nconst x = 2;'), ['long']);
  assert.deepEqual(rules('run: true # TODO tidy', 'a.yml'), ['workaround']);
});

test('a short why, a linked comment and comment marks inside strings pass', () => {
  assert.deepEqual(rules('// A draft cannot be merged.\nready(pr);'), []);
  assert.deepEqual(rules('// workaround for https://github.com/nodejs/node/issues/1\nretry();'), []);
  assert.deepEqual(rules("const s = '// TODO'; const r = /\\/\\/ TODO/; const t = `/* TODO */`;"), []);
});
