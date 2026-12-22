// 8AM Campus 3D — Online Contextual UCB1 AI Nemesis Director + Cross-Run Persistent Memory
// Real-time RL adversary targeting Chinese student survival habits across 6 physical 3D tactics.

export const AI_ARMS = [
  {
    id: 'PING_SWARM',
    label: 'WeChat 99+ Bomb',
    short: '99+ Pings',
    color: '#ff3b5c',
    desc: 'Homing 3D red-dot class group & Douyin notifications diving to snap your Focus.',
  },
  {
    id: 'FLASH_BAIT',
    label: 'Fence Milk Tea Trap',
    short: 'Boba Bait',
    color: '#ffb800',
    desc: 'Giant spinning 3D $9.50 Late-Night Milk Tea & Fried Chicken deal along the quad.',
  },
  {
    id: 'ROOMMATE_NOISE',
    label: '2AM Dorm Voice Blast',
    short: 'Dorm Noise',
    color: '#ff4d8d',
    desc: 'Expanding 3D neon acoustic shockwave from Dorm 402—jump, dash, or shield through it!',
  },
  {
    id: 'HALLWAY_CHATTER',
    label: 'Head Teacher Death Stare',
    short: 'Death Stare',
    color: '#ff3b5c',
    desc: '3D Head Teacher / Dean sweeps campus with a crimson Death Stare cone—freeze, parry, or evade!',
  },
  {
    id: 'GROUP_FREELOADER',
    label: 'Pop Quiz / Team Flake',
    short: 'Pop Quiz',
    color: '#a78bfa',
    desc: 'Surprise mock-exam add-on or ghosting teammate—cuts progress unless Flow >= 1.5x.',
  },
  {
    id: 'SURPRISE_BILL',
    label: 'Campus Micro-Bill',
    short: 'Micro-Bill',
    color: '#38e8ff',
    desc: 'Dorm electricity reload, mock-paper printing fee, or broken charger testing your ¥300 ($42).',
  },
];

export const NEMESIS_STORAGE_KEY = 'eight_am_campus_3d_nemesis_v1';

