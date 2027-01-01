// "Suggest a fix" link and on-demand "Like or comment" widget (giscus).
import { giscus, siteUrl } from "./feedback-config.js";
import { externalIcon } from "./icons.js";

export const giscusOrigin = "https://giscus.app";
export const giscusScriptUrl = `${giscusOrigin}/client.js`;

export const commentsEnabled = (config = giscus) => Boolean(config?.categoryId?.trim());
export const topicUrl = (base, hash) => `${base}#${String(hash).replace(/^#/, "")}`;
export const giscusTheme = theme =>
  theme === "light" || theme === "dark" ? theme : "preferred_color_scheme";

export function issueUrl({ repo = giscus.repo, base = siteUrl, title, hash }) {
  const params = new URLSearchParams({
    title: `Fix: ${title}`,
    body: `${topicUrl(base, hash)}\n\nWhat should change?\n`,
  });
  return `https://github.com/${repo}/issues/new?${params}`;
}

export function giscusDataset({ config = giscus, term, theme }) {
  return {
    repo: config.repo,
    repoId: config.repoId,
    category: config.category,
    categoryId: config.categoryId,
    mapping: "specific",
    term,
    strict: "1",
    reactionsEnabled: "1",
    emitMetadata: "0",
    inputPosition: "top",
    theme: giscusTheme(theme),
    lang: "en",
  };
}

let active = null;
let listening = false;

const pageTheme = () => document.documentElement.dataset.theme || "system";
const shouldMoveFocus = button =>
  document.activeElement === button || document.activeElement === document.body;

function setBacklink(url) {
  let meta = document.head.querySelector('meta[name="giscus:backlink"]');
  if (!url) return meta?.remove();
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "giscus:backlink";
    document.head.append(meta);
  }
  meta.content = url;
}

// Consumes a sign-in token once at startup so client.js reads localStorage and never alters the URL.
export function consumeSignIn({ enabled = true } = {}) {
  const url = new URL(location.href);
  if (!url.searchParams.has("giscus")) return false;
  const token = url.searchParams.get("giscus");
  url.searchParams.delete("giscus");
  try {
    history.replaceState(history.state, "", url);
  } catch {}
  if (!token || !enabled || !commentsEnabled()) return false;
  try {
    localStorage.setItem("giscus-session", JSON.stringify(token));
  } catch {}
  return true;
}

function clearWidget(session) {
  session.script?.remove();
  session.container?.remove();
  session.script = session.container = session.iframe = null;
  session.iframeReady = session.syncedOnMessage = false;
}

export function clearFeedback() {
  if (active) clearWidget(active);
  active = null;
  setBacklink("");
}

export function updateCommentsTheme(theme) {
  if (!active?.iframeReady) return;
  active.iframe?.contentWindow?.postMessage(
    { giscus: { setConfig: { theme: giscusTheme(theme) } } },
    giscusOrigin,
  );
}

function syncTheme(session) {
  if (session !== active) return;
  const theme = giscusTheme(pageTheme());
  if (theme !== session.initialTheme) updateCommentsTheme(theme);
}

function listenForWidget() {
  if (listening) return;
  listening = true;
  window.addEventListener("message", event => {
    if (event.origin !== giscusOrigin) return;
    if (!active?.iframe || event.source !== active.iframe.contentWindow) return;
    active.iframeReady = true;
    if (active.syncedOnMessage) return;
    active.syncedOnMessage = true;
    syncTheme(active);
  });
}

export function mountFeedback(parent, { title, hash, term, autoOpen = false }) {
  clearFeedback();
  setBacklink(topicUrl(siteUrl, hash));

  const enabled = commentsEnabled();
  const root = document.createElement("div");
  root.className = "topic-feedback";
  root.innerHTML = `
    <div class="topic-feedback-bar">
      ${
        enabled
          ? `<div class="topic-feedback-comments">
              <button type="button" class="button topic-feedback-open">Like or comment</button>
              <span class="topic-feedback-note">Uses GitHub (account needed)</span>
            </div>`
          : ""
      }
      <a class="topic-feedback-fix" target="_blank" rel="noopener">Suggest a fix${externalIcon}</a>
    </div>
    ${
      enabled
        ? `<p class="topic-feedback-status" role="status" aria-live="polite"></p>
           <section class="topic-feedback-thread" tabindex="-1" aria-label="Comments" hidden></section>`
        : ""
    }`;
  const fixLink = root.querySelector(".topic-feedback-fix");
  fixLink.href = issueUrl({ title, hash });
  parent.append(root);

  const session = {
    fixLink,
    commentsBox: root.querySelector(".topic-feedback-comments"),
    button: root.querySelector(".topic-feedback-open"),
    status: root.querySelector(".topic-feedback-status"),
    thread: root.querySelector(".topic-feedback-thread"),
    title,
    term,
    hash,
  };
  active = session;

  if (enabled) {
    session.button.addEventListener("click", () => loadComments(session, { moveFocus: true }));
    if (autoOpen) loadComments(session);
  }
}

function loadComments(session, { moveFocus = false } = {}) {
  if (session !== active) return;
  listenForWidget();
  clearWidget(session);

  session.button.disabled = true;
  session.button.textContent = "Loading comments...";
  session.status.className = "topic-feedback-status sr"; // The button shows it too.
  session.status.textContent = "Loading comments...";

  const container = document.createElement("div");
  container.className = "giscus";
  container.id = session.hash;
  session.container = container;
  session.thread.replaceChildren(container);

  const script = document.createElement("script");
  script.src = giscusScriptUrl;
  script.async = true;
  script.crossOrigin = "anonymous";
  session.initialTheme = giscusTheme(pageTheme());
  Object.assign(script.dataset, giscusDataset({ term: session.term, theme: session.initialTheme }));
  session.script = script;

  script.addEventListener("load", () => {
    if (session !== active || script !== session.script) {
      if (active?.container) {
        const frame = active.container.querySelector("iframe");
        if (!active.iframe) active.container.replaceChildren();
        else if (frame && frame !== active.iframe) loadComments(active);
      }
      return;
    }

    container.removeAttribute("id");
    const iframe = container.querySelector("iframe");
    if (!iframe) return showError(session, { moveFocus });

    const focus = moveFocus && shouldMoveFocus(session.button);
    session.iframe = iframe;
    session.commentsBox.hidden = true;
    // Hidden until now, because the container's id matches the address: the browser would scroll to it.
    session.thread.hidden = false;
    session.status.className = "topic-feedback-status sr";
    session.status.textContent = "Comments loaded.";

    iframe.addEventListener("load", () => {
      session.iframeReady = true;
      session.syncedOnMessage = false;
      syncTheme(session);
    });
    if (focus) session.thread.focus({ preventScroll: true });
  });

  script.addEventListener("error", () => {
    if (session === active && script === session.script) showError(session, { moveFocus });
  });

  session.thread.append(script);
}

function showError(session, { moveFocus = false } = {}) {
  const focus = moveFocus && shouldMoveFocus(session.button);
  clearWidget(session);
  session.thread.hidden = true;
  session.thread.replaceChildren();
  session.commentsBox.hidden = false;
  session.button.disabled = false;
  session.button.textContent = "Try again";
  session.status.className = "topic-feedback-status topic-feedback-error";
  session.status.textContent = "Could not load comments. Check your connection and try again.";
  if (focus) session.button.focus({ preventScroll: true });
}
