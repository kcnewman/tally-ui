const TELEGRAM = "https://t.me/";

export function setUpPhoneQr(dialog, tryNowLink) {
  const url = tryNowLink.href.startsWith(TELEGRAM) ? tryNowLink.href : TELEGRAM;
  const link = dialog.querySelector(".qr-link");
  link.href = url;
  link.textContent = url.replace("https://", "");

  const opener = document.querySelector(`[popovertarget="${dialog.id}"]`);
  if (!opener.offsetWidth) return; // phones open Telegram directly
  import("uqr").then(({ renderSVG }) => {
    dialog.querySelector(".qr-code").innerHTML = renderSVG(url, { border: 0, blackColor: "#0c0c0d" });
  });
}
