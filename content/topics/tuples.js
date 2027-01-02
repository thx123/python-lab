export default {
  id: "tuples",
  label: "Tuples and unpacking",
  group: "containers",
  title: "How do you give each part a name?",
  intro:
    "A tuple groups a fixed set of values. It can’t change, so it can be a dict key or a set member, as long as [[everything inside it | A tuple that holds a list can’t be a key, because the list can change.]] can be too.\n\nUnpacking assigns each part to a name in one step.",
  docs: {
    label: "Python tutorial: tuples and sequences",
    url: "https://docs.python.org/3/tutorial/datastructures.html#tuples-and-sequences",
  },
  ideas: [
    {
      title: "Unpack, swap and collect",
      text: "* `x, y = point` :: the names must match the number of values\n* `x, y = y, x` :: swaps them\n* `first, *middle, last = [1, 2, 3, 4]` :: the starred name collects whatever is left, always as a list",
      code: `point = (3, 4)
x, y = point
x, y = y, x
print(x, y)

first, *middle, last = [1, 2, 3, 4]
print(first, middle, last)`,
      output: "4 3\n1 [2, 3] 4",
    },
    {
      title: "Unpack inside a loop",
      text: "`for` unpacks too. Use parentheses for a pair inside a pair.",
      code: `pairs = [("a", 1), ("b", 2)]
for letter, number in pairs:
    print(letter, number)

for index, (letter, number) in enumerate(pairs):
    print(index, letter, number)`,
      output: "a 1\nb 2\n0 a 1\n1 b 2",
    },
    {
      title: "Transpose with zip",
      text: "`*matrix` passes each row to `zip` as a separate argument. `zip` then groups the first items, the second items and so on. Each result is a tuple.",
      code: `matrix = [
    [1, 2, 3, 4],
    [5, 6, 7, 8],
    [9, 10, 11, 12],
]
print(list(zip(*matrix)))`,
      output: "[(1, 5, 9), (2, 6, 10), (3, 7, 11), (4, 8, 12)]",
    },
  ],
  trace: {
    title: "What zip(*matrix) receives",
    code: `matrix = [[1, 2], [3, 4], [5, 6]]
top, mid, low = matrix
by_hand = list(zip(top, mid, low))
starred = list(zip(*matrix))
same = by_hand == starred`,
    steps: [
      { line: 2, note: "Name each row.", state: { top: "[1, 2]", mid: "[3, 4]", low: "[5, 6]" } },
      {
        line: 3,
        note: "Take one item from every row at a time.",
        state: { by_hand: "[(1, 3, 5), (2, 4, 6)]" },
      },
      {
        line: 4,
        note: "The star passes the same three rows.",
        state: { starred: "[(1, 3, 5), (2, 4, 6)]" },
      },
      { line: 5, note: "Both calls are the same.", state: { same: "True" } },
    ],
  },
  pitfalls: [
    {
      title: "zip stops at the shortest row",
      text: "With ragged rows, `zip(*ragged)` drops values without a warning.\n\n* `zip(*ragged, strict=True)` :: raises an error instead\n* `zip_longest(*ragged)` :: fills the gaps with `None`",
      code: `from itertools import zip_longest

ragged = [[1, 2, 3], [4]]
print(list(zip(*ragged)))
print(list(zip_longest(*ragged)))

try:
    list(zip(*ragged, strict=True))
except ValueError as error:
    print("ValueError")`,
      output: "[(1, 4)]\n[(1, 4), (2, None), (3, None)]\nValueError",
    },
    {
      title: "The comma makes the tuple",
      text: "Parentheses alone only group. A tuple with one item needs a comma after it.",
      code: `print(type((1)))
print(type((1,)))`,
      output: "<class 'int'>\n<class 'tuple'>",
    },
    {
      title: "Parameters can’t unpack",
      text: "Python 2 allowed `lambda (k, v): v`. Python 3 removed it. Take one parameter and use an index, or unpack inside a `def`.",
      code: `scores = {"ann": 3, "bob": 7}
print(max(scores.items(), key=lambda pair: pair[1]))`,
      output: "('bob', 7)",
    },
  ],
  cards: [
    {
      id: "transpose-zip",
      front: "How does `zip(*matrix)` transpose a matrix?",
      back: "The star passes every row as its own argument. `zip` then groups the items at each position, which are the columns, as tuples.",
    },
    {
      id: "star-unpack",
      front: "What is `rest` after `first, *rest = (1, 2, 3)`?",
      back: "`[2, 3]`. A starred name always gets a list, even when the source is a tuple.",
    },
    {
      id: "one-item-tuple",
      front: "How do you write a tuple with one item?",
      back: "`(1,)`. The comma makes the tuple; `(1)` is just the number 1.",
    },
    {
      id: "why-tuple",
      front: "When do you prefer a tuple to a list?",
      back: "When the number of parts is fixed and shouldn’t change, or when you need a dict key or a set member.",
    },
    {
      id: "zip-shortest",
      front: "What does `zip` do when its inputs have different lengths?",
      back: "It stops at the shortest. `zip(a, b, strict=True)` raises `ValueError`, and `itertools.zip_longest` fills the gaps.",
    },
  ],
  exercises: [
    {
      id: "star-in-the-middle",
      kind: "predict",
      title: "What does the star collect?",
      card: "star-unpack",
      hints: ["Fill the names without a star first."],
      versions: [
        {
          code: `head, *body, tail = (1, 2)
print(head, body, tail)`,
          choices: ["1 [] 2", "1 () 2", "1 [2] None", "ValueError"],
          why: "The other names take both values, so nothing is left. A starred name then gets an empty list.",
        },
        {
          code: `head, *body = "abc"
print(head, body)`,
          choices: ["a ['b', 'c']", "a bc", "a ('b', 'c')", "abc []"],
          why: "Any iterable can be unpacked, including a string. The starred name collects a list.",
        },
      ],
    },
    {
      id: "read-transpose",
      kind: "predict",
      title: "Follow zip",
      card: "transpose-zip",
      hints: ["Write the rows under each other and read down the columns."],
      versions: [
        {
          code: `rows = [[1, 2, 3], [4, 5, 6]]
print(list(zip(*rows)))`,
          choices: [
            "[(1, 4), (2, 5), (3, 6)]",
            "[[1, 4], [2, 5], [3, 6]]",
            "[(1, 2, 3), (4, 5, 6)]",
            "[(1, 2), (3, 4), (5, 6)]",
          ],
          why: "Two rows of three become three columns of two, and `zip` always yields tuples.",
        },
        {
          code: `rows = [[1, 2], [3]]
print(list(zip(*rows)))`,
          choices: ["[(1, 3)]", "[(1, 3), (2, None)]", "[(1, 2), (3,)]", "ValueError"],
          why: "`zip` stops as soon as one row runs out, so the 2 is dropped.",
        },
      ],
    },
    {
      id: "unpack-pairs",
      kind: "debug",
      title: "The wrong number of values",
      card: "one-item-tuple",
      hints: ["How many values does each side have?"],
      versions: [
        {
          prompt:
            "`names([('ann', 3)])` should return `['0: ann']`, but raises `ValueError`. Which line is wrong?",
          code: `def names(scores):
    result = []
    for index, name, score in enumerate(scores):
        result.append(f"{index}: {name}")
    return result`,
          line: 3,
          fix: "    for index, (name, score) in enumerate(scores):",
          checks: [{ call: "names([('ann', 3)])", want: "['0: ann']" }],
          why: "`enumerate` yields two values: the index and the pair. The parentheses unpack the pair as well.",
        },
        {
          prompt:
            "`contains(('a', 'b'), 'a')` should return `True`, but returns `False`. Which line is wrong?",
          hints: ["What type is `wanted`?"],
          code: `def contains(pair, item):
    wanted = (item,)
    if wanted in pair:
        return True
    return False`,
          line: 2,
          fix: "    wanted = (item)",
          otherFixes: { 3: "    if item in pair:" },
          checks: [{ call: "contains(('a', 'b'), 'a')", want: "True" }],
          why: "The comma turns `item` into a tuple with one item, and `('a',)` isn’t equal to `'a'`.",
        },
      ],
    },
    {
      id: "write-transpose",
      kind: "code",
      title: "Turn rows into columns",
      card: "transpose-zip",
      versions: [
        {
          hints: [
            "`zip` needs each row as an argument of its own.",
            "`zip` yields tuples, but the result needs lists.",
          ],
          prompt:
            "`transpose(matrix)` should turn the rows into columns, and return a list of lists.",
          code: `def transpose(matrix):
    return [«list(column)» for column in zip(«*matrix»)]`,
          example: `print(transpose([[1, 2, 3], [4, 5, 6]]))`,
          checks: [
            { call: "transpose([[1, 2, 3], [4, 5, 6]])", want: "[[1, 4], [2, 5], [3, 6]]" },
            { call: "transpose([[7]])", want: "[[7]]" },
            { call: "transpose([])", want: "[]" },
          ],
          why: "`zip(*matrix)` groups each column in a tuple, and `list` converts it. An empty matrix gives `zip` no arguments, so it yields nothing.",
        },
        {
          hints: [
            "`zip` needs each pair as an argument of its own.",
            "`zip()` without arguments yields nothing, so there is nothing to unpack.",
          ],
          prompt:
            '`split_pairs([("a", 1), ("b", 2)])` should return `(["a", "b"], [1, 2])`. What needs its own case, and how do you hand the pairs to `zip`?',
          code: `def split_pairs(pairs):
    if «not pairs»:
        return [], []
    names, values = zip(«*pairs»)
    return list(names), list(values)`,
          example: `print(split_pairs([("a", 1), ("b", 2)]))`,
          checks: [
            { call: "split_pairs([('a', 1), ('b', 2)])", want: "(['a', 'b'], [1, 2])" },
            { call: "split_pairs([('a', 1)])", want: "(['a'], [1])" },
            { call: "split_pairs([])", want: "([], [])" },
          ],
          why: "`zip(*pairs)` yields one tuple with all the names and one with all the values. For an empty list it yields nothing, and unpacking that into two names would fail.",
        },
      ],
    },
  ],
};
