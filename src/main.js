import { playChat } from "./chat.js";
import { polyfillPopovers, supportsPopover } from "./popover-fallback.js";
import { followPointer, redrawOnHover } from "./pointer-depth.js";
import { setUpPhoneQr } from "./phone-qr.js";
import { rotateWords } from "./word-swap.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!supportsPopover()) polyfillPopovers();

const chatScript = document.getElementById("chat-script");
for (const chat of document.querySelectorAll(".chat")) playChat(chat, chatScript);
for (const words of document.querySelectorAll(".word-swap")) rotateWords(words);

setUpPhoneQr(document.getElementById("phone-qr"), document.querySelector(".button-primary"));

if (finePointer && !reducedMotion) {
  followPointer();
  for (const logo of document.querySelectorAll(".logo")) redrawOnHover(logo);
}
