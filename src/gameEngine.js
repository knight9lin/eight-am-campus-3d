// GAOKAO 05:30 (高三最后三关) — Structured 3-Day Stage × 5-Period Chinese Senior High 3D Game Engine
// Clear, unhurried, deeply structured daily schedule (zero chaotic random clutter!):
//   Stage 1: 30 Days to Gaokao (距高考 30 天)
//   Stage 2:  7 Days to Gaokao (距高考 7 天)
//   Stage 3:  1 Day  to Gaokao (高考决战日!)
// Each Stage flows cleanly through 5 iconic Chinese High-School Periods with dedicated 3D camera views:
//   1. morning_sprint   (05:30 AM · 3D Campus): Sprint Dorm 402 -> Teaching Hall, grab Golden Orbs & Parry!
//   2. classroom_study  (08:00 AM · 3D Classroom Desk View): Hold [SPACE]/[E] to study books, release to breathe, freeze when 3D Head Teacher turns around!
//   3. calisthenics     (10:00 AM · 3D Red Track Formation): 8-beat Broadcast Calisthenics rhythm with 12 uniformed 3D classmates!
//   4. exam_critique    (14:30 PM · 3D Classroom Podium View): Real 750-pt recorded Mock Exam Transcript + Head Teacher live podium scolding!
//   5. dorm_curfew      (23:30 PM · 3D Night Dorm): Lights-out, No Bathroom Allowed, Dorm Aunty flashlight 3-choice stealth -> Next Day / Gaokao Graduation!

import { getZoneAt, getLandmarkById, isInBikeLane, resolveWorldCollision } from './worldData.js';
import { AdaptiveAIDirector } from './aiDirector.js';

export const STAGE_META = [
  { day: 1, countdownLabel: '距高考 100 天 · 100 DAYS LEFT', examName: '百日一模 · 100-Day Mock', targetLine: 535 },
  { day: 2, countdownLabel: '距高考 30 天 · 30 DAYS LEFT',   examName: '冲刺二模 · 30-Day Mock',  targetLine: 585 },
  { day: 3, countdownLabel: '高考决战日 · FINAL GAOKAO',      examName: '全国高考 · Final Gaokao', targetLine: 625 },
];

// 《中国式家长》Style Daily Schedule Planner (Picked at the start of every Day Stage!)
export const DAILY_PLANS = [
  {
    id: 'wusan_overdrive',
    cnTag: '死磕五三 · 极限压榨',
    title: 'All-Out WuSan Workbook Overdrive',
    desc: 'Parents beam with pride (+14 Face) & exam baseline jumps +28 pts — but Energy drains fast and Analog Stress starts high.',
    effects: { readiness: 14, face: 14, sanity: -10, energy: -10, examBias: 26 },
  },
  {
    id: 'balanced_grind',
    cnTag: '稳扎稳打 · 错题复盘',
    title: 'Balanced Mistake-Notebook Grind',
    desc: 'Steady +8% Readiness, +6 Face, protects your Sanity & Energy through all 5 periods.',
    effects: { readiness: 8, face: 6, sanity: 4, energy: 4, examBias: 10 },
  },
  {
    id: 'secret_breather',
    cnTag: '偷偷喘气 · 保命心态',
    title: 'Steal Quiet Breathers Between Bells',
    desc: 'Heals +18 Sanity & +14 Energy to push back the VHS Mental Collapse — but lowers Parents’ Face (-10 Face).',
    effects: { readiness: 2, face: -10, sanity: 18, energy: 14, examBias: -8 },
  },
];

export const PERIODS = [
  { id: 'morning_sprint',  idx: 0, clock: '05:30', cn: '早读冲刺', en: '05:30 Sprint',      view: 'campus' },
  { id: 'classroom_study', idx: 1, clock: '08:00', cn: '教室自习', en: 'Classroom Desk',    view: 'classroom_desk' },
  { id: 'calisthenics',    idx: 2, clock: '10:00', cn: '广播体操', en: 'Track Exercises',   view: 'track_calisthenics' },
  { id: 'exam_critique',   idx: 3, clock: '14:30', cn: '放榜训话', en: 'Exam & Critique',   view: 'classroom_podium' },
  { id: 'dorm_curfew',     idx: 4, clock: '23:30', cn: '熄灯查寝', en: '23:30 Lights-Out',  view: 'campus' },
];

export const CALISTHENICS_MOVES = [
  { key: 'KeyW', label: 'W / ↑', cn: '伸展运动 · Arms Up!',     pose: 'arms_up' },
  { key: 'KeyA', label: 'A / ←', cn: '扩胸运动 · Chest Open!',  pose: 'stretch_left' },
  { key: 'KeyD', label: 'D / →', cn: '体侧运动 · Side Bend!',   pose: 'stretch_right' },
  { key: 'KeyS', label: 'S / ↓', cn: '弯腰整理 · Deep Bend!',   pose: 'crouch' },
  { key: 'Space', label: 'SPACE', cn: '跳跃运动 · Jump High!',  pose: 'jump' },
];

export const MODES = {
  survival: {
    id: 'survival',
    name: '3-Stage Gaokao',
    subtitle: '三日关卡 · 模拟恐怖高三',
    totalDays: 3,
    sprintDuration: 38,
    studyDuration: 34,
    calisthenicsBeats: 10,
    aiInterval: 6.0,
    startEnergy: 88,
    startSanity: 88,
    startConduct: 100,
    drainMult: 1.0,
  },
  daily: {
    id: 'daily',
    name: 'Daily Seed',
    subtitle: '今日同卷挑战',
    totalDays: 3,
    sprintDuration: 36,
    studyDuration: 32,
    calisthenicsBeats: 10,
    aiInterval: 5.6,
    startEnergy: 85,
    startSanity: 85,
    startConduct: 100,
    drainMult: 1.05,
  },
  chaos: {
    id: 'chaos',
    name: '1-Day Nightmare',
    subtitle: '单日极致反差体验',
    totalDays: 1,
    sprintDuration: 30,
    studyDuration: 26,
    calisthenicsBeats: 8,
    aiInterval: 4.8,
    startEnergy: 84,
    startSanity: 84,
    startConduct: 100,
    drainMult: 1.12,
  },
};

