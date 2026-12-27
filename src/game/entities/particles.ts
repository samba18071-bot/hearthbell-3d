import * as THREE from 'three';
import { createResonanceWaveMaterial } from '../shaders.ts';
import type { ProceduralTextureSet } from '../textures.ts';

interface BurstParticle {
  sprite: THREE.Sprite;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  scale0: number;
  scale1: number;
}

interface Shockwave {
  shell: THREE.Mesh;
  ring: THREE.Mesh;
  mat: THREE.ShaderMaterial;
  ringMat: THREE.MeshBasicMaterial;
  life: number;
  maxLife: number;
  maxRadius: number;
}

interface SkyLantern {
  mesh: THREE.Group;
  velY: number;
  driftPhase: number;
  life: number;
}

/**
 * Unified GPU-friendly particle & VFX manager:
 * wrapping 3D snowfall, ember/note bursts, expanding resonance shockwaves,
 * floating Yule sky lanterns, and festive victory fireworks.
 */
export class ParticleSystem {
  public readonly group = new THREE.Group();

  private readonly snowPoints: THREE.Points;
  private readonly snowCount = 900;
  private readonly snowPos: Float32Array;
  private readonly snowSpeeds: Float32Array;

  private readonly bursts: BurstParticle[] = [];
  private readonly waves: Shockwave[] = [];
  private readonly lanterns: SkyLantern[] = [];
  private readonly textures: ProceduralTextureSet;

