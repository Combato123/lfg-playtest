/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STEP 10D: 18 REGIONAL CITY ESTATES (3 TIERS
 * PER CITY X 6 CITIES), PHYSICAL CITY ESTATE PORTALS, BESPOKE 3-TIER 3D HALLS
 * & VISTAS, HOME-ONLY 2-ROW SIMPLE 4-BUTTON DECOR STUDIO & 1:1 SHOP PREVIEWS
 * File: lfg_estates_18_v100.js
 * Architecture: Crash-Safe Modular Overlay (PB-GAME-POLISH-001, DEC-007, DEC-120)
 *
 * Implements All Step 10D Directives (Video Feedback 09):
 * 1. 18 Regional City Estates (3 Tiers x 6 Cities = 18 Total):
 *    - Tier 1: 6 Gold Starter Quarters (40 Prop Cap, Earned via Gold; First
 *      Starter Quarter Free with Sovereign Charter Writ + 100 Housewarming Schm!)
 *    - Tier 2: 6 Earned Luxury Manors (65 Prop Cap, Earned via Gold + Hero Lv.20+)
 *    - Tier 3: 6 Store/Writ-Only Sovereign Crown Palaces (95 Prop Cap, Cosmetic
 *      Schmeckle Commission or Signed Charter WRIT -- Zero P2W!)
 *    - Matching painted architectural preview thumbnails on every Estate Card,
 *      3 physical 3D City Estate Doors inside each of the 6 Capital Sanctuaries
 *      with [F] proximity entry prompts, and bespoke 3-tier 3D interiors & vistas
 *      scaled by tier radius (15.8m Starter -> 20.4m Manor -> 26.8m Crown Palace).
 * 2. Clutter-Free HOME-Only 2-Row Simple Decor Studio:
 *    - Blocks Decor Studio outside HOME (auto-offers 1-tap travel into your
 *      Primary Estate when clicked from Overland or Emporium [Try on 3D Floor]).
 *    - Replaces the 15+ button wall with a clean 2-Row Simple Bar:
 *        * Row 1: Visual Owned Decor Picture Strip ([+ Place] / Ghost status)
 *        * Row 2: [Rotate +45] | [Store] | [Advanced Tools v] | [Done]
 *          (plus [Commission Preview] pill whenever a ghost preview is active!)
 *      Tapping [Advanced Tools v] expands/collapses Y-Lift, Scale, Dyes, Sky
 *      Moods, Undo, Placed List, and Everyday/Festival Blueprints cleanly.
 * 3. Direct 2.8m Hero-Front Prop Spawning, 1:1 furnId Thumbnails & Scroll Fix:
 *    - Spawns placed and ghost-previewed props 2.8m directly in front of your
 *      hero along camera/hero facing (clamped safely inside active tier radius).
 *    - Guarantees 1:1 furnId thumbnail matching across Emporium & Owned Strip
 *      (invalidating any stale pre-Stage-4 fallback cache entries), syncs
 *      [Commission Preview] solidification cleanly, and removes nested scroll
 *      dead-zones inside #estate-modal and #emporium-modal.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_ESTATES_18_V100_APPLIED__) return;
  root.__LFG_ESTATES_18_V100_APPLIED__ = true;

  var s10d = {
    world: null,
    saveStore: null,
    renderer3d: null,
    cityFilter: 'ALL', /* 'ALL' or regionId */
    tierFilter: 'ALL', /* 'ALL' | 'STARTER' | 'MANOR' | 'PALACE' */
    previewCardCache: {},
    nearCityDoor: null,
    builtCityDoorsRegion: null,
    simpleBarMounted: false,
    advExpanded: false
  };

  /* ==========================================================================
   * 1. CANONICAL 18 REGIONAL CITY ESTATES CATALOG (3 PER CITY X 6 CITIES)
   * ========================================================================== */
  var ESTATES_18_CATALOG = [
    /* --- CITY 1: ASHENHOLD (REG_01_ASHENHOLD_BASIN) --- */
    {
      estateId: 'EST_01_STARTER_QUARTERS',
      legacyAlias: 'ESTATE_01_ASHENHOLD_MANOR',
      regionId: 'REG_01_ASHENHOLD_BASIN',
      cityId: 'CITY_01_ASHENHOLD',
      cityName: 'Ashenhold',
      tier: 'STARTER',
      tierLabel: 'Starter Quarter',
      propCap: 40,
      hallRadius: 16.0,
      goldCost: 1200,
      minLevel: 1,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: -10.8, z: -7.8 },
      palette: ['#1e3a8a', '#d4af37', '#334155'],
      name: 'Ashenhold Belfry Watch-Quarters',
      boonName: 'First-Bell Hearth Rest (+25% Rested XP)',
      vistaDesc: 'Sunlit ashlar cloister room overlooking the First-Bell Cathedral nave and wrought-iron hearth.'
    },
    {
      estateId: 'EST_01_LUXURY_MANOR',
      regionId: 'REG_01_ASHENHOLD_BASIN',
      cityId: 'CITY_01_ASHENHOLD',
      cityName: 'Ashenhold',
      tier: 'MANOR',
      tierLabel: 'Earned Luxury Manor',
      propCap: 65,
      hallRadius: 20.4,
      goldCost: 6500,
      minLevel: 18,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: 10.8, z: -7.8 },
      palette: ['#1d4ed8', '#facc15', '#475569'],
      name: 'Highward Cloister Noble Manor',
      boonName: 'Highward Sanctuary Rest (+25% Rested XP)',
      vistaDesc: 'Three-wing Gothic limestone manor with stained-glass lancets, armory court, and World-Tree garden.'
    },
    {
      estateId: 'EST_01_SOVEREIGN_PALACE',
      regionId: 'REG_01_ASHENHOLD_BASIN',
      cityId: 'CITY_01_ASHENHOLD',
      cityName: 'Ashenhold',
      tier: 'PALACE',
      tierLabel: 'Sovereign Crown Palace',
      propCap: 95,
      hallRadius: 26.6,
      goldCost: 0,
      minLevel: 1,
      schmeckleCost: 1400,
      writOnly: true,
      doorPos: { x: -14.2, z: 2.2 },
      palette: ['#1e1b4b', '#fde047', '#991b1b'],
      name: 'First-Bell Sovereign Cathedral Palace',
      boonName: 'Sovereign First-Bell Resonance (Cosmetic Prestige)',
      vistaDesc: 'Monumental sky-bridge basilica citadel with twin gilded bell-towers, rose-window apse, and floating sky-anchor vista.'
    },

    /* --- CITY 2: QADIRA (REG_02_QADIRAN_GLASS_WASTES) --- */
    {
      estateId: 'EST_02_STARTER_QUARTERS',
      legacyAlias: 'ESTATE_02_QADIRA_RIAD',
      regionId: 'REG_02_QADIRAN_GLASS_WASTES',
      cityId: 'CITY_02_QADIRA',
      cityName: 'Qadira',
      tier: 'STARTER',
      tierLabel: 'Starter Quarter',
      propCap: 40,
      hallRadius: 16.0,
      goldCost: 1500,
      minLevel: 1,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: -10.8, z: -7.8 },
      palette: ['#78350f', '#f59e0b', '#0891b2'],
      name: 'Qadira Caravanserai Oasis Alcove',
      boonName: 'Oasis Qanat Shade (+25% Rested XP)',
      vistaDesc: 'Warm sandstone travelers courtyard shaded by woven saffron awnings and a cool qanat water basin.'
    },
    {
      estateId: 'EST_02_LUXURY_MANOR',
      regionId: 'REG_02_QADIRAN_GLASS_WASTES',
      cityId: 'CITY_02_QADIRA',
      cityName: 'Qadira',
      tier: 'MANOR',
      tierLabel: 'Earned Luxury Manor',
      propCap: 65,
      hallRadius: 20.4,
      goldCost: 7200,
      minLevel: 20,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: 10.8, z: -7.8 },
      palette: ['#b45309', '#fbbf24', '#06b6d4'],
      name: 'Sun-Spire Smoked-Copper Riad',
      boonName: 'Solar Merchant Grace (+25% Rested XP)',
      vistaDesc: 'Three-dome Qadiran merchant riad featuring a turquoise reflecting pool, date-palms, and mosaic arcades.'
    },
    {
      estateId: 'EST_02_SOVEREIGN_PALACE',
      regionId: 'REG_02_QADIRAN_GLASS_WASTES',
      cityId: 'CITY_02_QADIRA',
      cityName: 'Qadira',
      tier: 'PALACE',
      tierLabel: 'Sovereign Crown Palace',
      propCap: 95,
      hallRadius: 26.6,
      goldCost: 0,
      minLevel: 1,
      schmeckleCost: 1450,
      writOnly: true,
      doorPos: { x: -14.2, z: 2.2 },
      palette: ['#451a03', '#fde047', '#0284c7'],
      name: 'Grand Astrolabe Mirage-Sultan Palace',
      boonName: 'Celestial Astrolabe Prestige (Cosmetic Prestige)',
      vistaDesc: 'Expansive golden-sandstone mirage palace crowned by a turning overhead solar astrolabe, cascading oasis terraces, and five copper domes.'
    },

    /* --- CITY 3: KURGAN RING (REG_03_STEPPE_SALT_HIGHLANDS) --- */
    {
      estateId: 'EST_03_STARTER_QUARTERS',
      legacyAlias: 'ESTATE_03_KURGAN_HALL',
      regionId: 'REG_03_STEPPE_SALT_HIGHLANDS',
      cityId: 'CITY_03_KURGAN_RING',
      cityName: 'Kurgan Ring',
      tier: 'STARTER',
      tierLabel: 'Starter Quarter',
      propCap: 40,
      hallRadius: 16.0,
      goldCost: 1600,
      minLevel: 1,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: -10.8, z: -7.8 },
      palette: ['#1e293b', '#38bdf8', '#a3e635'],
      name: 'Kurgan Outrider Timber Lodge',
      boonName: 'Steppe Hearth Wind-Shelter (+25% Rested XP)',
      vistaDesc: 'Sturdy Nordic timber-and-slate lodge warmed by a salt-stone firepit overlooking the highlands.'
    },
    {
      estateId: 'EST_03_LUXURY_MANOR',
      regionId: 'REG_03_STEPPE_SALT_HIGHLANDS',
      cityId: 'CITY_03_KURGAN_RING',
      cityName: 'Kurgan Ring',
      tier: 'MANOR',
      tierLabel: 'Earned Luxury Manor',
      propCap: 65,
      hallRadius: 20.4,
      goldCost: 7800,
      minLevel: 22,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: 10.8, z: -7.8 },
      palette: ['#0f172a', '#7dd3fc', '#eab308'],
      name: 'Thunder-Crag Chieftain Great Hall',
      boonName: 'Ward-Salt Bastion Rest (+25% Rested XP)',
      vistaDesc: 'Dragon-prow A-frame longhouse encircled by crackling fulgurite lightning spires and standing Ward-Salt monoliths.'
    },
    {
      estateId: 'EST_03_SOVEREIGN_PALACE',
      regionId: 'REG_03_STEPPE_SALT_HIGHLANDS',
      cityId: 'CITY_03_KURGAN_RING',
      cityName: 'Kurgan Ring',
      tier: 'PALACE',
      tierLabel: 'Sovereign Crown Palace',
      propCap: 95,
      hallRadius: 26.6,
      goldCost: 0,
      minLevel: 1,
      schmeckleCost: 1450,
      writOnly: true,
      doorPos: { x: -14.2, z: 2.2 },
      palette: ['#0c4a6e', '#fde047', '#38bdf8'],
      name: 'Sky-Sovereign Fulgurite Storm-Citadel',
      boonName: 'Tempest Crown Prestige (Cosmetic Prestige)',
      vistaDesc: 'High-altitude crag citadel ringed by levitating fulgurite storm-rings, twin dragon-prow halls, and panoramic salt-plateau vistas.'
    },

    /* --- CITY 4: REEDHAVEN (REG_04_REED_FEN_LOWLANDS) --- */
    {
      estateId: 'EST_04_STARTER_QUARTERS',
      legacyAlias: 'ESTATE_04_REEDHAVEN_ZIGGURAT',
      regionId: 'REG_04_REED_FEN_LOWLANDS',
      cityId: 'CITY_04_REEDHAVEN',
      cityName: 'Reedhaven',
      tier: 'STARTER',
      tierLabel: 'Starter Quarter',
      propCap: 40,
      hallRadius: 16.0,
      goldCost: 1750,
      minLevel: 1,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: -10.8, z: -7.8 },
      palette: ['#064e3b', '#34d399', '#b45309'],
      name: 'Reedhaven Lantern-Canal Cottage',
      boonName: 'Living-Root Calm (+25% Rested XP)',
      vistaDesc: 'Moss-stone artisan dwelling lit by bioluminescent marsh lanterns beside a gentle Songsmith canal.'
    },
    {
      estateId: 'EST_04_LUXURY_MANOR',
      regionId: 'REG_04_REED_FEN_LOWLANDS',
      cityId: 'CITY_04_REEDHAVEN',
      cityName: 'Reedhaven',
      tier: 'MANOR',
      tierLabel: 'Earned Luxury Manor',
      propCap: 65,
      hallRadius: 20.4,
      goldCost: 8400,
      minLevel: 26,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: 10.8, z: -7.8 },
      palette: ['#065f46', '#10b981', '#d97706'],
      name: 'Songsmith Living-Iron Conservatory',
      boonName: 'Songsmith Foundry Rest (+25% Rested XP)',
      vistaDesc: 'Stepped jade-and-bronze ziggurat estate with twin glowing canals, bridges, and a turning foundry waterwheel.'
    },
    {
      estateId: 'EST_04_SOVEREIGN_PALACE',
      regionId: 'REG_04_REED_FEN_LOWLANDS',
      cityId: 'CITY_04_REEDHAVEN',
      cityName: 'Reedhaven',
      tier: 'PALACE',
      tierLabel: 'Sovereign Crown Palace',
      propCap: 95,
      hallRadius: 26.6,
      goldCost: 0,
      minLevel: 1,
      schmeckleCost: 1500,
      writOnly: true,
      doorPos: { x: -14.2, z: 2.2 },
      palette: ['#022c22', '#fde047', '#34d399'],
      name: 'World-Root Sovereign Ziggurat Sanctuary',
      boonName: 'World-Tree Crown Prestige (Cosmetic Prestige)',
      vistaDesc: 'Colossal golden-bough World-Tree canopy rising above a 5-tier jade ziggurat, emerald waterfalls, and glowing lotus waterways.'
    },

    /* --- CITY 5: FROSTBRIDGE (REG_05_FJORD_SUN_PASS) --- */
    {
      estateId: 'EST_05_STARTER_QUARTERS',
      legacyAlias: 'ESTATE_05_FROSTBRIDGE_KEEP',
      regionId: 'REG_05_FJORD_SUN_PASS',
      cityId: 'CITY_05_FROSTBRIDGE',
      cityName: 'Frostbridge',
      tier: 'STARTER',
      tierLabel: 'Starter Quarter',
      propCap: 40,
      hallRadius: 16.0,
      goldCost: 1900,
      minLevel: 1,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: -10.8, z: -7.8 },
      palette: ['#1e3a8a', '#bae6fd', '#94a3b8'],
      name: 'Frostbridge Hearth-Guard Quarters',
      boonName: 'Rime-Hearth Warmth (+25% Rested XP)',
      vistaDesc: 'Carved basalt watch-chamber warmed by roaring iron braziers beneath frosted Fjord timbers.'
    },
    {
      estateId: 'EST_05_LUXURY_MANOR',
      regionId: 'REG_05_FJORD_SUN_PASS',
      cityId: 'CITY_05_FROSTBRIDGE',
      cityName: 'Frostbridge',
      tier: 'MANOR',
      tierLabel: 'Earned Luxury Manor',
      propCap: 65,
      hallRadius: 20.4,
      goldCost: 9200,
      minLevel: 32,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: 10.8, z: -7.8 },
      palette: ['#172554', '#7dd3fc', '#c084fc'],
      name: 'Rime-Steel Jarl Bastion Keep',
      boonName: 'Sun-Pass Bastion Rest (+25% Rested XP)',
      vistaDesc: 'Crenellated Fjord keep flanked by twin ice-spire watchtowers, crystalline rime clusters, and shimmering aurora ribbons.'
    },
    {
      estateId: 'EST_05_SOVEREIGN_PALACE',
      regionId: 'REG_05_FJORD_SUN_PASS',
      cityId: 'CITY_05_FROSTBRIDGE',
      cityName: 'Frostbridge',
      tier: 'PALACE',
      tierLabel: 'Sovereign Crown Palace',
      propCap: 95,
      hallRadius: 26.6,
      goldCost: 0,
      minLevel: 1,
      schmeckleCost: 1500,
      writOnly: true,
      doorPos: { x: -14.2, z: 2.2 },
      palette: ['#0f172a', '#fde047', '#38bdf8'],
      name: 'Aurora Crown Glacial Sky-Palace',
      boonName: 'Aurora Sovereign Prestige (Cosmetic Prestige)',
      vistaDesc: 'Majestic glacier-crest palace crowned with soaring diamond ice-arches, triple borealis sky-curtains, and gilded Jotun halls.'
    },

    /* --- CITY 6: THALASSA (REG_06_TIDAL_HARBOR_REACH) --- */
    {
      estateId: 'EST_06_STARTER_QUARTERS',
      legacyAlias: 'ESTATE_06_THALASSA_VILLA',
      regionId: 'REG_06_TIDAL_HARBOR_REACH',
      cityId: 'CITY_06_THALASSA',
      cityName: 'Thalassa',
      tier: 'STARTER',
      tierLabel: 'Starter Quarter',
      propCap: 40,
      hallRadius: 16.0,
      goldCost: 2000,
      minLevel: 1,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: -10.8, z: -7.8 },
      palette: ['#155e75', '#2dd4bf', '#f8fafc'],
      name: 'Thalassa Harbor-Watch Berth',
      boonName: 'Sea-Breeze Rest (+25% Rested XP)',
      vistaDesc: 'Whitewashed limestone harbor terrace with brass ship-lanterns and open turquoise sea air.'
    },
    {
      estateId: 'EST_06_LUXURY_MANOR',
      regionId: 'REG_06_TIDAL_HARBOR_REACH',
      cityId: 'CITY_06_THALASSA',
      cityName: 'Thalassa',
      tier: 'MANOR',
      tierLabel: 'Earned Luxury Manor',
      propCap: 65,
      hallRadius: 20.4,
      goldCost: 9800,
      minLevel: 38,
      schmeckleCost: 0,
      writOnly: false,
      doorPos: { x: 10.8, z: -7.8 },
      palette: ['#0f766e', '#5eead4', '#fde047'],
      name: 'Cliffside Belvedere Sea-Villa',
      boonName: 'Admiralty Villa Rest (+25% Rested XP)',
      vistaDesc: 'Teal-domed marble rotunda villa surrounded by turquoise harbor cove waters and a brass lighthouse beacon.'
    },
    {
      estateId: 'EST_06_SOVEREIGN_PALACE',
      regionId: 'REG_06_TIDAL_HARBOR_REACH',
      cityId: 'CITY_06_THALASSA',
      cityName: 'Thalassa',
      tier: 'PALACE',
      tierLabel: 'Sovereign Crown Palace',
      propCap: 95,
      hallRadius: 26.6,
      goldCost: 0,
      minLevel: 1,
      schmeckleCost: 1550,
      writOnly: true,
      doorPos: { x: -14.2, z: 2.2 },
      palette: ['#083344', '#fde047', '#2dd4bf'],
      name: 'Thalassa Sea-King Pearl Acropolis',
      boonName: 'Tidal Sovereign Prestige (Cosmetic Prestige)',
      vistaDesc: 'Grand island acropolis palace ringed by turquoise lagoon waterfalls, twin gilded lighthouses, and a monumental pearl-marble colonnade.'
    }
  ];

  var ESTATES_18_BY_ID = {};
  ESTATES_18_CATALOG.forEach(function (e) {
    ESTATES_18_BY_ID[e.estateId] = e;
    if (e.legacyAlias) ESTATES_18_BY_ID[e.legacyAlias] = e;
  });

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function resolveWorld() {
    if (s10d.world) return s10d.world;
    var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
    var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
    var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    s10d.world = c1 || c2 || c3 || c4 || null;
    if (s10d.world && s10d.world.saveStore && !s10d.saveStore) {
      s10d.saveStore = s10d.world.saveStore;
    }
    return s10d.world;
  }

  function resolveSaveStore() {
    if (s10d.saveStore) return s10d.saveStore;
    var w = resolveWorld();
    if (w && w.saveStore) {
      s10d.saveStore = w.saveStore;
      return s10d.saveStore;
    }
    var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
    s10d.saveStore = s1 || null;
    return s10d.saveStore;
  }

  function showToast(msg) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  function ensureEstatesProfileState(ss) {
    if (!ss || !ss.profile) return null;
    var p = ss.profile;
    if (!p.estates || typeof p.estates !== 'object') {
      p.estates = { sovereignCharterWritAvailable: true, unlockedEstates: {}, primarySeatEstateId: '' };
    }
    if (!p.estates.unlockedEstates || typeof p.estates.unlockedEstates !== 'object') {
      p.estates.unlockedEstates = {};
    }
    /* Migrate any legacy 6-estate unlocks forward seamlessly so existing saves keep 100% ownership! */
    Object.keys(p.estates.unlockedEstates).forEach(function (k) {
      var mapped = ESTATES_18_BY_ID[k];
      if (mapped && !p.estates.unlockedEstates[mapped.estateId]) {
        p.estates.unlockedEstates[mapped.estateId] = p.estates.unlockedEstates[k];
      }
    });
    if (p.estates.primarySeatEstateId && ESTATES_18_BY_ID[p.estates.primarySeatEstateId]) {
      p.estates.primarySeatEstateId = ESTATES_18_BY_ID[p.estates.primarySeatEstateId].estateId;
    }
    return p.estates;
  }

  function register18EstatesInEngineAtlas() {
    var Eng = root.LFGEngine;
    if (!Eng) return;
    if (!Eng.WORLD_ATLAS_V070) Eng.WORLD_ATLAS_V070 = { regions: {}, charterEstates: {} };
    if (!Eng.WORLD_ATLAS_V070.charterEstates) Eng.WORLD_ATLAS_V070.charterEstates = {};
    ESTATES_18_CATALOG.forEach(function (ed) {
      Eng.WORLD_ATLAS_V070.charterEstates[ed.estateId] = ed;
      if (ed.legacyAlias && !Eng.WORLD_ATLAS_V070.charterEstates[ed.legacyAlias]) {
        Eng.WORLD_ATLAS_V070.charterEstates[ed.legacyAlias] = ed;
      }
    });
  }

  function getActiveEstateSpec(world, ss) {
    var inst = (world && world.zone === 'HOME' && world.currentInstanceId) || '';
    if (inst && ESTATES_18_BY_ID[inst]) return ESTATES_18_BY_ID[inst];
    var est = ensureEstatesProfileState(ss);
    if (est && est.primarySeatEstateId && ESTATES_18_BY_ID[est.primarySeatEstateId]) {
      return ESTATES_18_BY_ID[est.primarySeatEstateId];
    }
    return ESTATES_18_CATALOG[0];
  }

  function getActiveEstatePropCap(world, ss) {
    var spec = getActiveEstateSpec(world, ss);
    return (spec && spec.propCap) || 40;
  }

  /* ==========================================================================
   * 2. PAINTED ARCHITECTURAL PREVIEW THUMBNAILS FOR ALL 18 ESTATES
   * ========================================================================== */
  function getEstateArchitecturalThumbUrl(ed) {
    if (!ed || typeof document === 'undefined') return '';
    if (s10d.previewCardCache[ed.estateId]) return s10d.previewCardCache[ed.estateId];

    var cv = document.createElement('canvas');
    cv.width = 220; cv.height = 112;
    var g = cv.getContext('2d');
    if (!g) return '';

    var pal = ed.palette || ['#1e3a8a', '#facc15', '#334155'];
    var sky = g.createLinearGradient(0, 0, 0, 112);
    sky.addColorStop(0, pal[0]);
    sky.addColorStop(0.68, '#141126');
    sky.addColorStop(1, '#090814');
    g.fillStyle = sky;
    g.fillRect(0, 0, 220, 112);

    /* Distant Vista Sun / Moon / Aurora Glow */
    var sun = g.createRadialGradient(110, 36, 4, 110, 36, 56);
    sun.addColorStop(0, pal[1] + 'aa');
    sun.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sun;
    g.fillRect(0, 0, 220, 90);

    /* Courtyard Terrace Floor */
    g.fillStyle = pal[2];
    g.fillRect(0, 82, 220, 30);
    g.strokeStyle = pal[1];
    g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(0, 82); g.lineTo(220, 82); g.stroke();

    /* Distinct Silhouette by Tier (Starter = Cozy Single Wing, Manor = 3-Wing Hall, Crown Palace = Grand Citadel + Twin Spires!) */
    g.fillStyle = '#1e1b34';
    g.strokeStyle = pal[1];
    g.lineWidth = 1.8;

    if (ed.tier === 'STARTER') {
      g.fillRect(72, 46, 76, 36);
      g.strokeRect(72, 46, 76, 36);
      g.beginPath(); g.moveTo(66, 46); g.lineTo(110, 24); g.lineTo(154, 46); g.closePath();
      g.fill(); g.stroke();
      g.fillStyle = pal[1];
      g.fillRect(103, 62, 14, 20);
    } else if (ed.tier === 'MANOR') {
      g.fillRect(42, 52, 136, 30);
      g.strokeRect(42, 52, 136, 30);
      g.fillRect(76, 36, 68, 46);
      g.strokeRect(76, 36, 68, 46);
      g.beginPath(); g.arc(110, 36, 22, Math.PI, 0); g.fill(); g.stroke();
      g.fillStyle = pal[1];
      g.fillRect(102, 58, 16, 24);
      g.fillRect(54, 62, 10, 12);
      g.fillRect(156, 62, 10, 12);
    } else {
      /* Sovereign Crown Palace: Monumental 5-spire / grand dome silhouette + crown star */
      g.fillRect(24, 50, 172, 32);
      g.strokeRect(24, 50, 172, 32);
      g.fillRect(64, 30, 92, 52);
      g.strokeRect(64, 30, 92, 52);
      /* Twin flanking cathedral/palace towers */
      g.fillRect(32, 26, 20, 56); g.strokeRect(32, 26, 20, 56);
      g.fillRect(168, 26, 20, 56); g.strokeRect(168, 26, 20, 56);
      g.beginPath(); g.moveTo(30, 26); g.lineTo(42, 10); g.lineTo(54, 26); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(166, 26); g.lineTo(178, 10); g.lineTo(190, 26); g.closePath(); g.fill(); g.stroke();
      /* Grand center dome + golden crown beacon */
      g.beginPath(); g.arc(110, 30, 26, Math.PI, 0); g.fill(); g.stroke();
      g.fillStyle = '#fde047';
      g.beginPath(); g.arc(110, 11, 4.5, 0, Math.PI * 2); g.fill();
      g.fillRect(101, 54, 18, 28);
    }

    var url = cv.toDataURL('image/png');
    s10d.previewCardCache[ed.estateId] = url;
    return url;
  }

  /* ==========================================================================
   * 3. UNLOCK, ENTER & MANAGE ALL 18 REGIONAL CITY ESTATES + WRIT SUPPORT
   * ========================================================================== */
  function unlock18RegionalEstate(estateId, inCombat) {
    if (inCombat) return { ok: false, reason: 'Finish active combat before claiming a City Estate.' };
    var ss = resolveSaveStore();
    var ed = ESTATES_18_BY_ID[estateId];
    if (!ss || !ss.profile || !ed) return { ok: false, reason: 'Estate charter not found.' };
    var est = ensureEstatesProfileState(ss);
    var p = ss.profile;

    if (est.unlockedEstates[ed.estateId]) {
      return { ok: true, alreadyUnlocked: true, estate: ed };
    }

    var cid = p.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
    var heroLv = Math.max(1, Number(cp && cp.level) || 1);
    var housewarming = false;

    if (ed.tier === 'PALACE' || ed.writOnly) {
      /* Store / Signed Charter Writ Only Sovereign Crown Palace! */
      var haveSchm = Math.floor(Number(p.schmeckles) || 0);
      if (haveSchm < ed.schmeckleCost) {
        return {
          ok: false,
          needSchmeckles: true,
          reason: ed.name + ' is a Store/Writ-Only Sovereign Crown Palace (' + ed.schmeckleCost + ' Schmeckles or a Signed Charter WRIT). You have ' + haveSchm + ' Schmeckles.'
        };
      }
      p.schmeckles = haveSchm - ed.schmeckleCost;
    } else if (ed.tier === 'STARTER' && est.sovereignCharterWritAvailable) {
      /* First Starter Quarter in ANY of the 6 Cities can be claimed FREE with your Starter Charter Writ (+100 Housewarming Schmeckles)! */
      est.sovereignCharterWritAvailable = false;
      p.schmeckles = (Number(p.schmeckles) || 0) + 100;
      housewarming = true;
    } else {
      if (heroLv < (ed.minLevel || 1)) {
        return { ok: false, reason: ed.name + ' requires Hero Lv. ' + ed.minLevel + '+ (currently Lv. ' + heroLv + ').' };
      }
      var haveGold = Math.floor(Number(p.gold) || 0);
      if (haveGold < ed.goldCost) {
        return { ok: false, reason: 'Requires ' + ed.goldCost.toLocaleString() + 'g to purchase ' + ed.name + ' (you have ' + haveGold.toLocaleString() + 'g).' };
      }
      p.gold = haveGold - ed.goldCost;
    }

    est.unlockedEstates[ed.estateId] = {
      estateId: ed.estateId,
      unlockedAtMs: Date.now(),
      unlockedWings: ed.tier === 'PALACE' ? ['HALL', 'FORGE_COURT', 'TROPHY_SANCTUM'] : ['HALL', 'FORGE_COURT']
    };
    if (!est.primarySeatEstateId) {
      est.primarySeatEstateId = ed.estateId;
    }
    ss.save();
    return { ok: true, estate: ed, housewarmingGranted: housewarming };
  }

  function enter3dEstateInstance(estateId) {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var ed = ESTATES_18_BY_ID[estateId];
    if (!w || !ss || !ss.profile || !ed) return false;
    if (w.inCombat) {
      showToast('Finish active combat before entering your 3D Estate!');
      return false;
    }
    var est = ensureEstatesProfileState(ss);
    if (!est.unlockedEstates[ed.estateId]) {
      showToast('Unlock ' + ed.name + ' first in the Estates Charter menu!');
      return false;
    }

    /* Close any open modals/drawers cleanly */
    if (typeof document !== 'undefined') {
      ['estate-modal', 'emporium-modal', 'settings-modal'].forEach(function (mid) {
        var m = document.getElementById(mid);
        if (m) m.classList.remove('active');
      });
      var dr = document.getElementById('hud-menu-drawer');
      if (dr) dr.classList.remove('open');
      var pg = document.getElementById('pregame-start-screen');
      if (pg && !pg.classList.contains('hidden')) {
        var cont = document.getElementById('pg-continue-btn');
        if (cont) cont.click();
      }
    }

    w.currentRegionId = ed.regionId;
    w.zone = 'HOME';
    w.currentInstanceId = ed.estateId;
    w.enemies = [];
    w.inCombat = false;

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var entryZ = Math.min(12.2, ed.hallRadius * 0.44);
    if (lh) {
      lh.activeMountId = null;
      lh.x = 0; lh.z = entryZ;
      lh.prevX = 0; lh.prevZ = entryZ;
      lh.yaw = Math.PI; lh.prevYaw = Math.PI;
    }

    var p2Mgr = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.worldMgr;
    if (p2Mgr) {
      p2Mgr.estateThemeRegionId = ed.regionId;
      p2Mgr.activeEstateSpec = ed;
    }
    if (w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
      w.callbacks.onZoneChange('HOME');
    } else if (p2Mgr && p2Mgr.lastWorldGroup && p2Mgr.lastScene) {
      p2Mgr.buildZone(p2Mgr.lastWorldGroup, p2Mgr.lastScene, 'HOME');
    }

    showToast('Entered ' + ed.name + ' (' + ed.cityName + ' ' + ed.tierLabel + ' -- ' + ed.propCap + ' Decor Cap)!');
    return true;
  }

  /* ==========================================================================
   * 4. SCROLLABLE 18-ESTATE GALLERY MODAL UI (ZERO SCROLL DEAD-ZONES!)
   * ========================================================================== */
  function render18EstatesModal() {
    if (typeof document === 'undefined') return;
    var listEl = document.getElementById('estate-charter-list');
    var stEl = document.getElementById('estate-writ-status');
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!listEl || !ss || !ss.profile) return;

    register18EstatesInEngineAtlas();
    var est = ensureEstatesProfileState(ss);
    var p = ss.profile;
    var unlockedCount = ESTATES_18_CATALOG.filter(function (e) { return !!est.unlockedEstates[e.estateId]; }).length;
    var primSpec = (est.primarySeatEstateId && ESTATES_18_BY_ID[est.primarySeatEstateId]) || null;

    if (stEl) {
      stEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
          '<span>Owned Estates: <strong style="color:#fde047;">' + unlockedCount + ' / 18</strong> &bull; Starter Writ: <strong style="color:' + (est.sovereignCharterWritAvailable ? '#4ade80' : '#94a3b8') + ';">' + (est.sovereignCharterWritAvailable ? '1 FREE STARTER QUARTER (+100 Schmeckles!)' : 'Claimed') + '</strong></span>' +
          '<span>Gold: <strong style="color:#fde047;">' + Math.floor(p.gold || 0).toLocaleString() + 'g</strong> &bull; Schmeckles: <strong style="color:#c084fc;">' + Math.floor(p.schmeckles || 0).toLocaleString() + '</strong></span>' +
        '</div>' +
        (primSpec ? ('<div style="font-size:10px;color:#86efac;margin-top:2px;">Primary Home &amp; House Vault: <strong>' + esc(primSpec.name) + '</strong> (' + esc(primSpec.cityName) + ' &bull; ' + primSpec.propCap + ' Props)</div>') : '');
    }

    var cityTabs = [
      { id: 'ALL', lbl: 'All 6 Cities (18)' },
      { id: 'REG_01_ASHENHOLD_BASIN', lbl: 'Ashenhold (3)' },
      { id: 'REG_02_QADIRAN_GLASS_WASTES', lbl: 'Qadira (3)' },
      { id: 'REG_03_STEPPE_SALT_HIGHLANDS', lbl: 'Kurgan Ring (3)' },
      { id: 'REG_04_REED_FEN_LOWLANDS', lbl: 'Reedhaven (3)' },
      { id: 'REG_05_FJORD_SUN_PASS', lbl: 'Frostbridge (3)' },
      { id: 'REG_06_TIDAL_HARBOR_REACH', lbl: 'Thalassa (3)' }
    ];
    var tierTabs = [
      { id: 'ALL', lbl: 'All Tiers' },
      { id: 'STARTER', lbl: 'Starter Quarters (6 - Gold/Free Writ)' },
      { id: 'MANOR', lbl: 'Luxury Manors (6 - Earned Gold)' },
      { id: 'PALACE', lbl: 'Sovereign Crown Palaces (6 - Store/Writ)' }
    ];

    var filtered = ESTATES_18_CATALOG.filter(function (ed) {
      if (s10d.cityFilter !== 'ALL' && ed.regionId !== s10d.cityFilter) return false;
      if (s10d.tierFilter !== 'ALL' && ed.tier !== s10d.tierFilter) return false;
      return true;
    });

    var cardsHtml = filtered.map(function (ed) {
      var unl = !!est.unlockedEstates[ed.estateId];
      var isPrim = (est.primarySeatEstateId === ed.estateId);
      var thumb = getEstateArchitecturalThumbUrl(ed);
      var tierColor = ed.tier === 'PALACE' ? '#facc15' : (ed.tier === 'MANOR' ? '#c084fc' : '#38bdf8');
      var badgeBg = ed.tier === 'PALACE' ? 'rgba(161,98,7,0.35)' : (ed.tier === 'MANOR' ? 'rgba(107,33,168,0.30)' : 'rgba(30,58,138,0.35)');

      var actionHtml = '';
      if (unl) {
        actionHtml =
          '<button type="button" class="btn primary" data-s10denter="' + esc(ed.estateId) + '" style="flex:1;">Enter 3D Estate</button>' +
          '<button type="button" class="btn" data-s10ddecor="' + esc(ed.estateId) + '">Decorate</button>' +
          (isPrim
            ? '<span class="pill" style="color:#4ade80;border-color:#4ade80;">Primary Home</span>'
            : '<button type="button" class="btn" data-s10dprim="' + esc(ed.estateId) + '">Set Primary</button>');
      } else if (ed.tier === 'PALACE') {
        actionHtml =
          '<button type="button" class="btn primary" data-s10dbuy="' + esc(ed.estateId) + '" style="flex:1;background:linear-gradient(135deg,#78350f,#b45309);border-color:#fde047;">Commission Palace (' + ed.schmeckleCost + ' Schm)</button>' +
          '<button type="button" class="btn" data-s10dwrit="' + esc(ed.estateId) + '">Redeem WRIT</button>';
      } else if (ed.tier === 'STARTER' && est.sovereignCharterWritAvailable) {
        actionHtml =
          '<button type="button" class="btn primary" data-s10dbuy="' + esc(ed.estateId) + '" style="flex:1;background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;">Claim Free Starter (+100 Schm!)</button>';
      } else {
        actionHtml =
          '<button type="button" class="btn primary" data-s10dbuy="' + esc(ed.estateId) + '" style="flex:1;">Purchase Deed (' + ed.goldCost.toLocaleString() + 'g' + (ed.minLevel > 1 ? (' &bull; Lv.' + ed.minLevel + '+') : '') + ')</button>';
      }

      return '<div class="v100-est18-card" style="border-color:' + (unl ? '#4ade80' : tierColor) + '88;">' +
        '<div style="position:relative;width:100%;height:102px;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.14);">' +
          '<img src="' + thumb + '" alt="' + esc(ed.name) + '" style="width:100%;height:100%;object-fit:cover;display:block;" />' +
          '<span style="position:absolute;top:5px;left:6px;background:' + badgeBg + ';backdrop-filter:blur(3px);border:1px solid ' + tierColor + ';color:' + tierColor + ';font-size:8.8px;font-weight:900;padding:1px 6px;border-radius:6px;">' + esc(ed.cityName.toUpperCase() + ' - ' + ed.tierLabel.toUpperCase()) + '</span>' +
          '<span style="position:absolute;top:5px;right:6px;background:rgba(9,8,20,0.88);border:1px solid rgba(250,204,21,0.5);color:#fde68a;font-size:8.8px;font-weight:900;padding:1px 6px;border-radius:6px;">' + ed.propCap + ' Props</span>' +
          (unl ? '<span style="position:absolute;bottom:5px;right:6px;background:rgba(6,95,70,0.94);border:1px solid #6ee7b7;color:#ecfdf5;font-size:8.5px;font-weight:900;padding:1px 6px;border-radius:5px;">OWNED</span>' : '') +
        '</div>' +
        '<strong style="font-size:12px;color:#fffbeb;line-height:1.22;">' + esc(ed.name) + '</strong>' +
        '<div style="font-size:9.8px;color:#cbd5e1;line-height:1.34;">' + esc(ed.vistaDesc) + '</div>' +
        '<div style="font-size:9.2px;color:#86efac;font-weight:700;">' + esc(ed.boonName) + '</div>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:auto;padding-top:4px;">' + actionHtml + '</div>' +
      '</div>';
    }).join('');

    listEl.innerHTML =
      '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
        cityTabs.map(function (t) {
          return '<button type="button" class="btn' + (s10d.cityFilter === t.id ? ' primary' : '') + '" data-s10dcity="' + t.id + '" style="padding:3px 8px;font-size:9.8px;">' + esc(t.lbl) + '</button>';
        }).join('') +
      '</div>' +
      '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
        tierTabs.map(function (t) {
          return '<button type="button" class="btn' + (s10d.tierFilter === t.id ? ' primary' : '') + '" data-s10dtier="' + t.id + '" style="padding:2px 8px;font-size:9.2px;">' + esc(t.lbl) + '</button>';
        }).join('') +
      '</div>' +
      '<div class="v100-est18-grid">' + cardsHtml + '</div>';

    listEl.querySelectorAll('[data-s10dcity]').forEach(function (b) {
      b.addEventListener('click', function () {
        s10d.cityFilter = b.getAttribute('data-s10dcity');
        render18EstatesModal();
      });
    });
    listEl.querySelectorAll('[data-s10dtier]').forEach(function (b) {
      b.addEventListener('click', function () {
        s10d.tierFilter = b.getAttribute('data-s10dtier');
        render18EstatesModal();
      });
    });
    listEl.querySelectorAll('[data-s10dbuy]').forEach(function (b) {
      b.addEventListener('click', function () {
        var eid = b.getAttribute('data-s10dbuy');
        var res = unlock18RegionalEstate(eid, w && w.inCombat);
        if (res.ok) {
          showToast('Unlocked ' + res.estate.name + (res.housewarmingGranted ? ' (+100 Housewarming Schmeckles!)' : '!'));
          render18EstatesModal();
        } else if (res.needSchmeckles) {
          showToast(res.reason);
          document.getElementById('estate-modal').classList.remove('active');
          openEmporiumTreasuryDirectly();
        } else {
          showToast(res.reason);
        }
      });
    });
    listEl.querySelectorAll('[data-s10dwrit]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.getElementById('estate-modal').classList.remove('active');
        openEmporiumTreasuryDirectly();
      });
    });
    listEl.querySelectorAll('[data-s10dprim]').forEach(function (b) {
      b.addEventListener('click', function () {
        var eid = b.getAttribute('data-s10dprim');
        est.primarySeatEstateId = eid;
        if (typeof ss.setPrimaryEstateSeat === 'function') ss.setPrimaryEstateSeat(eid);
        ss.save();
        showToast('Primary Home & House Vault set to ' + ESTATES_18_BY_ID[eid].name + '!');
        render18EstatesModal();
      });
    });
    listEl.querySelectorAll('[data-s10denter]').forEach(function (b) {
      b.addEventListener('click', function () {
        enter3dEstateInstance(b.getAttribute('data-s10denter'));
      });
    });
    listEl.querySelectorAll('[data-s10ddecor]').forEach(function (b) {
      b.addEventListener('click', function () {
        if (enter3dEstateInstance(b.getAttribute('data-s10ddecor'))) {
          setTimeout(function () { openHomeOnlySimpleDecorStudio(); }, 60);
        }
      });
    });
  }

  function openEmporiumTreasuryDirectly() {
    if (typeof document === 'undefined') return;
    var empModal = document.getElementById('emporium-modal');
    if (!empModal) return;
    empModal.classList.add('active');
    var trTab = empModal.querySelector('[data-emptab="emp-pane-treasury"]');
    if (trTab) trTab.click();
  }

  /* ==========================================================================
   * 5. 3 PHYSICAL CITY ESTATE DOORS PER CAPITAL + BESPOKE 3-TIER 3D HALLS
   * ========================================================================== */
  function syncPhysicalCityEstateDoors3D(THREE, worldGroup, regionId) {
    if (!THREE || !worldGroup) return;
    if (s10d.builtCityDoorsRegion === regionId && worldGroup.getObjectByName('LFG_V100_CityEstateDoors')) return;
    s10d.builtCityDoorsRegion = regionId;

    var old = worldGroup.getObjectByName('LFG_V100_CityEstateDoors');
    if (old) worldGroup.remove(old);

    var cityEstates = ESTATES_18_CATALOG.filter(function (e) { return e.regionId === regionId; });
    if (cityEstates.length === 0) return;

    var grp = new THREE.Group();
    grp.name = 'LFG_V100_CityEstateDoors';
    var OW = root.LFGOpenWorld;

    var stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.58, metalness: 0.10 });
    var woodDoorMat = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.65, metalness: 0.12 });
    var goldDoorMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.90 });

    for (var i = 0; i < cityEstates.length; i++) {
      var ed = cityEstates[i];
      var dx = ed.doorPos.x, dz = ed.doorPos.z;
      var gy = (OW && typeof OW.getWalkableSurfaceHeight === 'function') ? OW.getWalkableSurfaceHeight(regionId, dx, dz) : 0;

      var portal = new THREE.Group();
      portal.position.set(dx, gy, dz);
      portal.rotation.y = Math.atan2(-dx, -dz);

      var sc = ed.tier === 'PALACE' ? 1.24 : (ed.tier === 'MANOR' ? 1.08 : 0.94);
      var archCol = ed.tier === 'PALACE' ? 0xfacc15 : (ed.tier === 'MANOR' ? 0xc084fc : 0x38bdf8);

      var jambL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.75, 0.46), stoneMat);
      jambL.position.set(-0.92, 1.38, 0);
      var jambR = jambL.clone(); jambR.position.x = 0.92;
      var lintel = new THREE.Mesh(new THREE.BoxGeometry(2.36, 0.42, 0.54), ed.tier === 'PALACE' ? goldDoorMat : stoneMat);
      lintel.position.set(0, 2.86, 0);
      var doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.62, 0.18), ed.tier === 'PALACE' ? goldDoorMat : woodDoorMat);
      doorLeaf.position.set(0, 1.31, 0);

      /* Heraldic Estate Tier Signboard Canvas */
      var cv = document.createElement('canvas');
      cv.width = 256; cv.height = 80;
      var g = cv.getContext('2d');
      if (g) {
        g.fillStyle = 'rgba(14, 11, 26, 0.94)';
        g.fillRect(4, 4, 248, 72);
        g.strokeStyle = ed.tier === 'PALACE' ? '#facc15' : (ed.tier === 'MANOR' ? '#c084fc' : '#38bdf8');
        g.lineWidth = 4;
        g.strokeRect(6, 6, 244, 68);
        g.fillStyle = '#fde047';
        g.font = 'bold 17px Georgia, serif';
        g.textAlign = 'center';
        g.fillText(ed.tierLabel.toUpperCase(), 128, 32);
        g.fillStyle = '#f8fafc';
        g.font = 'bold 14px sans-serif';
        g.fillText(ed.name.slice(0, 26), 128, 57);
      }
      var signTex = new THREE.CanvasTexture(cv);
      var signMesh = new THREE.Mesh(
        new THREE.PlaneGeometry(2.25, 0.70),
        new THREE.MeshBasicMaterial({ map: signTex, transparent: true, side: THREE.DoubleSide })
      );
      signMesh.position.set(0, 3.52, 0.12);

      var ring = new THREE.Mesh(
        new THREE.RingGeometry(1.05, 1.25, 24),
        new THREE.MeshBasicMaterial({ color: archCol, transparent: true, opacity: 0.65, side: THREE.DoubleSide, depthWrite: false })
      );
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(0, 0.04, 1.05);

      portal.add(jambL, jambR, lintel, doorLeaf, signMesh, ring);
      portal.scale.setScalar(sc);
      grp.add(portal);
    }
    worldGroup.add(grp);
  }

  function decorate3TierHomeInterior3D(THREE, worldGroup, ed) {
    if (!THREE || !worldGroup || !ed) return;
    var tierScale = ed.tier === 'PALACE' ? 1.34 : (ed.tier === 'MANOR' ? 1.02 : 0.80);

    /* Scale base hall floor cylinder & perimeter arches to match Starter (16m) vs Manor (20.4m) vs Sovereign Crown Palace (26.6m)! */
    for (var i = 0; i < worldGroup.children.length; i++) {
      var ch = worldGroup.children[i];
      if (!ch) continue;
      if (ch.isMesh && ch.geometry && ch.geometry.type === 'CylinderGeometry' && Math.abs(ch.position.y + 0.2) < 0.1) {
        ch.scale.set(tierScale, 1, tierScale);
      }
      if (ch.name === 'LFG_V100_RegionalEstateArchitecture') {
        ch.scale.setScalar(ed.tier === 'PALACE' ? 1.26 : (ed.tier === 'STARTER' ? 0.84 : 1.0));
      }
    }

    if (ed.tier === 'PALACE' && !worldGroup.getObjectByName('LFG_V100_SovereignCrownPalaceGrandeur')) {
      /* Add Monumental Sovereign Crown Palace Sky-Colonnade, Floating Vista Halo & Gilded Throne Promenade! */
      var palGrp = new THREE.Group();
      palGrp.name = 'LFG_V100_SovereignCrownPalaceGrandeur';
      var goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.22, metalness: 0.90, roughness: 0.20 });
      var marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.32, metalness: 0.10 });
      var carpetMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.72 });

      var grandRunner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 24.0), carpetMat);
      grandRunner.position.set(0, 0.025, 1.0);
      var runnerTrimL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 24.0), goldMat);
      runnerTrimL.position.set(-1.95, 0.03, 1.0);
      var runnerTrimR = runnerTrimL.clone(); runnerTrimR.position.x = 1.95;
      palGrp.add(grandRunner, runnerTrimL, runnerTrimR);

      for (var c = 0; c < 12; c++) {
        var ang = (c / 12) * Math.PI * 2;
        if (Math.sin(ang) > 0.82) continue; /* Keep south exit clear */
        var px = Math.cos(ang) * 24.2, pz = Math.sin(ang) * 24.2;
        var col = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 7.6, 12), marbleMat);
        col.position.set(px, 3.8, pz);
        var cap = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.38, 1.25), goldMat);
        cap.position.set(px, 7.7, pz);
        var braz = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        braz.position.set(px, 8.25, pz);
        palGrp.add(col, cap, braz);
      }

      var crownRing = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.16, 10, 48), goldMat);
      crownRing.rotation.x = Math.PI / 2;
      crownRing.position.set(0, 12.6, -2.0);
      palGrp.add(crownRing);
      worldGroup.add(palGrp);
    }
  }

  /* ==========================================================================
   * 6. CLUTTER-FREE HOME-ONLY 2-ROW SIMPLE 4-BUTTON DECOR STUDIO & 2.8M SPAWN
   * ========================================================================== */
  function openHomeOnlySimpleDecorStudio() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!w || !ss || !ss.profile) return false;
    if (w.inCombat) {
      showToast('Cannot open Decor Studio during active combat!');
      return false;
    }

    /* Strictly HOME-Only! If player clicked Decor Studio outside HOME, auto-enter their Primary Estate (or open Estate Modal to claim their free one)! */
    if (w.zone !== 'HOME') {
      var est = ensureEstatesProfileState(ss);
      var targetId = est.primarySeatEstateId || Object.keys(est.unlockedEstates)[0] || '';
      if (targetId && ESTATES_18_BY_ID[targetId]) {
        enter3dEstateInstance(targetId);
      } else {
        showToast('Decorating is exclusive to your 3D City Estates -- claim your Free Starter Estate (+100 Schmeckles) first!');
        var em = document.getElementById('estate-modal');
        if (em) {
          em.classList.add('active');
          render18EstatesModal();
        }
        return false;
      }
    }

    var toggleBtn = document.getElementById('furn-edit-toggle-btn');
    var bar = document.getElementById('furniture-studio-bar');
    if (bar && !bar.classList.contains('active') && toggleBtn) {
      toggleBtn.__v100AllowHomeToggle = true;
      toggleBtn.click();
      toggleBtn.__v100AllowHomeToggle = false;
    }
    syncSimpleDecorBarUi();
    return true;
  }

  function placeProp28mInFrontOfHero(prop, world, ss) {
    if (!prop || !world) return;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh) return;
    var spec = getActiveEstateSpec(world, ss);
    var maxR = Math.max(12.0, ((spec && spec.hallRadius) || 19.6) - 2.2);
    var yaw = Number(lh.yaw) || 0;
    var px = Math.round(((lh.x || 0) + Math.sin(yaw) * 2.8) * 4) / 4;
    var pz = Math.round(((lh.z || 0) + Math.cos(yaw) * 2.8) * 4) / 4;
    var r = Math.hypot(px, pz);
    if (r > maxR) {
      px *= (maxR / r);
      pz *= (maxR / r);
    }
    prop.x = px;
    prop.z = pz;
    prop.yaw = yaw + Math.PI;
    prop.zonePlaced = 'HOME';
  }

  function getAccurate1to1FurnThumb(itemDef) {
    if (!itemDef) return '';
    var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
    var WorldMod = root.LFGWorld;
    var T = root.THREE;
    if (!T || !WorldMod || typeof document === 'undefined') return '';

    /* If cache already holds a real WebGL snapshot (not a generic 160x110 radial hexagon fallback), reuse it */
    if (H85 && H85.empThumbCache && H85.empThumbCache[itemDef.furnId] && H85.empThumbCache['__v100Real_' + itemDef.furnId]) {
      return H85.empThumbCache[itemDef.furnId];
    }

    /* Render dedicated 1:1 3D mesh snapshot using GothicWorldManager.prototype.buildEmporiumFurnitureMesh (which includes all Stage 4 props!) */
    var st = H85 && H85.empStage;
    if (st && st.renderer && st.scene && st.camera && st.propTurntable && st.miniWorldMgr) {
      try {
        var prevActive = st.activeFurnId;
        var prevYaw = st.yaw;
        while (st.propTurntable.children.length > 0) {
          st.propTurntable.remove(st.propTurntable.children[0]);
        }
        var host = new T.Group();
        st.propTurntable.add(host);
        var fids = (itemDef.isBundle && Array.isArray(itemDef.bundleItems) && itemDef.bundleItems.length > 0)
          ? itemDef.bundleItems.slice(0, 4)
          : [itemDef.furnId];
        for (var i = 0; i < fids.length; i++) {
          var m = st.miniWorldMgr.buildEmporiumFurnitureMesh(fids[i], 'snap_' + i);
          if (fids.length > 1) {
            var a = (i / fids.length) * Math.PI * 2 + 0.4;
            m.position.set(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62);
            m.scale.setScalar(0.76);
          }
          host.add(m);
        }
        var box = new T.Box3().setFromObject(host);
        var fy = 0.72, dist = 3.6;
        if (!box.isEmpty()) {
          var sz = new T.Vector3(), ctr = new T.Vector3();
          box.getSize(sz); box.getCenter(ctr);
          host.position.x = -ctr.x; host.position.z = -ctr.z;
          var mx = Math.max(1.1, sz.x, sz.y, sz.z);
          dist = Math.min(7.8, Math.max(2.6, mx * 1.62));
          fy = Math.max(0.45, Math.min(1.85, sz.y * 0.44));
        }
        st.propTurntable.rotation.y = 0.54;
        st.camera.position.set(0, fy + dist * 0.42, dist * 0.92);
        st.camera.lookAt(0, fy * 0.85, 0);
        st.renderer.render(st.scene, st.camera);
        var dataUrl = st.renderer.domElement.toDataURL('image/webp', 0.84);
        if (!dataUrl || dataUrl.indexOf('data:image') !== 0) {
          dataUrl = st.renderer.domElement.toDataURL('image/png');
        }
        if (H85 && H85.empThumbCache) {
          H85.empThumbCache[itemDef.furnId] = dataUrl;
          H85.empThumbCache['__v100Real_' + itemDef.furnId] = true;
        }
        if (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.decorIconCache) {
          root.LFGPhase2NextGen.state.decorIconCache[itemDef.furnId] = dataUrl;
        }
        /* Restore active stage prop */
        if (prevActive && root.LFGEngine && Array.isArray(root.LFGEngine.ARTISAN_EMPORIUM_CATALOG)) {
          var pDef = root.LFGEngine.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === prevActive; });
          if (pDef && pDef.furnId !== itemDef.furnId) {
            st.activeFurnId = null;
            var selTile = document.querySelector('.v085-emp-tile.selected');
            if (selTile) selTile.click();
          }
          st.yaw = prevYaw;
        }
        return dataUrl;
      } catch (_) {}
    }
    return (H85 && H85.empThumbCache && H85.empThumbCache[itemDef.furnId]) || '';
  }

  function mountSimple4ButtonDecorBar() {
    if (typeof document === 'undefined' || s10d.simpleBarMounted) return;
    var bar = document.getElementById('furniture-studio-bar');
    if (!bar) return;
    s10d.simpleBarMounted = true;

    /* Hide legacy 11-button Row 1 clutter while keeping buttons in DOM so native closures stay 100% live! */
    var origFirstRow = bar.querySelector('div');
    var advSubbar = document.getElementById('furn-advanced-subbar');
    if (origFirstRow && origFirstRow.id !== 'v100-furn-owned-dock') {
      origFirstRow.classList.add('v100-legacy-furn-row-hidden');
    }

    var simpleRow = document.createElement('div');
    simpleRow.id = 'v100-simple-4btn-decor-row';
    simpleRow.innerHTML =
      '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;width:100%;">' +
        '<span id="v100-s10d-cap-pill" class="pill" style="color:#86efac;font-weight:900;">0/40 Props</span>' +
        '<button type="button" id="v100-s10d-rot-btn" class="btn" style="flex:1;min-width:86px;padding:6px 10px;">&#8635; Rotate</button>' +
        '<button type="button" id="v100-s10d-store-btn" class="btn" style="flex:1;min-width:78px;padding:6px 10px;">Store</button>' +
        '<button type="button" id="v100-s10d-commission-ghost-btn" class="btn primary" style="display:none;flex:1.3;background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;padding:6px 10px;">&#10022; Commission Preview</button>' +
        '<button type="button" id="v100-s10d-adv-btn" class="btn" style="flex:1.15;min-width:118px;padding:6px 10px;">Advanced Tools &#9662;</button>' +
        '<button type="button" id="v100-s10d-shop-btn" class="btn" style="padding:6px 9px;">Shop</button>' +
        '<button type="button" id="v100-s10d-done-btn" class="btn primary" style="padding:6px 14px;">&#10003; Done</button>' +
      '</div>';

    if (advSubbar) {
      bar.insertBefore(simpleRow, advSubbar);
      /* Also move Undo & Placed List & Blueprint buttons neatly into the collapsible Advanced Drawer! */
      var extraAdvRow = document.createElement('div');
      extraAdvRow.style.cssText = 'display:flex;gap:4px;flex-wrap:wrap;width:100%;padding-top:4px;border-top:1px solid rgba(212,175,55,0.22);';
      ['furn-rot-left-btn', 'furn-rot-fine-btn', 'furn-undo-btn', 'furn-placed-list-btn'].forEach(function (bid) {
        var bEl = document.getElementById(bid);
        if (bEl) extraAdvRow.appendChild(bEl);
      });
      advSubbar.appendChild(extraAdvRow);
      advSubbar.style.display = 'none';
    } else {
      bar.appendChild(simpleRow);
    }

    document.getElementById('v100-s10d-rot-btn').addEventListener('click', function () {
      var rRight = document.getElementById('furn-rot-right-btn');
      var rLeft = document.getElementById('furn-rot-left-btn');
      /* Rotate +45 deg per tap (3 taps = 135, 8 taps = 360) */
      if (rLeft) { rLeft.click(); } else if (rRight) { rRight.click(); rRight.click(); rRight.click(); }
    });
    document.getElementById('v100-s10d-store-btn').addEventListener('click', function () {
      var w = resolveWorld();
      var ss = resolveSaveStore();
      var hasGhost = ss && ss.profile && (ss.profile.placedFurnishings || []).some(function (f) { return f && f.isPreviewGhost; });
      if (hasGhost && w && typeof w.clearPreviewGhostFurnishings === 'function') {
        w.clearPreviewGhostFurnishings();
        showToast('Cleared 3D floor preview ghost.');
        syncSimpleDecorBarUi();
        return;
      }
      var stBtn = document.getElementById('furn-store-btn');
      if (stBtn) stBtn.click();
      syncSimpleDecorBarUi();
    });
    document.getElementById('v100-s10d-commission-ghost-btn').addEventListener('click', function () {
      var origComm = document.getElementById('furn-commission-preview-btn');
      if (origComm) origComm.click();
      setTimeout(syncSimpleDecorBarUi, 40);
    });
    document.getElementById('v100-s10d-adv-btn').addEventListener('click', function () {
      s10d.advExpanded = !s10d.advExpanded;
      var origAdv = document.getElementById('furn-adv-toggle-btn');
      var sub = document.getElementById('furn-advanced-subbar');
      if (origAdv) {
        var isCurrentlyOn = origAdv.classList.contains('primary');
        if (isCurrentlyOn !== s10d.advExpanded) origAdv.click();
      }
      if (sub) sub.style.display = s10d.advExpanded ? 'flex' : 'none';
      document.getElementById('v100-s10d-adv-btn').innerHTML = s10d.advExpanded ? 'Advanced Tools &#9652;' : 'Advanced Tools &#9662;';
      document.getElementById('v100-s10d-adv-btn').classList.toggle('primary', s10d.advExpanded);
    });
    document.getElementById('v100-s10d-shop-btn').addEventListener('click', function () {
      var empOpen = document.getElementById('furn-open-emporium-btn');
      if (empOpen) empOpen.click();
    });
    document.getElementById('v100-s10d-done-btn').addEventListener('click', function () {
      s10d.advExpanded = false;
      var sub = document.getElementById('furn-advanced-subbar');
      if (sub) sub.style.display = 'none';
      var dn = document.getElementById('furn-done-btn');
      if (dn) dn.click();
    });
  }

  function syncSimpleDecorBarUi() {
    if (typeof document === 'undefined') return;
    mountSimple4ButtonDecorBar();
    var bar = document.getElementById('furniture-studio-bar');
    if (!bar) return;
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!w || !ss || !ss.profile) return;

    /* Enforce HOME-only visibility on #furniture-studio-bar! */
    if (bar.classList.contains('active') && w.zone !== 'HOME') {
      var dn = document.getElementById('furn-done-btn');
      if (dn) dn.click();
      bar.classList.remove('active');
      return;
    }
    if (!bar.classList.contains('active')) return;

    var cap = getActiveEstatePropCap(w, ss);
    var list = ss.profile.placedFurnishings || [];
    var homeCnt = list.filter(function (f) {
      return f && !f.isPreviewGhost && (!f.zonePlaced || f.zonePlaced === 'HOME');
    }).length;
    var ghost = list.find(function (f) { return f && f.isPreviewGhost; }) || null;

    var capPill = document.getElementById('v100-s10d-cap-pill');
    if (capPill) capPill.textContent = homeCnt + '/' + cap + ' Props';
    var origCap = document.getElementById('furn-zone-cap-pill');
    if (origCap) origCap.textContent = homeCnt + '/' + cap + ' Props';

    var commGhostBtn = document.getElementById('v100-s10d-commission-ghost-btn');
    if (commGhostBtn) {
      if (ghost) {
        var Eng = root.LFGEngine;
        var buyId = ghost.bundlePreviewSource || ghost.kind;
        var sale = ss.getActiveSaleState ? ss.getActiveSaleState() : { discountPct: 0 };
        var pr = (Eng && Eng.computeEmporiumItemPrice) ? Eng.computeEmporiumItemPrice(buyId, sale) : null;
        var priceTxt = (pr && pr.finalPrice > 0) ? (' (' + pr.finalPrice + ' Schm)') : '';
        commGhostBtn.style.display = 'inline-flex';
        commGhostBtn.innerHTML = '&#10022; Keep Preview' + esc(priceTxt);
      } else {
        commGhostBtn.style.display = 'none';
      }
    }
  }

  /* ==========================================================================
   * 7. CSS & ENGINE HOOKS (SCROLL FIXES, 2.8M HERO-FRONT SPAWN & CITY DOORS)
   * ========================================================================== */
  function injectStep10dStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-step10d-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v100-step10d-styles';
    st.textContent = [
      /* 1. Hide legacy 11-button Row 1 inside #furniture-studio-bar */
      '#furniture-studio-bar .v100-legacy-furn-row-hidden { display: none !important; }',
      '#furniture-studio-bar { width: min(720px, 95vw) !important; padding: 8px 11px !important; gap: 6px !important; }',

      /* 2. Remove Scroll Dead-Zones inside #estate-modal and #emporium-modal! */
      '#estate-modal .modal-card, #emporium-modal .modal-card {',
      '  max-height: 90dvh !important; overflow-y: auto !important;',
      '  overscroll-behavior: contain; -webkit-overflow-scrolling: touch;',
      '}',
      '#emporium-modal #v085-emp-tile-grid {',
      '  max-height: 54dvh !important; overflow-y: auto !important;',
      '  overscroll-behavior: contain; -webkit-overflow-scrolling: touch; touch-action: pan-y !important;',
      '}',
      '.v100-est18-grid {',
      '  display: grid; grid-template-columns: repeat(auto-fill, minmax(238px, 1fr)); gap: 9px;',
      '  padding-bottom: 6px;',
      '}',
      '.v100-est18-card {',
      '  display: flex; flex-direction: column; gap: 5px; padding: 8px;',
      '  background: linear-gradient(170deg, rgba(24, 20, 44, 0.96), rgba(12, 10, 24, 0.98));',
      '  border: 1.5px solid rgba(212,175,55,0.45); border-radius: 11px;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function installStep10dEngineAndUiHooks() {
    register18EstatesInEngineAtlas();
    var Eng = root.LFGEngine;
    var WorldMod = root.LFGWorld;

    /* 7A. Hook SaveStore: Support 18 Estates Unlock + Signed Charter WRIT unlocking Sovereign Crown Palaces (EST_0X_SOVEREIGN_PALACE)! */
    if (Eng && Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v100Step10dEstatesHooked) {
      var SSP = Eng.SaveStore.prototype;
      SSP.__v100Step10dEstatesHooked = true;

      SSP.unlockRegionalEstateOutOfCombat = function (estateId, allowWrit, inCombat) {
        return unlock18RegionalEstate(estateId, inCombat);
      };

      if (typeof SSP.redeemCharterOrGiftWrit === 'function') {
        var origRedeem = SSP.redeemCharterOrGiftWrit;
        SSP.redeemCharterOrGiftWrit = function (code) {
          var res = origRedeem.apply(this, arguments);
          if (res && res.ok && Array.isArray(res.furnishingsAdded)) {
            var est = ensureEstatesProfileState(this);
            for (var i = 0; i < res.furnishingsAdded.length; i++) {
              var fid = res.furnishingsAdded[i];
              if (ESTATES_18_BY_ID[fid]) {
                var ed = ESTATES_18_BY_ID[fid];
                est.unlockedEstates[ed.estateId] = {
                  estateId: ed.estateId,
                  unlockedAtMs: Date.now(),
                  unlockedWings: ['HALL', 'FORGE_COURT', 'TROPHY_SANCTUM']
                };
                res.note = (res.note ? (res.note + ' ') : '') + 'Unsealed Sovereign Palace Deed: ' + ed.name + '!';
              }
            }
            this.save();
          }
          return res;
        };
      }
    }

    /* 7B. Hook CombatWorld:
     *     - spawnNewPlacedFurniture enforces active Estate Tier Cap (40 / 65 / 95) & places 2.8m directly in front of your Hero!
     *     - getNearestContextInteractable surfaces 3 Physical City Estate Doors in every Capital! */
    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v100Step10dWorldHooked) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v100Step10dWorldHooked = true;

      if (typeof CWP.spawnNewPlacedFurniture === 'function') {
        var origSpawnFurn = CWP.spawnNewPlacedFurniture;
        CWP.spawnNewPlacedFurniture = function (furnId, isPreviewGhost) {
          var ss = this.saveStore || resolveSaveStore();
          var cap = getActiveEstatePropCap(this, ss);
          var list = (ss && ss.profile && ss.profile.placedFurnishings) || [];
          var curHomeCnt = list.filter(function (f) {
            return f && !f.isPreviewGhost && (!f.zonePlaced || f.zonePlaced === 'HOME');
          }).length;
          if (!isPreviewGhost && curHomeCnt >= cap) {
            var msg = 'Estate Decor Limit Reached (' + curHomeCnt + '/' + cap + ' Props). Upgrade to a larger Manor/Crown Palace or Store a prop!';
            showToast(msg);
            return { ok: false, reason: msg };
          }

          /* Temporarily allow spawning if base engine had a hardcoded 60 cap while inside a 65/95 Manor or Crown Palace! */
          var res = origSpawnFurn.apply(this, arguments);
          if ((!res || !res.ok) && (isPreviewGhost || curHomeCnt < cap) && Eng.ARTISAN_EMPORIUM_CATALOG) {
            var def = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === furnId; });
            if (def && ss && ss.profile) {
              if (!Array.isArray(ss.profile.placedFurnishings)) ss.profile.placedFurnishings = [];
              var fids = (def.isBundle && Array.isArray(def.bundleItems) && def.bundleItems.length > 0) ? def.bundleItems : [def.furnId];
              var firstProp = null;
              for (var bi = 0; bi < fids.length; bi++) {
                var subDef = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === fids[bi]; }) || def;
                var pNew = {
                  uid: 'furn_' + Date.now() + '_' + bi + '_' + Math.floor(Math.random() * 999),
                  kind: subDef.furnId,
                  label: subDef.label,
                  x: 0, y: 0, z: 4,
                  yaw: 0, rotDeg: 0, scale: 1.0,
                  hx: subDef.hx || 0.85, hz: subDef.hz || 0.85,
                  zonePlaced: 'HOME',
                  isPreviewGhost: !!isPreviewGhost,
                  bundlePreviewSource: (isPreviewGhost && def.isBundle) ? def.furnId : null
                };
                placeProp28mInFrontOfHero(pNew, this, ss);
                if (bi > 0) { pNew.x += (bi % 2 === 1 ? 1.35 : -1.35); pNew.z += Math.floor(bi / 2) * 1.25; }
                ss.profile.placedFurnishings.push(pNew);
                if (!firstProp) firstProp = pNew;
              }
              ss.save();
              return { ok: true, prop: firstProp };
            }
          }

          if (res && res.ok && res.prop) {
            placeProp28mInFrontOfHero(res.prop, this, ss);
            if (ss) ss.save();
          }
          return res;
        };
      }

      var prevGetCtx = CWP.getNearestContextInteractable;
      CWP.getNearestContextInteractable = function () {
        var lh = this.getLocalHero ? this.getLocalHero() : null;
        if (lh && !this.pausedByStartMenu && !this.inCombat) {
          /* 1. Inside HOME: South Archway Exit adapts to active tier radius (16m Starter / 20.4m Manor / 26.6m Palace) */
          if (this.zone === 'HOME') {
            var spec = getActiveEstateSpec(this, this.saveStore);
            var exitZ = Math.max(12.2, ((spec && spec.hallRadius) || 19.6) - 3.6);
            if (Math.abs(lh.x || 0) < 4.8 && (lh.z || 0) >= exitZ) {
              return { id: 'V100_HOME_EXIT', label: 'Exit ' + (spec ? spec.cityName : '') + ' Estate to Courtyard [F]' };
            }
          }
          /* 2. Inside Capital Sanctuary (CAMP): Check proximity to the 3 Physical City Estate Doors! */
          if (this.zone === 'CAMP') {
            var regId = this.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
            var cityEsts = ESTATES_18_CATALOG.filter(function (e) { return e.regionId === regId; });
            var bestDoor = null, bestD = 3.1;
            for (var i = 0; i < cityEsts.length; i++) {
              var ce = cityEsts[i];
              var d = Math.hypot((lh.x || 0) - ce.doorPos.x, (lh.z || 0) - ce.doorPos.z);
              if (d < bestD) { bestD = d; bestDoor = ce; }
            }
            s10d.nearCityDoor = bestDoor;
            if (bestDoor) {
              var estState = ensureEstatesProfileState(this.saveStore);
              var owned = !!(estState && estState.unlockedEstates[bestDoor.estateId]);
              return {
                id: 'V100_CITY_ESTATE_DOOR',
                estate: bestDoor,
                label: (owned ? ('Enter ' + bestDoor.name) : ('Inspect ' + bestDoor.tierLabel + ': ' + bestDoor.name)) + ' [F]'
              };
            }
          }
        }
        return typeof prevGetCtx === 'function' ? prevGetCtx.apply(this, arguments) : null;
      };
    }

    /* 7C. Hook GothicWorldManager: Build 3 Physical City Doors in CAMP & 3-Tier Scale/Grandeur in HOME! */
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v100Step10dGwmHooked) {
      GWM.prototype.__v100Step10dGwmHooked = true;

      var prevBuildEst = GWM.prototype.buildCharterEstateZone;
      if (typeof prevBuildEst === 'function') {
        GWM.prototype.buildCharterEstateZone = function (worldGroup, sunlitPaverMat, sunlitLimestoneMat, goldTrimMat) {
          var w = resolveWorld();
          var ss = resolveSaveStore();
          var spec = getActiveEstateSpec(w, ss);
          this.estateThemeRegionId = spec.regionId;
          var out = prevBuildEst.call(this, worldGroup, sunlitPaverMat, sunlitLimestoneMat, goldTrimMat);
          decorate3TierHomeInterior3D(this.THREE || root.THREE, worldGroup, spec);
          return out;
        };
      }

      var prevRf = GWM.prototype.renderFrame;
      var lastTick = 0;
      GWM.prototype.renderFrame = function (scene, camera) {
        var out = prevRf.apply(this, arguments);
        var now = Date.now();
        if (now - lastTick >= 90) {
          lastTick = now;
          var w = resolveWorld();
          if (w && w.zone === 'CAMP' && this.lastWorldGroup) {
            syncPhysicalCityEstateDoors3D(this.THREE || root.THREE, this.lastWorldGroup, w.currentRegionId || 'REG_01_ASHENHOLD_BASIN');
          }
          syncSimpleDecorBarUi();

          /* Refresh Emporium 1:1 WebGL thumbnails if Emporium modal is open */
          if (typeof document !== 'undefined') {
            var empM = document.getElementById('emporium-modal');
            if (empM && empM.classList.contains('active') && Eng && Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) {
              var imgs = empM.querySelectorAll('.v085-emp-tile[data-v085emptile] img');
              for (var ii = 0; ii < imgs.length; ii++) {
                var tile = imgs[ii].closest('[data-v085emptile]');
                var fid = tile && tile.getAttribute('data-v085emptile');
                if (fid && !imgs[ii].dataset.v100Accurate1to1) {
                  var def = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === fid; });
                  var u = getAccurate1to1FurnThumb(def);
                  if (u) {
                    imgs[ii].src = u;
                    imgs[ii].dataset.v100Accurate1to1 = '1';
                  }
                }
              }
            }
          }
        }
        return out;
      };
    }

    /* 7D. DOM Interceptors:
     *     - Block #furn-edit-toggle-btn outside HOME (route into Primary Estate or Estate Modal)
     *     - Route Emporium #v085-emp-floor-btn ([Try on 3D Floor]) directly into HOME Estate instead of CAMP!
     *     - Wire #estate-modal to our 18-Estate Gallery & #context-action-pill to City Estate Doors! */
    if (typeof document !== 'undefined' && !document.__v100Step10dDomBound) {
      document.__v100Step10dDomBound = true;

      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;

        /* 1. Decor Studio Toggle Button -> Strictly HOME-Only! */
        var studioBtn = t.closest('#furn-edit-toggle-btn');
        if (studioBtn && !studioBtn.__v100AllowHomeToggle) {
          var w = resolveWorld();
          if (w && w.zone !== 'HOME') {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            var dr = document.getElementById('hud-menu-drawer');
            if (dr) dr.classList.remove('open');
            openHomeOnlySimpleDecorStudio();
            return;
          }
          setTimeout(syncSimpleDecorBarUi, 20);
        }

        /* 2. Emporium [Try on 3D Floor] -> Always preview inside your HOME Estate! */
        var tryFloorBtn = t.closest('#v085-emp-floor-btn, [data-empprev]');
        if (tryFloorBtn) {
          var w2 = resolveWorld();
          var ss2 = resolveSaveStore();
          if (w2 && !w2.inCombat && w2.zone !== 'HOME') {
            var est2 = ensureEstatesProfileState(ss2);
            var homeId = (est2 && (est2.primarySeatEstateId || Object.keys(est2.unlockedEstates)[0])) || '';
            if (!homeId) {
              ev.stopImmediatePropagation();
              ev.preventDefault();
              document.getElementById('emporium-modal').classList.remove('active');
              showToast('Claim your Free Starter City Estate (+100 Schmeckles!) first to test-place 3D furnishings!');
              document.getElementById('estate-modal').classList.add('active');
              render18EstatesModal();
              return;
            }
            enter3dEstateInstance(homeId);
          }
          setTimeout(syncSimpleDecorBarUi, 45);
        }

        /* 3. Any Estate Modal Opener -> Render full 18-Estate Gallery! */
        if (t.closest('#estate-open-btn, #drawer-estates-btn, [data-tomechap="ESTATES"]')) {
          setTimeout(render18EstatesModal, 15);
        }

        /* 4. Physical City Estate Door Context Pill Click */
        if (t.closest('#context-action-pill') && s10d.nearCityDoor) {
          var w3 = resolveWorld();
          if (w3 && w3.zone === 'CAMP' && !w3.inCombat) {
            var doorEst = s10d.nearCityDoor;
            var est3 = ensureEstatesProfileState(resolveSaveStore());
            ev.stopImmediatePropagation();
            ev.preventDefault();
            if (est3 && est3.unlockedEstates[doorEst.estateId]) {
              enter3dEstateInstance(doorEst.estateId);
            } else {
              s10d.cityFilter = doorEst.regionId;
              s10d.tierFilter = 'ALL';
              document.getElementById('estate-modal').classList.add('active');
              render18EstatesModal();
            }
          }
        }
      }, true);

      /* Also support [F] / [E] key interaction at Physical City Estate Doors */
      root.addEventListener('keydown', function (ev) {
        if (!ev || !ev.key || ev.repeat) return;
        if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA' || ev.target.tagName === 'SELECT')) return;
        var k = ev.key.toLowerCase();
        if ((k === 'f' || k === 'e') && s10d.nearCityDoor) {
          var w = resolveWorld();
          if (w && w.zone === 'CAMP' && !w.pausedByStartMenu && !w.inCombat) {
            ev.stopImmediatePropagation();
            var doorEst = s10d.nearCityDoor;
            var est = ensureEstatesProfileState(resolveSaveStore());
            if (est && est.unlockedEstates[doorEst.estateId]) {
              enter3dEstateInstance(doorEst.estateId);
            } else {
              s10d.cityFilter = doorEst.regionId;
              document.getElementById('estate-modal').classList.add('active');
              render18EstatesModal();
            }
          }
        }
      }, true);

      /* Update Estate Modal header title to reflect all 18 Regional City Estates */
      var estModal = document.getElementById('estate-modal');
      if (estModal) {
        var hdrStrong = estModal.querySelector('.modal-card strong');
        if (hdrStrong) {
          hdrStrong.textContent = '18 Six Lands City Estates (Starter Quarters, Luxury Manors & Sovereign Crown Palaces)';
        }
      }
    }
  }

  function bootStep10dEstates18() {
    injectStep10dStyles();
    installStep10dEngineAndUiHooks();
    mountSimple4ButtonDecorBar();
  }

  root.LFGEstates18 = {
    version: '1.0.9-STEP10D',
    ESTATES_18_CATALOG: ESTATES_18_CATALOG,
    ESTATES_18_BY_ID: ESTATES_18_BY_ID,
    state: s10d,
    getActiveEstateSpec: getActiveEstateSpec,
    getActiveEstatePropCap: getActiveEstatePropCap,
    unlock18RegionalEstate: unlock18RegionalEstate,
    enter3dEstateInstance: enter3dEstateInstance,
    openHomeOnlySimpleDecorStudio: openHomeOnlySimpleDecorStudio,
    placeProp28mInFrontOfHero: placeProp28mInFrontOfHero,
    render18EstatesModal: render18EstatesModal
  };

  register18EstatesInEngineAtlas();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootStep10dEstates18, 105);
      });
    } else {
      setTimeout(bootStep10dEstates18, 105);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
