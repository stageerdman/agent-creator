// Folder access inside a chat turn (agents.mjs chatTurn + sketcher/toolStep.mjs).

import { test, after } from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createAgentStore } from "../agentStore.mjs";
import { createAgents } from "../agents.mjs";

const root = await realpath(await mkdtemp(join(tmpdir(), "folder-turn-test-")));
after(() => rm(root, { recursive: true, force: true }));

// One reply per engine call, in order; the calls are kept.
function sequenceEngine(replies) {
  const calls = [];
  return {
    calls,
    async askAgent(input, { onDelta }) {
      calls.push(input);
      const text = replies[Math.min(calls.length, replies.length) - 1];
      onDelta(text);
      return { text, sessionId: "sess-1" };
    },
  };
}

async function agentsWith(replies) {
  const engine = sequenceEngine(replies);
  const store = createAgentStore({ home: await mkdtemp(join(root, "h-")) });
  const agents = createAgents({ store, engine, home: "/Users/ada", embedder: {} });
  const { id } = await agents.create();
  return { agents, engine, id };
}

const askBlock = (hint) => `Can I see it? <draft>${JSON.stringify({ askFolder: { why: "your lessons", hint } })}</draft>`;

test("the Sketcher's askFolder opens a card, in one step, and never reaches the draft", async () => {
  const { agents, engine, id } = await agentsWith([askBlock("~/Courses")]);
  const turn = await agents.chat(id, "my lessons are on my Mac");
  assert.equal(turn.card.hint, "/Users/ada/Courses");
  assert.equal(turn.card.from, "sketcher");
  assert.equal(engine.calls.length, 1);
  assert.deepEqual(turn.changed, []);
  assert.equal((await agents.get(id)).folderCard.id, turn.card.id);
});

test("a typed path opens the card itself; the Sketcher's own ask that turn is refused with one line", async () => {
  const { agents, engine, id } = await agentsWith([askBlock("~/Desktop/Tony"), "Pick it when you are ready."]);
  const turn = await agents.chat(id, "use ~/Desktop/Tony");
  assert.equal(turn.card.from, "user");
  assert.equal(engine.calls.length, 2);
  assert.match(engine.calls[1].message, /<refused>The app already showed the user a folder card/);
});

test("after a pick, the next turn gets the receipt line and lists the folder's files", async () => {
  const folder = join(await mkdtemp(join(root, "pick-")), "Courses");
  await mkdir(folder, { recursive: true });
  await writeFile(join(folder, "intro.md"), "hello");
  const { agents, engine, id } = await agentsWith([askBlock("~/Courses"), `Looking. <draft>{"list": {"in": "Courses/"}}</draft>`, "Got it."]);
  const { card } = await agents.chat(id, "lessons");
  const answered = await agents.answerFolderCard(id, card.id, { answer: "yes", path: folder });
  assert.equal(answered.card.receipt.files, 1);

  await agents.chat(id, "what's there?");
  assert.match(engine.calls[1].message, /<app_notes>\nThe user let you see the folder "Courses": 1 files came/);
  assert.match(engine.calls[2].message, /Courses\/intro\.md · 5 B/);

  await agents.takeBackFolder(id, folder);
  assert.deepEqual((await agents.get(id)).grants, []);
  await agents.chat(id, "and now?");
  assert.doesNotMatch(engine.calls.at(-1).message, /intro\.md/);
});
