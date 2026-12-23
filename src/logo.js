/** On hover the two l's land one after the other, then the stroke crosses them. */
export function redrawOnHover(logo) {
  const letters = logo.querySelectorAll(".logo-ll span");
  const strokes = logo.querySelectorAll(".logo-ll path");
  let crossing;

  logo.addEventListener("mouseenter", () => {
    if (crossing?.playState === "running") return;
    letters.forEach((letter, i) => {
      const timing = { delay: i * 150, fill: "backwards" };
      letter.animate({ transform: ["translateY(-0.7em)", "none"] }, { ...timing, duration: 420, easing: "cubic-bezier(0.3, 1.5, 0.5, 1)" });
      letter.animate({ opacity: [0, 1] }, { ...timing, duration: 140 });
    });
    for (const stroke of strokes) {
      stroke.animate({ opacity: [0, 1] }, { duration: 1, delay: 560, fill: "backwards" }); // hides the round cap until it draws
      crossing = stroke.animate({ strokeDashoffset: [1, 0] }, { duration: 380, delay: 560, easing: "cubic-bezier(0.6, 0, 0.3, 1)", fill: "backwards" });
    }
  });
}
