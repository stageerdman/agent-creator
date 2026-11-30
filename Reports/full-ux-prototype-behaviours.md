# Full UX prototype: how people will use Know, Identity, Share, P6, P7, P9 and P11

*Columbo, UX Detective. 2026-11-30. For Merlin (magic), Jony (build) and
Eraser (cut review). Builds on `updates/2026-11-25 FULL-UX - OPEN/journeys-columbo.md`
(journeys UJ1–UJ12, still valid), the audit ruling G5 in
`updates/2026-11-27 REQUIREMENTS-AUDIT - OPEN/research-roadmap-columbo.md`,
`Reports/requirements-audit.md` (G5, G8, H8) and
`Reports/in-progress-features-left.md`. The phased steps are in
`Reports/full-ux-prototype-roadmap.md`.*

## 1. Summary

The seven names in the brief are really **four jobs**, and three of them
already have a home on the agent page (`/agents/:id`):

| Name in the brief | The user's job ("I hire it to…") | Real or mock | Where it lives |
|---|---|---|---|
| **Know** | "…tell me what it really knows, where it's weak, and what to add next." | **Real.** The P12 map and the P10 quality backends exist and already show on Profile and DNA. | Finishes the **Profile** (Good at / Medium / Not trained for). Not a new screen. |
| **Identity** = **P7** icon + **P11** character | "…make it look like *them*, so I know who I'm talking to." | **Mock.** No icon or trait backend. | One panel, opened by **clicking the agent's face** on its page. |
| **Share** = **P6** export/import | "…take it to my other apps exactly as it is, or bring one in." | **Mock.** No agent-file format yet. | **Export** from the agent page; **Import** from the home. |
| **P9** chat history | "…pick up where we left off." | **Mock.** Today each agent has one running talk (`a.talk`). | Inside **Talk**, on the agent page. |

So "Identity and P7/P11" are one screen, and "Share and P6" are one screen.
Building them twice would break the team rule *one way to do each thing*.

What matters most, by score: **picking up an earlier talk** (P9) and
**reading what it knows / what to add** (Know) are the only behaviours
people repeat weekly. Identity and Share are rare but emotional (Identity)
or high-stakes (Share: "is everything in it? is my private stuff in it?").

The strongest finding: **the user already chose "AI souls, not human
faces"** (shipped). P7 and P11 still say "photo" and "icon". In this app
the face is the Fireflies DNA soul drawn from the agent's own files, so
the Identity mock must offer *soul* choices (other drawings of the same
DNA, and traits that tint it), **not a photo upload**. A photo upload would
quietly undo a decision the user made.

## 2. Scope

**In (this prototype stage):**
- Know: the finishing pieces of the real map on Profile: what changed since
  last time, "why this line", and the honest empty and still-studying states.
- Identity (P7 + P11): a clickable mock to redraw the soul and adjust a few
  traits.
- Share (P6): a clickable mock of export (what travels, what stays here)
  and import (valid file, name clash, broken file).
- P9: a clickable mock list of past talks for one agent, with search and
  "continue".

**Out (and why):**
- **The real backends** for P6, P7, P9, P11. This stage is look and feel;
  each mock shows a quiet *preview* mark and calls no missing API.
- **Real photos of real people** (P11 "photo"). It contradicts the shipped
  "AI souls" choice; listed as an open question for the user, not mapped.
- **The P6 file format** (zip, JSON, a world standard). Elon's research per
  the feature; the mock only shows *what* travels, not the format.
- **Sharing with other people.** P6 is for the user's own apps (A2 in the
  journey map). Ethics of real-person clones stay on the watch-out list.
- **Several agents in one chat**, history across all agents in one list,
  and phone use. No feature asks for them.
- **Settings.** Nothing here needs a setting; no step touches `settings.*`.
- **A separate Know page or tab.** Profile already shows the map and DNA
  already shows Quality. A third place would be a second way (G5 ruling).

**Assumptions (mine, please check):**
- **B1.** Users are the owner and people like them (A1 in the journey map),
  with 3–10 agents by month two, talking to 1–3 often.
- **B2.** "Frequency" means how often once the app is part of their week.
- **B3.** A first-time tester clicks the agent's face expecting to "change
  it". This is how Slack, Discord, macOS contacts and ChatGPT GPTs work:
  the picture is the way in to changing the picture.
- **B4.** People look for *export* on the thing they're exporting (the
  agent), and for *import* where the list of agents is (the home). Same in
  Finder, Notion, Obsidian, and custom-GPT tools.

## 3. Behaviour table

L = likelihood (1–10), F = frequency (1–10). Sorted by L+F inside the whole
table. Where I was unsure, I took the lower score and said why.

