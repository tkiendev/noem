import * as THREE from 'three';
import { WORLD_MAP_SCALE } from './worldConfig';

export interface CabinHandle {
  group: THREE.Group;
  smokeParticles: THREE.Sprite[];
  fireplaceFlames: THREE.Mesh[];
  fireplaceGlow: THREE.PointLight;
  cat: CabinCatHandle;
}

export interface CabinCatHandle {
  group: THREE.Group;
  body: THREE.Mesh;
  head: THREE.Group;
  legs: THREE.Mesh[];
  tail: THREE.Group;
}

function buildCabinCat(): CabinCatHandle {
  const group = new THREE.Group();
  const furMat = new THREE.MeshStandardMaterial({
    color: 0xc57942,
    roughness: 0.88,
  });
  const creamMat = new THREE.MeshStandardMaterial({
    color: 0xf0d4b0,
    roughness: 0.92,
  });
  const innerEarMat = new THREE.MeshStandardMaterial({
    color: 0xd98b82,
    roughness: 0.85,
  });
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1b1715 });
  const noseMat = new THREE.MeshStandardMaterial({
    color: 0xd96f78,
    roughness: 0.65,
  });
  const collarMat = new THREE.MeshStandardMaterial({
    color: 0x9f263c,
    roughness: 0.7,
  });

  const body = new THREE.Mesh(
    new THREE.SphereGeometry(1, 18, 14),
    furMat,
  );
  body.position.set(0, 0.32, -0.12);
  body.scale.set(0.38, 0.25, 0.62);
  body.castShadow = true;
  group.add(body);

  const head = new THREE.Group();
  head.position.set(0, 0.43, 0.42);
  const headMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.23, 16, 12),
    furMat,
  );
  headMesh.castShadow = true;
  head.add(headMesh);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.19, 7),
      furMat,
    );
    ear.position.set(side * 0.14, 0.17, 0);
    ear.rotation.z = -side * 0.18;
    const innerEar = new THREE.Mesh(
      new THREE.ConeGeometry(0.044, 0.11, 6),
      innerEarMat,
    );
    innerEar.position.set(side * 0.14, 0.17, 0.035);
    innerEar.rotation.z = -side * 0.18;
    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.031, 8, 8),
      eyeMat,
    );
    eye.position.set(side * 0.085, 0.035, 0.19);
    const cheek = new THREE.Mesh(
      new THREE.SphereGeometry(0.067, 10, 8),
      creamMat,
    );
    cheek.position.set(side * 0.052, -0.06, 0.19);
    head.add(ear, innerEar, eye, cheek);
  });

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 8, 8),
    noseMat,
  );
  nose.position.set(0, -0.035, 0.251);
  head.add(nose);
  const whiskerMat = new THREE.LineBasicMaterial({ color: 0xf3e7d8 });
  [-1, 1].forEach((side) => {
    const whiskers = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(side * 0.08, -0.07, 0.205),
      new THREE.Vector3(side * 0.3, -0.04, 0.2),
      new THREE.Vector3(side * 0.34, -0.1, 0.19),
    ]);
    head.add(new THREE.Line(whiskers, whiskerMat));
  });

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.19, 0.035, 7, 18),
    collarMat,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, -0.16, 0.02);
  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 8, 8),
    new THREE.MeshStandardMaterial({
      color: 0xf5c542,
      metalness: 0.62,
      roughness: 0.28,
    }),
  );
  bell.position.set(0, -0.19, 0.21);
  head.add(collar, bell);
  group.add(head);

  const legGeo = new THREE.CylinderGeometry(0.065, 0.08, 0.3, 8);
  const pawGeo = new THREE.SphereGeometry(0.082, 9, 8);
  const legs: THREE.Mesh[] = [];
  [
    [-0.23, 0.27],
    [0.23, 0.27],
    [-0.23, -0.48],
    [0.23, -0.48],
  ].forEach(([x, z]) => {
    const leg = new THREE.Mesh(legGeo, furMat);
    leg.position.set(x, 0.14, z);
    leg.scale.y = 0.7;
    leg.castShadow = true;
    const paw = new THREE.Mesh(pawGeo, creamMat);
    paw.position.set(x, 0.045, z + 0.025);
    group.add(leg, paw);
    legs.push(leg);
  });

  const tail = new THREE.Group();
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.2, 0.06, -0.18),
    new THREE.Vector3(-0.31, 0.25, -0.28),
    new THREE.Vector3(-0.24, 0.42, -0.3),
  ]);
  const tailMesh = new THREE.Mesh(
    new THREE.TubeGeometry(tailCurve, 14, 0.055, 7, false),
    furMat,
  );
  tailMesh.castShadow = true;
  tail.position.set(0, 0.3, -0.58);
  tail.add(tailMesh);
  group.add(tail);

  return { group, body, head, legs, tail };
}

export interface FrozenLakeHandle {
  group: THREE.Group;
  waterMaterial: THREE.ShaderMaterial;
}

export interface ChristmasCampHandle {
  group: THREE.Group;
  fireLight: THREE.PointLight;
  flames: THREE.Mesh[];
}

