/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 OPEN BETA LAUNCH PATCH (?v=238 - VERIFIED):
 * RESOLVES ALL 9 VIDEO FEEDBACK 16 GLITCHES + 4 CODE-AUDIT REGRESSIONS:
 * 1. Single-Solver AI Teammate Smooth Follow (Outermost >240ms Step Ownership,
 *    Neutralizes v235 Premature 200ms Statue-Slide Lock Until Arrival)
 * 2. Smooth 60 FPS Aggroed & Roaming Enemy Walk/Run Cycles (Computes True Tick
 *    vx/vz & prevX/prevZ Before v110 animateMonster Zeroes __prevWorldX)
 * 3. All Notifications (#combat-toast) Docked Strictly BELOW Main Quest Pill
 *    (top: 70px, z-index: 10065) + Global 3.5s Setter Auto-Dismiss Timer
 * 4. Strict Active-Class Non-Ragtag Carry-Bag Filter on [Gear] Corner Badge
 *    (0 Baseline Floor -> Zero False "+1" Gear Badge on Fresh Lv.1 Empty Bag)
 * 5. Strict DEC-007 Pure Non-Attacking Sanctum Cleric (Primary Button = MEND
 *    [0 DMG], 0.0 Enemy Dmg Across All Cleric Skills/Morphs, +6/+9 Magicka
 *    Sanctuary Soothing Pulse & Full 1.0x AI Tank/DPS Squad Damage Assist)
 * 6. Complete Removal of Sparring Trial (#spar-duel-btn & Runtime Hooks)
 * 7. Six Lands Continent & Regional World Map Crash Fix (All 6 Cities Rendered
 *    with Explicit LOCKED REQ. LV.10+/16+/20+/30+/36+ Badges, Crisp 1:1
 *    "THE SIX LANDS ATLAS" Plaque & Mobile Touch <=24px [Pin] Placement)
 * 8. Compass Double-Overlay Cleanup, Full Un-Truncated Sub-Zone Location Plate
 *    ("Ashenhold Belfry Watch-Quarters"), Dark-Golden Hero Lv/Class Banner &
 *    Non-Overlapping Top-Left Party / Loot Ticker / Modal Sticky Headers
 * 9. Full Input/Pointer/Block/Decorator Freeze-Breaker [Unstick] + Persistent
 *    Top-Right [Exit Zone | Unstick | Exit Menu] Escape Bar (z-index: 10055)
 * File: lfg_launch_fix_v238.js
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_LAUNCH_FIX_V238_APPLIED__) return;
  root.__LFG_LAUNCH_FIX_V238_APPLIED__ = true;
  root.__LFG_LAUNCH_FIX_V237_APPLIED__ = true;

  var v238 = {
    world: null,
    saveStore: null,
    listeningActionKey: null,
    activeCodexChapter: 'FIRST_BELL',
    selectedFurnUid: null,
    tapStart: null,
    lastUiSyncMs: 0,
    toastTimer: null,
    compState: {},
    squadYaw: null,
    raycaster: null,
    ndcVec: null,
    floorPlane: null,
    hitVec: null
  };

  var REGION_MIN_LVS = {
    REG_01_ASHENHOLD_BASIN: 1,
    REG_02_QADIRAN_GLASS_WASTES: 10,
    REG_03_STEPPE_SALT_HIGHLANDS: 16,
    REG_04_REED_FEN_LOWLANDS: 20,
    REG_05_FJORD_SUN_PASS: 30,
    REG_06_TIDAL_HARBOR_REACH: 36
  };

  var CONTINENT_CITIES = {
    REG_01_ASHENHOLD_BASIN:       { x: 482, y: 318, color: '#facc15', short: 'Ashenhold Basin',      city: 'Ashenhold Sanctuary', band: '1-14' },
    REG_02_QADIRAN_GLASS_WASTES:  { x: 804, y: 454, color: '#fb923c', short: 'Qadiran Glass Wastes', city: 'Qadira Sun-Spire',    band: '10-20' },
    REG_03_STEPPE_SALT_HIGHLANDS: { x: 748, y: 214, color: '#38bdf8', short: 'Steppe Highlands',     city: 'Kurgan Ring',         band: '16-28' },
    REG_04_REED_FEN_LOWLANDS:     { x: 508, y: 506, color: '#4ade80', short: 'Reed-Fen Lowlands',    city: 'Reedhaven Foundry',   band: '20-34' },
    REG_05_FJORD_SUN_PASS:        { x: 416, y: 124, color: '#bae6fd', short: 'Fjord & Sun-Pass',     city: 'Frostbridge',         band: '30-42' },
    REG_06_TIDAL_HARBOR_REACH:    { x: 206, y: 412, color: '#2dd4bf', short: 'Tidal Harbor Reach',   city: 'Thalassa Harbor',     band: '36-50' }
  };

  var DEFAULT_KEYBINDS = {
    MOVE_FORWARD: 'W', MOVE_LEFT: 'A', MOVE_BACK: 'S', MOVE_RIGHT: 'D',
    SKILL_1: '1', SKILL_2: '2', SKILL_3: '3', SKILL_4: '4',
    ULTIMATE: 'R', BAR_SWAP: 'Tab', INTERACT: 'F', MOUNT: 'H',
    WORLD_MAP: 'M', GEAR_BAG: 'I', SKILLS_TOME: 'K'
  };

  var KEYBIND_LABELS = [
    { id: 'MOVE_FORWARD', lbl: 'Move Forward' },
    { id: 'MOVE_LEFT',    lbl: 'Strafe Left' },
    { id: 'MOVE_BACK',    lbl: 'Move Backward' },
    { id: 'MOVE_RIGHT',   lbl: 'Strafe Right' },
    { id: 'SKILL_1',      lbl: 'Ability Slot 1' },
    { id: 'SKILL_2',      lbl: 'Ability Slot 2' },
    { id: 'SKILL_3',      lbl: 'Ability Slot 3' },
    { id: 'SKILL_4',      lbl: 'Ability Slot 4' },
    { id: 'ULTIMATE',     lbl: 'Ultimate Ability' },
    { id: 'BAR_SWAP',     lbl: 'Swap Bar 1 / Bar 2' },
    { id: 'INTERACT',     lbl: 'Context Interact' },
    { id: 'MOUNT',        lbl: 'Summon Riding Mount' },
    { id: 'WORLD_MAP',    lbl: 'Open World Map' },
    { id: 'GEAR_BAG',     lbl: 'Open Gear & Vault' },
    { id: 'SKILLS_TOME',  lbl: 'Open Skills Tome' }
  ];

  var SIX_LANDS_LORE_CODEX = [
    {
      id: 'FIRST_BELL',
      title: 'I. The Fracture of the First-Bell',
      subtitle: 'Ashenhold Basin & Sunken Reliquary Chronicle',
      body: 'Three centuries before the Lantern Watch stood guard on the South Stone Bridge, the First-Bell hung silent beneath Ashenhold Cathedral. Forged from meteoric Bell-Iron and tuned to hold back the Pale-Choir tide, its lower bronze rim cracked when unknown saboteurs pried open the Sunken Reliquary sluice-bolts. Every resonant chime since has awakened dormant relics across the Six Lands.'
    },
    {
      id: 'HOLY_TRINITY',
      title: 'II. Oath of the Four Orders & Weaving',
      subtitle: 'Strict Holy Trinity (Tank, Pure Non-Attacking Cleric & DPS)',
      body: 'Ironclad Vanguards anchor the frontline with Opening Taunts and converging Purple-to-Gold Fury-Blocks. Sanctum Clerics vow strictly zero offensive harm (0.0 enemy damage) -- channeling MEND soothing pulses (+6/+9 Magicka), Sanctuary Wards, and party cleanses while locking [HEAL FOCUS] on wounded allies. Arcane Magi and Shadow Skirmishers exploit Toppled Boss Posture (+35% Exposed damage) and weave gold-lit skills after basic attacks for +15% Power.'
    },
    {
      id: 'SIX_REGIONS',
      title: 'III. Atlas of the Six Lands',
      subtitle: 'Ashenhold, Qadira, Kurgan Ring, Reedhaven, Frostbridge & Thalassa',
      body: 'Beyond Ashenhold Basin (Lv. 1-14) lie five connected territories gated by Hero Level: Qadiran Glass Wastes (Lv. 10+), Steppe & Salt Highlands (Lv. 16+), Reed-Fen Lowlands (Lv. 20+), Frostbridge & Sun-Pass (Lv. 30+), and Tidal Harbor Reach (Lv. 36-50).'
    },
    {
      id: 'RELICS_AND_ESTATES',
      title: 'IV. 52 Relic Sets, Estates & Sovereign Seals',
      subtitle: 'Progression from Ragtag Outrider to Lv. 50 Astral Sovereign',
      body: 'Complete Watch-Captain Vane\'s opening patrol south of the Stone Bridge to earn your first dedicated class weapon and Outrider Riding Steed. Collect 52 hand-crafted 5-piece armor sets across Overland delves, 6 Regional Dungeons, and 4 Weekly Grand Trials, and claim up to 18 Regional City Estates.'
    }
  ];

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function shortestAngleStep(fromRad, toRad, t) {
    var diff = ((toRad - fromRad + Math.PI) % (Math.PI * 2));
    if (diff < 0) diff += Math.PI * 2;
    diff -= Math.PI;
    return fromRad + diff * Math.min(1.0, Math.max(0.0, t));
  }

  function isStartMenuOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  function resolveWorld() {
    if (v238.world) return v238.world;
    var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
    var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
    var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    var c5 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.world;
    v238.world = c1 || c2 || c3 || c4 || c5 || null;
    if (v238.world && v238.world.saveStore && !v238.saveStore) {
      v238.saveStore = v238.world.saveStore;
    }
    return v238.world;
  }

  function resolveSaveStore() {
    if (v238.saveStore) return v238.saveStore;
    var w = resolveWorld();
    if (w && w.saveStore) {
      v238.saveStore = w.saveStore;
      return v238.saveStore;
    }
    var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
    var s2 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.saveStore;
    v238.saveStore = s1 || s2 || null;
    return v238.saveStore;
  }

  function getActiveHeroLevel(ss) {
    var store = ss || resolveSaveStore();
    if (!store || !store.profile) return 1;
    var cid = store.profile.activeClassId || 'ironclad_vanguard';
    var cp = store.getClassProgress ? store.getClassProgress(cid) : { level: 1 };
    return Math.max(1, Number(cp && cp.level) || 1);
  }

  function showToast(msg) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  /* ==========================================================================
   * 1. CSS: BELOW-QUEST NOTIFICATIONS, DARK-GOLDEN HERO BANNER, UN-TRUNCATED
   *    SUB-ZONE PLATE, SPAR REMOVAL, TOP-LEFT CLEARANCE & ESCAPE HUD BAR
   * ========================================================================== */
  function injectV238Styles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v238-launch-fix-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v238-launch-fix-styles';
    st.textContent = [
      'html body #top-right-utils {',
      '  position: fixed !important; top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
      '  right: max(10px, env(safe-area-inset-right, 10px)) !important;',
      '  display: flex !important; gap: 6px !important; align-items: center !important;',
      '  flex-wrap: nowrap !important; transform: translateZ(0) !important; z-index: 20 !important;',
      '}',
      'html body #top-right-utils .v100-tr-medallion {',
      '  position: relative !important; box-sizing: border-box !important;',
      '  height: 30px !important; min-height: 30px !important; max-height: 30px !important;',
      '  justify-content: center !important; padding: 4px 10px !important; flex: 0 0 auto !important;',
      '}',
      'html body #top-right-utils #armory-open-btn { width: 70px !important; min-width: 70px !important; max-width: 70px !important; }',
      'html body #top-right-utils #skills-open-btn { width: 74px !important; min-width: 74px !important; max-width: 74px !important; }',
      'html body #top-right-utils #menu-toggle-btn { width: 72px !important; min-width: 72px !important; max-width: 72px !important; }',
      'html body #gear-alert-badge, html body #skills-alert-badge {',
      '  display: none !important; width: 0 !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important;',
      '}',
      '.v238-corner-pill {',
      '  position: absolute; top: -5px; right: -5px; min-width: 16px; height: 16px;',
      '  padding: 0 4px; border-radius: 8px; font-family: -apple-system, BlinkMacSystemFont, sans-serif;',
      '  font-size: 9px; font-weight: 900; line-height: 14px; text-align: center;',
      '  background: #0f172a; border: 1.5px solid #facc15; color: #fef08a;',
      '  box-shadow: 0 2px 5px rgba(0,0,0,0.88); pointer-events: none; display: none; z-index: 3;',
      '}',
      '.v238-corner-pill.gear { border-color: #4ade80; color: #86efac; }',
      '.v238-corner-pill.active { display: inline-block; }',

      'html body #combat-toast, html body #hud-root #combat-toast {',
      '  position: fixed !important;',
      '  top: calc(70px + env(safe-area-inset-top, 0px)) !important;',
      '  left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
      '  z-index: 10065 !important; pointer-events: none !important;',
      '  background: linear-gradient(180deg, rgba(28, 18, 10, 0.97), rgba(14, 11, 24, 0.99)) !important;',
      '  border: 1.5px solid #d97706 !important; border-radius: 9px !important;',
      '  color: #fef3c7 !important; font-size: 11px !important; font-weight: 800 !important;',
      '  padding: 6px 14px !important; max-width: min(480px, 88vw) !important; text-align: center !important;',
      '  box-shadow: 0 8px 24px rgba(0,0,0,0.94), 0 0 12px rgba(217,119,6,0.38) !important;',
      '}',
      'html body #v100-heraldic-lock-banner {',
      '  top: calc(106px + env(safe-area-inset-top, 0px)) !important; z-index: 10060 !important;',
      '}',

      'html body #spar-duel-btn, html body #v100-end-spar-banner, html body #v100-hybrid-compass-strip {',
      '  display: none !important; pointer-events: none !important; visibility: hidden !important;',
      '}',

      'html body #v11b-subzone-location-plate, html body:not(.desktop-mmo-hud) #v11b-subzone-location-plate {',
      '  top: calc(74px + env(safe-area-inset-top, 0px)) !important;',
      '  right: max(12px, env(safe-area-inset-right, 12px)) !important;',
      '  width: max-content !important; max-width: min(390px, 56vw) !important;',
      '  padding: 3px 10px !important; z-index: 7 !important;',
      '}',
      'html body.desktop-mmo-hud #v11b-subzone-location-plate {',
      '  top: calc(74px + env(safe-area-inset-top, 0px)) !important;',
      '  right: max(12px, env(safe-area-inset-right, 12px)) !important;',
      '  width: max-content !important; max-width: min(410px, 52vw) !important;',
      '}',
      'html body #v11b-sz-region, html body #v11b-sz-landmark {',
      '  white-space: nowrap !important; overflow: visible !important; text-overflow: clip !important; max-width: none !important;',
      '}',

      '#v238-hero-rank-banner {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 6px;',
      '  padding: 4px 8px; margin-bottom: 3px; border-radius: 7px;',
      '  background: linear-gradient(135deg, rgba(84, 34, 5, 0.97), rgba(45, 19, 6, 0.99));',
      '  border: 1.5px solid #d97706; color: #fbbf24;',
      '  font-family: "Cinzel", Georgia, serif; font-size: 10.2px; font-weight: 900;',
      '  text-shadow: 0 1px 2px #000; box-shadow: 0 3px 10px rgba(0,0,0,0.88); pointer-events: none;',
      '}',
      'html body #player-lv-label {',
      '  color: #fbbf24 !important; background: rgba(120, 53, 15, 0.55) !important;',
      '  border: 1px solid rgba(217, 119, 6, 0.75) !important; border-radius: 5px !important;',
      '  padding: 1px 5px !important; text-shadow: 0 1px 2px #000 !important;',
      '}',
      'html body #party-frames-wrap,',
      'html body.v086-boss-hud-up #party-frames-wrap,',
      'html body.v100-boss-active #party-frames-wrap,',
      'html body.desktop-mmo-hud #party-frames-wrap {',
      '  top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
      '  left: max(8px, env(safe-area-inset-left, 8px)) !important;',
      '  width: min(162px, 23vw) !important;',
      '}',
      'html body #v100-loot-ticker {',
      '  top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
      '  left: calc(max(8px, env(safe-area-inset-left, 8px)) + min(162px, 23vw) + 8px) !important;',
      '  width: clamp(116px, calc(50vw - min(22vw, 215px) - min(162px, 23vw) - 20px), 225px) !important;',
      '}',
      'html body .modal-backdrop {',
      '  padding-top: max(12px, env(safe-area-inset-top, 12px)) !important;',
      '  padding-bottom: max(12px, env(safe-area-inset-bottom, 12px)) !important;',
      '}',
      'html body .modal-backdrop .modal-card {',
      '  max-height: calc(100dvh - 24px) !important; margin-top: 0 !important;',
      '}',
      'html body .modal-backdrop .modal-card > div:first-child, html body #gear-drawer > div:first-child {',
      '  top: 0px !important; padding-top: 8px !important;',
      '}',

      '#v238-hud-escape-bar {',
      '  position: fixed; top: calc(40px + env(safe-area-inset-top, 0px));',
      '  right: max(10px, env(safe-area-inset-right, 10px)); z-index: 10055;',
      '  display: flex; align-items: center; gap: 5px; pointer-events: auto;',
      '}',
      'body.v234-pregame-active #v238-hud-escape-bar { display: none !important; }',
      '.v238-esc-pill {',
      '  display: inline-flex; align-items: center; gap: 4px; padding: 4px 9px;',
      '  border-radius: 8px; font-family: "Cinzel", Georgia, serif; font-size: 9.4px; font-weight: 900;',
      '  background: rgba(18, 15, 32, 0.95); border: 1.5px solid rgba(217, 119, 6, 0.82);',
      '  color: #fde68a; cursor: pointer; box-shadow: 0 3px 10px rgba(0,0,0,0.85); white-space: nowrap;',
      '}',
      '.v238-esc-pill:hover { border-color: #fef08a; color: #ffffff; }',
      '.v238-esc-pill.danger {',
      '  background: linear-gradient(135deg, rgba(127, 29, 29, 0.96), rgba(69, 10, 10, 0.99));',
      '  border-color: #fca5a5; color: #fef2f2;',
      '}',

      '#v238-codex-lore-modal .v238-codex-tabs { display: flex; gap: 5px; flex-wrap: wrap; }',
      '#v238-codex-lore-modal .v238-parchment {',
      '  background: linear-gradient(170deg, rgba(28, 23, 44, 0.96), rgba(14, 12, 26, 0.98));',
      '  border: 1.5px solid rgba(212, 175, 55, 0.52); border-radius: 10px; padding: 11px 13px;',
      '  color: #e2e8f0; font-size: 11px; line-height: 1.52;',
      '}',
      '.v238-kb-btn.listening { border-color: #4ade80 !important; color: #86efac !important; box-shadow: 0 0 10px rgba(74,222,128,0.45); }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * 2. GLITCH #3 FIX: AUTHORITATIVE BELOW-QUEST TOAST AUTO-DISMISS (3.5s)
   * ========================================================================== */
  function installToastAutoDismissAndCompassClean() {
    if (typeof document === 'undefined') return;
    var toast = document.getElementById('combat-toast');
    if (toast && !toast.__v238AutoDismissHooked) {
      toast.__v238AutoDismissHooked = true;
      var txtDesc = null;
      try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
      if (txtDesc && txtDesc.get && txtDesc.set) {
        Object.defineProperty(toast, 'textContent', {
          configurable: true,
          get: function () { return txtDesc.get.call(this); },
          set: function (val) {
            var s = String(val === undefined || val === null ? '' : val).trim();
            txtDesc.set.call(this, s);
            if (v238.toastTimer) {
              clearTimeout(v238.toastTimer);
              v238.toastTimer = null;
            }
            if (s) {
              var self = this;
              v238.toastTimer = setTimeout(function () {
                self.style.display = 'none';
                self.classList.remove('active');
                txtDesc.set.call(self, '');
              }, 3500);
            }
          }
        });
      }
    }

    var inner = document.getElementById('compass-track-inner');
    var w = resolveWorld();
    if (inner && w && !isStartMenuOpen() && w.zone !== 'CAMP') {
      var ss = resolveSaveStore();
      var HC = root.LFGHudCombat10B;
      var loc = (HC && HC.resolveHeroSubZoneLabel) ? HC.resolveHeroSubZoneLabel(w, ss) : null;
      var cleanTxt = loc ? (loc.region + ' -- ' + loc.landmark) : (w.zone === 'HOME' ? 'Private City Estate' : 'Dungeon Instance');
      if (inner.textContent !== cleanTxt) inner.textContent = cleanTxt;
    }
  }

  /* ==========================================================================
   * 3. GLITCH #4 FIX: STRICT ACTIVE-CLASS NON-RAGTAG GEAR BADGE & AUTO-EQUIP
   * ========================================================================== */
  function isRealEquippableClassRelic(it, cid, heroLv) {
    if (!it || typeof it !== 'object') return false;
    if (it.isBareFistsPlaceholder || it.isRagtag || it.isStarterRagtag) return false;
    var rar = String(it.rarity || '').toUpperCase();
    if (!rar || rar === 'RAGTAG_WORN' || rar === 'STARTER') return false;
    var nm = String(it.name || it.itemName || '').toLowerCase();
    if (nm.indexOf('ragtag') !== -1 || nm.indexOf('bare wraps') !== -1) return false;
    var wid = String(it.weaponId || it.weaponArchetypeId || '');
    if (wid === 'bare_fists') return false;

    var GS52 = root.LFGGearSets52;
    if (GS52 && typeof GS52.isItemForHeroClass === 'function' && !GS52.isItemForHeroClass(it, cid)) {
      return false;
    }
    var reqC = it.requiredClassId || it.classId || '';
    if (!reqC || reqC !== cid) return false;

    var reqLv = Number(it.requiredLevel || it.minLevel || 1);
    if (Number.isFinite(reqLv) && heroLv > 0 && reqLv > heroLv) return false;

    var Eng = root.LFGEngine;
    var cls = Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get ? Eng.CLASS_MAP.get(cid) : null;
    var isWpn = (it.slot === 'WEAPON' || it.kind === 'WEAPON' || !!wid);
    if (isWpn) {
      if (!wid) return false;
      var allowed = (cls && (cls.allowedWeaponTypes || cls.allowedWeapons)) || null;
      if (Array.isArray(allowed) && allowed.length > 0 && allowed.indexOf(wid) === -1) return false;
      return true;
    }
    var sl = String(it.slot || '').toUpperCase();
    return (sl === 'HEAD' || sl === 'SHOULDERS' || sl === 'CHEST' || sl === 'BREECHES' || sl === 'SHOES');
  }

  function scoreItemPowerStrict(it, cid) {
    if (!it || typeof it !== 'object') return 0;
    if (it.isBareFistsPlaceholder || it.weaponId === 'bare_fists' || it.isRagtag || it.isStarterRagtag) return 0;
    var rar = String(it.rarity || '').toUpperCase();
    if (!rar || rar === 'RAGTAG_WORN' || rar === 'STARTER') return 0;
    var reqC = it.requiredClassId || it.classId;
    if (reqC && reqC !== cid) return 0;
    var rarWeight = { COMMON_IRON: 25, COMMON: 22, RARE_BLUE: 55, EPIC_PURPLE: 90, LEGENDARY_GOLD: 135 };
    var rw = rarWeight[rar] || 20;
    var lv = Math.max(1, Number(it.itemLevel || it.level) || 1);
    var stats = (Number(it.atkBonus || it.atk) || 0) * 1.5 + (Number(it.defBonus || it.def) || 0) * 1.2 + (Number(it.hpBonus) || 0) * 0.12;
    return rw + lv * 6 + stats;
  }

  function countBagUpgradesForActiveClass(ss) {
    if (!ss || !ss.profile) return 0;
    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var heroLv = getActiveHeroLevel(ss);
    var bag = Array.isArray(p.inventory) ? p.inventory : [];
    if (bag.length === 0) return 0;

    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var bestBySlot = {
      WEAPON: Math.max(0, scoreItemPowerStrict(eqW, cid)),
      HEAD: Math.max(0, scoreItemPowerStrict(eqA.HEAD, cid)),
      SHOULDERS: Math.max(0, scoreItemPowerStrict(eqA.SHOULDERS, cid)),
      CHEST: Math.max(0, scoreItemPowerStrict(eqA.CHEST, cid)),
      BREECHES: Math.max(0, scoreItemPowerStrict(eqA.BREECHES, cid)),
      SHOES: Math.max(0, scoreItemPowerStrict(eqA.SHOES, cid))
    };

    var upgrades = {};
    for (var i = 0; i < bag.length; i++) {
      var it = bag[i];
      if (!isRealEquippableClassRelic(it, cid, heroLv)) continue;
      var sl = (it.slot === 'WEAPON' || it.kind === 'WEAPON' || it.weaponId || it.weaponArchetypeId)
        ? 'WEAPON'
        : String(it.slot || '').toUpperCase();
      if (bestBySlot[sl] === undefined) continue;
      var sc = scoreItemPowerStrict(it, cid);
      if (sc > bestBySlot[sl] + 1.5) {
        upgrades[sl] = true;
      }
    }
    return Object.keys(upgrades).length;
  }

  function lockLegacyBadgeSpansAndSyncCornerPills() {
    if (typeof document === 'undefined') return;
    var txtDesc = null;
    try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}

    ['gear-alert-badge', 'skills-alert-badge'].forEach(function (bid) {
      var sp = document.getElementById(bid);
      if (sp && !sp.__v238LockedEmpty) {
        sp.__v238LockedEmpty = true;
        try {
          if (txtDesc && txtDesc.set) txtDesc.set.call(sp, '');
          Object.defineProperty(sp, 'textContent', {
            configurable: true,
            get: function () { return ''; },
            set: function () {}
          });
        } catch (_) {}
      }
    });

    ['v237-gear-corner-pill', 'v237-skills-corner-pill'].forEach(function (oldId) {
      var oldEl = document.getElementById(oldId);
      if (oldEl && oldEl.parentNode) oldEl.parentNode.removeChild(oldEl);
    });

    var armBtn = document.getElementById('armory-open-btn');
    var skBtn = document.getElementById('skills-open-btn');
    if (!armBtn || !skBtn) return;

    var gearPill = document.getElementById('v238-gear-corner-pill');
    if (!gearPill) {
      gearPill = document.createElement('span');
      gearPill.id = 'v238-gear-corner-pill';
      gearPill.className = 'v238-corner-pill gear';
      armBtn.appendChild(gearPill);
    }
    var skPill = document.getElementById('v238-skills-corner-pill');
    if (!skPill) {
      skPill = document.createElement('span');
      skPill.id = 'v238-skills-corner-pill';
      skPill.className = 'v238-corner-pill';
      skBtn.appendChild(skPill);
    }

    var ss = resolveSaveStore();
    if (!ss || !ss.profile) return;
    var cid = ss.profile.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;

    var spPts = cp ? ((Number(cp.unspentSkillPoints) || 0) + (Number(cp.unspentAttributePoints) || 0)) : 0;
    var wantSkTxt = spPts > 0 ? String(spPts) : '';
    if (skPill.dataset.v238Val !== wantSkTxt) {
      skPill.dataset.v238Val = wantSkTxt;
      skPill.textContent = wantSkTxt;
      skPill.classList.toggle('active', spPts > 0);
    }

    var upgCnt = countBagUpgradesForActiveClass(ss);
    var wantGearTxt = upgCnt > 0 ? ('+' + upgCnt) : '';
    if (gearPill.dataset.v238Val !== wantGearTxt) {
      gearPill.dataset.v238Val = wantGearTxt;
      gearPill.textContent = wantGearTxt;
      gearPill.classList.toggle('active', upgCnt > 0);
    }
  }

  /* ==========================================================================
   * 4. GLITCH #5 FIX: STRICT DEC-007 PURE NON-ATTACKING SANCTUM CLERIC
   * ========================================================================== */
  function enforcePureNonAttackingSanctumCleric() {
    var Eng = root.LFGEngine;
    if (Eng && Eng.CLASS_MAP && typeof Eng.CLASS_MAP.get === 'function') {
      var cl = Eng.CLASS_MAP.get('sanctum_cleric');
      if (cl) {
        cl.attacksAllowed = false;
        cl.zeroOffensiveDamage = true;
        cl.roleSummary = 'Pure Sanctuary Healer (Party Heals, Shields, Cleanses & Buffs -- 0.0 Enemy Dmg)';
      }
    }

    if (Eng && Eng.SKILL_MAP && typeof Eng.SKILL_MAP.forEach === 'function') {
      Eng.SKILL_MAP.forEach(function (sk) {
        if (!sk) return;
        var isClericSkill = (
          sk.classId === 'sanctum_cleric' ||
          sk.weaponId === 'healing_staff' ||
          sk.weaponId === 'healing_rod' ||
          sk.requiredWeaponId === 'healing_staff' ||
          sk.requiredWeaponId === 'healing_rod'
        );
        if (!isClericSkill) return;

        var wasOff = !!(sk.isClericOffensive || Number(sk.powerMult) > 0 || Number(sk.damageMult) > 0);
        sk.isClericOffensive = false;
        sk.powerMult = 0.0;
        sk.damageMult = 0.0;
        sk.offensiveDamage = 0;

        if (wasOff || sk.customExec === 'CLERIC_HOLY_SMITE_ATONEMENT') {
          if (sk.skillId === 'wpn_hst_healing_springs') {
            sk.displayName = 'Healing Springs of the World-Tree';
            sk.name = sk.displayName;
            sk.archetypeTag = 'PARTY SPRING MEND + CLEANSE';
            sk.customExec = 'CLERIC_PARTY_HEAL_WARD';
            sk.targetingMode = 'SELF_AOE';
            sk.deliveryMode = 'PARTY_AURA';
            sk.vfxElement = 'HEAL';
            sk.vfxGrammar = 'SELF_RADIAL';
            sk.aoeRadius = 9.5; sk.radiusM = 9.5;
            sk.partyHealScale = 1.52;
            sk.partyBarrierPct = 0.14;
            sk.cleanseParty = true;
            sk.desc = 'Unfurl a 9.5m spring of World-Tree light around your party, restoring Health, purifying 1 affliction, and wrapping allies in a 14% Sanctuary Ward.';
            sk.description = sk.desc;
          } else if (sk.skillId === 'wpn_hrd_chalice_tether') {
            sk.displayName = 'Overflowing Chalice Stream';
            sk.name = sk.displayName;
            sk.archetypeTag = 'SINGLE TRIAGE + BARRIER';
            sk.customExec = 'CLERIC_CLUTCH_SINGLE_RESCUE';
            sk.targetingMode = 'ALLY_SMART';
            sk.deliveryMode = 'ALLY_HEAL';
            sk.vfxElement = 'WATER';
            sk.vfxGrammar = 'HEAL_TETHER';
            sk.range = 16.0; sk.rangeM = 16.0;
            sk.singleHealScale = 1.72;
            sk.singleBarrierPct = 0.20;
            sk.desc = 'Stream pure Fountain of Youth water up to 16.0m into your [HEAL FOCUS] or most injured teammate for a heavy mend and 20% Max HP barrier.';
            sk.description = sk.desc;
          } else {
            sk.displayName = /smite/i.test(sk.displayName || '') ? 'Sanctuary Sun-Well' : (/judgment/i.test(sk.displayName || '') ? 'Choir Sanctuary Grace' : sk.displayName);
            sk.name = sk.displayName;
            sk.archetypeTag = 'SANCTUARY PARTY MEND';
            sk.customExec = 'CLERIC_PARTY_HEAL_WARD';
            sk.targetingMode = 'SELF_AOE';
            sk.deliveryMode = 'PARTY_AURA';
            sk.vfxElement = 'HEAL';
            sk.vfxGrammar = 'SELF_RADIAL';
            sk.aoeRadius = 9.0; sk.radiusM = 9.0;
            sk.partyHealScale = 1.48;
            sk.partyBarrierPct = 0.15;
            sk.desc = 'Bathe all allies within 9.0m in warm First-Bell sanctuary light, restoring Health and granting a 15% Max HP protective ward.';
            sk.description = sk.desc;
          }
          if (sk.morphs && typeof sk.morphs === 'object') {
            Object.keys(sk.morphs).forEach(function (mk) {
              var m = sk.morphs[mk];
              if (!m) return;
              m.powerMult = 0.0;
              m.damageMult = 0.0;
              m.partyHealScale = Math.max(1.35, Number(m.partyHealScale) || 1.55);
              m.desc = 'Enhances ' + sk.displayName + ' with stronger restorative mending and Sanctuary Ward shielding.';
              m.description = m.desc;
            });
          }
        }
      });
    }

    var pureClericSoothingPulse = function (world, hero, isAuto) {
      if (!world || !hero) return false;
      var nowMs = Date.now();
      if (nowMs < (Number(hero.__v238NextClericMendMs) || 0)) return true;

      if (!isAuto && Array.isArray(world.enemies)) {
        var nearEn = null, bestD = 15.5;
        for (var i = 0; i < world.enemies.length; i++) {
          var e = world.enemies[i];
          if (!e || e.hp <= 0) continue;
          var d = Math.hypot((e.x || 0) - (hero.x || 0), (e.z || 0) - (hero.z || 0));
          if (d < bestD) { bestD = d; nearEn = e; }
        }
        if (nearEn) {
          if (nearEn.__v090Overland) nearEn.__v090Aggroed = true;
          world.inCombat = true;
          world.selectedUnitId = nearEn.id;
          if (Array.isArray(world.party)) {
            for (var pi = 0; pi < world.party.length; pi++) {
              var pm = world.party[pi];
              if (pm && !pm.isLocal && pm.hp > 0) pm.targetId = nearEn.id;
            }
          }
        }
      }

      var S120 = root.LFGSkills120;
      var ally = (S120 && typeof S120.resolveFocusedOrSmartTriageAlly === 'function')
        ? S120.resolveFocusedOrSmartTriageAlly(world, hero, 18.0)
        : hero;
      if (!ally) ally = hero;

      if (isAuto && !world.inCombat && ally.hp >= (ally.maxHp || 1200) * 0.99) {
        return true;
      }

      hero.__v238NextClericMendMs = nowMs + 740;
      var step = ((Number(hero.comboStep) || 0) % 3) + 1;
      hero.comboStep = step;
      hero.__v086WeaveWindow = 0.52;
      hero.actionState = { mode: 'SKILL_RELEASE', kind: 'HEAL', timer: 0.24, total: 0.24 };

      var power = Math.max(24, Number(hero.atk || hero.healPower || hero.power) || 50);
      var isThird = (step === 3);
      var mendAmt = Math.max(32, Math.round((52 + power * 1.18) * (isThird ? 1.28 : 1.0)));
      var wasHurt = ally.hp < (ally.maxHp || 1200);
      ally.hp = Math.min(ally.maxHp || 1200, (Number(ally.hp) || 1) + mendAmt);

      var magGain = isThird ? 9 : 6;
      hero.resource = Math.min(hero.maxResource || 100, (Number(hero.resource) || 0) + magGain);
      if (world.inCombat) {
        hero.ultimateCharge = Math.min(100, (Number(hero.ultimateCharge) || 0) + (isThird ? 5 : 3));
      }

      if (world.callbacks && world.callbacks.onSkillVfx) {
        world.callbacks.onSkillVfx({
          grammar: (ally.id === hero.id) ? 'SELF_RADIAL' : 'HEAL_TETHER',
          element: 'HEAL',
          origin: { x: hero.x, y: 1.32, z: hero.z },
          target: { x: ally.x, y: 1.15, z: ally.z },
          radius: 2.2
        });
      }
      if ((wasHurt || !isAuto) && world.callbacks && world.callbacks.onFct) {
        world.callbacks.onFct({
          x: ally.x, y: 1.65, z: ally.z,
          text: '+' + mendAmt + ' Mend',
          color: '#4ade80', kind: 'HEAL_BURST', sourceId: hero.id
        });
      }
      if (!isAuto && world.callbacks && world.callbacks.onSfx) {
        world.callbacks.onSfx('HEAL_CHIME');
      }
      return true;
    };

    if (root.LFGSkills120) {
      root.LFGSkills120.executeBattleClericRadiantSunBolt = pureClericSoothingPulse;
    }

    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && typeof CWP.performPrimaryAction === 'function' && !CWP.__v238ClericZeroDmgGuarded) {
      CWP.__v238ClericZeroDmgGuarded = true;
      var prevPrim = CWP.performPrimaryAction;
      CWP.performPrimaryAction = function (heroArg, isAuto) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        if (h && h.classId === 'sanctum_cleric') {
          return pureClericSoothingPulse(this, h, !!isAuto);
        }
        return prevPrim.apply(this, arguments);
      };
    }

    if (typeof document !== 'undefined') {
      var txtDesc = null;
      try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
      var primLbl = document.getElementById('prim-label');
      var pipLbl = document.getElementById('combo-pip-readout');
      var ss = resolveSaveStore();
      var cid = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
      var isCleric = (cid === 'sanctum_cleric');

      if (primLbl && txtDesc && txtDesc.set) {
        if (!primLbl.__v238ClericLblSetter) {
          primLbl.__v238ClericLblSetter = true;
          Object.defineProperty(primLbl, 'textContent', {
            configurable: true,
            get: function () { return txtDesc.get.call(this); },
            set: function () {
              var ssNow = resolveSaveStore();
              var cNow = (ssNow && ssNow.profile && ssNow.profile.activeClassId) || 'ironclad_vanguard';
              txtDesc.set.call(this, cNow === 'sanctum_cleric' ? 'MEND' : 'ATK');
            }
          });
        }
        txtDesc.set.call(primLbl, isCleric ? 'MEND' : 'ATK');
      }
      if (pipLbl && txtDesc && txtDesc.set) {
        if (!pipLbl.__v238ClericPipSetter) {
          pipLbl.__v238ClericPipSetter = true;
          Object.defineProperty(pipLbl, 'textContent', {
            configurable: true,
            get: function () { return txtDesc.get.call(this); },
            set: function (val) {
              var ssNow = resolveSaveStore();
              var cNow = (ssNow && ssNow.profile && ssNow.profile.activeClassId) || 'ironclad_vanguard';
              txtDesc.set.call(this, cNow === 'sanctum_cleric' ? '0 DMG' : String(val || '1-2-3'));
            }
          });
        }
        if (isCleric) txtDesc.set.call(pipLbl, '0 DMG');
      }
    }
  }

  /* ==========================================================================
   * 5. GLITCH #6 FIX: REMOVE SPARRING TRIAL COMPLETELY
   * ========================================================================== */
  function removeSparringTrialCompletely() {
    var w = resolveWorld();
    if (w && w.isSparring) {
      if (root.LFGPerfSpar11A && typeof root.LFGPerfSpar11A.endFriendlySparCleanly === 'function') {
        root.LFGPerfSpar11A.endFriendlySparCleanly(w, null);
      } else {
        w.isSparring = false;
      }
    }
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && !CWP.__v238SparRemoved) {
      CWP.__v238SparRemoved = true;
      CWP.startFriendlySpar = function () { return { ok: false, removed: true }; };
    }
    if (typeof document !== 'undefined') {
      var sparBtn = document.getElementById('spar-duel-btn');
      if (sparBtn && sparBtn.parentNode) sparBtn.parentNode.removeChild(sparBtn);
      var sparBanner = document.getElementById('v100-end-spar-banner');
      if (sparBanner && sparBanner.parentNode) sparBanner.parentNode.removeChild(sparBanner);
    }
  }

  /* ==========================================================================
   * 6. GLITCH #1 & #2 + EXTRA AUDIT FIXES A & B: OUTERMOST (>240ms) COMPANION
   *    FORMATION SOLVER + 60 FPS ENEMY CHASE VELOCITY & WALK BLEND SYNC
   * ========================================================================== */
  function installOutermostCompanionAndEnemyMotionFix() {
    if (root.LFGPerfSpar11A && root.LFGPerfSpar11A.state) {
      root.LFGPerfSpar11A.state.lodNearMeters = 68.0;
      root.LFGPerfSpar11A.state.lodMidMeters = 98.0;
    }

    var Models = root.LFGModels;
    if (Models && typeof Models.animateHero === 'function' && !Models.__v238CompanionWalkFix) {
      Models.__v238CompanionWalkFix = true;
      var prevAnimH = Models.animateHero;
      Models.animateHero = function (mesh, hero, clockTime, dt) {
        var w = resolveWorld();
        var lh = w && w.getLocalHero ? w.getLocalHero() : null;
        var isComp = !!(w && hero && !hero.isLocal && Array.isArray(w.party) && w.party.indexOf(hero) !== -1);
        var compSpd = hero ? Math.hypot(Number(hero.vx) || 0, Number(hero.vz) || 0) : 0;
        var savedLhVx = lh ? lh.vx : 0;
        var nudged = false;
        if (isComp && !w.inCombat && compSpd > 0.22 && lh && Math.hypot(Number(lh.vx) || 0, Number(lh.vz) || 0) < 0.18) {
          lh.vx = 0.26;
          nudged = true;
        }
        try {
          return prevAnimH.apply(this, arguments);
        } finally {
          if (nudged && lh) lh.vx = savedLhVx;
        }
      };
    }

    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (!CWP) return;
    var curTop = CWP.step || CWP.stepTick;
    if (!curTop || curTop.__v238IsOutermostMotionStep) return;

    var prevStepFn = curTop;
    var v238MotionStep = function (dt) {
      var stepDt = Math.min(0.08, Math.max(0.016, Number(dt) || 0.05));
      var preEnemies = {};
      if (Array.isArray(this.enemies)) {
        for (var ei = 0; ei < this.enemies.length; ei++) {
          var e0 = this.enemies[ei];
          if (e0 && e0.hp > 0 && Number.isFinite(e0.x) && Number.isFinite(e0.z)) {
            preEnemies[e0.id] = { x: e0.x, z: e0.z, yaw: e0.yaw };
          }
        }
      }

      var ss = this.saveStore || resolveSaveStore();
      var actCid = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
      var out = prevStepFn.apply(this, arguments);

      if (actCid === 'sanctum_cleric' && Array.isArray(this.party)) {
        for (var pai = 0; pai < this.party.length; pai++) {
          var pal = this.party[pai];
          if (pal && !pal.isLocal && pal.classId !== 'sanctum_cleric' && pal.__v100RawAiAtk) {
            pal.atk = Math.max(24, Math.round(pal.__v100RawAiAtk));
          }
        }
      }

      if (!this.pausedByStartMenu && Array.isArray(this.enemies)) {
        for (var k = 0; k < this.enemies.length; k++) {
          var en = this.enemies[k];
          if (!en || en.hp <= 0) continue;
          var pre = preEnemies[en.id];
          if (pre) {
            var edx = (Number(en.x) || 0) - pre.x;
            var edz = (Number(en.z) || 0) - pre.z;
            var eJump = Math.hypot(edx, edz);
            if (eJump < 6.0) {
              en.prevX = pre.x;
              en.prevZ = pre.z;
              en.vx = edx / stepDt;
              en.vz = edz / stepDt;
              if (eJump > 0.022 && (en.__v090Aggroed || this.inCombat)) {
                en.prevYaw = Number.isFinite(pre.yaw) ? pre.yaw : en.yaw;
                en.yaw = shortestAngleStep(en.prevYaw || 0, Math.atan2(edx, edz), Math.min(1.0, stepDt * 12.0));
              }
            } else {
              en.prevX = en.x;
              en.prevZ = en.z;
              en.vx = 0;
              en.vz = 0;
            }
          }
        }
      }

      if (this.zone === 'CAMP' && !this.pausedByStartMenu && !this.inCombat && Array.isArray(this.party)) {
        var lh = this.getLocalHero ? this.getLocalHero() : null;
        if (lh && Number.isFinite(lh.x) && Number.isFinite(lh.z)) {
          var OW = root.LFGOpenWorld;
          var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
          var regId = this.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
          var limit = (OW && OW.PLAYABLE_LIMIT) || 123.5;

          var lhSpd = Math.hypot(Number(lh.vx) || 0, Number(lh.vz) || 0);
          if (!Number.isFinite(v238.squadYaw)) {
            v238.squadYaw = Number(lh.yaw) || 0;
          } else if (lhSpd > 0.28) {
            var moveYaw = Math.atan2(lh.vx || 0, lh.vz || 0);
            v238.squadYaw = shortestAngleStep(v238.squadYaw, moveYaw, Math.min(1.0, stepDt * 4.5));
          }

          var fy = v238.squadYaw;
          var backX = -Math.sin(fy), backZ = -Math.cos(fy);
          var rightX = Math.cos(fy), rightZ = -Math.sin(fy);
          var lats = [-2.55, 2.45, 0.0];
          var backs = [2.85, 2.85, 3.95];
          var sIdx = 0;

          for (var ci = 0; ci < this.party.length; ci++) {
            var m = this.party[ci];
            if (!m || m.isLocal || m.hp <= 0) continue;

            m.__v235LockX = NaN;
            m.__v235LockZ = NaN;
            m.__v232SettleX = NaN;
            m.__v232SettleZ = NaN;

            var gx = Math.max(-limit, Math.min(limit, lh.x + backX * backs[sIdx % 3] + rightX * lats[sIdx % 3]));
            var gz = Math.max(-limit, Math.min(limit, lh.z + backZ * backs[sIdx % 3] + rightZ * lats[sIdx % 3]));
            sIdx++;
            if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
              var gSafe = OW.resolveOpenWorldColliders(regId, gx, gz, 0.48);
              gx = gSafe.x; gz = gSafe.z;
            }

            var cs = v238.compState[m.id];
            if (!cs || !Number.isFinite(cs.x) || !Number.isFinite(cs.z) || Math.hypot(gx - cs.x, gz - cs.z) > 22.0) {
              cs = { x: gx, z: gz, vx: 0, vz: 0, yaw: Number(lh.yaw) || fy };
              v238.compState[m.id] = cs;
            }

            var startX = cs.x, startZ = cs.z, startYaw = cs.yaw;
            var dx = gx - startX, dz = gz - startZ;
            var dist = Math.hypot(dx, dz);

            if (dist > 0.16) {
              var maxSpd = lh.activeMountId ? 9.5 : 6.15;
              var wantSpd = dist > 1.75 ? maxSpd : Math.max(1.25, dist * 3.3);
              var stepMove = Math.min(dist, wantSpd * stepDt);
              var nx = startX + (dx / dist) * stepMove;
              var nz = startZ + (dz / dist) * stepMove;
              if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
                var cRes = OW.resolveOpenWorldColliders(regId, nx, nz, 0.44);
                nx = cRes.x; nz = cRes.z;
              }
              cs.x = nx;
              cs.z = nz;
              cs.vx = (nx - startX) / stepDt;
              cs.vz = (nz - startZ) / stepDt;
              if (Math.hypot(cs.vx, cs.vz) > 0.20) {
                cs.yaw = shortestAngleStep(startYaw, Math.atan2(dx, dz), Math.min(1.0, stepDt * 10.5));
              }
            } else {
              cs.x = startX;
              cs.z = startZ;
              cs.vx = 0;
              cs.vz = 0;
              cs.yaw = shortestAngleStep(startYaw, Number(lh.yaw) || fy, Math.min(1.0, stepDt * 6.0));
            }

            m.prevX = startX;
            m.prevZ = startZ;
            m.prevYaw = startYaw;
            m.x = cs.x;
            m.z = cs.z;
            m._renderX = undefined;
            m._renderZ = undefined;
            m.vx = cs.vx;
            m.vz = cs.vz;
            m.yaw = cs.yaw;
            if (P1 && P1.compSmooth) {
              P1.compSmooth[m.id] = { x: cs.x, z: cs.z, vx: cs.vx, vz: cs.vz, yaw: cs.yaw };
            }
          }
        }
      } else if (this.inCombat) {
        v238.compState = {};
      }

      if (this.zone === 'HOME' && !this.pausedByStartMenu) {
        resolveHomeEstateWallsAndFurnitureColliders(this);
      }

      return out;
    };

    v238MotionStep.__v238IsOutermostMotionStep = true;
    if (CWP.step) CWP.step = v238MotionStep;
    else CWP.stepTick = v238MotionStep;
  }

  /* ==========================================================================
   * 7. GLITCH #7 FIX: SIX LANDS CONTINENT & REGIONAL WORLD MAP + TOUCH [PIN]
   * ========================================================================== */
  function checkRegionLock(regionId, ss) {
    var reqLv = REGION_MIN_LVS[regionId] || 1;
    var heroLv = getActiveHeroLevel(ss);
    return { allowed: heroLv >= reqLv, reqLv: reqLv, heroLv: heroLv };
  }

  function syncContinentAndRegionHeaderClean() {
    if (typeof document === 'undefined') return;
    var VC = root.LFGVfxCompass;
    var st = VC && VC.state;
    var Eng = root.LFGEngine;
    if (!st || !Eng || !Eng.WORLD_ATLAS_V070) return;

    var w = resolveWorld();
    var ss = resolveSaveStore();
    var curRegId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var curReg = Eng.WORLD_ATLAS_V070.regions[curRegId] || { name: 'Ashenhold Basin', cityName: 'Ashenhold Sanctuary', levelBand: [1, 14] };
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;

    var titleEl = document.getElementById('v086-map-title');
    var herePill = document.getElementById('v086-map-here-pill');
    var backBtn = document.getElementById('v086-map-back-continent-btn');
    var strip = document.getElementById('v086-map-action-strip');
    var leg = document.getElementById('v100-carto-legend');
    var cityTabs = document.getElementById('v100-carto-city-tabs');
    var allCitiesBtn = document.getElementById('v100-map-all-cities-btn');

    if (herePill) {
      var coordTxt = (lh && w && w.zone === 'CAMP') ? (' [' + Math.round(lh.x || 0) + 'm, ' + Math.round(lh.z || 0) + 'm]') : '';
      herePill.textContent = 'Here: ' + curReg.cityName + coordTxt;
    }
    if (leg) leg.style.display = (st.mapTier === 'REGION') ? 'flex' : 'none';
    if (allCitiesBtn) {
      allCitiesBtn.textContent = (st.mapTier === 'CONTINENT') ? 'My Zone' : '6 Cities';
    }

    if (cityTabs) {
      var isCont = (st.mapTier === 'CONTINENT');
      var tabs = [
        '<button type="button" class="btn' + (isCont ? ' primary' : '') + '" data-v238city="CONTINENT" style="font-size:9.5px;padding:3px 8px;border-color:#fde047;">All 6 Cities Atlas</button>'
      ];
      Object.keys(CONTINENT_CITIES).forEach(function (rid) {
        var meta = CONTINENT_CITIES[rid];
        var g = checkRegionLock(rid, ss);
        var sel = (!isCont && st.mapRegionId === rid);
        var badge = g.allowed ? ('Lv.' + meta.band) : ('LOCKED Lv.' + g.reqLv + '+');
        tabs.push(
          '<button type="button" class="btn' + (sel ? ' primary' : '') + '" data-v238city="' + rid + '" style="font-size:9.2px;padding:3px 7px;' + (!g.allowed ? 'border-color:rgba(239,68,68,0.55);' : '') + '">' +
          esc(meta.city.split(' ')[0]) + ' <span style="color:' + (g.allowed ? '#86efac' : '#fca5a5') + ';font-size:8.4px;font-weight:900;">(' + badge + ')</span></button>'
        );
      });
      cityTabs.innerHTML = tabs.join('');
      cityTabs.querySelectorAll('[data-v238city]').forEach(function (b) {
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var pick = b.getAttribute('data-v238city');
          if (pick === 'CONTINENT') {
            st.mapTier = 'CONTINENT';
          } else {
            st.mapTier = 'REGION';
            st.mapRegionId = pick;
            st.mapZoom = 1.25;
            st.mapPanX = 0; st.mapPanZ = 6;
          }
          syncContinentAndRegionHeaderClean();
          VC.renderCartographicMapFrame();
        });
      });
    }

    if (st.mapTier === 'CONTINENT') {
      if (titleEl) titleEl.textContent = 'The Six Lands World Atlas -- All 6 Cities & Level Requirements';
      if (backBtn) {
        backBtn.style.display = 'inline-flex';
        backBtn.textContent = 'Zoom Current Zone';
      }
      if (strip) {
        strip.innerHTML = '<span style="font-size:10px;color:#fde047;font-weight:800;">Wayshrine Travel:</span>' +
          Object.keys(CONTINENT_CITIES).map(function (rid) {
            var meta = CONTINENT_CITIES[rid];
            var g = checkRegionLock(rid, ss);
            return '<button type="button" class="btn' + (rid === curRegId ? ' primary' : '') + '" data-v238ft="' + rid + '" style="font-size:9.3px;padding:3px 7px;' + (!g.allowed ? 'opacity:0.78;border-color:#ef4444;color:#fecaca;' : '') + '">' +
              (g.allowed ? '' : '[Locked Lv.' + g.reqLv + '+] ') + esc(meta.city.split(' ')[0]) + '</button>';
          }).join('');
        strip.querySelectorAll('[data-v238ft]').forEach(function (b) {
          b.addEventListener('click', function () {
            var rid = b.getAttribute('data-v238ft');
            var g = checkRegionLock(rid, ss);
            if (!g.allowed) {
              showToast('[LOCKED] ' + CONTINENT_CITIES[rid].city + ' requires Hero Lv.' + g.reqLv + '+ (currently Lv.' + g.heroLv + ').');
              return;
            }
            if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.fastTravelToCapitalShrine === 'function') {
              root.LFGPatchV086_HudWorld.fastTravelToCapitalShrine(rid);
            }
          });
        });
      }
    } else {
      var zRid = st.mapRegionId || curRegId;
      var zMeta = CONTINENT_CITIES[zRid] || CONTINENT_CITIES.REG_01_ASHENHOLD_BASIN;
      var zGate = checkRegionLock(zRid, ss);
      if (titleEl) {
        titleEl.textContent = zMeta.short + ' (' + (zGate.allowed ? ('Lv.' + zMeta.band) : ('LOCKED -- Requires Lv.' + zGate.reqLv + '+')) + ') -- Drag to Pan | Tap [Pin] to Mark Waypoint';
      }
      if (backBtn) {
        backBtn.style.display = 'inline-flex';
        backBtn.textContent = '< All 6 Cities Continent';
      }
      if (strip) {
        strip.innerHTML =
          '<button type="button" class="btn' + (zGate.allowed ? ' primary' : '') + '" id="v238-map-ft-btn" style="' + (!zGate.allowed ? 'border-color:#ef4444;color:#fca5a5;' : '') + '">' +
            (zGate.allowed ? ('Fast Travel: ' + esc(zMeta.city)) : ('Locked: Requires Hero Lv.' + zGate.reqLv + '+ (Now Lv.' + zGate.heroLv + ')')) +
          '</button>' +
          '<button type="button" class="btn" id="v238-map-cont-btn" style="border-color:#fde047;color:#fef08a;">View All 6 Cities Continent</button>';
        document.getElementById('v238-map-ft-btn').addEventListener('click', function () {
          if (!zGate.allowed) {
            showToast('[LOCKED] ' + zMeta.city + ' unlocks at Hero Lv.' + zGate.reqLv + '+ (currently Lv.' + zGate.heroLv + ').');
            return;
          }
          if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.fastTravelToCapitalShrine === 'function') {
            root.LFGPatchV086_HudWorld.fastTravelToCapitalShrine(zRid);
          }
        });
        document.getElementById('v238-map-cont-btn').addEventListener('click', function () {
          st.mapTier = 'CONTINENT';
          syncContinentAndRegionHeaderClean();
          VC.renderCartographicMapFrame();
        });
      }
    }
  }

  function installWorldMapContinentAndPinFixes() {
    var VC = root.LFGVfxCompass;
    if (!VC || !VC.state || VC.__v238WorldMapFixed) return;
    VC.__v238WorldMapFixed = true;

    var origRender = VC.renderCartographicMapFrame;
    VC.renderCartographicMapFrame = function () {
      var st = VC.state;
      if (typeof document === 'undefined') return;
      var modal = document.getElementById('v086-world-map-modal');
      var canvas = document.getElementById('v100-carto-canvas');
      if (!modal || !modal.classList.contains('active') || !canvas) return;

      if (st.mapTier === 'CONTINENT') {
        var rect = canvas.getBoundingClientRect();
        var cw = Math.max(240, Math.floor(rect.width));
        var ch = Math.max(180, Math.floor(rect.height));
        var dpr = Math.min(root.devicePixelRatio || 1, 2);
        if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
          canvas.width = Math.floor(cw * dpr);
          canvas.height = Math.floor(ch * dpr);
        }
        var ctx = canvas.getContext('2d');
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, cw, ch);

        if (!st.continentCanvas && typeof origRender === 'function') {
          try { origRender.call(VC); } catch (_) {}
        }
        if (st.continentCanvas) {
          if (!st.continentCanvas.__v238Cleaned && st.continentCanvas.getContext) {
            st.continentCanvas.__v238Cleaned = true;
            var bCtx = st.continentCanvas.getContext('2d');
            if (bCtx) {
              bCtx.fillStyle = '#132b3c';
              bCtx.fillRect(16, 14, 250, 56);
            }
          }
          ctx.drawImage(st.continentCanvas, 0, 0, cw, ch);
        } else {
          ctx.fillStyle = '#102436';
          ctx.fillRect(0, 0, cw, ch);
        }

        ctx.fillStyle = 'rgba(14, 12, 26, 0.95)';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 1.8;
        ctx.fillRect(12, 10, 216, 38);
        ctx.strokeRect(12, 10, 216, 38);
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 12px Georgia, serif';
        ctx.textAlign = 'left';
        ctx.fillText('THE SIX LANDS ATLAS', 20, 25);
        ctx.fillStyle = '#cbd5e1';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('Tap any City Crest to Zoom Zone Map', 20, 39);

        var sx = cw / 1024.0;
        var sy = ch / 640.0;
        var w = resolveWorld();
        var ss = resolveSaveStore();
        var curRegId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
        st.activePins = [];

        Object.keys(CONTINENT_CITIES).forEach(function (rid) {
          var lay = CONTINENT_CITIES[rid];
          var px = lay.x * sx;
          var py = lay.y * sy;
          var isHere = (rid === curRegId);
          var gate = checkRegionLock(rid, ss);

          if (!gate.allowed) {
            var fg = ctx.createRadialGradient(px, py, 8, px, py, 78);
            fg.addColorStop(0, 'rgba(20, 14, 12, 0.62)');
            fg.addColorStop(1, 'rgba(20, 14, 12, 0.0)');
            ctx.fillStyle = fg;
            ctx.beginPath(); ctx.arc(px, py, 78, 0, Math.PI * 2); ctx.fill();
          }

          if (isHere) {
            ctx.strokeStyle = '#fde047';
            ctx.lineWidth = 2.6;
            ctx.beginPath(); ctx.arc(px, py, 19, 0, Math.PI * 2); ctx.stroke();
          }

          ctx.fillStyle = gate.allowed ? '#0f172a' : '#2b1115';
          ctx.strokeStyle = gate.allowed ? lay.color : '#ef4444';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(px, py - 10); ctx.lineTo(px + 8, py); ctx.lineTo(px, py + 10); ctx.lineTo(px - 8, py);
          ctx.closePath();
          ctx.fill(); ctx.stroke();

          var bw = 148, bh = 30;
          ctx.fillStyle = 'rgba(11, 9, 22, 0.95)';
          ctx.strokeStyle = isHere ? '#fde047' : (gate.allowed ? lay.color : '#ef4444');
          ctx.lineWidth = isHere ? 2.0 : 1.4;
          ctx.fillRect(px - bw * 0.5, py + 12, bw, bh);
          ctx.strokeRect(px - bw * 0.5, py + 12, bw, bh);

          ctx.fillStyle = '#f8fafc';
          ctx.font = 'bold 10.2px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText(lay.short, px, py + 24);

          ctx.fillStyle = isHere ? '#fde047' : (gate.allowed ? '#86efac' : '#fca5a5');
          ctx.font = 'bold 8.8px sans-serif';
          var statusTxt = gate.allowed
            ? ('UNLOCKED (Lv.' + lay.band + ')' + (isHere ? ' * HERE' : ''))
            : ('LOCKED -- REQ. LV.' + gate.reqLv + '+');
          ctx.fillText(statusTxt, px, py + 36.5);

          st.activePins.push({
            cx: px, cy: py + 14, hitR: 46,
            title: lay.short + ' (' + lay.city + ')',
            sub: gate.allowed ? 'Tap to Zoom Regional Map' : ('Locked Territory -- Requires Hero Lv.' + gate.reqLv + '+ (Tap to Preview Map)'),
            color: gate.allowed ? lay.color : '#fca5a5',
            zoomToRegion: rid
          });
        });

        ctx.restore();
        return;
      }

      if (typeof origRender === 'function') {
        origRender.apply(this, arguments);
      }
    };

    if (typeof document !== 'undefined' && !document.__v238MapControlsBound) {
      document.__v238MapControlsBound = true;

      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var st = VC.state;

        if (t.closest('#v100-map-all-cities-btn')) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          st.mapTier = (st.mapTier === 'CONTINENT') ? 'REGION' : 'CONTINENT';
          if (st.mapTier === 'REGION' && !st.mapRegionId) {
            var w = resolveWorld();
            st.mapRegionId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          }
          syncContinentAndRegionHeaderClean();
          VC.renderCartographicMapFrame();
          return;
        }
        if (t.closest('#v086-map-back-continent-btn')) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          if (st.mapTier === 'REGION') {
            st.mapTier = 'CONTINENT';
          } else {
            var w2 = resolveWorld();
            st.mapTier = 'REGION';
            st.mapRegionId = (w2 && w2.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          }
          syncContinentAndRegionHeaderClean();
          VC.renderCartographicMapFrame();
          return;
        }
        if (t.closest('#v100-map-center-me')) {
          setTimeout(function () {
            syncContinentAndRegionHeaderClean();
            VC.renderCartographicMapFrame();
          }, 15);
          return;
        }
        if (t.closest('#v11c-hub-map-tile, #compass-ribbon, #v100-minimap-canvas, #v11c-open-world-map-from-set')) {
          setTimeout(function () {
            syncContinentAndRegionHeaderClean();
            VC.renderCartographicMapFrame();
          }, 25);
        }
      }, true);

      var pinDown = null;
      document.addEventListener('pointerdown', function (ev) {
        var stage = document.getElementById('v100-carto-stage');
        if (!stage || !ev.target || !stage.contains(ev.target)) return;
        if (ev.target.closest && ev.target.closest('button')) return;
        pinDown = { x: ev.clientX, y: ev.clientY, t: Date.now() };
      }, true);

      document.addEventListener('pointerup', function (ev) {
        if (!pinDown) return;
        var moved = Math.hypot(ev.clientX - pinDown.x, ev.clientY - pinDown.y);
        var dtMs = Date.now() - pinDown.t;
        pinDown = null;
        var st = VC.state;
        var canvas = document.getElementById('v100-carto-canvas');
        var stage = document.getElementById('v100-carto-stage');
        if (!st || !canvas || !stage || moved > 24 || dtMs > 650) return;

        if (st.mapTier === 'CONTINENT') {
          var rC = canvas.getBoundingClientRect();
          var lx = ev.clientX - rC.left, ly = ev.clientY - rC.top;
          var pins = st.activePins || [];
          for (var i = pins.length - 1; i >= 0; i--) {
            if (Math.hypot(lx - pins[i].cx, ly - pins[i].cy) <= (pins[i].hitR || 44) && pins[i].zoomToRegion) {
              ev.stopImmediatePropagation();
              st.mapTier = 'REGION';
              st.mapRegionId = pins[i].zoomToRegion;
              st.mapZoom = 1.25;
              st.mapPanX = 0; st.mapPanZ = 6;
              syncContinentAndRegionHeaderClean();
              VC.renderCartographicMapFrame();
              return;
            }
          }
          return;
        }

        if (st.waypointMode && st.mapTier === 'REGION') {
          ev.stopImmediatePropagation();
          var rect = canvas.getBoundingClientRect();
          var viewMeters = 260.0 / Math.max(0.88, st.mapZoom || 1.25);
          var pxPerM = Math.min(rect.width, rect.height) / viewMeters;
          var wx = Math.max(-123, Math.min(123, (st.mapPanX || 0) + ((ev.clientX - rect.left) - rect.width * 0.5) / pxPerM));
          var wz = Math.max(-123, Math.min(123, (st.mapPanZ || 0) + ((ev.clientY - rect.top) - rect.height * 0.5) / pxPerM));
          var w = resolveWorld();
          var regId = st.mapRegionId || (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          st.customWaypoint = { regionId: regId, x: wx, z: wz };
          st.waypointMode = false;
          stage.classList.remove('waypoint-arm');
          var wpBtn = document.getElementById('v100-map-waypoint-btn');
          if (wpBtn) {
            wpBtn.classList.remove('primary');
            wpBtn.textContent = 'Clr Pin';
          }
          VC.renderCartographicMapFrame();
          showToast('Map Pin Placed at [' + Math.round(wx) + 'm, ' + Math.round(wz) + 'm] -- Tracked on Compass & 3D Sky-Beam!');
        }
      }, true);
    }
  }

  /* ==========================================================================
   * 8. GLITCH #8 & #9 FIX: DARK-GOLDEN HERO BANNER, FULL FREEZE-BREAKER
   *    [UNSTICK], AND ALWAYS-ACCESSIBLE TOP-RIGHT [UNSTICK | EXIT MENU] BAR
   * ========================================================================== */
  function syncDarkGoldenHeroBannerAndEscapeBar() {
    if (typeof document === 'undefined') return;
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var Eng = root.LFGEngine;

    var oldZ = document.getElementById('v237-zone-exit-hud-btn');
    if (oldZ && oldZ.parentNode) oldZ.parentNode.removeChild(oldZ);

    var partyWrap = document.getElementById('party-frames-wrap');
    if (partyWrap && ss && ss.profile) {
      var banner = document.getElementById('v238-hero-rank-banner');
      if (!banner) {
        banner = document.createElement('div');
        banner.id = 'v238-hero-rank-banner';
        partyWrap.insertBefore(banner, partyWrap.firstChild);
      }
      var cid = ss.profile.activeClassId || 'ironclad_vanguard';
      var lv = getActiveHeroLevel(ss);
      var cls = (Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get) ? Eng.CLASS_MAP.get(cid) : null;
      var clsNm = (cls && cls.displayName) || cid.replace(/_/g, ' ');
      var goldVal = Math.floor(Number(ss.profile.gold) || 0);
      var wantSig = 'Lv.' + lv + ' ' + clsNm + ':' + goldVal;
      if (banner.dataset.v238Sig !== wantSig) {
        banner.dataset.v238Sig = wantSig;
        banner.innerHTML = '<span>' + esc('Lv.' + lv + ' ' + clsNm) + '</span><span style="color:#fde68a;font-size:9px;">' + goldVal + 'g</span>';
      }
    }

    var escBar = document.getElementById('v238-hud-escape-bar');
    if (!escBar && document.body) {
      escBar = document.createElement('div');
      escBar.id = 'v238-hud-escape-bar';
      escBar.innerHTML =
        '<button type="button" class="v238-esc-pill danger" id="v238-zone-leave-btn" style="display:none;"></button>' +
        '<button type="button" class="v238-esc-pill" id="v238-quick-unstick-btn" title="Unfreeze Controls & Move Hero to Clear Ground">Unstick</button>' +
        '<button type="button" class="v238-esc-pill" id="v238-quick-title-btn" title="Save & Return to Hero Select Menu">Exit Menu</button>';
      document.body.appendChild(escBar);

      document.getElementById('v238-zone-leave-btn').addEventListener('click', function (ev) {
        ev.stopPropagation();
        exitCurrentInstancedZoneCleanly();
      });
      document.getElementById('v238-quick-unstick-btn').addEventListener('click', function (ev) {
        ev.stopPropagation();
        performFullFreezeRecoveryAndUnstick(false);
      });
      document.getElementById('v238-quick-title-btn').addEventListener('click', function (ev) {
        ev.stopPropagation();
        performFullFreezeRecoveryAndUnstick(true);
        if (root.LFGPerfSpar11A && typeof root.LFGPerfSpar11A.reopenHeroSelectCleanly === 'function') {
          root.LFGPerfSpar11A.reopenHeroSelectCleanly();
        }
      });
    }

    if (escBar) {
      var pgOpen = isStartMenuOpen();
      escBar.style.display = pgOpen ? 'none' : 'flex';
      var leaveBtn = document.getElementById('v238-zone-leave-btn');
      if (leaveBtn && w) {
        var leaveLbl = w.zone === 'HOME' ? 'Exit Estate' : (w.zone === 'DUNGEON' ? 'Leave Dungeon' : '');
        if (!leaveLbl) {
          leaveBtn.style.display = 'none';
        } else {
          if (leaveBtn.textContent !== leaveLbl) leaveBtn.textContent = leaveLbl;
          leaveBtn.style.display = 'inline-flex';
        }
      }
    }
  }

  function performFullFreezeRecoveryAndUnstick(silent) {
    var w = resolveWorld();
    if (!w) return false;

    w.pausedByStartMenu = false;
    w.armedSkillId = null;
    if (w.isSparring) w.isSparring = false;

    if (typeof document !== 'undefined') {
      if (document.pointerLockElement && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (_) {}
      }
      var furnDone = document.getElementById('v100-s10d-done-btn') || document.getElementById('furn-done-btn');
      var furnBar = document.getElementById('furniture-studio-bar');
      if (furnBar && furnBar.classList.contains('active')) {
        if (furnDone) { try { furnDone.click(); } catch (_) {} }
        furnBar.classList.remove('active');
      }
      if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.endEstateTourIfActive === 'function') {
        root.LFGPatchV086_HudWorld.endEstateTourIfActive(true);
      }
      ['hud-menu-drawer', 'gear-drawer'].forEach(function (did) {
        var d = document.getElementById(did);
        if (d) d.classList.remove('open');
      });
      var modals = document.querySelectorAll('.modal-backdrop.active');
      for (var mi = 0; mi < modals.length; mi++) modals[mi].classList.remove('active');
      var hostPause = document.getElementById('host-pause-overlay');
      if (hostPause) hostPause.style.display = 'none';
      var orientGuard = document.getElementById('orientation-guard');
      if (orientGuard) orientGuard.style.display = 'none';

      if (typeof PointerEvent === 'function') {
        [root, document.getElementById('joystick-zone'), document.getElementById('camera-pan-zone')].forEach(function (el) {
          if (!el || !el.dispatchEvent) return;
          for (var pid = 0; pid <= 6; pid++) {
            try { el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: pid, bubbles: true })); } catch (_) {}
          }
        });
      }
      var knob = document.getElementById('joystick-knob');
      if (knob) knob.style.transform = 'translate(0px,0px)';
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return false;

    if (lh.isBlocking && typeof w.performDefensiveAction === 'function') {
      try { w.performDefensiveAction(lh, false); } catch (_) {}
    }
    lh.isBlocking = false;
    lh.actionState = null;
    lh.pendingCast = null;
    lh.dodgeTimer = 0;
    lh.stunTimer = 0;
    lh.moveX = 0;
    lh.moveZ = 0;
    lh.vx = 0;
    lh.vz = 0;
    if (lh.hp <= 0) lh.hp = Math.max(1, Math.round((lh.maxHp || 1200) * 0.5));

    if (!silent) {
      var OW = root.LFGOpenWorld;
      var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
      var nx = Number.isFinite(lh.x) ? lh.x : 0.0;
      var nz = Number.isFinite(lh.z) ? lh.z : 8.0;

      if (w.zone === 'HOME') {
        nx = 0.0; nz = 5.2;
      } else if (w.zone === 'DUNGEON') {
        nx = 0.0; nz = 6.0;
      } else {
        if (nz > 30.0 && nz < 74.0 && Math.abs(nx) < 20.0) {
          nx = 0.0; nz = 54.0;
        } else if (Math.hypot(nx, nz) <= 32.0) {
          nx = 0.0; nz = 8.0;
        } else {
          var dC = Math.hypot(nx, nz) || 1;
          nx -= (nx / dC) * 3.6;
          nz -= (nz / dC) * 3.6;
          if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
            var cPos = OW.resolveOpenWorldColliders(regId, nx, nz, 0.62);
            nx = cPos.x; nz = cPos.z;
          }
        }
      }

      lh.x = nx; lh.z = nz;
      lh.prevX = nx; lh.prevZ = nz;
      lh._renderX = nx; lh._renderZ = nz;
      v238.compState = {};
      showToast('Controls Unfrozen & Hero Unstuck to Clear Ground!');
    }
    return true;
  }

  function exitCurrentInstancedZoneCleanly() {
    performFullFreezeRecoveryAndUnstick(true);
    var w = resolveWorld();
    if (!w) return;
    if (w.zone === 'HOME' || w.zone === 'DUNGEON') {
      var wasHome = (w.zone === 'HOME');
      w.inCombat = false;
      if (typeof w.enterCamp === 'function') {
        w.enterCamp();
      }
      showToast(wasHome ? 'Exited Estate to Sanctuary Courtyard.' : 'Left Dungeon -- Returned to Sanctuary Courtyard.');
    }
  }

  /* ==========================================================================
   * 9. PRESERVED V237 FEATURES: HOME EXIT DE-FLICKER, ESTATE COLLIDERS & TAP-MOVE,
   *    LORE/TUTORIAL MODAL, KEYBIND REMAPPER, [AUTO-EQUIP BEST] & ?v=238 SYNC
   * ========================================================================== */
  function isWalkOverFloorProp(f) {
    if (!f) return true;
    var s = (String(f.kind || '') + ' ' + String(f.label || '')).toLowerCase();
    return /rug|carpet|mat|mosaic|runner|petal|decal|tile|circle/.test(s);
  }

  function computeNormalizedPropScale(f) {
    var userMul = Number(f && f.__v237UserScale);
    if (!Number.isFinite(userMul) || userMul <= 0) {
      var rawS = Number(f && f.scale) || 1.0;
      userMul = (rawS > 0.3 && rawS < 2.6) ? rawS : 1.0;
      if (f) f.__v237UserScale = userMul;
    }
    var k = (String((f && f.kind) || '') + ' ' + String((f && f.label) || '')).toLowerCase();
    var baseFactor = /tree|fountain|statue|throne|canopy|arch|pillar|hearth|forge|chandelier|gazebo/.test(k) ? 0.76
      : (/rug|carpet|table|banquet|bed|bookshelf|wardrobe|altar/.test(k) ? 0.82 : 0.88);
    return Math.max(0.45, Math.min(2.15, userMul * baseFactor));
  }

  function resolveHomeEstateWallsAndFurnitureColliders(world) {
    if (!world || world.zone !== 'HOME' || world.pausedByStartMenu) return;
    var ss = world.saveStore || resolveSaveStore();
    var E18 = root.LFGEstates18;
    var spec = (E18 && typeof E18.getActiveEstateSpec === 'function') ? E18.getActiveEstateSpec(world, ss) : null;
    var tier = (spec && spec.tier) || 'STARTER';
    var hallR = (spec && Number(spec.hallRadius)) || 16.0;
    var units = Array.isArray(world.party) ? world.party : [];
    var props = (ss && ss.profile && Array.isArray(ss.profile.placedFurnishings)) ? ss.profile.placedFurnishings : [];
    var studioBar = typeof document !== 'undefined' ? document.getElementById('furniture-studio-bar') : null;
    var editingDecor = !!(studioBar && studioBar.classList.contains('active'));

    for (var ui = 0; ui < units.length; ui++) {
      var u = units[ui];
      if (!u || u.hp <= 0 || !Number.isFinite(u.x) || !Number.isFinite(u.z)) continue;
      var ux = u.x, uz = u.z;
      if (tier === 'STARTER') {
        ux = Math.max(-7.85, Math.min(7.85, ux));
        uz = Math.max(-6.95, Math.min(8.15, uz));
      } else if (tier === 'MANOR') {
        var maxX = (uz >= -6.4 && uz <= 4.0) ? 12.4 : 8.75;
        ux = Math.max(-maxX, Math.min(maxX, ux));
        uz = Math.max(-10.7, Math.min(10.7, uz));
      } else {
        var rNow = Math.hypot(ux, uz);
        var limR = Math.max(14.0, hallR - 1.35);
        if (rNow > limR) { ux *= (limR / rNow); uz *= (limR / rNow); }
      }
      if (!editingDecor) {
        for (var pi = 0; pi < props.length; pi++) {
          var pr = props[pi];
          if (!pr || pr.isPreviewGhost || (pr.zonePlaced && pr.zonePlaced !== 'HOME')) continue;
          if (Number(pr.y || 0) > 1.35 || isWalkOverFloorProp(pr)) continue;
          var sc = computeNormalizedPropScale(pr);
          var hx = Math.max(0.38, Math.min(2.4, (Number(pr.hx) || 0.72) * sc)) + 0.34;
          var hz = Math.max(0.38, Math.min(2.4, (Number(pr.hz) || 0.72) * sc)) + 0.34;
          var dx = ux - (Number(pr.x) || 0), dz = uz - (Number(pr.z) || 0);
          if (Math.abs(dx) > hx + 1.2 || Math.abs(dz) > hz + 1.2) continue;
          var yaw = Number(pr.yaw) || ((Number(pr.rotDeg) || 0) * Math.PI / 180);
          var c = Math.cos(-yaw), s = Math.sin(-yaw);
          var lx = dx * c - dz * s, lz = dx * s + dz * c;
          if (Math.abs(lx) < hx && Math.abs(lz) < hz) {
            if ((hx - Math.abs(lx)) < (hz - Math.abs(lz))) lx = (lx >= 0 ? hx : -hx);
            else lz = (lz >= 0 ? hz : -hz);
            var c2 = Math.cos(yaw), s2 = Math.sin(yaw);
            ux = (Number(pr.x) || 0) + (lx * c2 - lz * s2);
            uz = (Number(pr.z) || 0) + (lx * s2 + lz * c2);
          }
        }
      }
      if (Math.abs(ux - u.x) > 0.0005 || Math.abs(uz - u.z) > 0.0005) {
        var dX = ux - u.x, dZ = uz - u.z;
        u.x = ux; u.z = uz;
        if (Number.isFinite(u.prevX)) u.prevX += dX;
        if (Number.isFinite(u.prevZ)) u.prevZ += dZ;
      }
    }
  }

  function installContextPillDeFlickerAndDecorTap() {
    if (typeof document === 'undefined') return;
    var ctxPill = document.getElementById('context-action-pill');
    if (ctxPill && !ctxPill.__v238DeFlickered) {
      ctxPill.__v238DeFlickered = true;
      var txtDesc = null;
      try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
      if (txtDesc && txtDesc.get && txtDesc.set) {
        Object.defineProperty(ctxPill, 'textContent', {
          configurable: true,
          get: function () { return txtDesc.get.call(this); },
          set: function (val) {
            var s = String(val === undefined || val === null ? '' : val);
            var w = resolveWorld();
            if (w && w.zone === 'HOME' && (/Return to Open World Courtyard/i.test(s) || /Exit .*Estate to Courtyard/i.test(s))) {
              var spec = (root.LFGEstates18 && root.LFGEstates18.getActiveEstateSpec)
                ? root.LFGEstates18.getActiveEstateSpec(w, w.saveStore)
                : null;
              s = 'Exit ' + ((spec && spec.cityName) ? (spec.cityName + ' ') : '') + 'Estate to Courtyard [F]';
            }
            if (txtDesc.get.call(this) !== s) txtDesc.set.call(this, s);
          }
        });
      }
    }

    if (!document.__v238DecorTapBound) {
      document.__v238DecorTapBound = true;
      var panZone = document.getElementById('camera-pan-zone') || document.getElementById('webgl-canvas');
      if (panZone) {
        panZone.addEventListener('pointerdown', function (ev) {
          v238.tapStart = { x: ev.clientX, y: ev.clientY, t: Date.now() };
        }, false);
        panZone.addEventListener('pointerup', function (ev) {
          if (!v238.tapStart) return;
          var moved = Math.hypot(ev.clientX - v238.tapStart.x, ev.clientY - v238.tapStart.y);
          var dtMs = Date.now() - v238.tapStart.t;
          v238.tapStart = null;
          if (moved > 14 || dtMs > 420) return;
          var bar = document.getElementById('furniture-studio-bar');
          var w = resolveWorld();
          var ss = resolveSaveStore();
          var T = root.THREE;
          if (!bar || !bar.classList.contains('active') || !w || w.zone !== 'HOME' || !ss || !ss.profile || !T) return;
          var cam = (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.camera) ||
                    (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.camera) ||
                    (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera);
          if (!cam) return;
          if (!v238.raycaster) {
            v238.raycaster = new T.Raycaster();
            v238.ndcVec = new T.Vector2();
            v238.floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
            v238.hitVec = new T.Vector3();
          }
          v238.ndcVec.set((ev.clientX / Math.max(320, root.innerWidth || 800)) * 2 - 1, -(ev.clientY / Math.max(240, root.innerHeight || 450)) * 2 + 1);
          v238.raycaster.setFromCamera(v238.ndcVec, cam);
          var hit = v238.raycaster.ray.intersectPlane(v238.floorPlane, v238.hitVec);
          if (!hit) return;
          var props = (ss.profile.placedFurnishings || []).filter(function (f) { return f && (!f.zonePlaced || f.zonePlaced === 'HOME'); });
          if (props.length === 0) return;
          var nearProp = null, bestD = 1.38;
          for (var i = 0; i < props.length; i++) {
            var d = Math.hypot((props[i].x || 0) - hit.x, (props[i].z || 0) - hit.z);
            if (d < bestD) { bestD = d; nearProp = props[i]; }
          }
          if (nearProp && nearProp.uid !== v238.selectedFurnUid) {
            v238.selectedFurnUid = nearProp.uid;
            w.selectedFurnitureUid = nearProp.uid;
            showToast('Selected ' + (nearProp.label || 'Furnishing') + ' -- tap any floor spot to relocate!');
            return;
          }
          var activeProp = props.find(function (f) { return f.uid === (v238.selectedFurnUid || w.selectedFurnitureUid); }) ||
                           props.find(function (f) { return f.isPreviewGhost; }) ||
                           props[props.length - 1];
          if (!activeProp) return;
          var spec = (root.LFGEstates18 && root.LFGEstates18.getActiveEstateSpec) ? root.LFGEstates18.getActiveEstateSpec(w, ss) : null;
          var maxR = Math.max(7.4, ((spec && spec.hallRadius) || 16.0) - 1.8);
          var tx = Math.round(hit.x * 4) / 4, tz = Math.round(hit.z * 4) / 4;
          if (spec && spec.tier === 'STARTER') {
            tx = Math.max(-7.3, Math.min(7.3, tx));
            tz = Math.max(-6.4, Math.min(7.5, tz));
          } else if (Math.hypot(tx, tz) > maxR) {
            var hr = Math.hypot(tx, tz);
            tx *= (maxR / hr); tz *= (maxR / hr);
          }
          activeProp.x = tx; activeProp.z = tz;
          v238.selectedFurnUid = activeProp.uid;
          w.selectedFurnitureUid = activeProp.uid;
          ss.save();
        }, false);
      }
    }
  }

  function autoEquipBestGearFromBag() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!ss || !ss.profile) return;
    if (w && w.inCombat) {
      showToast('Finish active combat before swapping equipped gear!');
      return;
    }
    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var heroLv = getActiveHeroLevel(ss);
    var bag = Array.isArray(p.inventory) ? p.inventory : [];
    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var slots = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
    var equippedCount = 0;

    for (var si = 0; si < slots.length; si++) {
      var sl = slots[si];
      var curItem = (sl === 'WEAPON') ? eqW : eqA[sl];
      var bestScore = Math.max(0, scoreItemPowerStrict(curItem, cid));
      var bestCand = null;
      for (var bi = 0; bi < bag.length; bi++) {
        var cand = bag[bi];
        if (!isRealEquippableClassRelic(cand, cid, heroLv)) continue;
        var cSlot = (cand.slot === 'WEAPON' || cand.kind === 'WEAPON' || cand.weaponId || cand.weaponArchetypeId) ? 'WEAPON' : String(cand.slot || '').toUpperCase();
        if (cSlot !== sl) continue;
        var cScore = scoreItemPowerStrict(cand, cid);
        if (cScore > bestScore + 1.5) {
          bestScore = cScore;
          bestCand = cand;
        }
      }
      if (bestCand) {
        var iid = bestCand.itemId || bestCand.id;
        var eqFn = ss.equipInventoryItemOutOfCombat || ss.equipItem;
        if (typeof eqFn === 'function') {
          var r = eqFn.call(ss, iid, false);
          if (!r || r.ok !== false) equippedCount++;
        }
        bag = Array.isArray(p.inventory) ? p.inventory : [];
      }
    }
    if (equippedCount > 0) {
      ss.save();
      if (w && typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
      if (w && typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
      showToast('Auto-Equipped ' + equippedCount + ' stronger relic' + (equippedCount === 1 ? '' : 's') + ' from Carry Bag!');
    } else {
      showToast('You already have your strongest Carry Bag relics equipped!');
    }
    lockLegacyBadgeSpansAndSyncCornerPills();
  }

  function openCodexLoreAndTutorialModal() {
    if (typeof document === 'undefined' || !document.body) return;
    var modal = document.getElementById('v238-codex-lore-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'v238-codex-lore-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML =
        '<div class="modal-card" style="max-width:680px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<strong style="color:#fde047;font-size:14px;">Six Lands Lore Codex &amp; Adventurer\'s Tutorial</strong>' +
            '<button type="button" class="btn v100-red-close-btn" id="v238-codex-close-btn">Close</button>' +
          '</div>' +
          '<div id="v238-codex-body" style="display:flex;flex-direction:column;gap:8px;"></div>' +
        '</div>';
      document.body.appendChild(modal);
      document.getElementById('v238-codex-close-btn').addEventListener('click', function () {
        modal.classList.remove('active');
      });
    }
    var renderBody = function () {
      var body = document.getElementById('v238-codex-body');
      if (!body) return;
      var chap = SIX_LANDS_LORE_CODEX.find(function (c) { return c.id === v238.activeCodexChapter; }) || SIX_LANDS_LORE_CODEX[0];
      body.innerHTML =
        '<div class="v238-codex-tabs">' +
          SIX_LANDS_LORE_CODEX.map(function (c) {
            return '<button type="button" class="btn' + (c.id === chap.id ? ' primary' : '') + '" data-v238chap="' + c.id + '" style="font-size:9.8px;padding:4px 9px;">' + esc(c.title) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="v238-parchment">' +
          '<div style="color:#fde047;font-weight:900;font-size:12.5px;margin-bottom:2px;">' + esc(chap.title) + '</div>' +
          '<div style="color:#93c5fd;font-size:9.6px;font-weight:800;margin-bottom:6px;">' + esc(chap.subtitle) + '</div>' +
          '<div>' + esc(chap.body) + '</div>' +
        '</div>';
      body.querySelectorAll('[data-v238chap]').forEach(function (b) {
        b.addEventListener('click', function () {
          v238.activeCodexChapter = b.getAttribute('data-v238chap');
          renderBody();
        });
      });
    };
    renderBody();
    var dr = document.getElementById('hud-menu-drawer');
    if (dr) dr.classList.remove('open');
    modal.classList.add('active');
  }

  function hydrateInteractiveControlsAndKeybinds() {
    if (typeof document === 'undefined') return;
    var kbTable = document.getElementById('pc-keybind-table');
    var pane = document.getElementById('set-pane-controls');
    var ss = resolveSaveStore();
    if (!kbTable || !pane || !ss || !ss.profile) return;
    if (!ss.profile.settings) ss.profile.settings = {};
    if (!ss.profile.settings.customKeybinds) {
      ss.profile.settings.customKeybinds = Object.assign({}, DEFAULT_KEYBINDS);
    }

    if (!document.getElementById('v238-cam-sens-row')) {
      var sensRow = document.createElement('div');
      sensRow.id = 'v238-cam-sens-row';
      sensRow.className = 'slot-row';
      sensRow.style.flexWrap = 'wrap';
      var curSens = Number(ss.profile.settings.camSensitivity || ss.profile.settings.cameraSensitivity || 1.0);
      sensRow.innerHTML =
        '<span>Camera Look &amp; Orbit Sensitivity: <strong id="v238-sens-val" style="color:#fde047;">' + Math.round(curSens * 100) + '%</strong></span>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<input id="v238-sens-slider" type="range" min="50" max="180" step="5" value="' + Math.round(curSens * 100) + '" style="width:130px;accent-color:#facc15;" />' +
          '<button type="button" class="btn" id="v238-reset-kb-btn" style="font-size:9.5px;padding:3px 8px;">Reset Defaults</button>' +
        '</div>';
      pane.insertBefore(sensRow, kbTable);
      var slider = document.getElementById('v238-sens-slider');
      slider.addEventListener('input', function () {
        var pct = Math.max(50, Math.min(180, Number(slider.value) || 100));
        var lbl = document.getElementById('v238-sens-val');
        if (lbl) lbl.textContent = pct + '%';
        ss.profile.settings.camSensitivity = pct / 100;
        ss.profile.settings.cameraSensitivity = pct / 100;
        ss.save();
      });
      document.getElementById('v238-reset-kb-btn').addEventListener('click', function () {
        ss.profile.settings.customKeybinds = Object.assign({}, DEFAULT_KEYBINDS);
        ss.profile.settings.camSensitivity = 1.0;
        ss.profile.settings.cameraSensitivity = 1.0;
        slider.value = '100';
        var lbl = document.getElementById('v238-sens-val');
        if (lbl) lbl.textContent = '100%';
        v238.listeningActionKey = null;
        ss.save();
        renderKeybindButtons();
        showToast('Controls & Keybinds restored to defaults.');
      });
    }

    function renderKeybindButtons() {
      var binds = ss.profile.settings.customKeybinds;
      kbTable.innerHTML = KEYBIND_LABELS.map(function (row) {
        var curKey = binds[row.id] || DEFAULT_KEYBINDS[row.id] || '?';
        var isWait = (v238.listeningActionKey === row.id);
        return '<div class="slot-row" style="padding:5px 8px;">' +
          '<span style="font-size:10px;color:#e2e8f0;">' + esc(row.lbl) + '</span>' +
          '<button type="button" class="btn v238-kb-btn' + (isWait ? ' listening primary' : '') + '" data-v238rebind="' + row.id + '" style="min-width:66px;padding:3px 8px;font-size:10px;">' +
            esc(isWait ? 'Press Key...' : curKey) +
          '</button>' +
        '</div>';
      }).join('');
      kbTable.querySelectorAll('[data-v238rebind]').forEach(function (b) {
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var actId = b.getAttribute('data-v238rebind');
          v238.listeningActionKey = (v238.listeningActionKey === actId) ? null : actId;
          renderKeybindButtons();
        });
      });
    }
    if (!kbTable.dataset.v238Hydrated || v238.listeningActionKey) {
      kbTable.dataset.v238Hydrated = '1';
      renderKeybindButtons();
    }
    v238.renderKeybindButtons = renderKeybindButtons;
  }

  function mountAutoEquipAndLoreButtons() {
    if (typeof document === 'undefined') return;
    var salvageBtn = document.getElementById('gd-autosalvage-btn');
    if (salvageBtn && salvageBtn.parentNode && !document.getElementById('v238-autoequip-best-btn') && !document.getElementById('v237-autoequip-best-btn')) {
      var aeBtn = document.createElement('button');
      aeBtn.type = 'button';
      aeBtn.id = 'v238-autoequip-best-btn';
      aeBtn.className = 'btn primary';
      aeBtn.style.cssText = 'padding:2px 7px;font-size:9.2px;';
      aeBtn.textContent = 'Auto-Equip Best';
      aeBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        autoEquipBestGearFromBag();
      });
      salvageBtn.parentNode.insertBefore(aeBtn, salvageBtn);
    }

    var unstickBtn = document.getElementById('unstick-hero-btn');
    if (unstickBtn && unstickBtn.parentNode && !document.getElementById('v238-open-codex-tut-btn') && !document.getElementById('v237-open-codex-tut-btn')) {
      var cBtn = document.createElement('button');
      cBtn.type = 'button';
      cBtn.id = 'v238-open-codex-tut-btn';
      cBtn.className = 'btn';
      cBtn.style.cssText = 'padding:3px 7px;font-size:9.4px;min-height:24px;border-color:#facc15;color:#fef08a;';
      cBtn.textContent = 'Lore & Tutorial';
      cBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        openCodexLoreAndTutorialModal();
      });
      unstickBtn.parentNode.insertBefore(cBtn, unstickBtn);
    }
  }

  function syncV238VersionBadgesAndServiceWorker() {
    if (typeof document !== 'undefined') {
      var pgHeader = document.getElementById('v086-pg-logo-header');
      if (pgHeader) {
        var pills = pgHeader.querySelectorAll('.pill');
        for (var i = 0; i < pills.length; i++) {
          var tx = pills[i].textContent || '';
          if (tx.indexOf('?v=23') >= 0 || tx.indexOf('OPEN BETA') >= 0 || tx.indexOf('BUILD v1.0') >= 0) {
            if (pills[i].textContent !== 'v1.0 OPEN BETA (?v=238)') {
              pills[i].textContent = 'v1.0 OPEN BETA (?v=238)';
            }
          }
        }
      }
      var credBadge = document.getElementById('lfg-credits-version-badge');
      if (credBadge && credBadge.children && credBadge.children.length > 1) {
        var sub = credBadge.children[1];
        var wantSub = 'v1.0 Open Beta (?v=238) | Mixamo .GLB + Tri-Splat Terrain + Medieval Crest | Engine v3.4.0 | 14-Track Audio';
        if (sub && sub.textContent !== wantSub) sub.textContent = wantSub;
      }
    }

    if (!root.__v238SwRegistered && root.navigator && 'serviceWorker' in root.navigator && root.location) {
      var proto = String(root.location.protocol || '');
      var host = String(root.location.hostname || '');
      if (proto === 'https:' || host === 'localhost' || host === '127.0.0.1') {
        root.__v238SwRegistered = true;
        try { root.navigator.serviceWorker.register('./lfg_sw.js?v=238').catch(function () {}); } catch (_) {}
      }
    }
  }

  function installGlobalEventInterceptorsV238() {
    if (typeof document === 'undefined' || document.__v238GlobalBound) return;
    document.__v238GlobalBound = true;

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('#unstick-hero-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        performFullFreezeRecoveryAndUnstick(false);
        return;
      }
      if (t.closest('#reset-tutorial-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var setM = document.getElementById('settings-modal');
        if (setM) setM.classList.remove('active');
        openCodexLoreAndTutorialModal();
        return;
      }
      if (t.closest('[data-pickclass], #pg-continue-btn')) {
        setTimeout(function () {
          enforcePureNonAttackingSanctumCleric();
          lockLegacyBadgeSpansAndSyncCornerPills();
          syncDarkGoldenHeroBannerAndEscapeBar();
        }, 25);
      }
      if (t.closest('[data-settab="set-pane-controls"], #settings-open-btn, #pg-open-settings-btn')) {
        setTimeout(hydrateInteractiveControlsAndKeybinds, 25);
      }
    }, true);

    root.addEventListener('keydown', function (ev) {
      if (!ev || !ev.key) return;
      if (v238.listeningActionKey) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (ev.key !== 'Escape') {
          var ss = resolveSaveStore();
          if (ss && ss.profile && ss.profile.settings && ss.profile.settings.customKeybinds) {
            var pretty = ev.key.length === 1 ? ev.key.toUpperCase() : ev.key;
            ss.profile.settings.customKeybinds[v238.listeningActionKey] = pretty;
            ss.save();
            showToast('Bound ' + v238.listeningActionKey.replace(/_/g, ' ') + ' to [' + pretty + ']');
          }
        }
        v238.listeningActionKey = null;
        if (typeof v238.renderKeybindButtons === 'function') v238.renderKeybindButtons();
      }
    }, true);
  }

  function runPeriodicV238Sync() {
    installToastAutoDismissAndCompassClean();
    removeSparringTrialCompletely();
    enforcePureNonAttackingSanctumCleric();
    installOutermostCompanionAndEnemyMotionFix();
    installWorldMapContinentAndPinFixes();
    lockLegacyBadgeSpansAndSyncCornerPills();
    syncDarkGoldenHeroBannerAndEscapeBar();
    mountAutoEquipAndLoreButtons();
    syncV238VersionBadgesAndServiceWorker();
  }

  function bootLaunchFixV238() {
    injectV238Styles();
    installContextPillDeFlickerAndDecorTap();
    installGlobalEventInterceptorsV238();
    hydrateInteractiveControlsAndKeybinds();
    runPeriodicV238Sync();

    setTimeout(installOutermostCompanionAndEnemyMotionFix, 120);
    setTimeout(installOutermostCompanionAndEnemyMotionFix, 340);
    setTimeout(runPeriodicV238Sync, 360);
    setTimeout(installOutermostCompanionAndEnemyMotionFix, 700);

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v238RenderHooked) {
      GWM.prototype.__v238RenderHooked = true;
      var prevRf = GWM.prototype.renderFrame;
      GWM.prototype.renderFrame = function () {
        var out = prevRf.apply(this, arguments);
        var now = Date.now();
        if (now - v238.lastUiSyncMs >= 240) {
          v238.lastUiSyncMs = now;
          runPeriodicV238Sync();
        }
        return out;
      };
    }

    setInterval(runPeriodicV238Sync, 380);
  }

  root.LFGLaunchFixV238 = {
    version: '1.0.0-OPEN-BETA-V238',
    state: v238,
    performFullFreezeRecoveryAndUnstick: performFullFreezeRecoveryAndUnstick,
    exitCurrentInstancedZoneCleanly: exitCurrentInstancedZoneCleanly,
    autoEquipBestGearFromBag: autoEquipBestGearFromBag,
    countBagUpgradesForActiveClass: countBagUpgradesForActiveClass,
    enforcePureNonAttackingSanctumCleric: enforcePureNonAttackingSanctumCleric,
    syncContinentAndRegionHeaderClean: syncContinentAndRegionHeaderClean,
    openCodexLoreAndTutorialModal: openCodexLoreAndTutorialModal
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootLaunchFixV238, 185);
      });
    } else {
      setTimeout(bootLaunchFixV238, 185);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
