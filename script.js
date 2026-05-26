const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const crowdSound = document.getElementById("crowdSound");
const scoreSound = document.getElementById("scoreSound");

crowdSound.volume = 0.2;

// Start crowd sound
window.addEventListener("click", () => {
    crowdSound.play();
}, { once: true });


// ==========================================
// APPLICATION STAGE
// ==========================================

const ball = {
    x: 120,
    y: 500,
    radius: 20,
    dx: 0,
    dy: 0,
    gravity: 0.4,
    shooting: false
};

const hoop = {
    x: 750,
    y: 250,
    width: 100,
    height: 10,
    speed: 2
};

let score = 0;
let timer = 60;
let difficulty = 1;

const keys = {};
let shotPower = 12;

// prevents multiple scoring per shot
let canScore = true;

// net animation
let netSwing = 0;

// keyboard input
window.addEventListener("keydown", (e) => {

    keys[e.key] = true;

    if (e.code === "Space" && !ball.shooting) {

        ball.dx = shotPower;
        ball.dy = -shotPower;
        ball.shooting = true;

        canScore = true; // reset scoring for new shot
    }
});

window.addEventListener("keyup", (e) => {
    keys[e.key] = false;
});


// timer
setInterval(() => {
    if (timer > 0) timer--;
}, 1000);


// reset ball
function resetBall() {

    ball.x = 120;
    ball.y = 500;
    ball.dx = 0;
    ball.dy = 0;
    ball.shooting = false;
}


// ==========================================
// UPDATE (APPLICATION STAGE)
// ==========================================

function update() {

    // movement
    if (keys["ArrowLeft"]) ball.x -= 5;
    if (keys["ArrowRight"]) ball.x += 5;

    if (keys["ArrowUp"]) shotPower += 0.05;
    if (keys["ArrowDown"]) shotPower -= 0.05;

    shotPower = Math.max(5, Math.min(20, shotPower));

    // hoop movement
    hoop.x += hoop.speed * difficulty;

    if (hoop.x > 850 || hoop.x < 600) {
        hoop.speed *= -1;
    }

    // ball physics
    if (ball.shooting) {
        ball.x += ball.dx;
        ball.y += ball.dy;
        ball.dy += ball.gravity;
    }

    // floor reset
    if (ball.y > 580) {
        resetBall();
    }

    // ==========================================
    // SCORE DETECTION (FIXED PROPERLY)
    // ==========================================

    let inHoopX = ball.x > hoop.x && ball.x < hoop.x + hoop.width;
    let inHoopY = ball.y > hoop.y + 10 && ball.y < hoop.y + 50;

    if (inHoopX && inHoopY && ball.shooting && canScore) {

        score += 10;
        difficulty += 0.1;

        scoreSound.currentTime = 0;
        scoreSound.play();

        netSwing = 10; // trigger net animation

        canScore = false; // prevent double scoring

        resetBall();
    }

    // net swing decay
    if (netSwing > 0) {
        netSwing -= 0.5;
    }
}


// ==========================================
// GEOMETRY STAGE
// ==========================================

function drawBall() {

    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fillStyle = "orange";
    ctx.fill();

    ctx.strokeStyle = "black";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(ball.x - 20, ball.y);
    ctx.lineTo(ball.x + 20, ball.y);
    ctx.moveTo(ball.x, ball.y - 20);
    ctx.lineTo(ball.x, ball.y + 20);
    ctx.stroke();
}


// IMPROVED HOOP WITH NET ANIMATION
function drawHoop() {

    ctx.fillStyle = "white";
    ctx.fillRect(hoop.x + 70, hoop.y - 70, 20, 120);

    ctx.fillStyle = "red";
    ctx.fillRect(hoop.x, hoop.y, hoop.width, 10);

    ctx.fillStyle = "gray";
    ctx.fillRect(hoop.x + 80, hoop.y, 10, 200);

    // NET (FIXED + ANIMATED)
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;

    for (let i = 0; i <= hoop.width; i += 10) {

        ctx.beginPath();

        ctx.moveTo(
            hoop.x + i + netSwing,
            hoop.y + 10
        );

        ctx.lineTo(
            hoop.x + i - 10 + netSwing,
            hoop.y + 50
        );

        ctx.stroke();
    }

    for (let j = 10; j <= 50; j += 10) {

        ctx.beginPath();

        ctx.moveTo(
            hoop.x - (j / 5),
            hoop.y + j
        );

        ctx.lineTo(
            hoop.x + hoop.width - (j / 5),
            hoop.y + j
        );

        ctx.stroke();
    }
}


// UI ELEMENTS
function drawScore() {
    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.fillText("Score: " + score, 20, 40);
}

function drawTimer() {
    ctx.fillStyle = "yellow";
    ctx.font = "30px Arial";
    ctx.fillText("Time: " + timer, 20, 80);
}

function drawDifficulty() {
    ctx.fillStyle = "lightgreen";
    ctx.font = "25px Arial";
    ctx.fillText("Difficulty: " + difficulty.toFixed(1), 20, 120);
}

function drawPowerMeter() {
    ctx.fillStyle = "white";
    ctx.font = "25px Arial";
    ctx.fillText("Power: " + shotPower.toFixed(1), 20, 160);

    ctx.fillStyle = "gray";
    ctx.fillRect(20, 180, 200, 20);

    ctx.fillStyle = "lime";
    ctx.fillRect(20, 180, shotPower * 10, 20);
}

function drawGameOver() {

    if (timer <= 0) {
        ctx.fillStyle = "red";
        ctx.font = "70px Arial";
        ctx.fillText("GAME OVER", 300, 300);
    }
}


// ==========================================
// RASTERIZATION STAGE
// ==========================================

function render() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#c68642";
    ctx.fillRect(0, 550, canvas.width, 50);

    drawBall();
    drawHoop();

    drawScore();
    drawTimer();
    drawDifficulty();
    drawPowerMeter();
    drawGameOver();
}


// MAIN LOOP
function animate() {

    if (timer > 0) update();

    render();

    requestAnimationFrame(animate);
}

animate();