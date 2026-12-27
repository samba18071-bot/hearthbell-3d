import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { HearthAudio } from './audio.ts';
import { CHAPTERS, getChapterById } from './chapters.ts';
import { BEAT, PALETTE, PHYSICS, SCORING } from './constants.ts';
import {
  createOrnamentInstances,
  createSquallInstances,
  updateOrnaments,
  updateSqualls,
  type OrnamentInstance,
  type SquallInstance,
} from './entities/hazards.ts';
import { ParticleSystem } from './entities/particles.ts';
import { PipCharacter } from './entities/player.ts';
import {
  buildCottages,
  buildGrandChristmasTree,
  buildSpireBells,
  type CottageInstance,
  type GrandTreeVisual,
  type SpireBellInstance,
} from './entities/village.ts';
import { InputController } from './input.ts';
import { createAuroraSkyMaterial } from './shaders.ts';
import { loadSaveData, saveSaveData } from './storage.ts';
import { createProceduralTextures, type ProceduralTextureSet } from './textures.ts';
import type { BoxCollider, ChapterConfig, ChapterId, GamePhase, HudSnapshot, SaveData, UpdraftVolume } from './types.ts';
import { buildWorldEnvironment, resolveWallCollisions, sampleWalkableSurface, type WorldVisuals } from './world.ts';