export function buildChristmasCamp(): ChristmasCampHandle {
  const group = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xe9f2ff,
    roughness: 0.84,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x56351f,
    roughness: 0.9,
  });

  const clearing = new THREE.Mesh(
    new THREE.CircleGeometry(4.5, 40),
    snowMat,
  );
  clearing.rotation.x = -Math.PI / 2;
  clearing.position.y = 0.035;
  clearing.receiveShadow = true;
  group.add(clearing);

  const tent = new THREE.Group();
  const tentShape = new THREE.Shape();
  tentShape.moveTo(-1.05, 0);
  tentShape.lineTo(0, 1.55);
  tentShape.lineTo(1.05, 0);
  tentShape.closePath();
  const tentGeo = new THREE.ExtrudeGeometry(tentShape, {
    depth: 1.9,
    bevelEnabled: false,
  });
  tentGeo.translate(0, 0, -0.95);
  const tentFabric = new THREE.MeshStandardMaterial({
    color: 0x9f263c,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const tentBody = new THREE.Mesh(tentGeo, tentFabric);
  tentBody.castShadow = true;
  tent.add(tentBody);

  const entranceShape = new THREE.Shape();
  entranceShape.moveTo(-0.43, 0);
  entranceShape.lineTo(0, 0.68);
  entranceShape.lineTo(0.43, 0);
  entranceShape.closePath();
  const entrance = new THREE.Mesh(
    new THREE.ShapeGeometry(entranceShape),
    new THREE.MeshBasicMaterial({
      color: 0x271b20,
      side: THREE.DoubleSide,
    }),
  );
  entrance.position.set(0, 0, 0.956);
  tent.add(entrance);

  const tentTrim = new THREE.MeshStandardMaterial({
    color: 0xf3d68b,
    metalness: 0.28,
    roughness: 0.48,
  });
  const tentRibbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.065, 1.25, 0.04),
    tentTrim,
  );
  tentRibbon.position.set(0, 0.9, 0.975);
  tentRibbon.rotation.z = Math.PI / 8;
  tent.add(tentRibbon);

  const snowRidge = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.07, 1.95, 8),
    snowMat,
  );
  snowRidge.rotation.x = Math.PI / 2;
  snowRidge.position.set(0, 1.53, 0);
  tent.add(snowRidge);
  tent.position.set(-1.55, 0.05, -0.7);
  group.add(tent);

  const fireRingMat = new THREE.MeshStandardMaterial({
    color: 0x627184,
    roughness: 0.92,
    flatShading: true,
  });
  const fireRingGeo = new THREE.DodecahedronGeometry(0.24, 0);
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2;
    const stone = new THREE.Mesh(fireRingGeo, fireRingMat);
    stone.scale.set(1, 0.62, 0.9);
    stone.position.set(
      0.95 + Math.cos(angle) * 0.68,
      0.13,
      0.18 + Math.sin(angle) * 0.58,
    );
    stone.castShadow = true;
    group.add(stone);
  }

  const logs = [
    { x: 0.95, z: 0.18, rotation: Math.PI / 4 },
    { x: 0.95, z: 0.18, rotation: -Math.PI / 4 },
  ];
  logs.forEach(({ x, z, rotation }) => {
    const log = new THREE.Mesh(
      new THREE.CylinderGeometry(0.085, 0.085, 1.15, 8),
      woodMat,
    );
    log.rotation.z = Math.PI / 2;
    log.rotation.y = rotation;
    log.position.set(x, 0.25, z);
    log.castShadow = true;
    group.add(log);
  });

  const flames: THREE.Mesh[] = [];
  const flameMats = [
    new THREE.MeshBasicMaterial({
      color: 0xff6a20,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
    }),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
    }),
  ];
  flameMats.forEach((material, index) => {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(index === 0 ? 0.34 : 0.2, index === 0 ? 1.12 : 0.72, 9),
      material,
    );
    flame.position.set(
      0.95 + (index === 0 ? 0 : 0.04),
      index === 0 ? 0.82 : 0.62,
      0.18 + (index === 0 ? 0 : 0.03),
    );
    flame.rotation.z = index === 0 ? 0.08 : -0.12;
    group.add(flame);
    flames.push(flame);
  });
  const fireLight = new THREE.PointLight(0xff8a36, 3.4, 10, 2);
  fireLight.position.set(0.95, 1.0, 0.18);
  group.add(fireLight);

  const bench = new THREE.Group();
  const benchTop = new THREE.Mesh(
    new THREE.BoxGeometry(1.65, 0.14, 0.38),
    woodMat,
  );
  benchTop.position.y = 0.58;
  const benchLegGeo = new THREE.BoxGeometry(0.12, 0.56, 0.14);
  [-0.62, 0.62].forEach((x) => {
    const leg = new THREE.Mesh(benchLegGeo, woodMat);
    leg.position.set(x, 0.28, 0);
    bench.add(leg);
  });
  bench.add(benchTop);
  bench.position.set(0.7, 0, 1.55);
  bench.rotation.y = -0.15;
  group.add(bench);

  const tree = new THREE.Group();
  const leaves = new THREE.MeshStandardMaterial({
    color: 0x0b583d,
    roughness: 0.76,
    flatShading: true,
  });
  const treeSnow = new THREE.MeshStandardMaterial({
    color: 0xeaf3ff,
    roughness: 0.68,
    flatShading: true,
  });
  for (let i = 0; i < 4; i++) {
    const radius = 0.62 - i * 0.12;
    const height = 0.78 - i * 0.08;
    const tier = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 9),
      leaves,
    );
    tier.position.y = 0.66 + i * 0.42;
    tier.castShadow = true;
    tree.add(tier);
    const snow = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.82, height * 0.3, 9),
      treeSnow,
    );
    snow.position.y = tier.position.y + height * 0.28;
    tree.add(snow);
  }
  const baubleGeo = new THREE.SphereGeometry(0.075, 8, 8);
  const baubleMats = [
    new THREE.MeshStandardMaterial({ color: 0xd7263d, metalness: 0.7, roughness: 0.24 }),
    new THREE.MeshStandardMaterial({ color: 0xf4c95d, metalness: 0.78, roughness: 0.2 }),
  ];
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const bauble = new THREE.Mesh(baubleGeo, baubleMats[i % 2]);
    bauble.position.set(
      Math.cos(angle) * (0.44 - (i % 3) * 0.05),
      0.84 + ((i * 3) % 4) * 0.34,
      Math.sin(angle) * (0.44 - (i % 3) * 0.05),
    );
    tree.add(bauble);
  }
  const treeStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.17, 0),
    new THREE.MeshBasicMaterial({ color: 0xffdf6b }),
  );
  treeStar.position.y = 2.45;
  tree.add(treeStar);
  tree.position.set(2.45, 0.05, -1.35);
  group.add(tree);

  const lightCableMat = new THREE.MeshStandardMaterial({
    color: 0x302a24,
    roughness: 0.8,
  });
  const cableCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.2, 2.65, -2.35),
    new THREE.Vector3(-1.5, 2.1, -2.55),
    new THREE.Vector3(0.3, 2.35, -2.45),
    new THREE.Vector3(2.4, 2.75, -2.2),
  ]);
  group.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(cableCurve, 24, 0.025, 5, false),
      lightCableMat,
    ),
  );
  const bulbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffd36e).multiplyScalar(1.9),
  });
  const bulbGeo = new THREE.SphereGeometry(0.085, 8, 8);
  for (let i = 0; i < 11; i++) {
    const point = cableCurve.getPoint(i / 10);
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.copy(point);
    group.add(bulb);
  }

  const giftBoxMat = new THREE.MeshStandardMaterial({
    color: 0x12624a,
    roughness: 0.5,
    metalness: 0.12,
  });
  const giftRibbonMat = new THREE.MeshStandardMaterial({
    color: 0xf4c95d,
    metalness: 0.68,
    roughness: 0.25,
  });
  const gift = new THREE.Group();
  const giftBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.48, 0.48),
    giftBoxMat,
  );
  giftBody.position.y = 0.24;
  const giftRibbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.5, 0.5),
    giftRibbonMat,
  );
  giftRibbon.position.y = 0.24;
  gift.add(giftBody, giftRibbon);
  gift.position.set(2.8, 0.05, 0.25);
  group.add(gift);

  group.position.set(13, 0.77, -7);
  group.rotation.y = -0.28;
  return { group, fireLight, flames };
}

/**
 * Hồ tuyết băng thanh bình nằm ở cuối con đường mòn:
 * mặt nước shader gợn sóng, vòng đá ven hồ, tuyết bờ, lau sậy và
 * đèn lồng nhỏ phản chiếu ánh vàng.
 */
