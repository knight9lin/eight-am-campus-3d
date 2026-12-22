import { EightAmCampusGame } from './gameEngine.js';
import { CampusScene3D } from './scene3d.js';
import { LANDMARKS, WORLD_HALF, getLandmarkById } from './worldData.js';
import { soundEngine } from './audio.js';
import { FREE_LLM_PROVIDERS, generateLiveLlmDilemma } from './llmDirector.js';
import { loadNemesisMemory, saveNemesisMemory, clearNemesisMemory } from './aiDirector.js';
import { CinematicDirector } from './cinematics.js';

const STORAGE_KEY = 'eight_am_campus_3d_best_v1';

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
  toastBar: document.getElementById('toastBar'),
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
  chapterOverlay: document.getElementById('chapterOverlay'),
  chapCn: document.getElementById('chapCn'),
  chapTitle: document.getElementById('chapTitle'),
  chapDesc: document.getElementById('chapDesc'),
  chapPerks: document.getElementById('chapPerks'),
  enterCollegeBtn: document.getElementById('enterCollegeBtn'),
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
};

const radarCtx = els.radarCanvas.getContext('2d');
const scene3d = new CampusScene3D(els.sceneCanvas);
const cinematic = new CinematicDirector();

let currentMode = 'survival';
let game = new EightAmCampusGame(currentMode, null, loadNemesisMemory());
let started = false;
let endShown = false;
let endOutcomeHandled = false;
let lastDilemmaId = null;
let chapShown = false;
let lastFrameTs = performance.now();
let hudSyncTimer = 0;

// Native high-refresh FPS meter (displays real 120 / 144 / 165 FPS!)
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
  els.cineStamp.textContent = frame.ui.stamp || '8AM 3D';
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
    els.cineCreditsStats.textContent = `SCORE ${st.score} · $${st.wallet.toFixed(2)} (≈ ¥${Math.round(st.wallet * 7.1)}) LEFT · 🔥${st.streak}× ROLL-CALL`;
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

    els.endPill.textContent = game.status === 'won' ? '🏆 CAMPAIGN SURVIVED!' : 'RUN ENDED · TRY AGAIN';
    els.endNemesisTag.textContent = `AI NEMESIS → LV.${Math.min(9, nextMem.runsPlayed + 1)}`;
    els.endTitle.textContent = game.status === 'won'
      ? `Score ${game.score} (Best: ${savedBest})`
      : `Reached ${game.chapter === 1 ? 'Act I High School' : 'Act II University'} · Score ${game.score}`;
    els.endReason.textContent = game.status === 'won'
      ? `Cleared Senior High (高三) AND University Finals with $${game.wallet.toFixed(2)} (≈ ¥${Math.round(game.wallet * 7.1)}) left & ${game.eightAmStreak}× Roll-Call streak!`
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
  els.chapterOverlay.classList.add('hidden');
  cinematic.start(type, game, (finishedType, wasSkipped) => {
    syncCinemaOverlay(null);
    if (typeof onDone === 'function') onDone(finishedType, wasSkipped);
  });
  syncCinemaOverlay(cinematic.getFrame(game));
}

