# Marble Skyway

A 3D rolling-ball obstacle game for phones, tablets and desktop browsers, in the style of Going Balls.

`apple-touch-icon.png` is the Home Screen and browser tab icon. The whole game is one file, `index.html`: plain JavaScript (ES5) and WebGL 1, with no libraries and no build step.

## Run it

Open `index.html` in a browser. To try it on a phone or tablet on the same Wi-Fi, serve the folder and open `http://<your computer's IP>:8000` on the device:

    python3 -m http.server 8000

## Controls

- Flick any direction to roll that way. The ball keeps its momentum.
- Flick against the direction of travel to brake. Flick again to reverse.
- Arrow keys or WASD also work. Esc or P pauses.

## Finding your way around the code

Everything is in the `<script>` in `index.html`, in this order:

| Section | What it holds |
|---|---|
| `THEMES`, `models`, `SKINS` | Colour worlds, 3D models, ball designs |
| `Builder`, `PIECE` | How track is laid, and one function per kind of track |
| `INTRO`, `PLAN`, `planFor` | When each idea first appears, hand-planned levels 1-6, and the generator for the rest |
| `sidePaths`, `warpPaths` | Side quests and portal bonus worlds |
| `FEEL` | How slippery, sticky or bumpy each surface is |
| `physics` | Ball movement and collisions |
| `step`, `camera`, `render` | Game flow, camera and drawing |

To add a kind of track, write a function in `PIECE`, then give it a first level in `INTRO`.

Raise `VERSION` near the top of the script with every update. It shows in the corner of the title and pause screens, so you can tell which version a device has loaded. The Update button beside it compares that number with the live site and reloads if the site is newer, so an update without a raised number won't be picked up.

Progress is saved on the device, separately for each Home Screen icon and browser. **Move progress** on the title screen copies it as a short code to paste into another copy of the game. Pasting keeps the better of the two saves.
