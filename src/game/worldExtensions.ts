import * as THREE from 'three';
import { NATION_SPECS, type NationSpec } from './nations';
import {
  COVER_BARRIER_SPECS,
  DESERT_RESERVE_SAM_POSITIONS,
  DESERT_TUNNEL_SPECS,
  FORTIFIED_DESERT_REGION,
  FORTIFIED_TRAINING_BASE,
  ISIS_BLOCK_SPECS,
  NATION_COMPOUND_HALF_D,
  NATION_COMPOUND_HALF_W,
  NATION_WALL_SPECS,
  PRESIDENT_STAND_POS,
  getNationGateSide,
  getNationMilitaryBasePos,
  getNationMinistryOfDefensePos,
  getNationSecondarySamPos,
  type PresidentReceptionPhase,
} from './rules';
import type { AlliedForceBranch, NationId } from './types';

export interface PresidentRig {
  hipRoot: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  torsoGroup: THREE.Group;
  head: THREE.Mesh;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  phase: PresidentReceptionPhase;
  x: number;
  z: number;
  yaw: number;
  walkPhase: number;
  seatedPose: boolean;
  gesturing: boolean;
}

export interface NationVisualRig {
  id: NationId;
  spec: NationSpec;
  palaceGroup: THREE.Group;
  palaceMat: THREE.MeshStandardMaterial;
  palaceWorldPos: THREE.Vector3;
  palaceDoorL: THREE.Group;
  palaceDoorR: THREE.Group;
  palaceDoorAngle: number;
  ministryDoorL: THREE.Group;
  ministryDoorR: THREE.Group;
  ministryDoorAngle: number;
  borderPos: THREE.Vector3;
  borderGateArm: THREE.Mesh;
  samMuzzles: THREE.Object3D[];
  secondarySamMuzzles: THREE.Object3D[];
  presidentGroup: THREE.Group;
  presidentRightArm: THREE.Object3D;
  presidentRig: PresidentRig;
  honorGuards: Array<{ group: THREE.Group; rightArmPivot: THREE.Group }>;
  flagMesh: THREE.Mesh;
}

export interface NationWallVisualRig {
  id: string;
  nationId: NationId;
  intactGroup: THREE.Group;
  rubbleGroup: THREE.Group;
  intactMat: THREE.MeshStandardMaterial;
}

export interface DesertReserveSamRig {
  position: THREE.Vector3;
  yawGroup: THREE.Group;
  pitchGroup: THREE.Group;
  muzzles: THREE.Object3D[];
}

export interface DesertTunnelSiloRig {
  id: string;
  code: string;
  worldPos: THREE.Vector3;
  doorL: THREE.Mesh;
  doorR: THREE.Mesh;
  launcherPivot: THREE.Group;
  muzzle: THREE.Object3D;
  openProgress: number; // 0 = closed, 1 = open
  openHoldTimer: number;
}

export interface IsisBlockRig {
  id: string;
  group: THREE.Group;
  worldPos: THREE.Vector3;
  bodyMat: THREE.MeshStandardMaterial;
  flagMesh: THREE.Mesh;
}

export interface TahoeSuvRig {
  group: THREE.Group;
  wheels: THREE.Mesh[];
  bodyMeshes: THREE.Mesh[];
  strobeL: THREE.Mesh;
  strobeR: THREE.Mesh;
}

export interface WorldExtensionsBundle {
  nations: NationVisualRig[];
  nationWalls: NationWallVisualRig[];
  desertTunnels: DesertTunnelSiloRig[];
  desertReserveSamTurrets: DesertReserveSamRig[];
  isisBlocks: IsisBlockRig[];
  trainingParkedJets: THREE.Group[];
  desertBaseFlag: THREE.Mesh;
  hqDamageGroup: THREE.Group;
  hqDamageMeshes: THREE.Object3D[];
  branchFlagTextures: Record<AlliedForceBranch | 'isis', THREE.CanvasTexture>;
  nationFlagTextures: Record<NationId, THREE.CanvasTexture>;
}

/**
 * Generates crisp procedural CanvasTexture national flags for all 13 countries.
 */
export function createNationalFlagTexture(spec: NationSpec): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;
  const [c1, c2, c3] = spec.flagColors;

  if (spec.flagStyle === 'tricolor_h') {
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 256, 53);
    ctx.fillStyle = c2;
    ctx.fillRect(0, 53, 256, 54);
    ctx.fillStyle = c3;
    ctx.fillRect(0, 107, 256, 53);
    if (spec.id === 'sy') {
      ctx.fillStyle = '#007a3d';
      for (const sx of [92, 164]) {
        ctx.beginPath();
        ctx.arc(sx, 80, 10, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (spec.id === 'eg') {
      ctx.fillStyle = '#c09300';
      ctx.fillRect(116, 64, 24, 32);
    } else if (spec.id === 'ir') {
      ctx.fillStyle = '#da0000';
      ctx.beginPath();
      ctx.arc(128, 80, 13, 0, Math.PI * 2);
      ctx.fill();
    } else if (spec.id === 'kw') {
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(72, 53);
      ctx.lineTo(72, 107);
      ctx.lineTo(0, 160);
      ctx.closePath();
      ctx.fill();
    } else if (spec.id === 'af') {
      ctx.fillStyle = '#111827';
      ctx.fillRect(0, 0, 86, 160);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(86, 0, 84, 160);
      ctx.fillStyle = '#15803d';
      ctx.fillRect(170, 0, 86, 160);
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(128, 80, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.flagStyle === 'uae') {
    ctx.fillStyle = '#00732f';
    ctx.fillRect(68, 0, 188, 53);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(68, 53, 188, 54);
    ctx.fillStyle = '#111827';
    ctx.fillRect(68, 107, 188, 53);
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(0, 0, 68, 160);
  } else if (spec.flagStyle === 'saudi') {
    ctx.fillStyle = '#006c35';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(58, 56, 140, 16);
    ctx.fillRect(72, 92, 112, 8);
    ctx.fillRect(170, 86, 14, 18);
  } else if (spec.flagStyle === 'qatar' || spec.flagStyle === 'bahrain') {
    ctx.fillStyle = c2;
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 74, 160);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const yTop = i * 20;
      ctx.moveTo(74, yTop);
      ctx.lineTo(94, yTop + 10);
      ctx.lineTo(74, yTop + 20);
    }
    ctx.fill();
  } else if (spec.flagStyle === 'israel') {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#0038b8';
    ctx.fillRect(0, 18, 256, 22);
    ctx.fillRect(0, 120, 256, 22);
    ctx.strokeStyle = '#0038b8';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 52);
    ctx.lineTo(154, 98);
    ctx.lineTo(102, 98);
    ctx.closePath();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128, 108);
    ctx.lineTo(154, 62);
    ctx.lineTo(102, 62);
    ctx.closePath();
    ctx.stroke();
  } else if (spec.flagStyle === 'eu_stars') {
    ctx.fillStyle = '#003399';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffcc00';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(128 + Math.cos(a) * 46, 80 + Math.sin(a) * 46, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (spec.flagStyle === 'stripes_canton') {
    for (let s = 0; s < 13; s++) {
      ctx.fillStyle = s % 2 === 0 ? '#b22234' : '#ffffff';
      ctx.fillRect(0, (s * 160) / 13, 256, 160 / 13 + 1);
    }
    ctx.fillStyle = '#3c3b6e';
    ctx.fillRect(0, 0, 104, 86);
    ctx.fillStyle = '#ffffff';
    for (let r = 0; r < 4; r++) {
      for (let col = 0; col < 5; col++) {
        ctx.fillRect(12 + col * 19, 10 + r * 19, 6, 6);
      }
    }
  } else if (spec.flagStyle === 'china') {
    ctx.fillStyle = '#de2910';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#ffde00';
    ctx.beginPath();
    ctx.arc(46, 46, 16, 0, Math.PI * 2);
    ctx.fill();
    for (const [sx, sy] of [
      [78, 24],
      [88, 42],
      [86, 62],
      [74, 78],
    ]) {
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = c1;
    ctx.fillRect(0, 0, 256, 160);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates authentic branch flags: Iraqi Army, PMF (الحشد الشعبي), CTU (جهاز مكافحة الإرهاب), Presidential Guard, and ISIS (داعش).
 */
export function createBranchFlagTexture(branch: AlliedForceBranch | 'isis'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d')!;

  if (branch === 'isis') {
    ctx.fillStyle = '#090a0d';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#e5e7eb';
    ctx.fillRect(68, 28, 120, 16);
    ctx.beginPath();
    ctx.arc(128, 104, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090a0d';
    ctx.fillRect(108, 98, 40, 10);
  } else if (branch === 'pmf') {
    // Popular Mobilization Forces (yellow shield banner + green/red crest)
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 256, 160);
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 0, 256, 22);
    ctx.fillRect(0, 138, 256, 22);
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.arc(128, 80, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الحشد', 128, 82);
  } else if (branch === 'ctu') {
    // Iraqi Counter Terrorism Service (all-black tactical banner with golden falcon emblem)
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 236, 140);
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(128, 76, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('CTU', 128, 77);
  } else if (branch === 'presidential_guard') {
    ctx.fillStyle = '#7f1d1d';
    ctx.fillRect(0, 0, 256, 160);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 144);
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(128, 80, 34, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Iraqi Army / Commander (Red / White / Black + Green Allahu Akbar stars)
    ctx.fillStyle = '#ce1126';
    ctx.fillRect(0, 0, 256, 53);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 53, 256, 54);
    ctx.fillStyle = '#111827';
    ctx.fillRect(0, 107, 256, 53);
    ctx.fillStyle = '#007a3d';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('الله أكبر', 128, 80);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Sleek Black Presidential Tahoe / Armored Diplomatic SUV for Convoys.
 */
export function buildTahoeSuvRig(iraqiFlagTex: THREE.Texture): TahoeSuvRig {
  const group = new THREE.Group();
  const wheels: THREE.Mesh[] = [];
  const bodyMeshes: THREE.Mesh[] = [];

  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0e14,
    roughness: 0.14,
    metalness: 0.72,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x09131e, roughness: 0.05, metalness: 0.94 });
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.18, metalness: 0.92 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x111317, roughness: 0.86, metalness: 0.08 });

  // SUV Body & Long Cabin
  const lowerBody = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.78, 5.25), obsidianMat);
  lowerBody.position.y = 0.82;
  lowerBody.castShadow = true;
  group.add(lowerBody);
  bodyMeshes.push(lowerBody);

  const upperCabin = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.8, 3.35), obsidianMat);
  upperCabin.position.set(0, 1.56, 0.45);
  upperCabin.castShadow = true;
  group.add(upperCabin);
  bodyMeshes.push(upperCabin);

  const hood = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.36, 1.48), obsidianMat);
  hood.position.set(0, 1.24, -1.88);
  group.add(hood);
  bodyMeshes.push(hood);

  // Dark Tinted Windows + Front Grille + Headlights
  const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.56, 2.95), glassMat);
  sideGlass.position.set(0, 1.56, 0.45);
  group.add(sideGlass);

  const windshield = new THREE.Mesh(new THREE.PlaneGeometry(1.88, 0.62), glassMat);
  windshield.position.set(0, 1.56, -1.24);
  windshield.rotation.x = -0.32;
  windshield.rotation.y = Math.PI;
  group.add(windshield);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.44, 0.08), chromeMat);
  grille.position.set(0, 0.88, -2.64);
  group.add(grille);

  // Red & Blue VIP Escort Strobes inside grille/roof
  const strobeL = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.16),
    new THREE.MeshBasicMaterial({ color: 0xef4444 }),
  );
  strobeL.position.set(-0.42, 2.02, -0.35);
  group.add(strobeL);
  const strobeR = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.1, 0.16),
    new THREE.MeshBasicMaterial({ color: 0x3b82f6 }),
  );
  strobeR.position.set(0.42, 2.02, -0.35);
  group.add(strobeR);

  // Diplomatic Fender Iraqi Flag
  const fenderPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.55, 5), chromeMat);
  fenderPole.position.set(-0.98, 1.46, -2.18);
  group.add(fenderPole);
  const fenderFlag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.46, 0.28),
    new THREE.MeshStandardMaterial({ map: iraqiFlagTex, side: THREE.DoubleSide, roughness: 0.4 }),
  );
  fenderFlag.position.set(-0.76, 1.62, -2.18);
  group.add(fenderFlag);

  const tireGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.3, 12).rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.26, 0.26, 0.34, 8).rotateZ(Math.PI / 2);
  for (const wz of [-1.62, 1.62]) {
    for (const wx of [-1.06, 1.06]) {
      const tire = new THREE.Mesh(tireGeo, tireMat);
      tire.position.set(wx, 0.45, wz);
      group.add(tire);
      wheels.push(tire);
      const rim = new THREE.Mesh(rimGeo, chromeMat);
      rim.position.set(wx, 0.45, wz);
      group.add(rim);
    }
  }

  return { group, wheels, bodyMeshes, strobeL, strobeR };
}

