import { collection, getDocs } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";
import { api, db } from "./fb.js?v=202612302233";
import { boardChoice, boardOptions, el, errMsg, loading, store } from "./ui.js?v=202612302233";
import { setPoints } from "./chrome.js?v=202612302233";

// An older points request can finish after a new submission or reading.
const latestPoints = new WeakMap();
export async function refreshPoints(user) {
  if (user.isTeacher) return;
  const request = api.getLeaderboard({ period: "all" });
  latestPoints.set(user, request);
  const board = await request.catch(() => null);
  if (latestPoints.get(user) !== request) return;
  latestPoints.delete(user);
  setPoints(user, board?.form ? `${board.me?.pts ?? 0} pts` : "");
}

export function pointsPanel(onBoard = false) {
  const item = (icon, pts, what) => el("div", { class: "pt-item" }, [
    el("i", { class: `ti ti-${icon}`, "aria-hidden": "true" }), el("strong", {}, pts), el("span", {}, what)]);
  return el("details", { class: "points-panel" }, [
    el("summary", {}, el("h2", {}, "Earn leaderboard points")),
    el("div", { class: "pt-grid" }, [
      item("pencil", "100", "for each correct answer in practice (including Redo my mistakes) and assignments"),
      item("target-arrow", "+500 / +200", "accuracy bonus for 90%+ / 75–89% correct in a set of 5 or more questions"),
      item("book", "300", "for reading your Explain card of the day (once a day)"),
      item("calendar-check", "+500", "check-in bonus when you practise, do an assignment or read your card on 3 different days in a week (Mon–Sun)"),
    ]),
    onBoard ? null : el("a", { href: "#/leaderboard" }, "See leaderboard"),
  ]);
}

const periods = [["week", "This week"], ["month", "This month"], ["all", "All time"]];
const scopes = [["class", "My class"], ["form", "My form"], ["school", "Whole school"]];

// Both teacher views honour the same selection, including a saved class.
export async function teacherBoardPicker() {
  const saved = store.get("lbForm") || "F4";
  const picker = el("select", { "aria-label": "Board" });
  const retry = el("button", { class: "btn", type: "button" }, "Try again");
  const status = el("div", { class: "board-status", role: "status" });
  async function loadClasses() {
    const snapshot = await getDocs(collection(db, "classes")).catch(() => null);
    const classes = (snapshot?.docs || []).map(d => ({ id: d.id, name: d.data().name || d.id }))
      .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
    // Keep a manual choice made while retrying. A failed read must not switch cohorts.
    const previous = picker.value;
    picker.replaceChildren(...boardOptions(classes, previous || saved));
    if (!picker.querySelector("option[selected]")) {
      picker.prepend(el("option", { value: "", disabled: true }, "Choose a board"));
      picker.value = "";
    }
    if (!snapshot) status.replaceChildren("Couldn’t load classes. ", retry);
    else if (!picker.value) status.replaceChildren("Saved class unavailable. Choose another board.");
    else status.replaceChildren();
    return !previous && picker.value;
  }
  retry.onclick = async () => {
    retry.disabled = true;
    retry.textContent = "Loading…";
    const restored = await loadClasses();
    retry.disabled = false;
    retry.textContent = "Try again";
    if (!picker.isConnected) return;
    if (restored) picker.dispatchEvent(new Event("change"));
    if (document.activeElement === document.body) (retry.isConnected ? retry : picker).focus();
  };
  picker.addEventListener("change", () => { if (!status.contains(retry)) status.replaceChildren(); });
  await loadClasses();
  return { picker, status };
}

function buttons(label, items, initial, change) {
  const group = el("div", { class: "tabs", role: "group", "aria-label": label });
  function choose(value) {
    [...group.children].forEach(b => {
      b.classList.toggle("on", b.value === value);
      b.setAttribute("aria-pressed", String(b.value === value));
    });
  }
  for (const [value, text] of items) group.append(el("button", {
    class: "tab", type: "button", value, onclick: () => { choose(value); change(value); },
  }, text));
  choose(initial);
  return group;
}

export function boardControls(selection, render, head) {
  const picker = selection?.picker;
  let period = "week", scope = "form";
  if (!picker) {
    try {
      const saved = localStorage.getItem("lbScope");
      if (scopes.some(([key]) => key === saved)) scope = saved;
    } catch {}
  }
  const body = el("div", { class: "board-results" });
  async function refresh() {
    if (picker && !picker.value) return;
    const pending = loading();
    body.replaceChildren(pending);
    try {
      const result = await api.getLeaderboard(picker ? { period, ...boardChoice(picker.value) } : { period, scope });
      if (pending.isConnected) body.replaceChildren(...render(result, period));
    } catch (error) {
      if (!pending.isConnected) return;
      if (head) head.textContent = "Leaderboard";
      body.replaceChildren(el("p", { class: "error" }, errMsg(error)),
        el("button", { type: "button", class: "btn", onclick: refresh }, "Try again"));
    }
  }
  const board = picker || buttons("Board", scopes, scope, value => {
    head.textContent = "Leaderboard";
    scope = value;
    try { localStorage.setItem("lbScope", value); } catch {}
    refresh();
  });
  if (picker) picker.addEventListener("change", () => {
    if (head) head.textContent = "Leaderboard";
    store.set("lbForm", picker.value);
    refresh();
  });
  else board.classList.add("scope-tabs");
  const tabs = buttons("Period", periods, period, value => { period = value; refresh(); });
  return { controls: el("div", { class: "board-controls" }, [board, tabs, selection?.status]), body, refresh };
}
