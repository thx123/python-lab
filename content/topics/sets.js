export default {
  id: "sets",
  label: "Sets",
  group: "containers",
  title: "Which items are in both?",
  intro:
    "A set holds unique items and answers `x in items` quickly. It has no order. Its items must be hashable.\n\n* **hashable** :: strings, numbers and tuples of those\n* **not hashable** :: lists, dicts and other sets",
  docs: {
    label: "Python tutorial: sets",
    url: "https://docs.python.org/3/tutorial/datastructures.html#sets",
  },
  ideas: [
    {
      title: "Combine two sets",
      text: "* `a | b` :: union: in either one\n* `a & b` :: intersection: in both\n* `a - b` :: difference: in `a` but not in `b`\n* `a ^ b` :: symmetric difference: in exactly one\n\nEach also has [[a method | `union`, `intersection`, `difference` and `symmetric_difference`.]], such as `a.union([9])`, which accepts any iterable.",
      code: `a = {1, 2, 3}
b = {3, 4}
print(a | b)
print(a & b)
print(a - b)
print(a ^ b)
print(a.union([9]))`,
      output: "{1, 2, 3, 4}\n{3}\n{1, 2}\n{1, 2, 4}\n{1, 2, 3, 9}",
    },
    {
      title: "Build a set",
      text: "A set comprehension looks like a list comprehension in braces. Duplicates disappear.",
      code: `letters = {x for x in "abracadabra" if x not in "abc"}
print(sorted(letters))`,
      output: "['d', 'r']",
    },
    {
      title: "Loop over unique items in order",
      text: "* `sorted(set(fruit))` :: the usual way. Without `sorted`, the order of strings can change from one run to the next.\n* `dict.fromkeys(fruit)` :: keeps the original order instead\n\nA `key` can also give a tuple, which is compared from left to right. With `key=lambda x: (len(x), x)`, the length counts first, and names of the same length are in alphabetical order.",
      code: `fruit = ["pear", "fig", "pear", "apple"]
print(sorted(set(fruit)))
print(sorted(set(fruit), key=lambda x: (len(x), x)))
print(list(dict.fromkeys(fruit)))`,
      output: "['apple', 'fig', 'pear']\n['fig', 'pear', 'apple']\n['pear', 'fig', 'apple']",
    },
  ],
  trace: {
    title: "Find the first repeat",
    code: `seen = set()
repeat = None
for n in [4, 7, 4, 7]:
    if n in seen:
        repeat = n
        break
    seen.add(n)`,
    steps: [
      { line: 7, note: "4 is new. Remember it.", state: { n: "4", seen: "{4}", repeat: "None" } },
      { line: 7, note: "7 is new too.", state: { n: "7", seen: "{4, 7}", repeat: "None" } },
      { line: 5, note: "4 is already in `seen`.", state: { n: "4", seen: "{4, 7}", repeat: "4" } },
      {
        line: 6,
        note: "`break` ends the loop, so the second 7 is never read.",
        state: { n: "4", seen: "{4, 7}", repeat: "4" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Empty braces make a dict",
      text: "* `{}` :: an empty dict\n* `set()` :: an empty set",
      code: `print(type({}))
print(type(set()))`,
      output: "<class 'dict'>\n<class 'set'>",
    },
    {
      title: "A list can’t be an item",
      text: "Lists can change, so they have no hash. Use a tuple, or a `frozenset` for a set inside a set.",
      code: `print({(1, 2), (1, 2)})
print({[1, 2]})`,
      output: "{(1, 2)}",
      error: "TypeError: cannot use 'list' as a set element (unhashable type: 'list')",
    },
  ],
  cards: [
    {
      id: "set-operators",
      front: "What do `|`, `&`, `-` and `^` do for two sets?",
      back: "Union, intersection, difference (in the left but not the right), and symmetric difference (in exactly one).",
    },
    {
      id: "sorted-unique",
      front: "How do you loop over unique items in sorted order?",
      back: "`for x in sorted(set(items)):`\n\nAdd `key=` to sort another way. To keep the original order, use `dict.fromkeys(items)`.",
    },
    {
      id: "empty-set",
      front: "How do you write an empty set?",
      back: "`set()`. Empty braces, `{}`, make a dict.",
    },
    {
      id: "hashable",
      front: "Why can’t a list be in a set?",
      back: "A set finds items by their hash, and a list can change, so it has none. Use a tuple.",
    },
  ],
  exercises: [
    {
      id: "read-set-operators",
      kind: "predict",
      title: "Read the operator",
      card: "set-operators",
      hints: ["Say the operator in words before you compute it."],
      versions: [
        {
          code: `a = {1, 2, 3}
b = {2, 3, 4}
print(a - b, a ^ b)`,
          choices: ["{1} {1, 4}", "{1} {2, 3}", "{4} {1, 4}", "{1, 4} {1}"],
          why: "`a - b` is in `a` but not in `b`. `a ^ b` is in exactly one of them.",
        },
        {
          code: `a = {1, 2, 3}
b = {2, 3, 4}
print(b - a, a & b)`,
          choices: ["{4} {2, 3}", "{1} {2, 3}", "{4} {1, 2, 3, 4}", "{1, 4} {2, 3}"],
          why: "Difference depends on the order of its sides. Intersection doesn’t.",
        },
      ],
    },
    {
      id: "type-sorted-unique",
      kind: "predict",
      title: "Unique letters, in order",
      card: "sorted-unique",
      hints: ["First remove the duplicates. Then sort."],
      versions: [
        {
          code: `print(sorted(set("mississippi")))`,
          choices: ["['i', 'm', 'p', 's']", "{'i', 'm', 'p', 's'}", "['m', 'i', 's', 'p']", "imps"],
          why: "`set` keeps one of each letter, and `sorted` returns a list, not a set.",
        },
        {
          code: `print(sorted(set("banana"), reverse=True))`,
          choices: [
            "['n', 'b', 'a']",
            "['a', 'b', 'n']",
            "{'n', 'b', 'a'}",
            "['n', 'n', 'b', 'a', 'a', 'a']",
          ],
          why: "`sorted` always returns a list. `reverse=True` puts the largest first.",
        },
      ],
    },
    {
      id: "empty-braces",
      kind: "debug",
      title: "A set that isn’t",
      card: "empty-set",
      hints: ["What type does each line create?"],
      versions: [
        {
          prompt:
            "`unique([2, 1, 1])` should return `[1, 2]`, but raises `AttributeError`. Which line is wrong?",
          code: `def unique(items):
    seen = {}
    for item in items:
        seen.add(item)
    return sorted(seen)`,
          line: 2,
          fix: "    seen = set()",
          otherFixes: { 4: "        seen[item] = True" },
          checks: [{ call: "unique([2, 1, 1])", want: "[1, 2]" }],
          why: "`{}` is an empty dict, and a dict has no `add`.",
        },
        {
          prompt:
            "`corners([[0, 0], [0, 0]])` should return 1, but raises `TypeError`. Which line is wrong?",
          hints: ["What type is each point? Can a set hold it?"],
          code: `def corners(points):
    seen = set()
    for point in points:
        seen.add(point)
    return len(seen)`,
          line: 4,
          fix: "        seen.add(tuple(point))",
          otherFixes: { 3: "    for point in map(tuple, points):" },
          checks: [{ call: "corners([[0, 0], [0, 0]])", want: "1" }],
          why: "Each point is a list, which has no hash. A tuple of the same numbers has one.",
        },
      ],
    },
    {
      id: "write-common-letters",
      kind: "code",
      title: "Compare two collections",
      card: "set-operators",
      versions: [
        {
          hints: [
            "`set(...)` accepts any iterable.",
            "Which operator keeps only what both sets have?",
          ],
          prompt:
            "`common(a, b)` should return the items that are in both `a` and `b`, unique and sorted. Each can be a list or a string.",
          code: `def common(a, b):
    return sorted(«set(a) & set(b)»)`,
          example: `print(common([3, 1, 2, 3], [3, 2, 5]))`,
          checks: [
            { call: "common([3, 1, 2, 3], [3, 2, 5])", want: "[2, 3]" },
            { call: "common([1], [])", want: "[]" },
            { call: "common([1], [1, 1])", want: "[1]" },
            { call: "common('hello', 'world')", want: "['l', 'o']" },
          ],
          why: "The intersection removes duplicates and finds matches quickly, even for long lists.",
        },
        {
          hints: [
            "Take one set away from the other.",
            "The sort key can be a tuple: first the length, then the name.",
          ],
          prompt:
            "`missing(required, given)` should return the required names that weren’t given. Shorter names come first, and names of the same length are in alphabetical order.",
          code: `def missing(required, given):
    names = «set(required) - set(given)»
    return sorted(names, key=lambda name: «(len(name), name)»)`,
          example: `print(missing(["name", "id", "email"], ["id"]))`,
          checks: [
            { call: "missing(['name', 'id', 'email'], ['id'])", want: "['name', 'email']" },
            { call: "missing(['cc', 'd', 'b'], [])", want: "['b', 'd', 'cc']" },
            { call: "missing(list('hgfedcba'), [])", want: "list('abcdefgh')" },
            { call: "missing(['id'], ['id', 'extra'])", want: "[]" },
          ],
          why: "A set has no order, so equal lengths could come out either way. A tuple as the key breaks the tie.",
        },
      ],
    },
  ],
};
