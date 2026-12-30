import { storage } from "./fb.js?v=202612302233";
import { ref, getDownloadURL } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-storage.js";
import { el, scrollableTable } from "./ui.js?v=202612302233";

const urls = new Map();

// Keep the viewer inside its question, including when that question is being
// projected. Closing the lesson or leaving the page removes the image too.
function enlarge(opener, img, title, event) {
  const dialog = el("dialog", { class: "diagram-view", "aria-label": title });
  const copy = el("img", { src: img.currentSrc || img.src, alt: img.alt });
  const canvas = el("div", { class: "diagram-canvas", tabindex: 0, role: "region", "aria-label": title }, copy);
  const toggle = el("button", { class: "btn small", type: "button", onclick: () => size(!zoomed) });
  const close = el("button", { class: "btn small", type: "button", onclick: () => dialog.close() }, "Close");
  const lens = el("span");
  const overview = el("div", { class: "diagram-map", "aria-hidden": "true" }, [
    el("img", { src: copy.src, alt: "" }), lens,
  ]);
  // Carry only the reference shown by this question or print copy. Never
  // infer a hidden source from an image filename or question ID.
  const reference = img.closest(".qcard, .pq")?.querySelector(
    ":scope > .qhead .qsrc > .paper-ref, :scope > .pq-head > .pq-src"
  );
  const heading = el("strong", {}, [title, reference && el("small", {}, reference.textContent)]);
  dialog.append(el("div", { class: "diagram-tools" }, [heading, toggle, close]), canvas, overview);
  // On a narrow phone the overview shows which part of the figure is enlarged.
  // Panning itself stays native, including touch and arrow keys.
  // Save progress along each scrollable axis. Fit and rotation can temporarily
  // remove one or both scrollbars, so pixel offsets alone lose the reader's place.
  let zoomed, panX = 0, panY = 0, rangeX = 0, rangeY = 0;
  function frame() {
    if (!zoomed || !canvas.clientWidth) return;
    const w = canvas.scrollWidth, h = canvas.scrollHeight;
    const dx = w - canvas.clientWidth, dy = h - canvas.clientHeight;
    if (dx !== rangeX) canvas.scrollLeft = panX * dx;
    if (dy !== rangeY) canvas.scrollTop = panY * dy;
    rangeX = dx;
    rangeY = dy;
    if (dx) panX = Math.max(0, Math.min(1, canvas.scrollLeft / dx));
    if (dy) panY = Math.max(0, Math.min(1, canvas.scrollTop / dy));
    lens.style.width = 100 * canvas.clientWidth / w + "%";
    lens.style.height = 100 * canvas.clientHeight / h + "%";
    lens.style.left = 100 * panX * dx / w + "%";
    lens.style.top = 100 * panY * dy / h + "%";
  }
  function jump(e, target = e.currentTarget) {
    const r = target.getBoundingClientRect();
    if (!zoomed) size(true);
    canvas.scrollLeft = (e.clientX - r.left) * canvas.scrollWidth / r.width - canvas.clientWidth / 2;
    canvas.scrollTop = (e.clientY - r.top) * canvas.scrollHeight / r.height - canvas.clientHeight / 2;
    frame();
    canvas.focus({ preventScroll: true });
  }
  overview.addEventListener("click", jump);
  copy.addEventListener("click", e => { if (!zoomed) jump(e); });
  canvas.addEventListener("scroll", frame);
  const resize = new ResizeObserver(frame);
  resize.observe(canvas);
  resize.observe(copy);
  // Arrow keys should pan the diagram, even inside the teacher's paper preview.
  dialog.addEventListener("keydown", e => e.stopPropagation());
  dialog.addEventListener("close", () => {
    resize.disconnect();
    dialog.remove();
    opener.focus({ preventScroll: true });
  }, { once: true });
  // Keep the viewer outside option tap targets and table layout.
  const host = opener.closest(".paper")?.parentElement || opener.closest(".soltext, .answer-result, .qcard, .analysis-stem");
  (host || opener.parentElement).append(dialog);
  // WebKit pointer clicks can leave focus on the surrounding answer.
  // Restore the actual opener directly when the native dialogue closes.
  opener.focus({ preventScroll: true });
  dialog.showModal();
  function size(zoom) {
    if (zoomed) frame();
    zoomed = zoom;
    rangeX = rangeY = 0;
    canvas.classList.toggle("zoomed", zoom);
    overview.hidden = !zoom;
    toggle.textContent = zoom ? "Fit" : "Zoom in";
    frame();
    if (zoom) canvas.focus({ preventScroll: true });
  }
  dialog.style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
  // Only a direct tap identifies a detail. The magnifier, keyboard and
  // solution links always open the entire diagram.
  size(event.target === img && copy.clientWidth < 1.5 * img.clientWidth && canvas.clientWidth < 600);
  if (zoomed) jump(event, img);
  if (!zoomed) canvas.focus();
}

