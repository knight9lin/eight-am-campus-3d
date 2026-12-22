import { EightAmCampusGame } from './gameEngine.js';
import { CampusScene3D } from './scene3d.js';
import { LANDMARKS, WORLD_HALF, getLandmarkById } from './worldData.js';
import { soundEngine } from './audio.js';
import { FREE_LLM_PROVIDERS, generateLiveLlmDilemma } from './llmDirector.js';
import { loadNemesisMemory, saveNemesisMemory, clearNemesisMemory } from './aiDirector.js';
import { CinematicDirector } from './cinematics.js';
import { InteractiveTutorial, getRecommendedObjective } from './tutorial.js';
import { FamilyMessageSystem } from './familyMessages.js';

const STORAGE_KEY = 'gaokao_0530_best_v2';

const els = {
  sceneCanvas: document.getElementById('sceneCanvas'),
  screenFlash: document.getElementById('screenFlash'),
  floaterLayer: document.getElementById('floaterLayer'),
  actBadge: document.getElementById('actBadge'),
  fpsBadge: document.getElementById('fpsBadge'),
  walletRow: document.getElementById('walletRow'),
  walletVal: document.getElementById('walletVal'),
  walletBar: document.getElementById('walletBar'),
  energyRow: document.getElementById('energyRow'),
  energyVal: document.getElementById('energyVal'),
  energyBar: document.getElementById('energyBar'),
  sanityRow: document.getElementById('sanityRow'),
  sanityVal: document.getElementById('sanityVal'),
  sanityBar: document.getElementById('sanityBar'),
  clockCard: document.getElementById('clockCard'),
  dayLabel: document.getElementById('dayLabel'),
  clockVal: document.getElementById('clockVal'),
  scoreChip: document.getElementById('scoreChip'),
  paperBarFill: document.getElementById('paperBarFill'),
  paperBarText: document.getElementById('paperBarText'),
  goalPill: document.getElementById('goalPill'),
  toastBar: document.getElementById('toastBar'),
  tutorialCard: document.getElementById('tutorialCard'),
  tutBadge: document.getElementById('tutBadge'),
  tutSkipBtn: document.getElementById('tutSkipBtn'),
  tutTitle: document.getElementById('tutTitle'),
  tutCn: document.getElementById('tutCn'),
  tutEn: document.getElementById('tutEn'),
  tutKey: document.getElementById('tutKey'),
  tutNextBtn: document.getElementById('tutNextBtn'),
  toggleAiBtn: document.getElementById('toggleAiBtn'),
  aiBody: document.getElementById('aiBody'),
  nemesisLvBadge: document.getElementById('nemesisLvBadge'),
  aiPullsBadge: document.getElementById('aiPullsBadge'),
  resetMemBtn: document.getElementById('resetMemBtn'),
  weaknessVal: document.getElementById('weaknessVal'),
  aiReasonVal: document.getElementById('aiReasonVal'),
  aiSparkline: document.getElementById('aiSparkline'),
  ucbReadout: document.getElementById('ucbReadout'),
  armsList: document.getElementById('armsList'),
  llmProvider: document.getElementById('llmProvider'),
  llmModel: document.getElementById('llmModel'),
  llmKey: document.getElementById('llmKey'),
  llmTwistBtn: document.getElementById('llmTwistBtn'),
  llmStatus: document.getElementById('llmStatus'),
  radarCanvas: document.getElementById('radarCanvas'),
  zoneLabel: document.getElementById('zoneLabel'),
  modeBtns: document.querySelectorAll('[data-mode]'),
  camBtn: document.getElementById('camBtn'),
  muteBtn: document.getElementById('muteBtn'),
  tutorialBtn: document.getElementById('tutorialBtn'),
  replayIntroBtn: document.getElementById('replayIntroBtn'),
  restartBtn: document.getElementById('restartBtn'),
  bikeBtn: document.getElementById('bikeBtn'),
  dashBtn: document.getElementById('dashBtn'),
  shieldBtn: document.getElementById('shieldBtn'),
  jumpBtn: document.getElementById('jumpBtn'),
  zoneActionBtn: document.getElementById('zoneActionBtn'),
  altActionBtn: document.getElementById('altActionBtn'),
  swatBtn: document.getElementById('swatBtn'),
  startOverlay: document.getElementById('startOverlay'),
  playNowBtn: document.getElementById('playNowBtn'),
  skipToPlayBtn: document.getElementById('skipToPlayBtn'),
  directPlayBtn: document.getElementById('directPlayBtn'),
  dilemmaOverlay: document.getElementById('dilemmaOverlay'),
  dilemmaBadge: document.getElementById('dilemmaBadge'),
  dilemmaCn: document.getElementById('dilemmaCn'),
  dilemmaTitle: document.getElementById('dilemmaTitle'),
  dilemmaPrompt: document.getElementById('dilemmaPrompt'),
  dilemmaOptions: document.getElementById('dilemmaOptions'),
  endOverlay: document.getElementById('endOverlay'),
  endPill: document.getElementById('endPill'),
  endNemesisTag: document.getElementById('endNemesisTag'),
  endTitle: document.getElementById('endTitle'),
  endReason: document.getElementById('endReason'),
  archetypeBadge: document.getElementById('archetypeBadge'),
  debriefList: document.getElementById('debriefList'),
  playAgainBtn: document.getElementById('playAgainBtn'),
  watchCreditsBtn: document.getElementById('watchCreditsBtn'),
  tryChaosBtn: document.getElementById('tryChaosBtn'),
  cinemaLayer: document.getElementById('cinemaLayer'),
  cineStamp: document.getElementById('cineStamp'),
  cineEyebrow: document.getElementById('cineEyebrow'),
  cineSkipBtn: document.getElementById('cineSkipBtn'),
  cineSlamBox: document.getElementById('cineSlamBox'),
  cineSlamClock: document.getElementById('cineSlamClock'),
  cineSlamTitle: document.getElementById('cineSlamTitle'),
  cineSlamSub: document.getElementById('cineSlamSub'),
  cineCreditsBox: document.getElementById('cineCreditsBox'),
  cineCreditsStats: document.getElementById('cineCreditsStats'),
  cineDebriefBtn: document.getElementById('cineDebriefBtn'),
  cineReplayBtn: document.getElementById('cineReplayBtn'),
  cineSubs: document.getElementById('cineSubs'),
  cineSubEn: document.getElementById('cineSubEn'),
  cineSubCn: document.getElementById('cineSubCn'),
  cineProgressFill: document.getElementById('cineProgressFill'),
  familyStack: document.getElementById('familyStack'),
  fatigueVignette: document.getElementById('fatigueVignette'),
};

