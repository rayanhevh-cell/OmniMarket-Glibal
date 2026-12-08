import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export function detectSoftwareGl(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function createStudioRenderer(isSoftwareGl: boolean): THREE.WebGLRenderer {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.setPixelRatio(
    isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 1.75),
  );
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  return renderer;
}

export function applyStudioEnvironment(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();
  return envTex;
}

export function scheduleNextFrame(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  tickFn: (now: number) => void,
  setTimerId: (id: number) => void,
  setRafId: (id: number) => void,
): void {
  if (!isSoftwareGl) {
    setRafId(window.requestAnimationFrame(tickFn));
    return;
  }
  const gl = renderer.getContext() as WebGL2RenderingContext | null;
  if (!gl || typeof gl.fenceSync !== 'function') {
    setTimerId(window.setTimeout(() => tickFn(performance.now()), 80));
    return;
  }
  const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
  gl.flush();
  const poll = () => {
    const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
    if (status === gl.UNSIGNALED) {
      setTimerId(window.setTimeout(poll, 5));
    } else {
      if (sync) gl.deleteSync(sync);
      setTimerId(window.setTimeout(() => tickFn(performance.now()), 80));
    }
  };
  setTimerId(window.setTimeout(poll, 5));
}

export function createScenicSkyTexture(
  renderer: THREE.WebGLRenderer,
  topHex: string,
  midHex: string,
  horizonHex: string,
  sunHex: string,
  ridgeHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich 3-stop sky gradient
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 512);
  skyGrad.addColorStop(0, topHex);
  skyGrad.addColorStop(0.54, midHex);
  skyGrad.addColorStop(1, horizonHex);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle aurora / nebula sweeps in upper atmosphere
  ctx.save();
  const aurora = ctx.createLinearGradient(0, 80, 1024, 240);
  aurora.addColorStop(0, 'rgba(34,211,238,0)');
  aurora.addColorStop(0.35, 'rgba(34,211,238,0.12)');
  aurora.addColorStop(0.68, 'rgba(232,121,249,0.11)');
  aurora.addColorStop(1, 'rgba(250,204,21,0)');
  ctx.fillStyle = aurora;
  ctx.beginPath();
  ctx.moveTo(0, 130);
  ctx.bezierCurveTo(280, 50, 620, 220, 1024, 110);
  ctx.lineTo(1024, 230);
  ctx.bezierCurveTo(640, 300, 300, 140, 0, 210);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crisp starfield (deterministic pseudo-random positions so clean across biomes)
  for (let i = 0; i < 85; i++) {
    const sx = ((i * 197 + 43) % 1012) + 6;
    const sy = ((i * 89 + 17) % 245) + 8;
    const r = i % 7 === 0 ? 2.1 : i % 3 === 0 ? 1.4 : 0.9;
    ctx.fillStyle = i % 5 === 0 ? sunHex : 'rgba(255,255,255,0.85)';
    ctx.globalAlpha = 0.45 + (i % 5) * 0.11;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Radiant sun/planet atmospheric glow on the horizon right-center
  const sunX = 760;
  const sunY = 235;
  const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 210);
  glow.addColorStop(0, sunHex);
  glow.addColorStop(0.28, `${sunHex}66`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 210, 0, Math.PI * 2);
  ctx.fill();

  // Soft volumetric light shafts
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = sunHex;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(sunX, sunY);
    ctx.lineTo(sunX + i * 165 - 50, 512);
    ctx.lineTo(sunX + i * 165 + 45, 512);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Distant layered mountain & skyline silhouettes along horizon
  ctx.fillStyle = ridgeHex;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.lineTo(0, 380);
  const farPeaks = [
    [90, 320], [185, 368], [280, 295], [390, 355], [510, 305],
    [610, 362], [720, 288], [840, 348], [940, 312], [1024, 356],
  ];
  farPeaks.forEach(([px, py]) => ctx.lineTo(px, py));
  ctx.lineTo(1024, 512);
  ctx.closePath();
  ctx.fill();

  // Second sharper foreground mountain ridge with subtle rim accent
  ctx.globalAlpha = 0.9;
  ctx.fillStyle = topHex;
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.lineTo(0, 418);
  const nearPeaks = [
    [130, 372], [240, 412], [355, 358], [465, 408], [585, 366],
    [695, 410], [815, 356], [935, 398], [1024, 382],
  ];
  nearPeaks.forEach(([px, py]) => ctx.lineTo(px, py));
  ctx.lineTo(1024, 512);
  ctx.closePath();
  ctx.fill();

  // Subtle rim highlight along near mountain crest
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = sunHex;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 418);
  nearPeaks.forEach(([px, py]) => ctx.lineTo(px, py));
  ctx.stroke();
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createTrackGridTexture(
  renderer: THREE.WebGLRenderer,
  baseHex: string,
  lineHex: string,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich armored deck base
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Brushed metallic lane panels
  ctx.fillStyle = 'rgba(255,255,255,0.045)';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(i * 128 + 8, 28, 112, 456);
  }

  // Crisp glowing center direction chevrons
  ctx.strokeStyle = lineHex;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 6;
  for (let x = 64; x < 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x - 24, 214);
    ctx.lineTo(x + 14, 256);
    ctx.lineTo(x - 24, 298);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Precision deck grid seams
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 508);
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  // Hazard edge trim stripes near Z rails
  ctx.fillStyle = lineHex;
  ctx.fillRect(0, 12, 512, 10);
  ctx.fillRect(0, 490, 512, 10);

  // Corner deck rivets
  ctx.fillStyle = 'rgba(255,255,255,0.3)';
  [24, 232, 280, 488].forEach((rx) => {
    [42, 470].forEach((ry) => {
      ctx.beginPath();
      ctx.arc(rx, ry, 4, 0, Math.PI * 2);
      ctx.fill();
    });
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createHazardStripeTexture(
  renderer: THREE.WebGLRenderer,
  primaryHex = '#FACC15',
  darkHex = '#111827',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = darkHex;
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = primaryHex;
  for (let i = -256; i < 512; i += 48) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 24, 0);
    ctx.lineTo(i + 24 - 256, 256);
    ctx.lineTo(i - 256, 256);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createPlatformDeckTexture(
  renderer: THREE.WebGLRenderer,
  mainHex = '#1E293B',
  trimHex = '#38BDF8',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = mainHex;
  ctx.fillRect(0, 0, 256, 256);

  // Metallic bevel panels
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(10, 14, 108, 228);
  ctx.fillRect(138, 14, 108, 228);

  // Diagonal truss accents
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(10, 14);
  ctx.lineTo(118, 242);
  ctx.moveTo(138, 14);
  ctx.lineTo(246, 242);
  ctx.stroke();

  // Top glowing seam
  ctx.fillStyle = trimHex;
  ctx.fillRect(0, 0, 256, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  g.addColorStop(0, 'rgba(0, 0, 0, 0.58)');
  g.addColorStop(0.55, 'rgba(0, 0, 0, 0.24)');
  g.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createLetterCubeTexture(
  char: string,
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 128, 128);
  grad.addColorStop(0, '#0F172A');
  grad.addColorStop(1, '#164E63');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = '#22D3EE';
  ctx.lineWidth = 8;
  ctx.strokeRect(6, 6, 116, 116);

  ctx.fillStyle = '#FDE047';
  ctx.font = 'bold 74px Cairo, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, 64, 68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createStarGeometry(outerR = 0.32, innerR = 0.14, depth = 0.1): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function createHeartGeometry(scale = 0.28): THREE.ExtrudeGeometry {
  const s = scale;
  const shape = new THREE.Shape();
  shape.moveTo(0, -0.95 * s);
  shape.bezierCurveTo(0.85 * s, -0.35 * s, 1.1 * s, 0.55 * s, 0.5 * s, 0.85 * s);
  shape.bezierCurveTo(0.15 * s, 1.0 * s, 0, 0.68 * s, 0, 0.55 * s);
  shape.bezierCurveTo(0, 0.68 * s, -0.15 * s, 1.0 * s, -0.5 * s, 0.85 * s);
  shape.bezierCurveTo(-1.1 * s, 0.55 * s, -0.85 * s, -0.35 * s, 0, -0.95 * s);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function createBoltGeometry(scale = 0.28): THREE.ExtrudeGeometry {
  const s = scale;
  const shape = new THREE.Shape();
  shape.moveTo(0.2 * s, 1.0 * s);
  shape.lineTo(-0.55 * s, 0.02 * s);
  shape.lineTo(-0.02 * s, 0.02 * s);
  shape.lineTo(-0.22 * s, -1.0 * s);
  shape.lineTo(0.55 * s, -0.02 * s);
  shape.lineTo(0.02 * s, -0.02 * s);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function createCactusSkinTexture(
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Rich botanical cactus base gradient
  const baseGrad = ctx.createLinearGradient(0, 0, 0, 256);
  baseGrad.addColorStop(0, '#22C55E');
  baseGrad.addColorStop(0.45, '#15803D');
  baseGrad.addColorStop(1, '#14532D');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 256, 256);

  // 12 vertical anatomical cactus ribs (sunlit ridge + deep furrow shadow)
  const ribCount = 12;
  const ribW = 256 / ribCount;
  for (let i = 0; i < ribCount; i++) {
    const rx = i * ribW;
    const ribGrad = ctx.createLinearGradient(rx, 0, rx + ribW, 0);
    ribGrad.addColorStop(0, 'rgba(5, 46, 22, 0.58)');
    ribGrad.addColorStop(0.28, 'rgba(34, 197, 94, 0.16)');
    ribGrad.addColorStop(0.5, 'rgba(134, 239, 172, 0.32)');
    ribGrad.addColorStop(0.72, 'rgba(34, 197, 94, 0.12)');
    ribGrad.addColorStop(1, 'rgba(5, 46, 22, 0.58)');
    ctx.fillStyle = ribGrad;
    ctx.fillRect(rx, 0, ribW, 256);

    // Areole tufts & crisp star spines vertically along each rib crest
    const ridgeX = rx + ribW * 0.5;
    for (let y = 16; y < 256; y += 32) {
      // Felted tan areole pad
      ctx.fillStyle = '#D6D3D1';
      ctx.beginPath();
      ctx.arc(ridgeX, y, 2.6, 0, Math.PI * 2);
      ctx.fill();

      // Radiating sharp ivory thorns
      ctx.strokeStyle = '#FEF3C7';
      ctx.lineWidth = 1.25;
      for (let a = 0; a < 5; a++) {
        const ang = -Math.PI * 0.8 + a * (Math.PI * 0.4);
        ctx.beginPath();
        ctx.moveTo(ridgeX, y);
        ctx.lineTo(ridgeX + Math.cos(ang) * 7.5, y + Math.sin(ang) * 7.5);
        ctx.stroke();
      }
    }
  }

  // Subtle desert cuticle mottling
  for (let i = 0; i < 120; i++) {
    const px = (i * 73) % 256;
    const py = (i * 137) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.09)';
    ctx.fillRect(px, py, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createDinoScaleTexture(
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Neutral bright base so material color multiplies cleanly across any Dino skin
  ctx.fillStyle = '#E5E7EB';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle organic predator tiger striping / skin folds
  for (let x = 0; x < 256; x += 42) {
    const fold = ctx.createLinearGradient(x, 0, x + 22, 0);
    fold.addColorStop(0, 'rgba(15, 23, 42, 0.24)');
    fold.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
    fold.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = fold;
    ctx.fillRect(x, 0, 22, 256);
  }

  // Sculpted pebbled reptile osteoderm scale grid
  const rowH = 14;
  const colW = 16;
  for (let row = 0; row < 20; row++) {
    const offsetX = row % 2 === 0 ? 0 : colW * 0.5;
    for (let col = -1; col < 18; col++) {
      const cx = col * colW + offsetX;
      const cy = row * rowH;
      const r = 5.4 + ((row * 7 + col * 3) % 3) * 0.55;

      // Dark scale crevice outline
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.beginPath();
      ctx.arc(cx, cy + 1, r, 0, Math.PI * 2);
      ctx.fill();

      // Sunlit rounded scale crown
      const sg = ctx.createRadialGradient(cx - 1.5, cy - 1.5, 0.5, cx, cy, r);
      sg.addColorStop(0, '#FFFFFF');
      sg.addColorStop(0.65, '#D1D5DB');
      sg.addColorStop(1, '#9CA3AF');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.86, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createRockFissureTexture(
  renderer: THREE.WebGLRenderer,
  baseHex = '#57534E',
  veinHex = '#EA580C',
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Granite / basalt mineral grain patches
  for (let i = 0; i < 240; i++) {
    const x = (i * 97 + 19) % 256;
    const y = (i * 53 + 31) % 256;
    const sz = 4 + (i % 9);
    ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, y, sz, sz * 0.8);
  }

  // Glowing or dark jagged rock fractures
  ctx.strokeStyle = veinHex;
  ctx.lineWidth = 3;
  ctx.globalAlpha = 0.72;
  for (let f = 0; f < 6; f++) {
    let fx = (f * 47 + 20) % 256;
    let fy = 0;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    for (let s = 1; s <= 6; s++) {
      fx += ((f + s) % 2 === 0 ? 1 : -1) * (10 + (s * 7) % 18);
      fy = s * 44;
      ctx.lineTo(fx, fy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createMoltenFireTexture(
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // White-hot / blazing orange radial magma base
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 140);
  grad.addColorStop(0, '#FEF9C3');
  grad.addColorStop(0.35, '#F97316');
  grad.addColorStop(0.75, '#DC2626');
  grad.addColorStop(1, '#450A0A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Dark cooled volcanic crust islands
  for (let i = 0; i < 28; i++) {
    const cx = (i * 83 + 29) % 256;
    const cy = (i * 131 + 17) % 256;
    const rx = 10 + (i % 5) * 6;
    const ry = 7 + ((i * 3) % 4) * 5;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(28, 25, 23, 0.72)' : 'rgba(69, 10, 10, 0.65)';
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, (i * 0.7) % Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }

  // Incandescent golden lava fissure veins
  ctx.strokeStyle = '#FDE047';
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.88;
  for (let v = 0; v < 7; v++) {
    let vx = (v * 39 + 12) % 256;
    let vy = 0;
    ctx.beginPath();
    ctx.moveTo(vx, vy);
    for (let s = 1; s <= 6; s++) {
      vx += ((v + s) % 2 === 0 ? 14 : -14) + ((s * 5) % 9);
      vy = s * 44;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createPlasmaEnergyTexture(
  renderer: THREE.WebGLRenderer,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#083344');
  grad.addColorStop(0.5, '#0284C7');
  grad.addColorStop(1, '#6D28D9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Crackling electric plasma arcs
  for (let a = 0; a < 10; a++) {
    ctx.strokeStyle = a % 2 === 0 ? '#67E8F9' : '#F0ABFC';
    ctx.lineWidth = a % 3 === 0 ? 3 : 1.6;
    ctx.globalAlpha = 0.85;
    let px = 0;
    let py = (a * 27 + 14) % 256;
    ctx.beginPath();
    ctx.moveTo(px, py);
    for (let s = 1; s <= 8; s++) {
      px = s * 32;
      py += ((a + s) % 2 === 0 ? 1 : -1) * (10 + (s * 7) % 16);
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.needsUpdate = true;
  return tex;
}

export function createDisplacedRockGeometry(
  radius = 0.5,
  detail = 1,
  roughnessAmp = 0.18,
): THREE.IcosahedronGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, detail);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    // Deterministic spatial wave so shared vertices stay seamless without tears
    const hash =
      Math.sin(vx * 7.3 + vy * 11.7 + vz * 5.9) * 0.5 +
      Math.cos(vx * 13.1 - vy * 4.3 + vz * 9.2) * 0.5;
    const scale = 1 + hash * roughnessAmp;
    pos.setXYZ(i, vx * scale, vy * scale, vz * scale);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function createSawbladeGeometry(
  outerRadius = 0.65,
  teethCount = 12,
  thickness = 0.08,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const rootR = outerRadius * 0.74;
  for (let i = 0; i < teethCount; i++) {
    const a0 = (i / teethCount) * Math.PI * 2;
    const a1 = ((i + 0.48) / teethCount) * Math.PI * 2;
    const a2 = ((i + 0.78) / teethCount) * Math.PI * 2;
    const x0 = Math.cos(a0) * rootR;
    const y0 = Math.sin(a0) * rootR;
    const x1 = Math.cos(a1) * outerRadius;
    const y1 = Math.sin(a1) * outerRadius;
    const x2 = Math.cos(a2) * rootR;
    const y2 = Math.sin(a2) * rootR;
    if (i === 0) shape.moveTo(x0, y0);
    else shape.lineTo(x0, y0);
    shape.lineTo(x1, y1);
    shape.lineTo(x2, y2);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, outerRadius * 0.22, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

export function createWingMembraneGeometry(span = 0.72, chord = 0.34): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.quadraticCurveTo(span * 0.45, chord * 0.38, span, 0.05);
  shape.quadraticCurveTo(span * 0.72, -chord * 0.55, span * 0.55, -chord * 0.32);
  shape.quadraticCurveTo(span * 0.35, -chord * 0.65, span * 0.22, -chord * 0.34);
  shape.quadraticCurveTo(span * 0.1, -chord * 0.58, 0, -chord * 0.28);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.035,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  return geo;
}

export function createTrophyCupGroup(goldMat: THREE.Material, baseMat: THREE.Material, gemMat: THREE.Material): THREE.Group {
  const group = new THREE.Group();

  // Base pedestal
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.16, 16), baseMat);
  plinth.position.y = 0.08;
  group.add(plinth);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 0.42, 14), goldMat);
  stem.position.y = 0.36;
  group.add(stem);

  // Lathe chalice bowl
  const cupPts = [
    new THREE.Vector2(0.08, 0),
    new THREE.Vector2(0.36, 0.12),
    new THREE.Vector2(0.46, 0.48),
    new THREE.Vector2(0.5, 0.56),
    new THREE.Vector2(0.42, 0.56),
    new THREE.Vector2(0.34, 0.2),
    new THREE.Vector2(0.0, 0.12),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(cupPts, 24), goldMat);
  bowl.position.y = 0.55;
  group.add(bowl);

  // Twin curved handles
  const handleGeo = new THREE.TorusGeometry(0.18, 0.038, 10, 20, Math.PI * 1.15);
  const leftHandle = new THREE.Mesh(handleGeo, goldMat);
  leftHandle.position.set(-0.42, 0.88, 0);
  leftHandle.rotation.z = Math.PI * 0.42;
  group.add(leftHandle);

  const rightHandle = new THREE.Mesh(handleGeo, goldMat);
  rightHandle.position.set(0.42, 0.88, 0);
  rightHandle.rotation.z = -Math.PI * 0.58;
  rightHandle.rotation.y = Math.PI;
  group.add(rightHandle);

  // Crown gem floating in cup
  const crownGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), gemMat);
  crownGem.position.y = 1.24;
  group.add(crownGem);

  return group;
}

export function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      if (Array.isArray(mesh.material)) {
        mesh.material.forEach((m) => m.dispose());
      } else {
        mesh.material.dispose();
      }
    }
  });
}
