/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 08A / v1.0: CONNECTED 6-REGION 260m x 260m
 * REALISTIC PBR OPEN-WORLD TERRAIN, SEAMLESS SOUTH STONE BRIDGE CORRIDOR,
 * WALK-THROUGH BORDER ARCHWAYS & FLOATING-ORIGIN OVERLAND PHYSICS UNLOCK
 * File: lfg_world_open_v090.js
 * Architecture: Crash-Safe Modular Overlay (DEC-038..049, DEC-105, DEC-109, DEC-118A)
 *
 * Step 8A Fixes (Video Feedback 07):
 * 1. Seamless South Stone Bridge Deck & Riverbank Slide (Eliminates 4.4m Z-Snap):
 *    - Widens the physical South Bridge deck & parapet spacing cleanly around a
 *      6.4m unobstructed walkway (parapets at x = +/-3.55m, inner faces +/-3.20m)
 *      with flared north/south stone approach aprons (z = 19.2m .. 34.4m).
 *    - Removes the discontinuous 4.4m riverbank Z-teleport and replaces it with
 *      continuous shoreline normal sliding strictly outside the bridge approach
 *      envelope (|x| > 3.75m), plus prevX/prevZ delta synchronization whenever a
 *      collider deflects an entity so sub-tick render interpolation never pops!
 * 2. Full-Map Floating-Origin Collider Isolation (useShift > 2.0m):
 *    - Lowers Floating-Origin engagement threshold from r > 10.5m to r > 2.0m in
 *      CAMP so legacy 20.5m circular courtyard walls NEVER collide with the North
 *      Bridge Mouth (z = 20.2m) or Cardinal City Gateways.
 * 3. Fixes 3-Arg transitionThroughBorderGate(world, gateKey, gateDef) signature
 *    so VF6.1 Hero-Level Border Gate locks receive both gateKey and gateDef.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_WORLD_OPEN_V090_APPLIED__) return;
 root.__LFG_WORLD_OPEN_V090_APPLIED__ = true;

 var WORLD_HALF = 130.0;
 var PLAYABLE_LIMIT = 123.5;
 var TERRAIN_SEGS = 128;
 var CITY_SAFE_RADIUS = 25.5;

 /* ==========================================================================
  * 1. SIX LANDS CONNECTED REGIONAL TOPOLOGY & BIOME DEFINITIONS (LFG-ENV-001)
  * ========================================================================== */
 var REGION_SPECS = {
  REG_01_ASHENHOLD_BASIN: {
   regionId: 'REG_01_ASHENHOLD_BASIN',
   cityId: 'CITY_01_ASHENHOLD',
   name: 'Ashenhold Basin',
   cityName: 'Ashenhold Sanctuary',
   levelBand: [1, 14],
   seed: 101,
   waterLevel: -1.35,
   hasSouthRiver: true,
   skyZenith: [0.14, 0.36, 0.74],
   skyMid: [0.42, 0.66, 0.88],
   skyHorizon: [0.92, 0.80, 0.58],
   fogHex: 0xc9d8e6,
   fogDensity: 0.0046,
   sunHex: 0xfff0d0,
   sunInt: 2.15,
   hemiSky: 0xdbeafe,
   hemiGround: 0x6b5b45,
   pal: {
    cityStone: [164, 156, 142],
    roadCobble: [132, 121, 104],
    roadDirt: [112, 92, 68],
    lowGrass: [74, 104, 54],
    highGrass: [96, 112, 62],
    cliffRock: [92, 89, 84],
    peakCap: [198, 204, 210],
    shoreSand: [152, 136, 106]
   },
   treeStyle: 'OAK_BOUGH',
   treeFoliageHex: 0x3d6b35,
   treeTrunkHex: 0x4a321f,
   rockHex: 0x6b6862,
   archWallHex: 0xe6decb,
   archRoofHex: 0x2c4268,
   archTrimHex: 0xd4af37,
   gates: {
    NORTH: { dir: 'NORTH', x: 0, z: -117, rotY: 0, toRegion: 'REG_05_FJORD_SUN_PASS', arriveGate: 'SOUTH', label: 'Frostbridge Sun-Pass', recLv: 'Lv.32-46' },
    SOUTH: { dir: 'SOUTH', x: 0, z: 117, rotY: Math.PI, toRegion: 'REG_04_REED_FEN_LOWLANDS', arriveGate: 'NORTH', label: 'Reed-Fen Lowlands', recLv: 'Lv.22-36' },
    EAST: { dir: 'EAST', x: 117, z: 0, rotY: -Math.PI * 0.5, toRegion: 'REG_03_STEPPE_SALT_HIGHLANDS', arriveGate: 'WEST', label: 'Steppe & Salt Highlands', recLv: 'Lv.18-30' },
    WEST: { dir: 'WEST', x: -117, z: 0, rotY: Math.PI * 0.5, toRegion: 'REG_06_TIDAL_HARBOR_REACH', arriveGate: 'EAST', label: 'Tidal Harbor Reach', recLv: 'Lv.36-50' }
   },
   worldEntrances: [
    { id: 'CAVE_C01', kind: 'CAVE', instanceId: 'C-01', name: 'C-01 Bell-Crypt Grotto', recLv: 'Lv.3+', x: -52, z: -46, rotY: 0.72 },
    { id: 'DNG_D03', kind: 'DUNGEON', instanceId: 'D-03', name: 'D-03 Chantry of Silent Bells', recLv: 'Lv.8+', x: 56, z: -48, rotY: -0.68 }
   ]
  },

  REG_02_QADIRAN_GLASS_WASTES: {
   regionId: 'REG_02_QADIRAN_GLASS_WASTES',
   cityId: 'CITY_02_QADIRA',
   name: 'Qadiran Glass Wastes',
   cityName: 'Qadira Sun-Spire',
   levelBand: [12, 26],
   seed: 202,
   waterLevel: -1.65,
   hasOasisRing: true,
   skyZenith: [0.22, 0.34, 0.66],
   skyMid: [0.74, 0.56, 0.38],
   skyHorizon: [0.98, 0.78, 0.48],
   fogHex: 0xe6be8a,
   fogDensity: 0.0048,
   sunHex: 0xffe4a8,
   sunInt: 2.35,
   hemiSky: 0xfef3c7,
   hemiGround: 0x925c34,
   pal: {
    cityStone: [204, 168, 124],
    roadCobble: [176, 138, 96],
    roadDirt: [164, 118, 72],
    lowGrass: [198, 152, 94],
    highGrass: [178, 126, 74],
    cliffRock: [118, 76, 52],
    peakCap: [62, 54, 68],
    shoreSand: [216, 182, 126]
   },
   treeStyle: 'OASIS_PALM',
   treeFoliageHex: 0x4d7c32,
   treeTrunkHex: 0x6e4a2a,
   rockHex: 0x7c4d32,
   archWallHex: 0xe6c396,
   archRoofHex: 0xb45309,
   archTrimHex: 0xf59e0b,
   gates: {
    NORTH: { dir: 'NORTH', x: 0, z: -117, rotY: 0, toRegion: 'REG_03_STEPPE_SALT_HIGHLANDS', arriveGate: 'SOUTH', label: 'Steppe & Salt Highlands', recLv: 'Lv.18-30' },
    WEST: { dir: 'WEST', x: -117, z: 0, rotY: Math.PI * 0.5, toRegion: 'REG_04_REED_FEN_LOWLANDS', arriveGate: 'EAST', label: 'Reed-Fen Lowlands', recLv: 'Lv.22-36' }
   },
   worldEntrances: [
    { id: 'CAVE_C02', kind: 'CAVE', instanceId: 'C-02', name: 'C-02 Smoked-Copper Delve', recLv: 'Lv.14+', x: -56, z: 46, rotY: 2.3 },
    { id: 'DNG_D02', kind: 'DUNGEON', instanceId: 'D-02', name: 'D-02 Glass-Mirage Cistern', recLv: 'Lv.18+', x: 54, z: -52, rotY: -0.75 }
   ]
  },

  REG_03_STEPPE_SALT_HIGHLANDS: {
   regionId: 'REG_03_STEPPE_SALT_HIGHLANDS',
   cityId: 'CITY_03_KURGAN_RING',
   name: 'Steppe & Salt Highlands',
   cityName: 'Kurgan Ring',
   levelBand: [18, 30],
   seed: 303,
   waterLevel: -2.4,
   skyZenith: [0.10, 0.22, 0.44],
   skyMid: [0.32, 0.48, 0.68],
   skyHorizon: [0.72, 0.78, 0.86],
   fogHex: 0x9fb2c8,
   fogDensity: 0.0048,
   sunHex: 0xe0f2fe,
   sunInt: 1.95,
   hemiSky: 0xbae6fd,
   hemiGround: 0x57534e,
   pal: {
    cityStone: [148, 156, 168],
    roadCobble: [122, 128, 138],
    roadDirt: [134, 118, 92],
    lowGrass: [124, 118, 72],
    highGrass: [196, 204, 212],
    cliffRock: [72, 82, 96],
    peakCap: [224, 232, 240],
    shoreSand: [186, 192, 198]
   },
   treeStyle: 'HIGHLAND_PINE',
   treeFoliageHex: 0x365338,
   treeTrunkHex: 0x453224,
   rockHex: 0x4b5563,
   archWallHex: 0xcbd5e1,
   archRoofHex: 0x334155,
   archTrimHex: 0x38bdf8,
   gates: {
    WEST: { dir: 'WEST', x: -117, z: 0, rotY: Math.PI * 0.5, toRegion: 'REG_01_ASHENHOLD_BASIN', arriveGate: 'EAST', label: 'Ashenhold Basin', recLv: 'Lv.1-14' },
    NORTH: { dir: 'NORTH', x: 0, z: -117, rotY: 0, toRegion: 'REG_05_FJORD_SUN_PASS', arriveGate: 'EAST', label: 'Fjord & Sun-Pass', recLv: 'Lv.32-46' },
    SOUTH: { dir: 'SOUTH', x: 0, z: 117, rotY: Math.PI, toRegion: 'REG_02_QADIRAN_GLASS_WASTES', arriveGate: 'NORTH', label: 'Qadiran Glass Wastes', recLv: 'Lv.12-26' }
   },
   worldEntrances: [
    { id: 'CAVE_C03', kind: 'CAVE', instanceId: 'C-03', name: 'C-03 Salt-Wind Cavern', recLv: 'Lv.20+', x: -48, z: -50, rotY: 0.8 },
    { id: 'DNG_D04', kind: 'DUNGEON', instanceId: 'D-04', name: 'D-04 Fulgurite Crag Keep', recLv: 'Lv.24+', x: 58, z: -44, rotY: -0.9 }
   ]
  },

  REG_04_REED_FEN_LOWLANDS: {
   regionId: 'REG_04_REED_FEN_LOWLANDS',
   cityId: 'CITY_04_REEDHAVEN',
   name: 'Reed-Fen Lowlands',
   cityName: 'Reedhaven Foundry',
   levelBand: [22, 36],
   seed: 404,
   waterLevel: -0.68,
   hasMarshPools: true,
   skyZenith: [0.08, 0.18, 0.22],
   skyMid: [0.20, 0.38, 0.36],
   skyHorizon: [0.52, 0.64, 0.56],
   fogHex: 0x6f877b,
   fogDensity: 0.0062,
   sunHex: 0xd9f99d,
   sunInt: 1.68,
   hemiSky: 0xa7f3d0,
   hemiGround: 0x2d3a30,
   pal: {
    cityStone: [118, 132, 122],
    roadCobble: [96, 108, 98],
    roadDirt: [78, 68, 54],
    lowGrass: [54, 82, 56],
    highGrass: [72, 96, 62],
    cliffRock: [58, 68, 64],
    peakCap: [92, 108, 96],
    shoreSand: [84, 78, 62]
   },
   treeStyle: 'MARSH_WILLOW',
   treeFoliageHex: 0x2d5a3c,
   treeTrunkHex: 0x362a21,
   rockHex: 0x3f4d46,
   archWallHex: 0x9eb0a2,
   archRoofHex: 0x115e59,
   archTrimHex: 0x34d399,
   gates: {
    NORTH: { dir: 'NORTH', x: 0, z: -117, rotY: 0, toRegion: 'REG_01_ASHENHOLD_BASIN', arriveGate: 'SOUTH', label: 'Ashenhold Basin', recLv: 'Lv.1-14' },
    EAST: { dir: 'EAST', x: 117, z: 0, rotY: -Math.PI * 0.5, toRegion: 'REG_02_QADIRAN_GLASS_WASTES', arriveGate: 'WEST', label: 'Qadiran Glass Wastes', recLv: 'Lv.12-26' },
    WEST: { dir: 'WEST', x: -117, z: 0, rotY: Math.PI * 0.5, toRegion: 'REG_06_TIDAL_HARBOR_REACH', arriveGate: 'SOUTH', label: 'Tidal Harbor Reach', recLv: 'Lv.36-50' }
   },
   worldEntrances: [
    { id: 'CAVE_C04', kind: 'CAVE', instanceId: 'C-04', name: 'C-04 Bog-Lantern Hollow', recLv: 'Lv.25+', x: -52, z: 44, rotY: 2.2 },
    { id: 'DNG_D06', kind: 'DUNGEON', instanceId: 'D-06', name: 'D-06 Songsmith Iron Ziggurat', recLv: 'Lv.28+', x: 52, z: 48, rotY: -2.3 }
   ]
  },

  REG_05_FJORD_SUN_PASS: {
   regionId: 'REG_05_FJORD_SUN_PASS',
   cityId: 'CITY_05_FROSTBRIDGE',
   name: 'Fjord & Sun-Pass',
   cityName: 'Frostbridge',
   levelBand: [32, 46],
   seed: 505,
   waterLevel: -1.45,
   hasSouthRiver: true,
   skyZenith: [0.09, 0.22, 0.48],
   skyMid: [0.34, 0.58, 0.84],
   skyHorizon: [0.82, 0.90, 0.98],
   fogHex: 0xcbe0f5,
   fogDensity: 0.0048,
   sunHex: 0xf0f9ff,
   sunInt: 2.05,
   hemiSky: 0xe0f2fe,
   hemiGround: 0x64748b,
   pal: {
    cityStone: [176, 186, 198],
    roadCobble: [132, 144, 158],
    roadDirt: [146, 156, 168],
    lowGrass: [212, 224, 236],
    highGrass: [236, 244, 252],
    cliffRock: [74, 86, 102],
    peakCap: [248, 252, 255],
    shoreSand: [168, 182, 196]
   },
   treeStyle: 'HIGHLAND_PINE',
   treeFoliageHex: 0x1e4631,
   treeTrunkHex: 0x3e2a1e,
   rockHex: 0x526071,
   archWallHex: 0xdce6f2,
   archRoofHex: 0x1e3a8a,
   archTrimHex: 0x7dd3fc,
   gates: {
    SOUTH: { dir: 'SOUTH', x: 0, z: 117, rotY: Math.PI, toRegion: 'REG_01_ASHENHOLD_BASIN', arriveGate: 'NORTH', label: 'Ashenhold Basin', recLv: 'Lv.1-14' },
    EAST: { dir: 'EAST', x: 117, z: 0, rotY: -Math.PI * 0.5, toRegion: 'REG_03_STEPPE_SALT_HIGHLANDS', arriveGate: 'NORTH', label: 'Steppe & Salt Highlands', recLv: 'Lv.18-30' }
   },
   worldEntrances: [
    { id: 'CAVE_C05', kind: 'CAVE', instanceId: 'C-05', name: 'C-05 Hrim-Claw Ice Grotto', recLv: 'Lv.35+', x: 52, z: -46, rotY: -0.75 },
    { id: 'DNG_D10', kind: 'DUNGEON', instanceId: 'D-10', name: 'D-10 Rime-Titan Bastion', recLv: 'Lv.40+', x: -50, z: -56, rotY: 0.65 }
   ]
  },

  REG_06_TIDAL_HARBOR_REACH: {
   regionId: 'REG_06_TIDAL_HARBOR_REACH',
   cityId: 'CITY_06_THALASSA',
   name: 'Tidal Harbor Reach',
   cityName: 'Thalassa Harbor',
   levelBand: [36, 50],
   seed: 606,
   waterLevel: -0.85,
   hasWestBay: true,
   skyZenith: [0.10, 0.38, 0.72],
   skyMid: [0.32, 0.68, 0.86],
   skyHorizon: [0.88, 0.92, 0.82],
   fogHex: 0xbce3e0,
   fogDensity: 0.0044,
   sunHex: 0xfff7d6,
   sunInt: 2.25,
   hemiSky: 0xccfbf1,
   hemiGround: 0x64746b,
   pal: {
    cityStone: [218, 222, 216],
    roadCobble: [164, 172, 168],
    roadDirt: [148, 136, 112],
    lowGrass: [68, 112, 74],
    highGrass: [92, 132, 88],
    cliffRock: [78, 92, 98],
    peakCap: [204, 214, 216],
    shoreSand: [212, 198, 158]
   },
   treeStyle: 'OASIS_PALM',
   treeFoliageHex: 0x2f7a58,
   treeTrunkHex: 0x5c422c,
   rockHex: 0x546a73,
   archWallHex: 0xf1f5f4,
   archRoofHex: 0x0f766e,
   archTrimHex: 0xfacc15,
   gates: {
    EAST: { dir: 'EAST', x: 117, z: 0, rotY: -Math.PI * 0.5, toRegion: 'REG_01_ASHENHOLD_BASIN', arriveGate: 'WEST', label: 'Ashenhold Basin', recLv: 'Lv.1-14' },
    SOUTH: { dir: 'SOUTH', x: 0, z: 117, rotY: Math.PI, toRegion: 'REG_04_REED_FEN_LOWLANDS', arriveGate: 'WEST', label: 'Reed-Fen Lowlands', recLv: 'Lv.22-36' }
   },
   worldEntrances: [
    { id: 'CAVE_C06', kind: 'CAVE', instanceId: 'C-06', name: 'C-06 Corsair Tide-Cave', recLv: 'Lv.38+', x: -46, z: 52, rotY: 2.4 },
    { id: 'DNG_D12', kind: 'DUNGEON', instanceId: 'D-12', name: 'D-12 Abyssal Sea-Bell Vault', recLv: 'Lv.44+', x: -54, z: -48, rotY: 0.78 }
   ]
  }
 };

 var owState = {
  world: null,
  saveStore: null,
  worldMgr: null,
  scene: null,
  camera: null,
  activeRegionId: 'REG_01_ASHENHOLD_BASIN',
  builtRegionId: null,
  collidersByRegion: {},
  splatTexCache: {},
  microDetailMaps: null,
  gateCooldownUntilMs: 0,
  smoothedCamLiftY: 0,
  inShiftedStep: false,
  shiftOffX: 0,
  shiftOffZ: 0,
  nearPortalAction: null
 };

 /* ==========================================================================
  * 2. DETERMINISTIC CONTINUOUS NOISE, ROAD DISTANCE & HEIGHTMAP SOLVER
  * ========================================================================== */
 function hash2D(ix, iz, seed) {
  var n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed || 1, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295.0;
 }

 function valueNoise2D(x, z, seed) {
  var ix = Math.floor(x);
  var iz = Math.floor(z);
  var fx = x - ix;
  var fz = z - iz;
  var ux = fx * fx * (3.0 - 2.0 * fx);
  var uz = fz * fz * (3.0 - 2.0 * fz);
  var a = hash2D(ix, iz, seed);
  var b = hash2D(ix + 1, iz, seed);
  var c = hash2D(ix, iz + 1, seed);
  var d = hash2D(ix + 1, iz + 1, seed);
  return (a + (b - a) * ux) + ((c - a) * uz) + ((a - b - c + d) * ux * uz);
 }

 function fbm2D(x, z, seed) {
  var v = 0.0;
  var amp = 0.52;
  var freq = 1.0;
  for (var i = 0; i < 4; i++) {
   v += amp * (valueNoise2D(x * freq, z * freq, seed + i * 37) * 2.0 - 1.0);
   freq *= 2.04;
   amp *= 0.48;
  }
  return v;
 }

 function smoothstep(edge0, edge1, x) {
  var t = Math.max(0.0, Math.min(1.0, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3.0 - 2.0 * t);
 }

 /* Returns distance in meters from nearest active cardinal Scenic Road */
 function getRoadDistance(spec, x, z) {
  var best = 999.0;
  var gates = spec.gates || {};
  /* Gentle organic S-curve bend along each cardinal highway (starts smoothly after South Bridge z=35m) */
  if (gates.SOUTH && z >= 16.0 && z <= 125.0) {
   var curveS = Math.sin((z - 35.0) * 0.045) * 4.5 * smoothstep(35.0, 56.0, z) * (1.0 - smoothstep(94.0, 114.0, z));
   best = Math.min(best, Math.abs(x - curveS));
  }
  if (gates.NORTH && z <= -16.0 && z >= -125.0) {
   var bypassN = (z > -38.0) ? (Math.sin(((z + 16.0) / -22.0) * Math.PI) * 9.5) : (Math.sin((z + 38.0) * 0.04) * 4.0 * (1.0 - smoothstep(-94.0, -114.0, -z)));
   var dN = (z > -38.0) ? Math.min(Math.abs(x - bypassN), Math.abs(x + bypassN)) : Math.abs(x - Math.sin((z + 38.0) * 0.04) * 3.5 * (1.0 - smoothstep(94.0, 114.0, -z)));
   best = Math.min(best, dN);
  }
  if (gates.EAST && x >= 16.0 && x <= 125.0) {
   var curveE = Math.sin((x - 22.0) * 0.045) * 4.2 * smoothstep(24.0, 46.0, x) * (1.0 - smoothstep(94.0, 114.0, x));
   best = Math.min(best, Math.abs(z - curveE));
  }
  if (gates.WEST && x <= -16.0 && x >= -125.0) {
   var curveW = Math.sin((-x - 22.0) * 0.045) * 4.2 * smoothstep(24.0, 46.0, -x) * (1.0 - smoothstep(94.0, 114.0, -x));
   best = Math.min(best, Math.abs(z - curveW));
  }
  var ents = spec.worldEntrances || [];
  for (var i = 0; i < ents.length; i++) {
   var e = ents[i];
   var dEnt = Math.hypot(x - e.x, z - e.z);
   if (dEnt < 12.0) best = Math.min(best, Math.max(0, dEnt - 4.5));
  }
  return best;
 }

 function getTerrainHeight(regionId, x, z) {
  var spec = REGION_SPECS[regionId] || REGION_SPECS.REG_01_ASHENHOLD_BASIN;
  var r = Math.hypot(x, z);

  /* 1. Level Capital City Sanctuary Terrace (r <= 23.5m -> y = 0.0m) */
  var cityMask = smoothstep(23.2, 34.5, r);
  if (cityMask <= 0.0001) return 0.0;

  /* 2. Regional Rolling Hills & Ridges */
  var n1 = fbm2D(x * 0.018, z * 0.018, spec.seed);
  var n2 = Math.abs(fbm2D(x * 0.036 + 11.3, z * 0.036 - 7.1, spec.seed + 99));
  var hillAmp = (spec.regionId === 'REG_05_FJORD_SUN_PASS' || spec.regionId === 'REG_03_STEPPE_SALT_HIGHLANDS') ? 4.4 : 2.9;
  var h = (n1 * hillAmp + (n2 - 0.35) * 2.2) * cityMask;

  /* 3. Water Features (South River Channel, Oasis Basin, Marsh Canals, West Harbor Bay) */
  var roadDist = getRoadDistance(spec, x, z);
  var roadFlatten = 1.0 - smoothstep(3.2, 8.8, roadDist);

  if (spec.hasSouthRiver) {
   var riverCenterZ = 26.8 + Math.sin(x * 0.035) * 3.8 * smoothstep(8.0, 26.0, Math.abs(x));
   var dRiver = Math.abs(z - riverCenterZ);
   if (dRiver < 9.5) {
    var bankT = 1.0 - smoothstep(2.6, 9.2, dRiver);
    h = h * (1.0 - bankT) + (-2.05) * bankT;
   }
  }
  if (spec.hasOasisRing) {
   var dOasis = Math.hypot(x - (-42.0), z - (-38.0));
   if (dOasis < 16.0) {
    var oT = 1.0 - smoothstep(8.0, 15.5, dOasis);
    h = h * (1.0 - oT) + (-2.25) * oT;
   }
  }
  if (spec.hasMarshPools) {
   var marshWave = Math.sin(x * 0.055) * Math.cos(z * 0.055);
   if (marshWave > 0.32 && roadFlatten < 0.35 && r > 32.0) {
    h -= (marshWave - 0.32) * 2.4;
   }
  }
  if (spec.hasWestBay && x < -62.0 && Math.abs(z) > 16.0) {
   var bayT = smoothstep(-62.0, -96.0, x) * smoothstep(16.0, 30.0, Math.abs(z));
   h = h * (1.0 - bayT) + (-1.85) * bayT;
  }

  /* 4. Grade Scenic Overland Roads Smoothly (Except under the South River Bridge span!) */
  var underSouthBridge = spec.hasSouthRiver && Math.abs(x) < 6.4 && Math.abs(z - 26.8) < 7.4;
  if (!underSouthBridge && roadFlatten > 0.001) {
   var gentleRoadGrade = (n1 * 0.85) * cityMask;
   h = h * (1.0 - roadFlatten * 0.86) + gentleRoadGrade * (roadFlatten * 0.86);
  }

  /* 5. Outer Perimeter Mountain/Cliff Rim (106m..130m), Carved Open at Active Border Gate Passes! */
  var maxBox = Math.max(Math.abs(x), Math.abs(z));
  if (maxBox > 104.0) {
   var rimT = smoothstep(104.0, 128.0, maxBox);
   var gateCut = 1.0 - smoothstep(5.5, 16.5, roadDist);
   var cliffWall = (rimT * rimT * 18.5 + Math.abs(n1) * 5.5 * rimT) * (1.0 - gateCut * 0.96);
   h += cliffWall;
  }

  return h;
 }

 /* STEP 8A FIX: Seamless walkable South Stone Bridge deck & flared approach aprons
  * spanning x in [-3.85, +3.85], z in [19.0, 34.6] so stepping near the bridge sides
  * NEVER drops elevation into the river channel or triggers water repulsion! */
 function getSouthBridgeDeckY(z) {
  var clampedSpan = Math.max(-1.0, Math.min(1.0, (z - 26.8) / 8.0));
  var spanT = Math.cos(clampedSpan * Math.PI * 0.5);
  return 0.04 + Math.max(0, spanT) * 0.72;
 }

 function getWalkableSurfaceHeight(regionId, x, z) {
  var spec = REGION_SPECS[regionId] || REGION_SPECS.REG_01_ASHENHOLD_BASIN;
  var th = getTerrainHeight(regionId, x, z);
  if (spec.hasSouthRiver && Math.abs(x) <= 3.92 && z >= 18.8 && z <= 34.8) {
   var bridgeDeckY = getSouthBridgeDeckY(z);
   if (bridgeDeckY > th) return bridgeDeckY;
  }
  return Math.max(spec.waterLevel - 0.18, th);
 }

 /* ==========================================================================
  * 3. REALISTIC PROCEDURAL PBR SPLAT ALBEDO & TILED MICRO-NORMAL GENERATOR
  * ========================================================================== */
 function ensureMicroDetailNormalRough(THREE) {
  if (owState.microDetailMaps) return owState.microDetailMaps;
  var sz = 512;
  var hCv = document.createElement('canvas');
  hCv.width = sz;
  hCv.height = sz;
  var hCtx = hCv.getContext('2d');
  var img = hCtx.createImageData(sz, sz);
  var d = img.data;

  for (var y = 0; y < sz; y++) {
   for (var x = 0; x < sz; x++) {
    var u = (x / sz) * Math.PI * 2;
    var v = (y / sz) * Math.PI * 2;
    var g1 = Math.sin(u * 7 + Math.cos(v * 6)) * 0.30 + Math.cos(v * 9 - Math.sin(u * 8)) * 0.30;
    var g2 = hash2D(x % 64, y % 64, 777) * 0.28 + hash2D((x >> 1) % 32, (y >> 1) % 32, 333) * 0.24;
    var val = Math.max(0, Math.min(255, Math.round((0.46 + g1 * 0.26 + (g2 - 0.26)) * 255)));
    var idx = (y * sz + x) * 4;
    d[idx] = val; d[idx + 1] = val; d[idx + 2] = val; d[idx + 3] = 255;
   }
  }
  hCtx.putImageData(img, 0, 0);

  var src = d;
  var nCv = document.createElement('canvas'); nCv.width = sz; nCv.height = sz;
  var rCv = document.createElement('canvas'); rCv.width = sz; rCv.height = sz;
  var nCtx = nCv.getContext('2d'), rCtx = rCv.getContext('2d');
  var nIm = nCtx.createImageData(sz, sz), rIm = rCtx.createImageData(sz, sz);
  var nd = nIm.data, rd = rIm.data;
  var samp = function (px, py) {
   var wx = (px + sz) % sz, wy = (py + sz) % sz;
   return src[(wy * sz + wx) * 4] / 255.0;
  };

  for (var j = 0; j < sz; j++) {
   for (var i = 0; i < sz; i++) {
    var tl = samp(i - 1, j - 1), t = samp(i, j - 1), tr = samp(i + 1, j - 1);
    var l = samp(i - 1, j), c = samp(i, j), r = samp(i + 1, j);
    var bl = samp(i - 1, j + 1), b = samp(i, j + 1), br = samp(i + 1, j + 1);
    var dx = (tr + 2 * r + br) - (tl + 2 * l + bl);
    var dy = (bl + 2 * b + br) - (tl + 2 * t + tr);
    var nx = -dx * 2.1, ny = -dy * 2.1, nz = 1.0;
    var inv = 1.0 / Math.hypot(nx, ny, nz);
    var k = (j * sz + i) * 4;
    nd[k] = Math.round((nx * inv * 0.5 + 0.5) * 255);
    nd[k + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
    nd[k + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
    nd[k + 3] = 255;
    var rv = Math.max(95, Math.min(248, Math.round((0.78 + (0.5 - c) * 0.34) * 255)));
    rd[k] = rv; rd[k + 1] = rv; rd[k + 2] = rv; rd[k + 3] = 255;
   }
  }
  nCtx.putImageData(nIm, 0, 0);
  rCtx.putImageData(rIm, 0, 0);

  var nTex = new THREE.CanvasTexture(nCv);
  var rTex = new THREE.CanvasTexture(rCv);
  [nTex, rTex].forEach(function (tx) {
   tx.wrapS = THREE.RepeatWrapping;
   tx.wrapT = THREE.RepeatWrapping;
   tx.repeat.set(30, 30);
   tx.anisotropy = 4;
   tx.userData = { lfgShared: true };
  });
  owState.microDetailMaps = { normalMap: nTex, roughnessMap: rTex };
  return owState.microDetailMaps;
 }

 function buildRegionalSplatTexture(THREE, regionId) {
  if (owState.splatTexCache[regionId]) return owState.splatTexCache[regionId];
  var spec = REGION_SPECS[regionId] || REGION_SPECS.REG_01_ASHENHOLD_BASIN;
  var P = spec.pal;
  var SZ = 512;
  var cv = document.createElement('canvas');
  cv.width = SZ;
  cv.height = SZ;
  var ctx = cv.getContext('2d');
  var im = ctx.createImageData(SZ, SZ);
  var data = im.data;

  var eps = 1.1;
  for (var py = 0; py < SZ; py++) {
   var wz = ((py / (SZ - 1)) - 0.5) * (WORLD_HALF * 2.0);
   for (var px = 0; px < SZ; px++) {
    var wx = ((px / (SZ - 1)) - 0.5) * (WORLD_HALF * 2.0);
    var h = getTerrainHeight(regionId, wx, wz);
    var hx = getTerrainHeight(regionId, wx + eps, wz);
    var hz = getTerrainHeight(regionId, wx, wz + eps);
    var slope = Math.hypot(hx - h, hz - h) / eps;

    var rad = Math.hypot(wx, wz);
    var roadD = getRoadDistance(spec, wx, wz);
    var grain = (hash2D(px, py, spec.seed + 17) - 0.5) * 20.0;
    var macro = fbm2D(wx * 0.06, wz * 0.06, spec.seed + 51) * 16.0;

    var altMix = smoothstep(0.6, 5.2, h);
    var cr = P.lowGrass[0] + (P.highGrass[0] - P.lowGrass[0]) * altMix;
    var cg = P.lowGrass[1] + (P.highGrass[1] - P.lowGrass[1]) * altMix;
    var cb = P.lowGrass[2] + (P.highGrass[2] - P.lowGrass[2]) * altMix;

    var rockMix = smoothstep(0.36, 0.85, slope);
    if (rockMix > 0.001) {
     var strata = Math.sin(h * 3.8 + wx * 0.08) * 10.0;
     cr = cr * (1 - rockMix) + (P.cliffRock[0] + strata) * rockMix;
     cg = cg * (1 - rockMix) + (P.cliffRock[1] + strata) * rockMix;
     cb = cb * (1 - rockMix) + (P.cliffRock[2] + strata) * rockMix;
    }

    if (h > 8.2) {
     var capMix = smoothstep(8.2, 14.5, h);
     cr = cr * (1 - capMix) + P.peakCap[0] * capMix;
     cg = cg * (1 - capMix) + P.peakCap[1] * capMix;
     cb = cb * (1 - capMix) + P.peakCap[2] * capMix;
    }

    if (h < spec.waterLevel + 0.85) {
     var shoreMix = 1.0 - smoothstep(spec.waterLevel - 0.3, spec.waterLevel + 0.85, h);
     var wetDark = h < spec.waterLevel ? 0.72 : 0.94;
     cr = cr * (1 - shoreMix) + P.shoreSand[0] * wetDark * shoreMix;
     cg = cg * (1 - shoreMix) + P.shoreSand[1] * wetDark * shoreMix;
     cb = cb * (1 - shoreMix) + P.shoreSand[2] * wetDark * shoreMix;
    }

    if (roadD < 4.6 && rad > 21.5) {
     var dirtMix = 1.0 - smoothstep(2.4, 4.5, roadD);
     var cobbleCore = (1.0 - smoothstep(0.0, 2.2, roadD)) * 0.65;
     var rut = (Math.abs(roadD - 1.15) < 0.38) ? -10.0 : 0.0;
     cr = cr * (1 - dirtMix) + (P.roadDirt[0] + rut) * dirtMix;
     cg = cg * (1 - dirtMix) + (P.roadDirt[1] + rut) * dirtMix;
     cb = cb * (1 - dirtMix) + (P.roadDirt[2] + rut) * dirtMix;
     cr = cr * (1 - cobbleCore) + P.roadCobble[0] * cobbleCore;
     cg = cg * (1 - cobbleCore) + P.roadCobble[1] * cobbleCore;
     cb = cb * (1 - cobbleCore) + P.roadCobble[2] * cobbleCore;
    }

    if (rad < 23.6) {
     var cityMix = 1.0 - smoothstep(20.8, 23.4, rad);
     var blockGrid = ((Math.floor(wx * 1.4) + Math.floor(wz * 1.4)) % 2 === 0) ? 5.0 : -4.0;
     cr = cr * (1 - cityMix) + (P.cityStone[0] + blockGrid) * cityMix;
     cg = cg * (1 - cityMix) + (P.cityStone[1] + blockGrid) * cityMix;
     cb = cb * (1 - cityMix) + (P.cityStone[2] + blockGrid) * cityMix;
    }

    var idx = (py * SZ + px) * 4;
    data[idx] = Math.max(0, Math.min(255, Math.round(cr + grain + macro)));
    data[idx + 1] = Math.max(0, Math.min(255, Math.round(cg + grain + macro)));
    data[idx + 2] = Math.max(0, Math.min(255, Math.round(cb + grain + macro)));
    data[idx + 3] = 255;
   }
  }
  ctx.putImageData(im, 0, 0);

  var tex = new THREE.CanvasTexture(cv);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = 4;
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.userData = { lfgShared: true };
  owState.splatTexCache[regionId] = tex;
  return tex;
 }

 /* ==========================================================================
  * 4. BUILD 260m x 260m OPEN-WORLD REGION (TERRAIN, CITY, ROADS, GATES, CAVES)
  * ========================================================================== */
 function buildWorldSignPlaqueTex(THREE, titleTxt, subTxt, accentHexStr) {
  var cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 80;
  var g = cv.getContext('2d');
  g.fillStyle = 'rgba(11, 10, 22, 0.90)';
  g.fillRect(2, 2, 252, 76);
  g.strokeStyle = accentHexStr || '#facc15';
  g.lineWidth = 3;
  g.strokeRect(4, 4, 248, 72);
  g.fillStyle = '#fef08a';
  g.font = 'bold 20px Georgia, serif';
  g.textAlign = 'center';
  g.fillText(String(titleTxt || '').slice(0, 24), 128, 34);
  g.fillStyle = '#bae6fd';
  g.font = 'bold 15px sans-serif';
  g.fillText(String(subTxt || '').slice(0, 30), 128, 59);
  var tx = new THREE.CanvasTexture(cv);
  if (THREE.SRGBColorSpace) tx.colorSpace = THREE.SRGBColorSpace;
  return tx;
 }

 function buildOpenWorldRegion3D(worldMgr, worldGroup, scene, regionId) {
  var THREE = worldMgr.THREE || root.THREE;
  var spec = REGION_SPECS[regionId] || REGION_SPECS.REG_01_ASHENHOLD_BASIN;
  owState.builtRegionId = spec.regionId;

  /* 1. Regional Sky Dome & Realistic Atmospheric Horizon Fog */
  scene.background = new THREE.Color(spec.fogHex);
  scene.fog = new THREE.FogExp2(spec.fogHex, spec.fogDensity);
  for (var li = 0; li < scene.children.length; li++) {
   var lch = scene.children[li];
   if (lch.isHemisphereLight) {
    lch.color.setHex(spec.hemiSky);
    lch.groundColor.setHex(spec.hemiGround);
    lch.intensity = 1.32;
   } else if (lch.isDirectionalLight) {
    lch.color.setHex(spec.sunHex);
    lch.intensity = spec.sunInt;
    lch.position.set(36, 44, -34);
   }
  }

  var regSkyFrag = [
   'uniform vec3 uSunDir;',
   'varying vec3 vWorldPos;',
   'void main() {',
   ' vec3 d = normalize(vWorldPos);',
   ' float h = clamp(d.y, -0.15, 1.0);',
   ' vec3 zenith = vec3(' + spec.skyZenith.join(',') + ');',
   ' vec3 midSky = vec3(' + spec.skyMid.join(',') + ');',
   ' vec3 horizon = vec3(' + spec.skyHorizon.join(',') + ');',
   ' vec3 col = mix(horizon, midSky, smoothstep(0.0, 0.28, max(0.0, h)));',
   ' col = mix(col, zenith, smoothstep(0.24, 0.88, max(0.0, h)));',
   ' float sunAmt = max(0.0, dot(d, normalize(uSunDir)));',
   ' col += vec3(1.0, 0.82, 0.50) * pow(sunAmt, 12.0) * 0.38;',
   ' gl_FragColor = vec4(col, 1.0);',
   '}'
  ].join('\n');
  var skyVert = 'varying vec3 vWorldPos; void main(){ vec4 wp=modelMatrix*vec4(position,1.0); vWorldPos=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }';
  var skyDome = new THREE.Mesh(
   new THREE.SphereGeometry(240, 24, 16),
   new THREE.ShaderMaterial({ vertexShader: skyVert, fragmentShader: regSkyFrag, side: THREE.BackSide, depthWrite: false, fog: false, uniforms: worldMgr.skyUniforms })
  );
  worldGroup.add(skyDome);

  /* 2. Continuous 260m x 260m Height-Mapped PBR Splat Terrain Mesh (1 Draw Call!) */
  var detailMaps = ensureMicroDetailNormalRough(THREE);
  var splatTex = buildRegionalSplatTexture(THREE, spec.regionId);
  var tGeo = new THREE.PlaneGeometry(WORLD_HALF * 2.0, WORLD_HALF * 2.0, TERRAIN_SEGS, TERRAIN_SEGS);
  tGeo.rotateX(-Math.PI / 2);
  var posAttr = tGeo.attributes.position;
  for (var vi = 0; vi < posAttr.count; vi++) {
   var vx = posAttr.getX(vi);
   var vz = posAttr.getZ(vi);
   posAttr.setY(vi, getTerrainHeight(spec.regionId, vx, vz));
  }
  tGeo.computeVertexNormals();

  var terrainMat = new THREE.MeshStandardMaterial({
   map: splatTex,
   normalMap: detailMaps.normalMap,
   roughnessMap: detailMaps.roughnessMap,
   normalScale: new THREE.Vector2(0.75, 0.75),
   roughness: 0.86,
   metalness: 0.04,
   envMapIntensity: 0.95
  });
  var terrainMesh = new THREE.Mesh(tGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  terrainMesh.name = 'LFG_V090_OpenWorldTerrain';
  worldGroup.add(terrainMesh);

  /* 3. Regional Water Plane */
  var waterFrag = [
   'uniform float uTime;',
   'varying vec3 vWorldPos;',
   'void main() {',
   ' vec2 p = vWorldPos.xz * 0.24;',
   ' float w1 = sin(p.x * 2.2 + uTime * 1.4 + cos(p.y * 1.8 - uTime * 1.1));',
   ' float w2 = cos(p.y * 2.9 - uTime * 1.6 + sin(p.x * 2.5 + uTime * 0.8));',
   ' float rip = (w1 + w2) * 0.5;',
   ' vec3 shallow = vec3(0.12, 0.54, 0.62);',
   ' vec3 deep = vec3(0.06, 0.26, 0.44);',
   ' vec3 col = mix(shallow, deep, 0.45 + rip * 0.15);',
   ' col += vec3(0.95, 0.88, 0.68) * pow(max(0.0, rip), 6.0) * 0.42;',
   ' gl_FragColor = vec4(col, 0.86);',
   '}'
  ].join('\n');
  var waterVert = 'varying vec3 vWorldPos; void main(){ vec4 wp=modelMatrix*vec4(position,1.0); vWorldPos=wp.xyz; gl_Position=projectionMatrix*viewMatrix*wp; }';
  var waterPlane = new THREE.Mesh(
   new THREE.PlaneGeometry(WORLD_HALF * 2.0, WORLD_HALF * 2.0, 1, 1),
   new THREE.ShaderMaterial({ vertexShader: waterVert, fragmentShader: waterFrag, transparent: true, depthWrite: false, uniforms: worldMgr.waterUniforms })
  );
  waterPlane.rotation.x = -Math.PI / 2;
  waterPlane.position.y = spec.waterLevel;
  worldGroup.add(waterPlane);

  /* 4. Capital City Architectural Hub (With 4 WIDE OPEN Cardinal City Gates!) */
  var wallMat = new THREE.MeshStandardMaterial({
   map: worldMgr.wTex.ashlar.map,
   normalMap: worldMgr.wTex.ashlar.normalMap,
   roughnessMap: worldMgr.wTex.ashlar.roughnessMap,
   color: spec.archWallHex,
   roughness: 0.64,
   metalness: 0.08
  });
  var roofMat = new THREE.MeshStandardMaterial({
   map: worldMgr.wTex.slate.map,
   normalMap: worldMgr.wTex.slate.normalMap,
   color: spec.archRoofHex,
   roughness: 0.46,
   metalness: 0.22
  });
  var trimMat = new THREE.MeshStandardMaterial({ color: spec.archTrimHex, metalness: 0.88, roughness: 0.22 });
  var darkIronMat = new THREE.MeshStandardMaterial({ color: 0x262c38, metalness: 0.85, roughness: 0.34 });

  var colliders = [];

  /* STEP 12A FIX: Always register all 32 Perimeter Cloister Colonnade Bay colliders unconditionally
   * (even before async lfg_arch_kit.glb finishes loading!) so town stone arches are ALWAYS solid! */
  var bayCount = 32;
  var bayTransforms = [];
  for (var bi = 0; bi < bayCount; bi++) {
   var ang = (bi / bayCount) * Math.PI * 2;
   var fx = Math.cos(ang) * 21.15;
   var fz = Math.sin(ang) * 21.15;
   if (fz < -14.2 && Math.abs(fx) < 13.5) continue;
   if (fz > 16.5 && Math.abs(fx) < 5.6) continue;
   if (Math.abs(fz) < 5.6 && Math.abs(fx) > 16.5) continue;
   bayTransforms.push({ x: fx, y: 0, z: fz, rotY: Math.atan2(-fx, -fz), scale: 1.0 });
   colliders.push({ kind: 'CIRCLE', x: fx, z: fz, r: 1.38 });
  }

  if (worldMgr.archKitLoaded && worldMgr.archKit) {
   worldMgr._placeKitInstanced(worldGroup, 'Arch_Cloister_Colonnade_Bay', bayTransforms, true);
   worldMgr._placeKitSingle(worldGroup, 'Arch_Grand_Cathedral_Facade', 0, 0, -12.6, 0, 1.0, true);
   worldMgr._placeKitSingle(worldGroup, 'Arch_Tudor_Guildhouse', -13.8, 0, -3.8, 0.34, 1.0, true);
   worldMgr._placeKitSingle(worldGroup, 'Arch_Domed_Sanctuary_Pavilion', 13.8, 0, -3.8, -0.34, 1.0, true);
   worldMgr._placeKitSingle(worldGroup, 'Arch_Campfire_Hearth', -4.5, 0, -2.5, 0, 1.0, true);
   worldMgr._placeKitSingle(worldGroup, 'Arch_Armory_Forge_Pavilion', 4.5, 0, -2.5, 0, 1.0, true);
   /* STEP 10A FIX: Removed oversized Arch_Stone_River_Bridge .glb hump (~1.75m) that clipped character waists;
    * replaced below by 1:1 surface-matched 16-segment Curved Ashlar Stone Bridge whose top deck equals getSouthBridgeDeckY(z)! */
  } else {
   var cath = new THREE.Mesh(new THREE.BoxGeometry(11.5, 8.5, 4.2), wallMat);
   cath.position.set(0, 4.25, -13.2);
   var cathRoof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 4.8, 6), roofMat);
   cathRoof.position.set(0, 10.8, -13.2);
   worldGroup.add(cath, cathRoof);
  }

  /* STEP 12A FIX: Full Solid Courtyard Building, Tree, Lamp, Harvest-Node & Solstice Colliders! */
  colliders.push(
   { kind: 'BOX', x: 0, z: -13.2, hx: 6.4, hz: 2.55 },
   { kind: 'BOX', x: -13.8, z: -3.8, hx: 3.35, hz: 3.35 },
   { kind: 'BOX', x: 13.8, z: -3.8, hx: 3.35, hz: 3.35 },
   { kind: 'CIRCLE', x: -4.5, z: -2.5, r: 1.50 },
   { kind: 'BOX', x: 4.5, z: -2.5, hx: 2.25, hz: 2.05 },
   { kind: 'CIRCLE', x: -3.3, z: -10.75, r: 0.72 },
   { kind: 'CIRCLE', x: -8.9, z: -1.8, r: 0.92 },
   { kind: 'CIRCLE', x: 9.3, z: -1.2, r: 0.92 },
   { kind: 'CIRCLE', x: -8.6, z: 9.8, r: 0.92 },
   { kind: 'CIRCLE', x: 8.9, z: 9.5, r: 0.92 },
   { kind: 'CIRCLE', x: -15.2, z: 3.2, r: 0.95 },
   { kind: 'CIRCLE', x: 15.2, z: 3.5, r: 0.95 },
   { kind: 'CIRCLE', x: -2.95, z: 3.4, r: 0.42 },
   { kind: 'CIRCLE', x: 2.95, z: 3.4, r: 0.42 },
   { kind: 'CIRCLE', x: -2.95, z: -6.8, r: 0.42 },
   { kind: 'CIRCLE', x: 2.95, z: -6.8, r: 0.42 },
   { kind: 'CIRCLE', x: -11.6, z: 6.4, r: 0.88 },
   { kind: 'CIRCLE', x: 11.6, z: 6.4, r: 0.88 },
   { kind: 'CIRCLE', x: -11.8, z: -8.2, r: 0.82 },
   { kind: 'CIRCLE', x: 11.8, z: -8.2, r: 0.82 },
   { kind: 'CIRCLE', x: -6.2, z: 2.2, r: 0.88 },
   { kind: 'CIRCLE', x: 6.2, z: 2.2, r: 0.88 }
  );
  /* Also add solid door-arch backing colliders for the 3 Physical City Estate Doors in this region */
  if (root.LFGEstates18 && Array.isArray(root.LFGEstates18.ESTATES_18_CATALOG)) {
   var regDoors = root.LFGEstates18.ESTATES_18_CATALOG.filter(function (e) { return e && e.regionId === spec.regionId && e.doorPos; });
   for (var di = 0; di < regDoors.length; di++) {
    var dp = regDoors[di].doorPos;
    colliders.push({ kind: 'CIRCLE', x: dp.x, z: dp.z, r: 1.05 });
   }
  }

  /* STEP 10A FIX: 1:1 Surface-Matched 16-Segment Curved Ashlar Stone Bridge (Top Face === getSouthBridgeDeckY(z)) */
  if (spec.hasSouthRiver) {
   var bridgeGrp = new THREE.Group();
   bridgeGrp.name = 'LFG_Step10A_UnifiedSouthBridge';
   var segCount = 16;
   var zStart = 18.8, zEnd = 34.8;
   var segLen = (zEnd - zStart) / segCount;
   var deckThick = 0.34;
   for (var bsi = 0; bsi < segCount; bsi++) {
    var z0 = zStart + bsi * segLen;
    var z1 = z0 + segLen;
    var zMid = (z0 + z1) * 0.5;
    var y0 = getSouthBridgeDeckY(z0);
    var y1 = getSouthBridgeDeckY(z1);
    var yTop = getSouthBridgeDeckY(zMid);
    var slopePitch = Math.atan2(y1 - y0, segLen);
    var slabLen = Math.hypot(segLen, y1 - y0) + 0.06;
    var segDeck = new THREE.Mesh(new THREE.BoxGeometry(7.36, deckThick, slabLen), wallMat);
    segDeck.position.set(0, yTop - deckThick * 0.5 - 0.01, zMid);
    segDeck.rotation.x = -slopePitch;
    segDeck.receiveShadow = true;
    segDeck.castShadow = true;
    bridgeGrp.add(segDeck);

    /* Stepped low stone curb-parapets along the outer +/-3.54m edges (never crossing the central 6.4m walkway) */
    if (bsi >= 1 && bsi <= segCount - 2) {
     var curbH = 0.78;
     var curbL = new THREE.Mesh(new THREE.BoxGeometry(0.42, curbH, slabLen), wallMat);
     curbL.position.set(-3.54, yTop + curbH * 0.5 - 0.04, zMid);
     curbL.rotation.x = -slopePitch;
     var curbR = curbL.clone();
     curbR.position.x = 3.54;
     bridgeGrp.add(curbL, curbR);
    }
   }
   /* Under-deck riverside stone support piers (strictly below yTop - 0.36 so nothing ever protrudes through the deck!) */
   var pierZs = [22.4, 26.8, 31.2];
   for (var pzi = 0; pzi < pierZs.length; pzi++) {
    var pz = pierZs[pzi];
    var pyTop = getSouthBridgeDeckY(pz) - deckThick;
    var pierH = Math.max(0.8, pyTop + 1.15);
    var pier = new THREE.Mesh(new THREE.BoxGeometry(6.8, pierH, 1.05), wallMat);
    pier.position.set(0, pyTop - pierH * 0.5, pz);
    bridgeGrp.add(pier);
   }
   /* Four corner bridge abutment pillars outside the +/-3.54m rails */
   var postCoords = [[-3.56, 19.6], [3.56, 19.6], [-3.56, 34.0], [3.56, 34.0]];
   for (var pci = 0; pci < postCoords.length; pci++) {
    var pxC = postCoords[pci][0], pzC = postCoords[pci][1];
    var pyBase = getSouthBridgeDeckY(pzC);
    var postM = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.28, 0.66), wallMat);
    postM.position.set(pxC, pyBase + 0.58, pzC);
    bridgeGrp.add(postM);
   }
   worldGroup.add(bridgeGrp);
   colliders.push(
    { kind: 'BOX', x: -3.55, z: 26.8, hx: 0.32, hz: 6.85 },
    { kind: 'BOX', x: 3.55, z: 26.8, hx: 0.32, hz: 6.85 }
   );
  }

  /* North Dungeon Rift Portal inside Capital Cathedral */
  var portalMat = new THREE.ShaderMaterial({
   vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
   fragmentShader: [
    'uniform float uTime; varying vec2 vUv;',
    'void main(){ vec2 p=(vUv-0.5)*2.0; p.y*=1.15; float r=length(p); if(r>1.0) discard;',
    'float sw=sin(atan(p.y,p.x)*5.0-uTime*3.4+r*9.0)*0.5+0.5;',
    'vec3 col=mix(vec3(0.16,0.04,0.36),vec3(0.55,0.22,0.94),sw);',
    'col=mix(col,vec3(0.90,0.82,1.0),smoothstep(0.55,0.0,r)*0.7);',
    'gl_FragColor=vec4(col,smoothstep(1.0,0.72,r)*0.92); }'
   ].join('\n'),
   transparent: true, side: THREE.DoubleSide, depthWrite: false, uniforms: worldMgr.portalUniforms
  });
  var riftMesh = new THREE.Mesh(new THREE.PlaneGeometry(3.5, 4.9), portalMat);
  riftMesh.position.set(0, 2.85, -11.95);
  worldGroup.add(riftMesh);

  /* 5. Four Cardinal City Gatehouse Towers (Widened to +/-4.85m so South Bridge approach never pinches!) */
  var gateTowerGeo = new THREE.CylinderGeometry(1.15, 1.35, 6.2, 10);
  var gateRoofGeo = new THREE.ConeGeometry(1.55, 2.4, 10);
  var cityGateSpots = [
   { x: -4.85, z: 20.6 }, { x: 4.85, z: 20.6 },
   { x: 21.2, z: -4.6 }, { x: 21.2, z: 4.6 },
   { x: -21.2, z: -4.6 }, { x: -21.2, z: 4.6 }
  ];
  for (var gi = 0; gi < cityGateSpots.length; gi++) {
   var gs = cityGateSpots[gi];
   var gtw = new THREE.Mesh(gateTowerGeo, wallMat);
   gtw.position.set(gs.x, 3.1, gs.z);
   gtw.castShadow = true;
   var grf = new THREE.Mesh(gateRoofGeo, roofMat);
   grf.position.set(gs.x, 7.3, gs.z);
   worldGroup.add(gtw, grf);
   colliders.push({ kind: 'CIRCLE', x: gs.x, z: gs.z, r: 1.28 });
  }

  /* Outskirts Starter Watchpost & Ruined Roadside Waystation at (-7.2, +52m) */
  var outpostY = getTerrainHeight(spec.regionId, -7.2, 52.0);
  var outpostTower = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.9, 5.4, 10), wallMat);
  outpostTower.position.set(-7.2, outpostY + 2.6, 52.0);
  var outpostRoof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 2.2, 10), roofMat);
  outpostRoof.position.set(-7.2, outpostY + 6.3, 52.0);
  var campfireRing = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.18, 6, 12), wallMat);
  campfireRing.rotation.x = Math.PI / 2;
  campfireRing.position.set(-3.8, getTerrainHeight(spec.regionId, -3.8, 53.5) + 0.12, 53.5);
  var campfireFlame = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.85, 7), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
  campfireFlame.position.set(-3.8, campfireRing.position.y + 0.42, 53.5);
  worldGroup.add(outpostTower, outpostRoof, campfireRing, campfireFlame);
  colliders.push({ kind: 'CIRCLE', x: -7.2, z: 52.0, r: 1.95 });

  /* 6. Walk-Through Regional Border Gate Archways (OQ-V90-01) */
  var gateKeys = Object.keys(spec.gates || {});
  for (var gk = 0; gk < gateKeys.length; gk++) {
   var gDef = spec.gates[gateKeys[gk]];
   var gy = getTerrainHeight(spec.regionId, gDef.x, gDef.z);
   var archGrp = new THREE.Group();
   archGrp.position.set(gDef.x, gy, gDef.z);
   archGrp.rotation.y = gDef.rotY;

   var pilL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 8.4, 2.2), wallMat);
   pilL.position.set(-4.6, 4.2, 0);
   var pilR = pilL.clone();
   pilR.position.x = 4.6;
   var lintel = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.8, 2.6), wallMat);
   lintel.position.set(0, 8.8, 0);
   var crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.75), trimMat);
   crest.position.set(0, 10.4, 0);

   var shimmer = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 7.6),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.24, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
   );
   shimmer.position.set(0, 3.9, 0);

   var signTex = buildWorldSignPlaqueTex(THREE, 'TO: ' + gDef.label.toUpperCase(), gDef.recLv + ' -- WALK THROUGH GATE', '#facc15');
   var signMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 2.0),
    new THREE.MeshBasicMaterial({ map: signTex, transparent: true, side: THREE.DoubleSide })
   );
   signMesh.position.set(0, 8.8, 1.36);
   var signBack = signMesh.clone();
   signBack.position.z = -1.36;
   signBack.rotation.y = Math.PI;

   archGrp.add(pilL, pilR, lintel, crest, shimmer, signMesh, signBack);
   worldGroup.add(archGrp);

   var cosR = Math.cos(gDef.rotY), sinR = Math.sin(gDef.rotY);
   colliders.push(
    { kind: 'CIRCLE', x: gDef.x - cosR * 4.6, z: gDef.z + sinR * 4.6, r: 1.45 },
    { kind: 'CIRCLE', x: gDef.x + cosR * 4.6, z: gDef.z - sinR * 4.6, r: 1.45 }
   );
  }

  /* 7. Physical Cave Mouths & Dungeon Ruin Portals Out in the Countryside */
  var rockEntranceMat = new THREE.MeshStandardMaterial({
   normalMap: detailMaps.normalMap,
   color: spec.rockHex,
   roughness: 0.85,
   metalness: 0.08
  });
  var ents = spec.worldEntrances || [];
  for (var ei = 0; ei < ents.length; ei++) {
   var ent = ents[ei];
   var ey = getTerrainHeight(spec.regionId, ent.x, ent.z);
   var eGrp = new THREE.Group();
   eGrp.position.set(ent.x, ey, ent.z);
   eGrp.rotation.y = ent.rotY || 0;

   if (ent.kind === 'CAVE') {
    var moundL = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 1), rockEntranceMat);
    moundL.position.set(-2.3, 1.8, -0.5);
    var moundR = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 1), rockEntranceMat);
    moundR.position.set(2.3, 1.8, -0.5);
    var capRock = new THREE.Mesh(new THREE.DodecahedronGeometry(2.9, 1), rockEntranceMat);
    capRock.scale.set(1.5, 0.75, 1.1);
    capRock.position.set(0, 3.8, -0.6);
    var darkMouth = new THREE.Mesh(new THREE.CircleGeometry(1.9, 16), new THREE.MeshBasicMaterial({ color: 0x06040d, side: THREE.DoubleSide }));
    darkMouth.position.set(0, 1.7, 0.45);
    eGrp.add(moundL, moundR, capRock, darkMouth);
   } else {
    var ruinL = new THREE.Mesh(new THREE.BoxGeometry(1.5, 5.8, 1.5), wallMat);
    ruinL.position.set(-2.5, 2.9, 0);
    var ruinR = ruinL.clone();
    ruinR.position.x = 2.5;
    var ruinTop = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.2, 1.8), wallMat);
    ruinTop.position.set(0, 6.1, 0);
    var dPortal = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 5.2), portalMat);
    dPortal.position.set(0, 2.7, 0);
    eGrp.add(ruinL, ruinR, ruinTop, dPortal);
   }

   var eSign = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 1.5),
    new THREE.MeshBasicMaterial({
     map: buildWorldSignPlaqueTex(THREE, ent.name, ent.recLv + ' -- PRESS [F] TO ENTER', ent.kind === 'CAVE' ? '#c084fc' : '#f87171'),
     transparent: true, side: THREE.DoubleSide
    })
   );
   eSign.position.set(0, 5.1, 1.1);
   eGrp.add(eSign);
   worldGroup.add(eGrp);
  }

  /* 8. GPU-Instanced Biome Trees, Weathered Boulders & Roadside Lantern Posts (< 8 Draw Calls!) */
  var treeTrunkGeo = new THREE.CylinderGeometry(0.22, 0.36, 3.2, 8);
  treeTrunkGeo.translate(0, 1.6, 0);
  var treeCrownGeo = (spec.treeStyle === 'HIGHLAND_PINE')
   ? new THREE.ConeGeometry(1.85, 4.6, 9)
   : new THREE.DodecahedronGeometry(1.95, 1);
  treeCrownGeo.translate(0, spec.treeStyle === 'HIGHLAND_PINE' ? 4.4 : 3.9, 0);

  var trunkMat = new THREE.MeshStandardMaterial({ color: spec.treeTrunkHex, roughness: 0.84 });
  var crownMat = new THREE.MeshStandardMaterial({ color: spec.treeFoliageHex, roughness: 0.72 });

  var treeSpots = [];
  var rockSpots = [];
  for (var si = 0; si < 135; si++) {
   var angS = hash2D(si, 1, spec.seed) * Math.PI * 2;
   var radS = 28.0 + hash2D(si, 2, spec.seed) * 86.0;
   var tx = Math.cos(angS) * radS;
   var tz = Math.sin(angS) * radS;
   var rd = getRoadDistance(spec, tx, tz);
   if (rd < 7.2) continue;
   var thY = getTerrainHeight(spec.regionId, tx, tz);
   if (thY < spec.waterLevel + 0.45) continue;

   if (si % 2 === 0 && treeSpots.length < 56) {
    var scT = 0.82 + hash2D(si, 3, spec.seed) * 0.65;
    treeSpots.push({ x: tx, y: thY - 0.1, z: tz, rotY: hash2D(si, 4, spec.seed) * 6.28, sc: scT });
    colliders.push({ kind: 'CIRCLE', x: tx, z: tz, r: 0.55 * scT });
   } else if (rockSpots.length < 54) {
    var scR = 0.75 + hash2D(si, 5, spec.seed) * 1.45;
    rockSpots.push({ x: tx, y: thY - 0.15, z: tz, rotY: hash2D(si, 6, spec.seed) * 6.28, sc: scR });
    if (scR > 1.15) colliders.push({ kind: 'CIRCLE', x: tx, z: tz, r: 0.95 * scR });
   }
  }

  var dummy = new THREE.Object3D();
  if (treeSpots.length > 0) {
   var instTrunks = new THREE.InstancedMesh(treeTrunkGeo, trunkMat, treeSpots.length);
   var instCrowns = new THREE.InstancedMesh(treeCrownGeo, crownMat, treeSpots.length);
   instTrunks.castShadow = true;
   instCrowns.castShadow = true;
   for (var ti = 0; ti < treeSpots.length; ti++) {
    var ts = treeSpots[ti];
    dummy.position.set(ts.x, ts.y, ts.z);
    dummy.rotation.set(0, ts.rotY, 0);
    dummy.scale.set(ts.sc, ts.sc, ts.sc);
    dummy.updateMatrix();
    instTrunks.setMatrixAt(ti, dummy.matrix);
    instCrowns.setMatrixAt(ti, dummy.matrix);
   }
   worldGroup.add(instTrunks, instCrowns);
  }

  if (rockSpots.length > 0) {
   var boulderGeo = new THREE.DodecahedronGeometry(1.15, 1);
   var instRocks = new THREE.InstancedMesh(boulderGeo, rockEntranceMat, rockSpots.length);
   instRocks.castShadow = true;
   instRocks.receiveShadow = true;
   for (var ri = 0; ri < rockSpots.length; ri++) {
    var rs = rockSpots[ri];
    dummy.position.set(rs.x, rs.y + 0.35 * rs.sc, rs.z);
    dummy.rotation.set(rs.rotY * 0.3, rs.rotY, 0);
    dummy.scale.set(rs.sc * 1.25, rs.sc * 0.72, rs.sc);
    dummy.updateMatrix();
    instRocks.setMatrixAt(ri, dummy.matrix);
   }
   worldGroup.add(instRocks);
  }

  var lampSpots = [];
  var roadDirs = [
   { key: 'SOUTH', dx: 0, dz: 1 },
   { key: 'NORTH', dx: 0, dz: -1 },
   { key: 'EAST', dx: 1, dz: 0 },
   { key: 'WEST', dx: -1, dz: 0 }
  ];
  for (var rdi = 0; rdi < roadDirs.length; rdi++) {
   var rdDef = roadDirs[rdi];
   if (!spec.gates[rdDef.key]) continue;
   for (var dist = 36; dist <= 104; dist += 22) {
    var lx = rdDef.dx * dist + (rdDef.dz !== 0 ? 4.4 : 0);
    var lz = rdDef.dz * dist + (rdDef.dx !== 0 ? 4.4 : 0);
    if (spec.hasSouthRiver && Math.abs(lz - 26.8) < 8.5) continue;
    var ly = getTerrainHeight(spec.regionId, lx, lz);
    lampSpots.push({ x: lx, y: ly, z: lz });
   }
  }
  if (lampSpots.length > 0) {
   var postGeo = new THREE.CylinderGeometry(0.08, 0.12, 3.0, 7);
   postGeo.translate(0, 1.5, 0);
   var orbGeo = new THREE.OctahedronGeometry(0.22);
   orbGeo.translate(0, 3.12, 0);
   var instPosts = new THREE.InstancedMesh(postGeo, darkIronMat, lampSpots.length);
   var instOrbs = new THREE.InstancedMesh(orbGeo, new THREE.MeshBasicMaterial({ color: 0xfef08a }), lampSpots.length);
   for (var lpi = 0; lpi < lampSpots.length; lpi++) {
    var lp = lampSpots[lpi];
    dummy.position.set(lp.x, lp.y, lp.z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    instPosts.setMatrixAt(lpi, dummy.matrix);
    instOrbs.setMatrixAt(lpi, dummy.matrix);
   }
   worldGroup.add(instPosts, instOrbs);
  }

  if (typeof worldMgr.buildSeasonalAndHarvestLayer === 'function') {
   worldMgr.buildSeasonalAndHarvestLayer(worldGroup);
  }

  owState.collidersByRegion[spec.regionId] = colliders;
 }

 /* ==========================================================================
  * 5. OPEN-WORLD COLLISION SOLVER, BORDER GATE STREAMING & FLOATING-ORIGIN STEP
  * ========================================================================== */
 function resolveOpenWorldColliders(regionId, px, pz, radius) {
  var x = Math.max(-PLAYABLE_LIMIT, Math.min(PLAYABLE_LIMIT, px));
  var z = Math.max(-PLAYABLE_LIMIT, Math.min(PLAYABLE_LIMIT, pz));
  var rad = radius || 0.45;
  var spec = REGION_SPECS[regionId] || REGION_SPECS.REG_01_ASHENHOLD_BASIN;

  /* 1. Resolve Architectural / Parapet / Tree / Boulder Colliders First (2 relaxation passes)
   *    so bridge stone parapets at x = +/-3.55m smoothly slide the hero along the deck
   *    BEFORE any riverbank check runs! */
  var cols = owState.collidersByRegion[regionId] || [];
  for (var pass = 0; pass < 2; pass++) {
   for (var i = 0; i < cols.length; i++) {
    var c = cols[i];
    if (c.kind === 'CIRCLE') {
     var dx = x - c.x;
     var dz = z - c.z;
     var minD = (c.r || 1.0) + rad;
     var d2 = dx * dx + dz * dz;
     if (d2 < minD * minD) {
      var d = Math.max(0.001, Math.sqrt(d2));
      x = c.x + (dx / d) * minD;
      z = c.z + (dz / d) * minD;
     }
    } else if (c.kind === 'BOX') {
     var ex = (c.hx || 1.0) + rad;
     var ez = (c.hz || 1.0) + rad;
     var rx = x - c.x;
     var rz = z - c.z;
     if (Math.abs(rx) < ex && Math.abs(rz) < ez) {
      var penX = ex - Math.abs(rx);
      var penZ = ez - Math.abs(rz);
      if (penX < penZ) x = c.x + (rx >= 0 ? ex : -ex);
      else z = c.z + (rz >= 0 ? ez : -ez);
     }
    }
   }
  }

  /* 2. STEP 8A FIX: Continuous Riverbank & Deep-Water Shoreline Slide (ZERO 4.4m Z-Teleport!)
   *    Inside the bridge deck & flared approach aprons (|x| <= 3.85m, z in [19.0, 34.6]),
   *    the stone bridge carries the player cleanly over the river with zero water interference.
   *    Outside |x| > 3.85m, entering the river channel pushes smoothly outward along the bank normal. */
  var onSouthBridgeSpan = false;
  if (spec.hasSouthRiver && z >= 18.8 && z <= 35.2 && Math.abs(x) < 5.20) {
   onSouthBridgeSpan = true;
   var distFromMidZ = Math.abs(z - 26.8);
   var flareT = smoothstep(4.6, 8.4, distFromMidZ);
   var maxDeckX = 3.45 + flareT * 1.75;
   if (Math.abs(x) > maxDeckX) {
    x = (x >= 0 ? maxDeckX : -maxDeckX);
   }
  }
  if (spec.hasSouthRiver && !onSouthBridgeSpan && Math.abs(x) >= 5.20) {
   var rivZ = 26.8 + Math.sin(x * 0.035) * 3.8 * smoothstep(8.0, 26.0, Math.abs(x));
   var dRiv = z - rivZ;
   var halfChannel = 3.85;
   if (Math.abs(dRiv) < halfChannel) {
    var targetBankZ = rivZ + (dRiv >= 0 ? halfChannel : -halfChannel);
    var stepPush = targetBankZ - z;
    if (Math.abs(stepPush) > 0.60) {
     z += (stepPush > 0 ? 0.60 : -0.60);
    } else {
     z = targetBankZ;
    }
   }
  }


  var surfH = getWalkableSurfaceHeight(regionId, x, z);
  if (!onSouthBridgeSpan && surfH < spec.waterLevel - 0.14) {
   var gx = getTerrainHeight(regionId, x + 1.0, z) - getTerrainHeight(regionId, x - 1.0, z);
   var gz = getTerrainHeight(regionId, x, z + 1.0) - getTerrainHeight(regionId, x, z - 1.0);
   var gl = Math.hypot(gx, gz);
   if (gl > 0.001) {
    x += (gx / gl) * 0.28;
    z += (gz / gl) * 0.28;
   }
  }

  return { x: x, z: z };
 }

 /* Supports both (world, gateKey, gateDef) and legacy (world, gateDef) signatures */
 function transitionThroughBorderGate(world, gateKeyOrDef, maybeGateDef) {
  var gateDef = (maybeGateDef && typeof maybeGateDef === 'object') ? maybeGateDef : gateKeyOrDef;
  if (!world || !gateDef || !REGION_SPECS[gateDef.toRegion]) return;
  var now = Date.now();
  if (now < owState.gateCooldownUntilMs) return;
  owState.gateCooldownUntilMs = now + 2600;

  var destSpec = REGION_SPECS[gateDef.toRegion];
  var arrGate = (destSpec.gates && destSpec.gates[gateDef.arriveGate]) || null;
  var spawnX = 0, spawnZ = 18.0, spawnYaw = Math.PI;
  if (arrGate) {
   var inLen = Math.max(1.0, Math.hypot(arrGate.x, arrGate.z));
   var inUx = -arrGate.x / inLen;
   var inUz = -arrGate.z / inLen;
   spawnX = arrGate.x + inUx * 8.5;
   spawnZ = arrGate.z + inUz * 8.5;
   spawnYaw = Math.atan2(inUx, inUz);
  }

  owState.activeRegionId = destSpec.regionId;
  world.currentRegionId = destSpec.regionId;
  world.inCombat = false;
  if (Array.isArray(world.enemies)) world.enemies.length = 0;
  if (Array.isArray(world.telegraphs)) world.telegraphs.length = 0;
  if (Array.isArray(world.groundZones)) world.groundZones.length = 0;

  if (world.saveStore && world.saveStore.profile) {
   var prof = world.saveStore.profile;
   prof.activeCityId = destSpec.cityId;
   if (prof.estates && prof.estates.discoveredRegions) {
    prof.estates.discoveredRegions[destSpec.regionId] = true;
   }
   world.saveStore.save();
  }

  var party = Array.isArray(world.party) ? world.party : [];
  for (var i = 0; i < party.length; i++) {
   var p = party[i];
   if (!p) continue;
   var offLat = p.isLocal ? 0 : ((i % 2 === 1 ? -1 : 1) * 2.1);
   var offBack = p.isLocal ? 0 : 2.2;
   p.x = spawnX + Math.cos(spawnYaw) * offLat - Math.sin(spawnYaw) * offBack;
   p.z = spawnZ - Math.sin(spawnYaw) * offLat - Math.cos(spawnYaw) * offBack;
   p.prevX = p.x;
   p.prevZ = p.z;
   p.vx = 0;
   p.vz = 0;
   p.yaw = spawnYaw;
   p.prevYaw = spawnYaw;
  }

  if (owState.worldMgr && owState.worldMgr.lastWorldGroup && owState.worldMgr.lastScene) {
   owState.worldMgr.buildZone(owState.worldMgr.lastWorldGroup, owState.worldMgr.lastScene, 'CAMP');
  }

  var compassInner = document.getElementById('compass-track-inner');
  if (compassInner) {
   compassInner.textContent = destSpec.name + ' -- Road to ' + destSpec.cityName + ' (Lv.' + destSpec.levelBand[0] + '-' + destSpec.levelBand[1] + ')';
  }
  var toast = document.getElementById('combat-toast');
  if (toast) {
   toast.textContent = 'Entered ' + destSpec.name + ' (' + destSpec.cityName + ' Territory -- Lv.' + destSpec.levelBand[0] + '-' + destSpec.levelBand[1] + ')';
   toast.style.display = 'block';
  }
 }

 function checkBorderGatesAndWorldEntrances(world) {
  if (!world || world.zone !== 'CAMP' || world.pausedByStartMenu) return;
  var lh = world.getLocalHero ? world.getLocalHero() : null;
  if (!lh) return;

  var regId = world.currentRegionId || owState.activeRegionId || 'REG_01_ASHENHOLD_BASIN';
  var spec = REGION_SPECS[regId] || REGION_SPECS.REG_01_ASHENHOLD_BASIN;

  /* 1. Automatic Walk-Through Border Gate Streaming (Passes 3-arg signature for VF6.1 level gate!) */
  if (!world.inCombat && Date.now() >= owState.gateCooldownUntilMs) {
   var gKeys = Object.keys(spec.gates || {});
   for (var i = 0; i < gKeys.length; i++) {
    var gk = gKeys[i];
    var g = spec.gates[gk];
    if (Math.hypot((lh.x || 0) - g.x, (lh.z || 0) - g.z) <= 5.2) {
     if (root.LFGOpenWorld && typeof root.LFGOpenWorld.transitionThroughBorderGate === 'function') {
      root.LFGOpenWorld.transitionThroughBorderGate(world, gk, g);
     } else {
      transitionThroughBorderGate(world, gk, g);
     }
     return;
    }
   }
  }

  /* 2. Proximity Context Action Pill for Physical Cave & Dungeon World Entrances */
  var foundEnt = null;
  if (!world.inCombat) {
   var ents = spec.worldEntrances || [];
   for (var j = 0; j < ents.length; j++) {
    var e = ents[j];
    if (Math.hypot((lh.x || 0) - e.x, (lh.z || 0) - e.z) <= 5.0) {
     foundEnt = e;
     break;
    }
   }
  }
  owState.nearPortalAction = foundEnt;
  var ctxBtn = document.getElementById('context-action-pill');
  if (ctxBtn) {
   if (foundEnt) {
    ctxBtn.dataset.v090WorldEntrance = foundEnt.instanceId;
    var lbl = 'Enter ' + foundEnt.name + ' (' + foundEnt.recLv + ') [F]';
    if (ctxBtn.textContent !== lbl || ctxBtn.style.display === 'none') {
     ctxBtn.textContent = lbl;
     ctxBtn.style.display = 'inline-flex';
    }
   } else if (ctxBtn.dataset.v090WorldEntrance) {
    ctxBtn.dataset.v090WorldEntrance = '';
    if (ctxBtn.textContent.indexOf('Enter C-') === 0 || ctxBtn.textContent.indexOf('Enter D-') === 0) {
     ctxBtn.style.display = 'none';
    }
   }
  }
 }

 /* ==========================================================================
  * 6. INSTALL ENGINE, WORLD MANAGER & 3D ELEVATION RENDER PATCHES
  * ========================================================================== */
 function installOpenWorldStep1Patches() {
  var Eng = root.LFGEngine;
  var WorldMod = root.LFGWorld;

  var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
  if (GWM && GWM.prototype && !GWM.prototype.__v090OpenWorldPatched) {
   GWM.prototype.__v090OpenWorldPatched = true;

   var origBuildZone = GWM.prototype.buildZone;
   GWM.prototype.buildZone = function (worldGroup, scene, zoneMode) {
    owState.worldMgr = this;
    owState.scene = scene;

    if (zoneMode === 'CAMP') {
     this.lastWorldGroup = worldGroup;
     this.lastScene = scene;
     this.lastZoneMode = zoneMode;
     this.clearGroup(worldGroup);
     if (this.pixelVfx) {
      this.pixelVfx.clearAll();
      this.pixelVfx.attachToScene(scene);
     }
     this.flickerLights = [];
     this.mistSprites = [];
     this.rainPoints = null;

     var regId = (owState.world && owState.world.currentRegionId) || owState.activeRegionId || 'REG_01_ASHENHOLD_BASIN';
     owState.activeRegionId = regId;
     buildOpenWorldRegion3D(this, worldGroup, scene, regId);
     return;
    }
    return origBuildZone.apply(this, arguments);
   };

   var elevFrameCounter = 1;
   var applyCampSurfaceElevationPass = function (scene, camera, frameId, adjustCamera) {
    var w = owState.world;
    var pg = typeof document !== 'undefined' ? document.getElementById('pregame-start-screen') : null;
    var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
    if (pgOpen || !w || w.zone !== 'CAMP' || !scene) return 0;

    var regId = w.currentRegionId || owState.activeRegionId || 'REG_01_ASHENHOLD_BASIN';
    var localHeroY = 0;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (lh && Number.isFinite(lh.x) && Number.isFinite(lh.z)) {
     localHeroY = getWalkableSurfaceHeight(regId, lh.x, lh.z);
    }

    var groundRigIfUnit = function (m) {
     if (!m || !m.visible || !m.position || !m.userData) return;
     var ud = m.userData;
     var isUnit = !!(ud.classId || ud.unitType === 'ENEMY' || ud.unitType === 'NPC' || ud.isEnemy || ud.monsterRig || ud.monsterId || ud.__v100GlbMonster || ud.__v100Phase2GlbRig);
     if (!isUnit) return;
     if (ud.__v100LastElevFrameId === frameId) return;
     ud.__v100LastElevFrameId = frameId;
     var surfY = getWalkableSurfaceHeight(regId, m.position.x, m.position.z);
     var rawBob = (m.position.y >= -0.04 && m.position.y <= 0.30) ? m.position.y : 0;
     m.position.y = rawBob + surfY;
     ud.__v090AppliedTerrainY = surfY;
     if (ud.isLocalHero) localHeroY = surfY;
    };

    for (var ci = 0; ci < scene.children.length; ci++) {
     var top = scene.children[ci];
     if (!top) continue;
     if (top.name === 'LFG_V086_RoleGroundRings' && top.children) {
      for (var ri = 0; ri < top.children.length; ri++) {
       var rg = top.children[ri];
       if (rg && rg.visible) {
        rg.position.y = getWalkableSurfaceHeight(regId, rg.position.x, rg.position.z) + 0.045;
       }
      }
      continue;
     }
     groundRigIfUnit(top);
     if (top.children && top.children.length > 0 && !(top.userData && top.userData.classId)) {
      for (var ki = 0; ki < top.children.length; ki++) {
       groundRigIfUnit(top.children[ki]);
      }
     }
    }

    if (adjustCamera && camera && camera.position) {
     owState.smoothedCamLiftY += (localHeroY - owState.smoothedCamLiftY) * 0.24;
     var targetCamY = camera.position.y + owState.smoothedCamLiftY;
     var groundUnderCam = getWalkableSurfaceHeight(regId, camera.position.x, camera.position.z) + 1.15;
     camera.position.y = Math.max(targetCamY, groundUnderCam);
    }
    return localHeroY;
   };

   var origRenderFrame = GWM.prototype.renderFrame;
   GWM.prototype.renderFrame = function (scene, camera) {
    owState.worldMgr = this;
    owState.scene = scene;
    owState.camera = camera;

    var w = owState.world;
    var pg = typeof document !== 'undefined' ? document.getElementById('pregame-start-screen') : null;
    var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');

    if (w && w.zone === 'CAMP' && w.currentRegionId && w.currentRegionId !== owState.builtRegionId && this.lastWorldGroup && this.lastScene) {
     owState.activeRegionId = w.currentRegionId;
     this.buildZone(this.lastWorldGroup, this.lastScene, 'CAMP');
    }

    var curFrameId = ++elevFrameCounter;
    var camAdjustedThisFrame = false;

    /* STEP 10A FIX: Strip previous frame's terrain offset before origRenderFrame so static NPCs never accumulate Y,
     * AND hook renderer.render so that AFTER lfg_world_render.js resets dynamic hero/enemy mesh.position.y = 0,
     * every character is elevated onto the South Stone Bridge & hills BEFORE WebGL draws the pixels! */
    if (!pgOpen && w && w.zone === 'CAMP' && scene) {
     for (var sci = 0; sci < scene.children.length; sci++) {
      var sTop = scene.children[sci];
      if (!sTop) continue;
      var sList = (sTop.userData && sTop.userData.__v090AppliedTerrainY) ? [sTop] : (sTop.children || []);
      for (var ski = 0; ski < sList.length; ski++) {
       var sm = sList[ski];
       if (sm && sm.userData && sm.userData.__v090AppliedTerrainY) {
        sm.position.y = Math.max(0, sm.position.y - Number(sm.userData.__v090AppliedTerrainY || 0));
        sm.userData.__v090AppliedTerrainY = 0;
       }
      }
     }
    }

    if (this.renderer && typeof this.renderer.render === 'function' && !this.renderer.__v100PreDrawElevHooked) {
     var rawGlRender = this.renderer.render;
     var hookedGlRender = function (scArg, camArg) {
      if (scArg && scArg === owState.scene && camArg && camArg === owState.camera) {
       applyCampSurfaceElevationPass(scArg, camArg, owState.__curElevFrameId || 0, !owState.__curCamAdjusted);
       owState.__curCamAdjusted = true;
      }
      return rawGlRender.apply(this, arguments);
     };
     hookedGlRender.__v100PreDrawElevHooked = true;
     this.renderer.render = hookedGlRender;
    }

    owState.__curElevFrameId = curFrameId;
    owState.__curCamAdjusted = false;
    if (pgOpen || !w || w.zone !== 'CAMP') {
     owState.smoothedCamLiftY = 0;
    }

    var rfOut = origRenderFrame.apply(this, arguments);
    /* Ensure post-render scene graph & camera also hold the elevated Y for 2D overhead plate/FCT projection */
    if (!pgOpen && w && w.zone === 'CAMP' && scene && camera) {
     applyCampSurfaceElevationPass(scene, camera, curFrameId, !owState.__curCamAdjusted);
     owState.__curCamAdjusted = true;
    }
    return rfOut;
   };
  }

  /* ---- B. Patch CombatWorld.prototype.step with Full-Map Floating-Origin Overland Unlock ---- */
  if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v090StepPatched) {
   var CWP = Eng.CombatWorld.prototype;
   CWP.__v090StepPatched = true;

   var shiftPoint = function (pt, ox, oz) {
    if (pt && typeof pt === 'object') {
     if (typeof pt.x === 'number') pt.x += ox;
     if (typeof pt.z === 'number') pt.z += oz;
    }
   };

   var origStep = CWP.step;
   if (typeof origStep === 'function') {
    CWP.step = function (dt) {
     owState.world = this;
     if (this.saveStore) owState.saveStore = this.saveStore;
     if (this.currentRegionId) owState.activeRegionId = this.currentRegionId;

     if (this.callbacks && !this.callbacks.__v090CbWrapped) {
      this.callbacks.__v090CbWrapped = true;
      var cbs = this.callbacks;
      if (typeof cbs.onSkillVfx === 'function') {
       var origVfx = cbs.onSkillVfx;
       cbs.onSkillVfx = function (ev) {
        if (owState.inShiftedStep && ev) {
         shiftPoint(ev.origin, owState.shiftOffX, owState.shiftOffZ);
         shiftPoint(ev.target, owState.shiftOffX, owState.shiftOffZ);
         if (Array.isArray(ev.chainPoints)) {
          for (var ci = 0; ci < ev.chainPoints.length; ci++) {
           shiftPoint(ev.chainPoints[ci], owState.shiftOffX, owState.shiftOffZ);
          }
         }
        }
        return origVfx.apply(this, arguments);
       };
      }
      if (typeof cbs.onFct === 'function') {
       var origFct = cbs.onFct;
       cbs.onFct = function (a, b, c) {
        if (owState.inShiftedStep && a && typeof a === 'object' && typeof a.x === 'number') {
         a.x += owState.shiftOffX;
         if (typeof a.z === 'number') a.z += owState.shiftOffZ;
        }
        return origFct.apply(this, arguments);
       };
      }
     }

     if (this.zone === 'CAMP' && !this.pausedByStartMenu) {
      var local = this.getLocalHero ? this.getLocalHero() : null;
      if (local && Number.isFinite(local.x) && Number.isFinite(local.z)) {
       var regId = this.currentRegionId || owState.activeRegionId || 'REG_01_ASHENHOLD_BASIN';
       var ox = local.x;
       var oz = local.z;
       /* STEP 8A FIX: Always clear legacy 20.5m enclosed courtyard colliders in CAMP & engage floating origin at r > 2.0m
        * so walking across the North Bridge Mouth (z=20.2m) or Cardinal Gates NEVER hits a ghost courtyard ring! */
       var useShift = (Math.hypot(ox, oz) >= 0.0);

       var savedColliders = this.colliders;
       var stashedFarEnemies = [];
       this.colliders = [];

       if (useShift) {
        owState.inShiftedStep = true;
        owState.shiftOffX = ox;
        owState.shiftOffZ = oz;

        /* STEP 9B FIX: Disable legacy dungeon 2.5s auto-unstick watchdog in open-world CAMP (manual Tome Unstick stays active!) */
        this._stuckTimer = 0;
        this.stuckTimer = 0;
        this.autoUnstickTimer = 0;
        if (this.callbacks && this.callbacks.onFeed && !this.callbacks.onFeed.__v100CampUnstickFiltered) {
         var origOnFeed = this.callbacks.onFeed;
         var wSelfRef = this;
         var filteredFeed = function (msg) {
          if (wSelfRef && wSelfRef.zone === 'CAMP' && typeof msg === 'string' && msg.toLowerCase().indexOf('auto-unstick') >= 0) {
           return;
          }
          return origOnFeed.apply(this, arguments);
         };
         filteredFeed.__v100CampUnstickFiltered = true;
         this.callbacks.onFeed = filteredFeed;
        }
        if (Array.isArray(this.party)) {
         for (var pi = 0; pi < this.party.length; pi++) {
          var p = this.party[pi];
          if (!p) continue;
          p.stuckTimer = 0;
          p._stuckTimer = 0;
          p.x -= ox; p.z -= oz;
          if (typeof p.prevX === 'number') p.prevX -= ox;
          if (typeof p.prevZ === 'number') p.prevZ -= oz;
         }
        }
        if (Array.isArray(this.enemies)) {
         var nearEnemies = [];
         for (var ei = 0; ei < this.enemies.length; ei++) {
          var en = this.enemies[ei];
          if (!en) continue;
          if (Math.hypot((en.x || 0) - ox, (en.z || 0) - oz) <= 34.0) {
           en.x -= ox; en.z -= oz;
           if (typeof en.prevX === 'number') en.prevX -= ox;
           if (typeof en.prevZ === 'number') en.prevZ -= oz;
           nearEnemies.push(en);
          } else {
           stashedFarEnemies.push(en);
          }
         }
         this.enemies = nearEnemies;
        }
        if (Array.isArray(this.telegraphs)) {
         for (var ti = 0; ti < this.telegraphs.length; ti++) {
          var tg = this.telegraphs[ti];
          tg.x -= ox; tg.z -= oz;
          if (typeof tg.originX === 'number') tg.originX -= ox;
          if (typeof tg.originZ === 'number') tg.originZ -= oz;
         }
        }
        if (Array.isArray(this.groundZones)) {
         for (var gi = 0; gi < this.groundZones.length; gi++) {
          this.groundZones[gi].x -= ox;
          this.groundZones[gi].z -= oz;
         }
        }
       }

       /* STEP 10A FIX: Snapshot localHero pre-step position & input vector so if lfg_engine.js's internal
        * dungeon stuck-watchdog fires a silent ~2.0m-3.5m unstick teleport (fooled by floating-origin resetting
        * local.x/z to 0,0 every tick!), we immediately reject the bogus jump and step smoothly along moveX/moveZ! */
       var preLocalX = local.x || 0;
       var preLocalZ = local.z || 0;
       var preMoveX = Number(local.moveX) || 0;
       var preMoveZ = Number(local.moveZ) || 0;
       var actModePre = (local.actionState && String(local.actionState.mode || local.actionState.kind || '')) || '';
       var isDashPre = (actModePre.indexOf('DODGE') >= 0 || actModePre.indexOf('ROLL') >= 0 || actModePre.indexOf('DASH') >= 0 || actModePre.indexOf('LEAP') >= 0);

       var stepOut;
       try {
        stepOut = origStep.apply(this, arguments);
        if (!root.__LFG_MANUAL_UNSTICK_ACTIVE__) {
         var postMode = (local.actionState && String(local.actionState.mode || local.actionState.kind || '')) || '';
         var isDashPost = isDashPre || (postMode.indexOf('DODGE') >= 0 || postMode.indexOf('ROLL') >= 0 || postMode.indexOf('DASH') >= 0 || postMode.indexOf('LEAP') >= 0);
         var safeDt = Math.min(0.10, Math.max(0.016, Number(dt) || 0.05));
         var maxLegitDelta = (isDashPost ? 19.0 : (local.activeMountId ? 11.5 : 7.6)) * safeDt + 0.16;
         var actualDelta = Math.hypot((local.x || 0) - preLocalX, (local.z || 0) - preLocalZ);
         var moveMag = Math.hypot(preMoveX, preMoveZ);
         var dotDir = ((local.x || 0) - preLocalX) * preMoveX + ((local.z || 0) - preLocalZ) * preMoveZ;
         var backwardsSnap = (!isDashPost && moveMag > 0.25 && actualDelta > 0.55 && dotDir < -0.08);
         if (actualDelta > maxLegitDelta || backwardsSnap) {
          var cleanSpd = local.activeMountId ? 8.8 : (Number(local.moveSpeed || local.speed) || 5.2);
          local.prevX = preLocalX;
          local.prevZ = preLocalZ;
          local.x = preLocalX + (moveMag > 0.01 ? (preMoveX * cleanSpd * safeDt) : 0);
          local.z = preLocalZ + (moveMag > 0.01 ? (preMoveZ * cleanSpd * safeDt) : 0);
         }
        }
       } finally {
        this.colliders = savedColliders;
        if (useShift) {
         if (Array.isArray(this.party)) {
          for (var rpi = 0; rpi < this.party.length; rpi++) {
           var rp = this.party[rpi];
           if (!rp) continue;
           rp.x += ox; rp.z += oz;
           if (typeof rp.prevX === 'number') rp.prevX += ox;
           if (typeof rp.prevZ === 'number') rp.prevZ += oz;
          }
         }
         if (Array.isArray(this.enemies)) {
          for (var rei = 0; rei < this.enemies.length; rei++) {
           var ren = this.enemies[rei];
           if (!ren) continue;
           ren.x += ox; ren.z += oz;
           if (typeof ren.prevX === 'number') ren.prevX += ox;
           if (typeof ren.prevZ === 'number') ren.prevZ += oz;
          }
          for (var sfi = 0; sfi < stashedFarEnemies.length; sfi++) {
           this.enemies.push(stashedFarEnemies[sfi]);
          }
         }
         if (Array.isArray(this.telegraphs)) {
          for (var rti = 0; rti < this.telegraphs.length; rti++) {
           var rtg = this.telegraphs[rti];
           rtg.x += ox; rtg.z += oz;
           if (typeof rtg.originX === 'number') rtg.originX += ox;
           if (typeof rtg.originZ === 'number') rtg.originZ += oz;
          }
         }
         if (Array.isArray(this.groundZones)) {
          for (var rgi = 0; rgi < this.groundZones.length; rgi++) {
           this.groundZones[rgi].x += ox;
           this.groundZones[rgi].z += oz;
          }
         }
         owState.inShiftedStep = false;
        }

        /* Apply Open-World 260m x 260m Colliders to BOTH Party & Active Overland Enemies + Sync prevX/prevZ Deltas! */
        this._stuckTimer = 0;
        this.stuckTimer = 0;
        if (Array.isArray(this.party)) {
         for (var cpi = 0; cpi < this.party.length; cpi++) {
          var cp = this.party[cpi];
          if (!cp || cp.hp <= 0) continue;
          cp.stuckTimer = 0;
          cp._stuckTimer = 0;
          var preColX = cp.x, preColZ = cp.z;
          var resolved = resolveOpenWorldColliders(regId, cp.x, cp.z, 0.45);
          var corrX = resolved.x - preColX;
          var corrZ = resolved.z - preColZ;
          cp.x = resolved.x;
          cp.z = resolved.z;
          if (typeof cp.prevX === 'number' && Math.abs(corrX) > 0.0001) cp.prevX += corrX;
          if (typeof cp.prevZ === 'number' && Math.abs(corrZ) > 0.0001) cp.prevZ += corrZ;
         }
        }
        if (Array.isArray(this.enemies)) {
         for (var cei = 0; cei < this.enemies.length; cei++) {
          var cen = this.enemies[cei];
          if (!cen || cen.hp <= 0) continue;
          if (local && Math.hypot((cen.x || 0) - (local.x || 0), (cen.z || 0) - (local.z || 0)) > 36.0) continue;
          var preEx = cen.x, preEz = cen.z;
          var resEn = resolveOpenWorldColliders(regId, preEx, preEz, cen.isBoss ? 0.88 : 0.52);
          var dEx = resEn.x - preEx;
          var dEz = resEn.z - preEz;
          cen.x = resEn.x;
          cen.z = resEn.z;
          if (typeof cen.prevX === 'number' && Math.abs(dEx) > 0.0001) cen.prevX += dEx;
          if (typeof cen.prevZ === 'number' && Math.abs(dEz) > 0.0001) cen.prevZ += dEz;
         }
        }

        if (this.saveStore && this.saveStore.profile && this.saveStore.profile.liveWorldState && local) {
         this.saveStore.profile.liveWorldState.x = local.x;
         this.saveStore.profile.liveWorldState.z = local.z;
         this.saveStore.profile.liveWorldState.regionId = regId;
        }
       }

       checkBorderGatesAndWorldEntrances(this);
       return stepOut;
      }
     }

     return origStep.apply(this, arguments);
    };
   }
  }

  if (typeof document !== 'undefined') {
   var ctxBtn = document.getElementById('context-action-pill');
   if (ctxBtn && !ctxBtn.__v090EntranceBound) {
    ctxBtn.__v090EntranceBound = true;
    ctxBtn.addEventListener('click', function (e) {
     if (owState.nearPortalAction && owState.world && !owState.world.inCombat) {
      e.stopImmediatePropagation();
      var act = owState.nearPortalAction;
      owState.nearPortalAction = null;
      ctxBtn.dataset.v090WorldEntrance = '';
      ctxBtn.style.display = 'none';
      owState.world.currentInstanceId = act.instanceId;
      owState.world.enterDungeon(1);
      var toast = document.getElementById('combat-toast');
      if (toast) {
       toast.textContent = 'Entered ' + act.name + '!';
       toast.style.display = 'block';
      }
     }
    }, true);
   }
  }
   var manualUnstickBtn = document.getElementById('unstick-hero-btn');
   if (manualUnstickBtn && !manualUnstickBtn.__v100ManualUnstickWired) {
    manualUnstickBtn.__v100ManualUnstickWired = true;
    manualUnstickBtn.addEventListener('click', function () {
     root.__LFG_MANUAL_UNSTICK_ACTIVE__ = true;
     setTimeout(function () { root.__LFG_MANUAL_UNSTICK_ACTIVE__ = false; }, 250);
    }, true);
   }
 }

 root.LFGOpenWorld = {
  version: '1.0.6-STEP10A',
  getSouthBridgeDeckY: getSouthBridgeDeckY,
  WORLD_HALF: WORLD_HALF,
  PLAYABLE_LIMIT: PLAYABLE_LIMIT,
  CITY_SAFE_RADIUS: CITY_SAFE_RADIUS,
  REGION_SPECS: REGION_SPECS,
  state: owState,
  getTerrainHeight: getTerrainHeight,
  getWalkableSurfaceHeight: getWalkableSurfaceHeight,
  getRoadDistance: getRoadDistance,
  resolveOpenWorldColliders: resolveOpenWorldColliders,
  transitionThroughBorderGate: transitionThroughBorderGate
 };

 installOpenWorldStep1Patches();
 if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
   root.addEventListener('DOMContentLoaded', function () {
    setTimeout(installOpenWorldStep1Patches, 0);
   });
  } else {
   setTimeout(installOpenWorldStep1Patches, 0);
  }
 }
})(typeof window !== 'undefined' ? window : globalThis);
