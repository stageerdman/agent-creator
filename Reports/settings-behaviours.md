# SETTINGS PAGE: how people will use the top bar and Settings (Columbo)

For Merlin (magic), then Jony (spec) and Eraser (sign-off). Roadmap:
`updates/2026-11-29 SETTINGS-PAGE - OPEN/update-plan.md`. Nothing in
`src` was changed for this report.

## Summary

People hire Settings for one job: **"Make the Sketcher work the way I
want, and don't let me break it."** The Sketcher is the chat that helps
them make every agent. Its Instructions decide how it talks, how many
questions it asks and how it fills the draft. When it annoys them ("it
asks too much", "write in German"), Settings is where they go to fix it.

The top bar has a smaller job: **"Be there when I reach for it, and out
of my way the rest of the time."** Home is about picking an agent fast
(`Reports/real-home-roadmap.md`). A bar that shows all the time would
take from that. A bar nobody can find would make Settings useless.

Main findings:

1. **People find an invisible bar in two ways: by accident and by habit.**
   By accident, the mouse passes the top right and a soft glow catches
   the eye. By habit, a Mac user looks in the top right, in the app menu
   (Agent Creator > Settings…), or presses Cmd+, (the standard Mac
   shortcut for Settings). The glow has to be visible from the side of
   the eye, and there must be a path for someone who never moves the
   mouse up there (D3).
2. **Editing Instructions feels like editing a note, not filling a
   form.** People expect it to keep what they type, like Notes and the
   agent's own Sketch fields. Losing a long edit is the worst thing that
   can happen on this page (D1, D2).
3. **The biggest surprise is when the edit doesn't seem to work.** The
   Sketcher keeps its first instructions for a chat it resumes
   (`claude --resume`). So a user edits, goes back to their draft, and
   the Sketcher acts the same as before. They will think the save failed
   (D4).
4. **The Instructions also hold the rules the app needs to read the
   Sketcher's replies** (the `<draft>` block format). A user who "makes it
   shorter" can delete them and quietly break the Sketcher. A way back to
   the original text is a safety net, not a nice extra (D7).
5. **The tools list answers "what can it do, and why can't it do X?"**
   People look at it once or twice to build a picture of the Sketcher.
   It must read as a fact sheet, never as switches (D6).
6. **Going home must keep their work.** The way home is the same quiet
   Home button and Esc as in agent design. People leave the moment they
   finish typing. Esc while typing is where expectations split (D2, D5).

## Scope

**In:** the top bar on Home (one Settings button), the Settings page
frame (vertical tabs, content on the right, the way home), and the
Sketcher tab (edit Instructions, read the tools list). Keyboard and
Reduce Motion for all of these.

**Out, and why:**
- Other tabs (model, data folder, theme, API keys): not being built now.
  People will look for them anyway (behaviour 10).
- Settings for each agent: each agent is shaped in agent design. This
  page is for the Sketcher only.
- Changing the Sketcher's tools: the list is read-only on purpose.
- A history of past Instructions versions: no need yet for one user.
- Phone and touch: it is a desktop Mac app.

## Who and when (assumptions)

- The main user is Uncle Bob (the user) on a Mac, in the installed app,
  at a desk. They built the app and they know what a system prompt is.
  A second kind of user is someone they share the app with, who knows
  less. **Assumption:** the first user matters most for this MVP.
- They open Settings rarely: a few times in the first days, then when the
  Sketcher does something they don't like. So the frequency scores below
  are lower than for Home. I scored frequency against "how often, in the
  weeks someone tunes the Sketcher", and kept the lower score when unsure.

## Behaviour table (sorted by combined score)

| # | Behaviour | Likelihood | Frequency | Reason |
|---|---|---|---|---|
| 1 | **Leave right after typing** (Home or Esc), expecting the edit kept | 9 | 5 | Every edit session ends with leaving, often within a second of the last key. |
| 2 | **Edit the Instructions** to change how the Sketcher behaves | 8 | 5 | It is why Settings exists. It happens in bursts while tuning, then rarely. |
| 3 | **Stumble on the glow** while using Home | 8 | 5 | The mouse passes the top right now and then (after a resize, on the way to the window edge). Not every visit. |
| 4 | **Test the edit** by going to a Sketcher chat to see if it changed | 8 | 4 | People check whether a change worked. This is where the resume rule bites. |
| 5 | **Hunt for Settings on purpose** (top right, the Mac app menu, Cmd+,) | 8 | 3 | Mac habit. It happens when they already know they want to change something. |
| 6 | **Read the Instructions without editing**, to understand the Sketcher | 7 | 3 | The first visit is mostly reading. A long text, read once or twice. |
| 7 | **Press Esc while typing** in Instructions | 6 | 4 | Esc is a reflex for "done" or "get out". Some mean "cancel my typing". |
| 8 | **Find the bar with Reduce Motion on** | 6 | 3 | Fewer users, but for them it is every time they reach for it. |
| 9 | **Undo**: Cmd+Z a few words, or want the original text back | 6 | 3 | Text editing invites trial and error. "Back to the original" comes after a bad experiment. |
| 10 | **Look for more settings** than there are | 7 | 2 | One tab looks like the start of a list. They look once, then they know. |
| 11 | **Read the tools list** to learn what the Sketcher can do | 6 | 2 | Curiosity, or "why can't it read my file?" Once or twice. |
| 12 | **Mix up the Sketcher's Instructions with an agent's instructions** | 6 | 2 | Every agent has an "instructions" field too. Same word, a different thing. |
| 13 | **Paste a long text** written elsewhere (a whole new prompt) | 5 | 2 | Power users write prompts in other tools. A rare, big change. |
| 14 | **Try to click or switch off a tool** | 5 | 2 | A list of features in Settings looks like toggles to many people. |
| 15 | **Reach the Settings button with the keyboard** (Tab from search) | 4 | 3 | Search has focus on load, so Tab is the first key a keyboard user presses. Few people use the app this way. |
| 16 | **Open Settings by mistake** (a click on the invisible spot) and leave | 4 | 2 | Clicking near the top right for another reason. Harmless if home is one key away. |
| 17 | **Delete the format rules by accident**, breaking the Sketcher | 4 | 1 | Only when cutting a lot. Rare, but it breaks the app (watch out). |
| 18 | **Edit while a Sketcher chat is open** in another window | 3 | 2 | The Mac app usually has one window. In a browser it is possible. |

## Deep dives (top 8)

### D1. Edit the Instructions (behaviours 2 and 6)

- **Moment:** a weekday afternoon, at the desk. They just made an agent
  and the Sketcher asked three questions in a row again.
- **Trigger:** irritation with a habit of the Sketcher: "Stop asking me
  so much."
- **Thoughts:** "Where does it get this from? … There. Rule 2, 'one or
  two questions'. I'll make it one." Then: "Did that save?"
- **Emotions:** a little annoyed before. Focused and in control while
  reading and typing. A small pride after: "I tuned my tool."
- **Expectations:**
  - The text they see is the real text the Sketcher uses, all of it.
  - A big, calm text field with room to read, like a document.
  - It keeps what they type. Most expect it to save by itself, like
    Notes and the agent's own Sketch fields in this app. A few, used to
    ChatGPT's or Claude's custom instructions, look for a Save button.
    Either way, they want **one** clear sign that it is kept.
  - It is fast. No spinner after each key.
- **Success:** "I changed one line and it stuck. I didn't have to think
  about saving."
- **Friction and fears:**
  - Not knowing whether it saved. Two signs (autosave and a Save button)
    make people doubt both.
  - A tiny field with a scroll bar for a 40-line text.
  - A "saved" word that flashes after every key (noise).
  - Text that loads late, or jumps while they read.
- **Product insight:** this team already settled "one way to do each
  thing" and "no second button for something autosave already does"
  (`principles/magic-ux/design-rules.md`). People's habits in this app
  point to saving by itself, with one quiet state that says kept or not
  kept. The word for that state must not be *Keep* (the Create word).

### D2. Leave right after typing (behaviour 1)

- **Moment:** a second after the last key. Hands still on the keyboard.
- **Trigger:** they're done. The next thing is to try it (D4).
- **Thoughts:** "Done. Esc." Or a click on the Home mark top left.
- **Emotions:** quick and light. If the edit is lost later: betrayed.
  This is the moment that decides whether they trust the page again.
- **Expectations:**
  - Home appears at once, the same as from agent design.
  - What they typed is kept, even the last word. They will not wait for a
    save sign before leaving.
- **Success:** they never think about saving at all.
- **Friction and fears:**
  - A "you have unsaved changes" sheet. It slows them down and makes them
    doubt the page.
  - The edit quietly lost because they left inside the save delay.
  - A save that fails on the way out with nobody seeing the error.
- **Product insight:** the code already has the right pattern.
  `mountHome` in `home-button.js` saves the pending words first, then
  goes home, and never waits longer than 1.5 s. On Settings there is no
  agent, so `/leave` is skipped. The pending step must save the
  Instructions instead. If that save fails, the user needs to learn it
  before they leave, not never. **Open:** stay on the page with the error
  shown, or go home and keep the text for the next visit?

### D3. Find a bar they can't see (behaviours 3, 5, 8, 15)

- **Moment:** on Home, the mouse moving on its way to something else, or
  the user looking for "settings" on purpose.
- **Trigger:** by accident: a soft light moves at the side of the eye. On
  purpose: "I want to change the Sketcher. Where are the settings?"
- **Thoughts:**
  - By accident: "Oh, something's up there." They move the mouse back to
    see it again, and play with it once or twice.
  - On purpose: "Top right… nothing. The menu? Cmd+comma?"
- **Emotions:** a small delight at finding it by accident, a firefly
  that was there all along. On purpose, if nothing shows: a quick
  frustration, then "this app has no settings".
- **Expectations:**
  - Mac users look in three places: the top right of the window, the app
    menu (Agent Creator > Settings…, Apple's standard place), and Cmd+,.
  - The glow shows **before** the pointer is on the button, so the eye is
    led to it. When the mouse leaves, it fades back.
  - With the keyboard: Tab from search reaches it, and it lights up like
    on hover.
  - With Reduce Motion: it still shows. It just doesn't fade.
- **Success:** "It was there when I reached for it."
- **Friction and fears:**
  - It only shows when the pointer is exactly on the button. Then almost
    nobody finds it.
  - It lights up whenever the mouse is anywhere near the top. Then it
    flickers while they use search and feels nervous.
  - In the Mac app, the top of the window is also where people drag the
    window. A glow there can feel like a window control.
  - A click on the invisible spot opens Settings by surprise (behaviour
    16).
- **Product insight:** the glow needs a reach that is wider than the
  button and a fade slow enough to notice from the side of the eye, like
  the wander shine (`Reports/fireflies-wander-motion.md`: swells, never
  flashes). The Home button's look is already learned (.18 at rest, full
  with a glow on hover or focus). **This brief says invisible at rest,
  not .18.** That is a real difference from the Home button, and Merlin
  and Jony should choose it on purpose. Cmd+, is the habit Mac users
  bring. The team already allows a shortcut to the same control (Cmd+N
  presses Plus, `Reports/real-home-signoff.md`). Eraser decides if it is
  justified here.

### D4. Test the edit (behaviour 4)

- **Moment:** a minute after editing. They go home, open their draft or
  press Plus, and type to the Sketcher.
- **Trigger:** "Did it work?"
- **Thoughts:** "Let's see if it asks fewer questions now… It asked two.
  Did it save? Let me check Settings again."
- **Emotions:** curious, then confused, then distrust of the whole page
  if nothing changed.
- **Expectations:** the next Sketcher reply follows the new Instructions.
  Most people do not know that a resumed chat keeps its first
  instructions. They will not guess it.
- **Success:** the next new chat clearly follows the edit.
- **Friction and fears:** editing, going back to an open draft, and
  seeing the old behaviour. They will blame the save, edit again, and get
  the same result.
- **Product insight:** this is the highest-risk gap between the user's
  picture and the system. Edits reach new Sketcher chats only
  (`creatorPrompt.mjs`, its first comment). People need to learn this
  where they edit, in one plain line, before they test. **Open:** should a
  draft's Sketcher pick up the new Instructions the next time it starts
  fresh? That is a product choice for the orchestrator, not for me.

### D5. Press Esc while typing (behaviour 7)

- **Moment:** in the middle of the Instructions text, cursor blinking.
- **Trigger:** a reflex. They're done, or they want out, or (for a few
  people) "undo what I just typed".
