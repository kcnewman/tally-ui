import { setUpChipDrift } from "./chip-drift.js";
import { setUpDemo } from "./demo.js";
import { introOver } from "./intro.js";
import { redrawOnHover } from "./logo.js";
import { polyfillPopovers, supportsPopover } from "./popover-fallback.js";
import { setUpPhoneQr } from "./phone-qr.js";
import { setUpRipples, setUpTracker } from "./pointer.js";
import { setUpThemeToggle } from "./theme.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!supportsPopover()) polyfillPopovers();

setUpThemeToggle(document.querySelector(".theme-toggle"), { animate: !reducedMotion });

setUpDemo(document.querySelector(".demo"), document.getElementById("scenes"), introOver(document.querySelector(".headline"), document.querySelector("main")));

setUpPhoneQr(document.getElementById("phone-qr"), document.querySelector(".button-primary"));

setUpChipDrift(document.querySelector(".chips"));

if (!reducedMotion) setUpRipples();
if (finePointer && !reducedMotion) {
  setUpTracker(document.querySelector(".tracker"), document.querySelector(".spotlight"));
  for (const logo of document.querySelectorAll(".logo")) redrawOnHover(logo);
}
