// Chooses the questions of a test and adds up the score. A question is { id, version, right },
// where right is undefined until it is answered.
export function shuffle(items, random = Math.random) {
  const result = [...items];
  for (let last = result.length - 1; last > 0; last--) {
    const other = Math.floor(random() * (last + 1));
    [result[last], result[other]] = [result[other], result[last]];
  }
  return result;
}

// Takes one exercise from each topic in turn, so that the test is mixed and covers many topics.
export function chooseQuestions(exercises, count, random = Math.random) {
  const byTopic = Map.groupBy(shuffle(exercises, random), exercise => exercise.topic.id);
  const queues = shuffle([...byTopic.values()], random);
  const chosen = [];
  while (chosen.length < count && queues.some(queue => queue.length > 0)) {
    for (const queue of queues) {
      const exercise = queue.pop();
      if (exercise && chosen.length < count) {
        const version = Math.floor(random() * exercise.versions.length);
        chosen.push({ id: exercise.id, version });
      }
    }
  }
  return chosen;
}

// The missed questions again, each in another version.
export const retryQuestions = (questions, versionCount) =>
  questions
    .filter(question => !question.right)
    .map(({ id, version }) => ({ id, version: (version + 1) % versionCount(id) }));

export function score(questions, topicOf) {
  const topics = {};
  for (const { id, right } of questions) {
    const topic = (topics[topicOf(id)] ??= [0, 0]);
    topic[0] += Number(!!right);
    topic[1] += 1;
  }
  return {
    right: questions.filter(question => question.right).length,
    total: questions.length,
    topics,
  };
}