const DORM_BLACKOUT_CHECK = {
  id: 'dorm_check_2330',
  cnBadge: '【高三宿舍守则】NV-CAM 402 · 23:30 断电夜视',
  title: '23:30 Lights-Out! Dorm Aunty’s Flashlight Sweeps Room 402!',
  prompt: '【宿舍怪谈守则】1. 23:30 断电后严禁下床、严禁上厕所。2. 听到走廊铁钥匙响，立刻闭眼装睡。3. 如果手电光照到你的眼皮，千万不要睁眼——醒着算违纪扣分并通知家长！',
  options: [
    { key: '1', label: '死死闭眼钻进被窝假装打呼噜 (Fake Snore)', sub: '遵守守则过关 (+130 pts, +20 Energy)' },
    { key: '2', label: '被窝打手电继续背单词 (Quilt Flashlight Grind)', sub: '+16% Readiness, +8 家长面子, 违纪风险 (-10 Conduct!)' },
    { key: '3', label: '憋不住了，屏住呼吸摸黑偷溜去厕所！(Risk Bathroom)', sub: '58% 潜行成功 (+24 Sanity, +150 pts) · 42% 被光柱锁死 (-150 pts, -15 Conduct!)' },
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

    // 3 Clear Daily Stages (Day 1: -30d, Day 2: -7d, Day 3: Gaokao!)
    this.day = 1;
    this.chapter = 1;
    this.periodIndex = 0; // 0..4 in PERIODS
    this.period = PERIODS[0];
    this.periodTimer = this.mode.sprintDuration;
    this.periodMaxTimer = this.mode.sprintDuration;
    this.dayTimeLeft = this.mode.sprintDuration;

    // Core Survival & 《中国式家长》Stats + Analog Horror Erosion Intensity (0..1)
    this.conduct = this.mode.startConduct;
    this.wallet = this.conduct;
    this.face = 62; // 家长面子 (Parents' Face 0..100 — 《中国式家长》core meter!)
    this.energy = this.mode.startEnergy;
    this.sanity = this.mode.startSanity;
    this.readiness = 16;
    this.assignmentProgress = 16;
    this.assignmentsDone = 0;
    this.score = 0;
    this.flowMultiplier = 1.0;
    this.examBias = 0;
    this.horrorLevel = 0; // 0 = bright Makoto Shinkai anime, 1 = full VHS/CCTV Analog Horror!
    this.activePlanPrompt = null; // 《中国式家长》Daily Schedule Planner modal!

    // Recorded Mock Exam Transcript History (Day 1 -> Day 2 -> Day 3!)
    this.examRecords = []; // [{ day, examName, total, chinese, math, english, science, rank, delta, critiqueCn, critiqueEn }]
    this.activeExamReport = null; // Shown during Period 4 (exam_critique) while 3D Head Teacher scolds from podium!

    // Period 2: 3D Seated Classroom Desk Study & Head Teacher Turn-Around Glare!
    this.classroom = {
      isStudying: false,      // Hold [SPACE] or [E] or click button to study books at desk
      deskFocusGain: 0,       // Mastery earned this class (0..100)
      drowsiness: 0,          // Builds if studying nonstop without short breathers!
      teacherState: 'writing', // 'writing' (facing chalkboard) | 'warning' (1.1s chalk stops!) | 'staring' (turns around & scans!)
      teacherTimer: 3.4,
      teacherAlertText: '老师正在板书 — 按住 [SPACE] 认真看书，或松开喘口气！',
      caughtCount: 0,
      perfectFakes: 0,
    };

    // Period 3: 3D Red Track Ninth Broadcast Calisthenics Rhythm State!
    this.calisthenics = {
      beatIndex: 0,
      totalBeats: this.mode.calisthenicsBeats,
      currentMove: CALISTHENICS_MOVES[0],
      beatTimer: 2.3,
      beatDuration: 2.3,
      hits: 0,
      misses: 0,
      streak: 0,
      activePose: 'idle',
      poseTimer: 0,
      peHijacked: false,
      feedbackText: '第九套广播体操开始！跟着提示按方向键/空格！',
    };

    // Dynamic Clock & Lighting
    this.clockHour = 5.5;
    this.clockString = '05:30';
    this.timeOfDay = 'morning_rush';

    // Outdoor Sprint & Curfew Flags
    this.eightAmActive = true;
    this.eightAmTimeLeft = this.mode.sprintDuration;
    this.eightAmStreak = 0;
    this.lunchRushActive = false;
    this.momSoupActive = false;
    this.momSoupTimer = 0;
    this.dormBlackout = false;
    this.auntyAngle = 0;
    this.auntyAlertTime = 0;
    this.deathStareActive = false;
    this.deathStareTimer = 0;
    this.deathStareAngle = 0;
    this.stareActTimer = 0;

    // Interactive Dilemma Card (23:30 Lights-Out / Optional LLM Card)
    this.activeDilemma = null;

    // 3D Student Avatar State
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
      onBike: false,
      walkSpeed: 14.5,
      bikeSpeed: 22.0,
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

    this.sparks = [];
    this.pings = [];
    this.baits = [];
    this.npcs = [];
    this.noiseWaves = [];
    this.shockwaves = [];
    this.floaters = [];
    this.toasts = [];
    this.pendingBursts = [];
    this.audioEvents = [];

    this.screenShake = 0;
    this.hitStop = 0;
    this.screenFlash = { color: null, alpha: 0 };

    this.nextEntityId = 1;
    this.aiTimer = 5.5;

    this.setupMorningSprint();
  }

  getStageMeta() {
    const idx = Math.min(STAGE_META.length - 1, Math.max(0, this.day - 1));
    return this.mode.totalDays === 1 ? STAGE_META[2] : STAGE_META[idx];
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

  addReadiness(amount, floaterText = null) {
    this.readiness = Math.max(0, Math.min(100, this.readiness + amount));
    this.assignmentProgress = this.readiness;
    if (floaterText) {
      this.addFloater(this.player.x, 4.1, this.player.z, floaterText, '#10f5b2');
    }
  }

  // ============================================================================
  // 5-PERIOD DAILY STAGE TRANSITIONS (CLEAR, ORDERLY, ZERO CHAOS!)
  // ============================================================================

  setupMorningSprint() {
    this.periodIndex = 0;
    this.period = PERIODS[0];
    this.periodTimer = this.mode.sprintDuration;
    this.periodMaxTimer = this.mode.sprintDuration;
    this.clockHour = 5.5;
    this.clockString = '05:30';
    this.timeOfDay = 'morning_rush';
    this.eightAmActive = true;
    this.eightAmTimeLeft = this.mode.sprintDuration;
    this.dormBlackout = false;
    this.deathStareActive = false;
    this.activeExamReport = null;
    this.activeDilemma = null;

    const dorm = getLandmarkById('dorm');
    this.player.x = dorm.pad.x;
    this.player.y = 0;
    this.player.z = dorm.pad.z;
    this.player.vx = 0;
    this.player.vz = 0;
    this.player.yaw = 0.75;
    this.currentZoneId = 'dorm';

    this.pings = [];
    this.baits = [];
    this.npcs = [];
    this.noiseWaves = [];
    this.sparks = [
      { id: this.nextEntityId++, x: -16, y: 1.5, z: -21, label: '早读重点 (Morning Key)', life: 40 },
      { id: this.nextEntityId++, x: -4, y: 1.5, z: -15, label: '英语高频词 (Vocab)', life: 40 },
      { id: this.nextEntityId++, x: 12, y: 1.5, z: -21, label: '数学公式 (Formula)', life: 40 },
    ];
    this.momSoupActive = this.day >= 2;
    this.momSoupTimer = 28;
    this.aiTimer = 4.5;

    const meta = this.getStageMeta();
    this.pushToast(`🔔 DAY ${this.day}/${this.mode.totalDays} (${meta.countdownLabel}) · ① 05:30 早读！冲进教学楼上课！`, 'warn');
    this.audioEvents.push('bell');
    // Show 《中国式家长》Daily Schedule Planner at start of Day 2+ (and optionally callable on Day 1!)
    if (this.day >= 2) {
      this.activePlanPrompt = {
        day: this.day,
        countdownLabel: meta.countdownLabel,
        plans: DAILY_PLANS,
      };
    }
  }

  chooseDailyPlan(planIdx) {
    if (!this.activePlanPrompt) return false;
    const plan = this.activePlanPrompt.plans[planIdx] || DAILY_PLANS[1];
    this.activePlanPrompt = null;
    this.addReadiness(plan.effects.readiness);
    this.face = Math.max(0, Math.min(100, this.face + plan.effects.face));
    this.sanity = Math.max(8, Math.min(100, this.sanity + plan.effects.sanity));
    this.energy = Math.max(10, Math.min(100, this.energy + plan.effects.energy));
    this.examBias += plan.effects.examBias;
    this.pushToast(`📅 今日排程锁定：「${plan.cnTag}」— 家长面子 ${Math.round(this.face)}/100！`, 'info');
    this.audioEvents.push('dilemma');
    return true;
  }

  computeHorrorLevel() {
    let h = 0;
    // Low Sanity steadily erodes the sunny Shinkai anime filter into cold Analog VHS Horror!
    if (this.sanity < 70) h += ((70 - this.sanity) / 70) * 0.55;
    if (this.period.id === 'classroom_study') {
      if (this.classroom.teacherState === 'warning') h = Math.max(h, 0.58);
      if (this.classroom.teacherState === 'staring') h = Math.max(h, 0.94);
    } else if (this.period.id === 'calisthenics') {
      // Extreme Contrast: Bright cheerful track slowly turns uncannily robotic from beat 5 onward!
      if (this.calisthenics.beatIndex >= 4) {
        h = Math.max(h, 0.28 + (this.calisthenics.beatIndex - 3) * 0.11);
      }
    } else if (this.period.id === 'exam_critique') {
      h = Math.max(h, this.activeExamReport?.teacherMood === 'furious' ? 0.88 : 0.65);
    } else if (this.period.id === 'dorm_curfew' || this.dormBlackout) {
      h = Math.max(h, 0.96);
    }
    return Math.max(0, Math.min(1, h));
  }

  enterClassroomStudy() {
    this.periodIndex = 1;
    this.period = PERIODS[1];
    this.periodTimer = this.mode.studyDuration;
    this.periodMaxTimer = this.mode.studyDuration;
    this.clockHour = 8.0;
    this.clockString = '08:00';
    this.timeOfDay = 'day';
    this.eightAmActive = false;
    this.pings = [];
    this.baits = [];
    this.npcs = [];
    this.noiseWaves = [];
    this.sparks = [];
    this.activeKeys.clear();

    this.classroom = {
      isStudying: false,
      deskFocusGain: 0,
      drowsiness: 0,
      teacherState: 'writing',
      teacherTimer: 3.0,
      teacherAlertText: '班主任正在黑板写题：按住 [SPACE] 或 [E] 低头看书，松开喘口气回精力！',
      caughtCount: 0,
      perfectFakes: 0,
    };
    this.pushToast('📚 ② 08:00 进入高三教室！按住 [SPACE] 低头看书攒分，班主任回头时千万别发呆！', 'info');
    this.audioEvents.push('bell');
  }

  enterCalisthenics() {
    this.periodIndex = 2;
    this.period = PERIODS[2];
    this.periodTimer = this.mode.calisthenicsBeats * 2.4;
    this.periodMaxTimer = this.periodTimer;
    this.clockHour = 10.0;
    this.clockString = '10:00';
    this.timeOfDay = 'day';
    this.activeKeys.clear();

    const track = getLandmarkById('track');
    this.player.x = track.pad.x;
    this.player.y = 0;
    this.player.z = track.pad.z;
    this.player.onBike = false;
    this.player.yaw = Math.PI; // Facing north toward the sports leader / camera!

    const firstMove = CALISTHENICS_MOVES[0];
    this.calisthenics = {
      beatIndex: 0,
      totalBeats: this.mode.calisthenicsBeats,
      currentMove: firstMove,
      beatTimer: 2.35,
      beatDuration: 2.35,
      hits: 0,
      misses: 0,
      streak: 0,
      activePose: 'idle',
      poseTimer: 0,
      peHijacked: false,
      feedbackText: `🎵 第九套广播体操！按下 [${firstMove.label}] ${firstMove.cn}`,
    };
    this.pushToast('🤸 ③ 10:00 课间操时间！和全班同学在操场一起按节拍做广播体操恢复体力心态！', 'win');
    this.audioEvents.push('bell');
  }

  enterExamCritique() {
    this.periodIndex = 3;
    this.period = PERIODS[3];
    this.periodTimer = 999;
    this.periodMaxTimer = 999;
    this.clockHour = 14.5;
    this.clockString = '14:30';
    this.timeOfDay = 'sunset';
    this.activeKeys.clear();

    const meta = this.getStageMeta();
    // Compute REAL recorded 750-point Chinese Gaokao Mock Exam Score from your Day's performance!
    const prevRecord = this.examRecords[this.examRecords.length - 1] || null;
    const baseScore = 445 + (this.day - 1) * 26 + this.examBias;
    const studyBonus = Math.round(this.classroom.deskFocusGain * 1.15);
    const readyBonus = Math.round(this.readiness * 0.95);
    const gritBonus = Math.round(this.calisthenics.hits * 4 + this.eightAmStreak * 10 - this.classroom.caughtCount * 16);
    const total = Math.max(380, Math.min(726, baseScore + studyBonus + readyBonus + gritBonus));

    // Authentic 150 / 150 / 150 / 300 subject breakdown totaling EXACTLY `total`!
    const ratio = total / 750;
    const chinese = Math.max(72, Math.min(142, Math.round(150 * (ratio * 0.96 + 0.03))));
    const math = Math.max(60, Math.min(148, Math.round(150 * (ratio * 1.03 - 0.02))));
    const english = Math.max(70, Math.min(146, Math.round(150 * (ratio * 1.01))));
    const science = Math.max(140, Math.min(295, total - chinese - math - english));
    const exactTotal = chinese + math + english + science;
    const rank = Math.max(1, Math.min(480, Math.round((735 - exactTotal) * 1.35)));
    const delta = prevRecord ? (exactTotal - prevRecord.total) : 0;

    let critiqueCn = '';
    let critiqueEn = '';
    let teacherMood = 'furious';
    if (exactTotal < meta.targetLine) {
      critiqueCn = `「全班安静！站起来听着——这次${meta.examName}你只考了 ${exactTotal} 分（年级第 ${rank} 名），连 ${meta.targetLine} 分目标线都没摸到！课堂上还走神被我抓了 ${this.classroom.caughtCount} 次，你们是我带过最差的一届！今晚自习把错题抄三遍！」`;
      critiqueEn = `"Silence! Stand up—you only scored ${exactTotal}/750 (Rank #${rank}), below our ${meta.targetLine} cutoff! Caught spacing out ${this.classroom.caughtCount}× in class. You are the worst class I have ever taught!"`;
      teacherMood = 'furious';
    } else if (exactTotal < meta.targetLine + 45) {
      critiqueCn = `「考了 ${exactTotal} 分（年级第 ${rank} 名）就笑得出来了？别飘！提高一分干掉千人，隔壁实验班平均分比你高一截，数学大题还粗心丢分——现在松一口气，高考当天掉三十名！」`;
      critiqueEn = `"Smiling over ${exactTotal}/750 (Rank #${rank})?! Don’t get cocky! One point beats a thousand rivals—Honor Class is still miles ahead. Relax for one second and drop 30 ranks on Gaokao day!"`;
      teacherMood = 'stern';
    } else {
      critiqueCn = `「这次考了 ${exactTotal} 分（年级第 ${rank} 名），勉强能看。但别以为稳了！全国几千万考生都在拼命，你这次理综和英语还有压榨空间，晚上回去继续死磕！」`;
      critiqueEn = `"${exactTotal}/750 (Rank #${rank}) is barely acceptable—do NOT think you are safe! Millions of students are grinding harder than you right now. Keep pushing tonight!"`;
      teacherMood = 'strict';
    }

    const record = {
      day: this.day,
      examName: meta.examName,
      targetLine: meta.targetLine,
      total: exactTotal,
      chinese,
      math,
      english,
      science,
      rank,
      delta,
      teacherMood,
      critiqueCn,
      critiqueEn,
    };
    this.examRecords.push(record);
    this.activeExamReport = record;
    this.face = Math.max(0, Math.min(100, this.face + (exactTotal >= meta.targetLine ? 14 : -14)));
    this.score += Math.round(exactTotal * 0.8);
    this.sanity = Math.max(8, this.sanity - (teacherMood === 'furious' ? 12 : 6));
    this.horrorLevel = this.computeHorrorLevel();
    this.pushToast(`📋 ④ 14:30 ${meta.examName}放榜：${exactTotal}/750（第 ${rank} 名）— 班主任正在讲台公开训话！`, 'warn');
    this.audioEvents.push('horror_stare');
  }

  respondToCritique(optionIdx) {
    if (!this.activeExamReport) return false;
    this.activeExamReport = null;
    this.ai.profile.dilemmasChosen += 1;
    if (optionIdx === 0) {
      // Quietly accept scolding & grind wrong-problem notebook
      this.addReadiness(10);
      this.conduct = Math.min(100, this.conduct + 8);
      this.sanity = Math.max(6, this.sanity - 8);
      this.score += 110;
      this.pushToast('📝 低头默默整理错题本 (+10% 高考冲刺, +8 操行分, -8 心态)', 'info');
    } else {
      // Clench fists & vow to surpass next exam!
      this.sanity = Math.min(100, this.sanity + 14);
      this.energy = Math.max(8, this.energy - 8);
      this.addReadiness(6);
      this.score += 140;
      this.pushToast('🔥 咬牙咽下委屈，暗下决心下次打翻身仗！(+14 心态, +140 分)', 'win');
    }
    this.audioEvents.push('good');
    this.enterDormCurfew();
    return true;
  }

  enterDormCurfew() {
    this.periodIndex = 4;
    this.period = PERIODS[4];
    this.periodTimer = 16;
    this.periodMaxTimer = 16;
    this.clockHour = 23.5;
    this.clockString = '23:30';
    this.timeOfDay = 'blackout';
    this.dormBlackout = true;
    this.activeKeys.clear();

    const dorm = getLandmarkById('dorm');
    this.player.x = dorm.pad.x;
    this.player.y = 0;
    this.player.z = dorm.pad.z;
    this.player.onBike = false;
    this.currentZoneId = 'dorm';

    this.triggerFlash('#0c1430', 0.45);
    this.audioEvents.push('powercut');
    this.activeDilemma = DORM_BLACKOUT_CHECK;
    this.audioEvents.push('dilemma');
    this.pushToast('🔦 ⑤ 23:30 宿舍强制熄灯！严禁上厕所，宿管手电筒开始扫射！', 'warn');
  }

  finishDayStage() {
    this.dormBlackout = false;
    if (this.day >= this.mode.totalDays) {
      this.winGaokao();
      return;
    }
    this.day += 1;
    this.energy = Math.min(100, this.energy + 22);
    this.sanity = Math.min(100, this.sanity + 12);
    this.setupMorningSprint();
  }

  winGaokao() {
    this.status = 'won';
    this.assignmentsDone = this.examRecords.length;
    const latest = this.examRecords[this.examRecords.length - 1];
    const examBonus = latest ? latest.total : 580;
    this.score += examBonus + Math.round(this.conduct * 8 + this.sanity * 5 + this.eightAmStreak * 120);
    this.triggerFlash('#fbbf24', 0.35);
    this.pushToast('🔔 高考终考铃响！考试结束，请考生立即停笔！', 'win');
    this.audioEvents.push('submit');
  }

  // ============================================================================
  // PLAYER INPUT ACTIONS ACROSS ALL 5 PERIODS
  // ============================================================================

  handleCalisthenicsInput(code) {
    if (this.period.id !== 'calisthenics' || this.status !== 'playing') return false;
    const expected = this.calisthenics.currentMove;
    const matches = code === expected.key
      || (expected.key === 'KeyW' && code === 'ArrowUp')
      || (expected.key === 'KeyS' && code === 'ArrowDown')
      || (expected.key === 'KeyA' && code === 'ArrowLeft')
      || (expected.key === 'KeyD' && code === 'ArrowRight');

    if (matches) {
      this.calisthenics.hits += 1;
      this.calisthenics.streak += 1;
      this.calisthenics.activePose = expected.pose;
      this.calisthenics.poseTimer = 0.65;
      this.energy = Math.min(100, this.energy + 4.5);
      this.sanity = Math.min(100, this.sanity + 5.5);
      this.score += 75 + this.calisthenics.streak * 15;
      this.addReadiness(2.5);
      this.addBurst(this.player.x, 2.2, this.player.z, '#10f5b2', 12);
      this.addFloater(this.player.x, 4.2, this.player.z, `🎵 动作标准! ×${this.calisthenics.streak}`, '#10f5b2');
      this.audioEvents.push('checkin');
      this.advanceCalisthenicsBeat();
      return true;
    }
    return false;
  }

  advanceCalisthenicsBeat() {
    this.calisthenics.beatIndex += 1;
    if (this.calisthenics.beatIndex >= this.calisthenics.totalBeats) {
      this.pushToast(`🤸 广播体操完成 (${this.calisthenics.hits}/${this.calisthenics.totalBeats})！准备进入下午模考放榜！`, 'win');
      this.enterExamCritique();
      return;
    }
    // Fun surprise on Day 2+: halfway through calisthenics, Math Teacher tries to hijack PE!
    if (this.day >= 2 && this.calisthenics.beatIndex === 4 && !this.calisthenics.peHijacked) {
      this.calisthenics.peHijacked = true;
      this.pushToast('😈 广播突发通知：体育老师又“生病”了，做完操立刻回班考数学！', 'warn');
    }
    const nextMove = CALISTHENICS_MOVES[(this.calisthenics.beatIndex + Math.floor(this.rng() * 3)) % CALISTHENICS_MOVES.length];
    this.calisthenics.currentMove = nextMove;
    this.calisthenics.beatDuration = Math.max(1.7, 2.35 - this.day * 0.14);
    this.calisthenics.beatTimer = this.calisthenics.beatDuration;
    this.calisthenics.feedbackText = `🎵 第 ${this.calisthenics.beatIndex + 1}/${this.calisthenics.totalBeats} 拍：按下 [${nextMove.label}] ${nextMove.cn}`;
  }

  setClassroomStudying(val) {
    this.classroom.isStudying = Boolean(val);
  }

  toggleBike() {
    if (this.status !== 'playing' || this.activeDilemma || this.period.id !== 'morning_sprint') return false;
    this.player.onBike = !this.player.onBike;
    this.audioEvents.push('bike');
    this.addFloater(this.player.x, 3.6, this.player.z, this.player.onBike ? '🚲 CAMPUS BIKE ON!' : '🏃 ON FOOT!', '#ffb800');
    return this.player.onBike;
  }

  activateJump() {
    if (this.status !== 'playing' || this.activeDilemma) return false;
    if (this.period.id === 'calisthenics') return this.handleCalisthenicsInput('Space');
    if (this.period.id !== 'morning_sprint' || this.player.y > 0.08) return false;
    this.player.vy = 11.4;
    this.audioEvents.push('jump');
    return true;
  }

  activateDash() {
    if (this.status !== 'playing' || this.activeDilemma || this.period.id !== 'morning_sprint') return false;
    if (this.player.dashCooldown > 0 || this.energy < 6) return false;
    this.energy = Math.max(0, this.energy - 6);
    this.player.dashTime = 0.24;
    this.player.dashCooldown = 1.65;
    let dx = 0; let dz = 0;
    if (this.activeKeys.has('KeyW') || this.activeKeys.has('ArrowUp')) dz -= 1;
    if (this.activeKeys.has('KeyS') || this.activeKeys.has('ArrowDown')) dz += 1;
    if (this.activeKeys.has('KeyA') || this.activeKeys.has('ArrowLeft')) dx -= 1;
    if (this.activeKeys.has('KeyD') || this.activeKeys.has('ArrowRight')) dx += 1;
    if (dx === 0 && dz === 0) { dx = Math.sin(this.player.yaw); dz = Math.cos(this.player.yaw); }
    else { const m = Math.hypot(dx, dz); dx /= m; dz /= m; }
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
    if (this.period.id === 'calisthenics') return this.handleCalisthenicsInput('Space');
    if (this.period.id === 'classroom_study') {
      this.classroom.isStudying = true;
      return true;
    }
    if (this.player.shieldCooldown > 0 || this.energy < 5) return false;
    this.energy = Math.max(0, this.energy - 5);
    this.player.shieldTime = this.player.shieldMaxTime;
    this.player.shieldCooldown = 4.2;
    this.addShockwave(this.player.x, this.player.z, '#38e8ff', 6.0);
    this.addFloater(this.player.x, 3.9, this.player.z, '🛡 PARRY SHIELD!', '#38e8ff');
    this.audioEvents.push('shield');
    return true;
  }

  swatNearestPing() {
    if (this.status !== 'playing' || this.activeDilemma || this.pings.length === 0) return false;
    let bestIdx = -1; let bestD = Infinity;
    for (let i = 0; i < this.pings.length; i++) {
      const d = Math.hypot(this.pings[i].x - this.player.x, this.pings[i].z - this.player.z);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }
    if (bestIdx !== -1 && bestD <= 14.5) {
      const [p] = this.pings.splice(bestIdx, 1);
      this.score += 50;
      this.addBurst(p.x, p.y, p.z, '#38e8ff', 10);
      this.addFloater(p.x, 3.2, p.z, 'SHREDDED! +50', '#38e8ff');
      this.ai.recordOutcome('PING_SWARM', 0.2, 'Shredded Homework Bomb', this.elapsedSec);
      this.audioEvents.push('good');
      return true;
    }
    return false;
  }

  triggerZoneAction(isAlt = false) {
    if (this.status !== 'playing' || this.activeDilemma) return { ok: false, msg: 'Paused' };
    if (this.period.id === 'classroom_study') {
      this.classroom.isStudying = true;
      return { ok: true, msg: 'Studying at desk' };
    }
    if (this.period.id !== 'morning_sprint' || this.player.actionCooldown > 0) return { ok: false, msg: 'Not in campus' };

    const z = this.currentZoneId;
    if (z === 'exam') {
      this.completeMorningRollCall();
      return { ok: true, msg: 'Entered Teaching Hall!' };
    }
    if (z === 'canteen') {
      this.energy = Math.min(100, this.energy + (isAlt ? 22 : 40));
      this.sanity = Math.min(100, this.sanity + 8);
      if (isAlt) this.player.speedBoostTime = 7.0;
      this.ai.profile.canteenMeals += 1;
      this.player.actionCooldown = 1.8;
      this.addFloater(this.player.x, 3.8, this.player.z, isAlt ? '🥟 HOT BAOZI +22E' : '🍱 BREAKFAST TRAY +40E', '#ffb800');
      this.audioEvents.push('good');
      return { ok: true, msg: 'Ate breakfast' };
    }
    if (z === 'cafe') {
      this.sanity = Math.min(100, this.sanity + 32);
      this.energy = Math.min(100, this.energy + 24);
      this.momSoupActive = false;
      this.ai.profile.soupGrabs += 1;
      this.player.actionCooldown = 2.0;
      this.addFloater(this.player.x, 3.9, this.player.z, '🍲 MOM’S HOT SOUP +32S!', '#ff4d8d');
      this.audioEvents.push('coin');
      return { ok: true, msg: 'Drank soup' };
    }
    if (z === 'track') {
      this.sanity = Math.min(100, this.sanity + 20);
      this.ai.profile.trackJogs += 1;
      this.player.actionCooldown = 1.8;
      this.addFloater(this.player.x, 3.8, this.player.z, '🏃 BREATHE +20S', '#fb7185');
      this.audioEvents.push('good');
      return { ok: true, msg: 'Jogged' };
    }
    if (z === 'dorm') {
      this.energy = Math.min(100, this.energy + 28);
      this.player.actionCooldown = 1.8;
      this.addFloater(this.player.x, 3.8, this.player.z, '🛌 QUICK REST +28E', '#a78bfa');
      this.audioEvents.push('good');
      return { ok: true, msg: 'Rested' };
    }
    return { ok: false, msg: 'Move into a landmark plaza!' };
  }

  completeMorningRollCall() {
    this.eightAmActive = false;
    this.eightAmStreak += 1;
    const bonus = 160 + this.eightAmStreak * 40;
    this.score += bonus;
    this.flowMultiplier = Math.min(3.0, this.flowMultiplier + 0.3);
    this.addReadiness(10);
    this.addShockwave(this.player.x, this.player.z, '#10f5b2', 9.0);
    this.addBurst(this.player.x, 1.8, this.player.z, '#10f5b2', 20);
    this.audioEvents.push('checkin');
    // Immediately cut cleanly into Period 2: 3D Seated High-School Classroom!
    this.enterClassroomStudy();
  }

  resolveDilemma(optionIndex) {
    if (!this.activeDilemma) return false;
    const d = this.activeDilemma;
    this.activeDilemma = null;
    this.ai.profile.dilemmasChosen += 1;
    this.audioEvents.push('dilemma');

    if (d.id === 'dorm_check_2330') {
      if (optionIndex === 0) {
        this.energy = Math.min(100, this.energy + 20);
        this.score += 130;
        this.pushToast('😴 装睡过关！宿管手电扫过床铺没发现破绽 (+130 分, +20 精力)', 'win');
      } else if (optionIndex === 1) {
        this.addReadiness(16);
        this.face = Math.min(100, this.face + 8);
        this.conduct = Math.max(0, this.conduct - 10);
        this.energy = Math.max(6, this.energy - 8);
        this.pushToast('🔦 被窝打手电背了 3 页单词！(+16% 冲刺值, +8 家长面子, -10 操行分风险)', 'warn');
      } else {
        if (this.rng() < 0.58) {
          this.sanity = Math.min(100, this.sanity + 24);
          this.score += 150;
          this.pushToast('🥷 憋气踮脚成功溜去厕所！熬过了 23:30 熄灯禁令 (+150 分, +24 心态)', 'win');
        } else {
          this.score = Math.max(0, this.score - 150);
          this.conduct = Math.max(0, this.conduct - 15);
          this.face = Math.max(0, this.face - 12);
          this.sanity = Math.max(0, this.sanity - 10);
          this.pushToast('🚨 在走廊被宿管手电抓了个现行！通知家长 (-150 分, -15 操行分, -12 面子!)', 'warn');
          this.audioEvents.push('horror_stare');
        }
      }
      this.finishDayStage();
      return true;
    }

    if (d.customEffects && d.customEffects[optionIndex]) {
      const fx = d.customEffects[optionIndex];
      this.conduct = Math.max(0, Math.min(100, this.conduct + (fx.wallet || 0)));
      this.energy = Math.max(0, Math.min(100, this.energy + (fx.energy || 0)));
      this.sanity = Math.max(0, Math.min(100, this.sanity + (fx.sanity || 0)));
      this.addReadiness(fx.progress || 0);
      this.pushToast(`🧠 Live LLM Decision applied: ${d.options[optionIndex]?.label || ''}`, 'win');
    }
    return true;
  }

  executeAITactic(armId) {
    if (this.period.id !== 'morning_sprint') return;
    if (armId === 'PING_SWARM' || armId === 'GROUP_FREELOADER') {
      const count = 2;
      for (let i = 0; i < count; i++) {
        const ang = this.rng() * Math.PI * 2;
        const dist = 20 + this.rng() * 7;
        this.pings.push({
          id: this.nextEntityId++,
          x: Math.max(-46, Math.min(46, this.player.x + Math.cos(ang) * dist)),
          y: 2.0,
          z: Math.max(-46, Math.min(46, this.player.z + Math.sin(ang) * dist)),
          speed: 7.0 + this.day * 0.6,
          radius: 1.2,
          label: 'WuSan 99+',
          badge: 99,
          life: 10,
        });
      }
      this.pushToast('📕 五三题海弹袭来！按 [SPACE] 完美格挡反杀 +8%！', 'warn');
      this.audioEvents.push('alert');
    } else if (armId === 'HALLWAY_CHATTER') {
      this.deathStareActive = true;
      this.deathStareTimer = 6.0;
      this.pushToast('👀 班主任在校门口开启死亡凝视！红光扫到时停步装学习可反赚 +125！', 'warn');
      this.audioEvents.push('alert');
    } else if (armId === 'DORM_NOISE') {
      const dorm = getLandmarkById('dorm');
      this.noiseWaves.push({ id: this.nextEntityId++, x: dorm.pad.x, z: dorm.pad.z, radius: 2.0, maxRadius: 42, speed: 12.0, hitPlayer: false });
      this.pushToast('📢 催命铃声波扩散！按 [J] 跳过去加分！', 'warn');
      this.audioEvents.push('alert');
    } else {
      const px = (this.rng() - 0.5) * 32;
      const pz = -14 + (this.rng() - 0.5) * 16;
      this.baits.push({ id: this.nextEntityId++, x: px, z: pz, radius: 2.2, label: 'Fake PE', life: 9.5 });
      this.pushToast('⚽ 路边出现“假体育课”陷阱，别踩进去！', 'warn');
      this.audioEvents.push('alert');
    }
  }

  // ============================================================================
  // MAIN 120FPS SIMULATION STEP (CLEANLY DISPATCHED BY CURRENT PERIOD!)
  // ============================================================================

  step(dt) {
    if (this.status !== 'playing' || this.activeDilemma || this.activeExamReport || this.activePlanPrompt) {
      this.horrorLevel = this.computeHorrorLevel();
      return;
    }
    const safeDt = Math.min(0.05, Math.max(0.0005, dt));

    if (this.hitStop > 0) {
      this.hitStop = Math.max(0, this.hitStop - safeDt);
      return;
    }

    this.elapsedSec += safeDt;
    this.screenShake = Math.max(0, this.screenShake - safeDt * 18);
    if (this.screenFlash.alpha > 0) this.screenFlash.alpha = Math.max(0, this.screenFlash.alpha - safeDt * 1.4);

    // Tick common visual effects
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

    if (this.period.id === 'morning_sprint') this.stepMorningSprint(safeDt);
    else if (this.period.id === 'classroom_study') this.stepClassroomStudy(safeDt);
    else if (this.period.id === 'calisthenics') this.stepCalisthenics(safeDt);
    else if (this.period.id === 'dorm_curfew') {
      this.auntyAngle = Math.sin(this.elapsedSec * 1.35) * 1.05;
    }

    this.wallet = this.conduct;
    this.dayTimeLeft = this.periodTimer;
    this.horrorLevel = this.computeHorrorLevel();

    // Loss checks
    if (this.conduct <= 0) {
      this.status = 'lost';
      this.lossReason = '被叫家长停课：操行分归零——被班主任与宿管抓太多次了！';
      this.audioEvents.push('lose');
    } else if (this.energy <= 0) {
      this.status = 'lost';
      this.lossReason = '趴在课桌上彻底晕倒：精力耗尽——记得在课堂抬头喘气、操场做操和食堂吃饭！';
      this.audioEvents.push('lose');
    } else if (this.sanity <= 0) {
      this.status = 'lost';
      this.lossReason = '高三心态彻底崩盘：压力爆表——记得做广播体操、喝妈妈热汤并及时按 [G] 顶住微信轰炸！';
      this.audioEvents.push('lose');
    }
  }

  stepMorningSprint(safeDt) {
    this.periodTimer -= safeDt;
    this.eightAmTimeLeft = Math.max(0, this.periodTimer);
    this.clockHour = 5.5 + (1 - Math.max(0, this.periodTimer) / this.periodMaxTimer) * 2.2;
    this.clockString = formatCampusClock(this.clockHour);

    if (this.periodTimer <= 0) {
      this.eightAmActive = false;
      this.eightAmStreak = 0;
      this.conduct = Math.max(0, this.conduct - 14);
      this.sanity = Math.max(0, this.sanity - 8);
      this.pushToast('❌ 05:30 早读迟到！被班主任在门口记名 (-14 操行分)，赶紧坐回教室！', 'warn');
      this.audioEvents.push('hit');
      this.enterClassroomStudy();
      return;
    }

    // 120fps Fluid Movement + Bike + Jump + Dash
    let ix = 0; let iz = 0;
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
      const accel = 1 - Math.exp(-16 * safeDt);
      this.player.vx += ((ix / m) * baseSpeed - this.player.vx) * accel;
      this.player.vz += ((iz / m) * baseSpeed - this.player.vz) * accel;
    } else {
      const decel = Math.exp(-15 * safeDt);
      this.player.vx *= decel;
      this.player.vz *= decel;
    }

    const resolved = resolveWorldCollision(this.player.x + this.player.vx * safeDt, this.player.z + this.player.vz * safeDt, 1.15);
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

    this.player.shieldTime = Math.max(0, this.player.shieldTime - safeDt);
    this.player.shieldCooldown = Math.max(0, this.player.shieldCooldown - safeDt);
    this.player.dashCooldown = Math.max(0, this.player.dashCooldown - safeDt);
    this.player.speedBoostTime = Math.max(0, this.player.speedBoostTime - safeDt);
    this.player.actionCooldown = Math.max(0, this.player.actionCooldown - safeDt);
    for (let i = this.player.afterimages.length - 1; i >= 0; i--) {
      this.player.afterimages[i].life -= safeDt;
      if (this.player.afterimages[i].life <= 0) this.player.afterimages.splice(i, 1);
    }

    this.energy = Math.max(0, this.energy - 0.9 * this.mode.drainMult * safeDt);

    const zone = getZoneAt(this.player.x, this.player.z);
    this.currentZoneId = zone ? zone.id : null;
    if (this.currentZoneId === 'exam') {
      this.completeMorningRollCall();
      return;
    }

    // Collect Golden Key-Points
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const sp = this.sparks[i];
      if (Math.hypot(sp.x - this.player.x, sp.z - this.player.z) < 2.7) {
        this.sparks.splice(i, 1);
        this.score += 120;
        this.ai.profile.sparksCollected += 1;
        this.addBurst(sp.x, 1.8, sp.z, '#fbbf24', 16);
        this.addShockwave(sp.x, sp.z, '#fbbf24', 5.0);
        this.addReadiness(9, `✨ ${sp.label} +9%!`);
        this.audioEvents.push('coin');
      }
    }

    // Homework Bombs + Perfect Parry
    for (let i = this.pings.length - 1; i >= 0; i--) {
      const p = this.pings[i];
      p.life -= safeDt;
      const dx = this.player.x - p.x;
      const dz = this.player.z - p.z;
      const d = Math.hypot(dx, dz) || 1;
      p.x += (dx / d) * p.speed * safeDt;
      p.z += (dz / d) * p.speed * safeDt;
      if (this.player.shieldTime > 0 && d < 3.6) {
        this.pings.splice(i, 1);
        this.ai.profile.shieldBlocks += 1;
        this.ai.profile.perfectParries += 1;
        this.score += 140;
        this.addReadiness(8, '⚡ PERFECT PARRY! +8%');
        this.hitStop = 0.048;
        this.screenShake = 5.5;
        this.triggerFlash('#10f5b2', 0.24);
        this.addShockwave(this.player.x, this.player.z, '#10f5b2', 8.5);
        this.addBurst(p.x, p.y, p.z, '#10f5b2', 20);
        this.ai.recordOutcome('PING_SWARM', 0.04, 'Parried Homework Bomb', this.elapsedSec);
        this.audioEvents.push('parry');
        continue;
      }
      if (d < 1.9 && this.player.dashTime <= 0) {
        this.pings.splice(i, 1);
        this.sanity = Math.max(0, this.sanity - 10);
        this.ai.profile.pingsHit += 1;
        this.screenShake = 7;
        this.addFloater(this.player.x, 3.8, this.player.z, '📕 五三轰炸 -10心态!', '#ff3b5c');
        this.ai.recordOutcome('PING_SWARM', 0.9, 'Homework hit', this.elapsedSec);
        this.audioEvents.push('hit');
        continue;
      }
      if (p.life <= 0) this.pings.splice(i, 1);
    }

    // Fake PE Traps
    for (let i = this.baits.length - 1; i >= 0; i--) {
      const b = this.baits[i];
      b.life -= safeDt;
      if (Math.hypot(b.x - this.player.x, b.z - this.player.z) < b.radius + 1.2) {
        this.baits.splice(i, 1);
        this.sanity = Math.max(0, this.sanity - 10);
        this.ai.profile.baitsTaken += 1;
        this.addFloater(b.x, 3.6, b.z, '😈 假体育课陷阱!', '#ffb800');
        this.ai.recordOutcome('FLASH_BAIT', 0.9, 'Fell for Fake PE', this.elapsedSec);
        this.audioEvents.push('hit');
        continue;
      }
      if (b.life <= 0) {
        this.baits.splice(i, 1);
        this.ai.profile.baitsResisted += 1;
        this.ai.recordOutcome('FLASH_BAIT', 0.1, 'Avoided trap', this.elapsedSec);
      }
    }

    // Shockwaves
    for (let i = this.noiseWaves.length - 1; i >= 0; i--) {
      const w = this.noiseWaves[i];
      w.radius += w.speed * safeDt;
      const d = Math.hypot(this.player.x - w.x, this.player.z - w.z);
      if (!w.hitPlayer && Math.abs(d - w.radius) < 1.35) {
        w.hitPlayer = true;
        if (this.player.y > 0.7 || this.player.dashTime > 0 || this.player.shieldTime > 0) {
          this.score += 55;
          this.ai.profile.jumpsOverNoise += 1;
          this.addFloater(this.player.x, 3.8, this.player.z, '⬆ 完美起跳! +55', '#10f5b2');
          this.ai.recordOutcome('DORM_NOISE', 0.08, 'Jumped shockwave', this.elapsedSec);
          this.audioEvents.push('good');
        } else {
          this.sanity = Math.max(0, this.sanity - 9);
          this.addFloater(this.player.x, 3.6, this.player.z, '📢 铃声震慑 -9心态', '#ff4d8d');
          this.audioEvents.push('hit');
        }
      }
      if (w.radius >= w.maxRadius) this.noiseWaves.splice(i, 1);
    }

    // Outdoor Death Stare
    if (this.deathStareActive) {
      this.deathStareTimer -= safeDt;
      this.deathStareAngle = Math.sin(this.elapsedSec * 1.45) * 0.72;
      if (this.deathStareTimer <= 0) this.deathStareActive = false;
    }

    this.ai.observe(safeDt, this);
    this.aiTimer -= safeDt;
    if (this.aiTimer <= 0) {
      this.aiTimer = this.mode.aiInterval;
      const dec = this.ai.chooseNextAction(this);
      this.executeAITactic(dec.armId);
    }
  }

  // PERIOD 2: 3D Seated High-School Classroom Desk View!
  stepClassroomStudy(safeDt) {
    this.periodTimer -= safeDt;
    this.clockHour = 8.0 + (1 - Math.max(0, this.periodTimer) / this.periodMaxTimer) * 1.9;
    this.clockString = formatCampusClock(this.clockHour);

    const c = this.classroom;
    const holdingKey = this.activeKeys.has('Space') || this.activeKeys.has('KeyE') || c.isStudying;
    c.isStudying = holdingKey;

    if (holdingKey) {
      c.deskFocusGain = Math.min(100, c.deskFocusGain + 4.8 * safeDt);
      this.addReadiness(1.3 * safeDt);
      this.score += Math.round(18 * safeDt);
      this.energy = Math.max(4, this.energy - 3.6 * this.mode.drainMult * safeDt);
      c.drowsiness = Math.min(100, c.drowsiness + 6.5 * safeDt);
    } else {
      // Catching breath at desk recovers Energy & clears drowsiness—but risky if Head Teacher turns around!
      this.energy = Math.min(100, this.energy + 7.2 * safeDt);
      this.sanity = Math.min(100, this.sanity + 3.4 * safeDt);
      c.drowsiness = Math.max(0, c.drowsiness - 18 * safeDt);
    }

    // Head Teacher AI Podium State Machine: Writing -> Chalk Stops Warning (1.05s) -> SUDDEN STARE!
    c.teacherTimer -= safeDt;
    if (c.teacherTimer <= 0) {
      if (c.teacherState === 'writing') {
        c.teacherState = 'warning';
        c.teacherTimer = Math.max(0.85, 1.18 - this.day * 0.08);
        c.teacherAlertText = '⚠️ 粉笔声骤停！日光灯管开始闪烁……班主任正在转身，快按住 [SPACE] 低头！';
        this.audioEvents.push('chalk_stop');
      } else if (c.teacherState === 'warning') {
        c.teacherState = 'staring';
        c.teacherTimer = 2.25;
        if (holdingKey) {
          c.perfectFakes += 1;
          this.ai.profile.stareFakeActs += 1;
          this.score += 110;
          c.deskFocusGain = Math.min(100, c.deskFocusGain + 7);
          c.teacherAlertText = '🎭 屏息装作狂记笔记！后门那双眼睛和讲台红光缓缓移开了 (+110 分！)';
          this.ai.recordOutcome('HALLWAY_CHATTER', 0.1, 'Fooled classroom teacher!', this.elapsedSec);
          this.audioEvents.push('checkin');
        } else {
          c.caughtCount += 1;
          this.ai.profile.stareCaught += 1;
          this.conduct = Math.max(0, this.conduct - 12);
          this.face = Math.max(0, this.face - 6);
          this.sanity = Math.max(0, this.sanity - 10);
          this.screenShake = 9;
          this.triggerFlash('#ff2244', 0.42);
          c.teacherAlertText = '🚨 被盯死了！「第 4 排那个同学！抬着头看什么呢？！站起来！」(-12 操行分!)';
          this.ai.recordOutcome('HALLWAY_CHATTER', 0.92, 'Caught daydreaming in class!', this.elapsedSec);
          this.audioEvents.push('horror_stare');
        }
      } else {
        c.teacherState = 'writing';
        c.teacherTimer = 2.6 + this.rng() * 1.8;
        c.teacherAlertText = '班主任转回黑板写板书：按住 [SPACE] 狂刷模考分，或松手快速回精力！';
      }
    } else if (c.teacherState === 'staring' && !holdingKey && c.teacherTimer < 1.85) {
      // Continuously draining Conduct if you STILL refuse to look at your book during his glare!
      this.conduct = Math.max(0, this.conduct - 6 * safeDt);
      this.sanity = Math.max(0, this.sanity - 7 * safeDt);
    }

    if (this.periodTimer <= 0) {
      this.pushToast('🔔 10:00 课间操铃响！全体走出教室，前往操场做广播体操！', 'win');
      this.enterCalisthenics();
    }
  }

  // PERIOD 3: 3D Red Track Ninth Broadcast Calisthenics Rhythm!
  stepCalisthenics(safeDt) {
    const cal = this.calisthenics;
    if (cal.poseTimer > 0) {
      cal.poseTimer -= safeDt;
      if (cal.poseTimer <= 0) cal.activePose = 'idle';
    }
    this.periodTimer = Math.max(0, this.periodTimer - safeDt);
    cal.beatTimer -= safeDt;
    if (cal.beatTimer <= 0) {
      cal.misses += 1;
      cal.streak = 0;
      this.conduct = Math.max(0, this.conduct - 3);
      this.addFloater(this.player.x, 4.0, this.player.z, '❌ 慢了一拍！体委瞪了你一眼', '#fb923c');
      this.audioEvents.push('hit');
      this.advanceCalisthenicsBeat();
    }
  }
}