const radarCtx = els.radarCanvas.getContext('2d');
const scene3d = new CampusScene3D(els.sceneCanvas);
const cinematic = new CinematicDirector();
const tutorial = new InteractiveTutorial();
const familyMsgs = new FamilyMessageSystem();
let lastFamilySig = '';

let currentMode = 'survival';
let game = new EightAmCampusGame(currentMode, null, loadNemesisMemory());
let started = false;
let endShown = false;
let endOutcomeHandled = false;
let lastDilemmaId = null;
let lastFrameTs = performance.now();
let hudSyncTimer = 0;

let fpsFrames = 0;
let fpsAccum = 0;
let displayedFps = 120;

function loadBestScores() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
}
function saveBestScore(modeId, score) {
  const bests = loadBestScores();
  if (score > (bests[modeId] || 0)) {
    bests[modeId] = score;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bests)); } catch {}
  }
  return bests[modeId] || 0;
}

function esc(str) {
  return String(str ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function syncCinemaOverlay(frame) {
  if (!frame || !frame.active) {
    document.body.classList.remove('in-cinema');
    els.cinemaLayer.classList.add('hidden');
    els.cineSlamBox.classList.add('hidden');
    els.cineCreditsBox.classList.add('hidden');
    return;
  }
  document.body.classList.add('in-cinema');
  els.cinemaLayer.className = `cinema-layer mode-${frame.ui.mode}`;
  els.cineStamp.textContent = frame.ui.stamp || '高三3D';
  els.cineEyebrow.textContent = frame.ui.eyebrow || '';
  els.cineProgressFill.style.width = `${Math.round(frame.progress * 100)}%`;

  const isSlam = frame.ui.mode === 'slam';
  els.cineSlamBox.classList.toggle('hidden', !isSlam);
  if (isSlam) {
    els.cineSlamClock.textContent = frame.ui.slamClock;
    els.cineSlamTitle.textContent = frame.ui.slamTitle;
    els.cineSlamSub.textContent = frame.ui.slamSub;
  }

  const showCredits = Boolean(frame.ui.showCreditsCard);
  els.cineCreditsBox.classList.toggle('hidden', !showCredits);
  if (showCredits && frame.ui.creditsStats) {
    const st = frame.ui.creditsStats;
    els.cineCreditsStats.textContent = `SCORE ${st.score} · CONDUCT ${st.conduct}/100 · ✨${st.sparks} KEY-POINTS · 🔥${st.streak}× 05:30 BELLS`;
  }

  const hasSub = Boolean(frame.ui.enLine || frame.ui.cnLine);
  els.cineSubs.classList.toggle('hidden', !hasSub || showCredits);
  if (hasSub) {
    els.cineSubEn.textContent = frame.ui.enLine || '';
    els.cineSubCn.textContent = frame.ui.cnLine || '';
  }
}

function showDebriefModal() {
  if (!endShown) {
    endShown = true;
    const savedBest = saveBestScore(currentMode, game.score);
    const prevMem = loadNemesisMemory();
    const nextMem = game.ai.exportMemory(prevMem, game);
    saveNemesisMemory(nextMem);
    const debrief = game.ai.generateCopingDebrief(game);

    els.endPill.textContent = game.status === 'won' ? '🔔 GAOKAO SURVIVED!' : 'RUN ENDED · 05:30 AGAIN TOMORROW';
    els.endNemesisTag.textContent = `AI HEAD TEACHER → LV.${Math.min(9, nextMem.runsPlayed + 1)}`;
    els.endTitle.textContent = game.status === 'won'
      ? `Gaokao Cleared! Score ${game.score} (Best: ${savedBest})`
      : `Day ${game.day}/${game.mode.totalDays} · Score ${game.score}`;
    els.endReason.textContent = game.status === 'won'
      ? `You endured 05:30 AM bells, Head Teacher Death Stares, and 23:30 dorm blackouts with ${Math.round(game.conduct)}/100 Conduct & ${game.eightAmStreak}× Morning Streak!`
      : game.lossReason;
    els.archetypeBadge.textContent = debrief.archetype;
    els.debriefList.innerHTML = debrief.insights.map(line => `<li>${esc(line)}</li>`).join('');
  }
  els.endOverlay.classList.remove('hidden');
}

function playCinematic(type, onDone = null) {
  soundEngine.unlock();
  els.startOverlay.classList.add('hidden');
  els.endOverlay.classList.add('hidden');
  els.dilemmaOverlay.classList.add('hidden');
  cinematic.start(type, game, (finishedType, wasSkipped) => {
    syncCinemaOverlay(null);
    if (typeof onDone === 'function') onDone(finishedType, wasSkipped);
  });
  syncCinemaOverlay(cinematic.getFrame(game));
}

function startRun(modeId = currentMode, autoStart = true, seed = null, withIntro = false, withTutorial = false) {
  currentMode = modeId;
  cinematic.active = false;
  cinematic.type = null;
  syncCinemaOverlay(null);
  game = new EightAmCampusGame(modeId, seed, loadNemesisMemory());
  tutorial.active = false;
  familyMsgs.reset();
  lastFamilySig = '';
  els.familyStack.innerHTML = '';
  els.fatigueVignette.className = 'fatigue-vignette';
  started = withIntro ? false : autoStart;
  endShown = false;
  endOutcomeHandled = false;
  lastDilemmaId = null;
  els.modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === modeId));
  els.startOverlay.classList.toggle('hidden', autoStart || withIntro);
  els.dilemmaOverlay.classList.add('hidden');
  els.endOverlay.classList.add('hidden');

  if (withTutorial && !withIntro) {
    tutorial.start(game);
  }
  syncHud();

  if (withIntro) {
    playCinematic('intro', () => {
      started = true;
      if (withTutorial) tutorial.start(game);
      soundEngine.play('bell');
      syncHud();
    });
  }
}

