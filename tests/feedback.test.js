// Unit tests for "Suggest a fix" links, giscus settings and theme mapping.
import assert from "node:assert/strict";
import { test } from "node:test";
import { giscus, siteUrl } from "../src/feedback-config.js";
import {
  commentsEnabled,
  giscusDataset,
  giscusTheme,
  issueUrl,
  topicUrl,
} from "../src/feedback.js";

test("feedback config points to the public repo with Announcements", () => {
  assert.equal(siteUrl, "https://thx123.github.io/python-lab/");
  assert.equal(giscus.repo, "thx123/python-lab");
  assert.equal(giscus.repoId, "R_kgDOWi73pw");
  assert.equal(giscus.category, "Announcements");
  assert.equal(typeof giscus.categoryId, "string");
});

test("commentsEnabled depends on a non-empty categoryId", () => {
  assert.equal(commentsEnabled({ ...giscus, categoryId: "DIC_test" }), true);
  assert.equal(commentsEnabled({ ...giscus, categoryId: "" }), false);
  assert.equal(commentsEnabled({ ...giscus, categoryId: "   " }), false);
});

test("issueUrl builds a public GitHub issue link for the topic", () => {
  const url = new URL(issueUrl({ title: "Lists and slices", hash: "learn/lists" }));
  assert.equal(url.origin, "https://github.com");
  assert.equal(url.pathname, "/thx123/python-lab/issues/new");
  assert.equal(url.searchParams.get("title"), "Fix: Lists and slices");
  const body = url.searchParams.get("body");
  assert.ok(body.includes("https://thx123.github.io/python-lab/#learn/lists"));
  assert.ok(body.includes("What should change?"));
  assert.ok(!body.includes("localhost"));
});

test("topicUrl strips any leading hash", () => {
  assert.equal(
    topicUrl("https://thx123.github.io/python-lab/", "#learn/dicts"),
    "https://thx123.github.io/python-lab/#learn/dicts",
  );
  assert.equal(
    topicUrl("https://thx123.github.io/python-lab/", "learn/dicts"),
    "https://thx123.github.io/python-lab/#learn/dicts",
  );
});

test("giscusTheme maps system, light and dark", () => {
  assert.equal(giscusTheme("light"), "light");
  assert.equal(giscusTheme("dark"), "dark");
  assert.equal(giscusTheme("system"), "preferred_color_scheme");
  assert.equal(giscusTheme(""), "preferred_color_scheme");
  assert.equal(giscusTheme(undefined), "preferred_color_scheme");
});

test("giscusDataset sets specific mapping, strict mode, reactions and input position", () => {
  const config = { ...giscus, categoryId: "DIC_test" };
  const data = giscusDataset({ config, term: "learn/comprehensions", theme: "system" });
  assert.deepEqual(data, {
    repo: "thx123/python-lab",
    repoId: "R_kgDOWi73pw",
    category: "Announcements",
    categoryId: "DIC_test",
    mapping: "specific",
    term: "learn/comprehensions",
    strict: "1",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "top",
    theme: "preferred_color_scheme",
    lang: "en",
  });
});
