import test from 'node:test';
import assert from 'node:assert/strict';

import { LANDMARKS, getLandmarkById, getZoneAt, isInBikeLane, resolveWorldCollision } from '../src/worldData.js';
import { AdaptiveAIDirector } from '../src/aiDirector.js';
import { EightAmCampusGame, PERIODS, DAILY_PLANS, getDailySeedNumber, formatCampusClock } from '../src/gameEngine.js';
import { CinematicDirector } from '../src/cinematics.js';
import { InteractiveTutorial } from '../src/tutorial.js';
import { FAMILY_MESSAGES, FamilyMessageSystem } from '../src/familyMessages.js';

test('3D campus worldData resolves all 6 high-school landmarks and solid collisions', () => {
  assert.equal(LANDMARKS.length, 6);
  for (const lm of LANDMARKS) assert.equal(getZoneAt(lm.pad.x, lm.pad.z)?.id, lm.id);
  assert.equal(isInBikeLane(13, 0), true);
  assert.ok(Math.hypot(...Object.values(resolveWorldCollision(0, 0, 1.15))) >= 6.3);
});

test('120fps delta-time physics moves student cleanly with Campus Bike and Jump gravity', () => {
  const g = new EightAmCampusGame('survival', 20261222);
  g.toggleBike();
  assert.equal(g.player.onBike, true);
  g.activeKeys.add('KeyD');
  const x0 = g.player.x;
  for (let i = 0; i < 60; i++) g.step(1 / 120);
  assert.ok(g.player.x > x0 + 6.5);
  g.activeKeys.clear();
  g.toggleBike();
  assert.equal(g.activateJump(), true);
  g.step(1 / 120);
  assert.ok(g.player.y > 0);
  for (let i = 0; i < 140; i++) g.step(1 / 120);
  assert.equal(g.player.y, 0);
});

test('Gaokao Sprint Dash spawns 3D afterimages and triggers cooldown', () => {
  const g = new EightAmCampusGame('survival', 20261222);
  g.activeKeys.add('KeyW');
  assert.equal(g.activateDash(), true);
  assert.equal(g.activateDash(), false);
  g.step(0.03);
  assert.ok(g.player.afterimages.length >= 1);
});

test('Period 1 -> Period 2: Entering Teaching Hall during 05:30 Sprint cuts directly into 3D Classroom Desk View', () => {
  const g = new EightAmCampusGame('survival', 2026);
  assert.equal(PERIODS.length, 5);
  assert.equal(g.period.id, 'morning_sprint');
  const exam = getLandmarkById('exam');
  g.player.x = exam.pad.x;
  g.player.z = exam.pad.z;
  g.step(0.02);
  assert.equal(g.period.id, 'classroom_study');
  assert.equal(g.period.view, 'classroom_desk');
  assert.equal(g.eightAmStreak, 1);
});

test('Period 2 Classroom Desk: Holding [SPACE] studies for exam & fools 180° red-eyed Head Teacher glare; resting gets caught', () => {
  const g = new EightAmCampusGame('survival', 101);
  g.enterClassroomStudy();
  assert.equal(g.period.id, 'classroom_study');

  // Hold SPACE while Head Teacher transitions writing -> warning -> staring!
  g.activeKeys.add('Space');
  g.classroom.teacherTimer = 0.01;
  g.step(0.04); // writing -> warning
  assert.equal(g.classroom.teacherState, 'warning');
  assert.ok(g.horrorLevel >= 0.55, 'Fluorescent warning should spike Analog Horror level!');
  g.classroom.teacherTimer = 0.01;
  g.step(0.04); // warning -> staring (while studying -> perfect fake!)
  assert.equal(g.classroom.teacherState, 'staring');
  assert.equal(g.classroom.perfectFakes, 1);
  assert.ok(g.horrorLevel >= 0.9, '180° red-eyed glare should max out Analog Horror level!');

  // Now release SPACE & get caught staring!
  g.activeKeys.clear();
  g.setClassroomStudying(false);
  g.classroom.teacherState = 'warning';
  g.classroom.teacherTimer = 0.01;
  const condBefore = g.conduct;
  g.step(0.04);
  assert.equal(g.classroom.caughtCount, 1);
  assert.ok(g.conduct < condBefore);
});

test('Period 3 Broadcast Calisthenics: Matching 10 rhythm beats restores Energy/Sanity & advances into Period 4 Exam Critique', () => {
  const g = new EightAmCampusGame('survival', 202);
  g.enterCalisthenics();
  assert.equal(g.period.id, 'calisthenics');
  assert.equal(g.period.view, 'track_calisthenics');
  g.energy = 40; g.sanity = 40;

  for (let b = 0; b < g.mode.calisthenicsBeats; b++) {
    assert.equal(g.handleCalisthenicsInput(g.calisthenics.currentMove.key), true);
  }
  assert.equal(g.period.id, 'exam_critique', 'Completing calisthenics should enter Period 4 Exam & Podium Critique!');
  assert.equal(g.period.view, 'classroom_podium');
  assert.ok(g.energy > 70 && g.sanity > 75);
});

