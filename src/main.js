// The page's script: small touches. The page works without it, apart from the fallback just below.

// Browsers without popover (Safari before 17): open and close the privacy notice here instead.
if (!HTMLElement.prototype.hasOwnProperty("popover")) {
  const notice = document.getElementById("privacy");
  for (const button of document.querySelectorAll("[popovertarget=privacy]"))
    button.addEventListener("click", () => notice.classList.toggle("open", button.getAttribute("popovertargetaction") !== "hide"));
}
// shortcut: ?theme=latte previews the runner-up colours; remove once the colours are final.
const theme = new URLSearchParams(location.search).get("theme");
if (theme) document.documentElement.dataset.theme = theme;

const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;

if (!still && mouse) {
  // Depth: the phone tilts and the chat cards shift as the mouse moves, near cards more than far ones.
  // Sets --mx and --my (-1 to 1 from the centre of the screen); style.css turns them into movement.
  const root = document.documentElement.style;
  let frame = 0;
  addEventListener("pointermove", (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      root.setProperty("--mx", ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
      root.setProperty("--my", ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
    });
  });

  // The logo slash draws itself again on hover (skipping the page-load delay).
  for (const logo of document.querySelectorAll(".logo")) {
    logo.addEventListener("mouseenter", () => {
      for (const a of logo.getAnimations({ subtree: true })) {
        a.currentTime = 600;
        a.play();
      }
    });
  }
}

// The QR on the Try now hover card (computers only, so phones never load the QR code).
const qr = document.getElementById("qr");
if (qr && matchMedia("(pointer: fine)").matches) {
  // shortcut: the bot link is not set yet (href="#"), so this encodes t.me until it is.
  const link = qr.closest(".group").querySelector("a").href;
  const url = link.startsWith("https://t.me/") ? link : "https://t.me/";
  const shown = document.getElementById("qr-link");
  shown.href = url;
  shown.textContent = url.replace("https://", "");
  import("uqr").then(({ renderSVG }) => {
    qr.innerHTML = renderSVG(url, { border: 0, blackColor: "#0c0c0d" });
    qr.firstElementChild.setAttribute("class", "size-full");
  });
}
