export default {
  id: "heapq",
  label: "heapq",
  group: "collections",
  title: "How do you always take the smallest?",
  intro:
    "`heapq` keeps the smallest item of a list at index 0. Adding or removing an item is fast, even with a million items.\n\nThe rest of the list isn’t sorted. Only the front is guaranteed.",
  docs: { label: "heapq", url: "https://docs.python.org/3/library/heapq.html" },
  ideas: [
    {
      title: "Push and pop",
      text: "A heap is an ordinary list that you change only through `heapq` functions.\n\n* `heapq.heapify(heap)` :: turns an existing list into a heap, in place\n* `heapq.heappush(heap, 2)` :: adds an item\n* `heap[0]` :: reads the smallest item\n* `heapq.heappop(heap)` :: takes the smallest item out",
      code: `import heapq

heap = [5, 1, 4]
heapq.heapify(heap)
heapq.heappush(heap, 2)
print(heap[0])
print([heapq.heappop(heap) for _ in range(4)])`,
      output: "1\n[1, 2, 4, 5]",
    },
    {
      title: "Priorities",
      text: "Push tuples with the priority first. When priorities are equal, Python compares the next item, so add a counter to keep the order of arrival. `count()` gives 0, 1, 2 and so on, one for each `next`.",
      code: `import heapq
from itertools import count

order = count()
tasks = []
for priority, name in [(2, "email"), (1, "fix"), (2, "call")]:
    heapq.heappush(tasks, (priority, next(order), name))
while tasks:
    print(heapq.heappop(tasks)[2])`,
      output: "fix\nemail\ncall",
    },
    {
      title: "The few largest",
      text: "* `heapq.nlargest(2, nums)` :: for a handful of items. `nsmallest` takes the other end.\n* `max(nums)`, `min(nums)` :: for just one\n* `sorted(nums)` :: for all of them",
      code: `import heapq

print(heapq.nlargest(2, [4, 9, 1, 7]))
print(heapq.nsmallest(2, ["pear", "fig", "banana"], key=len))`,
      output: "[9, 7]\n['fig', 'pear']",
    },
  ],
  trace: {
    title: "The front is always smallest",
    code: `import heapq

heap = []
heapq.heappush(heap, 3)
heapq.heappush(heap, 5)
heapq.heappush(heap, 1)
smallest = heapq.heappop(heap)`,
    steps: [
      { line: 4, note: "One item is already a heap.", state: { heap: "[3]" } },
      { line: 5, note: "5 is larger, so it stays behind.", state: { heap: "[3, 5]" } },
      {
        line: 6,
        note: "1 moves to the front. The rest isn’t in order.",
        state: { heap: "[1, 5, 3]" },
      },
      {
        line: 7,
        note: "The next smallest takes its place.",
        state: { smallest: "1", heap: "[3, 5]" },
      },
    ],
  },
  pitfalls: [
    {
      title: "A heap isn’t a sorted list",
      text: "Printing or looping over a heap shows its internal order. Pop the items, or use `sorted`.",
      code: `import heapq

heap = [5, 4, 3, 2, 1]
heapq.heapify(heap)
print(heap)
print(sorted(heap))`,
      output: "[1, 2, 3, 5, 4]\n[1, 2, 3, 4, 5]",
    },
    {
      title: "Equal priorities compare the next item",
      text: "If the next items can’t be compared, such as two dicts, `heappush` fails. A counter in the middle prevents it.",
      code: `import heapq

heap = [(1, {"name": "a"})]
heapq.heappush(heap, (1, {"name": "b"}))`,
      output: "",
      error: "TypeError: '<' not supported between instances of 'dict' and 'dict'",
    },
  ],
  cards: [
    {
      id: "heap-front",
      front: "What does a heap guarantee about its list?",
      back: "`heap[0]` is the smallest item. The rest isn’t sorted.",
    },
    {
      id: "heap-ties",
      front: "Why push `(priority, count, item)` onto a heap?",
      back: "The count breaks ties in order of arrival, so Python never has to compare the items themselves.",
    },
    {
      id: "heap-top-n",
      front: "How do you get the 3 largest of many items?",
      back: "`heapq.nlargest(3, items)`, with an optional `key`.",
    },
  ],
  exercises: [
    {
      id: "heap-pops",
      kind: "predict",
      title: "In what order do they leave?",
      card: "heap-front",
      hints: ["`heappop` always removes the smallest."],
      versions: [
        {
          code: `import heapq

h = [7, 3, 9]
heapq.heapify(h)
heapq.heappush(h, 1)
first = heapq.heappop(h)
second = heapq.heappop(h)
print(first, second)`,
          choices: ["1 3", "1 7", "7 3", "9 7"],
          why: "Each pop takes the smallest that is left.",
        },
        {
          code: `import heapq

h = [(2, "b"), (1, "z"), (1, "c")]
heapq.heapify(h)
print(heapq.heappop(h))`,
          choices: ["(1, 'c')", "(1, 'z')", "(2, 'b')", "1"],
          why: "Two tuples have priority 1, so Python compares their second items, and `c` comes before `z`.",
        },
      ],
    },
    {
      id: "heap-largest-bug",
      kind: "debug",
      title: "The wrong end of the heap",
      card: "heap-front",
      hints: ["What does `heapq` promise about the last index?"],
      versions: [
        {
          prompt: "`largest([1, 2, 9, 3])` should return 9, but returns 3. Which line is wrong?",
          code: `import heapq

def largest(numbers):
    heap = list(numbers)
    heapq.heapify(heap)
    return heap[-1]`,
          line: 6,
          fix: "    return heapq.nlargest(1, heap)[0]",
          otherFixes: { 4: "    heap = sorted(numbers)", 5: "    heap.sort()" },
          checks: [{ call: "largest([1, 2, 9, 3])", want: "9" }],
          why: "Only the front of a heap is guaranteed. The last item can be anything, so ask for the largest.",
        },
        {
          prompt:
            "`urgent([(5, 'low'), (1, 'high')])` should return `'high'`, but returns `'low'`. Which line is wrong?",
          hints: ["Which item must be in front before you call `heappop`?"],
          code: `import heapq

def urgent(tasks):
    heap = list(tasks)
    heap.sort(reverse=True)
    priority, name = heapq.heappop(heap)
    return name`,
          line: 5,
          fix: "    heapq.heapify(heap)",
          otherFixes: { 6: "    priority, name = heap.pop()" },
          checks: [{ call: "urgent([(5, 'low'), (1, 'high')])", want: "'high'" }],
          why: "`heappop` returns whatever is at index 0. It works only if the list is already a heap, with the smallest in front.",
        },
      ],
    },
    {
      id: "write-top-scores",
      kind: "code",
      title: "Take the best few",
      card: "heap-top-n",
      versions: [
        {
          hints: ["Looping over a dict gives its names. The `key` function gets one name."],
          prompt:
            "`scores` maps names to points. `top(scores, n)` should return the `n` names with the most points, highest first.",
          code: `import heapq


def top(scores, n):
    return heapq.nlargest(n, scores, key=«scores.get»)`,
          example: `print(top({"ann": 3, "bob": 7, "eve": 5}, 2))`,
          checks: [
            { call: "top({'ann': 3, 'bob': 7, 'eve': 5}, 2)", want: "['bob', 'eve']" },
            { call: "top({'ann': 3}, 5)", want: "['ann']" },
          ],
          why: "Looping over a dict gives its names, and `scores.get` looks up the points for each.",
        },
        {
          hints: [
            "What can you put between the priority and the name to remember the order of arrival?",
          ],
          prompt:
            "Each task is `(priority, name)`, and 1 is most urgent. `run_order(tasks)` should return the names in order, and tasks with equal priority in the order they came. What do you push?",
          code: `import heapq


def run_order(tasks):
    heap = []
    for position, (priority, name) in enumerate(tasks):
        heapq.heappush(heap, «(priority, position, name)»)
    return [heapq.heappop(heap)[-1] for _ in tasks]`,
          example: `print(run_order([(2, "write"), (1, "test"), (2, "ask")]))`,
          checks: [
            {
              call: "run_order([(2, 'write'), (1, 'test'), (2, 'ask')])",
              want: "['test', 'write', 'ask']",
            },
            { call: "run_order([])", want: "[]" },
          ],
          why: "Tuples compare from left to right, so the position breaks ties before Python looks at the names. For a fixed list, `sorted` with a key is simpler. A heap pays off when tasks keep arriving.",
        },
      ],
    },
  ],
};
