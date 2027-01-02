# src/

Plain JavaScript modules, with no build step. Start with `main.js`.

* `main.js`: shows the view that the address names, and handles the keyboard and search box.
* `links.js`: the address of every view.
* `views/`: one file for each tab.
* `question.js`: shows one exercise and works out whether an answer is right. Practice and Test share it.
* `code-panel.js`: code listings, examples and the editor.
* `runtime/`: runs Python. `python.js` is the page's side, `worker.js` loads Pyodide away from the page, `harness.js` is the Python that runs and grades code, and `config.js` holds the version and the limits.
* `progress.js`: what is saved about the learner. `schedule.js` decides when cards come back, and `quiz.js` chooses and scores test questions.
* `storage.js`: safe access to the browser's storage.
* `catalog.js`: finds topics, cards and exercises by id.
* `search.js`, `theme.js`, `guide.js`: the search box, the color theme and the "New here?" guide.
* `feedback.js`, `feedback-config.js`: the "Suggest a fix" link and on-demand "Like or comment" widget (giscus).
* `text.js`: turns the marks in the texts into HTML (see [`content/`](../content/README.md)).
* `tips.js`: opens, closes and places the small boxes behind dotted phrases. JavaScript Lab uses the same `text.js` and `tips.js`, so change both labs together.
* `dom.js`, `icons.js`: small shared helpers.

## Session boundaries

The views handle events and rendering. Keep decisions about a study session independent of the browser. The review view passes scheduled cards to `review-round.js`, which limits each round and rotates missed cards. The test view passes saved text and a version lookup to `test-session.js`, which checks that the quiz can resume. Neither module reads storage or touches the page.
