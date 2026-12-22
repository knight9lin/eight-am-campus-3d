// GAOKAO 05:30 — Online Contextual UCB1 AI Head Teacher Director + Cross-Run Persistent Memory
// Learns each player's high-school survival habits (parries, freeze-acting, dash routes, burnout patterns)
// in real time via EWMA Q-value updates and carries damped belief priors across runs via localStorage!

export const NEMESIS_STORAGE_KEY = 'gaokao_0530_ai_nemesis_v2';

export const TACTIC_CATALOG = {
  PING_SWARM: {
    id: 'PING_SWARM',
    name: 'WuSan Homework Barrage',
    short: '五三题海 (Homework)',
    color: '#ff3b5c',
    desc: 'Fires dodgeable 3D red Homework/Mock-Exam bombs—time [SPACE] to Perfect-Parry for +8% Readiness!',
  },
  FLASH_BAIT: {
    id: 'FLASH_BAIT',
    name: 'PE Class Stolen by Math!',
    short: '体育课被占 (PE Ambush)',
    color: '#ffb800',
    desc: 'Tempts you with a bright "Free PE Period / Milk Tea" trap that snaps into a Math Teacher pop-quiz!',
  },
  DORM_NOISE: {
    id: 'DORM_NOISE',
    name: '23:30 Snore & Bell Shockwave',
    short: '午夜钟声 (Shockwave)',
    color: '#a78bfa',
    desc: 'Emits an expanding dorm/bell stress ring—press [J] to Jump cleanly over it for +50 style pts!',
  },
  HALLWAY_CHATTER: {
    id: 'HALLWAY_CHATTER',
    name: 'Head Teacher Death Stare',
    short: '班主任凝视 (Death Stare)',
    color: '#fb923c',
    desc: 'Sweeps the crimson gaze cone & patrols campus—FREEZE or hold [SPACE] inside the cone to fake studying!',
  },
  GROUP_FREELOADER: {
    id: 'GROUP_FREELOADER',
    name: 'Surprise Pop-Quiz Siren',
    short: '突击周测 (Pop Quiz)',
    color: '#38e8ff',
    desc: 'Triggers an immediate high-school pressure spike—forces fast movement to Golden Key-Points!',
  },
  HIDDEN_FEE: {
    id: 'HIDDEN_FEE',
    name: 'Mock Ranking Anxiety',
    short: '月考放榜 (Rank Drop)',
    color: '#f43f5e',
    desc: 'Posts class mock rankings on the bulletin board—drains Sanity unless you grab Mom’s Soup or Track breathers.',
  },
};

const ARM_IDS = Object.keys(TACTIC_CATALOG);

export function loadNemesisMemory() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(NEMESIS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function saveNemesisMemory(mem) {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(NEMESIS_STORAGE_KEY, JSON.stringify(mem));
  } catch {}
}

export function clearNemesisMemory() {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(NEMESIS_STORAGE_KEY);
  } catch {}
}

export class AdaptiveAIDirector {
  constructor(rng = Math.random, priorMemory = null) {
    this.rng = rng;
    this.alpha = 0.36;
    this.exploreC = 0.56;
    this.totalPulls = 0;
    this.nemesisLevel = 1;
    this.runsPlayed = 0;
    this.nemesisOpeningTaunt = 'Head Teacher AI calibrating your 05:30 high-school survival habits…';
    this.arms = {};
    this.qHistory = [];

    for (const id of ARM_IDS) {
      this.arms[id] = {
        ...TACTIC_CATALOG[id],
        qValue: 0.5,
        pulls: 0,
        lastReward: 0.5,
        lastContextScore: 0.5,
      };
    }

    if (priorMemory && priorMemory.arms) {
      this.runsPlayed = Number(priorMemory.runsPlayed || 0);
      this.nemesisLevel = Math.min(9, 1 + this.runsPlayed);
      for (const id of ARM_IDS) {
        const prevQ = Number(priorMemory.arms[id]);
        if (Number.isFinite(prevQ)) {
          this.arms[id].qValue = Number((0.5 + (prevQ - 0.5) * 0.42).toFixed(3));
        }
      }
      if (priorMemory.topWeakness) {
        this.nemesisOpeningTaunt = `Run #${this.runsPlayed + 1} (LV.${this.nemesisLevel}): I remember "${priorMemory.topWeakness}" — no mercy this countdown!`;
      }
    }

    this.profile = {
      studyDwellSec: 0,
      dormDwellSec: 0,
      canteenMeals: 0,
      soupGrabs: 0,
      trackJogs: 0,
      sparksCollected: 0,
      shieldBlocks: 0,
      perfectParries: 0,
      stareFakeActs: 0,
      stareCaught: 0,
      dashesUsed: 0,
      jumpsOverNoise: 0,
      baitsTaken: 0,
      baitsResisted: 0,
      pingsHit: 0,
      dilemmasChosen: 0,
    };

    this.lastDecision = {
      armId: null,
      armName: 'Observing Student…',
      ucbScore: 0.5,
      reason: this.nemesisOpeningTaunt,
      playerWeakness: this.runsPlayed > 0 ? `Prior Run #${this.runsPlayed} Profile Loaded` : 'Calibrating Habits…',
    };

    this.recordHistorySnapshot(0);
  }

