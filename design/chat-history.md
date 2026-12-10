# Chat history in Talk: the spec

Jony (UI Design), 2026-12-10. For **Rauno** (build), **Eraser** (`Reports/chat-history-signoff.md`), **Uncle Bob**
(two small rules, §9). Built on `Reports/chat-history-behaviours.md` (Columbo, **H/W/Q**) and
`Reports/chat-history-magic.md` (Merlin, **M1–M4**, **⚑ E1–E3**). Journey: **UJ6 · Pick up an earlier conversation**.

---

## 0. The user goal, in one line

**Open the agent and keep talking. When I need something older, see it beside me and get to it in one tap.**

Two jobs, kept apart (H1 vs H2/H3):
1. **Carry on** (most visits): land in the talk, at its end, cursor in the box. No choice first.
2. **Go back for something** (fewer visits, more feeling): spot it by title, day and last line; one tap; read or type.

## 1. What I removed, and why

| Cut | Why |
|---|---|
| **Day group headings** (`Today` / `Yesterday` / `This week` / `Earlier`, Merlin §4) | Each row already shows its day. Headings add four labels and a second way to read "when". |
| **`POST /talks/:talkId/open`** in the UI (exists on the server) | Opening a row is *looking*. Looking must change nothing (H3, Merlin rule 2). Sending with the `talkId` already makes a talk the open one (`put`). One way. |
| **An empty "new talk" on the server the moment you press New talk** | It would make a `Today` row and an empty landing next visit (H6). The talk is created only when the first message is sent (§5). |
| **A separate "Continue" button** on a past talk | The box under it already works (H3). |
| **A "Current" section, pins, folders, export, cross-agent search** | No goal in the MVP (Columbo Scope). |
| **Hover previews, unread badges, counts per row** | Badges read as "unread". The last line already says what it was about. |
| **History on `/new`** | One talk there, the try-out (Q-8). `/new` stays as it is. |
| **A delete with a fading row or Undo** | `talkBook.remove` deletes the file now: real loss → one plain confirm (team rule). No magic on deletion. |

## 2. Where it lives

**The agent page, Chat tab only** (`agent-page.html` `#chat`, `agent-page.js`). The talk pane stays exactly where it is
today: the centred 560 px column, box fixed at the bottom. The list never covers the talk on a wide window.

Two layouts, one list component (`talk-list.js`, new), chosen by window width only:

| Window | Where the list is | Breakpoint |
|---|---|---|
| **Wide** (≥ 1120 px) | A **rail** fixed in the empty left margin, beside the talk. Always visible on the Chat tab. | Rail 240 px + 20 px edge + 40 px gap fits beside the 560 px column from 1120 px. |
| **Narrow** (< 1120 px, incl. phone) | Behind **one line** at the top of the Chat pane: the current talk's title with `▾`. Tap → the list takes the talk's place; pick a row → back to the talk. | Same component, `.talk-list.sheet`. |

The rail is shown only while the Chat tab is selected (it belongs to Chat, not to Profile or DNA).

### Wide

```
 ‹ Home                                                                   Sketcher ›
┌ Past talks       New talk ┐               (logo)  Rex
│ [ Search past talks   ⌘F ]│             Profile  DNA  [Chat]
│                           │
│ ● The landlord call  08:10│        …you said you'd call them Friday.
│   It went half well.      │                              It went half well. ▐
│   Salary talk        07:52│        Good. What was the half that worked?
│   Rex: Start with the n…  │
│   Three breaths bef…   Mon│
│   Rex: Try it before yo…  │
│   Hi Rex                  │       [ Talk to Rex                          ]
│   First words · 12 Nov    │
└───────────────────────────┘
```

- Rail: `position: fixed; left: 20px; top: 72px; bottom: 20px; width: 240px; overflow-y: auto`. Solid page colour,
  no glass (ground, not floating). It scrolls on its own; the talk scrolls on its own.
- Head row: `Past talks` (13 px, 500, `--quiet`, the `h2` style) left; `New talk` (13 px, `--text`, `.act` style) right.
- Search field under the head: full rail width, 32 px tall, `--field` background, 1 px `--line` border, radius 9,
  placeholder `Search past talks`, a quiet `⌘F` hint right-aligned inside (hidden on touch devices).
