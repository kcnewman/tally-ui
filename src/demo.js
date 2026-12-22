import { createChat, reducedMotion, wait } from "./chat.js";

const INTRO = ["payments", "file", "food"];
const INTRO_PAUSE_MS = 1200;
const FLIGHT_MS = 480;

export function setUpDemo(demo, scenes) {
  const chat = demo.querySelector(".chat");
  const play = createChat(chat, scenes);
  let run = new AbortController();

  const start = async (names, pause) => {
    run.abort();
    run = new AbortController();
    const { signal } = run;
    try {
      for (const name of names) {
        await wait(pause, signal);
        markPlaying(demo, name);
        const chip = demo.querySelector(`.chip[data-play="${name}"]`);
        if (chip && !reducedMotion) {
          sendToPhone(chip.firstElementChild, demo.querySelector(".phone"), chat);
          await wait(FLIGHT_MS, signal);
        }
        await play(name, signal);
      }
    } catch (error) {
      if (!signal.aborted) throw error;
    }
  };

  demo.addEventListener("click", (event) => {
    const button = event.target.closest("[data-play]");
    if (!button) return;
    chat.setAttribute("aria-live", "polite");
    start([button.dataset.play], 0);
  });
  start(INTRO, INTRO_PAUSE_MS);
}

function sendToPhone(icon, phone, chat) {
  const from = icon.getBoundingClientRect();
  const to = chat.getBoundingClientRect();
  const x = to.left + 28 - from.left;
  const y = to.bottom - 48 - from.top;

  const flyer = icon.cloneNode(true);
  flyer.className = "flyer";
  flyer.style.left = `${from.left}px`;
  flyer.style.top = `${from.top}px`;
  document.body.append(flyer);
  flyer.animate(
    [
      { transform: "none" },
      { transform: `translate(${x * 0.45}px, ${Math.min(0, y) - 50}px) scale(1.7) rotate(-14deg)`, offset: 0.45 },
      { transform: `translate(${x}px, ${y}px) scale(0.7)`, opacity: 0.4 },
    ],
    { duration: FLIGHT_MS, easing: "ease-in-out" },
  ).onfinish = () => {
    flyer.remove();
    phone.animate([{ translate: "0" }, { translate: "0 5px" }, { translate: "0" }], { duration: 320, easing: "ease-out" });
  };
}

function markPlaying(demo, name) {
  for (const chip of demo.querySelectorAll(".chip")) chip.classList.toggle("is-playing", chip.dataset.play === name);
}
