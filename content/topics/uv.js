export default {
  id: "uv",
  label: "Projects with uv",
  group: "programs",
  title: "How do you start a Python project?",
  intro:
    "`uv` installs Python, creates the project, adds packages and runs your code. It replaces separate tools such as `pyenv`, `venv` and `pip`.\n\nThese commands run in your terminal, so there is nothing to run on this page.",
  docs: { label: "uv: working on projects", url: "https://docs.astral.sh/uv/guides/projects/" },
  ideas: [
    {
      title: "Create a project",
      text: "`uv init` writes `pyproject.toml`, which describes the project, and `.python-version`, which pins the Python version. If you don’t have that version, uv downloads it when it is needed.",
      language: "shell",
      code: `# Install uv (macOS and Linux)
curl -LsSf https://astral.sh/uv/install.sh | sh

uv init --python 3.12 demo
cd demo`,
    },
    {
      title: "Add packages, then run",
      text: "`uv add` records the package in `pyproject.toml`, locks exact versions in `uv.lock` and installs into `.venv`. `uv run` uses that environment, so you never have to activate it.",
      language: "shell",
      code: `uv add requests
uv add --dev pytest

uv run pytest`,
    },
    {
      title: "Recreate it on another computer",
      text: "Commit `pyproject.toml`, `uv.lock` and `.python-version`. Leave `.venv` out: `uv sync` rebuilds it from the lock file, with the same versions.",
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
      title: "Installing without recording",
      text: "`uv pip install` changes only the environment. The project files don’t mention the package, so the next `uv sync` removes it and nobody else gets it. Use `uv add`.",
      language: "shell",
      code: `uv pip install requests   # not recorded
uv add requests           # recorded and locked`,
    },
  ],
  cards: [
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
