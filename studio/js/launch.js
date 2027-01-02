import { loadFlightMath } from "./optional.js?v=202701022230";
import { el, svg } from "./ui.js?v=202701022230";

const { fallTime, gravity: g, labWorking, pair } = await loadFlightMath();
const action = (label, cls, onclick) => el("button", { type: "button", class: cls, onclick }, label);

export function launchLab(body, _topic, reading) {
  const initial = reading?.a === 0 ? 1 : 0;
  const modes = [pairLab, dropLab];
  const panels = modes.map(() => el("div", { hidden: true }));
  const cleanups = [];
  function select(index) {
    panels.forEach((panel, i) => {
      if (!panel.hidden && i !== index) cleanups[i]();
      panel.hidden = i !== index;
      buttons[i].setAttribute("aria-pressed", String(index === i));
    });
    cleanups[index] ??= modes[index](panels[index], index === initial ? reading : reading?.other);
  }
  const buttons = ["Two speeds", "Drop vs launch"].map((name, i) => action(name, "btn small", () => select(i)));
  body.append(el("div", { class: "flight-modes", role: "group", "aria-label": "Compare flights" }, buttons), ...panels);
  select(initial);
  body.addEventListener("pause-experiment", () => {
    const active = panels.findIndex(panel => !panel.hidden);
    cleanups[active]?.();
  });
  // Switching modes already pauses the other flight. Keep the exact time,
  // not the rounded position shown on the slider.
  return () => {
    const index = panels.findIndex(panel => !panel.hidden);
    const other = cleanups[1 - index]?.() ?? reading?.other;
    return { ...cleanups[index](), other };
  };
}

// Both views use a fraction of the full flight. Changing a setting freezes
// the experiment at the same stage, even when the duration changes.
function flightClock(panel, duration, draw, paired = false, fraction = paired ? 1 : 0) {
  let frame = null;
  const timeline = el("input", { class: "flight-clock", type: "range", min: 0, max: 1000,
    "aria-label": paired ? "Time since launch" : "Inspect flight" });
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const play = action("", paired ? "btn flight-run" : "btn primary launch", () => {
    if (frame !== null) { pause(); return; }
    if (reduced?.matches) { seek(fraction === 1 ? .5 : 1); return; }
    const length = duration() * 1000;
    const start = window.performance.now() - (fraction === 1 ? 0 : fraction * length);
    function tick(now) {
      if (!panel.isConnected) return;
      const next = Math.max(0, (now - start) / length);
      if (next >= 1) { frame = null; seek(1); return; }
      render(next);
      frame = window.requestAnimationFrame(tick);
    }
    play.textContent = "Pause";
    frame = window.requestAnimationFrame(tick);
  });
  function render(value) {
    fraction = value;
    timeline.value = Math.round(value * 1000);
    timeline.style.setProperty("--progress", value * 100 + "%");
    draw(value, frame !== null);
  }
  function seek(value) {
    if (frame !== null) window.cancelAnimationFrame(frame);
    frame = null;
    play.textContent = value === 0 ? "Launch" : reduced?.matches
      ? (value === 1 ? "Halfway" : "Land") : (value === 1 ? "Replay" : "Resume");
    render(value);
  }
  function pause() {
    if (frame !== null) seek(fraction);
  }
  timeline.addEventListener("input", () => seek(+timeline.value / 1000));
  return { play, timeline, seek, pause, get fraction() { return fraction; } };
}

