// "Suggest a fix" link and on-demand "Like or comment" (giscus) behavior.
import { AxeBuilder } from "@axe-core/playwright";
import { test, expect, heading } from "./fixture.js";

// Mirrors the parts of https://giscus.app/client.js that matter to the page:
// reads dataset + .giscus id + giscus:backlink + localStorage session, handles sign-out reload,
// and mounts an iframe on https://giscus.app so cross-origin postMessage works as in production.
const clientStub = `(() => {
  window.__giscusRuns = (window.__giscusRuns || 0) + 1;
  const script = document.currentScript;
  const origin = new URL(script.src).origin;
  const current = new URL(location.href);
  let token = current.searchParams.get("giscus") || "";
  current.searchParams.delete("giscus");
  current.hash = "";
  const clean = current.toString();
  if (token) {
    localStorage.setItem("giscus-session", JSON.stringify(token));
    history.replaceState(undefined, document.title, clean);
  } else {
    const saved = localStorage.getItem("giscus-session");
    if (saved) token = JSON.parse(saved);
  }
  const data = script.dataset;
  const container = document.querySelector(".giscus");
  const backlink = document.querySelector('meta[name="giscus:backlink"]')?.content || clean;
  const params = new URLSearchParams({
    origin: container?.id ? clean + "#" + container.id : clean,
    session: token,
    theme: data.theme || "",
    reactionsEnabled: data.reactionsEnabled || "1",
    emitMetadata: data.emitMetadata || "0",
    inputPosition: data.inputPosition || "bottom",
    repo: data.repo || "",
    repoId: data.repoId || "",
    category: data.category || "",
    categoryId: data.categoryId || "",
    strict: data.strict || "0",
    term: data.term || "",
    backLink: backlink,
  });
  const lang = data.lang ? "/" + data.lang : "";
  const frame = document.createElement("iframe");
  frame.className = "giscus-frame";
  frame.title = "Comments";
  frame.src = origin + lang + "/widget?" + params;
  const css = document.getElementById("giscus-css") || document.createElement("link");
  css.id = "giscus-css";
  css.rel = "stylesheet";
  css.href = origin + "/default.css";
  document.head.prepend(css);
  if (container) {
    container.replaceChildren(frame);
  } else {
    const box = document.createElement("div");
    box.className = "giscus";
    box.append(frame);
    script.insertAdjacentElement("afterend", box);
  }
  window.addEventListener("message", event => {
    if (event.origin !== origin || event.source !== frame.contentWindow) return;
    if (event.data?.giscus?.resizeHeight) {
      frame.style.height = event.data.giscus.resizeHeight + "px";
    }
    if (event.data?.giscus?.signOut) {
      localStorage.removeItem("giscus-session");
      params.delete("session");
      frame.src = origin + lang + "/widget?" + params;
    }
  });
})();`;

