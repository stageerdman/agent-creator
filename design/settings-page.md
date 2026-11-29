# Settings page and the firefly top bar: spec

Jony, 2026-11-29. Rauno builds from this file alone.
Inputs: `Reports/settings-behaviours.md` (Columbo, D1–D8),
`Reports/settings-magic.md` (Merlin: the states, the wake zone, the two Home
moments), `Reports/settings-signoff.md` (Eraser, E1–E12 and round-1 fixes
S1–S8, all applied here), `design/agent-page.md`, `principles/magic-ux/*`,
the roadmap in `updates/2026-11-29 SETTINGS-PAGE - OPEN/update-plan.md`.

Files to build: `src/server/public/agent-home.html` (the top bar),
`src/server/public/settings.html` + `settings.js` (the page), tests in
`settings.test.mjs`, `home-button.test.mjs` (the new `flush`), browser check
`checks/settings-check.cjs`.

## User goals

1. **"Make the Sketcher work the way I want, and don't let me break it."**
   Edit its Instructions, have the edit kept, and have a way back.
2. **"Be there when I reach for it, out of my way the rest of the time."**
   That's the top bar on Home.
3. **"What can it actually do?"** A plain, read-only list.

User model: these serve goal 4 (*adjust the words of the system prompt*),
for the Sketcher's own prompt. A line goes into `design/user-model.md`.

## What I removed, and why