function renderSparkline(history) {
  const w = 300;
  const h = 54;
  const padL = 22;
  const padR = 6;
  const padY = 5;
  const series = [
    { key: 'PING_SWARM', color: '#ff3b5c', offset: -1.6 },
    { key: 'FLASH_BAIT', color: '#ffb800', offset: -0.5 },
    { key: 'HALLWAY_CHATTER', color: '#fb923c', offset: 0.5 },
    { key: 'GROUP_FREELOADER', color: '#a78bfa', offset: 1.6 },
  ];
  const yFor = (val) => h - padY - val * (h - padY * 2);
  let svg = '';
  for (const tick of [1.0, 0.5, 0.0]) {
    const ty = yFor(tick);
    svg += `<line x1="${padL}" y1="${ty.toFixed(1)}" x2="${w - padR}" y2="${ty.toFixed(1)}" stroke="rgba(148,163,184,0.22)" stroke-dasharray="3 3" stroke-width="1"/>`;
    svg += `<text x="2" y="${(ty + 3).toFixed(1)}" fill="#64748b" font-size="8" font-family="Consolas,monospace">${tick.toFixed(1)}</text>`;
  }
  const pts = history.length >= 2 ? history : [...history, ...history];
  const n = Math.max(2, pts.length);
  for (const s of series) {
    const coords = pts.map((snap, idx) => {
      const x = padL + (idx / (n - 1)) * (w - padL - padR);
      const q = Math.max(0.04, Math.min(0.96, snap[s.key] ?? 0.5));
      const y = yFor(q) + (Math.abs(q - 0.5) < 0.01 ? s.offset : 0);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    svg += `<polyline fill="none" stroke="${s.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" points="${coords.join(' ')}" />`;
    const last = coords[coords.length - 1].split(',');
    svg += `<circle cx="${last[0]}" cy="${last[1]}" r="2.8" fill="${s.color}" stroke="#0b0d17" stroke-width="1" />`;
  }
  els.aiSparkline.innerHTML = svg;
}

function drawMiniRadar() {
  const w = els.radarCanvas.width;
  const h = els.radarCanvas.height;
  const mapX = (wx) => ((wx + WORLD_HALF) / (WORLD_HALF * 2)) * (w - 14) + 7;
  const mapZ = (wz) => ((wz + WORLD_HALF) / (WORLD_HALF * 2)) * (h - 14) + 7;

  radarCtx.clearRect(0, 0, w, h);
  radarCtx.fillStyle = '#0c1926';
  radarCtx.fillRect(0, 0, w, h);

  radarCtx.beginPath();
  radarCtx.arc(w / 2, h / 2, 16, 0, Math.PI * 2);
  radarCtx.strokeStyle = 'rgba(255, 184, 0, 0.45)';
  radarCtx.lineWidth = 3;
  radarCtx.stroke();

  for (const lm of LANDMARKS) {
    const rx = mapX(lm.pad.x);
    const rz = mapZ(lm.pad.z);
    radarCtx.fillStyle = lm.accent;
    radarCtx.fillRect(rx - 7, rz - 4.5, 14, 9);
    if ((lm.id === 'exam' && (game.eightAmActive || game.readiness >= 100)) || (lm.id === 'cafe' && game.momSoupActive)) {
      radarCtx.beginPath();
      radarCtx.arc(rx, rz, 8 + Math.sin(game.elapsedSec * 9) * 2.5, 0, Math.PI * 2);
      radarCtx.strokeStyle = lm.id === 'cafe' ? '#ff4d8d' : (game.readiness >= 100 ? '#10f5b2' : '#ff3b5c');
      radarCtx.lineWidth = 2;
      radarCtx.stroke();
    }
  }

  // Golden Key-Point Orbs on radar!
  radarCtx.fillStyle = '#fde047';
  for (const sp of (game.sparks || [])) {
    radarCtx.beginPath();
    radarCtx.arc(mapX(sp.x), mapZ(sp.z), 3.4, 0, Math.PI * 2);
    radarCtx.fill();
  }
  radarCtx.fillStyle = '#ff3b5c';
  for (const p of game.pings) {
    radarCtx.beginPath();
    radarCtx.arc(mapX(p.x), mapZ(p.z), 2.5, 0, Math.PI * 2);
    radarCtx.fill();
  }

  const px = mapX(game.player.x);
  const pz = mapZ(game.player.z);
  radarCtx.save();
  radarCtx.translate(px, pz);
  radarCtx.rotate(-game.player.yaw + Math.PI);
  radarCtx.fillStyle = '#ffffff';
  radarCtx.beginPath();
  radarCtx.moveTo(0, -6);
  radarCtx.lineTo(4.2, 4.5);
  radarCtx.lineTo(0, 2);
  radarCtx.lineTo(-4.2, 4.5);
  radarCtx.closePath();
  radarCtx.fill();
  radarCtx.restore();
}

function renderProjectedFloaters() {
  if (!game.floaters.length) {
    if (els.floaterLayer.childElementCount > 0) els.floaterLayer.innerHTML = '';
    return;
  }
  els.floaterLayer.innerHTML = game.floaters.map((fl, idx) => {
    const p = scene3d.projectWorldToScreen(fl.x, fl.y, fl.z);
    if (!p.visible) return '';
    const op = Math.max(0, Math.min(1, fl.life / fl.maxLife));
    const clampedX = Math.max(110, Math.min(window.innerWidth - 110, p.x));
    const clampedY = Math.max(105, Math.min(window.innerHeight - 115, p.y - idx * 22));
    return `<div class="floater-tag" style="left:${clampedX.toFixed(0)}px;top:${clampedY.toFixed(0)}px;color:${fl.color};opacity:${op.toFixed(2)}">${esc(fl.text)}</div>`;
  }).join('');
}

function syncOverlays() {
  const d = game.activeDilemma;
  if (!d) {
    els.dilemmaOverlay.classList.add('hidden');
    lastDilemmaId = null;
  } else if (lastDilemmaId !== d.id) {
    lastDilemmaId = d.id;
    els.dilemmaBadge.textContent = d.id.startsWith('llm_') ? '🧠 LIVE LLM HIGH-SCHOOL CHOICE' : `DAY ${game.day}/${game.mode.totalDays} · 高三抉择`;
    els.dilemmaCn.textContent = d.cnBadge;
    els.dilemmaTitle.textContent = d.title;
    els.dilemmaPrompt.textContent = d.prompt;
    els.dilemmaOptions.innerHTML = d.options.map((o, idx) => `
      <button class="dilemma-btn" data-dilemma-idx="${idx}" type="button">
        <span class="opt-k">PRESS [${o.key}]</span>
        <strong>${esc(o.label)}</strong>
        <small>${esc(o.sub)}</small>
      </button>
    `).join('');
    els.dilemmaOptions.querySelectorAll('[data-dilemma-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        soundEngine.unlock();
        game.resolveDilemma(Number(btn.dataset.dilemmaIdx));
        els.dilemmaOverlay.classList.add('hidden');
        lastDilemmaId = null;
        syncHud();
      });
    });
    els.dilemmaOverlay.classList.remove('hidden');
  }

  if (game.status !== 'playing' && !endOutcomeHandled) {
    endOutcomeHandled = true;
    tutorial.active = false;
    const outroType = game.status === 'won' ? 'outro_win' : 'outro_lose';
    playCinematic(outroType, () => {
      showDebriefModal();
    });
  }
}

