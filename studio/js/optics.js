import { el, svg } from "./ui.js?v=202701022230";

const rad = Math.PI / 180;
const glass = 1.5;
const critical = Math.asin(1 / glass) / rad;
const degrees = angle => Number(angle.toFixed(2)) + "°";

// The critical preset uses the exact limit, not its rounded display value.
function trace(angle, fromGlass) {
  if (fromGlass && angle === critical) return { kind: "critical", out: 90, sine: 1 };
  const sine = (fromGlass ? glass : 1 / glass) * Math.sin(angle * rad);
  if (sine > 1) return { kind: "reflection", out: angle, sine };
  return { kind: "refraction", out: Math.asin(sine) / rad, sine };
}

// Work from the same unrounded angles as the diagram. Above the critical
// angle there is no real refracted angle to feed to the inverse sine.
function calculation(angle, fromGlass, { kind, out, sine }) {
  const n1 = fromGlass ? glass : 1, n2 = fromGlass ? 1 : glass;
  const law = el("strong", {}, "Snell’s law: n₁ sin i = n₂ sin r");
  const step = text => el("div", {}, text);
  if (kind === "critical") return [law,
    step("At i = c, r = 90° so sin r = 1."),
    step(`sin c = 1.00 ÷ ${glass.toFixed(2)}`),
    step(`c = sin⁻¹(1 ÷ ${glass}) ≈ ${degrees(critical)}`)];
  const ratio = sine.toFixed(6);
  const expression = `(${n1.toFixed(2)} ÷ ${n2.toFixed(2)}) × sin ${degrees(angle)}`;
  if (kind === "reflection") return [law,
    step(`sin r = ${expression}`),
    step(`This would require sin r ≈ ${sine.toFixed(4)}.`),
    step("This exceeds 1, so no ray refracts."),
    step(`Angle of reflection = i = ${degrees(out)}.`)];
  return [law, step(`sin r = ${expression}`),
    step(angle ? `r ≈ sin⁻¹(${ratio}) ≈ ${degrees(out)}` : "r = 0°")];
}

// Origin at the interface. The incident ray starts on the left. The outgoing
// ray is on the right, in the initial medium only for total reflection.
function ray(angle, side, incoming) {
  const sign = incoming ? -1 : 1;
  const x = sign * Math.sin(angle * rad), y = side * Math.cos(angle * rad);
  const length = 101 + 64 * x * x;
  const group = svg("g", { class: incoming ? "optics-in" : "optics-out" });
  const arrow = Math.atan2(sign * y, sign * x) / rad;
  group.append(
    svg("line", { x2: x * length, y2: y * length, "stroke-width": 3 }),
    svg("path", { d: "M8 0 L-7 6 L-7 -6 Z", stroke: "none",
      transform: `translate(${x * length * .68} ${y * length * .68}) rotate(${arrow})` }),
    svg("text", { x: sign * 222, y: side * 65 + 6, "text-anchor": incoming ? "start" : "end" }, degrees(angle)),
  );
  if (angle) group.append(svg("path", {
    d: `M0 ${side * 40} A40 40 0 0 ${sign === side ? 0 : 1} ${40 * x} ${40 * y}`,
    "stroke-width": 2, fill: "none",
  }));
  return group;
}

