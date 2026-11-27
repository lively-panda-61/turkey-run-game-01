// The farmer: chases the turkey, searches when it hides, lunges when close.
// Written fresh for turkey-run-game-01. Pure logic; draw() is the only canvas part.
import { GROUND_Y } from './config.js';

const CATCH_GAP_PX = 60;
const START_GAP_PX = 280;
const MAX_GAP_PX = 420;
const LUNGE_GAP_PX = 90;

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.gapPx = START_GAP_PX;
    this.state = 'chase';
    this.searchTimer = 0;
    this.runCycle = 0;
    this.shoutTimer = 0;
  }

  // turkeySlowed: the turkey just stumbled, so the farmer gains ground.
  // turkeyHiding: the turkey is ducked behind a hay bale, so he stops to look.
  update(dt, { turkeySlowed, turkeyHiding, stageIndex }) {
    if (turkeyHiding && this.state !== 'search') {
      this.state = 'search';
      this.searchTimer = 1.2;
    }
    if (this.state === 'search') {
      this.searchTimer -= dt;
      if (this.searchTimer <= 0) this.state = 'chase';
      return;
    }
    const closeRate = 46 + stageIndex * 22;
    const backRate = 14;
    if (this.gapPx < LUNGE_GAP_PX) {
      // Desperation lunge: close enough to smell the stuffing, he sprints.
      this.gapPx -= 60 * dt;
    } else if (turkeySlowed) {
      this.gapPx -= closeRate * dt;
    } else {
      this.gapPx += backRate * dt;
    }
    if (this.gapPx > MAX_GAP_PX) this.gapPx = MAX_GAP_PX;
    this.runCycle += dt * 11;
    this.shoutTimer = Math.max(0, this.shoutTimer - dt);
  }

  hasCaughtTurkey() {
    return this.gapPx <= CATCH_GAP_PX;
  }

  shout() {
    this.shoutTimer = 0.9;
  }

  // Canvas art: a farmer in denim overalls, straw hat and boots, pitchfork in hand.
  draw(ctx, turkeyX) {
    const x = turkeyX - this.gapPx;
    if (x < -120) return;
    const y = GROUND_Y;
    const swing = Math.sin(this.runCycle) * 7;
    ctx.save();
    ctx.translate(x, y);
    // Pitchfork.
    ctx.strokeStyle = '#9a7b4f';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(26, -70);
    ctx.lineTo(26 + swing * 0.4, -6);
    ctx.stroke();
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(20, -70);
    ctx.lineTo(20, -84);
    ctx.moveTo(26, -70);
    ctx.lineTo(26, -86);
    ctx.moveTo(32, -70);
    ctx.lineTo(32, -84);
    ctx.stroke();
    // Legs.
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-4, -34);
    ctx.lineTo(-4 + swing, 0);
    ctx.moveTo(6, -34);
    ctx.lineTo(6 - swing, 0);
    ctx.stroke();
    // Overalls.
    ctx.fillStyle = '#3b5bdb';
    ctx.fillRect(-12, -66, 26, 34);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-12, -66, 26, 8);
    // Shirt arms.
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(-14, -62, 8, 26);
    ctx.fillRect(8, -62, 8, 26);
    // Head.
    ctx.fillStyle = '#f2c89b';
    ctx.beginPath();
    ctx.arc(2, -76, 11, 0, Math.PI * 2);
    ctx.fill();
    // Straw hat.
    ctx.fillStyle = '#eab308';
    ctx.beginPath();
    ctx.ellipse(2, -84, 18, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-8, -96, 20, 12);
    // Beard.
    ctx.fillStyle = '#e5e7eb';
    ctx.beginPath();
    ctx.ellipse(4, -68, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Shout bubble when he spots the turkey.
    if (this.shoutTimer > 0 || this.state === 'search') {
      const label = this.state === 'search' ? 'Where did it go?' : 'Get back here!';
      ctx.fillStyle = '#fff';
      ctx.strokeStyle = '#111';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(34, -180, 132, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 42, -164);
    }
    ctx.restore();
  }
}
