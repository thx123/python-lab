// Test: a mixed quiz without hints or feedback until the end, with a score for each topic.
import { exercises, findExercise, findTopic, kindLabels, topics } from "../catalog.js";
import { $, escapeHtml } from "../dom.js";
import { arrowRight, check, cross } from "../icons.js";
import { learnLink } from "../links.js";
import {
  answerStatus,
  readProgress,
  recordAnswer,
  recordRetry,
  recordTest,
  tally,
} from "../progress.js";
import { mountQuestion, mountSolution } from "../question.js";
import { chooseQuestions, retryQuestions, score } from "../quiz.js";
import { stopPython } from "../runtime/python.js";
import { recall, remember } from "../storage.js";

// The current test is saved after each answer, so that a reload doesn't lose it:
// { at, questions, position, retryOf }. A retry has the time of its test in retryOf.
import { restoreTest } from "../test-session.js";
import { inline } from "../text.js";
const readTest = () => restoreTest(recall("test"), id => findExercise(id)?.versions.length ?? 0);
const saveTest = test => remember("test", test && JSON.stringify(test));

const topicOf = id => findExercise(id).topic.id;
const versionOf = ({ id, version }) => findExercise(id).versions[version];

export function renderTest(root, _, onChange) {
  const show = test => {
    if (!test) renderSetup(root, startTest);
    else if (test.position < test.questions.length) renderQuestion(root, test, show, onChange);
    else renderResults(root, test, startTest);
  };
  function startTest(questions, retryOf) {
    const test = questions && { at: Date.now(), questions, position: 0, retryOf };
    saveTest(test ?? null);
    show(test);
    $("h2", root).focus({ preventScroll: true });
    root.scrollIntoView({ block: "nearest" });
  }
  show(readTest());
}

function renderSetup(root, startTest) {
  const { answers, tests } = readProgress();
  root.innerHTML = `
    <div class="narrow">
      <h2 tabindex="-1">Test yourself</h2>
      <p class="intro">Questions from many topics, mixed. There are no hints, and you see the answers at the end.</p>
      <form class="filters">
        <label>Topics <select name="scope"><option value="">All topics</option><option value="missed">What I missed</option>${topics.map(({ id, label }) => `<option value="${id}">${label}</option>`).join("")}</select></label>
        <label>Questions <select name="size"><option>5</option><option selected>10</option><option>20</option></select></label>
        <label class="checkbox"><input type="checkbox" name="code"> Include filling gaps in code</label>
        <button class="primary">Start test ${arrowRight}</button>
      </form>
      <p class="feedback" role="status"></p>
      ${scoresByTopic(answers)}
      ${history(tests)}
    </div>`;
  $("form", root).addEventListener("submit", event => {
    event.preventDefault();
    const { scope, size, code } = event.target.elements;
    const pool = exercises.filter(
      ({ id, topic, kind }) =>
        (code.checked || kind !== "code") &&
        (!scope.value ||
          (scope.value === "missed"
            ? answerStatus(answers[id]) === "missed"
            : topic.id === scope.value)),
    );
    const questions = chooseQuestions(pool, Number(size.value));
    if (questions.length) startTest(questions);
    else
      $(".feedback", root).textContent =
        "Nothing to ask here. Choose other topics, or include filling gaps.";
  });
}

function scoresByTopic(answers) {
  const rows = topics.map(topic => {
    const own = exercises.filter(exercise => exercise.topic.id === topic.id);
    const { total, tried, first, latest } = tally(own, answers);
    return `
      <tr data-tone="${topic.tone}">
        <th scope="row"><a href="${learnLink(topic.id)}">${topic.label}</a></th>
        <td>${tried ? `${first} of ${tried}` : "–"}</td>
        <td><span class="meter" aria-hidden="true"><i style="width:${(100 * latest) / total}%"></i></span>${latest} of ${total}</td>
      </tr>`;
  });
  return `
    <section class="scores">
      <h3>Scores by topic</h3>
      <p>“First try” counts only your first answer to each exercise, in Practice or in a test. It never changes. “Solved now” counts your latest answer.</p>
      <table><thead><tr><th scope="col">Topic</th><th scope="col">First try</th><th scope="col">Solved now</th></tr></thead><tbody>${rows.join("")}</tbody></table>
    </section>`;
}

function history(tests) {
  if (!tests.length) return "";
  const rows = tests.toReversed().map(({ at, right, total, retry }) => {
    const date = new Date(at).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
    return `<tr><th scope="row">${escapeHtml(date)}</th><td>${right} of ${total}</td><td>${retry ? `${retry[0]} of ${retry[1]}` : "–"}</td></tr>`;
  });
  return `
    <section class="scores">
      <h3>Past tests</h3>
      <table><thead><tr><th scope="col">When</th><th scope="col">Score</th><th scope="col">Retry of misses</th></tr></thead><tbody>${rows.join("")}</tbody></table>
    </section>`;
}

