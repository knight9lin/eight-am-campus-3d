// 8AM Campus 3D — Makoto Shinkai Bright Anime 120fps Three.js 3D Campus World
// Zero external 3D models or texture files — 100% procedural stylized 3D geometry & crisp bilingual CanvasTextures!
// Default Camera: 45° Crisp Diorama 3D Isometric-Perspective | [V] Toggle: Cinematic Behind-Bike Chase Cam!

import * as THREE from '../vendor/three.module.min.js';
import { LANDMARKS, TREE_SPOTS, LAMP_POSTS, FOUNTAIN, WORLD_HALF, getLandmarkById } from './worldData.js';

function makeSignTexture(enText, cnText, accentHex) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 148;
  const ctx = c.getContext('2d');
  ctx.fillStyle = 'rgba(11, 16, 30, 0.94)';
  ctx.beginPath();
  ctx.roundRect(4, 4, 504, 140, 18);
  ctx.fill();
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 8;
  ctx.stroke();

  ctx.fillStyle = accentHex;
  ctx.font = '900 44px "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(enText.toUpperCase(), 256, 62);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 40px "Microsoft YaHei", "Segoe UI", sans-serif';
  ctx.fillText(cnText, 256, 118);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function makeSkyDomeTexture(topHex, midHex, botHex, addStars = false) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, topHex);
  g.addColorStop(0.52, midHex);
  g.addColorStop(0.82, botHex);
  g.addColorStop(1.0, botHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  if (addStars) {
    for (let i = 0; i < 120; i++) {
      const sx = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1 * 512;
      const sy = ((Math.sin(i * 78.233) * 43758.5453 % 1 + 1) % 1) * 130;
      const r = (i % 3 === 0) ? 1.5 : 0.9;
      ctx.fillStyle = `rgba(255, 252, 235, ${0.45 + (i % 5) * 0.12})`;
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
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d');
  const toPx = (worldCoord) => ((worldCoord + WORLD_HALF) / (WORLD_HALF * 2)) * size;
  const scale = size / (WORLD_HALF * 2);

  // 1. Vibrant Shinkai Sunlit Campus Grass Lawn with Mowing Stripes
  ctx.fillStyle = '#4ea662';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#58b36d';
  for (let i = 0; i < size; i += 44) {
    ctx.fillRect(i, 0, 22, size);
  }

  // 2. Crisp Cream-Stone Paved Campus Boulevards
  const drawRoad = (wx, wz, ww, wd, col = '#dfd8c8') => {
    ctx.fillStyle = '#b7ae9c';
    ctx.fillRect(toPx(wx - ww / 2) - 4, toPx(wz - wd / 2) - 4, ww * scale + 8, wd * scale + 8);
    ctx.fillStyle = col;
    ctx.fillRect(toPx(wx - ww / 2), toPx(wz - wd / 2), ww * scale, wd * scale);
  };
  drawRoad(0, 0, 10, 86);   // North-South main campus axis
  drawRoad(0, 0, 86, 10);   // East-West campus avenue
  drawRoad(0, -21, 78, 9);  // Upper Dorm <-> Teaching Hall <-> Library boulevard
  drawRoad(0, 20, 78, 9);   // Lower Canteen <-> Gate boulevard
  drawRoad(-32, 0, 9, 54);  // West dorm-canteen connector
  drawRoad(32, 0, 9, 54);   // East library-gate connector

  // 3. Central Stone Courtyard + Yellow Shared-Bike Express Loop!
  const cx = toPx(0);
  const cz = toPx(0);
  ctx.beginPath();
  ctx.arc(cx, cz, 18.2 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#cfc7b5';
  ctx.fill();

  // Yellow Shared-Bike Express Ring (共享单车环道)
  ctx.beginPath();
  ctx.arc(cx, cz, 13.0 * scale, 0, Math.PI * 2);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6.2 * scale;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cz, 13.0 * scale, 0, Math.PI * 2);
  ctx.setLineDash([16, 14]);
  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.setLineDash([]);

  // 4. Iconic Chinese School Red Athletic Running Track (校园塑胶跑道 — South Plaza!)
  const tx = toPx(0);
  const tz = toPx(35);
  const rw = 32 * scale;
  const rh = 14.5 * scale;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(tx - rw / 2, tz - rh / 2, rw, rh, rh / 2);
  ctx.fillStyle = '#c84b4b';
  ctx.fill();
  ctx.strokeStyle = '#fff7ed';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.beginPath();
  ctx.roundRect(tx - rw / 2 + 12, tz - rh / 2 + 12, rw - 24, rh - 24, (rh - 24) / 2);
  ctx.setLineDash([14, 10]);
  ctx.strokeStyle = 'rgba(255,255,255,0.65)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.setLineDash([]);

  // Inner mini turf field inside red track
  ctx.beginPath();
  ctx.roundRect(tx - rw / 2 + 28, tz - rh / 2 + 28, rw - 56, rh - 56, 20);
  ctx.fillStyle = '#48a15b';
  ctx.fill();
  ctx.restore();

  // Crosswalk stripes in front of Teaching Hall
  ctx.fillStyle = '#ffffff';
  for (let i = -3; i <= 3; i++) {
    ctx.fillRect(toPx(i * 1.4) - 4, toPx(-19.5), 8, 26);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

const SKY_THEMES = {
  morning_rush: {
    sky: new THREE.Color('#6698e8'), // Shinkai crisp 05:30 pre-dawn cobalt-rose!
    fog: new THREE.Color('#9ec0f5'),
    sunColor: new THREE.Color('#ffbe88'),
    sunInt: 1.55,
    sunPos: new THREE.Vector3(46, 26, -34),
    hemiSky: new THREE.Color('#b6d6ff'),
    hemiGnd: new THREE.Color('#5a5a72'),
    hemiInt: 1.05,
    lampInt: 0.35,
    windowEmissive: 0.55,
  },
  day: {
    sky: new THREE.Color('#4db6ff'), // Vibrant Makoto Shinkai azure sky!
    fog: new THREE.Color('#9cd9ff'),
    sunColor: new THREE.Color('#fff6e0'),
    sunInt: 1.95,
    sunPos: new THREE.Vector3(38, 62, 26),
    hemiSky: new THREE.Color('#d6f0ff'),
    hemiGnd: new THREE.Color('#4f7c58'),
    hemiInt: 1.15,
    lampInt: 0.0,
    windowEmissive: 0.12,
  },
  sunset: {
    sky: new THREE.Color('#ff7c5c'), // Iconic Shinkai coral-orange golden hour!
    fog: new THREE.Color('#ffae88'),
    sunColor: new THREE.Color('#ff964f'),
    sunInt: 1.8,
    sunPos: new THREE.Vector3(-52, 20, 22),
    hemiSky: new THREE.Color('#ffc499'),
    hemiGnd: new THREE.Color('#5c4654'),
    hemiInt: 0.95,
    lampInt: 0.9,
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
    hemiInt: 0.72,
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
    hemiInt: 0.58,
    lampInt: 2.6,
    windowEmissive: 0.95,
  },
};

export class CampusScene3D {
  constructor(canvas) {
    this.canvas = canvas;
    this.cameraMode = 'diorama'; // Default 2.B: Crisp 45° Stylized Diorama 3D | [V] Toggle -> 'chase' (GTA-style behind-bike!)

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
    this.renderer.toneMappingExposure = 1.1;

    this.scene = new THREE.Scene();
    this.scene.background = SKY_THEMES.morning_rush.sky.clone();
    this.scene.fog = new THREE.FogExp2(SKY_THEMES.morning_rush.fog.getHex(), 0.0024);

    // Makoto Shinkai Procedural Gradient Skydome + Glowing Sun/Moon Orb + Fluffy Anime Clouds!
    this.skyTextures = {
      morning_rush: makeSkyDomeTexture('#284b9e', '#6ea4f2', '#ffd3b0', false),
      day: makeSkyDomeTexture('#1b7ef2', '#5cc4ff', '#d8f3ff', false),
      sunset: makeSkyDomeTexture('#2a1d5e', '#ea5858', '#ffcf70', false),
      night: makeSkyDomeTexture('#080f29', '#142454', '#263a72', true),
      blackout: makeSkyDomeTexture('#040714', '#0b1433', '#16224a', true),
    };
    this.currentSkyKey = 'morning_rush';
    this.skyDomeMat = new THREE.MeshBasicMaterial({ map: this.skyTextures.morning_rush, side: THREE.BackSide, fog: false });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(215, 28, 18), this.skyDomeMat);
    this.scene.add(this.skyDome);

    this.sunOrb = new THREE.Mesh(
      new THREE.SphereGeometry(8.5, 18, 14),
      new THREE.MeshBasicMaterial({ color: 0xffe4a0, fog: false })
    );
    this.scene.add(this.sunOrb);

    this.clouds = [];
    const cloudMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85, fog: false });
    for (let i = 0; i < 9; i++) {
      const cg = new THREE.Group();
      const c1 = new THREE.Mesh(new THREE.SphereGeometry(4.5, 10, 8), cloudMat);
      c1.scale.set(1.7, 0.72, 1.0);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(3.5, 10, 8), cloudMat);
      c2.position.set(4.2, -0.4, 0.8);
      c2.scale.set(1.4, 0.65, 0.9);
      const c3 = new THREE.Mesh(new THREE.SphereGeometry(3.2, 10, 8), cloudMat);
      c3.position.set(-4.0, -0.5, -0.5);
      c3.scale.set(1.35, 0.62, 0.9);
      cg.add(c1, c2, c3);
      cg.position.set(-85 + i * 22, 42 + (i % 3) * 7, -85 + (i % 4) * 38);
      this.scene.add(cg);
      this.clouds.push({ group: cg, speed: 0.8 + (i % 3) * 0.35 });
    }

    this.camera = new THREE.PerspectiveCamera(46, window.innerWidth / window.innerHeight, 0.5, 320);
    this.camPos = new THREE.Vector3(-24, 34, 24);
    this.camLook = new THREE.Vector3(-12, 1, -14);

    // Dynamic Shinkai Sun + Sky Hemisphere Lights
    this.hemiLight = new THREE.HemisphereLight(0xb6d6ff, 0x5a5a72, 1.05);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffbe88, 1.6);
    this.sunLight.position.set(46, 26, -34);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.left = -64;
    this.sunLight.shadow.camera.right = 64;
    this.sunLight.shadow.camera.top = 64;
    this.sunLight.shadow.camera.bottom = -64;
    this.sunLight.shadow.camera.near = 5;
    this.sunLight.shadow.camera.far = 165;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);

    // Dynamic scene object pools
    this.dormWindowMats = [];
    this.otherWindowMats = [];
    this.lampLights = [];
    this.lampBulbMats = [];
    this.padRings = {};
    this.treeCanopies = [];
    this.canteenLanterns = [];
    this.particles3D = [];

    this.pingMeshes = new Map();
    this.baitMeshes = new Map();
    this.npcMeshes = new Map();
    this.noiseMeshes = new Map();
    this.shockMeshes = new Map();
    this.afterimagePool = [];

    this.buildStaticCampus();
    this.buildPlayerAvatar();
    this.buildDynamicBeaconsAndCones();
    this.buildDriftingGinkgoLeaves();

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

  buildStaticCampus() {
    // 1. Sunlit Ground Plane
    const gndGeo = new THREE.PlaneGeometry(WORLD_HALF * 2, WORLD_HALF * 2);
    const gndMat = new THREE.MeshStandardMaterial({
      map: makeCampusGroundTexture(),
      roughness: 0.88,
      metalness: 0.04,
    });
    const ground = new THREE.Mesh(gndGeo, gndMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Outer lush perimeter grass border + low brick campus perimeter wall
    const outerGnd = new THREE.Mesh(
      new THREE.PlaneGeometry(340, 340),
      new THREE.MeshStandardMaterial({ color: 0x3b8a4e, roughness: 0.95 })
    );
    outerGnd.rotation.x = -Math.PI / 2;
    outerGnd.position.y = -0.06;
    this.scene.add(outerGnd);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xc26d53, roughness: 0.8 });
    const wallTopMat = new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.7 });
    const segs = [
      [0, -WORLD_HALF, WORLD_HALF * 2, 0.8],
      [0, WORLD_HALF, WORLD_HALF * 2, 0.8],
      [-WORLD_HALF, 0, 0.8, WORLD_HALF * 2],
      [WORLD_HALF, 0, 0.8, WORLD_HALF * 2],
    ];
    for (const [wx, wz, ww, wd] of segs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww, 2.2, wd), wallMat);
      m.position.set(wx, 1.1, wz);
      m.receiveShadow = true;
      this.scene.add(m);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(ww + 0.2, 0.35, wd + 0.2), wallTopMat);
      cap.position.set(wx, 2.3, wz);
      this.scene.add(cap);
    }

    // 2. Five Architectural 3D Campus Buildings + 6 Glowing Interactive Plazas!
    for (const lm of LANDMARKS) {
      // Glowing interactive ground plaza ring
      const padGeo = new THREE.RingGeometry(Math.min(lm.pad.rx, lm.pad.rz) * 0.78, Math.min(lm.pad.rx, lm.pad.rz) * 0.96, 36);
      const padMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(lm.accent),
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
      });
      const padMesh = new THREE.Mesh(padGeo, padMat);
      padMesh.rotation.x = -Math.PI / 2;
      padMesh.position.set(lm.pad.x, 0.06, lm.pad.z);
      this.scene.add(padMesh);
      this.padRings[lm.id] = padMesh;

      // Crisp Bilingual Architectural Signboards (Zero Z-clipping from ANY 360° camera angle!)
      const signTex = makeSignTexture(lm.name, lm.cnTag, lm.accent);
      if (!lm.body) {
        // Open Red Running Track has no walls -> camera-facing floating Sprite plaque
        const spriteMat = new THREE.SpriteMaterial({ map: signTex, transparent: true, depthTest: true });
        const labelSprite = new THREE.Sprite(spriteMat);
        labelSprite.position.set(lm.pad.x, 3.4, lm.pad.z);
        labelSprite.scale.set(10.6, 3.05, 1);
        this.scene.add(labelSprite);
        continue;
      }

      const b = lm.body;
      const bGroup = new THREE.Group();
      bGroup.position.set(b.x, 0, b.z);

      // Stylized bright anime cream/tinted main architecture
      const facadeColor = lm.id === 'dorm' ? 0xf2ece1
        : lm.id === 'exam' ? 0xf5f2eb
        : lm.id === 'library' ? 0xdbeafe
        : lm.id === 'canteen' ? 0xfff1db
        : 0xfde8ef;

      const bodyMesh = new THREE.Mesh(
        new THREE.BoxGeometry(b.w, b.h, b.d),
        new THREE.MeshStandardMaterial({ color: facadeColor, roughness: 0.72 })
      );
      bodyMesh.position.y = b.h / 2;
      bodyMesh.castShadow = true;
      bodyMesh.receiveShadow = true;
      bGroup.add(bodyMesh);

      // Accent architectural base plinth & pitched roof overhang
      const plinth = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 0.6, 1.4, b.d + 0.6),
        new THREE.MeshStandardMaterial({ color: lm.wallColor, roughness: 0.75 })
      );
      plinth.position.y = 0.7;
      bGroup.add(plinth);

      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(b.w + 1.6, 1.3, b.d + 1.6),
        new THREE.MeshStandardMaterial({ color: lm.roofColor, roughness: 0.62 })
      );
      roof.position.y = b.h + 0.65;
      roof.castShadow = true;
      bGroup.add(roof);

      // Flush-mounted architectural facade signboard (never twists into building walls!)
      const faceSignZ = b.z < 0 ? b.d / 2 + 0.16 : -b.d / 2 - 0.16;
      const signMat = new THREE.MeshBasicMaterial({ map: signTex });
      const signY = Math.min(6.4, b.h * 0.56);
      const frontSign = new THREE.Mesh(new THREE.PlaneGeometry(11.0, 3.15), signMat);
      frontSign.position.set(0, signY, faceSignZ + (b.z < 0 ? 0.34 : -0.34));
      frontSign.rotation.y = b.z < 0 ? 0 : Math.PI;
      bGroup.add(frontSign);
      // South-side buildings (Canteen / South Gate) also mount a south-facing fascia plaque so 45° diorama reads them cleanly
      if (b.z > 0) {
        const southSign = new THREE.Mesh(new THREE.PlaneGeometry(10.6, 3.0), signMat);
        southSign.position.set(0, signY, b.d / 2 + 0.42);
        southSign.rotation.y = 0;
        bGroup.add(southSign);
      }

      // Emissive Windows Grid (Dorm windows visibly SNAP BLACK at 23:30!)
      const winColor = lm.id === 'library' ? 0x38e8ff : lm.id === 'canteen' ? 0xffcb66 : 0xffe49e;
      const winMat = new THREE.MeshStandardMaterial({
        color: winColor,
        emissive: new THREE.Color(winColor),
        emissiveIntensity: lm.id === 'library' ? 0.9 : 0.45,
        roughness: 0.25,
      });
      if (lm.id === 'dorm') this.dormWindowMats.push(winMat);
      else this.otherWindowMats.push(winMat);

      const cols = lm.id === 'exam' ? 6 : 4;
      const rows = lm.id === 'canteen' || lm.id === 'cafe' ? 2 : 3;
      const winGeo = new THREE.BoxGeometry(2.1, 1.5, 0.2);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const wx = (c - (cols - 1) / 2) * (b.w / (cols + 0.7));
          const wy = 2.6 + r * 3.1;
          const wm = new THREE.Mesh(winGeo, winMat);
          wm.position.set(wx, wy, faceSignZ * 0.99);
          bGroup.add(wm);
        }
      }

      // Dorm 402 colorful balcony laundry shirts!
      if (lm.id === 'dorm') {
        const shirtCols = [0x38bdf8, 0xfb7185, 0xfacc15, 0xffffff];
        for (let i = 0; i < 4; i++) {
          const shirt = new THREE.Mesh(
            new THREE.BoxGeometry(0.9, 1.1, 0.15),
            new THREE.MeshStandardMaterial({ color: shirtCols[i], roughness: 0.8 })
          );
          shirt.position.set(-6 + i * 4, 5.2, b.d / 2 + 0.45);
          bGroup.add(shirt);
        }
      }

      // Teaching Hall clock spire + grand steps
      if (lm.id === 'exam') {
        const tower = new THREE.Mesh(
          new THREE.BoxGeometry(4.4, 4.2, 4.4),
          new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 })
        );
        tower.position.set(0, b.h + 3.2, 0);
        tower.castShadow = true;
        bGroup.add(tower);
        const clockFace = new THREE.Mesh(
          new THREE.CircleGeometry(1.4, 24),
          new THREE.MeshBasicMaterial({ color: 0x0f172a })
        );
        clockFace.position.set(0, b.h + 3.4, 2.25);
        bGroup.add(clockFace);
        const clockRing = new THREE.Mesh(
          new THREE.RingGeometry(1.25, 1.5, 24),
          new THREE.MeshBasicMaterial({ color: 0xffb800 })
        );
        clockRing.position.set(0, b.h + 3.4, 2.28);
        bGroup.add(clockRing);
      }

      // 1st Canteen swaying glowing red Chinese lanterns!
      if (lm.id === 'canteen') {
        const lanMat = new THREE.MeshStandardMaterial({
          color: 0xff2a3c,
          emissive: new THREE.Color(0xff3b2f),
          emissiveIntensity: 0.85,
        });
        for (const lx of [-7, -2.5, 2.5, 7]) {
          const lan = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), lanMat);
          lan.scale.set(1, 1.25, 1);
          lan.position.set(lx, 5.4, faceSignZ - 0.4);
          bGroup.add(lan);
          this.canteenLanterns.push({ mesh: lan, baseX: lx, phase: lx });
        }
      }

      this.scene.add(bGroup);
    }

    // 3. Central Lotus Fountain (Octagonal Stone Rim + Shimmering Turquoise Water + Lotus Flowers!)
    const fGroup = new THREE.Group();
    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(FOUNTAIN.r, FOUNTAIN.r + 0.4, 1.1, 12),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.7 })
    );
    rim.position.y = 0.55;
    rim.receiveShadow = true;
    rim.castShadow = true;
    fGroup.add(rim);

    const water = new THREE.Mesh(
      new THREE.CylinderGeometry(FOUNTAIN.r - 0.5, FOUNTAIN.r - 0.5, 0.95, 16),
      new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.25, roughness: 0.15 })
    );
    water.position.y = 0.62;
    fGroup.add(water);

    const spire = new THREE.Mesh(
      new THREE.ConeGeometry(1.1, 3.6, 8),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 })
    );
    spire.position.y = 2.4;
    fGroup.add(spire);
    this.fountainWater = water;
    this.scene.add(fGroup);

    // 4. 16 Lush Golden Autumn Ginkgo Trees (Makoto Shinkai Signature Look!)
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4423, roughness: 0.9 });
    const ginkgoMats = [
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.75 }),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.75 }),
      new THREE.MeshStandardMaterial({ color: 0xfcd34d, roughness: 0.75 }),
    ];
    for (let idx = 0; idx < TREE_SPOTS.length; idx++) {
      const tr = TREE_SPOTS[idx];
      const tg = new THREE.Group();
      tg.position.set(tr.x, 0, tr.z);
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.55, 3.8, 7), trunkMat);
      trunk.position.y = 1.9;
      trunk.castShadow = true;
      tg.add(trunk);

      const canopy = new THREE.Group();
      canopy.position.y = 4.6;
      const c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(2.5, 0), ginkgoMats[idx % 3]);
      c1.castShadow = true;
      const c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 0), ginkgoMats[(idx + 1) % 3]);
      c2.position.set(1.2, 1.2, 0.7);
      c2.castShadow = true;
      const c3 = new THREE.Mesh(new THREE.DodecahedronGeometry(1.6, 0), ginkgoMats[(idx + 2) % 3]);
      c3.position.set(-1.1, 1.4, -0.6);
      canopy.add(c1, c2, c3);
      tg.add(canopy);
      this.treeCanopies.push({ group: canopy, phase: idx * 1.1 });
      this.scene.add(tg);
    }

    // 5. 8 Campus Streetlamps (Glow warmly during Sunset / Night / 23:30 Blackout!)
    const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
    for (let i = 0; i < LAMP_POSTS.length; i++) {
      const lp = LAMP_POSTS[i];
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 6.4, 8), poleMat);
      pole.position.set(lp.x, 3.2, lp.z);
      pole.castShadow = true;
      this.scene.add(pole);

      const bulbMat = new THREE.MeshStandardMaterial({
        color: 0xfef08a,
        emissive: new THREE.Color(0xffca58),
        emissiveIntensity: 0.2,
      });
      this.lampBulbMats.push(bulbMat);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.46, 10, 8), bulbMat);
      bulb.position.set(lp.x, 6.5, lp.z);
      this.scene.add(bulb);

      // Attach 4 strategic PointLights for real warm streetlamp glow without GPU overhead!
      if (i < 4) {
        const pt = new THREE.PointLight(0xffcb66, 0, 34, 1.6);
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

    // Stylized 3D College/High-School Student Avatar
    this.torsoMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.65 }); // Act I Blue-White School Uniform!
    this.sleeveMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.75 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.6 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });

    this.charGroup = new THREE.Group();
    // Legs
    this.leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.9, 0.36), pantsMat);
    this.leftLeg.position.set(-0.24, 0.45, 0);
    this.leftLeg.castShadow = true;
    this.rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.9, 0.36), pantsMat);
    this.rightLeg.position.set(0.24, 0.45, 0);
    this.rightLeg.castShadow = true;
    // Torso (swaps from High School Uniform -> College Streetwear Hoodie in Act II!)
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.05, 0.56), this.torsoMat);
    torso.position.y = 1.4;
    torso.castShadow = true;
    // Sleeves / Arms
    this.leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.82, 0.28), this.sleeveMat);
    this.leftArm.position.set(-0.62, 1.42, 0);
    this.rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.82, 0.28), this.sleeveMat);
    this.rightArm.position.set(0.62, 1.42, 0);
    // Campus Backpack
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.7, 0.82, 0.34),
      new THREE.MeshStandardMaterial({ color: 0xff3b5c, roughness: 0.6 })
    );
    pack.position.set(0, 1.45, -0.4);
    pack.castShadow = true;
    // Anime Stylized Head + Messy Hair Cap
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 12), skinMat);
    head.position.y = 2.34;
    head.castShadow = true;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.51, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
    hair.position.set(0, 2.38, -0.05);
    this.charGroup.add(this.leftLeg, this.rightLeg, torso, this.leftArm, this.rightArm, pack, head, hair);
    this.playerTiltGroup.add(this.charGroup);

    // 3D Yellow Shared Bike (共享单车 — snaps underneath player when onBike = true!)
    this.bikeGroup = new THREE.Group();
    const wheelGeo = new THREE.TorusGeometry(0.46, 0.1, 8, 16);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.3, roughness: 0.35 });

    this.frontWheel = new THREE.Mesh(wheelGeo, wheelMat);
    this.frontWheel.rotation.y = Math.PI / 2;
    this.frontWheel.position.set(0, 0.5, 0.92);
    this.frontWheel.castShadow = true;

    this.backWheel = new THREE.Mesh(wheelGeo, wheelMat);
    this.backWheel.rotation.y = Math.PI / 2;
    this.backWheel.position.set(0, 0.5, -0.92);
    this.backWheel.castShadow = true;

    const frameBar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.18, 1.85), frameMat);
    frameBar.position.set(0, 0.95, 0);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.95, 8), frameMat);
    stem.position.set(0, 1.25, 0.72);
    const handlebar = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.1, 0.12), wheelMat);
    handlebar.position.set(0, 1.72, 0.72);
    // Iconic Shared-Bike Metal Front Basket!
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.42, 0.48),
      new THREE.MeshStandardMaterial({ color: 0xeab308, wireframe: true })
    );
    basket.position.set(0, 1.48, 1.05);

    // Bike Night Headlight Cone
    this.bikeHeadlight = new THREE.Mesh(
      new THREE.ConeGeometry(1.8, 7.5, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false })
    );
    this.bikeHeadlight.rotation.x = -Math.PI / 2;
    this.bikeHeadlight.position.set(0, 1.2, 4.9);

    this.bikeGroup.add(this.frontWheel, this.backWheel, frameBar, stem, handlebar, basket, this.bikeHeadlight);
    this.playerTiltGroup.add(this.bikeGroup);

    // 3D Geodesic Wireframe Focus Parry Shield Dome!
    this.shieldMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(2.35, 1),
      new THREE.MeshBasicMaterial({ color: 0x38e8ff, wireframe: true, transparent: true, opacity: 0.75 })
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
    const ghostGeo = new THREE.CapsuleGeometry(0.55, 1.1, 4, 8);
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

  buildDynamicBeaconsAndCones() {
    // 1. Towering 3D Vertical Beacon Pillar over Teaching Hall (Crimson for 05:30/8AM Rush, Emerald for 100% Report!)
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

    // 2. 23:30 Dorm Aunty Physical Sweeping Volumetric Flashlight Cone!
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

    // 3. Head Teacher's Crimson 3D Death Stare Gaze Cone (班主任死亡凝视!)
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
  }

  buildDriftingGinkgoLeaves() {
    this.ginkgoLeaves = [];
    const geo = new THREE.PlaneGeometry(0.65, 0.65);
    const mat = new THREE.MeshBasicMaterial({ color: 0xfcd34d, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 28; i++) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set((Math.random() - 0.5) * 95, 2 + Math.random() * 14, (Math.random() - 0.5) * 95);
      m.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      this.scene.add(m);
      this.ginkgoLeaves.push({
        mesh: m,
        vx: 1.4 + Math.random() * 1.8,
        vy: -0.6 - Math.random() * 0.7,
        vz: 0.6 + Math.random() * 1.0,
        spin: (Math.random() - 0.5) * 3.0,
      });
    }
  }

  spawn3DBurst(b) {
    const col = new THREE.Color(b.color);
    const geo = new THREE.BoxGeometry(0.32, 0.32, 0.32);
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
      new THREE.SphereGeometry(0.95, 14, 12),
      new THREE.MeshStandardMaterial({ color: 0xff2244, emissive: 0xff1133, emissiveIntensity: 0.75, roughness: 0.25 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.08, 8, 20),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    g.add(orb, ring);
    this.scene.add(g);
    return g;
  }

  createBaitMesh() {
    // 3D Giant Spinning Milk Tea Boba Cup Trap!
    const g = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.6, 1.8, 12),
      new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.35, roughness: 0.3 })
    );
    cup.position.y = 1.2;
    const lid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.92, 0.92, 0.16, 12),
      new THREE.MeshStandardMaterial({ color: 0xff4d8d, emissive: 0xff4d8d, emissiveIntensity: 0.4 })
    );
    lid.position.y = 2.15;
    const straw = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: 0xff2a55 })
    );
    straw.position.set(0.18, 2.55, 0);
    straw.rotation.z = -0.22;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.7, 0.1, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffb800 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.25;
    g.add(cup, lid, straw, ring);
    this.scene.add(g);
    return g;
  }

  createNpcMesh(isHeadTeacher) {
    const g = new THREE.Group();
    const bodyCol = isHeadTeacher ? 0x18181b : 0xf97316;
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.65, 1.5, 10),
      new THREE.MeshStandardMaterial({ color: bodyCol, roughness: 0.65 })
    );
    body.position.y = 0.9;
    body.castShadow = true;
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xffdfc4, roughness: 0.7 })
    );
    head.position.y = 2.05;
    // Glowing red eyes for Head Teacher's Death Stare!
    if (isHeadTeacher) {
      const eyeMat = new THREE.MeshBasicMaterial({ color: 0xff2244 });
      const eL = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), eyeMat);
      eL.position.set(-0.18, 2.08, 0.42);
      const eR = eL.clone();
      eR.position.x = 0.18;
      g.add(eL, eR);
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

  render(game, dt, cineFrame = null) {
    const isCine = Boolean(cineFrame && cineFrame.active);
    const t = isCine ? (game.elapsedSec + performance.now() * 0.001) : game.elapsedSec;
    const pl = isCine ? cineFrame.actor : game.player;
    const activeChapter = isCine ? cineFrame.actor.chapter : game.chapter;
    const activeBlackout = isCine ? cineFrame.effects.dormBlackout : game.dormBlackout;

    // 1. Smoothly Interpolate Makoto Shinkai Gradient Skydome, Sun Orb, Clouds & Streetlamp Lighting!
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
    this.sunOrb.position.copy(this.sunLight.position).normalize().multiplyScalar(155);
    this.sunOrb.material.color.copy(todKey === 'night' || todKey === 'blackout' ? new THREE.Color('#dbeafe') : targetTheme.sunColor);

    for (const cl of this.clouds) {
      cl.group.position.x += cl.speed * dt;
      if (cl.group.position.x > 110) cl.group.position.x = -110;
    }
    this.hemiLight.color.lerp(targetTheme.hemiSky, skyLerp);
    this.hemiLight.groundColor.lerp(targetTheme.hemiGnd, skyLerp);
    this.hemiLight.intensity += (targetTheme.hemiInt - this.hemiLight.intensity) * skyLerp;

    for (const l of this.lampLights) {
      l.intensity += (targetTheme.lampInt - l.intensity) * skyLerp;
    }
    for (const bm of this.lampBulbMats) {
      bm.emissiveIntensity += ((targetTheme.lampInt > 0.2 ? 1.5 : 0.15) - bm.emissiveIntensity) * skyLerp;
    }
    // 23:30 Dorm Blackout: Dorm 402 windows snap DARK!
    for (const dm of this.dormWindowMats) {
      dm.emissiveIntensity = activeBlackout ? 0.0 : targetTheme.windowEmissive;
      dm.color.setHex(activeBlackout ? 0x111827 : 0xffe49e);
    }
    for (const om of this.otherWindowMats) {
      om.emissiveIntensity = Math.max(0.25, targetTheme.windowEmissive);
    }

    // 2. Act I Blue-White High School Uniform -> Act II University Streetwear Hoodie Swap!
    if (activeChapter === 1) {
      this.torsoMat.color.setHex(0x2563eb);
      this.sleeveMat.color.setHex(0xf8fafc);
    } else {
      this.torsoMat.color.setHex(0x06b6d4);
      this.sleeveMat.color.setHex(0x1e293b);
    }

    // 3. Animate Player Avatar + Shared Bike + 3D Geodesic Shield
    this.playerRoot.position.set(pl.x, pl.y, pl.z);
    this.playerRoot.rotation.y = pl.yaw;
    this.playerTiltGroup.rotation.z = pl.tilt || 0;

    this.bikeGroup.visible = Boolean(pl.onBike);
    this.charGroup.position.y = pl.onBike ? 0.42 : Math.abs(Math.sin(pl.stepPhase || 0)) * 0.16;
    if (pl.onBike) {
      this.frontWheel.rotation.x = pl.wheelSpin || 0;
      this.backWheel.rotation.x = pl.wheelSpin || 0;
      this.leftLeg.rotation.x = Math.sin((pl.wheelSpin || 0) * 0.7) * 0.45;
      this.rightLeg.rotation.x = -Math.sin((pl.wheelSpin || 0) * 0.7) * 0.45;
      this.leftArm.rotation.x = -0.85;
      this.rightArm.rotation.x = -0.85;
      this.bikeHeadlight.material.opacity = (todKey === 'night' || todKey === 'blackout' || todKey === 'sunset') ? 0.24 : 0.0;
    } else {
      const moving = isCine ? (pl.stepPhase > 0) : (Math.hypot(pl.vx, pl.vz) > 0.6);
      const swing = moving ? Math.sin(pl.stepPhase || 0) * 0.75 : 0;
      this.leftLeg.rotation.x = swing;
      this.rightLeg.rotation.x = -swing;
      this.leftArm.rotation.x = -swing * 0.8;
      this.rightArm.rotation.x = swing * 0.8;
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
      const s = 1 + Math.sin(t * 20) * 0.05;
      this.shieldMesh.scale.setScalar(s);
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

    // 4. Dynamic Beacons, 23:30 Aunty Flashlight & Head Teacher Death Stare Cone!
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
    if (showStare) {
      this.starePivot.rotation.y = isCine ? cineFrame.effects.deathStareAngle : game.deathStareAngle;
    }

    // Pulse active zone ring
    for (const lm of LANDMARKS) {
      const ring = this.padRings[lm.id];
      if (!ring) continue;
      const isCur = game.currentZoneId === lm.id;
      ring.material.opacity = isCur ? 0.85 : 0.36 + Math.sin(t * 3 + lm.x) * 0.1;
      ring.scale.setScalar(isCur ? 1.04 + Math.sin(t * 8) * 0.03 : 1.0);
    }

    // 5. Swaying Trees, Lanterns & Drifting Ginkgo Leaves
    for (const tr of this.treeCanopies) {
      tr.group.rotation.z = Math.sin(t * 1.8 + tr.phase) * 0.045;
    }
    for (const lan of this.canteenLanterns) {
      lan.mesh.position.x = lan.baseX + Math.sin(t * 2.8 + lan.phase) * 0.16;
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

    // 6. Sync 3D Pings, Spinning Boba Baits, Patrol NPCs, Noise Waves & Shockwaves!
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
      m.position.set(n.x, Math.abs(Math.sin(t * 10)) * 0.18, n.z);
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

    // 8. Silky 120fps Spring-Damped Camera (Cinematic In-Engine Cutscene | 45° Diorama | [V] Chase Cam!)
    const desiredPos = new THREE.Vector3();
    const desiredLook = new THREE.Vector3();
    if (isCine) {
      desiredPos.set(cineFrame.camPos.x, cineFrame.camPos.y, cineFrame.camPos.z);
      desiredLook.set(cineFrame.camLook.x, cineFrame.camLook.y, cineFrame.camLook.z);
      this.camPos.copy(desiredPos);
      this.camLook.copy(desiredLook);
    } else if (this.cameraMode === 'diorama') {
      // Wide panoramic 45° diorama framing all surrounding Chinese campus landmarks & red track!
      desiredPos.set(pl.x * 0.62, 34, pl.z * 0.62 + 39);
      desiredLook.set(pl.x * 0.72, 1.4, pl.z * 0.72 - 4.0);
      const camLerp = 1 - Math.exp(-7.5 * dt);
      this.camPos.lerp(desiredPos, camLerp);
      this.camLook.lerp(desiredLook, camLerp);
    } else {
      // Dramatic Behind-Bike GTA / Genshin Chase Cam showing glowing sky, sun orb & horizon!
      const backX = -Math.sin(pl.yaw) * 13.5;
      const backZ = -Math.cos(pl.yaw) * 13.5;
      desiredPos.set(pl.x + backX, 7.6 + pl.y * 0.45, pl.z + backZ);
      desiredLook.set(pl.x + Math.sin(pl.yaw) * 10, 2.8 + pl.y * 0.35, pl.z + Math.cos(pl.yaw) * 10);
      const camLerp = 1 - Math.exp(-7.5 * dt);
      this.camPos.lerp(desiredPos, camLerp);
      this.camLook.lerp(desiredLook, camLerp);
    }

    // Dynamic FOV kick during Cinema / Turbo Shared-Bike Dash!
    const targetFov = isCine ? (cineFrame.fov || 46) : (pl.dashTime > 0 ? 58 : (this.cameraMode === 'chase' ? 54 : 45));
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * (isCine ? 1 : (1 - Math.exp(-10 * dt)));
      this.camera.updateProjectionMatrix();
    }

    // Subtle impact screen shake (disabled during dreamy anime cinema, active on slam/gameplay)
    const shakeX = (!isCine && game.screenShake > 0.2) ? Math.sin(t * 95) * game.screenShake * 0.08 : 0;
    const shakeY = (!isCine && game.screenShake > 0.2) ? Math.cos(t * 82) * game.screenShake * 0.08 : 0;
    this.camera.position.set(this.camPos.x + shakeX, this.camPos.y + shakeY, this.camPos.z);
    this.camera.lookAt(this.camLook);

    this.renderer.render(this.scene, this.camera);
  }
}
