// 8AM Campus 3D — 120fps-Native Pure 3D Chinese Student Life Simulation Engine
// Pure deterministic ES module (runs identically at 60/120/165/240fps in browser & Node.js tests).

import {
  WORLD_HALF,
  LANDMARKS,
  getLandmarkById,
  getZoneAt,
  isInBikeLane,
  resolveWorldCollision,
} from './worldData.js';
import { AdaptiveAIDirector } from './aiDirector.js';

export const GAME_MODES = {
  survival: {
    id: 'survival',
    name: 'Campus Grind',
    tagline: 'Survive 5 Chinese student days on ¥300 ($42): 8AM roll-calls, mock exams, 23:00 blackouts.',
    startWallet: 42,
    targetAssignments: 4,
    dayDurationSec: 46,
    totalDays: 5,
    aiIntervalSec: 6.0,
    enableDilemmas: true,
  },
  daily: {
    id: 'daily',
    name: 'Daily Seed',
    tagline: 'Same global seeded 3D campus chaos today—chase the 8AM streak & high score.',
    startWallet: 40,
    targetAssignments: 4,
    dayDurationSec: 44,
    totalDays: 5,
    aiIntervalSec: 5.6,
    enableDilemmas: true,
  },
  chaos: {
    id: 'chaos',
    name: '90s All-Nighter',
    tagline: 'Exam-eve cramming: $24 left, 2 papers, 2× AI tempo, nonstop bike & parry action.',
    startWallet: 24,
    targetAssignments: 2,
    dayDurationSec: 45,
    totalDays: 2,
    aiIntervalSec: 4.0,
    enableDilemmas: false,
  },
};

const PAPER_TITLES = [
  'Gaokao Math Mock #12 (数学模拟卷)',
  'Gaokao Science Sprint (理综压轴卷)',
  'University CS Lab Report (实验报告)',
  'Finals Capstone & PPT (期末答辩)',
];

const PING_LABELS = [
  '@All Homework due tonight!',
  '2AM Douyin scroll trap',
  '50% OFF Fence Milk Tea!',
  '"Head teacher at back door!"',
  'Dorm Chat: Who stole my hanger?',
];

const BILL_EVENTS = [
  { label: 'Dorm Power', cost: 6 },
  { label: 'Mock Print Fee', cost: 4 },
  { label: 'Water Card', cost: 4 },
  { label: 'USB Cable', cost: 6 },
];

const DILEMMA_DECK = [
  {
    id: 'dorm_check_2330',
    cnBadge: '23:30 熄灯查寝 · 严禁上厕所',
    title: '23:30 · Dorm Aunty Flashlight Sweeping Room — No Bathroom Allowed!',
    prompt: 'Lights just snapped off at 23:30 sharp! Dorm rule forbids leaving for the bathroom, and a bright flashlight beam is scanning your bunk. Caught awake = score deduction!',
    condition: () => true,
    options: [
      {
        key: '1',
        label: 'Instant Fake Sleep (Hold It Till 05:30)',
        sub: '+18 Energy · +130 Stealth Score · -6 Sanity',
        tag: 'discipline',
        apply: (g) => {
          g.energy = Math.min(100, g.energy + 18);
          g.sanity = Math.max(8, g.sanity - 6);
          g.score += 130;
          g.addFloater('FAKE SLEEP PASSED! +130', '#10f5b2');
        },
      },
      {
        key: '2',
        label: 'Grind Under Duvet With Flashlight (+22%)',
        sub: '+22% Paper · Risk Caught Awake (-150 Score if low Flow!)',
        tag: 'grind',
        apply: (g) => {
          g.assignmentProgress = Math.min(100, g.assignmentProgress + 22);
          if (g.flowMultiplier >= 1.5 || g.player.shieldTime > 0) {
            g.score += 110;
            g.addFloater('BLANKET STEALTH +22%!', '#38e8ff');
          } else {
            g.score = Math.max(0, g.score - 150);
            g.sanity = Math.max(8, g.sanity - 14);
            g.screenShake = 9;
            g.triggerFlash('#ff3b5c', 0.25);
            g.addFloater('CAUGHT AWAKE! -150 PTS!', '#ff3b5c');
            g.emitAudio('hit');
          }
        },
      },
      {
        key: '3',
        label: 'Sneak Out to Bathroom Anyway!',
        sub: '+22 Sanity Relief · Aunty Flashlight Speeds Up 2×!',
        tag: 'impulse',
        apply: (g) => {
          g.sanity = Math.min(100, g.sanity + 22);
          g.auntyAlertTime = 8.0;
          g.addFloater('BATHROOM BREAK! DODGE LIGHT!', '#ffb800');
        },
      },
    ],
  },
  {
    id: 'death_stare_backdoor',
    cnBadge: '班主任后门死亡凝视',
    title: 'Back-Door Window · Head Teacher’s Death Stare Locks Onto You!',
    prompt: 'Two cold eyes appear in the narrow rear classroom window right as your phone buzzes under the desk.',
    condition: () => true,
    options: [
      {
        key: '1',
        label: 'Poker-Face Stare at Math Textbook',
        sub: '0 Penalty · +12% Paper Progress · -8 Energy',
        tag: 'discipline',
        apply: (g) => {
          g.assignmentProgress = Math.min(100, g.assignmentProgress + 12);
          g.energy = Math.max(8, g.energy - 8);
          g.score += 110;
          g.addFloater('SURVIVED DEATH STARE! +110', '#10f5b2');
        },
      },
      {
        key: '2',
        label: 'Hide Phone Blindly Under Desk',
        sub: 'Keep +0.4× Flow · Risk Deduction if Caught!',
        tag: 'impulse',
        apply: (g) => {
          if (g.flowMultiplier >= 1.4) {
            g.flowMultiplier = Math.min(3.0, g.flowMultiplier + 0.4);
            g.sanity = Math.min(100, g.sanity + 10);
            g.addFloater('NINJA PHONE HIDE +0.4×!', '#38e8ff');
          } else {
            g.score = Math.max(0, g.score - 120);
            g.sanity = Math.max(8, g.sanity - 12);
            g.screenShake = 8;
            g.addFloater('CAUGHT BY DEAN! -120 PTS', '#ff3b5c');
            g.emitAudio('hit');
          }
        },
      },
    ],
  },
  {
    id: 'pe_cancelled',
    cnBadge: '体育老师又生病了',
    title: 'Period 4 · PE Teacher "Fell Sick" — Math Teacher Took Over!',
    prompt: 'Everyone was lacing up for the Red Track when the Math teacher walked in holding a fresh stack of mock tests.',
    condition: () => true,
    options: [
      {
        key: '1',
        label: 'Grind the Extra Math Mock (+18% Paper)',
        sub: '+18% Progress · -10 Sanity · +120 Score',
        tag: 'grind',
        apply: (g) => {
          g.assignmentProgress = Math.min(100, g.assignmentProgress + 18);
          g.sanity = Math.max(8, g.sanity - 10);
          g.score += 120;
          g.addFloater('EXTRA MATH +18%!', '#38e8ff');
        },
      },
      {
        key: '2',
        label: 'Sneak Out for $1.50 Canteen Baozi',
        sub: '-$1.50 · +20 Energy · +14 Sanity',
        tag: 'discipline',
        apply: (g) => {
          g.wallet = Number(Math.max(0, g.wallet - 1.5).toFixed(2));
          g.energy = Math.min(100, g.energy + 20);
          g.sanity = Math.min(100, g.sanity + 14);
          g.addFloater('BAOZI ESCAPE +20E!', '#ffb800');
        },
      },
    ],
  },
  {
    id: 'five_more_mins',
    cnBadge: '五点半再睡五分钟',
    title: '05:25 AM · Freezing Pre-Dawn Alarm — "5 More Minutes"?',
    prompt: 'It is pitch dark outside at 05:25 AM. The warm quilt feels like heaven, while the 05:30 Morning Reading bell looms.',
    condition: () => true,
    options: [
      {
        key: '1',
        label: 'Leap Out Immediately & Sprint!',
        sub: 'Dash Ready · +0.35× Flow · Beat 05:30 Bell!',
        tag: 'discipline',
        apply: (g) => {
          g.player.dashCooldown = 0;
          g.flowMultiplier = Math.min(3.0, g.flowMultiplier + 0.35);
          g.peakFlow = Math.max(g.peakFlow, g.flowMultiplier);
          g.addFloater('05:30 IRON WILL +0.35×!', '#10f5b2');
        },
      },
      {
        key: '2',
        label: 'Hit Snooze (+22 Energy, -3s Bell Timer)',
        sub: '+22 Energy · +10 Sanity · Tighter Sprint!',
        tag: 'impulse',
        apply: (g) => {
          g.energy = Math.min(100, g.energy + 22);
          g.sanity = Math.min(100, g.sanity + 10);
          g.eightAmTimer = Math.max(5.5, g.eightAmTimer - 3.0);
          g.addFloater('SNOOZED +22E!', '#ffb800');
        },
      },
    ],
  },
  {
    id: 'milk_tea_fence',
    cnBadge: '大学校墙偷点外卖',
    title: '21:45 · Roommates Split $9.00 Fried Chicken at South Fence!',
    prompt: 'After 3 hours of college finals crunch, warm milk tea & crispy chicken arrive at the school fence.',
    condition: (g) => g.wallet >= 10,
    options: [
      {
        key: '1',
        label: 'Split the Fence Feast (-$9.00)',
        sub: '+26 Sanity · +22 Energy · AI logs impulse!',
        tag: 'impulse',
        apply: (g) => {
          g.wallet = Number((g.wallet - 9).toFixed(2));
          g.sanity = Math.min(100, g.sanity + 26);
          g.energy = Math.min(100, g.energy + 22);
          g.addFloater('FENCE FEAST -$9 +26S', '#ffb800');
        },
      },
      {
        key: '2',
        label: 'Boil $2.50 Dorm Noodles Instead',
        sub: '-$2.50 · +16 Energy · +150 Discipline Score',
        tag: 'discipline',
        apply: (g) => {
          g.wallet = Number(Math.max(0, g.wallet - 2.5).toFixed(2));
          g.energy = Math.min(100, g.energy + 16);
          g.score += 150;
          g.addFloater('DISCIPLINE +150!', '#10f5b2');
        },
      },
    ],
  },
  {
    id: 'campus_cat',
    cnBadge: '校猫坐试卷上',
    title: '24h Library Terrace · Chubby Orange Campus Cat Sits on Your Notes!',
    prompt: 'The legendary chubby campus tabby purrs right on top of your half-finished report.',
    condition: () => true,
    options: [
      {
        key: '1',
        label: 'Buy $1.50 Cat Sausage & Pet It',
        sub: '-$1.50 · +28 Sanity · Parry Cooldown Reset!',
        tag: 'discipline',
        apply: (g) => {
          g.wallet = Number(Math.max(0, g.wallet - 1.5).toFixed(2));
          g.sanity = Math.min(100, g.sanity + 28);
          g.player.shieldCooldown = 0;
          g.addFloater('CAMPUS CAT HEAL +28S!', '#ff4d8d');
        },
      },
      {
        key: '2',
        label: 'Snap a Photo & Keep Grinding',
        sub: '+15% Current Paper · +10 Sanity',
        tag: 'grind',
        apply: (g) => {
          g.assignmentProgress = Math.min(100, g.assignmentProgress + 15);
          g.sanity = Math.min(100, g.sanity + 10);
          g.addFloater('MOMENTUM +15% PAPER!', '#38e8ff');
        },
      },
    ],
  },
  {
    id: 'campus_wall_gig',
    cnBadge: '校墙急单',
    title: 'South Gate Campus Wall · Urgent Slides & Notes Rescue (+$15)!',
    prompt: 'A classmate needs clean formatting before tomorrow morning. Your ¥300 ($42) budget is getting tight.',
    condition: (g) => g.wallet < 30,
    options: [
      {
        key: '1',
        label: 'Take the Night Gig (+$15)',
        sub: '+$15 Cash · -16 Energy · +130 Score',
        tag: 'hustle',
        apply: (g) => {
          g.wallet = Number((g.wallet + 15).toFixed(2));
          g.energy = Math.max(8, g.energy - 16);
          g.score += 130;
          g.ai.profile.freelanceGigs += 1;
          g.addFloater('WALL GIG +$15!', '#10f5b2');
        },
      },
      {
        key: '2',
        label: 'Pass & Save Your Brain',
        sub: '+16 Sanity · +14 Energy',
        tag: 'discipline',
        apply: (g) => {
          g.sanity = Math.min(100, g.sanity + 16);
          g.energy = Math.min(100, g.energy + 14);
          g.addFloater('SAVED ENERGY +16S', '#a78bfa');
        },
      },
    ],
  },
];

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getDailySeedNumber(date = new Date()) {
  const str = date.toISOString().slice(0, 10).replace(/-/g, '');
  return parseInt(str, 10) || 20261222;
}

