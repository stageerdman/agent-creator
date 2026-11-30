# Profile and DNA: the layer magic (Merlin)

> **Superseded where it differs by `design/profile-dna-switch.md`.** Dropped: the Use switch (it became Remove + Undo),
> ★4 Swap (it became Add… + Remove), the timed 300 ms dim (it is a 40 % state now), and the `dim ones are simply not used ·
> they stay on this Mac` line. Merlin's text below stays as his record; build from the final doc.

Merlin, 30 Nov 2026. Built on `Reports/profile-dna-switch-behaviours.md` (Columbo) and
`design/agent-page.md`. For Jony (`design/profile-dna-switch.md`, Phase 3), then Eraser,
then Rauno.

## Summary

There are five moments. Each one gets at most one bit of magic, each one is under
1.2 s, and none of them hides or holds up a control. Almost all of it reuses two things
the agent page already has: the firefly flash on a word (`.lit` / `lightOnce`, 1020 ms)
and the face (`createDna`).

| # | Moment | The one bit of magic | Length |
|---|---|---|---|
| 1 | Profile → DNA | The four DNA parts rise into place one under the other, top layer first | ≤ 380 ms, first flip per visit only |
| 2 | A part of the instructions → its files | Those files light up in **Made from** | 1020 ms |
| 3 | Turn a RAG file off / on | Off: its light goes dim. On: it lights up again | 300 ms / 1020 ms |
| 3b | Remove, then Undo | Remove: **no magic**. Undo: the row comes back lit | 1020 ms on Undo |
| 4 | Swap a file | The new name lights up in the same row | 1020 ms |
| 5 | Move a chip between levels | The chip glides to its new row and carries a "yours" mark | 240 ms |

No sound anywhere. The DNA is where people go after something went wrong, so it stays
quiet.

---

## 1. The person and the true job

They come to the DNA in one of two moods (Columbo B3, B8):
- **Uneasy, after an odd answer.** "Where did it get that?" They want the cause found
  and fixed, then to go back to Talk. Speed matters more than anything else.
- **Curious, on a quiet evening.** "What is she really made of?" They want to see that
  their own material is in there. That builds trust.

What the DNA really does for them is this: **it shows that the likeness has an
inside, and that every part of that inside traces back to something of theirs.** The
Profile is the portrait. The DNA is what's under the paint.

## 2. Things in the world that do the same job

