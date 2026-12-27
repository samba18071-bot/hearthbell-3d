import * as THREE from 'three';
import { PALETTE } from '../constants.ts';

/**
 * Pip, the Brass-Lantern Bellkeeper.
 * Stylized wooden-toy aesthetic with crimson wool cloak, bobble hat,
 * dynamic spring-trail scarf ribbon, glowing brass storm lantern, and swinging handbell.
 */
export class PipCharacter {
  public readonly group = new THREE.Group();
  public readonly shadowMesh: THREE.Mesh;
  public readonly lanternLight: THREE.PointLight;
  public readonly lanternCoreMat: THREE.MeshStandardMaterial;

  private readonly bodyRig = new THREE.Group();
  private readonly cloak: THREE.Mesh;
  private readonly leftLeg: THREE.Mesh;
  private readonly rightLeg: THREE.Mesh;
  private readonly bellArm = new THREE.Group();
  private readonly lanternArm = new THREE.Group();
  private readonly bobble: THREE.Mesh;

  // Dynamic scarf segments in world space
  private readonly scarfCount = 7;
  private readonly scarfNodes: THREE.Mesh[] = [];
  private readonly scarfPositions: THREE.Vector3[] = [];
  private readonly scarfAnchor = new THREE.Object3D();

  private walkPhase = 0;
  private ringAnim = 0;
  private hitFlash = 0;