export function formatCampusClock(hourFloat) {
  const clamped = Math.max(5.4, Math.min(23.98, hourFloat));
  const h = Math.floor(clamped);
  const m = Math.floor((clamped - h) * 60);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}`;
}

export class EightAmCampusGame {
  constructor(modeId = 'survival', seed = null, priorMemory = null) {
    this.mode = GAME_MODES[modeId] || GAME_MODES.survival;
    this.seed = seed ?? (modeId === 'daily' ? getDailySeedNumber() : Math.floor(Math.random() * 999999));
    this.priorMemory = priorMemory;
    this.reset();
  }

  reset() {
    this.rng = mulberry32(this.seed);
    this.ai = new AdaptiveAIDirector(this.rng, this.priorMemory);

    const dorm = getLandmarkById('dorm');
    this.player = {
      x: dorm.pad.x + 2,
      y: 0,
      z: dorm.pad.z + 2,
      vx: 0,
      vy: 0,
      vz: 0,
      radius: 1.15,
      yaw: Math.PI * 0.25,
      tilt: 0,
      onBike: false, // Act I starts sprinting on foot in High School uniform; [B] or Act II mounts Shared Bike!
      moveTarget: null,
      shieldTime: 0,
      shieldMaxTime: 2.8,
      shieldCooldown: 0,
      dashTime: 0,
      dashCooldown: 0,
      dashDirX: 0,
      dashDirZ: -1,
      slowTime: 0,
      speedBoostTime: 0,
      actionCooldown: 0,
      stepPhase: 0,
      wheelSpin: 0,
      afterimages: [],
    };

    this.status = 'playing'; // 'playing' | 'won' | 'lost'
    this.lossReason = '';
    this.elapsedSec = 0;
    this.chapter = 1; // 1 = Senior High (高三 · Blue-White Uniform), 2 = University (大学 · Streetwear + ¥300 Grind)
    this.chapterTransition = null; // non-null when Admission Letter modal pops between Act I & Act II!
    this.day = 1;
    this.dayTimeLeft = this.mode.dayDurationSec;

    // Act I Senior High starts at brutal 05:30 AM (五点半早读)! Act II University starts at 07:40 AM!
    this.clockHour = 5.5;
    this.clockString = '05:30';
    this.timeOfDay = 'morning_rush'; // 'morning_rush' | 'day' | 'sunset' | 'night' | 'blackout'

    this.eightAmActive = true;
    this.eightAmTimer = 13.0;
    this.eightAmDoneToday = false;
    this.eightAmStreak = 0;

    // 23:30 Dorm Lights-Out (十一点半熄灯 + 禁上厕所 + 宿管手电查寝!)
    this.dormBlackout = false;
    this.blackoutAnnouncedToday = false;
    this.auntyAngle = 0;
    this.auntyAlertTime = 0;
    this.auntyCooldown = 0;

    // Head Teacher's Death Stare (班主任死亡凝视!)
    this.deathStareActive = false;
    this.deathStareTimer = 0;
    this.deathStareAngle = 0;

    this.activeDilemma = null;
    this.usedDilemmaIds = new Set();

    this.wallet = this.mode.startWallet;
    this.energy = 88;
    this.sanity = 86;
    this.flowMultiplier = 1.0;
    this.peakFlow = 1.0;

    this.assignmentsDone = 0;
    this.assignmentProgress = 0;
    this.currentAssignmentTitle = PAPER_TITLES[0];
    this.score = 0;

    this.currentZoneId = 'dorm';
    this.inBikeLane = false;

    this.pings = [];       // 3D homing red-dot WeChat bombs
    this.baits = [];       // 3D spinning $9.50 Boba milk tea traps
    this.npcs = [];        // 3D autonomous steering Dean/Flyer NPCs
    this.noiseWaves = [];  // 3D expanding neon magenta dorm shockwaves
    this.shockwaves = [];  // 3D expanding parry/dash torus rings
    this.bursts = [];      // 3D particle bursts consumed by Scene3D
    this.floaters = [];    // HUD-projected crisp floating pop-ups
    this.toasts = [];
    this.audioEvents = [];
    this.screenShake = 0;
    this.hitStop = 0;
    this.screenFlash = { color: null, alpha: 0 };

    this.aiTimer = 3.2;
    this.activeKeys = new Set();

    this.pushToast('⏰ ACT I: 高三 SENIOR HIGH · 05:30 AM BELL! Sprint to TEACHING HALL before Morning Reading locks!', 'info');
    this.emitAudio('bell');
  }

  emitAudio(type) {
    this.audioEvents.push(type);
  }

  consumeAudioEvents() {
    const out = this.audioEvents.slice();
    this.audioEvents.length = 0;
    return out;
  }

  consumeBursts() {
    const out = this.bursts.slice();
    this.bursts.length = 0;
    return out;
  }

  addBurst(x, y, z, color, count = 14) {
    this.bursts.push({ x, y, z, color, count });
  }

  addShockwave(x, z, color, maxRadius = 7.5) {
    this.shockwaves.push({ x, z, color, radius: 1.0, maxRadius, life: 0.36, maxLife: 0.36 });
  }

  triggerFlash(color, alpha = 0.22) {
    this.screenFlash = { color, alpha };
  }

  addFloater(text, color = '#f8fafc', wx = null, wz = null) {
    const x = wx ?? this.player.x;
    const z = wz ?? this.player.z;
    if (text.startsWith('PERFECT PARRY')) {
      this.floaters = this.floaters.filter(f => f.text !== 'DND PARRY SHIELD!');
    }
    this.floaters.push({ id: Math.random(), x, y: this.player.y + 3.2, z, text, color, life: 1.35, maxLife: 1.35 });
    if (this.floaters.length > 4) this.floaters.shift();
  }

  pushToast(text, tone = 'info') {
    this.toasts.unshift({ text, tone, life: 3.8 });
    if (this.toasts.length > 3) this.toasts.pop();
  }

  toggleBike() {
    if (this.status !== 'playing' || this.activeDilemma) return false;
    this.player.onBike = !this.player.onBike;
    this.addBurst(this.player.x, 1.0, this.player.z, '#ffb800', 10);
    this.addFloater(this.player.onBike ? '🚲 SHARED BIKE MOUNTED!' : '👟 ON FOOT', '#ffb800');
    this.emitAudio('bike');
    return this.player.onBike;
  }

  activateJump() {
    if (this.status !== 'playing' || this.activeDilemma) return false;
    if (this.player.y > 0.08) return false;
    this.player.vy = 11.8;
    this.ai.profile.jumpsUsed += 1;
    this.addBurst(this.player.x, 0.2, this.player.z, '#f8fafc', 7);
    this.emitAudio('jump');
    return true;
  }

  activateDash() {
    if (this.status !== 'playing' || this.activeDilemma) return false;
    if (this.player.dashCooldown > 0 || this.player.dashTime > 0) return false;

    // Auto-mount Shared Bike for maximum arcade thrill!
    if (!this.player.onBike) this.player.onBike = true;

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
      const len = Math.hypot(dx, dz) || 1;
      dx /= len;
      dz /= len;
    }

    this.player.dashDirX = dx;
    this.player.dashDirZ = dz;
    this.player.dashTime = 0.27;
    this.player.dashCooldown = 1.4;
    this.energy = Math.max(2, this.energy - 3.2);
    this.ai.profile.dashesUsed += 1;
    this.addBurst(this.player.x, 1.0, this.player.z, '#ffb800', 14);
    this.addShockwave(this.player.x, this.player.z, '#ffb800', 5.8);
    this.addFloater('🚲 TURBO BIKE DASH!', '#ffb800');
    this.emitAudio('dash');
    return true;
  }

  activateFocusShield() {
    if (this.status !== 'playing' || this.activeDilemma) return false;
    if (this.player.shieldCooldown > 0 || this.player.shieldTime > 0) return false;
    this.player.shieldTime = this.player.shieldMaxTime;
    this.player.shieldCooldown = 5.0;
    this.addBurst(this.player.x, 1.5, this.player.z, '#38e8ff', 14);
    this.addShockwave(this.player.x, this.player.z, '#38e8ff', 6.8);
    this.addFloater('DND PARRY SHIELD!', '#38e8ff');
    this.emitAudio('shield');
    return true;
  }

  swatNearestPing() {
    if (this.status !== 'playing' || this.activeDilemma || !this.pings.length) return false;
    let bestIdx = -1;
    let bestDist = 18.0;
    for (let i = 0; i < this.pings.length; i++) {
      const d = Math.hypot(this.pings[i].x - this.player.x, this.pings[i].z - this.player.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx >= 0) {
      const p = this.pings.splice(bestIdx, 1)[0];
      this.score += 45;
      this.ai.profile.shieldBlocks += 1;
      this.ai.recordOutcome('PING_SWARM', 0.12, 'Muted with F', this.elapsedSec);
      this.addBurst(p.x, 1.8, p.z, '#38e8ff', 12);
      this.addShockwave(p.x, p.z, '#38e8ff', 4.5);
      this.addFloater('MUTED +45', '#38e8ff', p.x, p.z);
      this.emitAudio('shield');
      return true;
    }
    return false;
  }

  dismissChapterTransition() {
    if (!this.chapterTransition) return false;
    this.chapterTransition = null;
    this.player.onBike = true; // College life starts riding your Yellow Shared Bike!
    this.addBurst(this.player.x, 2.2, this.player.z, '#ffb800', 26);
    this.addShockwave(this.player.x, this.player.z, '#ffb800', 11.0);
    this.pushToast('🎓 ACT II: UNIVERSITY (大学生活)! Ride your Shared Bike, beat 8AM QR & survive on ¥300 ($42)!', 'win');
    this.emitAudio('bike');
    return true;
  }

  triggerDilemmaCard(forcedId = null) {
    if (!this.mode.enableDilemmas) return false;
    if (forcedId) {
      const exact = DILEMMA_DECK.find(d => d.id === forcedId);
      if (exact) {
        this.usedDilemmaIds.add(exact.id);
        this.activeDilemma = exact;
        this.emitAudio('dilemma');
        return true;
      }
    }
    const hsIds = new Set(['pe_cancelled', 'death_stare_backdoor', 'five_more_mins', 'dorm_check_2330']);
    const actFilter = (d) => this.chapter === 1 ? hsIds.has(d.id) : !hsIds.has(d.id);
    const actUnused = DILEMMA_DECK.filter(d => !this.usedDilemmaIds.has(d.id) && actFilter(d) && d.condition(this));
    const anyUnused = DILEMMA_DECK.filter(d => !this.usedDilemmaIds.has(d.id) && d.condition(this));
    const pool = actUnused.length ? actUnused : (anyUnused.length ? anyUnused : DILEMMA_DECK.filter(d => d.condition(this)));
    if (!pool.length) return false;
    const picked = pool[Math.floor(this.rng() * pool.length)];
    this.usedDilemmaIds.add(picked.id);
    this.activeDilemma = picked;
    this.emitAudio('dilemma');
    return true;
  }

  resolveDilemma(optionIndex) {
    if (!this.activeDilemma) return false;
    const opt = this.activeDilemma.options[optionIndex];
    if (!opt) return false;
    const title = this.activeDilemma.title;
    this.activeDilemma = null;
    opt.apply(this);
    this.ai.observeDilemmaChoice(opt.tag, this.elapsedSec);
    this.addBurst(this.player.x, 1.5, this.player.z, '#10f5b2', 16);
    this.pushToast(`${title.split('·')[0].trim()} → ${opt.label}`, 'info');
    this.emitAudio('good');
    return true;
  }

  completeEightAmCheckIn() {
    if (!this.eightAmActive || this.eightAmDoneToday) return false;
    this.eightAmActive = false;
    this.eightAmDoneToday = true;
    this.eightAmStreak += 1;
    this.ai.profile.eightAmHit += 1;
    const bonus = 150 + this.eightAmStreak * 35;
    this.score += bonus;
    this.assignmentProgress = Math.min(100, this.assignmentProgress + 15);
    this.flowMultiplier = Math.min(3.0, this.flowMultiplier + 0.35);
    this.peakFlow = Math.max(this.peakFlow, this.flowMultiplier);
    this.sanity = Math.min(100, this.sanity + 9);
    this.addBurst(this.player.x, 2.0, this.player.z, '#10f5b2', 24);
    this.addShockwave(this.player.x, this.player.z, '#10f5b2', 10.5);
    this.triggerFlash('#10f5b2', 0.16);
    this.addFloater(`✓ ROLL-CALL SIGNED! +${bonus}`, '#10f5b2');
    this.pushToast(`✓ Beat Morning Bell! (${this.eightAmStreak}× Streak · +15% Paper Head-Start!)`, 'win');
    this.emitAudio('checkin');
    return true;
  }

  triggerZoneAction(alt = false) {
    if (this.status !== 'playing' || this.activeDilemma) return { ok: false, msg: 'Paused or ended' };
    if (this.player.actionCooldown > 0) return { ok: false, msg: 'Cooling down…' };

    const z = this.currentZoneId;
    if (!z) return { ok: false, msg: 'Ride or walk onto a glowing campus plaza first.' };

    if (z === 'dorm') {
      if (alt) {
        if (this.wallet < 2.5) {
          this.pushToast('Not enough cash for $2.50 noodles—hustle at South Gate!', 'warn');
          return { ok: false, msg: 'Not enough cash' };
        }
        this.wallet = Number((this.wallet - 2.5).toFixed(2));
        this.energy = Math.min(100, this.energy + 25);
        this.sanity = Math.min(100, this.sanity + 8);
        this.player.actionCooldown = 1.4;
        this.ai.profile.budgetMeals += 1;
        this.addBurst(this.player.x, 1.4, this.player.z, '#ffb800', 12);
        this.addFloater('DORM NOODLES -$2.50 +25E', '#ffb800');
        this.emitAudio('good');
        return { ok: true, msg: 'Secretly boiled $2.50 dorm instant noodles.' };
      }
      this.energy = Math.min(100, this.energy + 38);
      this.sanity = Math.min(100, this.sanity + 20);
      this.dayTimeLeft = Math.max(1.5, this.dayTimeLeft - 4.0);
      this.player.actionCooldown = 1.7;
      this.ai.profile.napsTaken += 1;
      this.addBurst(this.player.x, 1.5, this.player.z, '#a78bfa', 14);
      this.addFloater('BUNK POWER NAP +38E +20S', '#c4b5fd');
      this.emitAudio('good');
      return { ok: true, msg: 'Collapsed into upper bunk for a restorative nap.' };
    }

    if (z === 'canteen') {
      if (alt) {
        if (this.wallet < 1.5) {
          this.pushToast('Need $1.50 for steamed baozi—hustle at South Gate!', 'warn');
          return { ok: false, msg: 'Need $1.50' };
        }
        this.wallet = Number((this.wallet - 1.5).toFixed(2));
        this.energy = Math.min(100, this.energy + 22);
        this.player.speedBoostTime = 5.0;
        this.player.actionCooldown = 1.4;
        this.ai.profile.budgetMeals += 1;
        this.addBurst(this.player.x, 1.4, this.player.z, '#ffb800', 12);
        this.addFloater('BAOZI & SOY MILK -$1.50!', '#ffb800');
        this.emitAudio('good');
        return { ok: true, msg: 'Grabbed $1.50 steamed baozi & speed boost!' };
      }
      if (this.wallet < 3.5) {
        this.pushToast('Need $3.50 for 1st Canteen tray—hustle at South Gate!', 'warn');
        return { ok: false, msg: 'Need $3.50' };
      }
      this.wallet = Number((this.wallet - 3.5).toFixed(2));
      this.energy = Math.min(100, this.energy + 42);
      this.sanity = Math.min(100, this.sanity + 16);
      this.score += 80;
      this.player.actionCooldown = 1.5;
      this.ai.profile.budgetMeals += 1;
      this.addBurst(this.player.x, 1.4, this.player.z, '#ffb800', 16);
      this.addFloater('1ST CANTEEN -$3.50 +42E', '#ffb800');
      this.emitAudio('good');
      return { ok: true, msg: 'Swiped campus card for a steaming $3.50 meal tray.' };
    }

    if (z === 'cafe') {
      if (this.energy < 16) {
        this.pushToast('Too exhausted to hustle—take a Dorm Bunk Nap first!', 'warn');
        return { ok: false, msg: 'Too tired' };
      }
      this.wallet = Number((this.wallet + 15).toFixed(2));
      this.energy = Math.max(4, this.energy - 17);
      this.sanity = Math.max(6, this.sanity - 5);
      this.dayTimeLeft = Math.max(1.5, this.dayTimeLeft - 3.6);
      this.score += 125;
      this.player.actionCooldown = 1.8;
      this.ai.profile.freelanceGigs += 1;
      this.addBurst(this.player.x, 1.5, this.player.z, '#ff4d8d', 16);
      this.addFloater('CAMPUS WALL GIG +$15!', '#10f5b2');
      this.emitAudio('coin');
      return { ok: true, msg: 'Completed an urgent Campus Wall PPT/dev gig (+$15)!' };
    }

    if (z === 'track') {
      // Iconic Chinese Campus Red Running Track — free stress relief!
      this.sanity = Math.min(100, this.sanity + 18);
      this.energy = Math.max(6, this.energy - 6);
      this.player.speedBoostTime = 4.5;
      this.score += 60;
      this.player.actionCooldown = 2.0;
      this.ai.profile.trackJogs += 1;
      this.addBurst(this.player.x, 1.2, this.player.z, '#fb7185', 14);
      this.addFloater('TRACK LAP +18 SANITY!', '#fb7185');
      this.emitAudio('good');
      return { ok: true, msg: 'Ran a refreshing lap on the red campus track (+18 Sanity)!' };
    }

    if (z === 'exam') {
      if (this.eightAmActive) {
        this.completeEightAmCheckIn();
        return { ok: true, msg: 'Signed in for 8AM Roll-Call!' };
      }
      return this.trySubmitAssignment();
    }

    if (z === 'library') {
      // Cold-water face splash / iced coffee focus boost + instant shield reset!
      this.player.shieldCooldown = 0;
      this.flowMultiplier = Math.min(3.0, this.flowMultiplier + 0.3);
      this.peakFlow = Math.max(this.peakFlow, this.flowMultiplier);
      this.player.actionCooldown = 2.2;
      this.activateFocusShield();
      this.addFloater('COLD WATER FOCUS +0.3×!', '#38e8ff');
      return { ok: true, msg: 'Splashed cold water & activated DND Focus Shield!' };
    }

    return { ok: false, msg: 'No landmark action here.' };
  }

  trySubmitAssignment() {
    if (this.assignmentProgress < 100) {
      this.pushToast(`Paper is ${Math.round(this.assignmentProgress)}% done—grind at 24h Study Hall (图书馆)!`, 'info');
      return { ok: false, msg: 'Not 100% yet' };
    }
    this.assignmentsDone += 1;
    this.assignmentProgress = 0;
    const bonus = Math.round(400 + this.flowMultiplier * 105 + this.wallet * 4);
    this.score += bonus;
    this.sanity = Math.min(100, this.sanity + 22);
    this.energy = Math.min(100, this.energy + 12);
    this.player.actionCooldown = 0.9;

    this.addBurst(this.player.x, 2.2, this.player.z, '#10f5b2', 28);
    this.addShockwave(this.player.x, this.player.z, '#10f5b2', 12.0);
    this.triggerFlash('#10f5b2', 0.2);
    this.addFloater(`PAPER SUBMITTED! +${bonus}`, '#10f5b2');
    this.emitAudio('submit');

    if (this.assignmentsDone >= this.mode.targetAssignments) {
      this.status = 'won';
      this.score += Math.round(this.wallet * 16 + this.sanity * 5 + this.energy * 4 + this.eightAmStreak * 90);
      this.pushToast(`🏆 FROM GAOKAO TO FINALS SURVIVOR! Finished with $${this.wallet.toFixed(2)} left!`, 'win');
      return { ok: true, msg: 'All papers submitted! Campaign Victory!' };
    }

    // ACT I (高三 Senior High) -> ACT II (大学 University) Progression Milestone!
    const act1Target = Math.max(1, Math.floor(this.mode.targetAssignments / 2));
    if (this.chapter === 1 && this.assignmentsDone >= act1Target) {
      this.chapter = 2;
      this.wallet = Number((this.wallet + 8).toFixed(2)); // Graduation red-envelope bonus!
      this.energy = Math.min(100, this.energy + 25);
      this.sanity = Math.min(100, this.sanity + 25);
      this.currentAssignmentTitle = PAPER_TITLES[2];
      this.chapterTransition = {
        cnBadge: '录取通知书 · 大学篇开启',
        title: 'GAOKAO CLEARED! WELCOME TO UNIVERSITY!',
        desc: 'You survived 06:20 AM Senior High morning readings and mock exams! Goodbye blue-white school tracksuit—hello streetwear hoodie, Yellow Shared Bike, 8AM QR roll-calls, group PPTs, and a tight ¥300 ($42) college budget.',
        perks: [
          '🎓 Graduated Out of High School Uniform → College Streetwear + Yellow Shared Bike Auto-Mounted!',
          '🧧 Family Graduation Bonus: +$8.00 Living Allowance · +25 Energy · +25 Sanity',
          '⚡ New University Pressure: 8AM QR Sign-Ins, Late-Night Milk Tea Baits & Group PPT Ghosting!',
        ],
      };
      this.emitAudio('submit');
      return { ok: true, msg: 'Act I cleared — entering University Act II!' };
    }

    this.currentAssignmentTitle = PAPER_TITLES[this.assignmentsDone % PAPER_TITLES.length];
    this.pushToast(`Submitted! Next grind: ${this.currentAssignmentTitle}`, 'win');
    return { ok: true, msg: 'Paper submitted!' };
  }

  executeAiDecision(decision) {
    const id = decision.armId;
    if (id === 'PING_SWARM') {
      const count = this.mode.id === 'chaos' ? 4 : 3;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + this.rng() * 0.9;
        const dist = 24 + this.rng() * 14;
        const px = Math.max(-WORLD_HALF + 3, Math.min(WORLD_HALF - 3, this.player.x + Math.cos(ang) * dist));
        const pz = Math.max(-WORLD_HALF + 3, Math.min(WORLD_HALF - 3, this.player.z + Math.sin(ang) * dist));
        this.pings.push({
          id: Math.random(),
          x: px,
          y: 2.2,
          z: pz,
          speed: 8.8 + this.day * 0.8 + this.rng() * 2.2,
          radius: 1.15,
          label: PING_LABELS[Math.floor(this.rng() * PING_LABELS.length)],
          badge: 9 + Math.floor(this.rng() * 90),
          life: 11.5,
        });
      }
      this.pushToast(`AI Nemesis: 3D WeChat 99+ Swarm incoming! Time [SPACE] for Perfect Parry!`, 'warn');
      this.emitAudio('alert');
      return;
    }

    if (id === 'FLASH_BAIT') {
      // Spawn strictly on open campus quad walkways (never inside buildings or right on top of player)
      const quadSpots = [
        { x: -16, z: -2 }, { x: 16, z: -2 }, { x: 0, z: -15 }, { x: 0, z: 15 },
        { x: -18, z: 16 }, { x: 18, z: 16 }, { x: -20, z: -16 }, { x: 20, z: -16 },
      ];
      const candidates = quadSpots.filter(s => Math.hypot(s.x - this.player.x, s.z - this.player.z) >= 12);
      const pick = (candidates.length ? candidates : quadSpots)[Math.floor(this.rng() * (candidates.length || quadSpots.length))];
      this.baits.push({
        id: Math.random(),
        x: pick.x,
        z: pick.z,
        radius: 2.0,
        cost: 9.5,
        label: '$9.50 Fence Milk Tea',
        life: 11.0,
      });
      this.pushToast(`AI Bait: Glowing 3D "$9.50 Milk Tea" dropped on the Quad—steer around!`, 'warn');
      this.emitAudio('alert');
      return;
    }

    if (id === 'ROOMMATE_NOISE') {
      const dorm = getLandmarkById('dorm');
      this.noiseWaves.push({
        id: Math.random(),
        x: dorm.pad.x,
        z: dorm.pad.z,
        radius: 2.0,
        maxRadius: 28.0,
        speed: 10.5,
        hitPlayer: false,
      });
      this.pushToast(`AI Chaos: 2AM Dorm Gaming Noise blast! Press [J] Jump or [SHIFT] Dash over it!`, 'warn');
      this.emitAudio('alert');
      return;
    }

    if (id === 'HALLWAY_CHATTER') {
      // Activate 3D Head Teacher's Death Stare sweep + Patrol NPC!
      this.deathStareActive = true;
      this.deathStareTimer = 6.5;
      if (this.npcs.length < 2) {
        const ang = this.rng() * Math.PI * 2;
        this.npcs.push({
          id: Math.random(),
          x: Math.cos(ang) * 14,
          z: Math.sin(ang) * 14,
          yaw: 0,
          radius: 1.25,
          speed: 7.4 + this.day * 0.5,
          life: 14.5,
          isHeadTeacher: this.chapter === 1,
          label: this.chapter === 1 ? 'Head Teacher (死亡凝视)' : 'Club Flyer NPC',
        });
        this.pushToast(
          this.chapter === 1
            ? `👀 HEAD TEACHER DEATH STARE (班主任死亡凝视)! Hide behind DND Shield [SPACE] or Dash away!`
            : `AI NPC: Club Flyer Promoter blocking the Quad—Dash around!`,
          'warn'
        );
      }
      return;
    }

    if (id === 'GROUP_FREELOADER') {
      if (this.flowMultiplier >= 1.5 || this.player.shieldTime > 0) {
        this.ai.recordOutcome('GROUP_FREELOADER', 0.1, 'Blocked by high Flow', this.elapsedSec);
        this.addFloater('FLOW ACED POP QUIZ!', '#38e8ff');
        this.pushToast(`Surprise Pop Quiz / Teammate Flake—your ${this.flowMultiplier.toFixed(1)}× Flow carried cleanly!`, 'info');
      } else {
        this.assignmentProgress = Math.max(0, this.assignmentProgress - 13);
        this.sanity = Math.max(0, this.sanity - 8);
        this.ai.recordOutcome('GROUP_FREELOADER', 0.88, 'Drained 13% progress', this.elapsedSec);
        this.screenShake = 7;
        this.addFloater('SURPRISE QUIZ -13%!', '#ff3b5c');
        this.pushToast(`Surprise Pop Quiz (-13% progress)! Keep Flow >= 1.5× in Study Hall to resist!`, 'warn');
        this.emitAudio('hit');
      }
      return;
    }

    if (id === 'SURPRISE_BILL') {
      const ev = BILL_EVENTS[Math.floor(this.rng() * BILL_EVENTS.length)];
      this.wallet = Number((this.wallet - ev.cost).toFixed(2));
      this.ai.recordOutcome('SURPRISE_BILL', this.wallet < 12 ? 0.9 : 0.45, `-$${ev.cost} ${ev.label}`, this.elapsedSec);
      this.addFloater(`${ev.label} -$${ev.cost}`, '#ff3b5c');
      this.pushToast(`Campus Micro-Bill: ${ev.label} (-$${ev.cost.toFixed(2)}). Hustle at South Gate!`, 'warn');
      this.emitAudio('hit');
    }
  }

  injectCustomLlmEvent(eventObj) {
    if (!eventObj || this.status !== 'playing') return;
    const cost = Math.max(-10, Math.min(10, Number(eventObj.walletDelta) || 0));
    const energyD = Math.max(-18, Math.min(20, Number(eventObj.energyDelta) || 0));
    const sanityD = Math.max(-16, Math.min(20, Number(eventObj.sanityDelta) || 0));
    this.wallet = Number(Math.max(0, this.wallet + cost).toFixed(2));
    this.energy = Math.max(0, Math.min(100, this.energy + energyD));
    this.sanity = Math.max(0, Math.min(100, this.sanity + sanityD));
    this.pushToast(`Live LLM Event: ${eventObj.headline || 'Campus Twist'}`, 'info');
    this.addFloater(eventObj.headline?.slice(0, 28) || 'LLM TWIST', '#c084fc');
    this.addShockwave(this.player.x, this.player.z, '#c084fc', 8.5);
  }

  updateCampusClock() {
    const progress = 1 - Math.max(0, this.dayTimeLeft) / this.mode.dayDurationSec;
    const startHr = this.chapter === 1 ? 5.5 : 7.67; // Act I: 05:30 AM (五点半!), Act II: 07:40 AM!
    this.clockHour = startHr + progress * (23.85 - startHr);
    this.clockString = formatCampusClock(this.clockHour);

    if (this.eightAmActive) {
      this.timeOfDay = 'morning_rush';
    } else if (this.clockHour < 16.8) {
      this.timeOfDay = 'day';
    } else if (this.clockHour < 20.6) {
      this.timeOfDay = 'sunset';
    } else if (this.clockHour < 23.5) {
      this.timeOfDay = 'night';
    } else {
      // 23:30 PM SHARP — LIGHTS OUT + NO BATHROOM + DORM AUNTY FLASHLIGHT CHECK!
      this.timeOfDay = 'blackout';
      this.dormBlackout = true;
      if (!this.blackoutAnnouncedToday) {
        this.blackoutAnnouncedToday = true;
        this.pushToast('🔦 23:30 LIGHTS OUT (十一点半熄灯 · 禁上厕所)! Dorm Aunty flashlight scanning—do NOT get caught awake!', 'warn');
        this.emitAudio('powercut');
        if (this.mode.enableDilemmas && !this.usedDilemmaIds.has('dorm_check_2330')) {
          this.triggerDilemmaCard('dorm_check_2330');
        }
      }
    }
  }

  step(rawDt) {
    if (this.status !== 'playing' || this.activeDilemma || this.chapterTransition) return;
    // Supports native 60fps, 120fps, 144fps, 240fps seamlessly!
    const dt = Math.min(0.05, Math.max(0.0005, rawDt));

    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - dt);
      return;
    }

    this.elapsedSec += dt;
    const auntySpeed = this.auntyAlertTime > 0 ? 2.1 : 1.1;
    this.auntyAngle = (this.auntyAngle + dt * auntySpeed) % (Math.PI * 2);
    if (this.auntyAlertTime > 0) this.auntyAlertTime = Math.max(0, this.auntyAlertTime - dt);
    if (this.auntyCooldown > 0) this.auntyCooldown = Math.max(0, this.auntyCooldown - dt);

    if (this.deathStareTimer > 0) {
      this.deathStareTimer = Math.max(0, this.deathStareTimer - dt);
      this.deathStareAngle = Math.sin(this.elapsedSec * 1.45) * 0.85;
      if (this.deathStareTimer <= 0) this.deathStareActive = false;
    }

    // Physical 23:30 Dorm Aunty Flashlight Check: moving inside Dorm courtyard beam = CAUGHT AWAKE (-150 Score)!
    if (this.dormBlackout && this.auntyCooldown <= 0 && this.currentZoneId === 'dorm') {
      const moving = Math.hypot(this.player.vx, this.player.vz) > 2.0;
      const dorm = getLandmarkById('dorm');
      const angToPlayer = Math.atan2(this.player.z - dorm.pad.z, this.player.x - dorm.pad.x);
      let diff = angToPlayer - this.auntyAngle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      if (moving && Math.abs(diff) < 0.38 && this.player.shieldTime <= 0 && this.player.dashTime <= 0) {
        this.auntyCooldown = 3.5;
        this.score = Math.max(0, this.score - 150);
        this.sanity = Math.max(0, this.sanity - 12);
        this.screenShake = 8;
        this.triggerFlash('#ff3b5c', 0.24);
        this.addFloater('🔦 CAUGHT AWAKE! -150 PTS!', '#ff3b5c');
        this.pushToast('🔦 Dorm Aunty flashlight caught you awake after 23:30 (-150 Score)! Stand still to fake sleep or leave Dorm!', 'warn');
        this.emitAudio('hit');
      }
    }

    // Cooldowns & VFX decay
    if (this.player.shieldTime > 0) this.player.shieldTime = Math.max(0, this.player.shieldTime - dt);
    if (this.player.shieldCooldown > 0) this.player.shieldCooldown = Math.max(0, this.player.shieldCooldown - dt);
    if (this.player.dashTime > 0) this.player.dashTime = Math.max(0, this.player.dashTime - dt);
    if (this.player.dashCooldown > 0) this.player.dashCooldown = Math.max(0, this.player.dashCooldown - dt);
    if (this.player.slowTime > 0) this.player.slowTime = Math.max(0, this.player.slowTime - dt);
    if (this.player.speedBoostTime > 0) this.player.speedBoostTime = Math.max(0, this.player.speedBoostTime - dt);
    if (this.player.actionCooldown > 0) this.player.actionCooldown = Math.max(0, this.player.actionCooldown - dt);
    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 30);
    if (this.screenFlash.alpha > 0) this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - dt * 0.9);

    // 1. Smooth 120fps 3D Player Movement + Shared Bike + Jump Gravity
    let ix = 0;
    let iz = 0;
    if (this.player.dashTime > 0) {
      ix = this.player.dashDirX;
      iz = this.player.dashDirZ;
      if (this.player.afterimages.length < 7) {
        this.player.afterimages.push({ x: this.player.x, y: this.player.y, z: this.player.z, yaw: this.player.yaw, life: 0.24, maxLife: 0.24 });
      }
    } else {
      if (this.activeKeys.has('KeyW') || this.activeKeys.has('ArrowUp')) iz -= 1;
      if (this.activeKeys.has('KeyS') || this.activeKeys.has('ArrowDown')) iz += 1;
      if (this.activeKeys.has('KeyA') || this.activeKeys.has('ArrowLeft')) ix -= 1;
      if (this.activeKeys.has('KeyD') || this.activeKeys.has('ArrowRight')) ix += 1;

      if (ix !== 0 || iz !== 0) {
        this.player.moveTarget = null;
        const len = Math.hypot(ix, iz);
        ix /= len;
        iz /= len;
      } else if (this.player.moveTarget) {
        const dx = this.player.moveTarget.x - this.player.x;
        const dz = this.player.moveTarget.z - this.player.z;
        const dist = Math.hypot(dx, dz);
        if (dist > 0.9) {
          ix = dx / dist;
          iz = dz / dist;
        } else {
          this.player.moveTarget = null;
        }
      }
    }

    this.inBikeLane = isInBikeLane(this.player.x, this.player.z);
    const bikeFactor = this.player.onBike ? 1.52 : 1.0;
    const laneBoost = this.inBikeLane ? 1.38 : 1.0;
    const baoziBoost = this.player.speedBoostTime > 0 ? 1.24 : 1.0;
    const fatigueFactor = this.energy < 20 ? 0.68 : 1.0;
    const slowFactor = this.player.slowTime > 0 ? 0.55 : 1.0;
    const dashBoost = this.player.dashTime > 0 ? 2.15 : 1.0;

    const targetSpeed = 12.2 * bikeFactor * laneBoost * baoziBoost * fatigueFactor * slowFactor * dashBoost;
    // Frame-rate independent exponential smoothing (silky at 120fps & 60fps!)
    const accelLerp = 1 - Math.exp(-15 * dt);
    this.player.vx += (ix * targetSpeed - this.player.vx) * accelLerp;
    this.player.vz += (iz * targetSpeed - this.player.vz) * accelLerp;

    const horizSpeed = Math.hypot(this.player.vx, this.player.vz);
    if (horizSpeed > 0.6) {
      const targetYaw = Math.atan2(this.player.vx, this.player.vz);
      let diff = targetYaw - this.player.yaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.player.yaw += diff * (1 - Math.exp(-14 * dt));
      // Dynamic bike lean tilt on turns!
      const targetTilt = this.player.onBike ? Math.max(-0.34, Math.min(0.34, -diff * 0.48)) : 0;
      this.player.tilt += (targetTilt - this.player.tilt) * (1 - Math.exp(-12 * dt));
      this.player.stepPhase += dt * (this.player.onBike ? 8 : 11);
      this.player.wheelSpin += dt * horizSpeed * 1.4;
    } else {
      this.player.tilt += (0 - this.player.tilt) * (1 - Math.exp(-10 * dt));
    }

    // Vertical jump gravity
    if (this.player.y > 0 || this.player.vy > 0) {
      this.player.vy -= 30.0 * dt;
      this.player.y += this.player.vy * dt;
      if (this.player.y <= 0) {
        this.player.y = 0;
        this.player.vy = 0;
      }
    }

    const nextPos = resolveWorldCollision(
      this.player.x + this.player.vx * dt,
      this.player.z + this.player.vz * dt,
      this.player.radius
    );
    this.player.x = nextPos.x;
    this.player.z = nextPos.z;

    for (let i = this.player.afterimages.length - 1; i >= 0; i--) {
      this.player.afterimages[i].life -= dt;
      if (this.player.afterimages[i].life <= 0) this.player.afterimages.splice(i, 1);
    }

    const zone = getZoneAt(this.player.x, this.player.z);
    this.currentZoneId = zone ? zone.id : null;

    // 2. Morning Roll-Call Sprint Check!
    if (this.eightAmActive) {
      this.eightAmTimer -= dt;
      if (this.currentZoneId === 'exam') {
        this.completeEightAmCheckIn();
      } else if (this.eightAmTimer <= 0) {
        this.eightAmActive = false;
        this.eightAmStreak = 0;
        this.ai.profile.eightAmMissed += 1;
        this.sanity = Math.max(0, this.sanity - 12);
        this.screenShake = 8;
        this.triggerFlash('#ff3b5c', 0.22);
        this.addFloater('LATE FOR 8AM! -12S', '#ff3b5c');
        this.pushToast('Late for Morning Roll-Call (早读/早八迟到)! Head teacher glared at you (-12 Sanity).', 'warn');
        this.emitAudio('hit');
      }
    }

    // 3. Passive Campus Zone Simulation
    const energyEfficiency = this.energy < 20 ? 0.45 : this.energy < 40 ? 0.78 : 1.0;
    if (this.currentZoneId === 'library') {
      const baseRate = this.mode.id === 'chaos' ? 14.8 : 11.4;
      this.assignmentProgress = Math.min(100, this.assignmentProgress + baseRate * this.flowMultiplier * energyEfficiency * dt);
      this.flowMultiplier = Math.min(3.0, this.flowMultiplier + 0.095 * dt);
      this.peakFlow = Math.max(this.peakFlow, this.flowMultiplier);
      this.energy = Math.max(0, this.energy - 3.4 * dt);
      this.sanity = Math.max(0, this.sanity - 0.9 * dt);
      this.score += Math.round(14 * this.flowMultiplier * dt);
    } else if (this.currentZoneId === 'dorm') {
      if (!this.dormBlackout) {
        this.assignmentProgress = Math.min(100, this.assignmentProgress + 3.4 * energyEfficiency * dt);
      }
      this.energy = Math.max(0, this.energy - 1.0 * dt);
      this.sanity = Math.min(100, this.sanity + (this.dormBlackout ? 0.8 : 2.3) * dt);
      this.flowMultiplier = Math.max(1.0, this.flowMultiplier - 0.11 * dt);
    } else if (this.currentZoneId === 'track') {
      this.sanity = Math.min(100, this.sanity + 2.6 * dt);
      this.energy = Math.max(0, this.energy - 1.6 * dt);
      this.flowMultiplier = Math.max(1.0, this.flowMultiplier - 0.08 * dt);
    } else if (this.currentZoneId === 'exam' && this.assignmentProgress >= 100) {
      this.trySubmitAssignment();
    } else {
      this.energy = Math.max(0, this.energy - 1.7 * dt);
      this.flowMultiplier = Math.max(1.0, this.flowMultiplier - 0.13 * dt);
    }

    // 4. Day Clock Progression + Daily Morning Bell + Interactive Chinese Student Dilemma Card
    this.dayTimeLeft -= dt;
    this.updateCampusClock();

    if (this.dayTimeLeft <= 0) {
      this.day += 1;
      if (this.day > this.mode.totalDays) {
        this.status = 'lost';
        this.lossReason = `Finals week ended with ${this.assignmentsDone}/${this.mode.targetAssignments} exam papers & reports submitted.`;
        this.emitAudio('lose');
        return;
      }
      this.dayTimeLeft = this.mode.dayDurationSec;
      this.dormBlackout = false;
      this.blackoutAnnouncedToday = false;
      this.eightAmActive = true;
      this.eightAmDoneToday = false;
      this.eightAmTimer = 13.0;
      this.updateCampusClock();

      this.wallet = Number((this.wallet - 3).toFixed(2));
      const wakeLabel = this.chapter === 1 ? '05:30 AM (高三早读)' : '07:40 AM (大学早八)';
      this.pushToast(`⏰ DAY ${this.day} · ${wakeLabel}! Sprint to Teaching Hall! (-$3.00 daily)`, 'info');
      this.addFloater(`DAY ${this.day} · ${this.chapter === 1 ? '05:30' : '07:40'} BELL!`, '#ffb800');
      this.emitAudio('bell');

      this.triggerDilemmaCard();
      return;
    }

    // 5. Adaptive UCB1 AI Nemesis Tick
    this.ai.observeStep(this, dt);
    this.aiTimer -= dt;
    if (this.aiTimer <= 0) {
      const decision = this.ai.chooseNextAction(this);
      this.executeAiDecision(decision);
      this.aiTimer = Math.max(3.2, this.mode.aiIntervalSec - (this.day - 1) * 0.32);
    }

    // 6. Update 3D Homing WeChat 99+ Bombs (Perfect Parry + Dash Dodge!)
    for (let i = this.pings.length - 1; i >= 0; i--) {
      const p = this.pings[i];
      p.life -= dt;
      if (p.life <= 0) { this.pings.splice(i, 1); continue; }
      const dx = this.player.x - p.x;
      const dz = this.player.z - p.z;
      const dist = Math.hypot(dx, dz) || 1;
      p.x += (dx / dist) * p.speed * dt;
      p.z += (dz / dist) * p.speed * dt;
      p.y = 1.9 + Math.sin(this.elapsedSec * 7 + p.id * 20) * 0.45;

      const hitRadius = this.player.shieldTime > 0 ? this.player.radius + 3.4 : this.player.radius + p.radius;
      if (dist <= hitRadius) {
        if (this.player.dashTime > 0 && this.player.shieldTime <= 0) continue;
        this.pings.splice(i, 1);
        if (this.player.shieldTime > 0) {
          const isPerfect = (this.player.shieldMaxTime - this.player.shieldTime) <= 0.65;
          this.ai.profile.shieldBlocks += 1;
          if (isPerfect) this.ai.profile.perfectParries += 1;
          this.ai.recordOutcome('PING_SWARM', isPerfect ? 0.02 : 0.08, isPerfect ? 'PERFECT PARRY!' : 'Blocked by DND', this.elapsedSec);

          const progGain = isPerfect ? 8.0 : 4.5;
          const flowGain = isPerfect ? 0.42 : 0.25;
          this.flowMultiplier = Math.min(3.0, this.flowMultiplier + flowGain);
          this.peakFlow = Math.max(this.peakFlow, this.flowMultiplier);
          this.assignmentProgress = Math.min(100, this.assignmentProgress + progGain);
          this.score += isPerfect ? 135 : 80;
          this.addBurst(p.x, p.y, p.z, isPerfect ? '#10f5b2' : '#38e8ff', isPerfect ? 24 : 14);
          this.addShockwave(p.x, p.z, isPerfect ? '#10f5b2' : '#38e8ff', isPerfect ? 9.0 : 5.5);
          if (isPerfect) {
            this.hitStop = 0.048;
            this.triggerFlash('#38e8ff', 0.18);
            this.addFloater(`PERFECT PARRY! +${progGain}%`, '#10f5b2', p.x, p.z);
            this.emitAudio('parry');
          } else {
            this.addFloater(`PARRIED +${progGain}% FLOW`, '#38e8ff', p.x, p.z);
            this.emitAudio('shield');
          }
        } else {
          this.ai.profile.pingHits += 1;
          this.ai.recordOutcome('PING_SWARM', 0.92, 'Broke player Flow', this.elapsedSec);
          this.flowMultiplier = 1.0;
          this.sanity = Math.max(0, this.sanity - 11);
          this.energy = Math.max(0, this.energy - 5);
          this.screenShake = 9;
          this.triggerFlash('#ff3b5c', 0.22);
          this.addBurst(p.x, p.y, p.z, '#ff3b5c', 16);
          this.addFloater('DOOMSCROLL -11S', '#ff3b5c');
          this.emitAudio('hit');
        }
      }
    }

    // 7. Update 3D Spinning Milk Tea & Takeout Baits
    for (let i = this.baits.length - 1; i >= 0; i--) {
      const b = this.baits[i];
      b.life -= dt;
      if (b.life <= 0) {
        this.baits.splice(i, 1);
        this.ai.profile.baitsDodged += 1;
        this.ai.recordOutcome('FLASH_BAIT', 0.08, 'Resisted Boba trap', this.elapsedSec);
        this.score += 65;
        this.addFloater('RESISTED MILK TEA +65', '#10f5b2');
        continue;
      }
      if (this.player.dashTime <= 0 && this.player.y < 1.2 && Math.hypot(this.player.x - b.x, this.player.z - b.z) <= this.player.radius + b.radius) {
        this.baits.splice(i, 1);
        this.wallet = Number((this.wallet - b.cost).toFixed(2));
        this.energy = Math.min(100, this.energy + 12);
        this.sanity = Math.max(0, this.sanity - 8);
        this.ai.profile.baitsTaken += 1;
        this.ai.recordOutcome('FLASH_BAIT', 0.95, `Bought $${b.cost.toFixed(2)} boba`, this.elapsedSec);
        this.screenShake = 7;
        this.triggerFlash('#ffb800', 0.16);
        this.addBurst(b.x, 1.5, b.z, '#ffb800', 16);
        this.addFloater(`IMPULSE -$${b.cost.toFixed(2)}!`, '#ff3b5c', b.x, b.z);
        this.emitAudio('hit');
      }
    }

    // 8. Update 3D Expanding 2AM Dorm Noise Shockwaves (Can JUMP over with [J]!)
    for (let i = this.noiseWaves.length - 1; i >= 0; i--) {
      const w = this.noiseWaves[i];
      w.radius += w.speed * dt;
      const dist = Math.hypot(this.player.x - w.x, this.player.z - w.z);
      if (!w.hitPlayer && Math.abs(dist - w.radius) < 1.8) {
        w.hitPlayer = true;
        if (this.player.y > 0.75 || this.player.shieldTime > 0 || this.player.dashTime > 0 || this.currentZoneId === 'library') {
          this.ai.recordOutcome('ROOMMATE_NOISE', 0.08, this.player.y > 0.75 ? 'Jumped over noise!' : 'Canceled noise', this.elapsedSec);
          this.addFloater(this.player.y > 0.75 ? 'JUMPED NOISE WAVE! +45' : 'NOISE CANCELED!', '#38e8ff');
          if (this.player.y > 0.75) this.score += 45;
        } else {
          this.sanity = Math.max(0, this.sanity - 10);
          this.ai.recordOutcome('ROOMMATE_NOISE', 0.85, 'Drained Dorm sanity', this.elapsedSec);
          this.screenShake = 7;
          this.addFloater('2AM GAMING NOISE -10S', '#ff4d8d');
          this.emitAudio('hit');
        }
      }
      if (w.radius >= w.maxRadius) this.noiseWaves.splice(i, 1);
    }

    // 9. Update 3D Autonomous Steering Dean / Flyer NPCs
    for (let i = this.npcs.length - 1; i >= 0; i--) {
      const n = this.npcs[i];
      n.life -= dt;
      if (n.life <= 0) {
        this.npcs.splice(i, 1);
        this.ai.recordOutcome('HALLWAY_CHATTER', 0.16, 'Evaded Patrol NPC', this.elapsedSec);
        continue;
      }
      const dx = this.player.x - n.x;
      const dz = this.player.z - n.z;
      const dist = Math.hypot(dx, dz) || 1;
      const chase = this.currentZoneId === 'library' ? -0.45 : 1.0;
      const pos = resolveWorldCollision(
        n.x + (dx / dist) * n.speed * chase * dt,
        n.z + (dz / dist) * n.speed * chase * dt,
        n.radius
      );
      n.x = pos.x;
      n.z = pos.z;
      n.yaw = Math.atan2(dx, dz);

      if (dist <= this.player.radius + n.radius) {
        if (this.player.dashTime > 0 || this.player.y > 1.3) {
          this.npcs.splice(i, 1);
          this.ai.recordOutcome('HALLWAY_CHATTER', 0.06, 'Biked/jumped past NPC', this.elapsedSec);
          this.score += 55;
          this.addFloater('DODGED PATROL! +55', '#ffb800');
          continue;
        }
        this.npcs.splice(i, 1);
        if (this.player.shieldTime > 0) {
          this.ai.recordOutcome('HALLWAY_CHATTER', 0.08, 'AirPods ignored NPC', this.elapsedSec);
          this.addFloater('AIRPODS ON!', '#38e8ff');
        } else {
          this.player.slowTime = 2.4;
          this.dayTimeLeft = Math.max(1.5, this.dayTimeLeft - 2.4);
          this.ai.profile.npcSlows += 1;
          this.ai.recordOutcome('HALLWAY_CHATTER', 0.85, 'Delayed player 2.4s', this.elapsedSec);
          this.addFloater('INTERCEPTED -2.4s', '#fb923c');
          this.emitAudio('hit');
        }
      }
    }

    // 10. Decay Shockwaves, Floaters & Toasts
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.life -= dt;
      sw.radius = sw.maxRadius * (1 - sw.life / sw.maxLife);
      if (sw.life <= 0) this.shockwaves.splice(i, 1);
    }
    for (let i = this.floaters.length - 1; i >= 0; i--) {
      this.floaters[i].y += 2.2 * dt;
      this.floaters[i].life -= dt;
      if (this.floaters[i].life <= 0) this.floaters.splice(i, 1);
    }
    for (let i = this.toasts.length - 1; i >= 0; i--) {
      this.toasts[i].life -= dt;
      if (this.toasts[i].life <= 0) this.toasts.splice(i, 1);
    }

    // 11. Real-Life Failure Conditions
    if (this.wallet < 0) {
      this.status = 'lost';
      this.lossReason = 'BROKE! Your ¥300 ($42) monthly budget hit zero. Eat $3.50 1st Canteen trays & hustle at South Gate!';
      this.emitAudio('lose');
    } else if (this.energy <= 0) {
      this.status = 'lost';
      this.lossReason = 'EXHAUSTED! Endless all-nighters without Dorm 402 bunk naps crashed your run.';
      this.emitAudio('lose');
    } else if (this.sanity <= 0) {
      this.status = 'lost';
      this.lossReason = 'BURNOUT! Missed roll-calls, pop quizzes & WeChat 99+ bombs drained your sanity. Jog the Red Track or Perfect Parry!';
      this.emitAudio('lose');
    }
  }
}
