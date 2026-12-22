// GAOKAO 05:30 (高三最后五天) — Interactive 4-Step Live Onboarding Tutorial & Dynamic 3D Waypoint Guide
// Pure ES module (zero DOM deps) so every tutorial step and smart 3D arrow target is unit-tested.

import { getLandmarkById } from './worldData.js';

export const TUTORIAL_STEPS = [
  {
    id: 'move_rollcall',
    stepNum: 1,
    totalSteps: 4,
    targetZoneId: 'exam',
    cnTitle: '第 1 步：冲去教学楼赶 05:30 早读！',
    enTitle: 'Step 1/4 · Beat the 05:30 Morning Bell',
    cnBody: '用 WASD 或方向键移动，跟着脚下【金色 3D 箭头】冲进正北方「高三教学楼」亮圈！（按 SHIFT 可冲刺，按 B 骑校园单车）',
    enBody: 'Move with WASD / Arrows — follow the golden 3D arrow into Teaching Hall before the 05:30 bell locks! ([SHIFT] Dash · [B] Bike)',
    hintKey: 'WASD / ↑↓←→ → Teaching Hall (高三教学楼)',
  },
  {
    id: 'grab_spark',
    stepNum: 2,
    totalSteps: 4,
    targetZoneId: null,
    cnTitle: '第 2 步：冲过去抢一颗【黄金考点光球】！',
    enTitle: 'Step 2/4 · Grab a 3D Golden Key-Point!',
    cnBody: '不用干坐着刷卷子！跟着金色箭头去中庭，直接撞向发光旋转的【黄金考点光球】，瞬间涨 +11% 高考冲刺值与连击分！',
    enBody: 'No boring sitting around doing quizzes! Follow the golden arrow and dash straight into a spinning 3D Golden Key-Point orb for +11% Gaokao Readiness!',
    hintKey: 'Run into the glowing Golden Orb (黄金考点光球)',
  },
  {
    id: 'parry_homework',
    stepNum: 3,
    totalSteps: 4,
    targetZoneId: null,
    cnTitle: '第 3 步：按 [SPACE] 反杀五三题海 / 假装学习！',
    enTitle: 'Step 3/4 · Press [SPACE] to Parry & Fake-Study!',
    cnBody: '一颗慢速教学版红色「五三压轴题」正飞向你！按下【空格键 SPACE】张开护盾弹飞它！（遇到班主任红光凝视时，停步或按 SPACE 假装学习还能反赚 +125 分！）',
    enBody: 'A slow practice red Homework Bomb is coming! Press [SPACE] to Perfect-Parry it for +8% Readiness! (Tip: Freeze or hold [SPACE] inside Head Teacher’s red beam to Fake-Study!)',
    hintKey: 'Press [SPACE] (or click Parry button)',
  },
  {
    id: 'gaokao_rules',
    stepNum: 4,
    totalSteps: 4,
    targetZoneId: 'exam',
    cnTitle: '第 4 步：高三生存法则 — 熬到高考终考铃！',
    enTitle: 'Step 4/4 · Survive the 5-Day Gaokao Gauntlet!',
    cnBody: '① 熬过 5 天倒计时（或把冲刺值攒到 100% 回教学楼）即可迎来高考终考铃与落日毕业大动画！ ② 12:00 冲「一食堂」抢饭回精力、17:30 去「南门栅栏」喝妈妈的热汤回心态、操场跑圈回心态！ ③ 23:30 宿舍熄灯严禁上厕所，小心宿管手电和“体育老师生病”陷阱！',
    enBody: '① Survive all 5 Days (or charge 100% Readiness → Teaching Hall) to ring the Final Gaokao Bell! ② Eat at 1st Canteen (12:00 Rush), grab Mom’s Hot Soup at South Gate (17:30), jog Track for Sanity! ③ Watch out for 23:30 Lights-Out flashlights & fake PE class ambushes!',
    hintKey: 'Click [开始高三实战 / Let’s Go!] or press [ENTER]',
  },
];

export class InteractiveTutorial {
  constructor() {
    this.active = false;
    this.completed = false;
    this.stepIndex = 0;
    this.practiceSpawned = false;
    this.sparksAnchor = 0;
  }

