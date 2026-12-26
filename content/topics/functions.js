export default {
  id: "functions",
  label: "Functions",
  group: "basics",
  title: "How do arguments reach a function?",
  intro:
    "Arguments can go by position or by name. `*args` and `**kwargs` collect the rest.\n\nA function receives the object itself, not a copy, so it can change a list that you pass in.",
  docs: {
    label: "Python tutorial: defining functions",
    url: "https://docs.python.org/3/tutorial/controlflow.html#defining-functions",
  },
  ideas: [
    {
      title: "By position, by name, or the rest",
      text: "`*args` collects extra positional arguments in a tuple. `**kwargs` collects extra named ones in a dict. Anything after a bare `*` must be passed by name.",
      code: `def show(first, *args, sep=", ", **kwargs):
    print(first, args, sep, kwargs)

show(1, 2, 3, sep="/", color="red")

def resize(image, *, width):
    return f"{image} at {width}"

print(resize("cat", width=80))`,
      output: "1 (2, 3) / {'color': 'red'}\ncat at 80",
    },
    {
      title: "Spread a collection into a call",
      text: "The same stars work in the other direction. In a call, `*` spreads a sequence and `**` spreads a dict.",
      code: `def area(width, height):
    return width * height

size = (3, 4)
named = {"width": 5, "height": 6}
print(area(*size), area(**named))`,
      output: "12 30",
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
    def add(n):
        nonlocal total
        total += n
        return total
    return add

add = counter()
first = add(5)
second = add(2)`,
    steps: [
      { line: 9, note: "`counter` has returned, but `add` still holds its `total`.", state: {} },
      { line: 10, note: "`nonlocal` lets `add` change that `total`.", state: { first: "5" } },
      {
        line: 11,
        note: "The same `total` is still there, so it grows.",
        state: { first: "5", second: "7" },
      },
    ],
  },
  pitfalls: [
    {
      title: "A list as the default value",
      text: "Python evaluates a default once, when it runs the `def`. Every call then shares that list. Use `None` and create the list inside.",
      code: `def add(item, items=[]):
    items.append(item)
    return items

print(add(1), add(2))

def add(item, items=None):
    if items is None:
        items = []
    items.append(item)
    return items

print(add(1), add(2))`,
      output: "[1, 2] [1, 2]\n[1] [2]",
    },
    {
      title: "Functions made in a loop",
      text: "A function looks up `n` when it is called, not when it is made. By then the loop is over. A default value captures the current one.",
      code: `late = [lambda: n for n in range(3)]
print([f() for f in late])

fixed = [lambda n=n: n for n in range(3)]
print([f() for f in fixed])`,
      output: "[2, 2, 2]\n[0, 1, 2]",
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
      front: "What does `[f() for f in [lambda: n for n in range(3)]]` give?",
      back: "`[2, 2, 2]`. Each function looks up `n` when it is called. `lambda n=n: n` captures the value instead.",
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
            "The second call to `tag` still contains the first call’s label. Which line creates the list that they share?",
          code: `def tag(label, labels=[]):
    labels = labels
    labels.append(label)
    return labels`,
          line: 1,
          fix: "def tag(label, labels=()):\n    labels = list(labels)",
          checks: [{ call: "(tag('a'), tag('b'))", want: "(['a'], ['b'])" }],
          why: "The list in the first line is created once, when `def` runs. Every call that uses the default adds to the same list.",
        },
        {
          prompt:
            "`stamp()` should return a new id on every call, but never does. Which line causes it?",
          code: `import itertools
ids = itertools.count(1)

def stamp(number=next(ids)):
    text = f"id {number}"
    return text`,
          line: 4,
          fix: "def stamp():\n    number = next(ids)",
          checks: [{ call: "(stamp(), stamp())", want: "('id 1', 'id 2')" }],
          why: "`next(ids)` runs once, with the `def`. Call it inside the function to get a new number each time.",
        },
      ],
    },
    {
      id: "write-average",
      kind: "code",
      title: "Accept any number of arguments",
      card: "args-kwargs",
      hints: [
        "`*numbers` collects the arguments in a tuple.",
        "Test `if not numbers` before dividing.",
      ],
      versions: [
        {
          prompt:
            "Write `average(*numbers, default=0)`. It returns the mean, or `default` when there are no numbers.",
          starter: `def average():
    pass


# Then try it: print(average(2, 4))`,
          solution: `def average(*numbers, default=0):
    if not numbers:
        return default
    return sum(numbers) / len(numbers)`,
          checks: [
            { call: "average(2, 4)", want: "3" },
            { call: "average(7)", want: "7" },
            { call: "average()", want: "0" },
            { call: "average(default=None)", want: "None" },
          ],
          why: "A parameter after `*numbers` can only be passed by name, so `default` never swallows a number.",
        },
        {
          prompt:
            "Write `build_url(base, **params)`. With parameters it returns `base?a=1&b=2`, in the order given. Without them it returns `base`.",
          starter: `def build_url(base):
    pass


# Then try it: print(build_url("/find", q="cat", page=2))`,
          solution: `def build_url(base, **params):
    if not params:
        return base
    return base + "?" + "&".join(f"{key}={value}" for key, value in params.items())`,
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
