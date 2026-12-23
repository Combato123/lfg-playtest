/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 HYBRID ARCHITECTURAL EXECUTION MODULE
 * File: lfg_hybrid_eso_v100.js
 * Source Playbook: 02_playbooks/Hybrid LFG x ESO -- Comprehensive Architectural Document
 * Architecture: Crash-Safe Modular Overlay on 5-Module Runtime (DEC-001..114)
 *
 * Executes All 9 Sections of the Hybrid Architecture Playbook Harmonized with
 * Live Engine v3.4.0 (BUILD v1.0-HYBRID LIVE, <65k Tris / <60 Draw Calls):
 * 1. 20 Hz Tactical Relay, Stateless Room-Handoff Tokens & Pre-Queue Validator:
 * - Enforces strict 1T / 1H / 2DPS Holy Trinity composition, locked 4-class /
 * 8-weapon verification, 5-piece set role-tag integrity, and zero Healer
 * offensive attacks (DEC-007).
 * - Mints & verifies stateless WebSocket room-handoff tokens (HANDOFF.*)
 * shared across Dungeon Queue, Jump to Sanctum, and Return to LFG Lobby.
 * - Runs 20 Hz Telemetry Health Checks (Network Latency, FPS/Budget, Tank
 * Aggro Retention %, Healer HPS with 0 Attacks, Dodge & Fury-Block %).
 * 2. Layered Telegraph Grammar, Fury-Block Rings (DEC-026), Weaving & 4 Stances:
 * - Converging 3D Amethyst-Purple (#a855f7) -> Molten-Gold (#facc15)
 * Fury-Block Timing Ring + 0.35s crimson eye-flare / shoulder-dip windup,
 * 3.5 cm (0.035m) damped block/crit micro-recoil, zero-drain perfect parry,
 * and Tank ~5% low-HP Defense-to-Attack conversion passive.
 * - 150 ms mobile client input buffer + strict cancel hierarchy
 * (Fury-Block / Shield Bash / Roll Dodge > Skill > Light Attack),
 * disabling mid-combat bar-swap animation-canceling & Healer attack weaving.
 * - Hold-Attack Heavy Attack resource restore loop (+Magicka / +Stamina) +
 * optional LA -> Skill Rhythm Metronome ring around Attack / Fury-Block.
 * - 4 Role-Locked Tactical Stances (Tank Guard, Triage Sanctuary, Caster
 * Channel, Agile Martial).
 * 3. Disposition Color-Coding, 8-Beat Boss Pips, Aggro Alerts & Compass Pings:
 * - Soft-Gold Neutral NPCs, Solid-Red Hostiles, Thick Crimson-Red Boss frame
 * with 8 Dungeon Beat/Phase Pips + Fury-Block Sync indicator, Emerald Ally
 * role checkmarks, and pulsing Amber/Crimson Non-Tank Aggro alerts.
 * - Camera-yaw-relative Top-Center Horizontal Compass extensions across
 * DUNGEON, HOME (Sanctum), and CAMP: 8-Beat Objective Diamonds, T/H/DPS
 * Party Role Chevrons, Boss Crown/Skull, and Ground-Targeted Callout Pings.
 * 4. Instanced Gothic Sanctums (HOME Housing Amenities & Permissions):
 * - Pins Contact AO discs (y = 0.012) & instanced crypt/sanctum pillar AO
 * decals (y = 0.011) + two-tone spire depth fog within <65k tris / <60 DC.
 * - Spawns interactive 3D Relic Forge (near entrance), 3D Target Effigies
 * (live 20 Hz DPS/HPS & Fury-Block parse meter), Role-Locked Blessing
 * Shrines, and 8-Beat Dungeon Trophy pedestals inside HOME.
 * - Adds Place / Retrieve / Permission ("Scribe / Decorator" Move-Only) tabs
 * inside the 38-deg Furniture Studio.
 * 5. Gothic Relic Codex ("Sticker Book") & 75->25 Scaling Reconstruction:
 * - Permanently catalogs bound dropped set pieces (excluding crafted/ragtag),
 * awards Relic Shards (clears, healthy telemetry runs, +25 deconstruct
 * refund excluding Mythics), and reconstructs any discovered set piece
 * scaling from 75 Relic Shards (1/5) down to 25 Relic Shards (5/5).
 * 6. Streamlined Mobile-First Gothic UI, 256px Packed Skill Atlas & Quickslot:
 * - Top-Left Compact Medieval-Iron Bar (Queue, Relic Codex, Sanctum,
 * Loadout, Settings), Hold-to-Open 6-Wedge Radial Quickslot Wheel,
 * batched 256x256 -> 1024x1024 High-DPI Skill Icon Canvas Atlas with
 * role-locked obsidian-iron frames, Cosmetic Skill Style sync, and
 * High-Contrast / Colorblind Telegraph Accessibility mode.
 * - Pure LFG branding (DEC-045: zero third-party MMO titles in UI).
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_HYBRID_ESO_V100_APPLIED__) return;
 root.__LFG_HYBRID_ESO_V100_APPLIED__ = true;

 var CLASS_HYBRID_SPECS = {
 ironclad_vanguard: {
 roleCode: 'T',
 roleLabel: 'Tank',
 stanceId: 'TANK_GUARD_STANCE',
 stanceName: 'Tank Guard Stance',
 stanceDesc: 'Braced Sword & Shield / Iron Rod guard; Perfect Fury-Block grants zero-drain deflection + aggro pulse; <50% HP converts 5% DEF into bonus ATK.',
 lockedWeapons: ['sword_shield', 'defense_iron_rod'],
 resource: 'STAMINA',
 attacksAllowed: true,
 framePrimary: '#38bdf8',
 frameSecondary: '#f59e0b',
 blessings: [
 { id: 'BLESS_IRON_BULWARK', name: 'Shrine of the Iron Bulwark', desc: '+8% Block Mitigation & +12% Threat Generation', defMul: 1.06, hpMul: 1.04 },
 { id: 'BLESS_ANVIL_WARD', name: 'Shrine of the Sovereign Anvil', desc: '+6% Max Health & +15% Posture Break on Shield Bash', defMul: 1.03, hpMul: 1.06 }
 ]
 },
 sanctum_cleric: {
 roleCode: 'H',
 roleLabel: 'Healer',
 stanceId: 'TRIAGE_SANCTUARY_STANCE',
 stanceName: 'Triage Sanctuary Stance',
 stanceDesc: 'Strictly 0.0 offensive damage (DEC-007). Boosts Staff of Life / Fountain of Youth restorative throughput (+8%) and surfaces party triage chevrons on the compass.',
 lockedWeapons: ['healing_staff', 'healing_rod'],
 resource: 'MAGICKA',
 attacksAllowed: false,
 framePrimary: '#10b981',
 frameSecondary: '#fefce8',
 blessings: [
 { id: 'BLESS_TIDAL_GRACE', name: 'Shrine of Tidal Grace', desc: '+9% Outgoing Healing & +10% Magicka Recovery (0.0 Enemy Dmg)', atkMul: 1.08, hpMul: 1.03 },
 { id: 'BLESS_WORLD_TREE', name: 'Shrine of the World-Tree Canopy', desc: '+6% Sanctuary Barrier Strength & +5% Triage Haste (0.0 Enemy Dmg)', atkMul: 1.05, hpMul: 1.05 }
 ]
 },
 arcane_magus: {
 roleCode: 'DPS',
 roleLabel: 'Magicka DPS',
 stanceId: 'CASTER_CHANNEL_STANCE',
 stanceName: 'Caster Channel Stance',
 stanceDesc: 'Upper-body additive spell channeling allows continuous lower-body strafing out of floor cones while sustaining Fire/Lightning elemental pressure (+5% 5pc proc synergy).',
 lockedWeapons: ['fire_staff', 'lightning_staff'],
 resource: 'MAGICKA',
 attacksAllowed: true,
 framePrimary: '#ef4444',
 frameSecondary: '#3b82f6',
 blessings: [
 { id: 'BLESS_PYRE_CONDUIT', name: 'Shrine of the Solar Pyre', desc: '+7% Elemental Spell Power & +18 Magicka Restore on Heavy Channel', atkMul: 1.07, hpMul: 1.00 },
 { id: 'BLESS_STORM_ASTRAL', name: 'Shrine of the Storm Astrolabe', desc: '+6% Critical Surge & +8% AoE Telegraph Evasion Speed', atkMul: 1.06, hpMul: 1.02 }
 ]
 },
 shadow_skirmisher: {
 roleCode: 'DPS',
 roleLabel: 'Stamina DPS',
 stanceId: 'AGILE_MARTIAL_STANCE',
 stanceName: 'Agile Martial Stance',
 stanceDesc: 'Low-center Dual-Blade / Spear martial stance granting +8% flanking strike power and crisp Roll-Dodge invulnerability frames through floor telegraphs.',
 lockedWeapons: ['dual_blades', 'spear'],
 resource: 'STAMINA',
 attacksAllowed: true,
 framePrimary: '#d97706',
 frameSecondary: '#22c55e',
 blessings: [
 { id: 'BLESS_GALE_FLANK', name: 'Shrine of the Kurgan Gale', desc: '+8% Flanking Physical Power & -10% Roll-Dodge Stamina Cost', atkMul: 1.07, hpMul: 1.00 },
 { id: 'BLESS_VIPER_EDGE', name: 'Shrine of the Briar Viper', desc: '+6% Bleed/Venom Potency & +18 Stamina Restore on Heavy Strike', atkMul: 1.06, hpMul: 1.02 }
 ]
 }
 };

 var SKILL_STYLE_PALETTES = {
 DEFAULT: { label: 'Canonical Role Iron', filter: 'none', ring: '' },
 MOLTEN_GOLD: { label: 'Molten Sovereign Gold', filter: 'sepia(0.35) saturate(1.45) hue-rotate(-8deg)', ring: '#facc15' },
 ABYSSAL_VIOLET: { label: 'Pale-Choir Amethyst', filter: 'hue-rotate(48deg) saturate(1.35)', ring: '#c084fc' },
 VERDANT_LIFE: { label: 'World-Tree Emerald', filter: 'hue-rotate(-32deg) saturate(1.30)', ring: '#34d399' }
 };

 var hyState = {
 world: null,
 saveStore: null,
 worldMgr: null,
 scene: null,
 camera: null,
 renderer: null,
 /* 150ms Input Buffer & Heavy Attack Channel */
 bufferedSkill: null, /* { slotIdx, expiresAtMs } */
 skillGcdUntilMs: 0,
 attackHoldStartMs: 0,
 attackHolding: false,
 heavyChanneledThisHold: false,
 /* Fury-Block & Recoil */
 furyRingGrp: null,
 furyOuterMesh: null,
 furyTargetRingMesh: null,
 activeFuryWindow: null, /* { tgId, progress, inSweetSpot, casterId } */
 recoilOffsetCm: 0,
 lastPerfectBlockMs: 0,
 /* 20 Hz Telemetry Health Probe */
 fpsFrames: 0,
 fpsLastSampleMs: Date.now(),
 measuredFps: 60,
 latencyMs: 14,
 tankAggroSamples: 0,
 tankAggroHeld: 0,
 healerHealTotal: 0,
 healerAttackViolations: 0,
 telegraphTotalCount: 0,
 telegraphCompliedCount: 0,
 seenResolvedTgIds: {},
 lastSeenDungeonBeat: 0,
 /* Ground-Targeted Callout Ping */
 customCalloutPing: null, /* { x, z, expiresAtMs, roleLabel } */
 callout3dMesh: null,
 /* Sanctum 3D Amenities & Parsing Meter */
 sanctumGroup: null,
 parseWindowStartMs: 0,
 parseDmgTotal: 0,
 parseHealTotal: 0,
 parseFuryBlocks: 0,
 nearSanctumAmenity: null,
 /* High-DPI 256x256 Packed Skill Icon Atlas */
 skillAtlasCanvas: null,
 skillAtlasMap: {},
 skillAtlasNextSlot: 0,
 /* UI Flags */
 radialOpen: false,
 metronomeBeatPhase: 0,
 lastHudTickMs: 0,
 codexFilterClass: 'ACTIVE'
 };

 function esc(s) {
 return String(s === undefined || s === null ? '' : s)
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .split('"').join('&quot;');
 }

 function fnv1a8(str) {
 var h = 0x811c9dc5;
 var s = String(str || '');
 for (var i = 0; i < s.length; i++) {
 h ^= s.charCodeAt(i);
 h = Math.imul(h, 0x01000193) >>> 0;
 }
 return ('00000000' + h.toString(16)).slice(-8);
 }

 function isPregameOpen() {
 if (typeof document === 'undefined') return false;
 var pg = document.getElementById('pregame-start-screen');
 return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
 }

 function resolveWorld() {
 if (hyState.world) return hyState.world;
 var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
 var c2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
 var c3 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
 var c4 = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state && root.LFGQuestsNpcs.state.world;
 hyState.world = c1 || c2 || c3 || c4 || null;
 if (hyState.world && hyState.world.saveStore && !hyState.saveStore) {
 hyState.saveStore = hyState.world.saveStore;
 }
 return hyState.world;
 }

 function resolveSaveStore() {
 if (hyState.saveStore) return hyState.saveStore;
 var w = resolveWorld();
 if (w && w.saveStore) {
 hyState.saveStore = w.saveStore;
 return w.saveStore;
 }
 return null;
 }

 function showToast(msg) {
 if (typeof document === 'undefined' || !msg) return;
 var el = document.getElementById('combat-toast');
 if (!el) return;
 el.textContent = msg;
 el.style.display = 'block';
 }

 function ensureHybridProfileFields(ss) {
 if (!ss || !ss.profile) return null;
 var p = ss.profile;
 if (typeof p.relicShards !== 'number' || !Number.isFinite(p.relicShards)) {
 p.relicShards = 75; /* Starter Relic Shard grant so players can test Relic Codex immediately */
 }
 if (!p.relicCodex || typeof p.relicCodex !== 'object') {
 p.relicCodex = {}; /* setId -> { HEAD: true, SHOULDERS: true, CHEST: true, BREECHES: true, SHOES: true, WEAPON: true } */
 }
 if (!p.clearedDungeonBeats || typeof p.clearedDungeonBeats !== 'object') {
 p.clearedDungeonBeats = {};
 }
 if (!p.sanctumBlessingByClass || typeof p.sanctumBlessingByClass !== 'object') {
 p.sanctumBlessingByClass = {
 ironclad_vanguard: 'BLESS_IRON_BULWARK',
 sanctum_cleric: 'BLESS_TIDAL_GRACE',
 arcane_magus: 'BLESS_PYRE_CONDUIT',
 shadow_skirmisher: 'BLESS_GALE_FLANK'
 };
 }
 if (!p.sanctumPermissions || typeof p.sanctumPermissions !== 'object') {
 p.sanctumPermissions = { guestRole: 'SCRIBE_DECORATOR_MOVE_ONLY', allowPartyMove: true };
 }
 if (!p.settings) p.settings = {};
 if (p.settings.weaveMetronome === undefined) p.settings.weaveMetronome = false;
 if (p.settings.highContrastTelegraphs === undefined) p.settings.highContrastTelegraphs = false;
 if (!p.settings.skillStylePalette) p.settings.skillStylePalette = 'DEFAULT';
 return p;
 }

 /* ==========================================================================
 * 1. STATELESS ROOM-HANDOFF TOKENS, PRE-QUEUE VALIDATOR & 20 HZ TELEMETRY
 * ========================================================================== */
 function mintStatelessRoomHandoffToken(targetRoute, extraMeta) {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 var p = ensureHybridProfileFields(ss);
 var cid = (p && p.activeClassId) || 'ironclad_vanguard';
 var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : { level: 1 };
 var ver = validatePreQueueLoadout(w, ss, cid);

 var payloadObj = {
 v: '1.0',
 route: targetRoute || 'dungeon_instance',
 regionId: (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN',
 instanceId: (extraMeta && extraMeta.instanceId) || (w && w.currentInstanceId) || 'D_01_SUNKEN_RELIQUARY',
 heroName: (p && p.displayName) || 'Hero',
 rescueTag: (p && p.rescueTag) || 'WOLF-1000',
 classId: cid,
 roleCode: (CLASS_HYBRID_SPECS[cid] && CLASS_HYBRID_SPECS[cid].roleCode) || 'T',
 heroLv: (cp && cp.level) || 1,
 roleVerified: !!ver.verified,
 ts: Date.now()
 };
 var jsonStr = JSON.stringify(payloadObj);
 var b64 = typeof btoa === 'function' ? btoa(unescape(encodeURIComponent(jsonStr))) : jsonStr;
 var token = 'HANDOFF.' + b64 + '.' + fnv1a8('LFG_HANDOFF_V1:' + b64);
 if (p) {
 p.lastRoomHandoffToken = token;
 }
 return { ok: true, token: token, payload: payloadObj, validation: ver };
 }

 function consumeStatelessRoomHandoffToken(tokenStr) {
 var raw = String(tokenStr || '').trim();
 var parts = raw.split('.');
 if (parts.length !== 3 || parts[0] !== 'HANDOFF') {
 return { ok: false, reason: 'Malformed HANDOFF token header.' };
 }
 if (fnv1a8('LFG_HANDOFF_V1:' + parts[1]) !== parts[2].toLowerCase()) {
 return { ok: false, reason: 'HANDOFF token signature mismatch.' };
 }
 try {
 var jsonStr = decodeURIComponent(escape(atob(parts[1])));
 var payload = JSON.parse(jsonStr);
 return { ok: true, payload: payload };
 } catch (e) {
 return { ok: false, reason: 'Unable to decode HANDOFF payload.' };
 }
 }

 function validatePreQueueLoadout(w, ss, targetClassId) {
 var p = ensureHybridProfileFields(ss);
 var cid = targetClassId || (p && p.activeClassId) || 'ironclad_vanguard';
 var spec = CLASS_HYBRID_SPECS[cid] || CLASS_HYBRID_SPECS.ironclad_vanguard;
 if (!p) {
 return { verified: false, weaponValid: false, setPiecesCount: 0, fivePieceComplete: false, holyTrinityOk: true, issues: ['Profile unavailable.'] };
 }

 var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
 var wId = (eqW && (eqW.weaponId || eqW.weaponArchetypeId)) || 'bare_fists';
 var weaponValid = spec.lockedWeapons.indexOf(wId) >= 0;

 /* Audit 5 Armor Slots + Bridge Weapon Set Integrity */
 var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
 var slots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
 var validRoleArmorCount = 0;
 var nonRagtagCount = 0;
 for (var i = 0; i < slots.length; i++) {
 var it = eqA[slots[i]];
 if (it && (!it.classId || it.classId === cid) && (!it.requiredClassId || it.requiredClassId === cid)) {
 validRoleArmorCount++;
 if (!it.isRagtag && it.rarity !== 'RAGTAG_WORN') nonRagtagCount++;
 }
 }

 var setStats = (w && typeof w.computeEntitySetStats === 'function')
 ? w.computeEntitySetStats(cid, eqA, eqW)
 : { count: nonRagtagCount };
 var setCount = Math.max(Number(setStats && setStats.count) || 0, nonRagtagCount);
 var fivePieceActive = (setCount >= 5);

 /* Verify Strict 1T / 1H / 2DPS Party Composition */
 var party = (w && Array.isArray(w.party)) ? w.party : [];
 var tCnt = 0, hCnt = 0, dCnt = 0;
 for (var pi = 0; pi < party.length; pi++) {
 var m = party[pi];
 if (!m) continue;
 if (m.classId === 'ironclad_vanguard') tCnt++;
 else if (m.classId === 'sanctum_cleric') hCnt++;
 else dCnt++;
 }
 var trinityOk = (party.length === 0) || (tCnt === 1 && hCnt === 1 && dCnt === 2);

 /* Healer Zero-Attack Integrity Check */
 var clericClean = (cid !== 'sanctum_cleric') || (hyState.healerAttackViolations === 0 && !spec.attacksAllowed);

 var issues = [];
 if (!weaponValid) {
 issues.push('Equipped weapon (' + wId.replace(/_/g, ' ') + ') is not a locked ' + spec.roleLabel + ' signature weapon (' + spec.lockedWeapons.join(' or ').replace(/_/g, ' ') + ').');
 }
 if (!trinityOk) {
 issues.push('Party must lock strict 1 Tank / 1 Healer / 2 DPS Holy Trinity (currently ' + tCnt + 'T/' + hCnt + 'H/' + dCnt + 'DPS).');
 }
 if (!clericClean) {
 issues.push('Healer zero-attack guardrail violation detected.');
 }
 var instGate = (root.LFGCheckInstanceLevelGate && w)
  ? root.LFGCheckInstanceLevelGate(w, (w && w.currentInstanceId) || 'D_01_SUNKEN_RELIQUARY')
  : { allowed: (((ss && ss.getClassProgress) ? (ss.getClassProgress(cid).level || 1) : 1) >= 5), reqLv: 5, heroLv: 1, label: 'The Sunken Reliquary' };
 if (!instGate.allowed) {
  issues.push(instGate.label + ' requires Hero Lv.' + instGate.reqLv + '+ (currently Lv.' + instGate.heroLv + '). Farm open-world camps & quests first!');
 }

 return {
 classId: cid,
 roleCode: spec.roleCode,
 roleLabel: spec.roleLabel,
 stanceName: spec.stanceName,
 weaponId: wId,
 weaponValid: weaponValid,
 validRoleArmorCount: validRoleArmorCount,
 setCount: setCount,
 fivePieceActive: fivePieceActive,
 holyTrinityOk: trinityOk,
 clericZeroAttackOk: clericClean,
 dungeonLevelOk: !!instGate.allowed,
 dungeonReqLv: instGate.reqLv || 5,
 verified: weaponValid && trinityOk && clericClean && !!instGate.allowed,
 fullRaidSetReady: weaponValid && trinityOk && clericClean && fivePieceActive,
 issues: issues
 };
 }

 function getTelemetryHealthSnapshot() {
 var aggroPct = hyState.tankAggroSamples > 0
 ? Math.round((hyState.tankAggroHeld / hyState.tankAggroSamples) * 100)
 : 100;
 var dodgeBlockPct = hyState.telegraphTotalCount > 0
 ? Math.round((hyState.telegraphCompliedCount / hyState.telegraphTotalCount) * 100)
 : 100;
 var rInfo = (hyState.renderer && hyState.renderer.info && hyState.renderer.info.render) || { triangles: 0, calls: 0 };
 var tris = Number(rInfo.triangles) || 18400;
 var calls = Number(rInfo.calls) || 28;
 return {
 latencyMs: hyState.latencyMs,
 fps: hyState.measuredFps,
 triangles: tris,
 drawCalls: calls,
 budgetHealthy: (tris <= 65000 && calls <= 60),
 tankAggroRetentionPct: aggroPct,
 healerRestorativeTotal: Math.round(hyState.healerHealTotal),
 healerZeroAttacksVerified: (hyState.healerAttackViolations === 0),
 dodgeAndFuryBlockPct: dodgeBlockPct
 };
 }

 /* ==========================================================================
 * 2. GOTHIC RELIC CODEX ("STICKER BOOK") & 75->25 RELIC SHARD RECONSTRUCTION
 * ========================================================================== */
 function computeReconstructionShardCost(discoveredSlotsCount) {
 /* Playbook Sec 7: 1 piece discovered = 75 Relic Shards; Full 5/5 set discovered = 25 Relic Shards */
 var cnt = Math.max(1, Math.min(5, Number(discoveredSlotsCount) || 1));
 return Math.round(75 - ((cnt - 1) / 4) * 50);
 }

 function catalogBindableItemIntoRelicCodex(p, item) {
 if (!p || !item) return false;
 if (item.isRagtag || item.rarity === 'RAGTAG_WORN' || item.weaponId === 'bare_fists') return false;
 if (item.isCraftedNonSet) return false;

 var setId = item.setId;
 var Eng = root.LFGEngine;
 if (!setId && item.classId && Eng && Array.isArray(Eng.STARTER_FIVE_PIECE_SETS)) {
 var tier = item.setTier || 'OVERLAND';
 var matchSet = (Eng.ALL_GEAR_SETS || Eng.STARTER_FIVE_PIECE_SETS).find(function (s) {
 return s && s.classId === item.classId && (!s.setTier || s.setTier === tier);
 });
 if (matchSet) setId = matchSet.setId;
 }
 if (!setId) return false;

 var slot = String(item.slot || (item.weaponId ? 'WEAPON' : 'CHEST')).toUpperCase();
 if (!p.relicCodex[setId]) p.relicCodex[setId] = {};
 if (!p.relicCodex[setId][slot]) {
 p.relicCodex[setId][slot] = true;
 return true;
 }
 return false;
 }

 function scanProfileItemsIntoRelicCodex(ss) {
 var p = ensureHybridProfileFields(ss);
 if (!p) return 0;
 var added = 0;
 var classes = ['ironclad_vanguard', 'sanctum_cleric', 'arcane_magus', 'shadow_skirmisher'];
 for (var ci = 0; ci < classes.length; ci++) {
 var cid = classes[ci];
 var wpn = p.equippedWeapons && p.equippedWeapons[cid];
 if (wpn && catalogBindableItemIntoRelicCodex(p, wpn)) added++;
 var arm = (p.equippedArmor && p.equippedArmor[cid]) || {};
 Object.keys(arm).forEach(function (sl) {
 if (arm[sl] && catalogBindableItemIntoRelicCodex(p, arm[sl])) added++;
 });
 }
 (p.inventory || []).forEach(function (it) {
 if (catalogBindableItemIntoRelicCodex(p, it)) added++;
 });
 (p.houseVault || []).forEach(function (it) {
 if (catalogBindableItemIntoRelicCodex(p, it)) added++;
 });
 if (added > 0 && typeof ss.save === 'function') ss.save();
 return added;
 }

 function getAllCodexSetsCatalog() {
 var Eng = root.LFGEngine;
 var out = [];
 if (Eng && Eng.ALL_SETS_BY_ID && typeof Eng.ALL_SETS_BY_ID.forEach === 'function') {
 Eng.ALL_SETS_BY_ID.forEach(function (s) {
 if (s && s.setId) out.push(s);
 });
 } else if (Eng && Array.isArray(Eng.STARTER_FIVE_PIECE_SETS)) {
 out = Eng.STARTER_FIVE_PIECE_SETS.slice();
 }
 return out;
 }

 function reconstructItemFromRelicCodex(setId, slotKey) {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 var Eng = root.LFGEngine;
 if (!w || !ss || !ss.profile || w.inCombat) {
 return { ok: false, reason: 'Step out of combat or visit a Relic Forge to reconstruct gear.' };
 }
 var p = ensureHybridProfileFields(ss);
 var rec = p.relicCodex[setId] || {};
 var armorSlots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
 if (!rec[slotKey]) {
 return { ok: false, reason: 'You must bind this slot in the Relic Codex at least once before reconstructing it.' };
 }

 var discoveredArmorCnt = armorSlots.filter(function (sl) { return !!rec[sl]; }).length;
 var cost = computeReconstructionShardCost(Math.max(1, discoveredArmorCnt));
 if ((p.relicShards || 0) < cost) {
 return { ok: false, reason: 'Need ' + cost + ' Relic Shards (have ' + (p.relicShards || 0) + '). Complete dungeon beats or deconstruct bound set drops (+25 Shards)!' };
 }

 var allSets = getAllCodexSetsCatalog();
 var sDef = allSets.find(function (s) { return s.setId === setId; });
 if (!sDef) return { ok: false, reason: 'Unknown Relic Set.' };

 var cid = sDef.classId || p.activeClassId || 'ironclad_vanguard';
 var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
 var heroLv = Math.max(1, (cp && cp.level) || 1);
 var tier = sDef.setTier || 'DUNGEON';
 /* Playbook Sec 7 Quality Track: Dungeon = Rare (Blue), Boss/Elite = Epic (Purple), Relic/Mythic (Grand Trial) = Legendary (Orange/Gold) */
 var rar = tier === 'GRAND_TRIAL' ? 'LEGENDARY_GOLD' : (tier === 'DUNGEON' ? 'EPIC_PURPLE' : 'RARE_BLUE');

 var builtItem = null;
 if (slotKey === 'WEAPON') {
 var spec = CLASS_HYBRID_SPECS[cid] || CLASS_HYBRID_SPECS.ironclad_vanguard;
 var wArch = spec.lockedWeapons[0];
 if (Eng && Eng.LootRoller && typeof Eng.LootRoller.generateProceduralWeaponItem === 'function') {
 builtItem = Eng.LootRoller.generateProceduralWeaponItem(cid, wArch, rar, Math.random, heroLv, { setTier: tier, setId: setId });
 }
 if (!builtItem) {
 builtItem = {
 id: 'rc_wpn_' + Date.now(),
 itemId: 'rc_wpn_' + Date.now(),
 kind: 'WEAPON',
 slot: 'WEAPON',
 classId: cid,
 requiredClassId: cid,
 weaponId: wArch,
 weaponArchetypeId: wArch,
 setId: setId,
 setName: sDef.displayName,
 setTier: tier,
 setPieceWeight: tier === 'GRAND_TRIAL' ? 2 : 1,
 rarity: rar,
 itemLevel: heroLv,
 itemName: sDef.displayName + ' Reconstructed ' + wArch.replace(/_/g, ' '),
 name: sDef.displayName + ' Reconstructed ' + wArch.replace(/_/g, ' '),
 basePower: 118 + heroLv * 4,
 atkBonus: 18 + heroLv * 3,
 defBonus: 12 + heroLv * 2
 };
 }
 } else {
 if (Eng && Eng.LootRoller && typeof Eng.LootRoller.generateProceduralArmorItem === 'function') {
 builtItem = Eng.LootRoller.generateProceduralArmorItem(cid, slotKey, rar, Math.random, heroLv, { setTier: tier, setId: setId });
 }
 if (!builtItem) {
 builtItem = {
 id: 'rc_arm_' + slotKey + '_' + Date.now(),
 itemId: 'rc_arm_' + slotKey + '_' + Date.now(),
 kind: 'ARMOR',
 slot: slotKey,
 classId: cid,
 requiredClassId: cid,
 setId: setId,
 setName: sDef.displayName,
 setTier: tier,
 rarity: rar,
 itemLevel: heroLv,
 itemName: sDef.displayName + ' ' + slotKey.charAt(0) + slotKey.slice(1).toLowerCase(),
 name: sDef.displayName + ' ' + slotKey.charAt(0) + slotKey.slice(1).toLowerCase(),
 atkBonus: 14 + heroLv * 2,
 defBonus: 22 + heroLv * 3,
 hpBonus: 65 + heroLv * 16
 };
 }
 builtItem.setId = setId;
 }

 if (root.LFGQaGrindFixV091 && typeof root.LFGQaGrindFixV091.normalizeSingleRelicItem === 'function') {
 root.LFGQaGrindFixV091.normalizeSingleRelicItem(builtItem, cid);
 }

 p.relicShards -= cost;
 if (!Array.isArray(p.inventory)) p.inventory = [];
 p.inventory.unshift(builtItem);
 ss.save();
 return { ok: true, item: builtItem, cost: cost, remainingShards: p.relicShards };
 }

 function deconstructBagItemForRelicShards(itemId) {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss || !ss.profile || w.inCombat) {
 return { ok: false, reason: 'Cannot deconstruct during active combat.' };
 }
 var p = ensureHybridProfileFields(ss);
 var bag = p.inventory || [];
 var idx = -1;
 for (var i = 0; i < bag.length; i++) {
 if (bag[i] && (bag[i].itemId === itemId || bag[i].id === itemId)) { idx = i; break; }
 }
 if (idx < 0) return { ok: false, reason: 'Item not found in Carry Bag.' };
 var it = bag[idx];
 if (it.locked) return { ok: false, reason: 'Item is locked -- unlock it before deconstructing.' };
 /* Playbook Sec 7: Deconstruction refund = 25 Relic Shards (excludes Mythics / Legendary Gold) */
 if (it.rarity === 'LEGENDARY_GOLD' || it.isMythic) {
 return { ok: false, reason: 'Mythic / Legendary Gold relics are excluded from Shard deconstruction.' };
 }
 if (it.isRagtag || it.rarity === 'RAGTAG_WORN') {
 return { ok: false, reason: 'Traveler ragtag linen yields 0 Relic Shards.' };
 }

 catalogBindableItemIntoRelicCodex(p, it);
 bag.splice(idx, 1);
 p.relicShards = (Number(p.relicShards) || 0) + 25;
 ss.save();
 return { ok: true, refunded: 25, totalShards: p.relicShards, itemName: it.itemName || it.name || 'Relic' };
 }

 /* ==========================================================================
 * 3. FURY-BLOCK CONVERGING RING (DEC-026), 150MS BUFFER, HEAVY ATTACK & STANCE
 * ========================================================================== */
 function ensure3dFuryBlockAndCalloutMeshes(THREE, scene) {
 if (!THREE || !scene) return;
 if (!hyState.furyRingGrp || hyState.furyRingGrp.parent !== scene) {
 var grp = new THREE.Group();
 grp.name = 'LFG_V100_FuryBlockTimingGroup';
 grp.visible = false;

 var innerTarget = new THREE.Mesh(
 new THREE.RingGeometry(0.76, 0.88, 36),
 new THREE.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
 );
 innerTarget.rotation.x = -Math.PI / 2;

 var outerConv = new THREE.Mesh(
 new THREE.RingGeometry(0.84, 0.98, 36),
 new THREE.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.92, side: THREE.DoubleSide, depthWrite: false })
 );
 outerConv.rotation.x = -Math.PI / 2;
 outerConv.position.y = 0.015;

 grp.add(innerTarget, outerConv);
 scene.add(grp);
 hyState.furyRingGrp = grp;
 hyState.furyTargetRingMesh = innerTarget;
 hyState.furyOuterMesh = outerConv;
 }

 if (!hyState.callout3dMesh || hyState.callout3dMesh.parent !== scene) {
 var pingGrp = new THREE.Group();
 pingGrp.name = 'LFG_V100_TacticalCalloutPing3D';
 pingGrp.visible = false;

 var pRing = new THREE.Mesh(
 new THREE.RingGeometry(0.85, 1.12, 28),
 new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
 );
 pRing.rotation.x = -Math.PI / 2;

 var pBeam = new THREE.Mesh(
 new THREE.CylinderGeometry(0.08, 0.36, 4.8, 14, 1, true),
 new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.36, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
 );
 pBeam.position.y = 2.4;

 pingGrp.add(pRing, pBeam);
 scene.add(pingGrp);
 hyState.callout3dMesh = pingGrp;
 }
 }

 function stepFuryBlockTimingAndRecoil(THREE, scene, dt, clockSec) {
 var w = resolveWorld();
 if (!THREE || !scene || !w || isPregameOpen()) {
 if (hyState.furyRingGrp) hyState.furyRingGrp.visible = false;
 if (hyState.callout3dMesh) hyState.callout3dMesh.visible = false;
 return;
 }
 ensure3dFuryBlockAndCalloutMeshes(THREE, scene);

 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (!lh || lh.hp <= 0) {
 hyState.furyRingGrp.visible = false;
 return;
 }

 var OW = root.LFGOpenWorld;
 var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
 var hx = lh._renderX !== undefined ? lh._renderX : (lh.x || 0);
 var hz = lh._renderZ !== undefined ? lh._renderZ : (lh.z || 0);
 var hy = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, hx, hz) : 0;

 /* 1. Update 3D Ground Callout Ping if active */
 if (hyState.customCalloutPing && Date.now() < hyState.customCalloutPing.expiresAtMs) {
 var cp = hyState.customCalloutPing;
 var py = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, cp.x, cp.z) : 0;
 hyState.callout3dMesh.visible = true;
 hyState.callout3dMesh.position.set(cp.x, py + 0.06, cp.z);
 var pSc = 1.0 + Math.sin(clockSec * 5.2) * 0.12;
 hyState.callout3dMesh.children[0].scale.set(pSc, pSc, 1);
 } else {
 hyState.customCalloutPing = null;
 hyState.callout3dMesh.visible = false;
 }

 /* 2. Detect Active Heavy Telegraph for Converging Amethyst -> Molten-Gold Fury-Block Ring (DEC-026) */
    var tgs = Array.isArray(w.telegraphs) ? w.telegraphs : [];
    /* BUG-HYB-01 FIX: Advance & expire HOME Sanctum Effigy practice telegraphs at 60 FPS */
    for (var ei = tgs.length - 1; ei >= 0; ei--) {
      var etg = tgs[ei];
      if (etg && etg.__v100EffigyParseTg) {
        etg.elapsed = (Number(etg.elapsed) || 0) + dt;
        if (etg.elapsed >= (etg.windup || 1.35)) {
          tgs.splice(ei, 1);
        }
      }
    }
    /* BUG-SIM-02a FIX: Cap long-session resolved telegraph ID set at 400 entries */
    if (Object.keys(hyState.seenResolvedTgIds).length > 400) {
      hyState.seenResolvedTgIds = {};
    }
    var urgentTg = null;
    var bestProg = -1;
    for (var i = 0; i < tgs.length; i++) {
      var tg = tgs[i];
      if (!tg || !(tg.windup > 0)) continue;
      var dTg = Math.hypot((tg.x || 0) - hx, (tg.z || 0) - hz);
      if (dTg > 12.5) continue;
      var prog = Math.min(1.0, Math.max(0.0, (tg.elapsed || 0) / tg.windup));
      if (prog > bestProg) {
        bestProg = prog;
        urgentTg = tg;
      }
      if (!hyState.seenResolvedTgIds[tg.id] && prog >= 0.92) {
        hyState.seenResolvedTgIds[tg.id] = true;
        hyState.telegraphTotalCount++;
        if (lh.isBlocking || (lh.dodgeTimer && lh.dodgeTimer > 0) || dTg > (tg.radius || tg.range || 4.8)) {
          hyState.telegraphCompliedCount++;
        }
      }
    }

    if (urgentTg && bestProg >= 0.12) {
 var inSweet = (bestProg >= 0.68 && bestProg <= 0.99);
 hyState.activeFuryWindow = {
 tgId: urgentTg.id,
 progress: bestProg,
 inSweetSpot: inSweet,
 casterId: urgentTg.casterId || urgentTg.bossId || '',
 label: urgentTg.label || 'Fury Strike'
 };
 hyState.furyRingGrp.visible = true;
 hyState.furyRingGrp.position.set(hx, hy + 0.08, hz);

 /* Converge outer ring from 2.25x down to 1.0x target ring; lerp color Amethyst (#a855f7) -> Molten Gold (#facc15) */
 var convScale = 2.25 - bestProg * 1.25;
 hyState.furyOuterMesh.scale.set(convScale, convScale, 1);
 var cAmethyst = new THREE.Color(0xa855f7);
 var cGold = new THREE.Color(0xfacc15);
 if (document.body && document.body.classList.contains('v100-colorblind-hc')) {
 cAmethyst.setHex(0x38bdf8);
 cGold.setHex(0xffffff);
 }
 hyState.furyOuterMesh.material.color.copy(cAmethyst.lerp(cGold, Math.pow(bestProg, 1.4)));
 } else {
 hyState.activeFuryWindow = null;
 hyState.furyRingGrp.visible = false;
 }

 /* 3. Apply 3.5 cm (0.035m) Damped Block / Crit Micro-Recoil on Local Hero Mesh */
 if (hyState.recoilOffsetCm > 0.001) {
 hyState.recoilOffsetCm *= Math.exp(-14.0 * dt);
 if (hyState.worldMgr && p1HeroMeshLookup(lh.id)) {
 var hm = p1HeroMeshLookup(lh.id);
 var ryaw = lh.yaw || 0;
 hm.position.x -= Math.sin(ryaw) * hyState.recoilOffsetCm;
 hm.position.z -= Math.cos(ryaw) * hyState.recoilOffsetCm;
 }
 }
 }

 function p1HeroMeshLookup(heroId) {
 if (!hyState.scene || !heroId) return null;
 var found = null;
 for (var i = 0; i < hyState.scene.children.length; i++) {
 var grp = hyState.scene.children[i];
 if (!grp || !grp.children) continue;
 for (var k = 0; k < grp.children.length; k++) {
 var ch = grp.children[k];
 if (ch && ch.userData && ch.userData.entityId === heroId) return ch;
 }
 }
 return found;
 }

 /* ==========================================================================
 * 4. INSTANCED GOTHIC SANCTUMS (HOME AMENITIES, AO DECALS & PERMISSIONS)
 * ========================================================================== */
 function buildGothicSanctumAmenities3D(THREE, worldGroup) {
 if (!THREE || !worldGroup || worldGroup.getObjectByName('LFG_V100_GothicSanctumAmenities')) return;
 var ss = resolveSaveStore();
 var p = ensureHybridProfileFields(ss);

 var grp = new THREE.Group();
 grp.name = 'LFG_V100_GothicSanctumAmenities';

 var obsidianMat = new THREE.MeshStandardMaterial({ color: 0x1c1926, roughness: 0.46, metalness: 0.62 });
 var goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.90 });
 var emberMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b });
 var runeCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
 var strawMat = new THREE.MeshStandardMaterial({ color: 0xa16207, roughness: 0.85, metalness: 0.05 });

 /* Playbook Sec 1.1 & Sec 6: Instanced Pillar/Crypt AO Decals pinned strictly at y = 0.011 */
 var decalSpots = [[-4.4, 8.4], [5.8, 5.2], [-5.8, 5.2], [-6.0, -8.6], [-2.0, -8.6], [2.0, -8.6], [6.0, -8.6]];
 var decalGeo = new THREE.CircleGeometry(1.45, 20);
 decalGeo.rotateX(-Math.PI / 2);
 var decalMat = new THREE.MeshBasicMaterial({ color: 0x05040a, transparent: true, opacity: 0.46, depthWrite: false });
 var instAo = new THREE.InstancedMesh(decalGeo, decalMat, decalSpots.length);
 instAo.position.y = 0.011;
 var dummy = new THREE.Object3D();
 for (var di = 0; di < decalSpots.length; di++) {
 dummy.position.set(decalSpots[di][0], 0, decalSpots[di][1]);
 dummy.updateMatrix();
 instAo.setMatrixAt(di, dummy.matrix);
 }
 grp.add(instAo);

 /* 1. Relic Forge (Transmute & Reconstruction Altar near Sanctum Entrance: x=-4.4, z=8.4) */
 var forgeGrp = new THREE.Group();
 forgeGrp.position.set(-4.4, 0, 8.4);
 var fPed = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.92, 8), obsidianMat);
 fPed.position.y = 0.46;
 var fRim = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.06, 8, 24), goldMat);
 fRim.rotation.x = Math.PI / 2;
 fRim.position.y = 0.92;
 var fCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), runeCyanMat);
 fCore.position.y = 1.42;
 forgeGrp.add(fPed, fRim, fCore);
 grp.add(forgeGrp);

 /* 2. Target Effigies (Parsing Dummy Wing: x=5.8, z=5.2) */
 var effGrp = new THREE.Group();
 effGrp.position.set(5.8, 0, 5.2);
 var eBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.16, 12), obsidianMat);
 eBase.position.y = 0.08;
 var ePost = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 1.85, 8), obsidianMat);
 ePost.position.y = 0.95;
 var eTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.28, 0.86, 10), strawMat);
 eTorso.position.y = 1.24;
 var eShoulders = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.14, 0.22), goldMat);
 eShoulders.position.y = 1.52;
 var eHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), emberMat);
 eHead.position.y = 1.86;
 effGrp.add(eBase, ePost, eTorso, eShoulders, eHead);
 grp.add(effGrp);

 /* 3. Blessing Shrine (Role-Locked Mundus Stat Altar: x=-5.8, z=5.2) */
 var shrGrp = new THREE.Group();
 shrGrp.position.set(-5.8, 0, 5.2);
 var sPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 1.25), obsidianMat);
 sPlinth.position.y = 0.36;
 var sArch = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.07, 8, 22, Math.PI), goldMat);
 sArch.position.y = 1.22;
 var sBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.20, 0.22, 12), goldMat);
 sBowl.position.y = 0.82;
 var sFlame = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 8), emberMat);
 sFlame.position.y = 1.16;
 shrGrp.add(sPlinth, sArch, sBowl, sFlame);
 grp.add(shrGrp);

 /* 4. 8-Beat Dungeon Trophy Mounts & Lit Braziers along North Trophy Gallery (z=-8.6) */
 var cleared = (p && p.clearedDungeonBeats) || {};
 for (var b = 1; b <= 8; b++) {
 var bx = -7.0 + (b - 1) * 2.0;
 var isLit = !!cleared[b] || b === 1;
 var ped = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.44, 0.88, 8), obsidianMat);
 ped.position.set(bx, 0.44, -8.6);
 grp.add(ped);
 if (isLit) {
 var trophy = new THREE.Mesh(
 (b % 2 === 0) ? new THREE.OctahedronGeometry(0.26, 0) : new THREE.DodecahedronGeometry(0.24, 0),
 (b === 8) ? goldMat : emberMat
 );
 trophy.position.set(bx, 1.14, -8.6);
 grp.add(trophy);
 }
 }

 worldGroup.add(grp);
 hyState.sanctumGroup = grp;
 }

 function triggerTargetEffigyParseAction() {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss || !ss.profile) return;
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (!lh) return;

 var now = Date.now();
 if (!hyState.parseWindowStartMs || (now - hyState.parseWindowStartMs) > 12000) {
 hyState.parseWindowStartMs = now;
 hyState.parseDmgTotal = 0;
 hyState.parseHealTotal = 0;
 hyState.parseFuryBlocks = 0;
 }
 var elapsedSec = Math.max(1.0, (now - hyState.parseWindowStartMs) / 1000);
 var cid = ss.profile.activeClassId || lh.classId || 'ironclad_vanguard';
 var isCleric = (cid === 'sanctum_cleric');

 if (isCleric) {
 /* DEC-007: Strictly 0.0 offensive damage on Sanctum Cleric -- parses restorative HPS & Choir Ward! */
 var healAmt = Math.round(145 + (lh.atk || lh.power || 40) * 2.4);
 hyState.parseHealTotal += healAmt;
 hyState.healerHealTotal += healAmt;
 var hps = Math.round(hyState.parseHealTotal / elapsedSec);
 if (w.callbacks && w.callbacks.onFct) {
 w.callbacks.onFct({ x: 5.8, y: 1.9, z: 5.2, text: '+' + healAmt + ' Triage (' + hps + ' HPS | 0 DMG)', color: '#4ade80', kind: 'HEAL_BURST' });
 }
 showToast('[SANCTUM EFFIGY PARSE] Restorative Triage: ' + hps + ' HPS | 0.0 Offensive Damage Verified!');
 } else {
 var hitAmt = Math.round(115 + (lh.atk || lh.power || 45) * 2.2);
 hyState.parseDmgTotal += hitAmt;
 var dps = Math.round(hyState.parseDmgTotal / elapsedSec);
 if (w.callbacks && w.callbacks.onFct) {
 w.callbacks.onFct({ x: 5.8, y: 1.9, z: 5.2, text: hitAmt + '! (' + dps + ' DPS)', color: '#fde047', kind: 'PLAYER_CRIT' });
 }
 /* Spawn a safe 1.35s Fury-Block training telegraph right around the effigy! */
 if (!Array.isArray(w.telegraphs)) w.telegraphs = [];
 var hasParseTg = w.telegraphs.some(function (t) { return t && t.__v100EffigyParseTg; });
 if (!hasParseTg) {
 w.telegraphs.push({
 id: 'effigy_parse_tg_' + now,
 casterId: 'SANCTUM_EFFIGY',
 label: 'Effigy Fury-Block Drill (Time the Gold Ring!)',
 shape: 'CIRCLE',
 x: lh.x || 5.2,
 z: lh.z || 5.2,
 radius: 3.2,
 windup: 1.35,
 elapsed: 0,
 requiresBlock: true,
 __v100EffigyParseTg: true
 });
 }
 showToast('[SANCTUM EFFIGY PARSE] Throughput: ' + dps + ' DPS -- Converging Fury-Block Ring armed!');
 }
 }

 function cycleRoleBlessingShrine() {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss || !ss.profile || w.inCombat) {
 showToast('Attune Blessing Shrines out of combat.');
 return;
 }
 var p = ensureHybridProfileFields(ss);
 var cid = p.activeClassId || 'ironclad_vanguard';
 var spec = CLASS_HYBRID_SPECS[cid] || CLASS_HYBRID_SPECS.ironclad_vanguard;
 var list = spec.blessings || [];
 if (list.length === 0) return;

 var curId = p.sanctumBlessingByClass[cid] || list[0].id;
 var nextIdx = 0;
 for (var i = 0; i < list.length; i++) {
 if (list[i].id === curId) { nextIdx = (i + 1) % list.length; break; }
 }
 var chosen = list[nextIdx];
 p.sanctumBlessingByClass[cid] = chosen.id;
 ss.save();
 if (typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
 showToast('[' + chosen.name.toUpperCase() + '] ' + chosen.desc);
 }

 /* ==========================================================================
 * 5. PACKED 256x256 -> 1024x1024 SKILL ICON ATLAS & ROLE OBSIDIAN FRAMES
 * ========================================================================== */
 function ensurePackedSkillAtlasSlot(skillKey, roleSpec) {
 if (typeof document === 'undefined') return null;
 if (!hyState.skillAtlasCanvas) {
 var cv = document.createElement('canvas');
 cv.width = 1024;
 cv.height = 1024; /* 4x4 grid of high-DPI 256x256 authored cells */
 hyState.skillAtlasCanvas = cv;
 }
 var cacheKey = skillKey + ':' + (roleSpec ? roleSpec.roleCode : 'T');
 if (hyState.skillAtlasMap[cacheKey]) return hyState.skillAtlasMap[cacheKey];

 var slot = hyState.skillAtlasNextSlot % 16;
 hyState.skillAtlasNextSlot++;
 var gx = (slot % 4) * 256;
 var gy = Math.floor(slot / 4) * 256;
 var g = hyState.skillAtlasCanvas.getContext('2d');

 var rg = g.createRadialGradient(gx + 128, gy + 116, 18, gx + 128, gy + 128, 170);
 rg.addColorStop(0, (roleSpec && roleSpec.framePrimary) || '#38bdf8');
 rg.addColorStop(0.45, '#18142c');
 rg.addColorStop(1, '#07060e');
 g.fillStyle = rg;
 g.fillRect(gx, gy, 256, 256);

 g.strokeStyle = (roleSpec && roleSpec.frameSecondary) || '#f59e0b';
 g.lineWidth = 10;
 g.strokeRect(gx + 6, gy + 6, 244, 244);

 var meta = { slot: slot, x: gx, y: gy, size: 256 };
 hyState.skillAtlasMap[cacheKey] = meta;
 return meta;
 }

 /* ==========================================================================
 * 6. STREAMLINED MOBILE-FIRST GOTHIC UI, TOP-LEFT BAR, RADIAL WHEEL & MODALS
 * ========================================================================== */
 function injectHybridEsoStyles() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-hybrid-styles')) return;
  var st = document.createElement('style');
  st.id = 'lfg-v100-hybrid-styles';
  st.textContent = [
   /* STEP 8C OPTION A: Unified Dark-Medieval Cinzel & Carved Iron/Gold Filigree UI Skin */
   '.modal-card, #gear-drawer, #hud-menu-drawer {',
   ' background: linear-gradient(172deg, rgba(22, 18, 34, 0.97) 0%, rgba(12, 10, 21, 0.98) 65%, rgba(17, 14, 26, 0.99) 100%) !important;',
   ' border: 1.5px solid rgba(212, 175, 55, 0.68) !important;',
   ' box-shadow: 0 16px 44px rgba(0,0,0,0.92), inset 0 1px 0 rgba(255,248,220,0.20), inset 0 0 0 1px rgba(212,175,55,0.14) !important;',
   '}',
   '.modal-card strong, #gear-drawer > div:first-child strong, #hud-menu-drawer strong, .v100-tome-tab, #compass-ribbon, #v086-map-title {',
   ' font-family: "Cinzel", Georgia, "Times New Roman", serif !important;',
   ' letter-spacing: 0.35px;',
   '}',
   /* Hide Top-Left 5-Button Clutter Bar & Dev Status Pills */
   '#v100-topleft-gothic-bar, #undying-momentum-pill, #active-input-mode-pill { display: none !important; }',

   /* STEP 9A FIX: Mobile Landscape Scroll Unlock (100dvh) on Start Menu & Adventurer\'s Tome Drawer */
   '#pregame-start-screen { height: 100dvh !important; max-height: 100dvh !important; }',
   '#pregame-start-screen .pg-col {',
   ' max-height: calc(100dvh - 18px) !important; overflow-y: auto !important;',
   ' -webkit-overflow-scrolling: touch !important; overscroll-behavior-y: contain;',
   '}',
   '#hud-menu-drawer {',
   ' max-height: calc(100dvh - 52px) !important; overflow-y: auto !important;',
   ' -webkit-overflow-scrolling: touch !important; touch-action: pan-y !important;',
   '}',
   '#hud-menu-drawer .v085-hub-grid #mount-whistle-btn { display: flex !important; width: 100%; height: auto; }',

   /* STEP 9A FIX: Clean, Compact Adventurer\'s Tome Chapter Switcher Bar (Zero Crowding!) */
   '.v100-tome-ribbon {',
   ' display: flex; justify-content: space-between; align-items: center; gap: 6px; padding: 4px 8px; margin-bottom: 3px;',
   ' background: linear-gradient(90deg, rgba(24, 19, 38, 0.96), rgba(13, 11, 24, 0.96));',
   ' border: 1px solid rgba(212, 175, 55, 0.44); border-radius: 8px;',
   '}',
   '.v100-tome-pill-strip { display: flex; gap: 3px; align-items: center; flex-wrap: nowrap; overflow-x: auto; scrollbar-width: none; }',
   '.v100-tome-pill-strip::-webkit-scrollbar { display: none; }',
   '.v100-tome-tab {',
   ' flex: 0 0 auto; display: inline-flex; align-items: center; gap: 3px;',
   ' padding: 3px 6px; border-radius: 5px; font-size: 8.9px; font-weight: 800;',
   ' background: rgba(26, 22, 44, 0.85); color: #cbd5e1; border: 1px solid rgba(148, 163, 184, 0.24);',
   ' cursor: pointer; white-space: nowrap;',
   '}',
   '.v100-tome-tab:hover { border-color: #fde047; color: #fef08a; }',
   '.v100-tome-tab.active {',
   ' background: linear-gradient(135deg, #78350f, #a16207); color: #fffbeb; border-color: #fde047;',
   '}',
   '.v100-tome-mobile-select {',
   ' display: none; background: #120f22; color: #fde047; border: 1px solid rgba(212,175,55,0.65);',
   ' border-radius: 6px; padding: 3px 7px; font-size: 10px; font-weight: 800; font-family: "Cinzel", Georgia, serif;',
   '}',
   '@media (max-width: 720px) {',
   ' .v100-tome-pill-strip { display: none !important; }',
   ' .v100-tome-mobile-select { display: inline-block !important; }',
   '}',

   /* STEP 9A FIX: Elder Scrolls-Style Bottom-Center Dual Vitals (Red Health + Green Stamina / Blue Magicka) */
   'body #player-vitals-card {',
   ' bottom: 10px !important; left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
   ' width: min(316px, 37vw) !important; background: transparent !important; border: none !important;',
   ' padding: 0 !important; box-shadow: none !important; pointer-events: none !important;',
   '}',
   'body.desktop-mmo-hud #player-vitals-card {',
   ' bottom: 76px !important; left: 50% !important; transform: translateX(-50%) !important; width: 344px !important;',
   '}',
   '#player-vitals-card.v100-eso-vitals-ready > div:first-child,',
   '#player-vitals-card.v100-eso-vitals-ready .v100-hide-xp-row { display: none !important; }',
   '.v100-eso-dual-bars {',
   ' display: grid; grid-template-columns: 1fr 1fr; gap: 8px; width: 100%; align-items: center;',
   '}',
   '.v100-eso-bar-shell {',
   ' position: relative; height: 14px; border-radius: 7px; overflow: hidden;',
   ' background: rgba(8, 7, 16, 0.90); border: 1.5px solid rgba(212, 175, 55, 0.72);',
   ' box-shadow: 0 3px 10px rgba(0,0,0,0.85), inset 0 1px 2px rgba(0,0,0,0.8);',
   '}',
   '.v100-eso-bar-shell .bar-track {',
   ' width: 100% !important; height: 100% !important; margin: 0 !important; background: transparent !important; border-radius: 0 !important;',
   '}',
   '.v100-eso-bar-shell .v100-eso-bar-txt {',
   ' position: absolute; inset: 0; display: flex; align-items: center; justify-content: center;',
   ' font-size: 8.8px !important; font-weight: 900 !important; color: #fffbeb !important;',
   ' text-shadow: 0 1px 3px #000, 0 0 5px #000; pointer-events: none; white-space: nowrap;',
   '}',
   '@media (max-width: 960px) {',
   ' body:not(.desktop-mmo-hud) #v100-loot-ticker { left: 12px !important; bottom: 166px !important; width: min(172px, 26vw) !important; }',
   '}',

   /* Keep Left Party List Locked High at top:14px (now that top-left 5-button bar is retired!) well clear of 144px Thumbstick */
   'body #party-frames-wrap, body.v086-boss-hud-up #party-frames-wrap, body.v100-boss-active #party-frames-wrap { top: 14px !important; }',

   '#v100-ally-emblem-oh-layer { position: fixed; inset: 0; pointer-events: none; z-index: 5; overflow: hidden; }',
   '.v100-ally-oh-bar {',
   ' position: absolute; left: 0; top: 0; display: none; width: 108px; pointer-events: auto; cursor: pointer;',
   ' background: rgba(11, 10, 22, 0.91); border: 1.5px solid rgba(148, 163, 184, 0.55); border-radius: 7px;',
   ' padding: 2px 5px; box-shadow: 0 2px 8px rgba(0,0,0,0.85);',
   '}',
   '.v100-spend-get-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }',
   '@media (max-width: 520px) { .v100-spend-get-grid { grid-template-columns: 1fr; } }',
   '.v100-sg-card {',
   ' background: linear-gradient(165deg, rgba(26,22,48,0.95), rgba(13,11,26,0.98));',
   ' border: 1px solid rgba(212,175,55,0.45); border-radius: 9px; padding: 7px 9px;',
   ' display: flex; flex-direction: column; gap: 4px; cursor: pointer; text-align: left;',
   '}',
   '.v100-sg-card:hover { border-color: #fde047; }',
   '.v100-stats-sheet {',
   ' background: linear-gradient(165deg, rgba(16,24,42,0.95), rgba(11,13,26,0.98));',
   ' border: 1px solid rgba(125,211,252,0.42); border-radius: 9px; padding: 7px 9px;',
   ' display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 5px; font-size: 9.8px;',
   '}',

   /* Non-Tank Aggro Alert Pulse & Verified Holy Trinity Checkmark */
   '.v100-party-card.aggro-alert {',
   ' border-color: #f59e0b !important; animation: lfgAggroPulse 0.85s infinite alternate;',
   '}',
   '@keyframes lfgAggroPulse {',
   ' from { box-shadow: 0 0 4px rgba(245,158,11,0.45); }',
   ' to { box-shadow: 0 0 13px rgba(239,68,68,0.95); border-color: #ef4444; }',
   '}',
   '.v100-role-check { color: #4ade80; font-size: 9.5px; font-weight: 900; margin-left: 2px; }',

   /* 8-Beat Boss Phase Pips & Fury-Block Sync Pill inside Top-Right #boss-hud */
   '#v100-boss-phase-pips {',
   ' display: grid; grid-template-columns: repeat(8, 1fr); gap: 3px; margin-top: 4px;',
   '}',
   '.v100-beat-pip {',
   ' height: 4px; border-radius: 2px; background: rgba(148,163,184,0.22); border: 1px solid rgba(212,175,55,0.25);',
   '}',
   '.v100-beat-pip.done { background: #4ade80; border-color: #86efac; }',
   '.v100-beat-pip.cur { background: #facc15; border-color: #fef08a; box-shadow: 0 0 6px #facc15; }',
   '#v100-boss-fury-sync {',
   ' display: none; margin-top: 4px; padding: 2px 7px; border-radius: 6px; font-size: 9.5px; font-weight: 900;',
   ' text-align: center; background: linear-gradient(90deg, #6b21a8, #b45309, #facc15); color: #fffbeb;',
   ' border: 1px solid #fef08a; box-shadow: 0 0 10px rgba(250,204,21,0.65);',
   '}',

   /* Built-In LA -> Skill Rhythm Metronome & Vigor Potion Belt Button (1-Tap Drink / Hold for Radial Wheel!) */
   '#v100-metronome-ring {',
   ' position: fixed; right: 72px; bottom: 22px; width: 72px; height: 72px; border-radius: 50%;',
   ' border: 2px solid rgba(250, 204, 21, 0.0); pointer-events: none; z-index: 6;',
   ' transition: transform 0.08s linear;',
   '}',
   'body.desktop-mmo-hud #v100-metronome-ring { right: auto; left: calc(50% + 202px); bottom: 12px; width: 60px; height: 60px; }',
   '#v100-quickslot-trigger-btn {',
   ' position: fixed; right: 76px; bottom: 96px; width: 104px; height: 27px; z-index: 8; pointer-events: auto;',
   ' display: inline-flex; align-items: center; justify-content: center; gap: 5px;',
   ' background: linear-gradient(145deg, rgba(16, 56, 48, 0.95), rgba(18, 26, 46, 0.97)); color: #fef08a;',
   ' border: 1.5px solid #d4af37; border-radius: 14px; padding: 0 8px; font-size: 9.3px; font-weight: 900; cursor: pointer;',
   ' box-shadow: 0 4px 12px rgba(0,0,0,0.80), inset 0 1px 0 rgba(255,255,255,0.16);',
   '}',
   '@media (max-height: 480px) {',
   ' #v100-quickslot-trigger-btn { right: 74px; bottom: 96px; }',
   '}',
   '#v100-quickslot-trigger-btn.on-cd { opacity: 0.62; border-color: #64748b; color: #cbd5e1; }',
   'body.desktop-mmo-hud #v100-quickslot-trigger-btn { right: auto; left: calc(50% + 264px); bottom: 20px; }',

   /* Gothic Radial Quickslot Wheel */
   '#v100-radial-wheel {',
   ' position: fixed; inset: 0; z-index: 23; display: none; align-items: center; justify-content: center;',
   ' background: rgba(6, 5, 14, 0.52); pointer-events: auto;',
   '}',
   '#v100-radial-wheel.active { display: flex; }',
   '.v100-radial-core {',
   ' position: relative; width: 286px; height: 286px; border-radius: 50%;',
   ' background: radial-gradient(circle, rgba(24,20,44,0.96) 36%, rgba(10,8,20,0.94) 100%);',
   ' border: 2px solid #d4af37; box-shadow: 0 0 32px rgba(0,0,0,0.92);',
   '}',
   '.v100-radial-slot {',
   ' position: absolute; width: 92px; padding: 5px 6px; border-radius: 9px; text-align: center;',
   ' background: rgba(26, 22, 48, 0.96); border: 1.5px solid rgba(212,175,55,0.55);',
   ' color: #fef08a; font-size: 9.5px; font-weight: 800; cursor: pointer; transform: translate(-50%, -50%);',
   '}',
   '.v100-radial-slot:hover { border-color: #4ade80; background: rgba(6,78,59,0.92); color: #ecfdf5; }',

   /* Top-Center Compass Hybrid Role Chevrons & Beat Diamonds */
   '#v100-hybrid-compass-strip {',
   ' position: fixed; top: 6px; left: 50%; transform: translateX(-50%);',
   ' width: min(42vw, 415px); height: 24px; pointer-events: none; z-index: 8; overflow: hidden;',
   '}',
   '.v100-cmp-pin {',
   ' position: absolute; top: 2px; transform: translateX(-50%); font-size: 8.5px; font-weight: 900;',
   ' padding: 1px 4px; border-radius: 5px; background: rgba(9,8,18,0.88); white-space: nowrap;',
   '}',

   /* High-Contrast / Colorblind Telegraph Accessibility Mode */
   'body.v100-colorblind-hc #boss-hud #boss-hp-fill { background: linear-gradient(90deg, #c2410c, #fb923c, #fde047) !important; }',
   'body.v100-colorblind-hc .v100-enemy-plate { border-color: #fb923c !important; }'
  ].join('\n');
  document.head.appendChild(st);
 }

 function ensureHybridDomElements() {
 if (typeof document === 'undefined' || !document.body) return;
 injectHybridEsoStyles();

 /* 1. STEP 8C OPTION A: Procedural WebAudio Medieval Tome/Iron UI Foley & Unified Adventurer's Tome */
  installProceduralUiFoleyOnce();
  upgradeMenuHubIntoAdventurersTome();

  /* 2. Built-in Rhythm Metronome Ring & Vigor Potion Belt Button (1-Tap Drink / Hold for Radial Wheel!) */
  if (!document.getElementById('v100-metronome-ring')) {
   var mr = document.createElement('div');
   mr.id = 'v100-metronome-ring';
   document.body.appendChild(mr);
  }
  if (!document.getElementById('v100-quickslot-trigger-btn')) {
   var qb = document.createElement('button');
   qb.type = 'button';
   qb.id = 'v100-quickslot-trigger-btn';
   qb.title = 'Tap: Drink Sanctuary Vigor Potion (+HP & Resource) | Hold or Right-Click: Tactical Quickslot Wheel [V]';
   qb.innerHTML =
    '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="#4ade80" stroke-width="1.9"><path d="M7.5 2.5h5M8.5 2.5v3.2L4.8 12.2A3.6 3.6 0 0 0 8 17.5h4a3.6 3.6 0 0 0 3.2-5.3L11.5 5.7V2.5"/><path d="M5.6 13h8.8" stroke="#fde047"/></svg>' +
    '<span id="v100-potion-btn-lbl">Potion [V]</span>';

   var holdTimer = null;
   var heldOpenedWheel = false;
   qb.addEventListener('pointerdown', function (e) {
    if (e.button === 2) return;
    heldOpenedWheel = false;
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = setTimeout(function () {
     heldOpenedWheel = true;
     playMedievalUiFoley('TOME_PAGE');
     toggleRadialQuickslotWheel(true);
    }, 360);
   });
   var clearPotionHold = function () {
    if (holdTimer) { clearTimeout(holdTimer); holdTimer = null; }
   };
   qb.addEventListener('pointerup', clearPotionHold);
   qb.addEventListener('pointercancel', clearPotionHold);
   qb.addEventListener('pointerleave', clearPotionHold);
   qb.addEventListener('contextmenu', function (e) {
    e.preventDefault();
    clearPotionHold();
    playMedievalUiFoley('TOME_PAGE');
    toggleRadialQuickslotWheel(true);
   });
   qb.addEventListener('click', function (e) {
    if (heldOpenedWheel) {
     heldOpenedWheel = false;
     e.preventDefault();
     return;
    }
    drinkBeltVigorPotion();
   });
   document.body.appendChild(qb);
  }
 if (!document.getElementById('v100-radial-wheel')) {
 var rw = document.createElement('div');
 rw.id = 'v100-radial-wheel';
 var slots = [
 { id: 'QS_PING', ang: -90, label: 'Ground Ping', sub: 'Compass Callout' },
 { id: 'QS_SHARDS', ang: -30, label: 'Relic Codex', sub: 'Shards & Sets' },
 { id: 'QS_DRAUGHT', ang: 30, label: 'Vigor Draught', sub: '+25% Resource' },
 { id: 'QS_METRO', ang: 90, label: 'Metronome', sub: 'Weave Pulse' },
 { id: 'QS_BLESSING', ang: 150, label: 'Role Shrine', sub: 'Swap Blessing' },
 { id: 'QS_STACK', ang: 210, label: 'Squad Stack', sub: 'Clear Red AoE' }
 ];
 var sHtml = slots.map(function (sl) {
 var rad = (sl.ang * Math.PI) / 180;
 var lx = 143 + Math.cos(rad) * 96;
 var ly = 143 + Math.sin(rad) * 96;
 return '<button type="button" class="v100-radial-slot" data-qslot="' + sl.id + '" style="left:' + lx.toFixed(1) + 'px;top:' + ly.toFixed(1) + 'px;">' +
 '<div>' + esc(sl.label) + '</div><div style="font-size:8px;color:#93c5fd;font-weight:700;">' + esc(sl.sub) + '</div>' +
 '</button>';
 }).join('');
 rw.innerHTML =
 '<div class="v100-radial-core">' +
 '<button type="button" id="v100-radial-close" class="btn" style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:50%;width:64px;height:64px;font-size:10px;">Close</button>' +
 sHtml +
 '</div>';
 document.body.appendChild(rw);
 rw.addEventListener('click', function (ev) {
 if (ev.target === rw) toggleRadialQuickslotWheel(false);
 });
 document.getElementById('v100-radial-close').addEventListener('click', function () { toggleRadialQuickslotWheel(false); });
 rw.querySelectorAll('[data-qslot]').forEach(function (b) {
 b.addEventListener('click', function () {
 executeRadialQuickslotAction(b.getAttribute('data-qslot'));
 toggleRadialQuickslotWheel(false);
 });
 });
 }

 /* 3. Top-Center Compass Hybrid Overlay Strip (8-Beat Diamonds, T/H/DPS Chevrons & Pings) */
 if (!document.getElementById('v100-hybrid-compass-strip')) {
 var cs = document.createElement('div');
 cs.id = 'v100-hybrid-compass-strip';
 document.body.appendChild(cs);
 }

 /* 4. Boss HUD 8-Beat Phase Pips & Fury-Block Sync Indicator */
 var bossHud = document.getElementById('boss-hud');
 if (bossHud && !document.getElementById('v100-boss-phase-pips')) {
 var pipRow = document.createElement('div');
 pipRow.id = 'v100-boss-phase-pips';
 pipRow.innerHTML = [1,2,3,4,5,6,7,8].map(function (n) {
 return '<div class="v100-beat-pip" data-beatpip="' + n + '" title="Dungeon Beat ' + n + '/8"></div>';
 }).join('');
 var furySync = document.createElement('div');
 furySync.id = 'v100-boss-fury-sync';
 furySync.textContent = 'FURY-BLOCK RING CONVERGING -- HOLD BLOCK NOW!';
 bossHud.appendChild(pipRow);
 bossHud.appendChild(furySync);
 }

 /* 5. Furniture Studio Permission Tab ("Scribe / Decorator" Move-Only Rights) */
 var furnBar = document.getElementById('furniture-studio-bar');
 if (furnBar && !document.getElementById('v100-furn-perm-row')) {
 var pRow = document.createElement('div');
 pRow.id = 'v100-furn-perm-row';
 pRow.style.cssText = 'display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding-top:3px;border-top:1px solid rgba(212,175,55,0.22);font-size:9.8px;';
 pRow.innerHTML =
 '<span style="color:#fde68a;font-weight:800;">Sanctum Tabs: [Place] [Placed List / Retrieve] [Permissions]</span>' +
 '<button type="button" class="btn" id="v100-furn-perm-toggle-btn" style="padding:2px 8px;font-size:9.5px;">Guest Role: Scribe / Decorator (Move-Only)</button>';
 furnBar.appendChild(pRow);
 document.getElementById('v100-furn-perm-toggle-btn').addEventListener('click', function (ev) {
 var ss = resolveSaveStore();
 var p = ensureHybridProfileFields(ss);
 if (!p) return;
 var nextMove = !p.sanctumPermissions.allowPartyMove;
 p.sanctumPermissions.allowPartyMove = nextMove;
 p.sanctumPermissions.guestRole = nextMove ? 'SCRIBE_DECORATOR_MOVE_ONLY' : 'VISITOR_VIEW_ONLY';
 ss.save();
 ev.currentTarget.textContent = nextMove
 ? 'Guest Role: Scribe / Decorator (Move-Only)'
 : 'Guest Role: Visitor (View-Only)';
 showToast('Sanctum Party Permission updated: ' + ev.currentTarget.textContent + ' (Item ownership stays bound to you).');
 });
 }

 /* 6. Inject High-Contrast / Colorblind & Skill Style Controls into Settings -> Video & Audio */
 var avPane = document.getElementById('set-pane-av');
 if (avPane && !document.getElementById('v100-hc-colorblind-row')) {
 var hcRow = document.createElement('div');
 hcRow.id = 'v100-hc-colorblind-row';
 hcRow.className = 'slot-row';
 hcRow.innerHTML =
 '<span>High-Contrast / Colorblind Telegraph &amp; Fury-Block Mode</span>' +
 '<button type="button" id="v100-hc-toggle-btn" class="btn">STANDARD</button>';
 avPane.appendChild(hcRow);

 var styleRow = document.createElement('div');
 styleRow.className = 'slot-row';
 styleRow.innerHTML =
 '<span>Cosmetic Skill Bar &amp; Tome Style Sync</span>' +
 '<select id="v100-skill-style-select" style="background:#0f172a;color:#fde047;border:1px solid #475569;border-radius:5px;padding:4px;">' +
 Object.keys(SKILL_STYLE_PALETTES).map(function (k) {
 return '<option value="' + k + '">' + esc(SKILL_STYLE_PALETTES[k].label) + '</option>';
 }).join('') +
 '</select>';
 avPane.appendChild(styleRow);

 document.getElementById('v100-hc-toggle-btn').addEventListener('click', function (ev) {
 var ss = resolveSaveStore();
 var p = ensureHybridProfileFields(ss);
 if (!p) return;
 p.settings.highContrastTelegraphs = !p.settings.highContrastTelegraphs;
 ss.save();
 document.body.classList.toggle('v100-colorblind-hc', p.settings.highContrastTelegraphs);
 ev.currentTarget.textContent = p.settings.highContrastTelegraphs ? 'HIGH-CONTRAST ON' : 'STANDARD';
 ev.currentTarget.classList.toggle('primary', p.settings.highContrastTelegraphs);
 });
 document.getElementById('v100-skill-style-select').addEventListener('change', function (ev) {
 var ss = resolveSaveStore();
 var p = ensureHybridProfileFields(ss);
 if (!p) return;
 p.settings.skillStylePalette = ev.currentTarget.value || 'DEFAULT';
 ss.save();
 applyRoleObsidianSkillFramesAndStyles();
 });
 }

 /* 7. Inject [Open Relic Codex] Button into Gear Drawer */
 var gd = document.getElementById('gear-drawer');
 if (gd && !document.getElementById('v100-gd-open-codex-btn')) {
 var cb = document.createElement('button');
 cb.type = 'button';
 cb.id = 'v100-gd-open-codex-btn';
 cb.className = 'btn primary';
 cb.style.cssText = 'padding:7px 10px;font-size:11px;';
 cb.textContent = 'Open Gothic Relic Codex (75->25 Relic Shard Set Reconstruction)';
 cb.addEventListener('click', openRelicCodexModal);
 if (gd.children.length > 2) gd.insertBefore(cb, gd.children[2]);
 else gd.appendChild(cb);
 }

 /* 8. Modals: LFG Pre-Queue / Telemetry / Handoff Modal & Gothic Relic Codex Modal */
 if (!document.getElementById('v100-lfg-queue-modal')) {
 var qm = document.createElement('div');
 qm.id = 'v100-lfg-queue-modal';
 qm.className = 'modal-backdrop';
 qm.innerHTML =
 '<div class="modal-card" style="max-width:660px;">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
 '<strong style="color:#fde047;font-size:15px;">Tactical LFG Dungeon Queue, Role Verification &amp; 20 Hz Health Probe</strong>' +
 '<button type="button" class="btn" id="v100-qm-close">Close</button>' +
 '</div>' +
 '<div id="v100-qm-body" style="display:flex;flex-direction:column;gap:8px;"></div>' +
 '</div>';
 document.body.appendChild(qm);
 document.getElementById('v100-qm-close').addEventListener('click', function () { qm.classList.remove('active'); });
 }

 if (!document.getElementById('v100-relic-codex-modal')) {
 var cm = document.createElement('div');
 cm.id = 'v100-relic-codex-modal';
 cm.className = 'modal-backdrop';
 cm.innerHTML =
 '<div class="modal-card" style="max-width:780px;">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
 '<strong style="color:#fde047;font-size:15px;">Gothic Relic Codex -- Set Collection &amp; Reconstruction</strong>' +
 '<span id="v100-codex-shard-pill" class="pill" style="color:#fde047;border-color:#facc15;">75 Relic Shards</span>' +
 '<button type="button" class="btn" id="v100-codex-close">Close</button>' +
 '</div>' +
 '<div style="font-size:10.5px;color:#cbd5e1;">Every bound Overland, Dungeon, and Grand Trial set piece is permanently logged here (crafted/ragtag excluded). Reconstruction scales from <strong>75 Relic Shards (1/5)</strong> down to <strong>25 Relic Shards (5/5 full set)</strong>. Deconstruct spare bound set items below for <strong>+25 Relic Shards</strong> (Mythics excluded).</div>' +
 '<div style="display:flex;gap:5px;flex-wrap:wrap;" id="v100-codex-class-tabs"></div>' +
 '<div id="v100-codex-sets-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:8px;"></div>' +
 '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:5px;">' +
 '<strong style="color:#93c5fd;font-size:11px;">Deconstruct Unmarked Bag Set Pieces (+25 Relic Shards Each -- Excludes Mythics)</strong>' +
 '<div id="v100-codex-decon-list" style="display:flex;flex-direction:column;gap:4px;max-height:135px;overflow-y:auto;"></div>' +
 '</div>' +
 '</div>';
 document.body.appendChild(cm);
 document.getElementById('v100-codex-close').addEventListener('click', function () { cm.classList.remove('active'); });
 }
 }

 var uiAudioCtx = null;
 function playMedievalUiFoley(kind) {
  try {
   var aud = root.LFGAudio;
   if (aud && aud.muted) return;
   var st = (hyState.saveStore && hyState.saveStore.profile && hyState.saveStore.profile.settings) || {};
   if (st.muted) return;
   var AC = root.AudioContext || root.webkitAudioContext;
   if (!AC) return;
   if (!uiAudioCtx) uiAudioCtx = new AC();
   if (uiAudioCtx.state === 'suspended') return;
   var now = uiAudioCtx.currentTime;
   var osc = uiAudioCtx.createOscillator();
   var gain = uiAudioCtx.createGain();
   if (kind === 'POTION') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.11);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain); gain.connect(uiAudioCtx.destination);
    osc.start(now); osc.stop(now + 0.15);
   } else if (kind === 'TOME_PAGE') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(310, now);
    osc.frequency.exponentialRampToValueAtTime(465, now + 0.065);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain); gain.connect(uiAudioCtx.destination);
    osc.start(now); osc.stop(now + 0.085);
   } else {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.038);
    gain.gain.setValueAtTime(0.032, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    osc.connect(gain); gain.connect(uiAudioCtx.destination);
    osc.start(now); osc.stop(now + 0.05);
   }
  } catch (_) {}
 }

 function installProceduralUiFoleyOnce() {
  if (typeof document === 'undefined' || root.__v100UiFoleyInstalled) return;
  root.__v100UiFoleyInstalled = true;
  document.addEventListener('click', function (ev) {
   var btn = ev.target && ev.target.closest ? ev.target.closest('button, .v100-tome-tab, .v085-hub-tile') : null;
   if (!btn) return;
   if (btn.id === 'primary-action-btn' || btn.id === 'defensive-btn' || btn.classList.contains('skill-btn')) return;
   playMedievalUiFoley(btn.classList.contains('v100-tome-tab') ? 'TOME_PAGE' : 'IRON_CLICK');
  }, true);
 }

 var TOME_CHAPTERS = [
  { id: 'MAP',      short: 'Map',      label: 'World Map',      ico: '&#9830;' },
  { id: 'GEAR',     short: 'Gear',     label: 'Gear & Bag',     ico: '&#9876;' },
  { id: 'SKILLS',   short: 'Skills',   label: 'Skills Tome',    ico: '&#10022;' },
  { id: 'QUESTS',   short: 'Quests',   label: 'Quest Journal',  ico: '&#9733;' },
  { id: 'QUEUE',    short: 'LFG',      label: 'Dungeon LFG',    ico: '&#9874;' },
  { id: 'CODEX',    short: 'Codex',    label: 'Relic Codex',    ico: '&#128214;' },
  { id: 'ESTATES',  short: 'Estates',  label: '3D Estates',     ico: '&#8962;' },
  { id: 'EMPORIUM', short: 'Shop',     label: 'Artisan Shop',   ico: '&#9819;' },
  { id: 'SETTINGS', short: 'Settings', label: 'Settings',       ico: '&#9881;' }
 ];

 function toggleLfgFullscreen() {
  if (typeof document === 'undefined') return;
  try {
   var fsEl = document.fullscreenElement || document.webkitFullscreenElement;
   if (!fsEl) {
    var docEl = document.documentElement;
    var p = docEl.requestFullscreen ? docEl.requestFullscreen() : (docEl.webkitRequestFullscreen ? docEl.webkitRequestFullscreen() : null);
    if (p && typeof p.then === 'function') {
     p.then(function () {
      if (root.screen && root.screen.orientation && typeof root.screen.orientation.lock === 'function') {
       root.screen.orientation.lock('landscape').catch(function () {});
      }
     }).catch(function () {});
    }
   } else {
    if (document.exitFullscreen) document.exitFullscreen().catch(function () {});
    else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
   }
  } catch (_) {}
 }

 function upgradePlayerVitalsToEsoBottomBars() {
  if (typeof document === 'undefined') return;
  var card = document.getElementById('player-vitals-card');
  if (!card || card.classList.contains('v100-eso-vitals-ready')) return;
  var hpFill = document.getElementById('player-hp-fill');
  var hpTxt = document.getElementById('player-hp-text');
  var resFill = document.getElementById('player-res-fill');
  var resTxt = document.getElementById('player-res-text');
  var xpFill = document.getElementById('player-xp-fill');
  if (!hpFill || !resFill || !hpTxt || !resTxt) return;

  card.classList.add('v100-eso-vitals-ready');
  var hpTrack = hpFill.parentElement;
  var resTrack = resFill.parentElement;
  var resMetaRow = resTxt.parentElement;
  var xpTrack = xpFill ? xpFill.parentElement : null;

  if (xpTrack) xpTrack.classList.add('v100-hide-xp-row');
  if (resMetaRow && resMetaRow !== card) resMetaRow.classList.add('v100-hide-xp-row');

  var castBar = document.getElementById('player-cast-bar');
  var statusStrip = document.getElementById('player-status-strip');

  var dual = document.createElement('div');
  dual.className = 'v100-eso-dual-bars';

  var hpShell = document.createElement('div');
  hpShell.className = 'v100-eso-bar-shell';
  hpTxt.classList.add('v100-eso-bar-txt');
  if (hpTrack) hpShell.appendChild(hpTrack);
  hpShell.appendChild(hpTxt);

  var resShell = document.createElement('div');
  resShell.className = 'v100-eso-bar-shell';
  resTxt.classList.add('v100-eso-bar-txt');
  if (resTrack) resShell.appendChild(resTrack);
  resShell.appendChild(resTxt);

  dual.appendChild(hpShell);
  dual.appendChild(resShell);

  if (castBar) {
   castBar.style.textAlign = 'center';
   castBar.style.marginBottom = '3px';
   card.appendChild(castBar);
  }
  if (statusStrip) {
   statusStrip.style.justifyContent = 'center';
   statusStrip.style.marginBottom = '3px';
   card.appendChild(statusStrip);
  }
  card.appendChild(dual);

  /* Collapse Loot Ticker by default on short mobile landscape screens (< 460px) so bottom stays extra clean */
  if (root.innerHeight && root.innerHeight < 460) {
   var tk = document.getElementById('v100-loot-ticker');
   if (tk && !tk.__v100AutoCompactMobile) {
    tk.__v100AutoCompactMobile = true;
    tk.classList.add('collapsed');
    if (root.LFGQuestsNpcs && root.LFGQuestsNpcs.state) root.LFGQuestsNpcs.state.tickerCollapsed = true;
    var tLbl = document.getElementById('v100-ticker-toggle-lbl');
    if (tLbl) tLbl.textContent = '[ + ]';
   }
  }
 }

 function closeAllAdventurerTomePanels() {
  if (typeof document === 'undefined') return;
  var gd = document.getElementById('gear-drawer');
  if (gd) gd.classList.remove('open');
  var hm = document.getElementById('hud-menu-drawer');
  if (hm) hm.classList.remove('open');
  var modalIds = [
   'v086-world-map-modal', 'skills-modal', 'v100-quest-journal-modal',
   'v100-lfg-queue-modal', 'v100-relic-codex-modal', 'estate-modal',
   'emporium-modal', 'settings-modal', 'bestiary-modal', 'lobby-modal'
  ];
  for (var i = 0; i < modalIds.length; i++) {
   var m = document.getElementById(modalIds[i]);
   if (m) m.classList.remove('active');
  }
 }

 function openAdventurerTomeChapter(chapterId) {
  closeAllAdventurerTomePanels();
  var HW = root.LFGPatchV086_HudWorld;
  var QN = root.LFGQuestsNpcs;
  var w = resolveWorld();
  if (chapterId === 'MAP') {
   if (HW && typeof HW.openWorldMapModal === 'function') {
    HW.openWorldMapModal((w && w.currentRegionId) || null);
   }
  } else if (chapterId === 'GEAR') {
   var arm = document.getElementById('armory-open-btn');
   if (arm) arm.click();
  } else if (chapterId === 'SKILLS') {
   var sk = document.getElementById('skills-open-btn');
   if (sk) sk.click();
  } else if (chapterId === 'QUESTS') {
   if (QN && typeof QN.openQuestJournalModal === 'function') QN.openQuestJournalModal();
  } else if (chapterId === 'QUEUE') {
   openHybridQueueModal();
  } else if (chapterId === 'CODEX') {
   openRelicCodexModal();
  } else if (chapterId === 'ESTATES') {
   var est = document.getElementById('estate-open-btn');
   if (est) est.click();
  } else if (chapterId === 'EMPORIUM') {
   var emp = document.getElementById('emporium-open-btn');
   if (emp) emp.click();
  } else if (chapterId === 'SETTINGS') {
   var setB = document.getElementById('settings-open-btn');
   if (setB) setB.click();
  }
  setTimeout(injectAdventurerTomeRibbonsEverywhere, 25);
 }

 function injectAdventurerTomeRibbonsEverywhere() {
  if (typeof document === 'undefined') return;
  var targets = [
   { hostId: 'gear-drawer',              chapter: 'GEAR',     isDrawer: true },
   { hostId: 'v086-world-map-modal',     chapter: 'MAP',      isDrawer: false },
   { hostId: 'skills-modal',             chapter: 'SKILLS',   isDrawer: false },
   { hostId: 'v100-quest-journal-modal', chapter: 'QUESTS',   isDrawer: false },
   { hostId: 'v100-lfg-queue-modal',     chapter: 'QUEUE',    isDrawer: false },
   { hostId: 'v100-relic-codex-modal',   chapter: 'CODEX',    isDrawer: false },
   { hostId: 'estate-modal',             chapter: 'ESTATES',  isDrawer: false },
   { hostId: 'emporium-modal',           chapter: 'EMPORIUM', isDrawer: false },
   { hostId: 'settings-modal',           chapter: 'SETTINGS', isDrawer: false }
  ];
  for (var i = 0; i < targets.length; i++) {
   (function (t) {
    var rootEl = document.getElementById(t.hostId);
    if (!rootEl) return;
    var card = t.isDrawer ? rootEl : rootEl.querySelector('.modal-card');
    if (!card || card.querySelector('.v100-tome-ribbon')) return;

    var curObj = TOME_CHAPTERS.find(function (c) { return c.id === t.chapter; }) || TOME_CHAPTERS[0];
    var rib = document.createElement('div');
    rib.className = 'v100-tome-ribbon';
    rib.innerHTML =
     '<span style="font-size:9.6px;font-weight:900;color:#fde047;white-space:nowrap;font-family:\'Cinzel\',Georgia,serif;">&#128214; ' + esc(curObj.label) + '</span>' +
     '<div class="v100-tome-pill-strip">' +
      TOME_CHAPTERS.map(function (ch) {
       var act = (ch.id === t.chapter);
       return '<button type="button" class="v100-tome-tab' + (act ? ' active' : '') + '" data-tomechap="' + ch.id + '" title="' + esc(ch.label) + '">' +
        '<span>' + ch.ico + '</span><span>' + esc(ch.short) + '</span></button>';
      }).join('') +
     '</div>' +
     '<select class="v100-tome-mobile-select" aria-label="Switch Tome Chapter">' +
      TOME_CHAPTERS.map(function (ch) {
       return '<option value="' + ch.id + '"' + (ch.id === t.chapter ? ' selected' : '') + '>Switch: ' + esc(ch.label) + '</option>';
      }).join('') +
     '</select>';

    if (card.children.length > 1) {
     card.insertBefore(rib, card.children[1]);
    } else {
     card.appendChild(rib);
    }
    rib.querySelectorAll('[data-tomechap]').forEach(function (b) {
     b.addEventListener('click', function (ev) {
      ev.stopPropagation();
      openAdventurerTomeChapter(b.getAttribute('data-tomechap'));
     });
    });
    var mobSel = rib.querySelector('.v100-tome-mobile-select');
    if (mobSel) {
     mobSel.addEventListener('change', function () {
      openAdventurerTomeChapter(mobSel.value);
     });
    }
   })(targets[i]);
  }
 }

 function upgradeMenuHubIntoAdventurersTome() {
  if (typeof document === 'undefined') return;
  upgradePlayerVitalsToEsoBottomBars();

  /* Add top-pinned [Full Screen] button on Start Menu Right Column so landscape phones never need portrait rotation! */
  var pg = document.getElementById('pregame-start-screen');
  if (pg && !document.getElementById('v100-pg-top-fs-btn')) {
   var cols = pg.querySelectorAll('.pg-col');
   var rCol = cols && cols.length > 1 ? cols[1] : null;
   if (rCol) {
    var topFsBar = document.createElement('div');
    topFsBar.style.cssText = 'display:flex;gap:5px;justify-content:space-between;align-items:center;';
    topFsBar.innerHTML =
     '<button type="button" id="v100-pg-top-fs-btn" class="btn primary" style="flex:1;padding:5px 8px;font-size:10.5px;">&#9974; Full Screen</button>' +
     '<button type="button" id="v100-pg-top-set-btn" class="btn" style="flex:1;padding:5px 8px;font-size:10.5px;">&#9881; Settings</button>';
    rCol.insertBefore(topFsBar, rCol.firstChild);
    document.getElementById('v100-pg-top-fs-btn').addEventListener('click', toggleLfgFullscreen);
    document.getElementById('v100-pg-top-set-btn').addEventListener('click', function () {
     var sb = document.getElementById('pg-open-settings-btn') || document.getElementById('settings-open-btn');
     if (sb) sb.click();
    });
   }
  }

  var drawer = document.getElementById('hud-menu-drawer');
  if (!drawer) return;
  var hdrStrong = drawer.querySelector('strong');
  if (hdrStrong && hdrStrong.textContent.indexOf('ADVENTURER') === -1) {
   hdrStrong.textContent = "ADVENTURER'S TOME";
  }

  /* Inject 1-Tap [Full Screen] button right in Tome header next to [Close]! */
  var closeBtn = document.getElementById('v085-hub-close-btn');
  if (closeBtn && closeBtn.parentElement && !document.getElementById('v100-tome-fs-btn')) {
   var fsBtn = document.createElement('button');
   fsBtn.type = 'button';
   fsBtn.id = 'v100-tome-fs-btn';
   fsBtn.className = 'btn primary';
   fsBtn.style.cssText = 'padding:2px 8px;font-size:9.8px;margin-left:auto;margin-right:4px;';
   fsBtn.innerHTML = '&#9974; Full Screen';
   fsBtn.addEventListener('click', toggleLfgFullscreen);
   closeBtn.parentElement.insertBefore(fsBtn, closeBtn);
  }

  var grid = drawer.querySelector('.v085-hub-grid');
  if (grid) {
   /* STEP 9A FIX: Move Mount (#mount-whistle-btn) out of top-right HUD into the FIRST tile of Tome (pushing Artisan Shop right!) */
   var mntBtn = document.getElementById('mount-whistle-btn');
   if (mntBtn && mntBtn.parentElement !== grid) {
    mntBtn.className = 'v085-hub-tile highlight';
    mntBtn.innerHTML =
     '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#fde047" stroke-width="1.9"><path d="M15.5 4.5l3.5 3-2.5 4.2-3.5 1.8v6h-2.5v-4.8L7.2 16v3.5H4.8v-5.2l3.8-3.8 3.2-1.2 3.7-4.8z" fill="#fde047" fill-opacity="0.18"/></svg>' +
     '<span id="v100-tome-mount-lbl">Mount [H]</span>';
    mntBtn.addEventListener('click', function () {
     drawer.classList.remove('open');
    });
    grid.insertBefore(mntBtn, grid.firstChild);
   }
   /* Update Mount tile active/dim cue based on outdoor OOC status */
   if (mntBtn) {
    var wNow = resolveWorld();
    var canMountNow = !wNow || (!wNow.inCombat && (wNow.zone === 'CAMP' || wNow.zone === 'HOME'));
    mntBtn.style.opacity = canMountNow ? '1' : '0.52';
    var mLbl = document.getElementById('v100-tome-mount-lbl');
    if (mLbl) {
     var heroNow = wNow && wNow.getLocalHero ? wNow.getLocalHero() : null;
     var wantMntTxt = (heroNow && heroNow.activeMountId) ? 'Dismount [H]' : 'Mount [H]';
     if (mLbl.textContent !== wantMntTxt) mLbl.textContent = wantMntTxt;
    }
   }

   if (!document.getElementById('v100-hub-quests-tile')) {
    var qTile = document.createElement('button');
    qTile.type = 'button';
    qTile.id = 'v100-hub-quests-tile';
    qTile.className = 'v085-hub-tile';
    qTile.innerHTML = '<span style="color:#fde047;font-size:15px;">&#9733;</span><span>Quest Journal</span>';
    qTile.addEventListener('click', function () { openAdventurerTomeChapter('QUESTS'); });

    var lfgTile = document.createElement('button');
    lfgTile.type = 'button';
    lfgTile.id = 'v100-hub-queue-tile';
    lfgTile.className = 'v085-hub-tile';
    lfgTile.innerHTML = '<span style="color:#38bdf8;font-size:15px;">&#9876;</span><span>Dungeon LFG</span>';
    lfgTile.addEventListener('click', function () { openAdventurerTomeChapter('QUEUE'); });

    var cdxTile = document.createElement('button');
    cdxTile.type = 'button';
    cdxTile.id = 'v100-hub-codex-tile';
    cdxTile.className = 'v085-hub-tile';
    cdxTile.innerHTML = '<span style="color:#c084fc;font-size:15px;">&#10022;</span><span>Relic Codex</span>';
    cdxTile.addEventListener('click', function () { openAdventurerTomeChapter('CODEX'); });

    var afterShop = grid.children[2] || null;
    grid.insertBefore(cdxTile, afterShop);
    grid.insertBefore(lfgTile, afterShop);
    grid.insertBefore(qTile, afterShop);
   }
  }
  injectAdventurerTomeRibbonsEverywhere();
 }

 function drinkBeltVigorPotion() {
  var w = resolveWorld();
  var ss = resolveSaveStore();
  var p = ensureHybridProfileFields(ss);
  var lh = w && w.getLocalHero ? w.getLocalHero() : null;
  if (!w || !p || !lh || lh.hp <= 0) return;

  var now = Date.now();
  var cdUntil = hyState.potionCdUntilMs || 0;
  if (now < cdUntil) {
   var rem = Math.ceil((cdUntil - now) / 1000);
   showToast('Sanctuary Vigor Potion recharging (' + rem + 's remaining) -- Hold [Potion] for Quickslot Wheel!');
   return;
  }
  hyState.potionCdUntilMs = now + 18000; /* 18s MMORPG Potion Cooldown */
  playMedievalUiFoley('POTION');

  var hpGain = Math.round((lh.maxHp || 1200) * 0.28);
  var resGain = Math.round((lh.maxResource || 100) * 0.30);
  lh.hp = Math.min(lh.maxHp || 1200, (lh.hp || 1) + hpGain);
  lh.resource = Math.min(lh.maxResource || 100, (lh.resource || 0) + resGain);

  if (w.callbacks && w.callbacks.onFct) {
   w.callbacks.onFct({
    x: lh.x, y: 1.72, z: lh.z,
    text: '+' + hpGain + ' HP  +' + resGain + ' ' + (lh.resourceType || 'VIGOR'),
    color: '#4ade80',
    kind: 'SELF_HEAL_LIGHT'
   });
  }
  showToast('Drank Sanctuary Vigor Potion (+' + hpGain + ' HP & +' + resGain + ' ' + (lh.resourceType || 'Resource') + ')!');
 }

 function toggleRadialQuickslotWheel(show) {
 var rw = document.getElementById('v100-radial-wheel');
 if (!rw) return;
 hyState.radialOpen = show !== undefined ? !!show : !hyState.radialOpen;
 rw.classList.toggle('active', hyState.radialOpen);
 }

 function executeRadialQuickslotAction(actionId) {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 var p = ensureHybridProfileFields(ss);
 var lh = w && w.getLocalHero ? w.getLocalHero() : null;
 if (!w || !p || !lh) return;

 if (actionId === 'QS_PING') {
 var yaw = lh.yaw || 0;
 var px = (lh.x || 0) + Math.sin(yaw) * 4.5;
 var pz = (lh.z || 0) + Math.cos(yaw) * 4.5;
 var spec = CLASS_HYBRID_SPECS[p.activeClassId] || CLASS_HYBRID_SPECS.ironclad_vanguard;
 hyState.customCalloutPing = { x: px, z: pz, expiresAtMs: Date.now() + 14000, roleLabel: spec.roleCode };
 showToast('[' + spec.roleLabel.toUpperCase() + ' CALLOUT PING] Ground beacon marked on 3D floor & Top-Center Compass!');
 } else if (actionId === 'QS_SHARDS') {
 openRelicCodexModal();
 } else if (actionId === 'QS_DRAUGHT') {
  drinkBeltVigorPotion();
 } else if (actionId === 'QS_METRO') {
 p.settings.weaveMetronome = !p.settings.weaveMetronome;
 ss.save();
 showToast('Weave Rhythm Metronome Pulse: ' + (p.settings.weaveMetronome ? 'ON' : 'OFF'));
 } else if (actionId === 'QS_BLESSING') {
 cycleRoleBlessingShrine();
 } else if (actionId === 'QS_STACK') {
 if (typeof w.setSquadTacticalOrder === 'function') {
 w.setSquadTacticalOrder('STACK_CLEAR_RED');
 showToast('[SQUAD ORDER] Party stacking & clearing red telegraphs!');
 }
 }
 }

 function toggleSanctumFastTravelViaHandoff() {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss || w.inCombat) {
 showToast('Clear active combat before using Room-Handoff Sanctum travel.');
 return;
 }
 var p = ensureHybridProfileFields(ss);
 if (w.zone === 'HOME') {
 var tokBack = mintStatelessRoomHandoffToken('lfg_lobby');
 if (consumeStatelessRoomHandoffToken(tokBack.token).ok) {
 w.enterCamp();
 showToast('[ROOM HANDOFF VERIFIED] Returned to Open-World LFG Courtyard.');
 }
 } else {
 var estMap = (p && p.estates && p.estates.unlockedEstates) || {};
 var primId = (p && p.estates && p.estates.primarySeatEstateId) || Object.keys(estMap)[0] || 'EST_01_ASHENHOLD_CHANTRY';
 var tokHome = mintStatelessRoomHandoffToken('gothic_sanctum', { instanceId: primId });
 if (consumeStatelessRoomHandoffToken(tokHome.token).ok) {
 w.zone = 'HOME';
 w.currentInstanceId = primId;
 w.enemies = [];
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (lh) { lh.x = 0; lh.z = 7.2; lh.prevX = 0; lh.prevZ = 7.2; }
 if (w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
 w.callbacks.onZoneChange('HOME');
 }
 showToast('[GOTHIC SANCTUM] Relic Forge, Target Effigies, Blessing Shrine & 8-Beat Trophies ready!');
 }
 }
 }

 function openHybridQueueModal() {
 ensureHybridDomElements();
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss) return;
 var p = ensureHybridProfileFields(ss);
 var cid = p.activeClassId || 'ironclad_vanguard';
 var ver = validatePreQueueLoadout(w, ss, cid);
 var tel = getTelemetryHealthSnapshot();
 var handoff = mintStatelessRoomHandoffToken('dungeon_instance');

 var modal = document.getElementById('v100-lfg-queue-modal');
 var body = document.getElementById('v100-qm-body');
 var spec = CLASS_HYBRID_SPECS[cid] || CLASS_HYBRID_SPECS.ironclad_vanguard;

 body.innerHTML =
 '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:5px;border-color:' + (ver.verified ? '#4ade80' : '#f59e0b') + ';">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;">' +
 '<strong style="color:' + (ver.verified ? '#86efac' : '#fde047') + ';">Pre-Queue Holy Trinity (1T / 1H / 2DPS) &amp; Weapon Lock Audit</strong>' +
 '<span class="pill" style="color:' + (ver.verified ? '#4ade80' : '#fbbf24') + ';">' + (ver.verified ? 'ROLE VERIFIED' : 'ACTION NEEDED') + '</span>' +
 '</div>' +
 '<div style="font-size:10.5px;color:#e2e8f0;">Queued Role: <strong>' + esc(ver.roleLabel) + '</strong> | Active Stance: <strong style="color:#fde68a;">' + esc(spec.stanceName) + '</strong></div>' +
 '<div style="font-size:10px;color:#cbd5e1;">' + esc(spec.stanceDesc) + '</div>' +
 '<div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;margin-top:3px;font-size:10px;">' +
 '<div class="pill">Weapon Lock: <strong style="color:' + (ver.weaponValid ? '#4ade80' : '#f87171') + ';">' + esc(ver.weaponId.replace(/_/g, ' ')) + (ver.weaponValid ? ' (OK)' : ' (Locked Out)') + '</strong></div>' +
 '<div class="pill">5-Piece Set Audit: <strong style="color:' + (ver.fivePieceActive ? '#4ade80' : '#fde047') + ';">' + ver.setCount + '/5 Active</strong></div>' +
 '<div class="pill">Party Trinity: <strong style="color:' + (ver.holyTrinityOk ? '#4ade80' : '#f87171') + ';">1T / 1H / 2DPS ' + (ver.holyTrinityOk ? 'Locked' : 'Mismatch') + '</strong></div>' +
 '<div class="pill">Cleric 0-Attack Rule: <strong style="color:#4ade80;">0.0 Dmg Verified</strong></div>' +
 '</div>' +
 (ver.issues.length > 0 ? ('<div style="font-size:10px;color:#fca5a5;margin-top:2px;">' + ver.issues.map(esc).join(' ') + '</div>') : '') +
 '</div>' +

 '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;">' +
 '<strong style="color:#93c5fd;font-size:11px;">20 Hz Tactical Relay &amp; Mobile Performance Budget Probe</strong>' +
 '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(135px,1fr));gap:5px;font-size:9.8px;">' +
 '<div class="pill">Tick / RTT: <strong style="color:#86efac;">20 Hz (' + tel.latencyMs + ' ms)</strong></div>' +
 '<div class="pill">Client FPS: <strong style="color:#86efac;">' + tel.fps + ' FPS</strong></div>' +
 '<div class="pill">Triangles: <strong style="color:' + (tel.triangles <= 65000 ? '#86efac' : '#f87171') + ';">' + tel.triangles + ' / 65k</strong></div>' +
 '<div class="pill">Draw Calls: <strong style="color:' + (tel.drawCalls <= 60 ? '#86efac' : '#f87171') + ';">' + tel.drawCalls + ' / 60</strong></div>' +
 '<div class="pill">Tank Aggro: <strong style="color:#fde047;">' + tel.tankAggroRetentionPct + '%</strong></div>' +
 '<div class="pill">Dodge/Fury-Block: <strong style="color:#fde047;">' + tel.dodgeAndFuryBlockPct + '%</strong></div>' +
 '</div>' +
 '</div>' +

 '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;">' +
 '<strong style="color:#fde68a;font-size:10.5px;">Stateless Cross-Shard WebSocket Room-Handoff Token</strong>' +
 '<input type="text" readonly value="' + esc(handoff.token) + '" style="width:100%;background:#090814;color:#4ade80;border:1px solid #334155;border-radius:6px;padding:4px 7px;font-size:9.5px;" />' +
 '</div>' +

 '<div style="display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap;">' +
 (!ver.weaponValid ? '<button type="button" class="btn" id="v100-qm-autofix-wpn">Equip Valid Signature Weapon</button>' : '') +
 '<button type="button" class="btn" id="v100-qm-sanctum-btn">Jump to Gothic Sanctum</button>' +
 '<button type="button" class="btn primary" id="v100-qm-launch-dng"' + (!ver.verified ? ' disabled' : '') + '>' + (ver.dungeonLevelOk === false ? ('Locked: Requires Hero Lv.' + (ver.dungeonReqLv || 5) + '+') : 'Launch Verified 8-Beat Dungeon (+Relic Shards)') + '</button>' +
 '</div>';

 var fixBtn = document.getElementById('v100-qm-autofix-wpn');
 if (fixBtn) {
 fixBtn.addEventListener('click', function () {
 var bag = p.inventory || [];
 var matchW = bag.find(function (it) {
 return it && spec.lockedWeapons.indexOf(it.weaponId || it.weaponArchetypeId) >= 0;
 });
 if (matchW) {
 ss.equipInventoryItemOutOfCombat(matchW.itemId || matchW.id, w.inCombat);
 } else if (typeof ss.forgeMissingClassSetPiece === 'function') {
 var forged = ss.forgeMissingClassSetPiece(cid, spec.lockedWeapons[0], w.inCombat, p.activeCityId || 'CITY_01_ASHENHOLD', 'OVERLAND');
 if (forged && forged.ok && forged.item) {
 ss.equipInventoryItemOutOfCombat(forged.item.itemId, w.inCombat);
 } else {
 showToast((forged && forged.reason) || 'Complete MSQ-01 with Watch-Captain Vane first to earn your starter weapon!');
 return;
 }
 }
 if (typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
 if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
 openHybridQueueModal();
 });
 }

 document.getElementById('v100-qm-sanctum-btn').addEventListener('click', function () {
 modal.classList.remove('active');
 toggleSanctumFastTravelViaHandoff();
 });
 document.getElementById('v100-qm-launch-dng').addEventListener('click', function () {
 if (!ver.verified) return;
 modal.classList.remove('active');
 w.enterDungeon(1);
 showToast('[LFG MATCHED] Role & 5-Piece Integrity Verified -- Entering 8-Beat Dungeon!');
 });

 modal.classList.add('active');
 }

 function openRelicCodexModal() {
 ensureHybridDomElements();
 var ss = resolveSaveStore();
 var w = resolveWorld();
 if (!ss || !ss.profile) return;
 scanProfileItemsIntoRelicCodex(ss);
 var p = ensureHybridProfileFields(ss);

 var modal = document.getElementById('v100-relic-codex-modal');
 var shardPill = document.getElementById('v100-codex-shard-pill');
 var tabsBox = document.getElementById('v100-codex-class-tabs');
 var grid = document.getElementById('v100-codex-sets-grid');
 var deconBox = document.getElementById('v100-codex-decon-list');

 if (shardPill) shardPill.textContent = (p.relicShards || 0) + ' Relic Shards';

 var activeCid = p.activeClassId || 'ironclad_vanguard';
 var filterCid = hyState.codexFilterClass === 'ACTIVE' ? activeCid : hyState.codexFilterClass;

 var tabDefs = [
 { id: 'ACTIVE', label: 'Current Role' },
 { id: 'ALL', label: 'All 12 Sets' },
 { id: 'ironclad_vanguard', label: 'Tank' },
 { id: 'sanctum_cleric', label: 'Healer' },
 { id: 'arcane_magus', label: 'Magicka DPS' },
 { id: 'shadow_skirmisher', label: 'Stamina DPS' }
 ];
 tabsBox.innerHTML = tabDefs.map(function (t) {
 var act = hyState.codexFilterClass === t.id;
 return '<button type="button" class="btn' + (act ? ' primary' : '') + '" data-cdxtab="' + t.id + '">' + esc(t.label) + '</button>';
 }).join('');
 tabsBox.querySelectorAll('[data-cdxtab]').forEach(function (b) {
 b.addEventListener('click', function () {
 hyState.codexFilterClass = b.getAttribute('data-cdxtab');
 openRelicCodexModal();
 });
 });

 var allSets = getAllCodexSetsCatalog().filter(function (s) {
 return filterCid === 'ALL' || s.classId === filterCid;
 });
 var slots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];

 grid.innerHTML = allSets.map(function (s) {
 var rec = p.relicCodex[s.setId] || {};
 var discCnt = slots.filter(function (sl) { return !!rec[sl]; }).length;
 var cost = computeReconstructionShardCost(Math.max(1, discCnt));
 var tierCol = s.setTier === 'GRAND_TRIAL' ? '#facc15' : (s.setTier === 'DUNGEON' ? '#c084fc' : '#38bdf8');
 var slotBtns = slots.concat(['WEAPON']).map(function (sl) {
 var known = !!rec[sl];
 return '<button type="button" class="btn' + (known ? ' primary' : '') + '" data-reconstructset="' + esc(s.setId) + '" data-reconstructslot="' + sl + '"' + (!known || (w && w.inCombat) ? ' disabled' : '') + ' style="padding:3px 6px;font-size:9px;">' +
 (known ? '&#10003; ' : '&#128274; ') + sl.slice(0, 4) + (known ? (' (' + cost + ')') : '') +
 '</button>';
 }).join('');

 return '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:5px;border-color:' + tierCol + '66;">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;">' +
 '<strong style="color:' + tierCol + ';font-size:11.5px;">' + esc(s.displayName) + '</strong>' +
 '<span class="pill" style="font-size:9px;color:#fde68a;">' + discCnt + '/5 Bound | Cost: ' + cost + ' Shards</span>' +
 '</div>' +
 '<div style="font-size:9.8px;color:#cbd5e1;">(5pc) ' + esc((s.fivePiece && s.fivePiece.displayName) || 'Signature Proc') + ': ' + esc((s.fivePiece && s.fivePiece.desc) || '') + '</div>' +
 '<div style="display:flex;gap:4px;flex-wrap:wrap;">' + slotBtns + '</div>' +
 '</div>';
 }).join('');

 grid.querySelectorAll('[data-reconstructset]').forEach(function (b) {
 b.addEventListener('click', function () {
 var res = reconstructItemFromRelicCodex(b.getAttribute('data-reconstructset'), b.getAttribute('data-reconstructslot'));
 if (res.ok) {
 showToast('Reconstructed [' + (res.item.itemName || res.item.name) + '] (-' + res.cost + ' Relic Shards)!');
 openRelicCodexModal();
 } else {
 showToast(res.reason);
 }
 });
 });

 /* Deconstruct Eligible Bag Items (+25 Relic Shards, excludes Mythics/Locked/Ragtag) */
 var deconItems = (p.inventory || []).filter(function (it) {
 return it && !it.locked && !it.isRagtag && it.rarity !== 'RAGTAG_WORN' && it.rarity !== 'LEGENDARY_GOLD';
 });
 if (deconItems.length === 0) {
 deconBox.innerHTML = '<div style="font-size:10px;color:#94a3b8;">No unlocked Rare/Epic set pieces in Carry Bag (Mythic/Gold items are protected).</div>';
 } else {
 deconBox.innerHTML = deconItems.slice(0, 18).map(function (it) {
 var iid = it.itemId || it.id;
 return '<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 6px;background:rgba(15,13,28,0.8);border-radius:6px;font-size:10px;">' +
 '<span><strong>' + esc(it.itemName || it.name) + '</strong> (Lv.' + (it.itemLevel || 1) + ')</span>' +
 '<button type="button" class="btn" data-deconid="' + esc(iid) + '" style="padding:2px 7px;font-size:9px;border-color:#38bdf8;color:#7dd3fc;">Deconstruct (+25 Shards)</button>' +
 '</div>';
 }).join('');
 deconBox.querySelectorAll('[data-deconid]').forEach(function (b) {
 b.addEventListener('click', function () {
 var r = deconstructBagItemForRelicShards(b.getAttribute('data-deconid'));
 if (r.ok) {
 showToast('Deconstructed ' + r.itemName + ' -> +25 Relic Shards (' + r.totalShards + ' total)!');
 openRelicCodexModal();
 } else {
 showToast(r.reason);
 }
 });
 });
 }

 modal.classList.add('active');
 }

 /* ==========================================================================
 * 7. ROLE-ACCENTED SKILL FRAMES, PARTY AGGRO PULSE & COMPASS CHEVRONS
 * ========================================================================== */
 function applyRoleObsidianSkillFramesAndStyles() {
 if (typeof document === 'undefined') return;
 var ss = resolveSaveStore();
 var w = resolveWorld();
 if (!ss || !ss.profile) return;
 var p = ensureHybridProfileFields(ss);
 var cid = p.activeClassId || 'ironclad_vanguard';
 var spec = CLASS_HYBRID_SPECS[cid] || CLASS_HYBRID_SPECS.ironclad_vanguard;
 var pal = SKILL_STYLE_PALETTES[p.settings.skillStylePalette] || SKILL_STYLE_PALETTES.DEFAULT;

 var hero = w && w.getLocalHero ? w.getLocalHero() : null;
 var bar = (hero && w.getBarSkillIds) ? (w.getBarSkillIds(hero, hero.activeBar || 1) || []) : [];

 var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
 for (var i = 0; i < btns.length; i++) {
 var btn = btns[i];
 var sid = bar[i] || ('slot_' + i);
 ensurePackedSkillAtlasSlot(sid, spec);
 var isUlt = btn.classList.contains('ult');
 btn.style.borderColor = pal.ring || (isUlt ? '#c084fc' : spec.framePrimary);
 btn.style.background = 'linear-gradient(160deg, rgba(16,14,28,0.95), rgba(8,7,16,0.98))';
 btn.style.boxShadow = '0 4px 12px rgba(0,0,0,0.82), inset 0 0 8px ' + spec.frameSecondary + '44';
 var svgWrap = btn.querySelector('.v085-sk-svg');
 if (svgWrap) svgWrap.style.filter = pal.filter;
 }

 var tomeSvgs = document.querySelectorAll('#ab-skill-list svg');
 for (var ti = 0; ti < tomeSvgs.length; ti++) {
 tomeSvgs[ti].style.filter = pal.filter;
 }
 }

 function syncPartyCheckmarksAggroAndBossPips() {
 if (typeof document === 'undefined') return;
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss || !ss.profile) return;
 var p = ensureHybridProfileFields(ss);

 /* 1. Boss HUD Active Offset + 8-Beat Phase Pips + Fury-Block Sync Pill */
 var bossHud = document.getElementById('boss-hud');
 var bossActive = !!(bossHud && bossHud.classList.contains('active'));
 document.body.classList.toggle('v100-boss-active', bossActive);

 var curBeat = Number(w.currentBeatIndex) || 1;
 if (w.zone === 'DUNGEON' && curBeat > hyState.lastSeenDungeonBeat) {
 if (hyState.lastSeenDungeonBeat > 0) {
 p.clearedDungeonBeats[hyState.lastSeenDungeonBeat] = true;
 var bonusShards = (hyState.lastSeenDungeonBeat === 8) ? 25 : 4;
 p.relicShards = (Number(p.relicShards) || 0) + bonusShards;
 ss.save();
 }
 hyState.lastSeenDungeonBeat = curBeat;
 } else if (w.zone !== 'DUNGEON') {
 hyState.lastSeenDungeonBeat = 0;
 }

 var pips = document.querySelectorAll('#v100-boss-phase-pips .v100-beat-pip');
 for (var bi = 0; bi < pips.length; bi++) {
 var bNum = bi + 1;
 pips[bi].classList.toggle('done', w.zone === 'DUNGEON' ? (bNum < curBeat) : !!p.clearedDungeonBeats[bNum]);
 pips[bi].classList.toggle('cur', w.zone === 'DUNGEON' && bNum === curBeat);
 }

 var furySyncEl = document.getElementById('v100-boss-fury-sync');
 if (furySyncEl) {
 if (hyState.activeFuryWindow) {
 furySyncEl.style.display = 'block';
 furySyncEl.textContent = hyState.activeFuryWindow.inSweetSpot
 ? 'FURY-BLOCK GOLD WINDOW -- PARRY NOW!'
 : ('INCOMING: ' + hyState.activeFuryWindow.label + ' (' + Math.round(hyState.activeFuryWindow.progress * 100) + '%)');
 } else {
 furySyncEl.style.display = 'none';
 }
 }

 /* 2. Detect Non-Tank Aggro & Verified Holy Trinity Checkmarks on Party Frames */
 var nonTankAggroIds = {};
 if (w.inCombat && Array.isArray(w.enemies)) {
 for (var ei = 0; ei < w.enemies.length; ei++) {
 var en = w.enemies[ei];
 if (!en || en.hp <= 0) continue;
 hyState.tankAggroSamples++;
 var tid = en.targetId || en.aggroTargetId || '';
 var tgtHero = (w.party || []).find(function (m) { return m && m.id === tid; });
 if (!tgtHero || tgtHero.classId === 'ironclad_vanguard') {
 hyState.tankAggroHeld++;
 } else {
 nonTankAggroIds[tgtHero.id] = true;
 }
 }
 }

 var cards = document.querySelectorAll('#v100-clean-party-list .v100-party-card');
 for (var ci = 0; ci < cards.length; ci++) {
 var card = cards[ci];
 var pid = card.getAttribute('data-v100pid');
 card.classList.toggle('aggro-alert', !!nonTankAggroIds[pid]);
 var stEl = card.querySelector('strong');
 if (stEl && !stEl.querySelector('.v100-role-check')) {
 var chk = document.createElement('span');
 chk.className = 'v100-role-check';
 chk.title = 'Holy Trinity Role Verified';
 chk.textContent = ' \u2713';
 stEl.appendChild(chk);
 }
 }

 /* 3. Top-Center Compass Camera-Relative Party Role Chevrons, 8-Beat Diamond & Callout Ping */
 var strip = document.getElementById('v100-hybrid-compass-strip');
 if (strip && hyState.camera && hyState.camera.matrixWorld && !isPregameOpen()) {
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (lh) {
 var me = hyState.camera.matrixWorld.elements;
 var camYaw = Math.atan2(-me[8], -me[10]);
 var pinsHtml = [];
 var projectPin = function (wx, wz, htmlTxt, col, border) {
 var dx = wx - (lh.x || 0), dz = wz - (lh.z || 0);
 var dist = Math.hypot(dx, dz);
 if (dist < 1.5) return;
 var brg = Math.atan2(dx, dz);
 var diff = brg - camYaw;
 while (diff > Math.PI) diff -= Math.PI * 2;
 while (diff < -Math.PI) diff += Math.PI * 2;
 if (Math.abs(diff) > 1.05) return;
 var pctX = 50 - (diff / 1.05) * 44;
 pinsHtml.push('<span class="v100-cmp-pin" style="left:' + pctX.toFixed(1) + '%;color:' + col + ';border:1px solid ' + border + ';">' + htmlTxt + '</span>');
 };

 /* Off-frustum / Flanking Party Role Chevrons (T / H / DPS) */
 var isClericStance = (p.activeClassId === 'sanctum_cleric');
 (w.party || []).forEach(function (ally) {
 if (!ally || ally.isLocal || ally.hp <= 0) return;
 var dAlly = Math.hypot((ally.x || 0) - (lh.x || 0), (ally.z || 0) - (lh.z || 0));
 var hpPct = Math.round((ally.hp / Math.max(1, ally.maxHp)) * 100);
 if (dAlly > 5.2 || (isClericStance && hpPct < 85) || nonTankAggroIds[ally.id]) {
 var sp = CLASS_HYBRID_SPECS[ally.classId] || CLASS_HYBRID_SPECS.ironclad_vanguard;
 var pCol = nonTankAggroIds[ally.id] ? '#fb923c' : (hpPct <= 45 ? '#ef4444' : '#4ade80');
 projectPin(ally.x || 0, ally.z || 0, '\u25B2' + sp.roleCode + (isClericStance ? (' ' + hpPct + '%') : ''), pCol, pCol);
 }
 });

 /* Dungeon 8-Beat Diamond & Engaged Boss Skull/Crown */
 if (w.zone === 'DUNGEON') {
 var boss = (w.enemies || []).find(function (e) { return e && e.isBoss && e.hp > 0; }) ||
 (w.enemies || []).find(function (e) { return e && e.hp > 0; });
 if (boss) {
 projectPin(boss.x || 0, boss.z || 0, (boss.isBoss ? '\u265B Boss' : '\u25C6 Beat ' + curBeat + '/8'), '#fde047', '#facc15');
 }
 } else if (w.zone === 'HOME') {
 projectPin(-4.4, 8.4, '\u25C6 Forge', '#38bdf8', '#38bdf8');
 projectPin(5.8, 5.2, '\u25C6 Effigy', '#fb923c', '#f59e0b');
 projectPin(-5.8, 5.2, '\u25C6 Shrine', '#fde047', '#facc15');
 }

 /* Ground-Targeted Callout Ping */
 if (hyState.customCalloutPing) {
 projectPin(hyState.customCalloutPing.x, hyState.customCalloutPing.z, '\u25C9 ' + hyState.customCalloutPing.roleLabel + ' PING', '#38bdf8', '#fde047');
 }

 strip.innerHTML = pinsHtml.join('');
 }
 }
 }

 /* ==========================================================================
 * 8. INSTALL HOOKS ON 5-MODULE RUNTIME (ENGINE, MODELS, WORLD, HUD & RELAY)
 * ========================================================================== */
 function installHybridEsoArchitecture() {
 var Eng = root.LFGEngine;
 var WorldMod = root.LFGWorld;
 ensureHybridDomElements();

 /* 8A. Hook CombatWorld: Zero-Healer-Attack Guard, 5% Low-HP Tank Passive, 150ms Input Buffer, Fury-Block & Sanctum Context */
 if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v100HybridPatched) {
 var CWP = Eng.CombatWorld.prototype;
 CWP.__v100HybridPatched = true;

 /* Disable mid-combat bar-swap animation-canceling exploit while keeping OOC & clean neutral bar swaps responsive */
 if (typeof CWP.swapActiveBar === 'function') {
 var origSwap = CWP.swapActiveBar;
 CWP.swapActiveBar = function (hero) {
 var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
 if (this.inCombat && h && h.actionState && h.actionState.timer > 0.14) {
 /* Do not animation-cancel active swing/cast recovery frames via bar swap */
 return false;
 }
 return origSwap.apply(this, arguments);
 };
 }

 /* 150ms Mobile Client Input Buffer & 1.0s Skill GCD Rhythm */
 if (typeof CWP.castSkill === 'function') {
 var origCast = CWP.castSkill;
 CWP.castSkill = function (hero, skillId, opts) {
 var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
 if (h && h.isLocal) {
 var now = Date.now();
 /* Cancel Hierarchy: Block / Dodge cannot be overridden by a lower-priority Light Attack, but Skill cancels LA recovery */
 if (now < hyState.skillGcdUntilMs && (hyState.skillGcdUntilMs - now) <= 150) {
 hyState.bufferedSkill = { skillId: skillId, opts: opts || {}, fireAtMs: hyState.skillGcdUntilMs, expiresAtMs: now + 220 };
 return false;
 }
 hyState.skillGcdUntilMs = now + 960;
 }
 return origCast.apply(this, arguments);
 };
 }

 /* Perfect Fury-Block Deflection (DEC-026) */
 if (typeof CWP.performDefensiveAction === 'function') {
 var origDef = CWP.performDefensiveAction;
 CWP.performDefensiveAction = function (hero, pressed) {
 var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
 var preRes = h ? (h.resource || 0) : 0;
 var out = origDef.apply(this, arguments);
 if (pressed && h && h.isLocal && hyState.activeFuryWindow && hyState.activeFuryWindow.inSweetSpot && (Date.now() - hyState.lastPerfectBlockMs > 650)) {
 hyState.lastPerfectBlockMs = Date.now();
 hyState.recoilOffsetCm = 0.035; /* 3.5 cm damped block micro-recoil */
 hyState.telegraphCompliedCount++;
 /* Zero-drain deflection + aggro reinforcement + posture surge */
 h.resource = Math.max(h.resource || 0, preRes);
 if (Array.isArray(this.enemies)) {
 for (var i = 0; i < this.enemies.length; i++) {
 var en = this.enemies[i];
 if (en && en.hp > 0 && Math.hypot((en.x || 0) - (h.x || 0), (en.z || 0) - (h.z || 0)) <= 9.5) {
 en.posture = Math.min(en.maxPosture || 100, (en.posture || 0) + 32);
 if (h.classId === 'ironclad_vanguard') en.targetId = h.id;
 }
 }
 }
 if (this.callbacks && this.callbacks.onSfx) this.callbacks.onSfx('PERFECT_BLOCK');
 if (this.callbacks && this.callbacks.onFct) {
 this.callbacks.onFct({ x: h.x, y: 1.85, z: h.z, text: 'PERFECT FURY-BLOCK! (0 Drain)', color: '#fde047', kind: 'PLAYER_CRIT' });
 }
 }
 return out;
 };
 }

 /* Sanctum Amenities Context Action Pill (Relic Forge, Target Effigies, Blessing Shrine) */
 var origGetCtx = CWP.getNearestContextInteractable;
 CWP.getNearestContextInteractable = function () {
 if (!this.pausedByStartMenu && !this.inCombat && this.zone === 'HOME') {
 var lh = this.getLocalHero ? this.getLocalHero() : null;
 if (lh) {
 if (Math.hypot((lh.x || 0) - (-4.4), (lh.z || 0) - 8.4) <= 2.65) {
 return { id: 'V100_SANCTUM_FORGE', label: 'Relic Forge: Open Relic Codex & Reconstruct [F]' };
 }
 if (Math.hypot((lh.x || 0) - 5.8, (lh.z || 0) - 5.2) <= 2.75) {
 return { id: 'V100_SANCTUM_EFFIGY', label: 'Target Effigy: Parse 20 Hz Throughput & Fury-Block [F]' };
 }
 if (Math.hypot((lh.x || 0) - (-5.8), (lh.z || 0) - 5.2) <= 2.65) {
 return { id: 'V100_SANCTUM_SHRINE', label: 'Blessing Shrine: Attune Role Blessing [F]' };
 }
 }
 }
 return typeof origGetCtx === 'function' ? origGetCtx.apply(this, arguments) : null;
 };

 /* Step Hook: Tank ~5% Low-HP DEF->ATK Conversion, Blessing Multipliers, 150ms Buffer Drain & Heavy Attack Channel */
 var prevStep = CWP.step || CWP.stepTick;
 var wrappedStep = function (dt) {
 hyState.world = this;
 if (this.saveStore) hyState.saveStore = this.saveStore;
 var lh = this.getLocalHero ? this.getLocalHero() : null;
 var now = Date.now();

 /* 1. Drain 150ms Buffered Skill when GCD clears */
 if (lh && hyState.bufferedSkill) {
 if (now > hyState.bufferedSkill.expiresAtMs) {
 hyState.bufferedSkill = null;
 } else if (now >= hyState.bufferedSkill.fireAtMs && !hyState.attackHolding) {
 var bs = hyState.bufferedSkill;
 hyState.bufferedSkill = null;
 this.castSkill(lh, bs.skillId, bs.opts);
 }
 }

 /* 2. Hold-Attack Heavy Attack Resource Restore Loop */
 if (lh && hyState.attackHolding && !hyState.heavyChanneledThisHold && (now - hyState.attackHoldStartMs >= 620)) {
 hyState.heavyChanneledThisHold = true;
 var isCleric = (lh.classId === 'sanctum_cleric');
 var restoreAmt = 24;
 lh.resource = Math.min(lh.maxResource || 100, (lh.resource || 0) + restoreAmt);
 if (!isCleric && typeof this.performPrimaryAction === 'function') {
 this.performPrimaryAction(lh, false);
 } else if (isCleric && typeof this.performPrimaryAction === 'function') {
 /* Strictly 0.0 enemy damage restorative Sanctuary triage pulse */
 this.performPrimaryAction(lh, false);
 }
 if (this.callbacks && this.callbacks.onFct) {
 this.callbacks.onFct({
 x: lh.x, y: 1.75, z: lh.z,
 text: (isCleric ? 'Sanctuary Channel +' : 'Heavy Restore +') + restoreAmt + ' ' + (lh.resourceType || 'Resource'),
 color: lh.resourceType === 'MAGICKA' ? '#60a5fa' : '#4ade80'
 });
 }
 if (hyState.bufferedSkill) {
 var qSk = hyState.bufferedSkill;
 hyState.bufferedSkill = null;
 this.castSkill(lh, qSk.skillId, qSk.opts);
 }
 }

 /* 3. BUG-SIM-04 FIX: Non-destructive Tank ~5% Low-HP DEF->ATK delta (preserves mid-combat meal/proc ATK buffs) */
        if (lh) {
          var prevBonus = Number(lh.__v100AppliedLowHpAtk) || 0;
          var baseNow = Math.max(1, (Number(lh.atk) || 40) - prevBonus);
          var nextBonus = 0;
          if (lh.classId === 'ironclad_vanguard' && lh.maxHp > 0 && (lh.hp / lh.maxHp) <= 0.50) {
            nextBonus = Math.max(4, Math.round((lh.def || lh.armor || 120) * 0.05));
          }
          lh.atk = baseNow + nextBonus;
          lh.__v100AppliedLowHpAtk = nextBonus;
        }

        return prevStep.apply(this, arguments);
 };
 if (CWP.step) CWP.step = wrappedStep;
 else CWP.stepTick = wrappedStep;
 }

 /* 8B. Hook RoomClient 20 Hz Tactical Relay Snapshot with Hybrid Telemetry & Handoff Fields */
 if (Eng && Eng.RoomClient && Eng.RoomClient.prototype && !Eng.RoomClient.prototype.__v100HybridRelayPatched) {
 var RCP = Eng.RoomClient.prototype;
 RCP.__v100HybridRelayPatched = true;
 if (typeof RCP.broadcastSnapshotIfNeeded === 'function') {
 var origBcast = RCP.broadcastSnapshotIfNeeded;
 RCP.broadcastSnapshotIfNeeded = function () {
 if (this.world) {
 this.world.hybridRelaySnapshot = {
 bossPhasePip: this.world.currentBeatIndex || 1,
 furyBlockWindow: hyState.activeFuryWindow ? Math.round(hyState.activeFuryWindow.progress * 100) : 0,
 handoffToken: (this.saveStore && this.saveStore.profile && this.saveStore.profile.lastRoomHandoffToken) || ''
 };
 }
 return origBcast.apply(this, arguments);
 };
 }
 }

 /* 8C. Hook GothicWorldManager for Sanctum 3D Amenities, Contact AO (0.012), Crypt Fog & Render Loop */
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (GWM && GWM.prototype && !GWM.prototype.__v100HybridWorldPatched) {
 GWM.prototype.__v100HybridWorldPatched = true;

 var prevBuildZone = GWM.prototype.buildZone;
 GWM.prototype.buildZone = function (worldGroup, scene, zoneMode) {
 var out = prevBuildZone.apply(this, arguments);
 var TR = this.THREE || root.THREE;
 if (zoneMode === 'HOME' && TR) {
 buildGothicSanctumAmenities3D(TR, worldGroup);
 } else if (zoneMode === 'DUNGEON' && scene && scene.fog) {
 /* Playbook Sec 1.1: Two-tone atmospheric horizon spire depth fog inside stone crypts */
 scene.fog.density = Math.min(scene.fog.density || 0.012, 0.0115);
 }
 return out;
 };

 var prevRender = GWM.prototype.renderFrame;
 var lastMs = 0;
 var clockSec = 0;
 GWM.prototype.renderFrame = function (scene, camera) {
 var now = Date.now();
 var dt = lastMs > 0 ? Math.min(0.08, (now - lastMs) * 0.001) : 0.016;
 lastMs = now;
 clockSec += dt;

 hyState.worldMgr = this;
 hyState.scene = scene;
 hyState.camera = camera;
 hyState.renderer = this.renderer;

 /* Sample FPS for 20 Hz Telemetry Health Probe */
 hyState.fpsFrames++;
 if (now - hyState.fpsLastSampleMs >= 1000) {
 hyState.measuredFps = Math.min(120, Math.max(15, hyState.fpsFrames));
 hyState.fpsFrames = 0;
 hyState.fpsLastSampleMs = now;
 }

 if (this.lastZoneMode === 'HOME' && this.lastWorldGroup && !this.lastWorldGroup.getObjectByName('LFG_V100_GothicSanctumAmenities')) {
 buildGothicSanctumAmenities3D(this.THREE || root.THREE, this.lastWorldGroup);
 }

 stepFuryBlockTimingAndRecoil(this.THREE || root.THREE, scene, dt, clockSec);

 /* Step Optional LA -> Skill Rhythm Metronome Ring */
 var mRing = document.getElementById('v100-metronome-ring');
 var ss = resolveSaveStore();
 var w = resolveWorld();
 if (mRing) {
   if (ss && ss.profile && ss.profile.settings && ss.profile.settings.weaveMetronome && w && !isPregameOpen() && (w.inCombat || hyState.attackHolding)) {
    hyState.metronomeBeatPhase = (hyState.metronomeBeatPhase + dt) % 1.0;
    var pBeat = hyState.metronomeBeatPhase;
    var sc = 0.86 + Math.sin(pBeat * Math.PI) * 0.24;
    var alpha = (1.0 - pBeat) * 0.62;
    mRing.style.borderColor = 'rgba(250, 204, 21, ' + alpha.toFixed(2) + ')';
    mRing.style.transform = 'scale(' + sc.toFixed(2) + ')';
   } else {
    mRing.style.borderColor = 'rgba(250, 204, 21, 0)';
   }
  }

  if (now - hyState.lastHudTickMs >= 95) {
 hyState.lastHudTickMs = now;
 var qsBtn = document.getElementById('v100-quickslot-trigger-btn');
  var pgVis = isPregameOpen();
  if (qsBtn) {
   qsBtn.style.display = pgVis ? 'none' : 'inline-flex';
   var potLbl = document.getElementById('v100-potion-btn-lbl');
   var cdRemMs = (hyState.potionCdUntilMs || 0) - now;
   var onCd = cdRemMs > 100;
   qsBtn.classList.toggle('on-cd', onCd);
   if (potLbl) {
    var wantPotTxt = onCd ? ('Potion ' + Math.ceil(cdRemMs / 1000) + 's') : 'Potion [V]';
    if (potLbl.textContent !== wantPotTxt) potLbl.textContent = wantPotTxt;
   }
  }
 if (!pgVis) {
   try {
    applyRoleObsidianSkillFramesAndStyles();
    syncPartyCheckmarksAggroAndBossPips();
    syncVf6HealthReadoutsStatsAndCards();
     upgradeMenuHubIntoAdventurersTome();
    if (ss) scanProfileItemsIntoRelicCodex(ss);
   } catch (hudErr) {
    if (typeof console !== 'undefined' && console.warn && !hyState.__warnedHudErr) {
     hyState.__warnedHudErr = true;
     console.warn('[LFG VF6.1 HUD Guard]', hudErr);
    }
   }
  }
 }

 return prevRender.apply(this, arguments);
 };
 }

 /* 8D. Bind Hold-Attack Heavy Attack Listeners, Context Action Pill & Quickslot Key [V] */
 if (typeof document !== 'undefined') {
 var trMapBtn = document.getElementById('v100-tr-map-btn');
 if (trMapBtn && !trMapBtn.__v100TrMapWired) {
  trMapBtn.__v100TrMapWired = true;
  trMapBtn.addEventListener('click', function () {
   openAdventurerTomeChapter('MAP');
  });
 }
 /* Also protect #menu-toggle-btn label from legacy 'Menu' overwrites so it stays 'Tome' */
 var menuToggleBtn = document.getElementById('menu-toggle-btn');
 if (menuToggleBtn && menuToggleBtn.textContent === 'Menu') {
  menuToggleBtn.innerHTML = '&#128214; Tome';
 }
 var primBtn = document.getElementById('primary-action-btn');
 if (primBtn && !primBtn.__v100HeavyHoldBound) {
 primBtn.__v100HeavyHoldBound = true;
 var startHold = function () {
 hyState.attackHolding = true;
 hyState.attackHoldStartMs = Date.now();
 hyState.heavyChanneledThisHold = false;
 };
 var stopHold = function () {
 hyState.attackHolding = false;
 hyState.heavyChanneledThisHold = false;
 };
 primBtn.addEventListener('pointerdown', startHold, true);
 root.addEventListener('pointerup', stopHold, true);
 root.addEventListener('pointercancel', stopHold, true);
 }

 var ctxBtn = document.getElementById('context-action-pill');
 if (ctxBtn && !ctxBtn.__v100SanctumCtxBound) {
 ctxBtn.__v100SanctumCtxBound = true;
 ctxBtn.addEventListener('click', function (ev) {
 var w = resolveWorld();
 if (!w || w.inCombat || w.zone !== 'HOME') return;
 var act = w.getNearestContextInteractable ? w.getNearestContextInteractable() : null;
 if (!act || !act.id) return;
 if (act.id === 'V100_SANCTUM_FORGE') {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 openRelicCodexModal();
 } else if (act.id === 'V100_SANCTUM_EFFIGY') {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 triggerTargetEffigyParseAction();
 } else if (act.id === 'V100_SANCTUM_SHRINE') {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 cycleRoleBlessingShrine();
 }
 }, true);
 }

 if (!root.__v100HybridKeysBound) {
 root.__v100HybridKeysBound = true;
 root.addEventListener('keydown', function (ev) {
 if (!ev || !ev.key || ev.repeat) return;
 if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA' || ev.target.tagName === 'SELECT')) return;
 if (isPregameOpen()) return;
 var k = ev.key.toLowerCase();
 if (k === 'v') {
  ev.preventDefault();
  if (ev.shiftKey || hyState.radialOpen) toggleRadialQuickslotWheel();
  else drinkBeltVigorPotion();
 } else if (k === 'u') {
  ev.preventDefault();
  openAdventurerTomeChapter('CODEX');
 } else if (k === 'g') {
  ev.preventDefault();
  openAdventurerTomeChapter('QUEUE');
 }
 }, false);
 }
 }
 }

 
 /* ==========================================================================
  * 9. VF6 SUB-STEP 2: 4-MODE HEALTH READOUT, TEAMMATE ROLE-EMBLEM OVERHEAD BARS,
  *    LIVE CHARACTER STATS SHEET & VISUAL "YOU SPEND -> YOU GET" CARDS
  * ========================================================================== */
 /* STEP 8C FIX: Canonical DEC-042 Role Colors & Emblems (100% Matched Between Left Party List & 3D Overhead Bars!) */
 var VF6_ROLE_BAR_THEME = {
  ironclad_vanguard: {
   border: '#ef4444',
   grad: 'linear-gradient(90deg,#b91c1c,#ef4444)',
   svg: '<svg viewBox="0 0 20 20" width="13" height="13" fill="#ef4444"><path d="M10 1.8L3.5 4.4v5.2c0 4.3 2.8 7.5 6.5 8.7 3.7-1.2 6.5-4.4 6.5-8.7V4.4L10 1.8z"/></svg>'
  },
  sanctum_cleric: {
   border: '#facc15',
   grad: 'linear-gradient(90deg,#ca8a04,#facc15)',
   svg: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="#facc15" stroke-width="2.3"><circle cx="10" cy="10" r="7"/><path d="M10 5.5v9M5.5 10h9"/></svg>'
  },
  arcane_magus: {
   border: '#3b82f6',
   grad: 'linear-gradient(90deg,#1d4ed8,#3b82f6)',
   svg: '<svg viewBox="0 0 20 20" width="13" height="13" fill="#3b82f6"><polygon points="10,1.5 12.6,7.4 18.5,10 12.6,12.6 10,18.5 7.4,12.6 1.5,10 7.4,7.4"/></svg>'
  },
  shadow_skirmisher: {
   border: '#22c55e',
   grad: 'linear-gradient(90deg,#15803d,#22c55e)',
   svg: '<svg viewBox="0 0 20 20" width="13" height="13" fill="none" stroke="#22c55e" stroke-width="2.1"><path d="M3.5 16.5L16 4M12 3.5h4.5V8M16.5 16.5L4 4M8 3.5H3.5V8"/></svg>'
  }
 };

 var VF6_HP_MODES = ['BOTH', 'PCT_ONLY', 'NUM_ONLY', 'NONE'];
 var VF6_HP_MODE_LABELS = {
  BOTH: 'NUMBERS + % (1,240 | 100%)',
  PCT_ONLY: 'PERCENT ONLY (100%)',
  NUM_ONLY: 'NUMBERS ONLY (1,240)',
  NONE: 'BAR ONLY (NONE)'
 };
 var VF6_ALLY_OH_MODES = ['BAR_PCT', 'BAR_ONLY', 'OFF'];
 var VF6_ALLY_OH_LABELS = {
  BAR_PCT: 'BAR + ROLE ICON + %',
  BAR_ONLY: 'BAR + ROLE ICON',
  OFF: 'HIDDEN (OFF)'
 };

 var vf6Pool = {
  allyLayer: null,
  allyBars: [],
  lastStatsSig: '',
  lastCharterSig: '',
  legendGrouped: false
 };

 function formatHpByMode(curHp, maxHp, mode) {
  var c = Math.max(0, Math.round(Number(curHp) || 0));
  var m = Math.max(1, Math.round(Number(maxHp) || 1));
  var pct = Math.max(0, Math.min(100, Math.round((c / m) * 100)));
  if (mode === 'NONE') return '';
  if (mode === 'NUM_ONLY') return c.toLocaleString();
  if (mode === 'PCT_ONLY') return pct + '%';
  return c.toLocaleString() + ' (' + pct + '%)';
 }

 function ensureVf6SettingsAndVisualCards() {
  if (typeof document === 'undefined' || !document.body) return;
  var ss = resolveSaveStore();
  var p = ensureHybridProfileFields(ss);
  if (p) {
   if (!p.settings.vf6HpReadoutMode) p.settings.vf6HpReadoutMode = 'BOTH';
   if (!p.settings.vf6TeammateHpMode) p.settings.vf6TeammateHpMode = 'BOTH';
   if (!p.settings.vf6AllyOverheadMode) p.settings.vf6AllyOverheadMode = 'BAR_PCT';
  }

  /* 1. STEP 9A FIX: Explicit Independent 4-Mode Enemy Health Display & 4-Mode Teammate Health Display */
  var avPane = document.getElementById('set-pane-av');
  var hpModeBtn = document.getElementById('enemy-hp-mode-btn');
  if (hpModeBtn && !hpModeBtn.__v100Vf6HpWired) {
   hpModeBtn.__v100Vf6HpWired = true;
   var rowSpan = hpModeBtn.parentElement && hpModeBtn.parentElement.querySelector('span');
   if (rowSpan) rowSpan.textContent = 'Enemy Health Display (Target Crest & Overhead Bars)';
   var curM = (p && p.settings.vf6HpReadoutMode) || 'BOTH';
   hpModeBtn.textContent = VF6_HP_MODE_LABELS[curM] || VF6_HP_MODE_LABELS.BOTH;
   hpModeBtn.classList.add('primary');
   hpModeBtn.addEventListener('click', function (ev) {
    ev.stopImmediatePropagation();
    ev.preventDefault();
    var sNow = resolveSaveStore();
    var pNow = ensureHybridProfileFields(sNow);
    if (!pNow) return;
    var idx = VF6_HP_MODES.indexOf(pNow.settings.vf6HpReadoutMode || 'BOTH');
    var nxt = VF6_HP_MODES[(idx + 1) % VF6_HP_MODES.length];
    pNow.settings.vf6HpReadoutMode = nxt;
    sNow.save();
    hpModeBtn.textContent = VF6_HP_MODE_LABELS[nxt];
   }, true);
  }

  if (avPane && !document.getElementById('v100-teammate-hp-format-row')) {
   var tmFmtRow = document.createElement('div');
   tmFmtRow.id = 'v100-teammate-hp-format-row';
   tmFmtRow.className = 'slot-row';
   var curTm = (p && p.settings.vf6TeammateHpMode) || 'BOTH';
   tmFmtRow.innerHTML =
    '<span>Teammate Health Display (Party List &amp; 3D Overhead)</span>' +
    '<button type="button" id="v100-teammate-hp-format-btn" class="btn primary">' + esc(VF6_HP_MODE_LABELS[curTm] || VF6_HP_MODE_LABELS.BOTH) + '</button>';
   if (hpModeBtn && hpModeBtn.parentElement && hpModeBtn.parentElement.parentNode === avPane) {
    avPane.insertBefore(tmFmtRow, hpModeBtn.parentElement.nextSibling);
   } else {
    avPane.appendChild(tmFmtRow);
   }
   document.getElementById('v100-teammate-hp-format-btn').addEventListener('click', function (ev) {
    var sNow = resolveSaveStore();
    var pNow = ensureHybridProfileFields(sNow);
    if (!pNow) return;
    var orderTm = ['BOTH', 'NUM_ONLY', 'PCT_ONLY', 'NONE'];
    var idx = orderTm.indexOf(pNow.settings.vf6TeammateHpMode || 'BOTH');
    var nxt = orderTm[(idx + 1) % orderTm.length];
    pNow.settings.vf6TeammateHpMode = nxt;
    sNow.save();
    ev.currentTarget.textContent = VF6_HP_MODE_LABELS[nxt];
   });
  }

  if (avPane && !document.getElementById('v100-ally-oh-mode-row')) {
   var allyRow = document.createElement('div');
   allyRow.id = 'v100-ally-oh-mode-row';
   allyRow.className = 'slot-row';
   var curA = (p && p.settings.vf6AllyOverheadMode) || 'BAR_PCT';
   allyRow.innerHTML =
    '<span>Teammate 3D Overhead Health Bar Visibility</span>' +
    '<button type="button" id="v100-ally-oh-mode-btn" class="btn primary">' + esc(VF6_ALLY_OH_LABELS[curA]) + '</button>';
   var tmAnchor = document.getElementById('v100-teammate-hp-format-row');
   if (tmAnchor && tmAnchor.parentNode === avPane) {
    avPane.insertBefore(allyRow, tmAnchor.nextSibling);
   } else {
    avPane.appendChild(allyRow);
   }
   document.getElementById('v100-ally-oh-mode-btn').addEventListener('click', function (ev) {
    var sNow = resolveSaveStore();
    var pNow = ensureHybridProfileFields(sNow);
    if (!pNow) return;
    var idx = VF6_ALLY_OH_MODES.indexOf(pNow.settings.vf6AllyOverheadMode || 'BAR_PCT');
    var nxt = VF6_ALLY_OH_MODES[(idx + 1) % VF6_ALLY_OH_MODES.length];
    pNow.settings.vf6AllyOverheadMode = nxt;
    sNow.save();
    ev.currentTarget.textContent = VF6_ALLY_OH_LABELS[nxt];
   });
  }

  /* 2. Ensure Pooled Teammate Role-Emblem Overhead Layer */
  if (!vf6Pool.allyLayer) {
   var al = document.createElement('div');
   al.id = 'v100-ally-emblem-oh-layer';
   document.body.appendChild(al);
   vf6Pool.allyLayer = al;
   for (var i = 0; i < 4; i++) {
    (function () {
     var b = document.createElement('div');
     b.className = 'v100-ally-oh-bar';
     b.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:3px;font-size:9px;font-weight:900;color:#ecfdf5;">' +
       '<span class="aoh-ico" style="display:inline-flex;align-items:center;"></span>' +
       '<span class="aoh-nm" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span>' +
       '<span class="aoh-val" style="color:#fde68a;font-size:8.5px;"></span>' +
      '</div>' +
      '<div style="width:100%;height:4.5px;background:rgba(255,255,255,0.14);border-radius:3px;overflow:hidden;margin-top:2px;">' +
       '<div class="aoh-fill" style="height:100%;width:100%;background:linear-gradient(90deg,#16a34a,#4ade80);"></div>' +
      '</div>';
     b.addEventListener('click', function () {
      var wNow = resolveWorld();
      if (wNow && b.dataset.pid) wNow.selectedUnitId = b.dataset.pid;
     });
     al.appendChild(b);
     vf6Pool.allyBars.push(b);
    })();
   }
  }

  /* 3. VF6.1 SAFE PARENTING FIX: Visual "You Spend -> You Get" Cards & Live Character Stats Sheet
   * Uses anchor.parentNode.insertBefore(...) so it works seamlessly after v086 moves elements into
   * #v086-gd-pane-gear and #v086-gd-pane-forge (zero NotFoundError DOM crashes!). */
  var gd = document.getElementById('gear-drawer');
  if (gd) {
   var oldCodexBtn = document.getElementById('v100-gd-open-codex-btn');
   if (oldCodexBtn) oldCodexBtn.style.display = 'none';
   var mealBtn = document.getElementById('gd-buy-meal-btn');
   if (mealBtn && mealBtn.parentElement && mealBtn.parentElement.id !== 'gear-drawer' && mealBtn.parentElement.id !== 'v086-gd-pane-forge') {
    mealBtn.parentElement.style.display = 'none';
   }

   var gearPane = document.getElementById('v086-gd-pane-gear') || gd;
   var forgePane = document.getElementById('v086-gd-pane-forge') || gd;

   /* STEP 8C FIX: Pin Live Character Stats + Item Comparison Inspector (#gd-inspector-card)
     * right at the TOP of #v086-gd-pane-gear ABOVE Equipped Weapon & 5-Piece Armor so tapping
     * any Equipped or Carry-Bag item shows its comparison & [Equip] button immediately without scrolling! */
    var eqSlotsEl = document.getElementById('gd-equipped-slots');
    var eqHdrRow = eqSlotsEl ? eqSlotsEl.previousElementSibling : null;
    var inspEl = document.getElementById('gd-inspector-card');

    if (!document.getElementById('v100-char-stats-panel')) {
     var stPanel = document.createElement('div');
     stPanel.id = 'v100-char-stats-panel';
     stPanel.style.cssText = 'display:flex;flex-direction:column;gap:4px;margin-bottom:2px;';
     if (eqHdrRow && eqHdrRow.parentNode === gearPane) {
      gearPane.insertBefore(stPanel, eqHdrRow);
     } else {
      gearPane.insertBefore(stPanel, gearPane.firstChild);
     }
    }
    if (inspEl && eqHdrRow && eqHdrRow.parentNode === gearPane && !inspEl.__v100PinnedTop) {
     inspEl.__v100PinnedTop = true;
     gearPane.insertBefore(inspEl, eqHdrRow);
     if (!gd.__v100InspectScrollBound) {
      gd.__v100InspectScrollBound = true;
      gd.addEventListener('click', function (ev) {
       var rowHit = ev.target && ev.target.closest ? ev.target.closest('[data-inspectbag], [data-inspectid]') : null;
       if (rowHit && !(ev.target && ev.target.tagName === 'BUTTON')) {
        if (inspEl.scrollIntoView) {
         try { inspEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (_) {}
        }
       }
      });
     }
    }

    /* Quick Relic Codex Sticker-Book Card positioned neatly between Equipped Slots and Bag Tabs */
    if (!document.getElementById('v100-gear-codex-quickcard') && gearPane !== forgePane) {
     var qCodex = document.createElement('button');
     qCodex.type = 'button';
     qCodex.id = 'v100-gear-codex-quickcard';
     qCodex.className = 'v100-sg-card';
     qCodex.style.borderColor = '#c084fc';
     qCodex.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;">' +
       '<strong style="color:#f3e8ff;font-size:10.8px;">&#128214; Set Collection Book (Relic Codex)</strong>' +
       '<span id="v100-sg-shard-badge-gear" class="pill" style="color:#fde047;border-color:#facc15;font-size:9px;">75 Shards</span>' +
      '</div>' +
      '<div style="font-size:9.3px;color:#cbd5e1;line-height:1.32;"><strong>Deconstruct</strong> spare drops for <strong style="color:#7dd3fc;">+25 Shards</strong> &bull; <strong>Reconstruct</strong> any discovered set piece at your current level (<strong style="color:#86efac;">75 &rarr; 25 Shards</strong>).</div>';
     qCodex.addEventListener('click', function () { openAdventurerTomeChapter('CODEX'); });
     if (eqSlotsEl && eqSlotsEl.parentNode === gearPane) {
      gearPane.insertBefore(qCodex, eqSlotsEl.nextSibling);
     } else {
      gearPane.appendChild(qCodex);
     }
    }

   if (!document.getElementById('v100-visual-spend-get-wrap')) {
    var sgWrap = document.createElement('div');
    sgWrap.id = 'v100-visual-spend-get-wrap';
    sgWrap.style.cssText = 'display:flex;flex-direction:column;gap:6px;margin-top:4px;';
    sgWrap.innerHTML =
     '<button type="button" class="v100-sg-card" id="v100-card-open-codex" style="border-color:#c084fc;">' +
      '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;">' +
       '<strong style="color:#f3e8ff;font-size:11px;">&#128214; Set Collection Book (Relic Codex)</strong>' +
       '<span id="v100-sg-shard-badge" class="pill" style="color:#fde047;border-color:#facc15;font-size:9px;">75 Shards</span>' +
      '</div>' +
      '<div style="font-size:9.6px;color:#cbd5e1;line-height:1.35;"><strong>Deconstruct</strong> spare set drops for <strong style="color:#7dd3fc;">+25 Shards</strong> &bull; <strong>Re-Craft</strong> any discovered set piece at your current level (<strong style="color:#86efac;">75 Shards at 1/5 &rarr; 25 Shards at 5/5</strong>).</div>' +
     '</button>' +
     '<div class="v100-spend-get-grid">' +
      '<button type="button" class="v100-sg-card" id="v100-card-buy-meal">' +
       '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;">' +
        '<strong style="color:#fde047;font-size:10.5px;">&#127830; Hot Tavern Meal</strong>' +
        '<span class="pill" style="color:#fde047;font-size:9px;">Spend 150g</span>' +
       '</div>' +
       '<div style="font-size:9.4px;color:#86efac;font-weight:800;">YOU GET: +8% Attack, Healing &amp; Armor</div>' +
       '<div style="font-size:8.8px;color:#94a3b8;">Active across Dungeons &amp; Open World (30m)</div>' +
      '</button>' +
      '<button type="button" class="v100-sg-card" id="v100-card-buy-crate">' +
       '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;">' +
        '<strong style="color:#7dd3fc;font-size:10.5px;">&#9874; Forge Supply Crate</strong>' +
        '<span class="pill" style="color:#fde047;font-size:9px;">Spend 450g</span>' +
       '</div>' +
       '<div style="font-size:9.4px;color:#86efac;font-weight:800;">YOU GET: +12 Iron, +10 Wood, +6 Ash</div>' +
       '<div style="font-size:8.8px;color:#94a3b8;">Stockpiles Set-Forge &amp; Armor Tempering</div>' +
      '</button>' +
     '</div>';
    var resGrid = document.getElementById('gd-resource-tiles');
    if (resGrid && resGrid.parentNode) {
     resGrid.parentNode.insertBefore(sgWrap, resGrid.nextSibling);
    } else {
     forgePane.appendChild(sgWrap);
    }
    document.getElementById('v100-card-open-codex').addEventListener('click', openRelicCodexModal);
    document.getElementById('v100-card-buy-meal').addEventListener('click', function () {
     var mb = document.getElementById('gd-buy-meal-btn');
     if (mb) mb.click();
    });
    document.getElementById('v100-card-buy-crate').addEventListener('click', function () {
     var cb = document.getElementById('gd-buy-crate-btn');
     if (cb) cb.click();
    });
   }
  }

  /* Guard #boss-hp-pct against 20 Hz lfg_render_hud.js '100%' overwrite so 4-Mode HP Readout stays rock-solid! */
  var bossPctGuardEl = document.getElementById('boss-hp-pct');
  if (bossPctGuardEl && !bossPctGuardEl.__v100HpModeGuarded && typeof Node !== 'undefined' && Node.prototype) {
   var tDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
   if (tDesc && tDesc.set && tDesc.get) {
    bossPctGuardEl.__v100HpModeGuarded = true;
    try {
     Object.defineProperty(bossPctGuardEl, 'textContent', {
      configurable: true,
      get: function () { return tDesc.get.call(this); },
      set: function (val) {
       var s = String(val === undefined || val === null ? '' : val);
       if (/^\d+%$/.test(s)) {
        var wNow = resolveWorld();
        var sNow = resolveSaveStore();
        var mNow = (sNow && sNow.profile && sNow.profile.settings && sNow.profile.settings.vf6HpReadoutMode) || 'BOTH';
        if (wNow && mNow !== 'PCT_ONLY' && Array.isArray(wNow.enemies)) {
         var tid = wNow.hardLockedEnemyId || wNow.selectedUnitId;
         var tgt = wNow.enemies.find(function (e) { return e && e.hp > 0 && e.id === tid; }) ||
                   wNow.enemies.find(function (e) { return e && e.isBoss && e.hp > 0; });
         if (tgt) {
          tDesc.set.call(this, formatHpByMode(tgt.hp, tgt.maxHp, mNow));
          return;
         }
        }
       }
       tDesc.set.call(this, s);
      }
     });
    } catch (_) {}
   }
  }

  /* 4. Cloud Cross-Save Readiness Badge in #set-pane-cloud */
  var cloudPane = document.getElementById('set-pane-cloud');
  if (cloudPane && !document.getElementById('v100-cloud-readiness-pill')) {
   var cr = document.createElement('div');
   cr.id = 'v100-cloud-readiness-pill';
   cr.className = 'slot-row';
   cr.style.borderColor = '#4ade80';
   var tagVal = (p && p.rescueTag) || 'READY';
   cr.innerHTML =
    '<span style="font-size:10.5px;color:#bbf7d0;"><strong>LocalIndexedDB + LFG2Z Compression Verified</strong> &bull; Rescue Tag: <strong style="color:#fde047;">' + esc(tagVal) + '</strong></span>' +
    '<span class="pill" style="color:#4ade80;border-color:#4ade80;font-size:9px;">BACKUP HEALTHY</span>';
   cloudPane.insertBefore(cr, cloudPane.firstChild);
  }
 }

 function syncVf6HealthReadoutsStatsAndCards() {
  if (typeof document === 'undefined') return;
  ensureVf6SettingsAndVisualCards();

  var w = resolveWorld();
  var ss = resolveSaveStore();
  if (!w || !ss || !ss.profile) return;
  var p = ensureHybridProfileFields(ss);
  var hpMode = (p.settings && p.settings.vf6HpReadoutMode) || 'BOTH';
  var tmHpMode = (p.settings && p.settings.vf6TeammateHpMode) || 'BOTH';
  var allyOhMode = (p.settings && p.settings.vf6AllyOverheadMode) || 'BAR_PCT';

  /* 1. Sync 4-Mode Health Text across Left Party Cards, Top Target/Boss Crest & 3D Overhead Enemy Plates */
  if (Array.isArray(w.party)) {
   var pCards = document.querySelectorAll('#v100-clean-party-list .v100-party-card');
   for (var pi = 0; pi < pCards.length; pi++) {
    var cEl = pCards[pi];
    var pid = cEl.getAttribute('data-v100pid');
    var m = w.party.find(function (x) { return x && x.id === pid; });
    if (!m) continue;
    var grid = cEl.querySelector('.v100-party-grid');
    if (grid) {
     grid.style.gridTemplateColumns = hpMode === 'BOTH' ? '15px minmax(0, 1fr) auto' : '15px minmax(0, 1fr) auto';
     var spans = grid.querySelectorAll('span');
     var readoutSpan = spans.length > 0 ? spans[spans.length - 1] : null;
     if (readoutSpan) {
      var txt = formatHpByMode(m.hp, m.maxHp, m.isLocal ? hpMode : tmHpMode);
      if (readoutSpan.textContent !== txt) readoutSpan.textContent = txt;
     }
    }
   }
  }

  var bossHud = document.getElementById('boss-hud');
  var bossPctEl = document.getElementById('boss-hp-pct');
  if (bossHud && bossPctEl && bossHud.classList.contains('active') && Array.isArray(w.enemies)) {
   var tid = w.hardLockedEnemyId || w.selectedUnitId;
   var tgt = w.enemies.find(function (e) { return e && e.hp > 0 && e.id === tid; }) ||
             w.enemies.find(function (e) { return e && e.isBoss && e.hp > 0; });
   if (tgt) {
    var bTxt = formatHpByMode(tgt.hp, tgt.maxHp, hpMode);
    if (bossPctEl.textContent !== bTxt) bossPctEl.textContent = bTxt;
   }
  }

  var enPlates = document.querySelectorAll('#v100-enemy-plates-root .v100-enemy-plate');
  for (var ei = 0; ei < enPlates.length; ei++) {
   var pl = enPlates[ei];
   if (pl.style.display === 'none') continue;
   var eid = pl.dataset.eid;
   var enObj = (w.enemies || []).find(function (e) { return e && e.id === eid; });
   var pcSpan = pl.querySelector('.en-pct');
   if (enObj && pcSpan) {
    var eTxt = formatHpByMode(enObj.hp, enObj.maxHp, hpMode);
    if (pcSpan.textContent !== eTxt) pcSpan.textContent = eTxt;
   }
  }

  /* 2. Render Crisp 100%-Opacity Teammate Overhead Health Bars + Role Emblem SVGs (while 3D ally models stay 35% in combat!) */
  var legacyAllyLayer = document.getElementById('ally-overhead-layer');
  if (legacyAllyLayer) legacyAllyLayer.style.display = 'none';

  var T = root.THREE;
  var cam = hyState.camera;
  var OW = root.LFGOpenWorld;
  var usedAlly = 0;
  if (allyOhMode !== 'OFF' && T && cam && !isPregameOpen() && Array.isArray(w.party)) {
   var vProj = new T.Vector3();
   var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
   var lh = w.getLocalHero ? w.getLocalHero() : null;

   for (var ai = 0; ai < w.party.length; ai++) {
    var ally = w.party[ai];
    if (!ally || ally.isLocal || ally.hp <= 0 || usedAlly >= vf6Pool.allyBars.length) continue;
    var ax = ally._renderX !== undefined ? ally._renderX : (ally.x || 0);
    var az = ally._renderZ !== undefined ? ally._renderZ : (ally.z || 0);
    if (lh && Math.hypot(ax - (lh.x || 0), az - (lh.z || 0)) > 26.0) continue;
    var ay = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, ax, az) : 0;

    vProj.set(ax, ay + 2.12, az).project(cam);
    if (vProj.z < -1.0 || vProj.z > 1.0) continue;
    var sx = (vProj.x * 0.5 + 0.5) * root.innerWidth;
    var sy = (-vProj.y * 0.5 + 0.5) * root.innerHeight;
    if (sx < -50 || sx > root.innerWidth + 50 || sy < 14 || sy > root.innerHeight - 14) continue;

    var barEl = vf6Pool.allyBars[usedAlly++];
    barEl.dataset.pid = ally.id;
    barEl.style.display = 'block';
    barEl.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%)';

    var pctA = Math.max(0, Math.min(100, Math.round((ally.hp / Math.max(1, ally.maxHp)) * 100)));
    var icoEl = barEl.querySelector('.aoh-ico');
    var nmEl  = barEl.querySelector('.aoh-nm');
    var valEl = barEl.querySelector('.aoh-val');
    var flEl  = barEl.querySelector('.aoh-fill');
    var rTheme = VF6_ROLE_BAR_THEME[ally.classId] || VF6_ROLE_BAR_THEME.ironclad_vanguard;
    if (barEl.dataset.cls !== ally.classId) {
     barEl.dataset.cls = ally.classId;
     icoEl.innerHTML = rTheme.svg;
     barEl.style.borderColor = rTheme.border + 'bb';
     barEl.style.borderLeft = '3px solid ' + rTheme.border;
    }
    var shortNm = String(ally.name || 'Ally').split(' ')[0];
    if (nmEl.textContent !== shortNm) nmEl.textContent = shortNm;
    var showVal = (allyOhMode === 'BAR_ONLY' || tmHpMode === 'NONE') ? '' : formatHpByMode(ally.hp, ally.maxHp, tmHpMode);
    if (valEl.textContent !== showVal) valEl.textContent = showVal;
    flEl.style.width = pctA + '%';
    flEl.style.background = pctA <= 35 ? '#ef4444' : rTheme.grad;
   }
  }
  for (var ui = usedAlly; ui < vf6Pool.allyBars.length; ui++) {
   vf6Pool.allyBars[ui].style.display = 'none';
  }

  /* 3. Update Live Character Combat Stats Sheet in #gear-drawer & #skills-modal */
  var cid = p.activeClassId || 'ironclad_vanguard';
  var lhHero = w.getLocalHero ? w.getLocalHero() : null;
  var shardTxt = (p.relicShards || 0) + ' Shards';
  var shardBadge = document.getElementById('v100-sg-shard-badge');
  if (shardBadge) shardBadge.textContent = shardTxt;
  var shardBadgeG = document.getElementById('v100-sg-shard-badge-gear');
  if (shardBadgeG) shardBadgeG.textContent = shardTxt;
  var mealCard = document.getElementById('v100-card-buy-meal');
  var crateCard = document.getElementById('v100-card-buy-crate');
  if (mealCard) mealCard.style.opacity = ((Number(p.gold) || 0) >= 150) ? '1' : '0.55';
  if (crateCard) crateCard.style.opacity = ((Number(p.gold) || 0) >= 450) ? '1' : '0.55';

  var gdOpen = !!(document.getElementById('gear-drawer') && document.getElementById('gear-drawer').classList.contains('open'));
  var skOpen = !!(document.getElementById('skills-modal') && document.getElementById('skills-modal').classList.contains('active'));
  if ((gdOpen || skOpen) && lhHero) {
   var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
   var lv = Math.max(1, (cp && cp.level) || 1);
   var isMagRole = (cid === 'arcane_magus' || cid === 'sanctum_cleric');
   var isCleric  = (cid === 'sanctum_cleric');
   var rawPower  = Math.round(Number(lhHero.atk || lhHero.power) || 48);
   var rawArmor  = Math.round(Number(lhHero.def || lhHero.armor) || 80);
   var kFactor   = 340 + 22 * (lv - 1);
   var mitPct    = Math.min(82, Math.round((rawArmor / (rawArmor + kFactor)) * 100));
   var maxHpVal  = Math.round(Number(lhHero.maxHp) || 1200);
   var maxResVal = Math.round(Number(lhHero.maxResource) || 100);
   var resName   = isMagRole ? 'Max Magicka' : 'Max Stamina';
   var pwrLabel  = isCleric ? 'Healing Power' : (isMagRole ? 'Magic Power' : 'Physical Power');
   var abilLabel = isCleric ? 'Ability Heal Bonus' : 'Ability Dmg Bonus';

   /* STEP 9B FIX: Separate Naked Character Base Stats vs. Equipped Gear/Relic Bonuses -> Base (+Gear)! */
   var eqWpn = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
   var eqArm = (p.equippedArmor && p.equippedArmor[cid]) || {};
   var gearPwr = 0, gearDef = 0, gearHp = 0, gearRes = 0;
   if (eqWpn && eqWpn.weaponId !== 'bare_fists' && eqWpn.weaponArchetypeId !== 'bare_fists' && !eqWpn.isRagtag) {
    var wAtk = Number(eqWpn.atkBonus || eqWpn.atk || 0);
    var wBaseP = Number(eqWpn.basePower || 0);
    gearPwr += Math.round(wAtk > 0 ? wAtk : (wBaseP > 95 ? (wBaseP - 95) * 0.35 : 0));
    gearDef += Math.round(Number(eqWpn.defBonus || eqWpn.def || 0));
    gearHp  += Math.round(Number(eqWpn.hpBonus || eqWpn.hp || 0));
   }
   var armKeys = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
   for (var aki = 0; aki < armKeys.length; aki++) {
    var aIt = eqArm[armKeys[aki]];
    if (!aIt || aIt.isRagtag || aIt.rarity === 'RAGTAG_WORN') continue;
    gearPwr += Math.round(Number(aIt.atkBonus || aIt.atk || 0));
    gearDef += Math.round(Number(aIt.defBonus || aIt.def || 0));
    gearHp  += Math.round(Number(aIt.hpBonus || aIt.hp || 0));
    gearRes += Math.round(Number(aIt.resBonus || aIt.magickaBonus || aIt.staminaBonus || 0));
   }
   /* Clamp so Base is always >= 1 and Base + Gear === Total Stat */
   gearPwr = Math.max(0, Math.min(rawPower - 12, gearPwr));
   gearDef = Math.max(0, Math.min(rawArmor - 15, gearDef));
   gearHp  = Math.max(0, Math.min(maxHpVal - 400, gearHp));
   gearRes = Math.max(0, Math.min(maxResVal - 80, gearRes));
   var basePwr = rawPower - gearPwr;
   var baseDef = rawArmor - gearDef;
   var baseHp  = maxHpVal - gearHp;
   var baseRes = maxResVal - gearRes;

   var baseAbil  = Math.round(basePwr * 1.35 + baseRes * 0.25);
   var totalAbil = Math.round(rawPower * 1.35 + maxResVal * 0.25);
   var gearAbil  = Math.max(0, totalAbil - baseAbil);

   var fmtBaseGear = function (bVal, gVal, suffix) {
    var sfx = suffix || '';
    return bVal.toLocaleString() + (gVal > 0 ? (' <span style="color:#4ade80;font-weight:900;">(+' + gVal.toLocaleString() + ')</span>') : ' <span style="color:#64748b;">(+0)</span>') + sfx;
   };

   var xpSnap = (typeof ss.getFarmingXpProgress === 'function')
    ? ss.getFarmingXpProgress(cid)
    : (function () {
       var EngXp = root.LFGEngine;
       var cX = Math.max(0, Math.floor(Number(cp && cp.xp) || 0));
       var rX = (lv >= 50) ? cX : Math.max(100, Math.round(Number(EngXp && EngXp.xpRequiredForNextLevel ? EngXp.xpRequiredForNextLevel(lv) : 360)));
       return { level: lv, curXp: cX, reqXp: rX, pct: (lv >= 50 ? 100 : Math.max(0, Math.min(100, Math.round((cX / Math.max(1, rX)) * 100)))) };
      })();

   var xpBarHtml =
    '<div id="v100-xp-progress-banner" style="background:linear-gradient(90deg,rgba(46,16,101,0.72),rgba(24,16,48,0.92));border:1px solid rgba(192,132,252,0.58);border-radius:8px;padding:5px 8px;margin-bottom:3px;">' +
     '<div style="display:flex;justify-content:space-between;align-items:center;font-size:9.6px;font-weight:900;">' +
      '<span style="color:#f3e8ff;">HERO LEVEL ' + lv + (lv >= 50 ? ' (MAX SOVEREIGN)' : (' &rarr; LV.' + (lv + 1))) + '</span>' +
      '<span style="color:#fde047;">' + (lv >= 50 ? 'MAX LEVEL' : (xpSnap.curXp.toLocaleString() + ' / ' + xpSnap.reqXp.toLocaleString() + ' XP (' + xpSnap.pct + '%)')) + '</span>' +
     '</div>' +
     '<div style="width:100%;height:6px;background:rgba(9,8,20,0.88);border-radius:4px;overflow:hidden;margin-top:3px;border:1px solid rgba(192,132,252,0.32);">' +
      '<div style="height:100%;width:' + xpSnap.pct + '%;background:linear-gradient(90deg,#7e22ce,#c084fc,#fde047);"></div>' +
     '</div>' +
    '</div>';

   var statsHtml =
    xpBarHtml +
    '<div style="display:flex;justify-content:space-between;align-items:center;font-size:9.8px;font-weight:900;color:#7dd3fc;letter-spacing:0.35px;">' +
     '<span>CHARACTER STATS (LV.' + lv + ')</span>' +
     '<span style="font-size:8.6px;color:#86efac;font-weight:800;">Base (+Gear Bonus)</span>' +
    '</div>' +
    '<div class="v100-stats-sheet">' +
     '<div><div style="color:#94a3b8;font-size:8.5px;">' + pwrLabel + '</div><strong style="color:#fde047;font-size:10.4px;">' + fmtBaseGear(basePwr, gearPwr, isCleric ? ' (0 Dmg)' : '') + '</strong></div>' +
     '<div><div style="color:#94a3b8;font-size:8.5px;">' + abilLabel + '</div><strong style="color:#e9d5ff;font-size:10.4px;">+' + fmtBaseGear(baseAbil, gearAbil, '') + '</strong></div>' +
     '<div><div style="color:#94a3b8;font-size:8.5px;">Armor (' + mitPct + '% Mit)</div><strong style="color:#7dd3fc;font-size:10.4px;">' + fmtBaseGear(baseDef, gearDef, '') + '</strong></div>' +
     '<div><div style="color:#94a3b8;font-size:8.5px;">Max Health</div><strong style="color:#fecaca;font-size:10.4px;">' + fmtBaseGear(baseHp, gearHp, '') + '</strong></div>' +
     '<div><div style="color:#94a3b8;font-size:8.5px;">' + resName + '</div><strong style="color:' + (isMagRole ? '#93c5fd' : '#bbf7d0') + ';font-size:10.4px;">' + fmtBaseGear(baseRes, gearRes, '') + '</strong></div>' +
     '<div><div style="color:#94a3b8;font-size:8.5px;">Crit Chance</div><strong style="color:#86efac;font-size:10.4px;">' + Math.round(((lhHero.critChance || 0.12) * 100)) + '% Crit</strong></div>' +
    '</div>';

   var gdStats = document.getElementById('v100-char-stats-panel');
   if (gdStats && gdStats.dataset.sig !== statsHtml) {
    gdStats.dataset.sig = statsHtml;
    gdStats.innerHTML = statsHtml;
   }
   var skAttrBar = document.getElementById('ab-attributes-bar');
   if (skOpen && skAttrBar) {
    var skStats = document.getElementById('v100-sk-stats-mirror');
    if (!skStats) {
     skStats = document.createElement('div');
     skStats.id = 'v100-sk-stats-mirror';
     skAttrBar.parentNode.insertBefore(skStats, skAttrBar);
    }
    if (skStats.dataset.sig !== statsHtml) {
     skStats.dataset.sig = statsHtml;
     skStats.innerHTML = statsHtml;
    }
   }
  }

  /* 4. Self-Explanatory Daily Vanguard Charter Card & Grouped Buff/Debuff Legend inside #settings-modal */
  var setModal = document.getElementById('settings-modal');
  if (setModal && setModal.classList.contains('active')) {
   var charterEl = document.getElementById('daily-charter-card');
   if (charterEl) {
    var dc = p.dailyCharter || {};
    var beatsDone = Math.min(1, Number(dc.beatsCleared || (Object.keys(p.clearedDungeonBeats || {}).length)) || 0);
    var harvDone  = Math.min(2, Number(dc.nodesHarvested || p.aetherIronOre) || 0);
    var restedPct = Math.round(Number(p.restedXpPool || 0));
    var cSig = beatsDone + ':' + harvDone + ':' + restedPct;
    if (charterEl.dataset.v100CharterSig !== cSig) {
     charterEl.dataset.v100CharterSig = cSig;
     charterEl.style.flexDirection = 'column';
     charterEl.style.alignItems = 'stretch';
     charterEl.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;">' +
       '<strong style="color:#fde047;font-size:11.5px;">Daily Vanguard Charter &amp; Estate Rested Vigor</strong>' +
       '<span class="pill" style="color:#86efac;border-color:#4ade80;font-size:9px;">Rested XP Bonus: +25% (' + (restedPct > 0 ? restedPct + ' Pool' : 'Visit Estate Hearth') + ')</span>' +
      '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:6px;margin-top:4px;font-size:10px;">' +
       '<div style="background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.3);border-radius:7px;padding:6px 8px;">' +
        '<div style="color:#93c5fd;font-weight:900;margin-bottom:3px;">DAILY TASKS TO COMPLETE:</div>' +
        '<div>1. Clear 1 Dungeon Encounter Beat: <strong style="color:#fde047;">' + beatsDone + ' / 1</strong></div>' +
        '<div>2. Gather 2 Open-World Resource Nodes: <strong style="color:#5eead4;">' + harvDone + ' / 2</strong></div>' +
       '</div>' +
       '<div style="background:rgba(6,78,59,0.38);border:1px solid rgba(74,222,128,0.45);border-radius:7px;padding:6px 8px;">' +
        '<div style="color:#86efac;font-weight:900;margin-bottom:3px;">REWARDS YOU EARN:</div>' +
        '<div>&bull; <strong style="color:#fde047;">+1 First-Bell Amber</strong> (Rare Set-Forge Catalyst)</div>' +
        '<div>&bull; <strong style="color:#4ade80;">+1 Free Artisan Guild Tally</strong> (Redeem Free 3D Furniture)</div>' +
       '</div>' +
      '</div>';
    }
   }

   /* Group #modal-legend-list into Helpful Party Buffs vs. Harmful Combat Afflictions */
   var legList = document.getElementById('modal-legend-list');
   if (legList && legList.children.length > 1 && !legList.querySelector('.v100-leg-group-hdr')) {
    var items = Array.prototype.slice.call(legList.children);
    var helpful = [];
    var harmful = [];
    items.forEach(function (el) {
     var t = String(el.textContent || '').toLowerCase();
     if (/burn|bleed|chill|vuln|sunder|poison|stun|topple|afflict|curse|shock|slow|snare/.test(t) && !/ward|aegis|choir|shield|haste|regen|mend/.test(t)) {
      harmful.push(el);
     } else {
      helpful.push(el);
     }
    });
    legList.innerHTML = '';
    var mkHdr = function (txt, col) {
     var h = document.createElement('div');
     h.className = 'v100-leg-group-hdr';
     h.style.cssText = 'grid-column:1 / -1;padding:5px 9px;border-radius:7px;font-size:10.5px;font-weight:900;background:rgba(15,23,42,0.92);border-left:3.5px solid ' + col + ';color:' + col + ';margin-top:3px;';
     h.textContent = txt;
     return h;
    };
    legList.appendChild(mkHdr('HELPFUL PARTY BUFFS, BARRIERS & TANK MARKS (BOOSTS YOU & SQUAD)', '#4ade80'));
    helpful.forEach(function (el) { legList.appendChild(el); });
    legList.appendChild(mkHdr('HARMFUL COMBAT AFFLICTIONS & DEBUFFS (WHAT CAN HIT YOU OR ENEMIES)', '#f87171'));
    harmful.forEach(function (el) { legList.appendChild(el); });
   }
  }
 }

 root.LFGHybridEso = {
 version: '1.0.5-STEP9B',
 CLASS_HYBRID_SPECS: CLASS_HYBRID_SPECS,
 state: hyState,
 mintStatelessRoomHandoffToken: mintStatelessRoomHandoffToken,
 consumeStatelessRoomHandoffToken: consumeStatelessRoomHandoffToken,
 validatePreQueueLoadout: validatePreQueueLoadout,
 getTelemetryHealthSnapshot: getTelemetryHealthSnapshot,
 computeReconstructionShardCost: computeReconstructionShardCost,
 reconstructItemFromRelicCodex: reconstructItemFromRelicCodex,
 deconstructBagItemForRelicShards: deconstructBagItemForRelicShards,
 openHybridQueueModal: openHybridQueueModal,
 openRelicCodexModal: openRelicCodexModal,
  openAdventurerTomeChapter: openAdventurerTomeChapter,
  drinkBeltVigorPotion: drinkBeltVigorPotion
 };

 if (typeof document !== 'undefined') {
 if (document.readyState === 'loading') {
 root.addEventListener('DOMContentLoaded', function () {
 setTimeout(installHybridEsoArchitecture, 55);
 });
 } else {
 setTimeout(installHybridEsoArchitecture, 55);
 }
 }
})(typeof window !== 'undefined' ? window : globalThis);
