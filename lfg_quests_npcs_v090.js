/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 06 / v0.9.0 STEP 3: LIVING 3D TOWN & ROAD
 * NPCS, ESO-STYLE INTERACTIVE QUEST ACCEPT / CHOICE / COMPLETE TURN-IN MODAL
 * & LV.1 "NO-GEAR" OUTSKIRTS STARTING TRAIL
 * File: lfg_quests_npcs_v090.js
 * Architecture: Crash-Safe Modular Overlay (DEC-001..109, LFG-NARR-001 v0.5)
 *
 * Implements Video Feedback 3 & Approved Human QA Decisions:
 * 1. Sculpted 3D Humanoid Town & Roadside NPCs (All 6 Capitals + Watchposts):
 *    - Populates every region's Capital City & Outskirts Road with sculpted 3D
 *      humanoid NPCs built via LFGModels.buildHeroRig (Watch-Captains, Wardens,
 *      Quartermasters, Regional Envoys, Artisans, and Patrolling Townfolk) with
 *      natural walking/breathing cycles, overhead name/role plates, and glowing
 *      3D floating Quest Pins (Gold Diamond = Main Story MSQ, Cyan Chevron =
 *      Side Quest SQ, Emerald Check = Ready for Turn-In).
 * 2. ESO-Style Interactive Quest Dialogue, Faction Choices & Complete Turn-In:
 *    - Clicking an NPC (or pressing [F] / tapping the Context Action Pill within
 *      3.2m out of combat) opens a dark-medieval Quest & Dialogue Modal with
 *      speaker title, lore dialogue, ExclusiveGroup faction choices (e.g.,
 *      Warden Mara Voss vs. Quartermaster Corvus Hale in MSQ-02), Reward
 *      Preview tiles (XP, Gold, First Class Weapon / Overland Set Armor, and
 *      Outrider Horse Whistle), and a satisfying [Complete Quest] button!
 * 3. Fresh Lv.1 "No-Gear" Outskirts Starting Trail (OQ-V90-03):
 *    - Fresh Lv.1 heroes (or tapping [Reset Fresh Lv.1] in Settings) spawn out
 *      on the South Ashenhold Outskirts Trail (x: 0.0, z: 58.0) wearing plain
 *      unarmored traveler linen (zero helm, zero pauldrons, bare fists) right
 *      beside Watch-Captain Vane at the Roadside Watchpost campfire.
 *    - Completing MSQ-01 ("Road to Ashenhold") by slaying 1 road scavenger &
 *      gathering 1 field resource awards your First Class Weapon, Outrider
 *      Tunic, Lv.2 promotion, and your Ashenhold Outrider Riding Horse!
 *    - Existing higher-level saved checkpoints remain untouched unless you
 *      choose a fresh Lv.1 hero or click [Reset Fresh Lv.1].
 * Pure 7-bit ASCII.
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
   * 1. SIX LANDS NPC ROSTER (ALL 6 REGIONS: QUEST-GIVERS + PATROLLING CITIZENS)
   * ========================================================================== */
  var REGION_NPCS = {
    REG_01_ASHENHOLD_BASIN: [
      {
        npcId: 'npc_captain_vane',
        name: 'Watch-Captain Vane',
        title: 'Outskirts Road Sentinel',
        x: -2.6, z: 53.2, yaw: 0.35,
        classId: 'ironclad_vanguard', gender: 'MALE', tier: 1, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'sword_shield',
        patrol: null,
        ambientLine: 'Keep your eyes on the treeline, traveler. Since the First-Bell cracked beneath the floodgate, Pale-Choir scavengers prowl right up to the South Bridge.'
      },
      {
        npcId: 'npc_warden_voss',
        name: 'Warden Mara Voss',
        title: 'Lantern Watch Commander',
        x: -3.6, z: -7.8, yaw: 0.25,
        classId: 'ironclad_vanguard', gender: 'FEMALE', tier: 2, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'sword_shield',
        patrol: null,
        ambientLine: 'The Sunken Reliquary did not wake on its own. Someone pried the lower sluice-bolts with Ash-wright iron.'
      },
      {
        npcId: 'npc_quartermaster_hale',
        name: 'Quartermaster Corvus Hale',
        title: 'Ash-Wright Guild Factor',
        x: 5.6, z: -4.2, yaw: -0.65,
        classId: 'shadow_skirmisher', gender: 'MALE', tier: 1, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'dual_blades',
        patrol: null,
        ambientLine: 'Bell-Iron ingots, Briar-Flax cordage, and quiet questions -- the Guild pays fair coin for all three.'
      },
      {
        npcId: 'npc_sister_elara',
        name: 'Votary Elara',
        title: 'First-Bell Choir Healer',
        x: 10.5, z: -2.2, yaw: -1.1,
        classId: 'sanctum_cleric', gender: 'FEMALE', tier: 2, biome: 'ASHENHOLD_RELIQUARY', weaponId: 'healing_staff',
        patrol: { radius: 4.5, speed: 0.42, phase: 0.4 },
        ambientLine: 'May the World-Tree steady your breath. Our order deals no harm, yet no company survives the deep vaults without our wards.'
      },
      {
        npcId: 'npc_citizen_rowan',
        name: 'Mason Rowan',
        title: 'Ashenhold Citizen',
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
        x: -3.2, z: -6.8, yaw: 0.2,
        classId: 'arcane_magus', gender: 'MALE', tier: 2, biome: 'QADIRA_SOLAR', weaponId: 'fire_staff',
        patrol: null,
        ambientLine: 'Shahir al-Laza siphons solar fire through Smoked-Copper conduits beneath the Glass Wastes. Help us cool the oasis seals!'
      },
      {
        npcId: 'npc_merchant_zahra',
        name: 'Artisan Zahra',
        title: 'Saffron & Brass Weaver',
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
        x: -3.0, z: -6.5, yaw: 0.18,
        classId: 'shadow_skirmisher', gender: 'MALE', tier: 2, biome: 'STEPPE_STORM', weaponId: 'spear',
        patrol: null,
        ambientLine: 'Fulgurite lightning strikes the salt ridges every dusk. Clear the storm-wolves and claim our Ward-Salt!'
      },
      {
        npcId: 'npc_scout_aylin',
        name: 'Outrider Aylin',
        title: 'Highland Gale-Scout',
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
        x: 4.2, z: -4.8, yaw: -0.35,
        classId: 'ironclad_vanguard', gender: 'MALE', tier: 2, biome: 'REEDFEN_LIVING_IRON', weaponId: 'defense_iron_rod',
        patrol: null,
        ambientLine: 'Living-Iron sings when tempered in marsh-lantern oil. Bring down the rusted husks in the fen and my anvil is yours.'
      },
      {
        npcId: 'npc_herbalist_mira',
        name: 'Fen-Tender Mira',
        title: 'Briar-Botanist',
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
        x: -3.4, z: -7.0, yaw: 0.22,
        classId: 'ironclad_vanguard', gender: 'MALE', tier: 3, biome: 'FJORD_GLACIAL', weaponId: 'sword_shield',
        patrol: null,
        ambientLine: 'Above the Sun-Pass, the Shattered Sky-Anchor strains in the gale while Hrim-Claw stalks the ice grottos.'
      },
      {
        npcId: 'npc_smith_astrid',
        name: 'Runesmith Astrid',
        title: 'Frostbridge Armory',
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
        x: -3.2, z: -6.8, yaw: 0.2,
        classId: 'shadow_skirmisher', gender: 'FEMALE', tier: 3, biome: 'THALASSA_TIDAL', weaponId: 'dual_blades',
        patrol: null,
        ambientLine: 'Abyssal sea-bells toll beneath the harbor tide. Drive back the reef-corsairs and Thalassa stands with Ashenhold!'
      },
      {
        npcId: 'npc_mariner_corin',
        name: 'Quartermaster Corin',
        title: 'Harbor Chandler',
        x: 7.0, z: 5.2, yaw: -1.4,
        classId: 'ironclad_vanguard', gender: 'MALE', tier: 1, biome: 'THALASSA_TIDAL', weaponId: 'sword_shield',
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
      title: 'MSQ-01: Road to Ashenhold',
      regionId: 'REG_01_ASHENHOLD_BASIN',
      giverNpcId: 'npc_captain_vane',
      turnInNpcId: 'npc_captain_vane',
      prevQuestId: null,
      offerDialogue: 'You made it out of the border mist in nothing but traveler linen! Before you cross the South Stone Bridge into Ashenhold Sanctuary, prove you can survive the road: clear 1 Briar-Road Scavenger and gather 1 Bell-Iron or Briar-Flax resource nearby. Do that, and I will outfit you with your first weapon, road armor, and an Outrider Riding Horse.',
      progressDialogue: 'The scavengers lurk just northeast of this watchfire (around the bend before the river bridge), and Bell-Iron outcrops glint along the road shoulder. Return as soon as you clear 1 foe and gather 1 node!',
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
      title: 'MSQ-02: First Steel Beneath the Flood',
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
        { flag: 'FLAG_SEAL_TO_VOSS', label: 'Entrust Seal to Warden Voss (Lantern Watch Trust -- +Watch Pauldrons)' },
        { flag: 'FLAG_SEAL_TO_HALE', label: 'Slip Seal to Quartermaster Hale (Ash-Wright Guild Trust -- +120g & Pauldrons)' }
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
      title: 'SQ-01: Iron & Flax for the Ramparts',
      regionId: 'REG_01_ASHENHOLD_BASIN',
      giverNpcId: 'npc_quartermaster_hale',
      turnInNpcId: 'npc_quartermaster_hale',
      prevQuestId: 'MSQ-01',
      offerDialogue: 'Our forge-fires burn day and night repairing the floodgate chains. Ride out into Ashenhold Basin and harvest 2 field resources (Bell-Iron veins, Fallen Silverwood, or Glowing Briar-Flax), and I will forge you a matching Overland Headpiece and Mint a Guild Tally.',
      progressDialogue: 'You will find 22 ore veins, fallen logs, and glowing herbs scattered across the hills and riverbanks outside the city gates.',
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
      title: 'MSQ-03: Embers of the Glass Wastes',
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
      title: 'SQ-02: Storm-Salt of Kurgan Ring',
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
      title: 'SQ-03: Song of the Living Anvil',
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
      title: 'SQ-04: Watch on the Sun-Pass',
      regionId: 'REG_05_FJORD_SUN_PASS',
      giverNpcId: 'npc_thane_haldor',
      turnInNpcId: 'npc_thane_haldor',
      prevQuestId: 'MSQ-01',
      offerDialogue: 'Frost-reavers descend from the northern glacier toward Ashenhold\'s border gate. Push back 3 Fjord foes and gather 1 glacial vein to reinforce Frostbridge!',
      progressDialogue: 'Defeat 3 Fjord & Sun-Pass enemies and harvest 1 node.',
      turnInDialogue: 'Frostbridge stands unbroken -- and our smiths will remember your company when the Rime-Titan wakes!',
      goals: { kills: 520, harvests: 1 },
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
      title: 'SQ-05: Bells of the Western Tide',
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
  /* Fix SQ-04 kill count typo cleanly */
  QUEST_CATALOG[6].goals.kills = 3;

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
    lastHudSyncMs: 0
  };

  /* ==========================================================================
   * 3. PERSISTENT QUEST LOG STATE & FRESH LV.1 "NO-GEAR" OUTSKIRTS SPAWNER
   * ========================================================================== */
  function getQuestRecord(saveStore) {
    if (!saveStore || !saveStore.profile) return { active: {}, completed: {}, trackedId: 'MSQ-01' };
    var p = saveStore.profile;
    if (!p.v090Quests || typeof p.v090Quests !== 'object') {
      /* Auto-detect if this is an already-leveled veteran hero vs. a fresh Lv.1 hero! */
      var cid = p.activeClassId || 'ironclad_vanguard';
      var cp = saveStore.getClassProgress ? saveStore.getClassProgress(cid) : { level: 1 };
      var isVeteran = ((cp && cp.level) || 1) >= 2;
      p.v090Quests = {
        active: isVeteran ? {} : {},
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

    /* Only strip starter ragtag to bare traveler linen & place on Outskirts Road if Lv.1 & not yet initialized! */
    if (!forceResetPosition && (qr.outskirtsIntroInitialized || ((cp && cp.level) || 1) > 1)) return;

    qr.outskirtsIntroInitialized = true;
    qr.completed = {};
    qr.active = {};
    qr.trackedId = 'MSQ-01';

    /* Strip Head, Shoulders & Weapon to empty "No-Gear" Traveler Linen state (OQ-V90-03)!
     * Keep simple Ragtag Shirt/Pants/Boots (tierRank 0) so the hero looks like an unarmored traveler */
    if (p.equippedArmor && p.equippedArmor[cid]) {
      var eq = p.equippedArmor[cid];
      delete eq.HEAD;
      delete eq.SHOULDERS;
      if (eq.CHEST) { eq.CHEST.isRagtag = true; eq.CHEST.rarity = 'RAGTAG_WORN'; eq.CHEST.name = 'Traveler Linen Tunic'; }
      if (eq.BREECHES) { eq.BREECHES.isRagtag = true; eq.BREECHES.rarity = 'RAGTAG_WORN'; eq.BREECHES.name = 'Traveler Linen Trousers'; }
      if (eq.SHOES) { eq.SHOES.isRagtag = true; eq.SHOES.rarity = 'RAGTAG_WORN'; eq.SHOES.name = 'Worn Road Boots'; }
    }
    if (p.equippedWeaponByClass) {
      delete p.equippedWeaponByClass[cid];
    }
    p.activeMountId = null;

    world.currentRegionId = 'REG_01_ASHENHOLD_BASIN';
    world.zone = 'CAMP';
    world.inCombat = false;
    if (typeof world.rebuildPartyFromProfile === 'function') {
      world.rebuildPartyFromProfile();
    }

    /* Spawn hero & companions on the South Ashenhold Outskirts Trail facing North toward Watch-Captain Vane & Ashenhold! */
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
      m.yaw = Math.PI; /* Facing -Z (North toward Captain Vane & Ashenhold Bridge) */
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
   * 4. QUEST STATE EVALUATION, PROGRESS LISTENERS & REWARD FULFILLMENT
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

    /* Priority 1: Active quest ready for turn-in at this NPC! */
    for (var i = 0; i < QUEST_CATALOG.length; i++) {
      var q = QUEST_CATALOG[i];
      var prog = qr.active[q.questId];
      if (prog && !qr.completed[q.questId] && (q.turnInNpcId === npc.npcId || q.altTurnInNpcId === npc.npcId)) {
        if (isQuestReadyToTurnIn(q, prog)) {
          return { state: 'TURN_IN', quest: q, prog: prog };
        }
      }
    }

    /* Priority 2: Available unaccepted quest offered by this NPC! */
    for (var j = 0; j < QUEST_CATALOG.length; j++) {
      var q2 = QUEST_CATALOG[j];
      if (q2.giverNpcId !== npc.npcId) continue;
      if (qr.completed[q2.questId] || qr.active[q2.questId]) continue;
      if (q2.prevQuestId && !qr.completed[q2.prevQuestId]) continue;
      return { state: 'OFFER', quest: q2, prog: null };
    }

    /* Priority 3: In-progress quest from this NPC */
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
    var toast = document.getElementById('combat-toast');
    if (toast && q) {
      toast.textContent = 'Quest Accepted: ' + q.title;
      toast.style.display = 'block';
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

    /* Auto-equip First Dedicated Weapon if hero is still bare-fisted! */
    if (rw.grantStarterWeapon && cls && Array.isArray(cls.allowedWeapons) && cls.allowedWeapons.length > 0) {
      var wArch = cls.allowedWeapons[0];
      var wDef = (Eng && Eng.WEAPON_MAP) ? Eng.WEAPON_MAP.get(wArch) : null;
      var wName = (wDef && wDef.tierTemplates && wDef.tierTemplates.RARE_BLUE && wDef.tierTemplates.RARE_BLUE.itemName) || ('Ashenhold Watch ' + wArch.replace(/_/g, ' '));
      var wItem = {
        itemId: 'q_wpn_' + Date.now(),
        slot: 'WEAPON',
        kind: 'WEAPON',
        weaponArchetypeId: wArch,
        requiredClassId: cid,
        name: wName,
        rarity: 'RARE_BLUE',
        setTier: 'OVERLAND',
        biomeThemeId: 'ASHENHOLD_RELIQUARY',
        itemLevel: heroLv,
        basePower: 126,
        atk: 22,
        def: 12
      };
      if (!p.equippedWeaponByClass) p.equippedWeaponByClass = {};
      if (!p.equippedWeaponByClass[cid]) {
        p.equippedWeaponByClass[cid] = wItem;
      } else {
        bag.unshift(wItem);
      }
    }

    /* Grant & Auto-Equip Starter / Quest Overland Armor Piece (Visible 3D Silhouette Upgrade!) */
    var targetSlot = rw.grantStarterChestArmor ? 'CHEST' : (rw.grantArmorSlot || null);
    if (targetSlot) {
      var biomeId = rw.biome || 'ASHENHOLD_RELIQUARY';
      var isHighReg = (q.regionId === 'REG_04_REED_FEN_LOWLANDS' || q.regionId === 'REG_05_FJORD_SUN_PASS' || q.regionId === 'REG_06_TIDAL_HARBOR_REACH');
      var rar = isHighReg ? 'EPIC_PURPLE' : 'RARE_BLUE';
      var slotTitles = { HEAD: 'Helm', SHOULDERS: 'Pauldrons', CHEST: 'Brigandine', BREECHES: 'Greaves', SHOES: 'Sabatons' };
      var armItem = {
        itemId: 'q_arm_' + targetSlot + '_' + Date.now(),
        slot: targetSlot,
        kind: 'ARMOR',
        requiredClassId: cid,
        setId: 'SET_OW_' + biomeId,
        setName: 'Six Lands Vanguard Charter Set',
        setTier: isHighReg ? 'DUNGEON' : 'OVERLAND',
        biomeThemeId: biomeId,
        name: (turnInNpc ? turnInNpc.name.split(' ')[0] + '\'s ' : 'Watch ') + slotTitles[targetSlot],
        rarity: rar,
        itemLevel: heroLv,
        atk: (rar === 'EPIC_PURPLE' ? 20 : 14) + heroLv * 2,
        def: (rar === 'EPIC_PURPLE' ? 28 : 18) + heroLv * 3
      };
      if (!p.equippedArmor) p.equippedArmor = {};
      if (!p.equippedArmor[cid]) p.equippedArmor[cid] = {};
      var curEq = p.equippedArmor[cid][targetSlot];
      if (!curEq || curEq.isRagtag || curEq.rarity === 'RAGTAG_WORN') {
        p.equippedArmor[cid][targetSlot] = armItem;
      } else {
        bag.unshift(armItem);
      }
    }

    /* Grant Early Lv.2 Outrider Riding Horse (OQ-V90-02)! */
    if (rw.grantOutriderHorse) {
      p.worldFlags.FLAG_OUTRIDER_HORSE_GRANTED = true;
      if (root.LFGOverlandSim && typeof root.LFGOverlandSim.ensureStarterHorseUnlocked === 'function') {
        root.LFGOverlandSim.ensureStarterHorseUnlocked(ss);
      }
    }

    /* Advance tracked quest automatically to next available link in chain */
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

    if (root.LFGAudio && typeof root.LFGAudio.playLevelUpFanfare === 'function' && questId === 'MSQ-01') {
      try { root.LFGAudio.playLevelUpFanfare(); } catch (_) {}
    }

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

  function onOverlandHarvestRecorded() {
    var ss = qState.saveStore;
    if (!ss) return;
    var qr = getQuestRecord(ss);
    var changed = false;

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
   * 5. BUILD 3D HUMANOID NPCS & OVERHEAD QUEST PINS + ESO DIALOGUE MODAL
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
      var gy = OW ? OW.getWalkableSurfaceHeight(regionId, d.x, d.z) : 0;
      rig.position.set(d.x, gy, d.z);
      rig.rotation.y = d.yaw || 0;

      /* Floating 3D Quest Pin Diamond above NPC Head */
      var pinMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
      var pinMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), pinMat);
      pinMesh.scale.set(0.85, 1.45, 0.85);
      pinMesh.position.set(0, 2.38, 0);
      pinMesh.visible = false;
      rig.add(pinMesh);

      /* Tag hit capsule for direct touch/mouse tap interaction */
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

  function ensureNpcOverheadAndModalDom() {
    if (typeof document === 'undefined' || !document.body) return;
    if (!qState.overheadRoot) {
      var layer = document.createElement('div');
      layer.id = 'v090-npc-overhead-layer';
      layer.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:5;overflow:hidden;';
      document.body.appendChild(layer);
      qState.overheadRoot = layer;

      for (var i = 0; i < 6; i++) {
        (function () {
          var tag = document.createElement('div');
          tag.style.cssText = 'position:absolute;left:0;top:0;display:none;pointer-events:auto;cursor:pointer;' +
            'background:rgba(12,10,26,0.88);border:1.5px solid rgba(250,204,21,0.65);border-radius:8px;' +
            'padding:2px 8px;font-size:10px;font-weight:800;color:#fef08a;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,0.6);';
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
        '<div class="modal-card" style="max-width:540px;border-color:#facc15;background:linear-gradient(165deg,rgba(18,15,36,0.98),rgba(10,8,20,0.99));">' +
          '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">' +
            '<div>' +
              '<div id="v090-qm-npc-name" style="font-size:15px;font-weight:900;color:#fde047;"></div>' +
              '<div id="v090-qm-npc-title" style="font-size:10.5px;color:#93c5fd;font-weight:700;"></div>' +
            '</div>' +
            '<button type="button" id="v090-qm-close-btn" class="btn">Farewell</button>' +
          '</div>' +
          '<div id="v090-qm-quest-badge" style="display:none;padding:4px 9px;border-radius:7px;background:rgba(161,98,7,0.28);border:1px solid rgba(250,204,21,0.5);font-size:11.5px;font-weight:900;color:#fef08a;"></div>' +
          '<div id="v090-qm-dialogue" style="font-size:12px;color:#f1f5f9;line-height:1.48;padding:8px 10px;background:rgba(9,8,20,0.72);border-left:3px solid #facc15;border-radius:6px;"></div>' +
          '<div id="v090-qm-choices" style="display:none;flex-direction:column;gap:5px;"></div>' +
          '<div id="v090-qm-rewards" class="slot-row" style="display:none;flex-direction:column;align-items:flex-start;gap:3px;border-color:rgba(74,222,128,0.45);"></div>' +
          '<div id="v090-qm-actions" style="display:flex;justify-content:flex-end;gap:7px;"></div>' +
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
    var nameEl = document.getElementById('v090-qm-npc-name');
    var titleEl = document.getElementById('v090-qm-npc-title');
    var badgeEl = document.getElementById('v090-qm-quest-badge');
    var dlgEl = document.getElementById('v090-qm-dialogue');
    var chBox = document.getElementById('v090-qm-choices');
    var rwBox = document.getElementById('v090-qm-rewards');
    var actBox = document.getElementById('v090-qm-actions');

    nameEl.textContent = npcDef.name;
    titleEl.textContent = npcDef.title;

    var qInfo = getNpcQuestInteraction(npcDef, ss);
    qState.activeModalNpc = npcDef;
    qState.activeModalQuest = qInfo ? qInfo.quest : null;
    qState.selectedChoiceFlag = (qInfo && qInfo.quest && Array.isArray(qInfo.quest.choices) && qInfo.quest.choices[0])
      ? qInfo.quest.choices[0].flag
      : null;

    if (!qInfo) {
      badgeEl.style.display = 'none';
      chBox.style.display = 'none';
      rwBox.style.display = 'none';
      dlgEl.textContent = '"' + npcDef.ambientLine + '"';
      actBox.innerHTML = '<button type="button" class="btn primary" id="v090-qm-ok-btn">Safe Travels</button>';
      document.getElementById('v090-qm-ok-btn').addEventListener('click', function () { modal.classList.remove('active'); });
      modal.classList.add('active');
      return;
    }

    var q = qInfo.quest;
    badgeEl.style.display = 'block';
    badgeEl.textContent = q.title + (qInfo.state === 'TURN_IN' ? '  --  READY TO COMPLETE!' : '');

    rwBox.style.display = 'flex';
    rwBox.innerHTML =
      '<strong style="font-size:10.5px;color:#86efac;letter-spacing:0.3px;">QUEST REWARDS:</strong>' +
      '<span style="font-size:11px;color:#fef9c3;font-weight:700;">' + esc((q.rewards && q.rewards.summary) || 'XP & Gold') + '</span>';

    if (qInfo.state === 'OFFER') {
      chBox.style.display = 'none';
      dlgEl.textContent = '"' + q.offerDialogue + '"';
      actBox.innerHTML =
        '<button type="button" class="btn" id="v090-qm-later-btn">Not Yet</button>' +
        '<button type="button" class="btn primary" id="v090-qm-accept-btn" style="padding:7px 14px;font-size:12px;">Accept Quest</button>';
      document.getElementById('v090-qm-later-btn').addEventListener('click', function () { modal.classList.remove('active'); });
      document.getElementById('v090-qm-accept-btn').addEventListener('click', function () {
        acceptQuest(q.questId);
        modal.classList.remove('active');
      });
    } else if (qInfo.state === 'IN_PROGRESS') {
      chBox.style.display = 'none';
      var pr = qInfo.prog;
      var progLine = 'Progress: ' +
        ((q.goals.kills > 0) ? ('Foes Defeated ' + Math.min(pr.kills || 0, q.goals.kills) + '/' + q.goals.kills + '  ') : '') +
        ((q.goals.harvests > 0) ? ('Resources Gathered ' + Math.min(pr.harvests || 0, q.goals.harvests) + '/' + q.goals.harvests) : '');
      dlgEl.textContent = '"' + q.progressDialogue + '"  [' + progLine.trim() + ']';
      actBox.innerHTML = '<button type="button" class="btn primary" id="v090-qm-cont-btn">Continue Quest</button>';
      document.getElementById('v090-qm-cont-btn').addEventListener('click', function () { modal.classList.remove('active'); });
    } else {
      /* TURN_IN (ESO "Complete Quest" Reward Screen!) */
      dlgEl.textContent = '"' + q.turnInDialogue + '"';
      if (Array.isArray(q.choices) && q.choices.length > 0) {
        chBox.style.display = 'flex';
        chBox.innerHTML = q.choices.map(function (c, idx) {
          return '<button type="button" class="btn' + (idx === 0 ? ' primary' : '') + '" data-qchoice="' + esc(c.flag) + '" style="text-align:left;padding:7px 10px;">' +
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
        '<button type="button" class="btn primary" id="v090-qm-complete-btn" style="padding:8px 16px;font-size:12.5px;border-color:#4ade80;background:linear-gradient(135deg,#15803d,#047857);">Complete Quest &amp; Claim Rewards</button>';
      document.getElementById('v090-qm-complete-btn').addEventListener('click', function () {
        completeQuestTurnIn(q.questId, qState.selectedChoiceFlag, npcDef);
        modal.classList.remove('active');
      });
    }

    modal.classList.add('active');
  }

  function syncFocusedQuestTrackerHud() {
    var ss = qState.saveStore;
    var pill = document.getElementById('focused-quest-pill');
    if (!ss || !pill) return;
    var qr = getQuestRecord(ss);

    /* Find tracked active quest, or next available quest offer! */
    var activeIds = Object.keys(qr.active || {});
    var qId = (qr.trackedId && qr.active[qr.trackedId]) ? qr.trackedId : (activeIds[0] || qr.trackedId);
    var q = QUEST_CATALOG.find(function (x) { return x.questId === qId; });
    if (!q) {
      q = QUEST_CATALOG.find(function (cand) {
        return !qr.completed[cand.questId] && (!cand.prevQuestId || qr.completed[cand.prevQuestId]);
      });
    }
    if (!q) {
      pill.textContent = 'Six Lands Campaign: Explore All 6 Regions, Dungeons & Charter Estates';
      return;
    }

    var prog = qr.active[q.questId];
    if (!prog) {
      var giver = null;
      Object.keys(REGION_NPCS).forEach(function (rid) {
        REGION_NPCS[rid].forEach(function (n) { if (n.npcId === q.giverNpcId) giver = n; });
      });
      pill.textContent = q.title + ' -- Speak to ' + (giver ? giver.name : 'Quest Giver');
      pill.classList.remove('v085-collapsed');
      return;
    }

    if (isQuestReadyToTurnIn(q, prog)) {
      var turnNpc = null;
      Object.keys(REGION_NPCS).forEach(function (rid) {
        REGION_NPCS[rid].forEach(function (n) { if (n.npcId === q.turnInNpcId) turnNpc = n; });
      });
      pill.textContent = '[COMPLETE!] ' + q.title + ' -- Return to ' + (turnNpc ? turnNpc.name : 'NPC');
      pill.style.borderColor = '#4ade80';
      pill.classList.remove('v085-collapsed');
    } else {
      var parts = [];
      if (q.goals.kills > 0) parts.push('Foes ' + Math.min(prog.kills || 0, q.goals.kills) + '/' + q.goals.kills);
      if (q.goals.harvests > 0) parts.push('Gather ' + Math.min(prog.harvests || 0, q.goals.harvests) + '/' + q.goals.harvests);
      pill.textContent = q.title + ' (' + parts.join(' | ') + ')';
      pill.style.borderColor = 'rgba(245, 158, 11, 0.55)';
    }
  }

  function stepNpcsAndOverheadTags(THREE, scene, camera, dt, clockSec) {
    var w = qState.world;
    var ss = qState.saveStore;
    var OW = root.LFGOpenWorld;
    var Models = root.LFGModels;
    ensureNpcOverheadAndModalDom();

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

      /* Patrolling Citizen Walk Loop vs. Idle Watch Stance */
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
        /* Turn politely toward nearby player */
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

      /* Update Floating 3D Quest Pin & Overhead Tappable Nameplate */
      var qInt = getNpcQuestInteraction(d, ss);
      if (qInt) {
        n.pinMesh.visible = true;
        n.pinMesh.position.y = 2.36 + Math.sin(clockSec * 3.2 + i) * 0.08;
        n.pinMesh.rotation.y = clockSec * 1.8;
        var pinHex = qInt.state === 'TURN_IN' ? 0x4ade80 : (qInt.quest.pinType === 'MSQ' ? 0xfacc15 : 0x38bdf8);
        n.pinMesh.material.color.setHex(pinHex);
      } else {
        n.pinMesh.visible = false;
      }

      if (lh && !w.inCombat) {
        var distH = Math.hypot((lh.x || 0) - ent.x, (lh.z || 0) - ent.z);
        if (distH < closestDist) {
          closestDist = distH;
          closestNpc = d;
        }
      }

      /* Show Overhead Nameplate within 26m of player */
      var distView = lh ? Math.hypot((lh.x || 0) - ent.x, (lh.z || 0) - ent.z) : 99;
      if (distView <= 26.0 && usedTags < qState.overheadPool.length) {
        vProj.set(ent.x, gy + (qInt ? 2.68 : 2.25), ent.z).project(camera);
        if (vProj.z >= -1.0 && vProj.z <= 1.0) {
          var sx = (vProj.x * 0.5 + 0.5) * window.innerWidth;
          var sy = (-vProj.y * 0.5 + 0.5) * window.innerHeight;
          if (sx > -60 && sx < window.innerWidth + 60 && sy > -30 && sy < window.innerHeight + 30) {
            var tagEl = qState.overheadPool[usedTags++];
            tagEl.dataset.npcid = d.npcId;
            tagEl.style.display = 'block';
            tagEl.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%)';
            var prefix = !qInt ? '' : (qInt.state === 'TURN_IN' ? '[? COMPLETE] ' : (qInt.state === 'OFFER' ? '[! QUEST] ' : '[...] '));
            var borderCol = !qInt ? 'rgba(148,163,184,0.45)' : (qInt.state === 'TURN_IN' ? '#4ade80' : (qInt.quest.pinType === 'MSQ' ? '#facc15' : '#38bdf8'));
            tagEl.style.borderColor = borderCol;
            tagEl.style.color = (!qInt) ? '#e2e8f0' : (qInt.state === 'TURN_IN' ? '#bbf7d0' : '#fef08a');
            var labelStr = prefix + d.name;
            if (tagEl.textContent !== labelStr) tagEl.textContent = labelStr;
          }
        }
      }
    }

    for (var u = usedTags; u < qState.overheadPool.length; u++) {
      qState.overheadPool[u].style.display = 'none';
    }

    /* Proximity Context Action Pill: "Talk to Watch-Captain Vane [F]" */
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
   * 6. INSTALL HOOKS ON WORLD MANAGER, SIM LISTENERS & FRESH RESET BUTTON
   * ========================================================================== */
  function installQuestsAndNpcsStep3() {
    var WorldMod = root.LFGWorld;
    var Eng = root.LFGEngine;

    if (root.LFGOverlandSim && !root.LFGOverlandSim.__v090QuestHooked) {
      root.LFGOverlandSim.__v090QuestHooked = true;
      root.LFGOverlandSim.onMonsterKill(onOverlandKillRecorded);
      root.LFGOverlandSim.onNodeHarvest(onOverlandHarvestRecorded);
    }

    /* Also count Dungeon kills toward MSQ-02! */
    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v090QuestStepPatched) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v090QuestStepPatched = true;
      var dngKillSeen = {};
      var prevStep = CWP.step;
      CWP.step = function (dt) {
        qState.world = this;
        if (this.saveStore) qState.saveStore = this.saveStore;

        /* Apply Fresh Lv.1 Outskirts No-Gear Spawn once if starting a brand-new Lv.1 character! */
        if (this.saveStore && !this.__v090FreshChecked) {
          this.__v090FreshChecked = true;
          applyNoGearFreshOutskirtsStart(this, this.saveStore, false);
        }

        var res = prevStep.apply(this, arguments);

        if (this.zone === 'DUNGEON' && Array.isArray(this.enemies)) {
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

      /* Hook [Reset Fresh Lv.1] in Settings so tapping it drops you onto the No-Gear Outskirts Road! */
      var rstBtn = document.getElementById('reset-save-btn');
      if (rstBtn && !rstBtn.__v090ResetHooked) {
        rstBtn.__v090ResetHooked = true;
        rstBtn.addEventListener('click', function () {
          setTimeout(function () {
            if (qState.world && qState.saveStore) {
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
    version: '0.9.0',
    REGION_NPCS: REGION_NPCS,
    QUEST_CATALOG: QUEST_CATALOG,
    state: qState,
    getQuestRecord: getQuestRecord,
    getNpcQuestInteraction: getNpcQuestInteraction,
    openNpcDialogueModal: openNpcDialogueModal,
    applyNoGearFreshOutskirtsStart: applyNoGearFreshOutskirtsStart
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
