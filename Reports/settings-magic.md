# SETTINGS PAGE: the magic and the words (Merlin)

For Jony (spec `design/settings-page.md`), then Eraser (sign-off). Answers
`Reports/settings-behaviours.md` (Columbo) and the Roadmap in
`updates/2026-11-29 SETTINGS-PAGE - OPEN/update-plan.md`. Motion matches
`Reports/fireflies-wander-motion.md` (swells, never flashes) and the quiet
`#home` button in `new-agent.html` (.18 at rest, 1 plus a soft glow on
hover/focus, 180 ms). Nothing in `src` was changed.

## The idea in one line

**A firefly sleeps in the top-right corner of Home. It wakes when your hand
comes near and dims slowly after you leave.** It's dark, so it doesn't take
anything away from picking an agent. It lights up before you reach it, so
you find it.

### How I got there (the true job: "be there when I reach, gone otherwise")

| Source | How it maps | Verdict |
|---|---|---|
| Glowing plankton: light where your hand moves in the water, a slow fade behind it | wake near the pointer, slow afterglow | **Kept, for the timing.** A fast rise and a slow fall is what the eye catches from the side. |
| A porch light with a motion sensor | wakes when you come near | Kept as the logic (a zone, a hold, then off). The look is too bright and on/off. |
| A firefly in the grass, already the app's world | a single small lime light, never a flash | **Kept, for the look.** It's the same lime, the same sin²-style swell as the wander shine. |
| A glow-in-the-dark light switch in a hotel room | you can find it in the dark | Cut: it glows all the time, and this brief says invisible. |
| A hidden door in a bookcase (backstage) | Settings is behind the scene | Cut: "secret" suggests the user isn't meant to find it. That's the opposite of the goal. |
| A cat's eyes in the dark that open as you come near | eyes turn toward you | Cut: something that watches you feels uneasy, and it implies tracking. |

One human truth nobody here has used yet: **real fireflies go dark when you
come close.** Ours does the opposite on purpose, and that makes it feel
like it's *for you*. It isn't wildlife, it's your light.

## 1. The top bar: invisible, with one firefly

**There's no bar to see.** No background, no line, no blur, ever. The "bar"
is a layout band (the top 64 px) holding only the Settings button on the
right. Jony shouldn't draw a bar.

### The button

- **Place:** the same as `#home`, mirrored: `right: 12px; top: 12px`,
  40 × 40, radius 10, a 20 px icon in `var(--fly)`. Home's left corner
  and Settings' right corner become a matched pair in the app.
- **Icon:** a plain settings icon (gear or two sliders), with the same
  stroke as the house icon. A firefly-shaped icon would need explaining,
  so I cut it. `aria-label="Settings"` and a `title` tooltip with the
  same word.
- **Clicks only hit the 40 × 40 button.** The wake zone is wider, but it
  only lights things up and never catches a click (Columbo's watch-out).
- Not a drag region in the Mac app.

### The three states

| State | When | Opacity | Glow | Change in | Change out |
|---|---|---|---|---|---|
| **Asleep** | at rest | **0** (really invisible, a pixel check shows nothing) | none | n/a | n/a |
| **Awake** | the pointer is in the wake zone | **.18** (Home's rest level) | none | **320 ms**, ease-out | **1200 ms** ease-in, after a **300 ms** hold |
| **Lit** | hover **or** keyboard focus | **1** | `drop-shadow(0 0 6px rgba(216,242,106,.55))` (Home's) | **180 ms** ease (Home's) | back to Awake or Asleep with the timing above |

Why these numbers:
- **.18 when awake** is exactly how a user already reads Home's button at
  rest. Getting near Settings looks the same as resting near Home: "there's
  a button here".
- **Rise 320 ms:** quick enough that it's never late to your hand (the
  pointer covers 120 px in about 150–300 ms), slow enough to read as a
  swell, not a blink.
- **A 300 ms hold, then a 1200 ms fall:** the afterglow. The eye catches
  it from the side as you move away, so people who brushed past "by
  accident" notice that something is up there (Columbo D3). The hold also
  stops flicker at the edge of the zone.
- The rise and the fall are both under the wander shine's 2400 ms, so it
  feels like the same species, just more alert.

### The wake zone (how close is near)

- A **circle of 120 px** around the button's centre (about 3 button
  widths). It **sleeps only past 150 px** (30 px of hysteresis, so the
  edge of the zone never flickers).
