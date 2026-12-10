# P7 · The agent's icon: how people will meet it, look for it and react to it

Columbo (UX Detective), 2026-12-10. For **Merlin** (`Reports/agent-icon-magic.md`), **Jony**
(`Reports/agent-icon-spec.md`) and **Eraser** (`Reports/agent-icon-signoff.md`). Roadmap:
`Reports/agent-icon-roadmap.md`.

Behaviours are **I1…**, watch-outs **W-A…**, open questions **Q-A…** (new letters for this report).

---

## Summary

The job people hire the icon for is small and constant: **"let me find *my* agent in one glance, and feel that
it's really *them*."** People look at an icon dozens of times a day (home list, left side, chat header), but they
only *study* it once: the moment it is born. So the icon has two very different lives:

1. **Recognition, every day.** Here the icon must be stable, distinct and quiet. Every change after people know
   it costs them a second of "wait, which one is this?". Stability matters more than beauty.
2. **First sight, once per agent.** Here the icon carries meaning: "this is made from *his* material". If it
   appears from the build's own fireflies, it feels earned and personal. If it just pops in, it reads as a
   random logo, and people will ask to change it.

What I found:

- **People recognise by shape and colour, not by detail.** At list size (about 28–40 px) nobody counts dots.
  They remember "the blue, spread-out one" and "the small green one". Two agents with the same rough shape and
  colour will be mixed up (W-A).
- **The icon today changes for reasons people don't expect.** Its shape comes from the name, so a rename
  reshapes it, and learned files add dots. Growth is fine and even welcome ("it learned"); a reshape is not.
- **Clone-makers think in faces.** Many agents are clones of real people. A good share of them will want the
  person's photo, not an abstract mark. The icon must be a proud default, not a placeholder they must replace.
- **"AI made it" invites "make it again".** If people feel the icon was *chosen* by AI, a share will want to
  re-roll it. If they feel it was *grown from the material*, far fewer will. The framing does half the work.

## Scope

**In (P7 MVP):** the icon's first sight during creation; the icon in the home list, left side and chat header;
telling agents apart; the icon staying the same after rename, restart and new files; wanting to change it;
agents with and without a photo (as a rule for later, since upload is P11); light and dark; Reduce Motion.

**Out (and why):**
- The constellation (large zoom, DNA tab and Identity panel): P11 steps 2–3. I only note where the icon must
  match it.
- Photo upload, crop and storage: P11 step 1. I study how people *feel* about photo vs. icon, not the upload.
- AI-painted images (Image Playground): P11 step 5, later.
- Look, motion and words: Merlin and Jony.
- Mac Dock icon, notifications, iPhone: the agent has no Dock presence today.

**How this was checked.** I read the soul/DNA research, the build-moment and creation-screen behaviour reports,
the team rules, and the code: `fireflies-dna.js` (`makeLook(name)` sets the shape from the name; dots from
learned files), `look.mjs` (`look.seed` is stored), `icon-mock.js` (sittings are not kept), `agent-page.html`
and `left-side.js` (where the icon shows). I compared with how people treat generated avatars today: GitHub
identicons and Gravatar defaults (people keep them, recognise by colour, rarely study them), Slack and Discord
default avatars (most replace them with a photo when the account is "a person"), ChatGPT custom GPT images
(people re-roll DALL·E icons several times), Apple Memoji and Contacts initials (colour + letter is enough at
small size). No person tests, no screen capture. Guesses are marked *(assumption)*.

## Who uses it

- **The clone-maker** (core): builds an agent of a real teacher or author. Thinks "him", not "it".
- **The collector**: 5–20 agents, switches between them all day.
- **The single-agent user**: one agent, talks to it daily. The icon is a companion's face.
- **The doubter**: wants proof that the agent is made from their material.
- **The Reduce Motion user.**

## Behaviour table

Scores 1–10. Frequency counts how often it happens in normal use of the app. When unsure, I chose the lower score.
Sorted by likelihood + frequency.

