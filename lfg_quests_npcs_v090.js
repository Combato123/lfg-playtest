/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STAGE 3A: DISTINCT 3D TOWN NPC WARDROBES,
 * ORNATE MSQ/SQ 3D PINS, ESO QUEST CHRONICLE MODAL & LIVE LOOT/KILL TICKER
 * File: lfg_quests_npcs_v090.js
 * Architecture: Crash-Safe Modular Overlay (DEC-001..109, LFG-NARR-001 v0.5)
 *
 * Video Feedback 5 Stage 3A Upgrades:
 * 1. Distinct 3D Town & Roadside NPC Appearances, Proportions & Role Props:
 *    - Gives every town/road NPC custom height/build proportions, distinctive
 *      guild/order color vestments, and bespoke 3D role props (Watch-Captain
 *      command standard & lantern, Warden crimson crest cape, Quartermaster
 *      merchant pack & ledger scroll, Choir Votary golden halo & censer,
 *      Citizen mason hammer & toolbelt, Master-Smith glowing tongs, Scholar
 *      astrolabe ring) that persist cleanly across Mixamo .GLB hot-swaps.
 * 2. Distinct 3D & Overhead Main Quest vs. Side Quest Markers:
 *    - Main Story Quest (MSQ): Gold Solar Starburst Crest (#facc15)
 *    - Side Quest (SQ): Sky-Cyan Double-Chevron Scroll (#38bdf8)
 *    - Ready to Turn In: Emerald Radiant Ring + Check (#4ade80)
 * 3. Inspiring ESO-Style Illuminated Quest Chronicle Modal (#v090-quest-modal):
 *    - Stonework & gold-leaf Act/Region header, framed custom SVG NPC portrait
 *      medallion, illuminated quote parchment, visual objective progress bars,
 *      and framed visual Reward Cards (XP, Gold, First Class Weapon, Armor,
 *      Outrider Horse, Crafting Materials).
 * 4. Live MMORPG Combat, XP, Gold & Loot Chronicle Ticker (#v100-loot-ticker):
 *    - Sleek, collapsible activity feed logging defeated monsters, XP & Gold
 *      gains, harvested resources, completed quests, and rarity-colored looted
 *      gear with 1-tap [Equip] buttons.
 * - Preserves Fresh Lv.1 "No-Gear" Outskirts Starting Trail & DEC-007 Cleric 0-Dmg.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_QUESTS_NPCS_V090_APPLIED__) return;
  root.__LFG_QUESTS_NPCS_V090_APPLIED__ = true;

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  /* ==========================================================================
   * 1. SIX LANDS NPC ROSTER WITH DISTINCT WARDROBES, PROPORTIONS & 3D PROPS
   * ========================================================================== */
  var REGION_NPCS = {
    REG_01_ASHENHOLD_BASIN: [
      {
        npcId: 'npc_captain_vane',
        name: 'Watch-Captain Vane',
        title: 'Outskirts Road Sentinel',
        roleLook: 'WATCH_CAPTAIN', scale: 1.06, tintHex: 0xb45309, accentHex: 0xfacc15,
        x: -2.6, z: 53.2, yaw: 0.35,
        classId: 'ironclad_vanguard', gender: 'MALE', tier: 1, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'sword_shield',
        patrol: null,
        ambientLine: 'Keep your eyes on the treeline, traveler. Since the First-Bell cracked beneath the floodgate, Pale-Choir scavengers prowl right up to the South Bridge.'
      },
      {
        npcId: 'npc_warden_voss',
        name: 'Warden Mara Voss',
        title: 'Lantern Watch Commander',
        roleLook: 'HIGH_WARDEN', scale: 1.04, tintHex: 0x991b1b, accentHex: 0xfde047,
        x: -3.6, z: -7.8, yaw: 0.25,
        classId: 'ironclad_vanguard', gender: 'FEMALE', tier: 2, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'sword_shield',
        patrol: null,
        ambientLine: 'The Sunken Reliquary did not wake on its own. Someone pried the lower sluice-bolts with Ash-wright iron.'
      },
      {
        npcId: 'npc_quartermaster_hale',
        name: 'Quartermaster Corvus Hale',
        title: 'Ash-Wright Guild Factor',
        roleLook: 'MERCHANT_FACTOR', scale: 0.98, tintHex: 0x065f46, accentHex: 0xfbbf24,
        x: 5.6, z: -4.2, yaw: -0.65,
        classId: 'shadow_skirmisher', gender: 'MALE', tier: 1, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'bare_fists',
        patrol: null,
        ambientLine: 'Bell-Iron ingots, Briar-Flax cordage, and quiet questions -- the Guild pays fair coin for all three.'
      },
      {
        npcId: 'npc_sister_elara',
        name: 'Votary Elara',
        title: 'First-Bell Choir Healer',
        roleLook: 'CHOIR_VOTARY', scale: 0.96, tintHex: 0xfef3c7, accentHex: 0x38bdf8,
        x: 10.5, z: -2.2, yaw: -1.1,
        classId: 'sanctum_cleric', gender: 'FEMALE', tier: 2, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'healing_staff',
        patrol: { radius: 4.5, speed: 0.42, phase: 0.4 },
        ambientLine: 'May the World-Tree steady your breath. Our order deals no harm, yet no company survives the deep vaults without our wards.'
      },
      {
        npcId: 'npc_citizen_rowan',
        name: 'Mason Rowan',
        title: 'Ashenhold Master-Mason',
        roleLook: 'ARTISAN_MASON', scale: 1.02, tintHex: 0x57534e, accentHex: 0xd97706,
        x: -8.5, z: 6.5, yaw: 1.2,
        classId: 'arcane_magus', gender: 'MALE', tier: 0, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'bare_fists',
        patrol: { radius: 6.2, speed: 0.50, phase: 2.1 },
        ambientLine: 'Have you seen the South Bridge? The road opens all the way to Reedhaven and the western harbor now!'
      }
    ],

    REG_02_QADIRAN_GLASS_WASTES: [
      {
        npcId: 'npc_envoy_nabil',
        name: 'Scholar Nabil al-Qamar',
        title: 'Qamarid Star-Envoy',
        roleLook: 'STAR_SCHOLAR', scale: 1.02, tintHex: 0x1e3a8a, accentHex: 0xf59e0b,
        x: -3.2, z: -6.8, yaw: 0.2,
        classId: 'arcane_magus', gender: 'MALE', tier: 2, biome: 'QADIRA_SOLAR', weaponId: 'fire_staff',
        patrol: null,
        ambientLine: 'Shahir al-Laza siphons solar fire through Smoked-Copper conduits beneath the Glass Wastes. Help us cool the oasis seals!'
      },
      {
        npcId: 'npc_merchant_zahra',
        name: 'Artisan Zahra',
        title: 'Saffron & Brass Weaver',
        roleLook: 'MERCHANT_FACTOR', scale: 0.95, tintHex: 0xb45309, accentHex: 0x2dd4bf,
        x: 7.4, z: 3.2, yaw: -0.9,
        classId: 'sanctum_cleric', gender: 'FEMALE', tier: 2, biome: 'QADIRA_SOLAR', weaponId: 'healing_rod',
        patrol: { radius: 5.0, speed: 0.45, phase: 1.1 },
        ambientLine: 'Even in the desert heat, oasis aloe and smoked-copper filigree fetch royal prices.'
      }
    ],

    REG_03_STEPPE_SALT_HIGHLANDS: [
      {
        npcId: 'npc_chieftain_torgun',
        name: 'Sky-Warden Torgun',
        title: 'Kurgan Ring Sentinel',
        roleLook: 'WATCH_CAPTAIN', scale: 1.08, tintHex: 0x0369a1, accentHex: 0xfde047,
        x: -3.0, z: -6.5, yaw: 0.18,
        classId: 'shadow_skirmisher', gender: 'MALE', tier: 2, biome: 'STEPPE_STORM', weaponId: 'spear',
        patrol: null,
        ambientLine: 'Fulgurite lightning strikes the salt ridges every dusk. Clear the storm-wolves and claim our Ward-Salt!'
      },
      {
        npcId: 'npc_scout_aylin',
        name: 'Outrider Aylin',
        title: 'Highland Gale-Scout',
        roleLook: 'OUTRIDER_SCOUT', scale: 0.97, tintHex: 0x15803d, accentHex: 0x7dd3fc,
        x: 6.5, z: 4.5, yaw: -1.2,
        classId: 'shadow_skirmisher', gender: 'FEMALE', tier: 1, biome: 'STEPPE_STORM', weaponId: 'dual_blades',
        patrol: { radius: 5.8, speed: 0.55, phase: 0.8 },
        ambientLine: 'A fast horse is worth ten shields on the open steppe roads.'
      }
    ],

    REG_04_REED_FEN_LOWLANDS: [
      {
        npcId: 'npc_smith_kouma',
        name: 'Master-Smith Kouma-Faran',
        title: 'Iron Songsmith Guildmaster',
        roleLook: 'MASTER_SMITH', scale: 1.08, tintHex: 0x7c2d12, accentHex: 0x4ade80,
        x: 4.2, z: -4.8, yaw: -0.35,
        classId: 'ironclad_vanguard', gender: 'MALE', tier: 2, biome: 'REEDFEN_LIVING_IRON', weaponId: 'defense_iron_rod',
        patrol: null,
        ambientLine: 'Living-Iron sings when tempered in marsh-lantern oil. Bring down the rusted husks in the fen and my anvil is yours.'
      },
      {
        npcId: 'npc_herbalist_mira',
        name: 'Fen-Tender Mira',
        title: 'Briar-Botanist',
        roleLook: 'CHOIR_VOTARY', scale: 0.95, tintHex: 0x065f46, accentHex: 0xa3e635,
        x: -7.0, z: 4.0, yaw: 0.9,
        classId: 'sanctum_cleric', gender: 'FEMALE', tier: 1, biome: 'REEDFEN_LIVING_IRON', weaponId: 'healing_staff',
        patrol: { radius: 4.8, speed: 0.40, phase: 2.6 },
        ambientLine: 'Mind the deep mire pools off the causeway -- stick to the lantern posts when riding south!'
      }
    ],

    REG_05_FJORD_SUN_PASS: [
      {
        npcId: 'npc_thane_haldor',
        name: 'Thane Haldor Rime-Shield',
        title: 'Frostbridge Bastion Lord',
        roleLook: 'HIGH_WARDEN', scale: 1.09, tintHex: 0x1d4ed8, accentHex: 0xe0f2fe,
        x: -3.4, z: -7.0, yaw: 0.22,
        classId: 'ironclad_vanguard', gender: 'MALE', tier: 3, biome: 'FJORD_GLACIAL', weaponId: 'sword_shield',
        patrol: null,
        ambientLine: 'Above the Sun-Pass, the Shattered Sky-Anchor strains in the gale while Hrim-Claw stalks the ice grottos.'
      },
      {
        npcId: 'npc_smith_astrid',
        name: 'Runesmith Astrid',
        title: 'Frostbridge Armory',
        roleLook: 'MASTER_SMITH', scale: 1.01, tintHex: 0x312e81, accentHex: 0x38bdf8,
        x: 5.8, z: -2.0, yaw: -0.8,
        classId: 'arcane_magus', gender: 'FEMALE', tier: 2, biome: 'FJORD_GLACIAL', weaponId: 'lightning_staff',
        patrol: { radius: 4.4, speed: 0.44, phase: 1.7 },
        ambientLine: 'Glacial steel holds an edge through any blizzard.'
      }
    ],

    REG_06_TIDAL_HARBOR_REACH: [
      {
        npcId: 'npc_admiral_cassia',
        name: 'Harbormaster Cassia Vael',
        title: 'Thalassa Sea-Gate Warden',
        roleLook: 'HIGH_WARDEN', scale: 1.03, tintHex: 0x0f766e, accentHex: 0xfacc15,
        x: -3.2, z: -6.8, yaw: 0.2,
        classId: 'shadow_skirmisher', gender: 'FEMALE', tier: 3, biome: 'THALASSA_TIDAL', weaponId: 'dual_blades',
        patrol: null,
        ambientLine: 'Abyssal sea-bells toll beneath the harbor tide. Drive back the reef-corsairs and Thalassa stands with Ashenhold!'
      },
      {
        npcId: 'npc_mariner_corin',
        name: 'Quartermaster Corin',
        title: 'Harbor Chandler',
        roleLook: 'MERCHANT_FACTOR', scale: 1.01, tintHex: 0x1e40af, accentHex: 0x2dd4bf,
        x: 7.0, z: 5.2, yaw: -1.4,
        classId: 'ironclad_vanguard', gender: 'MALE', tier: 1, biome: 'THALASSA_TIDAL', weaponId: 'bare_fists',
        patrol: { radius: 5.5, speed: 0.48, phase: 3.1 },
        ambientLine: 'Fresh catch, dry powder, and clear roads east to Ashenhold Basin!'
      }
    ]
  };

  /* ==========================================================================
   * 2. INTERACTIVE QUEST CHAIN DEFINITIONS (LFG-NARR-001 SYNCED)
   * ========================================================================== */
  var QUEST_CATALOG = [
    {
      questId: 'MSQ-01',
      pinType: 'MSQ',
      chapterTag: 'ACT I -- PROLOGUE OF THE FIRST-BELL',
      loreHook: 'A cracked sanctuary bell tolls beneath Ashenhold while Pale-Choir scavengers stalk the south highway.',
      title: 'Road to Ashenhold',
      regionId: 'REG_01_ASHENHOLD_BASIN',
      giverNpcId: 'npc_captain_vane',
      turnInNpcId: 'npc_captain_vane',
      prevQuestId: null,
      offerDialogue: 'You made it out of the border mist in nothing but traveler linen! Before you cross the South Stone Bridge into Ashenhold Sanctuary, prove you can survive the road: clear 1 Briar-Road Scavenger and gather 1 Bell-Iron or Briar-Flax resource nearby. Do that, and I will outfit you with your first weapon, road armor, and an Outrider Riding Horse.',
      progressDialogue: 'The scavengers lurk just northeast of this watchfire (around the bend before the river bridge), and shimmering Keen-Eye outcrops glint along the road shoulder. Return as soon as you clear 1 foe and gather 1 node!',
      turnInDialogue: 'Well fought! You handle yourself like a true company leader. Take this weapon from our Watch rack, strap on this road tunic, and take the reins of an Ashenhold Outrider Horse (tap [Mount] or press [H] anytime outdoors). Ride north across the Stone Bridge and report to Warden Mara Voss inside Ashenhold!',
      goals: { kills: 1, harvests: 1 },
      regionScopedKills: 'REG_01_ASHENHOLD_BASIN',
      rewards: {
        xp: 75,
        gold: 60,
        grantStarterWeapon: true,
        grantStarterChestArmor: true,
        grantOutriderHorse: true,
        summary: '+75 XP (Lv.2!), +60g, First Class Weapon, Outrider Chest Armor & Ashenhold Outrider Riding Horse!'
      }
    },
    {
      questId: 'MSQ-02',
      pinType: 'MSQ',
      chapterTag: 'ACT I -- SHADOWS UNDER THE FLOODGATE',
      loreHook: 'Someone pried open The Sunken Reliquary using guild-forged iron and left Qadiran wax in the dark.',
      title: 'First Steel Beneath the Flood',
      regionId: 'REG_01_ASHENHOLD_BASIN',
      giverNpcId: 'npc_warden_voss',
      turnInNpcId: 'npc_warden_voss',
      altTurnInNpcId: 'npc_quartermaster_hale',
      prevQuestId: 'MSQ-01',
      offerDialogue: 'Welcome to Ashenhold Sanctuary. Hear that jagged toll beneath the Cathedral? Someone pried open The Sunken Reliquary (north portal) and stirred Pale-Choir raiders across our basin. Defeat 3 enemies (either inside The Sunken Reliquary or out in Ashenhold Basin) to recover their Crimson Qadiran Wax Seal, then decide who can be trusted with it.',
      progressDialogue: 'Recover evidence from 3 hostile raiders in Ashenhold Basin or inside The Sunken Reliquary portal to the north, then return here -- or speak quietly to Quartermaster Hale.',
      turnInDialogue: 'You found a warm Crimson Qadiran Wax Seal stamped with a coiled brass lamp! Both the Lantern Watch and the Ash-wright Guild want custody of this seal before word reaches Highward Keep. Choose your alignment:',
      goals: { kills: 3, harvests: 0 },
      choices: [
        { flag: 'FLAG_SEAL_TO_VOSS', label: 'Entrust Seal to Warden Voss (Lantern Watch Order -- +Watch Pauldrons)' },
        { flag: 'FLAG_SEAL_TO_HALE', label: 'Slip Seal to Quartermaster Hale (Ash-Wright Guild -- +120 Bonus Gold & Pauldrons)' }
      ],
      rewards: {
        xp: 220,
        gold: 110,
        grantArmorSlot: 'SHOULDERS',
        summary: '+220 XP, +110g, Rare Ashenhold Pauldrons & Unlocks Overland Roads to All 6 Lands!'
      }
    },
    {
      questId: 'SQ-01',
      pinType: 'SQ',
      chapterTag: 'GUILD CONTRACT -- ASHENHOLD RAMPART',
      loreHook: 'The Ash-Wright anvils burn day and night to re-chain the cracked cathedral sluice-gates.',
      title: 'Iron & Flax for the Ramparts',
      regionId: 'REG_01_ASHENHOLD_BASIN',
      giverNpcId: 'npc_quartermaster_hale',
      turnInNpcId: 'npc_quartermaster_hale',
      prevQuestId: 'MSQ-01',
      offerDialogue: 'Our forge-fires burn day and night repairing the floodgate chains. Ride out into Ashenhold Basin and harvest 2 field resources (Bell-Iron veins, Fallen Silverwood, or Glowing Briar-Flax), and I will forge you a matching Overland Headpiece and mint a Guild Tally.',
      progressDialogue: 'Follow the Keen-Eye shimmering plumes across the hills and riverbanks outside the city gates to gather 2 resources.',
      turnInDialogue: 'Prime basin ore and clean flax! Here is your freshly forged headgear, a pouch of coin, and an Artisan Guild Tally you can spend for free decor in the Artisan Shop.',
      goals: { kills: 0, harvests: 2 },
      rewards: {
        xp: 160,
        gold: 95,
        tallies: 1,
        grantArmorSlot: 'HEAD',
        summary: '+160 XP, +95g, +1 Artisan Guild Tally & Rare Overland Headgear!'
      }
    },
    {
      questId: 'MSQ-03',
      pinType: 'MSQ',
      chapterTag: 'ACT II -- CONDUITS OF THE SOLAR COURT',
      loreHook: 'Rogue Lazari sun-mirrors superheat the Glass Wastes along the eastern caravan road.',
      title: 'Embers of the Glass Wastes',
      regionId: 'REG_02_QADIRAN_GLASS_WASTES',
      giverNpcId: 'npc_envoy_nabil',
      turnInNpcId: 'npc_envoy_nabil',
      prevQuestId: 'MSQ-02',
      offerDialogue: 'The wax seal you uncovered in Ashenhold came from rogue Lazari conduits here in Qadira! Defeat 3 Lazari raiders or dune stalkers across the Glass Wastes and gather 1 Oasis resource to stabilize our sun-mirrors.',
      progressDialogue: 'Patrol the dunes outside Qadira Sun-Spire: defeat 3 wasteland foes and gather 1 resource node.',
      turnInDialogue: 'The conduit pressure is dropping already! Accept these Qadiran Smoked-Copper Greaves with the gratitude of the Qamarid Court.',
      goals: { kills: 3, harvests: 1 },
      regionScopedKills: 'REG_02_QADIRAN_GLASS_WASTES',
      rewards: {
        xp: 340,
        gold: 165,
        grantArmorSlot: 'BREECHES',
        biome: 'QADIRA_SOLAR',
        summary: '+340 XP, +165g & Rare Qadiran Solar Greaves!'
      }
    },
    {
      questId: 'SQ-02',
      pinType: 'SQ',
      chapterTag: 'STEPPE BOUNTY -- KURGAN THUNDER-RIDGE',
      loreHook: 'Fulgurite lightning draws storm-wolves onto the salt causeways.',
      title: 'Storm-Salt of Kurgan Ring',
      regionId: 'REG_03_STEPPE_SALT_HIGHLANDS',
      giverNpcId: 'npc_chieftain_torgun',
      turnInNpcId: 'npc_chieftain_torgun',
      prevQuestId: 'MSQ-01',
      offerDialogue: 'Storm-wolves and salt-marauders block our eastern caravan road from Ashenhold. Clear 3 highland beasts or raiders and harvest 1 salt-ridge node so our riders can pass!',
      progressDialogue: 'Hunt 3 Steppe foes and gather 1 field node outside Kurgan Ring.',
      turnInDialogue: 'The thunder-ridge is clear! Wear these Halite-Gale Sabatons -- they grip stone and ice alike.',
      goals: { kills: 3, harvests: 1 },
      regionScopedKills: 'REG_03_STEPPE_SALT_HIGHLANDS',
      rewards: {
        xp: 380,
        gold: 180,
        grantArmorSlot: 'SHOES',
        biome: 'STEPPE_STORM',
        summary: '+380 XP, +180g & Rare Steppe Storm-Salt Sabatons!'
      }
    },
    {
      questId: 'SQ-03',
      pinType: 'SQ',
      chapterTag: 'FOUNDRY CHARTER -- REEDHAVEN ANVIL',
      loreHook: 'Rusted Choir automatons stalk the lantern-lit marsh causeways.',
      title: 'Song of the Living Anvil',
      regionId: 'REG_04_REED_FEN_LOWLANDS',
      giverNpcId: 'npc_smith_kouma',
      turnInNpcId: 'npc_smith_kouma',
      prevQuestId: 'MSQ-01',
      offerDialogue: 'Corrupted automaton husks wander the Reed-Fen causeways. Smash 3 fen foes and bring 1 bundle of marsh timber/flax so the Iron Songsmiths can re-light the great foundry!',
      progressDialogue: 'Defeat 3 Reed-Fen enemies and gather 1 field resource outside Reedhaven.',
      turnInDialogue: 'Hear the anvil ring! Take these Crucible Cinder-Ash supplies and Songsmith Living-Iron Cuirass.',
      goals: { kills: 3, harvests: 1 },
      regionScopedKills: 'REG_04_REED_FEN_LOWLANDS',
      rewards: {
        xp: 440,
        gold: 210,
        cinderAsh: 6,
        grantArmorSlot: 'CHEST',
        biome: 'REEDFEN_LIVING_IRON',
        summary: '+440 XP, +210g, +6 Crucible Cinder-Ash & Epic Songsmith Chestplate!'
      }
    },
    {
      questId: 'SQ-04',
      pinType: 'SQ',
      chapterTag: 'NORTHERN WATCH -- FROSTBRIDGE BASTION',
      loreHook: 'Frost-reavers descend beneath the Shattered Sky-Anchor.',
      title: 'Watch on the Sun-Pass',
      regionId: 'REG_05_FJORD_SUN_PASS',
      giverNpcId: 'npc_thane_haldor',
      turnInNpcId: 'npc_thane_haldor',
      prevQuestId: 'MSQ-01',
      offerDialogue: 'Frost-reavers descend from the northern glacier toward Ashenhold\'s border gate. Push back 3 Fjord foes and gather 1 glacial vein to reinforce Frostbridge!',
      progressDialogue: 'Defeat 3 Fjord & Sun-Pass enemies and harvest 1 node.',
      turnInDialogue: 'Frostbridge stands unbroken -- and our smiths will remember your company when the Rime-Titan wakes!',
      goals: { kills: 3, harvests: 1 },
      regionScopedKills: 'REG_05_FJORD_SUN_PASS',
      rewards: {
        xp: 520,
        gold: 260,
        amber: 2,
        grantArmorSlot: 'HEAD',
        biome: 'FJORD_GLACIAL',
        summary: '+520 XP, +260g, +2 First-Bell Amber & Epic Glacial Visage!'
      }
    },
    {
      questId: 'SQ-05',
      pinType: 'SQ',
      chapterTag: 'HARBOR ADMIRALTY -- THALASSA SEA-GATE',
      loreHook: 'Abyssal sea-bells echo beneath the western corsair reefs.',
      title: 'Bells of the Western Tide',
      regionId: 'REG_06_TIDAL_HARBOR_REACH',
      giverNpcId: 'npc_admiral_cassia',
      turnInNpcId: 'npc_admiral_cassia',
      prevQuestId: 'MSQ-01',
      offerDialogue: 'Reef-corsairs raid our coastal road to Ashenhold. Defeat 3 Harbor foes and salvage 1 coastal node to secure Thalassa\'s sea-wall!',
      progressDialogue: 'Defeat 3 Tidal Harbor Reach foes and gather 1 coastal node.',
      turnInDialogue: 'The harbor lanterns burn bright tonight! Take this Corsair-Bronze Relic Coffer and gold.',
      goals: { kills: 3, harvests: 1 },
      regionScopedKills: 'REG_06_TIDAL_HARBOR_REACH',
      rewards: {
        xp: 580,
        gold: 300,
        tallies: 2,
        grantArmorSlot: 'SHOULDERS',
        biome: 'THALASSA_TIDAL',
        summary: '+580 XP, +300g, +2 Guild Tallies & Epic Thalassa Mantle!'
      }
    }
  ];

  var qState = {
    world: null,
    saveStore: null,
    npcGroup: null,
    npcBuiltRegion: null,
    liveNpcs: [],
    nearNpc: null,
    activeModalNpc: null,
    activeModalQuest: null,
    selectedChoiceFlag: null,
    overheadPool: [],
    overheadRoot: null,
    lastHudSyncMs: 0,
    tickerEntries: [],
    tickerCollapsed: false,
    seenDeadEnemyIds: {},
    lastKnownGold: null,
    lastKnownInvIds: null
  };

  /* ==========================================================================
   * 3. LIVE MMORPG COMBAT, XP, GOLD & LOOT CHRONICLE TICKER (#v100-loot-ticker)
   * ========================================================================== */
  function injectStage3QuestAndTickerStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-s3a-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v100-s3a-styles';
    st.textContent = [
      /* 1. Live MMORPG Loot & Slain Activity Ticker */
      '#v100-loot-ticker {',
      '  position: fixed; bottom: 108px; left: 174px; width: min(295px, 38vw); z-index: 7;',
      '  background: linear-gradient(180deg, rgba(13,11,24,0.88), rgba(8,7,16,0.92));',
      '  border: 1px solid rgba(212,175,55,0.42); border-radius: 10px;',
      '  box-shadow: 0 4px 16px rgba(0,0,0,0.72); pointer-events: auto; overflow: hidden;',
      '  transition: opacity 0.25s ease;',
      '}',
      'body.desktop-mmo-hud #v100-loot-ticker { left: 14px; bottom: 118px; }',
      '@media (max-height: 450px) {',
      '  #v100-loot-ticker { bottom: 98px; width: 235px; }',
      '}',
      '#v100-loot-ticker.collapsed #v100-ticker-list { display: none; }',
      '#v100-ticker-hdr {',
      '  display: flex; justify-content: space-between; align-items: center;',
      '  padding: 3px 8px; background: rgba(24,20,44,0.92); border-bottom: 1px solid rgba(212,175,55,0.28);',
      '  font-size: 9.5px; font-weight: 900; color: #fde68a; letter-spacing: 0.4px; cursor: pointer;',
      '}',
      '#v100-ticker-list {',
      '  display: flex; flex-direction: column; gap: 3px; padding: 5px 7px;',
      '  max-height: 98px; overflow-y: auto;',
      '}',
      '.v100-tick-row {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 5px;',
      '  font-size: 9.8px; line-height: 1.28; color: #e2e8f0;',
      '  background: rgba(18,16,34,0.68); border-left: 2.5px solid #94a3b8; border-radius: 4px; padding: 2px 5px;',
      '}',
      '.v100-tick-eq-btn {',
      '  background: linear-gradient(135deg, #065f46, #047857); color: #ecfdf5;',
      '  border: 1px solid #6ee7b7; border-radius: 5px; padding: 1px 6px;',
      '  font-size: 8.8px; font-weight: 900; cursor: pointer; flex-shrink: 0;',
      '}',

      /* 2. Illuminated ESO / Pillars-of-the-Earth Quest Chronicle Modal */
      '#v090-quest-modal .v100-qm-shell {',
      '  max-width: 590px !important; padding: 0 !important; overflow: hidden !important;',
      '  border: 2px solid #d4af37 !important; border-radius: 14px !important;',
      '  background: linear-gradient(170deg, #171326 0%, #0d0b18 65%, #130f1e 100%) !important;',
      '  box-shadow: 0 18px 48px rgba(0,0,0,0.92), inset 0 1px 0 rgba(255,248,220,0.22) !important;',
      '}',
      '.v100-qm-banner {',
      '  padding: 10px 14px; display: flex; justify-content: space-between; align-items: center; gap: 10px;',
      '  background: linear-gradient(90deg, rgba(120,53,15,0.48), rgba(30,27,75,0.55), rgba(15,23,42,0.85));',
      '  border-bottom: 1.5px solid rgba(212,175,55,0.45);',
      '}',
      '.v100-qm-portrait {',
      '  width: 52px; height: 52px; border-radius: 50%; flex-shrink: 0;',
      '  background: radial-gradient(circle at 35% 30%, #3b2f1e, #120e1c);',
      '  border: 2px solid #facc15; box-shadow: 0 0 14px rgba(250,204,21,0.32);',
      '  display: flex; align-items: center; justify-content: center;',
      '}',
      '.v100-qm-body { padding: 12px 15px; display: flex; flex-direction: column; gap: 10px; }',
      '.v100-qm-parchment {',
      '  padding: 10px 13px; border-radius: 9px;',
      '  background: linear-gradient(180deg, rgba(28,23,42,0.88), rgba(14,12,24,0.92));',
      '  border: 1px solid rgba(212,175,55,0.35); border-left: 3.5px solid #facc15;',
      '  font-size: 12.2px; color: #f8fafc; line-height: 1.52; font-family: Georgia, "Times New Roman", serif;',
      '}',
      '.v100-qm-rw-grid {',
      '  display: grid; grid-template-columns: repeat(auto-fit, minmax(122px, 1fr)); gap: 6px;',
      '}',
      '.v100-qm-rw-card {',
      '  background: rgba(18, 22, 38, 0.92); border: 1px solid rgba(212,175,55,0.40); border-radius: 8px;',
      '  padding: 6px 8px; display: flex; align-items: center; gap: 7px;',
      '}',
      '.v100-qm-obj-bar {',
      '  background: rgba(12,14,28,0.88); border: 1px solid rgba(148,163,184,0.32); border-radius: 8px; padding: 6px 9px;',
      '  display: flex; flex-direction: column; gap: 4px;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureChronicleTickerDom() {
    if (typeof document === 'undefined' || !document.body) return null;
    var el = document.getElementById('v100-loot-ticker');
    if (el) return el;

    el = document.createElement('div');
    el.id = 'v100-loot-ticker';
    el.innerHTML =
      '<div id="v100-ticker-hdr">' +
      '  <span>CHRONICLE &amp; LOOT LOG</span>' +
      '  <span id="v100-ticker-toggle-lbl" style="color:#93c5fd;">[ _ ]</span>' +
      '</div>' +
      '<div id="v100-ticker-list">' +
      '  <div class="v100-tick-row" style="border-left-color:#facc15;"><span style="color:#fde68a;">Six Lands Chronicle active -- victories &amp; relic drops appear here.</span></div>' +
      '</div>';
    document.body.appendChild(el);

    document.getElementById('v100-ticker-hdr').addEventListener('click', function () {
      qState.tickerCollapsed = !qState.tickerCollapsed;
      el.classList.toggle('collapsed', qState.tickerCollapsed);
      var lbl = document.getElementById('v100-ticker-toggle-lbl');
      if (lbl) lbl.textContent = qState.tickerCollapsed ? '[ + ]' : '[ _ ]';
    });
    return el;
  }

  function pushChronicleTickerEntry(opts) {
    if (!opts || !opts.html) return;
    ensureChronicleTickerDom();
    var listEl = document.getElementById('v100-ticker-list');
    if (!listEl) return;

    qState.tickerEntries.push({
      html: opts.html,
      accent: opts.accent || '#94a3b8',
      equipItemId: opts.equipItemId || ''
    });
    if (qState.tickerEntries.length > 7) {
      qState.tickerEntries.shift();
    }

    listEl.innerHTML = qState.tickerEntries.slice().reverse().map(function (en) {
      return '<div class="v100-tick-row" style="border-left-color:' + en.accent + ';">' +
        '<span style="min-width:0;overflow:hidden;text-overflow:ellipsis;">' + en.html + '</span>' +
        (en.equipItemId
          ? ('<button type="button" class="v100-tick-eq-btn" data-tickeq="' + esc(en.equipItemId) + '">Equip</button>')
          : '') +
      '</div>';
    }).join('');

    listEl.querySelectorAll('[data-tickeq]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var iid = btn.getAttribute('data-tickeq');
        var ss = qState.saveStore;
        var w = qState.world;
        if (!ss || !w || w.inCombat) return;
        var r = ss.equipInventoryItemOutOfCombat(iid, false);
        if (r && r.ok !== false) {
          if (typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
          if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
          btn.textContent = 'Equipped!';
          btn.disabled = true;
        }
      });
    });
  }

  function rarityCss(rar) {
    if (rar === 'LEGENDARY_GOLD') return '#facc15';
    if (rar === 'EPIC_PURPLE') return '#c084fc';
    if (rar === 'RARE_BLUE') return '#38bdf8';
    return '#cbd5e1';
  }

  function pollCombatDeathsAndInventoryForTicker() {
    var w = qState.world;
    var ss = qState.saveStore;
    if (!w || !ss || !ss.profile) return;

    var tickerEl = document.getElementById('v100-loot-ticker');
    if (tickerEl) {
      var pg = document.getElementById('pregame-start-screen');
      var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
      tickerEl.style.display = pgOpen ? 'none' : 'block';
    }

    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';

    /* 1. Initialize baseline inventory IDs on first tick so existing bag items don't spam on boot */
    if (!qState.lastKnownInvIds) {
      qState.lastKnownInvIds = {};
      (p.inventory || []).forEach(function (it) {
        var id = it && (it.itemId || it.id);
        if (id) qState.lastKnownInvIds[id] = true;
      });
      qState.lastKnownGold = Number(p.gold) || 0;
    }

    /* BUG-SIM-02c FIX: Prune long-session enemy & inventory tracking maps at 400 entries */
    if (Object.keys(qState.seenDeadEnemyIds).length > 400) {
      qState.seenDeadEnemyIds = {};
      (w.enemies || []).forEach(function (e) { if (e && e.id && e.hp <= 0) qState.seenDeadEnemyIds[e.id] = true; });
    }
    if (Object.keys(qState.lastKnownInvIds).length > 1600) {
      qState.lastKnownInvIds = {};
      (p.inventory || []).forEach(function (it) { var id = it && (it.itemId || it.id); if (id) qState.lastKnownInvIds[id] = true; });
    }

    /* 2. Detect newly defeated enemies (Overland + Dungeon) */
    if (Array.isArray(w.enemies)) {
      for (var i = 0; i < w.enemies.length; i++) {
        var en = w.enemies[i];
        if (!en || !en.id) continue;
        if (en.hp <= 0 && !qState.seenDeadEnemyIds[en.id]) {
          qState.seenDeadEnemyIds[en.id] = true;
          var goldNow = Number(p.gold) || 0;
          var gDiff = Math.max(0, goldNow - (qState.lastKnownGold || 0));
          qState.lastKnownGold = goldNow;
          var gTag = gDiff > 0 ? (' <strong style="color:#fde047;">+' + gDiff + 'g</strong>') : '';
          pushChronicleTickerEntry({
            accent: en.isBoss ? '#facc15' : '#ef4444',
            html: '<strong style="color:' + (en.isBoss ? '#fde047' : '#fca5a5') + ';">Slain:</strong> ' +
              esc(en.name || 'Hostile') + gTag
          });
        } else if (en.hp > 0 && qState.seenDeadEnemyIds[en.id]) {
          /* Respawned overland slot */
          delete qState.seenDeadEnemyIds[en.id];
        }
      }
    }

    /* 3. Detect newly looted or forged items in Unlimited Carry Bag */
    var inv = p.inventory || [];
    for (var k = 0; k < inv.length; k++) {
      var it = inv[k];
      var iid = it && (it.itemId || it.id);
      if (!iid || qState.lastKnownInvIds[iid]) continue;
      qState.lastKnownInvIds[iid] = true;

      var col = rarityCss(it.rarity);
      var nm = it.itemName || it.name || 'Six Lands Relic';
      var canEq = (!it.classId || it.classId === cid) && (!it.requiredClassId || it.requiredClassId === cid);
      pushChronicleTickerEntry({
        accent: col,
        equipItemId: canEq ? iid : '',
        html: '<strong style="color:#86efac;">Looted:</strong> <strong style="color:' + col + ';">[' +
          esc(nm) + ' Lv.' + (it.itemLevel || 1) + ']</strong>'
      });
    }
    qState.lastKnownGold = Number(p.gold) || 0;
  }

  /* ==========================================================================
   * 4. PERSISTENT QUEST LOG STATE & FRESH LV.1 "NO-GEAR" OUTSKIRTS SPAWNER
   * ========================================================================== */
  function getQuestRecord(saveStore) {
    if (!saveStore || !saveStore.profile) return { active: {}, completed: {}, trackedId: 'MSQ-01' };
    var p = saveStore.profile;
    if (!p.v090Quests || typeof p.v090Quests !== 'object') {
      var cid = p.activeClassId || 'ironclad_vanguard';
      var cp = saveStore.getClassProgress ? saveStore.getClassProgress(cid) : { level: 1 };
      var isVeteran = ((cp && cp.level) || 1) >= 2;
      p.v090Quests = {
        active: {},
        completed: isVeteran ? { 'MSQ-01': true } : {},
        trackedId: isVeteran ? 'MSQ-02' : 'MSQ-01',
        outskirtsIntroInitialized: isVeteran
      };
    }
    return p.v090Quests;
  }

  function applyNoGearFreshOutskirtsStart(world, saveStore, forceResetPosition) {
    if (!world || !saveStore || !saveStore.profile) return;
    var p = saveStore.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var cp = saveStore.getClassProgress ? saveStore.getClassProgress(cid) : { level: 1 };
    var qr = getQuestRecord(saveStore);

    if (!forceResetPosition && (qr.outskirtsIntroInitialized || ((cp && cp.level) || 1) > 1)) return;

    qr.outskirtsIntroInitialized = true;
    qr.completed = {};
    qr.active = {};
    qr.trackedId = 'MSQ-01';

    if (p.equippedArmor && p.equippedArmor[cid]) {
      var eq = p.equippedArmor[cid];
      delete eq.HEAD;
      delete eq.SHOULDERS;
      if (eq.CHEST) { eq.CHEST.isRagtag = true; eq.CHEST.rarity = 'RAGTAG_WORN'; eq.CHEST.name = 'Traveler Linen Tunic'; eq.CHEST.itemName = 'Traveler Linen Tunic'; }
      if (eq.BREECHES) { eq.BREECHES.isRagtag = true; eq.BREECHES.rarity = 'RAGTAG_WORN'; eq.BREECHES.name = 'Traveler Linen Trousers'; eq.BREECHES.itemName = 'Traveler Linen Trousers'; }
      if (eq.SHOES) { eq.SHOES.isRagtag = true; eq.SHOES.rarity = 'RAGTAG_WORN'; eq.SHOES.name = 'Worn Road Boots'; eq.SHOES.itemName = 'Worn Road Boots'; }
    }
    if (p.equippedWeaponByClass) delete p.equippedWeaponByClass[cid];
    if (p.equippedWeapons && p.equippedWeapons[cid]) {
      p.equippedWeapons[cid] = {
        itemId: 'starter_bare_fists_' + cid,
        id: 'starter_bare_fists_' + cid,
        kind: 'WEAPON',
        slot: 'WEAPON',
        classId: cid,
        weaponId: 'bare_fists',
        weaponArchetypeId: 'bare_fists',
        itemName: 'Unarmed Traveler Hands',
        name: 'Unarmed Traveler Hands',
        rarity: 'RAGTAG_WORN',
        isRagtag: true,
        itemLevel: 1,
        basePower: 88,
        atkBonus: 0
      };
    }
    p.activeMountId = null;

    world.currentRegionId = 'REG_01_ASHENHOLD_BASIN';
    world.zone = 'CAMP';
    world.inCombat = false;
    if (typeof world.rebuildPartyFromProfile === 'function') {
      world.rebuildPartyFromProfile();
    }

    var party = Array.isArray(world.party) ? world.party : [];
    for (var i = 0; i < party.length; i++) {
      var m = party[i];
      if (!m) continue;
      if (m.isLocal) {
        m.weaponId = 'bare_fists';
        m.weaponRarity = 'RAGTAG_WORN';
        m.x = 0.0;
        m.z = 57.5;
      } else {
        m.x = (i % 2 === 1 ? -2.2 : 2.2);
        m.z = 60.0 + (i * 0.6);
      }
      m.prevX = m.x;
      m.prevZ = m.z;
      m.vx = 0;
      m.vz = 0;
      m.yaw = Math.PI;
      m.prevYaw = Math.PI;
    }

    if (p.liveWorldState) {
      p.liveWorldState.regionId = 'REG_01_ASHENHOLD_BASIN';
      p.liveWorldState.zone = 'CAMP';
      p.liveWorldState.x = 0.0;
      p.liveWorldState.z = 57.5;
      p.liveWorldState.yaw = Math.PI;
    }
    saveStore.save();
  }

  /* ==========================================================================
   * 5. QUEST EVALUATION, PROGRESS LISTENERS & REWARD FULFILLMENT
   * ========================================================================== */
  function isQuestReadyToTurnIn(qDef, prog) {
    if (!qDef || !prog) return false;
    var needK = (qDef.goals && qDef.goals.kills) || 0;
    var needH = (qDef.goals && qDef.goals.harvests) || 0;
    return (prog.kills || 0) >= needK && (prog.harvests || 0) >= needH;
  }

  function getNpcQuestInteraction(npc, saveStore) {
    if (!npc || !saveStore) return null;
    var qr = getQuestRecord(saveStore);

    for (var i = 0; i < QUEST_CATALOG.length; i++) {
      var q = QUEST_CATALOG[i];
      var prog = qr.active[q.questId];
      if (prog && !qr.completed[q.questId] && (q.turnInNpcId === npc.npcId || q.altTurnInNpcId === npc.npcId)) {
        if (isQuestReadyToTurnIn(q, prog)) {
          return { state: 'TURN_IN', quest: q, prog: prog };
        }
      }
    }
    for (var j = 0; j < QUEST_CATALOG.length; j++) {
      var q2 = QUEST_CATALOG[j];
      if (q2.giverNpcId !== npc.npcId) continue;
      if (qr.completed[q2.questId] || qr.active[q2.questId]) continue;
      if (q2.prevQuestId && !qr.completed[q2.prevQuestId]) continue;
      return { state: 'OFFER', quest: q2, prog: null };
    }
    for (var k = 0; k < QUEST_CATALOG.length; k++) {
      var q3 = QUEST_CATALOG[k];
      var prog3 = qr.active[q3.questId];
      if (prog3 && (q3.giverNpcId === npc.npcId || q3.turnInNpcId === npc.npcId)) {
        return { state: 'IN_PROGRESS', quest: q3, prog: prog3 };
      }
    }
    return null;
  }

  function acceptQuest(questId) {
    var ss = qState.saveStore;
    if (!ss || !questId) return;
    var qr = getQuestRecord(ss);
    if (qr.completed[questId] || qr.active[questId]) return;
    qr.active[questId] = { kills: 0, harvests: 0, acceptedAtMs: Date.now() };
    qr.trackedId = questId;
    ss.save();
    syncFocusedQuestTrackerHud();

    var q = QUEST_CATALOG.find(function (x) { return x.questId === questId; });
    if (q) {
      pushChronicleTickerEntry({
        accent: q.pinType === 'MSQ' ? '#facc15' : '#38bdf8',
        html: '<strong style="color:' + (q.pinType === 'MSQ' ? '#fde047' : '#7dd3fc') + ';">' + (q.pinType === 'MSQ' ? 'Main Quest: ' : 'Side Quest: ') + '</strong>' + esc(q.title)
      });
      var toast = document.getElementById('combat-toast');
      if (toast) {
        toast.textContent = (q.pinType === 'MSQ' ? 'Main Quest Accepted: ' : 'Side Quest Accepted: ') + q.title;
        toast.style.display = 'block';
      }
    }
  }

  function completeQuestTurnIn(questId, chosenFlag, turnInNpc) {
    var ss = qState.saveStore;
    var w = qState.world;
    var Eng = root.LFGEngine;
    if (!ss || !ss.profile || !questId) return;
    var qr = getQuestRecord(ss);
    var q = QUEST_CATALOG.find(function (x) { return x.questId === questId; });
    var prog = qr.active[questId];
    if (!q || !prog || !isQuestReadyToTurnIn(q, prog)) return;

    delete qr.active[questId];
    qr.completed[questId] = true;

    var p = ss.profile;
    if (!p.worldFlags) p.worldFlags = {};
    if (chosenFlag) {
      p.worldFlags[chosenFlag] = true;
      if (chosenFlag === 'FLAG_SEAL_TO_HALE') p.gold = (Number(p.gold) || 0) + 120;
    }

    var rw = q.rewards || {};
    var cid = p.activeClassId || 'ironclad_vanguard';
    var cls = (Eng && Eng.CLASS_MAP) ? Eng.CLASS_MAP.get(cid) : null;

    if (rw.gold) p.gold = (Number(p.gold) || 0) + rw.gold;
    if (rw.tallies) p.artisanTallies = (Number(p.artisanTallies) || 0) + rw.tallies;
    if (rw.cinderAsh) p.temperingFlux = (Number(p.temperingFlux) || 0) + rw.cinderAsh;
    if (rw.amber) p.resonantCatalysts = (Number(p.resonantCatalysts) || 0) + rw.amber;
    if (rw.xp && typeof ss.grantClassXp === 'function') {
      ss.grantClassXp(cid, rw.xp);
    }

    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 2 };
    var heroLv = Math.max(2, (cp && cp.level) || 2);
    var bag = Array.isArray(p.inventory) ? p.inventory : (p.inventory = []);

    var allowedWpns = (cls && (cls.allowedWeapons || cls.allowedWeaponTypes)) || [];
    if (rw.grantStarterWeapon && allowedWpns.length > 0) {
      var wArch = allowedWpns[0];
      var wDef = (Eng && Eng.WEAPON_MAP) ? Eng.WEAPON_MAP.get(wArch) : null;
      var wName = (wDef && wDef.tierTemplates && wDef.tierTemplates.RARE_BLUE && wDef.tierTemplates.RARE_BLUE.itemName) || ('Ashenhold Watch ' + wArch.replace(/_/g, ' '));
      var wItem = {
        id: 'q_wpn_' + Date.now(),
        itemId: 'q_wpn_' + Date.now(),
        slot: 'WEAPON',
        kind: 'WEAPON',
        classId: cid,
        requiredClassId: cid,
        weaponId: wArch,
        weaponArchetypeId: wArch,
        name: wName,
        itemName: wName,
        rarity: 'RARE_BLUE',
        setTier: 'OVERLAND',
        biomeThemeId: 'ASHENHOLD_RELIQUARY',
        itemLevel: heroLv,
        basePower: 126,
        atk: 22,
        atkBonus: 22,
        def: 12,
        defBonus: 12
      };
      if (root.LFGQaGrindFixV091 && typeof root.LFGQaGrindFixV091.normalizeSingleRelicItem === 'function') {
        root.LFGQaGrindFixV091.normalizeSingleRelicItem(wItem, cid);
      }
      if (!p.equippedWeapons) p.equippedWeapons = {};
      var curW = p.equippedWeapons[cid];
      if (!curW || curW.isRagtag || curW.weaponId === 'bare_fists') {
        p.equippedWeapons[cid] = wItem;
        if (p.equippedWeaponByClass) p.equippedWeaponByClass[cid] = wItem;
      } else {
        bag.unshift(wItem);
      }
    }

    var targetSlot = rw.grantStarterChestArmor ? 'CHEST' : (rw.grantArmorSlot || null);
    if (targetSlot) {
      var biomeId = rw.biome || 'ASHENHOLD_RELIQUARY';
      var isHighReg = (q.regionId === 'REG_04_REED_FEN_LOWLANDS' || q.regionId === 'REG_05_FJORD_SUN_PASS' || q.regionId === 'REG_06_TIDAL_HARBOR_REACH');
      var rar = isHighReg ? 'EPIC_PURPLE' : 'RARE_BLUE';
      var slotTitles = { HEAD: 'Helm', SHOULDERS: 'Pauldrons', CHEST: 'Brigandine', BREECHES: 'Greaves', SHOES: 'Sabatons' };
      var armTitle = (turnInNpc ? turnInNpc.name.split(' ')[0] + '\'s ' : 'Watch ') + slotTitles[targetSlot];
      var armItem = {
        id: 'q_arm_' + targetSlot + '_' + Date.now(),
        itemId: 'q_arm_' + targetSlot + '_' + Date.now(),
        slot: targetSlot,
        kind: 'ARMOR',
        classId: cid,
        requiredClassId: cid,
        setId: 'SET_OW_' + biomeId,
        setName: 'Six Lands Vanguard Charter Set',
        setTier: isHighReg ? 'DUNGEON' : 'OVERLAND',
        biomeThemeId: biomeId,
        name: armTitle,
        itemName: armTitle,
        rarity: rar,
        itemLevel: heroLv,
        atk: (rar === 'EPIC_PURPLE' ? 20 : 14) + heroLv * 2,
        atkBonus: (rar === 'EPIC_PURPLE' ? 20 : 14) + heroLv * 2,
        def: (rar === 'EPIC_PURPLE' ? 28 : 18) + heroLv * 3,
        defBonus: (rar === 'EPIC_PURPLE' ? 28 : 18) + heroLv * 3,
        hpBonus: (rar === 'EPIC_PURPLE' ? 70 : 50) + heroLv * 16
      };
      if (root.LFGQaGrindFixV091 && typeof root.LFGQaGrindFixV091.normalizeSingleRelicItem === 'function') {
        root.LFGQaGrindFixV091.normalizeSingleRelicItem(armItem, cid);
      }
      if (!p.equippedArmor) p.equippedArmor = {};
      if (!p.equippedArmor[cid]) p.equippedArmor[cid] = {};
      var curEq = p.equippedArmor[cid][targetSlot];
      if (!curEq || curEq.isRagtag || curEq.rarity === 'RAGTAG_WORN') {
        p.equippedArmor[cid][targetSlot] = armItem;
      } else {
        bag.unshift(armItem);
      }
    }

    if (rw.grantOutriderHorse) {
      p.worldFlags.FLAG_OUTRIDER_HORSE_GRANTED = true;
      if (root.LFGOverlandSim && typeof root.LFGOverlandSim.ensureStarterHorseUnlocked === 'function') {
        root.LFGOverlandSim.ensureStarterHorseUnlocked(ss);
      }
    }

    var nextQ = QUEST_CATALOG.find(function (cand) {
      return !qr.completed[cand.questId] && (!cand.prevQuestId || qr.completed[cand.prevQuestId]);
    });
    qr.trackedId = nextQ ? nextQ.questId : '';

    ss.save();
    if (w && typeof w.rebuildPartyFromProfile === 'function') {
      var lh = w.getLocalHero ? w.getLocalHero() : null;
      var sx = lh ? lh.x : 0, sz = lh ? lh.z : 0, syaw = lh ? lh.yaw : 0;
      w.rebuildPartyFromProfile();
      var lhAfter = w.getLocalHero ? w.getLocalHero() : null;
      if (lhAfter) {
        lhAfter.x = sx; lhAfter.z = sz; lhAfter.prevX = sx; lhAfter.prevZ = sz;
        lhAfter.yaw = syaw; lhAfter.prevYaw = syaw;
      }
    }

    if (root.LFGAudio && typeof root.LFGAudio.playLevelUpFanfare === 'function') {
      try { root.LFGAudio.playLevelUpFanfare(); } catch (_) {}
    }

    pushChronicleTickerEntry({
      accent: '#4ade80',
      html: '<strong style="color:#4ade80;">Quest Complete:</strong> ' + esc(q.title) +
        ' <strong style="color:#fde047;">(+' + (rw.xp || 0) + ' XP, +' + (rw.gold || 0) + 'g)</strong>'
    });

    syncFocusedQuestTrackerHud();
    var toast = document.getElementById('combat-toast');
    if (toast) {
      toast.textContent = 'QUEST COMPLETE: ' + q.title + ' -> ' + (rw.summary || 'Rewards Claimed!');
      toast.style.display = 'block';
    }
  }

  function onOverlandKillRecorded() {
    var ss = qState.saveStore;
    var w = qState.world;
    if (!ss) return;
    var qr = getQuestRecord(ss);
    var curReg = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var changed = false;

    Object.keys(qr.active).forEach(function (qid) {
      var q = QUEST_CATALOG.find(function (x) { return x.questId === qid; });
      if (!q) return;
      if (q.regionScopedKills && q.regionScopedKills !== curReg && w && w.zone === 'CAMP') return;
      var pr = qr.active[qid];
      if ((pr.kills || 0) < (q.goals.kills || 0)) {
        pr.kills = (pr.kills || 0) + 1;
        changed = true;
      }
    });
    if (changed) {
      ss.save();
      syncFocusedQuestTrackerHud();
    }
  }

  function onOverlandHarvestRecorded(nodeObj) {
    var ss = qState.saveStore;
    if (!ss) return;
    var qr = getQuestRecord(ss);
    var changed = false;

    pushChronicleTickerEntry({
      accent: '#2dd4bf',
      html: '<strong style="color:#5eead4;">Gathered:</strong> ' + esc((nodeObj && nodeObj.label) || 'Six Lands Field Resource')
    });

    Object.keys(qr.active).forEach(function (qid) {
      var q = QUEST_CATALOG.find(function (x) { return x.questId === qid; });
      if (!q) return;
      var pr = qr.active[qid];
      if ((pr.harvests || 0) < (q.goals.harvests || 0)) {
        pr.harvests = (pr.harvests || 0) + 1;
        changed = true;
      }
    });
    if (changed) {
      ss.save();
      syncFocusedQuestTrackerHud();
    }
  }

  /* ==========================================================================
   * 6. DISTINCT 3D TOWN NPC WARDROBES, ROLE PROPS & MSQ/SQ FLOATING PINS
   * ========================================================================== */
  function makeNpcArmorSnapshot(npc) {
    if (!npc.tier || npc.tier <= 0) return {};
    var rar = npc.tier >= 3 ? 'LEGENDARY_GOLD' : (npc.tier === 2 ? 'EPIC_PURPLE' : 'RARE_BLUE');
    var tierStr = npc.tier >= 3 ? 'GRAND_TRIAL' : (npc.tier === 2 ? 'DUNGEON' : 'OVERLAND');
    var mkSlot = function (sl) {
      return { slot: sl, rarity: rar, setTier: tierStr, biomeThemeId: npc.biome, setId: 'NPC_' + npc.npcId };
    };
    return {
      HEAD: mkSlot('HEAD'),
      SHOULDERS: mkSlot('SHOULDERS'),
      CHEST: mkSlot('CHEST'),
      BREECHES: mkSlot('BREECHES'),
      SHOES: mkSlot('SHOES')
    };
  }

  function buildDistinctNpcRoleRegaliaGroup(THREE, npcDef) {
    var g = new THREE.Group();
    g.name = 'LFG_V100_NpcRoleRegalia';
    g.userData = { __lfgIgnoreBounds: true, unitType: 'NPC', npcId: npcDef.npcId };

    var clothCol = npcDef.tintHex !== undefined ? npcDef.tintHex : 0x7c2d12;
    var accCol   = npcDef.accentHex !== undefined ? npcDef.accentHex : 0xfacc15;
    var clothMat = new THREE.MeshStandardMaterial({ color: clothCol, roughness: 0.62, metalness: 0.14 });
    var accMat   = new THREE.MeshStandardMaterial({ color: accCol, emissive: accCol, emissiveIntensity: 0.25, roughness: 0.28, metalness: 0.82 });
    var woodMat  = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.75, metalness: 0.08 });

    var look = npcDef.roleLook || 'ARTISAN_MASON';

    /* Ground Guild Pedestal Medallion Ring so Town NPCs stand out from players & monsters */
    var baseRing = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.58, 24),
      new THREE.MeshBasicMaterial({ color: accCol, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
    );
    baseRing.rotation.x = -Math.PI / 2;
    baseRing.position.y = 0.025;
    g.add(baseRing);

    if (look === 'WATCH_CAPTAIN' || look === 'HIGH_WARDEN') {
      /* Tall Command Banner Pole & Heraldic Pennant + Warm Watch Lantern behind shoulder */
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 2.45, 8), woodMat);
      pole.position.set(-0.34, 1.22, -0.22);
      var banner = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.03), clothMat);
      banner.position.set(-0.54, 1.96, -0.22);
      var finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), accMat);
      finial.position.set(-0.34, 2.48, -0.22);
      var mantle = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 0.22, 12), clothMat);
      mantle.position.set(0, 1.42, -0.05);
      g.add(pole, banner, finial, mantle);
      if (look === 'WATCH_CAPTAIN') {
        var lantern = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.20, 0.14), accMat);
        lantern.position.set(0.36, 1.05, 0.16);
        g.add(lantern);
      }
    } else if (look === 'MERCHANT_FACTOR') {
      /* Merchant Backpack, Brass Scale Bar & Rolled Charter Scrolls */
      var pack = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.52, 0.26), woodMat);
      pack.position.set(0, 1.22, -0.24);
      var roll = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.52, 10), accMat);
      roll.rotation.z = Math.PI / 2;
      roll.position.set(0, 1.54, -0.24);
      var sash = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.045, 8, 16), clothMat);
      sash.rotation.x = Math.PI * 0.42;
      sash.position.set(0, 1.16, 0.01);
      g.add(pack, roll, sash);
    } else if (look === 'CHOIR_VOTARY') {
      /* First-Bell Golden Sanctuary Halo & Floating Prayer Beads */
      var halo = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.024, 8, 24), accMat);
      halo.position.set(0, 1.78, -0.14);
      var stole = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.64, 0.04), clothMat);
      stole.position.set(0, 1.12, 0.16);
      g.add(halo, stole);
    } else if (look === 'MASTER_SMITH') {
      /* Heavy Blacksmith Leather Apron & Glowing Forge Ingot */
      var apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.66, 0.08), clothMat);
      apron.position.set(0, 0.98, 0.17);
      var hammerHead = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.11, 0.11), accMat);
      hammerHead.position.set(0.34, 0.96, 0.22);
      g.add(apron, hammerHead);
    } else if (look === 'STAR_SCHOLAR') {
      /* Qamarid Astrolabe Ring & Floating Star Tome */
      var astro = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.02, 8, 24), accMat);
      astro.rotation.y = Math.PI * 0.25;
      astro.position.set(0, 1.56, -0.22);
      g.add(astro);
    } else {
      /* Citizen / Outrider Tunic Sash & Tool Satchel */
      var satchel = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.22, 0.14), clothMat);
      satchel.position.set(0.28, 0.96, 0.08);
      var cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.12, 10), clothMat);
      cap.position.set(0, 1.78, 0);
      g.add(satchel, cap);
    }

    /* Apply subtle distinct tint to untextured/shared rig materials if needed */
    g.traverse(function (ch) {
      ch.userData = ch.userData || {};
      ch.userData.__lfgIgnoreBounds = true;
      ch.userData.unitType = 'NPC';
      ch.userData.npcId = npcDef.npcId;
    });
    return g;
  }

  function build3dQuestMarkerGroup(THREE) {
    var rootPin = new THREE.Group();
    rootPin.name = 'LFG_V100_QuestPin3D';
    rootPin.position.set(0, 2.46, 0);
    rootPin.visible = false;

    /* 1. MSQ Ornate Gold Solar Crest (Octahedron + Outer Halo + Cross Finials) */
    var msqGrp = new THREE.Group();
    var msqGold = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
    var msqCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0), msqGold);
    msqCore.scale.set(0.85, 1.48, 0.85);
    var msqHalo = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.024, 8, 22), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
    msqGrp.add(msqCore, msqHalo);

    /* 2. Side Quest Sky-Cyan Double-Chevron Crystal */
    var sqGrp = new THREE.Group();
    var sqMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    var sqCone = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.30, 4), sqMat);
    sqCone.rotation.x = Math.PI; /* Pointing downward like ESO Side Quest chevron */
    var sqTop = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), new THREE.MeshBasicMaterial({ color: 0xbae6fd }));
    sqTop.position.y = 0.22;
    sqGrp.add(sqCone, sqTop);

    /* 3. Turn-In Radiant Emerald Ring + Jewel */
    var turnGrp = new THREE.Group();
    var turnMat = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
    var turnRing = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 24), turnMat);
    var turnGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), new THREE.MeshBasicMaterial({ color: 0xecfdf5 }));
    turnGrp.add(turnRing, turnGem);

    rootPin.add(msqGrp, sqGrp, turnGrp);
    rootPin.userData = { __lfgIgnoreBounds: true, msqGrp: msqGrp, sqGrp: sqGrp, turnGrp: turnGrp };
    return rootPin;
  }

  function tintNpcMaterialsForDistinctLook(THREE, rig, npcDef) {
    if (!THREE || !rig || !npcDef || npcDef.tintHex === undefined) return;
    var tint = new THREE.Color(npcDef.tintHex);
    rig.traverse(function (n) {
      if (!n || !(n.isMesh || n.isSkinnedMesh) || !n.material) return;
      if (n.parent && n.parent.name === 'LFG_V100_NpcRoleRegalia') return;
      var mats = Array.isArray(n.material) ? n.material : [n.material];
      for (var i = 0; i < mats.length; i++) {
        var m = mats[i];
        if (m && m.color && !m.__v100NpcTinted) {
          m.__v100NpcTinted = true;
          m.color.lerp(tint, 0.36);
        }
      }
    });
  }

  function buildRegionNpcs3D(THREE, worldMgr, worldGroup, regionId) {
    var Models = root.LFGModels;
    var OW = root.LFGOpenWorld;
    if (!THREE || !Models || typeof Models.buildHeroRig !== 'function') return;

    var defs = REGION_NPCS[regionId] || REGION_NPCS.REG_01_ASHENHOLD_BASIN;
    var grp = new THREE.Group();
    grp.name = 'LFG_V090_RegionNpcsGroup';
    var lib = worldMgr.pbrLib || (Models.createPbrLibrary ? Models.createPbrLibrary(THREE) : null);
    var live = [];

    for (var i = 0; i < defs.length; i++) {
      var d = defs[i];
      var fakeEntity = {
        id: d.npcId,
        name: d.name,
        isLocal: false,
        classId: d.classId,
        gender: d.gender,
        weaponId: d.weaponId || 'bare_fists',
        weaponRarity: d.tier >= 2 ? 'EPIC_PURPLE' : (d.tier === 1 ? 'RARE_BLUE' : 'RAGTAG_WORN'),
        weaponItem: { biomeThemeId: d.biome, setTier: d.tier >= 2 ? 'DUNGEON' : 'OVERLAND' },
        equippedArmorSnapshot: makeNpcArmorSnapshot(d),
        hp: 1000, maxHp: 1000,
        x: d.x, z: d.z, yaw: d.yaw || 0
      };

      var rig = Models.buildHeroRig(THREE, lib, fakeEntity, qState.saveStore);
      var sc = Number(d.scale) || 1.0;
      rig.scale.set(sc, sc, sc);
      var gy = OW ? OW.getWalkableSurfaceHeight(regionId, d.x, d.z) : 0;
      rig.position.set(d.x, gy, d.z);
      rig.rotation.y = d.yaw || 0;

      var regalia = buildDistinctNpcRoleRegaliaGroup(THREE, d);
      var pinMesh = build3dQuestMarkerGroup(THREE);
      rig.add(regalia, pinMesh);
      tintNpcMaterialsForDistinctLook(THREE, rig, d);

      rig.traverse(function (ch) {
        if (ch.userData && ch.userData.unitType === 'ALLY') {
          ch.userData.unitType = 'NPC';
          ch.userData.npcId = d.npcId;
        }
      });

      grp.add(rig);
      live.push({
        def: d,
        entity: fakeEntity,
        mesh: rig,
        regalia: regalia,
        pinMesh: pinMesh,
        homeX: d.x,
        homeZ: d.z,
        phase: (d.patrol && d.patrol.phase) || 0
      });
    }

    worldGroup.add(grp);
    qState.npcGroup = grp;
    qState.npcBuiltRegion = regionId;
    qState.liveNpcs = live;
  }

  /* ==========================================================================
   * 7. ILLUMINATED ESO QUEST CHRONICLE MODAL (#v090-quest-modal)
   * ========================================================================== */
  function buildNpcPortraitSvg(npcDef) {
    var look = (npcDef && npcDef.roleLook) || 'WATCH_CAPTAIN';
    var acc = '#' + ('000000' + ((npcDef && npcDef.accentHex) || 0xfacc15).toString(16)).slice(-6);
    if (look === 'WATCH_CAPTAIN' || look === 'HIGH_WARDEN') {
      return '<svg viewBox="0 0 36 36" width="34" height="34" fill="none">' +
        '<path d="M18 4L8 8.5v9c0 7.2 4.3 12.2 10 14.5 5.7-2.3 10-7.3 10-14.5v-9L18 4z" fill="' + acc + '" fill-opacity="0.22" stroke="' + acc + '" stroke-width="2"/>' +
        '<path d="M13 15h10M18 10v14" stroke="#fffbeb" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    if (look === 'CHOIR_VOTARY') {
      return '<svg viewBox="0 0 36 36" width="34" height="34" fill="none">' +
        '<circle cx="18" cy="18" r="12" stroke="#facc15" stroke-width="2" fill="rgba(250,204,21,0.16)"/>' +
        '<path d="M18 9v18M9 18h18" stroke="#fef08a" stroke-width="2.2" stroke-linecap="round"/></svg>';
    }
    if (look === 'MASTER_SMITH') {
      return '<svg viewBox="0 0 36 36" width="34" height="34" fill="none">' +
        '<rect x="9" y="9" width="18" height="7" rx="2" fill="' + acc + '" fill-opacity="0.3" stroke="' + acc + '" stroke-width="2"/>' +
        '<path d="M18 16v13M13 29h10" stroke="#fef08a" stroke-width="2.4" stroke-linecap="round"/></svg>';
    }
    return '<svg viewBox="0 0 36 36" width="34" height="34" fill="none">' +
      '<polygon points="18,4 22,14 32,18 22,22 18,32 14,22 4,18 14,14" fill="' + acc + '" fill-opacity="0.24" stroke="' + acc + '" stroke-width="1.9"/></svg>';
  }

  function buildVisualRewardCardsHtml(q) {
    var rw = (q && q.rewards) || {};
    var cards = [];
    if (rw.xp) {
      cards.push({ col: '#c084fc', icon: 'XP', title: '+' + rw.xp + ' Experience', sub: q.questId === 'MSQ-01' ? 'Promotes to Lv.2!' : 'Class & Skill Mastery' });
    }
    if (rw.gold) {
      cards.push({ col: '#facc15', icon: 'G', title: '+' + rw.gold + ' Gold Coin', sub: 'Six Lands Sovereign Mint' });
    }
    if (rw.grantStarterWeapon) {
      cards.push({ col: '#38bdf8', icon: 'WPN', title: 'First Class Weapon', sub: 'Rare Watch Armory Relic' });
    }
    if (rw.grantStarterChestArmor || rw.grantArmorSlot) {
      var sl = rw.grantStarterChestArmor ? 'CHEST' : rw.grantArmorSlot;
      cards.push({ col: '#60a5fa', icon: sl.slice(0, 3), title: 'Regional ' + sl.charAt(0) + sl.slice(1).toLowerCase(), sub: '3D Set Armor Upgrade' });
    }
    if (rw.grantOutriderHorse) {
      cards.push({ col: '#4ade80', icon: 'MNT', title: 'Outrider Riding Horse', sub: 'Summon Outdoors [H]' });
    }
    if (rw.tallies) {
      cards.push({ col: '#34d399', icon: 'TLY', title: '+' + rw.tallies + ' Guild Tally', sub: 'Free Artisan Decor Token' });
    }
    if (rw.cinderAsh || rw.amber) {
      cards.push({ col: '#fb923c', icon: 'MAT', title: rw.amber ? ('+' + rw.amber + ' Bell Amber') : ('+' + rw.cinderAsh + ' Cinder-Ash'), sub: 'Set-Forge & Temper' });
    }

    return '<div class="v100-qm-rw-grid">' + cards.map(function (c) {
      return '<div class="v100-qm-rw-card" style="border-color:' + c.col + '66;">' +
        '<div style="width:28px;height:28px;border-radius:7px;background:rgba(9,8,20,0.9);border:1.5px solid ' + c.col + ';color:' + c.col + ';display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:900;flex-shrink:0;">' + esc(c.icon) + '</div>' +
        '<div style="min-width:0;">' +
          '<div style="font-size:10.5px;font-weight:900;color:#fffbeb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(c.title) + '</div>' +
          '<div style="font-size:8.8px;color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(c.sub) + '</div>' +
        '</div>' +
      '</div>';
    }).join('') + '</div>';
  }

  function ensureNpcOverheadAndModalDom() {
    if (typeof document === 'undefined' || !document.body) return;
    injectStage3QuestAndTickerStyles();
    ensureChronicleTickerDom();

    if (!qState.overheadRoot) {
      var layer = document.createElement('div');
      layer.id = 'v090-npc-overhead-layer';
      layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;overflow:hidden;';
      document.body.appendChild(layer);
      qState.overheadRoot = layer;

      for (var i = 0; i < 6; i++) {
        (function () {
          var tag = document.createElement('div');
          /* VF6-10 FIX: Transparent 3-tier flex stack so friendly NPCs never look like hostile boxed enemy plates! */
          tag.style.cssText = 'position:absolute;left:0;top:0;display:none;pointer-events:auto;cursor:pointer;' +
            'flex-direction:column;align-items:center;gap:2px;white-space:nowrap;text-align:center;';
          tag.addEventListener('click', function () {
            var nid = tag.dataset.npcid;
            var found = qState.liveNpcs.find(function (n) { return n.def.npcId === nid; });
            if (found) openNpcDialogueModal(found.def);
          });
          layer.appendChild(tag);
          qState.overheadPool.push(tag);
        })();
      }
    }

    if (!document.getElementById('v090-quest-modal')) {
      var modal = document.createElement('div');
      modal.id = 'v090-quest-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML =
        '<div class="modal-card v100-qm-shell">' +
          '<div class="v100-qm-banner">' +
            '<div style="display:flex;align-items:center;gap:11px;min-width:0;">' +
              '<div class="v100-qm-portrait" id="v100-qm-portrait-box"></div>' +
              '<div style="min-width:0;">' +
                '<div id="v100-qm-chapter-rubric" style="font-size:9px;font-weight:900;letter-spacing:0.9px;color:#fde68a;text-transform:uppercase;">SIX LANDS CHRONICLE</div>' +
                '<div id="v090-qm-npc-name" style="font-size:16px;font-weight:900;color:#fffbeb;font-family:Georgia,serif;"></div>' +
                '<div id="v090-qm-npc-title" style="font-size:10.5px;color:#93c5fd;font-weight:700;"></div>' +
              '</div>' +
            '</div>' +
            '<button type="button" id="v090-qm-close-btn" class="btn">Farewell</button>' +
          '</div>' +
          '<div class="v100-qm-body">' +
            '<div id="v090-qm-quest-badge" style="display:none;padding:6px 10px;border-radius:8px;background:rgba(161,98,7,0.24);border:1px solid rgba(250,204,21,0.55);"></div>' +
            '<div id="v090-qm-dialogue" class="v100-qm-parchment"></div>' +
            '<div id="v100-qm-objectives" style="display:none;"></div>' +
            '<div id="v090-qm-choices" style="display:none;flex-direction:column;gap:6px;"></div>' +
            '<div id="v090-qm-rewards" style="display:none;flex-direction:column;gap:5px;"></div>' +
            '<div id="v090-qm-actions" style="display:flex;justify-content:flex-end;gap:8px;padding-top:4px;border-top:1px solid rgba(212,175,55,0.22);"></div>' +
          '</div>' +
        '</div>';
      document.body.appendChild(modal);

      document.getElementById('v090-qm-close-btn').addEventListener('click', function () {
        modal.classList.remove('active');
      });
    }
  }

  function openNpcDialogueModal(npcDef) {
    var ss = qState.saveStore;
    if (!npcDef || !ss) return;
    ensureNpcOverheadAndModalDom();

    var modal = document.getElementById('v090-quest-modal');
    var portBox = document.getElementById('v100-qm-portrait-box');
    var rubricEl = document.getElementById('v100-qm-chapter-rubric');
    var nameEl = document.getElementById('v090-qm-npc-name');
    var titleEl = document.getElementById('v090-qm-npc-title');
    var badgeEl = document.getElementById('v090-qm-quest-badge');
    var dlgEl = document.getElementById('v090-qm-dialogue');
    var objBox = document.getElementById('v100-qm-objectives');
    var chBox = document.getElementById('v090-qm-choices');
    var rwBox = document.getElementById('v090-qm-rewards');
    var actBox = document.getElementById('v090-qm-actions');

    if (portBox) portBox.innerHTML = buildNpcPortraitSvg(npcDef);
    nameEl.textContent = npcDef.name;
    titleEl.textContent = npcDef.title;

    var qInfo = getNpcQuestInteraction(npcDef, ss);
    qState.activeModalNpc = npcDef;
    qState.activeModalQuest = qInfo ? qInfo.quest : null;
    qState.selectedChoiceFlag = (qInfo && qInfo.quest && Array.isArray(qInfo.quest.choices) && qInfo.quest.choices[0])
      ? qInfo.quest.choices[0].flag
      : null;

    if (!qInfo) {
      if (rubricEl) rubricEl.textContent = 'TOWN & ROAD COUNSEL';
      badgeEl.style.display = 'none';
      if (objBox) objBox.style.display = 'none';
      chBox.style.display = 'none';
      rwBox.style.display = 'none';
      dlgEl.textContent = '"' + npcDef.ambientLine + '"';
      actBox.innerHTML = '<button type="button" class="btn primary" id="v090-qm-ok-btn">Safe Travels</button>';
      document.getElementById('v090-qm-ok-btn').addEventListener('click', function () { modal.classList.remove('active'); });
      modal.classList.add('active');
      return;
    }

    var q = qInfo.quest;
    var isMsq = (q.pinType === 'MSQ');
    if (rubricEl) {
      rubricEl.textContent = q.chapterTag || (isMsq ? 'MAIN STORY CHRONICLE' : 'REGIONAL SIDE QUEST');
      rubricEl.style.color = isMsq ? '#fde047' : '#7dd3fc';
    }

    badgeEl.style.display = 'block';
    badgeEl.style.borderColor = (qInfo.state === 'TURN_IN') ? '#4ade80' : (isMsq ? '#facc15' : '#38bdf8');
    badgeEl.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
        '<strong style="font-size:12.5px;color:' + (qInfo.state === 'TURN_IN' ? '#86efac' : (isMsq ? '#fef08a' : '#bae6fd')) + ';">' +
          (isMsq ? 'Main Quest: ' : 'Side Quest: ') + esc(q.title) +
        '</strong>' +
        '<span class="pill" style="font-size:9px;color:' + (qInfo.state === 'TURN_IN' ? '#4ade80' : '#fde68a') + ';">' +
          (qInfo.state === 'TURN_IN' ? 'READY TO COMPLETE' : (qInfo.state === 'OFFER' ? 'NEW QUEST' : 'IN PROGRESS')) +
        '</span>' +
      '</div>' +
      (q.loreHook ? ('<div style="font-size:10px;color:#cbd5e1;margin-top:3px;font-style:italic;">' + esc(q.loreHook) + '</div>') : '');

    /* Visual Objective Checklist Bars */
    if (objBox) {
      var curK = (qInfo.prog && qInfo.prog.kills) || 0;
      var curH = (qInfo.prog && qInfo.prog.harvests) || 0;
      var objRows = [];
      if (q.goals.kills > 0) {
        var kPct = Math.min(100, Math.round((Math.min(curK, q.goals.kills) / q.goals.kills) * 100));
        objRows.push(
          '<div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:800;color:#f8fafc;">' +
            '<span>Defeat Regional Hostiles</span><span style="color:#fde047;">' + Math.min(curK, q.goals.kills) + ' / ' + q.goals.kills + '</span>' +
          '</div>' +
          '<div class="bar-track" style="height:5px;"><div class="bar-fill" style="width:' + (qInfo.state === 'OFFER' ? 0 : kPct) + '%;background:linear-gradient(90deg,#dc2626,#f59e0b);"></div></div>'
        );
      }
      if (q.goals.harvests > 0) {
        var hPct = Math.min(100, Math.round((Math.min(curH, q.goals.harvests) / q.goals.harvests) * 100));
        objRows.push(
          '<div style="display:flex;justify-content:space-between;font-size:10.5px;font-weight:800;color:#f8fafc;margin-top:2px;">' +
            '<span>Gather Keen-Eye Field Resources</span><span style="color:#5eead4;">' + Math.min(curH, q.goals.harvests) + ' / ' + q.goals.harvests + '</span>' +
          '</div>' +
          '<div class="bar-track" style="height:5px;"><div class="bar-fill" style="width:' + (qInfo.state === 'OFFER' ? 0 : hPct) + '%;background:linear-gradient(90deg,#0d9488,#2dd4bf);"></div></div>'
        );
      }
      if (objRows.length > 0) {
        objBox.style.display = 'block';
        objBox.innerHTML = '<div class="v100-qm-obj-bar">' + objRows.join('') + '</div>';
      } else {
        objBox.style.display = 'none';
      }
    }

    rwBox.style.display = 'flex';
    rwBox.innerHTML =
      '<div style="font-size:10px;font-weight:900;color:#86efac;letter-spacing:0.6px;">CHRONICLE REWARDS UPON COMPLETION:</div>' +
      buildVisualRewardCardsHtml(q);

    if (qInfo.state === 'OFFER') {
      chBox.style.display = 'none';
      dlgEl.textContent = '"' + q.offerDialogue + '"';
      actBox.innerHTML =
        '<button type="button" class="btn" id="v090-qm-later-btn">Not Yet</button>' +
        '<button type="button" class="btn primary" id="v090-qm-accept-btn" style="padding:8px 16px;font-size:12.5px;">Accept Quest</button>';
      document.getElementById('v090-qm-later-btn').addEventListener('click', function () { modal.classList.remove('active'); });
      document.getElementById('v090-qm-accept-btn').addEventListener('click', function () {
        acceptQuest(q.questId);
        modal.classList.remove('active');
      });
    } else if (qInfo.state === 'IN_PROGRESS') {
      chBox.style.display = 'none';
      dlgEl.textContent = '"' + q.progressDialogue + '"';
      actBox.innerHTML = '<button type="button" class="btn primary" id="v090-qm-cont-btn">Continue Quest</button>';
      document.getElementById('v090-qm-cont-btn').addEventListener('click', function () { modal.classList.remove('active'); });
    } else {
      dlgEl.textContent = '"' + q.turnInDialogue + '"';
      if (Array.isArray(q.choices) && q.choices.length > 0) {
        chBox.style.display = 'flex';
        chBox.innerHTML = '<div style="font-size:10px;font-weight:900;color:#fde047;">CHOOSE YOUR FACTION ALIGNMENT:</div>' +
          q.choices.map(function (c, idx) {
            return '<button type="button" class="btn' + (idx === 0 ? ' primary' : '') + '" data-qchoice="' + esc(c.flag) + '" style="text-align:left;padding:8px 11px;">' +
              esc(c.label) +
            '</button>';
          }).join('');
        chBox.querySelectorAll('[data-qchoice]').forEach(function (b) {
          b.addEventListener('click', function () {
            qState.selectedChoiceFlag = b.dataset.qchoice;
            chBox.querySelectorAll('[data-qchoice]').forEach(function (x) { x.classList.toggle('primary', x === b); });
          });
        });
      } else {
        chBox.style.display = 'none';
      }

      actBox.innerHTML =
        '<button type="button" class="btn primary" id="v090-qm-complete-btn" style="padding:8px 18px;font-size:12.5px;border-color:#4ade80;background:linear-gradient(135deg,#15803d,#047857);">Complete Quest &amp; Claim Rewards</button>';
      document.getElementById('v090-qm-complete-btn').addEventListener('click', function () {
        completeQuestTurnIn(q.questId, qState.selectedChoiceFlag, npcDef);
        modal.classList.remove('active');
      });
    }

    modal.classList.add('active');
  }

  function cleanQuestDisplayTitle(rawTitle) {
    return String(rawTitle || '').replace(/^(?:MSQ|SQ)-\d+:\s*/i, '');
  }

  function findNpcById(npcId) {
    var found = null;
    Object.keys(REGION_NPCS).forEach(function (rid) {
      REGION_NPCS[rid].forEach(function (n) { if (n.npcId === npcId) found = n; });
    });
    return found;
  }

  function renderQuestJournalHtml(ssArg) {
    var ss = ssArg || qState.saveStore;
    if (!ss) return '<div style="color:#94a3b8;font-size:11px;">Loading Six Lands Chronicle...</div>';
    var qr = getQuestRecord(ss);
    var Eng = root.LFGEngine;
    var activeCards = [];
    var availCards = [];
    var doneCards = [];

    for (var i = 0; i < QUEST_CATALOG.length; i++) {
      var q = QUEST_CATALOG[i];
      var isMsq = (q.pinType === 'MSQ');
      var cleanTitle = cleanQuestDisplayTitle(q.title);
      var regObj = Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[q.regionId];
      var regLabel = regObj ? (regObj.cityName + ' (' + regObj.name + ')') : q.regionId;
      var giver = findNpcById(q.giverNpcId);
      var turnNpc = findNpcById(q.turnInNpcId);
      var badgeCol = isMsq ? '#fde047' : '#38bdf8';
      var typeTag = isMsq ? 'MAIN QUEST' : 'SIDE QUEST';

      if (qr.active && qr.active[q.questId] && !qr.completed[q.questId]) {
        var pr = qr.active[q.questId];
        var ready = isQuestReadyToTurnIn(q, pr);
        var isTracked = (qr.trackedId === q.questId);
        var progBits = [];
        if (q.goals.kills > 0) progBits.push('Defeat Foes: ' + Math.min(pr.kills || 0, q.goals.kills) + '/' + q.goals.kills);
        if (q.goals.harvests > 0) progBits.push('Gather Resources: ' + Math.min(pr.harvests || 0, q.goals.harvests) + '/' + q.goals.harvests);
        activeCards.push(
          '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:5px;border-left:3.5px solid ' + (ready ? '#4ade80' : badgeCol) + ';">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
              '<div><span style="font-size:9px;font-weight:900;color:' + badgeCol + ';letter-spacing:0.5px;">' + typeTag + ' &bull; ' + esc(regLabel) + '</span>' +
              '<div style="font-size:12.5px;font-weight:900;color:#fffbeb;font-family:Georgia,serif;">' + esc(cleanTitle) + '</div></div>' +
              '<div style="display:flex;gap:4px;">' +
                '<button type="button" class="btn' + (isTracked ? ' primary' : '') + '" data-v100trackq="' + esc(q.questId) + '" style="font-size:9.5px;padding:3px 8px;">' + (isTracked ? 'Tracking' : 'Track') + '</button>' +
                '<button type="button" class="btn" data-v100mapq="' + esc(q.regionId) + '" style="font-size:9.5px;padding:3px 8px;">Map</button>' +
              '</div>' +
            '</div>' +
            '<div style="font-size:10.5px;color:#cbd5e1;font-style:italic;">' + esc(q.loreHook || '') + '</div>' +
            '<div style="font-size:10.5px;font-weight:800;color:' + (ready ? '#86efac' : '#fde68a') + ';">' +
              (ready ? ('Ready to Complete -- Speak to ' + esc(turnNpc ? turnNpc.name : 'Quest Giver')) : esc(progBits.join('  |  '))) +
            '</div>' +
            '<div style="font-size:9.8px;color:#93c5fd;">Rewards: ' + esc((q.rewards && q.rewards.summary) || '') + '</div>' +
          '</div>'
        );
      } else if (!qr.completed[q.questId] && (!q.prevQuestId || qr.completed[q.prevQuestId])) {
        availCards.push(
          '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;border-left:3px solid ' + badgeCol + ';opacity:0.94;">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
              '<div><span style="font-size:8.8px;font-weight:900;color:' + badgeCol + ';">AVAILABLE ' + typeTag + ' &bull; ' + esc(regLabel) + '</span>' +
              '<div style="font-size:11.5px;font-weight:900;color:#f8fafc;font-family:Georgia,serif;">' + esc(cleanTitle) + '</div></div>' +
              '<button type="button" class="btn" data-v100mapq="' + esc(q.regionId) + '" style="font-size:9.5px;padding:3px 8px;">Locate on Map</button>' +
            '</div>' +
            '<div style="font-size:10px;color:#cbd5e1;">Speak to <strong style="color:#fde68a;">' + esc(giver ? giver.name : 'Quest Giver') + '</strong> -- ' + esc((q.rewards && q.rewards.summary) || '') + '</div>' +
          '</div>'
        );
      } else if (qr.completed[q.questId]) {
        doneCards.push(
          '<div style="font-size:10px;color:#86efac;padding:3px 8px;background:rgba(6,78,59,0.28);border:1px solid rgba(74,222,128,0.35);border-radius:6px;">' +
            '&#10003; <strong>' + typeTag + ':</strong> ' + esc(cleanTitle) + ' <span style="color:#94a3b8;">(' + esc(regLabel) + ')</span>' +
          '</div>'
        );
      }
    }

    return '<div style="display:flex;flex-direction:column;gap:8px;">' +
      (activeCards.length > 0
        ? ('<div style="font-size:10.5px;font-weight:900;color:#fde047;letter-spacing:0.5px;">ACTIVE QUESTS (' + activeCards.length + ')</div>' + activeCards.join(''))
        : '<div style="font-size:10.5px;color:#fde68a;">No active quest accepted yet -- speak to the highlighted Quest Giver below!</div>') +
      (availCards.length > 0
        ? ('<div style="font-size:10.5px;font-weight:900;color:#7dd3fc;letter-spacing:0.5px;margin-top:4px;">AVAILABLE IN THE SIX LANDS (' + availCards.length + ')</div>' + availCards.join(''))
        : '') +
      (doneCards.length > 0
        ? ('<div style="font-size:10px;font-weight:900;color:#86efac;letter-spacing:0.5px;margin-top:4px;">COMPLETED CHRONICLES (' + doneCards.length + ')</div><div style="display:flex;flex-direction:column;gap:4px;">' + doneCards.join('') + '</div>')
        : '') +
    '</div>';
  }

  function bindQuestJournalContainerEvents(container, onCloseModal) {
    if (!container) return;
    container.querySelectorAll('[data-v100trackq]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ss = qState.saveStore;
        if (!ss) return;
        var qr = getQuestRecord(ss);
        qr.trackedId = btn.getAttribute('data-v100trackq');
        ss.save();
        syncFocusedQuestTrackerHud();
        container.innerHTML = renderQuestJournalHtml(ss);
        bindQuestJournalContainerEvents(container, onCloseModal);
      });
    });
    container.querySelectorAll('[data-v100mapq]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var rid = btn.getAttribute('data-v100mapq');
        if (typeof onCloseModal === 'function') onCloseModal();
        var HW = root.LFGPatchV086_HudWorld;
        if (HW && typeof HW.openWorldMapModal === 'function') {
          HW.openWorldMapModal(rid);
        }
      });
    });
  }

  function openQuestJournalModal() {
    if (typeof document === 'undefined' || !document.body) return;
    var modal = document.getElementById('v100-quest-journal-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'v100-quest-journal-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML =
        '<div class="modal-card" style="max-width:650px;border:2px solid #d4af37;background:linear-gradient(175deg,#171326,#0c0a16);">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-bottom:1px solid rgba(212,175,55,0.38);padding-bottom:7px;">' +
            '<strong style="color:#fde047;font-size:15px;font-family:Georgia,serif;">Six Lands Quest Journal &amp; Campaign Chronicle</strong>' +
            '<button type="button" class="btn" id="v100-qj-close-btn">Close</button>' +
          '</div>' +
          '<div id="v100-qj-body" style="max-height:66vh;overflow-y:auto;padding-right:2px;"></div>' +
        '</div>';
      document.body.appendChild(modal);
      document.getElementById('v100-qj-close-btn').addEventListener('click', function () {
        modal.classList.remove('active');
      });
    }
    var body = document.getElementById('v100-qj-body');
    if (body) {
      body.innerHTML = renderQuestJournalHtml(qState.saveStore);
      bindQuestJournalContainerEvents(body, function () { modal.classList.remove('active'); });
    }
    modal.classList.add('active');
  }

  function syncFocusedQuestTrackerHud() {
    var ss = qState.saveStore;
    var pill = document.getElementById('focused-quest-pill');
    if (!ss || !pill) return;

    if (!pill.__v100QuestJournalBound) {
      pill.__v100QuestJournalBound = true;
      pill.style.pointerEvents = 'auto';
      pill.style.cursor = 'pointer';
      pill.title = 'Tap to Open Quest Journal [J]';
      pill.addEventListener('click', function () {
        openQuestJournalModal();
      });
    }

    var qr = getQuestRecord(ss);
    var activeIds = Object.keys(qr.active || {});
    var qId = (qr.trackedId && qr.active[qr.trackedId]) ? qr.trackedId : (activeIds[0] || qr.trackedId);
    var q = QUEST_CATALOG.find(function (x) { return x.questId === qId; });
    if (!q) {
      q = QUEST_CATALOG.find(function (cand) {
        return !qr.completed[cand.questId] && (!cand.prevQuestId || qr.completed[cand.prevQuestId]);
      });
    }
    if (!q) {
      pill.textContent = 'Six Lands Campaign: Explore All 6 Regions, Dungeons & Estates';
      return;
    }

    var cleanTitle = cleanQuestDisplayTitle(q.title);
    var pfx = (q.pinType === 'MSQ') ? 'Main Quest: ' : 'Side Quest: ';
    var prog = qr.active[q.questId];
    if (!prog) {
      var giver = findNpcById(q.giverNpcId);
      pill.textContent = pfx + cleanTitle + ' -- Speak to ' + (giver ? giver.name : 'Quest Giver');
      pill.style.borderColor = (q.pinType === 'MSQ') ? 'rgba(250, 204, 21, 0.72)' : 'rgba(56, 189, 248, 0.72)';
      pill.classList.remove('v085-collapsed');
      return;
    }

    if (isQuestReadyToTurnIn(q, prog)) {
      var turnNpc = findNpcById(q.turnInNpcId);
      pill.textContent = 'Complete ' + pfx + cleanTitle + ' -- Return to ' + (turnNpc ? turnNpc.name : 'Quest Giver');
      pill.style.borderColor = '#4ade80';
      pill.classList.remove('v085-collapsed');
    } else {
      var parts = [];
      if (q.goals.kills > 0) parts.push('Foes ' + Math.min(prog.kills || 0, q.goals.kills) + '/' + q.goals.kills);
      if (q.goals.harvests > 0) parts.push('Gather ' + Math.min(prog.harvests || 0, q.goals.harvests) + '/' + q.goals.harvests);
      pill.textContent = pfx + cleanTitle + ' (' + parts.join(' | ') + ')';
      pill.style.borderColor = (q.pinType === 'MSQ') ? 'rgba(250, 204, 21, 0.65)' : 'rgba(56, 189, 248, 0.65)';
    }
  }

  function stepNpcsAndOverheadTags(THREE, scene, camera, dt, clockSec) {
    var w = qState.world;
    var ss = qState.saveStore;
    var OW = root.LFGOpenWorld;
    var Models = root.LFGModels;
    ensureNpcOverheadAndModalDom();
    pollCombatDeathsAndInventoryForTicker();

    var pg = document.getElementById('pregame-start-screen');
    var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');

    if (!w || !ss || pgOpen || w.zone !== 'CAMP' || !camera || !THREE) {
      for (var hi = 0; hi < qState.overheadPool.length; hi++) {
        qState.overheadPool[hi].style.display = 'none';
      }
      return;
    }

    var regId = w.currentRegionId || (OW && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var vProj = new THREE.Vector3();
    var usedTags = 0;
    var closestNpc = null;
    var closestDist = 3.35;

    for (var i = 0; i < qState.liveNpcs.length; i++) {
      var n = qState.liveNpcs[i];
      var d = n.def;
      var ent = n.entity;

      if (d.patrol) {
        n.phase += dt * (d.patrol.speed || 0.45);
        var nx = n.homeX + Math.cos(n.phase) * d.patrol.radius;
        var nz = n.homeZ + Math.sin(n.phase) * (d.patrol.radius * 0.65);
        var dx = nx - ent.x;
        var dz = nz - ent.z;
        ent.vx = dx / Math.max(0.016, dt);
        ent.vz = dz / Math.max(0.016, dt);
        ent.x = nx;
        ent.z = nz;
        ent.yaw = Math.atan2(dx, dz);
      } else if (lh && Math.hypot((lh.x || 0) - ent.x, (lh.z || 0) - ent.z) < 5.5) {
        ent.vx = 0; ent.vz = 0;
        ent.yaw = Math.atan2((lh.x || 0) - ent.x, (lh.z || 0) - ent.z);
      } else {
        ent.vx = 0; ent.vz = 0;
      }

      var gy = OW ? OW.getWalkableSurfaceHeight(regId, ent.x, ent.z) : 0;
      n.mesh.position.set(ent.x, gy, ent.z);
      n.mesh.rotation.y = ent.yaw;
      if (Models && typeof Models.animateHero === 'function') {
        Models.animateHero(n.mesh, ent, clockSec, dt);
      }

      /* Ensure custom NPC role regalia & 3D quest pin stay attached after Mixamo .GLB hot-swap! */
      if (n.regalia && n.regalia.parent !== n.mesh) {
        n.mesh.add(n.regalia);
        tintNpcMaterialsForDistinctLook(THREE, n.mesh, d);
      }
      if (n.pinMesh && n.pinMesh.parent !== n.mesh) {
        n.mesh.add(n.pinMesh);
      }

      var qInt = getNpcQuestInteraction(d, ss);
      if (qInt && n.pinMesh && n.pinMesh.userData) {
        n.pinMesh.visible = true;
        n.pinMesh.position.y = 2.44 + Math.sin(clockSec * 3.1 + i) * 0.08;
        n.pinMesh.rotation.y = clockSec * 1.65;
        var pUd = n.pinMesh.userData;
        var isTurn = (qInt.state === 'TURN_IN');
        var isMsq = !isTurn && (qInt.quest.pinType === 'MSQ');
        if (pUd.turnGrp) pUd.turnGrp.visible = isTurn;
        if (pUd.msqGrp)  pUd.msqGrp.visible  = isMsq;
        if (pUd.sqGrp)   pUd.sqGrp.visible   = (!isTurn && !isMsq);
      } else if (n.pinMesh) {
        n.pinMesh.visible = false;
      }

      if (lh && !w.inCombat) {
        var distH = Math.hypot((lh.x || 0) - ent.x, (lh.z || 0) - ent.z);
        if (distH < closestDist) {
          closestDist = distH;
          closestNpc = d;
        }
      }

      var distView = lh ? Math.hypot((lh.x || 0) - ent.x, (lh.z || 0) - ent.z) : 99;
      if (distView <= 26.0 && usedTags < qState.overheadPool.length) {
        vProj.set(ent.x, gy + (qInt ? 2.82 : 2.34) * (Number(d.scale) || 1.0), ent.z).project(camera);
        if (vProj.z >= -1.0 && vProj.z <= 1.0) {
          var sx = (vProj.x * 0.5 + 0.5) * window.innerWidth;
          var sy = (-vProj.y * 0.5 + 0.5) * window.innerHeight;
          if (sx > -60 && sx < window.innerWidth + 60 && sy > -30 && sy < window.innerHeight + 30) {
            var tagEl = qState.overheadPool[usedTags++];
            tagEl.dataset.npcid = d.npcId;
            tagEl.style.display = 'flex';
            tagEl.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%)';

            var tier1Banner = '';
            var plateBg = 'linear-gradient(180deg, rgba(16,44,36,0.92), rgba(10,28,24,0.94))';
            var plateBorder = 'rgba(110,231,183,0.68)';
            var nameCol = '#ecfdf5';

            if (qInt) {
              var shortQTitle = String(qInt.quest.title || '').replace(/^(MSQ-\d+|SQ-\d+):\s*/i, '');
              if (qInt.state === 'TURN_IN') {
                tier1Banner = '<div style="padding:2px 8px;border-radius:10px;background:linear-gradient(135deg,#065f46,#047857);border:1.5px solid #4ade80;color:#ecfdf5;font-size:8.8px;font-weight:900;letter-spacing:0.35px;box-shadow:0 2px 8px rgba(0,0,0,0.75);">&#10003; QUEST COMPLETE: ' + esc(shortQTitle) + '</div>';
                plateBorder = '#4ade80';
              } else if (qInt.quest.pinType === 'MSQ') {
                tier1Banner = '<div style="padding:2px 8px;border-radius:10px;background:linear-gradient(135deg,#78350f,#92400e);border:1.5px solid #fde047;color:#fffbeb;font-size:8.8px;font-weight:900;letter-spacing:0.35px;box-shadow:0 2px 8px rgba(0,0,0,0.75);">&#9733; MAIN QUEST: ' + esc(shortQTitle) + '</div>';
                plateBg = 'linear-gradient(180deg, rgba(38,32,20,0.93), rgba(22,19,14,0.95))';
                plateBorder = 'rgba(253,224,71,0.72)';
                nameCol = '#fef9c3';
              } else {
                tier1Banner = '<div style="padding:2px 8px;border-radius:10px;background:linear-gradient(135deg,#0c4a6e,#0369a1);border:1.5px solid #38bdf8;color:#e0f2fe;font-size:8.8px;font-weight:900;letter-spacing:0.35px;box-shadow:0 2px 8px rgba(0,0,0,0.75);">&#9670; SIDE QUEST: ' + esc(shortQTitle) + '</div>';
                plateBorder = '#7dd3fc';
              }
            }

            var htmlSig = d.npcId + ':' + (qInt ? (qInt.state + ':' + qInt.quest.questId) : 'IDLE');
            if (tagEl.dataset.sig !== htmlSig) {
              tagEl.dataset.sig = htmlSig;
              tagEl.innerHTML =
                tier1Banner +
                '<div style="padding:2.5px 10px;border-radius:11px;background:' + plateBg + ';border:1.5px solid ' + plateBorder + ';color:' + nameCol + ';font-size:10.2px;font-weight:900;box-shadow:0 3px 10px rgba(0,0,0,0.72);">' +
                  esc(d.name) +
                '</div>' +
                '<div style="color:#a7f3d0;font-size:8.6px;font-weight:800;text-shadow:0 1px 4px #000,0 0 6px #000;padding:0 4px;">' +
                  esc(d.title) +
                '</div>';
            }
          }
        }
      }
    }

    for (var u = usedTags; u < qState.overheadPool.length; u++) {
      qState.overheadPool[u].style.display = 'none';
    }

    qState.nearNpc = closestNpc;
    var ctxBtn = document.getElementById('context-action-pill');
    if (ctxBtn) {
      if (closestNpc) {
        var qi = getNpcQuestInteraction(closestNpc, ss);
        var actionPrefix = (qi && qi.state === 'TURN_IN') ? 'Complete Quest: ' : ((qi && qi.state === 'OFFER') ? 'Quest: Talk to ' : 'Talk to ');
        var npcTxt = actionPrefix + closestNpc.name + ' [F]';
        ctxBtn.dataset.v090Npc = closestNpc.npcId;
        if (ctxBtn.textContent !== npcTxt || ctxBtn.style.display === 'none') {
          ctxBtn.textContent = npcTxt;
          ctxBtn.style.display = 'inline-flex';
        }
      } else if (ctxBtn.dataset.v090Npc) {
        ctxBtn.dataset.v090Npc = '';
        if (ctxBtn.textContent.indexOf('Talk to ') >= 0 || ctxBtn.textContent.indexOf('Complete Quest: ') === 0) {
          ctxBtn.style.display = 'none';
        }
      }
    }

    if (Date.now() - qState.lastHudSyncMs > 1200) {
      qState.lastHudSyncMs = Date.now();
      syncFocusedQuestTrackerHud();
    }
  }

  /* ==========================================================================
   * 8. INSTALL HOOKS ON WORLD MANAGER, SIM LISTENERS & FRESH RESET BUTTON
   * ========================================================================== */
  function installQuestsAndNpcsStep3() {
    var WorldMod = root.LFGWorld;
    var Eng = root.LFGEngine;

    injectStage3QuestAndTickerStyles();

    if (root.LFGOverlandSim && !root.LFGOverlandSim.__v090QuestHooked) {
      root.LFGOverlandSim.__v090QuestHooked = true;
      root.LFGOverlandSim.onMonsterKill(onOverlandKillRecorded);
      root.LFGOverlandSim.onNodeHarvest(onOverlandHarvestRecorded);
    }

    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v090QuestStepPatched) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v090QuestStepPatched = true;
      var dngKillSeen = {};
      var prevStep = CWP.step;
      CWP.step = function (dt) {
        qState.world = this;
        if (this.saveStore) qState.saveStore = this.saveStore;

        if (this.saveStore && !this.__v090FreshChecked) {
          this.__v090FreshChecked = true;
          applyNoGearFreshOutskirtsStart(this, this.saveStore, false);
        }

        var res = prevStep.apply(this, arguments);

        if (this.zone === 'DUNGEON' && Array.isArray(this.enemies)) {
          if (Object.keys(dngKillSeen).length > 400) {
            dngKillSeen = {};
            this.enemies.forEach(function (x) { if (x && x.id && x.hp <= 0) dngKillSeen[x.id] = true; });
          }
          for (var i = 0; i < this.enemies.length; i++) {
            var e = this.enemies[i];
            if (e && e.hp <= 0 && !dngKillSeen[e.id]) {
              dngKillSeen[e.id] = true;
              onOverlandKillRecorded();
            }
          }
        }
        return res;
      };
    }

    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v090NpcsPatched) {
      GWM.prototype.__v090NpcsPatched = true;

      var prevBuild = GWM.prototype.buildZone;
      GWM.prototype.buildZone = function (worldGroup, scene, zoneMode) {
        var out = prevBuild.apply(this, arguments);
        if (zoneMode === 'CAMP') {
          var regId = (qState.world && qState.world.currentRegionId) ||
                      (root.LFGOpenWorld && root.LFGOpenWorld.state.activeRegionId) ||
                      'REG_01_ASHENHOLD_BASIN';
          buildRegionNpcs3D(this.THREE || root.THREE, this, worldGroup, regId);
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

        if (this.lastZoneMode === 'CAMP' && this.lastWorldGroup) {
          var curReg = (qState.world && qState.world.currentRegionId) ||
                       (root.LFGOpenWorld && root.LFGOpenWorld.state.builtRegionId) ||
                       'REG_01_ASHENHOLD_BASIN';
          if (qState.npcBuiltRegion !== curReg) {
            buildRegionNpcs3D(this.THREE || root.THREE, this, this.lastWorldGroup, curReg);
          }
        }

        var res = prevRender.apply(this, arguments);
        stepNpcsAndOverheadTags(this.THREE || root.THREE, scene, camera, dt, clockSec);
        return res;
      };
    }

    if (typeof document !== 'undefined') {
      var ctxBtn = document.getElementById('context-action-pill');
      if (ctxBtn && !ctxBtn.__v090NpcBound) {
        ctxBtn.__v090NpcBound = true;
        ctxBtn.addEventListener('click', function (e) {
          if (qState.nearNpc && qState.world && !qState.world.inCombat) {
            e.stopImmediatePropagation();
            openNpcDialogueModal(qState.nearNpc);
          }
        }, true);
      }

      var rstBtn = document.getElementById('reset-save-btn');
      if (rstBtn && !rstBtn.__v090ResetHooked) {
        rstBtn.__v090ResetHooked = true;
        rstBtn.addEventListener('click', function () {
          setTimeout(function () {
            if (qState.world && qState.saveStore) {
              qState.lastKnownInvIds = null;
              applyNoGearFreshOutskirtsStart(qState.world, qState.saveStore, true);
              syncFocusedQuestTrackerHud();
            }
          }, 60);
        });
      }

      if (!root.__v090NpcKeysBound) {
        root.__v090NpcKeysBound = true;
        root.addEventListener('keydown', function (e) {
          if (!e || !e.key) return;
          if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
          if (qState.world && qState.world.pausedByStartMenu) return;
          var k = e.key.toLowerCase();
          if (k === 'j' && (!qState.world || !qState.world.pausedByStartMenu)) {
            var qjm = document.getElementById('v100-quest-journal-modal');
            if (qjm && qjm.classList.contains('active')) qjm.classList.remove('active');
            else openQuestJournalModal();
            return;
          }
          if ((k === 'f' || k === 'e') && qState.nearNpc && qState.world && !qState.world.inCombat) {
            var qModal = document.getElementById('v090-quest-modal');
            if (qModal && qModal.classList.contains('active')) return;
            e.stopImmediatePropagation();
            openNpcDialogueModal(qState.nearNpc);
          }
        }, true);
      }
    }
  }

  root.LFGQuestsNpcs = {
    version: '1.0.4-STEP8B',
    REGION_NPCS: REGION_NPCS,
    QUEST_CATALOG: QUEST_CATALOG,
    state: qState,
    getQuestRecord: getQuestRecord,
    getNpcQuestInteraction: getNpcQuestInteraction,
    openNpcDialogueModal: openNpcDialogueModal,
    applyNoGearFreshOutskirtsStart: applyNoGearFreshOutskirtsStart,
    pushChronicleTickerEntry: pushChronicleTickerEntry,
    openQuestJournalModal: openQuestJournalModal,
    renderQuestJournalHtml: renderQuestJournalHtml,
    bindQuestJournalContainerEvents: bindQuestJournalContainerEvents
  };

  installQuestsAndNpcsStep3();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(installQuestsAndNpcsStep3, 20);
      });
    } else {
      setTimeout(installQuestsAndNpcsStep3, 20);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
