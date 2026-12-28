# Python lab

**[Open the lab](https://thx123.github.io/python-lab/)**. It runs in your browser, with nothing to install.

* **Learn:** short examples that you can run and change, code to step through, and common traps.
* **Review:** cards that come back after 1, 3, 7 and 21 days, with the ones you missed first.
* **Practice:** predict output, find bugs, and write code that is checked for you. Each exercise has a variation.
* **Test:** mixed questions, with a score for each topic. Your first try is recorded separately.
* **Playground:** run any Python.

Your progress stays in your browser. Python itself is [Pyodide](https://pyodide.org/), which downloads the first time you run code. Everything else works without it.

The code is plain HTML, CSS and JavaScript modules, with no build step. Start with [`src/main.js`](src/main.js), or read one topic in [`content/topics/`](content/topics/).

## Work on it

```bash
npm ci
npx playwright install     # once: Chrome, Firefox and Safari's engine
npm start                  # http://localhost:8090/python-lab/
npm test                   # all content in real Python, then all three browsers
npm run format
```

The [`tests/`](tests/README.md) folder explains each check, and [`scripts/`](scripts/README.md) holds the local server. Open a pull request for each change. Merging it to `main` updates the live site.

## About

This is an independent study aid. It is not affiliated with the Python Software Foundation.
