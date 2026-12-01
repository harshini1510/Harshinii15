
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const instructionScreen = document.getElementById("instructionScreen");
const gameScreen = document.getElementById("gameScreen");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");

const scoreDisplay = document.getElementById("score");
const levelDisplay = document.getElementById("level");
const targetDisplay = document.getElementById("target");
const timeDisplay = document.getElementById("time");
const livesDisplay = document.getElementById("lives");

const messageOverlay = document.getElementById("messageOverlay");
const messageTitle = document.getElementById("messageTitle");
const messageText = document.getElementById("messageText");

// Level targets
const levelTargets = [10, 15, 20];

// Difficulty settings
const difficulty = [
    {
        goldenSpawn: 55,
        redSpawn: 95,
        goldenSpeed: 3,
        redSpeed: 3.5
    },
    {
        goldenSpawn: 40,
        redSpawn: 75,
        goldenSpeed: 4,
        redSpeed: 4.5
    },
    {
        goldenSpawn: 25,
        redSpawn: 40,
        goldenSpeed: 5,
        redSpeed: 5.5
    }
];

// Player
const player = {
    x: 170,
    y: 455,
    width: 60,
    height: 25,
    speed: 7
};

// Obstacles
const obstacles = [
    { x: 90, y: 250, width: 45, height: 8 },
    { x: 265, y: 350, width: 45, height: 8 }
];

// Game variables
let score = 0;
let level = 1;
let levelScore = 0;
let lives = 3;
let time = 60;

let goldenBalls = [];
let redBalls = [];

let frame = 0;

let gameRunning = false;
let gameEnded = false;

let timerInterval = null;
let transitionTimeout = null;
let animationId = null;

// Keyboard controls
const keys = {
    left: false,
    right: false
};

document.addEventListener("keydown", function(event) {

    if (
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
    ) {
        event.preventDefault();
    }

    if (
        event.key === "ArrowLeft" ||
        event.key.toLowerCase() === "a"
    ) {
        keys.left = true;
    }

    if (
        event.key === "ArrowRight" ||
        event.key.toLowerCase() === "d"
    ) {
        keys.right = true;
    }
});

document.addEventListener("keyup", function(event) {

    if (
        event.key === "ArrowLeft" ||
        event.key.toLowerCase() === "a"
    ) {
        keys.left = false;
    }

    if (
        event.key === "ArrowRight" ||
        event.key.toLowerCase() === "d"
    ) {
        keys.right = false;
    }
});

// Buttons
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

// Start or restart game
function startGame() {

    clearInterval(timerInterval);
    clearTimeout(transitionTimeout);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    score = 0;
    level = 1;
    levelScore = 0;
    lives = 3;
    time = 60;

    goldenBalls = [];
    redBalls = [];

    frame = 0;

    gameEnded = false;
    gameRunning = true;

    player.x = 170;

    keys.left = false;
    keys.right = false;

    instructionScreen.classList.add("hidden");
    gameScreen.classList.remove("hidden");

    messageOverlay.classList.add("hidden");

    restartBtn.textContent = "RESTART GAME";

    updateHUD();

    startTimer();
    gameLoop();
}

// Timer
function startTimer() {

    clearInterval(timerInterval);

    time = 60;
    timeDisplay.textContent = time;

    timerInterval = setInterval(function() {

        if (!gameRunning || gameEnded) return;

        time--;

        timeDisplay.textContent = time;

        if (time <= 0) {
            endGame("GAME OVER", "Time is up!");
        }

    }, 1000);
}

// Update HUD
function updateHUD() {

    scoreDisplay.textContent = score;
    levelDisplay.textContent = level;

    targetDisplay.textContent =
        `${levelScore} / ${levelTargets[level - 1]}`;

    timeDisplay.textContent = time;

    livesDisplay.textContent = "❤️".repeat(lives);
}

// Create balls
function createBall(type) {

    const settings = difficulty[level - 1];

    const ball = {
        x: Math.random() * (canvas.width - 30) + 15,
        y: -15,
        radius: 9,

        speed: type === "golden"
            ? settings.goldenSpeed
            : settings.redSpeed,

        type: type
    };

    if (type === "golden") {
        goldenBalls.push(ball);
    } else {
        redBalls.push(ball);
    }
}

// Draw player
function drawPlayer() {

    ctx.fillStyle = "#55c9ff";

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.fillStyle = "#b8ecff";

    ctx.fillRect(
        player.x + 8,
        player.y + 5,
        player.width - 16,
        5
    );
}

// Draw obstacles
function drawObstacles() {

    obstacles.forEach(function(obstacle) {

        ctx.fillStyle = "#4dd8ff";
        ctx.shadowColor = "#4dd8ff";
        ctx.shadowBlur = 10;

        ctx.fillRect(
            obstacle.x,
            obstacle.y,
            obstacle.width,
            obstacle.height
        );

        ctx.shadowBlur = 0;

    });
}

