// The one seam between "what we want from the AI" and "how the Claude Code
// CLI is spelled". Port of the argument building in masters-wheel's
// claude_cli.rs::run_claude (one-shot) and assistant.rs::ask_agent
// (streaming), minus the MCP flags P1 doesn't use. Another CLI (Codex,
// Gemini) would be a second implementation of this one function.

const STREAM_FORMAT = [
  "--output-format", "stream-json",
  // All three are needed for token deltas; they arrive wrapped in
  // `stream_event` lines (masters-wheel wiki, pitfall 8).
  "--include-partial-messages", "--verbose",
];
const ONE_SHOT_FORMAT = ["--output-format", "json"];

function optional(flag, value) {
  return value ? [flag, value] : [];
}

// `readFolder`: the one folder the call may read files from, with the Read
// tool only (Read with Claude, THREE-TO-THRIVE phase 5). Without it, no tools.
const toolArgs = (readFolder) =>
  readFolder ? ["--tools", "Read", "--allowedTools", "Read", "--add-dir", readFolder] : ["--tools", ""];

export function buildClaudeArgs({ systemPrompt, message, resumeSessionId, model, effort, readFolder, stream }) {
  return [
    ...(stream ? STREAM_FORMAT : ONE_SHOT_FORMAT),
    // --system-prompt replaces Claude Code's own prompt; --append-system-prompt
    // makes a persona say "I'm Claude Code" (pitfall 4).
    "--system-prompt", systemPrompt ?? "",
    "--permission-mode", "dontAsk",
    // Without --tools "" every reply carries ~20k tokens of built-in tool
    // schemas (pitfall 5).
    ...toolArgs(readFolder),
    // masters-wheel always paired this with its own --mcp-config. Without
    // it, every MCP server the user has set up in Claude Code is loaded
    // into every call: measured 119,877 vs 548 input tokens for "hi".
    "--strict-mcp-config",
    ...optional("--resume", resumeSessionId),
    ...optional("--model", model),
    ...optional("--effort", effort),
    // `-p` takes no value; the prompt is positional and, with `--`, must be
    // last — a message starting with `-` is otherwise parsed as an option
    // (pitfall 1).
    "-p", "--", message,
  ];
}
