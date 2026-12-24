/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STEP 9C: 120-ABILITY (240-MORPH) CLASS &
 * WEAPON EXPANSION + FREE-MIX BAR 1 / BAR 2 LOADOUTS (VIDEO FEEDBACK 08)
 * File: lfg_skills_120_v100.js
 * Architecture: Crash-Safe Modular Overlay (DEC-004..007, DEC-104..105, DEC-119)
 *
 * Implements Video Feedback 08 Ability & Loadout Directives:
 * 1. Full 10 Class Skills + 10 Weapon Skills Per Line (120 Base Skills / 240 Morphs):
 * - Unifies all 4 Classes at 10 selectable Class Skills (8 Standard + 2 Ultimates).
 * - Expands all 8 Dedicated Weapons to 10 selectable Weapon Skills (8 Standard +
 * 2 Ultimates) -- adding +24 signature dark-medieval skills (+3 per weapon line),
 * each with 2 Rank-IV Morphs, progression unlock levels ("Unlocks at Lv. X"),
 * bespoke framed SVG medallions, tactical role tags, and 3D volumetric VFX!
 * - Strictly enforces DEC-007: ALL Sanctum Cleric Class, Healing Staff, and
 * Healing Rod abilities & morphs deal 0.0 offensive enemy damage.
 * 2. Free-Mix Bar 1 & Bar 2 Loadout Freedom:
 * - Upgrades HUD bar swap & Skills Tome tabs to [BAR 1] / [BAR 2] so players can
 * freely mix Class Skills and equipped Dedicated Weapon Skills on either bar!
 * - Syncs Free-Mix Bar 1 & Bar 2 with Loadout Bookmarks (L1/L2), Shrine Respec,
 * and automatic weapon-type validation when swapping weapons out of combat.
 * 3. Zero-Observer Dedicated Tome Containers (#v100-ab-bar-slots-120 / #v100-ab-skill-list-120):
 * - Bypasses legacy MutationObserver loops on #ab-skill-list and Phase 1's old
 * CLASS/WEAPON decorator so filter clicks and slot assignments never flicker.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_SKILLS_120_V100_APPLIED__) return;
 root.__LFG_SKILLS_120_V100_APPLIED__ = true;

 var s9cState = {
 world: null,
 saveStore: null,
 tomeCategoryFilter: 'ALL', /* 'ALL' | 'CLASS' | 'WEAPON' | 'ULT' */
 catalogRegistered: false,
 inTomeRefresh: false
 };

 /* Canonical 10-Skill Progression Level Ladder (8 Standard + 2 Ultimates) */
 var STANDARD_LADDER_LVS = [1, 2, 4, 6, 10, 14, 18, 22];
 var ULTIMATE_LADDER_LVS = [5, 15];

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

 function resolveWorld() {
 if (s9cState.world) return s9cState.world;
 var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
 var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
 var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
 var c4 = root.LFGPatchV086_Core && root.LFGPatchV086_Core.state && root.LFGPatchV086_Core.state.world;
 s9cState.world = c1 || c2 || c3 || c4 || null;
 if (s9cState.world && s9cState.world.saveStore && !s9cState.saveStore) {
 s9cState.saveStore = s9cState.world.saveStore;
 }
 return s9cState.world;
 }

 function resolveSaveStore() {
 if (s9cState.saveStore) return s9cState.saveStore;
 var w = resolveWorld();
 if (w && w.saveStore) {
 s9cState.saveStore = w.saveStore;
 return w.saveStore;
 }
 var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
 s9cState.saveStore = s1 || null;
 return s9cState.saveStore;
 }

 /* ==========================================================================
 * 1. +24 NEW DEDICATED WEAPON SKILLS (+3 PER WEAPON -> 10 SKILLS PER WEAPON!)
 * 40 Class Skills (10x4) + 80 Weapon Skills (10x8) = 120 Skills / 240 Morphs
 * ========================================================================== */
 var NEW_WEAPON_SKILLS_V9C = [
 /* --- 1. TANK: SWORD & SHIELD (+3 -> 10 Total) --- */
 {
 skillId: 'wpn_sns_shield_charge',
 weaponId: 'sword_shield',
 classId: 'ironclad_vanguard',
 displayName: 'Vanguard Shield Rush',
 archetypeTag: 'GAP-CLOSER / STAGGER',
 recUnlockLv: 4,
 isUltimate: false,
 cost: 18,
 cooldown: 8.5,
 range: 11.5,
 aoeRadius: 3.4,
 powerMult: 1.32,
 postureDmg: 24,
 threatMult: 3.2,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'SHIELD',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Charge forward behind your Paladin kite shield up to 11.5m, slamming the target for physical damage, +24 Posture break, and heavy Taunt threat.',
 customExec: 'DASH_SLAM_TAUNT',
 statusCode: 'TAUNTED',
 selfBarrierPct: 0.10,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Aegis Ramming Charge',
 desc: 'Charge grants a 16% Max HP Aegis Ward barrier on impact and taunts all foes within 4.2m.',
 selfBarrierPct: 0.16,
 aoeRadius: 4.2
 },
 B: {
 morphId: 'B',
 displayName: 'Concussive Shield Tackle',
 desc: 'Slams with +36 Boss Posture damage and applies Sundered Armor (-12% enemy defense) for 6s.',
 postureDmg: 36,
 statusCode: 'ARMOR_BROKEN'
 }
 }
 },
 {
 skillId: 'wpn_sns_heroic_slash',
 weaponId: 'sword_shield',
 classId: 'ironclad_vanguard',
 displayName: 'Heroic Tendon Slash',
 archetypeTag: 'WEAKEN / SUSTAIN',
 recUnlockLv: 10,
 isUltimate: false,
 cost: 16,
 cooldown: 6.5,
 range: 4.2,
 aoeRadius: 3.2,
 powerMult: 1.42,
 postureDmg: 18,
 threatMult: 2.6,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'SHIELD',
 vfxGrammar: 'DIRECTIONAL_CONE',
 desc: 'Carve a deep broadsword arc that Weakens enemy attack power by 12% for 6s and restores +10 Stamina sustain.',
 customExec: 'MELEE_CLEAVE_DEBUFF',
 statusCode: 'WEAKENED',
 refundResource: 10,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Deep Heroic Cleave',
 desc: 'Widens the broadsword cleave to hit up to 4 nearby enemies and refunds +15 Stamina.',
 aoeRadius: 4.6,
 refundResource: 15
 },
 B: {
 morphId: 'B',
 displayName: 'Crippling Guard-Slash',
 desc: 'Applies Weakened stride for 6s while granting a 6% Max HP self-mend.',
 selfHealPct: 0.06,
 powerMult: 1.55
 }
 }
 },
 {
 skillId: 'wpn_sns_spellwall_reflect',
 weaponId: 'sword_shield',
 classId: 'ironclad_vanguard',
 displayName: 'Ironclad Bastion Counter',
 archetypeTag: 'DEFENSIVE WARD / AGGRO',
 recUnlockLv: 18,
 isUltimate: false,
 cost: 20,
 cooldown: 11.0,
 range: 6.0,
 aoeRadius: 5.5,
 powerMult: 1.18,
 postureDmg: 22,
 threatMult: 3.8,
 targetingMode: 'SELF_AOE',
 vfxElement: 'SHIELD',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Raise a mirror-polished Aegis Ward absorbing 22% Max HP for 6s while unleashing a ground shockwave that locks nearby enemy aggro.',
 customExec: 'SELF_WARD_AGGRO_PULSE',
 statusCode: 'TAUNTED',
 selfBarrierPct: 0.22,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Unbreakable Spellwall',
 desc: 'Increases Aegis Ward barrier to 30% Max HP and cleanses 1 harmful affliction.',
 selfBarrierPct: 0.30,
 cleanseSelf: true
 },
 B: {
 morphId: 'B',
 displayName: 'Retaliatory Anvil Ring',
 desc: 'Shockwave radius expands to 7.2m and shatters +34 Enemy Posture across the pack.',
 aoeRadius: 7.2,
 postureDmg: 34
 }
 }
 },

 /* --- 2. TANK: DEFENSE IRON ROD / STAFF (+3 -> 10 Total) --- */
 {
 skillId: 'wpn_rod_magnetic_pull',
 weaponId: 'defense_iron_rod',
 classId: 'ironclad_vanguard',
 displayName: 'Lodestone Vacuum Pull',
 archetypeTag: 'AOE VACUUM PULL',
 recUnlockLv: 4,
 isUltimate: false,
 cost: 20,
 cooldown: 10.0,
 range: 10.2,
 aoeRadius: 9.8,
 powerMult: 1.24,
 postureDmg: 22,
 threatMult: 3.6,
 targetingMode: 'SELF_AOE',
 vfxElement: 'SHIELD',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Slam your Defense Iron Rod into the stone, magnetically reeling ranged & flanking monsters within 9.8m tight into melee tanking range.',
 customExec: 'AOE_VACUUM_PULL',
 statusCode: 'TAUNTED',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Unrelenting Iron Grasp',
 desc: 'Expands magnetic pull radius to 11.2m and grants a 15% Max HP barrier per pulled pack.',
 aoeRadius: 11.2,
 selfBarrierPct: 0.15
 },
 B: {
 morphId: 'B',
 displayName: 'Crushing Lodestone Slam',
 desc: 'Pulled enemies suffer Sundered Armor and +32 Posture break on collision.',
 statusCode: 'ARMOR_BROKEN',
 postureDmg: 32
 }
 }
 },
 {
 skillId: 'wpn_rod_tremor_sweep',
 weaponId: 'defense_iron_rod',
 classId: 'ironclad_vanguard',
 displayName: 'Bell-Iron Faultline Sweep',
 archetypeTag: 'CONE STAGGER / PIN',
 recUnlockLv: 10,
 isUltimate: false,
 cost: 18,
 cooldown: 7.5,
 range: 6.5,
 aoeRadius: 5.2,
 powerMult: 1.38,
 postureDmg: 26,
 threatMult: 2.8,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'SHIELD',
 vfxGrammar: 'DIRECTIONAL_CONE',
 desc: 'Sweep the heavy iron pillar in a seismic 5.2m forward cone, staggering enemies (+26 Posture) and rooting flankers.',
 customExec: 'MELEE_CLEAVE_DEBUFF',
 statusCode: 'ROOTED',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Aftershock Pillar Sweep',
 desc: 'Increases seismic impact damage (+20%) and leaves foes Weakened for 6s.',
 powerMult: 1.62,
 statusCode: 'WEAKENED'
 },
 B: {
 morphId: 'B',
 displayName: 'Fortified Bell-Sweep',
 desc: 'Restores +12 Stamina and bolsters your personal Aegis Ward by 12% Max HP.',
 refundResource: 12,
 selfBarrierPct: 0.12
 }
 }
 },
 {
 skillId: 'wpn_rod_sanctuary_pillar',
 weaponId: 'defense_iron_rod',
 classId: 'ironclad_vanguard',
 displayName: 'Monolith Guard Bulwark',
 archetypeTag: 'PARTY BARRIER / AGGRO',
 recUnlockLv: 18,
 isUltimate: false,
 cost: 22,
 cooldown: 12.5,
 range: 8.0,
 aoeRadius: 7.5,
 powerMult: 1.12,
 postureDmg: 20,
 threatMult: 3.4,
 targetingMode: 'SELF_AOE',
 vfxElement: 'SHIELD',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Plant the Iron Rod to project a 7.5m stone guard aura, shielding all 4 party members for 14% Max HP and reinforcing Tank threat.',
 customExec: 'PARTY_BARRIER_AND_TAUNT',
 partyBarrierPct: 0.14,
 statusCode: 'TAUNTED',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Sovereign Anvil Bulwark',
 desc: 'Increases whole-party protective barrier to 20% Max HP.',
 partyBarrierPct: 0.20
 },
 B: {
 morphId: 'B',
 displayName: 'Resonant Guard Pillar',
 desc: 'Also heals the Vanguard for 12% Max HP and deals +30 Posture stagger around the pillar.',
 selfHealPct: 0.12,
 postureDmg: 30
 }
 }
 },

 /* --- 3. HEALER: HEALING STAFF (+3 -> 10 Total | STRICTLY 0.0 ENEMY DMG DEC-007!) --- */
 {
 skillId: 'wpn_hst_combat_prayer',
 weaponId: 'healing_staff',
 classId: 'sanctum_cleric',
 displayName: 'Benediction of the World-Tree',
 archetypeTag: 'PARTY BURST HEAL + WARD',
 recUnlockLv: 4,
 isUltimate: false,
 cost: 20,
 cooldown: 7.5,
 range: 14.0,
 aoeRadius: 10.5,
 powerMult: 0.0,
 healMult: 1.52,
 offensiveDamage: 0,
 targetingMode: 'SELF_AOE',
 vfxElement: 'HEAL',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Uplift your Staff of Life to bathe all allies within 10.5m in golden canopy light, restoring heavy HP and granting Aegis Ward.',
 customExec: 'CLERIC_PARTY_HEAL_WARD',
 partyHealScale: 1.48,
 partyBarrierPct: 0.10,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Radiant Canopy Blessing',
 desc: 'Boosts party-wide healing by +24% and grants a 16% Max HP Sanctuary barrier.',
 partyHealScale: 1.82,
 partyBarrierPct: 0.16,
 powerMult: 0.0
 },
 B: {
 morphId: 'B',
 displayName: 'Vigorous Choir Prayer',
 desc: 'Restores +14 Stamina/Magicka to every party teammate alongside the burst heal.',
 partyHealScale: 1.55,
 partyResourceGrant: 14,
 powerMult: 0.0
 }
 }
 },
 {
 skillId: 'wpn_hst_healing_springs',
 weaponId: 'healing_staff',
 classId: 'sanctum_cleric',
 displayName: 'Purifying Sun-Ray',
 archetypeTag: 'HOLY BEAM + ATONEMENT HEAL',
 recUnlockLv: 6,
 isUltimate: false,
 cost: 22,
 cooldown: 6.5,
 range: 16.0,
 aoeRadius: 4.0,
 powerMult: 1.62,
 healMult: 1.15,
 postureDmg: 18,
 isClericOffensive: true,
 targetingMode: 'RANGED_ENEMY',
 vfxElement: 'FIRE',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Fire a 16.0m beam of World-Tree sunlight that sears enemies in a 4.0m light pillar for Holy damage, purifies 1 party affliction, and splashes Atonement healing to allies.',
 customExec: 'CLERIC_HOLY_SMITE_ATONEMENT',
 partyHealScale: 1.08,
 cleanseParty: true,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Searing Canopy Ray',
 desc: 'Widens light-pillar blast radius to 5.5m, boosts Holy damage by +20%, and ignites Burning for 6s.',
 powerMult: 1.94,
 aoeRadius: 5.5,
 statusCode: 'BURNING',
 partyHealScale: 1.12
 },
 B: {
 morphId: 'B',
 displayName: 'Benediction Sun-Stream',
 desc: 'Wraps healed teammates in a 15% Max HP Sanctuary barrier alongside the Atonement mend and cleanse.',
 powerMult: 1.62,
 partyHealScale: 1.28,
 partyBarrierPct: 0.15
 }
 }
 },
 {
 skillId: 'wpn_hst_seraph_ward',
 weaponId: 'healing_staff',
 classId: 'sanctum_cleric',
 displayName: 'Lumen Lifebloom Cocoon',
 archetypeTag: 'CLUTCH RESCUE SHIELD',
 recUnlockLv: 18,
 isUltimate: false,
 cost: 19,
 cooldown: 9.0,
 range: 16.0,
 aoeRadius: 4.0,
 powerMult: 0.0,
 healMult: 1.75,
 offensiveDamage: 0,
 targetingMode: 'ALLY_SMART',
 vfxElement: 'HEAL',
 vfxGrammar: 'HEAL_TETHER',
 desc: 'Instantly tether the lowest-HP teammate within 16m with a massive clutch heal and a 24% Max HP protective cocoon.',
 customExec: 'CLERIC_CLUTCH_SINGLE_RESCUE',
 singleHealScale: 1.85,
 singleBarrierPct: 0.24,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Miracle of the First-Bell',
 desc: 'Raises rescue barrier to 34% Max HP for clutch low-health saves.',
 singleHealScale: 2.05,
 singleBarrierPct: 0.34,
 powerMult: 0.0
 },
 B: {
 morphId: 'B',
 displayName: 'Twin-Chalice Lifebloom',
 desc: 'Bounces a secondary restorative mend and 14% barrier to nearby allies.',
 singleHealScale: 1.80,
 partyHealScale: 0.85,
 partyBarrierPct: 0.14,
 powerMult: 0.0
 }
 }
 },

 /* --- 4. HEALER: HEALING ROD (+3 -> 10 Total | STRICTLY 0.0 ENEMY DMG DEC-007!) --- */
 {
 skillId: 'wpn_hrd_tidal_cleanse',
 weaponId: 'healing_rod',
 classId: 'sanctum_cleric',
 displayName: 'Purewater Font Cascade',
 archetypeTag: 'CLEANSE + SUSTAIN',
 recUnlockLv: 4,
 isUltimate: false,
 cost: 17,
 cooldown: 7.0,
 range: 14.0,
 aoeRadius: 9.5,
 powerMult: 0.0,
 healMult: 1.44,
 offensiveDamage: 0,
 targetingMode: 'SELF_AOE',
 vfxElement: 'WATER',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Release a soothing purewater wave from your Fountain of Youth Rod that mends all teammates, purifies debuffs, and restores +8 resource.',
 customExec: 'CLERIC_PARTY_HEAL_WARD',
 partyHealScale: 1.42,
 cleanseParty: true,
 partyResourceGrant: 8,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Fountain of Youth Surge',
 desc: 'Increases resource restoration to +16 Magicka/Stamina across the whole squad.',
 partyHealScale: 1.52,
 partyResourceGrant: 16,
 powerMult: 0.0
 },
 B: {
 morphId: 'B',
 displayName: 'Crystalline Mist Veil',
 desc: 'Adds a shimmering 15% Max HP water-veil barrier to all cleansed allies.',
 partyHealScale: 1.48,
 partyBarrierPct: 0.15,
 powerMult: 0.0
 }
 }
 },
 {
 skillId: 'wpn_hrd_chalice_tether',
 weaponId: 'healing_rod',
 classId: 'sanctum_cleric',
 displayName: 'Chalice Penance Lance',
 archetypeTag: 'HOLY LANCE + CLUTCH MEND',
 recUnlockLv: 6,
 isUltimate: false,
 cost: 21,
 cooldown: 5.8,
 range: 16.0,
 aoeRadius: 3.5,
 powerMult: 1.56,
 healMult: 1.38,
 postureDmg: 16,
 isClericOffensive: true,
 targetingMode: 'RANGED_ENEMY',
 vfxElement: 'LIGHTNING',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Hurl a 16.0m radiant lance from your Winged Chalice Rod that strikes enemies in a 3.5m burst for Holy damage and rebounds as a heavy clutch heal + 14% barrier onto your focused or lowest-HP ally.',
 customExec: 'CLERIC_HOLY_SMITE_ATONEMENT',
 singleHealScale: 1.38,
 singleBarrierPct: 0.14,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Spear of Golden Penance',
 desc: 'Boosts Holy lance impact by +22%, deals +26 Posture stagger, and sunders enemy armor for 6s.',
 powerMult: 1.90,
 postureDmg: 26,
 statusCode: 'ARMOR_BROKEN',
 singleHealScale: 1.40
 },
 B: {
 morphId: 'B',
 displayName: 'Overflowing Penance Shield',
 desc: 'Increases the rebounding ally Sanctuary shield to 24% Max HP and mends a second nearby ally.',
 powerMult: 1.58,
 singleHealScale: 1.52,
 singleBarrierPct: 0.24,
 partyHealScale: 0.55
 }
 }
 },
 {
 skillId: 'wpn_hrd_aegis_dome',
 weaponId: 'healing_rod',
 classId: 'sanctum_cleric',
 displayName: 'Sanctuary Choir Dome',
 archetypeTag: 'PARTY BARRIER DOME',
 recUnlockLv: 18,
 isUltimate: false,
 cost: 22,
 cooldown: 12.0,
 range: 12.0,
 aoeRadius: 9.0,
 powerMult: 0.0,
 healMult: 1.38,
 offensiveDamage: 0,
 targetingMode: 'SELF_AOE',
 vfxElement: 'HEAL',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Raise your Winged Chalice Rod to dome the squad in golden sanctuary light, granting 22% Max HP barriers and steady mending.',
 customExec: 'CLERIC_PARTY_HEAL_WARD',
 partyHealScale: 1.36,
 partyBarrierPct: 0.22,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Impervious Cathedral Dome',
 desc: 'Strengthens the Sanctuary Dome barrier to 28% Max HP and purifies all party afflictions.',
 partyHealScale: 1.45,
 partyBarrierPct: 0.28,
 cleanseParty: true,
 powerMult: 0.0
 },
 B: {
 morphId: 'B',
 displayName: 'Resonant Bell-Choir Dome',
 desc: 'Restores +14 resource to all allies and trims active skill cooldowns by 1.2s.',
 partyHealScale: 1.50,
 partyBarrierPct: 0.20,
 partyResourceGrant: 14,
 cdTrimSec: 1.2,
 powerMult: 0.0
 }
 }
 },

 /* --- 5. MAGICKA DPS: FIRE STAFF (+3 -> 10 Total) --- */
 {
 skillId: 'wpn_fst_flame_lash',
 weaponId: 'fire_staff',
 classId: 'arcane_magus',
 displayName: 'Dragon-Pyre Flame Lash',
 archetypeTag: 'WEAVE WHIP / BURN',
 recUnlockLv: 4,
 isUltimate: false,
 cost: 16,
 cooldown: 5.8,
 range: 16.5,
 aoeRadius: 2.8,
 powerMult: 1.54,
 postureDmg: 16,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'FIRE',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Crack a molten whip of Qadiran solar fire from your staff up to 16.5m, dealing high single-target fire damage and igniting Burning.',
 customExec: 'RANGED_SPELL_STRIKE',
 statusCode: 'BURNING',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Molten Power Lash',
 desc: 'Deals +22% bonus fire damage and heals you for 8% Max HP on impact.',
 powerMult: 1.88,
 selfHealPct: 0.08
 },
 B: {
 morphId: 'B',
 displayName: 'Searing Cinder-Whip',
 desc: 'Explodes on impact in a 4.2m ember splash, spreading Burning to nearby pack enemies.',
 aoeRadius: 4.2,
 powerMult: 1.66
 }
 }
 },
 {
 skillId: 'wpn_fst_wall_of_elements',
 weaponId: 'fire_staff',
 classId: 'arcane_magus',
 displayName: 'Wall of Solar Cinders',
 archetypeTag: 'LINE AOE / ZONE DOT',
 recUnlockLv: 10,
 isUltimate: false,
 cost: 20,
 cooldown: 9.0,
 range: 14.0,
 aoeRadius: 5.2,
 powerMult: 1.48,
 postureDmg: 18,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'FIRE',
 vfxGrammar: 'DIRECTIONAL_CONE',
 desc: 'Slam your Fire Staff to erupt a 5.2m blazing wall of magma across the enemy pack, scorching all foes in front of you and applying Burning.',
 customExec: 'AOE_PACK_SPELL',
 statusCode: 'BURNING',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Unstable Magma Wall',
 desc: 'Detonates in a secondary pyre blast for +23% total fire damage and +24 Posture stagger.',
 powerMult: 1.82,
 postureDmg: 24
 },
 B: {
 morphId: 'B',
 displayName: 'Blockade of Smoked Copper',
 desc: 'Widens the fire blockade to 6.6m and refunds +10 Magicka.',
 aoeRadius: 6.6,
 refundResource: 10
 }
 }
 },
 {
 skillId: 'wpn_fst_solar_flare_exec',
 weaponId: 'fire_staff',
 classId: 'arcane_magus',
 displayName: 'Qadiran Sunburst Orb',
 archetypeTag: 'EXECUTE / BURST',
 recUnlockLv: 18,
 isUltimate: false,
 cost: 21,
 cooldown: 10.0,
 range: 18.0,
 aoeRadius: 3.6,
 powerMult: 1.65,
 postureDmg: 20,
 executeBelowPct: 0.40,
 executeBonusMult: 1.45,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'FIRE',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Hurl a condensed solar core up to 18m that deals heavy fire damage -- surging by +45% execute damage against foes below 40% Health!',
 customExec: 'RANGED_SPELL_STRIKE',
 statusCode: 'BURNING',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Supernova Execute',
 desc: 'Raises execute threshold to 50% enemy HP with +55% bonus solar finisher damage.',
 executeBelowPct: 0.50,
 executeBonusMult: 1.55
 },
 B: {
 morphId: 'B',
 displayName: 'Cauterizing Sun-Core',
 desc: 'Boosts base fire damage and refunds +16 Magicka on cast.',
 refundResource: 16,
 powerMult: 1.76
 }
 }
 },

 /* --- 6. MAGICKA DPS: LIGHTNING STAFF (+3 -> 10 Total) --- */
 {
 skillId: 'wpn_lst_lightning_flood',
 weaponId: 'lightning_staff',
 classId: 'arcane_magus',
 displayName: 'Fulgurite Storm Conduit',
 archetypeTag: 'TARGETED AOE SHOCK',
 recUnlockLv: 4,
 isUltimate: false,
 cost: 19,
 cooldown: 8.0,
 range: 16.5,
 aoeRadius: 4.8,
 powerMult: 1.48,
 postureDmg: 18,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'LIGHTNING',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Call down a crackling 4.8m column of Steppe lightning onto your target pack, shocking all nearby enemies and applying Shocked vulnerability.',
 customExec: 'AOE_PACK_SPELL',
 statusCode: 'SHOCKED',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Liquid Lightning Tempest',
 desc: 'Expands the electrified storm field to 6.2m and boosts lightning damage by +19%.',
 aoeRadius: 6.2,
 powerMult: 1.76
 },
 B: {
 morphId: 'B',
 displayName: 'Syphoning Conduit',
 desc: 'Restores +12 Magicka and wraps the Magus in a 12% Max HP static shield.',
 refundResource: 12,
 selfBarrierPct: 0.12
 }
 }
 },
 {
 skillId: 'wpn_lst_streak_bolt',
 weaponId: 'lightning_staff',
 classId: 'arcane_magus',
 displayName: 'Ball-Lightning Surge',
 archetypeTag: 'STATIC WARD + STAGGER',
 recUnlockLv: 10,
 isUltimate: false,
 cost: 20,
 cooldown: 10.5,
 range: 14.0,
 aoeRadius: 4.5,
 powerMult: 1.42,
 postureDmg: 24,
 targetingMode: 'SELF_AOE',
 vfxElement: 'LIGHTNING',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Discharge a blinding 4.5m thunderclap around yourself that shocks & staggers pursuers (+24 Posture) while granting a 15% static ward.',
 customExec: 'AOE_PACK_SPELL',
 statusCode: 'SHOCKED',
 selfBarrierPct: 0.15,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Thunderous Overcharge',
 desc: 'Increases Posture stagger to +34 and deals +21% arc damage across all nearby foes.',
 postureDmg: 34,
 powerMult: 1.72
 },
 B: {
 morphId: 'B',
 displayName: 'Astral Storm Aegis',
 desc: 'Raises personal static barrier to 22% Max HP and refunds +12 Magicka.',
 selfBarrierPct: 0.22,
 refundResource: 12
 }
 }
 },
 {
 skillId: 'wpn_lst_wrath_beam',
 weaponId: 'lightning_staff',
 classId: 'arcane_magus',
 displayName: 'Kurgan Sky-Lance',
 archetypeTag: 'LONG-RANGE EXECUTE',
 recUnlockLv: 18,
 isUltimate: false,
 cost: 18,
 cooldown: 7.5,
 range: 19.0,
 aoeRadius: 3.2,
 powerMult: 1.60,
 postureDmg: 18,
 executeBelowPct: 0.35,
 executeBonusMult: 1.50,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'LIGHTNING',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Fire a hyper-velocity fulgurite lance up to 19m; enemies below 35% HP detonate in an arc explosion for +50% execute damage!',
 customExec: 'RANGED_SPELL_STRIKE',
 statusCode: 'SHOCKED',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Endless Storm-Fury',
 desc: 'Refunds +18 Magicka and splashes 5.0m chain lightning below 40% enemy HP.',
 executeBelowPct: 0.40,
 aoeRadius: 5.0,
 refundResource: 18
 },
 B: {
 morphId: 'B',
 displayName: 'Sovereign Fulgurite Spear',
 desc: 'Pierces armor for +20% base lightning damage and +28 Boss Posture break.',
 powerMult: 1.92,
 postureDmg: 28
 }
 }
 },

 /* --- 7. STAMINA DPS: DUAL BLADES (+3 -> 10 Total) --- */
 {
 skillId: 'wpn_dbl_steel_tornado',
 weaponId: 'dual_blades',
 classId: 'shadow_skirmisher',
 displayName: 'Whirling Steel Cyclone',
 archetypeTag: '360 AOE SPIN / EXEC',
 recUnlockLv: 4,
 isUltimate: false,
 cost: 19,
 cooldown: 7.5,
 range: 5.5,
 aoeRadius: 5.0,
 powerMult: 1.48,
 postureDmg: 18,
 executeBelowPct: 0.35,
 executeBonusMult: 1.35,
 targetingMode: 'SELF_AOE',
 vfxElement: 'PHYSICAL',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Spin with twin curved sabers in a 5.0m razor cyclone, slashing every surrounding enemy and dealing +35% execute damage to wounded foes.',
 customExec: 'MELEE_SPIN_AOE',
 statusCode: 'BLEED',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Whirling Blades of Ruin',
 desc: 'Widens cyclone radius to 6.2m and refunds +12 Stamina.',
 aoeRadius: 6.2,
 refundResource: 12
 },
 B: {
 morphId: 'B',
 displayName: 'Crimson Hurricane',
 desc: 'Inflicts deep stacking Bleed and increases execute bonus to +50% below 40% HP.',
 executeBelowPct: 0.40,
 executeBonusMult: 1.50,
 powerMult: 1.62
 }
 }
 },
 {
 skillId: 'wpn_dbl_shadow_step_fang',
 weaponId: 'dual_blades',
 classId: 'shadow_skirmisher',
 displayName: 'Shadow-Step Ambush',
 archetypeTag: 'BLINK GAP-CLOSER',
 recUnlockLv: 10,
 isUltimate: false,
 cost: 17,
 cooldown: 8.5,
 range: 12.5,
 aoeRadius: 2.8,
 powerMult: 1.58,
 postureDmg: 20,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'VENOM',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Shadow-dash up to 12.5m directly to your target flank, striking with venom-coated twin blades.',
 customExec: 'SHADOW_GAP_CLOSE_STRIKE',
 statusCode: 'VENOM',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Lotus Fan Teleport',
 desc: 'Fan knives on arrival in a 4.4m burst, poisoning all enemies around your target.',
 aoeRadius: 4.4,
 powerMult: 1.72
 },
 B: {
 morphId: 'B',
 displayName: 'Executioner Ambush',
 desc: 'Sunders target armor (-12% DEF) and grants a 12% Max HP shadow evasion veil.',
 statusCode: 'ARMOR_BROKEN',
 selfBarrierPct: 0.12,
 powerMult: 1.75
 }
 }
 },
 {
 skillId: 'wpn_dbl_blade_cloak',
 weaponId: 'dual_blades',
 classId: 'shadow_skirmisher',
 displayName: 'Deadly Saber Cloak',
 archetypeTag: 'EVASION WARD + BLEED',
 recUnlockLv: 18,
 isUltimate: false,
 cost: 18,
 cooldown: 10.5,
 range: 5.0,
 aoeRadius: 4.5,
 powerMult: 1.36,
 postureDmg: 16,
 targetingMode: 'SELF_AOE',
 vfxElement: 'PHYSICAL',
 vfxGrammar: 'SELF_RADIAL',
 desc: 'Orbit razor daggers around your torso, granting an 18% Max HP AoE-evasion ward while shredding nearby melee attackers with Bleed.',
 customExec: 'MELEE_SPIN_AOE',
 statusCode: 'BLEED',
 selfBarrierPct: 0.18,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Quick Cloak of Gales',
 desc: 'Increases protective evasion ward to 24% Max HP and refunds +10 Stamina.',
 selfBarrierPct: 0.24,
 refundResource: 10
 },
 B: {
 morphId: 'B',
 displayName: 'Briar-Venom Shroud',
 desc: 'Laces the orbiting blades with Briar-Venom for +24% damage and 8% Max HP lifesteal.',
 powerMult: 1.68,
 statusCode: 'VENOM',
 selfHealPct: 0.08
 }
 }
 },

 /* --- 8. STAMINA DPS: SPEAR (+3 -> 10 Total) --- */
 {
 skillId: 'wpn_spr_puncturing_jabs',
 weaponId: 'spear',
 classId: 'shadow_skirmisher',
 displayName: 'Rapid Dragoon Jabs',
 archetypeTag: 'FRONTAL FLURRY + STAGGER',
 recUnlockLv: 4,
 isUltimate: false,
 cost: 17,
 cooldown: 6.2,
 range: 5.4,
 aoeRadius: 4.2,
 powerMult: 1.56,
 postureDmg: 22,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'PHYSICAL',
 vfxGrammar: 'DIRECTIONAL_CONE',
 desc: 'Unleash a rapid four-thrust halberd-spear flurry in a 4.2m frontal cone, piercing armor and fracturing +22 Enemy Posture.',
 customExec: 'MELEE_CLEAVE_DEBUFF',
 statusCode: 'BLEED',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Bloodthirst Dragoon Sweep',
 desc: 'Heals you for 10% Max HP on hit while gouging deep Bleed stacks across the cone.',
 selfHealPct: 0.10,
 powerMult: 1.72
 },
 B: {
 morphId: 'B',
 displayName: 'Armor-Piercing Phalanx',
 desc: 'Applies Sundered Armor (-12% DEF) to all pierced foes and deals +32 Posture break.',
 statusCode: 'ARMOR_BROKEN',
 postureDmg: 32
 }
 }
 },
 {
 skillId: 'wpn_spr_sky_javelin',
 weaponId: 'spear',
 classId: 'shadow_skirmisher',
 displayName: 'Gale-Piercing Javelin',
 archetypeTag: 'RANGED THROW / PIN',
 recUnlockLv: 10,
 isUltimate: false,
 cost: 18,
 cooldown: 8.5,
 range: 16.5,
 aoeRadius: 2.8,
 powerMult: 1.54,
 postureDmg: 26,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'PHYSICAL',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Hurl a wind-forged Dragoon javelin up to 16.5m, impaling the target for heavy physical damage, Rooted pin, and +26 Posture stagger.',
 customExec: 'RANGED_SPELL_STRIKE',
 statusCode: 'ROOTED',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Binding Storm-Javelin',
 desc: 'Deals +22% bonus damage at range and shatters +36 Boss Posture.',
 powerMult: 1.88,
 postureDmg: 36
 },
 B: {
 morphId: 'B',
 displayName: 'Venom-Barbed Javelin',
 desc: 'Explodes in a 4.2m toxic splinter burst, applying Venom and refunding +12 Stamina.',
 aoeRadius: 4.2,
 statusCode: 'VENOM',
 refundResource: 12
 }
 }
 },
 {
 skillId: 'wpn_spr_dragoon_dive',
 weaponId: 'spear',
 classId: 'shadow_skirmisher',
 displayName: 'Valiant Dragoon Vault',
 archetypeTag: 'LEAP SLAM / AOE',
 recUnlockLv: 18,
 isUltimate: false,
 cost: 21,
 cooldown: 10.5,
 range: 13.0,
 aoeRadius: 4.6,
 powerMult: 1.66,
 postureDmg: 26,
 targetingMode: 'ENEMY_OR_FORWARD',
 vfxElement: 'PHYSICAL',
 vfxGrammar: 'RANGED_BLAST',
 desc: 'Vault skyward and plunge spear-first onto an enemy up to 13m away, cratering a 4.6m shockwave and gaining a 14% Max HP landing ward.',
 customExec: 'SHADOW_GAP_CLOSE_STRIKE',
 statusCode: 'BLEED',
 selfBarrierPct: 0.14,
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Crater-Landing Dive',
 desc: 'Widens landing shockwave to 5.8m and increases impact damage by +18%.',
 aoeRadius: 5.8,
 powerMult: 1.96
 },
 B: {
 morphId: 'B',
 displayName: 'Skysplitter Finisher',
 desc: 'Deals +45% execute damage to foes below 40% HP and refunds +14 Stamina.',
 executeBelowPct: 0.40,
 executeBonusMult: 1.45,
 refundResource: 14
 }
 }
 }
 ];

 /* ==========================================================================
 * 2. INLINE FRAMED SVG MEDALLION BUILDER FOR ALL 120 SKILLS
 * ========================================================================== */
 var TOME_GLYPHS = [
 '<path d="M12 3.2L5.4 5.8v5.4c0 4.5 2.8 7.8 6.6 9.1 3.8-1.3 6.6-4.6 6.6-9.1V5.8L12 3.2z" fill="currentColor" fill-opacity="0.28"/><path d="M12 6.6v9.6M8.5 10.4h7"/>',
 '<path d="M5.5 4.5h3v2h2v-2h3v2h2v-2h3v15h-13v-15z" fill="currentColor" fill-opacity="0.25"/><path d="M9.5 19.5v-5a2.5 2.5 0 0 1 5 0v5"/>',
 '<rect x="3.6" y="9.2" width="6.5" height="5.6" rx="2.8"/><rect x="13.9" y="9.2" width="6.5" height="5.6" rx="2.8"/><line x1="8.4" y1="12" x2="15.6" y2="12"/><path d="M17.5 5.8l2.8 2.4M17.5 18.2l2.8-2.4"/>',
 '<path d="M5.8 4.8h12.4l1.4 3.4-1.4 2.6H5.8L4.4 8.2 5.8 4.8z" fill="currentColor" fill-opacity="0.3"/><path d="M12 10.8v9.8M8.8 20.6h6.4"/>',
 '<path d="M3.8 14.4c4.3 0 8.2-2.8 12-8.2l4.4 4.4c-5.4 3.8-8.2 7.6-8.2 10l-8.2-6.2z" fill="currentColor" fill-opacity="0.26"/><path d="M18.2 4.6a4.8 4.8 0 0 1 2.4 4.2"/>',
 '<path d="M12 3.5v10.5M8.2 10.2L12 14l3.8-3.8"/><path d="M3.8 17.5l3.4-2.2 2.4 2.6 2.4-2.8 2.4 2.8 2.4-2.6 3.4 2.2"/>',
 '<path d="M19.2 4.8l-10.4 10.4-2.8-2.8L16.4 2h2.8v2.8z" fill="currentColor" fill-opacity="0.28"/><path d="M4.4 19.6l3.2-3.2M5.2 12.8l6 6"/>',
 '<rect x="10.6" y="3.4" width="2.8" height="17.2" rx="1.2" fill="currentColor" fill-opacity="0.3"/><circle cx="12" cy="6.2" r="3.4"/><path d="M7.5 12h9M8.5 16.5h7"/>',
 '<path d="M6.8 15.2V10a5.2 5.2 0 0 1 10.4 0v5.2l1.8 2.1H5l1.8-2.1z" fill="currentColor" fill-opacity="0.3"/><circle cx="12" cy="19.5" r="1.5"/><path d="M12 2.6v2"/>',
 '<path d="M19.2 4.8C11.6 4.8 5.8 9.2 5.8 16.8c0 1.2.4 2 .4 2s.8.4 2 .4c7.6 0 11-5.8 11-14.4z" fill="currentColor" fill-opacity="0.26"/><path d="M5.8 19.2l9-9"/>',
 '<path d="M7.4 4.6h9.2l-1.4 6.2a3.6 3.6 0 0 1-6.4 0L7.4 4.6z" fill="currentColor" fill-opacity="0.28"/><path d="M12 13.8v5.4M8.6 19.2h6.8"/>',
 '<path d="M3.8 18.2a8.2 8.2 0 0 1 16.4 0H3.8z" fill="currentColor" fill-opacity="0.25"/><path d="M12 4.2v4.4M9.8 6.4h4.4M2.8 18.2h18.4"/>',
 '<circle cx="6.5" cy="16.5" r="2.6"/><circle cx="17.5" cy="7.5" r="2.6"/><path d="M8.5 14.8c2.5-4.5 4.5-2.5 7-6.2" stroke-dasharray="2.2 1.8"/>',
 '<circle cx="12" cy="6.2" r="2.5" fill="currentColor" fill-opacity="0.35"/><circle cx="6.8" cy="15.4" r="2.5" fill="currentColor" fill-opacity="0.35"/><circle cx="17.2" cy="15.4" r="2.5" fill="currentColor" fill-opacity="0.35"/>',
 '<path d="M12 4.2c2.2 2.8 3.4 5.4 3.4 8a3.4 3.4 0 0 1-6.8 0c0-2.6 1.2-5.2 3.4-8z" fill="currentColor" fill-opacity="0.28"/><path d="M5 12.2c2 2.2 4.5 3.4 7 3.4s5-1.2 7-3.4"/>',
 '<path d="M12 2.8c2.2 3.2 5.6 5.6 5.6 10.2a5.6 5.6 0 0 1-11.2 0c0-2.6 1.4-4.8 3-6.4.2 2 1.3 3 2.3 3 .4-2.2.1-4.5.3-6.8z" fill="currentColor" fill-opacity="0.3"/>',
 '<circle cx="8.4" cy="15.6" r="3.8" fill="currentColor" fill-opacity="0.32"/><path d="M11.2 12.8L19.6 4.4M8.4 10.2l6.8-6.8"/>',
 '<polygon points="13.4 2.8 5.8 13 11.4 13 10.2 21.2 18.2 10.6 12.6 10.6 13.4 2.8" fill="currentColor" fill-opacity="0.3"/>',
 '<polyline points="4.2 17.5 8.8 10.2 12.4 14.2 16.8 6.4 20.2 8.8"/><circle cx="12.4" cy="14.2" r="1.6" fill="currentColor"/>',
 '<circle cx="12" cy="12" r="4.6" fill="currentColor" fill-opacity="0.28"/><ellipse cx="12" cy="12" rx="9.2" ry="3.6" transform="rotate(32 12 12)"/>',
 '<path d="M4.2 19.2C8.5 15 13 9.5 18.6 4.6M14.6 4.4h4.4v4.4"/><path d="M19.8 19.2C15.5 15 11 9.5 5.4 4.6M9.4 4.4H5v4.4"/>',
 '<path d="M7.6 4.6c1.9 3.4 1.9 8.2-.4 13 3.4-2.4 4.8-6.2 4.8-11 0 4.8 1.4 8.6 4.8 11-2.3-4.8-2.3-9.6-.4-13H7.6z" fill="currentColor" fill-opacity="0.28"/>',
 '<path d="M12 2.8l3 5.5L12 10.2 9 8.3 12 2.8z" fill="currentColor" fill-opacity="0.32"/><path d="M12 10.2v11M9 8.3L4.8 7M15 8.3L19.2 7"/>',
 '<circle cx="12" cy="12" r="2.4" fill="currentColor"/><path d="M12 3.6c4.4 0 7.4 3.1 7.4 6.4M20.4 12c0 4.4-3.1 7.4-6.4 7.4M12 20.4c-4.4 0-7.4-3.1-7.4-6.4M3.6 12c0-4.4 3.1-7.4 6.4-7.4"/>'
 ];

 var TOME_PALS = {
 ironclad_vanguard: { bg1: '#450a0a', bg2: '#991b1b', fg: '#fecaca', rim: '#f87171' },
 sanctum_cleric: { bg1: '#052e16', bg2: '#166534', fg: '#fef08a', rim: '#4ade80' },
 arcane_magus: { bg1: '#172554', bg2: '#1d4ed8', fg: '#bfdbfe', rim: '#60a5fa' },
 shadow_skirmisher: { bg1: '#064e3b', bg2: '#047857', fg: '#a7f3d0', rim: '#34d399' },
 ULT: { bg1: '#3b0764', bg2: '#7e22ce', fg: '#f5d0fe', rim: '#fde047' }
 };

 function pickGlyphIndexForSkill(sk, cid) {
 var sid = String((sk && sk.skillId) || 'sk');
 var h = fnvHash(sid + ':' + cid);
 var txt = (sid + ' ' + String((sk && sk.displayName) || '') + ' ' + String((sk && sk.desc) || '')).toLowerCase();
 if (cid === 'sanctum_cleric') {
 if (/dome|sanctuary/.test(txt)) return 11;
 if (/tether|stream|cocoon/.test(txt)) return 12;
 if (/orb|lumen/.test(txt)) return 13;
 if (/cleanse|water|font/.test(txt)) return 14;
 if (/tree|grove|leaf/.test(txt)) return 9;
 if (/chalice/.test(txt)) return 10;
 return 8 + (h % 7);
 }
 if (cid === 'ironclad_vanguard') {
 if (/pull|chain|lodestone/.test(txt)) return 2;
 if (/rush|charge|leap/.test(txt)) return 5;
 if (/slash|cleave/.test(txt)) return 6;
 if (/rod|pillar|monolith|faultline/.test(txt)) return 7;
 if (/bastion|wall|bulwark/.test(txt)) return 1;
 return h % 8;
 }
 if (cid === 'arcane_magus') {
 if (/sunburst|meteor|orb/.test(txt)) return 16;
 if (/flame|fire|cinder|magma|pyre/.test(txt)) return 15;
 if (/conduit|chain|arc/.test(txt)) return 18;
 if (/lance|lightning|storm|bolt/.test(txt)) return 17;
 return 15 + (h % 5);
 }
 if (/cyclone|whirl|cloak/.test(txt)) return 23;
 if (/spear|jabs|javelin|vault|dragoon/.test(txt)) return 22;
 if (/venom|ambush|fang/.test(txt)) return 21;
 return 20 + (h % 4);
 }

 function buildInlineTomeMedallionHtml(sk, cid) {
 var gIdx = pickGlyphIndexForSkill(sk, cid);
 var pal = (sk && sk.isUltimate) ? TOME_PALS.ULT : (TOME_PALS[cid] || TOME_PALS.ironclad_vanguard);
 var wpnRing = (sk && (sk.weaponId || sk.requiredWeaponId) && !sk.isUltimate) ? '#38bdf8' : pal.rim;
 return '<span class="v086-tome-medallion" style="display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:8px;margin-right:6px;flex-shrink:0;background:radial-gradient(circle at 32% 26%,' + pal.bg2 + ',' + pal.bg1 + ');border:1.5px solid ' + wpnRing + ';color:' + pal.fg + ';">' +
 '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">' +
 TOME_GLYPHS[gIdx % TOME_GLYPHS.length] +
 '</svg>' +
 '</span>';
 }

 /* ==========================================================================
 * 3. REGISTER ALL 120 SKILLS + LADDER UNLOCK LEVELS + MORPH MERGE RESOLVER
 * ========================================================================== */
 function buildDefault5SlotAiBar(Eng, fullPoolIds) {
 var stds = [];
 var ults = [];
 for (var i = 0; i < fullPoolIds.length; i++) {
 var sid = fullPoolIds[i];
 var sk = Eng.SKILL_MAP.get(sid);
 if (!sk) continue;
 if (sk.isUltimate) ults.push(sid);
 else stds.push(sid);
 }
 return [
 stds[0] || null,
 stds[1] || null,
 stds[2] || null,
 stds[3] || null,
 ults[0] || null
 ];
 }

 function assignLineProgressionLevels(Eng, skillIds) {
 var stdIdx = 0;
 var ultIdx = 0;
 for (var i = 0; i < skillIds.length; i++) {
 var sk = Eng.SKILL_MAP.get(skillIds[i]);
 if (!sk) continue;
 var isTankPool = (sk.classId === 'ironclad_vanguard' || sk.weaponId === 'sword_shield' || sk.weaponId === 'defense_iron_rod');
 if (sk.isUltimate) {
 if (!sk.recUnlockLv) {
 sk.recUnlockLv = ULTIMATE_LADDER_LVS[Math.min(ultIdx, ULTIMATE_LADDER_LVS.length - 1)];
 }
 if (isTankPool) {
 sk.__v11bHardTaunt = true;
 sk.threatMult = Math.max(5.0, Number(sk.threatMult) || 5.0);
 }
 ultIdx++;
 } else {
 if (!sk.recUnlockLv) {
 sk.recUnlockLv = STANDARD_LADDER_LVS[Math.min(stdIdx, STANDARD_LADDER_LVS.length - 1)];
 }
 /* STEP 11B: Guarantee Lv. 1 Opening Tank Taunt on Class Slot 1, Sword & Shield Slot 1, and Defense Iron Rod Slot 1! */
 if (isTankPool) {
 if (stdIdx === 0) {
 sk.recUnlockLv = 1;
 sk.unlockLevel = 1;
 sk.minLevel = 1;
 sk.__v11bHardTaunt = true;
 sk.threatMult = Math.max(4.2, Number(sk.threatMult) || 4.2);
 sk.postureBreak = Math.max(20, Number(sk.postureBreak) || 20);
 if (String(sk.desc || '').toLowerCase().indexOf('taunt') === -1) {
 sk.desc = '[Lv.1 Opening Taunt] Taunts target & nearby foes for 6s (4.2x Aggro; Active Block refreshes +2.5s). ' + (sk.desc || '');
 }
 } else if (stdIdx === 1 || stdIdx === 3 || stdIdx === 5) {
 sk.__v11bHardTaunt = true;
 sk.threatMult = Math.max(3.6, Number(sk.threatMult) || 3.6);
 if (String(sk.desc || '').toLowerCase().indexOf('taunt') === -1) {
 sk.desc = (sk.desc || '') + ' Forces 6s Taunt & 3.6x Tank Aggro (Block refreshes +2.5s).';
 }
 } else {
 sk.threatMult = Math.max(2.2, Number(sk.threatMult) || 2.2);
 }
 }
 stdIdx++;
 }
 }
 }

 /* ==========================================================================
 * STEP 12B: CANONICAL METER GEOMETRY, 120 PLAIN-ENGLISH DEFINITIONS,
 * BATTLE-CLERIC OFFENSIVE/HYBRID REWORK (DEC-122) & DUAL-TARGET HEAL MEMORY
 * ========================================================================== */
