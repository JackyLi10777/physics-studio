import { el, svg } from "./ui.js?v=202612302233";

const rad = Math.PI / 180;
const point = (angle, length) => [length * Math.cos(angle * rad), length * Math.sin(angle * rad)];

function ray(x, y, angle, length) {
  const group = svg("g", { transform: `translate(${x} ${y}) rotate(${angle})`, class: "scope-ray" });
  group.append(svg("path", { d: `M0 0 H${length}`, "stroke-width": 3 }),
    svg("path", { d: `M${length / 2 + 7} 0 l-14 -7 v14 Z` }));
  return group;
}

// Angles run clockwise from the horizontal in SVG coordinates.
// The normal bisects the two arms of the ray on the reflecting side.
function mirror(y, tilt, upper) {
  const group = svg("g", { transform: `translate(168 ${y})` });
  const normal = tilt + (upper ? 90 : -90);
  group.append(
    svg("path", { d: "M-55 0 H55", stroke: "var(--fg)", "stroke-width": 5,
      transform: `rotate(${tilt})` }),
    svg("path", { d: `M0 0 L${point(normal, 81)}`, stroke: "var(--muted)",
      "stroke-width": 2, "stroke-dasharray": "5 4" }),
  );
  for (const side of [-1, 1]) {
    const [x, y] = point(normal + side * tilt / 2, 48);
    group.append(
      svg("path", { d: `M${point(normal, 29)} A29 29 0 0 ${side > 0 ? 1 : 0} ${point(normal + side * tilt, 29)}`,
        stroke: "var(--measure)", "stroke-width": 2, fill: "none" }),
      svg("text", { x, y: y + 5, class: "scope-angle" }, side === (upper ? 1 : -1) ? "i" : "r"),
    );
  }
  return group;
}

export function periscopeLab(body, _topic, reading) {
  const graph = svg("svg", { viewBox: "0 0 360 298", role: "img" });
  const lower = svg("g", {});
  graph.append(
    svg("text", { x: 49, y: 35 }, "Light"),
    svg("text", { x: 66, y: 118 }, "Normal"),
    svg("text", { x: 277, y: 54 }, "Mirror 1 · 45°"),
    svg("text", { x: 61, y: 214 }, "Mirror 2"),
    svg("text", { x: 323, y: 180 }, "Eye"),
    svg("path", { d: "M302 208 Q323 184 344 208 Q323 232 302 208 Z",
      fill: "var(--card)", stroke: "var(--fg)", "stroke-width": 2 }),
    svg("circle", { cx: 323, cy: 208, r: 8, fill: "var(--fg)" }),
    svg("circle", { cx: 325, cy: 205, r: 2, fill: "var(--card)" }),
    ray(16, 48, 0, 152), ray(168, 48, 90, 160), mirror(48, 45, true), lower,
  );
  const controls = el("div", { class: "scope-tilt", role: "group", "aria-label": "Mirror 2 tilt from horizontal" });
  const result = el("div", { role: "status", "aria-atomic": "true" });
  const reason = el("p");
  const tilts = [30, 45, 60];
  for (const tilt of tilts) {
    controls.append(el("button", { type: "button", class: "btn", onclick: () => draw(tilt) }, tilt + "°"));
  }
  body.append(el("div", { class: "periscope-lab" }, [
    el("h3", {}, "Aim the ray at the eye"), graph,
    result, controls, reason,
    el("p", { class: "muted" }, "Measure incidence (i) and reflection (r) from the dashed normal. It meets the mirror at 90°."),
  ]));
  let angle;
  function draw(tilt) {
    angle = tilt;
    tilts.forEach((value, index) => controls.children[index].setAttribute("aria-pressed", String(value === tilt)));
    // Reflect the downward ray (90°) across the lower mirror.
    const exit = 2 * tilt - 90;
    lower.replaceChildren(ray(168, 208, exit, exit === 0 ? 147 : 134 / Math.cos(exit * rad)), mirror(208, tilt, false));
    const outcome = exit === 0 ? "Into the eye" : `${Math.abs(exit)}° ${exit < 0 ? "up" : "down"} · misses`;
    reason.textContent = exit === 0 ? "Parallel mirrors restore the original direction."
      : "Tilt mirror 2 from the horizontal. Mirror 1 stays at 45°.";
    graph.setAttribute("aria-label", `Light travels right, then down to mirror 2 tilted at ${tilt}°. ${outcome}. ${reason.textContent}`);
    result.replaceChildren(el("strong", {}, outcome), el("span", {}, `i = r = ${tilt}°`));
  }
  draw(reading?.angle ?? 30);
  return () => ({ angle });
}
