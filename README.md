# Santa Shuffle

Secret Santa in a snow globe. Put every name in and give it a shake.

Live at [santashuffle.co.uk](https://santashuffle.co.uk). Free, no sign-up, no emails.

## What it does

- Three steps: the names, a budget, then the links.
- Each person gets a private link that shows only who they are buying for.
- Two people can be kept apart, so nobody draws their other half.
- The budget shapes the gift ideas.
- Bad Santa is the other game, for the office party: open a gift, or steal one.
- It speaks six languages: English, German, Spanish, French, Italian and Romanian.

## How it is put together

Plain HTML, CSS and JavaScript. No framework.

- `app.js` runs the draw, the private links, the reveal and the gift ideas.
- `globe.js` draws the snow globe with three.js.
- `i18n.js` holds the six languages, bundled into one file.
- `styles.css` is all of the styling.
- `vendor/` is GSAP 3.13.0, under GreenSock's own licence.

The draw travels in the links themselves. The names you type, and who buys for whom, are never sent to a server.

Gift ideas with a photo and a price come from a small service on the server that asks Amazon. That service is not in this repo.

## Running it

Point any static server at this folder and open it.

## About this repo

This is the site as it is served, uploaded on 14 December 2026. Designed by Tiberiu Capsali and built with Claude Code.
