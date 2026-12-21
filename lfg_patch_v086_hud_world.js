/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 05.8.6 STEP 2: PARTY ROLE COLORS & THUMBSTICK
 * CLEARANCE, UNIQUE 96-SKILL MEDALLION ATLAS, CLASS/WEAPON BAR TOGGLE, PLAIN-
 * ENGLISH GEAR DRAWER, ILLUSTRATED 2-LEVEL WORLD MAP + WAYSTONE FAST TRAVEL,
 * 2-PANE 3D ESTATES TOUR STOREFRONT & CLEAN 4-CARD CHARTER TREASURY
 * File: lfg_patch_v086_hud_world.js
 * Architecture: Crash-Safe Modular Overlay (DEC-105 / DEC-108)
 *
 * WebGL Context Safety: Reuses a single shared UI preview WebGL context across
 * Emporium & Estates (<= 2 total contexts on page) so Android Chrome never
 * hits mobile active-WebGL-context eviction limits.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_PATCH_V086_HUD_WORLD_APPLIED__) return;
 root.__LFG_PATCH_V086_HUD_WORLD_APPLIED__ = true;

 var hwState = {
 world: null,
 saveStore: null,
 scene: null,
 camera: null,
 gearTab: 'GEAR',
 mapZoomRegionId: null,
 selectedEstateId: null,
 estatePreviewMood: 'GOLDEN_SUNSET',
 estateCardCache: {},
 estateStageGroup: null,
 estateStageRenderer: null,
 estateStageScene: null,
 estateStageCam: null,
 estateYaw: 0.48,
 estatePitch: 0.42,
 estateDragging: false,
 estateLastX: 0,
 estateLastY: 0,
 tourActive: false,
 tourEstateId: null,
 tourFurnishedDemo: false,
 savedPreTourFurnishings: null,
 waystoneGroup: null,
 waystoneScene: null,
 partyRingsGroup: null,
 partyRingMap: {},
 lastPartySig: '',
 lastTickMs: 0,
 skillSvgCache: {}
 };

 root.LFGPatchV086_HudWorld = {
 version: '0.8.6',
 state: hwState,
 openWorldMapModal: openWorldMapModal,
 endEstateTourIfActive: endEstateTourIfActive
 };

 function esc(s) {
 return String(s === undefined || s === null ? '' : s)
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .split('"').join('&quot;');
 }

 function fnvHash(str) {
 var h = 2166136261;
 var s = String(str || '');
 for (var i = 0; i < s.length; i++) {
 h ^= s.charCodeAt(i);
 h = Math.imul(h, 16777619) >>> 0;
 }
 return h >>> 0;
 }

 /* ==========================================================================
 * 1. CANONICAL 4-ROLE VISUAL IDENTITY (DEC-004 / DEC-042)
 * ========================================================================== */
 var ROLE_THEME = {
 ironclad_vanguard: {
 role: 'TANK',
 badge: 'TANK',
 color: '#ef4444',
 soft: '#fca5a5',
 barGrad: 'linear-gradient(90deg,#b91c1c,#ef4444)',
 hex: 0xef4444,
 icon: '<svg viewBox="0 0 20 20" width="13" height="13" fill="currentColor"><path d="M10 1.8L3.5 4.4v5.2c0 4.3 2.8 7.5 6.5 8.7 3.7-1.2 6.5-4.4 6.5-8.7V4.4L10 1.8z"/></svg>'
 },
 sanctum_cleric: {
 role: 'HEALER',
 badge: 'HEAL',
 color: '#facc15',
 soft: '#fef08a',
 barGrad: 'linear-gradient(90deg,#ca8a04,#facc15)',
 hex: 0xfacc15,
 icon: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="10" cy="10" r="7.2"/><path d="M10 5.5v9M5.5 10h9"/></svg>'
 },
 arcane_magus: {
 role: 'MAG_DPS',
 badge: 'MAG',
 color: '#3b82f6',
 soft: '#93c5fd',
 barGrad: 'linear-gradient(90deg,#1d4ed8,#3b82f6)',
 hex: 0x3b82f6,
 icon: '<svg viewBox="0 0 20 20" width="13" height="13" fill="currentColor"><polygon points="10,1.6 12.6,7.4 18.4,10 12.6,12.6 10,18.4 7.4,12.6 1.6,10 7.4,7.4"/></svg>'
 },
 shadow_skirmisher: {
 role: 'STAM_DPS',
 badge: 'STAM',
 color: '#22c55e',
 soft: '#86efac',
 barGrad: 'linear-gradient(90deg,#15803d,#22c55e)',
 hex: 0x22c55e,
 icon: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2"><path d="M3.5 16.5L16 4M12 3.5h4.5V8M16.5 16.5L4 4M8 3.5H3.5V8"/></svg>'
 }
 };

 function getRoleTheme(classId) {
 return ROLE_THEME[classId] || ROLE_THEME.ironclad_vanguard;
 }

 /* ==========================================================================
 * 2. UNIQUE PER-SKILL FRAMED DARK-FANTASY SVG MEDALLION GENERATOR (96+ SKILLS)
 * Guarantees every individual skillId gets a distinct framed MMO icon!
 * ========================================================================== */
 var GLYPH_SHAPES = [
 /* 0: Paladin Kite Shield */
 '<path d="M12 3.2L5.4 5.8v5.4c0 4.5 2.8 7.8 6.6 9.1 3.8-1.3 6.6-4.6 6.6-9.1V5.8L12 3.2z" fill="currentColor" fill-opacity="0.28"/><path d="M12 6.6v9.6M8.5 10.4h7"/>',
 /* 1: Tower Bastion Wall */
 '<path d="M5.5 4.5h3v2h2v-2h3v2h2v-2h3v15h-13v-15z" fill="currentColor" fill-opacity="0.25"/><path d="M9.5 19.5v-5a2.5 2.5 0 0 1 5 0v5"/>',
 /* 2: Iron Grapple Chain */
 '<rect x="3.6" y="9.2" width="6.5" height="5.6" rx="2.8"/><rect x="13.9" y="9.2" width="6.5" height="5.6" rx="2.8"/><line x1="8.4" y1="12" x2="15.6" y2="12"/><path d="M17.5 5.8l2.8 2.4M17.5 18.2l2.8-2.4"/>',
 /* 3: Sunder War-Hammer */
 '<path d="M5.8 4.8h12.4l1.4 3.4-1.4 2.6H5.8L4.4 8.2 5.8 4.8z" fill="currentColor" fill-opacity="0.3"/><path d="M12 10.8v9.8M8.8 20.6h6.4"/>',
 /* 4: War-Horn Taunt */
 '<path d="M3.8 14.4c4.3 0 8.2-2.8 12-8.2l4.4 4.4c-5.4 3.8-8.2 7.6-8.2 10l-8.2-6.2z" fill="currentColor" fill-opacity="0.26"/><path d="M18.2 4.6a4.8 4.8 0 0 1 2.4 4.2"/>',
 /* 5: Crater Leap Slam */
 '<path d="M12 3.5v10.5M8.2 10.2L12 14l3.8-3.8"/><path d="M3.8 17.5l3.4-2.2 2.4 2.6 2.4-2.8 2.4 2.8 2.4-2.6 3.4 2.2"/>',
 /* 6: Broadsword Cleave */
 '<path d="M19.2 4.8l-10.4 10.4-2.8-2.8L16.4 2h2.8v2.8z" fill="currentColor" fill-opacity="0.28"/><path d="M4.4 19.6l3.2-3.2M5.2 12.8l6 6"/>',
 /* 7: Iron Defense Rod */
 '<rect x="10.6" y="3.4" width="2.8" height="17.2" rx="1.2" fill="currentColor" fill-opacity="0.3"/><circle cx="12" cy="6.2" r="3.4"/><path d="M7.5 12h9M8.5 16.5h7"/>',
 /* 8: First-Bell Sanctuary Crown */
 '<path d="M6.8 15.2V10a5.2 5.2 0 0 1 10.4 0v5.2l1.8 2.1H5l1.8-2.1z" fill="currentColor" fill-opacity="0.3"/><circle cx="12" cy="19.5" r="1.5"/><path d="M12 2.6v2"/>',
 /* 9: World-Tree Mend Leaf */
 '<path d="M19.2 4.8C11.6 4.8 5.8 9.2 5.8 16.8c0 1.2.4 2 .4 2s.8.4 2 .4c7.6 0 11-5.8 11-14.4z" fill="currentColor" fill-opacity="0.26"/><path d="M5.8 19.2l9-9"/>',
 /* 10: Winged Healing Chalice */
 '<path d="M7.4 4.6h9.2l-1.4 6.2a3.6 3.6 0 0 1-6.4 0L7.4 4.6z" fill="currentColor" fill-opacity="0.28"/><path d="M12 13.8v5.4M8.6 19.2h6.8M3.8 8.2c1.8-.2 2.6-1.8 2.6-1.8M20.2 8.2c-1.8-.2-2.6-1.8-2.6-1.8"/>',
 /* 11: Chrono Sanctuary Dome */
 '<path d="M3.8 18.2a8.2 8.2 0 0 1 16.4 0H3.8z" fill="currentColor" fill-opacity="0.25"/><path d="M12 4.2v4.4M9.8 6.4h4.4M2.8 18.2h18.4"/>',
 /* 12: Seraph Rescue Tether */
 '<circle cx="6.5" cy="16.5" r="2.6"/><circle cx="17.5" cy="7.5" r="2.6"/><path d="M8.5 14.8c2.5-4.5 4.5-2.5 7-6.2" stroke-dasharray="2.2 1.8"/><path d="M17.5 3.4v1.5M20.2 7.5h1.4"/>',
 /* 13: Tri-Lumen Hovering Orbs */
 '<circle cx="12" cy="6.2" r="2.6" fill="currentColor" fill-opacity="0.35"/><circle cx="6.8" cy="15.4" r="2.6" fill="currentColor" fill-opacity="0.35"/><circle cx="17.2" cy="15.4" r="2.6" fill="currentColor" fill-opacity="0.35"/><circle cx="12" cy="12.4" r="5.6" stroke-dasharray="2 2"/>',
 /* 14: Purewater Cleanse Lotus */
 '<path d="M12 4.2c2.2 2.8 3.4 5.4 3.4 8a3.4 3.4 0 0 1-6.8 0c0-2.6 1.2-5.2 3.4-8z" fill="currentColor" fill-opacity="0.28"/><path d="M12 15.6c-3.6 0-6.4-2.2-7.2-5.4 2.6.4 4.8 1.8 6 3.8M12 15.6c3.6 0 6.4-2.2 7.2-5.4-2.6.4-4.8 1.8-6 3.8"/>',
 /* 15: Dragon-Pyre Flame */
 '<path d="M12 2.8c2.2 3.2 5.6 5.6 5.6 10.2a5.6 5.6 0 0 1-11.2 0c0-2.6 1.4-4.8 3-6.4.2 2 1.3 3 2.3 3 .4-2.2.1-4.5.3-6.8z" fill="currentColor" fill-opacity="0.3"/>',
 /* 16: Falling Meteor Comet */
 '<circle cx="8.4" cy="15.6" r="3.8" fill="currentColor" fill-opacity="0.32"/><path d="M11.2 12.8L19.6 4.4M8.4 10.2l6.8-6.8M13.8 15.6l6.4-6.4"/>',
 /* 17: Forked Storm Bolt */
 '<polygon points="13.4 2.8 5.8 13 11.4 13 10.2 21.2 18.2 10.6 12.6 10.6 13.4 2.8" fill="currentColor" fill-opacity="0.3"/>',
 /* 18: Chain Lightning Arc */
 '<polyline points="4.2 17.5 8.8 10.2 12.4 14.2 16.8 6.4 20.2 8.8"/><circle cx="4.2" cy="17.5" r="1.6" fill="currentColor"/><circle cx="12.4" cy="14.2" r="1.6" fill="currentColor"/><circle cx="20.2" cy="8.8" r="1.6" fill="currentColor"/>',
 /* 19: Glacial Rime Nova */
 '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><polygon points="12,8.4 15.1,10.2 15.1,13.8 12,15.6 8.9,13.8 8.9,10.2" fill="currentColor" fill-opacity="0.3"/>',
 /* 20: Arcane Singularity Gyro */
 '<circle cx="12" cy="12" r="4.6" fill="currentColor" fill-opacity="0.28"/><ellipse cx="12" cy="12" rx="9.2" ry="3.6" transform="rotate(32 12 12)"/><ellipse cx="12" cy="12" rx="9.2" ry="3.6" transform="rotate(-32 12 12)"/>',
 /* 21: Rift-Blink Portal */
 '<ellipse cx="12" cy="12" rx="5.2" ry="8.4" fill="currentColor" fill-opacity="0.24"/><path d="M4.2 12h4.6M15.2 12h4.6M16.8 9.2L19.8 12l-3 2.8"/>',
 /* 22: Twin Curved Sabers */
 '<path d="M4.2 19.2C8.5 15 13 9.5 18.6 4.6M14.6 4.4h4.4v4.4"/><path d="M19.8 19.2C15.5 15 11 9.5 5.4 4.6M9.4 4.4H5v4.4"/>',
 /* 23: Venom Fang Daggers */
 '<path d="M7.6 4.6c1.9 3.4 1.9 8.2-.4 13 3.4-2.4 4.8-6.2 4.8-11 0 4.8 1.4 8.6 4.8 11-2.3-4.8-2.3-9.6-.4-13H7.6z" fill="currentColor" fill-opacity="0.28"/><circle cx="12" cy="19.6" r="1.4" fill="currentColor"/>',
 /* 24: Winged Dragoon Spear */
 '<path d="M12 2.8l3 5.5L12 10.2 9 8.3 12 2.8z" fill="currentColor" fill-opacity="0.32"/><path d="M12 10.2v11M9 8.3L4.6 6.8l1.7 4.2 3.4-.5M15 8.3l4.4-1.5-1.7 4.2-3.4-.5"/>',
 /* 25: Sky-Vault Plunge */
 '<path d="M5.2 13.5c2.2-6.8 11.4-6.8 13.6 0"/><path d="M12 7.2v11.6M8.6 15.4L12 19l3.4-3.6"/><ellipse cx="12" cy="19.8" rx="5.5" ry="1.4"/>',
 /* 26: Shadow Mirage Clone */
 '<circle cx="9.5" cy="7.5" r="2.6"/><path d="M4.8 18.8c0-3 2.1-5.2 4.7-5.2s4.7 2.2 4.7 5.2" fill="currentColor" fill-opacity="0.28"/><circle cx="15.2" cy="8.2" r="2.2" stroke-dasharray="2 1.5"/><path d="M13.5 18.5c.4-2.3 1.9-3.9 3.9-3.9 1.3 0 2.3.7 2.9 1.9" stroke-dasharray="2 1.5"/>',
 /* 27: Whirling Blade Cyclone */
 '<circle cx="12" cy="12" r="2.5" fill="currentColor"/><path d="M12 3.5c4.5 0 7.5 3.2 7.5 6.5M20.5 12c0 4.5-3.2 7.5-6.5 7.5M12 20.5c-4.5 0-7.5-3.2-7.5-6.5M3.5 12c0-4.5 3.2-7.5 6.5-7.5"/>'
 ];

 var SKILL_PALETTES = [
 { bg1: '#450a0a', bg2: '#991b1b', fg: '#fecaca', rim: '#f87171' }, /* 0 Crimson Tank */
 { bg1: '#431407', bg2: '#9a3412', fg: '#fed7aa', rim: '#fb923c' }, /* 1 Ember Bronze */
 { bg1: '#422006', bg2: '#854d0e', fg: '#fef08a', rim: '#facc15' }, /* 2 Lumen Gold */
 { bg1: '#052e16', bg2: '#166534', fg: '#bbf7d0', rim: '#4ade80' }, /* 3 World-Tree Emerald */
 { bg1: '#083344', bg2: '#155e75', fg: '#a5f3fc', rim: '#22d3ee' }, /* 4 Purewater Cyan */
 { bg1: '#172554', bg2: '#1d4ed8', fg: '#bfdbfe', rim: '#60a5fa' }, /* 5 Storm Cerulean */
 { bg1: '#2e1065', bg2: '#6b21a8', fg: '#e9d5ff', rim: '#c084fc' }, /* 6 Astral Violet */
 { bg1: '#3b0764', bg2: '#86198f', fg: '#f5d0fe', rim: '#e879f9' }, /* 7 Sovereign Magenta */
 { bg1: '#064e3b', bg2: '#047857', fg: '#a7f3d0', rim: '#34d399' }, /* 8 Venom Jade */
 { bg1: '#1e293b', bg2: '#334155', fg: '#e2e8f0', rim: '#94a3b8' } /* 9 Steel Iron */
 ];

 var SKILL_MOD_OVERLAYS = [
 '', /* 0 Clean */
 '<circle cx="12" cy="12" r="9.4" stroke-opacity="0.42" stroke-dasharray="2.4 2.4"/>', /* 1 Aura Ring */
 '<polygon points="12,1.6 13.4,3.8 10.6,3.8" fill="currentColor"/><polygon points="12,22.4 13.4,20.2 10.6,20.2" fill="currentColor"/>', /* 2 N/S Points */
 '<circle cx="18.6" cy="5.4" r="1.7" fill="currentColor"/><circle cx="5.4" cy="18.6" r="1.7" fill="currentColor"/>', /* 3 Diagonal Orbs */
 '<path d="M3.2 6.2L6.2 3.2M17.8 3.2l3 3M3.2 17.8l3 3M17.8 20.8l3-3" stroke-width="1.4" stroke-opacity="0.65"/>', /* 4 Corner Filigree */
 '<polygon points="19.2,4.8 21.2,6.8 19.2,8.8 17.2,6.8" fill="currentColor" fill-opacity="0.75"/>', /* 5 NE Diamond */
 '<path d="M4.5 20.8h15" stroke-width="2.2" stroke-opacity="0.55"/>', /* 6 Ground Bar */
 '<circle cx="12" cy="3.1" r="1.4" fill="currentColor"/><circle cx="4.2" cy="17.8" r="1.2" fill="currentColor"/><circle cx="19.8" cy="17.8" r="1.2" fill="currentColor"/>' /* 7 Tri-Star */
 ];

 function selectBaseGlyphForSkill(sk, classId, isUlt, hashVal) {
 var txt = (String(sk.skillId || '') + ' ' + String(sk.displayName || '') + ' ' + String(sk.vfxElement || '') + ' ' + String(sk.desc || '')).toLowerCase();

 if (classId === 'sanctum_cleric') {
 var clericPool = [8, 9, 10, 11, 12, 13, 14];
 if (txt.indexOf('dome') >= 0 || txt.indexOf('sanctuary') >= 0) return 11;
 if (txt.indexOf('tether') >= 0 || txt.indexOf('rescue') >= 0 || txt.indexOf('thread') >= 0) return 12;
 if (txt.indexOf('orb') >= 0 || txt.indexOf('lumen') >= 0) return 13;
 if (txt.indexOf('cleanse') >= 0 || txt.indexOf('water') >= 0 || txt.indexOf('font') >= 0) return 14;
 if (txt.indexOf('tree') >= 0 || txt.indexOf('leaf') >= 0 || txt.indexOf('grove') >= 0) return 9;
 if (txt.indexOf('bell') >= 0 || isUlt) return 8;
 return clericPool[hashVal % clericPool.length];
 }

 if (classId === 'ironclad_vanguard') {
 var tankPool = [0, 1, 2, 3, 4, 5, 6, 7, 8];
 if (txt.indexOf('chain') >= 0 || txt.indexOf('grapple') >= 0 || txt.indexOf('pull') >= 0) return 2;
 if (txt.indexOf('leap') >= 0 || txt.indexOf('crater') >= 0 || txt.indexOf('plunge') >= 0) return 5;
 if (txt.indexOf('horn') >= 0 || txt.indexOf('roar') >= 0 || txt.indexOf('shout') >= 0 || txt.indexOf('taunt') >= 0) return 4;
 if (txt.indexOf('sunder') >= 0 || txt.indexOf('hammer') >= 0 || txt.indexOf('anvil') >= 0) return 3;
 if (txt.indexOf('rod') >= 0 || txt.indexOf('pillar') >= 0) return 7;
 if (txt.indexOf('wall') >= 0 || txt.indexOf('fortress') >= 0 || txt.indexOf('bastion') >= 0) return 1;
 if (txt.indexOf('slash') >= 0 || txt.indexOf('strike') >= 0 || txt.indexOf('blade') >= 0) return 6;
 if (isUlt) return 8;
 return tankPool[hashVal % tankPool.length];
 }

 if (classId === 'arcane_magus') {
 var magPool = [15, 16, 17, 18, 19, 20, 21, 13];
 if (txt.indexOf('meteor') >= 0 || txt.indexOf('comet') >= 0 || txt.indexOf('starfall') >= 0) return 16;
 if (txt.indexOf('fire') >= 0 || txt.indexOf('pyre') >= 0 || txt.indexOf('flame') >= 0 || txt.indexOf('magma') >= 0) return 15;
 if (txt.indexOf('chain') >= 0 || txt.indexOf('arc') >= 0) return 18;
 if (txt.indexOf('storm') >= 0 || txt.indexOf('lightning') >= 0 || txt.indexOf('bolt') >= 0 || txt.indexOf('thunder') >= 0) return 17;
 if (txt.indexOf('frost') >= 0 || txt.indexOf('ice') >= 0 || txt.indexOf('rime') >= 0) return 19;
 if (txt.indexOf('blink') >= 0 || txt.indexOf('rift') >= 0 || txt.indexOf('teleport') >= 0) return 21;
 if (txt.indexOf('orb') >= 0 || txt.indexOf('sphere') >= 0) return 13;
 return magPool[hashVal % magPool.length];
 }

 /* shadow_skirmisher */
 var stamPool = [22, 23, 24, 25, 26, 27, 6, 2];
 if (txt.indexOf('vault') >= 0 || txt.indexOf('plunge') >= 0 || txt.indexOf('dive') >= 0) return 25;
 if (txt.indexOf('spear') >= 0 || txt.indexOf('lance') >= 0 || txt.indexOf('impale') >= 0 || txt.indexOf('javelin') >= 0) return 24;
 if (txt.indexOf('clone') >= 0 || txt.indexOf('mirage') >= 0 || txt.indexOf('shadow') >= 0) return 26;
 if (txt.indexOf('venom') >= 0 || txt.indexOf('poison') >= 0 || txt.indexOf('fang') >= 0 || txt.indexOf('bleed') >= 0) return 23;
 if (txt.indexOf('whirl') >= 0 || txt.indexOf('cyclone') >= 0 || txt.indexOf('flurry') >= 0) return 27;
 if (txt.indexOf('tether') >= 0 || txt.indexOf('hook') >= 0) return 2;
 return stamPool[hashVal % stamPool.length];
 }

 function buildUniqueSkillMedallion(sk, classId, slotIdx, usedGlyphsOnBar) {
 if (!sk) {
 return {
 bg: 'radial-gradient(circle at 35% 30%, #1e293b, #0f172a)',
 rim: '#475569',
 fg: '#64748b',
 svg: '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="6" stroke-dasharray="2 2"/></svg>'
 };
 }

 var sid = String(sk.skillId || sk.displayName || ('slot_' + slotIdx));
 var h = fnvHash(sid + ':' + classId);
 var isUlt = (slotIdx === 4) || !!(sk.isUltimate);

 var gIdx = selectBaseGlyphForSkill(sk, classId, isUlt, h);
 /* Guarantee zero duplicate primary glyphs on the active 5-slot bar! */
 if (usedGlyphsOnBar) {
 var guard = 0;
 while (usedGlyphsOnBar[gIdx] && guard < GLYPH_SHAPES.length) {
 gIdx = (gIdx + 1) % GLYPH_SHAPES.length;
 /* Keep Sanctum Cleric strictly restorative/non-weapon glyphs (indices 8..14, 19, 20) */
 if (classId === 'sanctum_cleric' && (gIdx < 8 || (gIdx > 14 && gIdx !== 20))) {
 gIdx = 8 + ((gIdx + guard) % 7);
 }
 guard++;
 }
 usedGlyphsOnBar[gIdx] = true;
 }

 var palIdx;
 if (isUlt) palIdx = (classId === 'sanctum_cleric') ? 2 : 7;
 else if (classId === 'ironclad_vanguard') palIdx = [0, 1, 9, 2][(h >>> 3) % 4];
 else if (classId === 'sanctum_cleric') palIdx = [2, 3, 4][(h >>> 3) % 3];
 else if (classId === 'arcane_magus') palIdx = [5, 6, 1, 4][(h >>> 3) % 4];
 else palIdx = [3, 8, 1, 0][(h >>> 3) % 4];

 var pal = SKILL_PALETTES[palIdx] || SKILL_PALETTES[0];
 var modIdx = ((h >>> 7) % (SKILL_MOD_OVERLAYS.length - 1)) + 1;
 var rotDeg = ((h >>> 11) % 3 === 0 && (gIdx === 19 || gIdx === 20 || gIdx === 27)) ? 18 : 0;

 var innerSvg =
 '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
 SKILL_MOD_OVERLAYS[modIdx] +
 (rotDeg ? ('<g transform="rotate(' + rotDeg + ' 12 12)">' + GLYPH_SHAPES[gIdx] + '</g>') : GLYPH_SHAPES[gIdx]) +
 '</svg>';

 return {
 bg: 'radial-gradient(circle at 32% 26%, ' + pal.bg2 + ' 0%, ' + pal.bg1 + ' 88%)',
 rim: isUlt ? '#fde047' : pal.rim,
 fg: pal.fg,
 svg: innerSvg
 };
 }

 /* ==========================================================================
 * 3. CSS FOR PARTY CLEARANCE, GEAR TABS, WORLD MAP & 2-PANE 3D ESTATES
 * ========================================================================== */
 function injectHudWorldV086Styles() {
 if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v086-hw-styles')) return;
 var st = document.createElement('style');
 st.id = 'lfg-v086-hw-styles';
 st.textContent = [
 /* 1. Move Party List clear above 144px Left Thumbstick on Mobile Landscape! */
 '#party-frames-wrap {',
 ' top: 38px !important; left: 10px !important; width: 158px !important; gap: 3px !important;',
 ' transition: top 0.18s ease;',
 '}',
 'body.v086-boss-hud-up #party-frames-wrap { top: 84px !important; }',
 '#party-frames .party-row {',
 ' padding: 2px 6px !important; border-radius: 6px !important; font-size: 10px !important;',
 ' background: rgba(12, 10, 24, 0.88) !important;',
 '}',
 '@media (max-height: 440px) {',
 ' #party-frames-wrap { top: 32px !important; transform: scale(0.92); transform-origin: top left; }',
 ' body.v086-boss-hud-up #party-frames-wrap { top: 74px !important; transform: scale(0.86); }',
 '}',

 /* 2. Distinct CLASS vs WEAPON Bar Toggle Pill */
 '#bar-swap-btn {',
 ' width: 60px !important; min-height: 30px; padding: 4px 4px !important;',
 ' font-size: 9.5px !important; font-weight: 900 !important; letter-spacing: 0.4px;',
 ' border-radius: 9px !important;',
 '}',
 '#bar-swap-btn[data-bar-kind="CLASS"] {',
 ' background: linear-gradient(135deg, #1e3a8a, #312e81) !important; border-color: #93c5fd !important; color: #eff6ff !important;',
 '}',
 '#bar-swap-btn[data-bar-kind="WEAPON"] {',
 ' background: linear-gradient(135deg, #7c2d12, #9a3412) !important; border-color: #fde047 !important; color: #fffbeb !important;',
 '}',

 /* 3. Clean 2-Tab Gear & Build Drawer */
 '#v086-gd-mode-tabs { display: flex; gap: 6px; }',
 '.v086-gd-pane { display: flex; flex-direction: column; gap: 7px; }',

 /* 4. 2-Level Illustrated World Map Modal */
 '#v086-world-map-canvas-wrap {',
 ' position: relative; width: 100%; border-radius: 12px; overflow: hidden;',
 ' border: 1.5px solid rgba(250, 204, 21, 0.48); background: #0c1322;',
 '}',
 '#v086-world-map-svg { width: 100%; height: auto; max-height: 54vh; display: block; }',
 '.v086-map-node { cursor: pointer; transition: filter 0.15s ease; }',
 '.v086-map-node:hover { filter: brightness(1.22); }',

 /* 5. 2-Pane Visual 3D Estates Storefront & Tour Banner */
 '#v086-est-two-pane {',
 ' display: grid; grid-template-columns: 1.18fr 1fr; gap: 10px; align-items: start;',
 '}',
 '@media (max-width: 680px) { #v086-est-two-pane { grid-template-columns: 1fr; } }',
 '#v086-est-card-grid {',
 ' display: grid; grid-template-columns: repeat(auto-fill, minmax(155px, 1fr)); gap: 7px;',
 ' max-height: 52vh; overflow-y: auto; padding-right: 3px;',
 '}',
 '.v086-est-card {',
 ' display: flex; flex-direction: column; gap: 4px; padding: 6px; cursor: pointer;',
 ' background: rgba(20, 17, 38, 0.94); border: 1.5px solid rgba(148, 163, 184, 0.30); border-radius: 10px;',
 '}',
 '.v086-est-card.selected { border-color: #facc15; box-shadow: 0 0 12px rgba(250, 204, 21, 0.34); }',
 '.v086-est-card img { width: 100%; height: 84px; object-fit: cover; border-radius: 7px; display: block; }',
 '#v086-est-stage-box {',
 ' display: flex; flex-direction: column; gap: 7px; padding: 9px;',
 ' background: linear-gradient(165deg, rgba(24, 21, 46, 0.98), rgba(12, 10, 24, 0.98));',
 ' border: 1.5px solid rgba(250, 204, 21, 0.55); border-radius: 12px;',
 '}',
 '#v086-est-3d-host {',
 ' position: relative; width: 100%; height: 172px; border-radius: 9px; overflow: hidden;',
 ' background: radial-gradient(circle at 50% 35%, #2b2452 0%, #0b0918 82%);',
 ' border: 1px solid rgba(212, 175, 55, 0.35); touch-action: none; cursor: grab;',
 '}',
 '#v086-estate-tour-banner {',
 ' position: fixed; top: 64px; left: 50%; transform: translateX(-50%); z-index: 16;',
 ' background: linear-gradient(135deg, rgba(15, 23, 42, 0.95), rgba(46, 16, 101, 0.95));',
 ' border: 1.5px solid #fde047; border-radius: 14px; padding: 6px 12px;',
 ' display: none; align-items: center; gap: 7px; flex-wrap: wrap; pointer-events: auto;',
 ' box-shadow: 0 8px 24px rgba(0,0,0,0.7);',
 '}',
 '#v086-estate-tour-banner.active { display: flex; }',

 /* 6. Clean 4-Card Charter Treasury Coffer Tiles */
 '.v086-coffer-card {',
 ' display: flex !important; flex-direction: column; align-items: center; justify-content: center; gap: 3px;',
 ' padding: 10px 8px !important; border-radius: 11px !important; text-align: center;',
 '}'
 ].join('\n');
 document.head.appendChild(st);
 }

 /* ==========================================================================
 * 4. PARTY ROLE COLORS (UI + 3D GROUND ROLE RINGS) & CLASS/WEAPON BAR SYNC
 * ========================================================================== */
 function syncPartyRoleFramesAndSkills() {
 var w = hwState.world || (root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state.world) || (root.LFGPatchV086_Core && root.LFGPatchV086_Core.state.world);
 var ss = hwState.saveStore || (w && w.saveStore) || (root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state.saveStore);
 var Eng = root.LFGEngine;
 if (!w || !Eng) return;
 hwState.world = w;
 if (ss) hwState.saveStore = ss;

 var bossHud = document.getElementById('boss-hud');
 var bossUp = !!(bossHud && bossHud.classList.contains('active'));
 document.body.classList.toggle('v086-boss-hud-up', bossUp);

 var hero = w.getLocalHero ? w.getLocalHero() : null;
 var isCleric = !!(hero && hero.classId === 'sanctum_cleric');

 /* 4A. Color-Coded 4-Role Party List clear of Left Thumbstick */
 var pfBox = document.getElementById('party-frames');
 if (pfBox && Array.isArray(w.party)) {
 var sigParts = [];
 for (var pIdx = 0; pIdx < w.party.length; pIdx++) {
 var pm = w.party[pIdx];
 var ppct = Math.max(0, Math.round((pm.hp / Math.max(1, pm.maxHp)) * 100));
 sigParts.push(pm.id + ':' + pm.classId + ':' + ppct + ':' + (w.selectedUnitId === pm.id ? '1' : '0'));
 }
 var sig = sigParts.join('|');
 if (sig !== hwState.lastPartySig || !pfBox.querySelector('.v086-role-row')) {
 hwState.lastPartySig = sig;
 pfBox.innerHTML = w.party.map(function (m) {
 var th = getRoleTheme(m.classId);
 var pct = Math.max(0, Math.round((m.hp / Math.max(1, m.maxHp)) * 100));
 var crit = pct <= 35;
 var sel = (w.selectedUnitId === m.id);
 return '<div class="party-row v086-role-row' + (sel ? ' selected' : '') + '" data-partyid="' + esc(m.id) + '" ' +
 'style="border-left:3.5px solid ' + th.color + ';border-color:' + (sel ? '#fde047' : (th.color + '66')) + ';">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
 '<span style="display:inline-flex;align-items:center;gap:4px;min-width:0;">' +
 '<span style="color:' + th.color + ';display:inline-flex;flex-shrink:0;">' + th.icon + '</span>' +
 '<strong style="color:#f8fafc;font-size:10px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(m.name) + '</strong>' +
 '</span>' +
 '<span style="font-size:9.5px;font-weight:900;color:' + (crit ? '#f87171' : th.soft) + ';">' + pct + '%</span>' +
 '</div>' +
 '<div class="bar-track" style="height:4px;margin-top:2px;">' +
 '<div class="bar-fill" style="width:' + pct + '%;background:' + (crit ? '#ef4444' : th.barGrad) + ';"></div>' +
 '</div>' +
 '</div>';
 }).join('');

 pfBox.querySelectorAll('[data-partyid]').forEach(function (r) {
 r.addEventListener('click', function () {
 w.selectedUnitId = r.dataset.partyid;
 if (isCleric && hero && typeof w.performPrimaryAction === 'function') {
 w.performPrimaryAction(hero, false);
 }
 });
 });
 }
 }

 if (!hero) return;
 var cid = (ss && ss.profile && ss.profile.activeClassId) || hero.classId || 'ironclad_vanguard';

 /* 4B. Distinct CLASS vs WEAPON Bar Swap Label (Replaces BAR 1 / BAR 2) */
 var swapBtn = document.getElementById('bar-swap-btn');
 if (swapBtn) {
 var bNum = hero.activeBar || 1;
 var kind = (bNum === 1) ? 'CLASS' : 'WEAPON';
 /* Lock v085 dataset guard so v085 never overwrites CLASS / WEAPON back to BAR 1 / BAR 2 */
 swapBtn.dataset.v085Bar = String(bNum);
 if (swapBtn.dataset.barKind !== kind) {
 swapBtn.dataset.barKind = kind;
 swapBtn.innerHTML =
 '<span style="display:inline-flex;align-items:center;gap:3px;">' +
 '<svg viewBox="0 0 20 20" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 6h10l-2.5-2.5M15 14H5l2.5 2.5"/></svg>' +
 '<span>' + kind + '</span>' +
 '</span>';
 }
 }

 /* 4C. Unique Framed SVG Medallion per Individual skillId across all 5 Bar Slots */
 var actBar = w.getBarSkillIds ? (w.getBarSkillIds(hero, hero.activeBar) || [null, null, null, null, null]) : [null, null, null, null, null];
 var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
 var usedGlyphsOnBar = {};

 for (var i = 0; i < btns.length && i < 5; i++) {
 var btn = btns[i];
 var sid = actBar[i];
 var sk = (sid && w.getEffectiveSkillForHero) ? w.getEffectiveSkillForHero(hero, sid) : null;

 var svgBox = btn.querySelector('.v085-sk-svg');
 if (!svgBox) {
 svgBox = document.createElement('div');
 svgBox.className = 'v085-sk-svg';
 btn.insertBefore(svgBox, btn.firstChild);
 }

 var v85Sig = (sid || 'EMPTY') + ':' + cid;
 var v86Key = v85Sig + ':slot' + i;
 var med = buildUniqueSkillMedallion(sk, cid, i, usedGlyphsOnBar);

 /* Keep dataset.sig matched to v085's key so v085 skips touching our unique medallion */
 svgBox.dataset.sig = v85Sig;
 if (svgBox.dataset.v086Key !== v86Key) {
 svgBox.dataset.v086Key = v86Key;
 svgBox.innerHTML = med.svg;
 svgBox.style.color = med.fg;
 btn.style.background = med.bg;
 btn.style.borderColor = med.rim;
 btn.title = sk ? (sk.displayName + (sk.desc ? (' -- ' + sk.desc) : '')) : 'Empty Ability Slot';
 }
 }
 }

 /* 3D Role Ground Rings under AI/Co-Op Companions + Physical 3D Waystone Shrine in Courtyard */
 function update3DRoleRingsAndWaystone(THREE, scene, clockSec) {
 var w = hwState.world;
 if (!THREE || !scene || !w) return;

 /* A. Subtle 3D Role Color Ground Rings under Companions */
 if (!hwState.partyRingsGroup || hwState.partyRingsGroup.parent !== scene) {
 hwState.partyRingsGroup = new THREE.Group();
 hwState.partyRingsGroup.name = 'LFG_V086_RoleGroundRings';
 hwState.partyRingMap = {};
 scene.add(hwState.partyRingsGroup);
 }

 var showRings = !w.pausedByStartMenu && Array.isArray(w.party);
 hwState.partyRingsGroup.visible = showRings;
 if (showRings) {
 var seen = {};
 for (var i = 0; i < w.party.length; i++) {
 var p = w.party[i];
 if (!p || p.hp <= 0) continue;
 seen[p.id] = true;
 var th = getRoleTheme(p.classId);
 var ring = hwState.partyRingMap[p.id];
 if (!ring || ring.userData.classId !== p.classId) {
 if (ring) hwState.partyRingsGroup.remove(ring);
 ring = new THREE.Mesh(
 new THREE.RingGeometry(p.isLocal ? 0.44 : 0.38, p.isLocal ? 0.52 : 0.47, 24),
 new THREE.MeshBasicMaterial({
 color: th.hex,
 transparent: true,
 opacity: p.isLocal ? 0.42 : 0.62,
 side: THREE.DoubleSide,
 depthWrite: false
 })
 );
 ring.rotation.x = -Math.PI / 2;
 ring.userData = { classId: p.classId };
 hwState.partyRingsGroup.add(ring);
 hwState.partyRingMap[p.id] = ring;
 }
 var rx = p._renderX !== undefined ? p._renderX : (p.x || 0);
 var rz = p._renderZ !== undefined ? p._renderZ : (p.z || 0);
 ring.position.set(rx, 0.035, rz);
 ring.visible = true;
 }
 Object.keys(hwState.partyRingMap).forEach(function (k) {
 if (!seen[k]) hwState.partyRingMap[k].visible = false;
 });
 }

 /* B. Physical 3D Main City Waystone Shrine in CAMP Courtyard (x: -6.2, z: 3.6) */
 if (!hwState.waystoneGroup || hwState.waystoneScene !== scene) {
 var wsGrp = new THREE.Group();
 wsGrp.position.set(-6.2, 0, 3.6);

 var baseMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.52, metalness: 0.35 });
 var goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x78350f, emissiveIntensity: 0.35, metalness: 0.88, roughness: 0.24 });
 var crysMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.85, roughness: 0.15, metalness: 0.2 });

 var plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.92, 0.32, 8), baseMat);
 plinth.position.y = 0.16;
 var step2 = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.68, 0.24, 8), baseMat);
 step2.position.y = 0.44;
 var crownRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.035, 8, 24), goldMat);
 crownRing.rotation.x = Math.PI / 2;
 crownRing.position.y = 0.56;

 var crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), crysMat);
 crystal.scale.set(0.85, 1.65, 0.85);
 crystal.position.y = 1.42;

 var halo = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.022, 8, 28), goldMat);
 halo.position.y = 1.42;

 var floorRune = new THREE.Mesh(
 new THREE.RingGeometry(0.95, 1.12, 28),
 new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
 );
 floorRune.rotation.x = -Math.PI / 2;
 floorRune.position.y = 0.03;

 var ptLight = new THREE.PointLight(0x38bdf8, 1.35, 6.5);
 ptLight.position.y = 1.5;

 wsGrp.add(plinth, step2, crownRing, crystal, halo, floorRune, ptLight);
 wsGrp.userData = { crystal: crystal, halo: halo, ptLight: ptLight };
 scene.add(wsGrp);
 hwState.waystoneGroup = wsGrp;
 hwState.waystoneScene = scene;
 }

 var showWaystone = !w.pausedByStartMenu && w.zone === 'CAMP';
 hwState.waystoneGroup.visible = showWaystone;
 if (showWaystone && hwState.waystoneGroup.userData.crystal) {
 hwState.waystoneGroup.userData.crystal.position.y = 1.42 + Math.sin(clockSec * 2.4) * 0.10;
 hwState.waystoneGroup.userData.crystal.rotation.y = clockSec * 0.9;
 hwState.waystoneGroup.userData.halo.rotation.y = -clockSec * 0.65;
 hwState.waystoneGroup.userData.halo.rotation.x = Math.sin(clockSec * 1.3) * 0.35;
 }

 /* Trigger Waystone Context Pill when within 2.75m of (-6.2, 3.6) in Courtyard out of combat */
 var ctxBtn = document.getElementById('context-action-pill');
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (ctxBtn && showWaystone && !w.inCombat && lh) {
 var dWs = Math.hypot((lh.x || 0) - (-6.2), (lh.z || 0) - 3.6);
 if (dWs <= 2.75) {
 ctxBtn.dataset.v086WaystoneNear = '1';
 if (ctxBtn.style.display === 'none' || ctxBtn.textContent.indexOf('Waystone') === -1) {
 ctxBtn.textContent = 'Waystone Shrine: World Map & Fast Travel [F]';
 ctxBtn.style.display = 'inline-flex';
 }
 } else if (ctxBtn.dataset.v086WaystoneNear === '1') {
 ctxBtn.dataset.v086WaystoneNear = '0';
 if (ctxBtn.textContent.indexOf('Waystone Shrine') === 0) {
 ctxBtn.style.display = 'none';
 }
 }
 }
 }

 /* ==========================================================================
 * 5. REORDERED PLAIN-ENGLISH GEAR & BUILD DRAWER (FIX #7)
 * ========================================================================== */
 function upgradeGearDrawerLayoutAndLanguage() {
 var gd = document.getElementById('gear-drawer');
 if (!gd || gd.__v086Reordered) return;

 var sL1 = document.getElementById('gd-save-l1-btn');
 var lL1 = document.getElementById('gd-load-l1-btn');
 var sL2 = document.getElementById('gd-save-l2-btn');
 var lL2 = document.getElementById('gd-load-l2-btn');
 var salvBtn = document.getElementById('gd-autosalvage-btn');
 var resTiles = document.getElementById('gd-resource-tiles');
 var mealBtn = document.getElementById('gd-buy-meal-btn');
 var crateBtn = document.getElementById('gd-buy-crate-btn');
 var inspCard = document.getElementById('gd-inspector-card');
 var eqSlots = document.getElementById('gd-equipped-slots');
 var forgeTierSel = document.getElementById('gd-forge-tier-select');
 var bagTabBtn = document.getElementById('gd-tab-bag-btn');
 var bagList = document.getElementById('gd-bag-list');

 if (!sL1 || !resTiles || !inspCard || !eqSlots || !forgeTierSel || !bagTabBtn || !bagList) return;
 gd.__v086Reordered = true;

 /* 5A. Rename cryptic loadout buttons into plain English */
 lL1.textContent = 'Equip Build 1';
 sL1.textContent = 'Save 1';
 lL2.textContent = 'Equip Build 2';
 sL2.textContent = 'Save 2';
 if (salvBtn) salvBtn.textContent = 'Melt Duplicates';

 var headerRow = gd.firstElementChild;
 var headerTitle = headerRow ? headerRow.querySelector('strong') : null;
 if (headerTitle) headerTitle.textContent = 'Hero Gear, Bag & Forge';

 var presetRow = sL1.parentElement;
 var mealRow = mealBtn ? mealBtn.parentElement : null;
 var eqHeaderRow = eqSlots.previousElementSibling;
 var forgeCard = forgeTierSel.closest('.slot-row');
 var storageTabRow = bagTabBtn.parentElement;

 /* Hide legacy raw "Six Lands Materials..." text label before #gd-resource-tiles */
 var matHdr = resTiles.previousElementSibling;
 if (matHdr && matHdr !== presetRow) matHdr.style.display = 'none';

 /* Create clean 2-Tab switcher: [My Gear & Bag] vs [Forge & Supplies] */
 var modeTabs = document.createElement('div');
 modeTabs.id = 'v086-gd-mode-tabs';
 modeTabs.innerHTML =
 '<button type="button" id="v086-gdtab-gear" class="btn primary" style="flex:1;padding:6px;">My Gear &amp; Bag</button>' +
 '<button type="button" id="v086-gdtab-forge" class="btn" style="flex:1;padding:6px;">Forge &amp; Supplies</button>';

 var paneGear = document.createElement('div');
 paneGear.id = 'v086-gd-pane-gear';
 paneGear.className = 'v086-gd-pane';

 var paneForge = document.createElement('div');
 paneForge.id = 'v086-gd-pane-forge';
 paneForge.className = 'v086-gd-pane';
 paneForge.style.display = 'none';

 /* Top-to-Bottom Intuitive Order on Tab 1: Presets -> Equipped Gear -> Item Comparison -> Carry Bag / House Vault */
 if (presetRow) paneGear.appendChild(presetRow);
 if (eqHeaderRow) {
 var eqStrong = eqHeaderRow.querySelector('strong');
 if (eqStrong) eqStrong.textContent = 'Equipped Weapon & 5-Piece Armor';
 paneGear.appendChild(eqHeaderRow);
 }
 paneGear.appendChild(eqSlots);
 paneGear.appendChild(inspCard);
 if (storageTabRow) paneGear.appendChild(storageTabRow);
 paneGear.appendChild(bagList);

 /* Tab 2: Set-Forge -> Crafting Materials -> Tavern Meal & Supply Crate */
 var forgeIntro = document.createElement('div');
 forgeIntro.style.cssText = 'font-size:10.5px;color:#93c5fd;font-weight:700;';
 forgeIntro.textContent = 'Craft missing 5-piece set armor, forge regional weapons, or stock up on supplies:';
 paneForge.appendChild(forgeIntro);
 if (forgeCard) paneForge.appendChild(forgeCard);
 var supHdr = document.createElement('strong');
 supHdr.style.cssText = 'font-size:11px;color:#fde047;margin-top:2px;';
 supHdr.textContent = 'Crafting Materials & Tavern Supplies';
 paneForge.appendChild(supHdr);
 paneForge.appendChild(resTiles);
 if (mealRow) paneForge.appendChild(mealRow);

 gd.appendChild(modeTabs);
 gd.appendChild(paneGear);
 gd.appendChild(paneForge);

 var setGearTab = function (mode) {
 hwState.gearTab = mode;
 var gBtn = document.getElementById('v086-gdtab-gear');
 var fBtn = document.getElementById('v086-gdtab-forge');
 if (gBtn) gBtn.classList.toggle('primary', mode === 'GEAR');
 if (fBtn) fBtn.classList.toggle('primary', mode === 'FORGE');
 paneGear.style.display = mode === 'GEAR' ? 'flex' : 'none';
 paneForge.style.display = mode === 'FORGE' ? 'flex' : 'none';
 };
 document.getElementById('v086-gdtab-gear').addEventListener('click', function () { setGearTab('GEAR'); });
 document.getElementById('v086-gdtab-forge').addEventListener('click', function () { setGearTab('FORGE'); });

 /* Humanize jargon inside #gd-inspector-card & #gd-equipped-slots automatically */
 var humanizeTextNodes = function (container) {
 if (!container || container.__v086Formatting) return;
 container.__v086Formatting = true;
 try {
 var walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT, null, false);
 var node;
 while ((node = walker.nextNode())) {
 var t = node.nodeValue;
 if (!t) continue;
 var next = t
 .replace(/\bSTARTER\s*\|/g, 'Starter Gear |')
 .replace(/\bOVERLAND\s*\|/g, 'Overland Set |')
 .replace(/\bDUNGEON\s*\|/g, 'Dungeon Set |')
 .replace(/\bGRAND TRIAL\s*\|/g, 'Raid Set |')
 .replace(/\biLv\s+(\d+)/g, 'Gear Lv.$1')
 .replace(/\+(\d+)\s+Rating UP/g, '+$1 Stronger')
 .replace(/-(\d+)\s+Rating\b/g, '-$1 Weaker')
 .replace(/Weapon Power:\s*(\d+)\s*\|\s*\+(\d+)\s*ATK/g, function (_, bp, atk) {
 var cidCur = hwState.saveStore && hwState.saveStore.profile && hwState.saveStore.profile.activeClassId;
 var tot = Number(bp) + Number(atk);
 return cidCur === 'sanctum_cleric'
 ? ('Healing Focus: ' + tot + ' (0 Enemy Dmg)')
 : ('Attack Power: ' + tot + ' (+' + atk + ' Bonus)');
 })
 .replace(/Sync Gear Lv\.(\d+)\s*->\s*(\d+)/g, 'Level Up Gear to Lv.$2')
 .replace(/Sync iLv\s*(\d+)\s*->\s*(\d+)/g, 'Level Up Gear to Lv.$2')
 .replace(/Temper\s*->\s*/g, 'Upgrade Rarity -> ');
 if (next !== t) node.nodeValue = next;
 }
 } finally {
 container.__v086Formatting = false;
 }
 };

 [inspCard, eqSlots, bagList].forEach(function (box) {
 var mo = new MutationObserver(function () { humanizeTextNodes(box); });
 mo.observe(box, { childList: true, subtree: true });
 humanizeTextNodes(box);
 });
 }

 /* ==========================================================================
 * 6. TOP-LEVEL [WORLD MAP] IN MENU + 2-LEVEL ILLUSTRATED SVG FAST TRAVEL MAP
 * (OQ-V86-01: Free OOC Fast Travel to 6 Main Capital Shrines & Estates!)
 * ========================================================================== */
 var CONTINENT_MAP_LAYOUT = {
 REG_01_ASHENHOLD_BASIN: { x: 265, y: 175, color: '#facc15', terrain: '#2b3a2e', short: 'Ashenhold Basin', shrine: 'Ashenhold Waystone Shrine', dungeon: 'D-01 The Sunken Reliquary', cave: 'C-01 Bell-Crypt Grotto' },
 REG_02_QADIRAN_GLASS_WASTES:{ x: 445, y: 260, color: '#fb923c', terrain: '#5c3a1e', short: 'Qadiran Glass Wastes',shrine: 'Qadira Sun-Spire Waystone', dungeon: 'D-02 Glass-Mirage Cistern', cave: 'C-02 Smoked-Copper Delve' },
 REG_03_STEPPE_SALT_HIGHLANDS:{x: 415, y: 120, color: '#38bdf8', terrain: '#364152', short: 'Steppe Highlands', shrine: 'Kurgan Ring Storm Waystone', dungeon: 'D-04 Fulgurite Crag Keep', cave: 'C-03 Salt-Wind Cavern' },
 REG_04_REED_FEN_LOWLANDS: { x: 280, y: 285, color: '#4ade80', terrain: '#1e3f35', short: 'Reed-Fen Lowlands', shrine: 'Reedhaven Foundry Waystone', dungeon: 'D-06 Songsmith Iron Ziggurat', cave: 'C-04 Bog-Lantern Hollow' },
 REG_05_FJORD_SUN_PASS: { x: 225, y: 72, color: '#bae6fd', terrain: '#2c4257', short: 'Fjord & Sun-Pass', shrine: 'Frostbridge Glacial Waystone', dungeon: 'D-10 Rime-Titan Bastion', cave: 'C-05 Hrim-Claw Ice Grotto' },
 REG_06_TIDAL_HARBOR_REACH: { x: 115, y: 235, color: '#2dd4bf', terrain: '#173b4c', short: 'Tidal Harbor Reach', shrine: 'Thalassa Sea-Gate Waystone', dungeon: 'D-12 Abyssal Sea-Bell Vault', cave: 'C-06 Corsair Tide-Cave' }
 };

 var OVERLAND_ROADS_EDGES = [
 ['REG_01_ASHENHOLD_BASIN', 'REG_05_FJORD_SUN_PASS'],
 ['REG_01_ASHENHOLD_BASIN', 'REG_03_STEPPE_SALT_HIGHLANDS'],
 ['REG_01_ASHENHOLD_BASIN', 'REG_04_REED_FEN_LOWLANDS'],
 ['REG_01_ASHENHOLD_BASIN', 'REG_06_TIDAL_HARBOR_REACH'],
 ['REG_03_STEPPE_SALT_HIGHLANDS', 'REG_05_FJORD_SUN_PASS'],
 ['REG_03_STEPPE_SALT_HIGHLANDS', 'REG_02_QADIRAN_GLASS_WASTES'],
 ['REG_04_REED_FEN_LOWLANDS', 'REG_02_QADIRAN_GLASS_WASTES'],
 ['REG_04_REED_FEN_LOWLANDS', 'REG_06_TIDAL_HARBOR_REACH']
 ];

 function ensureWorldMapModal() {
 if (typeof document === 'undefined' || !document.body) return null;
 var existing = document.getElementById('v086-world-map-modal');
 if (existing) return existing;

 var modal = document.createElement('div');
 modal.id = 'v086-world-map-modal';
 modal.className = 'modal-backdrop';
 modal.innerHTML =
 '<div class="modal-card" style="max-width:850px;">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
 '<div style="display:flex;align-items:center;gap:8px;">' +
 '<strong id="v086-map-title" style="color:#fde047;font-size:15px;">Six Lands World Atlas &amp; Waystone Fast Travel</strong>' +
 '<span id="v086-map-here-pill" class="pill" style="color:#86efac;">You Are Here</span>' +
 '</div>' +
 '<div style="display:flex;gap:6px;align-items:center;">' +
 '<button type="button" id="v086-map-back-continent-btn" class="btn" style="display:none;">&lt; Full Continent</button>' +
 '<button type="button" id="v086-map-close-btn" class="btn">Close</button>' +
 '</div>' +
 '</div>' +
 '<div id="v086-world-map-canvas-wrap"></div>' +
 '<div id="v086-map-action-strip" class="slot-row" style="flex-wrap:wrap;gap:6px;"></div>' +
 '</div>';
 document.body.appendChild(modal);

 document.getElementById('v086-map-close-btn').addEventListener('click', function () {
 modal.classList.remove('active');
 });
 document.getElementById('v086-map-back-continent-btn').addEventListener('click', function () {
 hwState.mapZoomRegionId = null;
 renderIllustratedWorldMap();
 });

 /* Add 1-Tap [World Map] Tile directly into #hud-menu-drawer 2x3 Grid! */
 injectWorldMapTileIntoMenuHub();
 return modal;
 }

 function injectWorldMapTileIntoMenuHub() {
 var drawer = document.getElementById('hud-menu-drawer');
 if (!drawer || document.getElementById('v086-menu-map-tile')) return;
 var grid = drawer.querySelector('.v085-hub-grid');
 var bestBtn = document.getElementById('bestiary-open-btn');
 var utilRow = drawer.lastElementChild;

 var mapTile = document.createElement('button');
 mapTile.type = 'button';
 mapTile.id = 'v086-menu-map-tile';
 mapTile.className = 'v085-hub-tile highlight';
 mapTile.innerHTML =
 '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21 3 6" fill="currentColor" fill-opacity="0.18"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>' +
 '<span>World Map</span>';

 mapTile.addEventListener('click', function () {
 drawer.classList.remove('open');
 openWorldMapModal(null);
 });

 if (grid) {
 /* Move Bestiary neatly to compact footer row so 2x3 Hub stays balanced with World Map in top-level slot! */
 if (bestBtn && bestBtn.parentElement === grid && utilRow) {
 bestBtn.className = 'btn';
 bestBtn.style.cssText = 'padding:5px 7px;font-size:10px;';
 bestBtn.textContent = 'Bestiary';
 utilRow.insertBefore(bestBtn, utilRow.firstChild);
 }
 grid.insertBefore(mapTile, grid.firstChild);
 } else {
 drawer.insertBefore(mapTile, drawer.firstChild);
 }
 }

 function openWorldMapModal(zoomRegionId) {
 var modal = ensureWorldMapModal();
 if (!modal) return;
 hwState.mapZoomRegionId = zoomRegionId || null;
 modal.classList.add('active');
 renderIllustratedWorldMap();
 }

 function fastTravelToCapitalShrine(regionId) {
 var w = hwState.world;
 var ss = hwState.saveStore;
 var Eng = root.LFGEngine;
 if (!w || !ss || !Eng) return;
 if (w.inCombat) {
 var toast = document.getElementById('combat-toast');
 if (toast) {
 toast.textContent = 'Cannot Fast Travel during active combat!';
 toast.style.display = 'block';
 }
 return;
 }

 endEstateTourIfActive(true);

 var rg = Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[regionId];
 if (!rg) return;

 w.currentRegionId = rg.regionId;
 ss.profile.activeCityId = rg.cityId;
 if (ss.profile.estates && ss.profile.estates.discoveredRegions) {
 ss.profile.estates.discoveredRegions[rg.regionId] = true;
 }
 var citySel = document.getElementById('gd-city-biome-select');
 if (citySel) citySel.value = rg.cityId;
 ss.save();

 w.enterCamp();
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (lh) {
 /* Arrive right beside the glowing Courtyard Waystone Shrine */
 lh.x = -4.8;
 lh.z = 4.6;
 lh.prevX = -4.8;
 lh.prevZ = 4.6;
 }

 var mapModal = document.getElementById('v086-world-map-modal');
 if (mapModal) mapModal.classList.remove('active');
 var setModal = document.getElementById('settings-modal');
 if (setModal) setModal.classList.remove('active');

 var feed = document.getElementById('combat-toast');
 if (feed) {
 feed.textContent = '[WAYSTONE FAST TRAVEL] Arrived at ' + rg.cityName + ' (' + rg.name + ')!';
 feed.style.display = 'block';
 }
 }

 function renderIllustratedWorldMap() {
 var wrap = document.getElementById('v086-world-map-canvas-wrap');
 var strip = document.getElementById('v086-map-action-strip');
 var backBtn = document.getElementById('v086-map-back-continent-btn');
 var herePill = document.getElementById('v086-map-here-pill');
 var titleEl = document.getElementById('v086-map-title');
 var Eng = root.LFGEngine;
 var w = hwState.world;
 var ss = hwState.saveStore;
 if (!wrap || !strip || !Eng || !Eng.WORLD_ATLAS_V070) return;

 var curRegId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
 var curReg = Eng.WORLD_ATLAS_V070.regions[curRegId] || Eng.WORLD_ATLAS_V070.regions.REG_01_ASHENHOLD_BASIN;
 var surge = Eng.getActiveAetherSurgeBounty ? Eng.getActiveAetherSurgeBounty(Date.now()) : { regionName: '' };
 var estState = (ss && ss.profile && ss.profile.estates) || { unlockedEstates: {} };

 if (herePill) {
 herePill.textContent = 'Here: ' + curReg.cityName + (w && w.zone === 'HOME' ? ' (Estate)' : (w && w.zone === 'DUNGEON' ? ' (Dungeon)' : ''));
 }

 /* LEVEL 1: FULL SIX LANDS CONTINENT OVERVIEW */
 if (!hwState.mapZoomRegionId) {
 if (backBtn) backBtn.style.display = 'none';
 if (titleEl) titleEl.textContent = 'Six Lands Continent Atlas -- Tap Any Region to Zoom In';

 var roadLines = OVERLAND_ROADS_EDGES.map(function (pair) {
 var a = CONTINENT_MAP_LAYOUT[pair[0]];
 var b = CONTINENT_MAP_LAYOUT[pair[1]];
 if (!a || !b) return '';
 return '<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="#fde68a" stroke-opacity="0.45" stroke-width="2.4" stroke-dasharray="6 5"/>';
 }).join('');

 var regionNodes = Object.keys(CONTINENT_MAP_LAYOUT).map(function (rid) {
 var lay = CONTINENT_MAP_LAYOUT[rid];
 var rg = Eng.WORLD_ATLAS_V070.regions[rid];
 if (!rg) return '';
 var isHere = (rid === curRegId);
 var isSurge = (surge.regionName && rg.name.indexOf(surge.regionName.split(' ')[0]) >= 0);

 return '<g class="v086-map-node" data-zoomreg="' + esc(rid) + '">' +
 '<ellipse cx="' + lay.x + '" cy="' + lay.y + '" rx="56" ry="34" fill="' + lay.terrain + '" fill-opacity="0.72" stroke="' + lay.color + '" stroke-opacity="0.55" stroke-width="1.6"/>' +
 (isSurge ? '<circle cx="' + lay.x + '" cy="' + lay.y + '" r="30" fill="none" stroke="#c084fc" stroke-width="2" stroke-dasharray="4 3"/>' : '') +
 (isHere ? '<circle cx="' + lay.x + '" cy="' + lay.y + '" r="24" fill="rgba(250,204,21,0.20)" stroke="#fde047" stroke-width="2.6"/>' : '') +
 '<polygon points="' + lay.x + ',' + (lay.y - 13) + ' ' + (lay.x + 11) + ',' + lay.y + ' ' + lay.x + ',' + (lay.y + 13) + ' ' + (lay.x - 11) + ',' + lay.y + '" fill="#0f172a" stroke="' + lay.color + '" stroke-width="2.2"/>' +
 '<circle cx="' + lay.x + '" cy="' + lay.y + '" r="4" fill="' + (isHere ? '#fde047' : '#38bdf8') + '"/>' +
 '<rect x="' + (lay.x - 64) + '" y="' + (lay.y + 16) + '" width="128" height="28" rx="6" fill="rgba(9,8,20,0.88)" stroke="' + lay.color + '" stroke-opacity="0.65" stroke-width="1"/>' +
 '<text x="' + lay.x + '" y="' + (lay.y + 28) + '" text-anchor="middle" fill="#f8fafc" font-size="10.2" font-weight="800">' + esc(lay.short) + '</text>' +
 '<text x="' + lay.x + '" y="' + (lay.y + 39) + '" text-anchor="middle" fill="' + lay.color + '" font-size="8.8" font-weight="700">Lv.' + rg.levelBand[0] + '-' + rg.levelBand[1] + (isHere ? ' * HERE' : '') + '</text>' +
 '</g>';
 }).join('');

 wrap.innerHTML =
 '<svg id="v086-world-map-svg" viewBox="0 0 580 355" xmlns="http://www.w3.org/2000/svg">' +
 '<defs>' +
 '<radialGradient id="v86SeaGrad" cx="50%" cy="50%" r="70%"><stop offset="0%" stop-color="#132a3e"/><stop offset="100%" stop-color="#070d18"/></radialGradient>' +
 '<radialGradient id="v86LandGrad" cx="48%" cy="46%" r="55%"><stop offset="0%" stop-color="#2b3327"/><stop offset="70%" stop-color="#1b2322"/><stop offset="100%" stop-color="#131c27"/></radialGradient>' +
 '</defs>' +
 '<rect width="580" height="355" fill="url(#v86SeaGrad)"/>' +
 /* Illustrated Six Lands Continent Coastline & Fjord Peninsula */
 '<path d="M58 228 C48 168 92 118 148 88 C176 42 225 22 278 36 C332 44 398 55 456 96 C508 134 532 204 504 274 C476 322 396 334 328 326 C264 338 198 332 142 302 C92 282 66 258 58 228 Z" fill="url(#v86LandGrad)" stroke="#d4af37" stroke-opacity="0.48" stroke-width="2"/>' +
 /* Turquoise Ashenhold River & Inner Sea Inlet */
 '<path d="M230 82 Q256 142 262 184 T275 292" fill="none" stroke="#38bdf8" stroke-opacity="0.38" stroke-width="5" stroke-linecap="round"/>' +
 roadLines +
 regionNodes +
 '<text x="16" y="24" fill="#fde68a" font-size="10" font-weight="800" letter-spacing="1.2">TAP REGION TO ZOOM | BLUE DIAMONDS = MAIN WAYSTONE SHRINES</text>' +
 '</svg>';

 wrap.querySelectorAll('[data-zoomreg]').forEach(function (g) {
 g.addEventListener('click', function () {
 hwState.mapZoomRegionId = g.getAttribute('data-zoomreg');
 renderIllustratedWorldMap();
 });
 });

 /* Quick 1-Tap Shrine Fast Travel Strip at Bottom */
 var myEstId = estState.primarySeatEstateId || Object.keys(estState.unlockedEstates || {})[0] || null;
 strip.innerHTML =
 '<span style="font-size:10.5px;color:#fde047;font-weight:800;">Quick Waystone Fast Travel (0g Out of Combat):</span>' +
 Object.keys(CONTINENT_MAP_LAYOUT).map(function (rid) {
 var rg = Eng.WORLD_ATLAS_V070.regions[rid];
 if (!rg) return '';
 var active = (rid === curRegId && w && w.zone === 'CAMP');
 return '<button type="button" class="btn' + (active ? ' primary' : '') + '" data-fastshrine="' + esc(rid) + '" style="font-size:10px;padding:4px 8px;">' +
 esc(rg.cityName) +
 '</button>';
 }).join('') +
 (myEstId ? '<button type="button" class="btn primary" id="v086-map-fast-home-btn" style="font-size:10px;padding:4px 9px;border-color:#4ade80;">My 3D Estate</button>' : '');

 strip.querySelectorAll('[data-fastshrine]').forEach(function (b) {
 b.addEventListener('click', function () { fastTravelToCapitalShrine(b.dataset.fastshrine); });
 });
 var homeFastBtn = document.getElementById('v086-map-fast-home-btn');
 if (homeFastBtn && myEstId) {
 homeFastBtn.addEventListener('click', function () {
 travelOrTourEstate(myEstId, false);
 document.getElementById('v086-world-map-modal').classList.remove('active');
 });
 }
 return;
 }

 /* LEVEL 2: ZOOMED-IN REGIONAL TERRITORY MAP */
 var zRid = hwState.mapZoomRegionId;
 var zLay = CONTINENT_MAP_LAYOUT[zRid] || CONTINENT_MAP_LAYOUT.REG_01_ASHENHOLD_BASIN;
 var zReg = Eng.WORLD_ATLAS_V070.regions[zRid] || curReg;
 if (backBtn) backBtn.style.display = 'inline-flex';
 if (titleEl) titleEl.textContent = zReg.name + ' (Lv.' + zReg.levelBand[0] + '-' + zReg.levelBand[1] + ') -- Regional Waystone & Landmarks';

 var regEstate = Object.values(Eng.WORLD_ATLAS_V070.charterEstates || {}).find(function (e) { return e.regionId === zRid; });
 var estOwned = !!(regEstate && estState.unlockedEstates && estState.unlockedEstates[regEstate.estateId]);

 wrap.innerHTML =
 '<svg id="v086-world-map-svg" viewBox="0 0 580 330" xmlns="http://www.w3.org/2000/svg">' +
 '<rect width="580" height="330" fill="#0b1320"/>' +
 '<path d="M36 42 L544 34 L552 292 L32 298 Z" fill="' + zLay.terrain + '" stroke="' + zLay.color + '" stroke-width="2.2"/>' +
 /* Scenic Regional Roads connecting Shrine -> Estate, Dungeon & Cave */
 '<path d="M290 172 L138 112 M290 172 L442 104 M290 172 L428 242" stroke="#fde68a" stroke-opacity="0.55" stroke-width="3" stroke-dasharray="7 5"/>' +

 /* Node 1: Main Capital City Waystone Shrine (Center) */
 '<g class="v086-map-node" id="v086-zoom-shrine-node">' +
 '<circle cx="290" cy="172" r="32" fill="rgba(56,189,248,0.20)" stroke="#38bdf8" stroke-width="2.5"/>' +
 '<polygon points="290,148 304,172 290,196 276,172" fill="#0ea5e9" stroke="#fef08a" stroke-width="2.2"/>' +
 '<rect x="205" y="206" width="170" height="30" rx="7" fill="rgba(9,8,20,0.92)" stroke="#38bdf8"/>' +
 '<text x="290" y="219" text-anchor="middle" fill="#fef08a" font-size="11" font-weight="900">' + esc(zReg.cityName) + '</text>' +
 '<text x="290" y="230" text-anchor="middle" fill="#7dd3fc" font-size="9" font-weight="700">TAP TO FAST TRAVEL (MAIN SHRINE)</text>' +
 '</g>' +

 /* Node 2: Regional 3-Wing Charter Estate (Top-Left) */
 (regEstate ? (
 '<g class="v086-map-node" id="v086-zoom-estate-node">' +
 '<circle cx="138" cy="112" r="24" fill="rgba(74,222,128,0.18)" stroke="#4ade80" stroke-width="2"/>' +
 '<path d="M126 116 L138 102 L150 116 V126 H126 Z" fill="#166534" stroke="#fde047" stroke-width="1.8"/>' +
 '<rect x="58" y="140" width="160" height="28" rx="6" fill="rgba(9,8,20,0.9)" stroke="#4ade80"/>' +
 '<text x="138" y="152" text-anchor="middle" fill="#ecfdf5" font-size="10" font-weight="800">' + esc(regEstate.name) + '</text>' +
 '<text x="138" y="162" text-anchor="middle" fill="#86efac" font-size="8.8">' + (estOwned ? 'OWNED -- TAP TO ENTER' : 'TAP TO TOUR IN 3D') + '</text>' +
 '</g>'
 ) : '') +

 /* Node 3: 4-Hero Regional Dungeon Portal (Top-Right) */
 '<g class="v086-map-node" id="v086-zoom-dungeon-node">' +
 '<circle cx="442" cy="104" r="24" fill="rgba(239,68,68,0.20)" stroke="#f87171" stroke-width="2"/>' +
 '<path d="M432 116 V100 A10 10 0 0 1 452 100 V116 Z" fill="#7f1d1d" stroke="#fde047" stroke-width="1.8"/>' +
 '<rect x="356" y="132" width="172" height="28" rx="6" fill="rgba(9,8,20,0.9)" stroke="#f87171"/>' +
 '<text x="442" y="144" text-anchor="middle" fill="#fecaca" font-size="10" font-weight="800">' + esc(zLay.dungeon) + '</text>' +
 '<text x="442" y="154" text-anchor="middle" fill="#fde047" font-size="8.8">4-HERO DUNGEON INSTANCE</text>' +
 '</g>' +

 /* Node 4: Regional Side-Delve Cave (Bottom-Right) */
 '<g class="v086-map-node" id="v086-zoom-cave-node">' +
 '<circle cx="428" cy="242" r="20" fill="rgba(192,132,252,0.18)" stroke="#c084fc" stroke-width="1.8"/>' +
 '<polygon points="428,230 439,250 417,250" fill="#581c87" stroke="#e9d5ff" stroke-width="1.6"/>' +
 '<rect x="348" y="266" width="160" height="26" rx="6" fill="rgba(9,8,20,0.9)" stroke="#c084fc"/>' +
 '<text x="428" y="278" text-anchor="middle" fill="#e9d5ff" font-size="9.8" font-weight="800">' + esc(zLay.cave) + '</text>' +
 '<text x="428" y="287" text-anchor="middle" fill="#cbd5e1" font-size="8.4">REGIONAL DELVE &amp; RELICS</text>' +
 '</g>' +
 '</svg>';

 strip.innerHTML =
 '<button type="button" class="btn primary" id="v086-zact-shrine">Fast Travel to ' + esc(zReg.cityName) + ' Waystone</button>' +
 (regEstate ? ('<button type="button" class="btn" id="v086-zact-estate" style="border-color:#4ade80;color:#bbf7d0;">' + (estOwned ? 'Enter My 3D Estate' : 'Tour 3D Estate Preview') + '</button>') : '') +
 '<button type="button" class="btn" id="v086-zact-dungeon" style="border-color:#f87171;color:#fecaca;">Enter Dungeon Instance</button>';

 var goShrine = function () { fastTravelToCapitalShrine(zRid); };
 var sNode = document.getElementById('v086-zoom-shrine-node');
 if (sNode) sNode.addEventListener('click', goShrine);
 document.getElementById('v086-zact-shrine').addEventListener('click', goShrine);

 if (regEstate) {
 var goEst = function () {
 document.getElementById('v086-world-map-modal').classList.remove('active');
 travelOrTourEstate(regEstate.estateId, !estOwned);
 };
 var eNode = document.getElementById('v086-zoom-estate-node');
 if (eNode) eNode.addEventListener('click', goEst);
 document.getElementById('v086-zact-estate').addEventListener('click', goEst);
 }

 var goDng = function () {
 if (w && !w.inCombat) {
 endEstateTourIfActive(true);
 w.currentRegionId = zRid;
 document.getElementById('v086-world-map-modal').classList.remove('active');
 w.enterDungeon(1);
 }
 };
 var dNode = document.getElementById('v086-zoom-dungeon-node');
 if (dNode) dNode.addEventListener('click', goDng);
 var cNode = document.getElementById('v086-zoom-cave-node');
 if (cNode) cNode.addEventListener('click', goDng);
 document.getElementById('v086-zact-dungeon').addEventListener('click', goDng);
 }

 /* ==========================================================================
 * 7. 2-PANE VISUAL 3D ESTATES STOREFRONT + ESO WALK-THROUGH TOUR (FIX #9)
 * ========================================================================== */
 var ESTATE_VISUAL_META = {
 REG_01_ASHENHOLD_BASIN: { sky1: '#1e3a8a', sky2: '#f59e0b', wall: '#d6d3d1', roof: '#1d4ed8', trim: '#facc15', archStyle: 'ROMANESQUE', desc: 'Sunlit Bell-Stone Cloister Manor with 3 Romanesque Courtyard Wings & Cathedral Dome vista.' },
 REG_02_QADIRAN_GLASS_WASTES:{ sky1: '#7c2d12', sky2: '#fbbf24', wall: '#fed7aa', roof: '#b45309', trim: '#38bdf8', archStyle: 'DOME_RIAD', desc: 'Saffron Sandstone & Smoked-Copper Oasis Riad with reflecting pool & starlit terrace.' },
 REG_03_STEPPE_SALT_HIGHLANDS:{sky1: '#0f172a', sky2: '#38bdf8', wall: '#cbd5e1', roof: '#334155', trim: '#7dd3fc', archStyle: 'STORM_HALL', desc: 'Highland Timber & Ward-Salt Great Hall crowned with storm-conductor spires.' },
 REG_04_REED_FEN_LOWLANDS: { sky1: '#064e3b', sky2: '#34d399', wall: '#a7f3d0', roof: '#115e59', trim: '#facc15', archStyle: 'ZIGGURAT', desc: 'Living-Iron & Silverwood Conservatory overlooking glowing marsh-lantern canals.' },
 REG_05_FJORD_SUN_PASS: { sky1: '#172554', sky2: '#bae6fd', wall: '#e2e8f0', roof: '#1e40af', trim: '#93c5fd', archStyle: 'FJORD_KEEP', desc: 'Glacial Rime-Stone Bastion with warm aurora stained-glass hall & mountain hearth.' },
 REG_06_TIDAL_HARBOR_REACH: { sky1: '#134e4a', sky2: '#2dd4bf', wall: '#f1f5f9', roof: '#0f766e', trim: '#fde047', archStyle: 'SEA_VILLA', desc: 'Tidal Corsair Cliff-Villa with turquoise harbor colonnade & sea-breeze rotunda.' }
 };

 function renderEstateArchitecturalCardImg(ed) {
 if (hwState.estateCardCache[ed.estateId]) return hwState.estateCardCache[ed.estateId];
 var m = ESTATE_VISUAL_META[ed.regionId] || ESTATE_VISUAL_META.REG_01_ASHENHOLD_BASIN;
 var c = document.createElement('canvas');
 c.width = 240;
 c.height = 132;
 var ctx = c.getContext('2d');

 /* Sky Gradient */
 var sg = ctx.createLinearGradient(0, 0, 0, 102);
 sg.addColorStop(0, m.sky1);
 sg.addColorStop(1, m.sky2);
 ctx.fillStyle = sg;
 ctx.fillRect(0, 0, 240, 132);

 /* Sun / Moon Halo */
 ctx.fillStyle = 'rgba(254, 240, 138, 0.32)';
 ctx.beginPath();
 ctx.arc(184, 34, 22, 0, Math.PI * 2);
 ctx.fill();

 /* Courtyard Flagstone Terrace */
 ctx.fillStyle = '#141226';
 ctx.fillRect(0, 96, 240, 36);
 ctx.strokeStyle = m.trim;
 ctx.lineWidth = 1.4;
 ctx.beginPath();
 ctx.moveTo(0, 97);
 ctx.lineTo(240, 97);
 ctx.stroke();

 /* Left & Right 3-Wing Pavilions */
 ctx.fillStyle = m.wall;
 ctx.fillRect(26, 56, 44, 41);
 ctx.fillRect(170, 56, 44, 41);

 /* Central Grand Hall */
 ctx.fillRect(74, 40, 92, 57);

 /* Roofs / Domes by Regional Style */
 ctx.fillStyle = m.roof;
 if (m.archStyle === 'DOME_RIAD' || m.archStyle === 'SEA_VILLA') {
 ctx.beginPath();
 ctx.arc(120, 40, 34, Math.PI, 0);
 ctx.fill();
 ctx.beginPath();
 ctx.arc(48, 56, 18, Math.PI, 0);
 ctx.fill();
 ctx.beginPath();
 ctx.arc(192, 56, 18, Math.PI, 0);
 ctx.fill();
 } else {
 ctx.beginPath();
 ctx.moveTo(66, 42); ctx.lineTo(120, 14); ctx.lineTo(174, 42); ctx.closePath();
 ctx.fill();
 ctx.beginPath();
 ctx.moveTo(20, 58); ctx.lineTo(48, 36); ctx.lineTo(74, 58); ctx.closePath();
 ctx.fill();
 ctx.beginPath();
 ctx.moveTo(166, 58); ctx.lineTo(192, 36); ctx.lineTo(220, 58); ctx.closePath();
 ctx.fill();
 }

 /* Warm Lit Arch Windows & Grand Portal */
 ctx.fillStyle = '#fde047';
 [42, 92, 140, 186].forEach(function (wx) {
 ctx.fillRect(wx, 66, 9, 14);
 });
 ctx.fillStyle = '#92400e';
 ctx.beginPath();
 ctx.arc(120, 82, 11, Math.PI, 0);
 ctx.lineTo(131, 97);
 ctx.lineTo(109, 97);
 ctx.closePath();
 ctx.fill();
 ctx.strokeStyle = m.trim;
 ctx.stroke();

 var url = c.toDataURL('image/png');
 hwState.estateCardCache[ed.estateId] = url;
 return url;
 }

 function ensureSharedEstate3DDiorama(ed) {
 var T = root.THREE;
 var host = document.getElementById('v086-est-3d-host');
 if (!T || !host || !ed) return;

 /* Reuse v085 Emporium's single preview WebGLRenderer if available so we NEVER exceed 2 WebGL contexts! */
 var sharedEmp = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.empStage;
 if (!hwState.estateStageRenderer) {
 if (sharedEmp && sharedEmp.renderer) {
 hwState.estateStageRenderer = sharedEmp.renderer;
 } else {
 var cv = document.createElement('canvas');
 hwState.estateStageRenderer = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
 hwState.estateStageRenderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
 }
 hwState.estateStageScene = new T.Scene();
 hwState.estateStageCam = new T.PerspectiveCamera(40, 280 / 172, 0.1, 80);

 var hemi = new T.HemisphereLight(0xfff5e0, 0x1e1b4b, 1.25);
 var sun = new T.DirectionalLight(0xffe8b8, 1.75);
 sun.position.set(5, 8, 6);
 var warmPt = new T.PointLight(0xfacc15, 1.4, 12);
 warmPt.position.set(0, 1.4, 1.2);
 hwState.estateStageScene.add(hemi, sun, warmPt);
 hwState.estateStageScene.userData = { hemi: hemi, sun: sun, warmPt: warmPt };

 hwState.estateStageGroup = new T.Group();
 hwState.estateStageScene.add(hwState.estateStageGroup);

 /* Bind orbit drag on #v086-est-3d-host */
 host.addEventListener('pointerdown', function (e) {
 if (e.target && e.target.tagName === 'BUTTON') return;
 hwState.estateDragging = true;
 hwState.estateLastX = e.clientX;
 hwState.estateLastY = e.clientY;
 if (host.setPointerCapture) { try { host.setPointerCapture(e.pointerId); } catch (_) {} }
 });
 host.addEventListener('pointermove', function (e) {
 if (!hwState.estateDragging) return;
 var dx = e.clientX - hwState.estateLastX;
 var dy = e.clientY - hwState.estateLastY;
 hwState.estateLastX = e.clientX;
 hwState.estateLastY = e.clientY;
 hwState.estateYaw += dx * 0.013;
 hwState.estatePitch = Math.max(0.18, Math.min(0.85, hwState.estatePitch + dy * 0.007));
 });
 var stopD = function () { hwState.estateDragging = false; };
 host.addEventListener('pointerup', stopD);
 host.addEventListener('pointercancel', stopD);
 }

 /* Reparent the single shared preview canvas cleanly into #v086-est-3d-host while Estate modal is open */
 var domCv = hwState.estateStageRenderer.domElement;
 if (domCv.parentElement !== host) {
 domCv.style.width = '100%';
 domCv.style.height = '100%';
 domCv.style.display = 'block';
 host.insertBefore(domCv, host.firstChild);
 }

 /* Rebuild 3-Wing Regional Manor Architectural Diorama */
 var grp = hwState.estateStageGroup;
 while (grp.children.length > 0) grp.remove(grp.children[0]);

 var m = ESTATE_VISUAL_META[ed.regionId] || ESTATE_VISUAL_META.REG_01_ASHENHOLD_BASIN;
 var wallCol = new T.Color(m.wall);
 var roofCol = new T.Color(m.roof);
 var trimCol = new T.Color(m.trim);

 var stoneMat = new T.MeshStandardMaterial({ color: wallCol, roughness: 0.55, metalness: 0.12 });
 var roofMat = new T.MeshStandardMaterial({ color: roofCol, roughness: 0.42, metalness: 0.28 });
 var goldMat = new T.MeshStandardMaterial({ color: trimCol, emissive: trimCol, emissiveIntensity: 0.22, roughness: 0.25, metalness: 0.82 });
 var winMat = new T.MeshBasicMaterial({ color: 0xfef08a });
 var lawnMat = new T.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });

 /* Courtyard Base Disc & Cloister Ring */
 var base = new T.Mesh(new T.CylinderGeometry(2.55, 2.72, 0.16, 36), lawnMat);
 base.position.y = -0.08;
 var rim = new T.Mesh(new T.TorusGeometry(2.56, 0.04, 8, 36), goldMat);
 rim.rotation.x = Math.PI / 2;
 grp.add(base, rim);

 /* Wing 1: Central Grand Hall */
 var hall = new T.Mesh(new T.BoxGeometry(1.75, 1.05, 1.25), stoneMat);
 hall.position.set(0, 0.525, -0.35);
 grp.add(hall);

 if (m.archStyle === 'DOME_RIAD' || m.archStyle === 'SEA_VILLA') {
 var dome = new T.Mesh(new T.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), roofMat);
 dome.position.set(0, 1.04, -0.35);
 var spire = new T.Mesh(new T.ConeGeometry(0.08, 0.35, 8), goldMat);
 spire.position.set(0, 1.72, -0.35);
 grp.add(dome, spire);
 } else {
 var gable = new T.Mesh(new T.ConeGeometry(1.32, 0.72, 4), roofMat);
 gable.rotation.y = Math.PI / 4;
 gable.position.set(0, 1.41, -0.35);
 grp.add(gable);
 }

 /* Wing 2 (East Forge-Court) & Wing 3 (West Trophy Sanctum) */
 [-1.28, 1.28].forEach(function (wx) {
 var wing = new T.Mesh(new T.BoxGeometry(0.82, 0.78, 1.10), stoneMat);
 wing.position.set(wx, 0.39, 0.15);
 var wRoof = new T.Mesh(new T.ConeGeometry(0.68, 0.48, 4), roofMat);
 wRoof.rotation.y = Math.PI / 4;
 wRoof.position.set(wx, 1.02, 0.15);
 var win = new T.Mesh(new T.BoxGeometry(0.16, 0.28, 0.05), winMat);
 win.position.set(wx, 0.44, 0.71);
 grp.add(wing, wRoof, win);
 });

 /* Glowing Entrance Arch & Courtyard Hearth Fountain */
 var portal = new T.Mesh(new T.BoxGeometry(0.38, 0.54, 0.08), winMat);
 portal.position.set(0, 0.28, 0.28);
 var fountain = new T.Mesh(new T.CylinderGeometry(0.36, 0.42, 0.14, 16), goldMat);
 fountain.position.set(0, 0.07, 1.12);
 var water = new T.Mesh(new T.CylinderGeometry(0.30, 0.30, 0.16, 16), new T.MeshBasicMaterial({ color: 0x38bdf8 }));
 water.position.set(0, 0.08, 1.12);
 grp.add(portal, fountain, water);

 applyEstateDioramaMood(hwState.estatePreviewMood);
 }

 function applyEstateDioramaMood(moodKey) {
 hwState.estatePreviewMood = moodKey || 'GOLDEN_SUNSET';
 var host = document.getElementById('v086-est-3d-host');
 var sc = hwState.estateStageScene;
 if (host) {
 if (moodKey === 'STARLIT_SOLSTICE_NIGHT') host.style.background = 'radial-gradient(circle at 50% 30%, #172554 0%, #050814 85%)';
 else if (moodKey === 'PALE_CHOIR_TWILIGHT') host.style.background = 'radial-gradient(circle at 50% 30%, #4c1d95 0%, #090618 85%)';
 else if (moodKey === 'SUNLIT_NOON') host.style.background = 'radial-gradient(circle at 50% 30%, #0284c7 0%, #0f172a 85%)';
 else host.style.background = 'radial-gradient(circle at 50% 30%, #9a3412 0%, #130d24 85%)';
 }
 if (sc && sc.userData && sc.userData.sun) {
 var sun = sc.userData.sun;
 if (moodKey === 'STARLIT_SOLSTICE_NIGHT') { sun.color.setHex(0x93c5fd); sun.intensity = 1.05; }
 else if (moodKey === 'PALE_CHOIR_TWILIGHT') { sun.color.setHex(0xd8b4fe); sun.intensity = 1.15; }
 else if (moodKey === 'SUNLIT_NOON') { sun.color.setHex(0xffffff); sun.intensity = 1.95; }
 else { sun.color.setHex(0xfdba74); sun.intensity = 1.75; }
 }
 }

 function stepEstate3DDioramaFrame(dt) {
 var estModal = document.getElementById('estate-modal');
 var empModal = document.getElementById('emporium-modal');

 /* If Emporium opened back up, return the shared preview canvas to #v085-emp-canvas-wrap! */
 if (empModal && empModal.classList.contains('active') && hwState.estateStageRenderer) {
 var empWrap = document.getElementById('v085-emp-canvas-wrap');
 var domCv = hwState.estateStageRenderer.domElement;
 if (empWrap && domCv.parentElement !== empWrap) {
 empWrap.insertBefore(domCv, empWrap.firstChild);
 }
 return;
 }

 if (!estModal || !estModal.classList.contains('active') || !hwState.estateStageRenderer) return;
 var host = document.getElementById('v086-est-3d-host');
 if (!host || host.clientWidth < 40) return;

 var cw = host.clientWidth;
 var ch = host.clientHeight;
 hwState.estateStageCam.aspect = cw / Math.max(1, ch);
 hwState.estateStageCam.updateProjectionMatrix();
 hwState.estateStageRenderer.setSize(cw, ch, false);

 if (!hwState.estateDragging) {
 hwState.estateYaw += (dt || 0.016) * 0.45;
 }
 hwState.estateStageGroup.rotation.y = hwState.estateYaw;
 var dist = 5.4;
 hwState.estateStageCam.position.set(0, 0.55 + Math.sin(hwState.estatePitch) * dist, Math.cos(hwState.estatePitch) * dist);
 hwState.estateStageCam.lookAt(0, 0.45, 0);
 hwState.estateStageRenderer.render(hwState.estateStageScene, hwState.estateStageCam);
 }

 /* ESO Crown Store-Style Live Walk-Through Estate Tour (Unfurnished / Furnished Showcase Toggle!) */
 function ensureEstateTourBanner() {
 if (typeof document === 'undefined' || !document.body) return null;
 var b = document.getElementById('v086-estate-tour-banner');
 if (b) return b;
 b = document.createElement('div');
 b.id = 'v086-estate-tour-banner';
 b.innerHTML =
 '<strong id="v086-tour-title" style="color:#fde047;font-size:11.5px;">Touring 3D Estate Preview</strong>' +
 '<button type="button" id="v086-tour-furn-toggle-btn" class="btn" style="font-size:10px;padding:3px 8px;">Preview: Unfurnished</button>' +
 '<button type="button" id="v086-tour-claim-btn" class="btn primary" style="font-size:10px;padding:3px 9px;">Claim Estate</button>' +
 '<button type="button" id="v086-tour-exit-btn" class="btn" style="font-size:10px;padding:3px 8px;">Exit Tour</button>';
 document.body.appendChild(b);

 document.getElementById('v086-tour-furn-toggle-btn').addEventListener('click', function () {
 toggleTourFurnishedShowcase(!hwState.tourFurnishedDemo);
 });
 document.getElementById('v086-tour-claim-btn').addEventListener('click', function () {
 var eid = hwState.tourEstateId;
 if (!eid || !hwState.saveStore) return;
 endEstateTourIfActive(false);
 var r = hwState.saveStore.unlockRegionalEstateOutOfCombat(eid, true, false);
 var toast = document.getElementById('combat-toast');
 if (r && r.ok) {
 if (toast) {
 toast.textContent = 'Claimed ' + eid.replace(/_/g, ' ') + (r.housewarmingGranted ? ' (+100 Housewarming Schmeckles!)' : '!');
 toast.style.display = 'block';
 }
 travelOrTourEstate(eid, false);
 } else if (toast && r) {
 toast.textContent = r.reason || 'Complete regional discovery or Charter Writ to claim.';
 toast.style.display = 'block';
 }
 });
 document.getElementById('v086-tour-exit-btn').addEventListener('click', function () {
 endEstateTourIfActive(true);
 if (hwState.world) hwState.world.enterCamp();
 });
 return b;
 }

 function toggleTourFurnishedShowcase(enableDemo) {
 var ss = hwState.saveStore;
 if (!hwState.tourActive || !ss || !ss.profile) return;
 hwState.tourFurnishedDemo = !!enableDemo;
 var btn = document.getElementById('v086-tour-furn-toggle-btn');
 if (btn) {
 btn.classList.toggle('primary', hwState.tourFurnishedDemo);
 btn.textContent = hwState.tourFurnishedDemo ? 'Preview: Furnished Demo' : 'Preview: Unfurnished';
 }
 if (!hwState.savedPreTourFurnishings) {
 hwState.savedPreTourFurnishings = (ss.profile.placedFurnishings || []).slice();
 }
 if (hwState.tourFurnishedDemo) {
 var Eng = root.LFGEngine;
 var cat = (Eng && Eng.ARTISAN_EMPORIUM_CATALOG) || [];
 var demoKinds = cat.filter(function (x) { return !x.isBundle; }).slice(0, 5);
 var spots = [[0, -3.2], [-3.5, 0.5], [3.5, 0.5], [-2.6, -5.0], [2.6, -5.0]];
 var demoProps = hwState.savedPreTourFurnishings.slice();
 for (var i = 0; i < demoKinds.length; i++) {
 demoProps.push({
 uid: 'v086_tour_demo_' + i,
 kind: demoKinds[i].furnId,
 label: demoKinds[i].label,
 x: spots[i][0],
 y: 0,
 z: spots[i][1],
 rotDeg: 0,
 scale: 1.0,
 zonePlaced: 'HOME',
 isPreviewGhost: false,
 __v086TourTemp: true
 });
 }
 ss.profile.placedFurnishings = demoProps;
 } else {
 ss.profile.placedFurnishings = hwState.savedPreTourFurnishings.slice();
 }
 }

 function endEstateTourIfActive(restoreFurn) {
 if (!hwState.tourActive) return;
 var ss = hwState.saveStore;
 if (restoreFurn !== false && ss && ss.profile && hwState.savedPreTourFurnishings) {
 ss.profile.placedFurnishings = hwState.savedPreTourFurnishings.filter(function (f) { return !(f && f.__v086TourTemp); });
 }
 hwState.tourActive = false;
 hwState.tourEstateId = null;
 hwState.tourFurnishedDemo = false;
 hwState.savedPreTourFurnishings = null;
 var banner = document.getElementById('v086-estate-tour-banner');
 if (banner) banner.classList.remove('active');
 }

 function travelOrTourEstate(estateId, isPreviewTour) {
 var w = hwState.world;
 var ss = hwState.saveStore;
 var Eng = root.LFGEngine;
 if (!w || !ss || !Eng || w.inCombat) return;

 /* Exit Start Menu first if touring from title screen */
 if (w.pausedByStartMenu) {
 var contBtn = document.getElementById('pg-continue-btn');
 if (contBtn) contBtn.click();
 }

 endEstateTourIfActive(true);

 var ed = Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.charterEstates && Eng.WORLD_ATLAS_V070.charterEstates[estateId];
 if (!ed) return;

 var estModal = document.getElementById('estate-modal');
 if (estModal) estModal.classList.remove('active');

 var worldMgr = root.LFGPatchV085_3D && root.LFGPatchV085_3D.state && root.LFGPatchV085_3D.state.worldMgr;
 if (worldMgr) {
 worldMgr.estateThemeRegionId = ed.regionId;
 worldMgr.estateSkyMood = hwState.estatePreviewMood || ss.profile.estateSkyMood || 'SUNLIT_NOON';
 }

 w.zone = 'HOME';
 w.currentInstanceId = ed.estateId;
 w.enemies = [];
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (lh) {
 lh.x = 0; lh.z = 7.2; lh.prevX = 0; lh.prevZ = 7.2;
 }
 if (typeof w.callbacks === 'object' && w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
 w.callbacks.onZoneChange('HOME');
 }

 if (isPreviewTour) {
 hwState.tourActive = true;
 hwState.tourEstateId = ed.estateId;
 hwState.savedPreTourFurnishings = (ss.profile.placedFurnishings || []).slice();
 var banner = ensureEstateTourBanner();
 if (banner) {
 var estState = ss.profile.estates || {};
 var owned = !!(estState.unlockedEstates && estState.unlockedEstates[ed.estateId]);
 document.getElementById('v086-tour-title').textContent = 'Touring: ' + ed.name;
 var claimBtn = document.getElementById('v086-tour-claim-btn');
 claimBtn.style.display = owned ? 'none' : 'inline-flex';
 claimBtn.textContent = estState.sovereignCharterWritAvailable ? 'Claim Free (+100 Schm!)' : 'Unlock Estate';
 document.getElementById('v086-tour-furn-toggle-btn').textContent = 'Preview: Unfurnished';
 document.getElementById('v086-tour-furn-toggle-btn').classList.remove('primary');
 banner.classList.add('active');
 }
 }
 }

 function mountVisualTwoPaneEstatesModal() {
 var modal = document.getElementById('estate-modal');
 var origList = document.getElementById('estate-charter-list');
 if (!modal || !origList || modal.__v086TwoPaneEstates) return;
 modal.__v086TwoPaneEstates = true;

 origList.style.display = 'none';

 var twoPane = document.createElement('div');
 twoPane.id = 'v086-est-two-pane';
 twoPane.innerHTML =
 '<div id="v086-est-card-grid"></div>' +
 '<div id="v086-est-stage-box">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
 '<strong id="v086-est-sel-name" style="font-size:13px;color:#fde047;">Regional Charter Estate</strong>' +
 '<span id="v086-est-sel-status" class="pill" style="font-size:9.5px;color:#86efac;">3-Wing Manor</span>' +
 '</div>' +
 '<div id="v086-est-3d-host">' +
 '<div style="position:absolute;bottom:5px;left:7px;right:7px;display:flex;justify-content:space-between;align-items:center;pointer-events:none;z-index:2;">' +
 '<span style="background:rgba(10,8,20,0.8);color:#fde68a;font-size:9px;font-weight:700;padding:2px 6px;border-radius:6px;">Drag 3D Manor to Orbit</span>' +
 '<div style="display:flex;gap:3px;pointer-events:auto;">' +
 '<button type="button" class="btn" data-v086estmood="SUNLIT_NOON" style="padding:1px 5px;font-size:8.8px;">Noon</button>' +
 '<button type="button" class="btn primary" data-v086estmood="GOLDEN_SUNSET" style="padding:1px 5px;font-size:8.8px;">Sunset</button>' +
 '<button type="button" class="btn" data-v086estmood="STARLIT_SOLSTICE_NIGHT" style="padding:1px 5px;font-size:8.8px;">Night</button>' +
 '</div>' +
 '</div>' +
 '</div>' +
 '<div id="v086-est-sel-desc" style="font-size:10.5px;color:#cbd5e1;line-height:1.35;"></div>' +
 '<div id="v086-est-sel-boon" style="font-size:10.5px;font-weight:800;color:#86efac;"></div>' +
 '<div id="v086-est-sel-price" style="font-size:11px;font-weight:900;color:#fef08a;"></div>' +
 '<div id="v086-est-action-row" style="display:flex;gap:5px;flex-wrap:wrap;"></div>' +
 '</div>';

 origList.parentElement.appendChild(twoPane);

 twoPane.querySelectorAll('[data-v086estmood]').forEach(function (b) {
 b.addEventListener('click', function () {
 twoPane.querySelectorAll('[data-v086estmood]').forEach(function (x) { x.classList.toggle('primary', x === b); });
 applyEstateDioramaMood(b.dataset.v086estmood);
 });
 });

 var mo = new MutationObserver(function () { rebuildVisualEstatesGrid(); });
 mo.observe(origList, { childList: true });
 rebuildVisualEstatesGrid();
 }

 function rebuildVisualEstatesGrid() {
 var grid = document.getElementById('v086-est-card-grid');
 var origList = document.getElementById('estate-charter-list');
 var Eng = root.LFGEngine;
 var ss = hwState.saveStore;
 if (!grid || !origList || !Eng || !Eng.WORLD_ATLAS_V070 || !Eng.WORLD_ATLAS_V070.charterEstates) return;

 var estates = Object.values(Eng.WORLD_ATLAS_V070.charterEstates);
 if (estates.length === 0) return;
 if (!hwState.selectedEstateId || !Eng.WORLD_ATLAS_V070.charterEstates[hwState.selectedEstateId]) {
 hwState.selectedEstateId = estates[0].estateId;
 }

 var estState = (ss && ss.profile && ss.profile.estates) || { sovereignCharterWritAvailable: true, unlockedEstates: {} };

 grid.innerHTML = estates.map(function (ed) {
 var unl = estState.unlockedEstates && estState.unlockedEstates[ed.estateId];
 var isPrim = (estState.primarySeatEstateId === ed.estateId);
 var sel = (ed.estateId === hwState.selectedEstateId);
 var imgUrl = renderEstateArchitecturalCardImg(ed);
 var costTag = unl
 ? (isPrim ? 'PRIMARY HOME' : ('OWNED (' + ((unl.unlockedWings || []).length || 1) + '/3 Wings)'))
 : (estState.sovereignCharterWritAvailable ? 'FREE WRIT (+100 Schm)' : 'Regional Charter Deed');

 return '<div class="v086-est-card' + (sel ? ' selected' : '') + '" data-v086estcard="' + esc(ed.estateId) + '">' +
 '<div style="position:relative;">' +
 '<img src="' + imgUrl + '" alt="' + esc(ed.name) + '" />' +
 (isPrim ? '<span style="position:absolute;top:4px;right:4px;background:rgba(6,95,70,0.94);color:#a7f3d0;font-size:8.5px;font-weight:900;padding:1px 5px;border-radius:5px;">PRIMARY</span>' : '') +
 '</div>' +
 '<strong style="font-size:10.5px;color:#f8fafc;line-height:1.2;">' + esc(ed.name) + '</strong>' +
 '<span style="font-size:9.2px;color:#86efac;font-weight:700;">' + esc(ed.boonName) + '</span>' +
 '<span style="font-size:9.5px;font-weight:900;color:' + (unl ? '#4ade80' : '#fde047') + ';margin-top:auto;">' + esc(costTag) + '</span>' +
 '</div>';
 }).join('');

 grid.querySelectorAll('[data-v086estcard]').forEach(function (card) {
 card.addEventListener('click', function () {
 hwState.selectedEstateId = card.dataset.v086estcard;
 grid.querySelectorAll('.v086-est-card').forEach(function (c) { c.classList.toggle('selected', c === card); });
 syncSelectedEstateInspector();
 });
 });

 syncSelectedEstateInspector();
 }

 function syncSelectedEstateInspector() {
 var Eng = root.LFGEngine;
 var ss = hwState.saveStore;
 var origList = document.getElementById('estate-charter-list');
 if (!Eng || !origList || !hwState.selectedEstateId) return;

 var ed = Eng.WORLD_ATLAS_V070.charterEstates[hwState.selectedEstateId];
 if (!ed) return;
 var meta = ESTATE_VISUAL_META[ed.regionId] || ESTATE_VISUAL_META.REG_01_ASHENHOLD_BASIN;
 var estState = (ss && ss.profile && ss.profile.estates) || { sovereignCharterWritAvailable: true, unlockedEstates: {} };
 var unl = estState.unlockedEstates && estState.unlockedEstates[ed.estateId];
 var isPrim = (estState.primarySeatEstateId === ed.estateId);
 var wingsCnt = (unl && Array.isArray(unl.unlockedWings)) ? unl.unlockedWings.length : 0;

 document.getElementById('v086-est-sel-name').textContent = ed.name;
 document.getElementById('v086-est-sel-status').textContent = unl ? (wingsCnt + '/3 Wings Unlocked') : '3-Wing Regional Manor';
 document.getElementById('v086-est-sel-desc').textContent = meta.desc;
 document.getElementById('v086-est-sel-boon').textContent = 'Primary Home Boon: ' + ed.boonName;
 document.getElementById('v086-est-sel-price').textContent = unl
 ? (isPrim ? 'Active Primary Home & Relic Armory Vault' : 'Owned in Your Charter Registry')
 : (estState.sovereignCharterWritAvailable ? 'Cost: 1 Free Sovereign Charter Writ (+100 Bonus Schmeckles!)' : 'Cost: Regional Discovery + Charter Deed');

 var actRow = document.getElementById('v086-est-action-row');
 if (unl) {
 actRow.innerHTML =
 '<button type="button" class="btn primary" id="v086-est-enter-btn" style="flex:1.2;">Enter 3D Estate</button>' +
 (!isPrim ? '<button type="button" class="btn" id="v086-est-prim-btn">Set Primary</button>' : '') +
 (wingsCnt < 3 ? '<button type="button" class="btn" id="v086-est-wing-btn">Expand Wing (1500g+)</button>' : '');

 document.getElementById('v086-est-enter-btn').addEventListener('click', function () {
 var b = origList.querySelector('[data-enterest="' + ed.estateId + '"]');
 if (b) b.click();
 else travelOrTourEstate(ed.estateId, false);
 });
 var pBtn = document.getElementById('v086-est-prim-btn');
 if (pBtn) pBtn.addEventListener('click', function () {
 var b = origList.querySelector('[data-setprim="' + ed.estateId + '"]');
 if (b) b.click();
 });
 var wBtn = document.getElementById('v086-est-wing-btn');
 if (wBtn) wBtn.addEventListener('click', function () {
 var b = origList.querySelector('[data-expwing="' + ed.estateId + '"]');
 if (b) b.click();
 });
 } else {
 actRow.innerHTML =
 '<button type="button" class="btn" id="v086-est-tour-btn" style="flex:1;border-color:#38bdf8;color:#bae6fd;">Tour 3D Estate</button>' +
 '<button type="button" class="btn primary" id="v086-est-claim-btn" style="flex:1.2;">' +
 (estState.sovereignCharterWritAvailable ? 'Claim Free (+100 Schm)' : 'Unlock Estate') +
 '</button>';

 document.getElementById('v086-est-tour-btn').addEventListener('click', function () {
 travelOrTourEstate(ed.estateId, true);
 });
 document.getElementById('v086-est-claim-btn').addEventListener('click', function () {
 var b = origList.querySelector('[data-unlockest="' + ed.estateId + '"]');
 if (b) b.click();
 });
 }

 ensureSharedEstate3DDiorama(ed);
 }

 /* ==========================================================================
 * 8. CLEAN 4-CARD CHARTER TREASURY & REDEEM WRIT UI (#emp-pane-treasury)
 * ========================================================================== */
 function polishCharterTreasuryPane() {
 var pane = document.getElementById('emp-pane-treasury');
 if (!pane || pane.__v086Polished) return;
 pane.__v086Polished = true;

 var cofferMeta = {
 PACK_500: { title: 'Apprentice Pouch', amt: '500 Schmeckles', price: '$5', bonus: 'Starter Pack', color: '#93c5fd' },
 PACK_1150: { title: 'Master Charter Coffer', amt: '1,150 Schmeckles', price: '$10', bonus: '+15% Bonus', color: '#4ade80' },
 PACK_2400: { title: 'Sovereign Treasury', amt: '2,400 Schmeckles', price: '$20', bonus: '+20% Bonus', color: '#c084fc' },
 PACK_5000: { title: 'Grand Patron Vault', amt: '5,000 Schmeckles', price: '$40', bonus: '+25% Best Value',color: '#fde047' }
 };

 pane.querySelectorAll('[data-schmecklepack]').forEach(function (btn) {
 var m = cofferMeta[btn.dataset.schmecklepack];
 if (!m) return;
 btn.classList.add('v086-coffer-card');
 btn.innerHTML =
 '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="' + m.color + '" stroke-width="1.8"><path d="M4 9.5L6.5 5h11L20 9.5v9.5H4V9.5z" fill="' + m.color + '" fill-opacity="0.16"/><path d="M4 12h16M10 12v3h4v-3"/></svg>' +
 '<strong style="font-size:12px;color:#fffbeb;">' + esc(m.amt) + '</strong>' +
 '<span style="font-size:9.5px;color:#cbd5e1;">' + esc(m.title) + '</span>' +
 '<span class="pill" style="margin-top:2px;color:' + m.color + ';border-color:' + m.color + '66;">' + esc(m.price) + ' &bull; ' + esc(m.bonus) + '</span>';
 });
 }

 /* ==========================================================================
 * 9. HOOK RENDER LOOP, CONTEXT PILL & KEYBOARD 'M' WORLD MAP SHORTCUT
 * ========================================================================== */

 /* Equip Ability Tome (#ab-skill-list) cards with each skill's matching Unique SVG Medallion! */
 function attachAbilityTomeMedallions() {
 var listBox = document.getElementById('ab-skill-list');
 if (!listBox || listBox.__v086TomeObserved) return;
 listBox.__v086TomeObserved = true;

 var decorateTome = function () {
 var Eng = root.LFGEngine;
 var ss = hwState.saveStore;
 if (!Eng || !Eng.SKILL_MAP) return;
 var cid = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
 var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : null;

 var cards = listBox.querySelectorAll('.slot-row');
 for (var i = 0; i < cards.length; i++) {
 var card = cards[i];
 if (card.querySelector('.v086-tome-medallion')) continue;
 var slotBtn = card.querySelector('[data-slotsk]') || card.querySelector('[data-unlocksk]') || card.querySelector('[data-morphsk]');
 if (!slotBtn) continue;
 var sid = slotBtn.dataset.slotsk || slotBtn.dataset.unlocksk || slotBtn.dataset.morphsk;
 if (!sid) continue;
 var sk = (cp && Eng.resolveEffectiveSkill) ? Eng.resolveEffectiveSkill(sid, cp) : Eng.SKILL_MAP.get(sid);
 if (!sk) continue;
 var isUlt = !!(sk.isUltimate);
 var med = buildUniqueSkillMedallion(sk, cid, isUlt ? 4 : (i % 4), null);

 var topRow = card.firstElementChild;
 if (topRow) {
 var badge = document.createElement('span');
 badge.className = 'v086-tome-medallion';
 badge.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;margin-right:6px;flex-shrink:0;background:' + med.bg + ';border:1.5px solid ' + med.rim + ';color:' + med.fg + ';';
 badge.innerHTML = med.svg.replace('width="28" height="28"', 'width="20" height="20"');
 topRow.style.alignItems = 'center';
 var titleEl = topRow.firstElementChild;
 if (titleEl) {
 var wrapSpan = document.createElement('span');
 wrapSpan.style.cssText = 'display:inline-flex;align-items:center;min-width:0;';
 topRow.insertBefore(wrapSpan, titleEl);
 wrapSpan.appendChild(badge);
 wrapSpan.appendChild(titleEl);
 }
 }
 }
 };

 var mo = new MutationObserver(decorateTome);
 mo.observe(listBox, { childList: true });
 decorateTome();
 }

 function hookWorldLoopAndShortcuts() {
 var WorldMod = root.LFGWorld;
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (GWM && GWM.prototype && !GWM.prototype.__v086HudWorldHooked) {
 GWM.prototype.__v086HudWorldHooked = true;
 var prevRender = GWM.prototype.renderFrame;
 var lastMs = 0;
 var clockSec = 0;

 GWM.prototype.renderFrame = function (scene, camera) {
 var now = Date.now();
 var dt = lastMs > 0 ? Math.min(0.08, (now - lastMs) * 0.001) : 0.016;
 lastMs = now;
 clockSec += dt;

 hwState.scene = scene;
 hwState.camera = camera;

 /* Clean up temporary tour props automatically if player leaves HOME */
 if (hwState.tourActive && hwState.world && hwState.world.zone !== 'HOME') {
 endEstateTourIfActive(true);
 }

 update3DRoleRingsAndWaystone(this.THREE || root.THREE, scene, clockSec);
 var res = prevRender.apply(this, arguments);

 stepEstate3DDioramaFrame(dt);
 if (now - hwState.lastTickMs >= 75) {
 hwState.lastTickMs = now;
 syncPartyRoleFramesAndSkills();
 }
 return res;
 };
 }

 /* Intercept Context Action Pill click when standing at Courtyard Waystone Shrine */
 var ctxBtn = document.getElementById('context-action-pill');
 if (ctxBtn && !ctxBtn.__v086WaystoneBound) {
 ctxBtn.__v086WaystoneBound = true;
 ctxBtn.addEventListener('click', function (e) {
 if (ctxBtn.dataset.v086WaystoneNear === '1' && ctxBtn.textContent.indexOf('Waystone Shrine') === 0) {
 e.stopImmediatePropagation();
 openWorldMapModal(null);
 }
 }, true);
 }

 /* Intercept Keyboard 'M' to open the new Illustrated 2-Level World Map directly */
 if (!root.__v086MapKeyBound) {
 root.__v086MapKeyBound = true;
 root.addEventListener('keydown', function (e) {
 if (!e || !e.key || e.key.toLowerCase() !== 'm') return;
 if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
 if (hwState.world && hwState.world.pausedByStartMenu) return;
 e.stopImmediatePropagation();
 var modal = ensureWorldMapModal();
 if (modal && modal.classList.contains('active')) modal.classList.remove('active');
 else openWorldMapModal(null);
 }, true);
 }

 /* Also add a button inside Settings -> World Map tab to launch the full Illustrated Map */
 var setMapPane = document.getElementById('set-pane-map');
 if (setMapPane && !document.getElementById('v086-open-visual-map-btn')) {
 var launchBtn = document.createElement('button');
 launchBtn.type = 'button';
 launchBtn.id = 'v086-open-visual-map-btn';
 launchBtn.className = 'btn primary';
 launchBtn.style.cssText = 'padding:8px 12px;font-size:12px;';
 launchBtn.textContent = 'Open Full Illustrated Continent & Waystone Fast-Travel Map';
 launchBtn.addEventListener('click', function () {
 var sm = document.getElementById('settings-modal');
 if (sm) sm.classList.remove('active');
 openWorldMapModal(null);
 });
 setMapPane.insertBefore(launchBtn, setMapPane.firstChild);
 }
 }

 function bootV086HudWorld() {
 injectHudWorldV086Styles();
 upgradeGearDrawerLayoutAndLanguage();
 ensureWorldMapModal();
 mountVisualTwoPaneEstatesModal();
 polishCharterTreasuryPane();
 attachAbilityTomeMedallions();
 hookWorldLoopAndShortcuts();
 syncPartyRoleFramesAndSkills();
 }

 if (typeof document !== 'undefined') {
 if (document.readyState === 'loading') {
 root.addEventListener('DOMContentLoaded', function () {
 setTimeout(bootV086HudWorld, 15);
 });
 } else {
 setTimeout(bootV086HudWorld, 15);
 }
 }
})(typeof window !== 'undefined' ? window : globalThis);
