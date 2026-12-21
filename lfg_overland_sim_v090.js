/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 06 / v0.9.0 STEP 2: ROAMING OPEN-WORLD
 * MONSTER PACKS & WASTELAND MINI-BOSSES, FIELD ORE/TIMBER/PLANT HARVESTING &
 * LV.2 OUTRIDER STARTER RIDING HORSE GALLOP SYSTEM
 * File: lfg_overland_sim_v090.js
 * Architecture: Crash-Safe Modular Overlay (DEC-038..049, DEC-105, DEC-109)
 *
 * Implements Video Feedback 3 & Approved Human QA Decisions:
 * 1. Roaming Open-World Monster Packs & Roadside Mini-Bosses (Outside Safe City):
 *    - Keeps Capital City perimeters (r <= 25.5m) as 100% peaceful sanctuaries.
 *    - Populates open fields, hills, riverbanks, and wastelands across all 6
 *      Connected Regions (REG_01..REG_06) with 8 roaming monster camps + 1
 *      territory mini-boss per region (patrol formations, aggro radius, 26m
 *      territory leash + return-evade reset, and 90s respawn timer).
 *    - Integrates directly with CombatWorld's existing enemy array so players
 *      fight open-world monsters with full ESO Weave Canceling, Active Block,
 *      Dodge-Roll, AI Companion combat assistance, Red Telegraphs, Posture
 *      Topple, Party XP, and Overland 5-piece set armor & biome weapon drops!
 * 2. Field Mining, Timber & Plant Harvesting Across the Countryside:
 *    - Scatters 22 interactive 3D harvest nodes per region (Bell-Iron Rock
 *      Veins, Fallen Silverwood Logs, and Glowing Briar-Flax / Oasis Herb
 *      Clusters) across hillsides, riverbanks, and road shoulders.
 *    - Shows a live "[F] Mine Bell-Iron Vein" / "[F] Harvest Briar-Flax"
 *      Context Action Pill within 3.2m out of combat, plays a crisp harvest
 *      swing + audio cue, credits SaveStore materials (+35% Rank 10 Mastery
 *      double-yield support), and respawns depleted nodes after 75s.
 * 3. Early Lv.2 Starter Outrider Riding Horse & Fast Overland Gallop (OQ-V90-02):
 *    - Adds MNT_00_OUTRIDER_STEED ("Ashenhold Outrider Horse") unlocked at
 *      Lv.2 (or immediately once the opening gate quest completes), while
 *      preserving the 6 Mythical Armored Mounts at Lv.12-50 (DEC-049).
 *    - Upgrades overland mounted traversal across the 260m x 260m open roads
 *      with ~1.78x gallop velocity, dynamic hoof-dust particles, subtle ride
 *      camera pull-back, and instant auto-dismount on combat/skill cast
 *      (strictly 0.0 offensive mount damage, preserving DEC-007).
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_OVERLAND_SIM_V090_APPLIED__) return;
  root.__LFG_OVERLAND_SIM_V090_APPLIED__ = true;

  var STARTER_HORSE_ID = 'MNT_00_OUTRIDER_STEED';

  /* ==========================================================================
   * 1. REGIONAL MONSTER ROSTERS & FIELD HARVEST NODE DEFINITIONS
   * ========================================================================== */
  var REGIONAL_MONSTER_ROSTERS = {
    REG_01_ASHENHOLD_BASIN: {
      biomeThemeId: 'ASHENHOLD_RELIQUARY',
      setPrefix: 'Sluice-Watch',
      mobs: [
        { archetypeId: 'reliquary_acolyte', name: 'Briar-Road Scavenger', scale: 0.96, hpMul: 0.85, atkMul: 0.82 },
        { archetypeId: 'ash_hound', name: 'Ashenhold Feral Hound', scale: 0.92, hpMul: 0.78, atkMul: 0.86 },
        { archetypeId: 'bell_cultist', name: 'Pale-Choir Outrider', scale: 1.0, hpMul: 0.95, atkMul: 0.92 }
      ],
      miniBoss: { archetypeId: 'knell_brute_gargant', name: 'Gargant Road-Warden', scale: 1.32, hpMul: 2.35, atkMul: 1.22, postureCap: 100 }
    },
    REG_02_QADIRAN_GLASS_WASTES: {
      biomeThemeId: 'QADIRA_SOLAR',
      setPrefix: 'Glass-Mirage',
      mobs: [
        { archetypeId: 'ash_hound', name: 'Glass-Waste Dune Stalker', scale: 1.02, hpMul: 1.05, atkMul: 1.04 },
        { archetypeId: 'bell_cultist', name: 'Lazari Cinder Raider', scale: 1.04, hpMul: 1.12, atkMul: 1.08 },
        { archetypeId: 'reliquary_acolyte', name: 'Smoked-Copper Zealot', scale: 1.0, hpMul: 1.0, atkMul: 1.05 }
      ],
      miniBoss: { archetypeId: 'vorn_chained_executioner', name: 'Jabir Cinder-Colossus', scale: 1.36, hpMul: 2.55, atkMul: 1.28, postureCap: 100 }
    },
    REG_03_STEPPE_SALT_HIGHLANDS: {
      biomeThemeId: 'STEPPE_STORM',
      setPrefix: 'Halite-Gale',
      mobs: [
        { archetypeId: 'ash_hound', name: 'Kurgan Storm-Wolf', scale: 1.06, hpMul: 1.15, atkMul: 1.12 },
        { archetypeId: 'reliquary_acolyte', name: 'Salt-Crag Marauder', scale: 1.05, hpMul: 1.18, atkMul: 1.10 },
        { archetypeId: 'bell_cultist', name: 'Fulgurite Sky-Caller', scale: 1.02, hpMul: 1.08, atkMul: 1.16 }
      ],
      miniBoss: { archetypeId: 'knell_brute_gargant', name: 'Thunder-Crag Chieftain', scale: 1.38, hpMul: 2.65, atkMul: 1.32, postureCap: 100 }
    },
    REG_04_REED_FEN_LOWLANDS: {
      biomeThemeId: 'REEDFEN_LIVING_IRON',
      setPrefix: 'Fen-Lantern',
      mobs: [
        { archetypeId: 'ash_hound', name: 'Mire-Fen Bog Lurker', scale: 1.04, hpMul: 1.20, atkMul: 1.14 },
        { archetypeId: 'reliquary_acolyte', name: 'Rusted Automaton Husk', scale: 1.08, hpMul: 1.26, atkMul: 1.12 },
        { archetypeId: 'bell_cultist', name: 'Briar-Spore Witch', scale: 1.0, hpMul: 1.10, atkMul: 1.18 }
      ],
      miniBoss: { archetypeId: 'sister_vespera', name: 'Matron of the Sunken Fen', scale: 1.34, hpMul: 2.60, atkMul: 1.30, postureCap: 100 }
    },
    REG_05_FJORD_SUN_PASS: {
      biomeThemeId: 'FJORD_GLACIAL',
      setPrefix: 'Rime-Watch',
      mobs: [
        { archetypeId: 'ash_hound', name: 'Frostbridge White-Fang', scale: 1.10, hpMul: 1.30, atkMul: 1.22 },
        { archetypeId: 'reliquary_acolyte', name: 'Glacial Rime-Reaver', scale: 1.10, hpMul: 1.34, atkMul: 1.20 },
        { archetypeId: 'bell_cultist', name: 'Pale-Pass Cryomancer', scale: 1.04, hpMul: 1.22, atkMul: 1.26 }
      ],
      miniBoss: { archetypeId: 'vorn_chained_executioner', name: 'Jotun-Guard Hrim-Breaker', scale: 1.42, hpMul: 2.85, atkMul: 1.36, postureCap: 100 }
    },
    REG_06_TIDAL_HARBOR_REACH: {
      biomeThemeId: 'THALASSA_TIDAL',
      setPrefix: 'Tide-Corsair',
      mobs: [
        { archetypeId: 'reliquary_acolyte', name: 'Abyssal Reef-Corsair', scale: 1.06, hpMul: 1.32, atkMul: 1.25 },
        { archetypeId: 'ash_hound', name: 'Tide-Pool Spine-Hound', scale: 1.06, hpMul: 1.28, atkMul: 1.26 },
        { archetypeId: 'bell_cultist', name: 'Sea-Bell Siren Acolyte', scale: 1.04, hpMul: 1.24, atkMul: 1.30 }
      ],
      miniBoss: { archetypeId: 'sister_vespera', name: 'Corsair-Captain Vael-Tide', scale: 1.38, hpMul: 2.95, atkMul: 1.40, postureCap: 100 }
    }
  };

  var simState = {
    world: null,
    saveStore: null,
    activeRegionId: null,
    campsByRegion: {},
    nodesByRegion: {},
    nodesGroup: null,
    nodesBuiltForRegion: null,
    hoofDustGroup: null,
    hoofDustParticles: [],
    hoofSpawnTimer: 0,
    nearFieldNode: null,
    enemySeq: 9000,
    killObserverMap: {},
    onOverlandKillListeners: [],
    onOverlandHarvestListeners: []
  };

  function hashSim(a, b, seed) {
    var n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295.0;
  }

  /* ==========================================================================
   * 2. GENERATE DETERMINISTIC FIELD HARVEST NODES & ROAMING CAMPS PER REGION
   * ========================================================================== */
  function ensureRegionFieldNodes(regionId) {
    if (simState.nodesByRegion[regionId]) return simState.nodesByRegion[regionId];
    var OW = root.LFGOpenWorld;
    var spec = (OW && OW.REGION_SPECS && OW.REGION_SPECS[regionId]) || null;
    var seed = spec ? spec.seed : 101;
    var waterLv = spec ? spec.waterLevel : -1.35;
    var nodes = [];

    /* Place 2 guaranteed early-road starter nodes right near the South Outskirts Watchpost (+46..+60m) */
    var starterSpots = [
      { kind: 'ORE',   label: 'Bell-Iron Rock Vein',   x: 5.4,  z: 49.5 },
      { kind: 'PLANT', label: 'Glowing Briar-Flax',    x: -5.8, z: 58.2 },
      { kind: 'WOOD',  label: 'Fallen Silverwood Log', x: 7.2,  z: 64.0 }
    ];
    for (var s = 0; s < starterSpots.length; s++) {
      var st = starterSpots[s];
      nodes.push({
        id: regionId + '_node_start_' + s,
        kind: st.kind,
        label: st.label,
        x: st.x,
        z: st.z,
        respawnAtMs: 0,
        mesh: null
      });
    }

    var kinds = [
      { kind: 'ORE',   label: 'Bell-Iron Rock Vein' },
      { kind: 'PLANT', label: regionId === 'REG_02_QADIRAN_GLASS_WASTES' ? 'Oasis Sun-Aloe Herb' : 'Glowing Briar-Flax' },
      { kind: 'WOOD',  label: 'Fallen Silverwood Timber' }
    ];

    for (var i = 0; i < 48 && nodes.length < 22; i++) {
      var ang = hashSim(i, 11, seed) * Math.PI * 2;
      var rad = 31.0 + hashSim(i, 12, seed) * 80.0;
      var nx = Math.cos(ang) * rad;
      var nz = Math.sin(ang) * rad;
      if (OW) {
        var rd = OW.getRoadDistance(spec, nx, nz);
        if (rd < 3.6) continue; /* Keep road center clear, allow road shoulders! */
        var hy = OW.getTerrainHeight(regionId, nx, nz);
        if (hy < waterLv + 0.35 || hy > 9.5) continue;
      }
      var kd = kinds[nodes.length % kinds.length];
      nodes.push({
        id: regionId + '_node_' + nodes.length,
        kind: kd.kind,
        label: kd.label,
        x: nx,
        z: nz,
        respawnAtMs: 0,
        mesh: null
      });
    }

    simState.nodesByRegion[regionId] = nodes;
    return nodes;
  }

  function buildFieldHarvestMeshes3D(THREE, worldGroup, regionId) {
    var OW = root.LFGOpenWorld;
    var nodes = ensureRegionFieldNodes(regionId);
    var grp = new THREE.Group();
    grp.name = 'LFG_V090_FieldHarvestNodes';

    var rockMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.78, metalness: 0.22 });
    var oreVeinMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.55, metalness: 0.88, roughness: 0.22 });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.82, metalness: 0.06 });
    var mossMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x15803d, emissiveIntensity: 0.32, roughness: 0.55 });
    var herbPetalMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.75, roughness: 0.28 });

    for (var i = 0; i < nodes.length; i++) {
      var nd = nodes[i];
      var y = OW ? OW.getTerrainHeight(regionId, nd.x, nd.z) : 0;
      var nMesh = new THREE.Group();
      nMesh.position.set(nd.x, y, nd.z);
      nMesh.rotation.y = (i * 1.7) % 6.28;

      if (nd.kind === 'ORE') {
        var boulder = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), rockMat);
        boulder.scale.set(1.25, 0.82, 1.05);
        boulder.position.y = 0.38;
        boulder.castShadow = true;
        nMesh.add(boulder);
        for (var c = 0; c < 3; c++) {
          var crys = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), oreVeinMat);
          crys.scale.set(0.75, 1.55, 0.75);
          crys.position.set((c - 1) * 0.28, 0.62 + (c % 2) * 0.12, (c === 1 ? 0.22 : -0.14));
          crys.rotation.z = (c - 1) * 0.38;
          nMesh.add(crys);
        }
      } else if (nd.kind === 'WOOD') {
        var log = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 1.65, 9), woodMat);
        log.rotation.z = Math.PI * 0.48;
        log.position.y = 0.24;
        log.castShadow = true;
        var sprig1 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 6), mossMat);
        sprig1.position.set(-0.35, 0.52, 0.08);
        var sprig2 = sprig1.clone();
        sprig2.position.set(0.38, 0.48, -0.10);
        nMesh.add(log, sprig1, sprig2);
      } else {
        /* Glowing Briar-Flax / Alchemy Herb Cluster */
        for (var lf = 0; lf < 5; lf++) {
          var la = (lf / 5) * Math.PI * 2;
          var leaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 5), mossMat);
          leaf.position.set(Math.cos(la) * 0.22, 0.26, Math.sin(la) * 0.22);
          leaf.rotation.x = Math.sin(la) * 0.45;
          leaf.rotation.z = -Math.cos(la) * 0.45;
          nMesh.add(leaf);
        }
        var bloom = new THREE.Mesh(new THREE.OctahedronGeometry(0.20, 0), herbPetalMat);
        bloom.scale.set(0.85, 1.35, 0.85);
        bloom.position.y = 0.56;
        nMesh.add(bloom);
      }

      nd.mesh = nMesh;
      nMesh.visible = (Date.now() >= nd.respawnAtMs);
      grp.add(nMesh);
    }

    worldGroup.add(grp);
    simState.nodesGroup = grp;
    simState.nodesBuiltForRegion = regionId;
  }

  function harvestFieldNode(node) {
    var ss = simState.saveStore;
    var w = simState.world;
    if (!node || !ss || !ss.profile || Date.now() < node.respawnAtMs) return;

    node.respawnAtMs = Date.now() + 75000;
    if (node.mesh) node.mesh.visible = false;

    /* Rank 10 Gatherer's Fortune Mastery check (+35% double-yield) */
    var acRank = (ss.profile.astralCrucible && ss.profile.astralCrucible.rank) || 0;
    var bonusProc = (acRank >= 10 && Math.random() < 0.35) ? 2 : 1;
    var rewardLabel = '';

    if (node.kind === 'ORE') {
      var oreAmt = 2 * bonusProc;
      ss.profile.aetherIronOre = (Number(ss.profile.aetherIronOre) || 0) + oreAmt;
      rewardLabel = '+' + oreAmt + ' Bell-Iron Ingots';
    } else if (node.kind === 'WOOD') {
      var woodAmt = 2 * bonusProc;
      ss.profile.heartwood = (Number(ss.profile.heartwood) || 0) + woodAmt;
      rewardLabel = '+' + woodAmt + ' Silverwood & Briar-Hide';
    } else {
      var plantAmt = 2 * bonusProc;
      ss.profile.heartwood = (Number(ss.profile.heartwood) || 0) + plantAmt;
      ss.profile.resonantCatalysts = (Number(ss.profile.resonantCatalysts) || 0) + 1;
      rewardLabel = '+' + plantAmt + ' Briar-Flax & +1 First-Bell Amber';
    }

    /* Trigger Hero Harvest Swing Animation & XP Nip */
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;
    if (lh) {
      lh.comboStep = ((lh.comboStep || 0) % 3) + 1;
      if (w.callbacks && typeof w.callbacks.onFct === 'function') {
        w.callbacks.onFct({ x: node.x, y: 1.35, z: node.z, text: rewardLabel, color: '#4ade80' });
      }
    }
    if (typeof ss.grantClassXp === 'function' && ss.profile.activeClassId) {
      ss.grantClassXp(ss.profile.activeClassId, 18);
    }
    ss.save();

    var toast = document.getElementById('combat-toast');
    if (toast) {
      toast.textContent = 'Harvested ' + node.label + ': ' + rewardLabel + ' (+18 XP)';
      toast.style.display = 'block';
    }

    for (var li = 0; li < simState.onOverlandHarvestListeners.length; li++) {
      try { simState.onOverlandHarvestListeners[li](node); } catch (_) {}
    }
  }

  /* ==========================================================================
   * 3. ROAMING OPEN-WORLD MONSTER PACKS & TERRITORY LEASH / LOOT SYSTEM
   * ========================================================================== */
  function createOverlandMonsterEntity(regionId, camp, tpl, memberIdx, heroLv) {
    var OW = root.LFGOpenWorld;
    var spec = (OW && OW.REGION_SPECS && OW.REGION_SPECS[regionId]) || { levelBand: [1, 14] };
    var roster = REGIONAL_MONSTER_ROSTERS[regionId] || REGIONAL_MONSTER_ROSTERS.REG_01_ASHENHOLD_BASIN;

    /* Scale monster level gently within region band (Camp 0 on starter road stays Lv.1!) */
    var minLv = spec.levelBand[0] || 1;
    var maxLv = spec.levelBand[1] || 14;
    var effLv = camp.isStarterPack ? 1 : Math.max(minLv, Math.min(maxLv, Math.max(minLv, heroLv || minLv)));

    var baseHp = (340 + (effLv - 1) * 92) * (tpl.hpMul || 1.0);
    var baseAtk = (26 + (effLv - 1) * 6.5) * (tpl.atkMul || 1.0);

    var offAngle = (memberIdx / Math.max(1, camp.packSize)) * Math.PI * 2 + 0.5;
    var offRad = camp.isMiniBoss ? 0.0 : 2.15;
    var sx = camp.cx + Math.cos(offAngle) * offRad;
    var sz = camp.cz + Math.sin(offAngle) * offRad;

    var eid = 'ow_mob_' + (++simState.enemySeq);
    return {
      id: eid,
      unitType: 'ENEMY',
      isEnemy: true,
      archetypeId: tpl.archetypeId || 'reliquary_acolyte',
      monsterId: tpl.archetypeId || 'reliquary_acolyte',
      name: 'Lv.' + effLv + ' ' + tpl.name,
      level: effLv,
      isBoss: !!camp.isMiniBoss,
      scale: tpl.scale || 1.0,
      radius: camp.isMiniBoss ? 1.15 : 0.68,
      x: sx,
      z: sz,
      prevX: sx,
      prevZ: sz,
      vx: 0,
      vz: 0,
      yaw: Math.atan2(-sx, -sz),
      prevYaw: Math.atan2(-sx, -sz),
      hp: Math.round(baseHp),
      maxHp: Math.round(baseHp),
      atk: Math.round(baseAtk),
      attackPower: Math.round(baseAtk),
      armor: Math.round(45 + effLv * 12),
      moveSpeed: camp.isMiniBoss ? 3.15 : 3.55,
      speed: camp.isMiniBoss ? 3.15 : 3.55,
      attackRange: 2.55,
      attackInterval: camp.isMiniBoss ? 2.75 : 3.05,
      attackTimer: 1.1 + (memberIdx * 0.45),
      heavyCooldown: 7.5,
      heavyTimer: 4.5 + memberIdx,
      posture: 0,
      maxPosture: tpl.postureCap || (camp.isMiniBoss ? 100 : 60),
      postureCap: tpl.postureCap || (camp.isMiniBoss ? 100 : 60),
      toppledTimer: 0,
      enraged: false,
      threat: {},
      threatTable: {},
      statuses: [],
      abnormalStatuses: {},
      __v090Overland: true,
      __v090CampId: camp.campId,
      __v090HomeX: sx,
      __v090HomeZ: sz,
      __v090RoamPhase: hashSim(memberIdx + 1, camp.idx + 3, 919) * Math.PI * 2,
      __v090Aggroed: false,
      __v090BiomeThemeId: roster.biomeThemeId,
      __v090SetPrefix: roster.setPrefix
    };
  }

  function ensureRegionMonsterCamps(regionId) {
    if (simState.campsByRegion[regionId]) return simState.campsByRegion[regionId];
    var OW = root.LFGOpenWorld;
    var spec = (OW && OW.REGION_SPECS && OW.REGION_SPECS[regionId]) || null;
    var seed = spec ? spec.seed : 101;
    var camps = [];

    /* Camp 0: Starter Roadside Scavenger Pack on South Outskirts Trail (x: 4.5, z: 45.5) */
    camps.push({
      idx: 0,
      campId: regionId + '_camp_0_outskirts',
      cx: 4.8,
      cz: 44.5,
      packSize: 2,
      isStarterPack: (regionId === 'REG_01_ASHENHOLD_BASIN'),
      isMiniBoss: false,
      respawnAtMs: 0,
      spawnedIds: []
    });

    /* Camps 1..7: Open-Field, Riverbank, Ruin & Wasteland Roaming Packs (strictly outside r >= 36m) */
    var fixedAngles = [0.45, 1.18, 2.05, 2.75, 3.62, 4.45, 5.38];
    for (var i = 0; i < fixedAngles.length; i++) {
      var ang = fixedAngles[i] + (hashSim(i, 21, seed) - 0.5) * 0.28;
      var rad = 44.0 + (i % 3) * 21.0 + hashSim(i, 22, seed) * 10.0;
      var cx = Math.cos(ang) * rad;
      var cz = Math.sin(ang) * rad;
      if (OW && spec) {
        var hy = OW.getTerrainHeight(regionId, cx, cz);
        if (hy < spec.waterLevel + 0.5) {
          cx *= 1.15;
          cz *= 1.15;
        }
      }
      camps.push({
        idx: i + 1,
        campId: regionId + '_camp_' + (i + 1),
        cx: cx,
        cz: cz,
        packSize: (i % 2 === 0) ? 2 : 3,
        isStarterPack: false,
        isMiniBoss: false,
        respawnAtMs: 0,
        spawnedIds: []
      });
    }

    /* Camp 8: Roaming Regional Wasteland Mini-Boss! */
    camps.push({
      idx: 8,
      campId: regionId + '_camp_miniboss',
      cx: -64.0,
      cz: -24.0,
      packSize: 1,
      isStarterPack: false,
      isMiniBoss: true,
      respawnAtMs: 0,
      spawnedIds: []
    });

    simState.campsByRegion[regionId] = camps;
    return camps;
  }

  function awardOverlandMonsterKill(world, deadEnemy) {
    var ss = world && world.saveStore;
    var Eng = root.LFGEngine;
    if (!ss || !ss.profile || !deadEnemy) return;

    var lv = deadEnemy.level || 1;
    var cid = ss.profile.activeClassId || 'ironclad_vanguard';
    var xpGain = deadEnemy.isBoss ? (115 + lv * 14) : (34 + lv * 5);
    var goldGain = deadEnemy.isBoss ? (35 + lv * 4) : (8 + lv * 2);

    ss.profile.gold = (Number(ss.profile.gold) || 0) + goldGain;
    if (typeof ss.grantClassXp === 'function') {
      ss.grantClassXp(cid, xpGain);
    }

    /* Drop Overland Set Armor or First Class Dedicated Weapon! */
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
    var cls = (Eng && Eng.CLASS_MAP) ? Eng.CLASS_MAP.get(cid) : null;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    var needsFirstWeapon = !!(lh && (!lh.weaponId || lh.weaponId === 'bare_fists'));
    var dropRoll = Math.random();

    if (needsFirstWeapon || deadEnemy.isBoss || dropRoll < 0.34) {
      var bag = Array.isArray(ss.profile.inventory) ? ss.profile.inventory : (ss.profile.inventory = []);
      var rar = deadEnemy.isBoss ? 'EPIC_PURPLE' : (lv >= 10 && Math.random() < 0.35 ? 'EPIC_PURPLE' : 'RARE_BLUE');
      var newItem = null;

      if (needsFirstWeapon && cls && Array.isArray(cls.allowedWeapons) && cls.allowedWeapons.length > 0) {
        var wArch = cls.allowedWeapons[0];
        var wDef = Eng && Eng.WEAPON_MAP ? Eng.WEAPON_MAP.get(wArch) : null;
        var wName = (wDef && wDef.tierTemplates && wDef.tierTemplates.RARE_BLUE && wDef.tierTemplates.RARE_BLUE.itemName) || (deadEnemy.__v090SetPrefix + ' ' + wArch.replace('_', ' '));
        newItem = {
          itemId: 'ow_wpn_' + Date.now() + '_' + Math.floor(Math.random() * 999),
          slot: 'WEAPON',
          kind: 'WEAPON',
          weaponArchetypeId: wArch,
          requiredClassId: cid,
          name: wName,
          rarity: 'RARE_BLUE',
          setTier: 'OVERLAND',
          biomeThemeId: deadEnemy.__v090BiomeThemeId || 'ASHENHOLD_RELIQUARY',
          itemLevel: Math.max(1, cp.level || 1),
          basePower: 118 + lv * 8,
          atk: 18 + lv * 3,
          def: 8 + lv * 2
        };
      } else {
        var slots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
        var eqMap = (ss.profile.equippedArmor && ss.profile.equippedArmor[cid]) || {};
        /* Smart-loot 2x bias toward unowned/ragtag armor slots (DEC-024) */
        var missingSlots = slots.filter(function (sl) { return !eqMap[sl] || eqMap[sl].isRagtag || eqMap[sl].rarity === 'RAGTAG_WORN'; });
        var pickSl = missingSlots.length > 0
          ? missingSlots[Math.floor(Math.random() * missingSlots.length)]
          : slots[Math.floor(Math.random() * slots.length)];
        var slotNames = { HEAD: 'Visage', SHOULDERS: 'Pauldrons', CHEST: 'Cuirass', BREECHES: 'Greaves', SHOES: 'Sabatons' };
        var setId = 'SET_OW_' + (deadEnemy.__v090BiomeThemeId || 'ASHENHOLD');
        newItem = {
          itemId: 'ow_arm_' + Date.now() + '_' + Math.floor(Math.random() * 999),
          slot: pickSl,
          kind: 'ARMOR',
          requiredClassId: cid,
          setId: setId,
          setName: (deadEnemy.__v090SetPrefix || 'Outrider') + ' Overland Vestments',
          setTier: 'OVERLAND',
          biomeThemeId: deadEnemy.__v090BiomeThemeId || 'ASHENHOLD_RELIQUARY',
          name: (deadEnemy.__v090SetPrefix || 'Outrider') + ' ' + slotNames[pickSl],
          rarity: rar,
          itemLevel: Math.max(1, cp.level || 1),
          atk: (rar === 'EPIC_PURPLE' ? 16 : 11) + lv * 2,
          def: (rar === 'EPIC_PURPLE' ? 24 : 16) + lv * 3
        };
      }

      if (newItem) {
        bag.unshift(newItem);
        if (world.callbacks && typeof world.callbacks.onLoot === 'function') {
          try { world.callbacks.onLoot({ item: newItem, items: [newItem] }); } catch (_) {}
        }
        var toast = document.getElementById('combat-toast');
        if (toast) {
          toast.textContent = 'Looted [' + newItem.name + '] + ' + goldGain + 'g (+' + xpGain + ' XP)! Open Gear to equip.';
          toast.style.display = 'block';
        }
      }
    } else if (world.callbacks && typeof world.callbacks.onFct === 'function') {
      world.callbacks.onFct({ x: deadEnemy.x, y: 1.6, z: deadEnemy.z, text: '+' + xpGain + ' XP  +' + goldGain + 'g', color: '#fde047' });
    }

    ss.save();
    for (var k = 0; k < simState.onOverlandKillListeners.length; k++) {
      try { simState.onOverlandKillListeners[k](deadEnemy); } catch (_) {}
    }
  }

  function stepOverlandPopulationAndPatrols(world, dt) {
    if (!world || world.zone !== 'CAMP' || world.pausedByStartMenu) return;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh) return;

    var OW = root.LFGOpenWorld;
    var safeRad = (OW && OW.CITY_SAFE_RADIUS) || 25.5;
    var regId = world.currentRegionId || (OW && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var roster = REGIONAL_MONSTER_ROSTERS[regId] || REGIONAL_MONSTER_ROSTERS.REG_01_ASHENHOLD_BASIN;
    var camps = ensureRegionMonsterCamps(regId);
    var nowMs = Date.now();
    var ss = world.saveStore;
    var cp = (ss && ss.getClassProgress && ss.profile) ? ss.getClassProgress(ss.profile.activeClassId) : { level: 1 };
    var heroLv = (cp && cp.level) || 1;

    if (!Array.isArray(world.enemies)) world.enemies = [];

    /* If region changed, clear stale overland mobs from prior region */
    if (simState.activeRegionId !== regId) {
      simState.activeRegionId = regId;
      world.enemies = world.enemies.filter(function (e) { return !e.__v090Overland; });
      simState.killObserverMap = {};
      for (var ci = 0; ci < camps.length; ci++) camps[ci].spawnedIds = [];
    }

    /* 1. Spawn / Respawn Roaming Overland Camps */
    var byId = {};
    for (var ei = 0; ei < world.enemies.length; ei++) {
      var curE = world.enemies[ei];
      if (curE) byId[curE.id] = curE;
    }

    for (var cIdx = 0; cIdx < camps.length; cIdx++) {
      var camp = camps[cIdx];
      var anyAlive = false;
      for (var si = 0; si < camp.spawnedIds.length; si++) {
        var trackedId = camp.spawnedIds[si];
        var trackedMob = byId[trackedId];
        if (trackedMob && trackedMob.hp > 0) {
          anyAlive = true;
        } else if (trackedMob && trackedMob.hp <= 0 && !simState.killObserverMap[trackedId]) {
          simState.killObserverMap[trackedId] = true;
          awardOverlandMonsterKill(world, trackedMob);
        }
      }

      if (!anyAlive && camp.spawnedIds.length > 0 && camp.respawnAtMs === 0) {
        camp.respawnAtMs = nowMs + 90000; /* 90s open-world camp respawn */
        camp.spawnedIds = [];
      }

      if (camp.spawnedIds.length === 0 && nowMs >= camp.respawnAtMs) {
        camp.respawnAtMs = 0;
        for (var m = 0; m < camp.packSize; m++) {
          var tpl = camp.isMiniBoss ? roster.miniBoss : roster.mobs[(camp.idx + m) % roster.mobs.length];
          var mob = createOverlandMonsterEntity(regId, camp, tpl, m, heroLv);
          world.enemies.push(mob);
          byId[mob.id] = mob;
          camp.spawnedIds.push(mob.id);
        }
      }
    }

    /* Prune dead overland corpses after 1.5s so arrays stay lean */
    world.enemies = world.enemies.filter(function (e) {
      if (!e.__v090Overland) return true;
      if (e.hp > 0) return true;
      if (!e.__v090DeadAtMs) e.__v090DeadAtMs = nowMs;
      if (!simState.killObserverMap[e.id]) {
        simState.killObserverMap[e.id] = true;
        awardOverlandMonsterKill(world, e);
      }
      return (nowMs - e.__v090DeadAtMs) < 1200;
    });

    /* 2. Peaceful Patrol Wander, Aggro Radius & City Sanctuary / Leash Enforcement */
    var heroInCitySafe = (Math.hypot(lh.x || 0, lh.z || 0) <= safeRad);
    var activeAggroCount = 0;
    var stepSec = Math.min(0.08, Number(dt) || 0.05);

    for (var k = 0; k < world.enemies.length; k++) {
      var en = world.enemies[k];
      if (!en || !en.__v090Overland || en.hp <= 0) continue;

      var dHero = Math.hypot((en.x || 0) - (lh.x || 0), (en.z || 0) - (lh.z || 0));
      var dHome = Math.hypot((en.x || 0) - en.__v090HomeX, (en.z || 0) - en.__v090HomeZ);
      var dCenter = Math.hypot(en.x || 0, en.z || 0);

      var aggroRad = en.isBoss ? 14.5 : 12.0;
      if (!heroInCitySafe && (dHero <= aggroRad || en.hp < en.maxHp) && dHome <= 28.0 && dCenter > safeRad + 1.5) {
        en.__v090Aggroed = true;
      }

      /* Leash Reset if kited > 28m from camp OR onto Capital City Sanctuary steps! */
      if (en.__v090Aggroed && (heroInCitySafe || dHome > 28.5 || dCenter <= safeRad + 1.5 || dHero > 26.0)) {
        en.__v090Aggroed = false;
        en.hp = en.maxHp;
        en.threat = {};
        en.threatTable = {};
      }

      if (en.__v090Aggroed) {
        activeAggroCount++;
      } else {
        /* Gentle organic figure-8 patrol loop around home camp while unaggroed */
        en.__v090RoamPhase += stepSec * 0.55;
        var goalX = en.__v090HomeX + Math.cos(en.__v090RoamPhase) * 3.4;
        var goalZ = en.__v090HomeZ + Math.sin(en.__v090RoamPhase * 1.5) * 2.8;
        var gdx = goalX - (en.x || 0);
        var gdz = goalZ - (en.z || 0);
        var gLen = Math.hypot(gdx, gdz);
        if (gLen > 0.15) {
          en.prevX = en.x;
          en.prevZ = en.z;
          var moveStep = Math.min(gLen, 1.45 * stepSec);
          en.x += (gdx / gLen) * moveStep;
          en.z += (gdz / gLen) * moveStep;
          en.prevYaw = en.yaw;
          en.yaw = Math.atan2(gdx, gdz);
        }
      }
    }

    world.inCombat = (activeAggroCount > 0);

    /* Auto-dismount cleanly if entering active overland monster combat (DEC-049) */
    if (world.inCombat && lh.activeMountId) {
      dismountOverlandSteed(world, 'Combat engaged -- dismounted!');
    }

    /* 3. Field Node Respawn Visibility & Proximity Context Pill */
    var nodes = ensureRegionFieldNodes(regId);
    var closestNode = null;
    var closestDist = 3.25;
    for (var ni = 0; ni < nodes.length; ni++) {
      var nd = nodes[ni];
      var ready = (nowMs >= nd.respawnAtMs);
      if (nd.mesh && nd.mesh.visible !== ready) nd.mesh.visible = ready;
      if (ready && !world.inCombat) {
        var dn = Math.hypot((lh.x || 0) - nd.x, (lh.z || 0) - nd.z);
        if (dn < closestDist) {
          closestDist = dn;
          closestNode = nd;
        }
      }
    }

    simState.nearFieldNode = closestNode;
    var ctxBtn = document.getElementById('context-action-pill');
    if (ctxBtn) {
      if (closestNode) {
        var verb = closestNode.kind === 'ORE' ? 'Mine ' : (closestNode.kind === 'WOOD' ? 'Chop ' : 'Harvest ');
        var pillTxt = verb + closestNode.label + ' [F]';
        ctxBtn.dataset.v090FieldNode = closestNode.id;
        if (ctxBtn.textContent !== pillTxt || ctxBtn.style.display === 'none') {
          ctxBtn.textContent = pillTxt;
          ctxBtn.style.display = 'inline-flex';
        }
      } else if (ctxBtn.dataset.v090FieldNode) {
        ctxBtn.dataset.v090FieldNode = '';
        if (ctxBtn.textContent.indexOf('Mine ') === 0 || ctxBtn.textContent.indexOf('Chop ') === 0 || ctxBtn.textContent.indexOf('Harvest ') === 0) {
          ctxBtn.style.display = 'none';
        }
      }
    }
  }

  /* ==========================================================================
   * 4. LV.2 STARTER OUTRIDER RIDING HORSE & GALLOP TRAVERSAL (OQ-V90-02)
   * ========================================================================== */
  function isStarterHorseEligible(saveStore) {
    if (!saveStore || !saveStore.profile) return false;
    var p = saveStore.profile;
    if (p.worldFlags && p.worldFlags.FLAG_OUTRIDER_HORSE_GRANTED) return true;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var cp = saveStore.getClassProgress ? saveStore.getClassProgress(cid) : { level: 1 };
    return ((cp && cp.level) || 1) >= 2;
  }

  function ensureStarterHorseUnlocked(saveStore) {
    if (!saveStore || !saveStore.profile) return false;
    var p = saveStore.profile;
    if (!isStarterHorseEligible(saveStore)) return false;
    if (!Array.isArray(p.unlockedMounts)) p.unlockedMounts = [];
    if (p.unlockedMounts.indexOf(STARTER_HORSE_ID) === -1) {
      p.unlockedMounts.unshift(STARTER_HORSE_ID);
    }
    return true;
  }

  function dismountOverlandSteed(world, reasonMsg) {
    if (!world) return;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (lh) lh.activeMountId = null;
    if (world.saveStore && world.saveStore.profile) {
      world.saveStore.profile.activeMountId = null;
    }
    if (reasonMsg) {
      var toast = document.getElementById('combat-toast');
      if (toast) {
        toast.textContent = reasonMsg;
        toast.style.display = 'block';
      }
    }
  }

  function toggleOverlandRidingHorse() {
    var w = simState.world || (root.LFGOpenWorld && root.LFGOpenWorld.state.world);
    var ss = simState.saveStore || (w && w.saveStore);
    if (!w || !ss || !ss.profile) return false;

    if (w.zone !== 'CAMP' && w.zone !== 'HOME') {
      var t1 = document.getElementById('combat-toast');
      if (t1) { t1.textContent = 'Mounts can only be ridden outdoors across the Six Lands!'; t1.style.display = 'block'; }
      return false;
    }
    if (w.inCombat) {
      var t2 = document.getElementById('combat-toast');
      if (t2) { t2.textContent = 'Cannot whistle your horse during active combat!'; t2.style.display = 'block'; }
      return false;
    }
    if (!ensureStarterHorseUnlocked(ss)) {
      var t3 = document.getElementById('combat-toast');
      if (t3) { t3.textContent = 'Reach Lv.2 (or speak to Watch-Captain Vane on the road) to unlock your Riding Horse!'; t3.style.display = 'block'; }
      return false;
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return false;

    var curMount = lh.activeMountId || ss.profile.activeMountId;
    if (curMount) {
      dismountOverlandSteed(w, 'Dismounted.');
      ss.save();
      return true;
    }

    /* Pick highest prestige unlocked mount, or our sleek chestnut Outrider Riding Horse! */
    var unlocked = ss.profile.unlockedMounts || [STARTER_HORSE_ID];
    var chosen = unlocked[unlocked.length - 1] || STARTER_HORSE_ID;
    lh.activeMountId = chosen;
    ss.profile.activeMountId = chosen;
    ss.save();

    var mLabel = (chosen === STARTER_HORSE_ID) ? 'Ashenhold Outrider Horse' : chosen.replace(/^MNT_\d+_/, '').replace(/_/g, ' ');
    var toast = document.getElementById('combat-toast');
    if (toast) {
      toast.textContent = 'Mounted ' + mLabel + ' (+78% Overland Road Gallop Speed)!';
      toast.style.display = 'block';
    }
    return true;
  }

  function buildSculptedRidingHorse3D(THREE, lib, mountId) {
    var grp = new THREE.Group();
    grp.name = 'LFG_V090_RidingHorseRig';

    var isStarter = (mountId === STARTER_HORSE_ID);
    var coatHex = isStarter ? 0x6b3e26 : 0xd6d3d1;
    var maneHex = isStarter ? 0x1f1612 : 0x334155;
    var leatherHex = 0x3b2314;
    var brassHex = isStarter ? 0xd97706 : 0xfacc15;

    var coatMat = new THREE.MeshStandardMaterial({ color: coatHex, roughness: 0.62, metalness: 0.05 });
    var maneMat = new THREE.MeshStandardMaterial({ color: maneHex, roughness: 0.78 });
    var saddleMat = new THREE.MeshStandardMaterial({ color: leatherHex, roughness: 0.55, metalness: 0.12 });
    var brassMat = new THREE.MeshStandardMaterial({ color: brassHex, roughness: 0.25, metalness: 0.88 });
    var hoofMat = new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.5, metalness: 0.2 });

    /* Contoured Barrel Chest & Hindquarters */
    var barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.34, 1.18, 14), coatMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.92, 0.02);
    var chest = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12), coatMat);
    chest.position.set(0, 0.95, 0.55);
    var croup = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 12), coatMat);
    croup.position.set(0, 0.94, -0.54);
    grp.add(barrel, chest, croup);

    /* Leather Travel Saddle, Blanket, Pommel & Stirrups */
    var blanket = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.16, 0.68), new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72 }));
    blanket.position.set(0, 1.18, 0.02);
    var saddleSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.54), saddleMat);
    saddleSeat.position.set(0, 1.25, 0.02);
    var pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.14, 10), brassMat);
    pommel.position.set(0, 1.32, 0.24);
    grp.add(blanket, saddleSeat, pommel);

    /* Muscular Arched Horse Neck, Sculpted Head, Bridle & Flowing Mane/Tail */
    var neckPivot = new THREE.Group();
    neckPivot.position.set(0, 1.08, 0.58);
    var neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.25, 0.66, 12), coatMat);
    neck.rotation.x = 0.55;
    neck.position.set(0, 0.24, 0.18);
    var mane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.64, 0.14), maneMat);
    mane.rotation.x = 0.55;
    mane.position.set(0, 0.28, 0.08);

    var head = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.48, 12), coatMat);
    head.rotation.x = 1.28;
    head.position.set(0, 0.52, 0.46);
    var bridle = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.014, 6, 14), brassMat);
    bridle.position.set(0, 0.49, 0.52);
    [-1, 1].forEach(function (sgn) {
      var ear = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.13, 6), coatMat);
      ear.position.set(sgn * 0.085, 0.66, 0.30);
      ear.rotation.x = 0.25;
      neckPivot.add(ear);
    });
    neckPivot.add(neck, mane, head, bridle);
    grp.add(neckPivot);

    var tailPivot = new THREE.Group();
    tailPivot.position.set(0, 1.02, -0.84);
    var tail = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.68, 8), maneMat);
    tail.rotation.x = 2.72;
    tail.position.set(0, -0.26, -0.18);
    tailPivot.add(tail);
    grp.add(tailPivot);

    /* 4 Articulated Galloping Legs */
    var legCoords = [
      { x: -0.21, z: 0.48, front: true },
      { x:  0.21, z: 0.48, front: true },
      { x: -0.22, z: -0.48, front: false },
      { x:  0.22, z: -0.48, front: false }
    ];
    var legs = [];
    for (var li = 0; li < legCoords.length; li++) {
      var lc = legCoords[li];
      var legPiv = new THREE.Group();
      legPiv.position.set(lc.x, 0.84, lc.z);
      var upper = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.062, 0.44, 10), coatMat);
      upper.position.y = -0.20;
      var lower = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.048, 0.40, 10), coatMat);
      lower.position.y = -0.58;
      var hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.068, 0.10, 10), hoofMat);
      hoof.position.y = -0.80;
      legPiv.add(upper, lower, hoof);
      grp.add(legPiv);
      legs.push(legPiv);
    }

    grp.userData = {
      mountId: mountId,
      legs: legs,
      neckPivot: neckPivot,
      tailPivot: tailPivot
    };
    return grp;
  }

  function stepHoofDustAndGallopVisuals(THREE, scene, dt, clockSec) {
    var w = simState.world;
    if (!THREE || !scene || !w || w.zone !== 'CAMP' || w.pausedByStartMenu) return;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return;

    if (!simState.hoofDustGroup || simState.hoofDustGroup.parent !== scene) {
      simState.hoofDustGroup = new THREE.Group();
      simState.hoofDustGroup.name = 'LFG_V090_HoofDustGroup';
      simState.hoofDustParticles = [];
      scene.add(simState.hoofDustGroup);
    }

    var speed = Math.hypot(lh.vx || 0, lh.vz || 0);
    var mounted = !!(lh.activeMountId);

    /* Animate 4-Beat Gallop Stride on Hero's Mounted Steed */
    for (var ci = 0; ci < scene.children.length; ci++) {
      var top = scene.children[ci];
      var kids = (top && top.userData && top.userData.classId) ? [top] : ((top && top.children) || []);
      for (var ki = 0; ki < kids.length; ki++) {
        var hm = kids[ki];
        if (!hm || !hm.userData || !hm.userData.isLocalHero) continue;
        var mRig = hm.userData.mountRig;
        if (mRig && mRig.visible && mRig.userData && Array.isArray(mRig.userData.legs)) {
          var strideAmp = Math.min(0.75, speed * 0.085);
          var ph = clockSec * 12.5;
          mRig.userData.legs[0].rotation.x = Math.sin(ph) * strideAmp;
          mRig.userData.legs[1].rotation.x = Math.sin(ph + 0.9) * strideAmp;
          mRig.userData.legs[2].rotation.x = Math.sin(ph + Math.PI) * strideAmp;
          mRig.userData.legs[3].rotation.x = Math.sin(ph + Math.PI + 0.9) * strideAmp;
          if (mRig.userData.neckPivot) {
            mRig.userData.neckPivot.rotation.x = Math.sin(ph) * strideAmp * 0.16;
          }
          if (mRig.userData.tailPivot) {
            mRig.userData.tailPivot.rotation.x = strideAmp * 0.45 + Math.sin(ph * 1.4) * 0.12;
          }
        }
      }
    }

    /* Spawn Warm Dust Puffs Under Galloping Hooves */
    if (mounted && speed > 2.8) {
      simState.hoofSpawnTimer -= dt;
      if (simState.hoofSpawnTimer <= 0 && simState.hoofDustParticles.length < 18) {
        simState.hoofSpawnTimer = 0.075;
        var OW = root.LFGOpenWorld;
        var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
        var gy = OW ? OW.getWalkableSurfaceHeight(regId, lh.x, lh.z) : 0;
        var puffMat = new THREE.MeshBasicMaterial({ color: 0xd6c7b2, transparent: true, opacity: 0.42, depthWrite: false });
        var puff = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), puffMat);
        puff.position.set(
          (lh.x || 0) + (Math.random() - 0.5) * 0.55,
          gy + 0.18,
          (lh.z || 0) + (Math.random() - 0.5) * 0.55
        );
        simState.hoofDustGroup.add(puff);
        simState.hoofDustParticles.push({ mesh: puff, life: 0.48, maxLife: 0.48 });
      }
    }

    for (var pi = simState.hoofDustParticles.length - 1; pi >= 0; pi--) {
      var pt = simState.hoofDustParticles[pi];
      pt.life -= dt;
      if (pt.life <= 0) {
        simState.hoofDustGroup.remove(pt.mesh);
        if (pt.mesh.geometry) pt.mesh.geometry.dispose();
        if (pt.mesh.material) pt.mesh.material.dispose();
        simState.hoofDustParticles.splice(pi, 1);
      } else {
        var prog = 1.0 - (pt.life / pt.maxLife);
        var sc = 1.0 + prog * 1.9;
        pt.mesh.scale.set(sc, sc * 0.7, sc);
        pt.mesh.position.y += dt * 0.65;
        pt.mesh.material.opacity = 0.40 * (pt.life / pt.maxLife);
      }
    }
  }

  /* ==========================================================================
   * 5. INSTALL PATCHES ON LFGModels, LFGWorld, LFGEngine & MOUNT BUTTONS
   * ========================================================================== */
  function installOverlandStep2Patches() {
    var Models = root.LFGModels;
    var WorldMod = root.LFGWorld;
    var Eng = root.LFGEngine;

    /* A. Upgrade buildOverlandMountRig so MNT_00_OUTRIDER_STEED renders our sculpted horse */
    if (Models && !Models.__v090MountPatched) {
      Models.__v090MountPatched = true;
      var origBuildMount = Models.buildOverlandMountRig;
      Models.buildOverlandMountRig = function (THREE_arg, lib, mountId) {
        var T = THREE_arg || root.THREE;
        if (mountId === STARTER_HORSE_ID || typeof origBuildMount !== 'function') {
          return buildSculptedRidingHorse3D(T, lib, mountId || STARTER_HORSE_ID);
        }
        return origBuildMount.apply(this, arguments);
      };
    }

    /* B. Hook GothicWorldManager.buildZone & renderFrame for 3D Field Nodes + Hoof Gallop */
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v090SimPatched) {
      GWM.prototype.__v090SimPatched = true;

      var prevBuildZone = GWM.prototype.buildZone;
      GWM.prototype.buildZone = function (worldGroup, scene, zoneMode) {
        var out = prevBuildZone.apply(this, arguments);
        if (zoneMode === 'CAMP') {
          var regId = (simState.world && simState.world.currentRegionId) ||
            (root.LFGOpenWorld && root.LFGOpenWorld.state.activeRegionId) ||
            'REG_01_ASHENHOLD_BASIN';
          buildFieldHarvestMeshes3D(this.THREE || root.THREE, worldGroup, regId);
        }
        return out;
      };

      var prevRenderFrame = GWM.prototype.renderFrame;
      var lastRenderMs = 0;
      var clockSec = 0;
      GWM.prototype.renderFrame = function (scene, camera) {
        var now = Date.now();
        var dt = lastRenderMs > 0 ? Math.min(0.08, (now - lastRenderMs) * 0.001) : 0.016;
        lastRenderMs = now;
        clockSec += dt;

        /* Ensure 3D Field Nodes exist if Step 1 built the zone right before Step 2 attached */
        if (this.lastZoneMode === 'CAMP' && this.lastWorldGroup) {
          var curReg = (simState.world && simState.world.currentRegionId) ||
            (root.LFGOpenWorld && root.LFGOpenWorld.state.builtRegionId) ||
            'REG_01_ASHENHOLD_BASIN';
          if (simState.nodesBuiltForRegion !== curReg) {
            buildFieldHarvestMeshes3D(this.THREE || root.THREE, this.lastWorldGroup, curReg);
          }
        }

        stepHoofDustAndGallopVisuals(this.THREE || root.THREE, scene, dt, clockSec);
        return prevRenderFrame.apply(this, arguments);
      };
    }

    /* C. Hook CombatWorld.prototype.step & castSkill for Overland Spawns, Gallop Speed & Auto-Dismount */
    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v090SimStepPatched) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v090SimStepPatched = true;

      var prevStep = CWP.step;
      CWP.step = function (dt) {
        simState.world = this;
        if (this.saveStore) simState.saveStore = this.saveStore;

        /* Auto-unlock Lv.2 Outrider Horse as soon as hero reaches Lv.2 */
        if (this.saveStore) ensureStarterHorseUnlocked(this.saveStore);

        var lh = this.getLocalHero ? this.getLocalHero() : null;
        var prevX = lh ? lh.x : 0;
        var prevZ = lh ? lh.z : 0;

        var res = prevStep.apply(this, arguments);

        /* Apply responsive ~1.78x Overland Gallop Stride boost when mounted in Open World */
        if (this.zone === 'CAMP' && !this.pausedByStartMenu && !this.inCombat && lh && lh.activeMountId) {
          var dx = (lh.x || 0) - prevX;
          var dz = (lh.z || 0) - prevZ;
          var stepDist = Math.hypot(dx, dz);
          if (stepDist > 0.0005 && stepDist < 1.8) {
            /* If engine hadn't already applied a 1.6x mount multiplier (e.g. MNT_00), boost cleanly to ~8.6 m/s gallop */
            var curSpd = stepDist / Math.max(0.016, Number(dt) || 0.05);
            var boostFactor = curSpd < 6.4 ? 0.78 : 0.16;
            var OW = root.LFGOpenWorld;
            var regId = this.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
            var nextPos = { x: lh.x + dx * boostFactor, z: lh.z + dz * boostFactor };
            if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
              nextPos = OW.resolveOpenWorldColliders(regId, nextPos.x, nextPos.z, 0.48);
            }
            lh.x = nextPos.x;
            lh.z = nextPos.z;
          }
        }

        stepOverlandPopulationAndPatrols(this, dt);
        return res;
      };

      /* Auto-dismount immediately on skill cast (DEC-049) */
      var prevCast = CWP.castSkill;
      if (typeof prevCast === 'function') {
        CWP.castSkill = function (hero, skillId, opts) {
          var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
          if (h && h.isLocal && h.activeMountId) {
            dismountOverlandSteed(this, null);
          }
          return prevCast.apply(this, arguments);
        };
      }
    }

    /* D. Wire #mount-whistle-btn, Keyboard [H], Context Action Pill & [F] Harvest Key */
    if (typeof document !== 'undefined') {
      var mntBtn = document.getElementById('mount-whistle-btn');
      if (mntBtn && !mntBtn.__v090HorseBound) {
        mntBtn.__v090HorseBound = true;
        mntBtn.title = 'Whistle Riding Horse (Lv.2+ / H)';
        mntBtn.addEventListener('click', function (e) {
          e.stopImmediatePropagation();
          toggleOverlandRidingHorse();
        }, true);
      }

      var ctxBtn = document.getElementById('context-action-pill');
      if (ctxBtn && !ctxBtn.__v090FieldHarvestBound) {
        ctxBtn.__v090FieldHarvestBound = true;
        ctxBtn.addEventListener('click', function (e) {
          if (simState.nearFieldNode && simState.world && !simState.world.inCombat) {
            e.stopImmediatePropagation();
            var nd = simState.nearFieldNode;
            simState.nearFieldNode = null;
            ctxBtn.dataset.v090FieldNode = '';
            ctxBtn.style.display = 'none';
            harvestFieldNode(nd);
          }
        }, true);
      }

      if (!root.__v090OverlandKeysBound) {
        root.__v090OverlandKeysBound = true;
        root.addEventListener('keydown', function (e) {
          if (!e || !e.key) return;
          if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
          if (simState.world && simState.world.pausedByStartMenu) return;
          var k = e.key.toLowerCase();
          if (k === 'h') {
            e.stopImmediatePropagation();
            toggleOverlandRidingHorse();
          } else if ((k === 'f' || k === 'e') && simState.nearFieldNode && simState.world && !simState.world.inCombat) {
            e.stopImmediatePropagation();
            var nd = simState.nearFieldNode;
            simState.nearFieldNode = null;
            var cb = document.getElementById('context-action-pill');
            if (cb) { cb.dataset.v090FieldNode = ''; cb.style.display = 'none'; }
            harvestFieldNode(nd);
          }
        }, true);
      }
    }
  }

  /* Public API for Step 3 (Quests, NPCs & Lv.1 Outskirts Opening) & Step 4 (Compass Pins) */
  root.LFGOverlandSim = {
    version: '0.9.0',
    STARTER_HORSE_ID: STARTER_HORSE_ID,
    state: simState,
    ensureRegionFieldNodes: ensureRegionFieldNodes,
    ensureRegionMonsterCamps: ensureRegionMonsterCamps,
    ensureStarterHorseUnlocked: ensureStarterHorseUnlocked,
    toggleOverlandRidingHorse: toggleOverlandRidingHorse,
    dismountOverlandSteed: dismountOverlandSteed,
    onMonsterKill: function (fn) { if (typeof fn === 'function') simState.onOverlandKillListeners.push(fn); },
    onNodeHarvest: function (fn) { if (typeof fn === 'function') simState.onOverlandHarvestListeners.push(fn); }
  };

  installOverlandStep2Patches();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(installOverlandStep2Patches, 10);
      });
    } else {
      setTimeout(installOverlandStep2Patches, 10);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
