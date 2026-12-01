# DRAFT (working notes, Columbo): Three to Thrive findability

Code read at 6f3ef8d. Findings so far:

- F-new-1 /new: run card is appended into `#sketcher-log`, inside `<aside id="sketcher" hidden inert>` (new-agent.html:342-344, run-card.js:17). The panel is closed by default, so while a run is running nothing is visible. The handle label only changes at the gate (`n need you`, left-side.js:370-382; run-card.js:39-41). Running / paused / done = handle still says "Sketcher".
- F-new-2 /new: handle appears 900 ms after the agent exists (left-side.js HANDLE_AT), at the left edge, label "Sketcher" — nothing says "run".
- F-new-3 /new: the card is only mounted on intake `done` (new-agent.html:477) or on reload with ?agent= (453, resume). Run starts on `stored` when all bytes are sent (480). Files added after the split go through creation-screen onAdded → card.start().
- F-new-4 left-side start() clears the log (left-side.js:305), card is mounted after that. OK in order, but fragile.
- F-agent-1 agent page: Profile tab is the default (agent-page.js:168 pick(0)). The run line lives on the DNA tab, inside part "RAG files", after Instructions, Skills, Made from (dna-view.js:174) → hidden behind a tab and usually below the fold.
- F-agent-2 the run line is hidden when done (run-view.js:112, showDone false) → fine; but when idle there's no line at all, so there's no place to look.
- F-agent-3 dna-view resumes on mount only (dna-view.js:176). No poll: a run started from another window/page is not seen until the page opens again (= reload).
- Stop = the one button on the run line (`Stop`), Resume = `Continue` on the same line (run-model.js:139). Word "Resume" never appears; Paused line `Paused · k of n have text` · `Continue`.
- G2 not built: in the app, dna-view Add still uses `<input type=file>` and PUTs bytes under file.name (dna-view.js:126-171), no Tauri dialog / path.
- G3 notifications: run-notify.js (only /new).

TODO: check creation-screen onAdded path; run server on 3505 + playwright headless walk; write Roadmap in update v1.md; final report.
