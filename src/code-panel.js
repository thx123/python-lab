// Code on the page: a listing, an example that turns into an editor, and the editor itself.
import { $, announce, escapeHtml, highlight } from "./dom.js";
import { cross, play, restart, stop } from "./icons.js";
import { limits } from "./runtime/config.js";
import { runPython, stopPython } from "./runtime/python.js";

export const listing = code => `<pre class="listing"><code>${highlight(code)}</code></pre>`;

const languageNames = { shell: "Terminal", desktop: "Python on your computer", pytest: "pytest" };

// What to run for the code in an editor. A pytest example is a file of tests, so pytest runs it.
const programs = {
  python: code => code,
  pytest: code => `import sys, pytest
from pathlib import Path

Path("test_main.py").write_text(${JSON.stringify(code)}, encoding="utf-8")
sys.dont_write_bytecode = True  # Or a quick second run could use the old tests.
sys.modules.pop("test_main", None)
pytest.main(["-q", "-p", "no:cacheprovider", "test_main.py"])`,
};

// Shows code with its known output. "Try it" replaces it with an editor and runs it. "Close" there
// brings the original back.
export function mountExample(container, example) {
  const { code, output, error, language } = example;
  const result = [output, error].filter(Boolean).join("\n");
  const canRun = !language || language in programs;
  container.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <span class="mono">${languageNames[language] ?? "Python"}</span>
        ${canRun ? `<button class="small" data-try>${play} Try it</button>` : ""}
      </div>
      ${listing(code)}
      ${result ? `<div class="output"><span class="mono">Prints</span><pre${error ? ' class="bad"' : ""}>${escapeHtml(result)}</pre></div>` : ""}
    </div>`;
  $("[data-try]", container)?.addEventListener("click", () => {
    const editor = mountEditor(container, {
      code,
      language,
      onClose() {
        mountExample(container, example);
        $("[data-try]", container).focus();
      },
    });
    editor.focus();
    editor.run();
  });
}

const outcomeText = {
  finished: "Finished.",
  timeout: `Stopped after ${limits.runSeconds} seconds. Is there a loop that never ends?`,
  stopped: "Stopped.",
  // Safari has little room for recursion, so this can come before Python's own RecursionError.
  crashed:
    "Python ran out of room and was restarted. Does a function call itself without end, or is something very large?",
  unavailable:
    "Python could not load. Check your connection, then try again. Everything except running code still works.",
};

let editorCount = 0;

// An editor with Run, Stop and Reset, and Close if there is something to go back to. Options:
//   code      what Reset code returns to
//   language  "pytest" to run the code as a file of tests
//   draft     code to start with instead
//   onEdit    called with the code after each change
//   onClose   called by Close, once its program has ended
export function mountEditor(
  container,
  { code, language = "python", draft, onEdit = () => {}, onClose },
) {
  const keysId = `keys-${++editorCount}`;
  container.innerHTML = `
    <div class="panel editor">
      <div class="panel-head">
        <span class="mono">${languageNames[language] ?? "Python"}</span>
        <div>
          <button class="small" data-reset>${restart} Reset code</button>
          ${onClose ? `<button class="small" data-close>${cross} Close</button>` : ""}
        </div>
      </div>
      <textarea aria-label="Python code" aria-describedby="${keysId}" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea>
      <div class="panel-actions">
        <button class="primary" data-run>${play} Run</button>
        <button class="secondary" data-stop hidden>${stop} Stop</button>
        <small id="${keysId}">Ctrl or ⌘ + Enter runs. Esc, then Tab leaves the editor.</small>
      </div>
      <div class="output" hidden>
        <p class="status" role="status"></p>
        <pre tabindex="0" aria-label="Output"></pre>
      </div>
    </div>`;
  const area = $("textarea", container);
  const runButton = $("[data-run]", container);
  const stopButton = $("[data-stop]", container);
  const output = $(".output", container);
  const status = $(".status", output);
  const printed = $("pre", output);
  area.value = draft ?? code;
  fitToCode(area);

  function setBusy(busy) {
    runButton.disabled = busy;
    stopButton.hidden = !busy;
  }

  let lastRun = 0;

  // Runs the code, with checks if there are any, and shows what it prints.
  async function run(checks = []) {
    const thisRun = ++lastRun;
    let text = "";
    let drawing = false;
    const draw = () => {
      if (thisRun !== lastRun) return;
      drawing = false;
      printed.textContent = text;
    };
    output.hidden = false;
    printed.className = "";
    draw();
    setBusy(true);
    const result = await runPython(programs[language](area.value), {
      checks,
      onStatus(state) {
        status.textContent =
          state === "loading" ? "Loading Python. The first time takes a few seconds." : "Running…";
      },
      onOutput(more) {
        text += more;
        // A program can print thousands of times, so draw at most once per frame.
        if (!drawing) requestAnimationFrame(draw);
        drawing = true;
      },
    });
    if (thisRun !== lastRun) return result; // A check took its place, and shows its own status.
    setBusy(false);
    if (result.truncated) {
      text += `\n… output cut at ${limits.outputCharacters.toLocaleString("en")} characters`;
    }
    if (result.error) {
      text += `${text && !text.endsWith("\n") ? "\n" : ""}${result.error}`;
      printed.className = "bad";
    }
    draw();
    status.textContent = result.error ? "Stopped with an error." : outcomeText[result.outcome];
    if (result.outcome === "finished" && !result.error && !text) {
      status.textContent = "Finished. Nothing was printed.";
    }
    return result;
  }

  runButton.addEventListener("click", () => run());
  stopButton.addEventListener("click", () => {
    stopPython();
    setBusy(false); // Run can only take the focus once it is enabled.
    runButton.focus();
  });
  $("[data-reset]", container).addEventListener("click", () => {
    area.value = code;
    fitToCode(area);
    onEdit(code);
    announce("Code reset");
    area.focus();
  });
  $("[data-close]", container)?.addEventListener("click", () => {
    if (runButton.disabled) stopPython(); // Only its own program, not one in another editor.
    onClose();
  });
  area.addEventListener("input", () => {
    fitToCode(area);
    onEdit(area.value);
  });
  addCodeKeys(area, () => !runButton.disabled && run());

  return { run: () => run(), check: run, focus: () => area.focus(), getCode: () => area.value };
}

function fitToCode(area) {
  area.rows = Math.min(Math.max(area.value.split("\n").length + 1, 5), 26);
}

// Tab indents, Enter keeps the indentation, and Ctrl or Command with Enter runs. Because Tab is
// taken, Escape lets the next Tab leave the editor.
function addCodeKeys(area, run) {
  let tabLeaves = false;
  area.addEventListener("blur", () => (tabLeaves = false));
  area.addEventListener("keydown", event => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run();
    } else if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      const line = lineBefore(area);
      const indent = line.match(/^ */)[0] + (line.trimEnd().endsWith(":") ? "    " : "");
      insert(area, `\n${indent}`);
    } else if (event.key === "Tab" && !tabLeaves) {
      event.preventDefault();
      if (event.shiftKey) unindent(area);
      else insert(area, " ".repeat(4 - (lineBefore(area).length % 4)));
    } else if (event.key !== "Shift" && event.key !== "Tab") {
      tabLeaves = event.key === "Escape";
    }
  });
}

const lineBefore = area => area.value.slice(0, area.selectionStart).split("\n").at(-1);

// Browsers keep their undo history only for edits made this way.
function insert(area, text) {
  if (document.execCommand("insertText", false, text)) return;
  area.setRangeText(text, area.selectionStart, area.selectionEnd, "end");
  area.dispatchEvent(new Event("input"));
}

function unindent(area) {
  const caret = area.selectionStart;
  const lineStart = caret - lineBefore(area).length;
  const spaces = Math.min(area.value.slice(lineStart).match(/^ */)[0].length, 4);
  if (!spaces) return;
  area.setRangeText("", lineStart, lineStart + spaces, "preserve");
  area.dispatchEvent(new Event("input"));
}
