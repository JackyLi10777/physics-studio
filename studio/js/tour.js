import { el } from "./ui.js?v=202701022230";

// Resolve targets on demand so a page can replace its controls between visits.
export function tourButton(steps, label = "Show me how") {
  const trigger = el("button", { type: "button", class: "tour-trigger", "aria-haspopup": "dialog" }, label);
  trigger.addEventListener("click", () => {
    const items = typeof steps === "function" ? steps() : steps;
    openTour(trigger, items.filter(step => step.target()?.getClientRects().length));
  });
  return trigger;
}

function openTour(trigger, steps) {
  const button = (name, action) => el("button", { type: "button", onclick: action }, name);
  const spot = el("div", { class: "tour-spot", "aria-hidden": "true" });
  const number = el("span");
  const title = el("h2", { id: "tour-title" });
  const text = el("p", { id: "tour-text" });
  const skip = button("Skip tour", finish);
  const back = button("Back", () => show(index - 1));
  const next = button("Next", () => show(index + 1));
  next.autofocus = true;
  const card = el("div", { class: "tour-card" }, [
    el("div", { class: "tour-copy", "aria-live": "polite", "aria-atomic": "true" }, [number, title, text]),
    el("div", { class: "tour-actions" }, [skip, back, next]),
  ]);
  const dialog = el("dialog", { class: "tour-layer", "aria-labelledby": "tour-title",
    "aria-describedby": "tour-text" }, [spot, card]);
  const page = document.scrollingElement;
  const scroll = new Map([[page, [page.scrollLeft, page.scrollTop]]]);
  const events = new AbortController();
  const resize = new ResizeObserver(position);
  let index = 0, target;
  function finish() {
    if (!dialog.open) return;
    events.abort();
    resize.disconnect();
    dialog.close();
    dialog.remove();
    if (trigger.isConnected) {
      trigger.focus({ preventScroll: true });
      scroll.forEach(([left, top], node) => node.scrollTo({ left, top, behavior: "instant" }));
    }
  }

  function show(i) {
    if (i < 0) return;
    if (i >= steps.length) return finish();
    index = i;
    const step = steps[i];
    target = step.target();
    if (!target?.getClientRects().length) return finish();
    resize.disconnect();
    // scrollIntoView can also move an inner list inside a modal.
    for (let node = target.parentElement; node && node !== page; node = node.parentElement) {
      resize.observe(node);
      if (!scroll.has(node) && (node.scrollHeight > node.clientHeight || node.scrollWidth > node.clientWidth))
        scroll.set(node, [node.scrollLeft, node.scrollTop]);
    }
    number.textContent = (i + 1) + " of " + steps.length;
    title.textContent = step.title;
    text.textContent = step.text;
    back.hidden = !i;
    next.textContent = i + 1 === steps.length ? "Done" : "Next";
    card.scrollTop = 0;
    resize.observe(target);
    resize.observe(card);
    resize.observe(dialog);
    reveal();
    if (!i) next.focus({ preventScroll: true });
  }

  function reveal() {
    target.scrollIntoView({ behavior: "instant", block: "center", inline: "nearest" });
    if (!target.closest("dialog")) {
      // On wide screens the same navigation runs down the left edge.
      const header = document.querySelector(".topbar")?.getBoundingClientRect();
      const rect = target.getBoundingClientRect();
      const inset = header && header.right > rect.left ? Math.max(0, header.bottom) : 0;
      // Leave one uninterrupted space for the tip below a tall group of controls.
      if (rect.top < inset + 9 || rect.height > dialog.clientHeight / 3)
        window.scrollBy({ top: rect.top - inset - 9, behavior: "instant" });
    }
    position();
  }

  function position() {
    if (!dialog.open || !target) return;
    if (!trigger.isConnected) return finish();
    // A responsive view may move the same action to another control.
    if (!target.getClientRects().length) return show(index);
    const rect = target.getBoundingClientRect();
    const w = dialog.clientWidth, h = dialog.clientHeight;
    const left = Math.max(3, rect.left - 5), right = Math.min(w - 3, rect.right + 5);
    let top = Math.max(3, rect.top - 5), bottom = Math.min(h - 3, rect.bottom + 5);
    // A short screen can still fit a tip beside a column or button.
    const side = Math.floor(Math.max(left, w - right) - 28);
    const beside = h <= 480 && side >= 236;
    card.classList.toggle("tour-beside", beside);
    card.style.maxWidth = beside ? side + "px" : "";
    const cw = card.offsetWidth, ch = card.offsetHeight;
    const clamp = (value, max) => Math.max(12, Math.min(value, max - 12));
    let x = clamp((left + right - cw) / 2, w - cw);
    let y = bottom + 16;
    if (beside || (y + ch > h - 12 && top < ch + 28 && side >= cw)) {
      x = left >= cw + 28 ? left - cw - 16 : right + 16;
      y = clamp((top + bottom - ch) / 2, h - ch);
    } else if (y + ch > h - 12) {
      if (top >= ch + 28) y = top - ch - 16;
      else if (top > h - bottom && bottom > ch + 44 && bottom - top < h / 2) {
        y = 8;
        top = y + ch + 8;
      } else {
        // For a whole panel, leave its heading and first controls in the light.
        y = h - ch - 8;
        bottom = y - 8;
      }
    }
    Object.assign(spot.style, { left: left + "px", top: top + "px",
      width: Math.max(0, right - left) + "px", height: Math.max(0, bottom - top) + "px" });
    card.style.left = x + "px";
    card.style.top = y + "px";
  }

  dialog.addEventListener("cancel", e => { e.preventDefault(); finish(); });
  dialog.addEventListener("keydown", e => {
    e.stopPropagation();
    if (e.altKey || e.metaKey || e.ctrlKey || e.isComposing) return;
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      if (!e.repeat) show(index + (e.key === "ArrowRight" ? 1 : -1));
    }
  });
  const { signal } = events;
  window.addEventListener("resize", reveal, { signal });
  window.addEventListener("hashchange", finish, { signal });
  window.addEventListener("scroll", position, { capture: true, signal });
  trigger.closest("dialog")?.addEventListener("close", finish, { signal });
  document.body.append(dialog);
  dialog.showModal();
  show(0);
}
