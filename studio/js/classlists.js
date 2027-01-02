import { el, beginView, toast, errMsg } from "./ui.js?v=202701022230";
import { db } from "./fb.js?v=202701022230";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-firestore.js";
import { classKey, parseRoster, rosterOf, mergeRoster, listClasses, attachRoster, saveClasses, deleteClass } from "./roster.js?v=202701022230";

export const pasteLink = () => el("a", { href: "#/t/import-classes" }, "Paste class lists");

function example(single) {
  const headers = ["Number", "Name", "CName", "Email"];
  const row = ["12", "Chan Tai Man", "陳大文", "s123456@students.example"];
  if (!single) { headers.unshift("Class"); row.unshift("4A"); }
  return el("details", { class: "roster-example" }, [
    el("summary", {}, "Spreadsheet example"),
    el("div", { tabindex: 0, role: "region", "aria-label": "Example spreadsheet" }, el("table", { class: "grid" }, [
      el("thead", {}, el("tr", {}, headers.map(h => el("th", { scope: "col" }, h)))),
      el("tbody", {}, el("tr", {}, row.map(c => el("td", {}, c)))),
    ])),
    el("p", { class: "muted" }, "Names and numbers are optional. You can include the header row."),
  ]);
}

// Keep errors beside the input. A row number selects the original line,
// including when there was a heading or a blank row above it.
function showIssues(box, area, bad) {
  box.replaceChildren();
  area.setAttribute("aria-invalid", String(!!bad.length));
  if (!bad.length) return;
  const lines = area.value.split("\n");
  for (const { line, reason } of bad.slice(0, 3)) {
    const select = el("button", { type: "button", class: "linkbtn", onclick: () => {
      const end = lines.slice(0, line).join("\n").length;
      area.focus();
      area.setSelectionRange(end - lines[line - 1].length, end);
    } }, "Row " + line);
    box.append(el("div", {}, [select, reason]));
  }
  if (bad.length > 3) box.append(el("small", {}, `Plus ${bad.length - 3} more. Fix these rows first.`));
}

function pasteField(single) {
  const area = el("textarea", { rows: 5, id: "students", spellcheck: "false", autocomplete: "off",
    "aria-describedby": "list-issues", placeholder: single ? "One school email per line" : "Paste rows from Excel or Google Sheets" });
  const issues = el("div", { id: "list-issues", class: "roster-issues", role: "status" });
  const field = el("div", {}, [
    el("label", { for: "students" }, single ? "Students" : "Class and school email"),
    area, issues, example(single),
  ]);
  return { area, field, issues };
}

function controls(save, del) {
  return el("div", { class: "roster-actions" }, [
    save, el("a", { href: "#/t" }, "Cancel"), del,
  ]);
}
const people = n => n + (n === 1 ? " student" : " students");

async function saveLists(user, page, save, changes, removals) {
  if (removals && !confirm(`Remove ${removals} class membership${removals === 1 ? "" : "s"}? Students lose access to the affected classes. Their results are kept.`)) return;
  const label = save.textContent;
  save.textContent = "Saving…";
  page.inert = true;
  save.disabled = true;
  try {
    await saveClasses(changes, user);
    if (!page.isConnected) return;
    toast(changes.length === 1 ? "Class saved." : `Saved ${changes.length} classes.`);
    location.hash = "#/t";
  } catch (e) {
    if (page.isConnected) toast(errMsg(e), "error");
  } finally {
    page.inert = false;
    save.disabled = false;
    save.textContent = label;
  }
}

