# UFC Bingo

Bingo to play on your phone while watching a UFC night. You get a random 5×5 card, tap squares as they happen, and get a big "BINGO!" when you complete a row, column or diagonal.

It's a static site with no build step and no backend. Your card is saved on the phone until you tap **New card**. The words used here (Card, Square, Square Pool, Bingo, ...) are defined in [CONTEXT.md](CONTEXT.md).

## Files

| Path | What it is |
| --- | --- |
| `index.html`, `style.css` | The page |
| `src/app.js` | Wires the page up: drawing, marking, saving, the Bingo message |
| `src/bingo.js` | The game rules, with no DOM or storage |
| `src/squares.js` | The Square Pool |
| `manifest.webmanifest`, `icons/` | "Add to Home Screen" support |
| `test/` | Tests for the rules and the Square Pool |

## Run it locally

The page uses ES modules, so it has to be served over HTTP rather than opened as a file:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000>. To try it on your phone, use your computer's local IP address instead of `localhost`, with both devices on the same Wi-Fi.

## Test

Needs Node 22 or newer. There are no dependencies to install.

```bash
npm test
```

## Edit the Square Pool

Edit `src/squares.js`. Keep each Square to 25 characters or fewer, keep single words to about 10 letters so they don't break mid-word on small phones, and don't name specific fighters. `npm test` checks the length, that there are no duplicates, and that there are enough Squares to fill a Card.

## Deploy to GitHub Pages

1. Push this folder to a GitHub repository.
2. In the repository, go to **Settings → Pages**, choose **Deploy from a branch**, then pick `main` and `/ (root)`.
3. The site is published at `https://<user>.github.io/<repo>/`.