- Rows under the search, 2 px gap.

### Narrow

```
┌──────────────────────────────────┐        ┌──────────────────────────────────┐
│        Profile  DNA  [Chat]      │  tap   │        Profile  DNA  [Chat]      │
│ ● The landlord call ▾   New talk │  ───▶  │ ● The landlord call ▴   New talk │
│                                  │        │ [ Search past talks            ] │
│  …you said you'd call them Fri.  │        │ ● The landlord call        08:10 │
│               It went half well. │        │   It went half well.             │
│  [ Talk to Rex                 ] │        │   Salary talk              07:52 │
└──────────────────────────────────┘        └──────────────────────────────────┘
```

- **C1:** the open list has **no head row of its own**. The sticky switch line stays on top as its head (title or
  `Past talks`, now with `▴`) and carries the single `New talk`. One `New talk` on screen, always.

- The **switch line** sits at the top of `#chat`, `position: sticky; top: 0`, solid page colour, 44 px tall.
  Left: the dot + the on-screen talk's title + `▾` (one button, `aria-expanded`). Right: `New talk`.
  It shows the title so the way back (H6) is always one tap, and the light is still visible (Merlin §5).
- Tap it → the list (same component) replaces `#talk-log` in place, the box hides, focus goes to the search field.
  Tap a row → the talk opens (M2) and the list closes. Tap the switch line again or press Esc → closes, nothing changed.
- In a fresh new talk (no title yet, no dot) the switch line reads **`Past talks ▾`** in `--quiet`.
  Rows: 44 px min height on narrow.

## 3. One row

```
● The landlord call                 08:10
  It went half well.
```

| Part | Shows | Data | Style |
|---|---|---|---|
| Dot | Only on the talk **on screen** (⚑ E1: one marker, always true for what you see) | client state `shownId` | 6 px `--fly` circle, no halo, no animation at rest (`.dot`, already in the page). `aria-hidden` |
| Title | One line, ellipsis | `summary.title` | 14 px, `--text` |
| Day | Right-aligned, never wraps | `summary.updatedAt` → `dayOf()` (§3.1) | 12 px, `--quiet`, tabular numbers |
| Last line | One line, ellipsis. An agent line starts with `[Name]: `; the user's own line has no prefix | `summary.last` `{ who, text }` (on main, `lastLineOf`) | 13 px, `--quiet` |
| Menu `⋯` | Appears on hover and on keyboard focus of the row; always visible on touch | — | 24 px button, `aria-label="More for [title]"` |

- Row: `<li><button class="talk-row" aria-current="true|false">` with the menu button as a sibling. Padding 8 px 10 px,
  radius 8. Hover: `rgba(232,239,224,.06)` background. On-screen row: **the dot only** (no selected background; C5,
  ⚑ E1: one marker). `aria-current="true"` stays for screen readers.
- Dot column is 14 px wide on every row so titles stay aligned whether the dot is there or not.
- **Only talks with words are listed** (`count > 0`). An empty talk never has a row, and no row ever reads `Today`.
- Order: `list()` order (newest `updatedAt` first). **Opening never reorders** (H2). Sending moves that row to the top
  instantly, no slide (Merlin cut). The list is refreshed from `GET /talks` after each answer's `done`.

### 3.1 Day words (`dayOf(iso, now)`, pure, tested)

