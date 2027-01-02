import { el } from "./ui.js?v=202701022230";

// Public destinations in the school's PhySim index. Only the chapter mapping
// is local. Junior Science entries have no HKDSE chapter.
export const simulations = [
  ["5", "physics/force-and-motion/free-fall-motion", "Free Fall Motion"],
  ["6", "physics/force-and-motion/skydiving", "Skydiving"],
  ["6", "physics/force-and-motion/roadster-thruster-hop", "Tesla Roadster Thruster Hop"],
  ["7", "physics/force-and-motion/normal-reaction-and-toppling", "Normal Reaction and Toppling"],
  ["8", "physics/force-and-motion/conservation-of-energy", "Conservation of Energy"],
  ["9", "physics/force-and-motion/conservation-of-momentum", "Conservation of Momentum"],
  ["10", "physics/force-and-motion/horizontally-projected-motion", "Horizontally Projected Motion"],
  ["10", "physics/force-and-motion/projectile-motion", "Projectile Motion"],
  ["10", "physics/force-and-motion/monkey-and-hunter", "Monkey and Hunter"],
  ["10", "physics/force-and-motion/bomb-problem", "Bomb Problem"],
  ["12", "physics/force-and-motion/cavendish-experiment", "Cavendish Experiment"],
  ["12", "physics/force-and-motion/orbits-at-different-heights", "Orbits at Different Heights"],
  ["17", "physics/wave-motion-and-ray-optics/reflections-by-a-periscope", "Reflections by a Periscope"],
  ["15", "physics/wave-motion-and-ray-optics/interference-pattern", "Interference Pattern"],
  ["16", "physics/wave-motion-and-ray-optics/youngs-double-slit-experiment", "Young's Double Slit Experiment"],
  ["16", "physics/wave-motion-and-ray-optics/diffraction-grating", "Diffraction Grating"],
  ["18", "physics/wave-motion-and-ray-optics/refraction-and-total-internal-reflection", "Refraction and Total Internal Reflection"],
  ["18", "physics/wave-motion-and-ray-optics/fish-eye-view-snells-window", "Fish-Eye View and Snell's Window"],
  ["21", "physics/electricity-and-magnetism/truck-model-for-electric-circuit", "Truck Model for Electric Circuit"],
  ["21", "physics/electricity-and-magnetism/battery-terminal-voltage", "Battery Terminal Voltage & Internal Resistance"],
  ["20", "physics/electricity-and-magnetism/voltlab-electric-potential", "VoltLab: 2D/3D Electric Potential"],
  ["20", "physics/electricity-and-magnetism/fieldlab-electric-field", "FieldLab: 2D/3D Electric Field"],
  ["20", "physics/electricity-and-magnetism/electric-field-lines-lab", "Electric Field Lab: Field Lines and Test Charge"],
  ["20", "physics/electricity-and-magnetism/charged-oil-drop", "Charged Oil Drop Between Parallel Plates"],
  ["23", "physics/electricity-and-magnetism/magnetic-field-lines-lab", "Magnetic Field Lines Lab"],
  ["23", "physics/electricity-and-magnetism/3d-magnetic-force-lab", "3D Magnetic Force Lab"],
  ["26", "physics/radioactivity-and-nuclear-energy/half-life-dice-simulator", "Half-Life Dice Simulator"],
  ["A2", "physics/astronomy-and-space-science/retrograde-motion", "Retrograde Motion"],
  ["A2", "physics/astronomy-and-space-science/phases-of-venus", "Phases of Venus"],
  ["A3", "physics/astronomy-and-space-science/orbits-under-gravity", "Orbits under Gravity"],
  ["A4", "physics/astronomy-and-space-science/binary-stars-doppler-effect", "Binary Stars Doppler Effect"],
  ["A4", "physics/astronomy-and-space-science/binary-star-spectral-doppler", "Binary Star System: Spectral Doppler Effect"],
  ["A3", "physics/astronomy-and-space-science/orbital-motion-lab", "Orbital Motion Lab"],
  ["W1", "physics/atomic-world/photoelectric-effect", "Photoelectric Effect"],
  ["W2", "physics/atomic-world/gravitational-analogue-of-rutherford-scattering", "Gravitational Analogue of Rutherford Scattering"],
  ["W2", "physics/atomic-world/energies-in-bohr-model", "Energies in Bohr Model"],
  ["W2", "physics/atomic-world/bohr-model-and-spectral-lines", "Bohr Model and Spectral Lines"],
  [null, "junior-science/ramp-racer", "Ramp Racer"],
  [null, "junior-science/truck-model-for-electric-circuit", "Truck Model for Electric Circuit"],
  [null, "junior-science/elevator-net-force-and-motion", "Elevator: Net Force and Motion"],
].map(([chapter, path, title]) => ({ chapter, path, title }));

export function simulationLink(sim, label = sim.title) {
  return el("a", {
    class: "sim-link", href: "https://syssch.github.io/physim/" + sim.path + "/",
    target: "_blank", rel: "noopener noreferrer",
  }, [el("span", {}, label), el("i", { class: "ti ti-external-link", "aria-hidden": true })]);
}

export function chapterSimulations(chapters) {
  const matches = simulations.filter(s => s.chapter && chapters.includes(s.chapter));
  if (!matches.length) return null;
  return el("details", { class: "chapter-sims" }, [
    el("summary", {}, "PhySim · " + (matches.length === 1 ? "1 simulation" : matches.length + " simulations")),
    ...matches.map(s => simulationLink(s)),
  ]);
}