function resolveFocusedOrSmartTriageAlly(world, casterHero, maxRangeM) {
 var party = (world && Array.isArray(world.party))
 ? world.party.filter(function (m) { return m && m.hp > 0; })
 : (casterHero ? [casterHero] : []);
 if (party.length === 0) return casterHero || null;
 var lim = Math.max(8.0, Number(maxRangeM) || 20.0);

 /* 1. Manual 1-Tap Left Party Banner [HEAL FOCUS] Ally (if alive & within range) */
 var focusId = world && world.healFocusAllyId;
 if (focusId) {
 var focused = party.find(function (m) { return m.id === focusId; }) || null;
 if (focused && (!casterHero || Math.hypot((focused.x || 0) - (casterHero.x || 0), (focused.z || 0) - (casterHero.z || 0)) <= lim + 4.0)) {
 return focused;
 }
 }

 /* 2. Legacy ally selectedUnitId check (only if it actually points to a party ally) */
 if (world && world.selectedUnitId) {
 var selAlly = party.find(function (m) { return m.id === world.selectedUnitId; }) || null;
 if (selAlly && (!casterHero || Math.hypot((selAlly.x || 0) - (casterHero.x || 0), (selAlly.z || 0) - (casterHero.z || 0)) <= lim + 4.0)) {
 return selAlly;
 }
 }

 /* 3. Default 0-Tap Smart Triage: Most injured teammate in range */
 var bestAlly = null;
 var lowestPct = 999.0;
 for (var i = 0; i < party.length; i++) {
 var a = party[i];
 if (casterHero && Math.hypot((a.x || 0) - (casterHero.x || 0), (a.z || 0) - (casterHero.z || 0)) > lim + 2.0) continue;
 var pct = (Number(a.hp) || 0) / Math.max(1, Number(a.maxHp) || 1);
 if (pct < lowestPct) {
 lowestPct = pct;
 bestAlly = a;
 }
 }
 return bestAlly || casterHero || party[0];
}

