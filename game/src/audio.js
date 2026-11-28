// Turkey Run — all sound is synthesised with WebAudio, no audio files.
// A tiny synth: short oscillator blips with envelopes, plus a gobble made
// of three fast pitch drops. Mute toggles with M; nothing plays until the
// first user gesture creates the AudioContext.
export class AudioSys {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.22;
      this.master.connect(this.ctx.destination);
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  // One short tone: freq slides from f0 to f1 over `dur` seconds.
  blip(f0, f1, dur, type = 'sine', vol = 1, when = 0) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, f0), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.9 * vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  jump() { this.blip(280, 620, 0.16, 'sine', 0.8); }
  doubleJump() { this.blip(420, 900, 0.14, 'triangle', 0.7); }
  slide() { this.blip(500, 180, 0.12, 'sawtooth', 0.25); }
  pickup() {
    this.blip(880, 880, 0.07, 'sine', 0.7);
    this.blip(1318, 1318, 0.09, 'sine', 0.6, 0.06);
  }
  feather() {
    this.blip(660, 660, 0.08, 'triangle', 0.8);
    this.blip(880, 880, 0.08, 'triangle', 0.8, 0.07);
    this.blip(1320, 1320, 0.14, 'triangle', 0.8, 0.14);
  }
  pie() {
    this.blip(523, 523, 0.1, 'sine', 0.8);
    this.blip(784, 784, 0.16, 'sine', 0.8, 0.09);
  }
  stumble() {
    this.blip(220, 70, 0.28, 'sawtooth', 0.9);
    this.blip(140, 55, 0.3, 'square', 0.4, 0.02);
  }
  // The turkey's signature: three gobbles, each a fast pitch drop.
  gobble() {
    for (let i = 0; i < 3; i++) {
      this.blip(320 - i * 20, 130, 0.11, 'sawtooth', 0.5, i * 0.13);
    }
  }
  milestone() { this.blip(1046, 1046, 0.08, 'sine', 0.5); this.blip(1568, 1568, 0.12, 'sine', 0.5, 0.08); }
  win() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => this.blip(n, n, 0.18, 'triangle', 0.8, i * 0.13));
  }
  lose() {
    const notes = [392, 370, 349, 311];
    notes.forEach((n, i) => this.blip(n, n * 0.94, 0.26, 'sawtooth', 0.45, i * 0.22));
  }
  click() { this.blip(700, 500, 0.05, 'sine', 0.5); }
}
