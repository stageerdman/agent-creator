# Three to Thrive: UX sign-off (Eraser)

**Status: RETURNED, waiting for commits. Not signed yet.**
30 Nov 2026. The cuts are in `updates/2026-11-30 THREE-TO-THRIVE - OPEN/cuts-eraser.md`.

## Goal

*"Take everything I have and make the agent know it. Tell me only what needs me."*

## Step count (19 files dropped, 1 doubtful, 1 failed)

1. Drop the pile
2. `Use it` on the doubtful row (after a glance at its first lines)
3. `Leave out` on the failed row
4. `Continue`

**4 actions, or 1 for a clean pile** (just the drop). There's no Start button, no picker, no run screen, no confirm.
The plan line and the wait take no action.

## What has to land before I sign

| ID | Cut | Owner | State |
|---|---|---|---|
| E1 | One word for one state: `Leave out` → the existing `taken out … · Undo` line. Remove is hidden on problem rows. | Jony | accepted, not committed |
| E2 | No `used earlier` / `left out earlier` strings | Jony | accepted, not committed |
| E3 | `no-transcriber` becomes one grouped row with one `Leave out` (12 clicks → 1) | Jony | accepted, not committed |
| E4 | No light at the gate for Read with Claude | Jony | accepted, not committed |
| E5 | Skip the builder when nothing in the feed changed (the target counts as a decision) | Jony | accepted, not committed |
| E6 | The `/new` run card is the only place run states show. Card rows have no Remove. | Jony | accepted, not committed |
| E7 | `Paused · [message]` is a plain line, never exception text | Jony | accepted, not committed |
| R1–R5 | Roadmap lines match the design (Use it, per agent, enum additions, open questions answered, file path for big media) | Columbo | accepted, not committed |

When both commits land, I check each line in the files, tick this table, and change the status to **APPROVED**.

## Watch for later (after sign-off)

- **`Use it` comprehension:** check that people read the doubtful row's first lines before clicking, and don't click blind. If they click blind, the glance isn't working.
- **The time line:** check whether "about 8 min" is enough on its own, without a percent bar, for runs of an hour or more.
- **No notification:** if users leave long runs and forget them, the handle `[n] need you` may not be enough. Don't add a notification until that is seen.
- **The 50 MB path (R5):** a 70-minute video must reach the gate. Test it with a real file before Phase 6 ships.
