export default {
  id: "counter",
  label: "Counter",
  group: "collections",
  title: "What appears most often?",
  intro:
    "`Counter` is a dict for counting. Give it any iterable of hashable items, and it maps each one to its count.\n\nA missing item counts as 0, so there is no `KeyError`.",
  docs: {
    label: "collections.Counter",
    url: "https://docs.python.org/3/library/collections.html#collections.Counter",
  },
  ideas: [
    {
      title: "Count and rank",
      text: '* `counts.most_common(2)` :: returns a list of pairs, largest count first\n* `counts["z"]` :: gives 0 for a missing item\n* `counts.total()` :: adds up all the counts',
      code: `from collections import Counter

counts = Counter("banana")
print(counts)
print(counts.most_common(2))
print(counts["z"])
print(counts.total())`,
      output: "Counter({'a': 3, 'n': 2, 'b': 1})\n[('a', 3), ('n', 2)]\n0\n6",
    },
    {
      title: "Add, subtract, compare",
      text: "* `c + d` :: adds counts\n* `c - d` :: subtracts, and drops anything that isn’t positive\n* `c & d` :: takes the smaller count\n* `c | d` :: takes the larger count",
      code: `from collections import Counter

c = Counter(a=3, b=1)
d = Counter(a=1, b=2)
print(c + d)
print(c - d)
print(c & d)
print(c | d)`,
      output:
        "Counter({'a': 4, 'b': 3})\nCounter({'a': 2})\nCounter({'a': 1, 'b': 1})\nCounter({'a': 3, 'b': 2})",
    },
    {
      title: "Keep or drop negative counts",
      text: '* `stock.subtract(["fig", "fig", "pear"])` :: changes `stock`, and keeps zero and negative counts\n* `+stock` :: returns a copy with only the positive ones',
      code: `from collections import Counter

stock = Counter(pear=2, fig=1)
stock.subtract(["fig", "fig", "pear"])
print(stock)
print(+stock)`,
      output: "Counter({'pear': 1, 'fig': -1})\nCounter({'pear': 1})",
    },
    {
      title: "Common patterns",
      text: '* `counts.update(["b", "b"])` :: adds to the counts\n* `counts.elements()` :: repeats each item as often as its count\n* `Counter("top") <= Counter("laptop")` :: asks whether one fits inside the other\n* `counts.most_common()[-1]` :: gives the last pair: an item with the smallest count, and that count',
      code: `from collections import Counter

counts = Counter(["a", "b"])
counts.update(["b", "b"])
print(counts)
print(list(counts.elements()))
print(Counter("top") <= Counter("laptop"))
print(counts.most_common()[-1])`,
      output: "Counter({'b': 3, 'a': 1})\n['a', 'b', 'b', 'b']\nTrue\n('a', 1)",
    },
  ],
  trace: {
    title: "Subtract, then clean up",
    code: `from collections import Counter

c = Counter(a=2, b=1)
c.subtract(Counter(a=1, b=5))
positive = +c
dropped = Counter(a=2, b=1) - Counter(a=1, b=5)`,
    steps: [
      { line: 3, note: "Start with two counts.", state: { c: "Counter({'a': 2, 'b': 1})" } },
      {
        line: 4,
        note: "The method changes `c` and allows a negative count.",
        state: { c: "Counter({'a': 1, 'b': -4})" },
      },
      {
        line: 5,
        note: "Unary plus returns only the positive counts. `c` still has both.",
        state: { c: "Counter({'a': 1, 'b': -4})", positive: "Counter({'a': 1})" },
      },
      {
        line: 6,
        note: "The `-` operator drops them at once.",
        state: { dropped: "Counter({'a': 1})" },
      },
    ],
  },
  pitfalls: [
    {
      title: "update adds, and doesn’t replace",
      text: '* `plain.update({"a": 5})` :: for a plain dict, replaces the value\n* `counts.update({"a": 5})` :: for a `Counter`, adds to it',
      code: `from collections import Counter

plain = {"a": 1}
plain.update({"a": 5})
counts = Counter(a=1)
counts.update({"a": 5})
print(plain["a"], counts["a"])`,
      output: "5 6",
    },
    {
      title: "Strings count letters",
      text: "`Counter` loops over what you give it. For words, split the text first.",
      code: `from collections import Counter

print(Counter("to be to").most_common(1))
print(Counter("to be to".split()).most_common(1))`,
      output: "[('t', 2)]\n[('to', 2)]",
    },
  ],
  cards: [
    {
      id: "most-common",
      front: 'What does `Counter("banana").most_common(1)` return?',
      back: "`[('a', 3)]`: a list with one pair of item and count.",
    },
    {
      id: "counter-minus",
      front: "How do `c - d` and `c.subtract(d)` differ?",
      back: "`c - d` returns a new `Counter` with only positive counts. `c.subtract(d)` changes `c` and keeps zero and negative counts.",
    },
    {
      id: "unary-plus",
      front: "What does `+c` do for a `Counter`?",
      back: "It returns a new `Counter` without the zero and negative counts.",
    },
    {
      id: "counter-and-or",
      front: "What do `c & d` and `c | d` give for two Counters?",
      back: "`&` takes the smaller count of each item. `|` takes the larger. Both leave out counts that aren’t above zero.",
    },
    {
      id: "counter-missing",
      front: 'What is `Counter()["x"]`?',
      back: "0. Reading a missing item doesn’t raise an error, and doesn’t add it.",
    },
  ],
  exercises: [
    {
      id: "counter-arithmetic",
      kind: "predict",
      title: "Do the Counter math",
      card: "counter-minus",
      hints: ["Work out each item on its own. Then check for counts that aren’t positive."],
      versions: [
        {
          code: `from collections import Counter

c = Counter(a=3, b=1)
d = Counter(a=1, b=2)
print(c - d)`,
          choices: [
            "Counter({'a': 2})",
            "Counter({'a': 2, 'b': -1})",
            "Counter({'a': 2, 'b': 0})",
            "Counter({'a': 2, 'b': 1})",
          ],
          why: "1 − 2 is negative, and the `-` operator drops counts that aren’t positive.",
        },
        {
          code: `from collections import Counter

c = Counter(a=3, b=1)
d = Counter(a=1, b=2)
both = dict(c & d)
either = dict(c | d)
print(both, either)`,
          hints: ["Of each item’s two counts, one operator takes the smaller and one the larger."],
          choices: [
            "{'a': 1, 'b': 1} {'a': 3, 'b': 2}",
            "{'a': 3, 'b': 2} {'a': 1, 'b': 1}",
            "{'a': 1, 'b': 1} {'a': 4, 'b': 3}",
            "{} {'a': 4, 'b': 3}",
          ],
          why: "`&` takes the smaller count of each item and `|` the larger.",
        },
      ],
    },
    {
      id: "missing-count",
      kind: "predict",
      title: "Read a missing count",
      card: "counter-missing",
      hints: ["Does reading add the item?"],
      versions: [
        {
          code: `from collections import Counter

c = Counter("aab")
print(c["z"], len(c))`,
          choices: ["0 2", "0 3", "None 2", "KeyError"],
          why: "A missing item counts as 0. Unlike a `defaultdict`, a `Counter` doesn’t store it.",
        },
        {
          code: `from collections import Counter

c = Counter(a=1)
c["a"] -= 1
print(c, len(c))`,
          hints: ["Does a count of 0 remove the item?"],
          choices: [
            "Counter({'a': 0}) 1",
            "Counter() 0",
            "Counter({'a': 0}) 0",
            "Counter({'a': 1}) 1",
          ],
          why: "Setting a count to 0 keeps the item. Use `del c['a']` or `+c` to drop it.",
        },
      ],
    },
    {
      id: "count-words-bug",
      kind: "debug",
      title: "Counting the wrong thing",
      card: "most-common",
      hints: ["Print what `Counter` receives, and what `most_common` returns."],
      versions: [
        {
          prompt:
            "`top_word('to be to')` should return `'to'`, but returns `'t'`. Which line is wrong?",
          code: `from collections import Counter

def top_word(text):
    counts = Counter(text)
    word, count = counts.most_common(1)[0]
    return word`,
          line: 4,
          fix: "    counts = Counter(text.split())",
          checks: [{ call: "top_word('to be to')", want: "'to'" }],
          why: "Looping over a string gives characters. `split` gives words.",
        },
        {
          prompt: "`rarest('aab')` should return `'b'`, but returns `'a'`. Which line is wrong?",
          code: `from collections import Counter

def rarest(items):
    ranked = Counter(items).most_common()
    item, count = ranked[0]
    return item`,
          line: 5,
          fix: "    item, count = ranked[-1]",
          otherFixes: { 4: "    ranked = Counter(items).most_common()[::-1]" },
          checks: [{ call: "rarest('aab')", want: "'b'" }],
          why: "`most_common` puts the largest count first, so the rarest item is last.",
        },
      ],
    },
    {
      id: "write-can-spell",
      kind: "code",
      title: "Compare counts",
      card: "counter-and-or",
      versions: [
        {
          hints: ["You can compare two counters with an operator."],
          prompt:
            "`can_spell(word, letters)` should return `True` if `letters` has every letter of `word`, as many times as needed.",
          code: `from collections import Counter


def can_spell(word, letters):
    needed = Counter(word)
    available = Counter(letters)
    return «needed <= available»`,
          example: `print(can_spell("hello", "hollerr"))`,
          checks: [
            { call: "can_spell('hello', 'hollerr')", want: "True" },
            { call: "can_spell('hello', 'helo')", want: "False" },
            { call: "can_spell('hello', 'hello')", want: "True" },
            { call: "can_spell('', 'abc')", want: "True" },
          ],
          why: "`<=` checks that no count on the left is larger. `not (needed - available)` works too.",
        },
        {
          hints: [
            "Which operator takes one count from the other, and drops what isn’t above zero?",
          ],
          prompt:
            "`shopping(recipe, pantry)` should return what is still needed, without zeros. Both are dicts of amounts.",
          code: `from collections import Counter


def shopping(recipe, pantry):
    needed = Counter(recipe)
    available = Counter(pantry)
    return dict(«needed - available»)`,
          example: `print(shopping({"egg": 3, "milk": 1}, {"egg": 1, "milk": 2}))`,
          checks: [
            { call: "shopping({'egg': 3, 'milk': 1}, {'egg': 1, 'milk': 2})", want: "{'egg': 2}" },
            { call: "shopping({'egg': 1}, {})", want: "{'egg': 1}" },
          ],
          why: "The `-` operator drops anything you already have enough of.",
        },
      ],
    },
  ],
};