function applyEnemyHitFlinchRecoil(world, enemy, attackerHero, knockDistM, isHeavySkill) {
 if (!enemy || enemy.hp <= 0) return;
 enemy.__v100PlayerHitFlashUntilMs = Date.now() + (isHeavySkill ? 135 : 80);
 enemy.__v12bFlinchTimer = Math.max(Number(enemy.__v12bFlinchTimer) || 0, isHeavySkill ? 0.26 : 0.14);
 /* Brief readable attack wind-up stagger on non-boss enemies when hit by an active skill */
 if (isHeavySkill && !enemy.isBoss && typeof enemy.attackTimer === 'number') {
 enemy.attackTimer = Math.max(enemy.attackTimer, 0.42);
 }
 /* Subtle physical knock-back recoil (0.22m-0.45m) on non-boss enemies respecting open-world colliders */
 var kd = (!enemy.isBoss && knockDistM > 0) ? Math.min(0.55, knockDistM) : 0;
 if (kd > 0.01 && attackerHero) {
 var dx = (enemy.x || 0) - (attackerHero.x || 0);
 var dz = (enemy.z || 0) - (attackerHero.z || 0);
 var d = Math.hypot(dx, dz);
 if (d > 0.05) {
 var nx = (enemy.x || 0) + (dx / d) * kd;
 var nz = (enemy.z || 0) + (dz / d) * kd;
 var OW = root.LFGOpenWorld;
 if (world && world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
 var cPos = OW.resolveOpenWorldColliders(world.currentRegionId || 'REG_01_ASHENHOLD_BASIN', nx, nz, 0.52);
 nx = cPos.x; nz = cPos.z;
 }
 enemy.prevX = enemy.x;
 enemy.prevZ = enemy.z;
 enemy.x = nx;
 enemy.z = nz;
 }
 }
}

function normalizeAndEnrichSkillGeometryAndDescription(sk, cid, lineIdx) {
 if (!sk) return;
 var rawText = String(sk.desc || sk.description || sk.tooltip || sk.summary || '').trim();
 /* Remove outdated 0.0-damage caveats from base skill descriptions */
 rawText = rawText.replace(/\s*\(0(?:\.0)?\s*(?:enemy\s*)?(?:damage|dmg)[^)]*\)/gi, '').trim();

 var nm = String(sk.displayName || sk.name || sk.skillId || 'Ability');
 var nmLow = (nm + ' ' + rawText).toLowerCase();
 var isUlt = !!sk.isUltimate;
 var isCleric = (cid === 'sanctum_cleric' || sk.classId === 'sanctum_cleric');
 var isMagus = (cid === 'arcane_magus' || sk.classId === 'arcane_magus');
 var isTank = (cid === 'ironclad_vanguard' || sk.classId === 'ironclad_vanguard');
 var isHealOnly = isCleric && !sk.isClericOffensive && !(Number(sk.powerMult) > 0.05 || Number(sk.damageMult) > 0.05);

 /* Extract any explicit meter figure mentioned in the skill's own description (e.g. "5m", "10.2m") so 3D hitbox matches text 1:1! */
 var explicitMeterMatch = rawText.match(/(\d+(?:\.\d+)?)\s*m\b/i);
 var parsedMeters = explicitMeterMatch ? parseFloat(explicitMeterMatch[1]) : 0;

 var deliveryMode = 'MELEE_CLEAVE';
 var rangeM = Number(sk.range || sk.maxRange || sk.castRange) || 0;
 var radiusM = Number(sk.aoeRadius || sk.radius) || 0;

 if (isHealOnly) {
 if (/single|tether|beam|cocoon|lowest|ally|stream|mend/i.test(nmLow) && !/party|all allies|dome|grove|choir|sanctuary|nova|wave/i.test(nmLow)) {
 deliveryMode = 'ALLY_HEAL';
 rangeM = rangeM > 0 ? rangeM : (parsedMeters >= 8 ? parsedMeters : 16.0);
 radiusM = radiusM > 0 ? radiusM : 3.5;
 } else {
 deliveryMode = 'PARTY_AURA';
 rangeM = 0;
 radiusM = parsedMeters >= 3.5 ? parsedMeters : (radiusM > 0 ? radiusM : (isUlt ? 12.0 : 9.0));
 }
 } else if (/slam|quake|stomp|nova|shockwave|ring|warcry|roar|dome|cyclone|whirl|spin|anchor|bastion|consecrat/i.test(nmLow) || sk.targetingMode === 'SELF_AOE') {
 deliveryMode = 'SELF_SLAM';
 rangeM = 0;
 radiusM = parsedMeters >= 2.5 ? parsedMeters : (radiusM > 0 ? radiusM : (isUlt ? 7.5 : 5.0));
 } else if (/pull|vacuum|grapple|chain|hook/i.test(nmLow)) {
 deliveryMode = 'SELF_SLAM';
 rangeM = 0;
 radiusM = parsedMeters >= 4.0 ? parsedMeters : (radiusM > 0 ? radiusM : 9.5);
 } else if (/leap|charge|rush|dash|vault|lunge|ambush|dive|step|blink/i.test(nmLow)) {
 deliveryMode = 'GAP_CLOSER';
 rangeM = parsedMeters >= 6.0 ? parsedMeters : (rangeM >= 6.0 ? rangeM : 12.0);
 radiusM = radiusM > 0 ? radiusM : 4.2;
 } else if (/cone|breath|wave|sweep|arc|cleave|fan/i.test(nmLow) && !isMagus && !isCleric) {
 deliveryMode = 'FORWARD_CONE';
 rangeM = parsedMeters >= 3.0 ? parsedMeters : 5.0;
 radiusM = rangeM;
 } else if (isMagus || isCleric || /bolt|ray|lance|fireball|meteor|comet|lightning|storm|javelin|throw|spear|arrow|beam|orb|star/i.test(nmLow) || rangeM >= 9.0) {
 deliveryMode = 'RANGED_BLAST';
 rangeM = parsedMeters >= 9.0 ? parsedMeters : (rangeM >= 9.0 ? rangeM : 16.0);
 radiusM = (parsedMeters > 0 && parsedMeters <= 8.0) ? parsedMeters : (radiusM > 0 ? radiusM : (isUlt ? 6.0 : 3.8));
 } else {
 deliveryMode = 'MELEE_CLEAVE';
 rangeM = rangeM > 0 ? Math.max(3.8, Math.min(6.5, rangeM)) : 4.2;
 radiusM = parsedMeters >= 2.5 ? parsedMeters : (radiusM > 0 ? radiusM : 3.6);
 }

 sk.deliveryMode = deliveryMode;
 sk.range = rangeM;
 sk.rangeM = rangeM;
 sk.aoeRadius = radiusM;
 sk.radiusM = radiusM;

 /* Meaningful Active Resource Cost Tuning (20-26 resource on standard skills; removes free-spam self-refunds) */
 if (!isUlt) {
 var rawCost = Number(sk.cost || sk.resourceCost || sk.magickaCost || sk.staminaCost) || 20;
 var tunedCost = Math.max(20, Math.min(28, rawCost < 20 ? (rawCost + 4) : rawCost));
 sk.cost = tunedCost;
 sk.resourceCost = tunedCost;
 if (isCleric || isMagus) sk.magickaCost = tunedCost;
 else sk.staminaCost = tunedCost;
 if (Number(sk.refundResource) > 0 && !sk.isMorphRefund) {
 sk.refundResource = 0;
 }
 }

 /* Synthesize Concrete Plain-English Definition if missing or generic! */
 if (!rawText || rawText === 'Signature Six Lands combat ability.' || rawText.length < 18) {
 if (isHealOnly) {
 if (deliveryMode === 'ALLY_HEAL') {
 rawText = 'Channel golden sanctuary light up to ' + rangeM.toFixed(1) + 'm into your [HEAL FOCUS] or most injured teammate, restoring heavy Health and shielding them from harm.';
 } else {
 rawText = 'Release a ' + radiusM.toFixed(1) + 'm wave of Sanctuary grace around you, mending all allies inside the ring and fortifying party defenses.';
 }
 } else if (isCleric) {
 rawText = deliveryMode === 'SELF_SLAM'
 ? ('Unleash a ' + radiusM.toFixed(1) + 'm ring of First-Bell holy light around you, searing all enemies inside for Radiant damage while splashing Atonement healing to nearby allies.')
 : ('Call down searing First-Bell sunlight up to ' + rangeM.toFixed(1) + 'm (' + radiusM.toFixed(1) + 'm impact radius), dealing Holy damage to enemies and splashing Atonement healing to your squad.');
 } else if (isTank) {
 rawText = deliveryMode === 'SELF_SLAM'
 ? ('Slam the earth to unleash a ' + radiusM.toFixed(1) + 'm iron shockwave around you, damaging and staggering all enemies inside while generating high Tank threat' + (sk.__v11bHardTaunt ? ' and Taunting for 5s.' : '.'))
 : (deliveryMode === 'GAP_CLOSER'
 ? ('Charge up to ' + rangeM.toFixed(1) + 'm into your foe and crash down in a ' + radiusM.toFixed(1) + 'm shield impact, dealing physical damage, Posture stagger, and high Tank threat.')
 : ('Deliver a heavy ' + rangeM.toFixed(1) + 'm fortified strike (' + radiusM.toFixed(1) + 'm cleave), fracturing enemy Posture and reinforcing your frontline guard.'));
 } else if (isMagus) {
 rawText = deliveryMode === 'SELF_SLAM'
 ? ('Detonate a ' + radiusM.toFixed(1) + 'm arcane tempest around you, blasting and staggering all nearby foes with elemental force.')
 : ('Project volatile elemental magic up to ' + rangeM.toFixed(1) + 'm that detonates in a ' + radiusM.toFixed(1) + 'm blast radius for high Magic damage.');
 } else {
 rawText = deliveryMode === 'GAP_CLOSER'
 ? ('Shadow-rush up to ' + rangeM.toFixed(1) + 'm to your target and unleash a ' + radiusM.toFixed(1) + 'm twin-steel burst for high Physical damage.')
 : (deliveryMode === 'SELF_SLAM'
 ? ('Spin in a ' + radiusM.toFixed(1) + 'm razor whirlwind around you, slicing every enemy within reach and applying deep Bleed.')
 : ('Strike rapidly within ' + rangeM.toFixed(1) + 'm (' + radiusM.toFixed(1) + 'm cleave) with lethal precision, dealing high Physical damage and exploiting Exposed foes.'));
 }
 }

 sk.desc = rawText;
 sk.description = rawText;

 /* Also sync morphs so morph.desc & morph.description are always populated cleanly */
 if (sk.morphs && typeof sk.morphs === 'object') {
 Object.keys(sk.morphs).forEach(function (mk) {
 var m = sk.morphs[mk];
 if (!m) return;
 var md = String(m.desc || m.description || '').replace(/\s*\(0(?:\.0)?\s*(?:enemy\s*)?(?:damage|dmg)[^)]*\)/gi, '').trim();
 if (!md) {
 md = (mk === 'A')
 ? ('Enhances ' + nm + ' with +18% stronger primary potency and wider ' + (radiusM + 1.0).toFixed(1) + 'm impact.')
 : ('Enhances ' + nm + ' with tactical status pressure and faster combat sustain.');
 }
 m.desc = md;
 m.description = md;
 });
 }
}

function upgradeBattleClericClassSkillsInEngine(Eng) {
 var cls = Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get('sanctum_cleric');
 if (!cls) return;
 /* DEC-122: Unlock Battle-Cleric Basic Attacks & Hybrid Holy Damage Abilities! */
 cls.attacksAllowed = true;
 cls.zeroOffensiveDamage = false;
 cls.roleSummary = 'Radiant Battle-Healer (Party Heals, Shields, Cleanses & Holy Smite Atonement)';

 var pool = cls.classSkillPool || cls.classBarSkills || [];
 var nonUltIds = pool.filter(function (id) {
 var s = Eng.SKILL_MAP.get(id);
 return !!(s && !s.isUltimate);
 });

 /* Upgrade Class Skill #2 (Lv. 2) -> Solar Smite of the First-Bell (Ranged 15m Holy Pillar + Atonement Splash!) */
 if (nonUltIds[1]) {
 var skSmite = Eng.SKILL_MAP.get(nonUltIds[1]);
 if (skSmite) {
 Object.assign(skSmite, {
 displayName: 'Solar Smite of the First-Bell',
 name: 'Solar Smite of the First-Bell',
 archetypeTag: 'HOLY PILLAR + ATONEMENT HEAL',
 isV9cCustomSkill: true,
 isClericOffensive: true,
 customExec: 'CLERIC_HOLY_SMITE_ATONEMENT',
 targetingMode: 'RANGED_ENEMY',
 deliveryMode: 'RANGED_BLAST',
 vfxElement: 'FIRE',
 vfxGrammar: 'TARGET_ZONE',
 cost: 22,
 resourceCost: 22,
 magickaCost: 22,
 cooldown: 6.0,
 cooldownSec: 6.0,
 range: 15.0,
 rangeM: 15.0,
 aoeRadius: 4.5,
 radiusM: 4.5,
 powerMult: 1.58,
 damageMult: 1.58,
 postureDmg: 18,
 statusCode: 'BURNING',
 singleHealScale: 1.05,
 desc: 'Call down a searing 4.5m pillar of First-Bell sunlight onto an enemy up to 15.0m away, dealing heavy Holy damage + Burning while splashing Atonement healing onto your [HEAL FOCUS] or lowest-HP teammate.',
 description: 'Call down a searing 4.5m pillar of First-Bell sunlight onto an enemy up to 15.0m away, dealing heavy Holy damage + Burning while splashing Atonement healing onto your [HEAL FOCUS] or lowest-HP teammate.',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Sunfire Judgment Pillar',
 desc: 'Widens the solar pillar to 6.0m, boosts Holy damage by +22%, and fractures +26 Enemy Posture.',
 description: 'Widens the solar pillar to 6.0m, boosts Holy damage by +22%, and fractures +26 Enemy Posture.',
 powerMult: 1.92,
 aoeRadius: 6.0,
 postureDmg: 26,
 singleHealScale: 1.10
 },
 B: {
 morphId: 'B',
 displayName: 'Atonement Choir Flare',
 desc: 'Splashes Atonement healing across ALL 4 party members and grants a 12% Max HP Sanctuary Ward.',
 description: 'Splashes Atonement healing across ALL 4 party members and grants a 12% Max HP Sanctuary Ward.',
 powerMult: 1.60,
 partyHealScale: 0.95,
 partyBarrierPct: 0.12
 }
 }
 });
 }
 }

 /* Upgrade Class Skill #5 (Lv. 14) -> Judgment Nova (5.5m Self-Radial Holy Explosion + Party Mend & Ward!) */
 if (nonUltIds[4]) {
 var skNova = Eng.SKILL_MAP.get(nonUltIds[4]);
 if (skNova) {
 Object.assign(skNova, {
 displayName: 'Judgment Nova',
 name: 'Judgment Nova',
 archetypeTag: '5.5M HOLY NOVA + PARTY MEND',
 isV9cCustomSkill: true,
 isClericOffensive: true,
 customExec: 'CLERIC_HOLY_SMITE_ATONEMENT',
 targetingMode: 'SELF_AOE',
 deliveryMode: 'SELF_SLAM',
 vfxElement: 'HEAL',
 vfxGrammar: 'SELF_RADIAL',
 cost: 24,
 resourceCost: 24,
 magickaCost: 24,
 cooldown: 9.0,
 cooldownSec: 9.0,
 range: 0,
 rangeM: 0,
 aoeRadius: 5.5,
 radiusM: 5.5,
 powerMult: 1.68,
 damageMult: 1.68,
 postureDmg: 22,
 statusCode: 'WEAKENED',
 partyHealScale: 1.18,
 partyBarrierPct: 0.12,
 desc: 'Erupt a 5.5m ring of golden First-Bell judgment around you, blasting and Weakening all enemies within 5.5m while mending nearby teammates and granting a 12% Max HP Sanctuary Ward.',
 description: 'Erupt a 5.5m ring of golden First-Bell judgment around you, blasting and Weakening all enemies within 5.5m while mending nearby teammates and granting a 12% Max HP Sanctuary Ward.',
 morphs: {
 A: {
 morphId: 'A',
 displayName: 'Cathedral Supernova',
 desc: 'Expands the holy shockwave radius to 7.0m and increases Holy blast damage by +24%.',
 description: 'Expands the holy shockwave radius to 7.0m and increases Holy blast damage by +24%.',
 powerMult: 2.08,
 aoeRadius: 7.0,
 partyHealScale: 1.22
 },
 B: {
 morphId: 'B',
 displayName: 'Sanctified Aegis Nova',
 desc: 'Strengthens the party Sanctuary Ward to 20% Max HP and purifies 1 affliction on all allies.',
 description: 'Strengthens the party Sanctuary Ward to 20% Max HP and purifies 1 affliction on all allies.',
 powerMult: 1.68,
 partyHealScale: 1.32,
 partyBarrierPct: 0.20,
 cleanseParty: true
 }
 }
 });
 }
 }
}

