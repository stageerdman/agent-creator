// Browse Folder's Finder dialog: start folder, picked path, cancel, failure.
// The dialog itself is a fake runner; no window opens.

import { test } from "node:test";
import assert from "node:assert/strict";
import { pickFolder, startFolder } from "./pickFolder.mjs";

const home = "/Users/me";
const folder = async (path) => ["/Users/me/Courses", "/Volumes/Disk"].includes(path);

test("the dialog starts in the hint when it is a folder, else in home", async () => {
  assert.equal(await startFolder("~/Courses", { home, folder }), "/Users/me/Courses");
  assert.equal(await startFolder("/Volumes/Disk", { home, folder }), "/Volumes/Disk");
  assert.equal(await startFolder("~/Gone", { home, folder }), home);
  assert.equal(await startFolder("relative/path", { home, folder }), home);
  assert.equal(await startFolder(undefined, { home, folder }), home);
  assert.equal(await startFolder("~", { home, folder }), home);
});

test("the hint goes in as an argument, and the picked path comes back without its slash", async () => {
  let args;
  const run = async (given) => {
    args = given;
    return { code: 0, stdout: "/Users/me/Desktop/Tony/\n", stderr: "" };
  };
  assert.deepEqual(await pickFolder("~/Courses", { run, home, folder }), { path: "/Users/me/Desktop/Tony" });
  assert.equal(args.at(-1), "/Users/me/Courses");
  assert.ok(args.every((arg) => !arg.includes("Courses") || arg === args.at(-1)), "hint is never in the script");
});

test("Cancel in Finder is a cancel, not an error", async () => {
  const run = async () => ({ code: 1, stdout: "", stderr: "execution error: User canceled. (-128)" });
  assert.deepEqual(await pickFolder(null, { run, home, folder }), { cancelled: true });
});

test("a dialog that fails throws", async () => {
  const run = async () => ({ code: 1, stdout: "", stderr: "execution error: Not allowed. (-1743)" });
  await assert.rejects(pickFolder(null, { run, home, folder }), /folder dialog failed/);
});
