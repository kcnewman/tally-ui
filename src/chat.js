const TYPING_MS = 1200;
const FADE_MS = 800;
const SPRING_MS = 900;
const SPRING = springCurve({ damping: 0.82, frequency: 1.6 });

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function playChat(chat, script) {
  const track = document.createElement("div");
  track.className = "chat-track";
  chat.append(track);

  const messages = [...script.content.children];
  const conversation = { chat, track, offset: 0, slide: null };

  for (let i = 0; ; i = (i + 1) % messages.length) {
    const message = messages[i].cloneNode(true);
    await wait(Number(message.dataset.pause));
    if (message.hasAttribute("data-typing")) {
      const typing = typingBubble();
      add(conversation, typing, () => track.append(typing));
      await wait(TYPING_MS);
      add(conversation, message, () => typing.replaceWith(message));
    } else {
      add(conversation, message, () => track.append(message));
    }
  }
}

function typingBubble() {
  const message = document.createElement("div");
  message.className = "chat-message from-bot";
  message.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>';
  return message;
}

function add(conversation, message, change) {
  const { chat, track } = conversation;
  const heightBefore = track.offsetHeight;
  change();
  const rise = track.offsetHeight - heightBefore;

  const current = [...track.children].filter((el) => !el.classList.contains("is-leaving")).reverse();
  current.forEach((el, age) => (el.dataset.age = Math.min(age, 2)));
  makeRoom(current, chat.clientHeight, parseFloat(getComputedStyle(track).rowGap));

  message.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
  if (!reducedMotion && rise) slide(conversation, rise);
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

function makeRoom(newestFirst, room, gap) {
  let used = -gap;
  for (const el of newestFirst) {
    used += el.offsetHeight + gap;
    if (used > room && el !== newestFirst[0]) fadeOut(el);
  }
}

function fadeOut(el) {
  el.classList.add("is-leaving");
  setTimeout(() => el.remove(), FADE_MS);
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
