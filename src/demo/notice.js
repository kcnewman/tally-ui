import { reducedMotion, wait } from "../motion.js";

const ARRIVES_MS = 450;
const READ_AFTER_MS = 650;
const STAYS_MS = 1500;
const LEAVES_MS = 520;
const SHADOW_PX = 40;

/** Drops an SMS alert onto the phone, highlights what tally reads in it, then sends it away. */
export async function showNotice(screen, notice, signal) {
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, transform: "translateY(-1.75rem) scale(0.3, 0.2)" };
  const shown = { opacity: 1, transform: "none" };
  screen.append(notice);
  notice.animate([hidden, shown], { duration: ARRIVES_MS, easing: "cubic-bezier(0.2, 0.9, 0.3, 1.1)" });
  try {
    await wait(READ_AFTER_MS, signal);
    notice.classList.add("is-read");
    await wait(STAYS_MS, signal);
  } finally {
    // Like iOS: solid, straight up and out behind the camera pill
    const up = notice.offsetTop + notice.offsetHeight + SHADOW_PX;
    const gone = reducedMotion ? hidden : { opacity: 1, transform: `translateY(${-up}px)` };
    const leaving = notice.animate([shown, gone], { duration: LEAVES_MS, easing: "cubic-bezier(0.45, 0, 0.35, 1)", fill: "forwards" });
    leaving.onfinish = () => notice.remove();
  }
}
