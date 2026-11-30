# CREATING-A-SOUL: the magic of the arc after Create (Merlin)

Builds on `00-roadmap.md` and `01-columbo-research.md`. Journey: **UJ2 · 10 /
UJ3 · 2 → UJ5**. One path, four moments. Every motion here already exists on
main. Nothing new gets drawn: no new canvas, no new keyframe shape, no new
easing.

## Summary

The world stays the **portrait studio**. Here the person is the **witness**.
The true job of this arc is *"let me meet it"*. In the firefly language a
firefly flashes to say **"here I am"**. So the arc is three flashes and one
open door:

```
/new        the name lights once            (a word flashes, like a firefly)
            [Create] → panel slides away → the face flashes, all dots at once
            → on its own, to its page
/agents/:id same face · the Talk box breathes twice · "Say hello to Clara…"
            first real answer → ── First words · 30 Nov ── lights once, then rests
```

Q1 is settled: **1700 ms** from a successful save to the page change.

## 1. Why this world (short)

Things that do the same job ("it's real now, go and meet it"): a wax seal
then handing over the letter; a potter opening the kiln, then the first cup
of tea from the new pot; a midwife handing over the baby; a ship's naming,
then the first sail; a firefly answering another firefly's flash. I tested
each against the screen. The seal and the kiln need new art (wax, heat).
The baby is the "born/alive" frame we banned (W6). The ship is spectacle.
The **firefly answering** fits with nothing added. The app's fireflies
already flash on a 120 ms rise and a 900 ms fall (`flash()` in
`fireflies-dna.js:36`). A flash already means "I'm here" (`notice()`). The
Sketcher box already "breathes" when it waits for you
(`#sketcher-form.breath`). So the arc speaks the same way: **something
lights when it becomes itself, then it waits for you.**

Backups, one line each, not chosen: *the kiln* (the face "cools" from bright
to rest before the hand-over; same timing, warmer feel, but it needs a new
colour ramp). *The signature* (Create underlines the name; it needs a new
stroke animation).

## 2. Shared pieces (reuse, defined once)

| Piece | What it is on main | Used here for |
|---|---|---|
| **Face flash** | `mark.notice(reduced)`: every lit dot flashes together, 120 ms up and 900 ms down. It never runs under Reduce Motion or twice within 700 ms. | Create inks the face |
| **Panel close** | `closePanel()` in `left-side.js`: 220 ms slide, `cubic-bezier(.4,0,1,1)`, 0 ms under Reduce Motion | Clearing the glass so the face is seen |
| **Box breath** | `@keyframes box-breath` (4.8 s, starting at 600 ms, 2 times) on a focused box; typing or blur stops it | Talk box on arrival |
| **Word lit** *(the flash curve on text)* | `#pick span`'s glow, `text-shadow: 0 0 6px rgba(216,242,106,.55), 0 0 18px rgba(216,242,106,.22)`, with its strength following the flash curve | The name arrives; the First words mark |

**Word lit** is the only piece put together here. It is the existing `#pick`
glow, played once on the existing flash curve. Write it as one CSS keyframe,
the same in both pages:

```css
@keyframes word-lit {            /* the firefly flash, on a word */
  0%    { text-shadow: none; }
  12%   { text-shadow: 0 0 6px rgba(216,242,106,.55), 0 0 18px rgba(216,242,106,.22); }  /* 120 of 1020 ms */
  100%  { text-shadow: none; }
}
.lit { animation: word-lit 1020ms ease-in 1; }
@media (prefers-reduced-motion: reduce) { .lit { animation: none; } }
```

The text colour never changes. Only light moves (the rule from
`chat-firefly-motion.md`). The class is removed on `animationend`, so it
can't replay.

## 3. The moments

### M1 · The name arrives (on /new, once per agent)

- **What happens:** the first time the Sketcher gives the agent a real name,
  the name appears in the menu header (`#name`) and **lights once**
  (`word-lit`, 1020 ms). The face beside it already re-shapes, because the
  DNA look is seeded by the name (`makeLook(name)`, existing). Nothing else
  moves.
