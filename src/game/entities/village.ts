import * as THREE from 'three';
import { PALETTE } from '../constants.ts';
import { createUpdraftMaterial } from '../shaders.ts';
import type { ProceduralTextureSet } from '../textures.ts';
import type { BoxCollider, CircleCollider, CottageSpec, CottageStyle, SpireBellSpec, UpdraftVolume } from '../types.ts';
import { getTerrainHeight } from '../world.ts';

export interface CottageInstance {
  spec: CottageSpec;
  group: THREE.Group;
  lit: boolean;
  chimneyWorldPos: THREE.Vector3;
  updraft: UpdraftVolume;
  updraftMesh: THREE.Mesh;
  updraftMat: THREE.ShaderMaterial;
  windowMats: THREE.MeshStandardMaterial[];
  beacon: THREE.Group;
  snowGlow: THREE.Mesh;
  giftBoxes: THREE.Group;
  villager: THREE.Group;
  emberDot: THREE.MeshBasicMaterial;
  lightLerp: number;
}

export interface SpireBellInstance {
  spec: SpireBellSpec;
  group: THREE.Group;
  rung: boolean;
  bellPivot: THREE.Group;
  bellPos: THREE.Vector3;
  swingVel: number;
  swingAngle: number;
  beacon: THREE.Group;
  auraMat: THREE.MeshBasicMaterial;
  glowLight: THREE.PointLight;
  minuteHands: THREE.Group[];
  hourHands: THREE.Group[];
}

export interface GrandTreeVisual {
  group: THREE.Group;
  bulbs: Array<{ mat: THREE.MeshStandardMaterial; threshold: number; color: number }>;
  starGroup: THREE.Group;
  starMat: THREE.MeshStandardMaterial;
  starLight: THREE.PointLight;
  update(time: number, progress: number, allComplete: boolean): void;
}

function wallTextureFor(style: CottageStyle, textures: ProceduralTextureSet): THREE.CanvasTexture {
  switch (style) {
    case 'brick':
      return textures.brickWall;
    case 'gingerbread':
      return textures.gingerWall;
    case 'slate':
      return textures.slateWall;
    case 'alpine':
      return textures.alpineWall;
    default:
      return textures.timberWall;
  }
}

function buildPitchedRoofGeometry(width: number, depth: number, height: number): THREE.BufferGeometry {
  const hw = width * 0.5 + 0.42;
  const hd = depth * 0.5 + 0.42;
  // Triangular prism running along X axis
  const positions = new Float32Array([
    // Front slope (+Z)
    -hw, 0, hd,   hw, 0, hd,   hw, height, 0,
    -hw, 0, hd,   hw, height, 0,  -hw, height, 0,
    // Back slope (-Z)
     hw, 0, -hd, -hw, 0, -hd, -hw, height, 0,
     hw, 0, -hd, -hw, height, 0,  hw, height, 0,
    // Right gable (+X)
     hw, 0, hd,   hw, 0, -hd,  hw, height, 0,
    // Left gable (-X)
    -hw, 0, -hd, -hw, 0, hd,  -hw, height, 0,
  ]);
  const uvs = new Float32Array([
    0, 0, 1, 0, 1, 1,   0, 0, 1, 1, 0, 1,
    0, 0, 1, 0, 1, 1,   0, 0, 1, 1, 0, 1,
    0, 0, 1, 0, 0.5, 1,
    0, 0, 1, 0, 0.5, 1,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();
  return geo;
}

function buildPorchVillager(cottageId: string, idx: number): THREE.Group {
  const palette: Record<string, { coat: number; hat: number }> = {
    c_sw_bakery: { coat: 0x9c422c, hat: 0xfff6ea }, // Baker Maren
    c_se_watch: { coat: 0x5c4632, hat: 0x3a2f2a },  // Old Bram
    c_ne_caroler: { coat: 0x1e6b54, hat: 0x1b5946 }, // Nora
  };
  const defaults: Array<{ coat: number; hat: number }> = [
    { coat: 0x355c8c, hat: 0xd99e32 },
    { coat: 0x7c3e66, hat: 0xf4e8d4 },
    { coat: 0x2b6e58, hat: 0xc9353c },
    { coat: 0x9a5b32, hat: 0x2c4b6e },
  ];
  const pick = palette[cottageId] ?? defaults[idx % defaults.length]!;
  const g = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.72, 10),
    new THREE.MeshStandardMaterial({ color: pick.coat, roughness: 0.8 }),
  );
  body.position.y = 0.36;
  body.castShadow = true;

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 10, 8),
    new THREE.MeshStandardMaterial({ color: 0xf5d4bd, roughness: 0.65 }),
  );
  head.position.y = 0.86;

  const hat = new THREE.Mesh(
    new THREE.ConeGeometry(0.19, 0.32, 10),
    new THREE.MeshStandardMaterial({ color: pick.hat, roughness: 0.8 }),
  );
  hat.position.y = 1.08;

  const pom = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 6),
    new THREE.MeshStandardMaterial({ color: 0xf7efe4, roughness: 0.9 }),
  );
  pom.position.y = 1.24;

  const candle = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.085, 0),
    new THREE.MeshBasicMaterial({ color: 0xffe08a }),
  );
  candle.position.set(0.24, 0.62, 0.16);
  candle.name = 'lantern';

  g.add(body, head, hat, pom, candle);
  return g;
}

