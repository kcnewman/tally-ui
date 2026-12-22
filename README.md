# tally-ui

The landing page for tally: one screen to join the bot in Telegram.

Static HTML with Tailwind CSS, built with Vite.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in dist/
```

## Layout

- `index.html`: the page and the privacy notice
- `src/style.css`: theme tokens, components and motion
- `src/main.js`: wires up the modules below
  - `chat.js`: plays the chat script (`#chat-script` in index.html) around the phone
  - `word-swap.js`: rotates the highlighted word in the headline
  - `pointer-depth.js`: tilt on mouse move, logo redraw on hover
  - `phone-qr.js`: QR code dialog to open the bot on a phone (desktop)
  - `popover-fallback.js`: privacy notice in browsers without popover
- `brand/`: the logo as outlined SVG (Sage, black, white)
- `public/`: favicon and share image

## Assets

With the dev server running:

```sh
npm run logo   # rebuild brand/*.svg from the font (needs Python fontTools)
npm run og     # rebuild public/og.png
```
