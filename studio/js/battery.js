import { el, svg } from "./ui.js?v=202612302233";

export function batteryLab(body, _topic, reading) {
  // Ideal meters. The same cell supplies every external load.
  const emf = 6, r = 2;
  const graph = svg("svg", { viewBox: "0 0 420 208", role: "img" });
  const x = i => 34 + 177 * i, y = v => 170 - 22 * v;
  graph.append(svg("text", { x: 12, y: 21 }, "Terminal p.d. (V)"),
    svg("text", { x: 407, y: 21, "text-anchor": "end" }, "Current (A) →"));
  for (let v = 0; v <= emf; v += 2) graph.append(
    svg("line", { x1: x(0), x2: x(2), y1: y(v), y2: y(v), class: v ? "guide" : "axis" }),
    svg("text", { x: 18, y: y(v) + 6, "text-anchor": "middle" }, v));
  for (let i = 0; i <= 2; i += 0.5) graph.append(
    svg("line", { x1: x(i), x2: x(i), y1: y(0), y2: y(emf), class: i ? "guide" : "axis" }),
    svg("text", { x: x(i), y: 195, "text-anchor": "middle" }, i));

  const trace = svg("line", { class: "trace", x1: x(0), y1: y(emf) });
  const guide = svg("path", { class: "level" });
  const point = svg("circle", { r: 8, class: "drop" });
  const readings = svg("g", { fill: "var(--accent)" });
  graph.append(trace, guide, readings, point);
  const rows = el("tbody");
  const meters = el("table", { class: "battery-meters", "aria-label": "Readings for the selected loads" }, [
    el("thead", {}, el("tr", {}, ["Load", "Current", "Terminal p.d.", "Internal drop"].map(s => el("th", { scope: "col" }, s)))),
    rows,
  ]);
  const change = el("div", { class: "battery-change", role: "status" });
  const loads = el("div", { class: "battery-loads", role: "group", "aria-label": "External resistance" });
  const choices = el("div", { class: "battery-choices", role: "group", "aria-label": "Internal resistance" });
  const question = el("strong", {}, "What is the internal resistance?");
  const result = el("div", { class: "battery-result", role: "status" });
  const seen = new Set();
  const resistances = [Infinity, 10, 4, 2, 1];
  const recent = [];
  let current = null, answer;
  const button = (label, onclick) => el("button", { type: "button", class: "btn", onclick }, label);
  const name = load => load === Infinity ? "Open" : load + " Ω";
  const value = (v, unit) => el("td", {}, v.toFixed(1) + " " + unit);

  const currentFor = load => emf / (load + r);
  function measure(load) {
    const i = currentFor(load);
    if (i === current) return false;
    answer = undefined;
    if (recent.length === 2) recent.shift();
    recent.push(load);
    const previous = current;
    current = i;
    const v = emf - i * r;
    if (!seen.has(i)) {
      seen.add(i);
      readings.append(svg("circle", { cx: x(i), cy: y(v), r: 5 }));
      const max = Math.max(...seen);
      trace.setAttribute("x2", x(max));
      trace.setAttribute("y2", y(emf - max * r));
    }
    point.setAttribute("cx", x(i));
    point.setAttribute("cy", y(v));
    guide.setAttribute("d", `M${x(i)} ${y(emf)}V${y(v)}`);
    graph.setAttribute("aria-label", "Terminal voltage against current. " +
      [...seen].sort((a, b) => a - b).map(a => `${a} A: ${emf - a * r} V`).join("; "));
    if (rows.children.length === 2) rows.firstChild.remove();
    rows.append(el("tr", {}, [
      el("th", { scope: "row" }, name(load)), value(i, "A"), value(v, "V"), value(i * r, "V"),
    ]));
    Array.from(loads.children).forEach((btn, n) => btn.setAttribute("aria-pressed", String(resistances[n] === load)));
    if (previous === null) change.textContent = "Try a 4 Ω load and compare the readings.";
    else if (!i) change.textContent = "With the circuit open, no current flows. The terminal voltage is the full " + emf + " V.";
    else {
      const rising = i > previous;
      const diff = Math.abs(i - previous) * r;
      change.textContent = `${rising ? "More" : "Less"} current means a ${rising ? "larger" : "smaller"} internal drop. Terminal voltage ${rising ? "falls" : "rises"} by ${diff} V.`;
    }
    question.hidden = choices.hidden = previous === null;
    result.replaceChildren();
    for (const btn of choices.children) btn.setAttribute("aria-pressed", "false");
    return true;
  }

  for (const load of resistances) {
    loads.append(button(name(load), () => {
      if (measure(load)) choices.scrollIntoView?.({ block: "nearest" });
    }));
  }
  const options = [0.5, 2, 6];
  function check(guess) {
    answer = guess;
    Array.from(choices.children).forEach((btn, n) => btn.setAttribute("aria-pressed", String(options[n] === guess)));
    // Read the two plotted points from left to right, even when the
    // learner increased the resistance or disconnected the load.
    const [i1, i2] = recent.map(currentFor).sort((a, b) => a - b);
    const v1 = emf - i1 * r, v2 = emf - i2 * r;
    guide.setAttribute("d", `M${x(i1)} ${y(v1)}H${x(i2)}V${y(v2)}`);
    result.replaceChildren(el("strong", {}, guess === r ? "Correct. " : "Look at the slope. "),
      `V = ${emf} − Ir, so the gradient is −r.`,
      el("div", {}, `ΔV ÷ ΔI = (${v2} − ${v1}) ÷ (${i2} − ${i1})`),
      el("div", {}, [`Gradient = −${r} V/A, so `, el("strong", {}, `r = ${r} Ω.`)]));
  }
  for (const guess of options) choices.append(button(guess + " Ω", () => {
    check(guess);
    result.scrollIntoView?.({ block: "nearest" });
  }));
  loads.firstChild.setAttribute("aria-label", "Open circuit");
  body.append(el("div", { class: "battery-lab" }, [
    el("h3", {}, "How does the load affect voltage?"),
    el("div", {}, [loads, graph]),
    el("div", { class: "battery-readings" }, [meters, change, question, choices, result]),
  ]));
  // Restore the graph and the two most recent meter rows, including
  // revisits to a load already plotted. No unbounded sequence of clicks.
  for (const load of reading?.loads ?? [10]) measure(load);
  if (reading?.answer) check(reading.answer);
  return () => ({
    loads: resistances.filter(load => seen.has(currentFor(load))).concat(recent),
    answer,
  });
}