export function buildFrozenLake(): FrozenLakeHandle {
  const group = new THREE.Group();

  const waterMaterial = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: true,
    uniforms: {
      uTime: { value: 0 },
      uDeep: { value: new THREE.Color(0x0b4f6c) },
      uIce: { value: new THREE.Color(0x78c7d8) },
    },
    vertexShader: `
      uniform float uTime;
      varying vec3 vWorldPosition;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 displaced = position;
        displaced.z += sin(position.x * 1.25 + uTime * 0.75) * 0.035;
        displaced.z += cos(position.y * 1.5 - uTime * 0.55) * 0.025;
        vec4 worldPosition = modelMatrix * vec4(displaced, 1.0);
        vWorldPosition = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uDeep;
      uniform vec3 uIce;
      varying vec3 vWorldPosition;
      varying vec2 vUv;

      void main() {
        float rippleA = sin((vUv.x * 24.0 + vUv.y * 9.0) + uTime * 0.9);
        float rippleB = cos((vUv.y * 20.0 - vUv.x * 7.0) - uTime * 0.65);
        float glint = smoothstep(0.88, 1.0, rippleA * rippleB);
        float edge = smoothstep(0.0, 0.18, length(vUv - 0.5));
        vec3 color = mix(uDeep, uIce, 0.42 + glint * 0.32);
        color += vec3(0.62, 0.82, 0.92) * glint * 0.24;
        gl_FragColor = vec4(color, 0.82 + edge * 0.12);
      }
    `,
  });

  const lakeGeo = new THREE.CircleGeometry(5.1, 64);
  lakeGeo.scale(1.18, 0.78, 1);
  lakeGeo.rotateX(-Math.PI / 2);
  const lake = new THREE.Mesh(lakeGeo, waterMaterial);
  lake.position.set(-9.2, 0.055, -10.8);
  lake.receiveShadow = true;
  group.add(lake);

  const snowBorderMat = new THREE.MeshStandardMaterial({
    color: 0xeaf3ff,
    roughness: 0.72,
  });
  const shoreMat = new THREE.MeshStandardMaterial({
    color: 0x718096,
    roughness: 0.94,
    flatShading: true,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: 0x45566d,
    roughness: 0.92,
    flatShading: true,
  });

  const shoreStoneGeo = new THREE.DodecahedronGeometry(0.48, 0);
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2;
    const radius = 5.15 + (i % 4) * 0.12;
    const stone = new THREE.Mesh(
      shoreStoneGeo,
      i % 3 === 0 ? darkStoneMat : shoreMat,
    );
    stone.scale.set(
      0.75 + (i % 5) * 0.13,
      0.38 + (i % 3) * 0.1,
      0.65 + (i % 4) * 0.12,
    );
    stone.position.set(
      -9.2 + Math.cos(angle) * radius * 1.16,
      0.24,
      -10.8 + Math.sin(angle) * radius * 0.78,
    );
    stone.rotation.set(i * 0.17, i * 0.83, i * 0.31);
    stone.castShadow = true;
    stone.receiveShadow = true;
    group.add(stone);

    if (i % 4 === 0) {
      const snowCap = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 8, 5),
        snowBorderMat,
      );
      snowCap.scale.set(1.15, 0.24, 0.9);
      snowCap.position.set(
        stone.position.x,
        stone.position.y + 0.28,
        stone.position.z,
      );
      group.add(snowCap);
    }
  }

  const reedMat = new THREE.MeshStandardMaterial({
    color: 0x7a4f28,
    roughness: 0.88,
  });
  const reedTipMat = new THREE.MeshStandardMaterial({
    color: 0x4a321c,
    roughness: 0.9,
  });
  const reedPositions = [
    [-13.8, -8.8],
    [-13.3, -8.1],
    [-12.7, -7.7],
    [-14.6, -12.8],
    [-14.1, -13.5],
    [-4.2, -12.9],
    [-3.7, -12.2],
  ];
  reedPositions.forEach(([x, z], index) => {
    for (let r = 0; r < 4; r++) {
      const height = 0.72 + ((r + index) % 3) * 0.16;
      const reed = new THREE.Mesh(
        new THREE.CylinderGeometry(0.018, 0.028, height, 6),
        reedMat,
      );
      reed.position.set(
        x + (r - 1.5) * 0.13,
        height * 0.5,
        z + ((r * 5 + index) % 3) * 0.08,
      );
      reed.rotation.z = (r - 1.5) * 0.08;
      reed.castShadow = true;
      group.add(reed);

      const tip = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.045, 0.18, 4, 6),
        reedTipMat,
      );
      tip.position.set(reed.position.x, height + 0.08, reed.position.z);
      group.add(tip);
    }
  });

  const lanternMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffc86b).multiplyScalar(1.8),
  });
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x263449,
    metalness: 0.68,
    roughness: 0.38,
  });
  [-6.9, -11.7].forEach((z, index) => {
    const lamp = new THREE.Group();
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.035, 0.055, 1.25, 8),
      postMat,
    );
    post.position.y = 0.62;
    const glow = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.09, 0.22, 6),
      lanternMat,
    );
    glow.position.y = 1.28;
    lamp.add(post, glow);
    lamp.position.set(index === 0 ? -5.9 : -12.7, 0, z);
    group.add(lamp);
  });

  group.position.set(0, 0.01, 0);
  return { group, waterMaterial };
}

/**
 * Ngôi nhà gỗ Bắc Âu chi tiết: mái chữ A phủ tuyết + đèn mái hiên,
 * khung dầm gỗ nổi, hiên trước có cột gỗ & bậc thềm, vòng hoa Giáng Sinh,
 * cửa sổ chia 4 ô phát ánh sáng vàng ấm, ống khói đá và đống củi.
 */
