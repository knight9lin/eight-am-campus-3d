import test from 'node:test';
import assert from 'node:assert/strict';

import { LANDMARKS, getLandmarkById, getZoneAt, isInBikeLane, resolveWorldCollision } from '../src/worldData.js';
import { AdaptiveAIDirector } from '../src/aiDirector.js';
import { EightAmCampusGame, getDailySeedNumber, formatCampusClock } from '../src/gameEngine.js';
import { CinematicDirector } from '../src/cinematics.js';
import { InteractiveTutorial, getRecommendedObjective } from '../src/tutorial.js';
import { FAMILY_MESSAGES, FamilyMessageSystem } from '../src/familyMessages.js';

test('3D campus worldData resolves all 6 high-school landmarks and ejects solid building/fountain collisions', () => {
  assert.equal(LANDMARKS.length, 6);
  for (const lm of LANDMARKS) assert.equal(getZoneAt(lm.pad.x, lm.pad.z)?.id, lm.id);
  assert.equal(isInBikeLane(13, 0), true);
  const outF = resolveWorldCollision(0, 0, 1.15);
  assert.ok(Math.hypot(outF.x, outF.z) >= 6.3);
  const outB = resolveWorldCollision(0, -40, 1.15);
  assert.ok(outB.z > -34 || outB.z < -46 || Math.abs(outB.x) > 13);
});

test('120fps delta-time physics moves student cleanly with Campus Bike toggle and Jump gravity', () => {
  const g = new EightAmCampusGame('survival', 20261222);
  g.toggleBike();
  assert.equal(g.player.onBike, true);
  g.activeKeys.add('KeyD');
  const x0 = g.player.x;
  for (let i = 0; i < 60; i++) g.step(1 / 120);
  assert.ok(g.player.x > x0 + 6.5);

  assert.equal(g.toggleBike(), false);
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
  assert.equal(g.ai.profile.dashesUsed, 1);
});

test('05:30 AM Morning Reading sprint awards streak, bonus score, and +12% Gaokao Readiness', () => {
  const g = new EightAmCampusGame('survival', 20261222);
  const exam = getLandmarkById('exam');
  g.player.x = exam.pad.x;
  g.player.z = exam.pad.z;
  g.step(0.02);
  assert.equal(g.eightAmActive, false);
  assert.equal(g.eightAmStreak, 1);
  assert.ok(g.score >= 200);
  assert.ok(g.readiness >= 12);
});

test('Collectible 3D Golden Key-Point Orbs boost Gaokao Readiness and Flow actively without boring quizzes', () => {
  const g = new EightAmCampusGame('survival', 2026);
  g.eightAmActive = false;
  g.sparks = [{ id: 500, x: g.player.x + 1.0, y: 1.5, z: g.player.z, label: 'Math Core', life: 20 }];
  g.step(0.02);
  assert.equal(g.sparks.length, 0);
  assert.equal(g.ai.profile.sparksCollected, 1);
  assert.ok(g.readiness >= 11);
});

test('Head Teacher Death Stare rewards Freeze / Fake-Studying stealth inside crimson cone', () => {
  const g = new EightAmCampusGame('survival', 303);
  g.eightAmActive = false;
  const exam = getLandmarkById('exam');
  g.player.x = exam.pad.x;
  g.player.z = exam.pad.z + 10;
  g.deathStareActive = true;
  g.deathStareTimer = 5.0;
  g.deathStareAngle = 0;
  for (let i = 0; i < 20; i++) {
    g.deathStareAngle = 0;
    g.elapsedSec = 0; // keeps Math.sin(0) = 0 pointing straight at player
    g.step(0.045);
  }
  assert.ok(g.ai.profile.stareFakeActs >= 1, 'Freezing cleanly inside Death Stare beam should award Fake-Study stealth!');
  assert.ok(g.score >= 125);
});

test('3D Perfect Parry smashes WuSan Homework Bomb with hit-stop, +8% Readiness, and lowers AI Q-value', () => {
  const g = new EightAmCampusGame('survival', 1001);
  const beforeQ = g.ai.arms.PING_SWARM.qValue;
  assert.equal(g.activateFocusShield(), true);
  g.pings.push({ id: 1, x: g.player.x + 1.5, y: 2, z: g.player.z, speed: 9, radius: 1.2, label: 'WuSan 99+', badge: 99, life: 5 });
  g.step(0.02);
  assert.equal(g.pings.length, 0);
  assert.equal(g.ai.profile.perfectParries, 1);
  assert.ok(g.hitStop > 0);
  assert.ok(g.readiness >= 8);
  assert.ok(g.ai.arms.PING_SWARM.qValue < beforeQ);
});

test('Jumping [J] over Midnight Bell Shockwave avoids Sanity loss and awards +55 style points', () => {
  const g = new EightAmCampusGame('survival', 303);
  const dorm = getLandmarkById('dorm');
  g.player.x = dorm.pad.x + 5;
  g.player.z = dorm.pad.z;
  g.player.y = 1.6;
  g.noiseWaves.push({ id: 1, x: dorm.pad.x, z: dorm.pad.z, radius: 4.5, maxRadius: 42, speed: 12, hitPlayer: false });
  const sanityBefore = g.sanity;
  g.step(0.04);
  assert.ok(g.sanity >= sanityBefore);
  assert.ok(g.score >= 55);
});

