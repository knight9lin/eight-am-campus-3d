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
      default:
        break;
    }
  }
}

export const soundEngine = new SoundEngine();
