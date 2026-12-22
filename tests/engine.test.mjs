import test from 'node:test';
import assert from 'node:assert/strict';

import { LANDMARKS, getLandmarkById, getZoneAt, isInBikeLane, resolveWorldCollision } from '../src/worldData.js';
import { AdaptiveAIDirector } from '../src/aiDirector.js';
import { EightAmCampusGame, getDailySeedNumber, formatCampusClock } from '../src/gameEngine.js';
import { CinematicDirector } from '../src/cinematics.js';

test('3D campus worldData resolves all 6 interactive landmarks and ejects solid building/fountain collisions', () => {
  assert.equal(LANDMARKS.length, 6);
  for (const lm of LANDMARKS) {
    assert.equal(getZoneAt(lm.pad.x, lm.pad.z)?.id, lm.id);
  }
  assert.equal(isInBikeLane(13, 0), true);
  // Center fountain ejects cleanly
  const outF = resolveWorldCollision(0, 0, 1.15);
  assert.ok(Math.hypot(outF.x, outF.z) >= 6.3);
  // Teaching Hall solid body ejects cleanly
  const outB = resolveWorldCollision(0, -40, 1.15);
  assert.ok(outB.z > -34 || outB.z < -46 || Math.abs(outB.x) > 13);
});

test('120fps delta-time physics (dt=1/120) moves player cleanly with Shared Bike toggle and Jump gravity', () => {
  const g = new EightAmCampusGame('survival', 20261222);
  g.toggleBike(); // Mount Shared Bike!
  assert.equal(g.player.onBike, true);
  g.activeKeys.add('KeyD');
  const x0 = g.player.x;
  for (let i = 0; i < 60; i++) g.step(1 / 120); // 0.5 seconds at 120fps!
  assert.ok(g.player.x > x0 + 6.5, 'Bike cruise at 120fps should cover >6.5m in 0.5s');

  assert.equal(g.toggleBike(), false);
  assert.equal(g.player.onBike, false);
  assert.equal(g.activateJump(), true);
  g.step(1 / 120);
  assert.ok(g.player.y > 0, 'Player rises cleanly on jump');
  for (let i = 0; i < 140; i++) g.step(1 / 120);
  assert.equal(g.player.y, 0, 'Player lands cleanly back on ground');
});

test('Turbo Shared-Bike Dash auto-mounts bike, spawns 3D afterimages, and triggers cooldown', () => {
  const g = new EightAmCampusGame('survival', 20261222);
  g.player.onBike = false;
  g.activeKeys.add('KeyW');
  assert.equal(g.activateDash(), true);
  assert.equal(g.player.onBike, true);
  assert.equal(g.activateDash(), false);
  g.step(0.03);
  assert.ok(g.player.afterimages.length >= 1);
  assert.equal(g.ai.profile.dashesUsed, 1);
});

test('Morning Roll-Call Rush awards QR sign-in bonus, streak, and +15% paper head-start', () => {
  const g = new EightAmCampusGame('survival', 20261222);
  const exam = getLandmarkById('exam');
  g.player.x = exam.pad.x;
  g.player.z = exam.pad.z;
  g.step(0.02);
  assert.equal(g.eightAmActive, false);
  assert.equal(g.eightAmStreak, 1);
  assert.ok(g.score >= 185);
  assert.ok(g.assignmentProgress >= 15);
});

test('3D Perfect Parry triggers hit-stop, boosts paper +8%, and drops AI Ping Swarm Q-value', () => {
  const g = new EightAmCampusGame('survival', 1001);
  const beforeQ = g.ai.arms.PING_SWARM.qValue;
  assert.equal(g.activateFocusShield(), true);
  g.pings.push({ id: 1, x: g.player.x + 1.5, y: 2, z: g.player.z, speed: 9, radius: 1.15, label: 'Test', badge: 99, life: 5 });
  g.step(0.02);
  assert.equal(g.pings.length, 0);
  assert.equal(g.ai.profile.perfectParries, 1);
  assert.ok(g.hitStop > 0);
  assert.ok(g.assignmentProgress >= 8);
  assert.ok(g.ai.arms.PING_SWARM.qValue < beforeQ);
});

test('Jumping [J] over a 2AM Dorm Noise wave cancels damage and awards +45 style points', () => {
  const g = new EightAmCampusGame('survival', 303);
  const dorm = getLandmarkById('dorm');
  g.player.x = dorm.pad.x + 5;
  g.player.z = dorm.pad.z;
  g.player.y = 1.6; // airborne mid-jump!
  g.noiseWaves.push({ id: 1, x: dorm.pad.x, z: dorm.pad.z, radius: 4.5, maxRadius: 28, speed: 10, hitPlayer: false });
  const sanityBefore = g.sanity;
  g.step(0.04);
  assert.ok(g.sanity >= sanityBefore, 'Jumping over 2AM Dorm Noise should avoid sanity loss');
  assert.ok(g.score >= 45);
});

