// Review: cards that come back after 1, 3, 7 and 21 days, and a list of all of them to search.
import { cards, topics } from "../catalog.js";
import { $, announce, count } from "../dom.js";
import { arrowRight } from "../icons.js";
import { learnLink, reviewLink } from "../links.js";
import { readProgress, recordReview } from "../progress.js";
import { nextState, reviewQueue, statusOf, today } from "../schedule.js";
import { matches } from "../search.js";

import { startRound, gradeCard, roundSize } from "../review-round.js";
import { inline, paragraphs, plain } from "../text.js";
const filters = { topic: "", text: "" }; // Kept while the page is open.

export function renderReview(root, { card: linkedCard }, onChange) {
  let round;
  if (linkedCard) Object.assign(filters, { topic: "", text: "" });

  root.innerHTML = `
    <div class="narrow">
      <h2 tabindex="-1">Review</h2>
      <p class="intro">Answer from memory, then look. A card you know comes back after 1, 3, 7 and then 21 days. A card you miss comes first next time.</p>
      <div class="filters">
        <label>Topic <select name="topic"><option value="">All topics</option>${topics.map(({ id, label }) => `<option value="${id}">${label}</option>`).join("")}</select></label>
        <label class="grow">Search cards <input type="search" name="text" autocomplete="off" spellcheck="false"></label>
      </div>
      <p class="counts" role="status"></p>
      <div class="deck"></div>
      <section class="all-cards"><h3>All cards</h3><ul class="card-list"></ul></section>
    </div>`;
  const topicSelect = $("[name=topic]", root);
  const textInput = $("[name=text]", root);
  const deck = $(".deck", root);
  topicSelect.value = filters.topic;
  textInput.value = filters.text;

  const shownCards = () =>
    cards.filter(
      ({ topic, front, back }) =>
        (!filters.topic || topic.id === filters.topic) &&
        matches([topic.label, front, back].map(plain).join(" "), filters.text),
    );

  function resetRound(linked) {
    round = startRound(reviewQueue(shownCards(), readProgress().cards, today()), linked);
  }

  function showCounts() {
    const states = readProgress().cards;
    const total = status =>
      shownCards().filter(({ id }) => statusOf(states[id], today()) === status).length;
    $(".counts", root).innerHTML = `
      <span class="chip missed">${total("missed")} missed</span>
      <span class="chip due">${total("due")} due</span>
      <span class="chip new">${total("new")} new</span>
      <span class="chip later">${total("later")} for later</span>`;
  }

  function showList() {
    const states = readProgress().cards;
    const rows = shownCards().map(({ id, front, back, topic }) => {
      const status = statusOf(states[id], today());
      const label = status === "later" ? dayText(states[id].due - today()) : status;
      return `
        <li data-tone="${topic.tone}"><details>
          <summary><span class="mono">${topic.label}</span><span>${inline(front)}</span><span class="chip ${status}">${label}</span></summary>
          <div class="back">${paragraphs(back)}<p><a class="link" href="${learnLink(topic.id)}">Learn ${topic.label}</a> <a class="link" href="${reviewLink(id)}">Review this card</a></p></div>
        </details></li>`;
    });
    $(".card-list", root).innerHTML = rows.join("") || '<li class="empty">No cards match.</li>';
  }

  function showCard() {
    const card = round.queue[0];
    if (!card) return showEnd();
    const state = readProgress().cards[card.id];
    deck.innerHTML = `
      <article class="card" data-tone="${card.topic.tone}">
        <div class="bar"><span class="mono">${card.topic.label}</span><span class="mono">${count(round.queue.length, "card")} left</span></div>
        <div class="front">${paragraphs(card.front)}</div>
        <button class="primary" data-reveal>Show answer</button>
        <div class="reveal" hidden>
          <div class="back">${paragraphs(card.back)}</div>
          <div class="panel-actions">
            <button class="secondary" data-knew="">Missed it</button>
            <button class="primary" data-knew="yes">Knew it</button>
            <small>If you knew it, it comes back ${dayText(nextState(state, true, today()).due - today())}.</small>
          </div>
        </div>
      </article>`;
    $("[data-reveal]", deck).addEventListener("click", event => {
      event.target.hidden = true;
      $(".reveal", deck).hidden = false;
      announce(plain(card.back));
      $("[data-knew=yes]", deck).focus({ preventScroll: true });
    });
    deck
      .querySelectorAll("[data-knew]")
      .forEach(button =>
        button.addEventListener("click", () => answer(card, button.dataset.knew !== "")),
      );
  }

  function answer(card, knewIt) {
    recordReview(card.id, knewIt);
    round = gradeCard(round, knewIt);
    showCounts();
    showList();
    showCard();
    onChange();
    $("button", deck)?.focus({ preventScroll: true });
  }

  function showEnd() {
    const done = round.knew + round.missed > 0;
    const more = reviewQueue(shownCards(), readProgress().cards, today()).length;
    deck.innerHTML = `
      <div class="card done">
        <p class="front">${done ? `Round done. You knew ${round.knew} and missed ${round.missed}.` : "Nothing to review here right now."}</p>
        ${more ? `<button class="primary" data-more>Review ${count(Math.min(more, roundSize), "more card")} ${arrowRight}</button>` : `<a class="button" href="#practice">Practice instead ${arrowRight}</a>`}
      </div>`;
    $("[data-more]", deck)?.addEventListener("click", () => {
      resetRound();
      showCard();
      $("button", deck).focus({ preventScroll: true });
    });
  }

  function applyFilters() {
    filters.topic = topicSelect.value;
    filters.text = textInput.value;
    resetRound();
    showCounts();
    showList();
    showCard();
  }
  topicSelect.addEventListener("change", applyFilters);
  textInput.addEventListener("input", applyFilters);

  resetRound(linkedCard);
  showCounts();
  showList();
  showCard();
}

const dayText = days => (days === 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`);
