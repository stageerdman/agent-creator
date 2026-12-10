# Past talks: the light left on, and four calm moments

Merlin (Magic Director), 2026-12-10. For **Jony** (`design/chat-history.md`), then **Eraser**
(`Reports/chat-history-signoff.md`).

Builds on `Reports/chat-history-behaviours.md` (Columbo: **H1–H21**, **W-1–W-9**, **Q-1–Q-9**). I don't repeat it.
Words follow §6 of `updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md`. Where a word here and §6 differ, §6 wins.
Ideas that could confuse are marked **⚑ E1…E3** for Eraser (full list in §6).

---

## Summary

**One light is always left on for you.**

Theatres leave one bulb burning on an empty stage overnight, so the next person who walks in never finds it dark.
Homes leave a lamp in the window for someone coming home late. Talk does the same thing. Of all an agent's talks,
**exactly one has the light on: the one on screen.** Opening Talk lands you in it, at its end, with the box ready.
Past talks rest quietly in the list. Opening one moves the light there. Nothing is replayed, nothing is reshuffled
and nothing is lost.

On screen this is a **single small steady firefly dot** next to the row of the talk you're looking at. It's the same lime
dot the app already uses (`--fly`). There's no halo, because in this app a halo means "done". The dot doesn't breathe,
because breathing means "being worked on". Nobody needs it explained: *"the dot is where I am."*

Four rules carry it:
1. **Carry-on never waits.** No motion before the first words. Return is instant (team rule: Daily Talk is never slowed).
2. **Looking moves nothing but the light.** The list order changes only when a message is sent (`talkBook.put`), never
   when a talk is opened (H2, H3).
3. **Old words stay as they were.** A reopened talk is never replayed line by line, re-coloured or rewritten (W-9).
4. **No promise of memory.** No word or motion suggests the agent recalls other talks (W-3). "Carry on" is said only
   inside a talk.

## 1. Who arrives, and what this is really for

- **Mood:** usually unhurried and a little absorbed ("okay, where was I"). Sometimes it's a short spike of alarm ("where
  did my chat go?", H6), or impatience ("I just need that one answer", H3/H5).
- **The true job:** *"Let me pick up where we stopped without starting over."* Underneath that: **"Nothing we said is
  lost, and you'll always find me where I left off."**

## 2. Where else this job is done (searched wide, tested hard)

