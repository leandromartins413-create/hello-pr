const EMOJI_POOL = [
  "🐶", "🐱", "🦊", "🐼", "🦁", "🐸", "🐵", "🐷",
  "🐙", "🦄", "🐝", "🦋", "🐢", "🐧", "🦉", "🐳",
  "🐨", "🐯", "🦒", "🐰", "🐮", "🐔", "🦀", "🐬",
  "🦖", "🐺", "🦇", "🦥", "🐌", "🦕", "🐊", "🦩",
];

const board = document.getElementById("board");
const movesEl = document.getElementById("moves");
const timerEl = document.getElementById("timer");
const pairsEl = document.getElementById("pairs");
const restartBtn = document.getElementById("restart");
const difficultySelect = document.getElementById("difficulty");
const winOverlay = document.getElementById("win-overlay");
const winSummary = document.getElementById("win-summary");
const playAgainBtn = document.getElementById("play-again");

let flippedCards = [];
let matchedCount = 0;
let totalPairs = 0;
let moves = 0;
let seconds = 0;
let timerInterval = null;
let lockBoard = false;

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function formatTime(totalSeconds) {
  const m = String(Math.floor(totalSeconds / 60)).padStart(2, "0");
  const s = String(totalSeconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function startTimer() {
  clearInterval(timerInterval);
  seconds = 0;
  timerEl.textContent = formatTime(seconds);
  timerInterval = setInterval(() => {
    seconds++;
    timerEl.textContent = formatTime(seconds);
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

function buildBoard() {
  const cardCount = parseInt(difficultySelect.value, 10);
  totalPairs = cardCount / 2;
  const symbols = shuffle(EMOJI_POOL.slice(0, totalPairs).concat(EMOJI_POOL.slice(0, totalPairs)));
  const shuffled = shuffle(symbols);

  const cols = Math.round(Math.sqrt(cardCount));
  board.style.gridTemplateColumns = `repeat(${cols}, minmax(48px, 80px))`;

  board.innerHTML = "";
  shuffled.forEach((symbol) => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.symbol = symbol;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back">?</div>
        <div class="card-face card-front">${symbol}</div>
      </div>
    `;
    card.addEventListener("click", () => onCardClick(card));
    board.appendChild(card);
  });

  flippedCards = [];
  matchedCount = 0;
  moves = 0;
  lockBoard = false;
  movesEl.textContent = "0";
  pairsEl.textContent = `0/${totalPairs}`;
  winOverlay.classList.add("hidden");
  startTimer();
}

function onCardClick(card) {
  if (lockBoard) return;
  if (card.classList.contains("flipped") || card.classList.contains("matched")) return;
  if (flippedCards.length === 2) return;

  card.classList.add("flipped");
  flippedCards.push(card);

  if (flippedCards.length === 2) {
    moves++;
    movesEl.textContent = String(moves);
    checkMatch();
  }
}

function checkMatch() {
  const [first, second] = flippedCards;
  const isMatch = first.dataset.symbol === second.dataset.symbol;

  if (isMatch) {
    first.classList.add("matched");
    second.classList.add("matched");
    matchedCount++;
    pairsEl.textContent = `${matchedCount}/${totalPairs}`;
    flippedCards = [];

    if (matchedCount === totalPairs) {
      finishGame();
    }
  } else {
    lockBoard = true;
    setTimeout(() => {
      first.classList.remove("flipped");
      second.classList.remove("flipped");
      flippedCards = [];
      lockBoard = false;
    }, 800);
  }
}

function finishGame() {
  stopTimer();
  winSummary.textContent = `${moves} tentativas em ${formatTime(seconds)}.`;
  winOverlay.classList.remove("hidden");
}

restartBtn.addEventListener("click", buildBoard);
playAgainBtn.addEventListener("click", buildBoard);
difficultySelect.addEventListener("change", buildBoard);

buildBoard();