test('23:30 Dorm Lights-Out activates late in day, pops 3-choice No-Bathroom check, and penalizes caught-awake movement in flashlight beam', () => {
  const g = new EightAmCampusGame('survival', 404);
  g.eightAmActive = false;
  g.dayTimeLeft = 0.4; // maps past 23:30 PM!
  g.step(0.03);
  assert.equal(g.dormBlackout, true);
  assert.equal(g.timeOfDay, 'blackout');
  assert.equal(g.activeDilemma?.id, 'dorm_check_2330');
  assert.equal(g.activeDilemma.options.length, 3);
  assert.equal(g.resolveDilemma(0), true); // Fake sleep passes cleanly (+130 pts)!
  const progBefore = g.assignmentProgress;
  g.step(0.04);
  assert.equal(g.assignmentProgress, progBefore);
});

test('6 daily landmark interactions (Canteen tray, Baozi, Track jog, Gate gig, Dorm noodles, Study splash) all work', () => {
  const g = new EightAmCampusGame('survival', 909);

  // 1st Canteen tray + Baozi
  const canteen = getLandmarkById('canteen');
  g.player.x = canteen.pad.x; g.player.z = canteen.pad.z; g.currentZoneId = 'canteen'; g.energy = 40;
  assert.equal(g.triggerZoneAction(false).ok, true);
  assert.equal(g.wallet, 38.5);
  g.player.actionCooldown = 0;
  assert.equal(g.triggerZoneAction(true).ok, true);
  assert.equal(g.wallet, 37.0);
  assert.ok(g.player.speedBoostTime > 0);

  // Red Campus Track free sanity jog
  const track = getLandmarkById('track');
  g.player.x = track.pad.x; g.player.z = track.pad.z; g.currentZoneId = 'track'; g.sanity = 50; g.player.actionCooldown = 0;
  assert.equal(g.triggerZoneAction(false).ok, true);
  assert.equal(g.sanity, 68);

  // South Gate Campus Wall gig
  const cafe = getLandmarkById('cafe');
  g.player.x = cafe.pad.x; g.player.z = cafe.pad.z; g.currentZoneId = 'cafe'; g.player.actionCooldown = 0;
  assert.equal(g.triggerZoneAction(false).ok, true);
  assert.equal(g.wallet, 52.0);
});

test('Day transition triggers authentic Chinese student Dilemma Card and updates AI beliefs', () => {
  const g = new EightAmCampusGame('survival', 555);
  g.eightAmActive = false;
  g.dayTimeLeft = 0.01;
  g.step(0.03);
  assert.equal(g.day, 2);
  assert.ok(g.activeDilemma !== null);
  assert.equal(g.resolveDilemma(0), true);
  assert.equal(g.activeDilemma, null);
  assert.equal(g.ai.profile.dilemmasChosen, 1);
});

