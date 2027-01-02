export default {
  id: "errors",
  label: "Errors and with",
  group: "programs",
  title: "What happens when something fails?",
  intro:
    "An exception stops the current work and moves up through the callers until an `except` handles it.\n\nCatch only what you expect, and only where you can do something about it. `with` cleans up whether or not the work succeeds.",
  docs: {
    label: "Python tutorial: errors and exceptions",
    url: "https://docs.python.org/3/tutorial/errors.html",
  },
  ideas: [
    {
      title: "try, except, else, finally",
      text: "* `try` :: holds only the line that can fail\n* `except` :: handles the error\n* `else` :: runs if there was none\n* `finally` :: always runs\n\nPython checks several `except` parts from top to bottom and runs the first that fits. Some errors are kinds of another: `KeyError` is a kind of `LookupError`, so `except LookupError` catches it too.",
      code: `def parse(text):
    try:
        number = int(text)
    except ValueError:
        return "not a number"
    else:
        return number * 2
    finally:
        print("done", text)

print(parse("4"))
print(parse("x"))`,
      output: "done 4\n8\ndone x\nnot a number",
    },
    {
      title: "Raise your own",
      text: "Raise an error when the input makes no sense. `from error` keeps the original cause in the traceback.",
      code: `class ConfigError(Exception):
    pass

def port(settings):
    try:
        return settings["port"]
    except KeyError as error:
        raise ConfigError("port is missing") from error

try:
    port({})
except ConfigError as error:
    print(error)
    print("caused by", repr(error.__cause__))`,
      output: "port is missing\ncaused by KeyError('port')",
    },
    {
      title: "Clean up with with",
      text: "A context manager runs code before and after the block, even if the block raises. Files, locks and database transactions work this way.\n\n`@contextmanager` makes one from a function. The code before `yield` runs first, then the `with` block, then the code after `yield`.",
      compare: {
        setup: `with open("notes.txt", "wb") as file:
    file.write(b"hello")`,
        after: "closed = file.closed",
        sides: [
          {
            label: "With a context manager",
            code: `with open("notes.txt", "rb") as file:
    data = file.read()`,
          },
          {
            label: "The same by hand",
            code: `file = open("notes.txt", "rb")
try:
    data = file.read()
finally:
    file.close()`,
          },
        ],
      },
      code: `from contextlib import contextmanager

@contextmanager
def step(name):
    print("start", name)
    try:
        yield
    finally:
        print("end", name)

with step("save"):
    print("working")

with open("notes.txt", "w", encoding="utf-8") as file:
    file.write("hello")
print(file.closed)`,
      output: "start save\nworking\nend save\nTrue",
    },
  ],
  trace: {
    title: "The order of finally",
    code: `log = []
try:
    log.append("try")
    int("x")
    log.append("after")
except ValueError:
    log.append("except")
finally:
    log.append("finally")`,
    steps: [
      { line: 3, note: "The block starts.", state: { log: "['try']" } },
      {
        line: 7,
        note: "`int` failed, so the rest of the block was skipped.",
        state: { log: "['try', 'except']" },
      },
      {
        line: 9,
        note: "`finally` runs last, with or without an error.",
        state: { log: "['try', 'except', 'finally']" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Catching everything",
      text: "`except Exception` around a lot of code also hides your own typos. Name the error, and keep the block small.",
      code: `def total(prices):
    try:
        return sum(prizes)  # A typo: prizes.
    except Exception:
        return 0

print(total([5, 5]))`,
      output: "0",
    },
    {
      title: "Returning from finally",
      text: "A `return` in `finally` replaces the result and silences the error. Python 3.14 warns about it when it compiles the code.",
      code: `def risky():
    try:
        1 / 0
    finally:
        return "fine"

print(risky())`,
      output: "main.py:5: SyntaxWarning: 'return' in a 'finally' block\n  return \"fine\"\nfine",
    },
  ],
  cards: [
    {
      id: "try-else",
      front: "When does the `else` of a `try` run?",
      back: "When the `try` block raised nothing. Errors raised inside `else` aren’t caught by the `except` above it.",
    },
    {
      id: "finally-always",
      front: "When does `finally` run?",
      back: "Always: after success, after an error, and even after a `return` in the `try` block.",
    },
    {
      id: "raise-from",
      front: "What does `raise ConfigError(...) from error` add?",
      back: "It records the original error as the cause, so the traceback shows both.",
    },
    {
      id: "with-cleanup",
      front: "Why open files with `with`?",
      back: "The file closes when the block ends, even if the block raises an error.",
    },
  ],
  exercises: [
    {
      id: "finally-order",
      kind: "predict",
      title: "What runs, and when?",
      card: "finally-always",
      hints: ["`finally` runs before the function hands back its result."],
      versions: [
        {
          code: `def f():
    try:
        return "result"
    finally:
        print("cleanup", end=" ")

print(f())`,
          choices: ["cleanup result", "result cleanup", "result", "cleanup None"],
          why: "The value is ready, but `finally` runs before the function returns it.",
        },
        {
          code: `try:
    print("a", end=" ")
except ValueError:
    print("b", end=" ")
else:
    print("c", end=" ")
finally:
    print("d")`,
          hints: ["Which block runs only if nothing failed? Which runs either way?"],
          choices: ["a c d", "a d", "a b d", "a c"],
          why: "Nothing was raised, so `else` runs. `finally` runs either way.",
        },
      ],
    },
    {
      id: "which-except",
      kind: "predict",
      title: "Which handler catches it?",
      card: "try-else",
      hints: ["Python tries the handlers from top to bottom and uses the first that fits."],
      versions: [
        {
          code: `try:
    {}["x"]
except LookupError:
    print("lookup")
except KeyError:
    print("key")`,
          choices: ["lookup", "key", "lookup key", "KeyError"],
          why: "`KeyError` is a kind of `LookupError`, so the first handler fits. Put the more specific one first.",
        },
        {
          code: `try:
    int("4")
except ValueError:
    print("bad")
else:
    int("x")`,
          hints: ["Which lines does the `except` watch?"],
          choices: ["ValueError", "bad", "4", "None"],
          why: "The `except` covers only the `try` block. The error in `else` isn’t caught.",
        },
      ],
    },
    {
      id: "swallowed-error",
      kind: "debug",
      title: "The hidden error",
      card: "try-else",
      hints: ["Which failures does each handler hide?"],
      versions: [
        {
          prompt:
            "`load({'n': 'five'})` should raise `ValueError`, but returns 0. Which line is wrong?",
          code: `def load(settings):
    try:
        return int(settings["n"])
    except Exception:
        return 0`,
          example: `try:
    print(load({"n": "five"}))
except ValueError as error:
    print("ValueError:", error)`,
          line: 4,
          fix: "    except KeyError:",
          checks: [
            { call: "load({'n': 'five'})", raises: "ValueError" },
            { call: "load({})", want: "0" },
          ],
          why: "Only a missing key should mean 0. A bad value is a mistake that someone needs to see.",
        },
        {
          prompt:
            "`safe_div(1, 0)` should return `None`, but raises `ZeroDivisionError`. Which line is wrong?",
          code: `def safe_div(a, b):
    try:
        return a / b
    except ValueError:
        return None`,
          line: 4,
          hints: ["Which error does dividing by zero raise?"],
          fix: "    except ZeroDivisionError:",
          otherFixes: { 3: "        return a / b if b else None" },
          checks: [{ call: "safe_div(1, 0)", want: "None" }],
          why: "Dividing by zero raises `ZeroDivisionError`. An `except` that names another error doesn’t catch it.",
        },
      ],
    },
    {
      id: "write-safe-parse",
      kind: "code",
      title: "Handle the failure",
      card: "with-cleanup",
      versions: [
        {
          hints: ['Which error does `int("x")` raise?'],
          prompt:
            '`to_ints(["1", "x", "3"])` should return the numbers, and the texts that aren’t numbers: `([1, 3], ["x"])`. Other mistakes should still raise their error.',
          code: `def to_ints(texts):
    numbers, bad = [], []
    for text in texts:
        try:
            numbers.append(int(text))
        except «ValueError»:
            «bad.append(text)»
    return numbers, bad`,
          example: `print(to_ints(["1", "x", "3"]))`,
          checks: [
            { call: "to_ints(['1', 'x', '3'])", want: "([1, 3], ['x'])" },
            { call: "to_ints(['x', 'bad'])", want: "([], ['x', 'bad'])" },
            { call: "to_ints([])", want: "([], [])" },
            { call: "to_ints([None])", raises: "TypeError" },
          ],
          why: "The `try` is inside the loop, so one bad text doesn’t stop the rest. `None` still raises, because it isn’t text at all.",
        },
        {
          hints: [
            "Where in this function does the `with` block run?",
            "An error in the block is raised at that place.",
          ],
          prompt:
            "`with ignore(ValueError):` should hide errors of that kind raised in its block, and let others through.",
          code: `from contextlib import contextmanager


@contextmanager
def ignore(kind):
    try:
        «yield»
    except «kind»:
        pass


def try_it(kind, text):
    with ignore(kind):
        return int(text)
    return "ignored"`,
          example: `print(try_it(ValueError, "4"))
print(try_it(ValueError, "x"))`,
          checks: [
            { call: "try_it(ValueError, '4')", want: "4" },
            { call: "try_it(ValueError, 'x')", want: "'ignored'" },
            { call: "try_it(KeyError, 'x')", raises: "ValueError" },
          ],
          why: "An error in the block is raised at the `yield`, so an ordinary `try` can catch it. The standard library has this as `contextlib.suppress`.",
        },
      ],
    },
  ],
};
