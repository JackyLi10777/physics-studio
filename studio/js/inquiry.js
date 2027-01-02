import { practiceDrafts } from "./drafts.js?v=202701022230";
import { subjectIcon } from "./subject-icon.js?v=202701022230";
import { chapterFilter } from "./topics.js?v=202701022230";
import { simulationLink, simulations } from "./physim.js?v=202701022230";
import { SYLLABUS } from "./syllabus.js?v=202701022230";
import { chapterLimit, limitBooks } from "./forms.js?v=202701022230";
import { getBooks } from "./questions.js?v=202701022230";
import { el, beginView, errMsg, typeset } from "./ui.js?v=202701022230";
import { optionalModule } from "./optional.js?v=202701022230";

const optics = optionalModule("./optics.js", "opticsLab");
// Index experiments by the published syllabus. Outbound links never include
// question IDs, student names or a class identifier.
const labs = {
  "Specific Heat Capacity": { slug: "heat", title: "Heating water", load: optionalModule("./thermal.js", "thermalLab"),
    question: "Which sample warms up more?" },
  "Kinematics": { slug: "velocity", title: "Velocity–time graph", load: optionalModule("./velocity.js", "velocityLab"),
    path: "force-and-motion/free-fall-motion", question: "Is the trolley back at the start?" },
  "Work, Energy & Power": { slug: "energy", title: "Energy", load: optionalModule("./energy.js", "energyLab"),
    path: "force-and-motion/conservation-of-energy", question: "Ramps, kinetic energy and power", keywords: "speed potential energy mass work lift crane motor" },
  "Momentum & Collisions": { slug: "collisions", title: "Collisions", load: optionalModule("./momentum.js", "momentumLab"),
    path: "force-and-motion/conservation-of-momentum", question: "Trolleys and a rebounding ball", keywords: "impulse contact time wall average force change in momentum" },
  "Projectile Motion": { slug: "launch", title: "Horizontal launch", load: optionalModule("./launch.js", "launchLab"),
    path: "force-and-motion/horizontally-projected-motion", question: "Which ball lands first?" },
  "Gravitation": { slug: "orbits", title: "Orbits", load: optionalModule("./orbit.js", "orbitLab"),
    path: "force-and-motion/orbits-at-different-heights", question: "Which satellite takes longer?", keywords: "Kepler orbital motion period radius" },
  "Double-slit Interference and Diffraction Grating of Light": { slug: "fringes", title: "Double slit", load: optionalModule("./fringes.js", "fringeLab"),
    path: "wave-motion-and-ray-optics/youngs-double-slit-experiment", question: "What brings the fringes closer?" },
  "Two Mirrors and Periscopes": { slug: "periscope", title: "Periscope", load: optionalModule("./periscope.js", "periscopeLab"),
    path: "wave-motion-and-ray-optics/reflections-by-a-periscope", question: "Can you aim the ray at the eye?", keywords: "laws of reflection incidence normal" },
  "Refraction of Light": { slug: "refraction", title: "Refraction", load: optics,
    path: "wave-motion-and-ray-optics/refraction-and-total-internal-reflection", question: "Which way does light bend?", keywords: "Snell's law refractive index glass" },
  "Total Internal Reflection of Light": { slug: "critical-angle", title: "Critical angle", load: optics,
    path: "wave-motion-and-ray-optics/refraction-and-total-internal-reflection", question: "When does light stay in the glass?", keywords: "TIR Snell's law" },
  "Terminal Voltage and Internal Resistance of a Battery": { slug: "battery", title: "Terminal voltage", load: optionalModule("./battery.js", "batteryLab"),
    path: "electricity-and-magnetism/battery-terminal-voltage", question: "Why does the battery voltage fall?" },
};
const action = (label, cls, onclick) => el("button", { type: "button", class: cls, onclick }, label);

// A shared question may use different controls and readings in each lab.
// A few syllabus topics use the same apparatus. Keep the question's own
// topic for any follow-up draw and list each experiment only once.
const related = new Map([
  ["Circular Orbital Motion & Kepler's Third Law", "Gravitation"],
  ["Laws of Reflection", "Two Mirrors and Periscopes"],
]);
const apparatus = topic => labs[related.get(topic) || topic];
function labTopics(topics) {
  const unique = new Map();
  for (const topic of topics) {
    const slug = apparatus(topic)?.slug;
    if (slug && (!unique.has(slug) || !related.has(topic))) unique.set(slug, topic);
  }
  return [...unique.values()];
}
const labKey = (q, topic) => q.id + "/" + apparatus(topic).slug;

