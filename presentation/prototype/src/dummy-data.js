/* ========================================================================================
   DUMMY DATA: everything the prototype shows that is not the app itself.
   Swap this block to tell another story; the app's pages, styles and motion stay the real ones.
   Words are the app's own; every person here is invented.
   ======================================================================================== */
window.PROTOTYPE_DATA = {
  // The agents already on Home. Each is a life's work: its files, in two or three folders (a folder = a colour in its face).
  agents: [
    { id: 'tomas-varga', name: 'Tomas Varga', description: 'Jazz pianist. Teaches voicings the way his teacher taught him.', daysAgo: 3,
      files: ['lessons/voicings-for-beginners.md', 'lessons/left-hand-shells.txt', 'lessons/rootless-voicings.txt', 'gigs/set-lists-1998-2012.txt',
        'gigs/notes-from-the-blue-room.md', 'letters/to-my-teacher.txt'],
      capabilities: { good: [{ text: 'Left-hand voicings for beginners', from: ['lessons/left-hand-shells.txt'] }],
        medium: [{ text: 'Planning a set list', from: ['gigs/set-lists-1998-2012.txt'] }], notTrained: [{ text: 'Classical repertoire', from: [] }] } },
    { id: 'helen-okafor', name: 'Helen Okafor', description: 'Retired family doctor. Explains a symptom without scaring you.', daysAgo: 9,
      files: ['clinic/how-i-explain-a-headache.md', 'clinic/when-to-worry.txt', 'clinic/waiting-room-questions.txt', 'talks/plain-words-in-medicine.txt',
        'talks/the-ten-minute-visit.md'],
      capabilities: { good: [{ text: 'Explaining a headache in plain words', from: ['clinic/how-i-explain-a-headache.md'] }],
        medium: [{ text: 'When to see a doctor', from: ['clinic/when-to-worry.txt'] }], notTrained: [{ text: 'Doses and prescriptions', from: [] }] } },
    { id: 'rui-matos', name: 'Rui Matos', description: 'Carpenter. Forty years of joints, finishes and mistakes worth avoiding.', daysAgo: 21,
      files: ['joints/dovetails-by-hand.md', 'joints/mortise-and-tenon.txt', 'finishes/oil-or-wax.md', 'finishes/what-the-wood-wants.txt',
        'mistakes/the-table-that-split.txt', 'mistakes/glue-up-panic.md', 'mistakes/measure-once.txt'],
      capabilities: { good: [{ text: 'Cutting dovetails by hand', from: ['joints/dovetails-by-hand.md'] }],
        medium: [{ text: 'Choosing a finish', from: ['finishes/oil-or-wax.md'] }], notTrained: [{ text: 'Power tool safety', from: [] }] } },
  ],
  // What a Talk with one of the agents above answers (any message).
  talkFallback: {
    say: 'Good question. Here is what my notes say about it, in plain words.',
  },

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
    // You → Sketcher (prefilled in the box), and Sketcher's answer.
    ask: 'She coaches negotiation. Make her someone I can ask before a deal.',
    sketch: 'I’ve sketched **Ines Duarte**: calm, slow to answer, never names a number first.',
    buildWhy: 'Build reads her workshops, talks, book and notes so she can answer from them.',
    // What she's good at once built (Capabilities, shown under Create).
    capabilities: {
      good: [{ text: 'Getting the other side to name the first number', from: ['workshops/lisbon-workshop-2019.txt'] },
        { text: 'Staying calm when a deal stalls', from: ['talks/slow-is-a-strategy.txt', 'books/slow-yes.md'] }],
      medium: [{ text: 'Salary talks', from: ['notes/salary-calls.md'] }],
      notTrained: [{ text: 'Legal contract terms', from: [] }],
    },
    // Talk, on her page: the question (prefilled) and her answer with where it came from.
    talk: {
      ask: 'They want my number first. Do I give it?',
      say: 'Not yet. Ask what their budget is built on. The first number sets the room, so let it be theirs.',
      sources: [{ file: 'workshops/lisbon-workshop-2019.txt',
        passage: '…whoever says the first number has drawn the map the rest of you will walk on…' }],
    },
  },
};
/* ======================================= END DUMMY DATA ================================== */