| # | Behaviour | Screen | L | F | Reason |
|---|---|---|---|---|---|
| 1 | **Pick up an earlier talk** | P9 | 8 | 7 | Coaching and thinking run over days ("I did what she said, now what?"). Lower than asking itself, because many questions are one-off. |
| 2 | **Glance at what it knows before asking** | Know | 7 | 7 | With 3+ agents, "is this a money question for her?" happens before most talks. The map on Profile is the answer. |
| 3 | **Find a past talk by a word** | P9 | 7 | 5 | Grows with history. The loudest ChatGPT complaint is search that misses an exact word. |
| 4 | **Check what changed after adding material** | Know | 8 | 4 | Everyone looks right after a new batch ("did the money book land?"). Once per batch. |
| 5 | **Ask "why does it say it's good at this?"** | Know | 7 | 4 | Experts doubt generic lines and want the files behind them. Done in the first days and after each batch. |
| 6 | **Start a fresh talk on a new topic** | P9 | 7 | 4 | Wanting a clean page for a new problem. Lower than continuing: in one-agent apps people mostly keep one thread until history exists. |
| 7 | **Redraw the soul until it "feels like them"** | Identity / P7 | 7 | 3 | Every new agent; most accept the first, some redraw two or three times. |
| 8 | **Export an agent to another app** | Share / P6 | 7 | 3 | The owner will do it for every agent used elsewhere (masters-wheel). Rare for others. |
| 9 | **Check what's inside the export before sending it** | Share / P6 | 7 | 3 | "Is the knowledge in it? Are my client calls in it?" Every export, so same frequency as #8. |
| 10 | **Read "Not trained for" and decide what to add** | Know | 7 | 3 | The map's most useful line. Scored F 3, not 4: people act on a gap only when they have the material at hand. |
| 11 | **Adjust a trait (warmer, blunter) to fit the person** | Identity / P11 | 6 | 3 | Tempting the first time. But people also expect a trait to change the *voice*, which the mock can't do (watch-out). |
| 12 | **Click the face just to see what happens** | Identity | 6 | 3 | Curiosity on the first visits. It must lead somewhere sensible, not to nothing. |
| 13 | **Rename or delete a past talk** | P9 | 5 | 3 | Cleanup and "title it so I find it". Lower than search: most never rename. |
| 14 | **Import an agent file** | Share / P6 | 5 | 2 | From another app or a new Mac. Rare. |
| 15 | **Import a file whose agent already exists** | Share / P6 | 4 | 2 | Happens on the second import of the same agent. Needs a clear choice, rare. |
| 16 | **Import a broken or old file** | Share / P6 | 3 | 1 | Rare, but it is the import's only real failure. |
| 17 | **Look for a photo upload** | Identity / P11 | 4 | 1 | Clone-makers of real people may look for it. Low on purpose: the user chose AI souls, and no button invites it. |
| 18 | **Expect the agent to remember an old talk inside a new one** | P9 | 4 | 2 | "Last week you told me…" in a fresh talk. People assume memory across talks. Unsure, so the lower score. |
| 19 | **Try to talk in a past talk that is only a mock** | P9 | 4 | 2 | Testers will type into it. Must answer with a clear preview line, never a fake "real" reply. |

**Merged:** "scroll back in the current talk" into #1 (same job). "Look
at the soul up close" into #12. "Download the export again" into #8.
"Compare map before and after" into #4.

## 4. Deep dives

Top by both scores ≥ 7: #1 and #2. I added #3, #4+#5 (one dive), #7, #8+#9
(one dive) and #14–16 (import, one dive) because they decide trust or are
the first thing a tester clicks on each screen, even with lower frequency.

### D1. Pick up an earlier talk (#1, P9)

- **The moment:** Tuesday 8 pm, at the desk after dinner. Last Thursday
  they asked the coach agent about a job offer. Today they had the second
  interview.
- **Trigger:** The situation moved on. "I did what she said. Now what?"
- **Thoughts:** "Where was that talk?" "I'm not explaining it all again."
  "Does she remember the salary thing?"
- **Emotions:** Before: a bit wound up from the day. During: relief when
  the talk is right there. After: continuity, like talking to someone who
  knows them. A stranger feeling if it starts blank.