function startRun(modeId = currentMode, autoStart = true, seed = null, withIntro = false) {
  currentMode = modeId;
  cinematic.active = false;
  cinematic.type = null;
  syncCinemaOverlay(null);
  game = new EightAmCampusGame(modeId, seed, loadNemesisMemory());
  started = withIntro ? false : autoStart;
  endShown = false;
  endOutcomeHandled = false;
  chapShown = false;
  lastDilemmaId = null;
  els.modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === modeId));
  els.startOverlay.classList.toggle('hidden', autoStart || withIntro);
  els.chapterOverlay.classList.add('hidden');
  els.dilemmaOverlay.classList.add('hidden');
  els.endOverlay.classList.add('hidden');
  syncHud();
  if (withIntro) {
    playCinematic('intro', () => {
      started = true;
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

  // Yellow Shared-Bike ring
  radarCtx.beginPath();
  radarCtx.arc(w / 2, h / 2, 16, 0, Math.PI * 2);
  radarCtx.strokeStyle = 'rgba(255, 184, 0, 0.45)';
  radarCtx.lineWidth = 3;
  radarCtx.stroke();

  // 6 Campus Landmarks
  for (const lm of LANDMARKS) {
    const rx = mapX(lm.pad.x);
    const rz = mapZ(lm.pad.z);
    radarCtx.fillStyle = lm.accent;
    radarCtx.fillRect(rx - 7, rz - 4.5, 14, 9);
    if (lm.id === 'exam' && (game.eightAmActive || game.assignmentProgress >= 100)) {
      radarCtx.beginPath();
      radarCtx.arc(rx, rz, 8 + Math.sin(game.elapsedSec * 9) * 2.5, 0, Math.PI * 2);
      radarCtx.strokeStyle = game.assignmentProgress >= 100 ? '#10f5b2' : '#ff3b5c';
      radarCtx.lineWidth = 2;
      radarCtx.stroke();
    }
  }

  // Incoming red pings & yellow baits
  radarCtx.fillStyle = '#ff3b5c';
  for (const p of game.pings) {
    radarCtx.beginPath();
    radarCtx.arc(mapX(p.x), mapZ(p.z), 2.5, 0, Math.PI * 2);
    radarCtx.fill();
  }
  radarCtx.fillStyle = '#ffb800';
  for (const b of game.baits) {
    radarCtx.beginPath();
    radarCtx.arc(mapX(b.x), mapZ(b.z), 3, 0, Math.PI * 2);
    radarCtx.fill();
  }

  // Player directional arrow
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
  // Admission Letter Act I -> Act II Transition
  if (game.chapterTransition && !chapShown) {
    chapShown = true;
    const ct = game.chapterTransition;
    els.chapCn.textContent = ct.cnBadge;
    els.chapTitle.textContent = ct.title;
    els.chapDesc.textContent = ct.desc;
    els.chapPerks.innerHTML = ct.perks.map(p => `<li>${esc(p)}</li>`).join('');
    els.chapterOverlay.classList.remove('hidden');
  } else if (!game.chapterTransition && chapShown) {
    chapShown = false;
    els.chapterOverlay.classList.add('hidden');
  }

  // Interactive Dilemma / 23:30 Flashlight Check Card (supports 2 or 3 choices!)
  const d = game.activeDilemma;
  if (!d) {
    els.dilemmaOverlay.classList.add('hidden');
    lastDilemmaId = null;
  } else if (lastDilemmaId !== d.id) {
    lastDilemmaId = d.id;
    els.dilemmaBadge.textContent = d.id.startsWith('llm_') ? '🧠 LIVE LLM DIRECTOR CHOICE' : `DAY ${game.day} · REAL-LIFE DECISION`;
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

  // End-of-Run 3D Ending Cinematic -> AI Behavioral Coping Debrief + Cross-Run Nemesis Memory Save
  if (game.status !== 'playing' && !endOutcomeHandled) {
    endOutcomeHandled = true;
    const outroType = game.status === 'won' ? 'outro_win' : 'outro_lose';
    playCinematic(outroType, () => {
      showDebriefModal();
    });
  }
}

function getTimeBadge(tod) {
  if (tod === 'morning_rush') return game.chapter === 1 ? '05:30 BELL' : '8AM RUSH';
  if (tod === 'day') return 'DAYTIME';
  if (tod === 'sunset') return 'SUNSET';
  if (tod === 'night') return 'NIGHT';
  return '23:30 LIGHTS OUT!';
}

function syncHud() {
  els.actBadge.textContent = game.chapter === 1 ? 'ACT I · 高三 SENIOR HIGH' : 'ACT II · 大学 UNIVERSITY';
  els.actBadge.classList.toggle('act2', game.chapter === 2);
  els.fpsBadge.textContent = displayedFps >= 52 ? `${displayedFps} FPS` : '3D WEBGL · UNLOCKED';
  els.camBtn.textContent = scene3d.cameraMode === 'diorama' ? '[V] Cam: 45° 3D' : '[V] Cam: Chase 3D';

  els.walletVal.textContent = `$${game.wallet.toFixed(2)}`;
  els.walletBar.style.width = `${Math.max(0, Math.min(100, (game.wallet / 50) * 100))}%`;
  els.walletRow.classList.toggle('danger', game.wallet < 12);

  els.energyVal.textContent = `${Math.round(game.energy)}%`;
  els.energyBar.style.width = `${Math.max(0, Math.min(100, game.energy))}%`;
  els.energyRow.classList.toggle('danger', game.energy < 22);

  els.sanityVal.textContent = `${Math.round(game.sanity)}%`;
  els.sanityBar.style.width = `${Math.max(0, Math.min(100, game.sanity))}%`;
  els.sanityRow.classList.toggle('danger', game.sanity < 24);

  els.dayLabel.textContent = `DAY ${Math.min(game.day, game.mode.totalDays)}/${game.mode.totalDays} · ${getTimeBadge(game.timeOfDay)}`;
  els.clockVal.textContent = game.clockString;
  els.clockCard.classList.toggle('rush', game.eightAmActive || game.dormBlackout || game.deathStareActive);
  els.scoreChip.textContent = `SCORE ${game.score} · 🔥${game.eightAmStreak}× · ${game.flowMultiplier.toFixed(1)}×`;

  const pct = Math.min(100, Math.round(game.assignmentProgress));
  els.paperBarFill.style.width = `${pct}%`;
  els.paperBarFill.classList.toggle('ready', pct >= 100);
  els.paperBarText.textContent = pct >= 100
    ? `✓ ${game.currentAssignmentTitle} READY — DELIVER TO TEACHING HALL!`
    : `📄 ${game.currentAssignmentTitle}: ${pct}% (${game.assignmentsDone}/${game.mode.targetAssignments})`;

  // Single Slim Live Ticker
  if (game.toasts.length > 0) {
    const t0 = game.toasts[0];
    els.toastBar.textContent = t0.text;
    els.toastBar.className = `ticker-pill t-${t0.tone}`;
  } else {
    els.toastBar.className = 'ticker-pill hidden';
  }

  // Controls
  const zone = game.currentZoneId ? getLandmarkById(game.currentZoneId) : null;
  els.zoneLabel.textContent = zone ? `${zone.name} · ${zone.cnTag}` : (game.inBikeLane ? 'Shared-Bike Loop (+38%)' : 'Campus Quad');
  els.bikeBtn.textContent = game.player.onBike ? '[B] Riding Bike' : '[B] Mount Bike';

  if (game.player.shieldTime > 0) {
    els.shieldBtn.textContent = `PARRY (${game.player.shieldTime.toFixed(1)}s)`;
    els.shieldBtn.disabled = true;
  } else if (game.player.shieldCooldown > 0) {
    els.shieldBtn.textContent = `Parry (${game.player.shieldCooldown.toFixed(1)}s)`;
    els.shieldBtn.disabled = true;
  } else {
    els.shieldBtn.textContent = '[SPACE] Parry';
    els.shieldBtn.disabled = false;
  }

  if (game.player.dashCooldown > 0) {
    els.dashBtn.textContent = `Dash (${game.player.dashCooldown.toFixed(1)}s)`;
    els.dashBtn.disabled = true;
  } else {
    els.dashBtn.textContent = '[SHIFT] Dash';
    els.dashBtn.disabled = false;
  }

  if (zone?.id === 'dorm') {
    els.zoneActionBtn.textContent = '[E] Bunk Nap (+38E)';
    els.altActionBtn.textContent = '[R] $2.50 Noodles';
    els.altActionBtn.disabled = false;
  } else if (zone?.id === 'canteen') {
    els.zoneActionBtn.textContent = '[E] $3.50 Meal Tray';
    els.altActionBtn.textContent = '[R] $1.50 Baozi';
    els.altActionBtn.disabled = false;
  } else if (zone?.id === 'cafe') {
    els.zoneActionBtn.textContent = '[E] Wall Gig (+$15)';
    els.altActionBtn.disabled = true;
  } else if (zone?.id === 'track') {
    els.zoneActionBtn.textContent = '[E] Jog Lap (+18S)';
    els.altActionBtn.disabled = true;
  } else if (zone?.id === 'exam') {
    els.zoneActionBtn.textContent = game.eightAmActive ? '[E] QR Roll-Call!' : '[E] Submit Paper';
    els.altActionBtn.disabled = true;
  } else if (zone?.id === 'library') {
    els.zoneActionBtn.textContent = '[E] Cold-Water Focus';
    els.altActionBtn.disabled = true;
  } else {
    els.zoneActionBtn.textContent = '[E] Enter Plaza';
    els.altActionBtn.disabled = true;
  }
  els.swatBtn.textContent = `[F] Mute (${game.pings.length})`;

  // AI Nemesis Brain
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
    const pct = Math.round(Math.min(100, (a.qValue * 0.55 + a.lastContextScore * 0.45) * 100));
    const hot = dec.armId === a.id ? ' arm-hot' : '';
    return `
      <div class="arm-row${hot}">
        <div class="arm-top">
          <span>${esc(a.short)} <small style="color:#64748b;">(×${a.pulls})</small></span>
          <span class="arm-q">Q=${a.qValue.toFixed(2)} · Ctx=${a.lastContextScore.toFixed(2)}</span>
        </div>
        <div class="arm-bar"><div class="arm-fill" style="width:${pct}%;background:${a.color}"></div></div>
      </div>
    `;
  }).join('');

  drawMiniRadar();
  syncOverlays();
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
    game.step(dt);
    for (const ev of game.consumeAudioEvents()) soundEngine.play(ev);
  }

  scene3d.render(game, dt, cineFrame);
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
  if (!cinematic.active && (hudSyncTimer >= 0.1 || game.status !== 'playing' || game.activeDilemma || game.chapterTransition)) {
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
    if (e.code === 'Escape' || e.code === 'Enter' || e.code === 'Space') {
      cinematic.skip();
    }
    return;
  }

  if (game.chapterTransition) {
    if (e.code === 'Enter' || e.code === 'Space') {
      soundEngine.unlock();
      game.dismissChapterTransition();
      syncHud();
    }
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
  else if (e.code === 'KeyV') {
    const mode = scene3d.toggleCameraMode();
    els.camBtn.textContent = mode === 'diorama' ? '[V] Cam: 45° 3D' : '[V] Cam: Chase 3D';
  }
});

