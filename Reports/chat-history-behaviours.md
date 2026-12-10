# Chat history in Talk: how people find and pick up past chats

Columbo (UX Detective), 2026-12-10. For **Merlin** (`Reports/chat-history-magic.md`), **Jony** (`design/chat-history.md`)
and **Eraser** (`Reports/chat-history-signoff.md`).

Behaviours are numbered **H1…**, watch-outs **W-1…**, open questions **Q-1…**. The numbers are new to this report.
Where I lean on older work I name it: *UJ6* is "Pick up an earlier conversation" in
`updates/2026-11-25 FULL-UX - OPEN/journeys-columbo.md`; *OC Q-3* is the one-card-build choice to show "one talk, whole".

---

## Summary

The job people hire Talk for is **"let me ask my agent something and get a good answer, without starting over each
time."** Chat history serves that job in two very different ways, and the design must keep them apart:

1. **Carry on.** Most visits are "keep going where I was". They don't want a list at all. They want the talk they left
   to be there, scrolled to the end, cursor in the box. (H1)
2. **Go back for something.** Less often, but with more emotion, they want *one earlier thing*: "that answer about the
   landlord", "the plan it gave me on Monday". They hunt by **eye first** (titles and days), and only search when the
   eye fails. What they usually want is to *read* it, not to continue it. (H2, H5)

What I found:

1. **The list is only as good as its titles.** Today a title is the first five words the user typed
   (`talkTitle.autoTitle`). People open chats with "hi", "Hello Rex", "Quick question", "Can you help me with…".
   Many rows will look the same, and the eye can't tell them apart. The day next to the title then does most of the work.
   (H2, W-4, Q-1)
2. **"New talk" is cheap to press and costly to regret.** People will start a new talk by accident, or come back and
   think their talk is gone. If the past one is one obvious tap away, the panic lasts a second. If it's hidden, they
   lose trust in the whole app. (H6, W-1)
3. **People believe the agent remembers more than it does.** They'll say "like we said last week" in a new talk. The
   agent only sees the talk it is in, and only its last 40 lines (`TALK_CONTEXT`). ChatGPT's memory has taught people to
   expect more. This is the biggest gap between what people think and what really happens. (H8, W-3)
4. **Looking must not move things.** On ChatGPT, people complain when merely *opening* an old chat pushes it to the top
   of the list and reshuffles everything. The talk book already does the right thing: only a new message moves a talk
   up (`put` runs on `append` and `start`, not on `read`). Keep it that way. (H2, H3)
5. **The first talk is special.** For every agent, the first talk is the try-out on `/new`, with `Agent built` and
   `Agent completed` in it. People will come back for it ("what did it say the very first time?"). It must stay findable
   and not be swallowed by later talks. (H9)
6. **Long talks quietly lose their start.** The talk book keeps only the last 200 lines per talk (`TALK_KEEP`). A power
   user who runs one long talk for weeks will one day scroll up and find the beginning gone. That's "losing a chat", and
   nobody told them. (W-2)

---

## Scope

**In (the MVP):** one agent's past talks inside Talk. That means seeing them, telling them apart, opening one to read,
continuing one, starting a new one, finding one by a word, and getting back after a wrong turn. It covers both places the
talk lives today: the agent page's Chat tab and the `/new` left side after the build (same component, `agent-chat.js`).

**Out (and why):**
- **Search across all agents** ("was it Rex or Marcus who told me?"). It's real (H14), but it's a Home-level feature.
  I keep it as Q-6.
- **Folders, pins, tags, archive, export, share links.** Power-user extras. None of them is needed to pick up a talk.
  Pins are listed (H17) so the choice to leave them out is on record.
- **Memory across talks** (the agent recalling another talk). That's an engine change, not history UI. It's in here only
  as an expectation to handle (H8, W-3).
- **How it looks and what it's called.** That's Merlin's and Jony's work. I only say what people must be able to see and do.
- **A real phone app.** Agent Creator is a Mac app with a served page. "On the phone" here means a **narrow window or a
  phone browser on the same page**. That's an assumption (A-2).

**What exists today (read from code):**

