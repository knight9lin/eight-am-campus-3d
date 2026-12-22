// GAOKAO 05:30 (高三最后五天) — Pure Chinese Senior High 120fps 3D Survival Action Engine
// ZERO boring passive paper grinding! 100% thrilling, surprising, exhausting high-school gameplay:
//  - 05:30 AM Morning Bell Sprint to Teaching Hall
//  - Head Teacher's Back-Window Death Stare ("Freeze / Hold [SPACE] to Fake Studying!" stealth counter!)
//  - PE Teacher "Fell Sick" Surprise Ambush -> Math Teacher WuSan Homework Barrage + 48ms Hit-Stop Perfect Parry!
//  - Floating 3D Golden Key-Points (黄金考点) to actively dash/jump-collect across campus!
//  - 12:00 Canteen Auntie Hot-Tray Rush & Mom's Hot Thermos Soup at South Gate Iron Fence!
//  - 23:30 Sharp Dorm Lights-Out (十一点半熄灯 · 严禁上厕所 · 宿管3D手电查寝)!
//  - Survive all 5 Gaokao Countdown Days (or reach 100% Gaokao Readiness & enter Exam Hall) -> Golden Sunset Graduation!

import { LANDMARKS, getZoneAt, getLandmarkById, isInBikeLane, resolveWorldCollision } from './worldData.js';
import { AdaptiveAIDirector } from './aiDirector.js';

export const MODES = {
  survival: {
    id: 'survival',
    name: 'Gaokao 5-Day Countdown',
    subtitle: '高三最后 5 天冲刺',
    totalDays: 5,
    dayDurationSec: 40,
    aiInterval: 5.4,
    targetReadiness: 100,
    startEnergy: 88,
    startSanity: 88,
    startConduct: 100,
    drainMult: 1.0,
  },
  daily: {
    id: 'daily',
    name: 'Daily Seed',
    subtitle: '今日同卷挑战',
    totalDays: 5,
    dayDurationSec: 38,
    aiInterval: 5.0,
    targetReadiness: 100,
    startEnergy: 86,
    startSanity: 86,
    startConduct: 100,
    drainMult: 1.06,
  },
  chaos: {
    id: 'chaos',
    name: '90s Final Sprint',
    subtitle: '考前 90 秒极限夜',
    totalDays: 2,
    dayDurationSec: 45,
    aiInterval: 3.8,
    targetReadiness: 100,
    startEnergy: 82,
    startSanity: 82,
    startConduct: 100,
    drainMult: 1.2,
  },
};

// Authentic, hilarious & heartbreaking Chinese Senior High (高三) Dilemma Cards!
const GAOKAO_DILEMMAS = [
  {
    id: 'pe_stolen',
    cnBadge: '体育老师“又生病了”',
    title: 'PE Teacher "Fell Sick" Again — Math Teacher Walked In!',
    prompt: 'The whole class grabbed basketballs for the ONLY PE period this month. The Math teacher steps in holding 3 thick stacks of mock exams.',
    options: [
      { key: '1', label: 'Quietly take the mock papers & lock in', sub: '+14% Readiness, +10 Conduct, -14 Sanity' },
      { key: '2', label: 'Sneak 5 mins of fresh air on the Red Track', sub: '+22 Sanity, -10 Conduct, +80 Spirit Score' },
    ],
  },
  {
    id: 'deskmate_asleep',
    cnBadge: '同桌早读睡着了',
    title: 'Deskmate Passed Out — Head Teacher at the Back Window!',
    prompt: '06:15 AM Morning Reading. Your deskmate’s face is buried in an English vocab book while the Head Teacher’s eyes lock onto Row 4!',
    options: [
      { key: '1', label: 'Kick their chair & read loudly to cover them', sub: '+18 Sanity (True Bro!), +120 Score, -10 Energy' },
      { key: '2', label: 'Keep head down & memorize formulas fast', sub: '+12% Readiness, +8 Conduct, -8 Sanity' },
    ],
  },
  {
    id: 'mom_rain_soup',
    cnBadge: '南门栅栏 · 妈妈的热汤',
    title: 'Mom Waited 20 Minutes Outside South Gate in the Wind',
    prompt: '18:05 dinner break. You only have 14 minutes before Evening Self-Study locks, and Mom brought homemade pork-rib soup to the iron fence.',
    options: [
      { key: '1', label: 'Sprint to South Gate & drink every drop hot', sub: '+30 Sanity, +26 Energy, +150 Heart Score' },
      { key: '2', label: 'Wave from afar & keep grinding in Study Hall', sub: '+15% Readiness, -14 Sanity (Bittersweet)' },
    ],
  },
  {
    id: 'mock_rank_drop',
    cnBadge: '月考大榜放榜了',
    title: 'Your Mock Rank Dropped 18 Places on the Hallway Wall',
    prompt: 'The red ranking sheet is posted outside Teaching Hall. Everyone is crowding around it before evening self-study.',
    options: [
      { key: '1', label: 'Tear off the fear — sprint & collect 3 Golden Key-Points', sub: '+10% Readiness, +10s Speed Boost, -10 Energy' },
      { key: '2', label: 'Walk a quiet sunset lap on the Track & breathe', sub: '+24 Sanity, +14 Energy, Steady Recovery' },
    ],
  },
];

// 23:30 Sharp Lights-Out — No Bathroom Allowed — Dorm Aunty Flashlight Check!
const DORM_BLACKOUT_CHECK = {
  id: 'dorm_check_2330',
  cnBadge: '23:30 熄灯 · 严禁上厕所 · 宿管手电查寝',
  title: '23:30 Lights-Out! Dorm Aunty’s Flashlight Sweeps Room 402!',
  prompt: 'The dorm power snaps pitch-black. Rule: NO bathroom trips after 23:30 — anyone caught awake by the flashlight beam gets deducted! What do you do?',
  options: [
    { key: '1', label: 'Dive under the quilt & fake-snore silently', sub: 'Pass Check cleanly (+130 pts, +18 Energy)' },
    { key: '2', label: 'Hide a vocab flashlight under the blanket!', sub: '+14% Readiness, risky (-10 Conduct if spotted!)' },
    { key: '3', label: 'Hold your breath & tiptoe to the bathroom!', sub: '55% Stealth (+18 Sanity +140 pts) · 45% Caught (-150 pts, -15 Conduct!)' },
  ],
};

export function createSeededRng(seed) {
  let s = (seed >>> 0) || 1337;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getDailySeedNumber(date = new Date()) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return Number(`${y}${m}${d}`);
}

