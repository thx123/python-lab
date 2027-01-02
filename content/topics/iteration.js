export default {
  id: "iteration",
  label: "Loops and iterators",
  group: "data",
  title: "How do you loop without counting?",
  intro:
    "Python loops over items, not positions. Built in functions such as `enumerate`, `zip` and `sorted` cover most of what an index is used for elsewhere.\n\nMany of them return iterators, which produce items as you ask and can be used only once.",
  docs: {
    label: "Built in functions",
    url: "https://docs.python.org/3/library/functions.html",
  },
  ideas: [
    {
      title: "enumerate and zip",
      text: "`enumerate` adds a position to each item.\n\n`zip` walks through several sequences together.",
      compare: {
        setup: `names = ["ann", "bob"]`,
        sides: [
          {
            label: "With enumerate",
            code: `for place, name in enumerate(names, 1):
    print(place, name)`,
          },
          {
            label: "Counting by hand",
            code: `for index in range(len(names)):
    print(index + 1, names[index])`,
          },
        ],
      },
      code: `names = ["ann", "bob"]
ages = [31, 25]
for number, name in enumerate(names, start=1):
    print(number, name)
print(dict(zip(names, ages)))`,
      output: "1 ann\n2 bob\n{'ann': 31, 'bob': 25}",
    },
    {
      title: "Sort by a key",
      text: "`key` computes what to compare. Items with equal keys keep their order.\n\n* `key=lambda p: p[1]` :: sorts by age\n* `key=lambda p: (-p[1], p[0])` :: sorts by age, largest first, then by name. The minus sign reverses a number.",
      code: `people = [("Ann", 30), ("Bob", 25), ("Eve", 30)]
print(sorted(people, key=lambda p: p[1]))
print(sorted(people, key=lambda p: (-p[1], p[0])))
print(max(people, key=lambda p: p[1]))`,
      output:
        "[('Bob', 25), ('Ann', 30), ('Eve', 30)]\n[('Ann', 30), ('Eve', 30), ('Bob', 25)]\n('Ann', 30)",
    },
    {
      title: "any and all",
      text: "* `any(n > 4 for n in nums)` :: is true if at least one number is above 4\n* `all(n > 4 for n in nums)` :: is true if no number fails the test, so `all([])` is true\n\nBoth stop as soon as they know.",
      code: `nums = [2, 4, 5]
print(any(n > 4 for n in nums))
print(all(n > 4 for n in nums))
print(any([]))
print(all([]))`,
      output: "True\nFalse\nFalse\nTrue",
    },
    {
      title: "Write a generator",
      text: "A function with `yield` returns an iterator. It pauses at each `yield` until the next item is needed, so it can even describe an endless series.\n\n`yield from items` yields each item of `items`, one after another, like a small loop.",
      code: `def countdown(n):
    while n > 0:
        yield n
        n -= 1

numbers = countdown(3)
print(next(numbers))
print(list(numbers))
print(next(numbers, "done"))

def both():
    yield from [1, 2]
    yield from "ab"

print(list(both()))`,
      output: "3\n[2, 1]\ndone\n[1, 2, 'a', 'b']",
    },
  ],
  trace: {
    title: "An iterator runs out",
    code: `letters = iter("ab")
first = next(letters)
rest = list(letters)
again = list(letters)`,
    steps: [
      { line: 2, note: "`next` takes one item.", state: { first: "'a'" } },
      { line: 3, note: "`list` takes everything left.", state: { first: "'a'", rest: "['b']" } },
      {
        line: 4,
        note: "Nothing remains, and that isn’t an error.",
        state: { rest: "['b']", again: "[]" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Using an iterator twice",
      text: "`zip`, `map`, `filter`, `reversed`, `enumerate` and generators are empty after one pass. Make a list if you need the items again.",
      code: `pairs = zip([1, 2], "ab")
print(list(pairs))
print(list(pairs))`,
      output: "[(1, 'a'), (2, 'b')]\n[]",
    },
    {
      title: "min and max of nothing",
      text: "Both raise `ValueError` for an empty input. Pass `default` when that can happen.",
      code: `print(max([], default=0))
print(max([]))`,
      output: "0",
      error: "ValueError: max() iterable argument is empty",
    },
  ],
  cards: [
    {
      id: "iterator-once",
      front: "What happens when you loop over a `zip` or a generator twice?",
      back: "The second loop gets nothing. An iterator can be used only once, so make a list if you need it again.",
    },
    {
      id: "all-empty",
      front: "What are `any([])` and `all([])`?",
      back: "`False` and `True`. `any` found nothing true, and `all` found nothing false.",
    },
    {
      id: "sort-key",
      front: "Sort people by age, oldest first, then by name.",
      back: "`sorted(people, key=lambda p: (-p.age, p.name))`",
    },
    {
      id: "enumerate-start",
      front: "How do you loop with numbers that start at 1?",
      back: "`for number, item in enumerate(items, start=1):`",
    },
  ],
  exercises: [
    {
      id: "used-iterator",
      kind: "predict",
      title: "What is left?",
      card: "iterator-once",
      hints: ["Track how far the iterator has moved after each line."],
      versions: [
        {
          code: `evens = (n for n in range(6) if n % 2 == 0)
found = 4 in evens
rest = list(evens)
print(found, rest)`,
          choices: ["True []", "True [0, 2, 4]", "True [0, 2]", "False []"],
          why: "`in` reads items until it finds 4. That was the last one, so nothing is left for `list`.",
        },
        {
          code: `nums = map(int, "123")
first = sum(nums)
second = sum(nums)
print(first, second)`,
          choices: ["6 0", "6 6", "6 None", "ValueError"],
          why: "The first `sum` uses up the iterator. The sum of nothing is 0.",
        },
      ],
    },
    {
      id: "any-or-all",
      kind: "predict",
      title: "any or all?",
      card: "all-empty",
      hints: ["`any` looks for something true. `all` looks for something false."],
      versions: [
        {
          code: `rows = [[], [0], [1]]
print([all(row) for row in rows])`,
          choices: [
            "[True, False, True]",
            "[False, False, True]",
            "[True, True, True]",
            "[False, True, True]",
          ],
          why: "The empty row has nothing false in it, so `all` is true. 0 is false.",
        },
        {
          code: `rows = [[], [0], [0, 1]]
print([any(row) for row in rows])`,
          choices: [
            "[False, False, True]",
            "[True, False, True]",
            "[False, True, True]",
            "[False, False, False]",
          ],
          why: "`any` needs one true item. Neither the empty row nor `[0]` has one.",
        },
      ],
    },
    {
      id: "second-pass",
      kind: "debug",
      title: "The average is wrong",
      card: "iterator-once",
      versions: [
        {
          hints: ["How many times does the function read `numbers`?"],
          prompt:
            "`average(['1', '3'])` should be 2, but it raises `ZeroDivisionError`. Which line is wrong?",
          code: `def average(texts):
    numbers = map(int, texts)
    total = sum(numbers)
    count = len(list(numbers))
    return total / count`,
          line: 2,
          fix: "    numbers = list(map(int, texts))",
          otherFixes: { 3: "    total = sum(map(int, texts))", 4: "    count = len(texts)" },
          checks: [{ call: "average(['1', '3'])", want: "2" }],
          why: "`sum` uses up the `map` iterator, so the count is 0. A list can be read twice.",
        },
        {
          hints: ["What does `reversed` return: a list, or an iterator?"],
          prompt:
            "`last_first(['a', 'b'])` should return `['b', 'a']`, but raises `TypeError`. Which line is wrong?",
          code: `def last_first(items):
    turned = reversed(items)
    size = len(turned)
    return list(turned) if size else []`,
          line: 2,
          fix: "    turned = items[::-1]",
          otherFixes: { 3: "    size = len(items)" },
          checks: [{ call: "last_first(['a', 'b'])", want: "['b', 'a']" }],
          why: "`reversed` returns an iterator, which has no length. The slice `[::-1]` returns a list.",
        },
      ],
    },
    {
      id: "write-ranking",
      kind: "code",
      title: "Sort by more than one thing",
      card: "sort-key",
      versions: [
        {
          hints: ["The key can be a tuple.", "Use a minus sign to put larger numbers first."],
          prompt:
            "`scores` maps names to points. `ranking(scores)` should return the names with the most points first, and ties in alphabetical order.",
          code: `def ranking(scores):
    return sorted(scores, key=lambda name: «(-scores[name], name)»)`,
          example: `print(ranking({"bob": 5, "eve": 9, "ann": 5}))`,
          checks: [
            { call: "ranking({'bob': 5, 'eve': 9, 'ann': 5})", want: "['eve', 'ann', 'bob']" },
            { call: "ranking({'bob': 5, 'ben': 5})", want: "['ben', 'bob']" },
            { call: "ranking({})", want: "[]" },
          ],
          why: "`reverse=True` would reverse the names too. The minus sign reverses only the points.",
        },
        {
          hints: [
            "What is an empty string in an `if`?",
            "`enumerate` starts at 0 unless you say otherwise.",
          ],
          prompt:
            '`numbered(["first", "", "second"])` should return `["1. first", "2. second"]`. Empty lines don’t count.',
          code: `def numbered(lines):
    kept = [line for line in lines if «line»]
    return [f"{number}. {line}" for number, line in enumerate(«kept, start=1»)]`,
          example: `print(numbered(["first", "", "second"]))`,
          checks: [
            { call: "numbered(['first', '', 'second'])", want: "['1. first', '2. second']" },
            { call: "numbered(['', ''])", want: "[]" },
          ],
          why: "Filter first, then number. If you call `enumerate` first, the empty lines use up numbers.",
        },
      ],
    },
  ],
};
