import * as THREE from "three";
import type { ThemeConfig } from "../types/christmas";
import { WORLD_MAP_SCALE } from "./worldConfig";

export function createSnowflakeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128);
    // Hào quang mềm ở tâm
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 58);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.32, "rgba(235, 246, 255, 0.85)");
    grad.addColorStop(0.7, "rgba(200, 230, 255, 0.25)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    // Vẽ tinh thể tuyết 6 nhánh mảnh
    ctx.save();
    ctx.translate(64, 64);
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      ctx.rotate(Math.PI / 3);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -40);
      ctx.moveTo(0, -18);
      ctx.lineTo(10, -28);
      ctx.moveTo(0, -18);
      ctx.lineTo(-10, -28);
      ctx.moveTo(0, -30);
      ctx.lineTo(7, -37);
      ctx.moveTo(0, -30);
      ctx.lineTo(-7, -37);
      ctx.stroke();
    }
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function createSoftGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.25, "rgba(255, 250, 230, 0.85)");
    grad.addColorStop(0.65, "rgba(255, 230, 180, 0.25)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export interface AuroraDomeHandle {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  updateTheme: (theme: ThemeConfig) => void;
}

export function createSkyAuroraDome(theme: ThemeConfig): AuroraDomeHandle {
  const geometry = new THREE.SphereGeometry(700, 48, 32);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      uTime: { value: 0 },
      uSkyTop: { value: new THREE.Color(theme.skyTop) },
      uSkyBottom: { value: new THREE.Color(theme.skyBottom) },
      uAurora1: { value: new THREE.Color(theme.auroraPrimary) },
      uAurora2: { value: new THREE.Color(theme.auroraSecondary) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 worldPosition = modelMatrix * vec4(position, 1.0);
        vWorldPos = worldPosition.xyz;
        gl_Position = projectionMatrix * viewMatrix * worldPosition;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uSkyTop;
      uniform vec3 uSkyBottom;
      uniform vec3 uAurora1;
      uniform vec3 uAurora2;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.05;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 col = mix(uSkyBottom, uSkyTop, smoothstep(0.45, 0.94, h));

        // Chiếu hướng nhìn lên mái vòm để tạo dải lụa cực quang nhiều lớp
        vec2 skyUV = dir.xz / (max(dir.y, 0.08) + 0.35);
        float ribbon1Path = sin(skyUV.x * 1.45 + uTime * 0.22) * 0.38
                          + cos(skyUV.x * 0.7 - uTime * 0.14) * 0.25;
        float dist1 = abs(skyUV.y + 0.72 - ribbon1Path);
        float ribbon1 = exp(-dist1 * 4.4);

        float ribbon2Path = cos(skyUV.x * 1.2 - uTime * 0.18 + 1.3) * 0.44
                          + sin(skyUV.x * 2.1 + uTime * 0.25) * 0.16;
        float dist2 = abs(skyUV.y + 0.32 - ribbon2Path);
        float ribbon2 = exp(-dist2 * 5.2);

        // Tia rèm cực quang dọc lấp lánh
        float curtainNoise = fbm(vec2(skyUV.x * 4.8 + uTime * 0.16, skyUV.y * 1.4 - uTime * 0.08));
        float verticalStreaks = smoothstep(0.25, 0.85, sin(skyUV.x * 16.0 + curtainNoise * 6.5 + uTime * 0.65) * 0.5 + 0.5);
        float skyMask = smoothstep(0.04, 0.26, dir.y) * smoothstep(0.96, 0.38, dir.y);

        float intensity1 = ribbon1 * (0.48 + 0.52 * curtainNoise) * (0.55 + 0.45 * verticalStreaks);
        float intensity2 = ribbon2 * (0.42 + 0.58 * curtainNoise) * (0.45 + 0.55 * verticalStreaks);

        vec3 coreColor = mix(uAurora1, vec3(0.45, 1.0, 0.82), 0.38);
        vec3 outerColor = mix(uAurora2, vec3(0.68, 0.42, 0.98), 0.35);

        col += coreColor * intensity1 * skyMask * 0.85;
        col += outerColor * intensity2 * skyMask * 0.65;

        // Vầng sáng cực quang tổng thể nhẹ trên bầu trời
        float ambientAurora = smoothstep(0.1, 0.65, dir.y) * (0.06 + 0.06 * curtainNoise);
        col += mix(uAurora1, uAurora2, 0.5) * ambientAurora;

        // Ánh trăng bạc sáng dịu phía trên bầu trời cực quang
        vec3 moonDir = normalize(vec3(-0.34, 0.52, -0.78));
        float moonDot = max(dot(dir, moonDir), 0.0);
        float moonDisc = smoothstep(0.9983, 0.9991, moonDot);
        float moonHalo = pow(moonDot, 32.0) * 0.42;
        col += vec3(0.94, 0.97, 1.0) * (moonDisc * 1.2 + moonHalo);

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const mesh = new THREE.Mesh(geometry, material);
  return {
    mesh,
    material,
    updateTheme(nextTheme: ThemeConfig) {
      material.uniforms.uSkyTop.value.set(nextTheme.skyTop);
      material.uniforms.uSkyBottom.value.set(nextTheme.skyBottom);
      material.uniforms.uAurora1.value.set(nextTheme.auroraPrimary);
      material.uniforms.uAurora2.value.set(nextTheme.auroraSecondary);
    },
  };
}

export function createSnowSurfaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#e2eeff";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 3600; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const shade = 215 + Math.floor(Math.random() * 40);
      ctx.fillStyle = `rgb(${shade}, ${Math.min(255, shade + 6)}, 255)`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(112 * WORLD_MAP_SCALE, 112 * WORLD_MAP_SCALE);
  texture.needsUpdate = true;
  return texture;
}

