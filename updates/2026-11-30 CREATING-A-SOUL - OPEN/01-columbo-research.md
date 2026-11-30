# CREATING-A-SOUL: what a person does right after Create (Columbo)

Feature **f-creating-a-soul-the-magical-creation-mom**. Journey steps:
**UJ2 · 10** and **UJ3 · 2** (Keep / Create) → **UJ5** ("talks to it right
away") in `updates/2026-11-25 FULL-UX - OPEN/journeys-columbo.md`.

## Summary

Pressing **Create** is a signature, and the person's very next wish is to
**try it**. On main today the moment stops dead: the Create card goes
quiet, one line says *"Created. You can keep changing it."*, and they stay
on `/new` with the Sketcher. To meet their own agent they must find Home,
find the row and open it. That gap is most of what is left (Elon's audit,
§4).

The arc must have **four steps**: the name arrives (once), Create inks the
face, the hand-over to the agent's own page with Talk ready (**Say hello to
[Name]…**), and a one-time **First words** mark on the first real answer.
The separate **first-sketch wash** can be dropped: on main the likeness
already gathers in the field, and that *is* the first sketch on screen.

## Scope

**In:** from the first Sketcher draft (because the name arrives then) to the
agent's first real answer in Talk. Files: `src/server/public/new-agent.html`
(+ its module), `left-side.js` (where Create lives today),
`agent-page.html`, `agent-page.js`.

**Out, and why:**
- Everything already working on main: the + firefly, the orbit, the
  likeness gathering, file glow and flight, send and thinking fireflies, the
  Create card itself. The brief says don't touch them.
- The agent speaking first (a greeting from its instructions). It needs a
  server call and makes Talk slower. Daily Talk is never slowed
  (`principles/magic-ux/world-and-words.md`).
- The capability card at launch (P12, feature 7). It has no trigger yet;
  it would crowd this moment. Later.
- Profile editing, the DNA switch, the quality views: their own features.

## What was there before 793c876 (25 Nov, MAGIC-PASS)

The old arc, in five beats (`updates/2026-11-25 MAGIC-PASS - OPEN/magic-merlin.md` §3):
first line → Instructions wash in DNA (`.first-sketch`) → name cross-fades
in the top bar and a pencil letter face draws → **Keep** inks the face
pencil→ink (300 ms), a ring plays, the **Talk** tab beckons with an
underline, the card says *"Say hello in Talk, at the top."* → Talk composer
says **Say hello to [Name]…**, and the mark **First words · [day Month]**
fades in above the first answer. Those screens (`index.html`, `app.js`,
`block-*.js`, `magic.css`) were deleted in `793c876`. Two things changed
since: the face is now the **firefly DNA mark** (not a letter), and Talk
lives on its own page `/agents/:id` (not a tab next to the Sketch). So
"beckon the Talk tab" has nothing to point at any more; a hand-over to the
page replaces it.

## How people do this in similar apps (checked 30 Nov)

- **Character-style apps** (Character.AI and similar): save the character,
  then you are in a chat with it, often with a greeting first. Guides
  disagree whether it drops you in at once or you tap it once more. Either
  way, the job after "save" is **talk to it**.
- **Custom GPT builders**: you stay in the editor after creating, then
  open the GPT or a share sheet. People often test in the preview pane
  first. That is close to our Sketcher chat: testing *while* making, and
  real talking *after*.
- Plain lesson: after a creation, people expect to be **taken to the thing
  they made**, and they judge it by its **first answer**.

## Who presses Create (people pictured)

- **The clone-maker** (UJ2): spent 20–60 min with a folder of their
  teacher's material. Invested, a bit tired, proud. Wants to hear "is it
  really them?"
- **The role-builder** (UJ3): typed one line, two turns, Create. Curious,
  quick, low stakes. Wants to see it work and move on.
- **The tinkerer**: will create, test, go back, change, test again. Many
  agents.
- **The careful one**: afraid of losing the long Sketcher talk, reads every
  line before clicking.
- **The interrupted one**: presses Create at 18:55, a call comes, comes back
  later or refreshes.

## Behaviors, scored

L = likelihood (1–10), F = frequency (1–10). Sorted by L + F.

