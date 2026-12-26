export default {
  id: "records",
  label: "Records",
  group: "collections",
  title: "How do you name the parts of a record?",
  intro:
    "`point.x` is clearer than `point[0]`. A named tuple adds names to a tuple. A dataclass writes the usual methods of a small class for you.\n\nChoose a named tuple for a small value that shouldn’t change. Choose a dataclass when it needs to change, or grow methods.",
  docs: {
    label: "typing.NamedTuple",
    url: "https://docs.python.org/3/library/typing.html#typing.NamedTuple",
  },
  ideas: [
    {
      title: "typing.NamedTuple",
      text: "Write it like a class, with types. The result is still a tuple, so it unpacks, compares by value and can be a dict key.",
      code: `from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int = 0

p = Point(3)
print(p, p.x, p[1])
x, y = p
print(p == (3, 0))`,
      output: "Point(x=3, y=0) 3 0\nTrue",
    },
    {
      title: "collections.namedtuple",
      text: "The older form does the same without types. Both share helper methods whose names start with an underscore, so that they can’t clash with your fields.",
      code: `from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p._fields, p._asdict())
print(p._replace(x=10), Point._make([5, 6]))`,
      output: "('x', 'y') {'x': 3, 'y': 4}\nPoint(x=10, y=4) Point(x=5, y=6)",
    },
    {
      title: "dataclass",
      text: "A dataclass can change by default. `frozen=True` makes it read only, and also lets it be a dict key.",
      code: `from dataclasses import dataclass, field

@dataclass
class Cart:
    owner: str
    items: list[str] = field(default_factory=list)

a, b = Cart("ann"), Cart("bob")
a.items.append("pear")
print(a)
print(b)`,
      output: "Cart(owner='ann', items=['pear'])\nCart(owner='bob', items=[])",
    },
  ],
  trace: {
    title: "_replace makes a new record",
    code: `from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

p = Point(3, 4)
q = p._replace(x=10)
equal = p == q
x, y = q`,
    steps: [
      { line: 7, note: "Create a record.", state: { p: "Point(x=3, y=4)" } },
      {
        line: 8,
        note: "`p` can’t change, so you get a new one.",
        state: { p: "Point(x=3, y=4)", q: "Point(x=10, y=4)" },
      },
      { line: 9, note: "Records compare by value.", state: { equal: "False" } },
      { line: 10, note: "It still unpacks like a tuple.", state: { x: "10", y: "4" } },
    ],
  },
  pitfalls: [
    {
      title: "Assigning to a named tuple",
      text: "Fields can’t be assigned. Use `_replace`, or choose a dataclass.",
      code: `from typing import NamedTuple

class Point(NamedTuple):
    x: int

p = Point(1)
p.x = 2`,
      output: "",
      error: "AttributeError: can't set attribute",
    },
    {
      title: "Types aren’t checked",
      text: "Python stores whatever you pass. The types help your editor and tools such as mypy.",
      code: `from dataclasses import dataclass

@dataclass
class User:
    age: int

print(User("ten"))`,
      output: "User(age='ten')",
    },
  ],
  cards: [
    {
      id: "record-mutable",
      front: "Which can change by default: a dataclass or a `NamedTuple`?",
      back: "A dataclass. A `NamedTuple` can’t; `_replace` returns a changed copy.",
    },
    {
      id: "namedtuple-tuple",
      front: "Is a `NamedTuple` still a tuple?",
      back: "Yes. It has indexes, unpacks and equals a plain tuple with the same values.",
    },
    {
      id: "default-factory",
      front: "How do you give a dataclass field an empty list by default?",
      back: "`items: list = field(default_factory=list)`. Writing `= []` raises `ValueError`.",
    },
    {
      id: "namedtuple-helpers",
      front: "What do `_asdict()`, `_replace()` and `_make()` do?",
      back: "`_asdict()` returns a dict. `_replace(x=1)` returns a changed copy. `Point._make(values)` builds a record from an iterable.",
    },
  ],
  exercises: [
    {
      id: "record-behavior",
      kind: "predict",
      title: "Tuple or class?",
      card: "namedtuple-tuple",
      hints: ["A `NamedTuple` is a tuple. A dataclass isn’t."],
      versions: [
        {
          code: `from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int

print(Point(1, 2) == (1, 2), len(Point(1, 2)))`,
          choices: ["True 2", "False 2", "True 1", "TypeError"],
          why: "A `NamedTuple` is a tuple with names, so it compares and counts like one.",
        },
        {
          code: `from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

print(Point(1, 2) == Point(1, 2), Point(1, 2) == (1, 2))`,
          choices: ["True False", "True True", "False False", "False True"],
          why: "A dataclass compares its fields, but only with another object of the same class.",
        },
      ],
    },
    {
      id: "record-replace",
      kind: "predict",
      title: "Change a field",
      card: "record-mutable",
      hints: ["Can this kind of record change in place?"],
      versions: [
        {
          code: `from collections import namedtuple

Point = namedtuple("Point", "x y")
p = Point(3, 4)
p._replace(x=10)
print(p.x)`,
          choices: ["3", "10", "None", "AttributeError"],
          why: "`_replace` returns a new record, and this code throws it away. `p` can’t change.",
        },
        {
          code: `from dataclasses import dataclass

@dataclass(frozen=True)
class Point:
    x: int

p = Point(3)
p.x = 10
print(p.x)`,
          choices: ["FrozenInstanceError", "10", "3", "TypeError"],
          why: "`frozen=True` makes assignment raise an error. Use `dataclasses.replace(p, x=10)` for a changed copy.",
        },
      ],
    },
    {
      id: "record-debug",
      kind: "debug",
      title: "Fix the record",
      card: "default-factory",
      hints: ["Is each record allowed to change? Is anything shared?"],
      versions: [
        {
          prompt:
            "`move(Point(1, 2))` should return a point with x increased by 1. It raises `AttributeError`. Which line is wrong?",
          code: `from collections import namedtuple

Point = namedtuple("Point", "x y")

def move(point):
    result = point
    result.x = point.x + 1
    return result`,
          line: 7,
          fix: "    result = point._replace(x=point.x + 1)",
          checks: [{ call: "move(Point(1, 2))", want: "(2, 2)" }],
          why: "A named tuple can’t change. `_replace` returns a copy with the new value.",
        },
        {
          prompt: "This class raises `ValueError` as soon as it is defined. Which line is wrong?",
          code: `from dataclasses import dataclass, field

@dataclass
class Team:
    name: str
    members: list = []

def make(name):
    return Team(name)`,
          line: 6,
          fix: "    members: list = field(default_factory=list)",
          checks: [{ call: "make('red').members", want: "[]" }],
          why: "Every team would share one list, so dataclasses refuse it. `default_factory` makes a new list for each.",
        },
      ],
    },
    {
      id: "write-record",
      kind: "code",
      title: "Define a record",
      card: "record-mutable",
      hints: [
        "Fields are written as `name: type`.",
        "A field with a default goes after those without.",
      ],
      versions: [
        {
          prompt:
            "Define `Point` as a `typing.NamedTuple` with the integers `x` and `y`, where `y` is 0 by default. Add a method `shifted(self, dx)` that returns a new point.",
          starter: `from typing import NamedTuple


class Point(NamedTuple):
    pass


print(Point)`,
          solution: `from typing import NamedTuple


class Point(NamedTuple):
    x: int
    y: int = 0

    def shifted(self, dx):
        return self._replace(x=self.x + dx)`,
          checks: [
            { call: "Point(3, 4)", want: "(3, 4)" },
            { call: "Point(3).y", want: "0" },
            { call: "Point(3, 4).shifted(2)", want: "(5, 4)" },
            { call: "Point._fields", want: "('x', 'y')" },
          ],
          why: "A `NamedTuple` can have methods. They return new records, because the fields can’t change.",
        },
        {
          prompt:
            "Define `Account` as a dataclass with `owner: str` and `balance: int`, which is 0 by default. Add a method `deposit(self, amount)` that changes the balance and returns it.",
          starter: `from dataclasses import dataclass


@dataclass
class Account:
    pass


print(Account())`,
          solution: `from dataclasses import dataclass


@dataclass
class Account:
    owner: str
    balance: int = 0

    def deposit(self, amount):
        self.balance += amount
        return self.balance`,
          checks: [
            { call: "Account('ann').balance", want: "0" },
            { call: "Account('ann', 5).deposit(3)", want: "8" },
            { call: "Account('ann', 5) == Account('ann', 5)", want: "True" },
            { call: "repr(Account('ann'))", want: "\"Account(owner='ann', balance=0)\"" },
          ],
          why: "The decorator writes `__init__`, `__repr__` and `__eq__` from the fields. You write only what is special.",
        },
      ],
    },
  ],
};
