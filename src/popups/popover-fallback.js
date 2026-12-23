/** Opens and closes the popups with a class in browsers without popover support. */
export function setUpPopoverFallback() {
  if (Object.hasOwn(HTMLElement.prototype, "popover")) return;
  for (const button of document.querySelectorAll("[popovertarget]")) {
    const target = document.getElementById(button.getAttribute("popovertarget"));
    const opens = button.getAttribute("popovertargetaction") !== "hide";
    button.addEventListener("click", () => target.classList.toggle("is-open", opens));
  }
}
