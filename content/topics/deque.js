export default {
  id: "deque",
  label: "deque",
  group: "collections",
  title: "How do you add and remove at both ends?",
  intro:
    "A `deque`, pronounced “deck”, is a list that is fast at both ends. Use it for a queue (first in, first out), or to keep only the last few items.\n\nAccess in the middle is slow. If you mostly index, keep a list.",
  docs: {
    label: "collections.deque",
    url: "https://docs.python.org/3/library/collections.html#collections.deque",
  },
  ideas: [
    {
      title: "Both ends",
      text: "`append` and `pop` work on the right. `appendleft` and `popleft` work on the left.",
      code: `from collections import deque

d = deque([1, 2, 3])
d.append(4)
d.appendleft(0)
print(d)
print(d.pop(), d.popleft(), d)`,
      output: "deque([0, 1, 2, 3, 4])\n4 0 deque([1, 2, 3])",
    },
    {
      title: "Keep the last few",
      text: "With `maxlen`, a full deque drops an item from the other end each time you add one.",
      code: `from collections import deque

recent = deque(maxlen=3)
for n in range(5):
    recent.append(n)
print(recent)`,
      output: "deque([2, 3, 4], maxlen=3)",
    },
    {
      title: "Rotate",
      text: "`rotate(n)` moves `n` items from the right end to the left. A negative number goes the other way.",
      code: `from collections import deque

d = deque([1, 2, 3, 4, 5])
d.rotate(2)
print(d)
d.rotate(-2)
print(d)`,
      output: "deque([4, 5, 1, 2, 3])\ndeque([1, 2, 3, 4, 5])",
    },
  ],
  trace: {
    title: "Visit a tree level by level",
    code: `from collections import deque

children = {"a": ["b", "c"], "b": ["d"]}
queue = deque(["a"])
order = []
while queue:
    node = queue.popleft()
    order.append(node)
    queue.extend(children.get(node, []))`,
    steps: [
      {
        line: 9,
        note: "Visit `a`. Its children join the back.",
        state: { order: "['a']", queue: "deque(['b', 'c'])" },
      },
      {
        line: 9,
        note: "Visit `b`. `d` waits behind `c`.",
        state: { order: "['a', 'b']", queue: "deque(['c', 'd'])" },
      },
      {
        line: 9,
        note: "Visit `c`. It has no children.",
        state: { order: "['a', 'b', 'c']", queue: "deque(['d'])" },
      },
      {
        line: 9,
        note: "Visit `d`. The queue is empty.",
        state: { order: "['a', 'b', 'c', 'd']", queue: "deque([])" },
      },
    ],
  },
  pitfalls: [
    {
      title: "extendleft reverses",
      text: "It adds the items one at a time on the left, so the last one ends up in front.",
      code: `from collections import deque

d = deque([0])
d.extendleft([1, 2, 3])
print(d)`,
      output: "deque([3, 2, 1, 0])",
    },
    {
      title: "A deque has no slices",
      text: "`d[0]` works, but `d[1:3]` raises `TypeError`. Use `itertools.islice`, or make a list.",
      code: `from collections import deque
from itertools import islice

d = deque([1, 2, 3, 4])
print(list(islice(d, 1, 3)))
d[1:3]`,
      output: "[2, 3]",
      error: "TypeError: sequence index must be integer, not 'slice'",
    },
  ],
  cards: [
    {
      id: "deque-why",
      front: "Why use a `deque` for a queue instead of a list?",
      back: "`popleft()` is fast at any size. A list’s `pop(0)` moves every remaining item.",
    },
    {
      id: "deque-maxlen",
      front: "What does a full `deque(maxlen=3)` do when you append?",
      back: "It drops the item at the left end. With `appendleft`, it drops the one at the right end.",
    },
    {
      id: "deque-rotate",
      front: "What does `rotate(2)` do to `deque([1, 2, 3, 4, 5])`?",
      back: "It gives `deque([4, 5, 1, 2, 3])`. The last two items move to the front.",
    },
    {
      id: "deque-extendleft",
      front: "What is `deque([0])` after `extendleft([1, 2])`?",
      back: "`deque([2, 1, 0])`. Each item goes on the left in turn, so the order reverses.",
    },
  ],
  exercises: [
    {
      id: "deque-ends",
      kind: "predict",
      title: "Follow both ends",
      card: "deque-extendleft",
      hints: ["Draw the deque after every line."],
      versions: [
        {
          code: `from collections import deque

d = deque([1, 2, 3])
d.appendleft(d.pop())
print(list(d))`,
          choices: ["[3, 1, 2]", "[1, 2, 3]", "[2, 3, 1]", "[3, 2, 1]"],
          why: "`pop` takes 3 from the right, and `appendleft` puts it in front. `rotate(1)` does the same.",
        },
        {
          code: `from collections import deque

d = deque("a")
d.extendleft("bc")
d.extend("de")
print("".join(d))`,
          choices: ["cbade", "bcade", "abcde", "cbaed"],
          why: "`extendleft` adds `b`, then `c` in front of it. `extend` keeps the order.",
        },
      ],
    },
    {
      id: "deque-window",
      kind: "predict",
      title: "What does maxlen keep?",
      card: "deque-maxlen",
      hints: ["Items leave from the end opposite to where you add."],
      versions: [
        {
          code: `from collections import deque

d = deque([1, 2, 3], maxlen=3)
d.appendleft(0)
print(list(d))`,
          choices: ["[0, 1, 2]", "[1, 2, 3]", "[0, 2, 3]", "[0, 1, 2, 3]"],
          why: "Adding on the left pushes out the item on the right.",
        },
        {
          code: `from collections import deque

print(list(deque(range(10), maxlen=2)))`,
          choices: ["[8, 9]", "[0, 1]", "[9, 8]", "ValueError"],
          why: "The deque takes the items in order and keeps the last two. This is a neat way to get the tail of any iterable.",
        },
      ],
    },
    {
      id: "deque-queue-bug",
      kind: "debug",
      title: "The queue serves the wrong end",
      card: "deque-why",
      hints: ["Which end do new items join, and which end leaves?"],
      versions: [
        {
          prompt:
            "`serve(['ann', 'bob'])` should return `['ann', 'bob']`, but the last to arrive goes first. Which line is wrong?",
          code: `from collections import deque

def serve(arrivals):
    line = deque()
    line.extend(arrivals)
    served = []
    while line:
        served.append(line.pop())
    return served`,
          line: 8,
          fix: "        served.append(line.popleft())",
          otherFixes: { 5: "    line.extendleft(arrivals)" },
          checks: [{ call: "serve(['ann', 'bob'])", want: "['ann', 'bob']" }],
          why: "People join on the right, so the first in line is on the left. `pop` would make it a stack.",
        },
        {
          prompt:
            "`tail([1, 2, 3], 2)` should return `[2, 3]`, but returns `[1, 2]`. Which line is wrong?",
          code: `from collections import deque

def tail(items, n):
    last = deque(maxlen=n)
    for item in reversed(items):
        last.append(item)
    return sorted(last)`,
          line: 5,
          fix: "    for item in items:",
          checks: [{ call: "tail([1, 2, 3], 2)", want: "[2, 3]" }],
          why: "A bounded deque keeps whatever arrives last. Reversing the input makes the first items arrive last.",
        },
      ],
    },
    {
      id: "write-moving-average",
      kind: "code",
      title: "Keep a window",
      card: "deque-maxlen",
      hints: ["Create a `deque` with `maxlen`.", "Append each item, then use the whole deque."],
      versions: [
        {
          prompt:
            "Write `moving_average(numbers, size)`. For each number, return the mean of it and up to `size - 1` numbers before it.",
          starter: `from collections import deque


def moving_average(numbers, size):
    pass


print(moving_average([2, 4, 6, 8], 2))`,
          solution: `from collections import deque


def moving_average(numbers, size):
    window = deque(maxlen=size)
    result = []
    for number in numbers:
        window.append(number)
        result.append(sum(window) / len(window))
    return result`,
          checks: [
            { call: "moving_average([2, 4, 6, 8], 2)", want: "[2, 3, 5, 7]" },
            { call: "moving_average([1, 2, 3], 1)", want: "[1, 2, 3]" },
            { call: "moving_average([], 3)", want: "[]" },
          ],
          why: "`maxlen` drops the oldest number for you, and `len(window)` is right even before the window is full.",
        },
        {
          prompt:
            "Write `recent(items, n)`. It returns the last `n` different items, oldest first. Seeing an item again makes it the newest.",
          starter: `from collections import deque


def recent(items, n):
    pass


print(recent(["a", "b", "a", "c"], 2))`,
          solution: `from collections import deque


def recent(items, n):
    window = deque(maxlen=n)
    for item in items:
        if item in window:
            window.remove(item)
        window.append(item)
    return list(window)`,
          checks: [
            { call: "recent(['a', 'b', 'a', 'c'], 2)", want: "['a', 'c']" },
            { call: "recent(['a', 'b', 'c', 'a'], 3)", want: "['b', 'c', 'a']" },
            { call: "recent([], 2)", want: "[]" },
          ],
          why: "This is the idea behind a cache that drops the least recently used item. For a large one, an `OrderedDict` finds items faster.",
        },
      ],
    },
  ],
};
