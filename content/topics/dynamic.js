export default {
  id: "dynamic",
  label: "Recursion and saved answers",
  group: "patterns",
  title: "How do you build an answer from smaller ones?",
  intro:
    "Many problems contain smaller copies of themselves. Recursion solves the small ones and combines them.\n\n* **dynamic programming** :: saves the answers, for when the same small problem comes up again and again. It can turn hours into milliseconds.\n* **backtracking** :: tries each option and takes it back, for when you need every combination",
  docs: {
    label: "functools.cache",
    url: "https://docs.python.org/3/library/functools.html#functools.cache",
  },
  ideas: [
    {
      title: "Save answers with cache",
      text: "Write the plain recursion first: the smallest cases, then how a larger one follows from them. `@cache` then makes sure that each is solved only once.",
      code: `from functools import cache

calls = 0

@cache
def ways(stairs):  # Climb 1 or 2 stairs at a time.
    global calls
    calls += 1
    if stairs <= 1:
        return 1
    return ways(stairs - 1) + ways(stairs - 2)

print(ways(30), "ways")
print(calls, "calls")`,
      output: "1346269 ways\n31 calls",
    },
    {
      title: "Fill a table from the bottom",
      text: "Start with the smallest answers and work up. There is no recursion limit. If each answer needs only the last few, keep only those.",
      code: `def ways(stairs):
    before, now = 1, 1
    for _ in range(stairs - 1):
        before, now = now, before + now
    return now

print(ways(4))
print(ways(30))`,
      output: "5\n1346269",
    },
    {
      title: "Take it or leave it",
      text: "For each item there are two options, and the answer is the better one. What you must know to go on is the state: here, the position and the space that is left.",
      code: `from functools import cache

def most_value(items, space):
    @cache
    def best(position, left):
        if position == len(items):
            return 0
        weight, value = items[position]
        skip = best(position + 1, left)
        if weight > left:
            return skip
        return max(skip, value + best(position + 1, left - weight))

    return best(0, space)

print(most_value([(5, 10), (4, 8), (3, 7), (2, 3)], 7))`,
      output: "15",
    },
    {
      title: "Try, go on, take back",
      text: "Backtracking builds one candidate step by step. `append` takes an option, `search` goes on from there, and `pop` takes the option back so that the next one can be tried.\n\nStop early whenever a candidate can’t work any more. Here the numbers are sorted first. So if one is too large, all later ones are too, and `break` skips nothing that could work.",
      code: `def sums(nums, target):
    nums = sorted(nums)
    found, chosen = [], []

    def search(start, left):
        if left == 0:
            found.append(chosen.copy())
        for index in range(start, len(nums)):
            if nums[index] > left:
                break  # The rest are at least as large.
            chosen.append(nums[index])
            search(index + 1, left - nums[index])
            chosen.pop()

    search(0, target)
    return found

print(sums([4, 1, 5, 3, 2], 6))`,
      output: "[[1, 2, 3], [1, 5], [2, 4]]",
    },
  ],
  trace: {
    title: "The fewest coins, one amount at a time",
    code: `coins = [1, 3, 4]
fewest = [0]
for amount in range(1, 7):
    options = [fewest[amount - c] for c in coins if c <= amount]
    fewest.append(1 + min(options))`,
    steps: [
      { line: 2, note: "Zero needs no coins.", state: { fewest: "[0]" } },
      {
        line: 5,
        note: "For 1, use a coin of 1 after the answer for 0.",
        state: { amount: "1", options: "[0]", fewest: "[0, 1]" },
      },
      {
        line: 5,
        note: "For 3, the last coin can be 1 or 3. After a 3, nothing is left to pay.",
        state: { amount: "3", options: "[2, 0]", fewest: "[0, 1, 2, 1]" },
      },
      {
        line: 5,
        note: "For 6, taking the largest coin first gives 4, 1, 1. The table finds 3 and 3.",
        state: { amount: "6", options: "[2, 1, 2]", fewest: "[0, 1, 2, 1, 1, 2, 2]" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Saving the list you still change",
      text: "Backtracking changes one list all the time. Saving it stores another name for it, and in the end it is empty. Save a copy.",
      code: `def orders(items, copy):
    found, chosen = [], []

    def search():
        if len(chosen) == len(items):
            found.append(chosen.copy() if copy else chosen)
        for item in items:
            if item not in chosen:
                chosen.append(item)
                search()
                chosen.pop()

    search()
    return found

print(orders("ab", copy=False))
print(orders("ab", copy=True))`,
      output: "[[], []]\n[['a', 'b'], ['b', 'a']]",
    },
    {
      title: "Taking the best step each time",
      text: "A greedy solution takes what looks best now. It is simple and fast, but can miss the best total. Look for a small example where it fails before you trust it.",
      code: `def greedy(coins, amount):
    used = []
    for coin in sorted(coins, reverse=True):
        while coin <= amount:
            used.append(coin)
            amount -= coin
    return used

print(greedy([1, 5, 10, 25], 30))
print(greedy([1, 3, 4], 6), "but [3, 3] is shorter")`,
      output: "[25, 5]\n[4, 1, 1] but [3, 3] is shorter",
    },
  ],
  cards: [
    {
      id: "dp-when",
      front: "When does dynamic programming help?",
      back: "When the answer is built from answers to smaller problems, and the same small ones come up many times. If they never repeat, plain recursion is enough.",
    },
    {
      id: "dp-steps",
      front: "How do you go about a dynamic programming problem?",
      back: "Name the state, which is what you need to know to go on. Write how its answer follows from smaller ones. Add the smallest cases. Then use `@cache` or a table. The cost is the number of states times the work for each.",
    },
    {
      id: "backtracking-shape",
      front: "What are the three steps inside a backtracking loop?",
      back: "Choose an option, search on from there, then undo the choice. Save a copy when a candidate is complete.",
    },
    {
      id: "recursion-limit",
      front: "What if the recursion gets thousands of calls deep?",
      back: "Python raises `RecursionError` at about 1,000. Fill a table from the bottom, or keep your own stack in a list. Python doesn’t optimize tail calls.",
    },
  ],
  exercises: [
    {
      id: "read-recursion",
      kind: "predict",
      title: "Follow the calls",
      card: "dp-when",
      hints: [
        "Write down each call with its argument, then fill in the results from the smallest.",
      ],
      versions: [
        {
          code: `from functools import cache

calls = []

@cache
def f(n):
    calls.append(n)
    return 1 if n < 2 else f(n - 1) + f(n - 2)

result = f(4)
print(result, len(calls))`,
          choices: ["5 5", "5 9", "8 5", "3 4"],
          why: "The function runs once for each of 4, 3, 2, 1 and 0. Without the cache it would run 9 times.",
        },
        {
          code: `def f(text):
    if not text:
        return ""
    return f(text[1:]) + text[0]

print(f("abc"))`,
          choices: ["cba", "abc", "bca", "cab"],
          why: "The first letter goes behind the result for the rest, so the text is turned around.",
        },
      ],
    },
    {
      id: "recursion-bugs",
      kind: "debug",
      title: "Almost every combination",
      card: "backtracking-shape",
      hints: ["Compare the state before and after each option."],
      versions: [
        {
          prompt:
            "`subsets([1, 2])` should be `[[], [1], [1, 2], [2]]`, but it is `[[], [], [], []]`. Which line is wrong?",
          code: `def subsets(items):
    found, chosen = [], []

    def search(start):
        found.append(chosen)
        for index in range(start, len(items)):
            chosen.append(items[index])
            search(index + 1)
            chosen.pop()

    search(0)
    return found`,
          line: 5,
          fix: "        found.append(chosen.copy())",
          checks: [
            { call: "subsets([1, 2])", want: "[[], [1], [1, 2], [2]]" },
            { call: "subsets([])", want: "[[]]" },
          ],
          why: "There was only one list, and each choice was undone in the end. A copy keeps the candidate as it was.",
        },
        {
          prompt: "`fewest([1, 3, 4], 6)` should be 2 coins, but it is 3. Which line is wrong?",
          hints: ["Does taking the largest coin always lead to the fewest coins?"],
          code: `from functools import cache

def fewest(coins, amount):
    @cache
    def solve(left):
        if left == 0:
            return 0
        options = [c for c in coins if c <= left]
        return 1 + solve(left - max(options))

    return solve(amount)`,
          line: 9,
          fix: "        return 1 + min(solve(left - c) for c in options)",
          checks: [
            { call: "fewest([1, 3, 4], 6)", want: "2" },
            { call: "fewest([1, 5, 10], 30)", want: "3" },
          ],
          why: "Taking the largest coin is greedy: 4, 1, 1. Trying every last coin finds 3 and 3.",
        },
      ],
    },
    {
      id: "write-dynamic",
      kind: "code",
      title: "Build it from smaller answers",
      card: "dp-steps",
      versions: [
        {
          hints: [
            "You can leave the new value out, or take it.",
            "If you take it, you can’t use the number just before it.",
          ],
          prompt:
            "Pick numbers with the largest sum, but never two neighbors. `now` is the best sum so far, and `before` is the best sum one number earlier. What is the new `now`?",
          code: `def most_apart(values):
    before, now = 0, 0
    for value in values:
        before, now = now, «max(now, before + value)»
    return now`,
          example: `print(most_apart([2, 7, 9, 3, 1]))`,
          checks: [
            { call: "most_apart([2, 7, 9, 3, 1])", want: "12" },
            { call: "most_apart([2, 1, 1, 2])", want: "4" },
            { call: "most_apart([])", want: "0" },
            { call: "most_apart([1] * 5000)", want: "2500" },
          ],
          why: "Either leave the new value and keep `now`, or take it and add the best up to two places before. The last check is too deep for simple recursion.",
        },
        {
          hints: [
            "If a word ends here, what must be true of the part before it?",
            "Which entry is about the whole text?",
          ],
          prompt:
            '`can_split("teacake", ["tea", "cake"])` should return `True`, because the text can be cut into words from the list. `reachable[n]` says whether the first `n` letters can be cut.',
          code: `def can_split(text, words):
    reachable = [True] + [False] * len(text)
    for end in range(1, len(text) + 1):
        for word in words:
            start = end - len(word)
            if start >= 0 and text[start:end] == word and «reachable[start]»:
                reachable[end] = True
    return «reachable[-1]»`,
          example: `print(can_split("teacake", ["tea", "cake"]))`,
          checks: [
            { call: "can_split('teacake', ['tea', 'cake'])", want: "True" },
            { call: "can_split('teateacup', ['tea', 'cup'])", want: "True" },
            { call: "can_split('cats', ['cat', 'at'])", want: "False" },
            { call: "can_split('greencake', ['tea', 'cake'])", want: "False" },
            { call: "can_split('', ['tea'])", want: "True" },
            { call: "can_split('a' * 60 + 'b', ['a', 'aa', 'aaa'])", want: "False" },
          ],
          why: "`reachable[end]` says whether the first `end` letters can be cut. Without saving that, the last check would take longer than anyone can wait.",
        },
      ],
    },
  ],
};
