import * as THREE from 'three';

export interface ProceduralTextureSet {
  snowAlbedo: THREE.CanvasTexture;
  snowBump: THREE.CanvasTexture;
  cobbleAlbedo: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  timberWall: THREE.CanvasTexture;
  brickWall: THREE.CanvasTexture;
  gingerWall: THREE.CanvasTexture;
  slateWall: THREE.CanvasTexture;
  alpineWall: THREE.CanvasTexture;
  roofShingle: THREE.CanvasTexture;
  candyStripe: THREE.CanvasTexture;
  clockFace: THREE.CanvasTexture;
  windowLit: THREE.CanvasTexture;
  windowDark: THREE.CanvasTexture;
  glowSprite: THREE.CanvasTexture;
  snowSprite: THREE.CanvasTexture;
  noteSprite: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, isColor = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** Deterministic pseudo-random helper so procedural textures never flicker across reloads. */
function hash2(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function createSnowTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const size = 256;
  const [ac, actx] = makeCanvas(size, size);
  const [bc, bctx] = makeCanvas(size, size);

  actx.fillStyle = '#dde9fa';
  actx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, size, size);

  // Soft snow drifts
  for (let i = 0; i < 90; i++) {
    const x = hash2(i, 1.3) * size;
    const y = hash2(i, 7.1) * size;
    const r = 18 + hash2(i, 4.9) * 34;
    const gA = actx.createRadialGradient(x, y, 2, x, y, r);
    const bright = hash2(i, 9.2) > 0.45;
    gA.addColorStop(0, bright ? 'rgba(246, 250, 255, 0.34)' : 'rgba(176, 198, 228, 0.25)');
    gA.addColorStop(1, 'rgba(221, 233, 250, 0)');
    actx.fillStyle = gA;
    actx.beginPath();
    actx.arc(x, y, r, 0, Math.PI * 2);
    actx.fill();

    const gB = bctx.createRadialGradient(x, y, 2, x, y, r);
    gB.addColorStop(0, bright ? 'rgba(220,220,220,0.28)' : 'rgba(65,65,65,0.25)');
    gB.addColorStop(1, 'rgba(128,128,128,0)');
    bctx.fillStyle = gB;
    bctx.beginPath();
    bctx.arc(x, y, r, 0, Math.PI * 2);
    bctx.fill();
  }

  // Tiny crystalline snow glints
  for (let i = 0; i < 420; i++) {
    const x = hash2(i * 2.1, 3.3) * size;
    const y = hash2(i * 1.7, 8.7) * size;
    actx.fillStyle = hash2(i, 2.2) > 0.7 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(205, 224, 248, 0.5)';
    actx.fillRect(x, y, 1.4, 1.4);
  }

  return [configureTexture(ac, 14, 14, true), configureTexture(bc, 14, 14, false)];
}

function createCobbleTextures(): [THREE.CanvasTexture, THREE.CanvasTexture] {
  const size = 256;
  const [ac, actx] = makeCanvas(size, size);
  const [bc, bctx] = makeCanvas(size, size);

  actx.fillStyle = '#334059';
  actx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#242424';
  bctx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 6;
    const offset = (r % 2) * (size / cols / 2);
    const colW = size / cols;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset + 3;
      const y = r * rowH + 3;
      const w = colW - 6;
      const h = rowH - 6;
      const v = hash2(r * 13 + c, c * 7.3);
      const shade = Math.floor(82 + v * 36);
      const snowDust = v > 0.76 ? 18 : 0;
      actx.fillStyle = `rgb(${shade + snowDust}, ${shade + 8 + snowDust}, ${shade + 24 + snowDust})`;
      actx.beginPath();
      actx.roundRect(x, y, w, h, 6);
      actx.fill();

      bctx.fillStyle = `rgb(${Math.floor(175 + v * 55)},${Math.floor(175 + v * 55)},${Math.floor(175 + v * 55)})`;
      bctx.beginPath();
      bctx.roundRect(x, y, w, h, 6);
      bctx.fill();
    }
  }

  // Light frost nestled in mortar seams
  for (let i = 0; i < 200; i++) {
    const x = hash2(i, 5.1) * size;
    const y = hash2(i, 12.7) * size;
    actx.fillStyle = 'rgba(218, 232, 250, 0.25)';
    actx.fillRect(x, y, 2.5, 2.5);
  }

  return [configureTexture(ac, 4, 4, true), configureTexture(bc, 4, 4, false)];
}