- **Meaning:** "it" becomes someone. A firefly's first flash.
- **The feeling:** "Oh, Clara." A small smile, never a fanfare.
- **When it fires** (all must be true):
  1. The name before was empty or `Untitled` (`nameOf` default), and the
     new one is not.
  2. The change came in during a Sketcher turn (`turns.length > 0` in
     `left-side.js`). A hand rename never goes through a turn, so it never
     lights.
  3. `#name` doesn't have focus.
  4. `localStorage['left.named.' + id]` isn't `'1'`. Set it to `'1'` when it
     fires. Also set it with no light when an agent first loads with a real
     name (a reload or Edit), so an old agent never lights later.
- **Timing:** add `.lit` in the same frame the text is set. 1020 ms, never
  blocks, typing elsewhere goes on.
- **Words:** none new. The name itself.
- **Screen reader:** nothing extra. The header text changes, as today.
- **Reduce Motion:** the name just appears (no glow). The flag is still set.
- **Weight:** a few lines of JS plus one keyframe. **Builder:** Jony
  (`left-side.js` `onDna`, or the module where `#name` is set, plus
  `new-agent.html` CSS).

### M2 · Create inks the face (on /new)

- **What happens, in order, from the moment the save answers ok** (`keep()`
  in `left-side.js:490`, after `r.ok`):

```
t = 0       card goes quiet (existing) · line "Created. You can keep changing it." (existing)
            unsent Sketcher words saved (see W4 below)
t = 400     panel closes (existing closePanel, 220 ms)       ← time to read the line
t = 620     face flash: mark.notice(reduced)                 ← all dots, 120 up / 900 down
t = 1700    hand-over: location.assign('/agents/' + id)      ← flash has faded (620 + 1020 = 1640)
```

- **Meaning:** the panel stepping aside is the curtain. The flash is the
  face saying "I'm here", where the eye lands after the glass slides away.
  Proof first, then go (insight 2).
- **The feeling:** "It worked. That's it." Then, before impatience sets in
  (under 3 s), it moves on.
- **Rules:**
  - No ink effect of its own and no ring. The "ink" is the face flash. The
    face shows what is really learned. It never fakes being "whole".
  - Closing the panel here must **not** add a second flash. Clear
    `changedWhileOpen` and `heldWhole` before calling `closePanel()`, then
    call `notice()` once at 620 ms. If a whole flash was held, this flash
    is it (`left.whole.<id>` is set as usual).
  - Focus: `closePanel()` moves focus to the handle. That's fine; the page
    changes 1.3 s later.
  - If the person opens the panel or types during the 1700 ms, the
    hand-over still happens. Their unsent words are kept (W4). One way, no
    cancel.
  - **Failed save (W7):** nothing of this. The card button comes back and
    *"Couldn't create it. Try again."* shows (existing).
- **Words:** *"Created. You can keep changing it."* (existing, unchanged).
  It's the honest line during the settle. No *"Opening Clara…"* and no
  button.
- **Screen reader:** the line is announced by the log's existing
  `aria-live="polite"`. The page change says the rest (new title
  `Clara · Agent Creator`).
- **Reduce Motion:** the line shows at t = 0, the panel closes at 400 ms
  with 0 ms slide, there is no flash (`notice` skips it), and the hand-over
  comes at **1200 ms** (time to read the line, nothing to watch). A page
  change is not motion, so it still happens.
- **Refresh during the 1700 ms (W2):** the timer dies with the page.
  `/new?agent=id` loads calm, with the card quiet and no auto hand-over,
  because the hand-over lives only in `keep()`'s memory and never in
  storage. Correct as is.
- **Weight:** about 10 lines in `keep()`. **Builder:** Jony.

**W4 · unsent words.** At t = 0, if `#sketcher-box` holds text, store it in
`localStorage['left.unsent.' + id]`. In `start()` (the load of
`/new?agent=id`), if that key exists, put the text back in the box with
`giveBack()` and delete the key. Nothing else is shown.

### M3 · The hand-over: the same face (on /agents/:id)

- **What happens:** the agent page opens with the face at the top, at rest
  and lit (createDna on a visit: "files already there are lit at rest").
  There is **no** arrival flash, because the face just flashed on /new and a
  second flash would be noise.
- **Meaning:** the thread. The face the person watched gather is the face
  they meet.
