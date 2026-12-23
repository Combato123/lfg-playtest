/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STEP 9C: 120-ABILITY (240-MORPH) CLASS &
 * WEAPON EXPANSION + FREE-MIX BAR 1 / BAR 2 LOADOUTS (VIDEO FEEDBACK 08)
 * File: lfg_skills_120_v100.js
 * Architecture: Crash-Safe Modular Overlay (DEC-004..007, DEC-104..105, DEC-119)
 *
 * Implements Video Feedback 08 Ability & Loadout Directives:
 * 1. Full 10 Class Skills + 10 Weapon Skills Per Line (120 Base Skills / 240 Morphs):
 *    - Unifies all 4 Classes at 10 selectable Class Skills (8 Standard + 2 Ultimates).
 *    - Expands all 8 Dedicated Weapons to 10 selectable Weapon Skills (8 Standard +
 *      2 Ultimates) -- adding +24 signature dark-medieval skills (+3 per weapon line),
 *      each with 2 Rank-IV Morphs, progression unlock levels ("Unlocks at Lv. X"),
 *      bespoke framed SVG medallions, tactical role tags, and 3D volumetric VFX!
 *    - Strictly enforces DEC-007: ALL Sanctum Cleric Class, Healing Staff, and
 *      Healing Rod abilities & morphs deal 0.0 offensive enemy damage.
 * 2. Free-Mix Bar 1 & Bar 2 Loadout Freedom:
 *    - Upgrades HUD bar swap & Skills Tome tabs to [BAR 1] / [BAR 2] so players can
 *      freely mix Class Skills and equipped Dedicated Weapon Skills on either bar!
 *    - Syncs Free-Mix Bar 1 & Bar 2 with Loadout Bookmarks (L1/L2), Shrine Respec,
 *      and automatic weapon-type validation when swapping weapons out of combat.
 * 3. Zero-Observer Dedicated Tome Containers (#v100-ab-bar-slots-120 / #v100-ab-skill-list-120):
 *    - Bypasses legacy MutationObserver loops on #ab-skill-list and Phase 1's old
 *      CLASS/WEAPON decorator so filter clicks and slot assignments never flicker.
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
   *    40 Class Skills (10x4) + 80 Weapon Skills (10x8) = 120 Skills / 240 Morphs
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
      desc: 'Uplift your Staff of Life to bathe all allies within 10.5m in golden canopy light, restoring heavy HP and granting Aegis Ward (0.0 enemy damage).',
      customExec: 'CLERIC_PARTY_HEAL_WARD',
      partyHealScale: 1.48,
      partyBarrierPct: 0.10,
      morphs: {
        A: {
          morphId: 'A',
          displayName: 'Radiant Canopy Blessing',
          desc: 'Boosts party-wide healing by +24% and grants a 16% Max HP Sanctuary barrier (0.0 enemy damage).',
          partyHealScale: 1.82,
          partyBarrierPct: 0.16,
          powerMult: 0.0
        },
        B: {
          morphId: 'B',
          displayName: 'Vigorous Choir Prayer',
          desc: 'Restores +14 Stamina/Magicka to every party teammate alongside the burst heal (0.0 enemy damage).',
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
      displayName: 'Verdant Sanctuary Grove',
      archetypeTag: 'GROUND AOE MEND + CLEANSE',
      recUnlockLv: 10,
      isUltimate: false,
      cost: 18,
      cooldown: 8.5,
      range: 14.0,
      aoeRadius: 5.5,
      powerMult: 0.0,
      healMult: 1.42,
      offensiveDamage: 0,
      targetingMode: 'SELF_AOE',
      vfxElement: 'LEAF',
      vfxGrammar: 'SELF_RADIAL',
      desc: 'Blossom a lush 5.5m Silverwood sanctuary beneath the party that mends wounds immediately and cleanses 1 affliction (0.0 enemy damage).',
      customExec: 'CLERIC_PARTY_HEAL_WARD',
      partyHealScale: 1.40,
      cleanseParty: true,
      morphs: {
        A: {
          morphId: 'A',
          displayName: 'Everblooming World-Grove',
          desc: 'Refunds +10 Magicka to the Cleric and increases Sanctuary radius to 7.5m (0.0 enemy damage).',
          partyHealScale: 1.58,
          refundResource: 10,
          aoeRadius: 7.5,
          powerMult: 0.0
        },
        B: {
          morphId: 'B',
          displayName: 'Aegis Root Sanctuary',
          desc: 'Wraps allies in an extra 18% Max HP bark-ward barrier alongside the cleanse (0.0 enemy damage).',
          partyHealScale: 1.46,
          partyBarrierPct: 0.18,
          powerMult: 0.0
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
      desc: 'Instantly tether the lowest-HP teammate within 16m with a massive clutch heal and a 24% Max HP protective cocoon (0.0 enemy damage).',
      customExec: 'CLERIC_CLUTCH_SINGLE_RESCUE',
      singleHealScale: 1.85,
      singleBarrierPct: 0.24,
      morphs: {
        A: {
          morphId: 'A',
          displayName: 'Miracle of the First-Bell',
          desc: 'Raises rescue barrier to 34% Max HP for clutch low-health saves (0.0 enemy damage).',
          singleHealScale: 2.05,
          singleBarrierPct: 0.34,
          powerMult: 0.0
        },
        B: {
          morphId: 'B',
          displayName: 'Twin-Chalice Lifebloom',
          desc: 'Bounces a secondary restorative mend and 14% barrier to nearby allies (0.0 enemy damage).',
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
      desc: 'Release a soothing purewater wave from your Fountain of Youth Rod that mends all teammates, purifies debuffs, and restores +8 resource (0.0 enemy damage).',
      customExec: 'CLERIC_PARTY_HEAL_WARD',
      partyHealScale: 1.42,
      cleanseParty: true,
      partyResourceGrant: 8,
      morphs: {
        A: {
          morphId: 'A',
          displayName: 'Fountain of Youth Surge',
          desc: 'Increases resource restoration to +16 Magicka/Stamina across the whole squad (0.0 enemy damage).',
          partyHealScale: 1.52,
          partyResourceGrant: 16,
          powerMult: 0.0
        },
        B: {
          morphId: 'B',
          displayName: 'Crystalline Mist Veil',
          desc: 'Adds a shimmering 15% Max HP water-veil barrier to all cleansed allies (0.0 enemy damage).',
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
      displayName: 'Chalice Stream of Grace',
      archetypeTag: 'SMART TRIAGE BEAM',
      recUnlockLv: 10,
      isUltimate: false,
      cost: 16,
      cooldown: 5.8,
      range: 16.0,
      aoeRadius: 3.5,
      powerMult: 0.0,
      healMult: 1.68,
      offensiveDamage: 0,
      targetingMode: 'ALLY_SMART',
      vfxElement: 'HEAL',
      vfxGrammar: 'HEAL_TETHER',
      desc: 'Channel an instant Chalice beam into your most wounded companion for high single-target triage healing and +6 Magicka refund (0.0 enemy damage).',
      customExec: 'CLERIC_CLUTCH_SINGLE_RESCUE',
      singleHealScale: 1.72,
      singleBarrierPct: 0.14,
      refundResource: 6,
      morphs: {
        A: {
          morphId: 'A',
          displayName: 'Overflowing Chalice Beam',
          desc: 'Converts overhealing into a 22% Max HP golden Sanctuary shield on the target (0.0 enemy damage).',
          singleHealScale: 1.92,
          singleBarrierPct: 0.22,
          powerMult: 0.0
        },
        B: {
          morphId: 'B',
          displayName: 'Seraphic Haste Tether',
          desc: 'Trims Cleric active skill cooldowns by 1.0s and refunds +12 Magicka (0.0 enemy damage).',
          singleHealScale: 1.76,
          refundResource: 12,
          cdTrimSec: 1.0,
          powerMult: 0.0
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
      desc: 'Raise your Winged Chalice Rod to dome the squad in golden sanctuary light, granting 22% Max HP barriers and steady mending (0.0 enemy damage).',
      customExec: 'CLERIC_PARTY_HEAL_WARD',
      partyHealScale: 1.36,
      partyBarrierPct: 0.22,
      morphs: {
        A: {
          morphId: 'A',
          displayName: 'Impervious Cathedral Dome',
          desc: 'Strengthens the Sanctuary Dome barrier to 28% Max HP and purifies all party afflictions (0.0 enemy damage).',
          partyHealScale: 1.45,
          partyBarrierPct: 0.28,
          cleanseParty: true,
          powerMult: 0.0
        },
        B: {
          morphId: 'B',
          displayName: 'Resonant Bell-Choir Dome',
          desc: 'Restores +14 resource to all allies and trims active skill cooldowns by 1.2s (0.0 enemy damage).',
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
    sanctum_cleric:    { bg1: '#052e16', bg2: '#166534', fg: '#fef08a', rim: '#4ade80' },
    arcane_magus:      { bg1: '#172554', bg2: '#1d4ed8', fg: '#bfdbfe', rim: '#60a5fa' },
    shadow_skirmisher: { bg1: '#064e3b', bg2: '#047857', fg: '#a7f3d0', rim: '#34d399' },
    ULT:               { bg1: '#3b0764', bg2: '#7e22ce', fg: '#f5d0fe', rim: '#fde047' }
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
      if (sk.isUltimate) {
        if (!sk.recUnlockLv) {
          sk.recUnlockLv = ULTIMATE_LADDER_LVS[Math.min(ultIdx, ULTIMATE_LADDER_LVS.length - 1)];
        }
        ultIdx++;
      } else {
        if (!sk.recUnlockLv) {
          sk.recUnlockLv = STANDARD_LADDER_LVS[Math.min(stdIdx, STANDARD_LADDER_LVS.length - 1)];
        }
        stdIdx++;
      }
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
      if (!Eng.SKILL_MAP.has(raw.skillId)) {
        var isCleric = (raw.classId === 'sanctum_cleric');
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
          powerMult: isCleric ? 0.0 : raw.powerMult,
          damageMult: isCleric ? 0.0 : raw.powerMult,
          baseDamage: 0,
          offensiveDamage: 0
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

    /* 3C. Wrap Eng.resolveEffectiveSkill so V9C custom morph properties merge & DEC-007 stays locked */
    if (typeof Eng.resolveEffectiveSkill === 'function' && !Eng.resolveEffectiveSkill.__v9cWrapped) {
      var origResolveEff = Eng.resolveEffectiveSkill;
      var wrappedResolve = function (skillId, cp) {
        var base = Eng.SKILL_MAP.get(skillId);
        var out = origResolveEff.apply(this, arguments) || base;
        if (base && base.isV9cCustomSkill) {
          var mk = cp && cp.selectedMorphs && cp.selectedMorphs[skillId];
          var mObj = (mk && base.morphs && base.morphs[mk]) ? base.morphs[mk] : null;
          out = Object.assign({}, base, out, mObj || {});
          if (out.classId === 'sanctum_cleric') {
            out.powerMult = 0.0;
            out.damageMult = 0.0;
            out.offensiveDamage = 0;
          }
        }
        return out;
      };
      wrappedResolve.__v9cWrapped = true;
      Eng.resolveEffectiveSkill = wrappedResolve;
    }

    /* Final DEC-007 Boot Assertion across all 120 base skills & 240 morphs */
    Eng.SKILL_MAP.forEach(function (sk) {
      if (sk && sk.classId === 'sanctum_cleric') {
        sk.powerMult = 0.0;
        sk.damageMult = 0.0;
        sk.offensiveDamage = 0;
        if (sk.morphs) {
          Object.keys(sk.morphs).forEach(function (mk) {
            if (sk.morphs[mk]) {
              sk.morphs[mk].powerMult = 0.0;
              sk.morphs[mk].damageMult = 0.0;
              sk.morphs[mk].offensiveDamage = 0;
            }
          });
        }
      }
    });
  }

  /* ==========================================================================
   * 4. FREE-MIX BAR 1 & BAR 2 ENGINE PATCH + CUSTOM V9C COMBAT EXECUTION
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

  function ensureFreeMixBarsOnProgress(Eng, ss, cid, hero) {
    if (!ss || !ss.getClassProgress) return null;
    var cp = ss.getClassProgress(cid);
    if (!cp) return null;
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

  function executeV9cWeaponSkillInWorld(world, hero, sk, opts) {
    var Eng = root.LFGEngine;
    var ss = world.saveStore || resolveSaveStore();
    if (!world || !hero || !sk) return false;

    var sid = sk.skillId;
    if (!hero.cooldowns) hero.cooldowns = {};
    if ((Number(hero.cooldowns[sid]) || 0) > 0.05) return false;

    var cost = Math.max(0, Number(sk.cost || sk.resourceCost) || 18);
    if ((Number(hero.resource) || 0) < cost) {
      if (world.callbacks && world.callbacks.onFeed) {
        world.callbacks.onFeed('Need ' + cost + ' ' + (hero.resourceType || 'Resource') + ' for ' + sk.displayName + '!');
      }
      return false;
    }

    /* Check Active Weave Surge (+15% Weave Bonus & +4 Resource Sustain, DEC-108) */
    var weaveActive = (Number(hero.__v086WeaveWindow) || 0) > 0.02;
    var weaveMult = weaveActive ? 1.15 : 1.0;
    if (weaveActive) {
      hero.__v086WeaveWindow = 0;
      hero.__v086WeaveSurgeSec = 0.85;
    }

    hero.resource = Math.max(0, (Number(hero.resource) || 0) - cost + (weaveActive ? 4 : 0));
    hero.cooldowns[sid] = Math.max(1.5, Number(sk.cooldown) || 8.0);

    if (Number(sk.refundResource) > 0) {
      hero.resource = Math.min(hero.maxResource || 100, hero.resource + Number(sk.refundResource));
    }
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
      timer: 0.24,
      total: 0.24
    };

    var isCleric = (hero.classId === 'sanctum_cleric');
    var power = Math.max(24, Number(hero.atk || hero.healPower || hero.power) || 52);

    /* ---- BRANCH A: SANCTUM CLERIC 0.0-DAMAGE RESTORATIVE EXECUTION (DEC-007) ---- */
    if (isCleric) {
      var party = Array.isArray(world.party) ? world.party.filter(function (m) { return m && m.hp > 0; }) : [hero];
      if (sk.customExec === 'CLERIC_CLUTCH_SINGLE_RESCUE') {
        var targetAlly = null;
        if (world.selectedUnitId) {
          targetAlly = party.find(function (m) { return m.id === world.selectedUnitId; }) || null;
        }
        if (!targetAlly) {
          var lowestRatio = 999;
          for (var ai = 0; ai < party.length; ai++) {
            var r = party[ai].hp / Math.max(1, party[ai].maxHp);
            if (r < lowestRatio) { lowestRatio = r; targetAlly = party[ai]; }
          }
        }
        if (!targetAlly) targetAlly = hero;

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
            color: '#4ade80', kind: 'HEAL_BURST'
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
        var pHeal = Math.round((105 + power * 2.10) * (Number(sk.partyHealScale) || 1.45) * weaveMult);
        party.forEach(function (m) {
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
            radius: sk.aoeRadius || 8.5
          });
        }
        if (world.callbacks && world.callbacks.onFct) {
          world.callbacks.onFct({
            x: hero.x, y: 1.9, z: hero.z,
            text: '+' + pHeal + ' Sanctuary Party Mend',
            color: '#4ade80', kind: 'HEAL_BURST'
          });
        }
      }
      if (world.callbacks && world.callbacks.onSfx) world.callbacks.onSfx('HEAL_CHIME');
      return true;
    }

    /* ---- BRANCH B: TANK & DPS COMBAT SKILL EXECUTION ---- */
    if (Number(sk.selfBarrierPct) > 0) {
      var sBar = Math.round((hero.maxHp || 1400) * Number(sk.selfBarrierPct));
      hero.barrier = Math.max(Number(hero.barrier) || 0, sBar);
    }
    if (Number(sk.partyBarrierPct) > 0 && Array.isArray(world.party)) {
      world.party.forEach(function (m) {
        if (!m || m.hp <= 0) return;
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

    var enemies = Array.isArray(world.enemies) ? world.enemies.filter(function (e) { return e && e.hp > 0; }) : [];
    var maxRange = Math.max(4.5, Number(sk.range) || 8.0);
    var primaryTarget = null;
    var lockId = world.hardLockedEnemyId || world.selectedUnitId;
    if (lockId) {
      primaryTarget = enemies.find(function (e) {
        return e.id === lockId && Math.hypot((e.x || 0) - hero.x, (e.z || 0) - hero.z) <= maxRange + 3.0;
      }) || null;
    }
    if (!primaryTarget) {
      var bestD = maxRange + 2.0;
      for (var ei = 0; ei < enemies.length; ei++) {
        var dE = Math.hypot((enemies[ei].x || 0) - hero.x, (enemies[ei].z || 0) - hero.z);
        if (dE <= bestD) { bestD = dE; primaryTarget = enemies[ei]; }
      }
    }

    var OW = root.LFGOpenWorld;
    var regId = world.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    if ((sk.customExec === 'DASH_SLAM_TAUNT' || sk.customExec === 'SHADOW_GAP_CLOSE_STRIKE') && primaryTarget) {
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
      var pullR = Number(sk.aoeRadius) || 9.8;
      enemies.forEach(function (en) {
        var d = Math.hypot((en.x || 0) - hero.x, (en.z || 0) - hero.z);
        if (d > 2.0 && d <= pullR && !en.isBoss) {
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

    var centerX = (sk.targetingMode === 'SELF_AOE' || !primaryTarget) ? hero.x : (primaryTarget.x || hero.x);
    var centerZ = (sk.targetingMode === 'SELF_AOE' || !primaryTarget) ? hero.z : (primaryTarget.z || hero.z);
    var hitRad = Math.max(2.5, Number(sk.aoeRadius) || 3.5);
    var hitList = [];
    if (primaryTarget) hitList.push(primaryTarget);
    for (var hi = 0; hi < enemies.length; hi++) {
      var cand = enemies[hi];
      if (cand === primaryTarget) continue;
      if (Math.hypot((cand.x || 0) - centerX, (cand.z || 0) - centerZ) <= hitRad) {
        hitList.push(cand);
      }
    }

    var critChance = Math.min(0.65, Math.max(0.10, Number(hero.critChance) || 0.16));
    for (var ti = 0; ti < hitList.length; ti++) {
      var enHit = hitList[ti];
      if (enHit.__v090Overland) enHit.__v090Aggroed = true;
      world.inCombat = true;

      var mult = (Number(sk.powerMult) || 1.40) * weaveMult;
      if (ti > 0) mult *= 0.84;
      if (sk.executeBelowPct && enHit.maxHp > 0 && (enHit.hp / enHit.maxHp) <= sk.executeBelowPct) {
        mult *= (Number(sk.executeBonusMult) || 1.40);
      }
      var isCrit = (Math.random() < critChance);
      var rawDmg = Math.round((42 + power * 1.85) * mult * (isCrit ? 1.48 : 1.0));
      var enDef = Math.max(0, Number(enHit.def || enHit.armor) || 25);
      var finalDmg = Math.max(12, Math.round(rawDmg * (160 / (160 + enDef))));

      enHit.hp = Math.max(0, (enHit.hp || 0) - finalDmg);

      var pGain = Number(sk.postureDmg) || 16;
      if (typeof enHit.posture === 'number') {
        var pCap = enHit.maxPosture || 100;
        enHit.posture = Math.min(pCap, enHit.posture + pGain);
        if (enHit.posture >= pCap && !(enHit.toppledTimer > 0)) {
          enHit.posture = 0;
          enHit.toppledTimer = 5.0;
          if (!enHit.statuses) enHit.statuses = {};
          enHit.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
          if (world.callbacks && world.callbacks.onFct) {
            world.callbacks.onFct({ x: enHit.x, y: 2.1, z: enHit.z, text: 'POSTURE TOPPLED!', color: '#fde047', kind: 'PLAYER_CRIT' });
          }
        }
      }

      if (hero.classId === 'ironclad_vanguard' || sk.statusCode === 'TAUNTED') {
        enHit.targetId = hero.id;
        enHit.aggroTargetId = hero.id;
        if (!enHit.threatTable) enHit.threatTable = {};
        enHit.threatTable[hero.id] = (Number(enHit.threatTable[hero.id]) || 0) + finalDmg * (Number(sk.threatMult) || 3.0);
      }

      if (sk.statusCode && Eng && Eng.AbnormalStatusController && typeof Eng.AbnormalStatusController.applyStatus === 'function') {
        try { Eng.AbnormalStatusController.applyStatus(enHit, sk.statusCode, hero.id, 6.0, 1); } catch (_) {}
      } else if (sk.statusCode) {
        if (!enHit.statuses) enHit.statuses = {};
        enHit.statuses[sk.statusCode] = { code: sk.statusCode, stacks: 1, remaining: 6.0, sourceId: hero.id };
      }

      if (world.callbacks && world.callbacks.onFct) {
        world.callbacks.onFct({
          x: enHit.x, y: 1.65, z: enHit.z,
          text: String(finalDmg) + (isCrit ? '!' : ''),
          color: isCrit ? '#fb923c' : '#fde047',
          kind: isCrit ? 'PLAYER_CRIT' : 'PLAYER_NORMAL'
        });
      }

      if (enHit.hp <= 0 && !enHit.__v090Overland && typeof world.handleEnemyDefeated === 'function') {
        try { world.handleEnemyDefeated(enHit, hero); } catch (_) {}
      }
    }

    if (world.callbacks && world.callbacks.onSkillVfx) {
      var tgtPt = primaryTarget
        ? { x: primaryTarget.x, y: 1.2, z: primaryTarget.z }
        : { x: hero.x + Math.sin(hero.yaw || 0) * 5.0, y: 1.2, z: hero.z + Math.cos(hero.yaw || 0) * 5.0 };
      world.callbacks.onSkillVfx({
        grammar: sk.vfxGrammar || 'RANGED_BLAST',
        element: sk.vfxElement || 'FIRE',
        origin: { x: hero.x, y: 1.32, z: hero.z },
        target: tgtPt,
        yaw: hero.yaw || 0,
        radius: hitRad
      });
    }
    if (world.callbacks && world.callbacks.onSfx) {
      world.callbacks.onSfx(hero.classId === 'ironclad_vanguard' ? 'BLOCK_CLANG' : 'ATTACK_SWING');
    }
    return true;
  }

  function installFreeMixDualBarEngineHooks() {
    var Eng = root.LFGEngine;
    if (!Eng) return;
    registerExpanded120SkillCatalog();

    /* Disable Phase 1's legacy CLASS/WEAPON skills modal decorator so Free-Mix Bar 1 / Bar 2 owns the Tome */
    if (root.LFGPhase1Master && root.LFGPhase1Master.state) {
      root.LFGPhase1Master.state.inSkillsDecorate = true;
    }

    if (Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v100Step9cFreeMixPatched) {
      var SSP = Eng.SaveStore.prototype;
      SSP.__v100Step9cFreeMixPatched = true;

      /* Enforce Progression Level Gate + Full 120-Skill Unlock Support on unlockSkillOutOfCombat */
      if (typeof SSP.unlockSkillOutOfCombat === 'function') {
        var origUnlockSk = SSP.unlockSkillOutOfCombat;
        SSP.unlockSkillOutOfCombat = function (classId, skillId, inCombat) {
          if (inCombat) return { ok: false, reason: 'Cannot unlock abilities during active combat.' };
          var cid = classId || (this.profile && this.profile.activeClassId) || 'ironclad_vanguard';
          var cp = this.getClassProgress ? this.getClassProgress(cid) : { level: 1 };
          var sk = Eng.SKILL_MAP && Eng.SKILL_MAP.get(skillId);
          if (!sk) return { ok: false, reason: 'Unknown ability.' };
          var reqLv = Math.max(1, Number(sk.recUnlockLv || sk.unlockLevel || sk.minLevel || 1));
          if ((Number(cp && cp.level) || 1) < reqLv) {
            return { ok: false, reason: sk.displayName + ' unlocks at Hero Lv.' + reqLv + '.' };
          }
          var res = origUnlockSk.apply(this, arguments);
          if ((!res || !res.ok) && sk.isV9cCustomSkill && cp && (Number(cp.unspentSkillPoints) || 0) >= 1) {
            if (!cp.unlockedSkills) cp.unlockedSkills = {};
            if (!cp.abilityRanks) cp.abilityRanks = {};
            if (!cp.unlockedSkills[skillId]) {
              cp.unlockedSkills[skillId] = true;
              cp.abilityRanks[skillId] = Math.max(1, Number(cp.abilityRanks[skillId]) || 1);
              cp.unspentSkillPoints = Math.max(0, (Number(cp.unspentSkillPoints) || 0) - 1);
              this.save();
            }
            return { ok: true };
          }
          return res;
        };
      }

      /* Full 240-Morph Choice Support for V9C Custom Weapon Skills */
      if (typeof SSP.chooseSkillMorphOutOfCombat === 'function') {
        var origChooseMorph = SSP.chooseSkillMorphOutOfCombat;
        SSP.chooseSkillMorphOutOfCombat = function (classId, skillId, morphKey, inCombat) {
          if (inCombat) return { ok: false, reason: 'Cannot morph abilities during active combat.' };
          var res = origChooseMorph.apply(this, arguments);
          if (!res || !res.ok) {
            var cid = classId || (this.profile && this.profile.activeClassId) || 'ironclad_vanguard';
            var cp = this.getClassProgress ? this.getClassProgress(cid) : null;
            var sk = Eng.SKILL_MAP && Eng.SKILL_MAP.get(skillId);
            if (sk && sk.isV9cCustomSkill && cp && cp.unlockedSkills && cp.unlockedSkills[skillId] && ((cp.abilityRanks && cp.abilityRanks[skillId]) || 1) >= 4 && sk.morphs && sk.morphs[morphKey]) {
              if (!cp.selectedMorphs) cp.selectedMorphs = {};
              cp.selectedMorphs[skillId] = morphKey;
              this.save();
              return { ok: true };
            }
          }
          return res;
        };
      }

      /* Free-Mix Bar 1 & Bar 2 Assignment (Allows any unlocked Class OR matching Weapon skill on either bar!) */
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

      /* Sync Free-Mix Bar 1 & Bar 2 with Free Shrine Respec (0g) */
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

      /* Sync Free-Mix Bar 1 & Bar 2 with Loadout Bookmarks L1 / L2 */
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
          if (base && base.isV9cCustomSkill && this.saveStore && hero) {
            var cp = this.saveStore.getClassProgress ? this.saveStore.getClassProgress(hero.classId) : null;
            out = Eng.resolveEffectiveSkill ? Eng.resolveEffectiveSkill(skillId, cp) : out;
          }
          return out;
        };
      }

      var origCast = CWP.castSkill;
      CWP.castSkill = function (hero, skillId, opts) {
        var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
        if (h && skillId) {
          var baseSk = Eng.SKILL_MAP && Eng.SKILL_MAP.get(skillId);
          if (baseSk && baseSk.isV9cCustomSkill) {
            var effSk = (this.getEffectiveSkillForHero ? this.getEffectiveSkillForHero(h, skillId) : null) || baseSk;
            return executeV9cWeaponSkillInWorld(this, h, Object.assign({}, baseSk, effSk), opts || {});
          }
        }
        return origCast.apply(this, arguments);
      };
    }
  }

  /* ==========================================================================
   * 5. UNIFIED [BAR 1] / [BAR 2] HUD LABEL & ZERO-OBSERVER 20-SKILL TOME UI
   * ========================================================================== */
  function injectStep9cStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-step9c-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v100-step9c-styles';
    st.textContent = [
      '#ab-bar-slots-box, #ab-skill-list { display: none !important; }',
      '#v100-ab-bar-slots-120 { display: flex; flex-direction: column; align-items: stretch; gap: 6px; }',
      '#v100-ab-skill-list-120 { display: grid; grid-template-columns: repeat(auto-fill, minmax(252px, 1fr)); gap: 7px; }',
      '#v100-tome-cat-bar { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; margin-top: 2px; }',
      '.v100-sk-origin-pill {',
      '  display: inline-flex; align-items: center; padding: 1px 6px; border-radius: 5px;',
      '  font-size: 8.5px; font-weight: 900; letter-spacing: 0.35px;',
      '}',
      '.v100-sk-origin-pill.cls { background: rgba(161,98,7,0.35); border: 1px solid #facc15; color: #fef08a; }',
      '.v100-sk-origin-pill.wpn { background: rgba(14,116,144,0.35); border: 1px solid #38bdf8; color: #bae6fd; }',
      '.v100-sk-origin-pill.ult { background: rgba(107,33,168,0.45); border: 1px solid #c084fc; color: #f3e8ff; }',
      '.v100-lv-gate-pill {',
      '  display: inline-flex; align-items: center; padding: 2px 7px; border-radius: 6px;',
      '  font-size: 9px; font-weight: 900; background: rgba(30,27,54,0.92);',
      '  border: 1px solid rgba(248,113,113,0.55); color: #fca5a5;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function syncFreeMixBarSwapHudButton() {
    if (typeof document === 'undefined') return;
    var swapBtn = document.getElementById('bar-swap-btn');
    var w = resolveWorld();
    var hero = w && w.getLocalHero ? w.getLocalHero() : null;
    if (!swapBtn || !hero) return;

    if (!swapBtn.__v100Step9cBar12Descriptor && typeof Node !== 'undefined' && Node.prototype) {
      var rawDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      if (rawDesc && rawDesc.set && rawDesc.get) {
        swapBtn.__v100Step9cBar12Descriptor = true;
        try {
          Object.defineProperty(swapBtn, 'textContent', {
            configurable: true,
            get: function () { return rawDesc.get.call(this); },
            set: function () { /* Keep SVG + BAR 1 / BAR 2 span intact against 20 Hz string overwrites */ }
          });
        } catch (_) {}
      }
    }

    var bNum = (Number(hero.activeBar) === 2) ? 2 : 1;
    var label = 'BAR ' + bNum;
    swapBtn.dataset.v085Bar = String(bNum);
    swapBtn.dataset.barKind = (bNum === 1) ? 'CLASS' : 'WEAPON';
    if (swapBtn.dataset.v100Bar12 !== label) {
      swapBtn.dataset.v100Bar12 = label;
      swapBtn.style.background = (bNum === 1)
        ? 'linear-gradient(135deg, #1e3a8a, #312e81)'
        : 'linear-gradient(135deg, #78350f, #a16207)';
      swapBtn.style.borderColor = (bNum === 1) ? '#93c5fd' : '#fde047';
      swapBtn.innerHTML =
        '<span style="display:inline-flex;align-items:center;gap:3px;">' +
          '<svg viewBox="0 0 20 20" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M5 6h10l-2.5-2.5M15 14H5l2.5 2.5"/></svg>' +
          '<span>' + label + '</span>' +
        '</span>';
    }

    /* Ensure any slotted V9C custom skill on #skill-buttons-container .skill-btn displays its crisp SVG icon! */
    var Eng = root.LFGEngine;
    var barIds = (w && typeof w.getBarSkillIds === 'function') ? (w.getBarSkillIds(hero, bNum) || []) : [];
    var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
    var cid = hero.classId || 'ironclad_vanguard';
    var pal = TOME_PALS[cid] || TOME_PALS.ironclad_vanguard;
    for (var i = 0; i < btns.length && i < 5; i++) {
      var sid = barIds[i] || '';
      var sk = (sid && Eng && Eng.SKILL_MAP) ? Eng.SKILL_MAP.get(sid) : null;
      if (sk && sk.isV9cCustomSkill) {
        var svgHost = btns[i].querySelector('.v085-sk-svg');
        if (!svgHost) {
          svgHost = document.createElement('div');
          svgHost.className = 'v085-sk-svg';
          btns[i].insertBefore(svgHost, btns[i].firstChild);
        }
        if (svgHost.dataset.v9cSid !== sid) {
          svgHost.dataset.v9cSid = sid;
          var gIdx = pickGlyphIndexForSkill(sk, cid);
          svgHost.innerHTML =
            '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="' + pal.fg + '" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' +
              TOME_GLYPHS[gIdx % TOME_GLYPHS.length] +
            '</svg>';
        }
      }
    }
  }

  function inferSkillArchetypeBadge(sk, isClassSkill) {
    if (sk.archetypeTag) return sk.archetypeTag;
    var txt = (String(sk.displayName || '') + ' ' + String(sk.desc || '')).toLowerCase();
    if (sk.isUltimate) return 'ULTIMATE';
    if (sk.classId === 'sanctum_cleric') {
      if (/cleanse|purif/.test(txt)) return 'CLEANSE / MEND';
      if (/dome|barrier|ward|shield/.test(txt)) return 'SANCTUARY WARD';
      if (/tether|beam|single|lowest/.test(txt)) return 'CLUTCH TRIAGE';
      return 'PARTY HEAL';
    }
    if (/pull|grapple|chain|vacuum/.test(txt)) return 'AOE PULL';
    if (/taunt|threat|roar|horn/.test(txt)) return 'TAUNT / AGGRO';
    if (/leap|vault|charge|dash|blink|step/.test(txt)) return 'GAP-CLOSER';
    if (/ward|shield|bulwark|bastion|guard/.test(txt)) return 'DEFENSIVE WARD';
    if (/bleed|venom|burn|poison|dot/.test(txt)) return 'AFFLICTION DOT';
    if (/cone|cyclone|aoe|storm|meteor|wall/.test(txt)) return 'AOE CLEAVE';
    return isClassSkill ? 'CLASS STRIKE' : 'WEAPON ART';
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
      var allowedWpns = cls.allowedWeaponTypes || cls.allowedWeapons || ['sword_shield'];
      var previewWpnId = hasRealWpn ? eqWpnId : allowedWpns[0];
      var previewWpnDef = Eng.WEAPON_MAP.get(previewWpnId);

      var classIds = (cls.classSkillPool || cls.classBarSkills || []).slice();
      var weaponIds = (previewWpnDef && (previewWpnDef.weaponSkillPool || previewWpnDef.weaponBarSkills || [])).slice() || [];
      var bar1Arr = cp.bar1Skills || [null, null, null, null, null];
      var bar2Arr = cp.bar2Skills || [null, null, null, null, null];
      var curBarArr = (actBar === 2) ? bar2Arr : bar1Arr;
      var isCleric = (cid === 'sanctum_cleric');

      var spEl = document.getElementById('ab-sp-readout');
      if (spEl) {
        spEl.textContent = (cp.unspentSkillPoints || 0) + ' Skill Pts | ' + (cp.unspentAttributePoints || 0) + ' Attr Pts';
      }

      var catCounts = {
        ALL: classIds.length + weaponIds.length,
        CLASS: classIds.length,
        WEAPON: weaponIds.length,
        ULT: classIds.concat(weaponIds).filter(function (id) { var s = Eng.SKILL_MAP.get(id); return !!(s && s.isUltimate); }).length
      };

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
          '<strong>Free-Mix Dual Bars + Skill Weaving:</strong> Mix any of your <strong>' + classIds.length + ' ' + esc(cls.displayName) + ' Class Skills</strong> &amp; <strong>' + weaponIds.length + ' ' + esc(previewWpnDef ? previewWpnDef.displayName : 'Weapon') + ' Skills</strong> across <strong>Bar 1</strong> and <strong>Bar 2</strong>! Press a gold-lit skill right after a basic swing for <strong>' + (isCleric ? '+15% Mend &amp; +4 Magicka (0.0 Enemy Dmg)' : '+15% Power &amp; +4 Resource') + '</strong>.' +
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
            { id: 'CLASS', lbl: cls.displayName + ' Class (' + catCounts.CLASS + ')' },
            { id: 'WEAPON', lbl: (previewWpnDef ? previewWpnDef.displayName : 'Weapon') + ' (' + catCounts.WEAPON + ')' },
            { id: 'ULT', lbl: 'Ultimates (' + catCounts.ULT + ')' }
          ].map(function (f) {
            var act = (s9cState.tomeCategoryFilter === f.id);
            return '<button type="button" class="btn' + (act ? ' primary' : '') + '" data-v9ccat="' + f.id + '" style="padding:3px 8px;font-size:9.5px;">' + esc(f.lbl) + '</button>';
          }).join('') +
          (!hasRealWpn ? '<span style="font-size:8.9px;color:#fca5a5;margin-left:auto;">Complete MSQ-01 to equip your first weapon!</span>' : '') +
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

      /* Render 20-Skill Progression Catalog Cards with Inline Medallions & "Unlocks at Lv. X" Badges */
      var classLookup = {};
      classIds.forEach(function (id) { classLookup[id] = true; });
      var combined = [];
      classIds.forEach(function (id) { if (combined.indexOf(id) === -1) combined.push(id); });
      weaponIds.forEach(function (id) { if (combined.indexOf(id) === -1) combined.push(id); });

      var filtered = combined.filter(function (sid) {
        var sk = Eng.SKILL_MAP.get(sid);
        if (!sk) return false;
        if (s9cState.tomeCategoryFilter === 'CLASS') return !!classLookup[sid];
        if (s9cState.tomeCategoryFilter === 'WEAPON') return !classLookup[sid];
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

        var costVal = eff.cost || eff.resourceCost || baseSk.cost || (baseSk.isUltimate ? 0 : 18);
        var cdVal = eff.cooldown || eff.cooldownSec || baseSk.cooldown || (baseSk.isUltimate ? 40 : 8);
        var metaLine = (baseSk.isUltimate ? 'Ultimate Charge' : (costVal + ' ' + (isCleric || cid === 'arcane_magus' ? 'Magicka' : 'Stamina'))) +
          ' | ' + cdVal + 's CD' +
          (isCleric ? ' | 0.0 Enemy Dmg' : '');

        var actHtml = '';
        if (!unlocked) {
          if (!lvMet) {
            actHtml = '<span class="v100-lv-gate-pill">&#128274; Unlocks at Lv. ' + reqLv + '</span>';
            if (baseSk.morphs) {
              var preMorphs = Object.keys(baseSk.morphs).map(function (mk) { return baseSk.morphs[mk].displayName; }).join(' / ');
              actHtml += '<div style="width:100%;font-size:8.6px;color:#64748b;margin-top:2px;">Rank IV Morphs: ' + esc(preMorphs) + '</div>';
            }
          } else {
            var canUnlock = ((cp.unspentSkillPoints || 0) > 0) && (isClsSk || hasRealWpn) && !w.inCombat;
            var lockLbl = (!isClsSk && !hasRealWpn)
              ? ('Equip ' + (previewWpnDef ? previewWpnDef.displayName : 'Weapon') + ' First')
              : ('Unlock Ability (1 SP)');
            actHtml = '<button type="button" class="btn primary" data-v9cunlock="' + esc(sid) + '"' + (!canUnlock ? ' disabled' : '') + '>' + esc(lockLbl) + '</button>';
          }
        } else if (!isClsSk && !hasRealWpn) {
          actHtml = '<span style="font-size:9.4px;color:#fca5a5;">Unlocked -- Equip ' + esc(previewWpnDef ? previewWpnDef.displayName : 'Weapon') + ' to slot</span>';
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
              morphHtml = Object.keys(baseSk.morphs).map(function (mk) {
                var mDef = baseSk.morphs[mk];
                return '<button type="button" class="btn primary" data-v9cmorph="' + esc(sid) + '" data-mk="' + esc(mk) + '" style="font-size:9.2px;" title="' + esc(mDef.desc || '') + '">Morph ' + esc(mk) + ': ' + esc(mDef.displayName) + '</button>';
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
              (isClsSk ? 'CLASS SKILL' : esc((previewWpnDef ? previewWpnDef.displayName : 'WEAPON').toUpperCase())) +
            '</span>' +
            '<span class="pill" style="padding:1px 6px;font-size:8.4px;color:#e2e8f0;">' + esc(archBadge) + '</span>' +
            '<span style="font-size:8.7px;color:#93c5fd;margin-left:auto;">' + esc(metaLine) + '</span>' +
          '</div>' +
          '<div style="font-size:9.7px;color:#cbd5e1;line-height:1.34;">' + esc(eff.desc || baseSk.desc || 'Signature Six Lands combat ability.') + '</div>' +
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

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v100Step9cRenderHooked) {
      GWM.prototype.__v100Step9cRenderHooked = true;
      var prevRender = GWM.prototype.renderFrame;
      var lastSync = 0;
      GWM.prototype.renderFrame = function () {
        var res = prevRender.apply(this, arguments);
        var now = Date.now();
        if (now - lastSync >= 90) {
          lastSync = now;
          syncFreeMixBarSwapHudButton();
        }
        return res;
      };
    }

    if (typeof document !== 'undefined') {
      var openTomeHooks = function () {
        setTimeout(renderFull20SkillAbilityTome, 20);
        setTimeout(renderFull20SkillAbilityTome, 110);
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
    version: '1.0.5-STEP9C',
    NEW_WEAPON_SKILLS_V9C: NEW_WEAPON_SKILLS_V9C,
    STANDARD_LADDER_LVS: STANDARD_LADDER_LVS,
    ULTIMATE_LADDER_LVS: ULTIMATE_LADDER_LVS,
    state: s9cState,
    registerExpanded120SkillCatalog: registerExpanded120SkillCatalog,
    renderFull20SkillAbilityTome: renderFull20SkillAbilityTome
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
