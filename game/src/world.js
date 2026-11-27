// The scrolling world: distance, score, stages, spawning and pruning.
// Written fresh for turkey-run-game-01. Pure logic; drawing lives in world art below.
import {
  FINISH_DISTANCE_M, PX_PER_METER, TURKEY_X, stageIndexForDistance,
  speedForDistance, scoreForRun,
} from './config.js';
import { makeRng, range, chance } from './random.js';
import { OBSTACLE_TYPES, makeObstacle, makeCorn } from './obstacles.js';

const SPAWN_AHEAD_PX = 1500;
const PRUNE_BEHIND_PX = -220;

export class World {
  constructor(seed = 42) {
    this.seed = seed;
    this.reset();
  }

  // Distance is the scrolled track in metres; setting it moves the scroll too,
  // so staged scenes and tests can place the turkey anywhere on the run.
  get distanceM() {
    return this.scrollPx / PX_PER_METER;
  }

  set distanceM(value) {
    this.scrollPx = value * PX_PER_METER;
  }

  reset() {
    this.scrollPx = 0;
    this.cornPoints = 0;
    this.cornCount = 0;
    this.score = 0;
    this.stageIndex = 0;
    this.escaped = false;
    this.obstacles = [];
    this.corns = [];
    this.rng = makeRng(this.seed);
    this.nextSpawnWorldX = 750;
    this.spawnAhead();
  }

  // Keep obstacles and corn coming until the track ahead is filled.
  spawnAhead() {
    const horizon = this.scrollPx + SPAWN_AHEAD_PX;
    while (this.nextSpawnWorldX < horizon) {
      this.spawnOne();
    }
  }

  spawnOne() {
    const stage = this.stageIndex;
    const available = Object.keys(OBSTACLE_TYPES).filter((t) => OBSTACLE_TYPES[t].stage <= stage);
    const type = available[Math.floor(this.rng() * available.length)];
    const obstacle = makeObstacle(type, this.nextSpawnWorldX);
    this.obstacles.push(obstacle);
    // A trail of corn sometimes arcs over (or beside) the obstacle.
    if (chance(this.rng, 0.55)) {
      const golden = chance(this.rng, 0.12);
      const arc = type === 'fence' || type === 'oven';
      const cornY = arc ? 330 : 400;
      for (let i = 0; i < 3; i += 1) {
        this.corns.push(makeCorn(this.nextSpawnWorldX + 10 + i * 34, cornY, golden && i === 1));
      }
    }
    const gap = 320 + range(this.rng, 0, 240);
    this.nextSpawnWorldX += OBSTACLE_TYPES[type].width + gap;
  }

  // Jump the run to a distance with a fresh obstacle field ahead of the turkey.
  placeAt(distanceM) {
    this.distanceM = distanceM;
    this.stageIndex = stageIndexForDistance(distanceM);
    this.obstacles = [];
    this.corns = [];
    this.nextSpawnWorldX = this.scrollPx + 700;
    this.spawnAhead();
    this.score = scoreForRun(this.distanceM, 0) + this.cornPoints;
  }

  collectCorn(value) {
    this.cornPoints += value;
    this.cornCount += 1;
    this.score = scoreForRun(this.distanceM, 0) + this.cornPoints;
  }

  update(dt, { running, slowed }) {
    if (!running || this.escaped) return;
    const speed = speedForDistance(this.distanceM) * (slowed ? 0.45 : 1);
    this.scrollPx += speed * dt;
    this.stageIndex = stageIndexForDistance(this.distanceM);
    this.score = scoreForRun(this.distanceM, 0) + this.cornPoints;
    for (const obstacle of this.obstacles) {
      obstacle.x = obstacle.worldX - this.scrollPx + TURKEY_X;
      obstacle.update(dt);
    }
    for (const corn of this.corns) {
      corn.x = corn.worldX - this.scrollPx + TURKEY_X;
      corn.bob += dt * 5;
    }
    this.obstacles = this.obstacles.filter((o) => o.x > PRUNE_BEHIND_PX && o.state !== 'gone');
    this.corns = this.corns.filter((c) => c.x > PRUNE_BEHIND_PX && !c.collected);
    this.spawnAhead();
    if (this.distanceM >= FINISH_DISTANCE_M) this.escaped = true;
  }
}