test('23:30 Sharp Dorm Lights-Out pops 3-choice No-Bathroom Flashlight Check cleanly', () => {
  const g = new EightAmCampusGame('survival', 404);
  g.eightAmActive = false;
  g.dayTimeLeft = 0.2;
  g.step(0.03);
  assert.equal(g.dormBlackout, true);
  assert.equal(g.timeOfDay, 'blackout');
  assert.equal(g.activeDilemma?.id, 'dorm_check_2330');
  assert.equal(g.activeDilemma.options.length, 3);
  assert.equal(g.resolveDilemma(0), true);
  assert.ok(g.score >= 130);
});

test('1st Canteen hot meal, South Gate Mom’s Hot Soup, and Track jog all heal high-school stats', () => {
  const g = new EightAmCampusGame('survival', 909);

  const canteen = getLandmarkById('canteen');
  g.player.x = canteen.pad.x; g.player.z = canteen.pad.z; g.currentZoneId = 'canteen'; g.energy = 30;
  assert.equal(g.triggerZoneAction(false).ok, true);
  assert.equal(g.energy, 74);

  const gate = getLandmarkById('cafe');
  g.player.x = gate.pad.x; g.player.z = gate.pad.z; g.currentZoneId = 'cafe'; g.sanity = 40; g.momSoupActive = true; g.player.actionCooldown = 0;
  assert.equal(g.triggerZoneAction(false).ok, true);
  assert.equal(g.sanity, 76);
  assert.equal(g.momSoupActive, false);

  const track = getLandmarkById('track');
  g.player.x = track.pad.x; g.player.z = track.pad.z; g.currentZoneId = 'track'; g.sanity = 50; g.player.actionCooldown = 0;
  assert.equal(g.triggerZoneAction(false).ok, true);
  assert.equal(g.sanity, 72);
});

test('Day transition pops authentic Chinese Senior High dilemma and advances Gaokao countdown', () => {
  const g = new EightAmCampusGame('survival', 555);
  g.eightAmActive = false;
  g.dayTimeLeft = 0.01;
  g.step(0.03);
  assert.equal(g.day, 2);
  assert.ok(g.activeDilemma !== null);
  assert.equal(g.resolveDilemma(0), true);
  assert.equal(g.activeDilemma, null);
});

test('Reaching 100% Gaokao Readiness at Teaching Hall rings Final Gaokao Bell for Victory', () => {
  const g = new EightAmCampusGame('survival', 888);
  const exam = getLandmarkById('exam');
  g.player.x = exam.pad.x; g.player.z = exam.pad.z; g.currentZoneId = 'exam'; g.eightAmActive = false;
  g.readiness = 100;
  assert.equal(g.triggerZoneAction(false).ok, true);
  assert.equal(g.status, 'won');
});

test('Cross-run Persistent AI Head Teacher carries damped Q-priors into Run #2', () => {
  const r1 = new EightAmCampusGame('survival', 777);
  r1.ai.recordOutcome('PING_SWARM', 0.02, 'Parried');
  r1.ai.recordOutcome('PING_SWARM', 0.02, 'Parried');
  r1.ai.recordOutcome('FLASH_BAIT', 0.96, 'Fell for Fake PE');
  const mem = r1.ai.exportMemory(null, r1);

  const r2 = new EightAmCampusGame('survival', 778, mem);
  assert.equal(r2.ai.nemesisLevel, 2);
  assert.ok(r2.ai.arms.PING_SWARM.qValue < 0.5);
  assert.ok(r2.ai.arms.FLASH_BAIT.qValue > 0.5);
});

test('Daily Seed Mode produces identical deterministic runs & clock formats 05:30 cleanly', () => {
  const seed = getDailySeedNumber(new Date('2026-12-22T07:10:00Z'));
  assert.equal(seed, 20261222);
  const g1 = new EightAmCampusGame('daily', seed);
  const g2 = new EightAmCampusGame('daily', seed);
  for (let i = 0; i < 160; i++) { g1.step(0.03); g2.step(0.03); }
  assert.equal(g1.ai.lastDecision.armId, g2.ai.lastDecision.armId);
  assert.equal(formatCampusClock(5.5), '05:30');
});

