# Eraser sign-off: the four feature stills (2026-12-01)

Checked: the four scenes and stills in `presentation/features/` (after Jony's pass, `review/jony.md`)
against `review/columbo.md` and `review/merlin.md`. I opened every PNG at 2880×1800.
Read with: `updates/2026-12-01 PRESENTATION - OPEN/features.md` (not changed).

**Reader's steps per slide** (the count I judged by): 1 look at the picture → 2 find the one bright
point → 3 read the one-liner. The target is 3 steps and one focal point per slide, with no second
thing to read or decode.

## 1. Pass or fail per feature

| # | Still | Verdict | Steps | Reasons |
|---|---|---|---|---|
| 1 | `feature_01_one-drop_2x` | **Signed off** | 3 | The folder is named *Ines Duarte* (C1.2). The fork is dimmed (C1.4). The wow from Merlin 1 landed: three still roosts sized 7 / 12 / 3, with Knowledge the fullest and matching slide 2. The three file tags are kept on purpose because they turn dots into files. Kept: the labels stay the app's words (C1.1). The bridge to plain words is Steve's job (S8). Nothing is doubled inside the frame. |
| 2 | `feature_02_say-what-its-for_2x` | **Signed off** | 3 | The second question and the word *agent* are gone (C2.1, C2.2, W7). It has one question, one answer, three quiet rows and one lit **Build**. The Skills count now says *3 skills* (C2.4). It's true to the app: only your click starts a build. The name on the card (C2.5 / W6) is solved in words, not in the picture (S6). |
| 3 | `feature_03_their-exact-words_2x` | **Signed off** | 3 | The chips are gone (C3.3). A quiet question was added in the app's `.you` style with no gold (C3.2, Merlin 3). The gold thread and underline are the only bright line, and the thread stays inside the card (C3.4). The "parrot" risk (C3.1) comes from the words, not the picture, so it goes to Steve (S3, S4). |
| 4 | `feature_04_one-file_2x` | **Signed off** (after my two removals below) | 3 | The cards are smaller, dimmer and tucked behind the file (C4.2, C4.3). The scattered fireflies are gone (C4.4). There's no invented file extension (Merlin 4). Before my cut the slide failed the one-focal-point check: the far end of the trail was the largest, brightest dot in the frame and pulled the eye away from the file, and the tucked cards showed cut-off words "In…" and "S…". Both are fixed, and the DNA is now the brightest thing. **Coming next** stays in the still, because the picture can travel without the page. That isn't doubling, it's honesty. |

**Across the set:** *Instructions · Knowledge · Skills* is now the big moment on 1, plain rows on 2 and a single
word on 4 (only *Knowledge* is readable there). The repeat Columbo flagged is down to a calm echo. Ines's
constellation (3, 4) and *Negotiation Is a Conversation.pdf* (1, 3) repeat on purpose. Keep them.

**Watch out (page, not picture):** **Coming next** must sit at title weight next to feature 4 on the page
(C4.5, features.md §4). If the page drops it, feature 4 is no longer signed off.

## 2. What I removed

All in `4-one-file.html`, then re-rendered with `render.mjs 4` under the same names (`feature_04_one-file_2x.png/.webp`):

1. **The words on the two tucked cards.** *Instructions* and *Skills* now show only their icon. Their labels were cut
   off by the file ("In…", "S…"), which read as a rendering bug. It also removes the third full repeat of the labels.
   *Knowledge*, the card still half in view, keeps its word.
2. **The two farthest dots of the firefly trail.** They were the biggest and brightest dots in the frame, far
   from the file. Five dots remain, in Merlin's range of 5–8, shrinking and dimming into the folded corner.
3. **Unused `.file .ext` CSS.** It was a leftover of the extension line that was never shown.

Slides 1–3: nothing removed. Nothing in them competes with the wow moment.

No file names or flow changed, so `README.md` needs no update.

## 3. Wording notes for Steve (`updates/2026-12-01 PRESENTATION - OPEN/features.md`)

These don't block the stills. They block the *page*: these lines don't yet match the pictures.

| # | Line | Current text | Direction |
|---|---|---|---|
| S1 | §4 title, its one-liner and the "Where they sit" map | **"One agent. One file. Yours to keep, hand on, and open anywhere that reads it."** / title **"One agent. One file."** | It uses *agent*, which your own shared rules ban. "Open anywhere that reads it" is vague and leans toward a promise for something not built yet. Name the person, not the category (along the lines of *"Ines, in one file"*), and keep *keep* and *hand on*. Drop "anywhere". The still already shows her name on the file. |
| S2 | §2 one-liner | **"Say what it's for. Press Build."** (word for word the title) | The slide says the same thing twice. Keep the title and make the one-liner about *control*: one question, then a card you can read and change. |
| S3 | §3 long one-liner | **"Not their words in a costume. Their way of thinking, with the page to prove it."** | It opens with a negative and a puzzling image. The still shows an exact quote, which looks like "their words", the thing the line rejects. Lead with the positive: thinks like them, shows you the page. |
| S4 | §3 title and short form | **"Their way of thinking. Their exact words."** | *Exact words* reads as "everything it says is a quote", which is untrue for *own view* answers (your own honesty note). Make "exact" apply to the *source*: something like *the page it stands on*. Also, the short form equals the title (the same double as S2). |
| S5 | §1 one-liner | **"Drop the folder. That's the whole setup."** | Slide 2 then shows a question and a Build press, so "whole setup" is contradicted one slide later. Either soften it ("most of the setup") or keep it and frame slide 2 as *steering*, not setup (S2 can do that). |
| S6 | §2 description | "…a single card you can read and change, **from the name to every file in each part**." | The still shows no name and was kept that way (Merlin: nothing added). Drop "from the name" or say "every part and every file". |
| S7 | §2 visual brief | "**Skills** 3" | The still and the app say *3 skills*. Align the brief so a future re-shoot doesn't bring the mismatch back. |
| S8 | §1 description, used next to the still | "who they are, what they know, what they can do" | The best plain words on the page. Put them right beside slide 1 as the bridge for *Instructions / Knowledge / Skills*, which the picture keeps in app words. |
| S9 | §3 visual brief, "Optional small detail…" paragraph | "**Good at · Medium · Not trained for** as quiet chips, one lit." | The chips were cut because they slowed the read. Remove the paragraph so they don't come back in a later pass. |
| S10 | §4 visual brief | "fold together like cards… Fireflies settle into it and go quiet." | The still now shows the cards already tucked behind the file and a short trail slipping into the corner. Update the brief to match the picture. |
| S11 | §4 honesty | "The page labels this feature **Coming next**, in the same weight as the title." | Keep this exactly. It's the one thing that keeps slide 4 signed off. |

## Verdict

**Signed off: features 1, 2, 3 and 4 (stills and scenes).**
Open for the page (Steve): S1–S6 before the words ship, S7, S9 and S10 as brief housekeeping, and **Coming next** at title weight.

— Eraser
