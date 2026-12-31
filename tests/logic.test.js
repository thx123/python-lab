// Checks the review dates, scores and test questions.
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { exercises, fixFor } from "../src/catalog.js";
import { highlight, inline } from "../src/dom.js";
import {
  readProgress,
  recordAnswer,
  recordRetry,
  recordReview,
  recordTest,
  resetProgress,
  tally,
} from "../src/progress.js";
import { chooseQuestions, retryQuestions, score, shuffle } from "../src/quiz.js";
import { nextState, reviewQueue, statusOf, today } from "../src/schedule.js";

beforeEach(resetProgress);

test("a card that is known comes back after 1, 3, 7 and then every 21 days", () => {
  let state;
  let day = 100;
  const gaps = [];
  for (let review = 0; review < 6; review++) {
    state = nextState(state, true, day);
    gaps.push(state.due - day);
    day = state.due;
  }
  assert.deepEqual(gaps, [1, 3, 7, 21, 21, 21]);
});

test("a missed card is due at once and starts again from one day", () => {
  const missed = nextState({ step: 3, due: 100 }, false, 100);
  assert.deepEqual(missed, { step: 0, due: 100 });
  assert.deepEqual(nextState(missed, true, 100), { step: 1, due: 101 });
});

test("knowing a card before it is due doesn't move its date", () => {
  const state = { step: 2, due: 103 };
  assert.deepEqual(nextState(state, true, 101), state);
});

test("days change at local midnight", () => {
  const lateEvening = new Date(2026, 2, 7, 23, 50);
  assert.equal(today(new Date(2026, 2, 8, 0, 10)) - today(lateEvening), 1);
  assert.equal(today(new Date(2026, 2, 7, 0, 10)), today(lateEvening));
});

test("missed cards come first, then the most overdue, then new ones", () => {
  const cards = ["new", "later", "due", "overdue", "missed"].map(id => ({ id }));
  const states = {
    later: { step: 1, due: 11 },
    due: { step: 1, due: 10 },
    overdue: { step: 2, due: 4 },
    missed: { step: 0, due: 10 },
  };
  assert.deepEqual(
    reviewQueue(cards, states, 10).map(card => card.id),
    ["missed", "overdue", "due", "new"],
  );
  assert.equal(statusOf(states.later, 10), "later");
});

test("the first try never changes, and a miss sends the card to Review", () => {
  const [exercise] = exercises;
  recordReview(exercise.card, true);
  recordAnswer(exercise.id, false);
  recordAnswer(exercise.id, true);
  recordAnswer(exercise.id, true);
  const { answers, cards } = readProgress();
  assert.deepEqual(answers[exercise.id], { first: false, latest: true, tries: 3 });
  assert.equal(cards[exercise.card].step, 0);
  assert.deepEqual(tally(exercises.slice(0, 2), answers), {
    total: 2,
    tried: 1,
    first: 0,
    latest: 1,
  });
});

test("a retry is recorded beside the first score, not over it", () => {
  recordTest({ at: 5, right: 7, total: 10, topics: {} });
  recordRetry(5, [2, 3]);
  recordRetry(99, [1, 1]);
  assert.deepEqual(readProgress().tests, [
    { at: 5, right: 7, total: 10, topics: {}, retry: [2, 3] },
  ]);
});

test("a test mixes topics and never repeats an exercise", () => {
  const questions = chooseQuestions(exercises, 10);
  const topicOf = id => exercises.find(exercise => exercise.id === id).topic.id;
  assert.equal(new Set(questions.map(({ id }) => topicOf(id))).size, 10);
  const everything = chooseQuestions(exercises, 999);
  assert.equal(everything.length, exercises.length);
  assert.equal(new Set(everything.map(({ id }) => id)).size, exercises.length);
});

test("a retry asks another version of what was missed", () => {
  const questions = [
    { id: "a", version: 0, right: true },
    { id: "b", version: 0, right: false },
    { id: "c", version: 1, right: false },
  ];
  const retry = retryQuestions(questions, () => 2);
  assert.deepEqual(retry, [
    { id: "b", version: 1 },
    { id: "c", version: 0 },
  ]);
  assert.deepEqual(
    score(questions, id => (id === "a" ? "x" : "y")),
    { right: 1, total: 3, topics: { x: [1, 1], y: [0, 2] } },
  );
});

test("shuffle puts every item in every place", () => {
  const firsts = new Set(Array.from({ length: 200 }, () => shuffle([1, 2, 3, 4])[0]));
  assert.deepEqual([...firsts].toSorted(), [1, 2, 3, 4]);
});

test("only a line that can be fixed is a right answer", () => {
  const question = { line: 2, fix: "x", otherFixes: { 4: "y" } };
  assert.equal(fixFor(question, 2), "x");
  assert.equal(fixFor(question, 4), "y");
  assert.equal(fixFor(question, 3), undefined);
});

test("match and case are keywords only at the start of a block", () => {
  assert.equal(
    highlight("match x:\n    case [1, _]:\n        match = 2"),
    "<em>match</em> x:\n    <em>case</em> [1, _]:\n        match = 2",
  );
  for (const line of [
    "case _:  # Anything else.",
    'case "#":',
    "case '#' | \"a:b\":  # A mark.",
    'case r"#":',
  ]) {
    assert.ok(highlight(line).startsWith("<em>case</em> "), line);
  }
  for (const line of ["match = 1  # note:", 'match = "a"  # "b":', "match.group()", "case: int"]) {
    assert.ok(!highlight(line).includes("<em>"), line);
  }
  assert.equal(highlight("if match := f():"), "<em>if</em> match := f():");
  // The colon of a later line doesn't count.
  assert.ok(highlight('match = ("""\n""", lambda x:\n    x)').startsWith("match = "));
  // A pattern that can read a string in two ways would take minutes here.
  const start = performance.now();
  highlight("case " + 'r""'.repeat(40) + '""""""'.repeat(40));
  assert.ok(performance.now() - start < 1000);
});

test("code is escaped when it is highlighted", () => {
  assert.equal(inline("a `<b>` & c"), "a <code>&#60;b&#62;</code> &#38; c");
  assert.equal(
    highlight('if x < "#a": # <no>'),
    "<em>if</em> x &#60; <strong>&#34;#a&#34;</strong>: <i># &#60;no&#62;</i>",
  );
});
