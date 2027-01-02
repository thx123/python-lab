// Practice: a list of every exercise, and one exercise at a time with hints and explanations.
import { exercises, kindLabels, topics } from "../catalog.js";
import { $, announce, escapeHtml } from "../dom.js";
import { arrowRight, check, cross } from "../icons.js";
import { learnLink, practiceLink, reviewLink } from "../links.js";
import { answerStatus, readProgress, recordAnswer } from "../progress.js";
import { mountQuestion, mountSolution } from "../question.js";
import { inline } from "../text.js";
import { exerciseRow } from "./learn.js";

const filters = { topic: "", kind: "", status: "" }; // Kept while the page is open.

export function renderPractice(root, { exercise, version }, onChange) {
  if (exercise) renderExercise(root, exercise, exercise.versions[version], onChange);
  else renderList(root);
}

function renderList(root) {
  const { answers } = readProgress();
  root.innerHTML = `
    <div class="narrow">
      <div class="bar"><h2 tabindex="-1">Practice</h2><div class="next-up"></div></div>
      <p class="intro">Predict, debug and write. Your first try is recorded separately, so retry as often as you like.</p>
      <div class="filters">
        <label>Topic ${select("topic", [["", "All topics"], ...topics.map(topic => [topic.id, topic.label])])}</label>
        <label>Kind ${select("kind", [["", "All kinds"], ...Object.entries(kindLabels)])}</label>
        <label>Status ${select("status", [
          ["", "Any status"],
          ["missed", "Missed"],
          ["new", "Not tried"],
          ["solved", "Solved"],
        ])}</label>
      </div>
      <div class="list"></div>
    </div>`;

  function showList() {
    const shown = exercises.filter(
      ({ id, topic, kind }) =>
        (!filters.topic || topic.id === filters.topic) &&
        (!filters.kind || kind === filters.kind) &&
        (!filters.status || answerStatus(answers[id]) === filters.status),
    );
    const sections = [...Map.groupBy(shown, exercise => exercise.topic)].map(
      ([topic, items]) => `
        <section data-tone="${topic.tone}">
          <h3 class="mono"><a href="${learnLink(topic.id)}">${topic.label}</a></h3>
          <ul class="rows">${items.map(exercise => exerciseRow(exercise, answers)).join("")}</ul>
        </section>`,
    );
    $(".list", root).innerHTML = sections.join("") || '<p class="empty">No exercises match.</p>';
    const next = firstToDo(shown, answers);
    $(".next-up", root).innerHTML = next
      ? `<a class="button primary" href="${practiceLink(next.id)}">${answers[next.id] ? "Retry a miss" : "Start"} ${arrowRight}</a>`
      : "";
  }

  root.querySelectorAll("select").forEach(element =>
    element.addEventListener("change", () => {
      filters[element.name] = element.value;
      showList();
    }),
  );
  showList();
}

function select(name, options) {
  const items = options.map(
    ([value, label]) =>
      `<option value="${value}" ${filters[name] === value ? "selected" : ""}>${label}</option>`,
  );
  return `<select name="${name}">${items.join("")}</select>`;
}

// Where to start: missed exercises first, then new ones.
function firstToDo(items, answers) {
  const withStatus = status => items.find(({ id }) => answerStatus(answers[id]) === status);
  return withStatus("missed") ?? withStatus("new");
}

// The next one in the list that isn't solved, starting again from the top after the last.
function nextToDo(exercise, answers) {
  const position = exercises.indexOf(exercise);
  return [...exercises.slice(position + 1), ...exercises.slice(0, position)].find(
    ({ id }) => answerStatus(answers[id]) !== "solved",
  );
}