- **Expectations:** On the agent's page, the newest talk is already open
  (that's today). Older ones are one click away, newest first, named by
  topic ("The job offer", not "New chat"), with a day. Opening one shows
  the old lines at once, and typing continues *that* talk.
- **Success:** "I opened *The job offer*, typed 'second interview went
  well', and she picked up from the salary question."
- **Friction and fears:**
  - Titles that all say "New chat" or the first five words.
  - A list mixing every agent (the feature says per agent).
  - The current talk disappearing when they open an old one.
  - Not knowing which talk the box will send to.
- **Product insight:** Past talks live inside Talk, one quiet way in, per
  agent. The open talk's title is always visible so "where will this go?"
  is never a question. In the mock, continuing a past talk answers with a
  plain preview line, never a fake real answer (#19).

### D2. Glance at what it knows before asking (#2, Know)

- **The moment:** Morning, coffee, a money worry. They have four agents.
- **Trigger:** "Is this one for her, or for the stoic one?"
- **Thoughts:** "She's good at negotiation. Money… medium? Fine." Or:
  "Not trained for money. Right, I never gave her the money book."
- **Emotions:** Quick and practical. A small trust boost when the map
  matches what they know of the person. Irritation at vague lines
  ("motivation").
- **Expectations:** The map is on the first thing they see on the agent
  page (Profile), in three plain rows, specific to the person. No loading
  wall before Talk.
- **Success:** "One look and I knew she'd be good for this."
- **Friction and fears:** a map that's still empty with no reason; a map
  that contradicts the answer they then get; Talk pushed far down.
- **Product insight:** Know is *already on screen* (real P12 on Profile).
  The prototype's job is to finish it, not to move it. Don't add a page.

### D3. Find a past talk by a word (#3, P9)

- **The moment:** Weeks in, 15+ talks with one agent. "Where did she say
  the thing about 'walk away numbers'?"
- **Trigger:** A phrase they half remember.
- **Thoughts:** "It was something with 'walk away'." "Was it in the job
  talk or the rent one?"
- **Emotions:** Hopeful, quickly annoyed if search misses.
- **Expectations:** Typing filters the list at once, matching words in the
  talk, not only titles, and shows the line where it matched.
- **Success:** "I typed 'walk away' and there it was, highlighted."
- **Friction and fears:** title-only search; a search box that needs Enter;
  results without the matching line.
- **Product insight:** The mock needs enough talks (8–15) and real-sounding
  lines so search has something to find. Search the mock talks' text, not
  just titles.

### D4. See what changed after adding material, and why a line is there (#4, #5, #10, Know)

- **The moment:** Sunday afternoon. They dropped her newer book into the
  Sketcher an hour ago and come back to her page.
- **Trigger:** "So, did it get the book?"
- **Thoughts:** "Money moved from *Not trained for* to *Good at*, yes."
  "Why is it good at *pricing*? Which file?" "Still not trained for
  *parenting*. Fine, I don't have that."
- **Emotions:** Curious, then recognition or a useful shock. Distrust of a
  line they can't trace.
- **Expectations:** What moved is marked once ("was Not trained for"), and
  the mark fades into normal after they've seen it. Each line can show the
  files behind it, by the names the user gave them. Not trained for points
  to the one way to fix it: the Sketcher.
- **Success:** "I saw it learned the book, and I knew what to add next."
- **Friction and fears:** generic lines; a change they can't see; a
  "was …" mark that never goes away; a second "Add material" button next to
  the Sketcher link that already does it.
- **Product insight:** "What changed" needs no new backend: the page can
  keep the last map it showed (on this Mac) and compare. "Why this line"
  uses the files the map already returns. The way to add more stays the
  Sketcher (C9), one way.

### D5. Redraw the soul until it feels like them (#7, #11, #12, Identity = P7 + P11)

- **The moment:** Right after Create, or a few days later looking at the
  home and thinking "they all look a bit alike".
- **Trigger:** The face doesn't feel like the person: "she's sharper than
  that."
- **Thoughts:** "Can I change it?" (clicks the face). "Show me a few." "That
  one, the tighter one." "Warmer, no, too soft."
- **Emotions:** Playful, a moment of delight when one *fits*. Mild
  disappointment if the options look the same.
- **Expectations:** Clicking the face opens a small place to change it.
  A few options drawn from the *same* DNA (so it still is her), pick one,
  done. A few traits as sliders or chips that visibly change the drawing.
  Their pick shows wherever the face shows.
- **Success:** "Three tries and now I'd know her face anywhere on the home."
- **Friction and fears:**
  - A photo upload, after they agreed to AI souls (contradiction).
  - Options so different they lose the agent's identity.
  - Believing a trait ("blunter") changed how the agent *talks*. In the
    mock it only changes the look. Say so in plain words.
  - Losing the original with no way back.
- **Product insight:** One panel covers P7 and P11: "Draw again" (P7) and
  traits (P11). The original stays the first option so going back is one
  click. In the mock, picks are not kept after reload, and the panel says
  so with the preview mark.

### D6. Export an agent and check what's inside (#8, #9, Share = P6)

- **The moment:** A weekday evening. They want the coach in masters-wheel.
- **Trigger:** "I'm not rebuilding her there."
- **Thoughts:** "Is the knowledge in it, all of it?" "Are the client call
  transcripts in there? That file can't go anywhere." "What will the
  other app see?"
- **Emotions:** Careful, a little protective. Relief when the list is
  clear.
- **Expectations:** On her page, one plain way to export. Before the file
  is made: a short list of what travels (name, soul, instructions, skills,
  knowledge files with sizes) and what **stays here** (the capability map,
  the quality report, talks). Then one file.
- **Success:** "I saw exactly what goes, and the map stayed home."
- **Friction and fears:** an export with no list; the map or talks leaking
  into the file; a technical format name as the first thing they read.
- **Product insight:** The *what travels / what stays here* list is the
  screen. In the mock, "Export" shows that the file would be made and makes
  nothing (no download of a fake file someone might trust).

### D7. Import an agent file (#14–16, Share = P6)

- **The moment:** A new Mac, or bringing back an agent built elsewhere.
- **Trigger:** They have a file and want the agent in the list.
- **Thoughts:** "Where do I put this?" "Will it overwrite my Mara?"
- **Emotions:** Hopeful, a bit worried about overwriting.
- **Expectations:** On the home, where the agents are. Before anything is
  added: who it is and what's inside. If the name exists: a clear choice
  (keep both, or cancel). If broken: one plain reason, nothing changed.
- **Success:** "It showed me who was in it, I said keep both, done."
- **Friction and fears:** a silent overwrite; a cryptic error; an
  imported agent mixed in with no sign it's new.
- **Product insight:** Three mock files cover it: valid, name clash,
  broken. Real loss (overwrite) gets one plain confirm; everything else is
  calm.

## 5. Watch-out list

Low score or rare, but they could break trust or cause harm.

- **Photo upload against the user's choice.** The shipped "AI souls, not
  human faces" decision wins over P11's word "photo" until the user says
  otherwise.
- **The map, quality report or talks in the export.** They are user-only
  (P12 guard). The export list must show them under "stays here".
- **Private material leaving in an export.** The list shows every
  knowledge file by name, so a client-call file is visible before the file
  is made.
- **Mocks mistaken for real.** Every mock screen shows the quiet preview
  mark, never calls a missing API, and never writes over real agent data.
  Mock talks never answer as if the AI answered.
- **A trait that seems to change the voice.** In the mock, traits change
  the look only, and the panel says so.
- **Losing the original soul.** The original stays the first option.
- **Silent overwrite on import.** Always a choice when the name exists.
- **Deleting a talk.** Undo line, not a confirm (team rule X12). The talk
  doesn't change the agent, so nothing else is lost.
- **A second way to add material.** "Teach" or "Add files" buttons on Know
  would copy the Sketcher link. Keep one.
- **Real-person clones made portable** (P6). Still an ethics question for
  the orchestrator, carried from the journey map.

## 6. Key insights

1. **Seven names, four jobs.** Identity = P7 + P11; Share = P6. One screen
   each.
2. **Know is real and already placed.** Finish the Profile map (what
   changed, why this line, honest empty states). No new page.
3. **P9 is the only mock people will use weekly.** Give it the most
   believable mock data: topic titles, dates over weeks, searchable lines.
4. **The face is the door to Identity.** People click a picture to change
   it. No extra button.
5. **Export lives on the agent, import on the home.** Where people look.
6. **"What stays here" is the heart of Share.** Trust comes from seeing
   the map, quality and talks *not* leave.
7. **Mocks must look calm and honest.** A preview mark, no fake downloads,
   no fake AI answers.

## 7. Open questions

1. **Photo or no photo (P11)?** The user chose AI souls; P11 still says
   "photo". My default: no photo in the prototype. *Needs the user.*
2. **Does a trait change the voice later (P11 → P5)?** If yes, it must go
   through the Sketcher (only the witness changes the agent). Not decided.
3. **Does the open talk survive a reload in P9?** Today Talk reloads the
   one running talk. My default: the page always opens on the newest talk.
4. **Import of an agent that is a clone of a real person** from someone
   else's app. Out of scope (own apps only), but it will happen.

## Sources

- Journey map and earlier scores: `updates/2026-11-25 FULL-UX - OPEN/journeys-columbo.md`.
- G5 ruling (Know, Identity, Share): `updates/2026-11-27 REQUIREMENTS-AUDIT - OPEN/research-roadmap-columbo.md`.
- What's on screen today: `src/server/public/agent-page.html`, `agent-page.js`, `capability-view.js`, `quality-view.js`, `dna-view.js`.
- Feature notes: P6, P7, P9, P11, "AI souls, not human faces".
- How similar apps place these actions: ChatGPT (history sidebar, search
  complaints), custom GPTs and Slack/Discord (click the picture to change
  it), Obsidian and Notion (export on the item, import at the list).
