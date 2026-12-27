import * as THREE from 'three';
import type { OrnamentSpec, SquallSpec } from '../types.ts';
import { getTerrainHeight } from '../world.ts';

export interface OrnamentInstance {
  spec: OrnamentSpec;
  group: THREE.Group;
  collected: boolean;
  baseY: number;
}

export interface SquallInstance {
  spec: SquallSpec;
  group: THREE.Group;
  x: number;
  y: number;
  z: number;
  dispelledTimer: number; // > 0 means temporarily burst into snowflakes
  outerRing: THREE.Mesh;
  innerCore: THREE.Mesh;
  orbitDots: THREE.Group;
}

const ORNAMENT_COLORS: Record<OrnamentSpec['hue'], number> = {
  gold: 0xffd15c,
  crimson: 0xff5a66,
  emerald: 0x4ee8a8,
  ice: 0x8ce2ff,
};

export function createOrnamentInstances(
  specs: OrnamentSpec[],
  glowTexture: THREE.CanvasTexture,
): OrnamentInstance[] {
  return specs.map((spec) => {
    const group = new THREE.Group();
    group.position.set(spec.x, spec.y, spec.z);
    const col = ORNAMENT_COLORS[spec.hue];

    const ball = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.42, 1),
      new THREE.MeshStandardMaterial({
        color: col,
        emissive: col,
        emissiveIntensity: 1.05,
        roughness: 0.18,
        metalness: 0.72,
      }),
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.64, 0.045, 8, 22),
      new THREE.MeshBasicMaterial({ color: 0xfff0c4, transparent: true, opacity: 0.78 }),
    );
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.14, 0.14, 6),
      new THREE.MeshStandardMaterial({ color: 0xebb149, metalness: 0.85, roughness: 0.25 }),
    );
    cap.position.y = 0.44;

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: col,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(2.1, 2.1, 1);

    group.add(ball, ring, cap, halo);

    return { spec, group, collected: false, baseY: spec.y };
  });
}

export function createSquallInstances(specs: SquallSpec[]): SquallInstance[] {
  return specs.map((spec) => {
    const group = new THREE.Group();
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(spec.radius * 0.68, 0.14, 8, 28),
      new THREE.MeshBasicMaterial({
        color: 0x8fd7ff,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    outerRing.rotation.x = Math.PI / 2;

    const innerCore = new THREE.Mesh(
      new THREE.CylinderGeometry(spec.radius * 0.36, spec.radius * 0.62, 3.4, 14, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x73c2ff,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    innerCore.position.y = 1.65;

    const orbitDots = new THREE.Group();
    const shardMat = new THREE.MeshBasicMaterial({ color: 0xe2f4ff });
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const r = spec.radius * (0.45 + (i % 3) * 0.16);
      const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), shardMat);
      shard.position.set(Math.cos(a) * r, 0.6 + (i % 4) * 0.65, Math.sin(a) * r);
      orbitDots.add(shard);
    }

    group.add(outerRing, innerCore, orbitDots);

    const startX = spec.x + Math.cos(spec.phase) * spec.orbitRadius;
    const startZ = spec.z + Math.sin(spec.phase) * spec.orbitRadius;
    const startY = Math.max(-0.2, getTerrainHeight(startX, startZ));
    group.position.set(startX, startY, startZ);

    return {
      spec,
      group,
      x: startX,
      y: startY,
      z: startZ,
      dispelledTimer: 0,
      outerRing,
      innerCore,
      orbitDots,
    };
  });
}

export function updateOrnaments(list: OrnamentInstance[], time: number): void {
  for (const item of list) {
    if (item.collected) continue;
    item.group.position.y = item.baseY + Math.sin(time * 2.5 + item.spec.x) * 0.24;
    item.group.rotation.y = time * 1.4 + item.spec.z * 0.2;
  }
}

export function updateSqualls(list: SquallInstance[], dt: number, time: number): void {
  for (const sq of list) {
    if (sq.dispelledTimer > 0) {
      sq.dispelledTimer = Math.max(0, sq.dispelledTimer - dt);
      sq.group.visible = false;
      continue;
    }
    sq.group.visible = true;
    const angle = sq.spec.phase + time * sq.spec.speed;
    sq.x = sq.spec.x + Math.cos(angle) * sq.spec.orbitRadius;
    sq.z = sq.spec.z + Math.sin(angle) * sq.spec.orbitRadius;
    sq.y = Math.max(-0.25, getTerrainHeight(sq.x, sq.z));
    sq.group.position.set(sq.x, sq.y, sq.z);

    sq.outerRing.position.y = 0.45 + Math.sin(time * 3.0 + sq.spec.phase) * 0.14;
    sq.orbitDots.rotation.y = time * 3.4;
    sq.innerCore.rotation.y = -time * 2.0;
  }
}