export function buildCottages(
  specs: CottageSpec[],
  textures: ProceduralTextureSet,
): { cottages: CottageInstance[]; colliders: BoxCollider[]; group: THREE.Group } {
  const group = new THREE.Group();
  const cottages: CottageInstance[] = [];
  const colliders: BoxCollider[] = [];

  const roofMat = new THREE.MeshStandardMaterial({
    map: textures.roofShingle,
    roughness: 0.78,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xeff5ff,
    roughness: 0.85,
  });
  const chimneyMat = new THREE.MeshStandardMaterial({
    map: textures.brickWall,
    roughness: 0.88,
  });
  const foundationMat = new THREE.MeshStandardMaterial({
    color: 0x4b5568,
    roughness: 0.9,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x4a291a,
    roughness: 0.8,
  });
  const wreathMat = new THREE.MeshStandardMaterial({
    color: 0x1e5c40,
    roughness: 0.85,
  });
  const bowMat = new THREE.MeshStandardMaterial({
    color: PALETTE.crimson,
    roughness: 0.5,
  });
  const candyMat = new THREE.MeshStandardMaterial({
    map: textures.candyStripe,
    roughness: 0.6,
  });

  let cottageIdx = 0;
  for (const spec of specs) {
    const baseY = getTerrainHeight(spec.x, spec.z);
    const cg = new THREE.Group();
    cg.position.set(spec.x, baseY, spec.z);
    cg.rotation.y = spec.rotY;

    // Deep foundation plinth so cottages stay grounded even on slopes
    const found = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width + 0.3, 2.2, spec.depth + 0.3),
      foundationMat,
    );
    found.position.y = -0.9;
    found.receiveShadow = true;
    cg.add(found);

    // Main wall body
    const wallMat = new THREE.MeshStandardMaterial({
      map: wallTextureFor(spec.style, textures),
      roughness: 0.82,
    });
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(spec.width, spec.wallHeight, spec.depth),
      wallMat,
    );
    body.position.y = spec.wallHeight * 0.5;
    body.castShadow = true;
    body.receiveShadow = true;
    cg.add(body);

    // Pitched shingle roof + thick sculpted snow blanket
    const roofGeo = buildPitchedRoofGeometry(spec.width, spec.depth, spec.roofHeight);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = spec.wallHeight - 0.08;
    roof.castShadow = true;
    roof.receiveShadow = true;
    cg.add(roof);

    const snowRoofGeo = buildPitchedRoofGeometry(spec.width + 0.08, spec.depth + 0.08, spec.roofHeight * 0.94);
    const snowRoof = new THREE.Mesh(snowRoofGeo, snowMat);
    snowRoof.position.y = spec.wallHeight + 0.14;
    cg.add(snowRoof);

    // Optional miniature decorative turret
    if (spec.hasTower) {
      const tw = new THREE.Mesh(
        new THREE.CylinderGeometry(1.1, 1.15, spec.wallHeight + 1.8, 10),
        wallMat,
      );
      tw.position.set(spec.width * 0.48, (spec.wallHeight + 1.8) * 0.5, -spec.depth * 0.25);
      tw.castShadow = true;
      cg.add(tw);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(1.4, 2.5, 10), snowMat);
      spire.position.set(spec.width * 0.48, spec.wallHeight + 3.0, -spec.depth * 0.25);
      cg.add(spire);
    }

    // Chimney
    const chimneyH = spec.roofHeight + 1.65;
    const ch = new THREE.Mesh(new THREE.BoxGeometry(0.95, chimneyH, 0.95), chimneyMat);
    ch.position.set(spec.chimneyOffset.x, spec.wallHeight + chimneyH * 0.5 - 0.45, spec.chimneyOffset.z);
    ch.castShadow = true;
    cg.add(ch);

    const chRim = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 1.18), snowMat);
    chRim.position.set(spec.chimneyOffset.x, spec.wallHeight + chimneyH - 0.42, spec.chimneyOffset.z);
    cg.add(chRim);

    const emberDot = new THREE.MeshBasicMaterial({ color: 0x382820 });
    const ember = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.68), emberDot);
    ember.rotation.x = -Math.PI / 2;
    ember.position.set(spec.chimneyOffset.x, spec.wallHeight + chimneyH - 0.28, spec.chimneyOffset.z);
    cg.add(ember);

    // Door, Wreath & cozy glowing porch lantern on front facade (+Z)
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.85, 0.14), doorMat);
    door.position.set(0, 0.92, spec.depth * 0.5 + 0.04);
    cg.add(door);

    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 6, 14), wreathMat);
    wreath.position.set(0, 1.32, spec.depth * 0.5 + 0.14);
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.08), bowMat);
    bow.position.set(0, 1.06, spec.depth * 0.5 + 0.18);
    cg.add(wreath, bow);

    const porchLamp = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshBasicMaterial({ color: 0xffcf70 }),
    );
    porchLamp.position.set(-0.76, 1.68, spec.depth * 0.5 + 0.18);
    cg.add(porchLamp);

    // Subtle snow-drift eaves lips on front & back edges for crisp storybook roofs
    const eaveSnowGeo = new THREE.BoxGeometry(spec.width + 0.95, 0.24, 0.34);
    const eaveF = new THREE.Mesh(eaveSnowGeo, snowMat);
    eaveF.position.set(0, spec.wallHeight + 0.02, spec.depth * 0.5 + 0.34);
    const eaveB = new THREE.Mesh(eaveSnowGeo, snowMat);
    eaveB.position.set(0, spec.wallHeight + 0.02, -(spec.depth * 0.5 + 0.34));
    cg.add(eaveF, eaveB);

    if (spec.hasAwning) {
      const awning = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.1), candyMat);
      awning.position.set(0, 2.25, spec.depth * 0.5 + 0.48);
      awning.rotation.x = 0.28;
      cg.add(awning);
    }

    // Mullioned windows (switch from frosty blue to golden candlelit when ignited!)
    const windowMats: THREE.MeshStandardMaterial[] = [];
    const makeWindow = (wx: number, wy: number, wz: number, rotY: number) => {
      const wm = new THREE.MeshStandardMaterial({
        map: textures.windowDark,
        emissive: 0xffa838,
        emissiveMap: textures.windowLit,
        emissiveIntensity: 0.0,
        roughness: 0.28,
      });
      windowMats.push(wm);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.05), wm);
      pane.position.set(wx, wy, wz);
      pane.rotation.y = rotY;
      cg.add(pane);
    };

    const frontZ = spec.depth * 0.5 + 0.05;
    makeWindow(-spec.width * 0.29, 1.75, frontZ, 0);
    makeWindow(spec.width * 0.29, 1.75, frontZ, 0);
    makeWindow(-spec.width * 0.25, 1.75, -frontZ, Math.PI);
    makeWindow(spec.width * 0.25, 1.75, -frontZ, Math.PI);
    makeWindow(spec.width * 0.5 + 0.05, 1.85, 0, Math.PI / 2);
    makeWindow(-spec.width * 0.5 - 0.05, 1.85, 0, -Math.PI / 2);
    // Upper triangular gable windows on left/right (+X / -X) faces (flush beneath the ridge!)
    const gableWinY = spec.wallHeight + spec.roofHeight * 0.34;
    makeWindow(spec.width * 0.5 + 0.45, gableWinY, 0, Math.PI / 2);
    makeWindow(-(spec.width * 0.5 + 0.45), gableWinY, 0, -Math.PI / 2);

    // Warm porch gift boxes (appear joyfully once cottage lights up!)
    const giftBoxes = new THREE.Group();
    const g1 = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.52, 0.62),
      new THREE.MeshStandardMaterial({ color: PALETTE.crimson, roughness: 0.6 }),
    );
    g1.position.set(1.25, 0.26, spec.depth * 0.5 + 0.62);
    const g2 = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.42, 0.46),
      new THREE.MeshStandardMaterial({ color: 0x2e8b67, roughness: 0.6 }),
    );
    g2.position.set(1.78, 0.21, spec.depth * 0.5 + 0.52);
    const gRibbon = new THREE.Mesh(
      new THREE.BoxGeometry(0.66, 0.56, 0.12),
      new THREE.MeshStandardMaterial({ color: 0xffd263, metalness: 0.5, roughness: 0.3 }),
    );
    gRibbon.position.copy(g1.position);
    giftBoxes.add(g1, g2, gRibbon);
    giftBoxes.scale.setScalar(0.001);
    cg.add(giftBoxes);

    // Charming porch villager who pops out cheering once their hearth is awakened!
    const villager = buildPorchVillager(spec.id, cottageIdx++);
    villager.position.set(-1.18, 0, spec.depth * 0.5 + 0.72);
    villager.scale.setScalar(0.001);
    cg.add(villager);

    // Warm golden light splash on snow (additive radial decal — zero dynamic light cost!)
    const glowGeo = new THREE.PlaneGeometry(spec.width * 2.5, spec.depth * 2.6);
    glowGeo.rotateX(-Math.PI / 2);
    const glowMat = new THREE.MeshBasicMaterial({
      map: textures.glowSprite,
      color: 0xffaa44,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const snowGlow = new THREE.Mesh(glowGeo, glowMat);
    snowGlow.position.set(0, 0.16, 0.8);
    cg.add(snowGlow);

    // Compute world chimney mouth position
    const localChimney = new THREE.Vector3(
      spec.chimneyOffset.x,
      spec.wallHeight + chimneyH - 0.22,
      spec.chimneyOffset.z,
    );
    const worldChimney = localChimney.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY).add(cg.position);

    // Diegetic unlit icy-blue floating beacon above chimney so objectives are unmistakable
    const beacon = new THREE.Group();
    beacon.position.copy(localChimney).add(new THREE.Vector3(0, 1.85, 0));
    const diamond = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0x9de6ff, transparent: true, opacity: 0.9 }),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.75, 0.055, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x70d0ff, transparent: true, opacity: 0.72 }),
    );
    ring.rotation.x = Math.PI / 2;
    beacon.add(diamond, ring);
    cg.add(beacon);

    // Rising golden thermal updraft column (activates on ignite!)
    const updraftMat = createUpdraftMaterial();
    updraftMat.uniforms.uOpacity!.value = 0;
    const updraftH = 12.5;
    const updraftMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.75, 0.82, updraftH, 16, 1, true),
      updraftMat,
    );
    updraftMesh.position.set(
      spec.chimneyOffset.x,
      spec.wallHeight + chimneyH - 0.2 + updraftH * 0.5,
      spec.chimneyOffset.z,
    );
    updraftMesh.visible = false;
    cg.add(updraftMesh);

    group.add(cg);

    const updraft: UpdraftVolume = {
      x: worldChimney.x,
      z: worldChimney.z,
      baseY: worldChimney.y - 1.2,
      topY: worldChimney.y + updraftH,
      radius: 2.6,
      strength: 18.5,
      active: false,
    };

    cottages.push({
      spec,
      group: cg,
      lit: false,
      chimneyWorldPos: worldChimney,
      updraft,
      updraftMesh,
      updraftMat,
      windowMats,
      beacon,
      snowGlow,
      giftBoxes,
      villager,
      emberDot,
      lightLerp: 0,
    });

    colliders.push({
      id: spec.id,
      x: spec.x,
      z: spec.z,
      halfW: spec.width * 0.5,
      halfD: spec.depth * 0.5,
      rotY: spec.rotY,
      baseY,
      eaveY: baseY + spec.wallHeight,
      peakY: baseY + spec.wallHeight + spec.roofHeight + 0.12,
      hasRoofWalk: true,
    });
  }

  return { cottages, colliders, group };
}