  start(game) {
    this.active = true;
    this.completed = false;
    this.stepIndex = 0;
    this.practiceSpawned = false;
    this.sparksAnchor = game ? game.ai.profile.sparksCollected : 0;
    if (game) {
      game.pings = [];
      game.baits = [];
      game.npcs = [];
      game.noiseWaves = [];
      game.deathStareActive = false;
      game.eightAmActive = true;
      game.eightAmTimeLeft = 45;
      game.aiTimer = 999;
    }
  }

  skip(game) {
    this.active = false;
    this.completed = true;
    if (game) {
      game.aiTimer = 4.0;
      if (game.eightAmTimeLeft > 18) game.eightAmTimeLeft = 18;
      game.pushToast('🔥 高三 5 天冲刺正式开始！抢考点、挡题海、防凝视、熬到高考终考铃！', 'win');
    }
  }

  getCurrentStep() {
    if (!this.active) return null;
    return TUTORIAL_STEPS[this.stepIndex] || null;
  }

  advance(game) {
    this.stepIndex += 1;
    this.practiceSpawned = false;
    if (game) {
      game.audioEvents.push('checkin');
      this.sparksAnchor = game.ai.profile.sparksCollected;
    }
    if (this.stepIndex >= TUTORIAL_STEPS.length) {
      this.skip(game);
    }
  }

  confirmFinalStep(game) {
    if (this.active && this.stepIndex === 3) {
      this.skip(game);
      return true;
    }
    return false;
  }

  update(dt, game) {
    if (!this.active || !game || game.status !== 'playing') return;

    // Gentle safety net during Steps 1-3 so new players never die while learning controls
    if (this.stepIndex < 3) {
      if (game.energy < 52) game.energy = 52;
      if (game.sanity < 52) game.sanity = 52;
      if (game.conduct < 60) game.conduct = 60;
      if (game.dayTimeLeft < 24) game.dayTimeLeft = 36;
      game.aiTimer = 999;
    }

    const step = this.getCurrentStep();
    if (!step) return;

    if (step.id === 'move_rollcall') {
      if (game.currentZoneId === 'exam' || !game.eightAmActive) {
        game.pushToast('✓ 第 1 步完成！现在去中庭撞一颗旋转的【黄金考点光球】！', 'win');
        // Guarantee a crisp Golden Key-Point right in front of Teaching Hall for Step 2!
        game.sparks = [{ id: 88001, x: 0, y: 1.5, z: -13, label: 'Math Core (黄金考点)', life: 40 }];
        this.advance(game);
      }
    } else if (step.id === 'grab_spark') {
      if (game.sparks.length === 0 && game.ai.profile.sparksCollected <= this.sparksAnchor) {
        game.sparks = [{ id: 88002, x: 0, y: 1.5, z: -13, label: 'Math Core (黄金考点)', life: 40 }];
      }
      if (game.ai.profile.sparksCollected > this.sparksAnchor) {
        game.pushToast('✓ 爽吧！接下来准备按【空格键 SPACE】反杀五三题海弹！', 'win');
        this.advance(game);
      }
    } else if (step.id === 'parry_homework') {
      if (!this.practiceSpawned) {
        this.practiceSpawned = true;
        game.player.shieldCooldown = 0;
        game.pings = [{
          id: 99001,
          x: game.player.x - 10,
          y: 2.0,
          z: game.player.z + 4,
          speed: 4.2,
          radius: 1.3,
          label: 'Practice WuSan',
          badge: 99,
          life: 16,
        }];
      }
      if (game.pings.length === 0 && game.ai.profile.shieldBlocks === 0 && game.player.shieldTime <= 0) {
        this.practiceSpawned = false;
      }
      if (game.ai.profile.shieldBlocks > 0 || game.player.shieldTime > 0.25) {
        if (game.pings.length > 0 && game.player.shieldTime > 0) {
          const p = game.pings[0];
          if (Math.hypot(p.x - game.player.x, p.z - game.player.z) < 9.5) {
            game.pings = [];
            game.addReadiness(8, '⚡ PERFECT PARRY! +8%');
            game.score += 140;
            game.ai.profile.shieldBlocks += 1;
            game.addShockwave(game.player.x, game.player.z, '#10f5b2', 7.8);
            game.addBurst(p.x, 2.0, p.z, '#10f5b2', 18);
            game.audioEvents.push('parry');
          }
        }
        if (game.pings.length === 0) {
          game.pushToast('✓ 完美反杀！看完最后一张高三生存法则就能直接开冲！', 'win');
          this.advance(game);
        }
      }
    }
  }
}

