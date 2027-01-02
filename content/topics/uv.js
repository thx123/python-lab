export default {
  id: "uv",
  label: "Modules and projects",
  group: "programs",
  title: "How do you organize a Python project?",
  intro:
    "Each Python file is a module, and `import` lets one file use another. `uv` does the rest: it installs Python, creates the project, adds packages and runs your code.\n\nTo run an example marked “Python on your computer”, save it as `main.py` in an empty folder, and run `python3 main.py` in a terminal there.",
  docs: { label: "uv: working on projects", url: "https://docs.astral.sh/uv/guides/projects/" },
  ideas: [
    {
      title: "Split the code into files",
      text: "* `import bank` :: runs the file `bank.py` and gives you the module. `bank.fee` is the `fee` in it.\n* `from bank import fee` :: gives you only that name\n\nOnly the first import runs the file. Later ones reuse the result, so `loading bank` appears once.\n\nDon’t name a file after a module that you need: your own `random.py` would hide Python’s.",
      language: "desktop",
      code: `# Write the second file, bank.py.
with open("bank.py", "w") as file:
    file.write("""
print("loading bank")
fee = 2
""")

import bank
print(bank.fee)

from bank import fee
print(fee)`,
      output: "loading bank\n2\n2",
    },
    {
      title: "Run a file, or import it",
      text: 'The value of `__name__` depends on how a file is used.\n\n* `"__main__"` :: in the file that you run\n* `"json"` :: in the imported `json` module, which gets its own name\n\nThe `if` lets a file do its work when you run it, and stay quiet when another file or a test imports it.',
      code: `import json

def main():
    print("doing the work")

if __name__ == "__main__":
    print(__name__)
    print(json.__name__)
    main()`,
      output: "__main__\njson\ndoing the work",
    },
    {
      title: "Create a project",
      text: "`uv` replaces separate tools such as `pyenv`, `venv` and `pip`. `uv init` writes two files that matter here:\n\n* `pyproject.toml` :: describes the project\n* `.python-version` :: pins the Python version. If you don’t have it, uv downloads it when it is needed.",
      language: "shell",
      code: `# Install uv (macOS and Linux)
curl -LsSf https://astral.sh/uv/install.sh | sh

uv init --python 3.12 demo
cd demo`,
    },
    {
      title: "Add packages, then run",
      text: "`uv add` changes three places:\n\n* `pyproject.toml` :: records the package\n* `uv.lock` :: locks exact versions\n* `.venv` :: gets the package installed\n\n`uv run` uses that environment, so you never have to activate it.",
      language: "shell",
      code: `uv add requests
uv add --dev pytest

uv run pytest`,
    },
    {
      title: "Recreate it on another computer",
      text: "* **commit** :: `pyproject.toml`, `uv.lock` and `.python-version`\n* **leave out** :: `.venv`. `uv sync` rebuilds it from the lock file, with the same versions.",
      language: "shell",
      code: `git clone https://example.com/demo.git
cd demo
uv sync`,
    },
  ],
  trace: {
    title: "Which command creates which file?",
    language: "shell",
    code: `uv init --python 3.12 demo
cd demo
uv add requests
uv run python -V`,
    steps: [
      {
        line: 1,
        note: "The project exists, but nothing is installed yet.",
        state: { "pyproject.toml": "created", "uv.lock": "none", ".venv": "none" },
      },
      {
        line: 3,
        note: "The first package also creates the environment and the lock file.",
        state: { "pyproject.toml": "lists requests", "uv.lock": "created", ".venv": "created" },
      },
      {
        line: 4,
        note: "uv checks that everything matches, then runs the command inside `.venv`.",
        state: { "pyproject.toml": "same", "uv.lock": "same", ".venv": "used" },
      },
    ],
  },
  pitfalls: [
    {
      title: "from makes a name of its own",
      text: "* `from rates import rate` :: gives your file a name of its own. It still has the old value when the module’s `rate` changes later.\n* `rates.rate` :: looks in the module each time, so you see changes",
      language: "desktop",
      code: `# Write the second file, rates.py.
with open("rates.py", "w") as file:
    file.write("rate = 1")

import rates
from rates import rate

rates.rate = 2
print(rates.rate)
print(rate)`,
      output: "2\n1",
    },
    {
      title: "Installing without recording",
      text: "* `uv pip install requests` :: changes only the environment. The next `uv sync` removes the package, and nobody else gets it.\n* `uv add requests` :: also records it in the project files",
      language: "shell",
      code: `uv pip install requests   # not recorded
uv add requests           # recorded and locked`,
    },
  ],
  cards: [
    {
      id: "main-check",
      front: 'What is `if __name__ == "__main__":` for?',
      back: "Its block runs only when you run the file itself, not when another file or a test imports it.",
    },
    {
      id: "from-import-binds",
      front: "How do `import bank` and `from bank import fee` differ?",
      back: "The first gives you the module, and `bank.fee` looks the name up each time. The second creates a name of your own, which doesn’t notice if `bank.fee` is replaced later.",
    },
    {
      id: "uv-add",
      front: "What does `uv add requests` change?",
      back: "It adds `requests` to `pyproject.toml`, updates `uv.lock` with exact versions, and installs it into `.venv`.",
    },
    {
      id: "uv-run",
      front: "Why use `uv run` instead of activating `.venv`?",
      back: "`uv run` first makes sure that the environment matches the lock file, then runs the command inside it.",
    },
    {
      id: "uv-files",
      front: "Which uv files belong in Git?",
      back: "`pyproject.toml`, `uv.lock` and `.python-version`. Not `.venv`, which `uv sync` can rebuild.",
    },
  ],
  exercises: [
    {
      id: "read-import",
      kind: "predict",
      title: "Whose name is it?",
      card: "from-import-binds",
      versions: [
        {
          hints: ["Which names belong to this file, and which to the module?"],
          code: `import string
from string import digits

digits = "none"
print(string.digits)`,
          choices: ["0123456789", "none", "NameError", "AttributeError"],
          why: "The assignment moves your own name `digits`. The module keeps its value.",
        },
        {
          hints: ["What is `__name__` in a module that was imported?"],
          code: `import json

if json.__name__ == "__main__":
    print("json", end=" ")
if __name__ == "__main__":
    print("this file")`,
          choices: ["this file", "json", "json this file", "NameError"],
          why: 'Only the file that you run is called `"__main__"`. The other one is called `"json"`.',
        },
      ],
    },
    {
      id: "uv-pick-command",
      kind: "predict",
      title: "Pick the command",
      card: "uv-add",
      hints: ["One of these records the package in the project. The others change something else."],
      versions: [
        {
          prompt: "Your project needs `rich`, and your teammates must get it too. What do you run?",
          choices: ["uv add rich", "uv pip install rich", "uv run rich", "uv init rich"],
          why: "`uv add` records `rich` in `pyproject.toml` and locks it. `uv pip install` would change only your own environment.",
        },
        {
          prompt: "You need `pytest` to develop the project, but its users don’t. What do you run?",
          hints: ["Which one records it apart from what the project itself needs?"],
          choices: [
            "uv add --dev pytest",
            "uv add pytest",
            "uv pip install pytest",
            "uv sync pytest",
          ],
          why: "`--dev` puts `pytest` in the development group, so it isn’t a dependency of the project itself.",
        },
      ],
    },
    {
      id: "uv-reproduce",
      kind: "predict",
      title: "Recreate the environment",
      card: "uv-files",
      hints: ["Which file holds exact versions?"],
      versions: [
        {
          prompt: "You cloned a uv project. Which command installs exactly the locked versions?",
          choices: ["uv sync", "uv init", "uv add .", "uv python pin"],
          why: "`uv sync` makes `.venv` match `uv.lock`. `uv run` does this for you too, before it runs a command.",
        },
        {
          prompt: "Which of these should you leave out of Git?",
          hints: ["Which one can `uv sync` rebuild from the others?"],
          choices: [".venv", "uv.lock", "pyproject.toml", ".python-version"],
          why: "`.venv` is large, specific to your computer and easy to rebuild. The other three describe how to rebuild it.",
        },
      ],
    },
  ],
};