export async function classEditor(user, classId) {
  const showView = beginView();
  const isNew = classId === "new";
  const data = isNew ? { name: "", studentEmails: [] } : (await getDoc(doc(db, "classes", classId))).data();
  if (!data) return showView(el("p", { class: "error" }, "Class not found."));
  if (!isNew) await attachRoster(data, classId);
  const name = el("input", { type: "text", value: data.name, placeholder: "e.g. 4A Physics", required: true });
  let named = !isNew;
  name.addEventListener("input", () => { named = !!name.value.trim(); });
  const { area, field, issues } = pasteField(true);
  area.value = rosterOf(data).map(r => [r.no, r.name, r.cname, r.email].filter(x => x != null && x !== "").join("\t")).join("\n");
  const count = el("p", { class: "roster-count", role: "status" });
  const save = el("button", { class: "btn primary", type: "submit" }, "Save class");
  const del = isNew ? null : el("button", { class: "linkbtn remove-class", type: "button", onclick: async () => {
    if (!confirm("Delete this class? Students lose access to its assignments. Submitted results are kept.")) return;
    page.inert = true;
    try { await deleteClass(classId); if (page.isConnected) location.hash = "#/t"; }
    catch (e) { page.inert = false; toast(errMsg(e), "error"); }
  } }, "Delete class");
  const page = el("form", { class: "roster-edit narrow" }, [
    el("h1", {}, isNew ? "New class" : "Edit class"),
    el("label", {}, ["Class name", name]),
    field, count, controls(save, del),
  ]);
  function inspectList() {
    const { classes, bad, sourceClass } = parseRoster(area.value, { single: true });
    if (isNew && !named && sourceClass) name.value = sourceClass;
    const merged = mergeRoster(null, classes.get("") || [], "replace");
    const removals = data.studentEmails.filter(e => !merged.studentEmails.includes(e)).length;
    showIssues(issues, area, bad);
    save.disabled = !!bad.length;
    count.textContent = bad.length ? "" : people(merged.studentEmails.length) +
      (removals ? ` · ${removals} to remove` : !merged.studentEmails.length ? " · You can add students later." : "");
    return { merged, removals };
  }
  area.addEventListener("input", inspectList);
  page.addEventListener("submit", e => {
    e.preventDefault();
    if (save.disabled) return;
    const { merged, removals } = inspectList();
    if (save.disabled) return;
    if (!name.value.trim()) { name.value = ""; name.reportValidity(); return; }
    saveLists(user, page, save, [{ id: isNew ? null : classId, name: name.value.trim(), merged }], removals);
  });
  inspectList();
  showView(page);
}

export async function importClasses(user) {
  const showView = beginView();
  const classes = await listClasses(true);
  const { area, field, issues } = pasteField(false);
  const mode = el("select", {}, [
    el("option", { value: "add" }, "Add students"),
    el("option", { value: "replace" }, "Replace lists"),
  ]);
  const preview = el("div", { class: "roster-preview", role: "status" });
  const apply = el("button", { class: "btn primary", type: "button", disabled: true }, "Save classes");
  const page = el("section", { class: "roster-edit narrow" }, [
    el("h1", {}, "Paste class lists"), field,
    el("label", { class: "roster-mode" }, ["Existing classes", mode]),
    preview, controls(apply),
  ]);
  function inspectLists() {
    const parsed = parseRoster(area.value);
    showIssues(issues, area, parsed.bad);
    const changes = [];
    const body = el("tbody");
    const removing = el("ul");
    let removals = 0;
    for (const [name, list] of parsed.classes) {
      const matches = classes.filter(c => classKey(c.name) === classKey(name));
      if (matches.length > 1) {
        preview.replaceChildren(el("p", { class: "error" }, `Two classes share the name “${name}”. Rename one in Classes first.`));
        apply.disabled = true;
        return;
      }
      const existing = matches[0];
      const merged = mergeRoster(existing, list, mode.value);
      const old = new Set(existing?.studentEmails);
      const total = merged.studentEmails.length;
      const kept = merged.studentEmails.filter(e => old.has(e)).length;
      const removed = old.size - kept;
      removals += removed;
      if (removed) {
        const retained = new Set(merged.studentEmails);
        for (const email of old) if (!retained.has(email)) removing.append(el("li", {}, existing.name + " · " + email));
      }
      changes.push({ id: existing?.id, name: existing?.name || name, merged });
      body.append(el("tr", {}, [
        el("th", { scope: "row" }, existing?.name || [name, el("small", {}, "New")]),
        ...[total - kept, kept, removed, total].map(n => el("td", {}, String(n))),
      ]));
    }
    const labels = ["Class", "Added", "Kept", "Removed", "Total"];
    preview.replaceChildren();
    if (changes.length) preview.append(el("table", { "aria-label": "Class list changes" }, [
      el("thead", {}, el("tr", {}, labels.map(s => el("th", { scope: "col" }, s)))), body,
    ]));
    if (removals) preview.append(el("details", { class: "roster-removals" }, [
      el("summary", {}, `Review ${removals} removal${removals === 1 ? "" : "s"}`), removing,
    ]));
    apply.disabled = !changes.length || !!parsed.bad.length;
    apply.textContent = !changes.length ? "Save classes" : changes.length === 1 ? "Save 1 class" : `Save ${changes.length} classes`;
    return { changes, removals };
  }
  area.addEventListener("input", inspectLists);
  mode.addEventListener("change", inspectLists);
  apply.addEventListener("click", () => {
    const plan = inspectLists();
    if (apply.disabled) return;
    saveLists(user, page, apply, plan.changes, plan.removals);
  });
  showView(page);
}