| # | Source | What maps | Verdict |
|---|---|---|---|
| 1 | **A conservator's X-ray of a portrait** (pentimento: the earlier sketch and changes show under the finished face) | portrait → the layers under it; each layer has a cause | **Kept as the frame.** Our world is the portrait studio. Profile = the finished portrait, DNA = looking underneath. It needs no explaining. |
| 2 | **Fireflies answering each other** (a male flashes, and only the females of his kind answer back) | a part of the instructions "calls", and only its own files answer with a light | **Kept** for moment 2. It's the same firefly flash the app already uses, and a call that gets an answer *is* a link. |
| 3 | **A lamp in a window going down, not out** | a file that is off is still there, just not lit | **Kept** for moment 3. Dim ≠ gone. That is exactly what "off, still on your Mac" means (W1, B4). |
| 4 | **The back of an embroidery** (every thread you can't see from the front) | DNA = the back side | Dropped. Lovely, but it means flipping the whole page over, which is heavy and hides the controls for a moment. |
| 5 | **Anatomy flap pages** in old encyclopedias (lift skin, then muscle, then bone) | layers peel back in order | **Folded into #1** as the motion: the four parts appear in their depth order, top first. |
| 6 | **Swapping a bulb in its socket** | same place, fresh light | **Kept** for moment 4. A swap keeps the row's place and only the light is new. |
| 7 | **A name card moved on a seating plan** | a chip moves between levels | Dropped as a picture (it's office, not studio), but the honesty is kept: the move is the user's say, marked "yours". |
| 8 | **Stage curtain / backstage** | front of house vs. behind | Dropped. It's the stock "behind the scenes" idea, and it suggests a show, not a likeness. |

## 3. The world, in one language

- **Profile:** the finished portrait. What people see.
- **DNA:** looking under the paint, layer by layer: Instructions (the drawing), Made
  from (the sitters' material), RAG files (what's to hand), Quality (the conservator's
  note, which gets **no magic**: world rule "no magic on scores").
- **A file's light:** each file in the DNA is one of the fireflies in the face. Lit =
  used. Dim = there, but not used. Gone = taken out of the agent (the file on disk is
  never touched).
- **A call and an answer:** a part of the instructions calls, and its files answer with
  one flash. Silence means no link is known. It is said in words, and never guessed.
- **Yours:** anything the witness set by hand. It's the same "yours" mark the Sketch
  already uses. Hand edits win.
- **Coming back:** nothing replays. The page opens at rest.

## 4. The moments

### ★1 Profile → DNA: looking underneath

**Behaviours:** B3, B8. **Journey:** UJ4 · 1 (opens the agent's insight).
**Control:** the **DNA** tab in the **Profile | DNA** switch (it already exists).
**Trigger:** the first time in a page visit that the DNA tab is chosen (click, or arrow
key).
**What moves:** the Profile pane goes away at once (it's hidden, as today). The four
DNA parts are in the DOM at full layout from the first frame, and each one rises
**6 px** and fades from 0 to 1 opacity, top to bottom:

```
Instructions   0 ms   ───────▶ 200 ms
Made from        60 ms ───────▶ 260 ms
RAG files          120 ms ───────▶ 320 ms
Quality              180 ms ───────▶ 380 ms
```

(ease-out, `transform` + `opacity` only.)
**How long:** 380 ms in total. From the second flip in the same visit, it's instant.
**What it means:** "you are going underneath, and this is the order of the layers,
from the drawing down to the material." People read the order without being told.
**What the user feels:** a small "oh, there's an inside". On the 100th flip they feel
nothing, because it no longer plays.
**Rules:**
- Everything is clickable and focusable from frame 1. The motion is only paint
  (`pointer-events` and tab order are never changed). A click at 50 ms lands.
- Back to Profile: instant, no magic. (No button "only plays an animation", X10.)
- Reduced motion: instant, as today.
- The face does **not** flash here. That would be a second magic.

**Weight:** tiny. One CSS class on `#dna` plus four `animation-delay`s. **Builds:**
Rauno (`agent-page.html` CSS, `pick()` in `agent-page.js` sets the class once).

### ★2 A part of the instructions lights its files

**Behaviours:** B8, B3. **Journey:** UJ4 · 1 (what it learned from) and UJ5 · 3 (checks a source).
**Control:** each part of the instructions (one paragraph, list item or heading block)
can be hovered or focused. Plain name in the help text and `aria-describedby`: "Show
the files this came from". There is no button. The part itself is the control
(`tabindex=0`).
**Trigger:** pointer hover held for 150 ms (so the light doesn't flicker when you just
pass over it), keyboard focus, or a tap.
**What moves:** the file rows in **Made from** that this part was made from get the
firefly flash on their name (`lightOnce`, the existing `.lit`, 1020 ms). Nothing else
moves. No line is drawn and nothing scrolls.
Under the part, a quiet line names them in words, so the link never relies on light
alone: `From tax-notes.md, letters/2024.md`. If they're below the fold the words are
enough, and the page never scrolls by itself.
**A part with no known file:** no light. One plain line: `Written by you` (from
`handLines`) / `Written in chat` / `No file known`. **Never a guessed link**
(Columbo insight 5).
**How long:** 1020 ms. The same part won't light again within 700 ms (the same rule as
`notice()`).
**What it means:** "this sentence came from *your* letters." The call and the answer.
**What the user feels:** wonder ("it really took that from me"), and then trust.
**Reduced motion:** no flash. The file names go bold for as long as the part is
hovered or focused, and the "From …" line shows as usual.
**Weight:** light, but it needs **data**: which files fed which part (Columbo, open
question 7, Uncle Bob). Until that data exists, every part says `No file known` or
`Written by you`, and nothing lights. That is still honest.
**Builds:** Rauno (page), Uncle Bob (part → files data).

### ★3 Turn a RAG file off or on

**Behaviours:** B4, B3. **Journey:** UJ8 · 5 (removes a source and trusts it's gone).
**Control:** a small switch at the end of each RAG file row, labelled **Use** (its
accessible name is "Use [file name]"). On = used. Off = not used, still listed, still
on this Mac.
**Trigger:** the switch is flipped, and the server has confirmed the change.
**What moves:**
- **Off:** the row's name and its small dot dim from full to about 40 % over 300 ms
  (ease-in): a lamp turned down, not out. Under the list, the existing microcopy shows
  once: `dim ones are simply not used · they stay on this Mac`.
- **On:** the row comes back to full, and its name gets the firefly flash (`.lit`,
  1020 ms): the light is back.

**How long:** 300 ms for off, 1020 ms for on.
**What it means:** off = "it's resting, not gone". On = "it's back in use".
**What the user feels:** relief without alarm. Nothing looks deleted.
**Rules:**
- The switch shows its new position at once (optimistic). The dimming waits for the
  server's OK, so the row never looks off while the next answer could still use it
  (W1). If the server fails, the switch goes back with a plain line and no motion
  ("Couldn't change it. Try again.": no magic on errors).
- The row never moves and never changes height, so a run of clicks down the list is
  never thrown off.
- Reduced motion: the dimming happens at once and there's no flash.

**Weight:** tiny (CSS opacity transition, `lightOnce`). **Builds:** Rauno. The real off
state needs a server change if Jony keeps it (Columbo, open question 1).

### ★3b Remove a RAG file, then Undo

**Behaviours:** B4, B7. **Journey:** UJ8 · 5.
**Controls:** **Remove** on the row (an existing word), then **Undo** (an existing word)
in the line that takes the row's place.
**Remove — no magic** (world rule: "no magic on deletion"). The row is swapped at once
for one line in the same spot and at the same height:
`bank-statement-march.pdf taken out of Knowledge · still on this Mac · Undo`.
While the server works, the existing word `Taking out…` shows.
**Undo — the trigger is Undo.** The row comes back in its old place, exactly as it
was, and its name gets one firefly flash (`.lit`, 1020 ms). It's the light coming back
to its own spot.
**How long:** Remove is instant. The Undo line stays until the page is left, or until
another file is removed (then it applies to the newest one only). Undo's light is
1020 ms.
**What it means:** taking out is plain and safe. Bringing back is a small welcome.
**What the user feels:** in control. "I can't break this."
**Reduced motion:** the row comes back with no flash.
**Weight:** tiny. **Builds:** Rauno. Server: `DELETE …/knowledge/sources?path=`, and
Undo = `POST …/sections/knowledge/files`.

> If Jony folds off and Remove into one control (Columbo, open question 1), keep ★3's
> **dim** for the folded control and ★3b's Undo. Never both lights on one row.

### ★4 Swap a file

**Behaviours:** B9, W5. **Journey:** UJ8 · 1 (adds newer material to an existing agent).
**Control:** **Swap…** on the row. It opens the folder picker. (This is a new word, so
Jony adds it to the word list. "Replace" is taken by `Replace [Name]`.)
**Trigger:** the server confirms the swap (`POST …/knowledge/sources/swap`) and the new
file gave text.
**What moves:** the row keeps its place. The name changes to the new file's name, and
that name gets one firefly flash (`.lit`, 1020 ms). The dot takes the new file's colour
(`topicColor`) at once. One line follows: `Swapped for prices-2026.pdf · Undo`.
**The new file gave no text (W5):** no light at all. The old file stays in. The plain
line reads: `prices-2026.pdf gave no text, so prices-2025.pdf is still in use`.
No magic on errors.
**How long:** 1020 ms.
**What it means:** same place in the likeness, fresh light. The bulb in the socket.
**What the user feels:** "updated", with no doubt about which file is in use now.
**Reduced motion:** the name changes, with no flash.
**Weight:** tiny. **Builds:** Rauno.

### ★5 Move a chip between levels (on the Profile)

**Behaviours:** B6, W2. **Journey:** UJ4 · 4 (sees a gap in the map and judges it).
**Control:** tap a chip in **Good at · Medium · Not trained for**. A small menu opens
on the chip with the three level names, and the chip's current level is ticked. Pick
one. (This beats tap-to-cycle, which people guess wrong, B6.) Keys: Enter opens the
menu, the arrow keys choose.
**Trigger:** a different level is picked.
**What moves:** the chip moves in the DOM to the end of its new row, then glides there
from where it was (FLIP, `transform` only, 240 ms ease-out). Once it's there, it
carries the quiet **yours** mark (the same mark the Sketch uses). That is a state, not
an effect.
Picking the map's own level again takes the "yours" away. That is the way back, and
it needs no extra button.
**How long:** 240 ms.
**What it means:** "you are the judge of the likeness, and it remembers you said so."
"Yours" also answers W2: after a rebuild of the map, a moved chip still says yours.
**What the user feels:** a quick, firm "that's better".
**Rules:**
- The chip is clickable again mid-glide. A second move starts from wherever it is.
- No flash, and no colour. The Profile rows stay plain (`agent-page.md`), and the
  glide is the only motion there.
- The help text under the menu says plainly: `Changes this page only, not what [Name]
  can do` (Columbo, open question 5).
- Reduced motion: the chip appears in its new row at once, with "yours".

**Weight:** light (a FLIP of one element, localStorage per agent). **Builds:** Rauno.

---

## 5. Everything else stays still

- Flipping back to Profile, opening the page, coming back to it: nothing plays.
- **Quality** (likeness, scores): never any magic.
- Renaming, the description and the instructions edit: these save in place and show a
  quiet "saved" sign, which is Jony's to design. No magic. A rename redraws the face
  **at rest** (a new `createDna`, all lit, no gathering), the same as on `/new`.
- Talk on the agent page is never slowed.

## 6. The 17 small ideas I considered, and the cut

| # | Idea | Kept? | Why |
|---|---|---|---|
| 1 | DNA parts rise in depth order on the first flip | **Kept (★1)** | It means "layers", plays once per visit, and blocks nothing |
| 2 | Part → its files flash in Made from | **Kept (★2)** | The call and the answer. A real link, the existing `.lit` |
| 3 | "From …" line under a part | **Kept** (words, not magic) | The link never relies on light alone |
| 4 | Off = the lamp turned down | **Kept (★3)** | Dim ≠ deleted. Answers the "did I delete it?" fear |
| 5 | Undo = the light comes back to its spot | **Kept (★3b)** | Restoring is welcome. Removing stays plain |
| 6 | Swap = the new name lights in the same row | **Kept (★4)** | Same place, fresh light |
| 7 | Chip glides and becomes "yours" | **Kept (★5)** | The witness's say, remembered |
| 8 | The face's dots for those files flash too, when a part is hovered | Cut | It would be a second magic, and the face is often scrolled off-screen. Tempting, so it's kept as the first idea to try if ★2 feels thin |
| 9 | The face goes into X-ray (dots tinted by file) on the DNA tab | Cut | Heavy (a new draw mode), and it plays on every flip |
| 10 | The Profile pane peels away like a page corner | Cut | It delays the DNA and hides the tabs for a moment |
| 11 | Removed file's firefly flies out of the face | Cut | World rule: no magic on deletion. It also makes Remove feel like a loss |
| 12 | A soft "click" sound on the Use switch | Cut | The DNA is a fix-place after a bad answer, so it stays quiet |
| 13 | Dim rows slowly breathe | Cut | It reads as "still working" and nags on the 100th visit |
| 14 | A line drawn from the part to its files | Cut | It crosses other content, breaks on narrow windows, and is heavy |
| 15 | Auto-scroll to the lit files | Cut | It steals the user's place (Columbo B3 friction) |
| 16 | A Quality score that counts up | Cut | World rule: no magic on scores |
| 17 | A "Used" file in Talk links and flashes its DNA row | Not mine | Worth weighing for the Talk → DNA loop (Columbo B3). If Jony adds the link, the row's arrival uses the same `.lit` once |

## 7. Backup worlds (one line each)

- **The back of the embroidery:** DNA is the reverse side, and each thread is a file.
  It's rich, but flipping the page over hides controls. Use it only if ★1 feels too
  plain.
- **The herbarium sheet:** each file is a pressed specimen with its label, and dim =
  in the drawer. It's calm and archival, but it leaves the firefly world, so it's not
  recommended.

## 8. Words this adds (for the word list, §6 of `updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md`)

- New labels: **Use** (the switch on a RAG file row), **Swap…**.
- New microcopy: `From [files]` · `Written by you` · `Written in chat` · `No file known` ·
  `[file] taken out of Knowledge · still on this Mac · Undo` · `Swapped for [file] · Undo` ·
  `[new] gave no text, so [old] is still in use` · `they stay on this Mac` (after `dim
  ones are simply not used`) · `Changes this page only, not what [Name] can do`.
- Reused as they are: `Remove` · `Undo` · `Taking out…` · `dim ones are simply not
  used` · the `yours` mark · `Good at` / `Medium` / `Not trained for`.

## 9. Handover

**Jony** (`design/profile-dna-switch.md`, Phase 3): place each moment on its screen
and state. Decide off vs. Remove (if it's one control, see the note under ★3b). Add
**Use** and **Swap…** to the word list. You don't need to specify the motion further
than this doc does.

**Rauno** (build): everything is `transform`/`opacity` CSS plus the existing
`lightOnce`. No new canvas work. Each moment honours `prefers-reduced-motion`, as
listed.

**Uncle Bob:** the data for which files fed each part of the instructions, saved when
the Sketcher writes the part. Without it, ★2 shows words only.

**Checks to prove (they look at what the eye sees, per the design rules):**
1. On the first DNA flip, a click on a RAG row's switch at 50 ms works. On the second
   flip there is no animation (computed `animation-name: none`).
2. Hovering a part with two linked files: exactly those two names are visibly bright
   (pixels) within 200 ms, and no other row is.
3. A part with no link: nothing is bright, and the line reads `No file known` or
   `Written by you`.
4. Use → off: the row's opacity is ≈ 0.4 only after the server answers OK, and the
   row's height and position don't change.
5. Remove → Undo: the row is back at the same index with the same name, and it is lit
   once.
6. Swap to a file with no text: nothing lit, the old name stays, and the plain line
   shows.
7. Chip move: the chip ends up in the new row with "yours", and is still there after a
   reload and after the map is rebuilt.
8. Reduced motion: none of the five moments animates, and every state still shows.
