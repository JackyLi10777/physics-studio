import { el, svg } from "./ui.js?v=202612302233";

export function energyLab(body, _topic, reading) {
  const examples = [rampLab, kineticLab, liftLab];
  const panels = examples.map(() => el("div"));
  const modes = ["Ramps", "Kinetic energy", "Power"].map((name, i) => el("button", {
    class: "btn small", type: "button", onclick: () => select(i),
  }, name));
  body.append(el("div", { class: "energy-modes", role: "group", "aria-label": "Energy" }, modes), ...panels);
  const saved = reading?.values || [];
  const read = [];
  let current;
  function select(index) {
    current = index;
    panels.forEach((panel, i) => {
      panel.hidden = index !== i;
      modes[i].setAttribute("aria-pressed", String(index === i));
    });
    read[index] ??= examples[index](panels[index], saved[index]);
  }
  select(reading?.mode ?? 0);
  return () => ({ mode: current, values: examples.map((_, i) => read[i]?.() ?? saved[i]) });
}

// The bottom edge of each load marks its height one second after starting.
// Each motor works at a constant speed throughout its own four-metre lift.
function liftLab(body, reading) {
  const question = "Which motor delivers more useful power?";
  const plot = svg("svg", { viewBox: "0 0 360 184", role: "img" });
  const y = h => 148 - h * 27;
  for (let i = 0; i <= 4; i++) plot.append(
    svg("text", { x: 46, y: y(i) + 6, "text-anchor": "end" }, i + " m"),
    svg("path", { class: i === 0 ? "energy-track" : "guide", d: "M56 " + y(i) + "H352" }),
  );
  function load(x, name, height, cls) {
    const group = svg("g", {});
    group.append(
      svg("path", { d: `M${x} 3V${y(height) - 26}`, class: "energy-track" }),
      svg("rect", { x: x - 28, y: y(height) - 26, width: 56, height: 26, rx: 3, class: cls }),
      svg("text", { x, y: y(height) - 6, "text-anchor": "middle", class: "lift-mark" }, name),
      svg("text", { x, y: 175, "text-anchor": "middle" }, height + " m/s"),
    );
    return group;
  }
  plot.append(load(124, "A", 1, "energy-a"));
  const motor = svg("g", {});
  plot.append(motor);
  const times = [1, 2, 4, 8];
  const buttons = times.map(t => el("button", { type: "button", class: "btn small", onclick: () => {
    if (time === t) return;
    time = t;
    draw();
  } }, t + " s"));
  const choices = el("div", { class: "energy-choices", role: "group", "aria-label": question });
  let time = reading?.time ?? 2, shown = reading?.shown ?? false, guess;
  const result = el("div", { role: "status", "aria-atomic": "true" });
  const rate = el("p"), work = el("p");
  const steps = el("details", { open: reading?.open }, [
    el("summary", {}, "Calculate power"),
    el("strong", {}, "Work = mgh = 100 × 10 × 4 = 4,000 J"),
    el("p", {}, "Power = work ÷ time. A takes 4 s, so its power is 1,000 W."), work,
    el("strong", {}, "Check with speed"),
    el("p", {}, "At constant speed the lifting force balances the weight (1,000 N)."), rate,
  ]);
  const again = el("button", { type: "button", class: "btn small", onclick: () => {
    shown = steps.open = false;
    draw();
    choices.firstChild.focus();
  } }, "Predict again");
  const tools = el("div", { class: "prediction-tools" }, [steps, again]);
  ["A", "Same", "B"].forEach((name, i) => choices.append(el("button", {
    type: "button", class: "btn", onclick: () => {
      shown = true;
      draw(i);
      again.focus();
    },
  }, name)));
  function draw(prediction) {
    guess = prediction;
    const speed = 4 / time, power = (1000 * speed).toLocaleString("en-GB");
    buttons.forEach((button, i) => button.setAttribute("aria-pressed", String(time === times[i])));
    motor.replaceChildren(load(284, "B", speed, "energy-b"));
    plot.setAttribute("aria-label", `In one second A lifts its load 1 m and B lifts its load ${speed} m.`);
    choices.hidden = shown;
    tools.hidden = !shown;
    result.replaceChildren();
    if (!shown) return;
    const answer = time > 4 ? 0 : time === 4 ? 1 : 2;
    const feedback = guess === answer ? "Correct. " : "";
    result.append(el("strong", {}, feedback + ["A delivers more power.", "Both deliver the same power.", "B delivers more power."][answer]),
      el("p", {}, `In one second A does 1,000 J of work and B does ${power} J. Both do the same total work.`));
    work.textContent = `B: 4,000 ÷ ${time} = ${power} W`;
    rate.textContent = `B: Fv = 1,000 × ${speed} = ${power} W`;
  }
  body.append(el("section", { class: "energy-lab lift" }, [
    el("h3", {}, question),
    el("p", {}, "Each motor lifts 100 kg through 4 m at constant speed. A takes 4 s. Take g = 10 m/s²."),
    el("div", { class: "lift-times", role: "group", "aria-label": "Time for B to lift 4 m" }, [
      el("strong", {}, "B takes"), ...buttons,
    ]),
    el("figure", {}, [el("figcaption", {}, "After 1 second"), plot]),
    choices, result, tools,
  ]));
  draw(reading?.guess);
  return () => ({ time, shown, guess, open: steps.open });
}

