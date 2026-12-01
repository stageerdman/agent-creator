# The Build moment: how people will drop, sort, build, stop and resume

Columbo (UX Detective), 2026-12-01. For **Merlin** (`Reports/build-moment-magic.md`), **Jony** (`design/build-moment.md`
and the roadmap) and **Eraser** (`Reports/build-moment-signoff.md`).

This builds on `Reports/firefly-progress-behaviours.md` (behaviours 1–14, W-A to W-G, Q-A to Q-H), `design/firefly-progress.md`
(the run spot, fly states, one Stop/Resume button, Kept light) and `Reports/fireflies-build-screen-signoff.md` (+ → drop →
first light in 2–3 steps). I don't repeat them. When one of them already answers something, I point to it with its number,
like *(FP-4)* for firefly-progress behaviour 4 or *(spec §2.3)* for `design/firefly-progress.md`.

Behaviours are numbered **B1…**, watch-outs **W-A…**, and open questions **Q-A…**. These letters are new for this report.
They are not the firefly-progress W-A to W-G. Where I mean those, I write *FP W-B* and so on.

---

## Summary

The new flow splits the old single run into two calm halves: **gathering** (drop, chat, sort, with nothing processed) and
**building** (one press, then everything happens). That fits how people already think about this job. The job they hire
the app for is *"turn my pile of stuff into an agent that sounds like it knows what I know, without me doing the
boring part."* Gathering is the part where they feel in charge. Building is the part they want to hand off and walk away from.

What I found:

1. **The press on Build is a moment of commitment, and people want to look before they leap.** Before they press, three
   questions sit in their head: *"Did it put my files in the right place?"*, *"How long will this take?"* and *"Will it cost
   me anything or send my stuff somewhere?"* If the Build card can't answer all three at a glance, people delay the press
   or press it anxiously. (B4, B5)
