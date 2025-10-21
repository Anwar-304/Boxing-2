// Simple Pong-like boxing game with two boxers and a referee.
// Controls:
//   Left boxer (red shorts): W (up), S (down)
//   Right boxer (green shorts): ArrowUp, ArrowDown
// First to 5 wins.

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const leftScoreEl = document.getElementById('leftScore');
const rightScoreEl = document.getElementById('rightScore');

const W = canvas.width;
const H = canvas.height;

let running = false;
let then;

const settings = {
  paddleWidth: 18,
  paddleHeight: 110,
  paddleInset: 36,
  paddleSpeed: 6,
  ballRadius: 10,
  initialBallSpeed: 5,
  winningScore: 5
};

const state = {
  leftPaddleY: (H - settings.paddleHeight) / 2,
  rightPaddleY: (H - settings.paddleHeight) / 2,
  ball: { x: W/2, y: H/2, vx: settings.initialBallSpeed, vy: 2 },
  leftScore: 0,
  rightScore: 0,
  keys: {}
};

// Input
window.addEventListener('keydown', (e) => {
  state.keys[e.key] = true;
  // prevent arrow keys from scrolling
  if (["ArrowUp","ArrowDown"," "].includes(e.key)) e.preventDefault();
});
window.addEventListener('keyup', (e) => { state.keys[e.key] = false; });

// Buttons
startBtn.addEventListener('click', () => { if (!running) { running = true; then = performance.now(); loop(then); }});
pauseBtn.addEventListener('click', () => { running = false; });
resetBtn.addEventListener('click', resetGame);

function resetBall(direction = 0) {
  state.ball.x = W/2;
  state.ball.y = H/2;
  const angle = (Math.random() * 0.8 - 0.4) ; // small random angle
  const speed = settings.initialBallSpeed;
  if (direction === -1) {
    state.ball.vx = -speed;
  } else if (direction === 1) {
    state.ball.vx = speed;
  } else {
    state.ball.vx = (Math.random() > 0.5 ? 1 : -1) * speed;
  }
  state.ball.vy = angle * speed;
}

function resetGame() {
  state.leftScore = 0;
  state.rightScore = 0;
  leftScoreEl.textContent = state.leftScore;
  rightScoreEl.textContent = state.rightScore;
  state.leftPaddleY = state.rightPaddleY = (H - settings.paddleHeight) / 2;
  resetBall();
  running = false;
}

// Physics and update
function update(dt) {
  // paddle movement (left: W,S) (right: Arrows)
  if (state.keys['w'] || state.keys['W']) {
    state.leftPaddleY -= settings.paddleSpeed;
  }
  if (state.keys['s'] || state.keys['S']) {
    state.leftPaddleY += settings.paddleSpeed;
  }
  if (state.keys['ArrowUp']) {
    state.rightPaddleY -= settings.paddleSpeed;
  }
  if (state.keys['ArrowDown']) {
    state.rightPaddleY += settings.paddleSpeed;
  }
  // clamp paddles
  state.leftPaddleY = Math.max(0, Math.min(H - settings.paddleHeight, state.leftPaddleY));
  state.rightPaddleY = Math.max(0, Math.min(H - settings.paddleHeight, state.rightPaddleY));

  // ball movement
  state.ball.x += state.ball.vx;
  state.ball.y += state.ball.vy;

  // top/bottom collide
  if (state.ball.y - settings.ballRadius <= 0) {
    state.ball.y = settings.ballRadius;
    state.ball.vy *= -1;
  }
  if (state.ball.y + settings.ballRadius >= H) {
    state.ball.y = H - settings.ballRadius;
    state.ball.vy *= -1;
  }

  // left paddle collision
  const leftX = settings.paddleInset + settings.paddleWidth;
  if (state.ball.x - settings.ballRadius <= leftX) {
    if (state.ball.y >= state.leftPaddleY && state.ball.y <= state.leftPaddleY + settings.paddleHeight) {
      // hit
      state.ball.x = leftX + settings.ballRadius;
      const relativeY = (state.ball.y - (state.leftPaddleY + settings.paddleHeight/2)) / (settings.paddleHeight/2);
      const bounce = relativeY * 4;
      state.ball.vx = Math.abs(state.ball.vx) + 0.3; // speed up a little
      state.ball.vx = state.ball.vx; // ensure going right
      state.ball.vy = bounce;
      state.ball.vx = Math.abs(state.ball.vx);
    } else {
      // scored for right
      state.rightScore++;
      rightScoreEl.textContent = state.rightScore;
      if (state.rightScore >= settings.winningScore) {
        running = false;
        setTimeout(() => alert("Green boxer wins the match!"), 50);
      }
      resetBall(-1);
    }
  }

  // right paddle collision
  const rightX = W - settings.paddleInset - settings.paddleWidth;
  if (state.ball.x + settings.ballRadius >= rightX) {
    if (state.ball.y >= state.rightPaddleY && state.ball.y <= state.rightPaddleY + settings.paddleHeight) {
      state.ball.x = rightX - settings.ballRadius;
      const relativeY = (state.ball.y - (state.rightPaddleY + settings.paddleHeight/2)) / (settings.paddleHeight/2);
      const bounce = relativeY * 4;
      state.ball.vx = -Math.abs(state.ball.vx) - 0.3;
      state.ball.vy = bounce;
    } else {
      // scored for left
      state.leftScore++;
      leftScoreEl.textContent = state.leftScore;
      if (state.leftScore >= settings.winningScore) {
        running = false;
        setTimeout(() => alert("Red boxer wins the match!"), 50);
      }
      resetBall(1);
    }
  }

  // small AI assistance if right player isn't active: (optional) — but we'll keep both human
}

