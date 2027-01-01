/* ============================================================================
 * LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 CONSOLIDATED HOTFIX (?v=254)
 * File: lfg_hotfix_v254.js (Replaces lfg_hotfix_v253.js; loads after v252)
 *
 * CRASH-SAFE MICRO-STEP ROLLOUT - ALL 6 STEPS (1A..2C) COMPLETE (?v=254):
 *
 * [MICRO-STEP 1A - ?v=254a LAG FIX, LOW MODE & ZERO-FLICKER LIGHTING LOCK]:
 * 1. Single Outermost Frame-Pacing Gate (Zero Off-Budget JS / DOM / GPU Work):
 *    - Wraps RenderCoordinator3D.prototype.syncAndRender as the SINGLE
 *      outermost governor (superseding v252/v245/v241 inner gates cleanly).
 *    - Skipped 60/120 Hz frames return immediately with ZERO DOM queries,
 *      ZERO Three.js traversals, and ZERO skeletal AnimationMixer ticks.
 * 2. True "Low (Zero-Lag)" / "Smooth" / "High" Lighting & Performance Presets:
 *    - 1-tap [Low (Zero-Lag)] preset locks 30 FPS, 0.85x-1.0x DPR, 160 grass
 *      tufts, tighter skeletal LOD, and 135ms HUD DOM checks.
 *    - Eliminates mid-combat companion `material.transparent` cloning/toggling
 *      (zero WebGL shader recompiles!), keeping smooth 2.20m-2.65m flank spread.
 * 3. Zero-Flicker 3D Lighting Lock & Complete 3D Fog Removal:
 *    - Locks HemisphereLight (1.12), Sun, Fill lights, and toneMappingExposure
 *      (1.04) descriptors so v242/v243/v245 timers never cause brightness flicker.
 *    - Keeps scene.fog = null and raises Personal Floor Crest to y + 0.115.
 *
 * [MICRO-STEP 1B - ?v=254b ENEMY/WEAPON GLITCH FIX & BOTTOM-CENTER HUD STACK]:
 * 4. Enemy Rubber-Banding & Glitch Elimination:
 *    - Neutralizes v243's `__v243HitstopSec` coordinate snap (`en.x = en.prevX`)
 *      that fought `lfg_render_hud.js` interpolation and v242's overland roamer.
 *    - Replaces coordinate-snapping hitstop with a pure visual 3D mesh flinch +
 *      110ms emissive hit-flash, and syncs `x/z`, `prevX/prevZ`, and
 *      `__v242RoamX/__v242RoamZ` atomically on non-boss knockbacks so enemies
 *      never jitter or rubber-band.
 * 5. Hero Weapon / Staff Socket Stabilization & Zero-GC Cast Animation:
 *    - Pre-allocates static module-level Three.js scratch math objects once
 *      (ZERO per-frame Quaternion/Euler allocations -> zero GC stutter!).
 *    - Replaces post-mixer spine/multi-bone premultiply twists with a smoothly
 *      damped single-arm cast pitch (`__v254CastBlend`) and locks `eqSig`
 *      against false resets so staffs, swords, and dual blades never twitch.
 *    - Restores Pooled Zero-Leak 3D Spell Bolts (25 m/s), 3.8m Pillars,
 *      Sanctuary Heal Beams, 3rd-Hit Combo Finishers, 0.85s Golden Weave, and
 *      Telegraph Evade Crit.
 * 6. Exact Bottom-Center HUD Stack (Video Feedback 19 Layout):
 *    - Lifts Dual Vitals (Left Red HP | Right Blue Magicka / Green Stamina)
 *      cleanly off the bottom edge with a fixed-height 2-column row underneath:
 *        * Under Left Red HP Bar: [Choir Zeal / Evade Crit] pill.
 *        * Under Right Blue Magicka / Green Stamina Bar: [Choir Bell 0/3..3/3]
 *          interactive button ([X] / tap to ring!).
 *    - Positions Enemy / Boss HP & Posture Strip (#v100-compact-enemy-strip)
 *      directly above Dual Vitals, and anchors Notifications (#combat-toast)
 *      directly on top of the Enemy / Boss HP Strip with auto-fade.
 *
 * [MICRO-STEP 1C - ?v=254c GEAR DRAWER LOCK, STAT LABELS, LV.5 ULTS & AUDIO/PAD]:
 * 7. Zero-Loop Gear Drawer Overwrite Guard & Accurate Weapon/Armor Stat Labels:
 *    - Guards #gd-equipped-slots and #gd-bag-list with a lightweight child
 *      sentinel (`data-v254-owned="1"`) so legacy v100/v242 redraws are
 *      detected and overwritten immediately ONLY while the Gear Drawer is open
 *      -- ZERO 1-second background inventory sanitizer loop!
 *    - Separates Weapon `Base Pwr` (or `Base Mend` on Cleric) from actual
 *      `+Bonus Pwr / +Mend`, `+Arm`, and `+HP` so weapons with `basePower: 90`
 *      never misleadingly display as `+90 Pwr` bonus stats.
 *    - Preserves cross-class weapon identity (checks weaponId catalog before
 *      stamping classId) so off-class drops stay stashable in House Vault,
 *      while active-class Green, Blue, Purple, and Gold drops equip in 1 tap.
 *    - Retains authentic cloth armor nouns (Hood/Circlet, Mantle, Robes/
 *      Vestments, Trousers/Leggings, Boots/Sandals) with clean LEGS & BOOTS
 *      pills and zero duplicate [BREECHES]/[SHOES] title brackets.
 * 8. Hero Lv. 5 Ultimate Auto-Unlock, First-Input Music & Controller Wake:
 *    - Enforces Lv. 5 Ultimate #1 unlock & auto-slotting across all 4 classes
 *      and 8 weapons (cleaning any stale "Unlocks at Lv. 6" text).
 *    - Starts shuffled passive world music on first gesture and auto-wakes
 *      PS5 DualSense / Xbox controllers (throttled to HUD tick, zero 60Hz poll)
 *      with connection toast, #gamepad-wake-pill status, action-bar button
 *      glyphs, and Square/X Choir Bell trigger.
 *
 * [MICRO-STEP 2A - ?v=254d GAMEPLAY MECHANICS PT. 1: BAR-SWAP & TERA CHAINS]:
 * 9. Bar-Swap "Set & Detonate" Synergy (Oath Mark <-> Grace Mark):
 *    - Casting a non-Ult skill on Bar 1 stamps a 5.5s Oath Mark on your target
 *      (or a 5.5s Grace Mark on your healed ally for Sanctum Cleric -- strict
 *      0.0 enemy damage preserved!), rendered via a zero-leak pre-allocated
 *      3D floor sigil ring and golden #bar-swap-btn "DETONATE!" highlight.
 *    - Swapping to Bar 2 (or vice versa!) and landing a skill from the opposite
 *      bar DETONATES the mark: dealing an AoE Oath Detonation shockwave + +20
 *      Posture Break on DPS/Tank (or an 18% Max HP Sanctuary Barrier + +14
 *      Party Resource restore on Cleric) and granting +1 Choir Bell charge!
 * 10. True TERA-Style Reactive [CHAIN] Pop-Ups (3.0s, 0-Resource Payoffs):
 *    - Arms #tera-chain-btn ([C] / [F] in combat / Controller Triangle-Y / Tap)
 *      for 3.0s at ZERO Resource cost on 3 earned combat events:
 *        a) Telegraph Evade / Perfect Guard -> COUNTER-STRIKE! (or COUNTER-MEND!)
 *        b) 3rd-Hit Basic Combo Finisher    -> FINISHER CHAIN! (+25% Surge!)
 *        c) Enemy Posture Break (Topple)    -> PUNISH TOPPLE! (+35% Burst!)
 *
 * [MICRO-STEP 2B - ?v=254e GAMEPLAY MECHANICS PT. 2: INTERRUPTS, TOPPLE MOTES & PASSIVES]:
 * 11. Bash & Skill Interrupt Counterplay (INTERRUPTED! + Off-Balance +25% DMG):
 *    - Hitting a channeling / telegraph-winding enemy with Block+Attack (Shield
 *      or Staff Bash), a CC/Pull/Stun/Ward skill, or Choir Bell cancels their
 *      cast & active red telegraph, deals +34 Posture Break (2x), grants +1
 *      Bell Charge, and sets them OFF-BALANCE (+25% incoming dmg for 2.8s;
 *      strict 0.0 enemy dmg on Cleric -> pulses +10% Party Sanctuary Mend!).
 * 12. Dramatic 3D Topple Kneel, Molten-Gold EXPOSED Bar & Auto-Vacuuming Motes:
 *    - Toppled foes visibly stagger/kneel in 3D with a molten-gold EXPOSED
 *      (1.5x DMG) target bar border, and hits against Toppled/Off-Balance foes
 *      drop pooled zero-leak 3D Vitality/Resource Motes that auto-vacuum into
 *      your hero (+7% Max HP & +14 Stamina/Magicka).
 * 13. Distinct Role Passives & Visible 2pc / 3pc / 5pc Set Bonus Procs:
 *    - Vanguard Iron Resolve (1-5 stacks: up to +20% Counter-Slam & AoE threat),
 *      Magus Astral Resonance (3 stacks -> free Twin-Star Bolt + +12 Magicka),
 *      Skirmisher Outrider Flank/Backstab (+22% flank dmg & +8 Stamina),
 *      Cleric Golden Aegis Overheal Shield (up to 20% Max HP) + 0.65s CD Haste.
 *    - Equipped 2pc/3pc/5pc Armor Sets & 2/2 Weapon Relics visibly proc in
 *      combat (8.5s ICD) with a crisp badge in the Left Under-HP status pill!
 *
 * [MICRO-STEP 2C - ?v=254 FRIENDS ROSTER, PWA ?v=254 CACHE & RELEASE SYNC]:
 * 14. Six Lands Recent Adventurers & Co-Op Friends Roster (Start Screen + Co-Op):
 *    - Upgrades #v14-friends-roster-card on #pregame-start-screen (matching
 *      s11a's v14Sig to prevent 420ms DOM fights) and mounts a synchronized
 *      #v254-lobby-friends-roster inside #lobby-modal.
 *    - Auto-records real human Co-Op peers & their 4-letter Room Code from
 *      world.roomClient.peers into profile.realCoopFriends (additive, zero
 *      AI companion clutter), supports [+ Add Friend] (Name + Role + Room
 *      Code), 1-tap [Join CODE], [Copy Invite] (?room=CODE), and [x] remove,
 *      plus automatic ?room=XXXX URL prefill on boot.
 * 15. Coordinated PWA Cache & Service Worker Invalidation (?v=254):
 *    - Enforces ./lfg_sw.js?v=254 (lfg-six-lands-pwa-v254) & manifest.json
 *      (?v=254) with 100% localStorage & LFG2Z cloud cross-save preservation.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_HOTFIX_V254_APPLIED__) return;
  root.__LFG_HOTFIX_V254_APPLIED__ = true;

  var v254 = {
    stepVersion: '254-final',
    perfMigrated: false,
    qualityPreset: 'SMOOTH', /* 'LOW' | 'SMOOTH' | 'HIGH' */
    targetFps: 45,
    frameIntervalMs: 21.2,
    hudCheckIntervalMs: 90,
    lastSyncPerfMs: 0,
    lastHudAuxMs: 0,
    lastNpcDeclutterMs: 0,
    lastDrawerOpenSig: '',
    lockedSceneRef: null,
    lockedRegionRef: '',
    heroCrestGrp: null,
    heroCrestScene: null,
    heroCrestOuterMat: null,
    heroCrestInnerMat: null,
    heroCrestTicks: null,
    /* Step 1B Zero-GC Scratch Math, Pooled 3D Spell VFX & Bottom-Center Choir Stack */
    scratchReady: false,
    sEuler: null,
    sQuatDelta: null,
    sQuatInv: null,
    sQuatLocal: null,
    vfxGroup: null,
    vfxScene: null,
    boltPool: [],
    pillarPool: [],
    beamPool: [],
    flashedMaterials: [],
    flinchedMeshes: [],
    choirCharges: 0,
    choirChargeExpireMs: 0,
    lastChoirChargeGainMs: 0,
    choirZealUntilMs: 0,
    evadeCritUntilMs: 0,
    lastEvadeRewardMs: 0,
    lastElaraZealPulseMs: 0,
    lastUnderVitalsSig: '',
    toastHideAtMs: 0,
    lastToastText: '',
    /* Step 1C Gear Drawer Sentinel, Lv.5 Ult, First-Input Music & Controller State */
    sanitizedOnceKey: '',
    lastEquippedDomSig: '',
    lastBagDomSig: '',
    lv5UltSyncedKey: '',
    firstMusicKicked: false,
    announcedGamepads: {},
    lastGamepadWakeKickMs: 0,
    __prevGpBellBtn: false,
    /* Step 2A Bar-Swap Set & Detonate + Reactive TERA [CHAIN] State */
    oathMarkUnitId: '',
    oathMarkIsAlly: false,
    oathMarkBarOrigin: 0,
    oathMarkExpireMs: 0,
    oathMarkRingGrp: null,
    oathMarkRingScene: null,
    oathMarkRingMat: null,
    reactiveChainKind: '',      /* 'COUNTER' | 'FINISHER' | 'TOPPLE' */
    reactiveChainLabel: '',
    reactiveChainSkillId: '',
    reactiveChainExpireMs: 0,
    lastToppleChainEnemyId: '',
    lastToppleChainMs: 0,
    lastChainHudSig: '',
    __prevGpChainBtn: false,
    /* Step 2B Interrupts, Pooled 3D Motes, Role Passives & Set Bonus Procs */
    motePool: [],
    lastMoteSpawnMs: 0,
    lastDefPressMs: 0,
    lastHeroHpSnapshot: 0,
    ironResolveStacks: 0,
    ironResolveExpireMs: 0,
    astralResStacks: 0,
    astralResExpireMs: 0,
    lastMagusElem: '',
    lastFlankCalloutMs: 0,
    cachedSetKey: '',
    cachedSetInfo: null,
    lastSetProcMs: 0,
    setProcBadgeText: '',
    setProcBadgeUntilMs: 0,
    /* Step 2C Co-Op Friends Roster & PWA ?v=254 Service Worker State */
    sw254Registered: false,
    urlRoomPrefilled: false,
    friendFormOpenPg: false,
    friendFormOpenLobby: false,
    lastFriendsPgSig: '',
    lastFriendsLobbySig: ''
  };

  var CLASS_IDENTITY_COLORS_V254 = {
    ironclad_vanguard: { primary: 0xfacc15, secondary: 0x38bdf8, css: '#facc15', finisherLbl: 'Bastion Anvil Slam' },
    sanctum_cleric:    { primary: 0xfef08a, secondary: 0x4ade80, css: '#4ade80', finisherLbl: 'Sanctuary Choir Miracle' },
    arcane_magus:      { primary: 0x38bdf8, secondary: 0xa855f7, css: '#38bdf8', finisherLbl: 'Astral Star-Nova' },
    shadow_skirmisher: { primary: 0x10b981, secondary: 0xfde047, css: '#34d399', finisherLbl: 'Outrider Cross-Rend' }
  };

  var CANON_CLOTH_NOUNS_V254 = {
    arcane_magus:      { HEAD: 'Hood',      SHOULDERS: 'Mantle',    CHEST: 'Robes',      BREECHES: 'Trousers', SHOES: 'Boots' },
    sanctum_cleric:    { HEAD: 'Circlet',   SHOULDERS: 'Mantle',    CHEST: 'Vestments',  BREECHES: 'Leggings', SHOES: 'Sandals' },
    shadow_skirmisher: { HEAD: 'Hood',      SHOULDERS: 'Spaulders', CHEST: 'Brigandine', BREECHES: 'Breeches', SHOES: 'Boots' },
    ironclad_vanguard: { HEAD: 'Greathelm', SHOULDERS: 'Pauldrons', CHEST: 'Cuirass',    BREECHES: 'Greaves',  SHOES: 'Sabatons' }
  };

  var FRIENDLY_SLOT_PILL_LABELS_V254 = {
    WEAPON: 'WEAPON',
    HEAD: 'HEAD',
    SHOULDERS: 'SHOULDERS',
    CHEST: 'CHEST',
    BREECHES: 'LEGS',
    SHOES: 'BOOTS'
  };

  var WEAPON_TO_OWNER_CLASS_V254 = {
    sword_shield: 'ironclad_vanguard',
    defense_iron_rod: 'ironclad_vanguard',
    healing_staff: 'sanctum_cleric',
    healing_rod: 'sanctum_cleric',
    fire_staff: 'arcane_magus',
    lightning_staff: 'arcane_magus',
    dual_blades: 'shadow_skirmisher',
    spear: 'shadow_skirmisher'
  };

  function escHtmlV254(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function ensureScratchMathV254() {
    if (v254.scratchReady) return true;
    var T = root.THREE;
    if (!T) return false;
    v254.sEuler = new T.Euler(0, 0, 0, 'YXZ');
    v254.sQuatDelta = new T.Quaternion();
    v254.sQuatInv = new T.Quaternion();
    v254.sQuatLocal = new T.Quaternion();
    v254.scratchReady = true;
    return true;
  }

  function resolveWorld() {
    return (root.LFGAlphaV245 && root.LFGAlphaV245.state && root.LFGAlphaV245.state.capturedRenderCoord && root.LFGAlphaV245.state.capturedRenderCoord.world) ||
      (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.world) ||
      (root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state && root.LFGLaunchFixV241.state.world) ||
      (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world) ||
      (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.world) ||
      (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world) ||
      null;
  }

  function resolveSaveStore() {
    var w = resolveWorld();
    if (w && w.saveStore) return w.saveStore;
    return (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.saveStore) ||
      (root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state && root.LFGLaunchFixV241.state.saveStore) ||
      (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore) ||
      null;
  }

  function resolveWorldMgr() {
    return (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.worldMgr) ||
      (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.worldMgr) ||
      (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr) ||
      null;
  }

  function resolveRenderCoord() {
    var A245 = root.LFGAlphaV245 && root.LFGAlphaV245.state;
    var A244 = root.LFGAlphaV244 && root.LFGAlphaV244.state;
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    var wm = resolveWorldMgr();
    return (A245 && A245.capturedRenderCoord) ||
      (A244 && A244.capturedRenderCoord) ||
      (P1 && P1.renderCoord) ||
      (wm && wm.renderCoord) ||
      null;
  }

  function isPregameMenuOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  function isMobileOrTouchDeviceV254() {
    if (root.LFGPerfSpar11A && typeof root.LFGPerfSpar11A.isMobileOrTouchViewport === 'function') {
      return !!root.LFGPerfSpar11A.isMobileOrTouchViewport();
    }
    var nav = root.navigator;
    return !!((nav && Number(nav.maxTouchPoints) > 0) || (Number(root.innerWidth) || 1024) <= 960);
  }

  function showCombatToastV254(msg, durationMs) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
    v254.lastToastText = msg;
    v254.toastHideAtMs = Date.now() + (Number(durationMs) || 3400);
  }

  function getGroundYAtV254(w, x, z) {
    var OW = root.LFGOpenWorld;
    if (w && w.zone === 'CAMP' && OW && typeof OW.getWalkableSurfaceHeight === 'function') {
      return OW.getWalkableSurfaceHeight(w.currentRegionId || 'REG_01_ASHENHOLD_BASIN', x || 0, z || 0);
    }
    return 0;
  }

  /* ==========================================================================
   * 1. ZERO-FLICKER 3D LIGHTING LOCK & COMPLETE 3D FOG REMOVAL (STEP 1A)
   * ========================================================================== */
  function lockStableIntensityPropertyV254(lightObj, fixedVal) {
    if (!lightObj || typeof lightObj !== 'object') return;
    lightObj.__v254TargetIntensity = fixedVal;
    if (lightObj.__v254IntensityLocked) return;
    lightObj.__v254IntensityLocked = true;
    try {
      Object.defineProperty(lightObj, 'intensity', {
        configurable: true,
        enumerable: true,
        get: function () { return this.__v254TargetIntensity; },
        set: function (v) {
          if (this.__v254AllowWrite) {
            this.__v254TargetIntensity = Number(v) || fixedVal;
          }
        }
      });
    } catch (_) {
      lightObj.intensity = fixedVal;
    }
  }

  function setLockedLightIntensityV254(lightObj, val) {
    if (!lightObj) return;
    if (!lightObj.__v254IntensityLocked) {
      lockStableIntensityPropertyV254(lightObj, val);
    } else {
      lightObj.__v254AllowWrite = true;
      lightObj.intensity = val;
      lightObj.__v254AllowWrite = false;
    }
  }

  function lockRendererExposureZeroFlickerV254(renderer, targetExp) {
    if (!renderer || typeof renderer !== 'object') return;
    renderer.__v254TargetExp = targetExp;
    if (renderer.__v254ExposureLocked) return;
    renderer.__v254ExposureLocked = true;
    try {
      Object.defineProperty(renderer, 'toneMappingExposure', {
        configurable: true,
        enumerable: true,
        get: function () { return this.__v254TargetExp; },
        set: function (v) {
          if (this.__v254AllowExpWrite) {
            this.__v254TargetExp = Number(v) || targetExp;
          }
        }
      });
    } catch (_) {
      renderer.toneMappingExposure = targetExp;
    }
  }

  function stabilizeSceneFogAndZeroFlickerLightingV254(scene, forceReapply) {
    if (!scene || typeof scene !== 'object') return;

    if (!scene.__v254FogLocked) {
      scene.__v254FogLocked = true;
      var hadFog = !!scene.fog;
      try {
        scene.fog = null;
        Object.defineProperty(scene, 'fog', {
          configurable: true,
          enumerable: true,
          get: function () { return null; },
          set: function () {}
        });
      } catch (_) {
        scene.fog = null;
      }
      if (hadFog && typeof scene.traverse === 'function') {
        scene.traverse(function (node) {
          if (!node || !node.material) return;
          var mats = Array.isArray(node.material) ? node.material : [node.material];
          for (var i = 0; i < mats.length; i++) {
            if (mats[i] && mats[i].fog) {
              mats[i].fog = false;
              mats[i].needsUpdate = true;
            }
          }
        });
      }
    }

    var w = resolveWorld();
    var zoneNow = (w && w.zone) || 'CAMP';
    var regId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var sig = zoneNow + ':' + regId + ':' + v254.qualityPreset + ':' + (scene.children ? scene.children.length : 0);
    if (!forceReapply && v254.lockedSceneRef === scene && v254.lockedRegionRef === sig) {
      return;
    }
    v254.lockedSceneRef = scene;
    v254.lockedRegionRef = sig;

    var OW = root.LFGOpenWorld;
    var spec = OW && OW.REGION_SPECS && OW.REGION_SPECS[regId];
    if (spec) {
      spec.fogDensity = 0;
      if (regId === 'REG_01_ASHENHOLD_BASIN' && spec.pal) {
        spec.pal.lowGrass = [22, 94, 32];
        spec.pal.highGrass = [38, 122, 45];
        spec.pal.cliffRock = [48, 46, 42];
      }
    }

    var isLow = (v254.qualityPreset === 'LOW');
    var sunVal = (spec && Number(spec.sunInt)) || 2.38;
    if (Array.isArray(scene.children)) {
      for (var li = 0; li < scene.children.length; li++) {
        var ch = scene.children[li];
        if (!ch) continue;
        if (ch.isHemisphereLight) {
          setLockedLightIntensityV254(ch, zoneNow === 'DUNGEON' ? 0.92 : 1.12);
        } else if (ch.isAmbientLight && ch.name === 'LFG_V248_SoftColorBounceLight') {
          setLockedLightIntensityV254(ch, isLow ? 0.22 : 0.28);
        } else if (ch.isDirectionalLight && ch.name === 'LFG_V248_CameraCharacterFillLight') {
          setLockedLightIntensityV254(ch, isLow ? 0.48 : 0.62);
        } else if (ch.isDirectionalLight && zoneNow === 'CAMP') {
          setLockedLightIntensityV254(ch, sunVal);
        }
      }
    }

    var wm = resolveWorldMgr();
    if (wm && wm.renderer) {
      lockRendererExposureZeroFlickerV254(wm.renderer, 1.04);
    }
  }

  /* ==========================================================================
   * 2. TRUE LOW / SMOOTH / HIGH PERFORMANCE PROFILE (STEP 1A)
   * ========================================================================== */
  function applyPerformancePresetV254(fpsArg, presetArg, announce) {
    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    var perf = LF && LF.perfState;

    var q = String(presetArg || v254.qualityPreset || 'SMOOTH').toUpperCase();
    if (q !== 'LOW' && q !== 'SMOOTH' && q !== 'HIGH') q = 'SMOOTH';

    var f = Number(fpsArg) || v254.targetFps;
    if (f !== 30 && f !== 45 && f !== 60) {
      f = (q === 'LOW') ? 30 : (q === 'HIGH' ? 60 : 45);
    }
    if (q === 'LOW' && !fpsArg) f = 30;

    v254.qualityPreset = q;
    v254.targetFps = f;
    v254.frameIntervalMs = (f === 30) ? 32.4 : (f === 45 ? 21.2 : 15.8);
    v254.hudCheckIntervalMs = (q === 'LOW') ? 135 : (q === 'SMOOTH' ? 95 : 70);

    if (perf) {
      perf.fpsCap = f;
      perf.frameIntervalMs = v254.frameIntervalMs;
      perf.lightingMode = (q === 'HIGH') ? 'HIGH' : 'SMOOTH';
    }

    var ss = resolveSaveStore();
    if (ss && ss.profile) {
      if (!ss.profile.settings) ss.profile.settings = {};
      ss.profile.settings.v241FpsCap = f;
      ss.profile.settings.v241LightingMode = (q === 'HIGH') ? 'HIGH' : 'SMOOTH';
      ss.profile.settings.v254QualityPreset = q;
    }
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('lfg_v254_perf_prefs', JSON.stringify({ fps: f, quality: q }));
        localStorage.setItem('lfg_v241_perf_prefs', JSON.stringify({
          v241FpsCap: f,
          v241LightingMode: (q === 'HIGH') ? 'HIGH' : 'SMOOTH'
        }));
      } catch (_) {}
    }

    var wm = resolveWorldMgr();
    var PS = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state;
    var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;

    if (PS) {
      PS.lodNearMeters = (q === 'LOW') ? 16.5 : (q === 'SMOOTH' ? 22.0 : 30.0);
      PS.lodMidMeters = (q === 'LOW') ? 29.0 : (q === 'SMOOTH' ? 40.0 : 52.0);
    }
    if (P2 && q !== 'HIGH') {
      P2.bloomEnabled = false;
    }

    var gl = (wm && wm.renderer) || (PS && PS.mainWebglRenderer) || null;
    if (gl) {
      var rawDpr = Number(root.devicePixelRatio) || 1;
      var wantDpr = (q === 'LOW') ? Math.min(1.0, Math.max(0.85, rawDpr * 0.72))
        : (q === 'SMOOTH' ? 1.0 : Math.min(rawDpr, 1.35));
      if (typeof gl.getPixelRatio === 'function' && Math.abs(gl.getPixelRatio() - wantDpr) > 0.03) {
        gl.setPixelRatio(wantDpr);
        if (typeof gl.setSize === 'function') {
          gl.setSize(Math.max(320, Number(root.innerWidth) || 800), Math.max(240, Number(root.innerHeight) || 450));
        }
      }
      if (gl.shadowMap) {
        gl.shadowMap.enabled = (q === 'HIGH');
        gl.shadowMap.autoUpdate = false;
        if (q === 'HIGH') gl.shadowMap.needsUpdate = true;
      }
      lockRendererExposureZeroFlickerV254(gl, 1.04);
    }

    var sc = (wm && wm.lastScene) || v254.lockedSceneRef;
    if (sc && typeof sc.traverse === 'function') {
      var ptIdx = 0;
      sc.traverse(function (node) {
        if (!node) return;
        if (node.isDirectionalLight) {
          node.castShadow = (q === 'HIGH');
        } else if (node.isPointLight) {
          ptIdx++;
          if (node.__v241OrigIntensity === undefined) {
            node.__v241OrigIntensity = Number(node.intensity) || 1.0;
          }
          node.visible = (q === 'HIGH') ? (ptIdx <= 3) : false;
        } else if (node.isInstancedMesh && node.name === 'LFG_V100_WindGrassInstanced') {
          if (!node.__v241MaxCount) node.__v241MaxCount = node.count || 1350;
          var grassCap = (q === 'LOW') ? 160 : (q === 'SMOOTH' ? 340 : 720);
          node.count = Math.min(node.__v241MaxCount, grassCap);
          node.castShadow = false;
          node.receiveShadow = false;
        }
      });
      stabilizeSceneFogAndZeroFlickerLightingV254(sc, true);
    }

    syncPerfPresetUiButtonsV254();
    if (announce) {
      var qLbl = q === 'LOW' ? 'Low (Zero-Lag)' : (q === 'SMOOTH' ? 'Smooth' : 'High');
      showCombatToastV254('Performance Locked: ' + f + ' FPS | Quality: ' + qLbl);
    }
  }

  function initAndMountPerfControlsV254() {
    if (!v254.perfMigrated) {
      v254.perfMigrated = true;
      var saved = null;
      if (typeof localStorage !== 'undefined') {
        try {
          var raw = localStorage.getItem('lfg_v254_perf_prefs');
          if (raw) saved = JSON.parse(raw);
        } catch (_) {}
      }
      var isMob = isMobileOrTouchDeviceV254();
      var initQ = (saved && saved.quality) || 'SMOOTH';
      var initF = (saved && Number(saved.fps)) || (isMob ? 45 : 60);
      applyPerformancePresetV254(initF, initQ, false);
    }

    if (typeof document === 'undefined') return;

    var lightRow = document.getElementById('v241-av-light-row');
    if (lightRow && !lightRow.dataset.v254Upgraded) {
      lightRow.dataset.v254Upgraded = '1';
      lightRow.innerHTML =
        '<div><strong style="color:#fde047;">Graphics &amp; Zero-Lag Quality Preset</strong>' +
        '<div style="font-size:9.8px;color:#94a3b8;">Low locks 30 FPS &amp; trims grass/DPR for cool, zero-lag mobile play.</div></div>' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
          '<button type="button" class="btn" data-v254qual="LOW">Low (Zero-Lag)</button>' +
          '<button type="button" class="btn" data-v254qual="SMOOTH">Smooth</button>' +
          '<button type="button" class="btn" data-v254qual="HIGH">High (PC)</button>' +
        '</div>';
    }

    var tomeStrip = document.getElementById('v241-tome-perf-strip');
    if (tomeStrip && !tomeStrip.dataset.v254Upgraded) {
      tomeStrip.dataset.v254Upgraded = '1';
      tomeStrip.innerHTML =
        '<span style="font-weight:800;color:#7dd3fc;">Perf:</span>' +
        '<div style="display:flex;gap:3px;flex-wrap:wrap;">' +
          '<button type="button" class="btn" data-v254qual="LOW">Low</button>' +
          '<button type="button" class="btn" data-v254fps="30">30</button>' +
          '<button type="button" class="btn" data-v254fps="45">45</button>' +
          '<button type="button" class="btn" data-v254fps="60">60</button>' +
          '<button type="button" class="btn" id="v254-tome-qual-cycle">Smooth</button>' +
        '</div>';
    }

    if (!document.__v254PerfClicksBound) {
      document.__v254PerfClicksBound = true;
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;

        var qBtn = t.closest('[data-v254qual]');
        if (qBtn) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          var pickQ = qBtn.getAttribute('data-v254qual') || 'SMOOTH';
          var pairedFps = pickQ === 'LOW' ? 30 : (pickQ === 'HIGH' ? 60 : Math.min(45, v254.targetFps || 45));
          if (pickQ === 'SMOOTH' && v254.targetFps === 60) pairedFps = 60;
          applyPerformancePresetV254(pairedFps, pickQ, true);
          return;
        }

        var fBtn = t.closest('[data-v254fps], [data-v241fps]');
        if (fBtn) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          var pickF = Number(fBtn.getAttribute('data-v254fps') || fBtn.getAttribute('data-v241fps')) || 45;
          var nextQ = (pickF === 30 && v254.qualityPreset === 'HIGH') ? 'SMOOTH' : v254.qualityPreset;
          applyPerformancePresetV254(pickF, nextQ, true);
          return;
        }

        var lBtn = t.closest('[data-v241light]');
        if (lBtn) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          var lm = lBtn.getAttribute('data-v241light') === 'HIGH' ? 'HIGH' : 'SMOOTH';
          applyPerformancePresetV254(v254.targetFps, lm, true);
          return;
        }

        if (t.closest('#v254-tome-qual-cycle')) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          var order = ['LOW', 'SMOOTH', 'HIGH'];
          var nxt = order[(order.indexOf(v254.qualityPreset) + 1) % order.length];
          var fNext = nxt === 'LOW' ? 30 : (nxt === 'HIGH' ? 60 : 45);
          applyPerformancePresetV254(fNext, nxt, true);
        }
      }, true);
    }

    syncPerfPresetUiButtonsV254();
  }

  function syncPerfPresetUiButtonsV254() {
    if (typeof document === 'undefined') return;
    var fBtns = document.querySelectorAll('[data-v241fps], [data-v254fps]');
    for (var i = 0; i < fBtns.length; i++) {
      var fv = Number(fBtns[i].getAttribute('data-v254fps') || fBtns[i].getAttribute('data-v241fps'));
      fBtns[i].classList.toggle('primary', fv === v254.targetFps);
    }
    var qBtns = document.querySelectorAll('[data-v254qual]');
    for (var j = 0; j < qBtns.length; j++) {
      var qv = qBtns[j].getAttribute('data-v254qual');
      qBtns[j].classList.toggle('primary', qv === v254.qualityPreset);
    }
    var cyc = document.getElementById('v254-tome-qual-cycle');
    if (cyc) {
      cyc.textContent = v254.qualityPreset === 'LOW' ? 'Qual: Low' : (v254.qualityPreset === 'HIGH' ? 'Qual: High' : 'Qual: Smooth');
      cyc.classList.toggle('primary', v254.qualityPreset === 'HIGH');
    }
  }

  /* ==========================================================================
   * 3. Z-FIGHT-FREE PERSONAL HERO FLOOR CREST & COMPANION SPACING (STEP 1A)
   * ========================================================================== */
  function syncLocalHeroCrestZeroZFightV254(scene, world) {
    var T = root.THREE;
    if (!T || !scene || !world || isPregameMenuOpen()) {
      if (v254.heroCrestGrp) v254.heroCrestGrp.visible = false;
      return;
    }

    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh || lh.hp <= 0) {
      if (v254.heroCrestGrp) v254.heroCrestGrp.visible = false;
      return;
    }

    var rc = resolveRenderCoord();
    if (rc && rc.heroMeshes && rc.heroMeshes.get) {
      var lhRig = rc.heroMeshes.get(lh.id);
      if (lhRig && lhRig.userData && lhRig.userData.roleGroundRing && lhRig.userData.roleGroundRing.visible) {
        lhRig.userData.roleGroundRing.visible = false;
      }
    }

    if (!v254.heroCrestGrp || v254.heroCrestScene !== scene) {
      var grp = new T.Group();
      grp.name = 'LFG_V254_LocalHeroPresenceCrest';

      var mkMat = function (hex, op) {
        var m = new T.MeshBasicMaterial({
          color: hex,
          transparent: true,
          opacity: op,
          side: T.DoubleSide,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -6,
          polygonOffsetUnits: -6
        });
        m.userData = { lfgShared: true };
        return m;
      };

      var darkBack = new T.Mesh(new T.RingGeometry(0.48, 0.86, 28), mkMat(0x05040c, 0.56));
      darkBack.rotation.x = -Math.PI * 0.5;
      darkBack.geometry.userData = { lfgShared: true };

      var outerMat = mkMat(0x38bdf8, 0.90);
      var outerRing = new T.Mesh(new T.RingGeometry(0.71, 0.82, 28), outerMat);
      outerRing.rotation.x = -Math.PI * 0.5;
      outerRing.geometry.userData = { lfgShared: true };

      var innerMat = mkMat(0xa855f7, 0.72);
      var innerRing = new T.Mesh(new T.RingGeometry(0.50, 0.56, 24), innerMat);
      innerRing.rotation.x = -Math.PI * 0.5;
      innerRing.geometry.userData = { lfgShared: true };

      var ticksGrp = new T.Group();
      var fwdCone = new T.Mesh(new T.ConeGeometry(0.13, 0.26, 4), outerMat);
      fwdCone.rotation.x = Math.PI * 0.5;
      fwdCone.position.set(0, 0.025, 0.91);
      fwdCone.geometry.userData = { lfgShared: true };
      ticksGrp.add(fwdCone);

      for (var ti = 1; ti <= 3; ti++) {
        var ang = (ti * Math.PI) * 0.5;
        var tick = new T.Mesh(new T.RingGeometry(0.03, 0.08, 4), innerMat);
        tick.rotation.x = -Math.PI * 0.5;
        tick.position.set(Math.sin(ang) * 0.77, 0.02, Math.cos(ang) * 0.77);
        tick.geometry.userData = { lfgShared: true };
        ticksGrp.add(tick);
      }

      grp.add(darkBack, outerRing, innerRing, ticksGrp);
      grp.traverse(function (n) {
        if (n && n.isMesh) n.renderOrder = 22;
      });
      scene.add(grp);
      v254.heroCrestGrp = grp;
      v254.heroCrestScene = scene;
      v254.heroCrestOuterMat = outerMat;
      v254.heroCrestInnerMat = innerMat;
      v254.heroCrestTicks = ticksGrp;
    }

    var cid = lh.classId || 'ironclad_vanguard';
    var pal = CLASS_IDENTITY_COLORS_V254[cid] || CLASS_IDENTITY_COLORS_V254.ironclad_vanguard;
    var hx = Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0);
    var hz = Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0);
    var gy = getGroundYAtV254(world, hx, hz);

    v254.heroCrestGrp.visible = !lh.activeMountId;
    v254.heroCrestGrp.position.set(hx, gy + 0.115, hz);
    if (v254.heroCrestTicks) {
      v254.heroCrestTicks.rotation.y = Number.isFinite(lh.yaw) ? lh.yaw : 0;
    }
    if (v254.heroCrestOuterMat) {
      v254.heroCrestOuterMat.color.setHex(pal.primary);
      v254.heroCrestOuterMat.opacity = world.inCombat ? 0.92 : 0.58;
    }
    if (v254.heroCrestInnerMat) {
      v254.heroCrestInnerMat.color.setHex(Date.now() < v254.evadeCritUntilMs ? 0xfde047 : pal.secondary);
      v254.heroCrestInnerMat.opacity = world.inCombat ? 0.78 : 0.40;
    }
  }

  /* ==========================================================================
   * 4. STEP 1B: ENEMY ANTI-GLITCH / ANTI-RUBBER-BANDING & COMPANION SPREAD
   *    Neutralizes v243's `__v243HitstopSec` coordinate snap & v242 roamer tug-of-war!
   * ========================================================================== */
  function stabilizeEnemiesAndCompanionsStepV254(world, stepDt) {
    if (!world || world.pausedByStartMenu) return;

    /* A. Enemy Coordinate Stabilization: Lock out __v243HitstopSec position rollbacks & sync v242 roamers */
    if (Array.isArray(world.enemies)) {
      for (var ei = 0; ei < world.enemies.length; ei++) {
        var en = world.enemies[ei];
        if (!en || en.hp <= 0) continue;

        /* Lock __v243HitstopSec to 0 via accessor once so v243 NEVER snaps en.x = en.prevX! */
        if (!en.__v254HitstopSnapBlocked) {
          en.__v254HitstopSnapBlocked = true;
          try {
            en.__v243HitstopSec = 0;
            Object.defineProperty(en, '__v243HitstopSec', {
              configurable: true,
              enumerable: false,
              get: function () { return 0; },
              set: function () { /* Visual mesh flinch used instead of coordinate rollback */ }
            });
          } catch (_) {
            en.__v243HitstopSec = 0;
          }
        }

        /* When aggroed or damaged, keep v242's patrol roam anchor glued to live coordinates so it never pulls backward */
        if (world.inCombat || en.__v090Aggroed || (en.maxHp > 0 && en.hp < en.maxHp * 0.998)) {
          if (en.__v242RoamX !== undefined) en.__v242RoamX = en.x;
          if (en.__v242RoamZ !== undefined) en.__v242RoamZ = en.z;
          if (en.__v242HomeX !== undefined && en.__v090Aggroed) {
            /* Prevent mid-fight leash snap jitter while actively fighting nearby */
            en.__v242RoamWait = 1.5;
          }
        }

        /* Guard against single-frame NaN or >4.5m interpolation spikes on enemies */
        if (!Number.isFinite(en.x) || !Number.isFinite(en.z)) {
          en.x = Number.isFinite(en.prevX) ? en.prevX : 0;
          en.z = Number.isFinite(en.prevZ) ? en.prevZ : 0;
        } else if (Number.isFinite(en.prevX) && Number.isFinite(en.prevZ)) {
          var jumpE = Math.hypot(en.x - en.prevX, en.z - en.prevZ);
          if (jumpE > 4.2) {
            en.prevX = en.x;
            en.prevZ = en.z;
          }
        }
      }
    }

    /* B. Local Weave Timer, Vanguard Iron Resolve Hit-Detection & Tactical AI Spread */
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (lh) {
      if ((Number(lh.__v086WeaveWindow) || 0) > 0) {
        lh.__v086WeaveWindow = Math.max(0, Number(lh.__v086WeaveWindow) - stepDt);
      }
      var curHpSnap = Number(lh.hp) || 0;
      if (world.inCombat && lh.classId === 'ironclad_vanguard' && v254.lastHeroHpSnapshot > 0 && curHpSnap < v254.lastHeroHpSnapshot - 6) {
        var nowIr = Date.now();
        var lowHpBonus = (curHpSnap < (lh.maxHp || 1600) * 0.60) ? 2 : 1;
        v254.ironResolveStacks = Math.min(5, (nowIr < v254.ironResolveExpireMs ? v254.ironResolveStacks : 0) + lowHpBonus);
        v254.ironResolveExpireMs = nowIr + 8500;
      }
      v254.lastHeroHpSnapshot = curHpSnap;
    }

    if (!world.inCombat || !lh || lh.hp <= 0 || !Array.isArray(world.party)) return;
    var OW = root.LFGOpenWorld;
    var regId = world.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    for (var i = 0; i < world.party.length; i++) {
      var m = world.party[i];
      if (!m || m.isLocal || m.hp <= 0) continue;

      if (m.classId === 'sanctum_cleric' && m.actionState && (m.actionState.timer || 0) > 0.08) {
        var nowMs = Date.now();
        if (nowMs - v254.lastElaraZealPulseMs > 7500) {
          v254.lastElaraZealPulseMs = nowMs;
          activateChoirZealSquadBuffV254(world, 5500, false);
        }
      }

      var dx = (Number(m.x) || 0) - (Number(lh.x) || 0);
      var dz = (Number(m.z) || 0) - (Number(lh.z) || 0);
      var d = Math.hypot(dx, dz);
      var minKeepOut = (m.classId === 'ironclad_vanguard') ? 2.20 : 2.65;
      if (d < minKeepOut) {
        var pushAng = d > 0.05 ? Math.atan2(dx, dz) : ((Number(lh.yaw) || 0) + (i % 2 === 0 ? 1.85 : -1.85));
        var pushStep = Math.min(minKeepOut - d, 4.2 * stepDt);
        var nx = (Number(m.x) || 0) + Math.sin(pushAng) * pushStep;
        var nz = (Number(m.z) || 0) + Math.cos(pushAng) * pushStep;
        if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
          var col = OW.resolveOpenWorldColliders(regId, nx, nz, 0.44);
          nx = col.x; nz = col.z;
        } else if (world.zone === 'DUNGEON') {
          nx = Math.max(-6.8, Math.min(6.8, nx));
          nz = Math.max(-9.4, Math.min(7.8, nz));
        }
        m.prevX = m.x; m.prevZ = m.z;
        m.x = nx; m.z = nz;
      }
    }
  }

  /* ==========================================================================
   * 5. STEP 1B: POOLED ZERO-LEAK 3D SPELL VFX + VISUAL-ONLY MONSTER HIT-FLASH
   *    & FLINCH + ZERO-GC DAMPED STAFF CAST & WEAPON SOCKET STABILIZER
   * ========================================================================== */
  function ensure3dSpellVfxPoolV254(scene) {
    var T = root.THREE;
    if (!T || !scene) return null;
    if (v254.vfxGroup && v254.vfxScene === scene) return v254.vfxGroup;

    var grp = new T.Group();
    grp.name = 'LFG_V254_3DSpellPool';
    scene.add(grp);
    v254.vfxGroup = grp;
    v254.vfxScene = scene;
    v254.boltPool = [];
    v254.pillarPool = [];
    v254.beamPool = [];
    v254.motePool = [];

    var orbGeo = new T.SphereGeometry(0.23, 9, 7);
    var tailGeo = new T.ConeGeometry(0.19, 1.0, 7);
    tailGeo.rotateX(-Math.PI * 0.5);
    tailGeo.translate(0, 0, -0.50);
    orbGeo.userData = { lfgShared: true };
    tailGeo.userData = { lfgShared: true };

    for (var bi = 0; bi < 8; bi++) {
      var bHolder = new T.Group();
      var coreMat = new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.95, depthWrite: false });
      var tailMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82, blending: T.AdditiveBlending, depthWrite: false });
      coreMat.userData = { lfgShared: true };
      tailMat.userData = { lfgShared: true };
      bHolder.add(new T.Mesh(orbGeo, coreMat), new T.Mesh(tailGeo, tailMat));
      bHolder.visible = false;
      grp.add(bHolder);
      v254.boltPool.push({
        grp: bHolder, coreMat: coreMat, tailMat: tailMat,
        life: 0, maxLife: 0.35,
        sx: 0, sy: 0, sz: 0, tx: 0, ty: 0, tz: 0,
        targetEnemy: null, spawnPillarOnHit: false, pillarColor: 0x38bdf8, pillarRadius: 1.35
      });
    }

    var cylOuterGeo = new T.CylinderGeometry(0.72, 0.92, 3.6, 14, 1, true);
    cylOuterGeo.translate(0, 1.8, 0);
    var cylCoreGeo = new T.CylinderGeometry(0.26, 0.34, 3.9, 10, 1, true);
    cylCoreGeo.translate(0, 1.95, 0);
    var ringGeo = new T.RingGeometry(0.55, 1.0, 22);
    ringGeo.rotateX(-Math.PI * 0.5);
    cylOuterGeo.userData = { lfgShared: true };
    cylCoreGeo.userData = { lfgShared: true };
    ringGeo.userData = { lfgShared: true };

    for (var pi = 0; pi < 6; pi++) {
      var pHolder = new T.Group();
      var outMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.70, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
      var inMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.86, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
      var rngMat = new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.88, side: T.DoubleSide, depthWrite: false });
      outMat.userData = { lfgShared: true };
      inMat.userData = { lfgShared: true };
      rngMat.userData = { lfgShared: true };
      var mOut = new T.Mesh(cylOuterGeo, outMat);
      var mIn = new T.Mesh(cylCoreGeo, inMat);
      var mRng = new T.Mesh(ringGeo, rngMat);
      mRng.position.y = 0.09;
      pHolder.add(mOut, mIn, mRng);
      pHolder.visible = false;
      grp.add(pHolder);
      v254.pillarPool.push({
        grp: pHolder, outMat: outMat, inMat: inMat, rngMat: rngMat, mRng: mRng, mOut: mOut, mIn: mIn,
        life: 0, maxLife: 0.48, baseRad: 1.0
      });
    }

    var beamGeo = new T.CylinderGeometry(0.085, 0.085, 1.0, 7, 1, true);
    beamGeo.rotateX(Math.PI * 0.5);
    beamGeo.translate(0, 0, 0.5);
    beamGeo.userData = { lfgShared: true };

    for (var ti = 0; ti < 4; ti++) {
      var bmMat = new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.88, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
      bmMat.userData = { lfgShared: true };
      var bmMesh = new T.Mesh(beamGeo, bmMat);
      bmMesh.visible = false;
      grp.add(bmMesh);
      v254.beamPool.push({ mesh: bmMesh, mat: bmMat, life: 0, maxLife: 0.38 });
    }

    var moteCoreGeo = new T.OctahedronGeometry(0.19, 0);
    var moteHaloGeo = new T.RingGeometry(0.21, 0.30, 12);
    moteHaloGeo.rotateX(-Math.PI * 0.5);
    moteCoreGeo.userData = { lfgShared: true };
    moteHaloGeo.userData = { lfgShared: true };

    for (var mi = 0; mi < 8; mi++) {
      var mHolder = new T.Group();
      var mcMat = new T.MeshBasicMaterial({ color: 0x4ade80, transparent: true, opacity: 0.95, depthWrite: false });
      var mhMat = new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.80, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
      mcMat.userData = { lfgShared: true };
      mhMat.userData = { lfgShared: true };
      var mcMesh = new T.Mesh(moteCoreGeo, mcMat);
      var mhMesh = new T.Mesh(moteHaloGeo, mhMat);
      mhMesh.position.y = -0.14;
      mHolder.add(mcMesh, mhMesh);
      mHolder.visible = false;
      grp.add(mHolder);
      v254.motePool.push({
        grp: mHolder, coreMesh: mcMesh, coreMat: mcMat, haloMat: mhMat,
        life: 0, age: 0, x: 0, y: 0, z: 0, kind: 'VITALITY'
      });
    }

    return grp;
  }

  function spawn3dCombatMoteV254(w, originX, originZ, kindOverride, bypassIcd) {
    var now = Date.now();
    if (!bypassIcd && (now - v254.lastMoteSpawnMs) < 820) return;
    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v254.vfxScene;
    if (!w || !ensure3dSpellVfxPoolV254(sc)) return;

    v254.lastMoteSpawnMs = now;
    var slot = null;
    for (var i = 0; i < v254.motePool.length; i++) {
      if (v254.motePool[i].life <= 0) { slot = v254.motePool[i]; break; }
    }
    if (!slot) return;

    var ang = ((now % 628) * 0.01) + (Math.random() * 2.1);
    var rad = 1.15 + Math.random() * 0.95;
    var mx = (Number(originX) || 0) + Math.sin(ang) * rad;
    var mz = (Number(originZ) || 0) + Math.cos(ang) * rad;
    var OW = root.LFGOpenWorld;
    if (w.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
      var col = OW.resolveOpenWorldColliders(w.currentRegionId || 'REG_01_ASHENHOLD_BASIN', mx, mz, 0.30);
      mx = col.x; mz = col.z;
    }
    var gy = getGroundYAtV254(w, mx, mz);
    var kind = kindOverride || 'HYBRID';

    slot.kind = kind;
    slot.life = 7.5;
    slot.age = 0;
    slot.x = mx;
    slot.y = gy + 0.52;
    slot.z = mz;
    slot.coreMat.color.setHex(kind === 'MAGICKA' ? 0x38bdf8 : 0x4ade80);
    slot.haloMat.color.setHex(0xfde047);
    slot.grp.position.set(mx, slot.y, mz);
    slot.grp.scale.setScalar(1.0);
    slot.grp.visible = true;
  }

  function spawn3dImpactPillarV254(w, x, z, mainHex, coreHex, radiusScale, durSec) {
    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v254.vfxScene;
    if (!ensure3dSpellVfxPoolV254(sc)) return;

    var slot = null;
    for (var i = 0; i < v254.pillarPool.length; i++) {
      if (v254.pillarPool[i].life <= 0) { slot = v254.pillarPool[i]; break; }
    }
    if (!slot) slot = v254.pillarPool[0];

    var gy = getGroundYAtV254(w, x, z);
    var rSc = Math.max(0.65, Math.min(3.2, Number(radiusScale) || 1.2));
    slot.maxLife = durSec || 0.48;
    slot.life = slot.maxLife;
    slot.baseRad = rSc;
    slot.outMat.color.setHex(mainHex || 0x38bdf8);
    slot.inMat.color.setHex(coreHex || 0xfef08a);
    slot.rngMat.color.setHex(mainHex || 0xfacc15);
    slot.grp.position.set(x || 0, gy, z || 0);
    slot.mOut.scale.set(rSc * 0.72, 1.0, rSc * 0.72);
    slot.mIn.scale.set(rSc * 0.55, 1.05, rSc * 0.55);
    slot.mRng.scale.set(rSc * 0.7, rSc * 0.7, 1);
    slot.grp.visible = true;
  }

  function spawn3dTravelingSpellBoltV254(w, hero, targetUnit, mainHex, coreHex, scaleMul, withImpactPillar, lateralOffset) {
    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v254.vfxScene;
    if (!hero || !targetUnit || !ensure3dSpellVfxPoolV254(sc)) return;

    var slot = null;
    for (var i = 0; i < v254.boltPool.length; i++) {
      if (v254.boltPool[i].life <= 0) { slot = v254.boltPool[i]; break; }
    }
    if (!slot) slot = v254.boltPool[0];

    var hy = getGroundYAtV254(w, hero.x, hero.z);
    var ty = getGroundYAtV254(w, targetUnit.x, targetUnit.z);
    var yaw = Math.atan2((targetUnit.x || 0) - (hero.x || 0), (targetUnit.z || 0) - (hero.z || 0));
    var lat = Number(lateralOffset) || 0;
    var sx = (hero.x || 0) + Math.sin(yaw) * 0.65 + Math.cos(yaw) * lat;
    var sz = (hero.z || 0) + Math.cos(yaw) * 0.65 - Math.sin(yaw) * lat;
    var sy = hy + 1.34;
    var tx = targetUnit.x || 0;
    var tz = targetUnit.z || 0;
    var tyChest = ty + (targetUnit.isBoss ? 1.38 : 1.06);

    var dist = Math.max(1.2, Math.hypot(tx - sx, tz - sz));
    var flightSec = Math.max(0.12, Math.min(0.40, dist / 25.0));

    slot.sx = sx; slot.sy = sy; slot.sz = sz;
    slot.tx = tx; slot.ty = tyChest; slot.tz = tz;
    slot.targetEnemy = targetUnit;
    slot.maxLife = flightSec;
    slot.life = flightSec;
    slot.spawnPillarOnHit = !!withImpactPillar;
    slot.pillarColor = mainHex || 0x38bdf8;
    slot.pillarRadius = Math.max(0.9, (scaleMul || 1.0) * 1.1);

    slot.coreMat.color.setHex(coreHex || 0xfef08a);
    slot.tailMat.color.setHex(mainHex || 0x38bdf8);
    slot.grp.position.set(sx, sy, sz);
    slot.grp.lookAt(tx, tyChest, tz);
    slot.grp.scale.setScalar(scaleMul || 1.12);
    slot.grp.visible = true;
  }

  function spawn3dTetherBeamV254(w, fromUnit, toUnit, colorHex, durSec) {
    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v254.vfxScene;
    if (!fromUnit || !toUnit || !ensure3dSpellVfxPoolV254(sc)) return;

    var slot = null;
    for (var i = 0; i < v254.beamPool.length; i++) {
      if (v254.beamPool[i].life <= 0) { slot = v254.beamPool[i]; break; }
    }
    if (!slot) slot = v254.beamPool[0];

    var y1 = getGroundYAtV254(w, fromUnit.x, fromUnit.z) + 1.30;
    var y2 = getGroundYAtV254(w, toUnit.x, toUnit.z) + 1.10;
    var len = Math.max(0.5, Math.hypot((toUnit.x || 0) - (fromUnit.x || 0), y2 - y1, (toUnit.z || 0) - (fromUnit.z || 0)));

    slot.maxLife = durSec || 0.36;
    slot.life = slot.maxLife;
    slot.mat.color.setHex(colorHex || 0xfde047);
    slot.mesh.position.set(fromUnit.x || 0, y1, fromUnit.z || 0);
    slot.mesh.lookAt(toUnit.x || 0, y2, toUnit.z || 0);
    slot.mesh.scale.set(1.0, 1.0, len);
    slot.mesh.visible = true;
  }

  function flashAndFlinchMonsterVisualOnlyV254(enemy, isHeavy) {
    if (!enemy || !enemy.id) return;
    var rc = resolveRenderCoord();
    var monMap = rc && (rc.monsterMeshes || rc.enemyMeshes);
    var mMesh = monMap && monMap.get ? monMap.get(enemy.id) : null;
    if (!mMesh || typeof mMesh.traverse !== 'function') return;

    var now = Date.now();
    var expireAt = now + (isHeavy ? 120 : 85);
    var flashHex = isHeavy ? 0xfef08a : 0xffffff;

    /* Pure visual mesh micro-squash flinch -- ZERO simulation x/z rollback! */
    if (!mMesh.__v254BaseScaleSaved && mMesh.scale) {
      mMesh.__v254BaseScaleSaved = true;
      mMesh.__v254BaseSx = mMesh.scale.x || 1;
      mMesh.__v254BaseSy = mMesh.scale.y || 1;
      mMesh.__v254BaseSz = mMesh.scale.z || 1;
    }
    if (mMesh.__v254BaseScaleSaved) {
      var sq = isHeavy ? 1.07 : 1.04;
      mMesh.scale.set(mMesh.__v254BaseSx * sq, mMesh.__v254BaseSy * (2 - sq), mMesh.__v254BaseSz * sq);
      mMesh.__v254FlinchUntilMs = now + 95;
      if (v254.flinchedMeshes.indexOf(mMesh) === -1) v254.flinchedMeshes.push(mMesh);
    }

    if (v254.qualityPreset === 'LOW' && !isHeavy) return;

    mMesh.traverse(function (n) {
      if (!n || !(n.isMesh || n.isSkinnedMesh) || !n.material) return;
      var mats = Array.isArray(n.material) ? n.material : [n.material];
      for (var i = 0; i < mats.length; i++) {
        var m = mats[i];
        if (!m || !m.emissive || typeof m.emissive.getHex !== 'function') continue;
        if (!m.__v254OrigEmSaved) {
          m.__v254OrigEmSaved = true;
          m.__v254OrigEmHex = m.emissive.getHex();
          m.__v254OrigEmInt = Number(m.emissiveIntensity) || 0.25;
        }
        m.emissive.setHex(flashHex);
        m.emissiveIntensity = isHeavy ? 0.88 : 0.65;
        m.__v254FlashUntilMs = expireAt;
        if (v254.flashedMaterials.indexOf(m) === -1) {
          v254.flashedMaterials.push(m);
        }
      }
    });
  }

  function step3dSpellPoolAndVisualFlinchV254(w, dt) {
    var stepDt = Math.min(0.06, Math.max(0.005, Number(dt) || 0.016));

    for (var i = 0; i < v254.boltPool.length; i++) {
      var b = v254.boltPool[i];
      if (b.life <= 0) continue;
      b.life -= stepDt;
      if (b.targetEnemy && b.targetEnemy.hp > 0) {
        b.tx = b.targetEnemy.x || b.tx;
        b.tz = b.targetEnemy.z || b.tz;
      }
      if (b.life <= 0) {
        b.grp.visible = false;
        if (b.spawnPillarOnHit && w) {
          spawn3dImpactPillarV254(w, b.tx, b.tz, b.pillarColor, 0xfef08a, b.pillarRadius, 0.42);
        }
      } else {
        var t = 1.0 - (b.life / b.maxLife);
        var arcY = Math.sin(t * Math.PI) * 0.28;
        b.grp.position.set(
          b.sx + (b.tx - b.sx) * t,
          b.sy + (b.ty - b.sy) * t + arcY,
          b.sz + (b.tz - b.sz) * t
        );
        b.grp.lookAt(b.tx, b.ty, b.tz);
      }
    }

    for (var j = 0; j < v254.pillarPool.length; j++) {
      var p = v254.pillarPool[j];
      if (p.life <= 0) continue;
      p.life -= stepDt;
      if (p.life <= 0) {
        p.grp.visible = false;
      } else {
        var prog = 1.0 - (p.life / p.maxLife);
        var fade = Math.max(0, 1.0 - prog);
        var expand = p.baseRad * (0.65 + prog * 0.92);
        p.mOut.scale.set(expand * 0.72, 1.0 + prog * 0.22, expand * 0.72);
        p.mIn.scale.set(p.baseRad * 0.45 * fade, 1.05 + prog * 0.25, p.baseRad * 0.45 * fade);
        p.mRng.scale.set(p.baseRad * (0.6 + prog * 1.4), p.baseRad * (0.6 + prog * 1.4), 1);
        p.outMat.opacity = 0.72 * fade;
        p.inMat.opacity = 0.90 * fade;
        p.rngMat.opacity = 0.88 * fade;
      }
    }

    for (var k = 0; k < v254.beamPool.length; k++) {
      var bm = v254.beamPool[k];
      if (bm.life <= 0) continue;
      bm.life -= stepDt;
      if (bm.life <= 0) bm.mesh.visible = false;
      else bm.mat.opacity = 0.88 * (bm.life / bm.maxLife);
    }

    var now = Date.now();
    for (var fIdx = v254.flinchedMeshes.length - 1; fIdx >= 0; fIdx--) {
      var fm = v254.flinchedMeshes[fIdx];
      if (!fm || now >= (fm.__v254FlinchUntilMs || 0)) {
        if (fm && fm.__v254BaseScaleSaved && fm.scale) {
          fm.scale.set(fm.__v254BaseSx, fm.__v254BaseSy, fm.__v254BaseSz);
        }
        v254.flinchedMeshes.splice(fIdx, 1);
      }
    }

    for (var mIdx = v254.flashedMaterials.length - 1; mIdx >= 0; mIdx--) {
      var mat = v254.flashedMaterials[mIdx];
      if (!mat || now >= (mat.__v254FlashUntilMs || 0)) {
        if (mat && mat.emissive && mat.__v254OrigEmSaved) {
          mat.emissive.setHex(mat.__v254OrigEmHex);
          mat.emissiveIntensity = mat.__v254OrigEmInt;
        }
        v254.flashedMaterials.splice(mIdx, 1);
      }
    }

    /* Step 2B-1: Auto-Vacuuming 3D Vitality / Resource Motes */
    var lh = (w && w.getLocalHero) ? w.getLocalHero() : null;
    for (var mi = 0; mi < v254.motePool.length; mi++) {
      var mt = v254.motePool[mi];
      if (mt.life <= 0) continue;
      mt.life -= stepDt;
      mt.age += stepDt;
      if (mt.life <= 0 || !w || !lh || lh.hp <= 0) {
        mt.life = 0;
        mt.grp.visible = false;
        continue;
      }
      var hx = Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0);
      var hz = Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0);
      var dx = hx - mt.x;
      var dz = hz - mt.z;
      var dist = Math.hypot(dx, dz);

      if (mt.age > 0.28 && dist < 5.8) {
        var pullSpd = Math.min(1.0, (13.5 * stepDt) / Math.max(0.15, dist));
        mt.x += dx * pullSpd;
        mt.z += dz * pullSpd;
      }

      var gy = getGroundYAtV254(w, mt.x, mt.z);
      var bob = Math.sin((now * 0.006) + mi) * 0.11;
      mt.grp.position.set(mt.x, gy + 0.54 + bob, mt.z);
      mt.coreMesh.rotation.y += stepDt * 3.4;

      if (mt.age > 0.22 && dist <= 0.85) {
        mt.life = 0;
        mt.grp.visible = false;
        var healAmt = Math.max(35, Math.round((lh.maxHp || 1400) * 0.07));
        lh.hp = Math.min(lh.maxHp || 1400, (Number(lh.hp) || 1) + healAmt);
        lh.resource = Math.min(lh.maxResource || 100, (Number(lh.resource) || 0) + 14);
        /* On Sanctum Cleric, share Vitality Mote blessing with lowest-HP ally too! */
        if (lh.classId === 'sanctum_cleric' && Array.isArray(w.party)) {
          var S120 = root.LFGSkills120;
          var lowAlly = (S120 && typeof S120.resolveFocusedOrSmartTriageAlly === 'function')
            ? S120.resolveFocusedOrSmartTriageAlly(w, lh, 18.0)
            : null;
          if (lowAlly && lowAlly !== lh && lowAlly.hp > 0) {
            lowAlly.hp = Math.min(lowAlly.maxHp || 1400, lowAlly.hp + healAmt);
          }
        }
        if (w.callbacks && w.callbacks.onFct) {
          w.callbacks.onFct({ x: hx, y: 1.50, z: hz, text: '+' + healAmt + ' HP / +14 Res', color: '#86efac', kind: 'HEAL', sourceId: lh.id });
        }
        var A245m = root.LFGAlphaV245;
        if (A245m && typeof A245m.playProceduralCombatSfxV251 === 'function') {
          A245m.playProceduralCombatSfxV251('HEAL_CHIME');
        }
      }
    }

    /* Step 2B-2: Dramatic 3D Topple Kneeling / Off-Balance Stagger Pose (Zero Drift!) */
    if (w && Array.isArray(w.enemies) && w.enemies.length > 0) {
      var rc = resolveRenderCoord();
      var monMap = rc && (rc.monsterMeshes || rc.enemyMeshes);
      if (monMap && monMap.get) {
        for (var ei = 0; ei < w.enemies.length; ei++) {
          var en = w.enemies[ei];
          if (!en || en.hp <= 0) continue;
          var isTop = (Number(en.toppledTimer) > 0.05) || !!(en.statuses && en.statuses.BOSS_TOPPLED && en.statuses.BOSS_TOPPLED.timer > 0.05);
          var isOff = !isTop && (now < (en.__v254OffBalanceUntilMs || 0));
          var wantKneel = isTop ? 1.0 : (isOff ? 0.42 : 0.0);
          var curKneel = Number(en.__v254KneelAlpha) || 0;
          if (wantKneel === 0 && curKneel <= 0.004) continue;

          curKneel += (wantKneel - curKneel) * Math.min(1.0, stepDt * 11.0);
          var rig = monMap.get(en.id);
          if (curKneel <= 0.005 && wantKneel === 0) {
            en.__v254KneelAlpha = 0;
            if (rig && rig.__v254WasKneeling) {
              rig.__v254WasKneeling = false;
              rig.rotation.x = 0;
              rig.rotation.z = 0;
            }
          } else {
            en.__v254KneelAlpha = curKneel;
            if (rig) {
              rig.__v254WasKneeling = true;
              rig.rotation.x = 0.38 * curKneel;
              rig.rotation.z = Math.sin(now * 0.014) * 0.07 * curKneel;
              rig.position.y -= 0.22 * curKneel;
            }
          }
        }
      }
    }
  }

  function installStableZeroGcWeaponAndCastAnimV254() {
    var M = root.LFGModels;
    if (!M || typeof M.animateHero !== 'function' || M.animateHero.__v254ZeroGcCastWrapped) return;

    var prevAnim = M.animateHero;
    var wrapped = function (mesh, hero, clockTime, dt) {
      var out = prevAnim.apply(this, arguments);
      if (!mesh || !hero) return out;

      var ud = mesh.userData;
      if (!ud) return out;

      /* 1. Stabilize Weapon Hand-Socket Scale & Visibility so weapons NEVER flicker or twist */
      if (ud.weaponGroup || ud.weaponMesh) {
        var wg = ud.weaponGroup || ud.weaponMesh;
        if (wg && !wg.visible && !hero.activeMountId) {
          wg.visible = true;
        }
      }

      /* 2. Smoothly damped, zero-allocation single-arm staff cast gesture for Magus & Cleric */
      if (hero.classId !== 'arcane_magus' && hero.classId !== 'sanctum_cleric') return out;
      if (!ensureScratchMathV254()) return out;

      var act = hero.actionState;
      var wantPitch = 0;
      if (act && Number(act.timer) > 0.01 && Number(act.total) > 0.05) {
        var prog = 1.0 - Math.max(0, Math.min(1, Number(act.timer) / Number(act.total)));
        var curve = Math.sin(prog * Math.PI);
        var isSkill = (act.kind === 'SKILL' || act.mode === 'SKILL_RELEASE');
        /* Clamped gentle pitch (-0.46 to -0.34 rad) with ZERO spine/forearm double-twist! */
        wantPitch = (isSkill ? -0.46 : -0.34) * curve;
      }

      var stepDt = Math.min(0.06, Math.max(0.008, Number(dt) || 0.016));
      var curPitch = Number(hero.__v254SmoothCastPitch) || 0;
      curPitch += (wantPitch - curPitch) * Math.min(1.0, stepDt * 16.0);
      if (Math.abs(curPitch) < 0.004 && wantPitch === 0) {
        hero.__v254SmoothCastPitch = 0;
        return out;
      }
      hero.__v254SmoothCastPitch = curPitch;

      if (ud.__v100Phase2GlbRig && ud.boneMap && ud.boneMap.rightArm && ud.parentQuats && ud.parentQuats.rightArm) {
        var pQuat = ud.parentQuats.rightArm;
        v254.sEuler.set(curPitch, 0.06 * curPitch, 0, 'YXZ');
        v254.sQuatDelta.setFromEuler(v254.sEuler);
        v254.sQuatInv.copy(pQuat).invert();
        v254.sQuatLocal.copy(v254.sQuatInv).multiply(v254.sQuatDelta).multiply(pQuat);
        ud.boneMap.rightArm.quaternion.premultiply(v254.sQuatLocal);
      } else if (ud.joints && ud.joints.rightArm && ud.joints.rightArm.shoulder) {
        ud.joints.rightArm.shoulder.rotation.x += curPitch;
      }
      return out;
    };
    wrapped.__v254ZeroGcCastWrapped = true;
    M.animateHero = wrapped;
  }

  /* ==========================================================================
   * 6. STEP 1B: WEIGHTY COMBAT HOOKS (ATOMIC KNOCKBACK, WEAVE, EVADE CRIT & CHOIR CHARGES)
   * ========================================================================== */
  function addChoirBellChargeV254(amount, bypassIcd) {
    var now = Date.now();
    if (!bypassIcd && (now - v254.lastChoirChargeGainMs) < 320) return;
    v254.lastChoirChargeGainMs = now;

    if (now > v254.choirChargeExpireMs && v254.choirCharges < 3) {
      v254.choirCharges = 0;
    }
    var prev = v254.choirCharges;
    v254.choirCharges = Math.max(0, Math.min(3, prev + (Number(amount) || 1)));
    v254.choirChargeExpireMs = now + 16000;

    if (v254.choirCharges > prev && v254.choirCharges === 3) {
      var A245 = root.LFGAlphaV245;
      if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
        A245.playProceduralCombatSfxV251('PERFECT_BLOCK');
      }
    }
  }

  function activateChoirZealSquadBuffV254(world, durationMs, announceToast) {
    if (!world || !Array.isArray(world.party)) return;
    var now = Date.now();
    var dur = Math.max(4500, Number(durationMs) || 6500);
    v254.choirZealUntilMs = Math.max(v254.choirZealUntilMs, now + dur);

    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    if (P242) P242.zealUntilMs = v254.choirZealUntilMs;

    for (var i = 0; i < world.party.length; i++) {
      var m = world.party[i];
      if (!m || m.hp <= 0 || m.classId === 'sanctum_cleric') continue;
      if (!m.__v242BaseAtkSnapshot || m.atk < m.__v242BaseAtkSnapshot * 0.92) {
        m.__v242BaseAtkSnapshot = Math.max(24, Number(m.__v100RawAiAtk || m.atk) || 48);
      }
      m.__v242ZealUntilMs = v254.choirZealUntilMs;
      m.atk = Math.round(m.__v242BaseAtkSnapshot * 1.15);
    }

    if (announceToast) {
      showCombatToastV254('CHOIR ZEAL ACTIVE! (+15% Squad Power -- 6.5s)');
    }
  }

  function applySmoothAtomicHitImpactV254(world, attacker, enemy, isHeavy, knockMeters) {
    if (!world || !enemy || enemy.hp <= 0) return;
    flashAndFlinchMonsterVisualOnlyV254(enemy, isHeavy);

    var kd = (!enemy.isBoss && knockMeters > 0) ? Math.min(0.28, knockMeters) : 0;
    if (kd > 0.02 && attacker) {
      var dx = (enemy.x || 0) - (attacker.x || 0);
      var dz = (enemy.z || 0) - (attacker.z || 0);
      var dist = Math.hypot(dx, dz);
      if (dist > 0.05) {
        var nx = (enemy.x || 0) + (dx / dist) * kd;
        var nz = (enemy.z || 0) + (dz / dist) * kd;
        var OW = root.LFGOpenWorld;
        if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
          var col = OW.resolveOpenWorldColliders(world.currentRegionId || 'REG_01_ASHENHOLD_BASIN', nx, nz, 0.50);
          nx = col.x; nz = col.z;
        } else if (world.zone === 'DUNGEON') {
          nx = Math.max(-6.8, Math.min(6.8, nx));
          nz = Math.max(-9.4, Math.min(7.8, nz));
        }
        /* Atomic sync across x, prevX, and __v242RoamX so interpolation NEVER rubber-bands! */
        enemy.x = nx;
        enemy.z = nz;
        enemy.prevX = nx;
        enemy.prevZ = nz;
        if (enemy.__v242RoamX !== undefined) enemy.__v242RoamX = nx;
        if (enemy.__v242RoamZ !== undefined) enemy.__v242RoamZ = nz;
      }
    }
  }

  function findLockedOrNearestEnemyV254(world, hero, maxDist) {
    if (!world || !hero || !Array.isArray(world.enemies)) return null;
    var lim = Number(maxDist) || 18.5;
    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    var lockId = (HC && HC.lockedEnemyId) || world.hardLockedEnemyId || world.selectedUnitId || '';
    if (lockId) {
      for (var i = 0; i < world.enemies.length; i++) {
        var le = world.enemies[i];
        if (le && le.hp > 0 && le.id === lockId) {
          if (Math.hypot((le.x || 0) - (hero.x || 0), (le.z || 0) - (hero.z || 0)) <= lim + 2.0) {
            return le;
          }
        }
      }
    }
    var best = null, bestD = lim;
    for (var j = 0; j < world.enemies.length; j++) {
      var en = world.enemies[j];
      if (!en || en.hp <= 0) continue;
      var d = Math.hypot((en.x || 0) - (hero.x || 0), (en.z || 0) - (hero.z || 0));
      if (d < bestD) { bestD = d; best = en; }
    }
    return best;
  }

  /* ==========================================================================
   * 6B. STEP 2A: BAR-SWAP "SET & DETONATE" SYNERGY + REACTIVE TERA [CHAIN]
   * ========================================================================== */
  function pickBestReactiveChainSkillV254(world, hero) {
    var Eng = root.LFGEngine;
    if (!world || !hero || !world.getBarSkillIds || !Eng || !Eng.SKILL_MAP) return null;

    var curBar = Number(hero.activeBar) || 1;
    var otherBar = curBar === 1 ? 2 : 1;
    var pools = [
      world.getBarSkillIds(hero, curBar) || [],
      world.getBarSkillIds(hero, otherBar) || []
    ];

    var fallbackSk = null;
    for (var p = 0; p < pools.length; p++) {
      var ids = pools[p];
      for (var i = 0; i < 4 && i < ids.length; i++) {
        var sid = ids[i];
        if (!sid) continue;
        var sk = Eng.SKILL_MAP.get(sid);
        if (!sk || sk.isUltimate) continue;
        if (!fallbackSk) fallbackSk = sk;
        var cdRem = (hero.cooldowns && Number(hero.cooldowns[sid])) || 0;
        if (cdRem <= 1.2) return sk;
      }
    }
    return fallbackSk;
  }

  function armReactiveTeraChainV254(world, hero, kind, customTitle) {
    if (!world || !world.inCombat || !hero || !hero.isLocal || hero.hp <= 0) return;
    var sk = pickBestReactiveChainSkillV254(world, hero);
    if (!sk) return;

    var now = Date.now();
    /* Higher-priority triggers (TOPPLE > COUNTER > FINISHER) always override cleanly */
    var curActive = now < v254.reactiveChainExpireMs;
    if (curActive && kind === 'FINISHER' && (v254.reactiveChainKind === 'TOPPLE' || v254.reactiveChainKind === 'COUNTER')) {
      return;
    }

    var cid = hero.classId || 'ironclad_vanguard';
    var skName = sk.displayName || 'Signature Skill';
    var prefix = customTitle || (
      kind === 'TOPPLE'
        ? (cid === 'sanctum_cleric' ? 'TOPPLE GRACE' : 'PUNISH TOPPLE')
        : (kind === 'COUNTER'
          ? (cid === 'sanctum_cleric' ? 'COUNTER-MEND' : 'COUNTER-STRIKE')
          : 'FINISHER CHAIN')
    );

    v254.reactiveChainKind = kind;
    v254.reactiveChainSkillId = sk.skillId || sk.id || '';
    v254.reactiveChainLabel = prefix + ': ' + skName + ' (0 Cost) [C]';
    v254.reactiveChainExpireMs = now + 3100;
    v254.lastChainHudSig = '';
  }

  function stampBarSwapOathOrGraceMarkV254(world, hero, targetUnit, isAllyGrace) {
    if (!world || !world.inCombat || !hero || !targetUnit || targetUnit.hp <= 0) return;
    var curBar = Number(hero.activeBar) || 1;
    var now = Date.now();

    /* Refresh or stamp mark from current bar (5.5s window to swap bars & detonate!) */
    v254.oathMarkUnitId = targetUnit.id || '';
    v254.oathMarkIsAlly = !!isAllyGrace;
    v254.oathMarkBarOrigin = curBar;
    v254.oathMarkExpireMs = now + 5500;
  }

  function tryDetonateBarSwapMarkV254(world, hero, hitTarget, allyTarget) {
    var now = Date.now();
    if (!world || !world.inCombat || !hero || now >= v254.oathMarkExpireMs || !v254.oathMarkUnitId) {
      return false;
    }
    var curBar = Number(hero.activeBar) || 1;
    /* Must be cast from the OPPOSITE bar to trigger Set & Detonate stance synergy! */
    if (!v254.oathMarkBarOrigin || curBar === v254.oathMarkBarOrigin) {
      return false;
    }

    var cid = hero.classId || 'ironclad_vanguard';
    var isCleric = (cid === 'sanctum_cleric');

    if (isCleric || v254.oathMarkIsAlly) {
      /* Sanctum Cleric Grace Mark Detonation: 0.0 enemy damage, 18% Max HP Party Sanctuary Barrier + +14 Resource! */
      var markedAlly = allyTarget || hero;
      if (Array.isArray(world.party)) {
        for (var pi = 0; pi < world.party.length; pi++) {
          var pm = world.party[pi];
          if (!pm || pm.hp <= 0) continue;
          if (pm.id === v254.oathMarkUnitId) markedAlly = pm;
          var aegis = Math.round((pm.maxHp || 1400) * 0.18);
          pm.shieldHp = Math.max(Number(pm.shieldHp) || 0, aegis);
          if (pm.barrier !== undefined) pm.barrier = Math.max(Number(pm.barrier) || 0, aegis);
          pm.resource = Math.min(pm.maxResource || 100, (Number(pm.resource) || 0) + 14);
        }
      }
      v254.oathMarkExpireMs = 0;
      v254.oathMarkUnitId = '';
      addChoirBellChargeV254(1, true);
      activateChoirZealSquadBuffV254(world, 6000, false);
      spawn3dImpactPillarV254(world, markedAlly.x, markedAlly.z, 0x4ade80, 0xfef08a, 2.0, 0.55);
      if (world.callbacks && world.callbacks.onFct) {
        world.callbacks.onFct({ x: markedAlly.x, y: 1.55, z: markedAlly.z, text: 'GRACE DETONATION! (+18% Barrier)', color: '#86efac', kind: 'HEAL', sourceId: hero.id });
      }
      showCombatToastV254('BAR-SWAP GRACE DETONATION! (+18% Party Sanctuary Barrier, +14 Magicka & +1 Bell Charge!)');
      var A245h = root.LFGAlphaV245;
      if (A245h && typeof A245h.playProceduralCombatSfxV251 === 'function') {
        A245h.playProceduralCombatSfxV251('PERFECT_BLOCK');
      }
      return true;
    }

    /* DPS / Tank Oath Mark Detonation: Find the marked foe (or current hitTarget if in 5.5m AoE) */
    var markedFoe = null;
    if (Array.isArray(world.enemies)) {
      for (var ei = 0; ei < world.enemies.length; ei++) {
        var cand = world.enemies[ei];
        if (cand && cand.hp > 0 && cand.id === v254.oathMarkUnitId) {
          markedFoe = cand;
          break;
        }
      }
    }
    if (!markedFoe) markedFoe = hitTarget;
    if (!markedFoe || markedFoe.hp <= 0) return false;

    v254.oathMarkExpireMs = 0;
    v254.oathMarkUnitId = '';
    addChoirBellChargeV254(1, true);

    var pal = CLASS_IDENTITY_COLORS_V254[cid] || CLASS_IDENTITY_COLORS_V254.ironclad_vanguard;
    var baseAtk = Math.max(32, Number(hero.atk || hero.power) || 52);
    var burstDmg = Math.max(42, Math.round(baseAtk * 1.42));

    spawn3dImpactPillarV254(world, markedFoe.x, markedFoe.z, pal.primary, 0xfef08a, 2.05, 0.54);

    if (Array.isArray(world.enemies)) {
      for (var fi = 0; fi < world.enemies.length; fi++) {
        var foe = world.enemies[fi];
        if (!foe || foe.hp <= 0) continue;
        var dFoe = Math.hypot((foe.x || 0) - (markedFoe.x || 0), (foe.z || 0) - (markedFoe.z || 0));
        if (dFoe <= 5.2) {
          var dmg = (foe === markedFoe) ? burstDmg : Math.round(burstDmg * 0.65);
          foe.hp = Math.max(0, foe.hp - dmg);
          if (cid === 'ironclad_vanguard') foe.aggroTargetId = hero.id;
          if (typeof foe.posture === 'number') {
            var pCap = foe.maxPosture || 100;
            var wasToppled = (Number(foe.toppledTimer) || 0) > 0;
            foe.posture = Math.min(pCap, foe.posture + (foe === markedFoe ? 20 : 12));
            if (foe.posture >= pCap && !wasToppled) {
              foe.posture = 0;
              foe.toppledTimer = 5.0;
              foe.__v100ExposedTimer = 5.0;
              if (!foe.statuses) foe.statuses = {};
              foe.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
              armReactiveTeraChainV254(world, hero, 'TOPPLE', null);
            }
          }
          applySmoothAtomicHitImpactV254(world, hero, foe, true, 0.24);
          if (foe.hp <= 0 && !foe.__v090Overland && typeof world.handleEnemyDefeated === 'function') {
            try { world.handleEnemyDefeated(foe, hero); } catch (_) {}
          }
        }
      }
    }

    hero.resource = Math.min(hero.maxResource || 100, (Number(hero.resource) || 0) + 10);
    if (world.callbacks && world.callbacks.onFct) {
      world.callbacks.onFct({ x: markedFoe.x, y: 1.58, z: markedFoe.z, text: 'OATH DETONATION! +' + burstDmg, color: '#fde047', kind: 'PLAYER_CRIT', sourceId: hero.id });
    }
    showCombatToastV254('BAR-SWAP OATH DETONATION! (AoE Shockwave, +20 Posture, +10 Resource & +1 Bell Charge!)');
    var A245 = root.LFGAlphaV245;
    if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
      A245.playProceduralCombatSfxV251('ULTIMATE');
    }
    return true;
  }

  function executeReactiveTeraChainV254() {
    var now = Date.now();
    if (now >= v254.reactiveChainExpireMs || !v254.reactiveChainSkillId) return false;
    var w = resolveWorld();
    if (!w || !w.inCombat || w.pausedByStartMenu) return false;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh || lh.hp <= 0) return false;

    var Eng = root.LFGEngine;
    var sk = (Eng && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(v254.reactiveChainSkillId) : null;
    if (!sk) return false;

    var kind = v254.reactiveChainKind || 'FINISHER';
    var sid = v254.reactiveChainSkillId;
    v254.reactiveChainExpireMs = 0;
    v254.reactiveChainSkillId = '';
    v254.lastChainHudSig = '';

    var cid = lh.classId || 'ironclad_vanguard';
    var isCleric = (cid === 'sanctum_cleric');
    var isMelee = (cid === 'ironclad_vanguard' || cid === 'shadow_skirmisher');
    var tgt = findLockedOrNearestEnemyV254(w, lh, 18.0);

    /* Counter-Strike / Punish Topple tactical gap-step for melee classes */
    if (isMelee && tgt && (kind === 'COUNTER' || kind === 'TOPPLE')) {
      var dx = (tgt.x || 0) - (lh.x || 0);
      var dz = (tgt.z || 0) - (lh.z || 0);
      var dist = Math.hypot(dx, dz);
      if (dist > 2.3 && dist <= 11.5) {
        var stepDist = dist - 1.95;
        var nx = (lh.x || 0) + (dx / dist) * stepDist;
        var nz = (lh.z || 0) + (dz / dist) * stepDist;
        var OW = root.LFGOpenWorld;
        if (w.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
          var col = OW.resolveOpenWorldColliders(w.currentRegionId || 'REG_01_ASHENHOLD_BASIN', nx, nz, 0.45);
          nx = col.x; nz = col.z;
        }
        lh.x = nx; lh.z = nz;
        lh.prevX = nx; lh.prevZ = nz;
        lh.yaw = Math.atan2(dx, dz);
      }
    }

    /* Guarantee 0-Resource Cost & bypass remaining micro-cooldown for the earned reactive chain! */
    var savedRes = Number(lh.resource) || 0;
    var savedCd = (lh.cooldowns && Number(lh.cooldowns[sid])) || 0;
    var savedAtk = lh.atk;
    var mult = kind === 'TOPPLE' ? 1.35 : 1.25;

    lh.resource = Math.max(savedRes, 100);
    if (lh.cooldowns) lh.cooldowns[sid] = 0;
    if (!isCleric) lh.atk = Math.round((Number(lh.atk) || 52) * mult);

    var didCast = false;
    try {
      v254.__inReactiveChainCast = true;
      didCast = (w.castSkill(lh, sid, { fromReactiveChain: true }) !== false);
    } finally {
      v254.__inReactiveChainCast = false;
      if (!isCleric) lh.atk = savedAtk;
      /* Refund full pre-chain resource + +6 bonus flow so it truly costs 0 Resource! */
      lh.resource = Math.min(lh.maxResource || 100, savedRes + (didCast ? 6 : 0));
      if (!didCast && lh.cooldowns) lh.cooldowns[sid] = savedCd;
    }

    if (didCast) {
      if (isCleric && Array.isArray(w.party)) {
        /* Extra 0-damage Sanctuary Chain wave for Cleric */
        for (var pi = 0; pi < w.party.length; pi++) {
          var pm = w.party[pi];
          if (pm && pm.hp > 0) {
            pm.hp = Math.min(pm.maxHp || 1400, pm.hp + Math.round((pm.maxHp || 1400) * 0.08));
          }
        }
      } else if (!isCleric && tgt && tgt.hp > 0 && typeof tgt.posture === 'number') {
        tgt.posture = Math.min(tgt.maxPosture || 100, tgt.posture + (kind === 'COUNTER' ? 18 : 12));
      }
      addChoirBellChargeV254(1, true);
      showCombatToastV254((kind === 'TOPPLE' ? 'TOPPLE PUNISHED: ' : (kind === 'COUNTER' ? 'COUNTER-STRIKE: ' : 'CHAIN BURST: ')) + (sk.displayName || sid) + ' (0 Cost & +1 Bell Charge!)');
    }
    syncReactiveChainAndBarSwapHudV254(Date.now());
    return didCast;
  }

  function sync3dOathMarkSigilV254(scene, world) {
    var T = root.THREE;
    if (!T || !scene || !world || isPregameMenuOpen()) {
      if (v254.oathMarkRingGrp) v254.oathMarkRingGrp.visible = false;
      return;
    }

    var now = Date.now();
    if (!world.inCombat || now >= v254.oathMarkExpireMs || !v254.oathMarkUnitId) {
      if (v254.oathMarkRingGrp) v254.oathMarkRingGrp.visible = false;
      return;
    }

    var unit = null;
    var pool = v254.oathMarkIsAlly ? world.party : world.enemies;
    if (Array.isArray(pool)) {
      for (var i = 0; i < pool.length; i++) {
        if (pool[i] && pool[i].hp > 0 && pool[i].id === v254.oathMarkUnitId) {
          unit = pool[i];
          break;
        }
      }
    }
    if (!unit) {
      v254.oathMarkExpireMs = 0;
      if (v254.oathMarkRingGrp) v254.oathMarkRingGrp.visible = false;
      return;
    }

    if (!v254.oathMarkRingGrp || v254.oathMarkRingScene !== scene) {
      var grp = new T.Group();
      grp.name = 'LFG_V254_OathMarkSigil';
      var mat = new T.MeshBasicMaterial({
        color: 0xc084fc,
        transparent: true,
        opacity: 0.88,
        side: T.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -7,
        polygonOffsetUnits: -7
      });
      mat.userData = { lfgShared: true };

      var outerR = new T.Mesh(new T.RingGeometry(0.84, 0.98, 6), mat);
      outerR.rotation.x = -Math.PI * 0.5;
      outerR.geometry.userData = { lfgShared: true };

      var innerR = new T.Mesh(new T.RingGeometry(0.52, 0.60, 18), mat);
      innerR.rotation.x = -Math.PI * 0.5;
      innerR.geometry.userData = { lfgShared: true };

      grp.add(outerR, innerR);
      grp.traverse(function (n) { if (n && n.isMesh) n.renderOrder = 24; });
      scene.add(grp);
      v254.oathMarkRingGrp = grp;
      v254.oathMarkRingScene = scene;
      v254.oathMarkRingMat = mat;
    }

    var ux = Number.isFinite(unit._renderX) ? unit._renderX : (Number(unit.x) || 0);
    var uz = Number.isFinite(unit._renderZ) ? unit._renderZ : (Number(unit.z) || 0);
    var gy = getGroundYAtV254(world, ux, uz);
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    var swappedReady = !!(lh && (Number(lh.activeBar) || 1) !== v254.oathMarkBarOrigin);

    v254.oathMarkRingGrp.visible = true;
    v254.oathMarkRingGrp.position.set(ux, gy + 0.14, uz);
    v254.oathMarkRingGrp.rotation.y = (now * 0.0028) % (Math.PI * 2);
    if (v254.oathMarkRingMat) {
      v254.oathMarkRingMat.color.setHex(
        v254.oathMarkIsAlly ? (swappedReady ? 0xfde047 : 0x4ade80) : (swappedReady ? 0xfde047 : 0xc084fc)
      );
    }
  }

  function syncReactiveChainAndBarSwapHudV254(nowMs) {
    if (typeof document === 'undefined') return;
    var w = resolveWorld();
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;
    var pgOpen = isPregameMenuOpen();

    /* 1. Detect newly Toppled enemy in active combat -> Arm PUNISH TOPPLE [CHAIN]! */
    if (w && w.inCombat && lh && Array.isArray(w.enemies)) {
      for (var ei = 0; ei < w.enemies.length; ei++) {
        var en = w.enemies[ei];
        if (!en || en.hp <= 0) continue;
        var isToppled = (Number(en.toppledTimer) > 0.2) || (en.statuses && en.statuses.BOSS_TOPPLED && en.statuses.BOSS_TOPPLED.timer > 0.2);
        if (isToppled && (v254.lastToppleChainEnemyId !== en.id || (nowMs - v254.lastToppleChainMs) > 6500)) {
          v254.lastToppleChainEnemyId = en.id;
          v254.lastToppleChainMs = nowMs;
          armReactiveTeraChainV254(w, lh, 'TOPPLE', null);
          break;
        }
      }
    }

    /* 2. Highlight #bar-swap-btn when an Oath/Grace Mark is primed for Bar-Swap Detonation */
    var swapBtn = document.getElementById('bar-swap-btn');
    if (swapBtn) {
      var markActive = !!(w && w.inCombat && !pgOpen && nowMs < v254.oathMarkExpireMs && v254.oathMarkUnitId);
      swapBtn.classList.toggle('v254-detonate-ready', markActive);
    }

    /* 3. Sync #tera-chain-btn Reactive Pop-Up & Bind 1-Tap / [C] / [F]-in-combat Listeners Once */
    var chainBtn = document.getElementById('tera-chain-btn');
    if (!chainBtn) return;

    if (!chainBtn.__v254ChainBound) {
      chainBtn.__v254ChainBound = true;
      chainBtn.addEventListener('click', function (ev) {
        if (Date.now() < v254.reactiveChainExpireMs && v254.reactiveChainSkillId) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          executeReactiveTeraChainV254();
        }
      }, true);

      root.addEventListener('keydown', function (ev) {
        if (!ev || !ev.key || ev.repeat) return;
        var tag = (ev.target && ev.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        if (Date.now() >= v254.reactiveChainExpireMs || !v254.reactiveChainSkillId) return;
        var k = ev.key.toLowerCase();
        var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
        var nearNpc = !!(QN && QN.nearNpc);
        if (k === 'c' || (k === 'f' && !nearNpc)) {
          var wNow = resolveWorld();
          if (wNow && wNow.inCombat && !wNow.pausedByStartMenu) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            executeReactiveTeraChainV254();
          }
        }
      }, true);
    }

    var chainActive = !!(w && w.inCombat && !pgOpen && nowMs < v254.reactiveChainExpireMs && v254.reactiveChainSkillId);
    chainBtn.classList.toggle('v254-chain-armed', chainActive);
    if (chainActive) {
      var remTenths = Math.max(1, Math.ceil((v254.reactiveChainExpireMs - nowMs) / 100));
      var remStr = (remTenths / 10).toFixed(1) + 's';
      var sig = v254.reactiveChainLabel + '|' + remStr;
      if (v254.lastChainHudSig !== sig) {
        v254.lastChainHudSig = sig;
        chainBtn.innerHTML = '&#9889; <span>' + escHtmlV254(v254.reactiveChainLabel) + '</span> <span style="color:#fde047;font-size:9.2px;">' + remStr + '</span>';
      }
      chainBtn.style.display = 'inline-flex';
    } else if (v254.lastChainHudSig !== 'OFF') {
      v254.lastChainHudSig = 'OFF';
      chainBtn.style.display = 'none';
    }
  }

  /* ==========================================================================
   * 6C. STEP 2B: BASH / INTERRUPTS, TOPPLE EXPOSED MULTIPLIER, ROLE PASSIVES
   *     & EQUIPPED 2PC / 3PC / 5PC SET BONUS PROC ENGINE
   * ========================================================================== */
  function isEnemyChannelingOrWindingTelegraphV254(world, enemy) {
    if (!world || !enemy || enemy.hp <= 0) return null;
    if (Number(enemy.castTimer) > 0.05 || Number(enemy.windupTimer) > 0.05 || enemy.isCasting || enemy.pendingCast) {
      return { kind: 'CAST', telegraphIdx: -1 };
    }
    if (Array.isArray(world.telegraphs)) {
      for (var i = 0; i < world.telegraphs.length; i++) {
        var tg = world.telegraphs[i];
        if (!tg || tg.isFriendly) continue;
        if (tg.sourceId === enemy.id || tg.casterId === enemy.id || tg.ownerId === enemy.id) {
          return { kind: 'TELEGRAPH', telegraphIdx: i, tg: tg };
        }
        var d = Math.hypot((tg.x || 0) - (enemy.x || 0), (tg.z || 0) - (enemy.z || 0));
        if (d <= 2.75) {
          return { kind: 'TELEGRAPH', telegraphIdx: i, tg: tg };
        }
      }
    }
    return null;
  }

  function tryInterruptChannelingEnemyV254(world, hero, enemy, sourceLabel) {
    if (!world || !world.inCombat || !hero || !enemy || enemy.hp <= 0) return false;
    var now = Date.now();
    if (now - (enemy.__v254LastInterruptMs || 0) < 1800) return false;

    var chan = isEnemyChannelingOrWindingTelegraphV254(world, enemy);
    if (!chan) return false;

    enemy.__v254LastInterruptMs = now;
    enemy.castTimer = 0;
    enemy.windupTimer = 0;
    enemy.isCasting = false;
    enemy.pendingCast = null;

    /* Cancel matching hostile telegraph(s) cleanly so the red circle shatters! */
    if (Array.isArray(world.telegraphs)) {
      for (var ti = world.telegraphs.length - 1; ti >= 0; ti--) {
        var tg = world.telegraphs[ti];
        if (!tg || tg.isFriendly) continue;
        var matches = (tg.sourceId === enemy.id || tg.casterId === enemy.id || tg.ownerId === enemy.id ||
          Math.hypot((tg.x || 0) - (enemy.x || 0), (tg.z || 0) - (enemy.z || 0)) <= 2.85);
        if (matches) {
          world.telegraphs.splice(ti, 1);
        }
      }
    }

    /* Set enemy OFF-BALANCE (+25% incoming dmg for 2.8s) + deal 2x Posture Break (+34)! */
    enemy.__v254OffBalanceUntilMs = now + 2800;
    if (typeof enemy.posture === 'number') {
      var pCap = enemy.maxPosture || 100;
      var wasTop = (Number(enemy.toppledTimer) || 0) > 0;
      enemy.posture = Math.min(pCap, enemy.posture + 34);
      if (enemy.posture >= pCap && !wasTop) {
        enemy.posture = 0;
        enemy.toppledTimer = 5.0;
        enemy.__v100ExposedTimer = 5.0;
        if (!enemy.statuses) enemy.statuses = {};
        enemy.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
        armReactiveTeraChainV254(world, hero, 'TOPPLE', null);
      }
    }

    addChoirBellChargeV254(1, true);
    spawn3dImpactPillarV254(world, enemy.x, enemy.z, 0xfacc15, 0x38bdf8, 1.75, 0.48);
    spawn3dCombatMoteV254(world, enemy.x, enemy.z, hero.classId === 'arcane_magus' || hero.classId === 'sanctum_cleric' ? 'MAGICKA' : 'VITALITY', true);
    flashAndFlinchMonsterVisualOnlyV254(enemy, true);

    /* Sanctum Cleric strict 0.0 enemy damage rule: Bash/Ward Interrupt pulses +10% Party Sanctuary Mend! */
    if (hero.classId === 'sanctum_cleric' && Array.isArray(world.party)) {
      for (var pi = 0; pi < world.party.length; pi++) {
        var pm = world.party[pi];
        if (!pm || pm.hp <= 0) continue;
        pm.hp = Math.min(pm.maxHp || 1400, pm.hp + Math.round((pm.maxHp || 1400) * 0.10));
        pm.resource = Math.min(pm.maxResource || 100, (Number(pm.resource) || 0) + 12);
      }
    } else if (hero.classId === 'ironclad_vanguard') {
      enemy.aggroTargetId = hero.id;
      v254.ironResolveStacks = Math.min(5, (now < v254.ironResolveExpireMs ? v254.ironResolveStacks : 0) + 2);
      v254.ironResolveExpireMs = now + 8500;
    }

    if (world.callbacks && world.callbacks.onFct) {
      world.callbacks.onFct({ x: enemy.x, y: 1.62, z: enemy.z, text: 'INTERRUPTED! (+25% DMG)', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: hero.id });
    }
    showCombatToastV254('INTERRUPTED (' + (sourceLabel || 'Bash') + ')! Cast Canceled, +34 Posture & Enemy OFF-BALANCE (+25% DMG)!');
    var A245 = root.LFGAlphaV245;
    if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
      A245.playProceduralCombatSfxV251('PERFECT_BLOCK');
    }
    return true;
  }

  function computeRoleAndExposedMultiplierV254(world, hero, targetEnemy, isSkillOrFinisher) {
    var mult = 1.0;
    var tag = '';
    var now = Date.now();
    if (!hero || hero.classId === 'sanctum_cleric') return { mult: 1.0, tag: '', isExposed: false, isFlank: false };

    var isExposed = false;
    var isFlank = false;

    /* 1. Toppled (1.42x) / Off-Balance (1.25x) Vulnerability Window */
    if (targetEnemy && targetEnemy.hp > 0) {
      var isTop = (Number(targetEnemy.toppledTimer) > 0.05) || !!(targetEnemy.statuses && targetEnemy.statuses.BOSS_TOPPLED && targetEnemy.statuses.BOSS_TOPPLED.timer > 0.05);
      var isOff = !isTop && (now < (targetEnemy.__v254OffBalanceUntilMs || 0));
      if (isTop) {
        mult *= 1.38;
        isExposed = true;
        tag = 'EXPOSED!';
      } else if (isOff) {
        mult *= 1.25;
        isExposed = true;
        tag = 'OFF-BALANCE!';
      }
    }

    /* 2. Ironclad Vanguard: Iron Resolve Stacks (+4% per stack, up to +20%) */
    if (hero.classId === 'ironclad_vanguard' && now < v254.ironResolveExpireMs && v254.ironResolveStacks > 0) {
      mult *= (1.0 + v254.ironResolveStacks * 0.04);
    }

    /* 3. Shadow Skirmisher: Outrider Flank / Backstab (+22% from Side/Rear or Post-Dodge!) */
    if (hero.classId === 'shadow_skirmisher' && targetEnemy && targetEnemy.hp > 0) {
      var eYaw = Number(targetEnemy.yaw);
      if (!Number.isFinite(eYaw)) {
        /* Infer enemy facing toward its current aggro target if yaw unset */
        var aggTgt = null;
        if (targetEnemy.aggroTargetId && Array.isArray(world && world.party)) {
          for (var pi = 0; pi < world.party.length; pi++) {
            if (world.party[pi] && world.party[pi].id === targetEnemy.aggroTargetId) { aggTgt = world.party[pi]; break; }
          }
        }
        eYaw = aggTgt ? Math.atan2((aggTgt.x || 0) - (targetEnemy.x || 0), (aggTgt.z || 0) - (targetEnemy.z || 0)) : 0;
      }
      var toHeroYaw = Math.atan2((hero.x || 0) - (targetEnemy.x || 0), (hero.z || 0) - (targetEnemy.z || 0));
      var diff = Math.abs(toHeroYaw - eYaw) % (Math.PI * 2);
      if (diff > Math.PI) diff = (Math.PI * 2) - diff;
      /* > 1.48 rad (~85 deg) means Skirmisher is flanking the side or back! */
      if (diff >= 1.48 || (Number(hero.dodgeTimer) || 0) > 0.01) {
        mult *= 1.22;
        isFlank = true;
        if (!tag) tag = 'FLANK STRIKE!';
      }
    }

    return { mult: mult, tag: tag, isExposed: isExposed, isFlank: isFlank };
  }

  function applyClericGoldenAegisAndHasteV254(world, clericHero, isSkillCast) {
    if (!world || !clericHero || clericHero.classId !== 'sanctum_cleric' || !Array.isArray(world.party)) return;
    var anyAegis = false;
    for (var i = 0; i < world.party.length; i++) {
      var pm = world.party[i];
      if (!pm || pm.hp <= 0) continue;
      var maxH = Math.max(400, Number(pm.maxHp) || 1400);
      if ((Number(pm.hp) || 0) >= maxH * 0.90) {
        var capShield = Math.round(maxH * 0.20);
        var addShield = Math.round(maxH * (isSkillCast ? 0.12 : 0.07));
        var nextShield = Math.min(capShield, (Number(pm.shieldHp) || 0) + addShield);
        pm.shieldHp = Math.max(Number(pm.shieldHp) || 0, nextShield);
        if (pm.barrier !== undefined) pm.barrier = Math.max(Number(pm.barrier) || 0, nextShield);
        anyAegis = true;
      }
    }
    /* Choir Haste: tick 0.65s off active non-Ultimate cooldowns on overheal / Aegis! */
    if (anyAegis && clericHero.cooldowns && typeof clericHero.cooldowns === 'object') {
      var Eng = root.LFGEngine;
      var keys = Object.keys(clericHero.cooldowns);
      for (var k = 0; k < keys.length; k++) {
        var sid = keys[k];
        var sk = (Eng && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(sid) : null;
        if (sk && sk.isUltimate) continue;
        if (Number(clericHero.cooldowns[sid]) > 0.1) {
          clericHero.cooldowns[sid] = Math.max(0, Number(clericHero.cooldowns[sid]) - (isSkillCast ? 0.65 : 0.40));
        }
      }
    }
  }

  function advanceMagusAstralResonanceV254(world, magusHero, targetEnemy, elemRaw) {
    if (!world || !world.inCombat || !magusHero || magusHero.classId !== 'arcane_magus') return;
    var now = Date.now();
    var elem = String(elemRaw || (magusHero.weaponId === 'lightning_staff' ? 'LIGHTNING' : 'FIRE')).toUpperCase();
    var cur = (now < v254.astralResExpireMs) ? v254.astralResStacks : 0;
    var gain = (v254.lastMagusElem && v254.lastMagusElem !== elem) ? 2 : 1;
    v254.lastMagusElem = elem;
    cur += gain;
    v254.astralResExpireMs = now + 8500;

    if (cur >= 3) {
      v254.astralResStacks = 0;
      magusHero.resource = Math.min(magusHero.maxResource || 100, (Number(magusHero.resource) || 0) + 12);
      var foe = targetEnemy || findLockedOrNearestEnemyV254(world, magusHero, 18.5);
      if (foe && foe.hp > 0) {
        spawn3dTravelingSpellBoltV254(world, magusHero, foe, 0xa855f7, 0xfef08a, 1.45, true, -0.22);
        spawn3dTravelingSpellBoltV254(world, magusHero, foe, 0x38bdf8, 0xfef08a, 1.45, false, 0.22);
        var bonusDmg = Math.max(28, Math.round((Number(magusHero.atk || magusHero.power) || 52) * 0.85));
        foe.hp = Math.max(0, foe.hp - bonusDmg);
        if (world.callbacks && world.callbacks.onFct) {
          world.callbacks.onFct({ x: foe.x, y: 1.56, z: foe.z, text: 'ASTRAL RESONANCE! +' + bonusDmg, color: '#c084fc', kind: 'PLAYER_CRIT', sourceId: magusHero.id });
        }
        if (foe.hp <= 0 && !foe.__v090Overland && typeof world.handleEnemyDefeated === 'function') {
          try { world.handleEnemyDefeated(foe, magusHero); } catch (_) {}
        }
      }
    } else {
      v254.astralResStacks = cur;
    }
  }

  function tryTriggerEquippedSetBonusProcV254(world, hero, targetEnemy) {
    if (!world || !world.inCombat || !hero || !hero.isLocal) return false;
    var now = Date.now();
    if (now - v254.lastSetProcMs < 8500) return false;

    var ss = resolveSaveStore();
    var GS52 = root.LFGGearSets52;
    if (!ss || !ss.profile || !GS52 || typeof GS52.computeActiveHeroSetSummary !== 'function') return false;

    var cid = ss.profile.activeClassId || hero.classId || 'ironclad_vanguard';
    var cacheKey = cid + ':' + v254.lastEquippedDomSig;
    if (v254.cachedSetKey !== cacheKey || !v254.cachedSetInfo) {
      v254.cachedSetKey = cacheKey;
      try {
        v254.cachedSetInfo = GS52.computeActiveHeroSetSummary(ss, cid);
      } catch (_) {
        v254.cachedSetInfo = null;
      }
    }

    var sum = v254.cachedSetInfo;
    if (!sum) return false;
    var cnt = Number(sum.bestCount) || 0;
    var hasWpnRelic = !!sum.weaponRelic;
    if (cnt < 2 && !hasWpnRelic) return false;

    v254.lastSetProcMs = now;
    var tierScale = cnt >= 5 ? 1.45 : (cnt >= 3 ? 1.22 : 1.0);
    var setTitle = (sum.bestSet && (sum.bestSet.shortName || sum.bestSet.displayName || sum.bestSet.name)) ||
      (sum.weaponRelic && (sum.weaponRelic.shortName || sum.weaponRelic.displayName)) || 'Six Lands Relic';
    setTitle = String(setTitle).replace(/\s+Regalia|\s+Vestments|\s+Battlegear|\s+Panoply/gi, '').trim();
    var pcLbl = cnt >= 2 ? (cnt + 'pc') : '2/2 Wpn';

    /* Mechanical Set Bonus Payoff: Bell-Ward Shield + Resource Flow + Role Surge */
    var ward = Math.round((hero.maxHp || 1400) * 0.10 * tierScale);
    hero.shieldHp = Math.max(Number(hero.shieldHp) || 0, ward);
    if (hero.barrier !== undefined) hero.barrier = Math.max(Number(hero.barrier) || 0, ward);
    hero.resource = Math.min(hero.maxResource || 100, (Number(hero.resource) || 0) + Math.round(10 * tierScale));

    if (cid === 'sanctum_cleric' && Array.isArray(world.party)) {
      for (var pi = 0; pi < world.party.length; pi++) {
        var pm = world.party[pi];
        if (!pm || pm.hp <= 0) continue;
        pm.hp = Math.min(pm.maxHp || 1400, pm.hp + Math.round((pm.maxHp || 1400) * 0.08 * tierScale));
      }
    } else if (targetEnemy && targetEnemy.hp > 0) {
      var procDmg = Math.max(22, Math.round((Number(hero.atk || hero.power) || 50) * 0.48 * tierScale));
      targetEnemy.hp = Math.max(0, targetEnemy.hp - procDmg);
      if (world.callbacks && world.callbacks.onFct) {
        world.callbacks.onFct({ x: targetEnemy.x, y: 1.65, z: targetEnemy.z, text: pcLbl + ' SET: +' + procDmg, color: '#c084fc', kind: 'PLAYER_CRIT', sourceId: hero.id });
      }
      if (targetEnemy.hp <= 0 && !targetEnemy.__v090Overland && typeof world.handleEnemyDefeated === 'function') {
        try { world.handleEnemyDefeated(targetEnemy, hero); } catch (_) {}
      }
    }

    v254.setProcBadgeText = 'SET (' + pcLbl + '): ' + setTitle + '!';
    v254.setProcBadgeUntilMs = now + 3800;
    if (cnt >= 3) {
      showCombatToastV254('SET BONUS PROC [' + setTitle + ' ' + pcLbl + ']! (+' + ward + ' Ward & Role Surge!)');
    }
    return true;
  }

  function installCombatFeelHooksV254() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (!CWP || CWP.__v254CombatFeelHooked) return;
    CWP.__v254CombatFeelHooked = true;

    /* Route v243's background Triad beats into our interactive Bottom-Right-Under-Magicka Choir Bell! */
    if (root.LFGLaunchV243) {
      root.LFGLaunchV243.advanceFirstBellTriadV243 = function () {
        addChoirBellChargeV254(1, false);
      };
    }

    if (typeof CWP.performPrimaryAction === 'function') {
      var prevPrimary = CWP.performPrimaryAction;
      CWP.performPrimaryAction = function (heroArg, isAuto) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        if (!h || !h.isLocal) return prevPrimary.apply(this, arguments);

        var cid = h.classId || 'ironclad_vanguard';
        var isCleric = (cid === 'sanctum_cleric');
        var isMagus = (cid === 'arcane_magus');
        var tgt = findLockedOrNearestEnemyV254(this, h, (isMagus || isCleric) ? 17.5 : 7.0);
        var preHp = tgt ? tgt.hp : 0;
        var preCombo = Number(h.comboStep) || 0;

        var nowPrim = Date.now();
        var isBashAttempt = (!isAuto && this.inCombat && (h.isBlocking || (nowPrim - v254.lastDefPressMs) <= 750));
        if (isBashAttempt && tgt) {
          tryInterruptChannelingEnemyV254(this, h, tgt, isCleric ? 'Staff Bash' : 'Shield Bash');
        }

        var roleMod = (!isAuto && tgt) ? computeRoleAndExposedMultiplierV254(this, h, tgt, false) : { mult: 1.0, tag: '', isExposed: false, isFlank: false };
        var evadeCritActive = (!isAuto && nowPrim < v254.evadeCritUntilMs);
        var savedAtk = h.atk;
        if (!isCleric && (evadeCritActive || roleMod.mult > 1.005)) {
          if (evadeCritActive) v254.evadeCritUntilMs = 0;
          var totalMult = (evadeCritActive ? 1.48 : 1.0) * roleMod.mult;
          h.atk = Math.round((Number(h.atk) || 50) * totalMult);
        }

        var res;
        try {
          res = prevPrimary.apply(this, arguments);
        } finally {
          if (!isCleric) h.atk = savedAtk;
        }
        if (res === false) return res;

        var cStep = Math.max(1, Math.min(3, Number(h.comboStep) || ((preCombo % 3) + 1)));
        var isFinisher = (cStep === 3);

        if (!isAuto || this.inCombat) {
          h.__v086WeaveWindow = 0.85;
        }

        if (isMagus || isCleric) {
          var dur = isFinisher ? 0.50 : 0.42;
          h.actionState = {
            mode: isCleric ? 'SKILL_RELEASE' : (isFinisher ? 'COMBO_3_HEAVY' : 'BASIC_SWING'),
            kind: isCleric ? 'HEAL' : 'ATTACK',
            comboStep: cStep,
            timer: dur,
            total: dur
          };
          if (tgt && !isCleric) {
            h.yaw = Math.atan2((tgt.x || 0) - (h.x || 0), (tgt.z || 0) - (h.z || 0));
          }
        }

        if (isMagus && tgt) {
          var isLightning = (h.weaponId === 'lightning_staff');
          var bCol = isLightning ? 0x38bdf8 : 0xf97316;
          var cCol = isLightning ? 0xe0f2fe : 0xfef08a;
          if (isFinisher) {
            spawn3dTravelingSpellBoltV254(this, h, tgt, bCol, cCol, 1.32, true, -0.24);
            spawn3dTravelingSpellBoltV254(this, h, tgt, 0xa855f7, cCol, 1.32, false, 0.24);
          } else {
            spawn3dTravelingSpellBoltV254(this, h, tgt, bCol, cCol, 1.05, false, 0);
          }
        }

        if (isCleric && (!isAuto || this.inCombat)) {
          var S120 = root.LFGSkills120;
          var ally = (S120 && typeof S120.resolveFocusedOrSmartTriageAlly === 'function')
            ? S120.resolveFocusedOrSmartTriageAlly(this, h, 18.0)
            : h;
          if (ally && ally !== h) spawn3dTetherBeamV254(this, h, ally, 0xfde047, 0.34);
          if (isFinisher) {
            h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 6);
            if (Array.isArray(this.party)) {
              for (var pi = 0; pi < this.party.length; pi++) {
                var pm = this.party[pi];
                if (pm && pm.hp > 0 && pm.hp < (pm.maxHp || 1200)) {
                  var bonusMend = Math.max(28, Math.round((pm.maxHp || 1200) * (evadeCritActive ? 0.09 : 0.06)));
                  pm.hp = Math.min(pm.maxHp || 1200, pm.hp + bonusMend);
                }
              }
            }
            if (evadeCritActive) v254.evadeCritUntilMs = 0;
            spawn3dImpactPillarV254(this, (ally && ally.x) || h.x, (ally && ally.z) || h.z, 0x4ade80, 0xfef08a, 1.15, 0.42);
            applyClericGoldenAegisAndHasteV254(this, h, false);
            tryTriggerEquippedSetBonusProcV254(this, h, null);
            if (this.inCombat) {
              addChoirBellChargeV254(1, false);
              armReactiveTeraChainV254(this, h, 'FINISHER', null);
            }
          }
          return res;
        }

        if (!isCleric && tgt && tgt.hp < preHp) {
          var dealt = Math.max(1, preHp - tgt.hp);
          if (isFinisher && !isAuto) {
            var extraDmg = Math.max(8, Math.round(dealt * 0.35));
            tgt.hp = Math.max(0, tgt.hp - extraDmg);
            h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 7);
            if (typeof tgt.posture === 'number') {
              var pCapFin = tgt.maxPosture || 100;
              var wasTopFin = (Number(tgt.toppledTimer) || 0) > 0;
              tgt.posture = Math.min(pCapFin, tgt.posture + 15);
              if (tgt.posture >= pCapFin && !wasTopFin) {
                tgt.posture = 0;
                tgt.toppledTimer = 5.0;
                tgt.__v100ExposedTimer = 5.0;
                if (!tgt.statuses) tgt.statuses = {};
                tgt.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
                armReactiveTeraChainV254(this, h, 'TOPPLE', null);
              }
            }
            if (this.inCombat) {
              addChoirBellChargeV254(1, false);
              armReactiveTeraChainV254(this, h, 'FINISHER', null);
            }
            applySmoothAtomicHitImpactV254(this, h, tgt, true, 0.22);
            if (tgt.hp <= 0 && !tgt.__v090Overland && typeof this.handleEnemyDefeated === 'function') {
              try { this.handleEnemyDefeated(tgt, h); } catch (_) {}
            }
          } else {
            applySmoothAtomicHitImpactV254(this, h, tgt, evadeCritActive, evadeCritActive ? 0.18 : 0);
          }
          if (roleMod.isExposed && !isAuto) {
            spawn3dCombatMoteV254(this, tgt.x, tgt.z, isMagus ? 'MAGICKA' : 'VITALITY', false);
          }
          if (roleMod.isFlank && !isAuto) {
            h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + (isFinisher ? 8 : 4));
          }
          if (isFinisher && !isAuto && this.inCombat) {
            if (cid === 'ironclad_vanguard') {
              v254.ironResolveStacks = Math.min(5, (nowPrim < v254.ironResolveExpireMs ? v254.ironResolveStacks : 0) + 1);
              v254.ironResolveExpireMs = nowPrim + 8500;
              if (Array.isArray(this.enemies)) {
                for (var ai = 0; ai < this.enemies.length; ai++) {
                  var ae = this.enemies[ai];
                  if (ae && ae.hp > 0 && Math.hypot((ae.x || 0) - (h.x || 0), (ae.z || 0) - (h.z || 0)) <= 6.5) {
                    ae.aggroTargetId = h.id;
                  }
                }
              }
            } else if (isMagus) {
              advanceMagusAstralResonanceV254(this, h, tgt, '');
            }
            tryTriggerEquippedSetBonusProcV254(this, h, tgt);
          }
          if (this.callbacks && this.callbacks.onFct) {
            if (evadeCritActive) {
              this.callbacks.onFct({ x: tgt.x, y: 1.45, z: tgt.z, text: 'EVADE CRIT!', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: h.id });
            } else if (roleMod.isFlank && (isFinisher || (nowPrim - v254.lastFlankCalloutMs) > 1400)) {
              v254.lastFlankCalloutMs = nowPrim;
              this.callbacks.onFct({ x: tgt.x, y: 1.42, z: tgt.z, text: 'FLANK +22%!', color: '#34d399', kind: 'PLAYER_CRIT', sourceId: h.id });
            }
          }
        }
        return res;
      };
    }

    if (typeof CWP.castSkill === 'function') {
      var prevCast = CWP.castSkill;
      CWP.castSkill = function (heroArg, skillId, opts) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var sk = (skillId && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(skillId) : null;
        if (!h || !h.isLocal || !sk) return prevCast.apply(this, arguments);

        var cid = h.classId || 'ironclad_vanguard';
        var isCleric = (cid === 'sanctum_cleric');
        var isMagus = (cid === 'arcane_magus');
        var wasWeaving = ((Number(h.__v086WeaveWindow) || 0) > 0.02 && !sk.isUltimate);
        var evadeCritActive = (Date.now() < v254.evadeCritUntilMs);

        var preEnemyHps = {};
        if (Array.isArray(this.enemies)) {
          for (var ei = 0; ei < this.enemies.length; ei++) {
            var e0 = this.enemies[ei];
            if (e0 && e0.hp > 0) preEnemyHps[e0.id] = e0.hp;
          }
        }

        var preSkillTgt = findLockedOrNearestEnemyV254(this, h, 20.0);
        var roleSkMod = preSkillTgt ? computeRoleAndExposedMultiplierV254(this, h, preSkillTgt, true) : { mult: 1.0, tag: '', isExposed: false, isFlank: false };
        var savedAtk = h.atk;
        if (!isCleric && (evadeCritActive || roleSkMod.mult > 1.005)) {
          if (evadeCritActive) v254.evadeCritUntilMs = 0;
          h.atk = Math.round((Number(h.atk) || 52) * (evadeCritActive ? 1.50 : 1.0) * roleSkMod.mult);
        }

        var out;
        try {
          out = prevCast.apply(this, arguments);
        } finally {
          if (!isCleric) h.atk = savedAtk;
        }
        if (out === false) return out;

        if (wasWeaving) {
          h.__v086WeaveWindow = 0;
          h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 5);
          if (this.inCombat) addChoirBellChargeV254(1, true);
        } else if (this.inCombat) {
          addChoirBellChargeV254(1, false);
        }

        if (isMagus || isCleric) {
          var animDur = sk.isUltimate ? 0.64 : 0.48;
          h.actionState = {
            mode: 'SKILL_RELEASE',
            kind: 'SKILL',
            skillId: skillId,
            skillName: sk.displayName || skillId,
            timer: animDur,
            total: animDur
          };
          if (h._weaveState) h._weaveState.skillCastAnimTimer = animDur;
        }

        var primaryTgt = findLockedOrNearestEnemyV254(this, h, 20.0);
        if (isCleric) {
          activateChoirZealSquadBuffV254(this, 6000, false);
          var S120 = root.LFGSkills120;
          var healTgt = (S120 && typeof S120.resolveFocusedOrSmartTriageAlly === 'function')
            ? S120.resolveFocusedOrSmartTriageAlly(this, h, 18.0)
            : h;
          if (healTgt && healTgt !== h) spawn3dTetherBeamV254(this, h, healTgt, 0x4ade80, 0.44);
          var px = (sk.deliveryMode === 'ALLY_HEAL' && healTgt) ? healTgt.x : h.x;
          var pz = (sk.deliveryMode === 'ALLY_HEAL' && healTgt) ? healTgt.z : h.z;
          spawn3dImpactPillarV254(this, px, pz, 0xfacc15, 0x86efac, sk.isUltimate ? 2.3 : 1.5, 0.54);
          if (evadeCritActive) v254.evadeCritUntilMs = 0;
        } else if (isMagus) {
          var elem = String(sk.vfxElement || '').toUpperCase();
          var mHex = elem === 'FIRE' ? 0xf97316 : (elem === 'LIGHTNING' ? 0x38bdf8 : 0xa855f7);
          if (sk.deliveryMode === 'SELF_SLAM' || sk.targetingMode === 'SELF_AOE') {
            spawn3dImpactPillarV254(this, h.x, h.z, mHex, 0xfef08a, sk.isUltimate ? 2.4 : 1.65, 0.52);
          } else if (primaryTgt) {
            h.yaw = Math.atan2((primaryTgt.x || 0) - (h.x || 0), (primaryTgt.z || 0) - (h.z || 0));
            spawn3dTravelingSpellBoltV254(this, h, primaryTgt, mHex, 0xfef08a, sk.isUltimate ? 1.7 : 1.35, true, 0);
          }
        } else {
          var pCol = (cid === 'ironclad_vanguard') ? 0x38bdf8 : 0x10b981;
          var impX = (primaryTgt && sk.deliveryMode !== 'SELF_SLAM') ? primaryTgt.x : h.x;
          var impZ = (primaryTgt && sk.deliveryMode !== 'SELF_SLAM') ? primaryTgt.z : h.z;
          spawn3dImpactPillarV254(this, impX, impZ, pCol, 0xfde047, sk.isUltimate ? 2.1 : 1.3, 0.44);
          if (/pull|chain|grapple|lodestone/i.test(String(sk.skillId || '') + ' ' + String(sk.displayName || '')) && primaryTgt) {
            spawn3dTetherBeamV254(this, h, primaryTgt, 0xfacc15, 0.40);
          }
        }

        var firstDamagedEnemy = null;
        if (!isCleric && Array.isArray(this.enemies)) {
          for (var hi = 0; hi < this.enemies.length; hi++) {
            var en = this.enemies[hi];
            if (en && en.hp > 0 && preEnemyHps[en.id] !== undefined && en.hp < preEnemyHps[en.id]) {
              if (!firstDamagedEnemy) firstDamagedEnemy = en;
              applySmoothAtomicHitImpactV254(this, h, en, true, sk.isUltimate ? 0.28 : 0.20);
            }
          }
        }

        /* Step 2B: Skill Interrupts, Role Passives, Exposed Mote Drops & Set Procs */
        var skIdent = String(sk.skillId || skillId || '') + ' ' + String(sk.displayName || '');
        if (this.inCombat && /pull|chain|grapple|lodestone|stun|bash|slam|taunt|interrupt|shackle|shock|ward|aegis|sanctuary/i.test(skIdent)) {
          var intTarget = firstDamagedEnemy || primaryTgt;
          if (intTarget) tryInterruptChannelingEnemyV254(this, h, intTarget, sk.displayName || 'Skill');
        }
        if (isCleric) {
          applyClericGoldenAegisAndHasteV254(this, h, true);
        } else if (isMagus) {
          advanceMagusAstralResonanceV254(this, h, firstDamagedEnemy || primaryTgt, sk.vfxElement || '');
        } else if (cid === 'shadow_skirmisher' && roleSkMod.isFlank) {
          h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 8);
        }
        if (roleSkMod.isExposed && (firstDamagedEnemy || primaryTgt)) {
          var mFoe = firstDamagedEnemy || primaryTgt;
          spawn3dCombatMoteV254(this, mFoe.x, mFoe.z, isMagus || isCleric ? 'MAGICKA' : 'VITALITY', false);
        }
        tryTriggerEquippedSetBonusProcV254(this, h, firstDamagedEnemy || primaryTgt);

        /* Step 2A: Bar-Swap Set & Detonate Synergy (Bar 1 <-> Bar 2) */
        if (this.inCombat && !v254.__inReactiveChainCast) {
          var markTargetEnemy = firstDamagedEnemy || primaryTgt;
          var S120m = root.LFGSkills120;
          var markAlly = isCleric
            ? ((S120m && typeof S120m.resolveFocusedOrSmartTriageAlly === 'function') ? S120m.resolveFocusedOrSmartTriageAlly(this, h, 18.0) : h)
            : null;
          var detonated = tryDetonateBarSwapMarkV254(this, h, markTargetEnemy, markAlly);
          if (!detonated && !sk.isUltimate) {
            if (isCleric && markAlly) {
              stampBarSwapOathOrGraceMarkV254(this, h, markAlly, true);
            } else if (!isCleric && markTargetEnemy && markTargetEnemy.hp > 0) {
              stampBarSwapOathOrGraceMarkV254(this, h, markTargetEnemy, false);
            }
          }
        }
        return out;
      };
    }

    if (typeof CWP.performDefensiveAction === 'function') {
      var prevDef = CWP.performDefensiveAction;
      CWP.performDefensiveAction = function (heroArg, pressed) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var isLoc = !!(h && h.isLocal);
        var preDodge = h ? (Number(h.dodgeTimer) || 0) : 0;
        var out = prevDef.apply(this, arguments);

        if (isLoc && pressed && h) {
          v254.lastDefPressMs = Date.now();
          if (this.inCombat && h.classId === 'ironclad_vanguard' && h.isBlocking) {
            v254.ironResolveStacks = Math.min(5, (v254.lastDefPressMs < v254.ironResolveExpireMs ? v254.ironResolveStacks : 0) + 1);
            v254.ironResolveExpireMs = v254.lastDefPressMs + 8500;
          }
        }
        if (isLoc && pressed && this.inCombat && h) {
          var didDodge = (Number(h.dodgeTimer) || 0) > preDodge + 0.04;
          var now = Date.now();
          if ((didDodge || h.isBlocking) && Array.isArray(this.telegraphs) && this.telegraphs.length > 0 && (now - v254.lastEvadeRewardMs) > 2200) {
            for (var ti = 0; ti < this.telegraphs.length; ti++) {
              var tg = this.telegraphs[ti];
              if (!tg || tg.isFriendly) continue;
              var dTg = Math.hypot((tg.x || 0) - (h.x || 0), (tg.z || 0) - (h.z || 0));
              if (dTg <= Math.max(6.2, (Number(tg.radius) || 4.0) + 2.2)) {
                v254.lastEvadeRewardMs = now;
                h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 15);
                addChoirBellChargeV254(1, true);
                armReactiveTeraChainV254(this, h, 'COUNTER', null);
                if (didDodge) {
                  v254.evadeCritUntilMs = now + 4000;
                  showCombatToastV254('TELEGRAPH EVADED! +15 Resource, CRIT Primed & COUNTER-STRIKE [C] Ready!');
                } else {
                  showCombatToastV254('PERFECT GUARD! +15 Stamina, +1 Bell & COUNTER-STRIKE [C] Ready!');
                }
                var A245 = root.LFGAlphaV245;
                if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
                  A245.playProceduralCombatSfxV251('PERFECT_BLOCK');
                }
                break;
              }
            }
          }
        }
        return out;
      };
    }
  }

  /* ==========================================================================
   * 7. STEP 1B: EXACT BOTTOM-CENTER HUD STACK (VIDEO FEEDBACK 19 LAYOUT)
   *    - Top of Stack:    Notifications (#combat-toast)
   *    - Above Vitals:    Enemy / Boss HP & Posture Strip (#v100-compact-enemy-strip)
   *    - Middle Row:      Dual Vitals (Left Red HP | Right Blue Magicka / Green Stamina)
   *    - Bottom Sub-Row:  [Left Under Red HP: Choir Zeal] | [Right Under Blue Magicka: Choir Bell]
   * ========================================================================== */
  function injectBottomCenterHudStackStylesV254() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v254-bottom-stack-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v254-bottom-stack-styles';
    st.textContent = [
      /* Suppress legacy duplicate synergy / triad widgets so our unified under-vitals row is 100% clean */
      'html body #v242-oath-synergy-btn,',
      'html body #v245-vitals-boon-row,',
      'html body #v242-role-buff-pill,',
      'html body #v245-inline-triad-pill,',
      'html body #v243-first-bell-triad,',
      'html body #v253-choir-bell-dock {',
      '  display: none !important; visibility: hidden !important; pointer-events: none !important;',
      '}',

      /* Lift #player-vitals-card cleanly off the bottom edge with fixed under-bar row so bars NEVER shift vertically */
      'html body #player-vitals-card.v100-eso-vitals-ready {',
      '  position: fixed !important; left: 50% !important;',
      '  bottom: calc(10px + env(safe-area-inset-bottom, 0px)) !important;',
      '  transform: translateX(-50%) !important; width: min(360px, 50vw) !important;',
      '  display: flex !important; flex-direction: column !important; gap: 0 !important;',
      '  z-index: 9 !important;',
      '}',
      'html body.desktop-mmo-hud #player-vitals-card.v100-eso-vitals-ready {',
      '  bottom: 78px !important; width: min(392px, 54vw) !important;',
      '}',

      /* Enforce strict vertical order inside #player-vitals-card:
       * 1. Enemy Cast Pill -> 2. Enemy HP Strip -> 3. Dual HP & Magicka Bars -> 4. Choir Zeal & Choir Bell Sub-Row */
      'html body #player-vitals-card #v100-ces-cast-pill { order: 1 !important; margin-bottom: 4px !important; }',
      'html body #player-vitals-card #v100-compact-enemy-strip {',
      '  order: 2 !important; margin-bottom: 5px !important; height: 20px !important;',
      '}',
      'html body #player-vitals-card .v100-eso-dual-bars { order: 3 !important; }',

      /* 2-Column Sub-Row Directly Underneath Left Red HP & Right Blue Magicka / Green Stamina */
      '#v254-under-vitals-row {',
      '  order: 4 !important; width: 100%; min-height: 24px; margin-top: 5px;',
      '  display: grid; grid-template-columns: 1fr 1fr; gap: 6px; align-items: center;',
      '  pointer-events: none;',
      '}',
      '#v254-under-hp-left {',
      '  display: flex; align-items: center; justify-content: stretch; min-width: 0;',
      '}',
      '#v254-under-res-right {',
      '  display: flex; align-items: center; justify-content: stretch; min-width: 0;',
      '}',

      /* Left Cell (Directly Under Red HP Bar): Choir Zeal / Evade Crit Pill */
      '#v254-choir-zeal-pill {',
      '  width: 100%; height: 23px; border-radius: 7px; padding: 0 7px;',
      '  display: inline-flex; align-items: center; justify-content: center; gap: 4px;',
      '  background: rgba(20, 14, 28, 0.78); border: 1px solid rgba(212, 175, 55, 0.34);',
      '  color: #94a3b8; font-family: "Cinzel", Georgia, serif; font-size: 8.8px; font-weight: 800;',
      '  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;',
      '  box-shadow: 0 2px 8px rgba(0,0,0,0.72); transition: opacity 0.16s ease, border-color 0.15s ease;',
      '  opacity: 0; pointer-events: none;',
      '}',
      '#v254-choir-zeal-pill.in-combat {',
      '  opacity: 0.78;',
      '}',
      '#v254-choir-zeal-pill.buff-active {',
      '  opacity: 1 !important;',
      '  background: linear-gradient(135deg, rgba(120, 53, 15, 0.96), rgba(69, 26, 3, 0.98));',
      '  border: 1.5px solid #fde047; color: #fef08a;',
      '  box-shadow: 0 3px 10px rgba(0,0,0,0.88), 0 0 10px rgba(250,204,21,0.36);',
      '}',

      /* Right Cell (Directly Under Blue Magicka / Green Stamina Bar): Interactive Choir Bell Button */
      '#v254-choir-bell-btn {',
      '  width: 100%; height: 23px; border-radius: 7px; padding: 0 7px;',
      '  display: inline-flex; align-items: center; justify-content: space-between; gap: 5px;',
      '  background: linear-gradient(160deg, rgba(18, 22, 42, 0.92), rgba(10, 11, 24, 0.96));',
      '  border: 1px solid rgba(147, 197, 253, 0.45); color: #e2e8f0;',
      '  font-family: "Cinzel", Georgia, serif; font-size: 8.8px; font-weight: 900;',
      '  box-shadow: 0 2px 8px rgba(0,0,0,0.82); cursor: pointer; pointer-events: auto;',
      '  white-space: nowrap; overflow: hidden; transition: opacity 0.16s ease, transform 0.1s ease;',
      '  opacity: 0; visibility: hidden;',
      '}',
      '#v254-choir-bell-btn.visible {',
      '  opacity: 0.94; visibility: visible;',
      '}',
      '#v254-choir-bell-btn.ready {',
      '  opacity: 1 !important; visibility: visible !important;',
      '  background: linear-gradient(135deg, #78350f 0%, #b45309 55%, #ca8a04 100%) !important;',
      '  border: 1.5px solid #fef08a !important; color: #fffbeb !important;',
      '  box-shadow: 0 0 14px rgba(250, 204, 21, 0.72), 0 3px 10px rgba(0,0,0,0.92) !important;',
      '}',
      '#v254-choir-bell-btn:active { transform: scale(0.96); }',
      '.v254-bell-pip {',
      '  width: 7px; height: 7px; border-radius: 50%; display: inline-block; flex-shrink: 0;',
      '  background: rgba(148, 163, 184, 0.25); border: 1px solid rgba(148, 163, 184, 0.68);',
      '}',
      '.v254-bell-pip.lit {',
      '  background: #facc15; border-color: #fef9c3; box-shadow: 0 0 6px #facc15;',
      '}',

      /* Notifications (#combat-toast) Positioned Strictly on TOP of Enemy / Boss HP Bar! */
      'html body #combat-toast, html body #hud-root #combat-toast {',
      '  position: fixed !important; top: auto !important;',
      '  left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
      '  bottom: calc(66px + env(safe-area-inset-bottom, 0px)) !important;',
      '  z-index: 10095 !important; pointer-events: none !important;',
      '  max-width: min(440px, 82vw) !important;',
      '}',
      'html body.v254-enemy-bar-up #combat-toast, html body.v254-enemy-bar-up #hud-root #combat-toast {',
      '  bottom: calc(92px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.v254-enemy-bar-up.v254-enemy-cast-up #combat-toast, html body.v254-enemy-bar-up.v254-enemy-cast-up #hud-root #combat-toast {',
      '  bottom: calc(112px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.desktop-mmo-hud #combat-toast, html body.desktop-mmo-hud #hud-root #combat-toast {',
      '  bottom: 134px !important;',
      '}',
      'html body.desktop-mmo-hud.v254-enemy-bar-up #combat-toast, html body.desktop-mmo-hud.v254-enemy-bar-up #hud-root #combat-toast {',
      '  bottom: 160px !important;',
      '}',
      'html body.desktop-mmo-hud.v254-enemy-bar-up.v254-enemy-cast-up #combat-toast, html body.desktop-mmo-hud.v254-enemy-bar-up.v254-enemy-cast-up #hud-root #combat-toast {',
      '  bottom: 180px !important;',
      '}',

      /* Step 2B: Molten-Gold EXPOSED / OFF-BALANCE Enemy Target Strip Border */
      'html body #v100-compact-enemy-strip.v254-target-exposed {',
      '  border: 1.5px solid #fde047 !important;',
      '  box-shadow: 0 0 14px rgba(250, 204, 21, 0.78), inset 0 0 6px rgba(254, 240, 138, 0.35) !important;',
      '}',
      '#v254-choir-zeal-pill.set-proc-active {',
      '  opacity: 1 !important;',
      '  background: linear-gradient(135deg, rgba(88, 28, 135, 0.96), rgba(120, 53, 15, 0.96)) !important;',
      '  border: 1.5px solid #f0abfc !important; color: #fef08a !important;',
      '  box-shadow: 0 0 12px rgba(192, 132, 252, 0.65) !important;',
      '}',

      /* Crisp Golden Weave Highlight on Ready Non-Ult Skill Buttons */
      '.skill-btn.v100-weave-ready {',
      '  border-color: #fef08a !important;',
      '  box-shadow: 0 0 12px rgba(250, 204, 21, 0.85), inset 0 0 5px rgba(254, 240, 138, 0.42) !important;',
      '}',

      /* Step 2A: Bar-Swap Detonate Ready Glow */
      '#bar-swap-btn.v254-detonate-ready {',
      '  background: linear-gradient(135deg, #581c87, #7e22ce, #ca8a04) !important;',
      '  border: 1.5px solid #fef08a !important; color: #fffbeb !important;',
      '  box-shadow: 0 0 14px rgba(216, 180, 254, 0.88), 0 0 8px rgba(250, 204, 21, 0.72) !important;',
      '}',

      /* Step 2A: Reactive TERA-Style [CHAIN] Button Positioning & High-Visibility Gold/Amber Pulse */
      'html body #tera-chain-btn.v254-chain-armed {',
      '  display: inline-flex !important; align-items: center; gap: 6px;',
      '  background: linear-gradient(135deg, #7c2d12 0%, #b45309 52%, #ca8a04 100%) !important;',
      '  border: 2px solid #fef08a !important; color: #fffbeb !important;',
      '  font-family: "Cinzel", Georgia, serif !important; font-size: 10.4px !important; font-weight: 900 !important;',
      '  border-radius: 12px !important; padding: 7px 13px !important;',
      '  box-shadow: 0 0 18px rgba(250, 204, 21, 0.86), 0 4px 14px rgba(0,0,0,0.92) !important;',
      '  z-index: 16 !important; pointer-events: auto !important; white-space: nowrap;',
      '}',
      'html body.desktop-mmo-hud #tera-chain-btn.v254-chain-armed {',
      '  left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
      '  bottom: 194px !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function triggerChoirBellTollV254() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!w || !w.inCombat || w.pausedByStartMenu) return false;
    if (v254.choirCharges < 2) {
      showCombatToastV254('Choir Bell Charging (' + v254.choirCharges + '/3) -- land a 3-hit combo, Weave skill, or Dodge!');
      return false;
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh || lh.hp <= 0) return false;

    var fullThree = (v254.choirCharges >= 3);
    v254.choirCharges = 0;
    v254.choirChargeExpireMs = 0;

    var cid = (ss && ss.profile && ss.profile.activeClassId) || lh.classId || 'ironclad_vanguard';
    var powerScale = fullThree ? 1.0 : 0.78;

    var A245 = root.LFGAlphaV245;
    if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
      A245.playProceduralCombatSfxV251('ULTIMATE');
    }

    activateChoirZealSquadBuffV254(w, 6500, false);
    if (Array.isArray(w.party)) {
      for (var pi = 0; pi < w.party.length; pi++) {
        var pm = w.party[pi];
        if (!pm || pm.hp <= 0) continue;
        pm.resource = Math.min(pm.maxResource || 100, (Number(pm.resource) || 0) + Math.round(24 * powerScale));
        var wardAmt = Math.round((pm.maxHp || 1400) * 0.16 * powerScale);
        pm.shieldHp = Math.max(Number(pm.shieldHp) || 0, wardAmt);
        if (pm.barrier !== undefined) pm.barrier = Math.max(Number(pm.barrier) || 0, wardAmt);
        if (Array.isArray(w.enemies)) {
      for (var bi = 0; bi < w.enemies.length; bi++) {
        var bEn = w.enemies[bi];
        if (bEn && bEn.hp > 0 && Math.hypot((bEn.x || 0) - (lh.x || 0), (bEn.z || 0) - (lh.z || 0)) <= 9.5) {
          tryInterruptChannelingEnemyV254(w, lh, bEn, 'Choir Bell');
        }
      }
    }

    if (cid === 'sanctum_cleric') {
          var mendAmt = Math.round((pm.maxHp || 1400) * 0.25 * powerScale);
          pm.hp = Math.min(pm.maxHp || 1400, (Number(pm.hp) || 1) + mendAmt);
        }
      }
    }

    if (cid === 'sanctum_cleric') {
      spawn3dImpactPillarV254(w, lh.x, lh.z, 0xfacc15, 0x4ade80, 2.4, 0.60);
      showCombatToastV254('FIRST-BELL CHOIR MIRACLE! (+25% Party Mend, +16% Ward & Choir Zeal +15%!)');
      syncBottomCenterHudStackV254(Date.now());
      return true;
    }

    var tgt = findLockedOrNearestEnemyV254(w, lh, 20.0);
    var cx = tgt ? (tgt.x || lh.x) : lh.x;
    var cz = tgt ? (tgt.z || lh.z) : lh.z;
    var pal = CLASS_IDENTITY_COLORS_V254[cid] || CLASS_IDENTITY_COLORS_V254.ironclad_vanguard;

    if (cid === 'arcane_magus' && tgt) {
      spawn3dTravelingSpellBoltV254(w, lh, tgt, 0x38bdf8, 0xfef08a, 1.6, true, -0.28);
      spawn3dTravelingSpellBoltV254(w, lh, tgt, 0xa855f7, 0xfef08a, 1.6, false, 0.28);
    }
    spawn3dImpactPillarV254(w, cx, cz, pal.primary, 0xfef08a, 2.25, 0.58);

    var basePwr = Math.max(36, Number(lh.atk || lh.power) || 56);
    if (Array.isArray(w.enemies)) {
      for (var ei = 0; ei < w.enemies.length; ei++) {
        var foe = w.enemies[ei];
        if (!foe || foe.hp <= 0) continue;
        if (Math.hypot((foe.x || 0) - cx, (foe.z || 0) - cz) <= 7.5) {
          var mult = (cid === 'ironclad_vanguard' ? 1.85 : 2.35) * powerScale;
          var dmg = Math.max(55, Math.round(basePwr * mult));
          foe.hp = Math.max(0, foe.hp - dmg);
          if (cid === 'ironclad_vanguard') foe.aggroTargetId = lh.id;
          if (typeof foe.posture === 'number') {
            var pCap = foe.maxPosture || 100;
            foe.posture = Math.min(pCap, foe.posture + Math.round(28 * powerScale));
            if (foe.posture >= pCap && !(foe.toppledTimer > 0)) {
              foe.posture = 0;
              foe.toppledTimer = 5.0;
              foe.__v100ExposedTimer = 5.0;
              if (!foe.statuses) foe.statuses = {};
              foe.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
            }
          }
          applySmoothAtomicHitImpactV254(w, lh, foe, true, 0.26);
          if (w.callbacks && w.callbacks.onFct) {
            w.callbacks.onFct({ x: foe.x, y: 1.45, z: foe.z, text: dmg + '!', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: lh.id });
          }
          if (foe.hp <= 0 && !foe.__v090Overland && typeof w.handleEnemyDefeated === 'function') {
            try { this.handleEnemyDefeated ? this.handleEnemyDefeated(foe, lh) : w.handleEnemyDefeated(foe, lh); } catch (_) {}
          }
        }
      }
    }

    showCombatToastV254('CHOIR BELL: ' + pal.finisherLbl.toUpperCase() + '! (+28 Posture, +24 Resource & Choir Zeal +15%!)');
    syncBottomCenterHudStackV254(Date.now());
    return true;
  }

  function syncBottomCenterHudStackV254(nowMs) {
    if (typeof document === 'undefined') return;
    injectBottomCenterHudStackStylesV254();

    var vitals = document.getElementById('player-vitals-card');
    if (!vitals) return;

    var subRow = document.getElementById('v254-under-vitals-row');
    if (!subRow) {
      subRow = document.createElement('div');
      subRow.id = 'v254-under-vitals-row';
      subRow.innerHTML =
        '<div id="v254-under-hp-left">' +
          '<div id="v254-choir-zeal-pill">Choir Zeal</div>' +
        '</div>' +
        '<div id="v254-under-res-right">' +
          '<button type="button" id="v254-choir-bell-btn" class="interactive" title="Build 3 Bell Charges via Combos, Weaves & Dodges, then tap or press [X] to Ring the First-Bell!"></button>' +
        '</div>';
      vitals.appendChild(subRow);

      var bellBtn = document.getElementById('v254-choir-bell-btn');
      if (bellBtn) {
        bellBtn.addEventListener('click', function (ev) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          triggerChoirBellTollV254();
        }, true);
      }

      if (!document.__v254ChoirKeysBound) {
        document.__v254ChoirKeysBound = true;
        root.addEventListener('keydown', function (ev) {
          if (!ev || !ev.key || ev.repeat) return;
          var tag = (ev.target && ev.target.tagName) || '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
          var k = ev.key.toLowerCase();
          if ((k === 'x' || k === 'g') && v254.choirCharges >= 2) {
            var wNow = resolveWorld();
            if (wNow && wNow.inCombat && !wNow.pausedByStartMenu) {
              ev.stopImmediatePropagation();
              ev.preventDefault();
              triggerChoirBellTollV254();
            }
          }
        }, true);
      }
    }

    var w = resolveWorld();
    var ss = resolveSaveStore();
    var pgOpen = isPregameMenuOpen();

    if ((!w || !w.inCombat) && nowMs > v254.choirChargeExpireMs) {
      v254.choirCharges = 0;
    }

    /* 1. Sync Enemy Bar & Cast Pill body classes so #combat-toast always sits strictly ABOVE Enemy HP Bar! */
    var strip = document.getElementById('v100-compact-enemy-strip');
    var castPill = document.getElementById('v100-ces-cast-pill');
    var enemyUp = !!(strip && strip.classList.contains('active'));
    var castUp = !!(enemyUp && castPill && castPill.style.display !== 'none');
    if (document.body) {
      document.body.classList.toggle('v254-enemy-bar-up', enemyUp);
      document.body.classList.toggle('v254-enemy-cast-up', castUp);
    }

    /* Auto-dismiss stale #combat-toast notifications cleanly after 3.4s */
    var toast = document.getElementById('combat-toast');
    if (toast && toast.style.display !== 'none') {
      var curTxt = toast.textContent || '';
      if (curTxt !== v254.lastToastText) {
        v254.lastToastText = curTxt;
        v254.toastHideAtMs = nowMs + 3400;
      } else if (v254.toastHideAtMs > 0 && nowMs >= v254.toastHideAtMs) {
        toast.style.display = 'none';
      }
    }

    /* 2. Update Left Cell (Under Red HP: Choir Zeal / Evade Crit) & Right Cell (Under Blue Magicka: Choir Bell) */
    var inFight = !!(w && !pgOpen && w.inCombat);
    var zealRem = Math.max(0, Math.ceil((v254.choirZealUntilMs - nowMs) / 1000));
    var evadeRem = Math.max(0, Math.ceil((v254.evadeCritUntilMs - nowMs) / 1000));
    var charges = v254.choirCharges;
    var isReady = (inFight && charges >= 2);
    var showBell = !pgOpen && (inFight || charges > 0);

    /* Highlight Enemy Strip in Molten Gold when Target is EXPOSED (Toppled) or OFF-BALANCE! */
    if (strip && enemyUp && w) {
      var lhExp = w.getLocalHero ? w.getLocalHero() : null;
      var focEn = lhExp ? findLockedOrNearestEnemyV254(w, lhExp, 22.0) : null;
      var focTop = !!(focEn && ((Number(focEn.toppledTimer) > 0.05) || (focEn.statuses && focEn.statuses.BOSS_TOPPLED && focEn.statuses.BOSS_TOPPLED.timer > 0.05)));
      var focOff = !!(focEn && !focTop && nowMs < (focEn.__v254OffBalanceUntilMs || 0));
      strip.classList.toggle('v254-target-exposed', focTop || focOff);
      var nmNode = document.getElementById('v100-ces-name');
      if (nmNode && (focTop || focOff)) {
        var curNm = nmNode.textContent || '';
        var badge = focTop ? ' [EXPOSED 1.5x!]' : ' [OFF-BALANCE +25%]';
        if (curNm.indexOf('[EXPOSED') === -1 && curNm.indexOf('[OFF-BALANCE') === -1) {
          nmNode.textContent = curNm + badge;
        }
      }
    } else if (strip) {
      strip.classList.remove('v254-target-exposed');
    }

    var zealEl = document.getElementById('v254-choir-zeal-pill');
    if (zealEl) {
      var setProcOn = (nowMs < v254.setProcBadgeUntilMs && !!v254.setProcBadgeText);
      var buffOn = (zealRem > 0 || evadeRem > 0);
      var cidNow = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
      var passiveTxt = '';
      if (cidNow === 'ironclad_vanguard' && nowMs < v254.ironResolveExpireMs && v254.ironResolveStacks > 0) {
        passiveTxt = 'IRON RESOLVE x' + v254.ironResolveStacks + ' (+' + (v254.ironResolveStacks * 4) + '%)';
      } else if (cidNow === 'arcane_magus' && nowMs < v254.astralResExpireMs && v254.astralResStacks > 0) {
        passiveTxt = 'ASTRAL RESONANCE (' + v254.astralResStacks + '/3)';
      }

      zealEl.classList.toggle('set-proc-active', setProcOn && !pgOpen);
      zealEl.classList.toggle('buff-active', !setProcOn && (buffOn || !!passiveTxt) && !pgOpen);
      zealEl.classList.toggle('in-combat', inFight && !buffOn && !setProcOn && !passiveTxt);

      var wantZealTxt = setProcOn
        ? v254.setProcBadgeText
        : (evadeRem > 0
          ? ('EVADE CRIT READY (' + evadeRem + 's)')
          : (zealRem > 0
            ? ('CHOIR ZEAL +15% (' + zealRem + 's)')
            : (passiveTxt || 'Choir Zeal (+15% Ready)')));
      if (zealEl.textContent !== wantZealTxt) zealEl.textContent = wantZealTxt;
    }

    var btnEl = document.getElementById('v254-choir-bell-btn');
    if (btnEl) {
      btnEl.classList.toggle('visible', showBell);
      btnEl.classList.toggle('ready', isReady);
      var sig = charges + ':' + (isReady ? '1' : '0');
      if (v254.lastUnderVitalsSig !== sig) {
        v254.lastUnderVitalsSig = sig;
        var bellSvg = '<svg viewBox="0 0 14 14" width="11" height="11" fill="#fde047" style="flex-shrink:0;"><path d="M7 1.3a3.6 3.6 0 0 1 3.6 3.6v3.3l1.3 1.4H2.1l1.3-1.4V4.9A3.6 3.6 0 0 1 7 1.3z"/><circle cx="7" cy="11.7" r="1.3"/></svg>';
        var pipsHtml = [0, 1, 2].map(function (idx) {
          return '<span class="v254-bell-pip' + (idx < charges ? ' lit' : '') + '"></span>';
        }).join('');
        var lbl = charges >= 3
          ? 'RING BELL! [X]'
          : (charges === 2 ? 'BELL READY [X]' : 'Choir Bell');
        btnEl.innerHTML =
          '<span style="display:inline-flex;align-items:center;gap:4px;min-width:0;overflow:hidden;text-overflow:ellipsis;">' + bellSvg + '<span>' + lbl + '</span></span>' +
          '<span style="display:inline-flex;gap:3px;align-items:center;flex-shrink:0;">' + pipsHtml + '</span>';
      }
    }

    /* 3. Golden Weave Ready Highlight on Skill Buttons (throttled inside HUD aux check) */
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;
    var skCont = document.getElementById('skill-buttons-container');
    if (lh && skCont && w.getBarSkillIds) {
      var weaveOff = !!(ss && ss.profile && ss.profile.settings && ss.profile.settings.weaveHighlightOff);
      var inWeave = !weaveOff && ((Number(lh.__v086WeaveWindow) || 0) > 0.02);
      var barIds = w.getBarSkillIds(lh, lh.activeBar) || [];
      var sBtns = skCont.children;
      for (var bi = 0; bi < sBtns.length; bi++) {
        var bNode = sBtns[bi];
        if (!bNode || !bNode.classList) continue;
        var sid = barIds[bi];
        var sk = (sid && root.LFGEngine && root.LFGEngine.SKILL_MAP) ? root.LFGEngine.SKILL_MAP.get(sid) : null;
        var cdRem = (sid && lh.cooldowns) ? (Number(lh.cooldowns[sid]) || 0) : 0;
        var cost = sk ? (sk.isUltimate ? 100 : (Number(sk.cost || sk.resourceCost) || 20)) : 999;
        var canWeave = !!(inWeave && sk && !sk.isUltimate && cdRem <= 0.05 && (Number(lh.resource) || 0) >= cost);
        bNode.classList.toggle('v100-weave-ready', canWeave);
      }
    }
  }

  /* ==========================================================================
   * 8. PRESERVED STEP-1 STABILITY GUARDS (THROTTLED FOR ZERO CPU OVERHEAD)
   * ========================================================================== */
  function installZeroFlashNpcContextPillGuardV254() {
    if (typeof document === 'undefined') return;
    var ctxPill = document.getElementById('context-action-pill');
    if (!ctxPill || ctxPill.__v254NpcFlashGuarded) return;
    ctxPill.__v254NpcFlashGuarded = true;

    var prevDesc = Object.getOwnPropertyDescriptor(ctxPill, 'textContent') ||
      Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    if (!prevDesc || !prevDesc.get || !prevDesc.set) return;

    try {
      Object.defineProperty(ctxPill, 'textContent', {
        configurable: true,
        get: function () { return prevDesc.get.call(this); },
        set: function (val) {
          var incoming = String(val === undefined || val === null ? '' : val);
          if (/^Quest Active:\s*Go\s+/i.test(incoming)) {
            var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
            var nearNpc = QN && QN.nearNpc;
            if (nearNpc) {
              var ss = resolveSaveStore();
              var qi = (root.LFGQuestsNpcs.getNpcQuestInteraction && ss)
                ? root.LFGQuestsNpcs.getNpcQuestInteraction(nearNpc, ss)
                : null;
              var pfx = (qi && qi.state === 'TURN_IN')
                ? 'Complete Quest: '
                : ((qi && qi.state === 'OFFER') ? 'Quest: Talk to ' : 'Talk to ');
              incoming = pfx + nearNpc.name + ' [F]';
            } else {
              return;
            }
          }
          if (prevDesc.get.call(this) !== incoming) {
            prevDesc.set.call(this, incoming);
          }
        }
      });
    } catch (_) {}
  }

  function declutterOverlappingCourtyardNpcTagsV254(nowMs) {
    if (typeof document === 'undefined' || isPregameMenuOpen()) return;
    if (nowMs - v254.lastNpcDeclutterMs < 150) return;
    v254.lastNpcDeclutterMs = nowMs;

    var layer = document.getElementById('v090-npc-overhead-layer');
    if (!layer || !layer.children || layer.children.length === 0) return;

    var w = resolveWorld();
    if (!w || w.zone !== 'CAMP') return;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
    var liveNpcs = (QN && Array.isArray(QN.liveNpcs)) ? QN.liveNpcs : [];
    var nearId = (QN && QN.nearNpc && QN.nearNpc.npcId) || '';

    var vis = [];
    for (var i = 0; i < layer.children.length; i++) {
      var tag = layer.children[i];
      if (!tag || tag.style.display === 'none') continue;
      var nid = tag.dataset.npcid || '';
      var dist = 99;
      for (var j = 0; j < liveNpcs.length; j++) {
        var ln = liveNpcs[j];
        if (ln && ln.def && ln.def.npcId === nid && ln.entity && lh) {
          dist = Math.hypot((lh.x || 0) - (ln.entity.x || 0), (lh.z || 0) - (ln.entity.z || 0));
          break;
        }
      }
      var tf = tag.style.transform || '';
      var m = tf.match(/translate3d\(\s*([-\d.]+)px,\s*([-\d.]+)px/);
      var sx = m ? parseFloat(m[1]) : -999;
      var sy = m ? parseFloat(m[2]) : -999;
      vis.push({ el: tag, nid: nid, dist: dist, sx: sx, sy: sy, isNear: nid === nearId });
    }

    vis.sort(function (a, b) {
      if (a.isNear !== b.isNear) return a.isNear ? -1 : 1;
      return a.dist - b.dist;
    });

    var placedBoxes = [];
    for (var k = 0; k < vis.length; k++) {
      var item = vis[k];
      var el = item.el;
      if (!item.isNear && item.dist > 18.5 && k > 0) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }
      var overlapsCloser = false;
      for (var p = 0; p < placedBoxes.length; p++) {
        var prev = placedBoxes[p];
        if (Math.abs(item.sx - prev.sx) < 148 && Math.abs(item.sy - prev.sy) < 62) {
          overlapsCloser = true;
          break;
        }
      }
      if (overlapsCloser && !item.isNear) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        el.style.opacity = item.dist > 13.0 && !item.isNear ? '0.72' : '1';
        el.style.pointerEvents = 'auto';
        el.style.zIndex = String(20 - k);
        placedBoxes.push({ sx: item.sx, sy: item.sy });
      }
    }
  }

  function checkAndReleasePostDrawerFreezeV254() {
    if (typeof document === 'undefined') return;
    var gd = document.getElementById('gear-drawer');
    var dr = document.getElementById('hud-menu-drawer');
    var activeModal = document.querySelector('.modal-backdrop.active');

    var sig = ((gd && gd.classList.contains('open')) ? '1' : '0') +
      ((dr && dr.classList.contains('open')) ? '1' : '0') +
      (activeModal ? '1' : '0');

    if (sig === v254.lastDrawerOpenSig) return;
    var wasAnyOpen = v254.lastDrawerOpenSig.indexOf('1') >= 0;
    var nowAllClosed = (sig === '000');
    v254.lastDrawerOpenSig = sig;

    if (wasAnyOpen && nowAllClosed && !isPregameMenuOpen()) {
      if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
        try { document.activeElement.blur(); } catch (_) {}
      }
      var w = resolveWorld();
      if (w) {
        w.pausedByStartMenu = false;
        w.armedSkillId = null;
        var lh = w.getLocalHero ? w.getLocalHero() : null;
        if (lh) {
          if (lh.actionState && (!Number.isFinite(lh.actionState.timer) || lh.actionState.timer <= 0)) {
            lh.actionState = null;
          }
          if (lh.pendingCast && (!Number.isFinite(lh.pendingCast.remaining) || lh.pendingCast.remaining <= 0)) {
            lh.pendingCast = null;
          }
          if (!Number.isFinite(lh.x) || !Number.isFinite(lh.z)) {
            lh.x = 0; lh.z = 6.8;
            lh.prevX = 0; lh.prevZ = 6.8;
          }
        }
      }
      var A245 = root.LFGAlphaV245;
      if (A245 && typeof A245.flushOrphanedJoystickAndPanPointersV250 === 'function') {
        try { A245.flushOrphanedJoystickAndPanPointersV250(false); } catch (_) {}
      }
    }
  }

  /* ==========================================================================
   * 8B. STEP 1C: ZERO-LOOP GEAR DRAWER LOCK, SEPARATED WEAPON BASE PWR vs
   *     BONUS STATS, CLOTH ARMOR NOUNS & 1-TAP BLUE/PURPLE EQUIPPING
   * ========================================================================== */
  function canonicalizeEquipmentSlotKeyV254(it) {
    if (!it || typeof it !== 'object') return 'CHEST';
    var wid = String(it.weaponId || it.weaponArchetypeId || '').toLowerCase();
    var rawSlot = String(it.slot || it.armorSlot || it.kind || '').toUpperCase().trim();
    if ((wid && wid !== 'bare_fists') || rawSlot === 'WEAPON' || it.kind === 'WEAPON' || it.kind === 'CHASE_WEAPON') {
      return 'WEAPON';
    }
    if (rawSlot === 'HEAD' || rawSlot === 'HELM' || rawSlot === 'HELMET' || rawSlot === 'HOOD' || rawSlot === 'CROWN' || rawSlot === 'CIRCLET') {
      return 'HEAD';
    }
    if (rawSlot === 'SHOULDERS' || rawSlot === 'SHOULDER' || rawSlot === 'PAULDRONS' || rawSlot === 'MANTLE' || rawSlot === 'SPAULDERS') {
      return 'SHOULDERS';
    }
    if (rawSlot === 'CHEST' || rawSlot === 'BODY' || rawSlot === 'TORSO' || rawSlot === 'ROBE' || rawSlot === 'ROBES' || rawSlot === 'CUIRASS' || rawSlot === 'VESTMENTS' || rawSlot === 'BRIGANDINE') {
      return 'CHEST';
    }
    if (rawSlot === 'BREECHES' || rawSlot === 'LEGS' || rawSlot === 'PANTS' || rawSlot === 'TROUSERS' || rawSlot === 'LEGGINGS' || rawSlot === 'GREAVES') {
      return 'BREECHES';
    }
    if (rawSlot === 'SHOES' || rawSlot === 'BOOTS' || rawSlot === 'FEET' || rawSlot === 'FOOTWEAR' || rawSlot === 'SABATONS' || rawSlot === 'SANDALS') {
      return 'SHOES';
    }
    var nm = String(it.itemName || it.name || '').toLowerCase();
    if (/helm|hood|circlet|diadem|crown|visage|cowl/.test(nm)) return 'HEAD';
    if (/pauldron|mantle|epaulet|spaulder|shoulder/.test(nm)) return 'SHOULDERS';
    if (/breech|trouser|legging|greave|chausse|tasset|pant/.test(nm)) return 'BREECHES';
    if (/boot|shoe|sabaton|sandal|slipper|tread|strider/.test(nm)) return 'SHOES';
    return 'CHEST';
  }

  function resolveTrueOwnerClassForItemV254(it, fallbackCid) {
    if (!it || typeof it !== 'object') return fallbackCid || 'ironclad_vanguard';
    var wid = String(it.weaponId || it.weaponArchetypeId || '').toLowerCase();
    if (wid && WEAPON_TO_OWNER_CLASS_V254[wid]) {
      return WEAPON_TO_OWNER_CLASS_V254[wid];
    }
    var explicit = it.requiredClassId || it.classId || '';
    if (explicit) return explicit;
    return fallbackCid || 'ironclad_vanguard';
  }

  function cleanAndClassMatchItemNounV254(it, fallbackCid) {
    if (!it || typeof it !== 'object') return 'Six Lands Relic';
    var cid = resolveTrueOwnerClassForItemV254(it, fallbackCid);
    var slotKey = canonicalizeEquipmentSlotKeyV254(it);
    if (slotKey !== 'WEAPON') {
      it.slot = slotKey;
      it.kind = 'ARMOR';
    } else {
      it.slot = 'WEAPON';
      it.kind = 'WEAPON';
    }

    var GS52 = root.LFGGearSets52;
    var raw = String(it.itemName || it.name || 'Six Lands Relic');
    if (GS52 && typeof GS52.scrubRawInstanceCodes === 'function') {
      raw = GS52.scrubRawInstanceCodes(raw);
    }

    raw = raw
      .replace(/^\s*\[(?:ARMOR\s*[-:]\s*)?(?:HEAD|HELM|SHOULDERS|CHEST|BREECHES|LEGS|SHOES|BOOTS|WEAPON)\]\s*/gi, '')
      .replace(/\s*\[(?:HEAD|SHOULDERS|CHEST|BREECHES|LEGS|SHOES|BOOTS|WEAPON)\]\s*$/gi, '')
      .replace(/Battle-Cleric/gi, 'Sanctum Cleric')
      .trim();

    if (slotKey !== 'WEAPON') {
      var nouns = CANON_CLOTH_NOUNS_V254[cid] || CANON_CLOTH_NOUNS_V254.ironclad_vanguard;
      var targetNoun = nouns[slotKey] || 'Relic';

      if (cid === 'arcane_magus' || cid === 'sanctum_cleric') {
        if (slotKey === 'BREECHES') {
          raw = raw.replace(/\b(?:Greaves|Tassets|Chausses|Plate-Legs|Breeches)\b/gi, targetNoun);
        } else if (slotKey === 'CHEST') {
          raw = raw.replace(/\b(?:Cuirass|Brigandine|Chestplate|Hauberk|Breastplate|Mail)\b/gi, targetNoun);
        } else if (slotKey === 'SHOES') {
          raw = raw.replace(/\b(?:Sabatons|Greave-Boots|Slippers)\b/gi, targetNoun);
        } else if (slotKey === 'SHOULDERS') {
          raw = raw.replace(/\b(?:Pauldrons|Spaulders)\b/gi, targetNoun);
        } else if (slotKey === 'HEAD') {
          raw = raw.replace(/\b(?:Greathelm|Helm|Helmet|Barbute)\b/gi, targetNoun);
        }
      } else if (cid === 'shadow_skirmisher') {
        if (slotKey === 'BREECHES') raw = raw.replace(/\b(?:Greaves|Tassets|Chausses)\b/gi, 'Breeches');
        else if (slotKey === 'CHEST') raw = raw.replace(/\b(?:Cuirass|Chestplate|Robes|Vestments)\b/gi, 'Brigandine');
        else if (slotKey === 'SHOES') raw = raw.replace(/\b(?:Sabatons|Sandals|Slippers)\b/gi, 'Boots');
        else if (slotKey === 'HEAD') raw = raw.replace(/\b(?:Greathelm|Barbute|Circlet|Diadem)\b/gi, 'Hood');
      }

      var hasArmNoun = /\b(?:helm|greathelm|circlet|diadem|crown|hood|cowl|mask|visor|pauldron|mantle|epaulet|spaulder|shoulder|cuirass|vestment|vestments|regalia|robe|robes|tunic|brigandine|jerkin|hauberk|armor|plate|mail|coat|greaves|leggings|chausses|breeches|tassets|trousers|sabatons|sandals|slippers|boots|shoes|treads)\b/i.test(raw);
      if (!hasArmNoun) {
        raw = raw.replace(/\s+Cache$/i, '').trim() + ' ' + targetNoun;
      }
    }

    raw = raw.replace(/\b([A-Za-z-]+)\s+\1\b/gi, '$1').replace(/\s{2,}/g, ' ').trim();
    it.name = raw;
    it.itemName = raw;
    if (!it.itemId && it.id) it.itemId = it.id;
    if (!it.id && it.itemId) it.id = it.itemId;
    return raw;
  }

  function formatCleanGearStatLineV254(item, slotKey, cid) {
    if (!item || typeof item !== 'object') return '';
    var pwrWord = (cid === 'sanctum_cleric') ? 'Mend' : 'Pwr';
    var bits = [];
    if (slotKey === 'WEAPON') {
      var baseP = Math.max(0, Number(item.basePower) || 0);
      var bonusAtk = Math.max(0, Number(item.atkBonus !== undefined ? item.atkBonus : item.atk) || 0);
      if (baseP > 0 && bonusAtk === baseP && item.atkBonus === undefined) {
        bonusAtk = 0;
      }
      if (baseP > 0) bits.push('Base ' + baseP + ' ' + pwrWord);
      if (bonusAtk > 0) bits.push('+' + bonusAtk + ' ' + pwrWord);
    } else {
      var armAtk = Math.max(0, Number(item.atk || item.atkBonus) || 0);
      if (armAtk > 0) bits.push('+' + armAtk + ' ' + pwrWord);
    }
    var defV = Math.max(0, Number(item.def || item.defBonus) || 0);
    var hpV = Math.max(0, Number(item.hpBonus) || 0);
    if (defV > 0) bits.push('+' + defV + ' Arm');
    if (hpV > 0) bits.push('+' + hpV + ' HP');
    return bits.join(' / ');
  }

  function sanitizeProfileInventoryOnDemandV254(ss, forceNow) {
    if (!ss || !ss.profile) return;
    var p = ss.profile;
    var activeCid = p.activeClassId || 'ironclad_vanguard';
    var invLen = Array.isArray(p.inventory) ? p.inventory.length : 0;
    var firstId = (invLen > 0 && p.inventory[0]) ? (p.inventory[0].itemId || p.inventory[0].id || '') : '';
    var checkKey = activeCid + ':' + invLen + ':' + firstId;

    if (!forceNow && v254.sanitizedOnceKey === checkKey) return;
    v254.sanitizedOnceKey = checkKey;

    if (root.LFGPolishV242) {
      root.LFGPolishV242.normalizeMedievalItemDisplayNameV242 = cleanAndClassMatchItemNounV254;
    }

    if (p.equippedWeapons) {
      Object.keys(p.equippedWeapons).forEach(function (cid) {
        if (p.equippedWeapons[cid]) cleanAndClassMatchItemNounV254(p.equippedWeapons[cid], cid);
      });
    }
    if (p.equippedArmor) {
      Object.keys(p.equippedArmor).forEach(function (cid) {
        var arm = p.equippedArmor[cid];
        if (!arm || typeof arm !== 'object') return;
        Object.keys(arm).forEach(function (k) {
          var piece = arm[k];
          if (!piece) return;
          var trueSlot = canonicalizeEquipmentSlotKeyV254(piece);
          cleanAndClassMatchItemNounV254(piece, cid);
          if (trueSlot !== 'WEAPON' && trueSlot !== k) {
            if (!arm[trueSlot] || arm[trueSlot].isRagtag || arm[trueSlot].rarity === 'RAGTAG_WORN') {
              arm[trueSlot] = piece;
            } else if (Array.isArray(p.inventory)) {
              p.inventory.unshift(piece);
            }
            delete arm[k];
          }
        });
      });
    }

    var cp = ss.getClassProgress ? ss.getClassProgress(activeCid) : { level: 1 };
    var heroLv = Math.max(1, Number(cp && cp.level) || 1);

    if (Array.isArray(p.inventory)) {
      for (var i = 0; i < p.inventory.length; i++) {
        var bIt = p.inventory[i];
        if (!bIt) continue;
        var trueOwner = resolveTrueOwnerClassForItemV254(bIt, activeCid);
        if (!bIt.classId) bIt.classId = trueOwner;
        if (!bIt.requiredClassId) bIt.requiredClassId = trueOwner;
        if (trueOwner === activeCid && Number(bIt.requiredLevel) > heroLv && Number(bIt.itemLevel || 1) <= heroLv + 2) {
          bIt.requiredLevel = heroLv;
        }
        cleanAndClassMatchItemNounV254(bIt, trueOwner);
      }
    }
  }

  function isBagItemEquippableByHeroV254(it, cid) {
    if (!it || typeof it !== 'object') return false;
    var wid = String(it.weaponId || it.weaponArchetypeId || '').toLowerCase();
    if (wid && wid !== 'bare_fists') {
      var wOwner = WEAPON_TO_OWNER_CLASS_V254[wid];
      if (wOwner) return wOwner === cid;
      var Eng = root.LFGEngine;
      var cls = Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get ? Eng.CLASS_MAP.get(cid) : null;
      var allowed = (cls && (cls.allowedWeaponTypes || cls.allowedWeapons)) || [];
      return allowed.indexOf(wid) >= 0;
    }
    var reqC = it.requiredClassId || it.classId || '';
    if (reqC && reqC !== cid) return false;
    return true;
  }

  function refreshOpenGearDrawerPanelsV254(forceRebuild) {
    if (typeof document === 'undefined') return;
    var gd = document.getElementById('gear-drawer');
    if (!gd || !gd.classList.contains('open')) return;

    var ss = resolveSaveStore();
    if (!ss || !ss.profile) return;

    sanitizeProfileInventoryOnDemandV254(ss, forceRebuild);

    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var GS52 = root.LFGGearSets52;
    var TU = root.LFGTomeUi11C;

    var rarColors = {
      RAGTAG_WORN: '#94a3b8',
      STARTER: '#94a3b8',
      COMMON_IRON: '#34d399',
      COMMON: '#34d399',
      RARE_BLUE: '#60a5fa',
      EPIC_PURPLE: '#c084fc',
      LEGENDARY_GOLD: '#facc15'
    };

    var eqSlotsEl = document.getElementById('gd-equipped-slots');
    if (eqSlotsEl) {
      var slotOrder = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
      var selInspectId = (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.selectedInspectId) ||
        (GS52 && GS52.state && GS52.state.lastInspectedItemId) || '';
      var eqSigParts = [cid, selInspectId];
      for (var si = 0; si < slotOrder.length; si++) {
        var sk = slotOrder[si];
        var piece = (sk === 'WEAPON') ? eqW : eqA[sk];
        eqSigParts.push(sk + ':' + (piece ? ((piece.itemId || piece.id || '') + ':' + piece.rarity + ':' + (piece.itemName || '') + ':' + !!piece.locked) : 'EMPTY'));
      }
      var eqSig = eqSigParts.join('|');
      var overwrittenByLegacy = !(eqSlotsEl.firstElementChild && eqSlotsEl.firstElementChild.getAttribute('data-v254-owned') === '1');

      if (forceRebuild || overwrittenByLegacy || v254.lastEquippedDomSig !== eqSig) {
        v254.lastEquippedDomSig = eqSig;
        eqSlotsEl.innerHTML = slotOrder.map(function (slotKey) {
          var item = (slotKey === 'WEAPON') ? eqW : eqA[slotKey];
          var pillLbl = FRIENDLY_SLOT_PILL_LABELS_V254[slotKey] || slotKey;
          var nouns = CANON_CLOTH_NOUNS_V254[cid] || CANON_CLOTH_NOUNS_V254.ironclad_vanguard;

          if (!item || (slotKey === 'WEAPON' && item.weaponId === 'bare_fists')) {
            var emptyTitle = (slotKey === 'WEAPON') ? 'Unarmed Traveler Hands' : ('Empty ' + (nouns[slotKey] || slotKey));
            return '<div class="slot-row" data-v254-owned="1" data-inspectid="' + slotKey + '" style="border-left:3.5px solid #475569;opacity:0.78;cursor:pointer;">' +
              '<div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">' +
                '<span class="v12c-item-kind-pill ' + (slotKey === 'WEAPON' ? 'wpn' : 'arm') + '">' + escHtmlV254(pillLbl) + '</span>' +
                '<strong style="color:#94a3b8;font-size:10.4px;">' + escHtmlV254(emptyTitle) + '</strong>' +
              '</div>' +
              '<span style="font-size:8.8px;color:#64748b;">Starter</span>' +
            '</div>';
          }

          var iid = item.itemId || item.id || slotKey;
          var cleanNm = cleanAndClassMatchItemNounV254(item, cid);
          var rCol = rarColors[String(item.rarity || '').toUpperCase()] || '#cbd5e1';
          var artUrl = (TU && typeof TU.getDistinctGearArtworkDataUrl === 'function') ? TU.getDistinctGearArtworkDataUrl(item) : '';
          var lvTxt = (GS52 && typeof GS52.formatItemEffectiveLevelLabel === 'function')
            ? GS52.formatItemEffectiveLevelLabel(item)
            : ('Lv. ' + Math.max(1, Number(item.itemLevel || 1)));
          var statLine = formatCleanGearStatLineV254(item, slotKey, cid);
          var isSelected = (selInspectId && (selInspectId === iid || selInspectId === slotKey));

          return '<div class="slot-row v11c-has-art' + (item.locked ? ' v13-item-locked' : '') + (isSelected ? ' v242-insp-selected-row' : '') + '" data-v254-owned="1" data-inspectid="' + escHtmlV254(iid) + '" style="border-left:3.5px solid ' + rCol + ';cursor:pointer;">' +
            '<div style="display:flex;align-items:center;min-width:0;flex:1;">' +
              (artUrl ? ('<img class="v11c-gear-art-thumb" src="' + artUrl + '" alt="" />') : '') +
              '<div style="min-width:0;">' +
                '<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">' +
                  '<span class="v12c-item-kind-pill ' + (slotKey === 'WEAPON' ? 'wpn' : 'arm') + '">' + escHtmlV254(pillLbl) + '</span>' +
                  '<strong style="color:' + rCol + ';font-size:10.7px;">' + escHtmlV254(cleanNm) + '</strong>' +
                  (item.locked ? '<span class="v13-lock-badge-red">&#128274; LOCKED</span>' : '') +
                '</div>' +
                '<div style="font-size:8.9px;color:#cbd5e1;">' + escHtmlV254(lvTxt) + (statLine ? (' &bull; ' + escHtmlV254(statLine)) : '') + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn" data-v254inspect="' + escHtmlV254(iid) + '" style="padding:3px 7px;font-size:8.9px;">Inspect</button>' +
          '</div>';
        }).join('');
      }
    }

    var bagList = document.getElementById('gd-bag-list');
    var activeSubTab = (GS52 && GS52.state && GS52.state.activeBagSubTab) || 'BAG';
    var bagCollapsed = !!(GS52 && GS52.state && GS52.state.bagCollapsed);
    var classBag = (p.inventory || []).filter(function (it) { return isBagItemEquippableByHeroV254(it, cid); });

    var bagCountEl = document.getElementById('bag-count-readout');
    if (bagCountEl) bagCountEl.textContent = String(classBag.length);
    var bagTabBtn = document.getElementById('gd-tab-bag-btn');
    if (bagTabBtn && activeSubTab === 'BAG') {
      bagTabBtn.innerHTML = 'Carry Bag (' + classBag.length + ') ' + (bagCollapsed ? '&#9654;' : '&#9660;');
    }

    if (bagList && activeSubTab === 'BAG' && !bagCollapsed) {
      bagList.style.setProperty('display', 'flex', 'important');
      var bagSig = cid + '|' + classBag.map(function (x) {
        return (x.itemId || x.id || '') + ':' + x.rarity + ':' + (x.itemName || '') + ':' + !!x.locked;
      }).join(',');
      var bagOverwritten = !(bagList.firstElementChild && bagList.firstElementChild.getAttribute('data-v254-owned') === '1');

      if (forceRebuild || bagOverwritten || v254.lastBagDomSig !== bagSig) {
        v254.lastBagDomSig = bagSig;
        if (classBag.length === 0) {
          bagList.innerHTML = '<div class="v14-empty-bag-note" data-v254-owned="1" style="font-size:10px;color:#94a3b8;padding:6px 8px;">Carry Bag has no unequipped gear for this class. Defeat foes, unseal chests, or complete quests!</div>';
        } else {
          bagList.innerHTML = classBag.map(function (it) {
            var iid = it.itemId || it.id || '';
            var slotKey = canonicalizeEquipmentSlotKeyV254(it);
            var pillLbl = FRIENDLY_SLOT_PILL_LABELS_V254[slotKey] || slotKey;
            var cleanNm = cleanAndClassMatchItemNounV254(it, cid);
            var rCol = rarColors[String(it.rarity || '').toUpperCase()] || '#94a3b8';
            var artUrl = (TU && typeof TU.getDistinctGearArtworkDataUrl === 'function') ? TU.getDistinctGearArtworkDataUrl(it) : '';
            var lvTxt = (GS52 && typeof GS52.formatItemEffectiveLevelLabel === 'function')
              ? GS52.formatItemEffectiveLevelLabel(it)
              : ('Lv. ' + Math.max(1, Number(it.itemLevel || 1)));
            var statLine = formatCleanGearStatLineV254(it, slotKey, cid);

            return '<div class="slot-row v11c-has-art' + (it.locked ? ' v13-item-locked' : '') + '" data-v254-owned="1" data-inspectbag="' + escHtmlV254(iid) + '" style="border-left:3.5px solid ' + rCol + ';cursor:pointer;flex-wrap:wrap;">' +
              '<div style="display:flex;align-items:center;min-width:0;flex:1;">' +
                (artUrl ? ('<img class="v11c-gear-art-thumb" src="' + artUrl + '" alt="" />') : '') +
                '<div style="min-width:0;">' +
                  '<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">' +
                    '<span class="v12c-item-kind-pill ' + (slotKey === 'WEAPON' ? 'wpn' : 'arm') + '">' + escHtmlV254(pillLbl) + '</span>' +
                    '<strong style="color:' + rCol + ';font-size:10.7px;">' + escHtmlV254(cleanNm) + '</strong>' +
                    (it.locked ? '<span class="v13-lock-badge-red">&#128274; LOCKED</span>' : '') +
                  '</div>' +
                  '<div style="font-size:8.9px;color:#cbd5e1;">' + escHtmlV254(lvTxt) + (statLine ? (' &bull; ' + escHtmlV254(statLine)) : '') + '</div>' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;gap:4px;align-items:center;">' +
                '<button type="button" class="btn primary" data-v254equip="' + escHtmlV254(iid) + '" style="padding:3px 9px;font-size:9.4px;background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;">Equip</button>' +
                '<button type="button" class="btn" data-v254lock="' + escHtmlV254(iid) + '" style="padding:3px 7px;font-size:9.1px;' + (it.locked ? 'background:#991b1b;border-color:#fca5a5;color:#fff;' : '') + '">' + (it.locked ? 'Unlock' : 'Lock') + '</button>' +
              '</div>' +
            '</div>';
          }).join('');
        }
      }
    }

    if (GS52 && typeof GS52.computeActiveHeroSetSummary === 'function') {
      var sum = GS52.computeActiveHeroSetSummary(ss, cid);
      var setCntEl = document.getElementById('gd-set-count');
      if (setCntEl) {
        var wantSetTxt = (sum.bestSet ? (sum.bestCount + '/5 Armor Set') : '0/5 Armor Set') +
          (sum.weaponRelic ? ' + 2/2 Weapon' : '');
        if (setCntEl.textContent !== wantSetTxt) setCntEl.textContent = wantSetTxt;
      }
    }

    if (forceRebuild && root.LFGPolishV242 && typeof root.LFGPolishV242.renderUnifiedSingleGearInspectorV242 === 'function') {
      if (root.LFGPolishV242.state) root.LFGPolishV242.state.lastInspectorSig = '';
      root.LFGPolishV242.renderUnifiedSingleGearInspectorV242(true);
    }
  }

  function equipInventoryItemAuthoritativelyV254(itemId) {
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!ss || !ss.profile || !itemId) return false;

    if (w && w.inCombat) {
      showCombatToastV254('Finish active combat before swapping equipped gear!');
      return false;
    }

    sanitizeProfileInventoryOnDemandV254(ss, true);
    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var bag = Array.isArray(p.inventory) ? p.inventory : (p.inventory = []);

    var bIdx = -1;
    for (var i = 0; i < bag.length; i++) {
      var cand = bag[i];
      if (cand && (cand.itemId === itemId || cand.id === itemId)) {
        bIdx = i;
        break;
      }
    }
    if (bIdx < 0) return false;

    var picked = bag[bIdx];
    if (!isBagItemEquippableByHeroV254(picked, cid)) {
      showCombatToastV254('That relic belongs to another Hero Class -- store it in your House Vault!');
      return false;
    }

    var slotKey = canonicalizeEquipmentSlotKeyV254(picked);
    cleanAndClassMatchItemNounV254(picked, cid);
    picked.classId = cid;
    picked.requiredClassId = cid;

    bag.splice(bIdx, 1);

    if (slotKey === 'WEAPON') {
      if (!p.equippedWeapons) p.equippedWeapons = {};
      if (!p.equippedWeaponByClass) p.equippedWeaponByClass = {};
      var prevW = p.equippedWeapons[cid];
      p.equippedWeapons[cid] = picked;
      p.equippedWeaponByClass[cid] = picked;
      if (prevW && !prevW.isRagtag && !prevW.isBareFistsPlaceholder && prevW.rarity !== 'RAGTAG_WORN' && prevW.weaponId !== 'bare_fists') {
        cleanAndClassMatchItemNounV254(prevW, cid);
        bag.unshift(prevW);
      }
    } else {
      if (!p.equippedArmor) p.equippedArmor = {};
      if (!p.equippedArmor[cid]) p.equippedArmor[cid] = {};
      var prevA = p.equippedArmor[cid][slotKey];
      p.equippedArmor[cid][slotKey] = picked;
      if (prevA && !prevA.isRagtag && prevA.rarity !== 'RAGTAG_WORN' && prevA.rarity !== 'STARTER') {
        cleanAndClassMatchItemNounV254(prevA, cid);
        bag.unshift(prevA);
      }
    }

    if (picked.setId) {
      if (!p.relicCodex) p.relicCodex = {};
      if (!p.relicCodex[picked.setId]) p.relicCodex[picked.setId] = {};
      p.relicCodex[picked.setId][slotKey] = true;
    }

    if (typeof ss.save === 'function') ss.save();

    if (w) {
      if (typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
      if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
      var lh = w.getLocalHero ? w.getLocalHero() : null;
      var rc = resolveRenderCoord();
      if (lh && rc && rc.heroMeshes && rc.heroMeshes.get) {
        var hMesh = rc.heroMeshes.get(lh.id);
        if (hMesh && hMesh.userData) hMesh.userData.eqSig = '';
      }
    }

    var eqId = picked.itemId || picked.id || slotKey;
    if (root.LFGPolishV242 && root.LFGPolishV242.state) {
      root.LFGPolishV242.state.selectedInspectId = eqId;
      root.LFGPolishV242.state.lastInspectorSig = '';
    }
    if (root.LFGGearSets52 && root.LFGGearSets52.state) {
      root.LFGGearSets52.state.lastInspectedItemId = eqId;
      root.LFGGearSets52.state.armoryDirty = true;
    }
    if (root.LFGLaunchFixV241 && typeof root.LFGLaunchFixV241.countBagUpgradesForActiveClassV240 === 'function') {
      try { root.LFGLaunchFixV241.countBagUpgradesForActiveClassV240(ss); } catch (_) {}
    }

    v254.sanitizedOnceKey = '';
    v254.lastEquippedDomSig = '';
    v254.lastBagDomSig = '';
    v254.lv5UltSyncedKey = '';
    enforceLevel5UltimateAutoUnlockV254();
    refreshOpenGearDrawerPanelsV254(true);
    setTimeout(function () { refreshOpenGearDrawerPanelsV254(true); }, 30);

    var A245 = root.LFGAlphaV245;
    if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
      A245.playProceduralCombatSfxV251('HEAL_CHIME');
    }
    showCombatToastV254('Equipped [' + (picked.itemName || picked.name) + ']!');
    return true;
  }

  function installGearDrawerAndEquipHooksV254() {
    var Eng = root.LFGEngine;
    var SSP = Eng && Eng.SaveStore && Eng.SaveStore.prototype;
    if (SSP && typeof SSP.equipInventoryItemOutOfCombat === 'function' && !SSP.__v254EquipWrapped) {
      SSP.__v254EquipWrapped = true;
      var origEq = SSP.equipInventoryItemOutOfCombat;
      SSP.equipInventoryItemOutOfCombat = function (itemId, inCombat) {
        if (inCombat) return { ok: false, reason: 'Cannot swap equipment during active combat.' };
        var ok = equipInventoryItemAuthoritativelyV254(itemId);
        if (ok) return { ok: true };
        var res = origEq.apply(this, arguments);
        v254.sanitizedOnceKey = '';
        v254.lastEquippedDomSig = '';
        v254.lastBagDomSig = '';
        setTimeout(function () { refreshOpenGearDrawerPanelsV254(true); }, 20);
        return res;
      };
    }

    if (typeof document === 'undefined' || document.__v254GearClicksBound) return;
    document.__v254GearClicksBound = true;

    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      var eqBtn = t.closest('[data-v254equip], [data-v14quickeq], [data-equipbag], [data-v240eq], #v242-insp-equip-btn, #v13-insp-equip-btn, [data-tickeq]');
      if (eqBtn) {
        var targetId = eqBtn.getAttribute('data-v254equip') ||
          eqBtn.getAttribute('data-v14quickeq') ||
          eqBtn.getAttribute('data-equipbag') ||
          eqBtn.getAttribute('data-v240eq') ||
          eqBtn.getAttribute('data-tickeq') || '';

        if (!targetId && (eqBtn.id === 'v242-insp-equip-btn' || eqBtn.id === 'v13-insp-equip-btn')) {
          targetId = (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.selectedInspectId) ||
            (root.LFGGearSets52 && root.LFGGearSets52.state && root.LFGGearSets52.state.lastInspectedItemId) || '';
        }

        if (targetId) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          var didEq = equipInventoryItemAuthoritativelyV254(targetId);
          if (didEq && eqBtn.hasAttribute('data-tickeq')) {
            eqBtn.textContent = 'Equipped!';
            eqBtn.disabled = true;
          }
          return;
        }
      }

      var lockBtn = t.closest('[data-v254lock], [data-v14quicklock]');
      if (lockBtn && t.closest('#gear-drawer')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var lid = lockBtn.getAttribute('data-v254lock') || lockBtn.getAttribute('data-v14quicklock');
        var ss = resolveSaveStore();
        if (ss && ss.profile && Array.isArray(ss.profile.inventory)) {
          var found = ss.profile.inventory.find(function (x) { return x && (x.itemId === lid || x.id === lid); });
          if (found) {
            found.locked = !found.locked;
            ss.save();
            v254.lastBagDomSig = '';
            refreshOpenGearDrawerPanelsV254(true);
            showCombatToastV254(found.locked ? 'Item LOCKED (protected from salvage).' : 'Item Unlocked.');
          }
        }
        return;
      }

      var inspBtn = t.closest('[data-v254inspect]');
      if (inspBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var iid = inspBtn.getAttribute('data-v254inspect');
        var gd = document.getElementById('gear-drawer');
        if (gd && iid) {
          if (root.LFGAlphaV244 && root.LFGAlphaV244.state) root.LFGAlphaV244.state.gearUserClickedInspect = true;
          gd.classList.add('v244-insp-active');
          if (root.LFGPolishV242 && root.LFGPolishV242.state) {
            root.LFGPolishV242.state.inspectorHidden = false;
            root.LFGPolishV242.state.selectedInspectId = iid;
            root.LFGPolishV242.state.lastInspectorSig = '';
          }
          if (root.LFGGearSets52 && root.LFGGearSets52.state) {
            root.LFGGearSets52.state.inspectorClosed = false;
            root.LFGGearSets52.state.lastInspectedItemId = iid;
          }
          refreshOpenGearDrawerPanelsV254(true);
          if (root.LFGPolishV242 && typeof root.LFGPolishV242.scrollGearDrawerToInspectorV242 === 'function') {
            root.LFGPolishV242.scrollGearDrawerToInspectorV242();
          }
        }
        return;
      }

      if (t.closest('#armory-open-btn, #v240-autoequip-best-btn, #gd-forge-armor-btn, #gd-forge-wpn-btn, #gd-autosalvage-btn, #gd-tab-bag-btn, #gd-tab-vault-btn')) {
        v254.sanitizedOnceKey = '';
        v254.lastEquippedDomSig = '';
        v254.lastBagDomSig = '';
        setTimeout(function () { refreshOpenGearDrawerPanelsV254(true); }, 22);
        setTimeout(function () { refreshOpenGearDrawerPanelsV254(true); }, 85);
      }
    }, true);
  }

  /* ==========================================================================
   * 8C. STEP 1C: HERO LV. 5 ULTIMATE AUTO-UNLOCK + FIRST-INPUT MUSIC +
   *     THROTTLED PS5 / XBOX CONTROLLER WAKE (ZERO 60HZ POLLING!)
   * ========================================================================== */
  function enforceLevel5UltimateAutoUnlockV254() {
    var Eng = root.LFGEngine;
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!Eng || !Eng.SKILL_MAP || !Eng.CLASS_MAP || !ss || !ss.profile) return;

    if (!Eng.__v254Lv5UltNormalized) {
      Eng.__v254Lv5UltNormalized = true;
      var fixFirstUlt = function (ids) {
        if (!Array.isArray(ids)) return;
        for (var i = 0; i < ids.length; i++) {
          var sk = Eng.SKILL_MAP.get(ids[i]);
          if (sk && sk.isUltimate) {
            if (!sk.recUnlockLv || Number(sk.recUnlockLv) === 6 || Number(sk.unlockLevel) === 6 || Number(sk.minLevel) === 6 || Number(sk.recUnlockLv) > 5) {
              sk.recUnlockLv = 5;
            }
            sk.unlockLevel = 5;
            sk.minLevel = 5;
            break;
          }
        }
      };
      Eng.CLASS_MAP.forEach(function (cls) { if (cls) fixFirstUlt(cls.classSkillPool || cls.classBarSkills); });
      if (Eng.WEAPON_MAP && typeof Eng.WEAPON_MAP.forEach === 'function') {
        Eng.WEAPON_MAP.forEach(function (wDef) { if (wDef) fixFirstUlt(wDef.weaponSkillPool || wDef.weaponBarSkills); });
      }
    }

    var cid = ss.profile.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
    if (!cp) return;
    var heroLv = Math.max(1, Number(cp.level) || 1);

    if (typeof document !== 'undefined') {
      var ultBtn = document.querySelector('#skill-buttons-container .skill-btn.ult');
      if (ultBtn) {
        if (ultBtn.title && ultBtn.title.indexOf('Lv. 6') >= 0) {
          ultBtn.title = ultBtn.title.replace(/Lv\.\s*6/g, 'Lv. 5');
        }
        var uLbl = ultBtn.querySelector('.sk-lbl');
        if (uLbl && /Lv\.?\s*6/i.test(uLbl.textContent || '')) {
          uLbl.textContent = heroLv >= 5 ? 'ULT' : 'Lv.5';
        }
      }
      var skModal = document.getElementById('skills-modal');
      if (skModal && skModal.classList.contains('active')) {
        var nodes = skModal.querySelectorAll('span, div, button');
        for (var ni = 0; ni < nodes.length; ni++) {
          var nd = nodes[ni];
          if (nd.children && nd.children.length > 0) continue;
          var tx = nd.textContent || '';
          if (/Unlocks\s+(?:at\s+)?Lv\.?\s*6\b/i.test(tx)) {
            nd.textContent = tx.replace(/Unlocks\s+(at\s+)?Lv\.?\s*6\b/gi, 'Unlocks $1Lv. 5');
          }
        }
      }
    }

    if (heroLv < 5) return;

    var eqWObj = ss.profile.equippedWeapons && ss.profile.equippedWeapons[cid];
    var eqWpnId = (eqWObj && (eqWObj.weaponId || eqWObj.weaponArchetypeId)) || '';
    var checkKey = cid + ':' + heroLv + ':' + eqWpnId;
    if (v254.lv5UltSyncedKey === checkKey && cp.bar1Skills && cp.bar1Skills[4]) return;
    v254.lv5UltSyncedKey = checkKey;

    var cls = Eng.CLASS_MAP.get(cid);
    if (!cls) return;
    if (!cp.unlockedSkills) cp.unlockedSkills = {};
    if (!cp.abilityRanks) cp.abilityRanks = {};
    if (!Array.isArray(cp.bar1Skills) || cp.bar1Skills.length < 5) cp.bar1Skills = [null, null, null, null, null];
    if (!Array.isArray(cp.bar2Skills) || cp.bar2Skills.length < 5) cp.bar2Skills = [null, null, null, null, null];

    var findFirstUlt = function (poolIds) {
      if (!Array.isArray(poolIds)) return null;
      for (var i = 0; i < poolIds.length; i++) {
        var s = Eng.SKILL_MAP.get(poolIds[i]);
        if (s && s.isUltimate && Math.max(1, Number(s.recUnlockLv || 5)) <= heroLv) {
          return s.skillId || poolIds[i];
        }
      }
      return null;
    };

    var classUltId = findFirstUlt(cls.classSkillPool || cls.classBarSkills);
    var wDef = (eqWpnId && eqWpnId !== 'bare_fists' && Eng.WEAPON_MAP) ? Eng.WEAPON_MAP.get(eqWpnId) : null;
    var wpnUltId = wDef ? findFirstUlt(wDef.weaponSkillPool || wDef.weaponBarSkills) : null;

    var changed = false;
    if (classUltId && !cp.unlockedSkills[classUltId]) {
      cp.unlockedSkills[classUltId] = true;
      cp.abilityRanks[classUltId] = Math.max(1, Number(cp.abilityRanks[classUltId]) || 1);
      changed = true;
    }
    if (wpnUltId && !cp.unlockedSkills[wpnUltId]) {
      cp.unlockedSkills[wpnUltId] = true;
      cp.abilityRanks[wpnUltId] = Math.max(1, Number(cp.abilityRanks[wpnUltId]) || 1);
      changed = true;
    }
    if (classUltId && !cp.bar1Skills[4]) {
      cp.bar1Skills[4] = classUltId;
      changed = true;
    }
    if ((wpnUltId || classUltId) && !cp.bar2Skills[4]) {
      cp.bar2Skills[4] = wpnUltId || classUltId;
      changed = true;
    }

    if (changed) {
      if (typeof ss.save === 'function') ss.save();
      if (w && !w.inCombat && typeof w.rebuildPartyFromProfile === 'function') {
        w.rebuildPartyFromProfile();
      }
      var ultObj = Eng.SKILL_MAP.get(classUltId || wpnUltId);
      if (ultObj) {
        showCombatToastV254('Level 5 Ultimate Ready: [' + (ultObj.displayName || 'Ultimate') + '] slotted on [R]!');
      }
    }
  }

  function kickPassiveMusicOnFirstInteractionV254() {
    var aud = root.LFGAudio;
    if (!aud || aud.muted || Number(aud.volume) <= 0.005) return;

    var A245 = root.LFGAlphaV245;
    if (A245 && A245.state) A245.state.audioEverUnlocked = true;
    aud.unlocked = true;

    if (root.LFGPolishV242 && typeof root.LFGPolishV242.forceKickActiveAudioDeckV242 === 'function') {
      root.LFGPolishV242.forceKickActiveAudioDeckV242(false);
    }

    var deck = aud.decks && aud.decks[aud.activeDeckIdx];
    if (!aud.currentTrackId && typeof aud.playTrack === 'function') {
      var w = resolveWorld();
      var isDng = !!(w && (w.zone === 'DUNGEON' || w.zone === 'TRIAL'));
      var startTid = isDng
        ? 'BOSS_MAJOR_DUNGEON'
        : (aud.pendingTrackId || aud._activeWorldTrackId ||
          (typeof aud._popNextWorldTrack === 'function' ? aud._popNextWorldTrack() : 'WORLD_REG_01'));
      aud.pendingTrackId = null;
      aud.playTrack(startTid, { forceRestart: false, fadeMs: 320 });
      deck = aud.decks && aud.decks[aud.activeDeckIdx];
    }

    if (deck && deck.paused) {
      var p = deck.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () {});
      } else {
        v254.firstMusicKicked = true;
      }
    } else if (deck && !deck.paused) {
      v254.firstMusicKicked = true;
    }
  }

  function pollAndSyncGamepadThrottledV254(nowMs) {
    if (!root.navigator || typeof root.navigator.getGamepads !== 'function') return;
    var pads = null;
    try { pads = root.navigator.getGamepads(); } catch (_) { return; }
    if (!pads) return;

    for (var i = 0; i < pads.length; i++) {
      var gp = pads[i];
      if (!gp || !gp.connected) continue;

      var gpKey = String(gp.index) + ':' + String(gp.id || 'Controller');
      if (!v254.announcedGamepads[gpKey]) {
        v254.announcedGamepads[gpKey] = true;
        var idLow = String(gp.id || '').toLowerCase();
        var brand = /dualsense|dualshock|054c|playstation|wireless controller/i.test(idLow)
          ? 'PS5 / PlayStation Controller'
          : (/xbox|xinput|045e/i.test(idLow) ? 'Xbox Controller' : 'Gamepad Controller');
        showCombatToastV254(brand + ' Connected -- Left Stick Move | Right Stick Camera | R2 Attack!');
        var wakePill = typeof document !== 'undefined' ? document.getElementById('gamepad-wake-pill') : null;
        if (wakePill) {
          wakePill.style.borderColor = '#4ade80';
          wakePill.style.color = '#86efac';
          wakePill.textContent = 'ACTIVE: ' + brand + ' (' + (gp.id || 'Standard Mapping') + ') -- Ready!';
        }
      }

      var anyPressed = false;
      if (gp.buttons) {
        for (var bi = 0; bi < gp.buttons.length; bi++) {
          var b = gp.buttons[bi];
          if (b && (b.pressed || Number(b.value) > 0.35)) { anyPressed = true; break; }
        }
      }
      if (!anyPressed && gp.axes) {
        for (var ai = 0; ai < Math.min(4, gp.axes.length); ai++) {
          if (Math.abs(Number(gp.axes[ai]) || 0) > 0.32) { anyPressed = true; break; }
        }
      }

      if (anyPressed) {
        var b2 = gp.buttons && gp.buttons[2];
        var b2Down = !!(b2 && (b2.pressed || Number(b2.value) > 0.55));
        if (b2Down && !v254.__prevGpBellBtn && v254.choirCharges >= 2) {
          var wBell = resolveWorld();
          if (wBell && wBell.inCombat && !wBell.pausedByStartMenu) {
            triggerChoirBellTollV254();
          }
        }
        v254.__prevGpBellBtn = b2Down;

        var b3 = gp.buttons && gp.buttons[3];
        var b3Down = !!(b3 && (b3.pressed || Number(b3.value) > 0.55));
        if (b3Down && !v254.__prevGpChainBtn && nowMs < v254.reactiveChainExpireMs && v254.reactiveChainSkillId) {
          executeReactiveTeraChainV254();
        }
        v254.__prevGpChainBtn = b3Down;

        if (nowMs - v254.lastGamepadWakeKickMs > 1200) {
          v254.lastGamepadWakeKickMs = nowMs;
          kickPassiveMusicOnFirstInteractionV254();
          if (typeof document !== 'undefined' && document.body) {
            var ss = resolveSaveStore();
            var stSet = (ss && ss.profile && ss.profile.settings) || {};
            var hudPref = String(stSet.inputHudMode || stSet.hudLayoutMode || 'AUTO').toUpperCase();
            if (hudPref === 'AUTO' || hudPref === 'GAMEPAD_PS5' || hudPref === 'GAMEPAD_XBOX' || hudPref === 'CONTROLLER') {
              document.body.classList.add('desktop-mmo-hud');
              var isPs = /dualsense|dualshock|054c|playstation|wireless controller/i.test(String(gp.id || ''));
              var glyphPref = String(stSet.controllerGlyphMode || 'AUTO').toUpperCase();
              var usePs5 = (glyphPref === 'PS5') || (glyphPref === 'AUTO' && isPs);
              var isPresetB = (stSet.gamepadPreset === 'PRESET_B_BUMPER');
              var labels = usePs5
                ? (isPresetB ? ['SQ', 'TRI', 'CIR', 'X', 'R1'] : ['SQ', 'TRI', 'CIR', 'L1', 'L1+R1'])
                : (isPresetB ? ['X', 'Y', 'B', 'A', 'RB'] : ['X', 'Y', 'B', 'LB', 'LB+RB']);
              var skCont = document.getElementById('skill-buttons-container');
              var sBtns = skCont ? skCont.children : [];
              for (var gi = 0; gi < sBtns.length && gi < labels.length; gi++) {
                var badge = sBtns[gi].querySelector ? sBtns[gi].querySelector('.sk-keycap') : null;
                if (!badge && sBtns[gi].appendChild) {
                  badge = document.createElement('span');
                  badge.className = 'sk-keycap';
                  sBtns[gi].appendChild(badge);
                }
                if (badge) {
                  if (badge.textContent !== labels[gi]) badge.textContent = labels[gi];
                  badge.style.display = 'inline-block';
                }
              }
            }
          }
        }
      } else {
        v254.__prevGpBellBtn = false;
      }
    }
  }

  function installFirstInputMusicAndGamepadListenersV254() {
    if (typeof document === 'undefined' || root.__v254FirstInputBound) return;
    root.__v254FirstInputBound = true;

    var onGesture = function () {
      if (!v254.firstMusicKicked) {
        kickPassiveMusicOnFirstInteractionV254();
      } else {
        var aud = root.LFGAudio;
        var deck = aud && aud.decks && aud.decks[aud.activeDeckIdx];
        if (aud && !aud.muted && Number(aud.volume) > 0.01 && (!aud.currentTrackId || (deck && deck.paused && !aud._fadeRaf))) {
          kickPassiveMusicOnFirstInteractionV254();
        }
      }
    };

    root.addEventListener('pointerdown', onGesture, { capture: true, passive: true });
    root.addEventListener('click', onGesture, { capture: true, passive: true });
    root.addEventListener('touchstart', onGesture, { capture: true, passive: true });
    root.addEventListener('keydown', onGesture, true);

    root.addEventListener('gamepadconnected', function () {
      pollAndSyncGamepadThrottledV254(Date.now());
      onGesture();
    });
    root.addEventListener('gamepaddisconnected', function (ev) {
      var gp = ev && ev.gamepad;
      if (gp) {
        delete v254.announcedGamepads[String(gp.index) + ':' + String(gp.id || 'Controller')];
      }
      showCombatToastV254('Controller Disconnected -- Touch / Keyboard & Mouse Active.');
    });
  }

  /* ==========================================================================
   * 8D. STEP 2C: SIX LANDS RECENT ADVENTURERS & CO-OP FRIENDS ROSTER
   *     (START SCREEN + IN-GAME CO-OP MODAL) & PWA ?v=254 SERVICE WORKER SYNC
   * ========================================================================== */
  var AI_DEFAULT_COMPANION_NAMES_V254 = {
    garrick: 1, bram: 1, torin: 1, astrid: 1, haldor: 1,
    elara: 1, lyra: 1, solon: 1, miriam: 1, sera: 1,
    vaelen: 1, caelum: 1, nadia: 1, orion: 1, soren: 1,
    kael: 1, riven: 1, nyx: 1, zev: 1, aylin: 1
  };

  function getActiveRoomCodeV254(w) {
    var rc = w && w.roomClient;
    var code = (rc && (rc.roomCode || rc.code || rc.roomId)) || '';
    if (!code && typeof document !== 'undefined') {
      var j1 = document.getElementById('join-code-input');
      var j2 = document.getElementById('pg-join-code');
      code = (j1 && j1.value) || (j2 && j2.value) || '';
    }
    code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    return code.length === 4 ? code : '';
  }

  function prefillRoomCodeFromUrlOnceV254() {
    if (v254.urlRoomPrefilled || !root.location || typeof document === 'undefined') return;
    v254.urlRoomPrefilled = true;
    var qs = String(root.location.search || '');
    var m = qs.match(/[?&]room=([A-Za-z0-9]{4})\b/);
    if (!m) return;
    var code = m[1].toUpperCase();
    var pgInp = document.getElementById('pg-join-code');
    var lbInp = document.getElementById('join-code-input');
    if (pgInp) pgInp.value = code;
    if (lbInp) lbInp.value = code;
    showCombatToastV254('Co-Op Invite Code [' + code + '] loaded -- tap [Join] to party up!');
  }

  function collectAndSyncCoopFriendsV254(ss, w) {
    var list = [];
    if (!ss || !ss.profile) return { list: list, s11aSig: 'v232:' };
    var p = ss.profile;
    var myName = String(p.displayName || p.heroName || '').trim().toLowerCase();
    var seen = {};
    var dirty = false;
    var activeCode = getActiveRoomCodeV254(w);

    if (w && w.roomClient && w.roomClient.peers && typeof w.roomClient.peers === 'object') {
      var pKeys = Object.keys(w.roomClient.peers);
      for (var i = 0; i < pKeys.length; i++) {
        var pr = w.roomClient.peers[pKeys[i]];
        if (!pr || pr.isAi || pr.isCompanion || !pr.name) continue;
        var pnm = String(pr.name).trim();
        var key = pnm.toLowerCase();
        if (!pnm || key === myName || seen[key] || AI_DEFAULT_COMPANION_NAMES_V254[key]) continue;
        seen[key] = true;
        var clsId = pr.classId || 'ironclad_vanguard';
        var lvNum = Math.max(1, Number(pr.level) || 1);
        if (!p.realCoopFriends || typeof p.realCoopFriends !== 'object') p.realCoopFriends = {};
        var prevRec = p.realCoopFriends[key] || {};
        var rCode = activeCode || prevRec.lastRoomCode || '';
        if (prevRec.level !== lvNum || prevRec.classId !== clsId || (rCode && prevRec.lastRoomCode !== rCode)) {
          p.realCoopFriends[key] = {
            name: pnm,
            classId: clsId,
            level: lvNum,
            lastRoomCode: rCode,
            lastSeenMs: Date.now()
          };
          dirty = true;
        }
        list.push({ name: pnm, key: key, cls: clsId, lv: lvNum, roomCode: rCode, live: true });
      }
    }
    if (dirty && typeof ss.save === 'function') {
      try { ss.save(); } catch (_) {}
    }

    var saved = (p.realCoopFriends && typeof p.realCoopFriends === 'object') ? p.realCoopFriends : null;
    if (saved) {
      var rKeys = Object.keys(saved);
      for (var j = 0; j < rKeys.length; j++) {
        var rf = saved[rKeys[j]];
        var fnm = rf && String(rf.heroName || rf.name || '').trim();
        var fKey = fnm ? fnm.toLowerCase() : '';
        if (!fnm || fKey === myName || seen[fKey] || AI_DEFAULT_COMPANION_NAMES_V254[fKey]) continue;
        seen[fKey] = true;
        list.push({
          name: fnm,
          key: fKey,
          cls: rf.classId || 'ironclad_vanguard',
          lv: Math.max(1, Number(rf.level) || 1),
          roomCode: String(rf.lastRoomCode || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4),
          live: false
        });
      }
    }

    var s11aSig = 'v232:' + list.map(function (x) {
      return x.name + ':' + x.cls + ':' + x.lv + ':' + (x.live ? 1 : 0);
    }).join(',');
    return { list: list, s11aSig: s11aSig, activeCode: activeCode };
  }

  function buildFriendsRosterInnerHtmlV254(friendsData, scopePrefix, isFormOpen) {
    var friends = friendsData.list;
    var activeCode = friendsData.activeCode || '';
    var roleMeta = {
      ironclad_vanguard: { shortLbl: 'Tank',   col: '#f87171' },
      sanctum_cleric:    { shortLbl: 'Cleric', col: '#fde047' },
      arcane_magus:      { shortLbl: 'Magus',  col: '#60a5fa' },
      shadow_skirmisher: { shortLbl: 'Skirm',  col: '#4ade80' }
    };

    var countBadge = friends.length > 0
      ? (friends.length + (friends.length === 1 ? ' Adventurer' : ' Adventurers'))
      : '0 Saved';

    var headerHtml =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;flex-wrap:wrap;">' +
        '<strong style="font-size:9.9px;color:#7dd3fc;">&#9876; Six Lands Friends &amp; Recent Roster</strong>' +
        '<div style="display:inline-flex;align-items:center;gap:4px;">' +
          '<span style="font-size:8.3px;color:' + (friends.length > 0 ? '#4ade80' : '#94a3b8') + ';font-weight:800;">' + countBadge + '</span>' +
          '<button type="button" class="btn" data-v254friendtoggle="' + scopePrefix + '" style="padding:1px 6px;font-size:8.3px;border-color:#7dd3fc;color:#e0f2fe;">' + (isFormOpen ? 'Close' : '+ Add') + '</button>' +
          '<button type="button" class="btn" data-v254copyinvite="' + escHtmlV254(activeCode) + '" style="padding:1px 6px;font-size:8.3px;border-color:#fde047;color:#fef08a;" title="Copy Co-Op Room Invite Link">Invite</button>' +
        '</div>' +
      '</div>';

    var formHtml = !isFormOpen ? '' : (
      '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:3px;padding:4px;background:rgba(9,8,20,0.85);border:1px solid rgba(125,211,252,0.32);border-radius:6px;">' +
        '<input type="text" id="v254-fr-name-' + scopePrefix + '" maxlength="18" placeholder="Friend Name" style="flex:1 1 82px;min-width:0;background:#0f172a;color:#fff;border:1px solid #475569;border-radius:5px;padding:2px 5px;font-size:9.3px;" />' +
        '<select id="v254-fr-cls-' + scopePrefix + '" style="background:#0f172a;color:#e2e8f0;border:1px solid #475569;border-radius:5px;padding:2px 3px;font-size:9.0px;">' +
          '<option value="ironclad_vanguard">Tank</option>' +
          '<option value="sanctum_cleric">Cleric</option>' +
          '<option value="arcane_magus">Magus</option>' +
          '<option value="shadow_skirmisher">Skirm</option>' +
        '</select>' +
        '<input type="text" id="v254-fr-code-' + scopePrefix + '" maxlength="4" placeholder="CODE" value="' + escHtmlV254(activeCode) + '" style="width:46px;text-transform:uppercase;background:#0f172a;color:#fde047;border:1px solid #475569;border-radius:5px;padding:2px 4px;font-size:9.2px;text-align:center;" />' +
        '<button type="button" class="btn primary" data-v254friendsave="' + scopePrefix + '" style="padding:2px 7px;font-size:8.8px;">Save</button>' +
      '</div>'
    );

    var listHtml = '';
    if (friends.length === 0) {
      listHtml = '<div style="font-size:8.6px;color:#94a3b8;line-height:1.34;margin-top:1px;">Join or Host a 4-Letter Co-Op Room to auto-log fellow adventurers here, or tap [+ Add] to bookmark a friend\'s Hero &amp; Room Code.</div>';
    } else {
      listHtml = '<div class="v14-roster-grid" style="margin-top:2px;">' + friends.slice(0, 8).map(function (f) {
        var rm = roleMeta[f.cls] || roleMeta.ironclad_vanguard;
        var joinChip = (f.roomCode && f.roomCode.length === 4)
          ? ('<button type="button" class="btn" data-v254friendjoin="' + escHtmlV254(f.roomCode) + '" style="padding:0 4px;font-size:7.9px;border-color:#4ade80;color:#86efac;flex-shrink:0;" title="Fill &amp; Join Room ' + escHtmlV254(f.roomCode) + '">' + escHtmlV254(f.roomCode) + '</button>')
          : '';
        var delChip = !f.live
          ? ('<button type="button" data-v254frienddel="' + escHtmlV254(f.key) + '" style="background:none;border:none;color:#64748b;cursor:pointer;padding:0 2px;font-size:9.5px;line-height:1;flex-shrink:0;" title="Remove from Roster">&times;</button>')
          : '';
        return '<div class="v14-roster-chip' + (f.live ? ' active' : '') + '" style="gap:3px;">' +
          '<span style="color:' + (f.live ? '#4ade80' : '#f1f5f9') + ';font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0;flex:1;" title="' + escHtmlV254(f.name) + '">' +
            (f.live ? '&#9679; ' : '') + escHtmlV254(f.name) +
          '</span>' +
          '<span style="color:' + rm.col + ';font-weight:800;font-size:8.2px;flex-shrink:0;">' + rm.shortLbl + ' ' + f.lv + '</span>' +
          joinChip +
          delChip +
        '</div>';
      }).join('') + '</div>';
    }

    return headerHtml + formHtml + listHtml;
  }

  function syncFriendsRosterPanelsV254() {
    if (typeof document === 'undefined') return;
    prefillRoomCodeFromUrlOnceV254();

    var pgOpen = isPregameMenuOpen();
    var lobbyModal = document.getElementById('lobby-modal');
    var lobbyOpen = !!(lobbyModal && lobbyModal.classList.contains('active'));
    if (!pgOpen && !lobbyOpen) return;

    var ss = resolveSaveStore();
    if (!ss || !ss.profile) return;
    var w = resolveWorld();
    var fData = collectAndSyncCoopFriendsV254(ss, w);

    /* 1. Start Screen Friends Roster (#v14-friends-roster-card) */
    if (pgOpen) {
      var pg = document.getElementById('pregame-start-screen');
      var cols = pg ? pg.querySelectorAll('.pg-col') : [];
      var rightCol = cols.length > 0 ? cols[cols.length - 1] : null;
      if (rightCol) {
        var pgCard = document.getElementById('v14-friends-roster-card');
        if (!pgCard) {
          pgCard = document.createElement('div');
          pgCard.id = 'v14-friends-roster-card';
          var lastEl = rightCol.lastElementChild;
          if (lastEl && /LOOKING FOR GROUP/i.test(lastEl.textContent || '')) {
            rightCol.insertBefore(pgCard, lastEl);
          } else {
            rightCol.appendChild(pgCard);
          }
        }
        /* Keep v14Sig aligned with s11a's v232:... format so s11a's 420ms check never overwrites us! */
        var pgFullSig = fData.s11aSig + '|code:' + (fData.activeCode || '') + '|f:' + (v254.friendFormOpenPg ? 1 : 0) +
          '|rc:' + fData.list.map(function (x) { return x.roomCode || ''; }).join(',');
        if (v254.lastFriendsPgSig !== pgFullSig || pgCard.dataset.v254Owned !== '1' || pgCard.dataset.v14Sig !== fData.s11aSig) {
          /* Do not wipe open form while user is actively typing inside it! */
          var activeTag = document.activeElement && document.activeElement.id || '';
          if (activeTag.indexOf('v254-fr-') !== 0 || pgCard.dataset.v254Owned !== '1') {
            v254.lastFriendsPgSig = pgFullSig;
            pgCard.dataset.v254Owned = '1';
            pgCard.dataset.v14Sig = fData.s11aSig;
            pgCard.innerHTML = buildFriendsRosterInnerHtmlV254(fData, 'pg', v254.friendFormOpenPg);
          } else {
            pgCard.dataset.v14Sig = fData.s11aSig;
          }
        }
      }
    }

    /* 2. In-Game Co-Op Lobby Modal Roster (#v254-lobby-friends-roster) */
    if (lobbyOpen && lobbyModal) {
      var lobbyCard = document.getElementById('v254-lobby-friends-roster');
      if (!lobbyCard) {
        var slotsList = document.getElementById('lobby-slots-list');
        if (slotsList && slotsList.parentNode) {
          lobbyCard = document.createElement('div');
          lobbyCard.id = 'v254-lobby-friends-roster';
          lobbyCard.style.cssText = 'display:flex;flex-direction:column;gap:4px;padding:7px 9px;border-radius:9px;background:linear-gradient(170deg,rgba(20,24,46,0.95),rgba(11,13,26,0.98));border:1px solid rgba(125,211,252,0.4);margin:4px 0;';
          slotsList.parentNode.insertBefore(lobbyCard, slotsList.nextSibling);
        }
      }
      if (lobbyCard) {
        var lbFullSig = fData.s11aSig + '|code:' + (fData.activeCode || '') + '|f:' + (v254.friendFormOpenLobby ? 1 : 0) +
          '|rc:' + fData.list.map(function (x) { return x.roomCode || ''; }).join(',');
        var actId = (document.activeElement && document.activeElement.id) || '';
        if (v254.lastFriendsLobbySig !== lbFullSig && actId.indexOf('v254-fr-') !== 0) {
          v254.lastFriendsLobbySig = lbFullSig;
          lobbyCard.innerHTML = buildFriendsRosterInnerHtmlV254(fData, 'lobby', v254.friendFormOpenLobby);
        }
      }
    }
  }

  function installFriendsRosterClickHandlersV254() {
    if (typeof document === 'undefined' || document.__v254FriendsClicksBound) return;
    document.__v254FriendsClicksBound = true;

    /* Override LFGPerfSpar11A's roster sync to delegate cleanly to our richer Step 2C roster */
    if (root.LFGPerfSpar11A) {
      root.LFGPerfSpar11A.syncStartMenuFriendsAndHeroesRosterCard = syncFriendsRosterPanelsV254;
    }

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      var tog = t.closest('[data-v254friendtoggle]');
      if (tog) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var scope = tog.getAttribute('data-v254friendtoggle');
        if (scope === 'lobby') {
          v254.friendFormOpenLobby = !v254.friendFormOpenLobby;
          v254.lastFriendsLobbySig = '';
        } else {
          v254.friendFormOpenPg = !v254.friendFormOpenPg;
          v254.lastFriendsPgSig = '';
        }
        syncFriendsRosterPanelsV254();
        return;
      }

      var svBtn = t.closest('[data-v254friendsave]');
      if (svBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var sc = svBtn.getAttribute('data-v254friendsave') || 'pg';
        var nmEl = document.getElementById('v254-fr-name-' + sc);
        var clEl = document.getElementById('v254-fr-cls-' + sc);
        var cdEl = document.getElementById('v254-fr-code-' + sc);
        var rawNm = nmEl ? String(nmEl.value || '').trim() : '';
        if (!rawNm) {
          showCombatToastV254('Enter your friend\'s Hero Name first!');
          return;
        }
        var fKey = rawNm.toLowerCase();
        if (AI_DEFAULT_COMPANION_NAMES_V254[fKey]) {
          showCombatToastV254(rawNm + ' is already one of your Six Lands AI Companions!');
          return;
        }
        var ss = resolveSaveStore();
        if (ss && ss.profile) {
          if (!ss.profile.realCoopFriends || typeof ss.profile.realCoopFriends !== 'object') {
            ss.profile.realCoopFriends = {};
          }
          var cleanCd = cdEl ? String(cdEl.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) : '';
          var prev = ss.profile.realCoopFriends[fKey] || {};
          ss.profile.realCoopFriends[fKey] = {
            name: rawNm,
            classId: (clEl && clEl.value) || prev.classId || 'ironclad_vanguard',
            level: Math.max(1, Number(prev.level) || 1),
            lastRoomCode: cleanCd.length === 4 ? cleanCd : (prev.lastRoomCode || ''),
            lastSeenMs: Date.now()
          };
          if (typeof ss.save === 'function') ss.save();
          if (sc === 'lobby') v254.friendFormOpenLobby = false;
          else v254.friendFormOpenPg = false;
          v254.lastFriendsPgSig = '';
          v254.lastFriendsLobbySig = '';
          if (document.activeElement && typeof document.activeElement.blur === 'function') {
            try { document.activeElement.blur(); } catch (_) {}
          }
          syncFriendsRosterPanelsV254();
          showCombatToastV254('Added [' + rawNm + '] to your Six Lands Friends Roster!');
        }
        return;
      }

      var delBtn = t.closest('[data-v254frienddel]');
      if (delBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var dKey = delBtn.getAttribute('data-v254frienddel');
        var ssDel = resolveSaveStore();
        if (dKey && ssDel && ssDel.profile && ssDel.profile.realCoopFriends) {
          delete ssDel.profile.realCoopFriends[dKey];
          if (typeof ssDel.save === 'function') ssDel.save();
          v254.lastFriendsPgSig = '';
          v254.lastFriendsLobbySig = '';
          syncFriendsRosterPanelsV254();
          showCombatToastV254('Removed entry from Friends Roster.');
        }
        return;
      }

      var jnBtn = t.closest('[data-v254friendjoin]');
      if (jnBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var jCode = String(jnBtn.getAttribute('data-v254friendjoin') || '').toUpperCase().slice(0, 4);
        if (jCode.length === 4) {
          var pgIn = document.getElementById('pg-join-code');
          var lbIn = document.getElementById('join-code-input');
          if (pgIn) pgIn.value = jCode;
          if (lbIn) lbIn.value = jCode;
          var triggerBtn = isPregameMenuOpen()
            ? document.getElementById('pg-join-room-btn')
            : document.getElementById('join-room-btn');
          if (triggerBtn) triggerBtn.click();
          showCombatToastV254('Joining Co-Op Room [' + jCode + ']...');
        }
        return;
      }

      var invBtn = t.closest('[data-v254copyinvite]');
      if (invBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var wNow = resolveWorld();
        var rCode = invBtn.getAttribute('data-v254copyinvite') || getActiveRoomCodeV254(wNow);
        var baseHref = (root.location && root.location.href) ? root.location.href.split('?')[0] : 'https://combato123.github.io/lfg-playtest/';
        var shareUrl = rCode ? (baseHref + '?room=' + rCode) : baseHref;
        var msg = rCode
          ? ('Copied Co-Op Invite Link for Room [' + rCode + ']!')
          : 'Copied LFG Playtest Link! (Host a 4-P Room first to embed a 4-letter Room Code)';
        if (root.navigator && root.navigator.clipboard && typeof root.navigator.clipboard.writeText === 'function') {
          root.navigator.clipboard.writeText(shareUrl).then(function () {
            showCombatToastV254(msg);
          }).catch(function () {
            showCombatToastV254('Co-Op Invite: ' + shareUrl);
          });
        } else {
          showCombatToastV254('Co-Op Invite: ' + shareUrl);
        }
        return;
      }
    }, true);
  }

  function enforceServiceWorkerV254() {
    if (!root.navigator || !('serviceWorker' in root.navigator) || !root.location) return;
    var sw = root.navigator.serviceWorker;
    if (!sw) return;

    var nativeReg = (root.ServiceWorkerContainer &&
      root.ServiceWorkerContainer.prototype &&
      root.ServiceWorkerContainer.prototype.register) || null;

    if (nativeReg && !sw.__v254RegisterWrapped) {
      sw.__v254RegisterWrapped = true;
      sw.register = function (scriptUrl, opts) {
        var cleanUrl = String(scriptUrl || './lfg_sw.js');
        if (cleanUrl.indexOf('lfg_sw.js') >= 0) {
          cleanUrl = './lfg_sw.js?v=254';
        }
        return nativeReg.call(sw, cleanUrl, opts);
      };
    }

    var proto = String(root.location.protocol || '');
    var host = String(root.location.hostname || '');
    if (!v254.sw254Registered && (proto === 'https:' || host === 'localhost' || host === '127.0.0.1')) {
      v254.sw254Registered = true;
      try {
        if (nativeReg) nativeReg.call(sw, './lfg_sw.js?v=254').catch(function () {});
        else if (typeof sw.register === 'function') sw.register('./lfg_sw.js?v=254').catch(function () {});
      } catch (_) {}
    }
  }

  /* ==========================================================================
   * 9. SINGLE OUTERMOST RENDER & SIMULATION WIRING (ALL STEPS 1A..2C)
   * ========================================================================== */
  function installOutermostFrameGovernorAndStepV254() {
    enforceServiceWorkerV254();
    installStableZeroGcWeaponAndCastAnimV254();
    installCombatFeelHooksV254();
    installGearDrawerAndEquipHooksV254();
    installFirstInputMusicAndGamepadListenersV254();
    installFriendsRosterClickHandlersV254();

    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && !CWP.__v254Step1BHooked) {
      var curStep = CWP.step || CWP.stepTick;
      if (curStep) {
        CWP.__v254Step1BHooked = true;
        var prevStep = curStep;
        var v254Step = function (dt) {
          var out = prevStep.apply(this, arguments);
          var stepDt = Math.min(0.06, Math.max(0.016, Number(dt) || 0.033));
          stabilizeEnemiesAndCompanionsStepV254(this, stepDt);
          return out;
        };
        if (CWP.step) CWP.step = v254Step;
        else CWP.stepTick = v254Step;
      }
    }

    var HudMod = root.LFGRenderHud;
    var RC = HudMod && HudMod.RenderCoordinator3D;
    if (RC && RC.prototype && !RC.prototype.__v254OutermostGated) {
      RC.prototype.__v254OutermostGated = true;
      var prevSync = RC.prototype.syncAndRender;

      RC.prototype.syncAndRender = function (world, dt, interpAlpha) {
        var nowPerf = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        var pgOpen = isPregameMenuOpen();
        var budgetMs = pgOpen ? 16.0 : v254.frameIntervalMs;

        /* === TRUE SINGLE OUTERMOST FPS GATE === */
        if (budgetMs > 0 && v254.lastSyncPerfMs > 0) {
          var elapsed = nowPerf - v254.lastSyncPerfMs;
          if (elapsed < budgetMs) {
            return undefined;
          }
          v254.lastSyncPerfMs = nowPerf - (elapsed % budgetMs);
          dt = Math.min(0.065, elapsed * 0.001);
        } else {
          v254.lastSyncPerfMs = nowPerf;
        }

        if (this.scene) {
          stabilizeSceneFogAndZeroFlickerLightingV254(this.scene, false);
        }

        var perfSt = root.LFGLaunchFixV241 && root.LFGLaunchFixV241.perfState;
        var savedInterval = perfSt ? perfSt.frameIntervalMs : 0;
        var V252 = root.LFGHotfixV252 && root.LFGHotfixV252.state;
        var A245 = root.LFGAlphaV245 && root.LFGAlphaV245.state;
        if (perfSt) perfSt.frameIntervalMs = 0;
        if (V252) V252.lastSyncPerfMs = 0;
        if (A245) A245.outerLastRenderPerfMs = 0;

        var out;
        try {
          out = prevSync.call(this, world, dt, interpAlpha);
        } finally {
          if (perfSt) perfSt.frameIntervalMs = savedInterval;
        }

        if (this.scene) {
          syncLocalHeroCrestZeroZFightV254(this.scene, world);
          sync3dOathMarkSigilV254(this.scene, world);
          step3dSpellPoolAndVisualFlinchV254(world, dt);
        }

        /* Throttled HUD & DOM Sync (70ms-135ms) */
        var wallNow = Date.now();
        if (wallNow - v254.lastHudAuxMs >= v254.hudCheckIntervalMs) {
          v254.lastHudAuxMs = wallNow;
          syncBottomCenterHudStackV254(wallNow);
          syncReactiveChainAndBarSwapHudV254(wallNow);
          refreshOpenGearDrawerPanelsV254(false);
          syncFriendsRosterPanelsV254();
          pollAndSyncGamepadThrottledV254(wallNow);
          declutterOverlappingCourtyardNpcTagsV254(wallNow);
          checkAndReleasePostDrawerFreezeV254();

          var fctLayer = typeof document !== 'undefined' ? document.getElementById('fct-layer') : null;
          var maxFct = (v254.qualityPreset === 'LOW') ? 10 : 20;
          if (fctLayer && fctLayer.children && fctLayer.children.length > maxFct) {
            while (fctLayer.children.length > maxFct) {
              fctLayer.removeChild(fctLayer.firstElementChild);
            }
          }
        }

        return out;
      };
    }
  }

  function runHotfixV254Tick() {
    enforceServiceWorkerV254();
    injectBottomCenterHudStackStylesV254();
    initAndMountPerfControlsV254();
    installOutermostFrameGovernorAndStepV254();
    installZeroFlashNpcContextPillGuardV254();
    enforceLevel5UltimateAutoUnlockV254();
    refreshOpenGearDrawerPanelsV254(false);
    syncFriendsRosterPanelsV254();
    syncBottomCenterHudStackV254(Date.now());
    var wm = resolveWorldMgr();
    if (wm && wm.lastScene) stabilizeSceneFogAndZeroFlickerLightingV254(wm.lastScene, false);
  }

  function bootHotfixV254() {
    runHotfixV254Tick();
    setTimeout(runHotfixV254Tick, 450);
    setTimeout(runHotfixV254Tick, 1200);
    setInterval(runHotfixV254Tick, 1600);
  }

  root.LFGHotfixV254 = {
    version: 'Alpha-1.0.0-V254',
    enforceServiceWorkerV254: enforceServiceWorkerV254,
    syncFriendsRosterPanelsV254: syncFriendsRosterPanelsV254,
    tryInterruptChannelingEnemyV254: tryInterruptChannelingEnemyV254,
    spawn3dCombatMoteV254: spawn3dCombatMoteV254,
    executeReactiveTeraChainV254: executeReactiveTeraChainV254,
    armReactiveTeraChainV254: armReactiveTeraChainV254,
    equipInventoryItemAuthoritativelyV254: equipInventoryItemAuthoritativelyV254,
    refreshOpenGearDrawerPanelsV254: refreshOpenGearDrawerPanelsV254,
    cleanAndClassMatchItemNounV254: cleanAndClassMatchItemNounV254,
    enforceLevel5UltimateAutoUnlockV254: enforceLevel5UltimateAutoUnlockV254,
    state: v254,
    applyPerformancePresetV254: applyPerformancePresetV254,
    stabilizeSceneFogAndZeroFlickerLightingV254: stabilizeSceneFogAndZeroFlickerLightingV254,
    checkAndReleasePostDrawerFreezeV254: checkAndReleasePostDrawerFreezeV254,
    triggerChoirBellTollV254: triggerChoirBellTollV254,
    addChoirBellChargeV254: addChoirBellChargeV254,
    spawn3dTravelingSpellBoltV254: spawn3dTravelingSpellBoltV254,
    spawn3dImpactPillarV254: spawn3dImpactPillarV254
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () { setTimeout(bootHotfixV254, 415); });
    } else {
      setTimeout(bootHotfixV254, 415);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
