# The one-card build and the clean Agent View: how people will build, meet, finish and talk

Columbo (UX Detective), 2026-12-01. For **Merlin** (`Reports/one-card-build-magic.md`), **Jony**
(`design/one-card-build.md`) and **Eraser** (`Reports/one-card-build-signoff.md`). The phases are in
`updates/2026-12-01 ONE-CARD-BUILD - OPEN/roadmap.md`.

This builds on `Reports/build-moment-behaviours.md` (called **BMB**: B1–B18, W-A–W-K), `design/build-moment.md` (**BM**),
`design/agent-page.md` and `design/profile-dna-switch.md` (**PDS**). I don't repeat what they found. The fireflies, roosts,
the run spot and its one Stop/Resume stay as they are. New numbers here: behaviours **C1…**, watch-outs **W-1…**, open
questions **Q-1…**.

---

## Summary

The user's 8 asks turn the creation screen from a workshop into a short story with three beats: **gather → build → meet**.
The job people hire the app for doesn't change (*"turn my pile into an agent that knows what I know"*), but the asks add
the part they really wanted all along: **talking to the result before they call it done.**

What I found:

1. **The one card is a yes/no question, and that's why it works.** BM's card was a pre-flight check (counts, time,
   where). The new card asks one human question: build now, or add more? People answer that in a second. The facts BM
   put on the card (counts, time, on this Mac) are still wanted by careful people (BMB B3, B4), but they already live in
   the roosts and the run spot. The card must not grow them back. (C1, C2)
2. **"Add more knowledge" is an answer, not a button.** People who want to add more just drop files or keep typing. A
   second button would be a second way to do what the field and the chat already do. (C3)
3. **The handover is the big moment, and also the big risk.** When the left side stops being the Sketcher and becomes
   the new agent, people feel "it's alive", but only if they can tell *who* is talking now. If the same column, the
   same box and the same look carry on, some will keep giving the agent build instructions ("make it shorter"), and
   the agent will just answer them. (C5, C13, W-1)
4. **People test before they say "satisfied".** Nobody judges an agent from its name. They ask it two or three real
   questions first. So `Are you satisfied with the agent?` lands best after the first real answer, not the moment the
   build ends. (C6, Q-1)
5. **Event lines are the memory of the build.** `Agent built` and `Agent completed` let someone scrolling back see what
   happened without old buttons that still look pressable. A pressed card that keeps its button breaks trust: "did it
   build twice?" (C11, W-3)
6. **The Agent View becomes a place to *use* the agent.** The daily job is talking to it. A `Chat` tab next to Profile
   and DNA makes that one click, and taking the chat out from under the other two tabs ends the "two chats" confusion.
   (C9, W-5)
7. **Removing the source notes makes Profile a glance again**, but a few careful people want to know *why* it's good at
   something. The DNA tab still answers that, so nothing is lost if they can find it. (C10, W-6)
8. **The chat cleanup matches what people already know from messaging.** Me on the right in a colour, them on the left.
   Removing `own view · no reference`, the `First words` divider and `Past talks` takes three things most people never
   read. One small group will miss Past talks (C12).

---

## Scope

**In:** the build flow on `/new` from the moment the Sketcher thinks there's enough knowledge, to Finish, in the real
app and the prototype; the slowed build; the left side becoming the agent's chat; the two cards and their event lines;
and on the agent page: the Profile levels without source notes, the `Profile | DNA | Chat` switch and the cleaner chat.

**Out (and why):**
- Dropping and sorting files, Stop/Resume, close and reopen mid-build: BMB already covers them and they don't change.
- How it looks and moves (green shade, seconds, motion): Merlin and Jony.
- Home and Settings: not touched by the asks.
- Rebuilding an agent after Finish (adding knowledge later): a later stage (BMB Q-F). I only note where people expect it (C7).
- Many past chats per agent: the ask removes Past talks. I note who will miss it (C12), and leave it there.

