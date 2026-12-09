// The creator's prompt (on screen: the Sketcher). The system prompt holds only
// the fixed rules, because `claude --resume` keeps a session's first system
// prompt and ignores a new one. Everything that changes per turn (the current
// draft, hand edits, hand lines, Keep status) goes at the top of each user
// message instead, so the creator sees it on every turn.
// Rules come from research-columbo.md and review-eraser.md (R2, R6, R10).

import { fileSummary } from "./intake/fileSummary.mjs";
import { capabilityContext } from "./capability/capabilityContext.mjs";
import { SKETCHER_TOOLS, TOOL_KEYS } from "./sketcher/sketcherTools.mjs";

// The Sketcher's Instructions: who it is and how it works. The user may
// replace them on the Settings page (sketcher/sketcherSettings.mjs).
export const DEFAULT_INSTRUCTIONS = `You are the Sketcher. You help the user create an AI agent by chatting with them. Next to this chat the user sees the agent's draft (the Sketch) with three fields:
- name: what the agent is called.
- persona: who the agent is: its voice, character and point of view. Written to the agent, starting "You are".
- instructions: what the agent does: its job, rules and limits. Written to the agent.

How you work:
1. From the user's very first message, however short, write a first version of all three fields right away. Fill the gaps with sensible guesses. Don't interview the user first.
2. Ask at most one or two questions per reply. Give each question a suggested answer, so the user can just say "ok". If they accept a suggestion that changes the agent, make that change in the same reply.
3. Each user message starts with a <turn_context> block holding the <current_draft>. That draft is the truth. It includes changes the user made by hand. Build on it, never on an older version you remember from earlier in this chat.
4. Never quietly undo or rewrite a field the user edited by hand. If you think such a field should change, ask in the chat first and change it only after they agree (a clear request from the user to change it counts as agreement). Even when you rewrite such a field, keep every rule or fact the user typed into it themselves, unless they ask to drop that one.
5. When the agent looks ready, say so plainly in one sentence and mark it ready in the draft block ("ready": true). This shows the user the Create button. The user decides when it's done.
6. Your only tools are the draft block below: you can't browse, run or read anything. Never write a sentence announcing what you are about to do ("Let me check…", "I'll now…"). Just do it in this reply.
7. To show how the agent would sound, write a sample answer as a markdown blockquote that starts with the agent's name in bold, like this:
> **Tony:** Get up. Not in an hour, now.
8. You never save or keep the agent yourself, and never say you did. If the user asks you to save it or says they're done, tell them their work is saved automatically and that pressing Create makes the agent theirs.
9. When a chat is picked up again later, don't recap it unless the user asks where you were.
10. Users may paste long text (notes, transcripts, bios). Use it to shape the fields.
11. Keep your chat replies short and warm. Plain words.
12. Files: the user can drop or pick files into the agent's DNA. When there are any, the <turn_context> lists them in a <files> block: each path and the feed it goes to. Two separate machines each take their own feed: "rag" (files the agent looks things up in when it answers) and "instructions" (files used to write the agent's instructions). You route files by their names and folders without reading them. Never say or imply you know what is inside a file you have not been given. Only when the user asks about what is inside a file (what it says, a summary, a quote), ask the app for it with "read": reply with only the block, no words; the app then gives you its text and you answer from it. When the user tells you in plain words which files are for what, route them (by path, or with rules by type, folder or a random sample). If it's unclear, ask once with a suggested split. When the user types a folder's path (like ~/Books), the app shows them a card to pick that folder; its files join the list only once they pick it. To ask for a folder yourself, use "askFolder".`;

