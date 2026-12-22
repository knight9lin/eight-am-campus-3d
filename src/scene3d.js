// GAOKAO 05:30 (高三最后五天) — Refined Makoto Shinkai Anime 3D Campus Renderer (120fps Three.js)
// Zero blocky primitive boxes:
//  - RoundedBoxGeometry beveled architectural forms + procedural height/bump relief maps
//  - ExtrudeGeometry curved semicircular arches & sweeping Chinese upturned pagoda roofs
//  - Real EffectComposer + UnrealBloomPass golden anime movie halation + Volumetric Sunbeams (丁达尔光束)
//  - Distant Makoto Shinkai layered mountain valley horizon + towering anime cumulonimbus clouds (积雨云)
//  - Ground Contact Ambient Occlusion (AO) decals + organic TubeGeometry branching trees + flowering shrubs
//  - Sculpted LatheGeometry + TubeGeometry stylized anime student avatar & sleek spoked Campus Bike

import * as THREE from '../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/jsm/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from '../vendor/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from '../vendor/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from '../vendor/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from '../vendor/jsm/postprocessing/OutputPass.js';
import { LANDMARKS, TREE_SPOTS, LAMP_POSTS, FOUNTAIN, WORLD_HALF, getLandmarkById } from './worldData.js';
import { ClassroomAndSquad3D } from './classroom3d.js';

// ============================================================================
// 1. PROCEDURAL HIGH-CRAFT ARCHITECTURAL, BUMP, AO & ANIME TEXTURE GENERATORS
// ============================================================================

function makeSignTexture(enText, cnText, accentHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext('2d');
  const bg = ctx.createLinearGradient(0, 0, 0, 148);
  bg.addColorStop(0, 'rgba(18, 25, 44, 0.96)');
  bg.addColorStop(1, 'rgba(9, 13, 25, 0.96)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, 504, 140, 18);
  ctx.fill();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.beginPath();
  ctx.roundRect(10, 10, 492, 54, 10);
  ctx.fill();

  ctx.fillStyle = accentHex;
  ctx.font = '900 42px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(enText.toUpperCase(), 256, 61);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 38px "Microsoft YaHei", "Segoe UI", sans-serif';
  ctx.fillText(cnText, 256, 117);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeAoDiscTexture(strength = 0.42) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 124);
  g.addColorStop(0.0, `rgba(10, 18, 32, ${strength})`);
  g.addColorStop(0.55, `rgba(10, 18, 32, ${strength * 0.55})`);
  g.addColorStop(1.0, 'rgba(10, 18, 32, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function makeFacadeTextures(baseHex, dadoHex, trimHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, baseHex);
  g.addColorStop(0.70, baseHex);
  g.addColorStop(1.0, dadoHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural stone-course masonry & warm plaster speckle
  for (let i = 0; i < 650; i++) {
    const x = (((Math.sin(i * 12.7) * 43758.5) % 1 + 1) % 1) * 512;
    const y = (((Math.sin(i * 78.3) * 19283.7) % 1 + 1) % 1) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(30,41,59,0.05)';
    ctx.fillRect(x, y, 4, 4);
  }
  ctx.strokeStyle = 'rgba(30,41,59,0.07)';
  ctx.lineWidth = 1.5;
  for (let y = 24; y < 512; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  for (const fy of [165, 335]) {
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, fy, 512, 13);
    ctx.fillStyle = 'rgba(15,23,42,0.18)';
    ctx.fillRect(0, fy + 13, 512, 6);
  }
  ctx.fillStyle = dadoHex;
  ctx.fillRect(0, 444, 512, 68);

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.anisotropy = 4;

  // Companion grayscale bump/height relief map
  const bc = document.createElement('canvas');
  bc.width = 256;
  bc.height = 256;
  const bctx = bc.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#4c4c4c';
  for (let y = 12; y < 256; y += 16) bctx.fillRect(0, y, 256, 1.5);
  for (const fy of [82, 167]) {
    bctx.fillStyle = '#d8d8d8';
    bctx.fillRect(0, fy, 256, 6);
  }
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  return { map, bumpMap };
}

function makeRoofTileTextures(baseHex, ribHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 22) {
    const gr = ctx.createLinearGradient(x, 0, x + 22, 0);
    gr.addColorStop(0.0, 'rgba(0,0,0,0.22)');
    gr.addColorStop(0.35, ribHex);
    gr.addColorStop(0.75, baseHex);
    gr.addColorStop(1.0, 'rgba(0,0,0,0.24)');
    ctx.fillStyle = gr;
    ctx.fillRect(x, 0, 22, 256);
  }
  for (let y = 0; y < 256; y += 26) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(0, y, 256, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.11)';
    ctx.fillRect(0, y + 4, 256, 2);
  }
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 2);

  const bc = document.createElement('canvas');
  bc.width = 128;
  bc.height = 128;
  const bctx = bc.getContext('2d');
  for (let x = 0; x < 128; x += 11) {
    const gr = bctx.createLinearGradient(x, 0, x + 11, 0);
    gr.addColorStop(0, '#303030');
    gr.addColorStop(0.5, '#e5e5e5');
    gr.addColorStop(1, '#303030');
    bctx.fillStyle = gr;
    bctx.fillRect(x, 0, 11, 128);
  }
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 2);
  return { map, bumpMap };
}

function makeGlassCurtainTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 240, 512);
  g.addColorStop(0.0, '#bae6fd');
  g.addColorStop(0.45, '#38bdf8');
  g.addColorStop(0.8, '#0284c7');
  g.addColorStop(1.0, '#1e3a5f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.28)';
  ctx.beginPath();
  ctx.moveTo(55, 0); ctx.lineTo(155, 0); ctx.lineTo(25, 512); ctx.lineTo(-55, 512);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(285, 0); ctx.lineTo(355, 0); ctx.lineTo(220, 512); ctx.lineTo(165, 512);
  ctx.fill();
  ctx.restore();

  for (const fy of [118, 282, 444]) {
    const glow = ctx.createLinearGradient(0, fy - 42, 0, fy + 16);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.0)');
    glow.addColorStop(0.6, 'rgba(254, 240, 138, 0.36)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0.58)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, fy - 42, 512, 58);
  }

  ctx.fillStyle = '#1e293b';
  for (let x = 0; x <= 512; x += 64) ctx.fillRect(x - 3, 0, 6, 512);
  for (let y = 0; y <= 512; y += 168) ctx.fillRect(0, y - 5, 512, 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeLedBannerTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 72;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#1a0509';
  ctx.fillRect(0, 0, 512, 72);
  ctx.strokeStyle = '#991b1b';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 68);
  ctx.fillStyle = '#ff4264';
  ctx.font = '900 32px "Microsoft YaHei", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ 距高考最后 5 天 · 05:30 早读冲刺 ★', 256, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAnimeFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#ffe4cc';
  ctx.fillRect(0, 0, 256, 256);

  const drawBlush = (cx, cy) => {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 19);
    g.addColorStop(0, 'rgba(255, 128, 148, 0.48)');
    g.addColorStop(1, 'rgba(255, 128, 148, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.fill();
  };
  drawBlush(96, 152);
  drawBlush(160, 152);

  const drawEye = (ex) => {
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath(); ctx.ellipse(ex, 130, 10, 14.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.ellipse(ex, 135, 6.8, 6.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex - 3.6, 124, 3.9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 3.2, 134, 1.9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3.6;
    ctx.beginPath(); ctx.arc(ex, 130, 13, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ex - 9, 108); ctx.quadraticCurveTo(ex, 103, ex + 9, 108); ctx.stroke();
  };
  drawEye(108);
  drawEye(148);

  ctx.strokeStyle = '#9f4a45';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(128, 156, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSkyDomeTexture(topHex, midHex, botHex, addStars = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, topHex);
  g.addColorStop(0.46, midHex);
  g.addColorStop(0.78, botHex);
  g.addColorStop(1.0, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  if (addStars) {
    for (let i = 0; i < 160; i++) {
      const sx = (((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1) * 512;
      const sy = (((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1) * 135;
      const r = (i % 4 === 0) ? 1.65 : 0.9;
      ctx.fillStyle = `rgba(255, 252, 235, ${0.44 + (i % 5) * 0.12})`;
      ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCampusGroundTexture() {
  const size = 1536;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const toPx = (worldCoord) => ((worldCoord + WORLD_HALF) / (WORLD_HALF * 2)) * size;
  const scale = size / (WORLD_HALF * 2);

  // 1. Painterly Makoto Shinkai Sunlit Lawn with Organic Clover & Warm Sunlight Puddles
  const grassGrad = ctx.createRadialGradient(size * 0.5, size * 0.44, 70, size * 0.5, size * 0.5, size * 0.72);
  grassGrad.addColorStop(0, '#67c273');
  grassGrad.addColorStop(0.55, '#52a862');
  grassGrad.addColorStop(1, '#3d8b51');
  ctx.fillStyle = grassGrad;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(255, 252, 214, 0.065)';
  for (let i = 0; i < size; i += 54) ctx.fillRect(i, 0, 26, size);
  for (let i = 0; i < 1200; i++) {
    const gx = (((Math.sin(i * 19.19) * 43758.5) % 1 + 1) % 1) * size;
    const gy = (((Math.sin(i * 91.73) * 19283.7) % 1 + 1) % 1) * size;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(217, 249, 157, 0.19)' : i % 3 === 1 ? 'rgba(22, 101, 52, 0.13)' : 'rgba(254, 240, 138, 0.14)';
    ctx.beginPath(); ctx.arc(gx, gy, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  // 2. Refined Flagstone Boulevards with Warm Brick Kerbs & Subtle Stone Variation
  const drawRoad = (wx, wz, ww, wd, col = '#ede5d5') => {
    const rx = toPx(wx - ww / 2);
    const rz = toPx(wz - wd / 2);
    const rw = ww * scale;
    const rd = wd * scale;
    ctx.fillStyle = '#bc8a6f';
    ctx.beginPath(); ctx.roundRect(rx - 7, rz - 7, rw + 14, rd + 14, 10); ctx.fill();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.roundRect(rx, rz, rw, rd, 6); ctx.fill();
    ctx.strokeStyle = 'rgba(120, 108, 92, 0.16)';
    ctx.lineWidth = 1.5;
    const step = 20;
    for (let tx = rx + step; tx < rx + rw; tx += step) {
      ctx.beginPath(); ctx.moveTo(tx, rz); ctx.lineTo(tx, rz + rd); ctx.stroke();
    }
    for (let ty = rz + step; ty < rz + rd; ty += step) {
      ctx.beginPath(); ctx.moveTo(rx, ty); ctx.lineTo(rx + rw, ty); ctx.stroke();
    }
  };
  drawRoad(0, 0, 10.5, 86);
  drawRoad(0, 0, 86, 10.5);
  drawRoad(0, -21, 78, 9.5);
  drawRoad(0, 20, 78, 9.5);
  drawRoad(-32, 0, 9.5, 54);
  drawRoad(32, 0, 9.5, 54);

  // 3. Central Stone Courtyard + Decorative Radial Paving + Yellow Sprint Loop
  const cx = toPx(0);
  const cz = toPx(0);
  ctx.beginPath(); ctx.arc(cx, cz, 18.8 * scale, 0, Math.PI * 2); ctx.fillStyle = '#bc8a6f'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cz, 18.1 * scale, 0, Math.PI * 2); ctx.fillStyle = '#e9e0ce'; ctx.fill();

  ctx.strokeStyle = 'rgba(120, 108, 92, 0.22)';
  ctx.lineWidth = 2;
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 5.6 * scale, cz + Math.sin(ang) * 5.6 * scale);
    ctx.lineTo(cx + Math.cos(ang) * 18.1 * scale, cz + Math.sin(ang) * 18.1 * scale);
    ctx.stroke();
  }

  ctx.beginPath(); ctx.arc(cx, cz, 13.0 * scale, 0, Math.PI * 2); ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 6.2 * scale; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cz, 13.0 * scale, 0, Math.PI * 2); ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 5.0 * scale; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cz, 13.0 * scale, 0, Math.PI * 2); ctx.setLineDash([20, 16]); ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.setLineDash([]);

  // 4. Authentic Chinese School Red Plastic Running Track + Inner Turf Field
  const tx = toPx(0);
  const tz = toPx(35);
  const rw = 33 * scale;
  const rh = 15.2 * scale;
  ctx.save();
  ctx.beginPath(); ctx.roundRect(tx - rw / 2, tz - rh / 2, rw, rh, rh / 2); ctx.fillStyle = '#c44545'; ctx.fill();
  ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 4; ctx.stroke();
  for (const inset of [12, 24, 36]) {
    ctx.beginPath();
    ctx.roundRect(tx - rw / 2 + inset, tz - rh / 2 + inset, rw - inset * 2, rh - inset * 2, Math.max(8, (rh - inset * 2) / 2));
    ctx.strokeStyle = inset === 36 ? '#ffffff' : 'rgba(255,255,255,0.68)';
    ctx.lineWidth = inset === 36 ? 3.5 : 2;
    ctx.stroke();
  }
  ctx.beginPath(); ctx.roundRect(tx - rw / 2 + 40, tz - rh / 2 + 40, rw - 80, rh - 80, 26); ctx.fillStyle = '#3f9d57'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(tx, tz - rh / 2 + 42); ctx.lineTo(tx, tz + rh / 2 - 42); ctx.stroke();
  ctx.beginPath(); ctx.arc(tx, tz, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // 5. Crisp White Crosswalks
  ctx.fillStyle = '#ffffff';
  for (let i = -3; i <= 3; i++) {
    ctx.fillRect(toPx(i * 1.45) - 5, toPx(-19.5), 10, 34);
    ctx.fillRect(toPx(i * 1.45) - 5, toPx(18.5), 10, 34);
  }

  // 6. Soft Baked Ambient Occlusion Shadow Pools under Every Building & Tree!
  for (const lm of LANDMARKS) {
    if (!lm.body) continue;
    const bx = toPx(lm.body.x);
    const bz = toPx(lm.body.z);
    const bw = (lm.body.w + 4.5) * scale;
    const bd = (lm.body.d + 4.5) * scale;
    ctx.fillStyle = 'rgba(12, 24, 34, 0.24)';
    ctx.beginPath(); ctx.roundRect(bx - bw / 2, bz - bd / 2, bw, bd, 18); ctx.fill();
  }
  for (const tr of TREE_SPOTS) {
    const sx = toPx(tr.x);
    const sz = toPx(tr.z);
    const sg = ctx.createRadialGradient(sx, sz, 6, sx, sz, 5.0 * scale);
    sg.addColorStop(0, 'rgba(18, 42, 26, 0.38)');
    sg.addColorStop(1, 'rgba(18, 42, 26, 0.0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sz, 5.0 * scale, 0, Math.PI * 2); ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const SKY_THEMES = {
  morning_rush: {
    sky: new THREE.Color('#6698e8'),
    fog: new THREE.Color('#a0c2f6'),
    sunColor: new THREE.Color('#ffbe88'),
    sunInt: 1.55,
    sunPos: new THREE.Vector3(46, 26, -34),
    hemiSky: new THREE.Color('#b6d6ff'),
    hemiGnd: new THREE.Color('#5a5a72'),
    hemiInt: 1.15,
    lampInt: 0.35,
    windowEmissive: 0.55,
    beamOpacity: 0.07,
    mountainColor: new THREE.Color('#5473b8'),
  },
  day: {
    sky: new THREE.Color('#4db6ff'),
    fog: new THREE.Color('#a8dfff'),
    sunColor: new THREE.Color('#fff6e0'),
    sunInt: 1.92,
    sunPos: new THREE.Vector3(38, 62, 26),
    hemiSky: new THREE.Color('#dcf4ff'),
    hemiGnd: new THREE.Color('#4f7c58'),
    hemiInt: 1.24,
    lampInt: 0.0,
    windowEmissive: 0.14,
    beamOpacity: 0.055,
    mountainColor: new THREE.Color('#5c9ad6'),
  },
  sunset: {
    sky: new THREE.Color('#ff7c5c'),
    fog: new THREE.Color('#ffae88'),
    sunColor: new THREE.Color('#ff964f'),
    sunInt: 1.85,
    sunPos: new THREE.Vector3(-52, 20, 22),
    hemiSky: new THREE.Color('#ffc499'),
    hemiGnd: new THREE.Color('#5c4654'),
    hemiInt: 1.0,
    lampInt: 1.0,
    windowEmissive: 0.78,
    beamOpacity: 0.095,
    mountainColor: new THREE.Color('#6b3c6e'),
  },
  night: {
    sky: new THREE.Color('#132042'),
    fog: new THREE.Color('#192952'),
    sunColor: new THREE.Color('#80a8ff'),
    sunInt: 0.62,
    sunPos: new THREE.Vector3(-28, 44, -26),
    hemiSky: new THREE.Color('#3b5599'),
    hemiGnd: new THREE.Color('#182138'),
    hemiInt: 0.76,
    lampInt: 2.3,
    windowEmissive: 1.0,
    beamOpacity: 0.0,
    mountainColor: new THREE.Color('#131e3d'),
  },
  blackout: {
    sky: new THREE.Color('#0a1024'),
    fog: new THREE.Color('#101836'),
    sunColor: new THREE.Color('#6488e8'),
    sunInt: 0.48,
    sunPos: new THREE.Vector3(-24, 42, -26),
    hemiSky: new THREE.Color('#2a3f78'),
    hemiGnd: new THREE.Color('#0e1424'),
    hemiInt: 0.64,
    lampInt: 2.7,
    windowEmissive: 1.0,
    beamOpacity: 0.0,
    mountainColor: new THREE.Color('#0a1026'),
  },
};

export class CampusScene3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.cameraMode = 'diorama';

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;

    this.scene = new THREE.Scene();
    this.scene.background = SKY_THEMES.morning_rush.sky.clone();
    this.scene.fog = new THREE.FogExp2(SKY_THEMES.morning_rush.fog.getHex(), 0.0021);

    // Makoto Shinkai Procedural Gradient Skydome + Glowing Sun Orb + Towering Cumulonimbus Clouds!
    this.skyTextures = {
      morning_rush: makeSkyDomeTexture('#26489a', '#6ca2f2', '#ffd3b0', false),
      day: makeSkyDomeTexture('#1878ee', '#58c2ff', '#dbf5ff', false),
      sunset: makeSkyDomeTexture('#281a5c', '#e95656', '#ffcf70', false),
      night: makeSkyDomeTexture('#070e28', '#132352', '#253970', true),
      blackout: makeSkyDomeTexture('#040714', '#0b1433', '#16224a', true),
    };
    this.currentSkyKey = 'morning_rush';
    this.skyDomeMat = new THREE.MeshBasicMaterial({ map: this.skyTextures.morning_rush, side: THREE.BackSide, fog: false });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(230, 32, 20), this.skyDomeMat);
    this.scene.add(this.skyDome);

    this.sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(9.5, 22, 18),
      new THREE.MeshBasicMaterial({ color: 0xffe8b0, fog: false })
    );
    this.scene.add(this.sunOrb);

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 360);
    this.camPos = new THREE.Vector3(-24, 34, 24);
    this.camLook = new THREE.Vector3(-12, 1, -14);

    // Real Makoto Shinkai Subtle Movie Bloom Post-Processing Pipeline
    // Explicit UnsignedByteType + 4x MSAA render target prevents HalfFloat NaN black-box propagation on ALL GPUs/SwiftShader!
    this.composer = null;
    try {
      const rt = new THREE.WebGLRenderTarget(window.innerWidth, window.innerHeight, {
        type: THREE.UnsignedByteType,
        samples: 4,
      });
      this.composer = new EffectComposer(this.renderer, rt);
      this.composer.addPass(new RenderPass(this.scene, this.camera));
      this.bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        0.24,
        0.58,
        0.78
      );
      this.composer.addPass(this.bloomPass);
      this.composer.addPass(new OutputPass());
    } catch {
      this.composer = null;
    }

    // Warm Shinkai Key Sun + Sky Hemisphere + Soft Back Rim Light
    this.hemiLight = new THREE.HemisphereLight(0xb6d6ff, 0x5a5a72, 1.15);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffbe88, 1.65);
    this.sunLight.position.set(46, 26, -34);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -64;
    this.sunLight.shadow.camera.right = 64;
    this.sunLight.shadow.camera.top = 64;
    this.sunLight.shadow.camera.bottom = -64;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 165;
    this.sunLight.shadow.bias = -0.00045;
    this.scene.add(this.sunLight);

    const rimLight = new THREE.DirectionalLight(0xa5d8ff, 0.48);
    rimLight.position.set(-42, 30, 48);
    this.scene.add(rimLight);

    // Dynamic pools
    this.clouds = [];
    this.sunbeams = [];
    this.dormWindowMats = [];
    this.otherWindowMats = [];
    this.lampLights = [];
    this.lampBulbMats = [];
    this.padRings = {};
    this.treeCanopies = [];
    this.canteenLanterns = [];
    this.fountainJets = [];
    this.flagMeshes = [];
    this.particles3D = [];

    this.sparkMeshes = new Map();
    this.pingMeshes = new Map();
    this.baitMeshes = new Map();
    this.npcMeshes = new Map();
    this.noiseMeshes = new Map();
    this.shockMeshes = new Map();
    this.afterimagePool = [];

    this.aoTex = makeAoDiscTexture(0.45);
    this.buildDistantHorizonAndSunbeams();
    this.buildStaticCampus();
    this.buildPlayerAvatar();
    this.buildWaypointGuide();
    this.buildDynamicBeaconsAndCones();
    this.buildDriftingGinkgoLeaves();
    this.buildGraduationPaperConfetti();
    this.classroomStage = new ClassroomAndSquad3D(this.scene);

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (this.composer) this.composer.setSize(w, h);
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'diorama' ? 'chase' : 'diorama';
    return this.cameraMode;
  }

  // Distant Layered Makoto Shinkai Mountains + Towering Cumulonimbus Clouds + Volumetric Sunbeams!
  buildDistantHorizonAndSunbeams() {
    // 1. Soft Rolling Mountain Valley Ring encircling the campus (eliminates floating-board look!)
    this.mountainMat = new THREE.MeshBasicMaterial({ color: 0x5c9ad6, transparent: true, opacity: 0.72, fog: true });
    for (let i = 0; i < 20; i++) {
      const ang = (i / 20) * Math.PI * 2;
      const dist = 135 + (i % 3) * 18;
      const mh = 18 + (i % 4) * 9;
      const mr = 28 + (i % 3) * 12;
      const mt = new THREE.Mesh(new THREE.ConeGeometry(mr, mh, 12), this.mountainMat);
      mt.scale.set(1.4, 1.0, 0.85);
      mt.position.set(Math.cos(ang) * dist, mh * 0.42 - 1.5, Math.sin(ang) * dist);
      mt.rotation.y = ang;
      this.scene.add(mt);
    }

    // 2. Iconic Towering Makoto Shinkai Cumulonimbus Clouds (高耸新海诚积雨云) + Drifting Sky Clouds
    const cloudTopMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.90, fog: false });
    const cloudShadeMat = new THREE.MeshBasicMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.78, fog: false });
    for (let i = 0; i < 10; i++) {
      const cg = new THREE.Group();
      const puffs = i < 3
        ? [ // 3 Majestic Towering Anime Cumulonimbus Pillars on the far northern/sunset horizon!
            [0, 0, 0, 11, 6, 7, 1],
            [-8, 2, 1, 8, 5, 6, 1],
            [8, 3, -1, 9, 5.5, 6, 0],
            [0, 8, 0, 8.5, 7, 6.5, 0],
            [3, 14, 1, 6.2, 5.8, 5.5, 0],
            [-3, 11, -1, 5.5, 5.2, 5, 0],
          ]
        : [
            [0, 0, 0, 5.4, 2.4, 3.3, 0],
            [4.5, -0.3, 0.7, 3.9, 2.0, 2.7, 1],
            [-4.2, -0.4, -0.4, 3.6, 1.9, 2.5, 1],
            [1.4, 1.5, -0.3, 3.3, 1.9, 2.5, 0],
          ];
      for (const [px, py, pz, sx, sy, sz, isShade] of puffs) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), isShade ? cloudShadeMat : cloudTopMat);
        m.position.set(px, py, pz);
        m.scale.set(sx, sy, sz);
        cg.add(m);
      }
      if (i < 3) {
        cg.position.set(-75 + i * 75, 26 + (i % 2) * 8, -145);
      } else {
        cg.position.set(-95 + (i - 3) * 32, 46 + (i % 3) * 7, -85 + (i % 4) * 38);
      }
      this.scene.add(cg);
      this.clouds.push({ group: cg, speed: i < 3 ? 0.25 : 0.75 + (i % 3) * 0.3 });
    }

    // 3. Five Volumetric Diagonal Makoto Shinkai Sunbeams (丁达尔光束)
    this.sunbeamMat = new THREE.MeshBasicMaterial({
      color: 0xfff3c4,
      transparent: true,
      opacity: 0.06,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    });
    const beamSpots = [
      [-18, 22, -16], [0, 24, -10], [16, 22, -14], [-8, 20, 6], [12, 20, 8],
    ];
    for (let i = 0; i < beamSpots.length; i++) {
      const [bx, by, bz] = beamSpots[i];
      const bm = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 5.2, 48, 12, 1, true), this.sunbeamMat);
      bm.position.set(bx, by, bz);
      bm.rotation.z = -0.36;
      bm.rotation.x = 0.14;
      this.scene.add(bm);
      this.sunbeams.push({ mesh: bm, baseZ: -0.36, phase: i * 1.3 });
    }
  }

  // Helper: Sweeping Curved Architectural Roof (smooth concave Chinese/Japanese anime eaves!)
  addSweptPitchedRoof(parent, w, d, baseY, peakH, roofMat, trimMat, curvedEaves = false) {
    const eave = new THREE.Mesh(new RoundedBoxGeometry(w + 2.4, 0.58, d + 2.4, 3, 0.18), trimMat);
    eave.position.y = baseY + 0.25;
    eave.castShadow = true;
    parent.add(eave);

    if (curvedEaves) {
      // Extruded smooth concave upturned Chinese pagoda roof profile!
      const halfD = d / 2 + 1.5;
      const shape = new THREE.Shape();
      shape.moveTo(-halfD, 0);
      shape.quadraticCurveTo(-halfD * 0.35, peakH * 0.32, 0, peakH);
      shape.quadraticCurveTo(halfD * 0.35, peakH * 0.32, halfD, 0);
      shape.lineTo(halfD - 0.35, -0.25);
      shape.quadraticCurveTo(halfD * 0.3, peakH * 0.2, 0, peakH - 0.42);
      shape.quadraticCurveTo(-halfD * 0.3, peakH * 0.2, -halfD + 0.35, -0.25);
      shape.closePath();
      const geo = new THREE.ExtrudeGeometry(shape, { depth: w + 2.2, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 2 });
      geo.center();
      const mesh = new THREE.Mesh(geo, roofMat);
      mesh.rotation.y = Math.PI / 2;
      mesh.position.set(0, baseY + 0.45 + peakH * 0.5, 0);
      mesh.castShadow = true;
      parent.add(mesh);
    } else {
      const slopeLen = Math.hypot(d / 2 + 1.3, peakH);
      const slopeAng = Math.atan2(peakH, d / 2 + 1.3);
      const frontSlope = new THREE.Mesh(new RoundedBoxGeometry(w + 2.2, 0.46, slopeLen, 2, 0.12), roofMat);
      frontSlope.position.set(0, baseY + 0.45 + peakH / 2, (d / 2 + 1.3) / 2);
      frontSlope.rotation.x = slopeAng;
      frontSlope.castShadow = true;
      const backSlope = new THREE.Mesh(new RoundedBoxGeometry(w + 2.2, 0.46, slopeLen, 2, 0.12), roofMat);
      backSlope.position.set(0, baseY + 0.45 + peakH / 2, -(d / 2 + 1.3) / 2);
      backSlope.rotation.x = -slopeAng;
      backSlope.castShadow = true;
      parent.add(frontSlope, backSlope);

      const gableShape = new THREE.Shape();
      gableShape.moveTo(-(d / 2 + 0.2), 0);
      gableShape.lineTo(d / 2 + 0.2, 0);
      gableShape.lineTo(0, peakH + 0.15);
      gableShape.closePath();
      const gableGeo = new THREE.ShapeGeometry(gableShape);
      const gL = new THREE.Mesh(gableGeo, trimMat); gL.rotation.y = -Math.PI / 2; gL.position.set(-w / 2 - 0.02, baseY + 0.45, 0);
      const gR = new THREE.Mesh(gableGeo, trimMat); gR.rotation.y = Math.PI / 2; gR.position.set(w / 2 + 0.02, baseY + 0.45, 0);
      parent.add(gL, gR);
    }

    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, w + 2.6, 12), trimMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.y = baseY + 0.52 + peakH;
    parent.add(ridge);
  }

  // Helper: Recessed arched/beveled multi-pane window with sculpted sill
  addFramedWindow(parent, wx, wy, wz, winMat, frameMat, rotY = 0) {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = rotY;
    const frame = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.82, 0.28, 2, 0.07), frameMat);
    const glass = new THREE.Mesh(new RoundedBoxGeometry(2.04, 1.46, 0.30, 2, 0.04), winMat);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.5, 0.34), frameMat);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.08, 0.34), frameMat);
    const sill = new THREE.Mesh(new RoundedBoxGeometry(2.65, 0.22, 0.48, 2, 0.06), frameMat);
    sill.position.set(0, -0.96, 0.14);
    wg.add(frame, glass, mullionV, mullionH, sill);
    parent.add(wg);
  }

  // Helper: Sculpted Semicircular Arched Entrance Frame!
  addArchedDoorway(parent, y, z, w, h, trimMat, glassMat, rotY = 0) {
    const g = new THREE.Group();
    g.position.set(0, y, z);
    g.rotation.y = rotY;
    const archR = w / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-archR - 0.35, 0);
    shape.lineTo(-archR - 0.35, h - archR);
    shape.absarc(0, h - archR, archR + 0.35, Math.PI, 0, true);
    shape.lineTo(archR + 0.35, 0);
    shape.lineTo(archR, 0);
    shape.lineTo(archR, h - archR);
    shape.absarc(0, h - archR, archR, 0, Math.PI, false);
    shape.lineTo(-archR, 0);
    shape.closePath();
    const archGeo = new THREE.ExtrudeGeometry(shape, { depth: 0.45, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.07, bevelSegments: 2 });
    const archMesh = new THREE.Mesh(archGeo, trimMat);
    archMesh.position.z = -0.22;
    const doorPane = new THREE.Mesh(new RoundedBoxGeometry(w - 0.1, h - 0.25, 0.16, 2, 0.04), glassMat);
    doorPane.position.set(0, (h - 0.25) / 2, -0.05);
    g.add(archMesh, doorPane);
    parent.add(g);
  }

  buildStaticCampus() {
    // 1. High-Res Sunlit Paved & Lawn Ground Plane
    const gndMat = new THREE.MeshStandardMaterial({
      map: makeCampusGroundTexture(),
      roughness: 0.85,
      metalness: 0.03,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_HALF * 2, WORLD_HALF * 2), gndMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    const outerGnd = new THREE.Mesh(
      new THREE.PlaneGeometry(380, 380),
      new THREE.MeshStandardMaterial({ color: 0x3b8c52, roughness: 0.94 })
    );
    outerGnd.rotation.x = -Math.PI / 2;
    outerGnd.position.y = -0.06;
    this.scene.add(outerGnd);

    // Beveled Brick & Wrought-Iron Perimeter Wall
    const wallBrickMat = new THREE.MeshStandardMaterial({ color: 0xc97458, roughness: 0.76 });
    const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xf7f2e8, roughness: 0.56 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.58, roughness: 0.36 });
    for (const [wx, wz, ww, wd] of [
      [0, -WORLD_HALF, WORLD_HALF * 2, 0.85],
      [0, WORLD_HALF, WORLD_HALF * 2, 0.85],
      [-WORLD_HALF, 0, 0.85, WORLD_HALF * 2],
      [WORLD_HALF, 0, 0.85, WORLD_HALF * 2],
    ]) {
      const m = new THREE.Mesh(new RoundedBoxGeometry(ww, 1.85, wd, 2, 0.12), wallBrickMat);
      m.position.set(wx, 0.92, wz); m.receiveShadow = true;
      const cap = new THREE.Mesh(new RoundedBoxGeometry(ww + 0.25, 0.3, wd + 0.25, 2, 0.08), stoneTrimMat);
      cap.position.set(wx, 1.94, wz);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.14, wd * 0.4), ironMat);
      rail.position.set(wx, 2.75, wz);
      this.scene.add(m, cap, rail);
    }

    // Procedural Bump-Mapped Architectural Materials
    const dormTex = makeFacadeTextures('#f6f0e6', '#d8cfc0', '#e5dccb');
    const examTex = makeFacadeTextures('#f9f6f0', '#dfd6c8', '#d97757');
    const cantTex = makeFacadeTextures('#fff4e2', '#e8ccb0', '#c84b4b');
    const gateTex = makeFacadeTextures('#f8ecee', '#dfc5ca', '#b4536b');
    const dormWallMat = new THREE.MeshStandardMaterial({ map: dormTex.map, bumpMap: dormTex.bumpMap, bumpScale: 0.14, roughness: 0.70 });
    const examWallMat = new THREE.MeshStandardMaterial({ map: examTex.map, bumpMap: examTex.bumpMap, bumpScale: 0.14, roughness: 0.66 });
    const canteenWallMat = new THREE.MeshStandardMaterial({ map: cantTex.map, bumpMap: cantTex.bumpMap, bumpScale: 0.14, roughness: 0.68 });
    const gateWallMat = new THREE.MeshStandardMaterial({ map: gateTex.map, bumpMap: gateTex.bumpMap, bumpScale: 0.14, roughness: 0.70 });

    const glassCurtainMat = new THREE.MeshStandardMaterial({
      map: makeGlassCurtainTexture(),
      roughness: 0.12,
      metalness: 0.32,
      emissive: new THREE.Color('#0ea5e9'),
      emissiveIntensity: 0.22,
    });
    const slateTex = makeRoofTileTextures('#334155', '#52647c');
    const crimsonTex = makeRoofTileTextures('#9e2a2b', '#c43b3d');
    const tealTex = makeRoofTileTextures('#1f4e5f', '#327890');
    const slateRoofMat = new THREE.MeshStandardMaterial({ map: slateTex.map, bumpMap: slateTex.bumpMap, bumpScale: 0.18, roughness: 0.52 });
    const crimsonRoofMat = new THREE.MeshStandardMaterial({ map: crimsonTex.map, bumpMap: crimsonTex.bumpMap, bumpScale: 0.18, roughness: 0.48 });
    const tealRoofMat = new THREE.MeshStandardMaterial({ map: tealTex.map, bumpMap: tealTex.bumpMap, bumpScale: 0.18, roughness: 0.50 });
    const whiteFrameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.68 });
    const warmDoorGlass = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.2 });

    // 2. Five Handcrafted Beveled + Curved 3D Campus Landmarks + Red Track Bleachers
    for (const lm of LANDMARKS) {
      const ringR = Math.min(lm.pad.rx, lm.pad.rz);
      const padMesh = new THREE.Mesh(
        new THREE.RingGeometry(ringR * 0.78, ringR * 0.96, 44),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(lm.accent), transparent: true, opacity: 0.62, side: THREE.DoubleSide })
      );
      padMesh.rotation.x = -Math.PI / 2;
      padMesh.position.set(lm.pad.x, 0.06, lm.pad.z);
      this.scene.add(padMesh);
      this.padRings[lm.id] = padMesh;

      const signTex = makeSignTexture(lm.name, lm.cnTag, lm.accent);
      if (!lm.body) {
        const labelSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex, transparent: true, depthTest: true }));
        labelSprite.position.set(lm.pad.x, 6.2, 46.8);
        labelSprite.scale.set(9.8, 2.8, 1);
        this.scene.add(labelSprite);
        this.trackSignSprite = labelSprite;

        const bleacher = new THREE.Group();
        bleacher.position.set(0, 0, 45.5);
        const seatMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.48 });
        for (let tier = 0; tier < 3; tier++) {
          const step = new THREE.Mesh(new RoundedBoxGeometry(26, 0.9, 1.55, 2, 0.1), stoneTrimMat);
          step.position.set(0, 0.45 + tier * 0.9, tier * 1.45);
          step.castShadow = true; step.receiveShadow = true;
          const seat = new THREE.Mesh(new RoundedBoxGeometry(25.2, 0.24, 0.9, 2, 0.06), seatMat);
          seat.position.set(0, 0.96 + tier * 0.9, tier * 1.45 - 0.1);
          bleacher.add(step, seat);
        }
        for (const fx of [-15, 15]) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 10.8, 12), whiteFrameMat);
          pole.position.set(fx, 5.4, 0);
          const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.6 }));
          finial.position.set(fx, 10.9, 0);
          const flag = new THREE.Mesh(new RoundedBoxGeometry(2.4, 1.3, 0.08, 2, 0.03), crimsonRoofMat);
          flag.position.set(fx + 1.2, 9.8, 0);
          bleacher.add(pole, finial, flag);
          this.flagMeshes.push({ mesh: flag, baseX: fx + 1.2, phase: fx });
        }
        this.scene.add(bleacher);
        continue;
      }

      const b = lm.body;
      const bGroup = new THREE.Group();
      bGroup.position.set(b.x, 0, b.z);

      const wallMat = lm.id === 'dorm' ? dormWallMat
        : lm.id === 'exam' ? examWallMat
        : lm.id === 'library' ? glassCurtainMat
        : lm.id === 'canteen' ? canteenWallMat
        : gateWallMat;

      // Beveled Stepped Stone Plinth + Rounded Architectural Body (ZERO razor cube corners!)
      const plinth = new THREE.Mesh(new RoundedBoxGeometry(b.w + 1.2, 1.25, b.d + 1.2, 3, 0.22), stoneTrimMat);
      plinth.position.y = 0.62; plinth.receiveShadow = true;
      bGroup.add(plinth);

      const bodyMesh = new THREE.Mesh(new RoundedBoxGeometry(b.w, b.h - 0.6, b.d, 3, 0.36), wallMat);
      bodyMesh.position.y = 0.7 + (b.h - 0.6) / 2;
      bodyMesh.castShadow = true; bodyMesh.receiveShadow = true;
      bGroup.add(bodyMesh);

      // Sculpted Rounded Corner Columns
      for (const cx of [-b.w / 2 + 0.15, b.w / 2 - 0.15]) {
        for (const cz of [-b.d / 2 + 0.15, b.d / 2 - 0.15]) {
          const pil = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, b.h + 0.1, 12), stoneTrimMat);
          pil.position.set(cx, b.h / 2, cz); pil.castShadow = true;
          bGroup.add(pil);
        }
      }

      const faceSignZ = b.z < 0 ? b.d / 2 + 0.16 : -b.d / 2 - 0.16;
      const frontDir = b.z < 0 ? 1 : -1;

      // Flush-mounted Architectural Bilingual Signboard (clearly offset in front of Dorm balconies!)
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      const signY = lm.id === 'exam' ? 7.9 : (lm.id === 'dorm' ? 7.3 : Math.min(6.6, b.h * 0.58));
      const signOff = lm.id === 'dorm' ? 1.52 : 0.66;
      const frontSign = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 3.1), signMat);
      frontSign.position.set(0, signY, faceSignZ + frontDir * signOff);
      frontSign.rotation.y = b.z < 0 ? 0 : Math.PI;
      bGroup.add(frontSign);
      if (b.z > 0) {
        const southSign = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 2.95), signMat);
        southSign.position.set(0, signY, b.d / 2 + 0.45);
        bGroup.add(southSign);
      }

      // Emissive Framed Windows
      const winColor = lm.id === 'library' ? 0x38e8ff : lm.id === 'canteen' ? 0xffcb66 : 0xffe49e;
      const winMat = new THREE.MeshStandardMaterial({
        color: winColor,
        emissive: new THREE.Color(winColor),
        emissiveIntensity: lm.id === 'library' ? 0.95 : 0.52,
        roughness: 0.18,
      });
      if (lm.id === 'dorm') this.dormWindowMats.push(winMat);
      else this.otherWindowMats.push(winMat);

      if (lm.id !== 'library') {
        const cols = lm.id === 'exam' ? 6 : 4;
        const rows = lm.id === 'canteen' || lm.id === 'cafe' ? 2 : 3;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (r === 0 && (c === Math.floor(cols / 2) || c === Math.floor(cols / 2) - 1)) continue;
            const wx = (c - (cols - 1) / 2) * (b.w / (cols + 0.6));
            const wy = 2.9 + r * 3.4;
            this.addFramedWindow(bGroup, wx, wy, faceSignZ * 0.99, winMat, whiteFrameMat, b.z < 0 ? 0 : Math.PI);
          }
        }
      }

      // --- LANDMARK-SPECIFIC CURVED & DETAILED ARCHITECTURE ---
      if (lm.id === 'dorm') {
        this.addSweptPitchedRoof(bGroup, b.w, b.d, b.h, 3.2, slateRoofMat, stoneTrimMat, false);
        this.addArchedDoorway(bGroup, 1.0, b.d / 2 + 0.25, 3.4, 3.5, stoneTrimMat, warmDoorGlass, 0);

        const tankMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.22 });
        const panelMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.45, roughness: 0.18 });
        for (const sx of [-5.5, 5.5]) {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.8, 14), tankMat);
          tank.rotation.z = Math.PI / 2; tank.position.set(sx, b.h + 2.8, 1.5);
          const panel = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.14, 1.9, 2, 0.04), panelMat);
          panel.position.set(sx, b.h + 2.0, 2.3); panel.rotation.x = 0.55;
          bGroup.add(tank, panel);
        }
        const acMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.42 });
        const fanMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
        const shirtCols = [0x38bdf8, 0xfb7185, 0xfacc15, 0xffffff];
        for (const by of [5.3, 8.9]) {
          const slab = new THREE.Mesh(new RoundedBoxGeometry(b.w - 1.2, 0.28, 1.35, 2, 0.08), stoneTrimMat);
          slab.position.set(0, by, b.d / 2 + 0.68);
          const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, b.w - 1.2, 8), whiteFrameMat);
          rail.rotation.z = Math.PI / 2; rail.position.set(0, by + 0.94, b.d / 2 + 1.25);
          bGroup.add(slab, rail);
          for (let px = -8; px <= 8; px += 4) {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.95, 8), whiteFrameMat);
            post.position.set(px, by + 0.48, b.d / 2 + 1.25);
            bGroup.add(post);
          }
          for (const acx of [-7.5, 7.5]) {
            const ac = new THREE.Mesh(new RoundedBoxGeometry(1.15, 0.78, 0.48, 2, 0.08), acMat);
            ac.position.set(acx, by + 0.52, b.d / 2 + 0.5);
            const fan = new THREE.Mesh(new THREE.CircleGeometry(0.28, 14), fanMat);
            fan.position.set(acx - 0.15, by + 0.52, b.d / 2 + 0.76);
            bGroup.add(ac, fan);
          }
        }
        for (let i = 0; i < 4; i++) {
          const shirt = new THREE.Mesh(new RoundedBoxGeometry(0.75, 0.95, 0.12, 2, 0.04), new THREE.MeshStandardMaterial({ color: shirtCols[i], roughness: 0.7 }));
          shirt.position.set(-4.5 + i * 3.0, 9.75, b.d / 2 + 0.92);
          bGroup.add(shirt);
        }
      }

      if (lm.id === 'exam') {
        this.addSweptPitchedRoof(bGroup, b.w, b.d, b.h, 3.8, tealRoofMat, stoneTrimMat, false);
        this.addArchedDoorway(bGroup, 1.0, b.d / 2 + 0.28, 4.2, 4.0, stoneTrimMat, warmDoorGlass, 0);

        for (let s = 0; s < 3; s++) {
          const st = new THREE.Mesh(new RoundedBoxGeometry(10.8 - s * 0.7, 0.34, 3.3 - s * 0.45, 2, 0.08), stoneTrimMat);
          st.position.set(0, 0.17 + s * 0.32, b.d / 2 + 1.65);
          bGroup.add(st);
        }
        for (const cx of [-4.1, -1.7, 1.7, 4.1]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.6, 14), stoneTrimMat);
          col.position.set(cx, 3.2, b.d / 2 + 1.9); col.castShadow = true;
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.34, 0.3, 12), stoneTrimMat);
          cap.position.set(cx, 5.4, b.d / 2 + 1.9);
          bGroup.add(col, cap);
        }
        const porticoRoof = new THREE.Mesh(new RoundedBoxGeometry(9.8, 0.72, 2.95, 2, 0.14), stoneTrimMat);
        porticoRoof.position.set(0, 5.75, b.d / 2 + 1.45);
        bGroup.add(porticoRoof);

        const led = new THREE.Mesh(new THREE.PlaneGeometry(8.8, 1.15), new THREE.MeshBasicMaterial({ map: makeLedBannerTexture() }));
        led.position.set(0, 5.78, b.d / 2 + 2.95);
        bGroup.add(led);

        const tower = new THREE.Mesh(new RoundedBoxGeometry(5.0, 5.2, 5.0, 3, 0.25), stoneTrimMat);
        tower.position.set(0, b.h + 4.4, 0); tower.castShadow = true;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(3.95, 3.8, 4), crimsonRoofMat);
        spire.rotation.y = Math.PI / 4; spire.position.set(0, b.h + 8.9, 0); spire.castShadow = true;
        const spireTip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7 }));
        spireTip.position.set(0, b.h + 10.9, 0);
        const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.55, 28), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
        clockFace.position.set(0, b.h + 4.8, 2.54);
        const clockRing = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.68, 28), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
        clockRing.position.set(0, b.h + 4.8, 2.57);
        const handMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.clockHourHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.06), handMat);
        this.clockHourHand.position.set(0, b.h + 4.8, 2.60);
        this.clockMinHand = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.25, 0.06), handMat);
        this.clockMinHand.position.set(0, b.h + 4.8, 2.62);
        bGroup.add(tower, spire, spireTip, clockFace, clockRing, this.clockHourHand, this.clockMinHand);
      }

      if (lm.id === 'library') {
        // Curved Modern Glass Skylight Barrel-Vault Crown + Cedar Louvers!
        const roofSlab = new THREE.Mesh(new RoundedBoxGeometry(b.w + 2.6, 0.85, b.d + 2.6, 3, 0.22), stoneTrimMat);
        roofSlab.position.y = b.h + 0.42; roofSlab.castShadow = true;
        const vault = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, b.w - 3.6, 20, 1, false, 0, Math.PI), glassCurtainMat);
        vault.rotation.z = Math.PI / 2;
        vault.scale.set(0.62, 1.0, 1.0);
        vault.position.set(0, b.h + 0.85, 0);
        bGroup.add(roofSlab, vault);

        for (let lx = -b.w / 2 + 1.2; lx <= b.w / 2 - 1.2; lx += 1.65) {
          if (Math.abs(lx) < 4.8) continue;
          const louver = new THREE.Mesh(new RoundedBoxGeometry(0.26, b.h - 1.5, 0.65, 2, 0.06), woodMat);
          louver.position.set(lx, b.h / 2 + 0.4, b.d / 2 + 0.25);
          bGroup.add(louver);
        }
        this.addArchedDoorway(bGroup, 1.0, b.d / 2 + 0.35, 5.2, 3.9, stoneTrimMat, warmDoorGlass, 0);
      }

      if (lm.id === 'canteen') {
        // Sweeping Curved Double-Tier Chinese Pagoda Roof + Lanterns + Patio Parasols!
        this.addSweptPitchedRoof(bGroup, b.w, b.d, b.h, 3.0, crimsonRoofMat, stoneTrimMat, true);
        const upperTier = new THREE.Mesh(new RoundedBoxGeometry(b.w * 0.62, 1.8, b.d * 0.56, 2, 0.2), canteenWallMat);
        upperTier.position.y = b.h + 2.4;
        bGroup.add(upperTier);
        this.addSweptPitchedRoof(bGroup, b.w * 0.62, b.d * 0.56, b.h + 3.2, 2.0, crimsonRoofMat, stoneTrimMat, true);
        this.addArchedDoorway(bGroup, 1.0, faceSignZ - 0.25, 4.4, 3.7, woodMat, warmDoorGlass, Math.PI);

        for (const px of [-8.0, -3.4, 3.4, 8.0]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 4.4, 12), woodMat);
          p.position.set(px, 2.4, faceSignZ - 0.85);
          bGroup.add(p);
        }

        const lanMat = new THREE.MeshStandardMaterial({ color: 0xff2a3c, emissive: new THREE.Color(0xff4234), emissiveIntensity: 1.1 });
        const goldCapMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.55, roughness: 0.28 });
        for (const lx of [-6.8, -2.2, 2.2, 6.8]) {
          const lg = new THREE.Group();
          lg.position.set(lx, 5.2, faceSignZ - 0.68);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.62, 16, 12), lanMat);
          orb.scale.set(1.05, 1.22, 1.05);
          const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.16, 10), goldCapMat);
          topCap.position.y = 0.72;
          const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.55, 8), goldCapMat);
          tassel.position.y = -0.95;
          lg.add(orb, topCap, tassel);
          bGroup.add(lg);
          this.canteenLanterns.push({ mesh: lg, baseX: lx, phase: lx });
        }

        const paraMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.55 });
        for (const ux of [-12.2, 12.2]) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), whiteFrameMat);
          pole.position.set(ux, 1.6, -2.5);
          const top = new THREE.Mesh(new THREE.ConeGeometry(2.15, 0.92, 14), paraMat);
          top.position.set(ux, 3.25, -2.5);
          const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.14, 16), stoneTrimMat);
          tbl.position.set(ux, 1.1, -2.5);
          bGroup.add(pole, top, tbl);
        }
      }

      if (lm.id === 'cafe') {
        this.addSweptPitchedRoof(bGroup, b.w, b.d, b.h, 2.9, crimsonRoofMat, stoneTrimMat, true);
        this.addArchedDoorway(bGroup, 1.0, faceSignZ - 0.35, 4.6, 4.2, stoneTrimMat, warmDoorGlass, Math.PI);
        for (const gx of [-5.2, 5.2]) {
          const pier = new THREE.Mesh(new RoundedBoxGeometry(1.4, 5.8, 1.4, 3, 0.18), stoneTrimMat);
          pier.position.set(gx, 2.9, faceSignZ - 0.95); pier.castShadow = true;
          bGroup.add(pier);
        }
        const archBeam = new THREE.Mesh(new RoundedBoxGeometry(12.6, 1.1, 1.6, 3, 0.16), crimsonRoofMat);
        archBeam.position.set(0, 6.0, faceSignZ - 0.95);
        bGroup.add(archBeam);
        const vm = new THREE.Mesh(new RoundedBoxGeometry(1.5, 2.4, 1.0, 2, 0.12), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.3 }));
        vm.position.set(8.6, 1.4, faceSignZ - 0.6);
        const vmScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
        vmScreen.position.set(8.6, 1.65, faceSignZ - 1.12); vmScreen.rotation.y = Math.PI;
        bGroup.add(vm, vmScreen);
      }

      this.scene.add(bGroup);
    }

    // 3. Multi-Tier Carved Marble Lotus Fountain + Sparkling Water Jets + Lotus Blossoms + 4 Park Benches
    const fGroup = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(FOUNTAIN.r, FOUNTAIN.r + 0.45, 1.05, 24), stoneTrimMat);
    rim.position.y = 0.52; rim.castShadow = true; rim.receiveShadow = true;
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(FOUNTAIN.r - 0.12, 0.24, 10, 32), whiteFrameMat);
    innerRim.rotation.x = Math.PI / 2; innerRim.position.y = 1.05;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(FOUNTAIN.r - 0.32, FOUNTAIN.r - 0.32, 0.92, 28),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.32, roughness: 0.1, metalness: 0.14 })
    );
    water.position.y = 0.58;
    const bowlStem = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.18, 2.2, 16), stoneTrimMat);
    bowlStem.position.y = 1.6;
    const bowlDish = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 0.85, 0.65, 20), stoneTrimMat);
    bowlDish.position.y = 2.6;
    const topSpout = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 12), whiteFrameMat);
    topSpout.position.y = 3.5;
    fGroup.add(rim, innerRim, water, bowlStem, bowlDish, topSpout);

    const padMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.6 });
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xf472b6, emissiveIntensity: 0.22, roughness: 0.35 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const rr = 3.1 + (i % 2) * 0.7;
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.08, 14), padMat);
      pad.position.set(Math.cos(ang) * rr, 1.08, Math.sin(ang) * rr);
      fGroup.add(pad);
      if (i % 2 === 0) {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), lotusMat);
        flower.scale.set(1.2, 0.7, 1.2);
        flower.position.set(Math.cos(ang) * rr, 1.24, Math.sin(ang) * rr);
        fGroup.add(flower);
      }
    }

    const dropGeo = new THREE.SphereGeometry(0.16, 8, 6);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xf0f9ff, transparent: true, opacity: 0.9 });
    for (let i = 0; i < 18; i++) {
      const dm = new THREE.Mesh(dropGeo, dropMat);
      fGroup.add(dm);
      this.fountainJets.push({ mesh: dm, angle: (i % 6) * (Math.PI / 3), phase: (i / 18) });
    }
    this.fountainWater = water;
    this.scene.add(fGroup);

    // 4 Beveled Wooden-Slat Campus Park Benches
    for (const [bx, bz, rot] of [[-17.2, -17.2, Math.PI / 4], [17.2, -17.2, -Math.PI / 4], [-17.2, 17.2, 3 * Math.PI / 4], [17.2, 17.2, -3 * Math.PI / 4]]) {
      const bench = new THREE.Group();
      bench.position.set(bx, 0, bz); bench.rotation.y = rot;
      const seat = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.16, 0.74, 2, 0.05), woodMat);
      seat.position.y = 0.62;
      const back = new THREE.Mesh(new RoundedBoxGeometry(2.6, 0.56, 0.14, 2, 0.05), woodMat);
      back.position.set(0, 1.0, -0.32); back.rotation.x = -0.18;
      for (const lx of [-1.0, 1.0]) {
        const leg = new THREE.Mesh(new RoundedBoxGeometry(0.14, 0.62, 0.65, 2, 0.04), ironMat);
        leg.position.set(lx, 0.31, 0);
        bench.add(leg);
      }
      bench.add(seat, back);
      this.scene.add(bench);
    }

    // 4. Organic Curved TubeGeometry Ginkgo & Sakura Trees + Lush Sculpted Flowering Shrubs!
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 });
    const ginkgoPalette = [
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.08, roughness: 0.62 }),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.68 }),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.12, roughness: 0.58 }),
    ];
    const sakuraPalette = [
      new THREE.MeshStandardMaterial({ color: 0xfbcfe8, emissive: 0xf472b6, emissiveIntensity: 0.08, roughness: 0.60 }),
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.64 }),
      new THREE.MeshStandardMaterial({ color: 0xfff1f2, emissive: 0xfbcfe8, emissiveIntensity: 0.12, roughness: 0.56 }),
    ];
    const puffGeo = new THREE.IcosahedronGeometry(1, 2);
    for (let idx = 0; idx < TREE_SPOTS.length; idx++) {
      const tr = TREE_SPOTS[idx];
      const tg = new THREE.Group();
      tg.position.set(tr.x, 0, tr.z);

      // Gently S-curved organic tree trunk via CatmullRomCurve3 + TubeGeometry!
      const bend = (idx % 2 === 0 ? 1 : -1) * 0.38;
      const trunkCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(bend * 0.5, 1.5, 0.15),
        new THREE.Vector3(bend, 3.2, -0.1),
        new THREE.Vector3(bend * 0.4, 4.6, 0.05),
      ]);
      const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 10, 0.36, 10, false), trunkMat);
      trunk.castShadow = true;
      const rootFlare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.68, 0.65, 10), trunkMat);
      rootFlare.position.y = 0.32;
      const br1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 2.0, 8), trunkMat);
      br1.position.set(0.65, 3.8, 0.2); br1.rotation.z = -0.56;
      const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.23, 1.9, 8), trunkMat);
      br2.position.set(-0.6, 3.7, -0.2); br2.rotation.z = 0.52;
      tg.add(trunk, rootFlare, br1, br2);

      const pal = (idx === 2 || idx === 3 || idx === 10 || idx === 11) ? sakuraPalette : ginkgoPalette;
      const canopy = new THREE.Group();
      canopy.position.set(bend * 0.35, 5.0, 0);
      const puffs = [
        [0, 0.3, 0, 2.35, 1.95, 2.35, 0],
        [1.5, -0.1, 0.65, 1.78, 1.52, 1.78, 1],
        [-1.4, 0.0, -0.55, 1.72, 1.48, 1.72, 1],
        [0.45, 1.45, -0.4, 1.62, 1.38, 1.62, 2],
        [-0.6, -0.2, 1.25, 1.52, 1.28, 1.52, 0],
        [0.9, 0.8, 1.1, 1.25, 1.15, 1.25, 2],
      ];
      for (const [px, py, pz, sx, sy, sz, ci] of puffs) {
        const pm = new THREE.Mesh(puffGeo, pal[ci]);
        pm.position.set(px, py, pz); pm.scale.set(sx, sy, sz); pm.castShadow = true;
        canopy.add(pm);
      }
      tg.add(canopy);
      this.treeCanopies.push({ group: canopy, phase: idx * 1.1 });
      this.scene.add(tg);
    }

    // Lush Organic Sculpted Shrub Clusters & Flowering Hedges (softens every building-to-ground edge!)
    const shrubMat = new THREE.MeshStandardMaterial({ color: 0x2f8f5b, roughness: 0.78 });
    const shrubLightMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.74 });
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 });
    const shrubSpots = [
      [-14, -27.5], [-11.5, -27.5], [-16.5, -27.5], [14, -27.5], [11.5, -27.5], [16.5, -27.5],
      [-14, 25.5], [-11.5, 25.5], [-16.5, 25.5], [14, 25.5], [11.5, 25.5], [16.5, 25.5],
      [-23, -28], [23, -28], [-23, 27], [23, 27], [-45, -22], [45, -22], [-45, 22], [45, 22],
    ];
    for (let i = 0; i < shrubSpots.length; i++) {
      const [sx, sz] = shrubSpots[i];
      const sh = new THREE.Mesh(puffGeo, i % 3 === 0 ? shrubLightMat : shrubMat);
      sh.scale.set(1.35, 0.72, 1.15);
      sh.position.set(sx, 0.52, sz); sh.castShadow = true; sh.receiveShadow = true;
      this.scene.add(sh);
      if (i % 2 === 0) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), bloomMat);
        fl.position.set(sx + 0.35, 1.05, sz + 0.2);
        this.scene.add(fl);
      }
    }

    // 5. Classic Sculpted Campus Streetlamps
    for (let i = 0; i < LAMP_POSTS.length; i++) {
      const lp = LAMP_POSTS[i];
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.75, 12), ironMat);
      base.position.set(lp.x, 0.38, lp.z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 6.2, 12), ironMat);
      pole.position.set(lp.x, 3.4, lp.z); pole.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.34, 14), ironMat);
      cap.position.set(lp.x, 6.72, lp.z);
      this.scene.add(base, pole, cap);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: new THREE.Color(0xffca58),
        emissiveIntensity: 0.25,
      });
      this.lampBulbMats.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 10), bulbMat);
      bulb.position.set(lp.x, 6.38, lp.z);
      this.scene.add(bulb);

      if (i < 4) {
        const pt = new THREE.PointLight(0xffcb66, 0, 36, 1.5);
        pt.position.set(lp.x, 6.2, lp.z);
        this.scene.add(pt);
        this.lampLights.push(pt);
      }
    }
  }

  buildPlayerAvatar() {
    this.playerRoot = new THREE.Group();
    this.playerTiltGroup = new THREE.Group();
    this.playerRoot.add(this.playerTiltGroup);

    // Soft Ground Contact Shadow right beneath student/bike!
    const contactAo = new THREE.Mesh(
      new THREE.PlaneGeometry(3.2, 3.2),
      new THREE.MeshBasicMaterial({ map: this.aoTex, transparent: true, depthWrite: false })
    );
    contactAo.rotation.x = -Math.PI / 2;
    contactAo.position.y = 0.04;
    this.playerRoot.add(contactAo);

    // Smooth Sculpted LatheGeometry + TubeGeometry Stylized Anime Student Avatar!
    this.torsoMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.52 });
    this.sleeveMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.52 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1c2e, roughness: 0.38, metalness: 0.1 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.68 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, roughness: 0.48 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe4cc, roughness: 0.62 });
    const faceMat = new THREE.MeshStandardMaterial({ map: makeAnimeFaceTexture(), roughness: 0.6 });

    this.charGroup = new THREE.Group();

    const legGeo = new THREE.CapsuleGeometry(0.17, 0.58, 8, 12);
    const shoeGeo = new THREE.SphereGeometry(0.22, 12, 10);
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.21, 0.82, 0);
    const lLegM = new THREE.Mesh(legGeo, pantsMat); lLegM.position.y = -0.34; lLegM.castShadow = true;
    const lShoe = new THREE.Mesh(shoeGeo, shoeMat); lShoe.scale.set(1, 0.62, 1.48); lShoe.position.set(0, -0.72, 0.08);
    this.leftLeg.add(lLegM, lShoe);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.21, 0.82, 0);
    const rLegM = new THREE.Mesh(legGeo, pantsMat); rLegM.position.y = -0.34; rLegM.castShadow = true;
    const rShoe = new THREE.Mesh(shoeGeo, shoeMat); rShoe.scale.set(1, 0.62, 1.48); rShoe.position.set(0, -0.72, 0.08);
    this.rightLeg.add(rLegM, rShoe);

    // Sculpted LatheGeometry Chinese High-School Uniform Jacket (smooth tailored curve, zero raw cylinder!)
    const jacketPts = [
      new THREE.Vector2(0.46, 0.0),
      new THREE.Vector2(0.44, 0.22),
      new THREE.Vector2(0.39, 0.56),
      new THREE.Vector2(0.42, 0.86),
      new THREE.Vector2(0.26, 0.98),
    ];
    const torso = new THREE.Mesh(new THREE.LatheGeometry(jacketPts, 20), this.torsoMat);
    torso.position.y = 0.86; torso.castShadow = true;
    // White athletic tracksuit stripe across chest
    const chestStripe = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.045, 8, 22), this.sleeveMat);
    chestStripe.rotation.x = Math.PI / 2; chestStripe.position.y = 1.56;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.085, 10, 18), this.sleeveMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 1.84;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.22, 12), skinMat);
    neck.position.y = 1.94;

    // Flowing curved TubeGeometry red scarf/necktie!
    const scarfCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.82, 0.26),
      new THREE.Vector3(0.06, 1.62, 0.44),
      new THREE.Vector3(0.14, 1.38, 0.46),
    ]);
    const scarf = new THREE.Mesh(new THREE.TubeGeometry(scarfCurve, 10, 0.075, 8, false), scarfMat);

    // Smooth capsule arms + tiny rounded anime hands
    const armGeo = new THREE.CapsuleGeometry(0.13, 0.54, 8, 12);
    const handGeo = new THREE.SphereGeometry(0.11, 10, 8);
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.46, 1.72, 0);
    const lArmM = new THREE.Mesh(armGeo, this.sleeveMat); lArmM.position.y = -0.28; lArmM.castShadow = true;
    const lHand = new THREE.Mesh(handGeo, skinMat); lHand.position.y = -0.60;
    this.leftArm.add(lArmM, lHand);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.46, 1.72, 0);
    const rArmM = new THREE.Mesh(armGeo, this.sleeveMat); rArmM.position.y = -0.28; rArmM.castShadow = true;
    const rHand = new THREE.Mesh(handGeo, skinMat); rHand.position.y = -0.60;
    this.rightArm.add(rArmM, rHand);

    // Rounded ergonomic canvas backpack + little side pocket
    const pack = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.36, 8, 14), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.58 }));
    pack.scale.set(1.05, 1.0, 0.62); pack.position.set(0, 1.44, -0.38); pack.castShadow = true;

    // Expressive Anime Head + Sculpted Layered Hair + Curved Side Locks!
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 22, 18), faceMat);
    head.position.y = 2.34; head.rotation.y = -Math.PI / 2; head.castShadow = true;

    const hairDome = new THREE.Mesh(new THREE.SphereGeometry(0.505, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hairDome.position.set(0, 2.38, -0.04);
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.43, 16, 14), hairMat);
    backHair.scale.set(1.06, 0.92, 0.68); backHair.position.set(0, 2.18, -0.28);

    // Sculpted curved bangs & cheek-framing side locks (TubeGeometry!)
    const makeLock = (pts, rad = 0.09) => new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 8, rad, 8, false), hairMat);
    const lockL = makeLock([new THREE.Vector3(-0.34, 2.62, 0.16), new THREE.Vector3(-0.42, 2.35, 0.24), new THREE.Vector3(-0.36, 2.06, 0.20)], 0.085);
    const lockR = makeLock([new THREE.Vector3(0.34, 2.62, 0.16), new THREE.Vector3(0.42, 2.35, 0.24), new THREE.Vector3(0.36, 2.06, 0.20)], 0.085);
    const bangC = makeLock([new THREE.Vector3(-0.04, 2.74, 0.28), new THREE.Vector3(0.02, 2.55, 0.44), new THREE.Vector3(0.06, 2.42, 0.45)], 0.075);
    const ahoge = makeLock([new THREE.Vector3(0, 2.86, 0), new THREE.Vector3(0.12, 3.04, 0.05), new THREE.Vector3(0.24, 2.98, 0.08)], 0.038);

    this.charGroup.add(this.leftLeg, this.rightLeg, torso, chestStripe, collar, neck, scarf, this.leftArm, this.rightArm, pack, head, hairDome, backHair, lockL, lockR, bangC, ahoge);
    this.playerTiltGroup.add(this.charGroup);

    // Sleek Tubular 3D Yellow Campus Bike with Spoked Wheels & Curved Mudguards!
    this.bikeGroup = new THREE.Group();
    const tireGeo = new THREE.TorusGeometry(0.46, 0.082, 12, 24);
    const rimGeo = new THREE.TorusGeometry(0.39, 0.032, 8, 20);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.72 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.75, roughness: 0.2 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.38, roughness: 0.25 });

    const makeWheel = (zPos) => {
      const wg = new THREE.Group();
      wg.position.set(0, 0.48, zPos);
      const t = new THREE.Mesh(tireGeo, tireMat); t.rotation.y = Math.PI / 2; t.castShadow = true;
      const r = new THREE.Mesh(rimGeo, rimMat); r.rotation.y = Math.PI / 2;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 10), rimMat); hub.rotation.z = Math.PI / 2;
      wg.add(t, r, hub);
      for (let s = 0; s < 4; s++) {
        const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.78, 4), rimMat);
        spoke.rotation.x = (s / 4) * Math.PI;
        wg.add(spoke);
      }
      return wg;
    };
    this.frontWheel = makeWheel(0.95);
    this.backWheel = makeWheel(-0.92);

    const makeTube = (p1, p2, rad = 0.055) => {
      const v1 = new THREE.Vector3(...p1);
      const v2 = new THREE.Vector3(...p2);
      const dir = v2.clone().sub(v1);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, dir.length(), 10), frameMat);
      mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return mesh;
    };
    const downTube = makeTube([0, 0.56, -0.05], [0, 1.32, 0.68]);
    const topTube = makeTube([0, 1.12, -0.35], [0, 1.32, 0.68]);
    const seatTube = makeTube([0, 0.56, -0.05], [0, 1.28, -0.36]);
    const rearStay = makeTube([0, 0.48, -0.92], [0, 1.12, -0.35], 0.042);
    const frontFork = makeTube([0, 0.48, 0.95], [0, 1.56, 0.66], 0.048);

    const saddle = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 10), tireMat);
    saddle.rotation.x = Math.PI / 2; saddle.position.set(0, 1.34, -0.38);
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.12, 10), tireMat);
    handlebar.rotation.z = Math.PI / 2; handlebar.position.set(0, 1.62, 0.66);

    const basket = new THREE.Mesh(new RoundedBoxGeometry(0.58, 0.38, 0.44, 2, 0.05), new THREE.MeshStandardMaterial({ color: 0xeab308, wireframe: true }));
    basket.position.set(0, 1.40, 0.98);
    const book = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.14, 0.30, 2, 0.03), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.55 }));
    book.position.set(0, 1.28, 0.98);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    lamp.position.set(0, 1.36, 1.22);
    const tail = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff2244 }));
    tail.position.set(0, 0.96, -1.28);

    this.bikeHeadlight = new THREE.Mesh(
      new THREE.ConeGeometry(1.8, 7.5, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false })
    );
    this.bikeHeadlight.rotation.x = -Math.PI / 2;
    this.bikeHeadlight.position.set(0, 1.2, 4.9);

    this.bikeGroup.add(this.frontWheel, this.backWheel, downTube, topTube, seatTube, rearStay, frontFork, saddle, handlebar, basket, book, lamp, tail, this.bikeHeadlight);
    this.playerTiltGroup.add(this.bikeGroup);

    // 3D Geodesic Wireframe Focus Parry Shield Dome
    this.shieldMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.35, 1),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff, wireframe: true, transparent: true, opacity: 0.78 })
    );
    this.shieldMesh.position.y = 1.5; this.shieldMesh.visible = false;
    this.playerRoot.add(this.shieldMesh);

    this.shieldInner = new THREE.Mesh(
      new THREE.SphereGeometry(2.25, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.16, depthWrite: false })
    );
    this.shieldInner.position.y = 1.5; this.shieldInner.visible = false;
    this.playerRoot.add(this.shieldInner);

    const ghostGeo = new THREE.CapsuleGeometry(0.5, 1.1, 4, 8);
    for (let i = 0; i < 7; i++) {
      const gm = new THREE.Mesh(ghostGeo, new THREE.MeshBasicMaterial({ color: 0xffb800, transparent: true, opacity: 0, depthWrite: false }));
      gm.visible = false;
      this.scene.add(gm);
      this.afterimagePool.push(gm);
    }

    this.scene.add(this.playerRoot);
  }

  buildWaypointGuide() {
    this.waypointGroup = new THREE.Group();
    this.waypointMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.94 });
    const arrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.45, 4), this.waypointMat);
    arrowCone.rotation.x = Math.PI / 2; arrowCone.position.set(0, 0.38, 3.6);
    const shaft = new THREE.Mesh(new RoundedBoxGeometry(0.32, 0.14, 1.25, 2, 0.04), this.waypointMat);
    shaft.position.set(0, 0.38, 2.55);
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.78, 32),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2; halo.position.y = 0.08;
    this.waypointHalo = halo;
    this.waypointGroup.add(arrowCone, shaft, halo);
    this.waypointGroup.visible = false;
    this.scene.add(this.waypointGroup);
  }

  buildDynamicBeaconsAndCones() {
    const exam = getLandmarkById('exam');
    this.beaconMat = new THREE.MeshBasicMaterial({ color: 0xff3b5c, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
    this.beaconMesh = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 5.2, 42, 20, 1, true), this.beaconMat);
    this.beaconMesh.position.set(exam.pad.x, 21, exam.pad.z);
    this.scene.add(this.beaconMesh);

    const dorm = getLandmarkById('dorm');
    this.auntyPivot = new THREE.Group();
    this.auntyPivot.position.set(dorm.pad.x, 0.25, dorm.pad.z);
    this.auntyConeMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.36, side: THREE.DoubleSide, depthWrite: false });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.4, 15.5, 20, 1, true), this.auntyConeMat);
    cone.rotation.z = Math.PI / 2; cone.position.set(7.75, 0.8, 0);
    this.auntyPivot.add(cone);
    this.auntyPivot.visible = false;
    this.scene.add(this.auntyPivot);

    this.starePivot = new THREE.Group();
    this.starePivot.position.set(exam.pad.x, 4.5, exam.pad.z + 2);
    const stareCone = new THREE.Mesh(
      new THREE.ConeGeometry(7.2, 26, 20, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff2a4b, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false })
    );
    stareCone.rotation.x = -Math.PI / 2; stareCone.position.set(0, -1.8, 13);
    this.starePivot.add(stareCone);
    this.starePivot.visible = false;
    this.scene.add(this.starePivot);

    const gate = getLandmarkById('cafe');
    this.soupBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 3.8, 28, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff4d8d, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
    );
    this.soupBeacon.position.set(gate.pad.x, 14, gate.pad.z);
    this.soupBeacon.visible = false;
    this.scene.add(this.soupBeacon);
  }

  buildDriftingGinkgoLeaves() {
    this.ginkgoLeaves = [];
    const geo = new THREE.CircleGeometry(0.38, 6);
    const ginkgoMat = new THREE.MeshBasicMaterial({ color: 0xfcd34d, side: THREE.DoubleSide, transparent: true, opacity: 0.88 });
    const sakuraMat = new THREE.MeshBasicMaterial({ color: 0xfbcfe8, side: THREE.DoubleSide, transparent: true, opacity: 0.86 });
    for (let i = 0; i < 38; i++) {
      const m = new THREE.Mesh(geo, i % 4 === 0 ? sakuraMat : ginkgoMat);
      m.position.set((Math.random() - 0.5) * 95, 2 + Math.random() * 14, (Math.random() - 0.5) * 95);
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      this.scene.add(m);
      this.ginkgoLeaves.push({
        mesh: m,
        vx: 1.4 + Math.random() * 1.6,
        vy: -0.7 - Math.random() * 0.7,
        vz: 0.5 + Math.random() * 0.9,
        spin: 1.6 + Math.random() * 2.2,
      });
    }
  }

  buildGraduationPaperConfetti() {
    this.paperConfetti = [];
    const geo = new THREE.PlaneGeometry(0.68, 0.92);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, side: THREE.DoubleSide, transparent: true, opacity: 0.94 });
    for (let i = 0; i < 68; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set((Math.random() - 0.5) * 60, 4 + Math.random() * 20, (Math.random() - 0.5) * 60);
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      m.visible = false;
      this.scene.add(m);
      this.paperConfetti.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 3.0,
        vy: -1.4 - Math.random() * 1.4,
        vz: (Math.random() - 0.5) * 3.0,
        spin: 2.2 + Math.random() * 3.0,
      });
    }
  }

  createSparkMesh() {
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.92, 0),
      new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.15, roughness: 0.14, metalness: 0.35 })
    );
    core.position.y = 1.68;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.48, 0.085, 8, 28), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.25;
    g.add(core, ring);
    this.scene.add(g);
    return g;
  }

  spawn3DBurst(b) {
    const col = new THREE.Color(b.color);
    const geo = new THREE.OctahedronGeometry(0.24, 0);
    const mat = new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 1 });
    for (let i = 0; i < b.count; i++) {
      const m = new THREE.Mesh(geo, mat.clone());
      m.position.set(b.x, b.y, b.z);
      const ang = (Math.PI * 2 * i) / b.count + Math.random() * 0.5;
      const spd = 4 + Math.random() * 9;
      this.scene.add(m);
      this.particles3D.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 3.5 + Math.random() * 7.5,
        vz: Math.sin(ang) * spd,
        life: 0.55 + Math.random() * 0.25,
        maxLife: 0.8,
      });
    }
  }

  createPingMesh() {
    const g = new THREE.Group();
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff1133, emissiveIntensity: 0.95, roughness: 0.2 })
    );
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.08, 8, 22), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    g.add(orb, ring);
    this.scene.add(g);
    return g;
  }

  createBaitMesh() {
    const g = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.58, 1.85, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.4, roughness: 0.22 })
    );
    cup.position.y = 1.2;
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.88, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xff4d8d, emissive: 0xff4d8d, emissiveIntensity: 0.45, roughness: 0.22 })
    );
    lid.position.y = 2.1;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1.2, 8), new THREE.MeshStandardMaterial({ color: 0xff2a55 }));
    straw.position.set(0.18, 2.7, 0); straw.rotation.z = -0.22;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.72, 0.1, 8, 28), new THREE.MeshBasicMaterial({ color: 0xffb800 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.25;
    g.add(cup, lid, straw, ring);
    this.scene.add(g);
    return g;
  }

  createNpcMesh(isHeadTeacher) {
    const g = new THREE.Group();
    const bodyCol = isHeadTeacher ? 0x1e293b : 0xf97316;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.85, 8, 14), new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.56 }));
    body.position.y = 1.05; body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.62 }));
    head.position.y = 2.12;
    if (isHeadTeacher) {
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
      const eL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), eyeMat); eL.position.set(-0.16, 2.14, 0.41);
      const eR = eL.clone(); eR.position.x = 0.16;
      const glasses = new THREE.Mesh(new RoundedBoxGeometry(0.56, 0.14, 0.08, 2, 0.02), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
      glasses.position.set(0, 2.14, 0.44);
      g.add(eL, eR, glasses);
    } else {
      const flyer = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.06), new THREE.MeshBasicMaterial({ color: 0xffffff }));
      flyer.position.set(0.75, 1.35, 0.3);
      g.add(flyer);
    }
    g.add(body, head);
    this.scene.add(g);
    return g;
  }

  syncPool(items, map, createFn, updateFn) {
    const alive = new Set();
    for (const item of items) {
      alive.add(item.id);
      let mesh = map.get(item.id);
      if (!mesh) {
        mesh = createFn(item);
        map.set(item.id, mesh);
      }
      updateFn(mesh, item);
    }
    for (const [id, mesh] of map.entries()) {
      if (!alive.has(id)) {
        this.scene.remove(mesh);
        map.delete(id);
      }
    }
  }

  projectWorldToScreen(wx, wy, wz) {
    const v = new THREE.Vector3(wx, wy, wz);
    v.project(this.camera);
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      visible: v.z < 1.0,
    };
  }

  render(game, dt, cineFrame = null, objective = null) {
    const isCine = Boolean(cineFrame && cineFrame.active);
    const t = isCine ? (game.elapsedSec + performance.now() * 0.001) : game.elapsedSec;
    const pl = isCine ? cineFrame.actor : game.player;
    const activeBlackout = isCine ? cineFrame.effects.dormBlackout : game.dormBlackout;

    // 1. Makoto Shinkai Skydome, Distant Mountains, Volumetric Sunbeams & Lighting
    const rawTod = isCine ? cineFrame.sky : game.timeOfDay;
    const todKey = this.skyTextures[rawTod] ? rawTod : 'day';
    if (this.currentSkyKey !== todKey) {
      this.currentSkyKey = todKey;
      this.skyDomeMat.map = this.skyTextures[todKey];
      this.skyDomeMat.needsUpdate = true;
    }
    const targetTheme = SKY_THEMES[todKey] || SKY_THEMES.day;
    const skyLerp = isCine ? (1 - Math.exp(-7.5 * dt)) : (1 - Math.exp(-3.2 * dt));
    this.scene.background.lerp(targetTheme.sky, skyLerp);
    this.scene.fog.color.lerp(targetTheme.fog, skyLerp);
    this.mountainMat.color.lerp(targetTheme.mountainColor, skyLerp);
    this.sunLight.color.lerp(targetTheme.sunColor, skyLerp);
    this.sunLight.intensity += (targetTheme.sunInt - this.sunLight.intensity) * skyLerp;
    this.sunLight.position.lerp(targetTheme.sunPos, skyLerp);
    this.sunOrb.position.copy(this.sunLight.position).normalize().multiplyScalar(165);
    this.sunOrb.material.color.copy(todKey === 'night' || todKey === 'blackout' ? new THREE.Color('#dbeafe') : targetTheme.sunColor);

    this.sunbeamMat.color.lerp(targetTheme.sunColor, skyLerp);
    this.sunbeamMat.opacity += (targetTheme.beamOpacity - this.sunbeamMat.opacity) * skyLerp;
    for (const sb of this.sunbeams) {
      sb.mesh.visible = this.sunbeamMat.opacity > 0.005;
      if (sb.mesh.visible) sb.mesh.rotation.z = sb.baseZ + Math.sin(t * 0.4 + sb.phase) * 0.025;
    }

    for (const cl of this.clouds) {
      cl.group.position.x += cl.speed * dt;
      if (cl.group.position.x > 130) cl.group.position.x = -130;
    }
    this.hemiLight.color.lerp(targetTheme.hemiSky, skyLerp);
    this.hemiLight.groundColor.lerp(targetTheme.hemiGnd, skyLerp);
    this.hemiLight.intensity += (targetTheme.hemiInt - this.hemiLight.intensity) * skyLerp;

    for (const l of this.lampLights) l.intensity += (targetTheme.lampInt - l.intensity) * skyLerp;
    for (const bm of this.lampBulbMats) bm.emissiveIntensity += ((targetTheme.lampInt > 0.2 ? 1.7 : 0.2) - bm.emissiveIntensity) * skyLerp;
    for (const dm of this.dormWindowMats) {
      dm.emissiveIntensity = activeBlackout ? 0.0 : targetTheme.windowEmissive;
      dm.color.setHex(activeBlackout ? 0x111827 : 0xffe49e);
    }
    for (const om of this.otherWindowMats) om.emissiveIntensity = Math.max(0.28, targetTheme.windowEmissive);

    if (this.clockHourHand && this.clockMinHand) {
      const hr = game.clockHour || 5.5;
      this.clockHourHand.rotation.z = -(hr / 12) * Math.PI * 2;
      this.clockMinHand.rotation.z = -((hr % 1) * Math.PI * 2);
    }

    // 2. Iconic Blue-White Chinese High-School Uniform
    this.torsoMat.color.setHex(0x2563eb);
    this.sleeveMat.color.setHex(0xf8fafc);

    // 3. Animate Smooth Anime Avatar + Spoked Yellow Bike + Shield
    this.playerRoot.position.set(pl.x, pl.y, pl.z);
    this.playerRoot.rotation.y = pl.yaw;
    this.playerTiltGroup.rotation.z = pl.tilt || 0;

    this.bikeGroup.visible = Boolean(pl.onBike);
    this.charGroup.position.y = pl.onBike ? 0.42 : Math.abs(Math.sin(pl.stepPhase || 0)) * 0.14;
    if (pl.onBike) {
      this.frontWheel.rotation.x = pl.wheelSpin || 0;
      this.backWheel.rotation.x = pl.wheelSpin || 0;
      this.leftLeg.rotation.x = Math.sin((pl.wheelSpin || 0) * 0.7) * 0.42;
      this.rightLeg.rotation.x = -Math.sin((pl.wheelSpin || 0) * 0.7) * 0.42;
      this.leftArm.rotation.x = -0.82;
      this.rightArm.rotation.x = -0.82;
      this.bikeHeadlight.material.opacity = (todKey === 'night' || todKey === 'blackout' || todKey === 'sunset') ? 0.24 : 0.0;
    } else {
      const moving = isCine ? (pl.stepPhase > 0) : (Math.hypot(pl.vx, pl.vz) > 0.6);
      const swing = moving ? Math.sin(pl.stepPhase || 0) * 0.72 : 0;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.75;
      this.rightArm.rotation.x = swing * 0.75;
    }

    const shActive = !isCine && pl.shieldTime > 0;
    this.shieldMesh.visible = shActive;
    this.shieldInner.visible = shActive;
    if (shActive) {
      const isPerfect = (pl.shieldMaxTime - pl.shieldTime) <= 0.7;
      const hex = isPerfect ? 0x10f5b2 : 0x38e8ff;
      this.shieldMesh.material.color.setHex(hex);
      this.shieldInner.material.color.setHex(hex);
      this.shieldMesh.rotation.y += dt * 2.8;
      this.shieldMesh.rotation.x += dt * 1.4;
      this.shieldMesh.scale.setScalar(1 + Math.sin(t * 20) * 0.05);
    }

    if (!isCine && objective && objective.x !== null && objective.z !== null) {
      const dx = objective.x - pl.x;
      const dz = objective.z - pl.z;
      if (Math.hypot(dx, dz) > 6.5) {
        this.waypointGroup.visible = true;
        this.waypointGroup.position.set(pl.x, 0.05, pl.z);
        this.waypointGroup.rotation.y = Math.atan2(dx, dz);
        const col = new THREE.Color(objective.color || '#fbbf24');
        this.waypointMat.color.copy(col);
        this.waypointHalo.material.color.copy(col);
        const pulse = 1 + Math.sin(t * 7) * 0.09;
        this.waypointGroup.scale.set(pulse, 1, pulse);
      } else {
        this.waypointGroup.visible = false;
      }
    } else {
      this.waypointGroup.visible = false;
    }

    const ghosts = isCine ? [] : pl.afterimages;
    for (let i = 0; i < this.afterimagePool.length; i++) {
      const gm = this.afterimagePool[i];
      const ghost = ghosts[i];
      if (ghost) {
        gm.visible = true;
        gm.position.set(ghost.x, ghost.y + 1.2, ghost.z);
        gm.material.opacity = (ghost.life / ghost.maxLife) * 0.45;
      } else {
        gm.visible = false;
      }
    }

    // 4. Beacons, Flashlight, Death Stare & Graduation Draft-Paper Confetti
    const showBeacon = isCine ? cineFrame.effects.beacon : (game.eightAmActive || game.readiness >= 100);
    this.beaconMesh.visible = showBeacon;
    if (showBeacon) {
      this.beaconMat.color.setHex(isCine ? cineFrame.effects.beaconColor : (game.readiness >= 100 ? 0x10f5b2 : 0xff3b5c));
      this.beaconMat.opacity = 0.24 + Math.sin(t * 9) * 0.14;
      this.beaconMesh.rotation.y += dt * 1.6;
    }

    this.auntyPivot.visible = activeBlackout;
    if (activeBlackout) {
      this.auntyPivot.rotation.y = isCine ? -cineFrame.effects.auntyAngle : -game.auntyAngle;
      this.auntyConeMat.opacity = (!isCine && game.auntyAlertTime > 0) ? 0.5 : 0.36;
    }

    const showStare = isCine ? cineFrame.effects.deathStare : game.deathStareActive;
    this.starePivot.visible = showStare;
    if (showStare) this.starePivot.rotation.y = isCine ? cineFrame.effects.deathStareAngle : game.deathStareAngle;

    this.soupBeacon.visible = !isCine && Boolean(game.momSoupActive);
    if (this.soupBeacon.visible) {
      this.soupBeacon.rotation.y += dt * 1.8;
      this.soupBeacon.material.opacity = 0.22 + Math.sin(t * 7) * 0.12;
    }

    const showConfetti = isCine && Boolean(cineFrame.effects.paperConfetti);
    for (const pc of this.paperConfetti) {
      pc.mesh.visible = showConfetti;
      if (showConfetti) {
        pc.mesh.position.x += pc.vx * dt;
        pc.mesh.position.y += pc.vy * dt;
        pc.mesh.position.z += pc.vz * dt;
        pc.mesh.rotation.x += pc.spin * dt;
        pc.mesh.rotation.y += pc.spin * 0.8 * dt;
        if (pc.mesh.position.y < 0.3) {
          pc.mesh.position.set((Math.random() - 0.5) * 48, 16 + Math.random() * 8, (Math.random() - 0.5) * 48);
        }
      }
    }

    for (const lm of LANDMARKS) {
      const ring = this.padRings[lm.id];
      if (!ring) continue;
      const isCur = !isCine && game.currentZoneId === lm.id;
      const isTarget = !isCine && objective && objective.zoneId === lm.id;
      ring.material.opacity = isCur ? 0.92 : isTarget ? (0.68 + Math.sin(t * 7) * 0.22) : (0.34 + Math.sin(t * 3 + lm.x) * 0.08);
      ring.scale.setScalar(isCur || isTarget ? 1.04 + Math.sin(t * 8) * 0.035 : 1.0);
    }

    // 5. Living Ambient Campus Motion
    for (const tr of this.treeCanopies) tr.group.rotation.z = Math.sin(t * 1.6 + tr.phase) * 0.038;
    for (const lan of this.canteenLanterns) lan.mesh.rotation.z = Math.sin(t * 2.5 + lan.phase) * 0.12;
    for (const fl of this.flagMeshes) fl.mesh.rotation.y = Math.sin(t * 4.2 + fl.phase) * 0.22;
    for (const jt of this.fountainJets) {
      const p = (t * 0.85 + jt.phase) % 1;
      const r = 0.2 + p * 3.1;
      const y = 3.9 + p * 2.4 - p * p * 5.2;
      jt.mesh.position.set(Math.cos(jt.angle) * r, Math.max(1.05, y), Math.sin(jt.angle) * r);
    }
    for (const lf of this.ginkgoLeaves) {
      lf.mesh.position.x += lf.vx * dt;
      lf.mesh.position.y += lf.vy * dt;
      lf.mesh.position.z += lf.vz * dt;
      lf.mesh.rotation.x += lf.spin * dt;
      lf.mesh.rotation.y += lf.spin * 0.7 * dt;
      if (lf.mesh.position.y < 0.2 || lf.mesh.position.x > 52) {
        lf.mesh.position.set(-48 + Math.random() * 80, 12 + Math.random() * 8, (Math.random() - 0.5) * 90);
      }
    }

    // 6. Sync 3D Golden Key-Points, Homework Bombs, Fake PE Traps, Patrols, Shockwaves
    this.syncPool(isCine ? [] : (game.sparks || []), this.sparkMeshes, () => this.createSparkMesh(), (m, sp) => {
      m.position.set(sp.x, Math.sin(t * 4.5 + sp.id) * 0.28, sp.z);
      m.rotation.y += dt * 2.6;
    });
    this.syncPool(game.pings, this.pingMeshes, () => this.createPingMesh(), (m, p) => {
      m.position.set(p.x, p.y, p.z);
      m.rotation.y += dt * 6;
      m.rotation.x += dt * 4;
    });
    this.syncPool(game.baits, this.baitMeshes, () => this.createBaitMesh(), (m, b) => {
      m.position.set(b.x, Math.sin(t * 5 + b.id) * 0.25, b.z);
      m.rotation.y += dt * 2.4;
    });
    this.syncPool(game.npcs, this.npcMeshes, (n) => this.createNpcMesh(n.isHeadTeacher), (m, n) => {
      m.position.set(n.x, Math.abs(Math.sin(t * 10)) * 0.16, n.z);
      m.rotation.y = n.yaw;
    });
    this.syncPool(game.noiseWaves, this.noiseMeshes, () => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(1, 0.14, 8, 36),
        new THREE.MeshBasicMaterial({ color: 0xff4d8d, transparent: true, opacity: 0.85 })
      );
      m.rotation.x = Math.PI / 2;
      this.scene.add(m);
      return m;
    }, (m, w) => {
      m.position.set(w.x, 0.55, w.z);
      m.scale.setScalar(w.radius);
      m.material.opacity = Math.max(0.05, 1 - w.radius / w.maxRadius);
    });
    this.syncPool(game.shockwaves, this.shockMeshes, (sw) => {
      const m = new THREE.Mesh(
        new THREE.TorusGeometry(1, 0.12, 8, 32),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(sw.color), transparent: true, opacity: 0.9 })
      );
      m.rotation.x = Math.PI / 2;
      this.scene.add(m);
      return m;
    }, (m, sw) => {
      m.position.set(sw.x, 0.6, sw.z);
      m.scale.setScalar(Math.max(0.4, sw.radius));
      m.material.opacity = Math.max(0, sw.life / sw.maxLife);
    });

    // 7. 3D Particle Bursts
    for (const b of game.consumeBursts()) this.spawn3DBurst(b);
    for (let i = this.particles3D.length - 1; i >= 0; i--) {
      const pt = this.particles3D[i];
      pt.life -= dt;
      if (pt.life <= 0) {
        this.scene.remove(pt.mesh);
        this.particles3D.splice(i, 1);
        continue;
      }
      pt.vy -= 18 * dt;
      pt.mesh.position.x += pt.vx * dt;
      pt.mesh.position.y = Math.max(0.15, pt.mesh.position.y + pt.vy * dt);
      pt.mesh.position.z += pt.vz * dt;
      pt.mesh.rotation.x += dt * 7;
      pt.mesh.rotation.y += dt * 6;
      pt.mesh.material.opacity = pt.life / pt.maxLife;
    }

    // 8. Multi-View 120fps Camera (Cinema | 3D Classroom Desk/Podium | 3D Track Calisthenics | Campus 45° / Chase!)
    const isCalisthenics = !isCine && game.period?.id === 'calisthenics';
    if (this.trackSignSprite) this.trackSignSprite.visible = !isCalisthenics;
    if (this.padRings.track) this.padRings.track.visible = !isCalisthenics;
    const specialCam = !isCine
      ? this.classroomStage.update(game, dt, t, this.leftArm, this.rightArm, this.playerRoot)
      : (this.classroomStage.classroomGroup.visible = false, this.classroomStage.squadGroup.visible = false, null);

    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    if (isCine) {
      desiredPos.set(cineFrame.camPos.x, cineFrame.camPos.y, cineFrame.camPos.z);
      desiredLook.set(cineFrame.camLook.x, cineFrame.camLook.y, cineFrame.camLook.z);
      this.camPos.copy(desiredPos);
      this.camLook.copy(desiredLook);
    } else if (specialCam) {
      this.camPos.copy(specialCam.pos);
      this.camLook.copy(specialCam.look);
    } else if (this.cameraMode === 'diorama') {
      desiredPos.set(pl.x * 0.62, 34, pl.z * 0.62 + 39);
      desiredLook.set(pl.x * 0.72, 1.4, pl.z * 0.72 - 4.0);
      const camLerp = 1 - Math.exp(-7.5 * dt);
      this.camPos.lerp(desiredPos, camLerp);
      this.camLook.lerp(desiredLook, camLerp);
    } else {
      const backX = -Math.sin(pl.yaw) * 13.5;
      const backZ = -Math.cos(pl.yaw) * 13.5;
      desiredPos.set(pl.x + backX, 7.6 + pl.y * 0.45, pl.z + backZ);
      desiredLook.set(pl.x + Math.sin(pl.yaw) * 10, 2.8 + pl.y * 0.35, pl.z + Math.cos(pl.yaw) * 10);
      const camLerp = 1 - Math.exp(-7.5 * dt);
      this.camPos.lerp(desiredPos, camLerp);
      this.camLook.lerp(desiredLook, camLerp);
    }

    const targetFov = isCine ? (cineFrame.fov || 46) : (specialCam ? specialCam.fov : (pl.dashTime > 0 ? 58 : (this.cameraMode === 'chase' ? 54 : 45)));
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * (isCine ? 1 : (1 - Math.exp(-10 * dt)));
      this.camera.updateProjectionMatrix();
    }

    const shakeX = (!isCine && game.screenShake > 0.2) ? Math.sin(t * 95) * game.screenShake * 0.08 : 0;
    const shakeY = (!isCine && game.screenShake > 0.2) ? Math.cos(t * 82) * game.screenShake * 0.08 : 0;
    this.camera.position.set(this.camPos.x + shakeX, this.camPos.y + shakeY, this.camPos.z);
    this.camera.lookAt(this.camLook);

    if (this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}