| Piece | What it does today | What it means for history |
|---|---|---|
| `talks/talkBook.mjs` | Many talks per agent. Index `talks[]` of `{ id, title, named, createdAt, updatedAt, count }` + `openTalk` id; lines in `talks/<id>.json`. `list` (newest first by `updatedAt`), `read`, `search`, `start` (reuses an empty open talk), `append`, `rename` (`""` = back to auto), `remove` (deletes the file; open falls back to newest). | The data for a list, search, rename and delete is **all there on the server**. |
| `talks/talkTitle.mjs` | Title = first 5 words the user said, `…` if longer; `"Today"` before anything is said. Search = case-insensitive substring over lines, then title; returns the **first** matching line. | Titles will often be greetings (W-4). Search shows one line per talk, the first hit, not the best one. |
| `agentTalk.mjs` | Each answer uses the newest system prompt plus the last **40** lines of *this* talk. `talkId` picks the talk; none = the open one. | The agent never remembers other talks (H8). An old talk continued today gets today's agent (H12). |
| `routes/talks.mjs` | `GET/POST /talks` (`?q=` search), `GET/PUT/DELETE /talks/:talkId`, `POST /talk { message, talkId? }`. Sending makes that talk the open one. | Reading a talk does **not** make it the open one; only sending does (Q-3). |
| `agent-chat.js` + `agent-page.js` | Shows **one** talk (the open one, `a.talk`), whole, merged with `Agent built` / `Agent completed`. Sends without `talkId`. The agent page opens on **Profile**; Chat is the third tab (`?tab=chat` only after Finish). `Past talks` was cut in one-card-build (OC Q-3). | Today the user has **no way to see or reach any talk but the open one**. Every older talk is on disk but out of reach. |

**How this was checked.** I read the four files named in the brief, plus `routes/talks.mjs`, `agent-page.js`,
`design/one-card-build.md`, UJ6 and the FULL-UX block-D design (which drew `Past talks` once, before it was cut), and the team rules in
`principles/magic-ux/`. I compared with how people use chat history in ChatGPT, Claude, Gemini, Messages/WhatsApp and
Slack threads, including public complaints about finding old ChatGPT chats (sources at the end). I ran no tests with people.
Scores are my judgement from those patterns. Where I was unsure, I chose the lower score and said why.

**Assumptions:**
- **A-1.** The people are the ones from UJ6: the *daily asker* (talks to a coach or mentor agent a few times a week)
  and the *clone-maker* (made the agent, tests it, comes back to check it). Most people have 1–5 agents and 5–40 talks
  per agent in the first months. The Rex demo agent has 14.
- **A-2.** "Phone" = a narrow window (< 860 px) or a phone browser on the same page. It's rare in the MVP.
- **A-3.** One person per Mac. Talks are private to them, but the screen can be seen by others (screen share, a
  partner on the sofa).

---

## The people and moments I walked through

- **Mia, the beginner.** She made one agent, a calm writing mentor, and talks to it two evenings a week. She doesn't
  know the word "talk" means a separate conversation. To her it's "my chat with June".
- **Dev, the power user.** He has five agents and opens Rex every morning. He uses the keyboard, has 30+ talks per
  agent, and remembers *words* better than days.
- **Sam, in a hurry.** Between two meetings, one question, 90 seconds. Sam wants the box, not a list.
- **Ana, on her phone or in a narrow window.** On the sofa in the evening, or with the app squeezed next to a document. She
  has one hand and a small screen. A list and a chat can't both be on screen.

Moments: **picking up yesterday's work** (morning, Mac, coffee), **"that one answer"** (mid-task, needs a fact it gave
before), **starting fresh by accident** (pressed New, or landed on an empty talk), **showing someone** (screen share),
**after changing the agent** (back from the Sketcher), **the first time back after Finish**.

---

## Behaviour table

Sorted by combined score (likelihood + frequency). L = likelihood, F = frequency, 1–10.

