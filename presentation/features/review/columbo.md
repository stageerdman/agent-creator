# How people will read each feature slide (Columbo, 2026-12-01)

**What I reviewed:** `updates/2026-12-01 PRESENTATION - OPEN/features.md` and the four stills
`presentation/features/feature_01…04_*_2x.png` (2880×1800). Positions below are given as
parts of the frame (top left, centre, and so on), with rough pixel ranges on the 2880×1800 image.

**Who is reading:** someone visiting the page for the first time. They might be a coach, an
author's assistant or a curious professional, and they scroll on a laptop or phone. They
give each slide about 3 seconds: picture first, one-liner second. They don't know the app's
words (*Sketcher, Instructions, Where from*).

**How I scored:** **L** = how likely readers are to hit the problem (1–10). **H** = how much
it hurts the slide's job (1–10). Each score has a reason. When I wasn't sure, I picked the lower score.

**Overall:** slides 1 and 3 work in under 3 seconds. Slide 2 is slowed by a second block
of text inside the card. Slide 4 shows a nice object, but the picture doesn't say "you can
take it with you". The biggest problem across the set is that **the same three labels
(Instructions · Knowledge · Skills) appear on three of the four slides**.

---

## Feature 1: One drop. (`feature_01_one-drop_2x.png`, scene `1-drop.html`)

**The job:** "Get everything this person made into the app without doing busywork."
The reader is hiring the app to avoid a setup they fear: forms, prompts, tagging files.

**Do they get it in 3 seconds?** Mostly, yes. Folder → stream of light → three
destinations reads as "pour in, gets sorted". The three file-name tags turn the fireflies
into files, which is what makes the slide work.

**Missing or confusing**

| # | Problem (file · part of picture) | L | H | Reason |
|---|---|---|---|---|
| 1.1 | **The three labels are app jargon** (`feature_01`, bottom row, y≈1400–1460: *Instructions · Knowledge · Skills*). A newcomer reads "Instructions" as "a manual for me", not "who this person is". | 7 | 5 | Most readers don't know these terms. The description says it plainly (*who they are, what they know, what they can do*), but the picture doesn't. It hurts only moderately, because "sorted into three" still comes across. |
| 1.2 | **Whose folder is it?** (`feature_01`, folder icon top left, x≈390–660, y≈330–530). The folder has no name, so nothing ties it to a person. The headline says "a life's work", but this could be any folder. | 6 | 5 | The person is the whole point of the product. A small folder name (e.g. *Ines Duarte*) would link this slide to slides 3 and 4. I chose 6 over 7 because the page headline gives some context. |
| 1.3 | **Weight sits top left, with empty space on the right** (`feature_01`, right third x>2050 and top band y<300 are empty). The flow ends left of centre, so on a wide layout the slide feels off-balance next to the text. | 5 | 3 | Readers feel this more than they notice it. It's a polish problem, not a meaning problem. |
| 1.4 | **The fork point is the brightest spot** (`feature_01`, centre, x≈1440, y≈840). The eye lands on the split rather than on the folder or the labels. | 4 | 3 | The fork is still readable. It slightly delays the "start → end" reading. |

**Product insight:** the slide earns its place. The cheapest fix is to name the folder and
let the labels speak in human words, either in the picture or right next to it.

---

## Feature 2: Say what it's for. Press Build. (`feature_02_say-what-its-for_2x.png`, scene `2-build.html`)

**The job:** "Show me I'm in control, and that it's one step, not a wizard." The reader
wants proof that making this is fast *and* that they can steer it.

**Do they get it in 3 seconds?** Partly. The bright **Build** button and the question
bubble come through. Then the eye hits a two-line paragraph and slows down.

**Missing or confusing**

