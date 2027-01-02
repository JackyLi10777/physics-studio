import { svg } from "./ui.js?v=202701022230";

// Small chapter and experiment illustrations. The accompanying title remains the label.
export function subjectIcon(title, lab = "") {
  const blue = "var(--ray,#307ffb)", gold = "var(--gold,#ffca19)";
  const aqua = "var(--glass,#87d6ff)", orange = "var(--orange,#ff9417)";
  const rim = "var(--rim,currentColor)";
  const icon = svg("svg", { viewBox: "0 0 64 42", width: 56, height: 38,
    "aria-hidden": "true", fill: "none", stroke: "currentColor", "stroke-width": 1.8,
    "stroke-linejoin": "round", "stroke-linecap": "round", class: "subject-icon" });
  function path(d, fill = "none", stroke = "currentColor", dash = "none") {
    icon.append(svg("path", { d, stroke, fill, "stroke-dasharray": dash }));
  }
  function disc(cx, cy, r, fill, stroke = rim) {
    icon.append(svg("circle", { cx, cy, r, fill, stroke }));
  }
  function ball(cx, cy, r, fill) {
    disc(cx, cy, r, fill);
    path("M" + (cx - r / 2) + " " + (cy - r / 3) + "q1 -2 3 -2", "none", "var(--glint,white)");
  }
  function star(x, y, r) {
    path(`M${x} ${y - r}q0 ${r} ${r} ${r}q-${r} 0 -${r} ${r}q0 -${r} -${r} -${r}q${r} 0 ${r} -${r}Z`, gold, `var(--star,${rim})`);
  }
  const heat = "var(--heat,#e45020)";
  // Match specific concepts before broad names such as motion, energy and light.
  // A lab may show a more specific setup than its chapter.
  if (lab === "velocity") {
    path("M10 4V38M5 21H59");
    path("M11 20V8L31 20Z", aqua, blue);
    path("M35 22L55 34V22Z", gold, orange);
    path("M10 7L56 35", "none", blue);
  } else if (lab === "launch") {
    path("M12 11V36M27 9Q41 9 55 36", "none", blue, "2 4");
    path("M4 39H60");
    disc(12, 9, 5, "var(--bg,transparent)", heat);
    ball(27, 9, 6, blue);
  } else if (lab === "periscope") {
    path("M20 4H40V24H45M44 38H24V18H19", "none", blue);
    path("M24 5L37 18M24 24L37 37", "none", "currentColor");
    path("M4 11H30V30H58M11 7L15 11L11 15M50 26L54 30L50 34", "none", heat);
  } else if (lab === "fringes") {
    path("M18 3V10M18 16V26M18 32V39M56 3V39");
    path("M4 13H17M4 29H17M21 6Q29 13 21 20M21 22Q29 29 21 36", "none", blue);
    path("M27 4Q43 18 27 31M27 11Q43 24 27 38", "none", blue);
    for (const y of [5, 13, 21, 29, 37]) disc(52, y, 2.4, gold, orange);
  } else if (lab === "critical-angle") {
    path("M5 16H59V38H5Z", aqua);
    path("M32 3V38", "none", "currentColor", "2 4");
    path("M15 35L32 16H59M49 12L54 16L49 20", "none", heat);
  } else if (lab === "battery") {
    path("M7 10H53V32H7Z", aqua);
    path("M53 16H58V26H53Z", gold);
    path("M14 21H24M36 21H46M41 16V26");
  } else if (/heat capacity/i.test(title)) {
    path("M18 6V29Q18 34 23 34H41Q46 34 46 29V6M15 6H49");
    path("M19 19Q25 15 32 19T45 19V29Q45 33 41 33H23Q19 33 19 29Z", `var(--water,${aqua})`, blue);
    path("M23 37H41M29 30V8Q29 3 32 3Q35 3 35 8V30Z", orange, rim);
    path("M39 11H46M41 15H46");
  } else if (/change of state/i.test(title)) {
    path("M7 15L19 9L30 15V29L19 35L7 29Z", aqua);
    path("M7 15L19 21L30 15M19 21V35M32 22H41L37 18M41 22L37 26");
    path("M51 9Q39 26 45 32Q51 38 57 32Q63 26 51 9Z", blue, rim);
    path("M47 29Q46 27 48 23", "none", "var(--glint,white)");
  } else if (/gas|kinetic theory/i.test(title)) {
    path("M13 7V37H51V7M32 4V12");
    path("M14 10H50V15H14Z", gold);
    disc(23, 25, 3.6, blue); disc(36, 30, 3.4, orange); disc(44, 21, 3.4, blue);
    path("M17 32L19 30M30 24L32 26M36 21H38");
  } else if (/heat|temperature|thermal/i.test(title)) {
    path("M23 25V8a5 5 0 0 1 10 0V25a9 9 0 1 1 -10 0Z", aqua);
    path("M28 14V31", "none", heat);
    ball(28, 32, 5, orange);
    path("M38 8H47M38 14H43M38 20H47");
  } else if (/space travel/i.test(title)) {
    path("M19 23L10 22L19 14L29 15M35 27L35 37L43 29L43 19", orange, rim);
    path("M17 24Q32 4 54 4Q52 22 29 33Z", aqua);
    disc(39, 15, 4.5, blue);
    path("M20 29L11 35M24 32L19 38M15 26L8 30", "none", heat);
  } else if (/universe/i.test(title)) {
    path("M11 31C-2 8 47 3 42 19Q38 28 26 22M53 11C66 34 17 39 22 23Q26 14 38 20", "none", blue);
    ball(32, 21, 5, gold);
    star(13, 8, 5); star(51, 34, 5);
  } else if (lab === "orbits" || /orbital/i.test(title)) {
    disc(32, 21, 11, aqua);
    path("M21 21Q26 18 26 12M23 27Q33 22 35 31M42 18L36 21L41 26", "none", blue);
    icon.append(svg("ellipse", { cx:32, cy:21, rx:28, ry:14, transform:"rotate(-25 32 21)" }));
    ball(54, 7, 5, gold);
  } else if (/gravit/i.test(title)) {
    path("M7 37Q32 13 57 37", aqua);
    path("M32 12V31M27 26L32 31L37 26");
    ball(32, 9, 6, orange);
    path("M32 3Q36 1 39 3", "none", blue);
  } else if (/circular/i.test(title)) {
    disc(30, 22, 16, "none", blue);
    disc(30, 22, 1.5, "currentColor", "currentColor");
    path("M46 22H34L38 18M34 22L38 26M46 22V3L42 7M46 3L50 7");
    ball(46, 22, 6, gold);
  } else if (/more about force|moment of force/i.test(title)) {
    path("M26 37L32 24L38 37Z", gold);
    path("M6 26H58V21H6Z", aqua);
    path("M13 5V18L9 14M13 18L17 14", "none", blue);
    ball(50, 14, 7, orange);
  } else if (/force/i.test(title)) {
    path("M5 34H59M28 19H56L50 13M56 19L50 25");
    path("M10 9H30V32H10Z", blue, rim);
    path("M14 13H22M14 13V20", "none", "var(--glint,white)");
  } else if (/work.*energy/i.test(title)) {
    path("M5 36L48 14V36Z", aqua);
    path("M16 17L30 10L36 20L22 27Z", orange, rim);
    path("M33 7L43 2L40 8M43 2L37 1", "none", blue);
  } else if (/momentum|collis/i.test(title)) {
    path("M2 24H10M6 20L10 24L6 28M62 24H54M58 20L54 24L58 28", "none", blue);
    ball(21, 24, 9, blue);
    ball(43, 24, 9, orange);
    path("M32 4V11M22 7L26 12M42 7L38 12", "none", "var(--spark,currentColor)");
  } else if (/projectile/i.test(title)) {
    path("M3 36H61");
    path("M7 33Q32 -19 57 33", "none", blue, "3 4");
    ball(32, 9, 7, gold);
  } else if (/^motion$|kinematic/i.test(title)) {
    path("M4 36H60M3 17H11M7 23H14M6 11H17");
    path("M16 27V15H22L27 8H42L47 15L55 17V27Z", blue, rim);
    path("M25 15L29 10H40L44 15Z", aqua, rim);
    disc(24, 28, 5, gold); disc(47, 28, 5, gold);
  } else if (/interference|stationary wave/i.test(title)) {
    path("M4 21Q18 -10 32 21T60 21M4 21Q18 52 32 21T60 21", "none", blue);
    for (const x of [4, 32, 60]) disc(x, 21, 2.6, gold);
  } else if (/light and sound/i.test(title)) {
    path("M6 16H15L26 7V35L15 26H6Z", aqua);
    path("M31 15Q37 21 31 27M37 10Q47 21 37 32", "none", blue);
    star(52, 13, 9);
  } else if (/wave|sound|oscillat|vibrat/i.test(title)) {
    path("M3 21H61", "none", "currentColor", "2 4");
    path("M3 21C12 0 20 0 32 21S50 42 61 21", "none", blue);
    ball(17, 6, 5, gold);
  } else if (/lenses/i.test(title)) {
    path("M32 3Q18 21 32 39Q46 21 32 3Z", aqua);
    path("M4 11H32L58 25M4 31H32L58 17", "none", blue);
    disc(51, 21, 2.8, gold);
  } else if (/reflection of light|^reflection$/i.test(title)) {
    path("M9 32H55V37H9Z", aqua);
    path("M32 4V32", "none", "currentColor", "2 4");
    path("M7 7L32 32L57 7M13 19H19V13M44 14H50V20", "none", blue);
  } else if (/refraction of light/i.test(title)) {
    path("M6 17H58V37H6Z", aqua);
    path("M32 3V38", "none", "currentColor", "2 4");
    path("M9 4L32 17L45 36M17 14L23 12L21 6", "none", heat);
  } else if (/starlight/i.test(title)) {
    star(16, 21, 13);
    for (const [i, tint] of [heat, orange, gold, blue].entries())
      path(`M${34 + i * 6} 11v20`, "none", tint);
  } else if (/light|optics|prism|diffraction/i.test(title)) {
    path("M3 24L23 20");
    path("M15 35L31 6L47 35Z", aqua);
    path("M23 20L38 19", "none", "var(--beam,white)");
    path("M38 19L60 11", "none", heat);
    path("M38 19L60 20", "none", orange);
    path("M38 19L60 30", "none", blue);
  } else if (/electrostatic|charge|electric field/i.test(title)) {
    disc(16, 21, 10, blue); disc(48, 21, 10, orange);
    path("M11 21H21", "none", "var(--mark,white)");
    path("M43 21H53M48 16V26", "none", rim);
    path("M21 8Q32 -1 43 8M21 34Q32 43 43 34");
  } else if (/circuit/i.test(title)) {
    path("M28 33H10V14H22M36 33H54V14H42M28 27V39M36 23V41");
    disc(32, 14, 10, gold);
    path("M25 7L39 21M25 21L39 7", "none", rim);
  } else if (/induction/i.test(title)) {
    path("M5 15H24V27H5Z", orange, rim);
    path("M14 15V27M20 8H32L28 4M32 8L28 12");
    for (const cx of [36, 43, 50]) icon.append(svg("ellipse", { cx, cy:22, rx:5, ry:12, stroke:blue }));
  } else if (/magnet/i.test(title)) {
    path("M13 7H24V22A8 8 0 0 0 40 22V7H51V22A19 18 0 0 1 13 22Z", blue, rim);
    path("M13 4H24V13H13Z M40 4H51V13H40Z", orange, rim);
    path("M28 7Q32 3 36 7M28 11Q32 15 36 11");
  } else if (/photoelectric/i.test(title)) {
    path("M6 31H58V37H6Z", aqua);
    path("M7 5L19 8L15 12L26 15L22 19L32 24", "none", heat);
    path("M32 30L48 14", "none", blue, "2 4");
    disc(50, 11, 6, blue);
    path("M47 11H53", "none", "var(--mark,white)");
  } else if (/decay/i.test(title)) {
    path("M9 4V36H58M9 20H21V36M9 28H33V36", "none", "currentColor");
    path("M9 4C13 11 17 16 21 20S29 26 33 28Q42 33 56 34", "none", blue);
    disc(21, 20, 3, gold); disc(33, 28, 3, gold);
  } else if (/radioactiv|radiation/i.test(title)) {
    disc(32, 21, 19, gold);
    disc(32, 21, 2, rim);
    for (const a of [0, 120, 240]) icon.append(svg("path", { d:"M29 26L25 33Q32 37 39 33L35 26Z",
      transform:"rotate(" + a + " 32 21)", stroke:rim, fill:rim }));
  } else if (/nuclear/i.test(title)) {
    for (const [x, y, tint] of [[32,11,blue],[23,16,orange],[40,17,orange],[24,27,blue],[37,29,blue],[31,21,orange]])
      disc(x, y, 7, tint);
    path("M8 11L13 15M6 21H12M51 25L56 29M52 17H58", "none", blue);
  } else if (/nano/i.test(title)) {
    path("M8 13H23L31 27L23 39H8L1 27ZM8 13L15 2H30L38 13L31 27H46L54 13H38M54 13L61 26L53 39H39L31 27");
    for (const [x,y] of [[8,13],[23,13],[31,27],[46,27],[54,13]]) disc(x,y,3.5,blue);
    disc(38,13,4,gold);
  } else if (/domestic/i.test(title)) {
    path("M18 36Q12 35 13 29L17 12Q19 5 26 5H38Q45 5 47 12L51 29Q52 35 46 36Z", aqua);
    path("M30 10H34V19H30Z M20 25H28V29H20Z M36 25H44V29H36Z", "currentColor");
  } else if (/electr|energy|power/i.test(title)) {
    path("M43 4L17 24H30L23 39L49 17H36Z", gold, rim);
    path("M12 9L18 14M7 17L14 19M48 25L55 27M45 30L50 36", "none", blue);
  } else {
    for (const a of [0, 60, 120]) icon.append(svg("ellipse", { cx: 32, cy: 21, rx: 22, ry: 7,
      transform: "rotate(" + a + " 32 21)", stroke: blue, "stroke-width": 1.4 }));
    ball(32, 21, 5, gold);
  }
  return icon;
}
