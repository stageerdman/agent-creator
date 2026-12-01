# Firefly progress and the run spot: cut review and sign-off

Eraser, 2026-12-01. Reviews `design/firefly-progress.md` (Jony, through commit 777e0b6) against
`Reports/firefly-progress-behaviours.md` (Columbo) and `Reports/firefly-progress-magic.md` (Merlin).

## Verdict: RETURNED (round 1): 5 small text cuts, J1–J5

The flow is already lean. Seeing the status takes 0 steps and Stop or Resume takes 1, and Jony can't get either lower.
The run card is gone, there's one `section.run` and one button, and every state can be told apart without colour.
What's left is five places where the text either lets a second way back in or describes a check that can't be built.
They're all text changes to `design/firefly-progress.md`, and Jony owns them. I'll check again when he sends the commit.

---

## 1. The goal

*"Is my stuff being taken care of, how far along is it, and how do I stop or go on?"* That should take 0 steps to
see and 1 to act, from where the eyes already are.

## 2. Step count

| # | Goal | Steps today in the spec | Target | Mark |
|---|---|---|---|---|
| A | See alive, which file, how far, anything need me (`/new`) | **0**: glance at the field and the spot on its top edge | 0 | Keep |
| B | Same, on the agent page | **0**: the line under the name (F1.2) | 0 | Keep |
| C | Stop | **1**: click `Stop` (the eye is already on the field, and the button is on its top edge) | 1 | Keep |
| D | Resume on the page | **1**: click `Resume` in the same spot, with focus already on it | 1 | Keep |
| E | Resume the next morning, from Home | **2**: click the row that says `Paused`, then `Resume` | 2 | Keep (see below) |
| F | Find which file is being worked on | **0**: the line names it, and the breathing fly is the active one | 0 | Keep |
| G | Tell Paused from done | **0**: halos only on done flies, the rest dim to .22, and the line says `Paused` | 0 | Keep |

**Why E stays at 2:** a `Resume` on the Home row would put a second control for the run on a second screen. That
breaks "one place, one control", and the agent's page has to open anyway to show what's kept. 2 is the floor.

**Total for the common path** (watch, then stop, then resume): **0 + 1 + 1 = 2 clicks**. Nothing can be cut here.

## 3. The brief's checks

| Check | Result | Where |
|---|---|---|
| One place for the run | **Pass, with J4.** There's one `section.run` per page, and one media query moves the same element below 640 px. Home has only a state word with no numbers or buttons | §2.1, §3.1 |
| One control for Stop/Resume | **Pass.** It's one element, and its word changes (`Stop` → blank → `Resume`) in the same place, keeping focus | §2.2 |
| No leftover run card or double status | **Pass, with J4.** `.card.run`, its CSS, `n need you`, `Continue` after a Stop and the light-in on restore are all on the removal list, and the old tests are rewritten to check the opposite | §0, §3.2 |
| No state told by colour alone | **Pass, with J1.** Brightness, size, halo (done only), ring (needs-you only), breath (transcribing only) and the line's words carry each state. Hue only adds warmth, and needs-you is never red | §1.4, §5.2 |
| No magic that hides what's going on | **Pass, with J5.** Kept light has no replay, First light and All lit only play on real, live change, and there's nothing on errors | §4, §5 |
| Fewest steps | **Pass:** 0 to see, 1 to act | §2 above |

The time line and the active fly both show how far the current file is. I kept both. They use the same estimate
(§1.3), so they can't disagree, and the time line carries the heartbeat dot on the agent page, where there are no
flies. One rule on both pages beats one less line on one page.

---

## 4. Cuts

