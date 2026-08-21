const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const MOVE_INTERVAL_MS = 120;

const scoreEl = document.getElementById('score');
const highScoreEl = document.getElementById('high-score');
const gameOverEl = document.getElementById('game-over');
const restartBtn = document.getElementById('restart-btn');

let snake, direction, nextDirection, food, score, highScore, paused, gameOver, lastMoveTime;

function loadHighScore() {
  return Number(localStorage.getItem('snake-high-score')) || 0;
}

function saveHighScore(value) {
  localStorage.setItem('snake-high-score', String(value));
}

function randomCell() {
  return Math.floor(Math.random() * TILE_COUNT);
}

function placeFood() {
  let position;
  do {
    position = { x: randomCell(), y: randomCell() };
  } while (snake.some(segment => segment.x === position.x && segment.y === position.y));
  return position;
}

function resetGame() {
  snake = [{ x: 10, y: 10 }];
  direction = { x: 0, y: 0 };
  nextDirection = { x: 0, y: 0 };
  food = placeFood();
  score = 0;
  highScore = loadHighScore();
  paused = false;
  gameOver = false;
  lastMoveTime = 0;
  scoreEl.textContent = score;
  highScoreEl.textContent = highScore;
  gameOverEl.classList.add('hidden');
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * GRID_SIZE, y * GRID_SIZE, GRID_SIZE - 1, GRID_SIZE - 1);
}

function draw() {
  ctx.fillStyle = '#12121c';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawCell(food.x, food.y, '#e53935');

  snake.forEach((segment, index) => {
    drawCell(segment.x, segment.y, index === 0 ? '#81c784' : '#4caf50');
  });
}

function endGame() {
  gameOver = true;
  if (score > highScore) {
    highScore = score;
    saveHighScore(highScore);
    highScoreEl.textContent = highScore;
  }
  gameOverEl.classList.remove('hidden');
}

function update() {
  if (nextDirection.x !== 0 || nextDirection.y !== 0) {
    direction = nextDirection;
  }
  if (direction.x === 0 && direction.y === 0) return;

  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  const hitsWall = head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT;
  const hitsSelf = snake.some(segment => segment.x === head.x && segment.y === head.y);

  if (hitsWall || hitsSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = score;
    food = placeFood();
  } else {
    snake.pop();
  }
}

function gameLoop(timestamp) {
  if (!gameOver) {
    if (!paused && timestamp - lastMoveTime >= MOVE_INTERVAL_MS) {
      lastMoveTime = timestamp;
      update();
      draw();
    }
    requestAnimationFrame(gameLoop);
  }
}

const KEY_DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
};

document.addEventListener('keydown', (event) => {
  if (event.key === ' ') {
    event.preventDefault();
    if (!gameOver) paused = !paused;
    return;
  }

  const wanted = KEY_DIRECTIONS[event.key];
  if (!wanted) return;

  const isOppositeDirection = wanted.x === -direction.x && wanted.y === -direction.y;
  if (!isOppositeDirection) {
    nextDirection = wanted;
  }
});

restartBtn.addEventListener('click', () => {
  resetGame();
  draw();
  requestAnimationFrame(gameLoop);
});

resetGame();
draw();
requestAnimationFrame(gameLoop);
