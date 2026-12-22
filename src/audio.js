// 8AM Campus 3D — Procedural Web Audio Synthesizer (Zero External Audio Assets)
// Iconic Chinese school bell, Shared-Bike ring-ring, Perfect Parry hit-stop chord, 23:00 blackout drop!

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.muted) return;
    if (!this.ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  tone(freq, dur, type = 'sine', gainVal = 0.08, delay = 0, freqEnd = null) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  play(event) {
    this.unlock();
    switch (event) {
      case 'bell': // Iconic Chinese school morning/class chime!
        this.tone(659.25, 0.2, 'triangle', 0.09, 0);
        this.tone(523.25, 0.2, 'triangle', 0.085, 0.15);
        this.tone(587.33, 0.2, 'triangle', 0.085, 0.30);
        this.tone(392.0, 0.35, 'sine', 0.095, 0.45);
        break;
      case 'bike': // Shared-Bike crisp metallic ring-ring!
        this.tone(1760, 0.08, 'sine', 0.075, 0);
        this.tone(2217, 0.14, 'triangle', 0.07, 0.07);
        break;
      case 'jump': // Snappy bunny-hop
        this.tone(280, 0.11, 'sine', 0.065, 0, 620);
        break;
      case 'checkin':
        this.tone(880, 0.07, 'sine', 0.09, 0);
        this.tone(1318.5, 0.17, 'triangle', 0.1, 0.06);
        break;
      case 'dash':
        this.tone(240, 0.15, 'triangle', 0.08, 0, 780);
        this.tone(560, 0.1, 'sine', 0.055, 0.03, 1080);
        break;
      case 'parry':
        this.tone(125, 0.12, 'triangle', 0.11, 0, 58);
        this.tone(740, 0.1, 'triangle', 0.09, 0.01);
        this.tone(1108.7, 0.22, 'sine', 0.1, 0.05);
        break;
      case 'shield':
        this.tone(540, 0.09, 'triangle', 0.08, 0);
        this.tone(840, 0.14, 'sine', 0.08, 0.05);
        break;
      case 'good':
        this.tone(440, 0.09, 'sine', 0.08, 0);
        this.tone(660, 0.15, 'sine', 0.08, 0.07);
        break;
      case 'coin':
        this.tone(987.77, 0.07, 'triangle', 0.08, 0);
        this.tone(1318.51, 0.18, 'sine', 0.095, 0.06);
        break;
      case 'submit':
        this.tone(523.25, 0.1, 'triangle', 0.1, 0);
        this.tone(659.25, 0.1, 'triangle', 0.1, 0.08);
        this.tone(783.99, 0.15, 'triangle', 0.1, 0.16);
        this.tone(1046.5, 0.3, 'sine', 0.11, 0.24);
        break;
      case 'powercut':
        this.tone(260, 0.36, 'sawtooth', 0.06, 0, 54);
        break;
      case 'dilemma':
        this.tone(480, 0.06, 'square', 0.05, 0, 740);
        this.tone(740, 0.09, 'triangle', 0.07, 0.05);
        break;
      case 'alert':
        this.tone(784, 0.06, 'sine', 0.055, 0);
        this.tone(988, 0.07, 'sine', 0.055, 0.065);
        break;
      case 'hit':
        this.tone(185, 0.15, 'sawtooth', 0.09, 0, 92);
        this.tone(120, 0.2, 'triangle', 0.08, 0.04);
        break;
      case 'lose':
        this.tone(330, 0.16, 'sawtooth', 0.07, 0);
        this.tone(247, 0.18, 'sawtooth', 0.07, 0.14);
        this.tone(185, 0.34, 'sawtooth', 0.07, 0.3);
        break;
      case 'intro_anime': // Dreamy Makoto Shinkai piano arpeggio (Fmaj9 -> G6 -> Em7 -> Am9)
        [
          [349.23, 0.00], [440.00, 0.24], [523.25, 0.48], [659.25, 0.72], [783.99, 0.96],
          [392.00, 1.38], [493.88, 1.62], [587.33, 1.86], [659.25, 2.10],
          [329.63, 2.52], [493.88, 2.76], [587.33, 3.00], [783.99, 3.24],
          [440.00, 3.58], [659.25, 3.80],
        ].forEach(([f, d]) => this.tone(f, 0.58, 'sine', 0.062, d));
        break;
      case 'intro_slam': // Record scratch pitch drop + harsh 05:30 Chinese school alarm!
        this.tone(720, 0.18, 'sawtooth', 0.10, 0.0, 95);
        this.tone(110, 0.32, 'triangle', 0.12, 0.04, 48);
        this.tone(1396.9, 0.11, 'square', 0.055, 0.22);
        this.tone(1396.9, 0.11, 'square', 0.055, 0.38);
        this.tone(1396.9, 0.14, 'square', 0.06, 0.54);
        break;
      case 'outro_sunset': // Warm nostalgic Makoto Shinkai sunset ending chord progression
        [
          [261.63, 0.00, 0.9], [329.63, 0.16, 0.85], [392.00, 0.32, 0.85], [587.33, 0.48, 0.95],
          [246.94, 1.35, 0.9], [392.00, 1.52, 0.85], [493.88, 1.68, 0.9],  [659.25, 1.86, 1.0],
          [220.00, 2.75, 0.9], [329.63, 2.92, 0.85], [523.25, 3.10, 0.95], [659.25, 3.28, 1.05],
          [174.61, 4.15, 1.0], [261.63, 4.32, 0.95], [440.00, 4.50, 1.0],  [523.25, 4.72, 1.2],
          [261.63, 5.75, 1.5], [392.00, 5.95, 1.45], [523.25, 6.15, 1.5],  [659.25, 6.38, 1.7],
        ].forEach(([f, d, dur]) => this.tone(f, dur, 'sine', 0.058, d));
        break;
      case 'outro_night': // Quiet 23:30 dorm blackout nocturnal piano notes
        [
          [329.63, 0.0, 0.9], [293.66, 0.65, 0.9], [246.94, 1.3, 1.0], [220.0, 2.0, 1.4],
        ].forEach(([f, d, dur]) => this.tone(f, dur, 'sine', 0.055, d));
        break;
      case 'wechat': // Crisp authentic WeChat message notification double-ping!
        this.tone(880, 0.075, 'sine', 0.085, 0);
        this.tone(1174.66, 0.13, 'triangle', 0.09, 0.07);
        break;
      case 'chalk_stop': // Uncanny analog-horror sudden chalk snap + low fluorescent tube hum!
        this.tone(1680, 0.04, 'square', 0.06, 0, 420);
        this.tone(58, 0.75, 'sawtooth', 0.065, 0.06, 52);
        this.tone(116, 0.65, 'triangle', 0.045, 0.10, 112);
        break;
      case 'horror_stare': // Piercing analog horror dissonant sting + sub-bass heartbeat thud!
        this.tone(55, 0.85, 'sawtooth', 0.12, 0, 38);
        this.tone(123.47, 0.72, 'sawtooth', 0.08, 0.02, 116.54);
        this.tone(130.81, 0.72, 'sawtooth', 0.075, 0.02, 123.47);
        this.tone(1180, 0.45, 'sine', 0.05, 0.04, 980);
        break;
      default:
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
