// Tests for game/src/game.js — state machine, HUD values, screenshot staging.
// Gobble Dash: a turkey escape game. Written fresh for turkey-run-game-01.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Game } from '../game/src/game.js';

test('game opens on the title screen', () => {
  const g = new Game(42);
  assert.equal(g.state, 'title');
});

test('starting begins a run; pausing freezes it; resuming continues', () => {
  const g = new Game(42);
  g.start();
  assert.equal(g.state, 'playing');
  g.update(1);
  assert.ok(g.world.distanceM > 0);
  g.togglePause();
  assert.equal(g.state, 'paused');
  const d = g.world.distanceM;
  g.update(1);
  assert.equal(g.world.distanceM, d, 'paused world does not advance');
  g.togglePause();
  assert.equal(g.state, 'playing');
});

test('losing all hearts ends the run caught', () => {
  const g = new Game(42);
  g.start();
  g.turkey.hearts = 1;
  g.turkey.invulnerableTimer = 0;
  g.forceHit();
  assert.equal(g.state, 'caught');
  assert.equal(g.turkey.hearts, 0);
});

test('the farmer catching the turkey ends the run caught', () => {
  const g = new Game(42);
  g.start();
  g.farmer.gapPx = 61;
  g.update(1);
  assert.equal(g.state, 'caught');
});

test('reaching the forest gate ends the run escaped', () => {
  const g = new Game(42);
  g.start();
  g.world.distanceM = 2199;
  g.update(1);
  assert.equal(g.state, 'escaped');
});

test('restart from an end screen starts a fresh run', () => {
  const g = new Game(42);
  g.start();
  g.world.distanceM = 2199;
  g.update(1);
  assert.equal(g.state, 'escaped');
  g.restart();
  assert.equal(g.state, 'playing');
  assert.equal(g.world.distanceM, 0);
  assert.equal(g.turkey.hearts, 3);
});

test('HUD values report score, distance, stage and hearts', () => {
  const g = new Game(42);
  g.start();
  g.update(1);
  const hud = g.hudValues();
  assert.ok(hud.score >= 0);
  assert.ok(hud.distanceM > 0);
  assert.equal(hud.stageName, 'Farmyard');
  assert.equal(hud.hearts, 3);
  assert.ok(hud.farmerGapPx > 0);
});

test('shot staging builds deterministic scenes for screenshots', () => {
  const title = new Game(7);
  title.stageShot('title');
  assert.equal(title.state, 'title');

  const play = new Game(7);
  play.stageShot('play');
  assert.equal(play.state, 'playing');
  assert.ok(play.world.distanceM > 50, 'play shot is mid-run');
  assert.ok(play.world.obstacles.length > 0, 'play shot shows obstacles');

  const kitchen = new Game(7);
  kitchen.stageShot('kitchen');
  assert.equal(kitchen.state, 'playing');
  assert.equal(kitchen.world.stageIndex, 2);
  assert.ok(kitchen.world.obstacles.some((o) => o.type === 'oven'), 'kitchen shot shows an oven');

  const end = new Game(7);
  end.stageShot('end');
  assert.equal(end.state, 'escaped');

  const again = new Game(7);
  again.stageShot('play');
  assert.equal(again.world.distanceM, play.world.distanceM, 'same seed stages the same run');
});

test('unknown shot names fall back to the title screen', () => {
  const g = new Game(42);
  g.stageShot('nope');
  assert.equal(g.state, 'title');
});