  constructor(textures: ProceduralTextureSet) {
    this.textures = textures;

    // 1. Parallax 3D snowfall box wrapping smoothly around focus point
    this.snowPos = new Float32Array(this.snowCount * 3);
    this.snowSpeeds = new Float32Array(this.snowCount);
    for (let i = 0; i < this.snowCount; i++) {
      this.snowPos[i * 3] = (Math.random() - 0.5) * 72;
      this.snowPos[i * 3 + 1] = Math.random() * 28;
      this.snowPos[i * 3 + 2] = (Math.random() - 0.5) * 72;
      this.snowSpeeds[i] = 1.6 + Math.random() * 2.2;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(this.snowPos, 3));
    const snowMat = new THREE.PointsMaterial({
      size: 0.44,
      map: textures.snowSprite,
      color: 0xeef5ff,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    this.snowPoints = new THREE.Points(snowGeo, snowMat);
    this.group.add(this.snowPoints);
  }

  public spawnShockwave(x: number, y: number, z: number, maxRadius: number, colorHex = 0xffcf6a): void {
    const mat = createResonanceWaveMaterial();
    mat.uniforms.uColor!.value.setHex(colorHex);
    const shell = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), mat);
    shell.position.set(x, y + 0.9, z);

    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.9,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.86, 1.0, 48), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, y + 0.2, z);

    this.group.add(shell, ring);
    this.waves.push({ shell, ring, mat, ringMat, life: 0, maxLife: 0.72, maxRadius });
  }

  public spawnSparkBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    colorHex: number,
    speed = 5.5,
    kind: 'glow' | 'note' | 'snow' = 'glow',
  ): void {
    const map = kind === 'note' ? this.textures.noteSprite : kind === 'snow' ? this.textures.snowSprite : this.textures.glowSprite;
    for (let i = 0; i < count; i++) {
      const mat = new THREE.SpriteMaterial({
        map,
        color: colorHex,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const sprite = new THREE.Sprite(mat);
      sprite.position.set(x, y, z);
      const a = Math.random() * Math.PI * 2;
      const elev = 0.25 + Math.random() * 1.1;
      const sp = speed * (0.45 + Math.random() * 0.75);
      const vel = new THREE.Vector3(Math.cos(a) * sp, elev * sp, Math.sin(a) * sp);
      this.group.add(sprite);
      this.bursts.push({
        sprite,
        vel,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.6,
        gravity: kind === 'note' ? -1.4 : kind === 'snow' ? 3.2 : 4.2,
        scale0: kind === 'note' ? 0.52 : 0.42,
        scale1: kind === 'note' ? 0.85 : 0.08,
      });
    }
  }

  public spawnFirework(x: number, y: number, z: number): void {
    const palette = [0xffcf6a, 0xff6b8b, 0x56f0b0, 0x8ce2ff, 0xfff3c4];
    const color = palette[Math.floor(Math.random() * palette.length)]!;
    this.spawnSparkBurst(x, y, z, 28, color, 10.5, 'glow');
  }

  public spawnSkyLantern(x: number, y: number, z: number): void {
    const g = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.22, 0.52, 8),
      new THREE.MeshBasicMaterial({ color: 0xffd27a }),
    );
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: this.textures.glowSprite,
        color: 0xffa838,
        transparent: true,
        opacity: 0.7,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(1.6, 1.6, 1);
    g.add(body, halo);
    g.position.set(x, y, z);
    this.group.add(g);
    this.lanterns.push({
      mesh: g,
      velY: 1.5 + Math.random() * 1.1,
      driftPhase: Math.random() * Math.PI * 2,
      life: 0,
    });
  }

  public spawnChimneyEmber(x: number, y: number, z: number): void {
    if (this.bursts.length > 260) return;
    const mat = new THREE.SpriteMaterial({
      map: this.textures.glowSprite,
      color: Math.random() > 0.35 ? 0xffbb55 : 0xffeec2,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(x + (Math.random() - 0.5) * 0.5, y, z + (Math.random() - 0.5) * 0.5);
    this.group.add(sprite);
    this.bursts.push({
      sprite,
      vel: new THREE.Vector3((Math.random() - 0.5) * 0.7, 2.8 + Math.random() * 2.1, (Math.random() - 0.5) * 0.7),
      life: 0,
      maxLife: 1.3 + Math.random() * 0.8,
      gravity: -0.6,
      scale0: 0.34,
      scale1: 0.05,
    });
  }

  public clearTransient(): void {
    for (const b of this.bursts) {
      this.group.remove(b.sprite);
      b.sprite.material.dispose();
    }
    this.bursts.length = 0;

    for (const w of this.waves) {
      this.group.remove(w.shell, w.ring);
      w.shell.geometry.dispose();
      w.ring.geometry.dispose();
      w.mat.dispose();
      w.ringMat.dispose();
    }
    this.waves.length = 0;

    for (const l of this.lanterns) {
      this.group.remove(l.mesh);
    }
    this.lanterns.length = 0;
  }

  public update(
    dt: number,
    time: number,
    focusX: number,
    focusZ: number,
    snowIntensity: number,
    windStrength: number,
  ): void {
    // 1. Update snowfall wrapping around player/camera
    const pos = this.snowPos;
    const mat = this.snowPoints.material as THREE.PointsMaterial;
    mat.opacity = Math.min(0.95, 0.45 + snowIntensity * 0.42);
    const windX = (0.7 + Math.sin(time * 0.4) * 0.6) * windStrength * 4.5;
    const windZ = Math.cos(time * 0.35) * windStrength * 2.5;
    const span = 72;
    const half = span * 0.5;

    for (let i = 0; i < this.snowCount; i++) {
      const idx = i * 3;
      const spd = this.snowSpeeds[i]! * (0.75 + snowIntensity * 0.5);
      pos[idx]! += (windX + Math.sin(time * 1.4 + i) * 0.45) * dt;
      pos[idx + 1]! -= spd * dt;
      pos[idx + 2]! += (windZ + Math.cos(time * 1.2 + i) * 0.35) * dt;

      if (pos[idx + 1]! < -1) pos[idx + 1] = 27;
      if (pos[idx]! - focusX > half) pos[idx]! -= span;
      if (pos[idx]! - focusX < -half) pos[idx]! += span;
      if (pos[idx + 2]! - focusZ > half) pos[idx + 2]! -= span;
      if (pos[idx + 2]! - focusZ < -half) pos[idx + 2]! += span;
    }
    this.snowPoints.geometry.attributes.position!.needsUpdate = true;

    // 2. Update burst particles
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const p = this.bursts[i]!;
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.group.remove(p.sprite);
        p.sprite.material.dispose();
        this.bursts.splice(i, 1);
        continue;
      }
      const t = p.life / p.maxLife;
      p.vel.y -= p.gravity * dt;
      p.sprite.position.addScaledVector(p.vel, dt);
      const sc = p.scale0 + (p.scale1 - p.scale0) * t;
      p.sprite.scale.set(sc, sc, 1);
      p.sprite.material.opacity = (1 - t) * (1 - t * 0.3);
    }

    // 3. Update expanding shockwaves
    for (let i = this.waves.length - 1; i >= 0; i--) {
      const w = this.waves[i]!;
      w.life += dt;
      if (w.life >= w.maxLife) {
        this.group.remove(w.shell, w.ring);
        w.shell.geometry.dispose();
        w.ring.geometry.dispose();
        w.mat.dispose();
        w.ringMat.dispose();
        this.waves.splice(i, 1);
        continue;
      }
      const t = w.life / w.maxLife;
      const eased = 1 - Math.pow(1 - t, 3);
      const r = 0.6 + eased * w.maxRadius;
      w.shell.scale.setScalar(r);
      w.ring.scale.setScalar(r);
      w.mat.uniforms.uAlpha!.value = (1 - t) * 0.85;
      w.mat.uniforms.uTime!.value = time;
      w.ringMat.opacity = (1 - t) * 0.9;
    }

    // 4. Update rising Yule sky lanterns
    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const l = this.lanterns[i]!;
      l.life += dt;
      l.mesh.position.y += l.velY * dt;
      l.mesh.position.x += Math.sin(time * 0.9 + l.driftPhase) * 0.45 * dt;
      if (l.life > 18 || l.mesh.position.y > 46) {
        this.group.remove(l.mesh);
        this.lanterns.splice(i, 1);
      }
    }
  }
}
