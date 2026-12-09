# Where people meet the Agent Creator logo (research)

Columbo, 2026-12-02. For Merlin (magic), Jony (design) and Eraser (cut review).
Roadmap: `updates/2026-12-02 AGENT-CREATOR-LOGO - OPEN/update v1.md`.

## 1. Summary

Most people will meet the mark **small and in passing**: in the Dock, in the
Cmd-Tab switcher, and as a 16 px glyph in tabs and lists. All of these are
next to Apple's own calm icons. So the mark has to be **one bright shape on a
dark rounded square** that reads in a quarter of a second. Its job is to say
*"someone's thinking, gathered into light"*. It must not say *robot*, *chat*
or *AI sparkle*.

The biggest trap is our own: every agent already has a logo, its **Fireflies
DNA** (a loose cluster of coloured dots). If the app icon looks like that too,
people can't tell the app from one of their agents (§5, W1).

## 2. Scope

**In:** the macOS app icon and the places it shows up, plus the mark on slides
and on a shared agent file. Visual facts from the app as it is on this branch.

**Out:** each agent's own emblem (stays as is), wiring the icon into
`src-tauri/icons/` (it's missing today, see §6), a website favicon set, and
print. Reason: the MVP is a Mac app, and the user sees the icon there first.

**How I scored:** **L** = how likely people are to see the mark here (1–10).
**F** = how often they see it there (1–10). **Size** = the size it really
shows at. When unsure, I picked the lower score.

## 3. Where people meet the logo

| # | Place | Size it shows at | L | F | Reason |
|---|---|---|---|---|---|
| P1 | **macOS Dock** | 48–128 pt (×2 on Retina), often magnified | 10 | 10 | Every open shows it, and most people keep tools they use daily in the Dock. It sits between Finder, Safari and Notes, so it's judged against Apple's calmest icons. |
| P2 | **Cmd-Tab switcher** | ~ 64–128 pt, on a grey glass panel | 8 | 9 | Mac people who know Finder well switch with Cmd-Tab many times a day. It's a quick glance, ~ 300 ms, so the mark must be found by **shape and colour alone**, not detail. |
| P3 | **16 px: menu bar, browser tab, Finder list rows, notifications** | 16 px (32 px on Retina) | 8 | 8 | The prototype and the features page open in a browser tab, Finder list view shows 16 px icons, and run notifications (`run-notify.js`) carry the app icon small. At this size, detail turns to mud. *Note:* the app has no menu bar extra today, so the menu bar itself is rare (L would be 3 there). I merged it into one row with tabs and lists. |
| P4 | **Finder** (Applications, icon view, Launchpad, Spotlight results) | 32–512 pt | 9 | 5 | People see it when they install and when they search "Agent". It's seen less often than the Dock, but it's the first impression, often big. |
| P5 | **Slides and the features page** | large, 256–1024 px, on our dark field | 6 | 4 | The presentation series (`presentation/features/`) and pitch decks show it big next to *Turn a life's work into someone you can ask.* Here the light and the craft can shine. Only some people see it. |
| P6 | **A shared agent file** (the one-file still, *Coming next*) | 16–128 pt as the document's badge | 4 | 3 | Planned, not built. In `feature_04_one-file_2x.png` the agent file carries the **agent's** DNA as its emblem. The app mark would be the small "made with" badge or the file type's owner. That's low today but matters for trust later: it must not compete with the person's emblem. |
| P7 | **About window** | 64–128 pt above the name and version | 3 | 1 | Tauri gives a standard About panel. Few open it, and almost never twice. |

**Sorted by L + F:** Dock (20), Cmd-Tab (17), 16 px places (16), Finder (14),
slides (10), shared file (7), About (4).

**What this means:** the three most-seen places (Dock, Cmd-Tab, 16 px) are all
small and quick. Design for 16 px and the Dock first. Slides are the reward,
not the target.

## 4. Deep dives (the top three)

### P1 · The Dock

- **The moment:** morning, laptop open, coffee. They're about to prepare for a
  call and want to ask Ines what she'd do.
- **The trigger:** "I need her take on this before 10."
- **Thoughts:** *"Where's the… ah, the glowing one."* Then nothing. A good icon
  isn't thought about.
- **Emotions:** a little rushed before, calm when found, nothing after. The
  icon should never be the thing they notice.
- **Expectations:** found in under a second, by colour and shape. It looks like
  it belongs next to Notes and Finder: a full rounded square, one idea, soft
  depth, no text.
- **Success:** their hand goes to it without looking.
- **Friction and fears:** a dark icon on a dark Dock disappears (in dark mode
  the Dock is dark grey, our field is `#0B1410`). A loose spray of dots looks
  like a loading spinner or a broken image. A shape that isn't a full squircle
  looks like an old, unmaintained app.
- **Product insight:** the tile needs a **clear edge or lift** against a dark
  Dock, and **one bright centre** (the firefly gold `#D8F26A`) that pulls the
  eye. The field green alone will vanish.

### P2 · Cmd-Tab

- **The moment:** mid-afternoon, in a document, a question comes up.
- **The trigger:** "What does the book say about this?"
- **Thoughts:** *"Tab, tab… there."* They're reading the row of icons, not the
  names.
- **Emotions:** focused and impatient. Any hesitation costs them a mis-switch.
- **Expectations:** the icon is unique in the row. No other app has our gold
  on dark green.
- **Success:** they let go of the keys on the right icon the first time.
- **Friction and fears:** a mark that looks like ChatGPT, Claude, Gemini or any
  "AI sparkle" app. Many of these users run one already, and the AI CLI under
  our app might be one of them. They'd switch to the wrong one.
- **Product insight:** the **silhouette** must be ours. Test it as a flat
  one-colour shape at 64 px next to the common AI icons. If it can be mistaken
  for one, it fails.

### P3 · 16 px (tabs, Finder lists, notifications)

- **The moment:** a run finished while they were in another app. A
  notification slides in, or they spot the prototype tab among twenty others.
- **The trigger:** the notification, or hunting for the tab.
- **Thoughts:** *"Is that mine? Oh, the build's done."*
- **Emotions:** a small lift when they see it's done. Mild annoyance if they
  have to read the text to know what it is.
- **Expectations:** the same mark as the Dock, just smaller. Not a different
  logo.
- **Success:** they know it by a dot of light and a shape. 16 px is 256 pixels,
  and maybe 3 to 5 of those can carry meaning.
- **Friction and fears:** glow halos smear into a grey blob. Several small dots
  merge into one smudge. Thin strokes vanish. Colour hues (the DNA topic
  colours) become noise.
- **Product insight:** at 16 px the mark must reduce to **one dark tile, one
  bright point and, at most, one simple shape**. Whatever the magic is, it
  must either survive this or drop away cleanly (Merlin's rule).

## 5. What the mark has to say, and what the eye expects

**In one breath:** *A person's thinking, gathered into one calm light you can
talk to.*

It's not about building or tools (people don't care about "creator" mechanics).
It's not about AI. It's about the moment the folder becomes **someone**. The
app's own story already shows this: files fly in as fireflies, gather, and
become a likeness.

**What the eye is used to** (Apple-style app icons on macOS 26 and earlier):

- A full rounded-square tile (squircle). No free shapes and no transparent
  edges.
- One centred object with soft depth: a gentle top light and a soft shadow, and
  no hard outlines.
- No words or letters in the tile (the name already sits under it).
- Calm colour: one or two hues plus white or near-white. Our world fits:
  dark green field plus gold light.
- A light and a dark look (macOS 26 has light, dark, clear and tinted icon
  modes). A mono version must still work when macOS tints it.

**Watch out**

| # | Risk | Why it matters |
|---|---|---|
| W1 | **Looking like an agent's Fireflies DNA** (a loose cluster of coloured dots) | Every agent shows its DNA on Home, on its page and on the shared file. If the app looks the same, "the app" and "an agent" blur. Also the DNA uses many topic hues (`#5ff25f #729cf4 #5ff2d8 #ab65f3…`), which turn to noise small. The app mark should use the **gold** only, and one gathered form, not a scatter. |
| W2 | **A human face**, or anything with eyes or a mouth | Uncanny, and it suggests a real person. Team rule: an abstract likeness, never a face. The app never says *born, alive, soul*, and the mark shouldn't show it either. |
| W3 | **Busy detail that turns to mud at 16 px** | Many dots, thin rings, layered glows and gradients all smear (P3). |
| W4 | **A generic robot, chat bubble or AI sparkle (✦)** | It looks like every other AI app and causes Cmd-Tab mistakes (P2). The ✦ already means **Skills** in the app's menu (`#menu .star`), so it would also double a meaning. |
| W5 | **A dark tile on a dark Dock** | Our field `#0B1410` is almost the Dock's own dark grey. It needs a lit edge or a lighter top. |
| W6 | **Glow as a soft halo only** | Halos look lovely at 1024 px and turn into a grey fog at 32 px. The bright core must carry the mark. The halo is extra. |
| W7 | **Two meanings at once** (e.g. a plus, a folder and a light) | One idea per icon. The + is the "new agent" button inside the app, so a plus in the icon would say "add" rather than "Agent Creator". |

## 6. Visual facts from the app (copy these exactly)

**Palette** (`src/server/public/*.html`, `app-background.css`):

| Token | Hex | Used for |
|---|---|---|
| `--field` | `#0B1410` | The one screen background. The Mac window paints the same colour natively (`src-tauri`, `background_color 11,20,16`). |
| `--panel` | `#101A15` | Panels and cards |
| `--line` | `#1E2B24` | Hairlines (the agent page uses `rgba(232,239,224,.12)`) |
| `--fly` | `#D8F26A` | **The firefly gold.** Focus rings, the lit dot, the Build glow. An agent with no files shows one calm dot in this colour (`STILL` in `fireflies-dna.js`). |
| `--text` | `#E6EEE8` | Main text |
| `--quiet` | `#8C9A90` | Quiet text and icons (`#A9B6AC` with Increase Contrast) |
| `--warm` | `#E9B98A` | Warm accent (Settings) |
| `--doubt` / `--fail` | `#E8C872` / `#F2A08C` | Medium confidence and errors. Not for the logo. |
| Firefly core | `rgb(246,255,214)` | The near-white heart of a gold firefly (`firefly-gather.js`) |
| Warm firefly | `rgb(196,232,96)`, core `rgb(236,250,190)` | The second, warmer firefly sprite |
| DNA topic hues | `#5ff25f #729cf4 #5ff2d8 #ab65f3 #62cef2 #5ff29e #7e75f4` | The first 7 topic colours of an agent's DNA (cool arc, hue 110–280°). The agent's colours, not the app's. |

**Font:** the system font. `-apple-system, BlinkMacSystemFont, "SF Pro Text",
"Segoe UI", system-ui, sans-serif`, body 15 px/1.5, antialiased. No web fonts.
If the wordmark needs type (slides, About), it's SF Pro, not a custom face.

**How the firefly glow is drawn** (`fireflies-dna.js` `spriteOf`,
`firefly-gather.js` `sprite`): a radial gradient on a square sprite.

- DNA dot (128 px sprite): centre = the colour mixed 70 % toward white → at
  18 % the colour at .9 alpha → at 42 % at .28 → at 100 % transparent.
- Gold firefly (64 px sprite): core `rgb(246,255,214)` → at 12 %
  `rgba(216,242,106,.85)` → at 32 % `.25` → at 100 % `0`.
- So: **a small near-white hot core, a short gold body, and a fast-fading
  halo.** In CSS the same light is `box-shadow`/`drop-shadow` with
  `rgba(216,242,106,.45–.6)` at 4–8 px blur, and a text glow of
  `0 0 6px rgba(216,242,106,.55), 0 0 18px rgba(216,242,106,.22)`.
- **The flash:** rises in 120 ms (ease-out) and falls over 900 ms (ease-in),
  1020 ms in all. It's the real firefly rhythm, used everywhere.

**How the abstract likeness (the "AI-soul") is drawn** (`fireflies-dna.js`):

- The agent's face is made of its own files: **one dot per started MB, up to
  60 dots**, placed on a **golden-angle spiral** (`r = 10·√(i+.5)`, angle
  `i · 2.39996` rad + a seed). It looks like a sunflower head.
- Dot radius 2.5–6 px in a 56 px box, never below 2 px. Dots never touch
  (gap .25 px). The cluster is slightly squashed (`.8–.92`) and tilted by the
  agent's name, so every agent has its own outline.
- Each file blinks on its own beat (2.4–3.4 s), and files added close together
  blink together.
- Reduce Motion: no blink, no drift.
- Words: the app never calls it a soul. In copy it's the agent's **face** or
  **Fireflies DNA**.

**Other marks already in the app** (don't reuse their meaning):
`+` = new agent (it folds into a firefly on click, `firefly-gather.js`).
✦ = Skills. Book = Knowledge. `>_` = Skills/Instructions menu icons. The
waiting **ring** of 30 fireflies on `/new` (`firefly-orbit.js`) = "gathering,
not built yet".

**The Mac app has no icon file yet:** `src-tauri/tauri.conf.json` points at
`icons/icon.png` and `icons/icon.icns`, but neither is in git.

## 7. Key insights

1. **Design for the Dock and 16 px first.** Three of the four most-seen
   places are small and quick.
2. **Gold on dark green is our silhouette.** No AI app in a typical Cmd-Tab row
   uses it. Keep the gold `#D8F26A` as the one bright point.
3. **The app is where agents come from, so it's not an agent.** The mark
   should be one gathered light (the moment many become one), not a scatter of
   coloured dots like the DNA.
4. **The hot core carries the mark, and the halo is a bonus.** It's how our
   fireflies are drawn anyway.
5. **Lift the tile off a dark Dock** with a lit edge or a lighter top.

## 8. Open questions (assumptions marked)

- *Assumption:* the macOS app icon is the main deliverable, and a website
  favicon can reuse the 16/32 PNGs. Not checked with the user.
- Does the mark need macOS 26 "clear/tinted" modes now, or is a mono SVG
  enough for this stage? I'd say mono is enough for now (lower bar).
- Will the shared agent file (P6) show the app badge at all? It's planned, so
  the decision can wait. The mark just shouldn't block it.

## Sources

- `src/server/public/agent-home.html`, `new-agent.html`, `agent-page.html`,
  `settings.html`, `app-background.css`: palette and font
- `src/server/public/fireflies-dna.js`, `firefly-gather.js`,
  `firefly-orbit.js`: glow, flash, the DNA likeness
- `updates/2026-11-26 FIREFLIES-DNA/02-merlin-magic.md`: the firefly world
- `updates/2026-12-01 PRESENTATION - OPEN/update v1.md`: audience and the
  banned words
- `presentation/features/feature_04_one-file_2x.png`,
  `presentation/features/review/columbo.md`: the agent file and its emblem
- `src-tauri/tauri.conf.json`: the missing icon paths
