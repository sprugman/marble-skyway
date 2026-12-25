# Marble Skyway

A 3D rolling-ball obstacle game for phones, tablets and desktop browsers, in the style of Going Balls.

`apple-touch-icon.png` is the Home Screen and browser tab icon. Players get a single file, `index.html`, built from `src/`: plain JavaScript (ES5) and WebGL 1, with no libraries.

## Run it

Open `index.html` in a browser. To try it on a phone or tablet on the same Wi-Fi, serve the folder and open `http://<your computer's IP>:8000` on the device:

    python3 -m http.server 8000

## Controls

- Flick any direction to roll that way. The ball keeps its momentum.
- Flick against the direction of travel to brake. Flick again to reverse.
- Drag with two fingers to pause and look around, and pinch to zoom. **Look around** on the pause screen does the same. With a mouse, drag with the right button.
- Arrow keys or WASD also work. Esc or P pauses.

## Changing it

You need [Node.js](https://nodejs.org). Once, to set up:

    npm install
    npx playwright install chromium

Then edit the files in `src/`, raise the number in `src/version.js`, and:

    npm run build
    npm test

Commit `src/` and the built `index.html` together. GitHub Pages serves `index.html` as it is, so nothing is built on GitHub. `npm run check` tells you if you forgot to build or to raise the version.

The version shows in the corner of the title and pause screens. The game compares that number with the live site when it opens, and changes over by itself on the title screen if the site is newer; the Update button beside it does the same on demand. An update without a raised number won't be picked up.

`AGENTS.md` has a map of the code, the design decisions so far, and the rules that keep saved progress safe.

## Saved progress

Progress is saved on the device, separately for each Home Screen icon and browser. **Move progress** on the title screen copies it as a short code to paste into another copy of the game. Pasting keeps the better of the two saves.
