import * as THREE from 'three';
import type { GameId, GraphicsQuality } from '../../types';

export type CameraPreset = 'chase' | 'wide' | 'cockpit';

export interface RaceCarActor {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  flames: THREE.Mesh[];
  shadow: THREE.Mesh;
}

export interface StarfighterActor {
  group: THREE.Group;
  flames: THREE.Mesh[];
  muzzleLeft: THREE.Object3D;
  muzzleRight: THREE.Object3D;
}

export interface RunnerActor {
  group: THREE.Group;
  leftLeg: THREE.Mesh;
  rightLeg: THREE.Mesh;
  leftArm: THREE.Mesh;
  rightArm: THREE.Mesh;
  shadow: THREE.Mesh;
}

export interface TurretActor {
  group: THREE.Group;
  head: THREE.Group;
  muzzleLeft: THREE.Object3D;
  muzzleRight: THREE.Object3D;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(3, 6, 18, 0.75)');
  grad.addColorStop(0.55, 'rgba(3, 6, 18, 0.32)');
  grad.addColorStop(1, 'rgba(3, 6, 18, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTrackSurfaceTexture(gameId: GameId): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const isAdventure = gameId === 'adventure';
  const isRhythm = gameId === 'rhythm' || gameId === 'sixty-second';
  ctx.fillStyle = isAdventure ? '#182647' : isRhythm ? '#101a3a' : '#142042';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle longitudinal surface grain / speed strips
  ctx.fillStyle = isAdventure ? 'rgba(53, 201, 154, 0.08)' : 'rgba(38, 198, 218, 0.09)';
  for (let x = 0; x < 512; x += 64) {
    ctx.fillRect(x, 0, 3, 512);
  }
  ctx.fillStyle = isAdventure ? 'rgba(255, 181, 71, 0.08)' : 'rgba(49, 87, 213, 0.14)';
  for (let y = 0; y < 512; y += 64) {
    ctx.fillRect(0, y, 512, 3);
  }

  // Center lane glow accent
  ctx.fillStyle = isAdventure ? 'rgba(53, 201, 154, 0.14)' : 'rgba(38, 198, 218, 0.12)';
  ctx.fillRect(253, 0, 6, 512);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 18);
  return tex;
}

