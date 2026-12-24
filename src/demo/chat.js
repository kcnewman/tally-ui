import { reducedMotion, wait } from "../motion.js";
import { countUp } from "./count-up.js";
import { tap, typeOut } from "./message-box.js";
import { showNotice } from "./notice.js";
import { createSlide } from "./spring.js";

const REPLY_AFTER_MS = 350;
const TYPING_MS = 900;
const READ_MS = 1300;
const SLOW_TAP_MS = 1100;
const READING_PX = 24;

const SENT_STAMP = '<span class="bubble-time"><time></time><svg aria-hidden="true"><use href="#tick" /></svg></span>';
const NOTICE_HEADER =
  '<svg class="icon" aria-hidden="true"><use href="#icon-message" /></svg><p class="notice-from"><b>MobileMoney</b><span>now</span></p>';

/** Returns a function that plays one scene from the scenes template in the chat. */
export function createChat(chat, scenes) {
  const screen = chat.parentElement;
  const track = document.createElement("div");
  track.className = "chat-track";
  const history = document.createElement("div");
  history.className = "chat-history";
  history.tabIndex = 0; // so the arrow keys can scroll it
  history.append(track);
  chat.append(history);
  const slideUp = createSlide(track);

  const scrolledUp = () => -history.scrollTop; // the list is reversed: 0 is the newest message
  const toNewest = (rise = 0) => {
    const distance = scrolledUp() + rise;
    history.scrollTop = 0;
    if (!reducedMotion && distance) slideUp(distance);
  };

  const show = (message, placeholder) => {
    const heightBefore = track.offsetHeight;
    if (placeholder) placeholder.replaceWith(message);
    else track.append(message);
    const rise = track.offsetHeight - heightBefore;

    message.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    // Someone reading older messages keeps their place
    if (scrolledUp() > READING_PX) history.scrollTop -= rise;
    else toNewest(rise);
  };

  const reply = async (message, signal) => {
    const typing = createTyping();
    try {
      await wait(REPLY_AFTER_MS, signal);
      show(typing);
      await Promise.all([wait(TYPING_MS, signal), cediSign()]);
      signal.throwIfAborted();
    } catch (error) {
      typing.remove();
      throw error;
    }
    show(message, typing);
    if (!reducedMotion) for (const amount of message.querySelectorAll("[data-count]")) countUp(amount);
  };

  const send = async (message, signal, { byItself }) => {
    if (message.hasAttribute("data-typed") && !reducedMotion) {
      if (byItself) await tap(track.querySelector(".chat-message:last-child > .bubble-action"), signal, SLOW_TAP_MS);
      await typeOut(screen.querySelector(".chat-input"), message.querySelector(".bubble").firstChild.textContent, signal);
    }
    show(message);
  };

  return async function play(name, signal, options) {
    if (!options.byItself) toNewest();
    const messages = [...scenes.content.querySelector(`[data-scene="${name}"]`).children].map(prepare);
    for (const message of messages) {
      const fromBot = message.classList.contains("from-bot");
      // Time to read the last message before the next thing happens; replies bring their own pause
      if (message !== messages[0] && !fromBot) await wait(READ_MS, signal);
      if (fromBot) await reply(message, signal);
      else if (message.classList.contains("notice")) await showNotice(screen, message, signal);
      else await send(message, signal, options);
    }
  };
}

/** Copies a message from the template and adds what every message of its kind has. */
function prepare(template) {
  const message = template.cloneNode(true);
  if (message.classList.contains("notice")) message.insertAdjacentHTML("afterbegin", NOTICE_HEADER);
  // Right after the text, so a reaction stays last
  message.querySelector(".bubble-mine")?.firstChild.after(document.createRange().createContextualFragment(SENT_STAMP));

  const now = new Date().toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const botNow = now.replace(/\s/, "").toLowerCase();
  for (const time of message.querySelectorAll("time")) time.textContent = message.classList.contains("from-bot") ? botNow : now;
  return message;
}

/** The cedi sign has its own font file; tally keeps typing until it is here, so amounts never change shape. */
function cediSign() {
  return document.fonts.load('1em "Bricolage Grotesque Variable"', "₵").catch(() => {});
}

function createTyping() {
  const typing = document.createElement("div");
  typing.className = "chat-message from-bot";
  typing.setAttribute("aria-hidden", "true");
  typing.innerHTML = '<div class="typing"><i></i><i></i><i></i></div>';
  return typing;
}
