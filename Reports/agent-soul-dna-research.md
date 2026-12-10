# How to show an agent's soul/DNA, and how to give it a photo (P11 research)

**Answer in short:** keep the firefly cluster as the one soul mark and let real data drive it. Put the dots where the agent's knowledge sits by meaning (from the knowledge embeddings the app already computes). Add a few bright "stars", one per mental model or value in the persona, each joined by thin lines to the files it came from. For the photo, ship **Upload** first (pick, drop or paste, then crop). **Make** is the existing "Draw three more" sittings. **AI-generate** should come later, through Apple's Image Playground sheet in the Mac app, and stay hidden on Macs that can't run it. Don't add a cloud image API now.

Owner: Elon (research). Next: Magic UX (Columbo → Merlin → Jony → Eraser) turns this into the look.

---

## 1. First principles: what is an agent actually made of?

From the code, each agent is built from four real things. The visual should only show these:

| Ingredient | Where it lives | What's true about it | What the eye could see |
|---|---|---|---|
| **Files** (raw material) | `agent.json` `files`, served as `dna` (`src/creator/files.mjs`) | size, when added, top folder (`topic`) | **already shown**: 1 dot per MB, blink beat from add time, colour from folder (`fireflies-dna.js`) |
| **Knowledge** (RAG) | chunks + 384-number vectors from local all-MiniLM-L6-v2 (`src/creator/knowledge/`) | each chunk has a *position in meaning-space* | **not shown yet**: the real shape of what the agent knows |
| **Persona** (`instructions.md`) | sections: Identity Card, Core Mental Models (≈7), Decision Heuristics, Expression DNA, Values & Anti-patterns, Intellectual Lineage | a handful of named ideas, each researched from sources | **not shown yet**: the few ideas that make it *this* person |
| **Provenance** | instruction parts `{ text, files, by }` (`instructionParts.mjs`); the DNA tab already lights a file row when you hover a part | which files a part came from, or "Written by you" | **only as text** today |

The fascinating bit: the **knowledge has a shape** (two agents about the same subjects would really sit in the same area of meaning-space), and **the persona is a small set of named ideas joined to evidence**. A soul visual that shows both is a true picture of the agent's insides, not decoration.

## 2. Requirements made less dumb

1. **"Show its traits" → don't show made-up numbers.** The Identity panel's sliders (Warmth · Edge · Calm · Curiosity, `characters-mock.js`) only tint the drawing. They don't come from the persona and don't change it. A "soul" you can drag while the agent stays the same isn't a soul. Radar charts of Big-Five guesses made by an LLM have the same problem: confident numbers nobody measured. **Recommendation: delete the trait sliders as a soul input.** Keep tint as a plain look choice, or drop it.
2. **"Photo, custom-made or AI-generated" → three ways, one place.** Most users already have a picture of the person whose material they loaded. Upload covers most cases at zero cost. "Custom made" already exists: the sittings (P7). Only AI-generate is new technology, so it goes last.
3. **"Soul" and "photo" don't compete.** The photo is for *recognising* the agent (lists, chat). The soul is for *understanding* it (DNA tab, Identity panel). One face per spot, never two side by side.
4. **Project rules that bind the design:** no magic on scores, sources or private material (`principles/magic-ux/world-and-words.md`). So the soul moves gently as a whole, but quality scores never glow. Checks look at pixels, not internal state. No dead UI: AI-generate stays hidden where it can't run.

## 3. Recommendation: the soul = "the constellation" (grow the firefly mark)

One object at two zoom levels. Nothing new to learn: it's the same fireflies.

**Small (home list, left side, chat header): unchanged.** Today's cluster, or the photo if there is one.