export function createBuildingFacadeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0f1833';
  ctx.fillRect(0, 0, 256, 512);

  for (let y = 16; y < 496; y += 26) {
    for (let x = 18; x < 238; x += 32) {
      const lit = ((x * 13 + y * 7) % 11) > 4;
      if (!lit) continue;
      const cyan = ((x + y) % 5) === 0;
      ctx.fillStyle = cyan ? 'rgba(38, 198, 218, 0.78)' : 'rgba(139, 131, 246, 0.55)';
      ctx.fillRect(x, y, 18, 13);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createPlanetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#1e3578');
  grad.addColorStop(0.24, '#3157d5');
  grad.addColorStop(0.42, '#26c6da');
  grad.addColorStop(0.58, '#1b2d63');
  grad.addColorStop(0.76, '#8b83f6');
  grad.addColorStop(1, '#121d42');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  for (let y = 12; y < 240; y += 18) {
    ctx.fillRect(0, y, 512, 4 + (y % 5));
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildRaceCar(
  bodyColor: number,
  accentColor: number,
  shadowTex: THREE.CanvasTexture
): RaceCarActor {
  const group = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.28,
    metalness: 0.55,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x101933,
    roughness: 0.7,
    metalness: 0.25,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.12,
    metalness: 0.25,
    emissive: accentColor,
    emissiveIntensity: 0.35,
  });
  const wheelMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.85,
    metalness: 0.1,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    roughness: 0.3,
    metalness: 0.8,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff5d6,
    emissive: 0xffe4a1,
    emissiveIntensity: 1.2,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xff5a6e,
    emissive: 0xff3b54,
    emissiveIntensity: 1.1,
  });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xffb547,
    transparent: true,
    opacity: 0.85,
  });

  // Contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 3.6),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.75 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  // Lower splitter & aerodynamic chassis
  const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 2.95), trimMat);
  splitter.position.set(0, 0.22, 0);
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 2.75), bodyMat);
  chassis.position.y = 0.46;
  chassis.castShadow = true;

  // Nose slope & hood vents
  const nose = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.8), bodyMat);
  nose.position.set(0, 0.48, -1.15);
  nose.rotation.x = 0.18;

  // Canopy cabin
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.36, 1.22), glassMat);
  canopy.position.set(0, 0.79, -0.05);
  canopy.castShadow = true;

  // Rear wing + twin uprights
  const wing = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.08, 0.34), bodyMat);
  wing.position.set(0, 0.92, 1.25);
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.2), trimMat);
  strutL.position.set(-0.46, 0.76, 1.24);
  const strutR = strutL.clone();
  strutR.position.x = 0.46;

  // Headlights & taillight bar
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 0.08), headlightMat);
  headL.position.set(-0.46, 0.44, -1.4);
  const headR = headL.clone();
  headR.position.x = 0.46;
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.1, 0.08), tailMat);
  tailBar.position.set(0, 0.54, 1.38);

  group.add(splitter, chassis, nose, canopy, wing, strutL, strutR, headL, headR, tailBar);

  // 4 rotating wheels with metallic rims
  const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.22, 16);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.24, 10);
  rimGeo.rotateZ(Math.PI / 2);
  const wheelCoords: Array<[number, number, number]> = [
    [-0.78, 0.3, -0.84],
    [0.78, 0.3, -0.84],
    [-0.78, 0.3, 0.84],
    [0.78, 0.3, 0.84],
  ];
  const wheels: THREE.Mesh[] = [];
  for (const [wx, wy, wz] of wheelCoords) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, wy, wz);
    w.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    w.add(rim);
    group.add(w);
    wheels.push(w);
  }

  // Dual Nitro exhaust plumes
  const flameGeo = new THREE.ConeGeometry(0.14, 0.9, 10);
  flameGeo.rotateX(Math.PI / 2);
  const flameL = new THREE.Mesh(flameGeo, flameMat);
  flameL.position.set(-0.36, 0.34, 1.85);
  const flameR = new THREE.Mesh(flameGeo, flameMat);
  flameR.position.set(0.36, 0.34, 1.85);
  group.add(flameL, flameR);

  return { group, wheels, flames: [flameL, flameR], shadow };
}

export function buildStarfighter(): StarfighterActor {
  const group = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x3157d5,
    roughness: 0.32,
    metalness: 0.65,
  });
  const wingMat = new THREE.MeshStandardMaterial({
    color: 0x172344,
    roughness: 0.55,
    metalness: 0.4,
  });
  const cyanMat = new THREE.MeshStandardMaterial({
    color: 0x26c6da,
    emissive: 0x26c6da,
    emissiveIntensity: 0.9,
    roughness: 0.2,
  });
  const flameMat = new THREE.MeshBasicMaterial({
    color: 0x26c6da,
    transparent: true,
    opacity: 0.88,
  });

  // Main fuselage + forward nose cone
  const fuselage = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.36, 1.8), hullMat);
  fuselage.position.set(0, 0.46, 0.15);
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.5, 6), hullMat);
  nose.rotation.x = -Math.PI / 2;
  nose.position.set(0, 0.46, -1.1);

  // Swept delta wings + wingtip blasters
  const wings = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.09, 0.82), wingMat);
  wings.position.set(0, 0.42, 0.25);

  const cannonGeo = new THREE.CylinderGeometry(0.06, 0.07, 1.0, 8);
  cannonGeo.rotateX(Math.PI / 2);
  const cannonL = new THREE.Mesh(cannonGeo, cyanMat);
  cannonL.position.set(-1.32, 0.45, -0.15);
  const cannonR = cannonL.clone();
  cannonR.position.x = 1.32;

  const muzzleLeft = new THREE.Object3D();
  muzzleLeft.position.set(-1.32, 0.45, -0.7);
  const muzzleRight = new THREE.Object3D();
  muzzleRight.position.set(1.32, 0.45, -0.7);

  // Cockpit dome & stabilizer fins
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.26, 0.78), cyanMat);
  canopy.position.set(0, 0.7, -0.05);
  const finL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.52), hullMat);
  finL.position.set(-0.45, 0.72, 0.7);
  finL.rotation.z = 0.22;
  const finR = finL.clone();
  finR.position.x = 0.45;
  finR.rotation.z = -0.22;

  // Thrusters + animated cones
  const thrusterGeo = new THREE.CylinderGeometry(0.13, 0.17, 0.42, 10);
  thrusterGeo.rotateX(Math.PI / 2);
  const thrusterL = new THREE.Mesh(thrusterGeo, wingMat);
  thrusterL.position.set(-0.32, 0.44, 1.05);
  const thrusterR = thrusterL.clone();
  thrusterR.position.x = 0.32;

  const flameGeo = new THREE.ConeGeometry(0.12, 0.75, 8);
  flameGeo.rotateX(Math.PI / 2);
  const flameL = new THREE.Mesh(flameGeo, flameMat);
  flameL.position.set(-0.32, 0.44, 1.55);
  const flameR = new THREE.Mesh(flameGeo, flameMat);
  flameR.position.set(0.32, 0.44, 1.55);

  group.add(
    fuselage,
    nose,
    wings,
    cannonL,
    cannonR,
    muzzleLeft,
    muzzleRight,
    canopy,
    finL,
    finR,
    thrusterL,
    thrusterR,
    flameL,
    flameR
  );

  return { group, flames: [flameL, flameR], muzzleLeft, muzzleRight };
}