// Always-active smart 3D Golden Arrow waypoint target so players & judges ALWAYS know what to do!
export function getRecommendedObjective(game, tutorial = null) {
  if (tutorial && tutorial.active) {
    const step = tutorial.getCurrentStep();
    if (step) {
      if (step.id === 'grab_spark' && game.sparks.length > 0) {
        const sp = game.sparks[0];
        return { zoneId: null, x: sp.x, z: sp.z, color: '#fbbf24', text: `🧭 ${step.enTitle} · ${step.cnTitle}` };
      }
      const lm = step.targetZoneId ? getLandmarkById(step.targetZoneId) : null;
      return {
        zoneId: step.targetZoneId,
        x: lm ? lm.pad.x : null,
        z: lm ? lm.pad.z : null,
        color: '#fbbf24',
        text: `🧭 ${step.enTitle} · ${step.cnTitle}`,
      };
    }
  }

  if (game.readiness >= 100) {
    const lm = getLandmarkById('exam');
    return { zoneId: 'exam', x: lm.pad.x, z: lm.pad.z, color: '#10f5b2', text: '🎓 READINESS 100%: Enter Teaching Hall [E] to ring the Final Gaokao Bell (进考场交卷毕业)!' };
  }
  if (game.eightAmActive) {
    const lm = getLandmarkById('exam');
    return { zoneId: 'exam', x: lm.pad.x, z: lm.pad.z, color: '#ff3b5c', text: '🚨 05:30 AM BELL: Sprint to Teaching Hall before Morning Reading locks (冲去教学楼早读)!' };
  }
  if (game.momSoupActive) {
    const lm = getLandmarkById('cafe');
    return { zoneId: 'cafe', x: lm.pad.x, z: lm.pad.z, color: '#ff4d8d', text: '🍲 SURPRISE: Mom brought Hot Soup to South Gate Iron Fence! Run & press [E] (+36 Sanity)!' };
  }
  if (game.lunchRushActive && game.energy < 78) {
    const lm = getLandmarkById('canteen');
    return { zoneId: 'canteen', x: lm.pad.x, z: lm.pad.z, color: '#ffb800', text: '🍱 12:00 LUNCH RUSH: Sprint to 1st Canteen [E] before Auntie’s spoon shakes empty!' };
  }
  if (game.energy < 30) {
    const lm = getLandmarkById('canteen');
    return { zoneId: 'canteen', x: lm.pad.x, z: lm.pad.z, color: '#ffb800', text: '🍜 LOW ENERGY: Grab Hot Meal at 1st Canteen [E] or Bunk Nap at Dorm 402!' };
  }
  if (game.sanity < 32) {
    const lm = getLandmarkById('track');
    return { zoneId: 'track', x: lm.pad.x, z: lm.pad.z, color: '#fb7185', text: '🏃 LOW SANITY: Jog a fresh-air lap on Campus Track [E] (+22 Sanity)!' };
  }
  if (game.sparks && game.sparks.length > 0) {
    let best = game.sparks[0];
    let bestD = Infinity;
    for (const sp of game.sparks) {
      const d = Math.hypot(sp.x - game.player.x, sp.z - game.player.z);
      if (d < bestD) { bestD = d; best = sp; }
    }
    return { zoneId: null, x: best.x, z: best.z, color: '#fbbf24', text: `✨ NEXT: Dash into Golden Key-Point (${best.label}) or Parry Homework Bombs!` };
  }
  const lib = getLandmarkById('library');
  return { zoneId: 'library', x: lib.pad.x, z: lib.pad.z, color: '#38e8ff', text: '📚 NEXT: Cold-Water Focus at Evening Study [E] or wait for Golden Key-Points!' };
}
