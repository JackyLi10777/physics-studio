import { el } from "./ui.js?v=202701022230";

// Both strips represent the same 25.6 mm near the centre of a distant screen.
// In the small-angle approximation Δy = λL/d. With λ in nm and d in mm,
// divide by 1000 to obtain Δy in mm. Narrow coherent slits, no envelope.
const distance = 2;
function setup(wavelength, separation) {
  const spacing = wavelength * distance / (1000 * separation);
  return { wavelength, separation, spacing };
}

function strip({ wavelength, separation, spacing }) {
  const colour = wavelength === 640 ? "Red" : "Blue";
  const label = `${colour} ${wavelength} nm · Slits ${separation.toFixed(2)} mm apart`;
  const span = 100 * spacing / 25.6;
  return el("div", { class: "fringes-strip" }, [
    el("div", { class: "fringes-label" }, label),
    el("div", { class: "fringes-screen " + colour.toLowerCase(), style: "--gap:" + span + "%", "aria-hidden": "true" }),
    el("div", { class: "fringes-gap" }, ["Fringe spacing ", el("strong", {}, spacing.toFixed(1) + " mm")]),
  ]);
}

function working(label, { wavelength, separation, spacing }) {
  return el("div", { class: "fringes-working" }, [
    el("strong", {}, label),
    el("div", {}, `${wavelength} × 10⁻⁹ × ${distance} ÷ (${separation.toFixed(2)} × 10⁻³)`),
    el("div", {}, [`= ${(spacing / 1000).toFixed(4)} m = `, el("strong", {}, spacing.toFixed(1) + " mm")]),
  ]);
}

export function fringeLab(body, _topic, reading) {
  const original = setup(640, .4);
  const after = el("div", { class: "fringes-compare", role: "status" });
  let selection;
  function choose(narrower) {
    selection = narrower;
    const open = after.querySelector("details")?.open ?? reading?.open;
    slit.setAttribute("aria-pressed", String(narrower));
    light.setAttribute("aria-pressed", String(!narrower));
    const next = narrower ? setup(original.wavelength, .2) : setup(480, original.separation);
    const ratio = next.spacing / original.spacing;
    const comparison = `${next.spacing.toFixed(1)} ÷ ${original.spacing.toFixed(1)} = ${+ratio.toFixed(2)}`;
    after.replaceChildren(strip(next),
      el("p", {}, narrower
        ? "Halving the slit separation doubles the fringe spacing."
        : "Blue light has a shorter wavelength. The fringes are 25% closer together."),
      el("details", { open }, [
        el("summary", {}, "How to calculate the spacing"),
        el("p", {}, "Near the centre, spacing ≈ wavelength × screen distance ÷ slit separation. Start in metres."),
        el("div", { class: "fringes-steps" }, [
          working("Original", original),
          working(narrower ? "Closer slits" : "Blue light", next),
        ]),
        el("p", {}, [comparison, el("br"), narrower ? "Twice the original spacing." : "100% − 75% = 25% less."]),
      ]));
  }
  const choice = (label, narrower) => el("button", { type: "button", class: "btn", "aria-pressed": "false",
    onclick: () => choose(narrower) }, label);
  const slit = choice("Halve the slit separation", true);
  const light = choice("Switch to blue light", false);
  body.append(el("div", { class: "fringes" }, [
    el("h3", {}, "What brings the bright fringes closer?"),
    el("p", {}, `The screen stays ${distance} m from the slits. Compare the gap from the central bright fringe to the next one.`),
    strip(original),
    el("div", { class: "fringes-choices", role: "group", "aria-label": "Change one thing from the original setup" }, [slit, light]),
    after,
  ]));
  if (reading?.selection !== undefined) choose(reading.selection);
  return () => ({ selection, open: after.querySelector("details")?.open });
}