| Removed | Why |
|---|---|
| A **Save button** (Merlin) | Autosave already keeps the text (Notes, the agent's Sketch fields). Two ways to save make people doubt both (D1). We keep one way, autosave, and one quiet word, **Saved**. |
| **"Leave without saving?"** sheet (Merlin) | Leaving always saves first (D2). A confirm here slows the most common step and goes against "nothing blocks without a visible reason". |
| **.18 at rest** for the Settings button (the Home button's look) | The brief says invisible, and Home is for picking an agent. At rest it is **0**: no pixels. It wakes to .18 before the pointer reaches it, which is what makes it findable (D3). |
| **A brightness that tracks the distance** (my round-1 `0.6 × (1 − d/96)`) | A light that follows the hand reads as a control and repaints on every move (Merlin cut #4, Eraser S6). Two levels, Awake .18 and Lit 1, say the same thing calmly. |
| A **visible bar** (fill, line, blur) | Only the button is real. The "bar" is an empty, click-through strip. |
| **The gliding tab dot** (Merlin) | There is one tab, so nothing glides. The dot stays still. If a second tab ever ships, it glides 160 ms ease-out (reduced motion: it jumps). |
| **The 600 ms flash on save** (Merlin) | One sign that it's kept is enough. A flash after every pause in typing would be noise (D1). |
| **"Saved. Sketcher uses this from its next answer."** | Not true. A chat that resumes keeps its first instructions (D4). The true line sits above the field all the time instead. |
| **A visible page title "Settings"** | The tab list and the window title already say where you are. The h1 is for screen readers only. |
| **"Not saved yet"** line | Autosave runs about a second after typing stops, so the line would flicker while you type. Not showing anything while typing is the calm state. |
| **A Settings item in the Mac app menu** | **Cut** (Eraser E2). It would be a second visible way in, plus native shell work; ⌘, already covers the habit. Revisit only if users really can't find Settings. |
| **Dots on the tools rows** (my round 1) | Lime means "lit, live" in this app. Seven lit dots on a fact sheet look like seven switches that are on (behaviour 14, Merlin 3e, Eraser S3). The rows have no mark at all; the hairline between rows is enough. |
| **Blocking the leave when a save fails** (my round 1) | It turned "go home" into three steps (Esc → read → Esc). The local copy already holds every word, so leaving never needs to wait for the server (Eraser S1). |
| **The heading "Tools"** | The Instructions say "You have no tools" (rule 6), right next to the list. The list is called **What it can do**. That is the plain, true name for the same thing (D6). |
| **Hover, cursor, toggles and links on tools** | It is a fact sheet. Nothing about it should invite a click (behaviour 14). |
| **Back link, breadcrumb, close ×** | The way home is the existing `#home` + Esc (brief §3). |

**Kept, and why:**

- **Use the original.** Without it, a user who deletes the `<draft>` format rules breaks every new Sketcher chat and can't get back (D7, watch-out). It shows only when the text differs from the built-in, and it gets **Undo**, not "are you sure?".
- **⌘,** on Home only (**confirmed**, Eraser E1). It presses the same Settings button, exactly like ⌘N presses Plus. It is the Mac habit, and it is the way in for someone who never moves the mouse to the corner (D3). It does nothing on Settings or agent design, and it isn't shown in any tooltip.
- **⌘S / Ctrl+S on Settings** (Eraser E4, S2). Not a second way to save: it only absorbs the reflex, because in a browser it would open "Save page as…". It flushes the same autosave, with no hint and no new state.
- **The first blink and the return glow** (Merlin 2a, 2b). They add no step and no way in, and they show where the door is to people who never move the mouse up there (§1).

---

## 1. The top bar (Home only)

### Markup (in `agent-home.html`, right after the Plus button in DOM order)

```html
<header class="topbar">
  <a id="settings" href="/settings" aria-label="Settings" aria-keyshortcuts="Meta+Comma">
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="2.5"/>
      <path d="M10 2.75v2M10 15.25v2M2.75 10h2M15.25 10h2M4.87 4.87l1.42 1.42M13.71 13.71l1.42 1.42M4.87 15.13l1.42-1.42M13.71 6.29l1.42-1.42"/>
      <circle cx="10" cy="10" r="5.25"/>
    </svg>
  </a>
</header>
```

- It is a **link** (`<a href>`), the same as `#home`. It goes to a page, so ⌘-click opens a new tab in the browser, as on Home rows.
- No `title` tooltip. The icon is a standard gear, and a tooltip would pop up while the button is still glowing in.
- DOM order puts it after Plus, so Tab goes **search → Plus → Settings → rows**. With 50 rows, it would never be reached if it came last.

### Geometry

| | Value |
|---|---|
| `.topbar` | `position: fixed; top: 0; left: 0; right: 0; height: 64px; pointer-events: none; z-index: 3;` No background, border or blur. |
| `#settings` | `position: absolute; top: 12px; right: 12px; width: 40px; height: 40px; border-radius: 10px;` flex-centred, `color: var(--fly)`, `pointer-events: auto`. This mirrors `#home` (12 px from the top left). |
| Icon | 20 × 20 px, stroke 1.5. |
| **Click area** | The 40 × 40 box only. The glow reaches further than you can click (watch-out: "an invisible button that catches clicks"). |
| **Wake zone** | A circle of **120 px** around the button's centre: it wakes inside 120 px and sleeps only past **150 px** (30 px hysteresis, so the edge never flickers). It counts **only while `pointer y < max(top of #q − 8px, 64px)`** (Eraser S5): using search, Plus or the rows never wakes it, even in a narrow window where Plus moves under the corner. The 64 px floor keeps the button and its margin inside the zone in very short windows. |

It never covers the search, Plus or rows: the list starts at `--top + 60px` ≥ 92 px, below the button's 52 px. The Mac window has a native title bar, so the top of the page isn't the drag area.

### Opacity and glow

Three states, two levels. No continuous tracking (Eraser S6, Merlin §1).

| State | When | Opacity | Glow (`filter`) | Ring | Into this state |
|---|---|---|---|---|---|
| **Asleep** | at rest: outside the zone (past 150 px, or below the cut-off), no focus | **0** | none | none | `1200ms cubic-bezier(.4,0,1,1)` after a **300 ms** hold |
| **Awake** | pointer inside the wake zone | **.18** (Home's rest level) | none | none | `320ms cubic-bezier(0,0,.2,1)` (rise) |
| **Lit** | `:hover` or `:focus-visible` | **1** | `drop-shadow(0 0 6px rgba(216,242,106,.55))` | on focus only: `box-shadow: 0 0 0 1px rgba(216,242,106,.45)` | `180ms ease` (opacity and filter) |

Lit and pressed (`:active`) look the same. These match `#home` (`new-agent.html:245-250`): .18 is Home's own rest level, so the two corners speak one language.

### Timing (Merlin, `Reports/settings-magic.md` §1)

```css
#settings            { opacity: 0;   transition: opacity 1200ms cubic-bezier(.4,0,1,1) 300ms; }
#settings.awake      { opacity: .18; transition: opacity 320ms cubic-bezier(0,0,.2,1); }
#settings:hover,
#settings:focus-visible { opacity: 1; filter: drop-shadow(0 0 6px rgba(216,242,106,.55));
                          transition: opacity 180ms ease, filter 180ms ease; }
#settings:focus-visible { box-shadow: 0 0 0 1px rgba(216,242,106,.45); }
```

- The transition on each state is the way *into* it, so the 320 ms rise, the 300 ms hold + 1200 ms fall, and the 180 ms Lit come for free.
- How: one passive `pointermove` listener on `document`, read at most once per animation frame. It does one distance check (to the button's centre) and the y cut-off, then toggles class `awake`. All fading is CSS. No canvas, no loop at rest, no custom property per move.
- `pointerleave` on `document` or window `blur`: the same as leaving the zone (hold, then fall).
- It stays Lit for as long as it has focus, wherever the pointer is. On blur it falls to Awake if the pointer is in the zone, otherwise it holds and falls to Asleep. Mouse focus shows no ring (`:focus-visible` only).
- At page load it is Asleep even when the pointer is already in the corner. It wakes on the first `pointermove`. Nothing glows by itself, apart from the two moments below.

### Two moments on Home (Merlin 2a, 2b)

Both use a class on `#settings`, never a loop. Neither adds a step, a way in or a choice.

**The first blink (once ever).**
- The first time Home is ever shown (`localStorage['settings.blinked']` unset), **4 s after load** the button swells 0 → .18 → 0 once in the wander shine's curve, **sin², 2400 ms** (one `@keyframes` on class `blink`). The flag is set when it plays, so it never plays again.
- **Skipped forever** if Settings has ever been opened (`/settings` sets the same flag on load).
- **Waits for a quiet moment:** not while search has a key typed in the last second, and not while the pointer is in the wake zone or the button has focus. It waits for the next quiet second, and skips (flag set) if none comes within 10 s.
- Reduce Motion: a static .18 for 2400 ms, then 0 at once.

**The return glow (back from Settings).**
- Settings sets `sessionStorage['settings.return'] = '1'` just before it goes home (Home click or Esc). On Home load, if the flag is there, it is removed and `#settings` starts with class `awake` (.18) and drops it on the first frame, so it falls with the normal 300 ms hold and 1200 ms fall. No referrer parsing.
- It is skipped if the pointer is already in the zone (it is Awake anyway).
- Reduce Motion: .18 for 1500 ms (hold + fall time), then 0 at once.
- ⌘, gets no glow on the way *out* (a glow before leaving would only add delay); the return glow teaches where the door is instead.

### Why 0 at rest, and how it is still found (Eraser fix 2)

Eraser asked for a faint .18 at rest so first-time users can find it. The brief and the goal ask for a bar that is **invisible until the mouse comes near**, so rest stays at **0**. It is never hidden from anyone who reaches for it:

- **Mouse:** it wakes to .18 about 100 px before the pointer arrives (the 120 px zone around its centre), so anyone moving toward the top right corner (where Mac apps keep this) sees it before they get there.
- **People who never go up there:** the first blink shows it once, and the return glow shows where the door was.
- **Keyboard:** Tab reaches it third (search → Plus → Settings) and `:focus-visible` lights it fully, with the ring. It never needs a hover.
- **Habit:** ⌘, opens it with no mouse at all.
- **Screen readers:** it is always in the accessibility tree as "Settings, link".

If a first-use check (log as assumption in the user model) shows people can't find it, the fallback is Eraser's: .18 at rest, same as `#home`. That is a one-line change (the base `opacity: .18`).

### Reduce Motion

`@media (prefers-reduced-motion: reduce)`: `transition: none` and no keyframes, but the states still happen: **Asleep 0 / Awake .18 / Lit 1** with the static glow. **The 300 ms hold stays** (it is a delay, not motion, and it stops flicker): leaving the zone keeps .18 for 300 ms, then 0 at once (`#settings { transition: opacity 0s linear 300ms }`; `.awake`, `:hover`, `:focus-visible` get `transition: none`). The two Home moments show as a static .18 (see above). It still shows, it just doesn't move (D3, behaviour 8).

### Keys on Home

- **⌘,** (`metaKey || ctrlKey`, `key === ','`, no Shift or Alt, ignore `e.repeat`) calls `preventDefault()` and runs `settings.click()`. It goes straight to `/settings` with no glow first. It goes through the same link as everything else and works even while search has focus. This is the same pattern as ⌘N (`agent-home.html:212`). Confirmed by Eraser (E1); `aria-keyshortcuts` carries it, no tooltip shows it.
- Search still gets focus on load. The new code doesn't take focus.

### No top bar anywhere else

Only `agent-home.html` has `.topbar` / `#settings`. No other page links to `/settings`, and Settings has no ⌘, of its own (a button never opens the view you're already in).

---

## 2. The Settings page (`GET /settings` → `settings.html`)

Same `<head>` as the other pages: `app-background.css` first, the same `--fly / --text / --quiet / --panel / --line / --font` tokens as `agent-home.html`. Window title: **Settings · Agent Creator**. The ground is solid (`#0B1410`). There is no glass, because nothing floats.

### Layout

```
 ┌──────────────────────────────────────────────────────────────────────┐
 │ [⌂]                                                                  │  #home 12/12, 40×40, .18
 │                                                                      │
 │        ● Sketcher        Instructions                         Saved  │  label row
 │                          How the Sketcher helps you make an agent.   │  help line
 │                          Changes reach new Sketcher chats only;      │
 │                          your agents stay as they are.               │
 │                          ┌─────────────────────────────────────────┐ │
 │                          │ You are the Sketcher. You help the user │ │  textarea
 │                          │ create an AI agent by chatting …        │ │  scrolls inside
 │                          │                                         │ │
 │                          └─────────────────────────────────────────┘ │
 │                          Use the original                            │  only when changed
 │                                                                      │
 │                          What it can do                              │
 │                          Changes it can make to a draft. It can't    │
 │                          open your files or go online.               │
 │                          Name        Gives the agent its name.       │
 │                          ─────────────────────────────────────────── │
 │                          Persona     Writes who the agent is …       │
 │                          …                                           │
 └──────────────────────────────────────────────────────────────────────┘
```

| Part | CSS |
|---|---|
| `body` | `margin:0; height:100%; overflow:hidden; color:var(--text); font:15px/1.5 var(--font); -webkit-font-smoothing:antialiased` |
| `main` | `position:fixed; inset:0; display:grid; grid-template-columns: 176px minmax(0, 680px); column-gap: 48px; padding: 72px 64px 0; box-sizing:border-box;` The left edge at 64 px clears `#home` (12 + 40 + 12). |
| Tab list (`nav`) | column 1, `align-self:start`. |
| Panel | column 2, `overflow-y:auto; overscroll-behavior:contain; padding-bottom:48px; scrollbar-width:thin; scrollbar-color:var(--line) transparent`. The panel scrolls, the page doesn't. |
| Narrow window (< 760 px) | `grid-template-columns: 140px minmax(0,1fr); column-gap: 32px; padding: 72px 24px 0 64px`. |

Type sizes, three in total: **15/600** (labels, tab), **14/1.6** (field text), **13/1.45** (help, status, tool lines, buttons).

### The tab list

```html
<h1 class="vh">Settings</h1>
<nav aria-label="Settings sections">
  <div role="tablist" aria-orientation="vertical">
    <button role="tab" id="tab-sketcher" aria-selected="true" aria-controls="panel-sketcher" tabindex="0">Sketcher</button>
  </div>
</nav>
<section role="tabpanel" id="panel-sketcher" aria-labelledby="tab-sketcher"> … </section>
```

- Tab: `height:36px; padding:0 12px 0 28px; border-radius:8px; font:600 15px/1 var(--font); width:100%; text-align:left; border:0`.
- Selected: `background: rgba(216,242,106,.06); color: var(--text)`, plus a still 6 px lime dot (`::before`, `left:12px`, `background:var(--fly)`, `box-shadow:0 0 6px rgba(216,242,106,.45)`). It is the one firefly on the page, and it marks where you are.
- Unselected (later tabs): `color: var(--quiet)`, no dot, hover `background: rgba(230,238,232,.04)`. Nothing ships unselected now.
- Focus: `:focus-visible { outline: 1px solid rgba(216,242,106,.45); outline-offset: 2px }`.
- Keys: ↑/↓ (and Home/End) move between tabs with a roving tabindex, and the selection follows focus (automatic activation). With one tab they do nothing, and the handler is still there.
- Switching swaps the panel at once, with no fade. Nobody waits.
- **Settings always opens on the Sketcher tab, already selected** (Eraser fix 1). Nobody clicks the only tab. When a second tab ships, the page reopens on the last tab used (`localStorage['settings.tab']`); until then nothing is stored.

### The Sketcher panel, part A: Instructions

```html
<div class="field-head">
  <label for="instructions">Instructions</label>
  <p id="status" role="status" aria-live="polite"></p>
</div>
<p id="help" class="help">How the Sketcher helps you make an agent. Changes reach new Sketcher chats only; your agents stay as they are.</p>
<textarea id="instructions" aria-describedby="help status" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>
<button id="original" type="button" class="quiet-btn" hidden>Use the original</button>
```

- `.field-head`: flex, `justify-content: space-between; align-items: baseline`. Label 15/600 `--text`. Status 13 px, right-aligned, `min-height: 1.45em` so it never moves the layout.
- `.help`: 13/1.45 `--quiet`, `margin: 4px 0 12px`, `max-width: 60ch`.
- `textarea`: `display:block; width:100%; box-sizing:border-box; height: clamp(240px, 56vh, 640px); resize: none; padding: 16px 18px; border:0; border-radius:14px; background: var(--panel); box-shadow: inset 0 0 0 .5px rgba(230,238,232,.08); color: var(--text); font: 400 14px/1.6 var(--font); caret-color: var(--fly); overflow-y:auto; white-space: pre-wrap; overflow-wrap: anywhere; outline:none; transition: box-shadow 160ms ease`.
  - Focus: `box-shadow: inset 0 0 0 .5px rgba(230,238,232,.08), 0 0 0 1px rgba(216,242,106,.38)` (the same as `#name`).
  - Reduce Motion: `transition: none`.
- `.quiet-btn`: `margin-top:10px; padding:4px 0; border:0; background:none; font:13px/1.45 var(--font); color: var(--quiet); cursor:pointer`, hover and focus-visible `color: var(--fly)`, focus ring as on the tab.

#### How and when it saves (the one way)

**It saves by itself. There is no Save button.**

1. **While typing:** each `input` event (re)starts an **800 ms** timer. When it fires, the page saves. It does not save on every key.
2. **When focus leaves the field** (`blur`): it saves at once if anything changed.
3. **When leaving** (Home click or Esc): `flush()` saves at once (see §3). Leaving never waits on a failure.
3a. **⌘S / Ctrl+S** (`metaKey || ctrlKey`, `key === 's'`, no Shift or Alt): `preventDefault()` and the same `saver.flush()`, without leaving. No hint, no toast, no extra state: the status line behaves exactly as for autosave (Eraser E4, S2).
4. **When the page is closed or reloaded** (`pagehide`): `fetch(..., { keepalive: true })` sends the last text. A local copy also covers this (point 6).
5. **One request at a time.** If the text changes while a save is in flight, exactly one more save follows, with the newest text. A save whose text matches the last saved text is skipped.
6. **Local safety copy.** Every `input` writes the text to `localStorage['sketcher.instructions.unsaved']`. A successful save removes it. On load, if the copy exists and differs from the server text, the field shows the copy, the status line shows "Couldn't save. Your text is still here." with **Try again**, and it saves at once; when that save succeeds the line turns to "Saved". A reload, a crash or a failed save on the way home never loses typing.
7. **Empty never saves.** If the field is empty or only whitespace, nothing is sent, and the stored text stays as it is (watch-out). The status line says so at once: "Empty instructions aren't saved. The Sketcher keeps the last ones." No blocking warning (Eraser fix 7). Eraser suggested saving empty as "use the original" instead; I kept "keeps the last ones" because an accidental ⌘A-Delete then loses nothing, and *Use the original* is already one click away.
8. Hand edits win. Nothing ever rewrites the field while it has focus.

#### API (Uncle Bob's part; shapes assumed)

- `GET /api/settings/sketcher` → `{ instructions: string, original: boolean, tools: [{ key, name, line }] }`. `original` is true when nothing is stored, or when the stored text equals the built-in `RULES`.
- `PUT /api/settings/sketcher/instructions` body `{ instructions }` → `200 { original }`. `400` when empty. `413` when over 200,000 characters.
- `DELETE /api/settings/sketcher/instructions` → `200 { instructions: RULES, original: true }`. This removes the stored text.
- Stored at `<data home>/settings/sketcher-instructions.md`, written atomically (temp file + rename). `buildCreatorPrompt()` reads it when it is there and not empty, and otherwise uses `RULES`.

#### States of the Instructions block

| State | Status line (`#status`) | Field | Use the original |
|---|---|---|---|
| **Loading** (until GET answers) | empty | `readonly`, empty, `aria-busy="true"`. No spinner (the local server answers in < 100 ms). If it takes longer than 400 ms, the help line reads "Reading the Sketcher's instructions…" | hidden |
| **Load failed** | empty | **hidden**. In its place: "Couldn't read the Sketcher's instructions." with a quiet-btn **Try again** that GETs again. You can't edit what didn't load, because a save would overwrite the real text. | hidden |
| **Ready, untouched** | empty | the text, caret at the start, scrolled to the top, focused | shown if `original` is false |
| **Typing** | empty. Nothing flickers while you type. | as typed | as before |
| **Saving** (a PUT in flight > 300 ms) | "Saving…" in `--quiet`. Not shown at all for saves that answer within 300 ms, which is nearly all of them (Eraser fix 3). | as typed | as before |
| **Saved** | "Saved", `--quiet`, fades in 180 ms (Reduce Motion: at once). It stays until the next key. | as typed | shown if the text ≠ the built-in (from the PUT reply) |
| **Save failed** (network, 5xx, timeout 5 s) | "Couldn't save. Your text is still here." + quiet-btn **Try again**. Colour `#E9B98A` (warm, AA on `#0B1410`), no glow, no motion. | exactly as typed, focus stays where it was | as before |
| **Too long** (413) | "Too long to save. Keep it under 200,000 characters." | as typed | as before |
| **Empty field** | "Empty instructions aren't saved. The Sketcher keeps the last ones." in `--quiet` | empty | shown |
| **Back to the original** | "Back to the original." + quiet-btn **Undo**, for **10 s** or until the next key in the field, whichever comes first | the built-in text, scrolled to the top | hidden |
| **Undo pressed** | "Saved" | one click puts back the text from before and saves it at once by PUT (no 800 ms wait) | shown |
| **Long text** (e.g. 40,000 words pasted) | normal | scrolls inside the field. The page and panel don't stretch. Lines wrap, so there is no sideways scroll. | normal |

- On error the text is warm and the layout stays the same, with no shake and no red border.
- A failed save tries again by itself on the next `input` or `blur`, so **Try again** is the only extra control, and it shows only in the error state.
- **Undo** and the "Back to the original." line disappear after 10 s or on the next key in the field, whichever comes first. If Undo has focus when it times out, focus moves to the field.
- The status line is the only sign of saving: **Saving…** (only past 300 ms), **Saved**, or the warm failure line. No toast, no dialog, no flash.
- *Use the original* is a DELETE. The text before it is held in memory for Undo, so leaving the page drops the Undo. That is fine: Undo is for the moment right after.

### The Sketcher panel, part B: What it can do

```html
<h2 id="can-do">What it can do</h2>
<p class="help">Changes it can make to a draft. It can't open your files or go online.</p>
<ul class="tools" aria-labelledby="can-do"> <li><span class="name">Name</span><span class="line">Gives the agent its name.</span></li> … </ul>
```

- Section `margin-top: 40px`. `h2` is 15/600 `--text`, `margin:0`. Help as above, `margin: 4px 0 12px`.
- `ul.tools`: `list-style:none; margin:0; padding:0`. Each `li`: `display:grid; grid-template-columns: 120px 1fr; column-gap:16px; padding: 8px 0; border-top: 1px solid var(--line)` (no border on the first). **No mark on the rows**: no `::before`, no dot, no bullet (Eraser S3). `.name` is 15/600 `--text`. `.line` is 13/1.45 `--quiet` and wraps, never truncated.
- **Inert:** `cursor: default`, no `:hover` style, no `tabindex`, no input, button, link, `role` or `contenteditable`. Text can be selected. It shows at once with the panel, with no stagger.
- Built from the API's `tools`, which the server makes from the same key list the `<draft>` parser accepts, in this order and with these words:

| key | name | line |
|---|---|---|
| `name` | Name | Gives the agent its name. |
| `persona` | Persona | Writes who the agent is: its voice and character. |
| `instructions` | Agent instructions | Writes what the agent does: its job, rules and limits. |
| `files` | Files | Sends each file to Knowledge, to Instructions, to both or to neither. |
| `rules` | File rules | Sorts many files at once by type, folder or a random sample. |
| `paths` | Folders | Reads in a folder from your Mac when you give its full path. |
| `ready` | Ready | Says the agent is ready, which offers you Create. |

Names (Eraser S4): **Agent instructions**, not "Instructions", because it sits right under the Sketcher's own Instructions field (D8). I checked "Rules" and "Paths" against the agent page: neither is a label on screen there (the DNA shows Name, Persona, Instructions, Knowledge), so they take Merlin's plain words, **File rules** and **Folders**.

A key the server sends with no words yet shows its key as the name and no line. That way the list can't hide a real ability.

#### States of the list

| State | What shows |
|---|---|
| Loading | The whole section is hidden until the GET answers. No skeleton. |
| Load failed | Hidden. The single "Couldn't read…" line above covers the whole panel. |
| Empty (`tools: []`) | The section stays hidden. "No tools" would be false to the user (D6). |
| Many (e.g. 20) | Every row shows, and the panel scrolls. No cap, no "show more". |
| Long line | It wraps under its line column. The name column stays 120 px, and a long name wraps too. |

---

## 3. The way home

**In one line: flush the autosave (`PUT /api/settings/sketcher/instructions`), then go home.** There is **no `/leave` call** on Settings (Eraser fix 6): the only `/leave` is `POST /api/agents/:id/leave`, which is per agent, and Settings has no agent. `mountHome` is reused for its click/Esc handling and the save-first flush; with `agentId: () => null` its `leaveDesign` step sends nothing. Rauno must not add a Settings leave endpoint.

The same `#home` as agent design, the same markup (`new-agent.html:266`) and CSS (`:245-253`): 12/12, 40 × 40, .18 at rest, 1 with a glow on hover or focus, 180 ms, no transition with Reduce Motion. There is no new control.

Wiring, in `settings.js`:

```js
const way = mountHome({
  link: $('#home'), fetch: window.fetch.bind(window),
  agentId: () => null,                 // no agent here: leaveDesign skips /leave
  flush: () => saver.flush(),          // NEW option, see below
  go: href => location.assign(href),
});
addEventListener('keydown', e => {
  if (e.defaultPrevented || e.isComposing) return;
  if (e.key === 'Escape') { e.preventDefault(); way.home(); }
  else if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 's') { e.preventDefault(); saver.flush(); }
});
```

**The one change to `home-button.js`:** `mountHome` gets an optional `flush = () => null`. `home()` becomes
`leaving || (leaving = Promise.resolve().then(flush).catch(() => null).then(() => leaveDesign({...})).then(() => go(...)))`.
A failed flush never stops the way home. Agent design passes nothing, so it behaves exactly as today. Add a test for both.

`saver.flush()` (Eraser S1, Merlin 3c: **leaving never blocks**):
- Nothing unsaved (or the field is empty) → it resolves at once, and home shows at once.
- Unsaved → it makes **one last save** with `fetch(..., { keepalive: true })` and waits at most `LEAVE_WAIT` (1.5 s).
  - OK → the local copy is removed → home.
  - **Failed or slow → home anyway.** The local copy (§2, point 6) is kept, because it holds every word. The keepalive request may still land after the page is gone; if it does, the next load finds the copy equal to the server text and drops it.
- Before `go('/')`, Settings sets `sessionStorage['settings.return']` (the return glow, §1).
- **Next time Settings opens** with a local copy that differs from the server text: the field shows the copy, the status line shows the warm "Couldn't save. Your text is still here." with **Try again**, and it tries to save at once (§2, point 6). No text is lost and the user is told where it matters: on the page that owns the text.

**Esc while typing in Instructions (do not change):** Esc is never "blur only" and never needs pressing twice. It does the same as everywhere on this page: it **saves, then goes home**, whatever the save does. It never clears or undoes text. Agent design taught that Esc means home, and a text field that swallows Esc would make people press it again and again (D5). The one exception: while an input method is composing (`isComposing`), Esc belongs to the IME.

---

## 4. Every state, in one place

| Where | State | Result |
|---|---|---|
| Home | Asleep (rest) | Settings has 0 opacity, no pixels |
| Home | Awake (inside 120 px, above the search cut-off) | .18, 320 ms rise |
| Home | Pointer over search, Plus or rows | stays Asleep, whatever the distance |
| Home | Lit (hover / focus) | 1 + glow (+ ring on focus), 180 ms |
| Home | Pointer leaves (past 150 px, below the cut-off, or out of the window) | 300 ms hold, then 1200 ms fall to 0 |
| Home | First ever visit | one sin² blink to .18 over 2400 ms, 4 s in, at a quiet moment; never again |
| Home | Back from Settings | starts at .18, then the normal hold and fall |
| Home | Reduce Motion | 0 / .18 / 1 steps with the 300 ms hold, no transitions |
| Settings | Loading | the frame, tab, `#home`; field readonly; list hidden |
| Settings | Load failed | one line + Try again; no field, no list |
| Settings | Ready | text, focus in the field at the start |
| Settings | Opened | Sketcher tab already selected |
| Settings | Typing | no status |
| Settings | Saving > 300 ms | "Saving…" |
| Settings | Saved | "Saved" |
| Settings | Save failed | warm line + Try again; text kept; also kept locally |
| Settings | Too long | the 200,000-character line |
| Settings | Empty field | "Empty instructions aren't saved…" |
| Settings | Changed from the built-in | "Use the original" shows |
| Settings | After Use the original | "Back to the original." + Undo |
| Settings | Long Instructions | scrolls inside the field |
| Settings | Many tools | the panel scrolls |
| Settings | No tools | the section is hidden |
| Settings | ⌘S / Ctrl+S | the same save at once; no hint |
| Settings | Opened with unsaved local text (reload, or a failed save on the way home) | the local text, "Couldn't save. Your text is still here." + Try again, and a save at once |
| Leaving | Any (saved, nothing to save, slow or failed save) | home within 1.5 s; local copy kept if not saved |

---

## 5. Keyboard and accessibility

- **Tab order, Home:** search (focused on load) → Plus → Settings → rows. ⌘, presses Settings.
- **Tab order, Settings:** Home → Sketcher tab → Instructions → *Use the original* / *Try again* / *Undo* (when shown). Focus starts in Instructions once it has loaded.
- **Esc** goes home from anywhere on Settings, saving first and never blocked (§3). **⌘S / Ctrl+S** saves at once, with no hint. **⌘,** does nothing on Settings. **⌘Z / ⇧⌘Z** are the textarea's own undo. Nothing overrides them.
- **Roles:** `role=tablist` (vertical) / `tab` / `tabpanel`, roving tabindex. `#status` is `role=status aria-live=polite`, and the failed line inside it carries `role=alert`. The textarea has a `<label>` and `aria-describedby="help status"`. `#settings` and `#home` have `aria-label`, and their SVGs are `aria-hidden`.
- **Hidden ≠ unreachable:** at 0 opacity `#settings` stays in the tab order and in the accessibility tree. Focus lights it. (Don't use `visibility:hidden` or `display:none`.)
- **Tap targets:** 40 × 40 for `#home` and `#settings`, a 36 px tab height. Quiet text buttons get `padding: 4px 0` and a row height of at least 24 px.
- **Contrast on `#0B1410`:** `--text #E6EEE8` ≈ 15:1, `--quiet #8C9A90` ≈ 6:1, warm error `#E9B98A` ≈ 10:1, lime focus rings ≥ 3:1. Field text on `--panel #101A15` ≈ 14:1.
- **Reduce Motion:** every transition and keyframe on these two pages is `none`; the states and the 300 ms hold stay (§1). Nothing else moves.
- **Increase contrast** (`prefers-contrast: more`): the field's inset line goes to `rgba(230,238,232,.3)`, and `--quiet` goes to `#A9B6AC`.
- **Screen reader walk:** "Settings sections, tab list. Sketcher, tab, selected. Instructions, edit text: How the Sketcher helps you make an agent…". "Saved" is announced politely after each save, and a failure is announced at once.

---

## 6. Checks for Rauno (on top of the roadmap's)

- Home pixel check (headless Chrome and WebKit): crop 40 × 40 at the top right at rest. It must be identical to the background (no lit pixels). With the pointer 50 px from the centre (above the cut-off), faint pixels appear (≈ .18). With it moved to 160 px away, they are still there at 200 ms (the hold) and gone after 1600 ms. Hover: bright pixels. Repeat with Reduce Motion: the same three levels, no in-between frames.
- Hysteresis: at 135 px (between 120 and 150) it does not wake from Asleep, and does not sleep from Awake.
- Cut-off: with the pointer on the search box, on Plus and on the first row, it stays Asleep, also in an 560 px-wide window and a 600 px-tall one.
- Opacity only ever takes the values 0, .18 and 1 at rest (sample `getComputedStyle` while moving the pointer slowly through the zone: no other resting value).
- First blink: with empty `localStorage`, it plays once 4 s after load; a reload doesn't play it again; with `settings.blinked` set by a visit to `/settings`, it never plays. It doesn't play while the pointer is in the zone.
- Return glow: going home from Settings (Home and Esc), the button is at .18 on Home's first frame and at 0 after 1600 ms. Loading Home directly: 0 on the first frame.
- A click 30 px left of the button (inside the wake zone, outside the box) does **not** navigate.
- ⌘, on Home opens `/settings`; on Settings and on agent design it does nothing.
- Settings: type, then press Esc within 100 ms. After the reload of `/settings`, the text is there. **With PUT mocked to 500, Esc lands on `/` within 1.5 s and the local copy is present. Reopening `/settings` shows the local text with "Couldn't save. Your text is still here."** and sends a PUT at once.
- ⌘S (and Ctrl+S) on Settings: `defaultPrevented` is true, one PUT is sent at once, the page stays, and no new element appears.
- `ul.tools li` has no `::before` content (computed `content` is `none`).
- Clear the field and wait 1 s: no PUT is sent. GET still returns the old text.
- `ul.tools` contains no `a, button, input, textarea, select, [tabindex], [contenteditable], [role]`, and its computed `cursor` is `default`.
- A 200,000-character text: the panel's `scrollHeight` doesn't grow with it, and the field scrolls.

## Decided (no longer open)

- **⌘, on Home only: confirmed** (Eraser E1). Nothing on Settings or agent design.
- **Mac app menu item "Settings…": cut** (Eraser E2).
- Eraser's sign-off round 1 (`Reports/settings-signoff.md` §5): S1–S8 all applied in this file. S1 leaving never blocks (§3, §4, §6); S2 ⌘S (§2, §3); S3 no mark on tools rows; S4 Agent instructions, File rules, Folders; S5 the wake-zone cut-off; S6 Asleep 0 / Awake .18 / Lit 1 with Merlin's timing; S7 the first blink and the return glow; S8 these inputs and this list.

## Open items (for Eraser and Columbo, not blocking the build)

- Whether the `<draft>` format part should be editable at all. For now it is, and *Use the original* is the safety net.
- Whether a draft's Sketcher should pick up new Instructions when its chat starts fresh: a product choice (D4).
