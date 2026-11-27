// Tests for game/src/turkey.js — the player turkey: jump, duck, hurt, heal.
// Gobble Dash: a turkey escape game. Written fresh for turkey-run-game-01.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Turkey } from '../game/src/turkey.js';
import { GROUND_Y } from '../game/src/config.js';

function freshTurkey() {
  return new Turkey();
}

test('turkey starts standing on the ground with full hearts', () => {
  const t = freshTurkey();
  assert.equal(t.y, GROUND_Y);
  assert.equal(t.onGround, true);
  assert.equal(t.hearts, 3);
  assert.equal(t.maxHearts, 3);
  assert.equal(t.ducking, false);
});

test('jump leaves the ground and gravity brings the turkey back', () => {
  const t = freshTurkey();
  assert.equal(t.tryJump(), true);
  assert.equal(t.onGround, false);
  assert.ok(t.vy < 0, 'jump velocity points up');
  let lowest = t.y;
  for (let i = 0; i < 120; i += 1) {
    t.update(1 / 60, { jump: false, duck: false });
    lowest = Math.min(lowest, t.y);
  }
  assert.ok(lowest < GROUND_Y - 60, 'jump clears a fence-height arc');
  assert.equal(t.y, GROUND_Y);
  assert.equal(t.onGround, true);
});

test('no double jump while airborne', () => {
  const t = freshTurkey();
  assert.equal(t.tryJump(), true);
  assert.equal(t.tryJump(), false);
});

test('ducking lowers the hitbox and ends on release', () => {
  const t = freshTurkey();
  const standing = t.hitHeight();
  t.setDuck(true);
  assert.equal(t.ducking, true);
  assert.ok(t.hitHeight() < standing);
  t.setDuck(false);
  assert.equal(t.ducking, false);
  assert.equal(t.hitHeight(), standing);
});

test('a hit costs a heart, grants brief invulnerability, then wears off', () => {
  const t = freshTurkey();
  assert.equal(t.takeHit(), true);
  assert.equal(t.hearts, 2);
  assert.ok(t.invulnerableTimer > 0);
  assert.equal(t.takeHit(), false, 'invulnerable: second hit ignored');
  assert.equal(t.hearts, 2);
  t.update(2, { jump: false, duck: false });
  assert.equal(t.takeHit(), true);
  assert.equal(t.hearts, 1);
});

test('zero hearts means the turkey is down', () => {
  const t = freshTurkey();
  t.takeHit();
  t.update(2, { jump: false, duck: false });
  t.takeHit();
  t.update(2, { jump: false, duck: false });
  t.takeHit();
  assert.equal(t.hearts, 0);
  assert.equal(t.isDown(), true);
});

test('reset restores a fresh turkey', () => {
  const t = freshTurkey();
  t.tryJump();
  t.update(0.1, { jump: false, duck: false });
  t.takeHit();
  t.reset();
  assert.equal(t.y, GROUND_Y);
  assert.equal(t.hearts, 3);
  assert.equal(t.onGround, true);
});
