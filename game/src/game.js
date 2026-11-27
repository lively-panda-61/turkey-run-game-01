// Game: state machine, collisions, scoring hooks and screenshot staging.
// Written fresh for turkey-run-game-01. Pure logic except draw() and sound.
import { GROUND_Y, FINISH_DISTANCE_M } from './config.js';
import { Turkey } from './turkey.js';
import { Farmer } from './farmer.js';
import { World, drawBackground } from './world.js';
import { overlaps, drawObstacle, drawCorn, makeObstacle } from './obstacles.js';
import { SoundEngine } from './audio.js';
import { Input } from './input.js';
import { drawHUD, drawTitle, drawEnd, drawPaused, drawHint, stageLabel } from './hud.js';

export class Game {
  constructor(seed = 42) {
    this.seed = seed;
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(seed);
    this.sound = new SoundEngine();
    this.input = new Input();
    this.state = 'title';
    this.time = 0;
    this.best = 0;
    this.hint = '';
    this.hintTimer = 0;
  }

  start() {
    this.turkey.reset();
    this.farmer.reset();
    this.world.reset();
    this.state = 'playing';
    this.time = 0;
    this.showHint('SPACE / CLICK to jump!');
    this.sound.resume();
    this.sound.gobble();
    this.sound.startMusic();
  }

  restart() {
    this.start();
  }

  togglePause() {
    if (this.state === 'playing') {
      this.state = 'paused';
      this.sound.stopMusic();
    } else if (this.state === 'paused') {
      this.state = 'playing';
      this.sound.startMusic();
    }
  }

  toggleMute() {
    this.sound.setMuted(!this.sound.muted);
    if (!this.sound.muted && this.state === 'playing') this.sound.startMusic();
  }

  showHint(text) {
    this.hint = text;
    this.hintTimer = 2.6;
  }

  // Test helper: force a hit through the normal damage path.
  forceHit() {
    if (this.turkey.takeHit()) {
      this.sound.hit();
      this.farmer.shout();
      if (this.turkey.isDown()) this.endRun('caught');
    }
  }

  endRun(result) {
    this.state = result;
    this.sound.stopMusic();
    if (result === 'caught') this.sound.caught();
    else this.sound.escaped();
    if (this.world.score > this.best) this.best = Math.floor(this.world.score);
  }

  update(dt) {
    if (this.state !== 'playing') return;
    this.time += dt;
    if (this.hintTimer > 0) this.hintTimer -= dt;
    const jump = this.input.consumeJump();
    const duck = this.input.isDucking();
    this.turkey.update(dt, { jump, duck });

    // Hiding: ducked right behind a hay bale, the farmer loses the trail.
    const nearHay = this.world.obstacles.some(
      (o) => o.type === 'haybale' && Math.abs(o.x - this.turkey.x) < 100,
    );
    this.turkey.hiding = this.turkey.ducking && nearHay;

    const slowed = this.turkey.slowTimer > 0;
    this.world.update(dt, { running: true, slowed });
    this.farmer.update(dt, {
      turkeySlowed: slowed,
      turkeyHiding: this.turkey.hiding,
      stageIndex: this.world.stageIndex,
    });
    if (this.turkey.hiding && this.farmer.state === 'search') {
      this.showHint('Hidden! The farmer is searching...');
    }

    const box = this.turkey.box();
    for (const obstacle of this.world.obstacles) {
      if (obstacle.type === 'knife' && obstacle.state === 'telegraph') continue;
      if (overlaps(box, { x: obstacle.x, y: obstacle.y, w: obstacle.w, h: obstacle.h })) {
        if (this.turkey.takeHit()) {
          this.sound.hit();
          this.farmer.shout();
          this.showHint(obstacle.deadly ? 'Ouch! That one really hurts!' : 'Ouch! Keep running!');
        }
        // Push the turkey out of the obstacle so one hit cannot chain.
        if (obstacle.x + obstacle.w > box.x) this.turkey.x = obstacle.x + obstacle.w + 24;
      }
    }
    this.turkey.x = Math.min(this.turkey.x, 240);

    for (const corn of this.world.corns) {
      if (!corn.collected && overlaps(box, { x: corn.x, y: corn.y, w: corn.w, h: corn.h })) {
        corn.collected = true;
        this.world.collectCorn(corn.value);
        this.sound.pickup(corn.golden);
      }
    }

    if (this.world.distanceM > 580 && this.world.distanceM < 620 && this.world.stageIndex === 0) {
      this.showHint('The barn is ahead — knives fall from above!');
    }
    if (this.world.distanceM > 1380 && this.world.distanceM < 1420 && this.world.stageIndex === 1) {
      this.showHint('The kitchen! Mind the hot ovens!');
    }

    if (this.turkey.isDown() || this.farmer.hasCaughtTurkey()) {
      this.endRun('caught');
    } else if (this.world.escaped) {
      this.endRun('escaped');
    }
  }

