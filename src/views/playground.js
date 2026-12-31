// Playground: any Python at all. The code stays in this browser.
import { mountEditor } from "../code-panel.js";
import { $, announce } from "../dom.js";
import { restart } from "../icons.js";
import { limits } from "../runtime/config.js";
import { resetPython } from "../runtime/python.js";
import { recall, remember } from "../storage.js";

const draftName = "draft:playground";
const sample = `from collections import Counter

words = "the cat saw the dog and the dog ran".split()
for word, count in Counter(words).most_common(3):
    print(f"{word:>5} {'█' * count}")
`;

export function renderPlayground(root) {
  root.innerHTML = `
    <div class="narrow">
      <div class="bar"><h2 tabindex="-1">Playground</h2><div><button class="button" data-restart>${restart} Restart Python</button></div></div>
      <p class="intro">Run any Python. It runs inside this page and your code is never uploaded. A program stops after ${limits.runSeconds} seconds, and only its first ${limits.outputCharacters.toLocaleString("en")} characters of output are shown.</p>
      <div class="code-editor"></div>
      <details class="notes"><summary>What works here?</summary>
        <p>This is Python 3.14, built for the browser by <a class="link" href="https://pyodide.org/" target="_blank" rel="noopener">Pyodide</a>. Most of the standard library works. Many packages, such as <code>numpy</code>, <code>requests</code> and <code>pytest</code>, download when you import them.</p>
        <p><code>input()</code>, threads and new processes don’t work. Every run starts with fresh variables. Imported modules and files stay until you restart Python.</p>
      </details>
    </div>`;
  mountEditor($(".code-editor", root), {
    code: sample,
    draft: recall(draftName),
    onEdit: code => remember(draftName, code === sample ? null : code),
  });
  $("[data-restart]", root).addEventListener("click", () => {
    resetPython();
    announce("Python restarted");
  });
}
