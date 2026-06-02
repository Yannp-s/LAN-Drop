import assert from 'node:assert/strict';
import test from 'node:test';
import { sanitizeFileName } from '../src/file-store.js';

test('sanitizeFileName removes path traversal and unsafe characters', () => {
  assert.equal(sanitizeFileName('../../secret?.txt'), 'secret_.txt');
  assert.equal(sanitizeFileName('hello/world.zip'), 'world.zip');
  assert.equal(sanitizeFileName('a:b*c.pdf'), 'a_b_c.pdf');
});

test('sanitizeFileName avoids reserved Windows device names', () => {
  assert.equal(sanitizeFileName('con.txt'), 'con_file.txt');
  assert.equal(sanitizeFileName('NUL'), 'NUL_file');
});

test('sanitizeFileName falls back for empty values', () => {
  assert.equal(sanitizeFileName(''), 'file');
  assert.equal(sanitizeFileName('...'), 'file');
});
