# The core features

Steve, 2026-12-01. Phase 4.1 of `update v1.md` in this folder. Shutter builds the
pictures from the visual briefs (4.2).

## Final words on the page (4.5, after Eraser's S1–S11)

The page `presentation/features/index.html` ships these. They replace the drafts below
where they differ.

| # | Title | One-liner |
|---|---|---|
| 1 | One drop. | Drop the folder. Everything finds its place. (S5) |
| 2 | Say what it's for. Press Build. | One question. Then one card you can read and change. (S2) |
| 3 | Their way of thinking. The page it stands on. (S4) | It thinks the way they think, and shows you the page. (S3) |
| 4 | Ines, in one file. **Coming next.** (S1, S11, at title weight) | Who she is, what she knows, what she can do. One file to keep and hand on. (S1) |

- §1's description names the parts in plain words (*who they are, what they know, what they can do*) beside the still (S8).
- §2's description reads "every part and every file" (S6).
- A footnote says Ines Duarte and her material are invented.

## Where they sit

```
Turn a life's work into someone you can ask.
Their books, talks and notes, answering in their own words, with sources you can check. On your Mac.
[ loop video ]

1  One drop.                       ← it starts with one gesture
2  Say what it's for. Press Build. ← creation has a logic you can see
3  Their way of thinking. Their exact words.   ← the wow
4  One agent. One file.  (coming next)         ← where it goes
[ closing surprise ]
```

**Four features, not five.** The user named four points; each one gets a feature,
and nothing else gets in. They're ordered as a story: you drop the material, you say
what it's for, you meet the person, and you can take that person with you.

**Shared rules for all four**
- Demo person: **Ines Duarte**, invented, a negotiation coach (books, workshop talks,
  client notes). Never a real person, face or text.
- On-screen words come from the app (`magic-merlin.md` §6): **Sketcher**, **Build**,
  **Talk**, **Where from**, **Instructions / Knowledge / Skills**, **Good at / Medium /
  Not trained for**, **Export**. Never *born, alive, soul, clone, AI, agent* in a
  one-liner, and never *private* or *offline*.
- Pictures are **staged crops**: one moment, one object, lots of dark space. Rebuilt
  from the app's real CSS tokens and firefly code. No window chrome, no sidebar, no full
  screens, and never a capture of the user's screen.
- Same frame for all four: 16:10, the app's dark floating-glass background, one light
  source, the subject in the center two thirds.

---

## 1. One drop.

**One-liner**
> **Drop the folder. That's the whole setup.**

**Description**
Drag a folder of their books, talks and notes onto Agent Creator. Every file lifts off
as a firefly and flies to where it belongs: who they are, what they know, what they can
do. No forms, no settings, no prompt to write.

**Visual brief for Shutter**
*The instant after the drop.* A plain folder icon, tilted, just released, at the top
left. Out of it pours a stream of about 40 fireflies; the nearest ones carry tiny file
names (`Negotiation Is a Conversation.pdf`, `Lisbon workshop day 2.m4a`,
`client-notes-2019.md`). Halfway across the frame the stream splits into three, each
curving down into one of three softly lit labels: **Instructions**, **Knowledge**,
**Skills**. Motion blur on the fast ones, sharp on the three labels. Nothing else on
the canvas: no window, no buttons. You read "one gesture in, everything sorted" with no
caption.

**Honesty:** real today. Drop on `/new`, files routed to the three parts, fireflies
(FIREFLIES-BUILD, LEFT-SIDE, BROWSER-BYTES).

---

## 2. Say what it's for. Press Build.

**One-liner**
> **Say what it's for. Press Build.**

**Description**
The Sketcher reads what you dropped and asks the one thing a folder can't tell it: who
will ask, and when. Everything it decides lands on a single card you can read and
change, from the name to every file in each part. Press **Build**, and they're ready to
talk.

**Visual brief for Shutter**
*One card, one question, one button.* A single floating-glass card, centered, slightly
lit from above. At the top, the Sketcher's question in the app's chat style:
*"Who will ask Ines, and when?"* Under it, the user's answer: *"Me, before a deal."*
Below, three quiet rows with counts: **Instructions** 12 files · **Knowledge** 31 files
· **Skills** 3 skills. At the bottom the **Build** button, the only bright thing in the frame,
with a faint glow as if a finger is about to press it. Crop tight to the card; the rest
of the app is darkness. The picture should feel like the whole process is *this card*.

**Honesty:** real today. The one-card build flow (ONE-CARD-BUILD, BUILD-MOMENT) and the
Sketcher chat (P2). Use the card's real labels; if a word differs from this brief, the
app wins.