  hudValues() {
    return {
      score: this.world.score,
      distanceM: this.world.distanceM,
      stageName: stageLabel(this.world.stageIndex),
      hearts: this.turkey.hearts,
      maxHearts: this.turkey.maxHearts,
      farmerGapPx: this.farmer.gapPx,
      muted: this.sound.muted,
      time: this.time,
    };
  }

  endStats() {
    return {
      score: this.world.score,
      distanceM: this.world.distanceM,
      cornCount: this.world.cornCount,
      stageName: stageLabel(this.world.stageIndex),
      time: this.time,
      best: this.best,
    };
  }

  // Build a fixed scene for a screenshot: same seed always stages the same run.
  stageShot(name) {
    if (name === 'play') {
      this.start();
      this.world.placeAt(132);
      // A fence right ahead so the scene reads as a jump in progress.
      const fence = makeObstacle('fence', this.world.scrollPx + 360);
      fence.x = 560;
      this.world.obstacles.push(fence);
      this.turkey.y = GROUND_Y - 90;
      this.turkey.vy = -300;
      this.turkey.onGround = false;
      this.farmer.gapPx = 140;
      this.showHint('Jump the fence!');
    } else if (name === 'kitchen') {
      this.start();
      this.world.placeAt(1650);
      if (!this.world.obstacles.some((o) => o.type === 'oven')) {
        const oven = makeObstacle('oven', this.world.scrollPx + 320);
        oven.x = 520;
        this.world.obstacles.push(oven);
      }
      this.turkey.y = GROUND_Y - 70;
      this.turkey.vy = -200;
      this.turkey.onGround = false;
      this.farmer.gapPx = 120;
      this.farmer.shout();
      this.showHint('The kitchen! Mind the hot ovens!');
    } else if (name === 'end') {
      this.start();
      this.world.placeAt(FINISH_DISTANCE_M);
      this.world.escaped = true;
      this.world.score = 5120;
      this.world.cornCount = 24;
      this.time = 96.4;
      this.state = 'escaped';
      this.best = 5120;
    } else {
      this.turkey.reset();
      this.farmer.reset();
      this.world.reset();
      this.state = 'title';
    }
  }

  draw(ctx) {
    drawBackground(ctx, this.world.stageIndex, this.world.scrollPx, 960, 540);
    for (const corn of this.world.corns) drawCorn(ctx, corn);
    for (const obstacle of this.world.obstacles) drawObstacle(ctx, obstacle);
    this.farmer.draw(ctx, this.turkey.x);
    this.turkey.draw(ctx);
    if (this.state === 'playing' || this.state === 'paused') {
      drawHUD(ctx, this.hudValues());
      if (this.hintTimer > 0 && this.hint) drawHint(ctx, this.hint);
    }
    if (this.state === 'title') drawTitle(ctx, this.best);
    if (this.state === 'caught' || this.state === 'escaped') drawEnd(ctx, this.state, this.endStats());
    if (this.state === 'paused') drawPaused(ctx);
  }
}