export function buildSnowGround(): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(
    720 * WORLD_MAP_SCALE,
    720 * WORLD_MAP_SCALE,
    240,
    240,
  );
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const z = pos.getZ(i);
    const dist = Math.sqrt(x * x + z * z);
    // Giữ vùng sân trung tâm, cabin và hành lang con đường phẳng tự nhiên
    const pathZone = z > -5.5 && z < 15 && x > -7.5 && x < 5.5;
    const flatRadius = pathZone ? 8.5 : 4.8;
    const flatMask = THREE.MathUtils.smoothstep(
      dist,
      flatRadius,
      flatRadius + 9.5,
    );
    const hill =
      (Math.sin(x * 0.14) * Math.cos(z * 0.13) * 1.1 +
        Math.sin(x * 0.36 + z * 0.28) * 0.28) *
      flatMask;
    pos.setY(i, hill);
  }
  geo.computeVertexNormals();

  const snowSurfTex = createSnowSurfaceTexture();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xdceafc,
    map: snowSurfTex,
    bumpMap: snowSurfTex,
    bumpScale: 0.08,
    roughness: 0.8,
    metalness: 0.05,
  });

  const ground = new THREE.Mesh(geo, mat);
  ground.receiveShadow = true;
  return ground;
}

export function buildDistantMountains(): THREE.Group {
  const mountains = new THREE.Group();
  const rockSnowMat = new THREE.MeshStandardMaterial({
    color: 0x263e60,
    roughness: 0.92,
    flatShading: true,
  });
  const peakSnowMat = new THREE.MeshStandardMaterial({
    color: 0xdce9fb,
    roughness: 0.78,
    flatShading: true,
  });

  const addPeak = (
    parent: THREE.Group,
    x: number,
    z: number,
    radius: number,
    height: number,
    rotation: number,
  ) => {
    const peak = new THREE.Group();
    const rock = new THREE.Mesh(
      new THREE.ConeGeometry(radius, height, 8),
      rockSnowMat,
    );
    rock.position.y = height * 0.48;
    rock.rotation.y = rotation;
    peak.add(rock);

    const snowCapHeight = height * 0.4;
    const snowCap = new THREE.Mesh(
      new THREE.ConeGeometry(radius * 0.61, snowCapHeight, 8),
      peakSnowMat,
    );
    snowCap.position.y = height * 0.82;
    snowCap.rotation.y = rotation;
    peak.add(snowCap);

    peak.position.set(x, -0.5, z);
    parent.add(peak);
  };

  const ridgeLayers = [
    { count: 15, distance: 350, height: 29, radius: 17, phase: 0 },
    { count: 13, distance: 320, height: 24, radius: 15, phase: 0.18 },
    { count: 11, distance: 290, height: 19, radius: 12, phase: 0.42 },
  ];

  ridgeLayers.forEach((ridge, layer) => {
    for (let i = 0; i < ridge.count; i++) {
      const angle =
        ((i + ridge.phase) / ridge.count) * Math.PI * 2 +
        Math.sin(i * 2.1 + layer) * 0.035;
      const distance = ridge.distance + ((i * 7 + layer * 3) % 5) * 2.2;
      const height = ridge.height + ((i * 11 + layer * 5) % 6) * 2.4;
      const radius = ridge.radius + ((i * 3 + layer) % 4) * 1.6;
      const cluster = new THREE.Group();

      addPeak(cluster, 0, 0, radius, height, i * 0.73);

      const flankHeight = height * (0.54 + (i % 3) * 0.06);
      const flankRadius = radius * 0.7;
      addPeak(
        cluster,
        -radius * 0.62,
        radius * 0.2,
        flankRadius,
        flankHeight,
        i * 0.41 + 0.8,
      );
      addPeak(
        cluster,
        radius * 0.66,
        radius * 0.16,
        flankRadius * 0.88,
        flankHeight * 0.82,
        i * 0.57 + 1.6,
      );

      cluster.position.set(
        Math.cos(angle) * distance,
        0,
        Math.sin(angle) * distance,
      );
      cluster.rotation.y = -angle + Math.PI / 2;
      mountains.add(cluster);
    }
  });

  mountains.scale.setScalar(WORLD_MAP_SCALE);
  return mountains;
}

