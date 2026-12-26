// Looks things up in the content by id, and fills in what the content leaves out.
import { groups, topics as topicList } from "../content/topics/index.js";

export { groups };

export const topics = topicList.map(topic => ({
  ...topic,
  tone: groups.find(group => group.id === topic.group)?.tone,
}));

export const cards = topics.flatMap(topic => topic.cards.map(card => ({ ...card, topic })));

// Each version of an exercise gets the exercise's own fields too, such as its hints and card.
export const exercises = topics.flatMap(topic =>
  topic.exercises.map(({ versions, ...shared }) => {
    const exercise = { ...shared, topic };
    exercise.versions = versions.map((version, index) => ({ ...exercise, ...version, index }));
    return exercise;
  }),
);

const byId = items => new Map(items.map(item => [item.id, item]));
const topicsById = byId(topics);
const cardsById = byId(cards);
const exercisesById = byId(exercises);

export const findTopic = id => topicsById.get(id);
export const findCard = id => cardsById.get(id);
export const findExercise = id => exercisesById.get(id);

export const kindLabels = { predict: "Predict", debug: "Find the bug", code: "Write code" };

// Compares a typed prediction with the answer. Spaces and the kind of quotes don't matter.
const simplify = text => text.replaceAll('"', "'").replace(/\s+/g, "");
export const sameOutput = (typed, answer) => simplify(typed) === simplify(answer);

// The code of a "find the bug" question with a line replaced. Some bugs can be fixed on more than
// one line, so any of those lines is a right answer.
export const fixFor = (question, line) =>
  line === question.line ? question.fix : question.otherFixes?.[line];

export function fixedCode(question, line = question.line) {
  return question.code
    .split("\n")
    .with(line - 1, fixFor(question, line))
    .join("\n");
}

// "Add one item or many" becomes "add-one-item-or-many", for links to a part of a topic.
export const plainId = title =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
