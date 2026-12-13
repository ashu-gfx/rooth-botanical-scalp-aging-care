import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SpiceKind } from '../data/roothData';
import { computeChoreography, smoothstep } from '../utils/choreography';
import {
  buildCardamomMesh,
  buildCloveMesh,
  buildStarAniseMesh,
  buildTurmericMesh,
  createRoothBottle,
  createSpiceGeometries,
  createSpiceMaterials,
} from '../three/models';
import { createCardamomStripeTexture, createOrganicBumpTexture } from '../three/textures';

interface RoothCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  highlightedSpiceRef: React.MutableRefObject<SpiceKind | null>;
}

interface FloatingSpice {
  mesh: THREE.Object3D;
  kind: SpiceKind;
  basePos: THREE.Vector3;
  baseRot: THREE.Euler;
  baseScale: number;
  bobAmp: number;
  bobSpeed: number;
  rotSpeed: THREE.Vector3;
  phase: number;
  /** True for spices on the left half that gently bloom during SPICE (00:06-00:07) while keeping ABOUT text serene */
  leftFieldOnly: boolean;
}

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

// Curated botanical spice constellation matched to reference video frames 00:01 -> 00:07
const AMBIENT_SPICES: ReadonlyArray<{
  kind: SpiceKind;
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  s: number;
  leftFieldOnly?: boolean;
}> = [
  // Green cardamom pods (distinctive sage-olive silhouettes matching video 00:06 & 00:07)
  { kind: 'cardamom', x: -2.62, y: -0.08, z: 0.12, rx: 0.35, ry: 0.2, rz: 0.56, s: 1.02, leftFieldOnly: true },
  { kind: 'cardamom', x: 2.55, y: -0.78, z: 0.45, rx: -0.25, ry: 0.45, rz: -0.78, s: 0.96 },
  { kind: 'cardamom', x: 3.12, y: -1.08, z: -0.2, rx: 0.2, ry: -0.4, rz: 0.62, s: 0.78 },
  { kind: 'cardamom', x: 2.28, y: -1.45, z: 0.25, rx: 0.55, ry: 0.3, rz: 0.42, s: 0.68 },
  { kind: 'cardamom', x: 2.86, y: 0.88, z: -0.35, rx: -0.48, ry: 0.15, rz: 0.72, s: 0.65 },
  { kind: 'cardamom', x: -0.15, y: -1.32, z: -0.45, rx: 0.2, ry: 0.6, rz: -0.48, s: 0.6 },
  { kind: 'cardamom', x: 0.88, y: 1.48, z: -0.4, rx: 0.7, ry: -0.2, rz: 1.05, s: 0.54 },
  { kind: 'cardamom', x: -3.15, y: 0.72, z: -0.55, rx: -0.3, ry: 0.4, rz: -0.28, s: 0.52, leftFieldOnly: true },

  // Cloves (dark espresso-mahogany buds & stems)
  { kind: 'clove', x: -1.38, y: 0.82, z: 0.28, rx: 0.35, ry: 0.4, rz: -0.52, s: 0.92, leftFieldOnly: true },
  { kind: 'clove', x: -0.48, y: 1.24, z: 0.12, rx: -0.2, ry: 0.8, rz: 0.44, s: 0.88 },
  { kind: 'clove', x: 3.05, y: -0.22, z: 0.38, rx: 0.4, ry: -0.3, rz: 1.15, s: 0.86 },
  { kind: 'clove', x: 1.62, y: -1.04, z: 0.5, rx: 0.25, ry: 0.5, rz: -1.2, s: 0.74 },
  { kind: 'clove', x: 2.74, y: 1.68, z: -0.25, rx: 0.5, ry: 0.2, rz: -0.32, s: 0.78 },
  { kind: 'clove', x: 0.42, y: -1.56, z: 0.2, rx: -0.4, ry: 0.6, rz: 0.88, s: 0.64 },
  { kind: 'clove', x: -2.08, y: -1.28, z: -0.1, rx: 0.6, ry: -0.4, rz: -0.82, s: 0.6, leftFieldOnly: true },
  { kind: 'clove', x: 3.42, y: 0.58, z: -0.4, rx: -0.2, ry: 0.7, rz: 0.62, s: 0.66 },

  // Smaller background star anise accents (right cluster in PRODUCT + scattered in SPICE)
  { kind: 'anise', x: 2.25, y: 1.18, z: -0.25, rx: 0.45, ry: -0.35, rz: 0.3, s: 0.36 },
  { kind: 'anise', x: 1.88, y: -1.16, z: 0.12, rx: 0.32, ry: 0.22, rz: 0.8, s: 0.35 },
  { kind: 'anise', x: 3.48, y: 0.42, z: 0.22, rx: 0.58, ry: -0.42, rz: -0.2, s: 0.46 },
  { kind: 'anise', x: 2.84, y: -1.78, z: -0.3, rx: 0.7, ry: 0.25, rz: 0.5, s: 0.32 },

  // Warm turmeric slices
  { kind: 'turmeric', x: 0.18, y: 0.78, z: -0.78, rx: 0.75, ry: 0.4, rz: 0.2, s: 0.52 },
  { kind: 'turmeric', x: 1.12, y: -0.56, z: -0.55, rx: 0.6, ry: -0.5, rz: 0.7, s: 0.48 },
  { kind: 'turmeric', x: 2.48, y: 0.42, z: -0.65, rx: 1.1, ry: 0.3, rz: -0.4, s: 0.44 },
  { kind: 'turmeric', x: -1.65, y: 1.38, z: -0.8, rx: 0.7, ry: 0.6, rz: 0.1, s: 0.45, leftFieldOnly: true },

  // Peppercorns (delicate pink & dark micro accents)
  { kind: 'pepper', x: 1.02, y: 0.92, z: 0.35, rx: 0.2, ry: 0.3, rz: 0.1, s: 0.58 },
  { kind: 'pepper', x: 2.34, y: -0.22, z: 0.48, rx: 0.5, ry: 0.1, rz: 0.4, s: 0.52 },
  { kind: 'pepper', x: 0.05, y: -0.88, z: 0.28, rx: 0.1, ry: 0.6, rz: 0.2, s: 0.46 },
  { kind: 'pepper', x: 1.52, y: 1.24, z: -0.1, rx: 0.3, ry: 0.4, rz: 0.6, s: 0.54 },
  { kind: 'pepper', x: 3.22, y: -0.65, z: -0.1, rx: 0.4, ry: 0.2, rz: 0.7, s: 0.48 },
  { kind: 'pepper', x: 0.85, y: -1.38, z: -0.2, rx: 0.6, ry: 0.5, rz: 0.3, s: 0.45 },
  { kind: 'pepper', x: -1.25, y: -1.35, z: 0.15, rx: 0.2, ry: 0.1, rz: 0.8, s: 0.42, leftFieldOnly: true },
  { kind: 'pepper', x: 2.08, y: 0.64, z: 0.58, rx: 0.8, ry: 0.3, rz: 0.2, s: 0.42 },
];

