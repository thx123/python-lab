export const roundSize = 20;

export function startRound(cards, linked) {
  const ordered = linked ? [linked, ...cards.filter(card => card.id !== linked.id)] : cards;
  return { queue: ordered.slice(0, roundSize), knew: 0, missed: 0 };
}

export function gradeCard(round, knewIt) {
  const [card, ...queue] = round.queue;
  if (!knewIt) queue.push(card);
  return { queue, knew: round.knew + Number(knewIt), missed: round.missed + Number(!knewIt) };
}