function renderExercise(root, exercise, question, onChange) {
  const { id, title, topic, versions } = exercise;
  const { hints } = question;
  root.innerHTML = `
    <article class="narrow exercise" data-tone="${topic.tone}">
      <div class="bar">
        <span class="mono"><a href="${learnLink(topic.id)}">${topic.label}</a> · ${kindLabels[exercise.kind]}</span>
        <div><a class="button" href="#practice">All exercises</a></div>
      </div>
      <h2 tabindex="-1">${inline(title)}</h2>
      ${versions.length > 1 ? `<nav class="versions" aria-label="Variations">${versions.map((_, index) => `<a href="${practiceLink(id, index)}" ${index === question.index ? 'aria-current="page"' : ""}>${index ? `Variation ${index}` : "Original"}</a>`).join("")}</nav>` : ""}
      <div class="question"></div>
      <div class="panel-actions answer-actions">
        <button class="primary" data-check>Check answer</button>
        <button class="secondary" data-retry hidden>Try again</button>
        <button class="secondary" data-hint>Hint</button>
        <button class="secondary" data-solution>Show answer</button>
      </div>
      <ol class="hints" hidden></ol>
      <div class="feedback" role="status"></div>
      <div class="explanation" hidden></div>
      <div class="onward" hidden></div>
    </article>`;

  const checkButton = $("[data-check]", root);
  const retryButton = $("[data-retry]", root);
  const hintButton = $("[data-hint]", root);
  const solutionButton = $("[data-solution]", root);
  const hintList = $(".hints", root);
  const feedback = $(".feedback", root);
  const explanation = $(".explanation", root);
  const isCode = exercise.kind === "code";
  let mounted;
  let attempted = false; // Whether this visit has recorded an attempt.
  let hintsShown = 0;

  function start() {
    mounted = mountQuestion($(".question", root), question);
    feedback.innerHTML = "";
    explanation.hidden = true;
    $(".onward", root).hidden = true;
    checkButton.hidden = false;
    retryButton.hidden = true;
    solutionButton.hidden = false;
  }

  function record(right) {
    recordAnswer(id, right);
    attempted = true;
    onChange();
  }

  function showExplanation() {
    explanation.hidden = false;
    mountSolution(explanation, question);
    solutionButton.hidden = true;
    showOnward();
  }

  function showOnward() {
    const variation = versions[(question.index + 1) % versions.length];
    const next = nextToDo(exercise, readProgress().answers);
    // The next exercise can belong to a topic that the learner hasn't read yet, so offer that first.
    const lesson = next && next.topic.id !== topic.id ? next.topic : undefined;
    const onward = $(".onward", root);
    onward.hidden = false;
    onward.innerHTML = `
      ${variation !== question ? `<a class="button" href="${practiceLink(id, variation.index)}">Try a variation</a>` : ""}
      ${lesson ? `<a class="button primary" href="${learnLink(lesson.id)}">Learn next: ${escapeHtml(lesson.label)} ${arrowRight}</a>` : ""}
      ${next ? `<a class="button ${lesson ? "" : "primary"}" href="${practiceLink(next.id)}">Next: ${escapeHtml(next.title)} ${arrowRight}</a>` : '<a class="button primary" href="#test">All solved. Take a test</a>'}`;
  }

  checkButton.addEventListener("click", async () => {
    checkButton.disabled = true;
    const right = await mounted.answer();
    checkButton.disabled = false;
    if (!root.contains(feedback)) return; // The learner went elsewhere while Python was running.
    if (typeof right === "string") {
      feedback.innerHTML = `<p>${escapeHtml(right)}</p>`;
      return;
    }
    record(right);
    mounted.lock(right);
    if (right) {
      feedback.innerHTML = `<p class="right">${check} Right.</p>`;
      if (!isCode) checkButton.hidden = true;
      retryButton.hidden = isCode;
      showExplanation();
    } else {
      feedback.innerHTML = `
        <p class="wrong">${cross} Not yet.</p>
        <p>Its <a class="link" href="${reviewLink(question.card)}">review card</a> now comes first in Review.</p>`;
      if (!isCode) {
        checkButton.hidden = true;
        retryButton.hidden = false;
        retryButton.focus();
      }
    }
  });

  $(".question", root).addEventListener("keydown", event => {
    if (event.key === "Enter" && event.target.matches("input") && !checkButton.hidden) {
      checkButton.click();
    }
  });

  retryButton.addEventListener("click", () => {
    start();
    mounted.focus();
  });

  hintButton.addEventListener("click", () => {
    hintList.hidden = false;
    hintList.insertAdjacentHTML("beforeend", `<li>${inline(hints[hintsShown])}</li>`);
    announce(hintList.lastElementChild.textContent);
    hintsShown += 1;
    if (hintsShown === hints.length) hintButton.hidden = true;
  });

  // Looking at the answer before trying counts as a miss.
  solutionButton.addEventListener("click", () => {
    if (!attempted) {
      record(false);
      feedback.innerHTML = "<p>Recorded as a miss. Try it again, or try a variation.</p>";
    }
    if (!isCode) {
      mounted.lock();
      checkButton.hidden = true;
      retryButton.hidden = false;
    }
    showExplanation();
  });

  start();
}
