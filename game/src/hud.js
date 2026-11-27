// HUD and screens, all drawn on the canvas so screenshots show them whole:
// score, distance, stage, hearts, farmer-proximity meter, title and end screens.
// Written fresh for turkey-run-game-01.
import { CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, STAGES, FINISH_DISTANCE_M } from './config.js';

export function formatScore(score) {
  return String(Math.floor(score)).padStart(5, '0');
}

export function formatDistance(distanceM) {
  return `${Math.floor(distanceM)} m`;
}

export function stageLabel(stageIndex) {
  return STAGES[stageIndex].name;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
}

function heart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#e03131' : 'rgba(255, 255, 255, 0.35)';
  ctx.beginPath();
  ctx.moveTo(x, y + 7);
  ctx.bezierCurveTo(x - 9, y - 2, x - 5, y - 10, x, y - 4);
  ctx.bezierCurveTo(x + 5, y - 10, x + 9, y - 2, x, y + 7);
  ctx.fill();
}

export function drawHUD(ctx, values) {
  const { score, distanceM, stageName, hearts, maxHearts, farmerGapPx, muted } = values;
  ctx.textBaseline = 'middle';
  panel(ctx, 12, 10, 250, 64);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'left';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`SCORE ${formatScore(score)}`, 24, 30);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffe8cc';
  ctx.fillText(`${formatDistance(distanceM)}  ·  ${stageName}`, 24, 56);
  // Progress to the forest gate.
  const progress = Math.min(1, distanceM / FINISH_DISTANCE_M);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fillRect(24, 66, 226, 5);
  ctx.fillStyle = '#51cf66';
  ctx.fillRect(24, 66, 226 * progress, 5);

  panel(ctx, CANVAS_WIDTH - 172, 10, 160, 80);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('LIVES', CANVAS_WIDTH - 160, 26);
  for (let i = 0; i < maxHearts; i += 1) {
    heart(ctx, CANVAS_WIDTH - 148 + i * 26, 44, i < hearts);
  }
  // Farmer proximity: the closer he is, the redder the bar.
  const closeness = Math.max(0, Math.min(1, 1 - farmerGapPx / 420));
  ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.fillRect(CANVAS_WIDTH - 160, 76, 136, 6);
  ctx.fillStyle = closeness > 0.75 ? '#e03131' : closeness > 0.45 ? '#fab005' : '#51cf66';
  ctx.fillRect(CANVAS_WIDTH - 160, 76, 136 * closeness, 6);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('FARMER', CANVAS_WIDTH - 160, 66);
  if (closeness > 0.75) {
    ctx.fillStyle = '#ff6b6b';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('HE IS RIGHT BEHIND YOU!', CANVAS_WIDTH / 2, 100);
  }
  if (muted) {
    ctx.fillStyle = '#fff';
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('MUTED (M)', CANVAS_WIDTH - 12, CANVAS_HEIGHT - 14);
  }
}

export function drawTitle(ctx, best) {
  ctx.fillStyle = 'rgba(30, 16, 4, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3bf';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('GOBBLE DASH', CANVAS_WIDTH / 2, 120);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText('A Turkey\u2019s Thanksgiving Escape', CANVAS_WIDTH / 2, 162);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#ffe8cc';
  ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', CANVAS_WIDTH / 2, 200);
  ctx.fillText('Run from the farmyard to the forest. Dodge fences, ovens', CANVAS_WIDTH / 2, 226);
  ctx.fillText('and falling carving knives. Grab corn. Don\u2019t get caught.', CANVAS_WIDTH / 2, 250);
  panel(ctx, CANVAS_WIDTH / 2 - 260, 286, 520, 92);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText('SPACE / CLICK  —  jump          ↓ / S  —  duck & hide', CANVAS_WIDTH / 2, 312);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#ffe8cc';
  ctx.fillText('P — pause      M — mute      R — restart', CANVAS_WIDTH / 2, 342);
  ctx.fillText('Hide behind a hay bale and the farmer loses your trail.', CANVAS_WIDTH / 2, 366);
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO RUN', CANVAS_WIDTH / 2, 428);
  if (best > 0) {
    ctx.fillStyle = '#fff';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Best score: ${formatScore(best)}`, CANVAS_WIDTH / 2, 462);
  }
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.font = '13px sans-serif';
  ctx.fillText('Farmyard  →  Barn  →  Kitchen  →  Freedom', CANVAS_WIDTH / 2, 500);
}

export function drawEnd(ctx, result, stats) {
  const escaped = result === 'escaped';
  ctx.fillStyle = escaped ? 'rgba(20, 60, 20, 0.55)' : 'rgba(60, 10, 10, 0.6)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = escaped ? '#b2f2bb' : '#ffc9c9';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', CANVAS_WIDTH / 2, 130);
  ctx.fillStyle = '#fff';
  ctx.font = '22px sans-serif';
  ctx.fillText(
    escaped
      ? 'You made it to the forest. No turkey dinner tonight!'
      : 'The farmer got you... but the stuffing can wait. Run again!',
    CANVAS_WIDTH / 2,
    176,
  );
  panel(ctx, CANVAS_WIDTH / 2 - 210, 216, 420, 130);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`SCORE  ${formatScore(stats.score)}`, CANVAS_WIDTH / 2, 244);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#ffe8cc';
  ctx.fillText(`Distance: ${formatDistance(stats.distanceM)}  ·  Corn: ${stats.cornCount}`, CANVAS_WIDTH / 2, 276);
  ctx.fillText(`Stage reached: ${stats.stageName}  ·  Time: ${stats.time.toFixed(1)}s`, CANVAS_WIDTH / 2, 304);
  if (stats.best > 0) {
    ctx.fillText(`Best score: ${formatScore(stats.best)}`, CANVAS_WIDTH / 2, 330);
  }
  ctx.fillStyle = '#ffd43b';
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText('PRESS R OR CLICK TO RUN AGAIN', CANVAS_WIDTH / 2, 408);
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText('PAUSED', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 10);
  ctx.font = '18px sans-serif';
  ctx.fillText('Press P to keep running', CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 + 30);
}

export function drawHint(ctx, text) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px sans-serif';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(20, 12, 6, 0.65)';
  ctx.beginPath();
  ctx.roundRect(CANVAS_WIDTH / 2 - w / 2, GROUND_Y - 150, w, 32, 8);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.fillText(text, CANVAS_WIDTH / 2, GROUND_Y - 134);
}
