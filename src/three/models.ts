import * as THREE from 'three';
import {
  createBottleLabelTexture,
  createGlassSpecularTexture,
  createLiquidGradientTexture,
  LabelVariantConfig,
} from './textures';

export interface BottleBuildOptions {
  label: LabelVariantConfig;
  liquidColor: number;
  liquidGradient: [string, string, string, string];
  glassTint: number;
  baseGlowHex: number;
  isSoftwareGl: boolean;
  maxAnisotropy: number;
}

export interface ManagedBottle {
  group: THREE.Group;
  setOpacity: (alpha: number) => void;
  dispose: () => void;
}

/**
 * Builds a sleek, tall 10-part procedural ROOTH apothecary pump bottle
 * closely matched to the slender golden-glass silhouette in the reference video.
 */
export function createRoothBottle(options: BottleBuildOptions): ManagedBottle {
  const {
    label,
    liquidColor,
    liquidGradient,
    glassTint,
    baseGlowHex,
    isSoftwareGl,
    maxAnisotropy,
  } = options;
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const opacityTargets: Array<{ mat: THREE.Material & { opacity: number }; baseOpacity: number }> = [];

  const registerOpacity = <T extends THREE.Material & { opacity: number; transparent: boolean }>(
    mat: T,
    baseOpacity: number,
  ): T => {
    mat.transparent = true;
    mat.opacity = baseOpacity;
    opacityTargets.push({ mat, baseOpacity });
    return mat;
  };

  // Sleek cylindrical radius matching video proportions (slimmer & taller than generic bottles)
  const R = 0.465;

  // 1. Outer glass vessel (LatheGeometry with smooth rounded shoulder and thick glass base)
  const outerProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.26),
    new THREE.Vector2(R * 0.78, -1.26),
    new THREE.Vector2(R * 0.94, -1.23),
    new THREE.Vector2(R, -1.12),
    new THREE.Vector2(R, 0.72),
    new THREE.Vector2(R * 0.96, 0.87),
    new THREE.Vector2(R * 0.8, 0.99),
    new THREE.Vector2(R * 0.54, 1.07),
    new THREE.Vector2(0.165, 1.11),
    new THREE.Vector2(0.165, 1.24),
  ];
  const outerGeo = new THREE.LatheGeometry(outerProfile, 44);
  const outerMat = registerOpacity(
    new THREE.MeshPhysicalMaterial({
      color: glassTint,
      metalness: 0.02,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      ior: 1.52,
      reflectivity: 0.95,
      envMapIntensity: 1.25,
      transmission: isSoftwareGl ? 0 : 0.82,
      thickness: isSoftwareGl ? 0 : 0.42,
      attenuationColor: new THREE.Color(liquidColor),
      attenuationDistance: 2.2,
      depthWrite: false,
    }),
    isSoftwareGl ? 0.28 : 0.95,
  );
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.renderOrder = 3;
  group.add(outerMesh);
  disposables.push(outerGeo, outerMat);

  // 2. Heavy refracting thick glass base ring
  const baseGeo = new THREE.CylinderGeometry(R * 0.92, R * 0.87, 0.13, 36);
  const baseMat = registerOpacity(
    new THREE.MeshPhysicalMaterial({
      color: baseGlowHex,
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 1.0,
      envMapIntensity: 0.95,
      depthWrite: false,
    }),
    0.72,
  );
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.y = -1.175;
  baseMesh.renderOrder = 2;
  group.add(baseMesh);
  disposables.push(baseGeo, baseMat);

  const baseRimGeo = new THREE.TorusGeometry(R * 0.88, 0.02, 10, 36);
  const baseRimMat = registerOpacity(
    new THREE.MeshStandardMaterial({
      color: 0x9b8245,
      roughness: 0.2,
      metalness: 0.15,
    }),
    0.34,
  );
  const baseRimMesh = new THREE.Mesh(baseRimGeo, baseRimMat);
  baseRimMesh.rotation.x = Math.PI / 2;
  baseRimMesh.position.y = -1.21;
  baseRimMesh.renderOrder = 2;
  group.add(baseRimMesh);
  disposables.push(baseRimGeo, baseRimMat);

  // 3. Inner luminous golden/olive serum core with baked optical refraction gradient
  const liquidTex = createLiquidGradientTexture(
    liquidGradient[0],
    liquidGradient[1],
    liquidGradient[2],
    liquidGradient[3],
  );
  const lr = R * 0.92;
  const liquidProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.0, -1.11),
    new THREE.Vector2(lr * 0.95, -1.1),
    new THREE.Vector2(lr, -1.02),
    new THREE.Vector2(lr, 0.69),
    new THREE.Vector2(lr * 0.96, 0.82),
    new THREE.Vector2(lr * 0.85, 0.89),
    new THREE.Vector2(0.0, 0.88),
  ];
  const liquidGeo = new THREE.LatheGeometry(liquidProfile, 40);
  liquidGeo.rotateY(Math.PI);
  const liquidMat = registerOpacity(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: liquidTex,
      roughness: 0.2,
      metalness: 0.0,
      clearcoat: 0.78,
      clearcoatRoughness: 0.1,
      envMapIntensity: 0.42,
    }),
    isSoftwareGl ? 0.72 : 0.66,
  );
  const liquidMesh = new THREE.Mesh(liquidGeo, liquidMat);
  liquidMesh.renderOrder = 1;
  group.add(liquidMesh);
  disposables.push(liquidTex, liquidGeo, liquidMat);

  // 4. Curved liquid meniscus highlight rim
  const meniscusGeo = new THREE.TorusGeometry(lr * 0.86, 0.015, 12, 36);
  const meniscusMat = registerOpacity(
    new THREE.MeshStandardMaterial({
      color: 0xfff8e4,
      roughness: 0.1,
      metalness: 0.05,
      emissive: new THREE.Color(0xfff5d6),
      emissiveIntensity: 0.22,
    }),
    0.7,
  );
  const meniscusMesh = new THREE.Mesh(meniscusGeo, meniscusMat);
  meniscusMesh.rotation.x = Math.PI / 2;
  meniscusMesh.position.y = 0.88;
  meniscusMesh.renderOrder = 2;
  group.add(meniscusMesh);
  disposables.push(meniscusGeo, meniscusMat);

  // 5. Internal gently curved frosted dip tube
  const tubeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.18, 0),
    new THREE.Vector3(0.01, 0.35, 0.01),
    new THREE.Vector3(0.06, -0.45, 0.03),
    new THREE.Vector3(0.18, -1.07, 0.06),
  ]);
  const tubeGeo = new THREE.TubeGeometry(tubeCurve, 24, 0.022, 10, false);
  const tubeMat = registerOpacity(
    new THREE.MeshStandardMaterial({
      color: 0xfbf7ec,
      roughness: 0.36,
      metalness: 0.0,
    }),
    0.72,
  );
  const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
  tubeMesh.renderOrder = 2;
  group.add(tubeMesh);
  disposables.push(tubeGeo, tubeMat);

  // 6. Floating suspended micro-bubbles inside the serum
  const bubbleGeo = new THREE.SphereGeometry(0.012, 8, 8);
  const bubbleMat = registerOpacity(
    new THREE.MeshStandardMaterial({
      color: 0xfffcf2,
      roughness: 0.05,
      metalness: 0.05,
      emissive: new THREE.Color(0xfff7df),
      emissiveIntensity: 0.2,
    }),
    0.58,
  );
  const bubbleCount = 24;
  const bubbles = new THREE.InstancedMesh(bubbleGeo, bubbleMat, bubbleCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < bubbleCount; i++) {
    const angle = i * 2.39996;
    const r = 0.12 + (((i * 37) % 100) / 100) * 0.24;
    const y = -0.94 + (((i * 53) % 100) / 100) * 1.66;
    const s = 0.55 + (((i * 29) % 100) / 100) * 1.05;
    dummy.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    bubbles.setMatrixAt(i, dummy.matrix);
  }
  bubbles.computeBoundingSphere();
  bubbles.renderOrder = 2;
  group.add(bubbles);
  disposables.push(bubbleGeo, bubbleMat);

  // 7. Crisp studio softbox glass reflection sleeve (gives unmistakable real-glass highlights!)
  const specTex = createGlassSpecularTexture();
  const specGeo = new THREE.CylinderGeometry(R + 0.002, R + 0.002, 1.88, 40, 1, true);
  specGeo.rotateY(Math.PI);
  const specMat = registerOpacity(
    new THREE.MeshBasicMaterial({
      map: specTex,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    0.52,
  );
  const specMesh = new THREE.Mesh(specGeo, specMat);
  specMesh.position.y = -0.18;
  specMesh.renderOrder = 5;
  group.add(specMesh);
  disposables.push(specTex, specGeo, specMat);

  // 8. Crisp wrap-around printed ROOTH label sleeve (u=0.5 facing +Z camera)
  const labelTex = createBottleLabelTexture(label, maxAnisotropy);
  const labelGeo = new THREE.CylinderGeometry(R + 0.004, R + 0.004, 1.48, 40, 1, true);
  labelGeo.rotateY(Math.PI);
  const labelMat = registerOpacity(
    new THREE.MeshStandardMaterial({
      map: labelTex,
      roughness: 0.32,
      metalness: 0.0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
    0.98,
  );
  const labelMesh = new THREE.Mesh(labelGeo, labelMat);
  labelMesh.position.y = -0.06;
  labelMesh.renderOrder = 4;
  group.add(labelMesh);
  disposables.push(labelTex, labelGeo, labelMat);

  // 9. Satin cream-white slender pump collar & neck locking ring
  const pumpMat = registerOpacity(
    new THREE.MeshStandardMaterial({
      color: 0xf7f3ea,
      roughness: 0.34,
      metalness: 0.02,
      envMapIntensity: 0.65,
    }),
    1.0,
  );
  const collarProfile: THREE.Vector2[] = [
    new THREE.Vector2(0.145, 1.11),
    new THREE.Vector2(0.205, 1.11),
    new THREE.Vector2(0.208, 1.29),
    new THREE.Vector2(0.19, 1.32),
    new THREE.Vector2(0.125, 1.335),
    new THREE.Vector2(0.125, 1.39),
    new THREE.Vector2(0.076, 1.405),
    new THREE.Vector2(0.076, 1.56),
    new THREE.Vector2(0.0, 1.56),
  ];
  const collarGeo = new THREE.LatheGeometry(collarProfile, 32);
  const collarMesh = new THREE.Mesh(collarGeo, pumpMat);
  collarMesh.renderOrder = 3;
  group.add(collarMesh);
  disposables.push(collarGeo, pumpMat);

  // 10. Graceful curved white dispenser nozzle head
  const nozzleCapGeo = new THREE.CylinderGeometry(0.142, 0.132, 0.145, 28);
  const nozzleCapMesh = new THREE.Mesh(nozzleCapGeo, pumpMat);
  nozzleCapMesh.position.set(0, 1.61, 0);
  nozzleCapMesh.renderOrder = 3;
  group.add(nozzleCapMesh);

  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 1.635, 0),
    new THREE.Vector3(-0.21, 1.655, 0),
    new THREE.Vector3(-0.39, 1.63, 0),
    new THREE.Vector3(-0.48, 1.56, 0),
  ]);
  const spoutGeo = new THREE.TubeGeometry(spoutCurve, 18, 0.036, 14, false);
  const spoutMesh = new THREE.Mesh(spoutGeo, pumpMat);
  spoutMesh.scale.set(1, 0.72, 1.12);
  spoutMesh.position.y = 0.445;
  spoutMesh.renderOrder = 3;
  group.add(spoutMesh);

  const topDiscGeo = new THREE.CylinderGeometry(0.132, 0.142, 0.028, 28);
  const topDiscMesh = new THREE.Mesh(topDiscGeo, pumpMat);
  topDiscMesh.position.set(0, 1.69, 0);
  topDiscMesh.renderOrder = 3;
  group.add(topDiscMesh);

  const ringGeo = new THREE.TorusGeometry(0.207, 0.008, 10, 32);
  const ringMat = registerOpacity(
    new THREE.MeshStandardMaterial({
      color: 0xd4c3a4,
      roughness: 0.24,
      metalness: 0.5,
    }),
    0.85,
  );
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.x = Math.PI / 2;
  ringMesh.position.y = 1.12;
  group.add(ringMesh);

  disposables.push(nozzleCapGeo, spoutGeo, topDiscGeo, ringGeo, ringMat);

  return {
    group,
    setOpacity(alpha: number) {
      const clamped = Math.max(0, Math.min(1, alpha));
      group.visible = clamped > 0.01;
      for (const target of opacityTargets) {
        target.mat.opacity = target.baseOpacity * clamped;
      }
    },
    dispose() {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}

export interface SharedSpiceMaterials {
  aniseWood: THREE.MeshStandardMaterial;
  aniseDarkRidge: THREE.MeshStandardMaterial;
  aniseInner: THREE.MeshStandardMaterial;
  aniseSeed: THREE.MeshPhysicalMaterial;
  cardamom: THREE.MeshStandardMaterial;
  cardamomTip: THREE.MeshStandardMaterial;
  cloveStem: THREE.MeshStandardMaterial;
  cloveBud: THREE.MeshStandardMaterial;
  turmericBody: THREE.MeshStandardMaterial;
  turmericRim: THREE.MeshStandardMaterial;
  pepperDark: THREE.MeshStandardMaterial;
  pepperPink: THREE.MeshStandardMaterial;
  fennelSeed: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createSpiceMaterials(
  bumpMap: THREE.CanvasTexture,
  cardamomStripe: THREE.CanvasTexture,
): SharedSpiceMaterials {
  const aniseWood = new THREE.MeshStandardMaterial({
    color: 0x351a0f,
    roughness: 0.89,
    metalness: 0.02,
    bumpMap,
    bumpScale: 0.04,
  });
  const aniseDarkRidge = new THREE.MeshStandardMaterial({
    color: 0x241008,
    roughness: 0.94,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.045,
  });
  const aniseInner = new THREE.MeshStandardMaterial({
    color: 0x5c2f1a,
    roughness: 0.74,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.022,
  });
  const aniseSeed = new THREE.MeshPhysicalMaterial({
    color: 0x703414,
    roughness: 0.14,
    metalness: 0.06,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
  });
  const cardamom = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: cardamomStripe,
    roughness: 0.72,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.026,
  });
  const cardamomTip = new THREE.MeshStandardMaterial({
    color: 0x382e18,
    roughness: 0.94,
    metalness: 0.0,
  });
  const cloveStem = new THREE.MeshStandardMaterial({
    color: 0x2b130b,
    roughness: 0.87,
    metalness: 0.02,
    bumpMap,
    bumpScale: 0.028,
  });
  const cloveBud = new THREE.MeshStandardMaterial({
    color: 0x4d2515,
    roughness: 0.72,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.018,
  });
  const turmericBody = new THREE.MeshStandardMaterial({
    color: 0xa16c21,
    roughness: 0.72,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.025,
  });
  const turmericRim = new THREE.MeshStandardMaterial({
    color: 0x613e14,
    roughness: 0.92,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.03,
  });
  const pepperDark = new THREE.MeshStandardMaterial({
    color: 0x2d1e17,
    roughness: 0.84,
    metalness: 0.02,
    bumpMap,
    bumpScale: 0.036,
  });
  const pepperPink = new THREE.MeshStandardMaterial({
    color: 0x994838,
    roughness: 0.56,
    metalness: 0.02,
    bumpMap,
    bumpScale: 0.022,
  });
  const fennelSeed = new THREE.MeshStandardMaterial({
    color: 0x777640,
    roughness: 0.78,
    metalness: 0.0,
    bumpMap,
    bumpScale: 0.018,
  });

  return {
    aniseWood,
    aniseDarkRidge,
    aniseInner,
    aniseSeed,
    cardamom,
    cardamomTip,
    cloveStem,
    cloveBud,
    turmericBody,
    turmericRim,
    pepperDark,
    pepperPink,
    fennelSeed,
    dispose() {
      aniseWood.dispose();
      aniseDarkRidge.dispose();
      aniseInner.dispose();
      aniseSeed.dispose();
      cardamom.dispose();
      cardamomTip.dispose();
      cloveStem.dispose();
      cloveBud.dispose();
      turmericBody.dispose();
      turmericRim.dispose();
      pepperDark.dispose();
      pepperPink.dispose();
      fennelSeed.dispose();
    },
  };
}

export interface SharedSpiceGeometries {
  aniseHub: THREE.BufferGeometry;
  anisePetalLeft: THREE.BufferGeometry;
  anisePetalRight: THREE.BufferGeometry;
  aniseKeel: THREE.BufferGeometry;
  aniseCavity: THREE.BufferGeometry;
  aniseSeed: THREE.BufferGeometry;
  aniseStem: THREE.BufferGeometry;
  cardamomBody: THREE.BufferGeometry;
  cardamomTip: THREE.BufferGeometry;
  cloveStem: THREE.BufferGeometry;
  cloveSepal: THREE.BufferGeometry;
  cloveBud: THREE.BufferGeometry;
  turmericSlice: THREE.BufferGeometry;
  pepperSphere: THREE.BufferGeometry;
  fennelSeed: THREE.BufferGeometry;
  dispose: () => void;
}

/**
 * Macro-sculpted split-follicle star anise + fluted cardamom + cloves + delicate fennel grains.
 */
export function createSpiceGeometries(): SharedSpiceGeometries {
  const aniseHub = new THREE.CylinderGeometry(0.11, 0.145, 0.13, 16);
  aniseHub.rotateX(Math.PI / 2);

  // Two split curved outer lips forming an authentic open boat-shaped follicle
  const lipCurve = new THREE.Shape();
  lipCurve.moveTo(0.05, 0.01);
  lipCurve.quadraticCurveTo(0.24, 0.135, 0.46, 0.095);
  lipCurve.quadraticCurveTo(0.62, 0.05, 0.67, 0.0);
  lipCurve.quadraticCurveTo(0.52, 0.032, 0.34, 0.055);
  lipCurve.quadraticCurveTo(0.18, 0.052, 0.05, 0.01);
  lipCurve.closePath();

  const extrudeOpts: THREE.ExtrudeGeometryOptions = {
    depth: 0.135,
    bevelEnabled: true,
    bevelThickness: 0.026,
    bevelSize: 0.018,
    bevelSegments: 2,
    curveSegments: 10,
  };
  const anisePetalLeft = new THREE.ExtrudeGeometry(lipCurve, extrudeOpts);
  anisePetalLeft.translate(0, 0, -0.075);

  const anisePetalRight = anisePetalLeft.clone();
  anisePetalRight.scale(1, -1, 1);

  // Rear woody keel joining the two split follicle walls at a natural pointed tip
  const keelShape = new THREE.Shape();
  keelShape.moveTo(0.04, -0.055);
  keelShape.quadraticCurveTo(0.32, -0.1, 0.65, 0.0);
  keelShape.quadraticCurveTo(0.32, 0.1, 0.04, 0.055);
  keelShape.closePath();
  const aniseKeel = new THREE.ExtrudeGeometry(keelShape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelThickness: 0.024,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 10,
  });
  aniseKeel.translate(0, 0, -0.105);

  // Cinnamon-brown inner pocket floor
  const aniseCavity = new THREE.SphereGeometry(0.12, 10, 8);
  aniseCavity.scale(2.1, 0.56, 0.34);
  aniseCavity.translate(0.31, 0, 0.02);

  // Glossy oval chestnut seed peeking out of the open split carpel
  const aniseSeed = new THREE.SphereGeometry(0.066, 12, 10);
  aniseSeed.scale(1.6, 0.66, 0.58);
  aniseSeed.translate(0.32, 0, 0.052);

  const stemCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, -0.08),
    new THREE.Vector3(0.03, -0.03, -0.22),
    new THREE.Vector3(0.09, -0.08, -0.32),
  ]);
  const aniseStem = new THREE.TubeGeometry(stemCurve, 8, 0.028, 7, false);

  // Fluted 3-lobed green cardamom pod
  const cardProfile = [
    new THREE.Vector2(0.0, -0.26),
    new THREE.Vector2(0.045, -0.22),
    new THREE.Vector2(0.108, -0.11),
    new THREE.Vector2(0.125, 0.0),
    new THREE.Vector2(0.102, 0.12),
    new THREE.Vector2(0.04, 0.22),
    new THREE.Vector2(0.0, 0.26),
  ];
  const cardamomBody = new THREE.LatheGeometry(cardProfile, 18);
  const posAttr = cardamomBody.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const a = Math.atan2(z, x);
      const lobe = 1 + 0.16 * Math.cos(3 * a) + 0.045 * Math.cos(9 * a);
      posAttr.setX(i, x * lobe);
      posAttr.setZ(i, z * lobe);
    }
  }
  cardamomBody.computeVertexNormals();

  const cardamomTip = new THREE.ConeGeometry(0.024, 0.075, 7);

  // Clove stem, 4 sepals, round bud
  const cloveProfile = [
    new THREE.Vector2(0.0, -0.22),
    new THREE.Vector2(0.02, -0.19),
    new THREE.Vector2(0.03, -0.04),
    new THREE.Vector2(0.046, 0.1),
    new THREE.Vector2(0.036, 0.14),
    new THREE.Vector2(0.0, 0.14),
  ];
  const cloveStem = new THREE.LatheGeometry(cloveProfile, 10);
  const cloveSepal = new THREE.ConeGeometry(0.025, 0.088, 5);
  const cloveBud = new THREE.SphereGeometry(0.054, 10, 10);
  cloveBud.scale(1.0, 1.15, 1.0);

  // Organic dried turmeric chip
  const chipShape = new THREE.Shape();
  chipShape.absellipse(0, 0, 0.14, 0.095, 0, Math.PI * 2, false, 0);
  const turmericSlice = new THREE.ExtrudeGeometry(chipShape, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 14,
  });
  turmericSlice.translate(0, 0, -0.014);

  const pepperSphere = new THREE.IcosahedronGeometry(0.048, 1);

  // Slender fennel / cumin seed grain matching the tiny floating flecks in video 00:06-00:07
  const fennelSeed = new THREE.CapsuleGeometry(0.016, 0.09, 4, 8);
  fennelSeed.scale(1.0, 1.0, 0.72);

  return {
    aniseHub,
    anisePetalLeft,
    anisePetalRight,
    aniseKeel,
    aniseCavity,
    aniseSeed,
    aniseStem,
    cardamomBody,
    cardamomTip,
    cloveStem,
    cloveSepal,
    cloveBud,
    turmericSlice,
    pepperSphere,
    fennelSeed,
    dispose() {
      aniseHub.dispose();
      anisePetalLeft.dispose();
      anisePetalRight.dispose();
      aniseKeel.dispose();
      aniseCavity.dispose();
      aniseSeed.dispose();
      aniseStem.dispose();
      cardamomBody.dispose();
      cardamomTip.dispose();
      cloveStem.dispose();
      cloveSepal.dispose();
      cloveBud.dispose();
      turmericSlice.dispose();
      pepperSphere.dispose();
      fennelSeed.dispose();
    },
  };
}