export function buildRunnerCharacter(
  shadowTex: THREE.CanvasTexture,
  suitColor = 0x35c99a
): RunnerActor {
  const group = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: suitColor, roughness: 0.42, metalness: 0.25 });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x26c6da,
    emissive: 0x26c6da,
    emissiveIntensity: 0.8,
    roughness: 0.15,
  });
  const limbMat = new THREE.MeshStandardMaterial({ color: 0x172344, roughness: 0.65, metalness: 0.2 });
  const packMat = new THREE.MeshStandardMaterial({
    color: 0xffb547,
    emissive: 0xffb547,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.75, 20),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.75 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;
  group.add(shadow);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.88, 0.44), suitMat);
  torso.position.y = 1.18;
  torso.castShadow = true;

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.24), packMat);
  pack.position.set(0, 1.2, 0.3);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), suitMat);
  head.position.y = 1.92;
  head.castShadow = true;

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, 0.1), visorMat);
  visor.position.set(0, 1.94, -0.24);

  const legGeo = new THREE.BoxGeometry(0.24, 0.72, 0.26);
  const leftLeg = new THREE.Mesh(legGeo, limbMat);
  leftLeg.position.set(-0.2, 0.36, 0);
  const rightLeg = new THREE.Mesh(legGeo, limbMat);
  rightLeg.position.set(0.2, 0.36, 0);

  const armGeo = new THREE.BoxGeometry(0.18, 0.66, 0.2);
  const leftArm = new THREE.Mesh(armGeo, limbMat);
  leftArm.position.set(-0.48, 1.18, 0);
  const rightArm = new THREE.Mesh(armGeo, limbMat);
  rightArm.position.set(0.48, 1.18, 0);

  group.add(torso, pack, head, visor, leftLeg, rightLeg, leftArm, rightArm);

  return { group, leftLeg, rightLeg, leftArm, rightArm, shadow };
}

export function buildDefenseTurret(shadowTex: THREE.CanvasTexture): TurretActor {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({ color: 0x172344, metalness: 0.6, roughness: 0.38 });
  const trimMat = new THREE.MeshStandardMaterial({ color: 0x3157d5, metalness: 0.5, roughness: 0.3 });
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0x26c6da,
    emissive: 0x26c6da,
    emissiveIntensity: 0.85,
  });

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.15, 24),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.78 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.015;

  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 1.05, 0.45, 12), baseMat);
  pedestal.position.y = 0.22;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.07, 8, 24), glowMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.46;

  const head = new THREE.Group();
  head.position.set(0, 0.65, 0);

  const core = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.5, 0.95), trimMat);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), glowMat);
  dome.position.y = 0.25;

  const barrelGeo = new THREE.CylinderGeometry(0.11, 0.14, 1.4, 10);
  barrelGeo.rotateX(Math.PI / 2);
  const barrelL = new THREE.Mesh(barrelGeo, glowMat);
  barrelL.position.set(-0.28, 0.06, -0.78);
  const barrelR = barrelL.clone();
  barrelR.position.x = 0.28;

  const muzzleLeft = new THREE.Object3D();
  muzzleLeft.position.set(-0.28, 0.06, -1.5);
  const muzzleRight = new THREE.Object3D();
  muzzleRight.position.set(0.28, 0.06, -1.5);

  head.add(core, dome, barrelL, barrelR, muzzleLeft, muzzleRight);
  group.add(shadow, pedestal, ring, head);

  return { group, head, muzzleLeft, muzzleRight };
}

