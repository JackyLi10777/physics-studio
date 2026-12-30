import { el, mount, toDate, dueLabel, fmtDate, schoolDate, hkDay, readDeadline, deadlineOrder, loading } from "./ui.js?v=202612302233";

// Restore the assignment, even if its deadline or submission changed while it was open.
export function rememberAssignment(page, user, inWork = false) {
  page.addEventListener("click", event => {
    const link = event.target.closest("a[data-assignment]");
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    history.replaceState({ ...history.state, assignmentReturn: { uid: user.uid, id: link.dataset.assignment } }, "");
    const workList = inWork ? location.hash : undefined;
    location.hash = link.hash;
    history.replaceState({ fromAssignments: user.uid, workList }, "");
  });
}

const sections = [
  ["todo", "To do", "#/assignments"],
  ["missing", "Missing", "#/assignments/missing"],
  ["done", "Done", "#/assignments/done"],
];

const dayMs = 86400000;

// Both Learn and Work move on at the next local deadline or school midnight.
export function nextWorkChange({ pending, submitted }, now, midnight = +readDeadline(hkDay(now) + "T00:00")) {
  let next = midnight + dayMs;
  for (const batch of [pending, submitted]) {
    for (const item of batch) {
      if (batch === submitted && (item.reveal !== "after_due" || item.released)) continue;
      const due = toDate(item.dueAt);
      if (due && due >= now) next = Math.min(next, +due + 1);
    }
  }
  return Math.max(1, next - Date.now());
}

// The dates jump to the first assignment due that day. Keep later work visible.
function weekStrip(start, rows) {
  const label = date => schoolDate(date, { day: "numeric", month: "short" });
  const end = new Date(start + 6 * dayMs);
  const dates = el("div", { class: "work-dates" });
  for (let i = 0; i < 7; i++) {
    const date = new Date(start + i * dayMs);
    const key = hkDay(date);
    const items = rows.get(key);
    const weekday = i === 0 ? "Today" : schoolDate(date, { weekday: "short" });
    const text = [el("span", {}, weekday), el("strong", {}, key.slice(-2).replace(/^0/, ""))];
    const attrs = { "aria-current": i === 0 ? "date" : null, "data-day": key };
    if (!items) {
      dates.append(el("span", attrs, text));
      continue;
    }
    const first = items[0];
    const description = weekday + " " + label(date) + ", " + items.length + " due. Jump to " + first.title;
    dates.append(el("button", {
      ...attrs, type: "button", title: description, "aria-label": description,
      onclick: () => {
        first.link.focus({ preventScroll: true });
        first.link.scrollIntoView?.({ block: "nearest" });
      },
    }, [...text, el("span", { class: "work-marks" },
      items.slice(0, 3).map(() => el("i")))]));
  }
  return el("div", { class: "work-week" }, [
    el("h2", {}, ["Next 7 days", el("span", {}, label(new Date(start)) + " – " + label(end))]),
    dates,
  ]);
}

