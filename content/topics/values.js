export default {
  id: "values",
  label: "Names and values",
  group: "basics",
  title: "What does a Python name hold?",
  intro:
    "A name refers to an object. Assignment points a name at an object and never copies it.\n\nSome objects, such as lists, dicts and sets, can change. Others, such as numbers, strings and tuples, can’t. Together, these two facts explain most surprising bugs.",
  docs: { label: "Python data model", url: "https://docs.python.org/3/reference/datamodel.html" },
  ideas: [
    {
      title: "Two names, one list",
      text: "`b = a` gives the same list a second name. A change through either name is visible through both. Use `a.copy()` or `a[:]` for a new list.",
      code: `a = [1, 2]
b = a
c = a.copy()
b.append(3)
print(a, c)`,
      output: "[1, 2, 3] [1, 2]",
    },
    {
      title: "Equal or identical",
      text: "`==` asks whether two values are equal. `is` asks whether they are the same object. Use `is` for `None`, and `==` for almost everything else.",
      code: `a = [1, 2]
b = [1, 2]
print(a == b, a is b)

result = None
print(result is None)`,
      output: "True False\nTrue",
    },
    {
      title: "Empty means false",
      text: 'In an `if`, these count as false: `None`, `False`, zero, and empty containers and strings. Everything else is true by default, including the string `"0"`.',
      code: `for value in [0, "", [], None, "0", [0]]:
    print(repr(value), bool(value))`,
      output: "0 False\n'' False\n[] False\nNone False\n'0' True\n[0] True",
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
      text: "`[[0] * 2] * 3` repeats one inner list three times. Build a new row for each pass with a comprehension.",
      code: `grid = [[0] * 2] * 3
grid[0][0] = 9
print(grid)

grid = [[0] * 2 for _ in range(3)]
grid[0][0] = 9
print(grid)`,
      output: "[[9, 0], [9, 0], [9, 0]]\n[[9, 0], [0, 0], [0, 0]]",
    },
    {
      title: "A shallow copy shares what is inside",
      text: "`copy()` makes a new outer list with the same inner objects. `copy.deepcopy` copies every level.",
      code: `import copy

a = [[1], [2]]
shallow = a.copy()
deep = copy.deepcopy(a)
a[0].append(9)
print(shallow, deep)`,
      output: "[[1, 9], [2]] [[1], [2]]",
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
      hints: [
        "Each row must be created again, not repeated.",
        "Put `[value] * width` inside a comprehension that runs once for each row.",
      ],
      versions: [
        {
          prompt:
            "Write `make_grid(height, width)`. It returns a grid of zeros where changing one row leaves the others alone.",
          starter: `def make_grid(height, width):
    return [[0] * width] * height


grid = make_grid(2, 3)
grid[0][0] = 9
print(grid)`,
          solution: `def make_grid(height, width):
    return [[0] * width for _ in range(height)]`,
          checks: [
            { call: "make_grid(2, 3)", want: "[[0, 0, 0], [0, 0, 0]]" },
            { call: "make_grid(0, 3)", want: "[]" },
            { call: "len({id(row) for row in make_grid(3, 1)})", want: "3" },
          ],
          why: "The comprehension evaluates `[0] * width` for every row. Repeating numbers is safe, because they can’t change.",
        },
        {
          prompt:
            "Write `make_buckets(names)`. It returns a dict that gives every name its own empty list.",
          starter: `def make_buckets(names):
    return dict.fromkeys(names, [])


buckets = make_buckets(["a", "b"])
buckets["a"].append(1)
print(buckets)`,
          solution: `def make_buckets(names):
    return {name: [] for name in names}`,
          checks: [
            { call: "make_buckets(['a', 'b'])", want: "{'a': [], 'b': []}" },
            { call: "len({id(v) for v in make_buckets('abc').values()})", want: "3" },
          ],
          why: "`dict.fromkeys(names, [])` stores one list under every key. A dict comprehension makes a new list each time.",
        },
      ],
    },
  ],
};