- **Cut off at the search's top edge:** the zone only counts while
  `pointer y < top of #q − 8 px`. So using search, Plus or the rows never
  wakes it, even in a narrow window where Plus moves under the corner.
  That's the "nervous bar" fear (D3) handled.
- **The pointer leaves the window** (`pointerleave` on the document, or
  the window blurs): it's the same as leaving the zone, hold then fall.
- **Cost:** one `pointermove` listener, read once per animation frame,
  one distance check, one class toggle. All the fading is CSS
  transitions. No canvas and no loop at rest.

Sketch:

```
 ┌──────────────────────────────────────────────────────────────┐
 │ ⌂(home lives on other pages)                         ·  ╭─╮  │  ← asleep: nothing
 │                                                  (  120px ) │  ← wake zone (unseen)
 │ - - - - - - - - - - - - - - - - - - - - - - - - - - - - - - -│  ← zone stops at search top
 │              [ 🔍 Search agents          ] [+]               │
 │              row · row · row                                 │
```

### CSS shape (a hint, not the final code)

```
.settings            { opacity: 0;   transition: opacity 1200ms cubic-bezier(.4,0,1,1) 300ms; }
.settings.awake      { opacity: .18; transition: opacity 320ms cubic-bezier(0,0,.2,1); }
.settings:hover,
.settings:focus-visible { opacity: 1; filter: drop-shadow(0 0 6px rgba(216,242,106,.55));
                          transition: opacity 180ms ease, filter 180ms ease; }
.settings:focus-visible { box-shadow: 0 0 0 1px rgba(216,242,106,.45); }   /* Home's ring */
```

The transition on each state is the way *into* that state, so the rise and
the fall get different timing for free.

### The keyboard

- **Tab order:** search (it has focus on load) → Plus → **Settings** →
  the rows. One Tab from Plus reaches it. Jony confirms the DOM order.
- **On focus:** Lit at once (180 ms), with Home's 1 px ring. It stays Lit
  for as long as it has focus, wherever the pointer is.
- **On blur:** it falls to Awake if the pointer is in the zone, else it
  holds and then falls to Asleep.
- Enter or Space opens `/settings`.
- If Eraser keeps **Cmd+,**, it goes straight to `/settings` with no glow
  first (a glow before leaving would only add delay). The "return glow"
  below teaches where the button lives instead.

### Reduced motion

- All transitions are `none`. The states still happen: Asleep 0 → Awake
  .18 → Lit 1 with the static glow. **The 300 ms hold stays** (it's a
  delay, not motion, and it stops flicker).
- The two one-time moments below show as a static .18 for the same time,
  then go off at once, with no fade.

## 2. Two small moments on Home (both rare, both teach the place)

### 2a. The first blink (first launch only)

- **What:** the first time Home is ever shown (a `localStorage` flag, set
  on first sight), **4 s after load** the button swells from 0 to .18 and
  back once, in the wander shine's curve: `sin²`, **2400 ms**. Never
  again. It's also skipped forever once the user has opened Settings.
- **Meaning:** "there's a light up here", said once, the way a firefly
  shows itself at dusk. It covers the people who never move the mouse to
  the top right (D3).
- **Feel:** the user may not even notice it consciously. If they do, it's
  a small "oh".
- **Not when:** the user is typing in search, or the pointer is already
  in the zone. It waits for the next quiet second, or skips if none comes
  within 10 s.
- **Weight:** tiny (one class with a keyframe). **Built by:** Rauno.

### 2b. The return glow (coming home from Settings)

- **What:** landing on Home from `/settings` (by Home or Esc), the button
  starts at **.18** and falls to 0 with the normal 300 ms hold and
  1200 ms fall.
- **Meaning:** "this is the door you came through". Someone who got there
  by Cmd+, or by luck now sees where Settings lives.
- **How it knows:** a `sessionStorage` flag set by the Settings page just
  before it goes home. No referrer parsing.
- **Weight:** tiny (one class on load). **Built by:** Rauno.

## 3. The Settings page: quiet magic, mostly stillness

The page is a desk, not a stage. People come here rarely and with
intent (D1). Nothing moves when it opens, and the text is there at once.

### 3a. The way home

The existing `#home` (top-left, .18 at rest, Lit on hover/focus) and Esc,
through `mountHome`. **On Settings, Home stays at .18 at rest. It doesn't
sleep.** That's on purpose and not a mismatch: on Home the corner light is
optional, but on Settings it's the one way out, so it must always be
findable. Esc while typing saves and goes home (Columbo D5). No glow
plays on the way out.