window.addEventListener('keyup', (e) => game.activeKeys.delete(e.code));

// UI Buttons
els.playNowBtn.addEventListener('click', () => startRun(currentMode, true, null, true));
els.skipToPlayBtn.addEventListener('click', () => { soundEngine.unlock(); started = true; els.startOverlay.classList.add('hidden'); syncHud(); });
els.replayIntroBtn.addEventListener('click', () => startRun(currentMode, true, null, true));
els.enterCollegeBtn.addEventListener('click', () => { soundEngine.unlock(); game.dismissChapterTransition(); syncHud(); });
els.restartBtn.addEventListener('click', () => startRun(currentMode, true));
els.playAgainBtn.addEventListener('click', () => startRun(currentMode, true));
els.watchCreditsBtn.addEventListener('click', () => playCinematic('outro_win', () => showDebriefModal()));
els.tryChaosBtn.addEventListener('click', () => startRun('chaos', true));
els.cineSkipBtn.addEventListener('click', () => cinematic.skip());
els.cineDebriefBtn.addEventListener('click', () => cinematic.skip());
els.cineReplayBtn.addEventListener('click', () => startRun(currentMode, true));
els.modeBtns.forEach(btn => btn.addEventListener('click', () => startRun(btn.dataset.mode, true)));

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
els.resetMemBtn.addEventListener('click', () => { clearNemesisMemory(); startRun(currentMode, started); });