| Source | How it maps | Verdict |
|---|---|---|
| **A light left on** (the theatre's one bulb on the empty stage overnight; a lamp in the window for someone coming home) | One light on = the one talk you land in. The others rest dark. Coming back = you find the light on and walk straight in | **Kept: the world.** It's the app's own language (light), it maps H1 exactly, and it's one dot, not a scene |
| Banked embers: covering the hearth at night so it can be woken by morning (an old Scottish and Irish home ritual) | A past talk isn't out, only resting. Reopening = it warms back up | **Kept as the feeling of waking** (§3 M2), not as a look. Glowing embers on every row would be busy and orange |
| A ribbon bookmark sewn into a diary | Open the book, it falls open at your page | **Kept as evidence** for "land at the end, never at the top" (H1, Q-4). It isn't a look: a ribbon is a second picture |
| A diary's dated pages: "Monday", "Yesterday" | Rows found by day, not by number | **Kept for the words:** day groups and human days (§4) |
| A bundle of letters, read by their first lines | Title = the first line | Cut. It's exactly today's weak title (W-4). It shows why "Hi Rex" fails |
| A train station board (departures, newest at the top) | Newest first, live | Cut. It's cold and busy, and boards flip when they update, which is the reshuffle people hate |
| A photo album opening with a page-turn | Reopening as a scene | Cut. It's motion on every open and slows H1 |

**Recommended world:** the light left on (below). **Backup 1:** no dot. The row on screen is just Jony's plain selected
state, and the moments in §3 keep their timings. **Backup 2:** the dot only on the open talk the app will land on
next time (`openTalk`), not on the talk being looked at. This is truer to the server, but it's two markers (⚑ E1). I
don't recommend it.

## 3. The moments (2–4 at most; here 4, each one light)

| # | Name (internal) | Serves | What happens (looks and feels) | Lasts | Why it never slows or adds a step | Reduce Motion | Weight / who |
|---|---|---|---|---|---|---|---|
| **M1** | **The light left on** (return) | **H1**, H6 | Talk opens straight into the open talk (`openTalk`), **already at its end** (no smooth scroll, no fade on the lines), caret in the box. The past talks list is beside it with the dot already on that talk's row. There's no greeting and no "welcome back" (team rule). Feels like walking into a room exactly as you left it | **0 ms.** Drawn in the first frame | It's the absence of motion. The box has focus on arrival, so the first key typed goes into the talk | same (nothing moves) | very light: scroll to the end before paint, then `focus()` · Rauno |
| **M2** | **Waking a talk** (open a past one) | **H2, H3, H10**, H5 | Tap or Enter on a row: the talk pane swaps to that talk in **one 150 ms cross-fade**, landing at its **end** with its last exchange in view. All lines appear at once, never one by one. The dot **slides** from the old row to the new one (180 ms, ease-out). If the old row is off screen it simply appears. The list **does not reorder**. The box is ready, and its placeholder reads `Carry on with [Name]` so people see they *may* continue, without a button (H3). **From a search hit:** it lands at the matched line instead, and that line's matched word gets a soft lime underline that fades out over **1.2 s**, once. It's the dot saying "here" | 150 ms swap · 180 ms dot · 1.2 s underline (search only) | Content is readable within 150 ms. Typing works at once, even mid-fade. Reading changes nothing (no `put` on read), so the way back (H10) is the same tap on the row it came from, whose place hasn't moved | instant swap, the dot snaps, the underline is shown for 1.2 s without a fade | light: one CSS opacity tween, one transform on the dot · Rauno. Search landing needs the line's position (Q-5, new data) · Uncle Bob |
| **M3** | **A title lands** (new talk) | **H4, H6**, W-4 | `New talk` (⌘N) clears the pane, focuses the box and **adds no row**: an empty talk is never in the list (H6, `count === 0`). The talk just left keeps its row at the top, so the way back is the first thing the eye meets. When the first message is **sent**, a row is born at the top. The dot lands on it first, then the title **fades in 200 ms after the dot lands**. That's the same rule as the file list on `/new` (commit `3de324d`: the name appears only when its firefly lands). If a better title arrives after the first answer (Q-1), the text cross-fades **once**, 300 ms, and never again. A hand-given title is never replaced (design rule: hand edits win) | 180 ms dot + 200 ms title; 300 ms once if the title improves | It happens after send, while the user is reading the answer. There's no naming step, and the user never has to name a talk | row and title appear at once; the title swap is instant | light: reuses the `--land` fade from `creation-screen.js` · Rauno; title rule · Uncle Bob |
| **M4** | **First words** (the very first talk) | **H9** | The oldest talk (the try-out with `Agent built` / `Agent completed`) shows `First words · 12 Nov` as its day line instead of a plain date. That's the mark already on the word list. When it's opened (M2), the build lines show as they did then, and **only in this talk** | **no motion** | It's a word, not an action. It sits at the bottom of the list where the oldest talk already is | — | very light: one condition on the oldest talk (`createdAt` = build day) · Jony / Rauno |

**Why these four:** M1 is the most frequent moment (H1, 9/9) and its magic is that nothing happens. M2 is the second
most frequent (H2/H3), so it gets the quietest motion that still says "you're here now". M3 turns the scariest slip
(H6) into a non-event and fixes the empty "Today" row. M4 gives the agent's birth its place, at no cost.

**Repeats:** M1 and M2 happen many times a day. Both are under 200 ms, have no sound and don't vary. The underline only
comes after a search, which is rare. M3 happens once per talk, M4 once per agent.

## 4. Names (plain on screen, the light inside)

Labels stay plain (world-and-words). **I add no new feature name.** `Past talks` is already the word for history and
it's the right one: Mia says "my chats with June", and "talk" is already what the app calls one.

| Thing | On screen | Note |
|---|---|---|
| The history list | **Past talks** (§6, kept) | The current talk is in it too, marked by the dot. No separate "Current" heading |
| Start fresh | **New talk** · ⌘N (§6, kept) | One place, always the same spot (H4) |
| Search | **Search past talks** · ⌘F (§6, kept) | Placeholder in the field |
| Search, nothing found | `Nothing in past talks says "breath"` | **new**: says what was searched (H5) |
| Day groups | `Today` · `Yesterday` · `This week` · `Earlier` | **new**: no headings when all talks fall in one group |
| A row's day | `14:20` today, `Mon` this week, `12 Nov` older | from `updatedAt` |
| The first talk's day | `First words · 12 Nov` | §6 mark, reused |
| Box in a reopened past talk | `Carry on with [Name]` | **new**: only in a talk that isn't the latest. The latest keeps `Talk to [Name]` (`talkPlaceholder`) |
| Rename | `Rename` | `""` = back to auto (`talkBook.rename`) |
| Delete | `Delete talk…` with **one plain confirm** today; `Undo` only once the file is kept until Undo passes (W-1, Q-9) | **no magic**: no fade-away or puff (world rule: no magic on deletion) |
| Internal only (not on screen) | *the light left on* (the dot), *waking*, *a title lands*, *First words* | **Columbo:** please add these to §6, plus the new on-screen words above. I touched only this file |

**Titles (Q-1), my call:** skip greetings when picking the title line ("hi", "hello", "hey [Name]", "quick question").
If the first message is only a greeting, use the user's **second** message. If the engine can give a 2–5 word topic
title after the first answer **without delaying it**, use that (M3's one cross-fade). Never show `Today` as a title.
Empty talks have no row.

## 5. What it looks like (sketch)

```
┌ Past talks ───────────── New talk ┐┌ Rex ───────────────────────────────┐
│ [ Search past talks          ⌘F ] ││                                     │
│ Today                             ││  …you said you'd call them Friday.  │
│ ● The landlord call        08:10  ││                                     │
│   Salary talk              07:52  ││  It went half well.                 │
│ This week                         ││                                     │
│   Three breaths before…      Mon  ││  [ Talk to Rex                    ] │
│ Earlier                           ││                                     │
│   Hi Rex · First words · 12 Nov   ││                                     │
└───────────────────────────────────┘└─────────────────────────────────────┘
  ● = the light left on: steady --fly dot, no halo, no breath
```

Placement, narrow windows and keyboard are Jony's. One note for the phone (H19): when the list hides behind a switch, the
switch shows the dot's row title (`The landlord call ▾`), so the way back (H6) stays one tap and the light is still visible.

## 6. Marked for Eraser

| # | Idea | Risk | My call |
|---|---|---|---|
| **⚑ E1** | The dot marks the talk **on screen**, not `openTalk` | After only looking at an old talk and leaving, the next visit lands on the other talk (Q-3). The dot "jumps back" | Keep. One marker, and it's always true for what you see. Backup 2 is on record but uses two markers |
| **⚑ E2** | `Carry on with [Name]` in a reopened past talk | Could read as "it remembers everything" (W-3) | Keep. It's true within the talk. Cut to plain `Talk to [Name]` if a person test reads it as memory across talks |
| **⚑ E3** | The lime underline on a search hit | Could look like a link | Keep. It's 1.2 s, once, and not clickable. Cut if a person clicks it |

## 7. Ideas from inside the world, and the filter

**Kept (above):** one steady dot for the talk on screen · land at the end, drawn before paint · box focused on arrival ·
150 ms swap, all lines at once · the dot slides to the opened row · no reorder on open · `Carry on with [Name]` ·
the search hit's word underlined once · no row for an empty talk · the dot lands, then the title fades in (same as the
`/new` list) · one title cross-fade, never over a hand edit · `First words` on the oldest row · day groups · the phone
switch shows the current title.

**Cut, and why:**
- *Lines of a reopened talk replaying in order "to bring it back":* it reads as regenerating (W-9) and slows H3.
- *A "Welcome back" or "Last time we talked about…" line from the agent:* it breaks "no greeting" and promises memory
  (W-3).
- *Every row with a dim ember dot, the current one lit:* 30 dots looks like unread badges. One dot is enough.
- *The dot breathing:* breathing means "working" in this app.
- *A halo on the current row:* a halo means "done".
- *Rows sliding up when a talk gets a new message, animated:* the reorder happens on send, while the user is in the
  pane. An instant reorder is calmer than motion in the corner of the eye.
- *A chime on opening a talk:* it repeats all day.
- *Titles typing in letter by letter:* theatrics, and slower to read.
- *A small "N days ago" ghost line at the top of an old talk:* the row and the `First words`/day already say it.
- *Fading old talks dimmer by age:* it reads as "less available" and hurts H3 contrast.
- *A firefly that flies off to the trash on delete:* no magic on deletion (world rule).
- *A "resting" or "asleep" label on past talks:* it needs explaining. That's the test, so it's out.
- *A notice at the top of a long talk that "older lines were let go" (W-2), drawn as a fading edge:* it's important, but
  it's a fact, not magic. Plain words, Jony's (`Earlier lines aren't kept`), or raise the cap (Uncle Bob).

## 8. Checks Jony can turn into acceptance

Run in an offscreen headless browser on the served page, never the real screen. Check what the eye sees.

1. Opening Talk: the first painted frame shows the open talk's last line, the box has focus, and no element has an
   opacity or transform tween running (M1).
2. Opening a past row: content is at full opacity within 200 ms, the list's row order is the same as before (DOM order
   compared), and typing a key in the first 50 ms lands in the box (M2).