| # | Behaviour | L | F | Reason |
|---|---|---|---|---|
| H1 | **Carry on where I left off.** Open the agent and keep talking in the last talk. | 9 | 9 | It's the main reason anyone opens Talk. Every return visit starts here. |
| H2 | **Spot a past talk by its title and day, and open it.** | 8 | 7 | Recognising beats remembering. People scan a list before they ever type in a search box (the ChatGPT/Claude sidebar habit). |
| H4 | **Start a fresh talk on purpose,** for a new topic. | 8 | 7 | People keep topics apart ("this is about the landlord, not the job"). ChatGPT trained everyone to press New for each new question. |
| H3 | **Re-read an old answer without continuing,** to copy it or check what was said. | 8 | 7 | The answer is the product. People come back for the words more than for the conversation. |
| H7 | **Scroll up inside a long talk** to find something said earlier in it. | 7 | 6 | Daily askers keep one talk going for days. Scrolling is the first reflex before switching talks. |
| H5 | **Search for "that one answer"** by a word they remember. | 7 | 5 | Happens when the list fails, which is more often with weak titles (W-4). Power users go straight to it. I lowered F from 6: most people have too few talks to need it weekly. |
| H6 | **Start fresh by accident, or think the talk is gone.** | 7 | 4 | Pressing New out of habit, ⌘N, or landing on an empty talk. Then: "where did my chat go?" Rare per person, but it happens to almost everyone once. |
| H8 | **Refer to another talk** ("like we discussed on Monday") and expect the agent to know. | 6 | 5 | ChatGPT memory taught this. People who split topics still think of the agent as one mind. |
| H10 | **Peek at an older talk mid-conversation, then come back** to the one they were in. | 6 | 5 | "What did it say about X before?" while in the middle of a new talk. Needs an easy way back. |
| H15 | **Use the keyboard only:** ⌘N new talk, ⌘F search, arrows and Enter through the list. | 5 | 6 | Power users only, but daily. FULL-UX already promised ⌘N and ⌘F. |
| H9 | **Come back for the very first talk** (the try-out on `/new`). | 7 | 2 | Clone-makers want to compare "then and now". It happens once or twice per agent. |
| H12 | **Continue a weeks-old talk after changing the agent** in the Sketcher. | 5 | 3 | It happens after a fix. Then: "is this the old Rex or the new one?" |
| H11 | **Rename a talk** whose title says nothing ("hi"). | 4 | 3 | Only tidy people do it, and only when the title really fails. Most never rename (true in ChatGPT too). |
| H13 | **Switch talks while the agent is still answering.** | 5 | 2 | Impatience with a long answer. Rare, but it can put an answer in the wrong place (W-5). |
| H14 | **Look in the wrong agent** ("was it Rex or Marcus?"). | 5 | 2 | With 3+ agents, memory of *who* fades before memory of *what*. Out of MVP scope (Q-6). |
| H16 | **Delete a talk:** private, embarrassing, or clutter. | 4 | 2 | Some delete a talk after sharing something personal. Most never delete. |
| H18 | **Ask the same question in two talks** to compare answers (clone-maker testing). | 4 | 2 | Testing behaviour. Fresh talk = clean test. |
| H19 | **Use it on a phone or narrow window.** | 3 | 3 | Possible (A-2), not the main use. Scored low because the app is a Mac app. |
| H20 | **Show a talk to someone else** (screen share, partner). | 3 | 2 | It happens with coaching agents. It matters for privacy (W-6), not for frequency. |
| H17 | **Pin or star a favourite talk.** | 3 | 2 | Asked for in every chat app, used by few. Left out of the MVP. |
| H21 | **Clean up empty or test talks.** | 2 | 2 | The talk book already reuses an empty open talk, so few empty ones pile up. |

---

## Deep dives

Seven behaviours. H1–H4 meet the bar (both scores 7+). I added **H5, H6 and H9** below the bar on purpose: the brief
names them ("that one answer", "starting fresh by accident"), and they are the moments where trust is won or lost.

### H1. Carry on where I left off

- **The moment.** 8:10, kitchen table, Mac, coffee. Dev talked to Rex last night about a hard call with his landlord.
  Now he has done the call and wants to tell Rex how it went.
- **The trigger.** Something happened since the last talk. The talk has a *next step*.
- **Thoughts.** *"Okay, Rex, it went half well."* He doesn't think "which talk". To him there is just *the* talk.
- **Emotions.** Before: a bit tense, still processing. During: relief if Rex picks up the thread naturally. After: feeling
  understood.
