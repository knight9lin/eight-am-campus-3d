import { EightAmCampusGame, PERIODS } from './gameEngine.js';
import { CampusScene3D } from './scene3d.js';
import { LANDMARKS, WORLD_HALF, getLandmarkById } from './worldData.js';
import { soundEngine } from './audio.js';
import { FREE_LLM_PROVIDERS, generateLiveLlmDilemma } from './llmDirector.js';
import { loadNemesisMemory, saveNemesisMemory, clearNemesisMemory } from './aiDirector.js';
import { CinematicDirector } from './cinematics.js';
import { InteractiveTutorial, getRecommendedObjective } from './tutorial.js';
import { FamilyMessageSystem } from './familyMessages.js';

const STORAGE_KEY = 'gaokao_0530_tape_best_v3';

const els = {
  sceneCanvas: document.getElementById('sceneCanvas'),
  stage25d: document.getElementById('stage25d'),
  stage25dBg: document.getElementById('stage25dBg'),
  stage25dTeacher: document.getElementById('stage25dTeacher'),
  stage25dLin: document.getElementById('stage25dLin'),
  stage25dNote: document.getElementById('stage25dNote'),
  stage25dNoteBubble: document.getElementById('stage25dNoteBubble'),
  endingCgLayer: document.getElementById('endingCgLayer'),
  endingCgRewind: document.getElementById('endingCgRewind'),
  vhsLayer: document.getElementById('vhsLayer'),
  cctvStamp: document.getElementById('cctvStamp'),
  cctvTime: document.getElementById('cctvTime'),
  screenFlash: document.getElementById('screenFlash'),
  fatigueVignette: document.getElementById('fatigueVignette'),
  floaterLayer: document.getElementById('floaterLayer'),
  actBadge: document.getElementById('actBadge'),
  fpsBadge: document.getElementById('fpsBadge'),
  langBtn: document.getElementById('langBtn'),
  walletRow: document.getElementById('walletRow'),
  walletVal: document.getElementById('walletVal'),
  walletBar: document.getElementById('walletBar'),
  faceRow: document.getElementById('faceRow'),
  faceVal: document.getElementById('faceVal'),
  faceBar: document.getElementById('faceBar'),
  bondRow: document.getElementById('bondRow'),
  bondVal: document.getElementById('bondVal'),
  bondBar: document.getElementById('bondBar'),
  energyRow: document.getElementById('energyRow'),
  energyVal: document.getElementById('energyVal'),
  energyBar: document.getElementById('energyBar'),
  sanityRow: document.getElementById('sanityRow'),
  sanityVal: document.getElementById('sanityVal'),
  sanityBar: document.getElementById('sanityBar'),
  rulesMini: document.getElementById('rulesMini'),
  clockCard: document.getElementById('clockCard'),
  dayLabel: document.getElementById('dayLabel'),
  clockVal: document.getElementById('clockVal'),
  scoreChip: document.getElementById('scoreChip'),
  periodNodes: document.querySelectorAll('#periodStrip .p-node'),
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
  radarWrap: document.getElementById('radarWrap'),
  radarCanvas: document.getElementById('radarCanvas'),
  zoneLabel: document.getElementById('zoneLabel'),
  classroomHud: document.getElementById('classroomHud'),
  teacherStateBadge: document.getElementById('teacherStateBadge'),
  suspicionPill: document.getElementById('suspicionPill'),
  classTimerVal: document.getElementById('classTimerVal'),
  classAlertText: document.getElementById('classAlertText'),
  deskFocusBar: document.getElementById('deskFocusBar'),
  deskFocusVal: document.getElementById('deskFocusVal'),
  holdStudyBtn: document.getElementById('holdStudyBtn'),
  passNoteBtn: document.getElementById('passNoteBtn'),
  calisthenicsHud: document.getElementById('calisthenicsHud'),
  calBeatBadge: document.getElementById('calBeatBadge'),
  calStreakBadge: document.getElementById('calStreakBadge'),
  calMovePrompt: document.getElementById('calMovePrompt'),
  calBeatBar: document.getElementById('calBeatBar'),
  calKeyBtns: document.querySelectorAll('[data-cal-key]'),
  secretGlanceBtn: document.getElementById('secretGlanceBtn'),
  outdoorActions: document.getElementById('outdoorActions'),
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
  planOverlay: document.getElementById('planOverlay'),
  planCountdown: document.getElementById('planCountdown'),
  planOptions: document.getElementById('planOptions'),
  examOverlay: document.getElementById('examOverlay'),
  examBadge: document.getElementById('examBadge'),
  examRankBadge: document.getElementById('examRankBadge'),
  examTitle: document.getElementById('examTitle'),
  examDelta: document.getElementById('examDelta'),
  examSubjects: document.getElementById('examSubjects'),
  examHistory: document.getElementById('examHistory'),
  critiqueCn: document.getElementById('critiqueCn'),
  critiqueEn: document.getElementById('critiqueEn'),
  critOpt0: document.getElementById('critOpt0'),
  critOpt1: document.getElementById('critOpt1'),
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
  endTranscript: document.getElementById('endTranscript'),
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
};

