import { wait } from "../motion.js";

const KEY_MS = [35, 85];
const PAUSE_MS = 400;
const TAP_MS = 420;

/** Writes a message in the Message box and taps send, so it is clear a person sends it. */
export async function typeOut(box, text, signal) {
  const field = box.firstElementChild;
  const placeholder = field.textContent;
  try {
    box.classList.add("is-writing");
    field.textContent = "";
    await wait(PAUSE_MS, signal);
    box.classList.add("has-text");
    for (let end = 1; end <= text.length; end++) {
      field.textContent = text.slice(0, end);
      await wait(KEY_MS[0] + Math.random() * (KEY_MS[1] - KEY_MS[0]), signal);
    }
    await wait(PAUSE_MS, signal);
    await tap(box.querySelector(".send"), signal);
  } finally {
    box.classList.remove("is-writing", "has-text");
    field.textContent = placeholder;
  }
}

/** Shows a fingertip pressing something. */
export async function tap(target, signal, duration = TAP_MS) {
  if (!target) return;
  const finger = document.createElement("i");
  finger.className = "finger";
  target.append(finger);
  finger.animate({ opacity: [0, 1, 1, 0], scale: [1.6, 1, 1, 1.5] }, { duration, easing: "ease-out", fill: "forwards" });
  target.animate({ scale: [1, 0.95, 0.95, 1] }, { duration, easing: "ease-out" });
  try {
    await wait(duration, signal);
  } finally {
    finger.remove();
  }
}