function getTimeBadge(tod) {
  if (tod === 'morning_rush') return '05:30 BELL';
  if (tod === 'day') return game.lunchRushActive ? '12:00 LUNCH!' : 'CLASS DAY';
  if (tod === 'sunset') return game.momSoupActive ? 'MOM SOUP!' : 'SUNSET';
  if (tod === 'night') return 'EVENING STUDY';
  return '23:30 LIGHTS OUT!';
}

function syncHud() {
  const daysLeft = Math.max(1, game.mode.totalDays - game.day + 1);
  els.actBadge.textContent = `距高考 ${daysLeft} 天 · GAOKAO`;
  els.fpsBadge.textContent = displayedFps >= 52 ? `${displayedFps} FPS` : '3D WEBGL · UNLOCKED';
  els.camBtn.textContent = scene3d.cameraMode === 'diorama' ? '[V] Cam: 45° 3D' : '[V] Cam: Chase 3D';

  els.walletVal.textContent = `${Math.round(game.conduct)}/100`;
  els.walletBar.style.width = `${Math.max(0, Math.min(100, game.conduct))}%`;
  els.walletRow.classList.toggle('danger', game.conduct < 30);

  els.energyVal.textContent = `${Math.round(game.energy)}%`;
  els.energyBar.style.width = `${Math.max(0, Math.min(100, game.energy))}%`;
  els.energyRow.classList.toggle('danger', game.energy < 24);

  els.sanityVal.textContent = `${Math.round(game.sanity)}%`;
  els.sanityBar.style.width = `${Math.max(0, Math.min(100, game.sanity))}%`;
  els.sanityRow.classList.toggle('danger', game.sanity < 26);

  els.dayLabel.textContent = `DAY ${Math.min(game.day, game.mode.totalDays)}/${game.mode.totalDays} · ${getTimeBadge(game.timeOfDay)}`;
  els.clockVal.textContent = game.clockString;
  els.clockCard.classList.toggle('rush', game.eightAmActive || game.dormBlackout || game.deathStareActive);
  els.scoreChip.textContent = `SCORE ${game.score} · 🔥${game.eightAmStreak}× · ${game.flowMultiplier.toFixed(1)}×`;

  const pct = Math.min(100, Math.round(game.readiness));
  els.paperBarFill.style.width = `${pct}%`;
  els.paperBarFill.classList.toggle('ready', pct >= 100);
  els.paperBarText.textContent = pct >= 100
    ? '🔔 100% READY — ENTER TEACHING HALL [E] FOR FINAL GAOKAO BELL!'
    : `✨ GAOKAO READINESS 高考冲刺: ${pct}% (Grab Golden Orbs & Parry!)`;

  // Always-On Smart Objective Pill
  const obj = getRecommendedObjective(game, tutorial);
  els.goalPill.textContent = obj.text;
  els.goalPill.style.borderColor = obj.color;

  // Interactive 4-Step Live Guided Tutorial Card
  const tutStep = tutorial.active ? tutorial.getCurrentStep() : null;
  if (tutStep && started && !cinematic.active && !game.activeDilemma) {
    els.tutorialCard.classList.remove('hidden');
    els.tutBadge.textContent = `TUTORIAL · 新手引导 ${tutStep.stepNum}/${tutStep.totalSteps}`;
    els.tutTitle.textContent = `${tutStep.enTitle} · ${tutStep.cnTitle}`;
    els.tutCn.textContent = tutStep.cnBody;
    els.tutEn.textContent = tutStep.enBody;
    els.tutKey.textContent = tutStep.hintKey;
    els.tutNextBtn.classList.toggle('hidden', tutStep.stepNum < 4);
  } else {
    els.tutorialCard.classList.add('hidden');
  }

  // Single Slim Live Ticker
  if (game.toasts.length > 0 && !tutStep) {
    const t0 = game.toasts[0];
    els.toastBar.textContent = t0.text;
    els.toastBar.className = `ticker-pill t-${t0.tone}`;
  } else {
    els.toastBar.className = 'ticker-pill hidden';
  }

  // Controls
  const zone = game.currentZoneId ? getLandmarkById(game.currentZoneId) : null;
  els.zoneLabel.textContent = zone ? `${zone.name} · ${zone.cnTag}` : (game.inBikeLane ? 'Sprint Loop (+32%)' : 'High School Quad');
  els.bikeBtn.textContent = game.player.onBike ? '[B] Riding Bike' : '[B] Campus Bike';

  if (game.player.shieldTime > 0) {
    els.shieldBtn.textContent = `PARRY / FAKE STUDY (${game.player.shieldTime.toFixed(1)}s)`;
    els.shieldBtn.disabled = true;
  } else if (game.player.shieldCooldown > 0) {
    els.shieldBtn.textContent = `Parry (${game.player.shieldCooldown.toFixed(1)}s)`;
    els.shieldBtn.disabled = true;
  } else {
    els.shieldBtn.textContent = '[SPACE] Parry / Fake Study';
    els.shieldBtn.disabled = false;
  }

  if (game.player.dashCooldown > 0) {
    els.dashBtn.textContent = `Dash (${game.player.dashCooldown.toFixed(1)}s)`;
    els.dashBtn.disabled = true;
  } else {
    els.dashBtn.textContent = '[SHIFT] Sprint Dash';
    els.dashBtn.disabled = false;
  }

  if (zone?.id === 'dorm') {
    els.zoneActionBtn.textContent = '[E] Power Nap (+38E)';
    els.altActionBtn.textContent = '[R] Hidden Snack';
    els.altActionBtn.disabled = false;
  } else if (zone?.id === 'canteen') {
    els.zoneActionBtn.textContent = '[E] Hot Meal (+44E)';
    els.altActionBtn.textContent = '[R] Baozi Boost';
    els.altActionBtn.disabled = false;
  } else if (zone?.id === 'cafe') {
    els.zoneActionBtn.textContent = game.momSoupActive ? '[E] Mom’s Hot Soup!' : '[E] Gate Drink';
    els.altActionBtn.disabled = true;
  } else if (zone?.id === 'track') {
    els.zoneActionBtn.textContent = '[E] Jog Lap (+22S)';
    els.altActionBtn.disabled = true;
  } else if (zone?.id === 'exam') {
    els.zoneActionBtn.textContent = game.eightAmActive ? '[E] 05:30 Sign-In!' : '[E] Enter Gaokao!';
    els.altActionBtn.disabled = true;
  } else if (zone?.id === 'library') {
    els.zoneActionBtn.textContent = '[E] Cold Water (+10%)';
    els.altActionBtn.disabled = true;
  } else {
    els.zoneActionBtn.textContent = '[E] Enter Plaza';
    els.altActionBtn.disabled = true;
  }
  els.swatBtn.textContent = `[F] Shred (${game.pings.length})`;

  // AI Head Teacher Brain
  const dec = game.ai.lastDecision;
  els.nemesisLvBadge.textContent = `LV.${game.ai.nemesisLevel}`;
  els.aiPullsBadge.textContent = `${game.ai.totalPulls} pulls`;
  els.weaknessVal.textContent = dec.playerWeakness || 'Calibrating…';
  els.aiReasonVal.textContent = dec.reason || '';
  els.ucbReadout.textContent = `Peak UCB: ${(dec.ucbScore || 0.5).toFixed(2)}`;
  renderSparkline(game.ai.qHistory);

  const armRows = Object.values(game.ai.arms)
    .sort((a, b) => (b.qValue + b.lastContextScore) - (a.qValue + a.lastContextScore))
    .slice(0, 3);

  els.armsList.innerHTML = armRows.map(a => {
    const pctBar = Math.round(Math.min(100, (a.qValue * 0.55 + a.lastContextScore * 0.45) * 100));
    const hot = dec.armId === a.id ? ' arm-hot' : '';
    return `
      <div class="arm-row${hot}">
        <div class="arm-top">
          <span>${esc(a.short)} <small style="color:#64748b;">(×${a.pulls})</small></span>
          <span class="arm-q">Q=${a.qValue.toFixed(2)} · Ctx=${a.lastContextScore.toFixed(2)}</span>
        </div>
        <div class="arm-bar"><div class="arm-fill" style="width:${pctBar}%;background:${a.color}"></div></div>
      </div>
    `;
  }).join('');

  drawMiniRadar();
  renderFamilyStack();
  syncOverlays();
}

