import { el } from "./ui.js?v=202701022230";

// The lab owns these example values. A question may give a different height,
// a different value of g, or no numbers at all.
export const gravity = 9.81;
export const pair = { height: 5, a: 4, b: 8 };
export const fallTime = height => Math.sqrt(2 * height / gravity);

export function labWorking({ height, a, b, fraction = 1, saved }, seek) {
  const equation = text => el("div", { class: "flight-equation" }, text);
  const given = el("p"), landing = equation(), when = el("strong");
  const fall = equation(), remaining = equation();
  const distances = [equation(), equation()];
  const halfway = el("p", { hidden: true }, "Half the time means a quarter of the fall. The time is squared, so (½)² = ¼.");
  const ratios = !a && el("li", { hidden: true });
  let atHalfTime;
  const compare = seek && el("button", { type: "button", class: "linkbtn", onclick: () => {
    seek(atHalfTime ? 1 : .5);
    when.parentElement.scrollIntoView?.({ block: "nearest" });
  } });
  const steps = el("ol", {}, [
    el("li", {}, [
      el("strong", {}, "Look at the vertical motion."),
      el("p", {}, "Both start with zero vertical speed. Without air resistance, gravity pulls both down with acceleration g."),
    ]),
    el("li", {}, [
      el("strong", {}, "Find the time to land."),
      equation("h = ½gt²   →   t = √(2h/g)"),
      el("p", {}, "The horizontal speed doesn’t appear. Equal heights give equal times."),
      given, landing,
    ]),
    el("li", {}, [
      when, fall, remaining,
      el("p", {}, "Horizontal distance = speed × time."),
      ...distances, halfway, compare,
    ]), ratios,
  ]);
  const panel = el("details", { class: "flight-working" }, [
    el("summary", {}, "Show calculation"), steps,
  ]);

  let lastHeight;
  // Use the same unrounded time as the plot. Only the readouts change during playback.
  function update(fraction, h, speedB, reference) {
    if (ratios) {
      ratios.hidden = fraction !== 1 || !reference || (reference.height === h && reference.speed === speedB);
      if (!ratios.hidden) {
        const timeRatio = Math.sqrt(h / reference.height);
        const rangeRatio = speedB / reference.speed * timeRatio;
        const rounded = Number(rangeRatio.toFixed(3));
        ratios.replaceChildren(
          el("strong", {}, "Compare at landing · Now ÷ Saved"),
          equation(`Time ratio = √(${h} / ${reference.height}) = ${timeRatio}`),
          equation(`Range ratio = (${speedB} / ${reference.speed}) × ${timeRatio} ${rounded === rangeRatio ? "=" : "≈"} ${rounded}`),
        );
      }
    }
    const duration = fallTime(h), t = fraction * duration;
    if (h !== lastHeight) {
      lastHeight = h;
      given.textContent = "In the lab, h = " + h + " m and g = " + gravity + " m/s².";
      landing.textContent = "t = √(" + (2 * h) + "/" + gravity + ") s ≈ " + duration.toFixed(4) + " s";
    }
    const time = t.toFixed(4);
    when.textContent = fraction === 1 ? "Horizontal distance at landing" : "Fall after " + time + " s";
    if (atHalfTime !== (fraction === .5)) {
      atHalfTime = fraction === .5;
      halfway.hidden = !atHalfTime;
      if (compare) compare.textContent = atHalfTime ? "Compare at landing" : "Compare at half time";
    }
    fall.hidden = remaining.hidden = fraction === 1;
    if (fraction < 1) {
      const down = gravity * t * t / 2;
      fall.textContent = "½ × " + gravity + " × " + time + "² ≈ " + down.toFixed(2) + " m";
      remaining.textContent = "Height left = " + h + " − fall ≈ " + (h - down).toFixed(2) + " m";
    }
    const distance = (label, speed) => label + "   " + speed + " × " + time + " ≈ " + (speed * t).toFixed(2) + " m";
    distances[0].textContent = distance(a ? "A" : "Drop", a);
    distances[1].textContent = distance(a ? "B" : "Launch", speedB);
  }
  update(fraction, height, b, saved);
  return { panel, update };
}