- **Expectations.** Open the agent → the same talk he left, scrolled to the end, cursor in the box. **Zero** choices. Under
  2 seconds. The agent remembers what was said in it.
- **Success.** He types and sends without having looked at anything else. Rex's answer refers back to last night.
- **Friction and fears.**
  - Landing on **Profile** (the agent page's first tab today) instead of the talk: one extra tap, every single day.
  - Landing on an **empty new talk** when he expected last night's. That turns H1 into H6.
  - The list taking the place of the chat, so he has to pick something before he can type.
  - Rex answering as if it were the first time. On a long talk, only the last 40 lines go to the agent (W-3).
- **Product insight.** The default when Talk opens must be **the open talk, at its end, box focused**. The history is
  next to the chat, never in front of it. The talk book already keeps `openTalk`. Use it as the landing spot. A new talk is
  something the user asks for, never something they get by default on return.

### H2. Spot a past talk by its title and day, and open it

- **The moment.** Wednesday evening, sofa or desk. Mia wants to go back to "the chapter-two talk" with June, her writing
  mentor. She's been talking about other things since.
- **The trigger.** A memory of a *topic* plus a rough *when* ("last week, I think").
- **Thoughts.** *"It was the one about the opening scene… Monday? Tuesday?"*
- **Emotions.** Before: mild hope. During: a scan of 2–5 seconds. If the titles are all "Hi June" she feels a small sinking
  "oh no". After: relief and a little pride ("found it").
- **Expectations.**
  - A list, **newest first**, that she can see without hunting for a button.
  - Each row shows **what it was about** and **when** in words she uses ("Mon", "yesterday", "12 Nov"), not ISO times.
  - The talk she's in now is visibly marked.
  - One tap opens it, scrolled so she can read.
- **Success.** Found it on the first scan, one tap, it's there.
- **Friction and fears.**
  - **Titles that say nothing**: the first five words, so "Hi June", "Hello", "Quick question" (W-4).
  - The list **reshuffling because she opened something** (the ChatGPT complaint). The talk book doesn't do this.
    The UI mustn't either.
  - Many tiny rows with no day. She can't use "it was Monday" to narrow it down.
  - Opening a talk drops her at the top of a long talk, when the answer she wants is near the end. Or the other
    way round (Q-4).
- **Product insight.** Each row needs **title + a human day**. `title` and `updatedAt` are already in the summary.
  The quality of the title is the biggest lever on this whole feature (Q-1). A day groups the rows naturally
  (Today / Yesterday / This week / Earlier) without extra data.

### H3. Re-read an old answer without continuing

- **The moment.** Mid-afternoon at work. Sam is about to email a client and remembers Rex gave a perfect three-line opener
  last week.
- **The trigger.** A concrete need *outside* the app. Sam needs those exact words.
- **Thoughts.** *"I don't want to talk, I just want that text."*
- **Emotions.** Before: in a rush, focused elsewhere. During: impatient. After: satisfied, gone in 30 seconds.
- **Expectations.** Find it (H2 or H5), see the answer, select and copy it. Leave. **Nothing changes** by having looked:
  the list order stays, and next time Talk opens where Sam left the real conversation.
- **Success.** Copied in under 30 seconds. The app is the same as before.
- **Friction and fears.**
  - Opening the old talk makes it "the current one". The next time Sam opens Rex (H1), he lands in last week's talk
    instead of today's. (Today, reading doesn't change `openTalk`; only sending does. Keep it, see Q-3.)
  - Formatting lost on copy (markdown answers).
  - Having to scroll through a 200-line talk to find one answer (H7). Search that jumps to the line helps (H5).
- **Product insight.** **Reading and continuing are different acts.** Opening a past talk shows it, ready to type in.
  Only *sending* in it makes it the open talk and moves it up the list. This matches `talkBook.put`. Jony should keep
  the two apart without adding a second button: the box under a past talk simply works if they choose to type.

### H4. Start a fresh talk on purpose

