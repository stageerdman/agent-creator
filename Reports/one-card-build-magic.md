# One-card build: the quiet magic

Merlin (Magic Director), 2026-12-01. For **Jony** (`design/one-card-build.md`), then **Eraser**
(`Reports/one-card-build-signoff.md`).

Built on the brief for `updates/2026-12-01 ONE-CARD-BUILD - OPEN/roadmap.md` and
`Reports/one-card-build-behaviours.md` (Columbo; the user asks are numbered **(1)–(8)** here, as in the roadmap). It
reuses `design/build-moment.md` (**BM**), `design/firefly-progress.md` (**FP**) and `Reports/build-moment-magic.md`.
**There's no new progress style.** The run spot, the kindling flies, the roosts, the shared `breathAt` clock and
`written` stay exactly as BM and FP say. This file only adds **pacing**, **one hand-over**, **one fold** and **one finish**.

> Note: Columbo's roadmap and report weren't in my checkout yet. I worked from their brief (the 8 asks). Where a
> detail was missing I picked the simplest choice and marked it **(my choice)**.

---

## Summary

**The world stays the portrait studio. The user is the witness.** The new flow has one picture for it:
**the painter steps aside, and the portrait speaks.**

- Up to Build, the witness talks to the painter (the creator AI).
- Build is the painting. It's slowed just enough to watch the fireflies go home.
- Then the painter steps out of the frame, and the left side belongs to the new agent. The witness talks to it, which
  is the only real test of "is it really them?".
- `Finish` is the witness saying "yes, that's them".
- Every card is a question. Once it's answered, it folds into one line in the chat: a small, dated fact in the
  conversation, like a stamp in a passport.

Nothing here adds a button, a choice or a second way to do something.

**The true job of this moment:** *"Let me see it being made, and let me meet it before I say yes."* Underneath that:
*"I don't want to answer the same question twice, or wonder what my click did."*

### Where else this job is done (searched, tested)

| Source | How it maps | Verdict |
|---|---|---|
| **A portrait sitting: the painter steps back so you can face the canvas** | Creator AI steps aside, and the agent takes the left side | **Kept.** It's the app's world already, and it explains why the creator AI hides |
| **A passport stamp / a ship's log entry** | An answered card becomes one dated line that never changes | **Kept** for the event lines. A fact with a time, nothing to do |
| A kiln: the door stays shut while it fires | The build locks chat | Already in BM (§9). Reused, not repeated |
| A tailor's last fitting: you try it on, then say "done" | Talk to the agent, then `Finish` | **Kept as evidence**: the satisfied card comes *after* you have tried it, never before |
| A folded letter going into an envelope | A card folding into a line | Cut as a look (paper and envelopes are a second world). The fold motion stays, without the paper |
| A curtain rising on stage | The hand-over | Cut. It's spectacle, and the user is stressed-careful here, not at a show |

---

## 1. Build press and the slightly slowed build (ask 1, 2)

### What is slowed, and why

