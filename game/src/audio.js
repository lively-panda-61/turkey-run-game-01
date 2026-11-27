// Synthesised sound: WebAudio bleeps, gobbles and a small autumn tune.
// No audio files, no network. Every method is a safe no-op outside a browser.
export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  ensure() {
    if (this.ctx || typeof window === 'undefined') return;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    } catch {
      this.ctx = null;
    }
  }

  resume() {
    this.ensure();
    if (this.ctx && this.ctx.state === 'suspended') void this.ctx.resume();
  }

  setMuted(muted) {
    this.muted = muted;
    if (muted) this.stopMusic();
  }

  tone(freq, duration, type = 'sine', volume = 0.15, when = 0) {
    if (!this.ctx || this.muted) return;
    const start = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  }

  // A turkey gobble: three fast descending clucks.
  gobble() {
    this.ensure();
    [520, 430, 340].forEach((freq, i) => this.tone(freq, 0.09, 'square', 0.08, i * 0.07));
  }

  jump() {
    this.tone(300, 0.12, 'sine', 0.12);
    this.tone(520, 0.1, 'sine', 0.08, 0.05);
  }

  pickup(golden) {
    this.tone(golden ? 880 : 660, 0.09, 'triangle', 0.14);
    this.tone(golden ? 1320 : 990, 0.12, 'triangle', 0.12, 0.06);
  }

  hit() {
    this.tone(160, 0.25, 'sawtooth', 0.18);
    this.tone(90, 0.3, 'square', 0.12, 0.02);
  }

  spotted() {
    this.tone(740, 0.1, 'square', 0.1);
    this.tone(740, 0.1, 'square', 0.1, 0.14);
  }

  caught() {
    [392, 330, 262, 196].forEach((freq, i) => this.tone(freq, 0.22, 'triangle', 0.14, i * 0.16));
  }

  escaped() {
    [523, 659, 784, 1047].forEach((freq, i) => this.tone(freq, 0.25, 'triangle', 0.14, i * 0.12));
  }

  click() {
    this.tone(700, 0.05, 'sine', 0.08);
  }

  // A gentle autumn loop: C major pentatonic walk, one note per beat.
  startMusic() {
    this.ensure();
    if (!this.ctx || this.muted || this.musicTimer) return;
    const notes = [262, 294, 330, 392, 440, 392, 330, 294, 262, 330, 392, 523, 440, 392, 330, 262];
    this.musicTimer = setInterval(() => {
      if (this.muted) return;
      const freq = notes[this.musicStep % notes.length];
      this.tone(freq, 0.5, 'triangle', 0.05);
      if (this.musicStep % 4 === 0) this.tone(freq / 2, 0.6, 'sine', 0.04);
      this.musicStep += 1;
    }, 320);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