| # | Problem (file · part of picture) | L | H | Reason |
|---|---|---|---|---|
| 2.1 | **A second question competes with the first** (`feature_02`, lower panel above Build, y≈1110–1200: *"We have enough knowledge to build a proper agent. Do you want to build it, or add more knowledge?"*). The slide is about *one* question, but it now shows two, and the second is the longest text in the frame. | 9 | 7 | Everyone reads it, because it sits right above the brightest thing. It breaks the 3-second read and the "one question" promise. It's the app's real Finish line (`left-side.js`), so it's honest, but a staged crop may leave it out. |
| 2.2 | **The word "agent" is on the slide** (`feature_02`, same panel: *"a proper agent"*). The shared rules ban *agent* in one-liners, and this is the only slide besides 4 where the word shows. | 8 | 4 | It's visible to all readers. It hurts less in the picture than in a headline, but it clashes with "someone you can ask". |
| 2.3 | **"Sketcher" means nothing yet** (`feature_02`, card title top left, y≈390–430). A newcomer reads it as "drawing tool?". | 6 | 3 | It's small, and the chat bubbles explain the role. The name only pays off once you know the app. |
| 2.4 | **Counts don't match** (`feature_02`, right column: *12 files · 31 files · 3*). Skills has no unit, so it looks like a mistake. | 5 | 3 | Detail-minded readers notice it, and it makes the slide feel less polished. |
| 2.5 | **The description promises things the card doesn't show** (whole card). The text says the card shows "from the name to every file" and that you can "read and change" it. The card shows no name for Ines and nothing that looks editable. | 5 | 4 | Readers who read the description look for the name. Even one line like *Ines Duarte · negotiation coach* at the top would close the gap. |
| 2.6 | **The answer "Me, before a deal." lacks context** (`feature_02`, right bubble y≈620–700). Without knowing Ines is a negotiation coach, "a deal" is a guess. | 4 | 2 | It still reads as a plain answer. It's minor. |

**Product insight:** this slide sells *control with no effort*. One question, one answer, one
button. Anything that reads as a second step works against it.

---

## Feature 3: Their way of thinking. Their exact words. (`feature_03_their-exact-words_2x.png`, scene `3-words.html`)

**The job:** "Let me trust what it says, and check it if I care." This is the slide that
turns doubt ("AI makes things up") into belief.

**Do they get it in 3 seconds?** Yes, it's the strongest of the four. The answer, the gold
thread and the underlined source line read in one sweep. *Negotiation Is a Conversation.pdf, p. 112*
is the proof.

**Missing or confusing**

| # | Problem (file · part of picture) | L | H | Reason |
|---|---|---|---|---|
| 3.1 | **"Parrot" reading** (`feature_03`, answer line 3 at y≈770 and underlined source at y≈1065–1130). The linked sentence is *word for word* the same. Some readers will think "it just quotes the book", which is the opposite of the long one-liner's "way of thinking". | 6 | 6 | Sceptics look for exactly this. The short one-liner (*exact words*) fits the picture, but the long one (*not their words in a costume*) argues against it. |
| 3.2 | **There's an answer but no question** (`feature_03`, empty top band y<480). Readers wonder what Ines was asked. A short user line above (e.g. *"They want to meet in the middle. Do I?"*) would make it a conversation, not a quote. | 6 | 4 | People expect a chat to have two sides. The empty space at the top is already there. |
| 3.3 | **The capability chips float on their own** (`feature_03`, bottom right x≈2140–2690, y≈1600–1650: *Good at · Medium · Not trained for*). They're far from the answer and low in contrast, with "Good at" lit. They read as rating buttons or a filter, not as "it knows its limits". | 7 | 4 | The eye finds them last and with no context. The brief itself says to cut them if they slow the read, and they do. |
| 3.4 | **The thread's end is close to the frame edge** (`feature_03`, right curve x≈2300). It curves out to the right before coming back, so the eye leaves the content. | 3 | 2 | It looks elegant. Readers only notice if the crop is tighter on the page. |

**Product insight:** keep it. Trust is the job people hire this app for most. The open
question is the wording, not the picture (see W3).

---

## Feature 4: One agent. One file. (coming next) (`feature_04_one-file_2x.png`, scene `4-one-file.html`)

**The job:** "Make sure what I built is mine and won't get locked in." It's about ownership and portability.

**Do they get it in 3 seconds?** Half. "A file with Ines on it" comes through. "You can
keep, send and open it elsewhere" doesn't, because nothing in the picture moves or travels.

**Missing or confusing**

| # | Problem (file · part of picture) | L | H | Reason |
|---|---|---|---|---|
| 4.1 | **It doesn't read as a file you can send** (`feature_04`, centre document x≈1210–1670, y≈565–1150). The constellation plus the name looks like a contact card or app icon. There's no file name or extension (e.g. *Ines Duarte.agent*). | 7 | 6 | "File" is the whole promise. A name with an extension is the most common sign of "file" people know. |
| 4.2 | **The three cards hover rather than fold in** (`feature_04`, top arc y≈380–700). They read as tabs or a fan above the file, not as "packing into it". | 6 | 4 | Without motion, "folding" needs overlap or the cards partly sliding behind the file. Right now there's a clear gap. |
| 4.3 | **Third repeat of the three labels** (`feature_04`, same cards). See "Doubled across slides". | 8 | 4 | Every reader of the full page sees the labels for the third time by now. |
| 4.4 | **Scattered fireflies read as noise** (`feature_04`, about 25 loose dots across the frame). Brief: "fireflies settle into it and go quiet". Here they're spread out, not settling. | 5 | 3 | They add sparkle but no meaning. They compete with the file for attention. |
| 4.5 | **"Coming next" is quiet in the picture** (`feature_04`, bottom centre y≈1400). That's fine in the image, *only if* the page puts **Coming next** at title weight as `features.md` requires. If it doesn't, readers assume it ships today. | 4 | 8 | This is unlikely if the page follows the rule. It costs a lot of trust if it doesn't. I put it on the watch-out list. |

