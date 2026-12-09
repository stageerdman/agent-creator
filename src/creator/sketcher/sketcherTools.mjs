// The Sketcher's tools: one registry that both the prompt (creatorPrompt.mjs
// DRAFT_PROTOCOL) and the Settings page read. Each tool is one key of the
// <draft> block the app applies, so `key` ties a line here to the code that
// carries it out. `id` is the tool's number in the Sketcher Capabilities plan
// (T1…T9; null for the draft fields and routes that came before it).
// `prompt` is the tool's one line in the system prompt (null: the key list
// alone says enough); `description` is its line on Settings.
const tool = (id, key, name, description, prompt = null) => Object.freeze({ id, key, name, description, prompt });

export const SKETCHER_TOOLS = Object.freeze([
  tool(null, "name", "Name the agent", "Writes what the agent is called."),
  tool(null, "persona", "Write the persona", "Writes who the agent is: its voice, character and point of view."),
  tool(null, "instructions", "Write the instructions", "Writes what the agent does: its job, rules and limits."),
  tool(null, "files", "Route files", "Sends each DNA file, by its path, to knowledge, instructions, both, neither or a skill (made when new).",
    `"files" maps a file path, or a folder path ending in "/" ("/" means every file), to "rag", "instructions", "both", "none" or "skill:<name>". A file's own entry wins over its folder. "skill:<name>" puts the file in the skill of that name, made if the agent has none yet, and keeps its other routes: use it when the user asks for a skill, e.g. {"files": {"care/feeding.md": "skill:Starter care"}}. Use only paths from the <files> block or a "list" answer.`),
  tool(null, "rules", "Sort files by rule", "Routes many files at once by type, folder or a random sample.",
    `"rules" is a list, applied in order after "files": {"to": "rag" | "instructions" | "both" | "none", "files": {"types": ["pdf", "md"], "in": "books/", "rest": true}, "only": true, "sample": 20}. "types" are file extensions or kinds (text, pdf, document, audio, video, image); "in" is a path or folder of the agent's files, or a list of them; "rest": true means the files no earlier rule in this list picked. Every condition given must hold; no "files" means every file. "sample" keeps a random subset of the picked files: a count (20) or a share ("10%"). "only": true takes that feed away from every file not picked. Examples: "only PDF and MD go to knowledge" → [{"to": "rag", "files": {"types": ["pdf", "md"]}, "only": true}]; "this book for the persona, the rest for RAG" → [{"to": "instructions", "files": {"in": "books/dune.pdf"}}, {"to": "rag", "files": {"rest": true}}].`),
  tool("T1", "list", "List files", "Lists the files in folders you gave it and files you dropped.",
    `"list" asks the app for the agent's files, one path each with size and text mark: {"in": "books/", "types": ["pdf"], "minSize": 1000, "maxSize": 5000000, "limit": 200} (every filter optional; sizes in bytes). Reply with only the block; the app answers and you go on. Use it when the <files> block is a summary and you need paths.`),
  tool("T2", "askFolder", "Browse Folder", "Asks to see a folder. You pick it in Finder.",
    `"askFolder" asks the user for a folder on their computer: {"why": "one short reason", "hint": "~/Courses"}. The app shows a card; you see nothing of the folder until the user picks it. Ask only when it helps the agent; never twice for a folder the user said no to.`),
  tool("T3", "read", "Read a file", "Reads a DNA file's text, only when you ask what is in it.",
    `"read" lists up to 3 file paths of the agent's files whose text the user asked about: ["notes/bio.md"]. Never read a file the user didn't ask about.`),
  tool("T10", "build", "Propose a Build", "Shows a Build card. Only you press Build: nothing is read before that.",
    `"build" shows the user a Build card: {"why": "one short reason"}. Routing files only records where they go; nothing is read, transcribed or built until the user presses Build, and you can never start it yourself. Propose it once files are placed and the user seems done placing them.`),
  tool(null, "ready", "Mark ready", "Tells you the agent is ready, which shows the Create button.",
    `"ready": true means the agent, with this block applied, is ready to be created: it has a name, a persona and instructions that do its job. Add it in every reply while that stays true; leave it out while something important is still missing. Never add it once the draft status is "kept".`),
]);

export const TOOL_KEYS = Object.freeze(SKETCHER_TOOLS.map((entry) => entry.key));
