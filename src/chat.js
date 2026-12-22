import { countUp } from "./count-up.js";

const REPLY_AFTER_MS = 350;
const TYPING_MS = 900;
const SMS_READ_AFTER_MS = 700;
const SMS_FOLD_AFTER_MS = 1300;
const FOLD_MS = 550;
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
    for (let i = 0; i < messages.length; i++) {
      const message = messages[i];
      if (message.classList.contains("sms")) await readSms(conversation, message, messages[++i], signal);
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

async function readSms(conversation, sms, card, signal) {
  add(conversation, sms, () => conversation.track.append(sms));
  try {
    await wait(SMS_READ_AFTER_MS, signal);
    sms.classList.add("is-read");
    await wait(SMS_FOLD_AFTER_MS, signal);
  } finally {
    fold(sms, card);
  }
}

function fold(sms, card) {
  const { offsetWidth: width, offsetHeight: height } = sms;
  sms.replaceWith(card);
  countAmounts(card);
  if (reducedMotion) return;

  const timing = { duration: FOLD_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)" };
  card.animate([{ height: `${height}px` }, { height: `${card.offsetHeight}px` }], timing);
  for (const part of card.children) part.animate([{ opacity: 0 }, { opacity: 0, offset: 0.3 }, { opacity: 1 }], timing);

  sms.setAttribute("aria-hidden", "true");
  sms.classList.add("is-folding");
  sms.style.width = `${width}px`;
  card.append(sms);
  sms.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(0.8, 0.4)" }], { ...timing, fill: "forwards" }).onfinish = () => sms.remove();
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