export function buildSpireBells(
  specs: SpireBellSpec[],
  textures: ProceduralTextureSet,
): {
  bells: SpireBellInstance[];
  updrafts: UpdraftVolume[];
  boxColliders: BoxCollider[];
  circleColliders: CircleCollider[];
  group: THREE.Group;
} {
  const group = new THREE.Group();
  const bells: SpireBellInstance[] = [];
  const updrafts: UpdraftVolume[] = [];
  const boxColliders: BoxCollider[] = [];
  const circleColliders: CircleCollider[] = [];

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x5c687e,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.12,
    roughness: 0.85,
  });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xebf3ff, roughness: 0.82 });
  const copperMat = new THREE.MeshStandardMaterial({ color: 0x2f685f, roughness: 0.55, metalness: 0.38 });
  const brassMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brass,
    metalness: 0.86,
    roughness: 0.22,
    emissive: 0x8f560e,
    emissiveIntensity: 0.32,
  });
  const garlandMat = new THREE.MeshStandardMaterial({ color: 0x1f5c41, roughness: 0.86 });
  const clockMat = new THREE.MeshStandardMaterial({
    map: textures.clockFace,
    emissive: 0xffd27a,
    emissiveMap: textures.clockFace,
    emissiveIntensity: 0.85,
    roughness: 0.35,
  });

  for (const spec of specs) {
    const baseY = getTerrainHeight(spec.x, spec.z);
    const bg = new THREE.Group();
    bg.position.set(spec.x, baseY, spec.z);
    bg.rotation.y = spec.rotY;

    let bellLocalY = spec.y - baseY;
    const minuteHands: THREE.Group[] = [];
    const hourHands: THREE.Group[] = [];

    if (spec.kind === 'clocktower') {
      // Grand Nordic Clocktower Belfry rising tall over Town Square
      const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 8.6, 5.6), stoneMat);
      base.position.y = 4.3;
      base.castShadow = true;
      base.receiveShadow = true;
      bg.add(base);

      // Stone plinth trim
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.3, 1.4, 6.3), stoneMat);
      plinth.position.y = 0.2;
      bg.add(plinth);

      // Illuminated clock faces with live animated hands marching toward Midnight!
      const faceGeo = new THREE.CircleGeometry(1.55, 24);
      const handMat = new THREE.MeshBasicMaterial({ color: 0x1c1208 });
      const offsets: Array<[number, number, number]> = [
        [0, 6.3, 2.86],
        [0, 6.3, -2.86],
        [2.86, 6.3, 0],
        [-2.86, 6.3, 0],
      ];
      const rots = [0, Math.PI, Math.PI / 2, -Math.PI / 2];
      offsets.forEach(([fx, fy, fz], idx) => {
        const faceGroup = new THREE.Group();
        faceGroup.position.set(fx, fy, fz);
        faceGroup.rotation.y = rots[idx]!;
        const f = new THREE.Mesh(faceGeo, clockMat);
        faceGroup.add(f);

        const hourPivot = new THREE.Group();
        hourPivot.position.z = 0.04;
        const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.72, 0.04), handMat);
        hBar.position.y = 0.32;
        hourPivot.add(hBar);
        faceGroup.add(hourPivot);
        hourHands.push(hourPivot);

        const minPivot = new THREE.Group();
        minPivot.position.z = 0.06;
        const mBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.06, 0.04), handMat);
        mBar.position.y = 0.48;
        minPivot.add(mBar);
        faceGroup.add(minPivot);
        minuteHands.push(minPivot);

        const pin = new THREE.Mesh(
          new THREE.CircleGeometry(0.1, 10),
          new THREE.MeshBasicMaterial({ color: 0xc9353c }),
        );
        pin.position.z = 0.08;
        faceGroup.add(pin);

        bg.add(faceGroup);
      });

      // Open arched belfry deck
      for (const px of [-2.1, 2.1]) {
        for (const pz of [-2.1, 2.1]) {
          const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 4.4, 0.75), stoneMat);
          pillar.position.set(px, 10.6, pz);
          pillar.castShadow = true;
          bg.add(pillar);
        }
      }
      const cornices = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.5, 6.1), snowMat);
      cornices.position.y = 8.75;
      bg.add(cornices);

      // Tall snowy copper steeple
      const roofBase = new THREE.Mesh(new THREE.ConeGeometry(4.4, 6.5, 4), copperMat);
      roofBase.position.y = 15.8;
      roofBase.rotation.y = Math.PI / 4;
      roofBase.castShadow = true;
      bg.add(roofBase);

      const roofSnow = new THREE.Mesh(new THREE.ConeGeometry(3.4, 4.4, 4), snowMat);
      roofSnow.position.y = 17.0;
      roofSnow.rotation.y = Math.PI / 4;
      bg.add(roofSnow);

      // Finial star
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), brassMat);
      finial.position.y = 19.6;
      bg.add(finial);

      bellLocalY = 10.8;
      boxColliders.push({
        id: spec.id,
        x: spec.x,
        z: spec.z,
        halfW: 2.85,
        halfD: 2.85,
        rotY: spec.rotY,
        baseY,
        eaveY: baseY + 8.75,
        peakY: baseY + 8.75,
        hasRoofWalk: false,
      });
    } else if (spec.kind === 'arch') {
      // Ornate Market Bell Arch draped in pine garlands
      for (const px of [-2.4, 2.4]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(1.0, 6.6, 1.0), stoneMat);
        col.position.set(px, 3.3, 0);
        col.castShadow = true;
        bg.add(col);
        const wp = new THREE.Vector3(px, 0, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY).add(bg.position);
        circleColliders.push({ id: `${spec.id}_p_${px}`, x: wp.x, z: wp.z, radius: 0.62, topY: baseY + 6.6 });
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.85, 1.35), stoneMat);
      beam.position.set(0, 6.6, 0);
      bg.add(beam);
      const beamSnow = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.3, 1.5), snowMat);
      beamSnow.position.set(0, 7.12, 0);
      bg.add(beamSnow);
      const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.14, 8, 16), garlandMat);
      wreath.position.set(0, 6.6, 0.72);
      bg.add(wreath);
      bellLocalY = 5.2;
    } else {
      // Pond Chapel Bell Pavilion
      for (const a of [0, 1, 2, 3]) {
        const ang = (a / 4) * Math.PI * 2 + Math.PI / 4;
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 6.6, 8), stoneMat);
        const lx = Math.cos(ang) * 2.1;
        const lz = Math.sin(ang) * 2.1;
        post.position.set(lx, 3.3, lz);
        post.castShadow = true;
        bg.add(post);
        const wp = new THREE.Vector3(lx, 0, lz).applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY).add(bg.position);
        circleColliders.push({ id: `${spec.id}_c_${a}`, x: wp.x, z: wp.z, radius: 0.36, topY: baseY + 6.6 });
      }
      const dome = new THREE.Mesh(new THREE.ConeGeometry(3.3, 3.6, 8), copperMat);
      dome.position.y = 8.2;
      dome.castShadow = true;
      bg.add(dome);
      const dSnow = new THREE.Mesh(new THREE.ConeGeometry(2.5, 2.5, 8), snowMat);
      dSnow.position.y = 8.95;
      bg.add(dSnow);
      bellLocalY = 5.4;
    }

    // Swinging Brass Great Bell
    const bellPivot = new THREE.Group();
    bellPivot.position.set(0, bellLocalY + 1.0, 0);
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.25, 0.4), stoneMat);
    const bellCup = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.15, 1.65, 16, 1, false), brassMat);
    bellCup.position.y = -0.95;
    bellCup.castShadow = true;
    const bellLip = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.1, 8, 18), brassMat);
    bellLip.rotation.x = Math.PI / 2;
    bellLip.position.y = -1.75;
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), brassMat);
    clapper.position.y = -1.85;
    bellPivot.add(yoke, bellCup, bellLip, clapper);
    bg.add(bellPivot);

    // Subtle rising aura ring marking Great Bell objectives
    const auraMat = new THREE.MeshBasicMaterial({
      color: 0xffd268,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const beacon = new THREE.Group();
    beacon.position.set(0, 1.2, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.12, 8, 36), auraMat);
    ring.rotation.x = Math.PI / 2;
    const crown = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe490 }),
    );
    crown.position.y = bellLocalY + 2.5;
    beacon.add(ring, crown);
    bg.add(beacon);

    const glowLight = new THREE.PointLight(0xffcb6e, 8, 22, 1.4);
    glowLight.position.set(0, bellLocalY, 0);
    bg.add(glowLight);

    // Gentle thermal updraft right near the front of the bell tower so Pip can soar up!
    if (spec.kind === 'clocktower') {
      const mat = createUpdraftMaterial();
      mat.uniforms.uOpacity!.value = 0.5;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.1, 11.5, 16, 1, true), mat);
      col.position.set(0, 5.7, 5.2);
      bg.add(col);
      const uw = new THREE.Vector3(0, 0, 5.2).applyAxisAngle(new THREE.Vector3(0, 1, 0), spec.rotY).add(bg.position);
      updrafts.push({
        x: uw.x,
        z: uw.z,
        baseY: baseY - 0.5,
        topY: baseY + 12.2,
        radius: 2.8,
        strength: 19.5,
        active: true,
      });
    }

    group.add(bg);

    bells.push({
      spec,
      group: bg,
      rung: false,
      bellPivot,
      bellPos: new THREE.Vector3(spec.x, baseY + bellLocalY, spec.z),
      swingVel: 0,
      swingAngle: 0,
      beacon,
      auraMat,
      glowLight,
      minuteHands,
      hourHands,
    });
  }

  return { bells, updrafts, boxColliders, circleColliders, group };
}