### 3b. The tabs: one small "you are here" light

- The selected tab has a **6 px lime dot** before its label (`var(--fly)`,
  a soft 4 px halo), the same lime as a lit firefly. It's the selection
  mark, in place of a filled pill. Unselected tabs get no dot.
- **Switching tabs** (when a second tab exists): the dot glides on the
  y axis to the new tab in **180 ms**, ease-out. The content panel
  appears with a **120 ms** fade, with no slide. Reduced: the dot jumps
  and the panel shows at once.
- With only Sketcher there's nothing to switch, so the dot just sits
  there. It costs nothing and is ready for later.
- The tab gets focus like any control, with the app's usual
  `:focus-visible` ring. The dot is not the focus mark.

### 3c. Saving the Instructions: the light that relights

I recommend **saving by itself** (Columbo D1, and our rule "one way to do
each thing"). It saves about 600 ms after the last key, on blur, and in
`mountHome`'s pending step. Jony sets the final numbers. The magic is one
small light next to one word, in one spot under the field:

| State | What shows | Motion |
|---|---|---|
| **Saved** | `● Saved` (lit dot, the word in `--quiet`) | n/a |
| **Typing, not yet saved** | the dot dims to .25, **the word fades out** (so it never says "Saved" while it isn't) | 120 ms |
| **Saved again** | the dot swells back to lit and the word returns | **240 ms** swell, ease-out |
| **Slow save** (over 800 ms) | `● Saving…`, with the dot dim | none |
| **Failed** | no dot. Plain text in the warm error colour: `Not saved. Your text is still here.` · `Try again` | **none** (no magic on errors) |

- **Meaning:** a firefly going dim while you work and lighting again
  once your words are safe. It's the same language as the Home corner:
  lit means here and kept.
- **Feel at the 100th time:** almost nothing, which is right. The dot
  relights at the edge of your vision and you keep typing.
- **Reduced:** the states change at once.
- The field's caret is `var(--fly)`, as in search (reused, zero cost).
- **Leaving while a save fails (Jony's call, replaces mine):** never stop
  the user. Try one last save (keepalive), keep the text as a local
  draft, and go home. The next time Settings opens, the newer draft comes
  back into the field with the failed line. Autosave fires 800 ms after
  the last key, plus on blur, on a tab switch and on leaving. Cmd+S saves
  at once.

### 3d. Back to the original: an undo, never a confirm

- A quiet text button under the field, `Use the original`. It's shown
  only when the text differs from the built-in one.
- After it's pressed: the field holds the original, and the state line
  reads `Original back · Undo` until the next edit. Undo puts their text
  back. No motion. It's a safety net, not a show.

### 3e. The tools list: no magic, on purpose

A fact sheet must look still. No dots, no hover tint, no pointer cursor,
no sequence that lights up on first view. Anything that glows here would
look clickable (D6, behaviour 14). The stillness *is* the message:
"this is just how it is".

## 4. The words

Labels stay plain. The world lives in the microcopy and the light
(`principles/magic-ux/world-and-words.md`). "Keep/Kept" and "Create" are
not used here.

| Where | On screen | Microcopy |
|---|---|---|
| Top-bar button | icon only, `aria-label` / tooltip **Settings** | n/a |
| Page | small quiet heading **Settings** above the tabs; `<title>` `Settings · Agent Creator` | n/a |
| Tab | **Sketcher** | n/a |
| Tab intro (one line) | n/a | `The Sketcher helps you make every agent. Changing it doesn't change agents you've made.` |
| Field label | **Instructions** | `New Sketcher chats use these. A chat that's already going keeps the ones it started with.` (the resume rule, D4) |
| Save state | **Saved** / **Saving…** | dot lit or dim |
| Save failed | **Not saved** | `Your text is still here.` · button `Try again` |
| Back to the original | **Use the original** | after: `Original back · Undo` |
| Tools heading | **Tools** | `What the Sketcher can change in your Sketch. You can't edit these.` |

Tools rows (name plus one line). These are drafts built from the real
`<draft>` keys. Jony matches the file words to the DNA labels on screen:

| key | Name | Line |
|---|---|---|
| `name` | Name | Gives the agent its name. |
| `persona` | Persona | Writes who the agent is: its voice and point of view. |
| `instructions` | Agent instructions | Writes what the agent does: its job, rules and limits. |
| `files` | Files | Sends each of your files to knowledge, instructions, both or neither. |
| `rules` | File rules | Sorts many files at once, by type, folder or a sample. |
| `paths` | Folders | Reads in a folder you name by its full path. |
| `ready` | Ready | Says the agent is ready, so Create appears. |

"Agent instructions" (not "Instructions") keeps the row from being confused
with the Sketcher's own Instructions above it (D8).

**For Columbo:** these new words go into the names table (§6 of
`updates/2026-11-25 FULL-UX - OPEN/magic-merlin.md`), per our rule. I own
only this file, so I didn't edit it.

## 5. Every idea, and the cuts

| # | Idea | Verdict | Why |
|---|---|---|---|
| 1 | Wakes near the pointer (zone 120/150 px) | **Kept** | the core of the brief |
| 2 | Slow afterglow (300 ms hold, 1200 ms fall) | **Kept** | the eye catches it from the side, and it stops flicker |
| 3 | Zone cut off at the search's top | **Kept** | search, Plus and the rows never wake it |
| 4 | Brightness that follows the distance continuously | Cut | it tracks your hand like a control and repaints on every move; two levels are clearer |
| 5 | The first blink, once ever | **Kept** | for people who never go up there |
| 6 | The return glow from Settings | **Kept** | teaches where the door is |
| 7 | Wandering field flies drift toward the corner | Cut | flies that react to the pointer look like controls (wander W1), and it's heavy |
| 8 | A faint visible line or band for the bar | Cut | the brief says invisible; it's chrome |
| 9 | Glow on Cmd+, before going | Cut | it delays the user |
| 10 | A "you are here" dot on the selected tab | **Kept** | one meaningful light, same lime |
| 11 | The dot glides between tabs | **Kept** (dormant) | free until a second tab exists |
| 12 | The panel slides on a tab switch | Cut | movement with no meaning; a 120 ms fade is enough |
| 13 | The save dot dims and relights | **Kept** | an honest kept/not-kept state, in the world's language |
| 14 | "Saved" flashing after every save | Cut | noise (D1) |
| 15 | A firefly flies into the field on save | Cut | spectacle on a moment that repeats |
| 16 | A save sound | Cut | a typing context, and the app is silent |
| 17 | Tools rows light one by one on first view | Cut | it makes an inert list look alive and clickable |
| 18 | The tool the Sketcher last used glows | Cut | needs new data and suggests a control |
| 19 | Calling Settings "Glade", "Lantern" or "Hive" | Cut | needs explaining; labels stay plain |
| 20 | "Lit" or "Glowing" as the saved word | Cut | needs explaining |
| 21 | A lime caret in the field | **Kept** | reused from search, zero cost |
| 22 | "Back to the first light" for the restore | Cut | needs explaining |
| 23 | Soft fade edges on long text | To Jony | a plain "more below" hint, not magic |
| 24 | A failed save glows red | Cut | no magic on errors |
| 25 | A firefly-shaped Settings icon | Cut | needs explaining; a gear or sliders is known |

## 6. For each specialist

- **Jony:** take section 1's table and zone as the top bar spec, and
  confirm the Tab order. Put 2a, 2b and 3a–3e into the states. Choose
  autosave (recommended) and set the delay. Decide what happens when a
  failed save meets a leave (my call is in 3c). Match the tool words to
  the DNA labels. Make sure the dot never doubles as the focus ring.
- **Eraser:** check that the zone can't fire while someone uses search or
  Plus (narrow window too), that the Settings button at 0 really shows
  nothing in pixels, that the first blink happens once at most, and that
  nothing on the tools list moves or tints. Decide on Cmd+,.
- **Rauno (later, from Jony's spec):** one `pointermove` listener per
  frame, CSS transitions only, a `localStorage` flag for 2a and a
  `sessionStorage` flag for 2b. Checks are by pixels in headless Chrome
  and WebKit: asleep shows nothing, awake is faint, Lit is bright, and
  the reduced-motion versions match.
- **Sound:** none anywhere on this feature.

## Assumptions I made

- Settings sits top-right at 12 px, mirroring Home. Nothing else lives up
  there on Home today, so the spot is free.
- The search's top is `--top = max(32px, 12vh)`. In windows under about
  530 px tall it sits above 64 px, and the cut-off (top − 8) could fall
  inside the button. So the cut-off is `max(top of #q − 8, 64 px)`: the
  zone always covers at least the button and its margin. In those very
  short windows Plus can wake the corner. That's acceptable, because
  the app's windows are much taller.
- Autosave is my recommendation, not final. If Jony picks a Save button,
  the dot language still works (dim means unsaved, lit means saved).
