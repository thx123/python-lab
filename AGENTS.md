# Python Lab

A Python learning lab in plain HTML, CSS and JavaScript modules, served by GitHub Pages from the root of `main`: https://thx123.github.io/python-lab/

* This repo is **public**. Never add personal details or private files.
* This is the only source of the lab, with its tests. Work on a branch, run `npm test`, and open a pull request.
* Merging to `main` updates the live site. Every tracked file is served there, including tests.
* [Learning App](https://github.com/thx123/learning-app) serves an unchanged copy at `/python/`. Only there, the page links back to the app.
* The page must keep working with no build step and no server. The only thing it loads from elsewhere is Pyodide, at the version in `src/runtime/config.js`.
