import { el, mount, toDate, dueLabel, fmtDate, schoolDate, hkDay, loading } from "./ui.js?v=202612302233";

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

  function draw(restore) {
    const { classes, pending, submitted } = data;
    const now = new Date();
    const matches = a => !cls || a.cls.id === cls;
    const groups = { todo: [], missing: [], done: submitted.filter(matches) };
    for (const item of pending.filter(matches)) {
      const due = toDate(item.dueAt);
      groups[due && due < now ? "missing" : "todo"].push(item);
    }
    const bar = el("nav", { class: "work-filters", "aria-label": "Assignment status" });
    for (const [key, title, href] of sections) {
      const tab = el("a", { href, "aria-current": key === filter ? "page" : null,
        onclick: event => select(event, key, href) }, [title, el("span", {}, " " + groups[key].length)]);
      bar.append(tab);
    }
    body.replaceChildren(bar);
    const current = groups[filter];
    const moved = restore && sections.find(([key]) => key !== filter && groups[key].some(a => a.id === restore));
    if (moved) body.append(el("a", { class: "work-moved", href: moved[2],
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
      let heading, list;
      for (const item of current) {
        const due = toDate(item.dueAt);
        const group = filter === "done" ? "Submitted" : filter === "missing" ? "Past deadline · You can still submit" :
          !due ? "No deadline" : hkDay(due) === hkDay(now) ? "Due today" :
          +due < +now + 7 * 86400000 ? "Next 7 days" : "Later";
        if (heading !== group) {
          heading = group;
          list = el("ul");
          if (filter !== "done") body.append(el("h2", {}, group));
          body.append(list);
        }
        list.append(renderItem(item, now, item === current[0] && filter !== "done"));
      }
    }
    if (restore) {
      const link = [...body.querySelectorAll("[data-assignment]")].find(x => x.dataset.assignment === restore);
      (link || body.querySelector(".work-moved"))?.focus();
    }
  }
  // A teacher can release answers or change a deadline in another tab.
  page.addEventListener("refresh-work", async () => {
    const fresh = await load().catch(() => null);
    if (!fresh || !page.isConnected) return;
    const focus = document.activeElement;
    data = fresh;
    if (!data.classes.some(c => c.id === cls)) cls = "";
    classPicker();
    draw();
    if (focus.matches(".work-filters a")) body.querySelector("[aria-current]")?.focus({preventScroll:true});
    if (focus.matches(".work-item")) {
      const row = [...body.querySelectorAll(".work-item")].find(a => a.dataset.assignment === focus.dataset.assignment);
      row?.focus({preventScroll:true});
    }
  });
  draw(saved?.assignmentReturn?.uid === user.uid ? saved.assignmentReturn.id : null);
  if (saved?.workUser === user.uid && !saved.assignmentReturn)
    body.querySelector("[aria-current]")?.focus({preventScroll:true});
}

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) document.querySelector(".work-page")?.dispatchEvent(new Event("refresh-work"));
});
