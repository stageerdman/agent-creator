# One-card build and the clean Agent View: roadmap

Columbo, 2026-12-01. Research: `Reports/one-card-build-behaviours.md` (called **OC**: behaviours **C1…**, watch-outs
**W-1…**, open questions **Q-1…**). Magic: `Reports/one-card-build-magic.md` (Merlin). Spec: `design/one-card-build.md`
(Jony, called **OCB**). Sign-off: `Reports/one-card-build-signoff.md` (Eraser). Builders: **Rauno** (UI, real app and
prototype), **Uncle Bob** (server, where a phase needs it).

It builds on `updates/2026-12-01 BUILD-MOMENT - OPEN/roadmap.md` (called **BM-P1…P6**) and `design/build-moment.md`,
`design/agent-page.md`, `design/profile-dna-switch.md`. Where this roadmap and those differ, this one wins for the parts
named below. The fireflies, roosts, the run spot and its one Stop/Resume stay as BM built them.

**Goal:** one card to build, one card to finish, and one chat. The user gathers knowledge, presses one green **Build**,
watches a slightly slowed build, then talks to the new agent on the same left side and presses one green **Finish**. The
Agent View shows who the agent is and lets you talk to it, with nothing on screen that doesn't help.

**The 8 user asks, and where they land**

| # | Ask | Phase |
|---|---|---|
| 1 | One card: `We have enough knowledge to build a proper agent. Do you want to build it, or add more knowledge?`, with one big green `Build` | P1.1 |
| 2 | A slightly slowed build | P1.2 |
| 3 | After the build the left side becomes a chat with the new agent; the creator AI (Sketcher) hides | P1.3 |
| 4 | A final card: `Are you satisfied with the agent?`, with one green `Finish` | P1.4 |
| 5 | Any action on a card turns that card into a small event line in the chat (`Agent built`, `Agent completed`) | P1.1, P1.4 |
| 6 | No source notes in Good at / Medium / Not trained for | P2.1 |
| 7 | A third `Chat` switch next to `Profile` and `DNA` | P2.2 |
| 8 | Cleaner chat: user messages on the right in green bubbles, AI replies unchanged; the `[Name]'s own view · no reference` line, the `First words · 1 Dec` divider and `Past talks` all removed | P2.3 |

**Rules for every phase**
- Build the phases in order. Each step ships on its own, with `npm test` green and Start opening the newest app.
- **Real app and prototype together.** Every step lands in the app (`src/server/public/…`) and in the prototype
  (`presentation/prototype/agent-creator-prototype.html`) in the same change. The prototype shows only what the app
  shows (team rule), and its fake answers have the real server's shape.
- Each test checks what the eye sees (DOM or pixels in an offscreen headless browser against the served page). Never
  capture the real screen. Fake streams and a mock engine, never real Claude.
- Old checks that ask for the old behaviour (the BM Build card rows, `Started [time] · [n] files`, `Create`, `First
  words ·`, `Past talks`, `· from …`) are rewritten to check the opposite, not deleted.
- One way to do each thing: one way to build, one way to finish, one place to chat on each screen.

---

## P1. The build flow: one card, a slowed build, the agent's chat, one Finish

Screen: `/new` (the creation screen) in the app, and the prototype's build screen.

### P1.1 The one Build card (asks 1 and 5)

