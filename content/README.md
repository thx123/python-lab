# content/

Everything the page teaches. It is all copied to the public site, so keep personal details out.

`topics/index.js` lists the topics in order. Each topic has its own file:

| Field | What it is |
|---|---|
| `id`, `label`, `group`, `title`, `intro`, `docs` | The topic itself. `docs` links to the official page |
| `ideas` | Examples: `title`, `text`, `code`, and the exact `output`. If the code should fail, `error` is the last line of the traceback. `language: "shell"` marks commands, which don't run. `language: "desktop"` marks Python that can't run on the page, such as threads, or a file that writes a module and imports it (the page keeps modules between runs). The tests run it with `python3`, unless it `needs` a package. `language: "pytest"` marks a file of tests, which the page runs with pytest |
| `trace` | Code to step through. Each step names a `line`, what the names hold after it (`state`), and a `note` |
| `pitfalls` | Common traps, with the same fields as `ideas` |
| `cards` | Review cards: `id`, `front`, `back` |
| `exercises` | See below |

An exercise has an `id`, `kind`, `title`, `hints`, and the `card` that comes back when it is missed. Its `versions` are the original and at least one variation. Each version has a `why`, and what its kind needs. If a version is about something else, give it `hints` of its own.

| Kind | Fields |
|---|---|
| `predict` | `code`, with four `choices` (the right one first; the page shuffles them). Use `prompt` instead of `code` for a question in words |
| `debug` | `prompt`, `code`, the number of the wrong `line`, its `fix`, and `checks`. If another line could be fixed instead, add it to `otherFixes`. The page ends the code with a call that shows the bug: `print` of the first check, or the `example` if there is one. The prompt says what that should print, and what it does now |
| `code` | `prompt`, `code`, `example` and `checks`. The `code` is the finished program, with one to three gaps between « and ». Leave gaps where the idea of the exercise is, and keep them short: it is about understanding, not typing. The `example` is a call that prints something, and goes at the end. In `tests/wrong-fills.js`, list tempting wrong ways to fill the gaps. A test makes sure that the checks catch them |

A check is `{ call, want }`, or `{ call, raises }` when the call should raise an error.

In text, put code between backticks and leave a blank line between paragraphs. Don't use hyphens or dashes in prose; a test checks this.

Say less, and show more:

| Write | To get | When |
|---|---|---|
| A sentence or two | A paragraph | One idea, an order of events, or a cause and its effect |
| `* syntax :: meaning` on every line of a block | Two columns | Two to five things of the same kind. Keep the left side short |
| `* item` on every line of a block | A bullet list | Two to five short points that don't fit in columns |
| `compare: { setup, sides, after }` in an idea or pitfall | Code side by side, after the first paragraph of `text` | Two ways to do the same thing. `sides` are two `{ label, code }` entries. A test runs each after the `setup`, which isn't shown and only makes their inputs, and compares what they print and the names they share. `after` is optional code that saves something else to compare, such as whether a file is closed |
| `[[phrase \| detail]]` | A dotted phrase that opens its detail on hover, tap or keyboard focus | Extra: a reason, a proof or a rare case. One thing per tip, in `intro`, `text`, `back` and `why` only |
| `**word**` | Bold | The one word that tells rows apart |

* Keep what a card, an exercise or the example below needs in plain sight, never only in a tip.
* A tip's phrase has one to four words that say what is inside. It doesn't break across lines. Brackets in a tip go between backticks.
* Code in text should work when it is copied. Python accepts `...` as a value, so don't use it for "and so on".

**Never rename an `id`.** Links and saved progress depend on them. Links to a part of a topic come from its title.
