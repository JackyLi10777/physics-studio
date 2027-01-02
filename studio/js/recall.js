import { api, auth } from "./fb.js?v=202701022230";
import { el, typeset, errMsg } from "./ui.js?v=202701022230";
import { getQuestions, renderQuestion } from "./questions.js?v=202701022230";
import { reviewFlags } from "./drafts.js?v=202701022230";

// A private, ungraded pass over flags from one receipt. No new session,
// answers, points or mistake history are written to the class.
export async function recallMarked(user, attempt, button) {
  const attemptId = attempt.id;
  const title = el("h2", { id: "recall-title", tabindex: "-1" }, "Try from memory");
  const status = el("span", { role: "status" }, "Opening questions…");
  const close = el("button", { class: "btn", type: "button", onclick: () => dialog.close() }, "Close");
  const main = el("div", { class: "recall-body" });
  const footer = el("footer");
  const dialog = el("dialog", { class: "recall-dialog", "aria-labelledby": "recall-title" }, [
    el("header", {}, [el("div", {}, [title, status]), close]), main, footer,
  ]);
  button.closest("section").append(dialog);
  dialog.showModal();
  const active = () => dialog.open && dialog.isConnected && auth.currentUser?.uid === user.uid;
  const events = new AbortController();
  const exit = () => { dialog.close(); dialog.remove(); events.abort(); };
  dialog.addEventListener("close", () => {
    events.abort();
    dialog.remove();
    if (button.isConnected) button.focus({ preventScroll: true });
  }, { once: true });
  window.addEventListener("hashchange", exit, { signal: events.signal });
  if (attempt.mode === "assignment") {
    dialog.addEventListener("refresh-work", e => {
      if (attempt.assignmentId === e.detail) exit();
    });
    // Never restore a revealed key when returning from another tab.
    document.addEventListener("visibilitychange", () => { if (document.hidden) exit(); }, { signal: events.signal });
  }
  function stop(text) {
    status.textContent = text;
    main.replaceChildren();
    footer.replaceChildren();
    close.focus();
  }
  const read = () => api.getReview({ attemptId });
  let receipt, questions;
  try {
    receipt = await read();
    if (!active()) return;
    if (!receipt.revealed) return stop("Your teacher hasn’t released the answers yet.");
    const flags = new Set(reviewFlags(user.uid, attemptId, receipt));
    const ids = receipt.questionIds.filter(id => flags.has(id) && receipt.answers[id]);
    if (!ids.length) return stop("No marked questions are available in this result.");
    questions = await getQuestions(ids);
    if (!active()) return;
    if (!questions.length) return stop("These questions are no longer available.");
    show(0);
  } catch (e) {
    if (active()) stop(/resource-exhausted$/.test(e?.code) ? errMsg(e) : "Couldn’t open this result. Close and try again.");
  }

  function show(index) {
    const q = questions[index];
    const number = receipt.questionIds.indexOf(q.id) + 1;
    let choice;
    const check = el("button", { class: "btn primary", type: "button", disabled: true }, "Check answer");
    status.textContent = (index + 1) + " of " + questions.length + " · Unscored";
    const card = renderQuestion(q, { number, showSource: false, onSelect: key => {
      choice = key;
      for (const opt of card.querySelectorAll(".opt")) {
        const picked = opt.querySelector(".optkey").textContent === key;
        opt.classList.toggle("selected", picked);
        opt.setAttribute("aria-pressed", String(picked));
      }
      check.disabled = false;
    } });
    for (const opt of card.querySelectorAll(".opt")) {
      opt.setAttribute("aria-pressed", "false");
      if (opt.tagName === "TR") {
        opt.setAttribute("role", "button");
        opt.addEventListener("keydown", e => {
          if (e.key === " " || e.key === "Enter") { e.preventDefault(); opt.click(); }
        });
      }
    }
    main.replaceChildren(card);
    main.scrollTop = 0;
    footer.replaceChildren(check);
    title.focus();
    typeset(card);
    check.onclick = async () => {
      if (!choice || check.disabled) return;
      check.disabled = true;
      card.inert = true;
      if (attempt.mode === "assignment") {
        check.textContent = "Checking…";
        let fresh;
        try { fresh = await read(); }
        catch (e) {
          status.textContent = /resource-exhausted$/.test(e?.code) ? errMsg(e) : "Couldn’t check this answer. Your choice is still selected.";
          card.inert = false;
          check.disabled = false;
          check.textContent = "Retry check";
          return;
        }
        if (!active()) return;
        if (receipt.submittedAt !== fresh.submittedAt || !fresh.revealed || !fresh.answers[q.id])
          return stop("This assignment changed. Open the result again.");
        receipt = fresh;
      }
      const answer = receipt.answers[q.id];
      const result = renderQuestion(q, { number, showSource: false, selected: choice,
        review: { answer, correct: choice === answer, solution: receipt.solutions?.[q.id] } });
      const last = index === questions.length - 1;
      const next = el("button", { class: "btn primary", type: "button",
        onclick: () => last ? dialog.close() : show(index + 1) }, last ? "Done" : "Next question");
      main.replaceChildren(result);
      footer.replaceChildren(next);
      const feedback = result.querySelector(".fb");
      feedback.tabIndex = -1;
      feedback.focus({preventScroll: true});
      feedback.scrollIntoView({block: "nearest"});
      typeset(result);
    };
  }
}
