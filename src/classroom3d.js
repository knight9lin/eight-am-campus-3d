// GAOKAO 05:30 — True 3D Indoor Chinese Senior High Classroom + 12-Classmate Broadcast Calisthenics Squad
// Supports extreme visual contrast: warm Makoto Shinkai morning sunlight -> cold flickering fluorescent Analog Horror
// when the Head Teacher snaps 180° around with glowing crimson pinhole eyes!

import * as THREE from '../vendor/three.module.min.js';
import { RoundedBoxGeometry } from '../vendor/jsm/geometries/RoundedBoxGeometry.js';

export const CLASSROOM_Y = -85;

function makeChalkboardTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 384;
  const ctx = c.getContext('2d');
  // Deep institutional green slate with subtle chalk dust haze
  const g = ctx.createRadialGradient(512, 192, 40, 512, 192, 540);
  g.addColorStop(0, '#1e4231');
  g.addColorStop(1, '#122b20');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 384);

  // Faint wiped chalk dust strokes
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 40; i++) {
    ctx.fillRect((i * 73) % 980, (i * 47) % 340, 85, 22);
  }

  // Authentic Chinese Gaokao chalk handwriting (clean 2-column spacing, zero overlap!)
  ctx.fillStyle = 'rgba(248, 250, 252, 0.88)';
  ctx.font = 'bold 31px "Segoe UI", "Microsoft YaHei", sans-serif';
  ctx.fillText("f'(x) = 3x² - 2ax + 1 = 0", 42, 86);
  ctx.font = 'bold 27px "Segoe UI", "Microsoft YaHei", sans-serif';
  ctx.fillText('∫₀¹ eˣ dx = e - 1  |  sin²α + cos²α = 1', 42, 152);
  ctx.fillStyle = 'rgba(253, 224, 71, 0.92)';
  ctx.font = 'bold 34px "Microsoft YaHei", sans-serif';
  ctx.fillText('★ 提高一分 · 干掉千人 ★', 598, 90);
  ctx.fillStyle = 'rgba(248, 113, 113, 0.94)';
  ctx.font = 'bold 27px "Microsoft YaHei", sans-serif';
  ctx.fillText('压轴题：导数恒成立（必考！）', 598, 154);
  ctx.fillStyle = 'rgba(248, 250, 252, 0.78)';
  ctx.font = '25px Consolas, monospace';
  ctx.fillText('aₙ₊₁ = 2aₙ + 1  =>  aₙ = 2ⁿ - 1', 42, 234);
  ctx.fillText('值日生：林  |  作业：五三 P.84 - P.96', 42, 318);
  ctx.fillStyle = 'rgba(254, 202, 202, 0.90)';
  ctx.font = 'bold 26px "Microsoft YaHei", sans-serif';
  ctx.fillText('严禁抬头发呆 · 后门随时巡查', 598, 318);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeRedSloganTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 110;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(0, 0, 1024, 110);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, 1014, 100);
  ctx.fillStyle = '#fffbeb';
  ctx.font = '900 48px "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('只要学不死，就往死里学 · 距离高考倒计时', 512, 72);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeOpenBookTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fefce8';
  ctx.fillRect(0, 0, 512, 320);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(253, 0, 6, 320);
  ctx.fillStyle = '#1e293b';
  ctx.font = 'bold 18px "Microsoft YaHei", sans-serif';
  ctx.fillText('五年高考 · 三年模拟', 32, 38);
  ctx.fillStyle = '#dc2626';
  ctx.fillText('错题红笔订正 ★★★', 284, 38);
  ctx.fillStyle = '#475569';
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(30, 64 + i * 28, 195 - (i % 3) * 28, 6);
    ctx.fillRect(284, 64 + i * 28, 192 - ((i + 1) % 3) * 24, 6);
  }
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(360, 148, 52, 20, -0.1, 0, Math.PI * 2); ctx.stroke();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class ClassroomAndSquad3D {
  constructor(scene) {
    this.scene = scene;
    this.classroomGroup = new THREE.Group();
    this.classroomGroup.position.set(0, CLASSROOM_Y, 0);
    this.classroomGroup.visible = false;
    this.scene.add(this.classroomGroup);

    this.squadGroup = new THREE.Group();
    this.squadGroup.visible = false;
    this.scene.add(this.squadGroup);

    this.fluorescentMats = [];
    this.classmatesSeated = [];
    this.squadMembers = [];
    this.deskLookY = 2.4;

    this.buildClassroom();
    this.buildCalisthenicsSquad();
  }

  buildClassroom() {
    const g = this.classroomGroup;
    const plasterMat = new THREE.MeshStandardMaterial({ color: 0xf4efe4, roughness: 0.78 });
    const dadoMat = new THREE.MeshStandardMaterial({ color: 0x3b6052, roughness: 0.75 });
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.72 });
    const woodDeskMat = new THREE.MeshStandardMaterial({ color: 0xc28e54, roughness: 0.65 });
    const metalLegMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
    const uniformBlue = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.58 });
    const uniformWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.58 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.5 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe0c6, roughness: 0.65 });

    // Room Shell (Floor, Ceiling, Front/Back/Left/Right Walls)
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(18, 22), floorMat);
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
    const ceil = new THREE.Mesh(new THREE.PlaneGeometry(18, 22), plasterMat);
    ceil.rotation.x = Math.PI / 2; ceil.position.y = 6.8;
    const frontWall = new THREE.Mesh(new THREE.BoxGeometry(18, 6.8, 0.4), plasterMat);
    frontWall.position.set(0, 3.4, -10.5);
    const frontDado = new THREE.Mesh(new THREE.BoxGeometry(17.9, 1.5, 0.44), dadoMat);
    frontDado.position.set(0, 0.75, -10.48);
    const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.8, 22), plasterMat);
    rightWall.position.set(9, 3.4, 0);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6.8, 22), plasterMat);
    leftWall.position.set(-9, 3.4, 0);
    g.add(floor, ceil, frontWall, frontDado, rightWall, leftWall);

    // Tall Sunlit Classroom Windows along Left Wall (shift from golden morning -> eerie teal during horror!)
    this.winGlowMat = new THREE.MeshBasicMaterial({ color: 0xfff3c4 });
    for (const wz of [-5.5, 0, 5.5]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.4), this.winGlowMat);
      win.rotation.y = Math.PI / 2;
      win.position.set(-8.76, 3.6, wz);
      g.add(win);
    }

    // 4 Ceiling Fluorescent Light Tubes (flicker sickly cold hospital green under Analog Horror!)
    for (const fz of [-6.5, -2.0, 2.5, 6.8]) {
      for (const fx of [-3.6, 3.6]) {
        const fMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
        this.fluorescentMats.push(fMat);
        const tube = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.22), fMat);
        tube.position.set(fx, 6.62, fz);
        g.add(tube);
      }
    }

    // Dedicated Classroom Lighting (shifts warm daylight <-> flickering hospital green + crimson horror glow!)
    this.classAmbient = new THREE.HemisphereLight(0xfef9e7, 0x475569, 1.15);
    this.classMainLight = new THREE.PointLight(0xfff5db, 2.2, 28, 1.2);
    this.classMainLight.position.set(0, 5.8, -2);
    this.classHorrorLight = new THREE.PointLight(0xff1e3c, 0, 18, 1.4);
    this.classHorrorLight.position.set(0, 3.6, -7.2);
    g.add(this.classAmbient, this.classMainLight, this.classHorrorLight);

    // Front Green Chalkboard + Red Gaokao Countdown Banner!
    const boardFrame = new THREE.Mesh(new RoundedBoxGeometry(9.6, 3.3, 0.18, 2, 0.05), woodDeskMat);
    boardFrame.position.set(0, 3.1, -10.22);
    const board = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 3.0), new THREE.MeshBasicMaterial({ map: makeChalkboardTexture() }));
    board.position.set(0, 3.1, -10.11);
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(9.8, 1.02), new THREE.MeshBasicMaterial({ map: makeRedSloganTexture() }));
    banner.position.set(0, 5.42, -10.18);
    g.add(boardFrame, board, banner);

    // Wooden Teacher's Podium (讲台)
    const podiumStep = new THREE.Mesh(new RoundedBoxGeometry(10.5, 0.48, 3.2, 2, 0.06), woodDeskMat);
    podiumStep.position.set(0, 0.24, -8.5);
    const lectern = new THREE.Mesh(new RoundedBoxGeometry(2.1, 1.25, 1.1, 2, 0.06), woodDeskMat);
    lectern.position.set(1.9, 1.08, -7.8);
    g.add(podiumStep, lectern);

    // Animated 3D Head Teacher on the Podium (offset left of center aisle so classmates NEVER block the crimson eyes!)
    this.teacher = new THREE.Group();
    this.teacher.position.set(-1.35, 0.48, -8.1);
    const tBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.48, 1.02, 8, 14), new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.6 }));
    tBody.position.y = 1.18;
    const tHead = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 14), skinMat);
    tHead.position.y = 2.28;
    const tGlasses = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.16, 0.09, 2, 0.02), new THREE.MeshBasicMaterial({ color: 0x09090b }));
    tGlasses.position.set(0, 2.30, 0.40);
    this.teacherEyeMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), this.teacherEyeMat);
    eyeL.position.set(-0.16, 2.30, 0.44);
    const eyeR = eyeL.clone(); eyeR.position.x = 0.16;
    this.teacherArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.58, 6, 10), new THREE.MeshStandardMaterial({ color: 0x111827 }));
    this.teacherArm.position.set(0.58, 1.72, 0.28);
    this.teacherArm.rotation.x = -0.85;
    // Crimson Horror Gaze Cone shooting from podium straight to your desk when staring!
    this.classGazeCone = new THREE.Mesh(
      new THREE.ConeGeometry(4.2, 14, 18, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xff1e3c, transparent: true, opacity: 0.24, side: THREE.DoubleSide, depthWrite: false })
    );
    this.classGazeCone.rotation.x = -Math.PI / 2;
    this.classGazeCone.position.set(0.25, 2.05, 7.2);
    this.classGazeCone.visible = false;
    this.teacher.add(tBody, tHead, tGlasses, eyeL, eyeR, this.teacherArm, this.classGazeCone);
    g.add(this.teacher);

    // 3×4 Wooden Desks Piled HIGH with Towering Gaokao Textbook Mountains (书山!) + 11 Seated Classmates
    const bookColors = [0x3b82f6, 0xef4444, 0xf59e0b, 0x10b981, 0xf8fafc, 0x8b5cf6];
    const cols = [-4.4, 0, 4.4];
    const rows = [-4.2, -1.5, 1.2, 3.9];
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < cols.length; c++) {
        const dx = cols[c];
        const dz = rows[r];
        const isPlayerDesk = (r === 2 && c === 1); // Row 3 Center = YOUR seat!

        const deskTop = new THREE.Mesh(new RoundedBoxGeometry(2.3, 0.12, 1.25, 2, 0.03), woodDeskMat);
        deskTop.position.set(dx, 1.15, dz);
        const legL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.12, 1.0), metalLegMat);
        legL.position.set(dx - 0.98, 0.56, dz);
        const legR = legL.clone(); legR.position.x = dx + 0.98;
        g.add(deskTop, legL, legR);

        // Towering Stacks of WuSan & Mock Workbooks on left & right of EVERY desk!
        for (const side of [-0.76, 0.76]) {
          const stackH = isPlayerDesk ? 4 : (4 + ((r + c) % 4));
          for (let b = 0; b < stackH; b++) {
            const bk = new THREE.Mesh(
              new RoundedBoxGeometry(0.56, 0.11, 0.74, 2, 0.02),
              new THREE.MeshStandardMaterial({ color: bookColors[(r * 3 + c + b) % bookColors.length], roughness: 0.65 })
            );
            bk.position.set(dx + side, 1.26 + b * 0.115, dz - 0.14);
            bk.rotation.y = ((b % 3) - 1) * 0.09;
            g.add(bk);
          }
        }

        if (isPlayerDesk) {
          // YOUR open WuSan Workbook right in front of the seated camera!
          const openBook = new THREE.Mesh(
            new THREE.PlaneGeometry(0.95, 0.62),
            new THREE.MeshBasicMaterial({ map: makeOpenBookTexture() })
          );
          openBook.rotation.x = -Math.PI / 2;
          openBook.position.set(dx, 1.23, dz + 0.12);
          g.add(openBook);
        } else {
          // Seated blue-white uniform 3D classmate (head subtly turns / freezes eerily!)
          const mate = new THREE.Group();
          mate.position.set(dx, 0.88, dz + 0.82);
          const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.55, 6, 10), uniformBlue);
          torso.position.y = 0.55;
          const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 6, 12), uniformWhite);
          collar.rotation.x = Math.PI / 2; collar.position.y = 0.92;
          const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), skinMat);
          head.position.y = 1.26;
          const hair = new THREE.Mesh(new THREE.SphereGeometry(0.37, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.66), hairMat);
          hair.position.set(0, 1.29, 0.03);
          mate.add(torso, collar, head, hair);
          g.add(mate);
          this.classmatesSeated.push({ group: mate, phase: r * 1.7 + c });
        }
      }
    }
  }

  // 12 Uniformed 3D Classmates lined up in formation on the Red Track for Broadcast Calisthenics!
  buildCalisthenicsSquad() {
    const blueMat = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.55 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.55 });
    const pantsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xffe0c6, roughness: 0.65 });
    const hairMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45 });

    const offsets = [
      [-6.5, -3.2], [-3.2, -3.2], [3.2, -3.2], [6.5, -3.2],
      [-6.5,  0.0], [-3.2,  0.0], [3.2,  0.0], [6.5,  0.0],
      [-6.5,  3.2], [-3.2,  3.2], [3.2,  3.2], [6.5,  3.2],
    ];
    for (let i = 0; i < offsets.length; i++) {
      const [ox, oz] = offsets[i];
      const mg = new THREE.Group();
      mg.position.set(ox, 0, 35 + oz);
      mg.rotation.y = Math.PI; // Facing north toward track camera!

      const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.58, 6, 10), pantsMat);
      legs.position.y = 0.52; legs.castShadow = true;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.36, 0.66, 6, 10), blueMat);
      body.position.y = 1.38; body.castShadow = true;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), skinMat);
      head.position.y = 2.22;
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.43, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat);
      hair.position.set(0, 2.26, -0.04);

      const armL = new THREE.Group();
      armL.position.set(-0.46, 1.66, 0);
      const aLm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.52, 6, 8), whiteMat);
      aLm.position.y = -0.26; armL.add(aLm);

      const armR = new THREE.Group();
      armR.position.set(0.46, 1.66, 0);
      const aRm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.52, 6, 8), whiteMat);
      aRm.position.y = -0.26; armR.add(aRm);

      mg.add(legs, body, head, hair, armL, armR);
      this.squadGroup.add(mg);
      this.squadMembers.push({ group: mg, armL, armR, baseY: 0, idx: i });
    }
  }

  // Updates 3D classroom / calisthenics poses and returns camera override `{ pos, look, fov }` when active!
  update(game, dt, t, playerLeftArm, playerRightArm, playerRoot) {
    const view = game.period?.view || 'campus';
    const isClassroom = view === 'classroom_desk' || view === 'classroom_podium';
    const isCalisthenics = view === 'track_calisthenics';

    this.classroomGroup.visible = isClassroom;
    this.squadGroup.visible = isCalisthenics;

    if (isClassroom) {
      const c = game.classroom;
      const isHorrorStare = (view === 'classroom_podium') || c.teacherState === 'staring';
      const isWarning = c.teacherState === 'warning';

      // Dramatic Lighting Contrast: Warm Morning Sun -> Sickly Flickering Fluorescent Hospital-Green + Crimson Stare!
      const flicker = (isHorrorStare || isWarning) ? (Math.sin(t * 48) > -0.65 ? 1 : 0.25) : 1.0;
      const tubeColor = isHorrorStare ? 0x9ef7cf : isWarning ? 0xd9f99d : 0xfffbeb;
      for (const fm of this.fluorescentMats) fm.color.setHex(flicker > 0.5 ? tubeColor : 0x1f2937);

      this.winGlowMat.color.setHex(isHorrorStare ? 0x1e3a4c : isWarning ? 0x94a3b8 : 0xfff3c4);
      this.classAmbient.color.setHex(isHorrorStare ? 0x6ee7b7 : 0xfef9e7);
      this.classAmbient.intensity = (isHorrorStare ? 0.65 : 1.15) * flicker;
      this.classMainLight.color.setHex(isHorrorStare ? 0xa7f3d0 : 0xfff5db);
      this.classMainLight.intensity = (isHorrorStare ? 1.35 : 2.2) * flicker;
      this.classHorrorLight.intensity = isHorrorStare ? (2.6 + Math.sin(t * 14) * 0.6) : 0;

      // Animate 3D Head Teacher on Podium
      const targetRot = isHorrorStare ? 0 : Math.PI; // Faces chalkboard -> SNAPS 180° to face YOU!
      this.teacher.rotation.y += (targetRot - this.teacher.rotation.y) * Math.min(1, dt * 14);
      this.teacherEyeMat.color.setHex(isHorrorStare ? 0xff1e3c : 0x111827);
      this.classGazeCone.visible = isHorrorStare && view === 'classroom_desk';
      if (!isHorrorStare) {
        this.teacherArm.rotation.x = -0.9 + Math.sin(t * 11) * (isWarning ? 0 : 0.24);
      } else {
        // Pointing accusingly straight at YOU from the podium!
        this.teacherArm.rotation.x = -1.45;
      }

      // Seated Classmates subtly freeze rigidly during horror stare!
      for (const cm of this.classmatesSeated) {
        cm.group.rotation.x = isHorrorStare ? 0.14 : Math.sin(t * 2.2 + cm.phase) * 0.04;
      }

      if (view === 'classroom_podium') {
        // Dramatic podium confrontation framing the looming red-eyed Head Teacher cleanly in the open gap between clockCard & bottom-docked exam sheet!
        return {
          pos: new THREE.Vector3(-0.75 + Math.sin(t * 0.6) * 0.22, CLASSROOM_Y + 2.95, -2.15),
          look: new THREE.Vector3(-1.35, CLASSROOM_Y + 2.18, -8.2),
          fov: 48,
        };
      }

      // Seated Desk View: Slightly over-the-aisle framing so the Head Teacher's glowing crimson eyes are 100% unobstructed past front-row desks!
      const targetLookY = c.isStudying ? 1.18 : 2.75;
      this.deskLookY += (targetLookY - this.deskLookY) * (1 - Math.exp(-10 * dt));
      return {
        pos: new THREE.Vector3(c.isStudying ? 0.18 : -0.88, CLASSROOM_Y + (c.isStudying ? 2.18 : 2.68), 2.14),
        look: new THREE.Vector3(c.isStudying ? 0 : -1.18, CLASSROOM_Y + this.deskLookY, c.isStudying ? 0.85 : -9.4),
        fov: c.isStudying ? 44 : 50,
      };
    }

    if (isCalisthenics) {
      const pose = game.calisthenics.activePose;
      let armZ = 0; let armX = 0; let jumpY = 0; let tiltZ = 0;
      if (pose === 'arms_up') { armZ = 2.65; }
      else if (pose === 'stretch_left') { armZ = 1.45; tiltZ = 0.26; }
      else if (pose === 'stretch_right') { armZ = 1.45; tiltZ = -0.26; }
      else if (pose === 'crouch') { armX = -1.3; jumpY = -0.35; }
      else if (pose === 'jump') { armZ = 2.4; jumpY = 0.95; }

      // Synchronize ALL 12 uniformed classmates + Player Avatar into crisp unison calisthenics!
      for (const sm of this.squadMembers) {
        sm.armL.rotation.z = -armZ;
        sm.armR.rotation.z = armZ;
        sm.armL.rotation.x = armX;
        sm.armR.rotation.x = armX;
        sm.group.rotation.z = tiltZ;
        sm.group.position.y = Math.max(0, jumpY);
      }
      if (playerLeftArm && playerRightArm && playerRoot) {
        playerLeftArm.rotation.z = -armZ;
        playerRightArm.rotation.z = armZ;
        playerLeftArm.rotation.x = armX;
        playerRightArm.rotation.x = armX;
        playerRoot.position.y = Math.max(0, jumpY);
      }

      return {
        pos: new THREE.Vector3(Math.sin(t * 0.35) * 4.5 + 7.5, 6.8, 22.8),
        look: new THREE.Vector3(0, 1.75, 35.0),
        fov: 48,
      };
    }

    // Reset arm Z rotation when back in outdoor campus
    if (playerLeftArm && playerRightArm) {
      playerLeftArm.rotation.z = 0;
      playerRightArm.rotation.z = 0;
    }
    return null;
  }
}
