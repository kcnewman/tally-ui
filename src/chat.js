const TYPING_MS = 1100;
const READ_MS = 2600;
const VISIBLE = 3;
const LEAVE_MS = 500;
const SHIFT_MS = 550;
const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function playChat(chat, script) {
  const messages = [...script.content.children];
  for (let i = 0; ; i = (i + 1) % messages.length) {
    const message = messages[i].cloneNode(true);
    if (message.classList.contains("from-bot")) {
      const typing = typingBubble();
      update(chat, () => chat.append(typing));
      enter(typing);
      await wait(TYPING_MS);
      update(chat, () => typing.replaceWith(message));
    } else {
      update(chat, () => chat.append(message));
    }
    enter(message);
    await wait(READ_MS);
  }
}

function typingBubble() {
  const message = document.createElement("div");
  message.className = "chat-message from-bot";
  message.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>';
  return message;
}

function update(chat, change) {
  const before = new Map([...chat.children].map((el) => [el, el.getBoundingClientRect().top]));
  change();
  const current = [...chat.children].filter((el) => !el.classList.contains("is-leaving")).reverse();
  current.forEach((el, age) => {
    el.dataset.age = age;
    if (age >= VISIBLE) leave(el);
  });
  if (reducedMotion) return;
  for (const [el, top] of before) {
    const shift = top - el.getBoundingClientRect().top;
    if (el.isConnected && shift) {
      el.animate([{ transform: `translateY(${shift}px)` }, { transform: "none" }], { duration: SHIFT_MS, easing: EASE });
    }
  }
}

function enter(el) {
  const from = reducedMotion ? { opacity: 0 } : { opacity: 0, transform: "translateY(14px) scale(0.94)" };
  el.animate([from, { opacity: 1, transform: "none" }], { duration: 450, easing: EASE });
}

function leave(el) {
  el.classList.add("is-leaving");
  setTimeout(() => el.remove(), LEAVE_MS);
}