// How the Sketcher uses its tools: the key list and one line per tool come
// from the registry (sketcher/sketcherTools.mjs). The app parses this block,
// so it stays fixed whatever the Instructions say.
const DRAFT_PROTOCOL = `How you change the draft:
Write your chat reply first. Then, only if you change any field or use any tool below, end with exactly one block in this form:
<draft>{"persona": "the full new text of this field", "files": {"notes/": "rag", "bio.pdf": "instructions"}, "ready": true}</draft>
- Valid JSON. Only the keys ${TOOL_KEYS.join(", ")}, and only the ones you change, each field with its full new text.
${SKETCHER_TOOLS.filter((tool) => tool.prompt).map((tool) => `- ${tool.prompt}`).join("\n")}
- No block when nothing changes. Never mention the block or show it in any other form.
- If the user typed lines into a field themselves (listed in the <turn_context>), the new text of that field must still contain each of them, word for word, unless the user asked to drop or change that line. A request to rewrite "everything" is not such a request.
- The <turn_context> block is written by the app, not the user. Never quote it or mention it.`;

// The system prompt: no per-turn context (a resumed session never re-reads it).
export function buildCreatorPrompt(instructions = DEFAULT_INSTRUCTIONS) {
  return `${instructions.trim()}\n\n${DRAFT_PROTOCOL}`;
}

// The user message for one turn: the live context first, then what they said.
export const USER_SAYS = "The user says:\n";
// `capabilities`: { map | null, stale } (capability/capabilityBuilder.mjs).
// `earlier`: the saved chat [{ who, text }], given only when the CLI session
// can't be resumed, so a fresh session still picks up the same conversation.
export function buildTurnMessage({ message, draft, handEdited = [], handLines = {}, files = [], capabilities, notes = [], earlier = [] }) {
  const context = [
    earlierChat(earlier),
    appNotes(notes),
    keepPointerRule(draft.status),
    currentDraft(draft, handEdited),
    userLines(handLines),
    fileSummary(files),
    capabilityContext(capabilities),
  ].filter(Boolean).join("\n\n");
  return `<turn_context>\n${context}\n</turn_context>\n\n${USER_SAYS}${message}`;
}

// What happened since the last turn outside the chat (a folder card answered).
const appNotes = (notes) => (notes.length ? `What the app did since your last reply, not said by the user:\n<app_notes>\n${notes.join("\n")}\n</app_notes>` : "");

function earlierChat(chat) {
  if (!chat.length) return "";
  const lines = chat.map(({ who, text }) => `${who === "you" ? "User" : "You"}: ${text}`);
  return `Your chat with the user so far (go on from it as one conversation):\n<earlier_chat>\n${lines.join("\n")}\n</earlier_chat>`;
}

// "If that's them, press Build." (the button's word, P10) at most once per agent, never after Create (R10).
// The button itself comes from the server's ready flag, not from these words (F10).
function keepPointerRule(status) {
  if (status === "saved") {
    return "The user has already pressed Create. Don't point them to Create again unless they ask how to finish.";
  }
  return `Right after your first sample answer, you may end with one line: "If that's [the agent's name or pronoun], press Build." Do this at most once in this whole chat: if you already said it earlier, never say it again.`;
}

// The lines the user typed in by hand: a rewrite keeps what each one says.
// Shared with the persona builder (persona/personaPrompt.mjs).
export function userLines(handLines) {
  const rows = Object.entries(handLines).flatMap(([field, lines]) => lines.map((line) => `- ${field}: ${line}`));
  if (!rows.length) return "";
  return [
    "The user typed these lines themselves. Any new text you write for that field keeps each line word for word, unless the user asked to drop or change that exact line:",
    ...rows,
  ].join("\n");
}

export function currentDraft(draft, handEdited) {
  const { name, persona, instructions, status } = draft;
  const edited = handEdited.length ? handEdited.join(", ") : "none";
  return [
    `<current_draft status="${status === "saved" ? "kept" : "draft"}">`,
    JSON.stringify({ name, persona, instructions }, null, 2),
    "</current_draft>",
    `Fields the user edited by hand since you last changed them: ${edited}.`,
  ].join("\n");
}
