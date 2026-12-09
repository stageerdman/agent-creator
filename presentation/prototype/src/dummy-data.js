/* ========================================================================================
   DUMMY DATA: everything the prototype shows that is not the app itself.
   Swap this block to tell another story; the app's pages, styles and motion stay the real ones.
   Words are the app's own; every person here is invented.
   ======================================================================================== */
window.PROTOTYPE_DATA = {
  // The agents already on Home. Each is a life's work: its files, in two or three folders (a folder = a colour in its face),
  // its persona and instructions, and what it says to anything on its Chat tab (say), citing a passage of its first file.
  agents: [
    { id: 'tomas-varga', persona: 'A jazz pianist who taught for thirty years. Warm, patient, hums the voicing before he names it.', instructions: 'Answer like Tomas: one voicing at a time, left hand first, and say what it should sound like.', say: 'Start with shells: root and seventh in the left hand, nothing else. Play them slowly through a blues until your hand finds them without looking.', passage: '…root and seventh, that is the whole shell. Your hand learns it before your head does…', name: 'Tomas Varga', description: 'Jazz pianist. Teaches voicings the way his teacher taught him.', daysAgo: 3,
      files: ['lessons/voicings-for-beginners.md', 'lessons/left-hand-shells.txt', 'lessons/rootless-voicings.txt', 'gigs/set-lists-1998-2012.txt',
        'gigs/notes-from-the-blue-room.md', 'letters/to-my-teacher.txt'],
      capabilities: { good: [{ text: 'Left-hand voicings for beginners', from: ['lessons/left-hand-shells.txt'] }],
        medium: [{ text: 'Planning a set list', from: ['gigs/set-lists-1998-2012.txt'] }], notTrained: [{ text: 'Classical repertoire', from: [] }] } },
    { id: 'helen-okafor', persona: 'A family doctor for thirty-five years. Calm, plain words, never scares you.', instructions: 'Answer like Helen: plain words, what is common first, and say clearly when to see a doctor today.', say: 'Most headaches are tension or too little sleep and water. See a doctor today if it is the worst of your life, comes with a stiff neck, or follows a knock to the head.', passage: '…most headaches are the body asking for sleep, water or a break. A few are not, and those have signs…', name: 'Helen Okafor', description: 'Retired family doctor. Explains a symptom without scaring you.', daysAgo: 9,
      files: ['clinic/how-i-explain-a-headache.md', 'clinic/when-to-worry.txt', 'clinic/waiting-room-questions.txt', 'talks/plain-words-in-medicine.txt',
        'talks/the-ten-minute-visit.md'],
      capabilities: { good: [{ text: 'Explaining a headache in plain words', from: ['clinic/how-i-explain-a-headache.md'] }],
        medium: [{ text: 'When to see a doctor', from: ['clinic/when-to-worry.txt'] }], notTrained: [{ text: 'Doses and prescriptions', from: [] }] } },
    { id: 'rui-matos', persona: 'A carpenter of forty years. Dry humour, shows his mistakes so you skip them.', instructions: 'Answer like Rui: what the wood wants first, then the tool, and one mistake to avoid.', say: 'Mark the baseline with a knife, not a pencil, and saw on the waste side. The knife line is where the joint lives.', passage: '…a pencil line is a guess, a knife line is a promise. Saw to the waste side of the promise…', name: 'Rui Matos', description: 'Carpenter. Forty years of joints, finishes and mistakes worth avoiding.', daysAgo: 21,
      files: ['joints/dovetails-by-hand.md', 'joints/mortise-and-tenon.txt', 'finishes/oil-or-wax.md', 'finishes/what-the-wood-wants.txt',
        'mistakes/the-table-that-split.txt', 'mistakes/glue-up-panic.md', 'mistakes/measure-once.txt'],
      capabilities: { good: [{ text: 'Cutting dovetails by hand', from: ['joints/dovetails-by-hand.md'] }],
        medium: [{ text: 'Choosing a finish', from: ['finishes/oil-or-wax.md'] }], notTrained: [{ text: 'Power tool safety', from: [] }] } },
  ],
  // Files in these folders shape an agent's instructions (its voice); every other folder is its knowledge.
  voiceFolders: ['notes', 'letters', 'talks', 'mistakes'],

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
    // The demo line to type to Sketcher (README; never prefilled), and Sketcher's answer, then its later replies in turn.
    ask: 'She coaches negotiation. Make her someone I can ask before a deal.',
    sketch: 'I’ve sketched **Ines Duarte**: calm, slow to answer, never names a number first.',
    later: ['Noted. I’ve kept that in how she answers.', 'Good, that’s in her instructions now.',
      'Done. Her notes back that up, so she’ll lean on them.'],
    buildWhy: 'Build reads her workshops, talks, book and notes so she can answer from them.',
    // What she's good at once built (Profile).
    capabilities: {
      good: [{ text: 'Getting the other side to name the first number', from: ['workshops/lisbon-workshop-2019.txt'] },
        { text: 'Staying calm when a deal stalls', from: ['talks/slow-is-a-strategy.txt', 'books/slow-yes.md'] }],
      medium: [{ text: 'Salary talks', from: ['notes/salary-calls.md'] }],
      notTrained: [{ text: 'Legal contract terms', from: [] }],
    },
    // Talking to her (left side after the build, then her Chat tab): the demo question (README) and her answer with where it came from.
    talk: {
      ask: 'They want my number first. Do I give it?',
      say: 'Not yet. Ask what their budget is built on. The first number sets the room, so let it be theirs.',
      sources: [{ file: 'workshops/lisbon-workshop-2019.txt',
        passage: '…whoever says the first number has drawn the map the rest of you will walk on…' }],
    },
  },
};
/* ======================================= END DUMMY DATA ================================== */