---

## 3. Their way of thinking. Their exact words.

**One-liner**
> **Not their words in a costume. Their way of thinking, with the page to prove it.**

Short form for tight layouts: **Their way of thinking. Their exact words.**

**Description**
Agent Creator reads the whole body of work for how the person thinks: what they
believe, how they decide, the stories they come back to. It writes that down as plain
instructions the agent follows, drawn only from their material, and you can read and
change every line. When an answer stands on their words, **Where from** shows the exact
passage and file; when it's their view without a source, it says so.

**Visual brief for Shutter**
*An answer, opened to its source.* One Talk answer from Ines, in her voice, three short
lines: *"Don't split the difference yet. You don't know what they need. Ask what
happens for them if this deal doesn't close."* Under it, **Where from** is open: a card
showing a passage from `Negotiation Is a Conversation.pdf, p. 112`, with the matching
sentence underlined by a thin drawn line in the firefly gold. A hair-thin thread of
light connects the answer's key sentence to the underlined one. Crop to the answer and
the source card only; no chat list, no input field. The eye goes answer → thread →
page, and the reader thinks "it's really her, and I can check."

**Honesty:** real today, with care on the words.
- Persona: one generation pass from the persona sources writes the name, the persona,
  the instructions and a background context, drawn only from those sources; hand edits
  always win (PERSONA-GENERATION). The deeper method in the repo (`SKILL.md`: parallel
  research, ideas kept only if they pass three tests, a separate quality check) is how
  the reference agents are made, but **the app's Build does not run all of it yet**. So
  the page says *reads for how they think*, not "state-of-the-art" or "triple-verified".
- Knowledge: searchable passages built from the Knowledge files, and Talk retrieves
  them (RAG-KNOWLEDGE, RAG-BUILDER). **Where from** and *own view* are real (P8).
- Skills: the part exists and travels with the agent; the page doesn't promise more
  than "what they can do".
- Never "every answer has a source": persona answers say *own view*.

---

## 4. One agent. One file. *(coming next)*

**One-liner**
> **One agent. One file. Yours to keep, hand on, and open anywhere that reads it.**

Short form: **One agent. One file.**

**Description**
An agent is already a set of plain, readable files on your Mac: who they are, what they
know, what they can do. Next, **Export** packs all of it into a single agent file you
can keep, send to a colleague or bring back with **Import**. We're building it on a
shared agent file standard, so any app that adopts the standard can open it too.

**Visual brief for Shutter**
*The pack, mid-air.* The three glowing parts from feature 1 (**Instructions**,
**Knowledge**, **Skills**) sit tucked behind one small, solid file object like a deck (only
*Knowledge* readable), a single document icon with Ines's face constellation (her
Fireflies DNA) as its emblem. A short trail of fireflies slips in at the folded corner. The file floats alone in the center,
with a soft shadow. No app logos, no arrows to other apps, no "works with" row: we
don't show what isn't true yet. A small, plain label under it in the app's type:
**Coming next**.

**Honesty:** planned (P6). Today Export and Import are clickable mocks that export
nothing; the real file waits for P6 and an ethics decision (FULL-UX, "For Uncle Bob").
So:
- The page labels this feature **Coming next**, in the same weight as the title.
- Say *built on a shared agent file standard* and *any app that adopts the standard*.
  Never "works in every app", "works with Claude / ChatGPT / …", or a logo wall.
- If the page ships before P6 is real, the visual stays the pack moment, never a
  screen of the Export sheet presented as working.

---

## The closing surprise (for 4.4)

After feature 4 the page goes dark and quiet, and Ines speaks first, the app's real
**First words** moment: one line in her voice, addressed to the reader, e.g. *"You've
got a deal on Thursday. Tell me what they want."* Then the loop video's end card:
**Drop in a life's work. Talk to it.** It's the delight of being asked a question
by the person you just watched being made, and it lands the headline without saying it
again.

## Checks done on this draft (4.1)

- [x] Four features, each with a one-liner, a 2–3 sentence description and a visual
      brief (one cropped, staged picture; never a full-app screenshot).
- [x] Each one-liner reads on its own and serves *Turn a life's work into someone you
      can ask.*
- [x] Every claim traced to a shipped update, or marked planned (feature 4).
- [x] No *born, alive, soul, clone, private, offline*; no "every answer"; no
      "state-of-the-art" claim the app can't show.
- [x] App labels as in `magic-merlin.md` §6 and the one-card build.