els.bikeBtn.addEventListener('click', () => { soundEngine.unlock(); game.toggleBike(); syncHud(); });
els.dashBtn.addEventListener('click', () => { soundEngine.unlock(); game.activateDash(); syncHud(); });
els.shieldBtn.addEventListener('click', () => { soundEngine.unlock(); game.activateFocusShield(); syncHud(); });
els.jumpBtn.addEventListener('click', () => { soundEngine.unlock(); game.activateJump(); syncHud(); });
els.zoneActionBtn.addEventListener('click', () => { soundEngine.unlock(); game.triggerZoneAction(false); syncHud(); });
els.altActionBtn.addEventListener('click', () => { soundEngine.unlock(); game.triggerZoneAction(true); syncHud(); });
els.swatBtn.addEventListener('click', () => { soundEngine.unlock(); game.swatNearestPing(); syncHud(); });

// Free 6-Provider LLM Dropdown sync
els.llmProvider.addEventListener('change', () => {
  const p = FREE_LLM_PROVIDERS[els.llmProvider.value];
  if (!p) return;
  els.llmModel.value = p.defaultModel;
  els.llmKey.placeholder = p.keyPlaceholder;
});

els.llmTwistBtn.addEventListener('click', async () => {
  els.llmStatus.textContent = 'Asking live free LLM for a custom Chinese campus dilemma…';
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

// Expose hook for automated browser playtesting, Visual QA & 3D video capture
window.__CAMPUS_3D__ = {
  getGame: () => game,
  getScene: () => scene3d,
  getCinematic: () => cinematic,
  playCinematic,
  skipCinematic: () => cinematic.skip(),
  startRun,
  syncHud,
  setStarted: (val) => { started = val; els.startOverlay.classList.toggle('hidden', val); },
};

syncHud();
requestAnimationFrame(loop);
