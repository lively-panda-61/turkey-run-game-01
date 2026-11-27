// Obstacles, corn and spawn plans for Gobble Dash.
// Written fresh for turkey-run-game-01. Pure logic; draw functions are canvas-only.
import { GROUND_Y } from './config.js';
import { makeRng, range, pick } from './random.js';

export const OBSTACLE_TYPES = {
  fence: { width: 36, height: 64, stage: 0, deadly: false, kind: 'jump' },
  haybale: { width: 70, height: 52, stage: 0, deadly: false, kind: 'hide' },
  pumpkin: { width: 44, height: 40, stage: 0, deadly: false, kind: 'rolling' },
  knife: { width: 26, height: 90, stage: 1, deadly: true, kind: 'falling' },
  oven: { width: 120, height: 96, stage: 2, deadly: true, kind: 'jump' },
};

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function makeObstacle(type, worldX) {
  const def = OBSTACLE_TYPES[type];
  const obstacle = {
    type,
    worldX,
    x: worldX,
    w: def.width,
    h: def.height,
    y: GROUND_Y - def.height,
    deadly: def.deadly,
    kind: def.kind,
    state: 'idle',
    timer: 0,
    vy: 0,
  };
  if (type === 'knife') {
    obstacle.y = -def.height;
    obstacle.state = 'telegraph';
    obstacle.timer = 0.5;
  }
  // Every obstacle carries its own per-frame step so the game loop stays flat.
  obstacle.update = (dt) => {
    if (type === 'knife') updateKnife(obstacle, dt);
  };
  return obstacle;
}

// A falling carving knife: warns with a glint and shadow, then drops fast.
export function updateKnife(knife, dt) {
  if (knife.state === 'telegraph') {
    knife.timer -= dt;
    if (knife.timer <= 0) {
      knife.state = 'falling';
      knife.vy = 0;
    }
    return;
  }
  if (knife.state === 'falling') {
    knife.vy += 5200 * dt;
    knife.y += knife.vy * dt;
    if (knife.y >= GROUND_Y - knife.h) {
      knife.y = GROUND_Y - knife.h;
      knife.state = 'landed';
      knife.timer = 0.7;
    }
    return;
  }
  if (knife.state === 'landed') {
    knife.timer -= dt;
    if (knife.timer <= 0) knife.state = 'gone';
  }
}

export function makeCorn(worldX, y, golden) {
  return { worldX, x: worldX, y, w: 22, h: 22, value: golden ? 50 : 10, golden, collected: false, bob: 0 };
}

// A deterministic run of obstacles for one stage: every gap stays jumpable
// (at least 300 px between one obstacle's edge and the next).
export function spawnPlan(stageIndex, startX, seed) {
  const rng = makeRng(seed * 31 + stageIndex * 7 + 5);
  const available = Object.keys(OBSTACLE_TYPES).filter((t) => OBSTACLE_TYPES[t].stage <= stageIndex);
  const plan = [];
  let x = startX + 420;
  for (let i = 0; i < 12; i += 1) {
    const type = pick(rng, available);
    const def = OBSTACLE_TYPES[type];
    plan.push({ type, x, w: def.width, h: def.height });
    x += def.width + 300 + range(rng, 0, 220);
  }
  return plan;
}

// --- Canvas drawing for each obstacle type (shapes only, no image files). ---

export function drawObstacle(ctx, o) {
  if (o.type === 'fence') {
    ctx.fillStyle = '#7c4a21';
    ctx.fillRect(o.x, o.y, 6, o.h);
    ctx.fillRect(o.x + o.w - 6, o.y, 6, o.h);
    ctx.fillRect(o.x, o.y + 8, o.w, 7);
    ctx.fillRect(o.x, o.y + 30, o.w, 7);
    ctx.fillStyle = '#9c6b33';
    ctx.fillRect(o.x + 2, o.y - 4, 4, 8);
    ctx.fillRect(o.x + o.w - 6, o.y - 4, 4, 8);
  } else if (o.type === 'haybale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.roundRect(o.x, o.y, o.w, o.h, 12);
    ctx.fill();
    ctx.strokeStyle = '#a67c2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 16, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(o.x + o.w / 2, o.y + o.h / 2, 8, 0, Math.PI * 2);
    ctx.stroke();
  } else if (o.type === 'pumpkin') {
    ctx.fillStyle = '#e8590c';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + o.h / 2, o.w / 2, o.h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c2410c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(o.x + o.w / 2 - 10, o.y + 4);
    ctx.quadraticCurveTo(o.x + o.w / 2 - 12, o.y + o.h / 2, o.x + o.w / 2 - 10, o.y + o.h - 4);
    ctx.moveTo(o.x + o.w / 2 + 10, o.y + 4);
    ctx.quadraticCurveTo(o.x + o.w / 2 + 12, o.y + o.h / 2, o.x + o.w / 2 + 10, o.y + o.h - 4);
    ctx.stroke();
    ctx.fillStyle = '#2f9e44';
    ctx.fillRect(o.x + o.w / 2 - 3, o.y - 8, 6, 10);
  } else if (o.type === 'knife') {
    if (o.state === 'telegraph') {
      const pulse = 0.5 + 0.5 * Math.sin(Date.now() / 90);
      ctx.fillStyle = `rgba(220, 38, 38, ${0.25 + pulse * 0.35})`;
      ctx.beginPath();
      ctx.ellipse(o.x + o.w / 2, GROUND_Y + 4, 26, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#dc2626';
      ctx.font = 'bold 20px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', o.x + o.w / 2, GROUND_Y - 100);
      return;
    }
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.moveTo(o.x + 4, o.y);
    ctx.lineTo(o.x + o.w - 4, o.y);
    ctx.lineTo(o.x + o.w / 2, o.y + o.h);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#9ca3af';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#5b3a1a';
    ctx.fillRect(o.x + 2, o.y - 16, o.w - 4, 16);
  } else if (o.type === 'oven') {
    ctx.fillStyle = '#495057';
    ctx.beginPath();
    ctx.roundRect(o.x, o.y, o.w, o.h, 8);
    ctx.fill();
    ctx.fillStyle = '#ff6b35';
    ctx.beginPath();
    ctx.roundRect(o.x + 14, o.y + 14, o.w - 28, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#ffd43b';
    ctx.beginPath();
    ctx.ellipse(o.x + o.w / 2, o.y + 31, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#212529';
    ctx.fillRect(o.x + 10, o.y + 58, o.w - 20, 6);
    ctx.fillStyle = '#e9ecef';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HOT! 450°F', o.x + o.w / 2, o.y + o.h - 12);
  }
}

export function drawCorn(ctx, corn) {
  const bobY = corn.y + Math.sin(corn.bob) * 3;
  ctx.save();
  ctx.translate(corn.x + 11, bobY + 11);
  if (corn.golden) {
    ctx.fillStyle = 'rgba(255, 215, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.rotate(0.6);
  ctx.fillStyle = corn.golden ? '#ffd43b' : '#fab005';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2f9e44';
  ctx.beginPath();
  ctx.ellipse(-5, -8, 5, 7, -0.5, 0, Math.PI * 2);
  ctx.ellipse(5, -8, 5, 7, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
