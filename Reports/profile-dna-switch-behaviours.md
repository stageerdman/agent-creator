# Profile and DNA switches: what's really left, and how people will use them

Columbo (UX Detective), 30 Nov 2026. Checked against the team branch, which matches main up to `aeaa61b` (F14 talk over the DNA).
For: Merlin (magic), Jony (final design), Eraser (cuts), and later Rauno (build).

## Phased roadmap

| Phase | What | Done looks like |
|---|---|---|
| **1. Profile edits** | Edit the name and description in place, choose what the face shows, move chips between levels (kept on this Mac), fix the description fallback | On the Profile, the owner renames the agent, rewrites or resets its one-line description and moves a chip, all without leaving the page, and after a reload every change is still there. |
| **2. DNA controls** | Every part can be changed in place: instructions, Made from (with links from the instructions to the files), and RAG files with on/off, Remove + Undo and swap | Every DNA part has its one control on the page. A RAG file can be turned off, removed and brought back with Undo, or swapped, and the next answer in Talk reflects the change. |
| **3. DNA layer magic** | Merlin's few moments: the flip to DNA, a part of the instructions lighting its files, and a file going off, coming back or being swapped | Each moment plays once, is under about 1.2 s, never hides or delays a control, and goes still with reduced motion. |

Phase 1 comes first because it is the smallest and the most frequent. People fix a name long before they touch the RAG files.

---

## Summary

The Profile and DNA are still mostly read-only. Since Elon's audit, three things have landed. The Profile's levels now come from the real P12 map, with their files (`capability-view.js`). The DNA's Quality part shows the real likeness and per-file scores (`quality-view.js`). F14's talk over the DNA works, but **only on the build screen** (`dna-talk.js`, `#menu`). It is not on the agent page. So those gaps are closed and are **not** in this report.

Still really left: editing on the Profile, moving chips, a **broken description fallback** (new finding, below), links from parts of the instructions to their files, RAG file controls, and the layer magic.

The job people "hire" these switches for is simple. **"Let me check it's really them, and fix what's wrong, right here."** Profile is the quick "who is it?" look. DNA is the "why did it say that?" look. Both lose people the moment a fix sends them back to `/new`.

## Scope

**In:** the agent page (`/agents/:id`) for a created agent: the header (face, name, description), the Profile tab and the DNA tab. The gaps in the brief.

**Out, and why:**
- The P12 rows, the Quality part and F14. They are built, and the brief says not to redesign them.
- Talk on the agent page. It works and isn't part of this item.
- The Edit → `/new` build screen. It stays the place for a big rebuild. See "two ways" in the open questions.
- Drafts. They always open in `/new` (`agent-home.html:143`), so they never see these switches.
- Sharing, publishing, more than one Mac. Out of the MVP.

## What is still missing on each switch

Checked by reading the code. I couldn't run the server in this checkout because its packages aren't installed (`unpdf` missing). Items marked *backend* need a server change, not only a page change.

### Profile
1. **Name is read-only.** `#name` is plain text. The server can already save it: `PUT /api/agents/:id/draft {name}` marks it as a hand edit, so the Sketcher won't overwrite it. Page work only.
2. **The description is empty for every real agent (bug).** `descOf(a)` reads `a.draft.description`. `GET /api/agents/:id` (`agents.mjs` `view()`) returns the stored draft, which has no `description`. Only the Home list's `summary()` works it out with `shortDescription()` (first sentence of the persona, else of the instructions, about 80 characters). So the fallback works on Home and fails on the agent page. Demo rows hide the bug because their mock rows carry a description. Needs a live check once the packages are installed.
3. **The description can't be edited.** *Backend:* the draft has no description field (`draft.mjs FIELDS = name, persona, instructions`). An edited line needs its own saved field, with "reset to first sentence" as the way back.
4. **The image can't be changed.** The face is the Fireflies DNA mark worked out from name + files (`createDna`, `faceFiles`). There's nothing saved to edit. *Backend + product decision*, see the open questions.
5. **Chips can't move between levels.** `capability-view.js` draws the rows and has no click handling or storage. A move needs to be kept on this Mac (localStorage per agent, like `talk.first.<id>`). It must survive the map being rebuilt.

