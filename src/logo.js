export function redrawOnHover(logo) {
  logo.addEventListener("mouseenter", () => {
    for (const animation of logo.getAnimations({ subtree: true })) {
      animation.currentTime = animation.effect.getTiming().delay;
      animation.play();
    }
  });
}
