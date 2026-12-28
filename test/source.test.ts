import test from 'node:test';
import assert from 'node:assert/strict';
import { sampleSource } from '../src/source.js';

const source = sampleSource();
test('search finds matches and respects limit', async () => {
  assert.equal((await source.searchArticles('foreclosure', 5))[0]?.slug, 'sample-foreclosure');
  assert.equal((await source.searchArticles('sample', 1)).length, 1);
  assert.deepEqual(await source.searchArticles('zzzz', 5), []);
});
test('state lookup ignores case and handles unknown codes', async () => {
  assert.equal((await source.getState('mi'))?.name, 'Michigan');
  assert.equal(await source.getState('ZZ'), undefined);
});