**How this was checked.** I read the four files above, the team rules in `principles/magic-ux/`, and where the removed
parts live in the code today (`chat-history-mock.js` for Past talks; `whereFrom()` and `firstWordsText()` in
`agent-page.js`, tested in `agent-page.test.mjs` P8 and M5). I compared with patterns people know: the "configure, then
Create" and "Preview" side panel in custom-GPT and agent builders, where you test the agent before you publish;
installers that end on one Finish button; and messaging apps (my bubbles on the right, in colour). No person tests; no
screen capture. Guesses are marked *(assumption)*.

---

## Behaviour table

Scores 1–10. When unsure I took the lower one. Sorted by likelihood + frequency.

| # | Behaviour | Likelihood | Frequency | Reason |
|---|---|---|---|---|
| **C9** | **Open the agent and go straight to Chat** | 10 | 10 | Using the agent is the daily job; every visit after Finish is mostly this |
| **C5** | **Send the first message to the new agent: "who am I talking to now?"** | 10 | 8 | Everyone meets the agent right after the build; many will say "hi" or ask what it knows first |
| **C1** | **Read the one card and decide: build now or add more?** | 10 | 7 | Once per agent, for everyone. One sentence, one choice |
| **C6** | **Test it with 2–3 real questions before judging** | 9 | 8 | Nobody says "satisfied" without trying it; several questions per agent |
| **C2** | **Press Build at once** | 9 | 7 | Most people with their files in place say yes the first time |
| **C4** | **Watch the slowed build to the end** | 8 | 7 | Short builds are now slow enough to watch; people stay to see the agent arrive *(assumption: short builds are common in the MVP)* |
| **C8** | **Press Finish and land on the agent's page** | 9 | 6 | Once per agent; the end of the story, and the question "where did my chat go?" |
| **C10** | **Glance at Profile: what is it good at?** | 8 | 6 | First visit, and after any change. Now one-second readable without the `from …` notes |
| **C11** | **Scroll back up the chat and read what happened** | 7 | 6 | People reread the build part when they come back to a draft or show it to someone |
| **C3** | **Choose "add more knowledge" instead of Build** | 7 | 5 | Careful people, or those who remember one more folder; less often than Build |
| **C13** | **Talk to the new agent as if it were the Sketcher ("make it shorter")** | 6 | 5 | Habit from the gathering half; the column looks the same *(assumption)* |
| **C7** | **Not satisfied: want to fix something** | 6 | 4 | The first agent is rarely perfect; but many accept "good enough" and fix later |
| **C12** | **Look for an earlier conversation (Past talks gone)** | 5 | 4 | Daily users with many topics; most people use one long talk |
| **C15** | **Ask "where did that answer come from?"** | 5 | 4 | Careful, professional users; `own view · no reference` is gone, `Used · …` stays |
| **C14** | **Press Build without reading the card** | 5 | 4 | Fast people click the big green thing. Harmless, since Stop exists and nothing is lost |
| **C16** | **Leave without pressing Finish** | 5 | 3 | Quit after the build, come back days later. The draft must open in the agent chat (roadmap P1.3) |

## Deep dives

### C9. Open the agent and go straight to Chat (10 / 10)

- **The moment:** a Tuesday morning, laptop, between two calls. They built the coach agent last week.
- **The trigger:** a real question: "how do I answer this client's price objection?"
- **Thoughts:** "Where do I type?" · "Is it the same chat as yesterday?"
- **Emotions:** a bit rushed before; focused during; quietly pleased if the answer sounds like their material.
- **Expectations:** Home → agent → `Chat` is two clicks, and the box is ready to type into. Their own lines are on the
  right in green, the agent's on the left, like every messaging app they use. No dividers or labels to read past.
- **Success:** "Question asked, answer read, back to work in under a minute."
- **Friction and fears:** the chat hidden under Profile (they have to scroll); two places with a box; old labels between
  messages that make them stop and wonder.
- **Product insight:** Chat is the most used tab after the first day *(assumption)*. Opening on Profile is right for the
  first glance (agent-page.md); Q-2 asks whether a returning user should land on the tab they used last.

### C5. Send the first message to the new agent (10 / 8)

