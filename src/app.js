import { CENTRE, LINES, bingos, drawCard, isCard, newBingoCount, toggleMark } from "./bingo.js";
import { SQUARE_POOL } from "./squares.js";

const STORAGE_KEY = "ufc-bingo:card";

const grid = document.querySelector("#card");
const status = document.querySelector("#status");
const newCardButton = document.querySelector("#new-card");
const confirmNewCardDialog = document.querySelector("#confirm-new-card");
const bingoDialog = document.querySelector("#bingo");
const bingoText = bingoDialog.querySelector(".bingo-text");

// Storage can be missing or throw (private mode, blocked site data); the game still works without it.
function loadCard() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return isCard(saved) ? saved : null;
  } catch {
    return null;
  }
}

function saveCard(card) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(card));
  } catch {
    // Ignore: the Card just won't survive a reload.
  }
}

let card = loadCard() ?? drawCard(SQUARE_POOL);
saveCard(card);

function buildGrid() {
  grid.replaceChildren(
    ...card.squares.map((text, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = index === CENTRE ? "square free" : "square";
      button.dataset.index = index;
      button.textContent = text;
      return button;
    }),
  );
  render();
}

function render() {
  const lines = bingos(card);
  const inBingo = new Set(lines.flatMap((l) => LINES[l]));

  for (const button of grid.children) {
    const index = Number(button.dataset.index);
    button.setAttribute("aria-pressed", String(card.marked[index]));
    button.classList.toggle("in-bingo", inBingo.has(index));
  }

  status.textContent =
    lines.length === 0 ? "No Bingo yet" : `${lines.length} Bingo${lines.length > 1 ? "s" : ""}`;
  status.classList.toggle("has-bingo", lines.length > 0);
}

function celebrate(count) {
  bingoText.textContent = count > 1 ? `BINGO ×${count}!` : "BINGO!";
  if (!bingoDialog.open) bingoDialog.showModal();
  navigator.vibrate?.([200, 100, 200]);
}

grid.addEventListener("click", (event) => {
  const button = event.target.closest(".square");
  if (!button) return;

  const before = card;
  card = toggleMark(card, Number(button.dataset.index));
  saveCard(card);
  render();

  const count = newBingoCount(before, card);
  if (count > 0) celebrate(count);
});

// Not window.confirm(): some browsers (in-app browsers, embedded views) block it and it
// silently returns false.
newCardButton.addEventListener("click", () => {
  confirmNewCardDialog.returnValue = "";
  confirmNewCardDialog.showModal();
});

confirmNewCardDialog.addEventListener("close", () => {
  if (confirmNewCardDialog.returnValue !== "new-card") return;
  card = drawCard(SQUARE_POOL);
  saveCard(card);
  buildGrid();
});

bingoDialog.addEventListener("click", () => bingoDialog.close());

buildGrid();
