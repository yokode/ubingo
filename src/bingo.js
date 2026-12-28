// Game rules for a 5×5 Card. Pure functions only: no DOM, no storage.

export const SIZE = 5;
export const CELLS = SIZE * SIZE;
export const CENTRE = Math.floor(CELLS / 2);
export const FREE_SQUARE = "IT'S TIME!";

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const LINES = [
  ...range(SIZE).map((row) => range(SIZE).map((col) => row * SIZE + col)),
  ...range(SIZE).map((col) => range(SIZE).map((row) => row * SIZE + col)),
  range(SIZE).map((i) => i * SIZE + i),
  range(SIZE).map((i) => i * SIZE + (SIZE - 1 - i)),
];

// Draws a new Card: CELLS - 1 distinct Squares from the pool around the Free Square.
export function drawCard(pool, random = Math.random) {
  const needed = CELLS - 1;
  const unique = [...new Set(pool)];
  if (unique.length < needed) {
    throw new Error(`Square Pool needs at least ${needed} distinct Squares, has ${unique.length}`);
  }

  // Partial Fisher–Yates: only shuffle as far as we need.
  for (let i = 0; i < needed; i++) {
    const j = i + Math.floor(random() * (unique.length - i));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }

  const squares = unique.slice(0, needed);
  squares.splice(CENTRE, 0, FREE_SQUARE);
  const marked = range(CELLS).map((i) => i === CENTRE);
  return { squares, marked };
}

// Returns a new Card with the Mark on `index` flipped. The Free Square stays Marked.
export function toggleMark(card, index) {
  if (index === CENTRE) return card;
  const marked = card.marked.map((m, i) => (i === index ? !m : m));
  return { ...card, marked };
}

// Indexes into LINES of every Bingo on the Card.
export function bingos(card) {
  return range(LINES.length).filter((l) => LINES[l].every((i) => card.marked[i]));
}

// How many Bingos `after` has that `before` did not.
export function newBingoCount(before, after) {
  const had = new Set(bingos(before));
  return bingos(after).filter((l) => !had.has(l)).length;
}

// True if `value` has the shape of a saved Card.
export function isCard(value) {
  return (
    Array.isArray(value?.squares) &&
    Array.isArray(value?.marked) &&
    value.squares.length === CELLS &&
    value.marked.length === CELLS &&
    value.squares.every((s) => typeof s === "string") &&
    value.marked.every((m) => typeof m === "boolean")
  );
}
