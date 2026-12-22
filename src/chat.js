import { countUp } from "./count-up.js";

const REPLY_AFTER_MS = 350;
const TYPING_MS = 900;
const NOTICE_READ_AFTER_MS = 650;
const NOTICE_STAYS_MS = 1500;
const NOTICE_MS = 450;
const NOTICE_LEAVES_MS = 520;
const NOTICE_SHADOW_PX = 40;
const SPRING_MS = 900;
const SPRING = springCurve({ damping: 0.82, frequency: 1.6 });

export const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

export function createChat(chat, scenes) {
  const track = document.createElement("div");
  track.className = "chat-track";
  chat.append(track);
  const conversation = { chat, track, offset: 0, startedAt: 0, slide: null };

  return async function play(name, signal) {
    const messages = [...scenes.content.querySelector(`[data-scene="${name}"]`).children].map(prepare);
    for (const message of messages) {
      if (message.classList.contains("notice")) await showNotice(chat.parentElement, message, signal);
      else if (message.classList.contains("from-bot")) await reply(conversation, message, signal);
      else add(conversation, message, () => track.append(message));
    }
  };
}

export function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => (clearTimeout(timer), reject(signal.reason)), { once: true });
  });
}

function prepare(template) {
  const message = template.cloneNode(true);
  const now = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  for (const time of message.querySelectorAll("time")) time.textContent = now;
  return message;
}

async function reply(conversation, message, signal) {
  const { track } = conversation;
  const typing = document.createElement("div");
  typing.className = "chat-message from-bot";
  typing.setAttribute("aria-hidden", "true");
  typing.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>';

  try {
    await wait(REPLY_AFTER_MS, signal);
    add(conversation, typing, () => track.append(typing));
    await wait(TYPING_MS, signal);
  } catch (error) {
    typing.remove();
    throw error;
  }
  add(conversation, message, () => typing.replaceWith(message));
  countAmounts(message);
}

async function showNotice(screen, notice, signal) {
  const hidden = reducedMotion ? { opacity: 0 } : { opacity: 0, transform: "translateY(-1.75rem) scale(0.3, 0.2)" };
  const shown = { opacity: 1, transform: "none" };
  screen.append(notice);
  notice.animate([hidden, shown], { duration: NOTICE_MS, easing: "cubic-bezier(0.2, 0.9, 0.3, 1.1)" });
  try {
    await wait(NOTICE_READ_AFTER_MS, signal);
    notice.classList.add("is-read");
    await wait(NOTICE_STAYS_MS, signal);
  } finally {
    // Like iOS: solid, straight up and out behind the camera pill
    const up = notice.offsetTop + notice.offsetHeight + NOTICE_SHADOW_PX;
    const gone = reducedMotion ? hidden : { opacity: 1, transform: `translateY(${-up}px)` };
    notice.animate([shown, gone], { duration: NOTICE_LEAVES_MS, easing: "cubic-bezier(0.45, 0, 0.35, 1)", fill: "forwards" }).onfinish = () => notice.remove();
  }
}

function countAmounts(message) {
  if (!reducedMotion) for (const amount of message.querySelectorAll("[data-count]")) countUp(amount);
}

function add(conversation, message, change) {
  const { track } = conversation;
  const heightBefore = track.offsetHeight;
  change();
  const rise = track.offsetHeight - heightBefore;

  message.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
  if (!reducedMotion && rise) slide(conversation, rise);
  setTimeout(() => dropHidden(conversation), SPRING_MS);
}

function dropHidden({ chat, track }) {
  const top = chat.getBoundingClientRect().top;
  for (const message of [...track.children]) {
    if (message.getBoundingClientRect().bottom < top) message.remove();
  }
}

function slide(conversation, rise) {
  const from = currentOffset(conversation) + rise;
  conversation.slide?.cancel();
  conversation.slide = conversation.track.animate(
    SPRING.map((progress) => ({ transform: `translateY(${from * (1 - progress)}px)` })),
    { duration: SPRING_MS },
  );
  conversation.offset = from;
  conversation.startedAt = performance.now();
}

function currentOffset({ slide, offset, startedAt }) {
  if (!slide || slide.playState === "finished") return 0;
  const step = Math.min(SPRING.length - 1, Math.round(((performance.now() - startedAt) / SPRING_MS) * (SPRING.length - 1)));
  return offset * (1 - SPRING[step]);
}

function springCurve({ damping, frequency, steps = 60 }) {
  const omega = 2 * Math.PI * frequency;
  const damped = omega * Math.sqrt(1 - damping ** 2);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = (i / steps) * (SPRING_MS / 1000);
    const decay = Math.exp(-damping * omega * t);
    return i === steps ? 1 : 1 - decay * (Math.cos(damped * t) + ((damping * omega) / damped) * Math.sin(damped * t));
  });
}