- **The moment.** Monday 9:00. Dev has a new topic (a salary talk) and doesn't want the landlord thread mixed in.
- **The trigger.** A *topic change*. Sometimes also "the old talk got long and confused".
- **Thoughts.** *"Clean slate."* Some power users also think *"so it doesn't get confused by the old stuff."*
- **Emotions.** Neutral, businesslike. A small sense of order.
- **Expectations.** One clear "new" action, the same place every time. ⌘N works. The box is empty and focused at once. The
  old talk is still in the list, untouched. Pressing it twice doesn't make two empty talks (the talk book already reuses
  an empty open talk).
- **Success.** One press → typing. The list shows the new talk on top once he has said something.
- **Friction and fears.**
  - An empty talk showing in the list as **"Today"** before anything is said. It looks like a duplicate or a bug.
  - Not sure whether the agent will "forget everything" (it will, H8). Some want that, some don't.
  - No greeting is right here (team rule: Daily Talk is never slowed).
- **Product insight.** One way to start fresh, always in reach, never the default on return (H1). An empty new talk
  shouldn't look like a past talk until it has words.

### H5. Search for "that one answer"

- **The moment.** Thursday, Dev at his desk, 34 talks with Rex. He remembers Rex said something about "three breaths"
  but not when.
- **The trigger.** The list scan (H2) failed, or he knows from the start it's too old to scroll to.
- **Thoughts.** *"It said 'three breaths'… or was it 'two breaths'?"*
- **Emotions.** Before: slightly frustrated (the eye failed). During: hopeful, typing fast. After: either "yes!" or
  growing doubt ("did I imagine it? was it Marcus?" → H14).
- **Expectations.**
  - ⌘F or a search field in the history. Results **as he types**.
  - Each hit shows **which talk** and **the line that matched**, with the word visible.
  - Opening a hit lands **at that line**, not at the top or bottom of the talk.
  - Matches in both his words and the agent's words.
- **Success.** Two or three letters in, the right talk is near the top with the sentence showing. One tap → there.
- **Friction and fears.**
  - Exact-word search misses "breathe" when he typed "breath". Substring search catches that one, but not synonyms.
    That's the same complaint people have about ChatGPT search.
  - The hit shows the **first** matching line in a talk (`findIn`), which may be his own question, not the answer he wants.
  - A hit opens the talk at the end, and he has to scroll to find the word again.
  - Results that reshuffle while typing.
  - "No results" with no hint. He can't tell whether the word is wrong or the talk was deleted.
- **Product insight.** The talk book already returns `{ ...summary, line: { who, text } }` per hit. That covers *which
  talk* and *what line*. **Landing at the matched line is new**. `findIn` returns the line's text, not its position, so
  the client would have to find it again in `lines` (Q-5). The empty result should say what was searched. Search is the
  rescue path, not the main path: it shouldn't push the list out of view until someone types.

### H6. Start fresh by accident, or think the talk is gone

- **The moment.** Evening, Ana in a narrow window. She taps "new" thinking it means "new message", or presses ⌘N out of
  ChatGPT habit. Or she opens Rex and sees an empty talk because she started one yesterday and never typed in it.
- **The trigger.** A slip, or an unexpected landing.
- **Thoughts.** *"Wait… where's everything? Did it delete my chat?"*
- **Emotions.** A short spike of alarm. If it's fixed in one tap: relief, and a bit more trust. If not: anger, and from then
  on she checks nervously every time.
- **Expectations.** The previous talk is **right there**, on top of the list or one tap back. Nothing was lost. The empty
  talk she made by mistake quietly disappears if she never types in it.
- **Success.** One tap back, the old talk is open, she carries on. She never thinks about it again.
- **Friction and fears.**
  - On a phone or narrow window the list is hidden behind a switch, so the past talk is out of sight at the worst moment.
  - Empty "Today" talks piling up from slips (the talk book reuses one empty *open* talk, but leaving it and starting
    another can leave one behind, see Q-2).
  - A delete next to "new" (W-1).
- **Product insight.** **The way back must be as visible as the way forward.** After a new talk, the talk just left
  should be the first row the eye meets. Empty talks should never stay in the list. The data side: `count === 0` already
  marks them.

### H9. Come back for the very first talk

- **The moment.** A week after making Rex, the clone-maker changes his tone in the Sketcher and wants to compare with
  what he said on day one.
