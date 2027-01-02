export default {
  id: "match",
  label: "match and Enum",
  group: "data",
  title: "How do you act on the shape of data?",
  intro:
    "`match` compares a value with patterns, from top to bottom, and runs the first `case` that fits. A pattern can also look inside a list, a dict or an object and give names to its parts.\n\nAn `Enum` is a fixed set of named values. Use it instead of loose strings, so that a typing mistake raises an error.",
  docs: {
    label: "Python tutorial: match statements",
    url: "https://docs.python.org/3/tutorial/controlflow.html#match-statements",
  },
  ideas: [
    {
      title: "Compare with several values",
      text: '* `case "q" | "esc"` :: `|` means or\n* `case _` :: fits everything, so it goes last. Without it, a value that fits nothing is simply ignored.',
      code: `def action(key):
    match key:
        case "q" | "esc":
            return "quit"
        case "s":
            return "save"
        case _:
            return "ignore"

print(action("esc"))
print(action("s"))
print(action("x"))`,
      output: "quit\nsave\nignore",
    },
    {
      title: "Match a list and name its parts",
      text: '* `case ["go", place]` :: fits exactly two items, starting with `"go"`. It stores the second in `place`.\n* `case ["take", *things]` :: the star collects the rest in a list, which can be empty\n* `if things` :: adds a condition, so `"take"` with nothing after it doesn’t fit',
      code: `def act(command):
    match command.split():
        case ["go", place]:
            return f"walk to {place}"
        case ["take", *things] if things:
            return f"pick up {things}"
        case _:
            return "what?"

print(act("go north"))
print(act("take key lamp"))
print(act("take"))`,
      output: "walk to north\npick up ['key', 'lamp']\nwhat?",
    },
    {
      title: "Look inside objects and dicts",
      text: '* `case Circle(radius=0)` :: fits a `Circle` whose radius is 0. It creates nothing.\n* `case Circle(radius=r)` :: fits any `Circle`, and stores its radius in `r`\n* `case {"side": side}` :: needs only the keys that it names, so the color doesn’t matter\n\nNothing fits `"line"`, so the function returns `None`.',
      code: `from dataclasses import dataclass

@dataclass
class Circle:
    radius: int

def describe(shape):
    match shape:
        case Circle(radius=0):
            return "a dot"
        case Circle(radius=r):
            return f"a circle of {r}"
        case {"side": side}:
            return f"a square of {side}"

print(describe(Circle(0)))
print(describe(Circle(5)))
print(describe({"side": 2, "color": "red"}))
print(describe("line"))`,
      output: "a dot\na circle of 5\na square of 2\nNone",
    },
    {
      title: "Name the choices with Enum",
      text: 'Here `OPEN` and `PAID` are members, each with a name and a value.\n\n* `Status("paid")` :: finds the member with that value\n* `status is Status.PAID` :: works, because each member exists once',
      code: `from enum import Enum

class Status(Enum):
    OPEN = "open"
    PAID = "paid"

status = Status("paid")
print(status)
print(status.name)
print(status.value)
print(status is Status.PAID)
print(list(Status))`,
      output: "Status.PAID\nPAID\npaid\nTrue\n[<Status.OPEN: 'open'>, <Status.PAID: 'paid'>]",
    },
  ],
  trace: {
    title: "Find the case that fits",
    code: `order = ["tea", 2, "milk", "sugar"]
match order:
    case [drink]:
        count = 1
    case [drink, int(count), *extras]:
        label = f"{count} {drink}"`,
    steps: [
      {
        line: 3,
        note: "This pattern needs exactly one item, so it doesn’t fit.",
        state: { order: "['tea', 2, 'milk', 'sugar']" },
      },
      {
        line: 5,
        note: "This one fits. `int(count)` asks for an `int` and names it. The star takes the rest.",
        state: { drink: "'tea'", count: "2", extras: "['milk', 'sugar']" },
      },
      {
        line: 6,
        note: "Only the block of the first `case` that fits runs.",
        state: { drink: "'tea'", count: "2", label: "'2 tea'" },
      },
    ],
  },
  pitfalls: [
    {
      title: "A bare name fits everything",
      text: "* `case LIMIT` :: doesn’t compare. It stores the value in `LIMIT`, so it always fits.\n* `case 10`, `case Status.PAID` :: compare. Write the value itself, or a name with a dot.\n\nSo `LIMIT` is 3 inside the function. With another `case` below it, Python refuses the code with a `SyntaxError`.",
      code: `LIMIT = 10

def check(n):
    match n:
        case LIMIT:
            return f"equal to {LIMIT}"

print(check(3))`,
      output: "equal to 3",
    },
    {
      title: "A member isn’t its value",
      text: "Turn text into a member where it enters your program. An unknown value then raises an error at once. If members must equal their text, use `StrEnum`.",
      code: `from enum import Enum

class Status(Enum):
    PAID = "paid"

print(Status.PAID == "paid")
print(Status.PAID.value == "paid")
print(Status("paid") == Status.PAID)
Status("lost")`,
      output: "False\nTrue\nTrue",
      error: "ValueError: 'lost' is not a valid Status",
    },
  ],
  cards: [
    {
      id: "match-capture",
      front: "What does `case LIMIT:` do when `LIMIT` is a variable?",
      back: "It fits any value and stores it in `LIMIT`. To compare, write the value itself or a name with a dot, such as `Limits.MAX`.",
    },
    {
      id: "match-order",
      front: "Which `case` runs if several fit?",
      back: "The first one, so put the more specific pattern higher. If none fits, nothing runs and there is no error.",
    },
    {
      id: "match-shape",
      front: 'Do `case {"id": n}` and `case [n]` allow extra items?',
      back: "The dict pattern does: it checks only the keys that it names. The list pattern needs exactly one item. Write `[n, *rest]` to allow more.",
    },
    {
      id: "enum-value",
      front: 'In a plain `Enum`, `Status.PAID` has the value `"paid"`. Is it equal to `"paid"`?',
      back: 'No. Compare `Status.PAID.value`, or turn the text into a member with `Status("paid")`.',
    },
  ],
  exercises: [
    {
      id: "read-match",
      kind: "predict",
      title: "Which case fits?",
      card: "match-shape",
      hints: ["Go from top to bottom. How many items does each pattern allow?"],
      versions: [
        {
          code: `def describe(items):
    match items:
        case []:
            return "none"
        case [only]:
            return f"just {only}"
        case [first, *rest]:
            return f"{first} and {len(rest)}"

print(describe([5, 6, 7]))`,
          choices: ["5 and 2", "just 5", "5 and 3", "none"],
          why: "`[only]` needs exactly one item. In the last pattern, `first` takes 5 and the star takes the other two.",
        },
        {
          code: `match {"id": 7, "name": "ann"}:
    case {"id": str()}:
        print("text")
    case {"id": number}:
        print("number", number)
    case _:
        print("other")`,
          hints: ["`str()` in a pattern asks for a type. Do extra keys matter?"],
          choices: ["number 7", "other", "text", "number ann"],
          why: "7 isn’t a `str`, so the first pattern doesn’t fit. The second ignores the extra key.",
        },
      ],
    },
    {
      id: "enum-compare",
      kind: "predict",
      title: "Member or value?",
      card: "enum-value",
      hints: ["Is it the member, or the text inside it?"],
      versions: [
        {
          code: `from enum import Enum

class Color(Enum):
    RED = "red"

print(Color.RED == "red", Color("red") is Color.RED)`,
          choices: ["False True", "True True", "True False", "False False"],
          why: "A member of a plain `Enum` isn’t equal to its value. Looking it up by value gives that same member.",
        },
        {
          code: `from enum import Enum

class Color(Enum):
    RED = "red"

match "red":
    case Color.RED:
        print("member")
    case "red":
        print("text")
    case _:
        print("other")`,
          choices: ["text", "member", "other", "ValueError"],
          why: '`case Color.RED` compares with `==`, and the text isn’t equal to the member. It is equal to `"red"`, so the second pattern fits.',
        },
      ],
    },
    {
      id: "match-too-much",
      kind: "debug",
      title: "The case that takes too much",
      card: "match-order",
      versions: [
        {
          hints: ["Does a bare name in a `case` compare, or store?"],
          prompt:
            "`role(\"ann\")` should return `'guest'`, but returns `'admin'`. Which line is wrong?",
          code: `ADMIN = "root"

def role(name):
    match name:
        case ADMIN:
            return "admin"
    return "guest"`,
          line: 5,
          fix: '        case "root":',
          otherFixes: { 6: '            return "admin" if name == "root" else "guest"' },
          checks: [
            { call: "role('ann')", want: "'guest'" },
            { call: "role('root')", want: "'admin'" },
          ],
          why: "`case ADMIN` fits any name and stores it. A value in quotes is compared.",
        },
        {
          hints: ["How many items can the star collect? Can it be none?"],
          prompt:
            "`describe([\"tea\"])` should return `'just tea'`, but returns `'tea and more'`. Which line is wrong?",
          code: `def describe(items):
    match items:
        case [first, *rest]:
            return f"{first} and more"
        case [only]:
            return f"just {only}"
    return "nothing"`,
          line: 3,
          fix: "        case [first, _, *rest]:",
          otherFixes: {
            4: '            return f"{first} and more" if rest else f"just {first}"',
          },
          checks: [
            { call: "describe(['tea'])", want: "'just tea'" },
            { call: "describe(['tea', 'milk'])", want: "'tea and more'" },
            { call: "describe([])", want: "'nothing'" },
          ],
          why: "The star may collect nothing, so the first pattern also fits one item. Here `_` asks for a second item. Moving `[only]` to the top works too.",
        },
      ],
    },
    {
      id: "write-match",
      kind: "code",
      title: "Finish the patterns",
      card: "match-capture",
      versions: [
        {
          hints: ["Which mark collects the rest of a list?", "Which pattern fits everything?"],
          prompt:
            '`run("add 1 2 3")` should add up any number of numbers, even none. The numbers are always valid. An unknown command should return `"unknown"`.',
          code: `def run(command):
    match command.split():
        case ["double", number]:
            return int(number) * 2
        case ["add", «*numbers»]:
            return sum(map(int, numbers))
        case «_»:
            return "unknown"`,
          example: `print(run("add 1 2 3"))`,
          checks: [
            { call: "run('add 1 2 3')", want: "6" },
            { call: "run('add 12')", want: "12" },
            { call: "run('add')", want: "0" },
            { call: "run('double 4')", want: "8" },
            { call: "run('jump')", want: "'unknown'" },
            { call: "run('jump now')", want: "'unknown'" },
            { call: "run('')", want: "'unknown'" },
          ],
          why: "Without the star, the pattern fits exactly one number, and `numbers` would be a string.",
        },
        {
          hints: [
            "Which call turns text into a member, or raises an error?",
            "A bare name would fit everything.",
          ],
          prompt:
            '`action("red")` should return `"stop"`, and `action("green")` should return `"go"`. An unknown color should raise `ValueError`.',
          code: `from enum import Enum

class Light(Enum):
    RED = "red"
    GREEN = "green"

def action(text):
    match «Light(text)»:
        case «Light.RED»:
            return "stop"
    return "go"`,
          example: `print(action("red"))`,
          checks: [
            { call: "action('red')", want: "'stop'" },
            { call: "action('green')", want: "'go'" },
            { call: "action('blue')", raises: "ValueError" },
          ],
          why: "`Light(text)` refuses unknown colors, and the dot makes Python compare instead of store.",
        },
      ],
    },
  ],
};
