import { tourButton } from "./tour.js?v=202701022230";
import { projectionRoute } from "./chrome.js?v=202701022230";
import { el, pct, typeset, errMsg } from "./ui.js?v=202701022230";
import { solutionText } from "./figures.js?v=202701022230";
import { renderQuestion, subtopicLabel } from "./questions.js?v=202701022230";
import { inquiryButton } from "./inquiry.js?v=202701022230";

// Route tab changes to the current slide without retaining closed lessons.
document.addEventListener("visibilitychange", () => {
  document.querySelector(".projector .lesson-view")?.dispatchEvent(new Event("visibilitychange"));
});

// Use only this assignment's submissions, not first-attempt statistics across other activities.
export function lessonPlan({ items, submitted, canDiscuss, restriction, showQuestion, showStudents, showAnalysis, prepare, lesson, remember }) {
  const rows = items.map((item) => {
    const { counts, answer, feedback, q } = item;
    const keys = q.optionKeys || ["A", "B", "C", "D"];
    const blank = submitted - Object.values(counts).reduce((sum, n) => sum + n, 0);
    const requests = feedback?.filter((f) => f.kind === "explain" && f.status === "open").length;
    const reported = feedback?.some((f) => f.kind === "error" && f.status === "open");
    const valid = keys.includes(answer);
    const wrong = valid ? submitted - blank - (counts[answer] || 0) : null;
    const distractors = keys.filter((k) => k !== answer && counts[k]).sort((a, b) => counts[b] - counts[a]);
    const top = distractors.filter((key) => counts[key] === counts[distractors[0]]);
    const frequent = valid && top.length ? `${top.join(" / ")} · ${counts[top[0]]}${top.length > 1 ? " each" : ""}` : "—";
    return { ...item, keys, blank, requests, reported, valid, wrong, frequent,
      common: valid && top.length === 1 && counts[top[0]] >= 2 ? top[0] : null };
  }).sort((a, b) => Number(b.valid) - Number(a.valid) || b.wrong - a.wrong || b.blank - a.blank
    || (b.requests || 0) - (a.requests || 0) || a.number - b.number);

  const start = el("button", { type: "button", class: "btn primary lesson-start" });
  const reset = el("button", { type: "button", class: "linkbtn lesson-reset" });
  const only = el("input", { type: "checkbox", checked: lesson.selectedOnly && rows.length > 1 });
  const follow = el("button", { type: "button", class: "btn lesson-follow",
    title: "Prepare a new assignment on the selected topics" }, "Draft follow-up");
  const notice = el("p", { role: "status", hidden: true, class: "lesson-notice" });
  const context = () => restriction ? `Questions only on screen · ${restriction}` : `${submitted} submitted`;
  const questionCount = `${items.length} question${items.length === 1 ? "" : "s"}`;
  const summary = el("span", { class: "muted" }, restriction ? context() : context() + " · " + questionCount);
  const panel = el("section", { class: "lesson-plan", "aria-label": "Class discussion" }, [
    el("div", { class: "lesson-heading" }, [el("div", { class: "lesson-title" }, [
      rows.length > 1 ? el("label", { class: "lesson-filter" }, [only, "Selected only"])
        : el("h2", {}, "Class discussion"), reset,
      summary]),
      el("div", { class: "lesson-selection" }, [follow, start])]), notice,
  ]);
  if (items.some((r) => !r.feedback)) panel.append(el("p", { class: "error" }, "Feedback unavailable. Check reports before presenting."));
  const table = el("table", { class: "grid lesson-table" }, [
    el("thead", {}, el("tr", {}, ["Question", "Wrong", "Blank", "Top wrong choice", "Open requests"].map((label) => el("th", { scope: "col" }, label)))),
  ]);
  const selected = () => rows.filter((r) => r.box.checked);
  function filterRows() {
    for (const row of rows) row.box.closest("tr").hidden = only.checked && !row.box.checked;
  }
  let allScroll = 0;
  only.addEventListener("change", () => {
    if (only.checked) allScroll = scroll.scrollTop;
    filterRows();
    scroll.scrollTop = only.checked ? 0 : allScroll;
    remember({ selectedOnly: only.checked });
  });
  const update = (useSuggestions = false) => {
    const chosen = selected();
    const n = chosen.length;
    only.disabled = !n;
    if (!n) only.checked = false;
    filterRows();
    if (panel.isConnected) remember({ picks: useSuggestions ? null : chosen.map(r => r.q.id), selectedOnly: only.checked });
    reset.hidden = !n && !picked;
    reset.textContent = n ? "Clear selection" : "Use suggestions";
    notice.hidden = true;
    follow.disabled = !n;
    follow.setAttribute("aria-label", n ? `Draft follow-up for ${n} selected ${n === 1 ? "question" : "questions"}` : "Select a question to draft a follow-up");
    start.disabled = !n;
    start.replaceChildren("Present", el("span", {}, " selected"), ` (${n})`);
    start.setAttribute("aria-label", n ? `Present ${n} selected ${n === 1 ? "question" : "questions"}` : "Select a question to present");
  };
  reset.addEventListener("click", () => {
    const clear = selected().length > 0;
    for (const { box } of rows) box.checked = !clear && box.defaultChecked;
    update(!clear);
    if (reset.hidden) rows[0].box.focus();
  });
  let picked = 0;
  const body = el("tbody");
  for (const [index, r] of rows.entries()) {
    const recommend = r.valid && r.feedback && !r.reported && (r.wrong || r.blank || r.requests) && picked < 3;
    if (recommend) picked++;
    const concept = subtopicLabel(r.q) || r.q.topic || "";
    r.box = el("input", { type: "checkbox", checked: !!recommend, onchange: () => {
        update();
        if (only.checked && !r.box.checked) {
          const next = rows.slice(index + 1).find(row => row.box.checked) || selected().at(-1);
          next.box.focus();
        }
      },
      id: `discussion-${r.number}`, "aria-label": [`Q${r.number}`, concept].filter(Boolean).join(" · ") });
    if (lesson.picks) r.box.checked = lesson.picks.includes(r.q.id);
    const issue = r.reported ? "Check report" : !r.valid ? "No key" : "";
    const countLink = (n, blank) => !n ? String(n ?? "—") : el("button", {
      type: "button", class: "linkbtn lesson-count", "data-group": r.number + (blank ? "-blank" : "-incorrect"),
      "aria-label": `Q${r.number}: show ${n} ${blank ? "blank" : "incorrect"} ${n === 1 ? "response" : "responses"}`,
      onclick: e => showStudents(r.number, { blank }, e.currentTarget),
    }, String(n));
    body.append(el("tr", {}, [
      el("th", { scope: "row" }, [el("label", { class: "lesson-pick" }, [r.box, `Q${r.number}`]),
        el("button", { type: "button", class: "linkbtn lesson-concept", "aria-haspopup": "dialog",
          "aria-label": `View question ${r.number} · ${concept || "Question"}`,
          onclick: e => showQuestion(r.number, e.currentTarget) }, concept || "View question"),
        issue ? el("button", { type: "button", class: "linkbtn lesson-issue", "aria-haspopup": "dialog",
          onclick: e => showQuestion(r.number, e.currentTarget, r.reported) }, issue) : null]),
      el("td", { class: "lesson-misses" }, [r.valid ? el("meter", { min: 0, max: submitted, value: r.wrong, "aria-hidden": "true" }) : null, countLink(r.wrong, false)]), el("td", {}, countLink(r.blank, true)),
      el("td", {}, r.frequent), el("td", {}, r.requests ? el("button", {
        type: "button", class: "linkbtn lesson-count lesson-requests", "aria-haspopup": "dialog",
        "aria-label": `Q${r.number}: view ${r.requests} open ${r.requests === 1 ? "request" : "requests"}`,
        onclick: e => showQuestion(r.number, e.currentTarget, true),
      }, String(r.requests)) : String(r.requests ?? "—")),
    ]));
  }
  update();
  table.append(body);
  const scroll = el("div", { class: "lesson-scroll", role: "region", "aria-label": "Questions by number of wrong answers" }, table);
  panel.append(scroll);
  let pending;
  function cancelDraft() {
    if (!pending) return;
    pending.container.inert = false;
    pending.trigger.textContent = pending.label;
    pending = null;
  }
  async function prepareDraft(picks, trigger, container, notice) {
    const job = { trigger, container, label: trigger.textContent, route: location.hash };
    pending = job;
    const current = () => pending === job && trigger.isConnected && location.hash === job.route;
    container.inert = true;
    trigger.textContent = "Finding questions…";
    notice.hidden = true;
    try {
      const message = await prepare(picks, current);
      if (message && current()) {
        notice.replaceChildren(message);
        notice.hidden = false;
      }
    } catch (e) {
      if (current()) {
        notice.textContent = errMsg(e);
        notice.hidden = false;
      }
    } finally {
      if (pending === job) {
        cancelDraft();
        if (trigger.isConnected && document.activeElement === document.body) trigger.focus({ preventScroll: true });
        if (!notice.hidden && notice.isConnected) notice.scrollIntoView?.({ block: "nearest" });
      }
    }
  }
  follow.addEventListener("click", () => prepareDraft(selected().map(r => r.q), follow, panel, notice));
  function lastSlide(row) {
    const open = draft => {
      showAnalysis();
      focusAnalysis(ordered.indexOf(row), draft);
    };
    const review = el("button", { type: "button", class: "linkbtn lesson-review",
      onclick: () => open(false) }, `View Q${row.number} results`);
    const followUp = el("button", { type: "button", class: "linkbtn lesson-single",
      onclick: () => open(true) }, `Draft for Q${row.number}`);
    summary.replaceChildren(context(), el("span", { class: "lesson-recap" }, [review, " · ", followUp]));
  }
  start.addEventListener("click", () => {
    const picks = selected();
    present(picks.map(slide), submitted, canDiscuss, start, 0, last => {
      const row = picks[last];
      remember({ lastSlide: row.q.id, question: row.q.id });
      lastSlide(row);
      inspect(row, ordered.indexOf(row));
      start.scrollIntoView?.({ block: "nearest" });
    });
  });
  const ordered = [...rows].sort((a, b) => a.number - b.number);
  const list = el("div", { class: "question-index", role: "group", "aria-label": "Questions and correct responses" });
  const detail = el("section", { class: "question-analysis" });
  const tour = tourButton([
    { target: () => list.querySelector('[aria-pressed="true"]'), title: "Choose a question",
      text: "Select a row to see how the class answered. The numbers show how many got it right." },
    { target: () => detail.querySelector(".response-bars .answer-key, .response-table .answer-key") || detail.querySelector(".response-bars > div, .response-table tr:nth-child(2)"),
      title: "Compare responses", text: "Select a count to see who chose that answer. Only open names on a private screen." },
    { target: () => detail.querySelector(".present-one"), title: "Present to the class",
      text: "Start with just the question. Stop sharing your screen before returning to results." },
  ], "Tour");
  const overview = el("div", { class: "results-overview" }, [el("div", {}, [
    el("div", { class: "analysis-columns" }, [el("strong", {}, "Question"), tour, el("strong", {}, "Correct")]), list]), detail]);
  const concept = ({ q }) => subtopicLabel(q) || q.topic || "Question";
  function focusAnalysis(i, draft = false) {
    const startDraft = inspect(ordered[i], i);
    list.children[i].scrollIntoView?.({ block: "nearest" });
    detail.scrollIntoView?.({ block: "start" });
    detail.querySelector("h2").focus({ preventScroll: true });
    if (draft) startDraft();
  }
  function inspect(row, i) {
    for (const [j, button] of [...list.children].entries()) button.setAttribute("aria-pressed", String(j === i));
    const { q, number, valid, answer, counts, keys, blank } = row;
    const sample = renderQuestion(q, { showSource: false });
    sample.removeAttribute("id");
    sample.querySelector(".qhead").remove();
    sample.className = "analysis-stem";
    const options = [...sample.querySelectorAll(":scope > .optlist .opttext")];
    sample.querySelector(":scope > .optlist")?.remove();
    const table = sample.querySelector(":scope > table.opttable");
    const chart = table ? el("div", { class: "analysis-stem", role: "region", "aria-label": "Option comparison", tabindex: 0 }, table)
      : el("div", { class: blank ? "response-bars has-blank" : "response-bars", role: "list", "aria-label": "Responses" });
    if (table) {
      // Reuse the rendered cells, including diagram controls and maths. Match
      // counts by option key, never by the order in which students answered.
      table.className = "response-table";
      table.setAttribute("aria-label", "Responses by option");
      const columns = Math.max(...Array.from(table.rows, tr => tr.cells.length));
      if (blank) table.append(el("tr"));
      for (const tr of table.rows) {
        while (tr.cells.length < columns) tr.insertCell();
      }
      table.rows[0].cells[0].setAttribute("aria-label", "Option");
      table.rows[0].append(el("th", { scope: "col" }, "Count"));
    }
    const order = blank ? [...keys, "Blank"] : keys;
    order.forEach((key, j) => {
      const n = key === "Blank" ? blank : counts[key] || 0;
      const correct = valid && key === answer;
      const action = key === "Blank" ? "left this blank" : "chose " + key;
      const label = `Q${number}: show ${n} ${n === 1 ? "student" : "students"} who ${action}`;
      const count = el("strong", {}, n && showStudents ? el("button", {
        type: "button", class: "linkbtn response-jump", "data-option": key, "aria-label": label, title: label,
        onclick: e => showStudents(number, { option: key }, e.currentTarget),
      }, String(n)) : String(n));
      const track = el("span", { class: "response-track" }, el("span", { style: "width:" + pct(n, submitted) + "%" }));
      const check = correct ? el("span", { role: "img", "aria-label": "Correct answer" }, "✓") : null;
      if (table) {
        const row = table.rows[j + 1];
        row.className = correct ? "answer-key" : "";
        row.cells[0].replaceWith(el("th", { scope: "row" }, [key, check]));
        row.append(el("td", { class: "response-count" }, [track, count]));
      } else {
        chart.append(el("div", { class: correct ? "answer-key" : "", role: "listitem" }, [
          el("strong", {}, key), el("span", {}, options[j] || ""), track, count, check,
        ]));
      }
    });
    const launch = el("button", { class: "btn primary present-one", type: "button",
      onclick: () => present(ordered.map(slide), submitted, canDiscuss, launch, i, (last) => {
        remember({ lastSlide: ordered[last].q.id });
        lastSlide(ordered[last]);
        if (last !== i) focusAnalysis(last);
      }),
    }, "Present question");
    const status = el("p", { role: "status", hidden: true });
    const startDraft = () => prepareDraft([q], draft, overview, status);
    const draft = el("button", { class: "btn", type: "button", onclick: startDraft }, "Set a follow-up");
    const review = el("button", { class: "linkbtn", type: "button", "aria-haspopup": "dialog",
      onclick: e => showQuestion(number, e.currentTarget, !!(row.reported || row.requests)) },
      row.reported ? "Check report" : row.requests ? `${row.requests} open ${row.requests === 1 ? "request" : "requests"}` : "View details");
    detail.replaceChildren(
      el("header", {}, [el("h2", { tabindex: -1 }, "Q" + number + " · " + concept(row)), review]),
      row.common && !row.reported ? el("p", { class: "response-pattern" }, [
        el("strong", {}, `${counts[row.common]} of ${submitted} chose ${row.common}`), " · Correct answer " + answer,
      ]) : "",
      sample, chart,
      !valid ? el("p", { class: "error" }, "Answer unavailable") : "",
      restriction ? el("p", { class: "muted discussion-restriction" }, "Question only · " + restriction) : "",
      el("div", { class: "row" }, [launch, draft]), status);
    if (detail.isConnected) {
      remember({ question: q.id });
      typeset(detail);
    }
    return startDraft;
  }
  ordered.forEach((r, i) => {
    list.append(el("button", { type: "button", onclick: () => {
      inspect(r, i);
      if (window.matchMedia?.("(max-width: 950px)").matches) detail.scrollIntoView({ block: "start" });
    } }, [
      el("span", {}, "Q" + r.number), el("span", {}, [concept(r), r.reported ? el("small", {}, "Check report")
        : r.requests ? el("small", { class: "open-requests" }, `${r.requests} ${r.requests === 1 ? "request" : "requests"}`) : null]),
      el("strong", {}, r.valid ? (r.counts[r.answer] || 0) + " / " + submitted : "—"),
    ]));
  });
  const initial = ordered.find(r => r.q.id === lesson.question) || rows[0];
  const previous = ordered.find(r => r.q.id === lesson.lastSlide);
  if (previous) lastSlide(previous);
  inspect(initial, ordered.indexOf(initial));
  function discussionChoice(number) {
    const row = rows.find(r => r.number === number);
    if (!row) return null;
    const choice = el("input", { type: "checkbox", checked: row.box.checked, onchange: () => {
      row.box.checked = choice.checked;
      update();
    } });
    return el("footer", {}, el("label", { class: "discussion-choice" }, [choice, "Include in class discussion"]));
  }
  function optionButton(number, key) {
    const i = ordered.findIndex(row => row.number === number);
    if (i < 0) return null;
    if (list.children[i].getAttribute("aria-pressed") !== "true") inspect(ordered[i], i);
    return [...detail.querySelectorAll(".response-jump")].find(button => button.dataset.option === key);
  }
  function deadlinePassed() {
    if (!restriction) return;
    restriction = "";
    summary.replaceChildren(context(), summary.querySelector(".lesson-recap") || " · " + questionCount);
    detail.querySelector(".discussion-restriction")?.remove();
  }
  return { panel, overview, discussionChoice, optionButton, cancelDraft, deadlinePassed };
}

