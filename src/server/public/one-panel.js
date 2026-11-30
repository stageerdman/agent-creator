/* one-panel.js (FULL-UX sign-off E2): only one panel open on a page at a time. A panel that opens
 * claims the page; whichever panel held it closes first, so its views come back before the new one hides them.
 * Used by identity-view.js, share-view.js and delete-agent.js. Tested in one-panel.test.mjs. */
const held = new WeakMap();

export function claimPanel(doc, close) {
  const prev = held.get(doc);
  if (prev && prev !== close) prev();
  held.set(doc, close);
}

export function releasePanel(doc, close) {
  if (held.get(doc) === close) held.delete(doc);
}