3. Exactly one dot is visible in the list at any time, and it's on the row of the talk on screen. It has no halo and
   its light doesn't change over 10 s.
4. `New talk` adds no row. After the first send, one row appears at the top, and its title's opacity is 0 until the dot
   has landed (M3). No row ever reads `Today`.
5. A search hit opens with the matched line in view and the word underlined, and the underline is gone by 1.5 s.
6. The oldest talk's row shows `First words · [date]`, and `Agent built` appears only in that talk (M4).
7. Reduce Motion: no tweens anywhere. The swap is instant and the dot snaps.

## 9. Hand-offs

- **Jony:** place the list beside the talk (never in front of it, H1). Put M1–M4 with these timings in the spec. Decide
  Q-3 with ⚑ E1 in mind, and the delete choice (W-1). Write the narrow-window switch.
- **Rauno (via Jony):** pre-paint scroll to the end plus focus, the 150 ms swap, the 180 ms dot slide, and the title
  landing using the `--land` pattern from `creation-screen.js`. Always send the on-screen `talkId` (W-5).
- **Uncle Bob (via Jony):** the title rule in §4 (greeting skip, optional topic title that never delays the answer), the
  search hit's line position (Q-5), and no row for `count === 0`.
- **Eraser:** judge ⚑ E1–E3.
- **Columbo:** add the new words and internal names in §4 to the §6 word list.
