# Token usage: every AI call counted, split by where it came from

Feature `f-settings-consumption-tab-token-usage` (Settings · Consumption
tab). This update is the backend half: count, keep, report. The tab itself
(Rauno) reads the API below.

## Goal

Every call through the local CLI engine (P1) records its input and output
tokens, tagged with the source that made it and the agent it was for, kept on
disk across restarts, and summed by one API: total, per source, per agent,
per day, over today / 7 days / 30 days / all.

## Sources

| source          | what makes the call                                                      |
|-----------------|--------------------------------------------------------------------------|
| `sketcher`      | the creator chat (each Sketcher turn, its read-file steps too), persona build, capability map, quality scoring |
| `test-ground`   | talking to the agent on its build screen while making / testing it (dna-talk.js) |
| `conversations` | talking to a saved agent on its own page (agent-page.js)                 |
| `other`         | an untagged call — today only the bare P1 test route `POST /api/ask`     |

Knowledge embedding runs on a local model, not the CLI: no tokens, not counted.

## Design

- **Engine reads usage** (`src/engine/streamEvents.mjs` `extractTokenUsage`):
  from the CLI's `result` event, `inputTokens` = `input_tokens` +
  `cache_creation_input_tokens` + `cache_read_input_tokens` (the whole prompt
  the model read), `outputTokens` = `output_tokens`. No `usage` object →
  `null`. `askAgent` / `runClaude` replies carry `usage`.
- **`src/usage/`** — its own module, no HTTP:
  - `estimate.mjs` — `estimateTokens(text)`: ~4 characters per token, for a
    CLI (or engine) that reports no usage.
  - `usageRecord.mjs` — `SOURCES`, `toRecord(...)`: one call → one record
    `{ at, source, agentId, inputTokens, outputTokens, estimated }`. Uses the
    reported usage, else estimates from prompt + message and the reply text
    and marks `estimated: true`.
  - `usageBook.mjs` — `<home>/usage.jsonl`, one JSON line per call, appended
    (home = `~/.agent-creator` or `AGENT_CREATOR_HOME`). A broken line is
    logged and skipped, never fatal.
  - `usageReport.mjs` — pure: records + range + now → the report.
  - `meteredEngine.mjs` — wraps the engine: same `askAgent` / `runClaude`,
    plus an optional `meter: { source, agentId }` option; after a successful
    call it adds the record. A failing write is logged with context and
    never fails the user's call. Failed / cancelled calls are not counted
    (the CLI gives no usage for them).
- **Tagging**: `askWithBlock` passes `meter` through. Creator turn, persona,
  capability, quality builders tag `sketcher`; agent talk takes `from`
  (`test-ground` | `conversations`, default `conversations`) from the talk
  route body `{ from }`; dna-talk.js sends `from: "test-ground"`.
- **Wiring**: `createApp` builds one book on the store's home and hands the
  metered engine to the creator and `/api/ask`.

## API (for Rauno)

`GET /api/usage?range=today|7d|30d|all` (default `all`; anything else → 400)

```json
{
  "range": "7d",
  "since": "2026-11-24T00:00:00.000Z",
  "total":    { "inputTokens": 1200, "outputTokens": 300, "totalTokens": 1500, "calls": 4, "estimatedCalls": 1 },
  "bySource": {
    "sketcher":      { "inputTokens": 900, "outputTokens": 200, "totalTokens": 1100, "calls": 2, "estimatedCalls": 0 },
    "test-ground":   { "...": "same shape" },
    "conversations": { "...": "same shape" },
    "other":         { "...": "same shape" }
  },
  "byAgent": [
    { "agentId": "a1b2c3d4e5f6", "name": "Tony", "inputTokens": 900, "outputTokens": 200, "totalTokens": 1100, "calls": 2, "estimatedCalls": 0,
      "bySource": { "sketcher": { "...": "same shape" }, "test-ground": {}, "conversations": {}, "other": {} } }
  ],
  "byDay": [
    { "day": "2026-11-30", "inputTokens": 1200, "outputTokens": 300, "totalTokens": 1500, "calls": 4, "estimatedCalls": 1,
      "bySource": { "sketcher": { "...": "same shape" } } }
  ]
}
```

- `range`: `today` = since local midnight; `7d` / `30d` = since local
  midnight 6 / 29 days ago (so "7 days" is today plus the six before);
  `all` = everything, `since: null`.
- `bySource` always has all four keys (zeros when unused), so the tab never
  checks for missing ones.
- `byAgent`: biggest `totalTokens` first. `name` is the agent's current
  name; `null` when it has been deleted (its tokens still count). Calls with
  no agent (`other`) are left out of `byAgent`, never out of `total`.
- `byDay`: local calendar days, oldest first, only days with calls.
- `estimatedCalls`: how many of `calls` were estimated (no usage from the
  CLI) — show a "≈" when it is above 0.
- Tokens = what the CLI reports: input includes cached prompt tokens.

## Phases

1. ✅ **Engine reports usage** — `extractTokenUsage`, `usage` on both replies.
   *Tests: fake CLI usage read, missing usage → null.*
2. ✅ **Usage module** — estimate, record, book, report, metered engine.
   *Tests: estimate fallback marked, book survives a reopen and a broken
   line, report ranges / per source / per agent / per day, metered engine
   records and never fails a call on a write error.*
3. ✅ **Tagging + API** — meter threaded through askWithBlock and the four
   Sketcher callers and talk; talk route `from`; dna-talk sends
   `test-ground`; `GET /api/usage`. *Tests: server end to end — a Sketcher
   turn and a talk show up under the right source and agent, a restart
   keeps them, bad range → 400.*

## Status

P1–P3 done, all tests pass. Code: `src/usage/` (tests `src/usage/usage.test.mjs`),
`src/server/routes/usage.mjs`, end to end in `src/server/usage.test.mjs`.
Records start from this build on; calls made before it were never counted.
Consumption tab (Rauno) done: second vertical tab in Settings — total, Sketcher /
Test ground / Conversations, period switch (today / 7 days / 30 days / all, kept
across visits), per-agent list, "≈" plus a note when part was estimated, Try again on
failure. Code: `src/server/public/consumption.js`, `settings-tabs.js`, markup in
`settings.html`; tests in `consumption.test.mjs` and `settings.test.mjs`. The `other`
source (bare `/api/ask` only) counts in the total but has no figure of its own.
Mac app rebuilt and installed in /Applications.