test('Period 4 Recorded 750-pt Mock Exam Transcript & Podium Critique updates Family Face and flows cleanly to 23:30 Dorm Curfew', () => {
  const g = new EightAmCampusGame('survival', 303);
  g.classroom.deskFocusGain = 65;
  g.enterExamCritique();
  assert.equal(g.examRecords.length, 1);
  const rec = g.examRecords[0];
  assert.equal(rec.chinese + rec.math + rec.english + rec.science, rec.total);
  assert.ok(rec.total >= 380 && rec.total <= 750);
  assert.ok(rec.critiqueCn.length > 20 && rec.critiqueEn.length > 20);
  assert.ok(g.horrorLevel >= 0.65);

  assert.equal(g.respondToCritique(1), true);
  assert.equal(g.period.id, 'dorm_curfew');
  assert.equal(g.dormBlackout, true);
  assert.equal(g.activeDilemma?.id, 'dorm_check_2330');
});

test('Period 5 23:30 Dorm Rules -> Day 2 《中国式家长》Daily Schedule Planner & Day 3 Final Gaokao Victory!', () => {
  const g = new EightAmCampusGame('survival', 404);
  g.enterDormCurfew();
  assert.equal(g.resolveDilemma(0), true);
  assert.equal(g.day, 2, 'Clearing Day 1 23:30 curfew advances cleanly to Day 2!');
  assert.ok(g.activePlanPrompt !== null, 'Day 2 starts with 《中国式家长》Daily Schedule Planner!');
  assert.equal(DAILY_PLANS.length, 3);
  const faceBefore = g.face;
  assert.equal(g.chooseDailyPlan(0), true); // All-Out WuSan Overdrive (+14 Face!)
  assert.ok(g.face > faceBefore);

  // Fast-forward Day 2 & Day 3 curfews -> Final Gaokao Bell Victory!
  g.enterDormCurfew();
  g.resolveDilemma(0);
  assert.equal(g.day, 3);
  g.chooseDailyPlan(1);
  g.enterExamCritique();
  g.respondToCritique(0);
  g.resolveDilemma(0);
  assert.equal(g.status, 'won', 'Completing Day 3 rings Final Gaokao Bell for Victory!');
  assert.ok(g.examRecords.length >= 1);
});

test('Collectible 3D Golden Key-Point Orbs & Perfect Parry work cleanly during Morning Sprint', () => {
  const g = new EightAmCampusGame('survival', 505);
  g.sparks = [{ id: 500, x: g.player.x + 1.0, y: 1.5, z: g.player.z, label: 'Math Core', life: 20 }];
  g.step(0.02);
  assert.equal(g.sparks.length, 0);
  assert.equal(g.ai.profile.sparksCollected, 1);

  assert.equal(g.activateFocusShield(), true);
  g.pings.push({ id: 1, x: g.player.x + 1.5, y: 2, z: g.player.z, speed: 8, radius: 1.2, label: 'WuSan 99+', badge: 99, life: 5 });
  g.step(0.02);
  assert.equal(g.pings.length, 0);
  assert.equal(g.ai.profile.perfectParries, 1);
});

test('Guided Tutorial tracks Morning Sprint -> Classroom Desk Study -> Completion cleanly', () => {
  const g = new EightAmCampusGame('survival', 606);
  const tut = new InteractiveTutorial();
  tut.start(g);
  assert.equal(tut.getCurrentStep().id, 'morning_sprint');
  g.enterClassroomStudy();
  tut.update(0.05, g);
  assert.equal(tut.getCurrentStep().id, 'classroom_desk');
  g.classroom.deskFocusGain = 16;
  tut.update(0.05, g);
  assert.equal(tut.getCurrentStep().id, 'schedule_loop');
  assert.equal(tut.confirmFinalStep(g), true);
  assert.equal(tut.active, false);
});

test('Cross-run Persistent AI Head Teacher carries damped Q-priors into Run #2 & Daily Seed is deterministic', () => {
  assert.equal(getDailySeedNumber(new Date('2026-12-22T07:10:00Z')), 20261222);
  assert.equal(formatCampusClock(5.5), '05:30');
  const r1 = new EightAmCampusGame('survival', 777);
  r1.ai.recordOutcome('PING_SWARM', 0.02, 'Parried');
  r1.ai.recordOutcome('PING_SWARM', 0.02, 'Parried');
  const mem = r1.ai.exportMemory(null, r1);
  const r2 = new EightAmCampusGame('survival', 778, mem);
  assert.equal(r2.ai.nemesisLevel, 2);
  assert.ok(r2.ai.arms.PING_SWARM.qValue < 0.5);
});

