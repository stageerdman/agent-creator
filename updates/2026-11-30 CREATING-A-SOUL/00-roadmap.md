# CREATING-A-SOUL: roadmap (the moment after Create)

Feature **f-creating-a-soul-the-magical-creation-mom**, 65 % on main
`6140a47` (`Reports/in-progress-features-left.md` §4). Journey steps
**UJ2 · 10** / **UJ3 · 2** → **UJ5** (`updates/2026-11-25 FULL-UX - OPEN/journeys-columbo.md`).

**The gap:** after **Create** the person stays on `/new` with one text line,
*"Created. You can keep changing it."* Nothing hands the new agent over to
its own page and its first talk. The old arc (MAGIC-PASS, 25 Nov) was
deleted with its screens in `793c876` and not rebuilt.

**The arc to build** (from `01-columbo-research.md`, "Must have"):

```
/new         the name arrives (once)  →  [Create]  →  the face inks
                                                        ↓ on its own
/agents/:id  same face at the top  ·  Talk box focused: "Say hello to Clara…"
             first real answer  →  ── First words · 30 Nov ── (once)
```

**Dropped on purpose:** the separate first-sketch wash (the likeness
gathering on main already is the first sketch), the Talk-tab beckon and
its line, any Open / Say hello button, the ring, the agent speaking
first. Reasons in `01-columbo-research.md`.

**Never touched:** the + firefly, orbit, likeness gathering, file glow and
flight, send and thinking fireflies, the Create card. Only what happens
**after** the save succeeds, plus the one-time name arrival, is new.

## Phase 1 · Research

- **Owner:** Columbo.
- **Work:** behaviours after Create, scored; deep dives; the steps the arc
  must have and can drop; watch-outs (editing, refresh, failed first
  answer).
- **Done looks like:** `00-roadmap.md` (this) and `01-columbo-research.md`
  are in this folder and committed. ✅

## Phase 2 · Magic

- **Owner:** Merlin.
- **Work:** `02-merlin-magic.md`. For each kept step (name arrives, Create
  inks the face, hand-over, Say hello, First words mark): the moment, the
  motion in the firefly language already on main (the DNA mark, glow,
  flight; nothing new), timing in ms, the words, and Reduce Motion.
  Settle open question Q1 (the settle length before the hand-over).
- **Done looks like:** one path only, no second ways; every word is in the
  word list (`magic-merlin.md` §6, MAGIC-PASS) or added there; Jony can
  build it without asking.

## Phase 3 · Build

- **Owner:** Jony.
- **Files:** `src/server/public/new-agent.html` (+ a `new-agent.js` module
  if Jony moves the after-Create code out of the page), and
  `left-side.js` only where the Create click ends (`keep()`, line ~490, is
  where the save succeeds today); `src/server/public/agent-page.html` and
  `agent-page.js`; tests in `agent-page.test.mjs` and a test next to the
  new-agent module (or `left-side.test.mjs`).
- **What it does:**
  1. The name arrives once per agent, the first time a real name lands in
     `#name`. Never on a hand rename or while `#name` has focus.
  2. When the save answers ok: the face inks (Merlin's motion), the
     Created line stays, then the page goes to `/agents/:id` on its own.
     Not on any later load of `/new?agent=id`.
  3. On `/agents/:id` the Talk box is focused. While the agent has never
     answered (from its talk history), the placeholder is **Say hello to
     [Name]…**; after, **Talk to [Name]** as today.
  4. **First words · [day Month]** above the first successful answer,
     once per agent, kept on this Mac (`localStorage`, per agent id).
     Fades in the first time only; after a reload it stays still above
     that same answer. Never on an error or a stopped answer. No mark for
     agents that already had answers before this ships.
- **Tests that prove it:**
  1. Unit: the hand-over runs only after a successful Create, never on
     load of a created agent's `/new?agent=id`, never after a failed save.
  2. Unit: the name moment fires once, from empty/default to a real name;
     not on a hand rename.
  3. Unit: placeholder is *Say hello to [Name]…* with no agent answer in
     the history, *Talk to [Name]* after one.
  4. Unit: the mark goes on the first successful answer only; a failed
     first answer gets no mark and the next success gets it; a reload
     shows it once, above the same answer, without the fade; an agent
     with older answers and no stored mark gets none.
  5. Browser check (headless Chrome and WebKit, both motion modes): click
     Create → the face visibly settles on `/new` → the URL becomes
     `/agents/:id` → the Talk box is focused with *Say hello…* → send →
     the mark shows above the answer → reload → one mark, still.
  6. Browser check: refresh on `/new` right after Create stays calm (no
     replay, no jump); Edit from the agent page opens the chat as it was.
- **Done looks like:** `npm test` passes with 0 failures; Jony clicked
  through it once with the server running; `03-jony-build.md` says what was
  built and how it was checked; branch committed and pushed; Start still
  opens the app.

## Phase 4 · Review, fixes, sign-off

- **Owner:** Eraser (review and sign-off), Jony (fixes).
- **Work:** check the build against `01` and `02`. Look for double ways
  (two prompts to talk, a button next to the hand-over), extra steps, a
  mark that shows again, a replay on reload or Edit, and that Reduce
  Motion and a refresh mid-moment behave (watch-outs W1–W7 in `01`).
  `04-eraser-review.md` lists numbered fixes; Jony lands them; Eraser
  re-checks each and that `npm test` passes.
- **Done looks like:** `05-eraser-signoff.md` says **APPROVED** with every
  item marked in, and this folder is renamed without ` - OPEN`. Then the
  feature can be set to shipped.

**Status (30 Nov):** all four phases done. E1–E3 landed in `a19b464`;
`05-eraser-signoff.md` says APPROVED; folder closed.

## Files in this folder

- `00-roadmap.md`: this file (Columbo)
- `01-columbo-research.md`: behaviour research (Columbo)
- `02-merlin-magic.md`: the magic of each step (Merlin)
- `03-jony-build.md`: what was built and how it was checked (Jony)
- `04-eraser-review.md`: numbered fixes (Eraser)
- `05-eraser-signoff.md`: sign-off (Eraser)
