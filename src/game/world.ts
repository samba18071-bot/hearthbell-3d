import * as THREE from 'three';
import { PALETTE, PHYSICS } from './constants.ts';
import { createFrozenIceMaterial } from './shaders.ts';
import type { ProceduralTextureSet } from './textures.ts';
import type { BoxCollider, CircleCollider } from './types.ts';

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Unified terrain heightfield shared between mesh rendering, prop placement, and physics.
 * Ensures zero floating buildings and silky-smooth walking ramps up to the Belfry Terrace.
 */
export function getTerrainHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);

  // Subtle rolling alpine meadow outside the flat Town Square
  const outer = smoothstep(13, 38, r);
  let h = outer * (Math.sin(x * 0.09) * Math.cos(z * 0.08) * 1.15 + Math.sin((x + z) * 0.06) * 0.55);

  // Raised Belfry Hill terrace around (0, -24.5)
  const hillDist = Math.hypot(x * 0.72, z + 24.5);
  const hillPlateau = 1 - smoothstep(7.5, 16.5, hillDist);
  h = Math.max(h, hillPlateau * 2.45);

  // Smooth walkable ramp leading North from Town Square to Belfry Hill
  if (Math.abs(x) < 4.8 && z <= -7 && z >= -23) {
    const rampT = smoothstep(-7.5, -18.5, z);
    const rampMask = 1 - smoothstep(2.6, 4.8, Math.abs(x));
    const rampH = rampT * 2.45;
    h = h * (1 - rampMask) + Math.max(h, rampH) * rampMask;
  }

  // Elliptical Frozen Skating Pond depression around (pondCenterX, pondCenterZ)
  const px = (x - PHYSICS.pondCenterX) / PHYSICS.pondRadiusX;
  const pz = (z - PHYSICS.pondCenterZ) / PHYSICS.pondRadiusZ;
  const pondDist = Math.hypot(px, pz);
  if (pondDist < 1.28) {
    const basin = 1 - smoothstep(0.68, 1.24, pondDist);
    h = h * (1 - basin) + -0.92 * basin;
  }

  // Dramatic snow-capped mountain rim framing the valley past r > 44
  if (r > 42) {
    const rimT = smoothstep(42, 78, r);
    const angle = Math.atan2(z, x);
    const peaks =
      0.55 +
      0.28 * Math.sin(angle * 7.0 + 0.6) +
      0.18 * Math.sin(angle * 13.0 - 1.2) +
      0.12 * Math.cos(angle * 19.0 + 0.4);
    h += rimT * rimT * (26 * peaks);
  }

  // Keep Town Square center completely crisp and flat
  const squareFlat = 1 - smoothstep(8.5, 12.8, r);
  h *= 1 - squareFlat;

  return h;
}

export function isOnFrozenPond(x: number, z: number): boolean {
  const px = (x - PHYSICS.pondCenterX) / (PHYSICS.pondRadiusX * 0.94);
  const pz = (z - PHYSICS.pondCenterZ) / (PHYSICS.pondRadiusZ * 0.94);
  return Math.hypot(px, pz) < 1.0;
}

/**
 * Arched cobblestone bridge spanning West-East across the frozen pond.
 * Returns null when (x, z) is outside the bridge footprint.
 */
export function getBridgeDeckHeight(x: number, z: number): number | null {
  const dx = x - PHYSICS.bridgeX;
  const dz = z - PHYSICS.bridgeZ;
  if (Math.abs(dx) > PHYSICS.bridgeHalfLen || Math.abs(dz) > PHYSICS.bridgeHalfWidth) {
    return null;
  }
  const t = dx / PHYSICS.bridgeHalfLen; // -1..1
  const arch = Math.max(0, 1 - t * t);
  return PHYSICS.bridgeDeckBase + arch * PHYSICS.bridgeArchHeight;
}

export interface SurfaceResult {
  height: number;
  onIce: boolean;
  onRoof: boolean;
  onBridge: boolean;
}