export function formatCampusClock(hourFloat) {
  const clamped = Math.max(5.5, Math.min(23.98, hourFloat));
  const h = Math.floor(clamped);
  const m = Math.floor((clamped - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export class EightAmCampusGame {
  constructor(modeId = 'survival', seed = null, priorNemesisMemory = null) {
    this.mode = MODES[modeId] || MODES.survival;
    this.seed = seed ?? (modeId === 'daily' ? getDailySeedNumber() : Math.floor(Math.random() * 999999));
    this.rng = createSeededRng(this.seed);
    this.ai = new AdaptiveAIDirector(this.rng, priorNemesisMemory);

    this.status = 'playing'; // 'playing' | 'won' | 'lost'
    this.lossReason = '';
    this.elapsedSec = 0;
    this.day = 1;
    this.daysLeftLabel = this.mode.totalDays; // 5 Days -> 1 Day -> GAOKAO!
    this.dayTimeLeft = this.mode.dayDurationSec;

    // Pure Chinese Senior High (高三) Core Survival Stats (NO university wallet/Act II!)
    this.chapter = 1; // Always Act I Senior High blue-and-white uniform!
    this.conduct = this.mode.startConduct; // 操行分 / Discipline (0-100)
    this.energy = this.mode.startEnergy;   // 精力 (0-100)
    this.sanity = this.mode.startSanity;   // 心态 (0-100)
    this.readiness = 0;                    // 高考冲刺值 (0-100% — charged by action, parries & Golden Sparks!)
    this.score = 0;
    this.flowMultiplier = 1.0;

    // Compatibility getters/aliases for HUD/existing tests where helpful
    this.wallet = 100; // synced to conduct for any generic display
    this.assignmentProgress = 0;
    this.assignmentsDone = 0;
    this.currentAssignmentTitle = 'Gaokao Countdown Readiness (高考冲刺)';

    // Dynamic 05:30 -> 23:30 Campus Clock & Phases
    this.clockHour = 5.5;
    this.clockString = '05:30';
    this.timeOfDay = 'morning_rush'; // 'morning_rush' | 'day' | 'sunset' | 'night' | 'blackout'

    // Active High-School Events & Surprises!
    this.eightAmActive = true; // 05:30 AM Morning Reading Bell Sprint!
    this.eightAmTimeLeft = 18.0;
    this.eightAmStreak = 0;

    this.lunchRushActive = false;     // 12:00 Canteen Auntie Hot-Tray Rush!
    this.lunchRushTriggeredToday = false;
    this.momSoupActive = false;       // Mom waiting at South Gate iron fence with hot soup!
    this.momSoupTimer = 0;

    // 23:30 Lights-Out Dorm Check
    this.dormBlackout = false;
    this.dormCheckTriggeredToday = false;
    this.auntyAngle = 0;
    this.auntyAlertTime = 0;

    // Head Teacher's Back-Window Death Stare (Freeze / Fake-Study stealth mechanic!)
    this.deathStareActive = false;
    this.deathStareTimer = 0;
    this.deathStareAngle = 0;
    this.stareActTimer = 0; // accumulates when player freezes/poses cleanly inside crimson beam!

    // Interactive Dilemma Card
    this.activeDilemma = null;
    this.usedDilemmas = new Set();

    // 3D Student Avatar Physics State (120fps delta-time native!)
    const dorm = getLandmarkById('dorm');
    this.player = {
      x: dorm.pad.x,
      y: 0,
      vy: 0,
      z: dorm.pad.z,
      vx: 0,
      vz: 0,
      yaw: 0.4,
      tilt: 0,
      stepPhase: 0,
      wheelSpin: 0,
      onBike: false, // Press [B] for campus bike sprint anytime!
      walkSpeed: 13.8,
      bikeSpeed: 21.8,
      shieldTime: 0,
      shieldMaxTime: 2.4,
      shieldCooldown: 0,
      dashTime: 0,
      dashCooldown: 0,
      dashDirX: 0,
      dashDirZ: 1,
      speedBoostTime: 0,
      actionCooldown: 0,
      afterimages: [],
    };

    this.activeKeys = new Set();
    this.currentZoneId = 'dorm';
    this.inBikeLane = false;

    // 3D Dynamic Entities (Golden Sparks to actively collect, Homework Bombs, PE Traps, Patrols, Shockwaves)
    this.sparks = [];      // Glowing 3D Golden Key-Points (考点碎片) — sprint/dash to grab!
    this.pings = [];       // 3D Red Homework / WuSan Bombs (五三压轴题) — Parry with [SPACE]!
    this.baits = [];       // Fake "PE Free Period / Milk Tea" Traps!
    this.npcs = [];        // Head Teacher / Hallway Monitor Patrols
    this.noiseWaves = [];  // Expanding 23:30 Bell/Dorm Shockwaves — Jump with [J]!
    this.shockwaves = [];
    this.floaters = [];
    this.toasts = [];
    this.pendingBursts = [];
    this.audioEvents = [];

    this.screenShake = 0;
    this.hitStop = 0;
    this.screenFlash = { color: null, alpha: 0 };

    this.nextEntityId = 1;
    this.aiTimer = 4.5;
    this.sparkSpawnTimer = 1.5;

    this.spawnGoldenSparks(3);
    this.pushToast('🔔 DAY 1/5 · 05:30 AM! Sprint to Teaching Hall before Morning Reading locks!', 'warn');
    this.audioEvents.push('bell');
  }

  pushToast(text, tone = 'info') {
    this.toasts.unshift({ text, tone, ttl: 4.5 });
    if (this.toasts.length > 2) this.toasts.pop();
  }

  addFloater(x, y, z, text, color = '#ffffff') {
    this.floaters.push({ id: this.nextEntityId++, x, y, z, text, color, life: 1.35, maxLife: 1.35 });
  }

  addShockwave(x, z, color, maxRadius = 7.5) {
    this.shockwaves.push({ id: this.nextEntityId++, x, z, radius: 0.7, maxRadius, color, life: 0.42, maxLife: 0.42 });
  }

  addBurst(x, y, z, color, count = 16) {
    this.pendingBursts.push({ x, y, z, color, count });
  }

  triggerFlash(color, alpha = 0.25) {
    this.screenFlash = { color, alpha };
  }

  consumeAudioEvents() {
    const ev = this.audioEvents;
    this.audioEvents = [];
    return ev;
  }

  consumeBursts() {
    const b = this.pendingBursts;
    this.pendingBursts = [];
    return b;
  }

  // Spawn active collectible 3D Golden Key-Point Orbs across open campus avenues & plazas!
  spawnGoldenSparks(count = 1) {
    const spots = [
      { x: 0, z: -13, label: 'Math Formula (压轴思路)' },
      { x: -13, z: 0, label: 'English Essay (万能模板)' },
      { x: 13, z: 0, label: 'Physics Core (电磁大题)' },
      { x: 0, z: 13, label: 'Chinese Quote (古诗默写)' },
      { x: -24, z: -12, label: 'Past Paper Key (真题核心)' },
      { x: 24, z: -12, label: 'Night Notes (错题精华)' },
      { x: -22, z: 14, label: 'Quick Review (考点闪卡)' },
      { x: 22, z: 14, label: 'Mock Insight (考场灵感)' },
      { x: 0, z: 35, label: 'Track Clarity (跑操灵感)' },
    ];
    for (let i = 0; i < count; i++) {
      if (this.sparks.length >= 4) break;
      const pick = spots[Math.floor(this.rng() * spots.length)];
      if (this.sparks.some(sp => Math.hypot(sp.x - pick.x, sp.z - pick.z) < 4)) continue;
      this.sparks.push({
        id: this.nextEntityId++,
        x: pick.x,
        y: 1.5,
        z: pick.z,
        label: pick.label,
        life: 24,
      });
    }
  }

  toggleBike() {
    if (this.status !== 'playing' || this.activeDilemma) return false;
    this.player.onBike = !this.player.onBike;
    this.audioEvents.push('bike');
    this.addFloater(this.player.x, 3.6, this.player.z, this.player.onBike ? '🚲 CAMPUS BIKE ON!' : '🏃 ON FOOT!', '#ffb800');
    return this.player.onBike;
  }

  activateJump() {
    if (this.status !== 'playing' || this.activeDilemma || this.player.y > 0.08) return false;
    this.player.vy = 11.4;
    this.audioEvents.push('jump');
    return true;
  }

  activateDash() {
    if (this.status !== 'playing' || this.activeDilemma) return false;
    if (this.player.dashCooldown > 0 || this.energy < 6) return false;
    this.energy = Math.max(0, this.energy - 6);
    this.player.dashTime = 0.24;
    this.player.dashCooldown = 1.65;

    let dx = 0;
    let dz = 0;
    if (this.activeKeys.has('KeyW') || this.activeKeys.has('ArrowUp')) dz -= 1;
    if (this.activeKeys.has('KeyS') || this.activeKeys.has('ArrowDown')) dz += 1;
    if (this.activeKeys.has('KeyA') || this.activeKeys.has('ArrowLeft')) dx -= 1;
    if (this.activeKeys.has('KeyD') || this.activeKeys.has('ArrowRight')) dx += 1;
    if (dx === 0 && dz === 0) {
      dx = Math.sin(this.player.yaw);
      dz = Math.cos(this.player.yaw);
    } else {
      const m = Math.hypot(dx, dz);
      dx /= m; dz /= m;
    }
    this.player.dashDirX = dx;
    this.player.dashDirZ = dz;
    this.ai.profile.dashesUsed += 1;
    this.screenShake = Math.max(this.screenShake, 3.2);
    this.addShockwave(this.player.x, this.player.z, '#ffb800', 5.4);
    this.addBurst(this.player.x, 1.2, this.player.z, '#ffb800', 12);
    this.addFloater(this.player.x, 3.8, this.player.z, '⚡ GAOKAO SPRINT!', '#ffb800');
    this.audioEvents.push('dash');
    return true;
  }

  activateFocusShield() {
    if (this.status !== 'playing' || this.activeDilemma) return false;
    if (this.player.shieldCooldown > 0 || this.energy < 5) return false;
    this.energy = Math.max(0, this.energy - 5);
    this.player.shieldTime = this.player.shieldMaxTime;
    this.player.shieldCooldown = 4.4;
    this.addShockwave(this.player.x, this.player.z, '#38e8ff', 6.0);
    this.addFloater(this.player.x, 3.9, this.player.z, '🛡 PARRY / FAKE STUDY!', '#38e8ff');
    this.audioEvents.push('shield');
    return true;
  }

  swatNearestPing() {
    if (this.status !== 'playing' || this.activeDilemma || this.pings.length === 0) return false;
    let bestIdx = -1;
    let bestD = Infinity;
    for (let i = 0; i < this.pings.length; i++) {
      const d = Math.hypot(this.pings[i].x - this.player.x, this.pings[i].z - this.player.z);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    if (bestIdx !== -1 && bestD <= 14.5) {
      const [p] = this.pings.splice(bestIdx, 1);
      this.score += 50;
      this.addBurst(p.x, p.y, p.z, '#38e8ff', 10);
      this.addFloater(p.x, 3.2, p.z, 'SHREDDED! +50', '#38e8ff');
      this.ai.recordOutcome('PING_SWARM', 0.20, 'Student shredded Homework Bomb', this.elapsedSec);
      this.audioEvents.push('good');
      return true;
    }
    return false;
  }

  triggerZoneAction(isAlt = false) {
    if (this.status !== 'playing' || this.activeDilemma) return { ok: false, msg: 'Paused' };
    if (this.player.actionCooldown > 0) return { ok: false, msg: 'Cooldown' };

    const z = this.currentZoneId;
    if (!z) {
      this.pushToast('Move into a glowing landmark plaza first! Follow the golden 3D arrow.', 'warn');
      return { ok: false, msg: 'No zone' };
    }

    if (z === 'exam') {
      if (this.eightAmActive) {
        this.completeMorningRollCall();
        this.player.actionCooldown = 0.6;
        return { ok: true, msg: '05:30 Bell Beat!' };
      }
      if (this.readiness >= this.mode.targetReadiness) {
        this.winGaokao();
        return { ok: true, msg: 'Entered Gaokao Hall!' };
      }
      this.pushToast(`Keep collecting Golden Key-Points & parrying! Readiness: ${Math.round(this.readiness)}% / 100%`, 'info');
      return { ok: false, msg: 'Not ready yet' };
    }

    if (z === 'dorm') {
      if (this.dormBlackout) {
        this.conduct = Math.max(0, this.conduct - 8);
        this.pushToast('🔦 23:30 Lights-Out! Freeze silently until Dorm Aunty passes!', 'warn');
        this.audioEvents.push('hit');
        this.player.actionCooldown = 1.0;
        return { ok: false, msg: 'Blackout active' };
      }
      if (isAlt) {
        this.energy = Math.min(100, this.energy + 18);
        this.sanity = Math.min(100, this.sanity + 12);
        this.player.actionCooldown = 1.6;
        this.addFloater(this.player.x, 3.8, this.player.z, '🍜 HIDDEN SNACK +18E +12S', '#fbbf24');
        this.audioEvents.push('good');
        return { ok: true, msg: 'Snack eaten' };
      }
      this.energy = Math.min(100, this.energy + 38);
      this.sanity = Math.min(100, this.sanity + 8);
      this.player.actionCooldown = 2.0;
      this.addBurst(this.player.x, 1.5, this.player.z, '#a78bfa', 14);
      this.addFloater(this.player.x, 3.8, this.player.z, '🛌 BUNK POWER NAP +38E!', '#a78bfa');
      this.audioEvents.push('good');
      return { ok: true, msg: 'Napped' };
    }

    if (z === 'canteen') {
      if (isAlt) {
        this.energy = Math.min(100, this.energy + 22);
        this.player.speedBoostTime = 7.0;
        this.player.actionCooldown = 1.6;
        this.addFloater(this.player.x, 3.8, this.player.z, '🥟 HOT BAOZI! +22E +SPEED', '#ffb800');
        this.audioEvents.push('good');
        return { ok: true, msg: 'Baozi boost' };
      }
      const bonus = this.lunchRushActive ? 140 : 80;
      this.energy = Math.min(100, this.energy + 44);
      this.sanity = Math.min(100, this.sanity + 10);
      this.score += bonus;
      this.lunchRushActive = false;
      this.ai.profile.canteenMeals += 1;
      this.player.actionCooldown = 2.0;
      this.addBurst(this.player.x, 1.5, this.player.z, '#ffb800', 14);
      this.addFloater(this.player.x, 3.8, this.player.z, `🍱 CANTEEN TRAY +44E +${bonus}!`, '#ffb800');
      this.pushToast('🍱 Beat Auntie’s shaking spoon! Full hot meal restored +44 Energy!', 'win');
      this.audioEvents.push('good');
      return { ok: true, msg: 'Ate meal' };
    }

    if (z === 'cafe') {
      // South Gate Iron Fence: Mom's Hot Thermos Soup!
      const isMomHere = this.momSoupActive;
      const sGain = isMomHere ? 36 : 16;
      const eGain = isMomHere ? 28 : 14;
      const pts = isMomHere ? 180 : 75;
      this.sanity = Math.min(100, this.sanity + sGain);
      this.energy = Math.min(100, this.energy + eGain);
      this.score += pts;
      this.momSoupActive = false;
      this.momSoupTimer = 0;
      this.ai.profile.soupGrabs += 1;
      this.player.actionCooldown = 2.4;
      this.addBurst(this.player.x, 1.5, this.player.z, '#ff4d8d', 16);
      this.addFloater(this.player.x, 3.9, this.player.z, isMomHere ? `🍲 MOM'S HOT SOUP! +${sGain}S +${eGain}E` : `🧃 GATE DRINK +${sGain}S`, '#ff4d8d');
      this.pushToast(isMomHere ? '🍲 Mom passed hot soup through the South Gate bars! Sanity & Energy restored!' : '🧃 Grabbed quick energy drink at South Gate!', 'win');
      this.audioEvents.push('coin');
      return { ok: true, msg: 'South Gate healed' };
    }

    if (z === 'track') {
      this.sanity = Math.min(100, this.sanity + 22);
      this.energy = Math.max(0, this.energy - 5);
      this.score += 75;
      this.ai.profile.trackJogs += 1;
      this.player.actionCooldown = 1.8;
      this.addBurst(this.player.x, 1.2, this.player.z, '#fb7185', 14);
      this.addFloater(this.player.x, 3.8, this.player.z, '🏃 EVENING WIND LAP +22S!', '#fb7185');
      this.audioEvents.push('good');
      return { ok: true, msg: 'Jogged lap' };
    }

    if (z === 'library') {
      this.energy = Math.min(100, this.energy + 20);
      this.addReadiness(10, '💧 COLD WATER FOCUS +10%');
      this.player.actionCooldown = 2.6;
      this.addBurst(this.player.x, 1.5, this.player.z, '#38e8ff', 14);
      this.audioEvents.push('good');
      return { ok: true, msg: 'Cold-water focus' };
    }

    return { ok: false, msg: 'Unknown zone' };
  }

  addReadiness(amount, floaterText = null) {
    const prev = this.readiness;
    this.readiness = Math.min(this.mode.targetReadiness, this.readiness + amount);
    this.assignmentProgress = this.readiness;
    if (floaterText) {
      this.addFloater(this.player.x, 4.1, this.player.z, floaterText, '#10f5b2');
    }
    if (prev < 100 && this.readiness >= 100) {
      this.pushToast('🎓 GAOKAO READINESS 100%! Sprint to Teaching Hall [E] to ring the Final Gaokao Bell!', 'win');
      this.audioEvents.push('submit');
    }
  }

  completeMorningRollCall() {
    this.eightAmActive = false;
    this.eightAmStreak += 1;
    const bonus = 160 + this.eightAmStreak * 40;
    this.score += bonus;
    this.flowMultiplier = Math.min(3.0, this.flowMultiplier + 0.35);
    this.addReadiness(12);
    this.addShockwave(this.player.x, this.player.z, '#10f5b2', 9.0);
    this.addBurst(this.player.x, 1.8, this.player.z, '#10f5b2', 20);
    this.addFloater(this.player.x, 4.3, this.player.z, `⚡ 05:30 BELL BEAT! +${bonus} & +12%`, '#10f5b2');
    this.pushToast(`⚡ Made 05:30 Morning Reading! Streak ×${this.eightAmStreak} — now grab Golden Key-Points across campus!`, 'win');
    this.audioEvents.push('checkin');
  }

  winGaokao() {
    this.status = 'won';
    this.assignmentsDone = 1;
    const bonus = Math.round(this.conduct * 10 + this.sanity * 6 + this.energy * 5 + this.eightAmStreak * 120);
    this.score += 600 + bonus;
    this.triggerFlash('#fbbf24', 0.35);
    this.pushToast('🔔 FINAL GAOKAO BELL RINGS! YOU SURVIVED SENIOR HIGH!', 'win');
    this.audioEvents.push('submit');
  }

  resolveDilemma(optionIndex) {
    if (!this.activeDilemma) return false;
    const d = this.activeDilemma;
    this.activeDilemma = null;
    this.ai.profile.dilemmasChosen += 1;
    this.audioEvents.push('dilemma');

    if (d.id === 'dorm_check_2330') {
      if (optionIndex === 0) {
        this.energy = Math.min(100, this.energy + 18);
        this.score += 130;
        this.addFloater(this.player.x, 4.0, this.player.z, '😴 FAKE SNORE PASSED! +130', '#10f5b2');
        this.pushToast('😴 Dorm Aunty’s flashlight passed right over your blanket! +130 pts!', 'win');
      } else if (optionIndex === 1) {
        this.addReadiness(14, '🔦 QUILT STUDY +14%!');
        this.energy = Math.max(5, this.energy - 10);
        this.conduct = Math.max(0, this.conduct - 10);
        this.pushToast('🔦 Secret under-quilt studying gave +14% Readiness (-10 Conduct risk)!', 'warn');
      } else {
        if (this.rng() < 0.55) {
          this.sanity = Math.min(100, this.sanity + 18);
          this.score += 150;
          this.addFloater(this.player.x, 4.0, this.player.z, '🥷 BATHROOM STEALTH +150!', '#10f5b2');
          this.pushToast('🥷 Ninja tiptoe succeeded! Survived the 23:30 no-bathroom curfew!', 'win');
        } else {
          this.score = Math.max(0, this.score - 150);
          this.conduct = Math.max(0, this.conduct - 16);
          this.sanity = Math.max(0, this.sanity - 12);
          this.addFloater(this.player.x, 4.0, this.player.z, '🚨 CAUGHT BY DORM AUNTY! -150', '#ff3b5c');
          this.pushToast('🚨 Dorm Aunty’s flashlight caught you in the hallway! -150 pts & -16 Conduct!', 'warn');
          this.audioEvents.push('hit');
        }
      }
      return true;
    }

    if (d.id === 'pe_stolen') {
      if (optionIndex === 0) {
        this.addReadiness(14);
        this.conduct = Math.min(100, this.conduct + 10);
        this.sanity = Math.max(0, this.sanity - 14);
        this.pushToast('📝 Endured extra Math class (+14% Readiness, -14 Sanity).', 'info');
      } else {
        this.sanity = Math.min(100, this.sanity + 22);
        this.conduct = Math.max(0, this.conduct - 10);
        this.score += 80;
        this.pushToast('⚽ Stole 5 minutes of Track sunshine (+22 Sanity, -10 Conduct)!', 'win');
      }
    } else if (d.id === 'deskmate_asleep') {
      if (optionIndex === 0) {
        this.sanity = Math.min(100, this.sanity + 18);
        this.energy = Math.max(5, this.energy - 10);
        this.score += 120;
        this.pushToast('🤝 Saved your deskmate from the back-window Death Stare! +120 pts!', 'win');
      } else {
        this.addReadiness(12);
        this.conduct = Math.min(100, this.conduct + 8);
        this.sanity = Math.max(0, this.sanity - 8);
        this.pushToast('📖 Kept grinding silently (+12% Readiness, +8 Conduct).', 'info');
      }
    } else if (d.id === 'mom_rain_soup') {
      if (optionIndex === 0) {
        this.sanity = Math.min(100, this.sanity + 30);
        this.energy = Math.min(100, this.energy + 26);
        this.score += 150;
        this.pushToast('🍲 Mom’s hot thermos soup healed your soul! +30 Sanity, +26 Energy!', 'win');
      } else {
        this.addReadiness(15);
        this.sanity = Math.max(0, this.sanity - 14);
        this.pushToast('📚 Waved from the hallway and kept studying (+15% Readiness, -14 Sanity).', 'warn');
      }
    } else if (d.id === 'mock_rank_drop') {
      if (optionIndex === 0) {
        this.addReadiness(10);
        this.player.speedBoostTime = 10.0;
        this.energy = Math.max(5, this.energy - 10);
        this.pushToast('🔥 Turned rank pressure into pure sprint fuel (+10% Readiness + Speed)!', 'win');
      } else {
        this.sanity = Math.min(100, this.sanity + 24);
        this.energy = Math.min(100, this.energy + 14);
        this.pushToast('🌅 Quiet sunset lap cleared your head (+24 Sanity, +14 Energy).', 'win');
      }
    } else if (d.customEffects && d.customEffects[optionIndex]) {
      const fx = d.customEffects[optionIndex];
      this.conduct = Math.max(0, Math.min(100, this.conduct + (fx.wallet || 0)));
      this.energy = Math.max(0, Math.min(100, this.energy + (fx.energy || 0)));
      this.sanity = Math.max(0, Math.min(100, this.sanity + (fx.sanity || 0)));
      this.addReadiness(fx.progress || 0);
      this.pushToast(`🧠 Live LLM Decision applied: ${d.options[optionIndex]?.label || ''}`, 'win');
    }
    return true;
  }

  triggerDailyDilemma() {
    const avail = GAOKAO_DILEMMAS.filter(x => !this.usedDilemmas.has(x.id));
    const list = avail.length > 0 ? avail : GAOKAO_DILEMMAS;
    const pick = list[Math.floor(this.rng() * list.length)];
    this.usedDilemmas.add(pick.id);
    this.activeDilemma = pick;
    this.audioEvents.push('dilemma');
  }

  executeAITactic(armId) {
    if (armId === 'PING_SWARM') {
      const count = this.mode.id === 'chaos' ? 3 : 2;
      for (let i = 0; i < count; i++) {
        const ang = this.rng() * Math.PI * 2;
        const dist = 21 + this.rng() * 8;
        this.pings.push({
          id: this.nextEntityId++,
          x: Math.max(-48, Math.min(48, this.player.x + Math.cos(ang) * dist)),
          y: 2.0,
          z: Math.max(-48, Math.min(48, this.player.z + Math.sin(ang) * dist)),
          speed: 7.4 + this.day * 0.55,
          radius: 1.2,
          label: 'WuSan 99+',
          badge: 99,
          life: 11,
        });
      }
      this.pushToast('📕 WuSan Homework Barrage incoming! Time [SPACE] to Perfect-Parry for +8%!', 'warn');
      this.audioEvents.push('alert');
    } else if (armId === 'FLASH_BAIT') {
      // Surprise PE-Teacher-Fell-Sick / Milk-Tea Trap!
      const px = (this.rng() - 0.5) * 44;
      const pz = (this.rng() - 0.5) * 32;
      this.baits.push({ id: this.nextEntityId++, x: px, z: pz, radius: 2.2, label: 'Fake PE Break', life: 10.5 });
      this.pushToast('⚽ Surprise "PE Free Period" spotted! Careful—Math Teacher might ambush you!', 'warn');
      this.audioEvents.push('alert');
    } else if (armId === 'DORM_NOISE') {
      const dorm = getLandmarkById('dorm');
      this.noiseWaves.push({ id: this.nextEntityId++, x: dorm.pad.x, z: dorm.pad.z, radius: 2.0, maxRadius: 42, speed: 12.2, hitPlayer: false });
      this.pushToast('📢 Midnight Bell Shockwave! Press [J] to Jump cleanly over the pink ring!', 'warn');
      this.audioEvents.push('alert');
    } else if (armId === 'HALLWAY_CHATTER') {
      this.deathStareActive = true;
      this.deathStareTimer = 6.8;
      this.stareActTimer = 0;
      const exam = getLandmarkById('exam');
      this.npcs.push({
        id: this.nextEntityId++,
        x: exam.pad.x + (this.rng() - 0.5) * 18,
        z: exam.pad.z + 6,
        yaw: 0,
        radius: 1.3,
        speed: 6.8,
        life: 9.0,
        isHeadTeacher: true,
        label: 'Head Teacher',
      });
      this.pushToast('👀 HEAD TEACHER DEATH STARE! Freeze or hold [SPACE] inside the crimson beam to FAKE STUDYING!', 'warn');
      this.audioEvents.push('alert');
    } else if (armId === 'GROUP_FREELOADER') {
      this.spawnGoldenSparks(2);
      this.sanity = Math.max(0, this.sanity - 5);
      this.pushToast('🚨 Surprise Pop-Quiz Siren! Dash to grab the Golden Key-Points!', 'warn');
      this.audioEvents.push('alert');
    } else if (armId === 'HIDDEN_FEE') {
      this.sanity = Math.max(0, this.sanity - 9);
      this.addFloater(this.player.x, 3.8, this.player.z, '📋 RANK ANXIETY -9S', '#ff3b5c');
      this.pushToast('📋 Mock rankings posted! Grab Mom’s Soup at South Gate or jog the Track!', 'warn');
      this.ai.recordOutcome('HIDDEN_FEE', 0.72, 'Mock ranking pressure hit', this.elapsedSec);
      this.audioEvents.push('hit');
    }
  }

  updateCampusClock() {
    const frac = 1 - Math.max(0, this.dayTimeLeft) / this.mode.dayDurationSec;
    this.clockHour = 5.5 + frac * 18.2; // 05:30 -> 23:42
    this.clockString = formatCampusClock(this.clockHour);

    if (this.clockHour >= 23.5) this.timeOfDay = 'blackout';
    else if (this.clockHour >= 20.0) this.timeOfDay = 'night';
    else if (this.clockHour >= 17.4) this.timeOfDay = 'sunset';
    else if (this.clockHour >= 8.2) this.timeOfDay = 'day';
    else this.timeOfDay = 'morning_rush';

    // 12:00 Canteen Lunch Rush surprise!
    if (!this.lunchRushTriggeredToday && this.clockHour >= 11.8 && this.clockHour <= 13.5) {
      this.lunchRushTriggeredToday = true;
      this.lunchRushActive = true;
      this.pushToast('🍱 12:00 LUNCH BELL! Sprint to 1st Canteen for Auntie’s bonus Hot Tray!', 'win');
    }
    if (this.lunchRushActive && this.clockHour > 14.5) this.lunchRushActive = false;

    // 17:30 Mom arrives at South Gate iron fence with Hot Soup!
    if (!this.momSoupActive && this.clockHour >= 17.4 && this.clockHour <= 17.8) {
      this.momSoupActive = true;
      this.momSoupTimer = 14.0;
      this.pushToast('🍲 Mom arrived at South Gate iron fence with hot soup! (+36 Sanity, +28 Energy)', 'win');
      this.audioEvents.push('coin');
    }

    // 23:30 Sharp Lights-Out!
    const wasBlackout = this.dormBlackout;
    this.dormBlackout = this.clockHour >= 23.5;
    if (this.dormBlackout && !wasBlackout) {
      this.triggerFlash('#0c1430', 0.48);
      this.audioEvents.push('powercut');
      this.pushToast('🔦 23:30 LIGHTS OUT! No bathroom allowed — Dorm Aunty flashlight sweeping!', 'warn');
      if (!this.dormCheckTriggeredToday && !this.activeDilemma) {
        this.dormCheckTriggeredToday = true;
        this.activeDilemma = DORM_BLACKOUT_CHECK;
        this.audioEvents.push('dilemma');
      }
    }
  }

  step(dt) {
    if (this.status !== 'playing' || this.activeDilemma) return;
    const safeDt = Math.min(0.05, Math.max(0.0005, dt));

    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - safeDt);
      return;
    }

    this.elapsedSec += safeDt;
    this.screenShake = Math.max(0, this.screenShake - safeDt * 18);
    if (this.screenFlash.alpha > 0) this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - safeDt * 1.4);

    if (this.momSoupActive) {
      this.momSoupTimer -= safeDt;
      if (this.momSoupTimer <= 0) this.momSoupActive = false;
    }

    // 1. 05:30 AM Morning Reading Bell Sprint
    if (this.eightAmActive) {
      this.eightAmTimeLeft -= safeDt;
      if (this.eightAmTimeLeft <= 0) {
        this.eightAmActive = false;
        this.eightAmStreak = 0;
        this.conduct = Math.max(0, this.conduct - 16);
        this.sanity = Math.max(0, this.sanity - 10);
        this.flowMultiplier = 1.0;
        this.triggerFlash('#ff3b5c', 0.34);
        this.screenShake = 8;
        this.addFloater(this.player.x, 4.0, this.player.z, '❌ LATE TO 05:30! -16 CONDUCT', '#ff3b5c');
        this.pushToast('❌ Missed 05:30 Morning Reading! Standing outside classroom (-16 Conduct)!', 'warn');
        this.audioEvents.push('hit');
      }
    }

    // 2. 120fps Fluid Movement + Bike + Jump + Dash
    let ix = 0;
    let iz = 0;
    if (this.activeKeys.has('KeyW') || this.activeKeys.has('ArrowUp')) iz -= 1;
    if (this.activeKeys.has('KeyS') || this.activeKeys.has('ArrowDown')) iz += 1;
    if (this.activeKeys.has('KeyA') || this.activeKeys.has('ArrowLeft')) ix -= 1;
    if (this.activeKeys.has('KeyD') || this.activeKeys.has('ArrowRight')) ix += 1;

    this.inBikeLane = isInBikeLane(this.player.x, this.player.z);
    const laneMult = this.inBikeLane ? 1.32 : 1.0;
    const boostMult = this.player.speedBoostTime > 0 ? 1.32 : 1.0;
    const baseSpeed = (this.player.onBike ? this.player.bikeSpeed : this.player.walkSpeed) * laneMult * boostMult;

    if (this.player.dashTime > 0) {
      this.player.dashTime = Math.max(0, this.player.dashTime - safeDt);
      this.player.vx = this.player.dashDirX * 35;
      this.player.vz = this.player.dashDirZ * 35;
      if (Math.floor(this.elapsedSec * 55) !== Math.floor((this.elapsedSec - safeDt) * 55)) {
        this.player.afterimages.push({ x: this.player.x, y: this.player.y, z: this.player.z, yaw: this.player.yaw, life: 0.24, maxLife: 0.24 });
        if (this.player.afterimages.length > 7) this.player.afterimages.shift();
      }
    } else if (ix !== 0 || iz !== 0) {
      const m = Math.hypot(ix, iz);
      const tx = (ix / m) * baseSpeed;
      const tz = (iz / m) * baseSpeed;
      const accel = 1 - Math.exp(-16 * safeDt);
      this.player.vx += (tx - this.player.vx) * accel;
      this.player.vz += (tz - this.player.vz) * accel;
    } else {
      const decel = Math.exp(-15 * safeDt);
      this.player.vx *= decel;
      this.player.vz *= decel;
    }

    const rawX = this.player.x + this.player.vx * safeDt;
    const rawZ = this.player.z + this.player.vz * safeDt;
    const resolved = resolveWorldCollision(rawX, rawZ, 1.15);
    this.player.x = resolved.x;
    this.player.z = resolved.z;

    if (this.player.y > 0 || this.player.vy > 0) {
      this.player.vy -= 30 * safeDt;
      this.player.y += this.player.vy * safeDt;
      if (this.player.y <= 0) { this.player.y = 0; this.player.vy = 0; }
    }

    const horizSpeed = Math.hypot(this.player.vx, this.player.vz);
    if (horizSpeed > 0.6) {
      const targetYaw = Math.atan2(this.player.vx, this.player.vz);
      let diff = targetYaw - this.player.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.player.yaw += diff * (1 - Math.exp(-16 * safeDt));
      this.player.tilt += (Math.max(-0.26, Math.min(0.26, -diff * 0.42)) - this.player.tilt) * (1 - Math.exp(-12 * safeDt));
      this.player.stepPhase += horizSpeed * safeDt * 0.9;
      if (this.player.onBike) this.player.wheelSpin += horizSpeed * safeDt * 1.4;
    } else {
      this.player.tilt *= Math.exp(-10 * safeDt);
    }

    // Cooldowns & Afterimages
    this.player.shieldTime = Math.max(0, this.player.shieldTime - safeDt);
    this.player.shieldCooldown = Math.max(0, this.player.shieldCooldown - safeDt);
    this.player.dashCooldown = Math.max(0, this.player.dashCooldown - safeDt);
    this.player.speedBoostTime = Math.max(0, this.player.speedBoostTime - safeDt);
    this.player.actionCooldown = Math.max(0, this.player.actionCooldown - safeDt);
    for (let i = this.player.afterimages.length - 1; i >= 0; i--) {
      this.player.afterimages[i].life -= safeDt;
      if (this.player.afterimages[i].life <= 0) this.player.afterimages.splice(i, 1);
    }

    // 3. Landmark Effects & Instant 05:30 Check-In
    const zone = getZoneAt(this.player.x, this.player.z);
    this.currentZoneId = zone ? zone.id : null;
    if (this.currentZoneId === 'exam' && this.eightAmActive) {
      this.completeMorningRollCall();
    }
    if (this.currentZoneId === 'exam' && this.readiness >= this.mode.targetReadiness) {
      this.winGaokao();
      return;
    }

    // Gentle passive bonuses in Study Hall & Dorm (never forces boring grinding — action is faster!)
    if (this.currentZoneId === 'library') {
      this.addReadiness(2.8 * this.flowMultiplier * safeDt);
      this.energy = Math.max(0, this.energy - 1.5 * this.mode.drainMult * safeDt);
    } else if (this.currentZoneId === 'dorm' && !this.dormBlackout) {
      this.energy = Math.min(100, this.energy + 3.2 * safeDt);
      this.sanity = Math.min(100, this.sanity + 2.0 * safeDt);
    } else {
      this.energy = Math.max(0, this.energy - 1.35 * this.mode.drainMult * safeDt);
      this.sanity = Math.max(0, this.sanity - 0.55 * this.mode.drainMult * safeDt);
    }

    // 4. Collectible 3D Golden Key-Point Orbs (Active Action Gaokao Readiness!)
    this.sparkSpawnTimer -= safeDt;
    if (this.sparkSpawnTimer <= 0) {
      this.sparkSpawnTimer = 5.2;
      this.spawnGoldenSparks(1);
    }
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      sp.life -= safeDt;
      if (sp.life <= 0) { this.sparks.splice(i, 1); continue; }
      if (Math.hypot(sp.x - this.player.x, sp.z - this.player.z) < 2.6) {
        this.sparks.splice(i, 1);
        this.score += Math.round(115 * this.flowMultiplier);
        this.flowMultiplier = Math.min(3.0, this.flowMultiplier + 0.15);
        this.ai.profile.sparksCollected += 1;
        this.addBurst(sp.x, 1.8, sp.z, '#fbbf24', 16);
        this.addShockwave(sp.x, sp.z, '#fbbf24', 5.2);
        this.addReadiness(11, `✨ ${sp.label} +11%!`);
        this.audioEvents.push('coin');
      }
    }

    // 5. Head Teacher's Back-Window Death Stare — FREEZE / FAKE STUDY STEALTH GAMEPLAY!
    if (this.deathStareActive) {
      this.deathStareTimer -= safeDt;
      this.deathStareAngle = Math.sin(this.elapsedSec * 1.45) * 0.72;
      const exam = getLandmarkById('exam');
      const dx = this.player.x - exam.pad.x;
      const dz = this.player.z - exam.pad.z;
      const dist = Math.hypot(dx, dz);
      const angToPlayer = Math.atan2(dx, dz);
      const inCone = dist < 24 && Math.abs(angToPlayer - this.deathStareAngle) < 0.30;

      if (inCone) {
        const isFrozenOrShielding = horizSpeed < 1.2 || this.player.shieldTime > 0;
        if (isFrozenOrShielding) {
          // Player froze / held [SPACE] to pretend to study! Reward Oscar-level acting!
          this.stareActTimer += safeDt;
          if (this.stareActTimer >= 0.75) {
            this.stareActTimer = -2.0; // reward once per sweep
            this.score += 125;
            this.addReadiness(6);
            this.ai.profile.stareFakeActs += 1;
            this.addBurst(this.player.x, 2.0, this.player.z, '#10f5b2', 14);
            this.addFloater(this.player.x, 4.1, this.player.z, '🎭 FAKE STUDY PASSED! +125', '#10f5b2');
            this.ai.recordOutcome('HALLWAY_CHATTER', 0.10, 'Player fooled Head Teacher Death Stare!', this.elapsedSec);
            this.audioEvents.push('checkin');
          }
        } else {
          // Caught running inside crimson Death Stare!
          this.sanity = Math.max(0, this.sanity - 12 * safeDt);
          this.conduct = Math.max(0, this.conduct - 10 * safeDt);
          if (this.auntyAlertTime <= 0) {
            this.auntyAlertTime = 1.4;
            this.ai.profile.stareCaught += 1;
            this.triggerFlash('#ff2a4b', 0.28);
            this.addFloater(this.player.x, 4.0, this.player.z, '👀 CAUGHT RUNNING! FREEZE!', '#ff3b5c');
            this.ai.recordOutcome('HALLWAY_CHATTER', 0.90, 'Caught student moving under Death Stare!', this.elapsedSec);
            this.audioEvents.push('hit');
          }
        }
      }
      if (this.deathStareTimer <= 0) this.deathStareActive = false;
    }

    // 6. 23:30 Dorm Aunty Physical Flashlight Sweep
    this.auntyAlertTime = Math.max(0, this.auntyAlertTime - safeDt);
    if (this.dormBlackout) {
      this.auntyAngle = Math.sin(this.elapsedSec * 1.35) * 1.05;
      const dorm = getLandmarkById('dorm');
      const dx = this.player.x - dorm.pad.x;
      const dz = this.player.z - dorm.pad.z;
      const dist = Math.hypot(dx, dz);
      const ang = Math.atan2(dz, dx);
      if (dist < 15 && Math.abs(ang - this.auntyAngle) < 0.28 && horizSpeed > 1.8 && this.auntyAlertTime <= 0) {
        this.auntyAlertTime = 1.8;
        this.score = Math.max(0, this.score - 150);
        this.conduct = Math.max(0, this.conduct - 14);
        this.sanity = Math.max(0, this.sanity - 10);
        this.screenShake = 8;
        this.triggerFlash('#fef08a', 0.35);
        this.addFloater(this.player.x, 4.1, this.player.z, '🔦 CAUGHT AWAKE! -150', '#ff3b5c');
        this.pushToast('🔦 Caught moving inside Dorm Aunty’s 23:30 flashlight beam! -150 pts!', 'warn');
        this.audioEvents.push('hit');
      }
    }

    // 7. Update 3D Homework Bombs, Fake PE Traps, Patrols & Shockwaves
    for (let i = this.pings.length - 1; i >= 0; i--) {
      const p = this.pings[i];
      p.life -= safeDt;
      const dx = this.player.x - p.x;
      const dz = this.player.z - p.z;
      const d = Math.hypot(dx, dz) || 1;
      p.x += (dx / d) * p.speed * safeDt;
      p.z += (dz / d) * p.speed * safeDt;

      if (this.player.shieldTime > 0 && d < 3.5) {
        const isPerfect = (this.player.shieldMaxTime - this.player.shieldTime) <= 0.7;
        this.pings.splice(i, 1);
        this.ai.profile.shieldBlocks += 1;
        if (isPerfect) {
          this.ai.profile.perfectParries += 1;
          this.score += 140;
          this.addReadiness(8, '⚡ PERFECT PARRY! +8%');
          this.flowMultiplier = Math.min(3.0, this.flowMultiplier + 0.25);
          this.hitStop = 0.048;
          this.screenShake = 5.5;
          this.triggerFlash('#10f5b2', 0.24);
          this.addShockwave(this.player.x, this.player.z, '#10f5b2', 8.5);
          this.addBurst(p.x, p.y, p.z, '#10f5b2', 20);
          this.ai.recordOutcome('PING_SWARM', 0.04, 'Perfect-Parried WuSan Homework Bomb!', this.elapsedSec);
          this.audioEvents.push('parry');
        } else {
          this.score += 80;
          this.addBurst(p.x, p.y, p.z, '#38e8ff', 12);
          this.addFloater(p.x, 3.2, p.z, 'BLOCKED +80', '#38e8ff');
          this.ai.recordOutcome('PING_SWARM', 0.14, 'Blocked Homework Bomb', this.elapsedSec);
          this.audioEvents.push('good');
        }
        continue;
      }

      if (d < 1.9 && this.player.dashTime <= 0) {
        this.pings.splice(i, 1);
        this.sanity = Math.max(0, this.sanity - 11);
        this.energy = Math.max(0, this.energy - 7);
        this.flowMultiplier = 1.0;
        this.ai.profile.pingsHit += 1;
        this.screenShake = 8;
        this.triggerFlash('#ff3b5c', 0.28);
        this.addBurst(p.x, p.y, p.z, '#ff3b5c', 16);
        this.addFloater(this.player.x, 3.8, this.player.z, '📕 HOMEWORK HIT -11S!', '#ff3b5c');
        this.ai.recordOutcome('PING_SWARM', 0.90, 'Homework Bomb broke focus!', this.elapsedSec);
        this.audioEvents.push('hit');
        continue;
      }
      if (p.life <= 0) {
        this.pings.splice(i, 1);
        this.ai.recordOutcome('PING_SWARM', 0.18, 'Outran Homework Bomb', this.elapsedSec);
      }
    }

    for (let i = this.baits.length - 1; i >= 0; i--) {
      const b = this.baits[i];
      b.life -= safeDt;
      if (Math.hypot(b.x - this.player.x, b.z - this.player.z) < b.radius + 1.2) {
        // SURPRISE: Fake PE Class Ambush! Spawns 2 fast Homework Bombs + drains Sanity!
        this.baits.splice(i, 1);
        this.sanity = Math.max(0, this.sanity - 12);
        this.ai.profile.baitsTaken += 1;
        this.screenShake = 6;
        this.triggerFlash('#ffb800', 0.26);
        this.addFloater(b.x, 3.6, b.z, '😈 PE CANCELLED! MATH AMBUSH!', '#ffb800');
        this.pushToast('😈 "PE Teacher fell sick!" It was a Math Pop-Quiz trap! (-12 Sanity)', 'warn');
        this.ai.recordOutcome('FLASH_BAIT', 0.92, 'Student fell for Fake PE Ambush!', this.elapsedSec);
        this.audioEvents.push('hit');
        continue;
      }
      if (b.life <= 0) {
        this.baits.splice(i, 1);
        this.score += 70;
        this.ai.profile.baitsResisted += 1;
        this.addFloater(this.player.x, 3.6, this.player.z, 'SAW THROUGH FAKE PE! +70', '#10f5b2');
        this.ai.recordOutcome('FLASH_BAIT', 0.08, 'Resisted Fake PE Trap', this.elapsedSec);
      }
    }

    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const n = this.npcs[i];
      n.life -= safeDt;
      const dx = this.player.x - n.x;
      const dz = this.player.z - n.z;
      const d = Math.hypot(dx, dz) || 1;
      n.yaw = Math.atan2(dx, dz);
      n.x += (dx / d) * n.speed * safeDt;
      n.z += (dz / d) * n.speed * safeDt;
      if (d < 2.2 && this.player.dashTime <= 0 && this.player.shieldTime <= 0) {
        this.npcs.splice(i, 1);
        this.conduct = Math.max(0, this.conduct - 10);
        this.sanity = Math.max(0, this.sanity - 9);
        this.screenShake = 6;
        this.addFloater(this.player.x, 3.8, this.player.z, '👀 HALLWAY LECTURE! -10 CONDUCT', '#fb923c');
        this.ai.recordOutcome('HALLWAY_CHATTER', 0.85, 'Head Teacher caught student in hallway!', this.elapsedSec);
        this.audioEvents.push('hit');
        continue;
      }
      if (n.life <= 0) {
        this.npcs.splice(i, 1);
        this.score += 55;
      }
    }

    for (let i = this.noiseWaves.length - 1; i >= 0; i--) {
      const w = this.noiseWaves[i];
      w.radius += w.speed * safeDt;
      const d = Math.hypot(this.player.x - w.x, this.player.z - w.z);
      if (!w.hitPlayer && Math.abs(d - w.radius) < 1.35) {
        w.hitPlayer = true;
        if (this.player.y > 0.7 || this.player.dashTime > 0 || this.player.shieldTime > 0) {
          this.score += 55;
          this.ai.profile.jumpsOverNoise += 1;
          this.addFloater(this.player.x, 3.8, this.player.z, '⬆ JUMPED SHOCKWAVE! +55', '#10f5b2');
          this.ai.recordOutcome('DORM_NOISE', 0.08, 'Jumped cleanly over Shockwave!', this.elapsedSec);
          this.audioEvents.push('good');
        } else {
          this.sanity = Math.max(0, this.sanity - 10);
          this.energy = Math.max(0, this.energy - 6);
          this.screenShake = 5.5;
          this.addFloater(this.player.x, 3.6, this.player.z, '📢 BELL STRESS -10S!', '#ff4d8d');
          this.ai.recordOutcome('DORM_NOISE', 0.84, 'Shockwave rattled student!', this.elapsedSec);
          this.audioEvents.push('hit');
        }
      }
      if (w.radius >= w.maxRadius) this.noiseWaves.splice(i, 1);
    }

    // 8. Visual Floaters, Shockwaves & Toasts
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= safeDt;
      sw.radius = sw.maxRadius * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      const fl = this.floaters[i];
      fl.life -= safeDt;
      fl.y += safeDt * 2.2;
      if (fl.life <= 0) this.floaters.splice(i, 1);
    }
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      this.toasts[i].ttl -= safeDt;
      if (this.toasts[i].ttl <= 0) this.toasts.splice(i, 1);
    }

    // 9. Online UCB1 AI Head Teacher Director Tick
    this.ai.observe(safeDt, this);
    this.aiTimer -= safeDt;
    if (this.aiTimer <= 0) {
      this.aiTimer = Math.max(3.2, this.mode.aiInterval - this.day * 0.25);
      const dec = this.ai.chooseNextAction(this);
      this.executeAITactic(dec.armId);
    }

    // 10. Advance 05:30 -> 23:30 Clock & Day Progression (Survive Day 5 -> Final Gaokao Bell Victory!)
    this.dayTimeLeft -= safeDt;
    this.updateCampusClock();

    if (this.dayTimeLeft <= 0) {
      if (this.day >= this.mode.totalDays) {
        this.winGaokao();
        return;
      }
      this.day += 1;
      this.daysLeftLabel = Math.max(1, this.mode.totalDays - this.day + 1);
      this.dayTimeLeft = this.mode.dayDurationSec;
      this.dormBlackout = false;
      this.dormCheckTriggeredToday = false;
      this.lunchRushTriggeredToday = false;
      this.lunchRushActive = false;
      this.eightAmActive = true;
      this.eightAmTimeLeft = 18.0;
      this.updateCampusClock();
      this.spawnGoldenSparks(2);
      this.pushToast(`🔔 DAY ${this.day}/${this.mode.totalDays} · 05:30 AM! Only ${this.daysLeftLabel} day(s) to Gaokao!`, 'warn');
      this.audioEvents.push('bell');
      this.triggerDailyDilemma();
    }

    // Sync compatibility alias
    this.wallet = this.conduct;

    // 11. Loss Conditions (Pure Senior High!)
    if (this.conduct <= 0) {
      this.status = 'lost';
      this.lossReason = 'CALLED TO PARENTS’ OFFICE: Conduct hit 0 — caught too many times by the Head Teacher & Dorm Aunty!';
      this.audioEvents.push('lose');
    } else if (this.energy <= 0) {
      this.status = 'lost';
      this.lossReason = 'PASSED OUT AT DESK: Energy hit 0% — 05:30 AM wake-ups finally broke you! Eat at 1st Canteen or Bunk Nap!';
      this.audioEvents.push('lose');
    } else if (this.sanity <= 0) {
      this.status = 'lost';
      this.lossReason = 'GAOKAO BURNOUT: Sanity hit 0% — grab Mom’s Soup at South Gate, jog the Track, or Parry Homework Bombs!';
      this.audioEvents.push('lose');
    }
  }
}
