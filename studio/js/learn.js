import { el, svg, loading, errMsg } from "./ui.js?v=202701022230";
import { subjectIcon } from "./subject-icon.js?v=202701022230";

const mascot = () => el("span", { class: "physics-guide path-mascot", "aria-hidden": "true" });
const symbol = name => el("i", { class: "ti ti-" + name, "aria-hidden": "true" });

export function featuredAssignment(item, when, { count, resume, temporary }) {
  const total = item.questionIds.length;
  const action = resume ? "Resume assignment" : "Start assignment";
  return el("section", { class: "path-hero priority-work" }, [
    el("div", {}, [
      el("strong", {}, [symbol("clock"), " ", when]),
      el("h2", {}, item.title),
      el("span", {}, count + " of " + total + " answered"),
      temporary && el("strong", {}, "Not saved"),
      el("progress", { value: count, max: total, "aria-label": "Questions answered" }),
    ]),
    mascot(),
    el("a", { class: "btn", "data-assignment": item.id, href: "#/do/" + item.cls.id + "/" + item.id,
      "aria-label": action + " · " + item.title }, action),
  ]);
}

export function quickPractice() {
  const shortcut = (url, icon, label, cls) => el("a", { href: "#/" + url, class: cls }, [
    symbol(icon), el("span", {}, label), symbol("chevron-right"),
  ]);
  return el("section", { class: "path-links" }, [
    el("h2", {}, "Quick practice"),
    shortcut("practise/topics", "arrows-shuffle", "Mix topics", "mix-shortcut"),
    shortcut("practise/mistakes", "refresh", "Review mistakes", "review-shortcut"),
    shortcut("experiments", "flask", "Experiments", "lab-link"),
  ]);
}

// Each row draws its own two halves. Neighbours meet at the same x even
// when a long title or a resume action makes one row taller.
function connector(stops, i) {
  const x = stops[i];
  const start = i ? (stops[i - 1] + x) / 2 : 50;
  const end = (x + (stops[i + 1] ?? x)) / 2;
  const path = svg("svg", { viewBox: "0 0 100 100", preserveAspectRatio: "none", class: "trail", "aria-hidden": "true" });
  path.append(svg("path", {
    d: `M${start} 0 Q${x} 20 ${x} 50 T${end} 100`,
    "vector-effect": "non-scaling-stroke", fill: "none", stroke: "currentColor",
    "stroke-width": 3, "stroke-linecap": "round", "stroke-dasharray": "1 9",
  }));
  return path;
}