  constructor(glowTexture: THREE.CanvasTexture) {
    const cloakMat = new THREE.MeshStandardMaterial({
      color: PALETTE.crimson,
      roughness: 0.78,
      metalness: 0.04,
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xf7efe4,
      roughness: 0.9,
    });
    const skinMat = new THREE.MeshStandardMaterial({
      color: 0xf5d4bd,
      roughness: 0.65,
    });
    const bootMat = new THREE.MeshStandardMaterial({
      color: 0x3b2419,
      roughness: 0.75,
    });
    const brassMat = new THREE.MeshStandardMaterial({
      color: PALETTE.brass,
      roughness: 0.25,
      metalness: 0.85,
      emissive: 0x5c3605,
      emissiveIntensity: 0.25,
    });

    this.group.add(this.bodyRig);

    // Legs / boots
    this.leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 4, 8), bootMat);
    this.leftLeg.position.set(-0.16, 0.22, 0);
    this.leftLeg.castShadow = true;
    this.rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.2, 4, 8), bootMat);
    this.rightLeg.position.set(0.16, 0.22, 0);
    this.rightLeg.castShadow = true;
    this.bodyRig.add(this.leftLeg, this.rightLeg);

    // Crimson wool cloak body
    this.cloak = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.05, 14), cloakMat);
    this.cloak.position.y = 0.72;
    this.cloak.castShadow = true;
    this.bodyRig.add(this.cloak);

    // Fluffy white hem & collar trim
    const hem = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.075, 8, 18), trimMat);
    hem.rotation.x = Math.PI / 2;
    hem.position.y = 0.26;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.075, 8, 16), trimMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.15;
    this.bodyRig.add(hem, collar);

    // Scarf anchor behind neck
    this.scarfAnchor.position.set(0, 1.14, -0.22);
    this.bodyRig.add(this.scarfAnchor);

    // Head
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 14), skinMat);
    head.position.y = 1.42;
    head.castShadow = true;
    this.bodyRig.add(head);

    // Rosy cheeks & button eyes
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1d1a1f });
    const cheekMat = new THREE.MeshBasicMaterial({ color: 0xe6888a });
    for (const side of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), eyeMat);
      eye.position.set(side * 0.1, 1.45, 0.245);
      const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), cheekMat);
      cheek.scale.set(1.2, 0.7, 0.5);
      cheek.position.set(side * 0.155, 1.38, 0.23);
      this.bodyRig.add(eye, cheek);
    }

    // Knit winter hat & pom-pom
    const hatBrim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.07, 8, 18), trimMat);
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.position.y = 1.56;
    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.52, 12), cloakMat);
    hatCone.position.set(0, 1.78, -0.07);
    hatCone.rotation.x = -0.32;
    hatCone.castShadow = true;
    this.bobble = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), trimMat);
    this.bobble.position.set(0, 1.98, -0.2);
    this.bodyRig.add(hatBrim, hatCone, this.bobble);

    // Right Arm: Holding Brass Storm Lantern
    this.lanternArm.position.set(0.36, 1.0, 0.08);
    const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 4, 8), cloakMat);
    armR.rotation.x = -0.65;
    armR.position.set(0.04, -0.08, 0.16);
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.11, 6), brassMat);
    lanternCap.position.set(0.06, -0.03, 0.38);
    this.lanternCoreMat = new THREE.MeshStandardMaterial({
      color: 0xfff5cf,
      emissive: 0xffaa30,
      emissiveIntensity: 3.1,
      roughness: 0.1,
    });
    const lanternCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), this.lanternCoreMat);
    lanternCore.position.set(0.06, -0.14, 0.38);
    const lanternBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 6), brassMat);
    lanternBase.position.set(0.06, -0.25, 0.38);

    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffc668,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    halo.scale.set(0.95, 0.95, 1);
    halo.position.set(0.06, -0.14, 0.38);

    this.lanternLight = new THREE.PointLight(0xffb552, 16, 16, 1.5);
    this.lanternLight.position.set(0.06, 0.02, 0.42);
    this.lanternArm.add(armR, lanternCap, lanternCore, lanternBase, halo, this.lanternLight);
    this.bodyRig.add(this.lanternArm);

    // Left Arm: Holding Golden Handbell
    this.bellArm.position.set(-0.36, 1.0, 0.08);
    const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.28, 4, 8), cloakMat);
    armL.rotation.x = -0.5;
    armL.position.set(-0.04, -0.06, 0.15);
    const bellHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.14, 6), bootMat);
    bellHandle.position.set(-0.06, 0.04, 0.32);
    const bellCup = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.18, 12), brassMat);
    bellCup.position.set(-0.06, -0.08, 0.32);
    bellCup.rotation.x = 0.2;
    this.bellArm.add(armL, bellHandle, bellCup);
    this.bodyRig.add(this.bellArm);

    // Grounded contact shadow disc for crisp spatial depth during jumps/glides
    const shadowGeo = new THREE.CircleGeometry(0.55, 20);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x0a1428,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    });
    this.shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);

    // Flowing scarf ribbon segments (added to scene root by engine so they trail naturally!)
    const scarfMat = new THREE.MeshStandardMaterial({
      color: 0xe64949,
      emissive: 0x5c1012,
      emissiveIntensity: 0.25,
      roughness: 0.85,
    });
    const goldEndMat = new THREE.MeshStandardMaterial({
      color: 0xf4c158,
      roughness: 0.6,
    });
    for (let i = 0; i < this.scarfCount; i++) {
      const w = 0.24 - i * 0.015;
      const seg = new THREE.Mesh(
        new THREE.BoxGeometry(w, 0.07, 0.26),
        i === this.scarfCount - 1 ? goldEndMat : scarfMat,
      );
      seg.castShadow = false;
      this.scarfNodes.push(seg);
      this.scarfPositions.push(new THREE.Vector3(0, 1.1, -i * 0.22));
    }
  }

  public addScarfToScene(scene: THREE.Scene): void {
    for (const node of this.scarfNodes) {
      scene.add(node);
    }
    scene.add(this.shadowMesh);
  }

  public resetScarf(x: number, y: number, z: number): void {
    for (let i = 0; i < this.scarfCount; i++) {
      this.scarfPositions[i]!.set(x, y + 1.1, z - i * 0.18);
      this.scarfNodes[i]!.position.copy(this.scarfPositions[i]!);
    }
  }

  public triggerRing(): void {
    this.ringAnim = 1.0;
  }

  public triggerChillFlash(): void {
    this.hitFlash = 1.0;
  }

  public update(
    dt: number,
    time: number,
    horizSpeed: number,
    grounded: boolean,
    gliding: boolean,
    warmth: number,
    chorusActive: boolean,
    groundY: number,
  ): void {
    // Running stride / gliding tilt
    if (grounded && horizSpeed > 0.3) {
      this.walkPhase += dt * (4.5 + horizSpeed * 0.72);
      this.leftLeg.rotation.x = Math.sin(this.walkPhase) * 0.58;
      this.rightLeg.rotation.x = -Math.sin(this.walkPhase) * 0.58;
      this.bodyRig.position.y = Math.abs(Math.sin(this.walkPhase)) * 0.08;
      this.bodyRig.rotation.x = Math.min(0.24, horizSpeed * 0.02);
    } else if (gliding) {
      this.leftLeg.rotation.x = 0.45;
      this.rightLeg.rotation.x = 0.35;
      this.bodyRig.position.y = Math.sin(time * 5.0) * 0.06;
      this.bodyRig.rotation.x = 0.34;
    } else {
      this.leftLeg.rotation.x *= 0.85;
      this.rightLeg.rotation.x *= 0.85;
      this.bodyRig.position.y = Math.sin(time * 2.5) * 0.025;
      this.bodyRig.rotation.x *= 0.85;
    }

    // Flare cloak softly while gliding
    const cloakTarget = gliding ? 1.48 : 1.0;
    this.cloak.scale.x += (cloakTarget - this.cloak.scale.x) * Math.min(1, dt * 8);
    this.cloak.scale.z += (cloakTarget - this.cloak.scale.z) * Math.min(1, dt * 8);

    // Bobble hat bounce
    this.bobble.position.y = 1.98 + Math.sin(this.walkPhase * 2) * 0.03;

    // Handbell ring animation
    if (this.ringAnim > 0) {
      this.ringAnim = Math.max(0, this.ringAnim - dt * 2.8);
      this.bellArm.rotation.x = -Math.sin(this.ringAnim * Math.PI) * 1.15;
      this.bellArm.rotation.z = Math.sin(this.ringAnim * 24) * 0.25 * this.ringAnim;
    } else {
      this.bellArm.rotation.x *= 0.82;
      this.bellArm.rotation.z *= 0.82;
    }

    // Diegetic lantern warmth brightness + frost chill flicker
    const warmthFrac = Math.max(0.18, warmth / 100);
    const flicker = 0.92 + 0.08 * Math.sin(time * 9.3);
    const chorusBoost = chorusActive ? 1.38 : 1.0;
    this.lanternLight.intensity = 16.5 * warmthFrac * flicker * chorusBoost;
    this.lanternCoreMat.emissiveIntensity = 3.0 * warmthFrac * flicker * chorusBoost;

    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt * 3.0);
      this.lanternLight.color.setHex(0x88ccff).lerp(new THREE.Color(0xffb552), 1 - this.hitFlash);
    } else {
      this.lanternLight.color.setHex(chorusActive ? 0xffe494 : 0xffb552);
    }

    // Update contact shadow right on the surface below Pip
    const heightAbove = Math.max(0, this.group.position.y - groundY);
    this.shadowMesh.position.set(this.group.position.x, groundY + 0.04, this.group.position.z);
    const sScale = Math.max(0.35, 1.0 - heightAbove * 0.08);
    this.shadowMesh.scale.setScalar(sScale);
    (this.shadowMesh.material as THREE.MeshBasicMaterial).opacity = Math.max(0.1, 0.42 - heightAbove * 0.03);

    // Update trailing scarf physics in world space
    const anchorWorld = new THREE.Vector3();
    this.scarfAnchor.getWorldPosition(anchorWorld);
    this.scarfPositions[0]!.copy(anchorWorld);

    const windX = Math.sin(time * 1.9) * (gliding ? 1.8 : 0.85);
    const windZ = Math.cos(time * 1.4) * 0.6;
    const segLen = 0.19;

    for (let i = 1; i < this.scarfCount; i++) {
      const prev = this.scarfPositions[i - 1]!;
      const curr = this.scarfPositions[i]!;
      curr.x += windX * dt * (0.4 + i * 0.12);
      curr.z += windZ * dt * (0.3 + i * 0.08);
      curr.y += (gliding ? 0.9 : -0.35 + Math.sin(time * 6 + i * 0.8) * 0.35) * dt;

      const delta = curr.clone().sub(prev);
      const dist = delta.length();
      if (dist > segLen && dist > 0.0001) {
        delta.multiplyScalar(segLen / dist);
        curr.copy(prev).add(delta);
      }
      const node = this.scarfNodes[i]!;
      node.position.copy(curr);
      node.lookAt(prev);
    }
    this.scarfNodes[0]!.position.copy(anchorWorld);
    this.scarfNodes[0]!.rotation.y = this.group.rotation.y;
  }
}
