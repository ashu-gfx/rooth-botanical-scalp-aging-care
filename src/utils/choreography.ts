import { CHAPTERS, ChapterId } from '../data/roothData';

export interface Vec3Tuple {
  x: number;
  y: number;
  z: number;
}

export interface ObjectPose {
  pos: Vec3Tuple;
  rot: Vec3Tuple;
  scale: number;
  opacity: number;
}

export interface SceneChoreography {
  progress: number;
  activeChapter: ChapterId;
  topBrandOpacity: number;
  heroWordmarkOpacity: number;
  heroWordmarkY: number;
  bottleStraight: ObjectPose;
  bottleAiry: ObjectPose;
  heroAnise: ObjectPose;
  leftAnise: ObjectPose;
  foregroundAnise: ObjectPose;
  spiceFieldSpread: number;
  spiceFieldOpacity: number;
  cameraZ: number;
  cameraY: number;
}

export interface BagItem {
  productId: string;
  nameJa: string;
  lineLabel: string;
  priceYen: number;
  volume: string;
  liquidHex: string;
  quantity: number;
}

export function clamp01(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

interface PoseKeyframe {
  t: number;
  pos: Vec3Tuple;
  rot: Vec3Tuple;
  scale: number;
  opacity: number;
}

function samplePose(keyframes: readonly PoseKeyframe[], progress: number): ObjectPose {
  const p = clamp01(progress);
  if (p <= keyframes[0].t) {
    const k = keyframes[0];
    return { pos: { ...k.pos }, rot: { ...k.rot }, scale: k.scale, opacity: k.opacity };
  }
  const last = keyframes[keyframes.length - 1];
  if (p >= last.t) {
    return { pos: { ...last.pos }, rot: { ...last.rot }, scale: last.scale, opacity: last.opacity };
  }

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (p >= a.t && p <= b.t) {
      const localT = smoothstep(a.t, b.t, p);
      return {
        pos: {
          x: lerp(a.pos.x, b.pos.x, localT),
          y: lerp(a.pos.y, b.pos.y, localT),
          z: lerp(a.pos.z, b.pos.z, localT),
        },
        rot: {
          x: lerp(a.rot.x, b.rot.x, localT),
          y: lerp(a.rot.y, b.rot.y, localT),
          z: lerp(a.rot.z, b.rot.z, localT),
        },
        scale: lerp(a.scale, b.scale, localT),
        opacity: lerp(a.opacity, b.opacity, localT),
      };
    }
  }
  return { pos: { ...last.pos }, rot: { ...last.rot }, scale: last.scale, opacity: last.opacity };
}

// Primary amber-champagne Straight Shampoo bottle matching video frames 00:00 -> 00:07
const STRAIGHT_KEYS: readonly PoseKeyframe[] = [
  // 00:00 PAGE TOP: softly floating above hero wordmark
  { t: 0.0, pos: { x: -0.45, y: 0.42, z: -0.45 }, rot: { x: 0.04, y: 0.18, z: -0.06 }, scale: 0.82, opacity: 0.72 },
  // 00:01 ABOUT 1: stands upright on the right third
  { t: 0.18, pos: { x: 1.95, y: -0.42, z: 0.15 }, rot: { x: 0.02, y: -0.24, z: 0.02 }, scale: 0.96, opacity: 1.0 },
  // 00:02 ABOUT 2: floats higher and tilts diagonally right-leaning
  { t: 0.36, pos: { x: 1.88, y: -0.05, z: 0.2 }, rot: { x: 0.08, y: -0.14, z: 0.3 }, scale: 0.9, opacity: 1.0 },
  // 00:03-00:05 PRODUCT: left-front tilted bottle of the iconic pair
  { t: 0.54, pos: { x: 0.65, y: -0.24, z: 0.52 }, rot: { x: 0.05, y: -0.12, z: 0.25 }, scale: 0.92, opacity: 1.0 },
  { t: 0.66, pos: { x: 0.68, y: -0.2, z: 0.5 }, rot: { x: 0.06, y: -0.04, z: 0.23 }, scale: 0.92, opacity: 1.0 },
  // 00:06-00:07 SPICE: gracefully exits upward out of viewport
  { t: 0.76, pos: { x: 0.35, y: 4.8, z: -1.8 }, rot: { x: -0.18, y: 0.4, z: 0.52 }, scale: 0.72, opacity: 0.0 },
  { t: 0.88, pos: { x: 0.35, y: 5.1, z: -2.0 }, rot: { x: -0.2, y: 0.45, z: 0.55 }, scale: 0.7, opacity: 0.0 },
  // SHOP closing chapter: returns serenely on the right
  { t: 1.0, pos: { x: 1.65, y: -0.18, z: 0.2 }, rot: { x: 0.04, y: -0.12, z: 0.12 }, scale: 0.88, opacity: 1.0 },
];