| # | Behaviour | Likelihood | Frequency | Reason |
|---|---|---:|---:|---|
| **I1** | **Find my agent in the home list by its icon** | 10 | 9 | Every visit starts here. With 3+ agents, the eye goes to the icon before the name |
| **I2** | **Glance at the chat header: "am I talking to the right one?"** | 9 | 9 | Every talk. More so for the collector, who has two agents on similar subjects |
| **I3** | **Pick an agent in the left side by its icon** | 8 | 8 | The left side is the quick switch. Small size, so shape and colour do all the work |
| **I4** | **First sight while the agent is built: "that's him"** | 10 | 6 | Once per agent, but everyone sees it, and it sets how they feel about the icon forever. For the collector it's weekly |
| **I5** | **Tell two agents apart (compare)** | 8 | 7 | From the 3rd agent on. Agents on the same subject share topic colours, so they risk looking alike |
| **I6** | **Live with no photo: the icon *is* the face** | 9 | 6 | Most agents will never get a photo *(assumption)*. Every spot shows the icon instead |
| **I7** | **Notice the icon has changed** | 6 | 5 | After new files are learned (dots grow), or after a rename (today: new shape). Not daily, but it jars when it's the shape |
| **I8** | **Want to change the icon ("make it again")** | 6 | 3 | Mostly right after first sight, when the colour feels wrong for the person. Rare later |
| **I9** | **Want a photo of the real person instead** | 7 | 2 | Clone-makers, once per agent. Upload comes in P11 |
| **I10** | **Hover the icon to see it come alive** | 6 | 5 | The existing `notice()` flash. Playful people do it often; it must never get in the way |
| **I11** | **Ask "what does my icon mean?"** | 5 | 2 | The doubter and the curious, once. "Why is he blue?" |
| **I12** | **See an agent with no learned files yet: one dim dot** | 6 | 3 | Between Create and the first learned file. Reads as "empty" or "broken" |
| **I13** | **Use it with Reduce Motion on** | 3 | 9 | Few people, but every glance |
| **I14** | **Share or export the agent with its icon** | 4 | 2 | Export exists; people expect the icon to travel with the agent |

## Deep dives

Both scores 7 or more: I1, I2, I3, I5. I add I4 and I6 (the brief names them, and they decide whether the icon is
loved or replaced), and I7 (it decides trust in the icon).

### I1. Find my agent in the home list (10 / 9)

- **The moment:** morning, MacBook, app just opened. Coffee in hand. They had a thought on the way in: "ask the
  sales coach about that pitch".
- **The trigger:** a question that belongs to one agent.
- **Thoughts:** "Where's the coach… the blue one, there." Names are read only when the icon fails.
- **Emotions:** before: a bit of purpose. During: nothing at all if it works (that's the goal). After: a tiny
  pleasure of "there you are".
- **Expectations:** the icon is in the same place and looks exactly like yesterday. Under half a second to find
  it among 5–10 rows. Still or nearly still at this size.
- **Success:** they click without reading.
- **Friction and fears:** two rows with the same rough look; every row blinking at once (a busy list is hard to
  scan); an icon that changed overnight; light mode making pale dots vanish.
- **Product insight:** at list size the icon's job is **distinctness and stability**, not detail. The features
  that carry recognition are overall shape and dominant colour; those must come from data that doesn't drift.

### I2. Glance at the chat header (9 / 9)

- **The moment:** mid-conversation, or the second after switching agents. Eyes go up for a split second.
- **The trigger:** "did I switch?" or an answer that sounds off ("is this the coach or the writer?").
- **Thoughts:** "Yes, the coach." Or: "Wait, wrong one."
- **Emotions:** a flicker of doubt, then reassurance. If the header has no clear face: a small, repeated unease.
- **Expectations:** the same icon as in the list, the moment the chat opens. Nothing moves before the agent's
  first words (team rule: Daily Talk is never slowed).
- **Success:** "same face as in the list" with no thought at all.
- **Friction and fears:** a header icon that's drawn differently from the list (another size rule, another
  colour); a birth animation that replays here; the icon pulsing while the agent "thinks" (it reads as a score
  or a status).
- **Product insight:** one drawing, many sizes. The header is a *still* place. Any "thinking" sign belongs to the
  chat, never to the face.

### I3. Pick an agent in the left side (8 / 8)

- **The moment:** working in one agent, switching to another without going home.
- **The trigger:** "let me ask the other one".
- **Thoughts:** "Second one down… no, the green one."
- **Emotions:** impatience if it takes more than a glance.
- **Expectations:** the smallest size (around 24–28 px *(assumption)*), still readable as "that one".
- **Success:** one click, right agent.
- **Friction and fears:** at the smallest size, every agent with few files is one or two dots and they all look the
  same (W-A); a hover flash on every row as the mouse passes over the list (motion noise).
- **Product insight:** the smallest size sets the bar. If two agents are distinct at 24 px they are distinct
  everywhere. Jony should design from the smallest size up.

### I4. First sight while the agent is built: "that's him" (10 / 6)

