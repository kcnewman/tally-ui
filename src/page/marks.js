import { reducedMotion, wait } from "../motion.js";

const SVG = "http://www.w3.org/2000/svg";
const REACH = 190; // how far the mouse lights marks, in px

const between = (low, high) => low + Math.random() * (high - low);

/** Fills the background with hand-drawn tally groups; now and then one is wiped and counted again. */
export function setUpMarks(pattern) {
  const sheet = pattern.appendChild(document.createElementNS(SVG, "svg"));
  let marks = [];
  let drawn = [0, 0];

  const draw = () => {
    const { clientWidth: width, clientHeight: height } = pattern;
    if (width <= drawn[0] && height <= drawn[1]) return;
    drawn = [width, height];
    const scale = width < 768 ? 0.7 : 1;
    marks = [];
    for (let y = 27; y < height / scale + 40; y += 100) {
      const indent = marks.length && marks.at(-1).indent === 0 ? 120 : 0;
      for (let x = 27 + indent; x < width / scale + 40; x += 240) marks.push(newMark(x + between(-13, 13), y + between(-9, 9), scale, indent));
    }
    sheet.replaceChildren(...marks.map(({ group }) => group));
  };
  draw();
  addEventListener("resize", draw);

  if (!reducedMotion) {
    pattern.animate({ opacity: [0, 1] }, { duration: 1200, easing: "ease-out" });
    keepCounting(pattern, () => marks);
  }
  return {
    light(clientX, clientY) {
      const { left, top } = pattern.getBoundingClientRect();
      for (const { group, x, y } of marks) group.classList.toggle("is-near", Math.hypot(left + x - clientX, top + y - clientY) < REACH);
    },
  };
}

function newMark(x, y, scale, indent) {
  const group = document.createElementNS(SVG, "g");
  group.setAttribute("class", "mark");
  group.setAttribute("transform", `scale(${scale}) translate(${x} ${y}) rotate(${between(-9, 9)})`);
  for (const line of strokes()) {
    const stroke = document.createElementNS(SVG, "path");
    stroke.setAttribute("d", line);
    stroke.setAttribute("pathLength", 1);
    group.append(stroke);
  }
  return { group, x: x * scale, y: y * scale, indent };
}

// Four uprights and the slash, no two alike, around 0,0
const strokes = () => [
  ...[-12, -4, 4, 12].map((x) => `M${x + between(-0.9, 0.9)} ${between(-14.5, -12)}l${between(-1.2, 1.2)} ${between(24.5, 27.5)}`),
  `M${between(-19.5, -17)} ${between(7, 10)}L${between(17, 20)} ${between(-10, -7)}`,
];

async function keepCounting(pattern, marks) {
  for (;;) {
    await wait(between(1500, 3500));
    const { clientWidth: width, clientHeight: height } = pattern;
    const phone = document.querySelector(".phone").getBoundingClientRect();
    // Only where people can see it: on the page, below the fade, not behind the phone
    const seen = marks().filter(({ group, x, y }) => x < width && y < height && y > height * 0.45 && (x < phone.left - 12 || x > phone.right + 12) && !group.getAnimations({ subtree: true }).length);
    if (seen.length) count(seen[Math.floor(Math.random() * seen.length)].group);
  }
}

async function count(group) {
  const rest = getComputedStyle(group).opacity;
  await group.animate({ opacity: [rest, 0] }, { duration: 900, easing: "ease-in-out", fill: "forwards" }).finished;
  const lines = strokes();
  [...group.children].forEach((stroke, i) => {
    stroke.setAttribute("d", lines[i]);
    const delay = i * 480;
    stroke.animate({ strokeDashoffset: [1, 0] }, { duration: i === 4 ? 420 : 300, delay, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "backwards" });
    stroke.animate({ opacity: [0, 1] }, { duration: 1, delay, fill: "backwards" }); // hides the round cap until it draws
  });
  const strength = getComputedStyle(group).getPropertyValue("--counting");
  // A little stronger while it counts, then back into the background
  await group.animate([{ opacity: strength }, { opacity: strength, offset: 0.6 }, { opacity: rest }], { duration: 5000, easing: "ease-in-out" }).finished;
  for (const animation of group.getAnimations()) animation.cancel();
}
