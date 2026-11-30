# CREATING-A-SOUL: cut review (Eraser)

Checked: Jony's build `53b649b` + `3abde46` against `01-columbo-research.md` and
`02-merlin-magic.md`. I read the code (`new-agent.js`, `left-side.js` `onDna` / `start` /
`keep`, `creation-screen.js` rename, `agent-page.js`, `agent-page.html`, `agent-home.html`)
and ran `npm test` on this branch: **483 tests, 481 pass, 2 skipped, 0 fail**.

## The goal

"I pressed Create. Let me meet it and hear it speak."

## Step count, the common path (Create → first answer)

| # | Step | Before (main) | Now | Mark |
|---|---|---|---|---|
| 1 | Click **Create** | ✓ | ✓ | Keep (consent: the signature) |
| 2 | See proof it worked | small text line | line + face flash | Keep (no action, 1.7 s) |
| 3 | Find Home | ✓ | — | Cut (hand-over) |
| 4 | Find the agent's row | ✓ | — | Cut |
| 5 | Open it | ✓ | — | Cut |
| 6 | Click into the Talk box | ✓ | — | Automate (focused on load) |
| 7 | Type a first line | ✓ | ✓ | Keep (the user's own words) |
| 8 | Press Enter | ✓ | ✓ | Keep |

**Step count: 7 user actions on main → 3 now.** Target was 3. Met.

## What passes (no change needed)

- **One way to talk.** No Open / Say hello / Talk now button anywhere; the Talk box is the only
  prompt, and `#not-yet` stays hidden for a created agent. No arrival flash on the agent page.
- **Two placeholders, never at once.** *Say hello to [Name]…* only while the history has no agent
  turn, then *Talk to [Name]*. It comes from `a.talk`, not a flag.
- **The mark shows once.** `firstWordsState` gives `still` / `due` / `none`; a reload draws it
  unlit above the first agent turn; it's a child of the reply, so an error takes it away; older
  agents with answers get none (W6).
- **Nothing replays on load or Edit.** `handOver` is only called from `keep()` after `r.ok`;
  `start()` only sets the name flag and gives back unsent words. A refresh mid-moment kills the
  timers (W2). A failed save returns before the hand-over (W7).
- **Reduce Motion (W5).** No glow, no breath, no flash, 0 ms slide, hand-over at 1200 ms; focus
  and words stay.
- **Unsent words (W4)** are kept at t 0 and again at the hand-over, and come back once on Edit.
- **Esc → Home** isn't harmed: the agent page has no Esc handler, so auto-focus breaks nothing.

## Fixes for Jony (numbered)

### E1 · A hand rename still lights the name (breaks "never on a hand rename")

`creation-screen.js:311-316` saves a hand rename to the draft but never tells `left-side.js`, so
`left-side`'s own `name` stays `Untitled`. The next refresh during a Sketcher turn (for example:
the person types *Clara* by hand, then sends their first message) arrives with
`before: 'Untitled'`, `after: 'Clara'`, `viaTurn: true` and the name no longer focused, so
`nameArrives` says yes and the name **lights for a name the person typed themselves**. That's
the common "name it first, then talk" order.

**Fix:** a hand rename that ends on a real name must set `left.named.<id>` with no light (and
keep `left-side`'s `name` in step), so only a name that came from Sketcher can light.
**Test:** hand rename from Untitled → then a turn's refresh brings the same name → no `.lit`.

### E2 · A second flash can play during the 1.7 s settle

`setMark` → `wholeDue` schedules its own `mark.notice` after `WHOLE_WAIT` (1200 ms) when the
panel is closed (`left-side.js:240-242`). If the last waiting file finishes during the settle
(the poll keeps running), that flash lands between ~1320 ms and 1700 ms, after `notice()`'s
700 ms guard. Two flashes in one moment, and Merlin's rule is exactly one.

**Fix:** once `handOver` has started, no other `mark.notice` plays on `/new` (one flag checked in
the whole-flash timer and in `closePanel`'s end). The whole flag (`left.whole.<id>`) is still set
as usual. **Test:** a file reaches *processed* 300 ms after an ok save → `notice()` is still
called exactly once before the hand-over.

### E3 · One agent, two faces (Home rows)

`/new` and the agent page now draw from `gatheredFiles(a.dna).prefix` (learned files only, no
removed ones), but Home rows still draw from all of `a.dna` (`agent-home.html:173`), removed and
waiting files included. So the face on the row the person clicks isn't the face on the page it
opens. Merlin's M3 says "the same face for the same agent, every time".

**Fix:** Home rows use the same rule (`gatheredFiles(a.dna || []).prefix`; a demo row keeps all
its files, as on the agent page). **Test:** an agent with one waiting and one removed file draws
the same dots on Home and on its page.

## Watch later (no fix now)

- The Sketcher placeholder still says *"Tell Sketcher what Untitled is for"* after a hand rename
  (same root as E1; it goes away if E1 keeps `name` in step).
- After a refresh mid-moment, the way to Talk is Home → row (Q2, accepted). If people hit it
  often, a quiet route back is a later feature, not a button now.

## Verdict

**RETURNED** — 3 fixes (E1–E3). The step count is already at target (3); these are about
magic that misfires or doesn't match, not extra steps. The fixes are Jony's to make. When they
land I check each, run `npm test` and `checks/creating-a-soul-check.cjs` (Chrome + WebKit, both
motion modes), then sign `05-eraser-signoff.md`.
