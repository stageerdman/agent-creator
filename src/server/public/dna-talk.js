/* dna-talk.js: F14. On the build screen, once the agent is created and the Sketcher is shut, a barely
 * noticeable box over the field talks to the agent itself. Its answer shows over the DNA, with a quiet
 * "Used ·" line, and the section of each skill or file it used lights once (the same light as a sort).
 * Pure rules first (tested in dna-talk.test.mjs), then the mount. The turn is agent-page.js's streamTalk. */
import { streamTalk, usedLine } from './agent-page.js';
import { renderMarkdown } from './markdown.js';

/* Shown only for a created agent with the Sketcher shut. */
export const showTalk = ({ kept = false, open = false } = {}) => !!kept && !open;

/* What to light for what it used: a skill → its star in Skills; a file → the section holding it
   (Skills when neither Instructions nor Knowledge holds it: talk is given only skill files and
   Knowledge passages). Each once, in order. */
export function usedTargets(used, sections = {}) {
  const out = [], seen = new Set();
  const add = t => { const k = t.section + '|' + (t.skill || ''); if (!seen.has(k)) { seen.add(k); out.push(t); } };
  for (const u of used || []) {
    if (!u || !u.name) continue;
    if (u.kind === 'skill') { add({ section: 'skills', skill: u.name }); continue; }
    const hit = Object.keys(sections).find(s => (sections[s] || []).some(f => f && f.state !== 'removed' && (f.path === u.name || f.name === u.name)));
    add({ section: hit || 'skills' });
  }
  // A lit star already says Skills: the whole section doesn't light too.
  return out.some(t => t.skill) ? out.filter(t => t.skill || t.section !== 'skills') : out;
}

export const LIGHT_MS = 1200, STILL_MS = 400;

export function mountDnaTalk({ doc = document, fetch = window.fetch.bind(window), reduced = false, sections = () => ({}) }) {
  const win = doc.defaultView, $ = s => doc.querySelector(s);
  const form = $('#dna-talk'), box = $('#dna-talk-box'), say = $('#dna-say'), body = say.querySelector('.md'), used = say.querySelector('.used');
  let agent = null, busy = false, locked = null;   // locked: the build's phase while it rests (build-moment §9)
  const open = () => doc.body.classList.contains('sketching');
  const kept = () => !!(agent && agent.draft && agent.draft.status === 'saved');
  function sync() {
    const on = showTalk({ kept: kept(), open: open() });
    form.hidden = !on; say.hidden = !on || !body.childNodes.length;
    const nm = agent && ((agent.draft && agent.draft.name) || agent.name);
    if (on) box.placeholder = locked === 'paused' ? 'Chat rests until the build is finished · Resume above the fireflies'
      : locked ? `Chat rests while ${nm || 'this agent'} is built · back when it's done` : `Talk to ${nm || 'it'}`;
  }
  new win.MutationObserver(sync).observe(doc.body, { attributes: true, attributeFilter: ['class'] });

  function light({ section, skill }) {
    const sec = doc.querySelector(`#menu [data-section="${section}"]`); if (!sec) return;
    const star = skill && [...sec.querySelectorAll('.star')].find(b => b.textContent.trim() === skill);
    const el = star || sec, cls = star ? 'lit' : 'took';
    el.classList.add(cls);
    win.setTimeout(() => el.classList.remove(cls), reduced ? STILL_MS : LIGHT_MS);
  }

  box.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); } });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const message = box.value.trim(); if (!message || busy || locked || !kept()) return;
    busy = true; box.value = ''; used.textContent = ''; say.classList.add('wait');
    body.replaceChildren(doc.createTextNode('…')); say.hidden = false;
    try {
      const r = await streamTalk({ fetch, id: agent.id, message, from: 'test-ground', onText: t => { body.replaceChildren(renderMarkdown(doc, t)); say.classList.remove('wait'); } });
      body.replaceChildren(renderMarkdown(doc, r.say));
      used.textContent = usedLine(r.used);
      usedTargets(r.used, sections()).forEach(light);
    } catch {
      // The words go back in the box, so Enter tries again.
      if (!box.value) box.value = message;
      body.replaceChildren(doc.createTextNode(`Couldn't reach it. Press Enter to try again.`));
    }
    say.classList.remove('wait'); busy = false;
  });

  return {
    /* Every agent the screen gets (open, DNA refresh, rename). */
    set(a) { if (agent && a && a.id !== agent.id) { body.replaceChildren(); used.textContent = ''; } agent = a || null; sync(); },
    setReduced(v) { reduced = !!v; },
    /* The build's phase (null = free): the box keeps its shape, takes no typing, says why. */
    lock(phase) { locked = phase || null; box.readOnly = !!locked; if (locked) box.setAttribute('aria-readonly', 'true'); else box.removeAttribute('aria-readonly'); sync(); },
    info: () => ({ shown: !form.hidden, answer: body.textContent, used: used.textContent, busy }),
  };
}