function renderFamilyStack() {
  const stack = (started && !cinematic.active && !game.activeDilemma) ? familyMsgs.stack : [];
  const sig = stack.map(m => m.uid).join(',');
  els.fatigueVignette.className = stack.length >= 3
    ? 'fatigue-vignette level-3'
    : stack.length === 2 ? 'fatigue-vignette level-2' : 'fatigue-vignette';
  if (sig === lastFamilySig) return;
  lastFamilySig = sig;
  if (!stack.length) {
    els.familyStack.innerHTML = '';
    return;
  }
  els.familyStack.innerHTML = stack.map((m, i) => `
    <div class="wechat-card ch-${esc(m.channel)}">
      <div class="wc-top">
        <div class="wc-avatar" style="background:${esc(m.avatarBg)}">${m.avatar}<span class="wc-unread">${m.unread}</span></div>
        <div class="wc-meta">
          <div class="wc-sender">${esc(m.sender)}</div>
          <div class="wc-group">${esc(m.group)}</div>
        </div>
        <span class="wc-time mono">${esc(m.clock)}</span>
      </div>
      <div class="wc-cn">「${esc(m.cn)}」</div>
      <div class="wc-en">${esc(m.en)}</div>
      <div class="wc-foot">
        <span class="wc-cost">心跳加速 -${m.sanityCost} 心态</span>
        <button class="wc-reply-btn" data-reply-uid="${m.uid}" type="button">${i === 0 ? '[G] ' : ''}回「${esc(m.replyCn)}」+${m.resolveReadiness}%</button>
      </div>
    </div>
  `).join('');
  els.familyStack.querySelectorAll('[data-reply-uid]').forEach(btn => {
    btn.addEventListener('click', () => {
      soundEngine.unlock();
      familyMsgs.replyByUid(game, Number(btn.dataset.replyUid));
      syncHud();
    });
  });
}

