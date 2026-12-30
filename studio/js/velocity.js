import { el, svg } from "./ui.js?v=202612302233";

// v(t) = 4 + at, with a ≤ 0. Split the area at the zero crossing so
// a return journey never subtracts from the distance travelled.
function motion(time, a) {
  const end = 4 + a * time;
  const turn = end < 0 ? -4 / a : time;
  const forward = (4 + Math.max(0, end)) * turn / 2;
  const back = Math.max(0, -end) * (time - turn) / 2;
  return { end, turn, forward, back };
}

const signed = n => n < 0 ? "−" + Math.abs(n) : n > 0 ? "+" + n : "0";

// Every slider position fits the same ruler. The velocity arrow points in
// the direction of travel even when the trolley is crossing the origin.
function track(position, speed) {
  const rail = svg("svg", { class: "v-track", viewBox: "0 0 520 92", "aria-hidden": "true" });
  const x = m => 184 + 12 * m;
  rail.append(svg("line", { class: "axis", x1: 14, x2: 506, y1: 49, y2: 49 }));
  for (const m of [-12, 0, 12, 24]) {
    rail.append(svg("line", { class: "axis", x1: x(m), x2: x(m), y1: 49, y2: 60 }),
      svg("text", { x: x(m), y: 84, "text-anchor": "middle" }, m ? signed(m) + " m" : "Start"));
  }
  const cart = svg("g", { transform: `translate(${x(position)} 0)` });
  cart.append(svg("rect", { x: -21, y: 18, width: 42, height: 19, rx: 3, fill: "var(--accent)" }),
    ...[-13, 13].map(cx => svg("circle", { cx, cy: 43, r: 6, fill: "var(--fg)" })));
  if (speed) cart.append(svg("path", { d: "M -16 10 H 16 M 8 3 L 16 10 L 8 17",
    transform: `scale(${Math.sign(speed)} 1)`, stroke: "var(--fg)", "stroke-width": 3, fill: "none" }));
  rail.append(cart);
  return rail;
}