// Only retain the current simulation, never its surrounding question or
// dialog. The account object is replaced on sign-out. Nothing is serialized.
const trials = new WeakMap();

// A new set can start at the previous setting. Back and Forward must show
// each set's own reading. Retain just values, not a graph per history entry.
const readings = new WeakMap();

export function linkedExperiment(user, href, questions, attemptId) {
  if (!user) return null;
  const records = readings.get(user);
  const saved = records?.get(attemptId);
  const slug = saved?.slug ?? (href?.startsWith("#/experiments/") && href.slice("#/experiments/".length));
  if (!slug) return null;
  // After a reload only reopen a lab matching an issued practice question.
  const topic = questions.flatMap(q => q.subtopics || []).find(t => apparatus(t)?.slug === slug);
  if (!topic) return null;
  const current = trials.get(user);
  let trial = current?.slug === slug ? current : { slug, topic, search: "" };
  if (saved && saved.reading !== trial.reading) trial = { ...saved, topic };
  if (attemptId) rememberAttempt(user, attemptId, trial);
  trials.set(user, trial);
  return trial;
}

function rememberAttempt(user, attemptId, trial) {
  let attempts = readings.get(user);
  if (!attempts) readings.set(user, attempts = new Map());
  trial.attemptId = attemptId;
  trial.record = () => attempts.set(attemptId, {
    slug: trial.slug, search: trial.search, scroll: trial.scroll, reading: trial.reading,
  });
  trial.record();
}

// A result can have a taller footer than the original experiment.
function labPosition(body) {
  const top = body.scrollTop;
  return top > 0 && top + body.clientHeight >= body.scrollHeight - 1 ? "end" : top;
}

function rememberPosition(trial) {
  const { body } = trial;
  body.onscroll = () => {
    if (body.clientHeight) trial.scroll = labPosition(body);
  };
}

function restorePosition({ body, scroll }) {
  body.scrollTop = scroll === "end" ? body.scrollHeight : scroll || 0;
}

export function practiceExperiment(trial) {
  return experimentButton(trial.topic, null, { inPractice: true, trial }, "← Back to experiment");
}

// Used by experiments and by a student revisiting a guess. A fresh set
// still goes through the server's form, availability and assignment checks.
export function followUp(q, status, { dialog, topic, previousIds, position, experiment, onStarted, resume }) {
  if (dialog && resume) return action("Resume practice", "btn primary lab-next", resume);
  // A lab already selects its own topic. From a solution let the student
  // choose which part of a shared question to practise.
  const topics = topic ? [topic] : [...new Set(q.subtopics || [])];
  const scopes = topics.length ? topics.map(subtopic => ({ subtopic }))
    : [...new Set(q.chapters || [])].map(chapter => ({ chapter }));
  if (!scopes.length) return null;
  const label = experiment ? "Try a question" : resume ? "New question" : "Try another question";
  const cls = dialog ? "btn primary lab-next" : resume ? "linkbtn review-next" : "btn review-next";
  const buttons = scopes.map(scope => {
    const name = scope.subtopic || "Chapter " + scope.chapter;
    return action(scopes.length > 1 ? name : label, scopes.length > 1 ? "linkbtn" : cls,
      () => draw(scope));
  });
  if (buttons.length === 1) return buttons[0];
  return questionChoices(cls, label, buttons, status);

  async function draw(scope) {
    const here = () => buttons[0].isConnected && (!dialog || dialog.open);
    for (const button of buttons) button.disabled = true;
    status.hidden = true;
    try {
      const { startSet } = await import("./student.js?v=202701022230");
      if (!here()) return;
      const set = experiment ? { count: 1, ...scope } : { count: 1, ...scope, excludeId: q.id, previousIds };
      if (!experiment && scope.subtopic) {
        const chapter = q.chapters?.length === 1 ? q.chapters[0]
          : q.chapters?.find(id => SYLLABUS.some(book => book.chapters.some(c => c.id === id && c.subtopics.includes(scope.subtopic))));
        if (chapter) set.suggestChapter = chapter;
      }
      const started = await startSet("practice", set, here, { position, experiment });
      if (started?.suggestedChapter) {
        status.textContent = "No other question on " + (buttons.length > 1 ? scope.subtopic : "this topic") + ".";
        status.hidden = false;
        const chapter = started.suggestedChapter;
        const alternative = "Try Chapter " + chapter + " instead";
        if (buttons.length > 1) {
          status.append(" ", action(alternative, "linkbtn", () => draw({ chapter })));
          status.scrollIntoView?.({ block: "nearest" });
        } else {
          delete scope.subtopic;
          scope.chapter = chapter;
          buttons[0].textContent = alternative;
        }
        return;
      }
      if (started) onStarted?.();
      dialog?.close();
    } catch (e) {
      if (!here()) return;
      status.hidden = false;
      status.textContent = /no questions match/i.test(errMsg(e))
        ? (experiment ? "No practice questions available for this experiment."
          : scope.chapter ? "No other question is available in this chapter right now."
          : "No other question is available on this topic right now.") : errMsg(e);
    } finally {
      for (const button of buttons) button.disabled = false;
    }
  }
}

