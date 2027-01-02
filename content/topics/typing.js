export default {
  id: "typing",
  label: "Type hints",
  group: "programs",
  title: "What do type hints do?",
  intro:
    "Hints say what a function takes and returns. Editors and checkers such as `mypy` and `pyright` read them and find mistakes before the program runs.\n\nPython itself ignores them while it runs. They are documentation that a tool can check.",
  docs: { label: "typing", url: "https://docs.python.org/3/library/typing.html" },
  ideas: [
    {
      title: "Say what goes in and out",
      text: "* `dict[str, int]` :: containers name their contents in brackets\n* `int | None` :: the value can be missing, so the caller has to check",
      code: `def find_age(ages: dict[str, int], name: str) -> int | None:
    return ages.get(name)

age = find_age({"ann": 31}, "bob")
if age is None:
    print("unknown")
else:
    print(age + 1)`,
      output: "unknown",
    },
    {
      title: "Accept much, return something exact",
      text: "`Iterable[str]` allows a list, a set, a generator and more. Ask for no more than you use, and return a concrete type such as `list[str]`.",
      code: `from collections.abc import Iterable

def clean(words: Iterable[str]) -> list[str]:
    return [word.strip().lower() for word in words]

print(clean([" Tea "]))
print(clean(line for line in ("A ", " B")))`,
      output: "['tea']\n['a', 'b']",
    },
    {
      title: "Keep the type with a generic",
      text: "`[T]` stands for any type, the same one everywhere in the signature. The checker then knows that the first of a `list[str]` is a `str`. This way to write it needs Python 3.12.",
      code: `def first[T](items: list[T], default: T) -> T:
    return items[0] if items else default

print(first(["a", "b"], "none"))
print(first([], 0))`,
      output: "a\n0",
    },
    {
      title: "Describe behavior with a Protocol",
      text: "A `Protocol` lists the methods that you need. Any class that has them fits, without inheriting from it.",
      code: `from typing import Protocol

class Sender(Protocol):
    def send(self, text: str) -> None: ...

class Email:
    def send(self, text: str) -> None:
        print("email:", text)

def notify(sender: Sender, text: str) -> None:
    sender.send(text)

notify(Email(), "hello")`,
      output: "email: hello",
    },
  ],
  trace: {
    title: "Python doesn’t check",
    code: `def double(n: int) -> int:
    return n * 2

right = double(4)
odd = double("ab")
hints = double.__annotations__`,
    steps: [
      { line: 4, note: "The call matches the hint.", state: { right: "8" } },
      {
        line: 5,
        note: "This one doesn’t, and runs anyway. A type checker would report it.",
        state: { odd: "'abab'" },
      },
      {
        line: 6,
        note: "The hints are only stored. Libraries such as Pydantic read them to check data.",
        state: { hints: "{'n': <class 'int'>, 'return': <class 'int'>}" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Hints don’t check input",
      text: "Data from a file or a request can have any type, whatever the hint says. Check it where it enters your program.",
      code: `from dataclasses import dataclass

@dataclass
class User:
    age: int

user = User(age="31")
print(repr(user.age))
print(user.age + 1)`,
      output: "'31'",
      error: 'TypeError: can only concatenate str (not "int") to str',
    },
    {
      title: "isinstance can’t look inside",
      text: "* `isinstance(value, list)` :: works\n* `isinstance(value, list[int])` :: raises `TypeError`. Check the items yourself.",
      code: `value = [1, 2]
print(isinstance(value, list))
print(all(isinstance(n, int) for n in value))
isinstance(value, list[int])`,
      output: "True\nTrue",
      error: "TypeError: isinstance() argument 2 cannot be a parameterized generic",
    },
  ],
  cards: [
    {
      id: "hints-runtime",
      front: "What does Python do with type hints when the program runs?",
      back: "It stores them and doesn’t check them. Tools such as `mypy` and `pyright` check them before the program runs.",
    },
    {
      id: "protocol-abc",
      front: "How does a `Protocol` differ from an abstract base class?",
      back: "A class fits a `Protocol` if it has the right methods. For an abstract base class, it normally has to inherit from it. A few, such as `Iterable`, also accept any class with the right method.",
    },
    {
      id: "optional-hint",
      front: "What does `str | None` ask of the reader?",
      back: "To handle `None` before using it as a string. After `if value is None: return`, a checker knows that it is a `str`.",
    },
    {
      id: "any-object",
      front: "How do `Any` and `object` differ as hints?",
      back: "`Any` turns checking off: you can do anything with the value. `object` accepts every value, but you must check its type before you use it.",
    },
  ],
  exercises: [
    {
      id: "pick-hint",
      kind: "predict",
      title: "Which hint fits?",
      card: "optional-hint",
      hints: ["What are all the values it can take or return?"],
      versions: [
        {
          prompt:
            "A function returns the user with a given email address, or nothing if there is no such user. What is the best return hint?",
          choices: ["User | None", "User", "Any", "list[User]"],
          why: "The hint tells every caller, and the checker, that there may be no user.",
        },
        {
          prompt:
            "A function only loops once over the names it is given. Callers pass lists, sets and generators. Which hint fits its parameter?",
          choices: ["Iterable[str]", "list[str]", "Sequence[str]", "str"],
          why: "Looping is all it needs. A set or a generator is neither a `list` nor a `Sequence`.",
        },
      ],
    },
    {
      id: "unchecked-none",
      kind: "debug",
      title: "The value that may be missing",
      card: "hints-runtime",
      hints: ["The hints tell you which values can arrive."],
      versions: [
        {
          prompt:
            "`greet(None)` should return `'Hello, guest'`, but raises `AttributeError`. Which line is wrong?",
          code: `def greet(name: str | None) -> str:
    shown = name.title()
    return f"Hello, {shown}"`,
          line: 2,
          fix: `    shown = name.title() if name is not None else "guest"`,
          checks: [
            { call: "greet(None)", want: "'Hello, guest'" },
            { call: "greet('ann')", want: "'Hello, Ann'" },
          ],
          why: "The hint already says that `None` can come. A type checker reports this line before anyone runs it.",
        },
        {
          prompt:
            "`total({'price': '3', 'count': 2})` should be 6, but it is `'33'`. Which line is wrong?",
          hints: ["What type does the price really have here?"],
          code: `def total(order: dict[str, int]) -> int:
    price = order["price"]
    count = order["count"]
    return price * count`,
          line: 2,
          fix: `    price = int(order["price"])`,
          otherFixes: { 4: "    return int(price) * count" },
          checks: [
            { call: "total({'price': '3', 'count': 2})", want: "6" },
            { call: "total({'price': 3, 'count': 2})", want: "6" },
          ],
          why: "The hint promised numbers, but nobody checked. Convert data where it enters the program.",
        },
      ],
    },
    {
      id: "write-typed",
      kind: "code",
      title: "Use types at the border",
      card: "protocol-abc",
      versions: [
        {
          hints: [
            "Which function asks whether a value has a type?",
            "The loop tests the name first, then the age. `kind` is the type that each should have.",
          ],
          prompt:
            "Python doesn’t check the hints. Make `parse_user(data)` raise `TypeError` unless the name is a `str` and the age is an `int`.",
          code: `from dataclasses import dataclass

@dataclass
class User:
    name: str
    age: int

def parse_user(data: dict[str, object]) -> User:
    name, age = data.get("name"), data.get("age")  # None if it is missing.
    for value, kind in [(name, str), (age, int)]:
        if «not isinstance(value, kind)»:
            raise TypeError(f"expected {kind.__name__}, got {value!r}")
    return User(name, age)`,
          example: `print(parse_user({"name": "Ann", "age": 31}))`,
          checks: [
            { call: "parse_user({'name': 'Ann', 'age': 31}) == User('Ann', 31)", want: "True" },
            { call: "parse_user({'name': 'Ann', 'age': '31'})", raises: "TypeError" },
            { call: "parse_user({'name': 7, 'age': 31})", raises: "TypeError" },
            { call: "parse_user({'name': 'Ann'})", raises: "TypeError" },
            { call: "parse_user({'name': '', 'age': 0}) == User('', 0)", want: "True" },
            { call: "parse_user({})", raises: "TypeError" },
          ],
          why: "After the check, the rest of the program can trust the types. Pydantic writes such checks for you from the hints.",
        },
        {
          hints: ["Which class from `typing` describes what an object can do, not what it is?"],
          prompt:
            "`Priced` should describe anything with a `price()` method, so that `Tea` fits without mentioning it. `total(items)` adds up the prices.",
          code: `from collections.abc import Iterable
import typing

class Tea:
    def price(self) -> int:
        return 3

@typing.runtime_checkable  # Lets isinstance work with it.
class Priced(typing.«Protocol»):
    def price(self) -> int: ...

def total(items: Iterable[Priced]) -> int:
    return sum(item.price() for item in items)`,
          example: `print(total([Tea(), Tea()]))`,
          checks: [
            { call: "total([Tea(), Tea()])", want: "6" },
            { call: "isinstance(Tea(), Priced)", want: "True" },
            { call: "isinstance('tea', Priced)", want: "False" },
          ],
          why: "`Tea` never mentions `Priced`. It fits because it has the method.",
        },
      ],
    },
  ],
};