**Product insight:** this slide answers a fear ("is it mine?"), not a wish. The picture needs
one clear "file" sign more than it needs extra sparkle.

---

## Doubled across the four slides

| What | Where | L | H | Reason |
|---|---|---|---|---|
| **Instructions · Knowledge · Skills** row | `feature_01` bottom labels, `feature_02` card rows, `feature_04` folding cards | 9 | 5 | Three of four slides show the same three words. By slide 4 it feels like the same picture again. Keep it as the big moment in 1, keep it as plain rows in 2, and in 4 make the cards smaller or nameless, since the file is the hero there. |
| **Ines's constellation** | `feature_03` avatar (top left, small), `feature_04` file emblem | 3 | 1 | Good repetition: it builds recognition of "this is Ines". Keep it. |
| **Negotiation Is a Conversation.pdf** | `feature_01` file tag, `feature_03` source | 4 | 1 | Good: the same book goes in on slide 1 and comes back as proof on slide 3. Keep it. It's a quiet bit of story. |

## Watch out (scores are low, but trust is at stake)

- **4.5 Coming next** must be visible on the page, not only in the image.
- **"Exact words"** (W3 below): a reader who later sees an answer marked *own view* may feel misled.

---

## Wording problems for Steve (`updates/2026-12-01 PRESENTATION - OPEN/features.md`)

| # | Line | Current text | Problem | Direction |
|---|---|---|---|---|
| W1 | Feature 4 one-liner (§4) | **"One agent. One file. Yours to keep, hand on, and open anywhere that reads it."** | It uses *agent*, which the shared rules ban in one-liners (§"Shared rules"). *"Open anywhere that reads it"* is circular and vague, and close to an overpromise for something not built yet. | Name the person, not the category (e.g. "*Ines* in one file"). Say *keep* and *hand on*, and drop "anywhere". |
| W2 | Feature 2 one-liner (§2) | **"Say what it's for. Press Build."** | It's word for word the same as the feature title, so the slide says the same thing twice and adds nothing. | Keep the title and write a one-liner about *control*: one question, a card you can read and change. |
| W3 | Feature 3 one-liner, long form (§3) | **"Not their words in a costume. Their way of thinking, with the page to prove it."** | It opens with a negative and a puzzling picture ("costume"). The still shows an exact quote, which looks like "their words", the thing the line rejects. | Lead with the positive and match the picture: thinks like them, shows the page. |
| W4 | Feature 3 short form + section title (§3) | **"Their way of thinking. Their exact words."** | *"Exact words"* reads as "everything it says is a quote". That's untrue for *own view* answers, which `features.md` itself warns about ("Never 'every answer has a source'"). | Make it clear that the words *it stands on* are exact, e.g. lean on "the page to prove it". |
| W5 | Feature 1 one-liner vs Feature 2 (§1, §2) | **"Drop the folder. That's the whole setup."** followed by a slide with a question and a Build press | "Whole setup" is then contradicted by step 2. A careful reader notices. | Soften to "most of the setup", or reframe slide 2 as *steering* rather than setup. |
| W6 | Feature 2 description (§2) | "Everything it decides lands on a single card you can read and change, **from the name to every file in each part**." | The still shows no name, so the promise and the picture don't match. | Either Jony adds the name to the card, or the line drops "from the name". |
| W7 | Feature 2 still text (app copy, not `features.md`) | *"We have enough knowledge to build a proper agent…"* | It's real app copy, but it puts *agent* and a second question on the slide. | For Jony/Eraser: leave it out of the staged crop. If it must stay, Steve flags it for an app copy change later. |
| W8 | Labels vs plain words (§1 description) | "who they are, what they know, what they can do" | These are the best words on the page for what the labels mean, but they live only in the description. | Use them as the bridge text next to the slide 1 still. |