  recordHistorySnapshot(elapsedSec = 0) {
    this.qHistory.push({
      t: Number(elapsedSec.toFixed(1)),
      PING_SWARM: Number(this.arms.PING_SWARM.qValue.toFixed(3)),
      FLASH_BAIT: Number(this.arms.FLASH_BAIT.qValue.toFixed(3)),
      HALLWAY_CHATTER: Number(this.arms.HALLWAY_CHATTER.qValue.toFixed(3)),
      GROUP_FREELOADER: Number(this.arms.GROUP_FREELOADER.qValue.toFixed(3)),
    });
    if (this.qHistory.length > 26) this.qHistory.shift();
  }

  observe(dt, state) {
    if (state.currentZoneId === 'library') this.profile.studyDwellSec += dt;
    if (state.currentZoneId === 'dorm') this.profile.dormDwellSec += dt;
  }

  computeContextScore(armId, s) {
    switch (armId) {
      case 'PING_SWARM': {
        const parryPenalty = Math.min(0.42, (this.profile.shieldBlocks + this.profile.perfectParries) * 0.085);
        return Math.max(0.12, Math.min(0.96, 0.58 + (s.flowMultiplier - 1) * 0.14 - parryPenalty));
      }
      case 'FLASH_BAIT': {
        const tiredNeed = s.sanity < 68 || s.energy < 65 ? 0.30 : 0.10;
        const resistPenalty = Math.min(0.32, this.profile.baitsResisted * 0.09);
        return Math.max(0.12, Math.min(0.96, 0.44 + tiredNeed + this.profile.baitsTaken * 0.14 - resistPenalty));
      }
      case 'DORM_NOISE': {
        const lateBonus = s.clockHour >= 19.5 ? 0.28 : 0.08;
        const jumpPen = Math.min(0.30, this.profile.jumpsOverNoise * 0.09);
        return Math.max(0.12, Math.min(0.95, 0.36 + lateBonus + (s.energy < 45 ? 0.2 : 0) - jumpPen));
      }
      case 'HALLWAY_CHATTER': {
        const actPen = Math.min(0.3, this.profile.stareFakeActs * 0.08);
        return Math.max(0.16, Math.min(0.96, 0.52 + (s.eightAmActive ? 0.22 : 0.10) + this.profile.stareCaught * 0.14 - actPen));
      }
      case 'GROUP_FREELOADER': {
        return Math.max(0.14, Math.min(0.94, 0.36 + (s.readiness > 45 ? 0.32 : 0.12)));
      }
      case 'HIDDEN_FEE': {
        return Math.max(0.14, Math.min(0.92, s.sanity < 55 ? 0.72 : 0.38));
      }
      default:
        return 0.5;
    }
  }

  detectPlayerWeakness(s) {
    if (this.profile.stareCaught >= 2) return 'Caught Moving Under Death Stare';
    if (this.profile.baitsTaken >= 1) return 'Fell for Fake PE / Milk Tea Trap';
    if (this.profile.pingsHit >= 2) return 'Overwhelmed by Homework Barrage';
    if (this.profile.perfectParries >= 2) return 'Homework Parry Master — Shifting Tactics!';
    if (this.profile.stareFakeActs >= 2) return 'Oscar-Level Fake Studying Actor!';
    if (s.energy < 35) return '05:30 Sleep Deprivation Danger';
    if (s.sanity < 38) return 'Gaokao Burnout Danger';
    return 'High-School Sprinter — Probing Habits';
  }