- **Thoughts:** most: "Done, back." A few: "Oops, cancel that."
- **Emotions:** neutral. Shock if Esc throws away their typing.
- **Expectations:** in agent design Esc goes home (through `mountHome`),
  so this app has taught them that Esc means home. In most Mac text
  fields Esc does nothing to the text.
- **Success:** Esc never loses a word.
- **Friction and fears:** Esc that cancels the edit (a few expect it, but
  most would lose work). Esc that does nothing while the field has focus
  (they press it again and again).
- **Product insight:** what people agree on is that Esc must never throw
  typing away. Whether it goes home at once or first leaves the field is
  Jony's choice. The safe reading of "the same way home" is: Esc saves,
  then goes home, the same as agent design.

### D6. Read the tools list (behaviour 11, with 14)

- **Moment:** the first visit, after reading the Instructions, or after
  the Sketcher said it can't do something.
- **Trigger:** "What can it actually do? Can it read my files? Can it
  search the web?"
- **Thoughts:** "Change the name, persona, instructions. Send files to
  knowledge or instructions. Read in a folder. Mark it ready. Okay, so it
  can't open my files. That's why it only goes by names."
- **Emotions:** curious. Settled once they know the limits.
- **Expectations:** a short, plain list: a name and one line each. It
  matches what they saw the Sketcher do. They also expect it to be true,
  not a sales list.
