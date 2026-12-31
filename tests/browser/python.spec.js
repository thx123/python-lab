// Runs real Python, from the same address as the public page.
import { findExercise } from "../../src/catalog.js";
import {
  test,
  expect,
  button,
  editor,
  heading,
  output,
  pythonTimeout,
  runCode,
  status,
} from "./fixture.js";

test.describe.configure({ timeout: 120_000 });

test.beforeEach(async ({ page }) => {
  await page.goto("./#playground");
});

test("Python loads only when code runs", { tag: "@live" }, async ({ page }) => {
  const requests = [];
  page.on("request", request => requests.push(request.url()));
  for (const link of ["#learn/lists", "#review", "#practice/read-slices", "#test", "#playground"]) {
    await page.goto(`./${link}`);
    await expect(heading(page)).toBeVisible();
  }
  expect(requests.filter(url => url.includes("pyodide"))).toEqual([]);

  await runCode(page, "import sys\nprint(sys.version_info[:2], sum(n * n for n in range(1001)))");
  await expect(output(page)).toHaveText("(3, 14) 333833500", pythonTimeout);
  await expect(status(page)).toHaveText("Finished.");
});

test("errors show the learner's own lines, and the next run starts fresh", async ({ page }) => {
  await runCode(page, "x = 1\nprint('before')\nprint({}['key'])");
  await expect(output(page)).toContainText("KeyError: 'key'", pythonTimeout);
  await expect(output(page)).toContainText(
    'before\nTraceback (most recent call last):\n  File "main.py", line 3',
  );
  await expect(output(page)).not.toContainText("harness");
  await expect(status(page)).toHaveText("Stopped with an error.");

  await runCode(page, "print('x' in globals())");
  await expect(output(page)).toHaveText("False");
  await runCode(page, "def broken(:");
  await expect(output(page)).toContainText("SyntaxError");
  await runCode(page, "raise SystemExit");
  await expect(output(page)).toContainText("SystemExit");
});

test("endless recursion is reported, and Python works afterwards", async ({
  page,
  browserName,
  allowedErrors,
}) => {
  await runCode(page, "def f(): f()\nf()");
  if (browserName === "webkit" && process.platform === "darwin") {
    // On a Mac, Safari's own stack runs out first, which breaks Python and restarts it. The Linux
    // build of its engine, used in CI, has more room, so Python reports the error itself.
    allowedErrors.push(/Pyodide|fatal error|call stack|most recent call|File "<exec>"/);
    await expect(status(page)).toContainText("Python ran out of room", pythonTimeout);
  } else {
    await expect(output(page)).toContainText("RecursionError", pythonTimeout);
  }
  await runCode(page, "print('fine')");
  await expect(output(page)).toHaveText("fine", pythonTimeout);
});

test("an endless loop is stopped, keeps its output and doesn't freeze the page", async ({
  page,
}) => {
  await runCode(page, "print('started')\nwhile True:\n    pass");
  await expect(status(page)).toHaveText("Running…", pythonTimeout);
  await expect(output(page)).toHaveText("started");
  // The page still responds while the loop runs.
  await page.getByRole("searchbox", { name: "Search topics" }).fill("counter");
  await expect(page.locator("#results")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(status(page)).toContainText("Stopped after 5 seconds", { timeout: 15_000 });
  await expect(output(page)).toHaveText("started");

  await runCode(page, "print('works again')");
  await expect(output(page)).toHaveText("works again", pythonTimeout);
});

test("async code runs, and prints while it waits", async ({ page }) => {
  await page.goto("./#playground");
  await runCode(
    page,
    `import asyncio

async def main():
    async with asyncio.TaskGroup() as group:
        group.create_task(say("second", 1))
        group.create_task(say("first", 0.1))

async def say(word, seconds):
    await asyncio.sleep(seconds)
    print(word)

asyncio.run(main())`,
  );
  await expect(output(page)).toHaveText("first\nsecond", pythonTimeout);
  await expect(status(page)).toHaveText("Finished.");
});

test("code that a browser can't run has no Try it", async ({ page }) => {
  await page.goto("./#learn/threads");
  const example = page.locator(".example").first();
  await expect(example).toContainText("Python on your computer");
  await expect(example.getByRole("button")).toHaveCount(0);
});

test("tests in a lesson run with pytest, and can be changed", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("./#learn/testing");
  const example = page.locator(".example").first();
  await example.getByRole("button", { name: "Try it" }).click();
  await expect(output(page)).toContainText("2 passed", pythonTimeout);
  const code = await editor(page).inputValue();
  await editor(page).fill(code.replace("count * 3", "count + 1"));
  await button(page, "Run").click();
  await expect(output(page)).toContainText("assert 1 == 0", pythonTimeout);
  await expect(output(page)).toContainText("1 failed, 1 passed");
});

