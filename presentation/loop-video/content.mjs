// The words of the v3 loop (updates/2026-12-01 PRESENTATION - OPEN/loop-video-script-v3.md), shared by scene.js
// (in the browser) and check-text.mjs (in node), so the text check always allows exactly what the scene shows.
// Ines Duarte and all her work are invented: no real person, talk, book, channel or conference.

export const NAME = 'Ines Duarte';
export const LOOP = 50;

export const CAPTIONS = [
  ['Every talk.', .8, 4.4],
  ['Every book. Every note.', 5.6, 9.4],
  ['Drop in a life’s work.', 10.6, 14.4],
  ['Every file finds its place.', 15.6, 18.4],
  ['It learns how they think.', 19.6, 23.4],
  ['Talk to it.', 24.8, 30.4],
  ['It answers the way they would.', 31.6, 36.4],
  ['See exactly where it came from.', 41.2, 44.4],
];
export const HEADLINE = 'Drop in a life’s work. Talk to it.';
export const TAG = 'Agent Creator · for Mac';
export const END = [45.6, 49.4];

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
