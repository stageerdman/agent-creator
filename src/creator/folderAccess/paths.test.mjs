import { test } from "node:test";
import assert from "node:assert/strict";
import { expandHome, folderKey, isInside, mentionsFolders, typedFolder } from "./paths.mjs";

const HOME = "/Users/ada";

test("expandHome: ~ and ~/x start at home, other paths are kept", () => {
  assert.equal(expandHome("~", HOME), HOME);
  assert.equal(expandHome("~/Books", HOME), "/Users/ada/Books");
  assert.equal(expandHome("/tmp/~x", HOME), "/tmp/~x");
  assert.equal(expandHome("~bob/x", HOME), "~bob/x");
});

test("folderKey: one spelling per folder", () => {
  assert.equal(folderKey("~/Courses/", HOME), "/Users/ada/Courses");
  assert.equal(folderKey(" /Users/ada/Courses ", HOME), "/Users/ada/Courses");
  assert.equal(folderKey("/", HOME), "/");
  assert.equal(folderKey("", HOME), "");
  assert.equal(folderKey(42, HOME), "");
});

test("isInside: the folder itself and what is under it, never a sibling with the same start", () => {
  assert.equal(isInside("/Users/ada/Courses", "/Users/ada/Courses"), true);
  assert.equal(isInside("/Users/ada/Courses/a/b.md", "/Users/ada/Courses"), true);
  assert.equal(isInside("/Users/ada/Courses2/b.md", "/Users/ada/Courses"), false);
  assert.equal(isInside("/Users/ada/x", ""), false);
});

test("typedFolder: finds ~, /Users and /Volumes paths, trims trailing punctuation", () => {
  assert.equal(typedFolder("use ~/Desktop/Tony.", HOME), "/Users/ada/Desktop/Tony");
  assert.equal(typedFolder("it's in /Users/ada/Courses, all of it", HOME), "/Users/ada/Courses");
  assert.equal(typedFolder("(/Volumes/Disk/talks)", HOME), "/Volumes/Disk/talks");
  assert.equal(typedFolder('take "~/My Courses/2024" please', HOME), "/Users/ada/My Courses/2024");
  assert.equal(typedFolder("my home ~ has it", HOME), HOME);
});

test("typedFolder: words without a path give nothing", () => {
  assert.equal(typedFolder("make it sound like Tony", HOME), "");
  assert.equal(typedFolder("about 50/50 split, and/or not", HOME), "");
  assert.equal(typedFolder("~approximately 3", HOME), "");
  assert.equal(typedFolder(undefined, HOME), "");
});

test("mentionsFolders: a typed path or the word folder", () => {
  assert.equal(mentionsFolders("look at my folder again", HOME), true);
  assert.equal(mentionsFolders("try ~/Books", HOME), true);
  assert.equal(mentionsFolders("make it funnier", HOME), false);
});
