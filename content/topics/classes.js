export default {
  id: "classes",
  label: "Classes",
  group: "programs",
  title: "How do data and behavior live together?",
  intro:
    "A class makes objects that hold data and have methods. `self` is the object that the method was called on.\n\nMethods with double underscores connect your class to the rest of Python:\n\n* `__repr__` :: lets `print` show it\n* `__eq__` :: lets `==` compare it\n* `__len__` :: lets `len` measure it",
  docs: {
    label: "Python tutorial: classes",
    url: "https://docs.python.org/3/tutorial/classes.html",
  },
  ideas: [
    {
      title: "Data, methods and properties",
      text: "* `__init__` :: sets up each object\n* `@property` :: lets callers read a computed value without parentheses\n* `_balance` :: starts with an underscore, which means “internal, please leave alone”",
      code: `class Account:
    def __init__(self, balance=0):
        self._balance = balance

    @property
    def balance(self):
        return self._balance

    def deposit(self, amount):
        self._balance += amount

account = Account(10)
account.deposit(5)
print(account.balance)`,
      output: "15",
    },
    {
      title: "Class methods and static methods",
      text: "* `@classmethod` :: receives the class as `cls`, which suits another way to create an object\n* `@staticmethod` :: receives neither class nor object, so it is just a function kept in the class",
      code: `class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius

    @classmethod
    def from_text(cls, text):
        return cls(float(text.removesuffix("C")))

    @staticmethod
    def to_fahrenheit(celsius):
        return celsius * 9 / 5 + 32

print(Temperature.from_text("20C").celsius)
print(Temperature.to_fahrenheit(100))`,
      output: "20.0\n212.0",
    },
    {
      title: "How an object prints",
      text: "* `__repr__` :: is for developers, and shows up in lists and errors\n* `__str__` :: is for users. `print` uses it, and falls back to `__repr__`.",
      code: `class Money:
    def __init__(self, amount):
        self.amount = amount

    def __repr__(self):
        return f"Money({self.amount})"

    def __str__(self):
        return f"\${self.amount}"

print(Money(5))
print([Money(5)])`,
      output: "$5\n[Money(5)]",
    },
    {
      title: "Extend a class",
      text: "`super()` calls the version in the parent class. Use inheritance when the new class really is a kind of the old one. Otherwise, store the other object in an attribute.",
      code: `class Animal:
    def __init__(self, name):
        self.name = name

    def speak(self):
        return f"{self.name} makes a sound"

class Dog(Animal):
    def speak(self):
        return super().speak() + ": woof"

rex = Dog("Rex")
print(rex.speak())
print(isinstance(rex, Animal))`,
      output: "Rex makes a sound: woof\nTrue",
    },
  ],
  trace: {
    title: "Class attributes and object attributes",
    code: `class Robot:
    arms = 2

a = Robot()
b = Robot()
a.arms = 4
first = (a.arms, b.arms)
Robot.arms = 6
second = (a.arms, b.arms)`,
    steps: [
      {
        line: 7,
        note: "Line 6 stored `arms` on `a` alone. `b` has none of its own, so Python looks at the class and finds 2.",
        state: { first: "(4, 2)" },
      },
      {
        line: 8,
        note: "This changes the class.",
        state: { first: "(4, 2)" },
      },
      {
        line: 9,
        note: "`a` still has its own 4. `b` reads the new value from the class.",
        state: { first: "(4, 2)", second: "(4, 6)" },
      },
    ],
  },
  pitfalls: [
    {
      title: "A list on the class is shared",
      text: "An attribute in the class body belongs to the class. Create a list for each object in `__init__`.",
      code: `class Team:
    members = []

red, blue = Team(), Team()
red.members.append("Ann")
print(blue.members)`,
      output: "['Ann']",
    },
    {
      title: "Defining equality removes the hash",
      text: "Without `__eq__`, objects are equal only to themselves. Once you define it, objects can’t go in a set until you also define `__hash__`.\n\nHere `return hash(self.name)` is enough, because equal objects need equal hashes. But don’t change the name while the object is in a set. A frozen dataclass gives you both methods.",
      code: `class Tag:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        return isinstance(other, Tag) and self.name == other.name

print(Tag("a") == Tag("a"))
{Tag("a")}`,
      output: "True",
      error: "TypeError: cannot use 'Tag' as a set element (unhashable type: 'Tag')",
    },
  ],
  cards: [
    {
      id: "class-attribute",
      front: "What is wrong with `members = []` in a class body?",
      back: "Every object shares that one list. Set `self.members = []` in `__init__`.",
    },
    {
      id: "classmethod-staticmethod",
      front: "How do `@classmethod` and `@staticmethod` differ?",
      back: "A class method receives the class as `cls`, so it can create objects. A static method receives nothing extra.",
    },
    {
      id: "repr-str",
      front: "When does Python use `__repr__`, and when `__str__`?",
      back: "`print(x)` and `str(x)` use `__str__`. The prompt, error messages and items inside a list use `__repr__`.",
    },
    {
      id: "property",
      front: "What does `@property` do?",
      back: "It runs a method when you read an attribute, so you write `account.balance` without parentheses.",
    },
  ],
  exercises: [
    {
      id: "repr-or-str",
      kind: "predict",
      title: "Which method prints it?",
      card: "repr-str",
      hints: ["Is the object printed directly, or inside a list?"],
      versions: [
        {
          code: `class A:
    def __repr__(self):
        return "repr"
    def __str__(self):
        return "str"

print(A(), [A()])`,
          choices: ["str [repr]", "str [str]", "repr [repr]", "repr [str]"],
          why: "`print` uses `__str__` for the object itself. A list shows its items with `__repr__`.",
        },
        {
          code: `class A:
    def __repr__(self):
        return "repr"

print(A(), f"{A()}")`,
          hints: ["What does Python use if there is no `__str__`?"],
          choices: ["repr repr", "str repr", "repr A()", "AttributeError"],
          why: "Without `__str__`, Python falls back to `__repr__`. It doesn’t work the other way round.",
        },
      ],
    },
    {
      id: "attribute-lookup",
      kind: "predict",
      title: "Object or class?",
      card: "class-attribute",
      hints: [
        "Assigning through the object creates an attribute on it. Changing a shared list doesn’t.",
      ],
      versions: [
        {
          code: `class C:
    n = 1

a, b = C(), C()
a.n += 1
print(a.n, b.n, C.n)`,
          choices: ["2 1 1", "2 2 2", "2 1 2", "1 1 1"],
          why: "`a.n += 1` reads 1 from the class and stores 2 on `a`. The class keeps its value.",
        },
        {
          code: `class C:
    items = []

a, b = C(), C()
a.items.append(1)
a.items = [9]
print(a.items, b.items)`,
          choices: ["[9] [1]", "[9] []", "[9] [9]", "[1, 9] [1]"],
          why: "`append` changes the shared list. The assignment then gives `a` a list of its own.",
        },
      ],
    },
    {
      id: "class-debug",
      kind: "debug",
      title: "Shared by accident",
      card: "class-attribute",
      hints: ["Where does the value live: on the class, or on the object?"],
      versions: [
        {
          prompt:
            "Only `rock` gets a song, so this should print `[]` for `jazz`. It prints `['Kashmir']`. Which line is wrong?",
          code: `class Playlist:
    songs = []

    def add(self, song):
        self.songs.append(song)`,
          example: `rock = Playlist()
jazz = Playlist()
rock.add("Kashmir")
print(jazz.songs)`,
          line: 2,
          fix: "    def __init__(self):\n        self.songs = []",
          otherFixes: { 5: "        self.songs = self.songs + [song]" },
          checks: [
            { call: "(lambda a, b: (a.add('x'), b.songs)[1])(Playlist(), Playlist())", want: "[]" },
          ],
          why: "The list belongs to the class. Creating it in `__init__` gives each playlist its own.",
        },
        {
          prompt: "`area(3)` should return 9, but raises `TypeError`. Which line is wrong?",
          hints: ["How do you read a `@property`?"],
          code: `class Square:
    def __init__(self, side):
        self.side = side

    @property
    def area(self):
        return self.side ** 2

def area(side):
    square = Square(side)
    return square.area()`,
          line: 11,
          fix: "    return square.area",
          otherFixes: { 5: "    # Without @property, area is a method." },
          checks: [{ call: "area(3)", want: "9" }],
          why: "A property is read without parentheses. Here they try to call the number 9.",
        },
      ],
    },
    {
      id: "write-class",
      kind: "code",
      title: "Finish a small class",
      card: "property",
      versions: [
        {
          hints: [
            "Which decorator lets you read a method like an attribute?",
            "A class method receives the class as `cls`, and calling a class creates an object.",
          ],
          prompt:
            "`Rectangle(2, 3).area` should be 6, without parentheses. `Rectangle.square(4)` should make a rectangle with equal sides.",
          code: `class Rectangle:
    def __init__(self, width, height):
        self.width = width
        self.height = height

    @«property»
    def area(self):
        return self.width * self.height

    @«classmethod»
    def square(cls, side):
        return «cls(side, side)»

    def __repr__(self):
        return f"Rectangle({self.width}, {self.height})"`,
          example: `print(Rectangle(2, 3).area)
print(Rectangle.square(4))`,
          checks: [
            { call: "Rectangle(2, 3).area", want: "6" },
            { call: "Rectangle.square(4).area", want: "16" },
            { call: "repr(Rectangle(2, 3))", want: "'Rectangle(2, 3)'" },
            { call: "setattr(Rectangle(2, 3), 'area', 1)", raises: "AttributeError" },
          ],
          why: "The area is computed when it is read, so it is never out of date. `cls(...)` also works for classes that extend this one.",
        },
        {
          hints: [
            "`len` calls a method with a special name, as `print` does with `__str__`.",
            "The top is the last item of the list, if there is one.",
          ],
          prompt:
            "Make `len(stack)` work. `stack.top` should be the last item, or `None` when the stack is empty.",
          code: `class Stack:
    def __init__(self):
        self._items = []

    def push(self, item):
        self._items.append(item)

    def pop(self):
        return self._items.pop()

    def «__len__»(self):
        return len(self._items)

    @property
    def top(self):
        return «self._items[-1]» if self._items else None`,
          example: `stack = Stack()
stack.push("a")
stack.push("b")
print(stack.top)`,
          checks: [
            {
              call: "(lambda s: (s.push(1), s.push(2), s.top, len(s), s.pop(), s.top)[2:])(Stack())",
              want: "(2, 2, 2, 1)",
            },
            { call: "Stack().top", want: "None" },
            { call: "len(Stack())", want: "0" },
            { call: "Stack().pop()", raises: "IndexError" },
          ],
          why: "`__len__` makes `len(stack)` work, and also makes an empty stack count as false.",
        },
      ],
    },
  ],
};
