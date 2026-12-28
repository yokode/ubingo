import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CELLS,
  CENTRE,
  FREE_SQUARE,
  LINES,
  bingos,
  drawCard,
  isCard,
  newBingoCount,
  toggleMark,
} from "../src/bingo.js";

const POOL = Array.from({ length: 40 }, (_, i) => `Square ${i}`);

const cardWithMarks = (indexes) => {
  let card = drawCard(POOL);
  for (const i of indexes) card = toggleMark(card, i);
  return card;
};

test("a new Card has 24 distinct Squares from the pool around the Free Square", () => {
  const card = drawCard(POOL);

  assert.equal(card.squares.length, CELLS);
  assert.equal(card.squares[CENTRE], FREE_SQUARE);

  const drawn = card.squares.filter((_, i) => i !== CENTRE);
  assert.equal(new Set(drawn).size, CELLS - 1);
  assert.ok(drawn.every((s) => POOL.includes(s)));
});

test("a new Card has only the Free Square Marked", () => {
  const card = drawCard(POOL);
  assert.deepEqual(
    card.marked.map((m, i) => (m ? i : null)).filter((i) => i !== null),
    [CENTRE],
  );
});

test("drawing uses the random source", () => {
  const first = drawCard(POOL, () => 0);
  const last = drawCard(POOL, () => 0.999);
  assert.notDeepEqual(first.squares, last.squares);
  assert.deepEqual(drawCard(POOL, () => 0).squares, first.squares);
});

test("drawing fails when the pool has too few distinct Squares", () => {
  const small = [...POOL.slice(0, 23), POOL[0]];
  assert.throws(() => drawCard(small), /at least 24 distinct/);
});

test("toggling a Square Marks it, toggling again removes the Mark", () => {
  const card = drawCard(POOL);
  const marked = toggleMark(card, 0);
  assert.equal(marked.marked[0], true);
  assert.equal(card.marked[0], false, "the original Card is not changed");
  assert.equal(toggleMark(marked, 0).marked[0], false);
});

test("the Free Square cannot be unmarked", () => {
  const card = drawCard(POOL);
  assert.equal(toggleMark(card, CENTRE).marked[CENTRE], true);
});

test("there are 12 Lines of 5 Squares", () => {
  assert.equal(LINES.length, 12);
  assert.ok(LINES.every((line) => line.length === 5));
  assert.equal(new Set(LINES.map((l) => l.join())).size, 12);
});

test("a new Card has no Bingo", () => {
  assert.deepEqual(bingos(drawCard(POOL)), []);
});

test("a full row, column or diagonal is a Bingo", () => {
  for (const [name, line] of [
    ["top row", [0, 1, 2, 3, 4]],
    ["first column", [0, 5, 10, 15, 20]],
    ["diagonal", [0, 6, 12, 18, 24]],
    ["anti-diagonal", [4, 8, 12, 16, 20]],
  ]) {
    const card = cardWithMarks(line.filter((i) => i !== CENTRE));
    assert.equal(bingos(card).length, 1, name);
  }
});

test("the Free Square counts towards a Line", () => {
  assert.equal(bingos(cardWithMarks([10, 11, 13, 14])).length, 1);
});

test("one Mark can complete several Lines at once", () => {
  // Top row and first column both missing only the corner.
  const before = cardWithMarks([1, 2, 3, 4, 5, 10, 15, 20]);
  const after = toggleMark(before, 0);
  assert.equal(bingos(before).length, 0);
  assert.equal(newBingoCount(before, after), 2);
});

test("removing a Mark undoes the Bingo it was part of", () => {
  const card = cardWithMarks([0, 1, 2, 3, 4]);
  assert.equal(bingos(card).length, 1);
  assert.equal(bingos(toggleMark(card, 2)).length, 0);
});

test("re-marking a Square counts its Bingo as new again", () => {
  const unmarked = toggleMark(cardWithMarks([0, 1, 2, 3, 4]), 2);
  assert.equal(newBingoCount(unmarked, toggleMark(unmarked, 2)), 1);
});

test("Marking a Square outside a new Line adds no Bingo", () => {
  const card = cardWithMarks([0, 1, 2, 3, 4]);
  assert.equal(newBingoCount(card, toggleMark(card, 24)), 0);
});

test("isCard accepts a drawn Card and rejects broken saves", () => {
  assert.ok(isCard(drawCard(POOL)));
  assert.ok(!isCard(null));
  assert.ok(!isCard({ squares: [], marked: [] }));
  assert.ok(!isCard({ ...drawCard(POOL), marked: Array(CELLS).fill("yes") }));
});
