import { el, svg } from "./ui.js?v=202612302233";

const capacity = 4.2; // kJ/(kg·°C) for water

function sample(mass) {
  const vessel = svg("svg", { viewBox: "0 0 160 162", "aria-hidden": "true" });
  const surface = 150 - mass * 90;
  const column = svg("path", { class: "thermal-column" });
  vessel.append(
    svg("path", { class: "thermal-water", d: `M26 ${surface}h108V144q0 6-6 6H32q-6 0-6-6Z` }),
    svg("path", { class: "thermal-surface", d: `M26 ${surface}h108` }),
    svg("path", { class: "thermal-glass", d: "M16 42l10 10v92q0 6 6 6h96q6 0 6-6V42h5 M26 60h17M26 75h9M26 90h9M26 105h17M26 120h9M26 135h9" }),
    svg("rect", { x: 71, y: 5, width: 18, height: 132, rx: 9, class: "thermal-stem" }),
    svg("circle", { cx: 80, cy: 134, r: 13, class: "thermal-stem" }),
    svg("circle", { cx: 80, cy: 134, r: 9, class: "thermal-bulb" }), column
  );
  // Same scale on each thermometer, one tick per 10 °C above 20 °C.
  const y = rise => 116 - rise * 1.7;
  for (let rise = 0; rise <= 60; rise += 10) {
    vessel.append(svg("path", { class: "thermal-glass", d: `M94 ${y(rise)}h${rise % 20 ? 5 : 10}` }));
  }

  const temperature = el("strong", { class: "thermal-temperature" });
  const change = el("span", { class: "thermal-rise" });
  const working = el("div");
  return {
    view: el("div", { class: "thermal-sample" }, [
      el("b", {}, mass + " kg"), vessel, temperature, change
    ]),
    working,
    heat(value, sameRise) {
      const rise = sameRise ? value : value / (mass * capacity);
      const kJ = sameRise ? mass * capacity * value : value;
      column.setAttribute("d", `M80 134V${y(rise)}`);
      temperature.textContent = (20 + rise) + " °C";
      change.textContent = sameRise ? kJ + " kJ" : "Rise " + rise + " °C";
      working.textContent = sameRise
        ? `${mass} kg: ${mass} × ${capacity} × ${rise} = ${kJ} kJ`
        : `${mass} kg: ${kJ} ÷ (${mass} × ${capacity}) = ${rise} °C`;
    }
  };
}

export function thermalLab(body, _topic, reading) {
  const samples = [sample(0.5), sample(1)];
  const question = el("h3"), label = el("span"), amount = el("strong");
  const hint = el("div", { class: "lab-conclusion" });
  const title = el("summary"), formula = el("strong"), difference = el("div");
  const slider = el("input", { type: "range", min: 0, oninput: update });
  const modes = ["Same heat", "Same rise"].map((name, i) => el("button", {
    class: "btn small", type: "button", onclick: () => select(i === 1),
  }, name));
  let sameRise;
  function select(rise) {
    if (rise === sameRise) return;
    // Keep the 0.5 kg sample fixed. Each 21 kJ step raises it by 10 °C.
    const steps = sameRise === undefined ? reading?.steps ?? 0 : +slider.value / +slider.step;
    sameRise = rise;
    modes.forEach((button, i) => button.setAttribute("aria-pressed", String(i === Number(rise))));
    question.textContent = rise ? "Which needs more heat?" : "Which warms up more?";
    label.textContent = rise ? "Rise for each" : "Heat added to each";
    slider.setAttribute("aria-label", rise ? "Temperature rise for each sample" : "Heat added to each sample");
    slider.step = rise ? 10 : 21;
    slider.max = 6 * slider.step;
    slider.value = steps * slider.step;
    title.textContent = rise ? "Calculate the heat" : "Calculate the rise";
    formula.textContent = rise ? "Q = mcΔT" : "ΔT = Q ÷ (mc)";
    update();
  }
  function update() {
    const value = +slider.value;
    amount.textContent = value + (sameRise ? " °C" : " kJ");
    slider.setAttribute("aria-valuetext", value + (sameRise ? " degrees Celsius each" : " kilojoules each"));
    for (const sample of samples) sample.heat(value, sameRise);
    difference.hidden = !sameRise;
    if (sameRise) difference.textContent = `ΔT = ${20 + value} − 20 = ${value} °C`;
    hint.textContent = !value
      ? sameRise ? "Move the slider to warm both by the same amount." : "Move the slider to add the same heat to each."
      : sameRise ? "For the same rise, twice the mass needs twice the heat."
        : "With the same heat, half the mass gives twice the rise.";
  }
  select(!!reading?.sameRise);
  const working = el("details", { open: reading?.open }, [
    title, formula,
    el("p", {}, "Q is the heat added, m is the mass and ΔT is the temperature rise. For water, c = 4.2 kJ/(kg·°C)."),
    difference, ...samples.map(s => s.working),
  ]);
  body.append(el("div", { class: "thermal-lab" }, [
    el("div", { class: "heat-modes", role: "group", "aria-label": "Keep the same" }, modes),
    question, el("p", {}, "Both start at 20 °C. No heat is lost."),
    el("div", { class: "thermal-pair", "aria-live": "polite", "aria-atomic": "true" }, samples.map(s => s.view)),
    el("label", {}, [el("span", {}, [label, amount]), slider]),
    hint, working,
  ]));
  return () => ({ steps: +slider.value / +slider.step, sameRise, open: working.open });
}
