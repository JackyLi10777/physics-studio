import { tourButton } from "./tour.js?v=202701022230";
import { el } from "./ui.js?v=202701022230";

// Each scope names a whole book, a chapter, or a subtopic. Skills, form and
// popularity still narrow the union. Grouping the options keeps the same
// vocabulary as the single-topic controls.
export function inScope(q, s) {
  if (s.topic) return q.topic === s.topic;
  if (s.chapter) return (q.chapters || []).includes(s.chapter);
  return (q.subtopics || []).includes(s.subtopic);
}

// The teacher may add a single question at a time or pick some by hand.
// Start with the least represented topic across the whole paper. A question
// tagged with two topics counts towards both, but only occupies one place.
export function mixedSample(questions, scopes, n, { selected = [], coverOnly = false } = {}) {
  if (!scopes?.length) return questions.slice(0, n);
  const groups = scopes.map(scope => ({
    scope, count: selected.filter(q => inScope(q, scope)).length,
    pool: questions.filter(q => inScope(q, scope)),
  }));
  const chosen = new Map();
  while (chosen.size < n) {
    let target;
    for (const group of groups) {
      if (coverOnly && group.count) continue;
      while (group.pool.length && chosen.has(group.pool.at(-1).id)) group.pool.pop();
      if (group.pool.length && (!target || group.count < target.count)) target = group;
    }
    if (!target) break;
    const question = target.pool.pop();
    chosen.set(question.id, question);
    for (const group of groups) if (inScope(question, group.scope)) group.count++;
  }
  return [...chosen.values()];
}

const button = (text, style, onclick) => el("button", { type: "button", class: style, onclick }, text);
const matches = (a, b) => Object.entries(a).every(([key, value]) => b[key] === value);

// A numeric search matches chapter IDs, including elective IDs (A1, W1).
// Match against the actual syllabus instead of constructing numbers that
// may be omitted from the bank or outside this student's form.
const electiveBook = { a: 6, w: 7 };
function chapterTerm(text) {
  const m = text.match(/^(?:ch\.?\s*)?([aw]?)(\d+)(?:\s*[-–—]\s*([aw]?)(\d+))?$/);
  if (!m || (m[3] && m[3] !== m[1])) return null;
  const lo = Number(m[2]), hi = Number(m[4] || m[2]);
  if (!Number.isSafeInteger(hi) || lo > hi) return null;
  const prefix = m[1];
  return { prefix, lo, hi, matches(id) {
    const digits = String(id).toLowerCase().match(/^([aw]?)(\d+)$/);
    return digits && prefix === digits[1] && lo <= Number(digits[2]) && Number(digits[2]) <= hi;
  } };
}

// Report gaps from the rows we can actually show. Never expand an arbitrary
// range into a list or silently accept part of a mistyped range on Enter.
function chapterGaps({ prefix, lo, hi }, matches) {
  const numbers = matches.filter(x => x.item.level === 1)
    .map(x => Number(x.item.chapter.slice(prefix.length))).sort((a, b) => a - b);
  const gaps = [];
  const label = prefix ? "B" + electiveBook[prefix] + " Ch " : "";
  let next = lo;
  for (const n of [...numbers, hi + 1]) {
    if (n > next) gaps.push(label + next + (n === next + 1 ? "" : "–" + (n - 1)));
    next = n + 1;
  }
  return gaps;
}

// Split a shorthand list only when every part is a chapter number. Phrases
// such as "Force and Motion" and chapter titles with commas must stay intact.
function chapterNumbers(query) {
  // In a printed elective reference, bare numbers in the same list
  // belong to that book. An explicit "Ch" starts a new reference.
  query = query.replace(/\bbook (6|7) ch(?:apter)?\.?\s*(?=\d)/g, "b$1 ch ")
    .replace(/\bb([67])\s*ch(?:apters?)?\.?\s*(\d+(?:\s*(?:[-–—,、;+&]|and|to)\s*\d+)*)(?=\s*(?:$|[,、;+&]))/g,
      (_, book, list) => list.replace(/\d+/g, n => (book === "6" ? "a" : "w") + n));
  const numbers = query.replace(/\b(?:ch|chapters?)\.?\s*(?=[aw]?\d)/g, "")
    .replace(/(\d)\s*(?:[-–—]|to)\s*(?=[aw]?\d)/g, "$1-")
    .split(/[\s,、;/+&]+|\band\b/).filter(Boolean);
  return numbers.length && numbers.every(chapterTerm) ? numbers : null;
}