export function buildGrandChristmasTree(glowTexture: THREE.CanvasTexture): GrandTreeVisual {
  const group = new THREE.Group();
  const baseY = getTerrainHeight(0, 0);
  group.position.set(0, baseY, 0);

  // Decorative wooden tree base ring
  const fenceMat = new THREE.MeshStandardMaterial({ color: 0x5c3724, roughness: 0.85 });
  const basePad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.25, 24), new THREE.MeshStandardMaterial({ color: 0x3a261e, roughness: 0.9 }));
  basePad.position.y = 0.12;
  group.add(basePad);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.08, 6, 24), fenceMat);
  rail.rotation.x = Math.PI / 2;
  rail.position.y = 0.65;
  group.add(rail);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.62, 2.2, 8), fenceMat);
  trunk.position.y = 1.1;
  trunk.castShadow = true;
  group.add(trunk);

  // Five lush snow-dusted evergreen tiers
  const darkPine = new THREE.MeshStandardMaterial({ color: PALETTE.pineDark, roughness: 0.84 });
  const lightPine = new THREE.MeshStandardMaterial({ color: PALETTE.pineLight, roughness: 0.84 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xeef5ff, roughness: 0.82 });

  const tiers = [
    { y: 2.8, r: 3.5, h: 3.1 },
    { y: 4.9, r: 2.85, h: 2.8 },
    { y: 6.8, r: 2.2, h: 2.5 },
    { y: 8.5, r: 1.55, h: 2.2 },
    { y: 9.9, r: 0.95, h: 1.8 },
  ];
  tiers.forEach((tier, i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(tier.r, tier.h, 10), i % 2 === 0 ? darkPine : lightPine);
    cone.position.y = tier.y;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);

    const snow = new THREE.Mesh(new THREE.ConeGeometry(tier.r * 0.78, tier.h * 0.42, 10), snowMat);
    snow.position.y = tier.y + tier.h * 0.3;
    group.add(snow);
  });

  // Spiral fairy-light bulbs & ornaments that awaken progressively with villageProgress!
  const bulbs: GrandTreeVisual['bulbs'] = [];
  const colors = [0xffcf5a, 0xff5a66, 0x56f0b0, 0xfff0c4, 0x7fd8ff];
  const totalBulbs = 38;
  for (let i = 0; i < totalBulbs; i++) {
    const frac = i / (totalBulbs - 1);
    const y = 1.9 + frac * 8.1;
    const radius = 3.25 * (1 - frac * 0.78) + 0.14;
    const angle = frac * Math.PI * 10.5;
    const col = colors[i % colors.length]!;
    const mat = new THREE.MeshStandardMaterial({
      color: col,
      emissive: col,
      emissiveIntensity: 0.12,
      roughness: 0.25,
      metalness: 0.5,
    });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (i % 3 === 0 ? 0.05 : 0), 8, 8), mat);
    bulb.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    group.add(bulb);
    bulbs.push({ mat, threshold: frac * 0.92, color: col });
  }

  // Wrapped festive gifts circling the tree base
  const giftColors = [0xc9353c, 0x2b7e5f, 0xd99e32, 0x3b6cb8, 0xb84a7c];
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 + 0.2;
    const dist = 1.95 + (i % 2) * 0.65;
    const w = 0.65 + (i % 3) * 0.18;
    const h = 0.5 + ((i + 1) % 3) * 0.2;
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, w),
      new THREE.MeshStandardMaterial({ color: giftColors[i % giftColors.length]!, roughness: 0.62 }),
    );
    box.position.set(Math.cos(a) * dist, h * 0.5 + 0.18, Math.sin(a) * dist);
    box.rotation.y = a * 1.4;
    box.castShadow = true;
    group.add(box);
  }

  // Crowning 3D Bethlehem Star topper
  const starGroup = new THREE.Group();
  starGroup.position.set(0, 11.2, 0);
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffe48e,
    emissive: 0xffc84a,
    emissiveIntensity: 0.6,
    metalness: 0.85,
    roughness: 0.15,
  });
  const s1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), starMat);
  const s2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), starMat);
  s2.rotation.y = Math.PI / 4;
  s2.rotation.z = Math.PI / 4;
  const starHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffe296,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  starHalo.scale.set(3.2, 3.2, 1);
  starGroup.add(s1, s2, starHalo);
  group.add(starGroup);

  const starLight = new THREE.PointLight(0xffcf70, 6, 22, 1.5);
  starLight.position.set(0, 11.4, 0);
  group.add(starLight);

  return {
    group,
    bulbs,
    starGroup,
    starMat,
    starLight,
    update(time: number, progress: number, allComplete: boolean) {
      for (let i = 0; i < bulbs.length; i++) {
        const b = bulbs[i]!;
        const lit = progress >= b.threshold || allComplete;
        const target = lit ? 1.45 + 0.42 * Math.sin(time * 3.8 + i * 0.7) : 0.1;
        b.mat.emissiveIntensity += (target - b.mat.emissiveIntensity) * 0.1;
      }
      starGroup.rotation.y = time * (allComplete ? 1.15 : 0.45);
      const starPower = allComplete ? 3.0 : 0.55 + progress * 1.5;
      starMat.emissiveIntensity = starPower;
      starLight.intensity = 6 + progress * 9 + (allComplete ? 6 : 0);
      starHalo.material.opacity = allComplete ? 0.85 : 0.28 + progress * 0.4;
      const sc = allComplete ? 1.22 + Math.sin(time * 4) * 0.08 : 0.95 + progress * 0.16;
      starGroup.scale.setScalar(sc);
    },
  };
}
