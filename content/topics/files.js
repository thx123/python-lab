export default {
  id: "files",
  label: "Files, JSON and dates",
  group: "programs",
  title: "How does data get in and out?",
  intro:
    "Outside your program, data is text or bytes. `pathlib`, `json` and `csv` turn it into Python values and back.\n\nMost bugs hide in the conversion: a number that is still a string, a key that changed type, or a time without its zone.",
  docs: { label: "json", url: "https://docs.python.org/3/library/json.html" },
  ideas: [
    {
      title: "Paths and text files",
      text: '* `folder / "todo.txt"` :: joins a folder and a name\n* `file.write_text("tea", encoding="utf-8")` :: writes a whole small file in one call, and `read_text` reads one\n* `file.open(encoding="utf-8")` :: for a large file. Loop over it to read one line at a time.\n\nAlways name the encoding.',
      code: `from pathlib import Path

folder = Path("notes")
folder.mkdir(exist_ok=True)
file = folder / "todo.txt"
file.write_text("tea\\ncake\\n", encoding="utf-8")

with file.open(encoding="utf-8") as lines:
    print([line.rstrip() for line in lines])
print(file.name)
print(file.suffix)
print(file.exists())`,
      output: "['tea', 'cake']\ntodo.txt\n.txt\nTrue",
    },
    {
      title: "JSON to Python and back",
      text: "* `json.loads(text)`, `json.dumps(value)` :: read and write a string\n* `json.load(file)`, `json.dump(value, file)` :: read and write an open file\n\n`null` becomes `None`. Text that isn’t valid JSON raises `json.JSONDecodeError`. For types that JSON doesn’t have, pass `default` to convert them.",
      code: `import json
from datetime import date

order = json.loads('{"item": "tea", "gift": true, "note": null}')
print(order["gift"])
print(order["note"])
print(json.dumps({"day": date(2026, 1, 5)}, default=str))`,
      output: 'True\nNone\n{"day": "2026-01-05"}',
    },
    {
      title: "Read a table",
      text: "`DictReader` gives a dict for each row, and handles quotes and commas that `split` would get wrong. Every value is a string.\n\nHere [[`io.StringIO` | It makes a string behave like an open file.]] stands in for a real file.",
      code: `import csv, io

table = io.StringIO('item,price\\n"tea, green",3\\ncake,5\\n')
rows = list(csv.DictReader(table))
print(rows[0])
print(sum(int(row["price"]) for row in rows))`,
      output: "{'item': 'tea, green', 'price': '3'}\n8",
    },
    {
      title: "Dates with a zone",
      text: "Keep times in UTC and convert them only to show them.\n\n* `end - start` :: gives a `timedelta`\n* `end.isoformat()` :: converts a time to text\n* `datetime.fromisoformat(text)` :: converts it back",
      code: `from datetime import datetime, timedelta, timezone

start = datetime(2026, 1, 31, 23, 0, tzinfo=timezone.utc)
end = start + timedelta(hours=2)
print(end.isoformat())
print((end - start).total_seconds())
print(datetime.fromisoformat("2026-02-01T01:00:00+00:00") == end)`,
      output: "2026-02-01T01:00:00+00:00\n7200.0\nTrue",
    },
  ],
  trace: {
    title: "JSON changes some types",
    code: `import json
before = {1: (2, 3)}
text = json.dumps(before)
after = json.loads(text)
same = before == after`,
    steps: [
      {
        line: 2,
        note: "The key is a number and the value a tuple.",
        state: { before: "{1: (2, 3)}" },
      },
      {
        line: 3,
        note: "JSON has only string keys, and only one kind of list.",
        state: { text: `'{"1": [2, 3]}'` },
      },
      {
        line: 4,
        note: "So a string and a list come back.",
        state: { after: "{'1': [2, 3]}" },
      },
      { line: 5, note: "The round trip changed the data.", state: { same: "False" } },
    ],
  },
  pitfalls: [
    {
      title: "Mixing times with and without a zone",
      text: "`datetime.now()` has no zone. Next to a time that has one, `==` is always `False`, and asking which comes first raises `TypeError`. Use `datetime.now(timezone.utc)` everywhere.",
      code: `from datetime import datetime, timezone

plain = datetime(2026, 1, 1)
aware = datetime(2026, 1, 1, tzinfo=timezone.utc)
print(plain == aware)
print(plain < aware)`,
      output: "False",
      error: "TypeError: can't compare offset-naive and offset-aware datetimes",
    },
    {
      title: "Opening with w erases the file",
      text: '* `"w"` :: empties the file at once, before you write\n* `"a"` :: adds to the end\n* `"x"` :: fails if the file exists',
      code: `from pathlib import Path

log = Path("log.txt")
log.write_text("old\\n", encoding="utf-8")
with log.open("a", encoding="utf-8") as file:
    file.write("new\\n")
print(log.read_text(encoding="utf-8").split())

log.open("w").close()
print(repr(log.read_text(encoding="utf-8")))`,
      output: "['old', 'new']\n''",
    },
  ],
  cards: [
    {
      id: "json-types",
      front: "What changes when a dict goes through JSON and back?",
      back: "Keys become strings and tuples become lists. Dates and sets can’t be written at all without `default`.",
    },
    {
      id: "aware-datetime",
      front: "How do you get the current time safely?",
      back: "`datetime.now(timezone.utc)`. It knows its zone. Store times in UTC and convert them only to show them.",
    },
    {
      id: "large-file",
      front: "How do you process a file that is larger than memory?",
      back: "Loop over the open file: `for line in file:`. It holds one line at a time, while `read()` and `readlines()` load everything.",
    },
    {
      id: "file-modes",
      front: 'What do the modes `"w"`, `"a"` and `"x"` do?',
      back: '`"w"` empties the file first. `"a"` adds to the end. `"x"` creates the file, and fails if it exists.',
    },
  ],
  exercises: [
    {
      id: "json-round-trip",
      kind: "predict",
      title: "What does JSON make of it?",
      card: "json-types",
      hints: ["JSON has strings, numbers, lists, objects, `true`, `false` and `null`."],
      versions: [
        {
          code: `import json
print(json.dumps({"a": None, "b": (1, True)}))`,
          choices: [
            '{"a": null, "b": [1, true]}',
            '{"a": None, "b": [1, True]}',
            '{"a": null, "b": (1, true)}',
            "{'a': None, 'b': (1, True)}",
          ],
          why: "The output is JSON, not Python: `null`, `true`, square brackets and double quotes.",
        },
        {
          code: `import json
scores = json.loads(json.dumps({7: "ann"}))
print(scores.get(7), scores.get("7"))`,
          choices: ["None ann", "ann None", "ann ann", "None None"],
          why: "JSON keys are always strings, so 7 came back as `'7'`.",
        },
      ],
    },
    {
      id: "text-numbers",
      kind: "debug",
      title: "Almost the right type",
      card: "aware-datetime",
      hints: ["Which type does each value have at that moment?"],
      versions: [
        {
          prompt:
            "`highest('item,price\\ntea,9\\ncake,10')` should be 10, but it is 9. Which line is wrong?",
          code: `import csv, io

def highest(text):
    rows = csv.DictReader(io.StringIO(text))
    prices = [row["price"] for row in rows]
    return int(max(prices))`,
          line: 5,
          fix: `    prices = [int(row["price"]) for row in rows]`,
          otherFixes: { 6: "    return max(map(int, prices))" },
          checks: [{ call: "highest('item,price\\ntea,9\\ncake,10')", want: "10" }],
          why: "Everything in a CSV file is text. As text, `'9'` is larger than `'10'`.",
        },
        {
          prompt:
            "`is_over('2026-01-01T00:00:00+00:00')` should be `True`, but raises `TypeError`. Which line is wrong?",
          code: `from datetime import datetime, timezone

def is_over(text):
    end = datetime.fromisoformat(text)
    now = datetime(2026, 6, 1)
    return end < now`,
          line: 5,
          hints: ["Do both times have a zone?"],
          fix: "    now = datetime(2026, 6, 1, tzinfo=timezone.utc)",
          otherFixes: { 6: "    return end < now.replace(tzinfo=timezone.utc)" },
          checks: [
            { call: "is_over('2026-01-01T00:00:00+00:00')", want: "True" },
            { call: "is_over('2027-01-01T00:00:00+00:00')", want: "False" },
          ],
          why: "One time had a zone and the other didn’t, so Python can’t tell which comes first.",
        },
      ],
    },
    {
      id: "write-read-data",
      kind: "code",
      title: "Read messy data",
      card: "large-file",
      versions: [
        {
          hints: [
            "Which function reads JSON from a string: `load` or `loads`?",
            "The error is named after what failed: decoding JSON. It is also a `ValueError`.",
          ],
          prompt:
            "Each line should be a JSON object. `read_events(lines)` should return them, and skip lines that are empty or aren’t valid JSON. Other mistakes should still raise their error.",
          code: `import json

def read_events(lines):
    events = []
    for line in lines:
        try:
            events.append(«json.loads(line)»)
        except «json.JSONDecodeError»:
            continue
    return events`,
          example: `print(read_events(['{"id": 1}', "", "oops"]))`,
          checks: [
            {
              call: `read_events(['{"id": 1}', '', 'oops', '{"id": 2}'])`,
              want: "[{'id': 1}, {'id': 2}]",
            },
            { call: "read_events([])", want: "[]" },
            { call: "read_events([None])", raises: "TypeError" },
          ],
          why: "One JSON object on each line is common for logs, because you can read it line by line. In real code, also count what you skip.",
        },
        {
          hints: [
            "Which reader gives a dict for each row?",
            "Every value in a CSV file is a string.",
          ],
          prompt:
            "The CSV text has the columns `name` and `amount`. `spent(text)` should return the total for each name.",
          code: `import csv, io
from collections import defaultdict

def spent(text):
    totals = defaultdict(int)
    for row in «csv.DictReader»(io.StringIO(text)):
        totals[row["name"]] += «int(row["amount"])»
    return dict(totals)`,
          example: `print(spent("name,amount\\nann,3\\nbob,4\\nann,5\\n"))`,
          checks: [
            {
              call: "spent('name,amount\\nann,3\\nbob,4\\nann,5\\n')",
              want: "{'ann': 8, 'bob': 4}",
            },
            { call: `spent('name,amount\\n"Lee, Ann",3\\n')`, want: "{'Lee, Ann': 3}" },
          ],
          why: "`line.split(',')` breaks on the quoted name in the second check. The `csv` module knows the rules.",
        },
      ],
    },
  ],
};
