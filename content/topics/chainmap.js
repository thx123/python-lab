export default {
  id: "chainmap",
  label: "ChainMap",
  group: "collections",
  title: "Where does a setting come from?",
  intro:
    "`ChainMap` searches several dicts in order and returns the first match. It suits settings with layers: command line, then environment, then defaults.\n\nIt keeps references to the dicts, so later changes to them show through. Writes go only to the first dict.",
  docs: {
    label: "collections.ChainMap",
    url: "https://docs.python.org/3/library/collections.html#collections.ChainMap",
  },
  ideas: [
    {
      title: "Look through layers",
      text: "The first dict that has the key wins.",
      code: `from collections import ChainMap

defaults = {"color": "blue", "size": "M"}
user = {"color": "red"}
settings = ChainMap(user, defaults)
print(settings["color"], settings["size"])`,
      output: "red M",
    },
    {
      title: "maps and parents are properties",
      text: "Read both without parentheses.\n\n* `settings.maps` :: an ordinary attribute that holds the list of dicts, in search order\n* `settings.parents` :: a property that gives a new `ChainMap` without the first dict",
      code: `from collections import ChainMap

settings = ChainMap({"color": "red"}, {"color": "blue", "size": "M"})
print(settings.maps)
print(settings.parents["color"])`,
      output: "[{'color': 'red'}, {'color': 'blue', 'size': 'M'}]\nblue",
    },
    {
      title: "Add a layer, or flatten",
      text: '* `base.new_child({"debug": True})` :: a method that returns a new `ChainMap` with another dict in front\n* `dict(test)` :: copies the visible values into a plain dict',
      code: `from collections import ChainMap

base = ChainMap({"debug": False})
test = base.new_child({"debug": True})
print(test["debug"], base["debug"])
print(dict(test))`,
      output: "True False\n{'debug': True}",
    },
  ],
  trace: {
    title: "Writes stay in front",
    code: `from collections import ChainMap

defaults = {"size": "M"}
user = {}
settings = ChainMap(user, defaults)
before = settings["size"]
settings["size"] = "L"
after = settings["size"]`,
    steps: [
      {
        line: 6,
        note: "`user` is empty, so the search reaches `defaults`.",
        state: { user: "{}", before: "'M'" },
      },
      {
        line: 7,
        note: "The write goes to the first dict. `defaults` doesn’t change.",
        state: { user: "{'size': 'L'}", defaults: "{'size': 'M'}" },
      },
      { line: 8, note: "The first dict now has a match.", state: { after: "'L'" } },
    ],
  },
  pitfalls: [
    {
      title: "Calling maps or parents",
      text: "They aren’t methods, so parentheses try to call what they hold.",
      code: `from collections import ChainMap

settings = ChainMap({"a": 1}, {"a": 2})
print(settings.parents["a"])
settings.maps()`,
      output: "2",
      error: "TypeError: 'list' object is not callable",
    },
    {
      title: "Deleting looks only in front",
      text: "`del` raises `KeyError` for a key that is only in a later dict, even though you can read it.",
      code: `from collections import ChainMap

settings = ChainMap({}, {"size": "M"})
print("size" in settings)
del settings["size"]`,
      output: "True",
      error: "KeyError: \"Key not found in the first mapping: 'size'\"",
    },
  ],
  cards: [
    {
      id: "chainmap-order",
      front: "Which dict wins in `ChainMap(user, defaults)`?",
      back: "`user`, the first one that has the key.",
    },
    {
      id: "chainmap-write",
      front: 'Where does `settings["size"] = "L"` go in a `ChainMap`?',
      back: "Into the first dict, always. Later dicts are never changed.",
    },
    {
      id: "chainmap-properties",
      front: "Which `ChainMap` attributes take no parentheses?",
      back: "`maps`, the list of dicts, and `parents`, the chain without the first dict. `new_child()` is a method.",
    },
  ],
  exercises: [
    {
      id: "chainmap-lookup",
      kind: "predict",
      title: "Which layer answers?",
      card: "chainmap-order",
      hints: ["Search the dicts from left to right."],
      versions: [
        {
          code: `from collections import ChainMap

cli = {}
env = {"port": 9000}
defaults = {"port": 80, "host": "localhost"}
s = ChainMap(cli, env, defaults)
print(s["port"], s["host"])`,
          choices: ["9000 localhost", "80 localhost", "9000 None", "KeyError"],
          why: "`cli` is empty, so `env` answers for `port`. Only `defaults` has `host`.",
        },
        {
          code: `from collections import ChainMap

s = ChainMap({"x": 1}, {"x": 2})
child = s.new_child({"x": 3})
newest = child["x"]
skipped = child.parents["x"]
original = s["x"]
print(newest, skipped, original)`,
          choices: ["3 1 1", "3 2 1", "1 2 1", "3 3 3"],
          why: "`new_child` returns a new chain and leaves `s` alone. `child.parents` skips only the new dict.",
        },
      ],
    },
    {
      id: "chainmap-writes",
      kind: "predict",
      title: "Which dict changes?",
      card: "chainmap-write",
      hints: ["Reads search every dict. Writes don’t."],
      versions: [
        {
          code: `from collections import ChainMap

user, defaults = {}, {"size": "M"}
settings = ChainMap(user, defaults)
settings["size"] = "L"
print(user, defaults)`,
          choices: [
            "{'size': 'L'} {'size': 'M'}",
            "{} {'size': 'L'}",
            "{'size': 'L'} {'size': 'L'}",
            "{} {'size': 'M'}",
          ],
          why: "Writes always go to the first dict, which then hides the default.",
        },
        {
          code: `from collections import ChainMap

user, defaults = {}, {"size": "M"}
settings = ChainMap(user, defaults)
defaults["size"] = "S"
print(settings["size"], user)`,
          choices: ["S {}", "M {}", "S {'size': 'S'}", "M {'size': 'S'}"],
          why: "A `ChainMap` keeps the dicts themselves, not copies, so a change to `defaults` shows through.",
        },
      ],
    },
    {
      id: "chainmap-call",
      kind: "debug",
      title: "Property or method?",
      card: "chainmap-properties",
      hints: ["Which names need parentheses, and which don’t?"],
      versions: [
        {
          prompt:
            "`layers({'a': 1}, {'b': 2})` should return 2, but raises `TypeError`. Which line is wrong?",
          code: `from collections import ChainMap

def layers(first, second):
    chain = ChainMap(first, second)
    count = len(chain.maps())
    return count`,
          line: 5,
          fix: "    count = len(chain.maps)",
          checks: [{ call: "layers({'a': 1}, {'b': 2})", want: "2" }],
          why: "`maps` isn’t a method. It is an attribute that holds a list, and the parentheses try to call that list.",
        },
        {
          prompt:
            "`configure({'size': 'M'}, {'size': 'L'})` should let the user win and return `'L'`. It returns `'M'`. Which line is wrong?",
          hints: ["Which dict does a `ChainMap` search first?"],
          code: `from collections import ChainMap

def configure(defaults, user):
    settings = ChainMap(defaults, user)
    size = settings["size"]
    return size`,
          line: 4,
          fix: "    settings = ChainMap(user, defaults)",
          checks: [{ call: "configure({'size': 'M'}, {'size': 'L'})", want: "'L'" }],
          why: "The first dict wins, so put the most specific layer first. A merge with `|` works the other way round.",
        },
      ],
    },
    {
      id: "write-config",
      kind: "code",
      title: "Layer some settings",
      card: "chainmap-order",
      versions: [
        {
          hints: [
            "Which test lets 0 through, but not `None`?",
            "`ChainMap` searches its dicts from left to right.",
          ],
          prompt:
            "In `load_config(defaults, env, cli)`, `cli` should beat `env`, and `env` should beat `defaults`. Values of `None` in `cli` don’t count, but 0 and `False` do.",
          code: `from collections import ChainMap


def load_config(defaults, env, cli):
    given = {key: value for key, value in cli.items() if «value is not None»}
    return dict(ChainMap(«given, env, defaults»))`,
          example: `print(load_config({"port": 80, "debug": False}, {"port": 9000}, {"debug": True, "port": None}))`,
          checks: [
            {
              call: "load_config({'port': 80, 'debug': False}, {'port': 9000}, {'debug': True, 'port': None})",
              want: "{'port': 9000, 'debug': True}",
            },
            { call: "load_config({'n': 5}, {'n': 6}, {'n': 0})", want: "{'n': 0}" },
            { call: "load_config({'n': 5}, {}, {})", want: "{'n': 5}" },
          ],
          why: "Options that the user leaves out often arrive as `None`. Testing `is not None` keeps real values such as 0 and `False`.",
        },
        {
          hints: ["Which attribute lists the dicts in search order?"],
          prompt:
            "`source(name, chain)` should return the position of the dict in a `ChainMap` that supplies `name`, or `None` if no dict has it.",
          code: `from collections import ChainMap


def source(name, chain):
    for position, layer in enumerate(«chain.maps»):
        if «name in layer»:
            return position
    return None`,
          example: `print(source("size", ChainMap({"color": "red"}, {"size": "M"})))`,
          checks: [
            { call: "source('size', ChainMap({'color': 'red'}, {'size': 'M'}))", want: "1" },
            { call: "source('a', ChainMap({'a': 1}, {'a': 2}))", want: "0" },
            { call: "source('a', ChainMap({'a': None}, {'a': 2}))", want: "0" },
            { call: "source('z', ChainMap({}))", want: "None" },
          ],
          why: "`maps` lists the dicts in search order, so the first match is the one that `ChainMap` would use. `in` also finds a key whose value is `None` or 0.",
        },
      ],
    },
  ],
};