- **The moment:** straight after the build, same sitting, eyes still on the left side.
- **The trigger:** the left side has changed: a new name, a new face, a box that now invites them to talk to it.
- **Thoughts:** "Is that it talking now, or still the builder?" · "Let's see if it knows about the pricing doc."
- **Emotions:** curiosity and a little nervousness (will it be any good?). Delight if the first answer clearly uses their stuff.
- **Expectations:** in one look they see the handover: the Sketcher is gone, the agent's name and face are there, and
  `Agent built` is the line just above. The first answer comes as fast as any Talk (Daily Talk is never slowed, team rule).
- **Success:** "It's alive and it's mine."
- **Friction and fears:** nothing changes visibly, so they don't know who they're talking to (W-1); a greeting they didn't
  ask for; the Sketcher's last message still at the bottom, looking like the agent said it.
- **Product insight:** the handover must be unmistakable in a glance (name, face, placeholder) and must not slow the
  first answer. Merlin's moment lives here.

### C1. Read the one card: build now or add more? (10 / 7)

- **The moment:** 10 minutes into gathering. They've dropped a folder and chatted twice.
- **The trigger:** the card appears, offered by the Sketcher.
- **Thoughts:** "Is it really enough?" · "I still have the podcast episodes… do I need them?" · "What does 'proper' mean?"
- **Emotions:** a small pride ("we have enough"), a small doubt ("do we?").
- **Expectations:** one sentence, one obvious button. If they want more, they just drop more. If they still wonder
  "how much is in it?", the roosts show it without a click (BM §3).
- **Success:** a yes or a "not yet" in under 5 seconds, without reading anything else.
- **Friction and fears:** a second button for "Add more" that seems to do nothing but close the card; a card that comes
  back after every dropped file (nagging); counts and times on the card that turn a yes/no into homework.
- **Product insight:** keep the card to the sentence and `Build`. One live card only: when it's shown again later, the
  older one is simply gone, never `Replaced below` (W-3).

### C6. Test it with 2–3 real questions before judging (9 / 8)

- **The moment:** right after C5, same sitting, 3–10 minutes.
- **The trigger:** "Before I call this done, does it actually know my stuff?"
- **Thoughts:** "Let me ask it the thing a client asked me last week." · "Hmm, that's generic." · "OK, that one's good."
- **Emotions:** judge mode: careful, a bit sceptical; relief or disappointment builds with each answer.
- **Expectations:** the Finish question waits until they've seen at least one answer; it doesn't push. It stays at hand
  while they test.
- **Success:** they decide *after* testing, and the question is there when they're ready.
- **Friction and fears:** `Are you satisfied?` shown before any answer: it feels like being asked to sign before reading.
  The card scrolls away under their test messages and they can't find Finish (W-7).
- **Product insight:** show the Finish card after the first real answer (Q-1), and keep it reachable while they test
  (Jony decides how; one card, never two).

### C2. Press Build at once (9 / 7)

- **The moment:** C1, answered yes.
- **The trigger:** the big green button.
- **Thoughts:** "Go." · "How long will it take?"
- **Emotions:** eager.
- **Expectations:** within about 1 s the card is gone and in its place a small line; the run spot says it's building
  (BM §5), and the one Stop is there (BM §6). No confirm.
- **Success:** "It started, and the chat already shows what I did."
- **Friction and fears:** the card keeps its button (did it work? press again); the card disappears with nothing in its
  place (did it vanish?); a confirm.
