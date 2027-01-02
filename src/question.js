// One question, in Practice or in a test. It shows the question and works out whether an answer
// is right. What happens next is up to the view.
import { answerCode, fixFor, gap } from "./catalog.js";
import { listing, mountEditor, mountExample } from "./code-panel.js";
import { $, $$, announce, escapeHtml, highlight } from "./dom.js";
import { check, cross } from "./icons.js";
import { shuffle } from "./quiz.js";
import { recall, remember } from "./storage.js";
import { paragraphs, plain } from "./text.js";

const defaultPrompt = "What does this print?";

// Returns { answer, lock, focus }. answer() resolves to true or false, or to a sentence that says
// why there is no result. With showChecks, it also lists what each check of the code found.
export function mountQuestion(container, question, { showChecks = true, draft = true } = {}) {
  container.innerHTML = `
    <div class="prompt">${paragraphs(question.prompt ?? defaultPrompt)}</div>
    <div class="ask"></div>`;
  return mounts[question.kind]($(".ask", container), question, { showChecks, draft });
}

const mounts = {
  predict: mountChoices,
  debug: mountLines,
  code: mountCode,
};

function radios(ask, isRight) {
  const inputs = $$("input", ask);
  const chosen = () => inputs.find(input => input.checked);
  return {
    answer: async () => (chosen() ? isRight(chosen().value) : "Choose an answer first."),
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
    <fieldset class="choices"><legend class="sr">${escapeHtml(plain(prompt ?? defaultPrompt))}</legend>${options.join("")}</fieldset>`;
  return radios(ask, value => value === choices[0]);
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
  const draftName = `draft:gaps/${id}/${index + 1}`;
  ask.innerHTML = `
    <p class="gaps"><span id="gaps">Replace each <code>${gap}</code>. A click selects one.</span>
      <button class="small" data-next-gap>Next gap</button></p>
    <div class="code-editor"></div>
    <ul class="checks" hidden></ul>`;
  const editor = mountEditor($(".code-editor", ask), {
    code: starter,
    draft: draft ? recall(draftName) : null,
    onEdit: code => draft && remember(draftName, code === starter ? null : code),
  });
  const list = $(".checks", ask);
  const area = $("textarea", ask);
  area.setAttribute("aria-describedby", `gaps ${area.getAttribute("aria-describedby")}`);
  area.addEventListener("click", () => selectClickedGap(area));
  $("[data-next-gap]", ask).addEventListener("click", () => selectNextGap(area));

  async function answer() {
    list.hidden = true;
    const code = area.value;
    const [first] = findGaps(code);
    if (first !== undefined) {
      const line = code.slice(0, first).split("\n").length;
      return `Fill every gap first. There is a ${gap} on line ${line}.`;
    }
    const { outcome, error, checks: results } = await editor.check(checks);
    if (outcome === "stopped") return "Stopped, so nothing was recorded.";
    if (outcome === "crashed" || outcome === "unavailable") {
      return "Python could not check this, so nothing was recorded. The other kinds of exercise work without it.";
    }
    // The result is about the code that ran, not about what is there now.
    if (area.value !== code) {
      return "The code changed during the check, so nothing was recorded. Check it again.";
    }
    if (outcome === "timeout" || error) return false;
    if (showChecks) {
      list.hidden = false;
      list.innerHTML = results.map((result, at) => checkRow(checks[at], result)).join("");
    }
    return results.every(result => result.passed);
  }

  return { answer, lock() {}, focus: editor.focus };
}

// Where each gap starts. A longer name with ___ in it isn't one.
const findGaps = code =>
  [...code.matchAll(new RegExp(`(?<!\\w)${gap}(?!\\w)`, "g"))].map(match => match.index);

// With a gap selected, typing replaces it.
const selectGap = (area, start) => area.setSelectionRange(start, start + gap.length);

function selectClickedGap(area) {
  const { value, selectionStart: caret, selectionEnd } = area;
  if (caret !== selectionEnd) return;
  const clicked = findGaps(value).find(start => start <= caret && caret <= start + gap.length);
  if (clicked !== undefined) selectGap(area, clicked);
}

// Goes to the first gap after the cursor, or starts again from the top.
function selectNextGap(area) {
  const gaps = findGaps(area.value);
  area.focus();
  if (!gaps.length) return announce("No gaps left");
  const start = gaps.find(start => start >= area.selectionEnd) ?? gaps[0];
  selectGap(area, start);
  scrollToPosition(area, start);
}

// Selecting text doesn't bring it into view, so on a small screen it could stay hidden.
function scrollToPosition(area, position) {
  const lines = area.value.split("\n");
  const before = area.value.slice(0, position).split("\n");
  const width = Math.max(...lines.map(line => line.length));
  area.scrollLeft = (area.scrollWidth * before.at(-1).length) / width - area.clientWidth / 2;
  area.scrollTop = (area.scrollHeight * before.length) / lines.length - area.clientHeight / 2;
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
  const { kind, choices, line, why } = question;
  const answers = {
    predict: () => `<p class="solution">Answer: <code>${escapeHtml(choices[0])}</code></p>`,
    debug: () => `<p class="solution">The bug is on line ${line}.${otherLine(question)}</p>`,
    code: () => '<p class="solution">One way to fill the gaps is below.</p>',
  };
  container.innerHTML = `${answers[kind]()}${paragraphs(why)}<div class="runnable"></div>`;
  const code = answerCode(question);
  if (code) mountExample($(".runnable", container), { code });
}

function otherLine({ otherFixes }) {
  const lines = Object.keys(otherFixes ?? {});
  return lines.length ? ` You could fix it on line ${lines.join(" or ")} instead.` : "";
}
