// The "New here?" button and the guide it opens.
import { $ } from "./dom.js";
import { remember } from "./storage.js";

const margin = 12;
const guideWidth = 400;

export function startGuide() {
  const button = $(".help");
  $("#guide a").addEventListener("click", () => $("#guide").hidePopover());
  $("#guide").addEventListener("beforetoggle", event => {
    if (event.newState !== "open") return;
    // The button is bright until its first click, then fades and stays quiet on later visits.
    // index.html adds "seen" on those visits.
    if (!button.classList.contains("seen")) button.classList.add("seen", "fade");
    remember("guide", "seen");
    placeUnder(button, event.target);
  });
}

// Lines the guide up with its button, but keeps it on screen.
function placeUnder(button, guide) {
  const pageWidth = document.documentElement.clientWidth;
  const width = Math.min(guideWidth, pageWidth - 2 * margin);
  const left = Math.min(button.getBoundingClientRect().left, pageWidth - margin - width);
  guide.style.left = `${Math.max(margin, left)}px`;
}
