# P9 · Chat history — update v1

**Goal.** Every kept agent has a normal chat history: each conversation with
it (P8 Talk) is saved, the user sees them listed per agent with a title, a
date and the last line said, and can reopen one and carry on with its context.

**Lead:** Uncle Bob (backend). **Feature:** `f-p9-chat-history`.

## What already exists (FULL-UX 4.1–4.3, commits `5138c07`, `4f945b7`)

- `src/creator/talks/talkBook.mjs` — the talk store. Many talks per agent,
  one open. The agent record keeps the index (`talks`: summaries,
  `openTalk`); each talk's lines are `talks/<talkId>.json` beside it, capped
  at 200 lines. Old records with one `talk` array migrate on first use.
- `src/creator/talks/talkTitle.mjs` — automatic title (first five words the
  user said), hand-given titles, search.
- `src/server/routes/talks.mjs` — list, search, new, read, rename, delete,
  and `POST /talk` with an optional `talkId` that continues a past talk with
  its last 40 lines as context.

So saving, listing with title and date, and continuing are there. Two gaps
stand between that and the brief.

## Phases

### Phase 1 · Last line in the list — DONE
Each summary carries `last: { who, text }` (text cut to 160 characters,
`null` for an empty talk), kept up to date on every append. Summaries saved
before this field get it filled from their lines when listed, so old
history shows it too.
*Tests:* `talkBook.test.mjs` (fresh and older summaries, the cut),
`talkTitle.test.mjs` (`lastLineOf`).

### Phase 2 · Reopen a talk — DONE
`POST /api/agents/:id/talks/:talkId/open` makes a past talk the open one
without touching its date or its place in the list, and answers with its
summary and lines. The agent page (`GET /api/agents/:id`, field `talk`)
then shows that talk, and the next `POST /talk` without a `talkId`
continues it with its context.
*Tests:* `talkBook.test.mjs` (`open`), `agents.test.mjs` (the HTTP walk:
list → open → talk continues it → 404 for an unknown talk).

### Phase 3 · API walk-through and push — DONE
The full HTTP walk in `src/server/agents.test.mjs`; `npm test` green.

### Phase 4 · Screen (not in this update's brief — for the UI team)
The agent page's Past talks still read `chat-history-mock.js`-era data. Wire
them to `GET /talks` (title, `updatedAt`, `last`), `POST /talks/:id/open`
and `POST /talks` (New talk). Backend needs nothing more for this.

## API summary

| Call | Answer |
|---|---|
| `GET /api/agents/:id/talks` | `{ open, talks: [summary] }` newest first |
| `GET /api/agents/:id/talks?q=` | `[summary + { line }]` matching talks |
| `POST /api/agents/:id/talks` | new talk's summary (an empty open talk is reused) |
| `GET /api/agents/:id/talks/:talkId` | summary + `{ lines }` |
| `POST /api/agents/:id/talks/:talkId/open` | summary + `{ lines }`; it is now the open talk |
| `PUT /api/agents/:id/talks/:talkId` | `{ title }` → summary |
| `DELETE /api/agents/:id/talks/:talkId` | `{ open }` |
| `POST /api/agents/:id/talk` | SSE; `talkId` optional (default: the open talk) |

Summary: `{ id, title, named, createdAt, updatedAt, count, last }`.