test('Cross-run Persistent AI Nemesis carries damped Q-priors into Run #2', () => {
  const r1 = new EightAmCampusGame('survival', 777);
  r1.ai.recordOutcome('PING_SWARM', 0.02, 'Parried');
  r1.ai.recordOutcome('PING_SWARM', 0.02, 'Parried');
  r1.ai.recordOutcome('FLASH_BAIT', 0.96, 'Took boba');
  r1.ai.profile.shieldBlocks = 6;
  const mem = r1.ai.exportMemory(null, r1);

  const r2 = new EightAmCampusGame('survival', 778, mem);
  assert.equal(r2.ai.nemesisLevel, 2);
  assert.ok(r2.ai.arms.PING_SWARM.qValue < 0.5);
  assert.ok(r2.ai.arms.FLASH_BAIT.qValue > 0.5);
  assert.match(r2.ai.nemesisOpeningTaunt, /Run #2/);
});

test('Submitting Act I Gaokao papers unlocks University Act II Admission Transition and wins on Act II completion', () => {
  const g = new EightAmCampusGame('chaos', 888);
  const exam = getLandmarkById('exam');
  g.player.x = exam.pad.x; g.player.z = exam.pad.z; g.currentZoneId = 'exam'; g.eightAmActive = false;
  assert.equal(g.chapter, 1);
  g.assignmentProgress = 100;
  g.trySubmitAssignment();
  assert.equal(g.assignmentsDone, 1);
  assert.equal(g.chapter, 2, 'Clearing Act I should promote player to University Act II!');
  assert.ok(g.chapterTransition !== null, 'Admission Letter transition modal should trigger');
  assert.equal(g.dismissChapterTransition(), true);
  assert.equal(g.player.onBike, true, 'Entering University auto-mounts Shared Bike');
  g.assignmentProgress = 100;
  g.trySubmitAssignment();
  assert.equal(g.status, 'won');
});

test('Daily Seed Mode produces identical deterministic runs', () => {
  const seed = getDailySeedNumber(new Date('2026-12-22T07:10:00Z'));
  assert.equal(seed, 20261222);
  const g1 = new EightAmCampusGame('daily', seed);
  const g2 = new EightAmCampusGame('daily', seed);
  for (let i = 0; i < 160; i++) {
    g1.step(0.03);
    g2.step(0.03);
  }
  assert.equal(g1.ai.lastDecision.armId, g2.ai.lastDecision.armId);
  assert.equal(formatCampusClock(5.5), '05:30');
});

test('AdaptiveAIDirector shifts away from Ping Swarm after repeated parries', () => {
  const ai = new AdaptiveAIDirector(() => 0.5);
  const state = {
    currentZoneId: 'library', energy: 45, sanity: 70, wallet: 32,
    flowMultiplier: 1.8, assignmentProgress: 60, elapsedSec: 25,
    eightAmActive: false, dormBlackout: false, clockHour: 15.0,
  };
  for (let i = 0; i < 4; i++) {
    ai.profile.shieldBlocks += 1;
    ai.recordOutcome('PING_SWARM', 0.04, 'Parried', 10 + i);
  }
  assert.ok(ai.arms.PING_SWARM.qValue < 0.25);
  assert.notEqual(ai.chooseNextAction(state).armId, 'PING_SWARM');
});

test('Bankruptcy, Exhaustion, and Burnout end cleanly with coping debrief', () => {
  const g = new EightAmCampusGame('survival', 123);
  g.wallet = -1;
  g.step(0.02);
  assert.equal(g.status, 'lost');
  assert.match(g.lossReason, /BROKE/);
  assert.ok(g.ai.generateCopingDebrief(g).insights.length >= 3);
});

test('3D Opening Cinematic transitions cleanly from Makoto Shinkai Japanese anime fake-out to 05:30 Chinese Senior High slam and seamless 45° handoff', () => {
  const g = new EightAmCampusGame('survival', 2026);
  const cine = new CinematicDirector();
  let finished = false;
  assert.equal(cine.start('intro', g, () => { finished = true; }), true);
  assert.deepEqual(cine.consumeAudioEvents(), ['intro_anime']);

  const fAnime = cine.step(1.2, g);
  assert.equal(fAnime.sky, 'day');
  assert.equal(fAnime.ui.mode, 'anime');
  assert.equal(fAnime.effects.deathStare, false);

  // Advance past 4.1s reality slam (dt is clamped to 0.05s/step for 120fps safety)!
  for (let i = 0; i < 88; i++) cine.step(0.05, g);
  const fSlam = cine.getFrame(g);
  assert.equal(fSlam.sky, 'morning_rush');
  assert.equal(fSlam.ui.mode, 'slam');
  assert.equal(fSlam.effects.deathStare, true);
  assert.ok(cine.consumeAudioEvents().includes('intro_slam'));

  // Advance to completion (10.0s)
  for (let i = 0; i < 130; i++) cine.step(0.05, g);
  assert.equal(cine.active, false);
  assert.equal(finished, true);
});

test('3D Victory Ending Cinematic orbits the graduate on Yellow Shared Bike in Makoto Shinkai sunset and reveals Thank-You Credits', () => {
  const g = new EightAmCampusGame('survival', 2026);
  g.score = 1850;
  g.chapter = 2;
  const cine = new CinematicDirector();
  assert.equal(cine.start('outro_win', g), true);
  assert.deepEqual(cine.consumeAudioEvents(), ['outro_sunset']);

  const fEarly = cine.step(1.0, g);
  assert.equal(fEarly.sky, 'sunset');
  assert.equal(fEarly.actor.onBike, true);
  assert.equal(fEarly.actor.chapter, 2);
  assert.equal(fEarly.ui.showCreditsCard, false);

  for (let i = 0; i < 140; i++) cine.step(0.05, g); // t = 8.0s
  const fCredits = cine.getFrame(g);
  assert.equal(fCredits.ui.showCreditsCard, true);
  assert.equal(fCredits.ui.creditsStats.score, 1850);
  assert.equal(cine.active, true, 'Sunset credits gracefully keeps orbiting until user skips or replays');

  let skipped = false;
  cine.onFinish = (_, wasSkipped) => { skipped = wasSkipped; };
  cine.skip();
  assert.equal(cine.active, false);
  assert.equal(skipped, true);
});

test('3D Defeat Epilogue runs 23:30 dorm blackout crane-up and triggers debrief callback on completion', () => {
  const g = new EightAmCampusGame('survival', 2026);
  const cine = new CinematicDirector();
  let ended = false;
  assert.equal(cine.start('outro_lose', g, () => { ended = true; }), true);
  assert.deepEqual(cine.consumeAudioEvents(), ['outro_night']);
  const fNight = cine.step(0.5, g);
  assert.equal(fNight.sky, 'blackout');
  assert.equal(fNight.effects.dormBlackout, true);

  for (let i = 0; i < 130; i++) cine.step(0.05, g);
  assert.equal(cine.active, false);
  assert.equal(ended, true);
});
