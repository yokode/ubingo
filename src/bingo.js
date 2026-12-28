// Game rules for a 4×4 Card. Pure functions only: no DOM, no storage.

export const SIZE = 4;
export const CELLS = SIZE * SIZE;

const range = (n) => Array.from({ length: n }, (_, i) => i);

export const LINES = [
  ...range(SIZE).map((row) => range(SIZE).map((col) => row * SIZE + col)),
  ...range(SIZE).map((col) => range(SIZE).map((row) => row * SIZE + col)),
  range(SIZE).map((i) => i * SIZE + i),
  range(SIZE).map((i) => i * SIZE + (SIZE - 1 - i)),
];

// Draws a new Card: CELLS distinct Squares from the pool, none of them Marked.
export function drawCard(pool, random = Math.random) {
  const unique = [...new Set(pool)];
  if (unique.length < CELLS) {
    throw new Error(`Square Pool needs at least ${CELLS} distinct Squares, has ${unique.length}`);
  }

  // Partial Fisher–Yates: only shuffle as far as we need.
  for (let i = 0; i < CELLS; i++) {
    const j = i + Math.floor(random() * (unique.length - i));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }

  return { squares: unique.slice(0, CELLS), marked: Array(CELLS).fill(false) };
}

// Returns a new Card with the Mark on `index` flipped.
export function toggleMark(card, index) {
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
