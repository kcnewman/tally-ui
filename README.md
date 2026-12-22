# tally-ui

The landing page for Afua from Tally: one screen to join the bot in Telegram.

Plain HTML with Tailwind, built with Vite. No framework, no client JavaScript.

```sh
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in dist/
```

## Logo files

`brand/` holds the logo as outlined SVG (Sage, black, white), for Figma, the bot's profile
picture and anywhere outside the page. To rebuild them after changing the logo: run the dev
server, then from `brand/` run `node logo-measure.mjs > logo-m.json` and
`python3 logo-svg.py ../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-standard-normal.woff2 .`
(needs Playwright and fontTools).