| # | Behavior | L | F | Reason |
|---|---|---|---|---|
| B1 | **Try it at once**: wants to talk to the new agent right after Create | 9 | 8 | The whole point of making it; UJ2 → UJ5 says "talks to it right away". F 8: once per agent, and tinkerers make many. |
| B2 | **Watch for proof it worked**: eyes stay on screen for a sign that Create really happened | 9 | 8 | Every Create. The quiet text line today is easy to miss next to the glowing fireflies. |
| B3 | **Say a first test line**: "hi", "who are you?", or a real question from their own work | 9 | 7 | Nearly everyone types something small first to see the voice. F 7: once per agent. |
| B4 | **Judge the first answer**: reads it slowly, "is that them?" | 9 | 7 | The peak of the arc (MAGIC-PASS research). Same frequency as B3. |
| B5 | **Notice the name arrive**: sees what the Sketcher called it, often first time | 8 | 7 | The name lands during sketching, in the menu header. Often a surprise; some rename at once. |
| B6 | **Go back to change something** after the first answer ("too soft", "wrong name") | 7 | 7 | Tinkerers always do, others when the first answer disappoints. Edit on the agent page goes to `/new?agent=id`. |
| B7 | **Look at the face**: "that's its face?" | 7 | 6 | The DNA mark is now its picture on Home and its page. Interest is high once, then fades. |
| B8 | **Leave right after Create** (close the app, go Home) | 6 | 5 | The role-builder who will use it tomorrow; the interrupted one. |
| B9 | **Keep talking to the Sketcher** after Create (more tweaks) | 5 | 5 | Some still have one more change. Lower: Create usually means "done for now". |
| B10 | **Refresh or lose the window mid-moment** | 4 | 3 | Rare, but happens when something seems stuck or the Mac sleeps. See watch-out. |
| B11 | **First answer fails** (CLI down, network, stopped) | 4 | 3 | Rare, but on the single most important answer. See watch-out. |
| B12 | **Press Create while typing** a follow-up in the Sketcher box | 3 | 3 | Possible, low. Their unsent words must survive. See watch-out. |
| B13 | **Use the browser Back** after the hand-over (web, not the Mac app) | 3 | 3 | Only in the browser dev server. Lands on `/new?agent=id`. |

## Deep dives (both scores 7 or more)

### B1 + B2 · Try it at once, and the proof it worked

