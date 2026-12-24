/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STEP 10B: COMPACT BOTTOM COMBAT CLUSTER,
 * THICK BLACK-OUTLINED PERSONAL FCT, UNTIL-DEATH STICKY AUTO-LOCK,
 * SMART MINI-MAP MEMORY & STRICT DARK-CRIMSON ENEMY TELEGRAPHS
 * File: lfg_hud_combat_v100.js
 * Architecture: Crash-Safe Modular Overlay (PB-GAME-POLISH-001, DEC-007, DEC-120)
 *
 * Implements All Step 10B Directives (Video Feedback 09):
 * 1. Low-Height, Full-Width Active Enemy Bar Above Dual Vitals + Inline Labels:
 * - Docks a compact (~24px high) wide Enemy Target Strip directly above your
 * bottom-center HP & Stamina/Magicka bars (spanning their full 344px width)
 * showing Enemy Level/Name, 11px Health Track, HP Text, and Enemy Statuses.
 * - Suppresses the bulky top-center #boss-hud and redundant overhead plate
 * on your active locked target so the center battlefield stays wide open!
 * - Formats left red bar inline as "HP 3,200 / 3,200" and right bar inline as
 * "STAM 100 / 100" (or "MAG 100 / 100"), anchoring Player Status Emblems
 * immediately to the right of your Stamina/Magicka bar.
 * 2. Thick Black-Outlined Personal FCT (Your Damage Only, Torso Height ~1.05m):
 * - Filters out outgoing AI companion damage popups so enemy hit numbers come
 * strictly from YOUR swings, skills, and DoTs (incoming hits on you & your
 * own heals remain visible).
 * - Lowers damage popup spawn altitude to ~1.05m (torso/chest height) with
 * thick 8-way obsidian black outlines so numbers never camouflage:
 * * Basic Swings: Crisp Pure White (#ffffff, 13px)
 * * Direct Skills: Light Solar Orange (#fdba74, 14.5px)
 * * DoT Ticks: Deep Burnt Orange (#ea580c, 11.5px)
 * * Criticals: Bright Golden Yellow (#fde047, 16.5px + "!")
 * 3. Until-Death Sticky Auto-Lock + Instant 0-HP Handoff + Deep Amber-Gold Reticle:
 * - Holds your auto-locked enemy until that enemy hits 0 HP (or walks past
 * 28.5m leash), releasing on the exact frame of 0 HP to snap to the next
 * engaged threat. Single-tap / double-tap 3D enemy raycast switches targets
 * instantly (double-tap toggles Hard-Lock).
 * - Upgrades target floor ring & reticle to deep molten amber-gold (#d97706 /
 * #f59e0b) with dark contrast framing.
 * 4. Identical 4-Mode Health Display (BAR | PERCENT | BOTH | NONE) for Both
 * Enemies AND Teammates in Settings -> Video & Audio.
 * 5. Smart Mini-Map Combat Memory (preCombatMapCollapsed):
 * - If Mini-Map was open before combat, minimizes automatically when combat
 * starts and maximizes back when combat ends; if already manually minimized
 * before combat, stays minimized during and after combat.
 * 6. Strict Dark Blood-Crimson = Enemy Only Floor Rule:
 * - Recolors any friendly Ironclad Vanguard / Tank red floor rings to Cool
 * Steel-Azure (#38bdf8) so red on the ground ALWAYS means Enemy Telegraph
 * (rendered in unmistakable Dark Blood-Crimson #7f1d1d / #b91c1c).
 * 7. Responsive Non-Fullscreen Left Rail, Skill-Rail Camera Drag Clearance,
 * Modal Touch-Leak Block, Gilded Main Quest Plaque, "BORDER GATE LOCKED +
 * Recommended Zone" Heraldic Banner & 3D Lock Seals, and Bright Crimson
 * [X Close] Buttons Everywhere.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_HUD_COMBAT_V100_APPLIED__) return;
 root.__LFG_HUD_COMBAT_V100_APPLIED__ = true;

 var s10b = {
 world: null,
 saveStore: null,
 scene: null,
 camera: null,
 lockedEnemyId: null,
 lastTapEnemyId: null,
 lastTapEnemyMs: 0,
 wasInCombat: false,
 preCombatMapCollapsed: null,
 localDamageWinUntilMs: 0,
 localSkillWinUntilMs: 0,
 localDotWinUntilMs: 0,
 lockBannerHideAtMs: 0,
 targetReticleEl: null,
 reticleProjVec: null,
 gateLockSealsRegion: null
 };

 /* Unified 4-Mode Health Display Choices (Identical for Enemies & Teammates!) */
 var UNIFIED_HP_MODES = ['BAR', 'PERCENT', 'BOTH', 'NONE'];
 var UNIFIED_HP_LABELS = {
 BAR: 'BAR ONLY',
 PERCENT: 'PERCENT (100%)',
 BOTH: 'BOTH (1,240 | 100%)',
 NONE: 'NONE (HIDDEN)'
 };

 function normalizeUnifiedHpMode(raw) {
 var m = String(raw || 'BOTH').toUpperCase();
 if (m === 'BAR' || m === 'BAR_ONLY') return 'BAR';
 if (m === 'PERCENT' || m === 'PCT_ONLY' || m === 'BAR_PCT') return 'PERCENT';
 if (m === 'NONE' || m === 'OFF' || m === 'HIDDEN') return 'NONE';
 return 'BOTH';
 }

 function formatUnifiedHpText(curHp, maxHp, rawMode) {
 var mode = normalizeUnifiedHpMode(rawMode);
 if (mode === 'NONE' || mode === 'BAR') return '';
 var c = Math.max(0, Math.round(Number(curHp) || 0));
 var mx = Math.max(1, Math.round(Number(maxHp) || 1));
 var pct = Math.max(0, Math.min(100, Math.round((c / mx) * 100)));
 if (mode === 'PERCENT') return pct + '%';
 return c.toLocaleString() + ' (' + pct + '%)';
 }

 function esc(s) {
 return String(s === undefined || s === null ? '' : s)
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .split('"').join('&quot;');
 }

 function isStartMenuOpen() {
 if (typeof document === 'undefined') return false;
 var pg = document.getElementById('pregame-start-screen');
 return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
 }

 function resolveWorld() {
 if (s10b.world) return s10b.world;
 var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
 var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
 var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
 var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
 var c5 = root.LFGPatchV086_Core && root.LFGPatchV086_Core.state && root.LFGPatchV086_Core.state.world;
 s10b.world = c1 || c2 || c3 || c4 || c5 || null;
 if (s10b.world && s10b.world.saveStore && !s10b.saveStore) {
 s10b.saveStore = s10b.world.saveStore;
 }
 return s10b.world;
 }

 function resolveSaveStore() {
 if (s10b.saveStore) return s10b.saveStore;
 var w = resolveWorld();
 if (w && w.saveStore) {
 s10b.saveStore = w.saveStore;
 return s10b.saveStore;
 }
 var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
 s10b.saveStore = s1 || null;
 return s10b.saveStore;
 }

 function getRecommendedZoneForHeroLevel(heroLv) {
 var lv = Math.max(1, Number(heroLv) || 1);
 if (lv < 5) return 'Ashenhold Outskirts & Bell-Crypt Grotto (Lv. 1-5)';
 if (lv < 12) return 'Ashenhold Basin, Sunken Reliquary & Chantry (Lv. 5-12)';
 if (lv < 18) return 'Qadiran Glass Wastes & Smoked-Copper Delve (Lv. 12-18)';
 if (lv < 22) return 'Steppe & Salt Highlands & Salt-Wind Cavern (Lv. 18-22)';
 if (lv < 32) return 'Reed-Fen Lowlands & Songsmith Ziggurat (Lv. 22-32)';
 if (lv < 38) return 'Fjord & Sun-Pass & Hrim-Claw Ice Grotto (Lv. 32-38)';
 return 'Tidal Harbor Reach & Abyssal Sea-Bell Vault (Lv. 38-50)';
 }

 /* ==========================================================================
 * 1. INJECT STEP 10B CSS (COMPACT ENEMY BAR, THICK FCT OUTLINES, RED CLOSE,
 * RESPONSIVE LEFT RAIL, SKILL-RAIL CAMERA PASS-THROUGH & QUEST PLAQUE)
 * ========================================================================== */
 function injectStep10bStyles() {
 if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-step10b-styles')) return;
 var st = document.createElement('style');
 st.id = 'lfg-v100-step10b-styles';
 st.textContent = [
 /* 1A. Hide bulky top-center #boss-hud -- replaced by low-height wide bottom enemy strip! */
 'body #boss-hud { display: none !important; }',

 /* 1B. Bottom-Center Compact Combat Cluster (#player-vitals-card) */
 '#player-vitals-card.v100-eso-vitals-ready {',
 ' position: fixed !important; left: 50% !important; bottom: 10px !important;',
 ' transform: translateX(-50%) !important; width: min(356px, 50vw) !important;',
 ' background: transparent !important; border: none !important; box-shadow: none !important;',
 ' padding: 0 !important; overflow: visible !important; z-index: 8 !important;',
 '}',
 'body.desktop-mmo-hud #player-vitals-card.v100-eso-vitals-ready {',
 ' bottom: 80px !important; width: min(388px, 54vw) !important;',
 '}',

 /* Low-Height (~23px total), Full-Width Enemy Target Bar Directly Above Dual Vitals */
 '#v100-compact-enemy-strip {',
 ' display: none; width: 100%; margin-bottom: 4px;',
 ' position: relative; height: 19px; border-radius: 6px; overflow: hidden;',
 ' background: rgba(12, 6, 10, 0.92); border: 1.5px solid #d97706;',
 ' box-shadow: 0 3px 10px rgba(0,0,0,0.88), inset 0 1px 2px rgba(0,0,0,0.85);',
 ' pointer-events: auto; cursor: pointer;',
 '}',
 '#v100-compact-enemy-strip.hard-locked {',
 ' border-color: #f59e0b; box-shadow: 0 0 10px rgba(217,119,6,0.75), 0 3px 10px rgba(0,0,0,0.9);',
 '}',
 '#v100-compact-enemy-strip.active { display: block; }',
 '#v100-ces-hp-fill {',
 ' position: absolute; left: 0; top: 0; bottom: 0; width: 100%;',
 ' background: linear-gradient(90deg, #690b22 0%, #b91c1c 58%, #dc2626 100%);',
 ' transition: width 0.08s linear;',
 '}',
 '#v100-ces-posture-line {',
 ' position: absolute; left: 0; bottom: 0; height: 2.5px; width: 0%;',
 ' background: #f59e0b; z-index: 2; transition: width 0.08s linear;',
 '}',
 '#v100-ces-overlay {',
 ' position: absolute; inset: 0; z-index: 3;',
 ' display: flex; align-items: center; justify-content: space-between; gap: 6px;',
 ' padding: 0 7px; font-size: 9.6px; font-weight: 900; color: #fffbeb;',
 ' text-shadow: -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 1px 3px #000;',
 ' pointer-events: none;',
 '}',
 '#v100-ces-name {',
 ' flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;',
 ' letter-spacing: 0.25px;',
 '}',
 '#v100-ces-statuses {',
 ' display: inline-flex; align-items: center; gap: 2px; font-size: 9px; flex-shrink: 0;',
 '}',
 '#v100-ces-hptxt {',
 ' flex-shrink: 0; color: #fde68a; font-variant-numeric: tabular-nums; font-size: 9.3px;',
 '}',
 '#v100-ces-cast-pill {',
 ' display: none; width: 100%; margin-bottom: 3px; padding: 1px 7px; border-radius: 4px;',
 ' background: rgba(127, 29, 29, 0.94); border: 1px solid #f59e0b; color: #fef08a;',
 ' font-size: 8.8px; font-weight: 900; text-align: center;',
 ' text-shadow: 0 1px 2px #000;',
 '}',

 /* Player Status Emblems Anchored Immediately to the RIGHT of Stamina/Magicka Bar! */
 '.v100-eso-dual-bars { position: relative !important; }',
 '#player-vitals-card.v100-eso-vitals-ready #player-status-strip {',
 ' position: absolute !important; left: calc(100% + 7px) !important; top: 50% !important;',
 ' transform: translateY(-50%) !important; margin: 0 !important;',
 ' display: flex !important; flex-wrap: nowrap !important; align-items: center !important; gap: 3px !important;',
 ' white-space: nowrap !important; pointer-events: none;',
 '}',
 '#player-vitals-card.v100-eso-vitals-ready #player-status-strip > * {',
 ' background: rgba(10, 9, 20, 0.90); border: 1px solid rgba(212,175,55,0.55);',
 ' border-radius: 5px; padding: 1px 4px; font-size: 8.8px; font-weight: 900;',
 ' text-shadow: 0 1px 2px #000;',
 '}',

 /* 1C. Thick Black-Outlined Personal Combat Numbers (Zero Camouflage Against Any Biome!) */
 '#fct-layer .fct-item {',
 ' font-variant-numeric: tabular-nums !important; font-weight: 900 !important;',
 ' -webkit-text-stroke: 1.25px #040308;',
 ' paint-order: stroke fill;',
 ' text-shadow: -1.4px -1.4px 0 #040308, 1.4px -1.4px 0 #040308, -1.4px 1.4px 0 #040308, 1.4px 1.4px 0 #040308,',
 ' 0 -1.6px 0 #040308, 0 1.6px 0 #040308, -1.6px 0 0 #040308, 1.6px 0 0 #040308, 0 2px 5px rgba(0,0,0,0.95) !important;',
 '}',
 '#fct-layer .fct-item.v100-fct-swing { color: #ffffff !important; font-size: 13.2px !important; }',
 '#fct-layer .fct-item.v100-fct-skill { color: #fdba74 !important; font-size: 14.5px !important; }',
 '#fct-layer .fct-item.v100-fct-dot { color: #ea580c !important; font-size: 11.6px !important; }',
 '#fct-layer .fct-item.v100-fct-crit { color: #fde047 !important; font-size: 16.8px !important; letter-spacing: 0.35px; }',
 '#fct-layer .fct-item.v100-fct-heal { color: #4ade80 !important; font-size: 13.8px !important; }',
 '#fct-layer .fct-item.v100-fct-hit { color: #f87171 !important; font-size: 13.2px !important; }',

 /* 1D. Deep Molten Amber-Gold Target Lock Reticle (#d97706 / #f59e0b with dark contrast border) */
 '#v100-amber-lock-reticle {',
 ' position: fixed; left: 0; top: 0; width: 34px; height: 34px; pointer-events: none; z-index: 5;',
 ' display: none; transform: translate(-50%, -50%);',
 ' filter: drop-shadow(0 0 3px #000) drop-shadow(0 1px 4px rgba(0,0,0,0.95));',
 '}',

 /* 1E. Right-Thumb Camera Pan Pass-Through Around Skill Rail Wrapper! */
 '#right-vertical-skill-rail, #skill-buttons-container { pointer-events: none !important; }',
 '#right-vertical-skill-rail .skill-btn, #right-vertical-skill-rail #bar-swap-btn { pointer-events: auto !important; }',

 /* 1F. STEP 14B: Selfie-Cutout Safe Left Party Rail & Top-Center Under-Compass Loot Log! */
 'body #party-frames-wrap {',
 ' top: calc(8px + env(safe-area-inset-top, 0px)) !important;',
 ' left: max(18px, calc(12px + env(safe-area-inset-left, 0px))) !important;',
 ' width: min(156px, 24vw) !important; transform: none !important;',
 '}',
 'body #v100-loot-ticker {',
 ' position: fixed !important;',
 ' top: calc(64px + env(safe-area-inset-top, 0px)) !important; bottom: auto !important;',
 ' left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
 ' width: min(296px, 42vw) !important;',
 ' max-height: var(--v12c-loot-h, 118px) !important;',
 ' z-index: 9 !important; transition: none !important;',
 '}',
 'body #v100-loot-ticker.collapsed {',
 ' width: auto !important; min-width: 158px !important; max-height: 26px !important; overflow: hidden !important;',
 '}',
 'body #v086-weave-badge { display: none !important; }',
 /* 1G. Creative Dark-Medieval Gilded Main Quest Plaque (#focused-quest-pill) */
 '#focused-quest-pill {',
 ' top: 36px !important; padding: 3.5px 14px 3.5px 11px !important;',
 ' background: linear-gradient(180deg, rgba(28, 22, 16, 0.94) 0%, rgba(14, 11, 22, 0.96) 100%) !important;',
 ' border: 1.5px solid #d4af37 !important; border-left: 4px solid #f59e0b !important;',
 ' border-radius: 7px !important; color: #fef3c7 !important;',
 ' font-family: "Cinzel", Georgia, serif !important; font-size: 10.2px !important; font-weight: 700 !important;',
 ' letter-spacing: 0.3px !important;',
 ' box-shadow: 0 4px 14px rgba(0,0,0,0.86), inset 0 1px 0 rgba(255,248,220,0.22) !important;',
 ' cursor: pointer; pointer-events: auto !important;',
 '}',
 '#focused-quest-pill::before {',
 ' content: "\\2726 "; color: #f59e0b; font-weight: 900; margin-right: 3px;',
 '}',

 /* 1H. Unmistakable Center Heraldic "BORDER GATE / DUNGEON LOCKED" Banner */
 '#v100-heraldic-lock-banner {',
 ' position: fixed; top: 82px; left: 50%; transform: translateX(-50%);',
 ' width: min(470px, 86vw); z-index: 19; pointer-events: none; display: none;',
 ' background: linear-gradient(180deg, rgba(48, 10, 16, 0.96), rgba(18, 8, 14, 0.98));',
 ' border: 2px solid #ef4444; border-radius: 11px; padding: 8px 14px;',
 ' box-shadow: 0 10px 28px rgba(0,0,0,0.92), 0 0 18px rgba(220,38,38,0.45);',
 ' text-align: center;',
 '}',
 '#v100-heraldic-lock-banner.active { display: block; }',

 
/* 1J. Live Sub-Zone / Territory Location Plate (Between [Gear|Skills|Tome] & Right Vertical Skill Rail!) */
 '#v11b-subzone-location-plate {',
 ' position: fixed; top: calc(40px + env(safe-area-inset-top, 0px)); right: calc(12px + env(safe-area-inset-right, 0px));',
 ' z-index: 7; pointer-events: none; display: none; flex-direction: column; align-items: flex-end; gap: 1px;',
 ' background: linear-gradient(175deg, rgba(20, 16, 34, 0.90), rgba(10, 8, 18, 0.93));',
 ' border: 1px solid rgba(212, 175, 55, 0.58); border-right: 3px solid #f59e0b;',
 ' border-radius: 8px; padding: 3px 9px; max-width: min(225px, 42vw);',
 ' box-shadow: 0 3px 10px rgba(0,0,0,0.78);',
 '}',
 '#v11b-subzone-location-plate.active { display: flex; }',
 '#v11b-sz-region { font-size: 8.1px; font-weight: 800; color: #93c5fd; text-transform: uppercase; letter-spacing: 0.45px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }',
 '#v11b-sz-landmark { font-family: "Cinzel", Georgia, serif; font-size: 10.1px; font-weight: 800; color: #fef08a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 100%; }',

 /* 1K. Foldable & Notch Safe-Area Insets (iPhone Duo, Galaxy Z Fold 8, Z TriFold, iOS Dynamic Island) */
 '#top-right-utils { top: calc(7px + env(safe-area-inset-top, 0px)) !important; right: calc(12px + env(safe-area-inset-right, 0px)) !important; }',
 '#joystick-zone { left: max(20px, calc(14px + env(safe-area-inset-left, 0px))) !important; bottom: calc(16px + env(safe-area-inset-bottom, 0px)) !important; }',
 /* STEP 13: Clean Full-Fit Right Vertical Skill Rail (5 Skills + [BAR 1/2] Swap Button Always Visible!) */
 'body:not(.desktop-mmo-hud) #v11b-subzone-location-plate {',
 ' top: calc(37px + env(safe-area-inset-top, 0px)) !important; right: calc(70px + env(safe-area-inset-right, 0px)) !important;',
 ' padding: 2px 7px !important; max-width: min(195px, 34vw) !important;',
 '}',
 'body:not(.desktop-mmo-hud) #right-vertical-skill-rail {',
 ' position: fixed !important; right: calc(9px + env(safe-area-inset-right, 0px)) !important;',
 ' top: calc(42px + env(safe-area-inset-top, 0px)) !important;',
 ' bottom: calc(8px + env(safe-area-inset-bottom, 0px)) !important;',
 ' transform: none !important; display: flex !important; flex-direction: column !important;',
 ' justify-content: center !important; align-items: center !important; gap: 4px !important;',
 ' z-index: 10 !important;',
 '}',
 'body:not(.desktop-mmo-hud) #right-vertical-skill-rail #skill-buttons-container {',
 ' display: flex !important; flex-direction: column !important; gap: 4px !important; align-items: center !important;',
 '}',
 'body:not(.desktop-mmo-hud) #right-vertical-skill-rail .skill-btn {',
 ' width: clamp(38px, 9.6dvh, 50px) !important; height: clamp(38px, 9.6dvh, 50px) !important;',
 ' min-height: 36px !important; flex-shrink: 1 !important;',
 '}',
 'body:not(.desktop-mmo-hud) #right-vertical-skill-rail #bar-swap-btn {',
 ' display: inline-flex !important; align-items: center !important; justify-content: center !important; gap: 3px !important;',
 ' width: clamp(46px, 11dvh, 56px) !important; min-height: 27px !important; height: auto !important;',
 ' padding: 3px 4px !important; border-radius: 8px !important; flex-shrink: 0 !important;',
 ' background: linear-gradient(135deg, #854d0e, #b45309) !important;',
 ' border: 1.5px solid #fde047 !important; color: #fffbeb !important;',
 ' font-size: 9.2px !important; font-weight: 900 !important; letter-spacing: 0.3px !important;',
 ' box-shadow: 0 3px 8px rgba(0,0,0,0.85) !important; pointer-events: auto !important; cursor: pointer !important;',
 '}',
 '#player-vitals-card.v100-eso-vitals-ready { bottom: calc(10px + env(safe-area-inset-bottom, 0px)) !important; }',

 /* 1I. Bright Crimson-Red [X Close] Buttons Everywhere Across All Modals & Drawers! */
 '[data-closemodal], #gd-close-btn, #v090-qm-close-btn, .v100-red-close-btn,',
 '.modal-card button[id*="close"], #gear-drawer #gd-close-btn {',
 ' background: linear-gradient(135deg, #b91c1c, #dc2626) !important;',
 ' border: 1.5px solid #fca5a5 !important; color: #ffffff !important;',
 ' font-weight: 900 !important; letter-spacing: 0.3px;',
 ' box-shadow: 0 2px 8px rgba(185, 28, 28, 0.65), inset 0 1px 0 rgba(255,255,255,0.28) !important;',
 '}',
 '[data-closemodal]:hover, #gd-close-btn:hover, #v090-qm-close-btn:hover, .v100-red-close-btn:hover {',
 ' background: linear-gradient(135deg, #dc2626, #ef4444) !important; border-color: #ffffff !important;',
 '}'
 ].join('\n');
 document.head.appendChild(st);
 }

 /* ==========================================================================
 * 2. BRIGHT RED [X CLOSE] BUTTON UPGRADER & MODAL TOUCH-LEAK ISOLATION
 * ========================================================================== */
 function upgradeCloseButtonsAndModalTouchIsolation() {
 if (typeof document === 'undefined') return;

 var markCloseBtn = function (btn) {
 if (!btn || btn.__v100RedCloseStyled) return;
 btn.__v100RedCloseStyled = true;
 btn.classList.add('v100-red-close-btn');
 var txt = String(btn.textContent || '').trim();
 if (!txt || /^close$/i.test(txt) || txt === 'X' || txt === 'x') {
 btn.innerHTML = '&#10005; Close';
 } else if (txt.indexOf('Close') >= 0 && txt.indexOf('\u2715') === -1 && txt.indexOf('X ') !== 0) {
 btn.innerHTML = '&#10005; ' + esc(txt);
 }
 };

 var sel = '[data-closemodal], #gd-close-btn, #v090-qm-close-btn, button[id*="close-btn"], button[class*="close"]';
 var found = document.querySelectorAll(sel);
 for (var i = 0; i < found.length; i++) markCloseBtn(found[i]);

 /* Also scan any modal header button whose text is literally "Close" or "X" */
 var allModalBtns = document.querySelectorAll('.modal-card button, #gear-drawer button');
 for (var j = 0; j < allModalBtns.length; j++) {
 var b = allModalBtns[j];
 var t = String(b.textContent || '').trim();
 if (t === 'Close' || t === 'CLOSE' || t === '\u00d7' || t === 'X') {
 markCloseBtn(b);
 }
 }

 /* Block touch/pointer camera-spin leak behind open modals & #gear-drawer + backdrop click-to-close! */
 if (!document.__v100ModalTouchIsolated) {
 document.__v100ModalTouchIsolated = true;
 var stopCameraLeakIfMenuHit = function (ev) {
 var tgt = ev.target;
 if (!tgt || !tgt.closest) return;
 var inOpenModal = tgt.closest('.modal-backdrop.active, #gear-drawer.open, #hud-menu-drawer.open, #v090-quest-modal.active');
 if (inOpenModal) {
 ev.stopPropagation();
 }
 };
 ['pointerdown', 'pointermove', 'touchstart', 'touchmove', 'wheel'].forEach(function (evName) {
 document.addEventListener(evName, stopCameraLeakIfMenuHit, { capture: false, passive: true });
 });

 document.addEventListener('click', function (ev) {
 var t = ev.target;
 if (t && t.classList && t.classList.contains('modal-backdrop') && t.classList.contains('active')) {
 t.classList.remove('active');
 }
 }, false);
 }
 }

 /* ==========================================================================
 * 3. LOW-HEIGHT WIDE ENEMY TARGET STRIP + INLINE HP / STAM (MAG) VITALS
 * ========================================================================== */
 function ensureCompactBottomCombatDom() {
 if (typeof document === 'undefined') return null;
 var card = document.getElementById('player-vitals-card');
 if (!card) return null;

 var strip = document.getElementById('v100-compact-enemy-strip');
 if (!strip) {
 var castPill = document.createElement('div');
 castPill.id = 'v100-ces-cast-pill';

 strip = document.createElement('div');
 strip.id = 'v100-compact-enemy-strip';
 strip.title = 'Tap to Hard-Lock / Unlock Active Target';
 strip.innerHTML =
 '<div id="v100-ces-hp-fill"></div>' +
 '<div id="v100-ces-posture-line"></div>' +
 '<div id="v100-ces-overlay">' +
 '<span id="v100-ces-name"></span>' +
 '<span id="v100-ces-statuses"></span>' +
 '<span id="v100-ces-hptxt"></span>' +
 '</div>';

 strip.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var w = resolveWorld();
 if (!w || !s10b.lockedEnemyId) return;
 if (w.hardLockedEnemyId === s10b.lockedEnemyId) {
 if (typeof w.clearHardLock === 'function') w.clearHardLock();
 else w.hardLockedEnemyId = null;
 } else {
 if (typeof w.setHardLockTarget === 'function') w.setHardLockTarget(s10b.lockedEnemyId);
 else w.hardLockedEnemyId = s10b.lockedEnemyId;
 }
 });

 card.insertBefore(strip, card.firstChild);
 card.insertBefore(castPill, strip);
 }

 if (!s10b.targetReticleEl && document.body) {
 var ret = document.createElement('div');
 ret.id = 'v100-amber-lock-reticle';
 ret.innerHTML =
 '<svg viewBox="0 0 36 36" width="34" height="34" fill="none">' +
 '<polygon points="18,2 34,18 18,34 2,18" stroke="#1c0f04" stroke-width="4.2"/>' +
 '<polygon points="18,2 34,18 18,34 2,18" stroke="#d97706" stroke-width="2.2"/>' +
 '<circle cx="18" cy="18" r="4.2" fill="#f59e0b" stroke="#1c0f04" stroke-width="1.5"/>' +
 '</svg>';
 document.body.appendChild(ret);
 s10b.targetReticleEl = ret;
 }

 if (!document.getElementById('v100-heraldic-lock-banner') && document.body) {
 var lb = document.createElement('div');
 lb.id = 'v100-heraldic-lock-banner';
 lb.innerHTML =
 '<div id="v100-hlb-title" style="font-family:Cinzel,Georgia,serif;font-size:12.5px;font-weight:900;color:#fecaca;letter-spacing:0.5px;"></div>' +
 '<div id="v100-hlb-sub" style="font-size:10.5px;color:#fde68a;margin-top:3px;font-weight:700;"></div>';
 document.body.appendChild(lb);
 }
 return strip;
 }

 function getEnemyTauntRemainingSec(entity) {
 if (!entity) return 0;
 var remMs = (Number(entity.__v11bTauntedUntilMs) || 0) - Date.now();
 if (remMs > 0) return remMs / 1000;
 var st = entity.statuses || entity.abnormalStatuses;
 if (!st) return 0;
 if (Array.isArray(st)) {
 var found = st.find(function (x) { return x && String(x.code || x.id || x).toUpperCase() === 'TAUNTED' && (x.remaining === undefined || x.remaining > 0); });
 return found ? Math.max(0.5, Number(found.remaining) || 1) : 0;
 }
 var tObj = st.TAUNTED || st.taunted;
 return (tObj && (tObj.remaining === undefined || tObj.remaining > 0)) ? Math.max(0.5, Number(tObj.remaining) || 1) : 0;
 }

 function isEnemyActivelyTaunted(entity) {
 return getEnemyTauntRemainingSec(entity) > 0;
 }

 function formatStatusBadgesCompact(entity) {
 if (!entity) return '';
 var badges = [];
 var tauntRem = getEnemyTauntRemainingSec(entity);
 if (tauntRem > 0) {
 var secCeil = Math.max(1, Math.ceil(tauntRem));
 var fading = tauntRem < 1.8;
 badges.push('<span style="color:' + (fading ? '#fef08a' : '#fca5a5') + ';background:' + (fading ? 'rgba(146,64,14,0.96)' : 'rgba(153,27,27,0.92)') + ';border:1px solid ' + (fading ? '#fde047' : '#f87171') + ';border-radius:4px;padding:0 4px;">[' + (fading ? ('TAUNT ' + secCeil + 's!') : ('TAUNTED ' + secCeil + 's')) + ']</span>');
 }
 if ((entity.__v100ExposedTimer || 0) > 0 || (entity.toppledTimer || 0) > 0) {
 badges.push('<span style="color:#fde047;">[EXPOSED]</span>');
 }
 var st = entity.statuses || entity.abnormalStatuses;
 if (st && typeof st === 'object') {
 var keys = Array.isArray(st)
 ? st.map(function (x) { return x && (x.code || x.id || x); })
 : Object.keys(st);
 var shortLabels = {
 BURNING: 'BURN', BLEED: 'BLD', VENOM: 'VNM', SHOCKED: 'SHK',
 TAUNTED: 'TNT', WEAKENED: 'WKN', ARMOR_BROKEN: 'SNDR', ROOTED: 'ROOT',
 BOSS_TOPPLED: 'STUN'
 };
 for (var i = 0; i < keys.length && badges.length < 3; i++) {
 var k = String(keys[i] || '').toUpperCase();
 if (!k || k === 'BOSS_TOPPLED' || k === 'TAUNTED') continue;
 var val = st[keys[i]];
 if (val && typeof val === 'object' && val.remaining !== undefined && val.remaining <= 0) continue;
 badges.push('<span>' + (shortLabels[k] || k.slice(0, 4)) + '</span>');
 }
 }
 return badges.join(' ');
 }

 /* STEP 12B: Zero-Flicker Vitals/ATK Label Setter Guard + 1-Tap Left Party Banner [HEAL FOCUS]! */
 function installAuthoritativeVitalsAndAtkSetterGuards() {
 if (typeof document === 'undefined') return;
 var protoDesc = null;
 try {
 protoDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
 } catch (_) {}
 if (!protoDesc || !protoDesc.set || !protoDesc.get) return;

 var guardTextNode = function (elId, acceptPred) {
 var el = document.getElementById(elId);
 if (!el || el.__v12bTextGuarded) return;
 el.__v12bTextGuarded = true;
 Object.defineProperty(el, 'textContent', {
 configurable: true,
 get: function () { return protoDesc.get.call(this); },
 set: function (val) {
 var s = String(val === undefined || val === null ? '' : val);
 if (!acceptPred(s)) return; /* Reject 50ms legacy overwrite! */
 protoDesc.set.call(this, s);
 }
 });
 };

 /* #player-res-text must ALWAYS start with STAMINA or MAGICKA (rejects bare '100 / 100' 50ms flicker!) */
 guardTextNode('player-res-text', function (s) {
 return s.indexOf('MAGICKA') === 0 || s.indexOf('STAMINA') === 0;
 });
 /* #player-hp-text must ALWAYS start with 'HP ' (rejects legacy trailing '3200 / 3200 HP' flicker!) */
 guardTextNode('player-hp-text', function (s) {
 return s.indexOf('HP ') === 0;
 });
 /* #prim-label must NEVER revert to 'TRIAGE' now that Battle-Cleric fires Radiant Sun-Bolts with ATK! */
 guardTextNode('prim-label', function (s) {
 return s.toUpperCase().indexOf('TRIAGE') === -1;
 });
 guardTextNode('combo-pip-readout', function (s) {
 return s.toUpperCase().indexOf('0 DMG') === -1;
 });
 }

 function syncLeftPartyBannerHealFocusDom() {
 if (typeof document === 'undefined') return;
 var w = resolveWorld();
 if (!w || !Array.isArray(w.party)) return;

 /* Bind 1-Tap Left Party Banner click interceptor once (capture=true so it never clears enemy target!) */
 if (!document.__v12bPartyHealFocusBound) {
 document.__v12bPartyHealFocusBound = true;
 document.addEventListener('click', function (ev) {
 var t = ev.target;
 if (!t || !t.closest) return;
 var card = t.closest('#v100-clean-party-list > div, #party-frames-wrap .party-row');
 if (!card) return;
 var wNow = resolveWorld();
 if (!wNow || !Array.isArray(wNow.party)) return;

 var parent = card.parentElement;
 var idx = parent ? Array.prototype.indexOf.call(parent.children, card) : -1;
 var pid = card.getAttribute('data-heroid') || (wNow.party[idx] && wNow.party[idx].id) || '';
 if (!pid) return;

 ev.stopImmediatePropagation();
 ev.preventDefault();

 if (wNow.healFocusAllyId === pid) {
 wNow.healFocusAllyId = null;
 } else {
 wNow.healFocusAllyId = pid;
 }
 /* Keep active enemy locked in selectedUnitId so ATK & Holy Smite never lose enemy lock! */
 if (s10b.lockedEnemyId) {
 wNow.selectedUnitId = s10b.lockedEnemyId;
 }
 syncLeftPartyBannerHealFocusDom();
 }, true);
 }

 /* Validate that healFocusAllyId still refers to a living party member */
 if (w.healFocusAllyId && !w.party.some(function (m) { return m && m.id === w.healFocusAllyId && m.hp > 0; })) {
 w.healFocusAllyId = null;
 }

 var cleanList = document.getElementById('v100-clean-party-list');
 if (!cleanList) return;
 var rows = cleanList.children;
 for (var i = 0; i < rows.length; i++) {
 var row = rows[i];
 var member = w.party[i];
 if (!row || !member) continue;
 row.setAttribute('data-heroid', member.id);
 row.style.cursor = 'pointer';
 row.style.pointerEvents = 'auto';
 var isFocused = (w.healFocusAllyId === member.id);
 row.style.borderColor = isFocused ? '#34d399' : '';
 row.style.boxShadow = isFocused ? '0 0 10px rgba(52, 211, 153, 0.65)' : '';

 var badge = row.querySelector('.v12b-heal-focus-pill');
 if (isFocused) {
 if (!badge) {
 badge = document.createElement('span');
 badge.className = 'v12b-heal-focus-pill';
 badge.style.cssText = 'margin-left:4px;padding:0 4px;border-radius:4px;font-size:7.8px;font-weight:900;background:rgba(6,95,70,0.95);border:1px solid #6ee7b7;color:#ecfdf5;';
 badge.textContent = 'HEAL FOCUS';
 var topLine = row.firstElementChild || row;
 topLine.appendChild(badge);
 }
 badge.style.display = 'inline-block';
 } else if (badge) {
 badge.style.display = 'none';
 }
 }
 }

 function syncInlineVitalsAndBottomTargetStrip() {
 installAuthoritativeVitalsAndAtkSetterGuards();
 syncLeftPartyBannerHealFocusDom();
 syncSubZoneLocationPlateAndFoldableGuard();
 if (typeof document === 'undefined') return;
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss || !ss.profile || isStartMenuOpen()) {
 var st0 = document.getElementById('v100-compact-enemy-strip');
 if (st0) st0.classList.remove('active');
 if (s10b.targetReticleEl) s10b.targetReticleEl.style.display = 'none';
 return;
 }

 ensureCompactBottomCombatDom();
 var hero = w.getLocalHero ? w.getLocalHero() : null;
 if (!hero) return;

 /* 3A. Format Inline "HP 3,200 / 3,200" & "STAM 100 / 100" (or "MAG 100 / 100") inside the 14px bars! */
 var hpTxt = document.getElementById('player-hp-text');
 var resTxt = document.getElementById('player-res-text');
 var cid = ss.profile.activeClassId || hero.classId || 'ironclad_vanguard';
 var isMag = (cid === 'sanctum_cleric' || cid === 'arcane_magus' || String(hero.resourceType || '').toUpperCase() === 'MAGICKA');
 var resShort = isMag ? 'MAGICKA' : 'STAMINA';

 if (hpTxt) {
 var curH = Math.max(0, Math.round(Number(hero.hp) || 0));
 var maxH = Math.max(1, Math.round(Number(hero.maxHp) || 1));
 var barGain = Math.round(Number(hero.barrier) || 0);
 var wantHp = 'HP ' + curH.toLocaleString() + ' / ' + maxH.toLocaleString() + (barGain > 0 ? (' (+' + barGain + ')') : '');
 if (hpTxt.textContent !== wantHp) hpTxt.textContent = wantHp;
 }
 if (resTxt) {
 var curR = Math.max(0, Math.round(Number(hero.resource) || 0));
 var maxR = Math.max(1, Math.round(Number(hero.maxResource) || 100));
 var wantRes = resShort + ' ' + curR + ' / ' + maxR;
 if (resTxt.textContent !== wantRes) resTxt.textContent = wantRes;
 }
 var primLbl = document.getElementById('prim-label');
 if (primLbl && primLbl.textContent !== 'ATK') primLbl.textContent = 'ATK';
 var comboPip = document.getElementById('combo-pip-readout');
 if (comboPip && String(comboPip.textContent || '').indexOf('0 DMG') >= 0) {
 comboPip.textContent = 'Hit ' + (((Number(hero.comboStep) || 0) % 3) + 1) + '/3';
 }

 /* 3B. Resolve Until-Death Sticky Target & Update Low-Height Wide Enemy Strip */
 var strip = document.getElementById('v100-compact-enemy-strip');
 var castPill = document.getElementById('v100-ces-cast-pill');
 if (!strip) return;

 var settings = ss.profile.settings || {};
 var enemyMode = normalizeUnifiedHpMode(settings.vf6HpReadoutMode || 'BOTH');
 var activeTarget = resolveUntilDeathLockedEnemy(w, hero);

 if (!activeTarget || enemyMode === 'NONE') {
 strip.classList.remove('active', 'hard-locked');
 if (castPill) castPill.style.display = 'none';
 } else {
 var dHero = Math.hypot((activeTarget.x || 0) - (hero.x || 0), (activeTarget.z || 0) - (hero.z || 0));
 var isDamaged = activeTarget.maxHp > 0 && activeTarget.hp < activeTarget.maxHp * 0.998;
 var isEngaged = !!(w.inCombat || activeTarget.__v090Aggroed || isDamaged || w.hardLockedEnemyId === activeTarget.id);
 if (!isEngaged || dHero > 28.5) {
 strip.classList.remove('active', 'hard-locked');
 if (castPill) castPill.style.display = 'none';
 } else {
 strip.classList.add('active');
 var isHard = (w.hardLockedEnemyId === activeTarget.id);
 strip.classList.toggle('hard-locked', isHard);

 var hpPct = Math.max(0, Math.min(100, (activeTarget.hp / Math.max(1, activeTarget.maxHp)) * 100));
 var fillEl = document.getElementById('v100-ces-hp-fill');
 if (fillEl) fillEl.style.width = hpPct.toFixed(1) + '%';

 var pLine = document.getElementById('v100-ces-posture-line');
 if (pLine) {
 var pCap = Math.max(1, Number(activeTarget.maxPosture || activeTarget.postureCap) || 100);
 var pPct = Math.max(0, Math.min(100, ((Number(activeTarget.posture) || 0) / pCap) * 100));
 pLine.style.width = pPct.toFixed(1) + '%';
 }

 var rawNm = String(activeTarget.name || 'Hostile');
 var hasLvPrefix = /^Lv\.\d+/i.test(rawNm);
 var fullNm = (isHard ? '[LOCK] ' : '') + (hasLvPrefix ? rawNm : ('Lv.' + (activeTarget.level || 1) + ' ' + rawNm));
 var nmEl = document.getElementById('v100-ces-name');
 if (nmEl && nmEl.textContent !== fullNm) nmEl.textContent = fullNm;

 var stEl = document.getElementById('v100-ces-statuses');
 if (stEl) {
 var stHtml = formatStatusBadgesCompact(activeTarget);
 if (stEl.innerHTML !== stHtml) stEl.innerHTML = stHtml;
 }

 var hpOutEl = document.getElementById('v100-ces-hptxt');
 if (hpOutEl) {
 var hStr = formatUnifiedHpText(activeTarget.hp, activeTarget.maxHp, enemyMode);
 if (hpOutEl.textContent !== hStr) hpOutEl.textContent = hStr;
 }

 /* Show active heavy telegraph windup warning pill right above the enemy strip if casting! */
 if (castPill && Array.isArray(w.telegraphs)) {
 var activeTg = null;
 for (var ti = 0; ti < w.telegraphs.length; ti++) {
 if (w.telegraphs[ti] && w.telegraphs[ti].casterId === activeTarget.id) {
 activeTg = w.telegraphs[ti];
 break;
 }
 }
 if (activeTg) {
 var rem = Math.max(0, (Number(activeTg.windup) || 1.4) - (Number(activeTg.elapsed) || 0));
 castPill.textContent = (activeTg.label || 'Heavy Attack') + ' (' + rem.toFixed(1) + 's) -- Dodge or Block!';
 castPill.style.display = 'block';
 } else {
 castPill.style.display = 'none';
 }
 }
 }
 }

 /* 3C. Hide Heraldic Lock Banner once its timer expires */
 var hlb = document.getElementById('v100-heraldic-lock-banner');
 if (hlb && hlb.classList.contains('active') && s10b.lockBannerHideAtMs > 0 && Date.now() >= s10b.lockBannerHideAtMs) {
 hlb.classList.remove('active');
 }
 }

 /* ==========================================================================
 * 4. UNTIL-DEATH STICKY AUTO-LOCK, INSTANT 0-HP HANDOFF & 3D TAP SWITCHING
 * ========================================================================== */
 function isEnemyEngagedInCombatWithParty(w, e) {
 if (!w || !e || e.hp <= 0) return false;
 if (e.isFriendlySparPartner || e.__v100SparPartner) return !!w.isSparring;
 if (w.zone === 'DUNGEON') return !!w.inCombat || (e.maxHp > 0 && e.hp < e.maxHp * 0.998);
 var damaged = (e.maxHp > 0 && e.hp < e.maxHp * 0.998);
 return !!(e.__v090Aggroed || damaged);
 }

 function resolveUntilDeathLockedEnemy(w, lh) {
 if (!w || !lh || !Array.isArray(w.enemies)) return null;
 /* STEP 12A FIX: Never lock onto peaceful roaming patrols or float an orange reticle out of combat! */
 if (!w.inCombat && !w.isSparring && !w.hardLockedEnemyId) {
 s10b.lockedEnemyId = null;
 return null;
 }

 var findAliveById = function (eid, maxDist) {
 if (!eid) return null;
 for (var i = 0; i < w.enemies.length; i++) {
 var e = w.enemies[i];
 if (e && e.id === eid) {
 if (e.hp <= 0) return null; /* Instant 0-HP release! */
 var d = Math.hypot((e.x || 0) - (lh.x || 0), (e.z || 0) - (lh.z || 0));
 if (d <= maxDist) return e;
 return null;
 }
 }
 return null;
 };

 /* 1. Hard-Lock target holds unconditionally until 0 HP or > 29.5m */
 if (w.hardLockedEnemyId) {
 var hardEn = findAliveById(w.hardLockedEnemyId, 29.5);
 if (hardEn) {
 s10b.lockedEnemyId = hardEn.id;
 w.selectedUnitId = hardEn.id;
 if (root.LFGPhase1Master && root.LFGPhase1Master.state) {
 root.LFGPhase1Master.state.stickyTargetId = hardEn.id;
 root.LFGPhase1Master.state.stickyTargetUntilMs = Date.now() + 60000;
 }
 return hardEn;
 }
 /* Hard-locked enemy just hit 0 HP or left leash -> clear immediately! */
 w.hardLockedEnemyId = null;
 }

 /* 2. Until-Death Sticky Auto-Lock: Keep current locked enemy until it dies (hp <= 0) or exceeds 28.0m! */
 var curId = s10b.lockedEnemyId || (w.selectedUnitId && String(w.selectedUnitId).indexOf('ow_mob') === 0 ? w.selectedUnitId : w.selectedUnitId);
 var curAlive = findAliveById(curId, 28.0);
 if (curAlive && (w.hardLockedEnemyId === curAlive.id || isEnemyEngagedInCombatWithParty(w, curAlive))) {
 s10b.lockedEnemyId = curAlive.id;
 /* Only set selectedUnitId to enemy if player isn't Sanctum Cleric targeting an injured party ally */
 var isAllySelected = false;
 if (lh.classId === 'sanctum_cleric' && w.selectedUnitId && Array.isArray(w.party)) {
 isAllySelected = w.party.some(function (p) { return p && p.id === w.selectedUnitId; });
 }
 if (!isAllySelected) w.selectedUnitId = curAlive.id;
 if (root.LFGPhase1Master && root.LFGPhase1Master.state) {
 root.LFGPhase1Master.state.stickyTargetId = curAlive.id;
 root.LFGPhase1Master.state.stickyTargetUntilMs = Date.now() + 60000;
 }
 return curAlive;
 }

 /* 3. Previous target died (0 HP)! Immediately hand off to closest engaged/aggroed threat! */
 s10b.lockedEnemyId = null;
 var bestNext = null;
 var bestScore = -1e9;
 for (var j = 0; j < w.enemies.length; j++) {
 var cand = w.enemies[j];
 if (!cand || cand.hp <= 0) continue;
 var dC = Math.hypot((cand.x || 0) - (lh.x || 0), (cand.z || 0) - (lh.z || 0));
 var isEng = !!(cand.__v090Aggroed || (cand.maxHp > 0 && cand.hp < cand.maxHp * 0.998) || w.zone !== 'CAMP');
 if (!isEng && !w.inCombat) continue;
 if (dC > 22.5) continue;
 var sc = (isEng ? 50 : 0) + (cand.isBoss ? 12 : 0) - dC * 1.5;
 if (sc > bestScore) {
 bestScore = sc;
 bestNext = cand;
 }
 }
 if (bestNext) {
 s10b.lockedEnemyId = bestNext.id;
 w.selectedUnitId = bestNext.id;
 if (root.LFGPhase1Master && root.LFGPhase1Master.state) {
 root.LFGPhase1Master.state.stickyTargetId = bestNext.id;
 root.LFGPhase1Master.state.stickyTargetUntilMs = Date.now() + 60000;
 }
 }
 return bestNext;
 }

 function install3dEnemyTapAndDoubleTapSwitch() {
 if (typeof document === 'undefined' || root.__v100EnemyTapSwitchBound) return;
 var panEl = document.getElementById('camera-pan-zone') || document.getElementById('webgl-canvas');
 if (!panEl) return;
 root.__v100EnemyTapSwitchBound = true;

 var downPt = null;
 panEl.addEventListener('pointerdown', function (e) {
 if (e.button !== undefined && e.button !== 0) return;
 downPt = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now() };
 }, false);

 panEl.addEventListener('pointerup', function (e) {
 if (!downPt || isStartMenuOpen()) return;
 if (downPt.id !== undefined && e.pointerId !== undefined && downPt.id !== e.pointerId) return;
 var moved = Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y);
 var elapsed = Date.now() - downPt.t;
 downPt = null;
 if (moved > 15 || elapsed > 420) return;

 var w = resolveWorld();
 var cam = s10b.camera || (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera);
 var T = root.THREE;
 if (!w || !cam || !T || !Array.isArray(w.enemies)) return;

 var lh = w.getLocalHero ? w.getLocalHero() : null;
 var OW = root.LFGOpenWorld;
 var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
 var v = new T.Vector3();
 var bestEn = null;
 var bestPx = 56.0;

 for (var i = 0; i < w.enemies.length; i++) {
 var en = w.enemies[i];
 if (!en || en.hp <= 0) continue;
 if (lh && Math.hypot((en.x || 0) - (lh.x || 0), (en.z || 0) - (lh.z || 0)) > 29.0) continue;
 var gy = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, en.x || 0, en.z || 0) : 0;
 v.set(en.x || 0, gy + (en.isBoss ? 1.45 : 1.05), en.z || 0).project(cam);
 if (v.z < -1.0 || v.z > 1.0) continue;
 var sx = (v.x * 0.5 + 0.5) * root.innerWidth;
 var sy = (-v.y * 0.5 + 0.5) * root.innerHeight;
 var dPx = Math.hypot(e.clientX - sx, e.clientY - sy);
 if (dPx < bestPx) {
 bestPx = dPx;
 bestEn = en;
 }
 }

 if (bestEn) {
 var now = Date.now();
 var isDoubleTap = (s10b.lastTapEnemyId === bestEn.id && (now - s10b.lastTapEnemyMs) <= 440);
 s10b.lastTapEnemyId = bestEn.id;
 s10b.lastTapEnemyMs = now;
 s10b.lockedEnemyId = bestEn.id;
 w.selectedUnitId = bestEn.id;
 if (root.LFGPhase1Master && root.LFGPhase1Master.state) {
 root.LFGPhase1Master.state.stickyTargetId = bestEn.id;
 root.LFGPhase1Master.state.stickyTargetUntilMs = now + 60000;
 }
 if (isDoubleTap) {
 if (typeof w.setHardLockTarget === 'function') w.setHardLockTarget(bestEn.id);
 else w.hardLockedEnemyId = bestEn.id;
 }
 }
 }, false);
 }

 /* ==========================================================================
 * 5. SMART MINI-MAP AUTO-MINIMIZE IN COMBAT & POST-COMBAT RESTORE
 * ========================================================================== */
 function syncSmartMinimapCombatMemory() {
 if (typeof document === 'undefined') return;
 var w = resolveWorld();
 var VC = root.LFGVfxCompass && root.LFGVfxCompass.state;
 var mm = document.getElementById('v100-minimap-widget');
 if (!w || !mm || isStartMenuOpen()) return;

 var setMmCollapsed = function (wantCollapsed) {
 if (VC) VC.minimapCollapsed = !!wantCollapsed;
 mm.classList.toggle('collapsed', !!wantCollapsed);
 var cBtn = document.getElementById('v100-minimap-collapse-btn');
 if (cBtn) cBtn.innerHTML = wantCollapsed ? '&#9650;' : '_';
 };

 /* Track manual clicks on #v100-minimap-collapse-btn while out of combat */
 var curCollapsed = mm.classList.contains('collapsed');
 var inFight = !!w.inCombat;

 if (inFight && !s10b.wasInCombat) {
 /* Entering Combat: Remember exact pre-combat state, then auto-minimize! */
 s10b.preCombatMapCollapsed = curCollapsed;
 if (!curCollapsed) {
 setMmCollapsed(true);
 }
 s10b.wasInCombat = true;
 } else if (!inFight && s10b.wasInCombat) {
 /* Leaving Combat: Maximize ONLY if it was open before the fight started! */
 if (s10b.preCombatMapCollapsed === false) {
 setMmCollapsed(false);
 }
 s10b.preCombatMapCollapsed = null;
 s10b.wasInCombat = false;
 }
 }

 /* ==========================================================================
 * 6. IDENTICAL 4-MODE (BAR | PERCENT | BOTH | NONE) ENEMY & TEAMMATE TOGGLES
 * ========================================================================== */
 function syncUnified4ModeHealthTogglesAndPlates() {
 if (typeof document === 'undefined') return;
 var ss = resolveSaveStore();
 if (!ss || !ss.profile) return;
 if (!ss.profile.settings) ss.profile.settings = {};
 var st = ss.profile.settings;

 st.vf6HpReadoutMode = normalizeUnifiedHpMode(st.vf6HpReadoutMode || 'BOTH');
 st.vf6TeammateHpMode = normalizeUnifiedHpMode(st.vf6TeammateHpMode || 'BOTH');

 /* Hide redundant third "Teammate 3D Overhead Health Bar Visibility" row now that BOTH toggles use BAR / PERCENT / BOTH / NONE! */
 var oldThirdRow = document.getElementById('v100-ally-oh-mode-row');
 if (oldThirdRow && oldThirdRow.style.display !== 'none') {
 oldThirdRow.style.display = 'none';
 }

 /* Keep legacy vf6AllyOverheadMode synced so Hybrid's overhead renderer hides cleanly on NONE & hides numbers on BAR */
 st.vf6AllyOverheadMode = (st.vf6TeammateHpMode === 'NONE')
 ? 'OFF'
 : (st.vf6TeammateHpMode === 'BAR' ? 'BAR_ONLY' : 'BAR_PCT');

 var enBtn = document.getElementById('enemy-hp-mode-btn');
 if (enBtn) {
 var wantEnLbl = UNIFIED_HP_LABELS[st.vf6HpReadoutMode];
 if (enBtn.textContent !== wantEnLbl) enBtn.textContent = wantEnLbl;
 if (!enBtn.__v100Step10b4ModeBound) {
 enBtn.__v100Step10b4ModeBound = true;
 enBtn.addEventListener('click', function (ev) {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 var cur = normalizeUnifiedHpMode(st.vf6HpReadoutMode);
 var nxt = UNIFIED_HP_MODES[(UNIFIED_HP_MODES.indexOf(cur) + 1) % UNIFIED_HP_MODES.length];
 st.vf6HpReadoutMode = nxt;
 ss.save();
 enBtn.textContent = UNIFIED_HP_LABELS[nxt];
 }, true);
 }
 }

 var tmBtn = document.getElementById('v100-teammate-hp-format-btn');
 if (tmBtn) {
 var wantTmLbl = UNIFIED_HP_LABELS[st.vf6TeammateHpMode];
 if (tmBtn.textContent !== wantTmLbl) tmBtn.textContent = wantTmLbl;
 if (!tmBtn.__v100Step10b4ModeBound) {
 tmBtn.__v100Step10b4ModeBound = true;
 tmBtn.addEventListener('click', function (ev) {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 var cur = normalizeUnifiedHpMode(st.vf6TeammateHpMode);
 var nxt = UNIFIED_HP_MODES[(UNIFIED_HP_MODES.indexOf(cur) + 1) % UNIFIED_HP_MODES.length];
 st.vf6TeammateHpMode = nxt;
 st.vf6AllyOverheadMode = (nxt === 'NONE') ? 'OFF' : (nxt === 'BAR' ? 'BAR_ONLY' : 'BAR_PCT');
 ss.save();
 tmBtn.textContent = UNIFIED_HP_LABELS[nxt];
 }, true);
 }
 }

 /* Enforce Enemy 3D Overhead Plate Visibility:
 * - NONE: Hide all 3D enemy overhead plates!
 * - Also hide the 3D overhead plate on your currently locked target when the bottom-center Enemy Strip is active (zero center-screen clutter)! */
 var plateRoot = document.getElementById('v100-enemy-plates-root');
 if (plateRoot) {
 if (st.vf6HpReadoutMode === 'NONE') {
 plateRoot.style.display = 'none';
 } else {
 plateRoot.style.display = 'block';
 var plates = plateRoot.children;
 for (var i = 0; i < plates.length; i++) {
 var pl = plates[i];
 if (!pl || pl.style.display === 'none') continue;
 if (s10b.lockedEnemyId && pl.dataset.eid === s10b.lockedEnemyId) {
 pl.style.display = 'none';
 continue;
 }
 var pcSpan = pl.querySelector('.en-pct');
 if (pcSpan && st.vf6HpReadoutMode === 'BAR' && pcSpan.textContent !== '') {
 pcSpan.textContent = '';
 }
 var wPlate = resolveWorld();
 var enObj = (wPlate && Array.isArray(wPlate.enemies))
 ? wPlate.enemies.find(function (x) { return x && x.id === pl.dataset.eid; })
 : null;
 var tBadge = pl.querySelector('.v11b-plate-taunt');
 var tRemPlate = getEnemyTauntRemainingSec(enObj);
 if (tRemPlate > 0) {
 if (!tBadge) {
 tBadge = document.createElement('span');
 tBadge.className = 'v11b-plate-taunt';
 tBadge.style.cssText = 'margin-left:4px;padding:0 4px;border-radius:4px;font-size:8px;font-weight:900;background:rgba(153,27,27,0.95);border:1px solid #f87171;color:#fef2f2;';
 pl.appendChild(tBadge);
 }
 var wantPTxt = (tRemPlate < 1.8 ? 'TAUNT ' : 'TAUNTED ') + Math.max(1, Math.ceil(tRemPlate)) + 's';
 if (tBadge.textContent !== wantPTxt) tBadge.textContent = wantPTxt;
 tBadge.style.borderColor = tRemPlate < 1.8 ? '#fde047' : '#f87171';
 tBadge.style.display = 'inline-block';
 } else if (tBadge) {
 tBadge.style.display = 'none';
 }
 }
 }
 }

 /* Enforce Left Party List BAR mode (hide numeric text when BAR or NONE is selected) */
 var cleanParty = document.getElementById('v100-clean-party-list');
 if (cleanParty && (st.vf6TeammateHpMode === 'BAR' || st.vf6HpReadoutMode === 'BAR')) {
 var w = resolveWorld();
 var cards = cleanParty.children;
 for (var ci = 0; ci < cards.length; ci++) {
 var m = w && w.party && w.party[ci];
 if (!m) continue;
 var modeUse = m.isLocal ? st.vf6HpReadoutMode : st.vf6TeammateHpMode;
 if (modeUse === 'BAR') {
 var hpSpan = cards[ci].querySelector('.vp-hp');
 if (hpSpan && hpSpan.textContent !== '') hpSpan.textContent = '';
 }
 }
 }
 }

 /* ==========================================================================
 * 7. THICK BLACK-OUTLINED PERSONAL FCT (YOUR DAMAGE ONLY, TORSO ~1.05M)
 * ========================================================================== */
 function installPersonalTorsoFctFilter() {
 var Eng = root.LFGEngine;
 var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
 if (!CWP || CWP.__v100Step10bFctHooked) return;
 CWP.__v100Step10bFctHooked = true;

 /* Mark local-hero direct swing vs. skill windows so FCT knows 100% whether a hit came from YOU! */
 if (typeof CWP.performPrimaryAction === 'function') {
 var prevPrim = CWP.performPrimaryAction;
 CWP.performPrimaryAction = function (hero, isAuto) {
 var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
 var isLocalSwing = !!(h && h.isLocal);
 if (isLocalSwing) {
 s10b.localDamageWinUntilMs = Date.now() + 90;
 s10b.__inLocalSwingCall = true;
 }
 try {
 return prevPrim.apply(this, arguments);
 } finally {
 if (isLocalSwing) s10b.__inLocalSwingCall = false;
 }
 };
 }

 if (typeof CWP.castSkill === 'function') {
 var prevCast = CWP.castSkill;
 CWP.castSkill = function (hero, skillId, opts) {
 var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
 var isLocalCast = !!(h && h.isLocal);
 if (isLocalCast) {
 s10b.localSkillWinUntilMs = Date.now() + 260;
 s10b.localDamageWinUntilMs = Date.now() + 260;
 s10b.__inLocalSkillCall = true;
 }
 try {
 return prevCast.apply(this, arguments);
 } finally {
 if (isLocalCast) s10b.__inLocalSkillCall = false;
 }
 };
 }
 }

 function wrapWorldFctForPersonalPalette(w) {
 if (!w || !w.callbacks || w.callbacks.__v100Step10bPersonalFct) return;
 if (typeof w.callbacks.onFct !== 'function') return;
 w.callbacks.__v100Step10bPersonalFct = true;

 var downstreamOnFct = w.callbacks.onFct;
 w.callbacks.onFct = function (xOrEv, y, z, text, color, kind) {
 var isObj = !!(xOrEv && typeof xOrEv === 'object');
 var evText = String(isObj ? (xOrEv.text || '') : (text || ''));
 var evCol = String(isObj ? (xOrEv.color || '') : (color || '')).toLowerCase();
 var evKind = String(isObj ? (xOrEv.kind || '') : (kind || ''));
 var srcId = isObj ? (xOrEv.sourceId || xOrEv.attackerId || xOrEv.casterId || '') : '';
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 var localId = (lh && lh.id) || '';

 var isDialogue = evText.indexOf(': "') >= 0;
 var isHeal = (evKind.indexOf('HEAL') >= 0 || evText.charAt(0) === '+' || evCol === '#4ade80' || evCol === '#bbf7d0' || evCol === '#86efac');
 var isEnemyHitPlayer = (evKind === 'ENEMY_HIT_PLAYER' || evCol === '#ff3b30' || evCol === '#ef4444' || evCol === '#f87171' || evText.charAt(0) === '-');
 var isSystemCallout = /EXPOSED|TOPPLED|INTERRUPTED|EVADED|BLOCKED|XP|LEVEL/i.test(evText);

 /* Pure numeric (or numeric + '!') outgoing enemy damage check */
 var isOutgoingDamage = !isDialogue && !isHeal && !isEnemyHitPlayer && !isSystemCallout && /^\d[\d,]*!?$/.test(evText.trim());

 if (isOutgoingDamage && lh) {
 /* 1. Suppress ALL outgoing damage numbers dealt by AI companions! */
 if (srcId && localId && srcId !== localId) {
 return undefined;
 }
 var now = Date.now();
 var isDotTick = (evKind.indexOf('DOT') >= 0 || evKind.indexOf('STATUS') >= 0 || evKind.indexOf('BLEED') >= 0 || evKind.indexOf('BURN') >= 0 || evCol === '#ea580c' || evCol === '#c2410c');
 if (!srcId && !s10b.__inLocalSwingCall && !s10b.__inLocalSkillCall && now > s10b.localDamageWinUntilMs) {
 /* Check if an enemy near this popup actually has a DoT applied by localHero; otherwise it's an AI companion swing -> hide it! */
 var wx = isObj ? Number(xOrEv.x) : Number(xOrEv);
 var wz = isObj ? Number(xOrEv.z) : Number(z);
 var hasLocalDot = false;
 if (Array.isArray(w.enemies) && localId) {
 for (var ei = 0; ei < w.enemies.length; ei++) {
 var en = w.enemies[ei];
 if (!en || Math.hypot((en.x || 0) - (wx || 0), (en.z || 0) - (wz || 0)) > 4.2) continue;
 var stMap = en.statuses || en.abnormalStatuses || {};
 var sKeys = Object.keys(stMap);
 for (var sk = 0; sk < sKeys.length; sk++) {
 var sv = stMap[sKeys[sk]];
 if (sv && (!sv.sourceId || sv.sourceId === localId)) { hasLocalDot = true; break; }
 }
 if (hasLocalDot) break;
 }
 }
 if (!hasLocalDot) {
 return undefined; /* Suppress AI companion damage! */
 }
 isDotTick = true;
 }

 /* 2. Apply Your 4-Tier High-Contrast Color Palette & Lower Altitude to Torso (~1.05m)! */
 var isCrit = (evKind === 'PLAYER_CRIT' || evText.indexOf('!') >= 0);
 var isSkill = !isDotTick && (s10b.__inLocalSkillCall || now <= s10b.localSkillWinUntilMs || evKind.indexOf('SKILL') >= 0);

 var finalColor = '#ffffff'; /* Basic Swings = Crisp Pure White */
 var cssTag = 'v100-fct-swing';
 var finalText = evText.trim();

 if (isCrit) {
 finalColor = '#fde047'; /* Criticals = Bright Golden Yellow + ! */
 cssTag = 'v100-fct-crit';
 if (finalText.indexOf('!') === -1) finalText += '!';
 } else if (isDotTick) {
 finalColor = '#ea580c'; /* DoTs = Deep Burnt Amber-Orange (11.6px) */
 cssTag = 'v100-fct-dot';
 } else if (isSkill) {
 finalColor = '#fdba74'; /* Direct Skills = Light Solar Orange */
 cssTag = 'v100-fct-skill';
 }

 var torsoY = 1.04;
 var res;
 if (isObj) {
 var nextObj = Object.assign({}, xOrEv, {
 y: torsoY,
 text: finalText,
 color: finalColor,
 kind: isCrit ? 'PLAYER_CRIT' : 'PLAYER_NORMAL'
 });
 res = downstreamOnFct.call(this, nextObj, y, z, finalText, finalColor, nextObj.kind);
 } else {
 res = downstreamOnFct.call(this, xOrEv, torsoY, z, finalText, finalColor, kind);
 }

 if (typeof document !== 'undefined') {
 var layer = document.getElementById('fct-layer');
 var lastEl = layer && layer.lastElementChild;
 if (lastEl) {
 lastEl.classList.remove('v100-fct-swing', 'v100-fct-skill', 'v100-fct-dot', 'v100-fct-crit');
 lastEl.classList.add(cssTag);
 lastEl.style.color = finalColor;
 }
 }
 return res;
 }

 return downstreamOnFct.apply(this, arguments);
 };
 }

 /* ==========================================================================
 * 8. STRICT DARK-CRIMSON = ENEMY ONLY FLOOR RINGS & 3D LOCK RETICLE
 * ========================================================================== */
 function enforceStrictRedIsEnemyOnlyInScene(THREE, scene, camera) {
 if (!THREE || !scene) return;
 var w = resolveWorld();

 /* 8A. Recolor any friendly Tank/Vanguard red floor ring in LFG_V086_RoleGroundRings to Cool Steel-Azure (#38bdf8)! */
 for (var i = 0; i < scene.children.length; i++) {
 var grp = scene.children[i];
 if (!grp) continue;

 if (grp.name === 'LFG_V086_RoleGroundRings' && Array.isArray(grp.children)) {
 for (var ri = 0; ri < grp.children.length; ri++) {
 var rMesh = grp.children[ri];
 var mat = rMesh && rMesh.material;
 if (mat && mat.color) {
 /* If r > 0.65 and g < 0.38 (any shade of red/coral on a friendly role ring), shift to Steel-Azure! */
 if (mat.color.r > 0.62 && mat.color.g < 0.40 && mat.color.b < 0.45) {
 mat.color.setHex(0x38bdf8);
 }
 if (mat.opacity > 0.22) mat.opacity = 0.18;
 }
 }
 }

 /* 8B. Recolor Enemy Threat Rings: Locked Target = Deep Molten Amber-Gold (#d97706), Other Enemies = Dark Blood-Crimson (#881313) */
 if (grp.name === 'LFG_V100_EnemyThreatRings' && Array.isArray(grp.children)) {
 for (var ei = 0; ei < grp.children.length; ei++) {
 var eRing = grp.children[ei];
 if (!eRing || !eRing.visible || !eRing.material || !eRing.material.color) continue;
 var hex = eRing.material.color.getHex();
 if (hex === 0xfacc15 || hex === 0xfde047 || hex === 0xd97706) {
 eRing.material.color.setHex(0xd97706); /* Darker Molten Amber-Gold! */
 eRing.material.opacity = 0.90;
 } else {
 eRing.material.color.setHex(0x881313); /* Deep Dark Blood-Crimson! */
 eRing.material.opacity = 0.62;
 }
 }
 }

 /* 8C. Ensure all 3D Enemy Ground Telegraphs (cones, circles, donuts) render in Dark Blood-Crimson (#7f1d1d / #991b1b)! */
 if (grp.name && (grp.name.indexOf('Telegraph') >= 0 || grp.name.indexOf('telegraph') >= 0)) {
 grp.traverse(function (node) {
 if (!node || !node.isMesh || !node.material || !node.material.color) return;
 var c = node.material.color;
 /* Preserve green safe-eye inner ring while darkening red danger fills to deep blood-crimson */
 if (c.r > 0.60 && c.g < 0.38) {
 c.setHex(node.material.opacity > 0.55 ? 0xb91c1c : 0x7f1d1d);
 }
 });
 }
 }

 /* 8D. Project Deep Amber-Gold Target Lock Diamond onto Active Locked Enemy Torso */
 if (s10b.targetReticleEl && (!w || (!w.inCombat && !w.isSparring && !w.hardLockedEnemyId) || isStartMenuOpen() || !s10b.lockedEnemyId)) {
 s10b.targetReticleEl.style.display = 'none';
 } else if (s10b.targetReticleEl && camera && w && !isStartMenuOpen() && s10b.lockedEnemyId && Array.isArray(w.enemies)) {
 var tgt = null;
 for (var ti = 0; ti < w.enemies.length; ti++) {
 if (w.enemies[ti] && w.enemies[ti].id === s10b.lockedEnemyId && w.enemies[ti].hp > 0) {
 tgt = w.enemies[ti];
 break;
 }
 }
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (tgt && lh && Math.hypot((tgt.x || 0) - (lh.x || 0), (tgt.z || 0) - (lh.z || 0)) <= 28.5) {
 var OW = root.LFGOpenWorld;
 var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
 var gy = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, tgt.x || 0, tgt.z || 0) : 0;
 if (!s10b.reticleProjVec) s10b.reticleProjVec = new THREE.Vector3();
 s10b.reticleProjVec.set(tgt.x || 0, gy + (tgt.isBoss ? 1.38 : 1.05), tgt.z || 0).project(camera);
 if (s10b.reticleProjVec.z >= -1.0 && s10b.reticleProjVec.z <= 1.0) {
 var sx = (s10b.reticleProjVec.x * 0.5 + 0.5) * root.innerWidth;
 var sy = (-s10b.reticleProjVec.y * 0.5 + 0.5) * root.innerHeight;
 s10b.targetReticleEl.style.display = 'block';
 s10b.targetReticleEl.style.left = sx.toFixed(1) + 'px';
 s10b.targetReticleEl.style.top = sy.toFixed(1) + 'px';
 } else {
 s10b.targetReticleEl.style.display = 'none';
 }
 } else {
 s10b.targetReticleEl.style.display = 'none';
 }
 }
 }

 /* ==========================================================================
 * 9. UNMISTAKABLE "LOCKED + RECOMMENDED ZONE" HERALDIC BANNER & 3D GATE SEALS
 * ========================================================================== */
 function triggerHeraldicLockBanner(headline, subline) {
 ensureCompactBottomCombatDom();
 var hlb = document.getElementById('v100-heraldic-lock-banner');
 var tEl = document.getElementById('v100-hlb-title');
 var sEl = document.getElementById('v100-hlb-sub');
 if (!hlb || !tEl || !sEl) return;
 tEl.innerHTML = '&#128274; ' + esc(headline);
 sEl.textContent = subline;
 hlb.classList.add('active');
 s10b.lockBannerHideAtMs = Date.now() + 5200;
 }

 function installLockedGateBannerAnd3dSeals() {
 /* Intercept #combat-toast writes containing LOCKED so our bold Heraldic Lock Banner + Recommended Zone Hint pops! */
 if (typeof document !== 'undefined') {
 var toast = document.getElementById('combat-toast');
 if (toast && !toast.__v100LockBannerObserver && typeof MutationObserver !== 'undefined') {
 toast.__v100LockBannerObserver = true;
 var obs = new MutationObserver(function () {
 var txt = String(toast.textContent || '');
 if (txt.indexOf('LOCKED') >= 0) {
 var ss = resolveSaveStore();
 var cid = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
 var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : { level: 1 };
 var hLv = Math.max(1, Number(cp && cp.level) || 1);
 var cleanHead = txt.split('--')[0].replace(/^\[|\]$/g, '').trim();
 triggerHeraldicLockBanner(
 cleanHead,
 'Your Hero is Lv. ' + hLv + ' -- Recommended Now: ' + getRecommendedZoneForHeroLevel(hLv)
 );
 }
 });
 obs.observe(toast, { childList: true, characterData: true, subtree: true });
 }
 }
 }

 function sync3dBorderGateLockSeals(THREE, scene) {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 var OW = root.LFGOpenWorld;
 if (!THREE || !scene || !w || w.zone !== 'CAMP' || !ss || !ss.profile || !OW || !OW.REGION_SPECS) return;

 var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
 var cid = ss.profile.activeClassId || 'ironclad_vanguard';
 var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
 var heroLv = Math.max(1, Number(cp && cp.level) || 1);
 var sig = regId + ':' + heroLv;
 if (s10b.gateLockSealsRegion === sig) return;

 var worldMgr = OW.state && OW.state.worldMgr;
 var wg = worldMgr && worldMgr.lastWorldGroup;
 if (!wg) return;
 s10b.gateLockSealsRegion = sig;

 var oldGrp = wg.getObjectByName('LFG_V100_BorderGateLockSeals');
 if (oldGrp) wg.remove(oldGrp);

 var spec = OW.REGION_SPECS[regId];
 if (!spec || !spec.gates) return;

 var sealGrp = new THREE.Group();
 sealGrp.name = 'LFG_V100_BorderGateLockSeals';
 var gKeys = Object.keys(spec.gates);

 for (var i = 0; i < gKeys.length; i++) {
 var gDef = spec.gates[gKeys[i]];
 var destSpec = OW.REGION_SPECS[gDef.toRegion];
 var reqLv = (destSpec && destSpec.levelBand && destSpec.levelBand[0]) || 1;
 if (reqLv <= 1 || heroLv >= reqLv) continue;

 /* Render Crimson-Amber Barrier Lattice & Lock Medallion inside under-leveled 3D Border Gateways! */
 var gy = OW.getTerrainHeight ? OW.getTerrainHeight(regId, gDef.x, gDef.z) : 0;
 var node = new THREE.Group();
 node.position.set(gDef.x, gy, gDef.z);
 node.rotation.y = gDef.rotY || 0;

 var veil = new THREE.Mesh(
 new THREE.PlaneGeometry(6.8, 7.5),
 new THREE.MeshBasicMaterial({ color: 0x991b1b, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false })
 );
 veil.position.set(0, 3.85, 0);

 var cv = document.createElement('canvas');
 cv.width = 256; cv.height = 96;
 var g = cv.getContext('2d');
 g.fillStyle = 'rgba(28, 6, 10, 0.94)';
 g.fillRect(4, 4, 248, 88);
 g.strokeStyle = '#ef4444';
 g.lineWidth = 4;
 g.strokeRect(6, 6, 244, 84);
 g.fillStyle = '#fecaca';
 g.font = 'bold 22px Georgia, serif';
 g.textAlign = 'center';
 g.fillText('GATE LOCKED (LV.' + reqLv + '+)', 128, 42);
 g.fillStyle = '#fde047';
 g.font = 'bold 15px sans-serif';
 g.fillText('Current Hero: Lv.' + heroLv, 128, 70);
 var tex = new THREE.CanvasTexture(cv);

 var plaque = new THREE.Mesh(
 new THREE.PlaneGeometry(5.6, 2.1),
 new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide })
 );
 plaque.position.set(0, 4.2, 0.25);
 var plaqueBack = plaque.clone();
 plaqueBack.position.z = -0.25;
 plaqueBack.rotation.y = Math.PI;

 node.add(veil); /* STEP 12A: Removed duplicate 3D text plaque so Heraldic Lock Banner is the single clean warning! */
 sealGrp.add(node);
 }
 wg.add(sealGrp);
 }

 /* ==========================================================================
 * 10. BOOT & HOOK RENDER / WORLD LOOPS
 * ========================================================================== */
 
