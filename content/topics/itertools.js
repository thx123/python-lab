export default {
  id: "itertools",
  label: "itertools",
  group: "data",
  title: "How do you combine iterators?",
  intro:
    "`itertools` has building blocks for loops: join inputs, take a part, pair neighbors, group runs and list combinations.\n\nThey are lazy, so most work on huge or [[endless inputs | `product`, `permutations` and `combinations` are the exceptions. They read their whole input first.]]. Wrap a result in `list` to see its items, but never an endless one.",
  docs: { label: "itertools", url: "https://docs.python.org/3/library/itertools.html" },
  ideas: [
    {
      title: "Join, and take a part",
      text: '* `chain([1, 2], (3,), "ab")` :: reads one input after another\n* `count(10, 5)` :: counts from 10 in steps of 5, without end\n* `islice(count(10, 5), 3)` :: slices any iterator, even an endless one',
      code: `from itertools import chain, count, islice

print(list(chain([1, 2], (3,), "ab")))
print(list(islice(count(10, 5), 3)))`,
      output: "[1, 2, 3, 'a', 'b']\n[10, 15, 20]",
    },
    {
      title: "Neighbors and batches",
      text: '* `pairwise([10, 15, 12])` :: gives overlapping pairs: 10 with 15, then 15 with 12\n* `batched("abcde", 2)` :: cuts the input into tuples of 2: ab, cd, and a shorter last one, e\n\nThey need Python 3.10 and 3.12.',
      code: `from itertools import batched, pairwise

print([b - a for a, b in pairwise([10, 15, 12])])
print(list(batched("abcde", 2)))`,
      output: "[5, -3]\n[('a', 'b'), ('c', 'd'), ('e',)]",
    },
    {
      title: "Group runs",
      text: "`groupby` groups items that are next to each other, so the last `a` below gets a group of its own. Sort by the same key first to collect all that match.",
      code: `from itertools import groupby

for letter, run in groupby("aabba"):
    print(letter, list(run))

words = sorted(["cat", "a", "dog"], key=len)
for size, group in groupby(words, key=len):
    print(size, list(group))`,
      output: "a ['a', 'a']\nb ['b', 'b']\na ['a']\n1 ['a']\n3 ['cat', 'dog']",
    },
    {
      title: "Every combination",
      text: '* `product("ab", [1, 2])` :: replaces nested loops\n* `permutations("abc", 2)` :: order matters, so ab and ba both count\n* `combinations("abc", 2)` :: order doesn’t matter, so ab counts and ba doesn’t',
      code: `from itertools import combinations, permutations, product

print(list(product("ab", [1, 2])))
print(list(combinations("abc", 2)))
print(len(list(permutations("abc", 2))))`,
      output: "[('a', 1), ('a', 2), ('b', 1), ('b', 2)]\n[('a', 'b'), ('a', 'c'), ('b', 'c')]\n6",
    },
    {
      title: "Running results",
      text: "* `accumulate([2, 3, 4])` :: yields every total along the way\n* `accumulate([3, 1, 4, 2], max)` :: uses your function instead, here for a running maximum",
      code: `from itertools import accumulate

print(list(accumulate([2, 3, 4])))
print(list(accumulate([3, 1, 4, 2], max)))`,
      output: "[2, 5, 9]\n[3, 3, 4, 4]",
    },
  ],
  trace: {
    title: "takewhile uses up one more item",
    code: `from itertools import takewhile

source = iter([1, 2, 9, 3])
small = list(takewhile(lambda n: n < 5, source))
rest = list(source)`,
    steps: [
      { line: 4, note: "Items are taken until 9 fails the test.", state: { small: "[1, 2]" } },
      {
        line: 5,
        note: "9 was already read from `source`, so it is gone.",
        state: { small: "[1, 2]", rest: "[3]" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Grouping without sorting",
      text: "`groupby` starts a new group whenever the key changes. If you put the result in a dict, later groups replace earlier ones.",
      code: `from itertools import groupby

def count_letters(text):
    counts = {}
    for letter, run in groupby(text):
        counts[letter] = len(list(run))
    return counts

print(count_letters("aabba"))
print(count_letters(sorted("aabba")))`,
      output: "{'a': 1, 'b': 2}\n{'a': 3, 'b': 2}",
    },
    {
      title: "Keeping a group for later",
      text: "Each group reads from the shared input. Once `groupby` moves on, the old group is empty. Make a list at once.",
      code: `from itertools import groupby

saved = [group for key, group in groupby("aab")]
print([list(group) for group in saved])
print([list(group) for key, group in groupby("aab")])`,
      output: "[[], []]\n[['a', 'a'], ['b']]",
    },
  ],
  cards: [
    {
      id: "groupby-sort",
      front: "Why sort before `groupby`?",
      back: "It groups only items next to each other. Sort by the same key to bring all matches together.",
    },
    {
      id: "combinations-permutations",
      front: "How do `combinations` and `permutations` differ?",
      back: "`permutations` treats `ab` and `ba` as different. `combinations` lists each pair once.",
    },
    {
      id: "islice-endless",
      front: "How do you take the first 5 items of an endless iterator?",
      back: "`list(islice(it, 5))`. Calling `list` on the iterator itself would never finish.",
    },
    {
      id: "pairwise-batched",
      front: 'How do `pairwise("abcd")` and `batched("abcd", 2)` differ?',
      back: "`pairwise` overlaps: ab, bc, cd. `batched` doesn’t: ab, cd.",
    },
  ],
  exercises: [
    {
      id: "read-groupby",
      kind: "predict",
      title: "How many groups?",
      card: "groupby-sort",
      hints: ["A new group starts whenever the key changes."],
      versions: [
        {
          code: `from itertools import groupby

keys = []
for key, run in groupby([1, 1, 2, 1]):
    keys.append(key)
print(keys)`,
          choices: ["[1, 2, 1]", "[1, 2]", "[1, 1, 2, 1]", "[2, 1]"],
          why: "The last 1 isn’t next to the others, so it starts another group.",
        },
        {
          code: `from itertools import groupby

nums = [1, 3, 4, 6, 7]
runs = []
for odd, run in groupby(nums, key=lambda n: n % 2):
    runs.append((odd, len(list(run))))
print(runs)`,
          choices: [
            "[(1, 2), (0, 2), (1, 1)]",
            "[(1, 3), (0, 2)]",
            "[(0, 2), (1, 3)]",
            "[(1, 1), (0, 1), (1, 1)]",
          ],
          why: "The key is the remainder: 1, 1, 0, 0, 1. That makes three runs.",
        },
      ],
    },
    {
      id: "pick-tool",
      kind: "predict",
      title: "Which tool fits?",
      card: "combinations-permutations",
      hints: ["Does order matter? Can an item repeat?"],
      versions: [
        {
          prompt: "Every player must play every other player once. Which tool lists the games?",
          choices: [
            "combinations(players, 2)",
            "permutations(players, 2)",
            "product(players, repeat=2)",
            "pairwise(players)",
          ],
          why: "Ann against Bob is the same game as Bob against Ann, so order doesn’t matter.",
        },
        {
          prompt: "You need every PIN with 4 digits. Which tool lists them?",
          choices: [
            "product(range(10), repeat=4)",
            "permutations(range(10), 4)",
            "combinations(range(10), 4)",
            "batched(range(10), 4)",
          ],
          why: "Digits can repeat, as in 7007. Only `product` allows that.",
        },
      ],
    },
    {
      id: "itertools-debug",
      kind: "debug",
      title: "Lost items",
      card: "pairwise-batched",
      versions: [
        {
          hints: ["Which two neighbors are never compared?"],
          prompt: "`rises([1, 2, 3, 4])` should count 3 rises, but returns 2. Which line is wrong?",
          code: `import itertools

def rises(numbers):
    count = 0
    for a, b in itertools.batched(numbers, 2):
        if b > a:
            count += 1
    return count`,
          line: 5,
          fix: "    for a, b in itertools.pairwise(numbers):",
          checks: [{ call: "rises([1, 2, 3, 4])", want: "3" }],
          why: "Batches don’t overlap, so 2 and 3 are never compared. `pairwise` gives every pair of neighbors.",
        },
        {
          prompt:
            "`tally('aba')` should return `{'a': 2, 'b': 1}`, but returns `{'a': 1, 'b': 1}`. Which line is wrong?",
          hints: ["Are the two `a`s next to each other?"],
          code: `from itertools import groupby

def tally(text):
    letters = list(text)
    runs = groupby(letters)
    return {key: len(list(run)) for key, run in runs}`,
          line: 4,
          fix: "    letters = sorted(text)",
          otherFixes: { 5: "    runs = groupby(sorted(letters))" },
          checks: [{ call: "tally('aba')", want: "{'a': 2, 'b': 1}" }],
          why: "The two `a`s aren’t next to each other, so the second group replaces the first. Sorting brings them together.",
        },
      ],
    },
    {
      id: "write-run-length",
      kind: "code",
      title: "Compress and pair",
      card: "groupby-sort",
      versions: [
        {
          hints: ["`run` is an iterator, and an iterator has no length."],
          prompt:
            '`encode("aab")` should return `[("a", 2), ("b", 1)]`: each letter with the length of its run.',
          code: `from itertools import groupby


def encode(text):
    pairs = []
    for letter, run in groupby(text):
        pairs.append((letter, «len(list(run))»))
    return pairs`,
          example: `print(encode("aabccc"))`,
          checks: [
            { call: "encode('aabccc')", want: "[('a', 2), ('b', 1), ('c', 3)]" },
            { call: "encode('aba')", want: "[('a', 1), ('b', 1), ('a', 1)]" },
            { call: "encode('')", want: "[]" },
          ],
          why: "Here you want runs, so there is no sorting. A group has no length, so turn it into a list first.",
        },
        {
          hints: [
            "Must one pair be in order, or every pair?",
            "Which tool gives each item with the next one?",
          ],
          prompt: "`is_sorted(items)` should return `True` if no item is larger than the next one.",
          code: `from itertools import pairwise


def is_sorted(items):
    return «all»(a <= b for a, b in «pairwise(items)»)`,
          example: `print(is_sorted([1, 2, 2, 5]))`,
          checks: [
            { call: "is_sorted([1, 2, 2, 5])", want: "True" },
            { call: "is_sorted([1, 3, 2])", want: "False" },
            { call: "is_sorted([2, 1])", want: "False" },
            { call: "is_sorted([])", want: "True" },
            { call: "is_sorted([7])", want: "True" },
          ],
          why: "With fewer than two items there are no pairs, and `all` of nothing is true. No special case is needed.",
        },
      ],
    },
  ],
};