test('Interactive 4-Step Guided Tutorial advances cleanly through Roll-Call, Golden Orb, Parry & Confirm', () => {
  const g = new EightAmCampusGame('survival', 2026);
  const tut = new InteractiveTutorial();
  tut.start(g);
  assert.equal(tut.active, true);
  assert.equal(tut.getCurrentStep().id, 'move_rollcall');
  assert.equal(getRecommendedObjective(g, tut).zoneId, 'exam');

  // Step 1 -> Step 2 (enter Teaching Hall)
  const exam = getLandmarkById('exam');
  g.player.x = exam.pad.x; g.player.z = exam.pad.z;
  g.step(0.02);
  tut.update(0.02, g);
  assert.equal(tut.getCurrentStep().id, 'grab_spark');

  // Step 2 -> Step 3 (collect Golden Key-Point orb)
  g.player.x = g.sparks[0].x; g.player.z = g.sparks[0].z;
  g.step(0.02);
  tut.update(0.02, g);
  assert.equal(tut.getCurrentStep().id, 'parry_homework');

  // Step 3 -> Step 4 (press SPACE to parry slow practice orb)
  tut.update(0.02, g);
  assert.equal(g.pings.length, 1);
  g.pings[0].x = g.player.x + 2.0; g.pings[0].z = g.player.z;
  g.activateFocusShield();
  tut.update(0.02, g);
  assert.equal(tut.getCurrentStep().id, 'gaokao_rules');

  // Confirm final summary
  assert.equal(tut.confirmFinalStep(g), true);
  assert.equal(tut.active, false);
});

test('3D Opening Cinematic transitions from Shinkai Japanese anime fake-out to 05:30 Chinese Senior High slam & handoff', () => {
  const g = new EightAmCampusGame('survival', 2026);
  const cine = new CinematicDirector();
  let finished = false;
  assert.equal(cine.start('intro', g, () => { finished = true; }), true);
  assert.deepEqual(cine.consumeAudioEvents(), ['intro_anime']);
  assert.equal(cine.step(0.05, g).sky, 'day');

  for (let i = 0; i < 88; i++) cine.step(0.05, g);
  const fSlam = cine.getFrame(g);
  assert.equal(fSlam.sky, 'morning_rush');
  assert.equal(fSlam.ui.mode, 'slam');
  assert.equal(fSlam.effects.deathStare, true);
  assert.ok(cine.consumeAudioEvents().includes('intro_slam'));

  for (let i = 0; i < 130; i++) cine.step(0.05, g);
  assert.equal(cine.active, false);
  assert.equal(finished, true);
});

test('3D Gaokao Sunset Graduation Finale enables swirling draft-paper confetti and Thank-You Credits', () => {
  const g = new EightAmCampusGame('survival', 2026);
  g.score = 2480;
  const cine = new CinematicDirector();
  assert.equal(cine.start('outro_win', g), true);
  const fEarly = cine.step(0.05, g);
  assert.equal(fEarly.sky, 'sunset');
  assert.equal(fEarly.effects.paperConfetti, true);
  assert.equal(fEarly.actor.chapter, 1, 'Stays in iconic Chinese blue-white high school uniform!');

  for (let i = 0; i < 150; i++) cine.step(0.05, g);
  const fCred = cine.getFrame(g);
  assert.equal(fCred.ui.showCreditsCard, true);
  assert.equal(fCred.ui.creditsStats.score, 2480);
});

test('Conduct 0, Exhaustion, and Burnout end cleanly with coping debrief', () => {
  const g = new EightAmCampusGame('survival', 123);
  g.conduct = 0;
  g.step(0.02);
  assert.equal(g.status, 'lost');
  assert.match(g.lossReason, /PARENTS/);
  assert.ok(g.ai.generateCopingDebrief(g).insights.length >= 4);
});

test('Family & Teacher WeChat Pressure System contains 40+ authentic Chinese quotes and fires on idle/cooldown', () => {
  assert.ok(FAMILY_MESSAGES.length >= 40, 'Should carry 40+ distinct Chinese parent/teacher/relative/PA pressure quotes');
  const g = new EightAmCampusGame('survival', 2026);
  const fm = new FamilyMessageSystem(() => 0.25);
  fm.cooldown = 0;
  const sanity0 = g.sanity;
  // Simulate standing still (idle) for 1.6s -> triggers WeChat notification!
  for (let i = 0; i < 35; i++) fm.update(0.05, g, false);
  assert.equal(fm.stack.length, 1);
  assert.ok(g.sanity < sanity0, 'Receiving family pressure message should drain Sanity');
  assert.ok(g.audioEvents.includes('wechat'));

  // Replying with [G] converts guilt/pressure into Gaokao Readiness + Speed Boost!
  const ready0 = g.readiness;
  assert.equal(fm.replyActive(g), true);
  assert.equal(fm.stack.length, 0);
  assert.ok(g.readiness > ready0);
  assert.ok(g.player.speedBoostTime > 0);
});

test('3 stacked unread Family/Teacher WeChat messages trigger Mental Overload Sanity drain', () => {
  const g = new EightAmCampusGame('survival', 2026);
  const fm = new FamilyMessageSystem(() => 0.1);
  fm.triggerMessage(g, 'idle');
  fm.triggerMessage(g, 'cooldown');
  fm.triggerMessage(g, 'idle');
  assert.equal(fm.stack.length, 3);
  const sBefore = g.sanity;
  fm.update(1.0, g, false);
  assert.ok(g.sanity < sBefore, '3 stacked unread pressure notifications should continuously drain Sanity');
});
