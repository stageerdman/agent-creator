import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_READ_CHARS, MAX_READ_FILES, askedReads, readAsked, readParts } from "./readAsked.mjs";
import { creatorTurn } from "../creatorTurn.mjs";
import { emptyDraft } from "../draft.mjs";

const files = [
  { path: "bio.md", text: "ok", feeds: ["rag"] },
  { path: "talk.mp3", text: "media", feeds: [] },
  { path: "gone.md", text: "ok", removed: true, feeds: [] },
  ...Array.from({ length: 5 }, (_, i) => ({ path: `n${i}.md`, text: "ok", feeds: [] })),
];

test("F15 askedReads: only listed, not removed, distinct, at most MAX_READ_FILES", () => {
  assert.deepEqual(askedReads(undefined, files), []);
  assert.deepEqual(askedReads(["nope.md", "gone.md", 3], files), []);
  assert.deepEqual(askedReads(["bio.md", " bio.md "], files).map((f) => f.path), ["bio.md"]);
  assert.equal(askedReads(files.map((f) => f.path), files).length, MAX_READ_FILES);
});

test("F15 readAsked: reads the copy, cuts it, and says why a file has none", async () => {
  const long = "x".repeat(MAX_READ_CHARS + 5);
  const reads = await readAsked([files[0], files[1]], async () => long);
  assert.deepEqual(reads[0], { path: "bio.md", text: long.slice(0, MAX_READ_CHARS), cut: true });
  assert.deepEqual(reads[1], { path: "talk.mp3", missing: "not read yet" });
  assert.match(readParts(reads).join("\n"),/<file_text path="bio.md" cut=[^]*<file_text path="talk.mp3" missing="not read yet">/);
});

test("G12 readAsked: a doubtful copy is read; left out, still waiting and unreadable files each say so", async () => {
  const asked = [
    { path: "odd.pdf", text: "garbled-pdf" },
    { path: "out.pdf", text: "scanned-pdf", decision: { fix: "leave-out" } },
    { path: "new.md" },
    { path: "bad.pdf", text: "unreadable-pdf" },
  ];
  const reads = await readAsked(asked, async (path) => (path === "odd.pdf" ? "some text" : ""));
  assert.deepEqual(reads, [
    { path: "odd.pdf", text: "some text", cut: false },
    { path: "out.pdf", missing: "left out" },
    { path: "new.md", missing: "not read yet" },
    { path: "bad.pdf", missing: "could not be opened" },
  ]);
});

// Answers the first ask with a read block, the second from the text it got.
function readingEngine(first) {
  const calls = [];
  return {
    calls,
    async askAgent(input, { onDelta }) {
      calls.push(input);
      const text = calls.length === 1 ? first : 'It says she grew up by the sea. <draft>{"name":"Mara"}</draft>';
      onDelta(text);
      return { text, sessionId: `s${calls.length}` };
    },
  };
}

test("F15 creatorTurn: a read block brings the file's text in a second step of the same session", async () => {
  const engine = readingEngine('<draft>{"read":["bio.md"],"persona":"You are Mara."}</draft>');
  const said = [];
  const turn = await creatorTurn(
    { message: "what does bio.md say?", draft: emptyDraft(), handEdited: [], files },
    { engine, onSay: (t) => said.push(t), readCopy: async (path) => (path === "bio.md" ? "Mara grew up by the sea." : "") },
  );
  assert.equal(engine.calls.length, 2);
  assert.equal(engine.calls[1].resumeSessionId, "s1");
  assert.match(engine.calls[1].message, /<file_text path="bio.md">\nMara grew up by the sea\.\n<\/file_text>/);
  assert.equal(turn.say, "It says she grew up by the sea.");
  assert.equal(said.join(""), "It says she grew up by the sea. ");
  assert.deepEqual(turn.patch, { persona: "You are Mara.", name: "Mara" }, "both blocks apply; read never leaks");
  assert.equal(turn.sessionId, "s2");
});

test("F15 creatorTurn: no read block, or a file not in the list, reads nothing", async () => {
  let reads = 0;
  const readCopy = async () => { reads++; return "secret"; };
  for (const first of ["Routed.", '<draft>{"read":["elsewhere.md"]}</draft>']) {
    const engine = readingEngine(first);
    await creatorTurn({ message: "x", draft: emptyDraft(), handEdited: [], files }, { engine, readCopy });
    assert.equal(engine.calls.length, 1);
  }
  assert.equal(reads, 0);
});