| When | Shows |
|---|---|
| Today | `08:10` (24 h, the Mac's locale short time) |
| Yesterday | `Yesterday` |
| Within the last 6 days | `Mon` |
| This year | `12 Nov` |
| Older | `12 Nov 2025` |

### 3.2 The first talk (M4)

The **oldest talk with words** (smallest `createdAt`) shows `First words · 12 Nov` (its `createdAt` date) as its day
instead of the plain day. It sits at the bottom of the list, where it already falls. Only that talk shows the build
lines (`Agent built`, `Agent completed`) when opened: `chatEvents(a, build)` are passed to `mountAgentChat` only when the
talk on screen is that one. With one talk, it is both the newest and the first: it shows `First words · [date]`.

### 3.3 The row menu (`⋯`)

Two items, nothing else:
- **`Rename`**: the row's title becomes an inline field (reuse `inline-field.js`, max `TITLE_MAX` 80). Enter saves
  (`PUT /talks/:talkId { title }`), Esc cancels, an empty title gives the automatic one back. No motion.
- **`Delete talk…`**: one plain confirm in the page's existing confirm style (`mountDelete`'s look):
  `Delete "The landlord call"? It can't be brought back.` · `Delete` (the `--fail` colour) · `Cancel` (focused).
  Then `DELETE /talks/:talkId`, the row is removed at once (no fade). If it was on screen, show the talk the server
  returns as `open`; if `open` is null, show an empty new talk (§5).

## 4. Opening Talk: carry on (M1, H1)

1. The Chat tab opens (click, `?tab=chat`, or ←/→ to it). The page already has `a.talk` = the open talk's lines.
2. `agent-page.js` fetches `GET /build` **and** `GET /talks` together (`Promise.all`; today it already awaits
   `/build`, so no added wait). From `/talks`: `open` = the on-screen talk id, the list, and whether the open talk is
   the oldest (for the build lines).
3. Draw the talk **already at its end** before paint (set `scrollTop` before the pane is un-hidden), box focused.
   **0 ms, no fade, no scroll animation, no greeting.** The dot is already on its row in the same frame.
4. **C4:** if the open talk has no words (`a.talk` empty) but the list has talks: land in the **newest talk with
   words** (`talks[0]`, fetched with `GET /talks/:talkId`), drawn as step 3 (end, box focused), `shownId = talks[0].id`.
   **No write to the server**: the server's `open` moves only when the user sends. An empty new talk appears only when
   the user asks for one (§5). (H1: a new talk is asked for, never given by default on return.)

## 5. Start a new talk (M3, H4)

**One way: `New talk`** (rail head, or the switch line on narrow) **or ⌘N** on the Chat tab — the same action.

1. The pane clears **instantly** (no fade), the box is focused, placeholder `Talk to [Name]`. Client state:
   `shownId = null`. **No request is made, no row is added.** The dot leaves the list (nothing on screen has a row).
   The talk just left keeps its row at the top: the way back is the first thing the eye meets (H6).
2. **C2:** while in an empty new talk (`shownId === null`, nothing sent yet), **`New talk` is hidden**
   (`visibility: hidden`, so nothing shifts) and ⌘N does nothing. It shows again after the first send. No dead
   control, no second empty talk.