export function buildStarAniseMesh(
  geos: SharedSpiceGeometries,
  mats: SharedSpiceMaterials,
  carpelCount = 8,
  seedOffset = 0,
): THREE.Group {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(geos.aniseHub, mats.aniseDarkRidge));
  group.add(new THREE.Mesh(geos.aniseStem, mats.aniseDarkRidge));

  for (let i = 0; i < carpelCount; i++) {
    const angle = (i / carpelCount) * Math.PI * 2 + Math.sin(i * 3.7 + seedOffset) * 0.08;
    const arm = new THREE.Group();
    arm.rotation.z = angle;
    arm.rotation.y = -0.14 + Math.sin(i * 2.1 + seedOffset) * 0.07;
    const lengthScale = 0.84 + ((Math.sin(i * 4.9 + seedOffset) + 1) * 0.5) * 0.26;
    const widthScale = 0.88 + ((Math.cos(i * 3.1 + seedOffset) + 1) * 0.5) * 0.22;
    arm.scale.set(lengthScale, widthScale, 1);

    arm.add(new THREE.Mesh(geos.aniseKeel, mats.aniseDarkRidge));
    arm.add(new THREE.Mesh(geos.anisePetalLeft, mats.aniseWood));
    arm.add(new THREE.Mesh(geos.anisePetalRight, mats.aniseWood));
    arm.add(new THREE.Mesh(geos.aniseCavity, mats.aniseInner));

    if ((i + seedOffset) % 4 !== 0) {
      arm.add(new THREE.Mesh(geos.aniseSeed, mats.aniseSeed));
    }
    group.add(arm);
  }
  return group;
}

