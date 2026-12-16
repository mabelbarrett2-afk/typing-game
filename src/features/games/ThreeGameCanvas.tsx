import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { GameId, GraphicsQuality } from '../../types';
import {
  buildDefenseTurret,
  buildRaceCar,
  buildRunnerCharacter,
  buildStarfighter,
  createContactShadowTexture,
  populateGame3DWorld,
  type CameraPreset,
} from './threeWorlds';

export interface ProjectedLabel {
  id: string;
  word: string;
  x: number;
  y: number;
  locked: boolean;
  progressChars: number;
}

export interface LiveGameState {
  gameId: GameId;
  active: boolean;
  paused: boolean;
  playerLane: number; // -1, 0, 1
  playerAction: 'run' | 'jump' | 'slide' | 'boost';
  actionTimer: number;
  speedMultiplier: number;
  nitroActive: boolean;
  pulsePower: number;
  entities: Array<{
    id: string;
    word: string;
    x: number;
    y: number;
    z: number;
    lane?: number;
    kind: 'orb' | 'enemy' | 'barrier' | 'coin' | 'gate' | 'ring';
    locked?: boolean;
  }>;
  progressSteps: number;
  rhythmPhase: number; // 0..1 beat progress
  burstToken?: number;
  shotToken?: number;
  shotTargetId?: string;
}

interface ThreeGameCanvasProps {
  gameId: GameId;
  quality: GraphicsQuality;
  reducedMotion: boolean;
  cameraPreset: CameraPreset;
  stateRef: React.MutableRefObject<LiveGameState>;
  onLabelsUpdate: (labels: ProjectedLabel[]) => void;
  onWebglError: (message: string) => void;
  typedInput: string;
  retryToken: number;
}

interface BurstParticle {
  active: boolean;
  life: number;
  maxLife: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
}

interface LaserBeam {
  mesh: THREE.Mesh;
  life: number;
  maxLife: number;
}