// Secondary olive-gold Airy bottle joining in PRODUCT (00:03 -> 00:05)
const AIRY_KEYS: readonly PoseKeyframe[] = [
  { t: 0.0, pos: { x: 0.58, y: 0.52, z: -0.85 }, rot: { x: 0.03, y: -0.16, z: 0.06 }, scale: 0.78, opacity: 0.62 },
  { t: 0.16, pos: { x: 4.8, y: 3.4, z: -2.6 }, rot: { x: -0.1, y: -0.4, z: -0.2 }, scale: 0.7, opacity: 0.0 },
  { t: 0.38, pos: { x: 4.2, y: 3.1, z: -2.0 }, rot: { x: -0.06, y: -0.35, z: -0.25 }, scale: 0.76, opacity: 0.0 },
  // 00:03-00:05 PRODUCT: upper-right companion bottle tilted gently
  { t: 0.54, pos: { x: 1.84, y: 0.48, z: -0.15 }, rot: { x: 0.04, y: -0.16, z: -0.14 }, scale: 0.86, opacity: 1.0 },
  { t: 0.66, pos: { x: 1.82, y: 0.52, z: -0.12 }, rot: { x: 0.05, y: -0.08, z: -0.16 }, scale: 0.86, opacity: 1.0 },
  // 00:06-00:07 SPICE: exits upward
  { t: 0.76, pos: { x: 2.35, y: 5.2, z: -2.2 }, rot: { x: -0.15, y: -0.5, z: -0.45 }, scale: 0.68, opacity: 0.0 },
  { t: 0.88, pos: { x: 2.35, y: 5.4, z: -2.2 }, rot: { x: -0.15, y: -0.5, z: -0.45 }, scale: 0.68, opacity: 0.0 },
  // SHOP closing chapter
  { t: 1.0, pos: { x: 2.68, y: 0.24, z: -0.35 }, rot: { x: 0.04, y: -0.18, z: -0.1 }, scale: 0.82, opacity: 1.0 },
];

// Large hero Star Anise prominent on center-right in SPICE (00:06 -> 00:07)
const HERO_ANISE_KEYS: readonly PoseKeyframe[] = [
  { t: 0.0, pos: { x: 2.35, y: -0.3, z: -1.1 }, rot: { x: 0.4, y: 0.3, z: 0.1 }, scale: 0.38, opacity: 0.45 },
  { t: 0.18, pos: { x: 3.1, y: -0.25, z: 0.55 }, rot: { x: 0.62, y: -0.38, z: 0.2 }, scale: 0.56, opacity: 1.0 },
  { t: 0.36, pos: { x: 2.05, y: -0.2, z: 1.05 }, rot: { x: 0.28, y: 0.15, z: 0.55 }, scale: 0.44, opacity: 1.0 },
  { t: 0.58, pos: { x: 2.9, y: -0.05, z: 0.65 }, rot: { x: 0.55, y: -0.35, z: 0.85 }, scale: 0.52, opacity: 1.0 },
  // 00:06-00:07 SPICE hero framing (matches crisp 8-point silhouette in video)
  { t: 0.79, pos: { x: 1.48, y: 0.26, z: 0.9 }, rot: { x: 0.16, y: -0.1, z: 0.12 }, scale: 0.78, opacity: 1.0 },
  { t: 0.86, pos: { x: 1.44, y: 0.28, z: 0.95 }, rot: { x: 0.2, y: 0.04, z: 0.22 }, scale: 0.8, opacity: 1.0 },
  { t: 1.0, pos: { x: 3.25, y: -0.82, z: 0.55 }, rot: { x: 0.5, y: 0.4, z: 0.6 }, scale: 0.48, opacity: 1.0 },
];

// Secondary medium tilted Star Anise mid-center-left in SPICE (clear of left editorial column!)
const LEFT_ANISE_KEYS: readonly PoseKeyframe[] = [
  { t: 0.0, pos: { x: -2.1, y: 0.45, z: -1.3 }, rot: { x: 0.9, y: 0.4, z: 0.2 }, scale: 0.32, opacity: 0.4 },
  { t: 0.18, pos: { x: 0.52, y: -0.95, z: 0.15 }, rot: { x: 0.3, y: 0.8, z: -0.4 }, scale: 0.34, opacity: 1.0 },
  { t: 0.36, pos: { x: 0.95, y: -0.78, z: 0.7 }, rot: { x: 0.5, y: 0.35, z: 0.2 }, scale: 0.38, opacity: 1.0 },
  { t: 0.58, pos: { x: 2.32, y: -0.22, z: 0.75 }, rot: { x: 0.6, y: -0.2, z: 0.4 }, scale: 0.34, opacity: 1.0 },
  // 00:06-00:07 SPICE tilted silhouette positioned cleanly right of SPICE heading
  { t: 0.79, pos: { x: -0.42, y: 0.18, z: 0.55 }, rot: { x: 0.42, y: 1.02, z: -0.22 }, scale: 0.52, opacity: 1.0 },
  { t: 0.86, pos: { x: -0.38, y: 0.2, z: 0.6 }, rot: { x: 0.38, y: 0.92, z: -0.18 }, scale: 0.54, opacity: 1.0 },
  { t: 1.0, pos: { x: 0.6, y: 1.28, z: 0.35 }, rot: { x: 0.7, y: 0.5, z: 0.1 }, scale: 0.34, opacity: 0.9 },
];