export function buildCozyCabin(glowTexture: THREE.Texture): CabinHandle {
  const group = new THREE.Group();

  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x6b3e24,
    roughness: 0.86,
  });
  const beamMat = new THREE.MeshStandardMaterial({
    color: 0x3b1f10,
    roughness: 0.82,
  });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.92,
  });
  const roofDarkMat = new THREE.MeshStandardMaterial({
    color: 0x2c1b12,
    roughness: 0.88,
  });
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xeff6ff,
    roughness: 0.65,
    metalness: 0.04,
  });
  const warmGlassMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffc364).multiplyScalar(1.65),
  });
  const windowGlassMat = new THREE.MeshBasicMaterial({
    color: 0xffd18a,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const eavesBulbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffe18d).multiplyScalar(1.9),
  });

  // Nền móng đá thấp giúp nhà bám chắc trên mặt tuyết
  const foundation = new THREE.Mesh(
    new THREE.BoxGeometry(3.5, 0.28, 3.8),
    stoneMat,
  );
  foundation.position.set(0, 0.14, 0.2);
  foundation.receiveShadow = true;
  foundation.castShadow = true;
  group.add(foundation);

  const addWallPanel = (
    width: number,
    height: number,
    depth: number,
    x: number,
    y: number,
    z: number,
    material: THREE.Material,
  ) => {
    const panel = new THREE.Mesh(
      new THREE.BoxGeometry(width, height, depth),
      material,
    );
    panel.position.set(x, y, z);
    panel.castShadow = true;
    panel.receiveShadow = true;
    group.add(panel);
  };

  addWallPanel(3.3, 2, 0.16, 0, 1.28, -1.47, wallMat);
  [1, -1].forEach((side) => {
    const x = side * 1.57;
    addWallPanel(0.16, 0.54, 2.7, x, 2.01, -0.2, wallMat);
    addWallPanel(0.16, 0.74, 2.7, x, 0.65, -0.2, wallMat);
    addWallPanel(0.16, 0.72, 0.98, x, 1.38, -1.06, wallMat);
    addWallPanel(0.16, 0.72, 0.98, x, 1.38, 0.66, wallMat);
  });

  addWallPanel(3.3, 0.54, 0.16, 0, 2.01, 1.07, wallMat);
  addWallPanel(3.3, 0.74, 0.16, 0, 0.65, 1.07, wallMat);
  addWallPanel(1.36, 0.72, 0.16, 0, 1.38, 1.07, wallMat);
  [-1, 1].forEach((side) => {
    addWallPanel(0.23, 0.72, 0.16, side * 1.535, 1.38, 1.07, wallMat);
  });

  const alternateWallMat = new THREE.MeshStandardMaterial({
    color: 0x5c341d,
    roughness: 0.88,
  });
  for (let row = 0; row < 6; row++) {
    const y = 0.42 + row * 0.32;
    const material = row % 2 === 0 ? wallMat : alternateWallMat;
    const crossesWindow = y + 0.07 > 1.02 && y - 0.07 < 1.74;
    const frontSections: Array<[number, number]> = crossesWindow
      ? [
          [-1.65, -1.42],
          [-0.68, 0.68],
          [1.42, 1.65],
        ]
      : [[-1.65, 1.65]];

    frontSections.forEach(([left, right]) => {
      addWallPanel(
        right - left,
        0.12,
        0.08,
        (left + right) / 2,
        y,
        1.11,
        material,
      );
    });

    [-1, 1].forEach((side) => {
      const sideSections: Array<[number, number]> = crossesWindow
        ? [
            [-1.55, -0.57],
            [0.17, 1.15],
          ]
        : [[-1.55, 1.15]];
      sideSections.forEach(([back, front]) => {
        addWallPanel(
          0.08,
          0.12,
          front - back,
          side * 1.61,
          y,
          (back + front) / 2,
          material,
        );
      });
    });
    addWallPanel(3.3, 0.12, 0.08, 0, y, -1.55, material);
  }

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x684329,
    roughness: 0.86,
  });
  addWallPanel(3.12, 0.08, 2.5, 0, 0.34, -0.2, floorMat);

  const addInteriorBox = (
    size: [number, number, number],
    position: [number, number, number],
    material: THREE.Material,
  ) => {
    const object = new THREE.Mesh(
      new THREE.BoxGeometry(...size),
      material,
    );
    object.position.set(...position);
    group.add(object);
    return object;
  };
  const interiorWoodMat = new THREE.MeshStandardMaterial({
    color: 0x56351f,
    roughness: 0.82,
  });
  const cabinetMat = new THREE.MeshStandardMaterial({
    color: 0x744426,
    roughness: 0.78,
  });
  const blanketMat = new THREE.MeshStandardMaterial({
    color: 0x8c2635,
    roughness: 0.9,
  });
  const linenMat = new THREE.MeshStandardMaterial({
    color: 0xe9dfca,
    roughness: 0.95,
  });
  const kitchenMat = new THREE.MeshStandardMaterial({
    color: 0x35443d,
    roughness: 0.72,
    metalness: 0.12,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x171b20,
    metalness: 0.55,
    roughness: 0.42,
  });

  addInteriorBox([1.08, 0.18, 1.36], [-0.95, 0.57, -0.15], interiorWoodMat);
  addInteriorBox([0.96, 0.2, 1.2], [-0.95, 0.75, -0.15], linenMat);
  addInteriorBox([0.94, 0.07, 0.64], [-0.95, 0.88, 0.12], blanketMat);
  addInteriorBox([0.52, 0.12, 0.28], [-0.95, 0.91, -0.58], linenMat);
  addInteriorBox([1.14, 0.1, 0.12], [-0.95, 0.98, -0.86], interiorWoodMat);

  addInteriorBox([0.52, 1.28, 0.52], [-0.25, 0.98, -1.18], cabinetMat);
  addInteriorBox([0.035, 0.92, 0.04], [-0.25, 0.99, -0.9], interiorWoodMat);
  addInteriorBox([0.035, 0.11, 0.045], [-0.42, 0.95, -0.87], darkMetalMat);
  addInteriorBox([0.035, 0.11, 0.045], [-0.08, 0.95, -0.87], darkMetalMat);

  addInteriorBox([0.72, 0.82, 1.16], [1.12, 0.76, 0.02], kitchenMat);
  addInteriorBox([0.78, 0.1, 1.22], [1.12, 1.22, 0.02], interiorWoodMat);
  addInteriorBox([0.46, 0.38, 0.035], [1.12, 0.74, 0.62], darkMetalMat);
  addInteriorBox([0.5, 0.05, 0.04], [1.12, 0.53, 0.64], interiorWoodMat);
  [0.92, 1.22].forEach((x) => {
    const burner = new THREE.Mesh(
      new THREE.TorusGeometry(0.1, 0.018, 6, 14),
      darkMetalMat,
    );
    burner.rotation.x = -Math.PI / 2;
    burner.position.set(x, 1.28, -0.25);
    group.add(burner);
  });

  const miniTree = new THREE.Group();
  const miniTreeMat = new THREE.MeshStandardMaterial({
    color: 0x17613e,
    roughness: 0.8,
    flatShading: true,
  });
  for (let tier = 0; tier < 3; tier++) {
    const foliage = new THREE.Mesh(
      new THREE.ConeGeometry(0.3 - tier * 0.065, 0.48, 8),
      miniTreeMat,
    );
    foliage.position.y = 0.3 + tier * 0.31;
    miniTree.add(foliage);
  }
  const miniTreeStar = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.085, 0),
    new THREE.MeshBasicMaterial({ color: 0xffdc75 }),
  );
  miniTreeStar.position.y = 1.22;
  miniTree.add(miniTreeStar);
  const ornamentMat = new THREE.MeshBasicMaterial({ color: 0xe3424f });
  const ornamentGeo = new THREE.SphereGeometry(0.045, 7, 7);
  [
    [-0.12, 0.43, 0.14],
    [0.13, 0.68, 0.1],
    [-0.1, 0.91, 0.08],
  ].forEach(([x, y, z]) => {
    const ornament = new THREE.Mesh(ornamentGeo, ornamentMat);
    ornament.position.set(x, y, z);
    miniTree.add(ornament);
  });
  miniTree.position.set(0.1, 0.38, -1.02);
  group.add(miniTree);

  // Cột dầm gỗ ở 4 góc nhà
  const cornerCoords: Array<[number, number]> = [
    [-1.63, 1.13],
    [1.63, 1.13],
    [-1.63, -1.53],
    [1.63, -1.53],
  ];
  const cornerGeo = new THREE.BoxGeometry(0.16, 2.05, 0.16);
  cornerCoords.forEach(([cx, cz]) => {
    const post = new THREE.Mesh(cornerGeo, beamMat);
    post.position.set(cx, 1.3, cz);
    post.castShadow = true;
    group.add(post);
  });

  // Phần đầu hồi tam giác phía trước & sau
  const gableShape = new THREE.Shape();
  gableShape.moveTo(-1.68, 0);
  gableShape.lineTo(1.68, 0);
  gableShape.lineTo(0, 1.28);
  gableShape.closePath();

  const gableGeo = new THREE.ExtrudeGeometry(gableShape, {
    depth: 2.72,
    bevelEnabled: false,
  });
  gableGeo.translate(0, 2.28, -1.56);
  const gableMesh = new THREE.Mesh(gableGeo, wallMat);
  gableMesh.castShadow = true;
  group.add(gableMesh);

  // Hai cánh mái dốc chữ A + lớp tuyết dày phủ trên mái
  const roofLength = 3.95; // vươn ra phía trước che hiên nhà
  const slopeWidth = 2.38;
  const roofAngle = Math.atan2(1.28, 1.68); // ~37.3 deg

  const createRoofSlope = (side: -1 | 1) => {
    const slopeGroup = new THREE.Group();
    const plank = new THREE.Mesh(
      new THREE.BoxGeometry(slopeWidth, 0.12, roofLength),
      roofDarkMat,
    );
    plank.castShadow = true;
    plank.receiveShadow = true;
    slopeGroup.add(plank);

    const snowCap = new THREE.Mesh(
      new THREE.BoxGeometry(slopeWidth * 0.98, 0.14, roofLength * 0.99),
      snowMat,
    );
    snowCap.position.y = 0.11;
    snowCap.receiveShadow = true;
    slopeGroup.add(snowCap);

    slopeGroup.position.set(side * 0.92, 2.86, 0.2);
    slopeGroup.rotation.z = -side * roofAngle;
    return slopeGroup;
  };
  group.add(createRoofSlope(-1), createRoofSlope(1));

  // Thanh nóc phủ tuyết đỉnh mái
  const ridgeSnow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, roofLength, 10),
    snowMat,
  );
  ridgeSnow.rotation.x = Math.PI / 2;
  ridgeSnow.position.set(0, 3.62, 0.2);
  group.add(ridgeSnow);

  // Dây đèn vàng ấm chạy dọc diềm mái trước
  const eavesBulbGeo = new THREE.SphereGeometry(0.042, 8, 8);
  for (let i = -7; i <= 7; i++) {
    const x = i * 0.25;
    const y = 3.55 - Math.abs(x) * (1.28 / 1.68) - 0.08;
    const bulb = new THREE.Mesh(eavesBulbGeo, eavesBulbMat);
    bulb.position.set(x, y, 2.15);
    group.add(bulb);
  }

  // Hiên nhà phía trước + 2 cột gỗ đỡ mái hiên + bậc thềm
  const porchDeck = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.18, 1.05),
    beamMat,
  );
  porchDeck.position.set(0, 0.34, 1.65);
  porchDeck.receiveShadow = true;
  group.add(porchDeck);

  const stepMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.16, 0.42),
    stoneMat,
  );
  stepMesh.position.set(0, 0.1, 2.34);
  group.add(stepMesh);

  [-1.12, 1.12].forEach((px) => {
    const pillar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.09, 2.25, 10),
      beamMat,
    );
    pillar.position.set(px, 1.54, 2.02);
    pillar.castShadow = true;
    group.add(pillar);
  });

  // 2 đèn lồng hiên treo hai bên cửa
  const lanternBodyGeo = new THREE.BoxGeometry(0.14, 0.2, 0.14);
  [-0.68, 0.68].forEach((lx) => {
    const lantern = new THREE.Mesh(lanternBodyGeo, warmGlassMat);
    lantern.position.set(lx, 1.75, 1.24);
    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.13, 0.08, 4),
      beamMat,
    );
    cap.rotation.y = Math.PI / 4;
    cap.position.set(lx, 1.88, 1.24);
    group.add(lantern, cap);
  });

  // Cửa chính gỗ + vòng hoa Giáng Sinh
  const door = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 1.48, 0.1),
    beamMat,
  );
  door.position.set(0, 1.16, 1.16);
  group.add(door);

  const wreath = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.055, 8, 18),
    new THREE.MeshStandardMaterial({ color: 0x0f5132, roughness: 0.75 }),
  );
  wreath.position.set(0, 1.42, 1.23);
  const wreathBow = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.09, 0.05),
    new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.45 }),
  );
  wreathBow.position.set(0, 1.24, 1.25);
  group.add(wreath, wreathBow);

  // Cửa sổ chia 4 ô + bệ cửa tuyết (mặt trước & 2 bên hông)
  const buildFramedWindow = (x: number, y: number, z: number, rotY = 0) => {
    const winGroup = new THREE.Group();
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.62, 0.64),
      windowGlassMat,
    );
    winGroup.add(glass);

    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.07, 0.08), beamMat);
    frameTop.position.y = 0.34;
    const frameBot = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.12), beamMat);
    frameBot.position.y = -0.34;
    const sillSnow = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.05, 0.1), snowMat);
    sillSnow.position.set(0, -0.29, 0.03);

    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.64, 0.04), beamMat);
    mullionV.position.z = 0.02;
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.04, 0.04), beamMat);
    mullionH.position.z = 0.02;

    winGroup.add(frameTop, frameBot, sillSnow, mullionV, mullionH);
    winGroup.position.set(x, y, z);
    winGroup.rotation.y = rotY;
    return winGroup;
  };

  group.add(
    buildFramedWindow(-1.05, 1.38, 1.19, 0),
    buildFramedWindow(1.05, 1.38, 1.19, 0),
    buildFramedWindow(0, 2.72, 1.21, 0), // Cửa sổ áp mái nhỏ ấm áp
    buildFramedWindow(1.69, 1.38, -0.2, Math.PI / 2), // Cửa sổ hông phải hướng ra cây thông
    buildFramedWindow(-1.69, 1.38, -0.2, -Math.PI / 2),
  );

  // Đống củi nhỏ xếp cạnh tường hông phải
  const logGeo = new THREE.CylinderGeometry(0.065, 0.07, 0.52, 8);
  logGeo.rotateX(Math.PI / 2);
  const logMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 4 - row; col++) {
      const log = new THREE.Mesh(logGeo, logMat);
      log.position.set(
        1.88 + row * 0.04,
        0.35 + row * 0.11,
        0.48 + col * 0.14 + row * 0.07,
      );
      group.add(log);
    }
  }

  // Ống khói đá bên mái + mũ ống khói phủ tuyết
  const chimney = new THREE.Mesh(
    new THREE.BoxGeometry(0.54, 1.65, 0.54),
    stoneMat,
  );
  chimney.position.set(0.95, 3.25, -0.65);
  chimney.castShadow = true;
  const chimneyRim = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.12, 0.66),
    snowMat,
  );
  chimneyRim.position.set(0.95, 4.1, -0.65);
  group.add(chimney, chimneyRim);

  const fireplaceBreast = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 1.08, 0.54),
    stoneMat,
  );
  fireplaceBreast.position.set(0.95, 1.89, -0.65);
  const fireplaceSurround = new THREE.Mesh(
    new THREE.BoxGeometry(0.96, 1.04, 0.42),
    stoneMat,
  );
  fireplaceSurround.position.set(0.95, 0.86, -0.65);
  const fireplaceOpening = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.63, 0.035),
    new THREE.MeshBasicMaterial({ color: 0x160d0a }),
  );
  fireplaceOpening.position.set(0.95, 0.76, -0.42);
  const fireplaceHearth = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.12, 0.58),
    stoneMat,
  );
  fireplaceHearth.position.set(0.95, 0.36, -0.48);
  group.add(
    fireplaceBreast,
    fireplaceSurround,
    fireplaceOpening,
    fireplaceHearth,
  );

  const fireplaceFlames: THREE.Mesh[] = [];
  const fireplaceFlameMaterials = [
    new THREE.MeshBasicMaterial({
      color: 0xff5a1f,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    }),
    new THREE.MeshBasicMaterial({
      color: 0xffd166,
      transparent: true,
      opacity: 0.96,
      depthWrite: false,
    }),
  ];
  fireplaceFlameMaterials.forEach((material, index) => {
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(index === 0 ? 0.21 : 0.13, index === 0 ? 0.62 : 0.42, 8),
      material,
    );
    flame.position.set(
      0.95 + (index === 0 ? 0 : 0.04),
      index === 0 ? 0.72 : 0.64,
      -0.37 + index * 0.025,
    );
    group.add(flame);
    fireplaceFlames.push(flame);
  });
  const fireplaceGlow = new THREE.PointLight(0xff8a36, 3.2, 4.5, 2);
  fireplaceGlow.position.set(0.95, 0.92, -0.18);
  group.add(fireplaceGlow);

  const interiorGlow = new THREE.PointLight(0xffc97a, 2.4, 5.2, 2);
  interiorGlow.position.set(0, 1.45, -0.05);
  group.add(interiorGlow);

  // Ánh sáng vàng ấm hắt từ ngôi nhà ra tuyết
  const cabinGlow = new THREE.PointLight(0xffad48, 6.2, 13.5);
  cabinGlow.position.set(0, 1.6, 2.55);
  group.add(cabinGlow);

  const sideGlow = new THREE.PointLight(0xffb357, 3.0, 9.0);
  sideGlow.position.set(2.3, 1.5, -0.2);
  group.add(sideGlow);

  // Làn khói mềm mịn bay lên từ ống khói
  const smokeParticles: THREE.Sprite[] = [];
  for (let i = 0; i < 9; i++) {
    const smokeMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    });
    const puff = new THREE.Sprite(smokeMat);
    puff.position.set(0.95, 4.2 + i * 0.36, -0.65);
    puff.userData = { offset: i / 9 };
    group.add(puff);
    smokeParticles.push(puff);
  }

  const cat = buildCabinCat();
  cat.group.position.set(0.58, 0.45, 1.65);
  cat.group.scale.setScalar(0.48);
  group.add(cat.group);

  group.position.set(-5.9, 0, -4.6);
  group.rotation.y = 0.62;
  return { group, smokeParticles, fireplaceFlames, fireplaceGlow, cat };
}

