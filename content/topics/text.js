export default {
  id: "text",
  label: "Text and regex",
  group: "data",
  title: "How do you search and shape text?",
  intro:
    "A string can’t change, so every string method returns a new one. String methods cover most jobs. Use a regular expression when the text follows a pattern.\n\nText is `str`, and raw data is `bytes`. Encoding turns one into the other.",
  docs: { label: "re: regular expressions", url: "https://docs.python.org/3/library/re.html" },
  ideas: [
    {
      title: "Split, join and format",
      text: "`split()` without arguments splits on any whitespace. `join` belongs to the separator. After the colon, an f string takes a format such as `.2f`.",
      code: `line = "  ann,  bob "
names = [name.strip() for name in line.split(",")]
print(names)
print(" and ".join(names))
print(f"{3.14159:.2f} {7:03d} {names[0]!r}")`,
      output: "['ann', 'bob']\nann and bob\n3.14 007 'ann'",
    },
    {
      title: "Find a pattern",
      text: '`findall` returns every match. `search` returns the first as a match object, or `None`. Write patterns as raw strings, `r"..."`, so that Python leaves the backslashes alone.',
      code: String.raw`import re

text = "ann: 31, bob: 25"
print(re.findall(r"\d+", text))

match = re.search(r"(\w+): (\d+)", text)
print(match.group(), match.group(1), match.span())`,
      output: "['31', '25']\nann: 31 ann (0, 7)",
    },
    {
      title: "Replace and split by pattern",
      text: "`sub` replaces every match, and `\\1` stands for the first group. `re.split` cuts at every match.",
      code: String.raw`import re

print(re.sub(r"\s+", " ", "too   many    spaces"))
print(re.sub(r"(\w+)@\w+", r"\1@example", "ann@home"))
print(re.split(r"[,;] ?", "a, b;c"))`,
      output: "too many spaces\nann@example\n['a', 'b', 'c']",
    },
    {
      title: "Text and bytes",
      text: "`encode` turns text into `bytes`, which can’t change. A `bytearray` can. An index gives a number, not a letter.",
      code: `data = "né".encode("utf-8")
print(data, len("né"), len(data))
print(data.decode("utf-8"))

buffer = bytearray(b"ABC")
buffer[0] = 90
print(buffer, buffer[1])`,
      output: "b'n\\xc3\\xa9' 2 3\nné\nbytearray(b'ZBC') 66",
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
      text: "`.*` takes as much as it can. Add `?` to take as little as possible.",
      code: `import re

html = "<b>one</b> <b>two</b>"
print(re.findall(r"<b>(.*)</b>", html))
print(re.findall(r"<b>(.*?)</b>", html))`,
      output: "['one</b> <b>two']\n['one', 'two']",
    },
    {
      title: "search can return None",
      text: "Check the result before you call `group`.",
      code: String.raw`import re

match = re.search(r"\d+", "no digits")
print(match.group() if match else "nothing")
match.group()`,
      output: "nothing",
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
            "`clean(' Ann ')` should return `'ann'`, but nothing is stripped. Which line is wrong?",
          code: `def clean(name):
    name = name.lower()
    name.strip()
    return name`,
          line: 3,
          fix: "    name = name.strip()",
          otherFixes: { 4: "    return name.strip()" },
          checks: [{ call: "clean(' Ann ')", want: "'ann'" }],
          why: "Strings can’t change. `strip` returns a new one, which this line throws away.",
        },
        {
          prompt:
            "`row([1, 2])` should return `'1,2'`, but raises `TypeError`. Which line is wrong?",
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

print(re.search(r"\\[(.*)\\]", "[a] and [b]").group(1))`,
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
      hints: [
        "Would `split` do, or does the text follow a pattern?",
        "Convert the numbers with `int`.",
      ],
      versions: [
        {
          prompt:
            "Write `ages(text)`. It turns `'ann: 31, bob: 25'` into `{'ann': 31, 'bob': 25}`. There may be extra spaces.",
          starter: `import re


def ages(text):
    pass


print(ages("ann: 31, bob: 25"))`,
          solution: String.raw`import re


def ages(text):
    return {name: int(age) for name, age in re.findall(r"(\w+)\s*:\s*(\d+)", text)}`,
          checks: [
            { call: "ages('ann: 31, bob: 25')", want: "{'ann': 31, 'bob': 25}" },
            { call: "ages('eve :  7')", want: "{'eve': 7}" },
            { call: "ages('')", want: "{}" },
          ],
          why: "With two groups, `findall` returns pairs that a dict comprehension can unpack.",
        },
        {
          prompt:
            "Write `slug(title)`. It returns the lowercase words joined by underscores, without punctuation, so `'Hello, World!'` gives `'hello_world'`.",
          starter: `import re


def slug(title):
    pass


print(slug("Hello, World!"))`,
          solution: String.raw`import re


def slug(title):
    return "_".join(re.findall(r"[a-z0-9]+", title.lower()))`,
          checks: [
            { call: "slug('Hello, World!')", want: "'hello_world'" },
            { call: "slug('  Top 10  tips ')", want: "'top_10_tips'" },
            { call: "slug('?!')", want: "''" },
          ],
          why: "Finding the parts to keep is often simpler than removing everything else.",
        },
      ],
    },
  ],
};
