// The page around the lessons: links, search, themes, screen sizes and accessibility.
import { AxeBuilder } from "@axe-core/playwright";
import { test, expect, button, findTopic, heading } from "./fixture.js";
import { topics } from "../../src/catalog.js";

const searchBox = page => page.getByRole("searchbox", { name: "Search topics" });
const views = [
  "#learn/comprehensions",
  "#learn/uv",
  "#learn/threads",
  `#learn/${topics.at(-1).id}`,
  "#review",
  "#practice",
  "#practice/read-slices",
  "#practice/second-pass",
  "#practice/write-config",
  "#test",
  "#playground",
];

for (const [link, title] of [
  ["", topics[0].title],
  ["#learn/deque", findTopic("deque").title],
  ["#learn/nonsense", topics[0].title],
  ["#review/slice-stop", "Review"],
  ["#practice", "Practice"],
  ["#practice/read-slices/2", "Read the slice"],
  ["#practice/read-slices/99", "Read the slice"],
  ["#test", "Test yourself"],
  ["#playground", "Playground"],
  ["#<img src=x>", topics[0].title],
]) {
  test(`the link ${link || "without a view"} opens "${title}"`, async ({ page }) => {
    await page.goto(`./${link}`);
    await expect(heading(page)).toHaveText(title.replaceAll("`", ""));
  });
}

test("a link can point to a part of a topic", async ({ page }) => {
  await page.goto("./#learn/lists/what-is-slow");
  await expect(page.getByRole("heading", { name: "What is slow?" })).toBeInViewport();
});

