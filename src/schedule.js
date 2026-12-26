// When each review card comes back. A card's state is { step, due }:
//   step   how many times in a row it was known, up to 4. Step 0 means that it was missed.
//   due    the day it comes back, as a day number from today().
// A card that was never reviewed has no state.
export const intervals = [1, 3, 7, 21]; // days

// Counts days in local time, so that a card reviewed late tonight is due tomorrow morning.
export function today(now = new Date()) {
  return Math.floor((now.getTime() - now.getTimezoneOffset() * 60_000) / 86_400_000);
}

export const missedState = day => ({ step: 0, due: day });

export function nextState(state, knewIt, day) {
  if (!knewIt) return missedState(day);
  // Knowing a card before it is due proves little, so its date stays the same.
  if (state?.step > 0 && state.due > day) return state;
  const step = Math.min((state?.step ?? 0) + 1, intervals.length);
  return { step, due: day + intervals[step - 1] };
}

export function statusOf(state, day) {
  if (!state) return "new";
  if (state.step === 0) return "missed";
  return state.due <= day ? "due" : "later";
}

// The cards to review now: missed ones first, then due ones with the oldest first, then new ones.
export function reviewQueue(cards, states, day) {
  const withStatus = status => cards.filter(card => statusOf(states[card.id], day) === status);
  const oldestFirst = (a, b) => states[a.id].due - states[b.id].due;
  return [...withStatus("missed"), ...withStatus("due").sort(oldestFirst), ...withStatus("new")];
}
