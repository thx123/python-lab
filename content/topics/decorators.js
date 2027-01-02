export default {
  id: "decorators",
  label: "Closures and decorators",
  group: "programs",
  title: "How can a function change another function?",
  intro:
    "A function defined inside another one remembers the names around it. That is a closure.\n\nA decorator is a function that takes a function and returns a replacement, usually a closure that calls the original. `@timed` above `def work` means `work = timed(work)`.",
  docs: { label: "functools", url: "https://docs.python.org/3/library/functools.html" },
  ideas: [
    {
      title: "A function that remembers",
      text: "The inner function keeps using `count` after `counter` has returned.\n\n* `nonlocal count` :: lets it assign to that name, instead of making a new local one\n* `b = counter()` :: starts a new `count`, so `b` begins at 1 again",
      code: `def counter():
    count = 0
    def step():
        nonlocal count
        count += 1
        return count
    return step

a = counter()
print(a())
print(a())

b = counter()
print(b())`,
      output: "1\n2\n1",
    },
    {
      title: "Wrap a function",
      text: "The wrapper takes any arguments, does something extra, and returns what the original returned. `wraps` copies the name and docstring of the original.",
      compare: {
        setup: `def logged(function):
    def wrapper(*args):
        print("call", args)
        return function(*args)
    return wrapper`,
        sides: [
          {
            label: "With @",
            code: `@logged
def add(a, b):
    return a + b

print(add(2, 3))`,
          },
          {
            label: "The same by hand",
            code: `def add(a, b):
    return a + b

add = logged(add)
print(add(2, 3))`,
          },
        ],
      },
      code: `from functools import wraps

def logged(function):
    @wraps(function)
    def wrapper(*args, **kwargs):
        print("call", function.__name__, args)
        return function(*args, **kwargs)
    return wrapper

@logged
def add(a, b):
    return a + b

print(add(2, 3))`,
      output: "call add (2, 3)\n5",
    },
    {
      title: "A decorator with options",
      text: '`repeat(times=3)` is called first, and returns a decorator. Python passes `greet` to that decorator, and saves the wrapper it returns under the name `greet`. Calling `greet("ann")` then runs the wrapper.\n\nThat makes three levels of functions: one for the options, one for the function and one for each call.',
      code: `from functools import wraps

def repeat(times):
    def decorate(function):
        @wraps(function)
        def wrapper(*args, **kwargs):
            for _ in range(times):
                function(*args, **kwargs)
        return wrapper
    return decorate

@repeat(times=3)
def greet(name):
    print("hello", name)

greet("ann")`,
      output: "hello ann\nhello ann\nhello ann",
    },
    {
      title: "Ready made in functools",
      text: "* `@cache` :: remembers the result for each set of arguments\n* `@lru_cache(maxsize=100)` :: keeps only the most recently used\n* `partial(int, base=2)` :: fills in some arguments now",
      code: `from functools import cache, partial

@cache
def square(n):
    print("computing", n)
    return n * n

print(square(4))
print(square(4))  # Not computed again.

parse_binary = partial(int, base=2)
print(parse_binary("101"))`,
      output: "computing 4\n16\n16\n5",
    },
  ],
  trace: {
    title: "Decorating by hand",
    code: `def double(function):
    return lambda x: 2 * function(x)

def add_one(x):
    return x + 1

before = add_one(5)
add_one = double(add_one)
after = add_one(5)`,
    steps: [
      { line: 7, note: "The plain function adds one.", state: { before: "6" } },
      {
        line: 8,
        note: "The name now refers to the wrapper, which remembers the original. `@double` above the `def` does the same.",
        state: { before: "6" },
      },
      {
        line: 9,
        note: "The wrapper calls the original, then doubles.",
        state: { before: "6", after: "12" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Assigning makes a name local",
      text: "Reading an outer name works. Assigning to it anywhere in the function makes it local for the whole function, so reading it first fails. Use `nonlocal`, or `global` for a name of the module.",
      code: `def counter():
    count = 0
    def step():
        count += 1
        return count
    return step

counter()()`,
      output: "",
      error:
        "UnboundLocalError: cannot access local variable 'count' where it is not associated with a value",
    },
    {
      title: "A cached list is shared",
      text: "`cache` returns the same object each time. If one caller changes it, everyone sees the change. Return a tuple. The arguments must be hashable too, so a list can’t be one.",
      code: `from functools import cache

@cache
def defaults(user):
    return ["read"]

defaults("ann").append("delete")
print(defaults("ann"))`,
      output: "['read', 'delete']",
    },
  ],
  cards: [
    {
      id: "decorator-meaning",
      front: "What does `@log` above `def work():` do?",
      back: "It runs `work = log(work)` right after the `def`. This happens once, when the function is defined, not on each call.",
    },
    {
      id: "closure",
      front: "What is a closure?",
      back: "A function together with the outer names it uses. It keeps them alive after the outer function returns. It keeps the names, not copies of their values.",
    },
    {
      id: "wraps-why",
      front: "Why put `@wraps(function)` on the wrapper?",
      back: "Without it, the decorated function has the name and docstring of the wrapper, which confuses logs, help and debugging.",
    },
    {
      id: "cache-limits",
      front: "When is `@cache` a bad idea?",
      back: "When the result can change, when arguments aren’t hashable, when callers change the result, or when there is no end to the different arguments. Then use `lru_cache(maxsize=...)` or no cache.",
    },
  ],
  exercises: [
    {
      id: "decorator-order",
      kind: "predict",
      title: "Which decorator goes first?",
      card: "decorator-meaning",
      hints: ["Rewrite the `@` lines as nested calls. The one closest to the `def` is inside."],
      versions: [
        {
          code: `def exclaim(f):
    return lambda: f() + "!"

def twice(f):
    return lambda: f() * 2

@exclaim
@twice
def word():
    return "hi"

print(word())`,
          choices: ["hihi!", "hi!hi!", "hihi", "hi!"],
          why: "This is `exclaim(twice(word))`. The result is doubled first, then gets its exclamation mark.",
        },
        {
          code: `log = []

def loud(f):
    log.append("decorate")
    return lambda: f().upper()

@loud
def word():
    return "hi"

log.append("ready")
log.append(word())
log.append(word())
print(*log)`,
          hints: ["When does `loud` itself run, and when does the `lambda` run?"],
          choices: [
            "decorate ready HI HI",
            "ready decorate HI HI",
            "ready HI HI",
            "decorate decorate ready HI HI",
          ],
          why: "The decorator runs once, when Python reaches the `def`. The lambda runs on each call.",
        },
      ],
    },
    {
      id: "decorator-returns-none",
      kind: "debug",
      title: "The result that vanished",
      card: "closure",
      hints: ["Follow the value from the original function to the caller."],
      versions: [
        {
          prompt: "`add(2, 3)` should return 5, but returns `None`. Which line is wrong?",
          code: `def logged(function):
    def wrapper(*args):
        print("calling", function.__name__)
        function(*args)
    return wrapper

@logged
def add(a, b):
    return a + b`,
          line: 4,
          fix: "        return function(*args)",
          checks: [{ call: "add(2, 3)", want: "5" }],
          why: "The wrapper called the original and dropped its result. A function without `return` returns `None`.",
        },
        {
          prompt: "This should print 1, then 2, but it raises `NameError`. Which line is wrong?",
          hints: ["Where was `count` created? Which word lets `step` change that one?"],
          code: `def counter():
    count = 0
    def step():
        global count
        count += 1
        return count
    return step`,
          example: `step = counter()
print(step())
print(step())`,
          line: 4,
          fix: "        nonlocal count",
          checks: [{ call: "(lambda step: [step(), step()])(counter())", want: "[1, 2]" }],
          why: "`count` belongs to the function outside, so it needs `nonlocal`. `global` is for names of the module.",
        },
      ],
    },
    {
      id: "write-decorator",
      kind: "code",
      title: "Finish a decorator",
      card: "wraps-why",
      versions: [
        {
          hints: [
            "The wrapper must take whatever the function takes, by position or by name.",
            "A function can have attributes. `wrapper.calls` starts at 0 below.",
          ],
          prompt:
            "A function with `@counted` should work as before, and count its calls in `calls`.",
          code: `from functools import wraps

def counted(function):
    @wraps(function)
    def wrapper(«*args, **kwargs»):
        «wrapper.calls += 1»
        return «function(*args, **kwargs)»
    wrapper.calls = 0
    return wrapper


@counted
def add(a, b=1):
    return a + b`,
          example: `print(add(1))
print(add(1, b=5))
print(add.calls)`,
          checks: [
            { call: "[add(1), add(1, b=5), add.__name__]", want: "[2, 6, 'add']" },
            { call: "counted(lambda *, name: name)(name='ann')", want: "'ann'" },
            {
              call: "[(size := counted(len)).calls, size('ab'), size('abc'), size.calls]",
              want: "[0, 2, 3, 2]",
            },
          ],
          why: "The wrapper refers to itself by name, and the attribute lives on the function object.",
        },
        {
          hints: [
            "When does the function have to run?",
            "A tuple of numbers or strings can be a key in a dict.",
          ],
          prompt:
            "A function with `@memoize` should compute each result once, then return the saved one.",
          code: `from functools import wraps

def memoize(function):
    saved = {}

    @wraps(function)
    def wrapper(*args):
        if «args not in saved»:
            saved[args] = «function(*args)»
        return saved[args]
    return wrapper


computed = []

@memoize
def slow_add(a, b):
    computed.append((a, b))
    return a + b`,
          example: `print(slow_add(1, 2))
print(slow_add(1, 2))
print(computed)`,
          checks: [
            {
              call: "[slow_add(5, 6), slow_add(5, 6), computed.count((5, 6))]",
              want: "[11, 11, 1]",
            },
            { call: "[slow_add(6, 5), computed.count((6, 5))]", want: "[11, 1]" },
            {
              call: "[(seen := []), (find := memoize(seen.append))(1), find(1)]",
              want: "[[1], None, None]",
            },
          ],
          why: "`args` is a tuple, so it can be a key as long as every argument is hashable. A call with a list would fail. Testing with `in` also works for a result of `None`, which the last check tries.",
        },
      ],
    },
  ],
};