function distribution(keys, { counts, blank, submitted }) {
  const bars = el("div", { class: "lesson-bars" });
  for (const key of blank ? [...keys, "Blank"] : keys) {
    const n = key === "Blank" ? blank : counts[key] || 0;
    const percent = pct(n, submitted);
    bars.append(el("div", { class: "lesson-bar" }, [
      el("span", {}, key), el("span", { class: "lesson-track" }, el("span", { style: `width:${percent}%` })),
      el("strong", {}, String(n)), el("span", { class: "muted" }, `${percent}%`),
    ]));
  }
  // Pick a pair from the hand-ins alone. The answer key must not influence
  // which choices appear in the discussion prompt, even as a tie-breaker.
  const ranked = keys.filter(k => counts[k]).sort((a, b) => counts[b] - counts[a]);
  const pair = ranked.slice(0, 2).sort();
  const prompt = pair.length === 2 && (ranked.length === 2 || counts[ranked[1]] > counts[ranked[2]])
    ? `Compare ${pair[0]} and ${pair[1]}. How would you test each idea?` : "What evidence supports your choice?";
  return el("div", { class: "lesson-chart" }, [el("h2", {}, `Class responses · ${submitted}`), bars,
    submitted ? el("p", { class: "lesson-prompt" }, prompt) : null]);
}

