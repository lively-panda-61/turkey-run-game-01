// Tests for game/src/farmer.js — the chasing farmer: chase, search, corner, catch.
// Gobble Dash: a turkey escape game. Written fresh for turkey-run-game-01.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Farmer } from '../game/src/farmer.js';

test('farmer starts behind the turkey, chasing', () => {
  const f = new Farmer();
  assert.equal(f.state, 'chase');
  assert.ok(f.gapPx > 150, 'starts well behind');
  assert.equal(f.hasCaughtTurkey(), false);
});

test('clean running pushes the farmer back; stumbling lets him close in', () => {
  const f = new Farmer();
  const start = f.gapPx;
  f.update(1, { turkeySlowed: false, turkeyHiding: false, stageIndex: 0 });
  assert.ok(f.gapPx > start, 'clean run widens the gap');
  const afterClean = f.gapPx;
  f.update(1, { turkeySlowed: true, turkeyHiding: false, stageIndex: 0 });
  assert.ok(f.gapPx < afterClean, 'a stumble lets the farmer close in');
});

test('hiding makes the farmer stop and search, freezing the gap', () => {
  const f = new Farmer();
  f.update(0.5, { turkeySlowed: false, turkeyHiding: true, stageIndex: 0 });
  assert.equal(f.state, 'search');
  const gap = f.gapPx;
  f.update(0.5, { turkeySlowed: false, turkeyHiding: true, stageIndex: 0 });
  assert.ok(Math.abs(f.gapPx - gap) < 1, 'gap frozen while searching');
  f.update(2, { turkeySlowed: false, turkeyHiding: false, stageIndex: 0 });
  assert.equal(f.state, 'chase', 'search ends and the chase resumes');
});

test('in the kitchen the farmer hunts harder', () => {
  const farm = new Farmer();
  const kitchen = new Farmer();
  farm.update(1, { turkeySlowed: true, turkeyHiding: false, stageIndex: 0 });
  kitchen.update(1, { turkeySlowed: true, turkeyHiding: false, stageIndex: 2 });
  assert.ok(kitchen.gapPx < farm.gapPx, 'kitchen farmer closes faster');
});

test('gap at zero means caught', () => {
  const f = new Farmer();
  f.gapPx = 61;
  assert.equal(f.hasCaughtTurkey(), false);
  f.update(1, { turkeySlowed: true, turkeyHiding: false, stageIndex: 2 });
  assert.equal(f.hasCaughtTurkey(), true);
});

test('reset puts the farmer back behind the turkey', () => {
  const f = new Farmer();
  f.update(3, { turkeySlowed: true, turkeyHiding: false, stageIndex: 2 });
  f.reset();
  assert.equal(f.state, 'chase');
  assert.ok(f.gapPx > 150);
  assert.equal(f.hasCaughtTurkey(), false);
});