2. **Nothing happening on drop is new, and it will feel wrong at first.** The old app started work the instant files
   landed (spec §4 "Drop read"). Now the flies just sit there. Without a clear sign that this is on purpose ("waiting for
   you to say Build"), some people will read it as "it didn't take my files" or "it's broken". (B1, W-A)
3. **People will try to keep working while it builds.** The two things they'll most want to do are **chat** ("while
   that runs, let me tell it about…") and **add one more file**. The brief locks chat and Create during a build. That is
   safe, but every lock needs a visible reason and a clear "until when", or it reads as broken. (B9, B10, W-C)
4. **The build will outlive the session.** One hour of audio takes longer than a coffee break. Laptop lids close, apps
   quit, Macs sleep. Resume after a reopen is not an edge case. It's the normal path for anyone with long recordings. The magic
   of that moment is **recognition**: what was done is still done *(FP-5)*. (B7, B8)
5. **"Finished" must mean finished, everywhere at once.** With the old 'done' text gone, people need another way to know
   the agent is ready. The truest sign is the thing they want next becoming possible: chat comes back to life and Create
   can be pressed. If one place says done while another is still locked, trust breaks. (B11, W-B)
6. **The AI's restraint is part of the trust.** People who drop private recordings are wary. The AI *offering* a Build
   card is welcome. The AI *starting* anything is not. Users will test this ("it won't start without me, right?"). (B3, W-D)

---

## Scope

**In (this goal's MVP):** the `/new` page, from the first drop to a finished build. That covers the empty firefly field
holding dropped files, chatting with the Sketcher while it links files to **Instructions**, **Knowledge** or **Skills**,
the Build card (asked for, or offered by the AI), pressing Build, the build running (transcribe → join → merge per
category), the one Stop/Resume, closing and reopening the app mid-build, the locks on chat and Create during a build,
and knowing it's finished now that the top 'done' text is gone. Files from 1 to 3,000. Audio, video, PDF and text.

**Out (and why):**
- How it looks: colours, motion, words, layout. That's Merlin's and Jony's work. I only say what people must be able to read.
- The agent page and Home. The build lives on `/new` in this goal. Home's row word (Findability F1.3) is only touched where
  someone comes back through it (B8).
- Transcript quality and the gate's fix wording (failed files). These were signed off in G1–G25. I only say where a failed file
  meets the new flow (B12).
- Rebuilding an agent that was already created. That's a later stage. I flag it as Q-F.
- Cost in money. The app transcribes on the Mac (Parakeet). Merging per category may call Claude, so I treat
  "will it cost me" as a real worry either way (B4, Q-A).
- Plain browser use. The Mac app is the target.

**How this was checked.** I read the three earlier reports and spec named above, the team rules in `principles/magic-ux/`,
and the `/new` code (`creation-screen.js`: the menu sections, the tap that flies a firefly to its section). I compared
with how people already handle "gather, then build" and "long job you can pause" on a Mac: export and render queues in
video editors (one Export button after setting things up, and a progress that runs while you wait or leave), Photos and
Lightroom imports, batch transcription apps such as MacWhisper, Time Machine backups that carry on after sleep, Safari
downloads that resume, and the "configure, then Create" step in GPT and agent builders. I ran no person tests and
didn't capture the screen. Guesses are marked *(assumption)*.

**A word mismatch I noticed.** The brief says **Instructions**, but the `/new` menu today says **System prompt**
(`creation-screen.js:281`). People will look for the word the AI uses in chat on the screen. If the chat says
"Instructions" and the menu says "System prompt", that's a small break (W-H). Jony should pick one.

---

## Behaviour table

Scores from 1 to 10. When I wasn't sure, I chose the lower score. Sorted by likelihood + frequency.

| # | Behaviour | Likelihood | Frequency | Reason |
|---|---|---|---|---|
| **B1** | **Drop a pile and glance: "did it take them?"** | 10 | 9 | Every session starts with a drop, often in several handfuls. With no processing on drop, the only proof is the flies arriving and staying |
| **B2** | **Chat to sort: "put the interviews in Knowledge, the style guide in Instructions"** | 9 | 9 | Talking is how the Sketcher works already. Sorting is the main task of the gathering half, and it's repeated per handful |
| **B3** | **Check the sorting before Build: "show me what goes where"** | 9 | 8 | Committing an hour of work on a wrong guess is the fear. People scan the result of the sorting at least once per build, often after each chat turn |
| **B4** | **Hesitate at the Build card: time, cost, privacy** | 9 | 7 | Once per build, but for nearly everyone. The card is the moment of commitment. "How long?" is the top question for long audio |
| **B5** | **Press Build, then watch the first minute** | 9 | 7 | Once per build. People watch to see that it really started and seems healthy before they look away |
| **B6** | **Walk away and glance back** | 9 | 8 | Builds take minutes to an hour. Nobody watches the whole time. They come back again and again *(FP-1, FP-2)* |
| **B7** | **Close the laptop or quit mid-build** | 8 | 6 | Long builds, laptops, the end of the day. It doesn't happen every build, but it happens on every long one |
| **B8** | **Come back the next day and Resume** | 8 | 6 | Follows B7. The queue never restarts by itself (spec §5.1), so every reopen mid-build lands here |
| **B9** | **Try to chat while it builds** | 8 | 6 | The chat is right there and the user still has thoughts. They'll type at least once during a long build *(assumption)* |
| **B10** | **Want to add or move a file mid-build** | 7 | 5 | "Oh, I forgot the one recording." Or they see a file in the wrong category once it's flowing in. Common, but not in every build |
| **B11** | **Ask "is it really finished?"** | 9 | 5 | Once per build, for everyone. With the 'done' text gone, people look for the next proof |
| **B12** | **A file fails during the build** | 6 | 5 | Silent videos, scanned PDFs, broken files. Not every build, but many folders have one *(FP-8)* |
| **B13** | **Ask the AI to "just build it" or "start now"** | 7 | 4 | Chat-first people will say it in words instead of pressing. Once per build at most |
| **B14** | **Press Stop on purpose (call, battery, wrong pile)** | 7 | 4 | The same reasons as FP-4. Less often than before, because nothing runs on drop, so the "wrong drop" panic is gone |
| **B15** | **Change their mind about the sorting after Build** | 6 | 3 | They see Knowledge fill and think "no, that one was a Skill". It needs Stop, then a move, then Resume |
| **B16** | **Never press Build and try to Create anyway** | 5 | 3 | People who skim the chat may go straight for Create, expecting it to "just do it" |
| **B17** | **Ask the AI to sort a file it can't read yet** | 6 | 4 | "Is the 40-minute interview about sales?" Nothing is transcribed before Build, so the AI sorts by name, type and what the user says *(assumption about what the AI can see)* |
| **B18** | **Press Build twice / Resume twice** | 4 | 3 | Double clicks and impatient re-presses. Harmless if the button is one element (spec §2.2), but people worry |

## Deep dives (B1–B8, plus B9–B11 for the brief)

The brief asked me to go deep on B9, B10 and B11 too. They score just under the 7/7 line, but they decide whether the
locks and the end feel kind or broken. So they get a shorter dive each.

### B1. Drop a pile and glance: "did it take them?" (10 / 9)

- **The moment:** a weekday afternoon at the desk, MacBook. They just pressed + and opened the field (2–3 steps, as the
  fireflies build-screen sign-off counted). Finder is open beside it with a folder of voice memos, PDFs and a style guide.
- **The trigger:** they finally have the material together. "Let's make the coach agent."
- **Thoughts:** "Did all 40 go in?" · "Why isn't anything happening?" · "Should I drop the second folder too, or wait?"
- **Emotions:** before: a little excitement, plus a little worry about private recordings. During: relief when the flies
  pour in. Then a small **unease**, because the old app started working at once and this one doesn't. After: calm *if* they
  understand that it's waiting for them.
- **Expectations:** every file shows up as a firefly within a second. The count is easy to check without counting dots.
  Something tells them, softly, that nothing is processed yet, and that this is on purpose.
- **Success:** "40 in, they're waiting, and I'll talk to it next." No dialog, no settings.
- **Friction and fears:**
  - A still field with no words looks like "it didn't take them" or "it's stuck" (W-A).
  - They can't tell if a second drop adds to the first or replaces it.
  - Duplicates: they drop the same folder twice by accident and get 80 flies.
  - A file type that can't be used at all (an .exe, a zip) silently becomes a firefly.
- **Product insight:** the waiting state on drop needs its own honest look and one quiet line that says *where things
  stand* ("40 files, waiting"). It must never suggest work is going on. It must also be clearly different from Paused
  (*FP W-B*: Paused was "stopped mid-way". This is "not started yet"). Handfuls add to each other.

### B2. Chat to sort (9 / 9)

- **The moment:** straight after B1, the same sitting. The Sketcher is open beside the field.
- **The trigger:** the AI asks or offers ("I see 40 files. Shall I sort them?"), or the user just starts typing.
- **Thoughts:** "The interviews are what it should *know*. The guide is *how it should talk*. The checklist is a *skill*."
  · "Do I have to do this file by file?" · "What's the difference between Knowledge and Skills again?"
- **Emotions:** in control and a bit clever when it goes well. Tired if it turns into 40 one-by-one questions.
- **Expectations:** they say it once, in plain words, for groups ("all the .m4a files are Knowledge"). The AI does the rest
  and shows the result *on the field*, as flies moving to their category. The AI doesn't ask permission for every file.
  A single file can still be moved by hand (the tap that flies a firefly to its section exists today, `creation-screen.js:8`).
- **Success:** in two or three chat turns, every fly has a home, and they can see the homes.
- **Friction and fears:**
  - The AI sorts by file name only, and names like `Recording 14.m4a` say nothing (B17).
  - The three categories aren't clear to a first-timer. "Skills" especially is vague.
  - The AI and a hand move disagree, and the AI quietly moves it back. That breaks the team rule "hand edits win" (W-E).
  - The AI asks "shall I start?". It sounds like it might process now, which it must not (W-D).
- **Product insight:** in this half, sorting *is* the work, so the link between a file and its category must be visible
  without opening anything. A hand move wins over the AI and stays. When the AI isn't sure about a file, it should say so
  in a few words ("4 I couldn't place"), not guess silently.

### B3. Check the sorting before Build: "show me what goes where" (9 / 8)

- **The moment:** after the chat has sorted things, just before the Build card. Often right after each chat turn too.
- **The trigger:** fear of wasting an hour. "If it learns the wrong stuff, the agent will be wrong."
- **Thoughts:** "Did the style guide land in Instructions?" · "What's left over?" · "How many are in each?"
- **Emotions:** careful, slightly suspicious. Relief when the picture matches what they meant.
- **Expectations:** a glance shows **three groups plus the unsorted rest**, with a count for each. A file's name is
  reachable in one step (hover on a category, or a short list from the AI). They don't expect to read 40 names. They
  expect to spot the one that's wrong.
- **Success:** "Knowledge 31, Instructions 3, Skills 2, and 4 not used. Yes."
- **Friction and fears:**
  - Only the flies show the sorting, so it can't be checked: flies wander, and 1.8 px dots have no names (*FP W-D*).
  - Unsorted files are quietly left out of the build, or quietly put in Knowledge by default (W-F).
  - The check is only in the chat log, and it scrolls away.
- **Product insight:** the Build card is the natural place for this check, because it's where people look right before
  they commit. The card holds the counts per category, the unsorted count, and a way to see the names. If the user asks
  "what goes where?" in chat, the answer and the card should agree, because they come from one source.

### B4. Hesitate at the Build card: time, cost, privacy (9 / 7)

- **The moment:** the card has just appeared, because they asked ("ok, build it") or because the AI offered it. Their
  hand is on the trackpad. It might be 5:40 pm.
- **The trigger:** the card itself. A single big button feels like a point of no return.
- **Thoughts:** "How long will this take? Can I leave it running and go home?" · "Is this sending my recordings to the
  cloud?" · "Will it cost money?" · "Can I stop it if it's wrong?" · "Did I forget a file?"
- **Emotions:** before: a mix of eagerness and caution. During: a small leap of faith. After: relief once the start
  looks healthy (B5).
- **Expectations:** the card answers four things **without being asked**: what will be built (counts per category), about
  how long, where it runs ("on this Mac", already in F2.1's words), and that it can be paused. One button. No settings.
- **Success:** "About 25 min, on this Mac, I can stop it. Go." One click.
- **Friction and fears:**
  - No time estimate. People with an hour of audio won't start at 5:40 pm without knowing.
  - Silence about where it runs. People with private recordings assume the worst.
  - A confirm sheet after the button ("Are you sure?"). That's a second step for a reversible act, and the team rules say
    no (Undo/Stop over confirm).
  - The card goes stale: they add a file after it appears, and the counts don't update.
  - Two Build cards in the chat log (asked twice). Which one is real? (W-G)
- **Product insight:** the card's job is to remove the four doubts, not to add a ceremony. **One live card**: an older
  card is replaced or goes quiet, never two that both work. The time is a range or "about", never falsely exact.

### B5. Press Build, then watch the first minute (9 / 7)

- **The moment:** just after the click. They lean back a little, but they don't look away yet.
- **The trigger:** wanting proof that it really started and that it's doing what they asked.
- **Thoughts:** "Is it going?" · "Which one is it doing first?" · "Are they going to the right places?" · "OK, it's
  fine, I'll get coffee."
- **Emotions:** a peak of attention, then a release. If nothing visible happens for several seconds: doubt, and a second
  press (B18).
- **Expectations:** within about 1 s, something clearly changes: the button becomes Stop in the same place, and the flies
  start flowing toward their categories. The order makes sense (one category at a time, or file by file). It's
  calm, not a firework.
- **Success:** in the first minute they see the first file get worked on and one fly reach its category. Then they walk away.
- **Friction and fears:**
  - Parakeet warms up for several seconds and nothing moves (*FP Q-H*). They press again.
  - The chat locks at the same moment and they don't know why. It looks like the app froze (W-C).
  - Too much spectacle in the first seconds, then a long dull wait. It feels like a bait and switch (*FP W-G*).
- **Product insight:** the first visible answer must come within about 1 s, and the locks must announce themselves at the
  same moment, with the reason and the way out (Stop). The calm "it's going" look should hold for the long middle,
  not peak at the start.

### B6. Walk away and glance back (9 / 8)

- **The moment:** 10, 20, 40 minutes later. Another app, a meeting, the kitchen. Some leave `/new` visible on a second screen.
- **The trigger:** "it should be done by now", the fan going quiet, a gap in their own work.
- **Thoughts:** "How far? Which phase?" · "Is it on the last one?" · "Did anything go wrong while I was away?"
- **Emotions:** they expect to see progress. They're let down if it looks the same as before, and alarmed if it looks reset.
- **Expectations:** 0 clicks. In one look they see **how far overall**, **which phase** (transcribing, then joining, then
  writing), and **whether anything needs them**. That's the same as *FP-1/FP-2*, now with phases per category.
- **Success:** "Knowledge is filling, Instructions is already written, about 10 min left." They look away again.
- **Friction and fears:**
  - The merging phase has no per-file progress. It can look frozen for minutes (FP Q-A: "alive" needs a visible change
    every 10 s).
  - The time left jumps up when a long file starts.
  - They expected a Mac notification and didn't get one, so they keep checking (Q-C).
- **Product insight:** every phase needs its own "still alive" sign, including joining and writing. The overall share and
  the phase name read from across the room. The flies flowing into categories can show "how far per category" by how
  full each category looks.

### B7. Close the laptop or quit mid-build (8 / 6)

- **The moment:** 6 pm, mid-build, 60 % done. They close the lid to go home, or ⌘Q because the Mac is slow, or the battery dies.
- **The trigger:** life. Not a decision about the build at all.
- **Thoughts:** "Will it keep going in my bag?" · "Will I lose all of it?" · "Should I press Stop first?"
- **Emotions:** a small worry, often pushed aside. Some people will hold off closing the lid until it finishes, which is
  stressful if they don't know how long that is.
- **Expectations:** split *(assumption)*. Some think it carries on while the lid is closed, the way downloads sometimes do.
  Most expect it to pause and "remember". Almost nobody expects to lose the finished files. Most won't press Stop first.
- **Success:** they don't have to do anything special. Closing is a safe way to pause.
- **Friction and fears:**
  - They lose finished transcripts and have to start over. That's the worst case, and it ends trust in the product.
  - The half-transcribed file is lost (it "starts over", FP W-C), and nobody tells them that's normal.
  - Quitting shows a scary "a build is running, quit anyway?" sheet. One plain confirm is fine *only* if quitting
    really loses something. If Resume keeps everything, no sheet is needed (team rule: only real loss gets a confirm).
- **Product insight:** closing the app must be **the same as Stop**: everything finished is kept, and at most the current
  file starts over. That must be true in the data before any look can promise it.

### B8. Come back the next day and Resume (8 / 6)

- **The moment:** next morning, coffee. They open the app on Home and see the agent's row word, or open `/new` directly.
- **The trigger:** "Let's finish that agent." Or they opened the app for something else and remembered.
- **Thoughts:** "Did it finish overnight?" · "Did it keep what it did?" · "Where do I press?" · "Will it redo the ones that
  are done?" · "Wait, can I still change the sorting before it goes on?"
- **Emotions:** low hopes ("probably have to start again"). A pleasant surprise when the done ones are still done. Confused
  if everything looks dim and still.
- **Expectations:** the page opens in the build's real state: which categories are done, which files are left, and that it's
  **waiting for them**. It doesn't start by itself. One button, in the same spot as Stop, says Resume. One click, and
  within about 1 s the next file visibly starts (*FP-5, FP-6*).
- **Success:** "12 of 19 done, Instructions already written, Resume. It carried on from where it was."
- **Friction and fears:**
  - The page shows the gathering view (flies waiting, the Build card in chat) as if nothing had been built. That reads as "lost".
  - There are two ways to go on (a new Build card *and* a Resume). Which one? Will Build start over? (W-G)
  - The chat is still locked and they don't know why. It's been a day, so they've forgotten a build was going.
  - A light-in replay of every fly reads as "starting over" (*FP-2*).
- **Product insight:** a paused build is its own state that survives a restart. The page knows on its first frame
  that a build exists and is paused. The *only* way on is Resume. The lock's reason is visible right away, because the
  person has forgotten the context overnight.

### B9. Try to chat while it builds (8 / 6)

- **The moment:** 5 minutes into a build. A thought comes up: "it should also know I prefer short answers."
- **The trigger:** the chat is right there, with a cursor-shaped invitation.
- **Thoughts:** "Can I tell it this now?" · "Why can't I type?" · "Will it forget what I meant to say?"
- **Emotions:** mild frustration that turns into acceptance if the reason is clear and short-lived. Annoyance if the box looks
  dead with no reason.
- **Expectations:** either they can type and it's kept for later, or the box says plainly why it's resting and until
  when ("back when the build finishes"). They don't expect a full conversation during a build. They expect not to lose the thought.
- **Success:** they understand in one look, and they know the way out (wait, or Stop).
- **Friction and fears:** a greyed box with no words looks broken. A box that accepts typing and then throws it away.
  A message that seems to go to the agent being built ("is it learning this?").
- **Product insight:** the lock needs a reason in plain words and an end. Whether a typed thought is kept for after the
  build is a product choice (Q-D). If it's not kept, the box shouldn't accept typing at all.

### B10. Want to add or move a file mid-build (7 / 5)

- **The moment:** mid-build. They spot a forgotten recording in Finder, or see a fly heading into the wrong category.
- **The trigger:** the flow into categories makes the sorting newly visible, so mistakes jump out *now*.
- **Thoughts:** "Can I just drop it in?" · "That one's wrong, can I grab it?" · "Do I have to start over?"
- **Emotions:** a small "oops", then either relief (there's a way) or irritation (it means starting over).
- **Expectations:** dropping onto the field while it builds should at least *not lose* the file. Most people would accept "it'll
  be added once this build finishes" or "Stop, move it, Resume". Very few expect live re-sorting during a build *(assumption)*.
- **Success:** the file isn't lost, and they know what will happen to it.
- **Friction and fears:** the drop is silently ignored. The drop silently restarts the whole build. A moved file's
  half-done work is thrown away without a word.
- **Product insight:** the simplest honest rule fits the brief: during a build, new drops **wait** (they join the field
  as waiting flies, not part of this build), and moving needs a Stop. Whatever the rule, the screen must say what happens
  to a file dropped mid-build. Then, after the build, they'll need a way to build the newcomers (Q-E).

### B11. Ask "is it really finished?" (9 / 5)

- **The moment:** coming back after B6, or watching the last minute.
- **The trigger:** the flies have settled, the time left has gone, and the button has gone quiet.
- **Thoughts:** "Is that it?" · "Did every file make it?" · "Can I make the agent now?" · "Where did the 'Done' go?"
- **Emotions:** a peak of satisfaction, *if* it's clear. A nagging doubt if it isn't: they'll poke around, open a category,
  or ask the chat.
- **Expectations:** the strongest proof is that **chat and Create come back to life at the same moment**. That's the
  thing they were waiting for. Each category looks finished, a short summary of what got in is easy to find, and failed
  files are named.
- **Success:** "Done. 18 in, 1 had no text. Create is lit, chat is back." Without reading a banner.
- **Friction and fears:** Paused or failed read as finished (*FP W-B*). Create unlocks before the writing step really ends.
  The finish is only a celebration that fades, with no lasting sign, so someone who comes back an hour later can't tell (W-B).
- **Product insight:** the old 'done' text did a real job: it was the lasting sign. Its replacement must also last, for
  someone who missed the live moment. The unlock of chat and Create *is* the finish, and the two must happen in the same frame.

---

## Watch out (low score or rare, but high harm)

- **W-A. "Not started" read as "broken" or "already working".** Nothing is processed on drop. A still field can read as
  "it didn't take my files". A gently moving one can read as "it's transcribing". Both are wrong. The waiting state needs one
  honest line and a look that differs from both Paused and transcribing. *Check:* after a drop, ask "is it working on
  your files right now?". The person says no, and says it's waiting for them.
- **W-B. A half build read as finished.** With the 'done' text gone, a still field after Stop, a failure, or a restart
  could pass for finished. If Create unlocks early or looks pressable, the agent is built from half the files and nobody
  says so. *What must hold:* Create and chat unlock **only** on a real finish from the server, in the same frame, and
  Paused never looks finished (*FP W-B* carries over).
- **W-C. Locks without a reason.** A greyed-out chat or Create with no words reads as a crash. That breaks the team rule
  "nothing blocks without a visible reason". Each lock needs its reason, its end ("until the build finishes") and the
  way out (Stop), from the first frame of the build and on every reopen.
- **W-D. The AI starts or seems to start a build.** "Shall I start?" or "Building now…" in chat, or a card that runs
  on a timer, breaks the brief's hardest rule and the privacy trust. Even the *wording* of an offer must not sound like
  it already began. *Check:* no event the AI sends can change the build state. Only the user's click on the card can.
- **W-E. The AI moves a file the user placed by hand.** That breaks "hand edits win". After a hand move, the AI may
  suggest, but never move it back.
- **W-F. Unsorted files quietly dropped or quietly put in Knowledge.** Either one surprises the person later ("where's my
  interview?"). The Build card must show the unsorted count, and say what happens to them.
- **W-G. Two ways to do one thing.** Two working Build cards in the chat log, a Build card *and* a Resume after a reopen,
  a Stop in the field *and* one in the card. Each is a second way to do one action, and it makes people ask "which one
  starts over?". One live Build card, one Stop/Resume, one place for build status.
- **W-H. Instructions vs. System prompt.** The brief and the AI's words say *Instructions*, but the menu says *System prompt*
  (`creation-screen.js:281`). People match words between chat and screen. One word, everywhere (team rule: one word per action).
- **W-I. Closing loses work.** If quit, sleep or a crash throws away finished transcripts, every later Resume is
  distrusted. It's rare in a good build, but the harm is total.
- **W-J. A build that never finishes.** A merge that hangs leaves chat and Create locked for good. The only way out
  would be Stop, and people may not think of it. A build stuck far past its time needs the same honest line as Lost
  touch (spec §2.3), and the locks must never outlive the build.
- **W-K. Private files and the AI.** People may worry the AI reads every file while sorting. If it only sees names and
  types before Build, saying so builds trust. If it reads content, that should be said too *(assumption: today it sees
  names and types)*.

---

## Key insights (for Merlin, Jony and Eraser)

1. **Two halves, two moods.** Gathering is active and chatty, with no processing. Building is hands-off, calm and
   locked. The Build press is the hinge between them, and it deserves one clear moment, not a ceremony. (B4, B5)
2. **The Build card is a pre-flight check.** Counts per category, unsorted count, about how long, on this Mac, can be
   stopped. One button. No confirm after it. (B3, B4, W-F)
3. **The AI offers, the user starts.** No AI word, timer or event can start a build, and offers mustn't sound like
   they started. (W-D, B13)
4. **Waiting ≠ paused ≠ building ≠ finished.** Four states that must never be mixed up, in greyscale, from a glance.
   The new one is *waiting on drop*. (W-A, W-B)
5. **Close = Stop.** Quitting or sleeping is a normal pause. Finished work is kept, and at most one file starts over.
   Reopen shows the real state on the first frame, with one Resume. (B7, B8, W-I)
6. **Every lock speaks.** Chat and Create during a build say why, until when, and the way out (Stop). (B9, W-C)
7. **The finish is the unlock.** Chat and Create come back in the same frame as the real finish, and a lasting quiet sign
   replaces the 'done' text for people who missed the live moment. (B11, W-B)
8. **Mid-build drops wait.** They're kept as waiting flies for after this build, never silently lost, never silently
   restarting it. (B10)

## Open questions

- **Q-A. Does the build cost money or leave the Mac?** Transcribing is on the Mac. Does merging per category call Claude?
  The card's honesty depends on the answer. *(The data team knows. I can't tell from the brief.)*
- **Q-B. How good is the time estimate before Build?** It can come from audio length (known after the drop is read) plus
  a merge guess. If it's often off by 2×, the card should say a range.
- **Q-C. A Mac notification when it finishes?** People who walk away (B6) would love one. It's outside this goal's brief,
  so it's a feature idea, not an assumption.
- **Q-D. Is a thought typed during the build kept for after?** That decides whether the chat box accepts typing while locked (B9).
- **Q-E. After a build, how are files that were dropped mid-build built?** A new Build card for "the 2 new files"? That is
  only safe if it doesn't redo the rest. That's for Jony's design.
- **Q-F. Rebuilding after Create.** Out of scope now. But people will drop more files into a finished agent soon after.
- **Q-G. Can the AI sort a file it can't read?** If it only sees names, `Recording 14.m4a` needs the user's help. Should the AI
  say "I can't tell what these are" rather than guess? (B17)
- **Q-H. Where does Stop/Resume live, now that there are two places to watch?** The fireflies flowing and the chat card
  both draw the eye. *FP Q-B* found people look for Stop near what they're watching. The spec's run spot on the field's top edge
  is the existing answer. The Build card in chat must not grow a second Stop (W-G).

## Top behaviours

1. **B1** Drop and glance (10 / 9): every file lands, it's clearly waiting for them, and nothing is processing.
2. **B2** Chat to sort (9 / 9): one sentence for a group, the result visible on the field, and hand moves win.
3. **B3** Check before Build (9 / 8): three groups plus unsorted, with counts, and the names one step away.
4. **B6** Walk away, glance back (9 / 8): how far, which phase, anything wrong, with 0 clicks and alive in every phase.
5. **B4** Hesitate at the card (9 / 7): time, where it runs, can stop. One button, no confirm.
6. **B5** Press and watch (9 / 7): a visible answer in about 1 s, and the locks explain themselves at the same moment.
7. **B7 / B8** Close and come back (8 / 6): close = Stop, reopen shows the real state, and Resume is the only way on.

## Sources

- `Reports/firefly-progress-behaviours.md`, `design/firefly-progress.md`, `Reports/fireflies-build-screen-signoff.md`
- `principles/magic-ux/design-rules.md`, `principles/magic-ux/world-and-words.md`
- `src/server/public/creation-screen.js` (lines 7–11, 279–304: menu sections and the tap that sends a firefly to its section)
- Known patterns, from general product knowledge and not tested here: video editors' export queues, Photos and Lightroom
  imports, MacWhisper batch transcription, Time Machine carrying on after sleep, Safari's resumable downloads, and the
  configure-then-Create step in GPT and agent builders
