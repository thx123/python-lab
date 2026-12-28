import { test } from "node:test";
import assert from "node:assert/strict";
import { startRound, gradeCard } from "../src/review-round.js";
import { restoreTest } from "../src/test-session.js";

test("a linked card stays first without exceeding the round limit", () => {
  const cards = Array.from({ length: 25 }, (_, id) => ({ id }));
  const round = startRound(cards, cards[23]);
  assert.equal(round.queue.length, 20);
  assert.equal(round.queue[0], cards[23]);
  assert.equal(new Set(startRound(cards, cards[1]).queue).size, 20);
  assert.equal(cards.length, 25);
});

test("misses rotate to the end without changing the previous round", () => {
  const initial = startRound(["a", "b"]);
  const missed = gradeCard(initial, false);
  assert.deepEqual(missed.queue, ["b", "a"]);
  assert.deepEqual(initial.queue, ["a", "b"]);
  assert.deepEqual(gradeCard(missed, true), { queue: ["a"], knew: 1, missed: 1 });
});

test("only consistent quiz snapshots can resume", () => {
  const valid = {
    at: 100,
    position: 1,
    questions: [
      { id: "a", version: 0, right: false },
      { id: "b", version: 0 },
    ],
  };
  const read = patch =>
    restoreTest(JSON.stringify({ ...valid, ...patch }), id => (["a", "b"].includes(id) ? 1 : 0));
  assert.deepEqual(read({}), valid);
  for (const position of [-1, 0, 1.5, 2, 3, "1"]) assert.equal(read({ position }), null);
  for (const q of [
    { id: "x", version: 0 },
    { id: "a", version: 1 },
    { id: "a", version: 0, right: "yes" },
  ])
    assert.equal(read({ questions: [q] }), null);
  assert.equal(
    restoreTest("{", () => 1),
    null,
  );
});
