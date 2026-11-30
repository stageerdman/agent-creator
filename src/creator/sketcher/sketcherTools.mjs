// What the Sketcher can do, as the Settings page lists it. Each tool is one
// key of the <draft> block the app applies (creatorPrompt.mjs DRAFT_PROTOCOL,
// draft.mjs, intake/rules.mjs, intake/scanAsked.mjs), so `key` ties a line
// here to the code that carries it out.
export const SKETCHER_TOOLS = Object.freeze([
  { key: "name", name: "Name the agent", description: "Writes what the agent is called." },
  { key: "persona", name: "Write the persona", description: "Writes who the agent is: its voice, character and point of view." },
  { key: "instructions", name: "Write the instructions", description: "Writes what the agent does: its job, rules and limits." },
  { key: "files", name: "Route files", description: "Sends each DNA file, by its path, to knowledge, instructions, both or neither." },
  { key: "rules", name: "Sort files by rule", description: "Routes many files at once by type, folder or a random sample." },
  { key: "read", name: "Read a file", description: "Reads a DNA file's text, only when you ask what is in it." },
  { key: "paths", name: "Read in a folder", description: "Adds the files of a folder you name by its full path to the DNA." },
  { key: "ready", name: "Mark ready", description: "Tells you the agent is ready, which shows the Create button." },
].map(Object.freeze));
