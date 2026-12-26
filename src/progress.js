// The learner's progress, saved in this browser as one record:
//   cards     card id -> its review state (see schedule.js)
//   answers   exercise id -> { first, latest, tries }. "first" never changes once it is set.
//   tests     finished tests, oldest first: { at, right, total, topics, retry }, where topics maps
//             a topic id to [right, total], and retry is [right, total] of the latest retry.
import { findExercise } from "./catalog.js";
import { missedState, nextState, today } from "./schedule.js";
import { forget, recall, remember } from "./storage.js";

const keptTests = 20;
const isRecord = value => !!value && typeof value === "object" && !Array.isArray(value);

export function readProgress() {
  let saved;
  try {
    saved = JSON.parse(recall("progress"));
  } catch {}
  if (saved?.version !== 1) saved = {};
  return {
    version: 1,
    cards: isRecord(saved.cards) ? saved.cards : {},
    answers: isRecord(saved.answers) ? saved.answers : {},
    tests: Array.isArray(saved.tests) ? saved.tests : [],
  };
}

// Reads the record again before each change, so that two open tabs don't undo each other.
function change(update) {
  const progress = readProgress();
  update(progress);
  remember("progress", JSON.stringify(progress));
}

export function recordReview(cardId, knewIt) {
  change(({ cards }) => {
    cards[cardId] = nextState(cards[cardId], knewIt, today());
  });
}

// Records one attempt. A miss also sends the exercise's card to the front of Review.
export function recordAnswer(exerciseId, right) {
  change(({ answers, cards }) => {
    const { first = right, tries = 0 } = answers[exerciseId] ?? {};
    answers[exerciseId] = { first, latest: right, tries: tries + 1 };
    if (!right) cards[findExercise(exerciseId).card] = missedState(today());
  });
}

export function recordTest(result) {
  change(progress => {
    progress.tests = [...progress.tests, result].slice(-keptTests);
  });
}

export function recordRetry(at, score) {
  change(({ tests }) => {
    const test = tests.find(item => item.at === at);
    if (test) test.retry = score;
  });
}

export const resetProgress = () => forget("progress", "test", "draft:");

export function answerStatus(answer) {
  if (!answer) return "new";
  return answer.latest ? "solved" : "missed";
}

// How a group of exercises is going: right on the first try, right on the latest, and tried.
export function tally(exercises, answers) {
  const tried = exercises.map(({ id }) => answers[id]).filter(Boolean);
  return {
    total: exercises.length,
    tried: tried.length,
    first: tried.filter(answer => answer.first).length,
    latest: tried.filter(answer => answer.latest).length,
  };
}