export function sampleWalkableSurface(
  x: number,
  z: number,
  feetY: number,
  colliders: BoxCollider[],
): SurfaceResult {
  let height = getTerrainHeight(x, z);
  let onIce = false;
  let onRoof = false;
  let onBridge = false;

  if (isOnFrozenPond(x, z) && height < PHYSICS.pondIceY) {
    height = PHYSICS.pondIceY;
    onIce = true;
  }

  const bridgeH = getBridgeDeckHeight(x, z);
  if (bridgeH !== null && feetY >= bridgeH - 1.25 && bridgeH >= height - 0.1) {
    height = bridgeH;
    onIce = false;
    onBridge = true;
  }

  // Check rotated cottage roof decks
  for (const col of colliders) {
    if (!col.hasRoofWalk) continue;
    const dx = x - col.x;
    const dz = z - col.z;
    const cos = Math.cos(-col.rotY);
    const sin = Math.sin(-col.rotY);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    if (Math.abs(lx) <= col.halfW + 0.35 && Math.abs(lz) <= col.halfD + 0.35) {
      // Pitched gable along X axis: ridge runs along X at lz=0
      const ridgeFrac = 1 - Math.min(1, Math.abs(lz) / (col.halfD + 0.35));
      const roofY = col.eaveY + ridgeFrac * (col.peakY - col.eaveY);
      if (feetY >= col.eaveY - 1.0 && roofY > height) {
        height = roofY;
        onRoof = true;
        onIce = false;
        onBridge = false;
      }
    }
  }

  return { height, onIce, onRoof, onBridge };
}

/**
 * Cleanly pushes the player horizontally out of cottage walls if below eave height.
 */
export function resolveWallCollisions(
  x: number,
  z: number,
  feetY: number,
  radius: number,
  colliders: BoxCollider[],
  circles: CircleCollider[] = [],
): { x: number; z: number } {
  let outX = x;
  let outZ = z;

  for (const col of colliders) {
    if (feetY >= col.eaveY - 0.55) continue;
    const dx = outX - col.x;
    const dz = outZ - col.z;
    const cos = Math.cos(-col.rotY);
    const sin = Math.sin(-col.rotY);
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;

    const ex = col.halfW + radius;
    const ez = col.halfD + radius;
    if (Math.abs(lx) < ex && Math.abs(lz) < ez) {
      const penX = ex - Math.abs(lx);
      const penZ = ez - Math.abs(lz);
      let pushedX = lx;
      let pushedZ = lz;
      if (penX < penZ) {
        pushedX = lx >= 0 ? ex : -ex;
      } else {
        pushedZ = lz >= 0 ? ez : -ez;
      }
      const wCos = Math.cos(col.rotY);
      const wSin = Math.sin(col.rotY);
      outX = col.x + pushedX * wCos - pushedZ * wSin;
      outZ = col.z + pushedX * wSin + pushedZ * wCos;
    }
  }

  for (const c of circles) {
    if (feetY >= c.topY - 0.35) continue;
    const dx = outX - c.x;
    const dz = outZ - c.z;
    const minDist = c.radius + radius;
    const dist = Math.hypot(dx, dz);
    if (dist < minDist) {
      if (dist > 0.0001) {
        const s = minDist / dist;
        outX = c.x + dx * s;
        outZ = c.z + dz * s;
      } else {
        outZ = c.z + minDist;
      }
    }
  }

  return { x: outX, z: outZ };
}

export interface WorldVisuals {
  group: THREE.Group;
  iceMaterial: THREE.ShaderMaterial;
  lampBulbs: THREE.MeshStandardMaterial[];
  propColliders: CircleCollider[];
  update(time: number, villageProgress: number): void;
}