| # | Where | Problem | Fix (Jony's call how to word it) | Mark |
|---|---|---|---|---|
| **J1** | §6 Looks, first check · §5.2 *Check* | It asks for one greyscale screenshot **mid-run** that shows five looks, including `stopped`. But `stopped` only exists while the run is Paused, and while Paused nothing is `transcribing` or `waiting`. As written, the check can't be built, or it gets faked with a state the user never sees. | Split it into two greyscale screenshots: **mid-run** shows waiting, transcribing, done and needs-you as 4 distinct looks, and **Paused** shows done, needs-you and stopped as 3 distinct looks. Say the same in §5.2. | Fix |
| **J2** | §2.2 `Stopping…` · §5.4 | The blank button keeps focus with **opacity 0 and no focus ring**. A keyboard user's focus lands on something invisible. That swaps a visible step for hidden confusion (and fails WCAG 2.4.7). | Keep the `:focus-visible` ring on the blank button's box while it's focused. The word stays blank, the click stays dead, and only the ring shows where focus is. Add this to the §6 Stop check. | Fix |
| **J3** | §5.4 second bullet, first bullet | "Each of the three is announced once" lists only two (`Stopping…`, `Paused …`). The first bullet points to "§3.2's rules" for what gets announced, but §3.2 in this spec is the removal list. | List all three announcements: `Stopping…`, then `Paused · k of n have text`, then after Resume the line that comes back (Planned, then `Transcribing …`). Point the announcement rule at Findability F2.1 (or write it out here). | Fix |
| **J4** | Header, lines 7–8 · §2.1 · §3.2 | The header says this spec wins over Findability **"only on the points it names (§3.1 and §4)"**. But §2.1 moves the run spot away from F1.1's place in `#menu > header`, and §2.2 adds the shared heartbeat clock. Neither is in the "wins" list. A builder who reads F1.1 (and its sketch at design-jony.md:513) gets **two places** for the run. And design-jony.md:146 still says *"Done, Instructions: The card ends with one line"*, which brings the card back for Instructions. | Name every point that overrides Findability: §2.1 (where the spot sits on `/new`), §2.2 (one clock for the dot and the fly, the blank button in `Stopping…`), §3 (the card is gone, **including the Instructions "card ends with" line**), and §4. Add design-jony.md:146 to §3.2's "Goes" table so Columbo marks it when merging. | Fix |
| **J5** | §4 row "Click `Resume`" · §5.3 | On Resume, the client makes "the next waiting fly" breathe within 1 s, before the server has picked a file, while the line still shows the Planned text. The client is **guessing**. If the server picks a different file, the breath jumps to another fly, and for that moment the fly and the line disagree (behaviour 2: one source, never disagree). Contract note 16 already has the server send `file { step: 'transcribing', progress: 0 }` as soon as it picks a file, so the guess adds nothing. | Cut the client-side guess. Wake starts on the server's first `file` event (note 16), so the fly (at step 1) and the line naming the file change in the same frame. Until then the button has already turned `Stop` and the heartbeat dot is back, so the click visibly worked within 100 ms. Keep the "first visible change within 1 s" check, measured from that event's arrival. | Cut |

**Current count:** 2 clicks on the common path, 5 text defects. **Target:** 2 clicks, 0 defects.

---

## 5. Kept on purpose (asked and answered)

- **`Continue` at the gate.** It's a different action (build with what's decided), and F3 already split it from
  `Resume` (B11). It isn't a second way to resume.
- **No button while `Lost touch`.** This is honest: the client doesn't know the state, and F4.3 turns it into Paused
  with `Resume` after 2 min.
- **`stopped` (.22) and `waiting` (.30) differ only in brightness.** They never show at the same time (one exists
  only while running, the other only while Paused), and the line says `Paused`. So no one has to compare them.
- **The 128 px top pad, kept even when the spot is hidden.** Nothing jumps when the spot appears. It's one rule, with no
  extra state.

## 6. Watch for later (not blocking)

- The wrong-drop person test (§6 People): if the pointer goes to the menu first, the field's top edge isn't close
  enough. Move the spot, but never add a second Stop.
- Q-D: if 5 steps blur together at 2 px, use Merlin's backup 2 (brightness and size only). The states don't change.
- After J2, check that the empty focus ring during `Stopping…` doesn't read as a dead button to mouse users. It
  should only show for keyboard focus.

---

## 7. Re-check (filled in when Jony sends the fix commit)

| Cut | Done | Checked where |
|---|---|---|
| J1 | ☑ | §5.2 and §6 Looks: two greyscale shots, mid-run (4 looks) and Paused (3 looks) |
| J2 | ☑ | §2.2 `Stopping…`: word blank, `:focus-visible` ring kept on the box; §6 Stop check asks for it |
| J3 | ☑ | §5.4: what gets announced is written out; all three steps listed (`Stopping…`, `Paused …`, the line after Resume) |
| J4 | ☑ | Header: table of every override (§2.1, §2.2, §3 incl. design-jony.md:146, §4); §3.2 "Goes" has the :146 row |
| J5 | ☑ | §4: the client guess is cut; Resume gives `Stop` + dot within 100 ms, Wake starts on the server's first `file` event; §6 check rewritten |

The captain (Columbo) made these five text fixes while integrating, word for word from the fixes above, because
Eraser's review asked for nothing beyond them. Merlin's report (§5, Wake row) still describes the client-side guess.
That's history now: the spec wins, and the builders read the spec.

**Sign-off:** J1–J5 are closed in the spec. The spec is ready for Uncle Bob and Rauno.
