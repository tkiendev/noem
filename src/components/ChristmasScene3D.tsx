import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import type {
  GreetingData,
  LightPattern,
  SnowIntensity,
  ThemeConfig,
} from '../types/christmas';
import {
  buildDistantMountains,
  buildGiftBoxes,
  buildMainChristmasTree,
  buildSnowGround,
  buildSnowman,
  buildStarfield,
  createSkyAuroraDome,
  createSnowflakeTexture,
  createSoftGlowTexture,
} from '../three/sceneBuilders';
import {
  buildChristmasCamp,
  buildCozyCabin,
  buildFrozenLake,
  buildSurroundingTrees,
  buildWinterPath,
} from '../three/environmentBuilders';
import { audioEngine } from '../utils/audioEngine';

interface ChristmasScene3DProps {
  theme: ThemeConfig;
  snowIntensity: SnowIntensity;
  lightPattern: LightPattern;
  isIntroActive: boolean;
  isCardOpen: boolean;
  greeting: GreetingData;
  isGreetingVisible: boolean;
  burstTrigger: number;
  onRevealComplete?: () => void;
  onSceneReady?: () => void;
}

interface FireworkSpark {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  color: THREE.Color;
  gravity: number;
  drag: number;
}

interface FireworkRocket {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  targetY: number;
  delay: number;
  palette: number[];
}

interface CampfireEmber {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
}

type CameraPhase =
  | 'intro_sky'
  | 'panning_to_tree'
  | 'panning_to_house'
  | 'free';

const TREE_CAMERA_POS = new THREE.Vector3(1.6, 4.86, 17.0);
const TREE_CAMERA_TARGET = new THREE.Vector3(-0.6, 3.1, -0.5);
const HOUSE_CAMERA_POS = new THREE.Vector3(1.6, 5.6, 4.9);
const HOUSE_CAMERA_TARGET = new THREE.Vector3(-5.9, 1.4, -4.6);
const GREETING_CAMERA_ROTATION_DELAY_MS = 2000;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function drawWrappedText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = [];
  text.split(/\r?\n/).forEach((paragraph) => {
    let line = '';
    paragraph.split(/\s+/).forEach((word) => {
      const candidate = line ? `${line} ${word}` : word;
      if (line && context.measureText(candidate).width > maxWidth) {
        lines.push(line);
        line = word;
      } else {
        line = candidate;
      }
    });
    if (line) lines.push(line);
  });
  return lines;
}

interface GreetingCanvasLine {
  text: string;
  font: string;
  color: string;
  y: number;
  shadowBlur: number;
  x: number;
}

interface GreetingTexture {
  texture: THREE.CanvasTexture;
  revealDurationMs: number;
  draw: (progress: number) => void;
}

function createGreetingTexture(
  greeting: GreetingData,
  isPortrait: boolean,
): GreetingTexture {
  const canvas = document.createElement('canvas');
  canvas.width = isPortrait ? 1080 : 1680;
  canvas.height = isPortrait ? 1680 : 1200;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Unable to create a canvas context for the greeting text.');
  }

  const centerX = canvas.width / 2;
  const maxWidth = isPortrait ? 912 : 1440;
  const lines: GreetingCanvasLine[] = [];
  let y = isPortrait ? 132 : 120;
  const addWrappedLines = (
    text: string,
    font: string,
    color: string,
    lineHeight: number,
    shadowBlur = 24,
    x = centerX,
  ) => {
    context.font = font;
    drawWrappedText(context, text, maxWidth).forEach((line) => {
      lines.push({
        text: line,
        font,
        color,
        y,
        shadowBlur,
        x,
      });
      y += lineHeight;
    });
  };

  addWrappedLines(
    `Gửi ${greeting.recipient},`,
    `700 ${isPortrait ? 76 : 77}px "Dancing Script", "Be Vietnam Pro", Arial, sans-serif`,
    '#fde68a',
    isPortrait ? 132 : 152,
  );
  addWrappedLines(
    greeting.title,
    `700 ${isPortrait ? 106 : 116}px "Dancing Script", "Be Vietnam Pro", Arial, sans-serif`,
    '#fff4c2',
    isPortrait ? 127 : 132,
  );
  y += 19;
  addWrappedLines(
    '✦  ✧  ✦',
    '48px Georgia, serif',
    '#f6d365',
    isPortrait ? 97 : 121,
    14,
  );
  addWrappedLines(
    greeting.message,
    `${isPortrait ? 58 : 55}px "Playfair Display", "Be Vietnam Pro", Arial, sans-serif`,
    '#ffffff',
    78,
  );
  y += isPortrait ? 36 : 46;
  const signatureCenterX = isPortrait ? canvas.width * 0.7 : canvas.width - 384;
  addWrappedLines(
    'Thân mến,',
    `italic ${isPortrait ? 42 : 40}px "Playfair Display", "Be Vietnam Pro", Arial, sans-serif`,
    '#e2e8f0',
    71,
    24,
    signatureCenterX,
  );
  addWrappedLines(
    greeting.sender,
    '700 71px "Dancing Script", "Be Vietnam Pro", Arial, sans-serif',
    '#fde68a',
    95,
    24,
    signatureCenterX,
  );

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const graphemeSegmenter = new Intl.Segmenter(undefined, {
    granularity: 'grapheme',
  });
  const lineGraphemes = lines.map((line) => {
    context.font = line.font;
    return {
      segments: Array.from(
        graphemeSegmenter.segment(line.text),
        ({ segment }) => segment,
      ),
      width: context.measureText(line.text).width,
    };
  });
  const totalGraphemes = lineGraphemes.reduce(
    (total, line) => total + line.segments.length,
    0,
  );
  let lastVisibleGraphemeCount = -1;
  const draw = (progress: number) => {
    const visibleGraphemeCount = Math.floor(totalGraphemes * progress);
    if (visibleGraphemeCount === lastVisibleGraphemeCount) return;
    lastVisibleGraphemeCount = visibleGraphemeCount;

    context.clearRect(0, 0, canvas.width, canvas.height);
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.shadowColor = 'rgba(0, 0, 0, 0.9)';
    context.shadowOffsetY = 5;

    let remainingGraphemes = visibleGraphemeCount;
    for (const [index, line] of lines.entries()) {
      if (remainingGraphemes <= 0) break;
      const { segments, width } = lineGraphemes[index];
      const visibleText = segments.slice(0, remainingGraphemes).join('');
      context.font = line.font;
      context.fillStyle = line.color;
      context.shadowBlur = line.shadowBlur;
      context.fillText(visibleText, line.x - width / 2, line.y);
      remainingGraphemes -= segments.length;
    }

    texture.needsUpdate = true;
  };

  draw(0);
  return {
    texture,
    revealDurationMs: THREE.MathUtils.clamp(totalGraphemes * 30, 2500, 8000),
    draw,
  };
}