Today a build with text-ready files can finish in a blink. Then the user never sees where their things went, and
"built" feels unearned (Columbo's B3/B6: *"show me where each thing went"*). **Slowed means: every beat that already
exists is shown long enough to be seen once.** It never means waiting for nothing.

**The rule: a display floor, never fake work.**
- The UI plays the server's real events through a small queue. Each beat has a **minimum display time**. If the real
  work is slower than the floor, nothing is added.
- **Nothing is invented.** No fly kindles and no roost is `written` before the server says so. The queue can only
  *hold* a real event a little, never create one.
- **The whole added time is capped at 8 s per build.** If the floors would add more (many files), the per-file floors
  are dropped first, and the roost beats stay.
- `Stop` works at once, in any beat. Stop clears the queue and shows the true server state (Settle, FP).
- The prototype uses the **same floors on its fake stream**, so it feels the same as the app (design rule: a prototype
  shows only what the app shows).

### The beats (a typical small build: 3 roosts, text already there for most files)

| Time | What the user sees | Floor |
|---|---|---|
| **0.0 s** click | The card folds into its line `Build started · 17:40` (§3). The run spot shows `Building · 36 files · on this Mac` with `Stop`. Chat locks with its BM words. All in the click's frame (≤ 100 ms) | — |
| **0.0–0.6 s** | Stillness. No blink, no fly changes (BM X1 stays). This short breath is the "it heard me" pause | — |
| **from ~0.6 s** | Files that need text kindle one by one in their roost (FP steps 1–5, breathing on the shared clock), then First light (halo) | **each file ≥ 0.6 s** from kindle to First light, for the first 12 files only. After that, real speed |
| **per roost** | When all its flies are lit, the roost **pulses together** (BM syncing) and the line says `Writing Knowledge · 31 files` | **≥ 1 full breath (2.4 s)** of pulse before `written` |
| **per roost** | The pulse settles into steady glow with `written` under the title | **≥ 0.8 s** between two roosts turning `written`, so each one is seen landing on its own |
| **~8 s** | The last roost is `written`. The run spot: no `Built ·` line (Eraser's Q-4 call; only `[n] had no text` if files failed). The event line changes in place to `Agent built · 17:48` and its dot lights (§3) | — |
| **+0.6 s** | Hold. Nothing moves. The witness sees the finished roosts once | **0.6 s** (one breath), then the hand-over (§2) |

**Typical total:** about 8–10 s when the real work is instant. A real 25-minute build is not slowed at all, except
for the 0.6 s hold before the hand-over.

**Heavy?** Light. It's one timing queue in front of the existing renderer. There are no new visuals.

**Reduced motion:** the floors stay (they are about time to *read*, not motion). Every tween snaps, as FP §5.3 says.
Syncing becomes the 2 s on/off switch.

**Screen readers:** the run line (`role=status`) announces `Building…`, each `Writing [Category]`, then `Built`. It's
no chattier than today.

---

## 2. The left side hands over: the creator AI steps aside (ask 3)

**What it means:** the painter steps back from the easel. The person on the left is now the agent itself.

**What happens (one 600 ms change, after the 0.6 s hold):**

```
before                                   after
┌ Sketcher ───────────────┐             ┌ Interview coach ─────────┐
│ …creator chat history…  │             │ · Agent built · 17:48    │
│ · Build started · 17:40 │   ──────►   │                          │
│                         │             │ ┌ card ────────────────┐ │
│ [Chat rests while …]    │             │ │ Are you satisfied…   │ │
└─────────────────────────┘             │ └──────────────────────┘ │
                                        │ [Talk to Interview coach]│
                                        └──────────────────────────┘
```

| Part | Motion | Timing |
|---|---|---|
| The creator AI's messages | Fade out to 0. They aren't deleted, only hidden (the creator AI hides, ask 3) | 0–300 ms, ease-out |
| The header word `Sketcher` | Cross-fades to the agent's name, same place, same size | 150–450 ms |
| The event line | **Stays where the eye is.** It slides up to become the first line of the new chat, and in that frame it already reads `Agent built · 17:48` | 200–500 ms, ease-in-out |
| The input | The lock words cross-fade to the placeholder `Talk to [Name]`. The box gets its caret back. **Focus moves into the box**, so the witness can type at once | 300–600 ms. Focus at 600 ms |
| The satisfied card | Appears under the event line (§4), with a 200 ms fade | 400–600 ms |

**Why the event line carries over:** it's the thread between the two chats. The user sees the same small line before
and after, so the left side didn't break. Its owner changed.

**Naming:** the header is just the agent's name. **No** "Meet [Name]", "Say hello" or "Your agent is ready".
The placeholder `Talk to [Name]` is the only invitation.

**The agent doesn't speak first (my choice).** world-and-words says Daily Talk is never slowed and gets no greeting.
An unprompted hello also sounds like a template, which is the worst first impression for a witness judging "is it
really them?". The first word is the witness's.

**Reduced motion:** everything swaps in one frame at the end of the hold. Focus still moves into the box.
**Screen readers:** one polite announcement: `[Name] is built. Talk to [Name].` Focus in the box.

**Heavy?** Light: CSS opacity and one translate. The creator log is hidden with `hidden`, not removed.

---

## 3. A card folds into an event line (ask 5)

**What it means:** a question that was answered is no longer a question. It becomes a fact, with its time.

**One look for every event line:**

```
   •  Agent built · 17:48
```

- 12 px, `--quiet`, left-aligned with the chat's text, 8 px above and below. It's not a bubble and not centred (a
  centred line reads as the old date divider, which ask 8 removes).
- The dot at the start is **a lit firefly at rest**: the FP `done` look (full light, steady 5 px halo at .16, no
  motion). In this app a lit firefly already means "this has its words, it's finished". So the line needs no icon
  and no colour. It's the only new use of the fly, and it means the same thing it means everywhere else.
- The time is the local time of the event, `HH:MM`. A day is added only if it isn't today (`Agent built · 30 Nov`).
- It never has a button, a link or a hover. It never changes again, with one exception (below).

**The fold (the same for every card):**

| Step | Motion | Timing |
|---|---|---|
| The press | The button shows its pressed state | frame 0 |
| Contents go | Title, text and button fade out | 0–120 ms |
| The card shrinks | Height eases to the line's height. Border and ground fade to nothing | 0–240 ms, ease-out |
| The line arrives | The event line fades in where the card's top-left was | 120–240 ms |

The chat below moves up smoothly with the shrink, so nothing jumps.
**Reduced motion:** the card is replaced by the line in one frame.

**The lines:**

| Card | On the press | At the real finish |
|---|---|---|
| Build card (ask 1) | `Build started · 17:40` (dot not lit yet: steady `waiting` look, .30, no halo) | Changes once, in place: `Agent built · 17:48`, and the dot lights (400 ms cross-fade, FP's step change) |
| Satisfied card (ask 4) | `Agent completed · 17:55` (dot lit) | — |

**Why the Build line changes once:** the press is the user's act, so it must fold *at once*. But "built" isn't true
until the server says so. A line that said `Agent built` while Paused would lie. `Build started` is a true fact the
whole time. While building or Paused it stays as it is (status lives only in the run spot, BM X3), and at the finish
it becomes the finished fact. **(My choice.** If Eraser wants zero changing text, the alternative is to keep
`Build started` and add a second line, `Agent built`, at the finish.)

**A card that was never pressed** (the user added more knowledge instead, and the creator AI offers the card again
later) is removed in the same frame the new one appears. **No line**: nothing happened, so there's no fact to log.
There's only ever one live card (BM W-G). This replaces `Replaced below`.

**Heavy?** Light. It's one shared `fold(card, text)` used by both cards.
**Screen readers:** the line's text is announced once (polite), and focus moves to the next sensible place (the run
spot's `Stop` after Build, the agent page after Finish).

---

## 4. The satisfied card and the Finish moment (ask 4)

**What it means:** the witness's verdict. "Yes, that's them."

**The card**, shown under `Agent built` as part of the hand-over (§2):

```
┌───────────────────────────────────────────┐
│  Are you satisfied with the agent?         │
│                                [ Finish ]  │   one green button
└───────────────────────────────────────────┘
```

- It's the same card component as the Build card, with the same green button style (ask 1 and 4 match).
- **It stays the last thing in the chat, above the input.** When the witness talks to the agent, new messages appear
  *above* it, so the verdict is always one glance away and is never lost up the scroll. **(My choice.)** It doesn't
  nag: no pulse, no reminder, no timer.
- **Not satisfied?** That isn't a button (ask: no second choice). The witness just keeps talking to the agent, or
  leaves. The card waits. Changing the agent after this goes through the existing Sketcher route on the agent page.
  *(Open question for Columbo/Jony: is that enough before Finish? I'd test it before adding anything.)*

**The Finish moment (one press):**

| Time | What happens |
|---|---|
| 0 ms | `Finish` pressed. The server is asked to complete the agent (the job the old `Create` did: one finish word, design rule) |
| on the server's OK | The card folds into `• Agent completed · 17:55` (§3), 240 ms |
| +600 ms (one breath) | The agent's page opens (Profile / DNA / Chat), with the existing page change and nothing added. The talk the witness just had is in **Chat**, ending with the two event lines. So nothing they said was lost |
| on error | The card doesn't fold. Under the button, plain words in `--quiet`: `Couldn't finish. Press Finish to try again.` No magic on errors |

**The quiet bit of warmth:** at the moment the line lands, the agent's face (its logo, if it's on screen) settles: the
same steady glow a `written` roost gets, once, 600 ms. *Many lights, one agent*, now told about the whole agent, not a
part. **⚑ E-F1, for Eraser:** if the face isn't visible on the left side, drop this. The event line is enough.

**Which tab opens:** **Profile** (my recommendation): the portrait is finished, so the witness sees *who it is* first.
Chat holds the talk one click away. Jony decides.

**Words:** `Finish` replaces `Create` everywhere on this path. `Create` must not appear anywhere after this ships
(one finish word).

---

## 5. Ideas considered, and the filter

**Kept (above):** the display floor with an 8 s cap · the 0.6 s "it heard me" stillness · each roost seen landing on
its own · the 0.6 s hold before the hand-over · the event line that carries over between the two chats · the header
name cross-fade · focus moving into the box · no greeting from the agent · the lit-firefly dot on event lines · one
fold for every card · `Build started` becoming `Agent built` · the satisfied card staying last · Chat keeping the
talk after Finish · the face settling once (⚑ E-F1).

**Cut, and why:**
- *Padding the build with a fake progress bar or a fixed 10 s timer:* that's fake work. People feel it the 3rd time.
- *A blink of all flies on Build:* BM already cut it (X1). It reads as "all at once".
- *The creator AI saying goodbye ("Here's your agent!"):* it's a second place for build status, and it slows the
  hand-over.
- *The agent greeting first:* a template hello is the worst first impression for a witness.
- *A typewriter effect on `Talk to [Name]`:* it slows the user, and it gets old by the 3rd agent.
- *The creator AI's messages flying away or shrinking into a corner:* busy motion, and it suggests they were thrown
  away.
- *A "Show creator chat" toggle:* it's a second chat place and a new button.
- *Coloured or icon-tagged event lines (✓, 🎉):* the lit-firefly dot already says "finished" in the app's own language.
- *Event lines for every small thing (files dropped, file linked):* the chat would become a log. Only answered cards
  make lines.
- *A confetti or firefly burst on Finish:* a celebration, the same thing BM X2 cut. It hides the page change.
- *A chime on Built or Finish:* it repeats on every agent. Not now, and if ever, muted by default.
- *A "Not yet" button on the satisfied card:* it's a second choice (forbidden by the brief). Talking is the "not yet".
- *A countdown to the hand-over:* it's a second progress display.
- *A pulse or reminder on the satisfied card after some time:* nagging.
- *Slowing the agent's first reply "so it feels thoughtful":* Daily Talk is never slowed (world-and-words).

---

## 6. What NOT to add (the list for Jony, Rauno and Eraser)

1. **No new button anywhere.** The only buttons on this path: `Build` (card 1), `Stop`/`Resume` (run spot, as BM),
   `Finish` (card 2).
2. **No second choice on a card.** No "Add more knowledge", no "Not yet", no "Edit". Typing is the other path.
3. **No second progress style.** No bar, no percent, no spinner, no count in the chat. The run spot and the flies only.
4. **No status in event lines.** A line is a fact with a time. It never says `Paused`, `Building…` or `Stopped`.
5. **No fake work.** Floors may hold a real event; they never create one. The cap is 8 s. Stop is never delayed.
6. **No way back to the creator AI's chat on this screen.** It's hidden, not one click away.
7. **No greeting** from the agent, and no "Your agent is ready" message from anyone.
8. **No celebration** on Built or Finish: no burst, no confetti, no sound, no All lit (BM X2 stands).
9. **No `Create`, `Keep` or `Done`** on this path. `Finish` is the one finish word. `Built` names the files' state.
10. **No centred dividers or date lines** in the chat (ask 8). Event lines are left-aligned with the text.
11. **No replay on reopen.** A reopened chat shows the event lines as they are. No fold, no hand-over, no floors.
12. **No motion under Reduce Motion** beyond FP's on/off switch. Every fold and fade snaps.

---

## 7. Checks someone could test

All checks run on the app opened with Start (and on the prototype), in an offscreen headless browser, never the real
screen. Each one checks what the eye sees.

1. Pressing `Build` folds the card into `Build started · [time]` within 240 ms, and the run spot shows `Stop` in the
   same frame. The card has no button left.
2. With an instant fake server, the time from the click to `Built` is **≥ 6 s and ≤ 10 s**. With a slow fake server,
   it's never longer than the server time + 0.6 s.
3. No fly kindles and no roost shows `written` before its server event (event log vs pixel timeline).
4. Two roosts' `written` appear ≥ 0.8 s apart. Each roost pulses at least once before `written`.
5. `Stop` pressed during a held beat shows `Stopping…` within 100 ms.
6. At `Built`: the same line reads `Agent built · [time]` and its dot is lit with a halo. There's no second line.
7. Hand-over: 0.6 s after `Built`, the header reads the agent's name, no creator message is visible, the event line is
   the first item, the satisfied card follows it, and focus is in the box with `Talk to [Name]`.
8. The agent sends nothing until the user types.
9. After 3 messages, the satisfied card is still the last item above the input.
10. `Finish` → `Agent completed · [time]` → the agent page opens; the Chat tab holds the talk and both lines.
11. Event lines: left-aligned, 12 px, no button, no link, no hover change; contrast ≥ 4.5:1.
12. Reduce Motion: no tweens; every fold and the hand-over swap in one frame; the floors still hold.
13. Reopening after Finish or mid-build plays no fold, no hand-over and no floor.
14. The words `Create`, `Keep`, `Done` and `Replaced below` appear nowhere on this path.

---

## 8. Hand-offs

- **Jony:** put §1's floors and the beat table into the build states, §2 into the built state, §3's fold and line into
  every card state, and §4 into the satisfied and finished states. Decide the tab after Finish (I recommend Profile)
  and the satisfied card's place (I recommend it stays last). Turn §7 into acceptance checks.
- **Eraser:** judge ⚑ E-F1 (the face settling), the changing `Build started` → `Agent built` line, and the no-`Not yet`
  path. Hold §6.
- **Rauno (via Jony):** one display queue in front of the run renderer (the floors), one `fold(card, text)`, one
  hand-over function. Reuse `breathAt`, the FP `done` fly look for the line's dot, and the existing card component.
- **Columbo:** add `Build started`, `Agent built`, `Agent completed`, `Are you satisfied with the agent?`, `Finish` and
  `Talk to [Name]` to the word list. Retire `Replaced below` and `Create` (on this path). I touched only this file.
