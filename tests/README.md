# tests/

* `content.test.js`: runs every example, trace, prediction, bug, fix and solution in the same Python version as the page.
* `wrong-fills.js`: wrong ways to fill the gaps of each exercise. `content.test.js` makes sure that none of them passes.
* `logic.test.js`: review dates, first tries, scores and the choice of test questions.
* `sessions.test.js`: the rules for review rounds and tests.
* `feedback.test.js`: issue links, giscus settings and theme mapping.
* `private.test.js`: looks for personal details and keys, because this repo is public.
* `browser/`: uses the page like a visitor, in Chrome, Firefox and Safari's engine. `python.spec.js` downloads the real Pyodide, so it needs a network connection. `fixture.js` fails any test in which the page reports a script error.

The browser tests choose a free port. Set `PORT` to use a fixed one, or `LAB_URL` to test a deployed copy.

## Test driven development

Run `npm run test:watch` for continuous unit feedback. Start each change with a failing example. For session rules, add a case to `sessions.test.js` and run `node --test tests/sessions.test.js`. Confirm the failure matches the missing behavior. Implement the smallest change that passes, then refactor with the same tests running.

For user interactions, add a Playwright scenario in `browser/` and run `npm run test:browser -- --project=chrome --grep "scenario name"`. For new lessons, specify expected results and grading cases in the topic file and run `npm run test:unit`. Run `npm test` before sharing changes. Keep each regression test when the bug is fixed.
