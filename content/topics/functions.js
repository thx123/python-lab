export default {
  id: "functions",
  label: "Functions",
  group: "basics",
  title: "How do arguments reach a function?",
  intro:
    "Arguments can go by position or by name. A function receives the object itself, not a copy, so it can change a list that you pass in.",
  docs: {
    label: "Python tutorial: defining functions",
    url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions",
  },
  ideas: [
    {
      title: "By position, by name, or the rest",
      text: "* `*args` :: collects extra positional arguments in a tuple\n* `**kwargs` :: collects extra named ones in a dict, so `kwargs.items()` gives each name with its value\n* `*` alone :: collects nothing. Like `*args`, it means that what comes after must be passed by name.",
      code: `def show(first, *args, size="M", **kwargs):
    print("first:", first)
    print("args:", args)
    print("size:", size)
    print("kwargs:", kwargs)

show(1, 2, 3, size="L", color="red")

def resize(image, *, width):
    return f"{image} at {width}"

print(resize("cat", width=80))`,
      output: "first: 1\nargs: (2, 3)\nsize: L\nkwargs: {'color': 'red'}\ncat at 80",
    },
    {
      title: "Spread a collection into a call",
      text: "In a call, the same stars work in the other direction.\n\n* `area(*size)` :: spreads a sequence\n* `area(**named)` :: spreads a dict, by name",
      code: `def area(width, height):
    return width * height

size = (3, 4)
named = {"width": 5, "height": 6}
print(area(*size))
print(area(**named))`,
      output: "12\n30",
    },
    {
      title: "Small functions as values",
      text: "Functions are objects, so you can pass them around. `lambda` writes one that is a single expression. It suits a short `key`; otherwise use `def`.",
      code: `words = ["pear", "fig", "banana"]
print(sorted(words, key=len))
print(sorted(words, key=lambda word: word[-1]))`,
      output: "['fig', 'pear', 'banana']\n['banana', 'fig', 'pear']",
    },
  ],
  trace: {
    title: "A closure keeps its variable",
    code: `def counter():
    total = 0
    def add_up(n):
        nonlocal total
        total += n
        return total
    return add_up

add = counter()
name = add.__name__
first = add(5)
second = add(2)`,
    steps: [
      {
        line: 10,
        note: "`counter` returned its inner function, so `add` is `add_up`. It still holds its `total`, which is 0.",
        state: { name: "'add_up'" },
      },
      {
        line: 11,
        note: "`nonlocal` lets it change that `total`.",
        state: { name: "'add_up'", first: "5" },
      },
      {
        line: 12,
        note: "The same `total` is still there, so it grows.",
        state: { name: "'add_up'", first: "5", second: "7" },
      },
    ],
  },
  pitfalls: [
    {
      title: "A list as the default value",
      text: "Python evaluates a default once, when it runs the `def`. Every call then shares that list, so the second call still has the 1. Use `None` and create the list inside.",
      code: `def add(item, items=[]):
    items.append(item)
    return items

print(add(1))
print(add(2))

def add(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add(1))
print(add(2))`,
      output: "[1]\n[1, 2]\n[1]\n[2]",
    },
    {
      title: "Functions made in a loop",
      text: "All three functions in `late` share one variable, `n`, and read it only when you call them. By then the loop is over and `n` is 2.\n\n* `lambda: n` :: reads `n` later, so each returns 2\n* `lambda saved=n: saved` :: stores what `n` is now: 0, then 1, then 2\n\nA default is stored when the function is made. The last line of the example reads it back from `__defaults__`. It is the same rule as for the shared list above, but here it helps. You will often see it [[with one name | In `lambda n=n: n`, the first `n` is the function’s own parameter, and the second is the loop’s.]].",
      code: `late = []
for n in range(3):
    late.append(lambda: n)  # Will read n when called.
print("n is now", n)
print([f() for f in late])

fixed = []
for n in range(3):
    fixed.append(lambda saved=n: saved)  # Stores n now.
print([f() for f in fixed])
print([f.__defaults__ for f in fixed])`,
      output: "n is now 2\n[2, 2, 2]\n[0, 1, 2]\n[(0,), (1,), (2,)]",
    },
  ],
  cards: [
    {
      id: "mutable-default",
      front: "Why avoid `def f(items=[])`?",
      back: "The default list is created once and shared by every call. Use `items=None`, then create the list inside.",
    },
    {
      id: "args-kwargs",
      front: "What are `args` and `kwargs` in `def f(*args, **kwargs)`?",
      back: "`args` is a tuple of the extra positional arguments. `kwargs` is a dict of the extra named ones.",
    },
    {
      id: "keyword-only",
      front: "What does the bare `*` mean in `def f(a, *, b)`?",
      back: "`b` must be passed by name, as in `f(1, b=2)`.",
    },
    {
      id: "late-binding",
      front:
        "A loop over `range(3)` makes three functions with `lambda: n`. What do they return after the loop?",
      back: "Each returns 2. They share one `n` and read it when they are called. `lambda saved=n: saved` stores the current value in each function instead.",
    },
  ],
  exercises: [
    {
      id: "collect-arguments",
      kind: "predict",
      title: "Where does each argument go?",
      card: "args-kwargs",
      hints: ["Fill the named parameters first. The stars take what is left."],
      versions: [
        {
          code: `def f(a, *args, b=0, **kwargs):
    print(a, args, b, kwargs)

f(1, 2, 3, b=4, c=5)`,
          choices: [
            "1 (2, 3) 4 {'c': 5}",
            "1 [2, 3] 4 {'c': 5}",
            "1 (2, 3) 0 {'b': 4, 'c': 5}",
            "1 (2, 3, 4) 0 {'c': 5}",
          ],
          why: "`args` is always a tuple. `b` has its own parameter, so only `c` is left for `kwargs`.",
        },
        {
          code: `def f(*args, **kwargs):
    print(len(args), len(kwargs))

f([1, 2, 3], x=1, y=2)`,
          hints: ["Is the list one argument, or three?"],
          choices: ["1 2", "3 2", "4 0", "1 1"],
          why: "The list is one argument. Only `f(*[1, 2, 3])` would spread it into three.",
        },
      ],
    },
    {
      id: "shared-default",
      kind: "debug",
      title: "The list that remembers",
      card: "mutable-default",
      hints: ["When does Python evaluate a default value?"],
      versions: [
        {
          prompt:
            "This prints `['a']`, then `['a', 'b']`. The second call should print only `['b']`. Which line is wrong?",
          code: `def tag(label, labels=[]):
    labels.append(label)
    return labels`,
          example: `print(tag("a"))
print(tag("b"))`,
          line: 1,
          fix: "def tag(label, labels=None):\n    if labels is None:\n        labels = []",
          otherFixes: { 2: "    labels = labels + [label]" },
          checks: [{ call: "(tag('c'), tag('d'))", want: "(['c'], ['d'])" }],
          why: "The `[]` in the first line is created once, when `def` runs. Both calls add to that one list, so the second finds the `a` from the first.\n\nWith `None` as the default, each call makes a new list. Run the fixed code below to see `['a']`, then `['b']`. On line 2, `labels = labels + [label]` works too: it makes a new list and leaves the default empty.",
        },
        {
          prompt:
            "Each call should serve the next person, but this prints `next is ann` twice. Which line is wrong?",
          code: `waiting = ["ann", "bob", "eve", "joe"]

def serve(name=waiting.pop(0)):
    return f"next is {name}"`,
          example: `print(serve())
print(serve())`,
          line: 3,
          fix: "def serve():\n    name = waiting.pop(0)",
          checks: [{ call: "(serve(), serve())", want: "('next is eve', 'next is joe')" }],
          why: "`waiting.pop(0)` runs once, with the `def`, so `ann` is stored as the default. Inside the function, it runs on each call and gives the next person.",
        },
      ],
    },
    {
      id: "write-average",
      kind: "code",
      title: "Accept any number of arguments",
      card: "args-kwargs",
      versions: [
        {
          hints: [
            "Which mark before a parameter collects the rest of the arguments?",
            "`numbers` is a tuple. What is true of it when nobody passes a number?",
          ],
          prompt:
            "`average` should accept any number of numbers and return their mean. Without any, it should return `default`.",
          code: `def average(«*numbers», default=0):
    if «not numbers»:
        return default
    return sum(numbers) / «len(numbers)»`,
          example: `print(average(2, 4))`,
          checks: [
            { call: "average(2, 4)", want: "3" },
            { call: "average(7)", want: "7" },
            { call: "average()", want: "0" },
            { call: "average(default=None)", want: "None" },
            { call: "average(0, default=9)", want: "0" },
          ],
          why: "A parameter after `*numbers` can only be passed by name, so `default` never swallows a number.",
        },
        {
          hints: [
            "Which mark collects named arguments, and in what kind of collection?",
            "You need the keys and the values together.",
          ],
          prompt:
            '`build_url("/find", q="cat", page=2)` should return `/find?q=cat&page=2`. Without named arguments, it should return just `base`.',
          code: `def build_url(base, «**params»):
    if not params:
        return base
    pairs = [f"{key}={value}" for key, value in «params.items()»]
    return base + "?" + "&".join(pairs)`,
          example: `print(build_url("/find", q="cat", page=2))`,
          checks: [
            { call: "build_url('/find', q='cat', page=2)", want: "'/find?q=cat&page=2'" },
            { call: "build_url('/home')", want: "'/home'" },
          ],
          why: "`params` is an ordinary dict that keeps the order of the call. Real code should also escape the values, with `urllib.parse.urlencode`.",
        },
      ],
    },
  ],
};
