import { createChat, wait } from "./chat.js";

const INTRO = ["payments", "file", "food"];
const INTRO_PAUSE_MS = 1200;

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

function markPlaying(demo, name) {
  for (const chip of demo.querySelectorAll(".chip")) chip.classList.toggle("is-playing", chip.dataset.play === name);
}
