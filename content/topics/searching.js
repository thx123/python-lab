export default {
  id: "searching",
  label: "Two pointers and binary search",
  group: "patterns",
  title: "How do you avoid checking everything?",
  intro:
    "Big O says how the work grows with n, the number of items.\n\n* **O(log n)** :: skips half of what is left at each step\n* **O(n)** :: goes over the items once\n* **O(n²)** :: checks every pair, so 10 times more items mean 100 times more work\n\nThese patterns move you up in this list. Before you write code, ask what you already know. Is the input sorted? Can a set or a dict remember what you saw?",
  docs: { label: "bisect", url: "https://docs.python.org/3/library/bisect.html" },
  ideas: [
    {
      title: "Remember what you saw",
      text: "To find two numbers with a given sum, ask for each one whether its partner came earlier. A dict answers at once, so a single pass is enough: O(n) instead of O(n²).",
      code: `def two_sum(nums, target):
    seen = {}
    for index, number in enumerate(nums):
        if target - number in seen:
            return seen[target - number], index
        seen[number] = index

print(two_sum([5, 2, 8, 4], 9))`,
      output: "(0, 3)",
    },
    {
      title: "Two pointers from both ends",
      text: "In sorted data, each step rules out one item for good.\n\n* `left += 1` :: the sum is too small, so it needs a larger left number\n* `right -= 1` :: the sum is too large, so it needs a smaller right number",
      code: `def pair_with_sum(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return nums[left], nums[right]
        if total < target:
            left += 1
        else:
            right -= 1

print(pair_with_sum([1, 3, 4, 8, 11], 12))`,
      output: "(1, 11)",
    },
    {
      title: "A sliding window",
      text: "For the best run of neighbors, move the right end forward, and the left end only when the window breaks the rule. Neither end moves back, so the whole pass is O(n). Here the rule is that no letter repeats.",
      code: `def longest_unique(text):
    window, left, best = set(), 0, 0
    for right, letter in enumerate(text):
        while letter in window:
            window.remove(text[left])
            left += 1
        window.add(letter)
        best = max(best, right - left + 1)
    return best

print(longest_unique("abcabcbb"))
print(longest_unique("abba"))`,
      output: "3\n2",
    },
    {
      title: "Binary search with bisect",
      text: "* `bisect_left(nums, 3)` :: finds where 3 belongs in a sorted list, before any equal items\n* `bisect_right(nums, 3)` :: finds the place after them\n\nBoth take O(log n): about 20 steps for a million items. With `key`, they can also search for the first item that passes a test.",
      code: `from bisect import bisect_left, bisect_right

nums = [1, 3, 3, 3, 7]
start = bisect_left(nums, 3)
end = bisect_right(nums, 3)
print(start, end)
print(end - start, "threes")

# The smallest n whose square is at least 50.
print(bisect_left(range(100), 50, key=lambda n: n * n))`,
      output: "1 4\n3 threes\n8",
    },
  ],
  trace: {
    title: "Binary search for 7",
    code: `nums = [1, 3, 5, 7, 9]
low, high = 0, len(nums)
while low < high:
    mid = (low + high) // 2
    if nums[mid] < 7:
        low = mid + 1
    else:
        high = mid`,
    steps: [
      {
        line: 2,
        note: "The items still to check are `nums[low:high]`, which is all of them. The answer is an index from 0 to 5, where 5 would mean after the last item.",
        state: { low: "0", high: "5" },
      },
      {
        line: 6,
        note: "The middle item, 5, is too small. The answer lies after it.",
        state: { low: "3", high: "5", mid: "2" },
      },
      {
        line: 8,
        note: "9 is large enough, so the answer is here or earlier.",
        state: { low: "3", high: "4", mid: "4" },
      },
      {
        line: 8,
        note: "7 is large enough too. `low` and `high` meet at the answer.",
        state: { low: "3", high: "3", mid: "3" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Hidden loops",
      text: "`in` on a list, slices, `list.index` and `insert(0, x)` each go through the list. Inside a loop, they make it O(n²). Use a set, indexes or a `deque`.",
      code: `def shared_slow(a, b):
    return [item for item in a if item in b]

def shared_fast(a, b):
    wanted = set(b)
    return [item for item in a if item in wanted]

print(shared_slow([1, 2, 3], [3, 1]))
print(shared_fast([1, 2, 3], [3, 1]))`,
      output: "[1, 3]\n[1, 3]",
    },
    {
      title: "bisect gives a place, not a match",
      text: "The value may not be there, and the place can be the end of the list. Check both before you use the index.",
      code: `from bisect import bisect_left

def contains(nums, value):
    place = bisect_left(nums, value)
    return place < len(nums) and nums[place] == value

nums = [2, 4, 6]
print(bisect_left(nums, 5))
print(bisect_left(nums, 9))
print(contains(nums, 5))
print(contains(nums, 9))
print(contains(nums, 4))`,
      output: "2\n3\nFalse\nFalse\nTrue",
    },
  ],
  cards: [
    {
      id: "pattern-clues",
      front:
        "Which clue suggests which pattern: hash map, two pointers, sliding window, binary search?",
      back: "Have I seen its partner: a dict or set. Pairs in sorted data: two pointers. The best run of neighbors: a window. Sorted data, or a yes that never turns back to no: binary search.",
    },
    {
      id: "big-o-common",
      front: "What do these cost: `x in list`, `x in set`, `sorted`, `heappush`, `bisect`?",
      back: "O(n), O(1) on average, O(n log n), O(log n), O(log n). `insort` is O(n), because it has to move items.",
    },
    {
      id: "half-open-search",
      front: "How do you write a binary search that always ends?",
      back: "The items still to check are `nums[low:high]`, and the answer can also be `high` itself. While `low < high`, set `low = mid + 1` or `high = mid`. Each step makes the range smaller.",
    },
    {
      id: "window-cost",
      front: "A sliding window has a `while` inside a `for`. Why is it still O(n)?",
      back: "The left end only moves forward, so over the whole run it moves at most n times. Both ends together take at most 2n steps.",
    },
  ],
  exercises: [
    {
      id: "read-bisect",
      kind: "predict",
      title: "Where does it belong?",
      card: "big-o-common",
      hints: ["`bisect_left` goes before equal items, and `bisect_right` after them."],
      versions: [
        {
          code: `from bisect import bisect_left, bisect_right

nums = [10, 20, 20, 30]
before = bisect_left(nums, 20)
after = bisect_right(nums, 20)
new = bisect_left(nums, 25)
print(before, after, new)`,
          choices: ["1 3 3", "1 2 3", "2 3 3", "1 3 4"],
          why: "The first 20 is at 1, and the place after the last one is 3. 25 would also go at 3, before the 30.",
        },
        {
          code: `from bisect import bisect_right

limits = [60, 70, 80]
grades = "DCBA"
result = ""
for score in [59, 70, 95]:
    result += grades[bisect_right(limits, score)]
print(result)`,
          choices: ["DBA", "DCA", "CBA", "DBB"],
          why: "59 comes before every limit, so it gets the first grade. 70 goes after the 70, because `bisect_right` goes after equal items.",
        },
      ],
    },
    {
      id: "search-bounds",
      kind: "debug",
      title: "Off by one",
      card: "half-open-search",
      hints: ["Try it by hand with a list of one or two items."],
      versions: [
        {
          prompt:
            "`find([1, 3, 5], 5)` should return 2, but it returns `None`. Which line is wrong?",
          code: `def find(nums, value):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] == value:
            return mid
        if nums[mid] < value:
            low = mid + 1
        else:
            high = mid - 1`,
          line: 3,
          fix: "    while low <= high:",
          checks: [
            { call: "find([1, 3, 5], 5)", want: "2" },
            { call: "find([1, 3, 5], 1)", want: "0" },
            { call: "find([1, 3, 5], 4)", want: "None" },
            { call: "find([], 4)", want: "None" },
          ],
          why: "Here `high` is part of the range, so when `low` and `high` meet, one item is still unchecked. If `high` isn’t part of the range, `<` is right.",
        },
        {
          prompt:
            "`shortest([2, 3, 1, 2, 4, 3], 7)` is the length of the shortest run with a sum of at least 7. It should be 2, but it is 4. Which line is wrong?",
          hints: ["After one large number arrives, how many can leave on the left?"],
          code: `def shortest(nums, target):
    left = total = 0
    best = len(nums) + 1
    for right, number in enumerate(nums):
        total += number
        if total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return best if best <= len(nums) else 0`,
          line: 6,
          fix: "        while total >= target:",
          checks: [
            { call: "shortest([2, 3, 1, 2, 4, 3], 7)", want: "2" },
            { call: "shortest([1, 1], 5)", want: "0" },
            { call: "shortest([1, 1, 1, 9], 9)", want: "1" },
          ],
          why: "One new number can make room for several to leave. `if` lets only one go, so the window stays too long.",
        },
      ],
    },
    {
      id: "write-window",
      kind: "code",
      title: "One pass is enough",
      card: "pattern-clues",
      versions: [
        {
          hints: [
            "What must you remember from the days so far?",
            "If you sell today, when was the best day to buy?",
          ],
          prompt:
            "You buy on one day and sell on a later one. `best_profit(prices)` should return the largest profit, or 0 if there is none, in a single pass.",
          code: `def best_profit(prices):
    lowest, best = float("inf"), 0
    for price in prices:
        lowest = «min(lowest, price)»
        best = max(best, «price - lowest»)
    return best`,
          example: `print(best_profit([7, 1, 5, 3, 6, 4]))`,
          checks: [
            { call: "best_profit([7, 1, 5, 3, 6, 4])", want: "5" },
            { call: "best_profit([5, 4, 3])", want: "0" },
            { call: "best_profit([])", want: "0" },
            { call: "best_profit(range(100_000))", want: "99_999" },
          ],
          why: "For each day, the best time to buy was the lowest price so far. That one number is all you need to remember.",
        },
        {
          hints: [
            "In which order must you go through the ranges, so that only the last one can overlap?",
            "The new range can end inside the last one, or after it.",
          ],
          prompt:
            "`merge([(8, 9), (1, 3), (2, 6)])` should join the ranges that overlap or touch, and return `[(1, 6), (8, 9)]`.",
          code: `def merge(ranges):
    merged = []
    for start, end in «sorted(ranges)»:
        if merged and start <= merged[-1][1]:
            last_start, last_end = merged[-1]
            merged[-1] = (last_start, «max(last_end, end)»)
        else:
            merged.append((start, end))
    return merged`,
          example: `print(merge([(8, 9), (1, 3), (2, 6)]))`,
          checks: [
            { call: "merge([(8, 9), (1, 3), (2, 6)])", want: "[(1, 6), (8, 9)]" },
            { call: "merge([(1, 9), (2, 3)])", want: "[(1, 9)]" },
            { call: "merge([(1, 2), (2, 3)])", want: "[(1, 3)]" },
            { call: "merge([])", want: "[]" },
          ],
          why: "After sorting by start, a range can only overlap the last one. `max` handles a range that lies inside another.",
        },
      ],
    },
  ],
};
