export type SketchfabSlotId =
  | 'iraq_palace_facade'
  | 'foreign_palace_facade'
  | 'palace_gate_guardian'
  | 'ministry_facade'
  | 'military_hangar'
  | 'command_base'
  | 'perimeter_wall'
  | 'tunnel_entrance'
  | 'ballistic_missile'
  | 'tactical_missile'
  | 'fighter_jet_f22'
  | 'fighter_jet_f15'
  | 'tank_abrams'
  | 'tank_woodland'
  | 'convoy_suv'
  | 'escort_humvee'
  | 'sam_patriot'
  | 'weapon_ak47'
  | 'weapon_scar'
  | 'weapon_rpg'
  | 'allied_soldier'
  | 'enemy_soldier'
  | 'state_president';

export type SketchfabAttachMode = 'replace_mesh' | 'architectural_crown';

export interface SketchfabModelSpec {
  readonly slot: SketchfabSlotId;
  readonly uid: string;
  readonly title: string;
  readonly faceCount: number;
  readonly targetSize: readonly [number, number, number];
  readonly yawOffsetRad: number;
  readonly attachMode: SketchfabAttachMode;
  readonly centerOnOriginY?: boolean;
}

export const SKETCHFAB_MODELS: Record<SketchfabSlotId, SketchfabModelSpec> = {
  iraq_palace_facade: {
    slot: 'iraq_palace_facade',
    uid: '850b9cdb12c945569c4d1699dd058339',
    title: 'Reichstag (low poly)',
    faceCount: 1952,
    targetSize: [34, 8.6, 18],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
  },
  foreign_palace_facade: {
    slot: 'foreign_palace_facade',
    uid: '850b9cdb12c945569c4d1699dd058339',
    title: 'Reichstag (low poly)',
    faceCount: 1952,
    targetSize: [28, 7.6, 16],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
  },
  palace_gate_guardian: {
    slot: 'palace_gate_guardian',
    uid: 'c595152e07be4813861d96c9ad2791fe',
    title: 'Majestic Stone Eagle Gate Guardian',
    faceCount: 10352,
    targetSize: [2.4, 3.0, 2.4],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
  },
  ministry_facade: {
    slot: 'ministry_facade',
    uid: '0fe0e6f08a99415d93741471e8ddbd15',
    title: 'United States Department Of Labor Low Poly',
    faceCount: 2316,
    targetSize: [26, 7.2, 16],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
  },
  military_hangar: {
    slot: 'military_hangar',
    uid: 'bb630d26096d4dffab6a21147e44d8cb',
    title: 'Airfield Hangar',
    faceCount: 5928,
    targetSize: [20, 8.2, 24],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
  },
  command_base: {
    slot: 'command_base',
    uid: '1671685e1dd94b6e9216ead632f08f6e',
    title: 'Military Style Building',
    faceCount: 16796,
    targetSize: [18, 6.8, 14],
    yawOffsetRad: 0,
    attachMode: 'architectural_crown',
  },
  perimeter_wall: {
    slot: 'perimeter_wall',
    uid: '0b6775113093414c8174982c4d9337a4',
    title: 'Concrete Barrier / Drum Barrel / Fences',
    faceCount: 13236,
    targetSize: [24, 9.2, 4.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
  },
  tunnel_entrance: {
    slot: 'tunnel_entrance',
    uid: '1c3ba52c66d04101b58bfb32170e62be',
    title: 'Concrete Tunnel Sections',
    faceCount: 4576,
    targetSize: [11, 6.0, 14],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
  },
  ballistic_missile: {
    slot: 'ballistic_missile',
    uid: '88651d0440fa4217bdfb556757e88ae2',
    title: 'DF-5C Ballistic Missile',
    faceCount: 9216,
    targetSize: [3.2, 18.0, 3.2],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
  },
  tactical_missile: {
    slot: 'tactical_missile',
    uid: '860f239f722d4eb8a8cfb1880b1e1aab',
    title: 'Missile',
    faceCount: 680,
    targetSize: [0.55, 0.55, 2.8],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
  },
  fighter_jet_f22: {
    slot: 'fighter_jet_f22',
    uid: '7e7b3c372e374dda98e70208d09cfdcf',
    title: 'Lockheed Martin F-22 Raptor',
    faceCount: 10955,
    targetSize: [13.5, 4.6, 18.9],
    yawOffsetRad: Math.PI,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
  },
  fighter_jet_f15: {
    slot: 'fighter_jet_f15',
    uid: 'f945dc1fc12e4fd9a3c88a9676ff60a0',
    title: 'F-15 Model',
    faceCount: 14224,
    targetSize: [13.0, 5.2, 19.4],
    yawOffsetRad: Math.PI,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
  },
  tank_abrams: {
    slot: 'tank_abrams',
    uid: '10a16c96ca8b4ebc855915f5d5202046',
    title: 'General Dynamics M1A2 Abrams Main Battle Tank',
    faceCount: 13828,
    targetSize: [3.8, 2.7, 9.2],
    yawOffsetRad: Math.PI,
    attachMode: 'replace_mesh',
  },
  tank_woodland: {
    slot: 'tank_woodland',
    uid: '5a4e7e7e036e4f8cb4ac0d48bc8de352',
    title: 'M1A2 Abrams Main Battle Tank Woodland Camouflage',
    faceCount: 13828,
    targetSize: [3.8, 2.7, 9.2],
    yawOffsetRad: Math.PI,
    attachMode: 'replace_mesh',
  },
  convoy_suv: {
    slot: 'convoy_suv',
    uid: 'b218186dd7814606853c9d0f99a3e2dd',
    title: 'GMC Yukon XL Presidential State Car',
    faceCount: 15114,
    targetSize: [2.25, 1.95, 5.75],
    yawOffsetRad: Math.PI,
    attachMode: 'replace_mesh',
  },
  escort_humvee: {
    slot: 'escort_humvee',
    uid: 'e862680472b047528f1955683873181c',
    title: 'AM GENERAL HMMWV (Humvee)',
    faceCount: 12774,
    targetSize: [2.35, 2.05, 4.9],
    yawOffsetRad: Math.PI,
    attachMode: 'replace_mesh',
  },
  sam_patriot: {
    slot: 'sam_patriot',
    uid: '7a64d0af78514a159877edab1ab2bccb',
    title: 'MIM-104 Patriot Surface-To-Air Missile (SAM)',
    faceCount: 13649,
    targetSize: [4.4, 4.8, 7.6],
    yawOffsetRad: Math.PI,
    attachMode: 'replace_mesh',
  },
  weapon_ak47: {
    slot: 'weapon_ak47',
    uid: '07065c43bdb2459ca8faf7a99b075b9b',
    title: 'AK-47S',
    faceCount: 6976,
    targetSize: [0.14, 0.28, 0.95],
    yawOffsetRad: Math.PI * 0.5,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
  },
  weapon_scar: {
    slot: 'weapon_scar',
    uid: 'c52bc2a8ddaa47caa34e94d69ff72d96',
    title: 'Low-Poly FN SCAR H',
    faceCount: 8295,
    targetSize: [0.14, 0.28, 0.98],
    yawOffsetRad: Math.PI * 0.5,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
  },
  weapon_rpg: {
    slot: 'weapon_rpg',
    uid: 'bea0e85038e14d4599f11a3e062e40bd',
    title: 'RPG Rocket Launcher',
    faceCount: 6808,
    targetSize: [0.18, 0.34, 1.35],
    yawOffsetRad: Math.PI * 0.5,
    attachMode: 'replace_mesh',
    centerOnOriginY: true,
  },
  allied_soldier: {
    slot: 'allied_soldier',
    uid: 'afb42573fa5f4fd2af09c9929d9ccd93',
    title: 'Low Poly Night Vision Special Forces Soldier',
    faceCount: 1010,
    targetSize: [0.85, 1.78, 0.55],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
  },
  enemy_soldier: {
    slot: 'enemy_soldier',
    uid: '280b03056863466798bcd92dd012432f',
    title: 'RTS Mercenaries 1 (CC0)',
    faceCount: 22134,
    targetSize: [0.88, 1.82, 0.58],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
  },
  state_president: {
    slot: 'state_president',
    uid: 'f62b643bd7e64b3b8700bf73e2e44c0c',
    title: 'Free Animated Boss Character',
    faceCount: 1492,
    targetSize: [0.82, 1.84, 0.52],
    yawOffsetRad: 0,
    attachMode: 'replace_mesh',
  },
};

export const SKETCHFAB_ALLOWED_UIDS: ReadonlySet<string> = new Set(
  Object.values(SKETCHFAB_MODELS).map((entry) => entry.uid),
);

export function isValidSketchfabUid(uid: string): boolean {
  return /^[a-f0-9]{32}$/i.test(uid) && SKETCHFAB_ALLOWED_UIDS.has(uid.toLowerCase());
}

export function getSketchfabSlotSpec(slot: SketchfabSlotId): SketchfabModelSpec {
  return SKETCHFAB_MODELS[slot];
}

export interface NormalizedAssetTransform {
  readonly uniformScale: number;
  readonly offsetX: number;
  readonly offsetY: number;
  readonly offsetZ: number;
  readonly yawOffsetRad: number;
}

export function computeNormalizedAssetTransform(
  rawMin: readonly [number, number, number],
  rawMax: readonly [number, number, number],
  targetSize: readonly [number, number, number],
  yawOffsetRad: number,
  centerOnOriginY = false,
): NormalizedAssetTransform {
  const sizeX = Math.max(0.0001, rawMax[0] - rawMin[0]);
  const sizeY = Math.max(0.0001, rawMax[1] - rawMin[1]);
  const sizeZ = Math.max(0.0001, rawMax[2] - rawMin[2]);

  const scaleX = targetSize[0] / sizeX;
  const scaleY = targetSize[1] / sizeY;
  const scaleZ = targetSize[2] / sizeZ;
  const uniformScale = Math.min(scaleX, scaleY, scaleZ);

  const centerX = (rawMin[0] + rawMax[0]) * 0.5;
  const centerY = (rawMin[1] + rawMax[1]) * 0.5;
  const centerZ = (rawMin[2] + rawMax[2]) * 0.5;

  return {
    uniformScale,
    offsetX: -centerX * uniformScale,
    offsetY: centerOnOriginY ? -centerY * uniformScale : -rawMin[1] * uniformScale,
    offsetZ: -centerZ * uniformScale,
    yawOffsetRad,
  };
}
