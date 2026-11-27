// The player turkey: jump physics, ducking, hearts and hurt feedback.
// Written fresh for turkey-run-game-01. Pure logic; draw() is the only canvas part.
import { GROUND_Y, GRAVITY_PX_S2, JUMP_VELOCITY, TURKEY_X } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = TURKEY_X;
    this.y = GROUND_Y;
    this.vy = 0;
    this.onGround = true;
    this.ducking = false;
    this.hiding = false;
    this.hearts = 3;
    this.maxHearts = 3;
    this.invulnerableTimer = 0;
    this.slowTimer = 0;
    this.flap = 0;
    this.runCycle = 0;
  }

  tryJump() {
    if (!this.onGround) return false;
    this.vy = JUMP_VELOCITY;
    this.onGround = false;
    this.ducking = false;
    this.hiding = false;
    return true;
  }

  setDuck(ducking) {
    this.ducking = ducking && this.onGround;
  }

  hitWidth() {
    return 46;
  }

  hitHeight() {
    return this.ducking ? 34 : 56;
  }

  box() {
    return { x: this.x - 20, y: this.y - this.hitHeight(), w: this.hitWidth(), h: this.hitHeight() };
  }

  // Returns true when the hit landed; ignored while invulnerable or down.
  takeHit() {
    if (this.invulnerableTimer > 0 || this.hearts <= 0) return false;
    this.hearts -= 1;
    this.invulnerableTimer = 1.5;
    this.slowTimer = 1.0;
    return true;
  }

  isDown() {
    return this.hearts <= 0;
  }

  update(dt, input) {
    if (this.invulnerableTimer > 0) this.invulnerableTimer -= dt;
    if (this.slowTimer > 0) this.slowTimer -= dt;
    if (input.jump) this.tryJump();
    this.setDuck(input.duck);
    this.vy += GRAVITY_PX_S2 * dt;
    this.y += this.vy * dt;
    if (this.y >= GROUND_Y) {
      this.y = GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    }
    this.runCycle += dt * (this.onGround ? 12 : 4);
    this.flap = Math.max(0, this.flap - dt * 3);
  }

  // Canvas art: a plump brown turkey with a fanned tail, red wattle and
  // orange beak, drawn from shapes so the game needs no image files.
  draw(ctx) {
    const blink = this.invulnerableTimer > 0 && Math.floor(this.invulnerableTimer * 12) % 2 === 0;
    if (blink) return;
    const x = this.x;
    const y = this.y;
    const squash = this.ducking ? 0.72 : 1;
    const legSwing = this.onGround ? Math.sin(this.runCycle) * 6 : 3;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, squash);
    // Tail fan.
    ctx.fillStyle = '#8d5a2b';
    for (let i = -2; i <= 2; i += 1) {
      ctx.save();
      ctx.rotate((i * Math.PI) / 10);
      ctx.beginPath();
      ctx.ellipse(-26, -46, 9, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#c98a3d';
      ctx.beginPath();
      ctx.ellipse(-26, -58, 5, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8d5a2b';
      ctx.restore();
    }
    // Legs.
    ctx.strokeStyle = '#e08a2e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(6, -12);
    ctx.lineTo(6 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.ellipse(0, -30, 26, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8d5a2b';
    ctx.beginPath();
    ctx.ellipse(4, -26, 18, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = '#5a3a1e';
    ctx.beginPath();
    ctx.ellipse(-2, -30, 14, 10, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Head.
    ctx.fillStyle = '#7a4a26';
    ctx.beginPath();
    ctx.arc(20, -56, 11, 0, Math.PI * 2);
    ctx.fill();
    // Beak + wattle.
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(29, -58);
    ctx.lineTo(40, -54);
    ctx.lineTo(29, -51);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.ellipse(26, -46, 4, 7, 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(23, -59, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#111';
    ctx.beginPath();
    ctx.arc(24, -59, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