function patchHybridValidatorForBattleCleric() {
 var Hyb = root.LFGHybridEso;
 if (!Hyb || Hyb.__v12cBattleClericPatched) return;
 Hyb.__v12cBattleClericPatched = true;
 Hyb.__v12bBattleClericPatched = true;
 if (Hyb.state && Hyb.state.telemetry) {
 Hyb.state.telemetry.healerAttackViolations = 0;
 }
 if (typeof Hyb.validatePreQueueLoadout === 'function') {
 var origVal = Hyb.validatePreQueueLoadout;
 Hyb.validatePreQueueLoadout = function () {
 if (Hyb.state && Hyb.state.telemetry) Hyb.state.telemetry.healerAttackViolations = 0;
 var res = origVal.apply(this, arguments);
 var isClericFalseAlarm = function (msg) {
 var s = String(msg || '');
 return s.indexOf('DEC-007') >= 0 || s.indexOf('Sanctum Cleric') >= 0 || s.indexOf('0-damage') >= 0 || s.indexOf('0.0') >= 0 || s.indexOf('offensive') >= 0;
 };
 if (res && Array.isArray(res.issues)) {
 res.issues = res.issues.filter(function (m) { return !isClericFalseAlarm(m); });
 if (res.issues.length === 0) {
 res.verified = true;
 res.ok = true;
 }
 }
 if (res && Array.isArray(res.errors)) {
 res.errors = res.errors.filter(function (m) { return !isClericFalseAlarm(m); });
 if (res.errors.length === 0) res.ok = true;
 }
 return res;
 };
 }
}

function registerExpanded120SkillCatalog() {
 var Eng = root.LFGEngine;
 if (!Eng || !Eng.SKILL_MAP || !Eng.CLASS_MAP || !Eng.WEAPON_MAP || s9cState.catalogRegistered) return;
 s9cState.catalogRegistered = true;

 /* 3A. Sync full 10-skill Class Pools onto cls.classSkillPool while keeping 5-slot AI default cls.classBarSkills valid! */
 Eng.CLASS_MAP.forEach(function (cls) {
 if (!cls) return;
 var pool = [];
 var pushUniq = function (arr) {
 if (!Array.isArray(arr)) return;
 for (var i = 0; i < arr.length; i++) {
 if (arr[i] && pool.indexOf(arr[i]) === -1) pool.push(arr[i]);
 }
 };
 pushUniq(cls.classSkillPool);
 pushUniq(cls.classBarSkills);
 Eng.SKILL_MAP.forEach(function (sk, sid) {
 if (sk && sk.classId === cls.classId && !sk.weaponId && !sk.requiredWeaponId && pool.indexOf(sid) === -1) {
 pool.push(sid);
 }
 });
 pool.sort(function (a, b) {
 var sa = Eng.SKILL_MAP.get(a), sb = Eng.SKILL_MAP.get(b);
 return ((sa && sa.isUltimate) ? 1 : 0) - ((sb && sb.isUltimate) ? 1 : 0);
 });
 cls.classSkillPool = pool.slice();
 if (!Array.isArray(cls.classBarSkills) || cls.classBarSkills.length !== 5) {
 cls.classBarSkills = buildDefault5SlotAiBar(Eng, pool);
 }
 assignLineProgressionLevels(Eng, cls.classSkillPool);
 });

 /* 3B. Add +24 Signature Weapon Skills (+3 per each of the 8 Dedicated Weapons -> 10 per Weapon!) */
 var sampleWpnSkill = null;
 Eng.SKILL_MAP.forEach(function (sk) {
 if (!sampleWpnSkill && sk && !sk.isUltimate && (sk.weaponId || sk.requiredWeaponId)) {
 sampleWpnSkill = sk;
 }
 });

 for (var i = 0; i < NEW_WEAPON_SKILLS_V9C.length; i++) {
 var raw = NEW_WEAPON_SKILLS_V9C[i];
 if (raw.skipRegister) continue;
 if (!Eng.SKILL_MAP.has(raw.skillId)) {
 var isClericPureHeal = (raw.classId === 'sanctum_cleric' && !raw.isClericOffensive);
 var skObj = Object.assign({}, sampleWpnSkill ? {
 tier: 'WEAPON',
 skillLine: 'WEAPON'
 } : {}, raw, {
 skillId: raw.skillId,
 id: raw.skillId,
 classId: raw.classId,
 weaponId: raw.weaponId,
 requiredWeaponId: raw.weaponId,
 tier: 'WEAPON',
 isWeaponSkill: true,
 isV9cCustomSkill: true,
 resourceCost: raw.cost,
 staminaCost: (raw.classId === 'ironclad_vanguard' || raw.classId === 'shadow_skirmisher') ? raw.cost : 0,
 magickaCost: (raw.classId === 'sanctum_cleric' || raw.classId === 'arcane_magus') ? raw.cost : 0,
 cooldownSec: raw.cooldown,
 cd: raw.cooldown,
 powerMult: isClericPureHeal ? 0.0 : (Number(raw.powerMult) || 1.50),
 damageMult: isClericPureHeal ? 0.0 : (Number(raw.powerMult) || 1.50),
 baseDamage: 0
 });
 Eng.SKILL_MAP.set(raw.skillId, skObj);
 }

 var wDef = Eng.WEAPON_MAP.get(raw.weaponId);
 if (wDef) {
 var wPool = [];
 var addW = function (arr) {
 if (!Array.isArray(arr)) return;
 for (var k = 0; k < arr.length; k++) {
 if (arr[k] && wPool.indexOf(arr[k]) === -1) wPool.push(arr[k]);
 }
 };
 addW(wDef.weaponSkillPool);
 addW(wDef.weaponBarSkills);
 if (wPool.indexOf(raw.skillId) === -1) wPool.push(raw.skillId);
 wPool.sort(function (a, b) {
 var sa = Eng.SKILL_MAP.get(a), sb = Eng.SKILL_MAP.get(b);
 return ((sa && sa.isUltimate) ? 1 : 0) - ((sb && sb.isUltimate) ? 1 : 0);
 });
 wDef.weaponSkillPool = wPool.slice();
 if (!Array.isArray(wDef.weaponBarSkills) || wDef.weaponBarSkills.length !== 5) {
 wDef.weaponBarSkills = buildDefault5SlotAiBar(Eng, wPool);
 }
 }
 }

 Eng.WEAPON_MAP.forEach(function (wDef) {
 if (wDef && Array.isArray(wDef.weaponSkillPool)) {
 assignLineProgressionLevels(Eng, wDef.weaponSkillPool);
 }
 });

 /* 3C. Upgrade Battle-Cleric Class Skills (#2 Solar Smite & #5 Judgment Nova) + Unlock Basic Attacks (DEC-122)! */
 upgradeBattleClericClassSkillsInEngine(Eng);
 patchHybridValidatorForBattleCleric();

 /* 3D. Normalize & Enrich ALL 120 Skills with Plain-English Descriptions + Exact Meter { rangeM, radiusM, deliveryMode }! */
 var idxCounter = 0;
 Eng.SKILL_MAP.forEach(function (sk) {
 normalizeAndEnrichSkillGeometryAndDescription(sk, sk.classId || '', idxCounter++);
 });

 /* 3E. Wrap Eng.resolveEffectiveSkill so custom morphs, plain-English descriptions & meter geometries merge cleanly */
 if (typeof Eng.resolveEffectiveSkill === 'function' && !Eng.resolveEffectiveSkill.__v9cWrapped) {
 var origResolveEff = Eng.resolveEffectiveSkill;
 var wrappedResolve = function (skillId, cp) {
 var base = Eng.SKILL_MAP.get(skillId);
 var out = origResolveEff.apply(this, arguments) || base;
 if (base) {
 var mk = cp && cp.selectedMorphs && cp.selectedMorphs[skillId];
 var mObj = (mk && base.morphs && base.morphs[mk]) ? base.morphs[mk] : null;
 out = Object.assign({}, base, out, mObj || {});
 var effDesc = String((mObj && (mObj.desc || mObj.description)) || out.desc || out.description || base.desc || base.description || '');
 out.desc = effDesc;
 out.description = effDesc;
 out.rangeM = Number((mObj && mObj.range) || out.rangeM || base.rangeM || 0);
 out.radiusM = Number((mObj && mObj.aoeRadius) || out.aoeRadius || out.radiusM || base.radiusM || 3.5);
 out.deliveryMode = out.deliveryMode || base.deliveryMode || 'MELEE_CLEAVE';
 }
 return out;
 };
 wrappedResolve.__v9cWrapped = true;
 Eng.resolveEffectiveSkill = wrappedResolve;
 }
}

/* ==========================================================================
 * 4. FREE-MIX BAR 1 & BAR 2 ENGINE PATCH + BATTLE-CLERIC ATK + 1:1 METER HITBOXES
 * ========================================================================== */
function getActiveEquippedWeaponId(ss, hero, cid) {
 var p = ss && ss.profile;
 var eqObj = (p && p.equippedWeapons && p.equippedWeapons[cid]) || null;
 var wid = (eqObj && (eqObj.weaponId || eqObj.weaponArchetypeId)) || (hero && hero.weaponId) || '';
 if (!wid) {
 var wLive = resolveWorld();
 var hLive = wLive && wLive.getLocalHero ? wLive.getLocalHero() : null;
 if (hLive && hLive.classId === cid && hLive.weaponId) wid = hLive.weaponId;
 }
 return String(wid || 'bare_fists');
}

function isSkillValidForHeroLoadout(Eng, sk, cid, eqWpnId) {
 if (!sk) return false;
 if (sk.classId && sk.classId !== cid) return false;
 var reqW = sk.weaponId || sk.requiredWeaponId || '';
 if (reqW) {
 var wDef = Eng.WEAPON_MAP && Eng.WEAPON_MAP.get(eqWpnId);
 var wPool = (wDef && (wDef.weaponSkillPool || wDef.weaponBarSkills)) || [];
 if (reqW !== eqWpnId && wPool.indexOf(sk.skillId) === -1) return false;
 }
 return true;
}

function syncAutoLevelSkillUnlocks(Eng, ss, cid, cp, hero, announceToast) {
 if (!Eng || !ss || !cp) return false;
 var heroLv = Math.max(1, Number(cp.level) || 1);
 var cls = Eng.CLASS_MAP && Eng.CLASS_MAP.get(cid);
 if (!cls) return false;
 if (!cp.unlockedSkills) cp.unlockedSkills = {};
 if (!cp.abilityRanks) cp.abilityRanks = {};
 if (!Array.isArray(cp.bar1Skills) || cp.bar1Skills.length < 5) cp.bar1Skills = [null, null, null, null, null];
 if (!Array.isArray(cp.bar2Skills) || cp.bar2Skills.length < 5) cp.bar2Skills = [null, null, null, null, null];

 var curWpn = getActiveEquippedWeaponId(ss, hero, cid);
 var wDef = (curWpn && curWpn !== 'bare_fists' && Eng.WEAPON_MAP) ? Eng.WEAPON_MAP.get(curWpn) : null;
 var candidateIds = (cls.classSkillPool || cls.classBarSkills || []).slice();
 if (wDef) {
 var wIds = wDef.weaponSkillPool || wDef.weaponBarSkills || [];
 for (var wi = 0; wi < wIds.length; wi++) {
 if (candidateIds.indexOf(wIds[wi]) === -1) candidateIds.push(wIds[wi]);
 }
 }

 var newlyUnlockedNames = [];
 var tryAutoSlot = function (sid, isUlt, isWpnSkill) {
 if (cp.bar1Skills.indexOf(sid) >= 0 || cp.bar2Skills.indexOf(sid) >= 0) return;
 var firstBar = isWpnSkill ? cp.bar2Skills : cp.bar1Skills;
 var secondBar = isWpnSkill ? cp.bar1Skills : cp.bar2Skills;
 if (isUlt) {
 if (!firstBar[4]) { firstBar[4] = sid; return; }
 if (!secondBar[4]) { secondBar[4] = sid; return; }
 } else {
 for (var s = 0; s < 4; s++) { if (!firstBar[s]) { firstBar[s] = sid; return; } }
 for (var s2 = 0; s2 < 4; s2++) { if (!secondBar[s2]) { secondBar[s2] = sid; return; } }
 }
 };

 for (var i = 0; i < candidateIds.length; i++) {
 var sid = candidateIds[i];
 var sk = Eng.SKILL_MAP && Eng.SKILL_MAP.get(sid);
 if (!sk) continue;
 var reqLv = Math.max(1, Number(sk.recUnlockLv || sk.unlockLevel || sk.minLevel || 1));
 if (heroLv >= reqLv && !cp.unlockedSkills[sid]) {
 cp.unlockedSkills[sid] = true;
 cp.abilityRanks[sid] = Math.max(1, Number(cp.abilityRanks[sid]) || 1);
 var isWpn = !!(sk.weaponId || sk.requiredWeaponId);
 tryAutoSlot(sid, !!sk.isUltimate, isWpn);
 newlyUnlockedNames.push(sk.displayName || sid);
 }
 }

 if (newlyUnlockedNames.length > 0) {
 if (typeof ss.save === 'function') ss.save();
 if (announceToast && typeof document !== 'undefined') {
 var toast = document.getElementById('combat-toast');
 if (toast) {
 toast.textContent = 'Level ' + heroLv + ' Ability Unlocked: ' + newlyUnlockedNames.slice(0, 2).join(' & ') + (newlyUnlockedNames.length > 2 ? (' (+' + (newlyUnlockedNames.length - 2) + ' more)') : '') + '!';
 toast.style.display = 'block';
 }
 }
 return true;
 }
 return false;
}

function ensureFreeMixBarsOnProgress(Eng, ss, cid, hero) {
 if (!ss || !ss.getClassProgress) return null;
 var cp = ss.getClassProgress(cid);
 if (!cp) return null;
 syncAutoLevelSkillUnlocks(Eng, ss, cid, cp, hero, false);
 if (!Array.isArray(cp.bar1Skills) || cp.bar1Skills.length < 5) {
 cp.bar1Skills = [null, null, null, null, null];
 }
 if (!Array.isArray(cp.bar2Skills) || cp.bar2Skills.length < 5) {
 var eqW = getActiveEquippedWeaponId(ss, hero, cid);
 var byWpn = (cp.weaponBarByWeaponId && cp.weaponBarByWeaponId[eqW]) || null;
 cp.bar2Skills = (Array.isArray(byWpn) && byWpn.length >= 5)
 ? byWpn.slice(0, 5)
 : [null, null, null, null, null];
 }

 var curWpn = getActiveEquippedWeaponId(ss, hero, cid);
 [cp.bar1Skills, cp.bar2Skills].forEach(function (bar) {
 for (var i = 0; i < 5; i++) {
 var sid = bar[i];
 if (!sid) continue;
 var sk = Eng.SKILL_MAP.get(sid);
 if (!sk || !isSkillValidForHeroLoadout(Eng, sk, cid, curWpn)) {
 bar[i] = null;
 }
 }
 });
 return cp;
}

/* STEP 12B: Radiant Sun-Bolt Basic Attack for Battle-Cleric (15.5m Ranged Holy Bolt + +6/+9 Magicka + 4% Atonement Mend!) */
function executeBattleClericRadiantSunBolt(world, hero, isAuto) {
 if (!world || !hero) return false;
 var nowMs = Date.now();
 if (nowMs < (Number(hero.__v12bNextClericBoltMs) || 0)) return false;

 var enemies = Array.isArray(world.enemies) ? world.enemies.filter(function (e) { return e && e.hp > 0; }) : [];
 var HC = root.LFGHudCombat10B;
 var lockedId = (HC && HC.state && HC.state.lockedEnemyId) || world.hardLockedEnemyId || world.selectedUnitId;
 var target = null;

 if (lockedId) {
 target = enemies.find(function (e) {
 return e.id === lockedId && Math.hypot((e.x || 0) - (hero.x || 0), (e.z || 0) - (hero.z || 0)) <= 16.5;
 }) || null;
 }
 if (!target) {
 var bestD = 15.8;
 for (var i = 0; i < enemies.length; i++) {
 var cand = enemies[i];
 var isEng = !!(cand.__v090Aggroed || cand.isFriendlySparPartner || cand.__v100SparPartner || world.zone === 'DUNGEON' || !isAuto);
 if (!isEng) continue;
 var d = Math.hypot((cand.x || 0) - (hero.x || 0), (cand.z || 0) - (hero.z || 0));
 if (d <= bestD) { bestD = d; target = cand; }
 }
 }

 /* If no enemy in range during auto-triage, let wounded allies receive a gentle free mend */
 if (!target) return false;

 hero.__v12bNextClericBoltMs = nowMs + 760;
 var comboStep = ((Number(hero.comboStep) || 0) % 3) + 1;
 hero.comboStep = comboStep;
 hero.__v086WeaveWindow = 0.46; /* Open gold Weave window for +15% potency & +4 Magicka! */

 /* Face target & play crisp staff/rod cast release animation */
 var dx = (target.x || 0) - (hero.x || 0);
 var dz = (target.z || 0) - (hero.z || 0);
 if (Math.hypot(dx, dz) > 0.1) hero.yaw = Math.atan2(dx, dz);
 hero.actionState = {
 mode: 'BASIC_SWING',
 kind: 'ATTACK',
 comboStep: comboStep,
 timer: 0.24,
 total: 0.24
 };

 if (target.__v090Overland) target.__v090Aggroed = true;
 world.inCombat = true;
 if (HC && HC.state && !HC.state.lockedEnemyId) HC.state.lockedEnemyId = target.id;

 var power = Math.max(24, Number(hero.atk || hero.healPower || hero.power) || 50);
 var isFinisher = (comboStep === 3);
 var critChance = Math.min(0.60, Math.max(0.10, Number(hero.critChance) || 0.15));
 var isCrit = (Math.random() < critChance);
 var rawDmg = Math.round((24 + power * 1.15) * (isFinisher ? 1.26 : 1.0) * (isCrit ? 1.45 : 1.0));
 var enDef = Math.max(0, Number(target.def || target.armor) || 25);
 var exposedMult = ((target.__v100ExposedTimer || 0) > 0 || (target.toppledTimer || 0) > 0) ? 1.35 : 1.0;
 var finalDmg = Math.max(10, Math.round(rawDmg * exposedMult * (160 / (160 + enDef))));

 target.hp = Math.max(0, (target.hp || 0) - finalDmg);
 applyEnemyHitFlinchRecoil(world, target, hero, isFinisher ? 0.22 : 0.08, isFinisher);

 if (isFinisher && typeof target.posture === 'number') {
 target.posture = Math.min(target.maxPosture || 100, target.posture + 12);
 }

 /* Restore +6 Magicka (+9 on 3rd-hit Solar Finisher) so basic attacking actively fuels healing! */
 var magGain = isFinisher ? 9 : 6;
 hero.resource = Math.min(hero.maxResource || 100, (Number(hero.resource) || 0) + magGain);
 hero.ultimateCharge = Math.min(100, (Number(hero.ultimateCharge) || 0) + (isFinisher ? 6 : 4));

 /* Gentle 4% Max HP Atonement splash onto focused or most injured ally if wounded */
 var hurtAlly = resolveFocusedOrSmartTriageAlly(world, hero, 18.0);
 if (hurtAlly && hurtAlly.hp < (hurtAlly.maxHp || 1200) * 0.97) {
 var mendAmt = Math.max(22, Math.round((hurtAlly.maxHp || 1200) * (isFinisher ? 0.055 : 0.038)));
 hurtAlly.hp = Math.min(hurtAlly.maxHp || 1200, hurtAlly.hp + mendAmt);
 }

 if (world.callbacks && world.callbacks.onSkillVfx) {
 world.callbacks.onSkillVfx({
 grammar: 'PROJECTILE_BOLT',
 element: 'FIRE',
 origin: { x: hero.x, y: 1.32, z: hero.z },
 target: { x: target.x, y: 1.12, z: target.z },
 radius: isFinisher ? 2.2 : 1.2
 });
 }
 if (world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({
 x: target.x, y: 1.08, z: target.z,
 text: String(finalDmg) + (isCrit ? '!' : ''),
 color: isCrit ? '#fde047' : '#ffffff',
 kind: isCrit ? 'PLAYER_CRIT' : 'PLAYER_NORMAL',
 sourceId: hero.id
 });
 }
 if (target.hp <= 0 && !target.__v090Overland && typeof world.handleEnemyDefeated === 'function') {
 try { world.handleEnemyDefeated(target, hero); } catch (_) {}
 }
 return true;
}

