const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const pauseBtn = document.getElementById("pauseBtn");

const box = 20;
const gameSpeed = 200; // Increased to 300 for a slower snake

let snake, food, direction, score, game;
let isPaused = false;
let changingDirection = false; 

const eatSound = new Audio("snake-eat_IXuzOr8M.mp3");
const gameOverSound = new Audio("fahhhhh.mp3");

let highScore = localStorage.getItem("highScore") || 0;
document.getElementById("highScore").innerText = highScore;

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * (canvas.width / box)) * box,
        y: Math.floor(Math.random() * (canvas.height / box)) * box
    };
}

function initGame() {
    snake = [
        { x: 200, y: 200 },
        { x: 180, y: 200 },
        { x: 160, y: 200 }
    ];
    
    spawnFood();
    direction = "RIGHT";
    score = 0;
    isPaused = false;
    changingDirection = false;

    document.getElementById("score").innerText = score;
    
    startBtn.disabled = true;
    restartBtn.disabled = false;
    pauseBtn.disabled = false;
    pauseBtn.innerText = "Pause";
}

document.addEventListener("keydown", (event) => {
    if(["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) {
        event.preventDefault();
    }

    if (event.code === "Space") {
        togglePause();
        return;
    }

    if (changingDirection || isPaused) return;

    if (event.key === "ArrowLeft" && direction !== "RIGHT") {
        direction = "LEFT";
        changingDirection = true;
    } else if (event.key === "ArrowUp" && direction !== "DOWN") {
        direction = "UP";
        changingDirection = true;
    } else if (event.key === "ArrowRight" && direction !== "LEFT") {
        direction = "RIGHT";
        changingDirection = true;
    } else if (event.key === "ArrowDown" && direction !== "UP") {
        direction = "DOWN";
        changingDirection = true;
    }
});

function togglePause() {
    if (!snake) return; 

    if (isPaused) {
        game = setInterval(draw, gameSpeed); // Uses the new speed variable
        pauseBtn.innerText = "Pause";
    } else {
        clearInterval(game);
        pauseBtn.innerText = "Resume";
    }
    isPaused = !isPaused;
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? "lime" : "green";
        ctx.fillRect(part.x, part.y, box, box);
        ctx.strokeStyle = "darkgreen";
        ctx.strokeRect(part.x, part.y, box, box); 
    });

    ctx.fillStyle = "red";
    ctx.fillRect(food.x, food.y, box, box);

    let headX = snake[0].x;
    let headY = snake[0].y;

    if (direction === "LEFT") headX -= box;
    if (direction === "UP") headY -= box;
    if (direction === "RIGHT") headX += box;
    if (direction === "DOWN") headY += box;

    if (headX === food.x && headY === food.y) {
        score++;
        document.getElementById("score").innerText = score;

        eatSound.currentTime = 0;
        eatSound.play().catch(() => console.log("Audio not found"));

        spawnFood();
    } else {
        snake.pop(); 
    }

    const newHead = { x: headX, y: headY };

    if (
        headX < 0 || headY < 0 ||
        headX >= canvas.width || headY >= canvas.height ||
        collision(newHead, snake)
    ) {
        clearInterval(game);
        gameOverSound.play().catch(() => console.log("Audio not found"));

        if (score > highScore) {
            highScore = score;
            localStorage.setItem("highScore", highScore);
            document.getElementById("highScore").innerText = highScore;
        }

        restartBtn.disabled = false;
        startBtn.disabled = true;
        pauseBtn.disabled = true;

        setTimeout(() => alert("Game Over! Score: " + score), 10);
        return; 
    }

    snake.unshift(newHead);
    changingDirection = false; 
}

function collision(head, array) {
    return array.some(segment => segment.x === head.x && segment.y === head.y);
}

startBtn.addEventListener("click", () => {
    initGame();
    clearInterval(game); 
    game = setInterval(draw, gameSpeed); // Uses the new speed variable
});

restartBtn.addEventListener("click", () => {
    clearInterval(game);
    initGame();
    game = setInterval(draw, gameSpeed); // Uses the new speed variable
});

pauseBtn.addEventListener("click", togglePause);