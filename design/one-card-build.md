# One-card build and the clean Agent View: the screen-state spec

Jony, 2026-12-01. Rauno builds from this, in the **real app** (`src/server/public/…`) and the **prototype**
(`presentation/prototype/agent-creator-prototype.html`, its fake server in `presentation/prototype/src/runtime.js` and
`dummy-data.js`) in the same change. Uncle Bob owns any server field marked **(server)**.

Sources: roadmap `updates/2026-12-01 ONE-CARD-BUILD - OPEN/roadmap.md` (**P1.1…P2.3**), Columbo's
`Reports/one-card-build-behaviours.md` (**OC**: C1…, W-1…, Q-1…), Merlin's `Reports/one-card-build-magic.md` (**MG**).
It replaces parts of `design/build-moment.md` (**BM**), `design/agent-page.md` (**AP**) and
`design/profile-dna-switch.md` (**PDS**); each replaced part carries a note pointing here. Everything not named here
stays as those files say (fireflies, roosts, run spot, Stop/Resume, chips, `yours`, ★ moments, DNA tab).

---

## 0. The user goal, and what this deletes

**Goal.** "Turn my pile into an agent that knows what I know, try it, and call it done." Three beats in one column:
**gather** (Sketcher) → **build** (run spot) → **meet** (the agent). Then, every day after: **open it and talk**.

**The common path is four presses:** `+` · drop files · `Build` · `Finish`. Plus typing, which is the point.

**Rules this spec follows everywhere**
1. A **card asks one question and has one green answer**. Once answered, it is a quiet **event line**, never a button.
2. The other answer ("add more", "not satisfied") is **to keep going**: drop, type. Never a button.
3. **One place to chat per screen**: the left side on `/new`, the `Chat` tab on the agent page.
4. Only one **live** card in a chat at any time.
5. The prototype shows exactly what the app shows: no prefill; fake answers have the real shapes (§9).

**Removed** (full list with old locations in §10): the BM Build card's title, rows, counts, time line and its small
right-aligned `Build`; `Started [time] · [n] files`; `Replaced below`; the `Create` card, `Creating…`,
`after the build`, `Created. You can keep changing it.`, `Couldn’t create it. Try again.`; F14 talk over the DNA on
`/new`; the Sketcher log and box after the build; `· from …` and the row hints on Profile; the talk under both tabs;
`[Name]'s own view · no reference`; `First words · [day]`; `Past talks` and `This talk · [title]`.

**Decisions I made on the open questions** (one line each, by the principles):
- **OC Q-1 → after the first answer.** The Finish card appears when the agent's first answer has finished streaming.
  People judge after a taste (C6). Asking before any answer is asking to sign before reading.
- **OC Q-2 → always Profile**, except right after `Finish` (Chat). One rule, no memory to explain.
- **OC Q-3 → one talk.** The Chat tab shows the agent's one talk (`talk[]`), whole. Earlier stored talks stay on disk,
  untouched, unshown (W-8).
