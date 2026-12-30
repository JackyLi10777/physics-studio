import { el, svg } from "./ui.js?v=202612302233";

// Keep the same scale as B moves. Both satellites start at twelve o'clock.
function diagram(ratio, fraction) {
  const r = 48 * ratio, angle = 2 * Math.PI * fraction;
  const x = r * Math.sin(angle), y = -r * Math.cos(angle);
  const graph = svg("svg", { viewBox: "-160 -160 320 320", role: "img",
    "aria-label": `B orbits at ${ratio} times A’s radius around the same planet. ` +
      (fraction ? `A has completed one orbit and B has completed ${Math.round(fraction * 100)}% of one orbit.`
        : "Both satellites start at the top of their circles.") });
  const a = "var(--accent)", b = "var(--measure)";
  graph.append(svg("circle", { r: 22, fill: "var(--input-line)" }),
    svg("circle", { r: 3, fill: "var(--fg)" }),
    svg("path", { d: `M0 0 V-${r}`, stroke: "var(--muted)", "stroke-dasharray": "3 3" }),
    svg("circle", { r: 48, fill: "none", stroke: a, "stroke-width": fraction ? 6 : 2 }),
    svg("circle", { r, fill: "none", stroke: b, "stroke-width": 2, "stroke-dasharray": "6 4" }));
  if (fraction) {
    graph.append(svg("path", { d: `M0 -${r} A${r} ${r} 0 ${fraction > .5 ? 1 : 0} 1 ${x} ${y}`,
      fill: "none", stroke: b, "stroke-width": 6 }),
      svg("circle", { cy: -r, r: 5, fill: "var(--bg)", stroke: b, "stroke-width": 2 }));
  }
  for (const [name, cx, cy, fill] of [["A", 0, -48, a], ["B", x, y, b]]) {
    graph.append(svg("circle", { cx, cy, r: 11.5, fill }),
      svg("text", { x: cx, y: cy + 6, "text-anchor": "middle" }, name));
  }
  return graph;
}

export function orbitLab(body, _topic, reading) {
  const question = "Which orbit takes longer?";
  const group = (name, label) => el("div", { class: name, role: "group", "aria-label": label });
  const model = el("div", { class: "orbit-model" });
  const radius = group("orbit-radius", "B’s orbital radius compared with A’s");
  const predict = group("orbit-predict", question);
  const result = el("div", { class: "orbit-result", role: "status", "aria-atomic": "true" });
  const rows = el("tbody");
  const comparison = el("details", {}, [
    el("summary", {}, "Compare orbits"),
    el("p", {}, "For circular orbits, v² = GM/r. The planet is the same, so speed varies as 1/√r."),
    el("table", {}, [
      el("thead", {}, el("tr", {}, ["One orbit", "B ÷ A"].map(h => el("th", { scope: "col" }, h)))),
      rows,
    ]),
    el("p", {}, "Period = distance ÷ speed. Divide A’s period by B’s to find how much of a lap B completes."),
  ]);
  let ratio = reading?.ratio ?? 2, guess = reading?.guess ?? null;
  const again = el("button", { type: "button", class: "btn small orbit-again", onclick: () => {
    guess = null;
    draw();
    predict.firstChild.focus({ preventScroll: true });
    body.scrollTop = 0;
  } }, "Predict again");
  for (const value of [1.5, 2, 3]) {
    radius.append(el("button", { type: "button", class: "btn", value, onclick: () => {
      ratio = value;
      if (guess) guess = "compare";
      draw();
    } }, value + "×"));
  }
  for (const choice of ["A", "Same time", "B"]) {
    predict.append(el("button", { type: "button", class: "btn", onclick: () => {
      guess = choice;
      draw();
      again.focus({ preventScroll: true });
      again.scrollIntoView?.({ block: "nearest" });
    } }, choice));
  }

  function draw() {
    // For the same central mass v = √(GM/r) and T = 2πr/v.
    const speed = 1 / Math.sqrt(ratio), period = ratio / speed;
    for (const button of radius.children) button.setAttribute("aria-pressed", String(+button.value === ratio));
    model.replaceChildren(diagram(ratio, guess ? 1 / period : 0));
    predict.hidden = !!guess;
    comparison.hidden = again.hidden = !guess;
    result.replaceChildren();
    rows.replaceChildren();
    if (!guess) {
      comparison.open = false;
      return;
    }
    const progress = Math.round(100 / period) + "%";
    const lead = guess === "compare" ? "" : guess === "B" ? "Correct. " : "Follow the thick paths. ";
    result.append(el("strong", {}, lead + "B takes longer."),
      el("p", {}, `A completes one lap. B covers ${progress}.`));
    const row = (label, value) => el("tr", {}, [el("th", { scope: "row" }, label), el("td", {}, value)]);
    rows.append(row("Distance", String(ratio)),
      row("Speed", `1 ÷ √${ratio} ≈ ${speed.toFixed(2)}`),
      row("Period", `${ratio} ÷ (1/√${ratio}) ≈ ${period.toFixed(2)}`),
      row("B’s progress", `1 ÷ (${ratio} × √${ratio}) ≈ ${progress}`));
  }

  body.append(el("h3", {}, question), el("div", { class: "orbit-lab" }, [model,
    el("div", {}, [el("strong", {}, "Radius from the centre · B ÷ A"), radius, predict, result,
      el("div", { class: "prediction-tools" }, [comparison, again])])]));
  draw();
  if (reading?.open && guess) comparison.open = true;
  return () => ({ ratio, guess, open: comparison.open });
}
