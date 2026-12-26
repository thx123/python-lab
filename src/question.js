// One question, in Practice or in a test. It shows the question and works out whether an answer
// is right. What happens next is up to the view.
import { fixedCode, fixFor, sameOutput } from "./catalog.js";
import { listing, mountEditor, mountExample } from "./code-panel.js";
import { $, $$, escapeHtml, highlight, inline, paragraphs } from "./dom.js";
import { check, cross } from "./icons.js";
import { shuffle } from "./quiz.js";
import { recall, remember } from "./storage.js";

const defaultPrompt = "What does this print?";

// Returns { answer, lock, focus }. answer() resolves to true or false, to undefined if there is
// no answer yet, or to null if Python could not check it. With showChecks, it also lists what
// each check of the code found.
export function mountQuestion(container, question, { showChecks = true, draft = true } = {}) {
  container.innerHTML = `
    <div class="prompt">${paragraphs(question.prompt ?? defaultPrompt)}</div>
    <div class="ask"></div>`;
  return mounts[question.kind]($(".ask", container), question, { showChecks, draft });
}

const mounts = {
  predict: (ask, question) =>
    question.choices ? mountChoices(ask, question) : mountTyped(ask, question),
  debug: mountLines,
  code: mountCode,
};

function radios(ask, isRight) {
  const inputs = $$("input", ask);
  const chosen = () => inputs.find(input => input.checked);
  return {
    answer: async () => (chosen() ? isRight(chosen().value) : undefined),
    lock(right) {
      for (const input of inputs) input.disabled = true;
      if (right !== undefined)
        chosen()
          ?.closest("label")
          .classList.add(right ? "right" : "wrong");
    },
    focus: () => inputs[0].focus(),
  };
}

function mountChoices(ask, { prompt, code, choices }) {
  const options = shuffle(choices).map(
    choice => `
      <label class="choice"><input type="radio" name="answer" value="${escapeHtml(choice)}"><code>${escapeHtml(choice)}</code></label>`,
  );
  ask.innerHTML = `
    ${code ? `<div class="panel">${listing(code)}</div>` : ""}
    <fieldset class="choices"><legend class="sr">${inline(prompt ?? defaultPrompt)}</legend>${options.join("")}</fieldset>`;
  return radios(ask, value => value === choices[0]);
}

function mountTyped(ask, { code, answer }) {
  ask.innerHTML = `
    <div class="panel">${listing(code)}</div>
    <label class="typed"><span>Type the output exactly</span>
      <input type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></label>`;
  const input = $("input", ask);
  return {
    answer: async () => (input.value.trim() ? sameOutput(input.value, answer) : undefined),
    lock(right) {
      input.disabled = true;
      if (right !== undefined) input.classList.add(right ? "right" : "wrong");
    },
    focus: () => input.focus(),
  };
}

function mountLines(ask, question) {
  const lines = question.code.split("\n").map((line, index) => {
    const number = index + 1;
    const code = `<b>${number}</b><code>${highlight(line) || " "}</code>`;
    if (!line.trim()) return `<div class="line">${code}</div>`;
    return `<label class="line"><input class="sr" type="radio" name="answer" value="${number}" aria-label="Line ${number}: ${escapeHtml(line.trim())}">${code}</label>`;
  });
  ask.innerHTML = `
    <fieldset class="panel lines"><legend class="sr">Choose the line with the bug</legend>${lines.join("")}</fieldset>`;
  return radios(ask, line => fixFor(question, Number(line)) !== undefined);
}

function mountCode(ask, question, { showChecks, draft }) {
  const { id, index, starter, checks } = question;
  const draftName = `draft:${id}/${index + 1}`;
  ask.innerHTML = `<div class="code-editor"></div><ul class="checks" hidden></ul>`;
  const editor = mountEditor($(".code-editor", ask), {
    code: starter,
    draft: draft ? recall(draftName) : null,
    onEdit: code => draft && remember(draftName, code === starter ? null : code),
  });
  const list = $(".checks", ask);

  async function answer() {
    list.hidden = true;
    const { outcome, error, checks: results } = await editor.check(checks);
    if (!ask.isConnected || outcome === "stopped") return undefined;
    if (outcome === "crashed" || outcome === "unavailable") return null;
    if (outcome === "timeout" || error) return false;
    if (showChecks) {
      list.hidden = false;
      list.innerHTML = results.map((result, at) => checkRow(checks[at], result)).join("");
    }
    return results.every(result => result.passed);
  }

  return { answer, lock() {}, focus: editor.focus };
}

function checkRow({ call, want, raises }, { passed, got }) {
  const expected = raises ? `raises ${raises}` : want;
  return `
    <li class="${passed ? "right" : "wrong"}">
      <span>${passed ? check : cross}<span class="sr">${passed ? "Passed" : "Failed"}</span></span>
      <div><code>${escapeHtml(call)}</code>
      ${passed ? "" : `<small>Expected <code>${escapeHtml(expected)}</code></small><small>Got <code>${escapeHtml(got)}</code></small>`}</div>
    </li>`;
}

// The answer and why it is right, with code to run.
export function mountSolution(container, question) {
  const { kind, code, choices, answer, line, solution, why } = question;
  const answers = {
    predict: () =>
      `<p class="solution">Answer: <code>${escapeHtml(choices?.[0] ?? answer)}</code></p>`,
    debug: () => `<p class="solution">The bug is on line ${line}.${otherLine(question)}</p>`,
    code: () => '<p class="solution">One way to write it is below.</p>',
  };
  container.innerHTML = `${answers[kind]()}${paragraphs(why)}<div class="runnable"></div>`;
  const runnable = { predict: code, debug: line && fixedCode(question), code: solution }[kind];
  if (runnable) mountExample($(".runnable", container), { code: runnable });
}

function otherLine({ otherFixes }) {
  const lines = Object.keys(otherFixes ?? {});
  return lines.length ? ` You could fix it on line ${lines.join(" or ")} instead.` : "";
}