export function velocityLab(body, _topic, reading) {
  const graph = svg("svg", { viewBox: "0 0 500 242", role: "img" });
  const x = t => 44 + 72 * t, y = v => 94 - 14 * v;
  for (const v of [4, 2, 0, -2, -4, -6, -8]) {
    graph.append(svg("line", { x1: x(0), x2: x(6), y1: y(v), y2: y(v), class: v ? "guide" : "axis" }),
      svg("text", { x: 34, y: y(v) + 6, "text-anchor": "end" }, signed(v)));
  }
  for (let t = 0; t <= 6; t++) {
    graph.append(svg("line", { x1: x(t), x2: x(t), y1: y(4), y2: y(-8), class: t ? "guide" : "axis" }),
      svg("text", { x: x(t), y: 230, "text-anchor": "middle" }, String(t)));
  }
  const drawing = svg("g", {});
  graph.append(svg("text", { x: x(0), y: 21 }, "Velocity (m/s)"),
    svg("text", { x: x(6), y: 21, "text-anchor": "end" }, "Time (s) →"), drawing);

  const time = el("input", { class: "velocity-time", type: "range", min: 0, max: 6, step: .5, value: reading?.time ?? 4, oninput: () => draw() });
  const acceleration = el("input", { class: "velocity-acceleration", type: "range", min: -2, max: 0, value: reading?.acceleration ?? -2, oninput: () => draw() });
  const seconds = el("span"), rate = el("span");
  const predict = el("div", { class: "velocity-predict", role: "group", "aria-label": "Where is the trolley relative to its start?" });
  const result = el("div", { class: "velocity-result", role: "status", "aria-atomic": "true" });
  let revealed = reading?.revealed ?? false;
  let guess;
  const working = el("div", { class: "velocity-working" });
  const calculation = el("details", { open: reading?.open }, [
    el("summary", {}, "Calculate areas"), working,
  ]);
  const again = el("button", { type: "button", class: "btn small", onclick: () => {
    revealed = false;
    calculation.open = false;
    draw();
    predict.firstChild.focus({ preventScroll: true });
  } }, "Predict again");
  for (const [choice, label] of [[-1, "← Left"], [0, "At start"], [1, "Right →"]]) {
    predict.append(el("button", { type: "button", class: "btn", onclick: () => {
      revealed = true;
      draw(choice);
      again.focus({ preventScroll: true });
      again.scrollIntoView?.({ block: "nearest" });
    } }, label));
  }

  function draw(choice) {
    guess = choice;
    const t = +time.value, a = +acceleration.value;
    const { end, turn, forward, back } = motion(t, a);
    seconds.textContent = t + " s";
    rate.textContent = signed(a) + " m/s²";
    time.setAttribute("aria-valuetext", seconds.textContent);
    acceleration.setAttribute("aria-valuetext", rate.textContent);
    graph.setAttribute("aria-label", `Velocity changes uniformly from +4 to ${signed(end)} m/s in ${t} seconds.`
      + (end < 0 ? ` The trolley reverses at ${turn} seconds.` : ""));
    drawing.replaceChildren(
      svg("polygon", { class: "v-forward", points: `${x(0)},${y(0)} ${x(0)},${y(4)} ${x(turn)},${y(Math.max(0, end))} ${x(turn)},${y(0)}` }),
      svg("polygon", { class: "v-back", points: `${x(turn)},${y(0)} ${x(t)},${y(end)} ${x(t)},${y(0)}` }),
      svg("line", { x1: x(t), x2: x(t), y1: y(4), y2: y(-8), class: "v-time" }),
      svg("line", { x1: x(0), x2: x(t), y1: y(4), y2: y(end), class: "v-line" }),
      svg("circle", { cx: x(t), cy: y(end), r: 5, fill: "var(--fg)" }),
    );
    predict.hidden = revealed;
    calculation.hidden = again.hidden = !revealed;
    if (!revealed) {
      result.replaceChildren();
      return;
    }
    if (back) drawing.append(svg("circle", { cx: x(turn), cy: y(0), r: 5, fill: "var(--card)", stroke: "var(--fg)", "stroke-width": 2 }));
    const net = forward - back;
    const position = net === 0 ? "At the start" : net < 0 ? "Left of the start" : "Right of the start";
    const movement = !end ? "at rest" : `moving ${end < 0 ? "left" : "right"} at ${Math.abs(end)} m/s`;
    const journey = back ? `${forward} m right, then ${back} m left.` : t ? `${forward} m right.` : "Just starting.";
    const feedback = choice === Math.sign(net) ? "As predicted. " : "";
    const area = (title, sign, value) => el("div", {}, [
      el("span", {}, title),
      el("span", {}, [el("b", {}, String(forward)), " " + sign + " ", el("b", {}, String(back))]),
      el("strong", {}, "= " + (value < 0 ? signed(value) : value) + " m"),
    ]);
    result.replaceChildren(el("strong", {}, position + ", " + movement),
      track(net, end), el("span", {}, feedback + journey),
      area("Displacement", "−", net), area("Distance", "+", forward + back));

    if (!t) {
      working.replaceChildren(el("p", {}, "No time has passed. The area is zero even though the trolley is moving."));
      return;
    }
    const section = (label, formula, metres) => el("div", {}, [
      el("strong", {}, label), el("span", {}, formula + " = " + metres + " m"),
    ]);
    const above = !a ? `${t} × 4` : end > 0 ? `½ × (4 + ${end}) × ${t}` : `½ × ${turn} × 4`;
    working.replaceChildren(el("p", {}, a
      ? `v = u + at = 4 − ${-a} × ${t} = ${signed(end)} m/s`
      : "The velocity stays at +4 m/s."));
    if (end <= 0) working.append(el("p", {}, `Velocity reaches zero at 4 ÷ ${-a} = ${turn} s.`));
    working.append(section(`Above the axis · 0–${turn} s`, above, forward));
    if (back) working.append(section(`Below the axis · ${turn}–${t} s`, `½ × ${t - turn} × ${-end}`, back));
    working.append(el("p", {}, back
      ? "The area below the axis is travel to the left. Subtract it for displacement. Add it for distance."
      : "All the travel is to the right. The area gives both displacement and distance."));
  }

  body.append(el("div", { class: "velocity-lab" }, [
    el("div", { class: "v-model" }, [
      el("p", {}, "The trolley starts at 4 m/s to the right."),
      graph,
      el("label", {}, ["Time", time, seconds]),
      el("label", {}, ["Acceleration", acceleration, rate]),
    ]),
    el("div", { class: "v-observe" }, [
      el("h3", {}, "Where is the trolley now?"),
      predict, result, el("div", { class: "prediction-tools" }, [calculation, again]),
    ]),
  ]));
  draw(reading?.guess);
  return () => ({ time: +time.value, acceleration: +acceleration.value, revealed, guess, open: calculation.open });
}