  chooseNextAction(state) {
    this.totalPulls += 1;
    let bestId = ARM_IDS[0];
    let bestScore = -Infinity;

    for (const id of ARM_IDS) {
      const arm = this.arms[id];
      const ctx = this.computeContextScore(id, state);
      arm.lastContextScore = ctx;
      const exploreBonus = arm.pulls === 0
        ? 0.50
        : this.exploreC * Math.sqrt(Math.log(this.totalPulls + 1) / arm.pulls);
      const ucb = 0.54 * arm.qValue + 0.46 * ctx + exploreBonus + (this.rng() - 0.5) * 0.04;
      if (ucb > bestScore) {
        bestScore = ucb;
        bestId = id;
      }
    }

    const chosen = this.arms[bestId];
    chosen.pulls += 1;
    const weakness = this.detectPlayerWeakness(state);

    let reason = `UCB1 selected ${chosen.short} (Q=${chosen.qValue.toFixed(2)}, Ctx=${chosen.lastContextScore.toFixed(2)}).`;
    if (bestId === 'HALLWAY_CHATTER') {
      reason = `Head Teacher Death Stare active! FREEZE or hold [SPACE] inside the crimson cone to fake studying!`;
    } else if (bestId === 'PING_SWARM') {
      reason = `Launching WuSan Homework Barrage (Q=${chosen.qValue.toFixed(2)}) — time [SPACE] to parry!`;
    } else if (bestId === 'FLASH_BAIT') {
      reason = `PE Teacher "fell sick" ambush set! Watch out for fake free-period traps!`;
    } else if (bestId === 'DORM_NOISE') {
      reason = `Midnight bell shockwave expanding — press [J] to jump cleanly over it!`;
    }

    this.lastDecision = {
      armId: bestId,
      armName: chosen.name,
      ucbScore: bestScore,
      reason,
      playerWeakness: weakness,
    };
    this.recordHistorySnapshot(state.elapsedSec || 0);
    return this.lastDecision;
  }

  recordOutcome(armId, reward, note = '', elapsedSec = 0) {
    const arm = this.arms[armId];
    if (!arm) return;
    const clamped = Math.max(0, Math.min(1, reward));
    arm.lastReward = clamped;
    arm.qValue = arm.qValue + this.alpha * (clamped - arm.qValue);
    if (note) {
      this.lastDecision = {
        ...this.lastDecision,
        reason: `${note} → ${arm.short} Q now ${arm.qValue.toFixed(2)}`,
      };
    }
    this.recordHistorySnapshot(elapsedSec);
  }

  exportMemory(prevMem, game) {
    const armsOut = {};
    for (const id of ARM_IDS) armsOut[id] = Number(this.arms[id].qValue.toFixed(3));
    return {
      runsPlayed: (prevMem?.runsPlayed || 0) + 1,
      topWeakness: this.detectPlayerWeakness(game),
      lastScore: game.score,
      arms: armsOut,
      updatedAt: Date.now(),
    };
  }

  generateCopingDebrief(game) {
    const p = this.profile;
    let archetype = 'Balanced Gaokao Survivor (稳健高三战神)';
    if (p.perfectParries >= 3 && p.stareFakeActs >= 1) archetype = 'Reflex Parry & Fake-Study Legend (考场反杀王)';
    else if (p.sparksCollected >= 8 && p.dashesUsed >= 4) archetype = '05:30 Campus Speedrunner (早读闪电侠)';
    else if (p.stareCaught >= 2) archetype = 'Caught by Head Teacher (后窗重点关注对象)';
    else if (p.baitsTaken >= 2) archetype = 'PE-Class Believer (真信体育课不被占)';

    const sorted = Object.values(this.arms).sort((a, b) => b.qValue - a.qValue);
    const nemesis = sorted[0];
    const mastered = sorted[sorted.length - 1];

    const insights = [
      `Hardest Gaokao pressure: ${nemesis.name} (final Q=${nemesis.qValue.toFixed(2)}).`,
      `Your sharpest counter: ${mastered.name} — pushed AI belief down to Q=${mastered.qValue.toFixed(2)}.`,
      `High-school grit: ${game.eightAmStreak}× 05:30 bells beat, ${p.sparksCollected} Golden Key-Points grabbed, ${p.perfectParries} Perfect Parries, ${p.stareFakeActs} Oscar-level Fake-Study dodges.`,
      `Self-care balance: ${p.canteenMeals} Canteen hot trays, ${p.soupGrabs} Mom’s Fence Soups, ${p.trackJogs} Track breathers, ${p.dilemmasChosen} tough 23:30/daily choices.`,
      `Head Teacher AI saved to LV.${Math.min(9, this.runsPlayed + 2)} — Run #${this.runsPlayed + 2} will counter your strengths from minute one!`,
    ];
    return { archetype, insights };
  }
}