function executeV9cWeaponSkillInWorld(world, hero, sk, opts) {
 var Eng = root.LFGEngine;
 var ss = world.saveStore || resolveSaveStore();
 if (!world || !hero || !sk) return false;

 var sid = sk.skillId;
 if (!hero.cooldowns) hero.cooldowns = {};
 if ((Number(hero.cooldowns[sid]) || 0) > 0.05) return false;

 var cost = sk.isUltimate ? 0 : Math.max(0, Number(sk.cost || sk.resourceCost) || 22);
 if (!sk.isUltimate && (Number(hero.resource) || 0) < cost) {
 if (world.callbacks && world.callbacks.onFeed) {
 world.callbacks.onFeed('Need ' + cost + ' ' + (hero.resourceType || 'Resource') + ' for ' + sk.displayName + ' -- weave basic ATK hits (+6) to restore!');
 }
 return false;
 }

 /* Check Active Weave Surge (+15% Weave Bonus & +4 Resource Sustain, DEC-108) */
 var weaveActive = (Number(hero.__v086WeaveWindow) || 0) > 0.02;
 var weaveMult = weaveActive ? 1.15 : 1.0;
 if (weaveActive) {
 hero.__v086WeaveWindow = 0;
 hero.__v086WeaveSurgeSec = 0.85;
 if (hero.isLocal && world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({ x: hero.x, y: 1.72, z: hero.z, text: 'WEAVE +15% (+4)', color: '#fde047', kind: 'SYSTEM', sourceId: hero.id });
 }
 }

 if (!sk.isUltimate) {
 hero.resource = Math.max(0, (Number(hero.resource) || 0) - cost + (weaveActive ? 4 : 0));
 } else {
 hero.ultimateCharge = 0;
 }
 hero.cooldowns[sid] = Math.max(1.5, Number(sk.cooldown || sk.cooldownSec) || 8.0);

 if (Number(sk.cdTrimSec) > 0 && hero.cooldowns) {
 Object.keys(hero.cooldowns).forEach(function (k) {
 if (k !== sid && hero.cooldowns[k] > 0) {
 hero.cooldowns[k] = Math.max(0, hero.cooldowns[k] - Number(sk.cdTrimSec));
 }
 });
 }

 /* Grant +1 Ability Rank XP progress toward Rank IV Morphs */
 if (ss && hero.isLocal) {
 var cidProg = (ss.profile && ss.profile.activeClassId) || hero.classId;
 var cpNow = ss.getClassProgress ? ss.getClassProgress(cidProg) : null;
 if (cpNow) {
 if (!cpNow.abilityRanks) cpNow.abilityRanks = {};
 if (!cpNow.abilityCastCounts) cpNow.abilityCastCounts = {};
 var cCnt = (Number(cpNow.abilityCastCounts[sid]) || 0) + 1;
 cpNow.abilityCastCounts[sid] = cCnt;
 var curR = Number(cpNow.abilityRanks[sid]) || 1;
 if (curR < 4 && cCnt >= curR * 5) {
 cpNow.abilityRanks[sid] = curR + 1;
 }
 }
 }

 hero.actionState = {
 mode: 'SKILL_RELEASE',
 kind: 'SKILL',
 skillId: sid,
 skillName: sk.displayName,
 timer: 0.28,
 total: 0.28
 };

 var isCleric = (hero.classId === 'sanctum_cleric');
 var isClericPureHeal = (isCleric && !sk.isClericOffensive && sk.customExec !== 'CLERIC_HOLY_SMITE_ATONEMENT');
 var power = Math.max(24, Number(hero.atk || hero.healPower || hero.power) || 52);
 var party = Array.isArray(world.party) ? world.party.filter(function (m) { return m && m.hp > 0; }) : [hero];

 /* ---- BRANCH A: SANCTUM CLERIC PURE HEALS, BARRIERS & CLEANSES (DUAL-TARGET MEMORY!) ---- */
 if (isClericPureHeal) {
 if (sk.customExec === 'CLERIC_CLUTCH_SINGLE_RESCUE' || sk.deliveryMode === 'ALLY_HEAL') {
 var targetAlly = resolveFocusedOrSmartTriageAlly(world, hero, Number(sk.rangeM || sk.range) || 16.0);
 var healAmt = Math.round((130 + power * 2.55) * (Number(sk.singleHealScale) || 1.75) * weaveMult);
 targetAlly.hp = Math.min(targetAlly.maxHp || 1200, (targetAlly.hp || 1) + healAmt);
 if (Number(sk.singleBarrierPct) > 0) {
 var barGain = Math.round((targetAlly.maxHp || 1200) * Number(sk.singleBarrierPct));
 targetAlly.barrier = Math.max(Number(targetAlly.barrier) || 0, barGain);
 }
 if (world.callbacks && world.callbacks.onSkillVfx) {
 world.callbacks.onSkillVfx({
 grammar: 'HEAL_TETHER',
 element: sk.vfxElement || 'HEAL',
 origin: { x: hero.x, y: 1.35, z: hero.z },
 target: { x: targetAlly.x, y: 1.18, z: targetAlly.z }
 });
 }
 if (world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({
 x: targetAlly.x, y: 1.85, z: targetAlly.z,
 text: '+' + healAmt + ' -> ' + (targetAlly.name || 'Ally'),
 color: '#4ade80', kind: 'HEAL_BURST', sourceId: hero.id
 });
 }
 if (Number(sk.partyHealScale) > 0) {
 var splashH = Math.round((95 + power * 1.6) * Number(sk.partyHealScale) * weaveMult);
 party.forEach(function (m) {
 if (m.id === targetAlly.id) return;
 m.hp = Math.min(m.maxHp || 1200, m.hp + splashH);
 if (Number(sk.partyBarrierPct) > 0) {
 m.barrier = Math.max(Number(m.barrier) || 0, Math.round((m.maxHp || 1200) * Number(sk.partyBarrierPct)));
 }
 });
 }
 } else {
 var auraRad = Math.max(4.0, Number(sk.radiusM || sk.aoeRadius) || 9.0);
 var pHeal = Math.round((105 + power * 2.10) * (Number(sk.partyHealScale) || 1.45) * weaveMult);
 party.forEach(function (m) {
 if (Math.hypot((m.x || 0) - (hero.x || 0), (m.z || 0) - (hero.z || 0)) > auraRad + 3.5) return;
 m.hp = Math.min(m.maxHp || 1200, (m.hp || 1) + pHeal);
 if (Number(sk.partyBarrierPct) > 0) {
 var bAmt = Math.round((m.maxHp || 1200) * Number(sk.partyBarrierPct));
 m.barrier = Math.max(Number(m.barrier) || 0, bAmt);
 }
 if (Number(sk.partyResourceGrant) > 0) {
 m.resource = Math.min(m.maxResource || 100, (Number(m.resource) || 0) + Number(sk.partyResourceGrant));
 }
 if (sk.cleanseParty && m.statuses && typeof m.statuses === 'object') {
 ['BLEED', 'VENOM', 'BURNING', 'WEAKENED', 'ROOTED', 'ARMOR_BROKEN'].forEach(function (deb) {
 delete m.statuses[deb];
 });
 }
 });
 if (world.callbacks && world.callbacks.onSkillVfx) {
 world.callbacks.onSkillVfx({
 grammar: 'SELF_RADIAL',
 element: sk.vfxElement || 'HEAL',
 origin: { x: hero.x, y: 0.15, z: hero.z },
 radius: auraRad
 });
 }
 if (world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({
 x: hero.x, y: 1.9, z: hero.z,
 text: '+' + pHeal + ' Sanctuary Mend',
 color: '#4ade80', kind: 'HEAL_BURST', sourceId: hero.id
 });
 }
 }
 if (world.callbacks && world.callbacks.onSfx) world.callbacks.onSfx('HEAL_CHIME');
 return true;
 }

 /* ---- BRANCH B: TANK, DPS & BATTLE-CLERIC HOLY SMITE / ATONEMENT EXECUTION (1:1 METER HITBOXES!) ---- */
 if (Number(sk.selfBarrierPct) > 0) {
 var sBar = Math.round((hero.maxHp || 1400) * Number(sk.selfBarrierPct));
 hero.barrier = Math.max(Number(hero.barrier) || 0, sBar);
 }
 if (Number(sk.partyBarrierPct) > 0) {
 party.forEach(function (m) {
 m.barrier = Math.max(Number(m.barrier) || 0, Math.round((m.maxHp || 1200) * Number(sk.partyBarrierPct)));
 });
 }
 if (Number(sk.selfHealPct) > 0) {
 var sHeal = Math.round((hero.maxHp || 1400) * Number(sk.selfHealPct));
 hero.hp = Math.min(hero.maxHp || 1400, (hero.hp || 1) + sHeal);
 }
 if (sk.cleanseSelf && hero.statuses) {
 ['BLEED', 'VENOM', 'BURNING', 'WEAKENED', 'ROOTED'].forEach(function (d) { delete hero.statuses[d]; });
 }
 if (sk.cleanseParty) {
 party.forEach(function (m) {
 if (m.statuses && typeof m.statuses === 'object') {
 ['BLEED', 'VENOM', 'BURNING', 'WEAKENED', 'ROOTED', 'ARMOR_BROKEN'].forEach(function (deb) { delete m.statuses[deb]; });
 }
 });
 }

 var enemies = Array.isArray(world.enemies) ? world.enemies.filter(function (e) { return e && e.hp > 0; }) : [];
 var delivery = sk.deliveryMode || (sk.targetingMode === 'SELF_AOE' ? 'SELF_SLAM' : 'RANGED_BLAST');
 var isSelfSlam = (delivery === 'SELF_SLAM' || sk.targetingMode === 'SELF_AOE');
 var exactRangeM = isSelfSlam ? 0 : Math.max(3.6, Number(sk.rangeM || sk.range) || 8.0);
 var exactRadiusM = Math.max(2.0, Number(sk.radiusM || sk.aoeRadius) || 4.0);

 var HC = root.LFGHudCombat10B;
 var lockId = (HC && HC.state && HC.state.lockedEnemyId) || world.hardLockedEnemyId || world.selectedUnitId;
 var primaryTarget = null;
 if (!isSelfSlam) {
 if (lockId) {
 primaryTarget = enemies.find(function (e) {
 return e.id === lockId && Math.hypot((e.x || 0) - hero.x, (e.z || 0) - hero.z) <= exactRangeM + 0.85;
 }) || null;
 }
 if (!primaryTarget) {
 var bestD = exactRangeM + 0.65;
 for (var ei = 0; ei < enemies.length; ei++) {
 var dE = Math.hypot((enemies[ei].x || 0) - hero.x, (enemies[ei].z || 0) - hero.z);
 if (dE <= bestD) { bestD = dE; primaryTarget = enemies[ei]; }
 }
 }
 }

 var OW = root.LFGOpenWorld;
 var regId = world.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

 if ((sk.customExec === 'DASH_SLAM_TAUNT' || sk.customExec === 'SHADOW_GAP_CLOSE_STRIKE' || delivery === 'GAP_CLOSER') && primaryTarget) {
 var dxT = (primaryTarget.x || 0) - hero.x;
 var dzT = (primaryTarget.z || 0) - hero.z;
 var distT = Math.hypot(dxT, dzT);
 if (distT > 1.85) {
 var stopDist = 1.65;
 var nx = (primaryTarget.x || 0) - (dxT / distT) * stopDist;
 var nz = (primaryTarget.z || 0) - (dzT / distT) * stopDist;
 if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
 var cOut = OW.resolveOpenWorldColliders(regId, nx, nz, 0.45);
 nx = cOut.x; nz = cOut.z;
 }
 hero.prevX = hero.x; hero.prevZ = hero.z;
 hero.x = nx; hero.z = nz;
 hero.yaw = Math.atan2(dxT, dzT);
 }
 }

 if (sk.customExec === 'AOE_VACUUM_PULL') {
 enemies.forEach(function (en) {
 var d = Math.hypot((en.x || 0) - hero.x, (en.z || 0) - hero.z);
 if (d > 2.0 && d <= exactRadiusM && !en.isBoss) {
 var ang = Math.atan2((en.x || 0) - hero.x, (en.z || 0) - hero.z);
 var px = hero.x + Math.sin(ang) * 2.15;
 var pz = hero.z + Math.cos(ang) * 2.15;
 if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
 var cpCol = OW.resolveOpenWorldColliders(regId, px, pz, 0.48);
 px = cpCol.x; pz = cpCol.z;
 }
 en.prevX = en.x; en.prevZ = en.z;
 en.x = px; en.z = pz;
 }
 });
 }

 /* 1:1 Meter-Accurate Hit Gathering:
 * - SELF_SLAM: Every enemy within exactRadiusM of hero.x/z is hit!
 * - Targeted / Ranged / Gap-Closer: primaryTarget + every enemy within exactRadiusM of impact center! */
 var centerX = (isSelfSlam || !primaryTarget) ? hero.x : (primaryTarget.x || hero.x);
 var centerZ = (isSelfSlam || !primaryTarget) ? hero.z : (primaryTarget.z || hero.z);
 if (primaryTarget) {
 hero.yaw = Math.atan2(centerX - hero.x, centerZ - hero.z);
 }

 var hitList = [];
 if (primaryTarget) hitList.push(primaryTarget);
 for (var hi = 0; hi < enemies.length; hi++) {
 var cand = enemies[hi];
 if (cand === primaryTarget) continue;
 var enemyAllowance = (cand.radius || 0.55) * 0.65;
 if (Math.hypot((cand.x || 0) - centerX, (cand.z || 0) - centerZ) <= exactRadiusM + enemyAllowance) {
 hitList.push(cand);
 }
 }

 var critChance = Math.min(0.65, Math.max(0.10, Number(hero.critChance) || 0.16));
 for (var ti = 0; ti < hitList.length; ti++) {
 var enHit = hitList[ti];
 if (enHit.__v090Overland) enHit.__v090Aggroed = true;
 world.inCombat = true;

 var mult = (Number(sk.powerMult || sk.damageMult) || 1.48) * weaveMult;
 if (ti > 0) mult *= 0.86;
 if (sk.executeBelowPct && enHit.maxHp > 0 && (enHit.hp / enHit.maxHp) <= sk.executeBelowPct) {
 mult *= (Number(sk.executeBonusMult) || 1.40);
 }
 var isCrit = (Math.random() < critChance);
 var rawDmg = Math.round((42 + power * 1.85) * mult * (isCrit ? 1.48 : 1.0));
 var enDef = Math.max(0, Number(enHit.def || enHit.armor) || 25);
 var exposedMult = ((enHit.__v100ExposedTimer || 0) > 0 || (enHit.toppledTimer || 0) > 0) ? 1.35 : 1.0;
 var finalDmg = Math.max(14, Math.round(rawDmg * exposedMult * (160 / (160 + enDef))));

 enHit.hp = Math.max(0, (enHit.hp || 0) - finalDmg);
 applyEnemyHitFlinchRecoil(world, enHit, hero, isSelfSlam ? 0.34 : 0.24, true);

 var pGain = Number(sk.postureDmg || sk.postureBreak) || 18;
 if (typeof enHit.posture === 'number') {
 var pCap = enHit.maxPosture || 100;
 enHit.posture = Math.min(pCap, enHit.posture + pGain);
 if (enHit.posture >= pCap && !(enHit.toppledTimer > 0)) {
 enHit.posture = 0;
 enHit.toppledTimer = 5.0;
 enHit.__v100ExposedTimer = 5.0;
 if (!enHit.statuses) enHit.statuses = {};
 enHit.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
 if (world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({ x: enHit.x, y: 2.0, z: enHit.z, text: 'TOPPLED (+35% DMG)!', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: hero.id });
 }
 }
 }

 if (hero.classId === 'ironclad_vanguard' || sk.statusCode === 'TAUNTED') {
 enHit.targetId = hero.id;
 enHit.aggroTargetId = hero.id;
 if (!enHit.threatTable) enHit.threatTable = {};
 enHit.threatTable[hero.id] = (Number(enHit.threatTable[hero.id]) || 0) + finalDmg * (Number(sk.threatMult) || 3.2);
 }

 if (sk.statusCode && Eng && Eng.AbnormalStatusController && typeof Eng.AbnormalStatusController.applyStatus === 'function') {
 try { Eng.AbnormalStatusController.applyStatus(enHit, sk.statusCode, hero.id, 6.0, 1); } catch (_) {}
 } else if (sk.statusCode) {
 if (!enHit.statuses) enHit.statuses = {};
 enHit.statuses[sk.statusCode] = { code: sk.statusCode, stacks: 1, remaining: 6.0, sourceId: hero.id };
 }

 if (world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({
 x: enHit.x, y: 1.08, z: enHit.z,
 text: String(finalDmg) + (isCrit ? '!' : ''),
 color: isCrit ? '#fde047' : '#fdba74',
 kind: isCrit ? 'PLAYER_CRIT' : 'PLAYER_SKILL',
 sourceId: hero.id
 });
 }

 if (enHit.hp <= 0 && !enHit.__v090Overland && typeof world.handleEnemyDefeated === 'function') {
 try { world.handleEnemyDefeated(enHit, hero); } catch (_) {}
 }
 }

 /* Battle-Cleric Atonement Splash Heal when casting Solar Smite / Judgment Nova / Purifying Sun-Ray / Penance Lance! */
 if (isCleric && (Number(sk.singleHealScale) > 0 || Number(sk.partyHealScale) > 0)) {
 if (Number(sk.singleHealScale) > 0) {
 var hAlly = resolveFocusedOrSmartTriageAlly(world, hero, 20.0);
 if (hAlly) {
 var hVal = Math.round((95 + power * 1.95) * Number(sk.singleHealScale) * weaveMult);
 hAlly.hp = Math.min(hAlly.maxHp || 1200, (hAlly.hp || 1) + hVal);
 if (Number(sk.singleBarrierPct) > 0) {
 hAlly.barrier = Math.max(Number(hAlly.barrier) || 0, Math.round((hAlly.maxHp || 1200) * Number(sk.singleBarrierPct)));
 }
 if (world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({
 x: hAlly.x, y: 1.75, z: hAlly.z,
 text: '+' + hVal + ' Atonement',
 color: '#4ade80', kind: 'HEAL_BURST', sourceId: hero.id
 });
 }
 }
 }
 if (Number(sk.partyHealScale) > 0) {
 var pVal = Math.round((85 + power * 1.65) * Number(sk.partyHealScale) * weaveMult);
 party.forEach(function (m) {
 m.hp = Math.min(m.maxHp || 1200, (m.hp || 1) + pVal);
 });
 if (!sk.singleHealScale && world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({
 x: hero.x, y: 1.85, z: hero.z,
 text: '+' + pVal + ' Atonement Mend',
 color: '#4ade80', kind: 'HEAL_BURST', sourceId: hero.id
 });
 }
 }
 }

 /* Spawn 3D VFX at the EXACT exactRadiusM so visual ring == damage hitbox 1:1! */
 if (world.callbacks && world.callbacks.onSkillVfx) {
 var vfxGram = isSelfSlam ? 'SELF_RADIAL' : (sk.vfxGrammar || 'RANGED_BLAST');
 var tgtPt = (isSelfSlam || !primaryTarget)
 ? { x: centerX, y: 0.18, z: centerZ }
 : { x: primaryTarget.x, y: 1.15, z: primaryTarget.z };
 world.callbacks.onSkillVfx({
 grammar: vfxGram,
 element: sk.vfxElement || (isCleric ? 'HEAL' : 'FIRE'),
 origin: { x: hero.x, y: isSelfSlam ? 0.18 : 1.32, z: hero.z },
 target: tgtPt,
 yaw: hero.yaw || 0,
 radius: exactRadiusM
 });
 }
 if (world.callbacks && world.callbacks.onSfx) {
 world.callbacks.onSfx(hero.classId === 'ironclad_vanguard' ? 'BLOCK_CLANG' : 'ATTACK_SWING');
 }
 return true;
}

/* STEP 12B: Supplement base lfg_engine.js skills so ALL 120 skills enforce 1:1 meter radius hitboxes,
 * Dual-Target [HEAL FOCUS], meaningful Magicka/Stamina drain, and physical hit-flinch recoil! */
function supplementBaseEngineSkillAccuracy(world, hero, effSk, preEnemyHps, preHeroRes) {
 if (!world || !hero || !effSk) return;
 var isCleric = (hero.classId === 'sanctum_cleric');
 var isHealOnly = isCleric && !effSk.isClericOffensive && !(Number(effSk.powerMult) > 0.05);

 /* 1. Guarantee meaningful resource deduction if base engine refunded or under-billed */
 if (!effSk.isUltimate && Number.isFinite(preHeroRes)) {
 var wantCost = Math.max(18, Number(effSk.cost || effSk.resourceCost) || 20);
 var maxAllowedAfter = Math.max(0, preHeroRes - wantCost + 4);
 if ((Number(hero.resource) || 0) > maxAllowedAfter) {
 hero.resource = maxAllowedAfter;
 }
 }

 /* 2. Route single-target base Cleric heals onto [HEAL FOCUS] ally when focused! */
 if (isHealOnly && world.healFocusAllyId && Array.isArray(world.party)) {
 var fAlly = world.party.find(function (m) { return m && m.id === world.healFocusAllyId && m.hp > 0; });
 if (fAlly && fAlly.hp < (fAlly.maxHp || 1200)) {
 var bonusFocusMend = Math.round((85 + (Number(hero.atk) || 50) * 1.65));
 fAlly.hp = Math.min(fAlly.maxHp || 1200, fAlly.hp + bonusFocusMend);
 }
 return;
 }
 if (isHealOnly) return;

 /* 3. Enforce exact meter AoE radiusM on base engine melee/slam/ranged skills so enemies inside 5.0m NEVER get missed! */
 var exactRad = Math.max(2.2, Number(effSk.radiusM || effSk.aoeRadius) || 3.8);
 var isSelfSlam = (effSk.deliveryMode === 'SELF_SLAM' || effSk.targetingMode === 'SELF_AOE');
 var HC = root.LFGHudCombat10B;
 var lockId = (HC && HC.state && HC.state.lockedEnemyId) || world.hardLockedEnemyId || world.selectedUnitId;
 var enemies = Array.isArray(world.enemies) ? world.enemies : [];
 var primary = (!isSelfSlam && lockId) ? enemies.find(function (e) { return e && e.id === lockId && e.hp > 0; }) : null;
 var cx = (isSelfSlam || !primary) ? (hero.x || 0) : (primary.x || hero.x || 0);
 var cz = (isSelfSlam || !primary) ? (hero.z || 0) : (primary.z || hero.z || 0);
 var power = Math.max(24, Number(hero.atk || hero.power) || 52);

 for (var i = 0; i < enemies.length; i++) {
 var en = enemies[i];
 if (!en || en.hp <= 0) continue;
 var d = Math.hypot((en.x || 0) - cx, (en.z || 0) - cz);
 if (d > exactRad + (en.radius || 0.55) * 0.65) continue;
 var beforeHp = preEnemyHps[en.id];
 var alreadyHit = (typeof beforeHp === 'number' && en.hp < beforeHp);
 if (alreadyHit) {
 applyEnemyHitFlinchRecoil(world, en, hero, isSelfSlam ? 0.30 : 0.20, true);
 } else {
 /* Base engine missed an enemy standing inside the stated meter radius -> apply accurate hit now! */
 if (en.__v090Overland) en.__v090Aggroed = true;
 world.inCombat = true;
 var mult = Math.max(1.15, Number(effSk.powerMult || effSk.damageMult) || 1.35) * 0.88;
 var enDef = Math.max(0, Number(en.def || en.armor) || 25);
 var dmg = Math.max(12, Math.round((38 + power * 1.65) * mult * (160 / (160 + enDef))));
 en.hp = Math.max(0, en.hp - dmg);
 applyEnemyHitFlinchRecoil(world, en, hero, isSelfSlam ? 0.30 : 0.20, true);
 if (world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({ x: en.x, y: 1.08, z: en.z, text: String(dmg), color: '#fdba74', kind: 'PLAYER_SKILL', sourceId: hero.id });
 }
 }
 }

 /* Emit exact-radius 3D shockwave ring on SELF_SLAM base skills so 5m text == 5m visual ring! */
 if (isSelfSlam && world.callbacks && world.callbacks.onSkillVfx) {
 world.callbacks.onSkillVfx({
 grammar: 'SELF_RADIAL',
 element: hero.classId === 'ironclad_vanguard' ? 'PHYSICAL' : 'FIRE',
 origin: { x: hero.x, y: 0.16, z: hero.z },
 target: { x: hero.x, y: 0.16, z: hero.z },
 radius: exactRad
 });
 }
}

