// Starts the page, and shows the view that the address names.
import { cards, exercises, topics } from "./catalog.js";
import { $, $$, count } from "./dom.js";
import { clearFeedback, consumeSignIn, updateCommentsTheme } from "./feedback.js";
import { startGuide } from "./guide.js";
import { readLink } from "./links.js";
import { readProgress, resetProgress } from "./progress.js";
import { stopPython } from "./runtime/python.js";
import { statusOf, today } from "./schedule.js";
import { renderSearch, searchBox } from "./search.js";
import { startTheme } from "./theme.js";
import { startTips } from "./tips.js";
import { renderLearn } from "./views/learn.js";
import { renderPlayground } from "./views/playground.js";
import { renderPractice } from "./views/practice.js";
import { renderReview } from "./views/review.js";
import { renderTest } from "./views/test.js";

const views = {
  learn: renderLearn,
  review: renderReview,
  practice: renderPractice,
  test: renderTest,
  playground: renderPlayground,
};
const titles = {
  learn: "Learn",
  review: "Review",
  practice: "Practice",
  test: "Test",
  playground: "Playground",
};

// Draws the view into a new element, so that nothing left over from the last view can change it.
function show(openComments = false) {
  stopPython();
  clearFeedback();
  const link = readLink();
  const name = link.topic?.label ?? link.exercise?.title ?? titles[link.view];
  document.title = `${name} | Python Lab`;
  $$(".tabs a").forEach(tab => {
    if (tab.dataset.view === link.view) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  const root = document.createElement("div");
  $("#view").replaceChildren(root);
  const part = views[link.view](root, link, showDueCount, openComments);
  showDueCount();
  return { root, part };
}

// How many cards are waiting, next to the Review tab.
function showDueCount() {
  const states = Object.values(readProgress().cards);
  const waiting = states.filter(state =>
    ["missed", "due"].includes(statusOf(state, today())),
  ).length;
  $("#due").textContent = waiting || "";
  $("#due").title = waiting ? `${count(waiting, "card")} to review` : "";
}

function showSearch() {
  const query = searchBox.value.trim();
  $("#view").hidden = !!query;
  $("#results").hidden = !query;
  if (query) renderSearch($("#results"), query, clearSearch);
  else $("#results").replaceChildren();
}

function clearSearch() {
  searchBox.value = "";
  showSearch();
  searchBox.focus();
}

function navigate() {
  searchBox.value = "";
  showSearch();
  const { root, part } = show();
  // The new view starts at its heading, for the eye and for screen readers.
  const heading = part ? $("h3", part) : $("h2", root);
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
  if (part) part.scrollIntoView();
  else if ($("#view").getBoundingClientRect().top < 0) window.scrollTo(0, 0);
}

window.addEventListener("hashchange", navigate);
// A link to the address the page already has doesn't change it, but must still leave the search.
document.addEventListener("click", event => {
  if (event.target.closest?.("a")?.hash === location.hash && searchBox.value) navigate();
});

searchBox.addEventListener("input", showSearch);

document.addEventListener("keydown", event => {
  const isTyping = event.target.matches?.(
    "input:not([type=radio], [type=checkbox]), textarea, select",
  );
  if (event.key === "/" && !isTyping && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    searchBox.focus();
    searchBox.select();
  }
  if (event.key === "Escape" && event.target === searchBox && searchBox.value) {
    event.preventDefault();
    clearSearch();
  }
});

$("#forget").addEventListener("click", () => {
  if (!confirm("Delete your scores, review dates and saved code from this browser?")) return;
  resetProgress();
  navigate();
});

const numbers = [
  [topics.length, "topics"],
  [cards.length, "cards"],
  [exercises.length, "exercises"],
];
$(".tally").innerHTML = numbers.map(([n, noun]) => `<span><b>${n}</b> ${noun}</span>`).join("");

startTheme(updateCommentsTheme);
startTips();
startGuide();
const openComments = consumeSignIn({ enabled: location.pathname !== "/python/" });
const { part } = show(openComments);
part?.scrollIntoView();
// The comments are far down the page, and not every browser scrolls to them.
if (openComments) $(".topic-feedback")?.scrollIntoView();