- **The moment:** the end of the build on `/new` (`Reports/build-moment-behaviours.md` B11): chat and Create just
  came back to life. They've watched files fly into categories for minutes.
- **The trigger:** the build finishing. They're looking at the screen anyway.
- **Thoughts:** "Oh, it has a face now." · "Is that made from his talks?" · "Why that colour?" · "Do I like it?"
- **Emotions:** before: tired from waiting, curious. During: a short lift, if the icon visibly grows out of the
  same fireflies they watched. After: ownership ("that's mine") or doubt ("random logo, can I change it?").
- **Expectations:** it appears at the real finish, not before (an icon before the build is done would be a lie
  about the agent). It takes a moment, not a show (a few seconds at most). It is clearly *the same thing* they'll
  see in the list afterwards.
- **Success:** "It's built, and it already looks like itself."
- **Friction and fears:** the icon appears long before the finish and then changes (they bond with the wrong one);
  a big celebration that hides that two files failed (no magic on errors); the moment replays every time they open
  the agent; it blocks Create or the chat while it plays.
- **Product insight:** first sight is the one chance to say "made from your material". Born from the build's own
  fireflies, at the real finish, once, without blocking anything. After that, it never performs again.

### I5. Tell two agents apart (8 / 7)

- **The moment:** a collector with "Sales coach" and "Sales coach (calls only)", or two agents built from the same
  course.
- **The trigger:** they pick one in the list or left side.
- **Thoughts:** "Which is which?" · "They look like twins."
- **Emotions:** irritation, then distrust of the icons ("I'll just read the names").
- **Expectations:** different agents look different, even when their material overlaps. People accept that
  related agents look *related* (same colour family), but not identical.
- **Success:** they can point at each and say which it is, without names.
- **Friction and fears:** today, colour comes from top folder names in order of first appearance, so two agents
  from the same course get the same colours; agents with one small file are one dot each.
- **Product insight:** the icon needs at least one property that comes from something unique per agent (its kept
  seed) and is visible at the smallest size. Data shows what it's made of; the seed makes sure no two are twins.

### I6. Live with no photo: the icon is the face (9 / 6)

- **The moment:** every day, for most agents *(assumption: most people never upload a photo, as with default
  avatars in work tools where many keep them)*.