export function RoothCanvas({ scrollProgressRef, highlightedSpiceRef }: RoothCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextFailed, setContextFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(
      container.clientWidth || window.innerWidth,
      container.clientHeight || window.innerHeight,
    );
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = false;

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextFailed(true);
    };
    const onContextRestored = () => {
      setContextFailed(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();

    // Studio PMREM reflection map for authentic clearcoat glass & glossy star anise seeds
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(34, width / Math.max(1, height), 0.1, 40);
    camera.position.set(0, 0, 7.2);

    // Warm sunlit botanical studio 3-point rig
    const hemiLight = new THREE.HemisphereLight(0xfff9ed, 0xc3ae89, 1.32);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.35);
    keyLight.position.set(4.5, 6.2, 5.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xeef2f7, 0.85);
    fillLight.position.set(-5.2, 1.8, 3.6);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xfff5de, 1.45);
    rimLight.position.set(0.4, 4.2, -5.5);
    scene.add(rimLight);

    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const bumpMap = createOrganicBumpTexture(42);
    const cardamomStripe = createCardamomStripeTexture(maxAnisotropy);
    const spiceMats = createSpiceMaterials(bumpMap, cardamomStripe);
    const spiceGeos = createSpiceGeometries();

    // Hero Bottle 1: Straight Shampoo (luminous warm champagne honey-amber matching video)
    const bottleStraight = createRoothBottle({
      label: {
        category: 'SHAMPOO',
        line: 'STRAIGHT',
        scent: 'MANDARIN & CLOVE',
        volume: '490mL / 16.5 FL OZ',
        accentColor: '#b88376',
      },
      liquidColor: 0xdcc07a,
      liquidGradient: ['#efe2ba', '#dfc47c', '#c39f49', '#9f7c2e'],
      glassTint: 0xf7eed8,
      baseGlowHex: 0xd5b86e,
      isSoftwareGl,
      maxAnisotropy,
    });
    scene.add(bottleStraight.group);

    // Hero Bottle 2: Airy Treatment (luminous chartreuse olive-gold matching video 00:03-00:05)
    const bottleAiry = createRoothBottle({
      label: {
        category: 'TREATMENT',
        line: 'AIRY',
        scent: 'JASMINE & CARDAMOM',
        volume: '490g / 17.2 OZ',
        accentColor: '#7e8c45',
      },
      liquidColor: 0xc5c46b,
      liquidGradient: ['#e4e4a5', '#cbca70', '#a6a442', '#827f2b'],
      glassTint: 0xf1f1dc,
      baseGlowHex: 0xbcb960,
      isSoftwareGl,
      maxAnisotropy,
    });
    scene.add(bottleAiry.group);

    // Dedicated hero spices for exact video silhouette framing
    const heroAnise = buildStarAniseMesh(spiceGeos, spiceMats, 8, 1);
    scene.add(heroAnise);

    const leftAnise = buildStarAniseMesh(spiceGeos, spiceMats, 8, 3);
    scene.add(leftAnise);

    const foregroundAnise = buildStarAniseMesh(spiceGeos, spiceMats, 8, 6);
    scene.add(foregroundAnise);

    // Ambient floating spice constellation
    const spiceGroup = new THREE.Group();
    scene.add(spiceGroup);

    const floatingSpices: FloatingSpice[] = AMBIENT_SPICES.map((spec, idx) => {
      let mesh: THREE.Object3D;
      if (spec.kind === 'anise') {
        mesh = buildStarAniseMesh(spiceGeos, spiceMats, 8, idx + 2);
      } else if (spec.kind === 'cardamom') {
        mesh = buildCardamomMesh(spiceGeos, spiceMats);
      } else if (spec.kind === 'clove') {
        mesh = buildCloveMesh(spiceGeos, spiceMats);
      } else if (spec.kind === 'turmeric') {
        mesh = buildTurmericMesh(spiceGeos, spiceMats);
      } else {
        mesh = new THREE.Mesh(
          spiceGeos.pepperSphere,
          idx % 2 === 0 ? spiceMats.pepperPink : spiceMats.pepperDark,
        );
      }
      mesh.position.set(spec.x, spec.y, spec.z);
      mesh.rotation.set(spec.rx, spec.ry, spec.rz);
      mesh.scale.setScalar(spec.s);
      spiceGroup.add(mesh);

      return {
        mesh,
        kind: spec.kind,
        basePos: new THREE.Vector3(spec.x, spec.y, spec.z),
        baseRot: new THREE.Euler(spec.rx, spec.ry, spec.rz),
        baseScale: spec.s,
        bobAmp: 0.045 + (idx % 5) * 0.014,
        bobSpeed: 0.52 + (idx % 7) * 0.09,
        rotSpeed: new THREE.Vector3(
          ((idx % 3) - 1) * 0.14,
          (((idx + 1) % 3) - 1) * 0.18,
          (((idx + 2) % 3) - 1) * 0.12,
        ),
        phase: idx * 0.83,
        leftFieldOnly: Boolean(spec.leftFieldOnly),
      };
    });

    // Delicate instanced fennel / cumin seed flecks drifting like video 00:06-00:07
    const seedCount = 26;
    const fennelMesh = new THREE.InstancedMesh(spiceGeos.fennelSeed, spiceMats.fennelSeed, seedCount);
    fennelMesh.frustumCulled = false;
    const seedSpecs = Array.from({ length: seedCount }, (_, i) => {
      const a = i * 2.39996;
      const rx = ((i * 53) % 100) / 100;
      const ry = ((i * 71) % 100) / 100;
      return {
        x: (rx - 0.36) * 7.8,
        y: (ry - 0.5) * 4.2,
        z: -0.9 + ((i * 29) % 100) / 100 * 1.6,
        rotX: a * 0.7,
        rotY: a * 1.1,
        rotZ: a * 0.5,
        s: 0.55 + ((i * 37) % 100) / 100 * 0.65,
        phase: i * 0.91,
      };
    });
    const _seedDummy = new THREE.Object3D();
    scene.add(fennelMesh);

    const pointer = { targetX: 0, targetY: 0, currentX: 0, currentY: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointer.targetX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointer.targetY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let smoothProgress = scrollProgressRef.current;
    let lastTime = performance.now();
    let elapsed = 0;
    let frameId = 0;
    let disposed = false;

    const applySceneState = (dt: number) => {
      const targetP = scrollProgressRef.current;
      const lambda = isSoftwareGl ? 18 : 7.2;
      smoothProgress = THREE.MathUtils.damp(smoothProgress, targetP, lambda, Math.min(dt, 0.1));
      if (Math.abs(smoothProgress - targetP) < 0.0004) smoothProgress = targetP;

      pointer.currentX = THREE.MathUtils.damp(
        pointer.currentX,
        pointer.targetX,
        4.5,
        Math.min(dt, 0.1),
      );
      pointer.currentY = THREE.MathUtils.damp(
        pointer.currentY,
        pointer.targetY,
        4.5,
        Math.min(dt, 0.1),
      );

      const motionScale = prefersReducedMotion ? 0 : 1;
      const t = elapsed * motionScale;
      const aspectScale =
        camera.aspect < 1.0 ? 0.68 : Math.min(1.06, Math.max(0.84, camera.aspect / 1.6));

      const ch = computeChoreography(smoothProgress);

      camera.position.x = pointer.currentX * 0.16 * motionScale;
      camera.position.y = ch.cameraY - pointer.currentY * 0.12 * motionScale;
      camera.position.z = camera.aspect < 1.0 ? ch.cameraZ + 2.2 : ch.cameraZ;
      camera.lookAt(0, 0, 0);

      // Bottle 1: Straight (honey-amber)
      const bs = ch.bottleStraight;
      bottleStraight.group.position.set(
        bs.pos.x * aspectScale,
        bs.pos.y + Math.sin(t * 0.85) * 0.04,
        bs.pos.z,
      );
      bottleStraight.group.rotation.set(
        bs.rot.x + Math.cos(t * 0.65) * 0.018,
        bs.rot.y + Math.sin(t * 0.5) * 0.055 + pointer.currentX * 0.08 * motionScale,
        bs.rot.z + Math.sin(t * 0.7) * 0.014,
      );
      bottleStraight.group.scale.setScalar(bs.scale * (camera.aspect < 1.0 ? 0.8 : 1));
      bottleStraight.setOpacity(bs.opacity);

      // Bottle 2: Airy (olive-gold)
      const ba = ch.bottleAiry;
      bottleAiry.group.position.set(
        ba.pos.x * aspectScale,
        ba.pos.y + Math.cos(t * 0.78 + 1.2) * 0.045,
        ba.pos.z,
      );
      bottleAiry.group.rotation.set(
        ba.rot.x + Math.sin(t * 0.6 + 0.5) * 0.018,
        ba.rot.y + Math.cos(t * 0.45) * 0.055 + pointer.currentX * 0.06 * motionScale,
        ba.rot.z + Math.cos(t * 0.68) * 0.014,
      );
      bottleAiry.group.scale.setScalar(ba.scale * (camera.aspect < 1.0 ? 0.78 : 1));
      bottleAiry.setOpacity(ba.opacity);

      const activeHighlight = highlightedSpiceRef.current;

      // Hero Star Anise (center-right in SPICE 00:06-00:07)
      const ha = ch.heroAnise;
      const aniseBoost = activeHighlight === 'anise' ? 1.18 : 1.0;
      heroAnise.visible = ha.opacity > 0.02;
      heroAnise.position.set(
        ha.pos.x * aspectScale,
        ha.pos.y + Math.sin(t * 0.72 + 0.4) * 0.05,
        ha.pos.z,
      );
      heroAnise.rotation.set(
        ha.rot.x + Math.sin(t * 0.42) * 0.07,
        ha.rot.y + Math.cos(t * 0.36) * 0.09 + pointer.currentX * 0.12 * motionScale,
        ha.rot.z + t * 0.055,
      );
      heroAnise.scale.setScalar(ha.scale * aniseBoost);

      // Mid-left tilted Star Anise
      const la = ch.leftAnise;
      leftAnise.visible = la.opacity > 0.02;
      leftAnise.position.set(
        la.pos.x * aspectScale,
        la.pos.y + Math.cos(t * 0.68 + 1.6) * 0.045,
        la.pos.z,
      );
      leftAnise.rotation.set(
        la.rot.x + Math.cos(t * 0.38) * 0.06,
        la.rot.y + Math.sin(t * 0.34) * 0.09,
        la.rot.z - t * 0.048,
      );
      leftAnise.scale.setScalar(la.scale * aniseBoost);

      // Compact Star Anise rotating gracefully beside PRODUCT heading (00:03-00:05)
      const fa = ch.foregroundAnise;
      foregroundAnise.visible = fa.opacity > 0.05 && camera.aspect >= 0.9;
      foregroundAnise.position.set(
        fa.pos.x * aspectScale,
        fa.pos.y + Math.sin(t * 0.9) * 0.028,
        fa.pos.z,
      );
      foregroundAnise.rotation.set(
        fa.rot.x + Math.sin(t * 0.5) * 0.06,
        fa.rot.y + Math.cos(t * 0.45) * 0.08,
        fa.rot.z + t * 0.14,
      );
      foregroundAnise.scale.setScalar(fa.scale);

      // Left-side spices softly bloom once entering SPICE chapter so ABOUT text column stays spotless
      const leftFieldReveal = smoothstep(0.66, 0.78, smoothProgress);
      const scrollDriftY = (smoothProgress - 0.5) * 1.05;

      for (const sp of floatingSpices) {
        const highlightScale =
          activeHighlight === null ? 1 : sp.kind === activeHighlight ? 1.38 : 0.72;
        const zoneFade = sp.leftFieldOnly ? leftFieldReveal : 1.0;
        const finalScale = sp.baseScale * 0.6 * highlightScale * ch.spiceFieldOpacity * zoneFade;
        sp.mesh.visible = finalScale > 0.015;
        if (!sp.mesh.visible) continue;

        const spread = ch.spiceFieldSpread;
        sp.mesh.position.set(
          sp.basePos.x * spread * aspectScale,
          sp.basePos.y * spread +
            Math.sin(t * sp.bobSpeed + sp.phase) * sp.bobAmp +
            scrollDriftY * (sp.basePos.z * 0.35),
          sp.basePos.z,
        );
        sp.mesh.rotation.set(
          sp.baseRot.x +
            Math.sin(t * 0.35 + sp.phase) * 0.14 +
            smoothProgress * sp.rotSpeed.x * 4.5,
          sp.baseRot.y +
            Math.cos(t * 0.3 + sp.phase) * 0.16 +
            smoothProgress * sp.rotSpeed.y * 4.5,
          sp.baseRot.z + t * sp.rotSpeed.z * 0.35,
        );
        sp.mesh.scale.setScalar(finalScale);
      }

      // Update floating fennel / cumin seed grains (prominent in SPICE 00:06-00:07)
      const seedPresence = 0.25 + 0.75 * smoothstep(0.45, 0.78, smoothProgress);
      for (let i = 0; i < seedCount; i++) {
        const sd = seedSpecs[i];
        const hideOnLeftAbout = sd.x < 0.2 ? leftFieldReveal : 1.0;
        const sc = sd.s * seedPresence * hideOnLeftAbout * ch.spiceFieldOpacity;
        _seedDummy.position.set(
          sd.x * aspectScale,
          sd.y + Math.sin(t * 0.6 + sd.phase) * 0.05 + scrollDriftY * 0.25,
          sd.z,
        );
        _seedDummy.rotation.set(
          sd.rotX + t * 0.12 + smoothProgress * 1.4,
          sd.rotY + t * 0.15,
          sd.rotZ + Math.sin(t * 0.4 + sd.phase) * 0.2,
        );
        _seedDummy.scale.setScalar(sc);
        _seedDummy.updateMatrix();
        fennelMesh.setMatrixAt(i, _seedDummy.matrix);
      }
      fennelMesh.instanceMatrix.needsUpdate = true;
    };

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / Math.max(1, h);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      // Immediately repaint so setSize never exposes a blank cleared frame
      applySceneState(0.016);
      renderer.render(scene, camera);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;

      applySceneState(dt);
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Immediate first paint
    applySceneState(0.016);
    renderer.render(scene, camera);
    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      bottleStraight.dispose();
      bottleAiry.dispose();
      spiceGeos.dispose();
      spiceMats.dispose();
      bumpMap.dispose();
      cardamomStripe.dispose();
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef, highlightedSpiceRef]);

  if (contextFailed) {
    return (
      <div
        data-testid="rooth-canvas-fallback"
        aria-hidden="true"
        className="fixed inset-0 z-10 pointer-events-none flex items-center justify-end pr-[12vw]"
      >
        <div className="w-36 h-72 rounded-3xl bg-gradient-to-b from-[#f6f1e4] via-[#e2c67c] to-[#c59f47] opacity-75 shadow-xl" />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      data-testid="rooth-webgl-stage"
      aria-hidden="true"
      className="fixed inset-0 z-10 pointer-events-none"
    />
  );
}
