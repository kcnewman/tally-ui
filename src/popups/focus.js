/** After a mouse click, Esc would draw the keyboard outline on the button that opened the popup. */
export function setUpPopupFocus() {
  for (const opener of document.querySelectorAll('[popovertarget]:not([popovertargetaction="hide"])')) {
    let clicked = false;
    opener.addEventListener("click", ({ detail }) => (clicked = detail > 0)); // 0 when opened with the keyboard
    const letGo = ({ newState }) => newState === "closed" && clicked && opener.blur();
    const popup = document.getElementById(opener.getAttribute("popovertarget"));
    for (const type of ["beforetoggle", "toggle"]) popup.addEventListener(type, letGo);
  }
}
