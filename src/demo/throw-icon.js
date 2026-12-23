import { wait } from "../motion.js";

const WIND_UP_MS = 130;
const FLIGHT_MS = 620;
const STEPS = 32;

/** Throws a chip's icon in an arc into the camera pill at the top of the phone. */
export async function throwIcon(icon, screen, signal) {
  const from = icon.getBoundingClientRect();
  const to = screen.getBoundingClientRect();
  const x = to.left + to.width / 2 - (from.left + from.width / 2);
  const y = to.top + to.width * 0.086 - (from.top + from.height / 2);
  const side = Math.sign(x) || 1;

  const disc = document.createElement("span");
  disc.className = "thrown";
  disc.style.left = `${from.left + from.width / 2}px`;
  disc.style.top = `${from.top + from.height / 2}px`;
  disc.append(icon.cloneNode(true));
  document.body.append(disc);

  try {
    const pulledBack = { transform: `translate(${-7 * side}px, 5px) rotate(${-24 * side}deg) scale(1)` };
    disc.animate([{ transform: "scale(0.6)" }, pulledBack], { duration: WIND_UP_MS, easing: "ease-out", fill: "forwards" });
    await wait(WIND_UP_MS, signal);
    disc.animate(flight({ x: -7 * side, y: 5 }, { x, y }, side), { duration: FLIGHT_MS, fill: "forwards" });
    await wait(FLIGHT_MS, signal);
  } finally {
    disc.remove();
  }
  screen.animate([{ scale: "1" }, { scale: "1.22 1.12", offset: 0.3 }, { scale: "0.97 1", offset: 0.65 }, { scale: "1" }], {
    duration: 420,
    easing: "ease-out",
    pseudoElement: "::before",
  });
}

// Steady sideways speed and constant gravity, passing through a peak above both ends
function flight(start, end, side) {
  const peak = Math.min(start.y, end.y) - Math.min(80, 34 + Math.hypot(end.x, end.y) * 0.1);
  const rise = Math.sqrt(start.y - peak);
  const peakAt = rise / (rise + Math.sqrt(end.y - peak));
  return Array.from({ length: STEPS + 1 }, (_, i) => {
    const t = i / STEPS;
    const x = start.x + (end.x - start.x) * t;
    const y = peak + (start.y - peak) * ((t - peakAt) / peakAt) ** 2;
    const landing = Math.max(0, (t - 0.8) / 0.2);
    return {
      transform: `translate(${x}px, ${y}px) rotate(${side * (384 * t - 24)}deg) scale(${1 - 0.6 * landing})`,
      opacity: landing > 0.8 ? 1 - (landing - 0.8) / 0.2 : 1,
    };
  });
}