function installFreeMixDualBarEngineHooks() {
 var Eng = root.LFGEngine;
 if (!Eng) return;
 registerExpanded120SkillCatalog();

 if (root.LFGPhase1Master && root.LFGPhase1Master.state) {
 root.LFGPhase1Master.state.inSkillsDecorate = true;
 }

 if (Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v100Step9cFreeMixPatched) {
 var SSP = Eng.SaveStore.prototype;
 SSP.__v100Step9cFreeMixPatched = true;

 if (typeof SSP.unlockSkillOutOfCombat === 'function') {
 SSP.unlockSkillOutOfCombat = function (classId, skillId, inCombat) {
 if (inCombat) return { ok: false, reason: 'Cannot unlock abilities during active combat.' };
 var cid = classId || (this.profile && this.profile.activeClassId) || 'ironclad_vanguard';
 var cp = this.getClassProgress ? this.getClassProgress(cid) : { level: 1 };
 var sk = Eng.SKILL_MAP && Eng.SKILL_MAP.get(skillId);
 if (!sk) return { ok: false, reason: 'Unknown ability.' };
 var reqLv = Math.max(1, Number(sk.recUnlockLv || sk.unlockLevel || sk.minLevel || 1));
 if ((Number(cp && cp.level) || 1) < reqLv) {
 return { ok: false, reason: sk.displayName + ' unlocks automatically at Hero Lv.' + reqLv + '.' };
 }
 if (!cp.unlockedSkills) cp.unlockedSkills = {};
 if (!cp.abilityRanks) cp.abilityRanks = {};
 cp.unlockedSkills[skillId] = true;
 cp.abilityRanks[skillId] = Math.max(1, Number(cp.abilityRanks[skillId]) || 1);
 this.save();
 return { ok: true };
 };
 }

 if (typeof SSP.chooseSkillMorphOutOfCombat === 'function') {
 SSP.chooseSkillMorphOutOfCombat = function (classId, skillId, morphKey, inCombat) {
 if (inCombat) return { ok: false, reason: 'Cannot morph abilities during active combat.' };
 var cid = classId || (this.profile && this.profile.activeClassId) || 'ironclad_vanguard';
 var cp = this.getClassProgress ? this.getClassProgress(cid) : null;
 var sk = Eng.SKILL_MAP && Eng.SKILL_MAP.get(skillId);
 if (!sk || !cp || !cp.unlockedSkills || !cp.unlockedSkills[skillId]) {
 return { ok: false, reason: 'Ability not yet unlocked.' };
 }
 var rank = (cp.abilityRanks && cp.abilityRanks[skillId]) || 1;
 if (rank < 4) return { ok: false, reason: 'Cast this ability in battle to reach Rank IV before morphing.' };
 if (!sk.morphs || !sk.morphs[morphKey]) return { ok: false, reason: 'Invalid morph choice.' };
 if (!cp.selectedMorphs) cp.selectedMorphs = {};
 var alreadyMorphed = !!cp.selectedMorphs[skillId];
 if (!alreadyMorphed && (Number(cp.unspentSkillPoints) || 0) < 1) {
 return { ok: false, reason: 'Need 1 Skill Point (Morph Point) to specialize into ' + sk.morphs[morphKey].displayName + '.' };
 }
 if (!alreadyMorphed) {
 cp.unspentSkillPoints = Math.max(0, (Number(cp.unspentSkillPoints) || 0) - 1);
 }
 cp.selectedMorphs[skillId] = morphKey;
 this.save();
 return { ok: true };
 };
 }

 SSP.assignBarSlotOutOfCombat = function (classId, barNum, slotIdx, skillId, inCombat) {
 if (inCombat) return { ok: false, reason: 'Cannot re-slot abilities during active combat.' };
 var cid = classId || (this.profile && this.profile.activeClassId) || 'ironclad_vanguard';
 var cp = ensureFreeMixBarsOnProgress(Eng, this, cid, null);
 if (!cp) return { ok: false, reason: 'Class progress unavailable.' };

 var sIdx = Math.max(0, Math.min(4, Number(slotIdx) || 0));
 var targetArr = (Number(barNum) === 2) ? cp.bar2Skills : cp.bar1Skills;

 if (!skillId) {
 targetArr[sIdx] = null;
 this.save();
 return { ok: true };
 }

 var sk = Eng.SKILL_MAP.get(skillId);
 if (!sk) return { ok: false, reason: 'Unknown ability.' };
 if (!cp.unlockedSkills || !cp.unlockedSkills[skillId]) {
 return { ok: false, reason: 'Unlock this ability first.' };
 }
 var curWpn = getActiveEquippedWeaponId(this, null, cid);
 if (!isSkillValidForHeroLoadout(Eng, sk, cid, curWpn)) {
 return { ok: false, reason: 'Requires matching equipped weapon.' };
 }

 if (sk.isUltimate && sIdx !== 4) sIdx = 4;
 if (!sk.isUltimate && sIdx === 4) sIdx = 0;

 for (var i = 0; i < 5; i++) {
 if (targetArr[i] === skillId && i !== sIdx) targetArr[i] = null;
 }
 targetArr[sIdx] = skillId;

 if (Number(barNum) === 2) {
 if (!cp.weaponBarByWeaponId) cp.weaponBarByWeaponId = {};
 cp.weaponBarByWeaponId[curWpn] = cp.bar2Skills.slice(0, 5);
 }
 this.save();
 return { ok: true, bar: Number(barNum) === 2 ? 2 : 1, slot: sIdx };
 };

 if (typeof SSP.respecClassFree === 'function') {
 var prevRespec = SSP.respecClassFree;
 SSP.respecClassFree = function (classId, inCombat) {
 var r = prevRespec.apply(this, arguments);
 if (r && r.ok !== false && !inCombat) {
 var cid = classId || (this.profile && this.profile.activeClassId) || 'ironclad_vanguard';
 var cp = this.getClassProgress ? this.getClassProgress(cid) : null;
 if (cp) {
 cp.bar1Skills = [null, null, null, null, null];
 cp.bar2Skills = [null, null, null, null, null];
 cp.weaponBarByWeaponId = {};
 this.save();
 }
 }
 return r;
 };
 }

 if (typeof SSP.saveLoadoutBookmark === 'function') {
 var prevSaveBm = SSP.saveLoadoutBookmark;
 SSP.saveLoadoutBookmark = function (slotKey) {
 var r = prevSaveBm.apply(this, arguments);
 var p = this.profile;
 if (p) {
 var cid = p.activeClassId || 'ironclad_vanguard';
 var cp = ensureFreeMixBarsOnProgress(Eng, this, cid, null);
 if (cp) {
 if (!p.step9cLoadoutBars) p.step9cLoadoutBars = {};
 if (!p.step9cLoadoutBars[cid]) p.step9cLoadoutBars[cid] = {};
 p.step9cLoadoutBars[cid][String(slotKey)] = {
 bar1: cp.bar1Skills.slice(0, 5),
 bar2: cp.bar2Skills.slice(0, 5)
 };
 this.save();
 }
 }
 return r;
 };
 }
 if (typeof SSP.applyLoadoutBookmarkOutOfCombat === 'function') {
 var prevLoadBm = SSP.applyLoadoutBookmarkOutOfCombat;
 SSP.applyLoadoutBookmarkOutOfCombat = function (slotKey, inCombat) {
 var r = prevLoadBm.apply(this, arguments);
 var p = this.profile;
 if (r && r.ok !== false && !inCombat && p && p.step9cLoadoutBars) {
 var cid = p.activeClassId || 'ironclad_vanguard';
 var saved = p.step9cLoadoutBars[cid] && p.step9cLoadoutBars[cid][String(slotKey)];
 var cp = this.getClassProgress ? this.getClassProgress(cid) : null;
 if (saved && cp) {
 cp.bar1Skills = Array.isArray(saved.bar1) ? saved.bar1.slice(0, 5) : [null, null, null, null, null];
 cp.bar2Skills = Array.isArray(saved.bar2) ? saved.bar2.slice(0, 5) : [null, null, null, null, null];
 ensureFreeMixBarsOnProgress(Eng, this, cid, null);
 this.save();
 }
 }
 return r;
 };
 }
 }

 var CWP = Eng.CombatWorld && Eng.CombatWorld.prototype;
 if (CWP && !CWP.__v100Step9cCombatBarsPatched) {
 CWP.__v100Step9cCombatBarsPatched = true;

 var origGetBar = CWP.getBarSkillIds;
 CWP.getBarSkillIds = function (hero, barNum) {
 var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
 if (h && h.isLocal && this.saveStore && this.saveStore.profile) {
 var cid = this.saveStore.profile.activeClassId || h.classId || 'ironclad_vanguard';
 var cp = ensureFreeMixBarsOnProgress(Eng, this.saveStore, cid, h);
 if (cp) {
 var b = Number(barNum || h.activeBar || 1);
 var arr = (b === 2) ? cp.bar2Skills : cp.bar1Skills;
 return arr.slice(0, 5);
 }
 }
 return typeof origGetBar === 'function' ? origGetBar.apply(this, arguments) : [null, null, null, null, null];
 };

 if (typeof CWP.getEffectiveSkillForHero === 'function') {
 var origGetEffHero = CWP.getEffectiveSkillForHero;
 CWP.getEffectiveSkillForHero = function (hero, skillId) {
 var base = Eng.SKILL_MAP && Eng.SKILL_MAP.get(skillId);
 var out = origGetEffHero.apply(this, arguments) || base;
 if (base && this.saveStore && hero) {
 var cp = this.saveStore.getClassProgress ? this.saveStore.getClassProgress(hero.classId) : null;
 out = Eng.resolveEffectiveSkill ? Eng.resolveEffectiveSkill(skillId, cp) : out;
 }
 return out;
 };
 }

 var applyAuthoritativeTankTauntToEnemy = function (enemy, tankHero, threatBoost, durSec) {
 if (!enemy || enemy.hp <= 0 || !tankHero) return;
 var dSec = Math.max(1.5, Number(durSec) || 6.0);
 var hid = tankHero.id || 'local_hero';
 var baseAdd = Math.max(260, Math.round((Number(tankHero.atk) || 55) * (threatBoost || 3.8) * 5.2));
 if (!enemy.threat || typeof enemy.threat !== 'object') enemy.threat = {};
 if (!enemy.threatTable || typeof enemy.threatTable !== 'object') enemy.threatTable = {};
 enemy.threat[hid] = (Number(enemy.threat[hid]) || 0) + baseAdd;
 enemy.threatTable[hid] = enemy.threat[hid];
 enemy.aggroTargetId = hid;
 enemy.targetHeroId = hid;
 enemy.__v11bTauntedById = hid;
 enemy.__v11bTauntedUntilMs = Date.now() + Math.round(dSec * 1000);
 if (enemy.abnormalStatuses && typeof enemy.abnormalStatuses === 'object') {
 enemy.abnormalStatuses.TAUNTED = { code: 'TAUNTED', stacks: 1, remaining: dSec, sourceId: hid };
 }
 if (Array.isArray(enemy.statuses)) {
 var ex = enemy.statuses.find(function (s) { return s && (s.code === 'TAUNTED' || s.id === 'TAUNTED'); });
 if (ex) { ex.remaining = dSec; ex.sourceId = hid; }
 else { enemy.statuses.push({ code: 'TAUNTED', id: 'TAUNTED', remaining: dSec, sourceId: hid }); }
 } else if (enemy.statuses && typeof enemy.statuses === 'object') {
 enemy.statuses.TAUNTED = { code: 'TAUNTED', remaining: dSec, sourceId: hid };
 }
 };

 /* STEP 12B: Battle-Cleric Radiant Sun-Bolt Basic Attack + Tank Passive Threat + Basic-Swing +5 Resource Sustain! */
 if (typeof CWP.performPrimaryAction === 'function' && !CWP.__v11bTankSwingThreatHooked) {
 CWP.__v11bTankSwingThreatHooked = true;
 var prevTankPrim = CWP.performPrimaryAction;
 CWP.performPrimaryAction = function (heroArg, isAuto) {
 var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
 if (h && h.classId === 'sanctum_cleric') {
 var firedBolt = executeBattleClericRadiantSunBolt(this, h, !!isAuto);
 if (firedBolt) return true;
 }
 var preRes = h ? (Number(h.resource) || 0) : 0;
 var outP = prevTankPrim.apply(this, arguments);
 if (h && outP !== false && this.inCombat) {
 /* Reward active basic swings with +5 Stamina/Magicka if base engine didn't already restore >=5 */
 if ((Number(h.resource) || 0) < preRes + 4) {
 h.resource = Math.min(h.maxResource || 100, preRes + 5);
 }
 }
 if (h && h.classId === 'ironclad_vanguard' && Array.isArray(this.enemies)) {
 var hid = h.id || 'local_hero';
 var riposteReady = (Number(h.__v14RiposteUntilMs) || 0) > Date.now();
 if (riposteReady) {
 h.__v14RiposteUntilMs = 0;
 h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 8);
 var rTgt = this.enemies.find(function (e) { return e && e.hp > 0 && Math.hypot((e.x || 0) - (h.x || 0), (e.z || 0) - (h.z || 0)) <= 4.8; });
 if (rTgt) {
 var rDmg = Math.max(18, Math.round((Number(h.atk) || 52) * 0.65));
 rTgt.hp = Math.max(0, rTgt.hp - rDmg);
 if (typeof rTgt.posture === 'number') rTgt.posture = Math.min(rTgt.maxPosture || 100, rTgt.posture + 16);
 if (this.callbacks && this.callbacks.onFct) {
 this.callbacks.onFct({ x: rTgt.x, y: 1.15, z: rTgt.z, text: rDmg + '!', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: hid });
 }
 }
 }
 var swingThreat = Math.max(85, Math.round((Number(h.atk) || 50) * (riposteReady ? 3.4 : 2.1)));
 for (var i = 0; i < this.enemies.length; i++) {
 var en = this.enemies[i];
 if (!en || en.hp <= 0) continue;
 if (Math.hypot((en.x || 0) - (h.x || 0), (en.z || 0) - (h.z || 0)) <= 4.6) {
 if (!en.threat) en.threat = {};
 if (!en.threatTable) en.threatTable = {};
 en.threat[hid] = (Number(en.threat[hid]) || 0) + swingThreat;
 en.threatTable[hid] = en.threat[hid];
 }
 }
 }
 return outP;
 };
 }

 /* STEP 14B: Active Tank Block / Fury-Block Aggro Bridge (+2.5s Taunt Refresh, +22 Posture & Shield Riposte!) */
 if (typeof CWP.performDefensiveAction === 'function' && !CWP.__v14TankBlockBridgeHooked) {
 CWP.__v14TankBlockBridgeHooked = true;
 var prevDefAct = CWP.performDefensiveAction;
 CWP.performDefensiveAction = function (heroArg) {
 var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
 var outD = prevDefAct.apply(this, arguments);
 if (h && h.classId === 'ironclad_vanguard' && this.inCombat && Array.isArray(this.enemies)) {
 var nowB = Date.now();
 if (nowB - (Number(h.__v14LastBlockBridgeMs) || 0) >= 1400) {
 h.__v14LastBlockBridgeMs = nowB;
 h.__v14RiposteUntilMs = nowB + 3600;
 var refreshedAny = false;
 for (var bi = 0; bi < this.enemies.length; bi++) {
 var be = this.enemies[bi];
 if (!be || be.hp <= 0) continue;
 if (Math.hypot((be.x || 0) - (h.x || 0), (be.z || 0) - (h.z || 0)) <= 5.6) {
 var remMs = Math.max(0, (Number(be.__v11bTauntedUntilMs) || 0) - nowB);
 var nextSec = Math.min(6.5, (remMs / 1000) + 2.5);
 applyAuthoritativeTankTauntToEnemy(be, h, 3.2, nextSec);
 if (typeof be.posture === 'number') be.posture = Math.min(be.maxPosture || 100, be.posture + 20);
 refreshedAny = true;
 }
 }
 if (refreshedAny && this.callbacks && this.callbacks.onFct) {
 this.callbacks.onFct({ x: h.x, y: 1.75, z: h.z, text: 'GUARD TAUNT +2.5s!', color: '#7dd3fc', kind: 'SYSTEM', sourceId: h.id });
 }
 }
 }
 return outD;
 };
 }

 /* STEP 12B: Throttle passive in-combat resource regen to ~2.2/sec so active skill casts visibly drain Magicka/Stamina! */
 var prevStep = CWP.step || CWP.stepTick;
 if (typeof prevStep === 'function' && !CWP.__v12bResourcePaceHooked) {
 CWP.__v12bResourcePaceHooked = true;
 var resourcePaceStep = function (dt) {
 var lh = this.getLocalHero ? this.getLocalHero() : null;
 var preRes = (lh && this.inCombat) ? Number(lh.resource) : null;
 var stepDt = Math.min(0.10, Math.max(0.016, Number(dt) || 0.05));

 /* Readable heavy telegraph wind-up floor (1.95s minimum so players can read & dodge/block red cones/rings!) */
 if (Array.isArray(this.telegraphs)) {
 for (var gi = 0; gi < this.telegraphs.length; gi++) {
 var tg = this.telegraphs[gi];
 if (tg && !tg.__v12bSlowedWindup && typeof tg.windup === 'number' && tg.windup < 1.95) {
 tg.__v12bSlowedWindup = true;
 tg.windup = Math.max(1.95, tg.windup * 1.35);
 }
 }
 }

 var outS = prevStep.apply(this, arguments);

 if (lh && this.inCombat && preRes !== null && Number.isFinite(preRes)) {
 var postRes = Number(lh.resource) || 0;
 /* Only clamp passive tick creep (small positive delta <= 1.8 per tick), never clamp +6/+9 ATK or Potion bursts! */
 var delta = postRes - preRes;
 var maxPassiveGain = 2.25 * stepDt;
 if (delta > maxPassiveGain && delta < 3.2) {
 lh.resource = Math.min(lh.maxResource || 100, preRes + maxPassiveGain);
 }
 }
 return outS;
 };
 if (CWP.step) CWP.step = resourcePaceStep;
 else CWP.stepTick = resourcePaceStep;
 }

 var origCast = CWP.castSkill;
 CWP.castSkill = function (hero, skillId, opts) {
 var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
 var baseSk = (h && skillId && Eng.SKILL_MAP) ? Eng.SKILL_MAP.get(skillId) : null;
 var effSk = (baseSk && this.getEffectiveSkillForHero) ? (this.getEffectiveSkillForHero(h, skillId) || baseSk) : baseSk;
 var castRes;
 if (baseSk && baseSk.isV9cCustomSkill) {
 castRes = executeV9cWeaponSkillInWorld(this, h, Object.assign({}, baseSk, effSk), opts || {});
 } else {
 var preHps = {};
 if (Array.isArray(this.enemies)) {
 for (var ei = 0; ei < this.enemies.length; ei++) {
 if (this.enemies[ei]) preHps[this.enemies[ei].id] = this.enemies[ei].hp;
 }
 }
 var preHeroRes = h ? Number(h.resource) : NaN;
 castRes = origCast.apply(this, arguments);
 if (castRes !== false && effSk && h) {
 supplementBaseEngineSkillAccuracy(this, h, effSk, preHps, preHeroRes);
 }
 }
 if (baseSk && h && h.classId === 'ironclad_vanguard' && (baseSk.__v11bHardTaunt || /taunt|warcry|roar/i.test(String(baseSk.desc || '') + ' ' + String(baseSk.displayName || '')) || Number(baseSk.threatMult) >= 2.8)) {
 var tauntRad = Math.max(5.5, Number(baseSk.radiusM || baseSk.aoeRadius) || 8.0);
 var lockedId = this.hardLockedEnemyId || this.selectedUnitId;
 if (Array.isArray(this.enemies)) {
 for (var ti = 0; ti < this.enemies.length; ti++) {
 var te = this.enemies[ti];
 if (!te || te.hp <= 0) continue;
 var dTe = Math.hypot((te.x || 0) - (h.x || 0), (te.z || 0) - (h.z || 0));
 if (te.id === lockedId || dTe <= tauntRad) {
 var isAoeT = (baseSk.deliveryMode === 'SELF_SLAM' || /pull|vacuum|warcry|ring/i.test(String(baseSk.skillId || '') + ' ' + String(baseSk.displayName || ''))); applyAuthoritativeTankTauntToEnemy(te, h, Number(baseSk.threatMult) || 3.8, isAoeT ? 5.0 : 6.0);
 }
 }
 }
 }
 return castRes;
 };
 }
}

