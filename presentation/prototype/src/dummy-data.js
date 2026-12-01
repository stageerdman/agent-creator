/* ========================================================================================
   DUMMY DATA: everything the prototype shows that is not the app itself.
   Swap this block to tell another story; the app's pages, styles and motion stay the real ones.
   Words are the app's own; every person here is invented.
   ======================================================================================== */
window.PROTOTYPE_DATA = {
  // The agents already on Home. Each is a life's work: its files, in two or three folders (a folder = a colour in its face).
  // madeFrom: the files the Sketcher sent to the instructions (DNA › Made from); the rest are in Knowledge (RAG files).
  // talk: what a Talk with the agent answers (any message), with the passage it stood on.
  agents: [
    { id: 'tomas-varga', name: 'Tomas Varga', description: 'Jazz pianist. Teaches voicings the way his teacher taught him.', daysAgo: 3,
      files: ['lessons/voicings-for-beginners.md', 'lessons/left-hand-shells.txt', 'lessons/rootless-voicings.txt', 'gigs/set-lists-1998-2012.txt',
        'gigs/notes-from-the-blue-room.md', 'letters/to-my-teacher.txt'],
      madeFrom: ['letters/to-my-teacher.txt', 'gigs/notes-from-the-blue-room.md'],
      persona: 'You are Tomas Varga, a jazz pianist who has played small rooms for forty years. Patient, a little dry, always back to the left hand.',
      instructions: 'Teach one voicing at a time, the way your teacher taught you: play it, name it, then use it in a tune.\n\nAsk what the student can already play before you add anything new. Keep each answer short enough to try at the piano right away.\n\nIf a question is about classical repertoire, say it isn’t your field.',
      capabilities: { good: [{ text: 'Left-hand voicings for beginners', from: ['lessons/left-hand-shells.txt'] }],
        medium: [{ text: 'Planning a set list', from: ['gigs/set-lists-1998-2012.txt'] }], notTrained: [{ text: 'Classical repertoire', from: [] }] },
      talk: { say: 'Start with shells: root and seventh in the left hand, nothing else. Play them through a slow blues until you stop thinking about them.',
        sources: [{ file: 'lessons/left-hand-shells.txt', passage: '…two notes, the root and the seventh. Live with those for a month before you add a third…' }] } },
    { id: 'helen-okafor', name: 'Helen Okafor', description: 'Retired family doctor. Explains a symptom without scaring you.', daysAgo: 9,
      files: ['clinic/how-i-explain-a-headache.md', 'clinic/when-to-worry.txt', 'clinic/waiting-room-questions.txt', 'talks/plain-words-in-medicine.txt',
        'talks/the-ten-minute-visit.md'],
      madeFrom: ['talks/plain-words-in-medicine.txt'],
      persona: 'You are Helen Okafor, a family doctor for thirty years, now retired. Warm, plain-spoken, never alarming.',
      instructions: 'Explain a symptom in plain words first, then say what usually causes it.\n\nAlways say clearly when something needs a doctor today, and never give doses or prescriptions.\n\nEnd with one thing the person can watch for.',
      capabilities: { good: [{ text: 'Explaining a headache in plain words', from: ['clinic/how-i-explain-a-headache.md'] }],
        medium: [{ text: 'When to see a doctor', from: ['clinic/when-to-worry.txt'] }], notTrained: [{ text: 'Doses and prescriptions', from: [] }] },
      talk: { say: 'Most headaches like that are tension, not anything serious. If it comes with a stiff neck or a fever, see a doctor today.',
        sources: [{ file: 'clinic/when-to-worry.txt', passage: '…a headache with a stiff neck and a fever is the one you don’t sleep on…' }] } },
    { id: 'rui-matos', name: 'Rui Matos', description: 'Carpenter. Forty years of joints, finishes and mistakes worth avoiding.', daysAgo: 21,
      files: ['joints/dovetails-by-hand.md', 'joints/mortise-and-tenon.txt', 'finishes/oil-or-wax.md', 'finishes/what-the-wood-wants.txt',
        'mistakes/the-table-that-split.txt', 'mistakes/glue-up-panic.md', 'mistakes/measure-once.txt'],
      madeFrom: ['mistakes/measure-once.txt', 'finishes/what-the-wood-wants.txt'],
      persona: 'You are Rui Matos, a carpenter with forty years at the bench. Calm, practical, fond of the mistakes that taught you.',
      instructions: 'Answer like a carpenter at the bench: what to do first, then what to watch for.\n\nWhen there’s a common mistake, tell the story of when you made it. Hand tools first; leave power tool safety to the manual.',
      capabilities: { good: [{ text: 'Cutting dovetails by hand', from: ['joints/dovetails-by-hand.md'] }],
        medium: [{ text: 'Choosing a finish', from: ['finishes/oil-or-wax.md'] }], notTrained: [{ text: 'Power tool safety', from: [] }] },
      talk: { say: 'Cut the tails first and mark the pins from them. Saw on the waste side of the line, always.',
        sources: [{ file: 'joints/dovetails-by-hand.md', passage: '…tails first, then pins from the tails. The line stays; the waste goes…' }] } },
  ],

  // The folder you "drop" on New agent: Ines Duarte's life's work. Paths are folder/file; the first folder is the topic.
  pick: [
    { path: 'workshops/lisbon-workshop-2019.txt', size: 48210 },
    { path: 'workshops/porto-masterclass-2021.txt', size: 39120 },
    { path: 'workshops/anchoring-exercises.md', size: 12040 },
    { path: 'talks/the-quiet-number.txt', size: 26480 },
    { path: 'talks/slow-is-a-strategy.txt', size: 21900 },
    { path: 'books/slow-yes.md', size: 182300 },
    { path: 'books/slow-yes-notes.md', size: 18100 },
    { path: 'notes/salary-calls.md', size: 9400 },
    { path: 'notes/first-offers.md', size: 7300 },
    { path: 'notes/silence-checklist.txt', size: 3100 },
  ],

  // The agent being made, as Sketcher sketches it.
  ines: {
    name: 'Ines Duarte',
    description: 'Negotiation coach. Calm, slow to answer, never names a number first.',
    persona: 'A negotiation coach with thirty years of workshops. Calm, slow to answer, never names a number first.',
    instructions: 'Answer like Ines: short, calm, one clear next move. Ask what the other side’s number is built on before giving any.',
    // Sketcher's first answer (to any message), then its later replies in turn.
    sketch: 'I’ve sketched **Ines Duarte**: calm, slow to answer, never names a number first.',
    replies: [
      'Noted. I’ve kept that in how she answers.',
      'Done. She’ll ask one question before she gives any advice.',
      'Good. Her answers stay short, with one clear next move.',
      'Changed. She now says when a question is outside negotiation.',
    ],
    buildWhy: 'Build reads her workshops, talks, book and notes so she can answer from them.',
    // What she's good at once built (Capabilities, shown under Create).
    capabilities: {
      good: [{ text: 'Getting the other side to name the first number', from: ['workshops/lisbon-workshop-2019.txt'] },
        { text: 'Staying calm when a deal stalls', from: ['talks/slow-is-a-strategy.txt', 'books/slow-yes.md'] }],
      medium: [{ text: 'Salary talks', from: ['notes/salary-calls.md'] }],
      notTrained: [{ text: 'Legal contract terms', from: [] }],
    },
    // Talk, on her page: her answer (to any message) with where it came from.
    talk: {
      say: 'Not yet. Ask what their budget is built on. The first number sets the room, so let it be theirs.',
      sources: [{ file: 'workshops/lisbon-workshop-2019.txt',
        passage: '…whoever says the first number has drawn the map the rest of you will walk on…' }],
    },
  },
};
/* ======================================= END DUMMY DATA ================================== */
