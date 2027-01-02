import { el } from "./ui.js?v=202701022230";

// Perfectly inelastic collision, right positive, negligible external impulse.
function collision(mass) {
  const a = mass * 2, b = 3 * -2;
  const before = a + b, combined = mass + 3;
  const velocity = before / combined;
  return { a, b, before, after: combined * velocity, combined, velocity };
}

const signed = (value, digits = 0) =>
  (value < 0 ? "−" : value > 0 ? "+" : "") + Math.abs(value).toFixed(digits);

export function momentumLab(body, _topic, reading) {
  const trolleys = el("div"), wall = el("div");
  const modes = ["Trolleys", "Ball & wall"].map((name, i) => el("button", {
    class: "btn small", type: "button", onclick: () => select(i === 1),
  }, name));
  body.append(el("div", { class: "collision-modes", role: "group", "aria-label": "Collision" }, modes), trolleys, wall);
  const trolleyState = trolleyLab(trolleys, reading);
  let wallState;
  function select(ball) {
    trolleys.hidden = ball;
    wall.hidden = !ball;
    modes.forEach((button, i) => button.setAttribute("aria-pressed", String(i === Number(ball))));
    if (ball) wallState ??= reboundLab(wall, reading?.wall);
  }
  select(!!reading?.ball);
  return () => ({ ...trolleyState(), ball: !wall.hidden, wall: wallState?.() || reading?.wall });
}

// Same incoming momentum in both trials. Vary the duration, not the impulse.
function reboundLab(body, reading) {
  const mass = el("input", { type: "range", "aria-label": "Ball mass", min: .2, max: 1, step: .2, value: reading?.mass ?? .6, oninput: update });
  const massText = el("strong");
  const initial = el("p"), delta = el("div");
  const row = (name, a, b) => el("tr", {}, [el("th", { scope: "row" }, name), el("td", {}, a), el("td", {}, b)]);
  const incoming = row("Before", "", "");
  const outgoing = row("After", "0", "");
  const change = row("Change", "", "");
  const force = row("Avg force", "", "");
  const table = el("table", { class: "impact-table", "aria-label": "Ball momentum and average force" }, [
    el("thead", {}, el("tr", {}, ["kg·m/s", "Stops", "Rebounds"].map(name => el("th", { scope: "col" }, name)))),
    el("tbody", {}, [incoming, outgoing, change, force]),
  ]);
  const question = "Which gives a larger change in momentum?";
  const predict = el("div", { class: "momentum-predict", role: "group", "aria-label": question });
  const verdict = el("strong", { role: "status" });
  const duration = el("strong"), working = el("div", { class: "impact-working" });
  const slider = el("input", { type: "range", "aria-label": "Contact time in both collisions", min: 10, max: 50, step: 10, value: reading?.ms ?? 20, oninput: update });
  function update() {
    const kg = (+mass.value).toFixed(1);
    const before = +mass.value * 5, stop = -before, bounce = -2 * before;
    massText.textContent = kg + " kg";
    mass.setAttribute("aria-valuetext", kg + " kilograms");
    incoming.cells[1].textContent = incoming.cells[2].textContent = "→ " + signed(before);
    outgoing.cells[2].textContent = "← " + signed(stop);
    change.cells[1].textContent = signed(stop);
    change.cells[2].textContent = signed(bounce);
    initial.textContent = `Before: ${kg} × (+5) = ${signed(before)} kg·m/s`;
    delta.replaceChildren(
      el("div", {}, `Stops: 0 − (${signed(before)}) = ${signed(stop)}`),
      el("div", {}, `Rebounds: ${signed(stop)} − (${signed(before)}) = ${signed(bounce)}`),
      el("p", {}, `The minus sign means left. The magnitude doubles from ${before} to ${-bounce} kg·m/s.`),
    );
    const ms = +slider.value, seconds = (ms / 1000).toFixed(3);
    duration.textContent = ms + " ms";
    slider.setAttribute("aria-valuetext", ms + " milliseconds");
    working.replaceChildren();
    [stop, bounce].forEach((impulse, i) => {
      const cell = force.cells[i + 1], average = impulse * 1000 / ms;
      const exact = Number.isInteger(average);
      cell.textContent = signed(average, exact ? 0 : 1) + " N";
      // Same scale across both cases and all slider positions.
      cell.style.setProperty("--force", Math.abs(average) / 1000 * 100 + "%");
      working.append(el("div", {}, `${i ? "Rebounds" : "Stops"}: ${signed(impulse)} ÷ ${seconds} ${exact ? "=" : "≈"} ${cell.textContent}`));
    });
  }
  const steps = el("details", { open: reading?.open }, [
    el("summary", {}, "Calculate momentum and force"),
    el("strong", {}, "Momentum = mass × velocity"), initial,
    el("strong", {}, "Change = after − before"), delta,
    el("strong", {}, "Average force = Δp ÷ Δt"), working,
    el("p", {}, "Use seconds for contact time. Double the time and the average force halves."),
  ]);
  const again = el("button", { type: "button", class: "btn small", onclick: () => {
    draw();
    steps.open = false;
    predict.firstChild.focus();
  } }, "Predict again");
  const result = el("div", { class: "impact-result" }, [
    verdict,
    el("label", {}, ["Contact time", slider, duration]),
    el("div", { class: "prediction-tools" }, [steps, again]),
  ]);
  let guess;
  function draw(choice) {
    guess = choice;
    predict.hidden = guess !== undefined;
    change.hidden = force.hidden = result.hidden = guess === undefined;
    verdict.textContent = predict.hidden ? (guess === 2 ? "Correct. " : "") +
      "Rebounding doubles the change. The wall stops the ball and pushes it back." : "";
  }
  ["Stops", "Same", "Rebounds"].forEach((label, i) => predict.append(el("button", {
    type: "button", class: "btn", onclick: () => {
      draw(i);
      slider.focus();
    },
  }, label)));
  body.append(el("div", { class: "momentum-lab rebound" }, [
    el("h3", {}, question),
    el("p", {}, "The ball stops or rebounds at its original speed of 5 m/s. Right is positive."),
    el("label", {}, ["Ball mass", mass, massText]),
    table, predict, result,
  ]));
  update();
  draw(reading?.guess);
  return () => ({ guess, mass: +mass.value, ms: +slider.value, open: steps.open });
}