- **One must-fix for the thread:** the agent page draws the logo from all
  of `a.dna`, but /new draws only the gathered (learned) files. If a file
  is still waiting, the two faces differ and the thread breaks. **On the
  agent page, draw the logo from `gatheredFiles(a.dna).prefix`** (import
  from `left-side.js`, the same rule as the /new mark). Both pages then
  draw the same face for the same agent, every time, not only at the
  hand-over.
- **Timing:** none. The page change is plain. The background is the shared
  solid one (`app-background.css`), so there is no flash of white.
- **Reduce Motion:** the same (it's already still).
- **Weight:** one import and one argument. **Builder:** Jony
  (`agent-page.html` `face()`).

### M4 · Say hello (Talk box on /agents/:id)

- **What happens:** on every load of a created agent's page, the Talk box
  gets focus (`box.focus({ preventScroll: true })`). While the agent has
  **never answered**, its placeholder reads **Say hello to [Name]…** and the
  box **breathes twice** (the existing `box-breath`: 4.8 s, starting at
  600 ms, 2 times; typing or blur stops it). After the first answer the
  placeholder reads **Talk to [Name]** and there is no breath, ever.
- **"Never answered"** = no turn with `who === 'agent'` in `a.talk`, and no
  successful answer this visit. It comes from history, not from a flag.
- **Meaning:** the box is a firefly waiting for you, the same as the
  Sketcher box. The person already knows this light from /new.
- **The feeling:** invited by name, a bit shy, typing at once.
- **Halo:** the breath needs the Sketcher box's resting halo and focus
  light on `#talk-box`. Copy those two rules from `#sketcher-box` (the
  `box-shadow` at rest and on `:focus`, plus `transition`). That's reuse of
  the same values, not a new look.
- **Words:** **Say hello to [Name]…** (with the ellipsis, MAGIC-PASS §6),
  then **Talk to [Name]** (no ellipsis, as on main).
- **Reduce Motion:** focus and the placeholder stay. No breath.
- **Never:** a greeting from the agent, a welcome card, a tooltip, a "Say
  hello" button.
- **Weight:** about 6 lines of JS and 3 CSS rules. **Builder:** Jony
  (`agent-page.js`, `agent-page.html`).

### M5 · First words (once per agent, kept on this Mac)

- **What happens:** above the agent's **first successful answer**, a quiet
  divider appears:

```
            ───────  First words · 30 Nov  ───────
Clara: "…"
```

  It **lights once** (`word-lit`, 1020 ms) the first time. After that it
  stays still forever, above that same answer.
- **When it's placed:** at the **first `delta`** of the answer (the
  moment the first words appear, never before), as the first child of the
  reply element (`div.agent`), so the answer never jumps down later. If the
  answer then fails, the reply is removed (existing) and the mark goes with
  it. No mark, nothing stored. The next success gets it.
- **When it's kept:** only after `streamTalk` resolves (done). Store
  `localStorage['talk.first.' + id] = '2026-11-30'` (the ISO day, local
  time).
- **Who gets one:** only an agent whose `a.talk` had **no** agent turn when
  this page loaded and whose key is unset (W6: older agents with answers
  never get a fake one).
- **On reload:** if the key is set, draw the mark without `.lit` above the
  **first** `who === 'agent'` turn in `a.talk`. Failed answers are never
  saved, so that turn is the first words.
- **Date:** from the stored ISO day:
  `toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })` → `30 Nov`.
- **Look:** 12 px, `var(--quiet)`, centred. A 1 px `var(--line)` rule on
  each side (flex, `::before`/`::after`, `flex: 1`). Margin 18 px above and
  8 px below. Only the words glow.
- **Markup:** `<p class="first-words" role="note">First words · 30 Nov</p>`.
  The text is the real words, so screen readers read them as written.
- **Meaning:** a date in a diary. The app's part is small. The peak is
  the agent's own voice.
- **Reduce Motion:** the mark is there at once with no glow, and it still
  appears at the first delta.
- **Never:** on an error, on a stopped answer, again on the second answer,
  re-lit on reload, confetti, sound, or "born", "alive", "soul".
- **Weight:** about 20 lines of JS and 4 CSS rules. **Builder:** Jony
  (`agent-page.js`, `agent-page.html`).

## 4. Words (all already in the word list, no new ones)