function questionChoices(cls, label, buttons, status) {
  const choices = el("details", { class: "review-choices" }, [el("summary", { class: cls }, label), ...buttons]);
  choices.addEventListener("toggle", () => {
    if (choices.open) choices.scrollIntoView?.({ block: "nearest" });
    else if (status) status.hidden = true;
  });
  return choices;
}

const revisit = "Revisit experiment";

// A familiar example can open first. Read only the question stem, never
// infer answers or copy its numbers. The learner can always switch examples.
function openingExample(slug, q) {
  if (!q || !["collisions", "energy", "launch"].includes(slug)) return;
  const stem = (q.textHtml || "").replace(/<[^>]+>/g, " ");
  // Drop vs launch has two release heights. At landing, changing height
  // retains the first path for comparison without changing the speed.
  if (slug === "launch" && /\bfour times\s+(?:as high|(?:the |its )?(?:original )?(?:drop )?height)\b/i.test(stem))
    return { a: 0, height: 2.5, fraction: 1, compareHeights: true };
  if (slug === "collisions" && /\b(?:rebound\w*|bounc\w*|wall)\b/i.test(stem)) return { ball: true };
  if (slug === "energy" && /\bpower\b/i.test(stem) && /\b(?:lift\w*|rais\w*|crane|hoist\w*|motor)\b/i.test(stem)) return { mode: 2 };
  if (slug === "energy" && /\bkinetic\s+energy\b/i.test(stem) && /\b(?:speed|velocity)\b/i.test(stem)
    && !/\b(?:ramp|slope|height|potential|incline\w*)\b/i.test(stem)) return { mode: 1 };
}

export function inquiryButton(q, context) {
  const topics = labTopics(q.subtopics || []);
  if (!topics.length) return null;
  const multiple = topics.length > 1;
  const buttons = topics.map(topic => {
    const visited = context.trial?.topic === topic || context.experiments?.has(labKey(q, topic));
    const label = multiple ? apparatus(topic).title : context.inPractice ? (visited ? revisit : "Try the experiment") : null;
    const resume = context.resumeFor?.(topic);
    return experimentButton(topic, q, { ...context, resume, multiple }, label);
  });
  return multiple ? questionChoices("btn inquiry-open", "Explore " + topics.length + " labs", buttons) : buttons[0];
}

// Explain cards carry a chapter, not an MC question ID. Keep their readings
// separate from graded work and retain only values when leaving a card.
const cardReadings = new WeakMap();
export function chapterExperiments(user, card) {
  const chapter = SYLLABUS.flatMap(b => b.chapters).find(c => c.id === String(card.chapter));
  if (!chapter) return [];
  let saved = cardReadings.get(user);
  if (!saved) cardReadings.set(user, saved = new Map());
  return labTopics(chapter.subtopics).map(topic => {
    const { slug } = apparatus(topic);
    const key = card.id + ":" + slug;
    // Start with one dropped ball before comparing two nonzero launch speeds.
    const reading = slug === "launch" ? { a: 0 } : undefined;
    const trial = { slug, topic, reading, ...saved.get(key) };
    trial.record = () => saved.set(key, { reading: trial.reading, scroll: trial.scroll });
    return experimentButton(topic, null, { inReading: true, trial });
  });
}