function trolleyLab(body, reading) {
  const mass = el("input", { type: "range", min: 1, max: 5, step: 1, value: reading?.mass ?? 2,
    class: "momentum-mass", "aria-label": "Mass of trolley A", oninput: () => draw() });
  const massText = el("span");
  const trolley = (name, speed) => el("div", {}, [
    el("span", {}, speed), el("strong", {}, name),
  ]);
  const track = el("div", { class: "momentum-track" }, [
    trolley(massText, "+2 m/s →"), trolley("B · 3 kg", "← −2 m/s"),
  ]);
  const chart = el("div", { class: "momentum-chart" });
  const predict = el("div", { class: "momentum-predict", role: "group", "aria-label": "Predict the direction after impact" });
  const result = el("div", { class: "momentum-result", role: "status", "aria-atomic": "true" });
  const steps = el("div", { class: "momentum-steps" });
  const calculation = el("details", { open: reading?.open }, [
    el("summary", {}, "Calculate velocity"), steps,
  ]);
  let shown = reading?.shown ?? false;
  let guess;
  const again = el("button", { class: "btn small", type: "button", onclick: () => {
    shown = false;
    calculation.open = false;
    draw();
    predict.firstChild.focus({ preventScroll: true });
  } }, "Predict again");
  for (const [direction, text] of [[-1, "← Left"], [0, "At rest"], [1, "Right →"]]) {
    predict.append(el("button", { class: "btn", type: "button", onclick: () => {
      shown = true;
      draw(direction);
      again.focus({ preventScroll: true });
      again.scrollIntoView?.({ block: "nearest" });
    } }, text));
  }

  // All four rows share the same zero and scale. The longest arrow is +10 kg·m/s.
  function row(label, value) {
    const bar = el("span", { "aria-hidden": true });
    if (value != null) {
      bar.className = value < 0 ? "to-left" : value > 0 ? "to-right" : "at-rest";
      bar.style.width = Math.abs(value) * 5 + "%";
    }
    return el("div", {}, [el("span", {}, label), el("div", {}, bar),
      el("strong", {}, value == null ? "?" : signed(value))]);
  }

  function draw(prediction) {
    guess = prediction;
    const m = +mass.value;
    const { a, b, before, after, combined, velocity } = collision(m);
    massText.textContent = `A · ${m} kg`;
    mass.setAttribute("aria-valuetext", `${m} kg`);
    chart.replaceChildren(row("A", a), row("B", b),
      row("Before", shown ? before : null), row("After", shown ? after : null));
    predict.hidden = shown;
    calculation.hidden = again.hidden = !shown;
    if (!shown) {
      result.replaceChildren();
      steps.replaceChildren();
      return;
    }
    const direction = Math.sign(velocity);
    const feedback = prediction === undefined ? "" : prediction === direction ? "As predicted. " : "Look at the signs. ";
    const outcome = direction === 0 ? "The trolleys stop." : `They move ${direction < 0 ? "left" : "right"}.`;
    const relation = +velocity.toFixed(2) === velocity ? "=" : "≈";
    const speed = direction ? signed(velocity, 2) : "0";
    const final = `${signed(before)} ÷ ${combined} ${relation} ${speed} m/s`;
    result.replaceChildren(el("strong", {}, feedback + outcome), " ",
      direction ? "v = " + final : "Equal and opposite momenta cancel.");
    const line = (label, expression, value) => el("div", {}, [
      el("strong", {}, label), el("span", {}, expression), el("span", {}, "= " + signed(value) + " kg·m/s"),
    ]);
    steps.replaceChildren(
      el("p", {}, "Momentum = mass × velocity. B moves left, so its velocity is negative."),
      line("A", m + " × (+2)", a), line("B", "3 × (−2)", b),
      line("Total", signed(a) + " + (" + signed(b) + ")", before),
      el("p", {}, "No external horizontal force acts, so total momentum stays the same."),
      el("p", {}, `The trolleys stick together. Divide by their combined mass of ${m} + 3 = ${combined} kg.`),
      el("strong", {}, "v = " + final),
    );
  }

  body.append(el("div", { class: "momentum-lab" }, [
    el("h3", {}, "Which way will they move together?"),
    el("p", {}, "The trolleys stick together on a frictionless track. Right is positive."),
    track, el("label", {}, ["Mass of A", mass]),
    el("div", { class: "momentum-heading" }, ["Momentum", el("span", {}, "kg·m/s")]),
    chart, predict, result, el("div", { class: "prediction-tools" }, [calculation, again]),
  ]));
  draw(reading?.guess);
  return () => ({ mass: +mass.value, shown, guess, open: calculation.open });
}