- **OC Q-4 → one finish sign (Eraser's call).** `Agent built` on the event line is the only "built". At that moment
  the run spot drops BM §8's `Built · n files`: it shows nothing, or only `[n] had no text` when some files failed
  (`--quiet`, no button). Two "built" signs in one frame would say the same fact twice.
- **OC Q-5 → no way back to the Sketcher on `/new` after the build.** Not satisfied = keep talking, or `Finish` and use
  the agent page's `Sketcher` link. Eraser may overrule.
- **OC Q-6 → nothing.** An answer with no sources shows nothing under it.
- **MG E-F1 (face settle on Finish) → dropped.** The left panel has no face; the likeness on the field is the face.
- **Placeholder → reuse `talkPlaceholder()`**: `Say hello to [Name]…` until the first answer, then `Talk to [Name]`.
  No new words.
- **Green → `--fly` (#D8F26A) filled, text `#0B1410`.** The app's only green. No new colour token.
- **Roadmap R-1 → `Finish` calls `POST /api/agents/:id/save`**, the route `Create` used.

---

## 1. Shared pieces (build once, reuse)

### 1.1 The action card `.card.ask`

One component for both cards. New file **`src/server/public/ask-card.js`** (replaces `build-card.js`'s card; its
pure helpers `buildCounts`, `aboutText`, `startedText`, `buildCardView` are deleted with their tests rewritten, §11).

```js
askCard({ doc, text, label, onPress }) → { el, press(), fold(lineText, lit), error(msg), live }
```

| Part | Spec |
|---|---|
| Element | `div.card.ask` in the chat log (Build card) or in `#finish-slot` (Finish card, §3.5). `role="group"`, `aria-label` = the text. |
| Ground | the log's message ink (`var(--ink)`), radius 12, `box-shadow: inset 0 0 0 1px rgba(216,242,106,.28)` (today's card edge). Padding 16. Width = the log's full width (not 90%). |
| Text | `p`, 14/1.45, `#E8EFE0`, margin 0 0 12px. |
| Button | real `button type="button"`, **full card width**, **min-height 44px**, radius 10, `background: var(--fly)`, `color: #0B1410`, `font: 600 15px/1 var(--font)`. It is the widest control in the column. Focus: `outline: 2px solid var(--fly); outline-offset: 2px`. Hover: `filter: brightness(1.06)`. Pressed: `transform: scale(.98)` 80ms. Contrast #0B1410 on #D8F26A ≈ 14:1. |
| No | title, rows, counts, hints, time, second button, close ✕, link. |
| One press | the first click sets `live=false` at once; further clicks do nothing (double click = one request). |

### 1.2 The event line `.event`

| Part | Spec |
|---|---|
| Element | `p.event` in the log, `role="note"`. Not a bubble: no ground, no edge. |
| Look | 12/1.4, `color: rgba(232,239,224,.72)` (`--quiet` on the agent page), left-aligned with message text (padding-left 12 = a bubble's inner padding), 8px above and below (on top of the log's gap). |
| Dot | `::before` 5px circle, `var(--fly)`, 8px right margin, vertically centred. **Waiting look:** opacity .30, no halo. **Lit look:** opacity 1, `box-shadow: 0 0 5px rgba(216,242,106,.16)` (the FP `done` fly). Never moves. |
| Text | `[Event] · HH:MM` (24 h, from the event's time). Not today → `[Event] · HH:MM · 30 Nov`. |
| Words | `Build started` (waiting dot) → changes **in place, once** to `Agent built` (lit; dot and text cross-fade 400ms). `Agent completed` (lit). Nothing else. |
| No | button, link, hover, tooltip, replay. |

**The fold** (a card becoming its line, MG): frame 0 the button shows pressed; card contents fade 0–120ms; card height
shrinks to the line's height 0–240ms ease-out while its ground and edge fade; the line fades in 120–240ms. Focus moves
to the box (§3). Reduced motion: one frame, card → line.

### 1.3 The chat message look (both screens)

| Who | Look |
|---|---|
| **You** | right-aligned (`align-self: flex-end`), max-width 80%, padding 8px 12px, radius 12, **green bubble**: `rgba(216,242,106,.14)` over the ground (on `/new`, today's `.you` inset wash over `--ink`; on the agent page a plain `background`). Text `#E8EFE0` (never quiet), `white-space: pre-wrap`. Contrast ≥ 11:1. |
| **The agent** | **unchanged from today** on each screen: markdown, its own colour, left, `Used · …` under answers that used files (PDS §2.5, file names link to the DNA row on the agent page; plain text on `/new`). An answer with no sources: **nothing under it.** |
| Waiting | today's wait line on each screen (`…` on the agent page; the glowing dot on `/new`, but with the agent's name, see §3.3). |
| Error | today's: words go back in the box, `It couldn't answer. Press Enter to try again.` in the error colour under the last line. |

New file **`src/server/public/agent-chat.js`**: `mountAgentChat({ doc, log, form, box, agent, events, onAnswer })`
renders the agent's talk with 1.2/1.3 and sends via `streamTalk` (`agent-page.js`) to `POST /api/agents/:id/talk`.
**Both** the `/new` left side after the build and the agent page's Chat tab use it. One component, two places, so they
can never drift.

### 1.4 Where event times come from

| Line | Time |
|---|---|
| `Build started` | `build.startedAt` (GET `/api/agents/:id/build`) |
| `Agent built` | `build.endedAt` when `build.status === 'built'` **(server: add `endedAt` if missing)** |
| `Agent completed` | `agent.savedAt` (GET `/api/agents/:id`) **(server: add `savedAt`, ISO, set by `/save`)** |
| Talk entries | `talk[].at` (ISO) **(server: add `at` on each stored entry)**. Entries with no `at` sort before `Agent completed`. |

On the agent page the Chat tab merges `Agent built`, talk entries and `Agent completed` by time. On `/new` the log
shows lines as they happen.

---

## 2. `/new`: gathering with the one Build card (asks 1, 5)

### 2.1 Gathering (no card)
Today's Sketcher chat, unchanged: header `Sketcher`, placeholder `Tell Sketcher what [Name] is for`, fireflies,
roosts. No Create card ever appears on `/new` (§10).

### 2.2 Card shown
- **When:** the Sketcher's turn sets `proposed` (today's `offerBuild`, BM §4.1). Only the Sketcher proposes; only the
  user's press builds (BM-P2 test 6 stays). If no file is linked, no card; the Sketcher says
  `Link at least one file first.` (today).
- **Where:** directly under the Sketcher message whose turn proposed it.
- **Card:** `askCard` with text **`We have enough knowledge to build a proper agent. Do you want to build it, or add more knowledge?`** and button **`Build`**.
- **Keeps living** while the user drops files or types. Nothing asks "are you sure?". It doesn't come back after each drop.
- **A newer card** (the Sketcher proposes again): the older card is **removed from the DOM** with no line, the new one
  appears under the new message. Never two live cards; never `Replaced below`.
- **Locked phases** (a build already running or paused): no card is offered (today's `if (lockPhase) return`).

### 2.3 Build pressed
- Same frame: button pressed look; `POST /api/agents/:id/build` (today's `onBuild`).
- The card **folds** (1.2) into `• Build started · 17:40` (waiting dot).
- The run spot takes over (BM §5, §6 unchanged): phases, roosts, one `Stop`/`Resume`.
- The chat locks as BM §9 (box keeps shape, takes no typing): placeholder
  `Chat rests while [Name] is built · back when it's done`; paused:
  `Chat rests until the build is finished · Resume above the fireflies`. **Kept.**
- **Build fails to start** (POST not ok): no fold yet: the card stays live, and under the button in 12px quiet
  `Couldn't start the build. Press Build to try again.`
- **Stopped** by the user: the line stays `Build started · 17:40`; the Sketcher chat unlocks (BM). A later proposal
  brings a new card (2.2) and a new `Build started` line on press. The earlier line stays as it is (it's history).

---

## 3. `/new`: the build, the hand-over, the Finish card (asks 2, 3, 4, 5)

### 3.1 The slightly slowed build (ask 2) — a display queue with floors, never fake work (MG)

The run spot and roosts draw from a **display queue** fed by the real server events. The queue only adds floors on how
fast the screen may move. New pure module **`src/server/public/build-pace.js`**:
`pace({ now }) → { push(event), next(t) → event|null, stop(), drained }`.

| Beat | Floor |
|---|---|
| After the press | 0–0.6s: stillness (only the fold plays) |
| Each file's kindle → First light | ≥ 0.6s, first 12 files only |
| Each roost | ≥ one breath (2.4s) of pulse before it shows `written` |
| Between two roosts `written` | ≥ 0.8s |
| Total added time | **cap 8s**. Over the cap: drop the per-file floors first, then shorten roost floors evenly |
| `Stop` | clears the queue **at once**: the screen jumps to the server's state. Never waits for a floor |
| An error event | skips the queue, shows at once |
| Long builds | floors only apply when the screen is ahead of the server; a 20-min build ends on screen within 1s of the server |
| Reduced motion | every beat still shows as a step, same floors, no tweens |
| Prototype | the same module paces its fake stream |

### 3.2 Built: the hand-over (ask 3)
Starts when the **queue** has shown `built` (not the raw event), then holds **+0.6s**, then 600ms:

| ms | What |
|---|---|
| 0 | If the panel is closed, it opens (today's open transition). |
| 0–300 | Every Sketcher message, the Sketcher's lines and cards fade out. They get `hidden` (kept in the DOM, not deleted, never shown again on this screen). |
| 150–450 | Header `Sketcher` cross-fades to the agent's name (`#sketcher-title`). |
| 200–500 | The `Build started` line slides up to be the first line of the log and changes in place to **`• Agent built · 17:48`** (lit, 400ms cross-fade). The run spot shows no `Built ·` line; only `[n] had no text` if files failed (Q-4). |
| 600 | Box unlocks; placeholder `Say hello to [Name]…`; `aria-label` `Message to [Name]`; focus in the box. The box breathes twice (today's M4 breath). |

- Screen reader (one polite announcement): **`[Name] is built. Talk to [Name].`**
- The agent does **not** speak first. No greeting.
- The handle: label `[Name]` (was `Sketcher`), `aria-label` `Open chat with [Name]` / `Close chat with [Name]`.
- From here, messages go to `POST /api/agents/:id/talk` via `agent-chat.js`; the Sketcher's `/chat` is never called on
  this screen again.
- **F14 talk over the DNA (`dna-talk.js`) is not mounted on `/new` at all** (W-5).
- Reduced motion: all of it in one frame, then focus.

### 3.3 Talking to the new agent (on `/new`)
- Messages look as 1.3. The waiting line reads `[Name]…` with today's glowing dot (not `Sketching…`).
- Only the agent answers. Nothing on screen says `Sketcher` (DOM text search, panel and handle).
- Esc while it answers stops that answer (today's Esc), the partial answer stays, the words-back rule as 1.3 error.

### 3.4 The Finish card shows (ask 4)
- **When:** the agent's **first** answer has finished streaming (`done`). Fade in 300ms (reduced: at once).
- **Card:** `askCard` with **`Are you satisfied with the agent?`** and **`Finish`**.
- **Where:** in **`#finish-slot`**, a new element between `#sketcher-log` and `#sketcher-form`, outside the log's
  scroll. So it is always the last thing above the box and never scrolls away while the user tests (W-7). New
  messages appear above it in the log. It does not pulse or breathe.
- Not satisfied = keep talking. No second button, no ✕.

### 3.5 Finish pressed
- Same frame: pressed look, `live=false`, `POST /api/agents/:id/save`.
- **OK:** the card folds (1.2) into **`• Agent completed · 17:55`**, which is appended as the **last line of the log**
  (the slot empties). +600ms: go to the agent page with the Chat tab open: `/agent.html?id=…&tab=chat` (whatever URL
  `handOver()` uses today, plus `tab=chat`). Words typed in the box are kept (today's `keepUnsent`).
- **Error:** no fold; the card stays live; under the button, 12px quiet: **`Couldn't finish. Press Finish to try again.`**
- **Double click:** one request (1.1).
- Reduced motion: fold in one frame, then +600ms the page.

### 3.6 Reopening `/new`
| Draft state | Opens as |
|---|---|
| Gathering, no card | today |
| Gathering, card was live | today's Sketcher chat; the card is offered again only by the next proposal (no replay) |
| Building / paused | today (BM §10), with `Build started · …` as the last line |
| **Built, not finished** | **straight into the agent chat**, no hand-over animation: header `[Name]`, `Agent built · …` first, then the talk so far, then the Finish card in its slot if the talk has ≥ 1 answer. Placeholder by `talkPlaceholder()`. |
| Finished (saved) agent opened via `Sketcher` link | the Sketcher chat as today for a kept agent (change mode). No Build card replay, no Finish card. |

---

## 4. Agent page: layout and the `Profile | DNA | Chat` switch (ask 7)

Files: `agent-page.html`, `agent-page.js`, `capability-view.js`, `agent-chat.js` (new, 1.3).

```
‹ Back                                   Sketcher
        (face)
        [Name]
        description
     [ Profile | DNA | Chat ]
     ───────── the selected panel ─────────
```

- **Tabs:** exactly three `button role="tab"` in a `role="tablist" aria-label="View"`: `#tab-profile`, `#tab-dna`,
  `#tab-chat`, panels `#profile`, `#dna`, `#chat` (`role="tabpanel"`). Same look as today's two tabs.
- **Keys:** roving tabindex; ←/→ move and select (wrap), Home/End first/last. Selecting by keys keeps focus on the tab.
- **Opening tab:** Profile, except `?tab=chat` (after Finish) and `?tab=dna` (unchanged links). The `Used · …` file
  link switches to DNA and lands on the row (PDS §2.5, unchanged).
- **Chat panel holds the only talk on the page.** `#talk`, `#talk-log`, `#talk-form`, `#talk-box` move inside `#chat`.
  Profile and DNA hold **no** box and **no** log.
- Opening the Chat tab (click, or `?tab=chat`): the log scrolls to its end, focus goes to the box.

### 4.1 Page states (unchanged unless noted)
| State | Shows |
|---|---|
| Loading | header only (Back, Sketcher), no tabs |
| Missing (404) | `This agent isn't here` / `It may have been removed.` |
| Error | `Couldn't open this agent` / `Go back and try again.` |
| Demo `?demo=n` | as today (no Sketcher link), all three tabs; the Chat tab shows the demo agent's sample talk (real shapes, 1.3 look) and **no box** (demo has no Talk today) |

---

## 5. Profile tab without source notes (ask 6)

Three rows, in order: `Good at`, `Medium`, `Not trained for`. Each row: label, then its lines.

| Before | Now |
|---|---|
| `Tax returns · from tax.md, rates.pdf` | `Tax returns` |
| Row hints `plenty in the material` · `some in the material` · `not in the material yet` | gone |

- Stays: the chip menu and `yours` (PDS §1.5), empty rows `Nothing here yet.` / `Nothing missing that we know of.`,
  the mapping line `Mapping what [Name] will be good at…`, the ★ moments.
- Which files a line rests on: the DNA tab (W-6). Nothing on Profile points there.
- States: loading = the mapping line; no map yet = the mapping line; map error = today's.

---

## 6. Chat tab (asks 7, 8)

| State | Shows |
|---|---|
| **Loading** | nothing in the panel until the agent arrives (page Loading covers it) |
| **Draft, not built** | one line, quiet, centred in the panel: `Not finished yet. Open the Sketcher to finish, then talk to it here.` No box. (Was `Not created yet…`; `Create` is gone.) |
| **Built, not finished** | same draft line (finishing happens on `/new`; the `Sketcher` link takes you there, §3.6). |
| **Finished, no talk yet** | `Agent built` and `Agent completed` lines if their times exist; box focused, `Say hello to [Name]…`, two breaths (M4, unchanged). |
| **With talk** | merged by time (1.4): `• Agent built · 17:48`, the talk (1.3), `• Agent completed · 17:55`, later talk. The log fills the panel above the box; scrolls to end on open. |
| **Answer streaming** | `…` then the streaming reply (today). |
| **Talk error** | words back in box, `It couldn't answer. Press Enter to try again.` |
| **Long talk** | the whole talk in one scroll (Q-3). No paging, no list. |

- **Box:** Enter sends, Shift+Enter new line (today). Placeholder `talkPlaceholder()`.
- **Removed from the chat:** the `First words · [day]` divider and its one-time light (M5); the
  `[Name]'s own view · no reference` line (`whereFrom()` returns nothing when no passages); `Past talks`, its list,
  and the `This talk · [title]` line (`chat-history-mock.js` is no longer mounted; its file and test go).
- **Kept:** the agent's reply look, markdown, `Used · …`, `Where from` passages when an answer has them (AI replies unchanged).

---

## 7. States of the event lines across time (one table)

| Moment | `/new` log shows |
|---|---|
| Card live | the card (2.2) |
| Build pressed | `• Build started · 17:40` (dim dot) |
| Build stopped | `• Build started · 17:40` stays; chat unlocks |
| Built (queue shown) | that same line becomes `• Agent built · 17:48` (lit), first line of the agent chat |
| Finish card live | in `#finish-slot` under the log |
| Finish OK | `• Agent completed · 17:55` (lit), last line |
| Finish error | the card stays, with its quiet error line |

Never: a pressed card with a working button; two live cards; a card replay on reopen.

---

## 8. Accessibility (every state)

- Cards: `role="group"` named by their text; the button is the only control and is reached by Tab right after the last message.
- Event lines: `role="note"`; the dot is decoration (`::before`).
- Announcements (polite, one each): `[Name] is built. Talk to [Name].` at the hand-over; `Agent completed.` before the page changes.
- Focus: after Build → the box (locked, readable placeholder); hand-over → the box; Finish error → stays on `Finish`; agent page `?tab=chat` → the box.
- Targets ≥ 44px for `Build` and `Finish`; tabs keep today's size.
- Contrast: button 14:1; bubble text ≥ 11:1; event line ≥ 4.5:1 (rgba(232,239,224,.72) on the panel ink and on #0B1410).
- Reduced motion: no tweens anywhere in this spec; every state still shows.

---

## 9. The prototype

- Same files where the prototype bundles the app's public files (`presentation/prototype/build.mjs`); rebuild it after
  each step. Where it has its own copy, the same changes by hand.
- Fake server (`src/runtime.js`) answers with the real shapes: `POST /build` → BuildState with `startedAt`; the fake
  stream ends `built` with `endedAt`; `POST /save` → ok and `savedAt`; `POST /talk` → SSE `delta`, `done { say, used }`;
  `GET /api/agents/:id` → `talk[]` entries with `at`.
- `dummy-data.js`: **no prefill** (team rule): a new agent starts empty; the demo agents' talks carry no `First words`,
  no past-talk lists, no `· from` notes.
- The fake build is paced by the same `build-pace.js`.
- The prototype's own check (`check.mjs`) runs the same acceptance checks as §11 where they apply.

---

## 10. Everything removed (for Eraser)

| Removed | Where it was | Why |
|---|---|---|
| BM Build card title `Build [Name]`, rows Instructions/Knowledge/Skills, counts, `Not used · they stay put`, time `About … · on this Mac · you can stop it`, small right-aligned `Build` | `build-card.js`, `new-agent.html` `.card.build` CSS, BM §4.2 | Ask 1: one sentence, one green button. Roosts and run spot carry the facts |
| `Started [time] · [n] files` | `startedText()`, BM §4.1 | Ask 5: `Build started` → `Agent built` |
| Run spot `Built · [n] files` on a live finish (keeps only `[n] had no text` when files failed) | `run-model.js` built line, BM §8 / E4 | Q-4: `Agent built` is the one finish sign |
| `Replaced below` | `buildCard().replaced`, BM §4.1 | One live card; the old one is simply removed |
| `Create` card, `Creating…`, `after the build`, `Created. You can keep changing it.`, `Couldn’t create it. Try again.`, `showCreate`, `cardLine`, `offerCreate`, `lockCreate`, the P12 caps under the Create card | `left-side.js`, `new-agent.html`, BM §8–9 | Ask 4: `Finish` is the one finish |
| Sketcher messages, cards and name after the build | `/new` left side | Ask 3 |
| F14 talk over the DNA on `/new` | `dna-talk.js` mount | W-5: a second chat |
| `· from [files]` on each Profile line | `capability-view.js`, AP §4, PDS §1.5 | Ask 6 |
| Row hints `plenty in the material` · `some in the material` · `not in the material yet` | `capability-view.js`, AP §4 | Ask 6 |
| Talk under both tabs | `agent-page.html` `#talk`, AP §6 | Ask 7: Chat tab |
| `[Name]'s own view · no reference` | `whereFrom()` | Ask 8 |
| `First words · [day]` divider and its light | `firstWordsText()`, `firstWordsState()`, `.first-words` | Ask 8 |
| `Past talks`, its list, `This talk · [title]` | `chat-history-mock.js` | Ask 8 |
| Quiet-grey left-aligned user lines on the agent page | `#talk-log .you` | Ask 8: right, green bubble |
| `Not created yet…` draft line | `#not-yet` | Words: `Create` no longer exists → `Not finished yet…` |
| **Must never be added** | an "Add more knowledge" button; a "Not satisfied" / "Edit" / ✕ on the Finish card; a greeting from the agent; a confetti or "Congratulations" step; a replay of the hand-over on reopen | One way to do each thing |

---

## 11. Acceptance checks (Rauno writes these as tests; app and prototype)

Each checks what the eye sees (DOM or pixels in an offscreen headless browser), mock engine, fake streams.

**Build flow (`/new`)**
1. Card: exactly the sentence, exactly one `button` `Build`, ≥ 44px tall, background `--fly`, the widest control in the column. No digits, no `min`, no `on this Mac` inside the card.
2. A second proposal: one `.card.ask` in the DOM; no `Replaced below` text anywhere.
3. Typing and dropping files while the card shows: card still live, no dialog.
4. Press `Build`: in the next frame no `.card.ask` button exists; one `.event` reading `Build started · HH:MM`. Double click → one POST.
5. Pacing: a 3-file fake build the server finishes in < 1s shows every roost pulse then `written` in order; screen total ≥ the floors, ≤ server time + 8s.
6. A 20-min fake build ends on screen within 1s of the server. `Stop` mid-floor: screen shows the server state in the next frame.
7. Reduced motion: every beat shows (DOM states in order), no running animations.
8. Built: after the hand-over no visible text `Sketcher` on `/new` (panel, handle, placeholder); header = agent name; first log line `Agent built · HH:MM` with lit dot; focus in the box; placeholder `Say hello to [Name]…`; SR text `[Name] is built. Talk to [Name].`
9. Sending after built hits `POST /api/agents/:id/talk` (network log), never `/chat`; the mock engine got the agent's prompt; the agent sent nothing before the user.
10. No `dna-talk` element on `/new` in any state.
11. Finish card absent before the first answer, present after it, in `#finish-slot`, still visible after 10 more messages (in the viewport).
12. Finish: one POST `/save` (double click too); `Agent completed · HH:MM` is the last log line; within 600ms ± 100 the agent page opens on Chat with the same lines.
13. Finish error (mock 500): card stays live, `Couldn't finish. Press Finish to try again.`, focus on `Finish`.
14. No `Create`, `Creating`, `after the build`, `Started ` + digits, `Replaced below`, `Built ·` text on `/new` in any state (a failed-file count `[n] had no text` may show).
15. Reopen a built, not-finished draft: agent chat straight away, no animation, Finish card if ≥ 1 answer.
16. Every acted-on card is a `.event`; no `button` above the newest card in the log.

**Agent page**
17. Exactly three tabs `Profile`, `DNA`, `Chat`, in that order, `role=tab`; arrows wrap; Home/End.
18. No `textarea` and no talk log inside `#profile` or `#dna`.
19. No `from ` and no `in the material` text in `#profile` (real and demo agent). Chips and `yours` survive a reload.
20. User message: right-aligned, background `rgba(216,242,106,.14)` (pixels), on both screens.
21. Agent reply: screenshot diff against today's reply ≤ anti-aliasing.
22. No `own view`, `no reference`, `First words`, `Past talks`, `This talk` text anywhere on the agent page or `/new` over a full fake talk that includes an answer with no sources; nothing rendered under that answer.
23. `Used · …` file link still switches to DNA and lands on the row.
24. `?tab=chat`: Chat selected, log at its end, focus in the box. Draft: the one `Not finished yet…` line, no box.
25. Old checks rewritten to expect none (not deleted): BM card rows, `Started … · n files`, `Replaced below`, `Create`, M5 `First words ·`, P8 own view, Past talks.