export function ChristmasScene3D({
  theme,
  snowIntensity,
  lightPattern,
  isIntroActive,
  isCardOpen,
  greeting,
  isGreetingVisible,
  burstTrigger,
  onRevealComplete,
  onSceneReady,
}: ChristmasScene3DProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const themeRef = useRef(theme);
  const snowRef = useRef(snowIntensity);
  const lightRef = useRef(lightPattern);
  const introRef = useRef(isIntroActive);
  const cardOpenRef = useRef(isCardOpen);
  const greetingRef = useRef(greeting);
  const greetingVisibleRef = useRef(isGreetingVisible);
  const onRevealRef = useRef(onRevealComplete);
  const onSceneReadyRef = useRef(onSceneReady);

  const pendingFireworkShowsRef = useRef(0);
  const domeUpdateRef = useRef<((t: ThemeConfig) => void) | null>(null);
  const fogRef = useRef<THREE.FogExp2 | null>(null);

  themeRef.current = theme;
  snowRef.current = snowIntensity;
  lightRef.current = lightPattern;
  introRef.current = isIntroActive;
  cardOpenRef.current = isCardOpen;
  greetingRef.current = greeting;
  greetingVisibleRef.current = isGreetingVisible;
  onRevealRef.current = onRevealComplete;
  onSceneReadyRef.current = onSceneReady;

  useEffect(() => {
    if (domeUpdateRef.current) {
      domeUpdateRef.current(theme);
    }
    if (fogRef.current) {
      fogRef.current.color.set(theme.fogColor);
    }
  }, [theme]);

  useEffect(() => {
    if (burstTrigger > 0) {
      pendingFireworkShowsRef.current += 1;
    }
  }, [burstTrigger]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    let isPortrait = width / height < 0.85;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2(themeRef.current.fogColor, 0.017);
    scene.fog = fog;
    fogRef.current = fog;

    const camera = new THREE.PerspectiveCamera(55, width / height, 0.1, 900);
    // Bắt đầu bằng góc ngước lên bầu trời cực quang & tuyết rơi
    camera.position.set(0, 2.5, 11.4);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    container.appendChild(renderer.domElement);

    // Post-processing Bloom tạo hào quang cho cực quang, ngôi sao, đèn và pháo hoa
    const composer = new EffectComposer(renderer);
    const renderPass = new RenderPass(scene, camera);
    composer.addPass(renderPass);

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.64,
      0.58,
      0.7,
    );
    composer.addPass(bloomPass);

    const outputPass = new OutputPass();
    composer.addPass(outputPass);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 14.2, -22.0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.055;
    controls.enablePan = false;
    controls.minDistance = 6.5;
    controls.maxDistance = 260;
    controls.minPolarAngle = 0.2;
    controls.maxPolarAngle = Math.PI * 0.475;
    controls.enabled = false;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 0.52;
    controls.update();

    let isUserInteracting = false;
    const onControlStart = () => {
      isUserInteracting = true;
    };
    const onControlEnd = () => {
      isUserInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Ánh sáng mùa đông
    const hemiLight = new THREE.HemisphereLight(0xa5d8ff, 0x1e293b, 0.74);
    scene.add(hemiLight);

    const moonDirLight = new THREE.DirectionalLight(0xcbe6ff, 1.35);
    moonDirLight.position.set(-10, 18, -14);
    moonDirLight.castShadow = true;
    moonDirLight.shadow.mapSize.set(1024, 1024);
    moonDirLight.shadow.camera.near = 1;
    moonDirLight.shadow.camera.far = 55;
    moonDirLight.shadow.camera.left = -14;
    moonDirLight.shadow.camera.right = 14;
    moonDirLight.shadow.camera.top = 14;
    moonDirLight.shadow.camera.bottom = -14;
    scene.add(moonDirLight);

    const warmFillLight = new THREE.PointLight(0xffb86c, 2.2, 18);
    warmFillLight.position.set(2.5, 3.8, 3.8);
    scene.add(warmFillLight);

    // Bầu trời cực quang, sao, đồi tuyết, cây thông, quà, người tuyết, cabin
    const dome = createSkyAuroraDome(themeRef.current);
    domeUpdateRef.current = dome.updateTheme;
    scene.add(dome.mesh);

    const stars = buildStarfield();
    scene.add(stars);

    const ground = buildSnowGround();
    scene.add(ground);

    const mountains = buildDistantMountains();
    scene.add(mountains);

    const winterPath = buildWinterPath();
    scene.add(winterPath);

    const frozenLake = buildFrozenLake();
    scene.add(frozenLake.group);

    const tree = buildMainChristmasTree();
    scene.add(tree.group);
    const treeMaterialStates = new Map<
      THREE.MeshStandardMaterial | THREE.MeshBasicMaterial,
      {
        color: THREE.Color;
        emissive: THREE.Color | null;
      }
    >();
    tree.group.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const materials = Array.isArray(object.material)
        ? object.material
        : [object.material];
      materials.forEach((material) => {
        if (
          !(material instanceof THREE.MeshStandardMaterial) &&
          !(material instanceof THREE.MeshBasicMaterial)
        ) {
          return;
        }
        treeMaterialStates.set(material, {
          color: material.color.clone(),
          emissive:
            material instanceof THREE.MeshStandardMaterial
              ? material.emissive.clone()
              : null,
        });
      });
    });

    const gifts = buildGiftBoxes();
    scene.add(gifts);

    const snowman = buildSnowman();
    scene.add(snowman.group);

    const glowTex = createSoftGlowTexture();
    const cabin = buildCozyCabin(glowTex);
    scene.add(cabin.group);

    const forest = buildSurroundingTrees();
    scene.add(forest);

    const christmasCamp = buildChristmasCamp();
    scene.add(christmasCamp.group);

    let greetingTexture = createGreetingTexture(greetingRef.current, isPortrait);
    const greetingGeometry = new THREE.PlaneGeometry(12.24, 8.76);
    const greetingShadowMaterial = new THREE.MeshBasicMaterial({
      map: greetingTexture.texture,
      color: 0x4b3512,
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const greetingShadow = new THREE.Mesh(
      greetingGeometry,
      greetingShadowMaterial,
    );
    greetingShadow.position.z = -0.055;
    const greetingTextMaterial = new THREE.MeshBasicMaterial({
      map: greetingTexture.texture,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    const greetingText = new THREE.Mesh(
      greetingGeometry,
      greetingTextMaterial,
    );
    greetingText.position.z = 0.025;
    const greetingGroup = new THREE.Group();
    greetingGroup.add(greetingShadow, greetingText);
    greetingGroup.position.set(0.7, 4.75, 5.2);
    greetingGroup.visible = false;
    scene.add(greetingGroup);
    const setGreetingLayout = (portrait: boolean) => {
      const horizontalScale = portrait ? 0.44 : 1;
      const verticalScale = portrait ? 0.98 : 1;
      greetingText.scale.set(horizontalScale, verticalScale, 1);
      greetingShadow.scale.set(horizontalScale, verticalScale, 1);
      greetingGroup.position.x = portrait ? 0 : 0.7;
    };
    setGreetingLayout(isPortrait);

    const campfireEmberCount = 28;
    const campfireEmberPositions = new Float32Array(campfireEmberCount * 3);
    const campfireEmberColors = new Float32Array(campfireEmberCount * 3);
    const campfireEmberGeo = new THREE.BufferGeometry();
    campfireEmberGeo.setAttribute(
      'position',
      new THREE.BufferAttribute(campfireEmberPositions, 3),
    );
    campfireEmberGeo.setAttribute(
      'color',
      new THREE.BufferAttribute(campfireEmberColors, 3),
    );
    const campfireEmberMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.18,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const campfireEmbers = new THREE.Points(
      campfireEmberGeo,
      campfireEmberMat,
    );
    scene.add(campfireEmbers);
    const emberParticles: CampfireEmber[] = Array.from(
      { length: campfireEmberCount },
      () => ({
        x: 0.95,
        y: 0.72,
        z: 0.18,
        vx: 0,
        vy: 0,
        vz: 0,
        life: 0,
        maxLife: 0,
      }),
    );
    const resetEmber = (ember: CampfireEmber) => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 0.2 + Math.random() * 0.55;
      ember.x = 0.95 + (Math.random() - 0.5) * 0.3;
      ember.y = 0.62 + Math.random() * 0.25;
      ember.z = 0.18 + (Math.random() - 0.5) * 0.3;
      ember.vx = Math.cos(angle) * speed;
      ember.vy = 0.8 + Math.random() * 1.5;
      ember.vz = Math.sin(angle) * speed;
      ember.life = 0;
      ember.maxLife = 0.35 + Math.random() * 0.65;
    };

    // Hệ thống Tuyết Rơi 3D (2.800 bông tuyết có tinh thể mềm)
    const maxSnowCount = 2800;
    const snowTexture = createSnowflakeTexture();
    const snowPositions = new Float32Array(maxSnowCount * 3);
    const snowVelocities = new Float32Array(maxSnowCount * 3);
    for (let i = 0; i < maxSnowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 48;
      snowPositions[i * 3 + 1] = Math.random() * 28;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 48;

      snowVelocities[i * 3] = (Math.random() - 0.5) * 0.5;
      snowVelocities[i * 3 + 1] = 1.2 + Math.random() * 1.5;
      snowVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }

    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowMat = new THREE.PointsMaterial({
      map: snowTexture,
      color: 0xffffff,
      size: 0.36,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // Hệ thống Pháo Hoa 3D (Quả pháo bay lên + Chùm hạt bung nở nhiều màu)
    const maxSparkCount = 1200;
    const sparkPositions = new Float32Array(maxSparkCount * 3);
    const sparkColors = new Float32Array(maxSparkCount * 3);
    const sparkGeo = new THREE.BufferGeometry();
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPositions, 3));
    sparkGeo.setAttribute('color', new THREE.BufferAttribute(sparkColors, 3));
    sparkGeo.setDrawRange(0, 0);

    const sparkMat = new THREE.PointsMaterial({
      map: glowTex,
      size: 0.54,
      vertexColors: true,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    scene.add(sparkPoints);

    const activeSparks: FireworkSpark[] = [];
    const activeRockets: FireworkRocket[] = [];

    const fireworkPalettes = [
      [0xffdf6b, 0xff9f1c, 0xfff3b0], // Vàng kim rực rỡ
      [0xff4d6d, 0xff8fa3, 0xffdf6b], // Đỏ hồng Giáng Sinh
      [0x34d399, 0x38bdf8, 0xe0f2fe], // Ngọc lam cực quang
      [0xe879f9, 0x818cf8, 0xfef08a], // Tím sao băng & vàng
    ];

    const explodeRocket = (rocket: FireworkRocket) => {
      const count = 155;
      for (let i = 0; i < count; i++) {
        if (activeSparks.length >= maxSparkCount) break;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const isInnerRing = i % 4 === 0;
        const speed = isInnerRing
          ? 2.2 + Math.random() * 1.8
          : 4.5 + Math.random() * 3.8;
        const colorHex = rocket.palette[i % rocket.palette.length];
        activeSparks.push({
          x: rocket.x,
          y: rocket.y,
          z: rocket.z,
          vx: Math.sin(phi) * Math.cos(theta) * speed,
          vy: Math.cos(phi) * speed + 0.6,
          vz: Math.sin(phi) * Math.sin(theta) * speed,
          life: 0,
          maxLife: 1.55 + Math.random() * 0.85,
          color: new THREE.Color(colorHex).multiplyScalar(2.1),
          gravity: 2.35,
          drag: 0.972,
        });
      }
    };

    const spawnFireworkShow = (count: number) => {
      const launchSpots = [
        { x: -4.2, z: -6.5, targetY: 10.6 },
        { x: 4.0, z: -6.2, targetY: 11.2 },
        { x: 0.2, z: -7.8, targetY: 12.2 },
        { x: -2.4, z: -5.2, targetY: 9.8 },
        { x: 2.8, z: -5.5, targetY: 10.3 },
      ];
      for (let i = 0; i < count; i++) {
        const spot = launchSpots[i % launchSpots.length];
        activeRockets.push({
          x: spot.x + (Math.random() - 0.5) * 1.4,
          y: 1.2,
          z: spot.z + (Math.random() - 0.5) * 1.2,
          vx: (Math.random() - 0.5) * 0.7,
          vy: 14.5 + Math.random() * 2.5,
          vz: (Math.random() - 0.5) * 0.6,
          targetY: spot.targetY + (Math.random() - 0.5) * 1.0,
          delay: i * 0.36,
          palette: fireworkPalettes[(i + Math.floor(Math.random() * 4)) % fireworkPalettes.length],
        });
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer.setSize(w, h);

      const nextIsPortrait = w / h < 0.85;
      if (nextIsPortrait !== isPortrait) {
        const previousTexture = greetingTexture.texture;
        greetingTexture = createGreetingTexture(greetingRef.current, nextIsPortrait);
        greetingTextMaterial.map = greetingTexture.texture;
        greetingShadowMaterial.map = greetingTexture.texture;
        greetingTextMaterial.needsUpdate = true;
        greetingShadowMaterial.needsUpdate = true;
        previousTexture.dispose();
        isPortrait = nextIsPortrait;
        setGreetingLayout(isPortrait);
      }
    };
    window.addEventListener('resize', handleResize);

    // State điều khiển pha camera điện ảnh
    let prevTime = performance.now();
    let rafId = 0;
    let greetingWasVisible = false;
    let greetingShownAt: number | null = null;
    let isTreeDimmed = false;
    let cameraPhase: CameraPhase = introRef.current ? 'intro_sky' : 'free';
    let panElapsed = 0;
    const panDuration = 2.45;
    let panFiredFireworks = false;
    let isSnowmanWaving = false;
    let snowmanWaveElapsed = 0;
    let isCatInteracting = false;
    let catInteractionElapsed = 0;
    let isHouseOrbiting = false;
    const wavingArmBaseRotation = snowman.wavingArm.rotation.z;
    const panStartPos = new THREE.Vector3(0, 2.5, 11.4);
    const panStartTarget = new THREE.Vector3(0, 14.2, -22.0);
    const currentSkyPos = new THREE.Vector3(0, 2.5, 11.4);
    const currentSkyTarget = new THREE.Vector3(0, 14.2, -22.0);
    const tempColor = new THREE.Color();

    const sceneRaycaster = new THREE.Raycaster();
    const scenePointer = new THREE.Vector2();
    const onCanvasClick = (event: MouseEvent) => {
      if (!controls.enabled || cameraPhase !== 'free') return;

      const rect = renderer.domElement.getBoundingClientRect();
      scenePointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      scenePointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      sceneRaycaster.setFromCamera(scenePointer, camera);

      const targets = [
        { type: 'cat' as const, object: cabin.cat.group },
        { type: 'snowman' as const, object: snowman.group },
        { type: 'tree' as const, object: tree.group },
        { type: 'house' as const, object: cabin.group },
      ];
      const hits: Array<{
        type: 'cat' | 'snowman' | 'tree' | 'house';
        distance: number;
      }> = [];
      targets.forEach(({ type, object }) => {
        const hit = sceneRaycaster.intersectObject(object, true)[0];
        if (hit) hits.push({ type, distance: hit.distance });
      });
      hits.sort((a, b) => a.distance - b.distance);

      if (hits[0]?.type === 'cat') {
        isCatInteracting = true;
        catInteractionElapsed = 0;
        audioEngine.playCatMeow();
      } else if (hits[0]?.type === 'snowman') {
        isSnowmanWaving = true;
        snowmanWaveElapsed = 0;
      } else if (hits[0]?.type === 'tree') {
        spawnFireworkShow(5);
      } else if (hits[0]?.type === 'house') {
        panStartPos.copy(camera.position);
        panStartTarget.copy(controls.target);
        panElapsed = 0;
        cameraPhase = 'panning_to_house';
        controls.enabled = false;
        controls.autoRotate = false;
        isHouseOrbiting = true;
      }
    };
    renderer.domElement.addEventListener('click', onCanvasClick);

    if (!introRef.current) {
      camera.position.copy(TREE_CAMERA_POS);
      controls.target.copy(TREE_CAMERA_TARGET);
      controls.enabled = true;
      controls.update();
    }

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      window.requestAnimationFrame(() => {
        onSceneReadyRef.current?.();
      });
      const dt = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      const elapsedSec = now * 0.001;

      const shouldShowGreeting = greetingVisibleRef.current && !introRef.current;
      if (shouldShowGreeting && !greetingWasVisible) {
        greetingShownAt = now;
      } else if (!shouldShowGreeting) {
        greetingShownAt = null;
      }
      greetingWasVisible = shouldShowGreeting;

      const greetingProgress =
        greetingShownAt === null
          ? 0
          : Math.min(1, (now - greetingShownAt) / greetingTexture.revealDurationMs);
      const greetingReadyForCameraRotate =
        greetingShownAt !== null &&
        greetingProgress >= 1 &&
        now - greetingShownAt - greetingTexture.revealDurationMs >=
          GREETING_CAMERA_ROTATION_DELAY_MS;
      const shouldDimTree =
        shouldShowGreeting && !greetingReadyForCameraRotate;
      const treeBrightness = shouldDimTree ? 0.7 : 1;
      if (shouldDimTree !== isTreeDimmed) {
        treeMaterialStates.forEach((state, material) => {
          material.color.copy(state.color).multiplyScalar(treeBrightness);
          if (
            material instanceof THREE.MeshStandardMaterial &&
            state.emissive
          ) {
            material.emissive.copy(state.emissive).multiplyScalar(treeBrightness);
          }
        });
        isTreeDimmed = shouldDimTree;
      }
      greetingTexture.draw(greetingProgress);
      greetingGroup.visible = shouldShowGreeting;
      greetingGroup.position.x =
        (isPortrait ? 0 : 0.7) + Math.sin(elapsedSec * 0.38) * (isPortrait ? 0.08 : 0.2);
      greetingGroup.position.y =
        (isPortrait ? 4.35 : 4.75) + Math.sin(elapsedSec * 0.62) * 0.18;
      greetingGroup.position.z = 5.2 + Math.cos(elapsedSec * 0.42) * 0.24;
      greetingGroup.quaternion.copy(camera.quaternion);
      greetingGroup.rotateX(Math.sin(elapsedSec * 0.36) * 0.025);
      greetingGroup.rotateY(Math.sin(elapsedSec * 0.27) * 0.035);
      greetingGroup.rotateZ(Math.sin(elapsedSec * 0.48) * 0.018);

      // Chuyển từ bầu trời cực quang (10s) -> hạ góc quay xuống cây thông
      if (cameraPhase === 'intro_sky') {
        if (introRef.current) {
          currentSkyPos.set(
            Math.sin(elapsedSec * 0.24) * 1.5,
            2.45 + Math.sin(elapsedSec * 0.3) * 0.18,
            11.4,
          );
          currentSkyTarget.set(
            Math.sin(elapsedSec * 0.16) * 2.6,
            14.2 + Math.cos(elapsedSec * 0.2) * 0.7,
            -22.0,
          );
          camera.position.copy(currentSkyPos);
          controls.target.copy(currentSkyTarget);
          controls.enabled = false;
          controls.autoRotate = false;
          controls.update();
        } else {
          // Bắt đầu hạ góc quay xuống cây thông Noel
          cameraPhase = 'panning_to_tree';
          panElapsed = 0;
          panFiredFireworks = false;
          panStartPos.copy(camera.position);
          panStartTarget.copy(controls.target);
          controls.enabled = false;
          controls.autoRotate = false;
        }
      } else if (cameraPhase === 'panning_to_tree') {
        panElapsed += dt;
        const rawT = Math.min(panElapsed / panDuration, 1);
        const ease = easeInOutCubic(rawT);

        camera.position.lerpVectors(panStartPos, TREE_CAMERA_POS, ease);
        controls.target.lerpVectors(panStartTarget, TREE_CAMERA_TARGET, ease);
        controls.update();

        // Ngay khi góc quay hạ xuống chạm cây thông, khai hỏa pháo hoa rực rỡ
        if (rawT >= 0.36 && !panFiredFireworks) {
          panFiredFireworks = true;
          spawnFireworkShow(5);
        }

        if (rawT >= 1) {
          cameraPhase = 'free';
          controls.enabled = true;
          controls.autoRotate = false;
          onRevealRef.current?.();
        }
      } else if (cameraPhase === 'panning_to_house') {
        panElapsed += dt;
        const rawT = Math.min(panElapsed / panDuration, 1);
        const ease = easeInOutCubic(rawT);
        camera.position.lerpVectors(panStartPos, HOUSE_CAMERA_POS, ease);
        controls.target.lerpVectors(panStartTarget, HOUSE_CAMERA_TARGET, ease);
        controls.update();

        if (rawT >= 1) {
          cameraPhase = 'free';
          controls.enabled = true;
          controls.autoRotate = true;
        }
      } else {
        controls.autoRotate =
          !isUserInteracting &&
          (!shouldShowGreeting || greetingReadyForCameraRotate);
        controls.autoRotateSpeed = isHouseOrbiting
          ? 1.05
          : cardOpenRef.current
            ? 0.26
            : 0.54;
        controls.update();
      }

      // Cập nhật shader cực quang & bầu trời sao
      dome.material.uniforms.uTime.value = elapsedSec;
      stars.rotation.y = elapsedSec * 0.012;
      frozenLake.waterMaterial.uniforms.uTime.value = elapsedSec;

      // Ngôi sao trên đỉnh cây thông
      tree.starMesh.rotation.y = elapsedSec * 0.95;
      tree.starLight.intensity =
        (3.4 + Math.sin(elapsedSec * 3.2) * 0.65) * treeBrightness;

      christmasCamp.fireLight.intensity =
        3.1 + Math.sin(elapsedSec * 9.5) * 0.55 + Math.sin(elapsedSec * 17) * 0.2;
      christmasCamp.flames.forEach((flame, index) => {
        const flicker = Math.sin(elapsedSec * (8 + index * 3) + index) * 0.08;
        flame.scale.set(1 + flicker, 1 + flicker * 1.8, 1 + flicker);
        flame.rotation.z = Math.sin(elapsedSec * 6 + index) * 0.12;
      });
      cabin.fireplaceGlow.intensity =
        2.8 + Math.sin(elapsedSec * 11) * 0.45 + Math.sin(elapsedSec * 19) * 0.2;
      cabin.fireplaceFlames.forEach((flame, index) => {
        const flicker = Math.sin(elapsedSec * (10 + index * 3) + index) * 0.12;
        flame.scale.set(1 + flicker, 1 + flicker * 1.6, 1 + flicker);
        flame.rotation.z = Math.sin(elapsedSec * 7 + index) * 0.14;
      });

      const emberPosAttr = campfireEmberGeo.attributes.position as THREE.BufferAttribute;
      const emberColorAttr = campfireEmberGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < campfireEmberCount; i++) {
        const ember = emberParticles[i];
        if (ember.life >= ember.maxLife) resetEmber(ember);

        ember.life += dt;
        ember.vy -= 1.1 * dt;
        ember.vx *= 0.99;
        ember.vz *= 0.99;
        ember.x += ember.vx * dt;
        ember.y += ember.vy * dt;
        ember.z += ember.vz * dt;

        const fade = Math.max(0, 1 - ember.life / ember.maxLife);
        emberPosAttr.setXYZ(i, ember.x, ember.y, ember.z);
        emberColorAttr.setXYZ(i, fade, fade * 0.42, fade * 0.08);
      }
      emberPosAttr.needsUpdate = true;
      emberColorAttr.needsUpdate = true;

      // Đèn LED cây thông
      const pattern = lightRef.current;
      for (let i = 0; i < tree.lightCount; i++) {
        const pulse = 0.55 + 0.45 * Math.sin(elapsedSec * 2.8 + tree.lightPhases[i]);
        if (pattern === 'warm') {
          tempColor.setHSL(0.1 + (i % 3) * 0.015, 0.92, 0.55);
        } else if (pattern === 'festive') {
          const hues = [0.0, 0.12, 0.36, 0.56, 0.85];
          tempColor.setHSL(hues[i % hues.length], 0.95, 0.56);
        } else {
          tempColor.setHSL(0.55 + (i % 4) * 0.03, 0.88, 0.65);
        }
        tempColor.multiplyScalar((1.0 + pulse * 1.15) * treeBrightness);
        tree.lightsMesh.setColorAt(i, tempColor);
      }
      if (tree.lightsMesh.instanceColor) {
        tree.lightsMesh.instanceColor.needsUpdate = true;
      }

      // Người tuyết & khói cabin
      snowman.group.position.y = Math.abs(Math.sin(elapsedSec * 2.2)) * 0.06;
      snowman.group.rotation.z = Math.sin(elapsedSec * 1.8) * 0.035;
      if (isSnowmanWaving) {
        snowmanWaveElapsed += dt;
        const progress = Math.min(snowmanWaveElapsed / 2.2, 1);
        if (progress === 1) {
          isSnowmanWaving = false;
          snowman.wavingArm.rotation.z = wavingArmBaseRotation;
        } else {
          const envelope = Math.sin(progress * Math.PI);
          snowman.wavingArm.rotation.z =
            wavingArmBaseRotation -
            envelope * 0.42 +
            Math.sin(snowmanWaveElapsed * 18) * envelope * 0.28;
        }
      }

      let catPose = 0;
      if (isCatInteracting) {
        catInteractionElapsed += dt;
        const riseDuration = 0.32;
        const fallStart = riseDuration + 2;
        const totalDuration = fallStart + 0.36;

        if (catInteractionElapsed >= totalDuration) {
          isCatInteracting = false;
        } else if (catInteractionElapsed < riseDuration) {
          catPose = THREE.MathUtils.smoothstep(
            catInteractionElapsed,
            0,
            riseDuration,
          );
        } else if (catInteractionElapsed < fallStart) {
          catPose = 1;
        } else {
          catPose =
            1 -
            THREE.MathUtils.smoothstep(
              catInteractionElapsed,
              fallStart,
              totalDuration,
            );
        }
      }
      cabin.cat.body.position.y = 0.32 + catPose * 0.2;
      cabin.cat.body.scale.y = 0.25 + catPose * 0.12;
      cabin.cat.head.position.y = 0.43 + catPose * 0.22;
      cabin.cat.legs.forEach((leg) => {
        leg.position.y = 0.14 + catPose * 0.06;
        leg.scale.y = 0.7 + catPose * 0.6;
      });
      cabin.cat.tail.rotation.x =
        Math.sin(elapsedSec * 7) * catPose * 0.12;

      cabin.smokeParticles.forEach((puff) => {
        const offset = (puff.userData.offset as number) || 0;
        const cycle = (elapsedSec * 0.22 + offset) % 1;
        puff.position.y = 3.3 + cycle * 2.5;
        puff.position.x = 0.75 + Math.sin(cycle * 5 + elapsedSec) * 0.22;
        const size = 0.48 + cycle * 1.15;
        puff.scale.set(size, size, 1);
        puff.material.opacity = Math.sin(cycle * Math.PI) * 0.22;
      });

      // Tuyết rơi 3D: dày đặc lộng lẫy khi ngắm bầu trời 10s đầu, sau đó theo snowIntensity
      const snowMode = snowRef.current;
      const activeSnow = introRef.current
        ? maxSnowCount
        : snowMode === 'gentle'
          ? 1000
          : snowMode === 'magic'
            ? 1900
            : maxSnowCount;
      const fallMult = introRef.current
        ? 1.45
        : snowMode === 'gentle'
          ? 0.75
          : snowMode === 'magic'
            ? 1.05
            : 1.7;
      const windX = introRef.current ? 0.85 : snowMode === 'blizzard' ? 1.45 : 0.25;
      snowMat.size = introRef.current ? 0.42 : 0.36;

      snowGeo.setDrawRange(0, activeSnow);
      const sPos = snowGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < activeSnow; i++) {
        let sx = sPos.getX(i) + (snowVelocities[i * 3] + Math.sin(elapsedSec + i) * 0.22 + windX) * dt;
        let sy = sPos.getY(i) - snowVelocities[i * 3 + 1] * fallMult * dt;
        let sz = sPos.getZ(i) + (snowVelocities[i * 3 + 2] + Math.cos(elapsedSec * 0.8 + i) * 0.18) * dt;

        if (sy < 0.05) {
          sy = 26 + Math.random() * 2;
          sx = (Math.random() - 0.5) * 48;
          sz = (Math.random() - 0.5) * 48;
        }
        if (sx > 24) sx = -24;
        if (sx < -24) sx = 24;
        if (sz > 24) sz = -24;
        if (sz < -24) sz = 24;
        sPos.setXYZ(i, sx, sy, sz);
      }
      sPos.needsUpdate = true;

      // Pháo hoa thủ công khi bấm nút
      if (pendingFireworkShowsRef.current > 0) {
        pendingFireworkShowsRef.current -= 1;
        spawnFireworkShow(3);
      }

      // Cập nhật các quả pháo đang bay lên
      for (let i = activeRockets.length - 1; i >= 0; i--) {
        const r = activeRockets[i];
        if (r.delay > 0) {
          r.delay -= dt;
          continue;
        }
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.z += r.vz * dt;
        r.vy -= 4.2 * dt;

        // Hạt đuôi lửa khi quả pháo bay lên
        if (activeSparks.length < maxSparkCount) {
          activeSparks.push({
            x: r.x + (Math.random() - 0.5) * 0.12,
            y: r.y - 0.15,
            z: r.z + (Math.random() - 0.5) * 0.12,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -1.8 - Math.random() * 1.2,
            vz: (Math.random() - 0.5) * 0.8,
            life: 0,
            maxLife: 0.35 + Math.random() * 0.18,
            color: new THREE.Color(0xffd166).multiplyScalar(1.8),
            gravity: 1.5,
            drag: 0.96,
          });
        }

        if (r.y >= r.targetY || r.vy <= 1.5) {
          explodeRocket(r);
          activeRockets.splice(i, 1);
        }
      }

      // Cập nhật các hạt pháo hoa sau khi nổ
      for (let i = activeSparks.length - 1; i >= 0; i--) {
        const p = activeSparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          activeSparks.splice(i, 1);
          continue;
        }
        p.vy -= p.gravity * dt;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.vz *= p.drag;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }

      const sCount = Math.min(activeSparks.length, maxSparkCount);
      const spPosAttr = sparkGeo.attributes.position as THREE.BufferAttribute;
      const spColAttr = sparkGeo.attributes.color as THREE.BufferAttribute;
      for (let i = 0; i < sCount; i++) {
        const p = activeSparks[i];
        const fade = Math.pow(Math.max(0, 1 - p.life / p.maxLife), 1.35);
        spPosAttr.setXYZ(i, p.x, p.y, p.z);
        spColAttr.setXYZ(i, p.color.r * fade, p.color.g * fade, p.color.b * fade);
      }
      spPosAttr.needsUpdate = true;
      spColAttr.needsUpdate = true;
      sparkGeo.setDrawRange(0, sCount);

      composer.render();
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      renderer.domElement.removeEventListener('click', onCanvasClick);
      controls.dispose();
      composer.dispose();
      renderer.dispose();
      scene.remove(greetingGroup);
      greetingGeometry.dispose();
      greetingTexture.texture.dispose();
      greetingShadowMaterial.dispose();
      greetingTextMaterial.dispose();
      campfireEmberGeo.dispose();
      campfireEmberMat.dispose();
      snowTexture.dispose();
      glowTex.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className="scene-3d-container" aria-hidden="true" />;
}