// A show of hands is independent of the assignment. Keep the two denominators
// distinct, even if the same number of students took part.
function comparison(keys, { counts, blank, submitted }, vote) {
  function cell(count, total) {
    if (!total) return el("td", {}, "—");
    const percent = pct(count, total);
    return el("td", {}, [
      el("strong", {}, String(count)), " ", el("span", { class: "muted" }, `${percent}%`),
      el("div", { class: "lesson-track" }, el("span", { style: `width:${percent}%` })),
    ]);
  }
  const heading = (title, n) => el("th", { scope: "col" }, [title, " · ", String(n)]);
  return el("div", { class: "lesson-chart" }, el("table", { class: "lesson-compare", "aria-label": "Assignment and show of hands" }, [
    el("thead", {}, el("tr", {}, [el("th", { "aria-label": "Choice" }),
      heading("Hand-ins", submitted), heading("Votes", vote.total)])),
    el("tbody", {}, keys.map(k => el("tr", {}, [
      el("th", { scope: "row" }, k), cell(counts[k] || 0, submitted), cell(vote.counts[k], vote.total),
    ])).concat(blank ? [el("tr", {}, [el("th", { scope: "row" }, "Blank"), cell(blank, submitted), el("td", {}, "—")])] : [])),
  ]));
}

function tally(keys, vote, cancel, compare) {
  const inputs = keys.map(key => el("input", {
    inputmode: "numeric", autocomplete: "off", pattern: "[0-9]{1,3}", placeholder: "0",
    value: vote?.counts[key] || "", "aria-label": `Votes for ${key}`,
  }));
  const total = el("output");
  const submit = el("button", { class: "btn primary", type: "submit" }, "Compare");
  const count = () => inputs.reduce((n, input) => n + Number(input.value), 0);
  function update() {
    const valid = inputs.every(input => input.validity.valid);
    const n = count();
    total.textContent = valid ? `${n} ${n === 1 ? "vote" : "votes"}` : "Enter 0–999 per choice.";
    submit.disabled = !valid || !n;
  }
  const form = el("form", { class: "lesson-chart lesson-tally", oninput: update, onsubmit: async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const counts = Object.fromEntries(keys.map((key, i) => [key, Number(inputs[i].value)]));
    inputs.forEach(input => { input.readOnly = true; });
    await compare(submit, { counts, total: count() });
  } }, [
    el("h2", {}, "Show of hands"),
    el("div", { class: "tally-fields" }, keys.map((k, i) => el("label", {}, [k, inputs[i]]))),
    total, el("div", { class: "row" }, [submit, el("button", { type: "button", class: "btn", onclick: cancel }, "Cancel")]),
    el("small", { class: "muted" }, "Leaving this slide clears the vote."),
  ]);
  form.addEventListener("keydown", event => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    cancel();
  });
  update();
  return form;
}

