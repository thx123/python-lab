// Learn, Review, Practice and Test, used the way a learner would.
import {
  test,
  expect,
  button,
  editor,
  findExercise,
  findTopic,
  heading,
  output,
  pythonTimeout,
  savedProgress,
} from "./fixture.js";

const feedback = page => page.locator(".feedback");
const card = page => page.locator(".deck .card");

test("Learn runs an example and lets the learner change it", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("./#learn/comprehensions");
  await button(page, "Try it").first().click();
  const [idea] = findTopic("comprehensions").ideas;
  await expect(output(page)).toHaveText(idea.output, pythonTimeout);
  await editor(page).fill("print([n for n in range(3)])");
  await button(page, "Run").click();
  await expect(output(page)).toHaveText("[0, 1, 2]");
});

test("Close brings the original example back", async ({ page }) => {
  await page.goto("./#learn/values");
  const [idea] = findTopic("values").ideas;
  const example = page.locator(".example").first();
  const tryIt = example.getByRole("button", { name: "Try it" });
  await tryIt.click();
  await editor(page).fill("while True: pass");
  await button(page, "Close").click(); // Even while Python loads or runs.
  await expect(editor(page)).toHaveCount(0);
  await expect(tryIt).toBeFocused();
  await expect(example.locator(".listing")).toHaveText(idea.code);
  await expect(example.locator(".output pre")).toHaveText(idea.output);

  await tryIt.click();
  await expect(editor(page)).toHaveValue(idea.code);
  await expect(output(page)).toHaveText(idea.output, pythonTimeout);
});

test("a trace steps forward and back", async ({ page }) => {
  await page.goto("./#learn/values");
  const trace = page.locator(".trace");
  const rows = trace.locator("tbody tr");
  await expect(trace).toContainText("Step 1 of 4");
  await expect(rows).toHaveText(["a[1]", "b[1]"]);
  await button(page, "Next step").click();
  await expect(rows).toHaveText(["a[1, 2]", "b[1, 2]"]);
  await expect(trace.locator(".now")).toContainText("b.append(2)");
  await button(page, "Previous step").click();
  await expect(trace).toContainText("Step 1 of 4");
  await expect(button(page, "Next step")).toBeFocused();
});