const widgetHtml = (url, { lateListener = false } = {}) => {
  const params = new URL(url).searchParams;
  const esc = value => String(value ?? "").replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
  const boot = lateListener ? `setTimeout(init, 30);` : `init();`;
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><style>
  body { margin: 0; font: 14px/1.4 system-ui, sans-serif; color: #666; }
  .box { padding: 12px 14px; border: 1px solid rgba(128,128,128,.35); border-radius: 10px; }
</style></head>
<body>
<div class="box" id="stub"
  data-repo="${esc(params.get("repo"))}"
  data-repo-id="${esc(params.get("repoId"))}"
  data-category="${esc(params.get("category"))}"
  data-category-id="${esc(params.get("categoryId"))}"
  data-term="${esc(params.get("term"))}"
  data-strict="${esc(params.get("strict"))}"
  data-reactions="${esc(params.get("reactionsEnabled"))}"
  data-input-position="${esc(params.get("inputPosition"))}"
  data-origin="${esc(params.get("origin"))}"
  data-backlink="${esc(params.get("backLink"))}"
  data-session="${esc(params.get("session"))}"
  data-theme="${esc(params.get("theme"))}"
  data-updates="0">
  <strong id="term">${esc(params.get("term"))}</strong>
  <div id="theme">Theme: ${esc(params.get("theme"))}</div>
  <button type="button" id="signout">Sign out</button>
</div>
<script>
  const box = document.getElementById("stub");
  function init() {
    window.addEventListener("message", event => {
      const theme = event.data?.giscus?.setConfig?.theme;
      if (!theme) return;
      box.dataset.theme = theme;
      box.dataset.updates = String(Number(box.dataset.updates) + 1);
      document.getElementById("theme").textContent = "Theme: " + theme;
    });
    document.getElementById("signout").addEventListener("click", () => {
      parent.postMessage({ giscus: { signOut: true } }, "*");
    });
    parent.postMessage({ giscus: { resizeHeight: 110 } }, "*");
  }
  ${boot}
</script>
</body></html>`;
};

async function stubGiscus(
  page,
  { categoryId = "DIC_test", onClient, onWidget, lateListener = false } = {},
) {
  const requests = [];
  let widgetLoads = 0;
  await page.route("**/src/feedback-config.js", route =>
    route.fulfill({
      contentType: "application/javascript",
      body: `export const siteUrl = "https://thx123.github.io/python-lab/";
export const giscus = { repo: "thx123/python-lab", repoId: "R_kgDOWi73pw", category: "Announcements", categoryId: ${JSON.stringify(categoryId)} };`,
    }),
  );
  await page.route("https://giscus.app/**", async route => {
    const url = route.request().url();
    requests.push(url);
    if (url.endsWith("/client.js")) {
      if (onClient) return onClient(route);
      return route.fulfill({
        contentType: "application/javascript",
        headers: { "cache-control": "no-store" },
        body: clientStub,
      });
    }
    if (url.endsWith("/default.css")) {
      return route.fulfill({
        contentType: "text/css",
        body: ".giscus, .giscus-frame { width: 100%; border: 0; }",
      });
    }
    widgetLoads++;
    if (onWidget) return onWidget(route, url);
    return route.fulfill({
      contentType: "text/html",
      body: widgetHtml(url, { lateListener }),
    });
  });
  return {
    requests,
    get widgetLoads() {
      return widgetLoads;
    },
  };
}

test("nothing is requested from giscus.app until the visitor clicks", async ({ page }) => {
  const giscus = await stubGiscus(page);
  await page.goto("./#learn/comprehensions");
  await expect(page.getByRole("button", { name: "Like or comment" })).toBeVisible();
  await expect(page.locator(".topic-feedback-note")).toContainText(/GitHub.*account/i);
  await page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Dicts" })
    .click();
  await expect(heading(page)).toBeVisible();
  expect(giscus.requests).toEqual([]);
});

test("an empty categoryId hides the comments button while keeping Suggest a fix", async ({
  page,
}) => {
  const giscus = await stubGiscus(page, { categoryId: "" });
  await page.goto("./?giscus=old-token#learn/lists");
  await expect(heading(page)).toBeVisible();
  await expect(page.getByRole("button", { name: "Like or comment" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Suggest a fix/ })).toBeVisible();
  await expect(page).toHaveURL(/#learn\/lists$/);
  expect(new URL(page.url()).searchParams.has("giscus")).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem("giscus-session"))).toBeNull();
  expect(giscus.requests).toEqual([]);
});

test("an empty giscus query parameter is removed without loading comments", async ({ page }) => {
  const giscus = await stubGiscus(page);
  await page.goto("./?giscus=#learn/lists");
  await expect(heading(page)).toBeVisible();
  await expect(page).toHaveURL(/#learn\/lists$/);
  expect(new URL(page.url()).searchParams.has("giscus")).toBe(false);
  await expect(page.getByRole("button", { name: "Like or comment" })).toBeVisible();
  expect(giscus.requests).toEqual([]);
});

test("Suggest a fix encodes the topic title and public address", async ({ page }) => {
  await stubGiscus(page);
  await page.goto("./#learn/comprehensions");
  const fix = page.getByRole("link", { name: /Suggest a fix/ });
  await expect(fix).toHaveAttribute("target", "_blank");
  await expect(fix).toHaveAttribute("rel", "noopener");
  await expect(fix.locator("svg")).toHaveCount(1);
  const href = await fix.getAttribute("href");
  const url = new URL(href);
  expect(url.origin + url.pathname).toBe("https://github.com/thx123/python-lab/issues/new");
  expect(url.searchParams.get("title")).toBe("Fix: Comprehensions");
  expect(url.searchParams.get("body")).toContain(
    "https://thx123.github.io/python-lab/#learn/comprehensions",
  );
  expect(url.searchParams.get("body")).toContain("What should change?");
  expect(href).not.toContain("127.0.0.1");
});

test("clicking Like or comment loads the topic thread, drops container id and clears on switch", async ({
  page,
}) => {
  const giscus = await stubGiscus(page);
  await page.goto("./#learn/comprehensions");
  await page.getByRole("button", { name: "Like or comment" }).click();

  const stub = page.frameLocator("iframe.giscus-frame").locator("#stub");
  await expect(stub).toHaveAttribute("data-repo", "thx123/python-lab");
  await expect(stub).toHaveAttribute("data-repo-id", "R_kgDOWi73pw");
  await expect(stub).toHaveAttribute("data-category", "Announcements");
  await expect(stub).toHaveAttribute("data-category-id", "DIC_test");
  await expect(stub).toHaveAttribute("data-term", "learn/comprehensions");
  await expect(stub).toHaveAttribute("data-strict", "1");
  await expect(stub).toHaveAttribute("data-reactions", "1");
  await expect(stub).toHaveAttribute("data-input-position", "top");
  await expect(stub).toHaveAttribute("data-origin", /#learn\/comprehensions$/);
  await expect(stub).toHaveAttribute(
    "data-backlink",
    "https://thx123.github.io/python-lab/#learn/comprehensions",
  );
  await expect(page.locator(".giscus")).not.toHaveAttribute("id");
  await expect(page.locator(".topic-feedback-thread")).toBeFocused();

  // Clicking the current topic link in the sidebar must not jump down to the comments.
  await page.evaluate(() => window.scrollTo(0, 0));
  await page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Comprehensions" })
    .click();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  // Moving to another topic removes the previous widget.
  await page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Dicts" })
    .click();
  await expect(page.locator(".giscus")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Like or comment" })).toBeVisible();

  await page.getByRole("button", { name: "Like or comment" }).click();
  await expect(page.frameLocator("iframe.giscus-frame").locator("#stub")).toHaveAttribute(
    "data-term",
    "learn/dicts",
  );
  expect(giscus.widgetLoads).toBe(2);

  // Other views show neither feature and remove the comments widget.
  for (const tab of ["#review", "#practice", "#test", "#playground"]) {
    await page.goto(`./${tab}`);
    await expect(heading(page)).toBeVisible();
    await expect(page.locator(".topic-feedback")).toHaveCount(0);
    await expect(page.locator(".giscus")).toHaveCount(0);
  }
});

test("clicking the current topic while its comments load does not jump to them", async ({
  page,
}) => {
  let releaseClient;
  await stubGiscus(page, {
    onClient: async route => {
      await new Promise(resolve => {
        releaseClient = resolve;
      });
      await route.fulfill({ contentType: "application/javascript", body: clientStub });
    },
  });
  await page.goto("./#learn/lists");
  await page.getByRole("button", { name: "Like or comment" }).click();
  await expect.poll(() => Boolean(releaseClient)).toBe(true);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Lists and slices" })
    .click();
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  releaseClient();
  await expect(page.frameLocator("iframe.giscus-frame").locator("#stub")).toHaveAttribute(
    "data-term",
    "learn/lists",
  );
});

test("switching quickly between topics never puts a widget under the wrong one", async ({
  page,
}) => {
  let releaseFirst;
  await stubGiscus(page, {
    onClient: async route => {
      await new Promise(resolve => {
        releaseFirst = resolve;
      });
      await route.fulfill({
        contentType: "application/javascript",
        headers: { "cache-control": "no-store" },
        body: clientStub,
      });
    },
  });

  await page.goto("./#learn/comprehensions");
  await page.getByRole("button", { name: "Like or comment" }).click();
  await expect.poll(() => Boolean(releaseFirst)).toBe(true);
  await page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Dicts" })
    .click();
  await expect(heading(page)).toBeVisible();
  releaseFirst();
  await expect.poll(() => page.evaluate(() => window.__giscusRuns || 0)).toBe(1);
  await expect(page.locator(".giscus")).toHaveCount(0);
  await expect(page.locator("iframe.giscus-frame")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Like or comment" })).toBeVisible();
});

test("a late script from an earlier topic cannot replace the current topic's widget", async ({
  page,
  browserName,
}) => {
  let releaseFirst;
  let calls = 0;
  await stubGiscus(page, {
    onClient: async route => {
      calls++;
      if (calls === 1) {
        await new Promise(resolve => {
          releaseFirst = resolve;
        });
      }
      await route.fulfill({
        contentType: "application/javascript",
        headers: { "cache-control": "no-store" },
        body: clientStub,
      });
    },
  });

  await page.goto("./#learn/dicts");
  await page.getByRole("button", { name: "Like or comment" }).click();
  await expect.poll(() => Boolean(releaseFirst)).toBe(true);
  await page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Lists and slices" })
    .click();
  await page.getByRole("button", { name: "Like or comment" }).click();
  const stub = page.frameLocator("iframe.giscus-frame").locator("#stub");
  if (browserName === "chromium") {
    // Chromium shares one request between both scripts, and runs them in either order.
    releaseFirst();
    await expect
      .poll(() => page.evaluate(() => window.__giscusRuns || 0))
      .toBeGreaterThanOrEqual(2);
  } else {
    // Release the first topic's script only after the second topic's widget is already showing.
    await expect(stub).toHaveAttribute("data-term", "learn/lists");
    releaseFirst();
    await expect.poll(() => page.evaluate(() => window.__giscusRuns)).toBe(3);
  }
  await expect(stub).toHaveAttribute("data-term", "learn/lists");
});

test("theme changes update an open widget via postMessage without reloading it", async ({
  page,
}) => {
  const giscus = await stubGiscus(page);
  await page.goto("./#learn/lists");
  await page.getByRole("button", { name: "Like or comment" }).click();
  const stub = page.frameLocator("iframe.giscus-frame").locator("#stub");
  await expect(stub).toHaveAttribute("data-theme", "preferred_color_scheme");

  const theme = page.getByRole("combobox", { name: "Color theme" });
  await theme.selectOption("dark");
  await expect(stub).toHaveAttribute("data-theme", "dark");
  await expect(stub).toHaveAttribute("data-updates", "1");

  await theme.selectOption("light");
  await expect(stub).toHaveAttribute("data-theme", "light");
  await expect(stub).toHaveAttribute("data-updates", "2");

  await theme.selectOption("system");
  await expect(stub).toHaveAttribute("data-theme", "preferred_color_scheme");
  await expect(stub).toHaveAttribute("data-updates", "3");
  expect(giscus.widgetLoads).toBe(1);
});

test("theme changed while the iframe response is held back is applied once ready", async ({
  page,
}) => {
  let releaseWidget;
  await stubGiscus(page, {
    lateListener: true,
    onWidget: async (route, url) => {
      await new Promise(resolve => {
        releaseWidget = resolve;
      });
      await route.fulfill({
        contentType: "text/html",
        body: widgetHtml(url, { lateListener: true }),
      });
    },
  });

  await page.goto("./#learn/lists");
  await page.getByRole("button", { name: "Like or comment" }).click();
  await expect.poll(() => Boolean(releaseWidget)).toBe(true);
  await page.getByRole("combobox", { name: "Color theme" }).selectOption("dark");
  releaseWidget();
  await expect(page.frameLocator("iframe.giscus-frame").locator("#stub")).toHaveAttribute(
    "data-theme",
    "dark",
  );
});

test("theme stays right after client.js reloads the iframe on sign out", async ({ page }) => {
  const giscus = await stubGiscus(page);
  await page.goto("./?giscus=secret-token#learn/lists", { waitUntil: "domcontentloaded" });
  const frame = page.frameLocator("iframe.giscus-frame");
  await expect(frame.locator("#stub")).toHaveAttribute("data-theme", "preferred_color_scheme");

  await page.getByRole("combobox", { name: "Color theme" }).selectOption("dark");
  await expect(frame.locator("#stub")).toHaveAttribute("data-theme", "dark");

  await frame.locator("#signout").click();
  await expect.poll(() => giscus.widgetLoads).toBe(2);
  await expect(frame.locator("#stub")).toHaveAttribute("data-session", "");
  await expect(frame.locator("#stub")).toHaveAttribute("data-theme", "dark");
});

test("returning from GitHub sign in opens comments, keeps the hash and drops the token", async ({
  page,
}) => {
  await stubGiscus(page);
  await page.goto("./?giscus=secret-token#learn/comprehensions");
  const stub = page.frameLocator("iframe.giscus-frame").locator("#stub");
  await expect(stub).toHaveAttribute("data-term", "learn/comprehensions");
  await expect(stub).toHaveAttribute("data-session", "secret-token");
  await expect(page.locator(".topic-feedback-thread")).toBeInViewport();
  await expect(page).toHaveURL(/#learn\/comprehensions$/);
  expect(new URL(page.url()).searchParams.has("giscus")).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem("giscus-session"))).toBe('"secret-token"');
  const fixHref = await page.getByRole("link", { name: /Suggest a fix/ }).getAttribute("href");
  expect(fixHref).not.toContain("secret-token");
});

test("leaving during sign-in load and pressing Back keeps Lists without the token", async ({
  page,
}) => {
  let releaseClient;
  await stubGiscus(page, {
    onClient: async route => {
      await new Promise(resolve => {
        releaseClient = resolve;
      });
      await route.fulfill({
        contentType: "application/javascript",
        headers: { "cache-control": "no-store" },
        body: clientStub,
      });
    },
  });

  await page.goto("./?giscus=secret-token#learn/lists", { waitUntil: "domcontentloaded" });
  await expect(heading(page)).toHaveText(/list/i);
  await expect.poll(() => Boolean(releaseClient)).toBe(true);
  await page
    .getByRole("navigation", { name: "Topics" })
    .getByRole("link", { name: "Dicts" })
    .click();
  await expect(page).toHaveURL(/#learn\/dicts$/);

  await page.goBack({ waitUntil: "commit" });
  await expect(page).toHaveURL(/#learn\/lists$/);
  expect(new URL(page.url()).searchParams.has("giscus")).toBe(false);
  await expect(heading(page)).toHaveText(/list/i);
  releaseClient();
});

test.describe("when the browser blocks storage", () => {
  // giscus needs storage: its script stops with this error.
  test.use({ allowedErrors: [/Blocked/] });

  test("shows an error and leaves the rest of the page working", async ({ page }) => {
    await stubGiscus(page);
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        get() {
          throw new Error("Blocked");
        },
      });
    });
    await page.goto("./?giscus=secret-token#learn/lists", { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/#learn\/lists$/);
    expect(new URL(page.url()).searchParams.has("giscus")).toBe(false);
    await expect(page.locator(".topic-feedback-error")).toContainText(/Could not load comments/);
    await expect(page.getByRole("button", { name: "Try again" })).toBeEnabled();
    await expect(page.getByRole("link", { name: /Suggest a fix/ })).toBeVisible();
  });
});

test("loading or failing comments does not steal focus from someone typing elsewhere", async ({
  page,
}) => {
  let releaseClient;
  await stubGiscus(page, {
    onClient: async route => {
      await new Promise(resolve => {
        releaseClient = resolve;
      });
      await route.fulfill({
        contentType: "application/javascript",
        headers: { "cache-control": "no-store" },
        body: clientStub,
      });
    },
  });

  await page.goto("./#learn/comprehensions");
  await page.getByRole("button", { name: "Like or comment" }).click();
  await expect.poll(() => Boolean(releaseClient)).toBe(true);
  const search = page.getByRole("searchbox", { name: "Search topics" });
  await search.focus();
  await expect(search).toBeFocused();
  releaseClient();
  await expect(page.frameLocator("iframe.giscus-frame").locator("#stub")).toHaveAttribute(
    "data-term",
    "learn/comprehensions",
  );
  await expect(search).toBeFocused();
});

test.describe("when giscus.app fails to load", () => {
  test.use({ allowedErrors: [/giscus|ERR_FAILED|Failed to load|Load failed/i] });

  test("shows an error, drops any sign-in token, respects focus and lets the visitor try again", async ({
    page,
  }) => {
    let fail = true;
    let releaseFail;
    await stubGiscus(page, {
      onClient: async route => {
        if (fail) {
          if (releaseFail === "hold") {
            await new Promise(resolve => {
              releaseFail = resolve;
            });
          }
          return route.abort("failed");
        }
        return route.fulfill({
          contentType: "application/javascript",
          headers: { "cache-control": "no-store" },
          body: clientStub,
        });
      },
    });

    await page.goto("./?giscus=temp-token#learn/dicts");
    await expect(page.locator(".topic-feedback-error")).toContainText(/Could not load comments/);
    await expect(page).toHaveURL(/#learn\/dicts$/);
    expect(new URL(page.url()).searchParams.has("giscus")).toBe(false);
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    // Focus is not stolen on error when the visitor moved to the search box while loading.
    releaseFail = "hold";
    await page.getByRole("button", { name: "Try again" }).click();
    await expect.poll(() => typeof releaseFail === "function").toBe(true);
    const search = page.getByRole("searchbox", { name: "Search topics" });
    await search.focus();
    releaseFail();
    await expect(page.getByRole("button", { name: "Try again" })).toBeEnabled();
    await expect(search).toBeFocused();

    // The rest of the page still works, and clicking Try again loads comments.
    fail = false;
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.frameLocator("iframe.giscus-frame").locator("#stub")).toHaveAttribute(
      "data-term",
      "learn/dicts",
    );
  });
});

test("neither feature appears in Learning App at /python/", async ({ page, baseURL }) => {
  const giscus = await stubGiscus(page);
  await page.route("**/python/**", async route => {
    const url = route.request().url().replace("/python/", "/python-lab/");
    await route.fulfill({ response: await route.fetch({ url }) });
  });
  await page.goto(new URL("/python/?giscus=tok#learn/comprehensions", baseURL).href);
  await expect(heading(page)).toBeVisible();
  await expect(page.locator(".topic-feedback")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Like or comment" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Suggest a fix/ })).toHaveCount(0);
  expect(new URL(page.url()).searchParams.has("giscus")).toBe(false);
  expect(await page.evaluate(() => localStorage.getItem("giscus-session"))).toBeNull();
  expect(giscus.requests).toEqual([]);
});

for (const theme of ["dark", "light"]) {
  test(`feedback row and open comments pass axe in ${theme} theme`, async ({ page }) => {
    await stubGiscus(page);
    await page.addInitScript(name => localStorage.setItem("python-lab:theme", name), theme);
    await page.goto("./#learn/comprehensions");
    await expect(page.getByRole("button", { name: "Like or comment" })).toBeVisible();
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

    await page.getByRole("button", { name: "Like or comment" }).click();
    await expect(page.locator("iframe.giscus-frame")).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).exclude("iframe.giscus-frame").analyze();
    expect(violations).toEqual([]);
  });
}

test("no sideways scrolling at 360px before or after opening comments", async ({ page }) => {
  await stubGiscus(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("./#learn/comprehensions");
  await expect(page.getByRole("button", { name: "Like or comment" })).toBeVisible();
  const before = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(before).toBe(0);

  await page.getByRole("button", { name: "Like or comment" }).click();
  await expect(page.locator("iframe.giscus-frame")).toBeVisible();
  const after = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(after).toBe(0);
});