export function opticsLab(body, topic, reading) {
  let fromGlass = reading?.fromGlass ?? (topic === "Total Internal Reflection of Light");
  let angle = reading?.angle ?? (fromGlass ? 40 : 45);
  let shown = reading?.shown ?? false;
  const graph = svg("svg", { viewBox: "-240 -130 480 260", role: "img" });
  const rays = svg("g", {});
  graph.append(
    svg("rect", { x: -240, y: 0, width: 480, height: 130, fill: "var(--accent-soft)" }),
    svg("line", { x1: -240, x2: 240, class: "axis" }),
    svg("line", { y1: -103, y2: 130, class: "axis", "stroke-dasharray": "5 5" }),
    svg("text", { x: -222, y: -98 }, "Air · 1.00"),
    svg("text", { x: -222, y: 111 }, "Glass · 1.50"),
    svg("text", { x: 0, y: -109, "text-anchor": "middle" }, "Normal"),
    rays, svg("circle", { r: 4, fill: "var(--fg)" }),
  );
  const direction = el("div", { class: "optics-direction", role: "group", "aria-label": "Light travels from" });
  for (const reverse of [false, true]) {
    direction.append(el("button", { type: "button", class: "btn", onclick: () => {
      fromGlass = reverse;
      draw();
    } }, reverse ? "Glass → air" : "Air → glass"));
  }
  const slider = el("input", { class: "optics-angle", type: "range", min: 0, max: 89, step: "any",
    "aria-label": "Angle of incidence", oninput: () => { angle = Math.round(+slider.value); draw(); } });
  const value = el("span");
  // A native step="any" key press can skip 42° from the exact critical preset.
  slider.addEventListener("keydown", event => {
    if (angle !== critical || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault();
    angle = ["ArrowRight", "ArrowUp"].includes(event.key) ? Math.ceil(critical) : Math.floor(critical);
    draw();
  });
  const angles = [Math.floor(critical), critical, Math.ceil(critical)];
  const presets = el("div", { class: "optics-presets", role: "group", "aria-label": "Compare angles of incidence" },
    angles.map(a => el("button", { type: "button", class: a === critical ? "btn optics-critical" : "btn",
      "aria-label": a === critical ? "Set critical angle" : `Set incidence to ${degrees(a)}`,
      onclick: () => { angle = a; draw(); } }, a === critical ? "Critical" : degrees(a))));
  const toggle = el("button", { type: "button", class: "btn primary optics-path",
    onclick: () => { shown = !shown; draw(); } });
  const result = el("div", { class: "optics-result", role: "status", "aria-atomic": "true" });
  const steps = el("div");
  const working = el("details", { class: "optics-working" }, [el("summary", {}, "Calculate the angle"), steps]);
  body.append(el("div", { class: "optics-lab" }, [
    direction, graph,
    el("label", { class: "optics-control" }, ["Incidence", slider, value]),
    el("div", { class: "optics-actions" }, [toggle, presets]), result, working,
  ]));

  function draw() {
    const side = fromGlass ? 1 : -1;
    const incident = `Light in ${fromGlass ? "glass" : "air"} meets the surface at ${degrees(angle)} to the normal.`;
    direction.firstChild.setAttribute("aria-pressed", String(!fromGlass));
    direction.lastChild.setAttribute("aria-pressed", String(fromGlass));
    slider.value = angle;
    slider.setAttribute("aria-valuetext", degrees(angle) + (angle === critical ? " (approximate)" : ""));
    value.textContent = degrees(angle);
    presets.hidden = !fromGlass;
    angles.forEach((a, i) => presets.children[i].setAttribute("aria-pressed", String(a === angle)));
    working.hidden = !shown;
    toggle.textContent = shown ? "Hide path" : "Show path";
    rays.replaceChildren(ray(angle, side, true));
    if (!shown) {
      working.open = false;
      steps.replaceChildren();
      graph.setAttribute("aria-label", incident);
      result.textContent = "Predict where the ray will go. Measure angles from the dashed normal.";
      return;
    }
    const path = trace(angle, fromGlass);
    const { kind, out } = path;
    rays.append(ray(out, kind === "reflection" ? side : -side, false));
    steps.replaceChildren(...calculation(angle, fromGlass, path));
    const text = kind === "reflection" ? [`Total internal reflection · ${degrees(out)}`, "Above the critical angle, the ray stays in the glass."]
      : kind === "critical" ? [`Critical angle ≈ ${degrees(critical)}`, "The ray runs along the surface, 90° to the normal."]
      : !angle ? ["Refraction · 0°", "At normal incidence the light changes speed without bending."]
      : [`Refraction · ${degrees(out)}`, `The ray bends ${fromGlass ? "away from" : "towards"} the normal. Partial reflection is omitted.`];
    result.replaceChildren(el("strong", {}, text[0]), " ", text[1]);
    graph.setAttribute("aria-label", incident + " " + result.textContent);
  }
  draw();
  if (reading?.open) working.open = true;
  return () => ({ angle, fromGlass, shown, open: working.open });
}
