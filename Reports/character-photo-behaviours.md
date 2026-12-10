# P11 · Picking and adjusting an agent's face and soul: how people will behave

Columbo (UX Detective), 2026-12-10. For **Merlin** (`Reports/character-photo-magic.md`), **Jony**
(`Reports/character-photo-spec.md`) and **Eraser** (`Reports/character-photo-signoff.md`). Roadmap:
`Reports/character-photo-roadmap.md`.

Behaviours are **C1…**, watch-outs **W-1…**, open questions **Q-1…** (new letters for this report).

---

## Summary

People hire the face for one job and the soul for another:

- **The face: "make it look like *them*, so it feels like I'm talking to them."** Most agents are clones of a real
  teacher, author or coach. The clone-maker already has a picture of that person in mind, often on screen. The
  moment the agent is built, a good share of them want that photo on it. They do it **once**, quickly, and then
  never think about it again, unless it looks wrong in the list.
- **The soul: "show me what it's made of, so I can trust it."** People rarely open a soul view for fun. They open it
  when something feels off ("why did it say that?") or right after a build ("did it get the important stuff?").
  The constellation's value is the **star → files link**: it answers "where did this idea come from?". If those
  lines are wrong, the whole view becomes a lie.

What I found:

1. **Upload is the main path; Make is the proud default; Generate is a curiosity.** *(assumption, from Slack,
   Discord, Notion and ChatGPT custom GPTs: when an account "is a person", most replace the default with a photo;
   generated images get re-rolled a few times, then kept.)*
2. **The photo comes from wherever they already are**: a browser tab (copy image → paste), the Desktop (drag), or
   Photos (pick). One input that takes all three removes the "how do I get it in?" moment.
3. **Crop is where people fuss.** A face in a circle at 32 px is mostly forehead or chin unless the crop is centred
   on the face. People expect to drag and zoom, and expect the first guess to be close.
4. **People will try to "fix" the soul.** If anything in the soul view looks like a control (a slider, a draggable
   star), they will try to move it, expecting the agent to change. Today's trait sliders teach exactly that wrong
   lesson. Removing them is a trust fix, not a tidy-up.
5. **Pointing at a star is the "aha".** Seeing "Decisions, not conditions, determine destiny" light up three of
   the user's own files is the first time the agent's insides feel *real*. This is the moment to protect.
6. **Real people and real photos carry weight.** Uploading a living person's photo is common and usually fine for
   private use; sharing it, or generating a photoreal fake of them, is where it gets uncomfortable (W-1, W-2).

## Scope

**In (P11):** adding, replacing, cropping and removing a photo; choosing and keeping a firefly sitting; going back
to the original icon; the photo in small spots; opening and reading the constellation; pointing at stars and lines;
hand-written ideas; noticing the sliders are gone; the Image Playground button on Macs that have it and don't.

**Out (and why):**
- Look, motion, words, placement: Merlin and Jony.
- Paid cloud image services and photoreal generation: out of scope in the roadmap; I only note the pull (C13, Q-6).
- Share/Export of the face: Share's own feature; I only flag the risk (W-2, Q-5).
- iPhone app, Dock icon: no such surfaces today.
- How the persona builder finds sources (P11.3 engineering): I only study what users believe the lines mean.

**How this was checked.** I read Elon's research, the P7 icon roadmap, spec, sign-off and behaviour report
(I1–I8), the team rules, and the code on this branch: `look.mjs` (seed, bornAt; `PUT /look` removed),
`identity-view.js`, `icon-mock.js`, `characters-mock.js` (sittings and sliders, cut from the page in P7),
`instructionParts.mjs` (`{ text, files, by }`). I compared with how people add avatars today: Slack, Discord, Google
and Apple Contacts (pick, drag or paste, then a circle crop with zoom), ChatGPT custom GPTs (upload or "generate"
image; people re-roll), Character.AI (most custom characters use a found photo or an AI portrait of the real person),
and Obsidian's graph view (people hover nodes to see links; they rarely use it to navigate). No user tests, no
screen capture. Guesses are marked *(assumption)*.

## Who uses it

- **The clone-maker** (core): builds an agent of a real teacher or author from their books, talks and notes.
  Thinks "him / her", not "it". Wants the face to match the person.
- **The project builder**: makes agents for a topic or a client ("Tax rules 2026"). No person to show. Happy with
  fireflies, may pick a sitting so two agents look different.
- **The sceptic**: wants to know what the agent really learned before trusting it. Lives in the DNA tab.
- **The tinkerer**: re-draws sittings, tries Generate, swaps photos for fun. Small group, high frequency for a week.
- **The tired user, late evening**: just built an agent, wants to talk, not decorate. Ignores everything optional.

---

## Behaviour table