**Build:** when the Sketcher judges the knowledge is enough (today's moment it offers the BM Build card, BM §4.1), it
shows one card in the chat with exactly the words `We have enough knowledge to build a proper agent. Do you want to
build it, or add more knowledge?` and **one** big green button, `Build`. "Add more knowledge" is not a button: the user
just keeps dropping files or chatting (OC C3). Pressing `Build` turns the card, in the same frame, into one small event
line: `Agent built` once the build finishes (until then the run spot speaks, BM §5). The AI still can never start a build
(BM-P2 test 6 stays).

**Done looks like**
- [ ] The card holds exactly that sentence and exactly one `button`, `Build`, green, at least 44 px tall and the widest
      control in the chat column.
- [ ] No category rows, counts, `Not used`, time or `on this Mac` on the card (the run spot and roosts keep those facts).
- [ ] Only one live card at any time; an older one is gone, not `Replaced below` (OC W-3).
- [ ] After the click the card is no longer a card: no border, no button. It is one quiet line in the log, and it reads
      `Agent built` when the server says `built`.
- [ ] Adding a file or typing after the card shows keeps the card live; nothing asks "are you sure?".
- [ ] Same in the prototype.

### P1.2 The slightly slowed build (ask 2)

**Build:** the build visual (BM P5: roosts filling, syncing, written) is paced so a person can follow it: a short build
never flashes past. Merlin's `Reports/one-card-build-magic.md` gives the seconds per beat; reuse the firefly progress
style only (`design/firefly-progress.md`), no second progress style. Slowing is a floor on how fast the *screen* moves,
never a wait added to the server's work, and never on a long build (OC W-4).

**Done looks like**
- [ ] A 3-file fake build that the server finishes in under 1 s still shows each roost filling, syncing and `written`,
      in order, over Merlin's minimum time (pixels at each beat).
- [ ] A long fake build (20 min) takes no extra time on screen beyond the server's own finish (± 1 s).
- [ ] The one Stop/Resume works during the slowed part exactly as in BM-P4.
- [ ] Reduced motion: every beat still shows, with no tweens.
- [ ] Same pacing in the prototype.

### P1.3 The left side becomes the agent's chat (ask 3)

**Build:** in the frame the build finishes (after the slowed visual has caught up), the left side changes owner: the
Sketcher's chat hides and the same column becomes a chat with the new agent, by its name and face. The `Agent built`
event line is the first line in it. The box's placeholder speaks to the agent (`Say hello to [Name]…`, existing word).
Messages go to the agent's talk route (`POST /api/agents/:id/talk`), not the Sketcher. There is no way back to the Sketcher
on this screen during this step (OC W-2); the agent page's `Sketcher` link (top right) stays the way back later.

**Done looks like**
- [ ] After `built`, no Sketcher message, Sketcher name or Sketcher box is visible on `/new` (DOM text search).
- [ ] The column shows the agent's name and face, `Agent built`, and a box that sends to `…/talk` (network log).
- [ ] The first answer comes from the agent (mock engine checks which prompt it got).
- [ ] Reopening a built, not-finished draft opens straight into this agent chat, with its earlier lines.
- [ ] Same in the prototype.

### P1.4 The Finish card (asks 4 and 5)

**Build:** after the agent's first answer (OC C6; Jony confirms the moment), one card shows in the agent chat:
`Are you satisfied with the agent?` with one green `Finish`. Pressing it turns the card into the event line
`Agent completed`, saves the agent (what `Create` did before), and leads to the agent's page. Not satisfied is not a
button: the user keeps chatting, or uses the agent page's `Sketcher` link to change it (OC C7).

**Done looks like**
- [ ] The card holds exactly that sentence and one `button`, `Finish`, green, the same size as `Build`.
- [ ] `Create` is gone from `/new` in every state (DOM text search); `Finish` is the only way to finish.
- [ ] After the click: one `Agent completed` line in the chat, the draft is saved as created (server state), and the
      agent page opens with the Chat tab carrying the same talk (P2.2).
- [ ] A double click finishes once.
- [ ] Every card that was acted on is an event line; no card with a working button is left above the newest one.
- [ ] Same in the prototype.

### P1: done when (the whole phase)
- [ ] The common path is 4 actions: `+`, drop, `Build`, `Finish` (plus typing to the agent, which is the point).
- [ ] Old checks for the BM card rows, `Started … · n files`, `Replaced below` and `Create` are rewritten to expect none.
- [ ] People check (not a gate): after the build, asked "who are you talking to now?", the person says the new agent (OC W-1).
- The full list of buttons and notes these asks make redundant, for Eraser, is in OC "Named buttons and notes".

---

## P2. The Agent View: cleaner Profile, the Chat switch, a cleaner chat

Screen: the agent page (`agent-page.html` / `agent-page.js`) in the app, and the prototype's agent view.

### P2.1 Profile without source notes (ask 6)

**Build:** Good at / Medium / Not trained for show only the line text. Remove the `· from tax.md, rates.pdf` part on each
line and the row hints (`plenty in the material`, `some in the material`, `not in the material yet`). The chip menu and
`yours` (profile-dna-switch §1.5) stay. Which files a line rests on stays findable on the DNA tab (OC W-6).

**Done looks like**
- [ ] No `from ` text and no `in the material` text anywhere on the Profile tab (DOM text search, real and demo agent).
- [ ] Chip moves and `yours` still work and survive a reload.
- [ ] Same in the prototype.

### P2.2 The third switch: `Profile | DNA | Chat` (ask 7)

**Build:** the switch gets a third tab, `Chat`, after DNA. The talk moves out from under the tabs into the Chat tab, so
Profile and DNA hold no chat box (one place to chat, OC W-5). Arrow keys move across three tabs. Opening an agent shows
Profile, except right after `Finish`, which opens on Chat with the talk from `/new` (OC C8).

**Done looks like**
- [ ] Exactly three tabs, in the order `Profile`, `DNA`, `Chat`, with `role=tab`.
- [ ] No text box and no talk log on Profile or DNA.
- [ ] The `Used · …` file link (profile-dna-switch §2.5) still jumps to the DNA row.
- [ ] After `Finish`, the page opens on Chat and shows the same lines as the left side of `/new`.
- [ ] Draft agents: the Chat tab shows the one draft line instead of a box (agent-page.md, Draft state).
- [ ] Same in the prototype.

### P2.3 A cleaner chat (ask 8)

**Build:** in the Chat tab (and in the agent chat on `/new`, P1.3, the same component): the user's messages sit on the
right in green bubbles; the agent's replies stay exactly as today (markdown, `Used · …`). Remove the
`[Name]'s own view · no reference` line, the `First words · [day]` divider and `Past talks` (the line above the log and
its list, `chat-history-mock.js`).

**Done looks like**
- [ ] A user message's box is right-aligned and its background is the green (pixels), on both screens.
- [ ] An agent reply looks the same as before (screenshot diff of a reply, ± anti-aliasing).
- [ ] No `own view`, `no reference`, `First words` or `Past talks` text anywhere on the agent page or `/new` (DOM text
      search over a full fake talk, including an answer with no sources).
- [ ] Old checks M5 (`First words · …`) and P8 (own view label) are rewritten to expect none.
- [ ] Same in the prototype.

### P2: done when (the whole phase)
- [ ] One place to chat per screen: the left side on `/new`, the Chat tab on the agent page.
- [ ] People check (not a gate): asked "where do you talk to it?", the person goes to `Chat` within 3 s.

---

## Open items
The report's open questions OC Q-1 to Q-6 also apply (Finish timing, landing tab, one talk or many, `Agent built` vs
`Built ·`, a way back to the Sketcher, nothing under a sourceless answer). Roadmap-only items:
- **R-1** (Uncle Bob): does `Finish` call the same route `Create` used? The roadmap assumes yes.
- **R-2** (Eraser): with `own view · no reference` gone, is `Used · …` still needed under an answer? Kept for now: it's
  the only path from an answer to its file (profile-dna-switch §2.5).
- **R-3** (Merlin): the slowed-build minimum time per beat.
