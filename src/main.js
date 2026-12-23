import { setUpChipDrift } from "./demo/chip-drift.js";
import { setUpDemo } from "./demo/demo.js";
import { reducedMotion } from "./motion.js";
import { playIntro } from "./page/intro.js";
import { setUpLogo } from "./page/logo.js";
import { setUpMarks } from "./page/marks.js";
import { setUpRipples, setUpTracker } from "./page/pointer.js";
import { setUpThemeToggle } from "./page/theme.js";
import { setUpTryButton } from "./page/try-button.js";
import { setUpFaq } from "./popups/faq.js";
import { setUpPopupFocus } from "./popups/focus.js";
import { setUpPhoneQr } from "./popups/phone-qr.js";
import { setUpPopoverFallback } from "./popups/popover-fallback.js";

const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;

setUpPopoverFallback();
setUpPopupFocus();
setUpThemeToggle(document.querySelector(".theme-toggle"));
setUpFaq(document.querySelector(".faq"));
setUpPhoneQr(document.getElementById("phone-qr"), document.querySelector(".try-button"));

const intro = playIntro(document.querySelector(".intro"), document.querySelector("main"));
setUpDemo(document.querySelector(".demo"), document.getElementById("scenes"), intro);
setUpChipDrift(document.querySelector(".chips"));

let marks;
intro.then(() => (marks = setUpMarks(document.querySelector(".pattern"))));

if (!reducedMotion) {
  setUpRipples();
  for (const button of document.querySelectorAll(".try-button")) setUpTryButton(button);
}
if (finePointer && !reducedMotion) {
  setUpTracker(document.querySelector(".tracker"), (x, y) => marks?.light(x, y));
  setUpLogo(document.querySelector("header .logo"));
}