test("a missed prediction can be retried, and the first try stays a miss", async ({ page }) => {
  await page.goto("./#practice/read-slices");
  await button(page, "Check answer").click();
  await expect(feedback(page)).toHaveText("Choose an answer first.");
  await button(page, "Hint").click();
  await expect(page.locator(".hints li")).toHaveCount(1);

  await page.getByRole("radio", { name: "[20, 30]", exact: true }).check();
  await button(page, "Check answer").click();
  await expect(feedback(page)).toContainText("Not yet.");
  await expect(page.locator(".explanation")).toBeHidden();
  await expect(page.getByRole("link", { name: /^Review/ }).first()).toContainText("1");

  await button(page, "Try again").click();
  await page.getByRole("radio", { name: "[20, 30, 40]", exact: true }).check();
  await button(page, "Check answer").click();
  await expect(feedback(page)).toContainText("Right.");
  await expect(page.locator(".explanation")).toContainText("stops before the last item");
  expect((await savedProgress(page)).answers["read-slices"]).toEqual({
    first: false,
    latest: true,
    tries: 2,
  });

  await page.getByRole("link", { name: "Try a variation" }).click();
  await expect(page).toHaveURL(/#practice\/read-slices\/2$/);
  await expect(page.locator(".question")).toContainText("x[::-2]");
});

test("a bug can be found on any line that would fix it", async ({ page }) => {
  await page.goto("./#practice/second-pass");
  for (const [line, result] of [
    [1, "Not yet."],
    [4, "Right."],
  ]) {
    await page
      .locator(".line")
      .nth(line - 1)
      .click();
    await button(page, "Check answer").click();
    await expect(feedback(page)).toContainText(result);
    if (result === "Not yet.") await button(page, "Try again").click();
  }
  await expect(page.locator(".explanation")).toContainText(
    "You could fix it on line 3 or 4 instead.",
  );
});

test("a click selects a gap, and code with gaps isn't graded", async ({ page }) => {
  await page.goto("./#practice/write-average");
  await button(page, "Check answer").click();
  await expect(feedback(page)).toHaveText("Fill every gap first. There is a ___ on line 1.");
  expect((await savedProgress(page))?.answers["write-average"]).toBeUndefined();

  const code = editor(page);
  const selected = () =>
    code.evaluate(area => area.value.slice(area.selectionStart, area.selectionEnd));
  const clickAt = position =>
    code.evaluate((area, caret) => {
      area.focus();
      area.setSelectionRange(caret, caret);
      area.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    }, position);
  const text = await code.inputValue();
  await clickAt(text.indexOf("___") + 1);
  expect(await selected()).toBe("___");
  await page.keyboard.type("*numbers");
  await expect(code).toHaveValue(text.replace("___", "*numbers"));
  await clickAt(0);
  expect(await selected()).toBe("");

  // The button goes from gap to gap, and leaves longer names alone.
  await code.fill(`a___b = 1\nx = ___\ny = ___\n${"z".repeat(300)}`);
  for (const line of [2, 3, 2]) {
    await button(page, "Next gap").click();
    await expect(code).toBeFocused();
    expect(await selected()).toBe("___");
    const before = await code.evaluate(area => area.value.slice(0, area.selectionStart));
    expect(before.split("\n")).toHaveLength(line);
    expect(await code.evaluate(area => area.scrollLeft)).toBe(0); // The gap is in view.
  }
});

test("a result counts only for the code that was checked", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("./#practice/write-average");
  const { solution } = findExercise("write-average").versions[0];
  const slow = `${solution}\nimport time\ntime.sleep(1)`;
  await editor(page).fill(slow);
  await button(page, "Run").click();
  await button(page, "Check answer").click(); // Takes the place of the run.
  await expect(page.locator(".editor .status")).toHaveText("Running…", pythonTimeout);
  await expect(button(page, "Stop")).toBeVisible();
  await editor(page).fill("broken");
  await expect(feedback(page)).toContainText("The code changed during the check", pythonTimeout);
  expect((await savedProgress(page))?.answers["write-average"]).toBeUndefined();

  await editor(page).fill(slow);
  await button(page, "Check answer").click();
  await button(page, "Stop").click();
  await expect(feedback(page)).toHaveText("Stopped, so nothing was recorded.");
  expect((await savedProgress(page))?.answers["write-average"]).toBeUndefined();
});

test("filled code is graded by running it", { tag: "@live" }, async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("./#practice/write-flatten");
  await editor(page).fill("def flatten(matrix):\n    pass");
  await button(page, "Check answer").click();
  await expect(page.locator(".checks li")).toHaveCount(3, pythonTimeout);
  await expect(page.locator(".checks li").first()).toContainText("Got None");

  // Right for the example, wrong for an empty matrix.
  await editor(page).fill("def flatten(matrix):\n    return [1, 2, 3, 4, 5, 6]");
  await button(page, "Check answer").click();
  await expect(page.locator(".checks li.right")).toHaveCount(1);
  await expect(feedback(page)).toContainText("Not yet.");

  await editor(page).fill(findExercise("write-flatten").versions[0].solution);
  await page.reload(); // The code is kept.
  await button(page, "Check answer").click();
  await expect(feedback(page)).toContainText("Right.", pythonTimeout);
  await expect(page.locator(".checks li.right")).toHaveCount(3);
  await page.goto("./#learn/comprehensions");
  await expect(page.locator(".row", { hasText: "Flatten and filter" })).toContainText("Solved");
});

test("an answer prints something when you run it", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("./#practice/shared-default");
  await button(page, "Show answer").click();
  const answer = page.locator(".runnable");
  await answer.getByRole("button", { name: "Try it" }).click();
  await expect(answer.locator("pre")).toHaveText("['a']\n['b']", pythonTimeout);
});

test("a variation can have its own hints", async ({ page }) => {
  await page.goto("./#practice/write-chunks");
  await button(page, "Hint").click();
  await expect(page.locator(".hints li")).toContainText("the start of one piece");
  await page.getByRole("link", { name: "Variation 1" }).click();
  await button(page, "Hint").click();
  await expect(page.locator(".hints li")).toContainText("Cut the list at n.");
  await expect(button(page, "Hint")).toBeHidden();
});

