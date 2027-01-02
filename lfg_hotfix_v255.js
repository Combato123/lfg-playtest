/* ============================================================================
 * LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 ENGINE FLATTEN & OVERHAUL (?v=255)
 * File: lfg_hotfix_v255.js (Replaces lfg_hotfix_v254.js; All 5 Phases 1A-2C Active)
 *
 * [PHASE 2C - ?v=255 FINAL: 30-MONSTER BESTIARY CHRONICLE, ??? DISCOVERY LOCK,
 *  COMPLETED CAP & COORDINATED PWA ?v=255 RELEASE SYNC]:
 * - 30-Monster Six Lands Bestiary Overhaul: Expands all 30 regional overland,
 *   field-boss, dungeon-boss & Grand Trial entries with multi-paragraph
 *   dark-medieval lore, habitat notes, combat counterplay tactics, spoils,
 *   and bespoke framed SVG portraits.
 * - Clickable Illuminated Monster Chronicle Modal (#v255-bestiary-chronicle-modal)
 *   with [<- Back to Bestiary], [Prev], [Next], and [Close] navigation, plus a
 *   pinned Sticky Filter & Ledger Bar (#v255-bestiary-sticky-bar) inside
 *   #bestiary-modal.
 * - ??? Fog-of-Discovery Lock: Unseen monsters (0 kills & not yet encountered)
 *   stay shrouded behind "???" with sealed field rumors; sighting an enemy in
 *   the field/dungeon or defeating it unseals its Chronicle entry.
 * - Clean COMPLETED Milestone Cap: Caps milestone readouts at N / N with a
 *   gilded-emerald [COMPLETED] badge (zero uncapped overflow) and applies live
 *   +1% / +2% / +3% Bestiary Mastery in combat (strictly 0.0 enemy damage on
 *   Sanctum Cleric -- grants +1%..+3% Sanctuary Warding instead).
 * - Coordinated PWA ?v=255 Service Worker registration (./lfg_sw.js?v=255,
 *   lfg-six-lands-pwa-v255) with 100% localStorage & LFG2Z save compatibility.
 *
 * [PHASE 2B - ?v=255d TWO-SHOP TOME SPLIT (WORKSHOP VS TREASURY) & 18-ESTATE STICKY BAR]:
 * - Two-Shop Tome Split: Separates the single mixed Emporium into two distinct
 *   Tome, Start-Menu, Estate & Decor-Studio destinations:
 *     1) Artisan Workshop (100% Free In-Game Guild Tallies & Sanctuary Gold
 *        crafting, +6 new regional craftable 3D props, zero Schmeckle clutter).
 *     2) Sovereign Treasury (Optional Cosmetic Schmeckle Relics, Combo Sets,
 *        PayPal Charter Packs & WRIT/GIFT/SALE unsealing -- Zero P2W).
 * - Mode-Aware Zero-Flicker Currency Header (#emp-schmeckle-balance) displays
 *   strictly "Guild Tallies | Gold" in Workshop and "Schmeckles" in Treasury.
 * - 18-Estate Sticky Filter Bar (#v255-estate-sticky-filter-bar): Pins status
 *   + [All] | [Owned] | [By Region] | [Tier] filters fixed at the top of
 *   #estate-modal while the 18 architectural estate cards scroll smoothly below.
 *
 * [PHASE 2A - ?v=255c VISCERAL HIT-FEEL, DARK-CRIMSON CRESTS, HOLD-ATK & DEATH COLLAPSE]:
 * -Pooled Dark-Crimson 3D Enemy Threat Rings & Directional Cones (10 slots) +
 *  subtle dark-crimson rim tinting on hostile monsters and high-contrast crimson
 *  overhead plates (#v100-enemy-plates-root) so enemies stand out against allies.
 * -Visceral Hit-Feel: directional mesh stagger tilt away from the blow, pooled
 *  3D hit-slash sparks (10 slots), damped camera micro-punch on heavy/crit/
 *  guard-break impacts, and punchy WebAudio sub-thump + metallic crunch SFX.
 * -Hold-ATK Charged Guard-Break (0.42s hold on #primary-action-btn, LMB, Space/E,
 *  or Gamepad R2/RT): golden charge ring + automatic heavy release (+55% DMG,
 *  +32 Posture Break, +16 Resource, interrupts channeling foes; Sanctum Cleric
 *  strictly deals 0.0 enemy damage -> pulses +12% Party Sanctuary Mend + Posture!).
 * -0.45s 3D Death Collapse Pool (6 detached zero-leak visual husks): slain
 *  overland & dungeon foes pitch forward and sink into ash instead of popping
 *  out of existence on the lethal frame.
 *
 * [PHASE 1B - ?v=255b DOM DE-THRASH, 250MS INPUT QUEUE, COMBAT CAM & ACTION BAR]:
 * - Blocks hidden legacy innerHTML teardowns on #enemy-plates-layer,
 *   #ally-overhead-layer, and #party-frames (all replaced by v100 pooled HUD)
 *   and dirty-checks #player-status-strip & #boss-status-strip to stop per-tick
 *   HTML parser & GC churn, while parking stepTurntableCoastLoop when in-game.
 * - Binds directly to the live captured RenderCoordinator3D prototype (since
 *   bootClient scopes RenderCoordinator3D privately) so zero-GC projectToScreen,
 *   distance roamer culling, and 3D crests/spells attach reliably.
 * - Adds 250ms Skill & Attack Input Queueing + 1.8m Melee Magnetic Auto-Step
 *   so slightly-early taps fire on the next ready tick and melee swings/skills
 *   glide smoothly into contact range instead of whiffing air.
 * - Smoothly eases the 3D camera out during active combat (5.65m -> 6.85m with
 *   +0.55m tactical elevation) and glides back out of combat.
 * - Upgrades Action-Bar tactile feedback: 0.92x press-down scale, conic radial
 *   clock-wipe cooldown sweep + ready glint, and blue/green low-resource flash.
 *
 * [PHASE 1A - ?v=255a ROOT LOOP PACING, LOW LOD LOCK, SINGLE-DECK AUDIO & UI]:
 * - Syncs 30/45/60 FPS & Low/Smooth/High presets directly with <head> root
 *   requestAnimationFrame governor (window.__LFG_LOOP_GOV_V255__) so skipped
 *   frames run ZERO mainLoop JS, ZERO innerHTML rebuilds, and ZERO projections.
 * - Locks LFGPerfSpar11A.state.lodNearMeters/lodMidMeters/midStepIntervalSec
 *   descriptors so lfg_polish_v242.js cannot reset Low mode (14.5m/24.5m) back
 *   to 44m/68m, culls distant peaceful 3D roamers (>34m on Low), and replaces
 *   per-call Vector3 allocations in projectToScreen with a 1-vector scratch +
 *   distance cap (20m Low / 28m Smooth).
 * - Enforces a Strict Single-Deck Audio Mutex across LFGAudio.playTrack,
 *   resolveTrackForState (PREGAME back-out race fix), and watchdog kicks so
 *   two songs never play simultaneously.
 * - Locks #emp-schmeckle-balance against v242 vs v244 interval flicker and
 *   docks #combat-toast tight (3-4px) above #v100-compact-enemy-strip.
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

  if (!root || root.__LFG_HOTFIX_V255_APPLIED__) return;
  root.__LFG_HOTFIX_V255_APPLIED__ = true;
  root.__LFG_HOTFIX_V254_APPLIED__ = true;

  var v254 = {
    stepVersion: '255',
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
    sProjVec: null,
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
    lastFriendsLobbySig: '',
    /* Phase 1B (?v=255b) DOM De-Thrash, Input Queue, Combat Cam & Radial CD State */
    queuedActionKind: '',       /* 'SKILL' | 'PRIMARY' */
    queuedSkillId: '',
    queuedExpiresAtMs: 0,
    inQueuedDrain: false,
    combatCamBlend: 0,
    lastCamRenderMs: 0,
    skillMaxCdMap: {},
    skillWasOnCd: {},
    lastNoResFlashMs: 0,
    /* Phase 2A (?v=255c) Hit-Feel, Dark-Crimson Crests, Hold-ATK & 0.45s Death Collapse */
    enemyCrestPool: [],
    enemyCrestScene: null,
    sparkPool: [],
    corpsePool: [],
    corpseSpawnedIds: {},
    enemyAliveSnapshot: {},
    camPunchTrauma: 0,
    camPunchDirX: 0,
    camPunchDirY: 0,
    atkHoldActive: false,
    atkHoldStartMs: 0,
    atkHoldFired: false,
    atkHoldSource: '',
    prevGpR2Down: false,
    inHeavyGuardBreak: false,
    sfxCtx: null,
    lastHitSfxMs: 0,
    /* Phase 2B (?v=255d) Two-Shop Tome Split & 18-Estate Sticky Filter Bar State */
    activeShopMode: 'WORKSHOP',   /* 'WORKSHOP' | 'TREASURY' */
    workshopCatFilter: 'ALL',     /* 'ALL' | 'INTERACTIVE' | 'HEARTH_LIGHT' | 'TABLES_RACKS' | 'OWNED' */
    treasuryCatFilter: 'ALL',     /* 'ALL' | 'BUNDLES' | 'SOLSTICE' | 'INTERACTIVE' | 'OWNED' */
    treasuryActivePane: 'CATALOG',/* 'CATALOG' | 'WRITS' */
    workshopPropsRegistered: false,
    lastSplitShopSig: '',
    estateOwnedOnly: false,
    lastEstateStickySig: '',
    /* Phase 2C (?v=255 Final) 30-Monster Bestiary Chronicle, ??? Lock & COMPLETED Cap */
    sw255Registered: false,
    bestiaryStatusFilter: 'ALL',  /* 'ALL' | 'DISCOVERED' | 'COMPLETED' | 'UNCHARTED' | 'BOSSES' */
    bestiarySelectedId: '',
    bestiaryCountedEnemyUids: {},
    bestiaryPortraitCache: {},
    lastBestiarySightScanMs: 0,
    lastBestiaryDomSig: ''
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
    v254.sProjVec = new T.Vector3();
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
    var rootGov = root.__LFG_LOOP_GOV_V255__;
    if (rootGov) {
      rootGov.qualityPreset = q;
      rootGov.targetFps = f;
      rootGov.frameBudgetMs = (f === 60) ? 0 : v254.frameIntervalMs;
    }

    if (typeof localStorage !== 'undefined') {
      try {
        var prefJson = JSON.stringify({ fps: f, quality: q });
        localStorage.setItem('lfg_v255_perf_prefs', prefJson);
        localStorage.setItem('lfg_v254_perf_prefs', prefJson);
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
      lockSkeletalLodPropertiesV255(
        PS,
        (q === 'LOW') ? 14.5 : (q === 'SMOOTH' ? 21.0 : 34.0),
        (q === 'LOW') ? 24.5 : (q === 'SMOOTH' ? 36.0 : 56.0),
        (q === 'LOW') ? 0.14 : (q === 'SMOOTH' ? 0.075 : 0.033)
      );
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
          var raw = localStorage.getItem('lfg_v255_perf_prefs') || localStorage.getItem('lfg_v254_perf_prefs');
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
      drainBufferedCombatInputV255(world, lh);
      stepHoldAtkGuardBreakChargeV255(world, lh);
      detectEnemyTransitionsForCollapseV255(world, lh);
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

    /* Phase 2A: Pooled 3D Hit-Slash Cross Sparks (10 zero-GC slots) + 6 Death Collapse Husk Anchors */
    v254.sparkPool = [];
    var slashBladeGeo = new T.PlaneGeometry(1.18, 0.17);
    var slashCrossGeo = new T.PlaneGeometry(0.84, 0.12);
    slashCrossGeo.rotateZ(Math.PI * 0.36);
    var sparkRingGeo = new T.RingGeometry(0.18, 0.42, 12);
    slashBladeGeo.userData = { lfgShared: true };
    slashCrossGeo.userData = { lfgShared: true };
    sparkRingGeo.userData = { lfgShared: true };

    for (var si = 0; si < 10; si++) {
      var sHolder = new T.Group();
      var sMainMat = new T.MeshBasicMaterial({
        color: 0xfef08a, transparent: true, opacity: 0.95,
        side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false
      });
      var sSubMat = new T.MeshBasicMaterial({
        color: 0xf97316, transparent: true, opacity: 0.85,
        side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false
      });
      sMainMat.userData = { lfgShared: true };
      sSubMat.userData = { lfgShared: true };
      var mBlade1 = new T.Mesh(slashBladeGeo, sMainMat);
      var mBlade2 = new T.Mesh(slashCrossGeo, sSubMat);
      var mBurst = new T.Mesh(sparkRingGeo, sSubMat);
      sHolder.add(mBlade1, mBlade2, mBurst);
      sHolder.visible = false;
      grp.add(sHolder);
      v254.sparkPool.push({
        grp: sHolder, mainMat: sMainMat, subMat: sSubMat, mBurst: mBurst,
        life: 0, maxLife: 0.18, baseScale: 1.0, roll: 0
      });
    }

    v254.corpsePool = [];
    for (var ci = 0; ci < 6; ci++) {
      var cHolder = new T.Group();
      cHolder.name = 'LFG_V255_DeathCollapseSlot_' + ci;
      cHolder.visible = false;
      var ashMat = new T.MeshBasicMaterial({
        color: 0x991b1b, transparent: true, opacity: 0.78,
        side: T.DoubleSide, depthWrite: false
      });
      ashMat.userData = { lfgShared: true };
      var ashRing = new T.Mesh(ringGeo, ashMat);
      ashRing.position.y = 0.07;
      cHolder.add(ashRing);
      var bodyPivot = new T.Group();
      cHolder.add(bodyPivot);
      grp.add(cHolder);
      v254.corpsePool.push({
        grp: cHolder, bodyPivot: bodyPivot, ashRing: ashRing, ashMat: ashMat,
        life: 0, maxLife: 0.45, fallYaw: 0, baseScale: 1.0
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

  function flashAndFlinchMonsterVisualOnlyV254(enemy, isHeavy, attacker) {
    if (!enemy || !enemy.id) return;
    var rc = resolveRenderCoord();
    var monMap = rc && (rc.monsterMeshes || rc.enemyMeshes);
    var mMesh = monMap && monMap.get ? monMap.get(enemy.id) : null;
    if (!mMesh || typeof mMesh.traverse !== 'function') return;

    var now = Date.now();
    var expireAt = now + (isHeavy ? 130 : 92);
    var flashHex = isHeavy ? 0xfde047 : 0xfecaca;

    /* Pure visual mesh micro-squash + directional stagger recoil tilt -- ZERO simulation x/z rollback! */
    if (!mMesh.__v254BaseScaleSaved && mMesh.scale) {
      mMesh.__v254BaseScaleSaved = true;
      mMesh.__v254BaseSx = mMesh.scale.x || 1;
      mMesh.__v254BaseSy = mMesh.scale.y || 1;
      mMesh.__v254BaseSz = mMesh.scale.z || 1;
    }
    if (mMesh.__v254BaseScaleSaved) {
      var sq = isHeavy ? 1.11 : 1.06;
      mMesh.scale.set(mMesh.__v254BaseSx * sq, mMesh.__v254BaseSy * (2 - sq), mMesh.__v254BaseSz * sq);
      var tiltMag = enemy.isBoss ? (isHeavy ? 0.12 : 0.06) : (isHeavy ? 0.24 : 0.14);
      var hitAng = attacker ? Math.atan2((enemy.x || 0) - (attacker.x || 0), (enemy.z || 0) - (attacker.z || 0)) : ((Number(enemy.yaw) || 0) + Math.PI);
      var relAng = hitAng - (Number(mMesh.rotation && mMesh.rotation.y) || 0);
      mMesh.__v255TiltRx = Math.cos(relAng) * tiltMag;
      mMesh.__v255TiltRz = -Math.sin(relAng) * tiltMag;
      if (mMesh.rotation && !(Number(enemy.__v254KneelAlpha) > 0.05)) {
        mMesh.rotation.x = mMesh.__v255TiltRx;
        mMesh.rotation.z = mMesh.__v255TiltRz;
      }
      mMesh.__v254FlinchStartMs = now;
      mMesh.__v254FlinchUntilMs = now + (isHeavy ? 145 : 105);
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
        if (fm && fm.rotation && !fm.__v254WasKneeling) {
          fm.rotation.x = 0;
          fm.rotation.z = 0;
        }
        v254.flinchedMeshes.splice(fIdx, 1);
      } else if (fm.rotation && !fm.__v254WasKneeling) {
        var remRatio = Math.max(0, ((fm.__v254FlinchUntilMs || now) - now) / 145);
        fm.rotation.x = (Number(fm.__v255TiltRx) || 0) * remRatio;
        fm.rotation.z = (Number(fm.__v255TiltRz) || 0) * remRatio;
      }
    }

    stepHitSparksAndDeathCollapseV255(w, stepDt);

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
    if (!world || !enemy) return;
    flashAndFlinchMonsterVisualOnlyV254(enemy, isHeavy, attacker);
    spawn3dHitSlashSparkV255(world, attacker, enemy, isHeavy);
    playVisceralHitImpactSfxV255(isHeavy, v254.inHeavyGuardBreak);
    if (isHeavy || v254.inHeavyGuardBreak) {
      triggerCameraMicroPunchV255(v254.inHeavyGuardBreak ? 0.14 : 0.075);
    }
    if (enemy.hp <= 0) {
      spawn3dEnemyDeathCollapseV255(world, enemy, attacker);
      return;
    }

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

    if (targetEnemy && targetEnemy.hp > 0) {
      var bstBonusPct = getBestiaryMasteryBonusForEnemyV255(targetEnemy);
      if (bstBonusPct > 0) {
        mult *= (1.0 + bstBonusPct * 0.01);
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
        var isMeleeRole = (!isCleric && !isMagus);
        var tgt = findLockedOrNearestEnemyV254(this, h, (isMagus || isCleric) ? 17.5 : 7.0);
        if (!isAuto && isMeleeRole && tgt) {
          applyMagneticMeleeAutoStepV255(this, h, tgt, 1.80, 4.30);
        }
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
        if (res === false) {
          if (!isAuto && !v254.inQueuedDrain) {
            tryBufferPendingCombatActionV255(this, h, 'PRIMARY', '', null);
          }
          return res;
        }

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
          if (tgt.hp <= 0) spawn3dEnemyDeathCollapseV255(this, tgt, h);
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
        var skRange = Number(sk.range || sk.maxRange) || ((isMagus || isCleric) ? 16.0 : 3.2);
        var wantsMeleeStep = (!isCleric && !isMagus && skRange <= 4.8 && sk.deliveryMode !== 'SELF_SLAM' && sk.targetingMode !== 'SELF_AOE');
        if (wantsMeleeStep && preSkillTgt) {
          applyMagneticMeleeAutoStepV255(this, h, preSkillTgt, 1.82, 4.45);
        }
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
        if (out === false) {
          if (!v254.inQueuedDrain && !(opts && opts.fromReactiveChain)) {
            handleFailedSkillCastFeedbackOrQueueV255(this, h, skillId, sk);
          }
          return out;
        }
        if (v254.queuedActionKind === 'SKILL' && v254.queuedSkillId === skillId) {
          v254.queuedActionKind = '';
          v254.queuedSkillId = '';
          v254.queuedExpiresAtMs = 0;
        }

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
            if (en && preEnemyHps[en.id] !== undefined && en.hp < preEnemyHps[en.id]) {
              if (en.hp > 0) {
                if (!firstDamagedEnemy) firstDamagedEnemy = en;
                applySmoothAtomicHitImpactV254(this, h, en, true, sk.isUltimate ? 0.28 : 0.20);
              } else {
                spawn3dHitSlashSparkV255(this, h, en, true);
                playVisceralHitImpactSfxV255(true, false);
                triggerCameraMicroPunchV255(0.11);
                spawn3dEnemyDeathCollapseV255(this, en, h);
              }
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

      /* Notifications (#combat-toast) Docked Flush & Tight (3-4px Gap) Right Above Enemy / Boss HP Bar! */
      'html body #combat-toast, html body #hud-root #combat-toast {',
      '  position: fixed !important; top: auto !important;',
      '  left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
      '  bottom: calc(59px + env(safe-area-inset-bottom, 0px)) !important;',
      '  padding: 4px 10px !important; margin: 0 !important;',
      '  z-index: 10095 !important; pointer-events: none !important;',
      '  max-width: min(440px, 82vw) !important;',
      '}',
      'html body.v254-enemy-bar-up #combat-toast, html body.v254-enemy-bar-up #hud-root #combat-toast {',
      '  bottom: calc(83px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.v254-enemy-bar-up.v254-enemy-cast-up #combat-toast, html body.v254-enemy-bar-up.v254-enemy-cast-up #hud-root #combat-toast {',
      '  bottom: calc(101px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.desktop-mmo-hud #combat-toast, html body.desktop-mmo-hud #hud-root #combat-toast {',
      '  bottom: 127px !important;',
      '}',
      'html body.desktop-mmo-hud.v254-enemy-bar-up #combat-toast, html body.desktop-mmo-hud.v254-enemy-bar-up #hud-root #combat-toast {',
      '  bottom: 151px !important;',
      '}',
      'html body.desktop-mmo-hud.v254-enemy-bar-up.v254-enemy-cast-up #combat-toast, html body.desktop-mmo-hud.v254-enemy-bar-up.v254-enemy-cast-up #hud-root #combat-toast {',
      '  bottom: 169px !important;',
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
      '}',

      /* Phase 1B (?v=255b): Tactile Action-Bar Press Scale, Radial Clock-Wipe CD, Queued Rim & Low-Resource Flash */
      '.skill-btn, #primary-action-btn, #defensive-btn, #bar-swap-btn {',
      '  transition: transform 0.08s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.14s ease, border-color 0.14s ease !important;',
      '}',
      '.skill-btn:active, .skill-btn.v255-btn-pressed,',
      '#primary-action-btn:active, #primary-action-btn.v255-btn-pressed,',
      '#defensive-btn:active, #defensive-btn.v255-btn-pressed,',
      '#bar-swap-btn:active, #bar-swap-btn.v255-btn-pressed {',
      '  transform: scale(0.92) !important;',
      '}',
      '.skill-btn .sk-cd {',
      '  background: conic-gradient(rgba(5, 4, 15, 0.86) var(--v255-cd-deg, 360deg), rgba(250, 204, 21, 0.12) var(--v255-cd-deg, 360deg)) !important;',
      '  font-family: "Cinzel", Georgia, serif; font-weight: 900; font-size: 12.5px !important;',
      '  text-shadow: 0 1px 4px #000, 0 0 6px rgba(0,0,0,0.95);',
      '  border-radius: 9.5px !important;',
      '}',
      '.skill-btn.v255-skill-queued {',
      '  border-color: #38bdf8 !important;',
      '  box-shadow: 0 0 13px rgba(56, 189, 248, 0.92), inset 0 0 6px rgba(254, 240, 138, 0.48) !important;',
      '}',
      '.skill-btn.v255-cd-just-ready {',
      '  border-color: #fef08a !important;',
      '  box-shadow: 0 0 15px rgba(250, 204, 21, 0.95), inset 0 0 8px rgba(254, 249, 195, 0.65) !important;',
      '}',
      '.skill-btn.v255-skill-no-res {',
      '  border-color: #ef4444 !important;',
      '  box-shadow: 0 0 14px rgba(239, 68, 68, 0.92), inset 0 0 6px rgba(239, 68, 68, 0.55) !important;',
      '}',
      '@keyframes v255ResFlashMag {',
      '  0%, 100% { filter: brightness(1); box-shadow: none; }',
      '  40% { filter: brightness(1.65); box-shadow: 0 0 14px rgba(96, 165, 250, 0.95), 0 0 6px #e0f2fe; }',
      '}',
      '@keyframes v255ResFlashStam {',
      '  0%, 100% { filter: brightness(1); box-shadow: none; }',
      '  40% { filter: brightness(1.65); box-shadow: 0 0 14px rgba(74, 222, 128, 0.95), 0 0 6px #fef08a; }',
      '}',
      'html body #player-vitals-card.v255-low-mag-flash .v100-eso-bar-res,',
      'html body #player-vitals-card.v255-low-mag-flash #player-res-fill {',
      '  animation: v255ResFlashMag 0.36s ease-out 1 !important;',
      '  border-color: #93c5fd !important;',
      '}',
      'html body #player-vitals-card.v255-low-stam-flash .v100-eso-bar-res,',
      'html body #player-vitals-card.v255-low-stam-flash #player-res-fill {',
      '  animation: v255ResFlashStam 0.36s ease-out 1 !important;',
      '  border-color: #86efac !important;',
      '}',

      /* Phase 2A (?v=255c): High-Contrast Dark-Crimson Enemy Overhead Plates & Hold-ATK Charge Ring */
      'html body #v100-enemy-plates-root > div, html body .v100-enemy-plate {',
      '  border-color: rgba(220, 38, 38, 0.88) !important;',
      '  box-shadow: 0 2px 9px rgba(0, 0, 0, 0.92), 0 0 8px rgba(185, 28, 28, 0.52) !important;',
      '}',
      'html body #v100-compact-enemy-strip.active {',
      '  border-color: rgba(239, 68, 68, 0.85) !important;',
      '  box-shadow: 0 2px 10px rgba(0,0,0,0.88), 0 0 10px rgba(185, 28, 28, 0.44) !important;',
      '}',
      '#primary-action-btn.v255-atk-charging {',
      '  border-color: #fef08a !important;',
      '  background: conic-gradient(#fde047 var(--v255-hold-deg, 0deg), #7c2d12 var(--v255-hold-deg, 0deg)) !important;',
      '  box-shadow: 0 0 18px rgba(250, 204, 21, 0.95), inset 0 0 8px rgba(254, 240, 138, 0.65) !important;',
      '  transform: scale(0.95) !important;',
      '}',
      '@keyframes v255GuardBreakPulse {',
      '  0% { transform: scale(1.14); box-shadow: 0 0 26px #fde047, 0 0 12px #f97316; }',
      '  100% { transform: scale(1.0); box-shadow: none; }',
      '}',
      '#primary-action-btn.v255-atk-burst {',
      '  animation: v255GuardBreakPulse 0.28s ease-out 1 !important;',
      '  border-color: #fef08a !important;',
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
        syncSkillSlotRadialCooldownAndQueueV255(bNode, sid, sk, cdRem, nowMs);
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

    enforceSingleActiveAudioDeckV255(true);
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

  function enforceServiceWorkerV255() {
    if (!root.navigator || !('serviceWorker' in root.navigator) || !root.location) return;
    var sw = root.navigator.serviceWorker;
    if (!sw) return;

    var nativeReg = (root.ServiceWorkerContainer &&
      root.ServiceWorkerContainer.prototype &&
      root.ServiceWorkerContainer.prototype.register) || null;

    if (nativeReg && !sw.__v255RegisterWrapped) {
      sw.__v255RegisterWrapped = true;
      sw.__v254RegisterWrapped = true;
      sw.register = function (scriptUrl, opts) {
        var cleanUrl = String(scriptUrl || './lfg_sw.js');
        if (cleanUrl.indexOf('lfg_sw.js') >= 0) {
          cleanUrl = './lfg_sw.js?v=255';
        }
        return nativeReg.call(sw, cleanUrl, opts);
      };
    }

    var proto = String(root.location.protocol || '');
    var host = String(root.location.hostname || '');
    if (!v254.sw255Registered && (proto === 'https:' || host === 'localhost' || host === '127.0.0.1')) {
      v254.sw255Registered = true;
      v254.sw254Registered = true;
      try {
        if (nativeReg) nativeReg.call(sw, './lfg_sw.js?v=255').catch(function () {});
        else if (typeof sw.register === 'function') sw.register('./lfg_sw.js?v=255').catch(function () {});
      } catch (_) {}
    }
  }
  var enforceServiceWorkerV254 = enforceServiceWorkerV255;

  /* ==========================================================================
   * 8E. PHASE 1A (?v=255a): SKELETAL LOD DESCRIPTOR LOCK, ZERO-GC PROJECTION
   *     & ROAMER DISTANCE CULL, STRICT SINGLE-DECK AUDIO MUTEX, AND
   *     ZERO-FLICKER EMPORIUM BALANCE HEADER GUARD
   * ========================================================================== */
  function lockSkeletalLodPropertiesV255(psObj, nearM, midM, midStepSec) {
    if (!psObj || typeof psObj !== 'object') return;
    psObj.__v255NearM = nearM;
    psObj.__v255MidM = midM;
    psObj.__v255MidStep = midStepSec;

    if (!psObj.__v255LodLocked) {
      psObj.__v255LodLocked = true;
      var defProp = function (propName, backingKey) {
        try {
          Object.defineProperty(psObj, propName, {
            configurable: true,
            enumerable: true,
            get: function () { return this[backingKey]; },
            set: function (val) {
              if (this.__v255AllowLodWrite) {
                this[backingKey] = Number(val) || this[backingKey];
              }
              /* Silently block v242's 44m / 68m / 0.032s per-tick overrides! */
            }
          });
        } catch (_) {
          psObj[propName] = psObj[backingKey];
        }
      };
      defProp('lodNearMeters', '__v255NearM');
      defProp('lodMidMeters', '__v255MidM');
      defProp('midStepIntervalSec', '__v255MidStep');
    } else {
      psObj.__v255AllowLodWrite = true;
      psObj.lodNearMeters = nearM;
      psObj.lodMidMeters = midM;
      psObj.midStepIntervalSec = midStepSec;
      psObj.__v255AllowLodWrite = false;
    }
  }

  function cullDistantPeacefulOverlandMeshesV255(rc, world) {
    if (!rc || !world || world.zone !== 'CAMP' || !Array.isArray(world.enemies)) return;
    var q = v254.qualityPreset;
    var maxMeshDist = (q === 'LOW') ? 34.0 : (q === 'SMOOTH' ? 48.0 : 95.0);
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh) return;
    var hx = Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0);
    var hz = Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0);

    var monMap = rc.enemyMeshes || rc.monsterMeshes;
    if (!monMap || !monMap.get) return;

    for (var i = 0; i < world.enemies.length; i++) {
      var en = world.enemies[i];
      if (!en || en.hp <= 0) continue;
      var rig = monMap.get(en.id);
      if (!rig) continue;
      if (en.isBoss || en.__v090Aggroed || world.inCombat) {
        if (!rig.visible) rig.visible = true;
        continue;
      }
      var ex = Number.isFinite(en._renderX) ? en._renderX : (Number(en.x) || 0);
      var ez = Number.isFinite(en._renderZ) ? en._renderZ : (Number(en.z) || 0);
      var d = Math.hypot(ex - hx, ez - hz);
      var wantVis = (d <= maxMeshDist);
      if (rig.visible !== wantVis) rig.visible = wantVis;
    }
  }

  function installZeroGcDistanceCappedProjectionV255() {
    var rcProto = resolveLiveRenderCoordinatorPrototypeV255();
    if (!rcProto || rcProto.__v255ProjWrapped || typeof rcProto.projectToScreen !== 'function') return;
    rcProto.__v255ProjWrapped = true;

    var origProj = rcProto.projectToScreen;
    rcProto.projectToScreen = function (wx, wy, wz) {
      if (!this.ready || !this.camera) return null;
      var w = this.world;
      if (w && w.zone === 'CAMP' && !this.pregameTurntableMode) {
        var lh = w.getLocalHero ? w.getLocalHero() : null;
        if (lh) {
          var hx = Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0);
          var hz = Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0);
          var maxPlateDist = (v254.qualityPreset === 'LOW') ? 20.5 : (v254.qualityPreset === 'SMOOTH' ? 28.5 : 42.0);
          var dx = (Number(wx) || 0) - hx;
          var dz = (Number(wz) || 0) - hz;
          if ((dx * dx + dz * dz) > (maxPlateDist * maxPlateDist)) {
            return null;
          }
        }
      }
      if (!ensureScratchMathV254() || !v254.sProjVec) {
        return origProj.apply(this, arguments);
      }
      var sv = v254.sProjVec;
      sv.set(Number(wx) || 0, Number(wy) || 0, Number(wz) || 0).project(this.camera);
      if (sv.z > 1.0) return null;
      return {
        x: (sv.x * 0.5 + 0.5) * (Number(root.innerWidth) || 800),
        y: (-sv.y * 0.5 + 0.5) * (Number(root.innerHeight) || 450)
      };
    };
  }

  function enforceSingleActiveAudioDeckV255(forceImmediate) {
    var aud = root.LFGAudio;
    if (!aud || !Array.isArray(aud.decks)) return;

    var now = Date.now();
    var fadeStuck = !!(aud._fadeRaf && aud.__v255FadeStartMs && (now - aud.__v255FadeStartMs) > 1650);
    if (aud._fadeRaf && !forceImmediate && !fadeStuck) return;

    if ((forceImmediate || fadeStuck) && aud._fadeRaf) {
      try { root.cancelAnimationFrame(aud._fadeRaf); } catch (_) {}
      aud._fadeRaf = null;
    }

    var activeDeck = aud.decks[aud.activeDeckIdx] || null;
    for (var i = 0; i < aud.decks.length; i++) {
      var d = aud.decks[i];
      if (!d || d === activeDeck) continue;
      d.volume = 0;
      if (!d.paused) {
        try { d.pause(); } catch (_) {}
      }
    }

    /* Also silence any orphaned HTMLAudioElement captured by <head> governor */
    var gov = root.__LFG_LOOP_GOV_V255__;
    if (gov && Array.isArray(gov.audioEls)) {
      for (var j = 0; j < gov.audioEls.length; j++) {
        var el = gov.audioEls[j];
        if (!el || el === activeDeck) continue;
        /* Only touch background music / audio folder streams, never short SFX data URIs */
        var srcStr = String(el.src || el.currentSrc || '');
        if (srcStr.indexOf('/audio/') >= 0 || el.dataset && el.dataset.trackId) {
          el.volume = 0;
          if (!el.paused) {
            try { el.pause(); } catch (_) {}
          }
        }
      }
    }

    if (activeDeck && !aud.muted && Number(aud.volume) > 0.005 && aud.currentTrackId && !aud._fadeRaf) {
      var wantV = (typeof aud.getEffectiveVolume === 'function')
        ? aud.getEffectiveVolume(aud.currentTrackId)
        : Math.max(0, Math.min(1, Number(aud.volume) * 0.88));
      if (Math.abs(activeDeck.volume - wantV) > 0.04) {
        activeDeck.volume = wantV;
      }
    }
  }

  function installSingleDeckAudioMutexV255() {
    var aud = root.LFGAudio;
    if (aud && !aud.__v255SingleDeckMutexInstalled) {
      aud.__v255SingleDeckMutexInstalled = true;

      /* 1. Fix PREGAME back-out race condition in resolveTrackForState */
      if (typeof aud.resolveTrackForState === 'function') {
        var origResolve = aud.resolveTrackForState;
        aud.resolveTrackForState = function (state) {
          if (state && state.isPregameMenu) {
            /* When backing out to the Hero Turntable, clear boss lock and keep current exploration song without popping a 2nd competing track! */
            this._activeBossEncounterKey = '';
            this._activeBossTrackId = null;
            this._lastWorldZoneSig = 'PREGAME';
            if (this.jukeboxOverrideTrackId) return this.jukeboxOverrideTrackId;
            return this._activeWorldTrackId || origResolve.apply(this, arguments);
          }
          return origResolve.apply(this, arguments);
        };
      }

      /* 2. Wrap playTrack so canceled crossfades ALWAYS hard-pause inactive decks immediately */
      if (typeof aud.playTrack === 'function') {
        var origPlay = aud.playTrack;
        aud.playTrack = function (trackId, opts) {
          if (this._fadeRaf) {
            /* A crossfade was already running! Hard-stop inactive decks before flipping activeDeckIdx so 2 songs never overlap */
            enforceSingleActiveAudioDeckV255(true);
          }
          aud.__v255FadeStartMs = Date.now();
          var res = origPlay.apply(this, arguments);
          if (!this._fadeRaf) {
            enforceSingleActiveAudioDeckV255(false);
          }
          return res;
        };
      }
    }

    /* 3. Wrap LFGPolishV242.forceKickActiveAudioDeckV242 so gesture recovery never unpauses a 2nd deck */
    if (root.LFGPolishV242 && typeof root.LFGPolishV242.forceKickActiveAudioDeckV242 === 'function' &&
        !root.LFGPolishV242.forceKickActiveAudioDeckV242.__v255MutexWrapped) {
      var prevKick = root.LFGPolishV242.forceKickActiveAudioDeckV242;
      var wrappedKick = function (forceNewTrack) {
        var out = prevKick.apply(this, arguments);
        if (!forceNewTrack) {
          enforceSingleActiveAudioDeckV255(false);
        } else {
          setTimeout(function () { enforceSingleActiveAudioDeckV255(false); }, 620);
        }
        return out;
      };
      wrappedKick.__v255MutexWrapped = true;
      root.LFGPolishV242.forceKickActiveAudioDeckV242 = wrappedKick;
    }

    if (typeof document !== 'undefined' && !document.__v255BackoutAudioBound) {
      document.__v255BackoutAudioBound = true;
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest('#return-title-btn, #pg-continue-btn')) {
          setTimeout(function () { enforceSingleActiveAudioDeckV255(true); }, 25);
          setTimeout(function () { enforceSingleActiveAudioDeckV255(true); }, 240);
        }
      }, true);
    }
  }

  function readUnifiedGuildTalliesV255(p) {
    if (!p) return 0;
    return Math.max(0, Math.floor(Number(
      p.guildTallies !== undefined ? p.guildTallies
        : (p.furnishingStamps !== undefined ? p.furnishingStamps
          : (p.artisanTallies !== undefined ? p.artisanTallies : (p.charterStamps || 0)))
    ) || 0));
  }

  function writeUnifiedGuildTalliesV255(p, nextVal) {
    if (!p) return;
    var clean = Math.max(0, Math.floor(Number(nextVal) || 0));
    p.guildTallies = clean;
    p.furnishingStamps = clean;
    p.artisanTallies = clean;
    p.charterStamps = clean;
    if (root.LFGAlphaV244 && root.LFGAlphaV244.state) {
      root.LFGAlphaV244.state.lastTallyBalance = clean;
    }
  }

  function installZeroFlickerEmporiumBalanceGuardV255() {
    if (typeof document === 'undefined') return;
    var balEl = document.getElementById('emp-schmeckle-balance');
    if (!balEl || balEl.__v255BalanceGuarded) return;
    balEl.__v255BalanceGuarded = true;

    var prevDesc = Object.getOwnPropertyDescriptor(balEl, 'textContent') ||
      Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    if (!prevDesc || !prevDesc.get || !prevDesc.set) return;

    var formatSteadyHeader = function () {
      var ss = resolveSaveStore();
      var p = (ss && ss.profile) || {};
      if (v254.activeShopMode === 'WORKSHOP') {
        var tallies = readUnifiedGuildTalliesV255(p);
        var gold = Math.max(0, Math.floor(Number(p.gold) || 0));
        balEl.style.color = '#86efac';
        balEl.style.borderColor = 'rgba(74, 222, 128, 0.65)';
        return tallies + ' Guild ' + (tallies === 1 ? 'Tally' : 'Tallies') + ' | ' + gold.toLocaleString() + 'g Gold';
      }
      var schm = Math.max(0, Math.floor(Number(p.schmeckles) || 0));
      balEl.style.color = '#fde047';
      balEl.style.borderColor = 'rgba(250, 204, 21, 0.65)';
      return schm.toLocaleString() + ' Schmeckles';
    };

    try {
      Object.defineProperty(balEl, 'textContent', {
        configurable: true,
        get: function () { return prevDesc.get.call(this); },
        set: function () {
          var steady = formatSteadyHeader();
          if (prevDesc.get.call(this) !== steady) {
            prevDesc.set.call(this, steady);
          }
        }
      });
      balEl.textContent = formatSteadyHeader();
    } catch (_) {}
  }

  /* ==========================================================================
   * 8F. PHASE 1B (?v=255b): HIDDEN DOM DE-THRASHING, LIVE RENDERCOORDINATOR
   *     PROTOTYPE BINDING, 250MS INPUT BUFFER + 1.8M MELEE MAGNETIC STEP,
   *     DYNAMIC COMBAT CAMERA PULL-BACK & RADIAL ACTION-BAR FEEDBACK
   * ========================================================================== */
  function installHiddenLegacyDomNoOpAndDirtyGuardsV255() {
    if (typeof document === 'undefined') return;

    var protoDesc = (typeof Element !== 'undefined' && Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML')) ||
      (typeof HTMLElement !== 'undefined' && Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'innerHTML')) ||
      null;
    if (!protoDesc || !protoDesc.get || !protoDesc.set) return;

    /* 1. Hidden legacy containers superseded by v100 pooled HUD (#v100-enemy-plates-root & #v100-clean-party-list):
     *    lfg_render_hud.js still assigns large HTML strings to these every frame while display:none! */
    var retiredIds = ['enemy-plates-layer', 'ally-overhead-layer', 'party-frames'];
    for (var i = 0; i < retiredIds.length; i++) {
      var el = document.getElementById(retiredIds[i]);
      if (!el || el.__v255NoOpInnerHtml) continue;
      el.__v255NoOpInnerHtml = true;
      try {
        protoDesc.set.call(el, '');
        Object.defineProperty(el, 'innerHTML', {
          configurable: true,
          get: function () { return ''; },
          set: function () { /* Zero HTML parse, zero DOM node creation, zero GC churn! */ }
        });
      } catch (_) {}
    }

    /* 2. Dirty-checked active status strips so identical chip HTML never tears down DOM nodes on every tick */
    var dirtyStripIds = ['player-status-strip', 'boss-status-strip'];
    for (var j = 0; j < dirtyStripIds.length; j++) {
      var stEl = document.getElementById(dirtyStripIds[j]);
      if (!stEl || stEl.__v255DirtyInnerHtml) continue;
      stEl.__v255DirtyInnerHtml = true;
      stEl.__v255LastHtml = protoDesc.get.call(stEl) || '';
      try {
        Object.defineProperty(stEl, 'innerHTML', {
          configurable: true,
          get: function () { return protoDesc.get.call(this); },
          set: function (val) {
            var nextStr = String(val === undefined || val === null ? '' : val);
            if (this.__v255LastHtml === nextStr) return;
            this.__v255LastHtml = nextStr;
            protoDesc.set.call(this, nextStr);
          }
        });
      } catch (_) {}
    }
  }

  function resolveLiveRenderCoordinatorPrototypeV255() {
    var HudMod = root.LFGRenderHud;
    if (HudMod && HudMod.RenderCoordinator3D && HudMod.RenderCoordinator3D.prototype) {
      return HudMod.RenderCoordinator3D.prototype;
    }
    var rcInst = resolveRenderCoord();
    if (rcInst && typeof rcInst === 'object') {
      var proto = Object.getPrototypeOf(rcInst);
      if (proto && typeof proto.syncAndRender === 'function') {
        return proto;
      }
    }
    return null;
  }

  function applyMagneticMeleeAutoStepV255(world, hero, targetEnemy, stopDist, maxEngageDist) {
    if (!world || !hero || !targetEnemy || targetEnemy.hp <= 0 || hero.activeMountId) return false;
    var hx = Number(hero.x) || 0;
    var hz = Number(hero.z) || 0;
    var tx = Number(targetEnemy.x) || 0;
    var tz = Number(targetEnemy.z) || 0;
    var dx = tx - hx;
    var dz = tz - hz;
    var dist = Math.hypot(dx, dz);
    var desiredStop = Number(stopDist) || 1.80;
    var maxReach = Number(maxEngageDist) || 4.35;

    if (dist <= desiredStop + 0.08 || dist > maxReach) {
      if (dist <= maxReach && dist > 0.05) {
        hero.yaw = Math.atan2(dx, dz);
      }
      return false;
    }

    var ux = dx / dist;
    var uz = dz / dist;

    /* Respect deliberate disengage: if player is actively moving away from target, do not pull them back in */
    var vx = Number(hero.vx) || 0;
    var vz = Number(hero.vz) || 0;
    var spd = Math.hypot(vx, vz);
    if (spd > 1.35) {
      var moveDot = ((vx / spd) * ux) + ((vz / spd) * uz);
      if (moveDot < -0.35) return false;
    }

    var stepMeters = Math.min(1.80, Math.max(0, dist - desiredStop));
    if (stepMeters < 0.06) return false;

    var nx = hx + ux * stepMeters;
    var nz = hz + uz * stepMeters;
    var OW = root.LFGOpenWorld;
    if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
      var col = OW.resolveOpenWorldColliders(world.currentRegionId || 'REG_01_ASHENHOLD_BASIN', nx, nz, 0.45);
      nx = col.x;
      nz = col.z;
    } else if (world.zone === 'DUNGEON') {
      nx = Math.max(-6.8, Math.min(6.8, nx));
      nz = Math.max(-9.4, Math.min(7.8, nz));
    }

    /* Keep prevX/prevZ close along the lunge vector so interpolation glides smoothly without snapping */
    hero.prevX = hx + (nx - hx) * 0.42;
    hero.prevZ = hz + (nz - hz) * 0.42;
    hero.x = nx;
    hero.z = nz;
    hero.yaw = Math.atan2(tx - nx, tz - nz);
    return true;
  }

  function findSkillButtonBySkillIdV255(world, hero, skillId) {
    if (typeof document === 'undefined' || !world || !hero || !skillId || !world.getBarSkillIds) return null;
    var cont = document.getElementById('skill-buttons-container');
    if (!cont || !cont.children) return null;
    var barIds = world.getBarSkillIds(hero, hero.activeBar) || [];
    for (var i = 0; i < barIds.length && i < cont.children.length; i++) {
      if (barIds[i] === skillId) return cont.children[i];
    }
    return null;
  }

  function flashInsufficientResourceHudV255(world, hero, skillId) {
    if (typeof document === 'undefined' || !hero) return;
    var now = Date.now();
    if (now - v254.lastNoResFlashMs < 240) return;
    v254.lastNoResFlashMs = now;

    var isMag = (hero.classId === 'arcane_magus' || hero.classId === 'sanctum_cleric');
    var vitals = document.getElementById('player-vitals-card');
    if (vitals) {
      var clsName = isMag ? 'v255-low-mag-flash' : 'v255-low-stam-flash';
      vitals.classList.remove('v255-low-mag-flash', 'v255-low-stam-flash');
      void vitals.offsetWidth;
      vitals.classList.add(clsName);
      setTimeout(function () {
        vitals.classList.remove(clsName);
      }, 370);
    }

    var skBtn = findSkillButtonBySkillIdV255(world, hero, skillId);
    if (skBtn && skBtn.classList) {
      skBtn.classList.add('v255-skill-no-res');
      setTimeout(function () {
        skBtn.classList.remove('v255-skill-no-res');
      }, 340);
    }
  }

  function tryBufferPendingCombatActionV255(world, hero, kind, skillId, skObj) {
    if (!world || !hero || hero.hp <= 0) return false;
    var now = Date.now();

    if (kind === 'SKILL' && skObj) {
      var cost = skObj.isUltimate ? 100 : (Number(skObj.cost || skObj.resourceCost) || 20);
      var curRes = skObj.isUltimate ? (Number(hero.ultCharge !== undefined ? hero.ultCharge : hero.resource) || 0) : (Number(hero.resource) || 0);
      if (!skObj.isUltimate && curRes + 0.5 < cost) {
        flashInsufficientResourceHudV255(world, hero, skillId);
        return false;
      }
      var cdRem = (hero.cooldowns && Number(hero.cooldowns[skillId])) || 0;
      if (cdRem > 0.28) return false;
    }

    var actRem = (hero.actionState && Number(hero.actionState.timer)) || 0;
    var dodgeRem = Number(hero.dodgeTimer) || 0;
    var castRem = (hero.pendingCast && Number(hero.pendingCast.remaining)) || 0;
    if (actRem > 0.30 || dodgeRem > 0.30 || castRem > 0.30) return false;

    v254.queuedActionKind = kind;
    v254.queuedSkillId = skillId || '';
    v254.queuedExpiresAtMs = now + 255;
    return true;
  }

  function handleFailedSkillCastFeedbackOrQueueV255(world, hero, skillId, skObj) {
    if (!world || !hero || !skObj) return;
    var cost = skObj.isUltimate ? 100 : (Number(skObj.cost || skObj.resourceCost) || 20);
    if (!skObj.isUltimate && (Number(hero.resource) || 0) + 0.5 < cost) {
      flashInsufficientResourceHudV255(world, hero, skillId);
      return;
    }
    tryBufferPendingCombatActionV255(world, hero, 'SKILL', skillId, skObj);
  }

  function drainBufferedCombatInputV255(world, hero) {
    if (!v254.queuedActionKind || v254.inQueuedDrain) return;
    var now = Date.now();
    if (now >= v254.queuedExpiresAtMs || !world || world.pausedByStartMenu || !hero || hero.hp <= 0) {
      v254.queuedActionKind = '';
      v254.queuedSkillId = '';
      v254.queuedExpiresAtMs = 0;
      return;
    }

    if ((Number(hero.dodgeTimer) || 0) > 0.02) return;
    if (hero.pendingCast && (Number(hero.pendingCast.remaining) || 0) > 0.02) return;

    if (v254.queuedActionKind === 'SKILL' && v254.queuedSkillId) {
      var sid = v254.queuedSkillId;
      var cdRem = (hero.cooldowns && Number(hero.cooldowns[sid])) || 0;
      if (cdRem > 0.02) return;
      v254.inQueuedDrain = true;
      var fired = false;
      try {
        fired = (world.castSkill(hero, sid) !== false);
      } finally {
        v254.inQueuedDrain = false;
      }
      if (fired) {
        v254.queuedActionKind = '';
        v254.queuedSkillId = '';
        v254.queuedExpiresAtMs = 0;
      }
    } else if (v254.queuedActionKind === 'PRIMARY') {
      if (hero.actionState && (Number(hero.actionState.timer) || 0) > 0.04) return;
      v254.inQueuedDrain = true;
      var swung = false;
      try {
        swung = (world.performPrimaryAction(hero, false) !== false);
      } finally {
        v254.inQueuedDrain = false;
      }
      if (swung) {
        v254.queuedActionKind = '';
        v254.queuedSkillId = '';
        v254.queuedExpiresAtMs = 0;
      }
    }
  }

  function syncSkillSlotRadialCooldownAndQueueV255(btnNode, skillId, skObj, cdRem, nowMs) {
    if (!btnNode || !btnNode.classList) return;

    var isQueued = (nowMs < v254.queuedExpiresAtMs && v254.queuedActionKind === 'SKILL' && !!skillId && v254.queuedSkillId === skillId);
    btnNode.classList.toggle('v255-skill-queued', isQueued);

    var cdEl = btnNode.__v255CdEl || (btnNode.querySelector ? btnNode.querySelector('.sk-cd') : null);
    if (cdEl && !btnNode.__v255CdEl) btnNode.__v255CdEl = cdEl;
    if (!cdEl || !skillId) return;

    if (cdRem > 0.05) {
      v254.skillWasOnCd[skillId] = true;
      var baseMax = Math.max(1.0, Number(skObj && (skObj.cooldown || skObj.cd)) || 6.0);
      var trackedMax = Math.max(baseMax, Number(v254.skillMaxCdMap[skillId]) || 0, cdRem);
      v254.skillMaxCdMap[skillId] = trackedMax;

      var ratio = Math.max(0.02, Math.min(1.0, cdRem / trackedMax));
      var deg = Math.round(ratio * 360);
      if (Math.abs((Number(cdEl.__v255LastDeg) || -99) - deg) >= 4) {
        cdEl.__v255LastDeg = deg;
        cdEl.style.setProperty('--v255-cd-deg', deg + 'deg');
      }
      var txt = cdRem < 2.0 ? cdRem.toFixed(1) : String(Math.ceil(cdRem));
      if (cdEl.textContent !== txt) cdEl.textContent = txt;
      if (cdEl.style.display !== 'flex') cdEl.style.display = 'flex';
    } else {
      if (v254.skillWasOnCd[skillId]) {
        v254.skillWasOnCd[skillId] = false;
        v254.skillMaxCdMap[skillId] = 0;
        cdEl.__v255LastDeg = 0;
        btnNode.classList.add('v255-cd-just-ready');
        setTimeout(function () {
          btnNode.classList.remove('v255-cd-just-ready');
        }, 310);
      }
      if (cdEl.style.display !== 'none') cdEl.style.display = 'none';
    }
  }

  function installTactileActionBarPressFeedbackV255() {
    if (typeof document === 'undefined' || document.__v255ActionPressBound) return;
    document.__v255ActionPressBound = true;

    var pulseBtn = function (el) {
      if (!el || !el.classList) return;
      el.classList.add('v255-btn-pressed');
      setTimeout(function () {
        el.classList.remove('v255-btn-pressed');
      }, 115);
    };

    document.addEventListener('pointerdown', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var btn = t.closest('.skill-btn, #primary-action-btn, #defensive-btn, #bar-swap-btn');
      if (btn) pulseBtn(btn);
    }, { capture: true, passive: true });

    root.addEventListener('keydown', function (ev) {
      if (!ev || !ev.key || ev.repeat) return;
      var tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = ev.key.toLowerCase();
      var cont = document.getElementById('skill-buttons-container');
      if (cont && cont.children) {
        if (k >= '1' && k <= '4') {
          pulseBtn(cont.children[Number(k) - 1]);
          return;
        }
        if (k === 'r' || k === '5') {
          pulseBtn(cont.children[4]);
          return;
        }
      }
      if (k === '`' || k === '~' || k === 'q') {
        pulseBtn(document.getElementById('bar-swap-btn'));
      } else if (k === 'shift') {
        pulseBtn(document.getElementById('defensive-btn'));
      }
    }, true);
  }

  function installDynamicCombatCameraPullBackV255() {
    var GWM = root.LFGWorld && root.LFGWorld.GothicWorldManager;
    if (!GWM || !GWM.prototype || typeof GWM.prototype.renderFrame !== 'function' || GWM.prototype.__v255CombatCamWrapped) {
      return;
    }
    GWM.prototype.__v255CombatCamWrapped = true;

    var prevRenderFrame = GWM.prototype.renderFrame;
    GWM.prototype.renderFrame = function (scene, camera) {
      var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      var dt = v254.lastCamRenderMs > 0 ? Math.min(0.08, Math.max(0.005, (now - v254.lastCamRenderMs) * 0.001)) : 0.022;
      v254.lastCamRenderMs = now;

      var w = resolveWorld();
      var rc = resolveRenderCoord();
      var pgOpen = isPregameMenuOpen() || !!(rc && rc.pregameTurntableMode);
      var furnActive = false;
      if (typeof document !== 'undefined') {
        var fBar = document.getElementById('furniture-studio-bar');
        furnActive = !!(fBar && fBar.classList.contains('active'));
      }

      var wantCombatCam = (!pgOpen && !furnActive && w && w.inCombat && w.zone !== 'HOME') ? 1.0 : 0.0;
      var easeRate = wantCombatCam > v254.combatCamBlend ? 3.8 : 2.6;
      v254.combatCamBlend += (wantCombatCam - v254.combatCamBlend) * (1.0 - Math.exp(-dt * easeRate));
      if (v254.combatCamBlend < 0.003 && wantCombatCam === 0) v254.combatCamBlend = 0;

      if (v254.combatCamBlend > 0.003 && camera && camera.position && w && w.getLocalHero) {
        var lh = w.getLocalHero();
        if (lh && !lh.activeMountId) {
          var hx = Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0);
          var hz = Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0);
          var dx = camera.position.x - hx;
          var dz = camera.position.z - hz;
          var horizDist = Math.hypot(dx, dz);
          /* lfg_render_hud.js resets camera.position fresh every frame before renderFrame; guard horizDist <= 14m so offsets never stack */
          if (horizDist > 0.8 && horizDist < 14.5) {
            var zoomScale = Math.max(0.75, Math.min(1.55, Number(rc && rc.camZoom) || 1.0));
            /* Pull camera smoothly from 5.65m -> 6.85m (+1.20m) and lift +0.56m (~0.24 -> 0.32 tactical pitch) */
            var extraBack = 1.20 * zoomScale * v254.combatCamBlend;
            var extraLiftY = 0.56 * zoomScale * v254.combatCamBlend;
            camera.position.x += (dx / horizDist) * extraBack;
            camera.position.z += (dz / horizDist) * extraBack;
            camera.position.y += extraLiftY;
            var gy = getGroundYAtV254(w, hx, hz);
            camera.lookAt(hx, gy + 1.18, hz);
          }
        }
      }

      if (v254.camPunchTrauma > 0.002 && camera && camera.position) {
        var shakeAmp = v254.camPunchTrauma * (v254.qualityPreset === 'LOW' ? 0.65 : 1.0);
        camera.position.x += v254.camPunchDirX * shakeAmp;
        camera.position.y += v254.camPunchDirY * shakeAmp;
        v254.camPunchTrauma *= Math.exp(-dt * 26.0);
        v254.camPunchDirX = -v254.camPunchDirX * 0.62;
        v254.camPunchDirY = -v254.camPunchDirY * 0.55;
        if (v254.camPunchTrauma < 0.002) v254.camPunchTrauma = 0;
      }

      return prevRenderFrame.apply(this, arguments);
    };
  }

  /* ==========================================================================
   * 8G. PHASE 2A (?v=255c): DARK-CRIMSON ENEMY THREAT CRESTS & RIM TINT,
   *     POOLED 3D HIT-SLASH SPARKS, PROCEDURAL IMPACT SFX, CAMERA MICRO-PUNCH,
   *     HOLD-ATK CHARGED GUARD-BREAK & 0.45S 3D DEATH COLLAPSE POOL
   * ========================================================================== */
  function triggerCameraMicroPunchV255(amplitudeMeters) {
    var amp = Math.min(0.18, Math.max(0.03, Number(amplitudeMeters) || 0.08));
    if (amp <= v254.camPunchTrauma) return;
    var ang = Math.random() * Math.PI * 2;
    v254.camPunchTrauma = amp;
    v254.camPunchDirX = Math.cos(ang);
    v254.camPunchDirY = Math.sin(ang) * 0.72 + 0.25;
  }

  function playVisceralHitImpactSfxV255(isHeavy, isGuardBreak) {
    var aud = root.LFGAudio;
    if (aud && (aud.muted || Number(aud.volume) <= 0.01)) return;
    var now = Date.now();
    if (!isGuardBreak && (now - v254.lastHitSfxMs) < 75) return;
    v254.lastHitSfxMs = now;

    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return;
    try {
      if (!v254.sfxCtx) v254.sfxCtx = new AC();
      var ctx = v254.sfxCtx;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(function () {});
        return;
      }
      var t0 = ctx.currentTime;
      var masterVol = Math.min(0.26, Math.max(0.05, ((aud && Number(aud.volume)) || 0.55) * (isGuardBreak ? 0.42 : (isHeavy ? 0.30 : 0.19))));

      /* Low sub-bass physical impact thump */
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      osc.type = isGuardBreak ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(isGuardBreak ? 168 : (isHeavy ? 142 : 118), t0);
      osc.frequency.exponentialRampToValueAtTime(isGuardBreak ? 42 : 48, t0 + (isGuardBreak ? 0.14 : 0.085));
      gain.gain.setValueAtTime(masterVol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + (isGuardBreak ? 0.15 : 0.09));
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + (isGuardBreak ? 0.155 : 0.095));

      /* Crisp metallic / arcane transient snap on heavy or guard-break blows */
      if (isHeavy || isGuardBreak) {
        var snapOsc = ctx.createOscillator();
        var snapGain = ctx.createGain();
        snapOsc.type = 'sine';
        snapOsc.frequency.setValueAtTime(isGuardBreak ? 760 : 540, t0);
        snapOsc.frequency.exponentialRampToValueAtTime(190, t0 + 0.065);
        snapGain.gain.setValueAtTime(masterVol * 0.55, t0);
        snapGain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.07);
        snapOsc.connect(snapGain);
        snapGain.connect(ctx.destination);
        snapOsc.start(t0);
        snapOsc.stop(t0 + 0.075);
      }
    } catch (_) {}
  }

  function spawn3dHitSlashSparkV255(w, attacker, enemy, isHeavy) {
    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v254.vfxScene;
    if (!enemy || !ensure3dSpellVfxPoolV254(sc) || !v254.sparkPool.length) return;

    var slot = null;
    for (var i = 0; i < v254.sparkPool.length; i++) {
      if (v254.sparkPool[i].life <= 0) { slot = v254.sparkPool[i]; break; }
    }
    if (!slot) slot = v254.sparkPool[0];

    var ex = Number.isFinite(enemy._renderX) ? enemy._renderX : (Number(enemy.x) || 0);
    var ez = Number.isFinite(enemy._renderZ) ? enemy._renderZ : (Number(enemy.z) || 0);
    var gy = getGroundYAtV254(w, ex, ez);
    var chestY = gy + (enemy.isBoss ? 1.38 : 1.06);

    var cid = (attacker && attacker.classId) || 'ironclad_vanguard';
    var pal = CLASS_IDENTITY_COLORS_V254[cid] || CLASS_IDENTITY_COLORS_V254.ironclad_vanguard;

    slot.maxLife = isHeavy ? 0.21 : 0.14;
    slot.life = slot.maxLife;
    slot.baseScale = (enemy.isBoss ? 1.35 : 1.0) * (v254.inHeavyGuardBreak ? 1.55 : (isHeavy ? 1.28 : 0.88));
    slot.roll = (Math.random() - 0.5) * 1.45;
    slot.mainMat.color.setHex(v254.inHeavyGuardBreak ? 0xfef08a : 0xffffff);
    slot.subMat.color.setHex(v254.inHeavyGuardBreak ? 0xf97316 : pal.primary);

    slot.grp.position.set(ex, chestY, ez);
    var rc = resolveRenderCoord();
    if (rc && rc.camera && rc.camera.position) {
      slot.grp.lookAt(rc.camera.position.x, rc.camera.position.y, rc.camera.position.z);
    }
    slot.grp.rotateZ(slot.roll);
    slot.grp.scale.setScalar(slot.baseScale * 0.72);
    slot.mBurst.scale.setScalar(0.65);
    slot.mainMat.opacity = 0.96;
    slot.subMat.opacity = 0.88;
    slot.grp.visible = true;
  }

  function cloneLightweightVisualHuskV255(srcRoot, outParent, depth) {
    var T = root.THREE;
    if (!T || !srcRoot || depth > 5) return 0;
    var count = 0;
    var kids = srcRoot.children || [];
    for (var i = 0; i < kids.length; i++) {
      var ch = kids[i];
      if (!ch || !ch.visible) continue;
      var nm = String(ch.name || '');
      if (nm.indexOf('Ring') >= 0 || nm.indexOf('Crest') >= 0 || nm.indexOf('Shadow') >= 0) continue;

      if ((ch.isMesh || ch.isSkinnedMesh) && ch.geometry && ch.material) {
        /* Share existing BufferGeometry & Material (zero WebGL allocations / zero leaks!) */
        var proxy = new T.Mesh(ch.geometry, ch.material);
        proxy.position.copy(ch.position);
        proxy.quaternion.copy(ch.quaternion);
        proxy.scale.copy(ch.scale);
        outParent.add(proxy);
        count++;
        if (count >= 14) return count;
      } else if (ch.children && ch.children.length > 0) {
        var subGrp = new T.Group();
        subGrp.position.copy(ch.position);
        subGrp.quaternion.copy(ch.quaternion);
        subGrp.scale.copy(ch.scale);
        var added = cloneLightweightVisualHuskV255(ch, subGrp, depth + 1);
        if (added > 0) {
          outParent.add(subGrp);
          count += added;
        }
        if (count >= 14) return count;
      }
    }
    return count;
  }

  function spawn3dEnemyDeathCollapseV255(w, enemy, attacker) {
    if (!w || !enemy || !enemy.id) return;
    recordBestiaryDefeatV255(enemy);
    var now = Date.now();
    if (v254.corpseSpawnedIds[enemy.id] && (now - v254.corpseSpawnedIds[enemy.id]) < 2500) return;
    v254.corpseSpawnedIds[enemy.id] = now;

    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v254.vfxScene;
    if (!ensure3dSpellVfxPoolV254(sc) || !v254.corpsePool.length) return;

    var slot = null;
    for (var i = 0; i < v254.corpsePool.length; i++) {
      if (v254.corpsePool[i].life <= 0) { slot = v254.corpsePool[i]; break; }
    }
    if (!slot) slot = v254.corpsePool[0];

    /* Clear any prior shared-geometry proxy children cleanly */
    while (slot.bodyPivot.children.length > 0) {
      slot.bodyPivot.remove(slot.bodyPivot.children[0]);
    }

    var ex = Number.isFinite(enemy._renderX) ? enemy._renderX : (Number(enemy.x) || 0);
    var ez = Number.isFinite(enemy._renderZ) ? enemy._renderZ : (Number(enemy.z) || 0);
    var gy = getGroundYAtV254(w, ex, ez);

    var rc = resolveRenderCoord();
    var monMap = rc && (rc.enemyMeshes || rc.monsterMeshes);
    var liveRig = monMap && monMap.get ? monMap.get(enemy.id) : null;
    var addedMeshes = 0;
    var rigScale = enemy.isBoss ? 1.32 : 1.0;

    if (liveRig) {
      rigScale = Math.max(0.65, Math.min(2.2, Number(liveRig.scale && liveRig.scale.y) || rigScale));
      addedMeshes = cloneLightweightVisualHuskV255(liveRig, slot.bodyPivot, 0);
      liveRig.visible = false;
    }

    /* Fallback dark-crimson silhouette soul-husk if skinned GLB had no static submeshes */
    if (addedMeshes === 0 && root.THREE) {
      var T = root.THREE;
      if (!v254.__huskFallbackGeo) {
        v254.__huskFallbackGeo = new T.CylinderGeometry(0.28, 0.38, 1.32, 8);
        v254.__huskFallbackGeo.translate(0, 0.66, 0);
        v254.__huskFallbackGeo.userData = { lfgShared: true };
        v254.__huskFallbackMat = new T.MeshBasicMaterial({ color: 0x7f1d1d, transparent: true, opacity: 0.85 });
        v254.__huskFallbackMat.userData = { lfgShared: true };
      }
      slot.bodyPivot.add(new T.Mesh(v254.__huskFallbackGeo, v254.__huskFallbackMat));
    }

    var fallYaw = attacker
      ? Math.atan2(ex - (Number(attacker.x) || 0), ez - (Number(attacker.z) || 0))
      : (Number(enemy.yaw) || 0);

    slot.maxLife = 0.46;
    slot.life = slot.maxLife;
    slot.fallYaw = fallYaw;
    slot.baseScale = rigScale;
    slot.grp.position.set(ex, gy, ez);
    slot.bodyPivot.rotation.set(0, fallYaw, 0);
    slot.bodyPivot.position.set(0, 0, 0);
    slot.bodyPivot.scale.setScalar(rigScale);
    slot.ashRing.scale.set(0.65, 0.65, 1);
    slot.ashMat.opacity = 0.82;
    slot.grp.visible = true;
  }

  function detectEnemyTransitionsForCollapseV255(world, hero) {
    if (!world || !Array.isArray(world.enemies)) return;
    var snap = v254.enemyAliveSnapshot;
    var seenNow = {};
    for (var i = 0; i < world.enemies.length; i++) {
      var en = world.enemies[i];
      if (!en || !en.id) continue;
      seenNow[en.id] = true;
      if (en.hp > 0) {
        snap[en.id] = { id: en.id, x: en.x, z: en.z, yaw: en.yaw, isBoss: !!en.isBoss };
      } else if (snap[en.id]) {
        spawn3dEnemyDeathCollapseV255(world, en, hero);
        delete snap[en.id];
      }
    }
    var oldIds = Object.keys(snap);
    for (var k = 0; k < oldIds.length; k++) {
      var oid = oldIds[k];
      if (!seenNow[oid]) {
        /* Enemy was spliced on defeat during engine step -- collapse its last snapshot! */
        if (world.inCombat) {
          spawn3dEnemyDeathCollapseV255(world, snap[oid], hero);
        }
        delete snap[oid];
      }
    }
  }

  function stepHitSparksAndDeathCollapseV255(w, stepDt) {
    for (var i = 0; i < v254.sparkPool.length; i++) {
      var sp = v254.sparkPool[i];
      if (sp.life <= 0) continue;
      sp.life -= stepDt;
      if (sp.life <= 0) {
        sp.grp.visible = false;
      } else {
        var prog = 1.0 - (sp.life / sp.maxLife);
        var fade = Math.max(0, 1.0 - prog);
        sp.grp.scale.setScalar(sp.baseScale * (0.72 + prog * 0.78));
        sp.mBurst.scale.setScalar(0.65 + prog * 1.15);
        sp.mainMat.opacity = 0.95 * fade;
        sp.subMat.opacity = 0.85 * fade;
      }
    }

    for (var c = 0; c < v254.corpsePool.length; c++) {
      var cp = v254.corpsePool[c];
      if (cp.life <= 0) continue;
      cp.life -= stepDt;
      if (cp.life <= 0) {
        cp.grp.visible = false;
        while (cp.bodyPivot.children.length > 0) {
          cp.bodyPivot.remove(cp.bodyPivot.children[0]);
        }
      } else {
        var p = 1.0 - (cp.life / cp.maxLife);
        /* Ease-in topple pitch to 85 degrees forward + sink into crimson ash ring */
        var pitch = Math.min(1.48, p * p * 1.85);
        cp.bodyPivot.rotation.set(pitch, cp.fallYaw, p * 0.22);
        cp.bodyPivot.position.y = -Math.max(0, (p - 0.45) * 0.82);
        var shrink = cp.baseScale * Math.max(0.28, 1.0 - Math.max(0, p - 0.55) * 1.45);
        cp.bodyPivot.scale.set(shrink, shrink, shrink);
        var ringExpand = 0.65 + p * 1.25;
        cp.ashRing.scale.set(ringExpand, ringExpand, 1);
        cp.ashMat.opacity = 0.82 * (1.0 - p);
      }
    }
  }

  function syncDarkCrimsonEnemyThreatCrestsV255(scene, world) {
    var T = root.THREE;
    if (!T || !scene || !world || isPregameMenuOpen() || world.zone === 'HOME') {
      for (var h = 0; h < v254.enemyCrestPool.length; h++) {
        v254.enemyCrestPool[h].grp.visible = false;
      }
      return;
    }

    if (!v254.enemyCrestPool.length || v254.enemyCrestScene !== scene) {
      v254.enemyCrestScene = scene;
      v254.enemyCrestPool = [];
      var holder = new T.Group();
      holder.name = 'LFG_V255_EnemyCrimsonCrests';
      scene.add(holder);

      var backGeo = new T.RingGeometry(0.46, 0.86, 22);
      backGeo.rotateX(-Math.PI * 0.5);
      var rimGeo = new T.RingGeometry(0.70, 0.84, 22);
      rimGeo.rotateX(-Math.PI * 0.5);
      var dirGeo = new T.ConeGeometry(0.12, 0.25, 4);
      dirGeo.rotateX(Math.PI * 0.5);
      dirGeo.translate(0, 0.02, 0.92);
      backGeo.userData = { lfgShared: true };
      rimGeo.userData = { lfgShared: true };
      dirGeo.userData = { lfgShared: true };

      for (var ci = 0; ci < 10; ci++) {
        var cg = new T.Group();
        var bMat = new T.MeshBasicMaterial({
          color: 0x1f0408, transparent: true, opacity: 0.62,
          side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5
        });
        var rMat = new T.MeshBasicMaterial({
          color: 0xdc2626, transparent: true, opacity: 0.90,
          side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5
        });
        bMat.userData = { lfgShared: true };
        rMat.userData = { lfgShared: true };
        var mBack = new T.Mesh(backGeo, bMat);
        var mRim = new T.Mesh(rimGeo, rMat);
        var mDir = new T.Mesh(dirGeo, rMat);
        cg.add(mBack, mRim, mDir);
        cg.traverse(function (n) { if (n && n.isMesh) n.renderOrder = 21; });
        cg.visible = false;
        holder.add(cg);
        v254.enemyCrestPool.push({ grp: cg, rimMat: rMat, backMat: bMat });
      }
    }

    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh || !Array.isArray(world.enemies)) {
      for (var k = 0; k < v254.enemyCrestPool.length; k++) v254.enemyCrestPool[k].grp.visible = false;
      return;
    }

    var hx = Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0);
    var hz = Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0);
    var maxCrestDist = (v254.qualityPreset === 'LOW') ? 21.0 : 28.0;
    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    var lockId = (HC && HC.lockedEnemyId) || world.hardLockedEnemyId || world.selectedUnitId || '';
    var rc = resolveRenderCoord();
    var monMap = rc && (rc.enemyMeshes || rc.monsterMeshes);

    var slotIdx = 0;
    var maxSlots = (v254.qualityPreset === 'LOW') ? 6 : v254.enemyCrestPool.length;

    for (var ei = 0; ei < world.enemies.length && slotIdx < maxSlots; ei++) {
      var en = world.enemies[ei];
      if (!en || en.hp <= 0) continue;
      var ex = Number.isFinite(en._renderX) ? en._renderX : (Number(en.x) || 0);
      var ez = Number.isFinite(en._renderZ) ? en._renderZ : (Number(en.z) || 0);
      var d = Math.hypot(ex - hx, ez - hz);
      var isHostileActive = !!(world.inCombat || en.__v090Aggroed || en.isBoss || en.id === lockId || d <= 14.5);
      if (!isHostileActive || d > maxCrestDist) continue;

      /* Subtle one-time dark-crimson ambient emissive rim on hostile monster meshes so silhouettes never look like allies */
      if (monMap && monMap.get && v254.qualityPreset !== 'LOW') {
        var rig = monMap.get(en.id);
        if (rig && !rig.__v255CrimsonTinted && typeof rig.traverse === 'function') {
          rig.__v255CrimsonTinted = true;
          rig.traverse(function (n) {
            if (!n || !(n.isMesh || n.isSkinnedMesh) || !n.material) return;
            var mats = Array.isArray(n.material) ? n.material : [n.material];
            for (var mi = 0; mi < mats.length; mi++) {
              var m = mats[mi];
              if (m && m.emissive && !m.__v254OrigEmSaved && typeof m.emissive.getHex === 'function') {
                if (m.emissive.getHex() === 0) {
                  m.emissive.setHex(0x450a0a);
                  m.emissiveIntensity = 0.34;
                }
                m.__v254OrigEmSaved = true;
                m.__v254OrigEmHex = m.emissive.getHex();
                m.__v254OrigEmInt = Number(m.emissiveIntensity) || 0.30;
              }
            }
          });
        }
      }

      var slot = v254.enemyCrestPool[slotIdx++];
      var gy = getGroundYAtV254(world, ex, ez);
      var isLocked = (en.id === lockId);
      var isTop = (Number(en.toppledTimer) > 0.05) || !!(en.statuses && en.statuses.BOSS_TOPPLED && en.statuses.BOSS_TOPPLED.timer > 0.05);
      var scMul = en.isBoss ? 1.55 : (isLocked ? 1.16 : 0.96);

      slot.grp.position.set(ex, gy + 0.095, ez);
      slot.grp.rotation.y = Number.isFinite(en.yaw) ? en.yaw : Math.atan2(hx - ex, hz - ez);
      slot.grp.scale.setScalar(scMul);
      slot.rimMat.color.setHex(isTop ? 0xfacc15 : (isLocked ? 0xef4444 : 0xb91c1c));
      slot.rimMat.opacity = (world.inCombat || isLocked) ? 0.92 : 0.56;
      slot.grp.visible = true;
    }

    for (var r = slotIdx; r < v254.enemyCrestPool.length; r++) {
      v254.enemyCrestPool[r].grp.visible = false;
    }
  }

  function beginHoldAtkChargeV255(sourceTag) {
    var w = resolveWorld();
    if (!w || w.pausedByStartMenu || isPregameMenuOpen() || w.zone === 'HOME') return;
    if (v254.atkHoldActive) return;
    v254.atkHoldActive = true;
    v254.atkHoldStartMs = Date.now();
    v254.atkHoldFired = false;
    v254.atkHoldSource = sourceTag || 'BTN';
  }

  function cancelOrFinishHoldAtkChargeV255() {
    if (!v254.atkHoldActive) return;
    v254.atkHoldActive = false;
    v254.atkHoldFired = false;
    if (typeof document !== 'undefined') {
      var pBtn = document.getElementById('primary-action-btn');
      if (pBtn) {
        pBtn.classList.remove('v255-atk-charging');
        pBtn.style.removeProperty('--v255-hold-deg');
      }
    }
  }

  function executeChargedHeavyGuardBreakV255(world, hero) {
    if (!world || !hero || hero.hp <= 0) return false;
    var cid = hero.classId || 'ironclad_vanguard';
    var isCleric = (cid === 'sanctum_cleric');
    var isMagus = (cid === 'arcane_magus');
    var isMelee = (!isCleric && !isMagus);
    var tgt = findLockedOrNearestEnemyV254(world, hero, isMelee ? 5.2 : 18.0);

    if (isMelee && tgt) {
      applyMagneticMeleeAutoStepV255(world, hero, tgt, 1.78, 5.10);
    }

    /* Reset action lock briefly so the charged heavy release always connects cleanly */
    if (hero.actionState && Number(hero.actionState.timer) < 0.25) {
      hero.actionState.timer = 0;
    }

    var savedAtk = hero.atk;
    v254.inHeavyGuardBreak = true;
    var didFire = false;
    try {
      if (!isCleric) {
        hero.atk = Math.round((Number(hero.atk) || 52) * 1.55);
      }
      didFire = (world.performPrimaryAction(hero, false) !== false);
    } finally {
      if (!isCleric) hero.atk = savedAtk;
      v254.inHeavyGuardBreak = false;
    }

    /* Restore +16 Resource (ESO-style heavy attack sustain!) + Choir Bell Charge */
    hero.resource = Math.min(hero.maxResource || 100, (Number(hero.resource) || 0) + 16);
    hero.__v086WeaveWindow = 0.95;
    if (world.inCombat) addChoirBellChargeV254(1, true);

    if (typeof document !== 'undefined') {
      var pBtn = document.getElementById('primary-action-btn');
      if (pBtn) {
        pBtn.classList.remove('v255-atk-charging');
        pBtn.classList.add('v255-atk-burst');
        setTimeout(function () { pBtn.classList.remove('v255-atk-burst'); }, 290);
      }
    }

    /* Sanctum Cleric strict 0.0 enemy damage rule: Charged Staff Pulse mends party + breaks enemy posture with 0 HP damage! */
    if (isCleric) {
      if (Array.isArray(world.party)) {
        for (var pi = 0; pi < world.party.length; pi++) {
          var pm = world.party[pi];
          if (pm && pm.hp > 0) {
            pm.hp = Math.min(pm.maxHp || 1400, pm.hp + Math.round((pm.maxHp || 1400) * 0.12));
          }
        }
      }
      applyClericGoldenAegisAndHasteV254(world, hero, true);
      if (tgt && tgt.hp > 0) {
        tryInterruptChannelingEnemyV254(world, hero, tgt, 'Charged Staff Pulse');
        if (typeof tgt.posture === 'number') {
          var cCap = tgt.maxPosture || 100;
          var wasTopC = (Number(tgt.toppledTimer) || 0) > 0;
          tgt.posture = Math.min(cCap, tgt.posture + 28);
          if (tgt.posture >= cCap && !wasTopC) {
            tgt.posture = 0;
            tgt.toppledTimer = 5.0;
            tgt.__v100ExposedTimer = 5.0;
            if (!tgt.statuses) tgt.statuses = {};
            tgt.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
            armReactiveTeraChainV254(world, hero, 'TOPPLE', null);
          }
        }
      }
      spawn3dImpactPillarV254(world, hero.x, hero.z, 0xfde047, 0x4ade80, 1.85, 0.50);
      playVisceralHitImpactSfxV255(true, true);
      showCombatToastV254('CHARGED SANCTUARY PULSE! (+12% Party Mend, +16 Magicka & +28 Posture Break!)');
      return true;
    }

    if (tgt && tgt.hp > 0) {
      tryInterruptChannelingEnemyV254(world, hero, tgt, 'Guard-Break');
      if (typeof tgt.posture === 'number') {
        var pCap = tgt.maxPosture || 100;
        var wasTop = (Number(tgt.toppledTimer) || 0) > 0;
        tgt.posture = Math.min(pCap, tgt.posture + 32);
        if (tgt.posture >= pCap && !wasTop) {
          tgt.posture = 0;
          tgt.toppledTimer = 5.0;
          tgt.__v100ExposedTimer = 5.0;
          if (!tgt.statuses) tgt.statuses = {};
          tgt.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
          armReactiveTeraChainV254(world, hero, 'TOPPLE', null);
        }
      }
      var pal = CLASS_IDENTITY_COLORS_V254[cid] || CLASS_IDENTITY_COLORS_V254.ironclad_vanguard;
      spawn3dImpactPillarV254(world, tgt.x, tgt.z, pal.primary, 0xfef08a, 1.65, 0.46);
      applySmoothAtomicHitImpactV254(world, hero, tgt, true, 0.28);
      if (world.callbacks && world.callbacks.onFct) {
        world.callbacks.onFct({ x: tgt.x, y: 1.56, z: tgt.z, text: 'GUARD-BREAK! (+32 Posture)', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: hero.id });
      }
      showCombatToastV254('CHARGED GUARD-BREAK! (+55% Heavy Strike, +32 Posture & +16 Resource!)');
    } else if (didFire) {
      playVisceralHitImpactSfxV255(true, true);
    }
    return didFire;
  }

  function stepHoldAtkGuardBreakChargeV255(world, hero) {
    /* Poll Gamepad R2 / RT (button 7) hold state cleanly during simulation step */
    if (root.navigator && typeof root.navigator.getGamepads === 'function') {
      try {
        var pads = root.navigator.getGamepads();
        var r2Down = false;
        if (pads) {
          for (var i = 0; i < pads.length; i++) {
            var gp = pads[i];
            var b7 = gp && gp.connected && gp.buttons && gp.buttons[7];
            if (b7 && (b7.pressed || Number(b7.value) > 0.55)) { r2Down = true; break; }
          }
        }
        if (r2Down && !v254.prevGpR2Down) beginHoldAtkChargeV255('GP_R2');
        else if (!r2Down && v254.prevGpR2Down && v254.atkHoldSource === 'GP_R2') cancelOrFinishHoldAtkChargeV255();
        v254.prevGpR2Down = r2Down;
      } catch (_) {}
    }

    if (!v254.atkHoldActive || !world || world.pausedByStartMenu || !hero || hero.hp <= 0) return;

    var heldMs = Date.now() - v254.atkHoldStartMs;
    if (typeof document !== 'undefined' && heldMs >= 115 && !v254.atkHoldFired) {
      var pBtn = document.getElementById('primary-action-btn');
      if (pBtn) {
        var ratio = Math.min(1.0, (heldMs - 115) / 305);
        pBtn.classList.add('v255-atk-charging');
        pBtn.style.setProperty('--v255-hold-deg', Math.round(ratio * 360) + 'deg');
      }
    }

    if (heldMs >= 420 && !v254.atkHoldFired) {
      v254.atkHoldFired = true;
      executeChargedHeavyGuardBreakV255(world, hero);
      /* Allow continuous heavy chain if player keeps holding ATK for another 0.62s! */
      v254.atkHoldStartMs = Date.now() + 200;
      v254.atkHoldFired = false;
    }
  }

  function installHoldAtkGuardBreakListenersV255() {
    if (typeof document === 'undefined' || document.__v255HoldAtkBound) return;
    document.__v255HoldAtkBound = true;

    document.addEventListener('pointerdown', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('#primary-action-btn')) {
        beginHoldAtkChargeV255('BTN');
        return;
      }
      /* Support PC Action-Cam LMB hold on 3D canvas */
      if (ev.button === 0 && (t.id === 'webgl-canvas' || t.id === 'camera-pan-zone') && document.pointerLockElement) {
        beginHoldAtkChargeV255('LMB');
      }
    }, { capture: true, passive: true });

    root.addEventListener('pointerup', cancelOrFinishHoldAtkChargeV255, { capture: true, passive: true });
    root.addEventListener('pointercancel', cancelOrFinishHoldAtkChargeV255, { capture: true, passive: true });
    root.addEventListener('blur', cancelOrFinishHoldAtkChargeV255);

    root.addEventListener('keydown', function (ev) {
      if (!ev || !ev.key || ev.repeat) return;
      var tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = ev.key.toLowerCase();
      if (k === ' ') {
        beginHoldAtkChargeV255('KEY');
      }
    }, true);

    root.addEventListener('keyup', function (ev) {
      if (!ev || !ev.key) return;
      if (ev.key === ' ' && v254.atkHoldSource === 'KEY') {
        cancelOrFinishHoldAtkChargeV255();
      }
    }, true);
  }

  /* ==========================================================================
   * 8H. PHASE 2B (?v=255d): TWO-SHOP TOME SPLIT (ARTISAN WORKSHOP VS
   *     SOVEREIGN TREASURY) & 18-ESTATE STICKY FILTER BAR
   * ========================================================================== */
  var WORKSHOP_EXTRA_PROPS_V255 = [
    {
      furnId: 'furn_ws_ashenhold_oak_table',
      label: 'Ashenhold Cloister Oak Banquet Table',
      tier: 'EARNABLE',
      wsGroup: 'TABLES_RACKS',
      isInteractive: false,
      baseSchmeckles: 0,
      stampCost: 1,
      goldCraftCost: 220,
      hx: 1.15, hz: 0.68,
      desc: 'In-Game Artisan Workshop: Heavy ashlar-braced oak feasting table set with pewter goblets and First-Bell runner.'
    },
    {
      furnId: 'furn_ws_qadiran_mosaic_fountain',
      label: 'Qadiran Turquoise Qanat Courtyard Basin',
      tier: 'EARNABLE',
      wsGroup: 'INTERACTIVE',
      isInteractive: true,
      baseSchmeckles: 0,
      stampCost: 2,
      goldCraftCost: 420,
      hx: 0.92, hz: 0.92,
      desc: 'In-Game Artisan Workshop: Octagonal sandstone fountain tiled in oasis turquoise mosaic with a smoked-copper spout.'
    },
    {
      furnId: 'furn_ws_kurgan_salt_hearth',
      label: 'Kurgan Ward-Salt Highland Firepit',
      tier: 'EARNABLE',
      wsGroup: 'HEARTH_LIGHT',
      isInteractive: true,
      baseSchmeckles: 0,
      stampCost: 1,
      goldCraftCost: 240,
      hx: 0.86, hz: 0.86,
      desc: 'In-Game Artisan Workshop: Ringed highland halite-and-iron hearthstone radiating steady ember warmth.'
    },
    {
      furnId: 'furn_ws_reedhaven_canal_lantern',
      label: 'Reedhaven Songsmith Canal Lantern Post',
      tier: 'EARNABLE',
      wsGroup: 'HEARTH_LIGHT',
      isInteractive: true,
      baseSchmeckles: 0,
      stampCost: 1,
      goldCraftCost: 210,
      hx: 0.45, hz: 0.45,
      desc: 'In-Game Artisan Workshop: Living-iron Shepherd arch suspending a bioluminescent emerald marsh lantern.'
    },
    {
      furnId: 'furn_ws_frostbridge_weapon_rack',
      label: 'Frostbridge Rime-Steel Armory Rack',
      tier: 'EARNABLE',
      wsGroup: 'TABLES_RACKS',
      isInteractive: false,
      baseSchmeckles: 0,
      stampCost: 2,
      goldCraftCost: 380,
      hx: 0.95, hz: 0.48,
      desc: 'In-Game Artisan Workshop: Carved Fjord timber weapon stand displaying rime-forged broadswords and highland spears.'
    },
    {
      furnId: 'furn_ws_thalassa_helm_lectern',
      label: 'Thalassa Brass Navigator Wheel & Chart Stand',
      tier: 'EARNABLE',
      wsGroup: 'TABLES_RACKS',
      isInteractive: true,
      baseSchmeckles: 0,
      stampCost: 2,
      goldCraftCost: 400,
      hx: 0.64, hz: 0.58,
      desc: 'In-Game Artisan Workshop: Corsair-bronze ship wheel mounted beside an open sea-chart chronicler lectern.'
    }
  ];

  var WORKSHOP_SVG_ICON_V255 = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#4ade80" stroke-width="1.9"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2-2 2.6-2.6z"/><path d="M5 5l3 3"/></svg>';
  var TREASURY_SVG_ICON_V255 = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fde047" stroke-width="1.9"><path d="M3 8l4.2 3.5L12 5l4.8 6.5L21 8l-2 11H5L3 8z" fill="#facc15" fill-opacity="0.22"/><line x1="5" y1="21" x2="19" y2="21"/></svg>';

  function injectPhase2bShopAndEstateStylesV255() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v255-phase2b-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v255-phase2b-styles';
    st.textContent = [
      /* 1. Two-Shop Tome Split (#emporium-modal Workshop vs Treasury) */
      '#v255-shop-mode-switcher {',
      '  display: grid; grid-template-columns: 1fr 1fr; gap: 6px; width: 100%;',
      '  padding: 5px; border-radius: 10px; background: rgba(9, 8, 20, 0.92);',
      '  border: 1px solid rgba(212, 175, 55, 0.35); flex-shrink: 0;',
      '}',
      '.v255-shop-mode-tab {',
      '  display: flex; align-items: center; justify-content: center; gap: 6px;',
      '  padding: 7px 10px; border-radius: 8px; cursor: pointer; font-weight: 900; font-size: 11px;',
      '  font-family: "Cinzel", Georgia, serif; border: 1.5px solid transparent;',
      '  background: rgba(20, 18, 38, 0.72); color: #94a3b8; transition: all 0.14s ease;',
      '}',
      '.v255-shop-mode-tab.ws-active {',
      '  background: linear-gradient(135deg, rgba(6, 78, 59, 0.95), rgba(4, 120, 87, 0.92)) !important;',
      '  border-color: #6ee7b7 !important; color: #ecfdf5 !important;',
      '  box-shadow: 0 0 14px rgba(52, 211, 153, 0.35);',
      '}',
      '.v255-shop-mode-tab.tr-active {',
      '  background: linear-gradient(135deg, rgba(120, 53, 15, 0.96), rgba(88, 28, 135, 0.92)) !important;',
      '  border-color: #fde047 !important; color: #fffbeb !important;',
      '  box-shadow: 0 0 14px rgba(250, 204, 21, 0.38);',
      '}',
      '#v255-workshop-earner-banner {',
      '  padding: 6px 10px; border-radius: 8px; font-size: 10.6px; font-weight: 800;',
      '  background: linear-gradient(135deg, rgba(6, 78, 59, 0.55), rgba(15, 23, 42, 0.92));',
      '  border: 1px solid rgba(110, 231, 183, 0.55); color: #a7f3d0; flex-shrink: 0;',
      '  display: none; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;',
      '}',
      'html body #emporium-modal[data-v255-shopmode="WORKSHOP"] #emp-sale-banner,',
      'html body #emporium-modal[data-v255-shopmode="WORKSHOP"] #emp-pane-treasury,',
      'html body #emporium-modal[data-v255-shopmode="WORKSHOP"] .v255-treasury-only-row {',
      '  display: none !important;',
      '}',
      'html body #emporium-modal[data-v255-shopmode="WORKSHOP"] #v255-workshop-earner-banner {',
      '  display: flex !important;',
      '}',
      '#v255-split-cat-bar {',
      '  display: flex; gap: 5px; flex-wrap: wrap; align-items: center; flex-shrink: 0;',
      '}',
      'html body #emporium-modal .v255-legacy-empcat-hidden { display: none !important; }',

      /* 2. 18-Estate Modal Pinned Sticky Filter Bar & Independent Card Scroller */
      'html body #estate-modal .modal-card {',
      '  max-height: 90dvh !important; overflow: hidden !important;',
      '  display: flex !important; flex-direction: column !important; gap: 7px !important;',
      '}',
      '#v255-estate-sticky-filter-bar {',
      '  position: sticky; top: 0; z-index: 9; flex-shrink: 0;',
      '  display: flex; flex-direction: column; gap: 5px;',
      '  padding: 7px 9px; border-radius: 10px;',
      '  background: linear-gradient(180deg, rgba(20, 17, 38, 0.98), rgba(12, 10, 24, 0.98));',
      '  border: 1px solid rgba(212, 175, 55, 0.48);',
      '  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.65);',
      '}',
      '#estate-charter-list {',
      '  flex: 1 1 auto !important; min-height: 0 !important;',
      '  overflow-y: auto !important; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;',
      '  padding-right: 3px !important;',
      '}',
      '.v255-est-filter-row {',
      '  display: flex; gap: 4px; flex-wrap: wrap; align-items: center;',
      '}',
      '.v255-est-filter-lbl {',
      '  font-size: 9.1px; font-weight: 900; color: #93c5fd; text-transform: uppercase;',
      '  letter-spacing: 0.35px; margin-right: 2px;',
      '}',
      '.v255-est-pill {',
      '  padding: 3px 8px !important; font-size: 9.4px !important; border-radius: 7px !important;',
      '}',
      '.v255-est-pill.owned-active {',
      '  background: linear-gradient(135deg, #065f46, #059669) !important;',
      '  border-color: #6ee7b7 !important; color: #ecfdf5 !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function registerWorkshopExtraPropsAnd3dMeshesV255() {
    var Eng = root.LFGEngine;
    if (!Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) return;

    if (!v254.workshopPropsRegistered) {
      v254.workshopPropsRegistered = true;
      if (root.LFGPolishV242 && typeof root.LFGPolishV242.renderFullWidthArtisanShopGridV242 === 'function') {
        /* Ensure v242's +12 catalog items are registered first before appending our +6 Workshop items */
        try {
          var modalTmp = typeof document !== 'undefined' ? document.getElementById('emporium-modal') : null;
          if (modalTmp && !modalTmp.classList.contains('active')) {
            /* Trigger catalog expansion safely */
          }
        } catch (_) {}
      }

      var addedAny = false;
      for (var i = 0; i < WORKSHOP_EXTRA_PROPS_V255.length; i++) {
        var wp = WORKSHOP_EXTRA_PROPS_V255[i];
        var exists = Eng.ARTISAN_EMPORIUM_CATALOG.some(function (x) { return x && x.furnId === wp.furnId; });
        if (!exists) {
          Eng.ARTISAN_EMPORIUM_CATALOG.push(Object.assign({ id: wp.furnId, category: 'EARNABLE' }, wp));
          addedAny = true;
        }
        if (Eng.EMPORIUM_ITEM_MAP && typeof Eng.EMPORIUM_ITEM_MAP.set === 'function' && !Eng.EMPORIUM_ITEM_MAP.has(wp.furnId)) {
          Eng.EMPORIUM_ITEM_MAP.set(wp.furnId, wp);
        }
      }

      if (addedAny && root.LFGAlphaV244 && root.LFGAlphaV244.state) {
        root.LFGAlphaV244.state.svgPrepopulatedCount = 0;
        if (typeof root.LFGAlphaV244.buildLightweightSvgDataUriV244 === 'function') {
          var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
          var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
          var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
          for (var k = 0; k < WORKSHOP_EXTRA_PROPS_V255.length; k++) {
            var it = WORKSHOP_EXTRA_PROPS_V255[k];
            var uri = root.LFGAlphaV244.buildLightweightSvgDataUriV244(it);
            if (P242 && P242.empIllustCache) P242.empIllustCache[it.furnId] = uri;
            if (H85 && H85.empThumbCache) {
              H85.empThumbCache[it.furnId] = uri;
              H85.empThumbCache['__v100Real_' + it.furnId] = true;
            }
            if (P2 && P2.decorIconCache) P2.decorIconCache[it.furnId] = uri;
          }
        }
      }
    }

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    var T = root.THREE;
    if (GWM && GWM.prototype && T && !GWM.prototype.__v255WorkshopMeshesHooked) {
      GWM.prototype.__v255WorkshopMeshesHooked = true;
      var prevBuildFurn = GWM.prototype.buildEmporiumFurnitureMesh;
      GWM.prototype.buildEmporiumFurnitureMesh = function (furnId, uid) {
        var fid = String(furnId || '');
        var TH = this.THREE || T;
        var mk = function (c, r, m, ec, ei) {
          var o = { color: c, roughness: r !== undefined ? r : 0.5, metalness: m !== undefined ? m : 0.2 };
          if (ec !== undefined) { o.emissive = ec; o.emissiveIntensity = ei !== undefined ? ei : 0.65; }
          return new TH.MeshStandardMaterial(o);
        };

        if (fid === 'furn_ws_ashenhold_oak_table') {
          var gT = new TH.Group();
          var slab = new TH.Mesh(new TH.BoxGeometry(2.15, 0.13, 1.18), mk(0x4a2c16, 0.68, 0.10));
          slab.position.y = 0.80;
          var runner = new TH.Mesh(new TH.BoxGeometry(2.17, 0.03, 0.36), mk(0x991b1b, 0.72, 0.08));
          runner.position.y = 0.87;
          gT.add(slab, runner);
          [[-0.86, -0.44], [0.86, -0.44], [-0.86, 0.44], [0.86, 0.44]].forEach(function (p) {
            var leg = new TH.Mesh(new TH.BoxGeometry(0.13, 0.80, 0.13), mk(0x332012, 0.75, 0.08));
            leg.position.set(p[0], 0.40, p[1]);
            gT.add(leg);
          });
          [-0.55, 0, 0.55].forEach(function (gx) {
            var cup = new TH.Mesh(new TH.CylinderGeometry(0.06, 0.045, 0.14, 8), mk(0xd4af37, 0.28, 0.85));
            cup.position.set(gx, 0.95, 0);
            gT.add(cup);
          });
          return gT;
        }
        if (fid === 'furn_ws_qadiran_mosaic_fountain') {
          var gF = new TH.Group();
          var basin = new TH.Mesh(new TH.CylinderGeometry(1.05, 0.92, 0.44, 8), mk(0xb45309, 0.55, 0.18));
          basin.position.y = 0.22;
          var water = new TH.Mesh(new TH.CylinderGeometry(0.92, 0.92, 0.06, 8), mk(0x06b6d4, 0.15, 0.25, 0x0891b2, 0.45));
          water.position.y = 0.43;
          var pillar = new TH.Mesh(new TH.CylinderGeometry(0.16, 0.22, 1.05, 8), mk(0xd97706, 0.35, 0.72));
          pillar.position.y = 0.65;
          var plume = new TH.Mesh(new TH.SphereGeometry(0.20, 10, 8), mk(0x67e8f9, 0.12, 0.1, 0x22d3ee, 0.75));
          plume.position.y = 1.24;
          gF.add(basin, water, pillar, plume);
          return gF;
        }
        if (fid === 'furn_ws_kurgan_salt_hearth') {
          var gH = new TH.Group();
          var ring = new TH.Mesh(new TH.CylinderGeometry(0.86, 0.96, 0.30, 10), mk(0x475569, 0.65, 0.22));
          ring.position.y = 0.15;
          var coals = new TH.Mesh(new TH.CylinderGeometry(0.68, 0.68, 0.10, 10), mk(0x7c2d12, 0.5, 0.1, 0xea580c, 0.8));
          coals.position.y = 0.31;
          var flame = new TH.Mesh(new TH.ConeGeometry(0.38, 0.78, 7), mk(0xf97316, 0.2, 0.05, 0xfacc15, 0.9));
          flame.position.y = 0.68;
          gH.add(ring, coals, flame);
          return gH;
        }
        if (fid === 'furn_ws_reedhaven_canal_lantern') {
          var gL = new TH.Group();
          var base = new TH.Mesh(new TH.CylinderGeometry(0.24, 0.32, 0.20, 8), mk(0x1e293b, 0.55, 0.5));
          base.position.y = 0.10;
          var post = new TH.Mesh(new TH.CylinderGeometry(0.055, 0.07, 2.15, 8), mk(0x064e3b, 0.45, 0.65));
          post.position.y = 1.15;
          var arm = new TH.Mesh(new TH.BoxGeometry(0.56, 0.06, 0.06), mk(0xd97706, 0.35, 0.75));
          arm.position.set(0.24, 2.18, 0);
          var orb = new TH.Mesh(new TH.OctahedronGeometry(0.20, 0), mk(0x34d399, 0.15, 0.1, 0x4ade80, 0.95));
          orb.position.set(0.46, 1.94, 0);
          gL.add(base, post, arm, orb);
          return gL;
        }
        if (fid === 'furn_ws_frostbridge_weapon_rack') {
          var gR = new TH.Group();
          var frameB = new TH.Mesh(new TH.BoxGeometry(1.65, 0.12, 0.56), mk(0x334155, 0.6, 0.25));
          frameB.position.y = 0.06;
          var postL = new TH.Mesh(new TH.BoxGeometry(0.10, 1.55, 0.10), mk(0x1e293b, 0.65, 0.2));
          postL.position.set(-0.72, 0.80, 0);
          var postR = postL.clone(); postR.position.x = 0.72;
          var bar = new TH.Mesh(new TH.BoxGeometry(1.56, 0.09, 0.12), mk(0x475569, 0.5, 0.4));
          bar.position.y = 1.32;
          gR.add(frameB, postL, postR, bar);
          [-0.44, -0.15, 0.15, 0.44].forEach(function (bx) {
            var blade = new TH.Mesh(new TH.BoxGeometry(0.07, 1.28, 0.03), mk(0xbae6fd, 0.22, 0.88, 0x38bdf8, 0.22));
            blade.position.set(bx, 0.78, 0.04);
            gR.add(blade);
          });
          return gR;
        }
        if (fid === 'furn_ws_thalassa_helm_lectern') {
          var gW = new TH.Group();
          var ped = new TH.Mesh(new TH.CylinderGeometry(0.26, 0.34, 0.16, 10), mk(0x155e75, 0.5, 0.35));
          ped.position.y = 0.08;
          var col = new TH.Mesh(new TH.CylinderGeometry(0.08, 0.10, 1.12, 8), mk(0x451a03, 0.65, 0.15));
          col.position.y = 0.64;
          var wheel = new TH.Mesh(new TH.TorusGeometry(0.42, 0.045, 8, 18), mk(0xd4af37, 0.26, 0.88));
          wheel.position.set(0, 1.22, 0.08);
          var chart = new TH.Mesh(new TH.BoxGeometry(0.56, 0.05, 0.40), mk(0xfef3c7, 0.75, 0.05));
          chart.position.set(0, 1.06, -0.14);
          chart.rotation.x = 0.35;
          gW.add(ped, col, wheel, chart);
          return gW;
        }
        return typeof prevBuildFurn === 'function' ? prevBuildFurn.apply(this, arguments) : new TH.Group();
      };
    }
  }

  function isWorkshopEarnableItemV255(it) {
    if (!it || !it.furnId) return false;
    var tierUp = String(it.tier || '').toUpperCase();
    return tierUp === 'EARNABLE' || (!it.isBundle && Number(it.baseSchmeckles || 0) <= 0);
  }

  function classifyWorkshopGroupV255(it) {
    if (!it) return 'OTHER';
    if (it.wsGroup) return it.wsGroup;
    var tag = (String(it.furnId || '') + ' ' + String(it.label || '')).toLowerCase();
    if (/hearth|brazier|lantern|candle|chandelier|lamp|fire|torch/.test(tag)) return 'HEARTH_LIGHT';
    if (/table|banquet|rack|bench|alembic|stand|lectern|shrine|bonsai|shelf|arch/.test(tag)) return 'TABLES_RACKS';
    if (it.isInteractive || (it.interactiveKind && it.interactiveKind !== 'NONE')) return 'INTERACTIVE';
    return 'TABLES_RACKS';
  }

  function getIllustrationForFurnV255(it) {
    if (!it) return '';
    if (root.LFGAlphaV244 && typeof root.LFGAlphaV244.buildLightweightSvgDataUriV244 === 'function') {
      return root.LFGAlphaV244.buildLightweightSvgDataUriV244(it);
    }
    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    if (P242 && P242.empIllustCache && P242.empIllustCache[it.furnId]) {
      return P242.empIllustCache[it.furnId];
    }
    return '';
  }

  function craftWorkshopPropV255(furnId, preferGold) {
    var Eng = root.LFGEngine;
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG) || !ss || !ss.profile || !furnId) return false;
    if (w && w.inCombat) {
      showCombatToastV254('Finish active combat before crafting or placing Estate furnishings!');
      return false;
    }

    var itemDef = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === furnId; });
    if (!itemDef) return false;
    var p = ss.profile;
    if (!p.ownedFurnishingCounts) p.ownedFurnishingCounts = {};
    var owned = Number(p.ownedFurnishingCounts[furnId]) || 0;

    if (owned > 0 && w && w.zone === 'HOME' && typeof w.spawnNewPlacedFurniture === 'function') {
      var sp = w.spawnNewPlacedFurniture(furnId, false);
      if (sp && sp.ok) {
        showCombatToastV254('Placed [' + itemDef.label + '] 2.8m ahead in your Estate!');
      }
      v254.lastSplitShopSig = '';
      renderSplitShopModalV255(true);
      return true;
    }

    var needTally = Math.max(0, Number(itemDef.stampCost) || 0);
    var goldCost = Math.max(180, Number(itemDef.goldCraftCost) || (Math.max(1, needTally) * 200));
    var haveTally = readUnifiedGuildTalliesV255(p);
    var haveGold = Math.max(0, Math.floor(Number(p.gold) || 0));

    if (needTally === 0) {
      p.ownedFurnishingCounts[furnId] = owned + 1;
      if (typeof ss.save === 'function') ss.save();
      showCombatToastV254('Claimed Starter Workshop Prop [' + itemDef.label + ']!');
    } else if (!preferGold && haveTally >= needTally) {
      writeUnifiedGuildTalliesV255(p, haveTally - needTally);
      p.ownedFurnishingCounts[furnId] = owned + 1;
      if (typeof ss.save === 'function') ss.save();
      showCombatToastV254('Crafted [' + itemDef.label + '] (-' + needTally + ' Guild ' + (needTally === 1 ? 'Tally' : 'Tallies') + ')!');
    } else if (haveGold >= goldCost) {
      p.gold = haveGold - goldCost;
      p.ownedFurnishingCounts[furnId] = owned + 1;
      if (typeof ss.save === 'function') ss.save();
      showCombatToastV254('Crafted [' + itemDef.label + '] (-' + goldCost + 'g Sanctuary Workshop Gold)!');
    } else {
      showCombatToastV254('Requires ' + needTally + ' Guild Tally (or ' + goldCost + 'g Gold) to craft [' + itemDef.label + '].');
      return false;
    }

    var balEl = typeof document !== 'undefined' ? document.getElementById('emp-schmeckle-balance') : null;
    if (balEl) balEl.textContent = '';
    v254.lastSplitShopSig = '';
    renderSplitShopModalV255(true);
    return true;
  }

  function commissionTreasuryPropV255(furnId) {
    var Eng = root.LFGEngine;
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG) || !ss || !ss.profile || !furnId) return false;
    if (w && w.inCombat) {
      showCombatToastV254('Finish active combat before commissioning Estate furnishings!');
      return false;
    }

    var itemDef = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === furnId; });
    if (!itemDef) return false;
    var p = ss.profile;
    if (!p.ownedFurnishingCounts) p.ownedFurnishingCounts = {};
    var owned = Number(p.ownedFurnishingCounts[furnId]) || 0;

    if (owned > 0 && !itemDef.isBundle && w && w.zone === 'HOME' && typeof w.spawnNewPlacedFurniture === 'function') {
      var sp = w.spawnNewPlacedFurniture(furnId, false);
      if (sp && sp.ok) showCombatToastV254('Placed [' + itemDef.label + '] 2.8m ahead in your Estate!');
      v254.lastSplitShopSig = '';
      renderSplitShopModalV255(true);
      return true;
    }

    var sale = ss.getActiveSaleState ? ss.getActiveSaleState() : { discountPct: 0 };
    var pr = Eng.computeEmporiumItemPrice
      ? Eng.computeEmporiumItemPrice(furnId, sale)
      : { finalPrice: Number(itemDef.baseSchmeckles) || 220 };
    var costSchm = Math.max(0, Number(pr && pr.finalPrice !== undefined ? pr.finalPrice : itemDef.baseSchmeckles) || 0);
    var haveSchm = Math.max(0, Math.floor(Number(p.schmeckles) || 0));

    if (haveSchm < costSchm) {
      showCombatToastV254('Requires ' + costSchm + ' Schmeckles for [' + itemDef.label + '] (You have ' + haveSchm + '). Opening Charter Packs & Writ Unsealing!');
      openSplitShopModalV255('TREASURY', 'WRITS');
      return false;
    }

    if (typeof ss.purchaseEmporiumFurnishing === 'function') {
      var natRes = ss.purchaseEmporiumFurnishing(furnId, false);
      if (natRes && natRes.ok) {
        showCombatToastV254('Commissioned [' + itemDef.label + ']!');
        var bal1 = typeof document !== 'undefined' ? document.getElementById('emp-schmeckle-balance') : null;
        if (bal1) bal1.textContent = '';
        v254.lastSplitShopSig = '';
        renderSplitShopModalV255(true);
        return true;
      }
    }

    p.schmeckles = haveSchm - costSchm;
    p.ownedFurnishingCounts[furnId] = owned + 1;
    if (itemDef.isBundle && Array.isArray(itemDef.bundleItems)) {
      for (var bi = 0; bi < itemDef.bundleItems.length; bi++) {
        var subId = itemDef.bundleItems[bi];
        p.ownedFurnishingCounts[subId] = (Number(p.ownedFurnishingCounts[subId]) || 0) + 1;
      }
      showCombatToastV254('Commissioned Combo [' + itemDef.label + '] (' + itemDef.bundleItems.length + ' props added)!');
    } else {
      showCombatToastV254('Commissioned [' + itemDef.label + '] (Owned: x' + (owned + 1) + ')!');
    }
    if (typeof ss.save === 'function') ss.save();

    var balEl = typeof document !== 'undefined' ? document.getElementById('emp-schmeckle-balance') : null;
    if (balEl) balEl.textContent = '';
    v254.lastSplitShopSig = '';
    renderSplitShopModalV255(true);
    return true;
  }

  function ensureShopTileGridContainerV255(catPane) {
    if (typeof document === 'undefined' || !catPane) return null;
    var grid = document.getElementById('v085-emp-tile-grid');
    if (!grid) {
      var origGrid = document.getElementById('emp-catalog-grid');
      grid = document.createElement('div');
      grid.id = 'v085-emp-tile-grid';
      if (origGrid && origGrid.parentNode === catPane) {
        origGrid.style.display = 'none';
        catPane.insertBefore(grid, origGrid);
      } else {
        catPane.appendChild(grid);
      }
    }
    return grid;
  }

  function renderSplitShopModalV255(forceRebuild) {
    if (typeof document === 'undefined') return;
    injectPhase2bShopAndEstateStylesV255();
    registerWorkshopExtraPropsAnd3dMeshesV255();

    var modal = document.getElementById('emporium-modal');
    if (!modal || !modal.classList.contains('active')) return;

    var card = modal.querySelector('.modal-card');
    var catPane = document.getElementById('emp-pane-catalog');
    var trPane = document.getElementById('emp-pane-treasury');
    var Eng = root.LFGEngine;
    var ss = resolveSaveStore();
    if (!card || !catPane || !Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG) || !ss || !ss.profile) return;

    var mode = (v254.activeShopMode === 'TREASURY') ? 'TREASURY' : 'WORKSHOP';
    modal.setAttribute('data-v255-shopmode', mode);

    /* 1. Mount Two-Shop Mode Switcher & Free Workshop Banner Once */
    var hdrRow = card.firstElementChild;
    var switcher = document.getElementById('v255-shop-mode-switcher');
    if (!switcher && hdrRow) {
      switcher = document.createElement('div');
      switcher.id = 'v255-shop-mode-switcher';
      switcher.innerHTML =
        '<button type="button" class="v255-shop-mode-tab" data-v255shopmode="WORKSHOP">' +
          WORKSHOP_SVG_ICON_V255 + '<span>Artisan Workshop (Tallies &amp; Gold)</span>' +
        '</button>' +
        '<button type="button" class="v255-shop-mode-tab" data-v255shopmode="TREASURY">' +
          TREASURY_SVG_ICON_V255 + '<span>Sovereign Treasury (Schmeckles &amp; Writs)</span>' +
        '</button>';
      card.insertBefore(switcher, hdrRow.nextSibling);
    }

    var wsBanner = document.getElementById('v255-workshop-earner-banner');
    if (!wsBanner && switcher) {
      wsBanner = document.createElement('div');
      wsBanner.id = 'v255-workshop-earner-banner';
      wsBanner.innerHTML =
        '<span>&#9874; <strong>100% Free In-Game Crafting:</strong> Earn Guild Tallies &amp; Gold from Daily Charters, Quests &amp; Dungeons to craft Estate furnishings.</span>' +
        '<span class="pill" style="color:#6ee7b7;border-color:#34d399;font-size:9.2px;">Zero Schmeckles Required</span>';
      card.insertBefore(wsBanner, switcher.nextSibling);
    }

    /* Tag legacy treasury tab row & gift row so Workshop mode hides them cleanly via CSS */
    var empTabBtn = modal.querySelector('[data-emptab="emp-pane-catalog"]');
    if (empTabBtn && empTabBtn.parentElement && empTabBtn.parentElement !== card) {
      empTabBtn.parentElement.classList.add('v255-treasury-only-row');
    }
    var giftInp = document.getElementById('emp-gift-recipient');
    if (giftInp && giftInp.parentElement && giftInp.parentElement !== catPane) {
      giftInp.parentElement.classList.add('v255-treasury-only-row');
    }
    var legacyCatBtn = catPane.querySelector('[data-empcat]');
    if (legacyCatBtn && legacyCatBtn.parentElement && legacyCatBtn.parentElement.id !== 'v255-split-cat-bar') {
      legacyCatBtn.parentElement.classList.add('v255-legacy-empcat-hidden');
    }

    var splitCatBar = document.getElementById('v255-split-cat-bar');
    if (!splitCatBar) {
      splitCatBar = document.createElement('div');
      splitCatBar.id = 'v255-split-cat-bar';
      catPane.insertBefore(splitCatBar, catPane.firstChild);
    }

    /* 2. Sync Header Title, Mode Tabs & Mode-Aware Balance Pill */
    var hdrStrong = hdrRow ? hdrRow.querySelector('strong') : null;
    var wantTitle = (mode === 'WORKSHOP')
      ? 'Artisan Workshop -- Free Guild Tally & Gold Estate Crafting'
      : 'Sovereign Treasury -- Cosmetic Relics, Bundles & Charter Writs (Zero P2W)';
    if (hdrStrong && hdrStrong.textContent !== wantTitle) {
      hdrStrong.textContent = wantTitle;
    }

    var mBtns = switcher ? switcher.querySelectorAll('[data-v255shopmode]') : [];
    for (var mi = 0; mi < mBtns.length; mi++) {
      var mVal = mBtns[mi].getAttribute('data-v255shopmode');
      mBtns[mi].classList.toggle('ws-active', mode === 'WORKSHOP' && mVal === 'WORKSHOP');
      mBtns[mi].classList.toggle('tr-active', mode === 'TREASURY' && mVal === 'TREASURY');
    }

    var p = ss.profile;
    var balEl = document.getElementById('emp-schmeckle-balance');
    if (balEl) balEl.textContent = ''; /* Triggers steady mode-aware getter/setter */
    var trBalEl = document.getElementById('treasury-schmeckle-balance');
    if (trBalEl) {
      var schmTxt = Math.max(0, Math.floor(Number(p.schmeckles) || 0)).toLocaleString() + ' Schmeckles';
      if (trBalEl.textContent !== schmTxt) trBalEl.textContent = schmTxt;
    }

    /* 3. Sync Pane Visibility (Workshop is ALWAYS Catalog; Treasury supports Catalog <-> Charter Writs) */
    if (mode === 'WORKSHOP') {
      if (catPane.style.display === 'none') catPane.style.display = 'flex';
      if (trPane && trPane.style.display !== 'none') trPane.style.display = 'none';
    } else {
      var showWrits = (v254.treasuryActivePane === 'WRITS');
      catPane.style.display = showWrits ? 'none' : 'flex';
      if (trPane) trPane.style.display = showWrits ? 'flex' : 'none';
      var tCatBtn = modal.querySelector('[data-emptab="emp-pane-catalog"]');
      var tWrtBtn = modal.querySelector('[data-emptab="emp-pane-treasury"]');
      if (tCatBtn) {
        tCatBtn.textContent = 'Cosmetic Relics & Combo Sets';
        tCatBtn.classList.toggle('primary', !showWrits);
      }
      if (tWrtBtn) {
        tWrtBtn.textContent = 'Charter Packs & Redeem Writ';
        tWrtBtn.classList.toggle('primary', showWrits);
      }
      if (showWrits) return;
    }

    /* 4. Filter Strictly Separated Catalog Items */
    var ownedMap = p.ownedFurnishingCounts || {};
    var allCatalog = Eng.ARTISAN_EMPORIUM_CATALOG;
    var pool = allCatalog.filter(function (it) {
      if (!it || !it.furnId) return false;
      return (mode === 'WORKSHOP') ? isWorkshopEarnableItemV255(it) : !isWorkshopEarnableItemV255(it);
    });

    var activeFilter = (mode === 'WORKSHOP') ? v254.workshopCatFilter : v254.treasuryCatFilter;
    var catTabs = (mode === 'WORKSHOP')
      ? [
          { id: 'ALL', lbl: 'All Workshop (' + pool.length + ')' },
          { id: 'INTERACTIVE', lbl: 'Interactive' },
          { id: 'HEARTH_LIGHT', lbl: 'Hearths & Lighting' },
          { id: 'TABLES_RACKS', lbl: 'Tables, Racks & Shrines' },
          { id: 'OWNED', lbl: 'Owned (' + pool.filter(function (x) { return (Number(ownedMap[x.furnId]) || 0) > 0; }).length + ')' }
        ]
      : [
          { id: 'ALL', lbl: 'All Cosmetics (' + pool.length + ')' },
          { id: 'BUNDLES', lbl: 'Combo Sets (' + pool.filter(function (x) { return !!x.isBundle; }).length + ')' },
          { id: 'SOLSTICE', lbl: 'Rime-Bell Solstice' },
          { id: 'INTERACTIVE', lbl: 'Interactive Relics' },
          { id: 'OWNED', lbl: 'Owned (' + pool.filter(function (x) { return (Number(ownedMap[x.furnId]) || 0) > 0; }).length + ')' }
        ];

    var filtered = pool.filter(function (it) {
      var ownCnt = Number(ownedMap[it.furnId]) || 0;
      if (activeFilter === 'OWNED') return ownCnt > 0;
      if (mode === 'WORKSHOP') {
        if (activeFilter === 'INTERACTIVE') return !!(it.isInteractive || (it.interactiveKind && it.interactiveKind !== 'NONE'));
        if (activeFilter === 'HEARTH_LIGHT') return classifyWorkshopGroupV255(it) === 'HEARTH_LIGHT';
        if (activeFilter === 'TABLES_RACKS') return classifyWorkshopGroupV255(it) === 'TABLES_RACKS';
        return true;
      }
      if (activeFilter === 'BUNDLES') return !!it.isBundle;
      if (activeFilter === 'SOLSTICE') return String(it.seasonTag || '').toUpperCase() === 'SOLSTICE';
      if (activeFilter === 'INTERACTIVE') return !!(it.isInteractive || (it.interactiveKind && it.interactiveKind !== 'NONE'));
      return true;
    });

    var talliesNow = readUnifiedGuildTalliesV255(p);
    var goldNow = Math.max(0, Math.floor(Number(p.gold) || 0));
    var schmNow = Math.max(0, Math.floor(Number(p.schmeckles) || 0));
    var w = resolveWorld();
    var inHomeNow = !!(w && w.zone === 'HOME');
    var sig = [mode, activeFilter, filtered.length, talliesNow, goldNow, schmNow, inHomeNow ? 1 : 0, JSON.stringify(ownedMap)].join('|');

    var tileGrid = ensureShopTileGridContainerV255(catPane);
    if (!tileGrid) return;
    if (!forceRebuild && v254.lastSplitShopSig === sig && tileGrid.dataset.v255Owned === '1') {
      return;
    }
    v254.lastSplitShopSig = sig;
    tileGrid.dataset.v255Owned = '1';

    splitCatBar.innerHTML = catTabs.map(function (ct) {
      var isAct = (ct.id === activeFilter);
      return '<button type="button" class="btn' + (isAct ? ' primary' : '') + '" data-v255splitcat="' + escHtmlV254(ct.id) + '" style="padding:3px 9px;font-size:9.6px;">' + escHtmlV254(ct.lbl) + '</button>';
    }).join('');

    if (filtered.length === 0) {
      tileGrid.innerHTML =
        '<div class="slot-row" style="grid-column:1 / -1;justify-content:space-between;align-items:center;padding:12px;">' +
          '<span style="color:#cbd5e1;font-size:10.8px;">No furnishings match this filter yet.</span>' +
          '<button type="button" class="btn primary" data-v255splitcat="ALL">Show All</button>' +
        '</div>';
      return;
    }

    var sale = (ss && ss.getActiveSaleState) ? ss.getActiveSaleState() : { discountPct: 0 };

    tileGrid.innerHTML = filtered.map(function (it) {
      var fid = it.furnId;
      var owned = Number(ownedMap[fid]) || 0;
      var thumbUrl = getIllustrationForFurnV255(it);
      var isInteractive = !!(it.isInteractive || (it.interactiveKind && it.interactiveKind !== 'NONE'));

      if (mode === 'WORKSHOP') {
        var tCost = Math.max(0, Number(it.stampCost) || 0);
        var gCost = Math.max(180, Number(it.goldCraftCost) || (Math.max(1, tCost) * 200));
        var priceLine = tCost > 0
          ? ('<span style="color:#86efac;">' + tCost + ' Guild ' + (tCost === 1 ? 'Tally' : 'Tallies') + '</span> <span style="color:#94a3b8;font-weight:700;font-size:9.2px;">or ' + gCost + 'g Gold</span>')
          : '<span style="color:#86efac;">Free Starter Workshop Decor</span>';

        var craftBtnLbl = (owned > 0 && inHomeNow)
          ? 'Place +1 in Estate'
          : (tCost === 0
            ? 'Claim Free'
            : (talliesNow >= tCost ? ('Craft (' + tCost + ' Tally)') : ('Craft (' + gCost + 'g)')));

        return '<div class="v085-emp-tile v242-shop-card" data-v255-ws-card="' + escHtmlV254(fid) + '" style="border-color:rgba(74,222,128,0.42) !important;">' +
          '<div class="v085-emp-thumb-wrap">' +
            '<img src="' + thumbUrl + '" alt="' + escHtmlV254(it.label) + '" />' +
            '<span style="position:absolute;top:5px;left:6px;background:rgba(6,78,59,0.92);border:1px solid #6ee7b7;color:#ecfdf5;font-size:8.1px;font-weight:900;padding:1px 5px;border-radius:5px;">' + (isInteractive ? 'WORKSHOP - INTERACTIVE' : 'ARTISAN WORKSHOP') + '</span>' +
            (owned > 0 ? '<span style="position:absolute;top:5px;right:6px;background:rgba(6,95,70,0.95);border:1px solid #fde047;color:#fef08a;font-size:8.6px;font-weight:900;padding:1px 6px;border-radius:5px;">Owned x' + owned + '</span>' : '') +
          '</div>' +
          '<strong style="font-size:11.4px;color:#ecfdf5;line-height:1.24;">' + escHtmlV254(it.label) + '</strong>' +
          '<div style="font-size:9.5px;color:#cbd5e1;line-height:1.34;">' + escHtmlV254(it.desc || 'Handcrafted Six Lands 3D estate furnishing.') + '</div>' +
          '<div style="font-size:10.2px;font-weight:900;margin-top:2px;">' + priceLine + '</div>' +
          '<div class="v242-shop-actions">' +
            '<button type="button" class="btn primary" data-v255-ws-craft="' + escHtmlV254(fid) + '" style="background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;">' + escHtmlV254(craftBtnLbl) + '</button>' +
            (tCost > 0 && talliesNow >= tCost && goldNow >= gCost
              ? '<button type="button" class="btn" data-v255-ws-gold="' + escHtmlV254(fid) + '" title="Craft with Sanctuary Gold instead of Tallies" style="padding:5px 6px;font-size:9.0px;border-color:#facc15;color:#fde047;">' + gCost + 'g</button>'
              : '') +
            '<button type="button" class="btn" data-v242-emp-try="' + escHtmlV254(fid) + '" style="border-color:#38bdf8;color:#bae6fd;">Try Floor</button>' +
          '</div>' +
        '</div>';
      }

      /* TREASURY MODE CARD (Schmeckles Only -- Zero Free Workshop Bleed) */
      var pr = Eng.computeEmporiumItemPrice
        ? Eng.computeEmporiumItemPrice(fid, sale)
        : { finalPrice: Number(it.baseSchmeckles) || 240, base: Number(it.baseSchmeckles) || 240, onSale: false };
      var finalSchm = (pr && pr.finalPrice !== undefined) ? pr.finalPrice : (Number(it.baseSchmeckles) || 240);
      var trPriceHtml = (pr && pr.onSale)
        ? ('<span style="text-decoration:line-through;color:#94a3b8;margin-right:5px;">' + pr.base + '</span><span style="color:#fde047;">' + finalSchm + ' Schmeckles (-' + pr.discountPct + '%)</span>')
        : ('<span style="color:#fde047;">' + finalSchm + ' Schmeckles</span>');
      var commLbl = (owned > 0 && !it.isBundle && inHomeNow) ? 'Place in Estate' : ('Commission (' + finalSchm + ')');
      var commStyle = (owned > 0 && !it.isBundle && inHomeNow) ? 'background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;' : '';

      return '<div class="v085-emp-tile v242-shop-card" data-v255-tr-card="' + escHtmlV254(fid) + '">' +
        '<div class="v085-emp-thumb-wrap">' +
          '<img src="' + thumbUrl + '" alt="' + escHtmlV254(it.label) + '" />' +
          (it.isBundle ? '<span style="position:absolute;top:5px;left:6px;background:#854d0e;border:1px solid #fde047;color:#fef08a;font-size:8.5px;font-weight:900;padding:1px 6px;border-radius:5px;">COMBO SET</span>' : '') +
          (!it.isBundle && isInteractive ? '<span style="position:absolute;top:5px;left:6px;background:rgba(14,116,144,0.92);border:1px solid #7dd3fc;color:#e0f2fe;font-size:8.2px;font-weight:900;padding:1px 5px;border-radius:5px;">INTERACTIVE</span>' : '') +
          (owned > 0 ? '<span style="position:absolute;top:5px;right:6px;background:rgba(6,95,70,0.95);border:1px solid #6ee7b7;color:#ecfdf5;font-size:8.6px;font-weight:900;padding:1px 6px;border-radius:5px;">Owned x' + owned + '</span>' : '') +
        '</div>' +
        '<strong style="font-size:11.6px;color:#fffbeb;line-height:1.24;">' + escHtmlV254(it.label) + '</strong>' +
        '<div style="font-size:9.6px;color:#cbd5e1;line-height:1.34;">' + escHtmlV254(it.desc || 'Sovereign Treasury 3D cosmetic relic.') + '</div>' +
        '<div style="font-size:10.4px;font-weight:900;margin-top:2px;">' + trPriceHtml + '</div>' +
        '<div class="v242-shop-actions">' +
          '<button type="button" class="btn primary" data-v255-tr-buy="' + escHtmlV254(fid) + '" style="' + commStyle + '">' + escHtmlV254(commLbl) + '</button>' +
          '<button type="button" class="btn" data-v242-emp-try="' + escHtmlV254(fid) + '" style="border-color:#38bdf8;color:#bae6fd;">Try Floor</button>' +
          '<button type="button" class="btn" data-v242-emp-gift="' + escHtmlV254(fid) + '">Gift</button>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function openSplitShopModalV255(modeArg, treasuryPaneArg) {
    if (typeof document === 'undefined') return;
    v254.activeShopMode = (modeArg === 'TREASURY') ? 'TREASURY' : 'WORKSHOP';
    if (v254.activeShopMode === 'TREASURY') {
      v254.treasuryActivePane = (treasuryPaneArg === 'WRITS' || treasuryPaneArg === 'emp-pane-treasury') ? 'WRITS' : 'CATALOG';
    }
    v254.lastSplitShopSig = '';

    var dr = document.getElementById('hud-menu-drawer');
    if (dr) dr.classList.remove('open');

    var modal = document.getElementById('emporium-modal');
    if (!modal) return;
    modal.classList.add('active');
    renderSplitShopModalV255(true);
    if (root.LFGTomeUi11C && typeof root.LFGTomeUi11C.syncTomeBackButtonsOnActiveModals === 'function') {
      root.LFGTomeUi11C.syncTomeBackButtonsOnActiveModals();
    }
  }

  function syncTwoShopEntryButtonsInTomeAndMenusV255() {
    if (typeof document === 'undefined') return;

    /* 1. Tome Drawer (#hud-menu-drawer .v085-hub-grid): Split Artisan Shop -> [Artisan Workshop] + [Sovereign Treasury] */
    var drawer = document.getElementById('hud-menu-drawer');
    var grid = drawer ? drawer.querySelector('.v085-hub-grid') : null;
    var wsTile = document.getElementById('drawer-emporium-btn');
    if (grid && wsTile) {
      if (wsTile.dataset.v255WsSplit !== '1') {
        wsTile.dataset.v255WsSplit = '1';
        wsTile.dataset.v11cLbl = 'Artisan Workshop';
        wsTile.innerHTML = WORKSHOP_SVG_ICON_V255 + '<span>Artisan Workshop</span>';
      } else if ((wsTile.textContent || '').trim() !== 'Artisan Workshop') {
        wsTile.dataset.v11cLbl = 'Artisan Workshop';
        wsTile.innerHTML = WORKSHOP_SVG_ICON_V255 + '<span>Artisan Workshop</span>';
      }

      var trTile = document.getElementById('v255-drawer-treasury-btn');
      if (!trTile) {
        trTile = document.createElement('button');
        trTile.type = 'button';
        trTile.id = 'v255-drawer-treasury-btn';
        trTile.className = 'v085-hub-tile';
        trTile.innerHTML = TREASURY_SVG_ICON_V255 + '<span>Sovereign Treasury</span>';
      }
      if (trTile.parentNode !== grid || wsTile.nextElementSibling !== trTile) {
        grid.insertBefore(trTile, wsTile.nextSibling);
      }
    }

    /* 2. Pregame Start Screen: [Artisan Workshop] + [Sovereign Treasury] side-by-side */
    var pgWsBtn = document.getElementById('pg-open-emporium-btn');
    if (pgWsBtn && pgWsBtn.parentElement) {
      var pgStrong = pgWsBtn.querySelector('strong');
      if (pgStrong) {
        if (pgStrong.textContent !== 'Artisan Workshop') pgStrong.textContent = 'Artisan Workshop';
      } else if ((pgWsBtn.textContent || '').trim() !== 'Artisan Workshop') {
        pgWsBtn.textContent = 'Artisan Workshop';
      }
      if (!document.getElementById('v255-pg-treasury-btn')) {
        var pgTrBtn = document.createElement('button');
        pgTrBtn.type = 'button';
        pgTrBtn.id = 'v255-pg-treasury-btn';
        pgTrBtn.className = 'btn';
        pgTrBtn.style.cssText = 'flex:1;border-color:#fde047;color:#fef08a;';
        pgTrBtn.textContent = 'Sovereign Treasury';
        pgWsBtn.parentElement.appendChild(pgTrBtn);
      }
    }

    /* 3. Estate Decor Studio Simple Bar: [Workshop] + [Treasury] */
    var decShopBtn = document.getElementById('v100-s10d-shop-btn');
    if (decShopBtn && decShopBtn.parentElement) {
      if (decShopBtn.textContent !== 'Workshop') {
        decShopBtn.textContent = 'Workshop';
        decShopBtn.style.borderColor = '#6ee7b7';
        decShopBtn.style.color = '#a7f3d0';
      }
      if (!document.getElementById('v255-s10d-treasury-btn')) {
        var decTrBtn = document.createElement('button');
        decTrBtn.type = 'button';
        decTrBtn.id = 'v255-s10d-treasury-btn';
        decTrBtn.className = 'btn';
        decTrBtn.style.cssText = 'padding:6px 9px;border-color:#fde047;color:#fef08a;';
        decTrBtn.textContent = 'Treasury';
        decShopBtn.parentElement.insertBefore(decTrBtn, decShopBtn.nextSibling);
      }
    }

    /* 4. Estate Modal Header: [Artisan Workshop] + [Sovereign Treasury] */
    var estWsBtn = document.getElementById('estate-open-emporium-btn');
    if (estWsBtn && estWsBtn.parentElement) {
      if (estWsBtn.textContent !== 'Artisan Workshop') {
        estWsBtn.textContent = 'Artisan Workshop';
        estWsBtn.style.background = 'linear-gradient(135deg,#065f46,#059669)';
        estWsBtn.style.borderColor = '#6ee7b7';
      }
      if (!document.getElementById('v255-estate-open-treasury-btn')) {
        var estTrBtn = document.createElement('button');
        estTrBtn.type = 'button';
        estTrBtn.id = 'v255-estate-open-treasury-btn';
        estTrBtn.className = 'btn primary';
        estTrBtn.textContent = 'Sovereign Treasury';
        estWsBtn.parentElement.insertBefore(estTrBtn, estWsBtn.nextSibling);
      }
    }
  }

  /* ==========================================================================
   * 18-ESTATE STICKY FILTER BAR ([ALL] | [OWNED] | [BY REGION] | [TIER])
   * ========================================================================== */
  function render18EstatesWithStickyFilterBarV255() {
    if (typeof document === 'undefined') return;
    injectPhase2bShopAndEstateStylesV255();

    var E18 = root.LFGEstates18;
    var modal = document.getElementById('estate-modal');
    var listEl = document.getElementById('estate-charter-list');
    var stEl = document.getElementById('estate-writ-status');
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!E18 || !Array.isArray(E18.ESTATES_18_CATALOG) || !modal || !listEl || !ss || !ss.profile) return;

    var card = modal.querySelector('.modal-card');
    var s10d = E18.state || { cityFilter: 'ALL', tierFilter: 'ALL', previewCardCache: {} };
    var catalog = E18.ESTATES_18_CATALOG;
    var byId = E18.ESTATES_18_BY_ID || {};
    var p = ss.profile;
    if (!p.estates || typeof p.estates !== 'object') {
      p.estates = { sovereignCharterWritAvailable: true, unlockedEstates: {}, primarySeatEstateId: '' };
    }
    if (!p.estates.unlockedEstates || typeof p.estates.unlockedEstates !== 'object') {
      p.estates.unlockedEstates = {};
    }
    var est = p.estates;
    Object.keys(est.unlockedEstates).forEach(function (k) {
      var mapped = byId[k];
      if (mapped && !est.unlockedEstates[mapped.estateId]) {
        est.unlockedEstates[mapped.estateId] = est.unlockedEstates[k];
      }
    });
    if (est.primarySeatEstateId && byId[est.primarySeatEstateId]) {
      est.primarySeatEstateId = byId[est.primarySeatEstateId].estateId;
    }

    var hdrStrong = card ? card.querySelector('div:first-child strong') : null;
    if (hdrStrong && hdrStrong.textContent !== 'Six Lands Estates -- 18 Regional Quarters, Manors & Crown Palaces') {
      hdrStrong.textContent = 'Six Lands Estates -- 18 Regional Quarters, Manors & Crown Palaces';
    }
    syncTwoShopEntryButtonsInTomeAndMenusV255();

    var unlockedCount = catalog.filter(function (e) { return !!est.unlockedEstates[e.estateId]; }).length;
    var primSpec = (est.primarySeatEstateId && byId[est.primarySeatEstateId]) || null;

    if (stEl) {
      stEl.style.flexShrink = '0';
      stEl.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
          '<span>Owned: <strong style="color:#4ade80;">' + unlockedCount + ' / 18</strong> &bull; Starter Writ: <strong style="color:' + (est.sovereignCharterWritAvailable ? '#4ade80' : '#94a3b8') + ';">' + (est.sovereignCharterWritAvailable ? '1 FREE STARTER QUARTER (+100 Schmeckles!)' : 'Claimed') + '</strong></span>' +
          '<span>Gold: <strong style="color:#fde047;">' + Math.floor(Number(p.gold) || 0).toLocaleString() + 'g</strong> &bull; Tallies: <strong style="color:#86efac;">' + readUnifiedGuildTalliesV255(p) + '</strong> &bull; Schmeckles: <strong style="color:#c084fc;">' + Math.floor(Number(p.schmeckles) || 0).toLocaleString() + '</strong></span>' +
        '</div>' +
        (primSpec ? ('<div style="font-size:10px;color:#86efac;margin-top:2px;">Primary Home &amp; House Vault: <strong>' + escHtmlV254(primSpec.name) + '</strong> (' + escHtmlV254(primSpec.cityName) + ' &bull; ' + primSpec.propCap + ' Props)</div>') : '');
    }

    /* Mount Sticky Filter Bar ABOVE #estate-charter-list so it never scrolls out of reach! */
    var stickyBar = document.getElementById('v255-estate-sticky-filter-bar');
    if (!stickyBar && card) {
      stickyBar = document.createElement('div');
      stickyBar.id = 'v255-estate-sticky-filter-bar';
      card.insertBefore(stickyBar, listEl);
    }

    var cityFilter = s10d.cityFilter || 'ALL';
    var tierFilter = s10d.tierFilter || 'ALL';
    var ownedOnly = !!v254.estateOwnedOnly;
    var isAllClean = (!ownedOnly && cityFilter === 'ALL' && tierFilter === 'ALL');

    var filtered = catalog.filter(function (ed) {
      if (ownedOnly && !est.unlockedEstates[ed.estateId]) return false;
      if (cityFilter !== 'ALL' && ed.regionId !== cityFilter) return false;
      if (tierFilter !== 'ALL' && ed.tier !== tierFilter) return false;
      return true;
    });

    var regionDefs = [
      { id: 'ALL', lbl: 'All Regions' },
      { id: 'REG_01_ASHENHOLD_BASIN', lbl: 'Ashenhold' },
      { id: 'REG_02_QADIRAN_GLASS_WASTES', lbl: 'Qadira' },
      { id: 'REG_03_STEPPE_SALT_HIGHLANDS', lbl: 'Kurgan Ring' },
      { id: 'REG_04_REED_FEN_LOWLANDS', lbl: 'Reedhaven' },
      { id: 'REG_05_FJORD_SUN_PASS', lbl: 'Frostbridge' },
      { id: 'REG_06_TIDAL_HARBOR_REACH', lbl: 'Thalassa' }
    ];
    var tierDefs = [
      { id: 'ALL', lbl: 'All Tiers' },
      { id: 'STARTER', lbl: 'Starter (40 - Gold/Free)' },
      { id: 'MANOR', lbl: 'Manor (65 - Gold)' },
      { id: 'PALACE', lbl: 'Crown Palace (95 - Treasury)' }
    ];

    if (stickyBar) {
      stickyBar.innerHTML =
        '<div class="v255-est-filter-row">' +
          '<button type="button" class="btn v255-est-pill' + (isAllClean ? ' primary' : '') + '" data-v255estall="1">All (18)</button>' +
          '<button type="button" class="btn v255-est-pill' + (ownedOnly ? ' owned-active' : '') + '" data-v255estowned="1">Owned (' + unlockedCount + '/18)</button>' +
          '<span style="width:1px;height:16px;background:rgba(212,175,55,0.32);margin:0 3px;"></span>' +
          '<span class="v255-est-filter-lbl">Tier:</span>' +
          tierDefs.map(function (td) {
            return '<button type="button" class="btn v255-est-pill' + (tierFilter === td.id ? ' primary' : '') + '" data-v255esttier="' + td.id + '">' + escHtmlV254(td.lbl) + '</button>';
          }).join('') +
          '<span class="pill" style="margin-left:auto;font-size:8.9px;color:#fde68a;">Showing ' + filtered.length + ' / 18</span>' +
        '</div>' +
        '<div class="v255-est-filter-row">' +
          '<span class="v255-est-filter-lbl">By Region:</span>' +
          regionDefs.map(function (rd) {
            var regOwned = rd.id === 'ALL'
              ? unlockedCount
              : catalog.filter(function (e) { return e.regionId === rd.id && !!est.unlockedEstates[e.estateId]; }).length;
            var badge = (rd.id !== 'ALL' && regOwned > 0) ? (' (' + regOwned + '/3)') : '';
            return '<button type="button" class="btn v255-est-pill' + (cityFilter === rd.id ? ' primary' : '') + '" data-v255estreg="' + rd.id + '">' + escHtmlV254(rd.lbl + badge) + '</button>';
          }).join('') +
        '</div>';
    }

    /* Render Estate Cards into #estate-charter-list scroller */
    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="slot-row" style="flex-direction:column;align-items:center;gap:8px;padding:18px;text-align:center;border-color:#4ade80;">' +
          '<strong style="color:#fde047;font-size:12.5px;">' + (ownedOnly && unlockedCount === 0 ? 'You have not claimed your Free Starter City Estate yet!' : 'No Estates match the selected filters.') + '</strong>' +
          '<div style="font-size:10.5px;color:#cbd5e1;">' + (ownedOnly && unlockedCount === 0 ? 'Your Sovereign Starter Writ unlocks any 1 of the 6 Regional Starter Quarters for FREE + grants +100 Housewarming Schmeckles!' : 'Tap below to view all 18 Six Lands Estates.') + '</div>' +
          '<button type="button" class="btn primary" data-v255estclaimview="1">' + (ownedOnly && unlockedCount === 0 ? 'View 6 Free Starter Quarters (+100 Schm!)' : 'Reset Estate Filters') + '</button>' +
        '</div>';
      return;
    }

    var getThumb = function (ed) {
      if (s10d.previewCardCache && s10d.previewCardCache[ed.estateId]) return s10d.previewCardCache[ed.estateId];
      var cv = document.createElement('canvas');
      cv.width = 220; cv.height = 112;
      var g = cv.getContext('2d');
      if (!g) return '';
      var pal = ed.palette || ['#1e3a8a', '#facc15', '#334155'];
      var sky = g.createLinearGradient(0, 0, 0, 112);
      sky.addColorStop(0, pal[0]); sky.addColorStop(0.68, '#141126'); sky.addColorStop(1, '#090814');
      g.fillStyle = sky; g.fillRect(0, 0, 220, 112);
      var sun = g.createRadialGradient(110, 36, 4, 110, 36, 56);
      sun.addColorStop(0, pal[1] + 'aa'); sun.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sun; g.fillRect(0, 0, 220, 90);
      g.fillStyle = pal[2]; g.fillRect(0, 82, 220, 30);
      g.strokeStyle = pal[1]; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(0, 82); g.lineTo(220, 82); g.stroke();
      g.fillStyle = '#1e1b34'; g.strokeStyle = pal[1]; g.lineWidth = 1.8;
      if (ed.tier === 'STARTER') {
        g.fillRect(72, 46, 76, 36); g.strokeRect(72, 46, 76, 36);
        g.beginPath(); g.moveTo(66, 46); g.lineTo(110, 24); g.lineTo(154, 46); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = pal[1]; g.fillRect(103, 62, 14, 20);
      } else if (ed.tier === 'MANOR') {
        g.fillRect(42, 52, 136, 30); g.strokeRect(42, 52, 136, 30);
        g.fillRect(76, 36, 68, 46); g.strokeRect(76, 36, 68, 46);
        g.beginPath(); g.arc(110, 36, 22, Math.PI, 0); g.fill(); g.stroke();
        g.fillStyle = pal[1]; g.fillRect(102, 58, 16, 24);
      } else {
        g.fillRect(24, 50, 172, 32); g.strokeRect(24, 50, 172, 32);
        g.fillRect(64, 30, 92, 52); g.strokeRect(64, 30, 92, 52);
        g.fillRect(32, 26, 20, 56); g.strokeRect(32, 26, 20, 56);
        g.fillRect(168, 26, 20, 56); g.strokeRect(168, 26, 20, 56);
        g.beginPath(); g.arc(110, 30, 26, Math.PI, 0); g.fill(); g.stroke();
        g.fillStyle = '#fde047'; g.fillRect(101, 54, 18, 28);
      }
      var u = cv.toDataURL('image/png');
      if (s10d.previewCardCache) s10d.previewCardCache[ed.estateId] = u;
      return u;
    };

    listEl.innerHTML = '<div class="v100-est18-grid">' + filtered.map(function (ed) {
      var unl = !!est.unlockedEstates[ed.estateId];
      var isPrim = (est.primarySeatEstateId === ed.estateId);
      var thumb = getThumb(ed);
      var tierColor = ed.tier === 'PALACE' ? '#facc15' : (ed.tier === 'MANOR' ? '#c084fc' : '#38bdf8');
      var badgeBg = ed.tier === 'PALACE' ? 'rgba(161,98,7,0.35)' : (ed.tier === 'MANOR' ? 'rgba(107,33,168,0.30)' : 'rgba(30,58,138,0.35)');

      var actionHtml = '';
      if (unl) {
        actionHtml =
          '<button type="button" class="btn primary" data-v255estenter="' + escHtmlV254(ed.estateId) + '" style="flex:1;">Enter 3D Estate</button>' +
          '<button type="button" class="btn" data-v255estdecor="' + escHtmlV254(ed.estateId) + '">Decorate</button>' +
          (isPrim
            ? '<span class="pill" style="color:#4ade80;border-color:#4ade80;">Primary Home</span>'
            : '<button type="button" class="btn" data-v255estprim="' + escHtmlV254(ed.estateId) + '">Set Primary</button>');
      } else if (ed.tier === 'PALACE') {
        actionHtml =
          '<button type="button" class="btn primary" data-v255estbuy="' + escHtmlV254(ed.estateId) + '" style="flex:1;background:linear-gradient(135deg,#78350f,#b45309);border-color:#fde047;">Commission (' + ed.schmeckleCost + ' Schm)</button>' +
          '<button type="button" class="btn" data-v255estwrit="' + escHtmlV254(ed.estateId) + '">Redeem WRIT</button>';
      } else if (ed.tier === 'STARTER' && est.sovereignCharterWritAvailable) {
        actionHtml =
          '<button type="button" class="btn primary" data-v255estbuy="' + escHtmlV254(ed.estateId) + '" style="flex:1;background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;">Claim Free Starter (+100 Schm!)</button>';
      } else {
        actionHtml =
          '<button type="button" class="btn primary" data-v255estbuy="' + escHtmlV254(ed.estateId) + '" style="flex:1;">Purchase Deed (' + ed.goldCost.toLocaleString() + 'g' + (ed.minLevel > 1 ? (' &bull; Lv.' + ed.minLevel + '+') : '') + ')</button>';
      }

      return '<div class="v100-est18-card" style="border-color:' + (unl ? '#4ade80' : tierColor) + '88;">' +
        '<div style="position:relative;width:100%;height:102px;border-radius:8px;overflow:hidden;border:1px solid rgba(255,255,255,0.14);">' +
          '<img src="' + thumb + '" alt="' + escHtmlV254(ed.name) + '" style="width:100%;height:100%;object-fit:cover;display:block;" />' +
          '<span style="position:absolute;top:5px;left:6px;background:' + badgeBg + ';backdrop-filter:blur(3px);border:1px solid ' + tierColor + ';color:' + tierColor + ';font-size:8.8px;font-weight:900;padding:1px 6px;border-radius:6px;">' + escHtmlV254(ed.cityName.toUpperCase() + ' - ' + ed.tierLabel.toUpperCase()) + '</span>' +
          '<span style="position:absolute;top:5px;right:6px;background:rgba(9,8,20,0.88);border:1px solid rgba(250,204,21,0.5);color:#fde68a;font-size:8.8px;font-weight:900;padding:1px 6px;border-radius:6px;">' + ed.propCap + ' Props</span>' +
          (unl ? '<span style="position:absolute;bottom:5px;right:6px;background:rgba(6,95,70,0.94);border:1px solid #6ee7b7;color:#ecfdf5;font-size:8.5px;font-weight:900;padding:1px 6px;border-radius:5px;">OWNED</span>' : '') +
        '</div>' +
        '<strong style="font-size:12px;color:#fffbeb;line-height:1.22;">' + escHtmlV254(ed.name) + '</strong>' +
        '<div style="font-size:9.8px;color:#cbd5e1;line-height:1.34;">' + escHtmlV254(ed.vistaDesc) + '</div>' +
        '<div style="font-size:9.2px;color:#86efac;font-weight:700;">' + escHtmlV254(ed.boonName) + '</div>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:auto;padding-top:4px;">' + actionHtml + '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function installPhase2bShopsAndEstateHooksV255() {
    injectPhase2bShopAndEstateStylesV255();
    registerWorkshopExtraPropsAnd3dMeshesV255();
    syncTwoShopEntryButtonsInTomeAndMenusV255();

    /* 1. Wrap LFGTomeUi11C Tome sync & Emporium hydrators so 340ms/1420ms loops preserve both shops */
    var TU = root.LFGTomeUi11C;
    if (TU && !TU.__v255TwoShopWrapped) {
      TU.__v255TwoShopWrapped = true;
      if (typeof TU.syncUnifiedAdventurersTomeDrawer === 'function') {
        var origSyncTome = TU.syncUnifiedAdventurersTomeDrawer;
        TU.syncUnifiedAdventurersTomeDrawer = function () {
          var res = origSyncTome.apply(this, arguments);
          syncTwoShopEntryButtonsInTomeAndMenusV255();
          /* Re-assert active split-shop header title if LFGTomeUi11C overwrote it */
          var empM = typeof document !== 'undefined' ? document.getElementById('emporium-modal') : null;
          if (empM && empM.classList.contains('active')) {
            renderSplitShopModalV255(false);
          }
          return res;
        };
      }
      TU.ensureAllArtisanShopsHydratedV236 = function () {
        renderSplitShopModalV255(false);
      };
      TU.hydrateEmporiumModalV234 = function () {
        renderSplitShopModalV255(false);
      };
    }

    /* 2. Redirect LFGPolishV242's interval shop grid renderer to our split-shop renderer */
    var P242 = root.LFGPolishV242;
    if (P242 && !P242.__v255SplitShopRedirected) {
      P242.__v255SplitShopRedirected = true;
      P242.renderFullWidthArtisanShopGridV242 = function (force) {
        renderSplitShopModalV255(!!force);
      };
    }

    /* 3. Override LFGEstates18.render18EstatesModal with our sticky-filter-bar gallery */
    var E18 = root.LFGEstates18;
    if (E18 && !E18.__v255StickyEstatesHooked) {
      E18.__v255StickyEstatesHooked = true;
      E18.render18EstatesModal = render18EstatesWithStickyFilterBarV255;
    }

    if (typeof document === 'undefined' || document.__v255Phase2bClicksBound) return;
    document.__v255Phase2bClicksBound = true;

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      /* A. Open Artisan Workshop Entry Points */
      if (t.closest('#drawer-emporium-btn, #pg-open-emporium-btn, #furn-open-emporium-btn, #v100-s10d-shop-btn, #emporium-open-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (t.closest('#drawer-emporium-btn') && root.LFGModalStack) {
          root.LFGModalStack.stack.length = 0;
          root.LFGModalStack.stack.push('hud-menu-drawer');
        }
        openSplitShopModalV255('WORKSHOP');
        return;
      }

      if (t.closest('#estate-open-emporium-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var MS1 = root.LFGModalStack;
        if (MS1 && typeof MS1.pushTransition === 'function') MS1.pushTransition('estate-modal', 'emporium-modal');
        else {
          var em1 = document.getElementById('estate-modal');
          if (em1) em1.classList.remove('active');
        }
        openSplitShopModalV255('WORKSHOP');
        return;
      }

      /* B. Open Sovereign Treasury Entry Points */
      if (t.closest('#v255-drawer-treasury-btn, #v255-pg-treasury-btn, #v255-s10d-treasury-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (t.closest('#v255-drawer-treasury-btn') && root.LFGModalStack) {
          root.LFGModalStack.stack.length = 0;
          root.LFGModalStack.stack.push('hud-menu-drawer');
        }
        openSplitShopModalV255('TREASURY', 'CATALOG');
        return;
      }

      if (t.closest('#v255-estate-open-treasury-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var MS2 = root.LFGModalStack;
        if (MS2 && typeof MS2.pushTransition === 'function') MS2.pushTransition('estate-modal', 'emporium-modal');
        else {
          var em2 = document.getElementById('estate-modal');
          if (em2) em2.classList.remove('active');
        }
        openSplitShopModalV255('TREASURY', 'CATALOG');
        return;
      }

      /* C. Inside #emporium-modal: Switch Workshop <-> Treasury, Sub-Tabs, Category Pills & Actions */
      var modeBtn = t.closest('[data-v255shopmode]');
      if (modeBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var nextMode = modeBtn.getAttribute('data-v255shopmode') === 'TREASURY' ? 'TREASURY' : 'WORKSHOP';
        v254.activeShopMode = nextMode;
        if (nextMode === 'TREASURY' && !v254.treasuryActivePane) v254.treasuryActivePane = 'CATALOG';
        v254.lastSplitShopSig = '';
        renderSplitShopModalV255(true);
        return;
      }

      var empSubTab = t.closest('#emporium-modal [data-emptab]');
      if (empSubTab && v254.activeShopMode === 'TREASURY') {
        var paneTarget = empSubTab.getAttribute('data-emptab');
        v254.treasuryActivePane = (paneTarget === 'emp-pane-treasury') ? 'WRITS' : 'CATALOG';
        v254.lastSplitShopSig = '';
        setTimeout(function () { renderSplitShopModalV255(true); }, 10);
        return;
      }

      var splitCat = t.closest('[data-v255splitcat]');
      if (splitCat) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var pickCat = splitCat.getAttribute('data-v255splitcat') || 'ALL';
        if (v254.activeShopMode === 'WORKSHOP') v254.workshopCatFilter = pickCat;
        else v254.treasuryCatFilter = pickCat;
        v254.lastSplitShopSig = '';
        renderSplitShopModalV255(true);
        return;
      }

      var wsCraftBtn = t.closest('[data-v255-ws-craft]');
      if (wsCraftBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        craftWorkshopPropV255(wsCraftBtn.getAttribute('data-v255-ws-craft'), false);
        return;
      }

      var wsGoldBtn = t.closest('[data-v255-ws-gold]');
      if (wsGoldBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        craftWorkshopPropV255(wsGoldBtn.getAttribute('data-v255-ws-gold'), true);
        return;
      }

      var trBuyBtn = t.closest('[data-v255-tr-buy]');
      if (trBuyBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        commissionTreasuryPropV255(trBuyBtn.getAttribute('data-v255-tr-buy'));
        return;
      }

      /* D. 18-Estate Sticky Filter Bar Controls & Card Actions */
      if (t.closest('#estate-open-btn, #drawer-estates-btn, [data-tomechap="ESTATES"]')) {
        setTimeout(render18EstatesWithStickyFilterBarV255, 18);
        return;
      }

      if (t.closest('[data-v255estall]')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        v254.estateOwnedOnly = false;
        if (root.LFGEstates18 && root.LFGEstates18.state) {
          root.LFGEstates18.state.cityFilter = 'ALL';
          root.LFGEstates18.state.tierFilter = 'ALL';
        }
        listElScrollTopZeroV255();
        render18EstatesWithStickyFilterBarV255();
        return;
      }

      if (t.closest('[data-v255estowned]')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        v254.estateOwnedOnly = !v254.estateOwnedOnly;
        listElScrollTopZeroV255();
        render18EstatesWithStickyFilterBarV255();
        return;
      }

      if (t.closest('[data-v255estclaimview]')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var wasEmptyOwned = v254.estateOwnedOnly;
        v254.estateOwnedOnly = false;
        if (root.LFGEstates18 && root.LFGEstates18.state) {
          root.LFGEstates18.state.cityFilter = 'ALL';
          root.LFGEstates18.state.tierFilter = wasEmptyOwned ? 'STARTER' : 'ALL';
        }
        listElScrollTopZeroV255();
        render18EstatesWithStickyFilterBarV255();
        return;
      }

      var estRegBtn = t.closest('[data-v255estreg]');
      if (estRegBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (root.LFGEstates18 && root.LFGEstates18.state) {
          root.LFGEstates18.state.cityFilter = estRegBtn.getAttribute('data-v255estreg') || 'ALL';
        }
        listElScrollTopZeroV255();
        render18EstatesWithStickyFilterBarV255();
        return;
      }

      var estTierBtn = t.closest('[data-v255esttier]');
      if (estTierBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (root.LFGEstates18 && root.LFGEstates18.state) {
          root.LFGEstates18.state.tierFilter = estTierBtn.getAttribute('data-v255esttier') || 'ALL';
        }
        listElScrollTopZeroV255();
        render18EstatesWithStickyFilterBarV255();
        return;
      }

      var estBuyBtn = t.closest('[data-v255estbuy]');
      if (estBuyBtn && root.LFGEstates18) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var eidBuy = estBuyBtn.getAttribute('data-v255estbuy');
        var wNow = resolveWorld();
        var res = root.LFGEstates18.unlock18RegionalEstate(eidBuy, !!(wNow && wNow.inCombat));
        if (res && res.ok) {
          showCombatToastV254('Unlocked ' + res.estate.name + (res.housewarmingGranted ? ' (+100 Housewarming Schmeckles!)' : '!'));
          render18EstatesWithStickyFilterBarV255();
        } else if (res && res.needSchmeckles) {
          showCombatToastV254(res.reason);
          var MS3 = root.LFGModalStack;
          if (MS3 && typeof MS3.pushTransition === 'function') MS3.pushTransition('estate-modal', 'emporium-modal');
          else {
            var em3 = document.getElementById('estate-modal');
            if (em3) em3.classList.remove('active');
          }
          openSplitShopModalV255('TREASURY', 'WRITS');
        } else if (res && res.reason) {
          showCombatToastV254(res.reason);
        }
        return;
      }

      var estWritBtn = t.closest('[data-v255estwrit]');
      if (estWritBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var MS4 = root.LFGModalStack;
        if (MS4 && typeof MS4.pushTransition === 'function') MS4.pushTransition('estate-modal', 'emporium-modal');
        else {
          var em4 = document.getElementById('estate-modal');
          if (em4) em4.classList.remove('active');
        }
        openSplitShopModalV255('TREASURY', 'WRITS');
        return;
      }

      var estPrimBtn = t.closest('[data-v255estprim]');
      if (estPrimBtn && root.LFGEstates18) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var eidP = estPrimBtn.getAttribute('data-v255estprim');
        var ssP = resolveSaveStore();
        if (ssP && ssP.profile && ssP.profile.estates && eidP) {
          ssP.profile.estates.primarySeatEstateId = eidP;
          if (typeof ssP.setPrimaryEstateSeat === 'function') ssP.setPrimaryEstateSeat(eidP);
          if (typeof ssP.save === 'function') ssP.save();
          var specP = root.LFGEstates18.ESTATES_18_BY_ID && root.LFGEstates18.ESTATES_18_BY_ID[eidP];
          showCombatToastV254('Primary Home & House Vault set to ' + ((specP && specP.name) || eidP) + '!');
          render18EstatesWithStickyFilterBarV255();
        }
        return;
      }

      var estEnterBtn = t.closest('[data-v255estenter]');
      if (estEnterBtn && root.LFGEstates18) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        root.LFGEstates18.enter3dEstateInstance(estEnterBtn.getAttribute('data-v255estenter'));
        return;
      }

      var estDecorBtn = t.closest('[data-v255estdecor]');
      if (estDecorBtn && root.LFGEstates18) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (root.LFGEstates18.enter3dEstateInstance(estDecorBtn.getAttribute('data-v255estdecor'))) {
          setTimeout(function () { root.LFGEstates18.openHomeOnlySimpleDecorStudio(); }, 60);
        }
        return;
      }
    }, true);
  }

  function listElScrollTopZeroV255() {
    if (typeof document === 'undefined') return;
    var el = document.getElementById('estate-charter-list');
    if (el) el.scrollTop = 0;
  }

  function syncPhase2bOpenModalsV255() {
    if (typeof document === 'undefined') return;
    syncTwoShopEntryButtonsInTomeAndMenusV255();
    var empM = document.getElementById('emporium-modal');
    if (empM && empM.classList.contains('active')) {
      renderSplitShopModalV255(false);
    }
    var estM = document.getElementById('estate-modal');
    if (estM && estM.classList.contains('active') && !document.getElementById('v255-estate-sticky-filter-bar')) {
      render18EstatesWithStickyFilterBarV255();
    }
  }

  /* ==========================================================================
   * 8I. PHASE 2C (?v=255 FINAL): 30-MONSTER SIX LANDS BESTIARY LORE,
   *     CLICKABLE ILLUMINATED CHRONICLE MODAL, ??? FOG-OF-DISCOVERY LOCK &
   *     CLEAN COMPLETED MILESTONE CAP
   * ========================================================================== */
  var BESTIARY_30_CHRONICLES_V255 = [
    /* --- REGION 1: ASHENHOLD BASIN (Lv. 1-14) --- */
    {
      id: 'bst_r1_scav',
      name: 'Briar-Road Scavenger',
      aliases: ['Reliquary Acolyte', 'Outskirts Scavenger'],
      reg: 'REG_01_ASHENHOLD_BASIN',
      regName: 'Ashenhold Basin',
      tier: 'Overland Pack',
      lv: '1-14',
      iconKind: 'OUTRIDER',
      palette: ['#1e3a8a', '#facc15'],
      epithet: 'Bell-Iron Brigand of the South Bridge Approach',
      habitat: 'Briar-Road Outskirts, South Stone River Bridge & Sluice-Gate Ruins',
      summary: 'Deserters and sluice-thieves prying Bell-Iron rivets from the old bridge approaches south of Ashenhold.',
      chronicle: [
        'When the lower sluice-vaults beneath Ashenhold fractured, desperate road-gangs abandoned the timber Guilds to strip sacred Bell-Iron fittings from wayshrines and bridge parapets. Wrapped in oilcloth cloaks and mismatched watchman mail, they ambush lone travelers before Watch-Captain Vane\'s patrols can sound the horn.',
        'Though undisciplined alone, Scavengers fight in opportunistic trios--one lunging low with a rusted pry-blade to pin shields while companions flank toward casters and pack-horses.'
      ],
      tactics: 'Watch for their forward lunge windup; side-step or tap Block + ATK (Shield/Staff Bash) to stagger them, or sweep the entire pack with AoE combo finishers.',
      spoils: 'Bell-Iron Ore, Briar-Flax Cordage, Sluice-Watch Overland Relics & Sanctuary Gold.'
    },
    {
      id: 'bst_r1_hound',
      name: 'Ashenhold Feral Hound',
      aliases: ['Ash Hound', 'Silverwood Feral Hound'],
      reg: 'REG_01_ASHENHOLD_BASIN',
      regName: 'Ashenhold Basin',
      tier: 'Overland Pack',
      lv: '1-14',
      iconKind: 'HOUND',
      palette: ['#14532d', '#fbbf24'],
      epithet: 'Cinder-Muzzled Pack Stalker of the Silverwood',
      habitat: 'Silverwood Canopy Trails, Riverbanks & Barrows Edge',
      summary: 'Sinewy timber-hounds driven rabid by sub-vault bell hum and cinder-ash runoff.',
      chronicle: [
        'Once bred by Highward foresters to track boar across the Ashenhold river valley, whole kennels slipped their collars on the night the First-Bell cracked. Constant low-frequency resonance leaking from sunken crypt vents has left their eyes ember-bright and their jaws flecked with ash.',
        'Feral Hounds hunt in tight crescent packs, circling behind distracted archers and mages to hamstring unguarded heels.'
      ],
      tactics: 'Fast melee gap-closers; keep your flank turned so Shadow Skirmishers or Vanguard sweeps cleave two hounds at once, and dodge their leaping bite telegraph.',
      spoils: 'Cured Pelts, Silverwood Saplings, Crimson Draughts of Health & Sluice-Watch Boots.'
    },
    {
      id: 'bst_r1_cult',
      name: 'Pale-Choir Outrider',
      aliases: ['Bell Cultist', 'Pale Choir Zealot'],
      reg: 'REG_01_ASHENHOLD_BASIN',
      regName: 'Ashenhold Basin',
      tier: 'Overland Pack',
      lv: '2-14',
      iconKind: 'ZEALOT',
      palette: ['#4c1d95', '#e9d5ff'],
      epithet: 'Dissonant Bell-Chanter of the Outer Barrows',
      habitat: 'Bell-Crypt Grotto Approaches & Western Barrow Ridges',
      summary: 'Hooded apostates hurling discordant cinder-hexes from broken barrow stones.',
      chronicle: [
        'The Pale Choir preaches that the cracking of the First-Bell was no calamity, but an invitation to unmake the Six Lands\' mortal charters. Their Outriders prowl the hills outside Ashenhold carrying cracked bronze hand-chimes that twist prayers into searing bolts of violet ash.',
        'Each Outrider carries wax-sealed tallies marking which sanctuary shrines have been silenced along the kingsroad.'
      ],
      tactics: 'Ranged caster! Interrupt their hex channel with Block + ATK Bash, a gap-closer stun, or Hold-ATK Guard-Break to set them OFF-BALANCE (+25% incoming damage).',
      spoils: 'Cinder-Ash Dust, First-Bell Amber Shards, Pale-Scripture Tallies & Novice Staves.'
    },
    {
      id: 'bst_r1_garg',
      name: 'Gargant Road-Warden',
      aliases: ['Knell Brute Gargant', 'Gargant Warden'],
      reg: 'REG_01_ASHENHOLD_BASIN',
      regName: 'Ashenhold Basin',
      tier: 'Field Boss',
      lv: '8-14',
      iconKind: 'COLOSSUS',
      palette: ['#7f1d1d', '#f59e0b'],
      epithet: 'Iron-Shackled Siege Brute of the Western Ridge',
      habitat: 'Western Wasteland Ridge & Broken Watchtower Crossroads',
      summary: 'Towering bell-chained colossus swinging an uprooted iron boundary pillar across the western road.',
      chronicle: [
        'In ages past, penitent siege-giants swore masonry oaths to haul cathedral lintels up Ashenhold\'s escarpment. When Pale-Choir saboteurs drove resonant tuning-spikes into this warden\'s iron collar, grief and fury fused into blind territorial wrath.',
        'Now the Gargant Road-Warden pulverizes merchant wagons and cultists alike, treating every tolling bell or clashing shield as a challenge to its ancient watch.'
      ],
      tactics: 'Heavy dark-crimson ground slam telegraphs! Dodge outside the red ring to arm COUNTER-STRIKE [C], then chain Hold-ATK Guard-Breaks to topple its 100-Posture bar for 1.5x EXPOSED damage.',
      spoils: 'Tempered Bell-Iron Ingots, Rare Blue Sluice-Watch Relics, Relic Shards & Field Boss Gold.'
    },
    {
      id: 'bst_d01_mal',
      name: 'Arch-Prelate Malakor',
      aliases: ['Malakor', 'Prelate Malakor'],
      reg: 'REG_01_ASHENHOLD_BASIN',
      regName: 'Ashenhold Basin',
      tier: 'Dungeon Boss',
      lv: '5+',
      iconKind: 'PRELATE',
      palette: ['#581c87', '#fde047'],
      epithet: 'Apostate Keeper of the Sunken Reliquary Vaults',
      habitat: 'The Sunken Reliquary (Beat 8 Final Cathedral Nave)',
      summary: 'Fallen high prelate conducting drowned First-Bell shockwaves inside the Sunken Reliquary.',
      chronicle: [
        'Once entrusted with lubricating the flood-chains that kept Ashenhold\'s under-cathedral dry, Arch-Prelate Malakor heard a second, older rhythm echoing beneath the baptismal cistern. Convinced the surface clergy had muffled the true voice of the First-Bell, he pried the lower sluice-bolts and drowned three cloister wards.',
        'Clad in waterlogged cloth-of-gold and wielding a tuning-crozier of black bronze, Malakor commands resonant shockwaves that shatter stone pillars and test every party\'s coordination.'
      ],
      tactics: '8-Beat Dungeon Boss: Interrupt his Resonant Hymnal casts immediately to shatter active red telegraphs, have your Vanguard hold center-nave aggro, and unleash Lv.5 Ultimates + Choir Bell [X] when TOPPLED.',
      spoils: 'Guaranteed Dungeon Blue/Purple/Gold Reliquary Set Piece (Bell-Warden / Seraph / Astral / Stalker) & Relic Shards.'
    },

    /* --- REGION 2: QADIRAN GLASS WASTES (Lv. 10-20) --- */
    {
      id: 'bst_r2_stalk',
      name: 'Glass-Waste Dune Stalker',
      aliases: ['Dune Stalker', 'Qadiran Stalker'],
      reg: 'REG_02_QADIRAN_GLASS_WASTES',
      regName: 'Qadiran Glass Wastes',
      tier: 'Overland Pack',
      lv: '10-20',
      iconKind: 'HOUND',
      palette: ['#9a3412', '#fde047'],
      epithet: 'Vitrified Sand-Predator of the Caravan Tracks',
      habitat: 'Fused-Glass Dune Basins & Qanat Oasis Approaches',
      summary: 'Razor-scaled desert courser skittering silently across solar-fused glass flats.',
      chronicle: [
        'Centuries of concentrated mirror-kiln heat turned swathes of the Qadiran desert into ripples of green volcanic glass. Dune Stalkers evolved translucent silicate plates along their flanks that refract noon sunlight, rendering them nearly invisible until they spring upon caravan outriders.',
        'Qadiran drovers hang brass wind-chimes from camel saddles specifically to catch the Stalkers\' sub-sand vibrations.'
      ],
      tactics: 'High mobility bleeds; block or roll-dodge their opening pounce to prime Evade Crit, then punish their low posture threshold.',
      spoils: 'Smoked-Copper Filings, Vitrified Sand-Glass, Glass-Mirage Leather & Oasis Herbs.'
    },
    {
      id: 'bst_r2_raid',
      name: 'Lazari Cinder Raider',
      aliases: ['Cinder Raider', 'Lazari Raider'],
      reg: 'REG_02_QADIRAN_GLASS_WASTES',
      regName: 'Qadiran Glass Wastes',
      tier: 'Overland Pack',
      lv: '10-20',
      iconKind: 'CORSAIR',
      palette: ['#b45309', '#fef08a'],
      epithet: 'Solar-Blade Marauder of the Salt Caravans',
      habitat: 'Eastern Kiln Highways & Broken Qanat Aqueducts',
      summary: 'Desert outlaws wielding sun-heated Smoked-Copper sabers that sear armor joints.',
      chronicle: [
        'Exiled furnace-guards of the old Lazari foundry clans, Cinder Raiders coat their curved copper blades in mineral pitch that ignites when drawn across flint scabbards. They raid spice and ingot convoys moving between Qadira Sun-Spire and the eastern highland passes.',
        'Despite their banditry, they adhere to a strict desert code--never poisoning an oasis well, even in retreat.'
      ],
      tactics: 'Watch for spinning double-slash flurries; parry with Defensive Block or step behind them for +22% Skirmisher Flank damage.',
      spoils: 'Smoked-Copper Ingots, Saffron Cloth Scraps, Glass-Mirage Weapons & Gold Coin.'
    },
    {
      id: 'bst_r2_zeal',
      name: 'Smoked-Copper Zealot',
      aliases: ['Copper Zealot', 'Kiln Zealot'],
      reg: 'REG_02_QADIRAN_GLASS_WASTES',
      regName: 'Qadiran Glass Wastes',
      tier: 'Overland Pack',
      lv: '12-20',
      iconKind: 'ZEALOT',
      palette: ['#c2410c', '#fde68a'],
      epithet: 'Mirror-Kiln Pyromancer of the Sun-Spire Heresy',
      habitat: 'Solar Mirror Ruins & Western Kiln Rim',
      summary: 'Fanatical sun-scribes focusing blinding solar lances through brass astrolabe rings.',
      chronicle: [
        'Sworn to Shahir al-Laza\'s burning doctrine, Smoked-Copper Zealots believe mortal alloy is impure until melted beneath the noon zenith. They carry portable mirror-staves lined with polished copper petals that concentrate desert light into ground-scorching pyres.',
        'Their masks are brazed shut at initiation, leaving only narrow slit-lenses tinted with emerald slag.'
      ],
      tactics: 'Interrupt their Solar Pyre channel with Shield/Staff Bash or pull chains before the crimson floor circle detonates!',
      spoils: 'Cinder-Ash, Solar Brass Lenses, Smoked-Copper Staves & Magicka Draughts.'
    },
    {
      id: 'bst_r2_jabir',
      name: 'Jabir Cinder-Colossus',
      aliases: ['Cinder-Colossus', 'Jabir al-Laza'],
      reg: 'REG_02_QADIRAN_GLASS_WASTES',
      regName: 'Qadiran Glass Wastes',
      tier: 'Field Boss',
      lv: '16-20',
      iconKind: 'COLOSSUS',
      palette: ['#ea580c', '#fef08a'],
      epithet: 'Molten Slag Juggernaut of the Western Kiln Craters',
      habitat: 'Great Vitrified Crater West of Qadira Sun-Spire',
      summary: 'Walking furnace-golem of fused obsidian glass and white-hot copper slag.',
      chronicle: [
        'During the Great Kiln Rupture, a thirty-ton crucible of molten Smoked-Copper spilled into an ancient Pale-Choir resonance seal buried under the sand. The slag stood upright around an iron bell-core, adopting the name of the master-founder who died trying to bank the vents.',
        'Every footstep of the Jabir Cinder-Colossus leaves cooling puddles of glass across the desert floor.'
      ],
      tactics: 'Avoid overlapping slag shockwaves; use Bar-Swap Oath Detonation and Hold-ATK Guard-Break to crack its molten carapace and vacuum the dropped Vitality Motes.',
      spoils: 'First-Bell Amber, Rare Glass-Mirage Armor Pieces, Tempering Flux & Relic Shards.'
    },
    {
      id: 'bst_gt02_shah',
      name: 'Shahir al-Laza, Sun-Sovereign',
      aliases: ['Shahir al-Laza', 'Sun-Sovereign'],
      reg: 'REG_02_QADIRAN_GLASS_WASTES',
      regName: 'Qadiran Glass Wastes',
      tier: 'Grand Trial',
      lv: '50',
      iconKind: 'SOVEREIGN',
      palette: ['#d97706', '#fffbeb'],
      epithet: 'Immortal Astrolabe Monarch of the Zenith Spire',
      habitat: 'Qadiran Solar Astrolabe (8-Hero Weekly Grand Trial)',
      summary: 'Pinnacle raid sovereign commanding rotating orbital mirror-rings and twin solar supernovas.',
      chronicle: [
        'Crowned atop the Qadiran Solar Astrolabe before the First-Bell calendar began, Shahir al-Laza bound his life-thread to the celestial brass rings that track the Six Lands\' sun. He views mortal kingdoms as fleeting dust motes drifting across an eternal lens.',
        'Challengers ascending his spire at Level 50 must contend with synchronized astrolabe alignments that flood entire quadrants in white-gold fire while Sanctuary Clerics weave Golden Aegis barriers across the eight-hero company.'
      ],
      tactics: 'Lv.50 Grand Trial Raid Boss: Stack inside Sanctuary wards during Zenith Eclipse, coordinate Squad [Hold Ult] until Posture Break, and punish EXPOSED windows with 3-piece Raid Slayer sets.',
      spoils: 'Weekly Coffer: Guaranteed Legendary Gold Raid Set Piece + 1 Sovereign Tempering Seal.'
    },

    /* --- REGION 3: STEPPE & SALT HIGHLANDS (Lv. 16-28) --- */
    {
      id: 'bst_r3_wolf',
      name: 'Kurgan Storm-Wolf',
      aliases: ['Storm-Wolf', 'Highland Storm-Wolf'],
      reg: 'REG_03_STEPPE_SALT_HIGHLANDS',
      regName: 'Steppe Highlands',
      tier: 'Overland Pack',
      lv: '16-28',
      iconKind: 'HOUND',
      palette: ['#0369a1', '#bae6fd'],
      epithet: 'Static-Maned Courser of the Halite Flats',
      habitat: 'White Halite Salt Pans & Kurgan Mound Grasslands',
      summary: 'Broad-chested highland wolves whose silver pelts crackle with dry steppe lightning.',
      chronicle: [
        'Galloping across wind-scoured salt flats builds fierce electrostatic charges in the thick winter coats of Kurgan Storm-Wolves. When the pack closes its jaws around prey, arcs of blue fulgurite spark leap between alpha and flankers.',
        'Nomad riders of Kurgan Ring respect Storm-Wolves as omens of incoming squalls, never hunting them during calving moons.'
      ],
      tactics: 'Pack arcs deal burst shock damage if wolves stack tightly; cleave them quickly and dodge their linear static-leap telegraph.',
      spoils: 'Storm-Charged Pelts, Ward-Salt Crystals, Halite-Gale Boots & Stamina Draughts.'
    },
    {
      id: 'bst_r3_mar',
      name: 'Salt-Crag Marauder',
      aliases: ['Crag Marauder', 'Steppe Marauder'],
      reg: 'REG_03_STEPPE_SALT_HIGHLANDS',
      regName: 'Steppe Highlands',
      tier: 'Overland Pack',
      lv: '16-28',
      iconKind: 'OUTRIDER',
      palette: ['#334155', '#38bdf8'],
      epithet: 'Halite-Shielded Reaver of the Windward Passes',
      habitat: 'Eastern Steppe Escarpments & Salt-Caravan Defiles',
      summary: 'Heavy highland warriors bracing behind salt-crusted iron bucklers in narrow ridge passes.',
      chronicle: [
        'Renegade bannermen from fractured steppe clans, Salt-Crag Marauders cure their leather lamellar in saturated brine until it turns as rigid as quarry slate. They hold high defiles between Kurgan Ring and Ashenhold, demanding tribute in iron arrowheads and horse-grain.',
        'Their heavy bucklers shrug off light skirmishing fire unless cracked by charged heavy strikes.'
      ],
      tactics: 'High block defense! Hold [ATK] for 0.42s to unleash a Charged Guard-Break (+32 Posture) right through their salt-crusted shields.',
      spoils: 'Bell-Iron Ingots, Brine-Hardened Leather, Halite-Gale Hauberks & Gold.'
    },
    {
      id: 'bst_r3_sky',
      name: 'Fulgurite Sky-Caller',
      aliases: ['Sky-Caller', 'Storm Shaman'],
      reg: 'REG_03_STEPPE_SALT_HIGHLANDS',
      regName: 'Steppe Highlands',
      tier: 'Overland Pack',
      lv: '18-28',
      iconKind: 'ZEALOT',
      palette: ['#1d4ed8', '#7dd3fc'],
      epithet: 'Tempest Diviner of the Vitrified Monoliths',
      habitat: 'Fulgurite Standing Stones & High Ridge Cairns',
      summary: 'Highland storm-mystics drawing jagged lightning lances down onto exposed crags.',
      chronicle: [
        'Wherever lightning strikes the salt-sand of the highlands, hollow tubes of glassy fulgurite fuse deep into the earth. Sky-Callers unearth these tubes and bind them to iron-shod staves, acting as living lightning rods during dry-thunder seasons.',
        'Driven militant by Khagan Orin\'s war-drums, they call localized storm-cells down upon any outsider crossing the cairn lines.'
      ],
      tactics: 'Priority interrupt target! Bash or stun their Sky-Lance channel to trigger OFF-BALANCE (+25% DMG) and drop a blue Magicka Mote.',
      spoils: 'Fulgurite Shards, Storm-Caller Staves, Sapphire Magicka Draughts & Cinder-Ash.'
    },
    {
      id: 'bst_r3_chief',
      name: 'Thunder-Crag Chieftain',
      aliases: ['Crag Chieftain', 'Steppe Chieftain'],
      reg: 'REG_03_STEPPE_SALT_HIGHLANDS',
      regName: 'Steppe Highlands',
      tier: 'Field Boss',
      lv: '24-28',
      iconKind: 'COLOSSUS',
      palette: ['#1e40af', '#facc15'],
      epithet: ' Fulgurite War-hammer Sovereign of the High Cairns',
      habitat: 'Northern Monolith Circle of the Steppe Highlands',
      summary: 'Mail-clad steppe warlord whose earthshatter maul calls secondary lightning rings.',
      chronicle: [
        'Towering head and shoulders above his ridge-guard, the Thunder-Crag Chieftain wields a monolithic war-maul cored with magnetized lodestone. Each time he drives the hammerhead into the halite shelf, static shockwaves ripple outward along natural salt veins.',
        'Three guild expeditions failed to dislodge his warband before Kurgan Ring posted a permanent sovereign charter bounty upon his horned helm.'
      ],
      tactics: 'Two-stage telegraph: dodge the inner hammer slam, then step back inside after the outer lightning ring fires to land a 0-cost COUNTER-STRIKE [C].',
      spoils: 'Halite-Gale Rare/Epic Gear, First-Bell Amber, Tempering Flux & Relic Shards.'
    },
    {
      id: 'bst_d04_orin',
      name: 'Khagan Orin Storm-Bearer',
      aliases: ['Khagan Orin', 'Orin Storm-Bearer'],
      reg: 'REG_03_STEPPE_SALT_HIGHLANDS',
      regName: 'Steppe Highlands',
      tier: 'Dungeon Boss',
      lv: '24+',
      iconKind: 'PRELATE',
      palette: ['#0284c7', '#fde047'],
      epithet: 'Tempest Lord of Fulgurite Crag Keep',
      habitat: 'Fulgurite Crag Keep (Beat 8 High Storm-Bastion)',
      summary: 'Armored tempest warlord commanding twin converging storm-rings atop Crag Keep.',
      chronicle: [
        'Khagan Orin united the warring highland banners by capturing an intact First-Bell resonance clapper and mounting it atop the lightning-spire of Fulgurite Crag Keep. Every thunderbolt striking the keep rings the clapper, supercharging his plate armor with gale-force kinetic wards.',
        'He fights with disciplined martial honor, saluting any four-hero vanguard strong enough to breach his inner courtyard before unleashing the full fury of the highland sky.'
      ],
      tactics: '4-Hero Dungeon Boss: Break his Storm-Ward posture quickly with Bar-Swap Oath Detonations and Shield Rush staggers, and keep party members spread during chain-lightning arcs.',
      spoils: 'Guaranteed Dungeon Set Piece (Thunder-Crag / Sky-Choir / Tempest / Gale-Dragoon) & Relic Shards.'
    },

    /* --- REGION 4: REED-FEN LOWLANDS (Lv. 20-34) --- */
    {
      id: 'bst_r4_lurk',
      name: 'Mire-Fen Bog Lurker',
      aliases: ['Bog Lurker', 'Reed-Fen Lurker'],
      reg: 'REG_04_REED_FEN_LOWLANDS',
      regName: 'Reed-Fen Lowlands',
      tier: 'Overland Pack',
      lv: '20-34',
      iconKind: 'HOUND',
      palette: ['#065f46', '#6ee7b7'],
      epithet: 'Bioluminescent Ambush Predator of the Sunken Canals',
      habitat: 'Reedhaven Lantern Canals & Cypress Root Shallows',
      summary: ' Frilled amphibious marsh-hunter surging silently from glowing bog shallows.',
      chronicle: [
        ' camouflaged by peat-moss hides and reed-like dorsal spines, Bog Lurkers lie motionless beneath the emerald canal water of the lowlands for hours. Only the faint bioluminescent lure beneath their jaw betrays their ambush before they lunge onto wooden causeways.',
        'Reedhaven canal-boatmen tap iron poles against their hulls in three-beat rhythms to startle Lurkers out of narrow locks.'
      ],
      tactics: 'Watch shallow water edges; cleanse or ward their corrosive mire spit and cleave them when they surface onto dry causeways.',
      spoils: 'Luminous Fen-Spores, Marsh Reed-Fiber, Fen-Lantern Breeches & Health Draughts.'
    },
    {
      id: 'bst_r4_husk',
      name: 'Rusted Automaton Husk',
      aliases: ['Automaton Husk', 'Songsmith Automaton'],
      reg: 'REG_04_REED_FEN_LOWLANDS',
      regName: 'Reed-Fen Lowlands',
      tier: 'Overland Pack',
      lv: '22-34',
      iconKind: 'AUTOMATON',
      palette: ['#115e59', '#5eead4'],
      epithet: 'Corroded Living-Iron Sentinel of the Sunken Foundries',
      habitat: 'Drowned Songsmith Causeways & Ziggurat Approaches',
      summary: 'Vine-choked clockwork sentinel driven by a still-humming Songsmith resonance core.',
      chronicle: [
        'Before the lowland levees subsided, the Songsmith Guild cast "Living-Iron" canal wardens animated by harmonic tuning forks in their ribcages. Centuries of marsh damp rusted their outer plates, yet the discordant tremor from Ashenhold rewound their dormant spring-drums.',
        'Unable to distinguish pilgrim from intruder, Rusted Automaton Husks march endless knee-deep patrols around drowned sluice arches.'
      ],
      tactics: 'Sturdy construct armor; strike from the flank (+22% Skirmisher bonus) or use Lightning/Astral skills and Hold-ATK Guard-Breaks to crack their rusted gears.',
      spoils: 'Living-Iron Rivets, Bell-Iron Ore, Songsmith Gear Components & Relic Shards.'
    },
    {
      id: 'bst_r4_witch',
      name: 'Briar-Spore Witch',
      aliases: ['Spore Witch', 'Mire Witch'],
      reg: 'REG_04_REED_FEN_LOWLANDS',
      regName: 'Reed-Fen Lowlands',
      tier: 'Overland Pack',
      lv: '22-34',
      iconKind: 'SIREN',
      palette: ['#166534', '#bef264'],
      epithet: 'Mycelial Hex-Weaver of the Deep Spore-Mire',
      habitat: 'Hollow Cypress Groves & Bioluminescent Spore Hummocks',
      summary: 'Marsh hermits weaving choking clouds of luminescent briar-spores and root-snares.',
      chronicle: [
        'Rejecting the iron walls of Reedhaven, Briar-Spore Witches cultivate symbiotic fungal lanterns inside hollowed cypress trunks. They brew hallucinogenic bog-mists that disorient trespassers and feed rusted iron offerings to the root networks below.',
        'Their antlered reed-masks filter toxic marsh damp while amplifying their eerie wetland chants.'
      ],
      tactics: 'Interrupt their Spore-Cloud cast immediately with Bash or pull skills, and step out of lingering crimson poison rings.',
      spoils: 'Luminous Spores, Silverwood Heartwood, Fen-Lantern Vestments & Magicka Draughts.'
    },
    {
      id: 'bst_r4_matron',
      name: 'Matron of the Sunken Fen',
      aliases: ['Fen Matron', 'Sunken Fen Matron'],
      reg: 'REG_04_REED_FEN_LOWLANDS',
      regName: 'Reed-Fen Lowlands',
      tier: 'Field Boss',
      lv: '30-34',
      iconKind: 'SIREN',
      palette: ['#047857', '#fde047'],
      epithet: 'Elder Root-Sovereign of the Drowned Sanctuary',
      habitat: 'Southern Sunken Ziggurat Basin of the Reed-Fen',
      summary: 'Ancient marsh matriarch summoning concentric toxic spore-blooms and living briar-thorns.',
      chronicle: [
        'Whispered of in Reedhaven lullabies as an exiled Songsmith botanist who merged her spirit with an ancient swamp-willow, the Matron of the Sunken Fen rules the deepest mire basin. Living-iron chains and blooming night-orchids drape her towering silhouette.',
        'She fiercely guards the submerged vault-keys leading toward the Songsmith Iron Ziggurat, testing challengers withoverlapping rings of mire-venom.'
      ],
      tactics: 'Save Sanctum Cleric cleanses/barriers and Dodge-Roll through her expanding Spore Ring telegraph to trigger COUNTER-STRIKE [C] and topple her posture.',
      spoils: 'Rare/Epic Fen-Lantern Relics, First-Bell Amber, Sovereign Herb Bundles & Gold.'
    },
    {
      id: 'bst_d06_urad',
      name: 'Forgemaster Urad-Silt',
      aliases: ['Urad-Silt', 'Forgemaster Urad'],
      reg: 'REG_04_REED_FEN_LOWLANDS',
      regName: 'Reed-Fen Lowlands',
      tier: 'Dungeon Boss',
      lv: '28+',
      iconKind: 'AUTOMATON',
      palette: ['#0f766e', '#facc15'],
      epithet: 'Undying Master-Founder of the Songsmith Iron Ziggurat',
      habitat: 'Songsmith Iron Ziggurat (Beat 8 Core Crucible Nave)',
      summary: 'Colossal living-iron foundry master venting steam-hammers and molten bronze waves.',
      chronicle: [
        'Refusing to abandon his great water-powered trip-hammers when the Reed-Fen sank, Forgemaster Urad-Silt encased himself within a masterwork chassis of Living-Iron and brass bellows. For three hundred years he has stoked the Ziggurat\'s sealed core, forging weapons for an army that long since turned to dust.',
        'His anvil strikes ring at the exact pitch of the First-Bell, shaking slag from the ziggurat ceiling and demanding crisp movement from all four heroes.'
      ],
      tactics: '4-Hero Dungeon Boss: Bash-interrupt his Overheat Vent channel, kite him clear of molten floor grates, and detonate Bar-Swap Oath Marks during his 5s EXPOSED kneel.',
      spoils: 'Guaranteed Dungeon Set Piece (Living-Iron / Lifebinder / Resonance / Venomancer) & Relic Shards.'
    },

    /* --- REGION 5: FJORD & SUN-PASS (Lv. 30-42) --- */
    {
      id: 'bst_r5_fang',
      name: 'Frostbridge White-Fang',
      aliases: ['White-Fang', 'Fjord White-Fang'],
      reg: 'REG_05_FJORD_SUN_PASS',
      regName: 'Fjord & Sun-Pass',
      tier: 'Overland Pack',
      lv: '30-42',
      iconKind: 'HOUND',
      palette: ['#1e3a8a', '#e0f2fe'],
      epithet: 'Glacial Apex Dire-Wolf of the Pale-Pass Drifts',
      habitat: 'Snowbound Pine Terraces & Frostbridge Gorge Trails',
      summary: 'Ghost-white alpine dire-wolves whose frost-rimed jaws chill stamina and footing.',
      chronicle: [
        'Larger and deadlier than lowland timber wolves, Frostbridge White-Fangs stalk the high avalanche ledges above the Fjord. Their breath condenses into freezing mist that numbs exposed fingers on bowstrings and shield-straps alike.',
        'Frostbridge rangers claim a White-Fang alpha can hear a traveler\'s heartbeat beneath three feet of packed drift-snow.'
      ],
      tactics: 'Avoid getting surrounded in chill auras; pull with ranged bolts or Vanguard Shield Rush and cleave the pack down together.',
      spoils: 'Glacial White Pelts, Rime-Ice Shards, Rime-Watch Sabatons & Vigor Draughts.'
    },
    {
      id: 'bst_r5_reav',
      name: 'Glacial Rime-Reaver',
      aliases: ['Rime-Reaver', 'Fjord Reaver'],
      reg: 'REG_05_FJORD_SUN_PASS',
      regName: 'Fjord & Sun-Pass',
      tier: 'Overland Pack',
      lv: '32-42',
      iconKind: 'CORSAIR',
      palette: ['#0f172a', '#7dd3fc'],
      epithet: 'Rime-Steel Berserker of the Basalt Watchposts',
      habitat: 'Ruined Fjord Watchtowers & Frozen Sky-Bridge Ramps',
      summary: 'Fur-cloaked highland raiders swinging heavy two-handed Rime-Steel greataxes.',
      chronicle: [
        'Sworn to the old Jotun-cults of the northern glacier, Glacial Rime-Reavers quench their notched greataxes in sub-zero meltwater laced with powdered bell-amber. The resulting Rime-Steel never dulls and leaves jagged frostbite along dented plate.',
        'They occupy abandoned basalt watchposts along the Sun-Pass, ambushing supply sleds bound for Frostbridge.'
      ],
      tactics: 'Slow, devastating overhead axe cleaves; side-step the narrow red cone telegraph and counter with Hold-ATK Guard-Break.',
      spoils: 'Rime-Steel Ingots, Heavy Fur Mantles, Rime-Watch Weapons & Sanctuary Gold.'
    },
    {
      id: 'bst_r5_cryo',
      name: 'Pale-Pass Cryomancer',
      aliases: ['Cryomancer', 'Fjord Cryomancer'],
      reg: 'REG_05_FJORD_SUN_PASS',
      regName: 'Fjord & Sun-Pass',
      tier: 'Overland Pack',
      lv: '32-42',
      iconKind: 'ZEALOT',
      palette: ['#1e40af', '#bae6fd'],
      epithet: 'Hoarfrost Binder of the Sky-Anchor Cliffs',
      habitat: 'Ice-Crowned Sky-Anchor Spires & Sun-Pass Ledges',
      summary: 'Glacial battle-mystics summoning erupting ice-spires beneath ranged heroes.',
      chronicle: [
        'Scholars who ventured too high into the Pale-Pass blizzards returned speaking in hushed, echoing cadences, carrying icicle-crowned staves that never thaw. Pale-Pass Cryomancers weave hoarfrost runes onto cliffstone,flash-freezing the air beneath approaching boots.',
        'They guard the outer glacier approaches leading up to Jotun-Voss\'s bastion.'
      ],
      tactics: 'Interrupt their Hoarfrost Spire channel with Shield/Staff Bash or ranged CC to trigger OFF-BALANCE and shatter their ice barrier.',
      spoils: 'Glacial Rime-Crystals, Pale-Pass Hoods, Sapphire Magicka Draughts & Cinder-Ash.'
    },
    {
      id: 'bst_r5_hrim',
      name: 'Jotun-Guard Hrim-Breaker',
      aliases: ['Hrim-Breaker', 'Jotun-Guard'],
      reg: 'REG_05_FJORD_SUN_PASS',
      regName: 'Fjord & Sun-Pass',
      tier: 'Field Boss',
      lv: '38-42',
      iconKind: 'TITAN',
      palette: ['#1d4ed8', '#e0f2fe'],
      epithet: 'Glacier-Armored Gatekeeper of the Upper Sun-Pass',
      habitat: 'Shattered Glacier Arch North of Frostbridge',
      summary: 'Towering frost-plated champion shattering ridge passes with seismic ice-quakes.',
      chronicle: [
        'Clad in meter-thick plates of blue glacier ice riveted over ancient Jotun bronze, Hrim-Breaker stands vigil before the high avalanche gates. Legends hold he has stood watch through forty Rime-Bell Solstices without banking a single campfire.',
        'When roused to battle, every swing of his anchor-chain flail sends razor-sharp ice splinters skittering across the basalt pass.'
      ],
      tactics: 'High-impact Field Boss: block or dodge his 360-degree permafrost slam, use Choir Bell [X] to strip posture, and harvest dropped Vitality Motes during his Topple kneel.',
      spoils: 'Epic/Rare Rime-Watch Gear, First-Bell Amber, Tempering Flux & Relic Shards.'
    },
    {
      id: 'bst_gt03_voss',
      name: 'Jotun-Voss the Rime-Titan',
      aliases: ['Jotun-Voss', 'Rime-Titan'],
      reg: 'REG_05_FJORD_SUN_PASS',
      regName: 'Fjord & Sun-Pass',
      tier: 'Grand Trial',
      lv: '50',
      iconKind: 'TITAN',
      palette: ['#0369a1', '#fde047'],
      epithet: 'Sovereign Glacial Colossus of the Rime-Titan Citadel',
      habitat: 'Rime-Titan Citadel (8-Hero Weekly Grand Trial)',
      summary: 'Pinnacle Lv.50 raid titan commanding blizzard whiteouts and shattering glacier pillars.',
      chronicle: [
        'Carved from the living heart of the northern crown-glacier during the First Age of Bells, Jotun-Voss slumbered beneath Frostbridge until the continent\'s resonance grid destabilized. Rising within the Rime-Titan Citadel, his roar alone triggers whiteout squalls across the Fjord.',
        'Eight-hero raid companies must shelter behind basalt sky-anchors during his Absolute Zero gale while tanks brace against mountain-splitting cleaves.'
      ],
      tactics: 'Lv.50 Grand Trial Raid Boss: Coordinate tank swaps/blocks on Glacier Cleave, interrupt Permafrost Choir adds, and stack all Ultimates + Reactive [CHAIN] bursts during EXPOSED topple windows.',
      spoils: 'Weekly Coffer: Guaranteed Legendary Gold Raid Set Piece + 1 Sovereign Tempering Seal.'
    },

    /* --- REGION 6: TIDAL HARBOR REACH (Lv. 36-50) --- */
    {
      id: 'bst_r6_cors',
      name: 'Abyssal Reef-Corsair',
      aliases: ['Reef-Corsair', 'Abyssal Corsair'],
      reg: 'REG_06_TIDAL_HARBOR_REACH',
      regName: 'Tidal Harbor Reach',
      tier: 'Overland Pack',
      lv: '36-50',
      iconKind: 'CORSAIR',
      palette: ['#155e75', '#fde047'],
      epithet: 'Barnacle-Plated Reaver of the Thalassa Cliff-Walks',
      habitat: 'Shipwreck Coves, Sea-Cliff Causeways & Breakwater Piers',
      summary: 'Salt-hardened sea raiders armed with barbed harpoons and Corsair-Bronze cutlasses.',
      chronicle: [
        'Crewmen of the black-sailed wrecks dashed against Thalassa\'s outer reef, Abyssal Reef-Corsairs salvage drowned Sea-Bell bronze to forge serrated boarding sabers. Barnacles and coral encrust their pauldrons like living heraldry.',
        'They scale harbor cliff-walks on grappling hooks at high tide, challenging even veteran Lv.36-50 adventurers.'
      ],
      tactics: 'Watch for harpoon pull telegraphs; break their boarding guard with Hold-ATK Guard-Break and counter-cleave.',
      spoils: 'Corsair-Bronze Ingots, Abyssal Pearl-Shell, Tide-Corsair Gear & Gold.'
    },
    {
      id: 'bst_r6_spine',
      name: 'Tide-Pool Spine-Hound',
      aliases: ['Spine-Hound', 'Tidal Spine-Hound'],
      reg: 'REG_06_TIDAL_HARBOR_REACH',
      regName: 'Tidal Harbor Reach',
      tier: 'Overland Pack',
      lv: '36-50',
      iconKind: 'HOUND',
      palette: ['#0e7490', '#67e8f9'],
      epithet: 'Venom-Quilled Reef Beast of the Turquoise Coves',
      habitat: 'Tidal Grottoes, Coral Flats & Sea-Arch Causeways',
      summary: 'sleek amphibious reef-hounds firing venomous brine-quills before closing to rend.',
      chronicle: [
        'Adapted to the surging tides of the western reach, Tide-Pool Spine-Hounds bristle with hollow coral-hard quills along their spines. They herd prey toward slick tide-pools where footing falters before snapping with crushing jaw-strength.',
        'Thalassa pearl-divers carry thick buckler-shells specifically to deflect Spine-Hound quill volleys.'
      ],
      tactics: 'Sidestep their fan-shaped quill volley telegraph, then close rapidly to stagger them before they leap away.',
      spoils: 'Venomous Reef-Quills, Sea-Leather, Tide-Corsair Boots & Health/Stamina Draughts.'
    },
    {
      id: 'bst_r6_siren',
      name: 'Sea-Bell Siren Acolyte',
      aliases: ['Siren Acolyte', 'Sea-Bell Acolyte'],
      reg: 'REG_06_TIDAL_HARBOR_REACH',
      regName: 'Tidal Harbor Reach',
      tier: 'Overland Pack',
      lv: '38-50',
      iconKind: 'SIREN',
      palette: ['#164e63', '#c084fc'],
      epithet: 'Abyssal Tide-Chanter of the Drowned Belfries',
      habitat: 'Submerged Sea-Bell Arches & Promontory Ruins',
      summary: 'Tidal choir mystics singing crushing abyssal water-spouts up from the reef.',
      chronicle: [
        'Where the Pale Choir worships ash, the Sea-Bell Siren Acolytes venerate the drowned sister-bells lost beneath Thalassa\'s trench. Their conch-and-bronze tuning rods resonate with incoming swells, lifting geysers of dark brine onto cliffside roads.',
        'Mariners stuff beeswax into their helm-visors when sailing past Siren promontories at dusk.'
      ],
      tactics: 'High-priority caster! Interrupt their Abyssal Geyser song with Bash or stun skills to set them OFF-BALANCE and cancel active red waterspouts.',
      spoils: 'Abyssal Pearls, Sea-Bell Chimes, Tide-Corsair Vestments & Sovereign Elixirs.'
    },
    {
      id: 'bst_r6_vael',
      name: 'Corsair-Captain Vael-Tide',
      aliases: ['Vael-Tide', 'Captain Vael-Tide', 'Vael-Leviathan'],
      reg: 'REG_06_TIDAL_HARBOR_REACH',
      regName: 'Tidal Harbor Reach',
      tier: 'Field Boss',
      lv: '45-50',
      iconKind: 'CORSAIR',
      palette: ['#0891b2', '#facc15'],
      epithet: 'Dread Admiral of the Wrecked Armada',
      habitat: 'Sea-Bell Promontory Overlooking the Western Trench',
      summary: 'Ruthless corsair sovereign wielding an anchor-flail and summoning broadside cannon-squalls.',
      chronicle: [
        'Once Grand Admiral of Thalassa\'s outer breakwater fleet, Vael-Tide sailed his flagship straight into the maelstrom over the sunken Sea-Bell vault and returned a decade later with a hull of bone-coral and bronze. Neither wholly mortal nor drowned phantom, he claims every cove outside Thalassa\'s harbor chains.',
        'His anchor-chain sweeps and tidal broadside telegraphs represent the ultimate open-world Field Boss test in the Six Lands.'
      ],
      tactics: 'Endgame Field Boss: Dodge his sweeping Anchor Broadside lines, interrupt his Maelstrom Horn call, and chain Bar-Swap Detonations + Choir Bell [X] to break his 100-Posture guard.',
      spoils: 'Epic Lv.45-50 Tide-Corsair Relics, First-Bell Amber, Tempering Flux & Relic Shards.'
    },
    {
      id: 'bst_gt04_eid',
      name: 'The First-Bell Eidolon',
      aliases: ['First-Bell Eidolon', 'The Pale Sovereign', 'Eidolon'],
      reg: 'REG_06_TIDAL_HARBOR_REACH',
      regName: 'Tidal Harbor Reach',
      tier: 'Grand Trial',
      lv: '50',
      iconKind: 'SOVEREIGN',
      palette: ['#581c87', '#fde047'],
      epithet: 'Apex Harmonic Avatar of the Fractured First-Bell',
      habitat: 'Eidolon Sovereign Apex (8-Hero Pinnacle Weekly Grand Trial)',
      summary: 'The supreme Lv.50 raid encounter of the Six Lands--living bronze-and-astral resonance incarnate.',
      chronicle: [
        'Deep within the Sea-Bell Vault where all six regional resonance ley-lines converge, the shattered memory of the original First-Bell coalesced into a towering seraphic construct of singing bell-bronze and starlight: The First-Bell Eidolon. It does not hate mortals; rather, it tests whether any company possesses the harmony of Tank, Healer, and Strikes required to re-tune the Six Lands.',
        'Surviving its three-phase Grand Peal--where crimson dissonance waves, golden sanctuary chords, and posture-shattering tolls overlap--marks an adventurer as a true Sovereign of Looking for Group.'
      ],
      tactics: 'Apex Lv.50 Grand Trial Boss: Master every mechanic--Bash-interrupt Dissonant Peal, dodge overlapping crimson rings to arm COUNTER-STRIKE [C], sustain party wards via Sanctum Cleric Golden Aegis, and unleash synchronized 8-Hero Ultimates + Choir Bell [X] when TOPPLED!',
      spoils: 'Apex Weekly Coffer: Guaranteed Legendary Gold Eidolon Sovereign Raid Set Piece + 1 Sovereign Tempering Seal & Grand Trophy.'
    }
  ];

  var BESTIARY_BY_ID_V255 = {};
  (function () {
    for (var i = 0; i < BESTIARY_30_CHRONICLES_V255.length; i++) {
      var m = BESTIARY_30_CHRONICLES_V255[i];
      BESTIARY_BY_ID_V255[m.id] = m;
    }
  })();

  function getBestiaryTierLadderV255(tier) {
    if (tier === 'Grand Trial') return [1, 3, 5];
    if (tier === 'Dungeon Boss') return [3, 6, 10];
    if (tier === 'Field Boss') return [5, 10, 15];
    return [15, 30, 50];
  }

  function cleanLiveEnemyNameForBestiaryV255(rawName) {
    if (!rawName) return '';
    return String(rawName)
      .replace(/^\[!\]\s*/, '')
      .replace(/^Lv\.\s*\d+\+?\s+/i, '')
      .replace(/\s*\[(?:EXPOSED|OFF-BALANCE)[^\]]*\]/gi, '')
      .replace(/\s+\(Lv\.\s*\d+[^)]*\)/gi, '')
      .trim();
  }

  function matchEnemyToBestiaryEntryV255(enemyOrName, regionHint) {
    var raw = (typeof enemyOrName === 'string')
      ? enemyOrName
      : ((enemyOrName && (enemyOrName.bestiaryId || enemyOrName.name || enemyOrName.archetypeId)) || '');
    if (enemyOrName && typeof enemyOrName === 'object' && enemyOrName.bestiaryId && BESTIARY_BY_ID_V255[enemyOrName.bestiaryId]) {
      return BESTIARY_BY_ID_V255[enemyOrName.bestiaryId];
    }
    var clean = cleanLiveEnemyNameForBestiaryV255(raw).toLowerCase();
    if (!clean) return null;
    if (BESTIARY_BY_ID_V255[clean]) return BESTIARY_BY_ID_V255[clean];

    /* 1. Exact Name or Alias Match */
    for (var i = 0; i < BESTIARY_30_CHRONICLES_V255.length; i++) {
      var m = BESTIARY_30_CHRONICLES_V255[i];
      if (m.name.toLowerCase() === clean) return m;
      if (Array.isArray(m.aliases)) {
        for (var a = 0; a < m.aliases.length; a++) {
          if (m.aliases[a].toLowerCase() === clean) return m;
        }
      }
    }

    /* 2. Substring / Boss Partial Match (prefers active region if tied) */
    var reg = regionHint || '';
    var fallback = null;
    for (var j = 0; j < BESTIARY_30_CHRONICLES_V255.length; j++) {
      var cand = BESTIARY_30_CHRONICLES_V255[j];
      var nmLow = cand.name.toLowerCase();
      var hit = (clean.indexOf(nmLow) >= 0 || nmLow.indexOf(clean) >= 0);
      if (!hit && Array.isArray(cand.aliases)) {
        for (var k = 0; k < cand.aliases.length; k++) {
          var al = cand.aliases[k].toLowerCase();
          if (al.length >= 5 && (clean.indexOf(al) >= 0 || al.indexOf(clean) >= 0)) {
            hit = true;
            break;
          }
        }
      }
      if (hit) {
        if (reg && cand.reg === reg) return cand;
        if (!fallback) fallback = cand;
      }
    }
    return fallback;
  }

  function readBestiaryKillCountV255(p, m) {
    if (!p || !m) return 0;
    var km = p.bestiaryKills || p.monsterKillCounts || {};
    var best = Math.max(Number(km[m.id]) || 0, Number(km[m.name]) || 0);
    if (Array.isArray(m.aliases)) {
      for (var i = 0; i < m.aliases.length; i++) {
        var av = Number(km[m.aliases[i]]) || 0;
        if (av > best) best = av;
      }
    }
    return Math.max(0, Math.floor(best));
  }

  function isBestiaryEntryDiscoveredV255(p, m, killsPrecomputed) {
    if (!p || !m) return false;
    var k = (killsPrecomputed !== undefined) ? killsPrecomputed : readBestiaryKillCountV255(p, m);
    if (k > 0) return true;
    var dm = p.bestiaryDiscovered;
    return !!(dm && (dm[m.id] || dm[m.name]));
  }

  function getBestiaryMasteryBonusForEnemyV255(enemy) {
    var ss = resolveSaveStore();
    if (!ss || !ss.profile || !enemy) return 0;
    var w = resolveWorld();
    var entry = matchEnemyToBestiaryEntryV255(enemy, w && w.currentRegionId);
    if (!entry) return 0;
    var kills = readBestiaryKillCountV255(ss.profile, entry);
    var lad = getBestiaryTierLadderV255(entry.tier);
    return kills >= lad[2] ? 3 : (kills >= lad[1] ? 2 : (kills >= lad[0] ? 1 : 0));
  }

  function recordBestiarySightingV255(enemy, silentToast) {
    var ss = resolveSaveStore();
    if (!ss || !ss.profile || !enemy) return false;
    var w = resolveWorld();
    var entry = matchEnemyToBestiaryEntryV255(enemy, w && w.currentRegionId);
    if (!entry) return false;
    var p = ss.profile;
    if (isBestiaryEntryDiscoveredV255(p, entry)) return false;

    if (!p.bestiaryDiscovered || typeof p.bestiaryDiscovered !== 'object') {
      p.bestiaryDiscovered = {};
    }
    p.bestiaryDiscovered[entry.id] = true;
    if (typeof ss.save === 'function') {
      try { ss.save(); } catch (_) {}
    }
    v254.lastBestiaryDomSig = '';
    if (!silentToast) {
      showCombatToastV254('Bestiary Chronicle Unsealed: [' + entry.name + '] (' + entry.regName + ')!');
    }
    return true;
  }

  function recordBestiaryDefeatV255(deadEnemy) {
    var ss = resolveSaveStore();
    if (!ss || !ss.profile || !deadEnemy) return false;
    var uid = String(deadEnemy.id || '');
    var now = Date.now();
    if (uid) {
      if (v254.bestiaryCountedEnemyUids[uid] && (now - v254.bestiaryCountedEnemyUids[uid]) < 8000) {
        return false;
      }
      v254.bestiaryCountedEnemyUids[uid] = now;
    }

    var w = resolveWorld();
    var entry = matchEnemyToBestiaryEntryV255(deadEnemy, w && w.currentRegionId);
    var p = ss.profile;
    if (!p.bestiaryKills || typeof p.bestiaryKills !== 'object') p.bestiaryKills = {};
    if (!p.bestiaryDiscovered || typeof p.bestiaryDiscovered !== 'object') p.bestiaryDiscovered = {};

    if (!entry) {
      var fallbackNm = cleanLiveEnemyNameForBestiaryV255(deadEnemy.name || '');
      if (fallbackNm) {
        p.bestiaryKills[fallbackNm] = (Number(p.bestiaryKills[fallbackNm]) || 0) + 1;
        if (typeof ss.save === 'function') { try { ss.save(); } catch (_) {} }
      }
      return false;
    }

    var prevKills = readBestiaryKillCountV255(p, entry);
    var nextKills = prevKills + 1;
    p.bestiaryDiscovered[entry.id] = true;
    /* Keep both canonical name & id synchronized so legacy v100 and v255 readers agree 1:1 */
    p.bestiaryKills[entry.name] = nextKills;
    p.bestiaryKills[entry.id] = nextKills;
    if (typeof ss.save === 'function') {
      try { ss.save(); } catch (_) {}
    }

    var lad = getBestiaryTierLadderV255(entry.tier);
    if (nextKills === lad[0]) {
      showCombatToastV254('Bestiary Tier I [' + entry.name + ']: +1% Mastery Unlocked (' + nextKills + '/' + lad[2] + ')!');
    } else if (nextKills === lad[1]) {
      showCombatToastV254('Bestiary Tier II [' + entry.name + ']: +2% Mastery Unlocked (' + nextKills + '/' + lad[2] + ')!');
    } else if (nextKills === lad[2]) {
      showCombatToastV254('BESTIARY COMPLETED [' + entry.name + ']: +3% Mastery & Chronicle Trophy Unlocked!');
    }
    v254.lastBestiaryDomSig = '';
    return true;
  }

  function scanNearbyEnemiesForBestiaryDiscoveryV255(nowMs) {
    if (nowMs - v254.lastBestiarySightScanMs < 750 || isPregameMenuOpen()) return;
    v254.lastBestiarySightScanMs = nowMs;
    var w = resolveWorld();
    if (!w || w.zone === 'HOME' || !Array.isArray(w.enemies) || w.enemies.length === 0) return;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return;

    var hx = Number(lh.x) || 0;
    var hz = Number(lh.z) || 0;
    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    var lockId = (HC && HC.lockedEnemyId) || w.hardLockedEnemyId || '';

    for (var i = 0; i < w.enemies.length; i++) {
      var en = w.enemies[i];
      if (!en || en.hp <= 0) continue;
      var d = Math.hypot((Number(en.x) || 0) - hx, (Number(en.z) || 0) - hz);
      if (d <= 21.5 || en.id === lockId || (w.zone === 'DUNGEON' && en.isBoss && d <= 32.0)) {
        recordBestiarySightingV255(en, !w.inCombat && d > 13.5);
      }
    }
  }

  function buildBestiaryPortraitDataUriV255(entry, isDiscovered) {
    var key = (isDiscovered ? entry.id : ('SEALED_' + entry.tier)) + '_v255';
    if (v254.bestiaryPortraitCache[key]) return v254.bestiaryPortraitCache[key];

    var bg1 = isDiscovered ? ((entry.palette && entry.palette[0]) || '#1e293b') : '#11101d';
    var rim = isDiscovered ? ((entry.palette && entry.palette[1]) || '#facc15') : '#475569';
    var kind = isDiscovered ? (entry.iconKind || 'OUTRIDER') : 'SEALED';
    var glyph = '';

    if (kind === 'SEALED') {
      glyph =
        '<circle cx="48" cy="40" r="18" fill="none" stroke="#64748b" stroke-width="2.2" stroke-dasharray="4 3"/>' +
        '<path d="M41 35a7.5 7.5 0 1 1 11.5 6.4c-2.6 1.7-4.2 3.4-4.2 6.6v1.5" fill="none" stroke="#94a3b8" stroke-width="3.2" stroke-linecap="round"/>' +
        '<circle cx="48.3" cy="57.5" r="2.4" fill="#94a3b8"/>' +
        '<rect x="35" y="66" width="26" height="13" rx="3" fill="#1e293b" stroke="#64748b" stroke-width="1.8"/>';
    } else if (kind === 'HOUND') {
      glyph =
        '<path d="M24 62l8-28 10 9 12-7 16-12-3 17 9 8-12 10-14 3-10 8z" fill="' + rim + '" fill-opacity="0.22" stroke="' + rim + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<circle cx="55" cy="39" r="2.6" fill="#fef08a"/>' +
        '<path d="M62 49l11 3-9 6" fill="none" stroke="#fffbeb" stroke-width="2.1"/>';
    } else if (kind === 'ZEALOT') {
      glyph =
        '<path d="M30 74l6-30 12-20 12 20 6 30z" fill="' + rim + '" fill-opacity="0.20" stroke="' + rim + '" stroke-width="2.5"/>' +
        '<circle cx="48" cy="38" r="8" fill="#090814" stroke="#fef08a" stroke-width="2"/>' +
        '<circle cx="45" cy="38" r="1.8" fill="#fde047"/><circle cx="51" cy="38" r="1.8" fill="#fde047"/>' +
        '<path d="M70 20v54M64 28h12" stroke="#fef08a" stroke-width="2.4"/>';
    } else if (kind === 'COLOSSUS' || kind === 'TITAN') {
      glyph =
        '<path d="M24 74l6-34 18-16 18 16 6 34z" fill="' + rim + '" fill-opacity="0.26" stroke="' + rim + '" stroke-width="2.8"/>' +
        '<rect x="38" y="32" width="20" height="12" rx="3" fill="#090814" stroke="#fef08a" stroke-width="2"/>' +
        '<line x1="42" y1="38" x2="54" y2="38" stroke="#ef4444" stroke-width="2.6"/>' +
        '<path d="M22 44l-4-14 10 6M74 44l4-14-10 6" fill="none" stroke="#fef08a" stroke-width="2.4"/>';
    } else if (kind === 'PRELATE' || kind === 'SOVEREIGN') {
      glyph =
        '<polygon points="26,34 36,44 48,20 60,44 70,34 65,68 31,68" fill="' + rim + '" fill-opacity="0.26" stroke="#fde047" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<circle cx="48" cy="49" r="7" fill="none" stroke="#fffbeb" stroke-width="2.1"/>' +
        '<path d="M48 39v20M38 49h20" stroke="#fde047" stroke-width="1.9"/>';
    } else if (kind === 'AUTOMATON') {
      glyph =
        '<rect x="29" y="24" width="38" height="46" rx="7" fill="' + rim + '" fill-opacity="0.22" stroke="' + rim + '" stroke-width="2.6"/>' +
        '<circle cx="48" cy="47" r="10" fill="#090814" stroke="#fde047" stroke-width="2.2"/>' +
        '<circle cx="48" cy="47" r="3.8" fill="#5eead4"/>' +
        '<line x1="35" y1="33" x2="61" y2="33" stroke="#fffbeb" stroke-width="2.2"/>';
    } else if (kind === 'SIREN') {
      glyph =
        '<path d="M48 20c12 8 18 20 14 36-4 12-24 12-28 0-4-16 2-28 14-36z" fill="' + rim + '" fill-opacity="0.24" stroke="' + rim + '" stroke-width="2.5"/>' +
        '<path d="M24 38c6-8 12-8 16 0M72 38c-6-8-12-8-16 0" fill="none" stroke="#fef08a" stroke-width="2.1"/>' +
        '<circle cx="48" cy="44" r="5" fill="#fef08a"/>';
    } else {
      /* OUTRIDER / CORSAIR */
      glyph =
        '<path d="M24 70L70 24M60 24h10v10" fill="none" stroke="#fffbeb" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M72 70L26 24M36 24H26v10" fill="none" stroke="' + rim + '" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M48 30l14 18-14 20-14-20z" fill="' + rim + '" fill-opacity="0.26" stroke="#fde047" stroke-width="2.2"/>';
    }

    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">' +
        '<defs><radialGradient id="bg" cx="50%" cy="42%" r="62%">' +
          '<stop offset="0%" stop-color="' + bg1 + '"/>' +
          '<stop offset="100%" stop-color="#070612"/>' +
        '</radialGradient></defs>' +
        '<rect x="2" y="2" width="92" height="92" rx="12" fill="url(#bg)" stroke="' + rim + '" stroke-width="3.2"/>' +
        '<rect x="7" y="7" width="82" height="82" rx="8" fill="none" stroke="rgba(255,255,255,0.14)" stroke-width="1.2"/>' +
        glyph +
      '</svg>';

    var uri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    v254.bestiaryPortraitCache[key] = uri;
    return uri;
  }

  function injectPhase2cBestiaryStylesV255() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v255-phase2c-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v255-phase2c-styles';
    st.textContent = [
      'html body #bestiary-modal .modal-card {',
      '  width: min(880px, 96vw) !important; max-height: 90dvh !important; overflow: hidden !important;',
      '  display: flex !important; flex-direction: column !important; gap: 7px !important;',
      '}',
      '#v11c-bestiary-reg-tabs { display: none !important; }',
      '#v255-bestiary-sticky-bar {',
      '  position: sticky; top: 0; z-index: 9; flex-shrink: 0;',
      '  display: flex; flex-direction: column; gap: 5px; padding: 8px 10px; border-radius: 10px;',
      '  background: linear-gradient(180deg, rgba(22, 18, 42, 0.98), rgba(12, 10, 24, 0.98));',
      '  border: 1px solid rgba(212, 175, 55, 0.48); box-shadow: 0 4px 12px rgba(0,0,0,0.65);',
      '}',
      '#bestiary-codex-list {',
      '  flex: 1 1 auto !important; min-height: 0 !important;',
      '  overflow-y: auto !important; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;',
      '  display: grid !important; grid-template-columns: repeat(auto-fill, minmax(256px, 1fr)) !important;',
      '  gap: 8px !important; padding-right: 3px !important;',
      '}',
      '.v255-bst-card {',
      '  display: flex; flex-direction: column; gap: 5px; padding: 9px 10px; border-radius: 10px;',
      '  background: linear-gradient(165deg, rgba(22, 19, 42, 0.95), rgba(12, 10, 24, 0.98));',
      '  border: 1.5px solid rgba(148, 163, 184, 0.30); cursor: pointer; text-align: left;',
      '  transition: transform 0.12s ease, border-color 0.14s ease, box-shadow 0.14s ease;',
      '}',
      '.v255-bst-card:hover {',
      '  border-color: #fde047 !important; transform: translateY(-1px);',
      '  box-shadow: 0 4px 14px rgba(0,0,0,0.75);',
      '}',
      '.v255-bst-card.bst-completed {',
      '  border-color: rgba(74, 222, 128, 0.78) !important;',
      '  background: linear-gradient(165deg, rgba(6, 58, 46, 0.42), rgba(13, 12, 28, 0.98)) !important;',
      '}',
      '.v255-bst-card.bst-uncharted {',
      '  border-style: dashed !important; border-color: rgba(100, 116, 139, 0.45) !important; opacity: 0.86;',
      '}',
      '.v255-bst-completed-pill {',
      '  display: inline-flex; align-items: center; gap: 3px; padding: 1px 7px; border-radius: 6px;',
      '  background: linear-gradient(135deg, #065f46, #047857); border: 1px solid #fde047;',
      '  color: #fef08a; font-size: 8.4px; font-weight: 900; letter-spacing: 0.35px;',
      '}',
      '#v255-bestiary-chronicle-modal {',
      '  z-index: 29 !important;',
      '}',
      '#v255-bestiary-chronicle-modal .modal-card {',
      '  width: min(690px, 95vw) !important; max-height: 89dvh !important; overflow-y: auto !important;',
      '  background: linear-gradient(170deg, rgba(22, 18, 40, 0.99), rgba(10, 8, 20, 0.99)) !important;',
      '  border: 1.8px solid #facc15 !important; box-shadow: 0 12px 38px rgba(0,0,0,0.92) !important;',
      '}',
      '.v255-chr-section {',
      '  background: rgba(14, 12, 28, 0.88); border: 1px solid rgba(212, 175, 55, 0.30);',
      '  border-radius: 9px; padding: 9px 11px; display: flex; flex-direction: column; gap: 5px;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function renderPhase2cMonsterBestiaryV255(forceRebuild) {
    if (typeof document === 'undefined') return;
    injectPhase2cBestiaryStylesV255();

    var modal = document.getElementById('bestiary-modal');
    var listEl = document.getElementById('bestiary-codex-list');
    if (!modal || !listEl || !modal.classList.contains('active')) return;

    var ss = resolveSaveStore();
    var p = (ss && ss.profile) || {};
    var card = modal.querySelector('.modal-card');
    var TU = root.LFGTomeUi11C;
    var regFilter = (TU && TU.state && TU.state.bestiaryRegionFilter) || 'ALL';
    var stFilter = v254.bestiaryStatusFilter || 'ALL';

    var hdrStrong = card ? card.querySelector('div:first-child strong') : null;
    var wantHdr = 'Six Lands Monster Bestiary -- Chronicle Lore, ??? Discovery & +3% Mastery';
    if (hdrStrong && hdrStrong.textContent !== wantHdr) hdrStrong.textContent = wantHdr;

    var totalDiscovered = 0;
    var totalCompleted = 0;
    var totalMasteryPct = 0;
    var rowsMeta = [];

    for (var i = 0; i < BESTIARY_30_CHRONICLES_V255.length; i++) {
      var m = BESTIARY_30_CHRONICLES_V255[i];
      var rawKills = readBestiaryKillCountV255(p, m);
      var disc = isBestiaryEntryDiscoveredV255(p, m, rawKills);
      var lad = getBestiaryTierLadderV255(m.tier);
      var bonusPct = rawKills >= lad[2] ? 3 : (rawKills >= lad[1] ? 2 : (rawKills >= lad[0] ? 1 : 0));
      var isComp = (bonusPct >= 3);
      if (disc) totalDiscovered++;
      if (isComp) totalCompleted++;
      totalMasteryPct += bonusPct;
      rowsMeta.push({ m: m, rawKills: rawKills, cappedKills: Math.min(rawKills, lad[2]), disc: disc, lad: lad, bonusPct: bonusPct, isComp: isComp });
    }

    var filtered = rowsMeta.filter(function (r) {
      if (regFilter !== 'ALL' && r.m.reg !== regFilter) return false;
      if (stFilter === 'DISCOVERED') return r.disc;
      if (stFilter === 'COMPLETED') return r.isComp;
      if (stFilter === 'UNCHARTED') return !r.disc;
      if (stFilter === 'BOSSES') return r.m.tier !== 'Overland Pack';
      return true;
    });

    var sig = [
      regFilter, stFilter, totalDiscovered, totalCompleted, totalMasteryPct,
      rowsMeta.map(function (r) { return (r.disc ? '1' : '0') + ':' + r.cappedKills; }).join(',')
    ].join('|');

    var stickyBar = document.getElementById('v255-bestiary-sticky-bar');
    if (!stickyBar && card) {
      stickyBar = document.createElement('div');
      stickyBar.id = 'v255-bestiary-sticky-bar';
      card.insertBefore(stickyBar, listEl);
    }

    if (!forceRebuild && v254.lastBestiaryDomSig === sig && listEl.dataset.v255Owned === '1') {
      return;
    }
    v254.lastBestiaryDomSig = sig;
    listEl.dataset.v255Owned = '1';

    var regTabs = [
      { id: 'ALL', lbl: 'All Regions' },
      { id: 'REG_01_ASHENHOLD_BASIN', lbl: 'Ashenhold' },
      { id: 'REG_02_QADIRAN_GLASS_WASTES', lbl: 'Qadira' },
      { id: 'REG_03_STEPPE_SALT_HIGHLANDS', lbl: 'Kurgan Steppe' },
      { id: 'REG_04_REED_FEN_LOWLANDS', lbl: 'Reed-Fen' },
      { id: 'REG_05_FJORD_SUN_PASS', lbl: 'Frostbridge' },
      { id: 'REG_06_TIDAL_HARBOR_REACH', lbl: 'Thalassa' }
    ];
    var statusTabs = [
      { id: 'ALL', lbl: 'All (30)' },
      { id: 'DISCOVERED', lbl: 'Discovered (' + totalDiscovered + ')' },
      { id: 'COMPLETED', lbl: 'Completed (' + totalCompleted + ')' },
      { id: 'UNCHARTED', lbl: 'Uncharted ??? (' + (30 - totalDiscovered) + ')' },
      { id: 'BOSSES', lbl: 'Bosses & Trials (12)' }
    ];

    if (stickyBar) {
      stickyBar.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;font-size:10px;">' +
          '<span>Chronicle Unsealed: <strong style="color:#fde047;">' + totalDiscovered + ' / 30</strong> &bull; Mastery Completed: <strong style="color:#4ade80;">' + totalCompleted + ' / 30</strong></span>' +
          '<span class="pill" style="font-size:8.9px;color:#86efac;border-color:rgba(74,222,128,0.5);">Tap any card to read its Six Lands Chronicle</span>' +
        '</div>' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">' +
          statusTabs.map(function (st) {
            return '<button type="button" class="btn' + (stFilter === st.id ? ' primary' : '') + '" data-v255bststatus="' + st.id + '" style="padding:3px 8px;font-size:9.3px;">' + escHtmlV254(st.lbl) + '</button>';
          }).join('') +
          '<span class="pill" style="margin-left:auto;font-size:8.8px;color:#fde68a;">Showing ' + filtered.length + ' / 30</span>' +
        '</div>' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">' +
          '<span style="font-size:9px;font-weight:900;color:#93c5fd;text-transform:uppercase;margin-right:2px;">Region:</span>' +
          regTabs.map(function (rt) {
            return '<button type="button" class="btn' + (regFilter === rt.id ? ' primary' : '') + '" data-v255bstreg="' + rt.id + '" style="padding:3px 8px;font-size:9.3px;">' + escHtmlV254(rt.lbl) + '</button>';
          }).join('') +
        '</div>';
    }

    if (filtered.length === 0) {
      listEl.innerHTML =
        '<div class="slot-row" style="grid-column:1 / -1;justify-content:space-between;align-items:center;padding:14px;">' +
          '<span style="font-size:10.8px;color:#cbd5e1;">No Bestiary entries match the current filter.</span>' +
          '<button type="button" class="btn primary" data-v255bstreset="1">Show All 30 Entries</button>' +
        '</div>';
      return;
    }

    listEl.innerHTML = filtered.map(function (r) {
      var m = r.m;
      var lad = r.lad;
      var tierCol = m.tier === 'Grand Trial' ? '#facc15' : (m.tier === 'Dungeon Boss' ? '#c084fc' : (m.tier === 'Field Boss' ? '#f87171' : '#38bdf8'));
      var thumb = buildBestiaryPortraitDataUriV255(m, r.disc);

      if (!r.disc) {
        return '<div class="v255-bst-card bst-uncharted" data-v255bstopen="' + escHtmlV254(m.id) + '">' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            '<img src="' + thumb + '" alt="???" style="width:44px;height:44px;border-radius:8px;flex-shrink:0;" />' +
            '<div style="min-width:0;flex:1;">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:5px;">' +
                '<strong style="color:#94a3b8;font-size:12px;letter-spacing:1.2px;">???</strong>' +
                '<span class="pill" style="font-size:8.3px;color:#94a3b8;border-color:#475569;">' + escHtmlV254(m.tier + ' - Lv.' + m.lv) + '</span>' +
              '</div>' +
              '<div style="font-size:9.1px;color:#64748b;font-weight:800;margin-top:2px;">Region: ' + escHtmlV254(m.regName) + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:9.5px;color:#94a3b8;font-style:italic;line-height:1.34;">Uncharted Six Lands Quarry -- Encounter or defeat this threat in ' + escHtmlV254(m.regName) + ' to unseal its Chronicle.</div>' +
          '<div style="width:100%;height:5px;background:rgba(15,23,42,0.92);border-radius:3px;overflow:hidden;margin-top:auto;">' +
            '<div style="width:0%;height:100%;background:#475569;"></div>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;font-size:8.9px;color:#64748b;font-weight:800;">' +
            '<span>Locked (0 / ' + lad[2] + ')</span>' +
            '<span style="color:#93c5fd;">Field Rumor &rarr;</span>' +
          '</div>' +
        '</div>';
      }

      var barPct = r.isComp ? 100 : Math.min(100, Math.round((r.cappedKills / Math.max(1, lad[2])) * 100));
      var nextGoal = r.cappedKills < lad[0] ? lad[0] : (r.cappedKills < lad[1] ? lad[1] : lad[2]);
      var progressLeftTxt = r.isComp
        ? ('Milestone: ' + lad[2] + ' / ' + lad[2] + ' (COMPLETED)')
        : ('Defeated: ' + r.cappedKills + ' / ' + lad[2] + ' (Next +' + (r.bonusPct + 1) + '% at ' + nextGoal + ')');

      return '<div class="v255-bst-card' + (r.isComp ? ' bst-completed' : '') + '" data-v255bstopen="' + escHtmlV254(m.id) + '" style="border-left:3.5px solid ' + (r.isComp ? '#4ade80' : tierCol) + ';">' +
        '<div style="display:flex;gap:8px;align-items:center;">' +
          '<img src="' + thumb + '" alt="' + escHtmlV254(m.name) + '" style="width:46px;height:46px;border-radius:8px;flex-shrink:0;" />' +
          '<div style="min-width:0;flex:1;">' +
            '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:5px;">' +
              '<strong style="color:#fef08a;font-size:11.3px;line-height:1.2;">' + escHtmlV254(m.name) + '</strong>' +
              (r.isComp
                ? '<span class="v255-bst-completed-pill">&#10003; COMPLETED</span>'
                : ('<span class="pill" style="font-size:8.2px;color:' + tierCol + ';border-color:' + tierCol + '66;flex-shrink:0;">' + escHtmlV254(m.tier + ' - Lv.' + m.lv) + '</span>')) +
            '</div>' +
            '<div style="font-size:8.9px;color:#93c5fd;font-weight:800;margin-top:2px;">' + escHtmlV254(m.regName) + ' &bull; ' + escHtmlV254(m.tier) + ' (Lv.' + escHtmlV254(m.lv) + ')</div>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:9.5px;color:#cbd5e1;line-height:1.35;">' + escHtmlV254(m.summary) + '</div>' +
        '<div style="width:100%;height:6px;background:rgba(15,23,42,0.92);border-radius:3px;overflow:hidden;margin-top:auto;">' +
          '<div style="width:' + barPct + '%;height:100%;background:' + (r.isComp ? 'linear-gradient(90deg,#10b981,#facc15)' : tierCol) + ';"></div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;font-size:8.9px;margin-top:1px;">' +
          '<span style="color:' + (r.isComp ? '#86efac' : (r.bonusPct > 0 ? '#fde047' : '#94a3b8')) + ';font-weight:800;">' + escHtmlV254(progressLeftTxt) + '</span>' +
          '<span style="color:#fde047;font-weight:900;">Chronicle &rarr;</span>' +
        '</div>' +
      '</div>';
    }).join('');
  }

  function openBestiaryChronicleModalV255(bstId) {
    if (typeof document === 'undefined' || !document.body) return;
    injectPhase2cBestiaryStylesV255();
    var entry = BESTIARY_BY_ID_V255[bstId];
    if (!entry) return;
    v254.bestiarySelectedId = entry.id;

    var chrModal = document.getElementById('v255-bestiary-chronicle-modal');
    if (!chrModal) {
      chrModal = document.createElement('div');
      chrModal.id = 'v255-bestiary-chronicle-modal';
      chrModal.className = 'modal-backdrop';
      chrModal.innerHTML = '<div class="modal-card" id="v255-bestiary-chronicle-card"></div>';
      document.body.appendChild(chrModal);
    }

    var card = document.getElementById('v255-bestiary-chronicle-card');
    if (!card) return;

    var ss = resolveSaveStore();
    var p = (ss && ss.profile) || {};
    var rawKills = readBestiaryKillCountV255(p, entry);
    var disc = isBestiaryEntryDiscoveredV255(p, entry, rawKills);
    var lad = getBestiaryTierLadderV255(entry.tier);
    var capped = Math.min(rawKills, lad[2]);
    var bonusPct = rawKills >= lad[2] ? 3 : (rawKills >= lad[1] ? 2 : (rawKills >= lad[0] ? 1 : 0));
    var isComp = (bonusPct >= 3);
    var thumb = buildBestiaryPortraitDataUriV255(entry, disc);
    var tierCol = entry.tier === 'Grand Trial' ? '#facc15' : (entry.tier === 'Dungeon Boss' ? '#c084fc' : (entry.tier === 'Field Boss' ? '#f87171' : '#38bdf8'));

    var idx = BESTIARY_30_CHRONICLES_V255.indexOf(entry);
    var prevEntry = BESTIARY_30_CHRONICLES_V255[(idx - 1 + BESTIARY_30_CHRONICLES_V255.length) % BESTIARY_30_CHRONICLES_V255.length];
    var nextEntry = BESTIARY_30_CHRONICLES_V255[(idx + 1) % BESTIARY_30_CHRONICLES_V255.length];

    if (!disc) {
      card.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="btn v12c-tome-back-btn" data-v255chrclose="1">&#8592; Back to Bestiary</button>' +
          '<div style="display:flex;gap:5px;align-items:center;">' +
            '<button type="button" class="btn" data-v255bstopen="' + escHtmlV254(prevEntry.id) + '" style="padding:4px 8px;font-size:9.5px;">&larr; Prev</button>' +
            '<span class="pill" style="font-size:9px;color:#94a3b8;">Entry ' + (idx + 1) + ' / 30</span>' +
            '<button type="button" class="btn" data-v255bstopen="' + escHtmlV254(nextEntry.id) + '" style="padding:4px 8px;font-size:9.5px;">Next &rarr;</button>' +
            '<button type="button" class="btn" data-v255chrclose="1">Close</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:12px;align-items:center;padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.72);border:1px dashed #475569;">' +
          '<img src="' + thumb + '" alt="???" style="width:78px;height:78px;border-radius:10px;flex-shrink:0;" />' +
          '<div style="display:flex;flex-direction:column;gap:4px;">' +
            '<strong style="font-family:Cinzel,Georgia,serif;font-size:16px;color:#94a3b8;letter-spacing:1.4px;">??? -- UNCHARTED QUARRY</strong>' +
            '<div style="font-size:10.5px;color:#93c5fd;font-weight:800;">Reported Region: ' + escHtmlV254(entry.regName) + ' &bull; Threat Class: ' + escHtmlV254(entry.tier) + ' (Lv.' + escHtmlV254(entry.lv) + ')</div>' +
            '<div style="font-size:9.8px;color:#cbd5e1;">Known Habitat Rumor: ' + escHtmlV254(entry.habitat) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="v255-chr-section">' +
          '<strong style="color:#fde047;font-size:11.5px;">Chronicle Entry Sealed Behind Fog of Discovery</strong>' +
          '<div style="font-size:10.4px;color:#cbd5e1;line-height:1.48;">Guild Chroniclers only unseal a creature\'s true name, history, and combat weaknesses once your party has sighted it at close quarters or vanquished it in <strong>' + escHtmlV254(entry.regName) + '</strong>.</div>' +
          '<div style="font-size:9.6px;color:#86efac;font-weight:800;margin-top:2px;">Mastery Milestones Once Unsealed: ' + lad[0] + ' (+1%) / ' + lad[1] + ' (+2%) / ' + lad[2] + ' (+3% Mastery &amp; Trophy)</div>' +
        '</div>';
    } else {
      var barPct = isComp ? 100 : Math.min(100, Math.round((capped / Math.max(1, lad[2])) * 100));
      card.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<button type="button" class="btn v12c-tome-back-btn" data-v255chrclose="1">&#8592; Back to Bestiary</button>' +
          '<div style="display:flex;gap:5px;align-items:center;">' +
            '<button type="button" class="btn" data-v255bstopen="' + escHtmlV254(prevEntry.id) + '" style="padding:4px 8px;font-size:9.5px;">&larr; Prev</button>' +
            '<span class="pill" style="font-size:9px;color:#fde68a;">Entry ' + (idx + 1) + ' / 30</span>' +
            '<button type="button" class="btn" data-v255bstopen="' + escHtmlV254(nextEntry.id) + '" style="padding:4px 8px;font-size:9.5px;">Next &rarr;</button>' +
            '<button type="button" class="btn" data-v255chrclose="1">Close</button>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:9px 11px;border-radius:11px;background:linear-gradient(135deg,rgba(30,27,56,0.92),rgba(12,10,24,0.96));border:1.5px solid ' + (isComp ? '#4ade80' : tierCol) + ';">' +
          '<img src="' + thumb + '" alt="' + escHtmlV254(entry.name) + '" style="width:86px;height:86px;border-radius:11px;flex-shrink:0;" />' +
          '<div style="flex:1;min-width:200px;display:flex;flex-direction:column;gap:3px;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<strong style="font-family:Cinzel,Georgia,serif;font-size:16px;color:#fef08a;">' + escHtmlV254(entry.name) + '</strong>' +
              (isComp
                ? '<span class="v255-bst-completed-pill">&#10003; COMPLETED &bull; +3% MASTERY</span>'
                : ('<span class="pill" style="color:' + tierCol + ';border-color:' + tierCol + ';">' + escHtmlV254(entry.tier + ' - Lv.' + entry.lv) + '</span>')) +
            '</div>' +
            '<div style="font-size:10.4px;color:#fde68a;font-style:italic;">"' + escHtmlV254(entry.epithet) + '"</div>' +
            '<div style="font-size:9.6px;color:#93c5fd;font-weight:800;">Region: ' + escHtmlV254(entry.regName) + ' &bull; Habitat: ' + escHtmlV254(entry.habitat) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="v255-chr-section">' +
          '<strong style="color:#fde047;font-size:11.6px;font-family:Cinzel,Georgia,serif;">I. Illuminated Six Lands Chronicle</strong>' +
          entry.chronicle.map(function (para) {
            return '<div style="font-size:10.5px;color:#e2e8f0;line-height:1.50;">' + escHtmlV254(para) + '</div>';
          }).join('') +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;">' +
          '<div class="v255-chr-section">' +
            '<strong style="color:#7dd3fc;font-size:11px;">II. Field Counterplay &amp; Telegraphs</strong>' +
            '<div style="font-size:10px;color:#cbd5e1;line-height:1.44;">' + escHtmlV254(entry.tactics) + '</div>' +
          '</div>' +
          '<div class="v255-chr-section">' +
            '<strong style="color:#86efac;font-size:11px;">III. Notable Spoils &amp; Relics</strong>' +
            '<div style="font-size:10px;color:#cbd5e1;line-height:1.44;">' + escHtmlV254(entry.spoils) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="v255-chr-section" style="border-color:' + (isComp ? '#4ade80' : 'rgba(212,175,55,0.4)') + ';">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
            '<strong style="color:#fde047;font-size:11px;">IV. Progressive Mastery Ledger (DPS/Tank Power | Cleric Sanctuary Ward)</strong>' +
            '<span style="font-size:9.8px;font-weight:900;color:' + (isComp ? '#4ade80' : '#fde68a') + ';">' +
              'Milestone Progress: ' + capped + ' / ' + lad[2] + (isComp ? ' -- COMPLETED' : '') +
              (rawKills > lad[2] ? (' (Total Vanquished: ' + rawKills + ')') : '') +
            '</span>' +
          '</div>' +
          '<div style="width:100%;height:7px;background:rgba(9,8,20,0.95);border-radius:4px;overflow:hidden;">' +
            '<div style="width:' + barPct + '%;height:100%;background:' + (isComp ? 'linear-gradient(90deg,#10b981,#facc15)' : tierCol) + ';"></div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:2px;">' +
            [
              { req: lad[0], pct: 1, title: 'Tier I (+1%)' },
              { req: lad[1], pct: 2, title: 'Tier II (+2%)' },
              { req: lad[2], pct: 3, title: 'Tier III (+3% & Trophy)' }
            ].map(function (tierStep) {
              var hit = (rawKills >= tierStep.req);
              return '<div class="pill" style="text-align:center;padding:5px 6px;border-color:' + (hit ? '#4ade80' : '#334155') + ';color:' + (hit ? '#86efac' : '#94a3b8') + ';">' +
                (hit ? '&#10003; ' : '') + tierStep.title + ' &bull; ' + tierStep.req + (tierStep.req === 1 ? ' Kill' : ' Kills') +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>';
    }

    chrModal.classList.add('active');
  }

  function installPhase2cBestiaryHooksV255() {
    injectPhase2cBestiaryStylesV255();

    /* 1. Sync enriched lore into LFGTomeUi11C.FULL_BESTIARY_ROSTER & override renderer */
    var TU = root.LFGTomeUi11C;
    if (TU && !TU.__v255BestiaryHooked) {
      TU.__v255BestiaryHooked = true;
      if (Array.isArray(TU.FULL_BESTIARY_ROSTER)) {
        for (var i = 0; i < TU.FULL_BESTIARY_ROSTER.length; i++) {
          var row = TU.FULL_BESTIARY_ROSTER[i];
          var rich = row && BESTIARY_BY_ID_V255[row.id];
          if (rich) {
            row.lore = rich.summary;
            row.chronicle = rich.chronicle;
            row.tactics = rich.tactics;
            row.spoils = rich.spoils;
          }
        }
      }
      TU.renderFullSixLandsMonsterBestiary = function () {
        renderPhase2cMonsterBestiaryV255(true);
      };
    }

    /* 2. Hook CombatWorld.prototype.handleEnemyDefeated + LFGOverlandSim.onMonsterKill (deduped by enemy.id) */
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && typeof CWP.handleEnemyDefeated === 'function' && !CWP.__v255BestiaryKillHooked) {
      CWP.__v255BestiaryKillHooked = true;
      var origDefeated = CWP.handleEnemyDefeated;
      CWP.handleEnemyDefeated = function (enemy, killer) {
        if (enemy) recordBestiaryDefeatV255(enemy);
        return origDefeated.apply(this, arguments);
      };
    }

    var OS = root.LFGOverlandSim;
    if (OS && typeof OS.onMonsterKill === 'function' && !OS.__v255BestiaryKillHooked) {
      OS.__v255BestiaryKillHooked = true;
      OS.onMonsterKill(function (deadEnemy) {
        if (deadEnemy) recordBestiaryDefeatV255(deadEnemy);
      });
    }

    if (typeof document === 'undefined' || document.__v255Phase2cClicksBound) return;
    document.__v255Phase2cClicksBound = true;

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      if (t.closest('#bestiary-open-btn, [data-tomechap="BESTIARY"]')) {
        v254.lastBestiaryDomSig = '';
        setTimeout(function () { renderPhase2cMonsterBestiaryV255(true); }, 16);
        return;
      }

      var openCard = t.closest('[data-v255bstopen]');
      if (openCard) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        openBestiaryChronicleModalV255(openCard.getAttribute('data-v255bstopen'));
        return;
      }

      if (t.closest('[data-v255chrclose]') || t.id === 'v255-bestiary-chronicle-modal') {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var cm = document.getElementById('v255-bestiary-chronicle-modal');
        if (cm) cm.classList.remove('active');
        return;
      }

      var stBtn = t.closest('[data-v255bststatus]');
      if (stBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        v254.bestiaryStatusFilter = stBtn.getAttribute('data-v255bststatus') || 'ALL';
        var bl1 = document.getElementById('bestiary-codex-list');
        if (bl1) bl1.scrollTop = 0;
        renderPhase2cMonsterBestiaryV255(true);
        return;
      }

      var rgBtn = t.closest('[data-v255bstreg]');
      if (rgBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var nextReg = rgBtn.getAttribute('data-v255bstreg') || 'ALL';
        if (root.LFGTomeUi11C && root.LFGTomeUi11C.state) {
          root.LFGTomeUi11C.state.bestiaryRegionFilter = nextReg;
        }
        var bl2 = document.getElementById('bestiary-codex-list');
        if (bl2) bl2.scrollTop = 0;
        renderPhase2cMonsterBestiaryV255(true);
        return;
      }

      if (t.closest('[data-v255bstreset]')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        v254.bestiaryStatusFilter = 'ALL';
        if (root.LFGTomeUi11C && root.LFGTomeUi11C.state) {
          root.LFGTomeUi11C.state.bestiaryRegionFilter = 'ALL';
        }
        renderPhase2cMonsterBestiaryV255(true);
        return;
      }
    }, true);

    root.addEventListener('keydown', function (ev) {
      if (!ev || ev.key !== 'Escape') return;
      var cm = document.getElementById('v255-bestiary-chronicle-modal');
      if (cm && cm.classList.contains('active')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        cm.classList.remove('active');
      }
    }, true);
  }

  function syncPhase2cBestiaryOpenModalV255(nowMs) {
    scanNearbyEnemiesForBestiaryDiscoveryV255(nowMs || Date.now());
    if (typeof document === 'undefined') return;
    var bstM = document.getElementById('bestiary-modal');
    if (bstM && bstM.classList.contains('active')) {
      renderPhase2cMonsterBestiaryV255(false);
    }
  }

  /* ==========================================================================
   * 9. SINGLE OUTERMOST RENDER & SIMULATION WIRING (FINAL ?v=255)
   * ========================================================================== */
  function installOutermostFrameGovernorAndStepV254() {
    installHiddenLegacyDomNoOpAndDirtyGuardsV255();
    installZeroGcDistanceCappedProjectionV255();
    installSingleDeckAudioMutexV255();
    installZeroFlickerEmporiumBalanceGuardV255();
    installPhase2bShopsAndEstateHooksV255();
    installPhase2cBestiaryHooksV255();
    enforceServiceWorkerV255();
    installTactileActionBarPressFeedbackV255();
    installHoldAtkGuardBreakListenersV255();
    installDynamicCombatCameraPullBackV255();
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

    var rcProto = resolveLiveRenderCoordinatorPrototypeV255();
    if (rcProto && !rcProto.__v254OutermostGated) {
      rcProto.__v254OutermostGated = true;
      var prevSync = rcProto.syncAndRender;

      rcProto.syncAndRender = function (world, dt, interpAlpha) {
        var nowPerf = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        var pgOpen = isPregameMenuOpen();
        var budgetMs = pgOpen ? 16.0 : v254.frameIntervalMs;

        /* === TRUE SINGLE OUTERMOST FPS GATE (Defers to <head> rAF Governor when active so frames never double-skip!) === */
        var rootRafActive = !!(root.__LFG_LOOP_GOV_V255__ && root.requestAnimationFrame && root.requestAnimationFrame.__v255Gated);
        if (!rootRafActive && budgetMs > 0 && v254.lastSyncPerfMs > 0) {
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
        cullDistantPeacefulOverlandMeshesV255(this, world);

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
          syncDarkCrimsonEnemyThreatCrestsV255(this.scene, world);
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
          syncPhase2bOpenModalsV255();
          syncPhase2cBestiaryOpenModalV255(wallNow);
          syncFriendsRosterPanelsV254();
          pollAndSyncGamepadThrottledV254(wallNow);
          enforceSingleActiveAudioDeckV255(false);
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
    installHiddenLegacyDomNoOpAndDirtyGuardsV255();
    installDynamicCombatCameraPullBackV255();
    installSingleDeckAudioMutexV255();
    enforceSingleActiveAudioDeckV255(false);
    installZeroFlickerEmporiumBalanceGuardV255();
    installPhase2bShopsAndEstateHooksV255();
    installPhase2cBestiaryHooksV255();
    enforceServiceWorkerV255();
    syncPhase2bOpenModalsV255();
    syncPhase2cBestiaryOpenModalV255(Date.now());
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

  root.LFGHotfixV255 = root.LFGHotfixV254 = {
    version: 'Alpha-1.0.0-V255',
    BESTIARY_30_CHRONICLES_V255: BESTIARY_30_CHRONICLES_V255,
    renderPhase2cMonsterBestiaryV255: renderPhase2cMonsterBestiaryV255,
    openBestiaryChronicleModalV255: openBestiaryChronicleModalV255,
    enforceServiceWorkerV255: enforceServiceWorkerV255,
    openSplitShopModalV255: openSplitShopModalV255,
    renderSplitShopModalV255: renderSplitShopModalV255,
    render18EstatesWithStickyFilterBarV255: render18EstatesWithStickyFilterBarV255,
    executeChargedHeavyGuardBreakV255: executeChargedHeavyGuardBreakV255,
    spawn3dEnemyDeathCollapseV255: spawn3dEnemyDeathCollapseV255,
    applyMagneticMeleeAutoStepV255: applyMagneticMeleeAutoStepV255,
    flashInsufficientResourceHudV255: flashInsufficientResourceHudV255,
    enforceSingleActiveAudioDeckV255: enforceSingleActiveAudioDeckV255,
    lockSkeletalLodPropertiesV255: lockSkeletalLodPropertiesV255,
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
