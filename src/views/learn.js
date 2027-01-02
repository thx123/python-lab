// Learn: one topic at a time, with examples to run, a trace to step through and the usual traps.
import { exercises, groups, plainId, topics } from "../catalog.js";
import { listing, mountExample } from "../code-panel.js";
import { $, $$, escapeHtml, highlight } from "../dom.js";
import { mountFeedback } from "../feedback.js";
import { arrowLeft, arrowRight, externalIcon } from "../icons.js";
import { learnLink, practiceLink } from "../links.js";
import { answerStatus, readProgress, tally } from "../progress.js";
import { inline, paragraphs } from "../text.js";

// On phones the list of topics is folded, so that the lesson comes first. Its button is hidden on
// wider screens, so the list must open when a window grows or a tablet turns.
const phone = matchMedia("(max-width: 860px)");
phone.addEventListener("change", foldTopics);

function foldTopics() {
  const list = $(".topics");
  if (list) list.open = !phone.matches;
}

export function renderLearn(root, { topic, part }, _, openComments = false) {
  const { answers } = readProgress();
  root.innerHTML = `
    <div class="learn" data-tone="${topic.tone}">
      ${topicList(topic, answers)}
      <article class="lesson">${lesson(topic, answers)}</article>
    </div>`;
  const parts = [...topic.ideas, ...topic.pitfalls];
  $$(".example", root).forEach((container, index) => mountExample(container, parts[index]));
  mountTrace($(".trace", root), topic.trace);
  if (location.pathname !== "/python/") {
    const hash = `learn/${topic.id}`;
    mountFeedback($(".lesson", root), {
      title: topic.label,
      hash,
      term: hash,
      autoOpen: openComments,
    });
  }
  foldTopics();
  return part && document.getElementById(`part-${part}`);
}

function topicList(current, answers) {
  const sections = groups.map(group => {
    const links = topics
      .filter(topic => topic.group === group.id)
      .map(topic => {
        const { total, latest, tried } = tally(exercisesOf(topic), answers);
        const state = latest === total ? "done" : tried ? "started" : "";
        const label = { done: ", all exercises solved", started: `, ${latest} of ${total} solved` };
        return `<li><a href="${learnLink(topic.id)}" ${topic === current ? 'aria-current="page"' : ""}><i class="node ${state}"></i>${topic.label}<span class="sr">${label[state] ?? ""}</span></a></li>`;
      });
    return `<li data-tone="${group.tone}"><span class="mono">${group.label}</span><ul>${links.join("")}</ul></li>`;
  });
  return `
    <details class="topics" open>
      <summary>Topics</summary>
      <nav aria-label="Topics"><ul>${sections.join("")}</ul></nav>
    </details>`;
}

const exercisesOf = topic => exercises.filter(exercise => exercise.topic.id === topic.id);

function lesson(topic, answers) {
  const position = topics.findIndex(({ id }) => id === topic.id);
  const previous = topics[position - 1];
  const next = topics[position + 1];
  const step = (target, content, label) =>
    target
      ? `<a class="button" href="${learnLink(target.id)}" aria-label="${label}: ${escapeHtml(target.label)}">${content}</a>`
      : "";
  return `
    <div class="bar">
      <span class="mono">Topic ${position + 1} of ${topics.length}: ${topic.label}</span>
      <div>${step(previous, arrowLeft, "Previous topic")}${step(next, `Next topic ${arrowRight}`, "Next topic")}</div>
    </div>
    <h2 tabindex="-1">${inline(topic.title)}</h2>
    <div class="intro">${paragraphs(topic.intro)}</div>
    ${topic.ideas.map(section).join("")}
    <section class="part"><h3>Step through it: ${inline(topic.trace.title)}</h3><div class="trace"></div></section>
    <h3 class="divider">Watch out</h3>
    ${topic.pitfalls.map(section).join("")}
    <section class="next">
      <h3>Now try it yourself</h3>
      <ul class="rows">${exercisesOf(topic)
        .map(exercise => exerciseRow(exercise, answers))
        .join("")}</ul>
      <p><a class="link" href="${topic.docs.url}" target="_blank" rel="noopener">Read more: ${topic.docs.label} ${externalIcon}</a></p>
    </section>
    <div class="lesson-end">${lessonEnd(next)}</div>`;
}