export class HearthbellEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly onHudUpdate: (snapshot: HudSnapshot) => void;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly composer: EffectComposer;
  private readonly bloomPass: UnrealBloomPass;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly hemiLight: THREE.HemisphereLight;
  private readonly moonLight: THREE.DirectionalLight;
  private readonly warmAmbientFill: THREE.PointLight;

  private readonly textures: ProceduralTextureSet;
  private readonly skyMat: THREE.ShaderMaterial;
  private readonly world: WorldVisuals;
  private readonly grandTree: GrandTreeVisual;
  private readonly pip: PipCharacter;
  private readonly particles: ParticleSystem;
  private readonly audio: HearthAudio;
  private readonly input: InputController;

  private readonly chapterRoot = new THREE.Group();
  private cottages: CottageInstance[] = [];
  private bells: SpireBellInstance[] = [];
  private ornaments: OrnamentInstance[] = [];
  private squalls: SquallInstance[] = [];
  private colliders: BoxCollider[] = [];
  private updrafts: UpdraftVolume[] = [];

  private save: SaveData;
  private chapter: ChapterConfig = CHAPTERS[0]!;
  private phase: GamePhase = 'loading';
  private isTouchDevice = false;

  // Player physics state
  private px = 0;
  private py = 0;
  private pz = 8.0;
  private vx = 0;
  private vy = 0;
  private vz = 0;
  private facingYaw = Math.PI;
  private grounded = true;
  private isGliding = false;
  private isInUpdraft = false;
  private isOnIce = false;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private dashTimer = 0;
  private dashCooldown = 0;
  private bellCooldown = 0;
  private hitCooldown = 0;

  // Camera rig state
  private camYaw = 0;
  private camPitch = 0.34;
  private camPos = new THREE.Vector3(0, 7.5, 19);
  private camLook = new THREE.Vector3(0, 2.2, 2);
  private shakeTimer = 0;
  private shakeMag = 0;

  // Gameplay stats
  private warmth = 100;
  private timeRemainingSec = 175;
  private elapsedSec = 0;
  private score = 0;
  private combo = 0;
  private comboTimer = 0;
  private beatClock = 0;
  private isNewBest = false;
  private fireworkTimer = 0;
  private emberTimer = 0;
  private totalTime = 0;
  private loadingProgress = 0.25;

  // Toast feedback
  private toastText: string | null = null;
  private toastTone: 'gold' | 'ice' | 'rose' = 'gold';
  private toastTimer = 0;

  private rafId: number | null = null;
  private lastFrameMs = 0;
  private hudEmitAccum = 0;
  private disposed = false;

  constructor(canvas: HTMLCanvasElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.canvas = canvas;
    this.onHudUpdate = onHudUpdate;
    this.save = loadSaveData();
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.matchMedia('(pointer: coarse)').matches);

    // 1. Renderer setup with soft shadows & ACES filmic tone mapping
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    // 2. Scene & twilight winter atmosphere fog
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(PALETTE.nightTop);
    this.scene.fog = new THREE.FogExp2(0x16294b, 0.0115);

    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.2, 260);
    this.camera.position.copy(this.camPos);

    // 3. Selective Bloom Post-Processing (gives fairy lights & lantern warm cinema glow)
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(window.innerWidth, window.innerHeight),
      0.38,
      0.55,
      0.86,
    );
    this.composer.addPass(this.bloomPass);

    // 4. Lighting rig: crisp blue moonlight + warm central glow that blooms with village progress
    this.hemiLight = new THREE.HemisphereLight(0x6c94d8, 0x1c2840, 0.92);
    this.scene.add(this.hemiLight);

    this.moonLight = new THREE.DirectionalLight(0xc2d8ff, 1.35);
    this.moonLight.position.set(28, 42, -24);
    this.moonLight.castShadow = true;
    this.moonLight.shadow.mapSize.set(1024, 1024);
    this.moonLight.shadow.camera.near = 6;
    this.moonLight.shadow.camera.far = 110;
    const sc = 36;
    this.moonLight.shadow.camera.left = -sc;
    this.moonLight.shadow.camera.right = sc;
    this.moonLight.shadow.camera.top = sc;
    this.moonLight.shadow.camera.bottom = -sc;
    this.moonLight.shadow.bias = -0.0005;
    this.scene.add(this.moonLight);

    this.warmAmbientFill = new THREE.PointLight(0xffb55a, 6, 42, 1.2);
    this.warmAmbientFill.position.set(0, 6.5, 4);
    this.scene.add(this.warmAmbientFill);

    // 5. Build procedural textures, sky dome, world environment, grand tree, Pip, particles
    this.textures = createProceduralTextures();
    this.skyMat = createAuroraSkyMaterial();
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(170, 32, 20), this.skyMat);
    this.scene.add(skyDome);

    this.world = buildWorldEnvironment(this.textures);
    this.scene.add(this.world.group);

    this.grandTree = buildGrandChristmasTree(this.textures.glowSprite);
    this.scene.add(this.grandTree.group);

    this.scene.add(this.chapterRoot);

    this.pip = new PipCharacter(this.textures.glowSprite);
    this.scene.add(this.pip.group);
    this.pip.addScarfToScene(this.scene);

    this.particles = new ParticleSystem(this.textures);
    this.scene.add(this.particles.group);

    this.audio = new HearthAudio(this.save.muted);
    this.input = new InputController(this.canvas, {
      onPauseToggle: () => this.togglePause(),
      onMuteToggle: () => this.toggleMute(),
      onRestart: () => this.startChapter(this.chapter.id),
      onFirstGesture: () => this.audio.unlock(),
    });

    // Load default chapter into live background scene right away!
    this.loadChapterGeometry(this.chapter);
    this.loadingProgress = 1;
    this.phase = 'title';

    window.addEventListener('resize', this.onResize);
    this.emitHud();
    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public getInputController(): InputController {
    return this.input;
  }

  public startChapter(id: ChapterId): void {
    this.audio.unlock();
    this.chapter = getChapterById(id);
    this.loadChapterGeometry(this.chapter);
    this.particles.clearTransient();

    this.px = 0;
    this.pz = 8.4;
    this.py = 0.05;
    this.vx = 0;
    this.vy = 0;
    this.vz = 0;
    this.facingYaw = Math.PI;
    this.camYaw = 0;
    this.camPitch = 0.34;
    this.pip.group.position.set(this.px, this.py, this.pz);
    this.pip.resetScarf(this.px, this.py, this.pz);

    this.warmth = 100;
    this.timeRemainingSec = this.chapter.timeLimitSec;
    this.elapsedSec = 0;
    this.score = 0;
    this.combo = 0;
    this.comboTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.bellCooldown = 0;
    this.hitCooldown = 0;
    this.isNewBest = false;
    this.fireworkTimer = 0;

    this.phase = 'playing';
    this.input.setGameplayActive(true);
    this.showToast(
      this.chapter.isPeaceful
        ? 'Peaceful Yule — ring bells & ride updrafts freely!'
        : `Awaken all hearths & ring ${this.chapter.bells.length > 1 ? 'the Great Bells' : 'the Midnight Belfry'}!`,
      'gold',
      3.8,
    );
    this.emitHud();
  }

  public returnToTitle(): void {
    this.phase = 'title';
    this.input.setGameplayActive(false);
    this.toastText = null;
    this.emitHud();
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      this.input.setGameplayActive(false);
      this.emitHud();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      this.input.setGameplayActive(true);
      this.emitHud();
    }
  }

  public toggleMute(): void {
    const muted = this.audio.toggleMute();
    this.save.muted = muted;
    saveSaveData(this.save);
    this.emitHud();
  }

  public triggerBellAction(): void {
    if (this.phase === 'playing') this.input.triggerTouchRing();
  }

  public triggerDashAction(): void {
    if (this.phase === 'playing') this.input.triggerTouchDash();
  }

  public launchCelebrationFirework(): void {
    const a = Math.random() * Math.PI * 2;
    const dist = 6 + Math.random() * 14;
    this.particles.spawnFirework(Math.cos(a) * dist, 15 + Math.random() * 8, Math.sin(a) * dist);
  }

  private loadChapterGeometry(cfg: ChapterConfig): void {
    while (this.chapterRoot.children.length > 0) {
      this.chapterRoot.remove(this.chapterRoot.children[0]!);
    }

    const builtCottages = buildCottages(cfg.cottages, this.textures);
    this.cottages = builtCottages.cottages;
    this.colliders = builtCottages.colliders;
    this.chapterRoot.add(builtCottages.group);

    const builtBells = buildSpireBells(cfg.bells, this.textures);
    this.bells = builtBells.bells;
    this.chapterRoot.add(builtBells.group);

    this.updrafts = [
      ...this.cottages.map((c) => c.updraft),
      ...builtBells.updrafts,
    ];

    this.ornaments = createOrnamentInstances(cfg.ornaments, this.textures.glowSprite);
    for (const o of this.ornaments) this.chapterRoot.add(o.group);

    this.squalls = createSquallInstances(cfg.squalls);
    for (const sq of this.squalls) this.chapterRoot.add(sq.group);

    // Pre-light cottages in Peaceful Yule mode so it immediately sparkles!
    if (cfg.isPeaceful) {
      for (const c of this.cottages) {
        c.lit = true;
        c.lightLerp = 1;
        c.updraft.active = true;
        c.updraftMesh.visible = true;
        c.beacon.visible = false;
        c.giftBoxes.scale.setScalar(1);
        c.emberDot.color.setHex(0xffb44c);
      }
      for (const b of this.bells) {
        b.rung = true;
        b.beacon.visible = false;
      }
    }

    this.skyMat.uniforms.uHueShift!.value = cfg.auroraHueShift;
  }

  private showToast(text: string, tone: 'gold' | 'ice' | 'rose', duration = 2.4): void {
    this.toastText = text;
    this.toastTone = tone;
    this.toastTimer = duration;
  }

  private triggerShake(magnitude: number, duration = 0.28): void {
    this.shakeMag = Math.max(this.shakeMag, magnitude);
    this.shakeTimer = Math.max(this.shakeTimer, duration);
  }

  private getBeatState(): { pulse: number; inWindow: boolean } {
    const beatSec = 60 / BEAT.bpm;
    const phase = (this.beatClock % beatSec) / beatSec; // 0..1
    const distFromBeat = Math.min(phase, 1 - phase);
    const pulse = Math.pow(Math.max(0, 1 - distFromBeat * 2.8), 2);
    return { pulse, inWindow: distFromBeat <= BEAT.windowFrac };
  }

  private getVillageProgress(): number {
    const hearthsLit = this.cottages.filter((c) => c.lit).length;
    const bellsRung = this.bells.filter((b) => b.rung).length;
    const total = Math.max(1, this.cottages.length + this.bells.length);
    return (hearthsLit + bellsRung) / total;
  }

  private performBellRing(): void {
    const beat = this.getBeatState();
    const chorus = this.combo >= BEAT.chorusThreshold;
    const radius =
      (chorus ? PHYSICS.bellChorusRadius : PHYSICS.bellBaseRadius) +
      (beat.inWindow ? PHYSICS.bellBeatBonus : 0);

    this.bellCooldown = PHYSICS.bellCooldown;
    this.pip.triggerRing();
    this.audio.playBellRing(this.combo, beat.inWindow);
    this.particles.spawnShockwave(this.px, this.py, this.pz, radius, chorus ? 0xffe484 : beat.inWindow ? 0xffcf6a : 0xf4c375);

    let hitSomething = false;

    // 1. Ignite unlit cottages within harmonic radius
    for (const c of this.cottages) {
      if (c.lit) continue;
      const dist = Math.hypot(this.px - c.spec.x, this.pz - c.spec.z);
      if (dist <= radius + 1.8) {
        c.lit = true;
        c.updraft.active = true;
        c.updraftMesh.visible = true;
        c.beacon.visible = false;
        c.emberDot.color.setHex(0xffb44c);
        hitSomething = true;

        this.combo++;
        this.comboTimer = BEAT.comboWindowSec;
        const mult = 1 + Math.min(5, this.combo - 1) * 0.25;
        const beatMult = beat.inWindow ? SCORING.beatBonusMultiplier : 1;
        this.score += Math.round(SCORING.hearthBase * mult * beatMult);
        this.warmth = Math.min(100, this.warmth + 14);

        this.audio.playHearthIgnite(this.combo);
        this.particles.spawnSparkBurst(c.chimneyWorldPos.x, c.chimneyWorldPos.y + 0.4, c.chimneyWorldPos.z, 18, 0xffcc60, 6.2, 'glow');
        this.particles.spawnSparkBurst(c.spec.x, c.group.position.y + 3.2, c.spec.z, beat.inWindow ? 9 : 5, 0xfff0b0, 4.4, 'note');
        this.particles.spawnSkyLantern(c.chimneyWorldPos.x, c.chimneyWorldPos.y + 1.0, c.chimneyWorldPos.z);

        const litCount = this.cottages.filter((x) => x.lit).length;
        this.showToast(
          beat.inWindow
            ? `Harmony Hearth x${this.combo}! (${litCount}/${this.cottages.length})`
            : `Hearth Awakened! (${litCount}/${this.cottages.length})`,
          'gold',
          1.9,
        );
      }
    }

    // 2. Toll Great Spire Bells within generous horizontal + vertical reach
    for (const b of this.bells) {
      if (b.rung && !this.chapter.isPeaceful) continue;
      const horizDist = Math.hypot(this.px - b.spec.x, this.pz - b.spec.z);
      const vertDist = Math.abs(this.py + 1.2 - b.bellPos.y);
      if (horizDist <= radius + 3.6 && vertDist <= 14.5) {
        b.swingVel = (Math.random() > 0.5 ? 1 : -1) * 5.2;
        this.particles.spawnShockwave(b.bellPos.x, b.bellPos.y - 1.2, b.bellPos.z, 24, 0xffe484);
        this.audio.playGreatBellToll();
        this.triggerShake(0.32, 0.45);
        this.particles.spawnFirework(b.bellPos.x, b.bellPos.y + 6.5, b.bellPos.z);

        if (!b.rung) {
          b.rung = true;
          b.beacon.visible = false;
          hitSomething = true;
          this.combo += 2;
          this.comboTimer = BEAT.comboWindowSec;
          this.score += Math.round(SCORING.greatBellBase * (beat.inWindow ? 1.25 : 1));
          this.warmth = Math.min(100, this.warmth + 28);
          this.showToast(`${b.spec.label} Tolls!`, 'gold', 2.8);
          for (let i = 0; i < 4; i++) {
            this.particles.spawnSkyLantern(
              b.spec.x + (Math.random() - 0.5) * 6,
              b.bellPos.y + 2,
              b.spec.z + (Math.random() - 0.5) * 6,
            );
          }
        }
      }
    }

    // 3. Dispel whimsical Frost Squalls inside harmonic wave!
    for (const sq of this.squalls) {
      if (sq.dispelledTimer > 0) continue;
      const d = Math.hypot(this.px - sq.x, this.pz - sq.z);
      if (d <= radius + sq.spec.radius * 0.5) {
        sq.dispelledTimer = 11.0;
        hitSomething = true;
        this.score += SCORING.squallDispel;
        this.warmth = Math.min(100, this.warmth + 8);
        this.audio.playSquallDispel();
        this.particles.spawnSparkBurst(sq.x, sq.y + 1.5, sq.z, 20, 0xb8ecff, 6.4, 'snow');
        this.showToast('Frost Squall Cleared! +150', 'ice', 1.6);
      }
    }

    // Peaceful Yule firework delight when ringing near the tree
    if (this.chapter.isPeaceful && Math.hypot(this.px, this.pz) < 12) {
      this.launchCelebrationFirework();
      this.particles.spawnSkyLantern(this.px, this.py + 2.5, this.pz);
    }

    if (hitSomething) {
      this.triggerShake(0.14, 0.18);
      this.checkVictory();
    }
  }

  private checkVictory(): void {
    if (this.chapter.isPeaceful || this.phase !== 'playing') return;
    const allHearths = this.cottages.every((c) => c.lit);
    const allBells = this.bells.every((b) => b.rung);
    if (!allHearths || !allBells) return;

    // Bonus scoring!
    this.score += Math.round(
      this.timeRemainingSec * SCORING.timeBonusPerSec +
      this.warmth * SCORING.warmthBonusPerUnit,
    );

    const prevBest = this.save.bestScores[this.chapter.id] ?? 0;
    this.isNewBest = this.score > prevBest;
    if (this.isNewBest) this.save.bestScores[this.chapter.id] = this.score;

    const prevTime = this.save.bestTimes[this.chapter.id];
    if (prevTime === undefined || this.elapsedSec < prevTime) {
      this.save.bestTimes[this.chapter.id] = Math.round(this.elapsedSec);
    }
    saveSaveData(this.save);

    this.phase = 'victory';
    this.input.setGameplayActive(false);
    this.audio.playVictoryFanfare();
    this.triggerShake(0.35, 0.55);

    // Grand Christmas Midnight celebration!
    for (let i = 0; i < 6; i++) {
      this.particles.spawnSkyLantern((Math.random() - 0.5) * 14, 4 + Math.random() * 4, (Math.random() - 0.5) * 14);
    }
    this.particles.spawnFirework(0, 18, -2);
    this.particles.spawnFirework(-9, 16, 4);
    this.particles.spawnFirework(9, 17, -6);
    this.emitHud();
  }

  private updateGameplay(dt: number): void {
    const inp = this.input.consume();

    this.elapsedSec += dt;
    this.beatClock += dt;
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.bellCooldown = Math.max(0, this.bellCooldown - dt);
    this.hitCooldown = Math.max(0, this.hitCooldown - dt);
    this.comboTimer = Math.max(0, this.comboTimer - dt);
    if (this.comboTimer <= 0) this.combo = 0;

    if (!this.chapter.isPeaceful) {
      this.timeRemainingSec = Math.max(0, this.timeRemainingSec - dt);
      const chorusShield = this.combo >= BEAT.chorusThreshold ? 0.5 : 1.0;
      this.warmth = Math.max(0, this.warmth - this.chapter.warmthDrainPerSec * chorusShield * dt);

      if (this.warmth <= 0 || this.timeRemainingSec <= 0) {
        this.phase = 'dimmed';
        this.input.setGameplayActive(false);
        this.emitHud();
        return;
      }
    }

    // Camera yaw/pitch manual adjustments
    this.camYaw += inp.cameraYawDelta;
    this.camPitch = Math.max(0.16, Math.min(0.82, this.camPitch + inp.cameraPitchDelta));

    // Camera-relative horizontal movement
    const forwardX = -Math.sin(this.camYaw);
    const forwardZ = -Math.cos(this.camYaw);
    const rightX = Math.cos(this.camYaw);
    const rightZ = -Math.sin(this.camYaw);

    const wishX = forwardX * -inp.moveZ + rightX * inp.moveX;
    const wishZ = forwardZ * -inp.moveZ + rightZ * inp.moveX;
    const wishLen = Math.hypot(wishX, wishZ);
    const nx = wishLen > 0.01 ? wishX / wishLen : 0;
    const nz = wishLen > 0.01 ? wishZ / wishLen : 0;

    if (wishLen > 0.1) {
      const targetYaw = Math.atan2(nx, nz);
      let delta = targetYaw - this.facingYaw;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.facingYaw += delta * Math.min(1, dt * 11);
    }

    // Starlight Dash!
    if (inp.dashPressed && this.dashCooldown <= 0) {
      this.dashTimer = PHYSICS.dashDuration;
      this.dashCooldown = PHYSICS.dashCooldown;
      const dx = wishLen > 0.1 ? nx : Math.sin(this.facingYaw);
      const dz = wishLen > 0.1 ? nz : Math.cos(this.facingYaw);
      this.vx = dx * PHYSICS.dashSpeed;
      this.vz = dz * PHYSICS.dashSpeed;
      this.vy = Math.max(this.vy, 1.8);
      this.audio.playSleighDash();
      this.particles.spawnSparkBurst(this.px, this.py + 0.9, this.pz, 10, 0xffe492, 4.2, 'glow');
    }

    // Ring Hearthbell!
    if (inp.ringPressed && this.bellCooldown <= 0) {
      this.performBellRing();
    }

    // Jump buffering & coyote time
    if (inp.jumpPressed) this.jumpBufferTimer = PHYSICS.jumpBuffer;
    else this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

    if (this.grounded) this.coyoteTimer = PHYSICS.coyoteTime;
    else this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.vy = PHYSICS.jumpSpeed;
      this.grounded = false;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.audio.playJump();
      this.particles.spawnSparkBurst(this.px, this.py + 0.2, this.pz, 6, 0xe8f4ff, 2.8, 'snow');
    }

    // Thermal updraft lift check
    this.isInUpdraft = false;
    for (const up of this.updrafts) {
      if (!up.active) continue;
      if (
        Math.hypot(this.px - up.x, this.pz - up.z) <= up.radius &&
        this.py >= up.baseY &&
        this.py <= up.topY
      ) {
        this.isInUpdraft = true;
        this.vy = Math.min(13.2, this.vy + up.strength * dt * 2.1);
        this.grounded = false;
        this.warmth = Math.min(100, this.warmth + dt * 6);
        break;
      }
    }

    // Horizontal velocity update (with crisp snow feel vs smooth skating on the frozen pond!)
    if (this.dashTimer > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
    } else {
      const targetSpd = this.isGliding ? PHYSICS.glideSpeed : this.isOnIce ? PHYSICS.moveSpeed * 1.24 : PHYSICS.moveSpeed;
      const accel = this.isOnIce ? PHYSICS.iceFriction : this.grounded ? PHYSICS.groundAccel : PHYSICS.airAccel;
      this.vx += (nx * targetSpd - this.vx) * Math.min(1, dt * accel);
      this.vz += (nz * targetSpd - this.vz) * Math.min(1, dt * accel);
    }

    // Gravity + Scarf-Kite Gliding
    this.isGliding = !this.grounded && inp.jumpHeld && (this.vy < 0.8 || this.isInUpdraft);
    if (!this.isInUpdraft) {
      const grav = this.isGliding ? PHYSICS.glideGravity : PHYSICS.gravity;
      this.vy -= grav * dt;
      if (this.isGliding && this.vy < PHYSICS.glideMaxFall) {
        this.vy = PHYSICS.glideMaxFall;
      }
    }

    // Integrate & resolve collisions
    this.px += this.vx * dt;
    this.pz += this.vz * dt;
    this.py += this.vy * dt;

    // Gentle valley mountain boundary clamp
    const rad = Math.hypot(this.px, this.pz);
    if (rad > PHYSICS.worldRadius) {
      const k = PHYSICS.worldRadius / rad;
      this.px *= k;
      this.pz *= k;
    }

    const pushed = resolveWallCollisions(this.px, this.pz, this.py, PHYSICS.playerRadius, this.colliders);
    this.px = pushed.x;
    this.pz = pushed.z;

    const surface = sampleWalkableSurface(this.px, this.pz, this.py, this.colliders);
    this.isOnIce = surface.onIce && this.py <= surface.height + 0.16;

    if (this.py <= surface.height) {
      this.py = surface.height;
      if (this.vy < 0) this.vy = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
    }

    // Collect Star Ornaments
    for (const o of this.ornaments) {
      if (o.collected) continue;
      if (Math.hypot(this.px - o.spec.x, this.pz - o.spec.z) < 1.65 && Math.abs(this.py + 0.9 - o.group.position.y) < 1.9) {
        o.collected = true;
        o.group.visible = false;
        this.score += SCORING.ornamentBase;
        this.warmth = Math.min(100, this.warmth + 10);
        this.audio.playOrnamentSparkle();
        this.particles.spawnSparkBurst(o.spec.x, o.group.position.y, o.spec.z, 16, 0xffe484, 5.2, 'glow');
        this.showToast('Star Ornament Found! +175', 'gold', 1.7);
      }
    }

    // Frost Squall collision (playful non-violent nudge + chill flicker)
    if (!this.chapter.isPeaceful && this.hitCooldown <= 0 && this.dashTimer <= 0) {
      for (const sq of this.squalls) {
        if (sq.dispelledTimer > 0) continue;
        const dx = this.px - sq.x;
        const dz = this.pz - sq.z;
        const dist = Math.hypot(dx, dz);
        if (dist < sq.spec.radius * 0.72 && this.py < sq.y + 3.4) {
          this.hitCooldown = 1.15;
          this.warmth = Math.max(0, this.warmth - 9);
          this.combo = 0;
          const pushX = dist > 0.05 ? dx / dist : 1;
          const pushZ = dist > 0.05 ? dz / dist : 0;
          this.vx = pushX * 11.5;
          this.vz = pushZ * 11.5;
          this.vy = 4.6;
          this.pip.triggerChillFlash();
          this.audio.playFrostNudge();
          this.triggerShake(0.22, 0.25);
          this.showToast('Chilly Gust! Ring Bell to Dispel', 'rose', 2.0);
          break;
        }
      }
    }

    this.audio.updateBeat(dt, true);
  }

  private updateWorldVisuals(dt: number): void {
    const progress = this.getVillageProgress();
    const isTitle = this.phase === 'title';
    const allComplete = this.phase === 'victory' || this.chapter.isPeaceful;

    this.audio.setVillageProgress(progress);
    this.skyMat.uniforms.uTime!.value = this.totalTime;
    this.skyMat.uniforms.uProgress!.value = isTitle ? 0.62 : progress;
    this.world.update(this.totalTime, isTitle ? 0.72 : progress);
    this.grandTree.update(this.totalTime, isTitle ? 0.85 : progress, allComplete || isTitle);

    // Warm up lighting across the whole village as hearths awaken!
    this.hemiLight.intensity = 0.94 + (isTitle ? 0.28 : progress * 0.42);
    this.warmAmbientFill.intensity = 8 + (isTitle ? 12 : progress * 16);
    this.bloomPass.strength = 0.42 + (isTitle ? 0.12 : progress * 0.14) + (allComplete ? 0.08 : 0);

    // Animate cottages
    this.emberTimer += dt;
    const emitEmber = this.emberTimer > 0.18;
    if (emitEmber) this.emberTimer = 0;

    for (let idx = 0; idx < this.cottages.length; idx++) {
      const c = this.cottages[idx]!;
      // On the Title Screen panorama, softly illuminate every cottage window & snow glow for breathtaking warmth-vs-twilight contrast!
      const titleWarm = isTitle && idx % 2 === 0;
      const target = c.lit || titleWarm ? 1 : 0;
      c.lightLerp += (target - c.lightLerp) * Math.min(1, dt * 3.5);
      for (const wm of c.windowMats) {
        wm.emissiveIntensity = c.lightLerp * (1.85 + Math.sin(this.totalTime * 3.1 + c.spec.x) * 0.12);
      }
      (c.snowGlow.material as THREE.MeshBasicMaterial).opacity = c.lightLerp * 0.52;
      c.updraftMat.uniforms.uTime!.value = this.totalTime;
      c.updraftMat.uniforms.uOpacity!.value = c.lit ? c.lightLerp * 0.56 : 0;

      // Hide floating objective diamonds on the pure Title Screen panorama
      c.beacon.visible = !c.lit && !isTitle;

      if (c.lit) {
        const gs = c.giftBoxes.scale.x;
        if (gs < 1) {
          c.giftBoxes.scale.setScalar(Math.min(1, gs + dt * 3.5));
        }
        if (emitEmber && Math.random() > 0.45) {
          this.particles.spawnChimneyEmber(c.chimneyWorldPos.x, c.chimneyWorldPos.y, c.chimneyWorldPos.z);
        }
      } else if (!isTitle) {
        c.beacon.rotation.y = this.totalTime * 1.4;
        c.beacon.position.y =
          c.spec.wallHeight + c.spec.roofHeight + 3.05 + Math.sin(this.totalTime * 2.5 + c.spec.x) * 0.28;
      } else if (titleWarm && emitEmber && Math.random() > 0.72) {
        this.particles.spawnChimneyEmber(c.chimneyWorldPos.x, c.chimneyWorldPos.y, c.chimneyWorldPos.z);
      }
    }

    // Animate swinging Great Spire Bells
    for (const b of this.bells) {
      // Damped harmonic pendulum swing
      b.swingVel += -b.swingAngle * 14 * dt;
      b.swingVel *= Math.pow(0.28, dt);
      b.swingAngle += b.swingVel * dt;
      b.bellPivot.rotation.z = b.swingAngle;

      b.beacon.visible = !b.rung && !isTitle;
      if (!b.rung && !isTitle) {
        b.beacon.rotation.y = this.totalTime * 0.9;
        b.auraMat.opacity = 0.4 + Math.sin(this.totalTime * 2.8) * 0.18;
      }
      b.glowLight.intensity = b.rung || isTitle ? 18 : 8 + Math.sin(this.totalTime * 2.2) * 2;
    }

    updateOrnaments(this.ornaments, this.totalTime);
    updateSqualls(this.squalls, dt, this.totalTime);

    // Update Pip visual rig
    const surface = sampleWalkableSurface(this.px, this.pz, this.py, this.colliders);
    this.pip.group.position.set(this.px, this.py, this.pz);
    this.pip.group.rotation.y = this.facingYaw;
    this.pip.update(
      dt,
      this.totalTime,
      Math.hypot(this.vx, this.vz),
      this.grounded,
      this.isGliding,
      this.warmth,
      this.combo >= BEAT.chorusThreshold,
      surface.height,
    );

    // Celebration fireworks during Victory!
    if (this.phase === 'victory') {
      this.fireworkTimer += dt;
      if (this.fireworkTimer > 1.35) {
        this.fireworkTimer = 0;
        this.launchCelebrationFirework();
      }
    }

    this.particles.update(
      dt,
      this.totalTime,
      this.px,
      this.pz,
      this.chapter.snowIntensity,
      this.chapter.windStrength,
    );

    if (this.toastTimer > 0) {
      this.toastTimer = Math.max(0, this.toastTimer - dt);
      if (this.toastTimer === 0) this.toastText = null;
    }
  }

  private updateCamera(dt: number): void {
    if (this.phase === 'title') {
      // Movie-poster establishing orbit framing Tree, Belfry, Bridge & Aurora cleanly above cottages
      const orbit = Math.sin(this.totalTime * 0.14) * 0.38 + 0.14;
      const dist = 31.0;
      this.camPos.set(Math.sin(orbit) * dist, 12.6 + Math.sin(this.totalTime * 0.25) * 0.6, Math.cos(orbit) * dist + 1.5);
      this.camLook.set(0, 6.2, -5.5);
    } else if (this.phase === 'victory') {
      const orbit = this.totalTime * 0.24;
      this.camPos.set(Math.sin(orbit) * 24, 12.2, Math.cos(orbit) * 24);
      this.camLook.set(0, 5.2, -2);
    } else {
      const dist = 11.4;
      const desiredX = this.px + Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist;
      const desiredY = Math.max(1.8, this.py + 2.3 + Math.sin(this.camPitch) * dist);
      const desiredZ = this.pz + Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist;

      const smooth = Math.min(1, dt * 6.5);
      this.camPos.lerp(new THREE.Vector3(desiredX, desiredY, desiredZ), smooth);
      this.camLook.lerp(new THREE.Vector3(this.px, this.py + 1.65, this.pz), Math.min(1, dt * 8.5));
    }

    let shakeX = 0;
    let shakeY = 0;
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      shakeX = (Math.random() - 0.5) * this.shakeMag;
      shakeY = (Math.random() - 0.5) * this.shakeMag;
    } else {
      this.shakeMag = 0;
    }

    this.camera.position.set(this.camPos.x + shakeX, this.camPos.y + shakeY, this.camPos.z);
    this.camera.lookAt(this.camLook);
  }

  private findNearestObjective(): { bearingDeg: number; dist: number; label: string } {
    let bestDist = Infinity;
    let bestX = 0;
    let bestZ = -24.5;
    let label = 'All Lit!';

    for (const c of this.cottages) {
      if (c.lit) continue;
      const d = Math.hypot(c.spec.x - this.px, c.spec.z - this.pz);
      if (d < bestDist) {
        bestDist = d;
        bestX = c.spec.x;
        bestZ = c.spec.z;
        label = 'Hearth';
      }
    }
    for (const b of this.bells) {
      if (b.rung) continue;
      const d = Math.hypot(b.spec.x - this.px, b.spec.z - this.pz);
      if (d < bestDist * 0.9) {
        bestDist = d;
        bestX = b.spec.x;
        bestZ = b.spec.z;
        label = b.spec.label;
      }
    }

    if (!Number.isFinite(bestDist)) return { bearingDeg: 0, dist: 0, label: 'Town Tree' };

    const worldAngle = Math.atan2(bestX - this.px, bestZ - this.pz);
    const camForwardAngle = Math.atan2(-Math.sin(this.camYaw), -Math.cos(this.camYaw));
    let rel = worldAngle - camForwardAngle;
    while (rel > Math.PI) rel -= Math.PI * 2;
    while (rel < -Math.PI) rel += Math.PI * 2;
    return {
      bearingDeg: -(rel * 180) / Math.PI,
      dist: Math.round(bestDist),
      label,
    };
  }

  private emitHud(): void {
    const beat = this.getBeatState();
    const nearest = this.findNearestObjective();
    const hearthsLit = this.cottages.filter((c) => c.lit).length;
    const bellsRung = this.bells.filter((b) => b.rung).length;
    const ornamentsFound = this.ornaments.filter((o) => o.collected).length;

    const progress = this.getVillageProgress();
    const snapshot: HudSnapshot = {
      phase: this.phase,
      chapter: this.chapter,
      hearthsLit,
      hearthsTotal: this.cottages.length,
      bellsRung,
      bellsTotal: this.bells.length,
      ornamentsFound,
      ornamentsTotal: this.ornaments.length,
      warmth: Math.round(this.warmth),
      timeRemainingSec: this.timeRemainingSec,
      elapsedSec: this.elapsedSec,
      score: this.score,
      combo: this.combo,
      comboTimerFrac: Math.max(0, Math.min(1, this.comboTimer / BEAT.comboWindowSec)),
      beatPulse: beat.pulse,
      inBeatWindow: beat.inWindow,
      isGliding: this.isGliding,
      isInUpdraft: this.isInUpdraft,
      isOnIce: this.isOnIce,
      dashCooldownFrac: 1 - this.dashCooldown / PHYSICS.dashCooldown,
      bellCooldownFrac: 1 - this.bellCooldown / PHYSICS.bellCooldown,
      villageProgress: progress,
      targetBearingDeg: nearest.bearingDeg,
      targetDistance: nearest.dist,
      targetLabel: nearest.label,
      toastText: this.toastText,
      toastTone: this.toastTone,
      muted: this.audio.isMuted(),
      bestScore: this.save.bestScores[this.chapter.id] ?? 0,
      unlockedChapters: this.save.unlockedChapters,
      isTouchDevice: this.isTouchDevice,
      isNewBest: this.isNewBest,
      progressLabel: `${Math.round(progress * 100)}%`,
      loadingProgress: this.loadingProgress,
    };
    this.onHudUpdate(snapshot);
  }

  private readonly loop = (nowMs: number): void => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const rawDt = (nowMs - this.lastFrameMs) / 1000;
    this.lastFrameMs = nowMs;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (this.phase !== 'paused') {
      this.totalTime += dt;
      if (this.phase === 'playing') {
        this.updateGameplay(dt);
      }
      this.updateWorldVisuals(dt);
      this.updateCamera(dt);
    }

    this.composer.render();

    this.hudEmitAccum += dt;
    if (this.hudEmitAccum >= 0.065) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }
  };

  private readonly onResize = (): void => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.bloomPass.setSize(w, h);
  };

  public dispose(): void {
    this.disposed = true;
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.onResize);
    this.input.dispose();
    this.renderer.dispose();
  }
}
