export default {
  id: "dicts",
  label: "Dicts",
  group: "containers",
  title: "What if the key is missing?",
  intro:
    "A dict maps keys to values, with fast lookup. It keeps the order in which keys were added.\n\n`d[key]` insists that the key exists. `d.get(key)` allows it to be missing.",
  docs: {
    label: "Python tutorial: dictionaries",
    url: "https://docs.python.org/3/tutorial/datastructures.html#dictionaries",
  },
  ideas: [
    {
      title: "Insist or allow",
      text: '* `ages["bob"]` :: raises `KeyError`. Use it when a missing key is a bug, so that you find out.\n* `ages.get("bob")` :: returns `None`. Use it when a missing key is normal.\n* `ages.get("bob", 0)` :: returns your own default\n\n`get` never adds the key.',
      code: `ages = {"ann": 31}
print(ages.get("bob"))
print(ages.get("bob", 0))
print(ages)

try:
    ages["bob"]
except KeyError as error:
    print("KeyError", error)`,
      output: "None\n0\n{'ann': 31}\nKeyError 'bob'",
    },
    {
      title: "Count with get",
      text: "Read the old count or 0, add one, and store it. `Counter` does this for you, but the pattern works for any running value.",
      code: `counts = {}
for word in ["hi", "hi", "bye"]:
    counts[word] = counts.get(word, 0) + 1
print(counts)`,
      output: "{'hi': 2, 'bye': 1}",
    },
    {
      title: "Group with setdefault",
      text: "`setdefault` returns the value for a key. If the key is missing, it first stores the default that you pass, like `if key not in d: d[key] = []`. So there is always a list to append to, even for the first name with a letter.",
      code: `groups = {}
for name in ["ann", "bob", "amy"]:
    groups.setdefault(name[0], []).append(name)
print(groups)`,
      output: "{'a': ['ann', 'amy'], 'b': ['bob']}",
    },
    {
      title: "Loop and merge",
      text: "* `for key in merged` :: loops over the keys\n* `merged.items()` :: gives pairs of key and value\n* `defaults | chosen` :: builds a merged dict, and the right side wins\n* `{**defaults, **chosen}` :: spreads both into a new dict, and later entries win",
      code: `defaults = {"color": "blue", "size": "M"}
chosen = {"color": "red"}
merged = defaults | chosen
for key, value in merged.items():
    print(key, value)`,
      output: "color red\nsize M",
    },
  ],
  trace: {
    title: "Counting with get",
    code: `counts = {}
for letter in "aba":
    old = counts.get(letter, 0)
    counts[letter] = old + 1`,
    steps: [
      {
        line: 3,
        note: "`a` is missing, so `get` returns 0.",
        state: { letter: "'a'", old: "0", counts: "{}" },
      },
      {
        line: 4,
        note: "Storing the count adds the key.",
        state: { letter: "'a'", old: "0", counts: "{'a': 1}" },
      },
      {
        line: 4,
        note: "`b` starts the same way.",
        state: { letter: "'b'", old: "0", counts: "{'a': 1, 'b': 1}" },
      },
      {
        line: 4,
        note: "This time `get` found 1.",
        state: { letter: "'a'", old: "1", counts: "{'a': 2, 'b': 1}" },
      },
    ],
  },
  pitfalls: [
    {
      title: "get can hide a stored None",
      text: "`get` returns `None` for a missing key and for a key that holds `None`. Use `in` when the difference matters.",
      code: `config = {"timeout": None}
print(config.get("timeout"))
print(config.get("retries"))
print("timeout" in config)
print("retries" in config)`,
      output: "None\nNone\nTrue\nFalse",
    },
    {
      title: "Changing the size while looping",
      text: "Adding or removing keys during a loop raises `RuntimeError`. Build a new dict, or loop over `list(d)`.",
      code: `stock = {"pear": 0, "fig": 2}
stock = {name: n for name, n in stock.items() if n > 0}
print(stock)

for name in stock:
    del stock[name]`,
      output: "{'fig': 2}",
      error: "RuntimeError: dictionary changed size during iteration",
    },
  ],
  cards: [
    {
      id: "get-or-index",
      front: "How do `d[key]` and `d.get(key)` differ for a missing key?",
      back: "`d[key]` raises `KeyError`. `d.get(key)` returns `None`, or a default that you pass. Neither adds the key.",
    },
    {
      id: "count-with-get",
      front: "Count words in a plain dict. What is the line inside the loop?",
      back: "`counts[word] = counts.get(word, 0) + 1`",
    },
    {
      id: "merge-dicts",
      front: "Who wins in `a | b` when both dicts have a key?",
      back: "`b`, the right side. The result is a new dict.",
    },
    {
      id: "setdefault",
      front: "What does `d.setdefault(key, [])` do?",
      back: "It returns the value for `key`. If the key is missing, it first stores the empty list there.",
    },
  ],
  exercises: [
    {
      id: "get-does-not-add",
      kind: "predict",
      title: "Does get add the key?",
      card: "get-or-index",
      hints: ["Does the line read from the dict or write to it?"],
      versions: [
        {
          code: `d = {"a": 1}
d.get("b", 2)
print(d)`,
          choices: ["{'a': 1}", "{'a': 1, 'b': 2}", "{'a': 1, 'b': None}", "KeyError"],
          why: "`get` only reads. The default is returned and then thrown away.",
        },
        {
          code: `d = {"a": 1}
d.setdefault("b", 2)
d.setdefault("a", 9)
print(d)`,
          choices: ["{'a': 1, 'b': 2}", "{'a': 9, 'b': 2}", "{'a': 1}", "KeyError"],
          why: "Unlike `get`, `setdefault` stores the default. It does so only when the key is missing, so `a` keeps 1.",
        },
      ],
    },
    {
      id: "merge-order",
      kind: "predict",
      title: "Which side wins?",
      card: "merge-dicts",
      hints: ["Order comes from the first time a key appears. The value comes from the last."],
      versions: [
        {
          code: `print({"x": 1, "y": 2} | {"y": 3, "z": 4})`,
          choices: [
            "{'x': 1, 'y': 3, 'z': 4}",
            "{'x': 1, 'y': 2, 'z': 4}",
            "{'x': 1, 'z': 4, 'y': 3}",
            "{'x': 1, 'y': 5, 'z': 4}",
          ],
          why: "The right side supplies the value of `y`, but `y` keeps its place in the order.",
        },
        {
          code: `a = {"x": 1}
b = {**a, "x": 2, "y": 3}
print(a, b)`,
          choices: [
            "{'x': 1} {'x': 2, 'y': 3}",
            "{'x': 2} {'x': 2, 'y': 3}",
            "{'x': 1} {'x': 1, 'y': 3}",
            "{'x': 1} {'y': 3, 'x': 2}",
          ],
          why: "`**a` spreads `a` into a new dict, and later entries win. `a` itself doesn’t change.",
        },
      ],
    },
    {
      id: "missing-key-count",
      kind: "debug",
      title: "The first word fails",
      card: "count-with-get",
      hints: ["What is in the dict the first time a word appears?"],
      versions: [
        {
          prompt:
            "`count(['hi', 'hi', 'bye'])` should return `{'hi': 2, 'bye': 1}`, but raises `KeyError`. Which line is wrong?",
          code: `def count(words):
    counts = {}
    for word in words:
        counts[word] = counts[word] + 1
    return counts`,
          line: 4,
          fix: "        counts[word] = counts.get(word, 0) + 1",
          otherFixes: { 2: "    counts = dict.fromkeys(words, 0)" },
          checks: [{ call: "count(['hi', 'hi', 'bye'])", want: "{'hi': 2, 'bye': 1}" }],
          why: "The first time, there is no count to read. `get` supplies 0.",
        },
        {
          prompt:
            "`group(['ant', 'ape', 'bee'])` should return `{'a': ['ant', 'ape'], 'b': ['bee']}`, but raises `AttributeError`. Which line is wrong?",
          code: `def group(words):
    groups = {}
    for word in words:
        letter = word[0]
        groups.get(letter).append(word)
    return groups`,
          line: 5,
          fix: "        groups.setdefault(letter, []).append(word)",
          otherFixes: { 2: "    groups = {word[0]: [] for word in words}" },
          checks: [
            { call: "group(['ant', 'ape', 'bee'])", want: "{'a': ['ant', 'ape'], 'b': ['bee']}" },
          ],
          why: "`get` returns `None` for a new letter. `get(letter, [])` would not help either, because that list is never stored. `setdefault` stores it.",
        },
      ],
    },
    {
      id: "write-letter-count",
      kind: "code",
      title: "Build a dict from a sequence",
      card: "count-with-get",
      versions: [
        {
          hints: [
            "What is in the dict the first time a letter appears?",
            "`get` can return something else for a missing key.",
          ],
          prompt:
            "`letter_counts(text)` should map each character to the number of times it appears. What goes in the gap, so that it also works the first time?",
          code: `def letter_counts(text):
    counts = {}
    for letter in text:
        counts[letter] = «counts.get(letter, 0)» + 1
    return counts`,
          example: `print(letter_counts("abracadabra"))`,
          checks: [
            {
              call: "letter_counts('abracadabra')",
              want: "{'a': 5, 'b': 2, 'r': 2, 'c': 1, 'd': 1}",
            },
            { call: "letter_counts('')", want: "{}" },
          ],
          why: "`get(letter, 0)` handles the first time, so the loop needs no `if`.",
        },
        {
          hints: ["`result.get(value, [])` gives a list, but does it store it?"],
          prompt:
            "`invert(d)` should map each value to the list of keys that had it, in order. The gap must give a list to append to, even the first time.",
          code: `def invert(d):
    result = {}
    for key, value in d.items():
        «result.setdefault(value, [])».append(key)
    return result`,
          example: `print(invert({"ann": "red", "bob": "blue", "eve": "red"}))`,
          checks: [
            {
              call: "invert({'ann': 'red', 'bob': 'blue', 'eve': 'red'})",
              want: "{'red': ['ann', 'eve'], 'blue': ['bob']}",
            },
            { call: "invert({})", want: "{}" },
          ],
          why: "Several keys can share a value, so each value needs a list. `setdefault` creates it once and returns it every time.",
        },
      ],
    },
  ],
};
