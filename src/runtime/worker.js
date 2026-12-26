// Runs Python away from the page, so a slow program can't freeze it and can always be stopped.
import { limits, pythonUrl } from "./config.js";
import { installHarness } from "./harness.js";

let pyodide;
let run;

async function load() {
  const { loadPyodide } = await import(`${pythonUrl}pyodide.mjs`);
  pyodide = await loadPyodide({ indexURL: pythonUrl });
  run = installHarness(pyodide);
}

const loading = load().then(
  () => postMessage({ type: "ready" }),
  error => postMessage({ type: "load-failed", reason: String(error) }),
);

addEventListener("message", async ({ data: { id, code, checks } }) => {
  await loading;
  if (!run) return;
  // Packages that Pyodide includes, such as sortedcontainers, download when code imports them.
  // If that fails, the import raises its usual error.
  await pyodide.loadPackagesFromImports(code, { messageCallback() {} }).catch(() => {});
  postMessage({ type: "started", id });
  try {
    const send = text => postMessage({ type: "output", id, text });
    const result = JSON.parse(run(code, JSON.stringify(checks), limits.outputCharacters, send));
    postMessage({ type: "finished", id, result });
  } catch (error) {
    // The harness catches every Python exception, so this means that the interpreter itself broke.
    postMessage({ type: "crashed", id, reason: String(error) });
  }
});
