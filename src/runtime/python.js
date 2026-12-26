// The page's side of Python: starts the worker when it is first needed, runs one program at a
// time, and replaces the worker when a program is stopped, runs too long or breaks it.
import { limits } from "./config.js";

let worker;
let isReady = false;
let job; // { id, onStatus, onOutput, timer, finish }
let lastId = 0;

// Resolves to { outcome, error, truncated, checks }, and never rejects. The outcome is
// "finished", "timeout", "stopped", "crashed" or "unavailable".
export function runPython(code, { checks = [], onStatus = () => {}, onOutput = () => {} } = {}) {
  stopPython();
  return new Promise(resolve => {
    const id = ++lastId;
    job = { id, onStatus, onOutput, finish: resolve };
    startWorker();
    onStatus(isReady ? "running" : "loading");
    limitJob(limits.loadSeconds, "unavailable");
    worker.postMessage({ id, code, checks });
  });
}

// Ends the current program, if there is one.
export function stopPython() {
  if (job) replaceWorker("stopped");
}

// Discards everything that earlier programs changed or imported.
export function resetPython() {
  if (worker) replaceWorker("stopped");
}

function startWorker() {
  if (worker) return;
  const started = new Worker(new URL("./worker.js", import.meta.url), { type: "module" });
  worker = started;
  // A worker that was replaced can still have messages on their way. Ignore them.
  started.addEventListener("message", ({ data }) => started === worker && receive(data));
  started.addEventListener("error", event => {
    event.preventDefault();
    if (started === worker) discardWorker(isReady ? "crashed" : "unavailable");
  });
}

function receive(message) {
  if (message.type === "ready") {
    isReady = true;
    return;
  }
  if (message.type === "load-failed") return discardWorker("unavailable");
  if (message.id !== job?.id) return;
  if (message.type === "started") {
    limitJob(limits.runSeconds, "timeout");
    job.onStatus("running");
  }
  if (message.type === "output") job.onOutput(message.text);
  if (message.type === "finished") endJob("finished", message.result);
  if (message.type === "crashed") replaceWorker("crashed");
}

function limitJob(seconds, outcome) {
  clearTimeout(job.timer);
  const end = outcome === "timeout" ? replaceWorker : discardWorker;
  job.timer = setTimeout(() => end(outcome), seconds * 1000);
}

function endJob(outcome, result = {}) {
  if (!job) return;
  const { timer, finish } = job;
  clearTimeout(timer);
  job = undefined;
  finish({ outcome, error: null, truncated: false, checks: [], ...result });
}

function discardWorker(outcome) {
  worker?.terminate();
  worker = undefined;
  isReady = false;
  endJob(outcome);
}

// Starts the next worker at once, so that Python is ready again sooner.
function replaceWorker(outcome) {
  discardWorker(outcome);
  startWorker();
}
