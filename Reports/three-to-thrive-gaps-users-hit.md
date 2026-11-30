# Three to Thrive gaps: what users will hit

*Columbo (UX Detective), 1 Dec 2026. Checklist for Jony. Ids G1, G2… are fixed: please keep them.*

## Summary

The Knowledge run on the agent page works, but the place most people start, a drop of a pile of files on `/new`, has no run card yet. Two more gaps hit audio and video users on the first day: a file picked with Add (or dropped in the browser) has no path, so it can't become text, and a long run that ends while the user is in another app gives no signal. Course PDFs and Word files are next: Word files are refused with "Not now", and the scanned PDF route (Read with Claude) still has open choices. There are 20 scored items (G1–G20). 5 low scorers that could break trust are on the watch-out list (W1–W5). 3 process gaps are listed apart (P-a to P-c).

**Who the users are (assumption, from the reports):** course creators and coaches. They drop piles of recordings (voice memos, Zoom calls, 30–90 min course videos), course PDFs (many of them scanned: "the most common real failure") and Word documents. They work on a Mac, often in Czech or English, and they leave long jobs running while they do something else.

## Scope

- **In:** every gap and open question about Three to Thrive (turning audio, video and PDFs into text), from these reports: *Three to Thrive: how to turn audio, video and PDFs into text* (Transformers), *In-progress features: what is really left* (In-progress), *Profile and DNA switches* (DNA), *Full UX prototype sign-off* (Prototype), *Three to Thrive UX sign-off* (Sign-off), plus the roadmap update and Rauno's note in `updates/2026-11-30 THREE-TO-THRIVE - OPEN/` (Roadmap, Rauno).
- **Out:** fixes and designs (Jony's job). Profile and DNA items that have nothing to do with turning files into text. The *Full UX prototype* report mentions nothing about Three to Thrive, so nothing comes from it.
- **Not checked live:** I worked from the reports and the code history, not from clicking through the build. Jony's walk-through should confirm each item. Items marked **(check)** may already be fixed by the newest commits.

## Behavior table (sorted by combined score)

L = likelihood, F = frequency (1–10). If I was unsure, I gave the lower score.

| Id | Gap / question (short label) | Workflow · moment | L | F | Sum | Reason |
|---|---|---|---|---|---|---|
| G1 | Drop on `/new` shows no run | all three · starting, progress, gate | 9 | 8 | 17 | `/new` is where every new agent starts. A pile of files is the normal way in |
| G2 | Media picked with Add or dropped in the browser has no path, so no text | audio, video · Add | 8 | 7 | 15 | Add is the obvious button. Recordings are what these users have most |
| G3 | Long run ends while the user is in another app: no signal | audio, video · progress → gate | 8 | 7 | 15 | Runs of an hour are normal. Nobody watches a progress bar for an hour |
| G4 | Word / .pages / .epub files refused ("Not now") | PDF/docs · starting, left-out rows | 8 | 6 | 14 | Coaches keep course notes in Word. A refused file in the first pile hurts |
| G5 | Scanned PDFs and Read with Claude: who pays, and is it clear (Q1) | PDF · scanned PDF gate | 7 | 6 | 13 | The most common real failure. The user sees an AI step and wonders what it costs |
| G6 | Should the AI decide problems alone, or only suggest? (Q2) | all · Problems gate | 7 | 6 | 13 | Every pile with problems reaches this choice. 12 clicks vs. 1 |
| G7 | A 70-minute video against the 50 MB limit, never tested | video · starting, gate | 7 | 6 | 13 | Course videos are big. The design promises they reach the gate. No one has tried |
| G8 | Time line "about 8 min" with no percent bar for runs of an hour or more | audio, video · progress | 6 | 6 | 12 | Only long runs show it, but those are the ones people check on |
| G9 | After the run, Quality only says "N of M files learned" | all · done | 6 | 6 | 12 | Users want to know *what* the agent learned, not just a count |
| G10 | Paused is lost after a reload (server says idle) | all · a run that resumes | 6 | 5 | 11 | Quitting or reloading in the middle of a long run is common |
| G11 | People may click a fix without reading the doubtful row's first lines | audio, PDF · Problems gate | 6 | 5 | 11 | People skim in a hurry. Not verified with real users |
| G12 | Sketcher can't open or read a file when asked | all · after the run on `/new` | 6 | 5 | 11 | "What did you get from my file?" is a natural question |
| G13 | Thresholds for bad audio ("low confidence", "little speech") never tested on real bad audio | audio, video · Problems gate | 5 | 5 | 10 | Phone recordings are often noisy. A wrong flag or a missed one is likely but not proven |
| G14 | Czech text comes out "plainer" | audio, video · done | 5 | 5 | 10 | Many users record in Czech. Lowered because quality complaints aren't proven yet |
| G15 | Each file loads the model again (~3 s each) | audio · progress | 6 | 4 | 10 | 40 short voice memos add minutes. Shows only with big piles of small files |
| G16 | Stop only cuts the screen's stream. The server has no Stop | all · progress → resume | 5 | 4 | 9 | People press Stop now and then. It matters when they do |
| G17 | Undo of a removed RAG row uses the old `/knowledge/build` path | all · left-out rows | 5 | 4 | 9 | Undo right after a remove is common. A different path may act differently from the run |
| G18 | A re-scan may not refresh the text copy after the original changes | PDF/docs · Add, a run that resumes | 5 | 3 | 8 | Coaches update handouts, but not every week |
| G19 | Instructions and Skills runs have no start in the UI. Skills stop at "text ready" | all · starting | 4 | 3 | 7 | Matters only once the `/new` card exists (part of G1). Shown apart because Skills is waiting on research |
| G20 | No sign when a video has more than one sound track | video · gate | 3 | 2 | 5 | Rare (dubbed or two-mic recordings), but the text silently misses one voice |

### Watch out (low scores, but could break trust)

| Id | Item | Workflow · moment | L | F | Why it could break trust |
|---|---|---|---|---|---|
| W1 | Swapping a file for an unreadable one (a scanned PDF) leaves Knowledge with less text and gives no sign | PDF · Add/swap | 4 | 3 | The agent quietly gets worse. The user blames the agent, not the file |
| W2 | First use downloads the speech model, so offline there is no transcriber | audio, video · starting | 4 | 2 | First try on a train or plane fails. A first impression is hard to win back |
| W3 | The fix-text path in the run view has no test | all · Problems gate | 3 | 3 | If it breaks unseen, a user's typed fix is lost |
| W4 | The parakeet shim is broken and runs through `python -m` | audio, video · starting | 2 | 2 | A setup change could stop every transcription at once |
| W5 | Untested in the real app's WebKit. Browser check blocked | all · Add, drop | 3 | 3 | What works in Chrome may fail in the Mac app (G2 is one case already) |

### Process gaps (not something a user clicks, but Jony and Eraser should know)

- **P-a: Feature says shipped, roadmap says not.** Feature f-three-to-thrive says shipped 100 %, but Roadmap still lists "[ ] Phase 6 … Phase 9" as open.
- **P-b: The UX sign-off was never approved.** Sign-off: status "Waiting for Eraser's final read to say APPROVED".
- **P-c: Run states are built where the design said they shouldn't be.** Design (Eraser E6): "The card is the only place run states show on `/new`". The build put the run on the agent page's RAG files part instead. That is fine for the agent page, but `/new` has nothing (see G1).

## Each item with its sources and the user's moment

**G1 · Drop on `/new` shows no run** *(merges Rauno's "/new run card", the Roadmap's Phases 6–9, E6, and the skipped "[n] need you" handle)*
- Sources: Rauno: "/new run card and Sketcher decisions not built"; also left out: the Sketcher handle "[n] need you". Roadmap: "[ ] Phase 6 … Phase 9". Design: "The card is the only place run states show on `/new`".
- Moment: a coach on a Mac drops 19 files (talks, PDFs, a few videos) on `/new` to make a new agent.
- Expects: "Something shows it's working on my files, and tells me if any need me."
- Confusion / quit: nothing moves, or the Sketcher talks as if all files were read. *"Did it take my videos or not?"* They open the agent page to check, or they drop the files again and get two copies.

**G2 · Media picked with Add, or dropped in the browser, has no path**
- Sources: Rauno: "media picked with Add has no source path (cannot transcribe; backend gap — Tauri WebKit file input gives no path)". In-progress: "A file dropped in the browser has no disk path. Its bytes are never sent (PUT …/sources), so it gets no .txt copy".
- Moment: on the agent page, RAG files part, they click Add and pick `session-3.mp4`.
- Expects: the same run as a drop, with a line and a time.
- Confusion / quit: the row appears but never gets text, or it lands as a problem with no fix that works. *"It worked when I dragged it, why not now?"* This feels random, and random breaks trust fastest.

**G3 · Long run ends while the user is in another app** *(merges Roadmap Q3 and the Sign-off's watch-for-later)*
- Sources: Roadmap: "Telling the user a long run finished while they're in another app (sound, dock badge): not built". Sign-off: "No notification: if users leave long runs and forget them, the handle [n] need you may not be enough".
- Moment: a 70-minute workshop video is running. It's evening, and they switch to email.
- Expects: "Tell me when it's done, or when it needs me."
- Confusion / quit: the run waits at the Problems gate for hours. Next morning: *"Why is it still not done?"* They lose a day without knowing it.

**G4 · Word, .pages and .epub are refused**
- Sources: Roadmap: .docx / .pages / .epub get marked binary ("Not now"). Transformers: Word docs → binary.
- Moment: in the first pile, next to the PDFs, a coach adds `Module 2 worksheet.docx`.
- Expects: "It reads text documents, of course. Text is the easy part."
- Confusion / quit: a left-out row says "Not now". *"It can read a video but not a Word file?"* That seems backwards to them, so it hurts trust in the whole feature.

**G5 · Scanned PDFs and Read with Claude: cost and clarity (open question Q1)**
- Sources: Roadmap Q1: "Read with Claude: metered as sketcher ... or a new transform source". Context: scanned course PDFs are "the most common real failure". Phase 5 built Read with Claude.
- Moment: at the Problems gate, a row says a course PDF has no text. They are offered Read with Claude.
- Expects: "Just read it." Some ask: *"Does this cost me something? Is my file sent somewhere?"*
- Confusion / quit: unclear cost or privacy makes careful users leave the file out. That loses the most common kind of content.

**G6 · AI decides alone, or only suggests? (open question Q2)**
- Source: Roadmap Q2: "Should the AI decide alone, or only suggest?"
- Moment: a Problems gate with 12 doubtful recordings.
- Expects: one sensible default, or one click for all of them. In-a-hurry users want "do what you think". Careful users want to see.
- Confusion / quit: 12 separate choices feel like homework. A silent auto-decision feels like losing control when it turns out wrong.

**G7 · A 70-minute video against the 50 MB limit**
- Sources: Roadmap: "a 70-minute video always reaches the gate. No 'file too large' message" vs `MAX_FILE_BYTES` 50 MB. Sign-off: "The 50 MB path (R5): a 70-minute video must reach the gate. Test it with a real file before Phase 6 ships."
- Moment: they drop a 1.8 GB Zoom recording.
- Expects: it just works, slowly.
- Confusion / quit: a quiet failure, or a row with no reason, because the promise was never tested. *"Too big? Then tell me."*

**G8 · "About 8 min" with no percent, for runs of an hour or more**
- Source: Sign-off: "The time line: check whether 'about 8 min' is enough on its own, without a percent bar, for runs of an hour or more".
- Moment: they come back to a long run every 15 minutes.
- Expects: to see it moving forward.
- Confusion / quit: "about 40 min" that stays the same, or jumps, reads as stuck. They press Stop or quit. (Unverified. Not scored higher for that reason.)

**G9 · After the run: just "N of M files learned"** *(merges In-progress "Quality" and P10)*
- Sources: In-progress: Quality is "just 'N of M files learned'". P10 learning insight: "no trigger, no UI (progress, persona rating, scores)".
- Moment: the run is done. They want to know if the agent "got" their method.
- Expects: some sign of *what* was learned.
- Confusion / quit: a bare count gives no confidence. They test the agent by hand in Talk, or don't trust it.

**G10 · Paused is lost after a reload**
- Source: Rauno: "Paused cannot be restored after reload (server says idle)". Design: "Nothing restarts by itself: the screen shows Paused."
- Moment: the laptop sleeps, or the app reloads, in the middle of a run.
- Expects: "Paused · 5 of 19 have text · Continue".
- Confusion / quit: the screen looks idle, as if nothing happened. *"Did I lose an hour of transcribing?"* They start everything again.

**G11 · Fixing a doubtful row without reading it**
- Source: Sign-off: "Use it comprehension: check that people read the doubtful row's first lines before clicking".
- Moment: at the gate, a recording is marked as possibly music or noise.
- Expects: to decide fast.
- Confusion / quit: they click "Use it" on noise, or "Leave out" on a good talk. They learn of it only when the agent answers badly.

**G12 · Sketcher can't open a file when asked**
- Source: In-progress F15: the Sketcher "can't open or read one when asked".
- Moment: on `/new` after the drop: *"What's in the workshop PDF? Use the part about pricing."*
- Expects: the Sketcher has read it, like a person would.
- Confusion / quit: it dodges the question, or makes something up. The "magic" falls apart.

**G13 · Bad-audio thresholds never tested live**
- Sources: Roadmap Phase 1: "Bad audio could not be made live, so the research limits stand". Transformers: "Not done: a live timed run".
- Moment: a phone recording from a noisy café.
- Expects: good audio passes, bad audio is flagged.
- Confusion / quit: good talks get flagged (more homework), or rubbish gets in quietly (worse agent).

**G14 · Czech comes out "plainer"**
- Source: Roadmap: research says v3 gives "plainer Czech"; "If Czech quality becomes a complaint, Pensieve's czech-whisper engine is the swap-in".
- Moment: they read a Czech transcript and see their own phrases flattened or wrong.
- Expects: their own words, so the agent sounds like them.
- Confusion / quit: *"That's not how I say it."* The agent's voice feels off. (Lowered: not proven.)

**G15 · Model loads again for each file**
- Source: Transformers: one CLI call per file loads the model each time (~3 s).
- Moment: 40 short voice memos.
- Expects: small files are quick.
- Confusion / quit: the time line seems slow for tiny files. This is a mild annoyance, not a reason to quit.

**G16 · Stop is only on the screen**
- Source: Rauno: "no Stop endpoint — Stop = abort the fetch stream client-side".
- Moment: they press Stop to free the Mac for a call.
- Expects: the fan goes quiet and the run is Paused.
- Confusion / quit: the work may go on in the background, or it stops but the state is unclear after a reload (with G10). *"Did it stop or not?"*

**G17 · Undo of a removed row uses the old build path**
- Source: Rauno: "Undo of a removed RAG row still uses the old /knowledge/build path".
- Moment: on the left-out rows, they remove a file, then click Undo.
- Expects: the file is back exactly as it was, with no new run.
- Confusion / quit: a full rebuild, a different status line, or a row that doesn't come back the same way.

**G18 · Re-scan and changed originals**
- Source: In-progress: "Decide whether a re-scan refreshes a .txt copy when its original changes".
- Moment: they update a handout PDF on disk and expect the agent to know.
- Expects: the new version is used.
- Confusion / quit: the agent quotes the old price list.

**G19 · Instructions and Skills have no start in the UI**
- Sources: Roadmap: only Knowledge is wired. Skills "stops at 'text ready'" (how a skill is made waits on Elon's research).
- Moment: a drop on `/new` meant to shape the agent's instructions or a skill.
- Expects: the same run as Knowledge.
- Confusion / quit: nothing happens for those files, or they reach "text ready" and stop there.

**G20 · Several sound tracks not flagged**
- Source: Roadmap: several sound tracks are "not flagged".
- Moment: an interview video with two mic tracks, or a dubbed course.
- Expects: everything said is in the text.
- Confusion / quit: half the conversation is missing, with no sign.

**Watch-out sources:** W1 DNA: "Swapping a file to one that's unreadable (a scanned PDF) leaves Knowledge with less in it and no sign." W2 Roadmap: model "first use downloads it". W3 Rauno: "Fix-text path in run-view has no dedicated test yet". W4 Roadmap: parakeet shim broken, runs via `python -m`. W5 In-progress: WebKit browser check blocked.

**Possibly closed (check):** In-progress said "Show learning progress live while the build runs. The SSE progress exists, but nothing listens to it." The newest commits (run model, run view, postStream) likely close this on the agent page. Not on `/new` (G1).

## Key insights

1. **The front door is missing.** Most people meet this feature through a drop on `/new` (G1). Everything good on the agent page is invisible to them on day one.
2. **Recordings are the core job, and they break in two quiet ways:** Add gives no path (G2) and long runs end silently (G3). Both feel random or slow, not "broken". That is worse, because users blame themselves or the app as a whole.
3. **The gate is where trust is won or lost.** G5, G6, G11 and G13 all happen at the Problems gate. The open questions (Q1 cost, Q2 auto-decide) are not side issues: they shape the most emotional moment of the run.
4. **Simple documents are refused while hard media are accepted (G4).** That turns the user's mental model upside down.
5. **Several promises were never tested with real files:** 70-minute video (G7), bad audio (G13), the time line (G8), WebKit (W5). The scores for these are capped low until someone tries them.

## Open questions (for Jony to decide; I don't decide)

- Q1 → G5 · Read with Claude: metered as the Sketcher, or as a new transform source? And what does the user see?
- Q2 → G6 · Does the AI decide problems alone, or only suggest?
- Q3 → G3 · How does the user learn that a long run finished while they're in another app?
- Re-scan → G18 · Does a re-scan refresh a text copy when the original changes?
- Skills → G19 · How a skill is made from text is waiting on Elon's research.
- My assumption to check: most first runs happen on `/new`, not on the agent page. If people mostly add files later on the agent page, G1 drops and G2 rises.