test('42-Quote Chinese Family/Teacher/PA WeChat Pressure Stack fires on idle/cooldown & stacks to Mental Overload', () => {
  assert.ok(FAMILY_MESSAGES.length >= 42);
  const g = new EightAmCampusGame('survival', 808);
  const fm = new FamilyMessageSystem(() => 0.2);
  fm.cooldown = 0;
  for (let i = 0; i < 35; i++) fm.update(0.05, g, false);
  assert.equal(fm.stack.length, 1);
  assert.ok(g.audioEvents.includes('wechat'));
  assert.equal(fm.replyActive(g), true);
  assert.equal(fm.stack.length, 0);

  fm.triggerMessage(g, 'idle');
  fm.triggerMessage(g, 'cooldown');
  fm.triggerMessage(g, 'idle');
  assert.equal(fm.stack.length, 3);
  const s0 = g.sanity;
  fm.update(1.0, g, false);
  assert.ok(g.sanity < s0);
});

test('3D Opening & Sunset Graduation Cinematics transition cleanly with draft-paper confetti', () => {
  const g = new EightAmCampusGame('survival', 909);
  const cine = new CinematicDirector();
  assert.equal(cine.start('intro', g), true);
  assert.equal(cine.step(0.05, g).sky, 'day');
  for (let i = 0; i < 88; i++) cine.step(0.05, g);
  assert.equal(cine.getFrame(g).ui.mode, 'slam');

  assert.equal(cine.start('outro_win', g), true);
  assert.equal(cine.step(0.05, g).effects.paperConfetti, true);
  for (let i = 0; i < 150; i++) cine.step(0.05, g);
  assert.equal(cine.getFrame(g).ui.showCreditsCard, true);
});

test('Underground Romance [L] Pass Secret Note melts VHS horror, raises AI Suspicion & punishes Rule #2 catch', () => {
  const g = new EightAmCampusGame('survival', 1001);
  g.enterClassroomStudy();
  g.sanity = 60;
  const bond0 = g.bond;
  const okRes = g.passSecretNote();
  assert.equal(okRes.ok, true);
  assert.equal(okRes.caught, false);
  assert.ok(g.bond > bond0 && g.romanceWarmthTimer > 1.5);
  assert.ok(g.computeHorrorLevel() < 0.2, 'Secret note warmth should shatter VHS horror tint!');
  assert.ok(g.suspicion >= 20, 'AI Head Teacher suspicion should spike after note pass!');

  // Now get caught passing a note during crimson staring!
  g.classroom.noteCooldown = 0;
  g.classroom.teacherState = 'staring';
  const cond0 = g.conduct;
  const caughtRes = g.passSecretNote();
  assert.equal(caughtRes.caught, true);
  assert.equal(g.notesConfiscated, 1);
  assert.ok(g.conduct <= cond0 - 20);
});

test('Calisthenics [L] Secret Glance & WeChat [H] Mute Healthy Boundary protect Sanity cleanly', () => {
  const g = new EightAmCampusGame('survival', 1002);
  g.enterCalisthenics();
  g.calisthenics.glanceWindow = 1.5;
  const b0 = g.bond;
  assert.equal(g.triggerSecretGlance(), true);
  assert.ok(g.bond > b0 && g.romanceWarmthTimer > 1.0);

  const fm = new FamilyMessageSystem(() => 0.3);
  g.sanity = 50; g.face = 60;
  fm.triggerMessage(g, 'idle');
  const sAfter = g.sanity;
  assert.equal(fm.muteActive(g), true);
  assert.ok(g.sanity > sAfter && g.face < 60, 'Setting healthy boundary heals Sanity at slight Face cost!');
});

test('All 4 Collectible Endings resolve accurately (Sunset Promise, Hollow Scorer, Expelled, Grade-13 Rewind)', () => {
  const gTrue = new EightAmCampusGame('chaos', 1101);
  gTrue.bond = 72; gTrue.sanity = 60;
  gTrue.winGaokao();
  assert.equal(gTrue.ending?.id, 'sunset_promise');
  assert.equal(gTrue.ending?.isTrueEnding, true);

  const gHollow = new EightAmCampusGame('chaos', 1102);
  gHollow.bond = 18; gHollow.sanity = 60;
  gHollow.winGaokao();
  assert.equal(gHollow.ending?.id, 'hollow_top_scorer');

  const gExpelled = new EightAmCampusGame('chaos', 1103);
  gExpelled.conduct = 0; gExpelled.notesConfiscated = 2;
  gExpelled.step(0.02);
  assert.equal(gExpelled.ending?.id, 'romance_expelled');

  const gRewind = new EightAmCampusGame('chaos', 1104);
  gRewind.sanity = 0;
  gRewind.step(0.02);
  assert.equal(gRewind.ending?.id, 'grade13_tape_loop');
});