3. **First send** in it: `POST /talks` (returns the new — or reused empty — talk's summary) → `shownId = summary.id` →
   `POST /talk { message, talkId: shownId }`. Both happen on Enter; the user sees their bubble at once as today.
4. When `GET /talks` comes back after `done`, the new row is born at the top: the **dot appears at the row** (it does not
   travel; C7), then the **title fades in over 200 ms**. Reuse the `--land` fade from `creation-screen.js` (same rule as the `/new` file list, `3de324d`).
   The last line shows with the title.
5. If the title later changes on its own (greeting skipped, §9) the title text cross-fades **once, 300 ms**, never again
   for that talk, and never over a hand-given title (`named`).

## 6. Open a past talk: read or carry on (M2, H2, H3, H10)

1. Click / tap / Enter on a row → `GET /talks/:talkId` (**read**: changes nothing on the server, no reorder).
2. Swap the pane: the new lines are drawn **all at once**, scrolled to the **end** (last exchange in view), then the log
   goes opacity 0 → 1 over **150 ms ease-out**. The old lines are removed at once. Typing works from the first frame.
3. The dot **slides** from the old row to the new one: `translateY`, **180 ms ease-out**. If either row is out of the
   rail's view, it simply appears at the new row.
4. The box keeps focus on a click (so typing just works); on keyboard Enter, focus stays in the list (see §8).
5. Placeholder: always **`Talk to [Name]`** (`talkPlaceholder`), in every talk (C3, ⚑ E2 cut: one word per action).
6. **Sending** in it: `POST /talk { message, talkId: shownId }` (W-5: always the on-screen id). The server makes it the
   open talk and moves it to the top (`put`); its row jumps to the top instantly, the dot stays on it.
7. **Just looking, then leaving**: nothing changed. Next visit lands in the last talk *sent in* (Q-3 decided: matches H1
   and H3; the dot always means "on screen", ⚑ E1).
8. Way back (H10): the row you came from has not moved. Same one tap.

**While an answer is still coming (H13, W-5):** opening another talk or New talk does **not** stop it. The answer
finishes on the server into its own talk (it was sent with its `talkId`); the old pane's `mountAgentChat` is destroyed
and draws nothing further. Its row moves to the top on the next list refresh. Esc still stops an answer, as today,
only while that talk is on screen.

**A long talk that was cut (W-2):** when the on-screen talk has `count >= TALK_KEEP` (200), its log starts with one
quiet line, 12 px `--quiet`, centred: `Earlier lines aren't kept`. No motion.

## 7. Search: the rescue (H5)

- **One way in:** the search field (click) or **⌘F** on the Chat tab (on narrow, ⌘F also opens the list).
- Typing → after **150 ms** of no typing, `GET /talks?q=`. Until there is text, the normal list shows; with text, the
  results take its place in the same rail. Results keep the server order (newest first); they never reshuffle while a
  request is out (late answers for older text are dropped).
- A result row = a normal row, but the second line is the **matched line** (`hit.line`, prefixed with `[Name]: ` for the
  agent) with the matched text in **600 weight** (no colour). A title-only hit (`line: null`) shows the last line.
- **Nothing found:** one quiet line in the list: `Nothing in past talks says "breath"` (the query as typed).
- **Opening a result:** as §6, but instead of the end it lands **at the matched line**: the client finds the first line
  in `lines` whose text includes the query (case-insensitive), the same rule as `findIn`, so it is the same line; no new
  data. It scrolls it to the centre (no smooth scroll) and wraps the matched text in `<mark class="hit">`: a 2 px
  `--fly` underline, no background, that fades out over **1.2 s**, once, then the `mark` is unwrapped. Not clickable
  (⚑ E3). Title-only hit: lands at the end, as §6.
- **Esc** in the field: clears it, the normal list returns; a second Esc moves focus to the box.
- Search text is not kept between visits.

## 8. Keyboard

On the agent page, **only while the Chat tab is selected**:

| Key | Does |
|---|---|
| **⌘N** | New talk (§5). `preventDefault` so the browser/app doesn't open a window. |
| **⌘F** | Focus the search field, its text selected (on narrow: open the list first). |
| **Esc** | Answer running → stop it (today). Else in the search field → §7. Else in the list → focus the box (narrow: close the list). |
| **↓ / ↑** in the search field or on a row | Move focus down / up the rows (no wrap). From the field, ↓ goes to the first row. ↑ on the first row goes to the field. |
| **Enter** on a row | Open it (§6); focus stays on the row so ↓/↑ keep browsing. **Esc** or **Tab** past the list then goes to the box. |
| **Tab** | Normal order: search → rows (one tab stop: the on-screen row, or the first; roving `tabindex`) → that row's `⋯` → box. |
| **⌘↑ / ⌘↓** | Not added. One way to move: the list. |

The Profile | DNA | Chat switch keeps its own ←/→ keys, untouched.

## 9. Data each piece needs

All endpoints exist on `main` (Uncle Bob, `9d75d13`). **Merge `main` into the build branch first** — `last` and
`lastLineOf` are there, not in older branches.

| Piece | Call / function | Status |
|---|---|---|
| List, dot, first-talk mark | `GET /api/agents/:id/talks` → `{ open, talks: [summary] }`; summary `{ id, title, named, createdAt, updatedAt, count, last }` (`talkBook.list`) | exists |
| Open a row | `GET /api/agents/:id/talks/:talkId` → summary + `{ lines }` (`talkBook.read`) | exists |
| Search | `GET /api/agents/:id/talks?q=` → `[summary + { line }]` (`talkBook.search`, `findIn`) | exists |
| New talk, at first send | `POST /api/agents/:id/talks` → summary (`talkBook.start`, reuses an empty open talk) | exists |
| Send in the on-screen talk | `POST /api/agents/:id/talk { message, talkId, from }` (`talkBook.append` via `put`) | server exists; **client change:** `streamTalk` in `agent-page.js` must take and send `talkId`; `mountAgentChat` gets `talkId` and a `getTalkId()` so a first send can create it |
| Rename | `PUT /api/agents/:id/talks/:talkId { title }` (`talkBook.rename`, `cleanTitle`) | exists |
| Delete | `DELETE /api/agents/:id/talks/:talkId` → `{ open }` (`talkBook.remove`) | exists |
| Reopen (`POST …/open`) | `talkBook.open` | exists, **not used by this UI** (§1) |
| Cut talk line | `count` + `TALK_KEEP` (200) | exists; the client needs the constant (200) |

**New, small, for Uncle Bob (flagged):**
- **N1 · Skip greetings in the auto title** (W-4, Q-1, Merlin §4). In `talkTitle.autoTitle`: skip a first user line that
  is only a greeting (`hi`, `hello`, `hey`, optionally followed by the agent's name and punctuation, or `quick question`),
  and use the next user line. If every user line so far is a greeting, use the first. Pure, testable, no engine call.
  A topic title from the engine is **not** in this MVP (it would need a model call per talk).
- **N2 · Never return `Today` as a title to the list.** With the client listing only `count > 0` talks, N1 is enough;
  no server change needed unless a talk has only agent lines (then the title is `Today`: render it as the day of
  `createdAt`, client-side, e.g. `12 Nov`). Recorded so nobody adds a branch for it later.

**Client-only (Rauno):** `dayOf()`, the `First words` rule, `shownId`, the matched-line lookup, the land-on-newest-
with-words rule (§4.4), the land-on-Chat rule (§14 C8).

## 10. States

| State | What shows |
|---|---|
| **Loading the list** (only until `GET /talks` answers; it's awaited with `/build`) | The rail head and search field; no rows, no spinner. The talk itself is already there (M1). |
| **List failed** | One quiet line in the rail: `Past talks couldn't load.` with `Try again` (a text button, `--fly`). The talk still works. |
| **Empty: no talk with words yet** (fresh after Finish without trying it) | **No rail at all** on wide, no switch line on narrow (C6). You are in an empty new talk (§5, C2). The rail appears with the first row (M3). |
| **One talk** | Its row, with the dot and `First words · [date]`. Search hidden until there are **2** talks (nothing to search between). |
| **Opening a talk failed** | The pane stays on the current talk; under the list: `That talk couldn't open.` (12 px `--fail`, gone on the next action). A 404 (deleted elsewhere) refreshes the list instead. |
| **Sending failed** | As today (`#talk-err`, words back in the box). |
| **Demo agent** | No rail, no switch line (the sample talk only, as today). |
| **Draft agent (not finished)** | No rail (as today: `#not-yet`). |

## 11. Motion summary (every timing in one place)

| Moment | What moves | Time | Reduce Motion |
|---|---|---|---|
| M1 return | nothing | 0 ms | same |
| M2 open | log opacity 0→1 | 150 ms ease-out | instant |
| M2 open | dot `translateY` | 180 ms ease-out | snaps |
| M2 from search | `mark.hit` underline fades | 1.2 s, once | shown 1.2 s, then removed, no fade |
| M3 new row | dot appears at the row, then title opacity 0→1 | 0 ms + 200 ms | row and title appear at once |
| M3 title improves | title text cross-fade | 300 ms, once per talk | instant |
| M4 first talk | nothing | — | — |
| New talk, send reorder, delete, rename, list open/close on narrow | nothing | instant | — |

No sound. No halo. The dot never breathes.

## 12. Accessibility

- Rail: `<nav aria-label="Past talks">` with a `<ul>`. Narrow switch: `<button aria-expanded aria-controls>`.
- Rows: `<button>` with `aria-current="true"` on the on-screen talk; accessible name = `title, day, last line`
  (e.g. "The landlord call, 08:10, It went half well."). The dot is `aria-hidden`.
- Search: `<input type="search" aria-label="Search past talks">`; result count announced in a polite live region:
  `3 talks`, or the nothing-found sentence.
- New talk: `<button>` with `aria-keyshortcuts="Meta+N"`; search `aria-keyshortcuts="Meta+F"`.
- Contrast: titles `--text` on the page colour; day and last line `--quiet` (#8C9A90) pass AA for 12–13 px on the dark
  ground. The bold on matched words is weight, not colour.
- Targets: rows ≥ 40 px tall on wide, ≥ 44 px on narrow; `⋯` 24 px with a 32 px hit area.
- Focus is always visible (`:focus-visible` lime outline, already global).

## 13. Acceptance checks (offscreen headless browser on the served page; check what the eye sees)

1. Open the agent page with `?tab=chat`: the first painted frame shows the open talk's last line, the box has focus, and
   no element has an opacity/transform transition running (M1).
2. Exactly one dot is visible in the list, on the row of the talk on screen; no `box-shadow`, unchanged over 10 s.
3. Click a past row: log at full opacity within 200 ms; the rows' DOM order is unchanged; a key pressed within 50 ms
   lands in the box; the last exchange is in view; `GET /talks` order on the server is unchanged after reload.
4. After looking at a past row and reloading: the page lands in the talk last sent in.
5. Send in a past talk: its row is first; the request body carried that talk's `talkId`.
6. `New talk` / ⌘N: no request, no new row, the previous talk is the top row, `New talk` is hidden (C2) and ⌘N again
   does nothing. After the first send: exactly one new row on top, the dot on it, its title fading in; `New talk` is
   back. No row anywhere reads `Today`.
14. Open an agent whose open talk is empty but has older talks: the newest talk with words is on screen at its end, and
    the server's `open` is unchanged (C4).
15. From Home, open a finished agent with a talk with words: the page opens on Chat. A draft, demo or never-talked
    agent opens on Profile; an explicit Profile link still lands on Profile (C8).
16. At 800 px with the list open: exactly one `New talk` on screen (C1). No on-screen row has a selected background (C5).
7. Search `breath`: hits show the matched line with the word in bold; opening one shows the matched line in view with
   `mark.hit`, gone by 1.5 s. A miss shows `Nothing in past talks says "breath"`.
8. The oldest row reads `First words · [date]`; `Agent built` shows only in that talk.
9. Delete: one confirm with `Cancel` focused; after `Delete` the row is gone and the file is gone.
10. At 800 px wide: no rail; the switch line shows the title; tapping it shows the list; picking a row shows the talk.
11. Keyboard only: ⌘F, ↓, Enter opens, Esc → box, ⌘N; every step visible with the focus ring.
12. Reduce Motion: no transitions anywhere; the dot snaps.
13. Start an answer, open another talk before it ends: the answer appears in its own talk when reopened, never in the
    other one.

## 14. Decided by the captain, and what is still open

- **C8 · Land on Chat (Q-7, R1 = Yes, Columbo 2026-12-10).** A **finished** agent with **at least one talk with words**
  opens its page on **Chat** on the plain "open agent" path (Home card). Draft, demo and never-talked agents open on
  Profile. Guards: empty talks don't count; the Profile tab stays one click away and looks the same; explicit Profile
  links (e.g. edit) still land on Profile. Build owner: Rauno. Assumption to check in the first real-use walk.
- **⌘N/⌘F in the Mac app menu.** Assumed free on the agent page (the app has no ⌘N there that I found). If the Mac
  menu binds them, the menu should call the same actions.
- **Words for §6** (Merlin's list): `Past talks` (kept), `New talk` (kept), `Search past talks` (kept), and new:
  `Nothing in past talks says "[q]"`, `First words · [date]` (reused), `Rename`, `Delete talk…`,
  `Earlier lines aren't kept`, `Past talks couldn't load.`, `That talk couldn't open.`. (Cut: `Carry on with [Name]`
  (C3), `Your talks with [Name] will be kept here.` (C6).)
