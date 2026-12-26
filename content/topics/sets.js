export default {
  id: "sets",
  label: "Sets",
  group: "containers",
  title: "Which items are in both?",
  intro:
    "A set holds unique items and answers `x in items` quickly. It has no order.\n\nItems must be hashable: strings, numbers and tuples of those work, while lists, dicts and other sets don’t.",
  docs: {
    label: "Python tutorial: sets",
    url: "https://docs.python.org/3/tutorial/datastructures.html#sets",
  },
  ideas: [
    {
      title: "Combine two sets",
      text: "`|` is union, `&` is intersection, `-` is difference and `^` keeps items in exactly one set. The methods `union`, `intersection`, `difference` and `symmetric_difference` do the same and accept any iterable.",
      code: `a = {1, 2, 3}
b = {3, 4}
print(sorted(a | b), sorted(a & b))
print(sorted(a - b), sorted(a ^ b))
print(sorted(a.union([9])))`,
      output: "[1, 2, 3, 4] [3]\n[1, 2] [1, 2, 4]\n[1, 2, 3, 9]",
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
      text: "`sorted(set(items))` is the usual way. Without `sorted`, the order of strings can change from one run to the next. To keep the original order instead, use `dict.fromkeys`.",
      code: `fruit = ["pear", "fig", "pear", "apple"]
print(sorted(set(fruit)))
print(sorted(set(fruit), key=len))
print(list(dict.fromkeys(fruit)))`,
      output: "['apple', 'fig', 'pear']\n['fig', 'pear', 'apple']\n['pear', 'fig', 'apple']",
    },
  ],
  trace: {
    title: "Find the first repeat",
    code: `seen = set()
repeat = None
for n in [4, 7, 4]:
    if n in seen:
        repeat = n
    seen.add(n)`,
    steps: [
      { line: 6, note: "4 is new. Remember it.", state: { n: "4", seen: "{4}", repeat: "None" } },
      { line: 6, note: "7 is new too.", state: { n: "7", seen: "{4, 7}", repeat: "None" } },
      { line: 5, note: "4 is already in `seen`.", state: { n: "4", seen: "{4, 7}", repeat: "4" } },
      {
        line: 6,
        note: "Adding it again changes nothing.",
        state: { n: "4", seen: "{4, 7}", repeat: "4" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Empty braces make a dict",
      text: "Use `set()` for an empty set.",
      code: `print(type({}).__name__, type(set()).__name__)`,
      output: "dict set",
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
print(sorted(a - b), sorted(a ^ b))`,
          choices: ["[1] [1, 4]", "[1] [2, 3]", "[4] [1, 4]", "[1, 4] [1]"],
          why: "`a - b` is in `a` but not in `b`. `a ^ b` is in exactly one of them.",
        },
        {
          code: `a = {1, 2, 3}
b = {2, 3, 4}
print(sorted(b - a), sorted(a & b))`,
          choices: ["[4] [2, 3]", "[1] [2, 3]", "[4] [1, 2, 3, 4]", "[1, 4] [2, 3]"],
          why: "Difference depends on the order of its sides. Intersection doesn’t.",
        },
      ],
    },
    {
      id: "type-sorted-unique",
      kind: "predict",
      title: "Type the unique letters",
      card: "sorted-unique",
      hints: ["First remove the duplicates. Then sort."],
      versions: [
        {
          code: `print(sorted(set("mississippi")))`,
          answer: "['i', 'm', 'p', 's']",
          why: "`set` keeps one of each letter, and `sorted` returns a list, not a set.",
        },
        {
          code: `print(sorted(set("banana"), reverse=True))`,
          answer: "['n', 'b', 'a']",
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
          prompt: "`unique([1, 1])` raises `AttributeError`. Which line is wrong?",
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
      hints: ["`set(...)` accepts any iterable.", "Finish with `sorted`, which returns a list."],
      versions: [
        {
          prompt: "Write `common(a, b)`. It returns the items in both lists, unique and sorted.",
          starter: `def common(a, b):
    pass


print(common([3, 1, 2, 3], [3, 2, 5]))`,
          solution: `def common(a, b):
    return sorted(set(a) & set(b))`,
          checks: [
            { call: "common([3, 1, 2, 3], [3, 2, 5])", want: "[2, 3]" },
            { call: "common([1], [])", want: "[]" },
            { call: "common('hello', 'world')", want: "['l', 'o']" },
          ],
          why: "The intersection removes duplicates and finds matches quickly, even for long lists.",
        },
        {
          prompt:
            "Write `missing(required, given)`. It returns the required names that weren’t given, unique and sorted by length. Break ties alphabetically.",
          starter: `def missing(required, given):
    pass


print(missing(["name", "id", "email"], ["id"]))`,
          solution: `def missing(required, given):
    return sorted(set(required) - set(given), key=lambda name: (len(name), name))`,
          checks: [
            { call: "missing(['name', 'id', 'email'], ['id'])", want: "['name', 'email']" },
            { call: "missing(['b', 'a', 'cc'], [])", want: "['a', 'b', 'cc']" },
            { call: "missing(['id'], ['id'])", want: "[]" },
          ],
          why: "A set has no order, so equal lengths could come out either way. A tuple as the key breaks the tie.",
        },
      ],
    },
  ],
};