function loop(ts) {
  const dt = Math.min(0.05, Math.max(0.0005, (ts - lastFrameTs) / 1000));
  lastFrameTs = ts;

  fpsFrames += 1;
  fpsAccum += dt;
  if (fpsAccum >= 0.4) {
    displayedFps = Math.max(30, Math.round(fpsFrames / fpsAccum));
    fpsFrames = 0;
    fpsAccum = 0;
  }

  let cineFrame = null;
  if (cinematic.active) {
    cineFrame = cinematic.step(dt, game);
    for (const ev of cinematic.consumeAudioEvents()) soundEngine.play(ev);
    syncCinemaOverlay(cineFrame);
  } else if (started && game.status === 'playing') {
    tutorial.update(dt, game);
    familyMsgs.update(dt, game, tutorial.active);
    game.step(dt);
    for (const ev of game.consumeAudioEvents()) soundEngine.play(ev);
  }

  const objective = started && !cinematic.active ? getRecommendedObjective(game, tutorial) : null;
  scene3d.render(game, dt, cineFrame, objective);

  if (cineFrame && cineFrame.active) {
    if (els.floaterLayer.childElementCount > 0) els.floaterLayer.innerHTML = '';
    if (cineFrame.effects.flashAlpha > 0.01 && cineFrame.effects.flashColor) {
      els.screenFlash.style.background = cineFrame.effects.flashColor;
      els.screenFlash.style.opacity = String(cineFrame.effects.flashAlpha);
    } else {
      els.screenFlash.style.opacity = '0';
    }
  } else {
    renderProjectedFloaters();
    if (game.screenFlash.alpha > 0.01 && game.screenFlash.color) {
      els.screenFlash.style.background = game.screenFlash.color;
      els.screenFlash.style.opacity = String(game.screenFlash.alpha);
    } else {
      els.screenFlash.style.opacity = '0';
    }
  }

  hudSyncTimer += dt;
  if (!cinematic.active && (hudSyncTimer >= 0.1 || game.status !== 'playing' || game.activeDilemma)) {
    hudSyncTimer = 0;
    syncHud();
  }
  requestAnimationFrame(loop);
}

