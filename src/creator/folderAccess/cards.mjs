// The folder ask card and what the app remembers around it, per agent
// (`<agent>/folder-card.json`). Pure functions; folderAccess.mjs saves them.
//
// State: { card, denied: [folder keys the user said no to], asked: count,
//          notes: [lines for the Sketcher's next turn] }.
// Card: { id, kind: "folder", hint, hintLabel, from: "user" | "sketcher",
//         first, state: "asking" | "granted" | "already" | "denied", … }.
// `first` is true on the agent's first card only: it carries the fine print.

export const emptyCards = () => ({ card: null, denied: [], asked: 0, notes: [] });

// "~/x" for a path in `home`, so the card shows what the user would type.
export const homeLabel = (path, home) =>
  path && (path === home || path.startsWith(`${home}/`)) ? `~${path.slice(home.length)}` : path;

// A new card replaces any open one (one card at a time). → { cards, card }.
export function openCard(cards, { id, hint, from, home }) {
  const card = { id, kind: "folder", hint, hintLabel: homeLabel(hint, home), from, first: cards.asked === 0, state: "asking" };
  return { cards: { ...cards, card, asked: cards.asked + 1 }, card };
}

export const isOpen = (cards, cardId) => cards.card?.id === cardId && cards.card.state === "asking";

// The open card answered: its state and the facts its quiet line shows.
export const closeCard = (cards, fields) => ({ ...cards, card: { ...cards.card, ...fields } });

export const deny = (cards, hint) => ({ ...cards, denied: [...new Set([...cards.denied, hint])] });

export const addNote = (cards, line) => ({ ...cards, notes: [...cards.notes, line] });
