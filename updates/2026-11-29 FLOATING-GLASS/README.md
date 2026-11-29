# 2026-11-29 · Floating glass chat + send firefly

## What changed
- **Real glass.** `#sketcher` is now a near-clear wash (`rgba(232,239,224,.02)`), `backdrop-filter: blur(4px) brightness(1.3)`
  (with `-webkit-` for Tauri's WebKit), and a faint top sheen (.05 → 0) as the edge highlight. Before, the 24px blur turned the
  fireflies behind it into one flat green, which looked like a solid panel. Messages keep their own dark ink (`rgba(6,9,6,.8)`), so text stays AA.
- **Send firefly.** It no longer bakes its path at send time. Each frame it aims at the new 'you' bubble where it is now
  (a scroll or a new line mid-flight can't leave it off path), on a gentle 10px arc with an ease-in-out pace (220–380 ms).
  On landing it snaps onto the bubble's centre and pops with one small flash (180 ms). The bubble grows out of that spot:
  a circle opens from its centre (220 ms) while its tint settles. Reduce Motion: nothing flies, no pop, no grow.

## Proof (browser, same page the app packs)
- `glass/chromium-glass.png`: the fireflies show through the pane as soft glows. `checks/glass-scene.cjs` measures the light spread
  under the pane against the bare scene: Chrome 2.1 vs 1.99, WebKit 2.31 vs 1.93, a solid pane 0.12. ALL PASS.
- `send-firefly/*-in-flight.png`: the bubble growing out of the landed dot. `checks/chat-glitch-probe.cjs`
  tracks the dot and the bubble every frame. The last dot frame is 0 px from the bubble's centre (Chrome and WebKit), it pops,
  the bubble blooms, no frame-to-frame jump, nothing flies under Reduce Motion. ALL PASS.
- `npm test`: 420 tests, 418 pass, 0 fail, 2 skipped.

## Real installed app
`npm run start:app` rebuilt the Mac app from main (3aeb7c1), installed it into /Applications and opened it.
**Not captured:** a screenshot of the real window needs macOS Screen Recording permission
(`screencapture`: "could not create image from display"). The user chose to skip granting it, so these shots come from
Chrome (which paints backdrop blur the same way) and Playwright WebKit, not the Tauri window.
