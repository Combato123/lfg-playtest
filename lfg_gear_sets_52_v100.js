/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STEP 10C: 52 HAND-CRAFTED 5-PIECE ROLE GEAR
 * SETS (13 PER HERO), LV.50 ASTRAL-60 SCALING, BALANCED 8% LOOT / 3X SHARDS,
 * SOVEREIGN TEMPERING SEALS, 7-DAY PERSONAL WEEKLY GRAND TRIAL LOCKOUTS &
 * PLAIN-ENGLISH ARMORY UX (VIDEO FEEDBACK 09)
 * File: lfg_gear_sets_52_v100.js
 * Architecture: Crash-Safe Modular Overlay (PB-GAME-POLISH-001, DEC-007, DEC-120)
 *
 * Implements All Step 10C Directives:
 * 1. 52 Iconic 5-Piece Role Gear Sets (13 Sets x 4 Heroes = 52 Total):
 *    - 12 Overland & Cave Delve Sets (3 x 4 Heroes)
 *    - 24 Regional 3-Dungeon Cluster Sets (6 Regional Clusters x 4 Heroes)
 *    - 16 Pinnacle Weekly Grand Trial Raid Sets (4 Grand Trials x 4 Heroes),
 *      each carrying an exclusive (3pc) Sovereign Raid Bonus + (5pc) Raid Proc!
 *    - Strictly enforces DEC-007: ALL 13 Sanctum Cleric sets deal 0.0 offensive
 *      enemy damage (100% restorative healing, barriers, cleanses, haste & sustain).
 *    - Scales flat (3pc) & (5pc) values cleanly from Lv. 1 -> Lv. 50 ->
 *      Lv. 50 * Astral 60 (Sovereign Cap).
 * 2. Earned Rarity Ladder, ~8% Overland Drop Rate, 3x Shards & Sovereign Seals:
 *    - ~8% overland gear drop rate (strictly for your active hero class!) paired
 *      with 3x Relic Shard deconstruct yields (+75 Green/Blue, +105 Epic Purple)
 *      and 3x salvage materials/gold so crafting & Set Collection stay balanced.
 *    - Overland Gear Only can be rarity-upgraded with standard Forge materials,
 *      gated by Hero Level (Lv.15+ Blue, Lv.35+ Purple, Lv.50 Gold).
 *    - Dungeon & Trial Boss Drops lock rarity to content difficulty:
 *        * Normal Dungeon (Tier 0): Guaranteed Blue (Rare)
 *        * Veteran Dungeon (Vet +1..+4): Guaranteed Purple (Epic)
 *        * Apex Dungeon (Tier 3: Vet +5): Guaranteed Gold (Legendary) Armor or
 *          Class Weapon + 1 Sovereign Tempering Seal (tempers Lv.50 Purple
 *          Dungeon gear to Gold!)
 *        * 4 Weekly Grand Trials (GT-01..GT-04): Personal 7-day lockout resetting
 *          Monday 00:00 UTC -- 100% guaranteed Gold Raid Piece + 1 Sovereign Seal
 *          on first weekly clear, and 25% Friend-Assist Gold chance + materials
 *          when helping friends later that week!
 * 3. Plain-English Armory UX, Top Inspector [Equip] Button & Global Raw ID Scrub:
 *    - Injects a direct [Equip Now] button (+ [Sovereign Seal -> Gold] button)
 *      right inside the top #gd-inspector-card.
 *    - Displays transparent 3-way Character Stats: Base + Item Stats + Set Bonus.
 *    - Rewrites "3D Alloy & Crest" and "Reforge City Biome Affix" into plain
 *      RPG English, and scrubs raw D-12 / D-01 / C-01 / GT-01 codes globally.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_GEAR_SETS_52_V100_APPLIED__) return;
  root.__LFG_GEAR_SETS_52_V100_APPLIED__ = true;

  var s10c = {
    world: null,
    saveStore: null,
    setsRegistered: false,
    codexTierFilter: 'ALL', /* 'ALL' | 'OVERLAND' | 'DUNGEON' | 'GRAND_TRIAL' */
    codexRoleFilter: 'ACTIVE',
    lastInspectedItemId: '',
    procCooldowns: {} /* heroId:setId -> nextReadyMs */
  };

  /* Clean Lore Names for Raw Instance / Dungeon / Cave / Trial Codes */
  var CLEAN_PLACE_NAMES = {
    'C-01': 'Bell-Crypt Grotto',
    'C_01_BELL_CRYPT_GROTTO': 'Bell-Crypt Grotto',
    'C-02': 'Smoked-Copper Delve',
    'C_02_SMOKED_COPPER_DELVE': 'Smoked-Copper Delve',
    'C-03': 'Salt-Wind Cavern',
    'C_03_SALT_WIND_CAVERN': 'Salt-Wind Cavern',
    'C-04': 'Bog-Lantern Hollow',
    'C_04_BOG_LANTERN_HOLLOW': 'Bog-Lantern Hollow',
    'C-05': 'Hrim-Claw Ice Grotto',
    'C_05_HRIM_CLAW_GROTTO': 'Hrim-Claw Ice Grotto',
    'C-06': 'Corsair Tide-Cave',
    'C_06_CORSAIR_TIDE_CAVE': 'Corsair Tide-Cave',
    'C-07': 'Ash-Sluice Vault',
    'C-08': 'Glass-Kiln Hollow',
    'D-01': 'The Sunken Reliquary',
    'D_01_SUNKEN_RELIQUARY': 'The Sunken Reliquary',
    'D-02': 'Glass-Mirage Cistern',
    'D_02_SOLAR_CISTERN': 'Glass-Mirage Cistern',
    'D-03': 'Chantry of Silent Bells',
    'D_03_CHANTRY_SILENT_BELLS': 'Chantry of Silent Bells',
    'D-04': 'Fulgurite Crag Keep',
    'D_04_FULGURITE_CRAG_KEEP': 'Fulgurite Crag Keep',
    'D-05': 'Kurgan Storm Barrow',
    'D_05_KURGAN_STORM_BARROW': 'Kurgan Storm Barrow',
    'D-06': 'Songsmith Iron Ziggurat',
    'D_06_SONGSMITH_FOUNDRY': 'Songsmith Iron Ziggurat',
    'D-07': 'Sunken Fen Ziggurat',
    'D-08': 'Bell-Tower Catacombs',
    'D-09': 'Sun-Spire Undercroft',
    'D-10': 'Rime-Titan Bastion',
    'D_10_GLACIAL_BASTION': 'Frostbridge Glacial Bastion',
    'D-11': 'Pale-Pass Watchkeep',
    'D-12': 'Abyssal Sea-Bell Vault',
    'D_12_ABYSSAL_SEA_VAULT': 'Abyssal Sea-Bell Vault',
    'D-13': 'Tidal Reef Bastion',
    'D-14': 'Smoked-Copper Citadel',
    'D-15': 'First-Bell Cathedral',
    'GT-01': 'First-Bell Sanctum Raid',
    'GT_01_FIRST_BELL_SANCTUM': 'First-Bell Sanctum Raid',
    'GT-02': 'Qadiran Solar Astrolabe Raid',
    'GT_02_SOLAR_ASTROLABE': 'Qadiran Solar Astrolabe Raid',
    'GT-03': 'Rime-Titan Citadel Raid',
    'GT_03_RIME_TITAN_BASTION': 'Rime-Titan Citadel Raid',
    'GT-04': 'Eidolon Sovereign Apex Raid',
    'GT_04_EIDOLON_APEX': 'Eidolon Sovereign Apex Raid'
  };

  function scrubRawInstanceCodes(str) {
    if (!str) return '';
    var out = String(str);
    /* Replace known full tokens first */
    Object.keys(CLEAN_PLACE_NAMES).forEach(function (code) {
      if (out.indexOf(code) >= 0) {
        var escCode = code.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
        var rx = new RegExp('\\b' + escCode + '\\b\\s*[:\\-]?\\s*', 'g');
        var cleanLbl = CLEAN_PLACE_NAMES[code];
        out = out.replace(rx, function () {
          return out.toLowerCase().indexOf(cleanLbl.toLowerCase()) >= 0 ? '' : (cleanLbl + ' ');
        });
      }
    });
    /* Scrub any leftover bare D-12 / D12 / C-01 / GT-01 prefixes */
    out = out.replace(/\b(?:GT|D|C)-?\d{1,2}\b\s*[:\-]?\s*/g, '');
    return out.replace(/\s{2,}/g, ' ').trim();
  }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function resolveWorld() {
    if (s10c.world) return s10c.world;
    var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
    var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
    var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    s10c.world = c1 || c2 || c3 || c4 || null;
    if (s10c.world && s10c.world.saveStore && !s10c.saveStore) {
      s10c.saveStore = s10c.world.saveStore;
    }
    return s10c.world;
  }

  function resolveSaveStore() {
    if (s10c.saveStore) return s10c.saveStore;
    var w = resolveWorld();
    if (w && w.saveStore) {
      s10c.saveStore = w.saveStore;
      return s10c.saveStore;
    }
    var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
    s10c.saveStore = s1 || null;
    return s10c.saveStore;
  }

  function showToast(msg) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = scrubRawInstanceCodes(msg);
    el.style.display = 'block';
  }

  function ensureStep10cProfileFields(ss) {
    if (!ss || !ss.profile) return null;
    var p = ss.profile;
    if (typeof p.sovereignTemperingSeals !== 'number' || !Number.isFinite(p.sovereignTemperingSeals)) {
      p.sovereignTemperingSeals = 0;
    }
    if (!p.weeklyTrialLockouts || typeof p.weeklyTrialLockouts !== 'object') {
      p.weeklyTrialLockouts = {}; /* trialKey -> mondayUtcEpochKey */
    }
    if (!p.relicCodex || typeof p.relicCodex !== 'object') {
      p.relicCodex = {};
    }
    if (typeof p.relicShards !== 'number' || !Number.isFinite(p.relicShards)) {
      p.relicShards = 75;
    }
    return p;
  }

  /* ==========================================================================
   * 1. CANONICAL 52 HAND-CRAFTED 5-PIECE ROLE GEAR SETS (13 PER HERO X 4)
   *    12 Overland/Cave + 24 Regional 3-Dungeon Clusters + 16 Grand Trials
   *    Strictly 0.0 Offensive Enemy Damage on ALL 13 Sanctum Cleric Sets!
   * ========================================================================== */
  function mkSet(id, cls, tier, sourceName, regionKey, name, b3, p5) {
    var isCleric = (cls === 'sanctum_cleric');
    return {
      setId: id,
      classId: cls,
      setTier: tier, /* 'OVERLAND' | 'DUNGEON' | 'GRAND_TRIAL' */
      sourceLabel: sourceName,
      regionKey: regionKey,
      displayName: name,
      offensiveDamage: 0,
      threePiece: {
        displayName: b3.title,
        desc: b3.desc,
        hp: b3.hp || 0,
        atk: b3.atk || 0,
        def: b3.def || 0,
        res: b3.res || 0,
        regen: b3.regen || 0,
        critPct: b3.critPct || 0,
        raidBonusPct: tier === 'GRAND_TRIAL' ? (b3.raidPct || 8) : 0
      },
      fivePiece: {
        displayName: p5.title,
        desc: p5.desc,
        procKind: isCleric ? (p5.procKind || 'CLERIC_WARD_MEND') : (p5.procKind || 'ROLE_PROC'),
        cdSec: p5.cdSec || 7,
        scaleVal: p5.val || 18,
        offensiveDamage: 0
      }
    };
  }

  var ALL_52_ROLE_SETS = [
    /* ================= A. 12 OVERLAND & CAVE DELVE SETS (3 x 4) ================= */
    /* Ironclad Vanguard (Tank - 3 Overland/Cave) */
    mkSet('SET_OW_VG_01', 'ironclad_vanguard', 'OVERLAND', 'Ashenhold & Reed-Fen Overland', 'REG_01_ASHENHOLD_BASIN',
      'Sluice-Watch Iron Bulwark',
      { title: 'Warden Stone-Plate', desc: '+260 Max Health & +55 Armor', hp: 260, def: 55 },
      { title: 'Sluice-Gate Brace', desc: 'Blocking or taking melee hits wraps you in an Aegis Ward absorbing 12% Max HP (8s CD).', procKind: 'TANK_SELF_WARD', val: 12, cdSec: 8 }),
    mkSet('SET_OW_VG_02', 'ironclad_vanguard', 'OVERLAND', 'Steppe & Fjord Overland', 'REG_03_STEPPE_SALT_HIGHLANDS',
      'Halite-Crag Vanguard Aegis',
      { title: 'Salt-Forged Stamina', desc: '+24 Max Stamina & +60 Armor', res: 24, def: 60 },
      { title: 'Lodestone Stand', desc: 'Taunting or shield-slamming fractures +20 bonus Enemy Posture and refunds +10 Stamina (6s CD).', procKind: 'TANK_POSTURE_SUSTAIN', val: 20, cdSec: 6 }),
    mkSet('SET_OW_VG_03', 'ironclad_vanguard', 'OVERLAND', 'Six Lands Mini-Boss Caves', 'CAVE_DELVES',
      'Bell-Crypt Bastion Harness',
      { title: 'Crypt-Iron Vitality', desc: '+240 Max Health & +18 Physical Power', hp: 240, atk: 18 },
      { title: 'First-Bell Guard Ring', desc: 'Dropping below 65% Health pulses a 6m guard aura granting +14% Block Mitigation for 6s (10s CD).', procKind: 'TANK_PARTY_WARD', val: 14, cdSec: 10 }),

    /* Sanctum Cleric (Healer - 3 Overland/Cave | 0.0 Enemy Damage DEC-007!) */
    mkSet('SET_OW_CL_01', 'sanctum_cleric', 'OVERLAND', 'Ashenhold & Reed-Fen Overland', 'REG_01_ASHENHOLD_BASIN',
      'Silverwood Dew-Choir Vestments',
      { title: 'Canopy Grace', desc: '+24 Healing Power & +24 Max Magicka (0.0 Enemy Dmg)', atk: 24, res: 24 },
      { title: 'Dew-Leaf Cocoon', desc: 'Casting a heal wraps your lowest-HP teammate in a 12% Max HP Sanctuary barrier (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 12, cdSec: 7 }),
    mkSet('SET_OW_CL_02', 'sanctum_cleric', 'OVERLAND', 'Qadira & Thalassa Overland', 'REG_02_QADIRAN_GLASS_WASTES',
      'Oasis Sun-Aloe Sanctuary',
      { title: 'Purewater Recovery', desc: '+22 Healing Power & +16 Magicka Recovery (0.0 Enemy Dmg)', atk: 22, regen: 16 },
      { title: 'Aloe Font Renewal', desc: 'Direct triage heals restore +10 Stamina/Magicka to healed allies (0.0 Enemy Dmg, 6s CD).', procKind: 'CLERIC_ALLY_SUSTAIN', val: 10, cdSec: 6 }),
    mkSet('SET_OW_CL_03', 'sanctum_cleric', 'OVERLAND', 'Six Lands Mini-Boss Caves', 'CAVE_DELVES',
      'Lumen-Grotto Votive Robes',
      { title: 'Votive Resilience', desc: '+220 Max Health & +25 Healing Power (0.0 Enemy Dmg)', hp: 220, atk: 25 },
      { title: 'First-Candle Haste', desc: 'Shielding or cleansing allies trims your active healing cooldowns by 0.9s (0.0 Enemy Dmg, 8s CD).', procKind: 'CLERIC_CD_TRIM', val: 9, cdSec: 8 }),

    /* Arcane Magus (Magicka DPS - 3 Overland/Cave) */
    mkSet('SET_OW_MG_01', 'arcane_magus', 'OVERLAND', 'Qadira & Ashenhold Overland', 'REG_02_QADIRAN_GLASS_WASTES',
      'Glass-Mirage Solar Silk',
      { title: 'Qadiran Focus', desc: '+26 Magic Power & +26 Max Magicka', atk: 26, res: 26 },
      { title: 'Solar Mirage Flare', desc: 'Fire & Arcane skills ignite a solar cinder dealing +18% bonus Burning damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 18, cdSec: 6 }),
    mkSet('SET_OW_MG_02', 'arcane_magus', 'OVERLAND', 'Steppe & Fjord Overland', 'REG_03_STEPPE_SALT_HIGHLANDS',
      'Fulgurite Storm-Weaver',
      { title: 'Static Acuity', desc: '+4% Crit Chance & +22 Magic Power', critPct: 4, atk: 22 },
      { title: 'Salt-Lightning Arc', desc: 'Direct staff or spell hits arc static shock to nearby foes and refund +9 Magicka (6s CD).', procKind: 'DPS_RESOURCE_ARC', val: 16, cdSec: 6 }),
    mkSet('SET_OW_MG_03', 'arcane_magus', 'OVERLAND', 'Six Lands Mini-Boss Caves', 'CAVE_DELVES',
      'Smoked-Copper Kiln Regalia',
      { title: 'Kiln-Forged Will', desc: '+28 Magic Power & +14 Magicka Recovery', atk: 28, regen: 14 },
      { title: 'Molten Execute Surge', desc: 'Damaging a foe below 45% HP surges your Magic Power by +12% for 5s (8s CD).', procKind: 'DPS_EXEC_SURGE', val: 22, cdSec: 8 }),

    /* Shadow Skirmisher (Stamina DPS - 3 Overland/Cave) */
    mkSet('SET_OW_SK_01', 'shadow_skirmisher', 'OVERLAND', 'Ashenhold & Reed-Fen Overland', 'REG_01_ASHENHOLD_BASIN',
      'Briar-Road Outrider Leather',
      { title: 'Outrider Ferocity', desc: '+26 Physical Power & +26 Max Stamina', atk: 26, res: 26 },
      { title: 'Briar-Thorn Gouge', desc: 'Melee & javelin skills gouge deep Bleed stacks dealing +18% bonus physical damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 18, cdSec: 6 }),
    mkSet('SET_OW_SK_02', 'shadow_skirmisher', 'OVERLAND', 'Thalassa & Qadira Overland', 'REG_06_TIDAL_HARBOR_REACH',
      'Tide-Corsair Saboteur',
      { title: 'Corsair Precision', desc: '+4% Crit Chance & +15 Stamina Recovery', critPct: 4, regen: 15 },
      { title: 'Riposte of the Reach', desc: 'Roll-Dodging or gap-closing grants guaranteed Crit on your next strike and +10 Stamina (7s CD).', procKind: 'DPS_RESOURCE_ARC', val: 17, cdSec: 7 }),
    mkSet('SET_OW_SK_03', 'shadow_skirmisher', 'OVERLAND', 'Six Lands Mini-Boss Caves', 'CAVE_DELVES',
      'Bog-Lantern Viper Harness',
      { title: 'Fen-Stalker Edge', desc: '+28 Physical Power & +180 Max Health', atk: 28, hp: 180 },
      { title: 'Briar-Venom Leech', desc: 'Striking bleeding or poisoned foes mends 6% Max HP and sunders target armor (7s CD).', procKind: 'DPS_LIFESTEAL', val: 19, cdSec: 7 }),

    /* ================= B. 24 REGIONAL 3-DUNGEON CLUSTER SETS (6 x 4) ================= */
    /* Cluster 1: Ashenhold Reliquary Sanctums (The Sunken Reliquary, Chantry of Silent Bells, Bell-Tower Catacombs) */
    mkSet('SET_DNG_C1_VG', 'ironclad_vanguard', 'DUNGEON', 'Ashenhold Dungeons (Sunken Reliquary & Chantry)', 'CLUSTER_01_ASHENHOLD',
      'Reliquary Bell-warden Plate',
      { title: 'Sanctum Anvil', desc: '+340 Max Health & +75 Armor', hp: 340, def: 75 },
      { title: 'Toll of the Iron Bell', desc: 'Perfect Fury-Blocks & Taunts shockwave +28 Posture break and shield allies for 14% Max HP (8s CD).', procKind: 'TANK_PARTY_WARD', val: 14, cdSec: 8 }),
    mkSet('SET_DNG_C1_CL', 'sanctum_cleric', 'DUNGEON', 'Ashenhold Dungeons (Sunken Reliquary & Chantry)', 'CLUSTER_01_ASHENHOLD',
      'Silent-Chantry Seraph Vestments',
      { title: 'Chantry Benediction', desc: '+34 Healing Power & +32 Max Magicka (0.0 Enemy Dmg)', atk: 34, res: 32 },
      { title: 'Hymn of the Sunken Bell', desc: 'Party heals bloom a 8m golden sanctuary mending +18% bonus HP and purifying 1 debuff (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 18, cdSec: 7 }),
    mkSet('SET_DNG_C1_MG', 'arcane_magus', 'DUNGEON', 'Ashenhold Dungeons (Sunken Reliquary & Chantry)', 'CLUSTER_01_ASHENHOLD',
      'Chantry Astral Flame-Caller',
      { title: 'Reliquary Conduit', desc: '+36 Magic Power & +4% Crit Chance', atk: 36, critPct: 4 },
      { title: 'Resonant Bell-Pyre', desc: 'Weaving a skill after a basic attack erupts a sacred flame burst for +24% Magic damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 24, cdSec: 6 }),
    mkSet('SET_DNG_C1_SK', 'shadow_skirmisher', 'DUNGEON', 'Ashenhold Dungeons (Sunken Reliquary & Chantry)', 'CLUSTER_01_ASHENHOLD',
      'Reliquary Shadow-Stalker',
      { title: 'Catacomb Edge', desc: '+36 Physical Power & +4% Crit Chance', atk: 36, critPct: 4 },
      { title: 'Phantom Bell-Strike', desc: 'Weaving a skill after a basic swing triggers a shadow twin-strike for +24% Physical damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 24, cdSec: 6 }),

    /* Cluster 2: Qadiran Solar Vaults (Glass-Mirage Cistern, Smoked-Copper Citadel, Sun-Spire Undercroft) */
    mkSet('SET_DNG_C2_VG', 'ironclad_vanguard', 'DUNGEON', 'Qadiran Dungeons (Glass-Mirage Cistern & Citadel)', 'CLUSTER_02_QADIRA',
      'Smoked-Copper Bastion Mail',
      { title: 'Sun-Forged Carapace', desc: '+360 Max Health & +70 Armor', hp: 360, def: 70 },
      { title: 'Furnace Bulwark', desc: 'Taking heavy hits grants a 18% Max HP copper heat-shield and Weakens attackers by 12% (8s CD).', procKind: 'TANK_SELF_WARD', val: 18, cdSec: 8 }),
    mkSet('SET_DNG_C2_CL', 'sanctum_cleric', 'DUNGEON', 'Qadiran Dungeons (Glass-Mirage Cistern & Citadel)', 'CLUSTER_02_QADIRA',
      'Sun-Spire Chalice Regalia',
      { title: 'Solar Oasis Grace', desc: '+36 Healing Power & +20 Magicka Recovery (0.0 Enemy Dmg)', atk: 36, regen: 20 },
      { title: 'Overflowing Sun-Chalice', desc: 'Overhealing any ally converts into a 22% Max HP golden Mirage Barrier (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 22, cdSec: 7 }),
    mkSet('SET_DNG_C2_MG', 'arcane_magus', 'DUNGEON', 'Qadiran Dungeons (Glass-Mirage Cistern & Citadel)', 'CLUSTER_02_QADIRA',
      'Qadiran Sun-King Pyromancer',
      { title: 'Solar Inferno', desc: '+38 Magic Power & +34 Max Magicka', atk: 38, res: 34 },
      { title: 'Crown of Liquid Glass', desc: 'Fire & execute skills detonate a solar flare for +26% fire damage and +12 Magicka (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 26, cdSec: 6 }),
    mkSet('SET_DNG_C2_SK', 'shadow_skirmisher', 'DUNGEON', 'Qadiran Dungeons (Glass-Mirage Cistern & Citadel)', 'CLUSTER_02_QADIRA',
      'Dune-Viper Executioner',
      { title: 'Glass-Blade Lethality', desc: '+38 Physical Power & +34 Max Stamina', atk: 38, res: 34 },
      { title: 'Scorpion Finisher', desc: 'Striking enemies below 50% HP deals +26% venom-bleed execute damage and restores +12 Stamina (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 26, cdSec: 6 }),

    /* Cluster 3: Kurgan Storm Keeps (Fulgurite Crag Keep, Kurgan Storm Barrow, Halite Wind-Fortress) */
    mkSet('SET_DNG_C3_VG', 'ironclad_vanguard', 'DUNGEON', 'Steppe Dungeons (Fulgurite Crag Keep & Storm Barrow)', 'CLUSTER_03_STEPPE',
      'Thunder-Crag Monolith Plate',
      { title: 'Kurgan Granite', desc: '+350 Max Health & +22 Stamina Recovery', hp: 350, regen: 22 },
      { title: 'Magnetic Crag Pull', desc: 'Pulling or staggering enemies grants +20% Armor for 6s and +30 Boss Posture break (8s CD).', procKind: 'TANK_POSTURE_SUSTAIN', val: 30, cdSec: 8 }),
    mkSet('SET_DNG_C3_CL', 'sanctum_cleric', 'DUNGEON', 'Steppe Dungeons (Fulgurite Crag Keep & Storm Barrow)', 'CLUSTER_03_STEPPE',
      'Sky-Choir Wind-Mender',
      { title: 'Zephyr Serenity', desc: '+35 Healing Power & +35 Max Magicka (0.0 Enemy Dmg)', atk: 35, res: 35 },
      { title: 'Tailwind Benediction', desc: 'Group heals grant all 4 party members +14 Resource and +12% movement stride for 5s (0.0 Enemy Dmg, 8s CD).', procKind: 'CLERIC_ALLY_SUSTAIN', val: 14, cdSec: 8 }),
    mkSet('SET_DNG_C3_MG', 'arcane_magus', 'DUNGEON', 'Steppe Dungeons (Fulgurite Crag Keep & Storm Barrow)', 'CLUSTER_03_STEPPE',
      'Kurgan Tempest Archmage',
      { title: 'Stormlord Precision', desc: '+5% Crit Chance & +35 Magic Power', critPct: 5, atk: 35 },
      { title: 'Fulgurite Sky-Bolt', desc: 'Critical spell hits call down a Steppe thunderbolt for +25% AoE Shock damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 25, cdSec: 6 }),
    mkSet('SET_DNG_C3_SK', 'shadow_skirmisher', 'DUNGEON', 'Steppe Dungeons (Fulgurite Crag Keep & Storm Barrow)', 'CLUSTER_03_STEPPE',
      'Gale-Dragoon Lancer',
      { title: 'Sky-Spear Velocity', desc: '+5% Crit Chance & +35 Physical Power', critPct: 5, atk: 35 },
      { title: 'Sonic Lance Impact', desc: 'Gap-closers & spear/saber crits unleash a wind-shear wave for +25% AoE Physical damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 25, cdSec: 6 }),

    /* Cluster 4: Reedhaven Living-Iron Ziggurats (Songsmith Iron Ziggurat, Sunken Fen Foundry, Spore-Mire Ossuary) */
    mkSet('SET_DNG_C4_VG', 'ironclad_vanguard', 'DUNGEON', 'Reed-Fen Dungeons (Songsmith Iron Ziggurat & Foundry)', 'CLUSTER_04_REEDFEN',
      'Songsmith Living-Iron Aegis',
      { title: 'Self-Mending Alloy', desc: '+380 Max Health & +72 Armor', hp: 380, def: 72 },
      { title: 'Living-Iron Regrowth', desc: 'Blocking or casting a ward heals you for 10% Max HP and cleanses 1 affliction (7s CD).', procKind: 'TANK_SELF_WARD', val: 16, cdSec: 7 }),
    mkSet('SET_DNG_C4_CL', 'sanctum_cleric', 'DUNGEON', 'Reed-Fen Dungeons (Songsmith Iron Ziggurat & Foundry)', 'CLUSTER_04_REEDFEN',
      'World-Root Lifebinder',
      { title: 'Living-Root Bloom', desc: '+38 Healing Power & +260 Max Health (0.0 Enemy Dmg)', atk: 38, hp: 260 },
      { title: 'Grove of Undying Sap', desc: 'Sanctuary skills pulse a 20% Max HP bark-ward and mend allies over 5s (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 20, cdSec: 7 }),
    mkSet('SET_DNG_C4_MG', 'arcane_magus', 'DUNGEON', 'Reed-Fen Dungeons (Songsmith Iron Ziggurat & Foundry)', 'CLUSTER_04_REEDFEN',
      'Songsmith Resonance Magus',
      { title: 'Harmonic Resonance', desc: '+38 Magic Power & +20 Magicka Recovery', atk: 38, regen: 20 },
      { title: 'Ziggurat Arc-Pulse', desc: 'Every 3rd ability cast refunds +16 Magicka and boosts spell damage by +22% (6s CD).', procKind: 'DPS_RESOURCE_ARC', val: 22, cdSec: 6 }),
    mkSet('SET_DNG_C4_SK', 'shadow_skirmisher', 'DUNGEON', 'Reed-Fen Dungeons (Songsmith Iron Ziggurat & Foundry)', 'CLUSTER_04_REEDFEN',
      'Fen-Shadow Venomancer',
      { title: 'Nightshade Fang', desc: '+38 Physical Power & +20 Stamina Recovery', atk: 38, regen: 20 },
      { title: 'Mire-Lotus Detonation', desc: 'Applying Bleed or Venom triggers a toxic spore pop for +24% damage and +8% HP lifesteal (6s CD).', procKind: 'DPS_LIFESTEAL', val: 24, cdSec: 6 }),

    /* Cluster 5: Frostbridge Glacial Bastions (Frostbridge Glacial Bastion, Rime-Claw Vault, Pale-Pass Watchkeep) */
    mkSet('SET_DNG_C5_VG', 'ironclad_vanguard', 'DUNGEON', 'Fjord Dungeons (Frostbridge Glacial Bastion & Watchkeep)', 'CLUSTER_05_FJORD',
      'Frostbridge Rime-Steel Bulwark',
      { title: 'Glacial Bastion', desc: '+400 Max Health & +82 Armor', hp: 400, def: 82 },
      { title: 'Permafrost Wall', desc: 'Raising a shield coats the squad in Rime-Armor (+16% Max HP barrier & roots nearby flankers, 8s CD).', procKind: 'TANK_PARTY_WARD', val: 16, cdSec: 8 }),
    mkSet('SET_DNG_C5_CL', 'sanctum_cleric', 'DUNGEON', 'Fjord Dungeons (Frostbridge Glacial Bastion & Watchkeep)', 'CLUSTER_05_FJORD',
      'Aurora Bell-Choir Vestments',
      { title: 'Northern Starlight', desc: '+40 Healing Power & +36 Max Magicka (0.0 Enemy Dmg)', atk: 40, res: 36 },
      { title: 'Aurora Sanctuary Veil', desc: 'Clutch heals grant +24% Max HP crystalline barrier and trim party skill cooldowns by 1.0s (0.0 Enemy Dmg, 8s CD).', procKind: 'CLERIC_CD_TRIM', val: 24, cdSec: 8 }),
    mkSet('SET_DNG_C5_MG', 'arcane_magus', 'DUNGEON', 'Fjord Dungeons (Frostbridge Glacial Bastion & Watchkeep)', 'CLUSTER_05_FJORD',
      'Pale-Pass Astral Sovereign',
      { title: 'Rime-Star Potency', desc: '+40 Magic Power & +5% Crit Chance', atk: 40, critPct: 5 },
      { title: 'Comet of Sun-Pass', desc: 'Direct spells shatter enemy wards for +26% elemental burst and +24 Posture stagger (6s CD).', procKind: 'DPS_BONUS_BURST', val: 26, cdSec: 6 }),
    mkSet('SET_DNG_C5_SK', 'shadow_skirmisher', 'DUNGEON', 'Fjord Dungeons (Frostbridge Glacial Bastion & Watchkeep)', 'CLUSTER_05_FJORD',
      'Hrim-Fang Winter Stalker',
      { title: 'White-Fang Savagery', desc: '+40 Physical Power & +5% Crit Chance', atk: 40, critPct: 5 },
      { title: 'Avalanche Flurry', desc: 'Multi-hit flurries & cyclones shred armor and deal +26% bonus physical burst (6s CD).', procKind: 'DPS_BONUS_BURST', val: 26, cdSec: 6 }),

    /* Cluster 6: Thalassa Abyssal Sea-Vaults (Abyssal Sea-Bell Vault, Tidal Reef Bastion, First-Bell Cathedral) */
    mkSet('SET_DNG_C6_VG', 'ironclad_vanguard', 'DUNGEON', 'Thalassa Dungeons (Abyssal Sea-Bell Vault & Cathedral)', 'CLUSTER_06_THALASSA',
      'Abyssal Sea-Bell Dreadnought',
      { title: 'Tidal Leviathan', desc: '+420 Max Health & +86 Armor', hp: 420, def: 86 },
      { title: 'Depth-Bell Anchor', desc: 'Taunts & ground slams reel foes inward, grant a 20% Max HP barrier, and shatter +32 Posture (8s CD).', procKind: 'TANK_POSTURE_SUSTAIN', val: 32, cdSec: 8 }),
    mkSet('SET_DNG_C6_CL', 'sanctum_cleric', 'DUNGEON', 'Thalassa Dungeons (Abyssal Sea-Bell Vault & Cathedral)', 'CLUSTER_06_THALASSA',
      'Thalassa Pearl-Chalice Regalia',
      { title: 'Tidal Choir Mastery', desc: '+42 Healing Power & +24 Magicka Recovery (0.0 Enemy Dmg)', atk: 42, regen: 24 },
      { title: 'Sanctuary of the High Tide', desc: 'Party heals restore +16 Magicka/Stamina to all allies and wrap them in a 22% HP Pearl-Ward (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_ALLY_SUSTAIN', val: 22, cdSec: 7 }),
    mkSet('SET_DNG_C6_MG', 'arcane_magus', 'DUNGEON', 'Thalassa Dungeons (Abyssal Sea-Bell Vault & Cathedral)', 'CLUSTER_06_THALASSA',
      'Abyssal Storm-Siren Arcana',
      { title: 'Maelstrom Sorcery', desc: '+42 Magic Power & +38 Max Magicka', atk: 42, res: 38 },
      { title: 'Tempest of the Sea-Bell', desc: 'Elemental skills unleash a maelstrom surge for +28% spell burst and +14 Magicka refund (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 28, cdSec: 6 }),
    mkSet('SET_DNG_C6_SK', 'shadow_skirmisher', 'DUNGEON', 'Thalassa Dungeons (Abyssal Sea-Bell Vault & Cathedral)', 'CLUSTER_06_THALASSA',
      'Corsair-King Reaver Battlegear',
      { title: 'Harbor-Master Edge', desc: '+42 Physical Power & +38 Max Stamina', atk: 42, res: 38 },
      { title: 'Phantom Boarding Strike', desc: 'Gap-closers & executes strike twice in a tidal razor flash for +28% physical burst (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 28, cdSec: 6 }),

    /* ================= C. 16 PINNACLE GRAND TRIAL RAID SETS (4 TRIALS x 4) ================= */
    /* Grand Trial 1: First-Bell Sanctum Raid (GT-01) */
    mkSet('SET_GT01_VG', 'ironclad_vanguard', 'GRAND_TRIAL', 'Weekly Grand Trial: First-Bell Sanctum', 'GT_01_FIRST_BELL_SANCTUM',
      'Sovereign First-Bell Bastion',
      { title: 'Minor Aegis (+8% Raid DR)', desc: '+480 Max Health, +98 Armor & -8% Boss/Dungeon Damage Taken', hp: 480, def: 98, raidPct: 8 },
      { title: 'Cathedral Anvil Decree', desc: 'Blocking or Ulting domes the whole squad in a 26% Max HP Sovereign Aegis and shatters +40 Boss Posture (8s CD).', procKind: 'TANK_PARTY_WARD', val: 26, cdSec: 8 }),
    mkSet('SET_GT01_CL', 'sanctum_cleric', 'GRAND_TRIAL', 'Weekly Grand Trial: First-Bell Sanctum', 'GT_01_FIRST_BELL_SANCTUM',
      'Choir-Sovereign First-Bell Vestments',
      { title: 'Choir Aegis (+10% Raid Mend)', desc: '+50 Healing Power, +44 Max Magicka & +10% Party Healing Done (0.0 Enemy Dmg)', atk: 50, res: 44, raidPct: 10 },
      { title: 'Miracle of the First-Bell', desc: 'Party heals grant all allies a 28% Max HP Golden Cathedral Shield and +18 Resource (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 28, cdSec: 7 }),
    mkSet('SET_GT01_MG', 'arcane_magus', 'GRAND_TRIAL', 'Weekly Grand Trial: First-Bell Sanctum', 'GT_01_FIRST_BELL_SANCTUM',
      'First-Bell Astral Archon',
      { title: 'Minor Slayer (+8% Boss Dmg)', desc: '+52 Magic Power, +6% Crit Chance & +8% Damage vs. Dungeon/Trial Monsters', atk: 52, critPct: 6, raidPct: 8 },
      { title: 'Judgment of the First-Bell', desc: 'Skills & Ultimates resonate a golden astral blast for +34% elemental damage and +18 Magicka (6s CD).', procKind: 'DPS_BONUS_BURST', val: 34, cdSec: 6 }),
    mkSet('SET_GT01_SK', 'shadow_skirmisher', 'GRAND_TRIAL', 'Weekly Grand Trial: First-Bell Sanctum', 'GT_01_FIRST_BELL_SANCTUM',
      'First-Bell Sovereign Blademaster',
      { title: 'Minor Slayer (+8% Boss Dmg)', desc: '+52 Physical Power, +6% Crit Chance & +8% Damage vs. Dungeon/Trial Monsters', atk: 52, critPct: 6, raidPct: 8 },
      { title: 'Executioner of the First-Bell', desc: 'Flanking strikes & Ultimates cleave with sovereign steel for +34% physical burst and +18 Stamina (6s CD).', procKind: 'DPS_BONUS_BURST', val: 34, cdSec: 6 }),

    /* Grand Trial 2: Qadiran Solar Astrolabe Raid (GT-02) */
    mkSet('SET_GT02_VG', 'ironclad_vanguard', 'GRAND_TRIAL', 'Weekly Grand Trial: Qadiran Solar Astrolabe', 'GT_02_SOLAR_ASTROLABE',
      'Astrolabe Sun-forged Colossus',
      { title: 'Solar Aegis (+8% Raid DR)', desc: '+500 Max Health, +95 Armor & -8% Boss/Dungeon Damage Taken', hp: 500, def: 95, raidPct: 8 },
      { title: 'Eclipse Ward-Pillar', desc: 'Taunts & shield counters radiate a solar aura granting +24% Max HP Ward and +20 Stamina to the party (8s CD).', procKind: 'TANK_PARTY_WARD', val: 24, cdSec: 8 }),
    mkSet('SET_GT02_CL', 'sanctum_cleric', 'GRAND_TRIAL', 'Weekly Grand Trial: Qadiran Solar Astrolabe', 'GT_02_SOLAR_ASTROLABE',
      'Astrolabe Luminary Hierophant',
      { title: 'Solar Mending (+10% Raid Mend)', desc: '+52 Healing Power, +28 Magicka Recovery & +10% Party Healing (0.0 Enemy Dmg)', atk: 52, regen: 28, raidPct: 10 },
      { title: 'Zenith of the Twin Suns', desc: 'Triage & dome heals purify all party afflictions and restore +22 Resource across the squad (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_ALLY_SUSTAIN', val: 26, cdSec: 7 }),
    mkSet('SET_GT02_MG', 'arcane_magus', 'GRAND_TRIAL', 'Weekly Grand Trial: Qadiran Solar Astrolabe', 'GT_02_SOLAR_ASTROLABE',
      'Astrolabe Supernova Savant',
      { title: 'Solar Slayer (+8% Boss Dmg)', desc: '+54 Magic Power, +45 Max Magicka & +8% Damage vs. Dungeon/Trial Monsters', atk: 54, res: 45, raidPct: 8 },
      { title: 'Celestial Supernova', desc: 'Fire & Lightning skills collapse an astrolabe star on targets for +36% elemental execute burst (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 36, cdSec: 6 }),
    mkSet('SET_GT02_SK', 'shadow_skirmisher', 'GRAND_TRIAL', 'Weekly Grand Trial: Qadiran Solar Astrolabe', 'GT_02_SOLAR_ASTROLABE',
      'Astrolabe Mirage-Dancer',
      { title: 'Solar Slayer (+8% Boss Dmg)', desc: '+54 Physical Power, +45 Max Stamina & +8% Damage vs. Dungeon/Trial Monsters', atk: 54, res: 45, raidPct: 8 },
      { title: 'Starlight Saber Flurry', desc: 'Rapid jabs & cyclones ignite mirage after-images for +36% physical burst and +12% Crit Chance (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 36, cdSec: 6 }),

    /* Grand Trial 3: Rime-Titan Citadel Raid (GT-03) */
    mkSet('SET_GT03_VG', 'ironclad_vanguard', 'GRAND_TRIAL', 'Weekly Grand Trial: Rime-Titan Citadel', 'GT_03_RIME_TITAN_BASTION',
      'Rime-Titan Immortal Monolith',
      { title: 'Glacial Aegis (+8% Raid DR)', desc: '+520 Max Health, +104 Armor & -8% Boss/Dungeon Damage Taken', hp: 520, def: 104, raidPct: 8 },
      { title: 'Heart of the Rime-Titan', desc: 'Fury-Blocks & wards grant unbreakable frost-iron (+28% Max HP shield & +42 Boss Posture break, 8s CD).', procKind: 'TANK_POSTURE_SUSTAIN', val: 42, cdSec: 8 }),
    mkSet('SET_GT03_CL', 'sanctum_cleric', 'GRAND_TRIAL', 'Weekly Grand Trial: Rime-Titan Citadel', 'GT_03_RIME_TITAN_BASTION',
      'Rime-Bell Seraphic Oracle',
      { title: 'Aurora Grace (+10% Raid Mend)', desc: '+54 Healing Power, +340 Max Health & +10% Party Healing (0.0 Enemy Dmg)', atk: 54, hp: 340, raidPct: 10 },
      { title: 'Crystalline Cathedral Cocoon', desc: 'Any ally dropping below 55% HP receives an instant 32% Max HP Aurora Cocoon and burst mend (0.0 Enemy Dmg, 8s CD).', procKind: 'CLERIC_WARD_MEND', val: 32, cdSec: 8 }),
    mkSet('SET_GT03_MG', 'arcane_magus', 'GRAND_TRIAL', 'Weekly Grand Trial: Rime-Titan Citadel', 'GT_03_RIME_TITAN_BASTION',
      'Rime-Titan Storm-Sovereign',
      { title: 'Titan Slayer (+8% Boss Dmg)', desc: '+55 Magic Power, +7% Crit Chance & +8% Damage vs. Dungeon/Trial Monsters', atk: 55, critPct: 7, raidPct: 8 },
      { title: 'Fulgurite Glacier Shatter', desc: 'Hitting Exposed or Burning/Shocked bosses triggers a +38% titan-arc detonation (6s CD).', procKind: 'DPS_BONUS_BURST', val: 38, cdSec: 6 }),
    mkSet('SET_GT03_SK', 'shadow_skirmisher', 'GRAND_TRIAL', 'Weekly Grand Trial: Rime-Titan Citadel', 'GT_03_RIME_TITAN_BASTION',
      'Rime-Titan Dragoon Sovereign',
      { title: 'Titan Slayer (+8% Boss Dmg)', desc: '+55 Physical Power, +7% Crit Chance & +8% Damage vs. Dungeon/Trial Monsters', atk: 55, critPct: 7, raidPct: 8 },
      { title: 'Skysplitter Titan-Fang', desc: 'Vaults, ambushes & executes pierce 20% armor and detonate for +38% physical burst (6s CD).', procKind: 'DPS_BONUS_BURST', val: 38, cdSec: 6 }),

    /* Grand Trial 4: Eidolon Sovereign Apex Raid (GT-04) */
    mkSet('SET_GT04_VG', 'ironclad_vanguard', 'GRAND_TRIAL', 'Weekly Grand Trial: Eidolon Sovereign Apex', 'GT_04_EIDOLON_APEX',
      'Eidolon Sovereign World-Aegis',
      { title: 'Sovereign Aegis (+9% Raid DR)', desc: '+550 Max Health, +110 Armor & -9% Boss/Dungeon Damage Taken', hp: 550, def: 110, raidPct: 9 },
      { title: 'Unconquered Six-Lands Bastion', desc: 'Wards & Ultimates grant the entire squad 30% Max HP Sovereign Shields and +15% Posture Topple power (8s CD).', procKind: 'TANK_PARTY_WARD', val: 30, cdSec: 8 }),
    mkSet('SET_GT04_CL', 'sanctum_cleric', 'GRAND_TRIAL', 'Weekly Grand Trial: Eidolon Sovereign Apex', 'GT_04_EIDOLON_APEX',
      'Eidolon World-Tree High Seraph',
      { title: 'Sovereign Choir (+12% Raid Mend)', desc: '+58 Healing Power, +50 Max Magicka & +12% Party Healing (0.0 Enemy Dmg)', atk: 58, res: 50, raidPct: 12 },
      { title: 'overeign Symphony of Life', desc: 'Party heals weave a 30% Max HP Sanctuary Dome, +20 Resource, and -1.2s skill cooldowns (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_CD_TRIM', val: 30, cdSec: 7 }),
    mkSet('SET_GT04_MG', 'arcane_magus', 'GRAND_TRIAL', 'Weekly Grand Trial: Eidolon Sovereign Apex', 'GT_04_EIDOLON_APEX',
      'Eidolon Astral Omnimancer',
      { title: 'Sovereign Slayer (+9% Boss Dmg)', desc: '+58 Magic Power, +7% Crit Chance & +9% Damage vs. Dungeon/Trial Monsters', atk: 58, critPct: 7, raidPct: 9 },
      { title: 'Convergence of Six Stars', desc: 'Weaved skills & Ultimates call down an astral convergence for +40% spell damage and +20 Magicka (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 40, cdSec: 6 }),
    mkSet('SET_GT04_SK', 'shadow_skirmisher', 'GRAND_TRIAL', 'Weekly Grand Trial: Eidolon Sovereign Apex', 'GT_04_EIDOLON_APEX',
      'Eidolon Phantom Sovereign',
      { title: 'Sovereign Slayer (+9% Boss Dmg)', desc: '+58 Physical Power, +7% Crit Chance & +9% Damage vs. Dungeon/Trial Monsters', atk: 58, critPct: 7, raidPct: 9 },
      { title: 'Six-Fold Phantom Finisher', desc: 'Weaved skills & Ultimates unleash a six-blade phantom flurry for +40% physical damage and +20 Stamina (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 40, cdSec: 6 })
  ];
  /* Fix minor typo in SET_GT04_CL fivePiece title */
  ALL_52_ROLE_SETS.forEach(function (s) {
    if (s.fivePiece && s.fivePiece.displayName === 'overeign Symphony of Life') {
      s.fivePiece.displayName = 'Sovereign Symphony of Life';
    }
  });

  var SETS_52_MAP = new Map();
  ALL_52_ROLE_SETS.forEach(function (s) { SETS_52_MAP.set(s.setId, s); });

  /* ==========================================================================
   * 2. LV. 50 * ASTRAL 60 SCALING & EFFECTIVE LEVEL FORMATTER
   * ========================================================================== */
  function getCurrentHeroAstralCapRank(ss) {
    var ac = ss && ss.profile && ss.profile.astralCrucible;
    var rawRank = Math.max(0, Math.floor(Number(ac && ac.rank) || 0));
    return Math.min(60, rawRank); /* Vertical combat gear cap = Astral 60! */
  }

  function formatItemEffectiveLevelLabel(item) {
    if (!item) return 'Lv. 1';
    var lv = Math.max(1, Math.floor(Number(item.itemLevel) || 1));
    var ast = Math.max(0, Math.min(60, Math.floor(Number(item.astralRank) || 0)));
    if (lv >= 50 && ast > 0) {
      return 'Lv. 50 - Astral ' + ast + (ast >= 60 ? ' (Cap)' : '');
    }
    return 'Lv. ' + lv;
  }

  function computeAstralTierMultiplier(heroLv, astralRank, rarity) {
    var lv = Math.max(1, Math.min(50, Number(heroLv) || 1));
    var ast = (lv >= 50) ? Math.max(0, Math.min(60, Number(astralRank) || 0)) : 0;
    var rarMult = {
      COMMON_IRON: 0.86,
      RARE_BLUE: 1.00,
      EPIC_PURPLE: 1.18,
      LEGENDARY_GOLD: 1.38
    }[rarity] || 1.0;
    /* Scales smoothly from 0.45x at Lv.1 -> 1.00x at Lv.50 -> 1.48x at Lv.50 Astral 60 */
    var progMult = (0.45 + (lv - 1) * (0.55 / 49)) + (ast / 60) * 0.48;
    return progMult * rarMult;
  }

  /* ==========================================================================
   * 3. REGISTER ALL 52 SETS INTO LFGENGINE & COMPUTE LIVE 3PC / 5PC SET STATS
   * ========================================================================== */
  function registerAll52SetsInEngine() {
    var Eng = root.LFGEngine;
    if (!Eng || s10c.setsRegistered) return;
    s10c.setsRegistered = true;

    if (!Eng.ALL_SETS_BY_ID || typeof Eng.ALL_SETS_BY_ID.set !== 'function') {
      Eng.ALL_SETS_BY_ID = new Map();
    } else {
      Eng.ALL_SETS_BY_ID.clear();
    }
    ALL_52_ROLE_SETS.forEach(function (s) {
      /* DEC-007 Hard Assertion on every Sanctum Cleric set */
      if (s.classId === 'sanctum_cleric') {
        s.offensiveDamage = 0;
        if (s.fivePiece) s.fivePiece.offensiveDamage = 0;
      }
      Eng.ALL_SETS_BY_ID.set(s.setId, s);
    });

    Eng.ALL_GEAR_SETS = ALL_52_ROLE_SETS.slice();
    Eng.THREE_TIER_GEAR_SETS = {
      OVERLAND: ALL_52_ROLE_SETS.filter(function (s) { return s.setTier === 'OVERLAND'; }),
      DUNGEON: ALL_52_ROLE_SETS.filter(function (s) { return s.setTier === 'DUNGEON'; }),
      GRAND_TRIAL: ALL_52_ROLE_SETS.filter(function (s) { return s.setTier === 'GRAND_TRIAL'; })
    };
  }

  function computeActiveHeroSetSummary(ss, cid) {
    var p = ss && ss.profile;
    if (!p) return { bestSet: null, bestCount: 0, bonusAtk: 0, bonusDef: 0, bonusHp: 0, bonusRes: 0, bonusCritPct: 0, has3pc: false, has5pc: false };
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var counts = {};
    var avgLv = 0, avgAst = 0, pieceN = 0, bestRar = 'RARE_BLUE';
    var rarRank = { COMMON_IRON: 1, RARE_BLUE: 2, EPIC_PURPLE: 3, LEGENDARY_GOLD: 4 };

    var addPiece = function (it, weight) {
      if (!it || it.isRagtag || it.rarity === 'RAGTAG_WORN' || !it.setId) return;
      if (it.classId && it.classId !== cid) return;
      if (it.requiredClassId && it.requiredClassId !== cid) return;
      var sDef = SETS_52_MAP.get(it.setId) || (root.LFGEngine && root.LFGEngine.ALL_SETS_BY_ID && root.LFGEngine.ALL_SETS_BY_ID.get(it.setId));
      if (!sDef || (sDef.classId && sDef.classId !== cid)) return;
      counts[it.setId] = (counts[it.setId] || 0) + (weight || 1);
      avgLv += Math.max(1, Number(it.itemLevel) || 1);
      avgAst += Math.max(0, Math.min(60, Number(it.astralRank) || 0));
      pieceN++;
      if ((rarRank[it.rarity] || 0) > (rarRank[bestRar] || 0)) bestRar = it.rarity;
    };

    ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'].forEach(function (sl) {
      addPiece(eqA[sl], 1);
    });
    if (eqW && eqW.weaponId !== 'bare_fists') {
      addPiece(eqW, 1);
    }

    var bestId = null, bestCnt = 0;
    Object.keys(counts).forEach(function (sid) {
      var c = Math.min(5, counts[sid]);
      if (c > bestCnt) { bestCnt = c; bestId = sid; }
    });

    var sDef = bestId ? (SETS_52_MAP.get(bestId) || (root.LFGEngine && root.LFGEngine.ALL_SETS_BY_ID && root.LFGEngine.ALL_SETS_BY_ID.get(bestId))) : null;
    if (!sDef || bestCnt < 2) {
      return { bestSet: sDef, bestCount: bestCnt, bonusAtk: 0, bonusDef: 0, bonusHp: 0, bonusRes: 0, bonusCritPct: 0, has3pc: false, has5pc: false };
    }

    var meanLv = pieceN > 0 ? Math.round(avgLv / pieceN) : 1;
    var meanAst = pieceN > 0 ? Math.round(avgAst / pieceN) : 0;
    var tMult = computeAstralTierMultiplier(meanLv, meanAst, bestRar);
    var b3 = sDef.threePiece || {};
    var has3 = bestCnt >= 3;
    var has5 = bestCnt >= 5;
    var scale2to4 = bestCnt === 2 ? 0.45 : (bestCnt === 4 ? 1.22 : (has5 ? 1.45 : 1.0));

    return {
      bestSet: sDef,
      bestCount: bestCnt,
      has3pc: has3,
      has5pc: has5,
      meanLv: meanLv,
      meanAst: meanAst,
      bonusAtk: Math.round((b3.atk || 0) * tMult * scale2to4),
      bonusDef: Math.round((b3.def || 0) * tMult * scale2to4),
      bonusHp:  Math.round((b3.hp  || 0) * tMult * scale2to4),
      bonusRes: Math.round((b3.res || 0) * tMult * scale2to4),
      bonusRegen: Math.round((b3.regen || 0) * tMult * scale2to4),
      bonusCritPct: has3 ? (b3.critPct || 0) : 0,
      raidBonusPct: has3 ? (b3.raidBonusPct || 0) : 0
    };
  }

  /* ==========================================================================
   * 4. BUILD PROCEDURAL SET ITEM + WEEKLY TRIAL LOCKOUTS + BOSS RARITY LADDER
   * ========================================================================== */
  var SLOT_DISPLAY_NAMES = {
    HEAD: 'Helm',
    SHOULDERS: 'Pauldrons',
    CHEST: 'Cuirass',
    BREECHES: 'Greaves',
    SHOES: 'Sabatons'
  };

  function getCurrentMondayUtcWeekKey(nowDate) {
    var d = nowDate ? new Date(nowDate) : new Date();
    var day = d.getUTCDay(); /* 0 = Sun, 1 = Mon .. 6 = Sat */
    var diffToMonday = (day === 0 ? -6 : (1 - day));
    var mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + diffToMonday, 0, 0, 0));
    return mon.toISOString().slice(0, 10); /* e.g. '2026-12-21' */
  }

  function getNextMondayResetCountdownText(nowDate) {
    var d = nowDate ? new Date(nowDate) : new Date();
    var day = d.getUTCDay();
    var daysUntilMon = (day === 0 ? 1 : (8 - day));
    var nextMon = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + daysUntilMon, 0, 0, 0);
    var remMs = Math.max(0, nextMon - d.getTime());
    var remDays = Math.floor(remMs / 86400000);
    var remHrs = Math.floor((remMs % 86400000) / 3600000);
    return remDays + 'd ' + remHrs + 'h';
  }

  function buildRoleSetPieceItem(ss, cid, sDef, slotOrWeapon, rarity, originLabel) {
    var Eng = root.LFGEngine;
    var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : { level: 1 };
    var heroLv = Math.max(1, Math.min(50, Math.floor(Number(cp && cp.level) || 1)));
    var astRank = (heroLv >= 50) ? getCurrentHeroAstralCapRank(ss) : 0;
    var tMult = computeAstralTierMultiplier(heroLv, astRank, rarity);

    var cls = Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get(cid);
    var allowedWpns = (cls && (cls.allowedWeaponTypes || cls.allowedWeapons)) ||
      (cid === 'ironclad_vanguard' ? ['sword_shield', 'defense_iron_rod']
        : (cid === 'sanctum_cleric' ? ['healing_staff', 'healing_rod']
          : (cid === 'arcane_magus' ? ['fire_staff', 'lightning_staff'] : ['dual_blades', 'spear'])));

    var isWeapon = (slotOrWeapon === 'WEAPON');
    var uid = 's10c_' + (isWeapon ? 'wpn_' : 'arm_') + Date.now() + '_' + Math.floor(Math.random() * 9999);
    var cleanOrigin = scrubRawInstanceCodes(originLabel || sDef.sourceLabel || 'Six Lands');

    var item;
    if (isWeapon) {
      var wArch = allowedWpns[Math.floor(Math.random() * allowedWpns.length)] || allowedWpns[0];
      var wDef = Eng && Eng.WEAPON_MAP && Eng.WEAPON_MAP.get(wArch);
      var wBaseNm = (wDef && wDef.displayName) || wArch.replace(/_/g, ' ');
      var fullWName = sDef.displayName + ' ' + wBaseNm;
      item = {
        id: uid,
        itemId: uid,
        kind: 'WEAPON',
        slot: 'WEAPON',
        classId: cid,
        requiredClassId: cid,
        weaponId: wArch,
        weaponArchetypeId: wArch,
        setId: sDef.setId,
        setName: sDef.displayName,
        setTier: sDef.setTier,
        rarity: rarity,
        rarityLockedByContent: (sDef.setTier !== 'OVERLAND'),
        itemLevel: heroLv,
        astralRank: astRank,
        levelDisplay: (heroLv >= 50 && astRank > 0) ? ('Lv.50 Astral ' + astRank) : ('Lv.' + heroLv),
        originPlace: cleanOrigin,
        name: fullWName,
        itemName: fullWName,
        basePower: Math.round(108 + heroLv * 5.2 + astRank * 1.8),
        atk: Math.round(20 * tMult),
        atkBonus: Math.round(20 * tMult),
        def: Math.round(12 * tMult),
        defBonus: Math.round(12 * tMult),
        hpBonus: Math.round(90 * tMult)
      };
    } else {
      var sl = slotOrWeapon || 'CHEST';
      var fullAName = sDef.displayName + ' ' + (SLOT_DISPLAY_NAMES[sl] || sl);
      item = {
        id: uid,
        itemId: uid,
        kind: 'ARMOR',
        slot: sl,
        classId: cid,
        requiredClassId: cid,
        setId: sDef.setId,
        setName: sDef.displayName,
        setTier: sDef.setTier,
        rarity: rarity,
        rarityLockedByContent: (sDef.setTier !== 'OVERLAND'),
        itemLevel: heroLv,
        astralRank: astRank,
        levelDisplay: (heroLv >= 50 && astRank > 0) ? ('Lv.50 Astral ' + astRank) : ('Lv.' + heroLv),
        originPlace: cleanOrigin,
        name: fullAName,
        itemName: fullAName,
        atk: Math.round(14 * tMult),
        atkBonus: Math.round(14 * tMult),
        def: Math.round(24 * tMult),
        defBonus: Math.round(24 * tMult),
        hpBonus: Math.round(125 * tMult),
        resBonus: Math.round(12 * tMult)
      };
    }
    return item;
  }

  function pickSmartUncollectedSlot(ss, cid, sDef, allowWeapon) {
    var p = ensureStep10cProfileFields(ss);
    var rec = (p && p.relicCodex && p.relicCodex[sDef.setId]) || {};
    var pool = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
    if (allowWeapon) pool.push('WEAPON');
    var uncollected = pool.filter(function (sl) { return !rec[sl]; });
    if (uncollected.length > 0) {
      return uncollected[Math.floor(Math.random() * uncollected.length)];
    }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function rollOverlandDropForActiveClass(world, ss, cid, deadEnemy, needsFirstWeapon, rarity) {
    registerAll52SetsInEngine();
    var p = ensureStep10cProfileFields(ss);
    var activeCid = (p && p.activeClassId) || cid || 'ironclad_vanguard';
    var regId = (world && world.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var owSets = ALL_52_ROLE_SETS.filter(function (s) {
      return s.classId === activeCid && s.setTier === 'OVERLAND';
    });
    var regionalMatch = owSets.find(function (s) { return s.regionKey === regId; });
    var pickedSet = (regionalMatch && Math.random() < 0.65)
      ? regionalMatch
      : owSets[Math.floor(Math.random() * owSets.length)];
    if (!pickedSet) return null;

    var slotChoice = needsFirstWeapon ? 'WEAPON' : pickSmartUncollectedSlot(ss, activeCid, pickedSet, Math.random() < 0.22);
    var rarUse = needsFirstWeapon ? 'COMMON_IRON' : (rarity || 'COMMON_IRON');
    var built = buildRoleSetPieceItem(ss, activeCid, pickedSet, slotChoice, rarUse, pickedSet.sourceLabel);
    if (p && p.relicCodex) {
      if (!p.relicCodex[pickedSet.setId]) p.relicCodex[pickedSet.setId] = {};
      p.relicCodex[pickedSet.setId][built.slot] = true;
    }
    return built;
  }

  /* Authoritative Dungeon, Veteran, Apex (Vet +5) & Weekly Grand Trial Boss Drop Resolver! */
  function rollBossInstanceLootForActiveClass(world, ss, instanceIdArg, opts) {
    registerAll52SetsInEngine();
    var p = ensureStep10cProfileFields(ss);
    if (!p) return { ok: false, reason: 'Profile unavailable.' };
    var cid = p.activeClassId || 'ironclad_vanguard';
    var instRaw = String(instanceIdArg || (world && world.currentInstanceId) || 'D_01_SUNKEN_RELIQUARY').toUpperCase();
    var vetTier = Math.max(0, Number((opts && opts.veteranTier !== undefined) ? opts.veteranTier : p.veteranTier) || 0);
    var isGrandTrial = (instRaw.indexOf('GT_') === 0 || instRaw.indexOf('GT-') === 0);
    var isCaveDelve  = (instRaw.indexOf('C_') === 0 || instRaw.indexOf('C-') === 0);

    /* 1. Cave Mini-Boss -> Guaranteed Blue Overland/Cave Set Piece */
    if (isCaveDelve) {
      var caveSet = ALL_52_ROLE_SETS.find(function (s) { return s.classId === cid && s.regionKey === 'CAVE_DELVES'; }) ||
                    ALL_52_ROLE_SETS.find(function (s) { return s.classId === cid && s.setTier === 'OVERLAND'; });
      var cSlot = pickSmartUncollectedSlot(ss, cid, caveSet, true);
      var cItem = buildRoleSetPieceItem(ss, cid, caveSet, cSlot, 'RARE_BLUE', CLEAN_PLACE_NAMES[instRaw] || 'Cave Delve');
      p.inventory.unshift(cItem);
      if (!p.relicCodex[caveSet.setId]) p.relicCodex[caveSet.setId] = {};
      p.relicCodex[caveSet.setId][cItem.slot] = true;
      ss.save();
      return { ok: true, tier: 'CAVE', rarity: 'RARE_BLUE', item: cItem, sealGranted: 0 };
    }

    /* 2. Weekly Pinnacle Grand Trial (GT-01..GT-04): Personal 7-Day Lockout + 25% Friend-Assist Roll! */
    if (isGrandTrial) {
      var gtKey = 'GT_01_FIRST_BELL_SANCTUM';
      if (instRaw.indexOf('02') >= 0 || instRaw.indexOf('SOLAR') >= 0) gtKey = 'GT_02_SOLAR_ASTROLABE';
      else if (instRaw.indexOf('03') >= 0 || instRaw.indexOf('RIME') >= 0) gtKey = 'GT_03_RIME_TITAN_BASTION';
      else if (instRaw.indexOf('04') >= 0 || instRaw.indexOf('EIDOLON') >= 0) gtKey = 'GT_04_EIDOLON_APEX';

      var weekKey = getCurrentMondayUtcWeekKey(opts && opts.nowDate);
      var alreadyClaimedThisWeek = (p.weeklyTrialLockouts[gtKey] === weekKey);
      var gtSet = ALL_52_ROLE_SETS.find(function (s) { return s.classId === cid && s.regionKey === gtKey; }) ||
                  ALL_52_ROLE_SETS.find(function (s) { return s.classId === cid && s.setTier === 'GRAND_TRIAL'; });

      if (!alreadyClaimedThisWeek) {
        /* First personal clear of this Grand Trial this week: 100% Guaranteed 1 Legendary Raid Piece + 1 Sovereign Tempering Seal! */
        p.weeklyTrialLockouts[gtKey] = weekKey;
        p.sovereignTemperingSeals = (Number(p.sovereignTemperingSeals) || 0) + 1;
        var gSlot = pickSmartUncollectedSlot(ss, cid, gtSet, true);
        var gItem = buildRoleSetPieceItem(ss, cid, gtSet, gSlot, 'LEGENDARY_GOLD', CLEAN_PLACE_NAMES[gtKey] || gtSet.sourceLabel);
        p.inventory.unshift(gItem);
        if (!p.relicCodex[gtSet.setId]) p.relicCodex[gtSet.setId] = {};
        p.relicCodex[gtSet.setId][gItem.slot] = true;
        ss.save();
        return {
          ok: true,
          tier: 'GRAND_TRIAL',
          weeklyFirstClear: true,
          rarity: 'LEGENDARY_GOLD',
          item: gItem,
          sealGranted: 1,
          resetsIn: getNextMondayResetCountdownText(opts && opts.nowDate)
        };
      }

      /* Friend-Assist Re-Run while locked out this week: 25% Bonus Legendary Roll + Guaranteed Gold & Forge Materials! */
      p.gold = (Number(p.gold) || 0) + 180;
      p.aetherIronOre = (Number(p.aetherIronOre) || 0) + 6;
      p.temperingFlux = (Number(p.temperingFlux) || 0) + 4;
      var assistRoll = (opts && typeof opts.fixedRoll === 'number') ? opts.fixedRoll : Math.random();
      if (assistRoll < 0.25) {
        var aSlot = pickSmartUncollectedSlot(ss, cid, gtSet, true);
        var aItem = buildRoleSetPieceItem(ss, cid, gtSet, aSlot, 'LEGENDARY_GOLD', (CLEAN_PLACE_NAMES[gtKey] || gtSet.sourceLabel) + ' (Co-Op Assist)');
        p.inventory.unshift(aItem);
        if (!p.relicCodex[gtSet.setId]) p.relicCodex[gtSet.setId] = {};
        p.relicCodex[gtSet.setId][aItem.slot] = true;
        ss.save();
        return { ok: true, tier: 'GRAND_TRIAL', weeklyFirstClear: false, assistWon: true, rarity: 'LEGENDARY_GOLD', item: aItem, sealGranted: 0 };
      }
      ss.save();
      return {
        ok: true,
        tier: 'GRAND_TRIAL',
        weeklyFirstClear: false,
        assistWon: false,
        item: null,
        consolation: '+180g, +6 Bell-Iron & +4 Cinder-Ash (Weekly Coffer resets in ' + getNextMondayResetCountdownText(opts && opts.nowDate) + ')'
      };
    }

    /* 3. 4-Hero Dungeon Bosses:
     *    - Normal (vetTier === 0): Guaranteed Blue (RARE_BLUE)
     *    - Veteran +1..+4: Guaranteed Purple (EPIC_PURPLE)
     *    - Apex Tier 3 (Veteran +5): Guaranteed Gold (LEGENDARY_GOLD) Armor or Weapon + 1 Sovereign Tempering Seal! */
    var dngSets = ALL_52_ROLE_SETS.filter(function (s) { return s.classId === cid && s.setTier === 'DUNGEON'; });
    var clusterIdx = 0;
    if (/02|14|09|SOLAR|COPPER/.test(instRaw)) clusterIdx = 1;
    else if (/04|05|CRAG|KURGAN/.test(instRaw)) clusterIdx = 2;
    else if (/06|07|SONGSMITH|ZIGGURAT/.test(instRaw)) clusterIdx = 3;
    else if (/10|11|GLACIAL|RIME/.test(instRaw)) clusterIdx = 4;
    else if (/12|13|15|ABYSSAL|CATHEDRAL/.test(instRaw)) clusterIdx = 5;

    var dSet = dngSets[clusterIdx % Math.max(1, dngSets.length)] || dngSets[0];
    var dRarity = (vetTier >= 5) ? 'LEGENDARY_GOLD' : (vetTier >= 1 ? 'EPIC_PURPLE' : 'RARE_BLUE');
    var seals = (vetTier >= 5) ? 1 : 0;
    if (seals > 0) {
      p.sovereignTemperingSeals = (Number(p.sovereignTemperingSeals) || 0) + seals;
    }

    var dSlot = pickSmartUncollectedSlot(ss, cid, dSet, true);
    var dItem = buildRoleSetPieceItem(ss, cid, dSet, dSlot, dRarity, CLEAN_PLACE_NAMES[instRaw] || dSet.sourceLabel);
    p.inventory.unshift(dItem);
    if (!p.relicCodex[dSet.setId]) p.relicCodex[dSet.setId] = {};
    p.relicCodex[dSet.setId][dItem.slot] = true;
    ss.save();
    return { ok: true, tier: 'DUNGEON', veteranTier: vetTier, rarity: dRarity, item: dItem, sealGranted: seals };
  }

  /* ==========================================================================
   * 5. OVERLAND LEVEL-GATED UPGRADING, SOVEREIGN TEMPERING SEALS & 3X SHARDS
   * ========================================================================== */
  function upgradeDungeonPurpleWithSovereignSeal(ss, itemId, inCombat) {
    if (inCombat) return { ok: false, reason: 'Cannot temper relics during active combat.' };
    var p = ensureStep10cProfileFields(ss);
    if (!p) return { ok: false, reason: 'Profile unavailable.' };
    var cid = p.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
    var heroLv = Math.max(1, Number(cp && cp.level) || 1);
    if (heroLv < 50) {
      return { ok: false, reason: 'Requires Hero Lv. 50 to invoke a Sovereign Tempering Seal.' };
    }
    if ((Number(p.sovereignTemperingSeals) || 0) < 1) {
      return { ok: false, reason: 'Need 1 Sovereign Tempering Seal (earned from Apex Veteran +5 Dungeons or Weekly Grand Trials).' };
    }

    /* Locate item in Equipped Weapons, Equipped Armor, or Carry Bag */
    var target = null;
    var eqW = p.equippedWeapons && p.equippedWeapons[cid];
    if (eqW && (eqW.itemId === itemId || eqW.id === itemId)) target = eqW;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    if (!target) {
      Object.keys(eqA).forEach(function (sl) {
        if (eqA[sl] && (eqA[sl].itemId === itemId || eqA[sl].id === itemId)) target = eqA[sl];
      });
    }
    if (!target && Array.isArray(p.inventory)) {
      target = p.inventory.find(function (it) { return it && (it.itemId === itemId || it.id === itemId); }) || null;
    }
    if (!target) return { ok: false, reason: 'Relic not found.' };
    if (target.rarity === 'LEGENDARY_GOLD') return { ok: false, reason: 'Already at maximum Legendary Gold quality.' };
    if (target.rarity !== 'EPIC_PURPLE') return { ok: false, reason: 'Sovereign Tempering Seals upgrade Purple (Epic) Dungeon relics to Gold (Legendary).' };

    p.sovereignTemperingSeals -= 1;
    target.rarity = 'LEGENDARY_GOLD';
    target.itemLevel = 50;
    target.astralRank = getCurrentHeroAstralCapRank(ss);
    target.atk = Math.round((Number(target.atk || target.atkBonus) || 18) * 1.18);
    target.atkBonus = target.atk;
    target.def = Math.round((Number(target.def || target.defBonus) || 24) * 1.18);
    target.defBonus = target.def;
    if (target.basePower) target.basePower = Math.round(target.basePower * 1.14);
    ss.save();

    var w = resolveWorld();
    if (w && typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
    return { ok: true, item: target, remainingSeals: p.sovereignTemperingSeals };
  }

  function installEconomyAndSaveStoreHooks() {
    var Eng = root.LFGEngine;
    var Hyb = root.LFGHybridEso;
    registerAll52SetsInEngine();

    /* 5A. Upgrade Relic Shard Deconstruction to 3x Yield (+75 Shards Green/Blue, +105 Shards Purple Epic!) */
    if (Hyb && !Hyb.__v100Step10cDeconPatched) {
      Hyb.__v100Step10cDeconPatched = true;
      Hyb.deconstructBagItemForRelicShards = function (itemId) {
        var w = resolveWorld();
        var ss = resolveSaveStore();
        if (!w || !ss || !ss.profile || w.inCombat) {
          return { ok: false, reason: 'Cannot deconstruct during active combat.' };
        }
        var p = ensureStep10cProfileFields(ss);
        var bag = p.inventory || [];
        var idx = -1;
        for (var i = 0; i < bag.length; i++) {
          if (bag[i] && (bag[i].itemId === itemId || bag[i].id === itemId)) { idx = i; break; }
        }
        if (idx < 0) return { ok: false, reason: 'Item not found in Carry Bag.' };
        var it = bag[idx];
        if (it.locked) return { ok: false, reason: 'Item is locked -- unlock it before deconstructing.' };
        if (it.rarity === 'LEGENDARY_GOLD' || it.isMythic) {
          return { ok: false, reason: 'Legendary Gold / Mythic relics are protected from Shard deconstruction.' };
        }
        if (it.isRagtag || it.rarity === 'RAGTAG_WORN') {
          return { ok: false, reason: 'Traveler ragtag linen yields 0 Relic Shards.' };
        }

        /* Log into Set Collection before deconstructing */
        if (it.setId) {
          if (!p.relicCodex[it.setId]) p.relicCodex[it.setId] = {};
          var sl = String(it.slot || (it.weaponId ? 'WEAPON' : 'CHEST')).toUpperCase();
          p.relicCodex[it.setId][sl] = true;
        }
        var shardYield = (it.rarity === 'EPIC_PURPLE') ? 105 : 75;
        /* Also grant 3x salvage crafting materials & gold! */
        p.aetherIronOre = (Number(p.aetherIronOre) || 0) + 3;
        p.temperingFlux = (Number(p.temperingFlux) || 0) + (it.rarity === 'EPIC_PURPLE' ? 4 : 2);
        p.gold = (Number(p.gold) || 0) + (it.rarity === 'EPIC_PURPLE' ? 45 : 24);
        bag.splice(idx, 1);
        p.relicShards = (Number(p.relicShards) || 0) + shardYield;
        ss.save();
        return {
          ok: true,
          refunded: shardYield,
          totalShards: p.relicShards,
          itemName: scrubRawInstanceCodes(it.itemName || it.name || 'Relic')
        };
      };
    }

    /* 5B. Hook SaveStore: Overland-Only Standard Rarity Tempering (Level Gated Lv.15 / Lv.35 / Lv.50) + 3x Auto-Salvage! */
    if (Eng && Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v100Step10cSavePatched) {
      var SSP = Eng.SaveStore.prototype;
      SSP.__v100Step10cSavePatched = true;

      var wrapTemperFn = function (fnName) {
        if (typeof SSP[fnName] !== 'function') return;
        var origTemper = SSP[fnName];
        SSP[fnName] = function (itemId, inCombat) {
          if (inCombat) return { ok: false, reason: 'Cannot upgrade gear during active combat.' };
          var p = ensureStep10cProfileFields(this);
          var cid = (p && p.activeClassId) || 'ironclad_vanguard';
          var cp = this.getClassProgress ? this.getClassProgress(cid) : { level: 1 };
          var heroLv = Math.max(1, Number(cp && cp.level) || 1);

          var findItem = function () {
            if (!p) return null;
            var wpn = p.equippedWeapons && p.equippedWeapons[cid];
            if (wpn && (wpn.itemId === itemId || wpn.id === itemId)) return wpn;
            var arm = (p.equippedArmor && p.equippedArmor[cid]) || {};
            var k = Object.keys(arm);
            for (var i = 0; i < k.length; i++) {
              if (arm[k[i]] && (arm[k[i]].itemId === itemId || arm[k[i]].id === itemId)) return arm[k[i]];
            }
            return (p.inventory || []).find(function (x) { return x && (x.itemId === itemId || x.id === itemId); }) || null;
          };

          var it = findItem();
          if (it) {
            var tier = String(it.setTier || 'OVERLAND').toUpperCase();
            if (tier === 'DUNGEON' || tier === 'GRAND_TRIAL' || it.rarityLockedByContent) {
              if (tier === 'DUNGEON' && it.rarity === 'EPIC_PURPLE') {
                return upgradeDungeonPurpleWithSovereignSeal(this, itemId, inCombat);
              }
              return {
                ok: false,
                reason: tier === 'GRAND_TRIAL'
                  ? 'Grand Trial relics already drop at Legendary Gold from Weekly Grand Trials.'
                  : 'Dungeon set rarity is earned by clearing harder tiers (Normal = Blue, Veteran = Purple, Vet +5 Apex = Gold + Sovereign Tempering Seal).'
              };
            }
            /* Overland Rarity Level Gates: Green -> Blue (Lv.15+), Blue -> Purple (Lv.35+), Purple -> Gold (Lv.50)! */
            if (it.rarity === 'COMMON_IRON' && heroLv < 15) {
              return { ok: false, reason: 'Requires Hero Lv. 15+ to temper Overland gear from Green to Blue (Rare).' };
            }
            if (it.rarity === 'RARE_BLUE' && heroLv < 35) {
              return { ok: false, reason: 'Requires Hero Lv. 35+ to temper Overland gear from Blue to Purple (Epic).' };
            }
            if (it.rarity === 'EPIC_PURPLE' && heroLv < 50) {
              return { ok: false, reason: 'Requires Hero Lv. 50 to temper Overland gear to Legendary Gold.' };
            }
          }
          return origTemper.apply(this, arguments);
        };
      };
      ['temperUpgradeItemRarity', 'temperItemOutOfCombat', 'upgradeItemRarityOutOfCombat'].forEach(wrapTemperFn);

      /* Boost Auto-Salvage / Single Salvage yields by 3x so 8% drop rate produces abundant Forge materials! */
      ['salvageInventoryItemOutOfCombat', 'autoSalvageUnmarkedBagItems', 'autoSalvageUnmarked'].forEach(function (sFn) {
        if (typeof SSP[sFn] !== 'function') return;
        var origSalv = SSP[sFn];
        SSP[sFn] = function () {
          var p = ensureStep10cProfileFields(this);
          var preOre = Number(p && p.aetherIronOre) || 0;
          var preAsh = Number(p && p.temperingFlux) || 0;
          var preGold = Number(p && p.gold) || 0;
          var preShards = Number(p && p.relicShards) || 0;
          var preBagLen = (p && Array.isArray(p.inventory)) ? p.inventory.length : 0;

          var res = origSalv.apply(this, arguments);

          if (p) {
            var postBagLen = Array.isArray(p.inventory) ? p.inventory.length : 0;
            var salvagedCnt = Math.max(0, preBagLen - postBagLen);
            if (salvagedCnt > 0) {
              var dOre = Math.max(1, (Number(p.aetherIronOre) || 0) - preOre);
              var dAsh = Math.max(1, (Number(p.temperingFlux) || 0) - preAsh);
              var dGold = Math.max(5, (Number(p.gold) || 0) - preGold);
              p.aetherIronOre = preOre + dOre * 3;
              p.temperingFlux = preAsh + dAsh * 3;
              p.gold = preGold + dGold * 3;
              p.relicShards = Math.max(Number(p.relicShards) || 0, preShards + salvagedCnt * 45);
              this.save();
            }
          }
          return res;
        };
      });
    }

    /* 5C. Hook CombatWorld: Apply Active 3pc/5pc Set Bonuses + Boss Defeat Rarity Ladder + Active-Class Bag Sanitizer! */
    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v100Step10cWorldPatched) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v100Step10cWorldPatched = true;

      var prevStep = CWP.step || CWP.stepTick;
      var step10cWrapper = function (dt) {
        var ss = this.saveStore || resolveSaveStore();
        var p = ensureStep10cProfileFields(ss);

        /* Ensure off-class random drops in Carry Bag are converted or hidden from active equip friction */
        if (p && Array.isArray(p.inventory) && p.activeClassId) {
          var actCid = p.activeClassId;
          for (var bi = 0; bi < p.inventory.length; bi++) {
            var bIt = p.inventory[bi];
            if (bIt && bIt.originPlace) bIt.originPlace = scrubRawInstanceCodes(bIt.originPlace);
            if (bIt && bIt.name) bIt.name = scrubRawInstanceCodes(bIt.name);
            if (bIt && bIt.itemName) bIt.itemName = scrubRawInstanceCodes(bIt.itemName);
          }
        }

        /* Track Dungeon Beat 8 / Boss kills to award authoritative Tier-Locked Dungeon/Trial Set Drop! */
        var wasDungeonBossAlive = false;
        if (this.zone === 'DUNGEON' && Array.isArray(this.enemies)) {
          for (var ei = 0; ei < this.enemies.length; ei++) {
            if (this.enemies[ei] && this.enemies[ei].isBoss && this.enemies[ei].hp > 0) {
              wasDungeonBossAlive = true;
              break;
            }
          }
        }

        var out = prevStep.apply(this, arguments);

        if (wasDungeonBossAlive && this.zone === 'DUNGEON' && Array.isArray(this.enemies)) {
          var bossNowDead = !this.enemies.some(function (e) { return e && e.isBoss && e.hp > 0; });
          if (bossNowDead && ss) {
            var lootRes = rollBossInstanceLootForActiveClass(this, ss, this.currentInstanceId);
            if (lootRes && lootRes.ok && lootRes.item) {
              showToast('Boss Coffer [' + lootRes.rarity.replace('_', ' ') + ']: Looted ' + lootRes.item.name + (lootRes.sealGranted ? ' + 1 Sovereign Tempering Seal!' : '!'));
            } else if (lootRes && lootRes.consolation) {
              showToast('Weekly Raid Assist Reward: ' + lootRes.consolation);
            }
          }
        }

        /* Apply Live (3pc) Stat Delta & (5pc) Combat Procs on Local Hero (0.0 Enemy Dmg on Cleric!) */
        var lh = this.getLocalHero ? this.getLocalHero() : null;
        if (lh && ss && !this.pausedByStartMenu) {
          var cidNow = (p && p.activeClassId) || lh.classId || 'ironclad_vanguard';
          var sum = computeActiveHeroSetSummary(ss, cidNow);

          var prevSetAtk = Number(lh.__v100SetBonusAtk) || 0;
          var prevSetDef = Number(lh.__v100SetBonusDef) || 0;
          var prevSetHp  = Number(lh.__v100SetBonusHp)  || 0;
          lh.atk = Math.max(12, (Number(lh.atk) || 48) - prevSetAtk + sum.bonusAtk);
          lh.def = Math.max(15, (Number(lh.def || lh.armor) || 80) - prevSetDef + sum.bonusDef);
          lh.armor = lh.def;
          lh.maxHp = Math.max(400, (Number(lh.maxHp) || 1200) - prevSetHp + sum.bonusHp);
          if (lh.hp > lh.maxHp) lh.hp = lh.maxHp;
          lh.__v100SetBonusAtk = sum.bonusAtk;
          lh.__v100SetBonusDef = sum.bonusDef;
          lh.__v100SetBonusHp  = sum.bonusHp;

          if (sum.has5pc && sum.bestSet && this.inCombat) {
            triggerFivePieceCombatProcIfReady(this, lh, sum.bestSet);
          }
        }
        return out;
      };

      if (CWP.step) CWP.step = step10cWrapper;
      else CWP.stepTick = step10cWrapper;
    }
  }

  function triggerFivePieceCombatProcIfReady(world, hero, sDef) {
    if (!world || !hero || !sDef || !sDef.fivePiece) return;
    var p5 = sDef.fivePiece;
    var cdKey = hero.id + ':' + sDef.setId;
    var now = Date.now();
    if (now < (s10c.procCooldowns[cdKey] || 0)) return;

    var hAct = hero.actionState && String(hero.actionState.mode || '');
    var isActing = !!(hAct && (hero.actionState.timer || 0) > 0.04);
    var isLowHp = hero.maxHp > 0 && (hero.hp / hero.maxHp) <= 0.65;
    if (!isActing && !hero.isBlocking && !isLowHp) return;

    s10c.procCooldowns[cdKey] = now + Math.max(4, Number(p5.cdSec) || 7) * 1000;
    var isCleric = (hero.classId === 'sanctum_cleric' || sDef.classId === 'sanctum_cleric');

    /* DEC-007: Sanctum Cleric 5-Piece Procs are 100% restorative (0.0 enemy damage!) */
    if (isCleric) {
      var party = Array.isArray(world.party) ? world.party.filter(function (m) { return m && m.hp > 0; }) : [hero];
      var pctWard = Math.max(0.10, Math.min(0.34, (Number(p5.scaleVal) || 18) / 100));
      party.forEach(function (ally) {
        var barAmt = Math.round((ally.maxHp || 1200) * pctWard);
        ally.barrier = Math.max(Number(ally.barrier) || 0, barAmt);
        var mend = Math.round((ally.maxHp || 1200) * 0.08);
        ally.hp = Math.min(ally.maxHp || 1200, (ally.hp || 1) + mend);
        if (p5.procKind === 'CLERIC_ALLY_SUSTAIN') {
          ally.resource = Math.min(ally.maxResource || 100, (ally.resource || 0) + 12);
        }
      });
      if (p5.procKind === 'CLERIC_CD_TRIM' && hero.cooldowns) {
        Object.keys(hero.cooldowns).forEach(function (k) {
          if (hero.cooldowns[k] > 0) hero.cooldowns[k] = Math.max(0, hero.cooldowns[k] - 1.0);
        });
      }
      return;
    }

    if (hero.classId === 'ironclad_vanguard') {
      var wPct = Math.max(0.12, Math.min(0.30, (Number(p5.scaleVal) || 16) / 100));
      hero.barrier = Math.max(Number(hero.barrier) || 0, Math.round((hero.maxHp || 1500) * wPct));
      if (p5.procKind === 'TANK_PARTY_WARD' && Array.isArray(world.party)) {
        world.party.forEach(function (m) {
          if (m && m.hp > 0) m.barrier = Math.max(Number(m.barrier) || 0, Math.round((m.maxHp || 1200) * (wPct * 0.75)));
        });
      }
      if (p5.procKind === 'TANK_POSTURE_SUSTAIN') {
        hero.resource = Math.min(hero.maxResource || 100, (hero.resource || 0) + 10);
      }
      return;
    }

    /* Magicka / Stamina DPS 5-Piece Procs */
    var tid = world.hardLockedEnemyId || world.selectedUnitId;
    var tgt = Array.isArray(world.enemies)
      ? (world.enemies.find(function (e) { return e && e.hp > 0 && e.id === tid; }) ||
         world.enemies.find(function (e) { return e && e.hp > 0 && Math.hypot((e.x || 0) - (hero.x || 0), (e.z || 0) - (hero.z || 0)) <= 16; }))
      : null;
    if (tgt) {
      var procDmg = Math.max(18, Math.round((Number(hero.atk) || 60) * ((Number(p5.scaleVal) || 22) / 18)));
      tgt.hp = Math.max(0, tgt.hp - procDmg);
      if (p5.procKind === 'DPS_RESOURCE_ARC') {
        hero.resource = Math.min(hero.maxResource || 100, (hero.resource || 0) + 12);
      } else if (p5.procKind === 'DPS_LIFESTEAL') {
        hero.hp = Math.min(hero.maxHp || 1200, (hero.hp || 1) + Math.round((hero.maxHp || 1200) * 0.06));
      }
      if (world.callbacks && world.callbacks.onFct) {
        world.callbacks.onFct({
          x: tgt.x, y: 1.04, z: tgt.z,
          text: String(procDmg),
          color: '#ea580c',
          kind: 'PLAYER_DOT',
          sourceId: hero.id
        });
      }
    }
  }

  /* ==========================================================================
   * 6. UPGRADED 52-SET RELIC CODEX UI, TOP INSPECTOR [EQUIP], 3-WAY STATS,
   *    PLAIN-ENGLISH LABELS & GLOBAL D-12 / C-01 / GT-01 SCRUB
   * ========================================================================== */
  function scrubOpenWorldEntranceNames() {
    var OW = root.LFGOpenWorld;
    if (!OW || !OW.REGION_SPECS || OW.__v100EntrancesScrubbed) return;
    OW.__v100EntrancesScrubbed = true;
    Object.keys(OW.REGION_SPECS).forEach(function (rk) {
      var sp = OW.REGION_SPECS[rk];
      if (sp && Array.isArray(sp.worldEntrances)) {
        sp.worldEntrances.forEach(function (ent) {
          if (ent && ent.name) ent.name = scrubRawInstanceCodes(ent.name);
        });
      }
    });
  }

  function render52SetRelicCodexModal() {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('v100-relic-codex-modal');
    if (!modal) return;
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!ss || !ss.profile) return;
    registerAll52SetsInEngine();
    var p = ensureStep10cProfileFields(ss);

    var shardPill = document.getElementById('v100-codex-shard-pill');
    var tabsBox   = document.getElementById('v100-codex-class-tabs');
    var grid      = document.getElementById('v100-codex-sets-grid');
    var deconBox  = document.getElementById('v100-codex-decon-list');
    if (!tabsBox || !grid || !deconBox) return;

    if (shardPill) {
      shardPill.textContent = (p.relicShards || 0) + ' Relic Shards | ' + (p.sovereignTemperingSeals || 0) + ' Sovereign Seals';
    }

    var activeCid = p.activeClassId || 'ironclad_vanguard';
    var roleCid = (s10c.codexRoleFilter === 'ACTIVE') ? activeCid : s10c.codexRoleFilter;

    var roleTabs = [
      { id: 'ACTIVE', label: 'Current Role (13)' },
      { id: 'ALL', label: 'All 52 Sets' },
      { id: 'ironclad_vanguard', label: 'Tank (13)' },
      { id: 'sanctum_cleric', label: 'Healer (13)' },
      { id: 'arcane_magus', label: 'Magus (13)' },
      { id: 'shadow_skirmisher', label: 'Skirmisher (13)' }
    ];
    var tierTabs = [
      { id: 'ALL', label: 'All Tiers' },
      { id: 'OVERLAND', label: 'Overland & Caves (12)' },
      { id: 'DUNGEON', label: 'Regional Dungeons (24)' },
      { id: 'GRAND_TRIAL', label: 'Weekly Grand Trials (16)' }
    ];

    tabsBox.innerHTML =
      '<div style="display:flex;gap:4px;flex-wrap:wrap;width:100%;">' +
        roleTabs.map(function (t) {
          return '<button type="button" class="btn' + (s10c.codexRoleFilter === t.id ? ' primary' : '') + '" data-s10crole="' + t.id + '" style="padding:3px 8px;font-size:9.6px;">' + esc(t.label) + '</button>';
        }).join('') +
      '</div>' +
      '<div style="display:flex;gap:4px;flex-wrap:wrap;width:100%;margin-top:3px;">' +
        tierTabs.map(function (t) {
          return '<button type="button" class="btn' + (s10c.codexTierFilter === t.id ? ' primary' : '') + '" data-s10ctier="' + t.id + '" style="padding:2px 8px;font-size:9px;">' + esc(t.label) + '</button>';
        }).join('') +
      '</div>';

    tabsBox.querySelectorAll('[data-s10crole]').forEach(function (b) {
      b.addEventListener('click', function () {
        s10c.codexRoleFilter = b.getAttribute('data-s10crole');
        render52SetRelicCodexModal();
      });
    });
    tabsBox.querySelectorAll('[data-s10ctier]').forEach(function (b) {
      b.addEventListener('click', function () {
        s10c.codexTierFilter = b.getAttribute('data-s10ctier');
        render52SetRelicCodexModal();
      });
    });

    var filteredSets = ALL_52_ROLE_SETS.filter(function (s) {
      if (roleCid !== 'ALL' && s.classId !== roleCid) return false;
      if (s10c.codexTierFilter !== 'ALL' && s.setTier !== s10c.codexTierFilter) return false;
      return true;
    });

    var slots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
    var weekKey = getCurrentMondayUtcWeekKey();

    grid.innerHTML = filteredSets.map(function (s) {
      var rec = p.relicCodex[s.setId] || {};
      var discCnt = slots.filter(function (sl) { return !!rec[sl]; }).length;
      var cost = Math.round(75 - ((Math.max(1, discCnt) - 1) / 4) * 50);
      var tierCol = s.setTier === 'GRAND_TRIAL' ? '#facc15' : (s.setTier === 'DUNGEON' ? '#c084fc' : '#38bdf8');
      var weeklyLocked = (s.setTier === 'GRAND_TRIAL' && p.weeklyTrialLockouts[s.regionKey] === weekKey);

      var slotBtns = slots.concat(['WEAPON']).map(function (sl) {
        var known = !!rec[sl];
        return '<button type="button" class="btn' + (known ? ' primary' : '') + '" data-s10crecon="' + esc(s.setId) + '" data-sl="' + sl + '"' + (!known || (w && w.inCombat) ? ' disabled' : '') + ' style="padding:2px 6px;font-size:8.8px;">' +
          (known ? '&#10003; ' : '&#128274; ') + sl.slice(0, 4) + (known ? (' (' + cost + ')') : '') +
        '</button>';
      }).join('');

      return '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;border-left:3.5px solid ' + tierCol + ';">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
          '<strong style="color:' + tierCol + ';font-size:11.1px;">' + esc(s.displayName) + '</strong>' +
          '<span class="pill" style="font-size:8.6px;color:#fde68a;">' + discCnt + '/5 | ' + cost + ' Shards</span>' +
        '</div>' +
        '<div style="font-size:8.8px;color:#93c5fd;font-weight:700;">Source: ' + esc(s.sourceLabel) +
          (weeklyLocked ? (' <span style="color:#fca5a5;">(Weekly Coffer Claimed -- 25% Friend-Assist Active | Resets ' + getNextMondayResetCountdownText() + ')</span>') : '') +
        '</div>' +
        '<div style="font-size:9.3px;color:#bbf7d0;"><strong>(3pc) ' + esc(s.threePiece.displayName) + ':</strong> ' + esc(s.threePiece.desc) + '</div>' +
        '<div style="font-size:9.3px;color:#cbd5e1;"><strong>(5pc) ' + esc(s.fivePiece.displayName) + ':</strong> ' + esc(s.fivePiece.desc) + '</div>' +
        '<div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:2px;">' + slotBtns + '</div>' +
      '</div>';
    }).join('');

    grid.querySelectorAll('[data-s10crecon]').forEach(function (b) {
      b.addEventListener('click', function () {
        var Hyb = root.LFGHybridEso;
        if (Hyb && typeof Hyb.reconstructItemFromRelicCodex === 'function') {
          var res = Hyb.reconstructItemFromRelicCodex(b.getAttribute('data-s10crecon'), b.getAttribute('data-sl'));
          if (res && res.ok && res.item) {
            res.item.astralRank = getCurrentHeroAstralCapRank(ss);
            res.item.originPlace = 'Set Collection Reconstruction';
            ss.save();
            showToast('Reconstructed [' + (res.item.itemName || res.item.name) + '] (-' + res.cost + ' Relic Shards)!');
            render52SetRelicCodexModal();
          } else if (res) {
            showToast(res.reason);
          }
        }
      });
    });

    /* Deconstruct List (Strictly Active-Role or Unmarked Green/Blue/Purple, 3x Shards: +75 / +105!) */
    var deconHdr = deconBox.previousElementSibling;
    if (deconHdr && deconHdr.tagName === 'STRONG') {
      deconHdr.textContent = 'Deconstruct Spare Bag Relics (+75 Shards Green/Blue, +105 Shards Purple + 3x Forge Materials)';
    }
    var deconItems = (p.inventory || []).filter(function (it) {
      return it && !it.locked && !it.isRagtag && it.rarity !== 'RAGTAG_WORN' && it.rarity !== 'LEGENDARY_GOLD';
    });
    if (deconItems.length === 0) {
      deconBox.innerHTML = '<div style="font-size:10px;color:#94a3b8;">No unlocked Green/Blue/Purple relics in Carry Bag (Gold Legendary items are protected).</div>';
    } else {
      deconBox.innerHTML = deconItems.slice(0, 20).map(function (it) {
        var iid = it.itemId || it.id;
        var shAmt = (it.rarity === 'EPIC_PURPLE') ? 105 : 75;
        return '<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 6px;background:rgba(15,13,28,0.85);border-radius:6px;font-size:9.8px;">' +
          '<span><strong>' + esc(scrubRawInstanceCodes(it.itemName || it.name)) + '</strong> (' + esc(formatItemEffectiveLevelLabel(it)) + ')</span>' +
          '<button type="button" class="btn primary" data-s10cdecon="' + esc(iid) + '" style="padding:2px 8px;font-size:9px;">Deconstruct (+' + shAmt + ' Shards)</button>' +
        '</div>';
      }).join('');
      deconBox.querySelectorAll('[data-s10cdecon]').forEach(function (b) {
        b.addEventListener('click', function () {
          var Hyb = root.LFGHybridEso;
          var r = Hyb.deconstructBagItemForRelicShards(b.getAttribute('data-s10cdecon'));
          if (r && r.ok) {
            showToast('Deconstructed ' + r.itemName + ' -> +' + r.refunded + ' Relic Shards & +3x Forge Materials!');
            render52SetRelicCodexModal();
          } else if (r) {
            showToast(r.reason);
          }
        });
      });
    }

    modal.classList.add('active');
  }

  function enhanceArmoryInspectorStatsAndPlainEnglish() {
    if (typeof document === 'undefined') return;
    var gd = document.getElementById('gear-drawer');
    if (!gd || !gd.classList.contains('open')) return;
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!ss || !ss.profile) return;
    var p = ensureStep10cProfileFields(ss);
    var cid = p.activeClassId || 'ironclad_vanguard';

    /* 6A. Plain-English Forge & Weapon Visual Theme Rewrites + Global Raw D-12 / C-01 Scrub in Armory */
    var textNodes = gd.querySelectorAll('strong, span, button, option, div');
    for (var i = 0; i < textNodes.length; i++) {
      var el = textNodes[i];
      if (el.children && el.children.length > 0) continue;
      var tx = el.textContent || '';
      if (tx.indexOf('3D Alloy & Crest') >= 0 || tx.indexOf('3D Alloy') >= 0) {
        el.textContent = tx.replace(/3D Alloy\s*&\s*Crest/gi, 'Weapon Metal & Glow Theme');
      } else if (tx.indexOf('Reforge City Biome Affix') >= 0) {
        el.textContent = tx.replace(/Reforge City Biome Affix/gi, 'Reroll Bonus Stat Perk (City Specialty)');
      } else if (tx.indexOf('Unified Set-Forge & City Biome Anvil') >= 0) {
        el.textContent = 'Blacksmith Set-Forge & City Weapon Theme';
      } else if (/\b(?:D|C|GT)-\d{1,2}\b/.test(tx)) {
        el.textContent = scrubRawInstanceCodes(tx);
      }
    }

    /* 6B. Filter Carry Bag DOM rows so off-class items without an [Equip] match never clutter your active Hero's Armory! */
    var bagList = document.getElementById('gd-bag-list');
    if (bagList) {
      var bagRows = bagList.querySelectorAll('[data-inspectbag]');
      for (var ri = 0; ri < bagRows.length; ri++) {
        var row = bagRows[ri];
        var iid = row.getAttribute('data-inspectbag');
        var itObj = (p.inventory || []).find(function (x) { return x && (x.itemId === iid || x.id === iid); });
        if (itObj) {
          var reqC = itObj.requiredClassId || itObj.classId || '';
          if (reqC && reqC !== cid) {
            row.style.display = 'none';
          }
        }
      }
    }

    /* 6C. Inject Direct [Equip Now] (+ [Sovereign Seal -> Gold] & Lv.50 Astral Badge) into Top #gd-inspector-card! */
    var insp = document.getElementById('gd-inspector-card');
    if (insp && s10c.lastInspectedItemId) {
      var bagItem = (p.inventory || []).find(function (x) {
        return x && (x.itemId === s10c.lastInspectedItemId || x.id === s10c.lastInspectedItemId);
      });
      var allFind = bagItem || (function () {
        var eqW = p.equippedWeapons && p.equippedWeapons[cid];
        if (eqW && (eqW.itemId === s10c.lastInspectedItemId || eqW.id === s10c.lastInspectedItemId)) return eqW;
        var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
        var found = null;
        Object.keys(eqA).forEach(function (sl) {
          if (eqA[sl] && (eqA[sl].itemId === s10c.lastInspectedItemId || eqA[sl].id === s10c.lastInspectedItemId)) found = eqA[sl];
        });
        return found;
      })();

      if (allFind && !insp.querySelector('#v100-insp-step10c-bar')) {
        var actBar = document.createElement('div');
        actBar.id = 'v100-insp-step10c-bar';
        actBar.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding-top:5px;border-top:1px solid rgba(212,175,55,0.32);';

        var sDef = allFind.setId ? SETS_52_MAP.get(allFind.setId) : null;
        var lvBadge = formatItemEffectiveLevelLabel(allFind);
        var canEquipFromBag = !!(bagItem && (!bagItem.requiredClassId || bagItem.requiredClassId === cid) && (!w || !w.inCombat));
        var canSovereignSeal = !!(allFind.setTier === 'DUNGEON' && allFind.rarity === 'EPIC_PURPLE' && (p.sovereignTemperingSeals || 0) >= 1);

        actBar.innerHTML =
          '<span style="font-size:9.5px;color:#fde68a;font-weight:800;">' + esc(lvBadge) +
            (allFind.originPlace ? (' &bull; ' + esc(scrubRawInstanceCodes(allFind.originPlace))) : '') +
            ' &bull; Seals: <strong>' + (p.sovereignTemperingSeals || 0) + '</strong>' +
          '</span>' +
          '<div style="display:flex;gap:5px;">' +
            (canSovereignSeal ? '<button type="button" class="btn primary" id="v100-insp-seal-btn" style="font-size:9.5px;padding:4px 8px;">Spend 1 Seal &rarr; Gold</button>' : '') +
            (bagItem ? ('<button type="button" class="btn primary" id="v100-insp-equip-top-btn"' + (!canEquipFromBag ? ' disabled' : '') + ' style="background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;font-size:10px;padding:4px 11px;">&#9876; Equip Now</button>') : '<span class="pill" style="color:#4ade80;border-color:#4ade80;font-size:9px;">Equipped</span>') +
          '</div>' +
          (sDef ? ('<div style="width:100%;font-size:9.1px;color:#cbd5e1;line-height:1.32;"><strong>(3pc):</strong> ' + esc(sDef.threePiece.desc) + ' &bull; <strong>(5pc):</strong> ' + esc(sDef.fivePiece.desc) + '</div>') : '');

        insp.insertBefore(actBar, insp.firstChild.nextSibling || null);

        var eqTopBtn = document.getElementById('v100-insp-equip-top-btn');
        if (eqTopBtn && bagItem) {
          eqTopBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            if (typeof ss.equipInventoryItemOutOfCombat === 'function') {
              var r = ss.equipInventoryItemOutOfCombat(bagItem.itemId || bagItem.id, w && w.inCombat);
              if (r && r.ok !== false) {
                if (w && typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
                if (w && typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
                showToast('Equipped [' + scrubRawInstanceCodes(bagItem.itemName || bagItem.name) + ']!');
                /* Trigger Gear Drawer refresh */
                var tabB = document.getElementById('gd-tab-bag-btn');
                if (tabB) tabB.click();
              }
            }
          });
        }
        var sealBtn = document.getElementById('v100-insp-seal-btn');
        if (sealBtn) {
          sealBtn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var sr = upgradeDungeonPurpleWithSovereignSeal(ss, allFind.itemId || allFind.id, w && w.inCombat);
            if (sr.ok) {
              showToast('Sovereign Tempering Seal invoked: [' + scrubRawInstanceCodes(sr.item.name) + '] ascended to Legendary Gold!');
              var tabB = document.getElementById('gd-tab-bag-btn');
              if (tabB) tabB.click();
            } else {
              showToast(sr.reason);
            }
          });
        }
      }
    }

    /* 6D. Add Clear 3-Way Breakdown Caption ("Base + Equipped Items + Set Bonus") to #v100-char-stats-panel! */
    var statsPanel = document.getElementById('v100-char-stats-panel');
    if (statsPanel) {
      var sum = computeActiveHeroSetSummary(ss, cid);
      var explain = document.getElementById('v100-step10c-stat-explain');
      if (!explain) {
        explain = document.createElement('div');
        explain.id = 'v100-step10c-stat-explain';
        explain.style.cssText = 'font-size:9px;color:#cbd5e1;background:rgba(15,23,42,0.86);border:1px solid rgba(125,211,252,0.32);border-radius:7px;padding:4px 8px;margin-top:2px;';
        statsPanel.appendChild(explain);
      }
      var setLine = sum.bestSet
        ? ('Active Set: <strong style="color:#fde047;">' + esc(sum.bestSet.displayName) + ' (' + sum.bestCount + '/5)</strong>' +
           (sum.has3pc ? (' &rarr; <span style="color:#4ade80;">+' + sum.bonusAtk + ' Pwr, +' + sum.bonusDef + ' Armor, +' + sum.bonusHp + ' HP</span>') : ' (Equip 3/5 pieces to activate Set Bonus)'))
        : 'Active Set: <span style="color:#94a3b8;">0/5 Set Pieces</span> (Green <strong>+Bonus</strong> above comes from individual equipped weapon/armor stats)';
      var sealLine = ' &bull; Sovereign Seals: <strong style="color:#c084fc;">' + (p.sovereignTemperingSeals || 0) + '</strong>';
      var fullExplain = setLine + sealLine;
      if (explain.innerHTML !== fullExplain) explain.innerHTML = fullExplain;
    }
  }

  function bootStep10cGearSets52() {
    registerAll52SetsInEngine();
    scrubOpenWorldEntranceNames();
    installEconomyAndSaveStoreHooks();

    /* Override Hybrid's 12-set Set Collection modal opener with our 52-Set Codex modal! */
    if (root.LFGHybridEso) {
      root.LFGHybridEso.openRelicCodexModal = render52SetRelicCodexModal;
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var inspRow = t.closest('[data-inspectbag], [data-inspectid]');
        if (inspRow) {
          s10c.lastInspectedItemId = inspRow.getAttribute('data-inspectbag') || inspRow.getAttribute('data-inspectid') || '';
          setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 25);
        }
        if (t.closest('#v100-card-open-codex, #v100-gear-codex-quickcard, #v100-gd-open-codex-btn, [data-tomechap="CODEX"], #v100-hub-codex-tile')) {
          setTimeout(render52SetRelicCodexModal, 20);
        }
      }, true);
    }

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v100Step10cRenderHooked) {
      GWM.prototype.__v100Step10cRenderHooked = true;
      var prevRf = GWM.prototype.renderFrame;
      var lastCheck = 0;
      GWM.prototype.renderFrame = function () {
        var out = prevRf.apply(this, arguments);
         var now = Date.now();
 if (now - lastCheck >= 220) {
 lastCheck = now;
 if (!s10c.__entrancesScrubbedOnce) {
   s10c.__entrancesScrubbedOnce = true;
   scrubOpenWorldEntranceNames();
 }
 var gdEl = typeof document !== 'undefined' ? document.getElementById('gear-drawer') : null;
 if (gdEl && gdEl.classList.contains('open')) {
   var eqBox = document.getElementById('gd-equipped-slots');
   var bgBox = document.getElementById('gd-bag-list');
   var inBox = document.getElementById('gd-inspector-card');
   var armSig = [
     s10c.lastInspectedItemId || '',
     eqBox ? eqBox.children.length : 0,
     bgBox ? bgBox.children.length : 0,
     inBox ? (inBox.textContent || '').slice(0, 64) : ''
   ].join('|');
   if (armSig !== s10c.__lastArmoryDomSig) {
     s10c.__lastArmoryDomSig = armSig;
     enhanceArmoryInspectorStatsAndPlainEnglish();
   }
 }
          /* Scrub any raw D-12 / C-01 / GT-01 text on #context-action-pill or #compass-track-inner */
          if (typeof document !== 'undefined') {
            ['context-action-pill', 'compass-track-inner', 'focused-quest-pill'].forEach(function (id) {
              var el = document.getElementById(id);
              if (el && /\b(?:D|C|GT)-\d{1,2}\b/.test(el.textContent || '')) {
                el.textContent = scrubRawInstanceCodes(el.textContent);
              }
            });
          }
        }
        return out;
      };
    }
  }

  root.LFGGearSets52 = {
    version: '1.1.2-STEP11C',
    ALL_52_ROLE_SETS: ALL_52_ROLE_SETS,
    SETS_52_MAP: SETS_52_MAP,
    CLEAN_PLACE_NAMES: CLEAN_PLACE_NAMES,
    state: s10c,
    scrubRawInstanceCodes: scrubRawInstanceCodes,
    formatItemEffectiveLevelLabel: formatItemEffectiveLevelLabel,
    computeAstralTierMultiplier: computeAstralTierMultiplier,
    computeActiveHeroSetSummary: computeActiveHeroSetSummary,
    getCurrentMondayUtcWeekKey: getCurrentMondayUtcWeekKey,
    getNextMondayResetCountdownText: getNextMondayResetCountdownText,
    rollOverlandDropForActiveClass: rollOverlandDropForActiveClass,
    rollBossInstanceLootForActiveClass: rollBossInstanceLootForActiveClass,
    upgradeDungeonPurpleWithSovereignSeal: upgradeDungeonPurpleWithSovereignSeal,
    render52SetRelicCodexModal: render52SetRelicCodexModal
  };

  registerAll52SetsInEngine();
  installEconomyAndSaveStoreHooks();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootStep10cGearSets52, 95);
      });
    } else {
      setTimeout(bootStep10cGearSets52, 95);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
