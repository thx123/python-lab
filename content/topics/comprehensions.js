export default {
  id: "comprehensions",
  label: "Comprehensions",
  group: "containers",
  title: "How do you build a list in one expression?",
  intro:
    "A comprehension says what each item should be, where the items come from and which ones to keep.\n\nRead it as a loop: the `for` and `if` parts run in the order they are written, and the expression at the front runs last.",
  docs: {
    label: "Python tutorial: list comprehensions",
    url: "https://docs.python.org/3/tutorial/datastructures.html#list-comprehensions",
  },
  ideas: [
    {
      title: "Transform and filter",
      text: "The expression comes first, then `for`, then an optional `if` that decides what to keep.",
      code: `squares = [x**2 for x in range(10)]
even_squares = [x**2 for x in range(10) if x % 2 == 0]
print(squares)
print(even_squares)`,
      output: "[0, 1, 4, 9, 16, 25, 36, 49, 64, 81]\n[0, 4, 16, 36, 64]",
    },
    {
      title: "Flatten a ragged matrix",
      text: "The `for` parts stay in the same order from left to right as nested loops read from top to bottom; only the result moves to the front. Think of `for row in matrix:` / `for item in row:` / `flat.append(item)` as `[item  for row in matrix  for item in row]`. Rows can have any length, and an empty row adds nothing.\n\nEvery variable must be defined to the left of where you use it, so `for row in matrix` has to come before `for item in row`. Put any `if` right after the `for` it filters, such as `[item for row in matrix if row for item in row if item > 2]`.\n\nThe inner loop can go through anything. If each item is a line of text, `line.split()` gives its words. By contrast, nested brackets like `[[item * 2 for item in row] for row in matrix]` keep the 2D shape instead of flattening.",
      code: `matrix = [[1, 2], [3, 4, 5], [], [6]]
flat = [item for row in matrix for item in row]
doubled = [[item * 2 for item in row] for row in matrix]
print(flat)
print(doubled)`,
      output: "[1, 2, 3, 4, 5, 6]\n[[2, 4], [6, 8, 10], [], [12]]",
    },
    {
      title: "The same result with chain",
      text: "`chain.from_iterable` also flattens one level, including the result of a nested comprehension. It is lazy, so it can feed a loop without building a list. Avoid `sum(matrix, [])`: it copies the result again for every row.",
      code: `from itertools import chain

matrix = [[1, 2], [3, 4, 5], [], [6]]
doubled = [[item * 2 for item in row] for row in matrix]
print(list(chain.from_iterable(matrix)))
print(list(chain.from_iterable(doubled)))
print(sum(chain.from_iterable(matrix)))  # Lazily sums the numbers.
# Avoid sum(matrix, []): it copies the list on every row.`,
      output: "[1, 2, 3, 4, 5, 6]\n[2, 4, 6, 8, 10, 12]\n21",
    },
    {
      title: "Dicts, sets and generators",
      text: "Braces make a dict or a set. Parentheses make a generator, which produces one item at a time and never holds them all.",
      code: `words = ["hi", "hello", "hey"]
print({word: len(word) for word in words})
print({word[0] for word in words})
print(sum(len(word) for word in words))`,
      output: "{'hi': 2, 'hello': 5, 'hey': 3}\n{'h'}\n10",
    },
  ],
  trace: {
    title: "Two for parts, as loops",
    code: `matrix = [[1, 2], [], [3]]
flat = []
for row in matrix:
    for item in row:
        flat.append(item)`,
    steps: [
      { line: 5, note: "First row, first item.", state: { row: "[1, 2]", item: "1", flat: "[1]" } },
      {
        line: 5,
        note: "The inner loop continues.",
        state: { row: "[1, 2]", item: "2", flat: "[1, 2]" },
      },
      {
        line: 3,
        note: "The outer loop moves on to the empty row. The inner loop will have nothing to do.",
        state: { row: "[]", item: "2", flat: "[1, 2]" },
      },
      { line: 5, note: "Last row.", state: { row: "[3]", item: "3", flat: "[1, 2, 3]" } },
    ],
  },
  pitfalls: [
    {
      title: "Putting the loops in the wrong order",
      text: "The inner `for` can’t use `row` before the outer `for` has created it.",
      code: `matrix = [[1, 2], [3]]
flat = [item for item in row for row in matrix]`,
      output: "",
      error: "NameError: name 'row' is not defined. Did you mean: 'pow'?",
    },
    {
      title: "Two different places for if",
      text: "An `if` at the end filters. An `if` with `else` at the front chooses a value and keeps every item.",
      code: `nums = [1, 2, 3, 4]
print([n for n in nums if n % 2 == 0])
print([n if n % 2 == 0 else 0 for n in nums])`,
      output: "[2, 4]\n[0, 2, 0, 4]",
    },
  ],
  cards: [
    {
      id: "flatten-order",
      front: "Write a comprehension that flattens `matrix` by one level.",
      back: "`[item for row in matrix for item in row]`\n\nThe `for` parts go in the same order as nested loops.",
    },
    {
      id: "comprehension-if",
      front: "Where does `if` go in a comprehension?",
      back: "At the end to filter: `[x for x in xs if x > 0]`. At the front, with `else`, to choose a value: `[x if x > 0 else 0 for x in xs]`.",
    },
    {
      id: "chain-flatten",
      front: "How do you flatten one level without building a list?",
      back: "`itertools.chain.from_iterable(matrix)`. It yields the items as you ask for them.",
    },
    {
      id: "generator-expression",
      front: "How do `[x for x in xs]` and `(x for x in xs)` differ?",
      back: "The first builds a list now. The second is a generator: it yields items on demand and can be used only once.",
    },
  ],
  exercises: [
    {
      id: "read-comprehension",
      kind: "predict",
      title: "Filter or choose?",
      card: "comprehension-if",
      hints: ["Find the `if`. Is it at the end, or before `for`?"],
      versions: [
        {
          code: `nums = [1, 2, 3, 4]
print([n * 10 for n in nums if n > 2])`,
          choices: ["[30, 40]", "[0, 0, 30, 40]", "[10, 20, 30, 40]", "[3, 4]"],
          why: "The `if` at the end keeps 3 and 4. Then the expression multiplies each by 10.",
        },
        {
          code: `nums = [1, 2, 3, 4]
print([n * 10 if n > 2 else n for n in nums])`,
          choices: ["[1, 2, 30, 40]", "[30, 40]", "[10, 20, 30, 40]", "[3, 4]"],
          why: "An `if` with `else` before `for` chooses a value for every item, so none are dropped.",
        },
      ],
    },
    {
      id: "nested-order",
      kind: "predict",
      title: "Which loop is outer?",
      card: "flatten-order",
      versions: [
        {
          hints: ["Rewrite it as two nested loops. The first `for` is the outer one."],
          code: `print([a + b for a in "xy" for b in "12"])`,
          choices: [
            "['x1', 'x2', 'y1', 'y2']",
            "['x1', 'y1', 'x2', 'y2']",
            "['x1', 'y2']",
            "[['x1', 'x2'], ['y1', 'y2']]",
          ],
          why: "The first `for` is the outer loop. `b` runs through all its values before `a` moves on.",
        },
        {
          hints: ["Find the outer brackets first. Which `for` belongs to those brackets?"],
          code: `print([[a + b for a in "xy"] for b in "12"])`,
          choices: [
            "[['x1', 'y1'], ['x2', 'y2']]",
            "[['x1', 'x2'], ['y1', 'y2']]",
            "['x1', 'y1', 'x2', 'y2']",
            "['x1', 'x2', 'y1', 'y2']",
          ],
          why: "Here the inner brackets are the expression. They build a whole list for each `b`, so the result stays nested.",
        },
      ],
    },
    {
      id: "fix-flatten-order",
      kind: "debug",
      title: "Fix the loop order",
      card: "flatten-order",
      versions: [
        {
          hints: ["Which name is used before it exists?"],
          prompt:
            "`flatten([[1], [], [2, 3]])` should return `[1, 2, 3]`, but raises `NameError`. Which line is wrong?",
          code: `def flatten(matrix):
    return [
        item
        for item in row for row in matrix
    ]`,
          line: 4,
          fix: "        for row in matrix for item in row",
          checks: [{ call: "flatten([[1], [], [2, 3]])", want: "[1, 2, 3]" }],
          why: "The outer loop must come first, because the inner loop uses `row`.",
        },
        {
          hints: ["Which part decides what goes into the result?"],
          prompt:
            "`evens([[1, 2], [4]])` should return `[2, 4]`, but it returns the rows. Which line is wrong?",
          code: `def evens(matrix):
    return [
        row
        for row in matrix
        for n in row
        if n % 2 == 0
    ]`,
          line: 3,
          fix: "        n",
          checks: [{ call: "evens([[1, 2], [4]])", want: "[2, 4]" }],
          why: "The expression at the front decides what goes into the result. The loops only decide how often it runs.",
        },
      ],
    },
    {
      id: "write-flatten",
      kind: "code",
      title: "Flatten and filter",
      card: "flatten-order",
      versions: [
        {
          hints: [
            "Write it as two nested loops first. The `for` parts go in the same order.",
            "A name must exist before another loop can use it.",
          ],
          prompt:
            "`flatten([[1, 2], [3]])` should return `[1, 2, 3]`. Put the loops in the right order.",
          code: `def flatten(matrix):
    return [item for «row» in matrix for «item» in «row»]`,
          example: `print(flatten([[1, 2], [3, 4, 5], [], [6]]))`,
          checks: [
            { call: "flatten([[1, 2], [3, 4, 5], [], [6]])", want: "[1, 2, 3, 4, 5, 6]" },
            { call: "flatten([[], []])", want: "[]" },
            { call: "flatten([['ab'], ['c']])", want: "['ab', 'c']" },
          ],
          why: "The outer `for` comes first. An empty row gives the inner loop nothing to do, so it needs no special case.",
        },
        {
          hints: [
            "The first loop goes through the lines. What does the second go through?",
            "The `if` at the end decides which words stay.",
          ],
          prompt:
            "Each line is a string. `long_words(lines, size)` should return every word with at least `size` letters, in order.",
          code: `def long_words(lines, size):
    return [word for line in lines for word in «line.split()» if «len(word) >= size»]`,
          example: `print(long_words(["a tiny cat", "", "sleeps"], 4))`,
          checks: [
            { call: "long_words(['a tiny cat', '', 'sleeps'], 4)", want: "['tiny', 'sleeps']" },
            { call: "long_words(['one two'], 9)", want: "[]" },
            { call: "long_words(['one two'], 3)", want: "['one', 'two']" },
          ],
          why: "It is the same shape as flattening a matrix. `line.split()` plays the part of the row, and `if` filters at the end.",
        },
      ],
    },
  ],
};
