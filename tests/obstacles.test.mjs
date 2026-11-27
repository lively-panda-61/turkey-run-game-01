// Tests for game/src/obstacles.js — fences, hay bales, ovens, knives, pumpkins, corn.
// Gobble Dash: a turkey escape game. Written fresh for turkey-run-game-01.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  makeObstacle, makeCorn, spawnPlan, overlaps, OBSTACLE_TYPES,
} from '../game/src/obstacles.js';

test('every obstacle type has a size, a danger and a stage', () => {
  for (const [name, def] of Object.entries(OBSTACLE_TYPES)) {
    assert.ok(def.width > 0 && def.height > 0, `${name} has size`);
    assert.ok(def.stage >= 0 && def.stage <= 2, `${name} stage in range`);
    assert.equal(typeof def.deadly, 'boolean');
  }
  assert.ok('fence' in OBSTACLE_TYPES);
  assert.ok('oven' in OBSTACLE_TYPES);
  assert.ok('knife' in OBSTACLE_TYPES);
  assert.ok('haybale' in OBSTACLE_TYPES);
});

test('oven only appears from the kitchen stage on', () => {
  assert.equal(OBSTACLE_TYPES.oven.stage, 2);
  assert.equal(OBSTACLE_TYPES.fence.stage, 0);
});

test('overlaps detects AABB hits and misses', () => {
  const a = { x: 100, y: 400, w: 40, h: 60 };
  assert.equal(overlaps(a, { x: 130, y: 430, w: 30, h: 30 }), true);
  assert.equal(overlaps(a, { x: 200, y: 400, w: 30, h: 30 }), false);
  assert.equal(overlaps(a, { x: 100, y: 300, w: 40, h: 60 }), false);
});

test('a fence hitbox sits on the ground and a knife falls from above', () => {
  const fence = makeObstacle('fence', 500);
  assert.ok(fence.y + fence.h >= 455, 'fence touches the ground');
  const knife = makeObstacle('knife', 500);
  assert.ok(knife.y < 200, 'knife starts in the air');
  assert.equal(knife.state, 'telegraph');
});

test('a knife telegraphs before it falls and then lands', () => {
  const knife = makeObstacle('knife', 500);
  knife.update(0.3, 300);
  assert.equal(knife.state, 'telegraph');
  knife.update(0.3, 300);
  assert.equal(knife.state, 'falling');
  for (let i = 0; i < 60; i += 1) knife.update(1 / 60, 300);
  assert.equal(knife.state, 'landed');
});

test('spawnPlan keeps obstacles far enough apart to jump between them', () => {
  for (const stage of [0, 1, 2]) {
    const plan = spawnPlan(stage, 0, 42);
    assert.ok(plan.length >= 8, `stage ${stage} spawns a run of obstacles`);
    for (let i = 1; i < plan.length; i += 1) {
      const gap = plan[i].x - (plan[i - 1].x + plan[i - 1].w);
      assert.ok(gap >= 300, `stage ${stage} gap ${gap} is jumpable`);
    }
  }
});

test('spawnPlan is deterministic for the same seed', () => {
  const a = spawnPlan(1, 0, 7);
  const b = spawnPlan(1, 0, 7);
  assert.deepEqual(a, b);
  const c = spawnPlan(1, 0, 8);
  assert.notDeepEqual(a, c);
});

test('corn is collectable and golden corn is worth more', () => {
  const corn = makeCorn(300, 400, false);
  assert.equal(corn.value, 10);
  assert.equal(corn.collected, false);
  corn.collected = true;
  assert.equal(corn.collected, true);
  assert.equal(makeCorn(300, 400, true).value, 50);
});
