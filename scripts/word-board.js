// A small DOM word board: a snake on a grid whose edges wrap. Shared by the home page demo and the 404 page.

export const directions = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const arabicMarks = /[\u064B-\u065F\u0670\u06D6-\u06ED]/g;

export class WordBoard {
  constructor(container, columns, rows) {
    this.columns = columns;
    this.rows = rows;
    container.style.setProperty("--columns", columns);
    this.cells = Array.from({ length: columns * rows }, () => {
      const cell = document.createElement("div");
      cell.className = "cell";
      return cell;
    });
    container.replaceChildren(...this.cells);
    this.reset();
  }

  reset() {
    const middleRow = Math.floor(this.rows / 2);
    this.snake = [2, 1, 0].map((x) => ({ x, y: middleRow }));
    this.direction = directions.right;
    this.turnQueue = [];
    this.pickups = [];
    this.eatenWords = [];
  }

  turn(direction) {
    const lastDirection = this.turnQueue.at(-1) ?? this.direction;
    const isSameAxis = direction.x * lastDirection.x + direction.y * lastDirection.y !== 0;
    if (!isSameAxis && this.turnQueue.length < 2) this.turnQueue.push(direction);
  }

  // Moves one cell. Returns { crashed } or { pickup }, where pickup is what the head landed on, if anything.
  step() {
    this.direction = this.turnQueue.shift() ?? this.direction;
    const head = {
      x: (this.snake[0].x + this.direction.x + this.columns) % this.columns,
      y: (this.snake[0].y + this.direction.y + this.rows) % this.rows,
    };
    const pickup = this.pickups.find((candidate) => isSamePosition(candidate, head));
    const isGrowing = pickup?.isCorrect ?? false;
    const obstacles = isGrowing ? this.snake : this.snake.slice(0, -1);
    if (obstacles.some((segment) => isSamePosition(segment, head))) return { crashed: true };

    this.snake.unshift(head);
    if (isGrowing) {
      this.eatenWords.unshift(pickup.word);
    } else {
      this.snake.pop();
    }
    if (pickup) this.pickups = this.pickups.filter((candidate) => candidate !== pickup);
    return { crashed: false, pickup };
  }

  placePickup(word, isCorrect) {
    const head = this.snake[0];
    const openCells = [];
    for (let y = 0; y < this.rows; y += 1) {
      for (let x = 0; x < this.columns; x += 1) {
        const position = { x, y };
        const isTaken = [...this.snake, ...this.pickups].some((taken) => isSamePosition(taken, position));
        const isTooClose = Math.abs(x - head.x) + Math.abs(y - head.y) < 3;
        if (!isTaken && !isTooClose) openCells.push(position);
      }
    }
    if (openCells.length === 0) return;
    this.pickups.push({ ...openCells[Math.floor(Math.random() * openCells.length)], word, isCorrect });
  }

  render(language = "en") {
    for (const cell of this.cells) {
      cell.className = "cell";
      cell.textContent = "";
    }
    for (const pickup of this.pickups) {
      this.paint(pickup, `is-pickup ${pickup.isCorrect ? "is-correct" : "is-trap"}`, pickup.word, language);
    }
    this.snake.forEach((segment, index) => {
      const role = index === 0 ? "is-head" : index === this.snake.length - 1 ? "is-tail" : "is-body";
      this.paint(segment, role, this.eatenWords[index] ?? "", language);
    });
  }

  paint(position, roles, word, language) {
    const cell = this.cells[position.y * this.columns + position.x];
    cell.className = `cell ${roles}${word ? "" : " is-empty"}`;
    cell.lang = language;
    cell.style.setProperty("--length", Math.max(word.replace(arabicMarks, "").length, 1));
    cell.textContent = word;
  }
}

function isSamePosition(first, second) {
  return first.x === second.x && first.y === second.y;
}