- **The trigger:** none; it's just there.
- **Thoughts:** for "a thing" agents (a style guide, a product's docs): "good, it doesn't pretend to be a person".
  For clones: "it's fine… but it's not *him*".
- **Emotions:** quiet acceptance, or a nagging gap for clone-makers.
- **Expectations:** the icon looks finished, not like a "no picture" placeholder (no grey silhouette, no initials
  in a circle).
- **Success:** nobody feels they *have* to add a photo.
- **Friction and fears:** a hint like "Add a photo" next to every icon (nagging, and dead UI until P11); the icon
  and a photo both shown in one spot later.
- **Product insight:** the icon is a full face in its own right. When photos come (P11), the rule is simple and
  the same everywhere: photo if there is one, else the icon. One face per spot.

### I7. Notice the icon has changed (6 / 5)

- **The moment:** a week later, after dropping new files and the agent learning them; or after a rename.
- **The trigger:** the list looks slightly different.
- **Thoughts:** dots grew: "it learned the new talks, nice". Shape changed: "is this still my agent? Did
  something break?"
- **Emotions:** pride for growth; unease for reshape.
- **Expectations:** an agent can *grow*, like a person learning. It doesn't get a new face because they fixed a
  typo in its name.
- **Success:** "It's bigger, but it's still him."
- **Friction and fears:** today a rename changes the shape (`makeLook(name)`). The P7 update itself changes every
  old agent's icon if the seed rule changes (W-B).
- **Product insight:** split the icon into a **fixed part** (shape, tilt, beat, set once at creation and kept) and
  a **growing part** (dots from learned files, added without moving the others).

Shorter notes on the rest:

- **I8 Want to change it.** Mostly a reaction to first sight ("wrong colour for him"). If I4 lands well, few will
  ask. One kept "draw again" (the sittings) would be the only way; no editors (roadmap "Never").
- **I9 Want a photo.** Strong for clone-makers, once. Not P7. Until P11, don't advertise it.
- **I10 Hover.** The one-flash `notice()` is fine on a single large icon; on a list row it should be gentle or
  absent, or the list flickers as the mouse moves.
- **I11 What does it mean?** The doubter wants one honest sentence somewhere (e.g. on the DNA tab), not a legend.
- **I12 One dim dot.** Between Create and the first learned file it looks empty. Honest, but it needs to read as
  "new", not "broken" (Q-D).
- **I13 Reduce Motion.** Still and lit, the same picture, born without motion (it just turns on).
- **I14 Share/export.** The icon travels with the agent and looks the same on import, since it comes from the kept
  seed plus files.

## Watch out

- **W-A. Icons that look alike.** Small agents (one or two files under 2 MB) are one dot each; agents from the same
  course share topic colours. If two icons can't be told apart at the smallest size, the icon fails its main job.
  *Check:* 10 real-ish agents, smallest size, greyscale and colour: a person names each without reading.
- **W-B. The icon changing after people know it.** A rename, an app update (seed migration), a restore from export,
  or a different drawing in the header than in the list. Each one costs trust. *What must hold:* the fixed part never
  changes after creation; old agents keep the drawing they have today; growth only adds dots.
- **W-C. Real-person likeness.** The icon is abstract, so it can't misrepresent a real person; keep it that way.
  Later risks: an AI-painted photoreal face of a real person (P11 says illustration by default), and an icon or
  photo that suggests the person endorses the agent. Abstract icon = safe default for clones.
- **W-D. Two faces in one spot.** Photo and icon side by side, or the icon as a badge on the photo. One face per spot.
- **W-E. The icon used as a status or score.** Pulsing while thinking, dimming when quality is low, glowing when a
  source is cited. People will read meaning into it (team rule: no magic on scores or sources).
- **W-F. Private material through the icon.** Hover names of files on the icon, or the icon in Share/Export showing
  folder names. The icon shows shape and colour only.
- **W-G. Colour as the only difference.** Colour-blind users and greyscale glances need shape to differ too.
- **W-H. The birth replayed.** If first sight plays on every visit, it becomes noise and slows Daily Talk.
- **W-I. Light mode.** The firefly sprites are additive glows built for dark. Pale dots can vanish on white.

## Key insights

1. **Recognition is the daily job; meaning is the one-time job.** Design the small, still icon for stability and
   distinctness; spend the magic once, at birth.
2. **Fixed part + growing part.** Shape and character set once from the kept seed; dots grow with learned files,
   never reshuffle. A rename never reshapes.
3. **Born from the build, at the real finish, once.** That's what makes it "made from your material" and not a logo.
4. **One drawing, every spot.** List, left side, header, creation screen: same pixels, scaled.
5. **Photo, else icon. Never both.** The icon is a full face, not a placeholder.
6. **Smallest size sets the bar,** in colour and greyscale, light and dark.

## Open questions

For **Merlin**:
- **Q-A.** Where exactly is first sight: the build's finish on `/new` (B11), or the Create press? *Assumption:* the
  real finish, when chat and Create come back, because that's when the agent's DNA is known.
- **Q-B.** How does the birth stay out of the way of the finish's real information (failed files, counts)? No magic
  on errors.
- **Q-C.** When a photo arrives later (P11), does the icon get a quiet goodbye, or does the photo simply take its
  place? (One face per spot either way.)

For **Jony**:
- **Q-D.** What does an agent with no learned files look like, so it reads "new" and not "broken" (I12)?
- **Q-E.** Which property makes two agents with similar data distinct at the smallest size (W-A)? Seed-driven shape
  alone, or also a seed-driven colour offset?
- **Q-F.** The smallest real size in the left side and chat header, and does the alive version (blink, drift) run at
  list size, or only still there?
- **Q-G.** Light mode: how do additive glows stay visible on a light ground (W-I)?
- **Q-H.** Seed migration: confirm the stored seed for an old agent reproduces today's name-based drawing exactly.

For the **orchestrator** (product, not Magic UX):
- **Q-I.** Should "draw again" (kept sittings) be in P7 at all, or wait for real requests (I8)? *Assumption:* later.

## Sources

- Project: `Reports/agent-soul-dna-research.md`, `Reports/build-moment-behaviours.md`,
  `Reports/creation-screen-behaviours.md`, `principles/magic-ux/*.md`, `src/server/public/fireflies-dna.js`,
  `src/creator/look.mjs`, `src/server/public/icon-mock.js`, `src/server/public/agent-page.html`,
  `src/server/public/left-side.js`.
- Known patterns, from general product knowledge and not tested here: GitHub identicons, Gravatar defaults, Slack
  and Discord default avatars, ChatGPT custom GPT icon re-rolls, Apple Contacts initials and Memoji.
