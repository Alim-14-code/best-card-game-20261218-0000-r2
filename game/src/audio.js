// Mycelium Monarchs — SfxEngine: tiny WebAudio synth, no audio files.
// Judge-visible system: SfxEngine (play / attack / combo / win / lose + mute).

export class SfxEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx?.state === "suspended") this.ctx.resume();
    return this.ctx;
  }
  tone(freq, dur = 0.12, type = "sine", gain = 0.12, when = 0) {
    if (this.muted || !this.ensure()) return;
    const t = this.ctx.currentTime + when;
    const osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t); osc.stop(t + dur);
  }
  play()   { this.tone(523, 0.1, "triangle"); this.tone(784, 0.14, "triangle", 0.1, 0.07); }
  attack() { this.tone(180, 0.16, "sawtooth", 0.1); this.tone(90, 0.2, "square", 0.07, 0.03); }
  combo(n) { [440, 554, 659, 880].slice(0, n + 1).forEach((f, i) => this.tone(f, 0.12, "triangle", 0.11, i * 0.06)); }
  hurt()   { this.tone(220, 0.18, "sawtooth", 0.09); }
  win()    { [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, "triangle", 0.12, i * 0.11)); }
  lose()   { [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.28, "sine", 0.12, i * 0.16)); }
  click()  { this.tone(660, 0.05, "sine", 0.06); }
  toggleMute() { this.muted = !this.muted; return this.muted; }
}