- **Product insight:** the card becomes its event line in the click's frame. The final words, `Agent built`, belong to the
  finish; until then the run spot speaks (Jony decides the line's in-between look).

### C4. Watch the slowed build to the end (8 / 7)

- **The moment:** after C2, leaning back, for a short build.
- **The trigger:** "I want to see it arrive."
- **Thoughts:** "Instructions done… Knowledge filling… there it is."
- **Emotions:** anticipation, then a small "ah". If it's too slow: impatience. If too fast: "did it even do anything?"
- **Expectations:** each phase visible long enough to read; the whole thing feels deliberate, not padded.
- **Success:** "I saw it being made."
- **Friction and fears:** fake slowness on a long build (W-4); a slowed screen that lags behind a real error; a Stop that
  doesn't answer at once because the screen is "catching up".
- **Product insight:** slowing is a minimum time for the *screen* on short builds only; it never adds time to long ones and
  never delays Stop or an error (Merlin gives the seconds, roadmap P1.2).

### C8. Press Finish and land on the agent's page (9 / 6)

- **The moment:** after C6, satisfied.
- **The trigger:** the green Finish.
- **Thoughts:** "Done. Where is it now? Is my chat still there?"
- **Emotions:** a small sense of completion; a jolt if the conversation they just had disappears.
- **Expectations:** `Agent completed` in the chat, then the agent's page, on the Chat tab with the same conversation.
  From then on it's on Home like any agent.
- **Success:** "It's finished, and I can keep talking where I left off."
- **Friction and fears:** landing on Profile with the chat gone; a second Finish or a Create still somewhere; a
  "Congratulations!" screen they have to close.
- **Product insight:** Finish is the one finish (it replaces `Create`, team rule "Keep happens once"). After it, the agent
  page opens on Chat with the same lines (roadmap P2.2).

### C10. Glance at Profile: what is it good at? (8 / 6)

- **The moment:** first visit to the agent page, or showing the agent to a colleague.
- **The trigger:** "What can it actually do?"
- **Thoughts:** "Good at pricing, medium at contracts, not trained for tax. Fair."
- **Emotions:** calm recognition. Some careful users: "based on what?"
- **Expectations:** three rows of short lines, read in one second.
- **Success:** they know its strengths without reading file names.
- **Friction and fears:** for the careful few, nothing on Profile says where a line comes from (W-6).
- **Product insight:** removing `· from …` and the row hints gives the one-second glance back. The files stay one tab away
  in DNA, and that's enough *(assumption; check with the people check in the roadmap)*.

---

## Watch out

- **W-1. Who am I talking to?** If the handover isn't plain, people give build instructions to the agent (C13), or think
  the Sketcher still answers. *Check:* after the build, ask "who are you talking to now?". They say the agent's name.
- **W-2. No way back to the Sketcher after the build.** The creator AI hides. People who aren't satisfied (C7) need a
  way to change things. On `/new` the answer is: keep talking, or Finish and use the agent page's `Sketcher` link. If
  that's too far, people will press Finish just to escape *(assumption)*. Eraser decides if one way back is needed.
- **W-3. A pressed card that still looks pressable.** Any card left with a working button after its action breaks "one
  way to do each thing" and makes people fear a double build or double finish.
- **W-4. Slowness that feels fake.** A slowed long build, or a slowed screen hiding an error, turns delight into
  distrust. Slow only the short build's screen.
- **W-5. Two chats.** A talk box under Profile or DNA, or BM's F14 talk-over-DNA (`dna-talk.js`) still on `/new` beside the
  agent's chat, gives two places to talk on one screen. One place per screen.
- **W-6. Sources gone from sight.** Removing `from …`, `own view · no reference` and the row hints is right for the glance,
  but careful users must still be able to find what an answer or a level rests on: `Used · …` and the DNA tab.
- **W-7. Finish lost in the scroll.** If the Finish card scrolls up while the user tests, they can't find the only way to finish.
- **W-8. Past talks removed, old talks lost?** Removing the button must not delete earlier talks from disk. If the Chat
  tab shows only the newest talk, earlier ones are still kept (Q-3).

---

## Named buttons and notes: what stays, what the asks make redundant (for Eraser)

**Buttons that stay or are new**

| Button | Where | Ask |
|---|---|---|
| `Build` (green, big) | the one Build card on `/new` | 1 |
| `Finish` (green) | the one Finish card in the agent chat on `/new` | 4 |
| `Stop` / `Resume` | the run spot on `/new` (BM §6, unchanged) | — |
| `Profile` · `DNA` · `Chat` | the switch on the agent page | 7 |
| `Sketcher` | top right of the agent page (the way back to change it) | — |
| Send (Enter) | the one chat box on each screen | 3, 8 |

**Made redundant by the asks (remove)**

| Button or note | Where today | Made redundant by |
|---|---|---|
| Category rows, counts, glyphs, `Not used · they stay put` on the Build card | BM §4.2 | Ask 1 (the roosts and run spot carry those facts) |
| `About [n] min · on this Mac · you can stop it` on the card | BM §4.2 | Ask 1 (the run spot says it after the press) |
| `Build [Name]` card title | BM §4.2 | Ask 1 (the sentence is the card) |
| `Replaced below` on an older card | BM §4.1 | Ask 1 / W-3 (one live card; the old one goes) |
| `Started [time] · [n] files` record line | BM §4.1 | Ask 5 (`Agent built`) |
| `Create` button and its `after the build` note | BM §9, agent-page.md | Ask 4 (`Finish`) |
| `Built · [n] files` in the run spot | BM §8 | Ask 5: `Agent built` says the same; **check** whether both are needed (the run line also names failed files) |
| `Chat rests while [Name] is built · back when it's done` lock line | BM §9 | Ask 3 partly: the lock still applies during the build; after it the box belongs to the agent. **Keep during the build** |
| Sketcher chat log and box after the build | `/new` left side | Ask 3 |
| F14 talk over DNA (`dna-talk.js`) on `/new` after the build | build screen | Ask 3 / W-5: a second chat |
| `· from [files]` after each Profile line | agent-page.md §4, PDS §1.5 | Ask 6 |
| Row hints `plenty in the material` · `some in the material` · `not in the material yet` | agent-page.md §4 | Ask 6 |
| Talk box and log under both tabs | agent-page.md §6 | Ask 7 (Chat tab) |
| `[Name]'s own view · no reference` | agent page, `whereFrom()` | Ask 8 |
| `First words · [day]` divider | agent page, `firstWordsText()` | Ask 8 |
| `Past talks` button, its list and the `This talk · [title]` line | `chat-history-mock.js` | Ask 8 |
| An "Add more knowledge" button | (must never be added) | Ask 1: dropping or typing is the answer |
| A "Not satisfied" / "Edit" button on the Finish card | (must never be added) | Ask 4: keep talking, or `Sketcher` later |

---

## Key insights (for Merlin, Jony and Eraser)

1. **Three beats, one column.** Gather (Sketcher) → build (run spot) → meet (agent). The left side is always "the one I'm
   talking to"; only its owner changes. Make the owner unmistakable. (C5, W-1)
2. **Cards ask, lines remember.** A card is a question with one green answer. Once answered, it's a quiet line, never a
   button. (C2, C11, W-3)
3. **The other answer is to keep going.** "Add more" and "not satisfied" are never buttons. (C3, C7)
4. **Finish after a taste.** The satisfied question comes after the first real answer and stays reachable. (C6, W-7)
5. **Slow the short build's screen, never the work.** (C4, W-4)
6. **Chat is a tab, and the only chat.** Profile and DNA hold no box. (C9, W-5)
7. **Glance first, sources one step away.** Profile and replies lose their notes; DNA and `Used · …` keep the trail. (C10, C15, W-6)

## Open questions

- **Q-1.** When does the Finish card show: after the agent's first answer (my lean, C6) or as soon as the build ends? (Jony)
- **Q-2.** Should a returning user land on the tab they used last (often Chat), or always on Profile? (Jony)
- **Q-3.** Without Past talks, does the Chat tab show one endless talk, or the newest one only? Earlier talks must stay on disk. (Jony, Uncle Bob)
- **Q-4.** Does `Agent built` replace the run spot's `Built · n files`, or do both stay? (Eraser)
- **Q-5.** Does anyone need a way back to the Sketcher on `/new` after the build, before Finish? (W-2, Eraser)
- **Q-6.** With `own view · no reference` gone, should an answer with no sources show nothing at all under it? I assume yes. (Jony)

## Sources

- `updates/2026-12-01 ONE-CARD-BUILD - OPEN/roadmap.md` (the phases this report feeds)
- `Reports/build-moment-behaviours.md`, `design/build-moment.md`, `design/agent-page.md`, `design/profile-dna-switch.md`
- `principles/magic-ux/design-rules.md`, `principles/magic-ux/world-and-words.md`
- `src/server/public/chat-history-mock.js` (Past talks), `src/server/public/agent-page.test.mjs` (P8 own view, M5 First words)
- Known patterns, from general product knowledge and not tested here: custom-GPT and agent builders' configure-then-preview
  panel, installers ending on one Finish, messaging apps' coloured own bubbles on the right