export function chapterPath(uid, books, progress, start, selectedUnit, drafts = []) {
  const valid = books.filter(b => b.chapters?.length);
  if (!valid.length) return el("a", { class: "btn", href: "#/practise" }, "Choose topics");
  // The newest path set for each chapter is resumable without a fresh draw.
  const byChapter = new Map();
  for (const draft of drafts) {
    if (draft.pathChapter && !byChapter.has(draft.pathChapter)) byChapter.set(draft.pathChapter, draft);
  }
  const completed = new Set(progress?.completedChapters);
  const done = c => completed.has(String(c.id));
  const count = c => progress?.availableByChapter ? Math.min(3, progress.availableByChapter[c.id] || 0) : 3;
  const playable = c => count(c) || byChapter.has(String(c.id));
  const available = valid.filter(b => b.chapters.some(playable));
  const key = "physics:" + uid + ":unit";
  let unit;
  try { unit = sessionStorage.getItem(key); } catch { /* All units are still available. */ }
  const activity = new Map((progress?.byChapter || []).map(([id, count]) => [String(id), count]));
  const weight = b => b.chapters.reduce((sum, c) => sum + (activity.get(String(c.id)) || 0), 0);
  const suggested = available.reduce((best, b) => weight(b) > weight(best) ? b : best, available[0] || valid[0]);
  const picker = el("select", { "aria-label": "Choose a unit" }, valid.map(b =>
    el("option", { value: b.en }, "Unit " + b.book + " · " + b.en + (available.includes(b) ? "" : " · No practice"))));
  picker.value = valid.find(b => b.en === (selectedUnit || unit))?.en || suggested.en;
  const intro = el("div", { class: "unit-intro" });
  const heading = el("label", { class: "unit-heading" }, [intro, picker]);
  const route = el("div", { class: "path-route" });
  const panel = el("section", { class: "learning-path" }, [
    el("div", { class: "path-hero" }, [heading, mascot()]), route,
  ]);
  let pending = false;
  function draw() {
    const book = valid[picker.selectedIndex], chapters = book.chapters;
    const n = chapters.filter(done).length;
    // Keep the same recommendation on the path and at the end of each set.
    const pendingChapters = chapters.filter(c => !done(c) && count(c));
    const upcoming = [...pendingChapters.filter(c => count(c) === 3), ...pendingChapters.filter(c => count(c) < 3)];
    const latest = chapters.find(c => drafts[0]?.pathChapter === String(c.id));
    const current = latest || upcoming[0] || chapters.find(c => byChapter.has(String(c.id)));
    intro.replaceChildren(
      el("strong", {}, ["Unit " + book.book, symbol("chevron-down")]),
      el("h2", {}, book.en),
    );
    const empty = !available.includes(book);
    if (progress && (!empty || n)) intro.append(
      el("span", {}, n + " of " + chapters.length + " complete"),
      el("progress", { max: chapters.length, value: n, "aria-label": "Completed chapters" }),
    );
    route.replaceChildren();
    if (!current) {
      const i = picker.selectedIndex;
      const others = [...valid.slice(i + 1), ...valid.slice(0, i)];
      const next = others.find(b => b.chapters.some(c => !done(c) && playable(c)))
        || (empty && others.find(b => available.includes(b)));
      if (empty) route.append(el("p", { role: "status" }, "No practice questions available for this unit right now."));
      if (next) route.append(el("button", { type: "button", class: "path-continue", onclick: () => {
        picker.value = next.en;
        picker.dispatchEvent(new Event("change"));
        picker.focus();
      } }, "Continue to " + next.en + " →"));
      else if (empty) route.append(el("a", { class: "btn", href: "#/experiments" }, "Explore experiments →"));
      if (empty) return;
    }
    const stops = chapters.map((chapter, i) => chapter === current ? 25 : [28, 42, 53, 33][i % 4]);
    const rows = chapters.map((chapter, i) => {
      const title = chapter.en || "Chapter " + chapter.no;
      const active = chapter === current, size = count(chapter);
      const draft = byChapter.get(String(chapter.id));
      const resume = draft && (draft.total > 1 ? "Resume Q" + draft.position : "Resume");
      const action = resume || (!progress ? "Start practice" : size === 1 ? "Start 1 question" : "Start " + size + " questions");
      const button = el("button", { type: "button", class: "path-step",
        disabled: !size && !draft, "aria-label": (resume || (!size ? "Unavailable" : done(chapter) ? "Practise again" : action)) + ": " + title,
        title: resume || (!size ? "Unavailable for practice" : done(chapter) ? "Completed · Practise again" : "Practise " + title),
      }, [
        active ? subjectIcon(title) : null,
        el("span", { class: "path-token" }, symbol(done(chapter) ? "check" : active ? "player-play" : !size && !draft ? "minus" : "arrow-right")),
        el("span", { class: "path-caption" }, [
          el("strong", {}, title),
          active && draft ? el("small", {}, [
            draft.count + " of " + draft.total + (draft.count === draft.total ? " · Not submitted" : " answered"),
            draft.flagged ? " · " + draft.flagged + " unsure" : "",
            draft.temporary ? el("strong", { class: "unsaved-set" }, "Not saved") : null,
          ]) : null,
          active ? el("span", { class: "path-start" }, [symbol("player-play"), action])
            : draft ? el("small", {}, resume) : !size ? el("small", {}, "Unavailable for practice") : null,
        ]),
      ]);
      const row = el("li", { style: "--x:" + stops[i] + "%", class: "path-row" + (active ? " is-next" : done(chapter) ? " is-done" : "") },
        [connector(stops, i), button]);
      if (draft) {
        row.classList.add("is-resuming");
        button.addEventListener("click", () => {
          if (!pending) location.hash = "#/practice/" + draft.id;
        });
      }
      if (draft && (!active || !size)) return row;
      const drawButton = draft ? el("button", { type: "button", class: "linkbtn path-new",
        "aria-label": "Start a new set: " + title }, "New set") : button;
      if (draft) row.append(drawButton);
      drawButton.addEventListener("click", async () => {
        if (pending) return;
        pending = true;
        more.disabled = picker.disabled = true;
        route.setAttribute("aria-busy", "true");
        drawButton.setAttribute("aria-busy", "true");
        const loadingText = loading("Preparing questions…");
        row.append(loadingText);
        route.querySelector(".path-error")?.remove();
        try {
          const steps = upcoming.filter(c => c !== chapter).map(c =>
            ({ chapter: String(c.id), title: c.en || "Chapter " + c.no, count: count(c) }));
          await start("practice", { chapter: String(chapter.id), count: size }, () => row.isConnected, { steps });
        } catch (error) {
          const reason = error.code?.endsWith("not-found") ? "No practice questions available here. Choose another chapter." : errMsg(error);
          const alert = el("p", { class: "path-error", role: "alert" }, reason);
          row.querySelector(".path-error")?.remove();
          row.append(alert);
          alert.scrollIntoView?.({ block: "nearest" });
        } finally {
          pending = more.disabled = picker.disabled = false;
          route.removeAttribute("aria-busy");
          drawButton.removeAttribute("aria-busy");
          loadingText.remove();
        }
      });
      return row;
    });
    const selected = Math.max(0, chapters.indexOf(current));
    const limit = window.matchMedia?.("(max-width:865px)").matches ? 3 : 5;
    const first = Math.max(0, Math.min(selected - Math.floor(limit / 2), rows.length - limit));
    const list = el("ol", { id: "learn-chapters", class: "chapter-list" });
    const more = el("button", { class: "linkbtn path-more", type: "button", "aria-controls": list.id });
    const expandedKey = key + ":" + book.book + ":expanded";
    let expanded = false;
    try { expanded = sessionStorage.getItem(expandedKey) === "1"; } catch { /* Tab storage is optional. */ }
    function showChapters() {
      // Keep the shortcut above the path when the chapter is further down a long list.
      if (latest) rows[selected].classList.toggle("is-latest", selected - (expanded ? 0 : first) < 3);
      list.start = expanded ? 1 : first + 1;
      list.replaceChildren(...(expanded ? rows : rows.slice(first, first + limit)));
      more.textContent = expanded ? "Show fewer chapters" : "Show all " + rows.length + " chapters";
      more.setAttribute("aria-expanded", String(expanded));
    }
    showChapters();
    more.addEventListener("click", () => {
      expanded = !expanded;
      try {
        if (expanded) sessionStorage.setItem(expandedKey, "1");
        else sessionStorage.removeItem(expandedKey);
      } catch { /* Still usable without storage. */ }
      showChapters();
      const focus = expanded ? rows.slice(first ? 0 : limit).find(row => row.querySelector("button:enabled")) : rows[selected];
      const target = focus?.querySelector("button:enabled") || more;
      target.focus({ preventScroll: true });
      target.scrollIntoView?.({ block: "center" });
    });
    const mix = el("a", { class: "path-mix", href: "#/practise/topics" }, [symbol("arrows-shuffle"), "Mix topics"]);
    const actions = el("div", { class: "path-actions" }, [mix, rows.length > limit ? more : null]);
    route.append(list, actions);
  }
  picker.addEventListener("change", () => {
    try { sessionStorage.setItem(key, picker.value); } catch { /* Session storage is optional. */ }
    draw();
  });
  draw();
  return panel;
}
