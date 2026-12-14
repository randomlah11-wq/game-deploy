// 可爱微恐 Web Audio 音效与轻快 BGM
export class CuteAudio {
  constructor() { this.ctx = null; this.muted = false; this.bgmTimer = null; this.step = 0; }
  unlock() {
    if (this.muted) return;
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; this.ctx = new AC(); }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
  }
  toggleMute() {
    this.muted = !this.muted;
    if (this.muted && this.bgmTimer) { clearInterval(this.bgmTimer); this.bgmTimer = null; }
    else if (!this.muted) this.startBgm();
    return this.muted;
  }
  tone(freq, dur = 0.12, type = 'triangle', vol = 0.12, slideTo = null) {
    if (this.muted) return;
    this.unlock(); if (!this.ctx) return;
    const now = this.ctx.currentTime, osc = this.ctx.createOscillator(), g = this.ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(g); g.connect(this.ctx.destination); osc.start(now); osc.stop(now + dur + 0.02);
  }
  sfx(kind) {
    if (this.muted) return;
    if (kind === 'build') this.tone(440, 0.08, 'triangle', 0.14, 700);
    else if (kind === 'upgrade') { this.tone(540, 0.09, 'sine', 0.14, 900); setTimeout(() => this.tone(820, 0.11, 'sine', 0.12, 1120), 65); }
    else if (kind === 'coin') this.tone(1020, 0.07, 'sine', 0.09, 1380);
    else if (kind === 'skill') this.tone(360, 0.18, 'sawtooth', 0.1, 960);
    else if (kind === 'pet') { this.tone(700, 0.08, 'triangle', 0.13, 1020); setTimeout(() => this.tone(880, 0.09, 'triangle', 0.11, 640), 75); }
    else if (kind === 'hit') this.tone(160, 0.08, 'square', 0.08, 90);
    else if (kind === 'boss') this.tone(135, 0.28, 'sawtooth', 0.12, 82);
    else if (kind === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => this.tone(f, 0.18, 'triangle', 0.14), i * 110));
    else if (kind === 'loss') [360, 310, 260, 190].forEach((f, i) => setTimeout(() => this.tone(f, 0.22, 'sawtooth', 0.1), i * 130));
  }
  startBgm() {
    if (this.muted || this.bgmTimer) return;
    const notes = [261.6, 329.6, 392.0, 329.6, 293.7, 349.2, 440.0, 349.2];
    this.bgmTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
      this.tone(notes[this.step++ % notes.length], 0.22, 'sine', 0.032);
    }, 420);
  }
}