const _scratchVec = new THREE.Vector3();
const _scratchTarget = new THREE.Vector3();
const _scratchCamPos = new THREE.Vector3();
const _scratchLookAt = new THREE.Vector3();
const _scratchDir = new THREE.Vector3();
const _scratchMid = new THREE.Vector3();
const _scratchUp = new THREE.Vector3(0, 1, 0);
const _scratchQuat = new THREE.Quaternion();
const _dummyObj = new THREE.Object3D();
const _particleColor = new THREE.Color();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function ThreeGameCanvas({
  gameId,
  quality,
  reducedMotion,
  cameraPreset,
  stateRef,
  onLabelsUpdate,
  onWebglError,
  typedInput,
  retryToken,
}: ThreeGameCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const callbacksRef = useRef({ onLabelsUpdate, onWebglError });
  callbacksRef.current = { onLabelsUpdate, onWebglError };

  const typedRef = useRef(typedInput);
  typedRef.current = typedInput;

  const cameraPresetRef = useRef<CameraPreset>(cameraPreset);
  cameraPresetRef.current = cameraPreset;

  const [contextLost, setContextLost] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    let disposed = false;
    let frameId = 0;
    const isSoftwareGl = detectSoftwareGl();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl && quality !== 'low',
        powerPreference: 'high-performance',
      });
    } catch {
      callbacksRef.current.onWebglError('WebGL could not initialize on this browser or device.');
      return;
    }

    const dprCap = quality === 'low' ? 1 : quality === 'medium' ? 1.5 : 2;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, dprCap));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl && quality !== 'low';
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = Math.max(300, mount.clientWidth);
    const height = Math.max(260, mount.clientHeight);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';

    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    const bgHex = gameId === 'adventure' ? 0x0b172c : gameId === 'rhythm' ? 0x0d112b : 0x0b1228;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.011);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const aspect = width / height;
    const baseFov = aspect < 0.85 ? 72 : 58;
    const camera = new THREE.PerspectiveCamera(baseFov, aspect, 0.1, 160);
    camera.position.set(0, 4.6, 9.2);
    camera.lookAt(0, 1.0, -5);
    camera.updateMatrixWorld();

    // 3-point warm/cool studio & outdoor lighting rig
    const hemi = new THREE.HemisphereLight(0x98c4ff, 0x0b1228, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff0d4, 2.0);
    keyLight.position.set(7, 14, 9);
    if (renderer.shadowMap.enabled) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 45;
      keyLight.shadow.camera.left = -12;
      keyLight.shadow.camera.right = 12;
      keyLight.shadow.camera.top = 12;
      keyLight.shadow.camera.bottom = -12;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimColor =
      gameId === 'adventure'
        ? 0x35c99a
        : gameId === 'rhythm'
          ? 0x8b83f6
          : gameId === 'car-racing'
            ? 0xffb547
            : 0x26c6da;
    const rimLight = new THREE.PointLight(rimColor, 2.2, 42, 1.6);
    rimLight.position.set(0, 5.5, -6);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const worldEnv = populateGame3DWorld(scene, gameId, quality, maxAniso);

    // Track lane dashes for motion speed feel
    const laneLines: THREE.Mesh[] = [];
    if (gameId !== 'space-shooter') {
      const stripGeo = new THREE.BoxGeometry(0.16, 0.03, 2.4);
      const stripMat = new THREE.MeshStandardMaterial({
        color: 0x26c6da,
        emissive: 0x26c6da,
        emissiveIntensity: 0.7,
      });
      for (let z = 6; z > -64; z -= 5.2) {
        for (const x of [-1.45, 1.45]) {
          const dash = new THREE.Mesh(stripGeo, stripMat);
          dash.position.set(x, 0.09, z);
          scene.add(dash);
          laneLines.push(dash);
        }
      }
    }

    const shadowTex = createContactShadowTexture();
    const playerCar = buildRaceCar(0x3157d5, 0x26c6da, shadowTex);
    const rivalCar = buildRaceCar(0xe45b68, 0xffb547, shadowTex);
    const starfighter = buildStarfighter();
    const runner = buildRunnerCharacter(shadowTex, gameId === 'adventure' ? 0x35c99a : 0x26c6da);
    const turret = buildDefenseTurret(shadowTex);

    const strikeRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.11, 10, 40),
      new THREE.MeshStandardMaterial({
        color: 0x35c99a,
        emissive: 0x35c99a,
        emissiveIntensity: 0.9,
      })
    );
    strikeRing.position.set(0, 2.35, 2);

    const dangerLine = new THREE.Mesh(
      new THREE.BoxGeometry(14, 0.09, 0.2),
      new THREE.MeshStandardMaterial({
        color: 0xe45b68,
        emissive: 0xe45b68,
        emissiveIntensity: 0.95,
      })
    );
    dangerLine.position.set(0, 0.14, 2.5);

    if (gameId === 'car-racing') {
      playerCar.group.position.set(-1.35, 0, 0.8);
      rivalCar.group.position.set(1.45, 0, -4.5);
      scene.add(playerCar.group, rivalCar.group);
    } else if (gameId === 'subway-runner') {
      runner.group.position.set(0, 0, 0.9);
      scene.add(runner.group);
    } else if (gameId === 'space-shooter') {
      starfighter.group.position.set(0, 0.75, 1.4);
      scene.add(starfighter.group);
    } else if (gameId === 'falling-words') {
      turret.group.position.set(0, 0, 2.1);
      scene.add(turret.group, dangerLine);
    } else if (gameId === 'adventure') {
      runner.group.position.set(0, 0, 1.4);
      scene.add(runner.group);
    } else if (gameId === 'rhythm') {
      scene.add(strikeRing);
    } else {
      playerCar.group.position.set(0, 0, 0.9);
      scene.add(playerCar.group);
    }

    // Zero-GC pooled particle burst system
    const PARTICLE_POOL = quality === 'low' ? 60 : 120;
    const particleGeo = new THREE.OctahedronGeometry(0.16, 0);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const particleMesh = new THREE.InstancedMesh(particleGeo, particleMat, PARTICLE_POOL);
    particleMesh.frustumCulled = false;
    const particles: BurstParticle[] = Array.from({ length: PARTICLE_POOL }, () => ({
      active: false,
      life: 0,
      maxLife: 0.5,
      px: 0,
      py: -50,
      pz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      scale: 0,
    }));
    _dummyObj.scale.set(0, 0, 0);
    _dummyObj.updateMatrix();
    for (let i = 0; i < PARTICLE_POOL; i++) {
      particleMesh.setMatrixAt(i, _dummyObj.matrix);
      particleMesh.setColorAt(i, _particleColor.setHex(0x26c6da));
    }
    particleMesh.instanceMatrix.needsUpdate = true;
    if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
    scene.add(particleMesh);

    let particleCursor = 0;
    function spawnBurst(x: number, y: number, z: number, hexColor: number, count = 16) {
      _particleColor.setHex(hexColor);
      for (let i = 0; i < count; i++) {
        const p = particles[particleCursor];
        particleCursor = (particleCursor + 1) % PARTICLE_POOL;
        p.active = true;
        p.life = 0;
        p.maxLife = 0.35 + Math.random() * 0.3;
        p.px = x;
        p.py = y;
        p.pz = z;
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.5 + Math.random() * 5.5;
        p.vx = Math.cos(angle) * speed;
        p.vy = 1.2 + Math.random() * 4.5;
        p.vz = Math.sin(angle) * speed;
        p.scale = 0.7 + Math.random() * 0.9;
        particleMesh.setColorAt(particleCursor, _particleColor);
      }
      if (particleMesh.instanceColor) particleMesh.instanceColor.needsUpdate = true;
    }

    const laserPool: LaserBeam[] = [];
    let lastShotSeen = 0;
    const laserGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 6);
    const laserMat = new THREE.MeshBasicMaterial({
      color: 0x26c6da,
      transparent: true,
      opacity: 0.95,
    });

    function spawnLaser(fromObj: THREE.Object3D, tx: number, ty: number, tz: number) {
      fromObj.getWorldPosition(_scratchVec);
      _scratchTarget.set(tx, ty, tz);
      _scratchDir.subVectors(_scratchTarget, _scratchVec);
      const len = _scratchDir.length();
      if (len < 0.2) return;
      _scratchMid.addVectors(_scratchVec, _scratchTarget).multiplyScalar(0.5);
      const beam = new THREE.Mesh(laserGeo, laserMat.clone());
      beam.position.copy(_scratchMid);
      beam.scale.set(1, len, 1);
      _scratchDir.normalize();
      _scratchQuat.setFromUnitVectors(_scratchUp, _scratchDir);
      beam.quaternion.copy(_scratchQuat);
      scene.add(beam);
      laserPool.push({ mesh: beam, life: 0, maxLife: 0.16 });
    }

    // Dynamic entity mesh pool map & previous entity positions for auto clear-bursts
    const entityMeshes = new Map<string, THREE.Object3D>();
    const prevEntities = new Map<string, { x: number; y: number; z: number; kind: string }>();

    function createEntityMesh(kind: LiveGameState['entities'][number]['kind'], locked?: boolean) {
      if (kind === 'coin') {
        const g = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.42, 0.09, 10, 20),
          new THREE.MeshStandardMaterial({
            color: 0xffb547,
            emissive: 0xffb547,
            emissiveIntensity: 0.65,
            metalness: 0.75,
            roughness: 0.2,
          })
        );
        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.24, 0),
          new THREE.MeshStandardMaterial({
            color: 0xfff3c4,
            emissive: 0xffb547,
            emissiveIntensity: 0.9,
          })
        );
        g.add(ring, core);
        return g;
      }
      if (kind === 'barrier') {
        const g = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.BoxGeometry(1.75, 1.05, 0.65),
          new THREE.MeshStandardMaterial({ color: 0xe45b68, roughness: 0.45, metalness: 0.25 })
        );
        const stripe = new THREE.Mesh(
          new THREE.BoxGeometry(1.8, 0.22, 0.68),
          new THREE.MeshStandardMaterial({
            color: 0xffb547,
            emissive: 0xffb547,
            emissiveIntensity: 0.65,
          })
        );
        stripe.position.y = 0.24;
        const postGeo = new THREE.BoxGeometry(0.18, 1.25, 0.68);
        const postMat = new THREE.MeshStandardMaterial({ color: 0x172344, metalness: 0.6 });
        const pL = new THREE.Mesh(postGeo, postMat);
        pL.position.x = -0.82;
        const pR = new THREE.Mesh(postGeo, postMat);
        pR.position.x = 0.82;
        g.add(body, stripe, pL, pR);
        return g;
      }
      if (kind === 'gate') {
        const g = new THREE.Group();
        const pillarGeo = new THREE.BoxGeometry(0.55, 3.2, 0.55);
        const pillarMat = new THREE.MeshStandardMaterial({ color: 0x3157d5, metalness: 0.5, roughness: 0.35 });
        const left = new THREE.Mesh(pillarGeo, pillarMat);
        left.position.set(-2.2, 1.6, 0);
        const right = new THREE.Mesh(pillarGeo, pillarMat);
        right.position.set(2.2, 1.6, 0);
        const lintel = new THREE.Mesh(
          new THREE.BoxGeometry(5.2, 0.52, 0.72),
          new THREE.MeshStandardMaterial({
            color: 0x35c99a,
            emissive: 0x26c6da,
            emissiveIntensity: 0.65,
          })
        );
        lintel.position.set(0, 3.3, 0);
        const portalRing = new THREE.Mesh(
          new THREE.TorusGeometry(1.5, 0.08, 8, 28),
          new THREE.MeshStandardMaterial({
            color: 0x35c99a,
            emissive: 0x35c99a,
            emissiveIntensity: 0.85,
          })
        );
        portalRing.position.set(0, 1.75, 0);
        g.add(left, right, lintel, portalRing);
        return g;
      }
      if (kind === 'ring') {
        const g = new THREE.Group();
        const outer = new THREE.Mesh(
          new THREE.TorusGeometry(1.85, 0.13, 10, 32),
          new THREE.MeshStandardMaterial({
            color: 0x8b83f6,
            emissive: 0x8b83f6,
            emissiveIntensity: 0.75,
          })
        );
        const inner = new THREE.Mesh(
          new THREE.TorusGeometry(1.35, 0.06, 8, 28),
          new THREE.MeshStandardMaterial({
            color: 0x26c6da,
            emissive: 0x26c6da,
            emissiveIntensity: 0.85,
          })
        );
        g.add(outer, inner);
        return g;
      }
      if (kind === 'enemy') {
        const eGroup = new THREE.Group();
        const core = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.62, 0),
          new THREE.MeshStandardMaterial({
            color: locked ? 0x26c6da : 0xe45b68,
            emissive: locked ? 0x26c6da : 0x7b1422,
            emissiveIntensity: 0.7,
            roughness: 0.3,
            metalness: 0.4,
          })
        );
        const wing = new THREE.Mesh(
          new THREE.BoxGeometry(1.9, 0.14, 0.48),
          new THREE.MeshStandardMaterial({ color: 0x172344, metalness: 0.65, roughness: 0.35 })
        );
        const visor = new THREE.Mesh(
          new THREE.BoxGeometry(0.55, 0.16, 0.75),
          new THREE.MeshStandardMaterial({
            color: 0xffb547,
            emissive: 0xffb547,
            emissiveIntensity: 0.85,
          })
        );
        eGroup.add(core, wing, visor);
        return eGroup;
      }
      // orb
      const orbGroup = new THREE.Group();
      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.58, 1),
        new THREE.MeshStandardMaterial({
          color: locked ? 0x35c99a : 0x3157d5,
          emissive: locked ? 0x35c99a : 0x26c6da,
          emissiveIntensity: 0.65,
          roughness: 0.2,
          metalness: 0.35,
        })
      );
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.82, 0.055, 8, 24),
        new THREE.MeshStandardMaterial({
          color: 0x26c6da,
          emissive: 0x26c6da,
          emissiveIntensity: 0.8,
        })
      );
      halo.rotation.x = Math.PI * 0.36;
      orbGroup.add(crystal, halo);
      return orbGroup;
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    let lastTime = performance.now();
    let hudEmitTick = 0;
    let lastBurstSeen = stateRef.current.burstToken ?? 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 16);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 16);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(rawDt, 0.05);
      const st = stateRef.current;
      const motionScale = reducedMotion ? 0.25 : 1;
      const preset = cameraPresetRef.current;

      // Ambient turntable/flyover when idling on Title / Ready screen so 3D depth shines immediately
      const isIdleTour = !st.active && !st.paused;
      const worldSpeed = st.active && !st.paused ? 9 + st.speedMultiplier * 9.5 : isIdleTour ? 4.5 : 0;

      if (worldSpeed > 0) {
        const scrollDelta = worldSpeed * dt;
        for (const dash of laneLines) {
          dash.position.z += scrollDelta;
          if (dash.position.z > 8) dash.position.z -= 67.6;
        }
        for (const prop of worldEnv.scrollingProps) {
          prop.position.z += scrollDelta;
          if (prop.position.z > 10) prop.position.z -= 84;
        }
        for (const ring of worldEnv.warpRings) {
          ring.position.z += scrollDelta * 1.4;
          ring.rotation.z += dt * 0.55 * motionScale;
          if (ring.position.z > 6) ring.position.z -= worldEnv.warpRings.length * 5.2;
        }
      }

      if (worldEnv.planetGroup) {
        worldEnv.planetGroup.rotation.y += dt * 0.08 * motionScale;
      }

      // Per-game hero animation
      if (gameId === 'car-racing' || gameId === 'sixty-second') {
        const wheelSpin = (st.active && !st.paused ? 16 * st.speedMultiplier : 6) * dt;
        for (const w of playerCar.wheels) w.rotation.x -= wheelSpin;
        for (const w of rivalCar.wheels) w.rotation.x -= wheelSpin * 0.92;

        const flameScale = st.nitroActive ? 1.85 + Math.sin(now * 0.04) * 0.35 : st.active ? 0.85 : 0.45;
        for (const f of playerCar.flames) {
          f.scale.set(st.nitroActive ? 1.35 : 0.9, flameScale, st.nitroActive ? 1.35 : 0.9);
          (f.material as THREE.MeshBasicMaterial).color.setHex(st.nitroActive ? 0x26c6da : 0xffb547);
        }

        if (st.active && !st.paused) {
          rivalCar.group.position.z = -3.2 - Math.sin(now * 0.0014) * 3.2 - (st.speedMultiplier - 1) * 4.5;
          playerCar.group.position.y = Math.sin(now * 0.025) * 0.025 * motionScale;
          playerCar.group.rotation.z = Math.sin(now * 0.004) * 0.03 * motionScale;
        }
      } else if (gameId === 'subway-runner') {
        const targetX = st.playerLane * 2.2;
        const dx = targetX - runner.group.position.x;
        runner.group.position.x += dx * Math.min(1, dt * 13);
        runner.group.rotation.z = THREE.MathUtils.clamp(-dx * 0.14 * motionScale, -0.32, 0.32);
        const jumpY = st.playerAction === 'jump' ? 1.65 : 0;
        runner.group.position.y += (jumpY - runner.group.position.y) * Math.min(1, dt * 14);
        runner.group.scale.y = st.playerAction === 'slide' ? 0.56 : 1;
        runner.shadow.position.y = -runner.group.position.y + 0.015;
        const stride = Math.sin(now * 0.016) * 0.52 * motionScale;
        runner.leftLeg.rotation.x = stride;
        runner.rightLeg.rotation.x = -stride;
        runner.leftArm.rotation.x = -stride * 0.8;
        runner.rightArm.rotation.x = stride * 0.8;
      } else if (gameId === 'adventure') {
        const stride = Math.sin(now * 0.01) * 0.38 * motionScale;
        runner.leftLeg.rotation.x = stride;
        runner.rightLeg.rotation.x = -stride;
        runner.leftArm.rotation.x = -stride * 0.65;
        runner.rightArm.rotation.x = stride * 0.65;
      } else if (gameId === 'rhythm') {
        const beat = Math.sin(st.rhythmPhase * Math.PI * 2);
        const scale = 0.92 + beat * 0.11 * motionScale;
        strikeRing.scale.set(scale, scale, 1);
        for (let i = 0; i < worldEnv.equalizerBars.length; i++) {
          const bar = worldEnv.equalizerBars[i];
          const wave = 1.4 + Math.abs(Math.sin(now * 0.006 + i * 0.7)) * (2.6 + st.pulsePower * 1.4);
          bar.scale.y = wave;
          bar.position.y = wave * 0.5;
        }
      } else if (gameId === 'space-shooter') {
        const lockedTarget =
          st.entities.find((e) => e.locked) || st.entities[0];
        const aimX = lockedTarget ? THREE.MathUtils.clamp(lockedTarget.x * 0.45, -2.1, 2.1) : Math.sin(now * 0.002) * 1.3;
        const dx = aimX - starfighter.group.position.x;
        starfighter.group.position.x += dx * Math.min(1, dt * 6);
        starfighter.group.rotation.z = THREE.MathUtils.clamp(-dx * 0.28 * motionScale, -0.42, 0.42);
        starfighter.group.position.y = 0.75 + Math.sin(now * 0.004) * 0.14 * motionScale;
        for (const f of starfighter.flames) {
          f.scale.set(1, 0.9 + Math.sin(now * 0.05) * 0.3, 1);
        }
      } else if (gameId === 'falling-words') {
        const lockedTarget = st.entities.find((e) => e.locked) || st.entities[0];
        if (lockedTarget) {
          _scratchTarget.set(lockedTarget.x, lockedTarget.y, lockedTarget.z);
          turret.head.lookAt(_scratchTarget);
        }
      }

      // Camera preset framing & smooth exponential damping
      let camX = 0;
      let camY = 4.6;
      let camZ = 9.2;
      let lookY = 1.1;
      let lookZ = -6;

      if (preset === 'wide') {
        camX = 2.6;
        camY = 6.8;
        camZ = 12.2;
        lookY = 0.8;
        lookZ = -8;
      } else if (preset === 'cockpit') {
        camX =
          gameId === 'subway-runner'
            ? runner.group.position.x
            : gameId === 'space-shooter'
              ? starfighter.group.position.x
              : 0;
        camY = gameId === 'space-shooter' ? 1.85 : 2.25;
        camZ = gameId === 'falling-words' ? 4.4 : 4.2;
        lookY = 1.4;
        lookZ = -14;
      } else {
        // Default dynamic chase 3D angle
        if (gameId === 'subway-runner') {
          camX = runner.group.position.x * 0.42;
          camY = 4.2;
          camZ = 7.4;
        } else if (gameId === 'space-shooter') {
          camX = starfighter.group.position.x * 0.35;
          camY = 3.5;
          camZ = 7.6;
        } else if (gameId === 'car-racing' || gameId === 'sixty-second') {
          camY = 3.85;
          camZ = 9.2;
          lookY = 0.2;
          lookZ = -8;
        } else if (gameId === 'rhythm') {
          camY = 4.9;
          camZ = 10.2;
          lookY = 1.65;
        } else if (gameId === 'falling-words') {
          camY = 4.8;
          camZ = 9.6;
          lookY = 1.6;
        }
      }

      if (isIdleTour && !reducedMotion) {
        camX += Math.sin(now * 0.0007) * 2.2;
        camY += Math.cos(now * 0.0005) * 0.45;
      }

      const dampAlpha = 1 - Math.exp(-6.5 * dt);
      _scratchCamPos.set(camX, camY, camZ);
      camera.position.lerp(_scratchCamPos, dampAlpha);
      _scratchLookAt.set(0, lookY, lookZ);
      camera.lookAt(_scratchLookAt);

      const targetFov =
        (gameId === 'car-racing' || gameId === 'sixty-second') && st.nitroActive && !reducedMotion
          ? baseFov + 10
          : baseFov;
      if (Math.abs(camera.fov - targetFov) > 0.1) {
        camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
        camera.updateProjectionMatrix();
      }

      // Fire a pair of 3D laser bolts for every newly typed correct character.
      const shotToken = st.shotToken ?? 0;
      if (gameId === 'space-shooter' && shotToken < lastShotSeen) {
        lastShotSeen = shotToken;
      }
      const pendingShots = Math.min(6, Math.max(0, shotToken - lastShotSeen));
      if (gameId === 'space-shooter' && pendingShots > 0) {
        const target = st.entities.find((entity) => entity.id === st.shotTargetId);
        if (target) {
          for (let shot = 0; shot < pendingShots; shot++) {
            spawnLaser(starfighter.muzzleLeft, target.x, target.y, target.z);
            spawnLaser(starfighter.muzzleRight, target.x, target.y, target.z);
          }
        }
        lastShotSeen = shotToken;
      }

      // Detect cleared targets & trigger 3D lasers + particle explosions
      const activeIds = new Set(st.entities.map((e) => e.id));
      for (const [id, mesh] of entityMeshes.entries()) {
        if (!activeIds.has(id)) {
          const prev = prevEntities.get(id);
          if (prev && st.active) {
            if (gameId === 'space-shooter') {
              spawnLaser(starfighter.muzzleLeft, prev.x, prev.y, prev.z);
              spawnLaser(starfighter.muzzleRight, prev.x, prev.y, prev.z);
              spawnBurst(prev.x, prev.y, prev.z, 0x26c6da, 24);
            } else if (gameId === 'falling-words' && prev.z < 2.1) {
              spawnLaser(turret.muzzleLeft, prev.x, prev.y, prev.z);
              spawnLaser(turret.muzzleRight, prev.x, prev.y, prev.z);
              spawnBurst(prev.x, prev.y, prev.z, 0x35c99a, 18);
            } else if (prev.kind === 'coin') {
              spawnBurst(prev.x, prev.y, prev.z, 0xffb547, 12);
            } else if (prev.kind === 'gate') {
              spawnBurst(prev.x, prev.y + 1.5, prev.z, 0x35c99a, 18);
            }
          }
          scene.remove(mesh);
          mesh.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.geometry?.dispose();
              if (Array.isArray(child.material)) {
                child.material.forEach((m) => m.dispose());
              } else {
                child.material?.dispose();
              }
            }
          });
          entityMeshes.delete(id);
          prevEntities.delete(id);
        }
      }

      if ((st.burstToken ?? 0) !== lastBurstSeen) {
        lastBurstSeen = st.burstToken ?? 0;
        spawnBurst(0, 1.4, -2, rimColor, 16);
      }

      const canvasW = renderer.domElement.clientWidth || width;
      const canvasH = renderer.domElement.clientHeight || height;
      const projected: ProjectedLabel[] = [];
      const currentTyped = typedRef.current.toLowerCase();

      for (const ent of st.entities) {
        let mesh = entityMeshes.get(ent.id);
        if (!mesh) {
          mesh = createEntityMesh(ent.kind, ent.locked);
          entityMeshes.set(ent.id, mesh);
          scene.add(mesh);
        }
        mesh.position.set(ent.x, ent.y, ent.z);
        prevEntities.set(ent.id, { x: ent.x, y: ent.y, z: ent.z, kind: ent.kind });

        if (ent.kind === 'coin' || ent.kind === 'orb' || ent.kind === 'enemy') {
          mesh.rotation.y += dt * 1.9 * motionScale;
        }

        if (gameId === 'space-shooter' && ent.kind === 'enemy' && mesh.children[0] instanceof THREE.Mesh) {
          const coreMaterial = mesh.children[0].material;
          if (coreMaterial instanceof THREE.MeshStandardMaterial) {
            coreMaterial.color.setHex(ent.locked ? 0x26c6da : 0xe45b68);
            coreMaterial.emissive.setHex(ent.locked ? 0x26c6da : 0x7b1422);
            coreMaterial.emissiveIntensity = ent.locked ? 1.15 : 0.48;
          }
        }

        if (ent.word) {
          _scratchVec.set(ent.x, ent.y + 0.95, ent.z);
          _scratchVec.project(camera);
          if (_scratchVec.z >= -1 && _scratchVec.z <= 1) {
            const px = (_scratchVec.x * 0.5 + 0.5) * canvasW;
            const py = (-_scratchVec.y * 0.5 + 0.5) * canvasH;
            const lowerWord = ent.word.toLowerCase();
            const matchedPrefix =
              currentTyped.length > 0 &&
              lowerWord.startsWith(currentTyped) &&
              (gameId !== 'space-shooter' || Boolean(ent.locked))
                ? currentTyped.length
                : 0;
            projected.push({
              id: ent.id,
              word: ent.word,
              x: px,
              y: py,
              locked: Boolean(ent.locked) || matchedPrefix > 0,
              progressChars: matchedPrefix,
            });
          }
        }
      }

      // Advance pooled burst particles in-place
      let anyParticlesChanged = false;
      for (let i = 0; i < PARTICLE_POOL; i++) {
        const p = particles[i];
        if (!p.active) continue;
        anyParticlesChanged = true;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          _dummyObj.position.set(0, -50, 0);
          _dummyObj.scale.set(0, 0, 0);
          _dummyObj.updateMatrix();
          particleMesh.setMatrixAt(i, _dummyObj.matrix);
        } else {
          p.vy -= 9.5 * dt;
          p.px += p.vx * dt;
          p.py += p.vy * dt;
          p.pz += p.vz * dt;
          const fade = Math.max(0, 1 - p.life / p.maxLife);
          _dummyObj.position.set(p.px, p.py, p.pz);
          _dummyObj.rotation.set(p.life * 6, p.life * 4, 0);
          _dummyObj.scale.setScalar(p.scale * fade);
          _dummyObj.updateMatrix();
          particleMesh.setMatrixAt(i, _dummyObj.matrix);
        }
      }
      if (anyParticlesChanged) {
        particleMesh.instanceMatrix.needsUpdate = true;
      }

      // Advance short-lived 3D laser bolts
      for (let i = laserPool.length - 1; i >= 0; i--) {
        const bolt = laserPool[i];
        bolt.life += dt;
        if (bolt.life >= bolt.maxLife) {
          scene.remove(bolt.mesh);
          (bolt.mesh.material as THREE.Material).dispose();
          laserPool.splice(i, 1);
        } else {
          (bolt.mesh.material as THREE.MeshBasicMaterial).opacity = 1 - bolt.life / bolt.maxLife;
        }
      }

      renderer.render(scene, camera);

      hudEmitTick++;
      if (hudEmitTick === 1 || hudEmitTick % 2 === 0 || isSoftwareGl) {
        callbacksRef.current.onLabelsUpdate(projected);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    const resizeObserver = new ResizeObserver((entries) => {
      if (disposed) return;
      for (const entry of entries) {
        const cw = Math.max(300, entry.contentRect.width);
        const ch = Math.max(260, entry.contentRect.height);
        const nextAspect = cw / ch;
        camera.aspect = nextAspect;
        camera.fov = nextAspect < 0.85 ? 72 : 58;
        camera.updateProjectionMatrix();
        renderer.setSize(cw, ch);
        renderer.render(scene, camera);
      }
    });
    resizeObserver.observe(mount);

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.Points || obj instanceof THREE.InstancedMesh) {
          obj.geometry?.dispose();
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m) continue;
            if ('map' in m && m.map instanceof THREE.Texture) {
              m.map.dispose();
            }
            m.dispose();
          }
        }
      });
      laserGeo.dispose();
      laserMat.dispose();
      shadowTex.dispose();
      envTex.dispose();
      renderer.dispose();
    };
  }, [gameId, quality, reducedMotion, retryToken, stateRef]);

  return (
    <div className="relative w-full h-full">
      <div
        ref={mountRef}
        data-testid="game-webgl-mount"
        className="w-full h-full bg-[#0B1228]"
      />
      {contextLost && (
        <div className="absolute inset-0 bg-[#0B1228]/95 flex items-center justify-center p-6 text-center">
          <p className="text-sm font-semibold text-white">
            WebGL rendering context was interrupted. Attempting recovery...
          </p>
        </div>
      )}
    </div>
  );
}