// One tile is the initial kinetic energy of a 2 kg cart at 2 m/s.
function kineticLab(body, reading) {
  const question = "How does the kinetic energy change?";
  const slider = el("input", { type: "range", "aria-label": "Speed multiplier", min: 2, max: 4,
    value: reading?.factor ?? 2, oninput: () => draw() });
  const factor = el("strong"), speed = el("strong"), energy = el("strong");
  const square = el("div", { class: "kinetic-grid", "aria-hidden": "true" });
  const tile = () => el("span", { class: "kinetic-tile" });
  const choices = el("div", { class: "kinetic-choices", role: "group", "aria-label": question });
  const result = el("div", { role: "status", "aria-atomic": "true" });
  const working = el("p");
  const calculation = el("details", { open: reading?.open }, [
    el("summary", {}, "Calculate energy"),
    el("strong", {}, "K.E. = ½mv²"),
    el("p", {}, "Before: ½ × 2 × 2² = 4 J"), working,
  ]);
  let shown = reading?.shown ?? false, guess;
  const again = el("button", { type: "button", class: "btn small", onclick: () => {
    shown = calculation.open = false;
    draw();
    choices.firstChild.focus();
  } }, "Predict again");
  const tools = el("div", { class: "prediction-tools" }, [calculation, again]);
  function draw(prediction) {
    guess = prediction;
    const n = Number(slider.value), ratio = n * n;
    factor.textContent = n + "×";
    slider.setAttribute("aria-valuetext", n + " times the original speed");
    speed.textContent = 2 * n + " m/s";
    energy.textContent = shown ? 4 * ratio + " J" : "";
    choices.hidden = shown;
    tools.hidden = !shown;
    square.replaceChildren();
    result.replaceChildren();
    if (!shown) {
      choices.replaceChildren(...[1, n, ratio].map(value => el("button", {
        type: "button", class: "btn", onclick: () => {
          shown = true;
          draw(value);
          again.focus();
        },
      }, value === 1 ? "Same" : value + "×")));
      return;
    }
    square.style.gridTemplateColumns = "repeat(" + n + ", auto)";
    square.append(...Array.from({ length: ratio }, tile));
    working.textContent = `After: ½ × 2 × ${2 * n}² = ${4 * ratio} J`;
    const feedback = guess === undefined ? "" : guess === ratio ? "Correct. " : "Square the speed factor. ";
    result.append(el("strong", {}, feedback + `${n} × ${n} = ${ratio} times the energy.`),
      el("p", {}, "Each square represents 4 J. The mass stays the same."));
  }
  body.append(el("section", { class: "energy-lab kinetic" }, [
    el("h3", {}, question),
    el("p", {}, "A 2 kg cart speeds up from 2 m/s."),
    el("label", {}, ["Speed", slider, factor]),
    el("div", { class: "kinetic-compare" }, [
      el("div", {}, [el("strong", {}, "2 m/s"), tile(), el("strong", {}, "4 J")]),
      el("span", { "aria-hidden": "true" }, "→"),
      el("div", {}, [speed, square, energy]),
    ]),
    choices, result, tools,
  ]));
  draw(reading?.guess);
  return () => ({ factor: +slider.value, shown, guess, open: calculation.open });
}