test("only the copy in Learning App links back to it", async ({ page, baseURL }) => {
  const home = page.getByRole("link", { name: "Learning App" });
  await page.goto("./");
  await expect(heading(page)).toBeVisible();
  await expect(home).toHaveCount(0);
  // The app serves the same files at /python/.
  await page.route("**/python/**", async route => {
    const url = route.request().url().replace("/python/", "/python-lab/");
    await route.fulfill({ response: await route.fetch({ url }) });
  });
  await page.goto(new URL("/python/", baseURL).href);
  await expect(heading(page)).toBeVisible();
  await expect(home).toHaveAttribute("href", "../");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test("every topic opens, and Back returns", { tag: "@live" }, async ({ page }) => {
  await page.goto("./");
  const list = page.getByRole("navigation", { name: "Topics" }).getByRole("link");
  await expect(list).toHaveCount(topics.length);
  for (const [index, topic] of topics.entries()) {
    await list.nth(index).click();
    await expect(heading(page)).toHaveText(topic.title.replaceAll("`", ""));
    await expect(list.nth(index)).toHaveAttribute("aria-current", "page");
  }
  await page.goBack();
  await expect(heading(page)).toHaveText(topics.at(-2).title);
  await expect(page).toHaveTitle(`${topics.at(-2).label} | Python Lab`);
});

test("/ searches everything, and Escape clears", async ({ page }) => {
  await page.goto("./#learn/values");
  await page.keyboard.press("/");
  await expect(searchBox(page)).toBeFocused();
  await searchBox(page).fill("most_common");
  const results = page.locator("#results .row");
  await expect(results.first()).toBeVisible();
  await searchBox(page).fill("zzzz");
  await expect(page.getByRole("heading", { name: "0 results" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(searchBox(page)).toHaveValue("");
  await expect(heading(page)).toBeVisible();

  for (const [query, kind, address] of [
    ["ragged", "Lesson", /#learn\/comprehensions\/flatten-a-ragged-matrix$/],
    ["bare", "Card", /#review\/keyword-only$/],
    ["read the slice", "Exercise", /#practice\/read-slices$/],
  ]) {
    await searchBox(page).fill(query);
    await results.filter({ hasText: kind }).first().click();
    await expect(page).toHaveURL(address);
    await expect(page.locator("#results")).toBeHidden();
  }
});

test("/ can be typed in the editor", async ({ page }) => {
  await page.goto("./#playground");
  const code = page.getByRole("textbox", { name: "Python code" });
  await code.fill("");
  await code.press("/");
  await expect(code).toHaveValue("/");
  await expect(code).toBeFocused();
});

test("the page follows the system and remembers an explicit theme", async ({ page }) => {
  const theme = page.getByRole("combobox", { name: "Color theme" });
  await page.goto("./");
  await expect(theme).toHaveValue("system");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(251, 250, 247)");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(20, 24, 32)");
  await theme.selectOption("light");
  await page.reload();
  await expect(theme).toHaveValue("light");
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(251, 250, 247)");
});

for (const theme of ["dark", "light"]) {
  test(`every view is accessible in the ${theme} theme`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.addInitScript(name => localStorage.setItem("python-lab:theme", name), theme);
    for (const link of views) {
      await page.goto(`./${link}`);
      await expect(heading(page)).toBeVisible();
      const { violations } = await new AxeBuilder({ page }).analyze();
      const found = violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`);
      expect(found, link).toEqual([]);
    }
  });
}

for (const width of [1280, 861, 700, 390, 320]) {
  test(`nothing scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    for (const link of views) {
      await page.goto(`./${link}`);
      await expect(heading(page)).toBeVisible();
      const extra = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(extra, link).toBe(0);
    }
  });
}

test("on a phone, the list of topics is folded", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./#learn/lists");
  const dicts = page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Dicts" });
  await expect(dicts).toBeHidden();
  await page.locator(".topics summary").click();
  await dicts.click();
  await expect(heading(page)).toHaveText(findTopic("dicts").title);
});

test("the list of topics comes back when the window grows", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("./#learn/lists");
  const dicts = page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Dicts" });
  await expect(dicts).toBeHidden();
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(dicts).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(dicts).toBeHidden();
});

test("the end of each lesson leads to the next one", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`./#learn/${topics[0].id}`);
  const end = page.locator(".lesson-end");
  for (const topic of topics.slice(1)) {
    await end.getByRole("link", { name: `Next topic: ${topic.label}`, exact: true }).click();
    await expect(heading(page)).toHaveText(topic.title.replaceAll("`", ""));
    await expect(heading(page)).toBeFocused();
    await expect(heading(page)).toBeInViewport();
  }
  await expect(end).toContainText("That was the last topic.");
  await end.getByRole("link", { name: "Take a test" }).click();
  await expect(heading(page)).toHaveText("Test yourself");
});

test("the page works when storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new Error("Blocked");
      },
    });
  });
  await page.goto("./#practice/read-slices");
  await button(page, "Show answer").click();
  await page.getByRole("link", { name: "All exercises" }).click();
  await expect(page.locator(".row", { hasText: "Read the slice" })).toContainText("Missed");
});

test("damaged progress is replaced instead of breaking the page", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("python-lab:progress", '{"version":1,"cards":[],"answers":null}');
    localStorage.setItem("python-lab:test", '{"questions":[{"id":"gone","version":0}]}');
  });
  for (const link of ["#review", "#practice", "#test"]) {
    await page.goto(`./${link}`);
    await expect(heading(page)).toBeVisible();
  }
});

test("progress can be deleted from the guide", async ({ page }) => {
  await page.goto("./#practice/read-slices");
  await button(page, "Show answer").click();
  await expect(page.locator("#due")).toHaveText("1");
  await button(page, "New here? How to use this page").click();
  page.once("dialog", dialog => dialog.accept());
  await button(page, "Delete it").click();
  await expect(page.locator("#due")).toBeEmpty();
});

test("the skip link leads to the heading", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari doesn't Tab to links by default.");
  await page.goto("./");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(heading(page)).toBeFocused();
});

const tooltip = page => page.getByRole("tooltip");

