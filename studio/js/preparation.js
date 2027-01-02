import { el, hkDay } from "./ui.js?v=202701022230";

// Only the teacher's inputs and question IDs belong in a tab draft. Resolve
// questions from the active bank again when returning. Never cache answer keys.
const prefix = uid => "physics:" + uid + ":prepare:";

export function clearPreparations(uid) {
  try {
    for (const k of Object.keys(sessionStorage)) if (k.startsWith(prefix(uid))) sessionStorage.removeItem(k);
  } catch { /* Tab storage is unavailable. */ }
}

export function readPreparation(uid, slot, { includeFilters = false } = {}) {
  try {
    const data = JSON.parse(sessionStorage.getItem(prefix(uid) + slot));
    // Filter-only visits must not show up as drafts on the Classes page.
    if (includeFilters && data?.filters && !data.fields && !data.ids) return data;
    if (Array.isArray(data?.ids) && data.fields && data.ids.every(id => typeof id === "string")) return data;
  } catch { /* An interrupted or unavailable draft leaves a usable editor. */ }
  return null;
}

export function removePreparation(uid, slot) {
  try { sessionStorage.removeItem(prefix(uid) + slot); } catch { /* No storage. */ }
}

export function writePreparation(uid, slot, data) {
  try {
    sessionStorage.setItem(prefix(uid) + slot, JSON.stringify({ ...data, saved: Date.now() }));
    return true;
  } catch { return false; }
}

// Bank choices are local to one teacher's tab and can span several filters.
export function saveBankChoices(uid, ids) {
  if (ids.length) return writePreparation(uid, "bank", { ids, fields: {} });
  removePreparation(uid, "bank");
  return true;
}

export function bankAddition(uid, slot, ids) {
  const draft = readPreparation(uid, slot, { includeFilters: true });
  if (draft?.pending) return { pending: true };
  const current = draft?.ids || [];
  const skip = new Map(current.map(id => [id, "Already selected"]));
  if (draft?.filters?.skipOriginal !== false) {
    for (const id of draft?.filters?.omit || []) if (!skip.has(id)) skip.set(id, "Original question excluded");
  }
  const additions = ids.filter(id => !skip.has(id));
  return {
    skip, additions, title: draft?.fields?.title, count: current.length,
    append: () => writePreparation(uid, slot, {
      ...draft, fields: draft?.fields || {}, ids: current.concat(additions),
      summary: additions.length + (additions.length === 1 ? " question added" : " questions added"),
    }),
  };
}

export const defaultDue = () => hkDay(Date.now() + 7 * 86400000) + "T23:59";

export function prepareFollowUp(uid, classId, source, existing, ids, scopes) {
  const draft = existing || {
    fields: { title: source.title + " · Follow-up", due: defaultDue(), reveal: "after_submit" },
    ids: [],
    filters: { scopes },
  };
  const summary = `${ids.length} new ${ids.length === 1 ? "question" : "questions"}`;
  // Keep discussion topics independent of the teacher's current search.
  const followUp = new Map();
  for (const scope of [...(draft.filters?.followUp || []), ...scopes]) {
    followUp.set(scope.subtopic ? "s:" + scope.subtopic : "c:" + scope.chapter, scope);
  }
  return writePreparation(uid, "class:" + classId, {
    ...draft, ids: draft.ids.concat(ids), summary,
    filters: { ...draft.filters, followUp: [...followUp.values()], omit: [...new Set([...(draft.filters?.omit || []), ...source.questionIds])] },
  });
}

export function preparation(uid, slot, fields, selected, reset) {
  const entry = readPreparation(uid, slot, { includeFilters: true });
  const initial = entry?.fields ? entry : null;
  const controls = Object.entries(fields);
  const values = () => Object.fromEntries(controls.map(([name, c]) => [name, c.type === "checkbox" ? c.checked : c.value]));
  const defaults = JSON.stringify(values());
  const status = el("span", { role: "status" });
  const discard = el("button", { class: "linkbtn", type: "button", onclick: () => {
    if (!confirm("Discard this draft and start again?")) return;
    removePreparation(uid, slot);
    reset();
  } }, "Start over");
  const node = el("div", { class: "draft-state", hidden: !initial }, [status, discard]);
  if (initial) {
    selected.push(...initial.ids);
    for (const [name, c] of controls) {
      const value = initial.fields[name];
      if (c.type === "checkbox" && typeof value === "boolean") c.checked = value;
      else if (typeof value === "string") c.value = value;
    }
    status.textContent = slot === "paper" ? initial.summary || "Paper restored from this tab" : (initial.summary || "Draft restored") + " · Not assigned";
  }
  function save(pending) {
    const current = values();
    node.hidden = !selected.length && JSON.stringify(current) === defaults;
    const filters = draft.snapshot();
    if (node.hidden) {
      if (filters.book || filters.chapter || filters.subtopic || filters.scopes.length || filters.skill ||
          filters.form || filters.likes || filters.search || filters.count !== "5") {
        return writePreparation(uid, slot, { filters });
      }
      removePreparation(uid, slot);
      return true;
    }
    if (writePreparation(uid, slot, { fields: current, ids: selected, filters, pending })) {
      status.textContent = pending ? "Creating assignment…" : slot === "paper" ? "Paper saved in this tab" : "Draft in this tab · Not assigned";
      return true;
    }
    status.textContent = "Draft not saved. Keep this page open.";
    return false;
  }
  for (const [, control] of controls) {
    control.addEventListener(control.type === "text" || control.type === "number" ? "input" : "change", () => save());
  }
  const draft = {
    node, save, filters: entry?.filters,
    move(next) {
      const old = slot;
      slot = next;
      if (save()) removePreparation(uid, old);
    },
  };
  return draft;
}