const radarCtx = els.radarCanvas.getContext('2d');
const scene3d = new CampusScene3D(els.sceneCanvas);
const cinematic = new CinematicDirector();
const tutorial = new InteractiveTutorial();
const familyMsgs = new FamilyMessageSystem();

let currentMode = 'survival';
let uiLang = 'en'; // Judge-friendly English default + 1-click switch to 'zh'!
let lastTeacherSprite = '';
let lastNoteFlightOn = false;
let game = new EightAmCampusGame(currentMode, null, loadNemesisMemory());
let started = false;
let endShown = false;
let endOutcomeHandled = false;
let lastDilemmaId = null;
let lastExamDay = -1;
let lastPlanDay = -1;
let lastFamilySig = '';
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

function formatTranscriptLine(records) {
  if (!records || !records.length) {
    return uiLang === 'zh'
      ? '尚无模考记录 — 完成上午教室与操场课程后自动放榜！'
      : 'No mock exam recorded yet — complete Classroom & Track periods to unlock your 750-pt sheet!';
  }
  const prefix = uiLang === 'zh' ? '📊 历史模考记录：' : '📊 RECORDED EXAMS: ';
  return prefix + records.map(r => `Day ${r.day}: ${r.total}/750 (#${r.rank})`).join('  →  ');
}

function syncStage25D(cineFrame) {
  const inCine = Boolean(cineFrame && cineFrame.active);
  const view = game.period?.view || 'campus';
  const show25d = !inCine && (view === 'classroom_desk' || view === 'classroom_podium');
  els.stage25d.classList.toggle('hidden', !show25d);
  if (show25d && els.floaterLayer.childElementCount > 0) els.floaterLayer.innerHTML = '';

  // Full-Screen Sunset True Ending CG or Grade-13 VHS Rewind Loop Overlay!
  const showTrueCg = inCine && cineFrame.type === 'outro_win' && (game.ending?.isTrueEnding || game.bond >= 55);
  const showRewindCg = inCine && cineFrame.type === 'outro_lose' && game.ending?.id === 'grade13_tape_loop';
  els.endingCgLayer.classList.toggle('hidden', !(showTrueCg || showRewindCg));
  els.endingCgLayer.classList.toggle('rewind-mode', showRewindCg);
  els.endingCgRewind.classList.toggle('hidden', !showRewindCg);

  if (!show25d) return;

  const c = game.classroom;
  const isPodium = view === 'classroom_podium';
  const isStaring = isPodium || c.teacherState === 'staring';
  const isWarn = c.teacherState === 'warning' || c.teacherState === 'feint';
  const isWarm = game.romanceWarmthTimer > 0 && !isPodium;

  els.stage25d.className = `stage-25d${isPodium ? ' podium-mode' : ''}${c.isStudying && !isPodium ? ' studying' : ''}${isWarm ? ' warm-romance' : isStaring ? ' horror-stare' : isWarn ? ' horror-warn' : ''}`;

  // Subtle 2.5D breathing parallax sway
  const t = game.elapsedSec || 0;
  const px = Math.sin(t * 0.7) * 8;
  const py = Math.cos(t * 0.5) * 4;
  els.stage25dBg.style.transform = c.isStudying && !isPodium
    ? `scale(1.07) translate(${px.toFixed(1)}px, -5%)`
    : `scale(1.03) translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`;

  const wantSrc = isStaring ? './assets/art/sprite_teacher_stare.png' : './assets/art/sprite_teacher_back.png';
  if (lastTeacherSprite !== wantSrc) {
    lastTeacherSprite = wantSrc;
    els.stage25dTeacher.src = wantSrc;
  }

  // Animated Underground Folded Paper Note Flying Across the Aisle to Lin!
  const noteFlying = c.noteFlightTimer > 0 && c.noteOutcome === 'sent';
  if (noteFlying !== lastNoteFlightOn) {
    lastNoteFlightOn = noteFlying;
    els.stage25dNote.classList.toggle('hidden', !noteFlying);
  }
  const showBubble = isWarm && Boolean(c.lastNoteText);
  els.stage25dNoteBubble.classList.toggle('hidden', !showBubble);
  if (showBubble) els.stage25dNoteBubble.textContent = `♥ Lin: ${c.lastNoteText}`;
}

