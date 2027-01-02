export default {
  id: "map-filter-reduce",
  label: "map, filter and reduce",
  group: "containers",
  title: "How do you apply a function to every item?",
  intro:
    "These three do the work of common loops. Each takes a function first, then the items.\n\n* `map` :: changes every item\n* `filter` :: keeps some of them\n* `reduce` :: combines them all into one value\n\nA comprehension often reads better, unless the function already has a name, as in `map(int, texts)`. Before you use `reduce`, look for a function such as `sum` or `math.prod`.",
  docs: {
    label: "Functional programming HOWTO",
    url: "https://docs.python.org/3/howto/functional.html",
  },
  ideas: [
    {
      title: "Change every item with map",
      text: "`map` doesn’t call the function until something asks for an item. `list` asks for all of them. After that the `map` is used up, so the second list is empty.",
      code: `numbers = map(int, ["3", "10", "4"])
print(type(numbers))
print(list(numbers))
print(list(numbers))`,
      output: "<class 'map'>\n[3, 10, 4]\n[]",
    },
    {
      title: "Take one item from each list",
      text: "With several lists, the function gets one item from each. `map` stops at the shortest, so the 9 is never used. To get an error instead, [[pass `strict=True` | This needs Python 3.14 or later.]].",
      code: `prices = [3, 5]
counts = [2, 1, 9]
print(list(map(lambda price, count: price * count, prices, counts)))
print(list(map(max, [1, 8], [4, 2])))`,
      output: "[6, 5]\n[4, 8]",
    },
    {
      title: "Keep some with filter",
      text: "`filter` calls the function with each item, and keeps the original items whose result counts as true.\n\n* `filter(str.isdecimal, texts)` :: keeps the texts that are all digits\n* `filter(None, texts)` :: has no function, so it drops every item that counts as false itself",
      code: `texts = ["3", "", "x", "10"]
print(list(filter(str.isdecimal, texts)))
print(list(filter(None, texts)))`,
      output: "['3', '10']\n['3', 'x', '10']",
    },
    {
      title: "Combine everything with reduce",
      text: "`reduce` keeps a running value. It starts with the first item, then calls the function with the running value and the next item. Here the running value is 2, then 6, then 24.\n\nA third argument is the value to start from. It is also the result when there are no items.",
      compare: {
        setup: `from functools import reduce`,
        sides: [
          {
            label: "As a loop",
            code: `total = 2
for n in [3, 4]:
    total = total * n`,
          },
          {
            label: "With reduce",
            code: `total = reduce(
    lambda total, n: total * n,
    [2, 3, 4],
)`,
          },
        ],
      },
      code: `from functools import reduce

def multiply(total, n):
    print(total, "times", n)
    return total * n

print(reduce(multiply, [2, 3, 4]))
print(reduce(multiply, [], 1))`,
      output: "2 times 3\n6 times 4\n24\n1",
    },
  ],
  trace: {
    title: "All three, then the short way",
    code: `from functools import reduce

nums = [1, 2, 3, 4]
evens = list(filter(lambda n: n % 2 == 0, nums))
squares = list(map(lambda n: n * n, evens))
total = reduce(lambda so_far, n: so_far + n, squares, 0)
same = sum(n * n for n in nums if n % 2 == 0)`,
    steps: [
      {
        line: 4,
        note: "`filter` keeps the even numbers. `list` is only here to show them.",
        state: { evens: "[2, 4]" },
      },
      {
        line: 5,
        note: "`map` changes each one.",
        state: { evens: "[2, 4]", squares: "[4, 16]" },
      },
      {
        line: 6,
        note: "`reduce` starts at 0, then has 4, then 20.",
        state: { squares: "[4, 16]", total: "20" },
      },
      {
        line: 7,
        note: "One expression does all three steps. This is how you would normally write it.",
        state: { total: "20", same: "20" },
      },
    ],
  },
  pitfalls: [
    {
      title: "reduce with nothing to start from",
      text: "Without a start value, an empty list raises an error. Pass one whenever the list can be empty.",
      code: `from functools import reduce

def add(total, n):
    return total + n

print(reduce(add, [], 0))
print(reduce(add, []))`,
      output: "0",
      error: "TypeError: reduce() of empty iterable with no initial value",
    },
    {
      title: "A map that nobody reads",
      text: "The function hasn’t run when `map` returns. If you want the effect and not the results, write a `for` loop.",
      code: `seen = []
result = map(seen.append, [1, 2])
print(seen)

list(result)
print(seen)`,
      output: "[]\n[1, 2]",
    },
  ],
  cards: [
    {
      id: "map-lazy",
      front: "What does `map(int, texts)` return?",
      back: "An iterator, not a list. It converts each item when something asks for it, and can be used only once.",
    },
    {
      id: "filter-keeps",
      front: "What ends up in the result of `filter(f, items)`?",
      back: "The original items for which `f(item)` counts as true, not what `f` returned.",
    },
    {
      id: "reduce-initial",
      front: "Why pass a third argument to `reduce`?",
      back: "It is the value to start from. Without it, `reduce` starts with the first item, and raises `TypeError` if there is none.",
    },
    {
      id: "reduce-or-builtin",
      front: "When do you choose `map`, `filter` or `reduce` over the alternatives?",
      back: "`map` and `filter` when the function already has a name. With a `lambda`, a comprehension is usually clearer. `reduce` only when no ready made function, such as `sum`, `max` or `math.prod`, does the job.",
    },
  ],
  exercises: [
    {
      id: "read-map-filter",
      kind: "predict",
      title: "Change or keep?",
      card: "filter-keeps",
      hints: ["`filter` returns items from the list. `map` returns what the function returns."],
      versions: [
        {
          code: "print(list(filter(lambda n: n % 3, [3, 4, 5, 6])))",
          choices: ["[4, 5]", "[1, 2]", "[3, 6]", "[False, True, True, False]"],
          why: "`n % 3` is what is left after dividing by 3. That is 0 for 3 and 6, and 0 counts as false. `filter` keeps 4 and 5 themselves, not the 1 and 2 that the function returned.",
        },
        {
          code: "print(list(map(lambda n: n > 2, [1, 2, 3])))",
          choices: ["[False, False, True]", "[3]", "[1, 2]", "[True]"],
          why: "`map` returns one result for each item, so nothing is dropped. `filter` would give `[3]`.",
        },
      ],
    },
    {
      id: "follow-reduce",
      kind: "predict",
      title: "Follow the running value",
      card: "reduce-initial",
      hints: ["Write down the running value after each item."],
      versions: [
        {
          code: `from functools import reduce

print(reduce(lambda total, n: total * 10 + n, [1, 2, 3]))`,
          choices: ["123", "60", "6", "33"],
          why: "The running value is 1, then 12, then 123.",
        },
        {
          code: `from functools import reduce

print(reduce(lambda total, n: total - n, [1, 2], 10))`,
          hints: ["What is the running value before the first item?"],
          choices: ["7", "-1", "11", "13"],
          why: "The running value starts at 10, then is 9, then 7.",
        },
      ],
    },
    {
      id: "reduce-start",
      kind: "debug",
      title: "Where does it start?",
      card: "reduce-initial",
      versions: [
        {
          hints: ["What can `reduce` return when there is no item?"],
          prompt: "`product([])` should return 1, but raises `TypeError`. Which line is wrong?",
          code: `from functools import reduce

def product(numbers):
    def multiply(total, n):
        return total * n
    return reduce(multiply, numbers)`,
          line: 6,
          fix: "    return reduce(multiply, numbers, 1)",
          checks: [
            { call: "product([])", want: "1" },
            { call: "product([2, 3, 4])", want: "24" },
          ],
          why: "With 1 to start from, an empty list gives 1. Multiplying by 1 changes nothing else.",
        },
        {
          hints: ["What is `total` the first time that `add` runs?"],
          prompt:
            '`count_letters("ab cde")` should return 5, but raises `TypeError`. Which line is wrong?',
          code: `from functools import reduce

def count_letters(text):
    words = text.split()
    def add(total, word):
        return total + len(word)
    return reduce(add, words)`,
          line: 7,
          fix: "    return reduce(add, words, 0)",
          checks: [
            { call: "count_letters('ab cde')", want: "5" },
            { call: "count_letters('')", want: "0" },
          ],
          why: "Without a start value, `total` is the first word, and a number can’t be added to a string.",
        },
      ],
    },
    {
      id: "write-map-filter",
      kind: "code",
      title: "Pass the right function",
      card: "reduce-or-builtin",
      versions: [
        {
          hints: [
            'The inner call runs first. Which function answers yes for `"10"` and no for `"x"` and `"²"`?',
            "Pass the function itself, without calling it.",
          ],
          prompt:
            '`numbers_in(["3", "", "x", "10"])` should return `[3, 10]`. Keep the texts made only of plain digits, so not `"1a"` or `"²"`, and turn them into integers.',
          code: `def numbers_in(texts):
    return list(map(«int», filter(«str.isdecimal», texts)))`,
          example: `print(numbers_in(["3", "", "x", "10"]))`,
          checks: [
            { call: "numbers_in(['3', '', 'x', '10'])", want: "[3, 10]" },
            { call: "numbers_in(['1a', '²', '7'])", want: "[7]" },
            { call: "str(numbers_in(['3']))", want: "'[3]'" },
            { call: "numbers_in([])", want: "[]" },
          ],
          why: 'Both functions already have names, so this reads well. `[int(text) for text in texts if text.isdecimal()]` does the same. `str.isdigit` also says yes to `"²"`, which `int` can’t read.',
        },
        {
          hints: [
            "`inside` is the running value. What is the next one, given a key?",
            "Where does the search start?",
          ],
          prompt:
            "`dig(data, path)` should follow the keys or list positions in `path`, one level at a time. An empty path returns `data` itself, and a missing key raises `KeyError`.",
          code: `from functools import reduce

def dig(data, path):
    return reduce(lambda inside, key: «inside[key]», path, «data»)`,
          example: `print(dig({"user": {"tags": ["a", "b"]}}, ["user", "tags", 1]))`,
          checks: [
            { call: "dig({'user': {'tags': ['a', 'b']}}, ['user', 'tags', 1])", want: "'b'" },
            { call: "dig({'a': 1}, [])", want: "{'a': 1}" },
            { call: "dig({'a': 1}, ['b'])", raises: "KeyError" },
          ],
          why: "The running value is the part you have reached. No built in function does this, so `reduce` earns its place.",
        },
      ],
    },
  ],
};
