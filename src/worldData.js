// 8AM Campus 3D — Open 3D Chinese School/University Campus World Definition
// Coordinate space: X in [-56, +56], Z in [-56, +56] (meters). Y is up!
// Pure ES module shared by simulation engine, Three.js 3D renderer, mini-radar, and automated tests.

export const WORLD_HALF = 54;

// 6 Explorable Interactive 3D Campus Landmarks (Buildings + Athletic Track!)
// Each building has a solid architectural footprint (`body`) and an interactive glowing front plaza (`pad`)
// so players can walk or ride right up to the entrance, stairs, or courtyard without clipping into walls.
export const LANDMARKS = [
  {
    id: 'dorm',
    name: 'Dorm 402',
    cnTag: '宿舍楼 402',
    x: -32,
    z: -28,
    body: { x: -34, z: -34, w: 20, d: 12, h: 13.5 },
    pad: { x: -32, z: -21, rx: 10.5, rz: 6.5 },
    accent: '#a78bfa',
    wallColor: 0x3b3363,
    roofColor: 0x241d45,
    actionLabel: '[E] Bunk Nap (+38E) · [R] Noodles (-$2.50)',
    desc: '4-story Chinese student dorm. Power cuts off at 23:00 sharp—rest before Dorm Aunty patrols!',
  },
  {
    id: 'exam',
    name: 'Teaching Hall',
    cnTag: '教学楼 · 早八早读',
    x: 0,
    z: -32,
    body: { x: 0, z: -40, w: 26, d: 12, h: 15.5 },
    pad: { x: 0, z: -27, rx: 13.5, rz: 7.5 },
    accent: '#10f5b2',
    wallColor: 0x1e4d46,
    roofColor: 0x112e2a,
    actionLabel: '[E] 8AM QR Sign-In / Submit Paper',
    desc: 'Sprint here before 08:00 AM Roll-Call locks! Also where you submit 100% finished exam papers & reports.',
  },
  {
    id: 'library',
    name: '24h Study Hall',
    cnTag: '晚自习 · 图书馆',
    x: 32,
    z: -28,
    body: { x: 34, z: -34, w: 20, d: 12, h: 14.5 },
    pad: { x: 32, z: -21, rx: 10.5, rz: 7.0 },
    accent: '#38e8ff',
    wallColor: 0x1b3b5c,
    roofColor: 0x0e2238,
    actionLabel: 'AUTO GRIND 2.4× · [E] Cold-Water Focus',
    desc: 'Glass self-study hall & library. Stays brilliantly lit past the 23:00 dorm blackout!',
  },
  {
    id: 'canteen',
    name: '1st Canteen',
    cnTag: '第一食堂',
    x: -32,
    z: 24,
    body: { x: -35, z: 32, w: 20, d: 12, h: 9.5 },
    pad: { x: -32, z: 20, rx: 10.5, rz: 6.5 },
    accent: '#ffb800',
    wallColor: 0x6b3a1c,
    roofColor: 0x9e2a2b,
    actionLabel: '[E] $3.50 Meal Tray · [R] $1.50 Baozi Boost',
    desc: 'Steaming campus trays & red lanterns. Sprint here at noon to eat cheap instead of $9.50 fence takeout.',
  },
  {
    id: 'cafe',
    name: 'South Gate',
    cnTag: '南门校墙 · 接单',
    x: 32,
    z: 24,
    body: { x: 35, z: 32, w: 20, d: 10, h: 10.5 },
    pad: { x: 32, z: 20, rx: 10.5, rz: 6.5 },
    accent: '#ff4d8d',
    wallColor: 0x5c1d3e,
    roofColor: 0x3b0f27,
    actionLabel: '[E] Campus Wall Gig (+$15, -17E)',
    desc: 'Iconic Chinese school archway & takeout fence. Tutor / rescue PPT slides (+$15) when ¥300 ($42) runs dry.',
  },
  {
    id: 'track',
    name: 'Campus Track',
    cnTag: '操场跑操',
    x: 0,
    z: 35,
    body: null, // open walkable/rideable red running track!
    pad: { x: 0, z: 35, rx: 16.0, rz: 8.0 },
    accent: '#fb7185',
    wallColor: 0x9f2b38,
    roofColor: 0x7f1d28,
    actionLabel: '[E] Quick Morning Jog (+16 Sanity, Free!)',
    desc: 'Red plastic campus running track. Jog a quick lap to shake off exam despair and restore Sanity for free.',
  },
];