export interface ChristmasTreeHandle {
  group: THREE.Group;
  lightsMesh: THREE.InstancedMesh;
  lightCount: number;
  lightPhases: Float32Array;
  starMesh: THREE.Mesh;
  starLight: THREE.PointLight;
}

export function buildMainChristmasTree(): ChristmasTreeHandle {
  const group = new THREE.Group();

  // Thân cây gỗ
  const trunkGeo = new THREE.CylinderGeometry(0.28, 0.42, 1.4, 12);
  const trunkMat = new THREE.MeshStandardMaterial({
    color: 0x4a2c18,
    roughness: 0.9,
  });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.7;
  trunk.castShadow = true;
  group.add(trunk);

  // Tán lá thông xếp lớp với các nhánh tuyết phủ tự nhiên
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x0b4f36,
    roughness: 0.68,
    metalness: 0.05,
    flatShading: true,
  });
  const snowBoughMat = new THREE.MeshStandardMaterial({
    color: 0xeff6ff,
    roughness: 0.62,
    metalness: 0.05,
  });
  const snowBoughGeo = new THREE.SphereGeometry(1, 9, 7);
  const tierBranchCounts = [16, 14, 12, 10, 9, 8, 7];
  const branchCount = tierBranchCounts.reduce((sum, count) => sum + count, 0);
  const branchInstances = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.025, 0.085, 1, 6),
    new THREE.MeshStandardMaterial({
      color: 0x17452f,
      roughness: 0.82,
      flatShading: true,
    }),
    branchCount,
  );
  const foliageInstances = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      flatShading: true,
    }),
    branchCount * 2,
  );
  const snowTipInstances = new THREE.InstancedMesh(
    new THREE.SphereGeometry(1, 8, 6),
    snowBoughMat,
    branchCount,
  );
  const foliageColors = [0x1b5b3e, 0x246b49, 0x124b35];
  const foliageColor = new THREE.Color();
  const branchDummy = new THREE.Object3D();
  const branchUp = new THREE.Vector3(0, 1, 0);
  const branchForward = new THREE.Vector3(0, 0, 1);
  let branchIndex = 0;
  let foliageIndex = 0;
  const tierCount = 7;
  const ornaments: Array<{ pos: THREE.Vector3; color: number; size: number }> =
    [];
  const ornamentColors = [0xf5c542, 0xd92638, 0xf8fafc, 0xfb923c];
  const bellGeometry = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.1, 0),
      new THREE.Vector2(0.17, 0.035),
      new THREE.Vector2(0.19, 0.1),
      new THREE.Vector2(0.16, 0.18),
      new THREE.Vector2(0.11, 0.26),
      new THREE.Vector2(0.065, 0.32),
    ],
    12,
  );
  const bellMaterials = [
    new THREE.MeshStandardMaterial({
      color: 0xf5c542,
      metalness: 0.9,
      roughness: 0.16,
      emissive: 0x7a4b08,
      emissiveIntensity: 0.12,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xc6283d,
      metalness: 0.72,
      roughness: 0.2,
      emissive: 0x4a0712,
      emissiveIntensity: 0.1,
    }),
  ];
  const bellRingGeometry = new THREE.TorusGeometry(0.065, 0.018, 6, 12);
  const bellClapperGeometry = new THREE.SphereGeometry(0.045, 8, 8);

  for (let i = 0; i < tierCount; i++) {
    const t = i / (tierCount - 1);
    const radius = THREE.MathUtils.lerp(2.65, 0.58, t);
    const height = THREE.MathUtils.lerp(1.95, 1.15, t);
    const yPos = 1.6 + i * 0.88;

    const coneGeo = new THREE.ConeGeometry(radius, height, 18);
    const cone = new THREE.Mesh(coneGeo, leafMat);
    cone.position.y = yPos;
    cone.rotation.y = i * 0.45;
    cone.castShadow = true;
    cone.receiveShadow = true;
    group.add(cone);

    const snowBoughCount = Math.max(4, Math.round(radius * 5));
    const boughSize = THREE.MathUtils.lerp(0.25, 0.13, t);
    for (let b = 0; b < snowBoughCount; b++) {
      const angle = (b / snowBoughCount) * Math.PI * 2 + i * 0.47;
      const branchRadius = radius * (0.69 + (b % 3) * 0.045);
      const snowBough = new THREE.Mesh(snowBoughGeo, snowBoughMat);
      snowBough.scale.set(
        boughSize * 1.4,
        boughSize * 0.42,
        boughSize * 0.72,
      );
      snowBough.position.set(
        Math.cos(angle) * branchRadius,
        yPos - height * 0.2 + (b % 2) * 0.055,
        Math.sin(angle) * branchRadius,
      );
      snowBough.rotation.y = -angle;
      snowBough.rotation.z = Math.cos(angle) * 0.12;
      group.add(snowBough);
    }

    const branchesOnTier = tierBranchCounts[i];
    for (let b = 0; b < branchesOnTier; b++) {
      const angle = (b / branchesOnTier) * Math.PI * 2 + i * 0.39;
      const start = new THREE.Vector3(
        Math.cos(angle) * radius * 0.08,
        yPos - height * 0.08,
        Math.sin(angle) * radius * 0.08,
      );
      const tip = new THREE.Vector3(
        Math.cos(angle) * radius * 1.04,
        yPos - height * 0.42,
        Math.sin(angle) * radius * 1.04,
      );
      const direction = new THREE.Vector3().subVectors(tip, start);
      const branchLength = direction.length();
      direction.normalize();

      branchDummy.position.copy(start).add(tip).multiplyScalar(0.5);
      branchDummy.quaternion.setFromUnitVectors(branchUp, direction);
      branchDummy.scale.set(1, branchLength, 1);
      branchDummy.updateMatrix();
      branchInstances.setMatrixAt(branchIndex, branchDummy.matrix);

      [0.68, 0.99].forEach((distanceRatio, tuftIndex) => {
        const tuft = new THREE.Vector3().lerpVectors(start, tip, distanceRatio);
        branchDummy.position.copy(tuft);
        branchDummy.quaternion.setFromUnitVectors(branchForward, direction);
        branchDummy.scale.set(
          boughSize * (0.9 - tuftIndex * 0.12),
          boughSize * 0.38,
          boughSize * (1.7 - tuftIndex * 0.24),
        );
        branchDummy.updateMatrix();
        foliageInstances.setMatrixAt(foliageIndex, branchDummy.matrix);
        foliageColor.set(foliageColors[(b + i + tuftIndex) % foliageColors.length]);
        foliageInstances.setColorAt(foliageIndex, foliageColor);
        foliageIndex++;
      });

      branchDummy.position.copy(tip);
      branchDummy.quaternion.setFromUnitVectors(branchForward, direction);
      branchDummy.scale.set(boughSize * 1.05, boughSize * 0.36, boughSize * 1.35);
      branchDummy.updateMatrix();
      snowTipInstances.setMatrixAt(branchIndex, branchDummy.matrix);
      branchIndex++;
    }

    // Quả châu treo quanh rìa tầng lá
    const ballsOnTier = Math.max(3, Math.round(7 - i * 0.7));
    for (let b = 0; b < ballsOnTier; b++) {
      const angle = (b / ballsOnTier) * Math.PI * 2 + i * 0.7;
      const r = radius * 0.88;
      ornaments.push({
        pos: new THREE.Vector3(
          Math.cos(angle) * r,
          yPos - height * 0.36,
          Math.sin(angle) * r,
        ),
        color: ornamentColors[(i + b) % ornamentColors.length],
        size: THREE.MathUtils.lerp(0.14, 0.09, t),
      });
    }

    const bellAngle = i * 2.37 + 0.35;
    const bellScale = THREE.MathUtils.lerp(0.95, 0.68, t);
    const bell = new THREE.Group();
    const bellBody = new THREE.Mesh(
      bellGeometry,
      bellMaterials[i % bellMaterials.length],
    );
    bellBody.scale.setScalar(bellScale);
    const bellRing = new THREE.Mesh(
      bellRingGeometry,
      bellMaterials[i % bellMaterials.length],
    );
    bellRing.rotation.x = Math.PI / 2;
    bellRing.position.y = 0.31 * bellScale;
    bellRing.scale.setScalar(bellScale);
    const clapper = new THREE.Mesh(
      bellClapperGeometry,
      bellMaterials[i % bellMaterials.length],
    );
    clapper.position.y = -0.035 * bellScale;
    clapper.scale.setScalar(bellScale);
    bell.add(bellBody, bellRing, clapper);
    bell.position.set(
      Math.cos(bellAngle) * radius * 0.78,
      yPos - height * 0.13,
      Math.sin(bellAngle) * radius * 0.78,
    );
    bell.rotation.z = Math.cos(bellAngle) * 0.12;
    group.add(bell);
  }

  branchInstances.instanceMatrix.needsUpdate = true;
  foliageInstances.instanceMatrix.needsUpdate = true;
  if (foliageInstances.instanceColor) foliageInstances.instanceColor.needsUpdate = true;
  snowTipInstances.instanceMatrix.needsUpdate = true;
  group.add(branchInstances, foliageInstances, snowTipInstances);

  // Tạo các quả châu kim loại lấp lánh
  const ballGeo = new THREE.SphereGeometry(1, 14, 14);
  ornaments.forEach((o) => {
    const mat = new THREE.MeshStandardMaterial({
      color: o.color,
      metalness: 0.88,
      roughness: 0.14,
      emissive: o.color,
      emissiveIntensity: 0.16,
    });
    const ball = new THREE.Mesh(ballGeo, mat);
    ball.scale.setScalar(o.size);
    ball.position.copy(o.pos);
    group.add(ball);
  });

  // Dải đèn LED xoắn ốc dùng InstancedMesh (HDR bloom rực rỡ)
  const lightCount = 210;
  const lightGeo = new THREE.SphereGeometry(0.052, 8, 8);
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const lightsMesh = new THREE.InstancedMesh(lightGeo, lightMat, lightCount);
  const lightPhases = new Float32Array(lightCount);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < lightCount; i++) {
    const frac = i / (lightCount - 1);
    const y = 1.05 + frac * 6.2;
    const maxR = THREE.MathUtils.lerp(2.58, 0.24, frac);
    const spiralAngle = frac * Math.PI * 2 * 7.5;
    dummy.position.set(
      Math.cos(spiralAngle) * maxR,
      y,
      Math.sin(spiralAngle) * maxR,
    );
    dummy.updateMatrix();
    lightsMesh.setMatrixAt(i, dummy.matrix);
    lightsMesh.setColorAt(i, new THREE.Color(0xffd27d).multiplyScalar(1.8));
    lightPhases[i] = Math.random() * Math.PI * 2;
  }
  lightsMesh.instanceMatrix.needsUpdate = true;
  if (lightsMesh.instanceColor) lightsMesh.instanceColor.needsUpdate = true;
  group.add(lightsMesh);

  // Ngôi sao 5 cánh 3D vát cạnh trên đỉnh cây
  const starShape = new THREE.Shape();
  const outerR = 0.48;
  const innerR = 0.21;
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const sx = Math.cos(angle) * r;
    const sy = -Math.sin(angle) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();

  const starGeo = new THREE.ExtrudeGeometry(starShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  starGeo.center();

  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffdf6b,
    emissive: 0xffc83d,
    emissiveIntensity: 1.9,
    metalness: 0.75,
    roughness: 0.18,
  });
  const starMesh = new THREE.Mesh(starGeo, starMat);
  starMesh.position.y = 7.75;
  group.add(starMesh);

  const starLight = new THREE.PointLight(0xffd269, 3.8, 12);
  starLight.position.set(0, 7.75, 0.2);
  group.add(starLight);

  return { group, lightsMesh, lightCount, lightPhases, starMesh, starLight };
}

