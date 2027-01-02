// Runs everything the lab claims about Python in the same Python that the page uses, and checks
// that the pieces of the content fit together.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { loadPyodide, version } from "pyodide";
import {
  answerCode,
  cards,
  exercises,
  findCard,
  fixedCode,
  groups,
  topics,
} from "../src/catalog.js";
import { paragraphs } from "../src/text.js";
import { pythonUrl } from "../src/runtime/config.js";
import { installHarness } from "../src/runtime/harness.js";
import { wrongFills } from "./wrong-fills.js";

const pyodide = await loadPyodide();
const runHarness = installHarness(pyodide);

function run(code, checks = []) {
  let output = "";
  const send = text => (output += text);
  const result = JSON.parse(runHarness(code, JSON.stringify(checks), 10_000, send));
  return { ...result, output: output.trimEnd() };
}

// Runs code that a browser can't, such as threads, with the Python on this computer. It is a file,
// because each new process imports it.
function runOnDesktop(code) {
  const folder = mkdtempSync(join(tmpdir(), "python-lab-"));
  try {
    writeFileSync(join(folder, "main.py"), code);
    const options = { cwd: folder, encoding: "utf8", stdio: "pipe", timeout: 30_000 };
    return { output: execFileSync("python3", ["main.py"], options).trimEnd(), error: null };
  } catch (error) {
    if (error.code) throw error; // Python is missing, or took too long.
    return { output: error.stdout.trimEnd(), error: error.stderr.trimEnd() };
  } finally {
    rmSync(folder, { recursive: true });
  }
}

const lastLine = text => text.split("\n").at(-1);
const passes = (code, checks) => {
  const result = run(code, checks);
  return result.error === null && result.checks.every(check => check.passed);
};

// Records the variables of a program after each line, as { line, state } with every value's repr.
pyodide.runPython(`
import contextlib, io, json, sys, types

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
        with contextlib.redirect_stdout(io.StringIO()):
            exec(compile(code, "main.py", "exec"), module.__dict__)
    finally:
        sys.settrace(None)
    return json.dumps(steps)
`);
const record = code => JSON.parse(pyodide.globals.get("record")(code));

test("the page and the tests use the same Python", () => {
  assert.ok(pythonUrl.includes(`/v${version}/`), `${pythonUrl} is not version ${version}`);
});

test("asyncio.run works, and reports what can't work", () => {
  const nested = `import asyncio
async def inner():
    pass
async def main():
    asyncio.run(inner())
asyncio.run(main())`;
  assert.match(run(nested).error, /cannot be called from a running event loop$/);
  const stuck = `import asyncio
async def main():
    await asyncio.Event().wait()
asyncio.run(main())`;
  assert.match(run(stuck).error, /Every task is waiting for something that can never happen\.$/);
  // An error doesn't get in the way of the next program.
  const fine = run("import asyncio\nprint(asyncio.run(asyncio.sleep(0, 'fine')))");
  assert.deepEqual([fine.output, fine.error], ["fine", null]);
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
        // The browser tests run the pytest examples, because pytest has to be downloaded.
        if (["shell", "pytest"].includes(example.language) || example.needs) return;
        const isDesktop = example.language === "desktop";
        const { output, error } = isDesktop ? runOnDesktop(example.code) : run(example.code);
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

    for (const version of exercise.versions) {
      await t.test(`version ${version.index + 1}`, () => {
        assert.ok(version.why);
        assert.ok(version.hints.length >= 1);
        checkVersion[exercise.kind](version);
      });
    }
  });
}

