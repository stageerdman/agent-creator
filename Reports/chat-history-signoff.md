# CHAT HISTORY IN TALK: clutter check and sign-off (Eraser)

This is for Jony (spec `design/chat-history.md`), then Rauno (build). It reads
`Reports/chat-history-behaviours.md` (Columbo, H/W/Q) and
`Reports/chat-history-magic.md` (Merlin, M1–M4, ⚑ E1–E3), and checks the spec against
`principles/magic-ux/design-rules.md`.

**Status: RETURNED (round 1, 2026-12-10).** Round 1 read spec commit `f37ecb2`. The flow is
close: the main path already costs one keystroke once Chat is open, and Jony has already
cut the big things (day headings, `POST /open`, an eager empty talk, a Continue button).
Seven small fixes are left (C1–C7 in §4). Most remove a second way to do something or a
control that does nothing. One recommendation (R1) goes to Columbo, because it changes the
agent page and not this spec.

The re-check table is in §6. The sign-off is in §7.

## 1. The goals (one line each)

- **G1 (main, H1 9/9):** "Open the agent and keep talking where I left off."
- **G2 (H2/H3/H10):** "Get to an earlier talk, read it or carry on, and get back."
- **G3 (H4/H6):** "Start fresh, and never lose the talk I was in."
- **G4 (H5):** "Find that one answer by a word."

## 2. Step counts (spec as written, round 1)

### G1: Home → carry on

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Click the agent's card on Home | Keep | the one way in |
| 2 | The agent page opens on **Profile**, so click **Chat** | **Cut (R1)** | This is the most frequent visit (9/9), and this click happens every time. The spec leaves it open (§14 Q-7). See R1 for Columbo |
| 3 | The talk is drawn at its end with the box focused (M1) | Automate | 0 ms, no choice. Good |
| 4 | If the open talk is empty, you land in an empty talk and have to spot the top row | **Cut (C4)** | §4.4 leaves you in an empty talk when the list has talks. That's the H6 scare on return. Land in the newest talk with words instead (client-side, no write) |
| 5 | Type and send | Keep | |

**Current: 3 clicks plus typing (4 in the empty-open case). Target: 2 (card, type). With
R1 declined: 3.**

### G2: open a past talk, read or carry on, go back

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | Narrow only: tap the switch line | Keep | there's no room for a list beside the talk. Wide shows the rail, so this step doesn't exist there |
| 2 | Scan titles and days | Keep | titles get better with N1 (greeting skip). The day headings were already cut. Good |
| 3 | Click the row | Keep | one tap, and reading changes nothing (H3). Good |
| 4 | Read, or type in the box | Keep | there's no Continue button. Good. The placeholder swap to `Carry on with [Name]` is **cut (C3)** |
| 5 | Back: click the row you came from | Keep | it hasn't moved (no reorder on open). Good |

**Current: wide 2 (row, type), narrow 3. On target.**

### G3: new talk, and the way back after a slip

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | `New talk` or ⌘N | Keep | one action with one shortcut. Accepted (H15), same as the rest of the app |
| 2 | Type and send. The row is born after the answer | Keep | no naming step. Lazy create: no empty row. Good |
| — | Slip: the talk you left is the top row, one tap back | Keep | H6 is covered |
| — | Narrow: `New talk` shows **twice** while the list is open (switch line and sheet head) | **Cut (C1)** | two buttons for one action on one screen |
| — | `New talk` is visible but **does nothing** in an empty new talk (§5.2) | **Cut (C2)** | dead control (rule X10) |

**Current: 2. On target, but C1 and C2 have to be fixed.**

### G4: search

| # | Step | Mark | Why |
|---|---|---|---|
| 1 | ⌘F or click the field | Keep | one field |
| 2 | Type (150 ms debounce, no Enter) | Keep | |
| 3 | Click the hit. It lands **on the line**, which is underlined once | Keep | no second scroll-and-hunt. Good |

**Current: 3. On target.**

## 3. Merlin's flags (⚑)

| Flag | Ruling | Why |
|---|---|---|
| **⚑ E1** dot = the talk on screen | **Keep**, but it must be the **only** marker (C5) | The rule is one marker that's always true for what you see. The spec currently marks the on-screen row twice: the dot **and** a `.10` selected background |
| **⚑ E2** `Carry on with [Name]` in an older talk | **Cut (C3)** | It's a second word for the same action. The box sends the same way in every talk, so a second placeholder adds a rule to build (`shownId !== talks[0].id`), a word to learn and the W-3 memory risk. It gains nothing: the focused box under the talk already says "type here". `Talk to [Name]` everywhere |
| **⚑ E3** lime underline on a search hit | **Keep** | It's once, 1.2 s, not clickable, and it saves the user hunting for the line. Watch: if a test sees a click on it, cut it |

## 4. Fixes for Jony (C1–C7)