export function buildGiftBoxes(): THREE.Group {
  const giftsGroup = new THREE.Group();
  const specs = [
    {
      x: -1.68,
      z: 1.58,
      w: 0.72,
      h: 0.56,
      d: 0.72,
      box: 0xb91c1c,
      ribbon: 0xf6d365,
      rot: 0.35,
    },
    {
      x: -0.82,
      z: 2.22,
      w: 0.54,
      h: 0.44,
      d: 0.54,
      box: 0x0f766e,
      ribbon: 0xfef3c7,
      rot: -0.25,
    },
    {
      x: 1.55,
      z: 1.68,
      w: 0.8,
      h: 0.5,
      d: 0.65,
      box: 0x1d4ed8,
      ribbon: 0xfde047,
      rot: -0.5,
    },
    {
      x: 2.1,
      z: 0.72,
      w: 0.52,
      h: 0.64,
      d: 0.52,
      box: 0xd97706,
      ribbon: 0x991b1b,
      rot: 0.18,
    },
    {
      x: 0.35,
      z: 2.38,
      w: 0.62,
      h: 0.4,
      d: 0.58,
      box: 0x9d174d,
      ribbon: 0xfde68a,
      rot: 0.6,
    },
    {
      x: -2.25,
      z: -0.35,
      w: 0.68,
      h: 0.6,
      d: 0.68,
      box: 0x065f46,
      ribbon: 0xfbbf24,
      rot: 0.42,
    },
  ];

  specs.forEach((s) => {
    const gift = new THREE.Group();
    const boxMat = new THREE.MeshStandardMaterial({
      color: s.box,
      roughness: 0.42,
      metalness: 0.12,
    });
    const ribMat = new THREE.MeshStandardMaterial({
      color: s.ribbon,
      roughness: 0.25,
      metalness: 0.68,
      emissive: s.ribbon,
      emissiveIntensity: 0.1,
    });

    const body = new THREE.Mesh(new THREE.BoxGeometry(s.w, s.h, s.d), boxMat);
    body.position.y = s.h / 2;
    body.castShadow = true;
    gift.add(body);

    const lid = new THREE.Mesh(
      new THREE.BoxGeometry(s.w * 1.07, s.h * 0.18, s.d * 1.07),
      boxMat,
    );
    lid.position.y = s.h * 0.94;
    gift.add(lid);

    const rib1 = new THREE.Mesh(
      new THREE.BoxGeometry(s.w * 1.09, s.h * 1.04, s.d * 0.16),
      ribMat,
    );
    rib1.position.y = s.h * 0.52;
    gift.add(rib1);

    const rib2 = new THREE.Mesh(
      new THREE.BoxGeometry(s.w * 0.16, s.h * 1.04, s.d * 1.09),
      ribMat,
    );
    rib2.position.y = s.h * 0.52;
    gift.add(rib2);

    // Nơ trên nắp
    const bowLoopGeo = new THREE.TorusGeometry(s.w * 0.14, s.w * 0.04, 8, 16);
    const bow1 = new THREE.Mesh(bowLoopGeo, ribMat);
    bow1.position.set(-s.w * 0.11, s.h * 1.09, 0);
    bow1.rotation.z = 0.4;
    gift.add(bow1);

    const bow2 = new THREE.Mesh(bowLoopGeo, ribMat);
    bow2.position.set(s.w * 0.11, s.h * 1.09, 0);
    bow2.rotation.z = -0.4;
    gift.add(bow2);

    gift.position.set(s.x, 0, s.z);
    gift.rotation.y = s.rot;
    giftsGroup.add(gift);
  });

  return giftsGroup;
}

