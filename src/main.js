import { playConversation } from "./chat.js";
import { polyfillPopovers, supportsPopover } from "./popover-fallback.js";
import { followPointer, redrawOnHover } from "./pointer-depth.js";
import { setUpPhoneQr } from "./phone-qr.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!supportsPopover()) polyfillPopovers();

for (const chat of document.querySelectorAll(".chat")) playConversation(chat);

setUpPhoneQr(document.getElementById("phone-qr"), document.querySelector(".button-primary"));

if (finePointer && !reducedMotion) {
  followPointer();
  for (const logo of document.querySelectorAll(".logo")) redrawOnHover(logo);
}
