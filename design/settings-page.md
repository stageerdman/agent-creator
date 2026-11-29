# Settings page and the firefly top bar: spec

Jony, 2026-11-29. Rauno builds from this file alone.
Inputs: `Reports/settings-behaviours.md` (Columbo, D1–D8), Merlin's direction
(sent to Jony on a call, 2026-11-29; `Reports/settings-magic.md` was not
written yet), `design/agent-page.md`, `principles/magic-ux/*`, the roadmap in
`updates/2026-11-29 SETTINGS-PAGE - OPEN/update-plan.md`.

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
| **.18 at rest** for the Settings button (Merlin, the Home button's look) | The brief says invisible, and Home is for picking an agent. At rest it is **0**: no pixels. The glow wakes before the pointer reaches it, which is what makes it findable (D3). |
| A **visible bar** (fill, line, blur) | Only the button is real. The "bar" is an empty, click-through strip. |
| **The gliding tab dot** (Merlin) | There is one tab, so nothing glides. The dot stays still. If a second tab ever ships, it glides 160 ms ease-out (reduced motion: it jumps). |
| **The 600 ms flash on save** (Merlin) | One sign that it's kept is enough. A flash after every pause in typing would be noise (D1). |
| **"Saved. Sketcher uses this from its next answer."** | Not true. A chat that resumes keeps its first instructions (D4). The true line sits above the field all the time instead. |
| **A visible page title "Settings"** | The tab list and the window title already say where you are. The h1 is for screen readers only. |
| **"Not saved yet"** line | Autosave runs about a second after typing stops, so the line would flicker while you type. Not showing anything while typing is the calm state. |
| **A Settings item in the Mac app menu** | It would be a second way in, plus native shell work. Left out (open item for Eraser). |
| **The heading "Tools"** | The Instructions say "You have no tools" (rule 6), right next to the list. The list is called **What it can do**. That is the plain, true name for the same thing (D6). |
| **Hover, cursor, toggles and links on tools** | It is a fact sheet. Nothing about it should invite a click (behaviour 14). |
| **Back link, breadcrumb, close ×** | The way home is the existing `#home` + Esc (brief §3). |

**Kept, and why:**

- **Use the original.** Without it, a user who deletes the `<draft>` format rules breaks every new Sketcher chat and can't get back (D7, watch-out). It shows only when the text differs from the built-in, and it gets **Undo**, not "are you sure?".
- **⌘,** on Home. It presses the same Settings button, exactly like ⌘N presses Plus. It is the Mac habit, and it is the way in for someone who never moves the mouse to the corner (D3). Eraser decides whether it stays.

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
| **Glow reach** | 96 px out from the button's edges, measured as the distance from the pointer to the nearest point of the 40 × 40 box. |

It never covers the search, Plus or rows: the list starts at `--top + 60px` ≥ 92 px, below the button's 52 px. The Mac window has a native title bar, so the top of the page isn't the drag area.

### Opacity and glow

| State | Opacity | Glow (`filter`) | Ring |
|---|---|---|---|
| Rest (pointer > 96 px away, no focus) | **0** | none | none |
| Near (pointer d px from the edge, 0 < d ≤ 96) | `0.6 × (1 − d/96)`, so 0 at 96 px and .6 at the edge | none | none |
| Hover (pointer on the box) | **1** | `drop-shadow(0 0 6px rgba(216,242,106,.55))` | none |
| `:focus-visible` | **1** | same glow | `box-shadow: 0 0 0 1px rgba(216,242,106,.45)` |
| Pressed (`:active`) | 1 | same glow | none |

These match `#home` (`new-agent.html:245-250`), so the two corners speak one language.

### Timing (Merlin)

- **Rise:** `opacity 180ms ease-out`. **Fall:** `opacity 280ms ease-in`. It lights fast and dims slowly, like a firefly. The glow `filter` uses the same timing.
- How: JS sets `--near` (0…0.6) on `#settings` from `pointermove` (listen on `document`, passive, at most once per animation frame). CSS uses `opacity: var(--near)`. When the new value is below the old one, JS adds class `dimming` (the 280 ms ease-in transition). Otherwise it removes it (the 180 ms ease-out transition). `:hover` and `:focus-visible` override with `opacity: 1`.
- `pointerleave` on `document` (the mouse leaves the window) sets `--near: 0`, so it dims in 280 ms.
- It stays lit for as long as it has focus. Mouse focus shows no ring (`:focus-visible` only).
- At page load `--near` is 0 even when the pointer is already in the corner. It wakes on the first `pointermove`. Nothing glows by itself.

### Why 0 at rest, and how it is still found (Eraser fix 2)

Eraser asked for a faint .18 at rest so first-time users can find it. The brief and the goal ask for a bar that is **invisible until the mouse comes near**, so rest stays at **0**. It is never hidden from anyone who reaches for it:

- **Mouse:** it starts lighting 96 px before the pointer arrives, so anyone moving toward the top right corner (where Mac apps keep this) sees it before they get there.
- **Keyboard:** Tab reaches it third (search → Plus → Settings) and `:focus-visible` lights it fully, with the ring. It never needs a hover.
- **Habit:** ⌘, opens it with no mouse at all.
- **Screen readers:** it is always in the accessibility tree as "Settings, link".

If a first-use check (log as assumption in the user model) shows people can't find it, the fallback is Eraser's: .18 at rest, same as `#home`. That is a one-line change (`--near` floor of .18).

### Reduce Motion

`@media (prefers-reduced-motion: reduce)`: there is no ramp and no fade (`transition: none`). Within the 96 px reach it shows at **.6** at once. On hover or focus it shows at **1** with the glow. Outside the reach it is 0. It still shows, it just doesn't move (D3, behaviour 8).

### Keys on Home

- **⌘,** (`metaKey || ctrlKey`, `key === ','`, no Shift or Alt, ignore `e.repeat`) runs `settings.click()`. It goes through the same link as everything else and works even while search has focus. This is the same pattern as ⌘N (`agent-home.html:212`).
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
 │                          ·  Name        Gives the agent its name.    │
 │                          ·  Persona     Writes who the agent is …    │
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
3. **When leaving** (Home click or Esc): `flush()` saves at once (see §3).
4. **When the page is closed or reloaded** (`pagehide`): `fetch(..., { keepalive: true })` sends the last text. A local copy also covers this (point 6).
5. **One request at a time.** If the text changes while a save is in flight, exactly one more save follows, with the newest text. A save whose text matches the last saved text is skipped.
6. **Local safety copy.** Every `input` writes the text to `localStorage['sketcher.instructions.unsaved']`. A successful save removes it. On load, if the copy exists and differs from the server text, the field shows the copy and saves it at once. A reload, a crash or a second press to leave never loses typing.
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
- `ul.tools`: `list-style:none; margin:0; padding:0`. Each `li`: `display:grid; grid-template-columns: 120px 1fr; column-gap:16px; padding: 8px 0 8px 14px; position:relative; border-top: 1px solid var(--line)` (no border on the first). A still 4 px dot `::before` at `left:0; top:1.05em; background: var(--fly); opacity:.6`, with no animation. `.name` is 15/600 `--text`. `.line` is 13/1.45 `--quiet` and wraps, never truncated.
- **Inert:** `cursor: default`, no `:hover` style, no `tabindex`, no input, button, link, `role` or `contenteditable`. Text can be selected. It shows at once with the panel, with no stagger.
- Built from the API's `tools`, which the server makes from the same key list the `<draft>` parser accepts, in this order and with these words:

| key | name | line |
|---|---|---|
| `name` | Name | Gives the agent its name. |
| `persona` | Persona | Writes who the agent is: its voice and character. |
| `instructions` | Instructions | Writes what the agent does: its job, rules and limits. |
| `files` | Files | Sends each file to Knowledge, to Instructions, to both or to neither. |
| `rules` | Rules | Sorts many files at once by type, folder or a random sample. |
| `paths` | Paths | Reads in a folder from your Mac when you give its full path. |
| `ready` | Ready | Says the agent is ready, which offers you Create. |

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
  if (e.key === 'Escape' && !e.isComposing && !e.defaultPrevented) { e.preventDefault(); way.home(); }
});
```

**The one change to `home-button.js`:** `mountHome` gets an optional `flush = () => null`. `home()` becomes
`leaving || (leaving = Promise.resolve().then(flush).catch(() => 'failed').then(r => r === 'failed' ? (leaving = null) : leaveDesign({...}).then(() => go(...))))`.
Agent design passes nothing, so it behaves exactly as today. Add a test for both.

`saver.flush()`:
- Nothing unsaved (or the field is empty) → it resolves at once, and home shows at once.
- Unsaved → it PUTs now and waits at most `LEAVE_WAIT` (1.5 s).
  - OK → home.
  - **Failed or slow → it stays on Settings.** The page shows the "Couldn't save…" state, moves focus to its **Try again**, and the home attempt resets. The user learns about it before they leave (D2).
  - **A second Home or Esc press after a failure goes home anyway.** The text is safe in the local copy, and the next visit saves it (§2, point 6). The user has been told first, inline (Eraser fix 4): the warm line reads "Couldn't save. Your text is still here." and the text never leaves the field.

**Esc while typing in Instructions (Eraser fix 5; do not change):** Esc is never "blur only" and never needs pressing twice in the normal case. It does the same as everywhere on this page: it **saves, then goes home**. It never clears or undoes text. Agent design taught that Esc means home, and a text field that swallows Esc would make people press it again and again (D5). There are two exceptions. While an input method is composing (`isComposing`), Esc belongs to the IME. And while the failure state is showing, the first Esc after the failure is the "second press" above.

---

## 4. Every state, in one place

| Where | State | Result |
|---|---|---|
| Home | Rest | Settings has 0 opacity, no pixels |
| Home | Pointer approaching | rises to at most .6, 180 ms ease-out |
| Home | Hover / focus | 1 + glow (+ ring on focus) |
| Home | Pointer leaves | falls to 0, 280 ms ease-in |
| Home | Reduce Motion | 0 / .6 / 1 steps, no transitions |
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
| Settings | Reload with unsaved local text | the local text shows and saves at once |
| Leaving | Saved / nothing to save | home at once |
| Leaving | Save fails | stay, error, focus Try again; second press goes home |

---

## 5. Keyboard and accessibility

- **Tab order, Home:** search (focused on load) → Plus → Settings → rows. ⌘, presses Settings.
- **Tab order, Settings:** Home → Sketcher tab → Instructions → *Use the original* / *Try again* / *Undo* (when shown). Focus starts in Instructions once it has loaded.
- **Esc** goes home from anywhere on Settings, saving first (§3). **⌘Z / ⇧⌘Z** are the textarea's own undo. Nothing overrides them.
- **Roles:** `role=tablist` (vertical) / `tab` / `tabpanel`, roving tabindex. `#status` is `role=status aria-live=polite`, and the failed line inside it carries `role=alert`. The textarea has a `<label>` and `aria-describedby="help status"`. `#settings` and `#home` have `aria-label`, and their SVGs are `aria-hidden`.
- **Hidden ≠ unreachable:** at 0 opacity `#settings` stays in the tab order and in the accessibility tree. Focus lights it. (Don't use `visibility:hidden` or `display:none`.)
- **Tap targets:** 40 × 40 for `#home` and `#settings`, a 36 px tab height. Quiet text buttons get `padding: 4px 0` and a row height of at least 24 px.
- **Contrast on `#0B1410`:** `--text #E6EEE8` ≈ 15:1, `--quiet #8C9A90` ≈ 6:1, warm error `#E9B98A` ≈ 10:1, lime focus rings ≥ 3:1. Field text on `--panel #101A15` ≈ 14:1.
- **Reduce Motion:** every transition on these two pages is `none`. Nothing else moves.
- **Increase contrast** (`prefers-contrast: more`): the field's inset line goes to `rgba(230,238,232,.3)`, and `--quiet` goes to `#A9B6AC`.
- **Screen reader walk:** "Settings sections, tab list. Sketcher, tab, selected. Instructions, edit text: How the Sketcher helps you make an agent…". "Saved" is announced politely after each save, and a failure is announced at once.

---

## 6. Checks for Rauno (on top of the roadmap's)

- Home pixel check: crop 40 × 40 at the top right at rest. It must be identical to the background (no lit pixels). With the pointer 50 px away, lit pixels appear, and with it 150 px away there are none again after 300 ms.
- A click 30 px left of the button (inside the glow, outside the box) does **not** navigate.
- Settings: type, then press Esc within 100 ms. After the reload of `/settings`, the text is there. With PUT mocked to 500, Esc stays on the page, the warm line shows, the text is unchanged, and a second Esc lands on `/` with the local copy present.
- Clear the field and wait 1 s: no PUT is sent. GET still returns the old text.
- `ul.tools` contains no `a, button, input, textarea, select, [tabindex], [contenteditable], [role]`, and its computed `cursor` is `default`.
- A 200,000-character text: the panel's `scrollHeight` doesn't grow with it, and the field scrolls.

## Open items (for Eraser and Columbo, not blocking the build)

- ⌘, on Home: kept. Eraser confirmed (standard Mac shortcut, no clutter, the button stays the visible way in).
- Eraser's review (2026-11-29): approved once fixes 1–8 are in. 1, 3, 5, 6, 8 applied as asked; 4 was already in and is now stated; 2 and 7 are stated in the spec with the reason I kept 0-at-rest and "empty keeps the last ones" (see §1 and §2 point 7).
- A Mac app menu item "Settings…": not built.
- Whether the `<draft>` format part should be editable at all. For now it is, and *Use the original* is the safety net.
- Whether a draft's Sketcher should pick up new Instructions when its chat starts fresh: a product choice (D4).
