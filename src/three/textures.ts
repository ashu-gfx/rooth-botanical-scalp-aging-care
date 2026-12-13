import * as THREE from 'three';

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface LabelVariantConfig {
  category: 'SHAMPOO' | 'TREATMENT';
  line: 'STRAIGHT' | 'AIRY';
  scent: string;
  volume: string;
  accentColor: string;
}

export function createBottleLabelTexture(
  config: LabelVariantConfig,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const width = 1024;
  const height = 768;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return new THREE.CanvasTexture(canvas);
  }

  ctx.clearRect(0, 0, width, height);

  // Subtle apothecary front face centered at u = 0.5 (x = 512)
  const cx = width * 0.5;
  const ink = '#211c16';
  const softInk = '#3d352a';

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Iconic wide-tracked ROOTH wordmark matching reference video 00:01 - 00:05
  ctx.fillStyle = ink;
  ctx.font = '500 72px "Outfit", "Helvetica Neue", Arial, sans-serif';
  const letters = ['R', 'O', 'O', 'T', 'H'];
  const spacing = 58;
  const startX = cx - ((letters.length - 1) * spacing) / 2;
  letters.forEach((ch, idx) => {
    ctx.fillText(ch, startX + idx * spacing, 208);
  });

  // Delicate subtitle block right beneath ROOTH
  ctx.fillStyle = softInk;
  ctx.font = '400 15px "Outfit", Arial, sans-serif';
  ctx.fillText('BOTANICAL SCALP SERUM', cx, 290);

  ctx.font = '500 19px "Outfit", Arial, sans-serif';
  ctx.fillText(config.category, cx, 322);

  ctx.fillStyle = 'rgba(42, 36, 29, 0.78)';
  ctx.font = '400 13px "Outfit", Arial, sans-serif';
  ctx.fillText(config.scent, cx, 358);

  // Signature small apothecary variant emblem box (matching video 00:04)
  const boxW = 132;
  const boxH = 42;
  const boxX = cx - boxW / 2;
  const boxY = 478;

  ctx.fillStyle = config.accentColor;
  ctx.globalAlpha = 0.34;
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.globalAlpha = 1;

  ctx.strokeStyle = 'rgba(33, 28, 22, 0.62)';
  ctx.lineWidth = 1.6;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = ink;
  ctx.font = '500 17px "Outfit", Arial, sans-serif';
  ctx.fillText(config.line, cx, boxY + boxH / 2 + 0.5);

  ctx.fillStyle = 'rgba(33, 28, 22, 0.65)';
  ctx.font = '400 12px "Outfit", Arial, sans-serif';
  ctx.fillText('by BOTANIST', cx, 558);
  ctx.font = '400 11px "Outfit", Arial, sans-serif';
  ctx.fillText(config.volume, cx, 584);

  // Subtle back-side English apothecary ingredient lines
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(33, 28, 22, 0.3)';
  ctx.font = '400 10px "Outfit", sans-serif';
  const backLines = [
    'ROOTH BOTANICAL SCALP SERUM',
    config.category === 'SHAMPOO' ? 'CLEANSING SHAMPOO' : 'SCALP TREATMENT',
    'MOISTURE SPICE SERUM BLEND',
    'MADE IN JAPAN',
  ];
  backLines.forEach((line, i) => {
    ctx.fillText(line, 56, 250 + i * 24);
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = Math.min(8, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}

/**
 * Creates a luminous vertical + horizontal optical refraction gradient
 * simulating sunlit translucent golden serum inside thick cylindrical glass.
 */
export function createLiquidGradientTexture(
  topHex: string,
  midHex: string,
  bottomHex: string,
  edgeHex: string,
): THREE.CanvasTexture {
  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    // Rich vertical sunlit serum falloff (clearer glow at top-mid, deeper honey refraction at base)
    const vGrad = ctx.createLinearGradient(0, 0, 0, height);
    vGrad.addColorStop(0.0, topHex);
    vGrad.addColorStop(0.18, midHex);
    vGrad.addColorStop(0.76, midHex);
    vGrad.addColorStop(0.94, bottomHex);
    vGrad.addColorStop(1.0, edgeHex);
    ctx.fillStyle = vGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle cylindrical edge absorption bands (around u=0.25 and u=0.75)
    const hGrad = ctx.createLinearGradient(0, 0, width, 0);
    hGrad.addColorStop(0.0, 'rgba(255,250,235,0.12)');
    hGrad.addColorStop(0.24, 'rgba(130,98,35,0.22)');
    hGrad.addColorStop(0.42, 'rgba(255,252,238,0.28)');
    hGrad.addColorStop(0.56, 'rgba(255,248,225,0.16)');
    hGrad.addColorStop(0.76, 'rgba(120,92,32,0.24)');
    hGrad.addColorStop(1.0, 'rgba(255,250,235,0.12)');
    ctx.fillStyle = hGrad;
    ctx.fillRect(0, 0, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Softbox vertical glossy glass reflection strip for authentic studio cosmetics highlights.
 */
export function createGlassSpecularTexture(): THREE.CanvasTexture {
  const width = 512;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, width, height);

    // Primary sharp left studio softbox strip
    const leftGrad = ctx.createLinearGradient(width * 0.28, 0, width * 0.39, 0);
    leftGrad.addColorStop(0, 'rgba(255,255,252,0)');
    leftGrad.addColorStop(0.35, 'rgba(255,254,248,0.68)');
    leftGrad.addColorStop(0.55, 'rgba(255,255,252,0.28)');
    leftGrad.addColorStop(1, 'rgba(255,255,252,0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(width * 0.28, 12, width * 0.11, height - 24);

    // Secondary soft right rim highlight
    const rightGrad = ctx.createLinearGradient(width * 0.62, 0, width * 0.71, 0);
    rightGrad.addColorStop(0, 'rgba(255,255,250,0)');
    rightGrad.addColorStop(0.5, 'rgba(255,253,245,0.52)');
    rightGrad.addColorStop(1, 'rgba(255,255,250,0)');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(width * 0.62, 16, width * 0.09, height - 32);

    // Hairline far rim reflection
    const rimGrad = ctx.createLinearGradient(width * 0.21, 0, width * 0.25, 0);
    rimGrad.addColorStop(0, 'rgba(255,255,255,0)');
    rimGrad.addColorStop(0.5, 'rgba(255,253,246,0.42)');
    rimGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rimGrad;
    ctx.fillRect(width * 0.21, 18, width * 0.04, height - 36);

    // Soft vertical fade at top & bottom of highlight band
    ctx.globalCompositeOperation = 'destination-in';
    const maskGrad = ctx.createLinearGradient(0, 0, 0, height);
    maskGrad.addColorStop(0, 'rgba(0,0,0,0)');
    maskGrad.addColorStop(0.12, 'rgba(0,0,0,1)');
    maskGrad.addColorStop(0.88, 'rgba(0,0,0,1)');
    maskGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = maskGrad;
    ctx.fillRect(0, 0, width, height);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createOrganicBumpTexture(seed = 42): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const rng = mulberry32(seed);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, size, size);

    for (let i = 0; i < 620; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const len = 10 + rng() * 44;
      const lum = Math.floor(72 + rng() * 112);
      ctx.strokeStyle = `rgba(${lum},${lum},${lum},0.28)`;
      ctx.lineWidth = 0.7 + rng() * 1.9;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rng() - 0.5) * 16, y + len);
      ctx.stroke();
    }

    for (let i = 0; i < 1100; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const r = 0.5 + rng() * 2.2;
      const lum = Math.floor(48 + rng() * 150);
      ctx.fillStyle = `rgba(${lum},${lum},${lum},0.22)`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

export function createCardamomStripeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const width = 256;
  const height = 256;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const rng = mulberry32(107);
    const baseGrad = ctx.createLinearGradient(0, 0, 0, height);
    baseGrad.addColorStop(0, '#463f20');
    baseGrad.addColorStop(0.14, '#5a6b29');
    baseGrad.addColorStop(0.5, '#6c7f33');
    baseGrad.addColorStop(0.86, '#556527');
    baseGrad.addColorStop(1, '#3b341a');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, width, height);

    for (let x = 0; x < width; x += 4) {
      const bright = x % 8 === 0;
      ctx.fillStyle = bright
        ? `rgba(188, 202, 114, ${0.22 + rng() * 0.14})`
        : `rgba(38, 45, 16, ${0.26 + rng() * 0.15})`;
      ctx.fillRect(x, 0, 2, height);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = Math.min(4, maxAnisotropy);
  texture.needsUpdate = true;
  return texture;
}
