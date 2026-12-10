// The creator's use cases: what the server routes (and later a desktop
// shell) call. Store and engine are passed in; no HTTP here.

import { applyPatch, isDraft, isEmpty, trackHandEdits, trackHandLines } from "./draft.mjs";
import { dnaOf, normalPath } from "./files.mjs";
import { sortFiles } from "./intake/rules.mjs";
import { changeFiles } from "./fileList.mjs";
import { rebuiltSkills } from "./sections.mjs";
import { createMaterial } from "./agentMaterial.mjs";
import { createTexts } from "./agentTexts.mjs";
import { creatorTurn } from "./creatorTurn.mjs";
import { createTurnLanes } from "./turnLanes.mjs";
import { createLogger } from "../log/logger.mjs";
import { createTalk } from "./agentTalk.mjs";
import { createTalkBook } from "./talks/talkBook.mjs";
import { iconOf, reseededLook } from "./look.mjs";
import { createFace, photoUrl } from "./face/face.mjs";
import { ideasOf } from "./soul/soul.mjs";
import { createSourceMemory } from "./sourceText/memory.mjs";
import { createKnowledgeBase } from "./knowledge/knowledgeBase.mjs";
import { createEmbedder } from "./knowledge/embedder.mjs";
import { createKnowledgeBuilder } from "./knowledge/knowledgeBuilder.mjs";
import { createPersonaBuilder } from "./persona/personaBuilder.mjs";
import { createCapabilityBuilder } from "./capability/capabilityBuilder.mjs";
import { createQualityBuilder } from "./quality/qualityBuilder.mjs";
import { createTranscriber } from "./sourceText/transcribe.mjs";
import { createWorkflowRunner, firstPhase } from "./workflows/run.mjs";
import { createPhases } from "./workflows/phases.mjs";
import { createBuild } from "./build/build.mjs";
import { AI_FIXES, decide, isBuilt } from "./workflows/gate.mjs";
import { createClaudeReader, READ_WITH_CLAUDE } from "./workflows/readWithClaude.mjs";
import { BadInput, NotBuilt } from "./errors.mjs";
import { defaultHome } from "./agentStore.mjs";
import { createSketcherSettings, DEFAULT_PROMPT_ID } from "./sketcher/sketcherSettings.mjs";
import { SKETCHER_TOOLS } from "./sketcher/sketcherTools.mjs";
import { createFolderAccess } from "./folderAccess/folderAccess.mjs";
import { join } from "node:path";
import { homedir } from "node:os";
import { randomBytes } from "node:crypto";

const log = createLogger("creator");

// The home's one-line description: the first sentence of persona, else of
// instructions, cut to about 80 characters. Empty when neither has text.
export function shortDescription({ persona = "", instructions = "" } = {}) {
  const text = (persona.trim() || instructions.trim()).replace(/\s+/g, " ");
  const first = text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
  return first.length > 80 ? `${first.slice(0, 79).trimEnd()}…` : first;
}
// The home sorts and ages rows by createdAt. Records written before the store
// kept it fall back to updatedAt: never undefined, never "now".
// `dna` is what the row's Fireflies DNA logo draws (files.mjs dnaOf).
// `isDraft` tells the app to open it in agent design (draft.mjs isDraft).
// The description shown everywhere: the hand-written line, else the automatic one.
export const describe = (draft) => (draft.description ?? "").trim() || shortDescription(draft);
// `look` is what its icon is drawn from: { seed, firstSeed, traits, bornAt } (look.mjs);
// `photo` the face shown instead when there is one, else null (face/face.mjs).
export function summary({ id, draft, files, look, face, createdAt, updatedAt }) {
  const born = createdAt || updatedAt;
  return {
    id, isDraft: isDraft(draft), draft: { name: draft.name, status: draft.status, description: describe(draft) },
    createdAt: born, updatedAt, dna: dnaOf(files, born), look, photo: photoUrl(id, face),
  };
}
// `description` is worked out (describe); `descriptionAuto` is the fallback on
// its own, and `draft.description` stays the hand-written line (may be "").
// `savedAt` is when Create/Finish first kept it, absent before.
const view = ({ id, draft, sessionId, files = [], chat = [], talk = [], look, face, createdAt, updatedAt, savedAt }) =>
  ({
    id, isDraft: isDraft(draft), draft: { ...draft, description: draft.description ?? "" }, sessionId, files, chat, talk, look, photo: photoUrl(id, face), ...(savedAt && { savedAt }),
    description: describe(draft), descriptionAuto: shortDescription(draft), dna: dnaOf(files, createdAt || updatedAt),
  });