test("looking at the answer first counts as a miss", async ({ page }) => {
  await page.goto("./#practice/merge-order");
  await button(page, "Show answer").click();
  await expect(feedback(page)).toContainText("Recorded as a miss");
  await expect(page.locator(".solution")).toContainText("{'x': 1, 'y': 3, 'z': 4}");
  expect((await savedProgress(page)).answers["merge-order"].first).toBe(false);
});

test("after a topic's last exercise, the next lesson comes first", async ({ page }) => {
  await page.goto("./#practice/truthy-default");
  await button(page, "Show answer").click();
  const onward = page.locator(".onward");
  await expect(onward.getByRole("link", { name: /^Learn next/ })).toHaveCount(0);
  await onward.getByRole("link", { name: /^Next: / }).click();
  await button(page, "Show answer").click();
  await expect(onward.getByRole("link", { name: /^Next: / })).toBeVisible();
  await onward.getByRole("link", { name: "Learn next: Functions" }).click();
  await expect(heading(page)).toHaveText(findTopic("functions").title);
});

test("the practice list filters and shows progress", async ({ page }) => {
  await page.goto("./#practice/read-slices");
  await button(page, "Show answer").click();
  await page.getByRole("link", { name: "All exercises" }).click();
  await page.getByLabel("Status").selectOption("missed");
  await expect(page.locator(".list .row")).toHaveCount(1);
  await expect(page.locator(".list .row")).toContainText("Missed");
  await page.getByRole("link", { name: "Retry a miss" }).click();
  await expect(heading(page)).toHaveText("Read the slice");
});

test("review cards come back after 1, 3, 7 and 21 days, missed ones first", async ({ page }) => {
  const start = new Date(2026, 5, 1, 9);
  const dayMs = 24 * 60 * 60 * 1000;
  await page.clock.install({ time: start });
  await page.goto("./#review/slice-stop");
  let day = 0;
  for (const [index, wait] of [1, 3, 7, 21].entries()) {
    await expect(card(page)).toContainText("items[1:3]");
    await button(page, "Show answer").click();
    await expect(card(page)).toContainText(index === 0 ? "tomorrow" : `in ${wait} days`);
    await button(page, "Knew it").click();

    // The day before, it isn't due. On the day, it comes before every new card.
    await page.clock.setFixedTime(new Date(start.getTime() + (day + wait - 1) * dayMs));
    await page.goto("./#review");
    await page.reload();
    await expect(page.locator(".counts")).toContainText("0 due");
    day += wait;
    await page.clock.setFixedTime(new Date(start.getTime() + day * dayMs));
    await page.reload();
    await expect(page.locator(".counts")).toContainText("1 due");
  }

  // Miss a new card. It comes before the due one next time.
  await page.goto("./#review/empty-set");
  await button(page, "Show answer").click();
  await button(page, "Missed it").click();
  await page.goto("./#review");
  await page.reload();
  await expect(page.locator(".counts")).toContainText("1 missed");
  await expect(card(page)).toContainText("empty set");
});

test("cards can be searched and filtered", async ({ page }) => {
  await page.goto("./#review");
  await page.getByRole("searchbox", { name: "Search cards" }).fill("extendleft");
  await expect(page.locator(".card-list li")).toHaveCount(1);
  await expect(card(page)).toContainText("extendleft");
  await page.getByRole("searchbox", { name: "Search cards" }).fill("");
  await page.getByRole("combobox", { name: "Topic" }).selectOption("chainmap");
  await expect(page.locator(".card-list li")).toHaveCount(findTopic("chainmap").cards.length);
  await page.getByRole("searchbox", { name: "Search cards" }).fill("zzzz");
  await expect(page.getByText("No cards match.")).toBeVisible();
});