const checkVersion = {
  predict({ prompt, code, choices }) {
    assert.ok(prompt || code);
    assert.equal(choices.length, 4);
    assert.equal(new Set(choices).size, 4, "two choices are the same");
    if (!code) return;
    const { output, error } = run(code);
    if (error) assert.match(lastLine(error), new RegExp(`(^|\\.)${choices[0]}\\b`));
    else assert.equal(output, choices[0]);
  },
  debug(version) {
    const { prompt, code, line, fix, checks } = version;
    const lines = code.split("\n");
    assert.ok(prompt && fix && lines[line - 1]?.trim());
    assert.ok(!passes(code, checks), "the bug does no harm");
    // The prompt says what goes wrong, in the same words as Python.
    const { output, error } = run(code);
    const wrong = error ? lastLine(error).split(":")[0].split(".").at(-1) : lastLine(output);
    assert.ok(prompt.includes(wrong), `the prompt doesn't mention ${wrong}`);
    for (const fixable of [line, ...Object.keys(version.otherFixes ?? {}).map(Number)]) {
      const fixed = run(fixedCode(version, fixable), checks);
      assert.equal(fixed.error, null);
      for (const { passed, got } of fixed.checks) assert.ok(passed, `line ${fixable}: ${got}`);
    }
    const answer = run(answerCode(version));
    assert.equal(answer.error, null);
    assert.ok(answer.output, "the answer prints nothing");
  },
  code(version) {
    const { id, index, prompt, code, example, starter, solution, checks } = version;
    assert.ok(prompt);
    // Little to type: a few short gaps, where the idea is.
    const gaps = [...code.matchAll(/«(.*?)»/g)].map(([, text]) => text);
    assert.ok(gaps.length >= 1 && gaps.length <= 3, `${gaps.length} gaps`);
    for (const text of gaps) assert.ok(text && text.length <= 32, `too much to type: ${text}`);
    assert.doesNotMatch(solution, /[«»]|___/);
    assert.doesNotMatch(run(starter).error ?? "", /SyntaxError/, "gaps break the syntax");
    const { output, error, checks: results } = run(solution, checks);
    assert.equal(error, null);
    assert.ok(output, "the example prints nothing");
    for (const { passed, got } of results) assert.ok(passed, got);
    const wrong = wrongFills[`${id}/${index + 1}`];
    assert.ok(wrong?.length, "no wrong ways to fill it in wrong-fills.js");
    for (const fills of wrong) {
      assert.equal(fills.length, gaps.length, `not one fill for each gap: ${fills}`);
      const rest = [...fills];
      const program = code.replace(/«.*?»/g, () => rest.shift());
      assert.ok(
        !passes(`${program}\n\n\n${example}`, checks),
        `also passes: ${fills.join(" and ")}`,
      );
    }
  },
};

test("the wrong fills belong to exercises", () => {
  const versions = exercises.flatMap(({ kind, versions }) => (kind === "code" ? versions : []));
  const names = versions.map(({ id, index }) => `${id}/${index + 1}`);
  assert.deepEqual(Object.keys(wrongFills).toSorted(), names.toSorted());
});

// House style: no hyphens or dashes in prose. Code spans, addresses and numbers don't count.
function* prose(value, key = "") {
  const code = [
    "id",
    "group",
    "tone",
    "card",
    "kind",
    "language",
    "needs",
    "url",
    "code",
    "setup",
    "after",
    "output",
    "error",
  ];
  const more = ["example", "fix", "otherFixes", "checks", "choices", "state"];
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

// The fields whose text is shown as body text. A tip is a button, which would not work in a heading,
// a summary or a hidden label.
const bodyTexts = ({ intro, ideas, pitfalls, cards, exercises }) => [
  intro,
  ...[...ideas, ...pitfalls].map(({ text }) => text),
  ...cards.map(({ back }) => back),
  ...exercises.flatMap(({ versions }) => versions.map(({ why }) => why)),
];
const countTips = texts => texts.join("\n\n").split('class="tip-btn"').length - 1;

const emptyPart = /<(code|li|button)\b[^>]*>\s*<\/\1>|(?:"pair-key"|"pair-val"|hidden)>\s*<\/span>/;

test("marks are complete, and tips stay in the body text", () => {
  for (const topic of topics) {
    const all = [...prose(topic)].map(paragraphs);
    assert.equal(countTips(all), countTips(bodyTexts(topic).map(paragraphs)), topic.id);
    for (const html of all) {
      assert.doesNotMatch(html, emptyPart);
      // What is left of a broken mark. Brackets outside code are always a mistake.
      const words = html.replace(/<code>.*?<\/code>/g, "code").replace(/<[^>]*>/g, "\n");
      assert.doesNotMatch(words, /[[\]]|\*\*|^\* | :: /m, html);
    }
  }
});

test("both sides of a comparison do the same", () => {
  const examples = topics.flatMap(({ ideas, pitfalls }) => [...ideas, ...pitfalls]);
  const compared = examples.filter(({ compare }) => compare);
  assert.ok(compared.length);
  for (const { title, compare } of compared) {
    const { setup, sides, after = "" } = compare;
    const names = Object.keys(record(setup).at(-1).state);
    const [left, right, ...more] = sides.map(({ label, code }) => {
      assert.ok(label, title);
      const { error, output } = run(`${setup}\n${code}\n${after}`);
      assert.equal(error, null, title);
      const { state } = record(`${setup}\n${code}\n${after}`).at(-1);
      // Two functions are never at the same address.
      const values = Object.entries(state).map(([name, value]) => [
        name,
        value.replace(/ at 0x\w+/, ""),
      ]);
      return { output, values: new Map(values) };
    });
    assert.deepEqual(more, [], title);
    assert.equal(left.output, right.output, title);
    const shared = [...left.values.keys()].filter(name => right.values.has(name));
    for (const name of shared) assert.equal(left.values.get(name), right.values.get(name), title);
    const results = shared.filter(name => !names.includes(name));
    assert.ok(left.output || results.length, `nothing to compare: ${title}`);
  }
});
