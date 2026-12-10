# User model — Agent Creator

## Who
These are people on a Mac who turn a folder of their own material (notes, docs, code) into an agent. They know Finder well. They are not prompt engineers.

## Top goals (ranked)
1. **Give it my stuff and get an agent:** one gesture, either a folder pick or a drop.
2. **See what it took and where it went** (DNA, knowledge, skills) without reading logs.
3. **Fix a wrong placement:** remove a file, or move it to another section.
4. **Adjust the words** of the system prompt or a skill.
5. **Use the newest build,** never an older one.
6. **Talk to the agent they made,** and come back later to change it (agent page: Talk, Edit).

## What they do (expected)
- They drop a whole folder, sometimes a huge one (10k+ files), and wait for the screen to calm down.
- They open the belt list once to check, then leave it.
- They remove a few files and move a few to Knowledge or into a new skill.
- In Talk, most visits are "carry on where I left off"; fewer are "go back for that one answer", found by eye (title, day, last line) before search (Reports/chat-history-behaviours.md, design/chat-history.md).

## Assumptions (guesses; check with real use)
- Users read "dim / bright / red" without a legend. To check: watch the first 3 users and see whether they ask what the colours mean.
- Autosave without a Save button feels safe. To check: see whether anyone looks for Save.
- Nobody needs to move fireflies with the keyboard alone. This is a risk for accessibility; a "Move to…" control may be needed.
- Three words (Good at / Medium / Not trained for) say enough about an agent without numbers. To check: ask users what their agent is good at after seeing the Profile.
- A quiet "Used · …" line is enough to trust an answer. To check: see whether anyone asks where an answer came from.
- Settings is visited rarely, with intent: to tune the Sketcher's Instructions. They leave a second after typing and expect the edit kept (Reports/settings-behaviours.md). An invisible top-right button that glows as the pointer nears is findable. To check: see whether first users find Settings without being told.
- Chat history (2026-12-10): the last line under each title tells look-alike talks apart, so day headings aren't needed; a single steady dot reads as "the one I'm in"; landing in the talk last sent in (not last looked at) feels right. To check: first 3 users, ask them to find "the talk about X" from 10+ talks, and watch whether anyone expects to land in a talk they only looked at.
- Face and soul (2026-12-10, Reports/character-photo-spec.md): clone-makers add the real person's photo once, right after the build, by clicking the big face and pasting or dropping; they judge the crop at list size. The soul (constellation) is opened when they doubt an answer or after a rebuild; pointing at a star to see its files is the trust moment. To check: first 3 clone-makers, ask them to "give Tony his photo" without hints and time it (goal < 30 s).
- "Removed from Agent, not from your Mac" is enough to stop people worrying that files get deleted from disk.
- Runs (2026-12-01, Three to Thrive Findability): right after a drop people look at the agent's name, so the run line sits under it on every page. "Resume" reads as "go on, keep what's done". A breathing dot reads as "alive". People rarely watch a long run; they leave and glance back, and some quit the app to stop it when they can't find Stop. To check: Roadmap F5, five first users with the four questions.
- Sketcher tools (2026-11-30, SKETCHER-CAPABILITIES DESIGN.md): people decide a folder card in a second or two; the Finder pick is the yes, so no Allow button. They look for "what can it see" next to the agent's other parts (menu → Folders), not in Settings. Hollow rings read as "can't use yet" without a legend. To check: first 3 users, ask "which files can't it read?" after a grant, and "where would you take access back?".