function createTimberWall(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  // Warm cream plaster
  ctx.fillStyle = '#e7dcc8';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = `rgba(196, 178, 148, ${0.06 + hash2(i, 2) * 0.08})`;
    ctx.fillRect(hash2(i, 1) * 256, hash2(i, 3) * 256, 18, 10);
  }
  // Half-timber Tudor beams
  ctx.fillStyle = '#4c3022';
  ctx.fillRect(0, 0, 256, 20);
  ctx.fillRect(0, 122, 256, 16);
  ctx.fillRect(0, 236, 256, 20);
  ctx.fillRect(0, 0, 18, 256);
  ctx.fillRect(118, 0, 16, 256);
  ctx.fillRect(238, 0, 18, 256);
  ctx.strokeStyle = '#4c3022';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(14, 126);
  ctx.lineTo(124, 18);
  ctx.moveTo(128, 18);
  ctx.lineTo(240, 126);
  ctx.stroke();
  return configureTexture(c, 1, 1, true);
}

function createBrickWall(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#b9afa4';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 10;
  const cols = 5;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let k = -1; k <= cols; k++) {
      const v = hash2(r * 9 + k, k * 3.1);
      const R = Math.floor(136 + v * 36);
      const G = Math.floor(66 + v * 24);
      const B = Math.floor(54 + v * 18);
      ctx.fillStyle = `rgb(${R},${G},${B})`;
      ctx.fillRect(k * cw + off + 2, r * rh + 2, cw - 4, rh - 4);
    }
  }
  return configureTexture(c, 1, 1, true);
}

function createGingerWall(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#a86438';
  ctx.fillRect(0, 0, 256, 256);
  // Subtle biscuit speckle
  for (let i = 0; i < 240; i++) {
    ctx.fillStyle = hash2(i, 4.4) > 0.5 ? 'rgba(130, 72, 36, 0.25)' : 'rgba(205, 134, 78, 0.2)';
    ctx.fillRect(hash2(i, 1.1) * 256, hash2(i, 6.6) * 256, 5, 4);
  }
  // White scalloped icing border along eaves
  ctx.fillStyle = '#fff5e8';
  ctx.fillRect(0, 0, 256, 18);
  for (let x = 16; x <= 256; x += 32) {
    ctx.beginPath();
    ctx.arc(x, 18, 16, 0, Math.PI);
    ctx.fill();
  }
  // Corner icing stripes
  ctx.fillRect(0, 0, 14, 256);
  ctx.fillRect(242, 0, 14, 256);
  // Subtle trim dots
  ctx.fillStyle = '#e04f4f';
  for (let y = 48; y < 240; y += 44) {
    ctx.beginPath();
    ctx.arc(7, y, 4, 0, Math.PI * 2);
    ctx.arc(249, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  return configureTexture(c, 1, 1, true);
}

function createSlateWall(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#6f7e94';
  ctx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 12; r++) {
    ctx.fillStyle = r % 2 === 0 ? 'rgba(255,255,255,0.04)' : 'rgba(10,16,32,0.07)';
    ctx.fillRect(0, r * 22, 256, 20);
  }
  ctx.fillStyle = '#475469';
  ctx.fillRect(0, 0, 256, 16);
  ctx.fillRect(0, 238, 256, 18);
  // Stone quoins
  ctx.fillStyle = '#9aa8bd';
  for (let y = 18; y < 236; y += 30) {
    ctx.fillRect(0, y, 18, 24);
    ctx.fillRect(238, y, 18, 24);
  }
  return configureTexture(c, 1, 1, true);
}

function createAlpineWall(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#734b34';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 22) {
    const shade = hash2(y, 2.3) * 18 - 9;
    ctx.fillStyle = `rgb(${112 + shade}, ${72 + shade * 0.7}, ${48 + shade * 0.5})`;
    ctx.fillRect(0, y, 256, 20);
    ctx.fillStyle = 'rgba(38, 20, 12, 0.35)';
    ctx.fillRect(0, y + 19, 256, 3);
  }
  // Upper Nordic plaster band
  ctx.fillStyle = '#dfe5ee';
  ctx.fillRect(0, 0, 256, 86);
  ctx.fillStyle = '#3b584d';
  ctx.fillRect(0, 82, 256, 12);
  return configureTexture(c, 1, 1, true);
}

function createRoofShingle(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = '#344157';
  ctx.fillRect(0, 0, 256, 256);
  const rows = 8;
  const cols = 8;
  const rh = 256 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * (cw / 2);
    for (let k = -1; k <= cols; k++) {
      const v = hash2(r * 7 + k, k * 2.9);
      ctx.fillStyle = `rgb(${42 + v * 28}, ${54 + v * 28}, ${74 + v * 34})`;
      ctx.beginPath();
      ctx.roundRect(k * cw + off + 1, r * rh + 1, cw - 2, rh - 2, [0, 0, 10, 10]);
      ctx.fill();
    }
  }
  return configureTexture(c, 2, 2, true);
}