test("a review round repeats a miss at its end", async ({ page }) => {
  await page.goto("./#review");
  await page.getByRole("combobox", { name: "Topic" }).selectOption("chainmap");
  const first = await card(page).locator(".front").innerText();
  await button(page, "Show answer").click();
  await button(page, "Missed it").click();
  for (let left = 3; left > 0; left--) {
    await expect(card(page)).toContainText(new RegExp(`${left} cards? left`, "i"));
    if (left === 1) await expect(card(page).locator(".front")).toHaveText(first);
    await button(page, "Show answer").click();
    await button(page, "Knew it").click();
  }
  await expect(card(page)).toContainText("You knew 3 and missed 1.");
});

// Answers the current test question. The page doesn't say which exercise it is, so this looks at
// the saved test.
async function answerQuestion(page, rightly) {
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("python-lab:test")));
  const { id, version } = saved.questions[saved.position];
  const { kind, choices, line } = findExercise(id).versions[version];
  if (!rightly) return button(page, "I don’t know").click();
  if (kind === "debug")
    await page
      .locator(".line")
      .nth(line - 1)
      .click();
  else await page.locator(".choice", { has: page.getByText(choices[0], { exact: true }) }).click();
  await page.getByRole("button", { name: /^Submit/ }).click();
}

test("a test gives a score by topic, and a retry keeps the first score", async ({ page }) => {
  await page.goto("./#test");
  await page.getByLabel("Questions").selectOption("5");
  await button(page, "Start test").click();
  for (let number = 1; number <= 5; number++) {
    await expect(page.getByText(`Test: question ${number} of 5`)).toBeVisible();
    if (number === 3) await page.reload(); // The test goes on where it was.
    await answerQuestion(page, number > 2);
  }
  await expect(heading(page)).toHaveText("You got: 3 of 5");
  await expect(page.locator(".scores tbody tr")).toHaveCount(5);
  await page.locator(".card-list summary").first().click();
  await expect(page.locator(".card-list .explanation").first()).not.toBeEmpty();

  await button(page, "Retry what you missed").click();
  for (let number = 1; number <= 2; number++) {
    await expect(page.getByText(`Retry: question ${number} of 2`)).toBeVisible();
    await answerQuestion(page, true);
  }
  await expect(heading(page)).toHaveText("Retry: 2 of 2");
  await expect(page.getByText("Your first score stays 3 of 5.")).toBeVisible();

  const { tests, answers } = await savedProgress(page);
  expect(tests).toHaveLength(1);
  expect(tests[0]).toMatchObject({ right: 3, total: 5, retry: [2, 2] });
  expect(Object.values(answers).filter(answer => answer.first)).toHaveLength(3);
  expect(Object.values(answers).filter(answer => answer.latest)).toHaveLength(5);

  await button(page, "New test").click();
  await expect(page.getByRole("row", { name: /3 of 5 2 of 2/ })).toBeVisible();
});

test("a test can include written code", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("./#test");
  await page.getByRole("combobox", { name: "Topics" }).selectOption("deque");
  await page.getByLabel("Include filling gaps in code").check();
  await page.getByLabel("Questions").selectOption("5");
  await button(page, "Start test").click();
  for (let number = 1; number <= 4; number++) {
    await expect(page.getByText(`question ${number} of 4`)).toBeVisible();
    if (!(await editor(page).isVisible())) {
      await answerQuestion(page, true);
      continue;
    }
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("python-lab:test")));
    const { id, version } = saved.questions[saved.position];
    await editor(page).fill(findExercise(id).versions[version].solution);
    await page.getByRole("button", { name: /^Submit/ }).click();
    const done = number === 4 ? "You got" : `question ${number + 1} of 4`;
    await expect(page.locator("#view")).toContainText(done, pythonTimeout);
  }
  await expect(heading(page)).toHaveText("You got: 4 of 4");
});

test("the guide starts a trace that can be replayed", async ({ page }) => {
  await page.goto("./");
  await page.locator(".help").click();
  await page.locator("#guide a").click();
  await expect(page).toHaveURL(/#learn\/comprehensions$/);
  await button(page, "Next step").click();
  await expect(page.locator(".trace")).toContainText("Step 2 of");
  await button(page, "Reset trace").click();
  await expect(page.locator(".trace")).toContainText("Step 1 of");
});