/* ==========================================================================
 * 9B. LIVE SUB-ZONE LOCATION PLATE & FOLDABLE PHONE / TABLET HARDENING
 * ========================================================================== */
 var REGION_SUBZONE_CATALOG = {
 REG_01_ASHENHOLD_BASIN: {
 regionTitle: 'Ashenhold Basin',
 capitalTitle: 'Ashenhold Sanctuary Courtyard',
 bridgeTitle: 'South Stone River Bridge',
 zones: [
 { name: 'Briar-Road Outskirts Trail', x: 3, z: 48, r: 22 },
 { name: 'Silverwood Bough Canopy', x: -38, z: 44, r: 34 },
 { name: 'Sluice-Watch Floodgate', x: 46, z: 32, r: 32 },
 { name: 'Bell-Crypt Barrows', x: 52, z: -38, r: 34 },
 { name: 'Gargant Wasteland Ridge', x: -62, z: -24, r: 34 }
 ],
 wildTitle: 'Ashenhold Heartland Roads'
 },
 REG_02_QADIRAN_GLASS_WASTES: {
 regionTitle: 'Qadiran Glass Wastes',
 capitalTitle: 'Qadira Sun-Spire Bazaar',
 bridgeTitle: 'Qanat Oasis Causeway',
 zones: [
 { name: 'Smoked-Copper Caravan Trail', x: 4, z: 48, r: 24 },
 { name: 'Saffron Oasis Palms', x: -42, z: 42, r: 34 },
 { name: 'Liquid-Glass Kiln Dunes', x: 48, z: -34, r: 36 },
 { name: 'Cinder-Colossus Crater', x: -62, z: -24, r: 34 }
 ],
 wildTitle: 'Lazari Glass-Sand Wastes'
 },
 REG_03_STEPPE_SALT_HIGHLANDS: {
 regionTitle: 'Steppe & Salt Highlands',
 capitalTitle: 'Kurgan Ring Great-Lodge',
 bridgeTitle: 'Halite Wind-Span Bridge',
 zones: [
 { name: 'Outrider Salt-Track', x: 4, z: 48, r: 24 },
 { name: 'Ward-Salt Standing Stones', x: -44, z: 40, r: 34 },
 { name: 'Fulgurite Lightning Crags', x: 50, z: -36, r: 36 },
 { name: 'Thunder-Crag Overlook', x: -62, z: -24, r: 34 }
 ],
 wildTitle: 'Kurgan Wind-Swept Steppe'
 },
 REG_04_REED_FEN_LOWLANDS: {
 regionTitle: 'Reed-Fen Lowlands',
 capitalTitle: 'Reedhaven Canal Ziggurat',
 bridgeTitle: 'Lantern-Canal Stone Span',
 zones: [
 { name: 'Bog-Lantern Causeway', x: 4, z: 48, r: 24 },
 { name: 'Bioluminescent Spore-Mire', x: -44, z: 42, r: 34 },
 { name: 'Songsmith Iron Foundry Ruins', x: 50, z: -36, r: 36 },
 { name: 'Sunken Fen Matron Hollow', x: -62, z: -24, r: 34 }
 ],
 wildTitle: 'Reed-Fen Living Marshlands'
 },
 REG_05_FJORD_SUN_PASS: {
 regionTitle: 'Fjord & Sun-Pass',
 capitalTitle: 'Frostbridge Basalt Keep',
 bridgeTitle: 'Frostbridge Glacier Span',
 zones: [
 { name: 'Pale-Pass Snow Trail', x: 4, z: 48, r: 24 },
 { name: 'Rime-Crystal Pine Bluff', x: -44, z: 42, r: 34 },
 { name: 'Shattered Sky-Anchor Cliffs', x: 50, z: -36, r: 36 },
 { name: 'Jotun-Guard Ice Ridge', x: -62, z: -24, r: 34 }
 ],
 wildTitle: 'Sun-Pass Glacial Highlands'
 },
 REG_06_TIDAL_HARBOR_REACH: {
 regionTitle: 'Tidal Harbor Reach',
 capitalTitle: 'Thalassa Sea-Wall Harbor',
 bridgeTitle: 'Admiralty Harbor Pier-Bridge',
 zones: [
 { name: 'Whitewashed Cliff Walk', x: 4, z: 48, r: 24 },
 { name: 'Turquoise Reef Cove', x: -44, z: 42, r: 34 },
 { name: 'Sea-Bell Wreckage Shoals', x: 50, z: -36, r: 36 },
 { name: 'Corsair-Captain Promontory', x: -62, z: -24, r: 34 }
 ],
 wildTitle: 'Thalassa Coastal Reach'
 }
 };

 function resolveHeroSubZoneLabel(w, ss) {
 if (!w) return { region: 'Six Lands', landmark: 'Ashenhold Sanctuary' };
 var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
 var cat = REGION_SUBZONE_CATALOG[regId] || REGION_SUBZONE_CATALOG.REG_01_ASHENHOLD_BASIN;

 if (w.zone === 'HOME') {
 var E18 = root.LFGEstates18;
 var spec = (E18 && E18.getActiveEstateSpec) ? E18.getActiveEstateSpec(w, ss) : null;
 return {
 region: (spec ? (spec.cityName + ' ' + spec.tierLabel) : (cat.regionTitle + ' Estate')),
 landmark: spec ? spec.name : 'Private 3D City Estate'
 };
 }
 if (w.zone === 'DUNGEON') {
 var instRaw = String(w.currentInstanceId || 'D-01');
 var GS52 = root.LFGGearSets52;
 var cleanInst = (GS52 && GS52.CLEAN_PLACE_NAMES && GS52.CLEAN_PLACE_NAMES[instRaw.toUpperCase()]) ||
 (GS52 && GS52.scrubRawInstanceCodes ? GS52.scrubRawInstanceCodes(instRaw) : instRaw);
 var isTrial = /^GT/i.test(instRaw);
 var isCave = /^C[-_]/i.test(instRaw);
 return {
 region: isTrial ? '8-Hero Weekly Grand Trial' : (isCave ? (cat.regionTitle + ' Cave Delve') : (cat.regionTitle + ' Dungeon')),
 landmark: cleanInst || 'The Sunken Reliquary'
 };
 }

 var lh = w.getLocalHero ? w.getLocalHero() : null;
 var hx = lh ? (Number(lh.x) || 0) : 0;
 var hz = lh ? (Number(lh.z) || 0) : 0;
 var distCenter = Math.hypot(hx, hz);

 if (distCenter <= 24.8) {
 return { region: cat.regionTitle + ' (Safe Hub)', landmark: cat.capitalTitle };
 }
 if (Math.abs(hx) <= 5.8 && hz >= 24.2 && hz <= 34.8) {
 return { region: cat.regionTitle, landmark: cat.bridgeTitle };
 }
 var OW = root.LFGOpenWorld;
 var rSpec = OW && OW.REGION_SPECS && OW.REGION_SPECS[regId];
 if (rSpec && Array.isArray(rSpec.worldEntrances)) {
 for (var i = 0; i < rSpec.worldEntrances.length; i++) {
 var ent = rSpec.worldEntrances[i];
 if (ent && Math.hypot(hx - (ent.x || 0), hz - (ent.z || 0)) <= 13.5) {
 var GS = root.LFGGearSets52;
 var cName = (GS && GS.scrubRawInstanceCodes) ? GS.scrubRawInstanceCodes(ent.name || 'Entrance') : (ent.name || 'Entrance');
 return { region: cat.regionTitle + ' Threshold', landmark: cName };
 }
 }
 }
 for (var zi = 0; zi < cat.zones.length; zi++) {
 var zn = cat.zones[zi];
 if (Math.hypot(hx - zn.x, hz - zn.z) <= zn.r) {
 return { region: cat.regionTitle, landmark: zn.name };
 }
 }
 return { region: cat.regionTitle, landmark: cat.wildTitle };
 }

 function syncSubZoneLocationPlateAndFoldableGuard() {
 if (typeof document === 'undefined') return;

 /* Foldable 4:3 / 3:4 Guard: Auto-dismiss #orientation-guard whenever height/width <= 1.18! */
 var og = document.getElementById('orientation-guard');
 if (og) {
 var vw = Math.max(1, Number(root.innerWidth) || 1);
 var vh = Math.max(1, Number(root.innerHeight) || 1);
 if ((vh / vw) <= 1.18 && og.style.display !== 'none') {
 og.style.display = 'none';
 }
 }

 var plate = document.getElementById('v11b-subzone-location-plate');
 if (!plate && document.body) {
 plate = document.createElement('div');
 plate.id = 'v11b-subzone-location-plate';
 plate.innerHTML =
 '<span id="v11b-sz-region">Ashenhold Basin</span>' +
 '<span id="v11b-sz-landmark">Ashenhold Sanctuary Courtyard</span>';
 document.body.appendChild(plate);
 }
 if (!plate) return;

 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || isStartMenuOpen()) {
 plate.classList.remove('active');
 return;
 }
 plate.classList.add('active');
 var loc = resolveHeroSubZoneLabel(w, ss);
 var rEl = document.getElementById('v11b-sz-region');
 var lEl = document.getElementById('v11b-sz-landmark');
 if (rEl && rEl.textContent !== loc.region) rEl.textContent = loc.region;
 if (lEl && lEl.textContent !== loc.landmark) lEl.textContent = loc.landmark;
 }

 function installFoldableVisualViewportResizeSync() {
 if (!root || root.__v11bFoldableResizeBound) return;
 root.__v11bFoldableResizeBound = true;
 var onFoldChange = function () {
 syncSubZoneLocationPlateAndFoldableGuard();
 try {
 if (typeof Event === 'function' && typeof root.dispatchEvent === 'function') {
 root.dispatchEvent(new Event('resize'));
 }
 } catch (_) {}
 };
 if (root.visualViewport && typeof root.visualViewport.addEventListener === 'function') {
 root.visualViewport.addEventListener('resize', function () {
 setTimeout(onFoldChange, 40);
 });
 }
 if (typeof root.addEventListener === 'function') {
 root.addEventListener('orientationchange', function () {
 setTimeout(onFoldChange, 80);
 });
 }
 }

 function bootStep10bCombatHud() {
 installFoldableVisualViewportResizeSync();
 syncSubZoneLocationPlateAndFoldableGuard();
 injectStep10bStyles();
 installPersonalTorsoFctFilter();
 install3dEnemyTapAndDoubleTapSwitch();
 installLockedGateBannerAnd3dSeals();
 upgradeCloseButtonsAndModalTouchIsolation();

 var WorldMod = root.LFGWorld;
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (GWM && GWM.prototype && !GWM.prototype.__v100Step10bRenderHooked) {
 GWM.prototype.__v100Step10bRenderHooked = true;
 var prevRender = GWM.prototype.renderFrame;
 var lastDomTick = 0;

 GWM.prototype.renderFrame = function (scene, camera) {
 s10b.scene = scene;
 s10b.camera = camera;
 var w = resolveWorld();
 if (w) wrapWorldFctForPersonalPalette(w);

 var out = prevRender.apply(this, arguments);

 var T = this.THREE || root.THREE;
 var now = Date.now();
 var scChildCnt = (scene && scene.children) ? scene.children.length : 0;
 if (now - (s10b.lastSceneColorTick || 0) >= 320 || scChildCnt !== (s10b.lastSceneChildCnt || -1)) {
 s10b.lastSceneColorTick = now;
 s10b.lastSceneChildCnt = scChildCnt;
 enforceStrictRedIsEnemyOnlyInScene(T, scene, camera);
 }

 if (now - lastDomTick >= 65) {
 lastDomTick = now;
 syncInlineVitalsAndBottomTargetStrip();
 syncSubZoneLocationPlateAndFoldableGuard();
 syncSmartMinimapCombatMemory();
 syncUnified4ModeHealthTogglesAndPlates();
 }
 if (now - (s10b.lastSlowModalSealTick || 0) >= 450) {
 s10b.lastSlowModalSealTick = now;
 upgradeCloseButtonsAndModalTouchIsolation();
 sync3dBorderGateLockSeals(T, scene);
 }
 return out;
 };
 }
 }

 root.LFGHudCombat10B = {
 version: '1.4.0-STEP14',
 getEnemyTauntRemainingSec: getEnemyTauntRemainingSec,
 UNIFIED_HP_MODES: UNIFIED_HP_MODES,
 UNIFIED_HP_LABELS: UNIFIED_HP_LABELS,
 state: s10b,
 normalizeUnifiedHpMode: normalizeUnifiedHpMode,
 formatUnifiedHpText: formatUnifiedHpText,
 resolveUntilDeathLockedEnemy: resolveUntilDeathLockedEnemy,
 installAuthoritativeVitalsAndAtkSetterGuards: installAuthoritativeVitalsAndAtkSetterGuards,
 syncLeftPartyBannerHealFocusDom: syncLeftPartyBannerHealFocusDom,
 syncInlineVitalsAndBottomTargetStrip: syncInlineVitalsAndBottomTargetStrip,
 syncSmartMinimapCombatMemory: syncSmartMinimapCombatMemory,
 triggerHeraldicLockBanner: triggerHeraldicLockBanner,
 isEnemyActivelyTaunted: isEnemyActivelyTaunted,
 resolveHeroSubZoneLabel: resolveHeroSubZoneLabel,
 syncSubZoneLocationPlateAndFoldableGuard: syncSubZoneLocationPlateAndFoldableGuard
 };

 installPersonalTorsoFctFilter();
 if (typeof document !== 'undefined') {
 if (document.readyState === 'loading') {
 root.addEventListener('DOMContentLoaded', function () {
 setTimeout(bootStep10bCombatHud, 85);
 });
 } else {
 setTimeout(bootStep10bCombatHud, 85);
 }
 }
})(typeof window !== 'undefined' ? window : globalThis);
