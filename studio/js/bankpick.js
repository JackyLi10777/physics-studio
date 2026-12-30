import { el, toast } from "./ui.js?v=202612302233";
import { sourceLabel, subtopicLabel } from "./questions.js?v=202612302233";
import { bankAddition, readPreparation, saveBankChoices } from "./preparation.js?v=202612302233";

// Reuse the same selection in the full bank and expanded first-attempt rows.
export function bankPicker(uid, questions, classes) {
  const active = new Map(questions.map(q => [q.id, q]));
  const picked = new Set((readPreparation(uid, "bank")?.ids || []).filter(id => active.has(id)));
  const count = el("strong", { role: "status" });
  const open = el("button", { class: "btn primary", type: "button", "aria-haspopup": "dialog", onclick: review }, "Add to draft…");
  const bar = el("div", { class: "bank-actions" }, [count, open]);
  const dialog = el("dialog", { class: "selected-preview bank-review", "aria-label": "Add to draft" });
  const node = el("div", { class: "bank-tools" }, [bar, dialog]);
  function update() {
    bar.hidden = !picked.size;
    count.textContent = picked.size + " selected";
  }
  update();
  function save() {
    update();
    if (!saveBankChoices(uid, [...picked])) toast("Selection not saved. Keep this page open.", "error");
  }
  function attach(card, q) {
    const heading = card.querySelector(".qnum");
    const box = el("input", { type: "checkbox", checked: picked.has(q.id), "aria-label": "Select " + sourceLabel(q) });
    box.onchange = () => {
      if (box.checked) picked.add(q.id);
      else picked.delete(q.id);
      save();
      if (box.checked && label.getBoundingClientRect().bottom > bar.getBoundingClientRect().top) {
        label.scrollIntoView({ block: "center" });
      }
    };
    const label = el("label", { class: "bank-select" }, box);
    heading.replaceWith(label);
    label.append(heading.textContent ? heading : "Select question");
  }
  function review() {
    const target = el("select", { "aria-label": "Add to", onchange: refresh },
      el("option", { value: "paper" }, "Printable paper"));
    const list = el("ol");
    const message = el("span", { role: "status" });
    const add = el("button", { type: "button", class: "btn primary" });
    const note = el("small", { role: "status" }, "Loading classes…");
    const close = el("button", { class: "linkbtn", type: "button", onclick: () => dialog.close() }, "Close");
    dialog.replaceChildren(el("header", {}, [el("h2", {}, "Selected questions"), close]),
      el("label", {}, ["Add to", target, note]), list, el("footer", {}, [message, add]));
    function refresh() {
      const slot = target.value;
      const href = slot === "paper" ? "#/t/paper" : "#/t/assign/" + slot.slice(6);
      const plan = bankAddition(uid, slot, [...picked]);
      if (plan.pending) {
        list.replaceChildren();
        message.replaceChildren(el("a", { href }, "Check the previous assignment first"));
        add.hidden = true;
        return;
      }
      list.replaceChildren(...[...picked].map(id => {
        const q = active.get(id);
        const remove = el("button", { type: "button", class: "linkbtn", "aria-label": "Remove " + sourceLabel(q) }, "Remove");
        remove.onclick = () => {
          const i = [...picked].indexOf(id);
          picked.delete(id);
          const box = document.getElementById("q-" + id)?.querySelector(".bank-select input");
          if (box) box.checked = false;
          save();
          if (!picked.size) { dialog.close(); box?.focus(); return; }
          refresh();
          list.children[Math.min(i, picked.size - 1)].querySelector("button").focus();
        };
        return el("li", {}, [el("span", {}, [sourceLabel(q),
          el("small", {}, plan.skip.get(id) || subtopicLabel(q) || q.topic)]), remove]);
      }));
      const n = plan.additions.length;
      add.hidden = !n;
      message.replaceChildren(n ? (plan.title || (plan.count ? plan.count + " in draft" : "New draft"))
        : el("a", { href }, "Open existing draft"));
      add.textContent = "Add " + n + (n === 1 ? " question" : " questions");
      add.onclick = () => {
        if (!plan.append()) {
          message.textContent = "Couldn’t save the draft. Check browser storage.";
          return;
        }
        saveBankChoices(uid, []);
        dialog.close();
        location.hash = href;
      };
    }
    refresh();
    open.focus({ preventScroll: true });
    dialog.showModal();
    Promise.resolve().then(classes).then(rows => {
      for (const c of rows) target.append(el("option", { value: "class:" + c.id }, "Assignment · " + c.name));
      note.textContent = rows.length ? "" : "Create a class to prepare an assignment.";
    }, () => { note.textContent = "Couldn’t load classes. Reopen to retry."; });
  }
  return { node, attach };
}