// Drawing
function draw() {
  // clear
  ctx.clearRect(0,0,W,H);

  // draw ring floor (a faint square with ropes)
  ctx.save();
  ctx.fillStyle = '#2f5d3f';
  ctx.fillRect(40, 30, W-80, H-60);

  // ropes
  ctx.strokeStyle = "rgba(255,220,140,0.25)";
  ctx.lineWidth = 4;
  for (let i=0;i<3;i++){
    ctx.beginPath();
    ctx.moveTo(45, 40 + i*18);
    ctx.lineTo(W-45, 40 + i*18);
    ctx.stroke();
  }
  ctx.restore();

  // centerline
  ctx.strokeStyle = "rgba(255,255,255,0.06)";
  ctx.beginPath();
  ctx.moveTo(W/2, 30);
  ctx.lineTo(W/2, H-30);
  ctx.stroke();

  // referee (center top)
  drawReferee(W/2, 95);

  // left boxer (draw near left paddle)
  const leftPaddleX = settings.paddleInset;
  drawBoxer(leftPaddleX + settings.paddleWidth/2 + 6, state.leftPaddleY + settings.paddleHeight/2, 'red');

  // right boxer
  const rightPaddleX = W - settings.paddleInset - settings.paddleWidth;
  drawBoxer(rightPaddleX + settings.paddleWidth/2 - 6, state.rightPaddleY + settings.paddleHeight/2, 'green');

  // paddles (invisible or subtle — we keep them behind boxers as the fighters)
  ctx.fillStyle = "rgba(0,0,0,0.05)";
  ctx.fillRect(leftPaddleX, state.leftPaddleY, settings.paddleWidth, settings.paddleHeight);
  ctx.fillRect(rightPaddleX, state.rightPaddleY, settings.paddleWidth, settings.paddleHeight);

  // ball (boxing glove-like circle)
  ctx.beginPath();
  ctx.fillStyle = "#ffea7f";
  ctx.arc(state.ball.x, state.ball.y, settings.ballRadius, 0, Math.PI*2);
  ctx.fill();
  // little highlight
  ctx.beginPath();
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.arc(state.ball.x - 3, state.ball.y - 4, 3, 0, Math.PI*2);
  ctx.fill();

  // small scoreboard inside canvas (for fun)
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(W/2 - 70, 10, 140, 28);
  ctx.fillStyle = '#fff';
  ctx.font = '18px "Segoe UI", Arial';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.leftScore}  —  ${state.rightScore}`, W/2, 30);
}

// Draw a boxer at (cx, cy). colorName is 'red' or 'green' — shorts color.
function drawBoxer(cx, cy, colorName='red') {
  ctx.save();

  // body
  ctx.fillStyle = "#f0d6b6"; // skin
  // head
  ctx.beginPath();
  ctx.arc(cx, cy - 36, 14, 0, Math.PI*2);
  ctx.fill();

  // neck
  ctx.fillRect(cx - 6, cy - 28, 12, 6);

  // torso
  ctx.fillStyle = "#a13a3a";
  ctx.fillRect(cx - 18, cy - 22, 36, 40);

  // shorts (colored)
  ctx.fillStyle = (colorName === 'red') ? '#d9534f' : '#31a24c';
  ctx.fillRect(cx - 18, cy + 16, 36, 18);

  // legs
  ctx.fillStyle = "#f0d6b6";
  ctx.fillRect(cx - 12, cy + 34, 10, 18);
  ctx.fillRect(cx + 2, cy + 34, 10, 18);

  // gloves
  if (colorName === 'red') {
    ctx.fillStyle = '#e74c3c';
  } else {
    ctx.fillStyle = '#2ecc71';
  }
  // left glove
  ctx.beginPath();
  ctx.arc(cx - 24, cy - 4, 10, 0, Math.PI*2);
  ctx.fill();
  // right glove
  ctx.beginPath();
  ctx.arc(cx + 24, cy - 4, 10, 0, Math.PI*2);
  ctx.fill();

  // small belt line
  ctx.fillStyle = "#222";
  ctx.fillRect(cx - 18, cy + 12, 36, 3);

  ctx.restore();
}

function drawReferee(cx, topY) {
  ctx.save();
  // head
  ctx.fillStyle = "#f0d6b6";
  ctx.beginPath();
  ctx.arc(cx, topY, 12, 0, Math.PI*2);
  ctx.fill();

  // body (suit)
  ctx.fillStyle = "#222";
  ctx.fillRect(cx - 16, topY + 12, 32, 42);

  // shirt
  ctx.fillStyle = "#fff";
  ctx.fillRect(cx - 6, topY + 12, 12, 14);

  // tie
  ctx.fillStyle = "#e33";
  ctx.fillRect(cx - 3, topY + 26, 6, 12);

  // arms (raised, holding flag)
  ctx.strokeStyle = "#222";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - 16, topY + 26);
  ctx.lineTo(cx - 36, topY + 8);
  ctx.moveTo(cx + 16, topY + 26);
  ctx.lineTo(cx + 36, topY + 8);
  ctx.stroke();

  // whistle (tiny)
  ctx.fillStyle = "#888";
  ctx.fillRect(cx + 18, topY + 10, 6, 6);

  ctx.restore();
}

// Main loop
function loop(now) {
  if (!running) return;
  const dt = (now - (then || now)) / 16.666; // approx frames
  then = now;

  // Update
  update(dt);

  // Draw
  draw();

  requestAnimationFrame(loop);
}

// initialize
resetGame();
draw();