// Where to go after the exercises, so that nobody has to scroll back up.
const lessonEnd = next =>
  next
    ? `<a class="button primary" href="${learnLink(next.id)}">Next topic: ${escapeHtml(next.label)} ${arrowRight}</a>`
    : `<p>That was the last topic.</p><a class="button primary" href="#test">Take a test ${arrowRight}</a>`;

const section = ({ title, text, compare }) => {
  const [lead, ...rest] = compare ? text.split("\n\n") : [text];
  return `
  <section class="part" id="part-${plainId(title)}">
    <h3>${inline(title)}</h3>
    ${paragraphs(lead)}
    ${compare ? comparison(compare) : ""}
    ${rest.length ? paragraphs(rest.join("\n\n")) : ""}
    <div class="example"></div>
  </section>`;
};

// The same idea written two ways, side by side.
const comparison = ({ sides }) => `
  <div class="compare">${sides
    .map(
      ({ label, code }) =>
        `<div><div class="compare-head">${inline(label)}</div>${listing(code)}</div>`,
    )
    .join("")}</div>`;

const statusLabels = { new: "Not tried", missed: "Missed", solved: "Solved" };
const kinds = { predict: "Predict", debug: "Debug", code: "Code" };

export function exerciseRow({ id, title, kind }, answers) {
  const status = answerStatus(answers[id]);
  const onFirstTry = status === "solved" && answers[id].first;
  return `
    <li><a class="row" href="${practiceLink(id)}">
      <span class="mono">${kinds[kind]}</span><span>${title}</span>
      <span class="chip ${status}">${onFirstTry ? "Solved first try" : statusLabels[status]}</span>
    </a></li>`;
}

// Steps through code that has already been run: which line just ran, and what each name holds.
function mountTrace(container, { code, steps, language }) {
  let position = 0;
  const lines = code
    .split("\n")
    .map(
      (line, index) =>
        `<div class="line"><b>${index + 1}</b><code>${highlight(line) || " "}</code></div>`,
    );
  container.innerHTML = `
    <div class="panel lines" tabindex="0" role="group" aria-label="Code">${lines.join("")}</div>
    <div class="trace-side">
      <div class="bar">
        <span class="mono"></span>
        <div><button class="button" data-back aria-label="Previous step">${arrowLeft}</button><button class="button" data-next>Next step ${arrowRight}</button></div>
      </div>
      <button class="link" data-reset-trace>Reset trace</button>
      <div aria-live="polite"><p class="trace-note"></p><table><caption class="sr">${language === "shell" ? "Files after this line" : "Values after this line"}</caption><tbody></tbody></table></div>
    </div>`;
  const back = $("[data-back]", container);
  const next = $("[data-next]", container);

  function show(step) {
    position = step;
    const { line, note, state } = steps[position];
    $$(".line", container).forEach((element, index) =>
      element.classList.toggle("now", index === line - 1),
    );
    $(".mono", container).textContent = `Step ${position + 1} of ${steps.length}`;
    $(".trace-note", container).innerHTML =
      `<span class="sr">After line ${line}: </span>${inline(note)}`;
    $("tbody", container).innerHTML = Object.entries(state)
      .map(
        ([name, value]) =>
          `<tr><th scope="row"><code>${escapeHtml(name)}</code></th><td><code>${escapeHtml(value)}</code></td></tr>`,
      )
      .join("");
    back.disabled = position === 0;
    next.disabled = position === steps.length - 1;
  }

  back.addEventListener("click", () => {
    show(position - 1);
    if (back.disabled) next.focus();
  });
  next.addEventListener("click", () => {
    show(position + 1);
    if (next.disabled) back.focus();
  });
  $("[data-reset-trace]", container).addEventListener("click", () => {
    show(0);
    next.focus();
  });
  show(0);
}