/**
 * Con đường mùa đông uốn lượn lát phiến đá phủ sương + hàng đèn lồng cổ điển
 * + hàng rào gỗ thấp dọc lối đi dẫn vào ngôi nhà gỗ.
 */
export function buildWinterPath(): THREE.Group {
  const pathGroup = new THREE.Group();

  // Đường cong uốn lượn từ tiền cảnh -> qua cạnh cây thông -> đến hiên nhà gỗ
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.6, 0.02, 13.5),
    new THREE.Vector3(1.1, 0.02, 9.0),
    new THREE.Vector3(-1.8, 0.02, 4.8),
    new THREE.Vector3(-3.3, 0.02, 0.8),
    new THREE.Vector3(-4.5, 0.03, -2.5),
    new THREE.Vector3(-6.3, 0.03, -6.8),
    new THREE.Vector3(-7.5, 0.03, -9.4),
  ]);

  // Lớp tuyết nén mượt màu xanh xám dịu tạo lòng đường
  const roadPoints = curve.getSpacedPoints(48);
  const roadMat = new THREE.MeshStandardMaterial({
    color: 0x9fb3cc,
    roughness: 0.88,
    metalness: 0.04,
  });
  const roadSegmentGeo = new THREE.CylinderGeometry(0.92, 0.96, 0.04, 14);
  roadPoints.forEach((pt, idx) => {
    const seg = new THREE.Mesh(roadSegmentGeo, roadMat);
    seg.position.set(pt.x, 0.015, pt.z);
    const widthScale = 0.92 + Math.sin(idx * 0.4) * 0.08;
    seg.scale.set(widthScale, 1, 1.15);
    seg.receiveShadow = true;
    pathGroup.add(seg);
  });

  // Các phiến đá tự nhiên lát so le dọc theo lòng đường
  const stoneMats = [
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.9, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x738296, roughness: 0.88, flatShading: true }),
  ];
  const stoneGeo = new THREE.CylinderGeometry(0.36, 0.42, 0.07, 7);

  const stoneSteps = 26;
  for (let i = 0; i < stoneSteps; i++) {
    const t = i / (stoneSteps - 1);
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const offsetSide = (i % 2 === 0 ? 1 : -1) * (0.2 + ((i * 7) % 5) * 0.035);
    const stone = new THREE.Mesh(stoneGeo, stoneMats[i % stoneMats.length]);
    stone.position.set(
      pt.x + normal.x * offsetSide,
      0.04,
      pt.z + normal.z * offsetSide,
    );
    stone.scale.set(0.85 + (i % 3) * 0.18, 1, 0.72 + (i % 2) * 0.2);
    stone.rotation.y = i * 1.1;
    stone.receiveShadow = true;
    pathGroup.add(stone);
  }

  // Hàng cột đèn lồng cổ điển hai bên con đường
  const postMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.7,
    roughness: 0.35,
  });
  const lanternGlowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffd275).multiplyScalar(1.95),
  });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.65 });

  const lampIndices = [
    { t: 0.14, side: -1 },
    { t: 0.28, side: 1 },
    { t: 0.48, side: -1 },
    { t: 0.66, side: 1 },
    { t: 0.85, side: -1 },
  ];

  lampIndices.forEach(({ t, side }, idx) => {
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();

    const lamp = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.24, 8), postMat);
    base.position.y = 0.12;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.052, 1.55, 8), postMat);
    pole.position.y = 0.95;
    pole.castShadow = true;

    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.24, 6), lanternGlowMat);
    glass.position.y = 1.82;

    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.14, 6), postMat);
    hat.position.y = 1.99;

    const hatSnow = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.08, 6), snowCapMat);
    hatSnow.position.y = 2.04;

    lamp.add(base, pole, glass, hat, hatSnow);

    // Gắn ánh sáng thật cho các đèn gần trung tâm để hắt xuống con đường tuyết
    if (idx >= 1) {
      const ptLight = new THREE.PointLight(0xffb85c, 2.6, 6.5);
      ptLight.position.y = 1.82;
      lamp.add(ptLight);
    }

    lamp.position.set(
      pt.x + normal.x * side * 1.15,
      0,
      pt.z + normal.z * side * 1.15,
    );
    pathGroup.add(lamp);
  });

  // Hàng rào gỗ thấp phủ tuyết bên sườn con đường hướng về ngôi nhà
  const fenceWoodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.88 });
  const fencePostGeo = new THREE.BoxGeometry(0.09, 0.62, 0.09);
  const fencePoints = [0.55, 0.66, 0.77, 0.88];
  const postPositions: THREE.Vector3[] = [];

  fencePoints.forEach((t) => {
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const normal = new THREE.Vector3(-tangent.z, 0, tangent.x).normalize();
    const pos = new THREE.Vector3(
      pt.x + normal.x * -1.32,
      0.31,
      pt.z + normal.z * -1.32,
    );
    postPositions.push(pos);

    const post = new THREE.Mesh(fencePostGeo, fenceWoodMat);
    post.position.copy(pos);
    post.castShadow = true;
    const postSnow = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.05, 0.11), snowCapMat);
    postSnow.position.set(pos.x, pos.y + 0.32, pos.z);
    pathGroup.add(post, postSnow);
  });

  for (let i = 0; i < postPositions.length - 1; i++) {
    const a = postPositions[i];
    const b = postPositions[i + 1];
    const dist = a.distanceTo(b);
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const angle = Math.atan2(b.x - a.x, b.z - a.z);

    [0.14, -0.06].forEach((yOff) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(0.05, 0.07, dist),
        fenceWoodMat,
      );
      rail.position.set(mid.x, mid.y + yOff, mid.z);
      rail.rotation.y = angle;
      pathGroup.add(rail);
    });
  }

  return pathGroup;
}

