// F14: the faint talk over the DNA on the build screen. Pure rules.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { showTalk, usedTargets } from './dna-talk.js';

test('F14. the box shows only for a created agent with the Sketcher shut', () => {
  assert.equal(showTalk({ kept: true, open: false }), true);
  assert.equal(showTalk({ kept: true, open: true }), false, 'the Sketcher open: its own box is the one');
  assert.equal(showTalk({ kept: false, open: false }), false, 'a draft has no one to talk to yet');
  assert.equal(showTalk(), false);
});

test('F14. what it used lights: a skill its star, a file the section holding it, a skill file Skills', () => {
  const sections = {
    'system-prompt': [{ path: 'notes/voice.md', name: 'voice.md', state: 'processed' }],
    knowledge: [{ path: 'refs/plan.pdf', name: 'plan.pdf', state: 'processed' }],
  };
  assert.deepEqual(usedTargets([
    { kind: 'skill', name: 'Plan a run' },
    { kind: 'file', name: 'notes/voice.md' },
    { kind: 'file', name: 'refs/plan.pdf' },
    { kind: 'file', name: 'refs/plan.pdf' },
    { kind: 'file', name: 'elsewhere.txt' },
  ], sections), [
    { section: 'skills', skill: 'Plan a run' },
    { section: 'system-prompt' },
    { section: 'knowledge' },
  ], 'each once, in order; a file in no section is a skill file, and Skills already lit');
  assert.deepEqual(usedTargets([{ kind: 'file', name: 'soup.md' }], sections), [{ section: 'skills' }], 'a skill file alone lights Skills');
});

test('F14. nothing used, or a removed file: nothing extra lights', () => {
  assert.deepEqual(usedTargets([], {}), []);
  assert.deepEqual(usedTargets(null), []);
  assert.deepEqual(usedTargets([{ kind: 'file', name: 'a.md' }], { 'system-prompt': [{ path: 'a.md', state: 'removed' }] }), [{ section: 'skills' }]);
  assert.deepEqual(usedTargets([{ kind: 'skill' }]), [], 'no name, no light');
});