// Keyboard Listeners
window.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();

  if (cinematic.active) {
    if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') cinematic.skip();
    return;
  }

  if (tutorial.active && tutorial.stepIndex === 3 && (e.code === 'Enter' || e.code === 'Space')) {
    soundEngine.unlock();
    tutorial.confirmFinalStep(game);
    syncHud();
    return;
  }

  if (game.activeDilemma) {
    if (e.key === '1') { soundEngine.unlock(); game.resolveDilemma(0); syncHud(); }
    else if (e.key === '2') { soundEngine.unlock(); game.resolveDilemma(1); syncHud(); }
    else if (e.key === '3' && game.activeDilemma.options[2]) { soundEngine.unlock(); game.resolveDilemma(2); syncHud(); }
    return;
  }

  if (!started && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'ShiftLeft', 'ShiftRight'].includes(e.code)) {
    started = true;
    els.startOverlay.classList.add('hidden');
    soundEngine.unlock();
  }

  game.activeKeys.add(e.code);
  if (e.code === 'Space') game.activateFocusShield();
  else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') game.activateDash();
  else if (e.code === 'KeyB') game.toggleBike();
  else if (e.code === 'KeyJ' || e.code === 'KeyC') game.activateJump();
  else if (e.code === 'KeyE') game.triggerZoneAction(false);
  else if (e.code === 'KeyR') game.triggerZoneAction(true);
  else if (e.code === 'KeyF') game.swatNearestPing();
  else if (e.code === 'KeyG') {
    if (familyMsgs.replyActive(game)) {
      soundEngine.unlock();
      syncHud();
    }
  }
  else if (e.code === 'KeyV') {
    const mode = scene3d.toggleCameraMode();
    els.camBtn.textContent = mode === 'diorama' ? '[V] Cam: 45° 3D' : '[V] Cam: Chase 3D';
  }
});

