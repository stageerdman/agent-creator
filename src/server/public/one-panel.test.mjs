import { test } from 'node:test';
import assert from 'node:assert/strict';
import { claimPanel, releasePanel } from './one-panel.js';

test('a claim closes the panel that held the page; a release forgets it', () => {
  const doc = {}, shut = [];
  const a = () => { shut.push('a'); releasePanel(doc, a); }, b = () => { shut.push('b'); releasePanel(doc, b); };
  claimPanel(doc, a); assert.deepEqual(shut, []);
  claimPanel(doc, b); assert.deepEqual(shut, ['a']);
  claimPanel(doc, b); assert.deepEqual(shut, ['a']);
  releasePanel(doc, b); claimPanel(doc, a); assert.deepEqual(shut, ['a']);
});
