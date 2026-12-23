import { reducedMotion, wait } from "../motion.js";
import { createChat } from "./chat.js";
import { throwIcon } from "./throw-icon.js";

const OPENING = ["payments", "file", "where"];
const OPENING_PAUSE_MS = 1200;
const CLOCK_MS = 5000;

/** Plays the opening story once the page is ready, then a scene for every button tapped. */
export function setUpDemo(demo, scenes, ready) {
  const chat = demo.querySelector(".chat");
  const screen = demo.querySelector(".phone-screen");
  const play = createChat(chat, scenes);
  let run = new AbortController();

  const playScene = async (name, signal, { tapped, byItself }) => {
    const chips = [...demo.querySelectorAll(`.chip[data-play="${name}"]`)];
    const source = tapped ?? chips.find(isOnScreen);
    const startsWithSms = scenes.content.querySelector(`[data-scene="${name}"] > .notice:first-child`);
    for (const chip of demo.querySelectorAll(".is-playing")) chip.classList.remove("is-playing");

    // The icon is copied before its chip fills in, which hides it
    const landed = startsWithSms && source && !reducedMotion && throwIcon(source.firstElementChild, screen, signal);
    for (const chip of chips) chip.classList.add("is-playing");
    await landed;
    await play(name, signal, { byItself });
    for (const chip of chips) chip.classList.remove("is-playing");
  };

  const start = async (names, { pause = 0, ...options } = {}) => {
    run.abort();
    run = new AbortController();
    const { signal } = run;
    demo.classList.add("is-talking");
    try {
      for (const name of names) {
        await wait(pause, signal);
        await playScene(name, signal, options);
      }
      demo.classList.remove("is-talking");
    } catch (error) {
      if (!signal.aborted) throw error;
    }
  };

  demo.addEventListener("click", (event) => {
    const button = event.target.closest("[data-play]");
    if (!button) return;
    chat.setAttribute("aria-live", "polite");
    start([button.dataset.play], { tapped: button.closest(".chip") });
  });
  keepTime(demo.querySelector(".status-time"));
  ready.then(() => start(OPENING, { pause: OPENING_PAUSE_MS, byItself: true }));
}

function keepTime(clock) {
  const tell = () => {
    const now = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
    clock.textContent = now.replace(/\s?[AP]M/, "");
  };
  tell();
  setInterval(tell, CLOCK_MS);
}

function isOnScreen(chip) {
  const { left, right, width } = chip.getBoundingClientRect();
  return width > 0 && left >= 0 && right <= innerWidth;
}
