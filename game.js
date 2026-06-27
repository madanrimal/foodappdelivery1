const gameCanvas = document.getElementById('gameCanvas');
const gameScoreEl = document.getElementById('gameScore');
const gameLivesEl = document.getElementById('gameLives');
const restartGameBtn = document.getElementById('restartGame');
const gameStatus = document.getElementById('gameStatus');
const gameCtx = gameCanvas.getContext('2d');

const gameState = {
  isRunning: false,
  lastFrame: 0,
  score: 0,
  lives: 3,
  spawnTime: 0,
  combo: 0,
  player: { x: 0, y: 0, width: 56, height: 56, speed: 6 },
  items: [],
  keys: { ArrowLeft: false, ArrowRight: false }
};

function resizeCanvas() {
  const width = Math.min(960, document.querySelector('.game-shell').clientWidth);
  const height = Math.round(width * 0.6);
  gameCanvas.width = width;
  gameCanvas.height = height;
}

function resetGame() {
  resizeCanvas();
  gameState.isRunning = true;
  gameState.score = 0;
  gameState.lives = 3;
  gameState.spawnTime = 0;
  gameState.combo = 0;
  gameState.items = [];
  gameState.player.x = Math.round(gameCanvas.width / 2 - gameState.player.width / 2);
  gameState.player.y = gameCanvas.height - gameState.player.height - 12;
  gameState.lastFrame = performance.now();
  gameScoreEl.textContent = '0';
  gameLivesEl.textContent = '3';
  gameStatus.textContent = 'Go! Catch green packages and dodge red hazards.';
  requestAnimationFrame(gameLoop);
}

function spawnItem() {
  const size = 28 + Math.random() * 22;
  const x = Math.random() * (gameCanvas.width - size - 20) + 10;
  const type = Math.random() < 0.65 ? 'package' : 'hazard';
  const speed = 2.2 + (gameState.score * 0.08);
  gameState.items.push({ x, y: -size, width: size, height: size, type, speed });
}

function collides(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function updateGame() {
  if (!gameState.isRunning) return;

  if (gameState.keys.ArrowLeft) {
    gameState.player.x -= gameState.player.speed;
  }
  if (gameState.keys.ArrowRight) {
    gameState.player.x += gameState.player.speed;
  }
  gameState.player.x = Math.max(0, Math.min(gameCanvas.width - gameState.player.width, gameState.player.x));

  gameState.spawnTime -= 1;
  if (gameState.spawnTime <= 0) {
    spawnItem();
    gameState.spawnTime = 45 - Math.min(gameState.score, 24);
  }

  gameState.items = gameState.items.filter(item => {
    item.y += item.speed;

    if (collides(gameState.player, item)) {
      if (item.type === 'package') {
        gameState.score += 1;
        gameState.combo += 1;
        gameScoreEl.textContent = String(gameState.score);
        gameStatus.textContent = 'Package secured! Keep the streak alive.';
        if (gameState.combo > 0 && gameState.combo % 3 === 0) {
          gameStatus.textContent = 'Speed mode unlocked! Stay sharp.';
          gameState.player.speed = 8;
        }
      } else {
        gameState.lives -= 1;
        gameState.combo = 0;
        gameScoreEl.textContent = String(gameState.score);
        gameLivesEl.textContent = String(gameState.lives);
        gameStatus.textContent = 'Uh-oh — hazard hit! Slow down and dodge more.';
        gameState.player.speed = 6;
      }
      return false;
    }

    return item.y < gameCanvas.height;
  });

  if (gameState.lives <= 0) {
    gameState.isRunning = false;
    gameStatus.textContent = `Game over — final score ${gameState.score}. Press restart to play again.`;
  }
}

function drawGame() {
  gameCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

  gameCtx.fillStyle = '#eaf4ff';
  gameCtx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);

  gameCtx.fillStyle = '#0f172a';
  gameCtx.fillRect(gameState.player.x, gameState.player.y, gameState.player.width, gameState.player.height);
  gameCtx.fillStyle = '#3b82f6';
  gameCtx.fillRect(gameState.player.x + 8, gameState.player.y + 10, 40, 12);

  gameState.items.forEach(item => {
    gameCtx.fillStyle = item.type === 'package' ? '#16a34a' : '#dc2626';
    gameCtx.beginPath();
    gameCtx.roundRect(item.x, item.y, item.width, item.height, 10);
    gameCtx.fill();
    if (item.type === 'package') {
      gameCtx.strokeStyle = '#d1fae5';
      gameCtx.lineWidth = 3;
      gameCtx.stroke();
    }
  });
}

function gameLoop(time) {
  if (!gameState.isRunning) return;
  const delta = time - gameState.lastFrame;
  if (delta >= 16) {
    updateGame();
    drawGame();
    gameState.lastFrame = time;
  }
  requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    gameState.keys[event.key] = true;
    event.preventDefault();
  }
});

window.addEventListener('keyup', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    gameState.keys[event.key] = false;
  }
});

restartGameBtn.addEventListener('click', resetGame);
window.addEventListener('resize', resizeCanvas);
resizeCanvas();