export function buildCardamomMesh(
  geos: SharedSpiceGeometries,
  mats: SharedSpiceMaterials,
): THREE.Group {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(geos.cardamomBody, mats.cardamom));

  const topTip = new THREE.Mesh(geos.cardamomTip, mats.cardamomTip);
  topTip.position.y = 0.275;
  group.add(topTip);

  const botTip = new THREE.Mesh(geos.cardamomTip, mats.cardamomTip);
  botTip.rotation.x = Math.PI;
  botTip.position.y = -0.275;
  group.add(botTip);
  return group;
}

export function buildCloveMesh(
  geos: SharedSpiceGeometries,
  mats: SharedSpiceMaterials,
): THREE.Group {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(geos.cloveStem, mats.cloveStem));

  const bud = new THREE.Mesh(geos.cloveBud, mats.cloveBud);
  bud.position.y = 0.165;
  group.add(bud);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const sepal = new THREE.Mesh(geos.cloveSepal, mats.cloveStem);
    sepal.position.set(Math.cos(a) * 0.046, 0.148, Math.sin(a) * 0.046);
    sepal.rotation.z = -Math.cos(a) * 0.74;
    sepal.rotation.x = Math.sin(a) * 0.74;
    group.add(sepal);
  }
  return group;
}

export function buildTurmericMesh(
  geos: SharedSpiceGeometries,
  mats: SharedSpiceMaterials,
): THREE.Group {
  const group = new THREE.Group();
  group.add(new THREE.Mesh(geos.turmericSlice, [mats.turmericBody, mats.turmericRim]));
  return group;
}
