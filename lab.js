// Two balls, one clock. The trajectory and numbers always use the same instant.
"use strict";
const action = (label, cls, onclick) => el("button", { type: "button", class: cls, onclick }, label);
const g = 9.81;
const pair = { height: 5, a: 4, b: 8 };
const fallTime = height => Math.sqrt(2 * height / g);

function labWorking({ height, a, b, fraction = 1 }, seek) {
  const equation = text => el("div", { class: "flight-equation" }, text);
  const given = el("p"), landing = equation(), when = el("strong");
  const fall = equation(), remaining = equation();
  const distances = [equation(), equation()];
  const halfway = el("p", { hidden: true }, "Half the time means a quarter of the fall. The time is squared, so (½)² = ¼.");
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
    ]),
  ]);
  const panel = el("details", { class: "flight-working" }, [
    el("summary", {}, "Show calculation"), steps,
  ]);

  let lastHeight;
  // Use the same unrounded time as the plot. Only the readouts change during playback.
  function update(fraction, h, speedB) {
    const duration = fallTime(h), t = fraction * duration;
    if (h !== lastHeight) {
      lastHeight = h;
      given.textContent = "In the lab, h = " + h + " m and g = " + g + " m/s².";
      landing.textContent = "t = √(" + (2 * h) + "/" + g + ") s ≈ " + duration.toFixed(4) + " s";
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
      const down = g * t * t / 2;
      fall.textContent = "½ × " + g + " × " + time + "² ≈ " + down.toFixed(2) + " m";
      remaining.textContent = "Height left = " + h + " − fall ≈ " + (h - down).toFixed(2) + " m";
    }
    const distance = (label, speed) => label + "   " + speed + " × " + time + " ≈ " + (speed * t).toFixed(2) + " m";
    distances[0].textContent = distance(a ? "A" : "Drop", a);
    distances[1].textContent = distance(a ? "B" : "Launch", speedB);
  }
  update(fraction, height, b);
  return { panel, update };
}

// Use a fraction of the full flight. Changing a setting freezes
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