/**
 * Builds all 13 foreign nations (Luxury Modern vs Historic Imperial), border checkpoints, foreign SAMs,
 * Desert Mega-Base + 3 Underground Ballistic Tunnels, Tactical Sandbag Cover Barriers, ISIS Urban Blocks,
 * Our Presidential Palace Grounds, and Permanent HQ War Damage Meshes.
 */
export function buildWorldExtensions(
  parentGroup: THREE.Group,
  iraqiFlagTex: THREE.Texture,
  hescoTex: THREE.Texture,
  sandbagTex: THREE.Texture,
  cityFacadeTex: THREE.Texture,
  buildParkedJetFn: () => THREE.Group,
): WorldExtensionsBundle {
  const extRoot = new THREE.Group();
  parentGroup.add(extRoot);

  const branchFlagTextures: Record<AlliedForceBranch | 'isis', THREE.CanvasTexture> = {
    iraq_army: createBranchFlagTexture('iraq_army'),
    pmf: createBranchFlagTexture('pmf'),
    ctu: createBranchFlagTexture('ctu'),
    presidential_guard: createBranchFlagTexture('presidential_guard'),
    commander: createBranchFlagTexture('iraq_army'),
    isis: createBranchFlagTexture('isis'),
  };

  const nationFlagTextures = {} as Record<NationId, THREE.CanvasTexture>;
  for (const spec of NATION_SPECS) {
    nationFlagTextures[spec.id] = createNationalFlagTexture(spec);
  }

  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x9b9589, roughness: 0.86, metalness: 0.06 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x1e242c, roughness: 0.34, metalness: 0.82 });
  const asphaltMat = new THREE.MeshStandardMaterial({ color: 0x262b31, roughness: 0.88, metalness: 0.04 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.25, metalness: 0.86 });
  const glassTowerMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    map: cityFacadeTex,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.86,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xd6c3a1, roughness: 0.78, metalness: 0.06 });
  const hescoMat = new THREE.MeshStandardMaterial({ color: 0xb5a485, map: hescoTex, roughness: 0.88 });
  const sandbagMat = new THREE.MeshStandardMaterial({ color: 0xa28c6c, map: sandbagTex, roughness: 0.9 });
  const palmTrunkMat = new THREE.MeshStandardMaterial({ color: 0x5c4328, roughness: 0.92 });
  const palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.82 });
  const iraqiBannerMat = new THREE.MeshStandardMaterial({
    map: iraqiFlagTex,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });

  // 1. CLEAR REGIONAL ZONING: URBAN CITY ZONE vs INDEPENDENT SOUTHERN DESERT MILITARY REGION + BORDER HIGHWAYS
  const cityZonePad = new THREE.Mesh(
    new THREE.PlaneGeometry(540, 785),
    new THREE.MeshStandardMaterial({ color: 0x6f7680, roughness: 0.92, metalness: 0.04 }),
  );
  cityZonePad.rotation.x = -Math.PI / 2;
  cityZonePad.position.set(-135, 0.012, -12);
  cityZonePad.receiveShadow = true;
  extRoot.add(cityZonePad);

  const desertRegionW = FORTIFIED_DESERT_REGION.maxX - FORTIFIED_DESERT_REGION.minX;
  const desertRegionD = FORTIFIED_DESERT_REGION.maxZ - FORTIFIED_DESERT_REGION.minZ;
  const desertRegionPad = new THREE.Mesh(
    new THREE.PlaneGeometry(desertRegionW, desertRegionD),
    new THREE.MeshStandardMaterial({ color: 0xd9b87c, map: sandbagTex, roughness: 0.94, metalness: 0.02 }),
  );
  desertRegionPad.rotation.x = -Math.PI / 2;
  desertRegionPad.position.set(
    (FORTIFIED_DESERT_REGION.minX + FORTIFIED_DESERT_REGION.maxX) * 0.5,
    0.014,
    (FORTIFIED_DESERT_REGION.minZ + FORTIFIED_DESERT_REGION.maxZ) * 0.5,
  );
  desertRegionPad.receiveShadow = true;
  extRoot.add(desertRegionPad);

  // Highway corridors linking City & Desert Base cleanly across >=500m nation gaps (all on dry land x <= 110)
  const highwayPositions: Array<[number, number, number, number, number]> = [
    [-110, 422, 14, 240, 0.88], // City SW boulevard -> Desert Base North Gate (-220, 470)
    [0, -760, 12, 680, 0], // North Iran Highway (City -> IR border -> IR compound)
    [0, -1530, 12, 680, 0], // Far North China Highway (IR -> CN compound)
    [-800, -760, 12, 680, 0], // North Syria Highway (SY corridor)
    [-800, -1530, 12, 680, 0], // Far North US Highway (SY -> US compound)
    [-1360, -760, 11, 860, Math.PI * 0.25], // North-West IL Corridor
    [-2120, -760, 11, 900, Math.PI * 0.22], // North-West EU Corridor
    [-760, -240, 12, 680, Math.PI / 2], // West Egypt Corridor
    [-760, 560, 12, 680, Math.PI / 2], // West Africa Corridor (west of Desert Base)
    [-1560, 160, 12, 680, Math.PI / 2], // West Saudi Corridor
    [0, 1080, 12, 640, 0], // Far South Kuwait Highway
    [-800, 1080, 12, 640, 0], // Far South Bahrain Highway
    [-1320, 1080, 11, 760, -Math.PI * 0.22], // Far South-West UAE Highway
    [0, 1780, 12, 660, 0], // Far South Qatar Highway
    [100, 620, 12, 840, 0], // Eastern Gulf Express Bypass (x=100, east of Desert Base, west of Ocean x>134)
  ];
  for (const [hx, hz, hw, hl, rot] of highwayPositions) {
    const road = new THREE.Mesh(new THREE.PlaneGeometry(hw, hl), asphaltMat);
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = rot;
    road.position.set(hx, 0.025, hz);
    road.receiveShadow = true;
    extRoot.add(road);
  }

  // 2. OUR PRESIDENTIAL PALACE GROUNDS FRAMING HQ (حدائق وبوابات القصر الرئاسي العراقي)
  {
    const pg = new THREE.Group();
    const gardenMat = new THREE.MeshStandardMaterial({ color: 0x2f6834, roughness: 0.88 });
    for (const gx of [-19, 19]) {
      const lawn = new THREE.Mesh(new THREE.PlaneGeometry(10, 32), gardenMat);
      lawn.rotation.x = -Math.PI / 2;
      lawn.position.set(gx, 0.03, 25);
      pg.add(lawn);
    }
    // Royal Forecourt Marble Apron & Ceremonial Palm Trees
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(36, 0.14, 16), concreteMat);
    plaza.position.set(0, 0.05, 4.5);
    plaza.receiveShadow = true;
    pg.add(plaza);
    for (const px of [-17, -12, 12, 17]) {
      for (const pz of [14, 24, 34]) {
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 6.2, 6), palmTrunkMat);
        trunk.position.set(px, 3.1, pz);
        pg.add(trunk);
        const crown = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.8, 7), palmLeafMat);
        crown.position.set(px, 6.5, pz);
        pg.add(crown);
      }
    }
    extRoot.add(pg);
  }

  // 3. PERMANENT REAL WAR DAMAGE PROPS INSIDE & AROUND OUR HQ COMPLEX (أضرار حقيقية دائمة بالمقر)
  const hqDamageGroup = new THREE.Group();
  const hqDamageMeshes: THREE.Object3D[] = [];
  const scorchMat = new THREE.MeshStandardMaterial({ color: 0x171412, roughness: 0.96, metalness: 0.04 });
  const rubbleMat = new THREE.MeshStandardMaterial({ color: 0x6b645c, roughness: 0.94 });
  const crackSpots: Array<[number, number, number, number]> = [
    [-8.5, 2.8, 11.4, 2.2],
    [8.2, 3.1, 11.4, 2.5],
    [-4.6, 0.45, 28.4, 1.2],
    [4.4, 0.45, 30.2, 1.3],
    [-12.6, 2.4, 22.0, 2.6],
    [12.6, 2.4, 29.8, 2.4],
    [0, 0.4, 34.4, 1.5],
    [-3.2, 6.55, 20.5, 2.8],
  ];
  crackSpots.forEach(([cx, cy, cz, sc]) => {
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(sc * 0.45, 0), rubbleMat);
    chunk.position.set(cx, cy, cz);
    chunk.scale.set(1.2, 0.65, 1.1);
    chunk.visible = false;
    hqDamageGroup.add(chunk);
    hqDamageMeshes.push(chunk);

    const scorch = new THREE.Mesh(new THREE.BoxGeometry(sc * 1.1, sc * 0.75, 0.75), scorchMat);
    scorch.position.set(cx, Math.max(0.4, cy), cz);
    scorch.visible = false;
    hqDamageGroup.add(scorch);
    hqDamageMeshes.push(scorch);
  });
  extRoot.add(hqDamageGroup);

  // 4. 13 INDEPENDENT FORTIFIED NATIONS (>=500m spacing, 240x220m compounds, Royal Palaces + Enterable Ministries & Arsenals)
  const nations: NationVisualRig[] = [];
  const towerGeo = new THREE.BoxGeometry(1, 1, 1);
  const dummy = new THREE.Object3D();

  const buildSwingingDoubleDoors = (
    halfSpan: number,
    doorH: number,
    frameMat: THREE.Material,
    trimMat: THREE.Material,
    glassPaneMat: THREE.Material,
  ) => {
    const leafW = halfSpan - 0.08;
    const makeWing = (hingeSign: 1 | -1) => {
      const pivot = new THREE.Group();
      const slab = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorH, 0.18), frameMat);
      slab.position.set(hingeSign * (leafW * 0.5), doorH * 0.5, 0);
      pivot.add(slab);
      const inlay = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.84, doorH * 0.86, 0.21), trimMat);
      inlay.position.set(hingeSign * (leafW * 0.5), doorH * 0.5, 0);
      pivot.add(inlay);
      const glass = new THREE.Mesh(new THREE.BoxGeometry(leafW * 0.48, doorH * 0.42, 0.24), glassPaneMat);
      glass.position.set(hingeSign * (leafW * 0.5), doorH * 0.64, 0);
      pivot.add(glass);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 0.34), goldMat);
      handle.position.set(hingeSign * (leafW * 0.88), doorH * 0.38, 0);
      pivot.add(handle);
      return pivot;
    };
    return { left: makeWing(1), right: makeWing(-1) };
  };

  // Instanced province urban pads, street grids & full architectural districts across all 13 nations
  const luxNationIndices: number[] = [];
  const histNationIndices: number[] = [];
  NATION_SPECS.forEach((s, idx) => {
    if (s.tier === 'luxury_modern') luxNationIndices.push(idx);
    else histNationIndices.push(idx);
  });

  const provincePadGeo = new THREE.PlaneGeometry(NATION_COMPOUND_HALF_W * 2 - 4, NATION_COMPOUND_HALF_D * 2 - 4);
  if (luxNationIndices.length > 0) {
    const luxPadInst = new THREE.InstancedMesh(
      provincePadGeo,
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.72, metalness: 0.14 }),
      luxNationIndices.length,
    );
    luxNationIndices.forEach((nIdx, i) => {
      const [px, , pz] = NATION_SPECS[nIdx].palacePos;
      dummy.position.set(px, 0.018, pz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      luxPadInst.setMatrixAt(i, dummy.matrix);
    });
    luxPadInst.instanceMatrix.needsUpdate = true;
    luxPadInst.receiveShadow = true;
    extRoot.add(luxPadInst);
  }
  if (histNationIndices.length > 0) {
    const histPadInst = new THREE.InstancedMesh(
      provincePadGeo,
      new THREE.MeshStandardMaterial({ color: 0xc8b596, roughness: 0.88, metalness: 0.04 }),
      histNationIndices.length,
    );
    histNationIndices.forEach((nIdx, i) => {
      const [px, , pz] = NATION_SPECS[nIdx].palacePos;
      dummy.position.set(px, 0.018, pz);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      histPadInst.setMatrixAt(i, dummy.matrix);
    });
    histPadInst.instanceMatrix.needsUpdate = true;
    histPadInst.receiveShadow = true;
    extRoot.add(histPadInst);
  }

  // Batched internal avenues across all 13 nations (4 boulevards per nation = 52 segments in 1 draw call)
  const nationRoadInst = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), asphaltMat, NATION_SPECS.length * 4);
  let roadIdx = 0;
  NATION_SPECS.forEach((s) => {
    const [px, , pz] = s.palacePos;
    const avenues: Array<[number, number, number, number]> = [
      [px, pz + 44, 232, 11],
      [px, pz - 44, 232, 11],
      [px - 44, pz, 11, 212],
      [px + 44, pz, 11, 212],
    ];
    for (const [ax, az, aw, al] of avenues) {
      dummy.position.set(ax, 0.032, az);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.scale.set(aw, al, 1);
      dummy.updateMatrix();
      nationRoadInst.setMatrixAt(roadIdx++, dummy.matrix);
    }
  });
  nationRoadInst.instanceMatrix.needsUpdate = true;
  nationRoadInst.receiveShadow = true;
  extRoot.add(nationRoadInst);

  // Full outer perimeter architectural district surrounding each 240x220 nation compound (100% clear of palaces/ministries/bases/SAMs)
  const luxuryTowers: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];
  const historicTowers: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];

  for (const spec of NATION_SPECS) {
    const [px, , pz] = spec.palacePos;
    const isLux = spec.tier === 'luxury_modern';
    const minPos = getNationMinistryOfDefensePos(spec);
    const basePos = getNationMilitaryBasePos(spec);
    const secSamPos = getNationSecondarySamPos(spec);
    const samDx = spec.samPos[0] - px;
    const samDz = spec.samPos[2] - pz;
    const secSamDx = secSamPos[0] - px;
    const secSamDz = secSamPos[2] - pz;
    const minDx = minPos[0] - px;
    const minDz = minPos[2] - pz;
    const baseDx = basePos[0] - px;
    const baseDz = basePos[2] - pz;
    const gateDx = spec.welcomeGatePos[0] - px;
    const gateDz = spec.welcomeGatePos[2] - pz;
    const gateSide = getNationGateSide(spec);

    const districtOffsets: Array<[number, number, number, number, number]> = [
      [-94, -82, 16, 46, 16],
      [-28, -82, 16, 56, 16],
      [28, -82, 16, 52, 16],
      [94, -82, 16, 48, 16],
      [-96, -18, 15, 40, 15],
      [-96, 18, 15, 36, 15],
      [96, -18, 15, 42, 15],
      [96, 18, 15, 38, 15],
      [-94, 82, 15, 34, 15],
      [-28, 82, 15, 30, 15],
      [28, 82, 15, 32, 15],
      [94, 82, 15, 34, 15],
      [-68, -82, 14, 48, 14],
      [68, -82, 14, 50, 14],
      [-68, 82, 14, 30, 14],
      [68, 82, 14, 32, 14],
    ];
    for (const [ox, oz, w, h, d] of districtOffsets) {
      if (Math.hypot(ox - samDx, oz - samDz) < 24) continue;
      if (Math.hypot(ox - secSamDx, oz - secSamDz) < 24) continue;
      if (Math.hypot(ox - minDx, oz - minDz) < 28) continue;
      if (Math.hypot(ox - baseDx, oz - baseDz) < 30) continue;
      if (Math.hypot(ox - gateDx, oz - gateDz) < 24) continue;
      if (gateSide === 'east' && Math.abs(oz) < 22 && ox > 40) continue;
      if (Math.abs(ox) < 40 && Math.abs(oz) < 48) continue;
      const scaledH = h * spec.towerHeightScale;
      if (isLux) {
        luxuryTowers.push({ x: px + ox, z: pz + oz, w, h: scaledH, d });
      } else {
        historicTowers.push({ x: px + ox, z: pz + oz, w, h: scaledH, d });
      }
    }

    // Distinct Hollow Enterable Royal / Republican Presidential Palace Compound (STRICTLY NO MOSQUE OR MINARETS!)
    const pg = new THREE.Group();
    pg.position.set(px, 0, pz);

    const palaceMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0xf8fafc : spec.secondaryHex,
      roughness: isLux ? 0.28 : 0.68,
      metalness: isLux ? 0.22 : 0.1,
    });
    const accentMat = new THREE.MeshStandardMaterial({
      color: spec.accentHex,
      roughness: isLux ? 0.24 : 0.42,
      metalness: isLux ? 0.64 : 0.36,
    });
    const carpetMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0x991b1b : 0x7f1d1d,
      roughness: 0.75,
    });
    const woodDeskMat = new THREE.MeshStandardMaterial({ color: 0x3b2314, roughness: 0.38 });
    const bronzeDoorMat = new THREE.MeshStandardMaterial({ color: 0x3b2c1d, roughness: 0.34, metalness: 0.65 });
    const glassDoorMat = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.08, metalness: 0.88 });
    const waterPoolMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.1,
      metalness: 0.55,
      emissive: 0x0369a1,
      emissiveIntensity: 0.22,
    });

    // Grand Marble/Limestone Ceremonial Plaza (66m x 58m, centered at z=+12 so z: -17..+41)
    const yard = new THREE.Mesh(
      new THREE.BoxGeometry(66, 0.22, 58),
      isLux ? concreteMat : sandstoneMat,
    );
    yard.position.set(0, 0.08, 12);
    yard.receiveShadow = true;
    pg.add(yard);

    // Royal Red Carpet Runner leading from Gatehouse across Sweeping Steps directly behind Executive Desk
    const carpet = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.04, 52), carpetMat);
    carpet.position.set(0, 0.22, 3.5);
    pg.add(carpet);

    // Wide 3-Step Grand Entrance Staircase + Portico Colonnade (6 Classical Fluted Pillars, z = 0.5..7.5)
    for (const [stepY, stepZ, stepW, stepD] of [
      [0.14, 7.6, 22, 2.2],
      [0.2, 5.9, 21, 2.0],
      [0.24, 3.8, 20, 4.2],
    ]) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.12, stepD), isLux ? concreteMat : sandstoneMat);
      step.position.set(0, stepY, stepZ);
      step.receiveShadow = true;
      pg.add(step);
    }

    const hallH = isLux ? 12.6 : 11.4;
    for (const cx of [-9.4, -6.8, -4.6, 4.6, 6.8, 9.4]) {
      const porticoCol = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.5, 7.6, 12),
        isLux ? concreteMat : palaceMat,
      );
      porticoCol.position.set(cx, 3.9, 5.2);
      pg.add(porticoCol);
      const colPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.45, 1.25), accentMat);
      colPlinth.position.set(cx, 0.42, 5.2);
      pg.add(colPlinth);
      const colCap = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 1.3), goldMat);
      colCap.position.set(cx, 7.8, 5.2);
      pg.add(colCap);
    }
    // Portico Canopy Architrave & Classical Royal Pediment Crest (ZERO domes/minarets)
    const porticoRoof = new THREE.Mesh(new THREE.BoxGeometry(21.6, 0.9, 6.2), palaceMat);
    porticoRoof.position.set(0, 8.35, 2.8);
    pg.add(porticoRoof);
    const pedimentBar = new THREE.Mesh(new THREE.BoxGeometry(22.2, 0.55, 6.6), goldMat);
    pedimentBar.position.set(0, 8.95, 2.8);
    pg.add(pedimentBar);
    const gableMesh = new THREE.Mesh(
      new THREE.ConeGeometry(8.2, 2.8, 4),
      palaceMat,
    );
    gableMesh.rotation.y = Math.PI / 4;
    gableMesh.scale.set(1.65, 1.0, 0.48);
    gableMesh.position.set(0, 10.4, 3.6);
    pg.add(gableMesh);
    const crestDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.22, 18).rotateX(Math.PI / 2), goldMat);
    crestDisc.position.set(0, 9.8, 5.85);
    pg.add(crestDisc);

    // Hollow Enterable Royal Reception Hall (x: -14..+14, z: -24..0, wide open portal x: -4.0..+4.0 at z = -0.3)
    const hallFloor = new THREE.Mesh(
      new THREE.BoxGeometry(28, 0.22, 24),
      isLux ? concreteMat : sandstoneMat,
    );
    hallFloor.position.set(0, 0.14, -12);
    hallFloor.receiveShadow = true;
    pg.add(hallFloor);

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(28, hallH, 1.2), palaceMat);
    backWall.position.set(0, hallH * 0.5, -23.5);
    backWall.castShadow = true;
    pg.add(backWall);

    for (const sx of [-13.5, 13.5]) {
      const sideWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, hallH, 24), palaceMat);
      sideWall.position.set(sx, hallH * 0.5, -12);
      sideWall.castShadow = true;
      pg.add(sideWall);
    }

    for (const fx of [-9.0, 9.0]) {
      const frontJamb = new THREE.Mesh(new THREE.BoxGeometry(10.0, hallH, 1.2), palaceMat);
      frontJamb.position.set(fx, hallH * 0.5, -0.5);
      frontJamb.castShadow = true;
      pg.add(frontJamb);
    }

    const portalHeader = new THREE.Mesh(new THREE.BoxGeometry(8.2, hallH - 5.8, 1.4), palaceMat);
    portalHeader.position.set(0, 5.8 + (hallH - 5.8) * 0.5, -0.5);
    pg.add(portalHeader);

    const portalCrown = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.85, 1.75), goldMat);
    portalCrown.position.set(0, 6.0, -0.35);
    pg.add(portalCrown);

    // Swinging Double Palace Entrance Doors (Hinged at x = ±3.95, z = -0.3)
    const palaceDoors = buildSwingingDoubleDoors(3.95, 5.5, bronzeDoorMat, goldMat, glassDoorMat);
    palaceDoors.left.position.set(-3.95, 0.18, -0.3);
    palaceDoors.right.position.set(3.95, 0.18, -0.3);
    pg.add(palaceDoors.left);
    pg.add(palaceDoors.right);

    const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(29.0, 0.9, 24.8), palaceMat);
    roofSlab.position.set(0, hallH + 0.45, -12);
    pg.add(roofSlab);

    // Rooftop Balustrade Cornice Trim (clean monumental executive roofline — ZERO mosque domes!)
    const roofParapet = new THREE.Mesh(new THREE.BoxGeometry(29.6, 1.15, 25.4), accentMat);
    roofParapet.position.set(0, hallH + 1.15, -12);
    pg.add(roofParapet);

    // Interior Royal Reception Columns & Illuminated Chandelier
    for (const cx of [-8.2, 8.2]) {
      for (const cz of [-6.0, -17.0]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, hallH - 0.5, 10), goldMat);
        col.position.set(cx, (hallH - 0.5) * 0.5 + 0.2, cz);
        pg.add(col);
      }
    }
    const chandelier = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 0.9, 1.1, 12),
      new THREE.MeshBasicMaterial({ color: 0xfef3c7 }),
    );
    chandelier.position.set(0, hallH - 1.5, -12.5);
    pg.add(chandelier);

    // Interior Back-Wall National Flag Backdrop & Gold Emblem (z = -22.75)
    const wallFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 5.0),
      new THREE.MeshStandardMaterial({
        map: nationFlagTextures[spec.id],
        roughness: 0.4,
        side: THREE.DoubleSide,
      }),
    );
    wallFlag.position.set(0, 6.2, -22.75);
    pg.add(wallFlag);

    // Presidential Executive Desk (z = -17.6) + President Throne Chair (z = -20.2) + Guest Diplomatic Chair (z = -14.8)
    const execDesk = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.94, 1.6), woodDeskMat);
    execDesk.position.set(0, 0.7, -17.6);
    pg.add(execDesk);
    const deskCrest = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.54, 0.14), goldMat);
    deskCrest.position.set(0, 0.74, -16.75);
    pg.add(deskCrest);

    const buildLuxuryChair = (chairColor: number) => {
      const ch = new THREE.Group();
      const seatMat = new THREE.MeshStandardMaterial({ color: chairColor, roughness: 0.45 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.46, 1.1), seatMat);
      base.position.y = 0.25;
      ch.add(base);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.25, 0.24), seatMat);
      back.position.set(0, 0.9, -0.44);
      ch.add(back);
      for (const ax of [-0.56, 0.56]) {
        const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 1.0), goldMat);
        arm.position.set(ax, 0.55, 0);
        ch.add(arm);
      }
      return ch;
    };

    const presChair = buildLuxuryChair(isLux ? 0x1e293b : 0x7f1d1d);
    presChair.position.set(0, 0.24, -20.2);
    pg.add(presChair);

    const guestChair = buildLuxuryChair(0x78350f);
    guestChair.position.set(0, 0.24, -14.8);
    guestChair.rotation.y = Math.PI;
    pg.add(guestChair);

    // 4 Distinct Regional Royal / Republican Palace Facade Archetypes (NONE resemble a mosque!)
    const gStyle: 'neoclassic' | 'gulf_royal' | 'citadel_pylon' | 'imperial_tiered' =
      spec.id === 'us' || spec.id === 'eu' || spec.id === 'il'
        ? 'neoclassic'
        : spec.id === 'sa' || spec.id === 'ae' || spec.id === 'qa' || spec.id === 'kw' || spec.id === 'bh'
        ? 'gulf_royal'
        : spec.id === 'eg' || spec.id === 'sy'
        ? 'citadel_pylon'
        : 'imperial_tiered';

    if (gStyle === 'neoclassic') {
      // Neoclassical Republican Chancellery: glass rear atrium, flat stepped attic pediment & flanking colonnade wings
      const glassPanel = new THREE.Mesh(new THREE.BoxGeometry(27.4, hallH - 0.8, 0.25), glassTowerMat);
      glassPanel.position.set(0, hallH * 0.5, -24.2);
      pg.add(glassPanel);
      const atticCrown = new THREE.Mesh(new THREE.BoxGeometry(16, 2.2, 12), palaceMat);
      atticCrown.position.set(0, hallH + 2.4, -12);
      pg.add(atticCrown);
      const atticCap = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.65, 13.2), goldMat);
      atticCap.position.set(0, hallH + 3.6, -12);
      pg.add(atticCap);
      for (const wx of [-18.5, 18.5]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.0, 9.2, 12.5), palaceMat);
        wing.position.set(wx, 4.6, -7.2);
        pg.add(wing);
        const wingRoof = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.6, 13.1), accentMat);
        wingRoof.position.set(wx, 9.4, -7.2);
        pg.add(wingRoof);
      }
    } else if (gStyle === 'gulf_royal') {
      // Gulf Royal Executive Palace: twin square fortress corner pylons (flat crenellated crowns), turquoise reflection pools & palm avenue
      for (const wx of [-18.5, 18.5]) {
        const wing = new THREE.Mesh(new THREE.BoxGeometry(9.0, 9.6, 12.5), palaceMat);
        wing.position.set(wx, 4.8, -7.2);
        pg.add(wing);
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(4.8, 16.5, 4.8), palaceMat);
        pylon.position.set(wx > 0 ? 15.6 : -15.6, 8.25, -1.5);
        pg.add(pylon);
        const pylonCrown = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 5.6), goldMat);
        pylonCrown.position.set(wx > 0 ? 15.6 : -15.6, 16.8, -1.5);
        pg.add(pylonCrown);
        const pool = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 16), waterPoolMat);
        pool.position.set(wx > 0 ? 9.5 : -9.5, 0.24, 17);
        pg.add(pool);
        const palmTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 7.2, 6), palmTrunkMat);
        palmTrunk.position.set(wx, 3.6, 16);
        pg.add(palmTrunk);
        const palmLeaf = new THREE.Mesh(new THREE.ConeGeometry(2.6, 2.2, 7), palmLeafMat);
        palmLeaf.position.set(wx, 7.5, 16);
        pg.add(palmLeaf);
      }
    } else if (gStyle === 'citadel_pylon') {
      // Heritage Monumental Citadel Palace: twin trapezoidal pylon gate wings, carved sandstone architrave & courtyard obelisk steles
      for (const pxSide of [-1, 1]) {
        const pylonWing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 13.8, 6.2), palaceMat);
        pylonWing.position.set(pxSide * 15.5, 6.9, -2.5);
        pg.add(pylonWing);
        const pylonTrim = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.9, 6.8), accentMat);
        pylonTrim.position.set(pxSide * 15.5, 14.0, -2.5);
        pg.add(pylonTrim);
        const stele = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.85, 8.5, 4), sandstoneMat);
        stele.rotation.y = Math.PI / 4;
        stele.position.set(pxSide * 13.5, 4.3, 21);
        pg.add(stele);
        const steleTip = new THREE.Mesh(new THREE.ConeGeometry(0.65, 1.4, 4), goldMat);
        steleTip.rotation.y = Math.PI / 4;
        steleTip.position.set(pxSide * 13.5, 9.2, 21);
        pg.add(steleTip);
      }
    } else {
      // Imperial Tiered Sovereignty Hall: stepped multi-eave layered roofs & crimson/gold honor plinths
      for (const [tierW, tierD, tierY, tierMat] of [
        [26, 22, hallH + 2.0, accentMat],
        [20, 16, hallH + 3.6, palaceMat],
        [14, 10, hallH + 5.0, goldMat],
      ] as Array<[number, number, number, THREE.Material]>) {
        const eave = new THREE.Mesh(new THREE.BoxGeometry(tierW, 0.95, tierD), tierMat);
        eave.position.set(0, tierY, -12);
        pg.add(eave);
      }
      for (const lx of [-6.8, 6.8]) {
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.2, 2.4), sandstoneMat);
        plinth.position.set(lx, 1.1, 10.2);
        pg.add(plinth);
        const crestLion = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 1.5), goldMat);
        crestLion.position.set(lx, 2.8, 10.2);
        pg.add(crestLion);
      }
    }

    // Open Grand Diplomatic Gatehouse & Guarded Forecourt Wall (South Side z = +28 in local coords)
    for (const gx of [-18, 18]) {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(24, 4.6, 1.4), palaceMat);
      wall.position.set(gx, 2.3, 28);
      pg.add(wall);
    }
    const archTop = new THREE.Mesh(new THREE.BoxGeometry(12, 1.8, 1.8), accentMat);
    archTop.position.set(0, 5.8, 28);
    pg.add(archTop);

    // Tall National Flag Mast
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 24, 8), darkSteelMat);
    pole.position.set(16.5, 12, 19);
    pg.add(pole);
    const flagGeo = new THREE.PlaneGeometry(7.2, 4.2);
    flagGeo.translate(3.6, 0, 0);
    const flagMesh = new THREE.Mesh(
      flagGeo,
      new THREE.MeshStandardMaterial({
        map: nationFlagTextures[spec.id],
        roughness: 0.42,
        side: THREE.DoubleSide,
      }),
    );
    flagMesh.position.set(16.6, 21.4, 19);
    pg.add(flagMesh);

    // Articulated President NPC (stands behind desk at PRESIDENT_STAND_POS, walks out to welcome & sits to negotiate)
    const presGroup = new THREE.Group();
    presGroup.position.set(PRESIDENT_STAND_POS.x, 0.24, PRESIDENT_STAND_POS.z);
    const suitMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52 });
    const sashMat = new THREE.MeshStandardMaterial({ color: spec.accentHex, roughness: 0.38 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a78b, roughness: 0.8 });

    const hipRoot = new THREE.Group();
    hipRoot.position.y = 0.88;
    presGroup.add(hipRoot);

    const buildLeg = (lx: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(lx, 0, 0);
      const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.86, 0.22), suitMat);
      legMesh.position.y = -0.43;
      pivot.add(legMesh);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.3), darkSteelMat);
      shoe.position.set(0, -0.84, 0.05);
      pivot.add(shoe);
      hipRoot.add(pivot);
      return pivot;
    };
    const leftLegPivot = buildLeg(-0.11);
    const rightLegPivot = buildLeg(0.11);

    const torsoGroup = new THREE.Group();
    hipRoot.add(torsoGroup);
    const pTorso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.72, 0.3), suitMat);
    pTorso.position.y = 0.36;
    torsoGroup.add(pTorso);
    const pSash = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.72, 0.32), sashMat);
    pSash.position.y = 0.36;
    torsoGroup.add(pSash);
    const pHead = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 8), skinMat);
    pHead.position.y = 0.9;
    torsoGroup.add(pHead);

    const buildArm = (ax: number) => {
      const pivot = new THREE.Group();
      pivot.position.set(ax, 0.64, 0);
      const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.14), suitMat);
      sleeve.position.y = -0.26;
      pivot.add(sleeve);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(0.075, 6, 6), skinMat);
      hand.position.y = -0.56;
      pivot.add(hand);
      torsoGroup.add(pivot);
      return pivot;
    };
    const leftArmPivot = buildArm(-0.35);
    const rightArmPivot = buildArm(0.35);

    pg.add(presGroup);

    const presidentRig: PresidentRig = {
      hipRoot,
      leftLegPivot,
      rightLegPivot,
      torsoGroup,
      head: pHead,
      leftArmPivot,
      rightArmPivot,
      phase: 'hall_stand',
      x: PRESIDENT_STAND_POS.x,
      z: PRESIDENT_STAND_POS.z,
      yaw: 0,
      walkPhase: 0,
      seatedPose: false,
      gesturing: false,
    };

    // Ceremonial Honor Guard flanking Palace Steps (salute when peaceful reception begins)
    const honorGuards: Array<{ group: THREE.Group; rightArmPivot: THREE.Group }> = [];
    const guardMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0x0f172a : spec.secondaryHex,
      roughness: 0.58,
    });
    for (const gx of [-5.4, 5.4]) {
      const hg = new THREE.Group();
      hg.position.set(gx, 0.24, 3.5);
      const gLegs = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.86, 0.24), darkSteelMat);
      gLegs.position.y = 0.43;
      hg.add(gLegs);
      const gBody = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.28), guardMat);
      gBody.position.y = 1.2;
      hg.add(gBody);
      const gHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 8), skinMat);
      gHead.position.y = 1.72;
      hg.add(gHead);
      const gCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.16, 8), accentMat);
      gCap.position.y = 1.88;
      hg.add(gCap);
      const gArmPivot = new THREE.Group();
      gArmPivot.position.set(0.32, 1.46, 0);
      const gArm = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.5, 0.13), guardMat);
      gArm.position.y = -0.24;
      gArmPivot.add(gArm);
      hg.add(gArmPivot);
      pg.add(hg);
      honorGuards.push({ group: hg, rightArmPivot: gArmPivot });
    }
    extRoot.add(pg);

    // Enterable Fortified Ministry of Defense inside each Nation (28x22m hollow operations hall at minPos)
    const minGroup = new THREE.Group();
    minGroup.position.set(...minPos);
    const minPad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.22, 28), concreteMat);
    minPad.position.y = 0.08;
    minPad.receiveShadow = true;
    minGroup.add(minPad);
    const minFloor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.22, 22), darkSteelMat);
    minFloor.position.y = 0.14;
    minGroup.add(minFloor);
    const minWallH = 7.8;
    const minBack = new THREE.Mesh(new THREE.BoxGeometry(28, minWallH, 1.1), palaceMat);
    minBack.position.set(0, minWallH * 0.5, -10.45);
    minGroup.add(minBack);
    for (const sx of [-13.45, 13.45]) {
      const mSide = new THREE.Mesh(new THREE.BoxGeometry(1.1, minWallH, 22), palaceMat);
      mSide.position.set(sx, minWallH * 0.5, 0);
      minGroup.add(mSide);
    }
    for (const fx of [-8.8, 8.8]) {
      const mJamb = new THREE.Mesh(new THREE.BoxGeometry(10.4, minWallH, 1.1), palaceMat);
      mJamb.position.set(fx, minWallH * 0.5, 10.45);
      minGroup.add(mJamb);
    }
    const minHeader = new THREE.Mesh(new THREE.BoxGeometry(7.6, minWallH - 4.6, 1.25), palaceMat);
    minHeader.position.set(0, 4.6 + (minWallH - 4.6) * 0.5, 10.45);
    minGroup.add(minHeader);
    const minTrim = new THREE.Mesh(new THREE.BoxGeometry(28.6, 0.65, 22.6), accentMat);
    minTrim.position.set(0, minWallH + 0.3, 0);
    minGroup.add(minTrim);
    const minRoof = new THREE.Mesh(new THREE.BoxGeometry(28.2, 0.6, 22.2), concreteMat);
    minRoof.position.set(0, minWallH + 0.1, 0);
    minGroup.add(minRoof);
    const minDoors = buildSwingingDoubleDoors(3.55, 4.4, darkSteelMat, accentMat, glassDoorMat);
    minDoors.left.position.set(-3.55, 0.18, 10.45);
    minDoors.right.position.set(3.55, 0.18, 10.45);
    minGroup.add(minDoors.left);
    minGroup.add(minDoors.right);
    // Ministry War-Room Tactical Table & Illuminated Wall Situation Screen inside
    const warTable = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.95, 2.4), darkSteelMat);
    warTable.position.set(0, 0.65, 0);
    minGroup.add(warTable);
    const warScreenGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 1.95),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 }),
    );
    warScreenGlow.rotation.x = -Math.PI / 2;
    warScreenGlow.position.set(0, 1.15, 0);
    minGroup.add(warScreenGlow);
    const backBriefScr = new THREE.Mesh(
      new THREE.PlaneGeometry(10.5, 3.6),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9 }),
    );
    backBriefScr.position.set(0, 3.6, -9.85);
    minGroup.add(backBriefScr);
    const heliPadRing = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 0.08, 16), accentMat);
    heliPadRing.position.set(-6.5, minWallH + 0.45, -2);
    minGroup.add(heliPadRing);
    const minRadar = new THREE.Mesh(new THREE.SphereGeometry(1.65, 10, 8), concreteMat);
    minRadar.position.set(7.5, minWallH + 1.1, -3);
    minGroup.add(minRadar);
    extRoot.add(minGroup);

    // Strong Enterable Foreign Military Base & Arsenal Compound inside each Nation (scaled with militaryPower)
    const milBaseGroup = new THREE.Group();
    milBaseGroup.position.set(...basePos);
    const milPad = new THREE.Mesh(new THREE.BoxGeometry(42, 0.22, 34), concreteMat);
    milPad.position.y = 0.08;
    milBaseGroup.add(milPad);
    // Hollow Enterable Command Bunker (16x12m, South doorway |dx| <= 3.0 at z = +5.5)
    const bunkH = 5.8;
    const bunkFloor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 12), darkSteelMat);
    bunkFloor.position.y = 0.14;
    milBaseGroup.add(bunkFloor);
    const bunkBack = new THREE.Mesh(new THREE.BoxGeometry(16, bunkH, 1.0), hescoMat);
    bunkBack.position.set(0, bunkH * 0.5, -5.5);
    milBaseGroup.add(bunkBack);
    for (const bx of [-7.5, 7.5]) {
      const bSide = new THREE.Mesh(new THREE.BoxGeometry(1.0, bunkH, 12), hescoMat);
      bSide.position.set(bx, bunkH * 0.5, 0);
      milBaseGroup.add(bSide);
    }
    for (const fx of [-5.5, 5.5]) {
      const bFront = new THREE.Mesh(new THREE.BoxGeometry(5.0, bunkH, 1.0), hescoMat);
      bFront.position.set(fx, bunkH * 0.5, 5.5);
      milBaseGroup.add(bFront);
    }
    const bunkLintel = new THREE.Mesh(new THREE.BoxGeometry(6.0, bunkH - 3.8, 1.1), hescoMat);
    bunkLintel.position.set(0, 3.8 + (bunkH - 3.8) * 0.5, 5.5);
    milBaseGroup.add(bunkLintel);
    const bunkRoof = new THREE.Mesh(new THREE.BoxGeometry(16.4, 0.6, 12.4), hescoMat);
    bunkRoof.position.set(0, bunkH + 0.25, 0);
    milBaseGroup.add(bunkRoof);
    const bunkerTrim = new THREE.Mesh(new THREE.BoxGeometry(16.7, 0.5, 12.7), accentMat);
    bunkerTrim.position.set(0, bunkH + 0.65, 0);
    milBaseGroup.add(bunkerTrim);
    const opsDesk = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 1.2), darkSteelMat);
    opsDesk.position.set(0, 0.6, -2.5);
    milBaseGroup.add(opsDesk);

    // Twin Base Radar & Anti-Air Watchtowers
    for (const rx of [-5.8, 5.8]) {
      const radarPole = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 6.4, 8), darkSteelMat);
      radarPole.position.set(rx, 8.8, -2);
      milBaseGroup.add(radarPole);
      const radarDish = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.9, 0.45), accentMat);
      radarDish.position.set(rx, 11.8, -2);
      radarDish.rotation.x = -0.35;
      milBaseGroup.add(radarDish);
    }

    // Twin Armored Arsenal Hangars + Munitions Revetments flanking Command Bunker
    for (const bx of [-14.0, 14.0]) {
      const ammoBay = new THREE.Mesh(new THREE.BoxGeometry(7.0, 4.8, 13.0), darkSteelMat);
      ammoBay.position.set(bx, 2.4, 0.5);
      milBaseGroup.add(ammoBay);
      const blastWall = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.0, 26), hescoMat);
      blastWall.position.set(bx > 0 ? 19.2 : -19.2, 2.0, 0);
      milBaseGroup.add(blastWall);
    }
    const baseFlagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 15, 6), darkSteelMat);
    baseFlagPole.position.set(-5.6, 7.5, 4.8);
    milBaseGroup.add(baseFlagPole);
    const baseFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 2.3),
      new THREE.MeshStandardMaterial({ map: nationFlagTextures[spec.id], side: THREE.DoubleSide }),
    );
    baseFlag.position.set(-3.7, 13.5, 4.8);
    milBaseGroup.add(baseFlag);
    extRoot.add(milBaseGroup);

    // Helper to build a Heavy SAM / AA Battery at any world position
    const buildForeignSamBattery = (pos: [number, number, number], tubes: number) => {
      const samGroup = new THREE.Group();
      samGroup.position.set(...pos);
      const samPad = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.55, 8.4), concreteMat);
      samPad.position.y = 0.25;
      samGroup.add(samPad);
      const samShield = new THREE.Mesh(new THREE.BoxGeometry(9.4, 1.6, 0.8), accentMat);
      samShield.position.set(0, 1.0, 4.1);
      samGroup.add(samShield);
      const samRadarBase = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.8, 3.4, 8), darkSteelMat);
      samRadarBase.position.set(0, 2.0, 0);
      samGroup.add(samRadarBase);
      const samRadarPod = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.3, 1.1), accentMat);
      samRadarPod.position.set(0, 4.0, 0);
      samGroup.add(samRadarPod);

      const muzzles: THREE.Object3D[] = [];
      const tubeCoords: Array<[number, number]> =
        tubes >= 6
          ? [
              [-2.4, -2.0],
              [0, -2.0],
              [2.4, -2.0],
              [-2.4, 2.0],
              [0, 2.0],
              [2.4, 2.0],
            ]
          : [
              [-1.8, -1.6],
              [1.8, -1.6],
              [-1.8, 1.6],
              [1.8, 1.6],
            ];
      for (const [tx, tz] of tubeCoords) {
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.46, 7.8, 8), darkSteelMat);
        tube.position.set(tx, 4.1, tz);
        samGroup.add(tube);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.45, 8), accentMat);
        band.position.set(tx, 6.8, tz);
        samGroup.add(band);
        const muz = new THREE.Object3D();
        muz.position.set(tx, 8.2, tz);
        samGroup.add(muz);
        muzzles.push(muz);
      }
      extRoot.add(samGroup);
      return muzzles;
    };

    const samMuzzles = buildForeignSamBattery(spec.samPos, spec.militaryPower >= 1.7 ? 6 : 4);
    const secondarySamMuzzles = buildForeignSamBattery(secSamPos, 4);

    // Corner Fortification Bastions & Perimeter Gate Towers around the 240x220m Nation Wall
    for (const cx of [-NATION_COMPOUND_HALF_W, NATION_COMPOUND_HALF_W]) {
      for (const cz of [-NATION_COMPOUND_HALF_D, NATION_COMPOUND_HALF_D]) {
        const bastion = new THREE.Mesh(new THREE.BoxGeometry(6.6, 11.8, 6.6), isLux ? concreteMat : sandstoneMat);
        bastion.position.set(px + cx, 5.9, pz + cz);
        extRoot.add(bastion);
        const bCap = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.85, 7.2), accentMat);
        bCap.position.set(px + cx, 12.1, pz + cz);
        extRoot.add(bCap);
      }
    }
    const gateCenter: [number, number, boolean] =
      gateSide === 'east'
        ? [px + NATION_COMPOUND_HALF_W, pz, true]
        : gateSide === 'north'
        ? [px, pz - NATION_COMPOUND_HALF_D, false]
        : [px, pz + NATION_COMPOUND_HALF_D, false];
    for (const side of [-15.2, 15.2]) {
      const gTower = new THREE.Mesh(new THREE.BoxGeometry(3.8, 12.0, 3.8), darkSteelMat);
      gTower.position.set(
        gateCenter[0] + (gateCenter[2] ? 0 : side),
        6.0,
        gateCenter[1] + (gateCenter[2] ? side : 0),
      );
      extRoot.add(gTower);
    }
    const wallArch = new THREE.Mesh(
      new THREE.BoxGeometry(gateCenter[2] ? 2.8 : 31.5, 2.0, gateCenter[2] ? 31.5 : 2.8),
      accentMat,
    );
    wallArch.position.set(gateCenter[0], 11.0, gateCenter[1]);
    extRoot.add(wallArch);

    // Guarded Border Checkpoint Gate with Extended Flanking Perimeter Walls + Iraqi/Nation Flags
    const borderGroup = new THREE.Group();
    borderGroup.position.set(...spec.borderPos);
    borderGroup.rotation.y = spec.borderRotationY;
    for (const bx of [-7.5, 7.5]) {
      const booth = new THREE.Mesh(new THREE.BoxGeometry(2.6, 3.4, 2.8), concreteMat);
      booth.position.set(bx, 1.7, 0);
      borderGroup.add(booth);
      const bunker = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.1, 1.4), sandbagMat);
      bunker.position.set(bx, 0.55, 2.6);
      borderGroup.add(bunker);
    }
    for (const side of [-1, 1]) {
      const frontierWall = new THREE.Mesh(new THREE.BoxGeometry(62, 3.6, 1.4), concreteMat);
      frontierWall.position.set(side * 40, 1.8, 0);
      borderGroup.add(frontierWall);
      const razorTop = new THREE.Mesh(new THREE.BoxGeometry(62, 0.55, 1.7), darkSteelMat);
      razorTop.position.set(side * 40, 3.85, 0);
      borderGroup.add(razorTop);
    }

    const borderArch = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 1.8), darkSteelMat);
    borderArch.position.set(0, 5.2, 0);
    borderGroup.add(borderArch);

    const borderGateArm = new THREE.Mesh(
      new THREE.BoxGeometry(11.5, 0.16, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 }),
    );
    borderGateArm.position.set(-5.8, 1.35, 0);
    borderGroup.add(borderGateArm);

    const irPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 6), darkSteelMat);
    irPole.position.set(-8.5, 4, 2.5);
    borderGroup.add(irPole);
    const irFlag = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), iraqiBannerMat);
    irFlag.position.set(-7.3, 7.2, 2.5);
    borderGroup.add(irFlag);

    const fnPole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8, 6), darkSteelMat);
    fnPole.position.set(8.5, 4, -2.5);
    borderGroup.add(fnPole);
    const fnFlag = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 1.3),
      new THREE.MeshStandardMaterial({ map: nationFlagTextures[spec.id], side: THREE.DoubleSide }),
    );
    fnFlag.position.set(7.3, 7.2, -2.5);
    borderGroup.add(fnFlag);

    extRoot.add(borderGroup);

    nations.push({
      id: spec.id,
      spec,
      palaceGroup: pg,
      palaceMat,
      palaceWorldPos: new THREE.Vector3(px, 0, pz),
      palaceDoorL: palaceDoors.left,
      palaceDoorR: palaceDoors.right,
      palaceDoorAngle: 0,
      ministryDoorL: minDoors.left,
      ministryDoorR: minDoors.right,
      ministryDoorAngle: 0,
      borderPos: new THREE.Vector3(...spec.borderPos),
      borderGateArm,
      samMuzzles,
      secondarySamMuzzles,
      presidentGroup: presGroup,
      presidentRightArm: rightArmPivot,
      presidentRig,
      honorGuards,
      flagMesh,
    });
  }

  // Tall 9.6m Destructible Nation Perimeter Walls (16 segments x 13 nations = 208 segments + Permanent Rubble Ruins)
  const nationWalls: NationWallVisualRig[] = [];
  const wallRubbleGeo = new THREE.DodecahedronGeometry(1.75, 0);
  const brokenSlabGeo = new THREE.BoxGeometry(5.8, 1.25, 3.0);
  const rebarGeo = new THREE.CylinderGeometry(0.06, 0.08, 3.2, 5);
  const wallRubbleMat = new THREE.MeshStandardMaterial({ color: 0x4b4742, roughness: 0.94 });
  const rubbleScorchMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.96 });
  const nationWallAccentMats: Partial<Record<NationId, THREE.MeshStandardMaterial>> = {};
  for (const spec of NATION_SPECS) {
    nationWallAccentMats[spec.id] = new THREE.MeshStandardMaterial({
      color: spec.accentHex,
      roughness: 0.42,
      metalness: 0.35,
    });
  }

  for (const ws of NATION_WALL_SPECS) {
    const spec = NATION_SPECS.find((n) => n.id === ws.nationId)!;
    const isLux = spec.tier === 'luxury_modern';
    const intactMat = new THREE.MeshStandardMaterial({
      color: isLux ? 0x64748b : 0xb89f78,
      roughness: isLux ? 0.65 : 0.86,
      metalness: isLux ? 0.22 : 0.06,
    });
    const trimMat = nationWallAccentMats[ws.nationId]!;

    const intactGroup = new THREE.Group();
    intactGroup.position.set(ws.cx, 0, ws.cz);
    const wallBody = new THREE.Mesh(new THREE.BoxGeometry(ws.width, 9.6, ws.depth), intactMat);
    wallBody.position.y = 4.8;
    wallBody.receiveShadow = true;
    intactGroup.add(wallBody);

    const accentBand = new THREE.Mesh(
      new THREE.BoxGeometry(ws.width + 0.22, 0.72, ws.depth + 0.22),
      trimMat,
    );
    accentBand.position.y = 8.45;
    intactGroup.add(accentBand);

    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(ws.width + 0.42, 0.78, ws.depth + 0.42),
      darkSteelMat,
    );
    coping.position.y = 9.95;
    intactGroup.add(coping);

    const alongX = ws.width >= ws.depth;
    const span = Math.max(ws.width, ws.depth);
    for (const pOff of [-span * 0.3, 0, span * 0.3]) {
      const rib = new THREE.Mesh(
        new THREE.BoxGeometry(alongX ? 1.5 : ws.width + 0.8, 9.6, alongX ? ws.depth + 0.8 : 1.5),
        darkSteelMat,
      );
      rib.position.set(alongX ? pOff : 0, 4.8, alongX ? 0 : pOff);
      intactGroup.add(rib);
    }
    extRoot.add(intactGroup);

    const rubbleGroup = new THREE.Group();
    rubbleGroup.position.set(ws.cx, 0, ws.cz);
    rubbleGroup.visible = false;
    const scorch = new THREE.Mesh(
      new THREE.BoxGeometry(Math.max(4.5, ws.width * 0.94), 0.14, Math.max(4.5, ws.depth * 2.1)),
      rubbleScorchMat,
    );
    scorch.position.y = 0.07;
    rubbleGroup.add(scorch);

    for (let k = -3; k <= 3; k++) {
      const offset = k * (span * 0.135);
      const chunk = new THREE.Mesh(wallRubbleGeo, wallRubbleMat);
      chunk.position.set(alongX ? offset : (k % 2) * 1.25, 0.82, alongX ? (k % 2) * 1.25 : offset);
      chunk.scale.set(1.35, 0.82, 1.2);
      chunk.rotation.set(k * 0.35, k * 0.75, 0.22);
      rubbleGroup.add(chunk);

      if (k % 2 === 0) {
        const slab = new THREE.Mesh(brokenSlabGeo, intactMat);
        slab.position.set(alongX ? offset * 0.85 : 0.75, 0.62, alongX ? -0.65 : offset * 0.85);
        slab.rotation.set(0.22, alongX ? 0.25 : Math.PI / 2 + 0.25, 0.18);
        rubbleGroup.add(slab);

        const rebar = new THREE.Mesh(rebarGeo, darkSteelMat);
        rebar.position.set(alongX ? offset : 0.3, 1.35, alongX ? 0.3 : offset);
        rebar.rotation.set(0.45, k * 0.6, -0.35);
        rubbleGroup.add(rebar);
      }
    }
    extRoot.add(rubbleGroup);

    nationWalls.push({
      id: ws.id,
      nationId: ws.nationId,
      intactGroup,
      rubbleGroup,
      intactMat,
    });
  }

  // Batched Instanced Luxury Towers & Historic Towers across all 13 nations (only 2 draw calls!)
  if (luxuryTowers.length > 0) {
    const luxInst = new THREE.InstancedMesh(towerGeo, glassTowerMat, luxuryTowers.length);
    luxuryTowers.forEach((t, i) => {
      dummy.position.set(t.x, t.h * 0.5, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.updateMatrix();
      luxInst.setMatrixAt(i, dummy.matrix);
    });
    luxInst.instanceMatrix.needsUpdate = true;
    luxInst.computeBoundingSphere();
    extRoot.add(luxInst);
  }
  if (historicTowers.length > 0) {
    const histInst = new THREE.InstancedMesh(towerGeo, sandstoneMat, historicTowers.length);
    historicTowers.forEach((t, i) => {
      dummy.position.set(t.x, t.h * 0.5, t.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(t.w, t.h, t.d);
      dummy.updateMatrix();
      histInst.setMatrixAt(i, dummy.matrix);
    });
    histInst.instanceMatrix.needsUpdate = true;
    histInst.computeBoundingSphere();
    extRoot.add(histInst);
  }

  // 5. DESERT MEGA-BASE + ARSENALS + 3 UNDERGROUND BALLISTIC MISSILE TUNNELS (القاعدة الصحراوية الكبرى والأنفاق)
  const desertBaseGroup = new THREE.Group();
  const {
    centerX,
    centerZ,
    minX,
    maxX,
    minZ,
    maxZ,
    gateMinX,
    gateMaxX,
    apronCenterX,
    apronCenterZ,
    apronWidth,
    apronDepth,
    parkedJets,
  } = FORTIFIED_TRAINING_BASE;

  // Vast Desert Base Pad (220m x 180m)
  const basePad = new THREE.Mesh(
    new THREE.BoxGeometry(maxX - minX - 2, 0.16, maxZ - minZ - 2),
    concreteMat,
  );
  basePad.position.set(centerX, 0.05, centerZ);
  basePad.receiveShadow = true;
  desertBaseGroup.add(basePad);

  // Southern Aircraft Apron + Parked F-IQ22 Jets
  const apron = new THREE.Mesh(new THREE.PlaneGeometry(apronWidth, apronDepth), asphaltMat);
  apron.rotation.x = -Math.PI / 2;
  apron.position.set(apronCenterX, 0.15, apronCenterZ);
  desertBaseGroup.add(apron);

  const trainingParkedJets: THREE.Group[] = [];
  for (let j = 0; j < parkedJets.length; j++) {
    const jp = parkedJets[j];
    const jet = buildParkedJetFn();
    jet.position.set(jp[0], 1.15, jp[2]);
    jet.rotation.y = j === 0 ? -0.18 : 0.18;
    jet.scale.setScalar(0.86);
    desertBaseGroup.add(jet);
    trainingParkedJets.push(jet);
  }

  // Hesco Perimeter Blast Walls leaving Northern Gate Open (gateMinX..gateMaxX at z = minZ)
  const addWall = (cx: number, cz: number, w: number, d: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 4.2, d), hescoMat);
    wall.position.set(cx, 2.1, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    desertBaseGroup.add(wall);
  };
  const lw = gateMinX - minX;
  addWall(minX + lw * 0.5, minZ, lw, 2.2);
  const rw = maxX - gateMaxX;
  addWall(gateMaxX + rw * 0.5, minZ, rw, 2.2);
  addWall(minX, centerZ, 2.2, maxZ - minZ);
  addWall(maxX, centerZ, 2.2, maxZ - minZ);
  addWall(centerX, maxZ, maxX - minX, 2.2);

  // North Gate Towers + Arch + Iraqi Flags
  for (const gx of [gateMinX, gateMaxX]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(2.4, 6.2, 2.6), concreteMat);
    pil.position.set(gx, 3.1, minZ);
    desertBaseGroup.add(pil);
  }
  const archBeam = new THREE.Mesh(new THREE.BoxGeometry(gateMaxX - gateMinX + 4, 1.3, 2.0), darkSteelMat);
  archBeam.position.set((gateMinX + gateMaxX) * 0.5, 6.4, minZ);
  desertBaseGroup.add(archBeam);

  // Massive Desert Munitions Arsenals (مستودعات التسليح العملاقة)
  const arsenalMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.72, metalness: 0.28 });
  for (const [ax, az] of [
    [-304, 540],
    [-304, 588],
    [-136, 540],
    [-136, 588],
  ]) {
    const depot = new THREE.Mesh(new THREE.BoxGeometry(22, 7.2, 28), arsenalMat);
    depot.position.set(ax, 3.6, az);
    depot.castShadow = true;
    desertBaseGroup.add(depot);
    const roofArch = new THREE.Mesh(
      new THREE.CylinderGeometry(11, 11, 28, 12, 1, false, 0, Math.PI).rotateZ(Math.PI / 2).rotateY(Math.PI / 2),
      darkSteelMat,
    );
    roofArch.scale.set(1, 0.38, 1);
    roofArch.position.set(ax, 7.2, az);
    desertBaseGroup.add(roofArch);
  }

  // Desert Training Commander Podium & Iraqi Main Flag
  const podium = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.65, 4.5), concreteMat);
  podium.position.set(centerX, 0.36, 535);
  desertBaseGroup.add(podium);

  const dPole = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 18, 8), darkSteelMat);
  dPole.position.set(centerX, 9, 548);
  desertBaseGroup.add(dPole);
  const dFlagGeo = new THREE.PlaneGeometry(5.2, 2.9);
  dFlagGeo.translate(2.6, 0, 0);
  const desertBaseFlag = new THREE.Mesh(dFlagGeo, iraqiBannerMat);
  desertBaseFlag.position.set(centerX + 0.08, 16.4, 548);
  desertBaseGroup.add(desertBaseFlag);

  // 3 Underground Desert Ballistic Missile Tunnels (أنفاق صواريخ باليستية بمدى 2000 متر)
  const desertTunnels: DesertTunnelSiloRig[] = DESERT_TUNNEL_SPECS.map((ts) => {
    const sg = new THREE.Group();
    sg.position.set(...ts.position);

    const collar = new THREE.Mesh(new THREE.BoxGeometry(14, 1.0, 14), concreteMat);
    collar.position.y = 0.5;
    sg.add(collar);

    const hazardRing = new THREE.Mesh(
      new THREE.BoxGeometry(14.4, 0.18, 14.4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.45, metalness: 0.3 }),
    );
    hazardRing.position.y = 1.02;
    sg.add(hazardRing);

    const pit = new THREE.Mesh(
      new THREE.BoxGeometry(9.6, 0.4, 9.6),
      new THREE.MeshBasicMaterial({ color: 0x05070a }),
    );
    pit.position.y = 0.88;
    sg.add(pit);

    const doorL = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.36, 9.8), darkSteelMat);
    doorL.position.set(-2.48, 1.16, 0);
    sg.add(doorL);

    const doorR = new THREE.Mesh(new THREE.BoxGeometry(4.9, 0.36, 9.8), darkSteelMat);
    doorR.position.set(2.48, 1.16, 0);
    sg.add(doorR);

    const launcherPivot = new THREE.Group();
    launcherPivot.position.set(0, 0.4, 0);
    const rocketTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.65, 0.85, 8.8, 10),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.35, metalness: 0.65 }),
    );
    rocketTube.position.y = 2.8;
    launcherPivot.add(rocketTube);
    const warhead = new THREE.Mesh(
      new THREE.ConeGeometry(0.65, 2.1, 10),
      new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.3, metalness: 0.55 }),
    );
    warhead.position.y = 8.25;
    launcherPivot.add(warhead);

    const muzzle = new THREE.Object3D();
    muzzle.position.set(0, 9.4, 0);
    launcherPivot.add(muzzle);

    launcherPivot.position.y = -5.2; // Recessed underground until blast doors open!
    sg.add(launcherPivot);
    desertBaseGroup.add(sg);

    return {
      id: ts.id,
      code: ts.code,
      worldPos: new THREE.Vector3(...ts.position),
      doorL,
      doorR,
      launcherPivot,
      muzzle,
      openProgress: 0,
      openHoldTimer: 0,
    };
  });

  // 5b. 4 Desert Base Reserve SAM / Air-Defense Launchers (strictly dormant until احتياط is pressed)
  const desertReserveSamTurrets: DesertReserveSamRig[] = DESERT_RESERVE_SAM_POSITIONS.map((pos) => {
    const pad = new THREE.Group();
    pad.position.set(pos[0], 0, pos[2]);
    const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 5.6), concreteMat);
    baseSlab.position.y = 0.25;
    pad.add(baseSlab);
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.4, 1.1, 8), darkSteelMat);
    pedestal.position.y = 1.0;
    pad.add(pedestal);

    const yawGroup = new THREE.Group();
    yawGroup.position.y = 1.6;
    const turretPod = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.1, 2.5), hescoMat);
    turretPod.position.y = 0.55;
    yawGroup.add(turretPod);

    const pitchGroup = new THREE.Group();
    pitchGroup.position.set(0, 1.05, 0);
    const muzzles: THREE.Object3D[] = [];
    for (const [mx, my] of [
      [-0.7, 0.35],
      [0.7, 0.35],
      [-0.7, -0.25],
      [0.7, -0.25],
    ]) {
      const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 3.2, 8), darkSteelMat);
      tube.rotation.x = Math.PI / 2;
      tube.position.set(mx, my, -0.4);
      pitchGroup.add(tube);
      const muz = new THREE.Object3D();
      muz.position.set(mx, my, -2.1);
      pitchGroup.add(muz);
      muzzles.push(muz);
    }
    pitchGroup.rotation.x = 0.45;
    yawGroup.add(pitchGroup);
    pad.add(yawGroup);
    desertBaseGroup.add(pad);

    return {
      position: new THREE.Vector3(pos[0], pos[1], pos[2]),
      yawGroup,
      pitchGroup,
      muzzles,
    };
  });

  extRoot.add(desertBaseGroup);

  // 6. TACTICAL SANDBAG / HESCO COVER BARRIERS FOR SOLDIER PEEKING & BOUNDING AI
  if (COVER_BARRIER_SPECS.length > 0) {
    const coverInst = new THREE.InstancedMesh(
      new THREE.BoxGeometry(1, 1.25, 1.25),
      sandbagMat,
      COVER_BARRIER_SPECS.length,
    );
    COVER_BARRIER_SPECS.forEach((cb, idx) => {
      dummy.position.set(cb.x, 0.62, cb.z);
      dummy.rotation.set(0, cb.rotY, 0);
      dummy.scale.set(cb.width, 1, 1);
      dummy.updateMatrix();
      coverInst.setMatrixAt(idx, dummy.matrix);
    });
    coverInst.instanceMatrix.needsUpdate = true;
    coverInst.computeBoundingSphere();
    extRoot.add(coverInst);
  }

  // 7. ISIS URBAN INSURGENCY STRONGHOLDS & TUNNEL EXITS (مربعات ومقرات داعش)
  const isisFlagMat = new THREE.MeshStandardMaterial({
    map: branchFlagTextures.isis,
    roughness: 0.55,
    side: THREE.DoubleSide,
  });
  const isisBlocks: IsisBlockRig[] = ISIS_BLOCK_SPECS.map((spec) => {
    const bg = new THREE.Group();
    bg.position.set(...spec.position);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: 0x3f3a36,
      map: hescoTex,
      roughness: 0.88,
    });
    const compound = new THREE.Mesh(new THREE.BoxGeometry(12, 4.2, 10), bodyMat);
    compound.position.y = 2.1;
    compound.castShadow = true;
    bg.add(compound);

    const tunnelHatch = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.8, 4.4), darkSteelMat);
    tunnelHatch.position.set(0, 0.4, 7.4);
    bg.add(tunnelHatch);

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 8.5, 6), darkSteelMat);
    pole.position.set(4.5, 4.25, 3.2);
    bg.add(pole);

    const flagGeo = new THREE.PlaneGeometry(3.2, 1.8);
    flagGeo.translate(1.6, 0, 0);
    const flagMesh = new THREE.Mesh(flagGeo, isisFlagMat);
    flagMesh.position.set(4.54, 7.6, 3.2);
    bg.add(flagMesh);

    extRoot.add(bg);
    return {
      id: spec.id,
      group: bg,
      worldPos: new THREE.Vector3(...spec.position),
      bodyMat,
      flagMesh,
    };
  });

  return {
    nations,
    nationWalls,
    desertTunnels,
    desertReserveSamTurrets,
    isisBlocks,
    trainingParkedJets,
    desertBaseFlag,
    hqDamageGroup,
    hqDamageMeshes,
    branchFlagTextures,
    nationFlagTextures,
  };
}