*(Merged: in the person's head these are one moment: "did it work? then let
me try it".)*

- **The moment:** at the desk, the Mac app full screen, after 5–60 minutes
  of sketching. They just read the card *"Ready to create Clara?"* and
  clicked **Create**.
- **The trigger:** the card asked, and they feel it's good enough.
- **Thoughts:** "OK, done. Did it save? … Where is she now? How do I talk
  to her?" For the clone-maker: "Please be him."
- **Emotions:** before: a small held breath, pride mixed with doubt.
  During: impatience if nothing changes for over a second. After: relief
  when the face settles; eagerness, not calm.
- **Expectations:**
  - A clear, **visible** sign of "done" where their eyes are (the card and
    the face), within **~0.5 s** of the click. The save itself is fast.
  - Then to be **taken to it**, with no hunt. Zero extra clicks. People
    from character apps expect to land in the chat.
  - The move should feel **caused by Create**, not random: settle first,
    then go. Too fast (under ~0.8 s) and it feels like being thrown out;
    too slow (over ~3 s) and they start clicking around. *(Assumption from
    common transition practice, not measured here.)*
- **Success:** "I pressed Create, saw it become real, and there she was,
  ready to talk." One continuous thread: the **same face** they watched
  gather is the face at the top of the agent page.
- **Friction and fears:**
  - "Did I lose my Sketcher chat?" They need to know they can come back
    (the chat reloads on `/new?agent=id`, `left-side.js:275`: true today).
  - Being whisked away while still reading the Sketcher's last line.
  - A blank or loading page after the move.
  - Two ways to go (an auto move *and* a button) makes them hesitate.
- **Product insight (MVP):** **Create must hand over to `/agents/:id`
  on its own**, after a short visible settle of the face on `/new`. The
  face is the thread across the two pages. No "Open" or "Say hello"
  button on the card (one way). The text line *"Created. You can keep
  changing it."* stays as the honest words during the settle.

### B3 · Say a first test line

- **The moment:** the agent page has just opened. The face is at the top,
  name and description under it, Talk box at the bottom.
- **The trigger:** an empty Talk box, already focused.
- **Thoughts:** "What do I say? … just say hi." Or a power user's real
  question: "Explain clause 4 in plain words."
- **Emotions:** a little shy (like meeting someone), curious.
- **Expectations:** the box is **focused**, so they can type at once; the
  box invites them by name (**Say hello to Clara…**). No tour, no
  tutorial, no welcome card. The log is empty (nothing fake in it).
- **Success:** typed and sent within seconds, without touching the mouse.
- **Friction and fears:** a box that isn't focused (they click around); a
  placeholder that stays the same as daily Talk (no sense of "first
  time"); any greeting or animation that delays the first send.
- **Product insight:** focus the Talk box on arrival; placeholder **Say
  hello to [Name]…** only while the agent has never answered, then the
  daily **Talk to [Name]**. Derive it from the talk history, not a flag.

### B4 · Judge the first answer

- **The moment:** a second after sending. The thinking state, then words
  stream in.
- **The trigger:** their first line.
- **Thoughts:** "Is that her voice? … yes, that's how she'd say it." Or:
  "Hm, too polite." For portraits of real people this is emotional.
- **Emotions:** before: suspense. During: close reading. After:
  recognition (the peak), or a mild letdown that sends them to Edit (B6).
- **Expectations:** the answer is as fast as any Talk answer; nothing
  waits for an effect. A small, quiet sign that **this was a first** they
  can see later: the old **First words · [day Month]** mark.
- **Success:** "She spoke, and it was her." And the moment is marked, once,
  like a date in a diary.
- **Friction and fears:** a mark on an error, or on a "Stopped" answer
  (feels fake); the mark showing again on the next answer or after a
  reload as if new (cheapens it); a big celebration that clashes with the
  content (the agent might be a blunt editor, or a late parent).
- **Product insight:** the mark **First words · [day Month]** sits above
  the agent's **first successful** answer, once per agent, kept on this
  Mac; it fades in only the first time; after a reload it stays in place,
  still. No words like "born", "alive" or "soul" (W6, real people).

### B5 · Notice the name arrive

- **The moment:** during sketching, often after the first or second
  Sketcher turn. Eyes are on the chat reply.
- **The trigger:** the Sketcher's turn sets a name.
- **Thoughts:** "Oh, it called it Clara. Nice." Or "No, that's not it"
  (and they click the name to rename, it's editable).
- **Emotions:** a small delight: the moment "it" becomes someone.
- **Expectations:** the name appears in the header **once**, noticed but
  not loud; a hand rename later is instant (hand edits win).
- **Success:** they notice it without looking for it.
- **Friction and fears:** the name silently popping in (today
  `creation-screen.js:495` just sets the text, easy to miss); a name that
  animates on every refresh or every Sketcher turn; motion while they are
  typing in the name.
- **Product insight:** keep a one-time **name arrives** moment the first
  time the header goes from empty or the default to a real name. Never on
  a hand rename, never while the name field has focus.

### B6 · Go back to change something

- **The moment:** right after a disappointing or almost-right first
  answer, on the agent page.
- **The trigger:** "too soft", "wrong name", "it doesn't know X".
- **Thoughts:** "Where do I change her? Will I lose what I did?"
- **Emotions:** mild worry, then relief if the Sketcher chat is all there.
- **Expectations:** **Edit** (top right, exists) opens `/new?agent=id`
  with the chat, the fireflies and the face as they left them. **Nothing
  of the creation moment plays again**: no Create card, no ink, no
  hand-over. After their change, the change is live (Create happens once,
  design rule) and they go back by the Home button and the row, or by the
  agent's page.
- **Success:** change one thing, come back, talk again.
- **Friction and fears:** the arc replaying (feels like a second agent was
  made); a second Create card; their talk with the agent gone.
- **Product insight:** the hand-over plays **only right after the click
  on Create**, never on load of `/new?agent=id`. *(Open question Q2: how
  they get back to Talk from `/new` after an edit; today it is Home → row.)*

## The arc: steps it must have, steps it can drop

**Must have (in this order):**
1. **The name arrives**: once per agent, the first time a real name lands
   in the `/new` header (B5).
2. **Create inks the face**: on success of the save, the DNA mark in the
   field settles into its finished, fully lit state, where the eye is; the
   text line *"Created. You can keep changing it."* stays (B2).
3. **The hand-over**: on its own, after the settle, to `/agents/:id`. The
   same face is at the top; the Talk box is focused (B1).
4. **Say hello**: the Talk box reads **Say hello to [Name]…** until the
   agent has answered once (B3).
5. **First words mark**: **First words · [day Month]** above the first
   successful answer, once per agent, kept on this Mac (B4).

**Can drop:**
- **The first-sketch wash** as its own effect. On main the likeness
  already gathers in the field as files are used: that *is* the first
  sketch. A second wash in the menu would compete for the eye (one lead
  effect per beat).
- The Talk tab **beckon** underline and the line *"Say hello in Talk, at
  the top."* (no tab any more; the hand-over replaces pointing).
- Any **Open**, **Say hello** or **Talk now** button on the Create card or
  the agent page (a second way to do the hand-over).
- The `.agent-born` **ring**, confetti, sound, "born / alive / soul" words.
- The agent **speaking first** and the "held breath" (server call; slows
  Talk).
- A welcome card, tour or tooltip on the agent page.
- Any of it on a **hand rename** or on later Sketcher changes.

## Watch-out list (low scores, but could break trust)

- **W1 · Going back to edit (B6).** Edit must open the same chat and
  fireflies, and nothing of the arc replays. A second Create card or a
  second hand-over would feel like a second agent was made.
- **W2 · A refresh in the middle of the moment (B10).**
  - Refresh **before** the save answered: the agent is still a draft;
    `/new?agent=id` shows the Create card again (true today). Fine.
  - Refresh **after** the save, during the settle: the agent is created
    (saved on the server first, motion after). `/new?agent=id` loads
    calm: card quiet, the Created line, **no** replay and **no** automatic
    hand-over. The way to Talk is Home → row, as today. *(Assumption:
    calm beats a surprise jump on a reload.)*
  - Refresh on the agent page before the first answer: still **Say hello
    to [Name]…** (derived from the history), no mark.
  - Refresh after the first answer: the mark stays above that same answer,
    still, no fade.
- **W3 · A first answer that fails (B11).** No mark on an error or a
  stopped answer. The words go back in the box (true today). The mark goes
  on the **next successful** answer, and the placeholder stays **Say
  hello…** until then. Never a celebration on an error.
- **W4 · Unsent words in the Sketcher box at Create (B12).** The hand-over
  must not lose them. *(Assumption: they are kept on this Mac and back in
  the box on Edit. Q3.)*
- **W5 · Reduce Motion.** Every step still says what happened in words or
  a still state: the face shows finished at once, the hand-over still
  happens (a page change is not motion), the mark is there at once.
- **W6 · Agents created before this ships.** They never get a hand-over.
  If they already have answers, they get **no** First words mark (we don't
  know when the first one was, so we don't fake it).
- **W7 · Create fails.** Plain *"Couldn't create it. Try again."* (true
  today), no ink, no hand-over.

## Key insights

1. The job after Create is **"let me meet it"**, not "let me admire it".
   The magic is the **hand-over**, with the face as the thread.
2. Proof first, then move: a visible settle of the face, then go on its
   own. One way only.
3. The peak is the agent's **own first answer**. The app's part is small:
   a focused box that says *Say hello*, and a quiet date mark once.
4. Everything must be **once, and never replayed**: on reload, on Edit, on
   a failed answer.

## Open questions (with the assumption the roadmap works with)

- **Q1 · How long is the settle before the hand-over?** Assume about
  1–2 s from the click, ink included. Merlin sets the exact ms.
- **Q2 · After an Edit, how do they get back to Talk?** Assume Home → row,
  as today (no new button in this update).
- **Q3 · Unsent Sketcher words at Create?** Assume kept on this Mac, back
  on Edit.
- **Q4 · Where is "kept on this Mac" for the mark?** Assume
  `localStorage`, one key per agent id, holding the date and which answer.
- **Q5 · Is "First words · [day Month]" still in the word list?** Yes,
  `magic-merlin.md` §6 (MAGIC-PASS) lists it with **Say hello to
  [Name]…**. No new words are needed.

Sources: [OpenAI help, sharing GPTs](https://help.openai.com/en/articles/8798878-sharing-gpts),
[Android Authority, what is Character.AI](https://androidauthority.com/what-is-character-ai-3389457).
Assumptions are marked; nothing here was tested with real users.
