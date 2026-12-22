// 8AM Campus 3D — Handcrafted Makoto Shinkai Anime 3D Campus Renderer (120fps Three.js)
// Refined architectural miniature modeling: procedural stucco/brick/tile/glass CanvasTextures,
// pitched ceramic roofs, Dorm 402 balconies + AC compressors + solar water heaters,
// Teaching Hall columned portico + live clock spire + Gaokao LED banner,
// 24h Glass Study Pavilion, 1st Canteen Chinese double-eaves + parasols, South Gate Paifang archway,
// animated Lotus Fountain water jets, smooth rounded anime student avatar, tubular Shared Bike,
// painterly multi-puff golden ginkgo & sakura trees, and 3D Golden Objective Waypoint Arrow!

import * as THREE from '../vendor/three.module.min.js';
import { LANDMARKS, TREE_SPOTS, LAMP_POSTS, FOUNTAIN, WORLD_HALF, getLandmarkById } from './worldData.js';

// ============================================================================
// 1. PROCEDURAL HIGH-CRAFT ARCHITECTURAL & ANIME TEXTURE GENERATORS
// ============================================================================

function makeSignTexture(enText, cnText, accentHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext('2d');
  // Sleek dark architectural signboard with subtle gradient + top glossy sheen
  const bg = ctx.createLinearGradient(0, 0, 0, 148);
  bg.addColorStop(0, 'rgba(18, 25, 44, 0.96)');
  bg.addColorStop(1, 'rgba(9, 13, 25, 0.96)');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(4, 4, 504, 140, 16);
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

function makeFacadeTexture(baseHex, dadoHex, trimHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Soft anime sunlit plaster vertical gradient (warm top -> subtle grounded AO bottom)
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.0, baseHex);
  g.addColorStop(0.72, baseHex);
  g.addColorStop(1.0, dadoHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural tile/plaster micro-texture
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  for (let y = 0; y < 512; y += 32) {
    ctx.fillRect(0, y, 512, 2);
  }
  ctx.fillStyle = 'rgba(30,41,59,0.07)';
  for (let y = 16; y < 512; y += 32) {
    ctx.fillRect(0, y, 512, 1.5);
  }
  // Horizontal floor-slab cornice shadow bands
  for (const fy of [165, 335]) {
    ctx.fillStyle = trimHex;
    ctx.fillRect(0, fy, 512, 12);
    ctx.fillStyle = 'rgba(15,23,42,0.16)';
    ctx.fillRect(0, fy + 12, 512, 6);
  }
  // Brick/stone dado base strip
  ctx.fillStyle = dadoHex;
  ctx.fillRect(0, 448, 512, 64);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 2;
  for (let y = 456; y < 512; y += 18) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 4;
  return tex;
}

function makeRoofTileTexture(baseHex, ribHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Ceramic roof tile vertical ribs + horizontal tile overlap shadows
  for (let x = 0; x < 256; x += 24) {
    ctx.fillStyle = ribHex;
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + 6, 0, 4, 256);
  }
  for (let y = 0; y < 256; y += 28) {
    ctx.fillStyle = 'rgba(0,0,0,0.16)';
    ctx.fillRect(0, y, 256, 4);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(0, y + 4, 256, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeGlassCurtainTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  // Makoto Shinkai azure sky reflection gradient on sleek glass curtain wall
  const g = ctx.createLinearGradient(0, 0, 240, 512);
  g.addColorStop(0.0, '#7dd3fc');
  g.addColorStop(0.45, '#38bdf8');
  g.addColorStop(0.8, '#0284c7');
  g.addColorStop(1.0, '#1e3a5f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Diagonal anime specular sky-gleam bands
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(60, 0); ctx.lineTo(155, 0); ctx.lineTo(25, 512); ctx.lineTo(-50, 512);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(290, 0); ctx.lineTo(355, 0); ctx.lineTo(220, 512); ctx.lineTo(165, 512);
  ctx.fill();
  ctx.restore();

  // Warm glowing study desks visible inside each floor!
  for (const fy of [118, 282, 444]) {
    const glow = ctx.createLinearGradient(0, fy - 42, 0, fy + 16);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.0)');
    glow.addColorStop(0.6, 'rgba(254, 240, 138, 0.34)');
    glow.addColorStop(1, 'rgba(251, 191, 36, 0.55)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, fy - 42, 512, 58);
  }

  // Sleek dark architectural mullions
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
  ctx.strokeStyle = '#7f1d1d';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 68);
  ctx.fillStyle = '#ff3b5c';
  ctx.font = '900 32px "Microsoft YaHei", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('★ 距高考 100 天 · 05:30 早读冲刺 ★', 256, 48);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeAnimeFaceTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  // Warm anime skin tone base
  ctx.fillStyle = '#ffe2c9';
  ctx.fillRect(0, 0, 256, 256);

  // Soft anime cheek blush
  const drawBlush = (cx, cy) => {
    const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 18);
    g.addColorStop(0, 'rgba(255, 130, 148, 0.45)');
    g.addColorStop(1, 'rgba(255, 130, 148, 0.0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
  };
  drawBlush(96, 152);
  drawBlush(160, 152);

  // Expressive crisp anime eyes with bright white catchlights (front of sphere UV = center u=0.5, v=0.5)
  const drawEye = (ex) => {
    ctx.fillStyle = '#1e1b4b';
    ctx.beginPath(); ctx.ellipse(ex, 130, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath(); ctx.ellipse(ex, 135, 6.5, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(ex - 3.5, 124, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ex + 3, 134, 1.8, 0, Math.PI * 2); ctx.fill();
    // Upper lash + brow
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(ex, 130, 13, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(ex - 9, 108); ctx.quadraticCurveTo(ex, 104, ex + 9, 108); ctx.stroke();
  };
  drawEye(108);
  drawEye(148);

  // Gentle determined smile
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
  g.addColorStop(0.48, midHex);
  g.addColorStop(0.80, botHex);
  g.addColorStop(1.0, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  if (addStars) {
    for (let i = 0; i < 150; i++) {
      const sx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1 * 512;
      const sy = (((Math.sin(i * 78.233) * 43758.5453) % 1 + 1) % 1) * 135;
      const r = (i % 4 === 0) ? 1.6 : 0.9;
      ctx.fillStyle = `rgba(255, 252, 235, ${0.42 + (i % 5) * 0.12})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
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

  // 1. Painterly Makoto Shinkai Sunlit Campus Lawn with Organic Sun-Dappled Texture
  const grassGrad = ctx.createRadialGradient(size * 0.5, size * 0.45, 80, size * 0.5, size * 0.5, size * 0.72);
  grassGrad.addColorStop(0, '#62ba6e');
  grassGrad.addColorStop(0.6, '#50a660');
  grassGrad.addColorStop(1, '#3e8d51');
  ctx.fillStyle = grassGrad;
  ctx.fillRect(0, 0, size, size);

  // Soft mown lawn stripes
  ctx.fillStyle = 'rgba(255, 250, 210, 0.065)';
  for (let i = 0; i < size; i += 54) {
    ctx.fillRect(i, 0, 26, size);
  }
  // Subtle organic clover/sunlight grass speckles (deterministic so zero flicker)
  for (let i = 0; i < 900; i++) {
    const gx = (((Math.sin(i * 19.19) * 43758.5) % 1 + 1) % 1) * size;
    const gy = (((Math.sin(i * 91.73) * 19283.7) % 1 + 1) % 1) * size;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(187, 247, 208, 0.16)' : 'rgba(22, 101, 52, 0.12)';
    ctx.fillRect(gx, gy, 5, 5);
  }

  // 2. Refined Flagstone Paved Campus Boulevards with Warm Brick Kerbs & Paving Tile Grout!
  const drawRoad = (wx, wz, ww, wd, col = '#eae2d2') => {
    const rx = toPx(wx - ww / 2);
    const rz = toPx(wz - wd / 2);
    const rw = ww * scale;
    const rd = wd * scale;
    // Terracotta-brick curb border
    ctx.fillStyle = '#b9886e';
    ctx.fillRect(rx - 6, rz - 6, rw + 12, rd + 12);
    // Warm cream stone pavers
    ctx.fillStyle = col;
    ctx.fillRect(rx, rz, rw, rd);
    // Crisp flagstone tile seams
    ctx.strokeStyle = 'rgba(120, 108, 92, 0.17)';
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

  // 3. Central Stone Courtyard + Concentric Paving Ring + Yellow Shared-Bike Express Loop
  const cx = toPx(0);
  const cz = toPx(0);
  ctx.beginPath();
  ctx.arc(cx, cz, 18.6 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#b9886e';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, cz, 18.0 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#e5dcc9';
  ctx.fill();

  // Decorative radial plaza stone rays
  ctx.strokeStyle = 'rgba(120, 108, 92, 0.22)';
  ctx.lineWidth = 2;
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 5.6 * scale, cz + Math.sin(ang) * 5.6 * scale);
    ctx.lineTo(cx + Math.cos(ang) * 18.0 * scale, cz + Math.sin(ang) * 18.0 * scale);
    ctx.stroke();
  }

  // Yellow Shared-Bike Express Ring (共享单车专用道)
  ctx.beginPath();
  ctx.arc(cx, cz, 13.0 * scale, 0, Math.PI * 2);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6.2 * scale;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cz, 13.0 * scale, 0, Math.PI * 2);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 5.0 * scale;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cz, 13.0 * scale, 0, Math.PI * 2);
  ctx.setLineDash([20, 16]);
  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // 4. Authentic Chinese School Red Plastic Running Track with 3 Crisp White Lanes!
  const tx = toPx(0);
  const tz = toPx(35);
  const rw = 33 * scale;
  const rh = 15.2 * scale;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(tx - rw / 2, tz - rh / 2, rw, rh, rh / 2);
  ctx.fillStyle = '#c44545';
  ctx.fill();
  ctx.strokeStyle = '#fff7ed';
  ctx.lineWidth = 4;
  ctx.stroke();

  for (const inset of [12, 24, 36]) {
    ctx.beginPath();
    ctx.roundRect(tx - rw / 2 + inset, tz - rh / 2 + inset, rw - inset * 2, rh - inset * 2, Math.max(8, (rh - inset * 2) / 2));
    ctx.strokeStyle = inset === 36 ? '#ffffff' : 'rgba(255,255,255,0.68)';
    ctx.lineWidth = inset === 36 ? 3.5 : 2;
    ctx.stroke();
  }
  // Inner emerald soccer turf with center circle & midfield line!
  ctx.beginPath();
  ctx.roundRect(tx - rw / 2 + 40, tz - rh / 2 + 40, rw - 80, rh - 80, 26);
  ctx.fillStyle = '#3f9d57';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(tx, tz - rh / 2 + 42); ctx.lineTo(tx, tz + rh / 2 - 42); ctx.stroke();
  ctx.beginPath(); ctx.arc(tx, tz, 24, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // 5. Crisp White Campus Crosswalk Stripes in front of Teaching Hall & South Gate
  ctx.fillStyle = '#ffffff';
  for (let i = -3; i <= 3; i++) {
    ctx.fillRect(toPx(i * 1.45) - 5, toPx(-19.5), 10, 34);
    ctx.fillRect(toPx(i * 1.45) - 5, toPx(18.5), 10, 34);
  }

  // 6. Soft Painted Ground Canopy Shadows under Trees
  for (const tr of TREE_SPOTS) {
    const sx = toPx(tr.x);
    const sz = toPx(tr.z);
    const sg = ctx.createRadialGradient(sx, sz, 6, sx, sz, 4.6 * scale);
    sg.addColorStop(0, 'rgba(18, 42, 26, 0.34)');
    sg.addColorStop(1, 'rgba(18, 42, 26, 0.0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sx, sz, 4.6 * scale, 0, Math.PI * 2); ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const SKY_THEMES = {
  morning_rush: {
    sky: new THREE.Color('#6698e8'),
    fog: new THREE.Color('#9ec0f5'),
    sunColor: new THREE.Color('#ffbe88'),
    sunInt: 1.55,
    sunPos: new THREE.Vector3(46, 26, -34),
    hemiSky: new THREE.Color('#b6d6ff'),
    hemiGnd: new THREE.Color('#5a5a72'),
    hemiInt: 1.12,
    lampInt: 0.35,
    windowEmissive: 0.55,
  },
  day: {
    sky: new THREE.Color('#4db6ff'),
    fog: new THREE.Color('#a4dcff'),
    sunColor: new THREE.Color('#fff6e0'),
    sunInt: 1.92,
    sunPos: new THREE.Vector3(38, 62, 26),
    hemiSky: new THREE.Color('#d8f2ff'),
    hemiGnd: new THREE.Color('#4f7c58'),
    hemiInt: 1.22,
    lampInt: 0.0,
    windowEmissive: 0.14,
  },
  sunset: {
    sky: new THREE.Color('#ff7c5c'),
    fog: new THREE.Color('#ffae88'),
    sunColor: new THREE.Color('#ff964f'),
    sunInt: 1.82,
    sunPos: new THREE.Vector3(-52, 20, 22),
    hemiSky: new THREE.Color('#ffc499'),
    hemiGnd: new THREE.Color('#5c4654'),
    hemiInt: 0.98,
    lampInt: 0.95,
    windowEmissive: 0.72,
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
    lampInt: 2.2,
    windowEmissive: 0.95,
  },
  blackout: {
    sky: new THREE.Color('#0a1024'),
    fog: new THREE.Color('#101836'),
    sunColor: new THREE.Color('#6488e8'),
    sunInt: 0.48,
    sunPos: new THREE.Vector3(-24, 42, -26),
    hemiSky: new THREE.Color('#2a3f78'),
    hemiGnd: new THREE.Color('#0e1424'),
    hemiInt: 0.62,
    lampInt: 2.6,
    windowEmissive: 0.95,
  },
};

export class CampusScene3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.cameraMode = 'diorama'; // 45° Crisp Stylized Anime Diorama 3D | [V] Toggle -> 'chase'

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
    this.scene.fog = new THREE.FogExp2(SKY_THEMES.morning_rush.fog.getHex(), 0.0022);

    // Makoto Shinkai Procedural Gradient Skydome + Glowing Sun/Moon Orb + Layered Fluffy Anime Clouds
    this.skyTextures = {
      morning_rush: makeSkyDomeTexture('#26489a', '#6ca2f2', '#ffd3b0', false),
      day: makeSkyDomeTexture('#1878ee', '#58c2ff', '#dbf5ff', false),
      sunset: makeSkyDomeTexture('#281a5c', '#e95656', '#ffcf70', false),
      night: makeSkyDomeTexture('#070e28', '#132352', '#253970', true),
      blackout: makeSkyDomeTexture('#040714', '#0b1433', '#16224a', true),
    };
    this.currentSkyKey = 'morning_rush';
    this.skyDomeMat = new THREE.MeshBasicMaterial({ map: this.skyTextures.morning_rush, side: THREE.BackSide, fog: false });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 20), this.skyDomeMat);
    this.scene.add(this.skyDome);

    this.sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(9.0, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xffe4a0, fog: false })
    );
    this.scene.add(this.sunOrb);

    this.clouds = [];
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, fog: false });
    const cloudWarmMat = new THREE.MeshBasicMaterial({ color: 0xfff7ed, transparent: true, opacity: 0.72, fog: false });
    for (let i = 0; i < 10; i++) {
      const cg = new THREE.Group();
      const puffs = [
        [0, 0, 0, 5.2, 2.5, 3.2],
        [4.5, -0.3, 0.7, 3.8, 2.0, 2.7],
        [-4.2, -0.4, -0.4, 3.5, 1.9, 2.5],
        [1.4, 1.4, -0.3, 3.2, 1.9, 2.4],
      ];
      for (let p = 0; p < puffs.length; p++) {
        const [px, py, pz, sx, sy, sz] = puffs[p];
        const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), p === 3 ? cloudWarmMat : cloudMat);
        m.position.set(px, py, pz);
        m.scale.set(sx, sy, sz);
        cg.add(m);
      }
      cg.position.set(-90 + i * 21, 44 + (i % 3) * 7, -88 + (i % 4) * 40);
      this.scene.add(cg);
      this.clouds.push({ group: cg, speed: 0.75 + (i % 3) * 0.32 });
    }

    this.camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.5, 340);
    this.camPos = new THREE.Vector3(-24, 34, 24);
    this.camLook = new THREE.Vector3(-12, 1, -14);

    // Warm Shinkai Key Sun + Sky Hemisphere + Soft Back Rim Light
    this.hemiLight = new THREE.HemisphereLight(0xb6d6ff, 0x5a5a72, 1.12);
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

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.42);
    rimLight.position.set(-40, 28, 45);
    this.scene.add(rimLight);

    // Dynamic scene object pools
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

    this.buildStaticCampus();
    this.buildPlayerAvatar();
    this.buildWaypointGuide();
    this.buildDynamicBeaconsAndCones();
    this.buildDriftingGinkgoLeaves();
    this.buildGraduationPaperConfetti();

    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  toggleCameraMode() {
    this.cameraMode = this.cameraMode === 'diorama' ? 'chase' : 'diorama';
    return this.cameraMode;
  }

  // Helper: Creates a pitched overhanging architectural hipped/sloped roof!
  addPitchedRoof(parent, w, d, baseY, peakH, roofMat, trimMat) {
    const eave = new THREE.Mesh(new THREE.BoxGeometry(w + 2.2, 0.55, d + 2.2), trimMat);
    eave.position.y = baseY + 0.25;
    eave.castShadow = true;
    parent.add(eave);

    // Sloped front & back ceramic tiled roof planes
    const slopeLen = Math.hypot(d / 2 + 1.2, peakH);
    const slopeAng = Math.atan2(peakH, d / 2 + 1.2);
    const frontSlope = new THREE.Mesh(new THREE.BoxGeometry(w + 2.0, 0.42, slopeLen), roofMat);
    frontSlope.position.set(0, baseY + 0.45 + peakH / 2, (d / 2 + 1.2) / 2);
    frontSlope.rotation.x = slopeAng;
    frontSlope.castShadow = true;
    parent.add(frontSlope);

    const backSlope = new THREE.Mesh(new THREE.BoxGeometry(w + 2.0, 0.42, slopeLen), roofMat);
    backSlope.position.set(0, baseY + 0.45 + peakH / 2, -(d / 2 + 1.2) / 2);
    backSlope.rotation.x = -slopeAng;
    backSlope.castShadow = true;
    parent.add(backSlope);

    // Gable end triangles + ridge beam
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-(d / 2 + 0.2), 0);
    gableShape.lineTo(d / 2 + 0.2, 0);
    gableShape.lineTo(0, peakH + 0.15);
    gableShape.closePath();
    const gableGeo = new THREE.ShapeGeometry(gableShape);
    const gL = new THREE.Mesh(gableGeo, trimMat);
    gL.rotation.y = -Math.PI / 2;
    gL.position.set(-w / 2 - 0.02, baseY + 0.45, 0);
    const gR = new THREE.Mesh(gableGeo, trimMat);
    gR.rotation.y = Math.PI / 2;
    gR.position.set(w / 2 + 0.02, baseY + 0.45, 0);
    parent.add(gL, gR);

    const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, w + 2.4, 8), trimMat);
    ridge.rotation.z = Math.PI / 2;
    ridge.position.y = baseY + 0.55 + peakH;
    parent.add(ridge);
  }

  // Helper: Recessed multi-pane framed window with sill!
  addFramedWindow(parent, wx, wy, wz, winMat, frameMat, rotY = 0) {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.rotation.y = rotY;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.75, 0.24), frameMat);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(2.05, 1.45, 0.28), winMat);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.5, 0.31), frameMat);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.18, 0.45), frameMat);
    sill.position.set(0, -0.92, 0.14);
    wg.add(frame, glass, mullionV, sill);
    parent.add(wg);
  }

  buildStaticCampus() {
    // 1. High-Res Sunlit Paved & Lawn Ground Plane
    const gndMat = new THREE.MeshStandardMaterial({
      map: makeCampusGroundTexture(),
      roughness: 0.86,
      metalness: 0.03,
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(WORLD_HALF * 2, WORLD_HALF * 2), gndMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Outer distant anime park hills & perimeter lawn
    const outerGnd = new THREE.Mesh(
      new THREE.PlaneGeometry(360, 360),
      new THREE.MeshStandardMaterial({ color: 0x3b8c52, roughness: 0.94 })
    );
    outerGnd.rotation.x = -Math.PI / 2;
    outerGnd.position.y = -0.06;
    this.scene.add(outerGnd);

    // Refined Campus Brick & Wrought-Iron Perimeter Wall with Stone Pillars
    const wallBrickMat = new THREE.MeshStandardMaterial({ color: 0xc97458, roughness: 0.78 });
    const stoneTrimMat = new THREE.MeshStandardMaterial({ color: 0xf6f1e7, roughness: 0.62 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.4 });
    const segs = [
      [0, -WORLD_HALF, WORLD_HALF * 2, 0.8],
      [0, WORLD_HALF, WORLD_HALF * 2, 0.8],
      [-WORLD_HALF, 0, 0.8, WORLD_HALF * 2],
      [WORLD_HALF, 0, 0.8, WORLD_HALF * 2],
    ];
    for (const [wx, wz, ww, wd] of segs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww, 1.8, wd), wallBrickMat);
      m.position.set(wx, 0.9, wz);
      m.receiveShadow = true;
      this.scene.add(m);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.25, 0.28, wd + 0.25), stoneTrimMat);
      cap.position.set(wx, 1.92, wz);
      this.scene.add(cap);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.14, wd * 0.4), ironMat);
      rail.position.set(wx, 2.75, wz);
      this.scene.add(rail);
    }

    // Shared procedural architectural materials
    const dormWallMat = new THREE.MeshStandardMaterial({ map: makeFacadeTexture('#f5efe4', '#d8cfc0', '#e5dccb'), roughness: 0.72 });
    const examWallMat = new THREE.MeshStandardMaterial({ map: makeFacadeTexture('#f8f5ef', '#dfd6c8', '#d97757'), roughness: 0.68 });
    const canteenWallMat = new THREE.MeshStandardMaterial({ map: makeFacadeTexture('#fff4e2', '#e8ccb0', '#c84b4b'), roughness: 0.70 });
    const gateWallMat = new THREE.MeshStandardMaterial({ map: makeFacadeTexture('#f8ecee', '#dfc5ca', '#b4536b'), roughness: 0.72 });
    const glassCurtainMat = new THREE.MeshStandardMaterial({
      map: makeGlassCurtainTexture(),
      roughness: 0.16,
      metalness: 0.28,
      emissive: new THREE.Color('#0ea5e9'),
      emissiveIntensity: 0.18,
    });
    const slateRoofMat = new THREE.MeshStandardMaterial({ map: makeRoofTileTexture('#334155', '#475569'), roughness: 0.58 });
    const crimsonRoofMat = new THREE.MeshStandardMaterial({ map: makeRoofTileTexture('#9e2a2b', '#b83738'), roughness: 0.52 });
    const tealRoofMat = new THREE.MeshStandardMaterial({ map: makeRoofTileTexture('#1f4e5f', '#2d6a7f'), roughness: 0.54 });
    const whiteFrameMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b, roughness: 0.72 });

    // 2. Five Handcrafted Architectural 3D Campus Landmarks + Red Running Track Bleachers!
    for (const lm of LANDMARKS) {
      // Glowing interactive ground plaza ring + inner soft accent mat
      const ringR = Math.min(lm.pad.rx, lm.pad.rz);
      const padMesh = new THREE.Mesh(
        new THREE.RingGeometry(ringR * 0.78, ringR * 0.96, 40),
        new THREE.MeshBasicMaterial({ color: new THREE.Color(lm.accent), transparent: true, opacity: 0.6, side: THREE.DoubleSide })
      );
      padMesh.rotation.x = -Math.PI / 2;
      padMesh.position.set(lm.pad.x, 0.06, lm.pad.z);
      this.scene.add(padMesh);
      this.padRings[lm.id] = padMesh;

      const signTex = makeSignTexture(lm.name, lm.cnTag, lm.accent);
      if (!lm.body) {
        // Campus Track: Floating Sprite Plaque + Spectator Bleachers + Twin Flagpoles!
        const labelSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: signTex, transparent: true, depthTest: true }));
        labelSprite.position.set(lm.pad.x, 3.6, lm.pad.z);
        labelSprite.scale.set(10.6, 3.05, 1);
        this.scene.add(labelSprite);

        // 3-Tier Spectator Bleachers along south edge of track
        const bleacher = new THREE.Group();
        bleacher.position.set(0, 0, 45.5);
        const seatMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.55 });
        for (let tier = 0; tier < 3; tier++) {
          const step = new THREE.Mesh(new THREE.BoxGeometry(26, 0.9, 1.5), stoneTrimMat);
          step.position.set(0, 0.45 + tier * 0.9, tier * 1.45);
          step.castShadow = true; step.receiveShadow = true;
          const seat = new THREE.Mesh(new THREE.BoxGeometry(25.2, 0.22, 0.9), seatMat);
          seat.position.set(0, 0.96 + tier * 0.9, tier * 1.45 - 0.1);
          bleacher.add(step, seat);
        }
        // Twin silver flagpoles with crimson school flags
        for (const fx of [-15, 15]) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 10.5, 10), whiteFrameMat);
          pole.position.set(fx, 5.25, 0);
          const flag = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 0.08), crimsonRoofMat);
          flag.position.set(fx + 1.2, 9.6, 0);
          bleacher.add(pole, flag);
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

      // Stepped Stone Plinth Base
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(b.w + 1.0, 1.2, b.d + 1.0), stoneTrimMat);
      plinth.position.y = 0.6;
      plinth.receiveShadow = true;
      bGroup.add(plinth);

      // Main Architectural Massing
      const bodyMesh = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h - 0.8, b.d), wallMat);
      bodyMesh.position.y = 0.8 + (b.h - 0.8) / 2;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      bGroup.add(bodyMesh);

      // Corner Architectural Pilasters (breaks boxy edges cleanly!)
      for (const cx of [-b.w / 2, b.w / 2]) {
        for (const cz of [-b.d / 2, b.d / 2]) {
          const pil = new THREE.Mesh(new THREE.BoxGeometry(0.85, b.h, 0.85), stoneTrimMat);
          pil.position.set(cx, b.h / 2, cz);
          pil.castShadow = true;
          bGroup.add(pil);
        }
      }

      const faceSignZ = b.z < 0 ? b.d / 2 + 0.16 : -b.d / 2 - 0.16;
      const frontDir = b.z < 0 ? 1 : -1;

      // Flush-mounted architectural facade signboard (cleared cleanly in front of Dorm balconies!)
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      const signY = lm.id === 'exam' ? 7.8 : (lm.id === 'dorm' ? 7.2 : Math.min(6.6, b.h * 0.58));
      const signOff = lm.id === 'dorm' ? 1.48 : 0.62;
      const frontSign = new THREE.Mesh(new THREE.PlaneGeometry(10.8, 3.1), signMat);
      frontSign.position.set(0, signY, faceSignZ + frontDir * signOff);
      frontSign.rotation.y = b.z < 0 ? 0 : Math.PI;
      bGroup.add(frontSign);
      if (b.z > 0) {
        const southSign = new THREE.Mesh(new THREE.PlaneGeometry(10.4, 2.95), signMat);
        southSign.position.set(0, signY, b.d / 2 + 0.45);
        bGroup.add(southSign);
      }

      // Emissive Multi-Pane Windows Grid (Dorm windows visibly SNAP BLACK at 23:30!)
      const winColor = lm.id === 'library' ? 0x38e8ff : lm.id === 'canteen' ? 0xffcb66 : 0xffe49e;
      const winMat = new THREE.MeshStandardMaterial({
        color: winColor,
        emissive: new THREE.Color(winColor),
        emissiveIntensity: lm.id === 'library' ? 0.9 : 0.48,
        roughness: 0.2,
      });
      if (lm.id === 'dorm') this.dormWindowMats.push(winMat);
      else this.otherWindowMats.push(winMat);

      if (lm.id !== 'library') {
        const cols = lm.id === 'exam' ? 6 : 4;
        const rows = lm.id === 'canteen' || lm.id === 'cafe' ? 2 : 3;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            // Skip center-ground window where doorway/portico sits
            if (r === 0 && (c === Math.floor(cols / 2) || c === Math.floor(cols / 2) - 1)) continue;
            const wx = (c - (cols - 1) / 2) * (b.w / (cols + 0.6));
            const wy = 2.9 + r * 3.4;
            this.addFramedWindow(bGroup, wx, wy, faceSignZ * 0.99, winMat, whiteFrameMat, b.z < 0 ? 0 : Math.PI);
          }
        }
      }

      // --- LANDMARK-SPECIFIC REFINED CHINESE ARCHITECTURE ---

      if (lm.id === 'dorm') {
        // Pitched slate ceramic roof + Iconic Rooftop Solar Water Heaters (太阳能热水器)!
        this.addPitchedRoof(bGroup, b.w, b.d, b.h, 3.2, slateRoofMat, stoneTrimMat);
        const tankMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.6, roughness: 0.25 });
        const panelMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, metalness: 0.4, roughness: 0.2 });
        for (const sx of [-5.5, 5.5]) {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 2.8, 12), tankMat);
          tank.rotation.z = Math.PI / 2;
          tank.position.set(sx, b.h + 2.8, 1.5);
          const panel = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.9), panelMat);
          panel.position.set(sx, b.h + 2.0, 2.3);
          panel.rotation.x = 0.55;
          bGroup.add(tank, panel);
        }
        // 2 Cantilevered Dorm Balconies + Slim Railings + White Outdoor AC Units (空调外机) + Hanging Laundry!
        const acMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.45 });
        const fanMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
        const shirtCols = [0x38bdf8, 0xfb7185, 0xfacc15, 0xffffff];
        for (const by of [5.4, 8.9]) {
          const slab = new THREE.Mesh(new THREE.BoxGeometry(b.w - 1.2, 0.26, 1.35), stoneTrimMat);
          slab.position.set(0, by, b.d / 2 + 0.68);
          const rail = new THREE.Mesh(new THREE.BoxGeometry(b.w - 1.2, 0.1, 0.1), whiteFrameMat);
          rail.position.set(0, by + 0.95, b.d / 2 + 1.25);
          bGroup.add(slab, rail);
          for (let px = -8; px <= 8; px += 4) {
            const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.95, 0.1), whiteFrameMat);
            post.position.set(px, by + 0.48, b.d / 2 + 1.25);
            bGroup.add(post);
          }
          // AC outdoor units on left & right balconies
          for (const acx of [-7.5, 7.5]) {
            const ac = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.78, 0.48), acMat);
            ac.position.set(acx, by + 0.52, b.d / 2 + 0.5);
            const fan = new THREE.Mesh(new THREE.CircleGeometry(0.28, 12), fanMat);
            fan.position.set(acx - 0.15, by + 0.52, b.d / 2 + 0.76);
            bGroup.add(ac, fan);
          }
        }
        for (let i = 0; i < 4; i++) {
          const shirt = new THREE.Mesh(
            new THREE.BoxGeometry(0.75, 0.95, 0.12),
            new THREE.MeshStandardMaterial({ color: shirtCols[i], roughness: 0.75 })
          );
          shirt.position.set(-4.5 + i * 3.0, 9.75, b.d / 2 + 0.92);
          bGroup.add(shirt);
        }
        // Entrance Canopy
        const awning = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.35, 2.2), slateRoofMat);
        awning.position.set(0, 3.6, b.d / 2 + 1.1);
        bGroup.add(awning);
      }

      if (lm.id === 'exam') {
        // Teaching Hall: Pitched Terracotta-Teal Roof + Grand 4-Column Portico + LED Gaokao Banner + Live Clock Spire!
        this.addPitchedRoof(bGroup, b.w, b.d, b.h, 3.8, tealRoofMat, stoneTrimMat);

        // Grand Stepped Stone Entrance Portico & 4 Classical Columns
        for (let s = 0; s < 3; s++) {
          const st = new THREE.Mesh(new THREE.BoxGeometry(10.5 - s * 0.7, 0.32, 3.2 - s * 0.45), stoneTrimMat);
          st.position.set(0, 0.16 + s * 0.32, b.d / 2 + 1.6);
          bGroup.add(st);
        }
        for (const cx of [-4.0, -1.6, 1.6, 4.0]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 4.6, 12), stoneTrimMat);
          col.position.set(cx, 3.2, b.d / 2 + 1.9);
          col.castShadow = true;
          bGroup.add(col);
        }
        const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.7, 2.9), stoneTrimMat);
        porticoRoof.position.set(0, 5.75, b.d / 2 + 1.4);
        bGroup.add(porticoRoof);

        // Iconic Glowing Red LED Banner ("距高考 100 天 · 05:30 早读冲刺")
        const led = new THREE.Mesh(
          new THREE.PlaneGeometry(8.8, 1.15),
          new THREE.MeshBasicMaterial({ map: makeLedBannerTexture() })
        );
        led.position.set(0, 5.78, b.d / 2 + 2.88);
        bGroup.add(led);

        // Ornate Clock Tower with Pyramid Spire + Clock Hands!
        const tower = new THREE.Mesh(new THREE.BoxGeometry(5.0, 5.2, 5.0), stoneTrimMat);
        tower.position.set(0, b.h + 4.4, 0);
        tower.castShadow = true;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(3.9, 3.6, 4), crimsonRoofMat);
        spire.rotation.y = Math.PI / 4;
        spire.position.set(0, b.h + 8.8, 0);
        spire.castShadow = true;
        const clockFace = new THREE.Mesh(new THREE.CircleGeometry(1.55, 28), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
        clockFace.position.set(0, b.h + 4.8, 2.54);
        const clockRing = new THREE.Mesh(new THREE.RingGeometry(1.42, 1.68, 28), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
        clockRing.position.set(0, b.h + 4.8, 2.57);
        const handMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.clockHourHand = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.06), handMat);
        this.clockHourHand.position.set(0, b.h + 4.8, 2.60);
        this.clockMinHand = new THREE.Mesh(new THREE.BoxGeometry(0.10, 1.25, 0.06), handMat);
        this.clockMinHand.position.set(0, b.h + 4.8, 2.62);
        bGroup.add(tower, spire, clockFace, clockRing, this.clockHourHand, this.clockMinHand);
      }

      if (lm.id === 'library') {
        // Modern Architectural Glass Study Pavilion with Vertical Cedar Sun-Louvers & Rooftop Garden Terrace!
        const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(b.w + 2.6, 0.85, b.d + 2.6), stoneTrimMat);
        roofSlab.position.y = b.h + 0.42;
        roofSlab.castShadow = true;
        const roofGlass = new THREE.Mesh(new THREE.BoxGeometry(b.w - 3.5, 2.2, b.d - 3.5), glassCurtainMat);
        roofGlass.position.y = b.h + 1.9;
        const roofCap = new THREE.Mesh(new THREE.BoxGeometry(b.w - 2.6, 0.45, b.d - 2.6), stoneTrimMat);
        roofCap.position.y = b.h + 3.1;
        bGroup.add(roofSlab, roofGlass, roofCap);

        // Warm cedar-wood vertical sun louvers flanking glass facade
        for (let lx = -b.w / 2 + 1.2; lx <= b.w / 2 - 1.2; lx += 1.65) {
          if (Math.abs(lx) < 4.8) continue;
          const louver = new THREE.Mesh(new THREE.BoxGeometry(0.24, b.h - 1.5, 0.65), woodMat);
          louver.position.set(lx, b.h / 2 + 0.4, b.d / 2 + 0.25);
          bGroup.add(louver);
        }
        // Sleek glass entrance atrium
        const atrium = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 2.0), glassCurtainMat);
        atrium.position.set(0, 2.1, b.d / 2 + 1.0);
        const atriumBar = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.35, 2.3), stoneTrimMat);
        atriumBar.position.set(0, 4.1, b.d / 2 + 1.1);
        bGroup.add(atrium, atriumBar);
      }

      if (lm.id === 'canteen') {
        // 1st Canteen: Double-Tier Chinese Sweeping Crimson Eaves Roof + Wooden Veranda Pillars + Lanterns + Patio Parasols!
        this.addPitchedRoof(bGroup, b.w, b.d, b.h, 2.9, crimsonRoofMat, stoneTrimMat);
        const upperTier = new THREE.Mesh(new THREE.BoxGeometry(b.w * 0.62, 1.8, b.d * 0.56), canteenWallMat);
        upperTier.position.y = b.h + 2.4;
        bGroup.add(upperTier);
        this.addPitchedRoof(bGroup, b.w * 0.62, b.d * 0.56, b.h + 3.2, 1.8, crimsonRoofMat, stoneTrimMat);

        // Wooden veranda pillars along front facade
        for (const px of [-8.0, -3.2, 3.2, 8.0]) {
          const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 4.4, 10), woodMat);
          p.position.set(px, 2.4, faceSignZ - 0.8);
          bGroup.add(p);
        }

        // Swaying Glowing Red Silk Chinese Lanterns with Gold Caps!
        const lanMat = new THREE.MeshStandardMaterial({ color: 0xff2a3c, emissive: new THREE.Color(0xff3b2f), emissiveIntensity: 0.9 });
        const goldCapMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.5, roughness: 0.3 });
        for (const lx of [-6.8, -2.2, 2.2, 6.8]) {
          const lg = new THREE.Group();
          lg.position.set(lx, 5.2, faceSignZ - 0.65);
          const orb = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), lanMat);
          orb.scale.set(1.05, 1.22, 1.05);
          const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.16, 10), goldCapMat);
          topCap.position.y = 0.72;
          const tassel = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.14, 0.55, 8), goldCapMat);
          tassel.position.y = -0.95;
          lg.add(orb, topCap, tassel);
          bGroup.add(lg);
          this.canteenLanterns.push({ mesh: lg, baseX: lx, phase: lx });
        }

        // Cute Patio Parasol Umbrellas beside Canteen!
        const paraMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.6 });
        for (const ux of [-12.2, 12.2]) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), whiteFrameMat);
          pole.position.set(ux, 1.6, -2.5);
          const top = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.9, 12), paraMat);
          top.position.set(ux, 3.25, -2.5);
          const tbl = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.14, 12), stoneTrimMat);
          tbl.position.set(ux, 1.1, -2.5);
          bGroup.add(pole, top, tbl);
        }
      }

      if (lm.id === 'cafe') {
        // South Gate: Traditional Chinese Campus Archway Roof + Twin Stone Piers + Glowing Campus Vending Machine!
        this.addPitchedRoof(bGroup, b.w, b.d, b.h, 2.8, crimsonRoofMat, stoneTrimMat);
        // Twin front Paifang archway columns framing South Gate entrance
        for (const gx of [-5.2, 5.2]) {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.8, 1.4), stoneTrimMat);
          pier.position.set(gx, 2.9, faceSignZ - 0.9);
          pier.castShadow = true;
          bGroup.add(pier);
        }
        const archBeam = new THREE.Mesh(new THREE.BoxGeometry(12.6, 1.1, 1.6), crimsonRoofMat);
        archBeam.position.set(0, 6.0, faceSignZ - 0.9);
        bGroup.add(archBeam);
        // Glowing Cyan Campus Vending Machine beside the gate
        const vm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.4, 1.0), new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35 }));
        vm.position.set(8.6, 1.4, faceSignZ - 0.6);
        const vmScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.3), new THREE.MeshBasicMaterial({ color: 0xe0f2fe }));
        vmScreen.position.set(8.6, 1.65, faceSignZ - 1.12);
        vmScreen.rotation.y = Math.PI;
        bGroup.add(vm, vmScreen);
      }

      this.scene.add(bGroup);
    }

    // 3. Multi-Tier Carved Marble Central Lotus Fountain + Animated Sparkling Water Jets + Lotus Pads + 4 Park Benches!
    const fGroup = new THREE.Group();
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(FOUNTAIN.r, FOUNTAIN.r + 0.45, 1.05, 16), stoneTrimMat);
    rim.position.y = 0.52; rim.castShadow = true; rim.receiveShadow = true;
    const innerRim = new THREE.Mesh(new THREE.TorusGeometry(FOUNTAIN.r - 0.15, 0.22, 8, 24), whiteFrameMat);
    innerRim.rotation.x = Math.PI / 2; innerRim.position.y = 1.05;
    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(FOUNTAIN.r - 0.35, FOUNTAIN.r - 0.35, 0.92, 24),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.28, roughness: 0.12, metalness: 0.1 })
    );
    water.position.y = 0.58;
    const bowlStem = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.15, 2.2, 12), stoneTrimMat);
    bowlStem.position.y = 1.6;
    const bowlDish = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 0.85, 0.65, 16), stoneTrimMat);
    bowlDish.position.y = 2.6;
    const topSpout = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.4, 10), whiteFrameMat);
    topSpout.position.y = 3.5;
    fGroup.add(rim, innerRim, water, bowlStem, bowlDish, topSpout);

    // Floating green Lotus Pads + Soft Pink Lotus Blossoms
    const padMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.65 });
    const lotusMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xf472b6, emissiveIntensity: 0.15, roughness: 0.4 });
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + 0.3;
      const rr = 3.1 + (i % 2) * 0.7;
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.08, 12), padMat);
      pad.position.set(Math.cos(ang) * rr, 1.08, Math.sin(ang) * rr);
      fGroup.add(pad);
      if (i % 2 === 0) {
        const flower = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), lotusMat);
        flower.scale.set(1.2, 0.7, 1.2);
        flower.position.set(Math.cos(ang) * rr, 1.24, Math.sin(ang) * rr);
        fGroup.add(flower);
      }
    }

    // 18 Animated Sparkling 3D Water-Jet Arcing Droplets!
    const dropGeo = new THREE.SphereGeometry(0.16, 8, 6);
    const dropMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 18; i++) {
      const dm = new THREE.Mesh(dropGeo, dropMat);
      fGroup.add(dm);
      this.fountainJets.push({ mesh: dm, angle: (i % 6) * (Math.PI / 3), phase: (i / 18) });
    }
    this.fountainWater = water;
    this.scene.add(fGroup);

    // 4 Wooden-Slat Campus Park Benches around Central Plaza (outside bike loop!)
    for (const [bx, bz, rot] of [[-17.2, -17.2, Math.PI / 4], [17.2, -17.2, -Math.PI / 4], [-17.2, 17.2, 3 * Math.PI / 4], [17.2, 17.2, -3 * Math.PI / 4]]) {
      const bench = new THREE.Group();
      bench.position.set(bx, 0, bz);
      bench.rotation.y = rot;
      const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 0.72), woodMat);
      seat.position.y = 0.62;
      const back = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.56, 0.12), woodMat);
      back.position.set(0, 1.0, -0.32);
      back.rotation.x = -0.18;
      for (const lx of [-1.0, 1.0]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.62, 0.65), ironMat);
        leg.position.set(lx, 0.31, 0);
        bench.add(leg);
      }
      bench.add(seat, back);
      this.scene.add(bench);
    }

    // 4. Painterly Multi-Puff Golden Ginkgo & Sakura-Tint Shinkai Trees (Zero Jagged Blocks!)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.88 });
    const ginkgoPalette = [
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.68 }),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.72 }),
      new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.64 }),
    ];
    const sakuraPalette = [
      new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.65 }),
      new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.68 }),
      new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.62 }),
    ];
    const puffGeo = new THREE.IcosahedronGeometry(1, 2); // Soft smooth anime cloud-foliage spheres!
    for (let idx = 0; idx < TREE_SPOTS.length; idx++) {
      const tr = TREE_SPOTS[idx];
      const tg = new THREE.Group();
      tg.position.set(tr.x, 0, tr.z);
      // Tapered trunk + 2 angled upper branches
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.52, 4.2, 10), trunkMat);
      trunk.position.y = 2.1; trunk.castShadow = true;
      const br1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.9, 8), trunkMat);
      br1.position.set(0.55, 3.8, 0.2); br1.rotation.z = -0.52;
      const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 1.8, 8), trunkMat);
      br2.position.set(-0.5, 3.7, -0.2); br2.rotation.z = 0.48;
      tg.add(trunk, br1, br2);

      // Subtle mix: mostly Makoto Shinkai golden ginkgo, plus 4 soft sakura-blossom accent trees near center/south!
      const pal = (idx === 2 || idx === 3 || idx === 10 || idx === 11) ? sakuraPalette : ginkgoPalette;
      const canopy = new THREE.Group();
      canopy.position.y = 4.9;
      const puffs = [
        [0, 0.3, 0, 2.35, 1.95, 2.35, 0],
        [1.45, -0.1, 0.65, 1.75, 1.5, 1.75, 1],
        [-1.35, 0.0, -0.55, 1.68, 1.45, 1.68, 1],
        [0.4, 1.35, -0.45, 1.55, 1.35, 1.55, 2],
        [-0.55, -0.2, 1.25, 1.45, 1.25, 1.45, 0],
      ];
      for (const [px, py, pz, sx, sy, sz, ci] of puffs) {
        const pm = new THREE.Mesh(puffGeo, pal[ci]);
        pm.position.set(px, py, pz);
        pm.scale.set(sx, sy, sz);
        pm.castShadow = true;
        canopy.add(pm);
      }
      tg.add(canopy);
      this.treeCanopies.push({ group: canopy, phase: idx * 1.1 });
      this.scene.add(tg);
    }

    // Trimmed Flowering Boxwood Hedges bordering the main quad!
    const hedgeMat = new THREE.MeshStandardMaterial({ color: 0x2e8b57, roughness: 0.82 });
    const bloomMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.6 });
    for (const [hx, hz, hw, hd] of [
      [-14, -27.5, 8.5, 1.1], [14, -27.5, 8.5, 1.1],
      [-14, 25.5, 8.5, 1.1], [14, 25.5, 8.5, 1.1],
    ]) {
      const hMesh = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.95, hd), hedgeMat);
      hMesh.position.set(hx, 0.48, hz); hMesh.castShadow = true; hMesh.receiveShadow = true;
      this.scene.add(hMesh);
      for (let bx = -hw / 2 + 1; bx < hw / 2; bx += 2.2) {
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), bloomMat);
        fl.position.set(hx + bx, 1.0, hz);
        this.scene.add(fl);
      }
    }

    // 5. Refined Classic Curved-Arm Campus Streetlamps
    for (let i = 0; i < LAMP_POSTS.length; i++) {
      const lp = LAMP_POSTS[i];
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.34, 0.7, 10), ironMat);
      base.position.set(lp.x, 0.35, lp.z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 6.2, 10), ironMat);
      pole.position.set(lp.x, 3.4, lp.z); pole.castShadow = true;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.58, 0.32, 12), ironMat);
      cap.position.set(lp.x, 6.72, lp.z);
      this.scene.add(base, pole, cap);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: new THREE.Color(0xffca58),
        emissiveIntensity: 0.2,
      });
      this.lampBulbMats.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10), bulbMat);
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

    // Smooth Rounded Stylized Anime Student Avatar (ZERO Minecraft Boxes!)
    this.torsoMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.58 }); // Act I Blue-White School Uniform
    this.sleeveMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.58 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x1a1c2c, roughness: 0.45 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
    const shoeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const scarfMat = new THREE.MeshStandardMaterial({ color: 0xff3b5c, roughness: 0.55 });
    const faceMat = new THREE.MeshStandardMaterial({ map: makeAnimeFaceTexture(), roughness: 0.65 });

    this.charGroup = new THREE.Group();

    // Smooth capsule legs + rounded sneakers
    const legGeo = new THREE.CapsuleGeometry(0.18, 0.58, 6, 10);
    const shoeGeo = new THREE.SphereGeometry(0.22, 10, 8);
    this.leftLeg = new THREE.Group();
    this.leftLeg.position.set(-0.22, 0.82, 0);
    const lLegM = new THREE.Mesh(legGeo, pantsMat); lLegM.position.y = -0.34; lLegM.castShadow = true;
    const lShoe = new THREE.Mesh(shoeGeo, shoeMat); lShoe.scale.set(1, 0.65, 1.45); lShoe.position.set(0, -0.72, 0.08);
    this.leftLeg.add(lLegM, lShoe);

    this.rightLeg = new THREE.Group();
    this.rightLeg.position.set(0.22, 0.82, 0);
    const rLegM = new THREE.Mesh(legGeo, pantsMat); rLegM.position.y = -0.34; rLegM.castShadow = true;
    const rShoe = new THREE.Mesh(shoeGeo, shoeMat); rShoe.scale.set(1, 0.65, 1.45); rShoe.position.set(0, -0.72, 0.08);
    this.rightLeg.add(rLegM, rShoe);

    // Tapered stylized jacket/hoodie torso + crisp white collar trim + fluttering school necktie/scarf!
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.46, 0.96, 14), this.torsoMat);
    torso.position.y = 1.36; torso.castShadow = true;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 16), this.sleeveMat);
    collar.rotation.x = Math.PI / 2; collar.position.y = 1.84;
    const scarf = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.52, 8), scarfMat);
    scarf.position.set(0, 1.56, 0.38); scarf.rotation.x = 0.25;

    // Smooth capsule sleeves/arms
    const armGeo = new THREE.CapsuleGeometry(0.135, 0.56, 6, 10);
    this.leftArm = new THREE.Group();
    this.leftArm.position.set(-0.48, 1.72, 0);
    const lArmM = new THREE.Mesh(armGeo, this.sleeveMat); lArmM.position.y = -0.28; lArmM.castShadow = true;
    this.leftArm.add(lArmM);

    this.rightArm = new THREE.Group();
    this.rightArm.position.set(0.48, 1.72, 0);
    const rArmM = new THREE.Mesh(armGeo, this.sleeveMat); rArmM.position.y = -0.28; rArmM.castShadow = true;
    this.rightArm.add(rArmM);

    // Rounded ergonomic canvas school backpack
    const pack = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.32, 0.36, 6, 12),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.62 })
    );
    pack.scale.set(1.05, 1.0, 0.62);
    pack.position.set(0, 1.44, -0.38); pack.castShadow = true;

    // Expressive Stylized Anime Head + Layered Sculpted Hair + Front Bangs + Ahoge!
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 16), faceMat);
    head.position.y = 2.34; head.rotation.y = -Math.PI / 2; head.castShadow = true;

    const hairDome = new THREE.Mesh(new THREE.SphereGeometry(0.50, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
    hairDome.position.set(0, 2.38, -0.05);
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), hairMat);
    backHair.scale.set(1.05, 0.9, 0.65);
    backHair.position.set(0, 2.18, -0.28);
    // Cute curved anime bangs & ahoge strand
    const bang1 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 8), hairMat);
    bang1.position.set(-0.18, 2.54, 0.39); bang1.rotation.set(0.35, 0, 0.25);
    const bang2 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 8), hairMat);
    bang2.position.set(0.16, 2.55, 0.40); bang2.rotation.set(0.35, 0, -0.22);
    const ahoge = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 6), hairMat);
    ahoge.position.set(0.05, 2.94, 0.04); ahoge.rotation.z = -0.35;

    this.charGroup.add(this.leftLeg, this.rightLeg, torso, collar, scarf, this.leftArm, this.rightArm, pack, head, hairDome, backHair, bang1, bang2, ahoge);
    this.playerTiltGroup.add(this.charGroup);

    // Sleek Tubular 3D Yellow Shared Bike (真实斜管车架共享单车!)
    this.bikeGroup = new THREE.Group();
    const tireGeo = new THREE.TorusGeometry(0.46, 0.085, 10, 22);
    const rimGeo = new THREE.TorusGeometry(0.39, 0.032, 8, 18);
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.78 });
    const rimMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.7, roughness: 0.25 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.35, roughness: 0.28 });

    const makeWheel = (zPos) => {
      const wg = new THREE.Group();
      wg.position.set(0, 0.48, zPos);
      const t = new THREE.Mesh(tireGeo, tireMat); t.rotation.y = Math.PI / 2; t.castShadow = true;
      const r = new THREE.Mesh(rimGeo, rimMat); r.rotation.y = Math.PI / 2;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 8), rimMat); hub.rotation.z = Math.PI / 2;
      wg.add(t, r, hub);
      return wg;
    };
    this.frontWheel = makeWheel(0.95);
    this.backWheel = makeWheel(-0.92);

    // Real angled tubular bicycle frame
    const makeTube = (p1, p2, rad = 0.055) => {
      const v1 = new THREE.Vector3(...p1);
      const v2 = new THREE.Vector3(...p2);
      const dir = v2.clone().sub(v1);
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, dir.length(), 8), frameMat);
      mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
      mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
      return mesh;
    };
    const downTube = makeTube([0, 0.56, -0.05], [0, 1.32, 0.68]);
    const topTube = makeTube([0, 1.12, -0.35], [0, 1.32, 0.68]);
    const seatTube = makeTube([0, 0.56, -0.05], [0, 1.28, -0.36]);
    const rearStay = makeTube([0, 0.48, -0.92], [0, 1.12, -0.35], 0.042);
    const frontFork = makeTube([0, 0.48, 0.95], [0, 1.56, 0.66], 0.048);

    const saddle = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 6, 8), tireMat);
    saddle.rotation.x = Math.PI / 2; saddle.position.set(0, 1.34, -0.38);
    const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.12, 8), tireMat);
    handlebar.rotation.z = Math.PI / 2; handlebar.position.set(0, 1.62, 0.66);

    // Sleek yellow front basket + stacked textbook inside!
    const basket = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.38, 0.44), new THREE.MeshStandardMaterial({ color: 0xeab308, wireframe: true }));
    basket.position.set(0, 1.40, 0.98);
    const book = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.30), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.6 }));
    book.position.set(0, 1.28, 0.98);

    // Warm glowing headlight + red taillight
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
    this.shieldMesh.position.y = 1.5;
    this.shieldMesh.visible = false;
    this.playerRoot.add(this.shieldMesh);

    this.shieldInner = new THREE.Mesh(
      new THREE.SphereGeometry(2.25, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff, transparent: true, opacity: 0.16, depthWrite: false })
    );
    this.shieldInner.position.y = 1.5;
    this.shieldInner.visible = false;
    this.playerRoot.add(this.shieldInner);

    // Pool of 7 glowing Dash Afterimages
    const ghostGeo = new THREE.CapsuleGeometry(0.5, 1.1, 4, 8);
    for (let i = 0; i < 7; i++) {
      const gm = new THREE.Mesh(
        ghostGeo,
        new THREE.MeshBasicMaterial({ color: 0xffb800, transparent: true, opacity: 0, depthWrite: false })
      );
      gm.visible = false;
      this.scene.add(gm);
      this.afterimagePool.push(gm);
    }

    this.scene.add(this.playerRoot);
  }

  // Glowing 3D Golden Objective Waypoint Arrow orbiting player feet -> target landmark!
  buildWaypointGuide() {
    this.waypointGroup = new THREE.Group();
    this.waypointMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.92 });
    const arrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 1.45, 4), this.waypointMat);
    arrowCone.rotation.x = Math.PI / 2;
    arrowCone.position.set(0, 0.38, 3.6);
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 1.25), this.waypointMat);
    shaft.position.set(0, 0.38, 2.55);
    const halo = new THREE.Mesh(
      new THREE.RingGeometry(1.55, 1.75, 28),
      new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.42, side: THREE.DoubleSide })
    );
    halo.rotation.x = -Math.PI / 2;
    halo.position.y = 0.08;
    this.waypointHalo = halo;
    this.waypointGroup.add(arrowCone, shaft, halo);
    this.waypointGroup.visible = false;
    this.scene.add(this.waypointGroup);
  }

  buildDynamicBeaconsAndCones() {
    const exam = getLandmarkById('exam');
    this.beaconMat = new THREE.MeshBasicMaterial({
      color: 0xff3b5c,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.beaconMesh = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 5.2, 42, 20, 1, true), this.beaconMat);
    this.beaconMesh.position.set(exam.pad.x, 21, exam.pad.z);
    this.scene.add(this.beaconMesh);

    const dorm = getLandmarkById('dorm');
    this.auntyPivot = new THREE.Group();
    this.auntyPivot.position.set(dorm.pad.x, 0.25, dorm.pad.z);
    this.auntyConeMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.36,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const cone = new THREE.Mesh(new THREE.ConeGeometry(4.4, 15.5, 20, 1, true), this.auntyConeMat);
    cone.rotation.z = Math.PI / 2;
    cone.position.set(7.75, 0.8, 0);
    this.auntyPivot.add(cone);
    this.auntyPivot.visible = false;
    this.scene.add(this.auntyPivot);

    this.starePivot = new THREE.Group();
    this.starePivot.position.set(exam.pad.x, 4.5, exam.pad.z + 2);
    const stareMat = new THREE.MeshBasicMaterial({
      color: 0xff2a4b,
      transparent: true,
      opacity: 0.28,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const stareCone = new THREE.Mesh(new THREE.ConeGeometry(7.2, 26, 20, 1, true), stareMat);
    stareCone.rotation.x = -Math.PI / 2;
    stareCone.position.set(0, -1.8, 13);
    this.starePivot.add(stareCone);
    this.starePivot.visible = false;
    this.scene.add(this.starePivot);

    // Mom's Hot Soup Pink Beacon Pillar at South Gate Iron Fence!
    const gate = getLandmarkById('cafe');
    this.soupBeacon = new THREE.Mesh(
      new THREE.CylinderGeometry(2.6, 3.8, 28, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff4d8d, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
    );
    this.soupBeacon.position.set(gate.pad.x, 14, gate.pad.z);
    this.soupBeacon.visible = false;
    this.scene.add(this.soupBeacon);
  }

  // Iconic Chinese High-School Graduation Finale: Swirling White Gaokao Draft-Paper Confetti!
  buildGraduationPaperConfetti() {
    this.paperConfetti = [];
    const geo = new THREE.PlaneGeometry(0.68, 0.92);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfffbeb, side: THREE.DoubleSide, transparent: true, opacity: 0.92 });
    for (let i = 0; i < 65; i++) {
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
    // Glowing 3D Golden Key-Point Crystal Orb (黄金考点) to actively dash-collect!
    const g = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.88, 0),
      new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xf59e0b, emissiveIntensity: 0.85, roughness: 0.18, metalness: 0.3 })
    );
    core.position.y = 1.65;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.45, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xfef08a })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    g.add(core, ring);
    this.scene.add(g);
    return g;
  }

  buildDriftingGinkgoLeaves() {
    this.ginkgoLeaves = [];
    const geo = new THREE.CircleGeometry(0.38, 6);
    const ginkgoMat = new THREE.MeshBasicMaterial({ color: 0xfcd34d, side: THREE.DoubleSide, transparent: true, opacity: 0.88 });
    const sakuraMat = new THREE.MeshBasicMaterial({ color: 0xfbcfe8, side: THREE.DoubleSide, transparent: true, opacity: 0.86 });
    for (let i = 0; i < 36; i++) {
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
      new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff1133, emissiveIntensity: 0.78, roughness: 0.22 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.08, 8, 22),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    g.add(orb, ring);
    this.scene.add(g);
    return g;
  }

  createBaitMesh() {
    const g = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.58, 1.85, 16),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.25 })
    );
    cup.position.y = 1.2;
    const lid = new THREE.Mesh(
      new THREE.SphereGeometry(0.88, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5),
      new THREE.MeshStandardMaterial({ color: 0xff4d8d, emissive: 0xff4d8d, emissiveIntensity: 0.4, roughness: 0.25 })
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
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.45, 0.85, 6, 12),
      new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.6 })
    );
    body.position.y = 1.05; body.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.65 }));
    head.position.y = 2.12;
    if (isHeadTeacher) {
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
      const eL = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), eyeMat);
      eL.position.set(-0.16, 2.14, 0.41);
      const eR = eL.clone(); eR.position.x = 0.16;
      const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.08), new THREE.MeshBasicMaterial({ color: 0x0f172a }));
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
    const activeChapter = isCine ? cineFrame.actor.chapter : game.chapter;
    const activeBlackout = isCine ? cineFrame.effects.dormBlackout : game.dormBlackout;

    // 1. Smoothly Interpolate Makoto Shinkai Gradient Skydome, Sun Orb, Clouds & Streetlamp Lighting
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
    this.sunLight.color.lerp(targetTheme.sunColor, skyLerp);
    this.sunLight.intensity += (targetTheme.sunInt - this.sunLight.intensity) * skyLerp;
    this.sunLight.position.lerp(targetTheme.sunPos, skyLerp);
    this.sunOrb.position.copy(this.sunLight.position).normalize().multiplyScalar(158);
    this.sunOrb.material.color.copy(todKey === 'night' || todKey === 'blackout' ? new THREE.Color('#dbeafe') : targetTheme.sunColor);

    for (const cl of this.clouds) {
      cl.group.position.x += cl.speed * dt;
      if (cl.group.position.x > 115) cl.group.position.x = -115;
    }
    this.hemiLight.color.lerp(targetTheme.hemiSky, skyLerp);
    this.hemiLight.groundColor.lerp(targetTheme.hemiGnd, skyLerp);
    this.hemiLight.intensity += (targetTheme.hemiInt - this.hemiLight.intensity) * skyLerp;

    for (const l of this.lampLights) l.intensity += (targetTheme.lampInt - l.intensity) * skyLerp;
    for (const bm of this.lampBulbMats) bm.emissiveIntensity += ((targetTheme.lampInt > 0.2 ? 1.55 : 0.18) - bm.emissiveIntensity) * skyLerp;
    for (const dm of this.dormWindowMats) {
      dm.emissiveIntensity = activeBlackout ? 0.0 : targetTheme.windowEmissive;
      dm.color.setHex(activeBlackout ? 0x111827 : 0xffe49e);
    }
    for (const om of this.otherWindowMats) om.emissiveIntensity = Math.max(0.25, targetTheme.windowEmissive);

    // Animate Teaching Hall Clock Tower hands!
    if (this.clockHourHand && this.clockMinHand) {
      const hr = game.clockHour || 5.5;
      this.clockHourHand.rotation.z = -(hr / 12) * Math.PI * 2;
      this.clockMinHand.rotation.z = -((hr % 1) * Math.PI * 2);
    }

    // 2. Act I Blue-White High School Uniform -> Act II University Varsity Hoodie Swap
    if (activeChapter === 1) {
      this.torsoMat.color.setHex(0x2563eb);
      this.sleeveMat.color.setHex(0xf8fafc);
    } else {
      this.torsoMat.color.setHex(0x06b6d4);
      this.sleeveMat.color.setHex(0x1e293b);
    }

    // 3. Animate Smooth Anime Avatar + Tubular Shared Bike + 3D Geodesic Shield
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

    // 3D Geodesic Shield
    const shActive = !isCine && pl.shieldTime > 0;
    this.shieldMesh.visible = shActive;
    this.shieldInner.visible = shActive;
    if (shActive) {
      const isPerfect = (pl.shieldMaxTime - pl.shieldTime) <= 0.65;
      const hex = isPerfect ? 0x10f5b2 : 0x38e8ff;
      this.shieldMesh.material.color.setHex(hex);
      this.shieldInner.material.color.setHex(hex);
      this.shieldMesh.rotation.y += dt * 2.8;
      this.shieldMesh.rotation.x += dt * 1.4;
      this.shieldMesh.scale.setScalar(1 + Math.sin(t * 20) * 0.05);
    }

    // 3D Golden Objective Waypoint Guide Arrow!
    if (!isCine && objective && objective.x !== null && objective.z !== null) {
      const dx = objective.x - pl.x;
      const dz = objective.z - pl.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 6.5) {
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

    // Dash Afterimages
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

    // 4. Dynamic Beacons, 23:30 Aunty Flashlight & Head Teacher Death Stare Cone
    const showBeacon = isCine ? cineFrame.effects.beacon : (game.eightAmActive || game.assignmentProgress >= 100);
    this.beaconMesh.visible = showBeacon;
    if (showBeacon) {
      this.beaconMat.color.setHex(isCine ? cineFrame.effects.beaconColor : (game.assignmentProgress >= 100 ? 0x10f5b2 : 0xff3b5c));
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

    // 5. Swaying Trees, Lanterns, Track Flags, Animated Fountain Water Jets & Ginkgo/Sakura Petals!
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

    // 6. Sync 3D Golden Key-Points, Homework Bombs, Fake PE Traps, Patrols, Shockwaves!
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

    // 8. Silky 120fps Camera (Cinematic In-Engine Cutscene | 45° Diorama | [V] Chase Cam)
    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    if (isCine) {
      desiredPos.set(cineFrame.camPos.x, cineFrame.camPos.y, cineFrame.camPos.z);
      desiredLook.set(cineFrame.camLook.x, cineFrame.camLook.y, cineFrame.camLook.z);
      this.camPos.copy(desiredPos);
      this.camLook.copy(desiredLook);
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

    const targetFov = isCine ? (cineFrame.fov || 46) : (pl.dashTime > 0 ? 58 : (this.cameraMode === 'chase' ? 54 : 45));
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * (isCine ? 1 : (1 - Math.exp(-10 * dt)));
      this.camera.updateProjectionMatrix();
    }

    const shakeX = (!isCine && game.screenShake > 0.2) ? Math.sin(t * 95) * game.screenShake * 0.08 : 0;
    const shakeY = (!isCine && game.screenShake > 0.2) ? Math.cos(t * 82) * game.screenShake * 0.08 : 0;
    this.camera.position.set(this.camPos.x + shakeX, this.camPos.y + shakeY, this.camPos.z);
    this.camera.lookAt(this.camLook);

    this.renderer.render(this.scene, this.camera);
  }
}