// Subtle Star Anise accent near PRODUCT heading (kept compact and delicate)
const FOREGROUND_ANISE_KEYS: readonly PoseKeyframe[] = [
  { t: 0.0, pos: { x: -2.8, y: -1.9, z: 1.4 }, rot: { x: 0.5, y: 0.2, z: 0.0 }, scale: 0.3, opacity: 0.0 },
  { t: 0.42, pos: { x: -1.8, y: -1.6, z: 1.4 }, rot: { x: 0.6, y: 0.3, z: -0.4 }, scale: 0.32, opacity: 0.0 },
  { t: 0.54, pos: { x: -0.32, y: -0.02, z: 1.35 }, rot: { x: 0.24, y: 0.18, z: 0.18 }, scale: 0.34, opacity: 1.0 },
  { t: 0.64, pos: { x: -0.18, y: 0.04, z: 1.4 }, rot: { x: 0.16, y: -0.1, z: 0.62 }, scale: 0.36, opacity: 1.0 },
  { t: 0.73, pos: { x: 0.25, y: 1.35, z: 1.3 }, rot: { x: 0.5, y: -0.4, z: 1.2 }, scale: 0.28, opacity: 0.0 },
  { t: 1.0, pos: { x: 0.5, y: 2.2, z: 1.3 }, rot: { x: 0.5, y: -0.4, z: 1.2 }, scale: 0.26, opacity: 0.0 },
];

export function getActiveChapter(progress: number): ChapterId {
  const p = clamp01(progress);
  for (const ch of CHAPTERS) {
    if (p >= ch.rangeStart && p < ch.rangeEnd) {
      return ch.id;
    }
  }
  return 'shop';
}

export function computeChoreography(rawProgress: number): SceneChoreography {
  const progress = clamp01(rawProgress);
  const activeChapter = getActiveChapter(progress);

  const topBrandOpacity = smoothstep(0.06, 0.14, progress);
  const heroWordmarkOpacity = 1 - smoothstep(0.03, 0.13, progress);
  const heroWordmarkY = lerp(0, -32, smoothstep(0.0, 0.14, progress));

  const spiceFocus = smoothstep(0.68, 0.79, progress) * (1 - smoothstep(0.89, 0.98, progress));

  return {
    progress,
    activeChapter,
    topBrandOpacity,
    heroWordmarkOpacity,
    heroWordmarkY,
    bottleStraight: samplePose(STRAIGHT_KEYS, progress),
    bottleAiry: samplePose(AIRY_KEYS, progress),
    heroAnise: samplePose(HERO_ANISE_KEYS, progress),
    leftAnise: samplePose(LEFT_ANISE_KEYS, progress),
    foregroundAnise: samplePose(FOREGROUND_ANISE_KEYS, progress),
    spiceFieldSpread: lerp(1.0, 1.32, spiceFocus),
    spiceFieldOpacity: lerp(0.32, 1.0, smoothstep(0.02, 0.16, progress)),
    cameraZ: lerp(7.2, 6.45, spiceFocus),
    cameraY: lerp(0.0, 0.06, spiceFocus),
  };
}

export function addBagItem(items: readonly BagItem[], incoming: Omit<BagItem, 'quantity'>): BagItem[] {
  const existing = items.find((item) => item.productId === incoming.productId);
  if (existing) {
    return items.map((item) =>
      item.productId === incoming.productId ? { ...item, quantity: item.quantity + 1 } : item,
    );
  }
  return [...items, { ...incoming, quantity: 1 }];
}

export function updateBagQuantity(items: readonly BagItem[], productId: string, delta: number): BagItem[] {
  return items
    .map((item) =>
      item.productId === productId ? { ...item, quantity: item.quantity + delta } : item,
    )
    .filter((item) => item.quantity > 0);
}

export function getBagSummary(items: readonly BagItem[]): { totalCount: number; subtotalYen: number } {
  let totalCount = 0;
  let subtotalYen = 0;
  for (const item of items) {
    totalCount += item.quantity;
    subtotalYen += item.priceYen * item.quantity;
  }
  return { totalCount, subtotalYen };
}