export function chapterFilter(query) {
  const ranges = chapterNumbers(query)?.map(chapterTerm);
  return ranges && (id => ranges.some(range => range.matches(id)));
}

function searchTerms(query, rows) {
  if (!query) return [];
  const numbers = chapterNumbers(query);
  if (numbers) return numbers;
  // A comma can belong to a title even in a list of several chapters.
  // Only join neighbouring fragments found together in a syllabus label.
  return query.split(/[、;+]+/).flatMap(group => {
    const terms = [];
    for (const part of group.split(",").map(s => s.trim()).filter(Boolean)) {
      const phrase = terms.at(-1) + ", " + part;
      if (terms.length && rows.some(x => x.item.label.toLowerCase().includes(phrase))) {
        terms[terms.length - 1] = phrase;
      } else terms.push(part);
    }
    return terms;
  });
}

// Keep the printed book numbers visible in the picker and in the draft.
// Only join adjacent chapters, even when the syllabus omits a chapter.
function chapterRanges(numbers) {
  const ranges = [];
  for (const n of numbers) {
    const last = ranges.at(-1);
    if (last && Number(last.end) + 1 === Number(n)) last.end = n;
    else ranges.push({ start: n, end: n });
  }
  return ranges.map(r => r.start === r.end ? r.start : r.start + "–" + r.end).join(", ");
}

const byChapter = (a, b) => a.chapter.localeCompare(b.chapter, "en", { numeric: true });
function chapterList(items) {
  const groups = new Map();
  for (const { prefix, number } of items) {
    if (!groups.has(prefix)) groups.set(prefix, []);
    groups.get(prefix).push(number);
  }
  return [...groups].map(([prefix, numbers]) => prefix + chapterRanges(numbers)).join(", ");
}

// Students can start practice or a redo here. Teacher tools only apply the selection.
const practiceOptions = new WeakMap();
export function configurePracticePicker(node, options) {
  practiceOptions.set(node, options);
}