export function loadNemesisMemory(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    if (!storage) return null;
    const raw = storage.getItem(NEMESIS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

export function saveNemesisMemory(mem, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    if (!storage) return;
    storage.setItem(NEMESIS_STORAGE_KEY, JSON.stringify(mem));
  } catch {}
}

export function clearNemesisMemory(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  try {
    if (!storage) return;
    storage.removeItem(NEMESIS_STORAGE_KEY);
  } catch {}
}

export class AdaptiveAIDirector {
  constructor(rng = Math.random, priorMemory = null) {
    this.rng = rng;
    this.totalPulls = 0;
    this.nemesisLevel = 1;
    this.nemesisOpeningTaunt = 'Fresh scan of your Chinese campus routine—beat 8AM roll-call & survive on ¥300 ($42).';
    this.qHistory = [];

    this.arms = {};
    for (const arm of AI_ARMS) {
      let priorQ = 0.5;
      if (priorMemory?.armPriors && typeof priorMemory.armPriors[arm.id] === 'number') {
        priorQ = Number((0.5 * 0.6 + priorMemory.armPriors[arm.id] * 0.4).toFixed(3));
      }
      this.arms[arm.id] = {
        ...arm,
        pulls: 0,
        rewardSum: 0,
        qValue: priorQ,
        lastContextScore: 0.5,
      };
    }

    if (priorMemory && priorMemory.runsPlayed >= 1) {
      this.nemesisLevel = Math.min(9, priorMemory.runsPlayed + 1);
      this.nemesisOpeningTaunt = this.buildNemesisTaunt(priorMemory);
    }

    this.profile = {
      librarySeconds: 0,
      dormSeconds: 0,
      trackSeconds: 0,
      bikeSeconds: 0,
      shieldBlocks: 0,
      perfectParries: 0,
      dashesUsed: 0,
      jumpsUsed: 0,
      pingHits: 0,
      baitsTaken: 0,
      baitsDodged: 0,
      napsTaken: 0,
      budgetMeals: 0,
      freelanceGigs: 0,
      trackJogs: 0,
      npcSlows: 0,
      eightAmHit: 0,
      eightAmMissed: 0,
      dilemmasChosen: 0,
      impulseChoices: 0,
    };

    this.decisionLog = [];
    this.lastDecision = {
      armId: null,
      label: 'Calibrating',
      reason: this.nemesisOpeningTaunt,
      ucbScore: 0.5,
      playerWeakness: this.nemesisLevel > 1 ? `Nemesis Memory Lv.${this.nemesisLevel}` : 'Calibrating Habits',
    };

    this.recordSparklineSample(0);
  }

  buildNemesisTaunt(mem) {
    if (mem.lastParries >= 4) {
      return `Run #${mem.runsPlayed + 1}: You parried ${mem.lastParries} pings last time! Shifting pressure to Boba traps & Patrol NPCs.`;
    }
    if (mem.lastBaitsTaken >= 1) {
      return `Run #${mem.runsPlayed + 1}: Caught you buying $9.50 fence milk tea last run. Pre-warming Boba traps!`;
    }
    if (mem.lastEightAmMissed >= 1) {
      return `Run #${mem.runsPlayed + 1}: Late for 8AM Roll-Call last run! Deploying Dean Patrol onto your morning sprint.`;
    }
    if (mem.lastWon) {
      return `Run #${mem.runsPlayed + 1}: You survived Finals Week once—ramping up adaptive 3D campus chaos!`;
    }
    return `Run #${mem.runsPlayed + 1}: Loaded previous telemetry. Expect faster counter-adaptation.`;
  }

  exportMemory(existing, gameState) {
    const prevRuns = existing?.runsPlayed || 0;
    const armPriors = {};
    for (const [id, arm] of Object.entries(this.arms)) {
      armPriors[id] = arm.qValue;
    }
    return {
      runsPlayed: prevRuns + 1,
      lastWon: gameState.status === 'won',
      lastScore: gameState.score,
      lastParries: this.profile.shieldBlocks,
      lastBaitsTaken: this.profile.baitsTaken,
      lastEightAmMissed: this.profile.eightAmMissed,
      armPriors,
      updatedAt: Date.now(),
    };
  }

  recordSparklineSample(timeSec) {
    this.qHistory.push({
      t: Math.round(timeSec),
      PING_SWARM: this.arms.PING_SWARM.qValue,
      FLASH_BAIT: this.arms.FLASH_BAIT.qValue,
      HALLWAY_CHATTER: this.arms.HALLWAY_CHATTER.qValue,
      GROUP_FREELOADER: this.arms.GROUP_FREELOADER.qValue,
    });
    if (this.qHistory.length > 18) this.qHistory.shift();
  }

  observeStep(state, dt) {
    const z = state.currentZoneId;
    if (z === 'library') this.profile.librarySeconds += dt;
    else if (z === 'dorm') this.profile.dormSeconds += dt;
    else if (z === 'track') this.profile.trackSeconds += dt;
    if (state.player.onBike) this.profile.bikeSeconds += dt;
  }

  observeDilemmaChoice(tag, timeSec) {
    this.profile.dilemmasChosen += 1;
    if (tag === 'impulse') {
      this.profile.impulseChoices += 1;
      this.recordOutcome('FLASH_BAIT', 0.92, 'Dilemma revealed spending impulse', timeSec);
    } else if (tag === 'discipline') {
      this.recordOutcome('FLASH_BAIT', 0.14, 'Resisted dilemma temptation', timeSec);
    } else if (tag === 'hustle') {
      this.recordOutcome('SURPRISE_BILL', 0.25, 'Built cash cushion', timeSec);
    } else if (tag === 'grind') {
      this.recordOutcome('PING_SWARM', 0.72, 'High-risk cramming chosen', timeSec);
    }
  }

  detectWeakness(state) {
    if (state.eightAmActive) return state.chapter === 1 ? '05:30 AM Morning Reading Panic (五点半早读)' : '07:45 AM 8AM Roll-Call Panic (早八打卡)';
    if (state.dormBlackout) return '23:30 Lights-Out Flashlight Check (查寝手电)';
    if (state.energy < 32) return 'All-Nighter Exhaustion (Low Energy)';
    if (state.wallet < 14) return 'Month-End ¥300 Crunch (< $14)';
    if (this.profile.baitsTaken + this.profile.impulseChoices >= 1 && this.profile.baitsTaken >= this.profile.baitsDodged) {
      return 'Late-Night Milk Tea Impulse';
    }
    if (this.profile.shieldBlocks >= 3 && this.profile.pingHits === 0) {
      return 'Parry Master (Shifting Tactics)';
    }
    if (this.profile.librarySeconds > 11 && state.currentZoneId === 'library') {
      return 'Study Hall Tunnel Vision';
    }
    if (state.sanity < 40) return 'Mock-Exam Despair (Low Sanity)';
    return 'Balanced Campus Pacing';
  }

  contextualAffinity(armId, state) {
    switch (armId) {
      case 'PING_SWARM': {
        const inLib = state.currentZoneId === 'library' ? 0.36 : 0.12;
        const blockPenalty = Math.min(0.45, this.profile.shieldBlocks * 0.08);
        return Math.max(0.14, Math.min(1, 0.54 + inLib - blockPenalty));
      }
      case 'FLASH_BAIT': {
        const tired = state.energy < 60 ? 0.32 : 0.06;
        const hasCash = state.wallet >= 9.5 ? 0.24 : -0.38;
        const impulseBoost = Math.min(0.32, (this.profile.baitsTaken + this.profile.impulseChoices) * 0.16);
        return Math.max(0.08, Math.min(1, 0.40 + tired + hasCash + impulseBoost));
      }
      case 'ROOMMATE_NOISE': {
        const inDorm = state.currentZoneId === 'dorm' ? 0.44 : 0.14;
        const lateNight = state.clockHour >= 21 ? 0.24 : 0.04;
        return Math.max(0.14, Math.min(1, 0.30 + inDorm + lateNight));
      }
      case 'HALLWAY_CHATTER': {
        const rush = state.eightAmActive || state.assignmentProgress >= 75 ? 0.44 : 0.18;
        const outside = !state.currentZoneId ? 0.24 : 0.08;
        return Math.max(0.14, Math.min(1, 0.32 + rush + outside));
      }
      case 'GROUP_FREELOADER': {
        const midWork = state.assignmentProgress >= 28 && state.assignmentProgress < 94 ? 0.40 : -0.26;
        return Math.max(0.06, Math.min(1, 0.36 + midWork));
      }
      case 'SURPRISE_BILL': {
        if (state.wallet < 9) return 0.04;
        const comfortable = state.wallet >= 26 ? 0.34 : 0.12;
        return Math.max(0.05, Math.min(1, 0.30 + comfortable));
      }
      default:
        return 0.4;
    }
  }

  chooseNextAction(state) {
    this.totalPulls += 1;
    const c = 0.46;
    let bestArm = null;
    let bestScore = -Infinity;
    const ranked = [];

    for (const arm of Object.values(this.arms)) {
      const ctx = this.contextualAffinity(arm.id, state);
      arm.lastContextScore = Number(ctx.toFixed(2));
      const explore = c * Math.sqrt(Math.log(this.totalPulls + 1) / (arm.pulls + 1));
      const jitter = (this.rng() - 0.5) * 0.04;
      const ucb = arm.qValue * 0.54 + ctx * 0.46 + explore + jitter;

      ranked.push({
        id: arm.id,
        short: arm.short,
        q: Number(arm.qValue.toFixed(2)),
        ctx: arm.lastContextScore,
        score: Number(ucb.toFixed(2)),
      });
      if (ucb > bestScore) {
        bestScore = ucb;
        bestArm = arm;
      }
    }

    bestArm.pulls += 1;
    ranked.sort((a, b) => b.score - a.score);
    const weakness = this.detectWeakness(state);
    const reason = this.explainChoice(bestArm.id, state, weakness);

    this.lastDecision = {
      armId: bestArm.id,
      label: bestArm.label,
      ucbScore: Number(bestScore.toFixed(2)),
      playerWeakness: weakness,
      reason,
      topArms: ranked.slice(0, 3),
    };

    this.decisionLog.unshift({
      timeSec: Math.round(state.elapsedSec),
      armId: bestArm.id,
      label: bestArm.label,
      reason,
    });
    if (this.decisionLog.length > 8) this.decisionLog.pop();

    this.recordSparklineSample(state.elapsedSec);
    return this.lastDecision;
  }

  recordOutcome(armId, reward, note = '', timeSec = null) {
    const arm = this.arms[armId];
    if (!arm) return;
    const r = Math.max(0, Math.min(1, reward));
    arm.rewardSum += r;
    const alpha = 0.36;
    const oldQ = arm.qValue;
    arm.qValue = Number((arm.qValue * (1 - alpha) + r * alpha).toFixed(3));
    if (note && this.decisionLog[0] && this.decisionLog[0].armId === armId) {
      this.decisionLog[0].outcome = `${note} (Q ${oldQ.toFixed(2)}→${arm.qValue.toFixed(2)})`;
    }
    if (timeSec !== null) this.recordSparklineSample(timeSec);
  }

  explainChoice(armId, state, weakness) {
    switch (armId) {
      case 'PING_SWARM':
        return `${weakness} → launching 3D WeChat 99+ swarm to shatter your ${state.flowMultiplier.toFixed(1)}× Flow.`;
      case 'FLASH_BAIT':
        return `Energy ${Math.round(state.energy)}% with $${state.wallet.toFixed(0)} left → dropping a 3D $9.50 Boba trap on the quad.`;
      case 'ROOMMATE_NOISE':
        return `Targeting Dorm 402 recovery with a 3D expanding 2AM voice-chat shockwave.`;
      case 'HALLWAY_CHATTER':
        return state.chapter === 1
          ? `Deploying Head Teacher's crimson Death Stare patrol across the quad!`
          : `Report at ${Math.round(state.assignmentProgress)}% → steering a 3D Campus Patrol NPC onto your path.`;
      case 'GROUP_FREELOADER':
        return `Mid-paper grind → dropping a surprise mock quiz / team flake test.`;
      case 'SURPRISE_BILL':
        return `Wallet cushion ($${state.wallet.toFixed(0)}) spotted → triggering a realistic campus expense.`;
      default:
        return 'Adapting 3D campus chaos vector to live telemetry.';
    }
  }

  generateCopingDebrief(state) {
    const p = this.profile;
    const totalPings = p.shieldBlocks + p.pingHits;
    const shieldRate = totalPings > 0 ? Math.round((p.shieldBlocks / totalPings) * 100) : 100;
    const parryWord = p.perfectParries === 1 ? 'Perfect Parry' : 'Perfect Parries';

    let archetype = 'Balanced Campus Survivor';
    if (p.perfectParries >= 3 || (p.shieldBlocks >= 5 && shieldRate >= 70)) archetype = 'DND Focus Parry Legend';
    else if (p.eightAmHit >= 3 && p.budgetMeals >= 2 && p.baitsTaken === 0) archetype = '8AM Canteen Discipline God';
    else if (p.freelanceGigs >= 2) archetype = 'Campus Wall Side-Hustler';
    else if (p.baitsTaken >= 2) archetype = 'Fence Milk Tea Victim';
    else if (state.energy <= 10) archetype = '24h Self-Study All-Nighter';

    const insights = [
      `Roll-Call record: ${p.eightAmHit} on-time, ${p.eightAmMissed} late · Shared-Bike Dashes: ${p.dashesUsed}× · Jumps: ${p.jumpsUsed}×.`,
    ];

    if (p.shieldBlocks > 0) {
      insights.push(
        `Parried ${p.shieldBlocks} WeChat 99+ bombs (${shieldRate}% block rate, ${p.perfectParries} ${parryWord})—forcing AI Ping Swarm down to Q=${this.arms.PING_SWARM.qValue.toFixed(2)}.`
      );
    } else if (p.pingHits > 0) {
      insights.push(
        `WeChat pings snapped your Flow ${p.pingHits}×. Time [SPACE] right before impact for a 3D Perfect Parry +8% progress!`
      );
    }

    if (p.baitsTaken > 0) {
      insights.push(
        `Bought ${p.baitsTaken} $9.50 fence milk-tea trap(s). Sprint to 1st Canteen ($3.50) or jog the Red Track (+16 Sanity free) instead!`
      );
    } else {
      insights.push(
        `Zero impulse milk-tea traps taken! Kept $${state.wallet.toFixed(2)} (≈ ¥${Math.round(state.wallet * 7.1)}) intact.`
      );
    }

    insights.push(
      `Nemesis AI saved your 3D campus habits for Run #${this.nemesisLevel + 1}—click "Ok, One More Try!" to face an AI that remembers.`
    );

    return { archetype, shieldRate, insights };
  }
}
