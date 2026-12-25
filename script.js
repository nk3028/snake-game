
const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");

const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("high-score");
const timeElement = document.getElementById("time");
const messageElement = document.getElementById("message");
const restartButton = document.getElementById("restart");

const CELL = 25;
const COLS = canvas.width / CELL;
const ROWS = canvas.height / CELL;

let snake;
let food;
let direction;
let nextDirection;

let score = 0;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;

let running = false;
let gameOver = false;

let startTime = 0;
let timerInterval = null;
let gameInterval = null;

highScoreElement.textContent = highScore;

// INITIALIZE GAME

function initializeGame() {

    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 },
        { x: 7, y: 10 },
        { x: 6, y: 10 }
    ];

    direction = { x: 1, y: 0 };
    nextDirection = { x: 1, y: 0 };

    score = 0;

    scoreElement.textContent = score;
    timeElement.textContent = "00:00";

    running = false;
    gameOver = false;

    clearInterval(gameInterval);
    clearInterval(timerInterval);

    createFood();

    messageElement.style.display = "block";
    messageElement.textContent = "Press any key to start.";

    drawGame();
}

// CREATE FOOD

function createFood() {

    do {
        food = {
            x: Math.floor(Math.random() * COLS),
            y: Math.floor(Math.random() * ROWS)
        };
    } while (
        snake.some(
            segment =>
                segment.x === food.x &&
                segment.y === food.y
        )
    );
}

// DRAW GRID

function drawGrid() {

    ctx.strokeStyle = "rgba(190, 190, 190, 0.25)";
    ctx.lineWidth = 1;

    for (let x = 0; x <= canvas.width; x += CELL) {

        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
    }

    for (let y = 0; y <= canvas.height; y += CELL) {

        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
    }
}

// DRAW SNAKE

function drawSnake() {

    snake.forEach((segment, index) => {

        ctx.fillStyle = index === 0 ? "#ff75ec" : "#ffffff";

        ctx.shadowColor = "#bd4cff";
        ctx.shadowBlur = 8;

        ctx.fillRect(
            segment.x * CELL + 2,
            segment.y * CELL + 2,
            CELL - 4,
            CELL - 4
        );
    });

    ctx.shadowBlur = 0;
}

// DRAW FOOD

function drawFood() {

    ctx.fillStyle = "#ff4b65";
    ctx.shadowColor = "#ff4b65";
    ctx.shadowBlur = 15;

    ctx.fillRect(
        food.x * CELL + 3,
        food.y * CELL + 3,
        CELL - 6,
        CELL - 6
    );

    ctx.shadowBlur = 0;
}

// DRAW GAME

function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#080808";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawGrid();
    drawFood();
    drawSnake();
}

// START GAME

function startGame() {

    if (running || gameOver) return;

    running = true;
    startTime = Date.now();

    messageElement.style.display = "none";

    gameInterval = setInterval(updateGame, 110);

    timerInterval = setInterval(updateTimer, 1000);
}

// UPDATE TIMER

function updateTimer() {

    if (!running) return;

    const seconds = Math.floor(
        (Date.now() - startTime) / 1000
    );

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    timeElement.textContent =
        String(minutes).padStart(2, "0") +
        ":" +
        String(remainingSeconds).padStart(2, "0");
}

// UPDATE GAME

function updateGame() {

    direction = { ...nextDirection };

    const head = {
        x: snake[0].x + direction.x,
        y: snake[0].y + direction.y
    };

    const ateFood =
        head.x === food.x &&
        head.y === food.y;

    // WALL COLLISION

    if (
        head.x < 0 ||
        head.x >= COLS ||
        head.y < 0 ||
        head.y >= ROWS
    ) {
        endGame();
        return;
    }

    // SELF COLLISION

    const bodyToCheck = ateFood ? snake : snake.slice(0, -1);

    if (
        bodyToCheck.some(
            segment =>
                segment.x === head.x &&
                segment.y === head.y
        )
    ) {
        endGame();
        return;
    }

    snake.unshift(head);

    // FOOD COLLECTION

    if (ateFood) {

        score += 10;
        scoreElement.textContent = score;

        if (score > highScore) {

            highScore = score;

            localStorage.setItem(
                "snakeHighScore",
                highScore
            );

            highScoreElement.textContent = highScore;
        }

        createFood();

    } else {

        snake.pop();
    }

    drawGame();
}

// GAME OVER

function endGame() {

    running = false;
    gameOver = true;

    clearInterval(gameInterval);
    clearInterval(timerInterval);

    messageElement.style.display = "block";
    messageElement.textContent = "Game Over! Press Restart.";
}

// KEYBOARD CONTROLS

document.addEventListener("keydown", (event) => {

    const key = event.key.toLowerCase();

    const controls = [
        "arrowup",
        "arrowdown",
        "arrowleft",
        "arrowright",
        "w",
        "a",
        "s",
        "d"
    ];

    if (controls.includes(key)) {
        event.preventDefault();
    }

    if (!running && !gameOver) {

        if (key === "arrowup" || key === "w") {
            nextDirection = { x: 0, y: -1 };
        }

        if (key === "arrowdown" || key === "s") {
            nextDirection = { x: 0, y: 1 };
        }

        if (key === "arrowleft" || key === "a") {
            nextDirection = { x: -1, y: 0 };
        }

        if (key === "arrowright" || key === "d") {
            nextDirection = { x: 1, y: 0 };
        }

        startGame();
        return;
    }

    if (!running || gameOver) return;

    // PREVENT REVERSE MOVEMENT

    if (
        (key === "arrowup" || key === "w") &&
        direction.y !== 1
    ) {
        nextDirection = { x: 0, y: -1 };
    }

    else if (
        (key === "arrowdown" || key === "s") &&
        direction.y !== -1
    ) {
        nextDirection = { x: 0, y: 1 };
    }

    else if (
        (key === "arrowleft" || key === "a") &&
        direction.x !== 1
    ) {
        nextDirection = { x: -1, y: 0 };
    }

    else if (
        (key === "arrowright" || key === "d") &&
        direction.x !== -1
    ) {
        nextDirection = { x: 1, y: 0 };
    }
});

// RESTART GAME

restartButton.addEventListener("click", () => {

    initializeGame();

});

// START INITIAL GAME

initializeGame();
