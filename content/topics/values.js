export default {
  id: "values",
  label: "Names and values",
  group: "basics",
  title: "What does a Python name hold?",
  intro:
    "A name refers to an object. Assignment points a name at an object and never copies it.\n\n* **can change** :: lists, dicts and sets\n* **can’t change** :: numbers, strings and tuples\n\nTogether, these two facts explain most surprising bugs.",
  docs: { label: "Python data model", url: "https://docs.python.org/3/reference/datamodel.html" },
  ideas: [
    {
      title: "Two names, one list",
      text: "* `b = a` :: gives the same list a second name. A change through either name is visible through both.\n* `c = a.copy()` :: makes a new list. [[So does a slice | `a[:]` copies the whole list too.]].",
      code: `a = [1, 2]
b = a
c = a.copy()
b.append(3)
print(a)
print(c)`,
      output: "[1, 2, 3]\n[1, 2]",
    },
    {
      title: "Add in place, or make a new list",
      text: "For a list, these two aren’t the same.\n\n* `b += [3]` :: adds to the list that `b` names, so `a` changes too\n* `b = b + [4]` :: builds a new list and moves `b` to it, so `a` stays as it was",
      code: `a = [1, 2]
b = a
b += [3]
print(a)

b = b + [4]
print(a)
print(b)`,
      output: "[1, 2, 3]\n[1, 2, 3]\n[1, 2, 3, 4]",
    },
    {
      title: "Equal or identical",
      text: "* `a == b` :: are the two values equal? Use it for almost everything.\n* `a is b` :: are they the same object? Use it for `None`.",
      code: `a = [1, 2]
b = [1, 2]
print(a == b)
print(a is b)

result = None
print(result is None)`,
      output: "True\nFalse\nTrue",
    },
    {
      title: "Empty means false",
      text: 'In an `if`, these count as false: `None`, `False`, zero, and empty containers and strings. Everything else is true by default, even [[the string `"0"` | It holds one character, so it isn’t empty.]].\n\n* `x or y` :: `x` if it counts as true, and `y` otherwise\n* `x and y` :: `x` if it counts as false, and `y` otherwise\n\nBoth stop as soon as the answer is clear. So with an empty list, `items[0]` is never read here.',
      code: `for value in [0, "", [], None, "0", [0]]:
    print(repr(value), bool(value))

print("ann" or "guest")
print("" or "guest")

items = []
print(items and items[0])
items = [7]
print(items and items[0])`,
      output: "0 False\n'' False\n[] False\nNone False\n'0' True\n[0] True\nann\nguest\n[]\n7",
    },
    {
      title: "Divide and keep the remainder",
      text: "* `17 // 5` :: divides and rounds down\n* `17 % 5` :: gives what is left over\n* `divmod(17, 5)` :: gives both\n\nDown means toward the smaller number, so `-17 // 5` is `-4`, not `-3`. With a positive number on the right, `%` is never negative.",
      code: `print(17 // 5)
print(17 % 5)
print(divmod(17, 5))

print(-17 // 5)
print(-17 % 5)`,
      output: "3\n2\n(3, 2)\n-4\n3",
    },
  ],
  trace: {
    title: "Changing an object or moving a name",
    code: `a = [1]
b = a
b.append(2)
b = b + [3]
b.append(4)`,
    steps: [
      { line: 2, note: "Both names refer to one list.", state: { a: "[1]", b: "[1]" } },
      { line: 3, note: "`append` changes that one list.", state: { a: "[1, 2]", b: "[1, 2]" } },
      {
        line: 4,
        note: "`+` builds a new list, and `b` moves to it. `a` stays behind.",
        state: { a: "[1, 2]", b: "[1, 2, 3]" },
      },
      { line: 5, note: "Only the new list changes.", state: { a: "[1, 2]", b: "[1, 2, 3, 4]" } },
    ],
  },
  pitfalls: [
    {
      title: "Multiplying a nested list",
      text: "Each row must be a list of its own.\n\n* `[[0] * 2] * 3` :: repeats one inner list three times\n* `[[0] * 2 for _ in range(3)]` :: makes three lists, like the loop below",
      code: `grid = [[0] * 2] * 3
grid[0][0] = 9
print(grid)

grid = []
for _ in range(3):
    grid.append([0] * 2)
grid[0][0] = 9
print(grid)`,
      output: "[[9, 0], [9, 0], [9, 0]]\n[[9, 0], [0, 0], [0, 0]]",
    },
    {
      title: "A shallow copy shares what is inside",
      text: "* `a.copy()` :: makes a new outer list with the same inner objects\n* `copy.deepcopy(a)` :: copies every level",
      code: `import copy

a = [[1], [2]]
shallow = a.copy()
deep = copy.deepcopy(a)
a[0].append(9)
print(shallow)
print(deep)`,
      output: "[[1, 9], [2]]\n[[1], [2]]",
    },
  ],
  cards: [
    {
      id: "assignment-no-copy",
      front: "After `b = a` for a list, what does `b.append(1)` do to `a`?",
      back: "`a` shows the change too. Assignment gives the same list a second name.",
    },
    {
      id: "is-or-equals",
      front: "When do you use `is` instead of `==`?",
      back: "When you mean the same object, mostly `x is None`. Use `==` to compare values.",
    },
    {
      id: "falsy-values",
      front: "Which values count as false in an `if`?",
      back: '`None`, `False`, zero, `""`, and empty containers such as `[]`, `{}`, `()` and `set()`.',
    },
    {
      id: "shared-rows",
      front: "What is wrong with `[[0] * 2] * 3` as a grid?",
      back: "All three rows are the same list, so changing one changes them all. Use `[[0] * 2 for _ in range(3)]`.",
    },
    {
      id: "floor-division",
      front: "What are `-17 // 5` and `-17 % 5`?",
      back: "`-4` and `3`. `//` rounds down, and the two always fit together: `-4 * 5 + 3` is `-17`.",
    },
  ],
  exercises: [
    {
      id: "alias-or-copy",
      kind: "predict",
      title: "Alias or copy?",
      card: "assignment-no-copy",
      hints: ["Count the lists that exist, not the names."],
      versions: [
        {
          code: `a = [1, 2]
b = a
b += [3]
print(a)`,
          choices: ["[1, 2, 3]", "[1, 2]", "[1, 2, [3]]", "[3]"],
          why: "For a list, `+=` extends the same list in place. `a` and `b` are both names for it.",
        },
        {
          code: `a = [1, 2]
b = a
b = b + [3]
print(a)`,
          choices: ["[1, 2]", "[1, 2, 3]", "[1, 2, [3]]", "[3]"],
          why: "`b + [3]` builds a new list, and only `b` moves to it. Compare this with `+=`, which changes the list in place.",
        },
      ],
    },
    {
      id: "truthy-default",
      kind: "debug",
      title: "The zero that vanished",
      card: "falsy-values",
      hints: ["Which valid value counts as false?"],
      versions: [
        {
          prompt: "`volume(0)` should mute the sound, but it returns 50. Which line is wrong?",
          code: `def volume(level=None):
    default = 50
    chosen = level or default
    return chosen`,
          line: 3,
          fix: "    chosen = default if level is None else level",
          checks: [{ call: "volume(0)", want: "0" }],
          why: "`or` replaces every false value, and 0 is false. Test for `None` when 0 is a real answer.",
        },
        {
          prompt: "`describe([])` should say “empty”, but it says “missing”. Which line is wrong?",
          code: `def describe(items):
    if not items:
        return "missing"
    if len(items) == 0:
        return "empty"
    return "full"`,
          line: 2,
          fix: "    if items is None:",
          otherFixes: { 3: '        return "missing" if items is None else "empty"' },
          checks: [{ call: "describe([])", want: "'empty'" }],
          why: "An empty list counts as false, so `not items` catches it first. `items is None` separates missing from empty.",
        },
      ],
    },
    {
      id: "fresh-grid",
      kind: "code",
      title: "Build a grid of separate rows",
      card: "shared-rows",
      versions: [
        {
          hints: [
            "What would `grid.append(row)` add on the second pass?",
            "How do you make a new list with the same items?",
          ],
          prompt:
            "`make_grid(height, width)` should return a grid of zeros where changing one row leaves the others alone. What do you add on each pass?",
          code: `def make_grid(height, width):
    row = [0] * width
    grid = []
    for _ in range(height):
        grid.append(«row.copy()»)
    return grid`,
          example: `grid = make_grid(2, 3)
grid[0][0] = 9
print(grid)`,
          checks: [
            { call: "make_grid(2, 3)", want: "[[0, 0, 0], [0, 0, 0]]" },
            { call: "make_grid(0, 3)", want: "[]" },
            { call: "len({id(row) for row in make_grid(3, 1)})", want: "3" },
          ],
          why: "`grid.append(row)` would add the same list each time, so changing one row would change them all. A copy is a new list. `[0] * width` in the gap works too, because it also makes a new list on each pass.",
        },
        {
          hints: [
            "How many lists does `empty = []` make?",
            "Where does the code run once for each name?",
          ],
          prompt:
            "`make_buckets(names)` should give every name its own empty list. Would `empty` do in the gap?",
          code: `def make_buckets(names):
    empty = []
    buckets = {}
    for name in names:
        buckets[name] = «[]»
    return buckets`,
          example: `buckets = make_buckets(["a", "b"])
buckets["a"].append(1)
print(buckets)`,
          checks: [
            { call: "make_buckets(['a', 'b'])", want: "{'a': [], 'b': []}" },
            { call: "len({id(v) for v in make_buckets('abc').values()})", want: "3" },
          ],
          why: "`empty` is one list, so all names would share it. Writing `[]` inside the loop makes a new list for each name. `dict.fromkeys(names, [])` has the same problem as `empty`.",
        },
      ],
    },
  ],
};
