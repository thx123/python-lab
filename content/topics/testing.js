export default {
  id: "testing",
  label: "Testing",
  group: "programs",
  title: "How do you know that it works?",
  intro:
    "A test runs a small part of your code and checks the result with `assert`. `pytest` finds every function whose name starts with `test_`, and shows the values when one fails.\n\nCode is easy to test when it takes what it needs as arguments: the time, the data, the connection.",
  docs: {
    label: "pytest: get started",
    url: "https://docs.pytest.org/en/stable/getting-started.html",
  },
  ideas: [
    {
      title: "Check results and errors",
      text: "Test a usual case, the edges and the errors. Each test checks one behavior, and its name says which. On your computer, run them with `uv run pytest`.",
      language: "pytest",
      code: `# test_price.py
import pytest

def price(count):
    if count < 0:
        raise ValueError("count can't be negative")
    return count * 3

def test_nothing_costs_nothing():
    assert price(0) == 0

def test_negative_count_is_refused():
    with pytest.raises(ValueError, match="negative"):
        price(-1)`,
    },
    {
      title: "One test, many cases",
      text: "* `parametrize` :: runs the test once for each case, and reports each one separately\n* `@pytest.fixture` :: marks a function that prepares something for a test\n* `tmp_path` :: is a ready made fixture with an empty folder",
      language: "pytest",
      code: `# test_slug.py
import pytest

def slug(title):
    return "_".join(title.lower().split())

@pytest.mark.parametrize("title, expected", [
    ("Hello World", "hello_world"),
    ("  spaces  ", "spaces"),
    ("", ""),
])
def test_slug(title, expected):
    assert slug(title) == expected

@pytest.fixture
def saved(tmp_path):
    file = tmp_path / "title.txt"
    file.write_text("Hi There")
    return file

def test_slug_of_a_file(saved):
    assert slug(saved.read_text()) == "hi_there"`,
    },
    {
      title: "Pass in what changes",
      text: "This function would be hard to test if it asked for the time itself. With `now` as an argument, a test can choose any hour.",
      code: `def greeting(now):
    return "Good morning" if now < 12 else "Hello"

def test_greeting():
    assert greeting(now=9) == "Good morning"
    assert greeting(now=12) == "Hello"

test_greeting()
print("passed")`,
      output: "passed",
    },
    {
      title: "Stand in for a service",
      text: "A `Mock` accepts any call and records it. Use one for things that are slow, cost money or send real messages. Prefer the real thing when it is quick.\n\n* `return_value` :: what each call returns\n* `side_effect` :: a list with one result for each call, or a function that works it out\n* `call_args.args` :: the arguments of the latest call",
      code: `from unittest.mock import Mock

def welcome(user, mailer):
    if user["email"]:
        return mailer.send(user["email"], "Welcome")

mailer = Mock()
mailer.send.return_value = "sent"
print(welcome({"email": "ann"}, mailer))
mailer.send.assert_called_once_with("ann", "Welcome")

welcome({"email": ""}, mailer)
print(mailer.send.call_count)
print(mailer.send.call_args.args)`,
      output: "sent\n1\n('ann', 'Welcome')",
    },
  ],
  trace: {
    title: "A stand in that fails once",
    code: `from unittest.mock import Mock
fetch = Mock(side_effect=[TimeoutError, "ok"])
try:
    first = fetch("a")
except TimeoutError:
    first = "timed out"
second = fetch("a")
count = fetch.call_count`,
    steps: [
      {
        line: 6,
        note: "`side_effect` gives one item for each call, and raises it if it is an error.",
        state: { first: "'timed out'" },
      },
      { line: 7, note: "The second call works.", state: { second: "'ok'" } },
      {
        line: 8,
        note: "The mock remembers its calls. This is how you test code that tries again.",
        state: { count: "2" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Comparing decimal numbers exactly",
      text: "Many decimals have no exact `float`. Compare them with `math.isclose`, or `pytest.approx` in a test. Count money in cents, or use `Decimal`.",
      code: `import math

print(0.1 + 0.2 == 0.3)
print(math.isclose(0.1 + 0.2, 0.3))`,
      output: "False\nTrue",
    },
    {
      title: "A mock accepts typing mistakes",
      text: "A plain `Mock` has every method you ask for, even one that doesn’t exist. Give it a `spec`, so that it allows only what the real class has.",
      code: `from unittest.mock import Mock

class Mailer:
    def send(self, text): ...

Mock().snd("hi")
print("no error")
Mock(spec=Mailer).snd("hi")`,
      output: "no error",
      error: "AttributeError: Mock object has no attribute 'snd'. Did you mean: 'send'?",
    },
  ],
  cards: [
    {
      id: "what-to-test",
      front: "Which cases do you test for a new function?",
      back: "A usual one, the edges (empty, one item, the largest), wrong input, and every bug you fix. A bug gets its test first, and you see it fail.",
    },
    {
      id: "patch-where",
      front: "`shop.py` has `from bank import pay`. What do you patch in a test of `shop`?",
      back: "`patch('shop.pay')`. Patch the name where it is used. `shop` keeps its own reference, so patching `bank.pay` changes nothing there.",
    },
    {
      id: "fixture",
      front: "What is a pytest fixture?",
      back: "A function that prepares something for tests. A test asks for it by naming it as a parameter. With `yield`, the code after it cleans up.",
    },
    {
      id: "mock-spec",
      front: "Why pass `spec` to `Mock`?",
      back: "A plain `Mock` accepts any name, so a typing mistake or a method that was removed goes unnoticed. With `spec`, it raises `AttributeError`.",
    },
  ],
  exercises: [
    {
      id: "read-mock",
      kind: "predict",
      title: "What did the mock see?",
      card: "mock-spec",
      hints: ["A mock records every call, and returns what you told it to."],
      versions: [
        {
          code: `from unittest.mock import Mock

save = Mock(return_value=7)
result = [save(n) for n in "ab"]
print(result, save.call_count)`,
          choices: ["[7, 7] 2", "['a', 'b'] 2", "[7, 7] 1", "[7] 1"],
          why: "`return_value` is the same for each call. `side_effect` gives a different one each time.",
        },
        {
          code: `from unittest.mock import Mock

save = Mock(side_effect=lambda n: n * 2)
save(1)
save(5)
result = save(3)
print(result, save.call_args.args)`,
          choices: ["6 (3,)", "6 (1,)", "2 (3,)", "6 (1, 5, 3)"],
          why: "A function as `side_effect` computes the result. `call_args` is the latest call, and `call_args_list` has all of them.",
        },
      ],
    },
    {
      id: "hard-to-test",
      kind: "debug",
      title: "A test that fails now and then",
      card: "what-to-test",
      versions: [
        {
          hints: ["Is the sum of two floats always exact?"],
          prompt:
            "`is_paid([0.1, 0.2], 0.3)` should be `True`, but it is `False`. Which line is wrong?",
          code: `import math

def is_paid(payments, price):
    total = sum(payments)
    return total == price`,
          line: 5,
          fix: "    return math.isclose(total, price)",
          otherFixes: { 4: "    total = round(sum(payments), 2)" },
          checks: [
            { call: "is_paid([0.1, 0.2], 0.3)", want: "True" },
            { call: "is_paid([0.1], 0.3)", want: "False" },
          ],
          why: "Floats are rounded, so equal amounts can differ in the last digit. Whole cents would avoid the problem.",
        },
        {
          prompt:
            "Both calls get `random.Random(1)`, so they should pick the same names. They print `['joe', 'lee']`, then `['ann', 'eve']`. Which line is wrong?",
          hints: ["Which source of random numbers does the caller pass in? Which one is used?"],
          code: `import random

def pick(names, rng=random):
    size = min(2, len(names))
    return random.sample(names, size)`,
          example: `random.seed(0)  # So that you see the same names as described above.
names = ["ann", "bob", "eve", "joe", "kim", "lee"]
print(pick(names, random.Random(1)))
print(pick(names, random.Random(1)))`,
          line: 5,
          fix: "    return rng.sample(names, size)",
          checks: [
            {
              call: "all(pick(range(1000), random.Random(1)) == random.Random(1).sample(range(1000), 2) for _ in range(3))",
              want: "True",
            },
          ],
          why: "The function took a source of random numbers and ignored it. Using it makes the test repeatable.",
        },
      ],
    },
    {
      id: "write-test",
      kind: "code",
      title: "Finish a test that finds the bug",
      card: "what-to-test",
      versions: [
        {
          hints: ["For which numbers would a version that starts from 0 be wrong?"],
          prompt:
            "`largest` should return the largest number of a list, or `None` for an empty one. The first line catches a version that returns the last item. Fill the rest, so that the test also catches a version that starts from 0, and one that returns 0 for an empty list.",
          code: `def test_largest(largest):
    assert largest([1, 3, 2]) == 3
    assert largest(«[-5, -2]») == «-2»
    assert largest([]) is «None»`,
          example: `test_largest(lambda nums: max(nums, default=None))
print("The right one passes.")`,
          checks: [
            { call: "test_largest(lambda nums: max(nums, default=None))", want: "None" },
            {
              call: "test_largest(lambda nums: nums[-1] if nums else None)",
              raises: "AssertionError",
            },
            {
              call: "test_largest(lambda nums: max([0, *nums]) if nums else None)",
              raises: "AssertionError",
            },
            { call: "test_largest(lambda nums: max(nums, default=0))", raises: "AssertionError" },
          ],
          why: "Starting from 0 only goes wrong when every number is negative. An empty list needs a case of its own.",
        },
        {
          hints: [
            "What is the right result for `items`?",
            "What should `items` still be afterward?",
          ],
          prompt:
            "`unique` should return the items without repeats, in their first order, and leave its input alone. Fill the test, so that it catches a version that returns the items sorted, and versions that sort or empty the list you pass in.",
          code: `def test_unique(unique):
    items = ["b", "a", "b"]
    assert unique(items) == «["b", "a"]»
    assert «items == ["b", "a", "b"]»
    assert unique([]) == []`,
          example: `test_unique(lambda items: list(dict.fromkeys(items)))
print("The right one passes.")`,
          checks: [
            { call: "test_unique(lambda items: list(dict.fromkeys(items)))", want: "None" },
            { call: "test_unique(lambda items: sorted(set(items)))", raises: "AssertionError" },
            { call: "test_unique(lambda items: list(items))", raises: "AssertionError" },
            {
              call: "test_unique(lambda items: (result := list(dict.fromkeys(items)), items.clear())[0])",
              raises: "AssertionError",
            },
            {
              call: "test_unique(lambda items: (result := list(dict.fromkeys(items)), items.sort())[0])",
              raises: "AssertionError",
            },
          ],
          why: "Checking the input afterward finds functions that change it. People often forget that case.",
        },
      ],
    },
  ],
};