function interactive(img, title) {
  const opener = el("button", { type: "button", class: "diagram-open",
    "aria-label": "Enlarge " + title.toLowerCase(), "aria-haspopup": "dialog",
    onclick: e => { if (img.naturalWidth) enlarge(opener, img, title, e); },
  }, el("i", { class: "ti ti-zoom-in", "aria-hidden": "true" }));
  img.replaceWith(opener);
  opener.prepend(img);
  return opener;
}

// Let a reader consult the original stem from the solution without losing
// their place. Keep options and solution artwork out of the figure list.
export function questionFigureLinks(prompt, number) {
  const selector = ":scope > .diagram-open > img, :scope > .qtext .diagram-open > img";
  if (!prompt.querySelector(selector + ", .diagram-error")) return null;
  const links = el("span", { class: "question-figures noprint" });
  function update() {
    const figures = [...prompt.querySelectorAll(selector)];
    links.replaceChildren();
    figures.forEach((img, index) => {
      if (!img.naturalWidth) return;
      const label = figures.length === 1 ? "Figure" : "Figure " + (index + 1);
      const title = "Question " + number + " · " + label;
      links.append(el("button", { class: "linkbtn", type: "button", "aria-haspopup": "dialog",
        "aria-label": "View " + label.toLowerCase() + " for question " + number,
        onclick: e => enlarge(e.currentTarget, img, title, e),
      }, [el("i", { class: "ti ti-zoom-in", "aria-hidden": "true" }), label]));
    });
  }
  // A retry replaces the failed image. Listen on the original question.
  prompt.addEventListener("load", e => { if (e.target.closest(".diagram-open")) update(); }, true);
  update();
  return links;
}

// Only the on-screen preview adds a magnifier. Listen on the row so a
// successfully retried image gets the same controls as the original.
export function enablePaperZoom(row, label) {
  row.addEventListener("load", ({ target: img }) => {
    if (!img.matches("img") || img.closest("button, a, mjx-container")) return;
    const pictures = [...row.querySelectorAll("img")];
    const number = pictures.length > 1 ? " " + (pictures.indexOf(img) + 1) : "";
    const focused = img === document.activeElement;
    const open = interactive(img, label + " · Figure" + number);
    if (img.alt) open.setAttribute("aria-description", img.alt);
    img.removeAttribute("tabindex");
    if (focused) open.focus({ preventScroll: true });
  }, true);
  return row;
}

export function solutionText(html, { hidden = false, print = false } = {}) {
  if (!html) return null;
  const body = el("div", { class: "soltext", html, hidden });
  // Empty paragraphs from an editor are not a solution. A diagram alone can be.
  if (!body.textContent.trim() && !body.querySelector("img, math, svg")) return null;
  return print ? embeddedFigures(body, "Solution figure", { print }) : readingContent(body, "Solution");
}

// Each data table scrolls independently from the instructions around it.
// Leave nested tables intact. The scrolling styles only apply on screen.
export function wrapReadingTables(text, label) {
  for (const table of text.querySelectorAll("table:not([role=presentation])")) {
    if (!table.rows.length || table.parentElement.closest("table")) continue;
    const view = el("div", { class: "material-table", role: "group",
      "aria-label": table.caption?.textContent.trim() || label + " table" });
    table.replaceWith(view);
    view.append(table);
    scrollableTable(view, table.querySelector("tbody > tr > th[scope=row]:first-child"));
  }
}

export function readingContent(text, label) {
  wrapReadingTables(text, label);
  return embeddedFigures(text, label + " figure");
}

export function embeddedFigures(text, label, { print = false } = {}) {
  const images = text.querySelectorAll("img");
  images.forEach((img, i) => {
    const title = label + (images.length > 1 ? " " + (i + 1) : "");
    const view = print ? img : interactive(img, title);
    if (!print && img.alt) view.setAttribute("aria-description", img.alt);
    // Embedded images cannot be repaired by retrying a storage request.
    const unavailable = () => {
      const note = el("span", { class: "diagram-error muted", role: "status" }, title + " unavailable.");
      view.replaceWith(note);
    };
    if (!img.getAttribute("src")?.trim()) unavailable();
    else img.addEventListener("error", unavailable, { once: true });
  });
  return text;
}

// The preview adds its zoom control after a successful load.
export function figureImg(name, title) {
  const img = el("img", { class: "figure", alt: title || "Figure for this question" });
  const view = title ? interactive(img, title) : img;
  const url = urls.get(name) || getDownloadURL(ref(storage, "figures/" + name));
  urls.set(name, url);
  function failed() {
    if (urls.get(name) === url) urls.delete(name);
    const message = el("p", { class: "muted diagram-error", role: "status" }, "Figure unavailable. ");
    message.append(el("button", { class: "linkbtn noprint", type: "button", onclick: () => {
      const retry = figureImg(name, title);
      if (!title) retry.tabIndex = -1;
      message.replaceWith(retry);
      retry.focus({ preventScroll: true });
    } }, "Try again"));
    const focused = view === document.activeElement;
    view.replaceWith(message);
    if (focused) message.querySelector("button").focus({ preventScroll: true });
  }
  img.addEventListener("error", failed, { once: true });
  url.then(u => { img.src = u; }, () => img.dispatchEvent(new Event("error")));
  return view;
}
