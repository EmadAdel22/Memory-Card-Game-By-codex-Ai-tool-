const cards = [
  { id: "sun", label: "S", className: "shape-sun" },
  { id: "wave", label: "W", className: "shape-wave" },
  { id: "moon", label: "M", className: "shape-moon" },
  { id: "leaf", label: "L", className: "shape-leaf" },
  { id: "bolt", label: "B", className: "shape-bolt" },
  { id: "gem", label: "G", className: "shape-gem" },
  { id: "flower", label: "F", className: "shape-flower" },
  { id: "ring", label: "R", className: "shape-ring" },
];

const gameBoard = document.querySelector("#gameBoard");
const moveCount = document.querySelector("#moveCount");
const matchedCount = document.querySelector("#matchedCount");
const timer = document.querySelector("#timer");
const restartButton = document.querySelector("#restartButton");
const playAgainButton = document.querySelector("#playAgainButton");
const winModal = document.querySelector("#winModal");
const winSummary = document.querySelector("#winSummary");

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matchedPairs = 0;
let seconds = 0;
let timerId = null;
let hasStarted = false;

function shuffle(array) {
  const shuffled = [...array];

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const randomIndex = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[i]];
  }

  return shuffled;
}

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const remainingSeconds = totalSeconds % 60;

  return `${String(minutes).padStart(2, "0")}:${String(
    remainingSeconds
  ).padStart(2, "0")}`;
}

function startTimer() {
  if (hasStarted) {
    return;
  }

  hasStarted = true;
  timerId = window.setInterval(() => {
    seconds += 1;
    timer.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  window.clearInterval(timerId);
  timerId = null;
}

function updateStats() {
  moveCount.textContent = moves;
  matchedCount.textContent = matchedPairs;
  timer.textContent = formatTime(seconds);
}

function createCard(card, index) {
  const button = document.createElement("button");
  button.className = "card";
  button.type = "button";
  button.dataset.cardId = card.id;
  button.setAttribute("aria-label", "Hidden memory card");
  button.innerHTML = `
    <span class="card-inner">
      <span class="card-face card-back"></span>
      <span class="card-face card-front ${card.className}">
        <span class="card-label">${card.label}</span>
      </span>
    </span>
  `;

  button.addEventListener("click", () => handleCardClick(button));
  button.style.setProperty("--card-order", index);

  return button;
}

function resetTurn() {
  firstCard = null;
  secondCard = null;
  lockBoard = false;
}

function hideUnmatchedCards() {
  window.setTimeout(() => {
    firstCard.classList.remove("is-flipped");
    secondCard.classList.remove("is-flipped");
    firstCard.setAttribute("aria-label", "Hidden memory card");
    secondCard.setAttribute("aria-label", "Hidden memory card");
    resetTurn();
  }, 820);
}

function markMatchedCards() {
  firstCard.classList.add("is-matched");
  secondCard.classList.add("is-matched");
  firstCard.disabled = true;
  secondCard.disabled = true;
  firstCard.setAttribute("aria-label", "Matched card");
  secondCard.setAttribute("aria-label", "Matched card");

  matchedPairs += 1;
  updateStats();
  resetTurn();

  if (matchedPairs === cards.length) {
    finishGame();
  }
}

function evaluateTurn() {
  moves += 1;
  updateStats();

  if (firstCard.dataset.cardId === secondCard.dataset.cardId) {
    markMatchedCards();
    return;
  }

  lockBoard = true;
  hideUnmatchedCards();
}

function handleCardClick(card) {
  if (lockBoard || card === firstCard || card.classList.contains("is-matched")) {
    return;
  }

  startTimer();
  card.classList.add("is-flipped");
  card.setAttribute("aria-label", `Revealed ${card.dataset.cardId} card`);

  if (!firstCard) {
    firstCard = card;
    return;
  }

  secondCard = card;
  evaluateTurn();
}

function finishGame() {
  stopTimer();
  window.setTimeout(() => {
    winSummary.textContent = `You matched all pairs in ${moves} moves and ${formatTime(
      seconds
    )}.`;
    winModal.classList.remove("hidden");
  }, 450);
}

function buildDeck() {
  const deck = shuffle([...cards, ...cards]);
  const fragment = document.createDocumentFragment();

  deck.forEach((card, index) => {
    fragment.appendChild(createCard(card, index));
  });

  gameBoard.replaceChildren(fragment);
}

function resetGame() {
  stopTimer();
  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matchedPairs = 0;
  seconds = 0;
  hasStarted = false;
  winModal.classList.add("hidden");
  updateStats();
  buildDeck();
}

restartButton.addEventListener("click", resetGame);
playAgainButton.addEventListener("click", resetGame);

resetGame();