- **The trigger.** A change to the agent, or simple nostalgia ("what were its first words?").
- **Thoughts.** *"The first time I talked to it, right after the build…"*
- **Emotions.** Curious, a bit proud. It's the agent's birth.
- **Expectations.** The oldest talk is at the bottom of the list, recognisable. It shows the build moment (`Agent built`,
  `Agent completed`) as it did then.
- **Success.** Found at the bottom, opens with the build lines, reads like a diary entry.
- **Friction and fears.**
  - Its title is a greeting ("Hi Rex") like many others.
  - The build lines showing up in **every** talk, which turns them into clutter, or in **none**, which loses the moment.
  - The try-out was on `/new` (`from: "test-ground"`), and the user may not connect it with "a past talk".
- **Product insight.** The build events belong to the **first talk only**. The first talk needs no special label if its
  build lines show when opened. Its day (`createdAt` = build day) does the rest. Whether it gets a fixed name is Merlin's
  call (Q-1).

---

## Watch out

Low-scoring or hidden things that could break trust or cause harm.

- **W-1 Losing a talk by a slip.** Delete next to New, or delete with no way back. `talkBook.remove` deletes the file
  at once. The team rule says *Undo over "are you sure?"*, and only real loss gets one plain confirm. Deleting a talk *is*
  real loss today. Either keep the file until Undo has passed, or use one plain confirm. Never neither. (Jony/Eraser decide.)
- **W-2 Long talks silently lose their start.** `TALK_KEEP = 200` lines per talk, so after ~100 exchanges the oldest
  lines are dropped with no sign. For the daily asker with one long talk, that's a lost chat they'll only notice when they
  scroll up for it. At least don't hide it, so that the top of a cut talk doesn't look like its real beginning. Better: raise or remove the cap,
  since lines are already in their own file.
- **W-3 "It remembers" is only half true.** The agent sees the last 40 lines of *this* talk and nothing from other talks.
  People will refer back across talks (H8) and get a confused answer, and they'll blame the agent's quality, not the history
  design. Don't promise memory in any word or motion. "Picks up where you left off" is fair *within* a talk, not across.
- **W-4 Titles that look alike.** "Hi", "Hello Rex", "Quick question". Five-word titles from the first message make
  the list unreadable for people who greet first, and many do with a persona agent. That hurts H2, H5, H6 and H9 together.
- **W-5 A reply in the wrong talk.** `POST /talk` without `talkId` goes to the *open* talk, and that's server state, shared
  by every window. Two windows on the same agent, or switching talks while an answer streams (H13), can put a message
  and answer into a talk the user isn't looking at. The client should always send the `talkId` of the talk on screen.
- **W-6 Mixing up two agents' talks.** The data is per agent (`talks` live in each agent's record), so the store won't
  mix them. The risks are on screen. One is a history pane that still shows the last agent's list for a moment after
  switching. Another is unsent text kept across pages (`keepUnsent` in `left-side.js`) landing in another agent's box.
  The agent's name or face should be visible wherever its list is.
- **W-7 Privacy on a shared screen.** Coaching talks are personal ("Saying no to Dad"). Titles in a list are readable at a
  glance in a screen share or by someone nearby. Titles are fine for one person per Mac (A-3), but rename must be easy and
  delete real. No talk text should appear on Home, in notifications or in the menu bar.
- **W-8 Search finds deleted or half-kept words.** If W-1 becomes "keep the file for Undo", search must not return a
  deleted talk once Undo has passed.
- **W-9 An old talk answered by a changed agent.** Continuing a talk from before a Sketcher change gets *today's*
  agent (`agentTalk` always uses the newest prompt). The voice may change halfway through a talk. That's true and fine,
  but people may think the history is "wrong". Don't rewrite or re-colour old answers.

---

## Key insights

1. **Carry on is the default; history is the side door.** Opening Talk must land in the open talk, at its end, box
   focused. The list sits next to it and never asks for a choice first. (H1)
2. **Read and continue are two acts with one look.** Opening a past talk changes nothing. Sending in it makes it current
   and moves it up. The talk book already works this way. The UI must not undo it. (H3)
3. **Titles carry the feature.** Every finding behaviour (H2, H5, H6, H9) depends on rows looking different. A first-five-
   words title fails people who greet first. Better titles do more good than any list feature. (W-4, Q-1)