window.addEventListener('keyup', (e) => game.activeKeys.delete(e.code));

// UI Buttons
els.playNowBtn.addEventListener('click', () => startRun(currentMode, true, null, true, true));
els.skipToPlayBtn.addEventListener('click', () => startRun(currentMode, true, null, false, true));
els.directPlayBtn.addEventListener('click', () => startRun(currentMode, true, null, false, false));
els.tutorialBtn.addEventListener('click', () => startRun(currentMode, true, null, false, true));
els.tutSkipBtn.addEventListener('click', () => { tutorial.skip(game); syncHud(); });
els.tutNextBtn.addEventListener('click', () => { soundEngine.unlock(); tutorial.confirmFinalStep(game); syncHud(); });
els.replayIntroBtn.addEventListener('click', () => startRun(currentMode, true, null, true, false));
els.restartBtn.addEventListener('click', () => startRun(currentMode, true, null, false, false));
els.playAgainBtn.addEventListener('click', () => startRun(currentMode, true, null, false, false));
els.watchCreditsBtn.addEventListener('click', () => playCinematic('outro_win', () => showDebriefModal()));
els.tryChaosBtn.addEventListener('click', () => startRun('chaos', true, null, false, false));
els.cineSkipBtn.addEventListener('click', () => cinematic.skip());
els.cineDebriefBtn.addEventListener('click', () => cinematic.skip());
els.cineReplayBtn.addEventListener('click', () => startRun(currentMode, true, null, false, false));
els.modeBtns.forEach(btn => btn.addEventListener('click', () => startRun(btn.dataset.mode, true, null, false, false)));

els.camBtn.addEventListener('click', () => {
  const mode = scene3d.toggleCameraMode();
  els.camBtn.textContent = mode === 'diorama' ? '[V] Cam: 45° 3D' : '[V] Cam: Chase 3D';
});
els.muteBtn.addEventListener('click', () => {
  soundEngine.muted = !soundEngine.muted;
  els.muteBtn.textContent = `SFX: ${soundEngine.muted ? 'Off' : 'On'}`;
});
els.toggleAiBtn.addEventListener('click', () => {
  const collapsed = els.aiBody.classList.toggle('hidden');
  els.toggleAiBtn.textContent = collapsed ? '+' : '−';
});
els.resetMemBtn.addEventListener('click', () => { clearNemesisMemory(); startRun(currentMode, started, null, false, false); });

els.bikeBtn.addEventListener('click', () => { soundEngine.unlock(); game.toggleBike(); syncHud(); });
els.dashBtn.addEventListener('click', () => { soundEngine.unlock(); game.activateDash(); syncHud(); });
els.shieldBtn.addEventListener('click', () => { soundEngine.unlock(); game.activateFocusShield(); syncHud(); });
els.jumpBtn.addEventListener('click', () => { soundEngine.unlock(); game.activateJump(); syncHud(); });
els.zoneActionBtn.addEventListener('click', () => { soundEngine.unlock(); game.triggerZoneAction(false); syncHud(); });
els.altActionBtn.addEventListener('click', () => { soundEngine.unlock(); game.triggerZoneAction(true); syncHud(); });
els.swatBtn.addEventListener('click', () => { soundEngine.unlock(); game.swatNearestPing(); syncHud(); });

els.llmProvider.addEventListener('change', () => {
  const p = FREE_LLM_PROVIDERS[els.llmProvider.value];
  if (!p) return;
  els.llmModel.value = p.defaultModel;
  els.llmKey.placeholder = p.keyPlaceholder;
});

els.llmTwistBtn.addEventListener('click', async () => {
  els.llmStatus.textContent = 'Asking live free LLM for a custom Chinese Senior High dilemma…';
  try {
    const dilemma = await generateLiveLlmDilemma({
      providerId: els.llmProvider.value,
      apiKey: els.llmKey.value,
      model: els.llmModel.value,
      gameState: game,
    });
    game.activeDilemma = dilemma;
    els.llmStatus.textContent = `Generated: ${dilemma.title}`;
    syncHud();
  } catch (err) {
    els.llmStatus.textContent = err.message;
  }
});

window.__CAMPUS_3D__ = {
  getGame: () => game,
  getScene: () => scene3d,
  getCinematic: () => cinematic,
  getTutorial: () => tutorial,
  getFamilyMsgs: () => familyMsgs,
  playCinematic,
  skipCinematic: () => cinematic.skip(),
  startRun,
  syncHud,
  setStarted: (val) => { started = val; els.startOverlay.classList.toggle('hidden', val); },
};

syncHud();
requestAnimationFrame(loop);