export function buildWorldEnvironment(textures: ProceduralTextureSet): WorldVisuals {
  const group = new THREE.Group();

  // 1. Snow-covered alpine terrain with vertex colors for plaza, slopes, and peaks
  const size = 180;
  const segs = 128;
  const terrainGeo = new THREE.PlaneGeometry(size, size, segs, segs);
  terrainGeo.rotateX(-Math.PI / 2);

  const pos = terrainGeo.attributes.position!;
  const colors = new Float32Array(pos.count * 3);
  const tmpCol = new THREE.Color();
  const cSnow = new THREE.Color(0xdce8fa);
  const cBlueSlope = new THREE.Color(0x88a5cc);
  const cPeak = new THREE.Color(0xedf5ff);
  const cRock = new THREE.Color(0x3a4a68);
  const cPondBed = new THREE.Color(0x1f3652);
  const cPlaza = new THREE.Color(0x6c7484);

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = getTerrainHeight(vx, vz);
    pos.setY(i, vy);

    const r = Math.hypot(vx, vz);
    const px = (vx - PHYSICS.pondCenterX) / PHYSICS.pondRadiusX;
    const pz = (vz - PHYSICS.pondCenterZ) / PHYSICS.pondRadiusZ;
    const pDist = Math.hypot(px, pz);

    if (pDist < 1.05 && vy < -0.2) {
      tmpCol.copy(cPondBed);
    } else if (r < 9.8) {
      tmpCol.copy(cPlaza);
    } else if (vy > 3.8) {
      tmpCol.copy(cRock).lerp(cPeak, smoothstep(5.2, 13.5, vy));
    } else {
      const slopeShade = smoothstep(0, 2.5, Math.abs(vy));
      tmpCol.copy(cSnow).lerp(cBlueSlope, slopeShade * 0.35);
    }

    colors[i * 3] = tmpCol.r;
    colors[i * 3 + 1] = tmpCol.g;
    colors[i * 3 + 2] = tmpCol.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    map: textures.snowAlbedo,
    bumpMap: textures.snowBump,
    bumpScale: 0.14,
    roughness: 0.86,
    metalness: 0.04,
  });

  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // 2. Town Square Cobblestone Plaza disc + Belfry walkway
  const plazaGeo = new THREE.CylinderGeometry(10.2, 10.6, 0.14, 48);
  const plazaMat = new THREE.MeshStandardMaterial({
    map: textures.cobbleAlbedo,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.12,
    roughness: 0.78,
    metalness: 0.08,
  });
  const plaza = new THREE.Mesh(plazaGeo, plazaMat);
  plaza.position.set(0, -0.02, 0);
  plaza.receiveShadow = true;
  group.add(plaza);

  // Cobblestone lane connecting plaza north to Belfry Hill
  for (let i = 0; i < 11; i++) {
    const z = -9.6 - i * 1.12;
    const stepY = getTerrainHeight(0, z);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.22, 1.35), plazaMat);
    slab.position.set(0, stepY - 0.03, z);
    slab.receiveShadow = true;
    group.add(slab);
  }

  // Sweeping stepping stone ring lanes leading toward West Market and East Pond
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x677388,
    roughness: 0.85,
  });
  const addPath = (pts: Array<[number, number]>) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [x1, z1] = pts[i]!;
      const [x2, z2] = pts[i + 1]!;
      const steps = 6;
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        const x = x1 + (x2 - x1) * t;
        const z = z1 + (z2 - z1) * t;
        const y = getTerrainHeight(x, z);
        if (isOnFrozenPond(x, z) && y < PHYSICS.pondIceY) continue;
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.25, 0.12, 8), stoneMat);
        pad.position.set(x + Math.sin(i * 3 + s) * 0.25, y + 0.01, z + Math.cos(i * 2 + s) * 0.2);
        pad.receiveShadow = true;
        group.add(pad);
      }
    }
  };
  addPath([[-9.5, 0], [-14.5, 2.2], [-20.5, 1.2]]);
  addPath([[8.5, 4.5], [4.5, 11.5], [16.5 - PHYSICS.bridgeHalfLen - 1.2, 11.5]]);

  // 3. Frozen Skating Pond surface with custom crystalline ice shader
  const iceMaterial = createFrozenIceMaterial();
  const iceGeo = new THREE.PlaneGeometry(PHYSICS.pondRadiusX * 2.08, PHYSICS.pondRadiusZ * 2.08, 1, 1);
  iceGeo.rotateX(-Math.PI / 2);
  const iceMesh = new THREE.Mesh(iceGeo, iceMaterial);
  iceMesh.position.set(PHYSICS.pondCenterX, PHYSICS.pondIceY, PHYSICS.pondCenterZ);
  group.add(iceMesh);

  // 4. Arched Stone Lantern Bridge across the pond
  const bridgeGroup = new THREE.Group();
  const segCount = 16;
  const bridgeStoneMat = new THREE.MeshStandardMaterial({
    color: 0x626c80,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.1,
    roughness: 0.82,
  });
  const snowCapMat = new THREE.MeshStandardMaterial({
    color: 0xebf3ff,
    roughness: 0.85,
  });
  const lanternBulbMats: THREE.MeshStandardMaterial[] = [];

  for (let i = 0; i < segCount; i++) {
    const t0 = -1 + (2 * i) / segCount;
    const t1 = -1 + (2 * (i + 1)) / segCount;
    const tm = (t0 + t1) * 0.5;
    const x = PHYSICS.bridgeX + tm * PHYSICS.bridgeHalfLen;
    const y = getBridgeDeckHeight(x, PHYSICS.bridgeZ) ?? PHYSICS.bridgeDeckBase;
    const nextX = PHYSICS.bridgeX + t1 * PHYSICS.bridgeHalfLen;
    const prevX = PHYSICS.bridgeX + t0 * PHYSICS.bridgeHalfLen;
    const slopeAngle = Math.atan2(
      (getBridgeDeckHeight(nextX, PHYSICS.bridgeZ) ?? 0) - (getBridgeDeckHeight(prevX, PHYSICS.bridgeZ) ?? 0),
      nextX - prevX,
    );
    const segLen = (PHYSICS.bridgeHalfLen * 2) / segCount + 0.18;

    const deck = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.72, PHYSICS.bridgeHalfWidth * 2), bridgeStoneMat);
    deck.position.set(x, y - 0.36, PHYSICS.bridgeZ);
    deck.rotation.z = slopeAngle;
    deck.castShadow = true;
    deck.receiveShadow = true;
    bridgeGroup.add(deck);

    // Side stone parapets dusted with snow
    for (const side of [-1, 1]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.72, 0.34), bridgeStoneMat);
      wall.position.set(x, y + 0.3, PHYSICS.bridgeZ + side * (PHYSICS.bridgeHalfWidth - 0.17));
      wall.rotation.z = slopeAngle;
      wall.castShadow = true;
      bridgeGroup.add(wall);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(segLen, 0.16, 0.4), snowCapMat);
      cap.position.set(x, y + 0.7, PHYSICS.bridgeZ + side * (PHYSICS.bridgeHalfWidth - 0.17));
      cap.rotation.z = slopeAngle;
      bridgeGroup.add(cap);
    }

    // Bridge lantern posts at ends & crest
    if (i === 1 || i === 8 || i === segCount - 2) {
      for (const side of [-1, 1]) {
        const post = new THREE.Mesh(
          new THREE.CylinderGeometry(0.11, 0.14, 1.55, 8),
          new THREE.MeshStandardMaterial({ color: 0x263140, roughness: 0.55, metalness: 0.65 }),
        );
        post.position.set(x, y + 1.15, PHYSICS.bridgeZ + side * (PHYSICS.bridgeHalfWidth - 0.18));
        bridgeGroup.add(post);

        const bulbMat = new THREE.MeshStandardMaterial({
          color: 0xffe4a0,
          emissive: 0xffa63d,
          emissiveIntensity: 1.5,
          roughness: 0.2,
        });
        lanternBulbMats.push(bulbMat);
        const bulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), bulbMat);
        bulb.position.set(x, y + 2.04, PHYSICS.bridgeZ + side * (PHYSICS.bridgeHalfWidth - 0.18));
        bridgeGroup.add(bulb);
      }
    }
  }
  group.add(bridgeGroup);

  // Solid stone curbing apron where the bridge west ramp meets the plaza approach
  const abutment = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.55, PHYSICS.bridgeHalfWidth * 2 + 0.5), bridgeStoneMat);
  abutment.position.set(PHYSICS.bridgeX - PHYSICS.bridgeHalfLen - 0.6, -0.04, PHYSICS.bridgeZ);
  abutment.receiveShadow = true;
  group.add(abutment);

  // 5. Victorian Town Square Lampposts + overhead catenary fairy-light garlands
  const lampCount = 8;
  const lampRadius = 9.4;
  const postMat = new THREE.MeshStandardMaterial({ color: 0x242c3c, roughness: 0.48, metalness: 0.72 });
  const bulbMatSquare = new THREE.MeshStandardMaterial({
    color: 0xfff0c2,
    emissive: 0xffb347,
    emissiveIntensity: 1.65,
    roughness: 0.2,
  });
  lanternBulbMats.push(bulbMatSquare);

  const lampTops: THREE.Vector3[] = [];
  for (let i = 0; i < lampCount; i++) {
    const a = (i / lampCount) * Math.PI * 2 + 0.38;
    const lx = Math.cos(a) * lampRadius;
    const lz = Math.sin(a) * lampRadius;
    // Leave wide North corridor open toward Belfry steps
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 3.6, 8), postMat);
    post.position.set(lx, 1.8, lz);
    post.castShadow = true;
    group.add(post);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.48, 8), postMat);
    base.position.set(lx, 0.24, lz);
    group.add(base);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.26, 6), postMat);
    cap.position.set(lx, 3.92, lz);
    group.add(cap);

    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.21, 10, 10), bulbMatSquare);
    bulb.position.set(lx, 3.62, lz);
    group.add(bulb);

    lampTops.push(new THREE.Vector3(lx, 3.55, lz));
  }

  // Catenary fairy-light strings between adjacent square lamps (leaving North opening clear)
  const wireMat = new THREE.LineBasicMaterial({ color: 0x3b4252 });
  const fairyColors = [0xffcf6a, 0xff6b6b, 0x62f2b4, 0xffeeb5];
  const fairyMats = fairyColors.map(
    (c) => new THREE.MeshBasicMaterial({ color: c }),
  );
  const fairyGeo = new THREE.SphereGeometry(0.085, 6, 6);

  for (let i = 0; i < lampTops.length; i++) {
    const p0 = lampTops[i]!;
    const p1 = lampTops[(i + 1) % lampTops.length]!;
    if (p0.z < -7.5 && p1.z < -7.5) continue; // Keep Belfry staircase framed cleanly
    const mid = p0.clone().lerp(p1, 0.5);
    mid.y -= 0.72;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p1);
    const lineGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(16));
    group.add(new THREE.Line(lineGeo, wireMat));

    for (let k = 1; k < 8; k++) {
      const pt = curve.getPoint(k / 8);
      const b = new THREE.Mesh(fairyGeo, fairyMats[(i + k) % fairyMats.length]!);
      b.position.copy(pt);
      group.add(b);
    }
  }

  // 6. Snow-dusted evergreen pine ring & scenic background woods
  const treeTrunkMat = new THREE.MeshStandardMaterial({ color: PALETTE.woodDark, roughness: 0.92 });
  const pineMatDark = new THREE.MeshStandardMaterial({ color: PALETTE.pineDark, roughness: 0.88 });
  const pineMatLight = new THREE.MeshStandardMaterial({ color: PALETTE.pineLight, roughness: 0.88 });
  const pineSnowMat = new THREE.MeshStandardMaterial({ color: 0xe6f0ff, roughness: 0.82 });

  const treeSpots: Array<[number, number, number]> = [
    [-21, 14, 1.15], [-26, 18, 1.35], [-19, 28, 1.2], [-8, 28, 1.3], [4, 27, 1.1],
    [16, 26, 1.28], [32.5, 25.5, 1.1], [34, 10, 1.4], [32, -3, 1.2], [29, -12, 1.35],
    [18, -24, 1.45], [12, -29, 1.25], [-12, -28, 1.4], [-22, -26, 1.25], [-32, -16, 1.38],
    [-34, -2, 1.2], [-33, 10, 1.35], [-30, 23, 1.5], [22, -29, 1.55], [-26, -30, 1.5],
    [36, 19, 1.6], [37, -19, 1.55], [-4, -34, 1.35], [6, -34, 1.3], [1.5, 25, 0.92],
    [-10.5, 25.5, 1.0], [32.5, 13.5, 0.95], [17.8, -1.2, 0.82], [-8.8, -20.5, 0.95], [6.4, -23.5, 1.0],
  ];

  // Outer dense alpine forest silhouette
  for (let i = 0; i < 42; i++) {
    const a = (i / 42) * Math.PI * 2 + 0.11;
    const dist = 38 + (i % 4) * 3.5;
    treeSpots.push([Math.cos(a) * dist, Math.sin(a) * dist, 1.35 + (i % 3) * 0.28]);
  }

  for (const [tx, tz, sc] of treeSpots) {
    if (isOnFrozenPond(tx, tz)) continue;
    const ty = getTerrainHeight(tx, tz);
    const tree = new THREE.Group();
    tree.position.set(tx, ty - 0.12, tz);
    tree.scale.setScalar(sc);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.3, 6), treeTrunkMat);
    trunk.position.y = 0.65;
    tree.add(trunk);

    const tiers = [
      { y: 1.85, r: 1.65, h: 2.0 },
      { y: 3.1, r: 1.25, h: 1.75 },
      { y: 4.15, r: 0.82, h: 1.45 },
    ];
    tiers.forEach((tier, idx) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(tier.r, tier.h, 7),
        idx % 2 === 0 ? pineMatDark : pineMatLight,
      );
      cone.position.y = tier.y;
      cone.castShadow = true;
      cone.receiveShadow = true;
      tree.add(cone);

      const snow = new THREE.Mesh(new THREE.ConeGeometry(tier.r * 0.72, tier.h * 0.48, 7), pineSnowMat);
      snow.position.y = tier.y + tier.h * 0.28;
      tree.add(snow);
    });

    group.add(tree);
  }

  // 7. Gingerbread Market Stalls near West Plaza
  const candyMat = new THREE.MeshStandardMaterial({ map: textures.candyStripe, roughness: 0.6 });
  const stallWoodMat = new THREE.MeshStandardMaterial({ color: PALETTE.woodWarm, roughness: 0.85 });
  const stallPositions: Array<[number, number, number]> = [
    [-10.8, 1.8, 1.25],
    [-10.2, -4.6, 1.68],
  ];
  for (const [sx, sz, sRot] of stallPositions) {
    const sy = getTerrainHeight(sx, sz);
    const stall = new THREE.Group();
    stall.position.set(sx, sy, sz);
    stall.rotation.y = sRot;

    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 1.1), stallWoodMat);
    counter.position.y = 0.475;
    counter.castShadow = true;
    stall.add(counter);

    for (const px of [-1.18, 1.18]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.25, 6), stallWoodMat);
      pole.position.set(px, 1.15, -0.45);
      stall.add(pole);
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.22, 1.65), candyMat);
    roof.position.set(0, 2.25, 0.02);
    roof.rotation.x = 0.26;
    roof.castShadow = true;
    stall.add(roof);

    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), bulbMatSquare);
    lamp.position.set(0, 1.98, 0.35);
    stall.add(lamp);

    group.add(stall);
  }

  // 8. Charming Snowmen around the pond and square
  const snowmanMat = new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.82 });
  const carrotMat = new THREE.MeshStandardMaterial({ color: 0xe67322, roughness: 0.65 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: PALETTE.crimson, roughness: 0.85 });
  const hatMat = new THREE.MeshStandardMaterial({ color: 0x1d2330, roughness: 0.7 });
  const snowmenSpots: Array<[number, number, number]> = [
    [4.4, 7.6, -0.7],
    [-6.6, 11.2, 0.4],
    [21.5, 22.8, -2.1],
  ];
  for (const [mx, mz, mr] of snowmenSpots) {
    const my = getTerrainHeight(mx, mz);
    const man = new THREE.Group();
    man.position.set(mx, my, mz);
    man.rotation.y = mr;

    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 10), snowmanMat);
    b1.position.y = 0.45;
    b1.castShadow = true;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.39, 12, 10), snowmanMat);
    b2.position.y = 1.12;
    b2.castShadow = true;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), snowmanMat);
    head.position.y = 1.62;
    head.castShadow = true;

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.28, 6), carrotMat);
    nose.rotation.x = Math.PI / 2;
    nose.position.set(0, 1.62, 0.34);

    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.065, 8, 16), scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.38;

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.05, 12), hatMat);
    brim.position.y = 1.85;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.2, 0.36, 12), hatMat);
    crown.position.y = 2.04;

    man.add(b1, b2, head, nose, scarf, brim, crown);
    group.add(man);
  }

  const propColliders: CircleCollider[] = [];

  // 9. Wooden Village Signpost pointing to Belfry, Market & Frozen Pond
  const signMat = new THREE.MeshStandardMaterial({ color: 0x5c3826, roughness: 0.85 });
  const signTrim = new THREE.MeshStandardMaterial({ color: PALETTE.brass, metalness: 0.65, roughness: 0.35 });
  const signX = 4.6;
  const signZ = -5.8;
  const signGroup = new THREE.Group();
  signGroup.position.set(signX, getTerrainHeight(signX, signZ), signZ);
  const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.75, 8), signMat);
  sPost.position.y = 1.37;
  sPost.castShadow = true;
  const sCap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.22, 6), signTrim);
  sCap.position.y = 2.86;
  const boardAngles: Array<[number, number]> = [
    [2.32, 0.0],          // Belfry (North)
    [1.96, -Math.PI / 2], // Market (West)
    [1.62, Math.PI / 2.6], // Pond (East-SE)
  ];
  for (const [by, ba] of boardAngles) {
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.07), signMat);
    board.position.set(Math.sin(ba) * 0.38, by, -Math.cos(ba) * 0.38);
    board.rotation.y = -ba + Math.PI / 2;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.22, 4), signTrim);
    tip.rotation.z = -Math.PI / 2;
    tip.position.x = 0.54;
    board.add(tip);
    signGroup.add(board);
  }
  signGroup.add(sPost, sCap);
  group.add(signGroup);
  propColliders.push({ id: 'signpost', x: signX, z: signZ, radius: 0.26, topY: 2.9 });

  // 10. Snow-dusted wooden park benches flanking Town Square
  const benchMat = new THREE.MeshStandardMaterial({ color: 0x623b26, roughness: 0.85 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x242c3c, roughness: 0.5, metalness: 0.72 });
  const benchSpots: Array<[number, number, number]> = [
    [-5.6, 5.2, 2.35],
    [5.6, 5.2, -2.35],
  ];
  benchSpots.forEach(([bx, bz, br], idx) => {
    const bg = new THREE.Group();
    bg.position.set(bx, getTerrainHeight(bx, bz), bz);
    bg.rotation.y = br;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.58), benchMat);
    seat.position.y = 0.46;
    seat.castShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.44, 0.1), benchMat);
    back.position.set(0, 0.82, -0.24);
    back.rotation.x = -0.15;
    const snowSeat = new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.06, 0.36), snowCapMat);
    snowSeat.position.set(0, 0.54, 0.04);
    for (const lx of [-0.76, 0.76]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.52), ironMat);
      leg.position.set(lx, 0.24, 0);
      bg.add(leg);
    }
    bg.add(seat, back, snowSeat);
    group.add(bg);
    propColliders.push({ id: `bench_${idx}`, x: bx, z: bz, radius: 0.75, topY: 1.1 });
  });

  // 11. Festive crimson wooden sleigh piled with gifts on the NW plaza edge
  const sleighX = -6.4;
  const sleighZ = -3.6;
  const sleigh = new THREE.Group();
  sleigh.position.set(sleighX, getTerrainHeight(sleighX, sleighZ), sleighZ);
  sleigh.rotation.y = 0.72;
  const sleighRed = new THREE.MeshStandardMaterial({ color: PALETTE.crimson, roughness: 0.46, metalness: 0.12 });
  const runnerGeo = new THREE.BoxGeometry(0.1, 0.1, 2.35);
  for (const rx of [-0.62, 0.62]) {
    const runner = new THREE.Mesh(runnerGeo, signTrim);
    runner.position.set(rx, 0.12, 0);
    sleigh.add(runner);
    const curl = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.05, 6, 12, Math.PI * 0.9), signTrim);
    curl.rotation.y = Math.PI / 2;
    curl.position.set(rx, 0.32, 1.14);
    sleigh.add(curl);
  }
  const sledBody = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.62, 1.9), sleighRed);
  sledBody.position.set(0, 0.52, -0.05);
  sledBody.castShadow = true;
  const sledBack = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.52, 0.16), sleighRed);
  sledBack.position.set(0, 0.96, -0.92);
  sledBack.rotation.x = -0.25;
  const giftA = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.46, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x2b7e5f, roughness: 0.6 }),
  );
  giftA.position.set(-0.24, 1.0, -0.25);
  const giftB = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.56, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xffcf5a, roughness: 0.45, metalness: 0.3 }),
  );
  giftB.position.set(0.28, 1.06, 0.22);
  sleigh.add(sledBody, sledBack, giftA, giftB);
  group.add(sleigh);
  propColliders.push({ id: 'sleigh', x: sleighX, z: sleighZ, radius: 1.05, topY: 1.5 });

  return {
    group,
    iceMaterial,
    lampBulbs: lanternBulbMats,
    propColliders,
    update(time: number, villageProgress: number) {
      iceMaterial.uniforms.uTime!.value = time;
      iceMaterial.uniforms.uProgress!.value = villageProgress;
      const pulse = 1.45 + villageProgress * 1.15 + Math.sin(time * 2.4) * 0.14;
      for (const m of lanternBulbMats) {
        m.emissiveIntensity = pulse;
      }
    },
  };
}
