import { test } from "node:test";
import assert from "node:assert/strict";
import { CELLS, FREE_SQUARE } from "../src/bingo.js";
import { SQUARE_POOL } from "../src/squares.js";

const MAX_LENGTH = 25;

test("the Square Pool can fill a Card", () => {
  assert.ok(SQUARE_POOL.length >= CELLS - 1);
});

test("every Square is unique", () => {
  const seen = new Set();
  for (const square of SQUARE_POOL) {
    assert.ok(!seen.has(square), `duplicate Square: ${square}`);
    seen.add(square);
  }
});

test(`every Square fits in ${MAX_LENGTH} characters`, () => {
  for (const square of [...SQUARE_POOL, FREE_SQUARE]) {
    assert.ok(square.length <= MAX_LENGTH, `too long (${square.length}): ${square}`);
  }
});