**Large (DNA tab header and Identity panel): the constellation**
- **Dots placed by meaning.** Each file's dot goes where the average of that file's chunk vectors lands in 2-D. Use one **fixed** projection from 384 to 2 numbers, shared by every agent, worked out once from a generic text sample. Why fixed: (a) a new file never moves the old dots (the cluster's existing rule), (b) agents can be compared, because "a coach" and "a coach" sit in the same area, and (c) it's cheap and deterministic. Folder colour stays until meaning-based colour is proven better.
- **Stars = the persona's named ideas.** One bright star per Core Mental Model and per Value (about 7–12). Each sits at the meaning-centre of the files it came from. Thin, faint lines join a star to those files' dots. Hovering or focusing a star shows its name ("Decisions, not conditions, determine destiny") and lights the same file rows the DNA tab lights today. A part the user wrote by hand is a star with **no lines** (honest: "Written by you").
- **Motion stays as it is.** File beats stay as they are. Stars don't blink: they're the steady part, which reads as "character" against the moving knowledge. Under Reduce Motion everything is still and lit.
- **What it's never used for:** quality scores, private file names on shared views, or anything the agent doesn't actually contain.

**Gap to close first (honest caveat):** today a built part links to *all* the files of that build, not to the exact ones behind each idea. The stars need the persona builder (`src/creator/persona/`) to tag each mental model and value with its source files. The nuwa method already demands three sources per model, so this is a small change to the output shape, not new research. Without it, every star would link to every file, which would be a lie, so it's a must.

**Why this beats the other options**

| Option | Truthful? | Recognisable? | Cost | Verdict |
|---|---|---|---|---|
| **Constellation (above)** | yes: every pixel maps to real data | yes, builds on the mark people know | small to medium: one projection plus a persona output tag | **pick** |
| Aura/gradient from mood (Spotify "Audio Aura" style) | weak: needs a mood guess per agent | pretty, but all agents look alike | small | reject as the soul; maybe a background tint |
| Radar / trait bars | no: invented numbers | low | small | reject |
| Chernoff-style generated faces | no | medium | medium | reject |
| AI-painted "soul portrait" | no: an image model's mood board | high | per-image cost, key, privacy | reject for the soul |

This follows the "data portrait" tradition (MIT Media Lab): a portrait of accumulated data instead of a face. That work also warns about privacy, so the large constellation shows file names only on this Mac and never in Share/Export.

## 4. The photo: Upload, Make, AI-generate

**Upload: build now.**
- Inside the Identity panel ("[Name]'s look"): one **Add a photo…** line. Pick, drag-drop or paste. In the Mac app, the Mac file picker (the same path as `pick-files`).
- Crop to a circle in the browser with a canvas, scale to 512 px, and re-encode as JPEG/WebP. Re-encoding also **strips EXIF** (location, camera data), which matters because the material is private.
- Store it at `<home>/agents/<id>/face.jpg`, next to `agent.json`, never in the repo. Record `look.photo: "face.jpg"` (extend `cleanLook` in `src/creator/look.mjs`). Serve it at `GET /agents/:id/face`. Remove it with an `Undo` line, not a confirm.
- iPhone HEIC: WebKit (the Mac app's web view) decodes it, so the canvas re-encode turns it into JPEG.

**Make: already there.** The sittings ("Draw three more", P7) are the custom-made face. No photo means the firefly cluster is the face, as today. Only the mock flag ("not kept") needs to go: save the chosen seed, which `look.seed` already supports.

**AI-generate: later, Mac app only, through Image Playground.**
- Apple's Image Playground got a new model in 2026 that runs on Private Cloud Compute. It handles any style including photoreal and takes **text concepts plus a source image**. So: pass the persona's Identity Card as concepts and the uploaded photo (if any) as the reference. It costs the user and us nothing beyond the system's own usage limits, needs no key, and Apple says the data isn't stored.
- Catches: the no-UI `ImageCreator` API is **deprecated**, so it has to be Apple's own **sheet** (`ImagePlaygroundViewController` on AppKit). It only shows when `supportsImageGeneration` is true (Apple Intelligence Mac, language, region and setting), so the button is hidden otherwise. The Tauri shell is Rust (`src-tauri/`), so it needs a small Swift bridge (swift-rs, a Swift package with one `@_cdecl` function that presents the sheet and returns a PNG path). Estimate: a focused spike of about a day before committing.
- **Cloud image APIs (GPT Image 2, Gemini Flash Image, FLUX.2): not now.** Roughly 1–7 ¢ per image is fine, but they need a user API key (the project has `secrets: none`), and they send persona text and possibly a real person's photo off the Mac. Revisit only if users without Apple Intelligence ask for it.
- **Real people:** many agents are clones of real people. Uploading their photo is the user's own choice. Generating a **photoreal** likeness of a real person is where trouble starts (consent, look-alikes). Default the generated style to illustration, not photo.

## 5. Order of work (proposal for the P11 roadmap owner)

1. **Upload a photo** (store, serve, crop, Undo). Small. Tests: EXIF gone, 512 px, removal and Undo, the photo shows in the list and chat.
2. **Persona → source tags** per model and value (persona builder output plus parts). Small to medium. Tests: each star's files ⊂ the agent's files, and hand-written parts have none.
3. **Constellation** on the DNA tab and Identity panel: fixed projection (spike first: does a fixed MiniLM→2-D projection separate topics well enough to *see*? Check on the Tony Robbins agent), stars, lines, hover-to-light. Pixel checks in headless Chrome and WebKit, both motion modes.
4. **Delete the trait sliders** as a soul control (or keep them as a plain tint under "Look").
5. **Image Playground sheet** in the Mac app, hidden when unsupported (spike first).

## Sources

- Apple, Image Playground docs and `ImageCreator` (deprecated; macOS 15.4–27): https://developer.apple.com/documentation/imageplayground/imagecreator
- Apple WWDC26 session 375, Image Playground (new model, Private Cloud Compute, sheet API, source image, `supportsImageGeneration`): https://developer.apple.com/videos/play/wwdc2026/375/
- Spotify Engineering, "The Audio Aura Story: Mystical to Mathematical": https://engineering.atspotify.com/2021/12/the-audio-aura-story-mystical-to-mathematical
- MIT Media Lab, Data Portraits (Donath et al.): https://www.media.mit.edu/projects/data-portraits/overview/
- Image API pricing roundup, Aug 2026 (verify on provider rate cards): https://invideo.io/blog/ai-image-model-pricing/
- swift-rs (Rust ↔ Swift bridge used with Tauri on macOS): https://github.com/amodm/swift-rs
- Code read: `src/server/public/fireflies-dna.js`, `identity-view.js`, `characters-mock.js`, `dna-view.js`, `src/creator/look.mjs`, `agentStore.mjs`, `files.mjs`, `instructionParts.mjs`, `knowledge/embedder.mjs`, `.claude/skills/tony-robbins-perspective/instructions.md`