function pairLab(panel, reading) {
  panel.className = "flight-pair";
  const { height, a, b } = pair, duration = fallTime(height);
  const origin = 48, top = 20, scale = 28, radius = 13;
  const graph = svg("svg", { viewBox: "0 0 360 184", role: "img" });
  graph.append(svg("path", { d: "M0 20 H42 Q48 20 48 26 V173 H0", class: "ledge" }),
    svg("path", { d: "M6 173 H356", class: "ground" }));
  const speed = el("input", { type: "range", min: 2, max: 10, value: reading?.b ?? b, "aria-label": "Ball B speed" });
  const speedText = el("span");
  const table = el("table", { "aria-label": "Horizontal speed, distance and flight time" });
  const rows = el("tbody");
  table.append(el("thead", {}, el("tr", {}, ["Ball", "Speed", "Distance", "Time"].map(
    label => el("th", { scope: "col" }, label)))), rows);
  const balls = ["A", "B"].map(letter => {
    const path = svg("path", { class: "flight-path flight-" + letter });
    graph.append(path);
    const marker = svg("g", { class: "flight-" + letter });
    marker.append(svg("circle", { r: radius }), svg("text", { y: 5, "text-anchor": "middle" }, letter));
    const velocity = el("td"), distance = el("td"), time = el("td");
    rows.append(el("tr", {}, [
      el("th", { scope: "row" }, el("span", { class: "flight-" + letter }, letter)), velocity, distance, time,
    ]));
    return { path, marker, velocity, distance, time };
  });
  const overlap = svg("g", {});
  overlap.append(svg("rect", { x: -21, y: -radius, width: 42, height: radius * 2, rx: radius }),
    svg("text", { y: 5, "text-anchor": "middle" }, "A+B"));
  const level = svg("line", { class: "flight-level", x1: origin });
  graph.append(level, ...balls.map(ball => ball.marker), overlap);

  const altitude = el("strong");
  const clock = flightClock(panel, () => duration, draw, true, reading?.fraction);
  const working = labWorking(pair, clock.seek);
  const summary = el("span", { class: "flight-summary", role: "status" });
  function draw(fraction, moving) {
    const t = fraction * duration;
    // Horizontal velocity never enters the vertical equation. A quadratic
    // Bézier with a horizontal tangent at launch traces the exact parabola.
    const y = top + scale * g * t * t / 2;
    const positions = [a, +speed.value].map(v => origin + scale * v * t);
    const gap = Math.abs(positions[0] - positions[1]);
    const together = gap === 0;
    const aboveGround = Math.max(0, height - g * t * t / 2).toFixed(2) + " m";
    altitude.textContent = "Height " + aboveGround;
    level.setAttribute("x2", Math.max(...positions));
    level.setAttribute("y1", y);
    level.setAttribute("y2", y);
    overlap.setAttribute("visibility", together ? "visible" : "hidden");
    overlap.setAttribute("transform", "translate(" + (positions[0] + positions[1]) / 2 + " " + y + ")");
    balls.forEach(({ path, marker, distance, time }, i) => {
      const x = positions[i];
      path.setAttribute("d", "M48 20 Q" + (origin + x) / 2 + " 20 " + x + " " + y);
      marker.setAttribute("visibility", together ? "hidden" : "visible");
      // Keep close centres distinct without moving either ball off its path.
      marker.firstChild.setAttribute("r", Math.min(radius, Math.max(6, gap / 2)));
      marker.lastChild.setAttribute("visibility", gap < 22 ? "hidden" : "visible");
      marker.setAttribute("transform", "translate(" + x + " " + y + ")");
      distance.textContent = ((x - origin) / scale).toFixed(2) + " m";
      time.textContent = t.toFixed(2) + " s";
    });
    const time = balls[0].time.textContent;
    clock.timeline.setAttribute("aria-valuetext", time + ", " + altitude.textContent);
    if (!moving || working.panel.open) working.update(fraction, height, +speed.value);
    if (!moving) {
      const point = fraction === 1 ? "Both land after " + time : "After " + time + " both are " + aboveGround + " above the ground";
      const label = point + ". A travels " + balls[0].distance.textContent + ", B travels " + balls[1].distance.textContent + ".";
      graph.setAttribute("aria-label", label);
      summary.textContent = label;
    }
  }
  function update() {
    speedText.textContent = speed.value + " m/s";
    speed.setAttribute("aria-valuetext", speedText.textContent);
    speed.style.setProperty("--progress", 100 * (speed.value - speed.min) / (speed.max - speed.min) + "%");
    balls[0].velocity.textContent = a + " m/s";
    balls[1].velocity.textContent = speedText.textContent;
    clock.seek(clock.fraction);
  }
  speed.addEventListener("input", update);
  panel.append(el("p", { class: "flight-height" }, [el("span", {}, "Start " + height + " m · No drag"), altitude]), graph,
    el("div", { class: "flight-playback" }, [clock.play, el("span", { "aria-hidden": true }, "Time"), clock.timeline]), table,
    el("label", {}, [el("span", {}, "Ball B speed"), speedText, speed]), summary, working.panel);
  update();
  if (reading?.open) working.panel.open = true;
  return () => {
    clock.pause();
    return { height, a, b: +speed.value, fraction: clock.fraction, open: working.panel.open };
  };
}

