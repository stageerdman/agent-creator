# Build notes (Jony)

The 25 Nov condensed spec that used to be here described the deleted 25 Nov
build. Every part of it is now closed or moved to an L step (see the table in
`update v1.md`, "Build notes … every item open or closed"). It's still in git
history (before `b096920`) if anyone needs the old words.

## 30 Nov: the L-list

- **L1 · done**: `checks/agent-page-check.cjs` is green in Chrome and WebKit. A draft now opens on `/new?agent=…` (agent design), and no `Used` line shows for a file the agent was never given (the page was right, so I fixed the check).
- **L2 · done**: `checks/build-screen-check.cjs` allows the quiet Home button as the second control and Tab stop. It allows exactly the four shipped canvases: ring `flies`, `field`, Left Side likeness `mark`, sorting `sky`. It allows no img/svg outside the menu and Home. It accepts `/new?agent=…` at the top of home. I found no clutter. Also, `app.mjs` now serves `delete-agent.js`.
- **L3 · done**: `Delete [Name]…` is the last item in the agent page's DNA tab and opens one panel like Share (`one-panel.js`, `delete-agent.js`). The panel uses the A3 words: `Delete [Name]?` · `Your files on this Mac aren't touched.` · `This can't be undone.` · Cancel has focus · `Delete [Name]`. Confirming sends `DELETE /api/agents/:id` and goes Home. Cancel and Esc change nothing. A failed delete shows `It couldn’t be deleted. Try again.` The item never shows in demo. Covered by unit tests and an `agent-page-check.cjs` step.
- **L4 · done**: removed `GET /mock/demo`, `/mock/agents` and `/mock/agents/:id`, plus the Rex/Ines/Juno fixtures, scripts and fixes that only they served. `homeAgents`, `/mock/home/:n`, `/mock/imports` and `/mock/faces` stay because screens still read them. `?demo=0|1|10|50` works as before.
- **L5 · done**: deleted `scripts/walk-full-ux.mjs`. The 30 Nov screens are covered by `src/**/*.test.mjs` and `checks/`.

## Open items

None.

## For Uncle Bob (backend)

Not built in this round:
- P6: a real agent file (zip) for Export and Import, replacing `export-import-mock.js`.
- P7: keep the chosen face (seed) with the agent.
- P11: keep the trait values with the agent, next to P7.
- P9: a talk store (many talks per agent: list, search, open, continue, New talk, rename, delete), replacing `chat-history-mock.js`.