test("Stop ends a program, and Python works afterwards", async ({ page }) => {
  await runCode(page, "print('hi')\nwhile True: pass");
  await expect(output(page)).toHaveText("hi", pythonTimeout);
  await button(page, "Stop").click();
  await expect(status(page)).toHaveText("Stopped.");
  await expect(button(page, "Run")).toBeFocused();
  await runCode(page, "print(6 * 7)");
  await expect(output(page)).toHaveText("42", pythonTimeout);
});

test("long output is cut", async ({ page }) => {
  await runCode(page, "for n in range(100_000):\n    print(n)");
  await expect(output(page)).toContainText("output cut at 10,000 characters", pythonTimeout);
  const text = await output(page).textContent();
  expect(text.length).toBeLessThan(10_100);
  expect(text.startsWith("0\n1\n2\n")).toBe(true);
});

test("restarting Python undoes changes to modules", async ({ page }) => {
  await runCode(page, "import math\nmath.pi = 3\nopen('kept.txt', 'w').close()");
  await expect(status(page)).toHaveText("Finished. Nothing was printed.", pythonTimeout);
  const look = "import math, os\nprint(math.pi == 3, os.path.exists('kept.txt'))";
  await runCode(page, look);
  await expect(output(page)).toHaveText("True True");
  await button(page, "Restart Python").click();
  await runCode(page, look);
  await expect(output(page)).toHaveText("False False", pythonTimeout);
});

test("a package downloads when code imports it", { tag: "@live" }, async ({ page }) => {
  await runCode(page, "from sortedcontainers import SortedList\nprint(SortedList([3, 1, 2]))");
  await expect(output(page)).toHaveText("SortedList([1, 2, 3])", pythonTimeout);
});

test("output is shown as text, never as HTML", async ({ page }) => {
  await runCode(page, "print('<img src=x onerror=alert(1)><b>bold</b>')");
  await expect(output(page)).toHaveText("<img src=x onerror=alert(1)><b>bold</b>", pythonTimeout);
  await expect(output(page).locator("*")).toHaveCount(0);
});

test("leaving the view stops the program", async ({ page }) => {
  await runCode(page, "print('on')\nwhile True: pass");
  await expect(output(page)).toHaveText("on", pythonTimeout);
  await page.getByRole("link", { name: "Review" }).first().click();
  await expect(heading(page)).toHaveText("Review");
  await page.goBack();
  await runCode(page, "print('back')");
  await expect(output(page)).toHaveText("back", pythonTimeout);
});

test("when Python can't load, quizzes work and running can be tried again", async ({
  page,
  context,
  allowedErrors,
}) => {
  allowedErrors.push(/pyodide|Failed to load resource|import|access control|CORS|Cross-Origin/i);
  await context.route("https://cdn.jsdelivr.net/**", route => route.abort());
  await button(page, "Run").click();
  await expect(status(page)).toContainText("Python could not load", { timeout: 30_000 });

  await page.goto("./#practice/write-flatten");
  await editor(page).fill(findExercise("write-flatten").versions[0].solution);
  await button(page, "Check answer").click();
  await expect(page.locator(".feedback")).toContainText("Python could not check this", {
    timeout: 30_000,
  });
  await page.goto("./#practice/read-slices");
  await page.getByRole("radio", { name: "[20, 30, 40]", exact: true }).check();
  await button(page, "Check answer").click();
  await expect(page.locator(".feedback")).toContainText("Right.");

  await context.unroute("https://cdn.jsdelivr.net/**");
  await page.goto("./#playground");
  await runCode(page, "print('online')");
  await expect(output(page)).toHaveText("online", pythonTimeout);
});

test("the editor's keys indent, run and let go", async ({ page }) => {
  await editor(page).fill("");
  await editor(page).pressSequentially("for n in range(2):\nprint(n)");
  await expect(editor(page)).toHaveValue("for n in range(2):\n    print(n)");
  await editor(page).press("Shift+Tab");
  await expect(editor(page)).toHaveValue("for n in range(2):\nprint(n)");
  // The Home key doesn't move the caret in every browser on a Mac.
  await editor(page).evaluate(area => area.setSelectionRange(19, 19));
  await editor(page).press("Tab");
  await expect(editor(page)).toHaveValue("for n in range(2):\n    print(n)");
  await editor(page).press("Control+Enter");
  await expect(output(page)).toHaveText("0\n1", pythonTimeout);

  await editor(page).press("Escape");
  await editor(page).press("Tab");
  await expect(editor(page)).not.toBeFocused();
});

test("the code is still there after a reload, until it is reset", async ({ page }) => {
  const original = await editor(page).inputValue();
  await editor(page).fill("print('mine')");
  await page.reload();
  await expect(editor(page)).toHaveValue("print('mine')");
  await button(page, "Reset code").click();
  await expect(editor(page)).toHaveValue(original);
  await page.reload();
  await expect(editor(page)).toHaveValue(original);
});
