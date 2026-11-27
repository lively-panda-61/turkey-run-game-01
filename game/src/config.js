// Tuning constants and stage rules for Gobble Dash, a turkey escape game.
// Written fresh for turkey-run-game-01. No network, no libraries.
export const CANVAS_WIDTH = 960;
export const CANVAS_HEIGHT = 540;
export const GROUND_Y = 460;
export const TURKEY_X = 200;
export const PX_PER_METER = 50;
export const GRAVITY_PX_S2 = 2400;
export const JUMP_VELOCITY = -820;
export const FINISH_DISTANCE_M = 2200;

export const STAGES = [
  { name: 'Farmyard', fromM: 0, toM: 600, sky: ['#ffd9a0', '#ff9e57'], ground: '#8a6b3a' },
  { name: 'Barn', fromM: 600, toM: 1400, sky: ['#ffb37a', '#e2603f'], ground: '#7a5a30' },
  { name: 'Kitchen', fromM: 1400, toM: 2200, sky: ['#f7c873', '#c65a2e'], ground: '#6e4a2c' },
];

export function stageForDistance(distanceM) {
  for (const stage of STAGES) {
    if (distanceM >= stage.fromM && distanceM < stage.toM) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexForDistance(distanceM) {
  for (let i = 0; i < STAGES.length; i += 1) {
    if (distanceM >= STAGES[i].fromM && distanceM < STAGES[i].toM) return i;
  }
  return STAGES.length - 1;
}

// Run speed in px/s: faster every stage and with distance, capped so jumps stay fair.
export function speedForDistance(distanceM) {
  const stage = stageIndexForDistance(distanceM);
  const speed = 260 + stage * 40 + distanceM * 0.02;
  return Math.min(speed, 520);
}

// Score: 2 points per metre run, 10 per corn (golden corn is worth 50, added by the caller).
export function scoreForRun(distanceM, cornCount) {
  return Math.floor(distanceM) * 2 + cornCount * 10;
}