### DNA
1. **Instructions are read-only** on the page, though `PUT /api/agents/:id/system-prompt {text}` exists.
2. **"Made from" is a flat list** of every DNA file name (`dnaSections().madeFrom`). There's no link from a part of the instructions to the files behind it. *Backend:* nothing saves which file fed which part. `handLines` only records who wrote a line (you or the Sketcher), not which file it came from. The P12 map's per-line `files` is the closest data that exists.
3. **RAG files are names only.** The server already has:
   - Remove from Knowledge: `DELETE /api/agents/:id/knowledge/sources?path=` (the file stays in the agent).
   - Put back (Undo): `POST /api/agents/:id/sections/knowledge/files {files:[{path,size}]}`.
   - Swap: `POST /api/agents/:id/knowledge/sources/swap?path= {file}`.
   - Adjust title / note / text: `PATCH /api/agents/:id/knowledge/sources?path=`.
   - List with state: `GET /api/agents/:id/knowledge/sources`.

   **On/off** is not a separate state on the server. Off is the same as removed. See the open questions.
4. **Skills aren't shown at all** on the DNA, though `GET/PUT /api/agents/:id/skills/:skillId` exist. "Adjust every part" needs them.
5. **No layer magic.** The tab flip is an instant `hidden` swap.

---

## Behavior table

Scores 1–10. L = likelihood, F = frequency. Sorted by L + F.

| # | Behavior | L | F | Reason |
|---|---|---|---|---|
| B1 | **Glance at who it is** (open Profile, read name, line, Good at) | 10 | 9 | Every visit lands on Profile. It's the first look before every Talk. |
| B2 | **Fix the name in place** | 9 | 6 | Sketcher names are guesses. People rename soon after Create and again when it's shared. Low later on. |
| B3 | **"Why did it say that?" → DNA** (after an odd answer) | 8 | 7 | Starts in Talk. The DNA is where they go to find the cause. Happens after most surprising answers. |
| B4 | **Turn a file off / remove it** (the wrong or private file) | 8 | 6 | Folder scans pull in strays (old drafts, a bank PDF). Seeing the list makes people prune. |
| B5 | **Rewrite the description** | 8 | 5 | The line is a cut first sentence. It's often clumsy or empty (bug), and people want their own words. |
| B6 | **Move a chip** ("it's not good at taxes, it's medium") | 7 | 5 | The witness disagrees with the map. It's a quick, emotional correction. Scored lower because the rows are new and untested. |
| B7 | **Undo a removal** | 7 | 5 | Remove happens fast and gets regretted fast. Undo follows most removals in the first week. |
| B8 | **Trace a part of the instructions to its files** | 7 | 4 | Curious and trust-building, but it's a look, not a fix. Done once or twice per agent. |
| B9 | **Swap a file for a newer version** | 6 | 4 | The CV, price list or notes were updated. Real but occasional. |
| B10 | **Edit the instructions on the DNA** | 6 | 4 | Power users. Most will still say it in the Sketcher chat. |
| B11 | **Change the face** | 6 | 3 | People expect "profile = picture I can change" (custom GPTs, contacts). The DNA mark makes it less needed. |
| B12 | **Reset the description to the first sentence** | 5 | 2 | Only after a rewrite they don't like. |
| B13 | **Edit a skill from the DNA** | 4 | 3 | Skills are hidden today. Only power users will look. |
| B14 | **On the phone / narrow window** | 4 | 3 | It's a Mac app. Only a narrow window, never a phone. |

**Watch out (low score, but could break trust):**
- **W1. Turning off a file they think is private, then it still answers from it.** If "off" doesn't really leave the embeddings, or the next answer comes before the change has saved, trust is gone at once. The next Talk turn must reflect it.
- **W2. A moved chip silently undone** when the map rebuilds (after new files, `capabilityKeeper`). Breaks "hand edits win".
- **W3. A renamed agent renamed back** by a later Sketcher turn. The server's hand-edit tracking prevents it, so the page must use `PUT …/draft`, not a side channel.
- **W4. A description that differs between Home and the agent page.** It already happens today (the bug above).
- **W5. Swapping a file to one that's unreadable** (a scanned PDF) leaves Knowledge with less in it and no sign. The swap must say if the new file gave no text.
- **W6. A chip moved by a stranger at a shared Mac.** It's kept on this Mac only, so this is acceptable for the MVP. Note it.

---

## Deep dives (top 7)