4. **The way back must be as easy as the way forward.** After any new talk, the talk just left is the first thing in sight.
   Empty talks never sit in the list. (H6)
5. **Search is a rescue, and it should land on the line.** The server already gives talk + matched line. The missing bit is
   opening at that line. (H5, Q-5)
6. **Don't promise memory.** Within one talk, the agent remembers its last 40 lines. Across talks, nothing. Words and motion
   must not suggest more. (W-3)
7. **Most of the data is there.** List, read, search, start, rename and delete all exist server-side (`talkBook`). The client
   uses none of them yet. It shows the open talk only and sends without `talkId`. New data seems needed only for
   better titles (Q-1), landing at a search hit (Q-5), and maybe a safe delete (W-1).

## Open questions

- **Q-1 Better titles?** Keep first-five-words, skip greetings ("hi", "hello [Name]") when picking the first line, or ask
  the engine for a short topic title after the first answer (FULL-UX X21 wanted topic titles; the code never got there)?
  My view: at least skip greetings. A topic title is better if it never blocks or slows the talk.
- **Q-2 What happens to an empty talk the user leaves?** Today `start` reuses an empty *open* talk only. If they open a
  past talk instead, the empty one may stay. Hide `count === 0` talks from the list, or remove them? (Data: `count`.)
- **Q-3 Which talk is "open" on return:** the last one *sent in* (today's rule) or the last one *looked at*? I lean
  to the last one sent in: it matches H1 and H3. But someone who opens an old talk to continue it, then leaves without
  typing, will land back in the other one. Jony to decide, and the spec should say which.
- **Q-4 Where does a reopened talk open: at the end or at the top?** End fits H1 and continuing. Top fits re-reading a short
  talk. My view: at the end, except when coming from a search hit (Q-5).
- **Q-5 Landing at a search hit** needs the line's position. `findIn` returns `{ who, text }` only. Add an index, or let the
  client match the text in `lines`? (Builder's choice, flagged as new data.)
- **Q-6 Search across agents** (H14). Out of this MVP. Does Home's search already cover it, or is it a later feature?
- **Q-7 Where is Talk opened from?** The agent page opens on Profile, and Chat is the third tab. For H1 that's one tap more
  every day. Should a created agent open on Chat by default, or should Home's card say `Last: [title] · [day]` (the FULL-UX
  A1 idea) and go straight there? This touches the agent page, not only history. The captain should decide if it's in scope.
- **Q-8 The `/new` left side after the build.** It shows the same talk. Does it get history too, or only the agent page?
  My view: only the agent page. On `/new` there's one talk, the try-out.
- **Q-9 Delete: Undo or confirm?** (W-1). The rule says Undo when reversible. Today it isn't reversible.

---

## Sources

- [Finding Old Chats Is a Nightmare (OpenAI community)](https://community.openai.com/t/finding-old-chats-is-a-nightmare/1387983)
- [Why searching old ChatGPT conversations becomes impossible at scale (OpenAI community)](https://community.openai.com/t/why-searching-old-chatgpt-conversations-becomes-impossible-at-scale/1385213)
- [Viewing older chats had become a nightmare (OpenAI community)](https://community.openai.com/t/viewing-older-chats-had-become-a-nightmare/1378837)
- [ChatGPT search unable to search through chats (OpenAI community)](https://community.openai.com/t/chatgpt-seach-is-unable-to-search-through-chats-again/1391527)
- [How do I search my chat history in ChatGPT (OpenAI help)](https://help.openai.com/en/articles/10056348)
- [I thought my ChatGPT chats were gone (Tom's Guide)](https://www.tomsguide.com/ai/i-thought-my-chatgpt-chats-were-gone-heres-how-i-found-them-instantly)
- Code: `src/creator/talks/talkBook.mjs`, `src/creator/talks/talkTitle.mjs`, `src/creator/agentTalk.mjs`,
  `src/server/routes/talks.mjs`, `src/server/public/agent-chat.js`, `src/server/public/agent-page.js`
- Earlier work: `updates/2026-11-25 FULL-UX - OPEN/journeys-columbo.md` (UJ6), `design-jony-block-D.md`,
  `design/one-card-build.md` (OC Q-3)
