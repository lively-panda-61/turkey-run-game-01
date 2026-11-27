// Keyboard + mouse input: jump on Space / ArrowUp / click, duck on ArrowDown / S,
// pause on P, mute on M, restart on R. Edge-triggered jumps, held ducks.
export class Input {
  constructor() {
    this.keys = new Set();
    this.jumpQueued = false;
    this.clicked = false;
    this.onAction = null;
  }

  attach(canvas) {
    if (typeof window === 'undefined' || !canvas) return;
    window.addEventListener('keydown', (event) => {
      if (['Space', 'ArrowUp', 'ArrowDown'].includes(event.code)) event.preventDefault();
      if (event.repeat) return;
      this.keys.add(event.code);
      if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
        this.jumpQueued = true;
      }
      if (this.onAction) this.onAction(event.code);
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.code);
    });
    canvas.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      this.jumpQueued = true;
      this.clicked = true;
    });
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  }

  // One jump per press; the game consumes the queue each frame.
  consumeJump() {
    const jump = this.jumpQueued;
    this.jumpQueued = false;
    return jump;
  }

  consumeClick() {
    const clicked = this.clicked;
    this.clicked = false;
    return clicked;
  }

  isDucking() {
    return this.keys.has('ArrowDown') || this.keys.has('KeyS');
  }

  // Test / staging helper: press jump without a real keyboard.
  pressJump() {
    this.jumpQueued = true;
  }

  holdDuck(ducking) {
    if (ducking) this.keys.add('ArrowDown');
    else this.keys.delete('ArrowDown');
  }
}