function createCandyStripe(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  ctx.fillStyle = '#f8f2ec';
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = '#c9353c';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 48, 128);
    ctx.lineTo(i - 64, 128);
    ctx.closePath();
    ctx.fill();
  }
  return configureTexture(c, 2, 1, true);
}

function createWindowTexture(lit: boolean): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  if (lit) {
    const grad = ctx.createRadialGradient(64, 72, 10, 64, 64, 78);
    grad.addColorStop(0, '#fff7d1');
    grad.addColorStop(0.55, '#ffb94d');
    grad.addColorStop(1, '#cf6a1c');
    ctx.fillStyle = grad;
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#2a4169');
    grad.addColorStop(1, '#121f3a');
    ctx.fillStyle = grad;
  }
  ctx.fillRect(0, 0, 128, 128);

  if (lit) {
    // Cozy candle silhouette & soft flame
    ctx.fillStyle = '#6f3314';
    ctx.fillRect(58, 86, 12, 34);
    ctx.fillStyle = '#fffbe6';
    ctx.beginPath();
    ctx.ellipse(64, 76, 6, 11, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Soft frost reflection diagonal
    ctx.fillStyle = 'rgba(170, 210, 255, 0.14)';
    ctx.beginPath();
    ctx.moveTo(14, 0);
    ctx.lineTo(44, 0);
    ctx.lineTo(0, 72);
    ctx.lineTo(0, 32);
    ctx.closePath();
    ctx.fill();
  }

  // Mullions & wooden frame
  ctx.strokeStyle = '#362218';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 118, 118);
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(64, 0);
  ctx.lineTo(64, 128);
  ctx.moveTo(0, 64);
  ctx.lineTo(128, 64);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createClockFace(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  const grad = ctx.createRadialGradient(128, 128, 16, 128, 128, 122);
  grad.addColorStop(0, '#fff5d4');
  grad.addColorStop(0.85, '#f2d38a');
  grad.addColorStop(1, '#c9973e');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 120, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#402814';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Hour tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.strokeStyle = '#2c1b0e';
    ctx.lineWidth = i % 3 === 0 ? 7 : 3.5;
    ctx.beginPath();
    ctx.moveTo(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84);
    ctx.lineTo(128 + Math.cos(a) * 102, 128 + Math.sin(a) * 102);
    ctx.stroke();
  }

  // Clock hands frozen right before Midnight (11:55)
  ctx.strokeStyle = '#1f1208';
  ctx.lineCap = 'round';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 - 18, 128 - 52);
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128 - 32, 128 - 76);
  ctx.stroke();

  ctx.fillStyle = '#c9353c';
  ctx.beginPath();
  ctx.arc(128, 128, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGlowSprite(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255, 255, 255, 1)');
  g.addColorStop(0.28, 'rgba(255, 240, 195, 0.85)');
  g.addColorStop(0.6, 'rgba(255, 200, 110, 0.25)');
  g.addColorStop(1, 'rgba(255, 180, 90, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

function createSnowSprite(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 64);
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.55, 'rgba(232,244,255,0.85)');
  g.addColorStop(1, 'rgba(200,225,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function createNoteSprite(): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 64);
  ctx.clearRect(0, 0, 64, 64);
  ctx.fillStyle = '#fff5cf';
  ctx.shadowColor = '#ffae3b';
  ctx.shadowBlur = 10;
  // Eighth note glyph
  ctx.beginPath();
  ctx.ellipse(24, 46, 11, 8, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(31, 14, 5, 32);
  ctx.beginPath();
  ctx.moveTo(32, 14);
  ctx.quadraticCurveTo(52, 18, 48, 34);
  ctx.quadraticCurveTo(44, 24, 34, 24);
  ctx.closePath();
  ctx.fill();
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createProceduralTextures(): ProceduralTextureSet {
  const [snowAlbedo, snowBump] = createSnowTextures();
  const [cobbleAlbedo, cobbleBump] = createCobbleTextures();
  return {
    snowAlbedo,
    snowBump,
    cobbleAlbedo,
    cobbleBump,
    timberWall: createTimberWall(),
    brickWall: createBrickWall(),
    gingerWall: createGingerWall(),
    slateWall: createSlateWall(),
    alpineWall: createAlpineWall(),
    roofShingle: createRoofShingle(),
    candyStripe: createCandyStripe(),
    clockFace: createClockFace(),
    windowLit: createWindowTexture(true),
    windowDark: createWindowTexture(false),
    glowSprite: createGlowSprite(),
    snowSprite: createSnowSprite(),
    noteSprite: createNoteSprite(),
  };
}