export interface WorldEnvironmentProps {
  scrollingProps: THREE.Object3D[];
  equalizerBars: THREE.Mesh[];
  warpRings: THREE.Mesh[];
  planetGroup: THREE.Group | null;
  starfield: THREE.Points | null;
}

export function populateGame3DWorld(
  scene: THREE.Scene,
  gameId: GameId,
  quality: GraphicsQuality,
  maxAniso: number
): WorldEnvironmentProps {
  const scrollingProps: THREE.Object3D[] = [];
  const equalizerBars: THREE.Mesh[] = [];
  const warpRings: THREE.Mesh[] = [];
  let planetGroup: THREE.Group | null = null;
  let starfield: THREE.Points | null = null;

  const detailScale = quality === 'low' ? 0.55 : quality === 'medium' ? 0.8 : 1;

  // Starfield / cosmic dust layer across all 3D backdrops
  const starCount = Math.round((gameId === 'space-shooter' || gameId === 'sixty-second' ? 650 : 320) * detailScale);
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 90;
    starPos[i * 3 + 1] = gameId === 'space-shooter' ? (Math.random() - 0.2) * 44 : 4 + Math.random() * 28;
    starPos[i * 3 + 2] = -5 - Math.random() * 95;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = new THREE.PointsMaterial({
    color: gameId === 'adventure' ? 0x99f6e4 : 0xc7d7ff,
    size: gameId === 'space-shooter' ? 0.24 : 0.18,
    transparent: true,
    opacity: 0.85,
  });
  starfield = new THREE.Points(starGeo, starMat);
  scene.add(starfield);

  // Textured roadway / runway deck (not shown as solid opaque ground in space-shooter, replaced with cyber star-grid)
  if (gameId === 'space-shooter') {
    const gridHelper = new THREE.GridHelper(48, 28, 0x26c6da, 0x1b2b58);
    gridHelper.position.set(0, -1.2, -22);
    scene.add(gridHelper);

    // Hero ringed exoplanet & orbiting moon in upper right sky
    planetGroup = new THREE.Group();
    planetGroup.position.set(11, 7.5, -42);
    const planetTex = createPlanetTexture();
    planetTex.anisotropy = maxAniso;
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(5.6, 28, 24),
      new THREE.MeshStandardMaterial({ map: planetTex, color: 0xffffff, roughness: 0.65, metalness: 0.1 })
    );
    const planetRing = new THREE.Mesh(
      new THREE.TorusGeometry(8.4, 0.32, 8, 48),
      new THREE.MeshStandardMaterial({
        color: 0x26c6da,
        emissive: 0x3157d5,
        emissiveIntensity: 0.45,
        roughness: 0.4,
      })
    );
    planetRing.rotation.set(Math.PI * 0.42, 0.25, 0);
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(1.15, 16, 14),
      new THREE.MeshStandardMaterial({ color: 0x8b83f6, roughness: 0.7 })
    );
    moon.position.set(-9.5, 2.5, 3);
    planetGroup.add(planet, planetRing, moon);
    scene.add(planetGroup);

    // Asteroid belt props (InstancedMesh)
    const rockCount = Math.round(28 * detailScale);
    const rockInst = new THREE.InstancedMesh(
      new THREE.DodecahedronGeometry(0.75, 0),
      new THREE.MeshStandardMaterial({ color: 0x334477, roughness: 0.82, metalness: 0.2 }),
      rockCount
    );
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rockCount; i++) {
      const side = i % 2 === 0 ? -1 : 1;
      dummy.position.set(side * (7.5 + (i % 5) * 3.2), (i % 4) * 2.1 - 1, -8 - i * 2.5);
      dummy.rotation.set(i * 0.5, i * 0.8, 0);
      const s = 0.6 + (i % 4) * 0.35;
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      rockInst.setMatrixAt(i, dummy.matrix);
    }
    rockInst.computeBoundingSphere();
    scene.add(rockInst);
    return { scrollingProps, equalizerBars, warpRings, planetGroup, starfield };
  }

  // Ground deck + track surface
  const trackTex = createTrackSurfaceTexture(gameId);
  trackTex.anisotropy = maxAniso;
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 130),
    new THREE.MeshStandardMaterial({
      map: trackTex,
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.16,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -38;
  ground.receiveShadow = true;
  scene.add(ground);

  // Elevated center roadbed
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.12, 120),
    new THREE.MeshStandardMaterial({
      color: gameId === 'adventure' ? 0x1e2c52 : 0x152246,
      roughness: 0.72,
      metalness: 0.25,
    })
  );
  deck.position.set(0, 0.02, -35);
  deck.receiveShadow = true;
  scene.add(deck);

  // Glowing side curbs
  const curbGeo = new THREE.BoxGeometry(0.24, 0.2, 118);
  const curbColor =
    gameId === 'adventure' ? 0x35c99a : gameId === 'rhythm' ? 0x8b83f6 : 0x3157d5;
  const curbMat = new THREE.MeshStandardMaterial({
    color: curbColor,
    emissive: curbColor,
    emissiveIntensity: 0.65,
  });
  const leftCurb = new THREE.Mesh(curbGeo, curbMat);
  leftCurb.position.set(-3.9, 0.11, -35);
  const rightCurb = new THREE.Mesh(curbGeo, curbMat);
  rightCurb.position.set(3.9, 0.11, -35);
  scene.add(leftCurb, rightCurb);

  if (gameId === 'car-racing') {
    const pylonMat = new THREE.MeshStandardMaterial({ color: 0x223262, metalness: 0.6, roughness: 0.35 });
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x26c6da,
      emissive: 0x26c6da,
      emissiveIntensity: 0.9,
    });
    const gantryMat = new THREE.MeshStandardMaterial({
      color: 0xffb547,
      emissive: 0xffb547,
      emissiveIntensity: 0.55,
    });
    const mtnMat = new THREE.MeshStandardMaterial({ color: 0x16244f, roughness: 0.85, metalness: 0.1 });

    // Roadside speed pylons & stadium light towers + overhead racing gantries
    for (let z = 0; z >= -72; z -= 12) {
      const arch = new THREE.Group();
      const postGeo = new THREE.BoxGeometry(0.32, 4.4, 0.32);
      const pL = new THREE.Mesh(postGeo, pylonMat);
      pL.position.set(-4.35, 2.2, 0);
      const pR = new THREE.Mesh(postGeo, pylonMat);
      pR.position.set(4.35, 2.2, 0);
      const beam = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.36, 0.4), pylonMat);
      beam.position.set(0, 4.45, 0);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.12, 0.44), z % 24 === 0 ? gantryMat : beaconMat);
      strip.position.set(0, 4.28, 0);
      arch.add(pL, pR, beam, strip);
      arch.position.z = z;
      scene.add(arch);
      scrollingProps.push(arch);

      if (quality !== 'low') {
        const mL = new THREE.Mesh(new THREE.ConeGeometry(4.5, 9 + (Math.abs(z) % 5), 5), mtnMat);
        mL.position.set(-14 - (Math.abs(z) % 4), 4, z);
        const mR = new THREE.Mesh(new THREE.ConeGeometry(4.8, 10 + (Math.abs(z) % 4), 5), mtnMat);
        mR.position.set(14 + (Math.abs(z) % 4), 4.2, z);
        scene.add(mL, mR);
        scrollingProps.push(mL, mR);
      }
    }
  } else if (gameId === 'subway-runner') {
    const facadeTex = createBuildingFacadeTexture();
    facadeTex.anisotropy = maxAniso;
    const bldgMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      color: 0xffffff,
      roughness: 0.55,
      metalness: 0.25,
    });
    const roofTrimMat = new THREE.MeshStandardMaterial({
      color: 0x26c6da,
      emissive: 0x26c6da,
      emissiveIntensity: 0.7,
    });
    const sleeperMat = new THREE.MeshStandardMaterial({ color: 0x22315c, roughness: 0.7 });

    // Track sleepers
    for (let z = 4; z >= -68; z -= 3) {
      const sl = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.06, 0.35), sleeperMat);
      sl.position.set(0, 0.09, z);
      scene.add(sl);
      scrollingProps.push(sl);
    }

    // Flanking illuminated 3D skyscrapers & overhead signal gantries
    for (let z = -4; z >= -76; z -= 12) {
      const hL = 9 + (Math.abs(z * 3) % 8);
      const hR = 10 + (Math.abs(z * 5) % 9);
      const bL = new THREE.Mesh(new THREE.BoxGeometry(4.8, hL, 5.2), bldgMat);
      bL.position.set(-8.2, hL / 2, z);
      const trimL = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 5.4), roofTrimMat);
      trimL.position.set(0, hL / 2, 0);
      bL.add(trimL);

      const bR = new THREE.Mesh(new THREE.BoxGeometry(4.8, hR, 5.2), bldgMat);
      bR.position.set(8.2, hR / 2, z);
      const trimR = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 5.4), roofTrimMat);
      trimR.position.set(0, hR / 2, 0);
      bR.add(trimR);

      scene.add(bL, bR);
      scrollingProps.push(bL, bR);
    }
  } else if (gameId === 'falling-words') {
    const facadeTex = createBuildingFacadeTexture();
    const spireMat = new THREE.MeshStandardMaterial({
      map: facadeTex,
      color: 0xffffff,
      roughness: 0.5,
      metalness: 0.3,
    });
    // Distant cyber skyline protecting the defense turret
    const step = quality === 'low' ? 8 : 5;
    for (let x = -22; x <= 22; x += step) {
      if (Math.abs(x) < 5) continue;
      const h = 6 + (Math.abs(x * 7) % 9);
      const spire = new THREE.Mesh(new THREE.BoxGeometry(3.1, h, 3.1), spireMat);
      spire.position.set(x, h / 2, -32 - (Math.abs(x) % 7));
      scene.add(spire);
    }
  } else if (gameId === 'adventure') {
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x243463, roughness: 0.72, metalness: 0.22 });
    const crystalMat = new THREE.MeshStandardMaterial({
      color: 0x35c99a,
      emissive: 0x35c99a,
      emissiveIntensity: 0.85,
      roughness: 0.2,
    });
    for (let z = -2; z >= -74; z -= 10) {
      for (const side of [-1, 1]) {
        const pillar = new THREE.Group();
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.54, 4.4, 8), stoneMat);
        col.position.y = 2.2;
        const cap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.35, 1.25), stoneMat);
        cap.position.y = 4.45;
        const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), crystalMat);
        gem.position.y = 5.15;
        pillar.add(col, cap, gem);
        pillar.position.set(side * 5.2, 0, z);
        scene.add(pillar);
        scrollingProps.push(pillar);
      }
    }
  } else if (gameId === 'rhythm') {
    const eqGeo = new THREE.BoxGeometry(0.75, 1, 0.75);
    const eqLeftMat = new THREE.MeshStandardMaterial({
      color: 0x26c6da,
      emissive: 0x26c6da,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const eqRightMat = new THREE.MeshStandardMaterial({
      color: 0x8b83f6,
      emissive: 0x8b83f6,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    const barCount = quality === 'low' ? 6 : 10;
    for (let i = 0; i < barCount; i++) {
      const z = -2 - i * 4.2;
      const barL = new THREE.Mesh(eqGeo, eqLeftMat);
      barL.position.set(-5.3, 1.5, z);
      const barR = new THREE.Mesh(eqGeo, eqRightMat);
      barR.position.set(5.3, 1.5, z);
      scene.add(barL, barR);
      equalizerBars.push(barL, barR);
    }
  } else {
    // sixty-second hyper warp tunnel arches
    const ringCount = quality === 'low' ? 9 : 14;
    const archGeo = new THREE.TorusGeometry(5.2, 0.15, 6, 8);
    const archMat = new THREE.MeshStandardMaterial({
      color: 0x26c6da,
      emissive: 0x3157d5,
      emissiveIntensity: 0.75,
      roughness: 0.25,
    });
    for (let i = 0; i < ringCount; i++) {
      const arch = new THREE.Mesh(archGeo, archMat);
      arch.position.set(0, 2.1, -i * 5.2);
      arch.rotation.z = i * 0.14;
      scene.add(arch);
      warpRings.push(arch);
    }
  }

  return { scrollingProps, equalizerBars, warpRings, planetGroup, starfield };
}