Likelihood = how many users will do this at least once. Frequency = how often those users do it.
Sorted by combined score. When unsure I took the lower score.

| # | Behaviour | Likelihood | Frequency | Reason |
|---|---|---|---|---|
| **C1** | **Glance at the face to find / confirm the agent** (list, left side, chat header) | 10 | 10 | Every visit. A photo makes this instant for clone agents; the face must be the same in every spot. |
| **C2** | **Add the real person's photo right after the build** | 8 | 7 | Clone-makers think in faces (P7 I6). Once per agent, but they build many agents, and do it in the first minutes. Freq 7, not higher, because it's once per agent. |
| **C3** | **Paste or drag a photo they already have on screen** | 8 | 7 | The picture is usually in a browser tab or on the Desktop. Pick-a-file is the fallback, not the first try *(assumption, from Slack/Notion habits)*. Same frequency as C2, as it's *how* C2 is done. |
| **C4** | **Fix the crop** (drag the face to centre, zoom in) | 8 | 7 | Found photos are wide or off-centre; a circle cuts heads. Almost everyone touches the crop once per upload. |
| **C5** | **Point at a star to see where an idea came from** | 7 | 7 | The sceptic and the curious do this every time they open the DNA tab; it's the one thing in the view that answers a question. Lower than C1–C4 because the DNA tab itself is opened less. |
| **C6** | **Open the soul right after a build: "did it get the important stuff?"** | 7 | 7 | After each build and rebuild (new files). Builds happen weekly for active agents *(assumption)*. |
| **C7** | **Replace the photo** (a better one, a different era of the person) | 6 | 4 | First photos are often grabbed fast; people upgrade them once. Rare after that. |
| **C8** | **Draw sittings and keep one** (no photo) | 5 | 5 | Project builders with look-alike agents, and tinkerers. P7 I8 already showed few ask for it; the re-roll urge is real but small. |
| **C9** | **Try to drag a star or "adjust" the soul** | 5 | 3 | People touch what looks touchable, more so after sliders taught them the soul is adjustable. Usually once, then they learn. Kept because a wrong answer costs trust. |
| **C10** | **Remove the photo, then want it back** | 5 | 2 | Removal is often a mis-click or a quick "how does it look without?". Undo is the whole answer. |
| **C11** | **Look for the old Warmth / Edge / Calm / Curiosity sliders** | 4 | 2 | Only people who used the mock. They look once, then either forget or ask. |
| **C12** | **Write an idea by hand and look for its star** | 4 | 3 | Users who edit the persona want to see their idea "in" the agent. A star with no lines must still feel valid. |
| **C13** | **Look for "Generate" / AI image** | 6 | 2 | ChatGPT taught people to expect it. On most Macs and in the browser it won't be there (hidden). They look once. |
| **C14** | **Use Generate on an Apple Intelligence Mac** | 3 | 4 | Small group (Mac app plus supported Mac). Those who use it re-roll a few times, then keep one. |
| **C15** | **Compare two agents' souls** ("are these two really different?") | 3 | 2 | Only power users with many agents on one topic. The fixed projection makes this honest; few will do it. |
| **C16** | **Upload a non-face** (logo, book cover, meme) | 4 | 2 | Project builders and authors with a brand. Must work the same; the crop must not assume a face. |

**Top behaviours for the deep dives (both scores ≥ 7):** C1, C2, C3, C4, C5, C6. Six deep dives below.
C3 and C4 are the *how* of C2, but each has its own friction, so they get their own dive.

---

## Deep dives

### C1 · Glance at the face to find or confirm the agent

- **The moment:** any time of day, Mac, mid-task. They just thought "let me ask Tony about this" and look at the
  left side or home list.