// Draw balls
function drawBalls() {

    goldenBalls.forEach(function(ball) {

        ctx.beginPath();

        ctx.arc(
            ball.x,
            ball.y,
            ball.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ffd700";
        ctx.shadowColor = "#ffd700";
        ctx.shadowBlur = 12;

        ctx.fill();

        ctx.shadowBlur = 0;

    });

    redBalls.forEach(function(ball) {

        ctx.beginPath();

        ctx.arc(
            ball.x,
            ball.y,
            ball.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#ff3b4f";
        ctx.shadowColor = "#ff3b4f";
        ctx.shadowBlur = 10;

        ctx.fill();

        ctx.shadowBlur = 0;

    });

}

// Move player
function movePlayer() {

    if (keys.left) {
        player.x -= player.speed;
    }

    if (keys.right) {
        player.x += player.speed;
    }

    if (player.x < 0) {
        player.x = 0;
    }

    if (player.x + player.width > canvas.width) {
        player.x = canvas.width - player.width;
    }
}

// Check obstacle collision
function touchesObstacle(ball) {

    return obstacles.some(function(obstacle) {

        const closestX = Math.max(
            obstacle.x,
            Math.min(ball.x, obstacle.x + obstacle.width)
        );

        const closestY = Math.max(
            obstacle.y,
            Math.min(ball.y, obstacle.y + obstacle.height)
        );

        const dx = ball.x - closestX;
        const dy = ball.y - closestY;

        return (
            dx * dx + dy * dy
        ) < (
            ball.radius * ball.radius
        );

    });
}

// Check player collision
function touchesPlayer(ball) {

    const closestX = Math.max(
        player.x,
        Math.min(ball.x, player.x + player.width)
    );

    const closestY = Math.max(
        player.y,
        Math.min(ball.y, player.y + player.height)
    );

    const dx = ball.x - closestX;
    const dy = ball.y - closestY;

    return (
        dx * dx + dy * dy
    ) < (
        ball.radius * ball.radius
    );
}

// Update golden balls
function updateGoldenBalls() {

    for (let i = goldenBalls.length - 1; i >= 0; i--) {

        const ball = goldenBalls[i];

        ball.y += ball.speed;

        if (touchesObstacle(ball)) {
            goldenBalls.splice(i, 1);
            continue;
        }

        if (touchesPlayer(ball)) {

            goldenBalls.splice(i, 1);

            score++;
            levelScore++;

            updateHUD();

            if (levelScore >= levelTargets[level - 1]) {
                completeLevel();
                return;
            }

            continue;
        }

        if (ball.y - ball.radius > canvas.height) {
            goldenBalls.splice(i, 1);
        }
    }
}

// Update red balls
function updateRedBalls() {

    for (let i = redBalls.length - 1; i >= 0; i--) {

        const ball = redBalls[i];

        ball.y += ball.speed;

        if (touchesObstacle(ball)) {
            redBalls.splice(i, 1);
            continue;
        }

        if (touchesPlayer(ball)) {

            redBalls.splice(i, 1);

            lives--;

            updateHUD();

            if (lives <= 0) {
                endGame(
                    "GAME OVER",
                    "You lost all your lives!"
                );

                return;
            }

            continue;
        }

        if (ball.y - ball.radius > canvas.height) {
            redBalls.splice(i, 1);
        }
    }
}

// Complete level
function completeLevel() {

    if (!gameRunning || gameEnded) return;

    gameRunning = false;

    clearInterval(timerInterval);

    goldenBalls = [];
    redBalls = [];

    if (level === 3) {

        endGame(
            "YOU WIN!",
            "Congratulations! You completed all 3 levels!"
        );

        return;
    }

    showMessage(
        "LEVEL " + level + " COMPLETED!",
        "Get ready for Level " + (level + 1)
    );

    transitionTimeout = setTimeout(function() {

        if (gameEnded) return;

        level++;

        levelScore = 0;
        time = 60;
        frame = 0;

        player.x = 170;

        updateHUD();

        messageOverlay.classList.add("hidden");

        gameRunning = true;

        startTimer();
        gameLoop();

    }, 2000);
}

// Show message
function showMessage(title, message) {

    messageTitle.textContent = title;
    messageText.textContent = message;

    messageOverlay.classList.remove("hidden");
}

// Game over or win
function endGame(title, message) {

    if (gameEnded) return;

    gameEnded = true;
    gameRunning = false;

    clearInterval(timerInterval);
    clearTimeout(transitionTimeout);

    if (animationId !== null) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    keys.left = false;
    keys.right = false;

    showMessage(title, message);

    messageTitle.style.color =
        title === "YOU WIN!"
            ? "#ffd700"
            : "#ff5365";

    restartBtn.textContent = "PLAY AGAIN";
}

// Main game loop
function gameLoop() {

    if (!gameRunning || gameEnded) {
        animationId = null;
        return;
    }

    ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    movePlayer();

    const settings = difficulty[level - 1];

    frame++;

    // Golden ball spawning
    if (frame % settings.goldenSpawn === 0) {
        createBall("golden");
    }

    // Red ball spawning
    if (frame % settings.redSpawn === 0) {
        createBall("red");
    }

    drawObstacles();

    updateGoldenBalls();

    if (!gameRunning || gameEnded) return;

    updateRedBalls();

    if (!gameRunning || gameEnded) return;

    drawBalls();
    drawPlayer();

    animationId = requestAnimationFrame(gameLoop);
}
