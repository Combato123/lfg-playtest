/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 OPEN BETA UI & TOME POLISH (?v=236):
 * UNIFIED ADVENTURER'S TOME & 6-TAB SETTINGS REDESIGN, 8-WEAPON / 5-ARMOR
 * DISTINCT ITEM ARTWORK, 6-REGION MONSTER BESTIARY, MAP FOG-OF-WAR LOCKS,
 * LV.50 VETERAN GATE, 25% CHEST LOOT, DUNGEONS/TRIALS CLEANUP, COMPACT GEAR/TOME, ARTISAN SHOPS & PWA ?v=236 SYNC
 * File: lfg_tome_ui_v100.js
 * Architecture: Crash-Safe Modular Overlay (PB-GAME-POLISH-001, DEC-007, DEC-120..124)
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_TOME_UI_V100_APPLIED__) return;
 root.__LFG_TOME_UI_V100_APPLIED__ = true;

 var s11c = {
 world: null,
 saveStore: null,
 iconCache: {},
 bestiaryRegionFilter: 'ALL',
 lv50AnnouncedClasses: {},
 lastGearArtSig: '',
 lastInspArtKey: ''
 };

 var REGION_UNLOCK_LVS = {
 REG_01_ASHENHOLD_BASIN: 1,
 REG_02_QADIRAN_GLASS_WASTES: 10,
 REG_03_STEPPE_SALT_HIGHLANDS: 16,
 REG_04_REED_FEN_LOWLANDS: 20,
 REG_05_FJORD_SUN_PASS: 30,
 REG_06_TIDAL_HARBOR_REACH: 36
 };

 var CONTINENT_COORDS = {
 REG_01_ASHENHOLD_BASIN: { x: 482, y: 318, short: 'Ashenhold Basin', city: 'Ashenhold' },
 REG_02_QADIRAN_GLASS_WASTES: { x: 804, y: 454, short: 'Qadiran Glass Wastes', city: 'Qadira' },
 REG_03_STEPPE_SALT_HIGHLANDS: { x: 748, y: 214, short: 'Steppe Highlands', city: 'Kurgan Ring' },
 REG_04_REED_FEN_LOWLANDS: { x: 508, y: 506, short: 'Reed-Fen Lowlands', city: 'Reedhaven' },
 REG_05_FJORD_SUN_PASS: { x: 416, y: 124, short: 'Fjord & Sun-Pass', city: 'Frostbridge' },
 REG_06_TIDAL_HARBOR_REACH: { x: 206, y: 412, short: 'Tidal Harbor Reach', city: 'Thalassa' }
 };

 /* Full 6-Region Overland, Field-Boss, Dungeon & Grand Trial Monster Bestiary Catalog */
 var FULL_BESTIARY_ROSTER = [
 /* Region 1: Ashenhold Basin (Lv. 1-14) */
 { id: 'bst_r1_scav', name: 'Briar-Road Scavenger', reg: 'REG_01_ASHENHOLD_BASIN', regName: 'Ashenhold Basin', tier: 'Overland Pack', lv: '1-14', lore: 'Outskirts highwaymen scavenging Bell-Iron scraps south of the Stone Bridge.' },
 { id: 'bst_r1_hound', name: 'Ashenhold Feral Hound', reg: 'REG_01_ASHENHOLD_BASIN', regName: 'Ashenhold Basin', tier: 'Overland Pack', lv: '1-14', lore: 'Pack-hunting hounds stalking the Silverwood canopy trails.' },
 { id: 'bst_r1_cult', name: 'Pale-Choir Outrider', reg: 'REG_01_ASHENHOLD_BASIN', regName: 'Ashenhold Basin', tier: 'Overland Pack', lv: '2-14', lore: 'Ranged bell-zealots lobbing cinder hexes from barrow ridges.' },
 { id: 'bst_r1_garg', name: 'Gargant Road-Warden', reg: 'REG_01_ASHENHOLD_BASIN', regName: 'Ashenhold Basin', tier: 'Field Boss', lv: '8-14', lore: 'Towering iron-chained brute guarding the western wasteland ridge.' },
 { id: 'bst_d01_mal', name: 'Arch-Prelate Malakor', reg: 'REG_01_ASHENHOLD_BASIN', regName: 'Ashenhold Basin', tier: 'Dungeon Boss', lv: '5+', lore: 'Sunken Reliquary final boss wielding resonant First-Bell shockwaves.' },

 /* Region 2: Qadiran Glass Wastes (Lv. 10-20) */
 { id: 'bst_r2_stalk', name: 'Glass-Waste Dune Stalker', reg: 'REG_02_QADIRAN_GLASS_WASTES', regName: 'Qadiran Glass Wastes', tier: 'Overland Pack', lv: '10-20', lore: 'Swift desert predators ambushing Smoked-Copper caravans.' },
 { id: 'bst_r2_raid', name: 'Lazari Cinder Raider', reg: 'REG_02_QADIRAN_GLASS_WASTES', regName: 'Qadiran Glass Wastes', tier: 'Overland Pack', lv: '10-20', lore: 'Solar-forged raiders wielding superheated copper blades.' },
 { id: 'bst_r2_zeal', name: 'Smoked-Copper Zealot', reg: 'REG_02_QADIRAN_GLASS_WASTES', regName: 'Qadiran Glass Wastes', tier: 'Overland Pack', lv: '12-20', lore: 'Kiln-wardens channeling Qadiran solar pyres.' },
 { id: 'bst_r2_jabir', name: 'Jabir Cinder-Colossus', reg: 'REG_02_QADIRAN_GLASS_WASTES', regName: 'Qadiran Glass Wastes', tier: 'Field Boss', lv: '16-20', lore: 'Molten glass colossus roaming the western kiln craters.' },
 { id: 'bst_gt02_shah',name: 'Shahir al-Laza, Sun-Sovereign', reg: 'REG_02_QADIRAN_GLASS_WASTES', regName: 'Qadiran Glass Wastes', tier: 'Grand Trial', lv: '50', lore: '8-Hero Solar Astrolabe Spire pinnacle raid sovereign.' },

 /* Region 3: Steppe & Salt Highlands (Lv. 16-28) */
 { id: 'bst_r3_wolf', name: 'Kurgan Storm-Wolf', reg: 'REG_03_STEPPE_SALT_HIGHLANDS', regName: 'Steppe Highlands', tier: 'Overland Pack', lv: '16-28', lore: 'Static-furred highland wolves coursing across the halite flats.' },
 { id: 'bst_r3_mar', name: 'Salt-Crag Marauder', reg: 'REG_03_STEPPE_SALT_HIGHLANDS', regName: 'Steppe Highlands', tier: 'Overland Pack', lv: '16-28', lore: 'Heavy-shielded ridge warriors hardened by salt gales.' },
 { id: 'bst_r3_sky', name: 'Fulgurite Sky-Caller', reg: 'REG_03_STEPPE_SALT_HIGHLANDS', regName: 'Steppe Highlands', tier: 'Overland Pack', lv: '18-28', lore: 'Storm shamans calling lightning lances down onto crag passes.' },
 { id: 'bst_r3_chief', name: 'Thunder-Crag Chieftain', reg: 'REG_03_STEPPE_SALT_HIGHLANDS', regName: 'Steppe Highlands', tier: 'Field Boss', lv: '24-28', lore: 'Warlord of the fulgurite monoliths armed with earthshatter slams.' },
 { id: 'bst_d04_orin', name: 'Khagan Orin Storm-Bearer', reg: 'REG_03_STEPPE_SALT_HIGHLANDS', regName: 'Steppe Highlands', tier: 'Dungeon Boss', lv: '24+', lore: 'Sovereign of Fulgurite Crag Keep commanding twin tempest rings.' },

 /* Region 4: Reed-Fen Lowlands (Lv. 20-34) */
 { id: 'bst_r4_lurk', name: 'Mire-Fen Bog Lurker', reg: 'REG_04_REED_FEN_LOWLANDS', regName: 'Reed-Fen Lowlands', tier: 'Overland Pack', lv: '20-34', lore: 'Amphibious marsh stalkers emerging from bioluminescent canals.' },
 { id: 'bst_r4_husk', name: 'Rusted Automaton Husk', reg: 'REG_04_REED_FEN_LOWLANDS', regName: 'Reed-Fen Lowlands', tier: 'Overland Pack', lv: '22-34', lore: 'Living-iron Songsmith constructs patrolling sunken foundry ruins.' },
 { id: 'bst_r4_witch', name: 'Briar-Spore Witch', reg: 'REG_04_REED_FEN_LOWLANDS', regName: 'Reed-Fen Lowlands', tier: 'Overland Pack', lv: '22-34', lore: 'Venom-weaving mystics of the deep spore-mire.' },
 { id: 'bst_r4_matron',name: 'Matron of the Sunken Fen', reg: 'REG_04_REED_FEN_LOWLANDS', regName: 'Reed-Fen Lowlands', tier: 'Field Boss', lv: '30-34', lore: 'Ancient marsh matriarch commanding toxic spore rings.' },
 { id: 'bst_d06_urad', name: 'Forgemaster Urad-Silt', reg: 'REG_04_REED_FEN_LOWLANDS', regName: 'Reed-Fen Lowlands', tier: 'Dungeon Boss', lv: '28+', lore: 'Master of the Songsmith Iron Ziggurat furnace core.' },

 /* Region 5: Fjord & Sun-Pass (Lv. 30-42) */
 { id: 'bst_r5_fang', name: 'Frostbridge White-Fang', reg: 'REG_05_FJORD_SUN_PASS', regName: 'Fjord & Sun-Pass', tier: 'Overland Pack', lv: '30-42', lore: 'Glacial apex wolves hunting along the Pale-Pass snow drifts.' },
 { id: 'bst_r5_reav', name: 'Glacial Rime-Reaver', reg: 'REG_05_FJORD_SUN_PASS', regName: 'Fjord & Sun-Pass', tier: 'Overland Pack', lv: '32-42', lore: 'Rime-steel berserkers cleaving through basalt watchposts.' },
 { id: 'bst_r5_cryo', name: 'Pale-Pass Cryomancer', reg: 'REG_05_FJORD_SUN_PASS', regName: 'Fjord & Sun-Pass', tier: 'Overland Pack', lv: '32-42', lore: 'Ice-callers freezing sky-anchor cliff approaches.' },
 { id: 'bst_r5_hrim', name: 'Jotun-Guard Hrim-Breaker', reg: 'REG_05_FJORD_SUN_PASS', regName: 'Fjord & Sun-Pass', tier: 'Field Boss', lv: '38-42', lore: 'Colossal glacier guardian shattering rime-ridge passes.' },
 { id: 'bst_gt03_voss',name: 'Jotun-Voss the Rime-Titan', reg: 'REG_05_FJORD_SUN_PASS', regName: 'Fjord & Sun-Pass', tier: 'Grand Trial', lv: '50', lore: '8-Hero Rime-Titan Bastion pinnacle raid colossus.' },

 /* Region 6: Tidal Harbor Reach (Lv. 36-50) */
 { id: 'bst_r6_cors', name: 'Abyssal Reef-Corsair', reg: 'REG_06_TIDAL_HARBOR_REACH', regName: 'Tidal Harbor Reach', tier: 'Overland Pack', lv: '36-50', lore: 'Barnacle-armored raiders boarding Thalassa cliff walks.' },
 { id: 'bst_r6_spine', name: 'Tide-Pool Spine-Hound', reg: 'REG_06_TIDAL_HARBOR_REACH', regName: 'Tidal Harbor Reach', tier: 'Overland Pack', lv: '36-50', lore: 'Venom-spined coastal beasts prowling turquoise coves.' },
 { id: 'bst_r6_siren', name: 'Sea-Bell Siren Acolyte', reg: 'REG_06_TIDAL_HARBOR_REACH', regName: 'Tidal Harbor Reach', tier: 'Overland Pack', lv: '38-50', lore: 'Tidal choir chanters summoning abyssal squalls.' },
 { id: 'bst_r6_vael', name: 'Corsair-Captain Vael-Tide', reg: 'REG_06_TIDAL_HARBOR_REACH', regName: 'Tidal Harbor Reach', tier: 'Field Boss', lv: '45-50', lore: 'Dread fleet commander holding the Sea-Bell promontory.' },
 { id: 'bst_gt04_eid', name: 'The First-Bell Eidolon', reg: 'REG_06_TIDAL_HARBOR_REACH', regName: 'Tidal Harbor Reach', tier: 'Grand Trial', lv: '50', lore: 'Apex 8-Hero Sea-Bell Vault & Cathedral sovereign encounter.' }
 ];

 function esc(s) {
 return String(s === undefined || s === null ? '' : s)
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .split('"').join('&quot;');
 }

 function resolveWorld() {
 if (s11c.world) return s11c.world;
 var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
 var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
 var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
 var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
 s11c.world = c1 || c2 || c3 || c4 || null;
 if (s11c.world && s11c.world.saveStore && !s11c.saveStore) {
 s11c.saveStore = s11c.world.saveStore;
 }
 return s11c.world;
 }

 function resolveSaveStore() {
 if (s11c.saveStore) return s11c.saveStore;
 var w = resolveWorld();
 if (w && w.saveStore) {
 s11c.saveStore = w.saveStore;
 return w.saveStore;
 }
 var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
 s11c.saveStore = s1 || null;
 return s11c.saveStore;
 }

 function showToast(msg) {
 if (typeof document === 'undefined' || !msg) return;
 var el = document.getElementById('combat-toast');
 if (!el) return;
 el.textContent = msg;
 el.style.display = 'block';
 }

 function getActiveHeroLevel(ss) {
 var store = ss || resolveSaveStore();
 if (!store || !store.profile) return 1;
 var cid = store.profile.activeClassId || 'ironclad_vanguard';
 var cp = store.getClassProgress ? store.getClassProgress(cid) : { level: 1 };
 return Math.max(1, Number(cp && cp.level) || 1);
 }

 /* ==========================================================================
 * 1. INJECT STEP 11C..14 V232 STYLES
 * ========================================================================== */
 function injectStep11cStyles() {
 if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v112-step11c-styles')) return;
 var st = document.createElement('style');
 st.id = 'lfg-v112-step11c-styles';
 st.textContent = [
 /* 1A. Remove redundant inner 9-pill Tome Switcher Ribbon inside modals & drawers! */
 'body .v100-tome-ribbon { display: none !important; }',

 /* 1B. Uniform Dark-Obsidian & Gold Trim Across All Tome Hub Tiles */
 '#hud-menu-drawer { width: min(334px, 94vw) !important; padding: 11px 12px !important; gap: 7px !important; }',
 '#hud-menu-drawer .v085-hub-tile, #hud-menu-drawer .v085-hub-tile.highlight {',
 ' background: linear-gradient(170deg, rgba(24, 21, 44, 0.96), rgba(14, 12, 28, 0.98)) !important;',
 ' border: 1px solid rgba(212, 175, 55, 0.45) !important;',
 ' color: #f8fafc !important; font-size: 10.8px !important; font-weight: 800 !important;',
 ' padding: 8px 9px !important; border-radius: 9px !important; box-shadow: none !important;',
 '}',
 '#hud-menu-drawer .v085-hub-tile:hover {',
 ' border-color: #fde047 !important; background: rgba(42, 34, 64, 0.98) !important; color: #fef08a !important;',
 '}',
 '#v11c-tome-mount-top-btn {',
 ' width: 100%; display: flex; align-items: center; justify-content: center; gap: 7px;',
 ' padding: 7px 10px; border-radius: 9px; font-size: 11px; font-weight: 900; cursor: pointer;',
 ' background: linear-gradient(135deg, rgba(30, 58, 138, 0.85), rgba(23, 37, 84, 0.95));',
 ' border: 1.5px solid #93c5fd; color: #f0f9ff;',
 '}',
 '#v11c-tome-mount-top-btn:hover { border-color: #fde047; color: #fef08a; }',

 /* 1C. Distinct 8-Weapon / 5-Armor Item Artwork Thumbnails */
 '.v11c-gear-art-thumb {',
 ' width: 34px; height: 34px; border-radius: 7px; flex-shrink: 0; object-fit: cover;',
 ' border: 1.5px solid rgba(212, 175, 55, 0.65); background: #0d0b1a;',
 ' box-shadow: 0 2px 6px rgba(0,0,0,0.75); margin-right: 7px; vertical-align: middle;',
 '}',
 '.v11c-insp-art-thumb {',
 ' width: 48px; height: 48px; border-radius: 9px; flex-shrink: 0; object-fit: cover;',
 ' border: 2px solid #facc15; background: #0d0b1a;',
 ' box-shadow: 0 4px 12px rgba(0,0,0,0.85);',
 '}',
 '.v11c-has-art .v100-item-thumb { display: none !important; }',

 /* STEP 12C: Hide duplicate yellow/grid Mount & legacy v086 World Map tiles */
 'body #hud-menu-drawer #v100-hub-mount-tile,',
 'body #hud-menu-drawer #mount-whistle-btn,',
 'body #hud-menu-drawer .v085-hub-grid #mount-whistle-btn,',
 'body #hud-menu-drawer .v085-hub-grid #v086-menu-map-tile { display: none !important; }',

 /* STEP 12C: [<- Back] to Tome Button Beside [X Close] */
 '.v12c-tome-back-btn {',
 ' background: linear-gradient(135deg, rgba(30, 41, 59, 0.96), rgba(15, 23, 42, 0.98)) !important;',
 ' border: 1.5px solid #facc15 !important; color: #fef08a !important;',
 ' font-weight: 900 !important; font-size: 10.5px !important; padding: 4px 10px !important;',
 ' border-radius: 7px !important; cursor: pointer; margin-right: 5px;',
 ' box-shadow: 0 2px 7px rgba(0,0,0,0.72) !important;',
 '}',
 '.v12c-tome-back-btn:hover { border-color: #ffffff !important; color: #ffffff !important; }',

 /* STEP 12C + V232: 1:1 Responsive Bottom-Draggable Chronicle & Loot Log (Zero Drag-Up Deadzone!) */
 'html body #v100-loot-ticker.v12c-user-resized:not(.collapsed) {',
 ' height: var(--v12c-loot-h, 108px) !important;',
 ' max-height: var(--v12c-loot-h, 108px) !important;',
 ' display: flex !important; flex-direction: column !important; overflow: hidden !important;',
 '}',
 'html body #v100-loot-ticker.v12c-user-resized:not(.collapsed) #v100-ticker-list {',
 ' max-height: calc(var(--v12c-loot-h, 108px) - 44px) !important;',
 ' flex: 1 1 auto !important; overflow-y: auto !important;',
 '}',
 '#v12c-loot-drag-handle {',
 ' width: 100%; height: 22px; flex-shrink: 0; cursor: ns-resize; touch-action: none;',
 ' display: flex; align-items: center; justify-content: center; gap: 4px;',
 ' background: linear-gradient(180deg, rgba(20, 18, 38, 0.88), rgba(38, 31, 62, 0.98));',
 ' border-top: 1px solid rgba(212, 175, 55, 0.42); color: #fde68a; font-size: 8.1px; font-weight: 800;',
 ' border-bottom-left-radius: 7px; border-bottom-right-radius: 7px; user-select: none; margin-top: auto;',
 '}',
 '#v100-loot-ticker.collapsed #v12c-loot-drag-handle { display: none !important; }',

 /* STEP 12C: Explicit [WEAPON] vs [ARMOR - SLOT] Badges */
 '.v12c-item-kind-pill {',
 ' display: inline-block; padding: 1px 5px; border-radius: 4px; font-size: 8.1px; font-weight: 900;',
 ' letter-spacing: 0.35px; margin-right: 5px; vertical-align: middle;',
 '}',
 '.v12c-item-kind-pill.wpn { background: rgba(146, 64, 14, 0.88); border: 1px solid #fbbf24; color: #fef3c7; }',
 '.v12c-item-kind-pill.arm { background: rgba(30, 58, 138, 0.85); border: 1px solid #60a5fa; color: #dbeafe; }',

 /* STEP 14B: Clean 2-Row World Map Header */
 '#v086-world-map-modal .modal-card > div:first-child {',
 ' display: flex !important; flex-wrap: wrap !important; align-items: center !important;',
 ' justify-content: space-between !important; gap: 6px 8px !important; line-height: 1.28 !important;',
 '}',
 '#v086-world-map-modal #v086-map-title {',
 ' font-size: 13px !important; font-weight: 900 !important; color: #fde047 !important;',
 ' flex: 1 1 calc(100% - 175px) !important; min-width: 210px !important; order: 1 !important;',
 ' white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important;',
 '}',
 '#v086-world-map-modal .v12c-tome-back-btn { order: 2 !important; margin-left: auto !important; }',
 '#v086-world-map-modal #v086-map-close-btn, #v086-world-map-modal [data-closemodal] { order: 3 !important; }',
 '#v086-world-map-modal .modal-card > div:first-child > *:not(#v086-map-title):not(.v12c-tome-back-btn):not(#v086-map-close-btn):not([data-closemodal]) {',
 ' order: 4 !important;',
 '}',
 '#v100-ally-emblem-oh-layer .ally-name, #v100-ally-emblem-oh-layer .v100-ally-oh-name { display: none !important; }',

 /* STEP 14 V232: Dock Loot Log Flush Between Left Party List & Top-Center Compass (Normal & Fullscreen) */
 'html body #party-frames-wrap, html body.v086-boss-hud-up #party-frames-wrap, html body.v100-boss-active #party-frames-wrap {',
 ' top: calc(6px + env(safe-area-inset-top, 0px)) !important;',
 ' left: max(6px, env(safe-area-inset-left, 6px)) !important;',
 ' width: min(132px, 18.5vw) !important; transform: none !important; transition: none !important;',
 '}',
 'html body #compass-ribbon, html body #v100-hybrid-compass-strip {',
 ' top: calc(6px + env(safe-area-inset-top, 0px)) !important;',
 ' width: min(28vw, 290px) !important;',
 ' left: 50% !important; transform: translateX(-50%) !important;',
 '}',
 'html body #focused-quest-pill {',
 ' top: calc(33px + env(safe-area-inset-top, 0px)) !important;',
 ' max-width: min(32vw, 330px) !important;',
 '}',
 'html body #v100-loot-ticker,',
 'html body:not(.desktop-mmo-hud) #v100-loot-ticker,',
 'html body.desktop-mmo-hud #v100-loot-ticker {',
 ' position: fixed !important;',
 ' top: calc(6px + env(safe-area-inset-top, 0px)) !important;',
 ' bottom: auto !important; right: auto !important; transform: none !important;',
 ' left: calc(max(6px, env(safe-area-inset-left, 6px)) + min(132px, 18.5vw) + 6px) !important;',
 ' width: clamp(110px, calc(50vw - min(14vw, 145px) - max(6px, env(safe-area-inset-left, 6px)) - min(132px, 18.5vw) - 12px), 240px) !important;',
 ' z-index: 9 !important;',
 '}',
 'html body #v100-loot-ticker.collapsed, html body #v100-loot-ticker.v12c-user-resized.collapsed {',
 ' max-height: 28px !important; height: auto !important; overflow: hidden !important;',
 '}',

 /* STEP 14 V232: Uniform 1-Row 5-Slot Scale in Skills Tome (Slots 1-4 + ULT Identical Height) */
 'html body #skills-modal .v100-sk-5slot-grid,',
 'html body #skills-modal #v100-ab-bar-slots-120 .v100-sk-5slot-grid {',
 ' display: grid !important; grid-template-columns: repeat(5, minmax(0, 1fr)) !important;',
 ' gap: 6px !important; width: 100% !important; align-items: stretch !important;',
 '}',
 'html body #skills-modal .v100-sk-slot-card,',
 'html body #skills-modal .v100-sk-slot-card.ult {',
 ' min-height: 56px !important; height: 56px !important;',
 ' display: flex !important; flex-direction: column !important; justify-content: space-between !important;',
 ' box-sizing: border-box !important; overflow: hidden !important; margin: 0 !important;',
 '}'
 ].join('\n');
 document.head.appendChild(st);
 }

 /* ==========================================================================
 * 2. UNIFIED 2-COLUMN ADVENTURER'S TOME HUB (MATCHED 1-TO-1 MENU NAMES)
 * ========================================================================== */
 var TOME_ICONS = {
 MOUNT: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#93c5fd" stroke-width="1.9"><path d="M15.5 4.5l3.5 3-2.5 4.2-3.5 1.8v6h-2.5v-4.8L7.2 16v3.5H4.8v-5.2l3.8-3.8 3.2-1.2 3.7-4.8z" fill="#93c5fd" fill-opacity="0.2"/></svg>',
 MAP: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fde047" stroke-width="1.9"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>',
 QUESTS: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#facc15" stroke-width="1.9"><polygon points="12 2.5 14.9 8.4 21.4 9.3 16.7 13.9 17.8 20.4 12 17.3 6.2 20.4 7.3 13.9 2.6 9.3 9.1 8.4 12 2.5"/></svg>',
 DUNGEONS: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#f87171" stroke-width="1.9"><path d="M5 20.5V10a7 7 0 0 1 14 0v10.5H5z"/><path d="M9 20.5v-6a3 3 0 0 1 6 0v6"/></svg>',
 SHOP: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#4ade80" stroke-width="1.9"><path d="M3.5 9.5L5.5 4h13l2 5.5c0 1.8-1.3 3-3 3s-2.8-1.1-3-2.6c-.2 1.5-1.4 2.6-2.5 2.6s-2.3-1.1-2.5-2.6c-.2 1.5-1.3 2.6-3 2.6s-3-1.2-3-3z"/><path d="M5.5 12.5V20h13v-7.5"/></svg>',
 ESTATES: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fde68a" stroke-width="1.9"><path d="M3 11.2L12 3.5l9 7.7V20h-6v-5.5H9V20H3v-8.8z"/></svg>',
 DECOR: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#38bdf8" stroke-width="1.9"><path d="M12 3l8.5 4.8v8.4L12 21l-8.5-4.8V7.8L12 3z"/><path d="M12 12l8.5-4.2M12 12v9M12 12L3.5 7.8"/></svg>',
 SETS: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#c084fc" stroke-width="1.9"><path d="M12 2.8L5 5.6v5.8c0 4.6 3 8.1 7 9.4 4-1.3 7-4.8 7-9.4V5.6L12 2.8z"/><circle cx="12" cy="11.5" r="2.6"/></svg>',
 BESTIARY: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#fb923c" stroke-width="1.9"><path d="M4.5 4.5h6.5a2.5 2.5 0 0 1 2.5 2.5v13a2 2 0 0 0-2-2H4.5v-13.5z"/><path d="M19.5 4.5H13a2.5 2.5 0 0 0-2.5 2.5v13a2 2 0 0 1 2-2h7v-13.5z"/></svg>',
 COOP: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#7dd3fc" stroke-width="1.9"><circle cx="8.5" cy="8" r="3.1"/><circle cx="16.2" cy="9" r="2.5"/><path d="M3 19c0-3 2.5-5.2 5.5-5.2S14 16 14 19"/></svg>',
 SPAR: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#facc15" stroke-width="1.9"><path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M9.5 17.5L21 6V3h-3L6.5 14.5"/></svg>',
 SETTINGS: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="#cbd5e1" stroke-width="1.9"><circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.8 12h2.4M18.8 12h2.4"/></svg>'
 };

 function neutralizeLegacyTomeMutatorsOnce() {
 var Hyb = root.LFGHybridEso;
 if (Hyb && !Hyb.__v13TomeMutatorNeutralized) {
 Hyb.__v13TomeMutatorNeutralized = true;
 if (typeof Hyb.upgradeMenuHubIntoAdventurersTome === 'function') {
 Hyb.upgradeMenuHubIntoAdventurersTome = function () {};
 }
 if (typeof Hyb.scanProfileItemsIntoRelicCodex === 'function') {
 var origScan = Hyb.scanProfileItemsIntoRelicCodex;
 var lastScanMs = 0;
 Hyb.scanProfileItemsIntoRelicCodex = function () {
 var now = Date.now();
 if (now - lastScanMs < 2500) return;
 lastScanMs = now;
 return origScan.apply(this, arguments);
 };
 }
 }
 var HW = root.LFGPatchV086_HudWorld;
 if (HW && !HW.__v13TomeMutatorNeutralized) {
 HW.__v13TomeMutatorNeutralized = true;
 if (typeof HW.injectWorldMapMenuTile === 'function') {
 HW.injectWorldMapMenuTile = function () {};
 }
 }
 }

 function syncUnifiedAdventurersTomeDrawer() {
 neutralizeLegacyTomeMutatorsOnce();
 if (typeof document === 'undefined') return;
 var drawer = document.getElementById('hud-menu-drawer');
 if (!drawer) return;
 var grid = drawer.querySelector('.v085-hub-grid');
 if (!grid) return;

 var oldZoneBtn = document.getElementById('v085-hub-zone-btn');
 if (oldZoneBtn) oldZoneBtn.style.display = 'none';

 var topMountBtn = document.getElementById('v11c-tome-mount-top-btn');
 if (!topMountBtn) {
 topMountBtn = document.createElement('button');
 topMountBtn.type = 'button';
 topMountBtn.id = 'v11c-tome-mount-top-btn';
 topMountBtn.innerHTML = TOME_ICONS.MOUNT + '<span id="v11c-tome-mount-txt">Mount</span>';
 topMountBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 drawer.classList.remove('open');
 var OS = root.LFGOverlandSim;
 if (OS && typeof OS.toggleOverlandRidingHorse === 'function') {
 OS.toggleOverlandRidingHorse();
 } else {
 var mb = document.getElementById('mount-whistle-btn');
 if (mb) mb.click();
 }
 });
 drawer.insertBefore(topMountBtn, grid);
 }

 ['v100-hub-mount-tile', 'mount-whistle-btn', 'v085-hub-zone-btn'].forEach(function (mid) {
 var mEl = document.getElementById(mid);
 if (mEl) {
 mEl.removeAttribute('id');
 mEl.style.setProperty('display', 'none', 'important');
 if (mEl.parentNode) mEl.parentNode.removeChild(mEl);
 }
 });
 var v86MapTile = document.getElementById('v086-menu-map-tile');
 if (v86MapTile && v86MapTile.parentNode !== document.body && document.body) {
 /* Keep id="v086-menu-map-tile" parked hidden outside drawer so v086 injectWorldMapTileIntoMenuHub() short-circuits! */
 v86MapTile.style.setProperty('display', 'none', 'important');
 document.body.appendChild(v86MapTile);
 }
 var allGridBtns = grid.querySelectorAll('button');
 for (var gbi = allGridBtns.length - 1; gbi >= 0; gbi--) {
 var gb = allGridBtns[gbi];
 var gTxt = String(gb.textContent || '').trim();
 if (gb.id === 'mount-whistle-btn' || /^mount(\s*\[h\])?$/i.test(gTxt) || gTxt.indexOf('Mount [H]') >= 0) {
 gb.removeAttribute('id');
 if (gb.parentNode) gb.parentNode.removeChild(gb);
 }
 }

 var w = resolveWorld();
 var ssNow = resolveSaveStore();
 var lh = w && w.getLocalHero ? w.getLocalHero() : null;
 var PS = root.LFGPerfSpar11A;
 var horseEarned = (PS && typeof PS.isStarterHorseEarnedV234 === 'function') ? PS.isStarterHorseEarnedV234(ssNow) : true;
 var canMount = horseEarned && (!w || (!w.inCombat && (w.zone === 'CAMP' || w.zone === 'HOME')));
 topMountBtn.style.opacity = canMount ? '1' : '0.56';
 var mTxt = document.getElementById('v11c-tome-mount-txt');
 if (mTxt) {
 var wantLbl = !horseEarned ? 'Mount (Earn via Main Quest)' : ((lh && lh.activeMountId) ? 'Dismount' : 'Mount');
 if (mTxt.textContent !== wantLbl) mTxt.textContent = wantLbl;
 }

 if (!document.getElementById('v11c-hub-map-tile')) {
 var mapTile = document.createElement('button');
 mapTile.type = 'button';
 mapTile.id = 'v11c-hub-map-tile';
 mapTile.className = 'v085-hub-tile';
 mapTile.addEventListener('click', function () {
 drawer.classList.remove('open');
 var HW = root.LFGPatchV086_HudWorld;
 var wNow = resolveWorld();
 if (HW && typeof HW.openWorldMapModal === 'function') {
 HW.openWorldMapModal((wNow && wNow.currentRegionId) || null);
 }
 });
 grid.insertBefore(mapTile, grid.firstChild);
 }

 var tileSpecs = [
 { id: 'v11c-hub-map-tile', ico: TOME_ICONS.MAP, lbl: 'World Map' },
 { id: 'v100-hub-quests-tile', ico: TOME_ICONS.QUESTS, lbl: 'Quests' },
 { id: 'v100-hub-queue-tile', ico: TOME_ICONS.DUNGEONS, lbl: (w && w.zone === 'DUNGEON') ? 'Leave Dungeon' : 'Dungeons & Trials' },
 { id: 'drawer-emporium-btn', ico: TOME_ICONS.SHOP, lbl: 'Artisan Shop' },
 { id: 'drawer-estates-btn', ico: TOME_ICONS.ESTATES, lbl: 'Estates' },
 { id: 'furn-edit-toggle-btn', ico: TOME_ICONS.DECOR, lbl: 'Estate Decor' },
 { id: 'v100-hub-codex-tile', ico: TOME_ICONS.SETS, lbl: 'Set Collection' },
 { id: 'bestiary-open-btn', ico: TOME_ICONS.BESTIARY, lbl: 'Monster Bestiary' },
 { id: 'spar-duel-btn', ico: TOME_ICONS.SPAR, lbl: 'Sparring Trial' },
 { id: 'lobby-open-btn', ico: TOME_ICONS.COOP, lbl: 'Co-Op & Chat' },
 { id: 'settings-open-btn', ico: TOME_ICONS.SETTINGS, lbl: 'Settings' }
 ];

 var orderedEls = [];
 for (var i = 0; i < tileSpecs.length; i++) {
 var ts = tileSpecs[i];
 var el = document.getElementById(ts.id);
 if (!el) continue;
 if (el.classList.contains('highlight') || el.classList.contains('primary')) {
 el.classList.remove('highlight', 'primary');
 }
 if (!el.classList.contains('v085-hub-tile')) el.classList.add('v085-hub-tile');
 if (el.dataset.v11cLbl !== ts.lbl) {
 el.dataset.v11cLbl = ts.lbl;
 el.innerHTML = ts.ico + '<span>' + esc(ts.lbl) + '</span>';
 }
 orderedEls.push(el);
 }
 var allowedIds = {};
 for (var ai = 0; ai < orderedEls.length; ai++) {
 if (orderedEls[ai] && orderedEls[ai].id) allowedIds[orderedEls[ai].id] = true;
 }
 var rawKids = Array.prototype.slice.call(grid.children);
 for (var ki = rawKids.length - 1; ki >= 0; ki--) {
 var kc = rawKids[ki];
 if (kc && (!kc.id || !allowedIds[kc.id])) {
 grid.removeChild(kc);
 }
 }
 var visibleGridKids = Array.prototype.slice.call(grid.children);
 var needsReorder = (visibleGridKids.length !== orderedEls.length);
 if (!needsReorder) {
 for (var oi = 0; oi < orderedEls.length; oi++) {
 if (visibleGridKids[oi] !== orderedEls[oi]) { needsReorder = true; break; }
 }
 }
 if (needsReorder) {
 for (var ri = 0; ri < orderedEls.length; ri++) {
 grid.appendChild(orderedEls[ri]);
 }
 }

 var modalTitleMatches = [
 ['emporium-modal', 'Artisan Shop -- 3D Estate Furnishings & Bundles (Cosmetic Only)'],
 ['estate-modal', 'Estates -- 18 Regional City Apartments, Townhouses & Manors'],
 ['v100-lfg-queue-modal', 'Dungeons & Weekly Grand Trials'],
 ['v100-relic-codex-modal', 'Set Collection -- 52 Six Lands Sets & Shard Reconstruction'],
 ['bestiary-modal', 'Monster Bestiary -- Progressive +1% / +2% / +3% Mastery & Trophies'],
 ['lobby-modal', 'Co-Op & Party Chat'],
 ['settings-modal', 'Settings']
 ];
 for (var mi = 0; mi < modalTitleMatches.length; mi++) {
 var mEl = document.getElementById(modalTitleMatches[mi][0]);
 var stg = mEl && mEl.querySelector('.modal-card > div:first-child strong');
 if (stg && stg.textContent !== modalTitleMatches[mi][1]) {
 stg.textContent = modalTitleMatches[mi][1];
 }
 }

 var pgEmpStrong = document.querySelector('#pg-open-emporium-btn strong');
 if (pgEmpStrong && pgEmpStrong.textContent !== 'Artisan Shop') pgEmpStrong.textContent = 'Artisan Shop';
 var gdSetBtn = document.getElementById('v100-card-open-codex');
 if (gdSetBtn) {
 var gdSt = gdSetBtn.querySelector('strong');
 if (gdSt && gdSt.textContent.indexOf('Set Collection') === -1) gdSt.innerHTML = '&#128214; Set Collection';
 }
 var gdSetQuick = document.getElementById('v100-gear-codex-quickcard');
 if (gdSetQuick) {
 var gdQs = gdSetQuick.querySelector('strong');
 if (gdQs && gdQs.textContent.indexOf('Set Collection') === -1) gdQs.innerHTML = '&#128214; Set Collection';
 }
 }

 /* ==========================================================================
 * 3. CLEAN 6-TAB SETTINGS, SHORT CLOUD COPY, ARCHITECT-ONLY RESET & LV.50 VETERAN GATE
 * ========================================================================== */
 function upgradeSettingsSixTabsAndLv50VeteranGate() {
 if (typeof document === 'undefined') return;
 var modal = document.getElementById('settings-modal');
 if (!modal) return;
 var ss = resolveSaveStore();
 var heroLv = getActiveHeroLevel(ss);

 if (!modal.__v11cSixTabsWired) {
 modal.__v11cSixTabsWired = true;

 var tabDefs = [
 { pane: 'set-pane-map', label: 'Gameplay & Veteran' },
 { pane: 'set-pane-controls', label: 'Controls' },
 { pane: 'set-pane-av', label: 'Audio & HUD' },
 { pane: 'set-pane-cloud', label: 'Cloud Cross-Save' },
 { pane: 'set-pane-credits', label: 'Buffs & Debuffs' },
 { pane: 'set-pane-feedback', label: 'Feedback' }
 ];

 var activateSettingsTab = function (targetPaneId) {
 for (var i = 0; i < tabDefs.length; i++) {
 var pId = tabDefs[i].pane;
 var paneEl = document.getElementById(pId);
 var btnEl = modal.querySelector('[data-settab="' + pId + '"]');
 var isAct = (pId === targetPaneId);
 if (paneEl) paneEl.style.display = isAct ? 'flex' : 'none';
 if (btnEl) btnEl.classList.toggle('primary', isAct);
 }
 };

 for (var ti = 0; ti < tabDefs.length; ti++) {
 (function (td) {
 var btn = modal.querySelector('[data-settab="' + td.pane + '"]');
 if (!btn) return;
 btn.style.display = 'inline-flex';
 btn.textContent = td.label;
 btn.addEventListener('click', function (ev) {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 activateSettingsTab(td.pane);
 }, true);
 })(tabDefs[ti]);
 }

 var atlasDetail = document.getElementById('atlas-region-detail');
 if (atlasDetail) {
 atlasDetail.style.display = 'none';
 var mapJumpCard = document.createElement('div');
 mapJumpCard.id = 'v11c-gameplay-map-card';
 mapJumpCard.className = 'slot-row';
 mapJumpCard.style.cssText = 'justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-color:rgba(212,175,55,0.45);';
 mapJumpCard.innerHTML =
 '<div><strong style="color:#fde047;">Six Lands Cartographic World Map</strong>' +
 '<div style="font-size:10px;color:#cbd5e1;">View full-screen topographic terrain, Fog-of-War territory locks, quests, dungeons &amp; fast-travel Wayshrines.</div></div>' +
 '<button type="button" class="btn primary" id="v11c-open-world-map-from-set">Open World Map [M]</button>';
 atlasDetail.parentNode.insertBefore(mapJumpCard, atlasDetail);
 document.getElementById('v11c-open-world-map-from-set').addEventListener('click', function () {
 modal.classList.remove('active');
 var HW = root.LFGPatchV086_HudWorld;
 var wNow = resolveWorld();
 if (HW && typeof HW.openWorldMapModal === 'function') {
 HW.openWorldMapModal((wNow && wNow.currentRegionId) || null);
 }
 });
 }

 var cloudPane = document.getElementById('set-pane-cloud');
 if (cloudPane) {
 var descDivs = cloudPane.querySelectorAll('.slot-row > div');
 for (var di = 0; di < descDivs.length; di++) {
 var tx = descDivs[di].textContent || '';
 if (tx.indexOf('Link your Rescue Tag') >= 0) {
 descDivs[di].textContent = 'Saves everything automatically on this device. To switch between Phone & PC, link your Rescue Tag + 4-digit PIN once on each device.';
 break;
 }
 }
 }

 var resetBtn = document.getElementById('reset-save-btn');
 var archUnlocked = document.getElementById('arch-unlocked-pane');
 if (resetBtn && archUnlocked && !document.getElementById('v11c-arch-reset-wrap')) {
 var archResetRow = document.createElement('div');
 archResetRow.id = 'v11c-arch-reset-wrap';
 archResetRow.className = 'slot-row';
 archResetRow.style.borderColor = '#ef4444';
 archResetRow.innerHTML = '<span style="color:#fca5a5;font-size:10.5px;"><strong>Creator QA Account Wipe:</strong> Resets local profile back to a fresh Lv. 1 character.</span>';
 resetBtn.style.marginLeft = 'auto';
 resetBtn.addEventListener('click', function (ev) {
 if (typeof root.confirm === 'function' && !root.confirm('Creator QA Confirm: Reset this local save back to Fresh Lv. 1?')) {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 }
 }, true);
 archResetRow.appendChild(resetBtn);
 archUnlocked.appendChild(archResetRow);
 } else if (resetBtn) {
 resetBtn.style.display = 'none';
 }

 activateSettingsTab('set-pane-map');
 }

 var vetSel = document.getElementById('veteran-tier-select');
 if (vetSel) {
 var vetLbl = vetSel.previousElementSibling;
 var unlocked50 = (heroLv >= 50);
 vetSel.disabled = !unlocked50;
 vetSel.style.opacity = unlocked50 ? '1' : '0.55';
 if (!unlocked50) {
 if (vetSel.value !== '0') vetSel.value = '0';
 if (ss && ss.profile && Number(ss.profile.veteranTier) > 0) {
 ss.profile.veteranTier = 0;
 }
 if (vetLbl) {
 vetLbl.innerHTML = '&#128274; Veteran Oath-Seal <span style="color:#fca5a5;font-weight:800;">(Unlocks at Lv. 50 -- Currently Lv.' + heroLv + ')</span>:';
 }
 } else if (vetLbl) {
 vetLbl.innerHTML = '&#9813; Sovereign Lv.50 Veteran Oath-Seal <span style="color:#4ade80;font-weight:800;">(UNLOCKED)</span>:';
 }
 }

 if (ss && ss.profile && heroLv >= 50) {
 var cid = ss.profile.activeClassId || 'ironclad_vanguard';
 if (!ss.profile.lv50MilestoneAnnounced) ss.profile.lv50MilestoneAnnounced = {};
 if (!ss.profile.lv50MilestoneAnnounced[cid] && !s11c.lv50AnnouncedClasses[cid]) {
 s11c.lv50AnnouncedClasses[cid] = true;
 ss.profile.lv50MilestoneAnnounced[cid] = true;
 if (typeof ss.save === 'function') ss.save();
 var HC = root.LFGHudCombat10B;
 if (HC && typeof HC.triggerHeraldicLockBanner === 'function') {
 HC.triggerHeraldicLockBanner(
 'SOVEREIGN LEVEL 50 MILESTONE UNLOCKED!',
 'Veteran Oath-Seal Tiers (+1..+5), All-Region Lv.50 Scaling, Weekly Grand Trials & Astral Constellations are now active!'
 );
 } else {
 showToast('SOVEREIGN LEVEL 50 UNLOCKED! Veteran Oath-Seal Tiers (+1..+5) & Weekly Grand Trials are now available!');
 }
 }
 }
 }

 /* ==========================================================================
 * 4. FULL 6-REGION MONSTER BESTIARY MODAL UPGRADE (30 MONSTERS & BOSSES)
 * ========================================================================== */
 function renderFullSixLandsMonsterBestiary() {
 if (typeof document === 'undefined') return;
 var modal = document.getElementById('bestiary-modal');
 var listEl = document.getElementById('bestiary-codex-list');
 if (!modal || !listEl) return;

 var ss = resolveSaveStore();
 var p = (ss && ss.profile) || {};
 var killMap = p.bestiaryKills || p.monsterKillCounts || {};
 var card = modal.querySelector('.modal-card');

 var filterBar = document.getElementById('v11c-bestiary-reg-tabs');
 if (!filterBar && card) {
 filterBar = document.createElement('div');
 filterBar.id = 'v11c-bestiary-reg-tabs';
 filterBar.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;align-items:center;';
 card.insertBefore(filterBar, listEl);
 }

 var regTabs = [
 { id: 'ALL', lbl: 'All Six Lands (' + FULL_BESTIARY_ROSTER.length + ')' },
 { id: 'REG_01_ASHENHOLD_BASIN', lbl: 'Ashenhold' },
 { id: 'REG_02_QADIRAN_GLASS_WASTES', lbl: 'Qadira' },
 { id: 'REG_03_STEPPE_SALT_HIGHLANDS', lbl: 'Steppe' },
 { id: 'REG_04_REED_FEN_LOWLANDS', lbl: 'Reed-Fen' },
 { id: 'REG_05_FJORD_SUN_PASS', lbl: 'Fjord' },
 { id: 'REG_06_TIDAL_HARBOR_REACH', lbl: 'Thalassa' }
 ];

 if (filterBar) {
 filterBar.innerHTML = regTabs.map(function (t) {
 var act = (s11c.bestiaryRegionFilter === t.id);
 return '<button type="button" class="btn' + (act ? ' primary' : '') + '" data-v11cbstreg="' + t.id + '" style="font-size:9.6px;padding:3px 8px;">' + esc(t.lbl) + '</button>';
 }).join('');
 filterBar.querySelectorAll('[data-v11cbstreg]').forEach(function (b) {
 b.addEventListener('click', function () {
 s11c.bestiaryRegionFilter = b.getAttribute('data-v11cbstreg') || 'ALL';
 renderFullSixLandsMonsterBestiary();
 });
 });
 }

 var entries = FULL_BESTIARY_ROSTER.filter(function (m) {
 return s11c.bestiaryRegionFilter === 'ALL' || m.reg === s11c.bestiaryRegionFilter;
 });

 var getTierLadder = function (tier) {
 if (tier === 'Grand Trial') return [1, 3, 5];
 if (tier === 'Dungeon Boss') return [3, 6, 10];
 if (tier === 'Field Boss') return [5, 10, 15];
 return [15, 30, 50];
 };
 listEl.innerHTML = entries.map(function (m) {
 var kills = Number(killMap[m.id] || killMap[m.name] || 0);
 var lad = getTierLadder(m.tier);
 var bonusPct = kills >= lad[2] ? 3 : (kills >= lad[1] ? 2 : (kills >= lad[0] ? 1 : 0));
 var mastered = bonusPct >= 3;
 var nextGoal = kills < lad[0] ? lad[0] : (kills < lad[1] ? lad[1] : lad[2]);
 var barPct = Math.min(100, Math.round((kills / Math.max(1, lad[2])) * 100));
 var tierCol = m.tier === 'Grand Trial' ? '#facc15' : (m.tier === 'Dungeon Boss' ? '#c084fc' : (m.tier === 'Field Boss' ? '#f87171' : '#38bdf8'));
 return '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;border-left:3.5px solid ' + tierCol + ';">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
 '<strong style="color:#fef08a;font-size:11.2px;">' + esc(m.name) + '</strong>' +
 '<span class="pill" style="font-size:8.6px;color:' + tierCol + ';border-color:' + tierCol + '66;">' + esc(m.tier) + ' &bull; Lv.' + esc(m.lv) + '</span>' +
 '</div>' +
 '<div style="font-size:9.2px;color:#93c5fd;font-weight:800;">Region: ' + esc(m.regName) + ' &bull; Milestones: ' + lad[0] + ' (+1%) / ' + lad[1] + ' (+2%) / ' + lad[2] + ' (+3% &amp; Trophy)</div>' +
 '<div style="font-size:9.6px;color:#cbd5e1;line-height:1.34;">' + esc(m.lore) + '</div>' +
 '<div style="width:100%;height:5px;background:rgba(15,23,42,0.9);border-radius:3px;overflow:hidden;margin-top:1px;">' +
 '<div style="width:' + barPct + '%;height:100%;background:' + (mastered ? '#4ade80' : tierCol) + ';"></div></div>' +
 '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:1px;font-size:9px;">' +
 '<span style="color:' + (bonusPct > 0 ? '#4ade80' : '#94a3b8') + ';font-weight:800;">Defeated: ' + kills + ' / ' + lad[2] + (mastered ? '' : (' (Next +' + (bonusPct + 1) + '% at ' + nextGoal + ')')) + '</span>' +
 '<span style="color:' + (bonusPct > 0 ? '#fde047' : '#64748b') + ';font-weight:800;">' + (mastered ? '&#10003; +3% Mastery &amp; Trophy' : (bonusPct > 0 ? ('+' + bonusPct + '% Mastery Active') : (lad[2] + ' Kills = +3% Mastery'))) + '</span>' +
 '</div>' +
 '</div>';
 }).join('');
 }

 function installBestiaryKillTracker() {
 var OS = root.LFGOverlandSim;
 if (OS && typeof OS.onMonsterKill === 'function' && !OS.__v11cBestiaryTracked) {
 OS.__v11cBestiaryTracked = true;
 OS.onMonsterKill(function (deadEnemy) {
 var ss = resolveSaveStore();
 if (!ss || !ss.profile || !deadEnemy) return;
 if (!ss.profile.bestiaryKills) ss.profile.bestiaryKills = {};
 var cleanNm = String(deadEnemy.name || '').replace(/^Lv\.\d+\s+/i, '').trim();
 if (cleanNm) {
 ss.profile.bestiaryKills[cleanNm] = (Number(ss.profile.bestiaryKills[cleanNm]) || 0) + 1;
 ss.save();
 }
 });
 }
 }

 /* ==========================================================================
 * 5. DISTINCT CACHED ITEM ARTWORK FOR ALL 8 WEAPONS + 5 ARMOR SLOTS (13 SILHOUETTES)
 * ========================================================================== */
 var RARITY_PALETTE = {
 RAGTAG_WORN: { bg1: '#1f242d', bg2: '#0d0f14', rim: '#64748b', glow: '#94a3b8' },
 COMMON_IRON: { bg1: '#064e3b', bg2: '#071a14', rim: '#34d399', glow: '#6ee7b7' },
 RARE_BLUE: { bg1: '#1e3a8a', bg2: '#0b132b', rim: '#60a5fa', glow: '#93c5fd' },
 EPIC_PURPLE: { bg1: '#581c87', bg2: '#18092b', rim: '#c084fc', glow: '#e9d5ff' },
 LEGENDARY_GOLD: { bg1: '#78350f', bg2: '#221004', rim: '#facc15', glow: '#fef08a' }
 };

 function resolveItemVisualKind(item) {
 if (!item) return 'CHEST';
 var wid = String(item.weaponId || item.weaponArchetypeId || '').toLowerCase();
 if (wid && wid !== 'bare_fists') return wid;
 var sl = String(item.slot || '').toUpperCase();
 if (sl === 'HEAD' || sl === 'SHOULDERS' || sl === 'CHEST' || sl === 'BREECHES' || sl === 'SHOES') return sl;
 var nm = String(item.itemName || item.name || '').toLowerCase();
 if (/shield|broadsword/.test(nm)) return 'sword_shield';
 if (/iron rod|pillar|monolith/.test(nm)) return 'defense_iron_rod';
 if (/healing rod|chalice|fountain/.test(nm)) return 'healing_rod';
 if (/life|healing staff|world-tree/.test(nm)) return 'healing_staff';
 if (/lightning|fulgurite|storm/.test(nm)) return 'lightning_staff';
 if (/fire|pyre|solar|cinder/.test(nm)) return 'fire_staff';
 if (/spear|halberd|javelin|dragoon/.test(nm)) return 'spear';
 if (/blade|dagger|saber|fang/.test(nm)) return 'dual_blades';
 if (/helm|visage|crown|hood|cowl/.test(nm)) return 'HEAD';
 if (/pauldron|mantle|epaulet|shoulder/.test(nm)) return 'SHOULDERS';
 if (/greave|breech|legging|tasset/.test(nm)) return 'BREECHES';
 if (/sabaton|boot|tread|shoe|strider/.test(nm)) return 'SHOES';
 return 'CHEST';
 }

 function getDistinctGearArtworkDataUrl(item) {
 var kind = resolveItemVisualKind(item);
 var rar = String((item && item.rarity) || 'COMMON_IRON').toUpperCase();
 var cacheKey = kind + ':' + rar;
 if (s11c.iconCache[cacheKey]) return s11c.iconCache[cacheKey];
 if (typeof document === 'undefined') return '';

 var cv = document.createElement('canvas');
 cv.width = 96; cv.height = 96;
 var g = cv.getContext('2d');
 if (!g) return '';

 var pal = RARITY_PALETTE[rar] || RARITY_PALETTE.COMMON_IRON;
 var rg = g.createRadialGradient(48, 42, 6, 48, 48, 56);
 rg.addColorStop(0, pal.bg1);
 rg.addColorStop(1, pal.bg2);
 g.fillStyle = rg;
 g.fillRect(0, 0, 96, 96);

 g.strokeStyle = pal.rim;
 g.lineWidth = 4;
 g.strokeRect(3, 3, 90, 90);
 g.strokeStyle = 'rgba(255,255,255,0.16)';
 g.lineWidth = 1.5;
 g.strokeRect(8, 8, 80, 80);

 g.lineCap = 'round';
 g.lineJoin = 'round';

 if (kind === 'sword_shield') {
 g.strokeStyle = '#e2e8f0'; g.lineWidth = 4.5;
 g.beginPath(); g.moveTo(22, 74); g.lineTo(72, 20); g.stroke();
 g.strokeStyle = '#facc15'; g.lineWidth = 4;
 g.beginPath(); g.moveTo(26, 56); g.lineTo(40, 70); g.stroke();
 g.fillStyle = '#7f1d1d'; g.strokeStyle = '#fde047'; g.lineWidth = 3.2;
 g.beginPath();
 g.moveTo(52, 26); g.lineTo(78, 34); g.lineTo(78, 54);
 g.quadraticCurveTo(78, 74, 52, 82); g.quadraticCurveTo(28, 74, 28, 54);
 g.lineTo(28, 34); g.closePath(); g.fill(); g.stroke();
 g.strokeStyle = '#fffbeb'; g.lineWidth = 2.6;
 g.beginPath(); g.moveTo(52, 37); g.lineTo(52, 70); g.moveTo(39, 51); g.lineTo(65, 51); g.stroke();
 } else if (kind === 'defense_iron_rod') {
 g.strokeStyle = '#94a3b8'; g.lineWidth = 7;
 g.beginPath(); g.moveTo(24, 76); g.lineTo(68, 26); g.stroke();
 g.fillStyle = '#38bdf8'; g.strokeStyle = '#fde047'; g.lineWidth = 3;
 g.beginPath(); g.arc(68, 26, 13, 0, Math.PI * 2); g.fill(); g.stroke();
 g.strokeStyle = '#facc15'; g.lineWidth = 3.2;
 g.beginPath(); g.moveTo(42, 42); g.lineTo(56, 56); g.moveTo(32, 54); g.lineTo(44, 66); g.stroke();
 } else if (kind === 'healing_staff') {
 g.strokeStyle = '#b45309'; g.lineWidth = 5.5;
 g.beginPath(); g.moveTo(22, 78); g.lineTo(62, 34); g.stroke();
 g.strokeStyle = '#fde047'; g.lineWidth = 4;
 g.beginPath(); g.arc(66, 28, 13, 0.3, Math.PI * 1.55); g.stroke();
 g.fillStyle = '#4ade80';
 g.beginPath(); g.arc(67, 28, 6.5, 0, Math.PI * 2); g.fill();
 } else if (kind === 'healing_rod') {
 g.strokeStyle = '#d97706'; g.lineWidth = 5;
 g.beginPath(); g.moveTo(48, 80); g.lineTo(48, 42); g.stroke();
 g.fillStyle = '#fde047'; g.strokeStyle = '#fef08a'; g.lineWidth = 2.5;
 g.beginPath(); g.moveTo(34, 24); g.lineTo(62, 24); g.lineTo(56, 42); g.lineTo(40, 42); g.closePath(); g.fill(); g.stroke();
 g.strokeStyle = '#5eead4'; g.lineWidth = 3;
 g.beginPath(); g.moveTo(33, 33); g.quadraticCurveTo(18, 24, 22, 42); g.moveTo(63, 33); g.quadraticCurveTo(78, 24, 74, 42); g.stroke();
 } else if (kind === 'fire_staff') {
 g.strokeStyle = '#7c2d12'; g.lineWidth = 5.5;
 g.beginPath(); g.moveTo(22, 78); g.lineTo(60, 38); g.stroke();
 g.fillStyle = '#f97316'; g.strokeStyle = '#fde047'; g.lineWidth = 2.8;
 g.beginPath();
 g.moveTo(68, 14); g.quadraticCurveTo(84, 28, 72, 44);
 g.quadraticCurveTo(54, 46, 56, 28); g.quadraticCurveTo(60, 20, 68, 14);
 g.fill(); g.stroke();
 } else if (kind === 'lightning_staff') {
 g.strokeStyle = '#334155'; g.lineWidth = 5.5;
 g.beginPath(); g.moveTo(22, 78); g.lineTo(56, 42); g.stroke();
 g.fillStyle = '#38bdf8'; g.strokeStyle = '#e0f2fe'; g.lineWidth = 2.2;
 g.beginPath();
 g.moveTo(74, 14); g.lineTo(54, 34); g.lineTo(65, 35); g.lineTo(50, 52);
 g.lineTo(74, 31); g.lineTo(63, 30); g.closePath();
 g.fill(); g.stroke();
 } else if (kind === 'dual_blades') {
 g.strokeStyle = '#a7f3d0'; g.lineWidth = 4.2;
 g.beginPath(); g.moveTo(20, 74); g.quadraticCurveTo(46, 44, 74, 20); g.stroke();
 g.beginPath(); g.moveTo(76, 74); g.quadraticCurveTo(50, 44, 22, 20); g.stroke();
 g.strokeStyle = '#facc15'; g.lineWidth = 3.6;
 g.beginPath(); g.moveTo(22, 60); g.lineTo(34, 72); g.moveTo(74, 60); g.lineTo(62, 72); g.stroke();
 } else if (kind === 'spear') {
 g.strokeStyle = '#92400e'; g.lineWidth = 5;
 g.beginPath(); g.moveTo(18, 80); g.lineTo(64, 32); g.stroke();
 g.fillStyle = '#e2e8f0'; g.strokeStyle = '#34d399'; g.lineWidth = 2.4;
 g.beginPath(); g.moveTo(78, 16); g.lineTo(68, 36); g.lineTo(58, 26); g.closePath(); g.fill(); g.stroke();
 g.beginPath(); g.moveTo(58, 36); g.lineTo(46, 30); g.lineTo(52, 44); g.closePath(); g.fill();
 } else if (kind === 'HEAD') {
 g.fillStyle = '#475569'; g.strokeStyle = pal.glow; g.lineWidth = 3;
 g.beginPath();
 g.moveTo(26, 72); g.lineTo(26, 42); g.arc(48, 42, 22, Math.PI, 0, false);
 g.lineTo(70, 72); g.lineTo(56, 76); g.lineTo(52, 56); g.lineTo(44, 56); g.lineTo(40, 76);
 g.closePath(); g.fill(); g.stroke();
 g.fillStyle = '#fde047';
 g.fillRect(33, 45, 30, 5);
 } else if (kind === 'SHOULDERS') {
 g.fillStyle = '#475569'; g.strokeStyle = pal.glow; g.lineWidth = 3;
 g.beginPath(); g.arc(32, 48, 17, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill(); g.stroke();
 g.beginPath(); g.arc(64, 48, 17, Math.PI * 0.95, Math.PI * 2.05); g.closePath(); g.fill(); g.stroke();
 g.strokeStyle = '#facc15'; g.lineWidth = 3;
 g.beginPath(); g.moveTo(36, 48); g.lineTo(60, 48); g.stroke();
 } else if (kind === 'BREECHES') {
 g.fillStyle = '#334155'; g.strokeStyle = pal.glow; g.lineWidth = 3;
 g.beginPath();
 g.moveTo(30, 22); g.lineTo(66, 22); g.lineTo(70, 76); g.lineTo(54, 76);
 g.lineTo(48, 44); g.lineTo(42, 76); g.lineTo(26, 76); g.closePath();
 g.fill(); g.stroke();
 g.strokeStyle = '#facc15'; g.lineWidth = 2.6;
 g.beginPath(); g.moveTo(30, 28); g.lineTo(66, 28); g.stroke();
 } else if (kind === 'SHOES') {
 g.fillStyle = '#334155'; g.strokeStyle = pal.glow; g.lineWidth = 3;
 g.beginPath();
 g.moveTo(30, 24); g.lineTo(48, 24); g.lineTo(48, 56); g.lineTo(72, 64);
 g.lineTo(72, 74); g.lineTo(26, 74); g.closePath();
 g.fill(); g.stroke();
 } else {
 g.fillStyle = '#334155'; g.strokeStyle = pal.glow; g.lineWidth = 3;
 g.beginPath();
 g.moveTo(26, 24); g.lineTo(38, 20); g.lineTo(48, 27); g.lineTo(58, 20); g.lineTo(70, 24);
 g.lineTo(76, 38); g.lineTo(66, 44); g.lineTo(64, 74); g.lineTo(32, 74); g.lineTo(30, 44); g.lineTo(20, 38);
 g.closePath(); g.fill(); g.stroke();
 g.fillStyle = '#fde047';
 g.beginPath(); g.arc(48, 45, 6, 0, Math.PI * 2); g.fill();
 }

 var url = cv.toDataURL('image/png');
 s11c.iconCache[cacheKey] = url;
 return url;
 }

 function syncDistinctGearArtworkInArmory() {
 if (typeof document === 'undefined') return;
 var gd = document.getElementById('gear-drawer');
 if (!gd || !gd.classList.contains('open')) return;
 var ss = resolveSaveStore();
 if (!ss || !ss.profile) return;

 var p = ss.profile;
 var cid = p.activeClassId || 'ironclad_vanguard';
 var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
 var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
 var bag = p.inventory || [];
 var vault = p.houseVault || [];

 var findItemById = function (iid) {
 if (!iid) return null;
 if (eqW && (eqW.itemId === iid || eqW.id === iid || iid === 'WEAPON')) return eqW;
 var slots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
 for (var s = 0; s < slots.length; s++) {
 var a = eqA[slots[s]];
 if (a && (a.itemId === iid || a.id === iid || iid === slots[s])) return a;
 }
 for (var b = 0; b < bag.length; b++) {
 if (bag[b] && (bag[b].itemId === iid || bag[b].id === iid)) return bag[b];
 }
 for (var v = 0; v < vault.length; v++) {
 if (vault[v] && (vault[v].itemId === iid || vault[v].id === iid)) return vault[v];
 }
 return null;
 };

 var rows = gd.querySelectorAll('[data-inspectid], [data-inspectbag], #gd-equipped-slots .slot-row, #gd-bag-list .slot-row');
 var slotOrder = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
 for (var i = 0; i < rows.length; i++) {
 var row = rows[i];
 if (!row || row.style.display === 'none') continue;
 var iid = row.getAttribute('data-inspectbag') || row.getAttribute('data-inspectid') || '';
 var itObj = findItemById(iid);
 if (!itObj && row.parentElement && row.parentElement.id === 'gd-equipped-slots' && i < slotOrder.length) {
 var sk = slotOrder[i];
 itObj = (sk === 'WEAPON') ? (eqW || { weaponId: (CLASS_DEFAULT_WPN[cid] || 'sword_shield'), rarity: 'RAGTAG_WORN' }) : (eqA[sk] || { slot: sk, rarity: 'RAGTAG_WORN' });
 }
 if (!itObj) continue;

 var artKey = resolveItemVisualKind(itObj) + ':' + (itObj.rarity || 'COMMON_IRON');
 row.classList.add('v11c-has-art');
 var img = row.querySelector('.v11c-gear-art-thumb');
 if (!img) {
 img = document.createElement('img');
 img.className = 'v11c-gear-art-thumb';
 img.alt = '';
 var firstChild = row.firstElementChild || row.firstChild;
 if (firstChild && firstChild.tagName === 'DIV') {
 firstChild.style.display = 'flex';
 firstChild.style.alignItems = 'center';
 firstChild.insertBefore(img, firstChild.firstChild);
 } else {
 row.insertBefore(img, firstChild);
 }
 }
 if (img.dataset.artKey !== artKey) {
 img.dataset.artKey = artKey;
 img.src = getDistinctGearArtworkDataUrl(itObj);
 }
 }

 var insp = document.getElementById('gd-inspector-card');
 if (insp) {
 var GS52 = root.LFGGearSets52;
 var selId = (GS52 && GS52.state && GS52.state.lastInspectedItemId) || '';
 var inspItem = findItemById(selId) || eqW || eqA.CHEST || bag[0] || null;
 if (inspItem) {
 var iKey = resolveItemVisualKind(inspItem) + ':' + (inspItem.rarity || 'COMMON_IRON');
 var iImg = insp.querySelector('.v11c-insp-art-thumb');
 var topHdr = insp.firstElementChild;
 if (!iImg && topHdr) {
 iImg = document.createElement('img');
 iImg.className = 'v11c-insp-art-thumb';
 iImg.alt = '';
 topHdr.style.display = 'flex';
 topHdr.style.alignItems = 'center';
 topHdr.style.gap = '9px';
 topHdr.insertBefore(iImg, topHdr.firstChild);
 }
 if (iImg && iImg.dataset.artKey !== iKey) {
 iImg.dataset.artKey = iKey;
 iImg.src = getDistinctGearArtworkDataUrl(inspItem);
 }
 if (topHdr) {
 var isInspWpn = !!(inspItem.weaponId || inspItem.kind === 'WEAPON' || String(inspItem.slot || '').toUpperCase() === 'WEAPON');
 var inspSlotLbl = isInspWpn ? 'WEAPON' : ('ARMOR - ' + String(inspItem.slot || 'CHEST').toUpperCase());
 var kPill = topHdr.querySelector('.v12c-item-kind-pill');
 if (!kPill) {
 kPill = document.createElement('span');
 kPill.className = 'v12c-item-kind-pill ' + (isInspWpn ? 'wpn' : 'arm');
 var stgEl = topHdr.querySelector('strong');
 if (stgEl && stgEl.parentNode) stgEl.parentNode.insertBefore(kPill, stgEl);
 else topHdr.appendChild(kPill);
 }
 kPill.className = 'v12c-item-kind-pill ' + (isInspWpn ? 'wpn' : 'arm');
 if (kPill.textContent !== inspSlotLbl) kPill.textContent = inspSlotLbl;
 }
 }
 }
 for (var bi = 0; bi < rows.length; bi++) {
 var rEl = rows[bi];
 if (!rEl || rEl.style.display === 'none') continue;
 var rid = rEl.getAttribute('data-inspectbag') || rEl.getAttribute('data-inspectid') || '';
 var rItem = findItemById(rid);
 if (!rItem && rEl.parentElement && rEl.parentElement.id === 'gd-equipped-slots' && bi < slotOrder.length) {
 var sk2 = slotOrder[bi];
 rItem = (sk2 === 'WEAPON') ? { kind: 'WEAPON', slot: 'WEAPON' } : { kind: 'ARMOR', slot: sk2 };
 }
 if (!rItem) continue;
 var isW = !!(rItem.weaponId || rItem.kind === 'WEAPON' || String(rItem.slot || '').toUpperCase() === 'WEAPON');
 var kindTxt = isW ? 'WEAPON' : ('ARMOR - ' + String(rItem.slot || 'CHEST').toUpperCase());
 var rPill = rEl.querySelector('.v12c-item-kind-pill');
 if (!rPill) {
 var rStrong = rEl.querySelector('strong');
 if (rStrong && rStrong.parentNode) {
 rPill = document.createElement('span');
 rPill.className = 'v12c-item-kind-pill ' + (isW ? 'wpn' : 'arm');
 rStrong.parentNode.insertBefore(rPill, rStrong);
 }
 }
 if (rPill) {
 rPill.className = 'v12c-item-kind-pill ' + (isW ? 'wpn' : 'arm');
 if (rPill.textContent !== kindTxt) rPill.textContent = kindTxt;
 }
 }
 }

 var CLASS_DEFAULT_WPN = {
 ironclad_vanguard: 'sword_shield',
 sanctum_cleric: 'healing_staff',
 arcane_magus: 'fire_staff',
 shadow_skirmisher: 'dual_blades'
 };

 /* ==========================================================================
 * 6. MAP FOG-OF-WAR SEPIA PARCHMENT + CRISP 1:1 CONTINENT ATLAS PLAQUE
 * ========================================================================== */
 function isRegionVisitedAndUnlocked(regionId, ss, w) {
 if (regionId === 'REG_01_ASHENHOLD_BASIN') return { unlocked: true, visited: true, reqLv: 1 };
 var reqLv = REGION_UNLOCK_LVS[regionId] || 10;
 var heroLv = getActiveHeroLevel(ss);
 var unlocked = heroLv >= reqLv;
 var curReg = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
 var discMap = (ss && ss.profile && ss.profile.estates && ss.profile.estates.discoveredRegions) || {};
 var visited = (curReg === regionId) || (unlocked && !!discMap[regionId]);
 return { unlocked: unlocked, visited: visited, reqLv: reqLv, heroLv: heroLv };
 }

 function installMapFogOfWarAndLockOverlay() {
 var VC = root.LFGVfxCompass;
 if (!VC || typeof VC.renderCartographicMapFrame !== 'function' || VC.__v11cFogOfWarPatched) return;
 VC.__v11cFogOfWarPatched = true;

 var origRenderMap = VC.renderCartographicMapFrame;
 VC.renderCartographicMapFrame = function () {
 var out = origRenderMap.apply(this, arguments);
 if (typeof document === 'undefined') return out;
 var modal = document.getElementById('v086-world-map-modal');
 var canvas = document.getElementById('v100-carto-canvas');
 if (!modal || !modal.classList.contains('active') || !canvas) return out;

 var ctx = canvas.getContext('2d');
 if (!ctx) return out;
 var dpr = Math.min(root.devicePixelRatio || 1, 2);
 var cw = canvas.width / dpr;
 var ch = canvas.height / dpr;
 var w = resolveWorld();
 var ss = resolveSaveStore();
 var st = VC.state || {};

 ctx.save();
 ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

 if (st.mapTier === 'CONTINENT') {
 var sx = cw / 1024.0;
 var sy = ch / 640.0;

 /* V232 FIX: Clean baked 1024x640 top-left corner rect ONCE (without overdrawing continent pins!)
 * and draw a crisp 1:1 native-aspect "THE SIX LANDS ATLAS" plaque so widescreen never squishes text! */
 if (st.continentCanvas && st.continentCanvas.getContext && !st.continentCanvas.__v232TitleCleaned) {
 st.continentCanvas.__v232TitleCleaned = true;
 var bCtx = st.continentCanvas.getContext('2d');
 if (bCtx) {
 var seaSample = '#121d30';
 try {
 var sp = bCtx.getImageData(16, 86, 1, 1).data;
 if (sp && sp[3] > 0) seaSample = 'rgb(' + sp[0] + ',' + sp[1] + ',' + sp[2] + ')';
 } catch (_) {}
 bCtx.save();
 bCtx.fillStyle = seaSample;
 bCtx.fillRect(10, 10, 276, 60);
 bCtx.restore();
 ctx.drawImage(st.continentCanvas, 10, 10, 276, 60, 10 * sx, 10 * sy, 276 * sx, 60 * sy);
 }
 }
 ctx.fillStyle = 'rgba(14, 12, 26, 0.95)';
 ctx.strokeStyle = '#d4af37';
 ctx.lineWidth = 1.6;
 ctx.fillRect(12, 10, 182, 34);
 ctx.strokeRect(12, 10, 182, 34);
 ctx.fillStyle = '#fde047';
 ctx.font = 'bold 11.5px Georgia, serif';
 ctx.textAlign = 'left';
 ctx.fillText('THE SIX LANDS ATLAS', 20, 24);
 ctx.fillStyle = '#cbd5e1';
 ctx.font = 'bold 8.8px sans-serif';
 ctx.fillText('Tap any Region Crest to Zoom', 20, 36.5);

 Object.keys(CONTINENT_COORDS).forEach(function (rid) {
 var status = isRegionVisitedAndUnlocked(rid, ss, w);
 if (status.unlocked && status.visited) return;
 var c = CONTINENT_COORDS[rid];
 var px = c.x * sx;
 var py = c.y * sy;

 var fg = ctx.createRadialGradient(px, py, 10, px, py, 92 * Math.min(sx, sy) + 34);
 fg.addColorStop(0, status.unlocked ? 'rgba(62, 48, 30, 0.42)' : 'rgba(28, 22, 16, 0.64)');
 fg.addColorStop(0.7, status.unlocked ? 'rgba(62, 48, 30, 0.25)' : 'rgba(28, 22, 16, 0.42)');
 fg.addColorStop(1, 'rgba(28, 22, 16, 0.0)');
 ctx.fillStyle = fg;
 ctx.beginPath();
 ctx.arc(px, py, 92 * Math.min(sx, sy) + 34, 0, Math.PI * 2);
 ctx.fill();

 var badgeY = py - 22;
 ctx.fillStyle = 'rgba(18, 13, 10, 0.94)';
 ctx.strokeStyle = status.unlocked ? '#d97706' : '#ef4444';
 ctx.lineWidth = 1.6;
 var lbl = status.unlocked ? 'UNVISITED' : ('LOCKED LV.' + status.reqLv + '+');
 var bw = status.unlocked ? 74 : 94;
 ctx.fillRect(px - bw * 0.5, badgeY - 9, bw, 17);
 ctx.strokeRect(px - bw * 0.5, badgeY - 9, bw, 17);

 var lx = px - bw * 0.5 + 10;
 ctx.strokeStyle = status.unlocked ? '#fde68a' : '#fca5a5';
 ctx.lineWidth = 1.5;
 ctx.beginPath(); ctx.arc(lx, badgeY - 2.5, 3.0, Math.PI, 0, false); ctx.stroke();
 ctx.fillStyle = status.unlocked ? '#f59e0b' : '#ef4444';
 ctx.fillRect(lx - 3.6, badgeY - 2.2, 7.2, 5.8);

 ctx.fillStyle = status.unlocked ? '#fde68a' : '#fecaca';
 ctx.font = 'bold 8.5px sans-serif';
 ctx.textAlign = 'center';
 ctx.fillText(lbl, px + 5, badgeY + 2.5);
 });
 } else {
 var viewReg = st.mapRegionId || (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
 var rStat = isRegionVisitedAndUnlocked(viewReg, ss, w);
 if (!rStat.unlocked || !rStat.visited) {
 ctx.fillStyle = !rStat.unlocked ? 'rgba(32, 24, 16, 0.46)' : 'rgba(54, 42, 26, 0.28)';
 ctx.fillRect(0, 0, cw, ch);

 var bannerW = Math.min(370, cw - 30);
 var bx = (cw - bannerW) * 0.5;
 var by = 14;
 ctx.fillStyle = 'rgba(18, 12, 12, 0.94)';
 ctx.strokeStyle = !rStat.unlocked ? '#ef4444' : '#f59e0b';
 ctx.lineWidth = 2;
 ctx.fillRect(bx, by, bannerW, 38);
 ctx.strokeRect(bx, by, bannerW, 38);

 ctx.fillStyle = !rStat.unlocked ? '#fecaca' : '#fde68a';
 ctx.font = 'bold 11.5px Georgia, serif';
 ctx.textAlign = 'center';
 ctx.fillText(
 !rStat.unlocked
 ? ('TERRITORY LOCKED -- REQUIRES HERO LV. ' + rStat.reqLv + '+ (CURRENTLY LV. ' + rStat.heroLv + ')')
 : 'FOG OF WAR -- UNVISITED TERRITORY (TRAVEL VIA WAYSHRINE OR BORDER GATE)',
 cw * 0.5,
 by + 16
 );
 ctx.fillStyle = '#cbd5e1';
 ctx.font = 'bold 9.5px sans-serif';
 ctx.fillText('Explore & level up to lift the Fog of War and unlock Fast Travel.', cw * 0.5, by + 31);
 }
 }

 var qPos = resolveActiveQuestMapMarker(w, ss, st);
 if (qPos) {
 var pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.0075);
 var qx = qPos.px * cw;
 var qy = qPos.py * ch;
 ctx.strokeStyle = '#fde047';
 ctx.lineWidth = 2.6;
 ctx.beginPath(); ctx.arc(qx, qy, 12 + pulse * 8, 0, Math.PI * 2); ctx.stroke();
 ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
 ctx.beginPath(); ctx.arc(qx, qy, 10 + pulse * 4, 0, Math.PI * 2); ctx.fill();
 ctx.fillStyle = '#fde047';
 ctx.beginPath(); ctx.arc(qx, qy, 4.5, 0, Math.PI * 2); ctx.fill();

 var tagTxt = 'ACTIVE QUEST: ' + qPos.title.slice(0, 32);
 ctx.font = 'bold 9.5px sans-serif';
 var tw = Math.min(cw - 16, Math.max(128, ctx.measureText(tagTxt).width + 18));
 var txBox = Math.max(8, Math.min(cw - tw - 8, qx - tw * 0.5));
 var tyBox = (qy > 44) ? (qy - 34) : (qy + 18);
 ctx.fillStyle = 'rgba(16, 12, 28, 0.95)';
 ctx.strokeStyle = '#facc15';
 ctx.lineWidth = 1.8;
 ctx.fillRect(txBox, tyBox, tw, 20);
 ctx.strokeRect(txBox, tyBox, tw, 20);
 ctx.fillStyle = '#fef08a';
 ctx.textAlign = 'center';
 ctx.fillText(tagTxt, txBox + tw * 0.5, tyBox + 13.5);
 }

 ctx.restore();
 return out;
 };

 function resolveActiveQuestMapMarker(w, ss, mapState) {
 if (typeof document === 'undefined') return null;
 var pill = document.getElementById('focused-quest-pill');
 var rawTitle = pill ? String(pill.textContent || '').replace(/^Main Quest:\s*/i, '').trim() : '';
 var QN = root.LFGQuestsNpcs;
 var qSt = QN && QN.state;
 var curReg = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
 var targetReg = curReg;
 var wx = 0, wz = 42;

 if (qSt && Array.isArray(qSt.npcs)) {
 var qNpc = qSt.npcs.find(function (n) { return n && (!n.regionId || n.regionId === curReg) && (n.questMarker === 'TURN_IN' || n.questMarker === 'ACTIVE' || n.hasQuest); }) || qSt.npcs[0];
 if (qNpc && Number.isFinite(qNpc.x) && Number.isFinite(qNpc.z)) {
 wx = qNpc.x; wz = qNpc.z;
 targetReg = qNpc.regionId || curReg;
 }
 }
 if (/bridge|vane|outskirts/i.test(rawTitle)) { wx = 3; wz = 45; }
 else if (/reliquary|cathedral|rift/i.test(rawTitle)) { wx = 0; wz = -12; }
 else if (/grotto|cave/i.test(rawTitle)) { wx = -52; wz = -46; }
 else if (/gargant|warden/i.test(rawTitle)) { wx = -64; wz = -24; }

 if (!rawTitle) rawTitle = 'Current Objective';

 if (mapState && mapState.mapTier === 'CONTINENT') {
 var cc = CONTINENT_COORDS[targetReg];
 if (!cc) return null;
 return { px: cc.x / 1024.0, py: cc.y / 640.0, title: rawTitle };
 }
 var viewReg = (mapState && mapState.mapRegionId) || curReg;
 if (viewReg !== targetReg) return null;
 var px = Math.max(0.08, Math.min(0.92, (wx + 130.0) / 260.0));
 var py = Math.max(0.10, Math.min(0.90, (wz + 130.0) / 260.0));
 return { px: px, py: py, title: rawTitle };
 }
 }

 /* ==========================================================================
 * 7. OVERLAND STANDARD TREASURE CHEST GEAR RATE TUNED TO 25% (ZERO BAG BLOAT!)
 * ========================================================================== */
 function installTuned25PctOverlandChestLoot() {
 var P2 = root.LFGPhase2NextGen;
 if (!P2 || typeof P2.unsealOverlandTreasureChest !== 'function' || P2.__v11cChest25Patched) return;
 P2.__v11cChest25Patched = true;

 var origUnseal = P2.unsealOverlandTreasureChest;
 var wrapChestUnseal = function (chest, rngOverride) {
 var w = resolveWorld();
 var ss = (w && w.saveStore) || resolveSaveStore();
 if (!chest || !w || !ss || !ss.profile) return origUnseal.apply(this, arguments);

 var bagBefore = Array.isArray(ss.profile.inventory) ? ss.profile.inventory.length : 0;
 var roll = (typeof rngOverride === 'number') ? rngOverride : Math.random();
 var res = origUnseal.call(P2, chest);
 if (!res) return res;

 if (!chest.isGilded && roll >= 0.25 && Array.isArray(ss.profile.inventory) && ss.profile.inventory.length > bagBefore) {
 var removed = ss.profile.inventory[0];
 if (removed && String(removed.id || '').indexOf('chest_arm_') === 0) {
 ss.profile.inventory.shift();
 ss.profile.temperingFlux = (Number(ss.profile.temperingFlux) || 0) + 1;
 ss.save();
 var lv = getActiveHeroLevel(ss);
 var goldAmt = 35 + lv * 8;
 var xpAmt = 48 + lv * 6;
 showToast('Unsealed ' + chest.label + ': +' + goldAmt + 'g, +2 Bell-Iron, +1 First-Bell Amber, +1 Cinder-Ash (+' + xpAmt + ' XP)!');
 }
 }
 var GS52 = root.LFGGearSets52;
 if (GS52 && typeof GS52.grantCollectiblePotionDrop === 'function') {
 var potRoll = Math.random();
 if (chest.isGilded ? (potRoll < 0.65) : (potRoll < 0.38)) {
 var pDrop = GS52.grantCollectiblePotionDrop(ss, ss.profile.activeClassId, chest.isGilded ? 'GILDED_CHEST' : 'OVERLAND');
 if (pDrop && GS52.syncHudPotionQuickslotButton) GS52.syncHudPotionQuickslotButton();
 }
 }
 return res;
 };

 P2.unsealOverlandTreasureChest = wrapChestUnseal;

 if (typeof document !== 'undefined') {
 var ctxPill = document.getElementById('context-action-pill');
 if (ctxPill && !ctxPill.__v11cChestIntercepted) {
 ctxPill.__v11cChestIntercepted = true;
 ctxPill.addEventListener('click', function (ev) {
 var wNow = resolveWorld();
 var nearC = P2.state && P2.state.nearChest;
 if (wNow && wNow.zone === 'CAMP' && !wNow.inCombat && nearC && Date.now() >= (nearC.respawnAtMs || 0)) {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 P2.state.nearChest = null;
 wrapChestUnseal(nearC);
 }
 }, true);
 }
 }
 }

 /* ==========================================================================
 * 7B. [<- BACK] TO TOME NAVIGATION, 1:1 DRAGGABLE LOOT LOG & PWA (?v=236)
 * ========================================================================== */
 var navHistoryStack = [];

 function openNavLayerById(layerId) {
 if (!layerId || typeof document === 'undefined') return;
 var el = document.getElementById(layerId);
 if (!el) return;
 if (layerId === 'hud-menu-drawer') {
 syncUnifiedAdventurersTomeDrawer();
 el.classList.add('open');
 } else if (layerId === 'gear-drawer') {
 el.classList.add('open');
 } else {
 el.classList.add('active');
 }
 }

 function closeAllActiveModalsExcept(keepId) {
 if (typeof document === 'undefined') return;
 var openModals = document.querySelectorAll('.modal-backdrop.active');
 for (var i = 0; i < openModals.length; i++) {
 if (openModals[i].id && openModals[i].id !== keepId) {
 openModals[i].classList.remove('active');
 }
 }
 }

 function pushModalTransition(fromId, toId) {
 if (fromId && navHistoryStack[navHistoryStack.length - 1] !== fromId) {
 navHistoryStack.push(fromId);
 }
 if (typeof document !== 'undefined' && fromId) {
 var fEl = document.getElementById(fromId);
 if (fEl) fEl.classList.remove('active', 'open');
 }
 if (toId) {
 closeAllActiveModalsExcept(toId);
 openNavLayerById(toId);
 }
 setTimeout(syncTomeBackButtonsOnActiveModals, 18);
 }

 function popModalBackStep(currentModalEl) {
 var VC = root.LFGVfxCompass;
 if (currentModalEl && currentModalEl.id === 'v086-world-map-modal' && VC && VC.state && VC.state.mapTier === 'REGION' && s11c.mapCanBackToContinent) {
 VC.state.mapTier = 'CONTINENT';
 s11c.mapCanBackToContinent = false;
 if (typeof VC.renderCartographicMapFrame === 'function') VC.renderCartographicMapFrame();
 syncTomeBackButtonsOnActiveModals();
 return true;
 }
 if (currentModalEl) {
 currentModalEl.classList.remove('active', 'open');
 }
 while (navHistoryStack.length > 0) {
 var prevId = navHistoryStack.pop();
 if (prevId && (!currentModalEl || prevId !== currentModalEl.id) && document.getElementById(prevId)) {
 closeAllActiveModalsExcept(prevId);
 openNavLayerById(prevId);
 setTimeout(syncTomeBackButtonsOnActiveModals, 18);
 return true;
 }
 }
 return false;
 }

 root.LFGModalStack = {
 stack: navHistoryStack,
 pushTransition: pushModalTransition,
 popBack: popModalBackStep,
 clear: function () { navHistoryStack.length = 0; },
 handleSystemBack: function () {
 if (typeof document === 'undefined') return false;
 var openModals = document.querySelectorAll('.modal-backdrop.active');
 if (openModals.length > 0) {
 var topM = openModals[openModals.length - 1];
 if (!popModalBackStep(topM)) topM.classList.remove('active');
 return true;
 }
 return false;
 }
 };

 function installTomeBackNavigationButtons() {
 if (typeof document === 'undefined') return;
 if (!document.__v14ModalStackTracked) {
 document.__v14ModalStackTracked = true;

 document.addEventListener('click', function (ev) {
 var t = ev.target;
 if (!t || !t.closest) return;

 var isClose = t.closest('[data-closemodal], #v086-map-close-btn, #v100-qj-close-btn, #v090-qm-close-btn, #v100-qm-close, #v100-codex-close, #gd-close-btn, .v100-red-close-btn');
 if (isClose && !t.closest('.v12c-tome-back-btn') && !t.closest('#v13-insp-close-btn')) {
 navHistoryStack.length = 0;
 s11c.mapCanBackToContinent = false;
 return;
 }

 if (t.closest('#v086-world-map-modal')) {
 var VC = root.LFGVfxCompass;
 if (VC && VC.state && VC.state.mapTier === 'CONTINENT') {
 setTimeout(function () {
 if (VC.state.mapTier === 'REGION') {
 s11c.mapCanBackToContinent = true;
 syncTomeBackButtonsOnActiveModals();
 }
 }, 30);
 }
 }

 if (t.closest('#hud-menu-drawer .v085-hub-tile')) {
 navHistoryStack.length = 0;
 navHistoryStack.push('hud-menu-drawer');
 s11c.mapCanBackToContinent = false;
 setTimeout(function () {
 var act = document.querySelectorAll('.modal-backdrop.active');
 for (var i = 0; i < act.length - 1; i++) act[i].classList.remove('active');
 syncTomeBackButtonsOnActiveModals();
 }, 25);
 } else if (t.closest('#v13-prominent-setbook-banner, #v100-card-open-codex, #v100-gear-codex-quickcard')) {
 var gd = document.getElementById('gear-drawer');
 if (gd && gd.classList.contains('open')) {
 gd.classList.remove('open');
 navHistoryStack.push('gear-drawer');
 }
 setTimeout(syncTomeBackButtonsOnActiveModals, 25);
 } else if (t.closest('#v11c-open-world-map-from-set')) {
 navHistoryStack.push('settings-modal');
 setTimeout(syncTomeBackButtonsOnActiveModals, 25);
 } else if (t.closest('#focused-quest-pill') || (t.closest('#v100-quest-journal-modal') && /map|locate/i.test(t.textContent || ''))) {
 var qm = document.getElementById('v100-quest-journal-modal');
 if (qm && qm.classList.contains('active')) {
 qm.classList.remove('active');
 navHistoryStack.push('v100-quest-journal-modal');
 }
 setTimeout(syncTomeBackButtonsOnActiveModals, 35);
 } else if (t.closest('#armory-open-btn, #skills-open-btn, #pg-open-settings-btn, #pg-open-emporium-btn, #v100-minimap-canvas, #compass-ribbon')) {
 navHistoryStack.length = 0;
 s11c.mapCanBackToContinent = false;
 setTimeout(syncTomeBackButtonsOnActiveModals, 25);
 }
 }, true);
 }
 syncTomeBackButtonsOnActiveModals();
 }

 function syncTomeBackButtonsOnActiveModals() {
 if (typeof document === 'undefined') return;
 var modalIds = [
 'v086-world-map-modal', 'v100-quest-journal-modal', 'v090-quest-modal', 'v100-lfg-queue-modal',
 'emporium-modal', 'estate-modal', 'v100-relic-codex-modal',
 'bestiary-modal', 'lobby-modal', 'settings-modal', 'skills-modal'
 ];
 var VC = root.LFGVfxCompass;
 for (var i = 0; i < modalIds.length; i++) {
 var mEl = document.getElementById(modalIds[i]);
 if (!mEl) continue;
 var closeBtn = mEl.querySelector('[data-closemodal], #v086-map-close-btn, #v100-qj-close-btn, #v090-qm-close-btn, #v100-qm-close, #v100-codex-close, .v100-red-close-btn');
 if (!closeBtn || !closeBtn.parentNode) continue;

 var backBtn = mEl.querySelector('.v12c-tome-back-btn');
 if (!backBtn) {
 backBtn = document.createElement('button');
 backBtn.type = 'button';
 backBtn.className = 'btn v12c-tome-back-btn';
 backBtn.innerHTML = '&#8592; Back';
 (function (modalRef) {
 backBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 popModalBackStep(modalRef);
 });
 })(mEl);
 closeBtn.parentNode.insertBefore(backBtn, closeBtn);
 }
 var canStepOutMap = (mEl.id === 'v086-world-map-modal' && VC && VC.state && VC.state.mapTier === 'REGION' && s11c.mapCanBackToContinent);
 var showBack = canStepOutMap || (navHistoryStack.length > 0 && navHistoryStack[navHistoryStack.length - 1] !== mEl.id);
 backBtn.innerHTML = canStepOutMap ? '&#8592; Continent' : '&#8592; Back';
 backBtn.style.display = showBack ? 'inline-flex' : 'none';
 }
 }

 function installBottomDraggableLootLogAndRarityHighlights() {
 if (typeof document === 'undefined') return;
 var ticker = document.getElementById('v100-loot-ticker');
 if (!ticker) return;

 if (!s11c.lootLogHeightPx) {
 var savedH = 0;
 try { savedH = Number(root.localStorage && root.localStorage.getItem('lfg_v12c_loot_h')) || 0; } catch (_) {}
 s11c.lootLogHeightPx = (savedH >= 42 && savedH <= 240) ? savedH : 98;
 }

 if (!ticker.__v14DefaultMinimizedOnce) {
 ticker.__v14DefaultMinimizedOnce = true;
 ticker.classList.add('collapsed');
 var inner0 = document.getElementById('v100-ticker-list');
 if (inner0) inner0.style.display = 'none';
 var hdr0 = ticker.firstElementChild;
 if (hdr0 && hdr0.id !== 'v100-ticker-list' && hdr0.id !== 'v12c-loot-drag-handle') {
 hdr0.style.cursor = 'pointer';
 hdr0.title = 'Tap to Expand / Minimize Loot & Kill Log';
 if (!hdr0.__v14ToggleBound) {
 hdr0.__v14ToggleBound = true;
 hdr0.addEventListener('click', function (ev) {
 ev.stopImmediatePropagation();
 ev.stopPropagation();
 ev.preventDefault();
 var nowCol = ticker.classList.toggle('collapsed');
 var lst = document.getElementById('v100-ticker-list');
 if (lst) lst.style.display = nowCol ? 'none' : 'block';
 if (!nowCol && s11c.lootLogHeightPx) {
 ticker.classList.add('v12c-user-resized');
 ticker.style.setProperty('--v12c-loot-h', Math.max(44, s11c.lootLogHeightPx) + 'px');
 }
 }, true);
 }
 }
 } else {
 var lstSync = document.getElementById('v100-ticker-list');
 if (lstSync) lstSync.style.display = ticker.classList.contains('collapsed') ? 'none' : 'block';
 }

 var handle = document.getElementById('v12c-loot-drag-handle');
 if (!handle) {
 ticker.classList.add('v12c-user-resized');
 ticker.style.setProperty('--v12c-loot-h', s11c.lootLogHeightPx + 'px');

 handle = document.createElement('div');
 handle.id = 'v12c-loot-drag-handle';
 handle.title = 'Drag down to expand Loot & Kill Log, or drag up to shorten / collapse';
 handle.innerHTML = '<span>&#9776; Drag Up / Down to Resize</span>';
 ticker.appendChild(handle);

 handle.style.cssText += ';height:22px !important;pointer-events:auto !important;touch-action:none !important;z-index:20 !important;';
 ticker.style.setProperty('pointer-events', 'auto', 'important');
 var dragActive = false;
 var startY = 0;
 var startH = 98;

 var applyLootDragClientY = function (clientY) {
 if (!dragActive || !Number.isFinite(clientY)) return;
 var dy = clientY - startY;
 var rect = ticker.getBoundingClientRect();
 var topAnchor = Math.max(6, Math.round(rect.top || 6));
 var maxAllowed = Math.min(220, Math.max(115, (Number(root.innerHeight) || 460) - topAnchor - 24));
 var rawNext = Math.round(startH + dy);
 var innerList = document.getElementById('v100-ticker-list');
 if (rawNext < 36) {
 ticker.classList.add('collapsed');
 if (innerList) innerList.style.display = 'none';
 return;
 }
 ticker.classList.remove('collapsed');
 var nextH = Math.max(42, Math.min(maxAllowed, rawNext));
 s11c.lootLogHeightPx = nextH;
 ticker.classList.add('v12c-user-resized');
 ticker.style.setProperty('--v12c-loot-h', nextH + 'px');
 if (innerList) {
 innerList.style.display = 'block';
 innerList.style.setProperty('max-height', Math.max(16, nextH - 42) + 'px', 'important');
 }
 };

 var beginDrag = function (clientY, ev) {
 if (ev) {
 ev.stopImmediatePropagation();
 ev.stopPropagation();
 if (ev.cancelable) ev.preventDefault();
 }
 dragActive = true;
 startY = clientY;
 /* V232 AUDIT FIX: Measure actual rendered height first so dragging UP to shorten responds on pixel 1! */
 var actualH = Math.round(ticker.getBoundingClientRect().height || 0);
 startH = (actualH > 32) ? actualH : (s11c.lootLogHeightPx || 98);
 };

 var endDrag = function (ev) {
 if (!dragActive) return;
 if (ev) ev.stopPropagation();
 dragActive = false;
 try {
 if (root.localStorage) root.localStorage.setItem('lfg_v12c_loot_h', String(s11c.lootLogHeightPx));
 } catch (_) {}
 };

 handle.addEventListener('pointerdown', function (ev) {
 beginDrag(ev.clientY, ev);
 if (handle.setPointerCapture && ev.pointerId !== undefined) {
 try { handle.setPointerCapture(ev.pointerId); } catch (_) {}
 }
 }, true);
 handle.addEventListener('touchstart', function (ev) {
 var tch = ev.touches && ev.touches[0];
 if (tch) beginDrag(tch.clientY, ev);
 }, { capture: true, passive: false });

 root.addEventListener('pointermove', function (ev) {
 if (!dragActive) return;
 ev.stopImmediatePropagation();
 if (ev.cancelable) ev.preventDefault();
 applyLootDragClientY(ev.clientY);
 }, { capture: true, passive: false });
 root.addEventListener('touchmove', function (ev) {
 if (!dragActive) return;
 var tch = ev.touches && ev.touches[0];
 ev.stopImmediatePropagation();
 if (ev.cancelable) ev.preventDefault();
 if (tch) applyLootDragClientY(tch.clientY);
 }, { capture: true, passive: false });
 root.addEventListener('pointerup', endDrag, true);
 root.addEventListener('pointercancel', endDrag, true);
 root.addEventListener('touchend', endDrag, true);
 } else if (ticker.lastElementChild !== handle) {
 ticker.appendChild(handle);
 }

 var QN = root.LFGQuestsNpcs;
 if (QN && !QN.__v12cHistoryExpanded && typeof QN.pushChronicleEntry === 'function' && QN.state) {
 QN.__v12cHistoryExpanded = true;
 s11c.fullChronicleBuffer = Array.isArray(QN.state.tickerEntries) ? QN.state.tickerEntries.slice() : [];
 var origPushChr = QN.pushChronicleEntry;
 QN.pushChronicleEntry = function (txt, colorHex) {
 var res = origPushChr.apply(this, arguments);
 if (txt) {
 s11c.fullChronicleBuffer.push({ text: String(txt), color: colorHex || '#e2e8f0' });
 if (s11c.fullChronicleBuffer.length > 18) {
 s11c.fullChronicleBuffer.splice(0, s11c.fullChronicleBuffer.length - 18);
 }
 var tList = document.getElementById('v100-ticker-list');
 if (tList && s11c.fullChronicleBuffer.length > 7) {
 tList.innerHTML = s11c.fullChronicleBuffer.map(function (it) {
 return '<div class="v100-tick-row" style="color:' + esc(it.color) + ';">&bull; ' + esc(it.text) + '</div>';
 }).join('');
 tList.scrollTop = tList.scrollHeight;
 }
 }
 return res;
 };
 }

 var tListEl = document.getElementById('v100-ticker-list');
 var rows = (tListEl && tListEl.children && tListEl.children.length > 0) ? tListEl.children : ticker.children;
 for (var i = 0; i < rows.length; i++) {
 var r = rows[i];
 if (!r || r.id === 'v12c-loot-drag-handle' || r.__v12cRarityStyled) continue;
 var tx = String(r.textContent || '');
 if (!tx) continue;
 r.__v12cRarityStyled = true;
 if (/Legendary|Gold|Sovereign Seal/i.test(tx)) {
 r.style.borderLeft = '3px solid #facc15';
 r.style.paddingLeft = '5px';
 } else if (/Epic|Purple/i.test(tx)) {
 r.style.borderLeft = '3px solid #c084fc';
 r.style.paddingLeft = '5px';
 } else if (/Rare|Blue|Coffer|Looted/i.test(tx)) {
 r.style.borderLeft = '3px solid #38bdf8';
 r.style.paddingLeft = '5px';
 }
 }
 }

 function scrubCompassHtmlCodes(htmlStr) {
 if (!htmlStr) return '';
 return String(htmlStr)
 .replace(/\bC-0?\d+\s+(\d+m)\b/g, 'Cave $1')
 .replace(/\bD-0?\d+\s+(\d+m)\b/g, 'Dungeon $1')
 .replace(/\bGT-0?\d+\s+(\d+m)\b/g, 'Trial $1');
 }

 function installCompassCaveDungeonScrubberAndMapPolish() {
 if (typeof document === 'undefined') return;
 var ov = document.getElementById('v090-compass-overlay');
 if (ov && !ov.__v12cCaveScrubGuarded) {
 ov.__v12cCaveScrubGuarded = true;
 try {
 var protoDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
 if (protoDesc && protoDesc.set && protoDesc.get) {
 Object.defineProperty(ov, 'innerHTML', {
 configurable: true,
 get: function () { return protoDesc.get.call(this); },
 set: function (val) {
 protoDesc.set.call(this, scrubCompassHtmlCodes(val));
 }
 });
 }
 } catch (_) {}
 if (ov.innerHTML && /\b(?:C|D|GT)-\d+/.test(ov.innerHTML)) {
 ov.innerHTML = scrubCompassHtmlCodes(ov.innerHTML);
 }
 }
 }

 function installOfflinePwaServiceWorkerAndButton() {
 if (!root || root.__v12cPwaInitialized) return;
 root.__v12cPwaInitialized = true;
 root.addEventListener('beforeinstallprompt', function (ev) {
 ev.preventDefault();
 s11c.deferredInstallPrompt = ev;
 mountPwaInstallCardIfReady();
 });
 if (root.navigator && 'serviceWorker' in root.navigator && root.location) {
 var proto = String(root.location.protocol || '');
 var host = String(root.location.hostname || '');
 if (proto === 'https:' || host === 'localhost' || host === '127.0.0.1') {
 try {
 root.navigator.serviceWorker.register('./lfg_sw.js?v=236').catch(function () {});
 } catch (_) {}
 }
 }
 mountPwaInstallCardIfReady();
 }

 function mountPwaInstallCardIfReady() {
 if (typeof document === 'undefined') return;
 var cloudPane = document.getElementById('set-pane-cloud');
 if (!cloudPane || document.getElementById('v12c-pwa-install-card')) return;
 var card = document.createElement('div');
 card.id = 'v12c-pwa-install-card';
 card.className = 'slot-row';
 card.style.cssText = 'justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;border-color:rgba(74,222,128,0.48);';
 card.innerHTML =
 '<div><strong style="color:#86efac;">Install Standalone Fullscreen App (Offline Asset Cache)</strong>' +
 '<div style="font-size:9.8px;color:#cbd5e1;">Caches 3D .GLB rigs, UI scripts &amp; MP3 soundtrack locally on your phone or PC for zero-stutter launch.</div></div>' +
 '<button type="button" class="btn primary" id="v12c-pwa-install-btn">Install App</button>';
 cloudPane.insertBefore(card, cloudPane.firstChild);

 var btn = document.getElementById('v12c-pwa-install-btn');
 if (btn) {
 btn.addEventListener('click', function () {
 if (s11c.deferredInstallPrompt && typeof s11c.deferredInstallPrompt.prompt === 'function') {
 s11c.deferredInstallPrompt.prompt();
 s11c.deferredInstallPrompt = null;
 } else {
 showToast('To install: tap your browser Menu -> "Add to Home Screen" or "Install Looking for Group"!');
 }
 });
 }
 }

 /* ==========================================================================
 * 7C. SKILL GCD DRY-TAP ROLLBACK, HP MODE SETTER GUARDS & CLERIC SCRUB
 * ========================================================================== */
 function installSkillGcdDryTapRollbackGuard() {
 var Eng = root.LFGEngine;
 var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
 if (!CWP || typeof CWP.castSkill !== 'function' || CWP.__v12cGcdDryTapGuarded) return;
 CWP.__v12cGcdDryTapGuarded = true;

 var prevCast = CWP.castSkill;
 CWP.castSkill = function (hero, skillId, opts) {
 var Hyb = root.LFGHybridEso;
 var hySt = Hyb && Hyb.state;
 var prevGcdMs = hySt ? (Number(hySt.skillGcdUntilMs) || 0) : 0;
 var out = prevCast.apply(this, arguments);
 if (out === false && hySt && (Number(hySt.skillGcdUntilMs) || 0) > prevGcdMs) {
 hySt.skillGcdUntilMs = prevGcdMs;
 }
 return out;
 };
 }

 function installZeroFlickerHpModeAndBattleClericScrub() {
 if (typeof document === 'undefined') return;
 var ss = resolveSaveStore();
 var st = (ss && ss.profile && ss.profile.settings) || {};
 var HC = root.LFGHudCombat10B;
 var normMode = (HC && HC.normalizeUnifiedHpMode) ? HC.normalizeUnifiedHpMode : function (m) { return String(m || 'BOTH').toUpperCase(); };
 var enMode = normMode(st.vf6HpReadoutMode || 'BOTH');
 var tmMode = normMode(st.vf6TeammateHpMode || 'BOTH');

 var txtDesc = null;
 try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}

 if (txtDesc && txtDesc.set && txtDesc.get) {
 var guardHpSpan = function (spanEl, getModeFn) {
 if (!spanEl || spanEl.__v12cHpModeGuarded) return;
 spanEl.__v12cHpModeGuarded = true;
 Object.defineProperty(spanEl, 'textContent', {
 configurable: true,
 get: function () { return txtDesc.get.call(this); },
 set: function (val) {
 var mode = getModeFn();
 var s = String(val === undefined || val === null ? '' : val);
 if (mode === 'BAR' || mode === 'NONE') {
 txtDesc.set.call(this, '');
 return;
 }
 if (mode === 'PERCENT') {
 var m = s.match(/(\d+)\s*%/);
 txtDesc.set.call(this, m ? (m[1] + '%') : s);
 return;
 }
 txtDesc.set.call(this, s);
 }
 });
 };

 var partyBox = document.getElementById('v100-clean-party-list');
 if (partyBox) {
 var cards = partyBox.children;
 for (var i = 0; i < cards.length; i++) {
 var hpSp = cards[i] && cards[i].querySelector && cards[i].querySelector('.vp-hp');
 if (hpSp) {
 (function (idx, spRef) {
 guardHpSpan(spRef, function () {
 var wNow = resolveWorld();
 var ssNow = resolveSaveStore();
 var stNow = (ssNow && ssNow.profile && ssNow.profile.settings) || {};
 var mem = wNow && wNow.party && wNow.party[idx];
 var rawM = (mem && mem.isLocal) ? stNow.vf6HpReadoutMode : stNow.vf6TeammateHpMode;
 return normMode(rawM || 'BOTH');
 });
 })(i, hpSp);
 var wCur = resolveWorld();
 var memCur = wCur && wCur.party && wCur.party[i];
 var mCur = (memCur && memCur.isLocal) ? enMode : tmMode;
 if (mCur === 'BAR' || mCur === 'NONE') hpSp.textContent = '';
 else if (mCur === 'PERCENT' && hpSp.textContent.indexOf('(') >= 0) hpSp.textContent = hpSp.textContent;
 }
 }
 }

 var plateRoot = document.getElementById('v100-enemy-plates-root');
 if (plateRoot) {
 var plates = plateRoot.children;
 for (var pi = 0; pi < plates.length; pi++) {
 var pctSp = plates[pi] && plates[pi].querySelector && plates[pi].querySelector('.en-pct');
 if (pctSp) {
 guardHpSpan(pctSp, function () {
 var ssNow = resolveSaveStore();
 var stNow = (ssNow && ssNow.profile && ssNow.profile.settings) || {};
 return normMode(stNow.vf6HpReadoutMode || 'BOTH');
 });
 if (enMode === 'BAR' || enMode === 'NONE') pctSp.textContent = '';
 else if (enMode === 'PERCENT' && pctSp.textContent.indexOf('(') >= 0) pctSp.textContent = pctSp.textContent;
 }
 }
 }
 }

 var scrubRoots = ['v100-char-stats-panel', 'v100-lfg-queue-modal', 'v100-relic-codex-modal', 'gear-drawer'];
 for (var si = 0; si < scrubRoots.length; si++) {
 var rEl = document.getElementById(scrubRoots[si]);
 if (!rEl) continue;
 if (rEl.id === 'gear-drawer' && !rEl.classList.contains('open')) continue;
 if (rEl.classList && rEl.classList.contains('modal-backdrop') && !rEl.classList.contains('active')) continue;
 var leaves = rEl.querySelectorAll('span, strong, div');
 for (var li = 0; li < leaves.length; li++) {
 var lf = leaves[li];
 if (lf.children && lf.children.length > 0) continue;
 var tx = lf.textContent || '';
 if (/\(0(?:\.0)?\s*(?:Enemy\s*)?Dmg[^)]*\)/i.test(tx) || /0\.0\s*Offensive\s*Damage/i.test(tx)) {
 lf.textContent = tx
 .replace(/\s*\(0(?:\.0)?\s*(?:Enemy\s*)?Dmg[^)]*\)/gi, '')
 .replace(/0\.0\s*Offensive\s*Damage/gi, 'Radiant Holy & Sanctuary Support')
 .trim();
 }
 }
 }
 }

 /* ==========================================================================
 * 7D. STEP 14 V233: STICKY BAR 2 PERSISTENCE IN SKILLS TOME (RELEASED ON
 * CLOSE) + POOL-ACCURATE UNLOCKED/TOTAL CATEGORY COUNTERS
 * ========================================================================== */
 function syncSkillsTomeUnlockedCategoryCounts() {
 if (typeof document === 'undefined') return;
 var modal = document.getElementById('skills-modal');
 if (!modal || !modal.classList.contains('active')) return;
 var catBar = document.getElementById('v100-tome-cat-bar') || modal;
 var btns = catBar.querySelectorAll('[data-v9ccat]');
 if (!btns || btns.length === 0) return;

 var Eng = root.LFGEngine;
 var ss = resolveSaveStore();
 if (!Eng || !Eng.SKILL_MAP || !Eng.CLASS_MAP || !Eng.WEAPON_MAP || !ss || !ss.profile) return;
 var p = ss.profile;
 var cid = p.activeClassId || 'ironclad_vanguard';
 var cls = Eng.CLASS_MAP.get(cid);
 if (!cls) return;
 var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
 var unl = (cp && cp.unlockedSkills) || {};

 var allowedWpns = (cls.allowedWeaponTypes || cls.allowedWeapons || ['sword_shield']).slice(0, 2);
 var wpn1Id = allowedWpns[0] || 'sword_shield';
 var wpn2Id = allowedWpns[1] || '';
 var wpn1Def = Eng.WEAPON_MAP.get(wpn1Id);
 var wpn2Def = wpn2Id ? Eng.WEAPON_MAP.get(wpn2Id) : null;

 var classIds = (cls.classSkillPool || cls.classBarSkills || []).slice();
 var wpn1Ids = (wpn1Def && (wpn1Def.weaponSkillPool || wpn1Def.weaponBarSkills || [])).slice() || [];
 var wpn2Ids = (wpn2Def && (wpn2Def.weaponSkillPool || wpn2Def.weaponBarSkills || [])).slice() || [];
 var all30Ids = classIds.concat(wpn1Ids).concat(wpn2Ids);
 var ultIds = all30Ids.filter(function (id) {
 var s = Eng.SKILL_MAP.get(id);
 return !!(s && s.isUltimate);
 });

 var isUnlocked = function (sid) {
 if (!sid) return false;
 if (Array.isArray(unl)) return unl.indexOf(sid) >= 0;
 if (unl && typeof unl.has === 'function') return unl.has(sid);
 if (unl && typeof unl === 'object') {
 var v = unl[sid];
 if (v !== undefined && v !== null && v !== false && v !== 0) return true;
 }
 if (cp && cp.abilityRanks && Number(cp.abilityRanks[sid]) > 0) return true;
 if (cp && cp.skillRanks && Number(cp.skillRanks[sid]) > 0) return true;
 return false;
 };

 var countPool = function (arr) {
 var uCnt = 0;
 for (var j = 0; j < arr.length; j++) {
 if (isUnlocked(arr[j])) uCnt++;
 }
 return [uCnt, arr.length];
 };

 var pairsByCat = {
 ALL: countPool(all30Ids),
 CLASS: countPool(classIds),
 WPN1: countPool(wpn1Ids),
 WPN2: countPool(wpn2Ids),
 ULT: countPool(ultIds)
 };

 for (var i = 0; i < btns.length; i++) {
 var btn = btns[i];
 var k = String(btn.getAttribute('data-v9ccat') || '').toUpperCase();
 var pair = pairsByCat[k];
 if (!pair || pair[1] <= 0) continue;
 var txt = String(btn.textContent || '');
 var nextTxt = /\(\d+(?:\/\d+)?\)\s*$/.test(txt)
 ? txt.replace(/\(\d+(?:\/\d+)?\)\s*$/, '(' + pair[0] + '/' + pair[1] + ')')
 : (txt.trim() + ' (' + pair[0] + '/' + pair[1] + ')');
 if (txt !== nextTxt) btn.textContent = nextTxt;
 }
 }

 function installV232StickySkillsBarAndCounts() {
 var Eng = root.LFGEngine;
 var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
 if (CWP && typeof CWP.rebuildPartyFromProfile === 'function' && !CWP.__v232PreserveBarHooked) {
 CWP.__v232PreserveBarHooked = true;
 var origRebuild = CWP.rebuildPartyFromProfile;
 CWP.rebuildPartyFromProfile = function () {
 var prevH = this.getLocalHero ? this.getLocalHero() : null;
 var skModal = typeof document !== 'undefined' ? document.getElementById('skills-modal') : null;
 var skOpen = !!(skModal && skModal.classList.contains('active'));
 if (!skOpen && this.__v232TomeEditingBar) {
 this.__v232TomeEditingBar = null;
 }
 var keepBar = (skOpen && this.__v232TomeEditingBar)
 ? this.__v232TomeEditingBar
 : ((prevH && Number(prevH.activeBar) === 2) ? 2 : 1);
 var res = origRebuild.apply(this, arguments);
 var nextH = this.getLocalHero ? this.getLocalHero() : null;
 if (nextH) nextH.activeBar = (Number(keepBar) === 2) ? 2 : 1;
 return res;
 };
 }

 var S120 = root.LFGSkills120;
 if (S120 && typeof S120.renderFull20SkillAbilityTome === 'function' && !S120.__v233CountsWrapped) {
 S120.__v233CountsWrapped = true;
 var origRenderTome = S120.renderFull20SkillAbilityTome;
 S120.renderFull20SkillAbilityTome = function () {
 var w = resolveWorld();
 var lh = w && w.getLocalHero ? w.getLocalHero() : null;
 if (w && w.__v232TomeEditingBar && lh) {
 lh.activeBar = (Number(w.__v232TomeEditingBar) === 2) ? 2 : 1;
 }
 var r = origRenderTome.apply(this, arguments);
 syncSkillsTomeUnlockedCategoryCounts();
 return r;
 };
 }

 if (typeof document !== 'undefined' && !document.__v232SkillsBarCaptureBound) {
 document.__v232SkillsBarCaptureBound = true;
 document.addEventListener('click', function (ev) {
 var t = ev.target;
 if (!t || !t.closest) return;
 var w = resolveWorld();
 if (!w) return;

 if (t.id === 'skills-modal' && t.classList.contains('modal-backdrop')) {
 /* V235: Prevent accidental edge/backdrop tap from closing Skills Tome while assigning Bar 2 slots! */
 ev.stopImmediatePropagation();
 ev.stopPropagation();
 ev.preventDefault();
 return;
 }
 if (t.closest('[data-closemodal="skills-modal"]')) {
 w.__v232TomeEditingBar = null;
 return;
 }
 if (t.closest('#skills-open-btn')) {
 var lh0 = w.getLocalHero ? w.getLocalHero() : null;
 w.__v232TomeEditingBar = (lh0 && Number(lh0.activeBar) === 2) ? 2 : 1;
 setTimeout(syncSkillsTomeUnlockedCategoryCounts, 25);
 return;
 }
 if (t.closest('#bar-swap-btn')) {
 setTimeout(function () {
 var lh1 = w.getLocalHero ? w.getLocalHero() : null;
 var skM = document.getElementById('skills-modal');
 if (lh1 && skM && skM.classList.contains('active')) {
 w.__v232TomeEditingBar = (Number(lh1.activeBar) === 2) ? 2 : 1;
 } else {
 w.__v232TomeEditingBar = null;
 }
 }, 10);
 return;
 }
 var pickBar = t.closest('#skills-modal [data-v9cpickbar], #skills-modal [data-pickbar]');
 if (pickBar) {
 var rawB = pickBar.getAttribute('data-v9cpickbar') || pickBar.getAttribute('data-pickbar');
 var wantB = (Number(rawB) === 2 || String(rawB).toUpperCase() === 'WEAPON') ? 2 : 1;
 w.__v232TomeEditingBar = wantB;
 var lh2 = w.getLocalHero ? w.getLocalHero() : null;
 if (lh2) lh2.activeBar = wantB;
 setTimeout(syncSkillsTomeUnlockedCategoryCounts, 18);
 return;
 }
 if (t.closest('#skills-modal')) {
 if (w.__v232TomeEditingBar) {
 var lh3 = w.getLocalHero ? w.getLocalHero() : null;
 if (lh3) lh3.activeBar = (Number(w.__v232TomeEditingBar) === 2) ? 2 : 1;
 }
 setTimeout(function () {
 var wNow = resolveWorld();
 var hNow = wNow && wNow.getLocalHero ? wNow.getLocalHero() : null;
 var skM2 = document.getElementById('skills-modal');
 if (wNow && skM2 && skM2.classList.contains('active') && wNow.__v232TomeEditingBar && hNow && hNow.activeBar !== wNow.__v232TomeEditingBar) {
 hNow.activeBar = wNow.__v232TomeEditingBar;
 }
 syncSkillsTomeUnlockedCategoryCounts();
 }, 18);
 }
 }, true);
 }
 }

 /* ==========================================================================
 * 8. BOOT & RENDER-LOOP INTEGRATION
 * ========================================================================== */
 function bootStep11cTomeAndUiPolish() {
 installV232StickySkillsBarAndCounts();
 injectStep11cStyles();
 installBestiaryKillTracker();
 installMapFogOfWarAndLockOverlay();
 installTuned25PctOverlandChestLoot();
 syncUnifiedAdventurersTomeDrawer();
 upgradeSettingsSixTabsAndLv50VeteranGate();
 installTomeBackNavigationButtons();
 installBottomDraggableLootLogAndRarityHighlights();
 installCompassCaveDungeonScrubberAndMapPolish();
 installOfflinePwaServiceWorkerAndButton();
 installSkillGcdDryTapRollbackGuard();
 installZeroFlickerHpModeAndBattleClericScrub();

 if (typeof document !== 'undefined' && !document.__v11cClicksBound) {
 document.__v11cClicksBound = true;
 document.addEventListener('click', function (ev) {
 var t = ev.target;
 if (!t || !t.closest) return;
 if (t.closest('#bestiary-open-btn')) {
 setTimeout(renderFullSixLandsMonsterBestiary, 20);
 }
 if (t.closest('#settings-open-btn, #pg-open-settings-btn, #v100-pg-top-set-btn')) {
 setTimeout(upgradeSettingsSixTabsAndLv50VeteranGate, 20);
 }
 if (t.closest('#menu-toggle-btn')) {
 setTimeout(syncUnifiedAdventurersTomeDrawer, 10);
 }
 if (t.closest('#armory-open-btn, [data-inspectbag], [data-inspectid], #gd-tab-bag-btn, #gd-tab-vault-btn')) {
 setTimeout(syncDistinctGearArtworkInArmory, 30);
 }
 }, true);
 }

 var WorldMod = root.LFGWorld;
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (GWM && GWM.prototype && !GWM.prototype.__v11cRenderHooked) {
 GWM.prototype.__v11cRenderHooked = true;
 var prevRf = GWM.prototype.renderFrame;
 var lastUiTick = 0;
 GWM.prototype.renderFrame = function () {
 var out = prevRf.apply(this, arguments);
 var now = Date.now();
 if (now - lastUiTick >= 340) {
 lastUiTick = now;
 installV232StickySkillsBarAndCounts();
 installMapFogOfWarAndLockOverlay();
 installCompassCaveDungeonScrubberAndMapPolish();
 installBottomDraggableLootLogAndRarityHighlights();
 var drOpen = typeof document !== 'undefined' && document.getElementById('hud-menu-drawer') && document.getElementById('hud-menu-drawer').classList.contains('open');
 var setOpen = typeof document !== 'undefined' && document.getElementById('settings-modal') && document.getElementById('settings-modal').classList.contains('active');
 var gdOpen = typeof document !== 'undefined' && document.getElementById('gear-drawer') && document.getElementById('gear-drawer').classList.contains('open');
 var skOpen = typeof document !== 'undefined' && document.getElementById('skills-modal') && document.getElementById('skills-modal').classList.contains('active');
 if (drOpen || !s11c.__tomeSyncedOnce) {
 s11c.__tomeSyncedOnce = true;
 syncUnifiedAdventurersTomeDrawer();
 }
 if (setOpen || !s11c.__setSyncedOnce) {
 s11c.__setSyncedOnce = true;
 upgradeSettingsSixTabsAndLv50VeteranGate();
 }
 if (gdOpen) {
 syncDistinctGearArtworkInArmory();
 }
 if (skOpen) {
 syncSkillsTomeUnlockedCategoryCounts();
 } else {
 var wSk = resolveWorld();
 if (wSk && wSk.__v232TomeEditingBar) wSk.__v232TomeEditingBar = null;
 }
 installSkillGcdDryTapRollbackGuard();
 installZeroFlickerHpModeAndBattleClericScrub();
 syncTomeBackButtonsOnActiveModals();
 }
 return out;
 };
 }
 }

 root.LFGTomeUi11C = {
 version: '1.0.0-OPEN-BETA-V236',
 FULL_BESTIARY_ROSTER: FULL_BESTIARY_ROSTER,
 REGION_UNLOCK_LVS: REGION_UNLOCK_LVS,
 state: s11c,
 resolveItemVisualKind: resolveItemVisualKind,
 getDistinctGearArtworkDataUrl: getDistinctGearArtworkDataUrl,
 isRegionVisitedAndUnlocked: isRegionVisitedAndUnlocked,
 syncUnifiedAdventurersTomeDrawer: syncUnifiedAdventurersTomeDrawer,
 upgradeSettingsSixTabsAndLv50VeteranGate: upgradeSettingsSixTabsAndLv50VeteranGate,
 renderFullSixLandsMonsterBestiary: renderFullSixLandsMonsterBestiary,
 syncDistinctGearArtworkInArmory: syncDistinctGearArtworkInArmory,
 scrubCompassHtmlCodes: scrubCompassHtmlCodes,
 syncTomeBackButtonsOnActiveModals: syncTomeBackButtonsOnActiveModals,
 installBottomDraggableLootLogAndRarityHighlights: installBottomDraggableLootLogAndRarityHighlights,
 installSkillGcdDryTapRollbackGuard: installSkillGcdDryTapRollbackGuard,
 installZeroFlickerHpModeAndBattleClericScrub: installZeroFlickerHpModeAndBattleClericScrub,
 syncSkillsTomeUnlockedCategoryCounts: syncSkillsTomeUnlockedCategoryCounts,
 installV232StickySkillsBarAndCounts: installV232StickySkillsBarAndCounts
 };

 if (typeof document !== 'undefined') {
 if (document.readyState === 'loading') {
 root.addEventListener('DOMContentLoaded', function () {
 setTimeout(bootStep11cTomeAndUiPolish, 125);
 });
 } else {
 setTimeout(bootStep11cTomeAndUiPolish, 125);
 }
 }

  /* ==========================================================================
   * 9. PATCH V234: ARTISAN EMPORIUM AUTO-HYDRATION + FALLBACK CATALOG READER
   *    & QUEST JOURNAL FULL REWARD PREVIEW + 1-TAP [ACCEPT QUEST]
   * ========================================================================== */
  var s234Tome = {
    activeEmpCat: 'ALL',
    inEmpHydrate: false
  };

  function filterEmporiumCatalogV234(catalog, catRaw) {
    var cat = String(catRaw || 'ALL').toUpperCase();
    return catalog.filter(function (it) {
      if (!it) return false;
      if (cat === 'ALL') return true;
      if (cat === 'BUNDLES') return !!it.isBundle;
      if (cat === 'INTERACTIVE') return !!(it.interactiveKind && it.interactiveKind !== 'NONE');
      if (cat === 'EARNABLE') return String(it.tier || '').toUpperCase() === 'EARNABLE';
      return String(it.seasonTag || '').toUpperCase() === cat;
    });
  }

  function hydrateEmporiumModalV234(forceCat) {
    if (typeof document === 'undefined' || s234Tome.inEmpHydrate) return;
    var modal = document.getElementById('emporium-modal');
    if (!modal || !modal.classList.contains('active')) return;
    s234Tome.inEmpHydrate = true;
    try {
      var origGrid = document.getElementById('emp-catalog-grid');
      var activeBtn = modal.querySelector('[data-empcat].primary') || modal.querySelector('[data-empcat="ALL"]');
      var cat = forceCat || (activeBtn && activeBtn.getAttribute('data-empcat')) || s234Tome.activeEmpCat || 'ALL';
      s234Tome.activeEmpCat = cat;

      var targetBtn = modal.querySelector('[data-empcat="' + cat + '"]') || activeBtn;
      var hasNativeItems = origGrid && origGrid.querySelectorAll('[data-empbuy]:not([data-v234fb])').length > 0;
      if (targetBtn && (!hasNativeItems || forceCat)) {
        targetBtn.__v234SyntheticClick = true;
        targetBtn.click();
        targetBtn.__v234SyntheticClick = false;
      }

      var Eng = root.LFGEngine;
      if (origGrid && origGrid.querySelectorAll('[data-empbuy]').length === 0 && Eng && Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) {
        var list = filterEmporiumCatalogV234(Eng.ARTISAN_EMPORIUM_CATALOG, cat);
        origGrid.innerHTML = list.map(function (it) {
          var fid = esc(it.furnId);
          return '<div class="slot-row" data-v234fallbackrow="' + fid + '">' +
            '<strong>' + esc(it.label || it.furnId) + '</strong>' +
            '<button type="button" class="btn" data-empprev="' + fid + '" data-v234fb="prev">3D Preview</button>' +
            '<button type="button" class="btn primary" data-empbuy="' + fid + '" data-v234fb="buy">Commission</button>' +
            (Number(it.baseSchmeckles) > 0 ? '<button type="button" class="btn" data-empgift="' + fid + '" data-v234fb="gift">Gift</button>' : '') +
            '</div>';
        }).join('');

        origGrid.querySelectorAll('[data-v234fb]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            var mode = btn.getAttribute('data-v234fb');
            var fid = btn.getAttribute('data-empbuy') || btn.getAttribute('data-empprev') || btn.getAttribute('data-empgift');
            var ss = resolveSaveStore();
            var w = resolveWorld();
            if (!fid || !ss || !ss.profile) return;

            if (mode === 'prev') {
              if (w && !w.inCombat && typeof w.spawnNewPlacedFurniture === 'function') {
                if (typeof w.clearPreviewGhostFurnishings === 'function') w.clearPreviewGhostFurnishings();
                var pr = w.spawnNewPlacedFurniture(fid, true);
                if (pr && pr.ok) {
                  modal.classList.remove('active');
                  if (root.LFGEstates18 && typeof root.LFGEstates18.openHomeOnlySimpleDecorStudio === 'function') {
                    root.LFGEstates18.openHomeOnlySimpleDecorStudio();
                  }
                }
              }
              return;
            }
            if (mode === 'buy') {
              if (typeof ss.purchaseEmporiumFurnishing === 'function') {
                var res = ss.purchaseEmporiumFurnishing(fid, !!(w && w.inCombat));
                if (res && res.ok) {
                  showToast('Commissioned ' + ((res.item && res.item.label) || fid) + '!');
                } else if (res && res.needSchmeckles) {
                  showToast(res.reason || 'Insufficient Schmeckles -- open Charter Treasury tab!');
                  var trTab = modal.querySelector('[data-emptab="emp-pane-treasury"]');
                  if (trTab) trTab.click();
                } else if (typeof ss.craftStructuralFurnishingWithTallies === 'function') {
                  var cr = ss.craftStructuralFurnishingWithTallies(fid);
                  showToast(cr && cr.ok ? ('Crafted ' + fid + ' with Guild Tally!') : ((res && res.reason) || 'Unable to commission item.'));
                }
              }
              hydrateEmporiumModalV234(cat);
              return;
            }
            if (mode === 'gift' && typeof ss.wrapFurnishingAsFriendGift === 'function') {
              var rec = (document.getElementById('emp-gift-recipient') || {}).value || 'Teammate';
              var gr = ss.wrapFurnishingAsFriendGift(fid, 'Gift from ' + (ss.profile.displayName || 'Friend'), rec);
              var gBox = document.getElementById('emp-wrapped-gift-box');
              if (gr && gr.ok && gBox) {
                gBox.style.display = 'block';
                gBox.value = gr.giftCode;
                showToast('Wrapped single-use GIFT code!');
              } else if (gr && gr.reason) {
                showToast(gr.reason);
              }
            }
          });
        });
      }

      var ssBal = resolveSaveStore();
      if (ssBal && ssBal.profile) {
        var bal = Math.floor(Number(ssBal.profile.schmeckles) || 0);
        var tal = Math.floor(Number(ssBal.profile.furnishingStamps || ssBal.profile.artisanTallies) || 0);
        var b1 = document.getElementById('emp-schmeckle-balance');
        var b2 = document.getElementById('treasury-schmeckle-balance');
        if (b1) b1.textContent = bal + ' Schmeckles | ' + tal + ' Guild Tallies';
        if (b2) b2.textContent = bal + ' Schmeckles';
      }
    } finally {
      s234Tome.inEmpHydrate = false;
    }
  }

  function syncTomeMountLockLabelV234() {
    if (typeof document === 'undefined') return;
    var topMountBtn = document.getElementById('v11c-tome-mount-top-btn');
    var mTxt = document.getElementById('v11c-tome-mount-txt');
    if (!topMountBtn || !mTxt) return;
    var PS = root.LFGPerfSpar11A;
    var earned = (PS && typeof PS.isStarterHorseEarnedV234 === 'function') ? PS.isStarterHorseEarnedV234(resolveSaveStore()) : true;
    if (!earned) {
      topMountBtn.style.opacity = '0.58';
      var lockLbl = 'Mount (Earn via Main Quest)';
      if (mTxt.textContent !== lockLbl) mTxt.textContent = lockLbl;
    }
  }

  function installPatchV234EmporiumAndQuestJournalFixes() {
    if (root.__v234TomeEmpAndQuestInstalled) return;
    root.__v234TomeEmpAndQuestInstalled = true;

    var QN = root.LFGQuestsNpcs;
    if (QN && typeof QN.renderQuestJournalHtml === 'function' && !QN.__v234JournalUpgraded) {
      QN.__v234JournalUpgraded = true;
      var origRenderJournal = QN.renderQuestJournalHtml;
      QN.renderQuestJournalHtml = function (ssArg) {
        var html = origRenderJournal.apply(this, arguments);
        var ss = ssArg || resolveSaveStore();
        if (!ss || !Array.isArray(QN.QUEST_CATALOG)) return html;
        var qr = QN.getQuestRecord ? QN.getQuestRecord(ss) : null;
        if (!qr) return html;

        for (var i = 0; i < QN.QUEST_CATALOG.length; i++) {
          var q = QN.QUEST_CATALOG[i];
          if (!q || qr.completed[q.questId]) continue;
          var isAct = !!(qr.active && qr.active[q.questId]);
          if (!isAct && (!q.prevQuestId || qr.completed[q.prevQuestId])) {
            var cleanT = esc(String(q.title || '').replace(/^(?:MSQ|SQ)-\d+:\s*/i, ''));
            var rwSummary = esc((q.rewards && q.rewards.summary) || '+XP & Gold');
            var oldBtnNeedle = '>' + cleanT + '</div></div><button type="button" class="btn" data-v100mapq="' + esc(q.regionId) + '" style="font-size:9.5px;padding:3px 8px;">Locate on Map</button></div>';
            var newBtnBlock = '>' + cleanT + '</div></div>' +
              '<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">' +
              '<button type="button" class="btn primary" data-v234acceptq="' + esc(q.questId) + '" style="font-size:10.2px;padding:4px 11px;font-weight:900;">Accept Quest</button>' +
              '<button type="button" class="btn" data-v100mapq="' + esc(q.regionId) + '" style="font-size:9.5px;padding:4px 8px;">Map</button>' +
              '</div></div>' +
              '<div style="font-size:9.6px;color:#86efac;font-weight:800;background:rgba(6,78,59,0.28);border:1px solid rgba(74,222,128,0.35);border-radius:6px;padding:4px 7px;">Chronicle Rewards Upon Completion: ' + rwSummary + '</div>';
            if (html.indexOf(oldBtnNeedle) !== -1) {
              html = html.replace(oldBtnNeedle, newBtnBlock);
            }
          }
        }
        return html;
      };

      var origBindJournal = QN.bindQuestJournalContainerEvents;
      QN.bindQuestJournalContainerEvents = function (container, onCloseModal) {
        if (typeof origBindJournal === 'function') origBindJournal.apply(this, arguments);
        if (!container) return;
        container.querySelectorAll('[data-v234acceptq]').forEach(function (btn) {
          btn.addEventListener('click', function (ev) {
            ev.stopPropagation();
            var qid = btn.getAttribute('data-v234acceptq');
            var qDef = QN.QUEST_CATALOG.find(function (x) { return x && x.questId === qid; });
            var ss = resolveSaveStore();
            if (!qDef || !ss) return;
            var qr = QN.getQuestRecord(ss);
            if (!qr.completed[qid] && !qr.active[qid]) {
              qr.active[qid] = { kills: 0, harvests: 0, acceptedAtMs: Date.now() };
              qr.trackedId = qid;
              ss.save();
              var pill = document.getElementById('focused-quest-pill');
              if (pill) {
                var parts = [];
                if (qDef.goals && qDef.goals.kills > 0) parts.push('Foes 0/' + qDef.goals.kills);
                if (qDef.goals && qDef.goals.harvests > 0) parts.push('Gather 0/' + qDef.goals.harvests);
                pill.textContent = (qDef.pinType === 'MSQ' ? 'Main Quest: ' : 'Side Quest: ') + qDef.title + (parts.length ? (' (' + parts.join(' | ') + ')') : '');
              }
              showToast((qDef.pinType === 'MSQ' ? 'Main Quest Accepted: ' : 'Side Quest Accepted: ') + qDef.title + '!');
            }
            container.innerHTML = QN.renderQuestJournalHtml(ss);
            QN.bindQuestJournalContainerEvents(container, onCloseModal);
          });
        });
      };
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var catBtn = t.closest('#emporium-modal [data-empcat]');
        if (catBtn && !catBtn.__v234SyntheticClick) {
          var picked = catBtn.getAttribute('data-empcat') || 'ALL';
          s234Tome.activeEmpCat = picked;
          var allCats = document.querySelectorAll('#emporium-modal [data-empcat]');
          for (var i = 0; i < allCats.length; i++) {
            allCats[i].classList.toggle('primary', allCats[i] === catBtn);
          }
          setTimeout(function () {
            var og = document.getElementById('emp-catalog-grid');
            if (og && og.querySelectorAll('[data-v234fallbackrow]').length > 0) og.innerHTML = '';
            hydrateEmporiumModalV234(picked);
          }, 16);
          return;
        }
        if (t.closest('#emporium-modal [data-emptab="emp-pane-catalog"], #estate-open-emporium-btn, #drawer-emporium-btn, #pg-open-emporium-btn, #furn-open-emporium-btn, #v100-s10d-shop-btn, .v12c-tome-back-btn')) {
          setTimeout(function () { hydrateEmporiumModalV234(); }, 22);
          setTimeout(function () { hydrateEmporiumModalV234(); }, 95);
        }
        if (t.closest('#menu-toggle-btn')) {
          setTimeout(syncTomeMountLockLabelV234, 18);
        }
      }, true);

      var empModal = document.getElementById('emporium-modal');
      if (empModal && typeof MutationObserver !== 'undefined') {
        var empMo = new MutationObserver(function () {
          if (empModal.classList.contains('active')) {
            setTimeout(function () { hydrateEmporiumModalV234(); }, 12);
          }
        });
        empMo.observe(empModal, { attributes: true, attributeFilter: ['class'] });
      }
    }

    setInterval(function () {
      syncTomeMountLockLabelV234();
      var empM = typeof document !== 'undefined' ? document.getElementById('emporium-modal') : null;
      if (empM && empM.classList.contains('active')) {
        var og = document.getElementById('emp-catalog-grid');
        if (og && og.querySelectorAll('[data-empbuy]').length === 0) {
          hydrateEmporiumModalV234();
        }
      }
    }, 350);
  }

  root.LFGTomeUi11C.hydrateEmporiumModalV234 = hydrateEmporiumModalV234;
  setTimeout(installPatchV234EmporiumAndQuestJournalFixes, 145);


  /* ==========================================================================
   * 10. PATCH V236 (v1.0 OPEN BETA):
   *   1. Open Beta Badging Sync (Start Menu, Credits & Modal Headers)
   *   2. Dungeons & Weekly Grand Trials Cleanup (Zero Dev Telemetry / HANDOFF
   *      Token Clutter + Clean 6-Dungeon & 4-Weekly-Grand-Trial Directory)
   *   3. All Artisan Shops Unified & Full 5-Tab 3D Catalog Hydration
   *   4. Compact 3D Gear Drawer (#gear-drawer Zero-Bloat Mobile/PC Layout)
   *   5. Compact Open Adventurer's Tome (#hud-menu-drawer Single-Glance Fit)
   * ========================================================================== */
  var V236_DUNGEON_DIRECTORY = [
    { id: 'D_01_SUNKEN_RELIQUARY', name: 'The Sunken Reliquary', region: 'Ashenhold Basin', minLv: 5, players: '4-Hero Dungeon', drops: 'Reliquary Bell-Warden / Seraph / Astral / Stalker Sets' },
    { id: 'D_02_SOLAR_CISTERN', name: 'Glass-Mirage Cistern', region: 'Qadiran Glass Wastes', minLv: 12, players: '4-Hero Dungeon', drops: 'Smoked-Copper / Sun-Spire / Pyromancer / Viper Sets' },
    { id: 'D_04_FULGURITE_CRAG_KEEP', name: 'Fulgurite Crag Keep', region: 'Steppe Highlands', minLv: 18, players: '4-Hero Dungeon', drops: 'Thunder-Crag / Sky-Choir / Tempest / Gale-Dragoon Sets' },
    { id: 'D_06_SONGSMITH_FOUNDRY', name: 'Songsmith Iron Ziggurat', region: 'Reed-Fen Lowlands', minLv: 24, players: '4-Hero Dungeon', drops: 'Living-Iron / Lifebinder / Resonance / Venomancer Sets' },
    { id: 'D_10_GLACIAL_BASTION', name: 'Frostbridge Glacial Bastion', region: 'Fjord & Sun-Pass', minLv: 32, players: '4-Hero Dungeon', drops: 'Rime-Steel / Aurora Choir / Pale-Pass / Hrim-Fang Sets' },
    { id: 'D_12_ABYSSAL_SEA_VAULT', name: 'Abyssal Sea-Bell Vault', region: 'Tidal Harbor Reach', minLv: 38, players: '4-Hero Dungeon', drops: 'Sea-Bell Dreadnought / Pearl-Chalice / Siren / Corsair Sets' }
  ];

  var V236_GRAND_TRIAL_DIRECTORY = [
    { id: 'GT_01_FIRST_BELL_SANCTUM', name: 'First-Bell Sanctum', region: 'Ashenhold Cathedral', minLv: 50, boss: 'Vael-Leviathan' },
    { id: 'GT_02_SOLAR_ASTROLABE', name: 'Qadiran Solar Astrolabe', region: 'Qadira Sun-Spire', minLv: 50, boss: 'Shahir al-Laza' },
    { id: 'GT_03_RIME_TITAN_BASTION', name: 'Rime-Titan Citadel', region: 'Frostbridge Bastion', minLv: 50, boss: 'Jotun-Voss' },
    { id: 'GT_04_EIDOLON_APEX', name: 'Eidolon Sovereign Apex', region: 'Thalassa Sea-Bell', minLv: 50, boss: 'The First-Bell Eidolon' }
  ];

  var s236 = {
    selectedInstanceId: 'D_01_SUNKEN_RELIQUARY',
    activeQueueTab: 'DUNGEONS',
    empThumbsRefreshedAfterStage4: false,
    gearCompactInitDone: false
  };

  function injectV236CompactBetaStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v236-open-beta-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v236-open-beta-styles';
    st.textContent = [
      /* 1. COMPACT OPEN ADVENTURER'S TOME (#hud-menu-drawer) */
      'html body #hud-menu-drawer {',
      '  top: calc(42px + env(safe-area-inset-top, 0px)) !important;',
      '  right: max(8px, env(safe-area-inset-right, 8px)) !important;',
      '  width: min(376px, 94vw) !important;',
      '  max-height: calc(100dvh - 48px) !important;',
      '  padding: 7px 9px !important; gap: 5px !important;',
      '  border-radius: 12px !important; overflow-y: auto !important;',
      '}',
      'html body #hud-menu-drawer > div:first-child { min-height: 22px !important; }',
      'html body #hud-menu-drawer .v085-audio-bar {',
      '  padding: 4px 7px !important; gap: 3px !important; border-radius: 8px !important;',
      '}',
      'html body #hud-menu-drawer #v085-quick-mute-btn {',
      '  padding: 2px 7px !important; min-width: 68px !important; font-size: 9.6px !important;',
      '}',
      'html body #hud-menu-drawer #v11c-tome-mount-top-btn {',
      '  padding: 4px 8px !important; font-size: 10px !important; border-radius: 7px !important; min-height: 26px !important;',
      '}',
      'html body #hud-menu-drawer .v085-hub-grid {',
      '  display: grid !important; grid-template-columns: repeat(3, minmax(0, 1fr)) !important; gap: 4px !important;',
      '}',
      '@media (max-width: 390px) {',
      '  html body #hud-menu-drawer .v085-hub-grid { grid-template-columns: repeat(2, minmax(0, 1fr)) !important; }',
      '}',
      'html body #hud-menu-drawer .v085-hub-tile, html body #hud-menu-drawer .v085-hub-tile.highlight {',
      '  padding: 5px 6px !important; gap: 5px !important; border-radius: 7px !important;',
      '  font-size: 9.6px !important; min-height: 29px !important; line-height: 1.15 !important;',
      '}',
      'html body #hud-menu-drawer .v085-hub-tile svg {',
      '  width: 14px !important; height: 14px !important; flex-shrink: 0 !important;',
      '}',
      'html body #hud-menu-drawer .v085-hub-tile span {',
      '  overflow: hidden !important; text-overflow: ellipsis !important; white-space: nowrap !important;',
      '}',
      'html body #hud-menu-drawer #unstick-hero-btn, html body #hud-menu-drawer #return-title-btn {',
      '  padding: 3px 6px !important; font-size: 9.4px !important; min-height: 24px !important;',
      '}',

      /* 2. COMPACT 3D GEAR DRAWER (#gear-drawer) */
      'html body #gear-drawer {',
      '  width: min(432px, 92vw) !important; padding: 7px 9px !important; gap: 5px !important;',
      '}',
      'html body #gear-drawer > div:first-child {',
      '  padding: 4px 2px 6px 2px !important;',
      '}',
      'html body #gear-drawer > div:first-child strong { font-size: 12px !important; }',
      'html body #gear-drawer #gd-save-l1-btn, html body #gear-drawer #gd-load-l1-btn,',
      'html body #gear-drawer #gd-save-l2-btn, html body #gear-drawer #gd-load-l2-btn,',
      'html body #gear-drawer #gd-autosalvage-btn {',
      '  padding: 2px 6px !important; font-size: 9.2px !important;',
      '}',
      'html body #gear-drawer #v100-xp-progress-banner {',
      '  padding: 3px 7px !important; margin-bottom: 1px !important; border-radius: 6px !important;',
      '}',
      'html body #gear-drawer .v100-stats-sheet {',
      '  padding: 4px 7px !important; gap: 3px 5px !important; font-size: 9.1px !important; border-radius: 7px !important;',
      '}',
      'html body #gear-drawer #v13-stat-tap-tooltip:not(.v236-stat-active) {',
      '  display: none !important;',
      '}',
      'html body #gear-drawer #v100-step10c-stat-explain {',
      '  padding: 3px 7px !important; font-size: 8.6px !important; margin-top: 1px !important; gap: 1px !important;',
      '}',
      'html body #gear-drawer #gd-inspector-card {',
      '  padding: 6px 8px !important; gap: 4px !important; border-radius: 8px !important;',
      '}',
      'html body #gear-drawer .v11c-insp-art-thumb {',
      '  width: 38px !important; height: 38px !important; border-radius: 7px !important;',
      '}',
      'html body #gear-drawer #v13-prominent-setbook-banner {',
      '  padding: 5px 9px !important; border-radius: 8px !important; border-width: 1.5px !important;',
      '}',
      'html body #gear-drawer #v13-prominent-setbook-banner span > span { display: none !important; }',
      'html body #gear-drawer .res-tile-grid {',
      '  grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)) !important; gap: 4px !important;',
      '}',
      'html body #gear-drawer .res-tile {',
      '  padding: 3px 5px !important; border-radius: 6px !important; gap: 1px !important; font-size: 9px !important;',
      '}',
      'html body #gear-drawer #v13-potion-belt-card {',
      '  padding: 4px 6px !important; gap: 3px !important;',
      '}',
      'html body #gear-drawer .v100-sg-card {',
      '  padding: 5px 7px !important; gap: 2px !important; border-radius: 7px !important;',
      '}',
      'html body #gear-drawer #gd-equipped-slots { gap: 3px !important; }',
      'html body #gear-drawer #gd-equipped-slots .slot-row, html body #gear-drawer #gd-bag-list .slot-row {',
      '  padding: 4px 7px !important; font-size: 10px !important; gap: 5px !important; border-radius: 6px !important;',
      '}',
      'html body #gear-drawer .v11c-gear-art-thumb {',
      '  width: 28px !important; height: 28px !important; margin-right: 5px !important; border-radius: 5px !important;',
      '}',
      'html body #gear-drawer #gd-tab-bag-btn, html body #gear-drawer #gd-tab-vault-btn, html body #gear-drawer #v13-tab-wrelics-btn {',
      '  padding: 4px 6px !important; font-size: 9.6px !important;',
      '}',

      /* 3. ARTISAN SHOP COMPACT 2-PANE FIT (#emporium-modal) */
      'html body #emporium-modal .modal-card { gap: 7px !important; padding: 11px 12px !important; }',
      'html body #emporium-modal #v085-emp-tile-grid { max-height: 44vh !important; gap: 6px !important; }',
      'html body #emporium-modal #v085-emp-canvas-wrap { height: 152px !important; }',

      /* 4. DUNGEONS & WEEKLY GRAND TRIALS CLEAN DIRECTORY (#v100-lfg-queue-modal) */
      '.v236-dng-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 6px; }',
      '.v236-dng-card {',
      '  display: flex; flex-direction: column; gap: 3px; padding: 7px 9px; border-radius: 8px; cursor: pointer;',
      '  background: rgba(20, 17, 38, 0.94); border: 1.5px solid rgba(148, 163, 184, 0.30); text-align: left;',
      '}',
      '.v236-dng-card.selected { border-color: #facc15; background: rgba(58, 38, 16, 0.62); box-shadow: 0 0 10px rgba(250, 204, 21, 0.25); }',
      '.v236-dng-card.locked { opacity: 0.62; border-color: rgba(239, 68, 68, 0.38); }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function syncOpenBetaBadgesAndArtisanLabelsV236() {
    if (typeof document === 'undefined') return;
    var pgHeader = document.getElementById('v086-pg-logo-header');
    if (pgHeader) {
      var pills = pgHeader.querySelectorAll('.pill');
      for (var i = 0; i < pills.length; i++) {
        var tx = pills[i].textContent || '';
        if (tx.indexOf('BUILD v1.0') >= 0 || tx.indexOf('?v=235') >= 0) {
          pills[i].textContent = 'v1.0 OPEN BETA (?v=236)';
        }
      }
    }
    var credBadge = document.getElementById('lfg-credits-version-badge');
    if (credBadge && credBadge.children && credBadge.children.length > 1) {
      var sub = credBadge.children[1];
      if (sub && (sub.textContent || '').indexOf('Step14-Launch') >= 0) {
        sub.textContent = 'v1.0 Open Beta (?v=236) | Mixamo .GLB + Tri-Splat Terrain + Medieval Crest | Engine v3.4.0 | 14-Track Audio';
      }
    }

    var pgEmp = document.getElementById('pg-open-emporium-btn');
    if (pgEmp) {
      var stg = pgEmp.querySelector('strong');
      if (stg && stg.textContent !== 'Artisan Shop (3D Decor)') {
        stg.textContent = 'Artisan Shop (3D Decor)';
      } else if (!stg && (pgEmp.textContent || '').indexOf('Emporium') >= 0) {
        pgEmp.textContent = 'Artisan Shop';
      }
    }
    var dockRibbon = document.getElementById('v100-furn-dock-ribbon');
    if (dockRibbon && (dockRibbon.innerHTML || '').indexOf('Artisan Emporium') >= 0) {
      dockRibbon.innerHTML = dockRibbon.innerHTML.replace(/Artisan Emporium/g, 'Artisan Shop');
    }
  }

  function ensureAllArtisanShopsHydratedV236(forceCat) {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('emporium-modal');
    if (!modal || !modal.classList.contains('active')) return;

    var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
    var PS = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state;
    var Eng = root.LFGEngine;
    if (!s236.empThumbsRefreshedAfterStage4 && H85 && H85.empThumbCache && Eng && Eng.__v100Stage4CatalogExpanded && (!PS || PS.mainWebglRenderer || !root.LFGPerfSpar11A.isMobileOrTouchViewport())) {
      s236.empThumbsRefreshedAfterStage4 = true;
      H85.empThumbCache = {};
    }

    hydrateEmporiumModalV234(forceCat);

    var origGrid = document.getElementById('emp-catalog-grid');
    var activeCatBtn = modal.querySelector('[data-empcat].primary') || modal.querySelector('[data-empcat="ALL"]');
    var cat = String(forceCat || (activeCatBtn && activeCatBtn.getAttribute('data-empcat')) || 'ALL').toUpperCase();
    if (origGrid && Eng && Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) {
      var expected = filterEmporiumCatalogV234(Eng.ARTISAN_EMPORIUM_CATALOG, cat);
      var presentMap = {};
      origGrid.querySelectorAll('[data-empbuy]').forEach(function (b) {
        var id = b.getAttribute('data-empbuy');
        if (id) presentMap[id] = true;
      });
      var missing = expected.filter(function (it) { return it && it.furnId && !presentMap[it.furnId]; });
      if (missing.length > 0) {
        missing.forEach(function (it) {
          var fid = esc(it.furnId);
          var row = document.createElement('div');
          row.className = 'slot-row';
          row.setAttribute('data-v236stage4row', it.furnId);
          row.innerHTML =
            '<strong>' + esc(it.label || it.furnId) + '</strong>' +
            '<button type="button" class="btn" data-empprev="' + fid + '">3D Preview</button>' +
            '<button type="button" class="btn primary" data-empbuy="' + fid + '">Commission</button>' +
            (Number(it.baseSchmeckles) > 0 ? '<button type="button" class="btn" data-empgift="' + fid + '">Gift</button>' : '');
          row.querySelectorAll('button').forEach(function (btn) {
            btn.addEventListener('click', function () {
              var ss = resolveSaveStore();
              var w = resolveWorld();
              if (!ss || !ss.profile) return;
              if (btn.hasAttribute('data-empprev')) {
                if (w && !w.inCombat && typeof w.spawnNewPlacedFurniture === 'function') {
                  if (typeof w.clearPreviewGhostFurnishings === 'function') w.clearPreviewGhostFurnishings();
                  var pr = w.spawnNewPlacedFurniture(it.furnId, true);
                  if (pr && pr.ok) {
                    modal.classList.remove('active');
                    if (root.LFGEstates18 && typeof root.LFGEstates18.openHomeOnlySimpleDecorStudio === 'function') {
                      root.LFGEstates18.openHomeOnlySimpleDecorStudio();
                    }
                  }
                }
              } else if (btn.hasAttribute('data-empbuy')) {
                if (String(it.tier || '').toUpperCase() === 'EARNABLE' && typeof ss.craftStructuralFurnishingWithTallies === 'function') {
                  var cr = ss.craftStructuralFurnishingWithTallies(it.furnId);
                  if (cr && cr.ok) {
                    showToast('Claimed ' + it.label + ' via Guild Tally Workshop!');
                  } else if (typeof ss.purchaseEmporiumFurnishing === 'function') {
                    var r2 = ss.purchaseEmporiumFurnishing(it.furnId, !!(w && w.inCombat));
                    showToast((r2 && r2.ok) ? ('Claimed ' + it.label + '!') : ((cr && cr.reason) || (r2 && r2.reason) || 'Need Guild Tally.'));
                  }
                } else if (typeof ss.purchaseEmporiumFurnishing === 'function') {
                  var res = ss.purchaseEmporiumFurnishing(it.furnId, !!(w && w.inCombat));
                  if (res && res.ok) {
                    showToast('Commissioned ' + it.label + '!');
                  } else if (res && res.needSchmeckles) {
                    showToast(res.reason || 'Need Schmeckles -- opening Charter Treasury!');
                    var trTab = modal.querySelector('[data-emptab="emp-pane-treasury"]');
                    if (trTab) trTab.click();
                  } else if (res && res.reason) {
                    showToast(res.reason);
                  }
                }
                ensureAllArtisanShopsHydratedV236(cat);
              } else if (btn.hasAttribute('data-empgift') && typeof ss.wrapFurnishingAsFriendGift === 'function') {
                var rec = (document.getElementById('emp-gift-recipient') || {}).value || 'Teammate';
                var gr = ss.wrapFurnishingAsFriendGift(it.furnId, 'Gift from ' + (ss.profile.displayName || 'Friend'), rec);
                var gBox = document.getElementById('emp-wrapped-gift-box');
                if (gr && gr.ok && gBox) {
                  gBox.style.display = 'block';
                  gBox.value = gr.giftCode;
                  showToast('Wrapped single-use Friend Gift code!');
                } else if (gr && gr.reason) {
                  showToast(gr.reason);
                }
              }
            });
          });
          origGrid.appendChild(row);
        });
      }
    }
  }

  function openCleanDungeonsAndTrialsModalV236() {
    var Hyb = root.LFGHybridEso;
    var GS52 = root.LFGGearSets52;
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!w || !ss || !ss.profile) return;

    var modal = document.getElementById('v100-lfg-queue-modal');
    if (!modal && Hyb && typeof Hyb.__v236OrigOpenQueue === 'function') {
      Hyb.__v236OrigOpenQueue();
      modal = document.getElementById('v100-lfg-queue-modal');
    }
    var body = document.getElementById('v100-qm-body');
    if (!modal || !body) return;

    var hdrStrong = modal.querySelector('.modal-card > div:first-child strong');
    if (hdrStrong) hdrStrong.textContent = 'Dungeons & Weekly Grand Trials';

    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var heroLv = getActiveHeroLevel(ss);
    var vetTier = heroLv >= 50 ? Math.max(0, Number(p.veteranTier) || 0) : 0;
    var ver = (Hyb && typeof Hyb.validatePreQueueLoadout === 'function')
      ? Hyb.validatePreQueueLoadout(w, ss, cid)
      : { roleLabel: 'Hero', weaponId: 'sword_shield', weaponValid: true, setCount: 0, holyTrinityOk: true, verified: heroLv >= 5 };

    if (Hyb && typeof Hyb.mintStatelessRoomHandoffToken === 'function') {
      try { Hyb.mintStatelessRoomHandoffToken('dungeon_instance', { instanceId: s236.selectedInstanceId }); } catch (_) {}
    }

    var selDng = V236_DUNGEON_DIRECTORY.find(function (d) { return d.id === s236.selectedInstanceId; }) || V236_DUNGEON_DIRECTORY[0];
    var selTrial = V236_GRAND_TRIAL_DIRECTORY.find(function (g) { return g.id === s236.selectedInstanceId; }) || null;
    var activeEntry = (s236.activeQueueTab === 'TRIALS') ? (selTrial || V236_GRAND_TRIAL_DIRECTORY[0]) : selDng;
    s236.selectedInstanceId = activeEntry.id;

    var reqLv = activeEntry.minLv || 5;
    var lvOk = heroLv >= reqLv;
    var readyToEnter = !!(ver.weaponValid && ver.holyTrinityOk && lvOk);
    var inDungeonNow = (w.zone === 'DUNGEON');

    var weekKey = (GS52 && typeof GS52.getCurrentMondayUtcWeekKey === 'function') ? GS52.getCurrentMondayUtcWeekKey() : '';
    var resetTxt = (GS52 && typeof GS52.getNextMondayResetCountdownText === 'function') ? GS52.getNextMondayResetCountdownText() : 'Monday 00:00 UTC';
    var lockouts = p.weeklyTrialLockouts || {};

    var tierDropSummary = (s236.activeQueueTab === 'TRIALS')
      ? 'Weekly Coffer: 100% Guaranteed Legendary Gold Raid Set Piece + 1 Sovereign Seal (25% Co-Op Assist Roll after claim)'
      : (vetTier >= 5
        ? 'Active Difficulty: Apex Veteran +5 (Guaranteed Gold Set Piece + 1 Sovereign Seal)'
        : (vetTier >= 1
          ? ('Active Difficulty: Veteran +' + vetTier + ' (Guaranteed Epic Purple Set Piece)')
          : 'Active Difficulty: Normal Tier 0 (Guaranteed Rare Blue Set Piece)'));

    var cardsHtml = (s236.activeQueueTab === 'TRIALS')
      ? V236_GRAND_TRIAL_DIRECTORY.map(function (gt) {
          var isSel = (gt.id === s236.selectedInstanceId);
          var unlocked = (heroLv >= gt.minLv);
          var claimed = !!(weekKey && lockouts[gt.id] === weekKey);
          return '<button type="button" class="v236-dng-card' + (isSel ? ' selected' : '') + (!unlocked ? ' locked' : '') + '" data-v236pickinst="' + gt.id + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">' +
              '<strong style="color:#fde047;font-size:11px;">' + esc(gt.name) + '</strong>' +
              '<span class="pill" style="font-size:8.5px;color:' + (unlocked ? '#facc15' : '#fca5a5') + ';border-color:' + (unlocked ? '#facc15' : '#ef4444') + ';">' +
                (unlocked ? '8-Hero Raid &bull; Lv.50' : 'Locked &bull; Lv.50') +
              '</span>' +
            '</div>' +
            '<div style="font-size:9.2px;color:#93c5fd;font-weight:700;">' + esc(gt.region) + ' &bull; Sovereign: ' + esc(gt.boss) + '</div>' +
            '<div style="font-size:8.9px;color:' + (claimed ? '#fde68a' : '#86efac') + ';font-weight:800;">' +
              (claimed ? ('Weekly Coffer Claimed &bull; 25% Assist Active (Resets ' + esc(resetTxt) + ')') : 'Weekly Coffer Ready: Gold Raid Relic + Sovereign Seal') +
            '</div>' +
          '</button>';
        }).join('')
      : V236_DUNGEON_DIRECTORY.map(function (d) {
          var isSel = (d.id === s236.selectedInstanceId);
          var unlocked = (heroLv >= d.minLv);
          return '<button type="button" class="v236-dng-card' + (isSel ? ' selected' : '') + (!unlocked ? ' locked' : '') + '" data-v236pickinst="' + d.id + '">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;width:100%;">' +
              '<strong style="color:#fef08a;font-size:11px;">' + esc(d.name) + '</strong>' +
              '<span class="pill" style="font-size:8.5px;color:' + (unlocked ? '#86efac' : '#fca5a5') + ';border-color:' + (unlocked ? '#4ade80' : '#ef4444') + ';">' +
                (unlocked ? ('Lv.' + d.minLv + '+ Ready') : ('Requires Lv.' + d.minLv + '+')) +
              '</span>' +
            '</div>' +
            '<div style="font-size:9.1px;color:#93c5fd;font-weight:700;">' + esc(d.region) + ' &bull; 8-Beat 4-Hero Instance</div>' +
            '<div style="font-size:8.7px;color:#cbd5e1;">' + esc(d.drops) + '</div>' +
          '</button>';
        }).join('');

    body.innerHTML =
      '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:5px;border-color:' + (readyToEnter ? 'rgba(74,222,128,0.55)' : 'rgba(245,158,11,0.55)') + ';">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
          '<strong style="color:#fde047;font-size:11.2px;">Party Role &amp; Loadout Readiness (Lv.' + heroLv + ' ' + esc(ver.roleLabel || 'Hero') + ')</strong>' +
          '<span class="pill" style="font-size:9px;color:' + (readyToEnter ? '#4ade80' : '#fbbf24') + ';border-color:' + (readyToEnter ? '#4ade80' : '#f59e0b') + ';">' +
            (readyToEnter ? 'READY TO DEPLOY' : (!lvOk ? ('REQUIRES LV.' + reqLv + '+') : 'WEAPON CHECK')) +
          '</span>' +
        '</div>' +
        '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:4px;font-size:9.4px;">' +
          '<div class="pill">Weapon: <strong style="color:' + (ver.weaponValid ? '#86efac' : '#fca5a5') + ';">' + esc(String(ver.weaponId || '').replace(/_/g, ' ')) + '</strong></div>' +
          '<div class="pill">Armor Set: <strong style="color:#fde047;">' + (ver.setCount || 0) + '/5 Equipped</strong></div>' +
          '<div class="pill">Squad Trinity: <strong style="color:' + (ver.holyTrinityOk ? '#86efac' : '#fca5a5') + ';">1T / 1H / 2DPS</strong></div>' +
        '</div>' +
        '<div style="font-size:9.2px;color:#86efac;font-weight:700;">' + esc(tierDropSummary) + '</div>' +
      '</div>' +

      '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
        '<button type="button" class="btn' + (s236.activeQueueTab === 'DUNGEONS' ? ' primary' : '') + '" id="v236-qtab-dungeons" style="flex:1;padding:5px 8px;font-size:10.4px;">4-Hero Regional Dungeons (6)</button>' +
        '<button type="button" class="btn' + (s236.activeQueueTab === 'TRIALS' ? ' primary' : '') + '" id="v236-qtab-trials" style="flex:1;padding:5px 8px;font-size:10.4px;">8-Hero Weekly Grand Trials (Lv.50)</button>' +
      '</div>' +

      '<div class="v236-dng-grid">' + cardsHtml + '</div>' +

      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding-top:4px;border-top:1px solid rgba(212,175,55,0.25);">' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
          (!ver.weaponValid ? '<button type="button" class="btn" id="v236-qm-autofix-wpn">Equip Class Weapon</button>' : '') +
          '<button type="button" class="btn" id="v236-qm-estates-btn">Visit Primary Estate</button>' +
          (inDungeonNow ? '<button type="button" class="btn" id="v236-qm-leave-dng" style="border-color:#f87171;color:#fecaca;">Leave Current Dungeon</button>' : '') +
        '</div>' +
        '<button type="button" class="btn primary" id="v236-qm-enter-btn"' + (!readyToEnter ? ' disabled' : '') + ' style="padding:6px 14px;font-size:11px;">' +
          (!lvOk ? ('Locked: Requires Lv.' + reqLv + '+') : ('Enter ' + esc(activeEntry.name))) +
        '</button>' +
      '</div>';

    document.getElementById('v236-qtab-dungeons').addEventListener('click', function () {
      s236.activeQueueTab = 'DUNGEONS';
      s236.selectedInstanceId = V236_DUNGEON_DIRECTORY[0].id;
      openCleanDungeonsAndTrialsModalV236();
    });
    document.getElementById('v236-qtab-trials').addEventListener('click', function () {
      s236.activeQueueTab = 'TRIALS';
      s236.selectedInstanceId = V236_GRAND_TRIAL_DIRECTORY[0].id;
      openCleanDungeonsAndTrialsModalV236();
    });

    body.querySelectorAll('[data-v236pickinst]').forEach(function (card) {
      card.addEventListener('click', function () {
        s236.selectedInstanceId = card.getAttribute('data-v236pickinst');
        openCleanDungeonsAndTrialsModalV236();
      });
    });

    var fixBtn = document.getElementById('v236-qm-autofix-wpn');
    if (fixBtn && Hyb && Hyb.CLASS_HYBRID_SPECS) {
      fixBtn.addEventListener('click', function () {
        var spec = Hyb.CLASS_HYBRID_SPECS[cid] || Hyb.CLASS_HYBRID_SPECS.ironclad_vanguard;
        var matchW = (p.inventory || []).find(function (it) {
          return it && spec.lockedWeapons.indexOf(it.weaponId || it.weaponArchetypeId) >= 0;
        });
        if (matchW && typeof ss.equipInventoryItemOutOfCombat === 'function') {
          ss.equipInventoryItemOutOfCombat(matchW.itemId || matchW.id, w.inCombat);
        } else {
          showToast('Complete Watch-Captain Vane\'s first quest or forge a Class Weapon in [Gear] first!');
          return;
        }
        if (typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
        if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
        openCleanDungeonsAndTrialsModalV236();
      });
    }

    var estBtn = document.getElementById('v236-qm-estates-btn');
    if (estBtn) {
      estBtn.addEventListener('click', function () {
        modal.classList.remove('active');
        var eb = document.getElementById('drawer-estates-btn') || document.getElementById('estate-open-btn');
        if (eb) eb.click();
      });
    }

    var leaveBtn = document.getElementById('v236-qm-leave-dng');
    if (leaveBtn) {
      leaveBtn.addEventListener('click', function () {
        modal.classList.remove('active');
        if (typeof w.enterCamp === 'function') {
          w.enterCamp();
          showToast('Returned to Open-World Sanctuary Courtyard.');
        }
      });
    }

    var enterBtn = document.getElementById('v236-qm-enter-btn');
    if (enterBtn) {
      enterBtn.addEventListener('click', function () {
        if (!readyToEnter) return;
        modal.classList.remove('active');
        w.currentInstanceId = activeEntry.id;
        if (typeof w.enterDungeon === 'function') {
          w.enterDungeon(1);
        }
        showToast('Entering ' + activeEntry.name + ' -- Squad Roles Verified!');
      });
    }

    modal.classList.add('active');
    syncTomeBackButtonsOnActiveModals();
  }

  function installCompactGearDrawerBehaviorV236() {
    if (s236.gearCompactInitDone) return;
    var GS52 = root.LFGGearSets52;
    if (GS52 && GS52.state) {
      s236.gearCompactInitDone = true;
      GS52.state.inspectorClosed = true;
    }
    if (typeof document !== 'undefined' && !document.__v236CompactGearBound) {
      document.__v236CompactGearBound = true;
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var statCell = t.closest('#v100-char-stats-panel [data-v13statkey]');
        if (statCell) {
          var tip = document.getElementById('v13-stat-tap-tooltip');
          if (tip) tip.classList.add('v236-stat-active');
        }
      }, false);
    }
  }

  function installPatchV236OpenBetaPolish() {
    if (root.__v236OpenBetaPolishInstalled) return;
    root.__v236OpenBetaPolishInstalled = true;

    injectV236CompactBetaStyles();
    syncOpenBetaBadgesAndArtisanLabelsV236();
    installCompactGearDrawerBehaviorV236();

    var Hyb = root.LFGHybridEso;
    if (Hyb && !Hyb.__v236QueueCleaned) {
      Hyb.__v236QueueCleaned = true;
      Hyb.__v236OrigOpenQueue = Hyb.openHybridQueueModal;
      Hyb.openHybridQueueModal = openCleanDungeonsAndTrialsModalV236;
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest('#v100-hub-queue-tile, [data-tomechap="QUEUE"]')) {
          var w = resolveWorld();
          if (w && w.zone === 'DUNGEON' && !w.inCombat && t.closest('#v100-hub-queue-tile')) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            var dr = document.getElementById('hud-menu-drawer');
            if (dr) dr.classList.remove('open');
            if (typeof w.enterCamp === 'function') {
              w.enterCamp();
              showToast('Returned to Open-World Sanctuary Courtyard.');
            }
            return;
          }
          setTimeout(openCleanDungeonsAndTrialsModalV236, 16);
        }
        if (t.closest('#emporium-modal [data-empcat], #emporium-modal [data-emptab], #estate-open-emporium-btn, #drawer-emporium-btn, #pg-open-emporium-btn, #furn-open-emporium-btn, #emporium-open-btn, #v100-s10d-shop-btn')) {
          setTimeout(function () { ensureAllArtisanShopsHydratedV236(); }, 28);
          setTimeout(function () { ensureAllArtisanShopsHydratedV236(); }, 110);
        }
      }, true);
    }

    setInterval(function () {
      syncOpenBetaBadgesAndArtisanLabelsV236();
      installCompactGearDrawerBehaviorV236();
      var HybNow = root.LFGHybridEso;
      if (HybNow && !HybNow.__v236QueueCleaned) {
        HybNow.__v236QueueCleaned = true;
        HybNow.__v236OrigOpenQueue = HybNow.openHybridQueueModal;
        HybNow.openHybridQueueModal = openCleanDungeonsAndTrialsModalV236;
      }
      var empM = typeof document !== 'undefined' ? document.getElementById('emporium-modal') : null;
      if (empM && empM.classList.contains('active')) {
        ensureAllArtisanShopsHydratedV236();
      }
    }, 380);
  }

  root.LFGTomeUi11C.openCleanDungeonsAndTrialsModalV236 = openCleanDungeonsAndTrialsModalV236;
  root.LFGTomeUi11C.ensureAllArtisanShopsHydratedV236 = ensureAllArtisanShopsHydratedV236;
  setTimeout(installPatchV236OpenBetaPolish, 160);

})(typeof window !== 'undefined' ? window : globalThis);