- **Success:** "Now I get what it can and can't do."
- **Friction and fears:**
  - Rows that look like switches or links. They click, nothing happens,
    and the page feels broken (behaviour 14).
  - An empty list. Technically the Sketcher has **no tools** (it runs
    with `--tools ""`). Showing "No tools" would be true in code but
    false to the user, who sees it change the draft.
  - A list that doesn't match the Instructions. Rule 6 says "You have no
    tools", right next to a list of tools.
- **Product insight:** the honest list is what the Sketcher can change
  through its draft block: `name`, `persona`, `instructions`, `files`,
  `rules`, `paths`, `ready`. Name them in plain words. Build the list
  from the same keys the parser accepts, so it can't drift from what
  the Sketcher really does. Nothing in it is clickable.

### D7. Undo, or get the original back (behaviours 9 and 17)

- **Moment:** after an experiment went wrong. The Sketcher stopped
  filling the draft, or acts strangely.
- **Trigger:** "I broke it. What did it say before?"
- **Thoughts:** "Cmd+Z… not far enough. Is there a reset?"
- **Emotions:** worry, then a little panic ("did I break the whole
  app?"), then relief if there is a way back.
- **Expectations:** Cmd+Z works in the field like any text. Somewhere
  there is a way back to the original text. They don't expect a full
  history.
- **Success:** one step back to the text the app came with.
- **Friction and fears:**
  - No way back. The original lives only in the code, which this user
    could find but most people couldn't.
  - A "Reset" that asks "are you sure?" and then can't be undone.
  - Not knowing which part they must not delete.
- **Product insight:** the Instructions mix two kinds of text: how the
  Sketcher behaves (safe to change) and the format the app reads
  (`<draft>` block, its keys). Deleting the second kind breaks the
  Sketcher without any error the user can see. The team's own rule fits
  here: "Undo over 'are you sure?'". **Open:** should the format part be
  kept out of the editable text altogether? That is a product and build
  choice.

### D8. Mix up Sketcher Instructions with an agent's instructions (behaviour 12)

- **Moment:** reading the Sketcher tab for the first time.
- **Trigger:** the word "Instructions", which they also see on every
  agent's draft.
- **Thoughts:** "Is this for all my agents? Will my agents change?"
- **Emotions:** unsure. A careful person stops editing until they know.
- **Expectations:** it should be plain whose instructions these are.
- **Success:** "These are the Sketcher's own rules, not my agents'."
- **Friction and fears:** editing and expecting every agent to change.
  Or the opposite: not daring to edit.
- **Product insight:** the tab is named Sketcher, which helps. The field
  needs one plain line saying these rules shape how the Sketcher helps
  you make agents, and that agents you made don't change. Merlin owns the
  words.

## Watch out (low score, but can break trust or cause harm)

- **Lost typing.** Leaving, a reload, a crash or a failed save must
  never lose what was typed. The text in the field is the truth until it
  is stored.
- **An empty or failed save must never wipe the stored text.** If the
  field is empty, a save wipes the Sketcher's rules. Keep the last good
  text and say so plainly.
- **Breaking the format rules** (the `<draft>` block) silently breaks
  every new Sketcher chat. There must be a way back to the original.
- **"It didn't work":** edits not reaching resumed chats looks exactly
  like a failed save.
- **A tools list that looks editable.** No hover tint, no pointer cursor,
  no switches, no links.
- **An invisible button that catches clicks.** A click near the top right
  for another reason opens Settings. Keep the area the click reaches no
  bigger than the button, even if the glow reaches wider.
- **The bar covering Home.** It must never cover the search, the first
  row or the Mac window's drag area.
- **Two windows editing at once:** the last save quietly wins. Rare, but
  it loses text with no warning.
- **No magic on errors** (`principles/magic-ux/world-and-words.md`). A
  failed save is said plainly, with no glow and no firefly.
- **Private words.** Users may paste personal notes into the
  Instructions. They stay on this computer, like everything else in the
  data home.

## Key insights

1. Settings is visited rarely but with intent. Every visit must end with
   the change kept and working.
2. One clear "kept" sign beats two ways to save.
3. Esc and Home must save first, then go, exactly like agent design.
4. The resume rule is the biggest gap between what people think and
   what the system does. Say it where they edit.
5. The tools list earns its place by being honest and inert: what the
   Sketcher can change, in plain words, nothing to click.
6. The invisible bar needs a glow reach wider than the button and a fade
   the side of the eye can catch. Mac habits (the top right, the app
   menu, Cmd+,) are how people look for Settings on purpose.

## Open questions

- Should Cmd+, open Settings, like every Mac app? (A shortcut to the same
  button, like Cmd+N for Plus. Eraser decides if it is justified.)
- Should the Mac app menu have "Settings…"? It is the place Apple's
  guidelines point to. It would be a second way in.
- Invisible at rest (this brief) or .18 like the Home button? Invisible
  is cleaner. .18 is easier to find.
- If the save fails as they leave: stay with the error, or go home and
  keep the text for the next visit?
- Should the `<draft>` format rules be editable at all, or kept apart
  from the text people tune?
- Should a draft's Sketcher pick up new Instructions when its chat
  starts fresh? (A product choice.)
- **Assumption:** one user, one window. If the app is shared on one Mac,
  this page changes the Sketcher for everyone.

## Sources

- The code: `src/creator/creatorPrompt.mjs` (the Instructions and the
  resume rule), `src/engine/claudeArgs.mjs` (`--tools ""`),
  `src/server/public/home-button.js` and `new-agent.html` (`#home`, Esc),
  `src/server/public/agent-home.html` (search focus, Cmd+N).
- Team reports: `Reports/real-home-roadmap.md`,
  `Reports/real-home-signoff.md`, `Reports/fireflies-wander-motion.md`,
  `Reports/fireflies-wander-behaviours.md`.
- Apple Human Interface Guidelines, Settings (a Settings item in the app
  menu): https://developer.apple.com/design/human-interface-guidelines/settings
- KDE discussion on settings that apply at once versus an Apply button
  (macOS and iOS apply most settings at once):
  https://discuss.kde.org/t/why-wont-settings-automatically-apply-changes/51669