// A wide workspace keeps the question beside the live apparatus. On phones
// switch views in place so the current readings and scroll position survive.
function compareWithQuestion(dialog, close, body, { reference, number }) {
  const wide = window.matchMedia?.("(min-width: 64rem) and (min-height: 32rem)");
  const toggle = action("", "btn small lab-switch", () => display(!question || question.hidden));
  let question;
  const header = close.parentElement;
  close.setAttribute("aria-label", "Close experiment");
  close.replaceChildren(el("i", { class: "ti ti-x", "aria-hidden": "true" }));
  header.prepend(close);
  header.append(toggle);
  dialog.classList.add("question-lab");

  function display(visible) {
    const split = !!wide?.matches;
    toggle.hidden = split;
    // Keep the switch under the same finger when the source is shorter.
    if (visible && !split) body.dispatchEvent(new Event("pause-experiment"));
    dialog.style.height = visible && !split && !body.querySelector(":scope > [role=status]")
      ? dialog.offsetHeight + "px" : "";
    toggle.textContent = visible && !split ? "Back to lab" : "View Q" + number;
    dialog.classList.toggle("lab-split", split);
    dialog.classList.toggle("lab-peek", visible && !split);
    if (question) question.hidden = !visible;
    else if (visible) {
      question = reference();
      body.before(question);
      typeset(question);
    }
  }
  const adapt = () => display(!!wide?.matches);
  adapt();
  wide?.addEventListener?.("change", adapt);
  return () => wide?.removeEventListener?.("change", adapt);
}

function experimentButton(topic, q, context = {}, label) {
  const { title, path, load, slug } = apparatus(topic);
  const back = context.inReading ? "Back to reading" : context.inPractice ? "Back to question" : null;
  const standalone = !q && !back;
  // Reuse the graph on this page. Only its values survive navigation.
  let questionTrial;
  const buttonClass = context.multiple ? "linkbtn" : standalone ? "lab-entry" : q ? "btn inquiry-open" : context.inReading ? "reading-lab linkbtn" : "x-back linkbtn";
  const opener = action(label || "Explore · " + title, buttonClass, async () => {
    const stage = opener.closest(".projector");
    if (stage && context.beforeOpen && !await context.beforeOpen(opener)) return;
    const heading = slug === "launch" ? "Time of flight" : title;
    const dialog = el("dialog", { class: "inquiry", "aria-label": q ? "Simulation · " + heading : heading });
    const close = action("Close", "btn small", () => dialog.close());
    // A lab opened from a question belongs to that question. The projector
    // has no student workspace and always opens a fresh demonstration.
    let trial = context.trial?.slug === slug ? context.trial : null;
    const draft = context.draft;
    if (draft && !trial) {
      const id = "practice_" + draft.id;
      trial = { ...readings.get(context.user)?.get(id), slug, topic, search: context.search.value };
      rememberAttempt(context.user, id, trial);
    }
    const perQuestion = q && context.experiments && !trial;
    if (perQuestion) {
      const saved = context.experiments.get(labKey(q, topic));
      questionTrial ??= saved?.slug === slug ? { ...saved } : { slug, topic };
      trial = questionTrial;
    }
    const body = trial?.body || el("div", { class: "experiment" }, el("p", { role: "status" }, "Loading experiment…"));
    const sim = path && simulations.find(s => s.path === "physics/" + path);
    const link = sim && simulationLink(sim, topic === "Kinematics" ? "Free fall in PhySim" : "PhySim");
    const titleText = el("h2", {}, heading);
    if (q && !context.reference) titleText.prepend(el("small", {}, "Simulation"));
    dialog.append(el("header", {}, [titleText, close]), body);
    let endComparison;
    // Reveal a calculation on activation, without scrolling past the
    // learner’s saved position when rebuilding an already-open panel.
    dialog.addEventListener("click", event => {
      const panel = event.target.closest("summary")?.parentElement;
      if (panel) window.requestAnimationFrame(() => {
        if (!panel.open || !panel.isConnected) return;
        const tools = panel.closest(".prediction-tools");
        const target = tools && tools.offsetHeight <= body.clientHeight ? tools : panel;
        target.scrollIntoView?.({ block: "nearest" });
      });
    });
    let stop = trial?.stop, loaded = !!trial?.body;
    function onStarted() {
      if (!standalone || !loaded) return;
      trial = { slug, topic, body, stop, scroll: labPosition(body), search: context.search.value };
      rememberPosition(trial);
      trials.set(context.user, trial);
    }
    const status = el("p", { role: "status", class: "muted", hidden: true });
    const tryQuestion = !stage && !back && (!standalone || context.experiment);
    const next = tryQuestion ? followUp(q, status, { dialog, topic, ...context, onStarted }) : null;
    if (draft && next) {
      next.className = "linkbtn lab-next";
      next.textContent = "New question";
    }
    const resume = draft && action("Resume question", "btn primary lab-resume", () => {
      if (next?.disabled) return;
      dialog.close();
      location.hash = "#/practice/" + draft.id;
    });
    if (link || back || next || resume) dialog.append(status, el("footer", {}, [
      link, back ? action(back, "btn primary", () => dialog.close()) : next, resume,
    ]));
    // A fullscreen lesson must retain its own controls and focus.
    (stage || opener.closest(".xcard") || opener.parentElement).append(dialog);
    const href = "#/experiments/" + slug;
    if (standalone) history.replaceState(null, "", href);
    const pauseHidden = () => {
      if (document.hidden) body.dispatchEvent(new Event("pause-experiment"));
    };
    document.addEventListener("visibilitychange", pauseHidden);
    function finish() {
      document.removeEventListener("visibilitychange", pauseHidden);
      window.removeEventListener("hashchange", finish);
      dialog.removeEventListener("close", finish);
      endComparison?.();
      if (body.parentElement === dialog) {
        const reading = stop?.();
        body.remove();
        if (trial && reading) {
          trial.reading = reading;
          trial.record?.();
          if (perQuestion) {
            context.experiments.set(labKey(q, topic), { slug, topic, reading, scroll: trial.scroll });
            if (context.inPractice && !context.multiple) opener.textContent = revisit;
          }
        }
      }
      if (standalone) context.trial = null;
      dialog.remove();
      if (standalone && opener.isConnected && location.hash === href) history.replaceState(null, "", "#/experiments");
    }
    dialog.addEventListener("close", finish);
    // Browser Back can detach a modal without firing its close event.
    window.addEventListener("hashchange", finish);
    opener.focus({ preventScroll: true });
    if (context.reference && !stage) endComparison = compareWithQuestion(dialog, close, body, context);
    dialog.showModal();
    if (trial?.body) { restorePosition(trial); return; }
    async function openLab() {
      try {
        const draw = await load();
        if (!dialog.open || !dialog.isConnected) return;
        body.replaceChildren();
        stop = draw(body, topic, trial?.reading ?? openingExample(slug, q));
        loaded = true;
        if (trial) {
          Object.assign(trial, { body, stop });
          restorePosition(trial);
          rememberPosition(trial);
        }
      } catch {
        if (!dialog.open || !dialog.isConnected) return;
        const retry = action("Try again", "btn", async () => {
          if (retry.disabled) return;
          retry.disabled = true;
          retry.textContent = "Opening…";
          await openLab();
          if (dialog.open && dialog.isConnected && (document.activeElement === dialog || !dialog.contains(document.activeElement)))
            (body.querySelector("input, button, summary") || close).focus({ preventScroll: true });
        });
        body.replaceChildren(el("p", { role: "alert" }, "Couldn’t open the experiment. Check your connection."), retry);
      }
    }
    await openLab();
  });
  if (q && context.inPractice && !context.multiple) opener.classList.add("primary");
  opener.setAttribute("aria-haspopup", "dialog");
  return opener;
}

