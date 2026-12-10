// Errors the creator module raises itself. `kind` mirrors ClaudeCliError so
// callers (the server's one error handler) can react without parsing text.
export class NotFound extends Error {
  constructor(message) {
    super(message);
    this.name = "NotFound";
    this.kind = "not-found";
  }
}

export class AgentNotFound extends NotFound {
  constructor(id) {
    super(`No agent with id "${id}".`);
    this.name = "AgentNotFound";
  }
}

export class TalkNotFound extends NotFound {
  constructor(agentId, talkId) {
    super(`Agent "${agentId}" has no talk "${talkId}".`);
    this.name = "TalkNotFound";
  }
}

// A file with no plain text in it (binary, empty, a broken PDF). `reason` is
// the short word the file record keeps so the screen can say why.
export class CantExtract extends Error {
  constructor(name, reason, cause) {
    super(`No text in ${name}: ${reason}.`, cause ? { cause } : undefined);
    this.name = "CantExtract";
    this.kind = "cant-extract";
    this.reason = reason;
  }
}

// The local embedding model can't run now (not downloaded yet and offline,
// or its runtime won't load). Passing: the next change tries again.
export class CantEmbed extends Error {
  constructor(reason, cause) {
    super(`Can't embed: ${reason}.`, cause ? { cause } : undefined);
    this.name = "CantEmbed";
    this.kind = "cant-embed";
    this.reason = reason;
  }
}

// The model answered, but not in the shape asked for (no block, a field
// that isn't text). Nothing is saved from such an answer.
export class BadOutput extends Error {
  constructor(message) {
    super(message);
    this.name = "BadOutput";
    this.kind = "bad-output";
  }
}

// The user stopped a turn (Esc), or it was waiting when they did. Same
// `kind` as an aborted engine call, so the UI has one word for "stopped".
// `cut`: the file a stopped workflow run was cut off in, { path, name, elapsedSec }.
export class Stopped extends Error {
  constructor(cause, { cut } = {}) {
    super("The turn was stopped.", cause ? { cause } : undefined);
    this.name = "Stopped";
    this.kind = "cancelled";
    if (cut) this.cut = cut;
  }
}

// Creating or talking to an agent whose files aren't built yet: the user
// presses Build first. The server answers 409.
export class NotBuilt extends Error {
  constructor(id) {
    super("Press Build first: the agent's files aren't built yet.");
    this.name = "NotBuilt";
    this.kind = "not-built";
    this.id = id;
  }
}

// Input the creator can't use, e.g. a file with no path.
export class BadInput extends Error {
  constructor(message) {
    super(message);
    this.name = "BadInput";
    this.kind = "bad-input";
  }
}

// An agent file (agentFile/) that can't be imported: not a zip, an unsafe
// path, no manifest, a newer major version. One plain reason in the message.
export class BadAgentFile extends BadInput {
  constructor(reason, cause) {
    super(`This agent file can't be opened: ${reason}.`);
    this.name = "BadAgentFile";
    this.reason = reason;
    if (cause) this.cause = cause;
  }
}