export async function assignmentList(user, filter = "todo", load, progress, timing) {
  const page = el("section", { class: "work-page" });
  const heading = el("h1", {}, "Assignments");
  const header = el("header", {}, heading);
  const body = el("div", {}, loading("Checking assignments…"));
  page.append(header, body);
  rememberAssignment(page, user, true);
  mount(page);
  let data;
  try { data = await load(); }
  catch {
    body.replaceChildren(el("p", { role: "alert" }, "Couldn’t check your assignments. "), el("button", {
      type: "button", class: "btn", onclick: () => assignmentList(user, filter, load, progress, timing),
    }, "Try again"));
    return;
  }
  if (!page.isConnected) return;
  const saved = history.state;
  let cls = saved?.workUser === user.uid && data.classes.some(c => c.id === saved.workClass) ? saved.workClass : "";
  const state = () => ({ workUser: user.uid, workClass: cls });
  function classPicker() {
    const { classes } = data;
    header.replaceChildren(heading);
    if (classes.length === 1) header.append(el("span", {class: "muted"}, classes[0].name));
    if (classes.length > 1) header.append(el("select", { "aria-label": "Filter by class", onchange: event => {
      cls = event.target.value;
      history.replaceState(state(), "");
      draw();
    } }, [el("option", { value: "" }, "All classes"), ...classes.map(c =>
      el("option", { value: c.id, selected: c.id === cls }, c.name))]));
  }
  classPicker();

  function select(event, key, href, item) {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.defaultPrevented) return;
    event.preventDefault();
    if (key === filter) return;
    filter = key;
    history.pushState({ ...state(), assignmentReturn: item ? { uid: user.uid, id: item } : undefined }, "", href);
    draw(item);
    if (!item) body.querySelector("[aria-current]")?.focus({preventScroll:true});
  }

  function renderItem(a, now, main) {
    const done = a.result, due = toDate(a.dueAt);
    const draft = !done && progress(user.uid, a);
    const count = a.questionIds.length;
    const label = done ? "Review" : draft.resume ? "Resume" : "Start";
    const total = count === 1 ? "1 question" : count + " questions";
    const status = done ? timing(a) : draft.resume ? draft.count + "/" + count + " answered" : total;
    const title = el("strong", {}, a.title);
    const when = done ? toDate(done.submittedAt) : due;
    const time = when ? el("div", { class: "work-time" }, [
      el("small", {}, done ? (done.late ? "Submitted late" : "Submitted") : filter === "missing" ? "Was due" : "Due"), " ",
      done ? el("time", { datetime: when.toISOString(), title: fmtDate(when) },
        schoolDate(when, {day:"numeric", month:"short", year: hkDay(when).slice(0,4) === hkDay(now).slice(0,4) ? undefined : "numeric"}))
        : dueLabel(due, now),
    ]) : null;
    const answered = draft.resume && draft.count > 0 ?
      el("progress", { max: count, value: draft.count, "aria-hidden": "true" }) : null;
    const action = el("span", { class: main ? "work-action main" : "work-action" }, [
      label, el("i", { class: "ti ti-chevron-right", "aria-hidden": "true" }),
    ]);
    const row = el("a", {
      class: "work-item", "data-assignment": a.id,
      href: done ? "#/review/" + done.id : "#/do/" + a.cls.id + "/" + a.id,
    }, [
      el("i", { class: "ti work-symbol ti-" + (done ? "circle-check" : draft.resume ? "pencil" : "clipboard-text"), "aria-hidden": "true" }),
      el("div", { class: "work-name" }, [
        title, el("span", {}, [data.classes.length === 1 ? null : a.cls.name + " · ", el("span", {}, status)]), answered,
        draft.temporary ? el("small", { class: "late" }, "Not saved") : null,
      ]),
      time, done ? el("strong", { class: "work-score" }, done.score + "/" + done.total) : null, action,
    ]);
    return el("li", {}, row);
  }

  let rollover;
  window.addEventListener("hashchange", () => window.clearTimeout(rollover), { once: true });

  function draw(restore, updating = false) {
    const { classes, pending, submitted } = data;
    const now = new Date();
    const start = +readDeadline(hkDay(now) + "T00:00");
    const matches = a => !cls || a.cls.id === cls;
    const groups = { todo: [], missing: [], done: submitted.filter(matches) };
    for (const item of pending) {
      if (!matches(item)) continue;
      const due = toDate(item.dueAt);
      groups[due && due < now ? "missing" : "todo"].push(item);
    }
    // Two deadlines may pass on an open page. Most recently missed still comes first.
    if (filter === "missing") groups.missing.sort(deadlineOrder(+now));
    // Recompute at the next deadline or Hong Kong midnight without fetching again.
    window.clearTimeout(rollover);
    if (pending.length || submitted.length) rollover = window.setTimeout(() => {
      if (page.isConnected) redraw();
    }, nextWorkChange(data, now, start));
    const bar = el("nav", { class: "work-filters", "aria-label": "Assignment status" });
    for (const [key, title, href] of sections) {
      const tab = el("a", { href, "aria-current": key === filter ? "page" : null,
        onclick: event => select(event, key, href) }, [title, el("span", {}, " " + groups[key].length)]);
      bar.append(tab);
    }
    body.replaceChildren(bar);
    const current = groups[filter];
    const moved = restore && sections.find(([key]) => key !== filter && groups[key].some(a => a.id === restore));
    if (moved) body.append(el("a", { class: "work-moved", href: moved[2], "data-moved-id": restore,
      onclick: e => select(e, moved[0], moved[2], restore),
    }, moved[0] === "done" ? "Submitted · View in Done ›" : "Assignment moved to " + moved[1] + " ›"));
    if (!current.length) {
      const empty = !classes.length ? "You haven’t joined a class yet." :
        filter === "done" ? "No submissions yet." : filter === "missing" ? "No missing assignments." :
        groups.missing.length ? "No upcoming assignments." : groups.done.length ? "All assignments submitted." : "No assignments yet.";
      const message = el("p", { class: "work-empty", role: "status" }, empty);
      if (!moved && filter === "todo" && groups.missing.length) {
        message.append(" ", el("a", { href: "#/assignments/missing",
          onclick: e => select(e, "missing", "#/assignments/missing"),
        }, "See overdue work ›"));
      }
      body.append(message);
    } else {
      const week = new Map();
      let heading, list, upcoming;
      for (const item of current) {
        const due = toDate(item.dueAt);
        const group = filter === "done" ? "Submitted" : filter === "missing" ? "Past deadline · You can still submit" :
          !due ? "No deadline" : +due < start + 7 * dayMs ? "Next 7 days" : "Later";
        if (heading !== group) {
          heading = group;
          list = el("ul");
          if (group === "Next 7 days") upcoming = list;
          else if (filter !== "done") body.append(el("h2", {}, group));
          body.append(list);
        }
        const row = renderItem(item, now, item === current[0] && filter !== "done");
        list.append(row);
        if (list === upcoming) {
          const key = hkDay(due);
          if (!week.has(key)) week.set(key, []);
          week.get(key).push({ title: item.title, link: row.firstElementChild });
        }
      }
      if (upcoming) upcoming.before(weekStrip(start, week));
    }
    if (restore) {
      const link = [...body.querySelectorAll("[data-assignment]")].find(x => x.dataset.assignment === restore);
      const target = link || body.querySelector(".work-moved") || bar.querySelector("[aria-current]");
      target?.focus({ preventScroll: updating });
      if (updating && target) target.scrollIntoView?.({ block: "nearest" });
    }
  }
  // A teacher can release answers or change a deadline in another tab.
  let refresh = 0;
  page.addEventListener("refresh-work", async () => {
    const request = ++refresh;
    const fresh = await load(true).catch(() => null);
    if (!fresh || !page.isConnected || request !== refresh) return;
    data = fresh;
    redraw(true);
  });

  function redraw(updateClasses = false) {
    const focus = page.contains(document.activeElement) ? document.activeElement : null;
    if (updateClasses) {
      if (!data.classes.some(c => c.id === cls)) cls = "";
      classPicker();
    }
    const id = focus?.dataset.assignment || focus?.dataset.movedId;
    draw(id, true);
    if (!focus || id) return;
    const replacement = focus.tagName === "SELECT" ? header.querySelector("select") :
      focus.dataset.day ? body.querySelector('button[data-day="' + focus.dataset.day + '"]') :
      body.querySelector('a[href="' + focus.hash + '"]');
    const target = replacement || body.querySelector("[aria-current=page]");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }
  draw(saved?.assignmentReturn?.uid === user.uid ? saved.assignmentReturn.id : null);
  if (saved?.workUser === user.uid && !saved.assignmentReturn)
    body.querySelector("[aria-current]")?.focus({preventScroll:true});
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) document.querySelector(".work-page")?.dispatchEvent(new Event("refresh-work"));
});
