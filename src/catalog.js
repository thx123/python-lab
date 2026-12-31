// Looks things up in the content by id, and fills in what the content leaves out.
import { groups, topics as topicList } from "../content/topics/index.js";

export { groups };

// What learners replace in a "fill the gaps" question. It is a valid name in Python, so the rest of
// the program still makes sense, and running it says which name is missing.
export const gap = "___";

export const topics = topicList.map(topic => ({
  ...topic,
  tone: groups.find(group => group.id === topic.group)?.tone,
}));

export const cards = topics.flatMap(topic => topic.cards.map(card => ({ ...card, topic })));

// Each version of an exercise gets the exercise's own fields too, such as its card. A version can
// have hints of its own instead.
export const exercises = topics.flatMap(topic =>
  topic.exercises.map(({ versions, ...shared }) => {
    const exercise = { ...shared, topic };
    exercise.versions = versions.map((version, index) => ({
      ...exercise,
      ...version,
      ...(exercise.kind === "code" && withGaps(version)),
      ...(exercise.kind === "debug" && { code: withCall(version) }),
      index,
    }));
    return exercise;
  }),
);

// The content marks each gap in the code with « and ». Learners see `gap` there. Both programs end
// with the example call.
function withGaps({ code, example }) {
  const program = fill => `${code.replace(/«(.*?)»/g, fill)}\n\n\n${example}`;
  return { starter: program(gap), solution: program("$1") };
}

// Ends a program that has a bug with the call that goes wrong, so that nobody has to imagine it.
function withCall({ code, example, checks }) {
  return `${code}\n\n${example ?? `print(${checks[0].call})`}`;
}

const byId = items => new Map(items.map(item => [item.id, item]));
const topicsById = byId(topics);
const cardsById = byId(cards);
const exercisesById = byId(exercises);

export const findTopic = id => topicsById.get(id);
export const findCard = id => cardsById.get(id);
export const findExercise = id => exercisesById.get(id);

export const kindLabels = { predict: "Predict", debug: "Find the bug", code: "Fill the gaps" };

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

// The answer to a question as a program to run.
export function answerCode(question) {
  if (question.kind === "predict") return question.code;
  return question.kind === "code" ? question.solution : fixedCode(question);
}

// "Add one item or many" becomes "add-one-item-or-many", for links to a part of a topic.
export const plainId = title =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
