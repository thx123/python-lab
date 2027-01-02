export default {
  id: "text",
  label: "Text and regex",
  group: "data",
  title: "How do you search and shape text?",
  intro:
    "A string can’t change, so methods such as `strip` and `lower` return a new one. String methods cover most jobs. Use a regular expression when the text follows a pattern.\n\nText is `str`, and raw data is `bytes`. Encoding turns one into the other.",
  docs: { label: "re: regular expressions", url: "https://docs.python.org/3/library/re.html" },
  ideas: [
    {
      title: "Split, join and format",
      text: '* `line.split(",")` :: cuts at each comma. Without an argument, it cuts at any whitespace.\n* `" and ".join(names)` :: puts the separator between the names\n* `f"{3.14159:.2f}"` :: gives two decimals\n* `f"{7:03d}"` :: fills a number up to three characters with zeros\n* `f"{code!r}"` :: shows a value as `repr` does, so text keeps its quotes',
      code: `line = "  ann,  bob "
names = [name.strip() for name in line.split(",")]
print(names)
print(" and ".join(names))
print(f"{3.14159:.2f}")
print(f"{7:03d}")

code = "7"
print(f"{code} and {code!r}")`,
      output: "['ann', 'bob']\nann and bob\n3.14\n007\n7 and '7'",
    },
    {
      title: "Find a pattern",
      text: '* `re.findall(pattern, text)` :: returns every match, as a list\n* `re.search(pattern, text)` :: returns the first as a match object, or `None`\n\nWrite patterns as raw strings, `r"..."`, so that Python leaves the backslashes alone.\n\n* `\\d` :: a digit\n* `\\w` :: a letter, digit or underscore\n* `\\s` :: a space, tab or line end\n* `+` :: one or more of what comes before\n* `(\\w+)` :: parentheses make a group. With groups, `findall` returns them instead of the whole match.',
      code: String.raw`import re

text = "ann: 31, bob: 25"
print(re.findall(r"\d+", text))
print(re.findall(r"(\w+): (\d+)", text))

match = re.search(r"(\w+): (\d+)", text)
print(match.group())
print(match.group(1))
print(match.span())`,
      output: "['31', '25']\n[('ann', '31'), ('bob', '25')]\nann: 31\nann\n(0, 7)",
    },
    {
      title: "Replace and split by pattern",
      text: "* `re.sub(pattern, new, text)` :: replaces every match. In `new`, `\\1` stands for the first group.\n* `re.split(pattern, text)` :: cuts at every match",
      code: String.raw`import re

print(re.sub(r"\s+", " ", "too   many    spaces"))
print(re.sub(r"(\w+)@\w+", r"\1@example", "ann@home"))
print(re.split(r"[,;] ?", "a, b;c"))`,
      output: "too many spaces\nann@example\n['a', 'b', 'c']",
    },
    {
      title: "Text and bytes",
      text: '* `"né".encode("utf-8")` :: turns text into `bytes`, which can’t change\n* `data.decode("utf-8")` :: turns `bytes` into text\n* `bytearray(b"ABC")` :: holds bytes that can change\n\nAn index gives a number, not a letter.',
      code: `data = "né".encode("utf-8")
print(data)
print(len("né"))
print(len(data))
print(data.decode("utf-8"))

buffer = bytearray(b"ABC")
buffer[0] = 90
print(buffer)
print(buffer[1])`,
      output: "b'n\\xc3\\xa9'\n2\n3\nné\nbytearray(b'ZBC')\n66",
    },
  ],
  trace: {
    title: "Find the most common words",
    code: String.raw`import re
from collections import Counter

text = "The cat saw the dog."
lower = text.lower()
words = re.findall(r"\w+", lower)
top = Counter(words).most_common(1)`,
    steps: [
      {
        line: 5,
        note: "Make “The” and “the” the same.",
        state: { lower: "'the cat saw the dog.'" },
      },
      {
        line: 6,
        note: "`\\w+` matches runs of letters, digits and underscores, so the period is left out.",
        state: { words: "['the', 'cat', 'saw', 'the', 'dog']" },
      },
      { line: 7, note: "Count and rank.", state: { top: "[('the', 2)]" } },
    ],
  },
  pitfalls: [
    {
      title: "Greedy matches",
      text: "* `.*` :: takes as much as it can\n* `.*?` :: takes as little as possible",
      code: `import re

html = "<b>one</b> <b>two</b>"
print(re.findall(r"<b>(.*)</b>", html))
print(re.findall(r"<b>(.*?)</b>", html))`,
      output: "['one</b> <b>two']\n['one', 'two']",
    },
    {
      title: "search can return None",
      text: "Check the result before you call `group`. `:=` gives the result a name inside the `if`, so one line stores it and tests it.",
      code: String.raw`import re

if match := re.search(r"\d+", "room 12"):
    print(match.group())

match = re.search(r"\d+", "no digits")
match.group()`,
      output: "12",
      error: "AttributeError: 'NoneType' object has no attribute 'group'",
    },
  ],
  cards: [
    {
      id: "join-method",
      front: "How do you join a list of strings with commas?",
      back: '`", ".join(items)`. Every item must be a string, so use `map(str, items)` for numbers.',
    },
    {
      id: "findall-search",
      front: "How do `re.findall` and `re.search` differ?",
      back: "`findall` returns a list of all matches. `search` returns one match object, or `None`.",
    },
    {
      id: "raw-strings",
      front: 'Why write regex patterns as `r"..."`?',
      back: "In a raw string, Python leaves backslashes alone, so `\\d` and `\\b` reach the regex engine.",
    },
    {
      id: "greedy",
      front: "How do `.*` and `.*?` differ?",
      back: "`.*` matches as much as possible. `.*?` matches as little as possible.",
    },
    {
      id: "bytes-bytearray",
      front: "How do `bytes` and `bytearray` differ?",
      back: "`bytes` can’t change. `bytearray` can, so use it to build or edit binary data in place.",
    },
  ],
  exercises: [
    {
      id: "read-regex",
      kind: "predict",
      title: "What does the pattern match?",
      card: "findall-search",
      hints: ["`+` means one or more. Parentheses change what `findall` returns."],
      versions: [
        {
          code: String.raw`import re

print(re.findall(r"\d+", "a1b22c333"))`,
          choices: [
            "['1', '22', '333']",
            "['1', '2', '2', '3', '3', '3']",
            "[1, 22, 333]",
            "['122333']",
          ],
          why: "`+` makes each match as long as possible. The results are strings, not numbers.",
        },
        {
          code: String.raw`import re

print(re.findall(r"(\w)=(\d)", "a=1 b=2"))`,
          choices: [
            "[('a', '1'), ('b', '2')]",
            "['a=1', 'b=2']",
            "['a', '1', 'b', '2']",
            "{'a': '1', 'b': '2'}",
          ],
          why: "With two groups, `findall` returns a tuple of the groups for each match, not the whole match.",
        },
      ],
    },
    {
      id: "strings-dont-change",
      kind: "debug",
      title: "The text stays the same",
      card: "join-method",
      hints: ["Does the method change the string, or return a new one?"],
      versions: [
        {
          prompt:
            "`clean(' Ann ')` should return `'ann'`, but returns `' ann '`. Which line is wrong?",
          code: `def clean(name):
    name = name.lower()
    name.strip()
    return name`,
          line: 3,
          fix: "    name = name.strip()",
          otherFixes: { 2: "    name = name.strip().lower()", 4: "    return name.strip()" },
          checks: [{ call: "clean(' Ann ')", want: "'ann'" }],
          why: "Strings can’t change. `strip` returns a new one, which this line throws away.",
        },
        {
          prompt:
            "`row([1, 2])` should return `'1,2'`, but raises `TypeError`. Which line is wrong?",
          hints: ["What type must every item have before `join` can use it?"],
          code: `def row(values):
    cells = list(values)
    text = ",".join(cells)
    return text`,
          line: 3,
          fix: '    text = ",".join(map(str, cells))',
          otherFixes: { 2: "    cells = [str(value) for value in values]" },
          checks: [{ call: "row([1, 2])", want: "'1,2'" }],
          why: "`join` accepts only strings, so convert each value first.",
        },
      ],
    },
    {
      id: "greedy-or-lazy",
      kind: "predict",
      title: "Greedy or not?",
      card: "greedy",
      hints: ["How far can `.*` go and still let the rest of the pattern match?"],
      versions: [
        {
          code: `import re

match = re.search(r"\\[(.*)\\]", "[a] and [b]")
print(match.group(1))`,
          choices: ["a] and [b", "a", "[a] and [b]", "b"],
          why: "`.*` runs to the last `]` in the text. `.*?` would stop at the first.",
        },
        {
          code: `import re

print(re.sub(r"<.*?>", "", "<i>hi</i> you"))`,
          choices: ["hi you", " you", "<i>hi</i> you", "hi</i> you"],
          why: "`.*?` stops at the first `>`, so each tag is removed on its own and the text stays.",
        },
      ],
    },
    {
      id: "write-parse",
      kind: "code",
      title: "Pull data out of text",
      card: "findall-search",
      versions: [
        {
          hints: [
            "The first group matches the name. The second must match one or more digits.",
            "`findall` returns strings.",
          ],
          prompt:
            '`ages("ann: 31, bob: 25")` should return `{"ann": 31, "bob": 25}`. Finish the pattern, and turn each age into a number. An entry without a number is left out.',
          code: String.raw`import re


def ages(text):
    pairs = re.findall(r"(\w+)\s*:\s*«(\d+)»", text)
    return {name: «int(age)» for name, age in pairs}`,
          example: `print(ages("ann: 31, bob: 25"))`,
          checks: [
            { call: "ages('ann: 31, bob: 25')", want: "{'ann': 31, 'bob': 25}" },
            { call: "ages('eve :  7, max: 101')", want: "{'eve': 7, 'max': 101}" },
            { call: "ages('ann: 31, bob: unknown')", want: "{'ann': 31}" },
            { call: "ages('')", want: "{}" },
          ],
          why: "With two groups, `findall` returns pairs that a dict comprehension can unpack. `\\s*` allows spaces around the colon, or none.",
        },
        {
          hints: [
            "Square brackets match one character out of a set, such as `[a-z]`.",
            "Which mark means one or more?",
          ],
          prompt:
            '`slug("Hello, World!")` should return `"hello_world"`. Finish the pattern, so that it finds each run of digits and letters from `a` to `z`.',
          code: `import re


def slug(title):
    words = re.findall(r"«[a-z0-9]+»", title.lower())
    return «"_".join(words)»`,
          example: `print(slug("Hello, World!"))`,
          checks: [
            { call: "slug('Hello, World!')", want: "'hello_world'" },
            { call: "slug('  Top 10  tips ')", want: "'top_10_tips'" },
            { call: "slug('one__two')", want: "'one_two'" },
            { call: "slug('v2beta')", want: "'v2beta'" },
            { call: "slug('?!')", want: "''" },
          ],
          why: "Finding the parts to keep is often simpler than removing everything else. `\\w+` is close, but `_` counts as a `\\w` too.",
        },
      ],
    },
  ],
};