export function topicPicker(books, controls, initial, onChange) {
  const options = [];
  // An index saves scrolling through the full syllabus. Keep short, filtered
  // lists (e.g. F3 and most students' mistakes) directly selectable.
  const useIndex = books.length > 1 && books.reduce((n, b) => n + b.chapters.length, 0) > 10;
  for (const book of books) {
    const group = book.book ? "Book " + book.book + " · " + book.en : book.en;
    const numbers = book.chapters.map(ch => String(ch.no ?? ch.id));
    options.push({ label: group, scope: { topic: book.en }, group, level: 0, count: book.count,
      book: book.book, numbers });
    for (const ch of book.chapters) {
      const elective = String(ch.id).match(/^([AW])(\d+)$/);
      const volume = book.book || (elective && electiveBook[elective[1].toLowerCase()]);
      const prefix = volume > 5 ? `B${volume} Ch ` : "Ch ";
      const number = book.book ? ch.no ?? ch.id : elective?.[2] ?? ch.no ?? ch.id;
      const title = (prefix + number + " " + ch.en).trim();
      const parent = { group, chapter: String(ch.id), prefix, number, title };
      options.push({ ...parent, label: title, scope: { chapter: String(ch.id) }, level: 1, count: ch.count });
      for (const subtopic of ch.subtopics || []) {
        options.push({ ...parent, label: subtopic, scope: { subtopic }, level: 2 });
      }
    }
  }
  let applied = [];
  const open = button("Choose topics", "btn mix-open", edit);
  open.setAttribute("aria-haspopup", "dialog");
  const summary = el("div", { class: "mix-picks" });
  const current = el("span", { class: "mix-current" });
  const node = el("div", { class: "mix-picker", hidden: !options.length }, [current, open, summary]);
  function showScope() {
    const single = initial();
    current.textContent = applied.length
      ? applied.length + (applied.length === 1 ? " topic" : " topics")
      : (single && options.find(item => matches(single, item.scope))?.label) || "All topics";
    open.textContent = applied.length || single ? "Edit topics" : "Choose topics";
  }
  for (const control of controls) control.addEventListener("change", showScope);
  showScope();

  function focusTag(index) {
    const details = summary.querySelector("details");
    if (details) details.open = true;
    const tags = summary.querySelectorAll(".mix-tag");
    (tags[index] || tags[tags.length - 1] || open).focus();
  }

  function apply(items, notify = true) {
    applied = items;
    controls.forEach(c => { c.hidden = !!items.length; c.value = ""; });
    showScope();
    const allChapters = items.every(x => x.scope.chapter);
    const display = allChapters ? [...items].sort(byChapter) : items;
    const tags = display.map((item, index) => {
      const remove = button(item.label, "mix-tag", () => {
        apply(items.filter(x => x !== item));
        const undo = button("Undo", "linkbtn mix-undo", () => {
          apply(items);
          focusTag(index);
        });
        undo.setAttribute("aria-label", "Undo removal of " + item.label);
        current.append(" ", undo);
        focusTag(index);
      });
      remove.append(el("span", { "aria-hidden": "true" }, "×"));
      remove.setAttribute("aria-label", "Remove " + item.label);
      return remove;
    });
    if (items.length > 3) {
      const title = allChapters ? chapterList(display) : "Show selected topics";
      summary.replaceChildren(el("details", {}, [
        el("summary", {}, title), el("div", { class: "mix-tags" }, tags),
      ]));
    } else summary.replaceChildren(...tags);
    if (notify) onChange();
  }

  function edit() {
    const single = initial();
    let picked = new Set(applied.length ? applied : single ? options.filter(x => matches(single, x.scope)) : []);
    // A complete search can propose extra chapters. Review, counts and
    // confirmation use the same selection, without committing a search on Back.
    let selection;
    const modal = el("dialog", { class: "mix-dialog", "aria-label": "Choose topics" });
    const filter = el("input", { type: "search", placeholder: "Topic or chapters, e.g. 5–8, 18", "aria-label": "Find topics" });
    const missing = el("p", { class: "mix-missing", role: "status" });
    const include = el("input", { type: "checkbox", checked: true, onchange: () => paint() });
    const earlier = el("span");
    const retained = el("div", { class: "mix-option mix-retained" }, el("label", {}, [include, earlier]));
    const list = el("div", { class: "mix-list" }, [missing, retained]);
    // Toggling earlier picks is reversible until the next edit. Nothing is
    // applied to the parent form until Use selection or Start.
    function keepVisibleSelection() {
      if (include.checked) return;
      picked = new Set(selection);
      include.checked = true;
    }
    const practice = practiceOptions.get(node);
    const redo = practice?.redo;
    let size, pool, ignoreFilters = false;
    const done = button("", practice ? "linkbtn mix-done" : "btn primary mix-done", () => {
      if (size) practice.setSize(size);
      if (ignoreFilters) practice.clearFilters();
      apply([...selection]);
      modal.close();
    });
    const openBooks = new Set([...picked].filter(x => x.level > 0).map(x => x.group));
    const expanded = new Set([...picked].filter(x => x.level === 2).map(x => x.chapter));
    const covers = (parent, child) => parent.group === child.group && parent.level < child.level
      && (!parent.level || parent.chapter === child.chapter);
    function choose(item) {
      for (const x of picked) if (covers(item, x)) picked.delete(x);
      picked.add(item);
    }
    // Unticking one child of a whole book keeps the other chapters. If
    // necessary split just this chapter into the remaining subtopics.
    function unpick(item) {
      const whole = [...picked].find(x => covers(x, item));
      if (whole) {
        picked.delete(whole);
        for (const sibling of options) {
          if (sibling.level === whole.level + 1 && covers(whole, sibling)) picked.add(sibling);
        }
        return unpick(item);
      }
      for (const x of picked) if (x === item || covers(item, x)) picked.delete(x);
    }
    const rows = options.map(item => {
      const box = el("input", { type: "checkbox", value: Object.values(item.scope)[0] });
      const toggle = item.level === 1 && options.some(x => x.chapter === item.chapter && x.level === 2)
        ? button("", "mix-expand", () => {
          if (expanded.has(item.chapter)) expanded.delete(item.chapter); else expanded.add(item.chapter);
          paint();
        }) : null;
      toggle?.setAttribute("aria-label", "Subtopics for " + item.label);
      const count = practice ? el("span", { class: "mix-count", hidden: true })
        : item.count ? el("span", { class: "mix-count" }, String(item.count)) : null;
      const label = el("label", {}, [box, item.label, count]);
      const row = el("div", { class: "mix-option depth-" + item.level }, [label, toggle]);
      let bookToggle;
      if (useIndex && item.level === 0 && item.numbers.length) {
        box.setAttribute("aria-label", "Select all of " + item.label);
        label.classList.add("mix-whole");
        label.replaceChildren(box);
        bookToggle = button("", "mix-book", () => {
          if (openBooks.has(item.group)) openBooks.delete(item.group); else openBooks.add(item.group);
          paint();
          bookToggle.scrollIntoView?.({ block: "nearest" });
        });
        bookToggle.append(el("span", {}, [item.scope.topic, el("small")]));
        row.append(bookToggle);
        if (count) row.append(count);
      }
      list.append(row);
      box.addEventListener("change", () => {
        keepVisibleSelection();
        if (reviewing || useMatches) picked = new Set(selection);
        edited = true;
        if (box.checked) {
          choose(item);
          if (item.level > 0) openBooks.add(item.group);
        } else unpick(item);
        const removed = reviewing && !box.checked;
        paint();
        if (removed) (reviewing ? selected : filter).focus();
      });
      return { item, row, box, toggle, bookToggle, count, words: [item.group, item.title, item.label].join(" ").toLowerCase() };
    });
    const empty = el("p", { class: "muted" }, "No match. Try a topic or chapter numbers, e.g. 5–8, 18.");
    // A typed range is a shortcut. An explicit tick or untick takes priority
    // until the next search, including a partial selection within a chapter.
    let matchingChapters = [], edited = false, useMatches = false, canConfirm = false;
    function keepMatches() {
      keepVisibleSelection();
      edited = true;
      for (const item of matchingChapters) choose(item);
    }
    const addAll = button("", "linkbtn mix-all", () => {
      const searchAgain = useMatches;
      keepMatches();
      if (searchAgain) {
        filter.value = "";
        list.scrollTop = 0;
      }
      paint();
      (searchAgain ? filter : selected).focus();
    });
    list.append(empty);
    let reviewing = false, scroll = 0;
    const selected = button("", "linkbtn mix-selected", () => {
      if (!reviewing) scroll = list.scrollTop;
      reviewing = !reviewing;
      paint();
      list.scrollTop = reviewing ? 0 : scroll;
    });
    const clear = button("Clear all", "linkbtn", () => {
      keepVisibleSelection();
      if (reviewing || !filter.value.trim()) {
        picked.clear();
        openBooks.clear();
        expanded.clear();
      }
      list.scrollTop = 0;
      filter.value = "";
      paint();
      filter.focus();
    });
    const start = practice && button("", "btn primary mix-start", () => {
      done.click();
      practice.start();
    });
    const questions = practice && el("select", { "aria-label": "Questions", onchange: () => adjust(0) },
      Array.from({ length: practice.max + 1 }, (_, i) => el("option", { value: i, hidden: !i }, String(i))));
    function adjust(by) {
      size = Number(questions.value) + by;
      paint();
    }
    const less = practice && button("−", "", () => adjust(-1));
    const more = practice && button("+", "", () => adjust(1));
    const total = practice && el("small", { role: "status" });
    const hint = practice && el("small", { class: "mix-hint" });
    const resetFilters = practice && button("Clear filters", "linkbtn", () => {
      ignoreFilters = !ignoreFilters;
      showCounts();
      resetFilters.focus({ preventScroll: true });
    });
    function showCounts() {
      pool = practice.pool(ignoreFilters);
      if (!pool) return;
      for (const { item, count } of rows) {
        const n = pool.reduce((sum, g) => sum + (inScope(g, item.scope) ? g.count : 0), 0);
        count.hidden = false;
        count.textContent = String(n);
        count.setAttribute("aria-label", n + " available");
      }
      paint();
    }
    const coverage = practice && el("div", { class: "mix-hint", role: "status" });
    function paint() {
      const query = filter.value.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
      const terms = searchTerms(query, rows);
      const found = new Set(), unmatched = [];
      let quickPick = terms.length > 0;
      for (const term of terms) {
        const number = chapterTerm(term);
        const matches = rows.filter(x => number ? number.matches(x.item.chapter) : x.words.includes(term));
        if (number && (!matches.length || number.lo < number.hi)) unmatched.push(...chapterGaps(number, matches));
        else if (!matches.length) unmatched.push(term);
        for (const row of matches) found.add(row);
        // A name must identify a single chapter. Never turn a book or a
        // subtopic search into a wider selection on Enter.
        if (!number) {
          const chapter = matches.find(x => x.item.level === 1);
          if (!chapter || matches.some(x => x.item.chapter !== chapter.item.chapter)) quickPick = false;
        }
      }
      const hits = rows.filter(x => !terms.length || found.has(x));
      const hitBooks = new Set(hits.filter(x => x.item.level === 0).map(x => x.item.group));
      const groups = new Set(hits.map(x => x.item.group)), chapters = new Set(hits.map(x => x.item.chapter));
      const subtopics = new Set(hits.filter(x => x.item.level === 2 && terms.some(term =>
        x.item.label.toLowerCase().includes(term) && !x.item.title.toLowerCase().includes(term))).map(x => x.item));
      const checked = item => picked.has(item) || [...picked].some(x => covers(x, item));
      const partial = item => [...picked].some(x => covers(item, x));
      const chapterHits = hits.filter(x => x.item.level === 1).map(x => x.item);
      const exact = quickPick && chapterHits.length > 0 && chapterHits.every(item => item.count !== 0);
      canConfirm = exact && !unmatched.length;
      matchingChapters = exact ? chapterHits.filter(item => !checked(item)) : [];
      useMatches = canConfirm && !edited && matchingChapters.length > 0 && !matchingChapters.some(partial);
      selection = useMatches ? new Set([...picked, ...matchingChapters]) : picked;
      // A name search can hide earlier choices just like a chapter range.
      // Compare actual rows: all books share an undefined chapter ID.
      const extra = query && hits.length && !unmatched.length
        ? [...picked].filter(item => !hits.some(hit => hit.item === item)) : [];
      retained.hidden = reviewing || !extra.length;
      if (extra.length) {
        const names = extra.every(item => item.level === 1) ? chapterList(extra.sort(byChapter))
          : extra.map(item => item.book ? "Book " + item.book : item.level === 1 ? item.prefix + item.number : item.label).join(", ");
        const earlierOnly = selection.size === extra.length && !hits.some(({ item }) => checked(item));
        earlier.textContent = (earlierOnly ? "Keep " : "Also include ") +
          (extra.length > 1 && names.length > 44 ? extra.length + " earlier topics" : names);
        if (!include.checked) {
          selection = new Set([...selection].filter(item => !extra.includes(item)));
          // Rows are ordered book → chapter → subtopic. Keep the checked
          // matches covered by a hidden parent, once at the broadest match.
          for (const { item } of hits) {
            if (checked(item) && ![...selection].some(parent => covers(parent, item))) selection.add(item);
          }
        }
      }
      // Check exactly what Start or Apply would use, including a single match.
      const preview = [...selection];
      if (!selection.size) reviewing = false;
      missing.textContent = !reviewing && hits.length && unmatched.length ? "No match for " + unmatched.join(", ") : "";
      addAll.hidden = reviewing || !matchingChapters.length;
      addAll.textContent = useMatches ? "Keep & search again" : matchingChapters.length === 1 ? "Add " + chapterList(matchingChapters)
        : "Add " + matchingChapters.length + " chapters";
      const browseIndex = useIndex && !query && !reviewing;
      for (const { item, row, box, toggle, bookToggle } of rows) {
        box.checked = selection.has(item) || (!reviewing && preview.some(parent => covers(parent, item)));
        box.indeterminate = !box.checked && item.level < 2 && preview.some(child => covers(item, child));
        // A book heading above a search result mustn't select hidden chapters.
        box.hidden = item.count === 0 || (item.level === 0 && !hitBooks.has(item.group) && !reviewing);
        box.disabled = box.hidden;
        const show = expanded.has(item.chapter);
        row.hidden = reviewing ? !selection.has(item) : !item.level ? !groups.has(item.group)
          : (browseIndex && !openBooks.has(item.group)) || !chapters.has(item.chapter)
            || (item.level === 2 && !show && !subtopics.has(item));
        if (bookToggle) {
          bookToggle.disabled = !browseIndex;
          if (browseIndex) {
            const open = openBooks.has(item.group);
            bookToggle.setAttribute("aria-expanded", String(open));
            const detail = bookToggle.querySelector("small");
            const picks = !open && box.indeterminate ? preview.filter(child => covers(item, child)) : [];
            const prefix = item.book ? "Book " + item.book + " · " : "";
            // A selected subtopic does not imply the whole chapter is included.
            const scope = picks.some(p => p.level === 2)
              ? picks.length === 1 ? picks[0].label : picks.length + " topics"
              : "Ch " + chapterRanges(picks.length ? picks.sort(byChapter).map(p => p.number) : item.numbers);
            const chosen = !open && (box.checked || box.indeterminate);
            detail.classList.toggle("mix-chosen", chosen);
            detail.textContent = prefix + scope + (chosen ? " selected" : "");
          } else bookToggle.removeAttribute("aria-expanded");
        }
        if (toggle) {
          toggle.hidden = reviewing;
          toggle.setAttribute("aria-expanded", String(show));
        }
      }
      empty.hidden = reviewing || !!hits.length;
      filter.hidden = reviewing;
      clear.hidden = !picked.size && !query;
      clear.textContent = query && !reviewing ? "Clear search" : "Clear all";
      selected.disabled = !selection.size;
      selected.setAttribute("aria-pressed", String(reviewing));
      selected.textContent = reviewing ? (query ? "Back to search" : "Show all")
        : selection.size ? "Review " + selection.size + (selection.size === 1 ? " topic" : " topics")
        : practice && !query ? "All topics" : "";
      // A typo in a fresh search must not start an unrelated, earlier set.
      done.disabled = !!query && (!selection.size || (!reviewing && !edited && unmatched.length > 0));
      done.textContent = useMatches && !reviewing && include.checked
        ? (picked.size ? "Add " : "Use ") + matchingChapters.length + (matchingChapters.length === 1 ? " chapter" : " chapters")
        : practice ? "Apply & return" : picked.size || query ? "Use selection" : "Use all topics";
      if (practice) {
        const scopes = preview.map(item => item.scope);
        const { topics, note } = practice.describeMix(scopes, pool);
        const available = done.disabled ? 0 : pool?.reduce((sum, g) => sum + (!scopes.length || scopes.some(scope => inScope(g, scope)) ? g.count : 0), 0);
        const max = Math.min(available ?? practice.max, practice.max);
        const n = Math.min(size ?? practice.defaultSize(topics), max);
        questions.value = String(n);
        for (const option of questions.options) {
          const value = Number(option.value);
          option.disabled = value === 0 || value > max;
          option.hidden = option.disabled;
        }
        questions.disabled = max <= 1;
        less.disabled = n <= 1;
        more.disabled = n >= max;
        start.disabled = done.disabled || !n;
        start.textContent = done.disabled ? (hits.length ? "Choose a topic" : "No matching topics")
          : n ? (redo ? "Redo " : "Start ") + n + (n === 1 ? " question" : " questions") : "No questions available";
        practice.suggestSize(coverage, questions, Math.min(available ?? Infinity, topics));
        total.textContent = available != null && !done.disabled ? available + " available" : "";
        const info = [];
        if (note) info.push(note);
        const filters = practice.filters?.();
        if (filters) {
          if (!ignoreFilters) info.push(filters);
          resetFilters.textContent = ignoreFilters ? "Restore filters" : "Clear filters";
        }
        hint.replaceChildren(info.join(" · "));
        if (filters) hint.append(resetFilters);
      }
    }
    filter.addEventListener("keydown", event => {
      if (event.key !== "Enter" || event.isComposing || event.repeat || !canConfirm) return;
      // WebKit can otherwise activate the opener again when focus returns.
      event.preventDefault();
      if (picked.size && include.checked && useMatches) {
        keepMatches();
        paint();
        filter.focus();
        filter.select();
      } else done.click();
    });
    filter.addEventListener("input", () => { keepVisibleSelection(); edited = false; paint(); list.scrollTop = 0; });
    if (practice) {
      const back = button("‹", "linkbtn mix-back", () => modal.close());
      back.setAttribute("aria-label", "Cancel");
      less.setAttribute("aria-label", "Fewer questions");
      more.setAttribute("aria-label", "More questions");
      filter.placeholder = redo ? "Find a topic or chapter" : "Find a topic or try 5–8, 18";
      const title = redo ? "Review" : "Mix topics";
      modal.setAttribute("aria-label", title);
      modal.classList.add("mix-practice");
      const tour = tourButton(() => {
        const find = { target: () => filter, title: "Find a topic", text: redo
          ? "Search your mistakes by topic or chapter number."
          : "Type a topic or enter chapters together, for example 5–8, 18." };
        if (!empty.hidden || (missing.textContent && done.disabled)) return [
          { target: () => filter, title: "Check your search", text: empty.hidden
            ? "Some chapters didn’t match. Edit the search or tick the chapters you want below."
            : "No match. Try a shorter name or a single chapter number." },
          { target: () => clear, title: "Browse again", text: "Clear the search to see all topics. Your earlier choices stay ticked." },
        ];
        const mix = { target: () => list, title: reviewing ? "Check your topics" : "Mix chapters",
          text: reviewing ? "Untick a topic to remove it from this set."
            : useIndex && !filter.value.trim() ? "Open a book to pick chapters. Tick the box on the right for the whole book."
            : "Tick the topics you want. You can choose from more than one chapter." };
        const steps = [find, mix];
        if (reviewing) steps.push({ target: () => selected, title: "Add more topics", text: "Return to the list to add topics without losing these choices." });
        else if (useMatches) steps.push({ target: () => addAll, title: "Keep & search again", text: "Keep the ticked chapters and look for more in another unit." });
        if (start.disabled) {
          if (resetFilters.isConnected && !ignoreFilters) steps.push({ target: () => resetFilters,
            title: "Try without filters", text: "Clear the filters to look for more questions in the same topics." });
          return steps;
        }
        if (!questions.disabled) steps.push({ target: () => modal.querySelector(".mix-length"),
          title: "Choose a length", text: "Pick a number or use − and +. Allow at least one question per topic." });
        steps.push({ target: () => start, title: "Ready to practise?", text: redo
          ? "Redo the questions now, or apply your choices and return to Review."
          : selection.size ? "Start with your chosen topics, or use the selection to adjust filters first."
          : "Start with all topics, or tick chapters to narrow your practice." });
        return steps;
      }, "Tour");
      modal.append(el("header", {}, [back, el("h2", {}, title), tour, clear]),
        filter, addAll, list,
        el("div", { class: "mix-length" }, [el("strong", {}, [el("span", {}, "Questions"), total]),
          el("div", {}, [less, questions, more])]),
        el("footer", {}, [selected, done, hint, coverage, start]));
    } else modal.append(el("header", {}, [el("h2", {}, "Choose topics"), button("Cancel", "linkbtn", () => modal.close())]),
      filter, addAll, list, el("footer", {}, [selected, clear, done]));
    paint();
    node.append(modal);
    // The native dialog restores focus synchronously. The later close event
    // must not steal it from the next input (e.g. the random question count).
    modal.addEventListener("close", () => modal.remove(), { once: true });
    open.focus({ preventScroll: true });
    modal.showModal();
    if (practice?.ready) practice.ready.then(() => { if (modal.open) showCounts(); });
    else if (practice) showCounts();
    // Leave room for the choices on phones. Focus opens the on-screen keyboard.
    if (window.matchMedia?.("(pointer: fine)").matches) filter.focus();
  }
  return { node, open: edit, reset: () => apply([]), restore(scopes) {
      const items = scopes.map(s => options.find(x => matches(x.scope, s))).filter(Boolean);
      if (items.length) apply(items, false);
    }, get scopes() { return applied.map(x => x.scope); },
    matches: q => !applied.length || applied.some(x => inScope(q, x.scope)) };
}
