# Full UX prototype: Jony's build plan (working notes)

Files I own in src/server/public/: mock-data.js, know-view.js, identity-view.js, icon-mock.js (P7),
characters-mock.js (P11), share-view.js, export-import-mock.js (P6), chat-history-mock.js (P9);
hooks in agent-page.html / agent-page.js / agent-home.html; tests src/server/public/<name>.test.mjs
(npm test = node --test "src/**/*.test.mjs"; no DOM lib: export pure functions, small fake DOM).

**MUST:** add every new module name to `PAGE_MODULES` in src/server/app.mjs (line 26), else /<name>.js 404s.

## Code facts (read once, don't re-read)
- agent-page.html: inline module loads agent (demo: /mock/home/<n> summary rows {id,isDraft,draft{name,status,description},dna}),
  calls face(a) → `logo = createDna(cv,{name:nameOf(a), files:faceFiles(a, demo)})`, rAF loop `logo.draw(t,dt,reduced)`,
  then `mountAgentPage({a, demo, reduced, onRename})`. #logo canvas has aria-hidden; header > canvas#logo,h1#name,p#desc.
  Top bar: `a.top.back` left, `a.top#edit` (Sketcher, right:20px, hidden in demo). #views holds .switch, #profile, #dna, #not-yet, #talk(#talk-log, form#talk-form>textarea#talk-box).
- agent-page.js mountAgentPage({doc,fetch,a,demo,reduced,store,onRename}): line ~106 `mountCapabilities({doc,host:$('#profile'),fetch,base,name,demo,levels:{store,key:'levels.'+id,name:()=>..,reduced}})`;
  line ~132 `mountQuality({doc,host:quality,fetch,base,name,demo})`; demo DNA is plain lists from a.dna (names only). Talk: `if (!canTalk(a)||demo) return` early (Talk hidden in demo). canTalk = a.draft.status==='saved'.
  a.dna items: {name, sizeBytes?, addedAt, ...}; a.knowledge may exist (dnaSections uses knowledge for RAG).
- capability-view.js: refreshCapabilities reads `base+'/capabilities'` → {map,stale}; map = {good:[{text,from:[paths]}],medium,notTrained}.
  capabilityNodes: dl.levels > div.row > dt(label) + dd(p.hint, ul.lines > li(button.chip[data-text], span.yours?, span.from ' · from a, b')). Exports LEVEL_KEYS, LEVEL_LABELS. Building line p.building.
- fireflies-dna.js createDna(canvas,{name,files}) → {draw(t,dt,reduced), notice(reduced), setFiles(files), info}. Look from name hash (makeLook). Files {name,sizeBytes,addedAt,id?,topic?}; topic = folder before '/'.
- Tests: node:test, files src/server/public/*.test.mjs, import pure exports.

## Demo data
/mock/home/<n> (0,1,10,50); ids home-01..; home-01 Marcus, 02 Ines Duarte (learning), 03 Rex Hart, 04 Edie,
05 Doctor Professor Maximilian…, 06 Supercali… (learning), 07 Juno, 08 Maya (draft, no dna), 09 Old Tony, 10 Ada.
dna names generic ('talks 1.mp4', 'books 2.pdf', 'notes 2.md', 'interviews 2.txt') with sizeBytes. No knowledge.
Mock maps: demoMap(a): specific lines per named agent + fallback; each line's `from` = 1-2 names from a.dna
(by index). good 3-4, medium 2-3, notTrained 2. No dna → null.

## Preview mark (FULL-UX 0)
mock-data.js `previewMark(doc, words)` → `<p class="preview"><span class="ring" aria-hidden="true"></span>Preview · words</p>`.
Hollow lime ring, --quiet 12px, static. Words: Identity 'not kept', Share 'no file is made yet',
Import 'sample files', Past talks 'sample talks', Know demo 'sample map'. CSS in agent-page.html and agent-home.html.

## Know
1.1 know-view.js: mountCapabilities only uses host.replaceChildren / host.querySelectorAll → pass a wrapper host
that calls through then runs `after()`. Read the shown map from DOM (`.levels .row` dt label; `.chip[data-text]`;
li with `.yours` = user-moved, skip). Pure: diffMarks(prev, cur) → {text: 'was Good at' | 'new'}. prev read once
at mount from store 'know.<id>'; each draw: if prev non-empty, mark lines (span.moved-mark ' · was X'/' · new'),
chip.moved with animation-delay k*90ms for first 6; save cur only when ≥1 line and no p.building.
CSS keyframe know-lit: 0% quiet, 12% fly, 100% inherit, 1020ms; reduced: color fly, no anim.
1.2 demo: stub fetch: '/capabilities' → {map: demoMap(a), stale:false}; else 404. Pass the stub to mountQuality too.
Preview mark 'sample map' as a sibling before #profile.

## Identity (2.1-2.4)
#logo canvas → tabindex 0, role button, aria-label/title "Change [Name]'s look". Click/Enter/Space opens panel
section#identity after header, hides #views while open (restore). Title "[Name]'s look", mark 'not kept',
4 small canvases (original first, aria-pressed), "Draw three more" (createDna(name+'#'+seed) empty then
setFiles staggered 120ms; reduced: with files). Pick → big face redrawn with that seed name (callback from page).
Traits: 4 ranges Warmth/Edge/Calm/Curiosity → CSS filter/transform on selected + #logo (visible still).
Line "Changes the look only. To change how [Name] talks, use the Sketcher." Close + Esc → focus face; if
changed logo.notice(reduced). 160ms fade (0 reduced). Nothing kept.

## Share (3.1-3.3)
`<a class="top" id="share">Share</a>` left of #edit; for created agents (canTalk) incl. demo. Panel in place:
mark 'no file is made yet'; Travels (lit dot): name, soul, instructions, skills, each file with size, total;
Stays here (dim dot): capability map, quality report, talks + "Only you see these. They stay on this Mac.";
Export → "Would be made: [Name].agent · [total]" + travels dots flash. No download, no fetch.

## Import (3.4-3.5)
agent-home.html: button "Import an agent file" after #rows (needs Columbo's OK). Panel in .list (hide #rows/#quiet):
mark 'sample files', 3 samples: valid (invented editor, 4 files), clash (first agent's name), broken.
Valid: name, face lands, Travels list, "Add to agents" → "Would be added as [Name] · new here". Clash: + "Keep both"
→ "[Name] (2)", "Cancel". Broken: "This file is from an older version and can't be read." + Back. Esc closes.

## Past talks (4.1-4.4)
Line above #talk-log: "This talk · [title]" + button "Past talks". List replaces log; box stays: mark
'sample talks', search "Search past talks", "This talk" first, 8-15 mock talks newest first ("The job offer · Thu").
Filter titles+lines, matched line with <mark>; none → "No talk mentions 'word'.". Open: lines in log look, title
above, form hidden → "Picking up a past talk comes with chat history." + "Back to this talk" → real log, last line
glow 600ms (none reduced), box focus. Talk hidden in demo → 4.4 checked on created agent only.
