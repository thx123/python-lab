// The small boxes that [[phrase | detail]] makes, and that inline() in text.js writes.

// Opens and closes the tips: on hover with a mouse, on click or tap, and with the keyboard. A tip
// that was clicked or focused stays open until Escape, another click, or a move elsewhere.
export function startTips() {
  let open = null;
  let pinned = false;
  let timer;
  const tipOf = node => node.closest?.(".tip");

  function setOpen(tip, isOpen) {
    tip.querySelector(".tip-box").hidden = !isOpen;
    tip.querySelector(".tip-btn").setAttribute("aria-expanded", isOpen);
  }

  function close() {
    clearTimeout(timer);
    if (open) setOpen(open, false);
    open = null;
    pinned = false;
  }

  function show(tip, pin) {
    clearTimeout(timer);
    if (open !== tip) {
      close();
      open = tip;
      setOpen(tip, true);
    }
    pinned ||= pin;
    place();
  }

  // The box is fixed to the window, so that it can never make the page scroll sideways. It goes
  // above the phrase, so that the next lines stay readable, or below when there is more room.
  function place() {
    if (!open) return;
    const at = open.querySelector(".tip-btn").getBoundingClientRect();
    const { clientWidth, clientHeight } = document.documentElement;
    // Also once its page is gone, or it has scrolled out of sight.
    if (!open.isConnected || at.bottom < 0 || at.top > clientHeight) return close();
    const box = open.querySelector(".tip-box");
    box.style.left = box.style.top = "0px";
    const { width, height } = box.getBoundingClientRect();
    const edge = 8;
    const gap = 6;
    const above = at.top - gap - height;
    const goesAbove = above >= edge || at.top > clientHeight - at.bottom;
    box.style.left = `${Math.max(edge, Math.min(at.left, clientWidth - edge - width))}px`;
    box.style.top = `${goesAbove ? above : at.bottom + gap}px`;
  }

  document.addEventListener("pointerover", event => {
    const tip = tipOf(event.target);
    if (event.pointerType !== "mouse" || !tip || tip.contains(event.relatedTarget)) return;
    if (open && !open.isConnected) close();
    // Scrolling can also bring a phrase under the mouse. That must not replace a tip that stays.
    if ((pinned && tip !== open) || document.querySelector(":popover-open")) return;
    show(tip, false);
  });
  document.addEventListener("pointerout", event => {
    const tip = tipOf(event.target);
    if (event.pointerType !== "mouse" || !tip || tip !== open || pinned) return;
    if (tip.contains(event.relatedTarget)) return;
    // Long enough to cross the gap from the phrase to its box.
    clearTimeout(timer);
    timer = setTimeout(close, 90);
  });
  document.addEventListener("pointerdown", event => {
    if (open && !open.contains(event.target)) close();
  });
  document.addEventListener("click", event => {
    const button = event.target.closest?.(".tip-btn");
    if (!button) return;
    if (open === button.parentElement && pinned) close();
    else show(button.parentElement, true);
  });
  document.addEventListener("focusin", event => {
    if (open && !open.contains(event.target)) close();
    if (event.target.matches(".tip-btn:focus-visible")) show(event.target.parentElement, true);
  });
  document.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !open) return;
    event.preventDefault();
    close();
  });
  window.addEventListener("scroll", place, { capture: true, passive: true });
  window.addEventListener("resize", place);
  window.addEventListener("hashchange", close);
}
