// A workflow's two phases, shared by the one-workflow run (run.mjs) and the
// whole Build (build/build.mjs): `read` plans and reads what needs reading;
// `finish` checks the gate and builds. Events go to `send(type, data)`.

import { isMedia } from "../intake/kinds.mjs";
import { levelOf } from "../sourceText/marks.mjs";
import { transcribeLane } from "../sourceText/lane.mjs";
import { createLogger } from "../../log/logger.mjs";
import { feedFingerprint, gateKind, isClear, needsReading, problemsOf, workflowFiles } from "./gate.mjs";
import { createReader, seenOnDisk } from "./read.mjs";

const log = createLogger("workflow");

async function planOf(files, { seenOf, probeDuration }) {
  const seens = new Map();
  for (const file of files) seens.set(file.path, await seenOf(file));
  const toRead = files.filter((file) => needsReading(file, seens.get(file.path)));
  const durations = new Map();
  for (const file of toRead.filter((file) => isMedia(file.path) && file.source)) durations.set(file.path, await probeDuration(file.source));
  const reading = new Set(toRead.map((file) => file.path));
  const shown = files.map((file) => ({
    path: file.path, name: file.name, kind: gateKind(file.path),
    ...(durations.get(file.path) ? { durationSec: durations.get(file.path) } : {}),
    ...(!reading.has(file.path) ? { level: levelOf(file.text) } : {}),
  }));
  return { toRead, seens, durations, event: { files: shown, toDo: toRead.length, alreadyText: files.length - toRead.length } };
}

// `builders`: { knowledge(id, options), instructions(id, options), skills(id, options) }.
// `seenOf(file)`: the original's size:mtime now; passed in for tests.
export function createPhases({ store, memory, transcriber, builders, lane = transcribeLane, seenOf = seenOnDisk }) {
  const reader = createReader({ memory, transcriber, lane });

  async function startsOf(id, files) {
    const starts = new Map();
    for (const file of files.filter((file) => levelOf(file.text) === "doubtful")) starts.set(file.path, await memory.readCopy(id, file.path));
    return starts;
  }

  async function build(id, name, files, { send, signal, traceId }) {
    const record = await store.loadAgent(id);
    const fingerprint = feedFingerprint(id, name, files);
    if (record.workflows?.[name] === fingerprint) return { unchanged: true };
    send("step", { name: name === "knowledge" ? "embedding" : name });
    const result = await builders[name](id, { signal, traceId });
    await store.saveDraft(id, { workflows: { ...(await store.loadAgent(id)).workflows, [name]: fingerprint } });
    return result;
  }

  // plan → file* events; done files are skipped, so calling it again resumes.
  async function read(id, name, { send, signal, traceId }) {
    const record = await store.loadAgent(id);
    const label = record.draft?.name || id;
    const plan = await planOf(workflowFiles(record.files ?? [], name), { seenOf, probeDuration: transcriber.probeDuration });
    send("plan", plan.event);
    await reader.readAll(id, label, plan.toRead, { ...plan, send, signal, traceId });
  }

  // → { problems } when the gate stops it (nothing built), else { result }.
  async function finish(id, name, { send, signal, traceId }) {
    const files = workflowFiles((await store.loadAgent(id)).files ?? [], name);
    if (!isClear(files)) {
      const problems = problemsOf(files, await startsOf(id, files));
      log.info("finish", "stopped at the gate", { id, name, problems: problems.length, traceId });
      return { problems };
    }
    return { result: await build(id, name, files, { send, signal, traceId }) };
  }

  return { read, finish };
}
