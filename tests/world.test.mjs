// Tests for game/src/world.js — distance, score, stages, speed, escape.
// Gobble Dash: a turkey escape game. Written fresh for turkey-run-game-01.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../game/src/world.js';
import { FINISH_DISTANCE_M } from '../game/src/config.js';

test('world starts at zero distance in the farmyard', () => {
  const w = new World(42);
  assert.equal(w.distanceM, 0);
  assert.equal(w.score, 0);
  assert.equal(w.stageIndex, 0);
  assert.equal(w.escaped, false);
});

test('running advances distance and score', () => {
  const w = new World(42);
  w.update(1, { running: true, slowed: false });
  assert.ok(w.distanceM > 0);
  assert.ok(w.score > 0);
  const d1 = w.distanceM;
  w.update(1, { running: true, slowed: false });
  assert.ok(w.distanceM > d1);
});

test('being slowed earns less distance than clean running', () => {
  const clean = new World(42);
  const slow = new World(42);
  clean.update(1, { running: true, slowed: false });
  slow.update(1, { running: true, slowed: true });
  assert.ok(slow.distanceM < clean.distanceM);
});

test('stages advance as the turkey covers ground', () => {
  const w = new World(42);
  w.distanceM = 599;
  w.update(0.01, { running: true, slowed: false });
  assert.equal(w.stageIndex, 0);
  w.distanceM = 600;
  w.update(0.01, { running: true, slowed: false });
  assert.equal(w.stageIndex, 1);
  w.distanceM = 1400;
  w.update(0.01, { running: true, slowed: false });
  assert.equal(w.stageIndex, 2);
});

test('reaching the finish line escapes', () => {
  const w = new World(42);
  w.distanceM = FINISH_DISTANCE_M - 1;
  w.update(1, { running: true, slowed: false });
  assert.equal(w.escaped, true);
});

test('collecting corn adds its value to the score', () => {
  const w = new World(42);
  w.collectCorn(10);
  assert.equal(w.score, 10);
  w.collectCorn(50);
  assert.equal(w.score, 60);
});

test('the world spawns obstacles ahead and drops them behind', () => {
  const w = new World(42);
  w.update(2, { running: true, slowed: false });
  assert.ok(w.obstacles.length > 0, 'obstacles appear ahead');
  const before = w.obstacles.length;
  w.update(20, { running: true, slowed: false });
  assert.ok(w.obstacles.length <= before + 12, 'old obstacles are pruned');
  for (const o of w.obstacles) assert.ok(o.x > -400, 'nothing lingers far behind');
});

test('reset returns the world to the farmyard start', () => {
  const w = new World(42);
  w.update(5, { running: true, slowed: false });
  w.collectCorn(50);
  w.reset();
  assert.equal(w.distanceM, 0);
  assert.equal(w.score, 0);
  assert.equal(w.stageIndex, 0);
  assert.equal(w.escaped, false);
});