function renderQuestion(root, test, show, onChange) {
  const { questions, position, retryOf } = test;
  const question = versionOf(questions[position]);
  const isLast = position === questions.length - 1;
  root.innerHTML = `
    <article class="narrow exercise" data-tone="${question.topic.tone}">
      <div class="bar">
        <span class="mono">${retryOf ? "Retry" : "Test"}: question ${position + 1} of ${questions.length}</span>
        <div><button class="button" data-end>End test</button></div>
      </div>
      <progress max="${questions.length}" value="${position}" aria-label="Questions answered"></progress>
      <h2 tabindex="-1">${kindLabels[question.kind]}</h2>
      <div class="question"></div>
      <div class="panel-actions answer-actions">
        <button class="primary" data-submit>${isLast ? "Submit and finish" : "Submit"} ${arrowRight}</button>
        <button class="secondary" data-skip>I don’t know</button>
      </div>
      <div class="feedback" role="status"></div>
    </article>`;
  const mounted = mountQuestion($(".question", root), question, {
    showChecks: false,
    draft: false,
  });
  const submit = $("[data-submit]", root);
  const feedback = $(".feedback", root);

  function finishQuestion(right) {
    questions[position].right = right;
    test.position += 1;
    recordAnswer(question.id, right);
    if (test.position === questions.length) {
      const result = score(questions, topicOf);
      if (retryOf) recordRetry(retryOf, [result.right, result.total]);
      else recordTest({ at: test.at, ...result });
    }
    saveTest(test);
    onChange();
    show(test);
    $("h2", root).focus({ preventScroll: true });
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView();
  }

  submit.addEventListener("click", async () => {
    submit.disabled = true;
    const right = await mounted.answer();
    submit.disabled = false;
    if (!root.contains(submit)) return; // The learner went elsewhere while Python was running.
    if (typeof right === "string") {
      feedback.textContent = `${right} You can also choose “I don’t know”.`;
    } else finishQuestion(right);
  });
  $(".question", root).addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.matches("input")) submit.click();
  });
  $("[data-skip]", root).addEventListener("click", () => {
    stopPython();
    finishQuestion(false);
  });
  $("[data-end]", root).addEventListener("click", () => {
    stopPython();
    saveTest(null);
    show(null);
    $("h2", root).focus({ preventScroll: true });
  });
}

function renderResults(root, test, startTest) {
  const { questions, retryOf } = test;
  const { right, total, topics: byTopic } = score(questions, topicOf);
  const original = readProgress().tests.find(({ at }) => at === (retryOf ?? test.at));
  const missed = questions.filter(question => !question.right).length;
  root.innerHTML = `
    <div class="narrow">
      <h2 tabindex="-1">${retryOf ? "Retry" : "You got"}: ${right} of ${total}</h2>
      <p class="intro">${retryOf && original ? `Your first score stays ${original.right} of ${original.total}. ` : ""}${missed ? "The cards for what you missed now come first in Review." : "Nothing missed."}</p>
      <div class="onward">
        ${missed ? `<button class="primary" data-retry>Retry what you missed ${arrowRight}</button>` : ""}
        <button class="${missed ? "secondary" : "primary"}" data-new>New test</button>
      </div>
      <section class="scores"><h3>By topic</h3>
        <table><thead><tr><th scope="col">Topic</th><th scope="col">Right</th></tr></thead><tbody>
          ${Object.entries(byTopic)
            .map(
              ([id, [own, all]]) =>
                `<tr data-tone="${findTopic(id).tone}"><th scope="row"><a href="${learnLink(id)}">${findTopic(id).label}</a></th><td><span class="meter" aria-hidden="true"><i style="width:${(100 * own) / all}%"></i></span>${own} of ${all}</td></tr>`,
            )
            .join("")}
        </tbody></table>
      </section>
      <section class="all-cards"><h3>Every question</h3><ul class="card-list"></ul></section>
    </div>`;

  const list = $(".card-list", root);
  for (const question of questions) {
    const version = versionOf(question);
    const item = document.createElement("li");
    item.dataset.tone = version.topic.tone;
    item.innerHTML = `
      <details>
        <summary><span class="mono">${version.topic.label}</span><span>${inline(version.title)}</span>
          <span class="chip ${question.right ? "solved" : "missed"}">${question.right ? check : cross} ${question.right ? "Right" : "Missed"}</span></summary>
        <div class="back"><div class="asked"></div><div class="explanation"></div></div>
      </details>`;
    // Built only when opened: a test can have many questions.
    $("details", item).addEventListener(
      "toggle",
      () => {
        $(".asked", item).innerHTML = version.prompt ? `<p>${inline(version.prompt)}</p>` : "";
        mountSolution($(".explanation", item), version);
      },
      { once: true },
    );
    list.append(item);
  }

  const versionCount = id => findExercise(id).versions.length;
  $("[data-retry]", root)?.addEventListener("click", () =>
    startTest(retryQuestions(questions, versionCount), retryOf ?? test.at),
  );
  $("[data-new]", root).addEventListener("click", () => startTest(null));
}
