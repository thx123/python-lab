// Runs everything the lab claims about Python in the same Python that the page uses, and checks
// that the pieces of the content fit together.
import assert from "node:assert/strict";
import { test } from "node:test";
import { loadPyodide, version } from "pyodide";
import { cards, exercises, findCard, fixedCode, groups, topics } from "../src/catalog.js";
import { pythonUrl } from "../src/runtime/config.js";
import { installHarness } from "../src/runtime/harness.js";

const pyodide = await loadPyodide();
const runHarness = installHarness(pyodide);

function run(code, checks = []) {
  let output = "";
  const send = text => (output += text);
  const result = JSON.parse(runHarness(code, JSON.stringify(checks), 10_000, send));
  return { ...result, output: output.trimEnd() };
}

const lastLine = text => text.split("\n").at(-1);
const passes = (code, checks) => {
  const result = run(code, checks);
  return result.error === null && result.checks.every(check => check.passed);
};

// Records the variables of a program after each line, as { line, state } with every value's repr.
pyodide.runPython(`
import json, sys, types

def record(code):
    steps, line = [], None
    module = types.ModuleType("__main__")

    def note():
        if line is not None:
            values = {k: repr(v) for k, v in module.__dict__.items() if not k.startswith("__")}
            steps.append({"line": line, "state": values})

    def watch(frame, event, _):
        nonlocal line
        if frame.f_globals is not module.__dict__ or frame.f_code.co_name != "<module>":
            return None
        if event == "line" or event == "return":
            note()
            line = frame.f_lineno
        return watch

    sys.settrace(watch)
    try:
        exec(compile(code, "main.py", "exec"), module.__dict__)
    finally:
        sys.settrace(None)
    return json.dumps(steps)
`);
const record = code => JSON.parse(pyodide.globals.get("record")(code));

test("the page and the tests use the same Python", () => {
  assert.ok(pythonUrl.includes(`/v${version}/`), `${pythonUrl} is not version ${version}`);
});

test("ids are unique and work in a link", () => {
  for (const items of [topics, cards, exercises]) {
    const ids = items.map(item => item.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, /^[a-z][a-z0-9-]*$/);
  }
});

for (const topic of topics) {
  test(`topic: ${topic.label}`, async t => {
    assert.ok(groups.some(group => group.id === topic.group));
    assert.match(topic.docs.url, /^https:\/\//);
    assert.ok(topic.intro && topic.title);
    assert.ok(topic.cards.length >= 3, "too few cards");
    assert.ok(topic.pitfalls.length >= 1, "no pitfall");

    for (const example of [...topic.ideas, ...topic.pitfalls]) {
      await t.test(example.title, () => {
        assert.ok(example.text);
        if (example.language === "shell") return;
        const { output, error } = run(example.code);
        assert.equal(output, example.output);
        assert.equal(error && lastLine(error), example.error ?? null);
      });
    }

    await t.test(`trace: ${topic.trace.title}`, () => {
      const lineCount = topic.trace.code.split("\n").length;
      const recorded = topic.trace.language === "shell" ? null : record(topic.trace.code);
      let position = 0;
      for (const { line, state, note } of topic.trace.steps) {
        assert.ok(note && line >= 1 && line <= lineCount);
        if (!recorded) continue;
        const matches = step =>
          step.line === line &&
          Object.entries(state).every(([name, value]) => step.state[name] === value);
        const found = recorded.findIndex((step, index) => index >= position && matches(step));
        assert.ok(found >= 0, `line ${line} never leaves ${JSON.stringify(state)}`);
        position = found + 1;
      }
    });
  });
}

for (const exercise of exercises) {
  test(`exercise: ${exercise.id}`, async t => {
    assert.equal(findCard(exercise.card)?.topic, exercise.topic, "card from another topic");
    assert.ok(exercise.versions.length >= 2, "no variation");
    assert.ok(exercise.hints.length >= 1);

    for (const version of exercise.versions) {
      await t.test(`version ${version.index + 1}`, () => {
        assert.ok(version.why);
        checkVersion[exercise.kind](version);
      });
    }
  });
}

const checkVersion = {
  predict({ prompt, code, choices, answer }) {
    assert.ok(prompt || code);
    assert.ok(choices ? choices.length === 4 && !answer : answer);
    if (choices) assert.equal(new Set(choices).size, 4, "two choices are the same");
    if (!code) return;
    const { output, error } = run(code);
    const expected = choices ? choices[0] : answer;
    if (error) assert.match(lastLine(error), new RegExp(`(^|\\.)${expected}\\b`));
    else assert.equal(output, expected);
  },
  debug(version) {
    const { prompt, code, line, fix, checks } = version;
    const lines = code.split("\n");
    assert.ok(prompt && fix && lines[line - 1]?.trim());
    assert.ok(!passes(code, checks), "the bug does no harm");
    for (const fixable of [line, ...Object.keys(version.otherFixes ?? {}).map(Number)]) {
      const fixed = run(fixedCode(version, fixable), checks);
      assert.equal(fixed.error, null);
      for (const { passed, got } of fixed.checks) assert.ok(passed, `line ${fixable}: ${got}`);
    }
  },
  code({ prompt, starter, solution, checks }) {
    assert.ok(prompt);
    assert.equal(run(starter).error, null, "the starter code fails");
    assert.ok(!passes(starter, checks), "the starter code already passes");
    const { error, checks: results } = run(solution, checks);
    assert.equal(error, null);
    for (const { passed, got } of results) assert.ok(passed, got);
  },
};

// House style: no hyphens or dashes in prose. Code spans, addresses and numbers don't count.
function* prose(value, key = "") {
  const code = [
    "id",
    "group",
    "tone",
    "card",
    "kind",
    "language",
    "url",
    "code",
    "output",
    "error",
  ];
  const more = ["starter", "solution", "fix", "otherFixes", "checks", "choices", "answer", "state"];
  if (code.includes(key) || more.includes(key)) return;
  if (typeof value === "string") yield value;
  else if (value && typeof value === "object") {
    for (const [name, item] of Object.entries(value)) {
      if (name !== "topic") yield* prose(item, Array.isArray(value) ? key : name);
    }
  }
}

test("the prose has no hyphens, and no stray code marks", () => {
  for (const text of topics.flatMap(topic => [...prose(topic)])) {
    assert.equal(text.split("`").length % 2, 1, `unmatched code mark: ${text}`);
    assert.doesNotMatch(text.replace(/`[^`]*`/g, ""), /[-–—]/, text);
  }
});
