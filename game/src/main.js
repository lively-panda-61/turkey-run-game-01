// Browser bootstrap for Gobble Dash: canvas, game loop, keyboard and mouse.
// Written fresh for turkey-run-game-01.
import { Game } from './game.js';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '42');
const shot = params.get('shot');

const game = new Game(seed);
game.input.attach(canvas);

// Best score survives between visits on this machine.
try {
  const saved = Number(window.localStorage.getItem('gobble-dash-best') || '0');
  if (Number.isFinite(saved)) game.best = saved;
} catch {
  // Private mode or no storage: the game plays on without a saved best.
}

function saveBest() {
  try {
    window.localStorage.setItem('gobble-dash-best', String(game.best));
  } catch {
    // Ignore storage failures; the run itself is unaffected.
  }
}

function pressAction() {
  game.sound.resume();
  if (game.state === 'title') {
    game.sound.click();
    game.start();
  } else if (game.state === 'caught' || game.state === 'escaped') {
    game.sound.click();
    saveBest();
    game.restart();
  }
}

game.input.onAction = (code) => {
  if (code === 'KeyP') {
    game.togglePause();
  } else if (code === 'KeyM') {
    game.toggleMute();
  } else if (code === 'KeyR') {
    if (game.state === 'playing' || game.state === 'paused') {
      saveBest();
      game.restart();
    } else {
      pressAction();
    }
  } else if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
    pressAction();
  }
};

canvas.addEventListener('pointerdown', () => {
  pressAction();
});

// A screenshot mode stages one fixed scene (?shot=title|play|kitchen|end)
// so the game's own code renders each shot deterministically.
if (shot) {
  game.stageShot(shot);
} else {
  game.sound.startMusic();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (game.state === 'playing') game.update(dt);
  if ((game.state === 'caught' || game.state === 'escaped') && game.best > 0) saveBest();
  ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  game.draw(ctx);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
