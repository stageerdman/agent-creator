/* mock-data.js: every piece of fake data in the prototype, in one place, plus the quiet "Preview" mark.
 * Screens whose backend doesn't exist yet draw from here and never call a missing API.
 * Spec: design/full-ux-build-plan.md, Reports/full-ux-prototype-roadmap.md. Tested in mock-data.test.mjs. */

/* FULL-UX 0. "Preview · <words>": a hollow lime ring and quiet 12px words. Static, one per screen. */
export function previewMark(doc, words) {
  const p = doc.createElement('p'); p.className = 'preview';
  const ring = doc.createElement('span'); ring.className = 'ring'; ring.setAttribute('aria-hidden', 'true');
  p.append(ring, doc.createTextNode('Preview · ' + words));
  return p;
}

/* Know (1.2): a capability map for a demo agent, its lines tied to the agent's own files. */
const MAPS = {
  marcus: { good: ['Stoic advice for a hard morning', 'Turning a worry into one next step', 'Quoting the Meditations in plain words', 'Keeping calm in a long argument'],
    medium: ['Modern workplace politics', 'Giving feedback on writing'], notTrained: ['Medical questions', 'Current events'] },
  ines: { good: ['Portuguese cooking, step by step', 'Fixing a sauce that split', 'Cooking for a crowd on a budget'],
    medium: ['Baking bread', 'Wine pairings'], notTrained: ['Vegan pastry', 'Restaurant business plans'] },
  rex: { good: ['Hard-boiled case notes', 'Spotting the lie in a story', 'Writing a tense interrogation'],
    medium: ['Real police procedure', 'Forensics'], notTrained: ['Legal advice', 'Romance plots'] },
  ada: { good: ['Explaining an algorithm with a picture', 'Reading old math notation', 'Planning a program before writing it', 'Finding the bug in a proof'],
    medium: ['Modern web frameworks', 'Statistics'], notTrained: ['Hardware repair', 'Tax rules'] },
  tony: { good: ['Old-school sales stories', 'Haggling at a market', 'Reading a room'],
    medium: ['Online marketing', 'Spreadsheets'], notTrained: ['Crypto', 'Legal contracts'] },
};
const FALLBACK = { good: ['Answering in its own voice', 'Summing up its notes', 'Telling its favourite stories'],
  medium: ['Questions near its topics', 'Advice for a new situation'], notTrained: ['Things none of its files cover', 'Today’s news'] };

const live = a => ((a && a.dna) || []).filter(f => f && f.name && f.state !== 'removed');
export function demoMap(a) {
  const files = live(a); if (!files.length) return null;
  const n = String((a.draft && a.draft.name) || '').toLowerCase();
  const key = Object.keys(MAPS).find(k => n.includes(k));
  const src = key ? MAPS[key] : FALLBACK;
  let i = 0;
  const from = () => { const k = i++; return files.length > 1 && k % 2 ? [files[k % files.length].name, files[(k + 1) % files.length].name] : [files[k % files.length].name]; };
  const map = {};
  for (const level of ['good', 'medium', 'notTrained']) map[level] = src[level].map(text => ({ text, from: level === 'notTrained' ? [] : from() }));
  return map;
}

/* A fetch for demo pages: the capability map answers from demoMap; everything else is simply not there. */
export const demoFetch = a => async url => String(url).endsWith('/capabilities')
  ? { ok: true, status: 200, json: async () => ({ map: demoMap(a), stale: false }) }
  : { ok: false, status: 404, json: async () => null };

/* Identity (2.3): four looks for the face. Each 0..1, 0.5 = the agent as it is. */
export const TRAITS = [
  { key: 'warmth', label: 'Warmth' },
  { key: 'edge', label: 'Edge' },
  { key: 'calm', label: 'Calm' },
  { key: 'curiosity', label: 'Curiosity' },
];

/* Import (3.4): three sample agent files. clashName: the first agent already here, so one sample clashes. */
export function importSamples(clashName = 'Marcus') {
  return [
    { id: 'valid', file: 'Wren Calloway.agent', name: 'Wren Calloway', soul: 'A patient film editor who cuts for feeling first.',
      files: [{ name: 'cutting-notes.md', sizeBytes: 48200 }, { name: 'interviews/wren-1.txt', sizeBytes: 120400 }, { name: 'talks/masterclass.mp4', sizeBytes: 812000000 }, { name: 'books/in-the-blink.pdf', sizeBytes: 3400000 }] },
    { id: 'clash', file: clashName + '.agent', name: clashName, soul: 'Another copy of an agent you already have.',
      files: [{ name: 'notes 1.md', sizeBytes: 22000 }, { name: 'books 1.pdf', sizeBytes: 2100000 }] },
    { id: 'broken', file: 'old-export.agent', broken: true },
  ];
}

/* Past talks (4.2): sample talks, newest first. Each { id, title, when, lines: [{ who: 'you'|'it', text }] }. */
const TALKS = [
  ['The job offer', 'Thu', ['I got the offer. Should I take it?', 'What would you regret more in a year: saying yes, or saying no?',
    'Saying no, I think. But the pay is lower than now.', 'Then ask for more. The worst they can say is no.',
    'And if they say no?', 'Then you decide with all the facts. You can always walk away from a number that is wrong for you.']],
  ['A hard morning', 'Wed', ['Everything feels heavy today.', 'Then carry one thing. Which one matters before noon?',
    'The report, I guess.', 'Open it and write one ugly sentence. Heavy days start small.']],
  ['Feedback on my essay', 'Tue', ['Can you read my opening paragraph?', 'The second sentence is the real start. Lead with it.',
    'So cut the first one?', 'Keep it for later. It is a good closing line, just a slow opening.']],
  ['Moving cities', 'Mon', ['Thinking about moving to Lisbon.', 'What are you moving toward, not just away from?',
    'The light, the sea, a slower week.', 'Then spend a month there first, in winter. If you still love it in the rain, go.']],
  ['The argument with Sam', 'Sun', ['Sam and I argued again about money.', 'Agree on the one number first. The rest is easier after.',
    'What number?', 'What you both save each month. Everything else is a detail around it.',
    'He thinks I spend too much on books.', 'Then put books inside the number. Arguments shrink when the limit is shared.']],
  ['Learning to cook', 'Nov 20', ['How do I stop burning garlic?', 'Lower heat, and add it last. It needs seconds, not minutes.',
    'Even for a sauce?', 'Even then. Onions first, garlic in the final minute before the tomatoes.']],
  ['Saying no to a friend', 'Nov 18', ['How do I turn down a wedding invite?', 'Warmly, early, and without a long reason.',
    'Should I send a gift?', 'Yes, something small and personal. It says the no was about the day, not about them.']],
  ['Sleep', 'Nov 15', ['I keep waking up at 4.', 'Write down the thought that wakes you. Then let the paper hold it.',
    'It is usually work.', 'Then end each workday by writing tomorrow’s first task. Give the worry a place to wait.']],
  ['A new habit', 'Nov 11', ['I want to read every day.', 'Ten pages after dinner. Small enough to never skip.',
    'What if I miss a day?', 'Never miss twice. One missed day is an accident; two is a new habit.']],
  ['First talk', 'Nov 3', ['Hello. Who are you?', 'Someone made from a few books and many notes. Ask me anything.',
    'What are you good at?', 'Hard mornings, plain advice and old stories. Less so at today’s news.']],
];
export const pastTalks = () => TALKS.map(([title, when, lines], i) => ({ id: 't' + (i + 1), title, when,
  lines: lines.map((text, k) => ({ who: k % 2 ? 'it' : 'you', text })) }));