// Yellow Shared-Bike Express Loop around the central Lotus Fountain (+40% cruise boost!)
export const BIKE_LOOP = {
  innerR: 9.5,
  outerR: 16.5,
};

// 14 Lush Golden Ginkgo Trees placed cleanly around campus plazas (zero chase-cam road occlusion!)
export const TREE_SPOTS = [
  { x: -19, z: -13 }, { x: 19, z: -13 },
  { x: -19, z: 14 },  { x: 21, z: 15 },
  { x: -46, z: -6 },  { x: -46, z: 8 },
  { x: 46, z: -6 },   { x: 46, z: 8 },
  { x: -18, z: -36 }, { x: 18, z: -36 },
  { x: -21, z: 36 },  { x: 21, z: 36 },
  { x: -44, z: -44 }, { x: 44, z: -44 },
];

export const LAMP_POSTS = [
  { x: -14, z: -14 }, { x: 14, z: -14 },
  { x: -14, z: 14 },  { x: 14, z: 14 },
  { x: 0, z: -18 },   { x: 0, z: 18 },
  { x: -24, z: 0 },   { x: 24, z: 0 },
];

export const FOUNTAIN = { x: 0, z: 0, r: 5.2 };

export function getLandmarkById(id) {
  return LANDMARKS.find(z => z.id === id) || null;
}

export function getZoneAt(x, z) {
  for (const lm of LANDMARKS) {
    const p = lm.pad;
    if (Math.abs(x - p.x) <= p.rx && Math.abs(z - p.z) <= p.rz) {
      return lm;
    }
  }
  return null;
}

export function isInBikeLane(x, z) {
  const dist = Math.hypot(x, z);
  return dist >= BIKE_LOOP.innerR && dist <= BIKE_LOOP.outerR;
}

export function resolveWorldCollision(x, z, radius = 1.1) {
  let nx = Math.max(-WORLD_HALF + radius, Math.min(WORLD_HALF - radius, x));
  let nz = Math.max(-WORLD_HALF + radius, Math.min(WORLD_HALF - radius, z));

  // Central Lotus Fountain circle collision
  const fdx = nx - FOUNTAIN.x;
  const fdz = nz - FOUNTAIN.z;
  const fDist = Math.hypot(fdx, fdz);
  const fMin = FOUNTAIN.r + radius;
  if (fDist < fMin) {
    if (fDist < 0.001) {
      nx = FOUNTAIN.x + fMin;
    } else {
      nx = FOUNTAIN.x + (fdx / fDist) * fMin;
      nz = FOUNTAIN.z + (fdz / fDist) * fMin;
    }
  }

  // Building AABB collisions
  for (const lm of LANDMARKS) {
    const b = lm.body;
    if (!b) continue;
    const minX = b.x - b.w / 2;
    const maxX = b.x + b.w / 2;
    const minZ = b.z - b.d / 2;
    const maxZ = b.z + b.d / 2;

    const closestX = Math.max(minX, Math.min(nx, maxX));
    const closestZ = Math.max(minZ, Math.min(nz, maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq === 0) {
      const dL = Math.abs(nx - minX);
      const dR = Math.abs(maxX - nx);
      const dT = Math.abs(nz - minZ);
      const dB = Math.abs(maxZ - nz);
      const m = Math.min(dL, dR, dT, dB);
      if (m === dL) nx = minX - radius;
      else if (m === dR) nx = maxX + radius;
      else if (m === dT) nz = minZ - radius;
      else nz = maxZ + radius;
    } else if (distSq < radius * radius) {
      const dist = Math.sqrt(distSq);
      const overlap = radius - dist;
      nx += (dx / dist) * overlap;
      nz += (dz / dist) * overlap;
    }
  }

  // Tree trunk collisions (small 0.9m trunk radius so you can ride under golden canopies!)
  for (const tr of TREE_SPOTS) {
    const dx = nx - tr.x;
    const dz = nz - tr.z;
    const d = Math.hypot(dx, dz);
    const minD = 0.9 + radius;
    if (d < minD) {
      if (d < 0.001) nx = tr.x + minD;
      else {
        nx = tr.x + (dx / d) * minD;
        nz = tr.z + (dz / d) * minD;
      }
    }
  }

  return { x: nx, z: nz };
}
