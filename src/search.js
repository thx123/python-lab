// The search box: topics, their parts, cards and exercises.
import { cards, exercises, topics } from "./catalog.js";
import { $, announce, count, escapeHtml } from "./dom.js";
import { cross } from "./icons.js";
import { learnLink, practiceLink, reviewLink } from "./links.js";
import { plain } from "./text.js";

export const searchBox = $("#q");

// Whether the plain text contains every word of the query. Code marks in the query don't count.
export function matches(text, query) {
  const words = query.replaceAll("`", "").toLowerCase().split(/\s+/);
  return words.every(word => text.toLowerCase().includes(word));
}

const entries = topics.flatMap(topic => [
  {
    kind: "Topic",
    title: topic.label,
    note: plain(topic.title),
    link: learnLink(topic.id),
    topic,
    text: plain(topic.intro),
  },
  ...[...topic.ideas, ...topic.pitfalls].map(({ title, text, code, compare }) => ({
    kind: "Lesson",
    title: plain(title),
    note: topic.label,
    link: learnLink(topic.id, title),
    topic,
    text: [
      plain(text),
      ...(compare?.sides ?? []).flatMap(({ label, code }) => [plain(label), code]),
      code,
    ].join(" "),
  })),
]);
entries.push(
  ...cards.map(({ id, front, back, topic }) => ({
    kind: "Card",
    title: plain(front),
    note: topic.label,
    link: reviewLink(id),
    topic,
    text: plain(back),
  })),
  // The answers stay out of the search, so that it doesn't give them away.
  ...exercises.map(({ id, title, topic, versions }) => ({
    kind: "Exercise",
    title: plain(title),
    note: topic.label,
    link: practiceLink(id),
    topic,
    text: versions.map(({ prompt = "" }) => plain(prompt)).join(" "),
  })),
);

// Matches in the title come before matches elsewhere. Otherwise the order is that of entries.
function findEntries(query) {
  const inTitle = ({ title }) => Number(!matches(title, query));
  return entries
    .filter(({ title, note, text }) => matches(`${title} ${note} ${text}`, query))
    .sort((a, b) => inTitle(a) - inTitle(b));
}

export function renderSearch(root, query, onClear) {
  const results = findEntries(query);
  const rows = results.map(
    ({ kind, title, note, link, topic }) => `
      <li data-tone="${topic.tone}"><a class="row" href="${link}">
        <span class="mono">${kind}</span><span>${escapeHtml(title)}<small>${escapeHtml(note)}</small></span>
      </a></li>`,
  );
  root.innerHTML = `
    <div class="narrow">
      <div class="bar"><h2>${count(results.length, "result")}</h2><div><button class="button" data-clear>Clear search ${cross}</button></div></div>
      ${rows.length ? `<ul class="rows">${rows.join("")}</ul>` : '<p class="empty">Try a broader term, such as “Counter”, “unpack” or “sort”.</p>'}
    </div>`;
  $("[data-clear]", root).addEventListener("click", onClear);
  announce(count(results.length, "result"));
}
