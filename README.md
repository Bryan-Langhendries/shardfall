# Shardfall

A 3D action RPG that runs in the browser. There is no server and nothing to install: `index.html` loads its art from `assets/` and its music and sounds from `audio/`.

Heroes are saved in the player's own browser. They stay as long as the site keeps the same address and the player doesn't clear their browser data, and they don't move to another browser or device.

## Hosting

Serve this folder as a static site. On Render: Static Site, branch `main`, no build command, publish directory `.`

## Changing the game

The readable source is in `src/`. `node build.js` joins it into two pages: `index.html` and `index.web.html`. This site uses the second one, so rename `index.web.html` to `index.html` before you commit. It adds a short code to the file addresses, so a browser never mixes a new page with old files it kept.

To play it locally, run `python3 -m http.server` in this folder and open http://localhost:8000. Opening `index.html` directly doesn't work, because browsers block it from loading the models.

## Credits

The full art, music and sound credits are in the game, in the Esc menu. Keep them there: the models, music and sounds taken from [Flare](https://github.com/flareteam/flare-game) are licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/), which requires credit.
