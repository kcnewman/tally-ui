import { setUpChipDrift } from "./chip-drift.js";
import { setUpDemo } from "./demo.js";
import { setUpFaq } from "./faq.js";
import { introOver } from "./intro.js";
import { redrawOnHover } from "./logo.js";
import { setUpMarks } from "./marks.js";
import { polyfillPopovers, supportsPopover } from "./popover-fallback.js";
import { setUpPhoneQr } from "./phone-qr.js";
import { setUpRipples, setUpTracker } from "./pointer.js";
import { setUpThemeToggle } from "./theme.js";

const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!supportsPopover()) polyfillPopovers();

setUpThemeToggle(document.querySelector(".theme-toggle"), { animate: !reducedMotion });

const intro = introOver(document.querySelector(".intro"), document.querySelector("main"));
setUpDemo(document.querySelector(".demo"), document.getElementById("scenes"), intro);

let marks;
intro.then(() => (marks = setUpMarks(document.querySelector(".pattern"), { animate: !reducedMotion })));

setUpFaq(document.querySelector(".faq"), { animate: !reducedMotion });

setUpPhoneQr(document.getElementById("phone-qr"), document.querySelector(".button-primary"));

setUpChipDrift(document.querySelector(".chips"));

if (!reducedMotion) setUpRipples();
if (finePointer && !reducedMotion) {
  setUpTracker(document.querySelector(".tracker"), (x, y) => marks?.light(x, y));
  redrawOnHover(document.querySelector("header .logo"));
}