/**
 * Rừng thông nhiều kích cỡ phân tầng tự nhiên từ gần đến xa,
 * những cây gần trung tâm & ven đường được trang trí đèn LED vàng ấm và quả châu.
 */
interface SurroundingTreePosition {
  x: number;
  z: number;
  y: number;
  scale: number;
  rotation: number;
}

function buildDistantTreeImages(
  treePositions: SurroundingTreePosition[],
): THREE.Mesh {
  const atlas = document.createElement('canvas');
  atlas.width = 512;
  atlas.height = 256;
  const context = atlas.getContext('2d');
  if (!context) {
    throw new Error('Unable to create the distant tree image texture.');
  }

  const variants = [
    { dark: '#17382f', light: '#3e6850', width: 0.9 },
    { dark: '#1b3d34', light: '#4b7057', width: 1.04 },
    { dark: '#183a34', light: '#3c6250', width: 0.97 },
    { dark: '#1b3b31', light: '#4c6b52', width: 1.08 },
  ];

  variants.forEach((variant, index) => {
    const centerX = index * 128 + 64;
    const foliage = context.createLinearGradient(0, 0, 0, 256);
    foliage.addColorStop(0, variant.light);
    foliage.addColorStop(1, variant.dark);
    context.fillStyle = foliage;

    context.save();
    context.translate(centerX, 0);
    context.beginPath();
    context.rect(-64, 0, 128, 256);
    context.clip();
    const glow = context.createRadialGradient(0, 144, 6, 0, 144, 62);
    glow.addColorStop(0, 'rgba(177, 225, 188, 0.18)');
    glow.addColorStop(0.62, 'rgba(177, 225, 188, 0.1)');
    glow.addColorStop(1, 'rgba(177, 225, 188, 0)');
    context.fillStyle = glow;
    context.fillRect(-64, 76, 128, 136);

    for (let tier = 0; tier < 5; tier++) {
      const top = 8 + tier * 42;
      const width = (14 + tier * 9) * variant.width;
      context.beginPath();
      context.moveTo(0, top);
      context.lineTo(width, top + 36);
      context.lineTo(width * 0.54, top + 33);
      context.lineTo(width, top + 62);
      context.lineTo(-width, top + 62);
      context.lineTo(-width * 0.54, top + 33);
      context.lineTo(-width, top + 36);
      context.closePath();
      context.fill();

      context.beginPath();
      context.moveTo(-width * 0.52, top + 34);
      context.lineTo(0, top + 41);
      context.lineTo(width * 0.52, top + 34);
      context.strokeStyle = 'rgba(220, 235, 235, 0.36)';
      context.lineWidth = 2;
      context.stroke();
    }

    context.fillStyle = '#35453f';
    context.fillRect(-3, 224, 6, 32);
    context.restore();
  });

  const texture = new THREE.CanvasTexture(atlas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const positions = new Float32Array(treePositions.length * 12);
  const uvs = new Float32Array(treePositions.length * 8);
  const indices = new Uint16Array(treePositions.length * 6);

  treePositions.forEach((tree, index) => {
    const angle = Math.atan2(tree.z, tree.x);
    const height = 4.05 * tree.scale;
    const halfWidth = 1.5 * tree.scale;
    const tangentX = -Math.sin(angle);
    const tangentZ = Math.cos(angle);
    const vertex = index * 4;
    const positionOffset = vertex * 3;
    const uvOffset = vertex * 2;
    const variant = index % variants.length;
    const u0 = (variant * 128 + 1) / atlas.width;
    const u1 = ((variant + 1) * 128 - 1) / atlas.width;

    positions.set(
      [
        tree.x - tangentX * halfWidth, tree.y, tree.z - tangentZ * halfWidth,
        tree.x + tangentX * halfWidth, tree.y, tree.z + tangentZ * halfWidth,
        tree.x + tangentX * halfWidth, tree.y + height, tree.z + tangentZ * halfWidth,
        tree.x - tangentX * halfWidth, tree.y + height, tree.z - tangentZ * halfWidth,
      ],
      positionOffset,
    );
    uvs.set([u0, 0, u1, 0, u1, 1, u0, 1], uvOffset);
    indices.set(
      [vertex, vertex + 1, vertex + 2, vertex, vertex + 2, vertex + 3],
      index * 6,
    );
  });

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.computeVertexNormals();

  const material = new THREE.MeshBasicMaterial({
    map: texture,
    transparent: true,
    alphaTest: 0.08,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geometry, material);
}

export function buildSurroundingTrees(): THREE.Group {
  const forest = new THREE.Group();

  const leafShades = [
    new THREE.MeshStandardMaterial({ color: 0x093d2b, roughness: 0.78, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x0c4a34, roughness: 0.74, flatShading: true }),
    new THREE.MeshStandardMaterial({ color: 0x073324, roughness: 0.82, flatShading: true }),
  ];
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xeaf2ff,
    roughness: 0.68,
    flatShading: true,
  });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x452816, roughness: 0.9 });
  const warmBulbMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffd778).multiplyScalar(1.85),
  });
  const redOrnaMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    metalness: 0.8,
    roughness: 0.2,
  });
  const goldOrnaMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.85,
    roughness: 0.16,
  });

  // Kiểm tra để không đặt cây chặn trên con đường, cabin, cây thông chính hoặc người tuyết
  const isClearSpot = (x: number, z: number): boolean => {
    const distOrigin = Math.hypot(x, z);
    if (distOrigin < 6.4) return false; // chừa khoảng sân trung tâm
    if (Math.hypot(x - -5.9, z - -4.6) < 4.5) return false; // chừa khu vực cabin
    if (Math.hypot(x - 3.15, z - 1.65) < 2.6) return false; // chừa người tuyết
    if (Math.hypot(x - 13, z - -7) < 5.2) return false; // chừa khoảng trống khu cắm trại
    // Chừa hành lang con đường uốn lượn phía trước
    if (z > -2.5 && z < 14 && x > -5.5 && x < 5.0) {
      const roadCenterX = -0.35 * z + 1.8;
      if (Math.abs(x - roadCenterX) < 3.0) return false;
    }
    return true;
  };

  const candidates: Array<{ x: number; z: number; scale: number; decorated: boolean }> = [
    // Vòng trung cảnh (nhiều cây có đèn trang trí quanh thung lũng)
    { x: -7.2, z: 2.8, scale: 1.05, decorated: true },
    { x: -8.6, z: 7.2, scale: 0.95, decorated: true },
    { x: 6.2, z: 4.5, scale: 1.1, decorated: true },
    { x: 7.4, z: -1.8, scale: 1.2, decorated: true },
    { x: 5.5, z: -6.2, scale: 1.0, decorated: true },
    { x: 0.8, z: -7.8, scale: 1.25, decorated: true },
    { x: -2.6, z: -8.6, scale: 1.05, decorated: true },
    { x: -9.8, z: -2.2, scale: 1.15, decorated: true },
    { x: 8.8, z: 7.2, scale: 0.92, decorated: true },
    { x: -7.8, z: 11.2, scale: 0.88, decorated: true },
    { x: 8.4, z: 11.4, scale: 0.95, decorated: true },
  ];

  // Sinh thêm hơn 42 cây thông rừng tạo chiều sâu nhiều lớp
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2 + (i % 3) * 0.11;
    const ring = 11.5 + (i % 5) * 4.2 + Math.sin(i * 3.7) * 1.8;
    const x = Math.cos(angle) * ring;
    const z = Math.sin(angle) * ring;
    if (!isClearSpot(x, z)) continue;
    candidates.push({
      x,
      z,
      scale: 0.78 + ((i * 17) % 10) * 0.075,
      decorated: i % 5 === 0 && ring < 17,
    });
  }

  const bulbGeo = new THREE.SphereGeometry(0.045, 6, 6);
  const ornaGeo = new THREE.SphereGeometry(0.075, 8, 8);
  const treeBranchGeo = new THREE.CylinderGeometry(0.018, 0.065, 1, 6);

  candidates.forEach((c, idx) => {
    const tree = new THREE.Group();
    const s = c.scale;
    const leafMat = leafShades[idx % leafShades.length];

    // Thân gỗ
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14 * s, 0.22 * s, 0.95 * s, 8),
      trunkMat,
    );
    trunk.position.y = 0.45 * s;
    tree.add(trunk);

    // 5 tầng tán thông mềm mại 12 cạnh + lớp tuyết phủ trên mỗi tầng
    const tiers = 5;
    const branchesPerTier = 8;
    const branchCount = tiers * branchesPerTier;
    const branchInstances = new THREE.InstancedMesh(
      treeBranchGeo,
      leafMat,
      branchCount,
    );
    branchInstances.castShadow = false;
    const branchDummy = new THREE.Object3D();
    const branchUp = new THREE.Vector3(0, 1, 0);
    let branchIndex = 0;

    for (let t = 0; t < tiers; t++) {
      const frac = t / (tiers - 1);
      const r = THREE.MathUtils.lerp(1.42, 0.42, frac) * s;
      const h = THREE.MathUtils.lerp(1.38, 0.85, frac) * s;
      const y = (0.98 + t * 0.66) * s;

      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), leafMat);
      cone.position.y = y;
      cone.rotation.y = t * 0.5 + idx;
      cone.castShadow = idx < 18;
      tree.add(cone);

      const snowCap = new THREE.Mesh(
        new THREE.ConeGeometry(r * 0.88, h * 0.42, 12),
        snowMat,
      );
      snowCap.position.y = y + h * 0.28;
      snowCap.rotation.y = t * 0.5 + idx;
      tree.add(snowCap);

      for (let b = 0; b < branchesPerTier; b++) {
        const angle = (b / branchesPerTier) * Math.PI * 2 + t * 0.68 + idx;
        const start = new THREE.Vector3(
          Math.cos(angle) * r * 0.08,
          y - h * 0.06,
          Math.sin(angle) * r * 0.08,
        );
        const tip = new THREE.Vector3(
          Math.cos(angle) * r * 1.04,
          y - h * 0.38,
          Math.sin(angle) * r * 1.04,
        );
        const direction = new THREE.Vector3().subVectors(tip, start);
        const branchLength = direction.length();
        direction.normalize();

        branchDummy.position.copy(start).add(tip).multiplyScalar(0.5);
        branchDummy.quaternion.setFromUnitVectors(branchUp, direction);
        branchDummy.scale.set(1, branchLength, 1);
        branchDummy.updateMatrix();
        branchInstances.setMatrixAt(branchIndex, branchDummy.matrix);

        branchIndex++;
      }

      // Trang trí đèn LED và quả châu cho các cây gần tiền cảnh & đường đi
      if (c.decorated && t < 4) {
        const lightCount = 4 - Math.floor(t / 2);
        for (let b = 0; b < lightCount; b++) {
          const ang = (b / lightCount) * Math.PI * 2 + t * 0.9;
          const bulb = new THREE.Mesh(bulbGeo, warmBulbMat);
          bulb.position.set(
            Math.cos(ang) * r * 0.88,
            y - h * 0.28,
            Math.sin(ang) * r * 0.88,
          );
          tree.add(bulb);

          if ((b + t) % 2 === 0) {
            const orna = new THREE.Mesh(
              ornaGeo,
              (b + idx) % 2 === 0 ? redOrnaMat : goldOrnaMat,
            );
            orna.position.set(
              Math.cos(ang + 0.45) * r * 0.84,
              y - h * 0.35,
              Math.sin(ang + 0.45) * r * 0.84,
            );
            tree.add(orna);
          }
        }
      }
    }

    branchInstances.instanceMatrix.needsUpdate = true;
    tree.add(branchInstances);
    tree.position.set(c.x, 0, c.z);
    tree.rotation.y = (idx * 1.37) % (Math.PI * 2);
    forest.add(tree);
  });

  const outerTreePositions: SurroundingTreePosition[] = [];
  const distantTreePositions: SurroundingTreePosition[] = [];
  let treeIndex = 0;
  let outerRingIndex = 0;
  const addOuterTreeRing = (
    ring: number,
    treeSpacing: number,
    scaleBase: number,
    scaleVariation: number,
    useTreeImages: boolean,
  ) => {
    const count = Math.round((Math.PI * 2 * ring) / treeSpacing);
    for (let i = 0; i < count; i++) {
      const angle =
        (i / count) * Math.PI * 2 +
        (outerRingIndex % 2) * (Math.PI / count);
      const radius =
        (ring + Math.sin(i * 12.9898 + ring) * 1.2) * WORLD_MAP_SCALE;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (Math.abs(x) > 354 || Math.abs(z) > 354) continue;

      const y =
        Math.sin(x * 0.14) * Math.cos(z * 0.13) * 1.1 +
        Math.sin(x * 0.36 + z * 0.28) * 0.28;
      const position = {
        x,
        z,
        y,
        scale: scaleBase + ((treeIndex * 13) % 8) * scaleVariation,
        rotation: (treeIndex * 2.399) % (Math.PI * 2),
      };
      (useTreeImages ? distantTreePositions : outerTreePositions).push(position);
      treeIndex++;
    }
    outerRingIndex++;
  };

  for (let ring = 42; ring <= 144; ring += 9) {
    const isDistantRing = ring >= 108;
    addOuterTreeRing(
      ring,
      16,
      1.25,
      0.085,
      isDistantRing,
    );
  }
  for (let ring = 156; ring <= 336; ring += 36) {
    addOuterTreeRing(ring, 42, 1.25, 0.085, true);
  }

  const treeCount = outerTreePositions.length;
  const trunkInstances = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.14, 0.22, 0.95, 6),
    new THREE.MeshStandardMaterial({ color: 0x452816, roughness: 0.9 }),
    treeCount,
  );
  const leafColors = [0x315e45, 0x3c694a, 0x294f3b];
  const leafInstances = Array.from({ length: 5 }, (_, tier) => {
    const mesh = new THREE.InstancedMesh(
      new THREE.ConeGeometry(
        THREE.MathUtils.lerp(1.42, 0.42, tier / 4),
        THREE.MathUtils.lerp(1.38, 0.85, tier / 4),
        8,
      ),
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.8,
        flatShading: true,
      }),
      treeCount,
    );
    mesh.castShadow = false;
    return mesh;
  });
  const snowInstances = Array.from({ length: 5 }, (_, tier) => {
    const radius = THREE.MathUtils.lerp(1.42, 0.42, tier / 4) * 0.88;
    const height = THREE.MathUtils.lerp(1.38, 0.85, tier / 4) * 0.42;
    const mesh = new THREE.InstancedMesh(
      new THREE.ConeGeometry(radius, height, 8),
      new THREE.MeshStandardMaterial({
        color: 0xeaf2ff,
        roughness: 0.72,
        flatShading: true,
      }),
      treeCount,
    );
    mesh.castShadow = false;
    return mesh;
  });
  const branchesPerTier = 6;
  const branchCount = treeCount * 5 * branchesPerTier;
  const branchInstances = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.018, 0.065, 1, 6),
    new THREE.MeshStandardMaterial({
      color: 0x315e45,
      roughness: 0.82,
      flatShading: true,
    }),
    branchCount,
  );
  branchInstances.castShadow = false;

  const dummy = new THREE.Object3D();
  const branchUp = new THREE.Vector3(0, 1, 0);
  const leafColor = new THREE.Color();
  let branchIndex = 0;
  outerTreePositions.forEach((position, index) => {
    const { x, y, z, scale, rotation } = position;

    dummy.position.set(x, y + 0.45 * scale, z);
    dummy.rotation.set(0, rotation, 0);
    dummy.scale.setScalar(scale);
    dummy.updateMatrix();
    trunkInstances.setMatrixAt(index, dummy.matrix);

    for (let tier = 0; tier < 5; tier++) {
      const tierY = (0.98 + tier * 0.66) * scale;
      dummy.position.set(x, y + tierY, z);
      dummy.rotation.set(0, tier * 0.5 + rotation, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      leafInstances[tier].setMatrixAt(index, dummy.matrix);
      leafColor.set(leafColors[(index + tier) % leafColors.length]);
      leafInstances[tier].setColorAt(index, leafColor);

      const radius = THREE.MathUtils.lerp(1.42, 0.42, tier / 4) * scale;
      const tierHeight = THREE.MathUtils.lerp(1.38, 0.85, tier / 4) * scale;
      dummy.position.y = y + tierY + tierHeight * 0.28;
      dummy.updateMatrix();
      snowInstances[tier].setMatrixAt(index, dummy.matrix);
      for (let branch = 0; branch < branchesPerTier; branch++) {
        const angle =
          (branch / branchesPerTier) * Math.PI * 2 + tier * 0.5 + rotation;
        const start = new THREE.Vector3(
          x + Math.cos(angle) * radius * 0.08,
          y + tierY - tierHeight * 0.06,
          z + Math.sin(angle) * radius * 0.08,
        );
        const tip = new THREE.Vector3(
          x + Math.cos(angle) * radius * 1.04,
          y + tierY - tierHeight * 0.38,
          z + Math.sin(angle) * radius * 1.04,
        );
        const direction = new THREE.Vector3().subVectors(tip, start);
        const branchLength = direction.length();
        direction.normalize();

        dummy.position.copy(start).add(tip).multiplyScalar(0.5);
        dummy.quaternion.setFromUnitVectors(branchUp, direction);
        dummy.scale.set(1, branchLength, 1);
        dummy.updateMatrix();
        branchInstances.setMatrixAt(branchIndex, dummy.matrix);

        branchIndex++;
      }
    }
  });

  trunkInstances.instanceMatrix.needsUpdate = true;
  snowInstances.forEach((mesh) => {
    mesh.instanceMatrix.needsUpdate = true;
  });
  branchInstances.instanceMatrix.needsUpdate = true;
  forest.add(trunkInstances, ...leafInstances, ...snowInstances, branchInstances);
  forest.add(buildDistantTreeImages(distantTreePositions));

  return forest;
}

