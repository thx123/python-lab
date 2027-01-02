export default {
  id: "records",
  label: "Records",
  group: "collections",
  title: "How do you name the parts of a record?",
  intro:
    "`point.x` is clearer than `point[0]`. Two ways to get there:\n\n* **named tuple** :: adds names to a tuple. Choose it for a small value that shouldn’t change.\n* **dataclass** :: writes the usual methods of a small class for you. Choose it when the value needs to change, or grow methods.",
  docs: {
    label: "typing.NamedTuple",
    url: "https://docs.python.org/3/library/typing.html#typing.NamedTuple",
  },
  ideas: [
    {
      title: "typing.NamedTuple",
      text: "Write it like a class, with types. The result is still a tuple, so it unpacks and compares by value. It can be a dict key if all its values can.\n\nIt can also have methods. In a method, `self` is the record that you call it on, so `self.x` is its `x`.",
      code: `from typing import NamedTuple

class Point(NamedTuple):
    x: int
    y: int = 0

    def shifted(self, dx):
        return Point(self.x + dx, self.y)

p = Point(3)
print(p)
print(p.x, p[0])
x, y = p
print(y)
print(p == (3, 0))
print(p.shifted(2))`,
      output: "Point(x=3, y=0)\n3 3\n0\nTrue\nPoint(x=5, y=0)",
    },
    {
      title: "collections.namedtuple",
      text: "The older form does the same without types. Both have these helpers:\n\n* `p._fields` :: the names of the fields\n* `p._asdict()` :: returns a dict\n* `p._replace(x=10)` :: returns a changed copy\n* `Point._make([5, 6])` :: builds a record from an iterable\n\nTheir names start with [[an underscore | So they can’t clash with the names of your fields.]].",
      code: `from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p._fields)
print(p._asdict())
print(p._replace(x=10))
print(Point._make([5, 6]))`,
      output: "('x', 'y')\n{'x': 3, 'y': 4}\nPoint(x=10, y=4)\nPoint(x=5, y=6)",
    },
    {
      title: "dataclass",
      text: 'A dataclass can change by default. `field(default_factory=list)` gives each record a new list.\n\n`frozen=True` stops you from assigning to its fields, and lets it be a dict key if its values can be. A list inside a frozen record [[can still change | `frozen=True` stops `cart.items = []`, but not `cart.items.append("pear")`.]].',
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

p = Point(1, 2)
print(p == (1, 2), len(p))`,
          choices: ["True 2", "False 2", "True 1", "TypeError"],
          why: "A `NamedTuple` is a tuple with names, so it compares and counts like one.",
        },
        {
          code: `from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int

p = Point(1, 2)
print(p == Point(1, 2), p == (1, 2))`,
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
          prompt:
            "A new team should start with an empty list, but Python raises `ValueError` as soon as it reads the class. Which line is wrong?",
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
      versions: [
        {
          hints: [
            "A field with a default is written `name: type = value`.",
            "The point can’t change, so make a new one from it.",
          ],
          prompt:
            "`y` should be an `int` that is 0 by default. `shifted(dx)` should return a new point whose `x` is larger by `dx`.",
          code: `from typing import NamedTuple


class Point(NamedTuple):
    x: int
    y: «int = 0»

    def shifted(self, dx):
        return «self._replace(x=self.x + dx)»`,
          example: `print(Point(3).shifted(2))`,
          checks: [
            { call: "Point(3, 4)", want: "(3, 4)" },
            { call: "Point(3).y", want: "0" },
            { call: "Point(3, 4).shifted(2)", want: "(5, 4)" },
            { call: "Point.__annotations__['y'] is int", want: "True" },
            { call: "isinstance(Point(3).shifted(1), Point)", want: "True" },
          ],
          why: "A `NamedTuple` can have methods. They return new records, because the fields can’t change.",
        },
        {
          hints: ["Can a dataclass change its own fields, or does it need a copy?"],
          prompt:
            "`Account` is a dataclass, not a named tuple. `deposit(amount)` should add to the balance of this account and return the new balance.",
          code: `from dataclasses import dataclass


@dataclass
class Account:
    owner: str
    balance: int = 0

    def deposit(self, amount):
        «self.balance += amount»
        return self.balance`,
          example: `print(Account("ann", 5).deposit(3))`,
          checks: [
            { call: "Account('ann').balance", want: "0" },
            { call: "Account('ann').deposit(8)", want: "8" },
            { call: "(lambda a: (a.deposit(3), a.balance))(Account('ann', 5))", want: "(8, 8)" },
            { call: "Account('ann', 5) == Account('ann', 5)", want: "True" },
            { call: "repr(Account('ann'))", want: "\"Account(owner='ann', balance=0)\"" },
          ],
          why: "The decorator writes `__init__`, `__repr__` and `__eq__` from the fields. You write only what is special.",
        },
      ],
    },
  ],
};