// Compare positions, not simultaneous motion. Each 1 kg block starts at rest.
function rampLab(body, reading) {
  const graph = svg("svg", { viewBox: "0 0 450 180", role: "img" });
  const guideB = svg("path", { class: "energy-height" });
  const marker = svg("circle", { r: 9, class: "energy-b" });
  const labelB = svg("text", { x: 298, y: 22, "text-anchor": "middle" });
  const ref = 3.2;
  const y = h => 36 + 30 * h;
  graph.append(
    svg("text", { x: 19, y: 22 }, "A · 3.2 m drop"), labelB,
    svg("path", { d: "M20 36H430", class: "guide" }),
    svg("path", { d: "M20 36L110 156H140 M178 36L418 156H434", class: "energy-track" }),
    svg("path", { d: "M20 " + y(ref) + "H430", class: "energy-reference" }),
    svg("path", { d: "M92 36V" + y(ref), class: "energy-height" }), guideB,
    svg("circle", { cx: 20 + 90 * ref / 4, cy: y(ref), r: 9, class: "energy-a" }), marker
  );

  const value = el("span");
  const drop = el("input", { type: "range", min: 0, max: 4, step: .2, value: reading?.drop ?? ref,
    "aria-label": "Vertical drop of B", oninput: () => draw() });
  const question = "Which block is faster at its marked point?";
  const choices = el("div", { class: "energy-choices", role: "group", "aria-label": question });
  const result = el("div", { role: "status", "aria-atomic": "true" });
  const working = el("div", { class: "energy-working" });
  const calculation = el("details", { open: reading?.open }, [
    el("summary", {}, "Calculate speed"),
    el("p", {}, "On a smooth ramp, the loss in gravitational potential energy equals the gain in kinetic energy."),
    el("strong", {}, "mgh = ½mv²"),
    el("p", {}, "Cancel the mass and take the square root. Use the vertical drop h in metres."),
    el("strong", {}, "v = √(2gh)"), working,
  ]);
  const again = el("button", { class: "btn small", type: "button", onclick: () => {
    revealed = false;
    calculation.open = false;
    draw();
    choices.firstChild.focus({ preventScroll: true });
  } }, "Predict again");
  let revealed = reading?.revealed ?? false;
  let guess;
  for (const [i, name] of ["A", "Same speed", "B"].entries()) {
    choices.append(el("button", { class: "btn", type: "button", onclick: () => {
      revealed = true;
      draw(i);
      again.focus({ preventScroll: true });
      again.scrollIntoView?.({ block: "nearest" });
    } }, name));
  }

  function draw(prediction) {
    guess = prediction;
    const h = Number(drop.value);
    const x = 178 + 240 * h / 4;
    guideB.setAttribute("d", `M${x} 36V${y(h)}`);
    marker.setAttribute("cx", x);
    marker.setAttribute("cy", y(h));
    value.textContent = h.toFixed(1) + " m";
    labelB.textContent = "B · " + value.textContent + " drop";
    drop.setAttribute("aria-valuetext", value.textContent);
    graph.setAttribute("aria-label", "A has dropped 3.2 m on a steep ramp. B has dropped " + value.textContent + " on a gentler ramp.");
    choices.hidden = revealed;
    calculation.hidden = again.hidden = !revealed;
    result.replaceChildren();
    if (!revealed) return;
    const answer = h < ref ? 0 : h === ref ? 1 : 2;
    const feedback = prediction === undefined ? "" : prediction === answer ? "Correct. " : "Check the drops. ";
    const speed = height => Math.sqrt(20 * height);
    const example = (name, height) => {
      const v = speed(height);
      const sign = v === +v.toFixed(2) ? "=" : "≈";
      return el("div", {}, [el("strong", {}, name),
        el("span", {}, `√(2 × 10 × ${height.toFixed(1)})`), el("span", {}, `${sign} ${v.toFixed(2)}\u00a0m/s`)]);
    };
    working.replaceChildren(example("A", ref), example("B", h));
    const row = (name, height) => el("tr", {}, [
      el("th", { scope: "row" }, name), el("td", {}, height.toFixed(1) + " m"),
      el("td", {}, (10 * height) + " J"), el("td", {}, speed(height).toFixed(2) + " m/s"),
    ]);
    result.append(
      el("strong", {}, feedback + ["A is faster.", "Both have the same speed.", "B is faster."][answer]),
      el("table", { "aria-label": "Energy and speed at the marked points" }, [
        el("thead", {}, el("tr", {}, ["Block", "Drop", "K.E.", "Speed"].map(t => el("th", { scope: "col" }, t)))),
        el("tbody", {}, [row("A", ref), row("B", h)]),
      ]),
      el("p", {}, h === ref ? "A accelerates more on the steeper ramp. The same vertical drop gives both blocks the same kinetic energy."
        : h === ref / 4 ? "B drops one quarter as far as A, so it reaches half the speed."
        : "Each metre of vertical drop adds 10 J of kinetic energy. The greater the drop, the higher the speed.")
    );
  }

  body.append(el("section", { class: "energy-lab" }, [
    el("h3", {}, question),
    el("p", {}, "Both 1 kg blocks start from rest on smooth ramps. Compare separate snapshots. Take g = 10 m/s²."),
    graph, el("label", {}, ["B’s drop", drop, value]),
    choices, result, el("div", { class: "prediction-tools" }, [calculation, again]),
  ]));
  draw(reading?.guess);
  return () => ({ drop: +drop.value, revealed, guess, open: calculation.open });
}
