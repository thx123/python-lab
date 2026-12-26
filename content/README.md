# content/

Everything the page teaches. It is all copied to the public site, so keep personal details out.

`topics/index.js` lists the topics in order. Each topic has its own file:

| Field | What it is |
|---|---|
| `id`, `label`, `group`, `title`, `intro`, `docs` | The topic itself. `docs` links to the official page |
| `ideas` | Examples: `title`, `text`, `code`, and the exact `output`. If the code should fail, `error` is the last line of the traceback. `language: "shell"` marks commands, which don't run |
| `trace` | Code to step through. Each step names a `line`, what the names hold after it (`state`), and a `note` |
| `pitfalls` | Common traps, with the same fields as `ideas` |
| `cards` | Review cards: `id`, `front`, `back` |
| `exercises` | See below |

An exercise has an `id`, `kind`, `title`, `hints`, and the `card` that comes back when it is missed. Its `versions` are the original and at least one variation. Each version has a `why`, and what its kind needs:

| Kind | Fields |
|---|---|
| `predict` | `code`, with four `choices` (the right one first; the page shuffles them) or an `answer` to type. Use `prompt` instead of `code` for a question in words |
| `debug` | `prompt`, `code`, the number of the wrong `line`, its `fix`, and `checks`. If another line could be fixed instead, add it to `otherFixes` |
| `code` | `prompt`, `starter`, `solution` and `checks` |

A check is `{ call, want }`, or `{ call, raises }` when the call should raise an error.

In text, put code between backticks and leave a blank line between paragraphs. Don't use hyphens or dashes in prose; a test checks this.

**Never rename an `id`.** Links and saved progress depend on them. Links to a part of a topic come from its title.
