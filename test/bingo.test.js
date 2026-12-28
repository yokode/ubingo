import { test } from "node:test";
import assert from "node:assert/strict";
import {
  CELLS,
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

test("a new Card has 16 distinct Squares from the pool", () => {
  const card = drawCard(POOL);

  assert.equal(card.squares.length, 16);
  assert.equal(new Set(card.squares).size, 16);
  assert.ok(card.squares.every((s) => POOL.includes(s)));
});

test("a new Card has nothing Marked", () => {
  assert.deepEqual(drawCard(POOL).marked, Array(16).fill(false));
});

test("drawing uses the random source", () => {
  const first = drawCard(POOL, () => 0);
  const last = drawCard(POOL, () => 0.999);
  assert.notDeepEqual(first.squares, last.squares);
  assert.deepEqual(drawCard(POOL, () => 0).squares, first.squares);
});

test("drawing fails when the pool has too few distinct Squares", () => {
  const small = [...POOL.slice(0, 15), POOL[0]];
  assert.throws(() => drawCard(small), /at least 16 distinct/);
});

test("toggling a Square Marks it, toggling again removes the Mark", () => {
  const card = drawCard(POOL);
  const marked = toggleMark(card, 0);
  assert.equal(marked.marked[0], true);
  assert.equal(card.marked[0], false, "the original Card is not changed");
  assert.equal(toggleMark(marked, 0).marked[0], false);
});

test("there are 10 Lines of 4 Squares", () => {
  assert.equal(LINES.length, 10);
  assert.ok(LINES.every((line) => line.length === 4));
  assert.equal(new Set(LINES.map((l) => l.join())).size, 10);
});

test("a new Card has no Bingo", () => {
  assert.deepEqual(bingos(drawCard(POOL)), []);
});

test("a full row, column or diagonal is a Bingo", () => {
  for (const [name, line] of [
    ["top row", [0, 1, 2, 3]],
    ["first column", [0, 4, 8, 12]],
    ["diagonal", [0, 5, 10, 15]],
    ["anti-diagonal", [3, 6, 9, 12]],
  ]) {
    const card = cardWithMarks(line);
    assert.equal(bingos(card).length, 1, name);
  }
});

test("one Mark can complete several Lines at once", () => {
  // Top row and first column both missing only the corner.
  const before = cardWithMarks([1, 2, 3, 4, 8, 12]);
  const after = toggleMark(before, 0);
  assert.equal(bingos(before).length, 0);
  assert.equal(newBingoCount(before, after), 2);
});

test("removing a Mark undoes the Bingo it was part of", () => {
  const card = cardWithMarks([0, 1, 2, 3]);
  assert.equal(bingos(card).length, 1);
  assert.equal(bingos(toggleMark(card, 2)).length, 0);
});

test("re-marking a Square counts its Bingo as new again", () => {
  const unmarked = toggleMark(cardWithMarks([0, 1, 2, 3]), 2);
  assert.equal(newBingoCount(unmarked, toggleMark(unmarked, 2)), 1);
});

test("Marking a Square outside a new Line adds no Bingo", () => {
  const card = cardWithMarks([0, 1, 2, 3]);
  assert.equal(newBingoCount(card, toggleMark(card, 15)), 0);
});

test("isCard accepts a drawn Card and rejects broken saves", () => {
  assert.ok(isCard(drawCard(POOL)));
  assert.ok(!isCard(null));
  assert.ok(!isCard({ squares: [], marked: [] }));
  assert.ok(!isCard({ squares: Array(25).fill("Old 5×5"), marked: Array(25).fill(false) }));
  assert.ok(!isCard({ ...drawCard(POOL), marked: Array(CELLS).fill("yes") }));
});
