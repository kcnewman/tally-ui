import { createChat, reducedMotion, wait } from "./chat.js";
import { throwIcon } from "./throw.js";

const INTRO = ["payments", "file", "where"];
const INTRO_PAUSE_MS = 1200;

export function setUpDemo(demo, scenes, ready) {
  const chat = demo.querySelector(".chat");
  const play = createChat(chat, scenes);
  let run = new AbortController();

  const clock = demo.querySelector(".status-time");
  const tellTime = () => (clock.textContent = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }).replace(/\s?[AP]M/, ""));
  tellTime();
  setInterval(tellTime, 5000);

  const start = async (names, pause, tapped) => {
    run.abort();
    run = new AbortController();
    const { signal } = run;
    demo.classList.add("is-talking");
    try {
      for (const name of names) {
        await wait(pause, signal);
        const chips = [...demo.querySelectorAll(`.chip[data-play="${name}"]`)];
        const source = tapped ?? chips.find(isOnScreen);
        for (const chip of demo.querySelectorAll(".is-playing")) chip.classList.remove("is-playing");
        const isPayment = scenes.content.querySelector(`[data-scene="${name}"] > .notice:first-child`);
        const landed = isPayment && source && !reducedMotion && throwIcon(source.firstElementChild, demo.querySelector(".phone-screen"), signal);
        for (const chip of chips) chip.classList.add("is-playing");
        await landed;
        await play(name, signal, { byItself: names === INTRO });
        for (const chip of chips) chip.classList.remove("is-playing");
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
    start([button.dataset.play], 0, button.closest(".chip"));
  });
  ready.then(() => start(INTRO, INTRO_PAUSE_MS));
}

function isOnScreen(chip) {
  const { left, right, width } = chip.getBoundingClientRect();
  return width > 0 && left >= 0 && right <= innerWidth;
}
