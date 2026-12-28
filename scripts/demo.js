// Playable sample on the home page. Scoring matches Assets/Scripts/Core/ScoreCalculator.cs.
import { WordBoard, directions } from "./word-board.js";

const tracks = {
  bible: {
    language: "en",
    words: ["Trust", "in", "the", "LORD", "with", "all", "your", "heart"],
    decoys: ["word", "many", "time", "make", "first", "water", "day", "find", "place", "know"],
  },
  quran: {
    language: "ar",
    words: ["اللَّهُ", "لَا", "إِلَٰهَ", "إِلَّا", "هُوَ", "الْحَيُّ", "الْقَيُّومُ"],
    decoys: ["قَوْمِ", "بَيْنَ", "كَيْفَ", "نَحْنُ", "يَوْمَ", "خَيْرٌ", "عِنْدَ", "قَبْلُ"],
  },
  anthem: {
    language: "en",
    words: ["O", "say", "can", "you", "see", "by", "the", "dawn's", "early", "light"],
    decoys: ["star", "hand", "land", "over", "house", "days", "river", "north", "people", "gave"],
  },
};
const decoyCount = 4;
const slowestStep = 300;
const fastestStep = 190;

const demo = document.querySelector(".demo");
const boardElement = demo.querySelector(".board");
const overlay = demo.querySelector(".board-overlay");
const overlayText = overlay.querySelector("p");
const startButton = overlay.querySelector("button");
const phraseElement = demo.querySelector(".phrase");
const scoreElement = demo.querySelector(".demo-score");
const announcer = demo.querySelector("[role=status]");
const hintsCheckbox = demo.querySelector("[name=hints]");
const board = new WordBoard(demo.querySelector(".board-cells"), 9, 9);

let track = tracks.bible;
let state = "ready"; // ready, playing, paused, finished
let nextWordIndex = 0;
let score = 0;
let correctStreak = 0;
let wrongStreak = 0;
let timer = 0;

function spawnPickups() {
  const target = track.words[nextWordIndex];
  board.pickups = [];
  board.placePickup(target, true);
  const decoys = track.decoys.toSorted(() => Math.random() - 0.5).slice(0, decoyCount);
  for (const decoy of decoys) board.placePickup(decoy, false);
}

function renderPhrase() {
  phraseElement.lang = track.language;
  phraseElement.dir = track.language === "ar" ? "rtl" : "ltr";
  phraseElement.replaceChildren(
    ...track.words.flatMap((word, index) => {
      const span = document.createElement("span");
      span.textContent = word;
      if (index < nextWordIndex) span.className = "is-done";
      if (index === nextWordIndex) span.className = "is-next";
      return [span, " "];
    }),
  );
}

function render() {
  board.render(track.language);
  renderPhrase();
  scoreElement.textContent = `Score ${score}`;
}

function resetRun() {
  board.reset();
  nextWordIndex = 0;
  score = 0;
  correctStreak = 0;
  wrongStreak = 0;
  spawnPickups();
  render();
}

function showOverlay(message, buttonLabel) {
  overlayText.textContent = message;
  startButton.textContent = buttonLabel;
  overlay.hidden = false;
  boardElement.classList.remove("is-playing");
}

function stopWith(nextState, message, buttonLabel) {
  clearTimeout(timer);
  state = nextState;
  showOverlay(message, buttonLabel);
  announcer.textContent = message;
}

function play() {
  if (state === "finished") resetRun();
  state = "playing";
  overlay.hidden = true;
  boardElement.classList.add("is-playing");
  boardElement.focus({ preventScroll: true });
  scheduleStep();
}

function pause() {
  if (state === "playing") stopWith("paused", "Paused", "Keep going");
}

function scheduleStep() {
  clearTimeout(timer);
  timer = setTimeout(advance, Math.max(fastestStep, slowestStep - nextWordIndex * 12));
}

function advance() {
  const { crashed, pickup } = board.step();
  if (crashed) {
    stopWith("finished", `The snake bit itself. ${score} points.`, "Try again");
    return;
  }
  if (pickup?.isCorrect) {
    wrongStreak = 0;
    correctStreak += 1;
    score += (10 + 5 * (correctStreak - 1)) * Math.max(1, board.pickups.length);
    nextWordIndex += 1;
    if (nextWordIndex === track.words.length) {
      board.pickups = [];
      render();
      stopWith("finished", `Word for word. ${score} points.`, "Play again");
      return;
    }
    spawnPickups();
  } else if (pickup) {
    correctStreak = 0;
    wrongStreak += 1;
    score = Math.max(0, score - Math.max(1, 8 - (wrongStreak - 1) * 3));
    if (board.snake.length > 2) board.snake.pop();
    spawnPickups();
  }
  render();
  scheduleStep();
}

const keyDirections = {
  ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
  KeyW: "up", KeyS: "down", KeyA: "left", KeyD: "right",
};

boardElement.addEventListener("keydown", (event) => {
  if (event.target !== boardElement || event.ctrlKey || event.metaKey || event.altKey) return;
  const directionName = keyDirections[event.code];
  if (directionName && state === "playing") {
    event.preventDefault();
    board.turn(directions[directionName]);
  } else if (event.code === "Space") {
    event.preventDefault();
    if (state === "playing") pause();
    else play();
  } else if (event.code === "Escape") {
    pause();
  }
});

// Swipe: every 24 px of travel counts as a turn, so one drag can steer several times.
let swipeOrigin = null;
boardElement.addEventListener("pointerdown", (event) => {
  if (state === "playing") swipeOrigin = { x: event.clientX, y: event.clientY };
});
boardElement.addEventListener("pointermove", (event) => {
  if (!swipeOrigin || state !== "playing") return;
  const horizontal = event.clientX - swipeOrigin.x;
  const vertical = event.clientY - swipeOrigin.y;
  if (Math.max(Math.abs(horizontal), Math.abs(vertical)) < 24) return;
  if (Math.abs(horizontal) > Math.abs(vertical)) board.turn(horizontal > 0 ? directions.right : directions.left);
  else board.turn(vertical > 0 ? directions.down : directions.up);
  swipeOrigin = { x: event.clientX, y: event.clientY };
});
for (const eventName of ["pointerup", "pointercancel"]) {
  window.addEventListener(eventName, () => { swipeOrigin = null; });
}

startButton.addEventListener("click", play);
demo.querySelector(".steer-pad").addEventListener("click", (event) => {
  const directionName = event.target.closest("button")?.dataset.direction;
  if (directionName && state === "playing") board.turn(directions[directionName]);
});
demo.querySelector(".track-picker").addEventListener("change", (event) => {
  clearTimeout(timer);
  track = tracks[event.target.value];
  state = "ready";
  resetRun();
  showOverlay("Eat the words in order", "Play");
});
hintsCheckbox.addEventListener("change", () => boardElement.classList.toggle("has-hints", hintsCheckbox.checked));
document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
new IntersectionObserver(([entry]) => { if (!entry.isIntersecting) pause(); }).observe(boardElement);

boardElement.classList.toggle("has-hints", hintsCheckbox.checked);
demo.querySelector(`[value="bible"]`).checked = true;
resetRun();
