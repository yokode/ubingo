import { test } from "node:test";
import assert from "node:assert/strict";
import { CELLS } from "../src/bingo.js";
import { SQUARE_POOL } from "../src/squares.js";

const MAX_LENGTH = 40;

test("the Square Pool can fill a Card", () => {
  assert.ok(SQUARE_POOL.length >= CELLS);
});

test("every Square is unique", () => {
  const seen = new Set();
  for (const square of SQUARE_POOL) {
    assert.ok(!seen.has(square), `duplicate Square: ${square}`);
    seen.add(square);
  }
});

test(`every Square fits in ${MAX_LENGTH} characters`, () => {
  for (const square of SQUARE_POOL) {
    assert.ok(square.length <= MAX_LENGTH, `too long (${square.length}): ${square}`);
  }
});