// --- Canvas background art: autumn sky, sun, hills, farm and kitchen scenery. ---
export function drawBackground(ctx, stageIndex, scrollPx, width, height) {
  const stage = stageIndex;
  const skies = [
    ['#ffe3b3', '#ff9e57'],
    ['#ffc07a', '#e2603f'],
    ['#f7c873', '#c65a2e'],
  ];
  const [top, bottom] = skies[stage];
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  // Sun.
  ctx.fillStyle = '#fff3bf';
  ctx.beginPath();
  ctx.arc(820, 80, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 191, 0.4)';
  ctx.beginPath();
  ctx.arc(820, 80, 58, 0, Math.PI * 2);
  ctx.fill();
  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 430 - scrollPx * 0.08) % 1100 + 1100) % 1100 - 60;
    const cy = 60 + i * 42;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 52, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 36, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rolling hills.
  ctx.fillStyle = stage === 2 ? '#7d5a3a' : '#a9713f';
  ctx.beginPath();
  ctx.moveTo(0, 380);
  for (let x = 0; x <= width; x += 40) {
    ctx.lineTo(x, 372 + Math.sin((x + scrollPx * 0.3) / 130) * 14);
  }
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
  // Ground.
  ctx.fillStyle = stage === 2 ? '#8a6d4b' : '#9c7a45';
  ctx.fillRect(0, 460, width, height - 460);
  ctx.fillStyle = stage === 2 ? '#75593a' : '#86683a';
  ctx.fillRect(0, 460, width, 6);
  // Stage scenery: barn and fences in the farmyard, silo in the barn, kitchen
  // windows and a smoking chimney once the turkey reaches the house.
  if (stage === 0) {
    drawBarn(ctx, 700 - ((scrollPx * 0.5) % 1400), 300);
    drawFenceLine(ctx, scrollPx);
  } else if (stage === 1) {
    drawSilo(ctx, 760 - ((scrollPx * 0.5) % 1500), 260);
    drawFenceLine(ctx, scrollPx);
  } else {
    drawKitchenHouse(ctx, 620 - ((scrollPx * 0.4) % 1600), 220);
  }
  // Falling autumn leaves.
  ctx.fillStyle = 'rgba(214, 90, 20, 0.7)';
  for (let i = 0; i < 8; i += 1) {
    const lx = ((i * 173 - scrollPx * 0.6 + 900) % 1000 + 1000) % 1000 - 20;
    const ly = 90 + ((i * 67 + scrollPx * 0.25) % 300);
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate((i + scrollPx / 400) % Math.PI);
    ctx.fillRect(-4, -2, 8, 4);
    ctx.restore();
  }
}

function drawBarn(ctx, x, y) {
  if (x < -220 || x > 980) return;
  ctx.fillStyle = '#b3342e';
  ctx.fillRect(x, y, 170, 120);
  ctx.fillStyle = '#7f1d1d';
  ctx.beginPath();
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x + 85, y - 55);
  ctx.lineTo(x + 180, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f8f9fa';
  ctx.beginPath();
  ctx.moveTo(x + 60, y + 120);
  ctx.lineTo(x + 85, y + 70);
  ctx.lineTo(x + 110, y + 120);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f8f9fa';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 60, y + 120 - 50, 50, 50);
}

function drawSilo(ctx, x, y) {
  if (x < -120 || x > 980) return;
  ctx.fillStyle = '#adb5bd';
  ctx.fillRect(x, y, 70, 160);
  ctx.fillStyle = '#868e96';
  ctx.beginPath();
  ctx.ellipse(x + 35, y, 35, 16, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#868e96';
  ctx.lineWidth = 2;
  for (let i = 1; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x, y + i * 30);
    ctx.lineTo(x + 70, y + i * 30);
    ctx.stroke();
  }
}

function drawKitchenHouse(ctx, x, y) {
  if (x < -260 || x > 980) return;
  ctx.fillStyle = '#e9d8a6';
  ctx.fillRect(x, y, 220, 200);
  ctx.fillStyle = '#9c6644';
  ctx.beginPath();
  ctx.moveTo(x - 12, y);
  ctx.lineTo(x + 110, y - 60);
  ctx.lineTo(x + 232, y);
  ctx.closePath();
  ctx.fill();
  // Warm lit windows.
  ctx.fillStyle = '#ffd43b';
  ctx.fillRect(x + 24, y + 50, 44, 44);
  ctx.fillRect(x + 152, y + 50, 44, 44);
  ctx.strokeStyle = '#7f4f24';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 24, y + 50, 44, 44);
  ctx.strokeRect(x + 152, y + 50, 44, 44);
  // Chimney with smoke.
  ctx.fillStyle = '#6c757d';
  ctx.fillRect(x + 170, y - 52, 26, 56);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.arc(x + 183 + i * 6, y - 66 - i * 16, 8 + i * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  // Door.
  ctx.fillStyle = '#7f4f24';
  ctx.fillRect(x + 92, y + 120, 40, 80);
}

function drawFenceLine(ctx, scrollPx) {
  ctx.fillStyle = '#7c4a21';
  const offset = -((scrollPx * 0.9) % 120);
  for (let x = offset; x < 960; x += 120) {
    ctx.fillRect(x, 428, 6, 34);
    ctx.fillRect(x + 60, 428, 6, 34);
    ctx.fillRect(x, 434, 66, 6);
    ctx.fillRect(x, 448, 66, 6);
  }
}