export interface SnowmanHandle {
  group: THREE.Group;
  wavingArm: THREE.Group;
}

export function buildSnowman(): SnowmanHandle {
  const snowman = new THREE.Group();
  const snowMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.7,
    metalness: 0.04,
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.5,
  });
  const scarfMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    roughness: 0.6,
  });

  const bottom = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 18, 18),
    snowMat,
  );
  bottom.position.y = 0.56;
  bottom.castShadow = true;
  snowman.add(bottom);

  const middle = new THREE.Mesh(
    new THREE.SphereGeometry(0.45, 18, 18),
    snowMat,
  );
  middle.position.y = 1.38;
  middle.castShadow = true;
  snowman.add(middle);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 18), snowMat);
  head.position.y = 2.02;
  head.castShadow = true;
  snowman.add(head);

  // Cúc áo
  [1.22, 1.42, 1.58].forEach((by) => {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), darkMat);
    btn.position.set(0, by, 0.42);
    snowman.add(btn);
  });

  // Khăn quàng đỏ
  const scarfRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.075, 10, 20),
    scarfMat,
  );
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.75;
  snowman.add(scarfRing);

  const scarfTail = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.45, 0.06),
    scarfMat,
  );
  scarfTail.position.set(0.18, 1.52, 0.28);
  scarfTail.rotation.z = -0.22;
  snowman.add(scarfTail);

  // Mắt & mũi cà rốt
  const eyeGeo = new THREE.SphereGeometry(0.036, 8, 8);
  const eyeL = new THREE.Mesh(eyeGeo, darkMat);
  eyeL.position.set(-0.11, 2.08, 0.28);
  const eyeR = new THREE.Mesh(eyeGeo, darkMat);
  eyeR.position.set(0.11, 2.08, 0.28);
  snowman.add(eyeL, eyeR);

  const nose = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.32, 10),
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 }),
  );
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 2.0, 0.42);
  snowman.add(nose);

  // Mũ chóp đen
  const brim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.38, 0.38, 0.05, 18),
    darkMat,
  );
  brim.position.y = 2.28;
  const hatBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.245, 0.245, 0.08, 18),
    scarfMat,
  );
  hatBand.position.y = 2.34;
  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.22, 0.24, 0.38, 18),
    darkMat,
  );
  crown.position.y = 2.52;
  snowman.add(brim, hatBand, crown);

  // Cánh tay cành cây
  const armMat = new THREE.MeshStandardMaterial({
    color: 0x5c3a21,
    roughness: 0.9,
  });
  const armL = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.72, 6),
    armMat,
  );
  armL.position.set(-0.62, 1.52, 0);
  armL.rotation.z = 1.05;
  const wavingArm = new THREE.Group();
  wavingArm.position.set(0.308, 1.341, 0);
  wavingArm.rotation.z = -1.05;
  const armR = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.035, 0.72, 6),
    armMat,
  );
  armR.position.y = 0.36;
  wavingArm.add(armR);
  snowman.add(armL, wavingArm);

  snowman.position.set(3.15, 0, 1.65);
  snowman.rotation.y = -0.52;
  return { group: snowman, wavingArm };
}

export function buildStarfield(): THREE.Points {
  const starCount = 1100;
  const positions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 45 + Math.random() * 48;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.48; // nửa cầu trên
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) + 4;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.42,
    transparent: true,
    opacity: 0.85,
    sizeAttenuation: true,
  });
  return new THREE.Points(geo, mat);
}
