# LAUNCH-GLASS sign-off (Eraser), round 2

**Overall verdict: NOT SIGNED. All four checks (glass, readability, send firefly, launch flicker) are NOT VERIFIED in the real window. Not verified does not count as a pass.**

Nothing was seen to fail, but nothing was seen at all. The studio is not allowed to capture the screen. I asked the user to grant Screen Recording permission (2026-11-29), and they chose **"Skip, mark not verified"**. The user has since made it a firm rule: the real screen is never captured. So this sign-off stays open until it is redone with offscreen headless checks (see the end), or the user looks at the real window.

## What I checked
- **Build:** main at `ef83a14` ("FLOATING-GLASS proof…"). It includes Rauno's `1d0d08d` (4px glass) and `3aeb7c1` (live-tracked send firefly). My branch is identical to main.
- **How I opened it:** `npm run start:app` (Start). It rebuilt the Tauri release app in 2m 02s, bundled it, installed it to `/Applications/Agent Creator.app` and opened it. After that, I quit and reopened it 3 times (`osascript … quit`, then `open "/Applications/Agent Creator.app"`).
- **The app runs this build:** the `/new` page served by the installed app's own server (port 3517) is byte-identical to `src/server/public/new-agent.html` at `ef83a14` (31,812 bytes). It contains the new glass: `#sketcher { background: rgba(232,239,224,.02); backdrop-filter: blur(4px) brightness(1.3) }` inside the `@supports` block.
- **`scripts/check-mac-install.mjs`:** Spotlight finds the app, there's no Chrome in the bundle or the launch path, the native window is on screen (1200×860 at 255,91), and the page and the demo agents are served. The window screenshot was refused: "could not create image from window".

## The 4 checks

| # | Check | Result | What I saw |
|---|-------|--------|------------|
| 1 | Glass: the page and the fireflies show through the Sketcher chat as soft glows, not solid green or black | **NOT VERIFIED** | The right CSS reaches the app (see above), but I couldn't see a single pixel of the real window. Last round the browser checks also passed while the user saw solid green, so the code alone proves nothing. |
| 2 | Readable: the chat text is easy to read on the glass | **NOT VERIFIED** | Not seen. |
| 3 | Send firefly flies straight to the new message, pops with a small flash, and the message grows out of that spot | **NOT VERIFIED** | Not seen. A firefly path can only be judged on screen, or from a recording. |
| 4 | Launch: no background flicker or flash, over 2–3 opens | **NOT VERIFIED** (the opens themselves PASS) | 3 cold opens. The server answered after 586, 306 and 301 ms. The window came up each time, with no crash and no error. Whether the background flickered: not seen (`screencapture`: "could not create image from display" on all 3). |

**Screenshots / recording:** none. Every capture was blocked by macOS (no Screen Recording permission).

## Back to Rauno
Nothing yet. None of the checks was seen to fail, so I have no defect to hand back. The blocker is permission, not code.

## To finish this sign-off
**User rule (2026-11-29): the real Mac screen is never captured and Screen Recording is never asked for.** `scripts/check-mac-install.mjs` no longer takes a window screenshot. The sign-off goes on this way instead:
1. **Headless WebKit** (Playwright, offscreen, the same engine as the Mac window) against the page the installed app serves (port 3517) at the newest main: shots and a short video of a busy `/new` with the Sketcher glass, the text contrast on it, and a send with the firefly's path traced frame by frame to where the "you" bubble lands. Plus DOM/computed-style checks (`checks/glass-scene.cjs`, `checks/sketcher-chat-check.cjs`).
2. **Launch flicker:** judged headlessly from the first painted frames of a cold page load (background color from the first frame on), plus the shell's window/background settings in the code, and 3 cold opens of the installed app (no crash, no error).
3. **Or the user looks at the real app and reports it**, check by check (1–4 above). For any "no", say what you did, what you expected, what happened and where on screen, and it goes to Rauno as written.

## Side finding (not one of the 4 checks)
`scripts/check-mac-install.mjs` reports **FAIL "bundle is small": 236.9 MB**, against its 20 MB limit (the Tauri bundle is 225.9 MiB). Either the app now packs something big (node and its packages?) or the limit is out of date. Someone in the build lane should decide which, Uncle Bob or whoever owns the Mac shell. It isn't part of this sign-off.
