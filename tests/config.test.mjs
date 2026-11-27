// Tests for game/src/config.js — tuning constants and stage progression.
// Gobble Dash: a turkey escape game. Written fresh for turkey-run-game-01.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, GROUND_Y, STAGES, FINISH_DISTANCE_M,
  scoreForRun, stageForDistance, speedForDistance,
} from '../game/src/config.js';

test('canvas and ground constants are sane for a 16:9 desktop game', () => {
  assert.equal(CANVAS_WIDTH, 960);
  assert.equal(CANVAS_HEIGHT, 540);
  assert.ok(GROUND_Y > 400 && GROUND_Y < CANVAS_HEIGHT);
});

test('three stages cover farmyard, barn and kitchen in order', () => {
  assert.equal(STAGES.length, 3);
  assert.equal(STAGES[0].name, 'Farmyard');
  assert.equal(STAGES[1].name, 'Barn');
  assert.equal(STAGES[2].name, 'Kitchen');
  assert.equal(STAGES[0].fromM, 0);
  assert.equal(STAGES[2].toM, FINISH_DISTANCE_M);
  for (let i = 1; i < STAGES.length; i += 1) {
    assert.equal(STAGES[i].fromM, STAGES[i - 1].toM);
  }
});

test('stageForDistance maps distance to the right stage', () => {
  assert.equal(stageForDistance(0).name, 'Farmyard');
  assert.equal(stageForDistance(599).name, 'Farmyard');
  assert.equal(stageForDistance(600).name, 'Barn');
  assert.equal(stageForDistance(1399).name, 'Barn');
  assert.equal(stageForDistance(1400).name, 'Kitchen');
  assert.equal(stageForDistance(2199).name, 'Kitchen');
  assert.equal(stageForDistance(2200).name, 'Kitchen');
});

test('speed grows with distance and stage but stays fair', () => {
  const start = speedForDistance(0);
  const mid = speedForDistance(1000);
  const end = speedForDistance(2100);
  assert.ok(start >= 200 && start <= 320, `start speed ${start}`);
  assert.ok(mid > start, 'speed rises by mid game');
  assert.ok(end > mid, 'speed rises toward the kitchen');
  assert.ok(end <= 560, `top speed ${end} must stay jumpable`);
});

test('score rewards distance and corn', () => {
  assert.equal(scoreForRun(0, 0), 0);
  assert.ok(scoreForRun(100, 0) > scoreForRun(50, 0));
  assert.ok(scoreForRun(100, 5) > scoreForRun(100, 0));
  assert.equal(scoreForRun(100, 1) - scoreForRun(100, 0), 10);
});
