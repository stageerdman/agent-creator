import { test } from "node:test";
import assert from "node:assert/strict";
import { MAX_LIST_ROWS, listFiles, listMessage } from "./listFiles.mjs";
import { creatorTurn } from "../creatorTurn.mjs";
import { emptyDraft } from "../draft.mjs";

const files = [
  { path: "books/dune.pdf", size: 4000, text: "ok", feeds: [] },
  { path: "books/notes.md", size: 300, text: "ok", feeds: [] },
  { path: "talks/a.mp4", size: 9000000, text: "media", feeds: [] },
  { path: "bio.md", size: null, feeds: [] },
  { path: "gone.md", size: 10, text: "ok", removed: true, feeds: [] },
  { path: ".git/config", size: 10, text: "ok", feeds: [] },
  { path: "books/.draft.md", size: 10, text: "ok", feeds: [] },
];
const paths = (result) => result.rows.map((row) => row.path);

test("T1 listFiles: no filter lists every visible file; removed and hidden never", () => {
  assert.deepEqual(paths(listFiles(files, {})), ["books/dune.pdf", "books/notes.md", "talks/a.mp4", "bio.md"]);
  assert.deepEqual(listFiles(files, true).total, 4, "a bare true is no filter");
});

test("T1 listFiles: filters by folder, type and size; every given condition holds", () => {
  assert.deepEqual(paths(listFiles(files, { in: "books/" })), ["books/dune.pdf", "books/notes.md"]);
  assert.deepEqual(paths(listFiles(files, { types: ["md"] })), ["books/notes.md", "bio.md"]);
  assert.deepEqual(paths(listFiles(files, { types: "video" })), ["talks/a.mp4"]);
  assert.deepEqual(paths(listFiles(files, { minSize: 1000, maxSize: 5000 })), ["books/dune.pdf"], "unknown size never fits a size filter");
  assert.deepEqual(paths(listFiles(files, { in: ["books", "talks/"], types: ["pdf", "mp4"] })), ["books/dune.pdf", "talks/a.mp4"]);
});

test("T1 listFiles: the limit holds (at most MAX_LIST_ROWS) and says how many more", () => {
  const many = Array.from({ length: MAX_LIST_ROWS + 50 }, (_, i) => ({ path: `n/${i}.md`, size: 1, text: "ok", feeds: [] }));
  assert.equal(listFiles(many, { limit: 5000 }).rows.length, MAX_LIST_ROWS);
  const cut = listFiles(many, { limit: 3 });
  assert.deepEqual([cut.rows.length, cut.more, cut.total], [3, MAX_LIST_ROWS + 47, MAX_LIST_ROWS + 50]);
  assert.match(listMessage(cut), new RegExp(`^${MAX_LIST_ROWS + 47} more;`, "m"));
});

test("T1 listFiles: a folder outside the files is a plain refusal; an empty result says so", () => {
  const outside = listFiles(files, { in: "Courses/" });
  assert.deepEqual(outside.rows, []);
  assert.deepEqual(outside.refusals, ['Nothing at "Courses" among the dropped files or granted folders. Ask for it with askFolder.']);
  assert.deepEqual(listFiles(files, { in: ".git/" }).refusals.length, 1, "a hidden folder is not there to list");
  const none = listFiles(files, { in: "books/", types: ["mp3"] });
  assert.deepEqual(none.refusals, []);
  assert.match(listMessage(none), /<file_list total="0">\nNo files match\.\n<\/file_list>/);
});

test("T1 listMessage: one row per file with size and text mark", () => {
  assert.equal(
    listMessage(listFiles(files, { in: ["bio.md", "talks/"] })),
    '<file_list total="2">\ntalks/a.mp4 · 9000000 B · media\nbio.md · ? B · no text yet\n</file_list>',
  );
});

// Answers the first ask with `first`, the second with a plain line.
function scripted(first) {
  const calls = [];
  return {
    calls,
    async askAgent(input, { onDelta }) {
      calls.push(input);
      const text = calls.length === 1 ? first : 'Two books. <draft>{"name":"Mara"}</draft>';
      onDelta(text);
      return { text, sessionId: `s${calls.length}` };
    },
  };
}

test("T1 creatorTurn: a list block brings the rows (and refusals) in a second step; list never leaks", async () => {
  const engine = scripted('<draft>{"list":{"in":["books/","Courses/"]},"persona":"You are Mara."}</draft>');
  const turn = await creatorTurn({ message: "what books are there?", draft: emptyDraft(), handEdited: [], files }, { engine });
  assert.equal(engine.calls.length, 2);
  assert.equal(engine.calls[1].resumeSessionId, "s1");
  assert.match(engine.calls[1].message, /<file_list total="2">\nbooks\/dune\.pdf · 4000 B · ok\n/);
  assert.match(engine.calls[1].message, /<refused>Nothing at "Courses"/);
  assert.deepEqual(turn.patch, { persona: "You are Mara.", name: "Mara" });
  assert.equal(turn.say, "Two books.");
});