// Use the same chapter references as Practise. A single reference can
// also narrow a name search, e.g. "Ch 18 glass" or "B6 Ch 4 Doppler".
const labText = text => text.toLowerCase().replace(/[’']/g, "").replace(/[-–—]/g, " ");
function labSearch(query) {
  const references = chapterFilter(query);
  if (references) return references;
  const prefix = query.match(/^((?:(?:book\s*|b)[67]\s*)?(?:ch(?:apter)?\.?\s*)?[aw]?\d+)\s+(.+)$/);
  const chapter = prefix && chapterFilter(prefix[1]);
  const words = labText(chapter ? prefix[2] : query).split(/\s+/);
  return (id, text) => (!chapter || chapter(id)) && words.every(word => text.includes(word));
}

// Open a demonstration directly, without loading any assignment or answer.
// A linked practice question must still pass startPractice on the server.
export async function experimentsView(user, slug, teacher) {
  const show = beginView();
  const [limit, books] = await Promise.all([
    chapterLimit(user), teacher ? [] : getBooks().catch(() => []),
  ]);
  const practice = new Set(books.flatMap(b => b.chapters.flatMap(c => c.subtopics)));
  const total = el("span", { role: "status", class: "muted" });
  const page = el("section", { class: "lab-library" }, [
    el("a", { class: "x-back", href: "#/" }, teacher ? "← Classes" : "← Home"),
    el("div", { class: "lab-title" }, [el("h1", {}, "Experiments"), total]),
  ]);
  const chapters = new Map(), groups = new Map();
  const search = el("input", { type: "search", placeholder: "Find an experiment or chapter", "aria-label": "Find an experiment or chapter" });
  const trial = !teacher && slug && trials.get(user)?.slug === slug ? trials.get(user) : null;
  if (trial) search.value = trial.search;
  const clear = action("Clear search", "linkbtn", () => { search.value = ""; filter(); search.focus(); });
  page.append(el("div", { class: "lab-search" }, search));
  let requested;
  const list = el("ul");
  const drafts = teacher ? [] : practiceDrafts(user.uid);
  for (const book of limitBooks(SYLLABUS, limit)) {
    for (const chapter of book.chapters) {
      chapters.set(String(chapter.id), { ...chapter, unit: book.en });
      for (const topic of chapter.subtopics) {
        if (!Object.hasOwn(labs, topic)) continue;
        const lab = labs[topic];
        const experiment = practice.has(topic) ? { uid: user.uid, slug: lab.slug } : null;
        const current = lab.slug === slug ? trial : null;
        const draft = drafts.find(d => d.lab === lab.slug && (!current || current.attemptId === "practice_" + d.id));
        const entry = experimentButton(topic, null, { experiment, user, trial: current, search, draft }, [
          el("span", { class: "lab-number" }, [subjectIcon(topic, lab.slug), "Ch " + chapter.id]),
          el("span", {}, [el("strong", {}, lab.title), el("small", {}, lab.question)]),
          el("i", { class: "ti ti-chevron-right", "aria-hidden": true }),
        ]);
        const row = el("li", {}, entry);
        if (draft) row.append(el("a", { class: "lab-resume", href: "#/practice/" + draft.id,
          "aria-label": "Resume question · " + lab.title }, "Resume question"));
        list.append(row);
        groups.set(row, { id: chapter.id, text: labText([book.en, chapter.en, lab.title, lab.question, topic, lab.keywords].join(" ")) });
        if (lab.slug === slug) requested = entry;
      }
    }
  }
  if (slug && !requested) page.append(el("p", { role: "status" }, "That experiment is unavailable. Choose another below."));
  const simTitle = el("h2", { tabindex: -1 }, "PhySim");
  const jump = action("PhySim ↓", "linkbtn", () => {
    simTitle.focus({ preventScroll: true });
    simTitle.scrollIntoView({ block: "start" });
  });
  const heading = (title, link) => el("div", { class: "lab-heading" }, [title, link]);
  const quick = el("section", {}, [heading(el("h2", {}, "Quick experiments"), jump), list]);
  const school = el("section", { class: "school-sims" }, [
    heading(simTitle, action("Search ↑", "linkbtn", () => search.focus())),
  ]);
  const byChapter = new Map();
  const order = [...chapters.keys(), null];
  const visible = simulations.filter(s => s.chapter ? chapters.has(s.chapter) : !limit);
  for (const sim of visible.sort((a, b) => order.indexOf(a.chapter) - order.indexOf(b.chapter))) {
    const c = chapters.get(sim.chapter);
    if (!byChapter.has(sim.chapter)) {
      const items = el("ul");
      byChapter.set(sim.chapter, items);
      school.append(el("section", {}, [el("h3", {}, c ? "Ch " + sim.chapter + " · " + c.en : "Junior Science"), items]));
    }
    const row = el("li", {}, simulationLink(sim));
    byChapter.get(sim.chapter).append(row);
    const keywords = Object.values(labs).filter(lab => "physics/" + lab.path === sim.path).map(lab => lab.keywords);
    groups.set(row, { id: sim.chapter, text: labText([c?.unit || "Junior Science", c?.en, sim.title, ...keywords].join(" ")) });
  }
  const empty = el("p", { hidden: true }, ["No matching experiments. ", clear]);
  page.append(quick, school, empty);

  function filter() {
    const query = search.value.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
    const matches = labSearch(query);
    let count = 0;
    for (const [row, { id, text }] of groups) {
      row.hidden = !matches(id, text);
      if (!row.hidden) count++;
    }
    quick.hidden = !list.querySelector("li:not([hidden])");
    for (const items of byChapter.values()) items.parentElement.hidden = !items.querySelector("li:not([hidden])");
    const n = school.querySelectorAll("li:not([hidden])").length;
    school.hidden = jump.hidden = !n;
    jump.textContent = "PhySim (" + n + ") ↓";
    total.textContent = query ? count + (count === 1 ? " result" : " results") : "";
    empty.hidden = count > 0;
  }
  search.addEventListener("input", filter);
  filter();
  show(page);
  if (requested?.isConnected) {
    trials.delete(user);
    requested.scrollIntoView?.({ block: "center" });
    requested.click();
  }
}