// Ideal horizontal projection. The plotted positions, time and range all use
// the same clock. One metre has the same length on both axes.
function dropLab(body, reading) {
  const compareHeights = reading?.compareHeights;
  let height = reading?.height ?? 10, flight = fallTime(height);
  const graph = svg("svg", { viewBox: "-20 0 630 260", class: "launch-plot", role: "img" });
  const x0 = 56, top = 30, scale = 18, ground = top + scale * 10;
  for (let i = 0; i <= 10; i += 5) {
    const y = ground - i * scale;
    graph.append(svg("line", { x1: x0, x2: 596, y1: y, y2: y, class: i ? "guide" : "axis" }),
      svg("text", { x: x0 - 12, y: y + 5, "text-anchor": "end" }, i + " m"));
  }
  for (let i = 0; i <= 25; i += 5) {
    const x = x0 + scale * i;
    graph.append(svg("line", { x1: x, x2: x, y1: top, y2: ground, class: "guide" }),
      svg("text", { x, y: 245, "text-anchor": "middle" }, i + " m"));
  }
  const trace = svg("path", { class: "trace" });
  const previous = svg("path", { class: "trace earlier" });
  const pathLabel = (label, description) => el("th", { scope: "row", "aria-label": description }, el("span", {}, label));
  const compareSpeed = el("tr", { class: "previous-speed", hidden: true });
  let saved = null;
  const keep = action("Keep path", "btn small", () => { savePath(); draw(1, false); });
  function trajectory(y0, x, y) {
    return "M" + x0 + " " + y0 + " Q" + (x0 + x) / 2 + " " + y0 + " " + x + " " + y;
  }
  function savePath(path = { speed: velocity, height }) {
    saved = path;
    const t = fallTime(path.height), dx = path.speed * t;
    previous.setAttribute("d", trajectory(ground - path.height * scale, x0 + dx * scale, ground));
    compareSpeed.replaceChildren(pathLabel("Saved", "Saved path at landing, dashed line"),
      ...[path.height + " m", path.speed + " m/s", t.toFixed(2) + " s", dx.toFixed(2) + " m"].map(s => el("td", {}, s)));
  }
  const drop = svg("circle", { r: 9, cx: x0, class: "drop" });
  const ball = svg("circle", { r: 6, class: "ball" });
  const compare = svg("line", { class: "level", x1: x0 });
  graph.append(previous, trace, compare, drop, ball);
  const speed = el("input", { type: "range", min: 1, max: 20, value: reading?.b ?? 10, "aria-label": "Horizontal speed in metres per second" });
  let velocity = +speed.value;
  const speedValue = el("output", {}, velocity + " m/s");
  const time = el("td"), range = el("td"), distanceLabel = el("th", { scope: "col" });
  const startHeight = el("td"), launchSpeed = el("td");
  const readings = el("table", { class: "lab-readout", "aria-label": "Horizontal launch measurements" }, [
    el("thead", {}, el("tr", {}, [
      ...["Path", "Height", "Speed", "Time"].map(s => el("th", { scope: "col" }, s)), distanceLabel,
    ])),
    el("tbody", {}, [
      el("tr", {}, [pathLabel("Now", "Current path, solid line"), startHeight, launchSpeed, time, range]),
      compareSpeed,
    ]),
  ]);
  const clock = flightClock(body, () => flight, draw);
  const hint = el("p");
  const working = labWorking({ height, a: 0, b: velocity }, clock.seek);
  const explanation = el("div", { class: "lab-conclusion", hidden: true }, [
    el("strong", {}, compareHeights ? "Compare the two launch heights." : "Both land together."),
    compareHeights ? " Flight time depends on height, not horizontal speed." : " Each falls the same vertical distance, ½gt².", hint,
  ]);
  const levels = [2.5, 10];
  const heights = levels.map(h => action(h + " m", "btn small", () => {
    if (height === h) return;
    if (!saved && clock.fraction === 1) savePath();
    height = h;
    flight = fallTime(height);
    clock.seek(clock.fraction);
    // On short screens the two landing measurements can be below the fold.
    if (clock.fraction === 1 && !compareSpeed.hidden && body.closest(".question-lab")) {
      readings.scrollIntoView?.({ block: "nearest" });
    }
  }));
  function draw(fraction, running) {
    const y0 = ground - height * scale;
    const t = fraction * flight, dx = velocity * t;
    const x = x0 + dx * scale, y = y0 + (g * t * t / 2) * scale;
    trace.setAttribute("d", trajectory(y0, x, y));
    for (const node of [ball, drop]) node.setAttribute("cy", y);
    ball.setAttribute("cx", x);
    compare.setAttribute("x2", x);
    compare.setAttribute("y1", y);
    compare.setAttribute("y2", y);
    time.textContent = t.toFixed(2) + " s";
    range.textContent = dx.toFixed(2) + " m";
    const measure = fraction === 1 ? "Range" : "Distance";
    if (distanceLabel.textContent !== measure) distanceLabel.textContent = measure;
    keep.hidden = fraction < 1;
    compareSpeed.hidden = !saved || (fraction === 1 && saved.speed === velocity && saved.height === height);
    clock.timeline.setAttribute("aria-valuetext", time.textContent + ", " + measure + " " + range.textContent);
    explanation.hidden = fraction < 1;
    working.panel.hidden = fraction === 0;
    if (!running || working.panel.open) working.update(fraction, height, velocity, saved);
    if (!running) {
      heights.forEach((b, i) => b.setAttribute("aria-pressed", String(levels[i] === height)));
      graph.setAttribute("aria-label", `From ${height} metres, one ball drops from rest and one launches horizontally at ${velocity} m/s.`);
      startHeight.textContent = height + " m";
      launchSpeed.textContent = speedValue.textContent;
      keep.disabled = saved?.speed === velocity && saved.height === height;
      keep.textContent = keep.disabled ? "Path kept" : "Keep path";
      hint.textContent = !saved && compareHeights ? "Switch to " + (height === 2.5 ? "10" : "2.5") + " m to compare the launched ball’s time and range."
        : !saved ? "What changes if you start from a different height?"
        : keep.disabled ? "Change the height or speed to compare paths."
        : saved.height === height ? "At the same height, only the range changes with launch speed."
        : saved.speed === velocity ? (height > saved.height
          ? "Four times the height doubles the flight time and range."
          : "A quarter of the height halves the flight time and range.")
        : "Height sets the flight time. Range is speed × flight time.";
    }
  }
  speed.addEventListener("input", () => {
    if (!saved && clock.fraction === 1) savePath();
    velocity = +speed.value;
    speedValue.textContent = velocity + " m/s";
    clock.seek(clock.fraction);
  });
  body.append(el("h3", {}, compareHeights ? "What changes with height?" : "Which ball lands first?"),
    el("div", { class: "lab-key" }, [el("span", { class: "lab-drop" }, "Dropped"),
      el("span", { class: "lab-launch" }, "Launched"), el("span", { class: "muted" }, "No drag")]),
    graph, el("div", { class: "lab-replay" }, [clock.play, clock.timeline, action("Reset", "btn", () => { saved = null; previous.removeAttribute("d"); clock.seek(0); })]),
    el("div", { class: "launch-settings" }, [
      el("label", { class: "lab-speed" }, ["Launch speed", speed, speedValue]),
      el("div", { class: "lab-heights", role: "group", "aria-label": "Release height" }, [
        el("span", {}, "Height"), ...heights,
      ]),
    ]), readings, el("div", { class: "flight-tools" }, [working.panel, keep]), explanation);
  if (reading?.saved) savePath(reading.saved);
  clock.seek(reading?.fraction ?? 0);
  if (reading?.open) working.panel.open = true;
  return () => {
    clock.pause();
    return { height, a: 0, b: velocity, fraction: clock.fraction, open: working.panel.open, saved, compareHeights };
  };
}
