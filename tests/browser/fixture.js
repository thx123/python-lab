import { test as base, expect } from "@playwright/test";
import { findExercise, findTopic } from "../../src/catalog.js";

// Every test also fails if the page reports a script error. A test that breaks the network on
// purpose adds the errors that it expects to allowedErrors.
//
// Tests tagged @live also run on the public site after it is published. Keep them few: each one
// loads the whole page again, and GitHub Pages turns away a computer that asks too often.
export const test = base.extend({
  allowedErrors: async ({}, use) => use([]),
  page: async ({ page, allowedErrors }, use) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    page.on("console", message => {
      if (message.type() === "error") errors.push(message.text());
    });
    await use(page);
    const unexpected = errors.filter(error => !allowedErrors.some(allowed => allowed.test(error)));
    expect(unexpected, "script errors on the page").toEqual([]);
  },
});

export { expect, findExercise, findTopic };

// The first run downloads Python, which can take a while.
export const pythonTimeout = { timeout: 60_000 };

export const heading = page => page.locator("#view h2").first();
export const editor = page => page.getByRole("textbox", { name: "Python code" });
export const output = page => page.getByLabel("Output", { exact: true });
export const status = page => page.locator(".editor .status");
export const button = (page, name) => page.getByRole("button", { name, exact: true });

export async function runCode(page, code) {
  await editor(page).fill(code);
  await button(page, "Run").click();
}

export const savedProgress = page =>
  page.evaluate(() => JSON.parse(localStorage.getItem("python-lab:progress")));
