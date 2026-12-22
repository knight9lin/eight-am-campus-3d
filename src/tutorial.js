// GAOKAO 05:30 — Interactive Guided Tutorial & Dynamic 3D Waypoint Guide for the 5-Period Daily Schedule
// Pure ES module (zero DOM deps).

import { getLandmarkById } from './worldData.js';

export const TUTORIAL_STEPS = [
  {
    id: 'morning_sprint',
    stepNum: 1,
    totalSteps: 3,
    targetZoneId: 'exam',
    cnTitle: '第 1 步：冲进「高三教学楼」赶 05:30 早读！',
    enTitle: 'Step 1/3 · Beat the 05:30 Bell into Teaching Hall',
    cnBody: '用 WASD / 方向键跟着脚下【金色 3D 箭头】跑进正北方教学楼（顺路可撞金色考点球，按 SHIFT 冲刺）。进门后将直接切入【3D 高三教室视角】！',
    enBody: 'Follow the golden 3D arrow (WASD / SHIFT Dash) into Teaching Hall! Stepping inside cuts directly into the 3D High-School Classroom!',
    hintKey: 'WASD → Teaching Hall (高三教学楼)',
  },
  {
    id: 'classroom_desk',
    stepNum: 2,
    totalSteps: 3,
    targetZoneId: null,
    cnTitle: '第 2 步：在 3D 教室里按住 [SPACE] 看书，躲避红眼班主任！',
    enTitle: 'Step 2/3 · Hold [SPACE] to Study — Don’t Get Caught!',
    cnBody: '按住【空格 SPACE】或下方按钮低头看书攒 750 分模考成绩，松手抬头喘气回精力。当粉笔声停、日光灯闪绿光时务必按住低头装学习！',
    enBody: 'Hold [SPACE] to study your workbook for your 750-pt Mock Exam; release to breathe. When the chalk stops & fluorescent lights flicker green, HOLD [SPACE] immediately!',
    hintKey: 'HOLD [SPACE] to Study · Release to Breathe',
  },
  {
    id: 'schedule_loop',
    stepNum: 3,
    totalSteps: 3,
    targetZoneId: null,
    cnTitle: '第 3 步：跟着 5 节高三课表熬过 3 天直通高考！',
    enTitle: 'Step 3/3 · Survive All 5 Periods × 3 Days to Graduation!',
    cnBody: '每天清晰走完：①早读冲刺 → ②3D教室看书 → ③操场12人广播体操 → ④750分成绩单放榜+班主任讲台训话 → ⑤23:30夜视查寝！右下角还会弹出爸妈/班主任微信催学，按 [G] 顶住压力！',
    enBody: 'Each day flows cleanly: ① 05:30 Sprint → ② 3D Classroom → ③ 12-Classmate Calisthenics → ④ 750-pt Exam Critique → ⑤ 23:30 Night-Vision Curfew! Press [G] to reply to WeChat pressure!',
    hintKey: 'Click [✓ 明白，开始体验!] or press [ENTER]',
  },
];

export class InteractiveTutorial {
  constructor() {
    this.active = false;
    this.completed = false;
    this.stepIndex = 0;
  }

  start(game) {
    this.active = true;
    this.completed = false;
    this.stepIndex = 0;
    if (game) {
      game.aiTimer = 14;
      game.periodTimer = Math.max(game.periodTimer, 48);
    }
  }

  skip(game) {
    this.active = false;
    this.completed = true;
    if (game) {
      game.pushToast('📼 教程完成！监控已开启，熬过 3 天高三关卡迎来高考终考铃！', 'win');
    }
  }

  getCurrentStep() {
    if (!this.active) return null;
    return TUTORIAL_STEPS[this.stepIndex] || null;
  }

  confirmFinalStep(game) {
    if (this.active && this.stepIndex >= 2) {
      this.skip(game);
      return true;
    }
    return false;
  }

  update(dt, game) {
    if (!this.active || !game || game.status !== 'playing') return;
    if (this.stepIndex < 2) {
      if (game.energy < 50) game.energy = 50;
      if (game.sanity < 50) game.sanity = 50;
    }
    if (this.stepIndex === 0 && game.period.id === 'classroom_study') {
      this.stepIndex = 1;
      game.audioEvents.push('checkin');
    } else if (this.stepIndex === 1 && game.classroom.deskFocusGain >= 14) {
      this.stepIndex = 2;
      game.audioEvents.push('checkin');
    } else if (game.period.id === 'calisthenics') {
      this.skip(game);
    }
  }
}

export function getRecommendedObjective(game, tutorial = null) {
  if (game.period.id === 'classroom_study') {
    const isDanger = game.classroom.teacherState !== 'writing';
    return {
      zoneId: null, x: null, z: null,
      color: isDanger ? '#ff3b5c' : '#38e8ff',
      text: isDanger
        ? '🚨 RULE #1: CHALK STOPPED! HOLD [SPACE] NOW — DO NOT PASS NOTES!'
        : '📖 08:00 CLASSROOM: Hold [SPACE] to study · Risk [L] to pass Lin a secret note!',
    };
  }
  if (game.period.id === 'calisthenics') {
    return {
      zoneId: null, x: null, z: null,
      color: game.calisthenics.glanceWindow > 0 ? '#fb7185' : '#10f5b2',
      text: game.calisthenics.feedbackText,
    };
  }
  if (game.period.id === 'exam_critique') {
    return {
      zoneId: null, x: null, z: null,
      color: '#ff3b5c',
      text: '📋 14:30 EXAM RANKING: Review your 750-pt transcript & answer the Head Teacher!',
    };
  }
  if (game.period.id === 'dorm_curfew') {
    return {
      zoneId: 'dorm', x: null, z: null,
      color: '#a78bfa',
      text: '🔦 RULE #3 · 23:30 LIGHTS-OUT: Survive Dorm Aunty’s flashlight sweep!',
    };
  }

  const exam = getLandmarkById('exam');
  if (tutorial && tutorial.active && tutorial.stepIndex === 0) {
    return {
      zoneId: 'exam', x: exam.pad.x, z: exam.pad.z, color: '#fbbf24',
      text: '🧭 STEP 1: Sprint into Teaching Hall (follow golden 3D arrow) to enter the 2.5D Classroom!',
    };
  }
  if (game.momSoupActive && game.sanity < 55) {
    const gate = getLandmarkById('cafe');
    return { zoneId: 'cafe', x: gate.pad.x, z: gate.pad.z, color: '#ff4d8d', text: '🍲 Mom arrived at South Gate with hot soup! Press [E] for +36 Sanity!' };
  }
  return {
    zoneId: 'exam', x: exam.pad.x, z: exam.pad.z, color: '#ff3b5c',
    text: `🚨 05:30 SPRINT (${Math.ceil(game.periodTimer)}s): Grab Golden Orbs & enter Teaching Hall!`,
  };
}