- **The trigger:** a question that fits one agent.
- **Thoughts:** "Where's Tony… there." In chat: "Yes, I'm talking to the right one."
- **Emotions:** before, a small need; during, nothing (that's success); after, settled.
- **Expectations:** the same face in every spot, under 1 second to find, no loading blink. After adding a photo:
  *every* spot changes at once, not just the one they were in.
- **Success:** they don't notice the face at all; they just land on the right agent.
- **Friction and fears:** a spot still showing fireflies after the photo was added ("did it save?"); a photo that
  loads a beat after the list (empty circle flash); two agents with similar dark photos; a photo cropped so tight
  it's just eyes at 28 px.
- **Product insight:** the photo is a recognition tool first. P7's order rule (photo → else icon, error → icon) and
  the crossfade A22 carry this; the photo must be served small and cached so the list never flickers. The crop
  preview should show the smallest size too, so people judge the crop at the size they'll use it *(for Jony)*.

### C2 · Add the real person's photo right after the build

- **The moment:** a weekday evening or a quiet work block. They just finished building "Tony Robbins" and are
  looking at the agent page with its new firefly face.
- **The trigger:** the face is abstract and they know exactly what Tony looks like. "It should look like him."
- **Thoughts:** "Nice, but I want his face. Where do I put a photo?" … "Is this going to upload it somewhere?"
- **Emotions:** before, pride in the new agent plus a little itch; during, mild hurry; after, delight ("now it's
  *him*"), and a stronger sense of talking to a person.
- **Expectations:** one obvious place to change the face, reachable from the face itself (people click the face
  first; P7 I8 saw the same). Under 30 seconds and about 3 steps: open, put photo in, confirm the crop. No account,
  no upload bar, no "processing".
- **Success:** the face changes everywhere, and the first chat afterwards "feels different".
- **Friction and fears:** not finding where to do it (the Identity panel was cut, so today there is nowhere);
  two places that both seem to do it; a question about rights or consent they can't answer; any hint the photo
  leaves the Mac; losing the firefly face forever ("I liked that one too").
- **Product insight:** this is the MVP's core job. One entry point, reachable from the face (Q-1). Say plainly it
  stays on this Mac (W-4). Removing the photo must bring the *same* firefly face back, so trying a photo is safe.
  The birth moment (P7.5) must still play first; the photo comes after, never instead.

### C3 · Paste or drag a photo they already have on screen

- **The moment:** right after C2's trigger. They have a browser tab open with the person's image search, or a
  photo on the Desktop from the material they collected.
- **The trigger:** they see the face spot and think "I'll just drop it on there."
- **Thoughts:** "Copy image… paste." or "Drag it onto the face." Only if that fails: "Fine, where's the file
  button?"
- **Emotions:** before, confident (they do this in Slack all the time); during, a flicker of doubt if nothing shows
  that it will accept a drop; after, relief or irritation.
- **Expectations:** the drop target shows it's ready while dragging; paste works once the "change the face" place is
  open; iPhone HEIC and WebP just work; huge images (12 MP) don't freeze anything.
- **Success:** the image appears in the crop circle immediately.
- **Friction and fears:** a drop that opens the image in a new tab (browser default); paste doing nothing because
  focus was elsewhere; an error like "unsupported format" for HEIC; a long wait while a big image is read.
- **Product insight:** pick, drop and paste are three ways *in* to one step, not three paths: they all land in the
  same crop. Where a drop is accepted must be decided once (only inside the one place, or also on the big face?):
  Eraser should allow only one (Q-2). An unreadable file gets one plain line, no magic (team rule: no magic on errors).

### C4 · Fix the crop

- **The moment:** seconds after C3. The image sits in a circle; the person's head is off to the side or cut.
- **The trigger:** "His chin's cut off."
- **Thoughts:** "Let me drag it… zoom a bit… there."
- **Emotions:** before, mild annoyance; during, focus, a bit of care ("I want this right"); after, pride.
- **Expectations:** drag to move, pinch / scroll / one slider to zoom, a first guess that's roughly centred, a
  live preview at small size, and one clear finish word. Keyboard works too.
- **Success:** what they see in the circle is exactly what shows in the list, and they finish in under 15 seconds.
- **Friction and fears:** a crop that can't zoom in enough for a group photo; the result looking different from the
  preview (sharper / softer / shifted); no way back to the crop later without re-uploading (acceptable if
  re-uploading is quick; *assumption*); a rotate/flip/filter toolbar that turns it into a photo editor.
- **Product insight:** the crop is the only "editor" in P11; keep it to move + zoom + finish. Preview == result
  (a pixel check). Re-cropping is done by adding the photo again, which keeps one path (Q-3).

### C5 · Point at a star to see where an idea came from

- **The moment:** the DNA tab, often after a chat answer that surprised them, sometimes after a build.
- **The trigger:** "Why does it keep talking about 'state'? Where did it get that?"
- **Thoughts:** "This bright one… 'Emotion is created by motion'. Which of my files said that? Oh — those three
  talk transcripts. Makes sense." Or: "That's lit up the tax PDF? That's wrong."
- **Emotions:** before, curiosity or doubt; during, focus; after, trust (if the lines are right) or a sharp loss of
  trust (if they are clearly wrong).
- **Expectations:** the star's name shows at once on hover or focus; the linked files light in the list *and* on the
  map at the same time; leaving the star returns everything to calm. Clicking a file opens it or scrolls to it
  in the list (as the DNA tab does today). Works with the keyboard.
- **Success:** "I can see where its ideas come from." The agent stops feeling like a black box.
- **Friction and fears:** every star linking to every file (looks fake); a star linked to a file that obviously
  doesn't contain the idea; tiny stars hard to hit; names cut off; lines so many it looks like a hairball;
  something glowing that looks like a "score".
- **Product insight:** the honesty of the lines *is* the feature. P11.3 must ship before P11.4 (W-3). Old agents
  without tags get stars with no lines and a plain note, never fake ones. A hand-written idea is a star with no
  lines and says "Written by you" (C12). Stars are steady and never glow by score (team rule).

### C6 · Open the soul right after a build: "did it get the important stuff?"

- **The moment:** just after a build or a rebuild with new files, still at the desk.
- **The trigger:** they added a new book and want to see it "in" the agent.
- **Thoughts:** "Where's the new book? … There, near the other mindset stuff. And there's a new star."
- **Emotions:** before, hope with a little doubt; during, searching; after, satisfaction, or worry if nothing looks
  different.
- **Expectations:** new files appear as new dots; **old dots don't move** (the cluster's rule); new ideas appear
  as new stars. They expect to spot "what's new" without a diff.
- **Success:** they find the new material on the map in a few seconds and see it sitting near related files.
- **Friction and fears:** the whole map reshuffling after a rebuild (nothing to recognise); the new file landing
  in a meaningless spot; stars changing names after a rebuild without explanation; slow first draw on an agent
  with hundreds of files.
- **Product insight:** the fixed projection is a UX requirement, not just an engineering choice: it keeps the map
  stable across builds (spike must check this). The P7 "files blink, stars steady" rule makes new files visible
  without a "new" badge. If the spike fails, keep the current cluster rather than ship a map that moves.

---

## Watch out (low scores, high stakes)

- **W-1 · A real person's photo, and a photoreal fake of them.** Uploading a public photo of a living person for a
  private agent is the common case and is the user's choice. Risk rises if the app *generates* a photoreal likeness
  (consent, look-alikes, deepfake feel). Keep Generate illustrated by default; never restyle an uploaded photo; no
  claim the agent "is" the person.
- **W-2 · The face leaving the Mac by surprise.** Share/Export may carry the look. If a real person's photo goes
  out in a shared file without the user expecting it, that's a privacy breach. Q-5 decides; default: the photo is
  not exported.
- **W-3 · Misleading source lines.** A star linked to all files, or to the wrong file, looks like evidence and
  isn't. This breaks the trust the soul view exists for. Rule: no tags → no lines, plainly said.
- **W-4 · "Is my photo uploaded somewhere?"** The word "upload" itself suggests a server. People with private
  material will hesitate. The UI should say it stays on this Mac, once, plainly *(for Jony; plain label, no magic)*.
- **W-5 · Hidden location data.** A phone photo of a person at home carries GPS. The re-encode strips it; a check
  must prove it (EXIF gone), because users can't see it.
- **W-6 · Losing the original firefly face.** If choosing a sitting or a photo overwrites the P7 seed with no way
  back, people who liked their first face feel robbed. Undo, and the original sitting always available in Make.
- **W-7 · Something that looks adjustable in the soul.** A draggable star, a hover that looks like a handle, or a
  leftover slider teaches "the soul is a setting". The soul is read-only; it changes only when the agent changes.
- **W-8 · Offensive or unfitting uploads.** Someone may put a meme or an insulting image on an agent of a real
  person. It's their private Mac; no moderation in P11. Only matters if Share carries the photo (W-2).
- **W-9 · Generate shown where it can't run.** A greyed button or a "requires Apple Intelligence" upsell is dead UI
  and makes the app feel broken on most Macs. It must be absent.
- **W-10 · Private file names on shared views.** The constellation names files on hover. Never in Share/Export.

## Open questions

- **Q-1 · Where is the one place to change the face?** The Identity panel was cut in P7 (E1). Options: the big face
  on the agent page opens it again (people click the face first, P7 I8), or a line in the agent's settings. Jony
  decides; Eraser makes sure only one exists. *My read: from the face, since that's where people look.*
- **Q-2 · Does a drop on the big face itself count, or only inside the one place?** Drop-anywhere is faster (C3) but
  is a second entry. Eraser's call.
- **Q-3 · Re-crop without re-adding?** I assume not needed in P11 (re-adding is quick). Revisit if people ask.
- **Q-4 · Does a chosen sitting survive adding and removing a photo?** I assume yes: removing a photo returns to
  whatever the face was before it (sitting or original icon).
- **Q-5 · Does Share/Export include the photo?** Default assumption: no. Needs a decision with Share's owner.
- **Q-6 · Users without Apple Intelligence who want Generate.** How many? Only then revisit paid cloud services
  (out of scope now).
- **Q-7 · What do old agents (no source tags) show?** Assumption: stars without lines and one plain line saying the
  sources will show after the next build. Jony words it.
- **Q-8 · Does the spike's map stay stable after rebuilds?** The fixed projection should guarantee it; the spike
  on the Tony Robbins agent must confirm it (C6).