// The chat as the panel shows it again after a reload; the oldest lines go first.
export const CHAT_KEEP = 200;
export const withTurn = (chat = [], message, say) =>
  [...chat, { who: "you", text: message }, { who: "sketcher", text: say }].slice(-CHAT_KEEP);
const isUnused = (record) => isEmpty(record.draft) && !record.sessionId && !record.files?.length;
// The Sketcher's "build" key ({ why }): a card the user may press, never a build.
const buildCardOf = (patch) => {
  if (patch?.build === undefined) return null;
  const why = typeof patch.build?.why === "string" ? patch.build.why.trim() : "";
  return { why };
};

// The local model, kept next to the agents; loaded only when first used.
const defaultEmbedder = () => createEmbedder({ cacheDir: join(defaultHome(), "models") });

// Files, sections and texts are their own use cases (agentMaterial.mjs,
// agentTexts.mjs), offered here so callers hold one object. `readOriginal`
// reads a file's original bytes once, to keep its copy (sourceText/memory.mjs).
// `embedder` turns Knowledge copies into the agent's searchable store.
// `random` draws the creator's random samples; `home` is where "~/" starts.
// `sketcher` holds the Sketcher's Instructions, next to the store's agents.
export function createAgents({
  store, engine, now = () => new Date(), readOriginal, embedder = defaultEmbedder(), random = Math.random, home = homedir(),
  sketcher = createSketcherSettings({ home: store.home }), transcriber = createTranscriber(),
}) {
  const memory = createSourceMemory({ store, readOriginal });
  const knowledge = createKnowledgeBase({ store, memory, embedder });
  // A file gone for good leaves no copy and no chunks behind.
  const forget = async (id, paths) => {
    await memory.forgetCopies(id, paths);
    await knowledge.forget(id, paths);
  };
  const material = createMaterial({ store, forget, now });
  const capability = createCapabilityBuilder({ store, engine, memory, now });
  const lanes = createTurnLanes();
  const book = createTalkBook({ store, now });
  const knowledgeBuilder = createKnowledgeBuilder({ store, memory, knowledge, forget, now });
  const personaBuilder = createPersonaBuilder({ store, engine, memory, forget });
  // Skills read their copies when the skill is written; the workflow only makes
  // them text, then their files with text turn processed (P7).
  const buildSkills = async (id) => {
    const { dropped } = await changeFiles(store, id, rebuiltSkills);
    await forget(id, dropped);
    return { textReady: true };
  };
  // The Build and the per-workflow runs share the same two phases.
  const phases = createPhases({
    store, memory, transcriber,
    builders: {
      knowledge: (id, options) => knowledgeBuilder.build(id, options),
      instructions: (id, options) => personaBuilder.buildPersona(id, options),
      skills: buildSkills,
    },
  });
  const workflows = createWorkflowRunner({ store, phases });
  const build = createBuild({ store, phases });

  const claudeReader = createClaudeReader({ engine, memory });
  // Read with Claude is one file at a time, and only the user's own fix.
  const readByClaude = async (id, files, asked, by, options) => {
    if (by !== "user" || asked.length !== 1) throw new BadInput(`"${READ_WITH_CLAUDE}" takes one \`path\`.`);
    const file = files.find((one) => one.path === normalPath(asked[0]));
    if (!file) throw new BadInput(`No file "${asked[0]}" in this agent.`);
    return claudeReader.read(id, file, options);
  };

  // Keep / leave out / undo / read with Claude on Problems files. `by` "ai"
  // skips what doesn't fit and never overrides the user (gate.mjs decide).
  // → { changed }, plus `problem` or `error` when Claude's read didn't help.
  const decideSources = async (id, { path, paths, fix } = {}, by = "user", options = {}) => {
    const asked = paths ?? (path ? [path] : []);
    if (!Array.isArray(asked) || !asked.length || !asked.every((one) => typeof one === "string")) throw new BadInput("`path` or `paths` must name the files to decide.");
    const record = await store.loadAgent(id);
    if (fix === READ_WITH_CLAUDE) return readByClaude(id, record.files ?? [], asked, by, options);
    const { files, changed } = decide(record.files ?? [], asked, fix, by);
    if (changed.length) await store.saveDraft(id, { files });
    return { changed };
  };
  // The creator's `decide` patch: { "<path>": "keep" | "leave-out" }; any
  // other value is ignored, so a muddled patch never breaks the turn.
  const decideByCreator = async (id, decisions) => {
    const asked = Object.entries(decisions && typeof decisions === "object" ? decisions : {});
    for (const [path, fix] of asked.filter(([, fix]) => AI_FIXES.includes(fix))) await decideSources(id, { path, fix }, "ai");
  };

  const access = createFolderAccess({ store, material, forget, home, now });
  const texts = createTexts({ store, material, now });

  // The turn itself. The patch is applied to the draft as it is *after* the
  // reply, so nothing saved meanwhile is lost. Autosaved before resolving;
  // a stopped turn saves nothing. The creator sees file paths only, and only
  // of files still in reach (not in a folder taken back). It routes files
  // by path (patch.files, where "skill:<name>" makes or fills a skill: `skillsMade`)
  // and by plain-word rules (patch.rules); `intake`
  // reports the rules, null when none. A typed folder path or the
  // Sketcher's askFolder opens a folder card: `card`, else null. Its "build"
  // only proposes a Build card (`buildCard`); the build starts when the user presses it.
  const chatTurn = async (id, message, { onSay, signal, traceId }) => {
    const before = await store.loadAgent(id);
    const capabilities = await capability.getCapabilities(id);
    const prompt = await sketcher.systemPrompt();
    const opened = await access.beforeTurn(id, message, { traceId });
    let card = opened.card;
    const askFolder = async (request) => {
      const asked = await access.askFromSketcher(id, request, { typed: Boolean(opened.card), traceId });
      card = asked.card ?? card;
      return asked.refused ?? null;
    };
    const inReach = await access.visibleFiles(id, before.files);
    // A session begun under other Instructions would keep them: start fresh, the chat replayed.
    const sessionId = (before.promptId ?? DEFAULT_PROMPT_ID) === prompt.id ? before.sessionId : null;
    const turn = await creatorTurn(
      { message, draft: before.draft, handEdited: before.handEdited, handLines: before.handLines, files: inReach, capabilities, notes: opened.notes, sessionId, chat: before.chat, systemPrompt: prompt.text },
      { engine, onSay, signal, traceId, readCopy: (path) => memory.readCopy(id, path), askFolder, agentId: id },
    );
    signal.throwIfAborted();
    const latest = await store.loadAgent(id);
    const { draft, changed } = applyPatch(latest.draft, turn.patch);
    const sorted = sortFiles(latest.files ?? [], turn.patch ?? {}, random);
    const handEdited = trackHandEdits(latest.handEdited, changed, "creator");
    const handLines = trackHandLines(latest.handLines, latest.draft, draft, "creator");
    const chat = withTurn(latest.chat, message, turn.say);
    await store.saveDraft(id, { draft, handEdited, handLines, files: sorted.files, sessionId: turn.sessionId, promptId: prompt.id, chat });
    await decideByCreator(id, turn.patch?.decide);
    const placed = await texts.placeInSkills(id, turn.patch?.files);
    // Routing only records where files go; nothing is read until the user presses Build.
    const files = placed.changed.length ? (await store.loadAgent(id)).files : sorted.files;
    const filesChanged = [...new Set([...sorted.changed, ...placed.changed])];
    // A kept agent is never "ready to create" again, nor is an empty draft.
    const ready = turn.ready === true && draft.status !== "saved" && !isEmpty(draft);
    const intake = sorted.rules.length ? { added: 0, skipped: [], rules: sorted.rules } : null;
    return { say: turn.say, draft, changed, files, filesChanged, skillsMade: placed.made, intake, card, buildCard: buildCardOf(turn.patch), sessionId: turn.sessionId, ready };
  };

  // A hand edit: autosaved, and its fields are "yours" until the creator changes them.
  // `keep`: an edit from the created agent's own page keeps it created.
  const edit = async (id, fields, { keep = false } = {}) => {
    const record = await store.loadAgent(id);
    const { draft, changed } = applyPatch(record.draft, fields, { keep });
    if (changed.length === 0) return draft;
    const handEdited = trackHandEdits(record.handEdited, changed, "hand");
    const handLines = trackHandLines(record.handLines, record.draft, draft, "hand");
    return (await store.saveDraft(id, { draft, handEdited, handLines })).draft;
  };

  // Home → "New icon" (a fresh seed), or its Undo / a chosen sitting with
  // { seed }. → { look, previous }. The agent's text and photo are not touched.
  const reseedIcon = async (id, { seed } = {}) => {
    const { look } = await store.loadAgent(id);
    const next = reseededLook(look, id, { nonce: randomBytes(4).toString("hex"), seed });
    if (!next) throw new BadInput("`seed` must be a short piece of text.");
    await store.saveDraft(id, { look: next.look });
    log.info("reseedIcon", seed === undefined ? "new icon" : "seed chosen", { id, seed: next.look.seed });
    return next;
  };

  return {
    ...material,
    ...texts,
    ...createTalk({ store, engine, memory, knowledge, book, now }),
    // The talks with a kept agent (FULL-UX 4.1-4.3); `get` carries the open one's lines.
    listTalks: book.list,
    searchTalks: book.search,
    readTalk: book.read,
    openTalk: book.open,
    startTalk: book.start,
    renameTalk: book.rename,
    removeTalk: book.remove,
    ...knowledgeBuilder,
    ...personaBuilder,
    // The three workflows (THREE-TO-THRIVE phase 4): run one, rejoin it, settle its Problems.
    runWorkflow: workflows.run,
    workflowStatus: workflows.status,
    stopWorkflow: workflows.stop,
    // The one Build the user presses (build/build.mjs): everything, with one Stop/Resume.
    runBuild: build.run,
    buildStatus: build.status,
    stopBuild: build.stop,
    decideSources,
    ...capability,
    ...createQualityBuilder({ store, engine, memory, now }),
    putSource: memory.putSource,
    // Fix text for any listed file, whichever workflow it feeds (bug I).
    editCopy: memory.editCopy,
    // The Settings page's Sketcher tab: its Instructions (the next turn uses
    // a saved version) and what it can do.
    getSketcherInstructions: sketcher.getInstructions,
    saveSketcherInstructions: sketcher.saveInstructions,
    resetSketcherInstructions: sketcher.resetInstructions,
    sketcherTools: () => SKETCHER_TOOLS,
    // Call after any change that may bring new Knowledge copies (chat, a
    // drop, putSource). → [{ type: "embedded" | "embed-failed", file, reason? }].
    embedKnowledge: knowledge.embedFiles,

    // Reuses an untouched empty agent, so hidden empty ones never pile up (R8).
    async create() {
      const unused = (await store.listAgents()).find(isUnused);
      return { id: (unused ?? (await store.createAgent())).id };
    },

    // Untouched agents are left out of the switcher (R8); any agent the user
    // started (words, dropped files or just a chat) is in it, never out of reach.
    // F1.3: each row carries its run's one word for Home (`run`, `need` at the gate),
    // from a workflow's own run or the whole Build (P4).
    list: async () => (await store.listAgents()).filter((r) => !isUnused(r)).map((r) => {
      const p = firstPhase([workflows.phase(r), build.phase(r)]);
      return { ...summary(r), run: p?.run ?? null, ...(p?.need != null ? { need: p.need } : {}) };
    }),

    // `folderCard` is the open or last folder card; `grants` the Folders rows.
    get: async (id) => {
      const talk = await book.openLines(id);
      const record = await store.loadAgent(id);
      const { card, grants } = await access.view(id, record.files);
      return { ...view({ ...record, talk }), folderCard: card, grants };
    },

    // T2 Browse Folder (folderAccess/folderAccess.mjs): the card's answer,
    // Folders → Take back, and its Undo.
    answerFolderCard: access.answer,
    takeBackFolder: access.takeBack,
    regrantFolder: access.regrant,

    // One chat turn, in line behind any turn still thinking (`onQueued()`
    // fires when it has to wait; turnLanes.mjs). `stop(id)` ends it as Stopped.
    chat: (id, message, { onQueued, signal, ...options } = {}) =>
      lanes.run(id, (turnSignal) => chatTurn(id, message, { ...options, signal: turnSignal }), { signal, onQueued }),

    // Esc: stops the agent's running turn and its waiting ones. → { stopped: count }.
    stop(id, { traceId } = {}) {
      const stopped = lanes.stop(id);
      log.info("stop", "turns stopped", { traceId, id, stopped });
      return { stopped };
    },

    edit,

    // Leaving agent design: saves any words not autosaved yet (a hand edit,
    // so a kept agent changed on the way out is a draft again) and returns
    // the agent as its Home row shows it, or null when it was never started.
    async leave(id, fields = {}) {
      await edit(id, fields);
      const record = await store.loadAgent(id);
      return isUnused(record) ? null : summary(record);
    },

    // Creating the agent waits for the Build: nothing half-read goes live.
    async keep(id) {
      if (!isBuilt(id, await store.loadAgent(id))) throw new NotBuilt(id);
      return (await store.markSaved(id)).draft;
    },

    // What the agent's icon is drawn from, worked out fresh (look.mjs iconOf).
    async icon(id) {
      const { look, files, createdAt, updatedAt } = await store.loadAgent(id);
      return iconOf(look, dnaOf(files, createdAt || updatedAt));
    },

    reseedIcon,
    ...createFace({ store, reseedIcon }),

    // The soul's stars (soul/soul.mjs) and its file dots. `tagged` turns true
    // once the persona build tags each idea with its own sources (P11.3).
    async soul(id) {
      const { parts } = await texts.getSystemPrompt(id);
      const { files, createdAt, updatedAt } = await store.loadAgent(id);
      return { dna: dnaOf(files, createdAt || updatedAt), ideas: ideasOf(parts), tagged: false };
    },

    remove: (id) => store.deleteAgent(id),
  };
}