### B1. Glance at who it is
- **The moment:** morning, at the desk. They open their tax-helper agent from Home before asking something.
- **Trigger:** they want to use it. The Profile is just the doorway.
- **Thoughts:** "Yes, that's Clara. Good at returns. OK, ask."
- **Emotions:** calm and familiar. A small pride in having made it.
- **Expectations:** everything readable at once. No spinner pushing the rows down. The talk box ready.
- **Success:** a second's look, then typing.
- **Friction:** an empty description line (today's bug) looks broken. "Mapping what Clara will be good at…" on every visit gets old if it rebuilds too often.
- **Insight:** Phase 1 must fix the description fallback first. Any edit control must stay quiet enough not to slow this glance. Editing is there when you want it, never in the way.

### B2. Fix the name in place
- **The moment:** right after Create, on the agent page, or a week later before showing a friend.
- **Trigger:** "Tax Helper Agent" sounds like a robot. They want "Clara".
- **Thoughts:** "Can I just click the name? …Please don't make me go back to the chat for this."
- **Emotions:** a little impatient before. Satisfied if it just works. Annoyed if Edit throws them into `/new` with the Sketcher talking.
- **Expectations:** click the name, type, Enter or click away, and it's saved. Like renaming a file in Finder. Under a second, one step.
- **Success:** the new name shows in the header, the tab title and on Home, and stays.
- **Friction and fears:** "Will the AI change it back?" (W3). No way to cancel (Esc should bring the old name back). Not knowing whether it saved.
- **Insight:** inline rename using `PUT …/draft {name}`, Esc to cancel, and a quiet sign that it saved, not a button. The face is worked out from the name, so a rename may change the face. Decide whether that's wanted (open question).

### B3. "Why did it say that?" → DNA
- **The moment:** in the middle of a Talk. The agent quoted an old price.
- **Trigger:** a wrong or surprising answer. "Used · prices-2023.pdf" under it.
- **Thoughts:** "Where did it get that? Oh, the old file is still in there."
- **Emotions:** a flash of distrust, then the curiosity of a detective, then relief once they find the cause.
- **Expectations:** the file named in "Used" is easy to find in the DNA's RAG files, and the fix is right there. They don't expect to leave the page.
- **Success:** they find it, turn it off or swap it, ask again, and get the right answer.
- **Friction:** today it's a dead end, with names only and no control. The DNA tab sits above Talk, so they scroll and lose their place.
- **Insight:** this is the main way people reach Phase 2. Talk → DNA → fix → Talk must feel like one loop. A link from a "Used" file to its row is worth weighing (Jony). The fix must reach the next answer (W1).

### B4 + B7. Turn a file off / remove it, then Undo
- **The moment:** first visit to the DNA after a folder scan, or B3 above.
- **Trigger:** they see "bank-statement-march.pdf" in the RAG files. "That shouldn't be in there!"
- **Thoughts:** "Get it out. …Wait, did that delete my file?" Then later: "Hmm, I needed that one."
- **Emotions:** alarm (privacy), then relief, then a little doubt.
- **Expectations:** one action per row, gone at once, an Undo line for a few seconds. **The file on disk is never touched.** (NotebookLM teaches people that unticking ≠ deleting.)
- **Success:** the row goes quiet or disappears, Undo brings it back exactly as it was, and the next answer doesn't use it.
- **Friction and fears:** "Remove" sounding like delete from disk. A confirm dialog (it slows things down and goes against "Undo over are-you-sure"). Off and Remove both shown, with the user unsure which one they want.
- **Insight:** most people want one thing, "stop using this file", with Undo. Off (kept in the list, coming back later) and Remove (gone from the list) may be one control too many. See the open questions. The wording must say the file stays on the Mac.

### B5. Rewrite the description
- **The moment:** on the Profile, after seeing the cut-off first sentence, or seeing nothing (bug).
- **Trigger:** "You are a helpful assistant that…" isn't how they'd describe Clara.
- **Thoughts:** "Let me write what she is, in one line."
- **Emotions:** a wish to have it their way, then ownership.
- **Expectations:** click the line, type, done. The same rule as the name. The same line on Home.
- **Success:** their words everywhere. A clear way back to the automatic one.
- **Friction and fears:** the line changing on its own when the instructions change after they wrote their own. Or the opposite: their own words going stale and never updating.
- **Insight:** *backend* needs a saved description that overrides the first sentence. The rule is "hand edits win": once written, it never changes again unless reset. Show the automatic line in the box as a placeholder so they know what they'd get back.

### B6. Move a chip between levels
- **The moment:** on the Profile, reading Good at / Medium / Not trained for.
- **Trigger:** "It says Good at: Spanish. It's barely medium." The witness disagrees.
- **Thoughts:** "No, that's wrong. Let me move it." Then later: "Does this change how it answers?"
- **Emotions:** protective of the likeness, then the satisfaction of being the judge.
- **Expectations:** tap a chip, and it moves to the next level (or a choice of the three). Instant, kept after a reload.
- **Success:** the rows read the way they believe. It stays after new files are added.
- **Friction and fears:** a map rebuild undoing it (W2). Thinking the move retrains the agent when it's only kept on this Mac, so it's a label. Tap-to-cycle being guessed wrong (Good → Medium → Not → Good?) on a small target.
- **Insight:** the move must survive rebuilds (keyed by line text, shown over the new map). Be honest that it changes the Profile, not the agent's skill. An open question for Jony is whether a moved chip shows it's yours.

### B8. Trace a part of the instructions to its files
- **The moment:** a quiet evening, exploring the DNA out of curiosity, or after B3.
- **Trigger:** "Where did 'always answer in a warm tone' come from?"
- **Thoughts:** "Show me which of my files made this."
- **Emotions:** wonder ("it really took that from my letters"), which builds trust. Or suspicion when there's no source.
- **Expectations:** hover or tap a part of the instructions, and its files light in Made from. A part with no file says so plainly ("written in chat" / "written by you").
- **Success:** a believable link. "From tax-notes.md, letters/2024.md".
- **Friction:** links that are clearly guessed or wrong damage trust more than no links at all.
- **Insight:** *backend* has no part → file data today. Phase 2 needs it saved when the Sketcher writes a part (it knows which files it read). Until then, show only what's known. `handLines` can already say "written by you". This is the moment that most needs Phase 3's magic, and it's also where showing nothing is better than guessing.

---

## Key insights

1. **One loop matters most:** Talk → "why?" → DNA → fix → Talk. Phase 2 is judged by whether the next answer changes.
2. **Fix the description bug before building the edit.** The agent page shows no description for real agents.
3. **In-place edits must use the routes that already track hand edits** (`PUT …/draft`, `PUT …/system-prompt`, the Knowledge routes), so "hand edits win" holds for free.
4. **Kept on this Mac** (chip moves) must survive map rebuilds, or it breaks trust.
5. **No guessed links.** "Made from" links show only what was saved. An unknown link is said plainly.
6. **Wording carries the safety.** Remove/off must say the file stays on the Mac.

## Open questions (for Jony and the captain)

1. **Off and Remove: one control or two?** The server only has remove (+ put back). A real "off" that stays in the list needs a new state. My research suggests one control, "stop using", with Undo, is enough for the MVP. Decide.
2. **Two ways to edit?** Once in-place edits exist, what's top-right Edit → `/new` for? A big rebuild with the Sketcher only? Eraser should check.
3. **Face:** is "edit the image" a real photo upload (*backend*, new field) or just "the face follows the name and files"? The app's world is the DNA mark. A photo may break the likeness theme. A product choice.
4. **Does a rename change the face?** The mark is seeded by the name.
5. **Chip moves:** do they ever feed back into the agent (e.g. tell the Sketcher), or stay a Profile label only? The brief says kept on this Mac, so I assume a label only.
6. **Swap target:** pick from disk (folder picker) or from the agent's other files? Browser-dropped files still send no bytes (Jony's issue), so a swap by drop would fail today.
7. **Part → file data:** who saves it (Uncle Bob), and for agents built before it exists, show "no link known"?
8. **Skills on the DNA:** list them as a fifth part, or fold them under Instructions? The four-part order in `design/agent-page.md` doesn't include them.

## Sources
- Code: `src/server/public/agent-page.js`, `agent-page.html`, `capability-view.js`, `quality-view.js`, `dna-talk.js`, `agent-list.js`; `src/creator/agents.mjs` (`shortDescription`, `summary`, `view`), `src/creator/draft.mjs`; `src/server/routes/{agents,material,knowledge}.mjs`.
- `design/agent-page.md`, `Reports/in-progress-features-left.md` (Elon).
- [NotebookLM: choose sources with a checkbox, without deleting them](https://support.google.com/notebooklm/answer/16179559?hl=en)
- [NotebookLM general information](https://support.google.com/notebooklm/answer/14278184?hl=en)
- [OpenAI: creating and editing custom GPTs (name, description, knowledge)](https://help.openai.com/en/articles/8554397-creating-and-editing-custom-gpts)
- [OpenAI community: custom GPT logo upload problems](https://community.openai.com/t/unable-to-update-logo-of-custom-gpt-with-uploaded-file/509827)