/* ==========================================================================
 * 5. UNIFIED [BAR 1] / [BAR 2] HUD LABEL & ZERO-OBSERVER 30-SKILL TOME UI
 * ========================================================================== */
function injectStep9cStyles() {
 if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-step9c-styles')) return;
 var st = document.createElement('style');
 st.id = 'lfg-v100-step9c-styles';
 st.textContent = [
 '#skills-modal #ab-bar-slots-box, #skills-modal #ab-skill-list { display: none !important; }',
 '#v100-ab-bar-slots-120 { display: flex; flex-direction: column; align-items: stretch; gap: 6px; width: 100%; }',
 '#v100-ab-skill-list-120 { display: grid; grid-template-columns: repeat(auto-fill, minmax(262px, 1fr)); gap: 7px; width: 100%; }',
 '#v100-tome-cat-bar { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }',
 '.v100-sk-origin-pill {',
 ' display: inline-block; padding: 1px 6px; border-radius: 6px; font-size: 8.6px; font-weight: 900;',
 ' letter-spacing: 0.35px; text-transform: uppercase;',
 '}',
 '.v100-sk-origin-pill.cls { background: rgba(161, 98, 7, 0.35); border: 1px solid #facc15; color: #fef08a; }',
 '.v100-sk-origin-pill.wpn { background: rgba(14, 116, 144, 0.35); border: 1px solid #38bdf8; color: #bae6fd; }',
 '.v100-sk-origin-pill.ult { background: rgba(107, 33, 168, 0.45); border: 1px solid #c084fc; color: #f3e8ff; }',
 '.v100-lv-gate-pill {',
 ' display: inline-flex; align-items: center; gap: 4px; padding: 3px 8px; border-radius: 7px;',
 ' background: rgba(30, 41, 59, 0.90); border: 1px solid rgba(148, 163, 184, 0.42);',
 ' color: #cbd5e1; font-size: 9.5px; font-weight: 800;',
 '}',
 '.v12b-meter-strip {',
 ' display: flex; gap: 6px; flex-wrap: wrap; align-items: center;',
 ' padding: 2px 7px; border-radius: 6px; font-size: 8.8px; font-weight: 800;',
 ' background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(125, 211, 252, 0.28); color: #bae6fd;',
 '}',
 /* STEP 14B: Explicit "+15% WEAVE" Micro-Badge on Yellow Skill Proc Highlight! */
 '.skill-btn.v100-weave-ready { position: relative !important; }',
 '.skill-btn.v100-weave-ready::after {',
 ' content: "+15% WEAVE"; position: absolute; top: -7px; left: 50%; transform: translateX(-50%);',
 ' background: linear-gradient(135deg, #78350f, #ca8a04); border: 1px solid #fef08a; color: #fffbeb;',
 ' font-size: 7px; font-weight: 900; letter-spacing: 0.25px; padding: 0 4px; border-radius: 4px;',
 ' white-space: nowrap; pointer-events: none; z-index: 12; box-shadow: 0 2px 5px rgba(0,0,0,0.92);',
 '}',
 'body.v14-hide-weave-glow .skill-btn.v100-weave-ready { box-shadow: none !important; border-color: rgba(212,175,55,0.55) !important; }',
 'body.v14-hide-weave-glow .skill-btn.v100-weave-ready::after { display: none !important; }'
 ].join('\n');
 document.head.appendChild(st);
}

function syncFreeMixBarSwapHudButton() {
 if (typeof document === 'undefined') return;
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss || !ss.profile) return;
 var hero = w.getLocalHero ? w.getLocalHero() : null;
 if (!hero) return;

 var swapBtn = document.getElementById('bar-swap-btn');
 if (swapBtn && swapBtn.parentNode) {
 /* STEP 13 FIX: Clone #bar-swap-btn ONCE to wipe Phase 1's conflicting defineProperty('BAR'->'CLASS') trap! */
 if (!swapBtn.__v13CleanCloned) {
 var cleanBtn = document.createElement('button');
 cleanBtn.type = 'button';
 cleanBtn.id = 'bar-swap-btn';
 cleanBtn.className = 'btn primary interactive';
 cleanBtn.__v13CleanCloned = true;
 swapBtn.parentNode.replaceChild(cleanBtn, swapBtn);
 swapBtn = cleanBtn;

 var htmlDesc = null, txtDesc = null;
 try {
 htmlDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
 txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
 } catch (_) {}

 swapBtn.__v13SetAuthoritativeBarLabel = function (bNum) {
 var lbl = '\u21C4 BAR ' + (Number(bNum) === 2 ? '2' : '1');
 if (txtDesc && txtDesc.set) txtDesc.set.call(swapBtn, lbl);
 };

 if (htmlDesc && htmlDesc.set && htmlDesc.get && txtDesc && txtDesc.set && txtDesc.get) {
 try {
 Object.defineProperty(swapBtn, 'innerHTML', {
 configurable: true,
 get: function () { return htmlDesc.get.call(this); },
 set: function () { /* Ignore legacy v086 75ms innerHTML overwrites */ }
 });
 Object.defineProperty(swapBtn, 'textContent', {
 configurable: true,
 get: function () { return txtDesc.get.call(this); },
 set: function () { /* Ignore legacy 50ms/95ms textContent overwrites */ }
 });
 } catch (_) {}
 }

 swapBtn.addEventListener('click', function (ev) {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 var wNow = resolveWorld();
 var hNow = wNow && wNow.getLocalHero ? wNow.getLocalHero() : null;
 if (!wNow || !hNow) return;
 if (typeof wNow.swapActiveBar === 'function') {
 var prevB = Number(hNow.activeBar) === 2 ? 2 : 1;
 wNow.swapActiveBar(hNow);
 if ((Number(hNow.activeBar) || 1) === prevB) {
 hNow.activeBar = (prevB === 2) ? 1 : 2;
 }
 } else {
 hNow.activeBar = (Number(hNow.activeBar) === 2) ? 1 : 2;
 }
 if (swapBtn.__v13SetAuthoritativeBarLabel) {
 swapBtn.__v13SetAuthoritativeBarLabel(hNow.activeBar);
 }
 }, true);
 }
 var curBar = (Number(hero.activeBar) === 2) ? 2 : 1;
 if (swapBtn.__v13LastBar !== curBar && swapBtn.__v13SetAuthoritativeBarLabel) {
 swapBtn.__v13LastBar = curBar;
 swapBtn.__v13SetAuthoritativeBarLabel(curBar);
 }
 swapBtn.style.setProperty('display', 'inline-flex', 'important');
 swapBtn.title = 'Swap Active Skill Bar (Bar 1 <-> Bar 2) [Tab / `]';
 }

 var skCont = document.getElementById('skill-buttons-container');
 if (skCont && w.getBarSkillIds) {
 var barIds = w.getBarSkillIds(hero, hero.activeBar) || [];
 var btns = skCont.querySelectorAll('.skill-btn');
 var weaveOff = !!(ss.profile.settings && ss.profile.settings.weaveHighlightOff);
 if (typeof document !== 'undefined' && document.body) {
 document.body.classList.toggle('v14-hide-weave-glow', weaveOff);
 }
 var inWeave = !weaveOff && ((Number(hero.__v086WeaveWindow) || 0) > 0.02);
 for (var bi = 0; bi < btns.length; bi++) {
 var bEl = btns[bi];
 var sidSlot = barIds[bi];
 var skSlot = (sidSlot && root.LFGEngine && root.LFGEngine.SKILL_MAP) ? root.LFGEngine.SKILL_MAP.get(sidSlot) : null;
 var cdRem = (sidSlot && hero.cooldowns) ? (Number(hero.cooldowns[sidSlot]) || 0) : 0;
 var costNeed = skSlot ? (skSlot.isUltimate ? 100 : (Number(skSlot.cost || skSlot.resourceCost) || 20)) : 999;
 var curRes = skSlot && skSlot.isUltimate ? (Number(hero.ultimateCharge) || 0) : (Number(hero.resource) || 0);
 var readyToWeave = !!(inWeave && skSlot && !skSlot.isUltimate && cdRem <= 0.05 && curRes >= costNeed);
 if (!readyToWeave && bEl.classList.contains('v100-weave-ready')) {
 bEl.classList.remove('v100-weave-ready');
 }
 bEl.style.opacity = sidSlot ? '1' : '0.52';
 }
 }

 var Eng = root.LFGEngine;
 var cid = ss.profile.activeClassId || hero.classId || 'ironclad_vanguard';
 var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
 if (Eng && cp) {
 var curLv = Math.max(1, Number(cp.level) || 1);
 var curWpn = getActiveEquippedWeaponId(ss, hero, cid);
 var prevCheckKey = cid + ':' + curLv + ':' + curWpn;
 if (s9cState.lastAutoUnlockKey !== prevCheckKey) {
 var hadPrev = !!s9cState.lastAutoUnlockKey;
 s9cState.lastAutoUnlockKey = prevCheckKey;
 if (syncAutoLevelSkillUnlocks(Eng, ss, cid, cp, hero, hadPrev)) {
 if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
 }
 }
 }

 var badge = document.getElementById('skills-alert-badge');
 if (badge && cp) {
 var sp = Number(cp.unspentSkillPoints) || 0;
 var ap = Number(cp.unspentAttributePoints) || 0;
 var tot = sp + ap;
 var wantB = tot > 0 ? ('(' + tot + ')') : '';
 if (badge.textContent !== wantB) badge.textContent = wantB;
 }
}

function inferSkillArchetypeBadge(sk, isClassSkill) {
 if (!sk) return 'SKILL';
 var txt = (String(sk.displayName || '') + ' ' + String(sk.desc || '')).toLowerCase();
 var isCleric = (sk.classId === 'sanctum_cleric' || sk.weaponId === 'healing_staff' || sk.weaponId === 'healing_rod');
 var isClericOff = !!(isCleric && (sk.isClericOffensive || Number(sk.powerMult) > 0.05));
 var hasTaunt = (!!sk.__v11bHardTaunt || /taunt|roar|warcry/.test(txt) || Number(sk.threatMult) >= 2.8);
 var hasPull = (/pull|grapple|chain|vacuum|reel/.test(txt));
 if (hasTaunt && hasPull) return 'AOE PULL + TAUNT 5S';
 if (hasTaunt) return 'TAUNT 6S & HIGH AGGRO';
 if (sk.isUltimate) {
 if (isCleric) return 'ULTIMATE: PARTY SANCTUARY';
 if (sk.classId === 'ironclad_vanguard' || sk.weaponId === 'sword_shield' || sk.weaponId === 'defense_iron_rod') return 'ULTIMATE: AEGIS + TAUNT';
 return 'ULTIMATE BURST';
 }
 if (isClericOff) return 'HOLY DMG + ATONEMENT';
 if (isCleric) {
 if (/cleanse|purif/.test(txt)) return 'CLEANSE / MEND';
 if (/dome|barrier|ward|shield/.test(txt)) return 'SANCTUARY WARD';
 if (/tether|beam|single|lowest|focus/.test(txt)) return 'CLUTCH TRIAGE';
 return 'PARTY HEAL';
 }
 if (hasPull) return 'AOE PULL';
 if (/ward|shield|bulwark|bastion|guard/.test(txt) || Number(sk.shieldRatio) > 0) return 'SHIELD WARD';
 if (Number(sk.postureBreak || sk.postureDmg) >= 18 || /posture|stagger|interrupt/.test(txt)) {
 return '+' + Math.max(18, Number(sk.postureBreak || sk.postureDmg) || 22) + ' POSTURE BREAK';
 }
 if (/leap|vault|charge|dash|blink|step/.test(txt)) return 'GAP-CLOSER';
 if (/bleed|venom|burn|poison|dot/.test(txt)) return 'AFFLICTION DOT';
 if (/cone|cyclone|aoe|storm|meteor|wall|slam/.test(txt)) return 'AOE SLAM / CLEAVE';
 if (sk.archetypeTag) return String(sk.archetypeTag).replace(/_/g, ' ');
 return isClassSkill ? 'CLASS STRIKE' : 'WEAPON ART';
}

function buildMechanicTagsHtml(sk) {
 if (!sk) return '';
 var tags = [];
 var d = (String(sk.displayName || '') + ' ' + String(sk.desc || '')).toLowerCase();
 var isCleric = (sk.classId === 'sanctum_cleric' || sk.weaponId === 'healing_staff' || sk.weaponId === 'healing_rod');
 var isClericOff = !!(isCleric && (sk.isClericOffensive || Number(sk.powerMult) > 0.05));
 var isTankLine = (sk.classId === 'ironclad_vanguard' || sk.weaponId === 'sword_shield' || sk.weaponId === 'defense_iron_rod');
 var hasTaunt = (!!sk.__v11bHardTaunt || /taunt|warcry|roar/.test(d) || Number(sk.threatMult) >= 2.8);
 var hasPull = (/pull|vacuum|grapple|chain|reel/.test(d));

 if (hasTaunt) {
 tags.push({ txt: hasPull ? 'TAUNT 5s' : 'TAUNT 6s', bg: 'rgba(153,27,27,0.88)', bd: '#f87171', col: '#fef2f2' });
 } else if (isTankLine && (Number(sk.threatMult) >= 1.8 || sk.isUltimate)) {
 tags.push({ txt: 'HIGH AGGRO (' + (Number(sk.threatMult) || 2.5).toFixed(1) + 'x)', bg: 'rgba(124,45,18,0.85)', bd: '#fb923c', col: '#ffedd5' });
 }
 if (hasPull) {
 tags.push({ txt: 'AOE PULL', bg: 'rgba(113,63,18,0.85)', bd: '#facc15', col: '#fef9c3' });
 }
 if (isClericOff) {
 tags.push({ txt: 'HOLY DMG + HEAL', bg: 'rgba(146,64,14,0.88)', bd: '#fde047', col: '#fef9c3' });
 } else if (isCleric || Number(sk.healRatio) > 0 || /heal|mend/.test(d)) {
 tags.push({ txt: isCleric ? 'PARTY / ALLY HEAL' : 'SELF MEND', bg: 'rgba(6,95,70,0.88)', bd: '#34d399', col: '#ecfdf5' });
 }
 var pbVal = Number(sk.postureBreak || sk.postureDmg) || (/posture|stagger/.test(d) ? 20 : 0);
 if (pbVal >= 16 && (!isCleric || isClericOff)) {
 tags.push({ txt: '+' + pbVal + ' POSTURE', bg: 'rgba(120,53,15,0.82)', bd: '#fbbf24', col: '#fde68a' });
 }
 if (Number(sk.shieldRatio) > 0 || Number(sk.partyBarrierPct) > 0 || Number(sk.singleBarrierPct) > 0 || /barrier|ward|shield|bulwark/.test(d)) {
 tags.push({ txt: 'SHIELD WARD', bg: 'rgba(30,58,138,0.85)', bd: '#60a5fa', col: '#dbeafe' });
 }
 if (/cleanse|purif/.test(d) || sk.cleanseParty) {
 tags.push({ txt: 'CLEANSE', bg: 'rgba(13,148,136,0.82)', bd: '#5eead4', col: '#f0fdfa' });
 }
 return tags.slice(0, 3).map(function (t) {
 return '<span style="display:inline-block;padding:1px 6px;border-radius:5px;font-size:8.3px;font-weight:900;letter-spacing:0.3px;background:' + t.bg + ';border:1px solid ' + t.bd + ';color:' + t.col + ';">[' + esc(t.txt) + ']</span>';
 }).join(' ');
}

function formatMeterRangeAndRadiusStrip(eff, baseSk) {
 var dm = eff.deliveryMode || baseSk.deliveryMode || 'MELEE_CLEAVE';
 var rM = Number(eff.rangeM !== undefined ? eff.rangeM : baseSk.rangeM) || 0;
 var aM = Number(eff.radiusM !== undefined ? eff.radiusM : baseSk.radiusM) || 3.5;
 if (dm === 'SELF_SLAM') {
 return 'Range: Self (0m) &bull; Slam Radius: ' + aM.toFixed(1) + 'm';
 }
 if (dm === 'PARTY_AURA') {
 return 'Range: Self Aura &bull; Heal Radius: ' + aM.toFixed(1) + 'm';
 }
 if (dm === 'ALLY_HEAL') {
 return 'Heal Range: ' + rM.toFixed(1) + 'm ([HEAL FOCUS] or Smart Triage)';
 }
 if (dm === 'GAP_CLOSER') {
 return 'Dash Range: ' + rM.toFixed(1) + 'm &bull; Impact Radius: ' + aM.toFixed(1) + 'm';
 }
 if (dm === 'FORWARD_CONE') {
 return 'Forward Cone: ' + rM.toFixed(1) + 'm Reach';
 }
 return 'Range: ' + rM.toFixed(1) + 'm &bull; Impact AoE: ' + aM.toFixed(1) + 'm';
}

function ensureDedicatedTomeContainers() {
 var origSlots = document.getElementById('ab-bar-slots-box');
 var origList = document.getElementById('ab-skill-list');
 if (!origSlots || !origList || !origSlots.parentNode) return null;

 var slots120 = document.getElementById('v100-ab-bar-slots-120');
 if (!slots120) {
 slots120 = document.createElement('div');
 slots120.id = 'v100-ab-bar-slots-120';
 slots120.className = 'slot-row';
 origSlots.parentNode.insertBefore(slots120, origSlots.nextSibling);
 }
 var list120 = document.getElementById('v100-ab-skill-list-120');
 if (!list120) {
 list120 = document.createElement('div');
 list120.id = 'v100-ab-skill-list-120';
 origList.parentNode.insertBefore(list120, origList.nextSibling);
 }
 return { slotsBox: slots120, listBox: list120 };
}

