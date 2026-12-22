const FALLBACK_URL = "https://t.me/";

export async function renderTryQr(tryNow) {
  const href = tryNow.querySelector(".button-primary").href;
  const url = href.startsWith("https://t.me/") ? href : FALLBACK_URL;

  const link = tryNow.querySelector(".qr-link");
  link.href = url;
  link.textContent = url.replace("https://", "");

  const { renderSVG } = await import("uqr");
  tryNow.querySelector(".qr-code").innerHTML = renderSVG(url, { border: 0, blackColor: "#0c0c0d" });
}
