/* Prototype runtime: lets the app's real pages run from one file, with no server.
   - a hash router (#/, #/new, #/agents/ID, #/settings) standing in for the server's pages;
   - __PL / __PH: what the pages' `location` and `history` become (the build swaps the names);
   - localStorage kept per tab (sessionStorage, prefixed), so every new tab starts clean;
   - a fake fetch that answers the app's API from PROTOTYPE_DATA, streams included;
   - the folder pick / drop on New agent gives the sample folder from PROTOTYPE_DATA.pick.
   PAGES is filled in by build.mjs. */
(function () {
  'use strict';
  const D = window.PROTOTYPE_DATA, I = D.ines;
  const realLocation = window.location, realHistory = window.history, ss = window.sessionStorage;

  /* ---------------- routes ---------------- */
  const routeOf = () => { const h = realLocation.hash.replace(/^#/, ''); return h.startsWith('/') ? h : '/'; };
  const split = r => { const q = r.indexOf('?'); return q < 0 ? [r, ''] : [r.slice(0, q), r.slice(q)]; };
  const pathOf = u => { const s = String(u); const at = s.indexOf('#/'); return at >= 0 ? s.slice(at + 1) : s.startsWith('/') ? s : '/' + s; };
  function go(u, replace) {
    const to = '#' + pathOf(u);
    if (to === realLocation.hash || (to === '#/' && !realLocation.hash)) return realLocation.reload();
    if (replace) realLocation.replace(to); else realLocation.hash = to;   // hashchange reloads
  }
  window.addEventListener('hashchange', () => realLocation.reload());
  window.__PL = {
    get pathname() { return split(routeOf())[0]; },
    get search() { return split(routeOf())[1]; },
    get hash() { return ''; },
    get href() { return realLocation.href; },
    set href(u) { go(u); },
    get origin() { return realLocation.origin; },
    assign: u => go(u), replace: u => go(u, true), reload: () => realLocation.reload(),
    toString() { return realLocation.href; },
  };
  window.__PH = {
    replaceState: (s, t, u) => realHistory.replaceState(s, t, u == null ? undefined : '#' + pathOf(u)),
    pushState: (s, t, u) => realHistory.pushState(s, t, u == null ? undefined : '#' + pathOf(u)),
    back: () => realHistory.back(), get length() { return realHistory.length; }, get state() { return realHistory.state; },
  };
  // A plain link to an app page ("/", "/new", "/agents/…") goes through the router.
  window.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]'); if (!a) return;
    const href = a.getAttribute('href'); if (!href || !href.startsWith('/')) return;
    e.preventDefault(); go(href);
  });

  /* ---------------- localStorage: per tab ---------------- */
  const P = 'app:';
  const store = new Proxy({}, {
    get(_, k) {
      if (k === 'getItem') return key => ss.getItem(P + key);
      if (k === 'setItem') return (key, v) => ss.setItem(P + key, String(v));
      if (k === 'removeItem') return key => ss.removeItem(P + key);
      if (k === 'clear') return () => Object.keys(ss).filter(x => x.startsWith(P)).forEach(x => ss.removeItem(x));
      if (k === 'length') return Object.keys(ss).filter(x => x.startsWith(P)).length;
      if (typeof k !== 'string') return undefined;
      const v = ss.getItem(P + k); return v == null ? undefined : v;
    },
    set(_, k, v) { ss.setItem(P + k, String(v)); return true; },
    deleteProperty(_, k) { ss.removeItem(P + k); return true; },
    has(_, k) { return ss.getItem(P + k) != null; },
  });
  try { Object.defineProperty(window, 'localStorage', { get: () => store, configurable: true }); } catch { /* keeps the real one */ }

  /* ---------------- the fake server's state (per tab) ---------------- */
  const DAY = 864e5, iso = t => new Date(t).toISOString();
  const sizeOf = p => 4000 + [...p].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 90000, 7);
  const nameOfPath = p => p.split('/').pop();
  const dnaOf = (paths, state, at) => paths.map(x => {
    const path = typeof x === 'string' ? x : x.path, size = typeof x === 'string' ? sizeOf(x) : x.size;
    return { id: path, name: nameOfPath(path), sizeBytes: size, addedAt: at, topic: path.split('/')[0], state };
  });
  const filesOf = dna => dna.map(f => ({ path: f.id, name: f.name, size: f.sizeBytes, feeds: [], addedAt: f.addedAt }));
  function seed() {
    const now = Date.now();
    return { n: 0, agents: D.agents.map(a => {
      const at = iso(now - a.daysAgo * DAY), dna = dnaOf(a.files, 'processed', at);
      return { id: a.id, isDraft: false, createdAt: at, updatedAt: at, built: true, turns: 1,
        sections: Object.fromEntries(dna.map(f => [f.id, 'knowledge'])),
        draft: { name: a.name, persona: '', instructions: '', description: a.description, status: 'saved' },
        sessionId: null, files: filesOf(dna), chat: [], talk: [], look: null, description: a.description, descriptionAuto: '',
        dna, folderCard: null, grants: [] };
    }) };
  }
  const load = () => { try { return JSON.parse(ss.getItem('proto.state')) || seed(); } catch { return seed(); } };
  const save = s => ss.setItem('proto.state', JSON.stringify(s));

  /* ---------------- answers ---------------- */
  const json = (x, status = 200) => new Response(JSON.stringify(x), { status, headers: { 'content-type': 'application/json' } });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const words = t => t.match(/\S+\s*/g) || [t];
  // A server-sent-event stream: steps are [event, data] or a number (a pause, ms).
  function sse(steps) {
    const enc = new TextEncoder(); let i = 0;
    return new Response(new ReadableStream({
      async pull(c) {
        while (i < steps.length && typeof steps[i] === 'number') await wait(steps[i++]);
        if (i >= steps.length) return c.close();
        const [event, data] = steps[i++];
        c.enqueue(enc.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`));
      },
    }), { status: 200, headers: { 'content-type': 'text/event-stream' } });
  }
  const typed = (say, ms = 45) => words(say).flatMap(w => [ms, ['delta', { text: w }]]);
  const row = a => ({ id: a.id, isDraft: a.isDraft, draft: { name: a.draft.name, status: a.draft.status, description: a.draft.description },
    createdAt: a.createdAt, updatedAt: a.updatedAt, dna: a.dna });
  const FEEDS = { 'system-prompt': ['instructions'], knowledge: ['rag'] };
  const view = a => {
    const { built, turns, sections, ...x } = a;
    x.files = a.files.map(f => ({ ...f, feeds: FEEDS[(sections || {})[f.path]] || [] }));
    return x;
  };
  const sectionOf = p => (p.startsWith('notes/') ? 'system-prompt' : 'knowledge');

  async function api(method, path, query, body) {
    const s = load(), find = id => s.agents.find(a => a.id === id);
    let m;
    if (path === '/api/agents' && method === 'GET') return json(s.agents.map(row));
    if (path === '/api/agents' && method === 'POST') {
      const id = 'agent-' + Date.now().toString(36), at = iso(Date.now());
      s.agents.push({ id, isDraft: true, createdAt: at, updatedAt: at, built: false, turns: 0,
        draft: { name: '', persona: '', instructions: '', description: '', status: 'draft' }, sessionId: null, files: [], chat: [], talk: [],
        look: null, description: '', descriptionAuto: '', dna: [], folderCard: null, grants: [] });
      save(s); return json({ id });
    }
    if ((m = path.match(/^\/api\/agents\/([^/]+)(\/.*)?$/))) {
      const a = find(decodeURIComponent(m[1])), rest = m[2] || '';
      if (!a) return json({ error: 'not found' }, 404);
      const named = () => D.agents.find(x => x.id === a.id);
      if (!rest && method === 'GET') return json(view(a));
      if (!rest && method === 'DELETE') { s.agents = s.agents.filter(x => x !== a); save(s); return json({ ok: true }); }
      if (rest === '/files' && method === 'POST') {
        const at = iso(Date.now()), fresh = (body.files || []).filter(f => !a.dna.some(d => d.id === f.path));
        const dna = dnaOf(fresh, 'unprocessed', at); a.dna.push(...dna); a.files.push(...filesOf(dna)); save(s);
        return json({ added: fresh.map(f => f.path), files: filesOf(dna), dna });
      }
      if (rest === '/sources' && method === 'PUT') { await wait(20); return json({ path: query.get('path'), text: 'ok', embeds: [] }); }
      if (rest === '/draft' && method === 'PUT') { Object.assign(a.draft, body); if (body.description != null) a.description = body.description; save(s); return json(a.draft); }
      if (rest === '/leave' && method === 'POST') return json(row(a));
      if (rest === '/stop' && method === 'POST') return json({ ok: true });
      if (rest === '/save' && method === 'POST') { a.draft.status = 'saved'; a.isDraft = false; a.updatedAt = iso(Date.now()); save(s); return json(view(a)); }
      if (rest === '/system-prompt' && method === 'PUT') { a.draft.instructions = body.text || ''; save(s); return json({ text: a.draft.instructions, parts: [] }); }
      if (rest === '/system-prompt') return json({ text: a.draft.instructions || '', parts: [] });
      if (rest === '/knowledge/sources' && method === 'GET') return json({ sources: a.dna.filter(f => (a.sections || {})[f.id] === 'knowledge')
        .map(f => ({ path: f.id, name: f.name, size: f.sizeBytes, state: f.state })) });
      if (/^\/workflows\/[^/]+$/.test(rest) && method === 'GET') return json({ state: a.built ? 'built' : 'ready' });
      if (rest === '/knowledge') return json({ text: a.dna.filter(f => (a.sections || {})[f.id] === 'knowledge').map(f => f.id).join('\n') });
      if ((m = rest.match(/^\/sections\/([^/]+)\/files$/))) {
        const sec = decodeURIComponent(m[1]); a.sections = a.sections || {};
        if (method === 'POST') { (body.files || []).forEach(f => { a.sections[f.path] = sec; }); save(s); }
        return json({ files: a.dna.filter(f => a.sections[f.id] === sec).map(f => ({ path: f.id, name: f.name, size: f.sizeBytes, state: f.state })) });
      }
      if (rest === '/skills') return json({ skills: [] });
      if (rest === '/grants') return json({ grants: [] });
      if (rest === '/quality') {
        const n = a.dna.length, done = a.built ? n : 0;
        return json({ files: [], persona: null, progress: { files: n, readable: done, learned: done, scored: 0 }, stale: false, builtAt: null });
      }
      if (rest === '/capabilities' && method === 'GET') return json({ map: named() ? named().capabilities || null : a.mapped ? I.capabilities : null, stale: !named() && !!a.turns && !a.mapped });
      if (rest === '/capabilities/build') { a.mapped = true; save(s); }
      if (rest === '/capabilities/build') return sse([400, ['done', { map: named() ? named().capabilities || {} : I.capabilities }]]);
      if (rest === '/build' && method === 'GET') return json({ state: a.built ? 'built' : 'ready' });
      if (rest === '/build/stop') return json({ ok: true });
      if (rest === '/build' && method === 'POST') return buildRun(s, a);
      if (rest === '/chat' && method === 'POST') return chatTurn(s, a, body.message || '');
      if (rest === '/talk' && method === 'POST') return talkTurn(a, body.message || '');
    }
    if (path === '/api/sketcher/instructions') {
      if (method === 'GET') return json({ text: ss.getItem('proto.sketcher') || 'You help a person make an agent from their files.', isDefault: !ss.getItem('proto.sketcher') });
      if (method === 'PUT') { ss.setItem('proto.sketcher', body.text || ''); return json({ text: body.text || '', isDefault: false }); }
      if (method === 'DELETE') { ss.removeItem('proto.sketcher'); return json({ text: 'You help a person make an agent from their files.', isDefault: true }); }
    }
    if (path === '/api/sketcher/tools') return json([]);
    if (path === '/api/usage') {
      const since = iso(Date.now() - 30 * DAY), zero = { inputTokens: 0, outputTokens: 0, totalTokens: 0, calls: 0, estimatedCalls: 0 };
      return json({ range: query.get('range') || '30d', since, total: zero,
        bySource: { sketcher: zero, 'test-ground': zero, conversations: zero, other: zero }, byAgent: [], byDay: [] });
    }
    console.warn('prototype: no dummy answer for', method, path);
    return json({ error: 'not in the prototype' }, 404);
  }

  function chatTurn(s, a, message) {
    a.turns = (a.turns || 0) + 1;
    a.chat.push({ role: 'user', text: message });
    if (a.turns > 1) {
      const say = 'Noted. I’ve kept that in how she answers.';
      a.chat.push({ role: 'assistant', text: say }); save(s);
      return sse([...typed(say), ['done', { say, ready: true }]]);
    }
    Object.assign(a.draft, { name: I.name, persona: I.persona, instructions: I.instructions, description: I.description });
    a.description = I.description;
    a.sections = Object.fromEntries(a.dna.map(f => [f.id, sectionOf(f.id)]));
    a.chat.push({ role: 'assistant', text: I.sketch }); save(s);
    return sse([300, ...typed(I.sketch, 60),
      ['draft', { draft: a.draft, changed: ['name', 'persona', 'instructions', 'description'] }],
      ['files', { files: a.files, changed: true }],
      ...a.dna.flatMap(f => [60, ['allocate', { file: f.id, section: sectionOf(f.id) }]]),
      ['build-card', { card: { why: I.buildWhy } }],
      ['ready', { ready: true }],
      ['done', { say: I.sketch, ready: true }]]);
  }

  function buildRun(s, a) {
    const files = a.dna.map(f => ({ path: f.id, name: f.name, kind: 'text', category: sectionOf(f.id) === 'system-prompt' ? 'instructions' : 'knowledge' }));
    a.built = true; a.dna.forEach(f => { f.state = 'processed'; }); save(s);   // the GET after done sees it built
    const steps = [['plan', { files, toDo: files.length, alreadyText: 0 }], 300];
    for (const cat of ['instructions', 'knowledge']) {
      const mine = files.filter(f => f.category === cat);
      steps.push(['category', { category: cat, state: 'building' }]);
      mine.forEach((f, k) => steps.push(['file', { path: f.path, step: 'reading' }], 260, ['file', { path: f.path, step: 'done', level: 'ok' }],
        ['step', { name: cat, done: k + 1, total: mine.length }], 120));
      steps.push(['category', { category: cat, state: 'built' }], 200);
    }
    steps.push(['done', {}]);
    return sse(steps);
  }

  function talkTurn(a, message) {
    const mine = !D.agents.some(x => x.id === a.id);
    const t = mine ? I.talk : { say: D.talkFallback.say, sources: [] };
    a.talk = a.talk || [];
    const used = t.sources.map(x => ({ name: nameOfPath(x.file) }));
    return sse([500, ...typed(t.say, 55), ['done', { say: t.say, used, sources: t.sources }]]);
  }

  const realFetch = window.fetch;
  window.fetch = async function (input, init = {}) {
    const raw = typeof input === 'string' ? input : input && input.url ? input.url : String(input);
    const u = new URL(pathOf(raw), 'http://prototype.local');
    if (!u.pathname.startsWith('/api/')) { console.warn('prototype: no network', raw); return json({ error: 'no network' }, 404); }
    let body = null;
    if (init.body && typeof init.body === 'string') { try { body = JSON.parse(init.body); } catch { body = null; } }
    await wait(30);
    return api((init.method || 'GET').toUpperCase(), u.pathname, u.searchParams, body || {});
  };
  window.fetch.real = realFetch;

  /* ---------------- New agent: the sample folder for a pick or a drop ---------------- */
  function onNew() {
    const input = document.getElementById('folder'), pick = document.getElementById('pick');
    if (!input || !pick) return;
    const sample = D.pick.map(f => ({ name: nameOfPath(f.path), size: f.size, webkitRelativePath: f.path, relativePath: f.path }));
    Object.defineProperty(input, 'files', { get: () => sample, configurable: true });
    input.click = () => setTimeout(() => input.dispatchEvent(new Event('change')), 250);
    window.addEventListener('drop', e => {
      if (document.body.classList.contains('answered')) return;   // after the split the page owns its drops
      e.preventDefault(); e.stopImmediatePropagation(); pick.click();
    }, true);
    window.addEventListener('dragover', e => e.preventDefault(), true);
    // The first message to Sketcher waits in the box, ready to send.
    const box = document.getElementById('sketcher-box');
    if (box && !box.value) box.value = I.ask;
  }
  function onAgent() {
    const box = document.getElementById('talk-box');
    const id = decodeURIComponent(window.__PL.pathname.split('/').pop() || '');
    if (box && !box.value && !D.agents.some(x => x.id === id)) box.value = I.talk.ask;
  }

  /* ---------------- the page ---------------- */
  const PAGES = window.__PROTOTYPE_PAGES__;
  const path = window.__PL.pathname;
  const page = path === '/new' ? 'new' : path.startsWith('/agents/') ? 'agent' : path === '/settings' ? 'settings' : 'home';
  const p = PAGES[page];
  document.addEventListener('DOMContentLoaded', page === 'new' ? onNew : page === 'agent' ? onAgent : () => {});
  document.write('<title>' + p.title + '</title><style>' + PAGES.css + '</style><style>' + p.style + '</style></head><body>' + p.body
    + '<script type="module">' + p.script + '<\/script></body></html>');
})();
