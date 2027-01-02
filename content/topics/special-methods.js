export default {
  id: "special-methods",
  label: "Special methods",
  group: "programs",
  title: "How do your objects work with the rest of Python?",
  intro:
    "Python calls methods with double underscores for you:\n\n* `for song in mix` :: calls `__iter__`\n* `with step` :: calls `__enter__` and `__exit__`\n* `a < b`, `sorted(items)` :: call `__lt__`\n* `double(4)` :: calls `double.__call__(4)`, so an object can act like a function\n\nAn abstract base class requires its subclasses to have certain methods.",
  docs: {
    label: "Special method names",
    url: "https://docs.python.org/3/reference/datamodel.html#special-method-names",
  },
  ideas: [
    {
      title: "Let for loop over your object",
      text: "An object that you can loop over is an iterable. Here `__iter__` returns a new iterator each time, so every loop starts at the beginning. With `yield` inside, each call to `__iter__` makes a new generator, which does the same.",
      code: `class Playlist:
    def __init__(self, songs):
        self.songs = songs

    def __iter__(self):
        return iter(self.songs)

mix = Playlist(["Kashmir", "Hurt"])
for song in mix:
    print(song)
print(list(mix))`,
      output: "Kashmir\nHurt\n['Kashmir', 'Hurt']",
    },
    {
      title: "Write an iterator by hand",
      text: "* `__next__` :: returns the next item, or raises `StopIteration` at the end\n* `__iter__` :: returns the object itself, so it remembers its place and can be used only once\n\nA generator writes all this for you.",
      code: `class Countdown:
    def __init__(self, start):
        self.left = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.left <= 0:
            raise StopIteration
        self.left -= 1
        return self.left + 1

numbers = Countdown(3)
print(next(numbers))
print(list(numbers))`,
      output: "3\n[2, 1]",
    },
    {
      title: "Set up and clean up with a class",
      text: "* `__enter__` :: runs first, and `as` names whatever it returns\n* `__exit__` :: always runs once `__enter__` has worked. It receives the error’s class, the error and its traceback, or `None` three times.\n\nHere `__exit__` returns nothing, so the error continues. For a simple case, `@contextmanager` is shorter.",
      code: `class Step:
    def __init__(self, name):
        self.name = name

    def __enter__(self):
        print("start", self.name)
        return self

    def __exit__(self, kind, error, trace):
        print("end", self.name, kind)

with Step("save") as step:
    print("working on", step.name)

with Step("load"):
    int("x")`,
      output:
        "start save\nworking on save\nend save None\nstart load\nend load <class 'ValueError'>",
      error: "ValueError: invalid literal for int() with base 10: 'x'",
    },
    {
      title: "Say what a subclass must have",
      text: "An abstract base class can share code, and leaves some methods for its subclasses to write. Python refuses to create an object while one is missing.",
      code: `from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): ...  # No code here.

    def describe(self):
        return f"area {self.area()}"

class Square(Shape):
    def __init__(self, side):
        self.side = side

    def area(self):
        return self.side ** 2

print(Square(3).describe())
Shape()`,
      output: "area 9",
      error:
        "TypeError: Can't instantiate abstract class Shape without an implementation for abstract method 'area'",
    },
  ],
  trace: {
    title: "Iterable or iterator?",
    code: `songs = ["a", "b"]
walk = iter(songs)
first = next(walk)
again = next(iter(songs))
same = iter(walk) is walk
rest = list(walk)`,
    steps: [
      {
        line: 3,
        note: "`iter` calls `__iter__`, and `next` calls `__next__`. A `for` loop does both.",
        state: { first: "'a'" },
      },
      {
        line: 4,
        note: "A list isn’t an iterator. It gives a new one each time, which starts at the beginning.",
        state: { first: "'a'", again: "'a'" },
      },
      {
        line: 5,
        note: "An iterator returns itself, so it can’t start again.",
        state: { again: "'a'", same: "True" },
      },
      {
        line: 6,
        note: "`walk` continues where it was.",
        state: { same: "True", rest: "['b']" },
      },
    ],
  },
  pitfalls: [
    {
      title: "Returning true from __exit__",
      text: "A true result tells Python that the error is dealt with, so it disappears. Return nothing, unless hiding errors is the point.",
      code: `class Quiet:
    def __enter__(self):
        return self

    def __exit__(self, kind, error, trace):
        return True

with Quiet():
    int("x")
print("nobody noticed")`,
      output: "nobody noticed",
    },
  ],
  cards: [
    {
      id: "iterable-iterator",
      front: "How do an iterable and an iterator differ?",
      back: "You can loop over both. A list is an iterable that gives a new iterator each time. An iterator has `__next__`, returns itself from `__iter__`, and can be used only once.",
    },
    {
      id: "exit-method",
      front: "What does `__exit__` receive, and what does its result mean?",
      back: "The error’s class, the error and its traceback, or `None` three times. A true result hides the error.",
    },
    {
      id: "abstract-class",
      front: "What does `@abstractmethod` do in a class that inherits from `ABC`?",
      back: "Python refuses to create an object of that class, or of a subclass, while the method is still missing.",
    },
    {
      id: "special-names",
      front: "Which methods do `x < y`, `x()`, `for i in x` and `with x` call?",
      back: "`__lt__`, `__call__`, `__iter__`, and `__enter__` with `__exit__`.",
    },
  ],
  exercises: [
    {
      id: "loop-twice",
      kind: "predict",
      title: "Does it start again?",
      card: "iterable-iterator",
      hints: ["Does `__iter__` return something new, or the object itself?"],
      versions: [
        {
          code: `class Evens:
    def __init__(self, limit):
        self.limit = limit

    def __iter__(self):
        yield from range(0, self.limit, 2)

evens = Evens(5)
print(sum(evens), sum(evens))`,
          choices: ["6 6", "6 0", "6 None", "TypeError"],
          why: "Each `sum` calls `__iter__`, which starts a new generator over 0, 2 and 4.",
        },
        {
          code: `class Countdown:
    def __init__(self, start):
        self.left = start

    def __iter__(self):
        return self

    def __next__(self):
        if self.left <= 0:
            raise StopIteration
        self.left -= 1
        return self.left + 1

numbers = Countdown(3)
print(next(numbers), list(numbers), list(numbers))`,
          choices: [
            "3 [2, 1] []",
            "3 [2, 1] [2, 1]",
            "3 [3, 2, 1] [3, 2, 1]",
            "3 [2, 1] [3, 2, 1]",
          ],
          why: "`__iter__` returns the object itself, so all three calls continue from the same place.",
        },
      ],
    },
    {
      id: "exit-order",
      kind: "predict",
      title: "In and out",
      card: "exit-method",
      versions: [
        {
          hints: ["Which runs first: `__exit__`, or the `except` around the block?"],
          code: `class Step:
    def __enter__(self):
        print("in", end=" ")

    def __exit__(self, kind, error, trace):
        print("out", kind is None, end=" ")

try:
    with Step():
        int("x")
except ValueError:
    print("caught")`,
          choices: [
            "in out False caught",
            "in out True caught",
            "in caught out False",
            "in caught",
          ],
          why: "`__exit__` runs before the error leaves the `with`, and receives its class, so `kind` isn’t `None`.",
        },
        {
          hints: ["What does `as` name?"],
          code: `class Box:
    def __enter__(self):
        return [1, 2]

    def __exit__(self, *details):
        print("closed")

with Box() as box:
    print(type(box).__name__, end=" ")`,
          choices: ["list closed", "Box closed", "NoneType closed", "closed list"],
          why: "`box` is what `__enter__` returned, not the `Box`.",
        },
      ],
    },
    {
      id: "broken-iter",
      kind: "debug",
      title: "A loop that breaks",
      card: "iterable-iterator",
      versions: [
        {
          hints: ["Does a list have `__next__`?"],
          prompt:
            "`list(Playlist(['a', 'b']))` should be `['a', 'b']`, but raises `TypeError`. Every loop over the playlist should start at the beginning. Which line is wrong?",
          code: `class Playlist:
    def __init__(self, songs):
        self.songs = songs

    def __iter__(self):
        return self.songs`,
          line: 6,
          fix: "        return iter(self.songs)",
          checks: [
            { call: "list(Playlist(['a', 'b']))", want: "['a', 'b']" },
            { call: "(lambda p: [list(p), list(p)])(Playlist(['a']))", want: "[['a'], ['a']]" },
          ],
          why: "`__iter__` must return an iterator. A list is only an iterable, and `iter` makes an iterator from it. Storing an iterator on line 3 would work for one loop only.",
        },
        {
          hints: ["What does `map` return, and how often can you use it?"],
          prompt:
            "Both lines should print `['Ann']`, but the second prints `[]`. Which line is wrong?",
          code: `class Team:
    def __init__(self, names):
        self.names = map(str.title, names)

    def __iter__(self):
        return iter(self.names)`,
          example: `team = Team(["ann"])
print(list(team))
print(list(team))`,
          line: 3,
          fix: "        self.names = list(map(str.title, names))",
          checks: [
            { call: "(lambda t: [list(t), list(t)])(Team(['ann']))", want: "[['Ann'], ['Ann']]" },
          ],
          why: "The first loop uses up the `map`. A list can give a new iterator each time.",
        },
      ],
    },
    {
      id: "write-special",
      kind: "code",
      title: "Fit into Python",
      card: "special-names",
      versions: [
        {
          hints: [
            "`sorted` asks whether one item is less than another.",
            "Lists compare item by item. Which attribute holds numbers?",
          ],
          prompt:
            "Make `sorted` put versions in the right order, so that `1.9` comes before `1.10`.",
          code: `class Version:
    def __init__(self, text):
        self.text = text
        self.parts = [int(part) for part in text.split(".")]

    def «__lt__»(self, other):
        return «self.parts < other.parts»

def in_order(texts):
    return [version.text for version in sorted(map(Version, texts))]`,
          example: `print(in_order(["1.10", "1.9"]))`,
          checks: [
            { call: "in_order(['1.10', '1.9'])", want: "['1.9', '1.10']" },
            { call: "in_order(['2.0', '1.5.1', '1.5'])", want: "['1.5', '1.5.1', '2.0']" },
            { call: "Version('1.2') < Version('1.10')", want: "True" },
            { call: "Version('1.10') < Version('1.2')", want: "False" },
            { call: "Version('1.2') < Version('1.2')", want: "False" },
          ],
          why: '`sorted` needs only `<`. As text, `"1.10"` would come before `"1.9"`.',
        },
        {
          hints: [
            "Which method is the partner of `__enter__`?",
            "Where did `__enter__` keep the value from before?",
          ],
          prompt:
            "`Override` changes a setting inside a `with` block. Put the old value back afterward, even if the block fails.",
          code: `class Override:
    def __init__(self, settings, name, value):
        self.settings = settings
        self.name = name
        self.value = value

    def __enter__(self):
        self.old = self.settings[self.name]
        self.settings[self.name] = self.value

    def «__exit__»(self, kind, error, trace):
        self.settings[self.name] = «self.old»

def try_it(settings, text):
    try:
        with Override(settings, "debug", True):
            int(text)
            return settings["debug"]
    except ValueError:
        return settings["debug"]`,
          example: `settings = {"debug": False}
print(try_it(settings, "4"))
print(settings)`,
          checks: [
            {
              call: "(lambda s: (try_it(s, '4'), s['debug']))({'debug': False})",
              want: "(True, False)",
            },
            { call: "(lambda s: (try_it(s, 'x'), s['debug']))({'debug': 5})", want: "(5, 5)" },
          ],
          why: "`__exit__` runs after success, an error or a `return`.",
        },
      ],
    },
  ],
};
