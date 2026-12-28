// 404 page: a snake on autopilot eats the page, one word at a time, then falls asleep. Runs once per click.
import { WordBoard, directions } from "./word-board.js";

const boardElement = document.querySelector(".board");
const feedButton = document.querySelector("[data-feed]");
const board = new WordBoard(boardElement.querySelector(".board-cells"), 9, 6);
const menus = [
  ["This", "page", "was", "tasty"],
  ["Error", "404", "with", "salt"],
  ["Lost", "links", "for", "lunch"],
];
const prefersStillness = matchMedia("(prefers-reduced-motion: reduce)");
let menuIndex = 0;
let timer = 0;

function chooseDirection() {
  const head = board.snake[0];
  const target = board.pickups.find((pickup) => pickup.isCorrect);
  const options = Object.values(directions)
    .filter((direction) => direction.x !== -board.direction.x || direction.y !== -board.direction.y)
    .map((direction) => ({ direction, x: head.x + direction.x, y: head.y + direction.y }))
    .filter((option) => option.x >= 0 && option.x < board.columns && option.y >= 0 && option.y < board.rows)
    .filter((option) => !board.snake.some((segment) => segment.x === option.x && segment.y === option.y));
  const distance = (option) => Math.abs(option.x - target.x) + Math.abs(option.y - target.y);
  options.sort((first, second) => distance(first) - distance(second));
  return options[0]?.direction;
}

function fallAsleep() {
  boardElement.classList.add("is-asleep");
  board.eatenWords.unshift(""); // Keep the face visible and push the words into the belly.
  board.render();
  feedButton.disabled = false;
}

function serveMeal() {
  clearTimeout(timer);
  const words = [...menus[menuIndex]];
  menuIndex = (menuIndex + 1) % menus.length;
  boardElement.classList.remove("is-asleep");
  board.reset();
  feedButton.disabled = true;

  if (prefersStillness.matches) {
    board.snake = [7, 6, 5, 4, 3, 2, 1].map((x) => ({ x, y: 3 }));
    board.eatenWords = words.toReversed();
    fallAsleep();
    return;
  }

  board.placePickup(words.shift(), true);
  board.render();
  const takeStep = () => {
    const direction = chooseDirection();
    if (!direction) return fallAsleep();
    board.direction = direction;
    const { pickup } = board.step();
    if (pickup) {
      if (words.length === 0) return fallAsleep();
      board.placePickup(words.shift(), true);
    }
    board.render();
    timer = setTimeout(takeStep, 130);
  };
  timer = setTimeout(takeStep, 500);
}

feedButton.addEventListener("click", serveMeal);
feedButton.hidden = false;
serveMeal();