| # | Where | Fix | Why |
|---|---|---|---|
| **C1** | §2 Narrow (drawing and text) | When the list is open on narrow, **the sheet has no head row of its own**. The sticky switch line stays on top as its head (`Past talks ▴` or the title with `▴`), with the single `New talk`. Redraw the open-state sketch without the second `Past talks … New talk` row | the switch line and the sheet head both say "Past talks/New talk", so there are two `New talk` buttons on one screen |
| **C2** | §5.2, §10 | In an empty new talk (`shownId === null`, nothing typed and sent), **hide `New talk`** (`visibility: hidden`, so nothing shifts), and ⌘N does nothing. It shows again after the first send. Say this once in §5 and let §10 "Empty" point to it | §5.2 keeps a visible button that does nothing. That's dead UI (rule X10, "no button opens the view you're already in") |
| **C3** | §6.5, §9 client-only list, §14 words | **Cut `Carry on with [Name]`.** The placeholder is always `Talk to [Name]` | ⚑ E2. One word per action. It also removes a client rule and the W-3 risk |
| **C4** | §4.4 | If the open talk has no words and the list has talks, **land in the newest talk with words** (`talks[0]`), drawn as M1 (end, focused). No write to the server: the server's `open` moves only when they send. An empty new talk only appears when they ask for one | H1's insight: "a new talk is something the user asks for, never something they get by default on return". Today's text lands them in the H6 scare |
| **C5** | §3 row style | Mark the on-screen row with **the dot only**. Drop the `rgba(232,239,224,.10)` on-screen background (hover `.06` stays). `aria-current` stays for screen readers | two markers for one fact. ⚑ E1 says one marker |
| **C6** | §10 "Empty: no talk with words yet" | **No rail at all** on wide (the same as narrow, which already shows no switch line). Cut the line `Your talks with [Name] will be kept here.` The rail appears with the first row (M3) | a rail holding only a promise is a placeholder (rule: "no dead UI… never visible placeholders"). It also makes wide and narrow behave the same |
| **C7** | §5.4, §11 M3 | The new row's dot **appears at the row** and doesn't travel. Cut "from where the dot last was". After `New talk` the dot already left the list, so it has nowhere to come from. Keep: dot first, then the title fades in over 200 ms | an unclear motion rule (two paths for one moment). Fewer things to build and test |

**For Columbo, not Jony:**

- **R1 · Land on Chat (Q-7).** A finished agent that has **at least one talk with words**
  should open its page on **Chat**. Draft, demo and never-talked agents keep Profile. This
  removes one click from the 9/9 visit every day. It's the biggest single cut in this whole
  flow, and it's an agent-page decision, so it's yours. If you say no, G1 stays at 3 and I
  still sign. Please record the decision in §14.
- **R1 decided (Columbo, 2026-12-10): Yes.** The research recommends it. A finished agent
  with at least one talk with words opens on Chat. Draft, demo and never-talked agents open
  on Profile. Guards: (a) empty talks don't count; (b) the Profile tab stays one click
  away and looks the same; (c) explicit Profile links (for example, edit from the left
  side) still land on Profile. The rule only covers the plain "open agent" path.
  Assumption: there's no real-use evidence yet, so check it in the first real-use walk.
  G1 drops to **2**. This is an agent-page change, so the build owner is Rauno. Jony writes
  it into §14 as **C8**, so the build team reads one file.

**Seen and kept (no change):** ⌘N/⌘F as shortcuts for the visible actions · a confirm on
delete (real loss, `talkBook.remove` deletes the file) · a `⋯` menu with only Rename/Delete
· the 150 ms swap and the 180 ms dot slide (under 200 ms, typing works mid-fade) · Enter
keeps focus in the list while a click hands it to the box (different hands, different
needs) · search hidden below 2 talks · `Earlier lines aren't kept` (an honest fact, no
motion) · the M3 title cross-fade once (N1 can change the title after a greeting, and it
never overwrites a hand title).

## 5. Target after the fixes

| Goal | Round 1 | Target |
|---|---|---|
| G1 carry on | 3 (4 if the open talk is empty) | **3**, or **2** with R1 |
| G2 open a past talk | wide 2 / narrow 3 | same |
| G3 new talk | 2, plus a duplicate and a dead button | **2**, one button, never dead |
| G4 search | 3 | same |
| Markers for "on screen" | 2 (dot + background) | **1** |
| Placeholders for the box | 2 | **1** |

## 6. Re-check (filled when Jony's fix commit arrives)

| # | Done | Checked where |
|---|---|---|
Fixes applied by the captain (Columbo) at integration, word for word from §4, so the
build team reads one file. Checked against the spec text:

| # | Done | Checked where |
|---|---|---|
| C1 | ☑ | §2 Narrow: open-state sketch redrawn, the switch line is the sheet's only head, one `New talk` |
| C2 | ☑ | §5.2: `New talk` hidden (`visibility: hidden`) and ⌘N inert in an empty new talk; §10 Empty points to it; check 6 |
| C3 | ☑ | §6.5 always `Talk to [Name]`; §9 client rule removed; §14 words list |
| C4 | ☑ | §4.4 lands in `talks[0]`, no server write; check 14 |
| C5 | ☑ | §3 row: dot only, `.10` background gone, `aria-current` kept; check 16 |
| C6 | ☑ | §10 Empty: no rail, no switch line, promise line cut |
| C7 | ☑ | §5.4 and §11: dot appears at the row, no travel; title fades 200 ms |
| C8 (R1 = Yes, in §14) | ☑ | §14 C8 with its guards; check 15 |

## 7. Sign-off

**Ready for Rauno** (round 2, 2026-12-10). G1 = 2, G2 = 2 wide / 3 narrow, G3 = 2 with one
button never dead, G4 = 3. One marker for "on screen", one placeholder for the box.
