/** Counts the marks and draws the line again on hover, press or keyboard focus. */
export function setUpTryButton(button) {
  const replay = () => {
    const parts = button.getAnimations({ subtree: true }).filter((animation) => animation instanceof CSSAnimation);
    if (parts.some(({ playState }) => playState === "running")) return;
    const start = Math.min(...parts.map(({ effect }) => effect.getTiming().delay));
    for (const part of parts) {
      part.currentTime = start;
      part.play();
    }
  };

  button.addEventListener("pointerenter", ({ pointerType }) => pointerType === "mouse" && replay());
  button.addEventListener("pointerdown", replay);
  button.addEventListener("focus", () => button.matches(":focus-visible") && replay());
}