test("a tip opens on hover, stays after a click and closes with Escape", async ({ page }) => {
  await page.goto("./#learn/comprehensions");
  const phrase = page.getByRole("button", { name: "runs last" });
  await expect(tooltip(page)).toHaveCount(0);

  await phrase.hover();
  await expect(tooltip(page)).toContainText("never divides by zero");
  await expect(phrase).toHaveAttribute("aria-expanded", "true");
  await tooltip(page).hover(); // The mouse can go into the box.
  await expect(tooltip(page)).toBeVisible();
  await page.mouse.move(0, 0);
  await expect(tooltip(page)).toHaveCount(0);

  await phrase.click();
  await page.mouse.move(0, 0);
  await expect(tooltip(page)).toBeVisible();
  await phrase.click();
  await expect(tooltip(page)).toHaveCount(0);
  await expect(phrase).toHaveAttribute("aria-expanded", "false");

  await phrase.press("Enter");
  await expect(tooltip(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(tooltip(page)).toHaveCount(0);

  await phrase.click();
  await heading(page).click();
  await expect(tooltip(page)).toHaveCount(0);
});

test("a tip that was clicked stays while the page scrolls, until its phrase is gone", async ({
  page,
}) => {
  await page.setViewportSize({ width: 800, height: 500 });
  await page.goto("./#learn/comprehensions");
  const phrase = page.getByRole("button", { name: "runs last" });
  await phrase.click();
  // Another phrase can move under the mouse.
  await page.getByRole("button", { name: "at the front" }).dispatchEvent("pointerover", {
    pointerType: "mouse",
  });
  await expect(tooltip(page)).toContainText("never divides by zero");
  await phrase.evaluate(button => button.scrollIntoView({ block: "start" }));
  await expect(tooltip(page)).toBeInViewport({ ratio: 1 });
  await phrase.evaluate(button => button.scrollIntoView({ block: "end" }));
  await expect(tooltip(page)).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(tooltip(page)).toHaveCount(0);
  await expect(phrase).toHaveAttribute("aria-expanded", "false");
});

test("a tip opens when the keyboard reaches its phrase", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari doesn't Tab to buttons by default.");
  await page.goto("./#learn/comprehensions");
  await page.getByRole("button", { name: "at the front" }).focus();
  await page.keyboard.press("Shift+Tab");
  await expect(page.getByRole("button", { name: "runs last" })).toBeFocused();
  await expect(tooltip(page)).toContainText("never divides by zero");
  await page.keyboard.press("Tab");
  await expect(tooltip(page)).toContainText("Nothing is dropped");
  await expect(tooltip(page)).toHaveCount(1);
});

test.describe("with a touch screen", () => {
  test.use({ hasTouch: true });

  test("a tap opens and closes a tip", async ({ page }) => {
    await page.goto("./#learn/comprehensions");
    const phrase = page.getByRole("button", { name: "runs last" });
    await phrase.tap();
    await expect(tooltip(page)).toBeVisible();
    await phrase.tap();
    await expect(tooltip(page)).toHaveCount(0);
    await phrase.tap();
    await heading(page).tap();
    await expect(tooltip(page)).toHaveCount(0);
  });
});

test("every open tip stays on a 320px screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("./#learn/comprehensions");
  const phrases = page.locator(".tip-btn");
  await expect(phrases.first()).toBeVisible();
  for (const phrase of await phrases.all()) {
    await phrase.click();
    await expect(tooltip(page)).toBeVisible();
    const { left, right, extra } = await tooltip(page).evaluate(box => ({
      ...box.getBoundingClientRect().toJSON(),
      extra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    }));
    expect(extra).toBe(0);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(320);
    await page.keyboard.press("Escape");
  }
});

for (const theme of ["dark", "light"]) {
  test(`an open tip is accessible in the ${theme} theme`, async ({ page }) => {
    await page.addInitScript(name => localStorage.setItem("python-lab:theme", name), theme);
    await page.goto("./#learn/comprehensions");
    await page.getByRole("button", { name: "not a tuple" }).click();
    await expect(tooltip(page)).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations.map(({ id, nodes }) => `${id}: ${nodes[0].html}`)).toEqual([]);
  });
}
