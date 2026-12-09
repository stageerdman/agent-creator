// The words of the v5 loop (updates/2026-12-01 PRESENTATION - OPEN/loop-video-script-v5.md: the group-chat
// opening, then the v4/v3 story), shared by scene.js (in the browser) and check-text.mjs (in node), so the text
// check always allows exactly what the scene shows. Ines Duarte and all her work are invented; the only real people
// are the opening's three (PEOPLE), with the credit on the end card.

export const NAME = 'Ines Duarte';
export const LOOP = 55;          // v4/v5: the opening (0-7 s) + the v3 story
export const V3_LOOP = 50;       // the v3 story's own clock (scene.js maps the v4 time onto it)
export const OPENING = 7;

// v5 (loop-video-script-v5.md): the opening is a group chat, "The Board". The three real people answer your question
// in lines invented for this video (playful, in their public style; the credit says so). Photos: people/SOURCES.md.
// eyes: the left and right eye centres in the original photo's pixels (the round crops put them level).
// line: their one message in the chat, word for word from the script.
export const PEOPLE = [
  { name: 'Barack Obama', file: 'obama.jpg', eyes: [[1195, 576], [1470, 573]], line: 'Let me be clear: you’ve earned this.' },
  { name: 'Tony Robbins', file: 'robbins.jpg', eyes: [[537, 545], [605, 532]], line: 'YES!! Stand tall. Ask for MORE 🔥' },
  { name: 'Warren Buffett', file: 'buffett.jpg', eyes: [[395, 360], [555, 378]], line: 'Rule No. 1: never say your number first.' },
];
export const ASK = 'Salary talk tomorrow. Any tips?';   // your blue bubble, already sent when the chat opens
export const GROUP = 'The Board';
export const members = n => `${n} agents`;
export const SYSTEM = `You added ${NAME}`;
export const TAPBACKS = ['😂', '‼️'];                  // Obama on Robbins' caps (3.0 s), Robbins on Buffett's rule (3.9 s)
export const CREDIT = [
  'Not affiliated with or endorsed by the people shown. Their messages are invented for this video.',
  'Photos: Pete Souza / The White House (public domain); Steve Jurvetson, CC BY 2.0, cropped and toned; US International Trade Administration (public domain).',
];
export const CREDIT_AT = 50.4;

// Captions in v4 time (seconds of the 55 s loop).
export const CAPTIONS = [
  ['Anyone whose work you have.', 4.9, 6.6],
  ['Every talk.', 7.4, 10.6],
  ['Every book. Every note.', 11.5, 14.5],
  ['Drop in a life’s work.', 15.6, 19.4],
  ['Every file finds its place.', 20.6, 23.4],
  ['It learns how they think.', 24.6, 28.4],
  ['Talk to it.', 29.8, 35.4],
  ['It answers the way they would.', 36.6, 41.4],
  ['See exactly where it came from.', 46.2, 49.4],
];
export const HEADLINE = 'Drop in a life’s work. Talk to it.';
export const TAG = 'Agent Creator · for Mac';
export const END = [50.6, 54.4];

export const PLAYER_TIME = '14:20';
export const BADGE = '412';
export const HOMES = ['Instructions', 'Knowledge', 'Skills'];

// The three exchanges. Each answer is grounded; its Where from holds the passage and the file (the real reply DOM).
// What the cite shows for a talk: the original file's name. The talk's transcript is keyed by its source path
// (src/creator/talkPrompt.mjs excerpts[].file), so the app cites `…mp4`, not a transcript file.
export const TALK = 'The Quiet Number – Porto 2018.mp4';
export const EXCHANGES = [
  { q: 'They want my number first. Do I give it?', a: 'Not yet. Let them say the first number.',
    passage: 'Whoever says the first number has drawn the map.', cite: 'lisbon-workshop-2019.txt' },
  { q: 'The deal stalled. Should I push?', a: 'No. Slow down. A stall is where yes gets made.',
    passage: 'A stall is not a no. It is the room where the yes gets made.', cite: 'Slow Yes.pdf' },
  { q: 'They went silent on the call. Now what?', a: 'Don’t fill it. The silence is doing the work.',
    passage: '[14:20] When they go quiet, don’t rescue them. The silence is doing the work.', cite: TALK },
];
export const UNDERLINED = 'The silence is doing the work.';

// Her folder: 42 tiles, 6 per row, in this order. kind: talk (the hero), stage, studio, mic, cover, doc, scan.
export const FILES = [
  ['Keynote – Negotiation Forum 2022.mp4', 'stage', 1], ['Let Them Go First.epub', 'cover', 0], ['anchoring-exercises.md', 'doc', 0],
  ['Radio interview – 2011.mp3', 'mic', 0], ['notebook-03.jpg', 'scan', 3], ['first-offers.md', 'doc', 1],

  ['field-notes-1998.pdf', 'doc', 2], [TALK, 'talk', 0], ['salary-calls.md', 'doc', 3],
  ['Slow Yes.pdf', 'cover', 1], ['TV interview – 2017.mp4', 'studio', 0], ['notebook-07.jpg', 'scan', 7],

  ['Slow Is a Strategy – Geneva 2015.mp4', 'stage', 2], ['silence-checklist.txt', 'doc', 4], ['letters-to-my-students.pdf', 'doc', 5],
  ['Harbour Talks podcast – ep 12.m4a', 'mic', 1], ['lisbon-workshop-2019.txt', 'doc', 6], ['Rooms We Leave.pdf', 'cover', 2],

  ['porto-masterclass-2021.txt', 'doc', 7], ['Q&A – Lisbon 2019.mov', 'stage', 3], ['notebook-01.jpg', 'scan', 1],
  ['opening-moves.md', 'doc', 8], ['Masterclass – Porto 2021.mp4', 'stage', 4], ['deadlock-notes.txt', 'doc', 9],

  ['mediation-diary-2003.pdf', 'doc', 10], ['notebook-12.jpg', 'scan', 12], ['Radio call-in – 2014.mp3', 'mic', 2],
  ['keynote-outline-2022.md', 'doc', 11], ['labour-talks-1994.pdf', 'doc', 12], ['TV panel – 2019.mp4', 'studio', 1],

  ['student-questions-2020.md', 'doc', 13], ['Workshop day 2 – Lisbon 2019.mp4', 'stage', 5], ['interview-prep-2017.txt', 'doc', 14],
  ['notebook-15.jpg', 'scan', 15], ['crisis-calls-handbook.pdf', 'doc', 15], ['reading-list.md', 'doc', 16],

  ['harbour-talks-ep12-transcript.txt', 'doc', 17], ['notebook-21.jpg', 'scan', 21], ['letters-1999.pdf', 'doc', 18],
  ['geneva-talk-notes.md', 'doc', 19], ['trade-round-1996.pdf', 'doc', 20], ['desk-sketch-2004.jpg', 'scan', 4],
].map(([name, kind, v]) => ({ name, kind, v }));

// Typographic covers only: title, her name small, three muted palette colours. No photo, logo or badge.
export const BOOKS = [
  { title: 'Let Them Go First', bg: '#1F3A2E', ink: '#E6E2D3' },   // deep green
  { title: 'Slow Yes', bg: '#9A5B42', ink: '#F3E7DA' },            // clay
  { title: 'Rooms We Leave', bg: '#22324F', ink: '#E3E6EE' },      // ink blue
];
