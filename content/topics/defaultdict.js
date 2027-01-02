export default {
  id: "defaultdict",
  label: "defaultdict",
  group: "collections",
  title: "How do you group items by key?",
  intro:
    "A `defaultdict` creates a value the first time you index a missing key. You give it a function that makes the value, such as `list`, `int` or `set`.\n\nOnly indexing does this. `get` and `in` behave as they do for a plain dict.",
  docs: {
    label: "collections.defaultdict",
    url: "https://docs.python.org/3/library/collections.html#collections.defaultdict",
  },
  ideas: [
    {
      title: "Group into lists",
      text: "`defaultdict(list)` calls `list()` for each new key, so you can append without checking first.",
      code: `from collections import defaultdict

pairs = [("red", "Ann"), ("red", "Bob"), ("blue", "Eve")]
groups = defaultdict(list)
for color, name in pairs:
    groups[color].append(name)
print(dict(groups))`,
      output: "{'red': ['Ann', 'Bob'], 'blue': ['Eve']}",
    },
    {
      title: "Count or collect",
      text: "* `defaultdict(int)` :: starts at 0, which makes a counter\n* `defaultdict(set)` :: starts with an empty set, which collects unique items",
      code: `from collections import defaultdict

counts = defaultdict(int)
for word in ["a", "b", "a"]:
    counts[word] += 1
print(dict(counts))`,
      output: "{'a': 2, 'b': 1}",
    },
    {
      title: "Indexing creates, get doesn’t",
      text: '* `d["a"]` :: stores the new value and returns it\n* `d.get("a")` :: returns `None` and leaves the dict alone',
      code: `from collections import defaultdict

d = defaultdict(list)
print(d.get("a"))
print("a" in d)
print(d["a"])
print("a" in d)`,
      output: "None\nFalse\n[]\nTrue",
    },
  ],
  trace: {
    title: "When does the key appear?",
    code: `from collections import defaultdict

d = defaultdict(int)
looked = d.get("x")
size_before = len(d)
read = d["x"]
size_after = len(d)`,
    steps: [
      { line: 4, note: "`get` finds nothing and adds nothing.", state: { looked: "None" } },
      { line: 5, note: "The dict is still empty.", state: { size_before: "0" } },
      { line: 6, note: "Indexing calls `int()`, stores 0 and returns it.", state: { read: "0" } },
      { line: 7, note: "Just reading added a key.", state: { size_before: "0", size_after: "1" } },
    ],
  },
  pitfalls: [
    {
      title: "Checking by indexing",
      text: "`if d[key]` adds every key you ask about. Use `key in d`, or `d.get(key)`.",
      code: `from collections import defaultdict

visits = defaultdict(int)
if visits["bob"]:
    print("known")
print(dict(visits))`,
      output: "{'bob': 0}",
    },
    {
      title: "Passing a value, not a function",
      text: "The argument must be something to call, such as `list`, not a finished value such as `[]`. For a fixed start value, use a `lambda`.",
      code: `from collections import defaultdict

lives = defaultdict(lambda: 3)
lives["ann"] -= 1
print(dict(lives))
defaultdict([])`,
      output: "{'ann': 2}",
      error: "TypeError: first argument must be callable or None",
    },
  ],
  cards: [
    {
      id: "defaultdict-get",
      front:
        "For a `defaultdict`, how do `d[key]` and `d.get(key)` differ when the key is missing?",
      back: "`d[key]` creates the default, stores it and returns it. `d.get(key)` returns `None` and stores nothing.",
    },
    {
      id: "defaultdict-group",
      front: "How do you group pairs of key and value into lists?",
      back: "Make `groups = defaultdict(list)`, then call `groups[key].append(value)` for each pair.",
    },
    {
      id: "defaultdict-factory",
      front: "What do you pass to `defaultdict`?",
      back: "A function that takes no arguments and returns the default, such as `list`, `int` or `lambda: 3`. Not a value such as `[]`.",
    },
  ],
  exercises: [
    {
      id: "get-versus-index",
      kind: "predict",
      title: "Which keys exist now?",
      card: "defaultdict-get",
      hints: ["Go through the lines and ask of each: does it index with brackets?"],
      versions: [
        {
          code: `from collections import defaultdict

d = defaultdict(int)
d["a"]
d.get("b")
"c" in d
print(dict(d))`,
          choices: ["{'a': 0}", "{}", "{'a': 0, 'b': 0}", "{'a': 0, 'b': None}"],
          why: "Only indexing calls the factory. `get` and `in` just look.",
        },
        {
          code: `from collections import defaultdict

d = defaultdict(list)
before = d.get("a")
read = d["a"]
after = d.get("a")
print(before, read, after)`,
          choices: ["None [] []", "[] [] []", "None [] None", "KeyError"],
          why: "The first `get` finds nothing. Indexing then stores a list, so the last `get` finds it.",
        },
      ],
    },
    {
      id: "phantom-keys",
      kind: "debug",
      title: "Keys from nowhere",
      card: "defaultdict-get",
      hints: ["Which line adds a key without meaning to?"],
      versions: [
        {
          prompt:
            "`count_known(['a'], ['a', 'b'])` should return 1, but returns 2. Which line is wrong?",
          code: `from collections import defaultdict

def count_known(seen, asked):
    counts = defaultdict(int)
    for name in seen:
        counts[name] += 1
    for name in asked:
        if counts[name] == 0:
            print(name, "is new")
    return len(counts)`,
          line: 8,
          fix: "        if name not in counts:",
          otherFixes: { 10: "    return sum(count > 0 for count in counts.values())" },
          checks: [{ call: "count_known(['a'], ['a', 'b'])", want: "1" }],
          why: "Comparing `counts[name]` with 0 first creates it. `in` only looks.",
        },
        {
          prompt:
            "`group(['ab', 'ac'])` should return `{'a': ['ab', 'ac']}`, but raises `TypeError`. Which line is wrong?",
          hints: ["Does `defaultdict` need a finished list, or something it can call to make one?"],
          code: `from collections import defaultdict

def group(words):
    groups = defaultdict([])
    for word in words:
        groups[word[0]].append(word)
    return dict(groups)`,
          line: 4,
          fix: "    groups = defaultdict(list)",
          checks: [{ call: "group(['ab', 'ac'])", want: "{'a': ['ab', 'ac']}" }],
          why: "`defaultdict` needs a function to call for each new key. `list` is one, and `[]` isn’t.",
        },
      ],
    },
    {
      id: "write-group-by",
      kind: "code",
      title: "Group with a defaultdict",
      card: "defaultdict-group",
      versions: [
        {
          hints: [
            "Which function makes the value for a new key?",
            "What do the words in one group have in common?",
          ],
          prompt: '`by_length(["cat", "a", "dog"])` should return `{3: ["cat", "dog"], 1: ["a"]}`.',
          code: `from collections import defaultdict


def by_length(words):
    groups = defaultdict(«list»)
    for word in words:
        groups[«len(word)»].append(word)
    return dict(groups)`,
          example: `print(by_length(["cat", "a", "dog"]))`,
          checks: [
            { call: "by_length(['cat', 'a', 'dog'])", want: "{3: ['cat', 'dog'], 1: ['a']}" },
            { call: "by_length([])", want: "{}" },
            { call: "type(by_length(['a'])).__name__", want: "'dict'" },
          ],
          why: "Returning a plain dict means that callers can’t add keys by reading them.",
        },
        {
          hints: [
            "`add` belongs to a set.",
            "The line above says that `b` is a neighbor of `a`. What about the other way?",
          ],
          prompt:
            "Each edge is a pair of nodes, and connects them both ways. `neighbors(edges)` should map each node to the set of its neighbors.",
          code: `from collections import defaultdict


def neighbors(edges):
    graph = defaultdict(«set»)
    for a, b in edges:
        graph[a].add(b)
        «graph[b].add(a)»
    return dict(graph)`,
          example: `print(neighbors([("a", "b"), ("b", "c")]))`,
          checks: [
            {
              call: "neighbors([('a', 'b'), ('b', 'c')])",
              want: "{'a': {'b'}, 'b': {'a', 'c'}, 'c': {'b'}}",
            },
            { call: "neighbors([('a', 'b'), ('a', 'b')])", want: "{'a': {'b'}, 'b': {'a'}}" },
            {
              call: "neighbors([('a', 'c'), ('b', 'c')])",
              want: "{'a': {'c'}, 'b': {'c'}, 'c': {'a', 'b'}}",
            },
          ],
          why: "`defaultdict(set)` also removes repeated edges. This is a common way to store a graph.",
        },
      ],
    },
  ],
};
