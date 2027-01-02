export default {
  id: "lists",
  label: "Lists and slices",
  group: "containers",
  title: "How do you take a list apart?",
  intro:
    "A list keeps items in order and can change. Indexes count from 0, and negative indexes count back from the end.\n\nA slice, `items[start:stop:step]`, always returns a new list and leaves out `stop`.",
  docs: {
    label: "Python tutorial: more on lists",
    url: "https://docs.python.org/3/tutorial/datastructures.html#more-on-lists",
  },
  ideas: [
    {
      title: "Slice from either end",
      text: "* `letters[1:3]` :: indexes 1 and 2, without 3\n* `letters[-2:]` :: leave out `start` or `stop` to reach the edge\n* `letters[::-1]` :: a step of `-1` reverses\n* `letters[3:99]` :: a slice past the end is just shorter\n\nAn index past the end raises `IndexError`.",
      code: `letters = ["a", "b", "c", "d", "e"]
print(letters[1:3])
print(letters[-2:])
print(letters[::-1])
print(letters[3:99])`,
      output: "['b', 'c']\n['d', 'e']\n['e', 'd', 'c', 'b', 'a']\n['d', 'e']",
    },
    {
      title: "Add one item or many",
      text: "* `a.append([3, 4])` :: adds its argument as one item\n* `b.extend([3, 4])` :: adds each item of an iterable",
      code: `a = [1, 2]
a.append([3, 4])
print(a)

b = [1, 2]
b.extend([3, 4])
print(b)`,
      output: "[1, 2, [3, 4]]\n[1, 2, 3, 4]",
    },
    {
      title: "What is slow?",
      text: "Adding and removing at the end is fast. These may move or check every item:\n\n* `items.insert(0, x)`, `items.pop(0)` :: for the front, use a `deque`\n* `x in items` :: for membership, use a `set`",
      code: `stack = []
stack.append("first")
stack.append("second")
print(stack.pop())
print(stack)`,
      output: "second\n['first']",
    },
    {
      title: "Count with a step",
      text: "`range(start, stop, step)` leaves out `stop`, like a slice.\n\n* `range(0, 10, 3)` :: counts up by 3\n* `range(5, 0, -1)` :: counts down\n* `range(5, 0)` :: is empty. Without a step it counts up, away from `stop`, and that is no error.",
      code: `print(list(range(0, 10, 3)))
print(list(range(5, 0, -1)))
print(list(range(5, 0)))`,
      output: "[0, 3, 6, 9]\n[5, 4, 3, 2, 1]\n[]",
    },
  ],
  trace: {
    title: "Flatten with extend",
    code: `matrix = [[1, 2], [], [3]]
flat = []
for row in matrix:
    flat.extend(row)`,
    steps: [
      { line: 2, note: "Start with an empty result.", state: { flat: "[]" } },
      { line: 4, note: "`extend` adds both numbers.", state: { row: "[1, 2]", flat: "[1, 2]" } },
      { line: 4, note: "An empty row adds nothing.", state: { row: "[]", flat: "[1, 2]" } },
      { line: 4, note: "The last row adds one.", state: { row: "[3]", flat: "[1, 2, 3]" } },
    ],
  },
  pitfalls: [
    {
      title: "Methods that change a list return None",
      text: "* `sort`, `append`, `extend`, `reverse` :: change the list and return `None`\n* `sorted`, `reversed` :: leave the original alone",
      code: `items = [3, 1, 2]
result = items.sort()
print(result, items)
print(sorted([3, 1, 2]))`,
      output: "None [1, 2, 3]\n[1, 2, 3]",
    },
    {
      title: "Removing while looping",
      text: "Removing an item moves the rest to the left, so the loop skips one. Build a new list instead.",
      code: `nums = [2, 4, 5]
for n in nums:
    if n % 2 == 0:
        nums.remove(n)
print(nums)

print([n for n in [2, 4, 5] if n % 2])`,
      output: "[4, 5]\n[5]",
    },
  ],
  cards: [
    {
      id: "append-extend",
      front: "How do `append([3, 4])` and `extend([3, 4])` differ?",
      back: "`append` adds one item, the list itself. `extend` adds 3 and 4.",
    },
    {
      id: "slice-stop",
      front: "What does `items[1:3]` include?",
      back: "The items at indexes 1 and 2, if they exist. A slice stops before its `stop`, and is shorter if the list ends first.",
    },
    {
      id: "sort-sorted",
      front: "How do `items.sort()` and `sorted(items)` differ?",
      back: "`items.sort()` changes the list and returns `None`. `sorted(items)` returns a new list and accepts any iterable.",
    },
    {
      id: "list-front",
      front: "Why is `pop(0)` slow on a long list?",
      back: "Every other item moves one place left. A `deque` has a fast `popleft()`.",
    },
  ],
  exercises: [
    {
      id: "read-slices",
      kind: "predict",
      title: "Read the slice",
      card: "slice-stop",
      hints: ["Write the index above each item. The stop is left out."],
      versions: [
        {
          code: `x = [10, 20, 30, 40, 50]
print(x[1:-1])`,
          choices: ["[20, 30, 40]", "[20, 30, 40, 50]", "[10, 20, 30, 40]", "[20, 30]"],
          why: "The slice starts at index 1 and stops before the last item. This is a common way to drop both ends.",
        },
        {
          code: `x = [10, 20, 30, 40, 50]
print(x[::-2])`,
          hints: ["With a negative step, which end does the slice start from?"],
          choices: ["[50, 30, 10]", "[40, 20]", "[10, 30, 50]", "[50, 40]"],
          why: "A negative step starts at the end and walks left, two places at a time.",
        },
      ],
    },
    {
      id: "type-append",
      kind: "predict",
      title: "One item or several?",
      card: "append-extend",
      hints: ["`append` always adds exactly one item. `extend` loops over its argument."],
      versions: [
        {
          code: `x = [1]
x.append([2, 3])
x.extend([4, 5])
print(x)`,
          choices: [
            "[1, [2, 3], 4, 5]",
            "[1, 2, 3, 4, 5]",
            "[1, [2, 3], [4, 5]]",
            "[1, 2, 3, [4, 5]]",
          ],
          why: "`append` adds the list as one item. `extend` adds its items one by one.",
        },
        {
          code: `x = ["a"]
x.extend("bc")
x.append("de")
print(x)`,
          choices: [
            "['a', 'b', 'c', 'de']",
            "['a', 'bc', 'de']",
            "['a', 'b', 'c', 'd', 'e']",
            "['a', 'bc', 'd', 'e']",
          ],
          why: 'A string is an iterable of characters, so `extend` adds each one. `append` keeps `"de"` whole.',
        },
      ],
    },
    {
      id: "sort-returns-none",
      kind: "debug",
      title: "Where did the list go?",
      card: "sort-sorted",
      hints: ["What does each method return?"],
      versions: [
        {
          prompt: "`top([3, 9, 5])` should return 9, but raises `TypeError`. Which line is wrong?",
          code: `def top(scores):
    copy = list(scores)
    ranked = copy.sort()
    return ranked[-1]`,
          line: 3,
          fix: "    ranked = sorted(copy)",
          otherFixes: { 4: "    return copy[-1]" },
          checks: [{ call: "top([3, 9, 5])", want: "9" }],
          why: "`sort()` orders the list in place and returns `None`, so `ranked` is `None`.",
        },
        {
          prompt:
            "`with_end([1, 2])` should return `[1, 2, 'end']`, but returns `None`. Which line is wrong?",
          code: `def with_end(items):
    result = list(items)
    result = result.append("end")
    return result`,
          line: 3,
          fix: '    result.append("end")',
          checks: [{ call: "with_end([1, 2])", want: "[1, 2, 'end']" }],
          why: "`append` returns `None`, and the assignment then replaces the list with it.",
        },
      ],
    },
    {
      id: "write-chunks",
      kind: "code",
      title: "Cut a list into pieces",
      card: "slice-stop",
      versions: [
        {
          hints: [
            "How far is it from the start of one piece to the start of the next?",
            "A slice past the end is simply shorter.",
          ],
          prompt:
            "`chunks(items, size)` should cut a list into pieces of `size` items. The last piece can be shorter.",
          code: `def chunks(items, size):
    pieces = []
    for start in range(0, len(items), «size»):
        pieces.append(items[«start : start + size»])
    return pieces`,
          example: `print(chunks([1, 2, 3, 4, 5], 2))`,
          checks: [
            { call: "chunks([1, 2, 3, 4, 5], 2)", want: "[[1, 2], [3, 4], [5]]" },
            { call: "chunks([1, 2, 3, 4], 3)", want: "[[1, 2, 3], [4]]" },
            { call: "chunks([1, 2], 5)", want: "[[1, 2]]" },
            { call: "chunks([], 3)", want: "[]" },
          ],
          why: "Slices never raise an error at the end of a list, so the short last piece needs no special case.",
        },
        {
          hints: ["Cut the list at `n`. Which piece goes first?"],
          prompt:
            "`rotate(items, n)` should return a new list with the first `n` items moved to the end.",
          code: `def rotate(items, n):
    return «items[n:]» + «items[:n]»`,
          example: `print(rotate([1, 2, 3, 4], 1))`,
          checks: [
            { call: "rotate([1, 2, 3, 4], 1)", want: "[2, 3, 4, 1]" },
            { call: "rotate([1, 2, 3], 0)", want: "[1, 2, 3]" },
            { call: "rotate([1, 2], 2)", want: "[1, 2]" },
          ],
          why: "`items[n:]` and `items[:n]` always split a list in two, with nothing lost or repeated.",
        },
      ],
    },
  ],
};