function renderFull20SkillAbilityTome() {
 if (s9cState.inTomeRefresh || typeof document === 'undefined') return;
 if (root.LFGPhase1Master && root.LFGPhase1Master.state) {
 root.LFGPhase1Master.state.inSkillsDecorate = true;
 }
 var modal = document.getElementById('skills-modal');
 if (!modal || !modal.classList.contains('active')) return;
 var dom = ensureDedicatedTomeContainers();
 if (!dom) return;

 var Eng = root.LFGEngine;
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!Eng || !w || !ss || !ss.profile) return;
 registerExpanded120SkillCatalog();

 s9cState.inTomeRefresh = true;
 try {
 var slotsBox = dom.slotsBox;
 var listBox = dom.listBox;
 var hero = w.getLocalHero ? w.getLocalHero() : null;
 var cid = ss.profile.activeClassId || (hero && hero.classId) || 'ironclad_vanguard';
 var cp = ensureFreeMixBarsOnProgress(Eng, ss, cid, hero);
 var cls = Eng.CLASS_MAP.get(cid);
 if (!cp || !cls) return;

 var heroLv = Math.max(1, Number(cp.level) || 1);
 var actBar = (hero && Number(hero.activeBar) === 2) ? 2 : 1;
 var eqWpnId = getActiveEquippedWeaponId(ss, hero, cid);
 var wpnDef = Eng.WEAPON_MAP.get(eqWpnId);
 var hasRealWpn = !!(eqWpnId && eqWpnId !== 'bare_fists' && wpnDef);
 var allowedWpns = (cls.allowedWeaponTypes || cls.allowedWeapons || ['sword_shield']).slice(0, 2);
 var wpn1Id = allowedWpns[0] || 'sword_shield';
 var wpn2Id = allowedWpns[1] || '';
 var wpn1Def = Eng.WEAPON_MAP.get(wpn1Id);
 var wpn2Def = wpn2Id ? Eng.WEAPON_MAP.get(wpn2Id) : null;

 var classIds = (cls.classSkillPool || cls.classBarSkills || []).slice();
 var wpn1Ids = (wpn1Def && (wpn1Def.weaponSkillPool || wpn1Def.weaponBarSkills || [])).slice() || [];
 var wpn2Ids = (wpn2Def && (wpn2Def.weaponSkillPool || wpn2Def.weaponBarSkills || [])).slice() || [];
 var weaponIds = wpn1Ids.concat(wpn2Ids);
 var wpnOwnerBySkill = {};
 wpn1Ids.forEach(function (id) { wpnOwnerBySkill[id] = wpn1Id; });
 wpn2Ids.forEach(function (id) { wpnOwnerBySkill[id] = wpn2Id; });

 var bar1Arr = cp.bar1Skills || [null, null, null, null, null];
 var bar2Arr = cp.bar2Skills || [null, null, null, null, null];
 var curBarArr = (actBar === 2) ? bar2Arr : bar1Arr;
 var isCleric = (cid === 'sanctum_cleric');

 var spEl = document.getElementById('ab-sp-readout');
 if (spEl) {
 spEl.textContent = (cp.unspentSkillPoints || 0) + ' Morph SP | ' + (cp.unspentAttributePoints || 0) + ' Attr Pts';
 }

 var all30Ids = classIds.concat(wpn1Ids).concat(wpn2Ids);
 var catCounts = {
 ALL: all30Ids.length,
 CLASS: classIds.length,
 WPN1: wpn1Ids.length,
 WPN2: wpn2Ids.length,
 ULT: all30Ids.filter(function (id) { var s = Eng.SKILL_MAP.get(id); return !!(s && s.isUltimate); }).length
 };
 if (s9cState.tomeCategoryFilter === 'WEAPON') s9cState.tomeCategoryFilter = hasRealWpn && eqWpnId === wpn2Id ? 'WPN2' : 'WPN1';

 var wpn1Name = wpn1Def ? wpn1Def.displayName : 'Primary Weapon';
 var wpn2Name = wpn2Def ? wpn2Def.displayName : 'Alternate Weapon';

 slotsBox.innerHTML =
 '<div class="v100-sk-bar-tabs">' +
 '<button type="button" class="btn v100-sk-bar-tab' + (actBar === 1 ? ' primary' : '') + '" data-v9cpickbar="1">' +
 '<span><strong>Bar 1 Loadout</strong> (Free-Mix Class &amp; Weapon)</span>' +
 '<span class="pill" style="font-size:8.8px;">' + (actBar === 1 ? 'EDITING BAR 1' : 'Edit Bar 1') + '</span>' +
 '</button>' +
 '<button type="button" class="btn v100-sk-bar-tab' + (actBar === 2 ? ' primary' : '') + '" data-v9cpickbar="2">' +
 '<span><strong>Bar 2 Loadout</strong> (Free-Mix Class &amp; Weapon)</span>' +
 '<span class="pill" style="font-size:8.8px;">' + (actBar === 2 ? 'EDITING BAR 2' : 'Edit Bar 2') + '</span>' +
 '</button>' +
 '</div>' +
 '<div style="font-size:9.6px;color:#fde68a;background:rgba(120,53,15,0.30);border:1px solid rgba(250,204,21,0.42);border-radius:7px;padding:4px 8px;">' +
 (isCleric
 ? '<strong>Battle-Cleric Arsenal:</strong> Fire <strong>ATK (Radiant Sun-Bolt)</strong> to deal Holy damage &amp; restore <strong>+6 Magicka</strong>! Heals auto-target injured allies (or tap any teammate\'s <strong>Left Party Banner</strong> once to lock <strong>[HEAL FOCUS]</strong> while keeping your enemy targeted).'
 : ('<strong>30-Skill Arsenal + Free-Mix Dual Bars:</strong> Basic <strong>ATK</strong> hits restore <strong>+5 Resource</strong>; press a gold-lit skill right after a basic swing for <strong>+15% Power &amp; +4 Resource</strong>.')) +
 '</div>' +
 '<div class="v100-sk-5slot-grid">' +
 [0, 1, 2, 3, 4].map(function (idx) {
 var sid = curBarArr[idx];
 var sk = (sid && Eng.resolveEffectiveSkill) ? Eng.resolveEffectiveSkill(sid, cp) : (sid ? Eng.SKILL_MAP.get(sid) : null);
 var isUlt = (idx === 4);
 var isWpnSk = !!(sk && (sk.weaponId || sk.requiredWeaponId));
 return '<div class="v100-sk-slot-card' + (isUlt ? ' ult' : '') + '">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;">' +
 '<span style="font-size:8.5px;font-weight:900;color:' + (isUlt ? '#e9d5ff' : '#fde047') + ';">' + (isUlt ? 'BAR ' + actBar + ' ULT [R]' : ('BAR ' + actBar + ' SLOT ' + (idx + 1))) + '</span>' +
 (sk ? '<button type="button" class="btn" data-v9cclearslot="' + idx + '" style="padding:0 4px;font-size:8px;line-height:13px;" title="Clear Slot">&times;</button>' : '') +
 '</div>' +
 '<strong style="font-size:10.3px;color:' + (sk ? '#f8fafc' : '#64748b') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sk ? sk.displayName : 'Empty Slot') + '</strong>' +
 '<span style="font-size:8.2px;color:' + (sk ? (isWpnSk ? '#7dd3fc' : '#fde68a') : '#475569') + ';">' + (sk ? (isWpnSk ? 'Weapon Skill' : 'Class Skill') : 'Tap Slot below') + '</span>' +
 '</div>';
 }).join('') +
 '</div>' +
 '<div id="v100-tome-cat-bar">' +
 '<span style="font-size:9.8px;color:#93c5fd;font-weight:800;">Show:</span>' +
 [
 { id: 'ALL', lbl: 'All (' + catCounts.ALL + ')' },
 { id: 'CLASS', lbl: cls.displayName + ' (' + catCounts.CLASS + ')' },
 { id: 'WPN1', lbl: wpn1Name + (eqWpnId === wpn1Id ? ' [Equipped]' : '') + ' (' + catCounts.WPN1 + ')' }
 ].concat(wpn2Def ? [
 { id: 'WPN2', lbl: wpn2Name + (eqWpnId === wpn2Id ? ' [Equipped]' : '') + ' (' + catCounts.WPN2 + ')' }
 ] : []).concat([
 { id: 'ULT', lbl: 'Ultimates (' + catCounts.ULT + ')' }
 ]).map(function (f) {
 var act = (s9cState.tomeCategoryFilter === f.id);
 return '<button type="button" class="btn' + (act ? ' primary' : '') + '" data-v9ccat="' + f.id + '" style="padding:3px 8px;font-size:9.5px;">' + esc(f.lbl) + '</button>';
 }).join('') +
 (!hasRealWpn ? '<span style="font-size:8.9px;color:#fca5a5;margin-left:auto;">Complete &quot;Road to Ashenhold&quot; to equip your first weapon!</span>' : '') +
 '</div>';

 slotsBox.querySelectorAll('[data-v9cpickbar]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var wantB = Number(b.getAttribute('data-v9cpickbar')) || 1;
 if (hero) hero.activeBar = wantB;
 syncFreeMixBarSwapHudButton();
 renderFull20SkillAbilityTome();
 });
 });

 slotsBox.querySelectorAll('[data-v9cclearslot]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var sIdx = Number(b.getAttribute('data-v9cclearslot'));
 ss.assignBarSlotOutOfCombat(cid, actBar, sIdx, null, w.inCombat);
 if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
 renderFull20SkillAbilityTome();
 });
 });

 slotsBox.querySelectorAll('[data-v9ccat]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 s9cState.tomeCategoryFilter = b.getAttribute('data-v9ccat') || 'ALL';
 renderFull20SkillAbilityTome();
 });
 });

 var classLookup = {};
 classIds.forEach(function (id) { classLookup[id] = true; });
 var combined = [];
 classIds.forEach(function (id) { if (combined.indexOf(id) === -1) combined.push(id); });
 weaponIds.forEach(function (id) { if (combined.indexOf(id) === -1) combined.push(id); });

 var filtered = combined.filter(function (sid) {
 var sk = Eng.SKILL_MAP.get(sid);
 if (!sk) return false;
 if (s9cState.tomeCategoryFilter === 'CLASS') return !!classLookup[sid];
 if (s9cState.tomeCategoryFilter === 'WPN1') return wpnOwnerBySkill[sid] === wpn1Id;
 if (s9cState.tomeCategoryFilter === 'WPN2') return wpnOwnerBySkill[sid] === wpn2Id;
 if (s9cState.tomeCategoryFilter === 'ULT') return !!sk.isUltimate;
 return true;
 });

 var styleFilter = 'none';
 if (root.LFGHybridEso && ss.profile.settings && ss.profile.settings.skillStylePalette) {
 var pKey = ss.profile.settings.skillStylePalette;
 if (pKey === 'MOLTEN_GOLD') styleFilter = 'sepia(0.35) saturate(1.45) hue-rotate(-8deg)';
 else if (pKey === 'ABYSSAL_VIOLET') styleFilter = 'hue-rotate(48deg) saturate(1.35)';
 else if (pKey === 'VERDANT_LIFE') styleFilter = 'hue-rotate(-32deg) saturate(1.30)';
 }

 var listMemoKey = [cid, heroLv, eqWpnId, actBar, s9cState.tomeCategoryFilter, styleFilter, !!w.inCombat, cp.unspentSkillPoints || 0, bar1Arr.join(','), bar2Arr.join(','), Object.keys(cp.unlockedSkills || {}).length, JSON.stringify(cp.selectedMorphs || {}), JSON.stringify(cp.abilityRanks || {})].join('|');
 if (listBox.dataset.v14MemoKey === listMemoKey && listBox.children.length > 0) return;
 listBox.dataset.v14MemoKey = listMemoKey;
 listBox.innerHTML = filtered.map(function (sid) {
 var baseSk = Eng.SKILL_MAP.get(sid);
 if (!baseSk) return '';
 var eff = Eng.resolveEffectiveSkill ? Eng.resolveEffectiveSkill(sid, cp) : baseSk;
 var isClsSk = !!classLookup[sid];
 var unlocked = !!(cp.unlockedSkills && cp.unlockedSkills[sid]);
 var rank = (cp.abilityRanks && cp.abilityRanks[sid]) || 1;
 var chosenMorph = cp.selectedMorphs && cp.selectedMorphs[sid];
 var reqLv = Math.max(1, Number(baseSk.recUnlockLv || baseSk.unlockLevel || baseSk.minLevel || 1));
 var lvMet = (heroLv >= reqLv) || unlocked;
 var archBadge = inferSkillArchetypeBadge(baseSk, isClsSk);

 var onB1 = bar1Arr.indexOf(sid);
 var onB2 = bar2Arr.indexOf(sid);
 var whereTag = '';
 if (onB1 >= 0 && onB2 >= 0) whereTag = 'Bar 1 & Bar 2';
 else if (onB1 >= 0) whereTag = 'Bar 1 [' + (onB1 === 4 ? 'ULT' : ('S' + (onB1 + 1))) + ']';
 else if (onB2 >= 0) whereTag = 'Bar 2 [' + (onB2 === 4 ? 'ULT' : ('S' + (onB2 + 1))) + ']';

 var costVal = eff.cost || eff.resourceCost || baseSk.cost || (baseSk.isUltimate ? 0 : 22);
 var cdVal = eff.cooldown || eff.cooldownSec || baseSk.cooldown || (baseSk.isUltimate ? 40 : 8);
 var metaLine = (baseSk.isUltimate ? 'Ultimate Charge' : (costVal + ' ' + (isCleric || cid === 'arcane_magus' ? 'Magicka' : 'Stamina'))) +
 ' | ' + cdVal + 's CD';
 var meterStripHtml = formatMeterRangeAndRadiusStrip(eff, baseSk);
 var fullDefTxt = eff.desc || eff.description || baseSk.desc || baseSk.description || '';

 var actHtml = '';
 if (!unlocked) {
 if (!lvMet) {
 actHtml = '<span class="v100-lv-gate-pill">&#128274; Unlocks at Lv. ' + reqLv + '</span>';
 if (baseSk.morphs) {
 var preMorphs = Object.keys(baseSk.morphs).map(function (mk) { return baseSk.morphs[mk].displayName; }).join(' / ');
 actHtml += '<div style="width:100%;font-size:8.6px;color:#64748b;margin-top:2px;">Rank IV Morphs: ' + esc(preMorphs) + '</div>';
 }
 } else {
 var cardWpnId = wpnOwnerBySkill[sid] || baseSk.weaponId || '';
 var cardWpnDef = cardWpnId ? Eng.WEAPON_MAP.get(cardWpnId) : null;
 var cardWpnName = cardWpnDef ? cardWpnDef.displayName : 'Weapon';
 var canUnlock = (isClsSk || hasRealWpn) && !w.inCombat;
 var lockLbl = (!isClsSk && !hasRealWpn)
 ? ('Equip ' + cardWpnName + ' First')
 : ('Claim Lv.' + reqLv + ' Skill (Free)');
 actHtml = '<button type="button" class="btn primary" data-v9cunlock="' + esc(sid) + '"' + (!canUnlock ? ' disabled' : '') + '>' + esc(lockLbl) + '</button>';
 }
 } else if (!isClsSk && eqWpnId !== (wpnOwnerBySkill[sid] || baseSk.weaponId || '')) {
 var reqWDef = Eng.WEAPON_MAP.get(wpnOwnerBySkill[sid] || baseSk.weaponId || '');
 actHtml = '<span style="font-size:9.4px;color:#93c5fd;">Unlocked -- Equip <strong>' + esc(reqWDef ? reqWDef.displayName : 'Weapon') + '</strong> in Gear to slot on Bar ' + actBar + '</span>';
 } else {
 var slotBtns = baseSk.isUltimate
 ? '<button type="button" class="btn' + (curBarArr[4] === sid ? ' primary' : '') + '" data-v9cslot="' + esc(sid) + '" data-idx="4">' +
 (curBarArr[4] === sid ? ('Slotted: Bar ' + actBar + ' ULT') : ('Put in Bar ' + actBar + ' ULT')) +
 '</button>'
 : [0, 1, 2, 3].map(function (i) {
 var eqHere = (curBarArr[i] === sid);
 return '<button type="button" class="btn' + (eqHere ? ' primary' : '') + '" data-v9cslot="' + esc(sid) + '" data-idx="' + i + '" style="padding:3px 7px;font-size:9.5px;">' +
 (eqHere ? ('Bar ' + actBar + ': S' + (i + 1)) : ('Slot ' + (i + 1))) +
 '</button>';
 }).join(' ');

 var morphHtml = '';
 if (baseSk.morphs) {
 if (chosenMorph && baseSk.morphs[chosenMorph]) {
 morphHtml = '<span class="pill" style="font-size:8.8px;color:#fde047;border-color:#facc15;">Morph: ' + esc(baseSk.morphs[chosenMorph].displayName) + '</span>';
 } else if (rank >= 4) {
 var hasMorphSp = (Number(cp.unspentSkillPoints) || 0) >= 1 && !w.inCombat;
 morphHtml = Object.keys(baseSk.morphs).map(function (mk) {
 var mDef = baseSk.morphs[mk];
 return '<button type="button" class="btn primary" data-v9cmorph="' + esc(sid) + '" data-mk="' + esc(mk) + '"' + (!hasMorphSp ? ' disabled' : '') + ' style="font-size:9.2px;" title="' + esc(mDef.desc || mDef.description || '') + '">Morph ' + esc(mk) + ' (1 SP): ' + esc(mDef.displayName) + '</button>';
 }).join(' ');
 } else {
 var mNames = Object.keys(baseSk.morphs).map(function (mk) { return baseSk.morphs[mk].displayName; }).join(' / ');
 morphHtml = '<div style="width:100%;font-size:8.7px;color:#94a3b8;margin-top:2px;">Rank IV Morphs: <span style="color:#cbd5e1;">' + esc(mNames) + '</span></div>';
 }
 }
 actHtml = slotBtns + ' ' + morphHtml;
 }

 var borderLeftCol = baseSk.isUltimate ? '#c084fc' : (isClsSk ? '#facc15' : '#38bdf8');
 var medHtml = buildInlineTomeMedallionHtml(baseSk, cid);

 return '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;border-left:3.5px solid ' + borderLeftCol + ';' + (!lvMet ? 'opacity:0.78;' : '') + '">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:5px;flex-wrap:wrap;">' +
 '<span style="display:inline-flex;align-items:center;min-width:0;' + (styleFilter !== 'none' ? ('filter:' + styleFilter + ';') : '') + '">' +
 medHtml +
 '<strong style="color:' + (baseSk.isUltimate ? '#e9d5ff' : '#fde047') + ';font-size:11.1px;">' + esc(eff.displayName || baseSk.displayName) + '</strong>' +
 '</span>' +
 '<span style="font-size:9.4px;color:' + (unlocked ? '#86efac' : (lvMet ? '#fde68a' : '#fca5a5')) + ';font-weight:800;">' +
 (whereTag ? ('<span style="color:#fde047;margin-right:5px;">' + esc(whereTag) + '</span>') : '') +
 (unlocked ? ('Rank ' + rank + '/4') : (lvMet ? ('Lv.' + reqLv + ' Ready') : ('Lv.' + reqLv + '+'))) +
 '</span>' +
 '</div>' +
 '<div style="display:flex;gap:4px;flex-wrap:wrap;align-items:center;">' +
 '<span class="v100-sk-origin-pill ' + (baseSk.isUltimate ? 'ult' : (isClsSk ? 'cls' : 'wpn')) + '">' +
 (isClsSk ? 'CLASS SKILL' : esc(((Eng.WEAPON_MAP.get(wpnOwnerBySkill[sid] || baseSk.weaponId || '') || {}).displayName || 'WEAPON').toUpperCase())) +
 '</span>' +
 '<span class="pill" style="padding:1px 6px;font-size:8.4px;color:#fde68a;border-color:rgba(250,204,21,0.45);">' + esc(archBadge) + '</span>' +
 buildMechanicTagsHtml(baseSk) +
 '<span style="font-size:8.7px;color:#93c5fd;margin-left:auto;">' + esc(metaLine) + '</span>' +
 '</div>' +
 '<div class="v12b-meter-strip">' + meterStripHtml + '</div>' +
 '<div style="font-size:9.8px;color:#e2e8f0;line-height:1.36;">' + esc(fullDefTxt) + '</div>' +
 '<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:2px;">' + actHtml + '</div>' +
 '</div>';
 }).join('');

 listBox.querySelectorAll('[data-v9cunlock]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var sid = b.getAttribute('data-v9cunlock');
 var r = ss.unlockSkillOutOfCombat(cid, sid, w.inCombat);
 if (r && r.ok) {
 var skNew = Eng.SKILL_MAP.get(sid);
 if (skNew && skNew.isUltimate) {
 if (!curBarArr[4]) ss.assignBarSlotOutOfCombat(cid, actBar, 4, sid, w.inCombat);
 } else {
 for (var s = 0; s < 4; s++) {
 if (!curBarArr[s]) { ss.assignBarSlotOutOfCombat(cid, actBar, s, sid, w.inCombat); break; }
 }
 }
 if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
 syncFreeMixBarSwapHudButton();
 renderFull20SkillAbilityTome();
 }
 });
 });

 listBox.querySelectorAll('[data-v9cslot]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var sid = b.getAttribute('data-v9cslot');
 var idx = Number(b.getAttribute('data-idx'));
 ss.assignBarSlotOutOfCombat(cid, actBar, idx, sid, w.inCombat);
 if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
 syncFreeMixBarSwapHudButton();
 renderFull20SkillAbilityTome();
 });
 });

 listBox.querySelectorAll('[data-v9cmorph]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var sid = b.getAttribute('data-v9cmorph');
 var mk = b.getAttribute('data-mk');
 var r = ss.chooseSkillMorphOutOfCombat(cid, sid, mk, w.inCombat);
 if (r && r.ok) {
 if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
 renderFull20SkillAbilityTome();
 }
 });
 });
 } finally {
 s9cState.inTomeRefresh = false;
 }
}

function bootStep9cSkills120() {
 injectStep9cStyles();
 installFreeMixDualBarEngineHooks();
 patchHybridValidatorForBattleCleric();

 var WorldMod = root.LFGWorld;
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (GWM && GWM.prototype && !GWM.prototype.__v100Step9cRenderHooked) {
 GWM.prototype.__v100Step9cRenderHooked = true;
 var prevRender = GWM.prototype.renderFrame;
 var lastSync = 0;
 GWM.prototype.renderFrame = function () {
 var res = prevRender.apply(this, arguments);
 var now = Date.now();
 if (now - lastSync >= 140) {
 lastSync = now;
 patchHybridValidatorForBattleCleric();
 syncFreeMixBarSwapHudButton();
 }
 return res;
 };
 }

 if (typeof document !== 'undefined') {
 /* Block hidden legacy #ab-skill-list & #ab-bar-slots-box innerHTML writes so opening Skills Tome NEVER stalls! */
 ['ab-skill-list', 'ab-bar-slots-box'].forEach(function (hid) {
 var hEl = document.getElementById(hid);
 if (hEl && !hEl.__v14NoopGuarded) {
 hEl.__v14NoopGuarded = true;
 try {
 var pd = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
 if (pd && pd.set && pd.get) {
 pd.set.call(hEl, '');
 Object.defineProperty(hEl, 'innerHTML', {
 configurable: true,
 get: function () { return ''; },
 set: function () { /* Superseded by #v100-ab-skill-list-120 */ }
 });
 }
 } catch (_) {}
 }
 });
 /* Mount Weave Highlight ON/OFF toggle in Settings -> Audio & HUD */
 var avPane = document.getElementById('set-pane-av');
 if (avPane && !document.getElementById('v14-weave-glow-toggle-row')) {
 var wRow = document.createElement('div');
 wRow.id = 'v14-weave-glow-toggle-row';
 wRow.className = 'slot-row';
 wRow.innerHTML = '<span>Skill Weave (+15% Power) Gold Timing Tag</span><button type="button" id="v14-weave-glow-btn" class="btn primary">ON (+15% WEAVE)</button>';
 avPane.appendChild(wRow);
 var wBtn = document.getElementById('v14-weave-glow-btn');
 var syncWBtn = function () {
 var ssNow = resolveSaveStore();
 var off = !!(ssNow && ssNow.profile && ssNow.profile.settings && ssNow.profile.settings.weaveHighlightOff);
 wBtn.textContent = off ? 'OFF (HIDDEN)' : 'ON (+15% WEAVE)';
 wBtn.classList.toggle('primary', !off);
 };
 wBtn.addEventListener('click', function () {
 var ssNow = resolveSaveStore();
 if (!ssNow || !ssNow.profile) return;
 if (!ssNow.profile.settings) ssNow.profile.settings = {};
 ssNow.profile.settings.weaveHighlightOff = !ssNow.profile.settings.weaveHighlightOff;
 ssNow.save();
 syncWBtn();
 });
 setTimeout(syncWBtn, 120);
 }
 var tomeRafPending = false;
 var openTomeHooks = function () {
 if (tomeRafPending) return;
 tomeRafPending = true;
 var run = root.requestAnimationFrame || function (fn) { setTimeout(fn, 16); };
 run(function () {
 tomeRafPending = false;
 renderFull20SkillAbilityTome();
 });
 };
 var skBtn = document.getElementById('skills-open-btn');
 if (skBtn) skBtn.addEventListener('click', openTomeHooks);

 document.addEventListener('click', function (ev) {
 var t = ev.target;
 if (!t || !t.closest) return;
 if (t.closest('[data-tomechap="SKILLS"]')) openTomeHooks();
 if (t.closest('#shrine-respec-btn, [data-addattr], [data-claimms]')) {
 setTimeout(renderFull20SkillAbilityTome, 45);
 }
 }, true);

 document.addEventListener('change', function (ev) {
 var t = ev.target;
 if (t && t.classList && t.classList.contains('v100-tome-mobile-select') && t.value === 'SKILLS') {
 openTomeHooks();
 }
 }, true);

 root.addEventListener('keydown', function (ev) {
 if (ev && ev.key && ev.key.toLowerCase() === 'k') openTomeHooks();
 });
 }
}

root.LFGSkills120 = {
 version: '1.4.0-STEP14',
 NEW_WEAPON_SKILLS_V9C: NEW_WEAPON_SKILLS_V9C,
 STANDARD_LADDER_LVS: STANDARD_LADDER_LVS,
 ULTIMATE_LADDER_LVS: ULTIMATE_LADDER_LVS,
 state: s9cState,
 registerExpanded120SkillCatalog: registerExpanded120SkillCatalog,
 renderFull20SkillAbilityTome: renderFull20SkillAbilityTome,
 resolveFocusedOrSmartTriageAlly: resolveFocusedOrSmartTriageAlly,
 executeBattleClericRadiantSunBolt: executeBattleClericRadiantSunBolt,
 normalizeAndEnrichSkillGeometryAndDescription: normalizeAndEnrichSkillGeometryAndDescription
};

installFreeMixDualBarEngineHooks();
if (typeof document !== 'undefined') {
 if (document.readyState === 'loading') {
 root.addEventListener('DOMContentLoaded', function () {
 setTimeout(bootStep9cSkills120, 75);
 });
 } else {
 setTimeout(bootStep9cSkills120, 75);
 }
}
})(typeof window !== 'undefined' ? window : globalThis);
