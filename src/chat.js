const TYPING_MS = 900;
const STEP_MS = 1600;
const HOLD_MS = 4000;
const CLEAR_MS = 600;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function playConversation(chat) {
  const messages = [...chat.querySelectorAll(".chat-message")];
  chat.classList.add("is-live");

  for (;;) {
    for (const message of messages) {
      if (message.querySelector(".typing")) {
        message.classList.add("is-typing");
        await wait(TYPING_MS);
        message.classList.remove("is-typing");
      }
      message.classList.add("is-shown");
      await wait(STEP_MS);
    }
    await wait(HOLD_MS);
    for (const message of messages) message.classList.remove("is-shown");
    await wait(CLEAR_MS);
  }
}