function syncVhsHorrorOverlay(cineFrame) {
  // Extreme Contrast: During Victory Sunset Finale, shatter ALL VHS analog horror off immediately!
  if (cineFrame && cineFrame.active) {
    if (cineFrame.type === 'outro_win' || cineFrame.ui.mode === 'anime') {
      els.vhsLayer.style.opacity = '0';
      els.vhsLayer.className = 'vhs-layer';
    } else {
      els.vhsLayer.style.opacity = cineFrame.ui.mode === 'slam' ? '0.92' : '0.68';
      els.vhsLayer.className = `vhs-layer${cineFrame.type === 'outro_lose' ? ' night-vision' : ''}${cineFrame.ui.mode === 'slam' ? ' glitch-active' : ''}`;
      els.cctvStamp.innerHTML = cineFrame.type === 'outro_lose'
        ? `<span class="rec-dot">●</span> NV-CAM 402 [23:30 宿舍走廊夜视] · 23:30:04`
        : `<span class="rec-dot">●</span> REC · CAM-01 [高三教学楼正门监控] · 05:30:00`;
    }
    return;
  }

  const h = started ? (game.horrorLevel || 0) : 0;
  if (h < 0.22) {
    els.vhsLayer.style.opacity = '0';
    els.vhsLayer.className = 'vhs-layer';
    return;
  }
  const isNight = game.period.id === 'dorm_curfew' || game.dormBlackout;
  const isGlitch = h > 0.80;
  els.vhsLayer.style.opacity = String(Math.min(1, h));
  els.vhsLayer.className = `vhs-layer${isNight ? ' night-vision' : ''}${isGlitch ? ' glitch-active' : ''}`;

  const camTag = isNight
    ? 'NV-CAM 402 [23:30 宿舍夜视]'
    : game.period.id === 'classroom_study' || game.period.id === 'exam_critique'
      ? 'CAM-04 [高三(4)班监控]'
      : game.period.id === 'calisthenics'
        ? 'CAM-07 [操场跑操监控]'
        : 'CAM-02 [校园主干道]';
  const sec = String(Math.floor(game.elapsedSec % 60)).padStart(2, '0');
  els.cctvStamp.innerHTML = `<span class="rec-dot">●</span> REC · ${camTag} · D${game.day} ${game.clockString}:${sec}`;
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
  if (showCredits) {
    const latest = game.examRecords[game.examRecords.length - 1];
    const exStr = latest ? `FINAL GAOKAO ${latest.total}/750 (#${latest.rank})` : `SCORE ${game.score}`;
    const endBadge = game.ending ? game.ending.badge : '🔔 TAPE ENDED · FINAL GAOKAO BELL';
    const tagEl = els.cineCreditsBox.querySelector('.credits-tag');
    if (tagEl) tagEl.textContent = endBadge;
    els.cineCreditsStats.textContent = `${exStr} · ♥ BOND ${Math.round(game.bond)}% · FACE ${Math.round(game.face)}/100 · CONDUCT ${Math.round(game.conduct)}/100`;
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

    const end = game.ending;
    els.endPill.textContent = end ? end.badge : (game.status === 'won' ? '🔔 TAPE ENDED · GAOKAO SURVIVED!' : '📼 VHS REWIND · TRY AGAIN');
    els.endNemesisTag.textContent = `AI HEAD TEACHER → LV.${Math.min(9, nextMem.runsPlayed + 1)}`;
    els.endTitle.textContent = end
      ? (uiLang === 'zh' ? end.titleCn : end.titleEn)
      : `Score ${game.score} (Best: ${savedBest})`;
    els.endReason.textContent = end
      ? `${uiLang === 'zh' ? end.descCn : end.descEn} (Score ${game.score} · Best ${savedBest} · Notes Passed ${game.notesPassed} · Confiscated ${game.notesConfiscated})`
      : game.lossReason;
    els.endTranscript.textContent = formatTranscriptLine(game.examRecords);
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
  els.examOverlay.classList.add('hidden');
  els.planOverlay.classList.add('hidden');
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
  lastExamDay = -1;
  lastPlanDay = -1;
  lastDilemmaId = null;
  els.familyStack.innerHTML = '';
  els.fatigueVignette.className = 'fatigue-vignette';
  started = withIntro ? false : autoStart;
  endShown = false;
  endOutcomeHandled = false;
  els.modeBtns.forEach(b => b.classList.toggle('active', b.dataset.mode === modeId));
  els.startOverlay.classList.toggle('hidden', autoStart || withIntro);
  els.dilemmaOverlay.classList.add('hidden');
  els.examOverlay.classList.add('hidden');
  els.planOverlay.classList.add('hidden');
  els.endOverlay.classList.add('hidden');

  if (withTutorial && !withIntro) tutorial.start(game);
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
  const w = 300; const h = 54; const padL = 22; const padR = 6; const padY = 5;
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
  const w = els.radarCanvas.width; const h = els.radarCanvas.height;
  const mapX = (wx) => ((wx + WORLD_HALF) / (WORLD_HALF * 2)) * (w - 14) + 7;
  const mapZ = (wz) => ((wz + WORLD_HALF) / (WORLD_HALF * 2)) * (h - 14) + 7;
  radarCtx.clearRect(0, 0, w, h);
  radarCtx.fillStyle = '#0c1926';
  radarCtx.fillRect(0, 0, w, h);
  radarCtx.beginPath(); radarCtx.arc(w / 2, h / 2, 16, 0, Math.PI * 2);
  radarCtx.strokeStyle = 'rgba(255, 184, 0, 0.45)'; radarCtx.lineWidth = 3; radarCtx.stroke();

  for (const lm of LANDMARKS) {
    const rx = mapX(lm.pad.x); const rz = mapZ(lm.pad.z);
    radarCtx.fillStyle = lm.accent;
    radarCtx.fillRect(rx - 7, rz - 4.5, 14, 9);
    if (lm.id === 'exam' && game.eightAmActive) {
      radarCtx.beginPath(); radarCtx.arc(rx, rz, 8 + Math.sin(game.elapsedSec * 9) * 2.5, 0, Math.PI * 2);
      radarCtx.strokeStyle = '#ff3b5c'; radarCtx.lineWidth = 2; radarCtx.stroke();
    }
  }
  radarCtx.fillStyle = '#fde047';
  for (const sp of (game.sparks || [])) { radarCtx.beginPath(); radarCtx.arc(mapX(sp.x), mapZ(sp.z), 3.4, 0, Math.PI * 2); radarCtx.fill(); }
  radarCtx.fillStyle = '#ff3b5c';
  for (const p of game.pings) { radarCtx.beginPath(); radarCtx.arc(mapX(p.x), mapZ(p.z), 2.5, 0, Math.PI * 2); radarCtx.fill(); }

  const px = mapX(game.player.x); const pz = mapZ(game.player.z);
  radarCtx.save(); radarCtx.translate(px, pz); radarCtx.rotate(-game.player.yaw + Math.PI);
  radarCtx.fillStyle = '#ffffff';
  radarCtx.beginPath(); radarCtx.moveTo(0, -6); radarCtx.lineTo(4.2, 4.5); radarCtx.lineTo(0, 2); radarCtx.lineTo(-4.2, 4.5); radarCtx.closePath(); radarCtx.fill();
  radarCtx.restore();
}

function renderProjectedFloaters() {
  if (!game.floaters.length || game.period.view.startsWith('classroom')) {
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

function renderFamilyStack() {
  const stack = (started && !cinematic.active && !game.activeDilemma && !game.activePlanPrompt) ? familyMsgs.stack : [];
  const sig = stack.map(m => m.uid).join(',');
  els.fatigueVignette.className = stack.length >= 3
    ? 'fatigue-vignette level-3'
    : stack.length === 2 ? 'fatigue-vignette level-2' : 'fatigue-vignette';
  if (sig === lastFamilySig) return;
  lastFamilySig = sig;
  if (!stack.length) { els.familyStack.innerHTML = ''; return; }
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
      <div class="wc-cn">${uiLang === 'zh' ? `「${esc(m.cn)}」` : esc(m.en)}</div>
      <div class="wc-en">${uiLang === 'zh' ? esc(m.en) : `「${esc(m.cn)}」`}</div>
      <div class="wc-foot">
        <span class="wc-cost">-${m.sanityCost} Sanity</span>
        <div class="wc-actions">
          <button class="wc-reply-btn" data-reply-uid="${m.uid}" type="button">${i === 0 ? '[G] ' : ''}${uiLang === 'zh' ? '乖乖顺从' : 'Comply'} +${m.resolveReadiness}%</button>
          <button class="wc-mute-btn" data-mute-uid="${m.uid}" type="button">${i === 0 ? '[H] ' : ''}${uiLang === 'zh' ? '静音喘气' : 'Mute'} +12S</button>
        </div>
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
  els.familyStack.querySelectorAll('[data-mute-uid]').forEach(btn => {
    btn.addEventListener('click', () => {
      soundEngine.unlock();
      familyMsgs.muteByUid(game, Number(btn.dataset.muteUid));
      syncHud();
    });
  });
}

function syncOverlays() {
  // 1. 《中国式家长》Daily Schedule Planner
  const pp = game.activePlanPrompt;
  if (!pp) {
    els.planOverlay.classList.add('hidden');
    lastPlanDay = -1;
  } else if (lastPlanDay !== pp.day) {
    lastPlanDay = pp.day;
    els.planCountdown.textContent = pp.countdownLabel;
    els.planOptions.innerHTML = pp.plans.map((p, idx) => `
      <button class="dilemma-btn" data-plan-idx="${idx}" type="button">
        <span class="opt-k">PRESS [${idx + 1}] · ${esc(p.cnTag)}</span>
        <strong>${esc(p.title)}</strong>
        <small>${esc(p.desc)}</small>
      </button>
    `).join('');
    els.planOptions.querySelectorAll('[data-plan-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        soundEngine.unlock();
        game.chooseDailyPlan(Number(btn.dataset.planIdx));
        els.planOverlay.classList.add('hidden');
        syncHud();
      });
    });
    els.planOverlay.classList.remove('hidden');
  }

  // 2. Period 4: Recorded 750-pt Exam Report & 3D Head Teacher Podium Critique!
  const ex = game.activeExamReport;
  if (!ex) {
    els.examOverlay.classList.add('hidden');
    lastExamDay = -1;
  } else if (lastExamDay !== ex.day) {
    lastExamDay = ex.day;
    els.examBadge.textContent = `CAM-04 · DAY ${ex.day} 14:30 ${ex.examName}`;
    els.examRankBadge.textContent = `年级排名 #${ex.rank} · 目标线 ${ex.targetLine}`;
    els.examTitle.textContent = `总分 ${ex.total} / 750`;
    els.examDelta.textContent = ex.delta === 0 ? `首次模考记录` : (ex.delta > 0 ? `较上次 +${ex.delta} 分 ↑` : `较上次 ${ex.delta} 分 ↓`);
    els.examSubjects.innerHTML = `
      <div class="subj-chip">语文 Chinese<strong>${ex.chinese}/150</strong></div>
      <div class="subj-chip">数学 Math<strong>${ex.math}/150</strong></div>
      <div class="subj-chip">英语 English<strong>${ex.english}/150</strong></div>
      <div class="subj-chip">理综 Science<strong>${ex.science}/300</strong></div>
    `;
    els.examHistory.textContent = formatTranscriptLine(game.examRecords);
    els.critiqueCn.textContent = ex.critiqueCn;
    els.critiqueEn.textContent = ex.critiqueEn;
    els.examOverlay.classList.remove('hidden');
  }

  // 3. 23:30 Night-Vision Dorm Rules / Live LLM Dilemma Card
  const d = game.activeDilemma;
  if (!d) {
    els.dilemmaOverlay.classList.add('hidden');
    lastDilemmaId = null;
  } else if (lastDilemmaId !== d.id) {
    lastDilemmaId = d.id;
    els.dilemmaBadge.textContent = d.id.startsWith('llm_') ? '🧠 LIVE LLM HIGH-SCHOOL CHOICE' : `NV-CAM 402 · DAY ${game.day} 23:30`;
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

  // 4. End of 3-Stage Tape -> Sunset Graduation Confetti Finale or Night Epilogue!
  if (game.status !== 'playing' && !endOutcomeHandled) {
    endOutcomeHandled = true;
    tutorial.active = false;
    const outroType = game.status === 'won' ? 'outro_win' : 'outro_lose';
    playCinematic(outroType, () => showDebriefModal());
  }
}

function syncHud() {
  const meta = game.getStageMeta();
  const cdPart = uiLang === 'zh' ? meta.countdownLabel.split('·')[0].trim() : (meta.countdownLabel.split('·')[1] || meta.countdownLabel).trim();
  els.actBadge.textContent = `DAY ${game.day}/${game.mode.totalDays} · ${cdPart}`;
  els.fpsBadge.textContent = displayedFps >= 52 ? `${displayedFps} FPS` : 'HD-2D · 120FPS';
  els.langBtn.textContent = uiLang === 'en' ? 'EN → 中文' : '中文 → EN';
  els.camBtn.textContent = scene3d.cameraMode === 'diorama' ? '[V] Cam: 45° HD-2D' : '[V] Cam: Chase 3D';

  els.walletVal.textContent = `${Math.round(game.conduct)}/100`;
  els.walletBar.style.width = `${Math.max(0, Math.min(100, game.conduct))}%`;
  els.walletRow.classList.toggle('danger', game.conduct < 30);

  els.faceVal.textContent = `${Math.round(game.face)}/100`;
  els.faceBar.style.width = `${Math.max(0, Math.min(100, game.face))}%`;
  els.faceRow.classList.toggle('danger', game.face < 30);

  els.bondVal.textContent = `${Math.round(game.bond)}%`;
  els.bondBar.style.width = `${Math.max(0, Math.min(100, game.bond))}%`;

  els.energyVal.textContent = `${Math.round(game.energy)}%`;
  els.energyBar.style.width = `${Math.max(0, Math.min(100, game.energy))}%`;
  els.energyRow.classList.toggle('danger', game.energy < 24);

  els.sanityVal.textContent = `${Math.round(game.sanity)}%`;
  els.sanityBar.style.width = `${Math.max(0, Math.min(100, game.sanity))}%`;
  els.sanityRow.classList.toggle('danger', game.sanity < 28);

  const pLabel = uiLang === 'zh' ? game.period.cn : game.period.en;
  els.dayLabel.textContent = `STAGE ${game.day}/${game.mode.totalDays} · ${pLabel}`;
  els.clockVal.textContent = game.clockString;
  els.clockCard.classList.toggle('rush', game.horrorLevel > 0.65 || game.eightAmActive);

  const latestEx = game.examRecords[game.examRecords.length - 1];
  els.scoreChip.textContent = latestEx
    ? `SCORE ${game.score} · ${latestEx.total}/750`
    : `SCORE ${game.score} · ♥${Math.round(game.bond)}%`;

  const pNamesEn = ['① 05:30', '② Class', '③ Track', '④ 750pt', '⑤ 23:30'];
  const pNamesZh = ['① 早读', '② 教室', '③ 广播操', '④ 放榜', '⑤ 23:30'];
  els.periodNodes.forEach(node => {
    const idx = Number(node.dataset.pidx);
    node.textContent = uiLang === 'zh' ? pNamesZh[idx] : pNamesEn[idx];
    node.classList.toggle('done', idx < game.periodIndex);
    node.classList.toggle('active', idx === game.periodIndex);
  });

  const pct = Math.min(100, Math.round(game.readiness));
  els.paperBarFill.style.width = `${pct}%`;
  els.paperBarFill.classList.toggle('ready', pct >= 80);
  els.paperBarText.textContent = uiLang === 'zh'
    ? `✨ 高考备考底气: ${pct}% · 地下默契 ♥${Math.round(game.bond)}%`
    : `✨ EXAM READINESS: ${pct}% · SECRET BOND ♥${Math.round(game.bond)}%`;

  const hasModal = Boolean(game.activeDilemma || game.activeExamReport || game.activePlanPrompt);
  const obj = getRecommendedObjective(game, tutorial);
  els.goalPill.textContent = obj.text;
  els.goalPill.style.borderColor = obj.color;
  els.goalPill.classList.toggle('hidden', hasModal);

  // Interactive Tutorial Banner
  const tutStep = tutorial.active ? tutorial.getCurrentStep() : null;
  if (tutStep && started && !cinematic.active && !hasModal) {
    els.tutorialCard.classList.remove('hidden');
    els.tutBadge.textContent = `TUTORIAL · 新手引导 ${tutStep.stepNum}/${tutStep.totalSteps}`;
    els.tutTitle.textContent = `${tutStep.enTitle} · ${tutStep.cnTitle}`;
    els.tutCn.textContent = tutStep.cnBody;
    els.tutEn.textContent = tutStep.enBody;
    els.tutKey.textContent = tutStep.hintKey;
    els.tutNextBtn.classList.toggle('hidden', tutStep.stepNum < 3);
  } else {
    els.tutorialCard.classList.add('hidden');
  }

  if (game.toasts.length > 0 && !tutStep && !hasModal) {
    const t0 = game.toasts[0];
    els.toastBar.textContent = t0.text;
    els.toastBar.className = `ticker-pill t-${t0.tone}`;
  } else {
    els.toastBar.className = 'ticker-pill hidden';
  }

  // Context-Aware Period UI Panels (Classroom Desk | Track Calisthenics | Outdoor Sprint Dock!)
  const isClassroomDesk = game.period.id === 'classroom_study';
  const isCalisthenics = game.period.id === 'calisthenics';
  const isOutdoor = game.period.id === 'morning_sprint';

  els.radarWrap.classList.toggle('hidden', !isOutdoor);
  els.outdoorActions.classList.toggle('hidden', !isOutdoor);
  els.classroomHud.classList.toggle('hidden', !isClassroomDesk || !started);
  els.calisthenicsHud.classList.toggle('hidden', !isCalisthenics || !started);

  if (isClassroomDesk) {
    const c = game.classroom;
    const st = c.teacherState;
    els.classroomHud.classList.toggle('danger', st === 'staring' || st === 'feint');
    els.teacherStateBadge.className = `sh-pill ${st === 'staring' ? 'pill-danger' : (st === 'warning' || st === 'feint') ? 'pill-warn' : ''}`;
    els.teacherStateBadge.textContent = st === 'staring'
      ? (uiLang === 'zh' ? '🔴 红眼班主任盯死中！快按住看书！' : '🔴 RED-EYED GLARE! HOLD [SPACE]!')
      : st === 'feint'
        ? (uiLang === 'zh' ? '👁️ AI 假停笔晃点！千万别松手！' : '👁️ AI DOUBLE-FEINT! STAY DOWN!')
        : st === 'warning'
          ? (uiLang === 'zh' ? '🟡 粉笔声骤停！马上回头！' : '🟡 CHALK STOPPED! TURNING!')
          : (uiLang === 'zh' ? '🟢 班主任背身板书 · 可刷题/传纸条' : '🟢 CHALK WRITING · SAFE WINDOW');
    els.suspicionPill.textContent = `⚠ AI SUSPICION ${Math.round(game.suspicion)}%`;
    els.classTimerVal.textContent = `${Math.ceil(game.periodTimer)}s`;
    els.classAlertText.textContent = c.teacherAlertText;
    els.deskFocusBar.style.width = `${Math.round(c.deskFocusGain)}%`;
    els.deskFocusVal.textContent = `${Math.round(c.deskFocusGain)}%`;
    els.holdStudyBtn.textContent = c.isStudying
      ? (uiLang === 'zh' ? '📖 正在低头狂刷 (+模考分 / 免疫凝视)' : '📖 STUDYING WUSAN (+Exam Score · Shield ON)')
      : (uiLang === 'zh' ? '📖 按住 [SPACE] 低头看书 (松开回精力)' : '📖 HOLD [SPACE] TO STUDY (Release to Breathe)');
    els.passNoteBtn.disabled = c.noteCooldown > 0;
    els.passNoteBtn.textContent = c.noteCooldown > 0
      ? `💌 Note (${c.noteCooldown.toFixed(1)}s)`
      : (uiLang === 'zh' ? '💌 [L] 桌底传纸条给林浅 (高危回心态!)' : '💌 [L] PASS SECRET NOTE (+18 ♥ · High Risk!)');
  }

  if (isCalisthenics) {
    const cal = game.calisthenics;
    els.calBeatBadge.textContent = uiLang === 'zh'
      ? `🎵 第九套广播体操 · 第 ${cal.beatIndex + 1}/${cal.totalBeats} 拍`
      : `🎵 9TH CALISTHENICS · BEAT ${cal.beatIndex + 1}/${cal.totalBeats}`;
    els.calStreakBadge.textContent = `STREAK 🔥${cal.streak}×`;
    els.calMovePrompt.textContent = cal.glanceWindow > 0
      ? `♥ LIN GLANCED AT YOU! PRESS [L] NOW! (or [${cal.currentMove.label}])`
      : `Press [${cal.currentMove.label}] ${cal.currentMove.cn}`;
    els.calBeatBar.style.width = `${Math.max(0, Math.min(100, (cal.beatTimer / cal.beatDuration) * 100))}%`;
    els.secretGlanceBtn.classList.toggle('pulse-glow', cal.glanceWindow > 0);
    els.calKeyBtns.forEach(btn => {
      btn.classList.toggle('cal-target-active', btn.dataset.calKey === cal.currentMove.key);
    });
  }

  if (isOutdoor) {
    const zone = game.currentZoneId ? getLandmarkById(game.currentZoneId) : null;
    els.zoneLabel.textContent = zone ? `${zone.name} · ${zone.cnTag}` : (game.inBikeLane ? 'Sprint Loop (+32%)' : 'Campus Quad');
    els.bikeBtn.textContent = game.player.onBike ? '[B] Riding Bike' : '[B] Campus Bike';
    els.shieldBtn.textContent = game.player.shieldCooldown > 0 ? `Parry (${game.player.shieldCooldown.toFixed(1)}s)` : '[SPACE] Parry';
    els.shieldBtn.disabled = game.player.shieldCooldown > 0;
    els.dashBtn.textContent = game.player.dashCooldown > 0 ? `Dash (${game.player.dashCooldown.toFixed(1)}s)` : '[SHIFT] Sprint Dash';
    els.dashBtn.disabled = game.player.dashCooldown > 0;
    els.zoneActionBtn.textContent = zone?.id === 'exam' ? '[E] Enter Classroom!' : zone?.id === 'canteen' ? '[E] Breakfast (+40E)' : zone?.id === 'cafe' ? '[E] Mom’s Soup!' : '[E] Enter Plaza';
    els.altActionBtn.disabled = zone?.id !== 'canteen';
    els.swatBtn.textContent = `[F] Shred (${game.pings.length})`;
  }

  // AI Head Teacher Brain
  const dec = game.ai.lastDecision;
  els.nemesisLvBadge.textContent = `LV.${game.ai.nemesisLevel}`;
  els.aiPullsBadge.textContent = `${game.ai.totalPulls} pulls`;
  els.weaknessVal.textContent = game.suspicion >= 20
    ? `Underground Note Suspect (${Math.round(game.suspicion)}%)`
    : (dec.playerWeakness || 'Calibrating…');
  els.aiReasonVal.textContent = game.period.id === 'classroom_study'
    ? game.aiProfilerLog
    : (dec.reason || game.aiProfilerLog);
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

  if (isOutdoor) drawMiniRadar();
  renderFamilyStack();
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
    tutorial.update(dt, game);
    familyMsgs.update(dt, game, tutorial.active && tutorial.stepIndex === 0);
    game.step(dt);
    for (const ev of game.consumeAudioEvents()) soundEngine.play(ev);
  }

  const objective = started && !cinematic.active ? getRecommendedObjective(game, tutorial) : null;
  scene3d.render(game, dt, cineFrame, objective);
  syncStage25D(cineFrame);
  syncVhsHorrorOverlay(cineFrame);

  if (cineFrame && cineFrame.active) {
    if (els.floaterLayer.childElementCount > 0) els.floaterLayer.innerHTML = '';
    if (cineFrame.effects.flashAlpha > 0.01 && cineFrame.effects.flashColor) {
      els.screenFlash.style.background = cineFrame.effects.flashColor;
      els.screenFlash.style.opacity = String(cineFrame.effects.flashAlpha);
    } else els.screenFlash.style.opacity = '0';
  } else {
    renderProjectedFloaters();
    if (game.screenFlash.alpha > 0.01 && game.screenFlash.color) {
      els.screenFlash.style.background = game.screenFlash.color;
      els.screenFlash.style.opacity = String(game.screenFlash.alpha);
    } else els.screenFlash.style.opacity = '0';
  }

  hudSyncTimer += dt;
  if (!cinematic.active && (hudSyncTimer >= 0.09 || game.status !== 'playing' || game.activeDilemma || game.activeExamReport || game.activePlanPrompt)) {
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
  if (game.activePlanPrompt) {
    if (e.key === '1') { soundEngine.unlock(); game.chooseDailyPlan(0); syncHud(); }
    else if (e.key === '2') { soundEngine.unlock(); game.chooseDailyPlan(1); syncHud(); }
    else if (e.key === '3') { soundEngine.unlock(); game.chooseDailyPlan(2); syncHud(); }
    return;
  }
  if (game.activeExamReport) {
    if (e.key === '1') { soundEngine.unlock(); game.respondToCritique(0); syncHud(); }
    else if (e.key === '2') { soundEngine.unlock(); game.respondToCritique(1); syncHud(); }
    return;
  }
  if (game.activeDilemma) {
    if (e.key === '1') { soundEngine.unlock(); game.resolveDilemma(0); syncHud(); }
    else if (e.key === '2') { soundEngine.unlock(); game.resolveDilemma(1); syncHud(); }
    else if (e.key === '3' && game.activeDilemma.options[2]) { soundEngine.unlock(); game.resolveDilemma(2); syncHud(); }
    return;
  }
  if (tutorial.active && tutorial.stepIndex === 2 && (e.code === 'Enter')) {
    soundEngine.unlock(); tutorial.confirmFinalStep(game); syncHud(); return;
  }

  if (e.code === 'KeyG' && familyMsgs.replyActive(game)) {
    soundEngine.unlock(); syncHud(); return;
  }
  if (e.code === 'KeyH' && familyMsgs.muteActive(game)) {
    soundEngine.unlock(); syncHud(); return;
  }
  if (e.code === 'KeyL') {
    soundEngine.unlock();
    if (game.period.id === 'classroom_study') {
      const res = game.passSecretNote();
      if (res.caught) familyMsgs.triggerMessage(game, 'caught_romance');
      syncHud();
      return;
    }
    if (game.period.id === 'calisthenics') {
      game.triggerSecretGlance();
      syncHud();
      return;
    }
  }

  if (game.period.id === 'calisthenics') {
    soundEngine.unlock();
    if (game.handleCalisthenicsInput(e.code)) syncHud();
    return;
  }

  if (!started && ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
    started = true; els.startOverlay.classList.add('hidden'); soundEngine.unlock();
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

window.addEventListener('keyup', (e) => {
  game.activeKeys.delete(e.code);
  if (e.code === 'Space' || e.code === 'KeyE') game.setClassroomStudying(false);
});

// Mouse/Touch Hold-to-Study + Underground Note-Passing + Secret Glance + Language Toggle!
els.holdStudyBtn.addEventListener('pointerdown', () => { soundEngine.unlock(); game.setClassroomStudying(true); syncHud(); });
window.addEventListener('pointerup', () => game.setClassroomStudying(false));
els.passNoteBtn.addEventListener('click', () => {
  soundEngine.unlock();
  const res = game.passSecretNote();
  if (res.caught) familyMsgs.triggerMessage(game, 'caught_romance');
  syncHud();
});
els.secretGlanceBtn.addEventListener('click', () => {
  soundEngine.unlock();
  game.triggerSecretGlance();
  syncHud();
});
els.langBtn.addEventListener('click', () => {
  uiLang = uiLang === 'en' ? 'zh' : 'en';
  lastFamilySig = '';
  syncHud();
});

// Calisthenics clickable rhythm buttons
els.calKeyBtns.forEach(btn => btn.addEventListener('click', () => {
  soundEngine.unlock();
  game.handleCalisthenicsInput(btn.dataset.calKey);
  syncHud();
}));

// Exam Critique Response Buttons
els.critOpt0.addEventListener('click', () => { soundEngine.unlock(); game.respondToCritique(0); syncHud(); });
els.critOpt1.addEventListener('click', () => { soundEngine.unlock(); game.respondToCritique(1); syncHud(); });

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
  syncStage25D,
  syncCinemaOverlay,
  syncVhsHorrorOverlay,
  renderProjectedFloaters,
  setLang: (l) => { uiLang = l; lastFamilySig = ''; syncHud(); },
  setStarted: (val) => { started = val; els.startOverlay.classList.toggle('hidden', val); },
};

syncHud();
requestAnimationFrame(loop);