// Only classroom material crosses from either private view to a slide.
function slide({ q, number, answer, solution }) {
  const keys = q.optionKeys || ["A", "B", "C", "D"];
  return { q, number, keys, answer: keys.includes(answer) ? answer : null, solution };
}

export function presentFeedbackQuestion(item, canDiscuss, start) {
  present([slide(item)], true, canDiscuss, start);
}

function present(slides, hasSubmissions, canDiscuss, start, initial = 0, onReturn) {
  const app = document.getElementById("app");
  const source = app.firstElementChild, scroll = window.scrollY;
  const destination = source.classList.contains("feedback-inbox") ? "feedback" : "results";
  const previous = location.hash, previousState = history.state;
  history.replaceState(null, "", projectionRoute);
  const stage = el("section", { class: "projector", "aria-label": "Class discussion", tabindex: -1 });
  app.replaceChildren(stage);
  let index = 0, paused = false;
  const button = (cls, label, onclick) => el("button", { class: `btn ${cls}`, type: "button", onclick }, label);
  const pause = () => {
    paused = true;
    const resume = button("resume-lesson", "Resume", () => draw(index));
    const leave = button("return-results", `Return to ${destination}`, () => {
      history.replaceState(previousState, "", previous);
      app.replaceChildren(source);
      start.focus({ preventScroll: true });
      window.scrollTo(0, scroll);
      onReturn?.(index);
    });
    stage.replaceChildren(el("div", { class: "lesson-pause" }, [
      el("h1", {}, "Presentation paused"),
      el("p", {}, `Stop sharing your screen before returning to student ${destination}.`),
      el("div", { class: "row" }, [resume, leave]),
    ]));
    resume.focus();
  };
  function chooseSlide() {
    const picker = el("dialog", { class: "selected-preview slide-picker", "aria-label": "Go to question" });
    const choices = el("div", { class: "selected-body" }, slides.map(({ q, number }, n) =>
      el("button", { type: "button", "aria-current": n === index ? "true" : null, autofocus: n === index,
        onclick: () => {
          picker.close();
          if (n !== index) draw(n);
        },
      }, [el("strong", {}, "Q" + number), subtopicLabel(q) || q.topic || "Question"])));
    picker.append(el("header", {}, [el("h2", {}, "Go to question"),
      el("button", { class: "linkbtn", type: "button", onclick: () => picker.close() }, "Close")]), choices);
    picker.addEventListener("close", () => picker.remove(), { once: true });
    stage.append(picker);
    picker.showModal();
    choices.children[index].scrollIntoView?.({ block: "nearest" });
  }
  function draw(i) {
    if (i < 0 || i >= slides.length) return;
    index = i;
    paused = false;
    const slide = slides[i];
    const { q, number, answer, solution } = slide;
    const question = renderQuestion(q, { showSource: false });
    question.querySelector(".qhead").remove();
    question.querySelectorAll("button.opt").forEach((opt) => { opt.disabled = true; });
    const options = [...question.querySelectorAll(".opttext")];
    if (options.length && options.every(o => o.textContent.trim().length < 24 && !o.querySelector("img, table, br"))) {
      question.querySelector(".optlist").classList.add("short-options");
    }
    const chart = el("aside", { hidden: true, "aria-label": "Class responses", tabindex: -1 });
    const working = el("div", { class: "lesson-working", "aria-live": "polite" });
    // Either control can finish first. Only mark a currently revealed answer.
    function markResponses() {
      chart.querySelector(".lesson-correct")?.remove();
      if (!working.querySelector(".lesson-answer")) return;
      const label = [...chart.querySelectorAll(".lesson-bar > span:first-child, .lesson-compare tbody th")].find(node => node.textContent === answer);
      label?.append(el("span", { class: "lesson-correct", role: "img", "aria-label": "Correct answer" }));
    }
    const controls = el("div", { class: "lesson-tools" });
    const status = el("span", { class: "muted", role: "status" }, "Checking answer release…");
    const back = button("prev-slide", "← Previous", () => draw(index - 1));
    const next = button("next-slide", "Next →", () => draw(index + 1));
    back.disabled = i === 0;
    next.disabled = i === slides.length - 1;
    const full = stage.requestFullscreen && document.fullscreenEnabled ? button("lesson-full", "Full screen", async () => {
      try {
        if (document.fullscreenElement === stage) await document.exitFullscreen();
        else await stage.requestFullscreen();
      } catch { full.hidden = true; }
    }) : null;
    if (full) {
      stage.onfullscreenchange = () => { full.textContent = document.fullscreenElement === stage ? "Exit full screen" : "Full screen"; };
      stage.onfullscreenchange();
    }
    const view = el("div", { class: "lesson-view", tabindex: 0, role: "region", "aria-label": `Question ${number}` },
      [el("div", {}, [question, working]), chart]);
    if (question.querySelector(".opttable, .material-table")) view.classList.add("table-slide");
    const end = button("end-lesson", "End presentation", pause);
    for (const [control, key] of [[back, "ArrowLeft"], [next, "ArrowRight"], [end, "Escape"]]) {
      control.setAttribute("aria-keyshortcuts", key);
      control.title = key;
    }
    const sequential = slides.every((s, n) => s.number === n + 1);
    const title = `Question ${number}` + (sequential && slides.length > 1 ? ` of ${slides.length}` : "");
    const heading = slides.length === 1 ? title : el("button", { class: "slide-jump", type: "button",
      "aria-haspopup": "dialog", "aria-label": title + " · Go to question", onclick: chooseSlide },
      [el("span", {}, [`Question ${number}`, sequential ? el("span", { class: "slide-total" }, ` of ${slides.length}`) : null]),
        el("i", { class: "ti ti-chevron-down", "aria-hidden": "true" })]);
    stage.replaceChildren(
      el("header", {}, [el("h1", {}, heading), el("span", { class: "lesson-topic" }, subtopicLabel(q) || q.topic || ""),
        full, end]),
      view,
      el("footer", {}, [controls, slides.length === 1 ? null : el("div", { class: "lesson-nav" }, [back, sequential ? null : el("span", { "aria-live": "polite" }, `${i + 1} / ${slides.length}`), next])]),
    );
    stage.scrollTop = 0;
    view.focus({ preventScroll: true });
    typeset(question);
    controls.append(status);
    function clearReveals() {
      working.querySelector("dialog[open]")?.close();
      controls.hidden = false;
      view.scrollTop = 0;
      chart.hidden = true;
      chart.replaceChildren();
      working.replaceChildren();
      question.querySelector(".opt.right")?.classList.remove("right");
    }
    function questionOnly(unavailable = false) {
      clearReveals();
      status.textContent = unavailable ? "Question only · could not check answer release."
        : "Question only · answers are not yet available to everyone.";
      controls.replaceChildren(status, button("check-release", "Check again", () => draw(i)));
    }
    // A slide can stay on screen for a whole discussion. Recheck before
    // showing new material and ignore a response if the slide has changed.
    async function allowed(control, responses = false) {
      if (control.disabled) return false;
      control.disabled = true;
      const label = control.textContent;
      control.textContent = "Checking…";
      try {
        const current = await canDiscuss(q.id, responses);
        if (!control.isConnected) return false;
        if (!current.open) { questionOnly(); return false; }
        return current;
      } catch {
        if (control.isConnected) questionOnly(true);
        return false;
      } finally {
        control.disabled = false;
        control.textContent = label;
        // Disabling a focused button can drop keyboard shortcuts outside the slide.
        if (view.isConnected && document.activeElement === document.body)
          (control.isConnected ? control : view).focus({ preventScroll: true });
      }
    }
    // A release may change in another tab. Discard pending controls as well
    // so an earlier check cannot put an answer back on the screen.
    let recheck = false;
    view.addEventListener("refresh-work", ({ detail }) => {
      if (destination === "results" && !previous.endsWith("/" + detail)) return;
      stage.querySelector(".slide-picker[open]")?.close();
      clearReveals();
      // Detach pending checks as well as visible answers. Never reveal the
      // private results page when the teacher changes the release elsewhere.
      draw(i);
    });
    view.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        if (!working.childElementCount && chart.hidden && !controls.querySelector(":disabled")) return;
        clearReveals();
        controls.replaceChildren(status);
        recheck = true;
      } else if (recheck) {
        recheck = false;
        checkRelease();
        if (document.activeElement === document.body) view.focus({ preventScroll: true });
      }
    });
    const checkRelease = () => canDiscuss(q.id).then(({ open }) => {
      if (!controls.isConnected) return;
      if (!open) return questionOnly();
      status.remove();
      let poll;
      if (hasSubmissions) {
        let vote;
        function display(data) {
          chart.hidden = !data;
          chart.replaceChildren();
          if (data) {
            chart.append(vote ? comparison(slide.keys, data, vote) : distribution(slide.keys, data));
            markResponses();
            chart.scrollIntoView?.({ block: "nearest" });
          }
          show.textContent = chart.hidden ? "Show responses" : "Hide responses";
          show.setAttribute("aria-expanded", String(!chart.hidden));
        }
        const show = button("show-distribution", "Show responses", async () => {
          if (!chart.hidden) return display(null);
          const data = await allowed(show, true);
          if (data) display(data);
        });
        show.setAttribute("aria-expanded", "false");
        poll = button("take-vote", "Take a vote", () => {
          if (controls.querySelector(":disabled")) return;
          const restore = !chart.hidden;
          const cancel = () => {
            display(null);
            controls.hidden = false;
            poll.focus({ preventScroll: true });
            if (restore) show.click();
          };
          const form = tally(slide.keys, vote, cancel, async (submit, counts) => {
            const data = await allowed(submit, true);
            if (!data) return;
            vote = counts;
            controls.hidden = false;
            poll.textContent = "Edit vote";
            display(data);
            chart.focus({ preventScroll: true });
          });
          // Keep the vote independent of anyone's submitted answer. Ask for
          // hand-in totals only when the teacher explicitly compares them.
          controls.hidden = true;
          chart.replaceChildren(form);
          chart.hidden = false;
          form.scrollIntoView?.({ block: "nearest" });
          form.querySelector("input").focus({ preventScroll: true });
        });
        controls.append(poll, show);
      }
      if (!answer) { controls.append(el("span", { class: "muted" }, "No answer key.")); return; }
      const correct = [...question.querySelectorAll(".opt")].find((o) => o.querySelector(".optkey")?.textContent === answer);
      const reveal = button("show-answer primary", "Show answer", async () => {
        const show = reveal.getAttribute("aria-expanded") !== "true";
        if (show && !await allowed(reveal)) return;
        if (poll) poll.hidden = show;
        reveal.setAttribute("aria-expanded", String(show));
        reveal.textContent = show ? "Hide answer" : "Show answer";
        correct?.classList.toggle("right", show);
        working.replaceChildren();
        if (!show) {
          markResponses();
          controls.querySelector(".show-solution")?.remove();
          view.scrollTop = 0;
          return;
        }
        const actions = el("div", { class: "lesson-answer" }, [el("strong", {}, `Answer: ${answer}`)]);
        working.append(actions);
        markResponses();
        const text = solutionText(solution, { hidden: true });
        if (text) {
          const explain = button("show-solution", "Show solution", async () => {
            if (text.hidden && !await allowed(explain)) return;
            text.hidden = !text.hidden;
            explain.textContent = text.hidden ? "Show solution" : "Hide solution";
            explain.setAttribute("aria-expanded", String(!text.hidden));
            if (text.hidden) {
              view.scrollTop = 0;
            } else {
              typeset(text);
              working.scrollIntoView?.({ block: working.offsetHeight > view.clientHeight ? "start" : "nearest" });
            }
          });
          explain.setAttribute("aria-expanded", "false");
          controls.insertBefore(explain, reveal);
          working.append(text);
        }
        const inquiry = inquiryButton(q, { beforeOpen: allowed });
        if (inquiry) actions.append(inquiry);
        actions.scrollIntoView?.({ block: "nearest" });
        if (!chart.hidden && chart.getBoundingClientRect().top > actions.getBoundingClientRect().top &&
          chart.getBoundingClientRect().bottom - actions.getBoundingClientRect().top <= view.clientHeight)
          chart.scrollIntoView?.({ block: "nearest" });
      });
      reveal.setAttribute("aria-expanded", "false");
      controls.append(reveal);
    }).catch(() => { if (controls.isConnected) questionOnly(true); });
    checkRelease();
  }
  stage.addEventListener("keydown", (event) => {
    if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey || event.target.closest("form, input, select, textarea, dialog, [contenteditable]")) return;
    if (event.key === "Escape" && !paused) pause();
    else if (!paused && ["ArrowLeft", "ArrowRight"].includes(event.key)) {
      if (event.target.closest(".wide-columns")) return;
      draw(index + (event.key === "ArrowLeft" ? -1 : 1));
    }
    else return;
    event.preventDefault();
  });
  draw(initial);
}
