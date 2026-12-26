// The Python that runs the learner's Python. The worker and the unit tests both load it.
//
// run(code, checks_json, limit, send) gives the code a fresh __main__ module, sends printed text
// to send() as it appears, and returns JSON: { error, truncated, checks: [{ passed, got }] }.
// Each check is { call, want }, or { call, raises } when the call should raise an exception.
export const harness = String.raw`
import io, json, linecache, sys, traceback, types
from contextlib import redirect_stderr, redirect_stdout

FILE = "main.py"


class CappedOutput(io.TextIOBase):
    def __init__(self, limit, send):
        self.room = limit
        self.send = send
        self.truncated = False

    def writable(self):
        return True

    def write(self, text):
        if not isinstance(text, str):
            raise TypeError(f"write() argument must be str, not {type(text).__name__}")
        if len(text) > self.room:
            self.truncated = True
        if text and self.room:
            self.send(text[: self.room])
            self.room -= min(len(text), self.room)
        return len(text)


def shorten(text, limit):
    return text if len(text) <= limit else text[:limit] + "…"


def no_input(prompt=""):
    raise RuntimeError("input() is not available here. Put the value in a variable instead.")


def describe(error):
    """A traceback that starts at the learner's code, not at this harness."""
    frames = error.__traceback__
    while frames and frames.tb_frame.f_code.co_filename != FILE:
        frames = frames.tb_next
    try:
        text = "".join(traceback.TracebackException(type(error), error, frames).format())
    except Exception:
        text = type(error).__name__
    return text.strip() if len(text) <= 4000 else "…" + text[-4000:].strip()


def grade(check, namespace):
    raises = check.get("raises")
    try:
        got = eval(check["call"], namespace)
        passed = not raises and bool(got == eval(check["want"], {}))
        return {"passed": passed, "got": shorten(repr(got), 300)}
    except BaseException as error:
        name = type(error).__name__
        return {"passed": name == raises, "got": shorten(f"{name}: {error}", 300)}


def run(code, checks_json, limit, send):
    module = types.ModuleType("__main__")
    module.input = no_input
    sys.modules["__main__"] = module
    # Lets tracebacks quote the line that failed.
    linecache.cache[FILE] = (len(code), None, code.splitlines(keepends=True), FILE)

    output = CappedOutput(limit, send)
    result = {"error": None, "checks": []}
    with redirect_stdout(output), redirect_stderr(output):
        try:
            exec(compile(code, FILE, "exec"), module.__dict__)
        except BaseException as error:
            result["error"] = describe(error)
        else:
            result["checks"] = [grade(check, module.__dict__) for check in json.loads(checks_json)]
    result["truncated"] = output.truncated
    return json.dumps(result)
`;

// Defines the harness in a namespace of its own and returns its run function.
export function installHarness(pyodide) {
  const namespace = pyodide.globals.get("dict")();
  pyodide.runPython(harness, { globals: namespace });
  return namespace.get("run");
}
