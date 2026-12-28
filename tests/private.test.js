// This repo is public, so no tracked file may contain personal details or keys.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const lab = fileURLToPath(new URL("..", import.meta.url));

const privatePatterns = {
  "a Notion address": /notion\.(so|com|site)\//i,
  "an email address": /[\w.+-]+@[\w-]+\.[a-z]{2,}/i,
  "a folder on someone's computer": /\/(Users|home)\/\w+/,
  "a key or token": /\b(sk-|ghp_|github_pat_|AKIA)\w{10,}/,
};

const findPrivateText = text =>
  Object.keys(privatePatterns).filter(what => privatePatterns[what].test(text));

test("no file contains private text", () => {
  const listed = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { cwd: lab, encoding: "utf8" },
  );
  const files = listed.split("\0").filter(file => file && existsSync(`${lab}/${file}`));
  assert.ok(files.includes("index.html"));
  const problems = files.flatMap(file =>
    findPrivateText(readFileSync(`${lab}/${file}`, "utf8")).map(what => `${file}: ${what}`),
  );
  assert.deepEqual(problems, []);
});

test("private text is recognized", () => {
  // Joined here so that this file passes its own check.
  assert.deepEqual(findPrivateText(["https://notion", "so/page"].join(".")), ["a Notion address"]);
  assert.deepEqual(findPrivateText(["someone", "example.com"].join("@")), ["an email address"]);
  assert.deepEqual(findPrivateText(["", "Users", "someone"].join("/")), [
    "a folder on someone's computer",
  ]);
  assert.deepEqual(findPrivateText("ghp_" + "a".repeat(20)), ["a key or token"]);
  assert.deepEqual(findPrivateText("import { test } from '@playwright/test'"), []);
});
