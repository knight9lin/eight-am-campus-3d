// 8AM Campus 3D — Real-Time 3D In-Engine Opening & Ending Cinematic Director
// Uses the EXACT same Three.js 3D campus world, Shinkai skydomes, golden ginkgo leaves,
// blue-white uniform student, Head Teacher Death Stare, Dorm Aunty flashlight, and Yellow Shared Bike!
// Pure ES module (zero DOM dependencies) so every cinematic beat is unit-testable in Node.

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function smoothstep(t) {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function lerpVec(a, b, t) {
  return {
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    z: lerp(a.z, b.z, t),
  };
}

export const CINEMATIC_DURATIONS = {
  intro: 10.0,
  outro_win: 12.0,
  outro_lose: 6.0,
};

export class CinematicDirector {
  constructor() {
    this.active = false;
    this.type = null; // 'intro' | 'outro_win' | 'outro_lose'
    this.time = 0;
    this.duration = 0;
    this.holdAtEnd = false;
    this.triggeredCues = new Set();
    this.pendingAudio = [];
    this.onFinish = null;
    this.statsSnapshot = { score: 0, wallet: 42, streak: 0, chapter: 1, lossReason: '' };
  }

  start(type, game = null, onFinish = null) {
    if (!CINEMATIC_DURATIONS[type]) return false;
    this.active = true;
    this.type = type;
    this.time = 0;
    this.duration = CINEMATIC_DURATIONS[type];
    this.holdAtEnd = type === 'outro_win'; // Sunset Thank-You Credits gracefully holds with orbiting 3D bike!
    this.triggeredCues.clear();
    this.pendingAudio = [];
    this.onFinish = onFinish;
    this.statsSnapshot = {
      score: game ? game.score : 0,
      wallet: game ? game.wallet : 42,
      streak: game ? game.eightAmStreak : 0,
      chapter: game ? game.chapter : 1,
      lossReason: game ? (game.lossReason || '') : '',
    };

    if (type === 'intro') this.fireCue('intro_anime');
    else if (type === 'outro_win') this.fireCue('outro_sunset');
    else if (type === 'outro_lose') this.fireCue('outro_night');
    return true;
  }

  fireCue(name) {
    if (this.triggeredCues.has(name)) return;
    this.triggeredCues.add(name);
    this.pendingAudio.push(name);
  }

  consumeAudioEvents() {
    if (!this.pendingAudio.length) return [];
    const out = this.pendingAudio;
    this.pendingAudio = [];
    return out;
  }

  skip() {
    if (!this.active) return;
    const cb = this.onFinish;
    const finishedType = this.type;
    this.active = false;
    this.type = null;
    this.onFinish = null;
    if (typeof cb === 'function') cb(finishedType, true);
  }

  step(dt, game = null) {
    if (!this.active) return null;
    this.time += Math.min(0.05, Math.max(0, dt));

    if (this.type === 'intro') {
      if (this.time >= 4.1) this.fireCue('intro_slam');
      if (this.time >= 5.3) this.fireCue('bell');
      if (this.time >= this.duration) {
        const cb = this.onFinish;
        this.active = false;
        this.type = null;
        this.onFinish = null;
        if (typeof cb === 'function') cb('intro', false);
        return null;
      }
    } else if (this.type === 'outro_lose') {
      if (this.time >= this.duration) {
        const cb = this.onFinish;
        this.active = false;
        this.type = null;
        this.onFinish = null;
        if (typeof cb === 'function') cb('outro_lose', false);
        return null;
      }
    }
    // Note: outro_win loops the scenic golden sunset orbit smoothly once time >= duration
    // while showing the Thank-You & Credits card until the player clicks Debrief or Play Again!

    return this.getFrame(game);
  }

  getFrame(game = null) {
    if (!this.active) return null;
    if (this.type === 'intro') return this.buildIntroFrame(game);
    if (this.type === 'outro_win') return this.buildOutroWinFrame();
    return this.buildOutroLoseFrame();
  }

  buildIntroFrame(game) {
    const t = this.time;
    const px = game ? game.player.x : -32;
    const pz = game ? game.player.z : -21;

    // Beat 1 (0.0s - 4.1s): Dreamy Makoto Shinkai Japanese Anime Opening Fake-Out!
    if (t < 4.1) {
      const k = smoothstep(t / 4.1);
      const camPos = lerpVec({ x: 20, y: 14.2, z: 25 }, { x: 8, y: 9.4, z: 18 }, k);
      const camLook = lerpVec({ x: 0, y: 3.6, z: -8 }, { x: 2, y: 2.8, z: -2 }, k);
      const isSecondLine = t >= 2.05;
      return {
        active: true,
        type: 'intro',
        beat: isSecondLine ? 'anime_dream_2' : 'anime_dream_1',
        progress: clamp01(t / this.duration),
        sky: 'day',
        camPos,
        camLook,
        fov: lerp(44, 48, k),
        actor: {
          x: lerp(6.8, 7.6, k),
          y: 0,
          z: lerp(9.2, 7.4, k),
          yaw: -2.4,
          onBike: false,
          chapter: 1,
          stepPhase: t * 4.2,
          wheelSpin: 0,
          tilt: 0,
        },
        effects: {
          beacon: false,
          beaconColor: 0xff3b5c,
          deathStare: false,
          deathStareAngle: 0,
          dormBlackout: false,
          auntyAngle: 0,
          flashAlpha: t < 0.45 ? (1 - t / 0.45) * 0.45 : 0,
          flashColor: '#fffbeb',
        },
        ui: {
          mode: 'anime',
          stamp: '青春 · YOUTH?',
          eyebrow: isSecondLine ? '🚲 AFTER-SCHOOL FANTASY · 放学幻想' : '🌸 MAKOTO SHINKAI VIBES · 青春物语',
          enLine: isSecondLine
            ? '3:00 PM school bells, clubrooms, rooftop lunches, and lazy riverside bike rides…?'
            : 'Golden ginkgo leaves, azure skies, and gentle summer breezes of high school youth…',
          cnLine: isSecondLine
            ? '“下午三点放学？社团活动？在天台吹着晚风吃便当？”'
            : '“银杏纷飞，晴空万里，看起来像极了新海诚动画里的日式青春校园……”',
          showCreditsCard: false,
        },
      };
    }

    // Beat 2 (4.1s - 5.4s): SLAM! Record Scratch — Reality Hits: 05:30 AM Chinese Senior High!
    if (t < 5.4) {
      const k = smoothstep((t - 4.1) / 1.3);
      const flash = clamp01(1 - (t - 4.1) / 0.42);
      return {
        active: true,
        type: 'intro',
        beat: 'gaokao_slam',
        progress: clamp01(t / this.duration),
        sky: 'morning_rush',
        camPos: lerpVec({ x: -13, y: 12.2, z: -4 }, { x: 10, y: 10.6, z: -6 }, k),
        camLook: { x: 0, y: 5.5, z: -32 },
        fov: lerp(56, 48, k),
        actor: {
          x: -32,
          y: 0,
          z: -21,
          yaw: 1.55,
          onBike: false,
          chapter: 1,
          stepPhase: 0,
          wheelSpin: 0,
          tilt: 0,
        },
        effects: {
          beacon: true,
          beaconColor: 0xff3b5c,
          deathStare: true,
          deathStareAngle: Math.sin((t - 4.1) * 4.5) * 0.55,
          dormBlackout: false,
          auntyAngle: 0,
          flashAlpha: flash * 0.68,
          flashColor: '#ff3b5c',
        },
        ui: {
          mode: 'slam',
          slamClock: '05:30 AM',
          slamTitle: 'WAKE UP. NOT TOKYO.',
          slamSub: 'CHINESE SENIOR HIGH · 醒醒！这里是中国高三（距离高考 100 天）',
          eyebrow: '🚨 REALITY CHECK · 现实暴击',
          enLine: '',
          cnLine: '',
          showCreditsCard: false,
        },
      };
    }

    // Beat 3 (5.4s - 8.6s): 05:30 AM Dorm 402 Breakout Sprint under Crimson Death Stare!
    if (t < 8.6) {
      const k = smoothstep((t - 5.4) / 3.2);
      const isSecondLine = t >= 7.0;
      const runX = lerp(-32, -16, k);
      const runZ = lerp(-21, -22.5, k);
      return {
        active: true,
        type: 'intro',
        beat: isSecondLine ? 'gaokao_rules_2' : 'gaokao_rules_1',
        progress: clamp01(t / this.duration),
        sky: 'morning_rush',
        camPos: lerpVec({ x: -35, y: 8.8, z: -6 }, { x: -18, y: 13.5, z: -2 }, k),
        camLook: { x: runX + 5, y: 2.3, z: runZ - 2 },
        fov: 47,
        actor: {
          x: runX,
          y: 0,
          z: runZ,
          yaw: Math.PI / 2 - 0.1,
          onBike: false,
          chapter: 1,
          stepPhase: t * 15,
          wheelSpin: 0,
          tilt: 0.08,
        },
        effects: {
          beacon: true,
          beaconColor: 0xff3b5c,
          deathStare: true,
          deathStareAngle: Math.sin(t * 2.4) * 0.6,
          dormBlackout: false,
          auntyAngle: 0,
          flashAlpha: 0,
          flashColor: null,
        },
        ui: {
          mode: 'gaokao',
          stamp: '高三 · ACT I',
          eyebrow: isSecondLine ? '🔦 23:30 LIGHTS-OUT · 宿管查寝' : '🚨 05:30 AM BELL · 早读冲刺',
          enLine: isSecondLine
            ? '23:30 dorm blackout. No bathroom allowed. Clear Gaokao… to unlock 8AM University.'
            : '05:30 AM morning drills. PE teacher "fell sick" again — Math teacher took over.',
          cnLine: isSecondLine
            ? '“十一点半熄灯严禁上厕所。熬过高考，去迎接大学早八吧。”'
            : '“五点半闹钟催命，体育老师又‘生病’了，全改成数学连堂。”',
          showCreditsCard: false,
        },
      };
    }

    // Beat 4 (8.6s - 10.0s): Seamless 3D Glide Into Exact Playable 45° Diorama Camera!
    const k = smoothstep((t - 8.6) / 1.4);
    const playCamPos = { x: px * 0.62, y: 34, z: pz * 0.62 + 39 };
    const playCamLook = { x: px * 0.72, y: 1.4, z: pz * 0.72 - 4.0 };
    return {
      active: true,
      type: 'intro',
      beat: 'handoff',
      progress: clamp01(t / this.duration),
      sky: 'morning_rush',
      camPos: lerpVec({ x: -18, y: 13.5, z: -2 }, playCamPos, k),
      camLook: lerpVec({ x: -11, y: 2.3, z: -24.5 }, playCamLook, k),
      fov: lerp(47, 45, k),
      actor: {
        x: px,
        y: 0,
        z: pz,
        yaw: 0,
        onBike: false,
        chapter: 1,
        stepPhase: 0,
        wheelSpin: 0,
        tilt: 0,
      },
      effects: {
        beacon: true,
        beaconColor: 0xff3b5c,
        deathStare: false,
        deathStareAngle: 0,
        dormBlackout: false,
        auntyAngle: 0,
        flashAlpha: 0,
        flashColor: null,
      },
      ui: {
        mode: 'handoff',
        stamp: 'GO!',
        eyebrow: '▶ ENTERING 120FPS 3D CAMPUS',
        enLine: '05:30 AM Roll-Call active — sprint to Teaching Hall!',
        cnLine: '五点半早读铃响了——立刻冲向教学楼！',
        showCreditsCard: false,
      },
    };
  }

  buildOutroWinFrame() {
    const t = this.time;
    const orbitR = 13.0; // Rides right on the iconic Yellow Shared-Bike Express Ring!
    const angle = t * 0.42 - 0.6;
    const ax = Math.cos(angle) * orbitR;
    const az = Math.sin(angle) * orbitR;
    // Tangent heading along counter-clockwise/clockwise bike loop
    const vx = -Math.sin(angle);
    const vz = Math.cos(angle);
    const yaw = Math.atan2(vx, vz);

    const craneK = smoothstep((t - 6.0) / 4.2);
    const camDist = lerp(11.5, 22.0, craneK);
    const camAngle = angle - 0.48 + Math.sin(t * 0.25) * 0.14;
    const camPos = {
      x: Math.cos(camAngle) * (orbitR + camDist * 0.72),
      y: lerp(5.4, 15.8, craneK),
      z: Math.sin(camAngle) * (orbitR + camDist * 0.72),
    };
    const camLook = lerpVec({ x: ax, y: 2.3, z: az }, { x: 0, y: 4.5, z: -4 }, craneK * 0.55);

    const showCreditsCard = t >= 6.8;
    const beat = t < 3.4 ? 'sunset_1' : t < 6.8 ? 'sunset_2' : 'credits_thankyou';

    return {
      active: true,
      type: 'outro_win',
      beat,
      progress: clamp01(t / this.duration),
      sky: 'sunset',
      camPos,
      camLook,
      fov: lerp(50, 45, craneK),
      actor: {
        x: ax,
        y: 0,
        z: az,
        yaw,
        onBike: true,
        chapter: 2, // Graduated University Streetwear Hoodie + Yellow Shared Bike!
        stepPhase: t * 8,
        wheelSpin: t * 11,
        tilt: -0.11,
      },
      effects: {
        beacon: false,
        beaconColor: 0x10f5b2,
        deathStare: false,
        deathStareAngle: 0,
        dormBlackout: false,
        auntyAngle: 0,
        flashAlpha: t < 0.5 ? (1 - t / 0.5) * 0.4 : 0,
        flashColor: '#ffd399',
      },
      ui: {
        mode: 'sunset_credits',
        stamp: '毕业 · FIN',
        eyebrow: t < 3.4
          ? '🌅 FROM 05:30 AM TO GOLDEN SUNSET · 从五点半到黄昏'
          : '🚲 ACT I & ACT II CLEARED · 高三与大学全通关',
        enLine: t < 3.4
          ? 'You survived 05:30 AM Gaokao bells, Death Stares, and 23:30 dorm flashlights.'
          : 'You rode the yellow bike through 8AM bells, ¥300 budgets, and an adaptive AI Nemesis.',
        cnLine: t < 3.4
          ? '“你熬过了五点半的早读铃、班主任死亡凝视，和十一点半的查寝手电。”'
          : '“你骑着小黄车冲过了早八，用三百块熬过了期末周，赢过了会学习的 AI 导演。”',
        showCreditsCard,
        creditsStats: this.statsSnapshot,
      },
    };
  }

  buildOutroLoseFrame() {
    const t = this.time;
    const k = smoothstep(t / this.duration);
    return {
      active: true,
      type: 'outro_lose',
      beat: 'blackout_epilogue',
      progress: clamp01(t / this.duration),
      sky: 'blackout',
      camPos: lerpVec({ x: -21, y: 7.2, z: -8 }, { x: -12, y: 24.5, z: 16 }, k),
      camLook: { x: -30, y: 3.0, z: -24 },
      fov: 46,
      actor: {
        x: -32,
        y: 0,
        z: -21,
        yaw: 0.3,
        onBike: false,
        chapter: this.statsSnapshot.chapter,
        stepPhase: 0,
        wheelSpin: 0,
        tilt: 0,
      },
      effects: {
        beacon: false,
        beaconColor: 0xff3b5c,
        deathStare: false,
        deathStareAngle: 0,
        dormBlackout: true,
        auntyAngle: Math.sin(t * 1.15) * 1.05,
        flashAlpha: t < 0.35 ? (1 - t / 0.35) * 0.4 : 0,
        flashColor: '#0a1024',
      },
      ui: {
        mode: 'night_epilogue',
        stamp: '23:30 · 熄灯',
        eyebrow: '🔦 23:30 LIGHTS OUT · 熄灯号响起',
        enLine: 'Lights out at 23:30. The AI Nemesis logged your habits — at 05:30 AM, the bell rings again.',
        cnLine: '“十一点半熄灯了。AI 导演记住了你的破绽……明天五点半，早起铃声还会再响。”',
        showCreditsCard: false,
      },
    };
  }
}