| Where | On screen | Source |
|---|---|---|
| /new header | *[Name]* (lights once) | existing |
| Create card, after a successful save | **Created. You can keep changing it.** | on main (`left-side.js:496`) |
| Create failed | **Couldn't create it. Try again.** | on main |
| Talk box, never answered | **Say hello to [Name]…** | MAGIC-PASS `magic-merlin.md` §6 |
| Talk box, after | **Talk to [Name]** | FULL-UX `magic-merlin.md` §6 |
| First words mark | **First words · [day Month]** | both §6 lists |

Removed, never to be shown: *"Say hello in Talk, at the top."* (no tab to
point at any more).

## 5. Timing table (for tests)

| Moment | Motion | ms | Reduce Motion |
|---|---|---|---|
| M1 name | `word-lit` | 1020 | none, text appears |
| M2 line | text appears | 0 | same |
| M2 panel | `closePanel` slide | at 400, lasts 220 | at 400, lasts 0 |
| M2 face | `notice()` flash | at 620, lasts 1020 | none |
| M2 hand-over | `location.assign` | at **1700** | at **1200** |
| M4 breath | `box-breath` ×2 | starts at 600, 4.8 s each | none |
| M5 mark | `word-lit` | at the first delta, 1020 | none, mark at once |

Read reduced motion once per moment from
`matchMedia('(prefers-reduced-motion: reduce)')`, as both pages already
do.

## 6. Ideas I weighed, and cuts

Kept: the name lights · panel steps aside · face flash · hand-over at 1700 ·
same face from the same rule · box breathes · Say hello · First words lights
at the first delta.

Cut:
1. **A flash on arrival on the agent page.** It would be the second flash in
   a second. The face at rest is the proof it is the same one.
2. **The face flying from /new to the agent page's header** (a shared-element
   flight). Real magic, but two pages mean faking it across a load. Heavy and
   brittle in the Mac webview.
3. **A fade-out of the field before leaving.** It adds time and means
   nothing. The solid background already makes the change calm.
4. **"Opening Clara…" text.** It narrates. The line already present is
   honest enough.
5. **Talk box glows in the agent's topic colours.** Pretty, but it means
   nothing to the person.
6. **The mark's dot as a living firefly that keeps blinking.** It repeats
   forever above an old answer and draws the eye from reading.
7. **Mark placed after the stream ends.** It pushes the answer down while
   they read. Placed at the first delta instead.
8. **The face flashing at each Sketcher name change.** Only the first name
   is a moment. Renames are daily work.
9. **The hand-over waiting for the person to stop reading** (pointer idle).
   That's a second rule and unpredictable. A fixed 1700 ms is one rule.
10. **A soft note on First words.** No sound in the app (FULL-UX §8).
11. **Placeholder with the agent's own greeting.** Words in its mouth it
    never said.
12. **Typing in the Talk box makes the face blink.** Charming once, and it
    keeps going all day in daily Talk.
13. **A "first" badge on Home's row.** Not on this journey step.
14. **Ink: dots go grey to lit one by one.** It replays the gathering, which
    is already seen, and it lies when files are still waiting.
15. **Keeping the panel open and flashing the face behind the glass.** Under
    the 4 px blur the flash reads as a smudge, and on narrow screens the
    panel covers the face entirely.

## 7. Hand-off

**Jony (build):** M1–M5 exactly as above, in `left-side.js` (`keep()`,
`onDna`, `start()` for unsent words), `new-agent.html` (the `word-lit`
keyframe), `agent-page.js` and `agent-page.html` (focus, placeholder,
breath, halo, mark, logo from `gatheredFiles`). Tests: the roadmap's
1–6, plus:
- the hand-over fires at 1700 ms (1200 ms under Reduce Motion) after an ok
  save, and never on load
- `notice()` is called exactly once in M2
- the name lights only through a turn, from the default name, once
- unsent words come back on Edit
- the mark is a child of the reply and goes away with it on error

**Eraser (review):** check the "Never" lines in M2–M5 and cuts 1, 4 and 9
especially. Exactly one flash in M2, and nothing replays on reload or Edit.

Keys this adds to `localStorage`, per agent id: `left.named.<id>`,
`left.unsent.<id>` (deleted after use), `talk.first.<id>`.
