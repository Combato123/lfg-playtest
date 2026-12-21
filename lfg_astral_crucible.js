/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 05.8.1 PATCH (v0.8.1 / ENGINE v3.4.0)
 * 1) ASTRAL CRUCIBLE & SOVEREIGN MASTERIES (CHAMPION SYSTEM 3.0 - DEC-101..103)
 * 2) FULL CROSS-MODULE SIMULATION & GEAR/SKILL AUDIT FIXES (DEC-104: BUG-81-01..11)
 * File: lfg_astral_crucible.js (Drop into folder & load right after lfg_render_hud.js)
 * Pure 7-bit ASCII; 100% backwards-compatible with v0.8.0 saves (saveVersion 25 -> 26).
 * ============================================================================ */
(function (root) {
  'use strict';

  const Eng = root.LFGEngine;
  const Models = root.LFGModels;
  if (!Eng || !Eng.SaveStore || !Eng.CombatWorld) return;

  /* ==========================================================================
   * PART A. CROSS-MODULE SIMULATION & CONTRADICTION FIXES (BUG-81-01..11)
   * Executes synchronously before DOMContentLoaded -> bootClient()!
   * ========================================================================== */

  /* BUG-81-01 & BUG-81-02: Normalize CLASS_MAP, WEAPON_MAP & SKILL_MAP schemas */
  if (Eng.CLASS_MAP) {
    Eng.CLASS_MAP.forEach(function (cls) {
      if (!cls.allowedWeapons) cls.allowedWeapons = cls.allowedWeaponTypes;
      if (!cls.combatRole) cls.combatRole = cls.role;
    });
  }
  if (Eng.WEAPON_MAP) {
    Eng.WEAPON_MAP.forEach(function (wDef) {
      if (!wDef.weaponBarSkills) {
        wDef.weaponBarSkills = Array.isArray(wDef.weaponSkillPool) && wDef.weaponSkillPool.length > 0
          ? wDef.weaponSkillPool.slice()
          : (wDef.bar2SkillIds ? wDef.bar2SkillIds.slice() : []);
      }
    });
  }
  if (Eng.SKILL_MAP) {
    Eng.SKILL_MAP.forEach(function (sk) {
      if (sk.desc === undefined) sk.desc = sk.description || '';
    });
  }

  const origResolveEff = Eng.resolveEffectiveSkill;
  Eng.resolveEffectiveSkill = function (skillId, morphOrCp) {
    let morphKey = morphOrCp;
    if (morphOrCp && typeof morphOrCp === 'object') {
      morphKey = morphOrCp.selectedMorphs ? morphOrCp.selectedMorphs[skillId] : null;
    }
    const eff = origResolveEff(skillId, morphKey);
    if (eff && eff.desc === undefined) eff.desc = eff.morphDescription || eff.description || '';
    return eff;
  };

  /* BUG-81-06: Normalize Origin Story, Aether Surge & Status Emblem Legend fields for HUD */
  const origOrigin = Eng.resolveHeroOriginStory;
  if (origOrigin) {
    Eng.resolveHeroOriginStory = function (classId, gender, heroName) {
      const r = origOrigin(classId, gender, heroName);
      if (r) {
        r.archetypeTitle = r.archetypeTitle || r.title;
        r.raceLabel = r.raceLabel || (classId === 'sanctum_cleric' ? 'High-Elf Sanctuary Vow' : 'Six Lands Oathsworn');
        r.backstory = r.backstory || r.story;
      }
      return r;
    };
  }

  const origSurge = Eng.getActiveAetherSurgeBounty;
  if (origSurge) {
    Eng.getActiveAetherSurgeBounty = function (nowMs) {
      const sg = origSurge(nowMs);
      if (sg) {
        const reg = Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[sg.regionId];
        sg.regionName = sg.regionName || (reg ? reg.name : sg.cityName);
        sg.minutesRemaining = sg.minutesRemaining || Math.max(1, Math.ceil((sg.remainingSec || 60) / 60));
      }
      return sg;
    };
  }

  if (Array.isArray(Eng.STATUS_EMBLEM_LEGEND)) {
    Eng.STATUS_EMBLEM_LEGEND.forEach(function (em) {
      if (!em.name) em.name = em.title;
      if (!em.rule) em.rule = em.desc;
    });
  }

  /* BUG-81-07: Fix preloadHeroWeaponGlb(url) & setHeroRigOpacity(mesh, alpha, bool) arity mismatches */
  if (Models) {
    if (Models.preloadHeroWeaponGlb) {
      const origPreloadGlb = Models.preloadHeroWeaponGlb;
      Models.preloadHeroWeaponGlb = function (arg1, arg2) {
        if (typeof arg1 === 'string') return origPreloadGlb(root.THREE, arg1);
        return origPreloadGlb(arg1 || root.THREE, arg2);
      };
    }
    if (Models.setHeroRigOpacity) {
      const origSetOpacity = Models.setHeroRigOpacity;
      Models.setHeroRigOpacity = function (mesh, targetAlpha, dtOrCombat, inCombatFlag) {
        if (typeof dtOrCombat === 'boolean') {
          return origSetOpacity(mesh, targetAlpha, 0.016, dtOrCombat);
        }
        return origSetOpacity(mesh, targetAlpha, dtOrCombat, inCombatFlag);
      };
    }
  }

  /* BUG-81-08: Fix RoomClient onStatus vs onUiSync callback */
  if (Eng.RoomClient && Eng.RoomClient.prototype.notifyUi) {
    const origNotifyUi = Eng.RoomClient.prototype.notifyUi;
    Eng.RoomClient.prototype.notifyUi = function () {
      origNotifyUi.call(this);
      if (this.callbacks && this.callbacks.onStatus) {
        this.callbacks.onStatus(this.statusMsg);
      }
    };
  }

  /* ==========================================================================
   * PART B. ASTRAL CRUCIBLE & SOVEREIGN MASTERIES CATALOGS (DEC-101..103)
   * ========================================================================== */
  const CRUCIBLE_COMBAT_CAP = 60;
  const OATH_UNLOCK_COST = 20;
  const MAX_EQUIPPED_OATHS = 2;

  const SOVEREIGN_OATHS_BY_CLASS = {
    ironclad_vanguard: [
      {
        oathId: 'van_oath_bell_breaker',
        classId: 'ironclad_vanguard',
        name: 'Oath of the Bell-Breaker',
        cost: 20,
        passiveStatDesc: '+180 Max HP & +20 Perfect-Block Posture Impact',
        desc: 'Blocking an enemy telegraph tolls a 4.5m bronze shockwave (+20 Boss Posture Stagger) and pulls ranged adds 3.0m inward.'
      },
      {
        oathId: 'van_oath_blood_iron',
        classId: 'ironclad_vanguard',
        name: 'Oath of Blood-Iron',
        cost: 20,
        passiveStatDesc: '+90 Armor Rating & +2.0s Last-Stand Bastion Duration',
        desc: 'Blocking heavy telegraphs pulses +10 Stamina & Magicka to allies within 10m and extends Last-Stand Bastion by +2.0s.'
      },
      {
        oathId: 'van_oath_monolith',
        classId: 'ironclad_vanguard',
        name: 'Oath of the Monolith',
        cost: 20,
        passiveStatDesc: '+6% Block Mitigation & Unmovable Banner Stance',
        desc: 'Standing inside Bastion Dome or Vanguard Challenge grants hook/knockback immunity and pulses +260 bonus AoE threat/s.'
      }
    ],
    sanctum_cleric: [
      {
        oathId: 'clr_oath_living_choir',
        classId: 'sanctum_cleric',
        name: 'Oath of the Living Choir',
        cost: 20,
        isZeroDamage: true,
        passiveStatDesc: '+8% Healing Output (0.0 Enemy Damage)',
        desc: '35% of overhealing on full-HP teammates converts into a 5.0s Golden Sanctuary Barrier up to 35% Max HP (0.0 enemy dmg).'
      },
      {
        oathId: 'clr_oath_seraph_thread',
        classId: 'sanctum_cleric',
        name: "Oath of the Seraph's Thread",
        cost: 20,
        isZeroDamage: true,
        passiveStatDesc: '+10% Magicka Regen (0.0 Enemy Damage)',
        desc: 'Your 3rd Heal-Weave pulse echoes 55% mending to a second injured ally and shaves 0.5s off party skill cooldowns (0.0 dmg).'
      },
      {
        oathId: 'clr_oath_purewater_font',
        classId: 'sanctum_cleric',
        name: 'Oath of the Purewater Font',
        cost: 20,
        isZeroDamage: true,
        passiveStatDesc: '+6% Cooldown Haste (0.0 Enemy Damage)',
        desc: 'Placing a Ground HoT or cleansing an ally grants teammates +20% movement haste (4.5s) and +6 Stamina/Magicka (0.0 dmg).'
      }
    ],
    arcane_magus: [
      {
        oathId: 'mag_oath_convergence',
        classId: 'arcane_magus',
        name: 'Oath of Convergence',
        cost: 20,
        passiveStatDesc: '+7% Spell Damage & Bar-Swap Astral Detonation',
        desc: 'In-combat Bar-Swaps charge an Astral Rune so your next 3-Hit Combo Finisher detonates a 4.0m arcane blast (+15 Posture).'
      },
      {
        oathId: 'mag_oath_fulgurite',
        classId: 'arcane_magus',
        name: 'Oath of the Fulgurite Conduit',
        cost: 20,
        passiveStatDesc: '+5% Spell Crit & Shocked Magicka Siphon',
        desc: 'Hitting Shocked foes arcs +0.45x fulgurite lightning to a nearby enemy and refunds +6 Magicka (2.5s ICD).'
      },
      {
        oathId: 'mag_oath_liquid_glass',
        classId: 'arcane_magus',
        name: 'Oath of Liquid Glass',
        cost: 20,
        passiveStatDesc: '+16 Max Magicka & Ultimate Arcane Ward',
        desc: 'Casting an Ultimate wraps you in a 28% Max HP Arcane Ward (6.0s) and grants 4.0s of accelerated cooldown haste.'
      }
    ],
    shadow_skirmisher: [
      {
        oathId: 'skm_oath_phantom_viper',
        classId: 'shadow_skirmisher',
        name: 'Oath of the Phantom Viper',
        cost: 20,
        passiveStatDesc: '+5% Weapon Crit & Telegraph-Dodge Ambush',
        desc: 'Dodging while an enemy telegraph is active drops a 4.2m Venom-Smoke burst and empowers your next strike (+42% ambush).'
      },
      {
        oathId: 'skm_oath_crimson_momentum',
        classId: 'shadow_skirmisher',
        name: 'Oath of Crimson Momentum',
        cost: 20,
        passiveStatDesc: '+7% Physical Attack & Finisher Rupture',
        desc: '3-Hit Combo Finishers on bleeding or poisoned foes trigger a 0.65x crimson rupture and refund +8 Stamina.'
      },
      {
        oathId: 'skm_oath_dragoon',
        classId: 'shadow_skirmisher',
        name: 'Oath of the Dragoon',
        cost: 20,
        passiveStatDesc: '+16 Max Stamina & Posture-Cracking Vaults',
        desc: 'Gap-closers and spear/blade lunges deal +18 bonus Boss Posture Stagger and inflict Sundered (-25% enemy armor).'
      }
    ]
  };

  const SIX_LANDS_ACCOUNT_MASTERIES = [
    {
      rankReq: 10,
      id: 'MAST_10_GATHERER',
      title: "Rank 10: Gatherer's Fortune",
      desc: 'Always On: +35% double-yield chance on Bell-Iron & Silverwood nodes, plus +2 bonus Crucible Cinder-Ash on Auto-Salvage.'
    },
    {
      rankReq: 20,
      id: 'MAST_20_WAYFARER',
      title: "Rank 20: Wayfarer's Stride",
      desc: 'Always On: +12% faster Overland Mount gallop speed and +1 max Estate Hearth Rested Vigor charge (4 clears per rest).'
    },
    {
      rankReq: 30,
      id: 'MAST_30_ANCHOR_WEAPON',
      title: 'Rank 30: Anchor Slot Weapon Sync',
      desc: 'Always On: Off-class equipped weapons inherit your highest hero weapon item-level sync automatically (0 Cinder-Ash cost).'
    },
    {
      rankReq: 40,
      id: 'MAST_40_ECHO_COMMANDER',
      title: 'Rank 40: Soul-Echo Commander',
      desc: 'Always On: AI & Friend Soul-Echo companions cycle skills 20% faster during Boss Posture Topples and combo chains.'
    },
    {
      rankReq: 50,
      id: 'MAST_50_ANCHOR_ARMORY',
      title: 'Rank 50: Anchor Slot Full Armory Sync',
      desc: 'Always On: All 5 equipped armor slots auto-sync item levels across Vanguard, Cleric, Magus, and Skirmisher.'
    },
    {
      rankReq: 60,
      id: 'MAST_60_ASCENDANT',
      title: 'Rank 60: Crucible Ascendant (Combat Cap)',
      desc: 'Vertical combat cap reached! Ranks 61+ award Astral Sovereign Seals for Prestige Auras, Titles & Estate Trophies.'
    }
  ];

  const SOVEREIGN_SEAL_REWARDS = [
    {
      rewardId: 'SEAL_AURA_STARFIRE',
      costSeals: 3,
      title: 'Astral Starfire Weapon Aura',
      desc: 'Cosmetic Prestige: Unlocks title [Starfire Sovereign] and golden-violet profile crest (0 combat stats).'
    },
    {
      rewardId: 'SEAL_TITLE_FIRST_BELL',
      costSeals: 5,
      title: 'Crest of the First-Bell Ascendant',
      desc: 'Cosmetic Prestige: Inscribes [First-Bell Ascendant] on your character profile and Co-Op chat header.'
    },
    {
      rewardId: 'SEAL_PLINTH_CRUCIBLE',
      costSeals: 8,
      title: 'Crucible Celestial Orrery Grant',
      desc: 'Estate Prestige: Grants +1 Spinning Lazari Celestial Orrery centerpiece directly to your Charter Estate inventory!'
    }
  ];

  const OATH_MAP = new Map();
  Object.keys(SOVEREIGN_OATHS_BY_CLASS).forEach(function (cid) {
    SOVEREIGN_OATHS_BY_CLASS[cid].forEach(function (o) {
      if (cid === 'sanctum_cleric' && !o.isZeroDamage) {
        throw new Error('DEC-007 violation in Sovereign Oath: ' + o.oathId);
      }
      OATH_MAP.set(o.oathId, o);
    });
  });

  /* ==========================================================================
   * PART C. SAVESTORE MIGRATION, OATHS & ANCHOR GEAR-SYNC
   * ========================================================================== */
  function ensureCrucibleSchema(profile) {
    if (!profile) return null;
    if (profile.settings) {
      if (profile.settings.epicLevelUpSfx === undefined) profile.settings.epicLevelUpSfx = profile.settings.epicSynthLevelUp !== false;
      if (profile.settings.enemyHpDisplay === undefined) profile.settings.enemyHpDisplay = profile.settings.enemyHpMode || 'BAR';
    }
    if (!profile.astralConstellations || typeof profile.astralConstellations !== 'object') {
      profile.astralConstellations = { xp: 0, rank: 0, stars: { bastion: 0, sanctuary: 0, tempest: 0 }, unlockedCosmetics: [] };
    }
    const ac = profile.astralConstellations;
    ac.rank = Math.max(0, Math.floor(Number(ac.rank) || 0));
    if (!ac.crucibleMigratedV34) {
      const legacySpent = ((ac.stars && ac.stars.bastion) || 0) + ((ac.stars && ac.stars.sanctuary) || 0) + ((ac.stars && ac.stars.tempest) || 0);
      if (legacySpent > ac.rank) ac.rank = legacySpent;
      ac.stars = { bastion: 0, sanctuary: 0, tempest: 0 };
      ac.crucibleMigratedV34 = true;
    }
    if (!ac.unlockedOaths || typeof ac.unlockedOaths !== 'object') {
      ac.unlockedOaths = { ironclad_vanguard: {}, sanctum_cleric: {}, arcane_magus: {}, shadow_skirmisher: {} };
    }
    if (!ac.equippedOaths || typeof ac.equippedOaths !== 'object') {
      ac.equippedOaths = { ironclad_vanguard: [], sanctum_cleric: [], arcane_magus: [], shadow_skirmisher: [] };
    }
    ['ironclad_vanguard', 'sanctum_cleric', 'arcane_magus', 'shadow_skirmisher'].forEach(function (cid) {
      if (!ac.unlockedOaths[cid]) ac.unlockedOaths[cid] = {};
      if (!Array.isArray(ac.equippedOaths[cid])) ac.equippedOaths[cid] = [];
      ac.equippedOaths[cid] = ac.equippedOaths[cid].filter(function (oid) {
        return !!ac.unlockedOaths[cid][oid] && OATH_MAP.has(oid);
      }).slice(0, MAX_EQUIPPED_OATHS);
    });
    if (typeof ac.spentSeals !== 'number') ac.spentSeals = 0;
    if (!ac.unlockedSealRewards || typeof ac.unlockedSealRewards !== 'object') ac.unlockedSealRewards = {};
    if (typeof ac.activePrestigeTitle !== 'string') ac.activePrestigeTitle = '';
    return ac;
  }

  const origMigrate = Eng.SaveStore.prototype.migrateAndNormalize;
  Eng.SaveStore.prototype.migrateAndNormalize = function (parsed) {
    const prof = origMigrate.call(this, parsed);
    ensureCrucibleSchema(prof);
    return prof;
  };

  const origSave = Eng.SaveStore.prototype.save;
  Eng.SaveStore.prototype.save = function () {
    ensureCrucibleSchema(this.profile);
    const r = origSave.call(this);
    this.profile.saveVersion = 26;
    return r;
  };

  Eng.SaveStore.prototype.getCrucibleSummary = function (classId) {
    const ac = ensureCrucibleSchema(this.profile);
    const cid = Eng.CLASS_MAP.has(classId) ? classId : this.profile.activeClassId;
    const totalPoints = Math.min(CRUCIBLE_COMBAT_CAP, ac.rank || 0);
    const unlockedMap = ac.unlockedOaths[cid] || {};
    const unlockedCount = Object.keys(unlockedMap).filter(function (k) { return !!unlockedMap[k]; }).length;
    const spentPoints = unlockedCount * OATH_UNLOCK_COST;
    const availablePoints = Math.max(0, totalPoints - spentPoints);
    const totalSealsEarned = Math.max(0, (ac.rank || 0) - CRUCIBLE_COMBAT_CAP);
    const availableSeals = Math.max(0, totalSealsEarned - (ac.spentSeals || 0));
    return {
      rank: ac.rank || 0,
      xp: ac.xp || 0,
      xpReq: 1250,
      totalPoints: totalPoints,
      spentPoints: spentPoints,
      availablePoints: availablePoints,
      equippedOaths: (ac.equippedOaths[cid] || []).slice(),
      unlockedMap: unlockedMap,
      availableSeals: availableSeals,
      totalSealsEarned: totalSealsEarned,
      unlockedSealRewards: ac.unlockedSealRewards || {},
      activePrestigeTitle: ac.activePrestigeTitle || ''
    };
  };

  Eng.SaveStore.prototype.unlockSovereignOathOutOfCombat = function (classId, oathId, isInCombat) {
    if (isInCombat) return { ok: false, reason: 'Sovereign Oaths lock during active combat.' };
    const cid = Eng.CLASS_MAP.has(classId) ? classId : this.profile.activeClassId;
    const oath = OATH_MAP.get(oathId);
    if (!oath || oath.classId !== cid) return { ok: false, reason: 'Oath does not belong to this class.' };
    const ac = ensureCrucibleSchema(this.profile);
    if (ac.unlockedOaths[cid][oathId]) return { ok: true, alreadyUnlocked: true, oath: oath };
    const sum = this.getCrucibleSummary(cid);
    if (sum.availablePoints < oath.cost) {
      return { ok: false, reason: 'Requires ' + oath.cost + ' Crucible Points (Have ' + sum.availablePoints + '; earn Lv.50+ Astral Ranks!).' };
    }
    ac.unlockedOaths[cid][oathId] = true;
    if (ac.equippedOaths[cid].length < MAX_EQUIPPED_OATHS) ac.equippedOaths[cid].push(oathId);
    this.save();
    return { ok: true, oath: oath, autoEquipped: ac.equippedOaths[cid].indexOf(oathId) !== -1 };
  };

  Eng.SaveStore.prototype.toggleEquipSovereignOathOutOfCombat = function (classId, oathId, isInCombat) {
    if (isInCombat) return { ok: false, reason: 'Cannot swap Sovereign Oaths during active combat.' };
    const cid = Eng.CLASS_MAP.has(classId) ? classId : this.profile.activeClassId;
    const ac = ensureCrucibleSchema(this.profile);
    if (!ac.unlockedOaths[cid] || !ac.unlockedOaths[cid][oathId]) return { ok: false, reason: 'Unlock this Sovereign Oath first.' };
    const eq = ac.equippedOaths[cid];
    const idx = eq.indexOf(oathId);
    if (idx !== -1) {
      eq.splice(idx, 1);
      this.save();
      return { ok: true, equipped: false, activeList: eq.slice() };
    }
    if (eq.length >= MAX_EQUIPPED_OATHS) eq.shift();
    eq.push(oathId);
    this.save();
    return { ok: true, equipped: true, activeList: eq.slice() };
  };

  Eng.SaveStore.prototype.respecSovereignOathsFree = function (classId, isInCombat) {
    if (isInCombat) return { ok: false, reason: 'Cannot respec Sovereign Oaths during active combat.' };
    const cid = Eng.CLASS_MAP.has(classId) ? classId : this.profile.activeClassId;
    const ac = ensureCrucibleSchema(this.profile);
    ac.unlockedOaths[cid] = {};
    ac.equippedOaths[cid] = [];
    this.save();
    return { ok: true };
  };

  Eng.SaveStore.prototype.claimSovereignSealReward = function (rewardId) {
    const ac = ensureCrucibleSchema(this.profile);
    const rw = SOVEREIGN_SEAL_REWARDS.find(function (r) { return r.rewardId === rewardId; });
    if (!rw) return { ok: false, reason: 'Unknown Prestige Seal reward.' };
    if (ac.unlockedSealRewards[rewardId]) {
      if (rewardId === 'SEAL_AURA_STARFIRE') ac.activePrestigeTitle = 'Starfire Sovereign';
      if (rewardId === 'SEAL_TITLE_FIRST_BELL') ac.activePrestigeTitle = 'First-Bell Ascendant';
      this.save();
      return { ok: true, alreadyUnlocked: true, reward: rw };
    }
    const sum = this.getCrucibleSummary(this.profile.activeClassId);
    if (sum.availableSeals < rw.costSeals) {
      return { ok: false, reason: 'Need ' + rw.costSeals + ' Sovereign Seals (Earned at Astral Ranks 61+).' };
    }
    ac.spentSeals = (ac.spentSeals || 0) + rw.costSeals;
    ac.unlockedSealRewards[rewardId] = Date.now();
    if (rewardId === 'SEAL_AURA_STARFIRE') ac.activePrestigeTitle = 'Starfire Sovereign';
    if (rewardId === 'SEAL_TITLE_FIRST_BELL') ac.activePrestigeTitle = 'First-Bell Ascendant';
    if (rewardId === 'SEAL_PLINTH_CRUCIBLE') {
      if (!this.profile.ownedFurnishingCounts) this.profile.ownedFurnishingCounts = {};
      this.profile.ownedFurnishingCounts.LAZARI_CELESTIAL_ORRERY = (this.profile.ownedFurnishingCounts.LAZARI_CELESTIAL_ORRERY || 0) + 1;
    }
    this.save();
    return { ok: true, reward: rw };
  };

  function upgradeItemToAnchorLevel(it, targetLv) {
    if (!it || it.isRagtag || it.weaponId === 'bare_fists') return false;
    const curLv = it.itemLevel || 1;
    if (curLv >= targetLv) return false;
    const dLv = targetLv - curLv;
    it.itemLevel = targetLv;
    if (it.kind === 'WEAPON' || it.kind === 'CHASE_WEAPON') {
      it.basePower = (it.basePower || 100) + Math.round(dLv * 2.2);
      it.atkBonus = (it.atkBonus || 8) + Math.max(1, Math.round(dLv * 0.5));
    } else {
      it.defBonus = (it.defBonus || 12) + Math.max(2, Math.round(dLv * 0.8));
      it.atkBonus = (it.atkBonus || 4) + Math.max(1, Math.round(dLv * 0.4));
      it.hpBonus = (it.hpBonus || 0) + dLv * 14;
    }
    return true;
  }

  Eng.SaveStore.prototype.applyAnchorSlotSync = function () {
    const ac = ensureCrucibleSchema(this.profile);
    const rank = ac.rank || 0;
    if (rank < 30) return { ok: false, syncedCount: 0, reason: 'Anchor Weapon Sync unlocks at Astral Rank 30.' };
    const p = this.profile;
    const cids = ['ironclad_vanguard', 'sanctum_cleric', 'arcane_magus', 'shadow_skirmisher'];
    let syncedCount = 0;

    let maxWpnLv = 1;
    cids.forEach(function (cid) {
      const w = p.equippedWeapons && p.equippedWeapons[cid];
      if (w && w.weaponId !== 'bare_fists') maxWpnLv = Math.max(maxWpnLv, w.itemLevel || 1);
    });
    if (maxWpnLv > 1) {
      cids.forEach(function (cid) {
        if (upgradeItemToAnchorLevel(p.equippedWeapons && p.equippedWeapons[cid], maxWpnLv)) syncedCount++;
        const ai = p.aiCompanions && p.aiCompanions[cid];
        if (ai && upgradeItemToAnchorLevel(ai.equippedWeapon, maxWpnLv)) syncedCount++;
      });
    }

    if (rank >= 50) {
      Eng.CANONICAL_ARMOR_SLOTS.forEach(function (sl) {
        let maxSlotLv = 1;
        cids.forEach(function (cid) {
          const arm = p.equippedArmor && p.equippedArmor[cid] && p.equippedArmor[cid][sl];
          if (arm && !arm.isRagtag) maxSlotLv = Math.max(maxSlotLv, arm.itemLevel || 1);
        });
        if (maxSlotLv > 1) {
          cids.forEach(function (cid) {
            const arm = p.equippedArmor && p.equippedArmor[cid] && p.equippedArmor[cid][sl];
            if (upgradeItemToAnchorLevel(arm, maxSlotLv)) syncedCount++;
            const ai = p.aiCompanions && p.aiCompanions[cid];
            if (ai && ai.equippedArmor && upgradeItemToAnchorLevel(ai.equippedArmor[sl], maxSlotLv)) syncedCount++;
          });
        }
      });
    }
    if (syncedCount > 0) this.save();
    return { ok: true, syncedCount: syncedCount, maxWeaponAnchor: maxWpnLv };
  };

  const origHarvest = Eng.SaveStore.prototype.harvestResourceNode;
  Eng.SaveStore.prototype.harvestResourceNode = function (nodeKind, regionId, bonusWindowHit) {
    const res = origHarvest.call(this, nodeKind, regionId, bonusWindowHit);
    const ac = ensureCrucibleSchema(this.profile);
    if (res && res.ok && (ac.rank || 0) >= 10 && Math.random() < 0.35) {
      const extra = res.amountGained || 2;
      this.profile.resources[res.resourceKey] = (this.profile.resources[res.resourceKey] || 0) + extra;
      res.amountGained += extra;
      res.gathererFortuneProc = true;
      this.save();
    }
    return res;
  };

  const origSalvage = Eng.SaveStore.prototype.autoSalvageDuplicates;
  Eng.SaveStore.prototype.autoSalvageDuplicates = function () {
    const res = origSalvage.call(this);
    const ac = ensureCrucibleSchema(this.profile);
    if (res && res.ok && res.salvaged > 0 && (ac.rank || 0) >= 10) {
      this.profile.resources.temperingFlux = (this.profile.resources.temperingFlux || 0) + 2;
      res.fluxGained += 2;
      res.totalFlux = this.profile.resources.temperingFlux;
      this.save();
    }
    return res;
  };

  const origSyncItem = Eng.SaveStore.prototype.syncItemToHeroLevel;
  Eng.SaveStore.prototype.syncItemToHeroLevel = function (itemId, isInCombat) {
    const res = origSyncItem.call(this, itemId, isInCombat);
    if (res && res.ok) {
      res.newLevel = res.syncedLevel;
      this.applyAnchorSlotSync();
    }
    return res;
  };

  const origGrantXpSingle = Eng.SaveStore.prototype.grantXpToSingleClass;
  Eng.SaveStore.prototype.grantXpToSingleClass = function (classId, gain) {
    const beforeRank = (ensureCrucibleSchema(this.profile).rank || 0);
    const res = origGrantXpSingle.call(this, classId, gain);
    const afterRank = (this.profile.astralConstellations.rank || 0);
    if (afterRank > beforeRank && afterRank >= 30) this.applyAnchorSlotSync();
    return res;
  };

  /* ==========================================================================
   * PART D. COMBATWORLD HOOKS: ALL 12 SOVEREIGN OATHS + ALL 12 5-PIECE SETS
   *         + CALLBACK & TELEGRAPH / HARVEST / CONTEXT-PILL FIXES
   * ========================================================================== */
  function heroHasOath(world, hero, oathId) {
    if (!world || !hero || !world.saveStore || !world.saveStore.profile) return false;
    const ac = ensureCrucibleSchema(world.saveStore.profile);
    const list = ac.equippedOaths && ac.equippedOaths[hero.classId];
    return Array.isArray(list) && list.indexOf(oathId) !== -1;
  }

  function heroHasFivePieceProc(hero, procId) {
    if (!hero || !Array.isArray(hero.activeFivePieceProcs)) return false;
    return hero.activeFivePieceProcs.indexOf(procId) !== -1;
  }

  function normalizeWorldCallbacks(world) {
    if (!world || !world.callbacks || world.callbacks._lfgPatchedV81) return;
    const cb = world.callbacks;
    cb._lfgPatchedV81 = true;

    if (typeof cb.onFct === 'function' && cb.onFct.length <= 1) {
      const origOnFct = cb.onFct;
      cb.onFct = function (xOrEv, y, z, text, color, kind) {
        if (xOrEv && typeof xOrEv === 'object') return origOnFct(xOrEv);
        const kindMap = {
          CRIT_ORANGE: 'PLAYER_CRIT',
          SKILL_YELLOW: 'PLAYER_CRIT',
          BASIC_GRAY: 'PLAYER_NORMAL',
          ENEMY_DMG_RED: 'ENEMY_HIT_PLAYER',
          ALLY_HEAL_DEEP: 'HEAL_BURST',
          SELF_HEAL_LIGHT: 'SELF_HEAL_LIGHT'
        };
        origOnFct({
          x: xOrEv,
          y: y,
          z: z,
          text: text,
          color: color,
          kind: kindMap[kind] || kind || 'STATUS_PROC'
        });
        const layer = typeof document !== 'undefined' && document.getElementById('fct-layer');
        if (layer && layer.lastElementChild && color) {
          layer.lastElementChild.style.color = color;
        }
      };
    }

    if (typeof cb.onLoot === 'function' && cb.onLoot.length <= 1) {
      const origOnLoot = cb.onLoot;
      cb.onLoot = function (beatOrRes, lootRes) {
        return origOnLoot(lootRes !== undefined ? lootRes : beatOrRes);
      };
    }
  }

  let _liveWorld = null;
  let _liveStore = null;

  const origComputeHeroStats = Eng.CombatWorld.prototype.computeHeroAttributesAndPower;
  Eng.CombatWorld.prototype.computeHeroAttributesAndPower = function (clsId, isLocal, wItem, setInfo) {
    const calc = origComputeHeroStats.call(this, clsId, isLocal, wItem, setInfo);
    const ac = ensureCrucibleSchema(this.saveStore.profile);
    const eq = (ac.equippedOaths && ac.equippedOaths[clsId]) || [];
    if (eq.indexOf('van_oath_bell_breaker') !== -1) calc.maxHp += 180;
    if (eq.indexOf('van_oath_blood_iron') !== -1) calc.armor += 90;
    if (eq.indexOf('mag_oath_convergence') !== -1) calc.power = Math.round(calc.power * 1.07);
    if (eq.indexOf('mag_oath_liquid_glass') !== -1) calc.maxRes += 16;
    if (eq.indexOf('skm_oath_crimson_momentum') !== -1) calc.power = Math.round(calc.power * 1.07);
    if (eq.indexOf('skm_oath_dragoon') !== -1) calc.maxRes += 16;
    return calc;
  };

  const origComputeSetStats = Eng.CombatWorld.prototype.computeEntitySetStats;
  Eng.CombatWorld.prototype.computeEntitySetStats = function (classId, eqArmorObj, eqWeaponObj) {
    const info = origComputeSetStats.call(this, classId, eqArmorObj, eqWeaponObj);
    const ac = ensureCrucibleSchema(this.saveStore.profile);
    const eq = (ac.equippedOaths && ac.equippedOaths[classId]) || [];
    if (eq.indexOf('van_oath_monolith') !== -1) info.bonus.blockMit = (info.bonus.blockMit || 0) + 0.06;
    if (eq.indexOf('clr_oath_living_choir') !== -1) info.bonus.healPct = (info.bonus.healPct || 0) + 0.08;
    if (eq.indexOf('clr_oath_seraph_thread') !== -1) info.bonus.regenPct = (info.bonus.regenPct || 0) + 0.10;
    if (eq.indexOf('clr_oath_purewater_font') !== -1) info.bonus.cdrPct = (info.bonus.cdrPct || 0) + 0.06;
    if (eq.indexOf('mag_oath_fulgurite') !== -1) info.bonus.critPct = (info.bonus.critPct || 0) + 0.05;
    if (eq.indexOf('skm_oath_phantom_viper') !== -1) info.bonus.critPct = (info.bonus.critPct || 0) + 0.05;
    return info;
  };

  function attachHeroActiveProcs(world) {
    if (!world || !Array.isArray(world.party)) return;
    world.party.forEach(function (p) {
      const wObj = p.weaponItem || (world.saveStore.profile.equippedWeapons && world.saveStore.profile.equippedWeapons[p.classId]);
      const aObj = p.equippedArmorSnapshot || (world.saveStore.profile.equippedArmor && world.saveStore.profile.equippedArmor[p.classId]);
      const info = world.computeEntitySetStats(p.classId, aObj, wObj);
      p.activeFivePieceProcs = info.activeFivePieceProcs || [];
      if (p.setPieceCount >= 5 && p.activeFivePieceProcs.length > 0) {
        const hasBaseDungeon5 = (
          p.activeFivePieceProcs.indexOf('monolith_shockwave') !== -1 ||
          p.activeFivePieceProcs.indexOf('overflowing_grace') !== -1 ||
          p.activeFivePieceProcs.indexOf('elemental_comet') !== -1 ||
          p.activeFivePieceProcs.indexOf('venom_rupture') !== -1 ||
          p.activeFivePieceProcs.indexOf('chorus_undying_grace') !== -1
        );
        if (!hasBaseDungeon5) {
          p.trueSetPieceCount = p.setPieceCount;
          p.setPieceCount = 4;
        }
      }
    });
  }

  const origRebuildParty = Eng.CombatWorld.prototype.rebuildPartyFromProfile;
  Eng.CombatWorld.prototype.rebuildPartyFromProfile = function () {
    _liveWorld = this;
    _liveStore = this.saveStore;
    normalizeWorldCallbacks(this);
    if (this.saveStore && this.saveStore.applyAnchorSlotSync) this.saveStore.applyAnchorSlotSync();
    const r = origRebuildParty.call(this);
    attachHeroActiveProcs(this);
    return r;
  };

  const origRebuildLocal = Eng.CombatWorld.prototype.rebuildLocalStatsAfterLoot;
  Eng.CombatWorld.prototype.rebuildLocalStatsAfterLoot = function (preserveRatios) {
    const r = origRebuildLocal.call(this, preserveRatios);
    attachHeroActiveProcs(this);
    return r;
  };

  const origSyncAi = Eng.CombatWorld.prototype.syncAiCompanionsAfterLootOrXp;
  Eng.CombatWorld.prototype.syncAiCompanionsAfterLootOrXp = function () {
    const r = origSyncAi.call(this);
    attachHeroActiveProcs(this);
    return r;
  };

  const origQueueBossTg = Eng.CombatWorld.prototype.queueBossTelegraph;
  Eng.CombatWorld.prototype.queueBossTelegraph = function (boss, beat, primaryTgt) {
    const beforeLen = this.telegraphs.length;
    const r = origQueueBossTg.call(this, boss, beat, primaryTgt);
    for (let i = beforeLen; i < this.telegraphs.length; i++) {
      const tg = this.telegraphs[i];
      if (tg) {
        tg.casterId = tg.bossId;
        tg.label = tg.name;
      }
    }
    return r;
  };

  const origQueueEliteTg = Eng.CombatWorld.prototype.queueEliteAddTelegraph;
  Eng.CombatWorld.prototype.queueEliteAddTelegraph = function (enemy, primaryTgt) {
    const beforeLen = this.telegraphs.length;
    const r = origQueueEliteTg.call(this, enemy, primaryTgt);
    for (let i = beforeLen; i < this.telegraphs.length; i++) {
      const tg = this.telegraphs[i];
      if (tg) {
        tg.casterId = tg.bossId;
        tg.label = tg.name;
      }
    }
    return r;
  };

  const origNearestCtx = Eng.CombatWorld.prototype.getNearestContextInteractable;
  Eng.CombatWorld.prototype.getNearestContextInteractable = function () {
    const base = origNearestCtx.call(this);
    if (base) return base;
    if (this.inCombat || (this.zone !== 'CAMP' && this.zone !== 'HOME')) return null;
    const h = this.getLocalHero();
    if (!h) return null;
    const oreNodes = [[-11.6, 6.4], [11.6, 6.4]];
    for (let i = 0; i < oreNodes.length; i++) {
      if (Math.hypot(h.x - oreNodes[i][0], h.z - oreNodes[i][1]) <= 2.75) {
        return { id: 'HARVEST_ORE', label: 'Mine Bell-Iron Vein (1-Tap Harvest)' };
      }
    }
    const woodNodes = [[-11.8, -8.2], [11.8, -8.2]];
    for (let i = 0; i < woodNodes.length; i++) {
      if (Math.hypot(h.x - woodNodes[i][0], h.z - woodNodes[i][1]) <= 2.75) {
        return { id: 'HARVEST_WOOD', label: 'Harvest Silverwood & Briar-Hide (1-Tap)' };
      }
    }
    return null;
  };

  const origDamageHero = Eng.CombatWorld.prototype.damageHero;
  Eng.CombatWorld.prototype.damageHero = function (enemy, hero, rawDmg, opts) {
    normalizeWorldCallbacks(this);
    const options = opts || {};
    const wasBlocking = !!(hero && hero.isBlocking && (hero.resource >= 5 || hero.buffs.shield_discipline));
    const hadLs = !!(hero && hero.buffs && hero.buffs.last_stand_bastion);
    origDamageHero.call(this, enemy, hero, rawDmg, opts);
    if (!hero || hero.hp <= 0) return;

    if (!hadLs && hero.buffs.last_stand_bastion && heroHasOath(this, hero, 'van_oath_blood_iron')) {
      hero.buffs.last_stand_bastion += 2.0;
    }

    if ((hero.hp / hero.maxHp) < 0.45 && heroHasFivePieceProc(hero, 'canal_watch_ward') && (!hero._canalWardIcd || hero._canalWardIcd <= 0)) {
      hero._canalWardIcd = 12.0;
      hero.barrier = Math.max(hero.barrier || 0, Math.round(hero.maxHp * 0.18));
      hero.barrierTimer = Math.max(hero.barrierTimer || 0, 6.0);
      hero.resource = Math.min(hero.maxResource, hero.resource + 15);
      if (hero.isLocal) this.spawnFct(hero.x, 2.3, hero.z, '5pc CANAL WATCH WARD!', '#93c5fd', 'BLOCK_BLUE');
    }

    if (wasBlocking && options.isTelegraph && hero.classId === 'ironclad_vanguard') {
      if (heroHasFivePieceProc(hero, 'floodgate_rally_aegis') && (!hero._floodgateIcd || hero._floodgateIcd <= 0)) {
        hero._floodgateIcd = 6.0;
        this.party.forEach(function (al) {
          if (al.hp > 0 && Math.hypot(al.x - hero.x, al.z - hero.z) <= 12.0) {
            al.barrier = Math.max(al.barrier || 0, Math.round(al.maxHp * 0.22));
            al.barrierTimer = Math.max(al.barrierTimer || 0, 6.0);
            al.buffs.floodgate_slayer_rally = 6.0;
          }
        });
        if (hero.isLocal) this.spawnFct(hero.x, 2.6, hero.z, '5pc HIGHWARD RALLY (+8% SQUAD)!', '#fde047', 'SKILL_YELLOW');
      }

      if (heroHasOath(this, hero, 'van_oath_bell_breaker')) {
        if (enemy && enemy.id) this.addBossPostureDamage(enemy, 20, hero);
        this.emitSkillVfx({
          grammar: 'SELF_RADIAL_SHIELD',
          element: 'SHIELD',
          casterId: hero.id,
          origin: { x: hero.x, y: 1.0, z: hero.z },
          radius: 4.5,
          colorHex: 0xf59e0b,
          ownerIsLocal: !!hero.isLocal
        });
        for (let i = 0; i < this.enemies.length; i++) {
          const foe = this.enemies[i];
          if (foe.hp > 0 && !foe.isBoss) {
            const d = Math.hypot(foe.x - hero.x, foe.z - hero.z);
            if (d > 2.1 && d <= 8.5) {
              const pull = Math.min(3.0, d - 2.0);
              foe.x -= ((foe.x - hero.x) / d) * pull;
              foe.z -= ((foe.z - hero.z) / d) * pull;
            }
          }
        }
        if (hero.isLocal) this.spawnFct(hero.x, 2.5, hero.z, 'BELL-BREAKER (+20 POSTURE!)', '#fbbf24', 'SKILL_YELLOW');
      }
      if (heroHasOath(this, hero, 'van_oath_blood_iron')) {
        for (let i = 0; i < this.party.length; i++) {
          const al = this.party[i];
          if (al.hp > 0 && Math.hypot(al.x - hero.x, al.z - hero.z) <= 10.0) {
            al.resource = Math.min(al.maxResource, al.resource + 10);
          }
        }
        if (hero.isLocal) this.spawnFct(hero.x, 2.3, hero.z, 'BLOOD-IRON (+10 PARTY RES)', '#38bdf8', 'RESOURCE_CYAN');
      }
    }
  };

  const origHealAlly = Eng.CombatWorld.prototype.healAlly;
  Eng.CombatWorld.prototype.healAlly = function (healer, ally, coeff, extraOpts) {
    normalizeWorldCallbacks(this);
    if (!healer || !ally || ally.hp <= 0) return origHealAlly.call(this, healer, ally, coeff, extraOpts);
    const eo = extraOpts || {};
    const hpBefore = ally.hp;
    origHealAlly.call(this, healer, ally, coeff, extraOpts);

    if (healer.classId === 'sanctum_cleric') {
      if (!eo.isBasicPulse && heroHasFivePieceProc(healer, 'wayfarer_breeze') && (!healer._wayfarerIcd || healer._wayfarerIcd <= 0)) {
        healer._wayfarerIcd = 8.0;
        healer.resource = Math.min(healer.maxResource, healer.resource + 10);
        ally.buffs.relentless_momentum = Math.max(ally.buffs.relentless_momentum || 0, 4.0);
      }
      if (heroHasOath(this, healer, 'clr_oath_living_choir')) {
        const estRaw = healer.power * coeff;
        const actualGain = Math.max(0, ally.hp - hpBefore);
        const overheal = Math.max(0, estRaw - actualGain);
        if (overheal > 12) {
          const shieldAdd = Math.min(Math.round(ally.maxHp * 0.35), Math.round((ally.barrier || 0) + overheal * 0.35));
          ally.barrier = Math.max(ally.barrier || 0, shieldAdd);
          ally.barrierTimer = Math.max(ally.barrierTimer || 0, 5.0);
        }
      }
      if (!eo._oathEcho && eo.isBasicPulse && eo.comboStep === 3 && heroHasOath(this, healer, 'clr_oath_seraph_thread')) {
        const second = this.party.filter(function (p) { return p.hp > 0 && p.id !== ally.id; })
          .sort(function (a, b) { return (a.hp / a.maxHp) - (b.hp / b.maxHp); })[0];
        if (second) this.healAlly(healer, second, coeff * 0.55, { _oathEcho: true });
        this.party.forEach(function (p) {
          if (p.hp <= 0 || !p.cooldowns) return;
          Object.keys(p.cooldowns).forEach(function (k) { p.cooldowns[k] = Math.max(0, p.cooldowns[k] - 0.5); });
        });
      }
    }
  };

  const origSwapBar = Eng.CombatWorld.prototype.swapActiveBar;
  Eng.CombatWorld.prototype.swapActiveBar = function (hero) {
    const prevBar = hero ? hero.activeBar : 1;
    origSwapBar.call(this, hero);
    if (hero && hero.activeBar !== prevBar && this.inCombat && heroHasOath(this, hero, 'mag_oath_convergence')) {
      hero.buffs.crucible_astral_rune = 8.0;
      if (hero.isLocal) this.spawnFct(hero.x, 2.25, hero.z, 'CONVERGENCE RUNE ARMED!', '#c084fc', 'SKILL_YELLOW');
    }
  };

  const origDefensive = Eng.CombatWorld.prototype.performDefensiveAction;
  Eng.CombatWorld.prototype.performDefensiveAction = function (hero, isHoldState) {
    const hadIframe = hero ? (hero.dodgeIframeTimer || 0) : 0;
    origDefensive.call(this, hero, isHoldState);
    if (hero && isHoldState && hadIframe <= 0 && (hero.dodgeIframeTimer || 0) > 0 && this.telegraphs.length > 0) {
      if (heroHasFivePieceProc(hero, 'oasis_refraction') && (!hero._oasisIcd || hero._oasisIcd <= 0)) {
        hero._oasisIcd = 9.0;
        hero.resource = Math.min(hero.maxResource, hero.resource + 16);
        hero.barrier = Math.max(hero.barrier || 0, Math.round(hero.maxHp * 0.15));
        hero.barrierTimer = Math.max(hero.barrierTimer || 0, 5.0);
        if (hero.isLocal) this.spawnFct(hero.x, 2.25, hero.z, '5pc OASIS REFRACTION (+16 MAG)', '#38bdf8', 'RESOURCE_CYAN');
      }
      if (heroHasOath(this, hero, 'skm_oath_phantom_viper')) {
        hero.buffs.guaranteed_viper_crit = 5.0;
        this.emitSkillVfx({
          grammar: 'SELF_RADIAL_SHIELD',
          element: 'PHYSICAL',
          casterId: hero.id,
          origin: { x: hero.x, y: 0.9, z: hero.z },
          radius: 4.2,
          colorHex: 0x22c55e,
          ownerIsLocal: !!hero.isLocal
        });
        for (let i = 0; i < this.enemies.length; i++) {
          const e = this.enemies[i];
          if (e.hp > 0 && Math.hypot(e.x - hero.x, e.z - hero.z) <= 4.2) {
            Eng.AbnormalStatusController.apply(e, 'VENOM', 8.0, 1);
          }
        }
        if (hero.isLocal) this.spawnFct(hero.x, 2.2, hero.z, 'PHANTOM VIPER (AMBUSH!)', '#4ade80', 'SKILL_YELLOW');
      }
    }
  };

  const origExecSkill = Eng.CombatWorld.prototype.executeResolvedSkill;
  Eng.CombatWorld.prototype.executeResolvedSkill = function (hero, skillId, sk, cost, isFreeChain, options) {
    const ok = origExecSkill.call(this, hero, skillId, sk, cost, isFreeChain, options);
    if (!ok || !hero || !sk) return ok;

    if (hero.classId === 'ironclad_vanguard' && sk.effectTag === 'AOE_TAUNT' && heroHasFivePieceProc(hero, 'floodgate_rally_aegis') && (!hero._floodgateIcd || hero._floodgateIcd <= 0)) {
      hero._floodgateIcd = 6.0;
      this.party.forEach(function (al) {
        if (al.hp > 0 && Math.hypot(al.x - hero.x, al.z - hero.z) <= 12.0) {
          al.barrier = Math.max(al.barrier || 0, Math.round(al.maxHp * 0.22));
          al.barrierTimer = Math.max(al.barrierTimer || 0, 6.0);
          al.buffs.floodgate_slayer_rally = 6.0;
        }
      });
    }

    if (hero.classId === 'sanctum_cleric' && heroHasOath(this, hero, 'clr_oath_purewater_font')) {
      if (sk.targetingMode === 'GROUND_AOE' || sk.effectTag === 'CLEANSE_DEBUFFS' || sk.partyWideCleanse) {
        this.party.forEach(function (p) {
          if (p.hp > 0) {
            p.buffs.relentless_momentum = Math.max(p.buffs.relentless_momentum || 0, 4.5);
            p.resource = Math.min(p.maxResource, p.resource + 6);
          }
        });
      }
    }
    if (hero.classId === 'arcane_magus' && sk.slotCategory === 'ULTIMATE') {
      if (heroHasOath(this, hero, 'mag_oath_liquid_glass')) {
        hero.barrier = Math.max(hero.barrier || 0, Math.round(hero.maxHp * 0.28));
        hero.barrierTimer = Math.max(hero.barrierTimer || 0, 6.0);
        hero.buffs.fountain_haste = Math.max(hero.buffs.fountain_haste || 0, 4.0);
      }
      if (heroHasFivePieceProc(hero, 'firmament_supernova') && (!hero._firmamentIcd || hero._firmamentIcd <= 0)) {
        hero._firmamentIcd = 7.0;
        const foe = this.enemies.find(function (e) { return e.hp > 0; });
        if (foe) origDealDmg.call(this, hero, foe, 2.15, { isSkill: true, isProc: true });
        this.party.forEach(function (al) { if (al.hp > 0) al.buffs.hymn_courage = Math.max(al.buffs.hymn_courage || 0, 6.0); });
      }
    }
    if (hero.classId === 'shadow_skirmisher' && heroHasOath(this, hero, 'skm_oath_dragoon')) {
      const tag = String(sk.effectTag || '');
      if (tag === 'DASH_LUNGE' || tag === 'VAULT_SLAM' || tag === 'SKYFALL_TOPPLE_DIVE' || tag === 'SPATIAL_GORE_TETHER_DASH') {
        for (let i = 0; i < this.enemies.length; i++) {
          const e = this.enemies[i];
          if (e.hp > 0 && Math.hypot(e.x - hero.x, e.z - hero.z) <= 5.6) {
            this.addBossPostureDamage(e, 18, hero);
            Eng.AbnormalStatusController.apply(e, 'SUNDERED', 9.0, 1);
          }
        }
      }
    }
    return ok;
  };

  const origDealDmg = Eng.CombatWorld.prototype.dealDamageToEnemy;
  Eng.CombatWorld.prototype.dealDamageToEnemy = function (attacker, enemy, coeff, opts) {
    normalizeWorldCallbacks(this);
    const options = opts || {};
    let adjCoeff = coeff;
    if (attacker && !options.isProc && attacker.buffs && attacker.buffs.guaranteed_viper_crit) {
      delete attacker.buffs.guaranteed_viper_crit;
      adjCoeff *= 1.42;
    }
    const enemyHpBefore = enemy ? enemy.hp : 0;
    origDealDmg.call(this, attacker, enemy, adjCoeff, opts);
    if (!attacker || !enemy || options.isProc || attacker.classId === 'sanctum_cleric') return;

    if (enemyHpBefore > 0 && enemy.hp <= 0 && heroHasFivePieceProc(attacker, 'oasis_refraction') && (!attacker._oasisIcd || attacker._oasisIcd <= 0)) {
      attacker._oasisIcd = 9.0;
      attacker.resource = Math.min(attacker.maxResource, attacker.resource + 16);
      attacker.barrier = Math.max(attacker.barrier || 0, Math.round(attacker.maxHp * 0.15));
      attacker.barrierTimer = Math.max(attacker.barrierTimer || 0, 5.0);
    }

    if (options.isComboFinisher && heroHasFivePieceProc(attacker, 'steppe_second_wind') && (!attacker._steppeWindIcd || attacker._steppeWindIcd <= 0)) {
      attacker._steppeWindIcd = 9.0;
      attacker.resource = Math.min(attacker.maxResource, attacker.resource + 12);
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + Math.round(attacker.maxHp * 0.08));
    }

    if (options.isComboFinisher && heroHasFivePieceProc(attacker, 'firmament_supernova') && (!attacker._firmamentIcd || attacker._firmamentIcd <= 0)) {
      attacker._firmamentIcd = 7.0;
      origDealDmg.call(this, attacker, enemy, 2.15, { isSkill: true, isProc: true });
      this.party.forEach(function (al) { if (al.hp > 0) al.buffs.hymn_courage = Math.max(al.buffs.hymn_courage || 0, 6.0); });
      if (attacker.isLocal) this.spawnFct(enemy.x, 2.5, enemy.z, '5pc FIRMAMENT SUPERNOVA!', '#fde047', 'SKILL_YELLOW');
    }

    if (heroHasFivePieceProc(attacker, 'rime_titan_shatter') && (!attacker._rimeShatterIcd || attacker._rimeShatterIcd <= 0) && Math.random() < 0.30) {
      attacker._rimeShatterIcd = 3.5;
      this.addBossPostureDamage(enemy, 14, attacker);
      origDealDmg.call(this, attacker, enemy, 1.60, { isSkill: true, isProc: true });
      if (attacker.isLocal) this.spawnFct(enemy.x, 2.5, enemy.z, '5pc RIME KEEL-SHATTER (+14 POSTURE)!', '#7dd3fc', 'SKILL_YELLOW');
    }

    if (options.isComboFinisher && attacker.buffs.crucible_astral_rune && heroHasOath(this, attacker, 'mag_oath_convergence')) {
      delete attacker.buffs.crucible_astral_rune;
      this.addBossPostureDamage(enemy, 15, attacker);
      this.emitSkillVfx({
        grammar: 'TARGET_IMPACT_BURST',
        element: 'ARCANE',
        target: { x: enemy.x, y: 1.2, z: enemy.z },
        ownerIsLocal: !!attacker.isLocal,
        scale: 1.3
      });
      for (let i = 0; i < this.enemies.length; i++) {
        const oe = this.enemies[i];
        if (oe.hp > 0 && Math.hypot(oe.x - enemy.x, oe.z - enemy.z) <= 4.0) {
          origDealDmg.call(this, attacker, oe, 0.85, { isSkill: true, isProc: true });
        }
      }
      if (attacker.isLocal) this.spawnFct(enemy.x, 2.45, enemy.z, 'CONVERGENCE BLAST (+15 POSTURE)', '#c084fc', 'SKILL_YELLOW');
    }

    if (attacker.classId === 'arcane_magus' && heroHasOath(this, attacker, 'mag_oath_fulgurite')) {
      if (Eng.AbnormalStatusController.has(enemy, 'SHOCKED') && (!attacker._fulguriteIcd || attacker._fulguriteIcd <= 0)) {
        attacker._fulguriteIcd = 2.5;
        attacker.resource = Math.min(attacker.maxResource, attacker.resource + 6);
        const extra = this.enemies.find(function (oe) { return oe.hp > 0 && oe.id !== enemy.id && Math.hypot(oe.x - enemy.x, oe.z - enemy.z) <= 7.0; });
        if (extra) origDealDmg.call(this, attacker, extra, 0.45, { isSkill: true, isProc: true });
      }
    }

    if (options.isComboFinisher && attacker.classId === 'shadow_skirmisher' && heroHasOath(this, attacker, 'skm_oath_crimson_momentum')) {
      if (Eng.AbnormalStatusController.has(enemy, 'BLEED') || Eng.AbnormalStatusController.has(enemy, 'VENOM')) {
        attacker.resource = Math.min(attacker.maxResource, attacker.resource + 8);
        origDealDmg.call(this, attacker, enemy, 0.65, { isSkill: true, isProc: true });
        if (attacker.isLocal) this.spawnFct(enemy.x, 2.35, enemy.z, 'CRIMSON RUPTURE (+8 STAM)', '#4ade80', 'SKILL_YELLOW');
      }
    }
  };

  const origInteractFurn = Eng.CombatWorld.prototype.interactWithPlacedFurniture;
  Eng.CombatWorld.prototype.interactWithPlacedFurniture = function (uidOrKind) {
    const res = origInteractFurn.call(this, uidOrKind);
    const ac = ensureCrucibleSchema(this.saveStore.profile);
    if (res && res.ok && res.mode === 'RESTED_HEARTH' && (ac.rank || 0) >= 20) {
      this.saveStore.profile.restedVigorCharges = 4;
      res.charges = 4;
      this.saveStore.save();
    }
    return res;
  };

  if (Eng.WORLD_ATLAS_V070 && Array.isArray(Eng.WORLD_ATLAS_V070.mounts)) {
    Eng.WORLD_ATLAS_V070.mounts.forEach(function (m) {
      m._baseSpeedMult = m.speedMult || 1.60;
    });
  }

  const origStepTick = Eng.CombatWorld.prototype.stepTick;
  Eng.CombatWorld.prototype.stepTick = function (dt) {
    const ac = ensureCrucibleSchema(this.saveStore.profile);
    const rank = ac.rank || 0;
    if (Eng.WORLD_ATLAS_V070 && Array.isArray(Eng.WORLD_ATLAS_V070.mounts)) {
      const wayfarerMult = rank >= 20 ? 1.12 : 1.0;
      Eng.WORLD_ATLAS_V070.mounts.forEach(function (m) {
        m.speedMult = Number(((m._baseSpeedMult || 1.60) * wayfarerMult).toFixed(2));
      });
    }
    for (let i = 0; i < this.party.length; i++) {
      const p = this.party[i];
      ['_fulguriteIcd', '_canalWardIcd', '_wayfarerIcd', '_oasisIcd', '_steppeWindIcd', '_floodgateIcd', '_firmamentIcd', '_rimeShatterIcd'].forEach(function (k) {
        if (p[k] > 0) p[k] = Math.max(0, p[k] - dt);
      });
      if (p.hp > 0 && p.classId === 'ironclad_vanguard' && heroHasOath(this, p, 'van_oath_monolith')) {
        const inBanner = p.buffs.bastion_dome || this.groundZones.some(function (z) {
          return z.ownerId === p.id && Math.hypot(p.x - z.x, p.z - z.z) <= (z.radius || 5.8);
        });
        if (inBanner) {
          p.buffs.juggernaut = Math.max(p.buffs.juggernaut || 0, 0.35);
          for (let eIdx = 0; eIdx < this.enemies.length; eIdx++) {
            const foe = this.enemies[eIdx];
            if (foe.hp > 0 && Math.hypot(foe.x - p.x, foe.z - p.z) <= 6.5) {
              this.addThreat(foe, p.id, 260 * dt);
            }
          }
        }
      }
      if (rank >= 40 && p.isBot && p.botSkillGcd > 0) {
        const anyToppled = this.enemies.some(function (e) { return e.hp > 0 && Eng.AbnormalStatusController.has(e, 'BOSS_TOPPLED'); });
        if (anyToppled || p.botPendingChain) p.botSkillGcd = Math.max(0, p.botSkillGcd - dt * 0.25);
      }
    }
    return origStepTick.call(this, dt);
  };

  /* ==========================================================================
   * PART E. ABILITY TOME FULL 96-SKILL LIST, ULTIMATE SLOTTING & CRUCIBLE UI
   * ========================================================================== */
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function elWrap(tag, attrs, inner) {
    return '<' + tag + (attrs ? ' ' + attrs : '') + '>' + inner + '</' + tag + '>';
  }

  let _renderingTomePatch = false;

  function renderFull96SkillListAndCrucible() {
    if (_renderingTomePatch || !_liveStore || !_liveWorld) return;
    const modal = document.getElementById('skills-modal');
    if (!modal || !modal.classList.contains('active')) return;

    _renderingTomePatch = true;
    try {
      const cid = _liveStore.profile.activeClassId;
      const cp = _liveStore.getClassProgress(cid);
      const cls = Eng.CLASS_MAP.get(cid);
      const hero = _liveWorld.getLocalHero();
      const actBar = hero ? hero.activeBar : 1;

      const listBox = document.getElementById('ab-skill-list');
      if (listBox && cls) {
        const eqWpnId = _liveStore.profile.equippedWeapons[cid].weaponId;
        const wDef = Eng.WEAPON_MAP.get(eqWpnId);
        const cPool = Array.isArray(cls.classSkillPool) ? cls.classSkillPool : cls.classBarSkills;
        const wPool = (wDef && Array.isArray(wDef.weaponSkillPool)) ? wDef.weaponSkillPool : [];
        const allIds = cPool.concat(wPool);

        listBox.innerHTML = allIds.map(function (sid) {
          const baseSk = Eng.SKILL_MAP.get(sid);
          if (!baseSk) return '';
          const chosenMorph = cp.selectedMorphs && cp.selectedMorphs[sid];
          const eff = Eng.resolveEffectiveSkill(sid, chosenMorph);
          const unlocked = !!cp.unlockedSkills[sid];
          const rank = cp.abilityRanks[sid] || 1;
          const isUlt = (baseSk.slotCategory === 'ULTIMATE');
          const targetBarNum = baseSk.weaponTypeId ? 2 : 1;
          const lineRank = baseSk.weaponTypeId ? (cp.weaponLineRanks[baseSk.weaponTypeId] || 1) : (cp.classLineRank || 1);

          let actHtml = '';
          if (!unlocked) {
            const reqTxt = lineRank < (baseSk.unlockRank || 1) ? (' [Needs Line Rk ' + baseSk.unlockRank + ']') : '';
            actHtml = elWrap('button', 'class="btn primary" data-p81-unlock="' + esc(sid) + '"', 'Unlock (1 SP)' + esc(reqTxt));
          } else {
            const slotBtns = isUlt
              ? elWrap('button', 'class="btn" data-p81-slot="' + esc(sid) + '" data-bar="' + targetBarNum + '" data-idx="4"', 'Slot Bar ' + targetBarNum + ' ULT')
              : [0, 1, 2, 3].map(function (i) {
                  return elWrap('button', 'class="btn" data-p81-slot="' + esc(sid) + '" data-bar="' + targetBarNum + '" data-idx="' + i + '" style="padding:2px 6px;font-size:9.5px;"', 'B' + targetBarNum + '-S' + (i + 1));
                }).join(' ');
            const morphBtns = (rank >= 4 && baseSk.morphs)
              ? Object.keys(baseSk.morphs).map(function (mk) {
                  const isActiveMorph = (chosenMorph === mk);
                  return elWrap('button', 'class="btn' + (isActiveMorph ? '' : ' primary') + '" data-p81-morph="' + esc(sid) + '" data-mk="' + mk + '" style="font-size:9.5px;"',
                    (isActiveMorph ? 'Morphed: ' : 'Morph: ') + esc(baseSk.morphs[mk].displayName));
                }).join(' ')
              : '';
            actHtml = slotBtns + ' ' + morphBtns;
          }

          return elWrap('div', 'class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;"',
            elWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;"',
              elWrap('strong', 'style="color:' + (isUlt ? '#e9d5ff' : '#fde047') + ';"',
                (isUlt ? '[ULT] ' : (baseSk.weaponTypeId ? '[WPN] ' : '[CLASS] ')) + esc(eff.displayName)) +
              elWrap('span', 'style="font-size:10px;color:#86efac;"', unlocked ? ('Rank ' + rank + '/4') : ('Unlock Rk ' + (baseSk.unlockRank || 1)))
            ) +
            elWrap('div', 'style="font-size:10px;color:#cbd5e1;"', esc(eff.morphDescription || eff.description || '')) +
            elWrap('div', 'style="display:flex;gap:4px;flex-wrap:wrap;"', actHtml)
          );
        }).join('');

        listBox.querySelectorAll('[data-p81-unlock]').forEach(function (b) {
          b.addEventListener('click', function () {
            const r = _liveStore.unlockSkillOutOfCombat(cid, b.dataset.p81Unlock, _liveWorld.inCombat);
            if (r.ok) {
              _liveWorld.rebuildPartyFromProfile();
              _liveWorld.emitSfx('LEVEL_UP');
              renderFull96SkillListAndCrucible();
            } else _liveWorld.pushFeed(r.reason);
          });
        });

        listBox.querySelectorAll('[data-p81-slot]').forEach(function (b) {
          b.addEventListener('click', function () {
            const barNum = Number(b.dataset.bar) || actBar;
            const r = _liveStore.assignBarSlotOutOfCombat(cid, barNum, Number(b.dataset.idx), b.dataset.p81Slot, _liveWorld.inCombat);
            if (r.ok) {
              _liveWorld.rebuildPartyFromProfile();
              const barBox = document.getElementById('ab-bar-slots-box');
              if (barBox) {
                const curArr = barNum === 2 ? (_liveStore.getClassProgress(cid).bar2ByWeapon[_liveStore.profile.equippedWeapons[cid].weaponId] || []) : _liveStore.getClassProgress(cid).bar1Skills;
                barBox.innerHTML = elWrap('strong', 'style="color:#fde047;"', 'Updated Bar ' + barNum + ' Slots: ') +
                  curArr.map(function (s, idx) {
                    const sk = s && Eng.SKILL_MAP.get(s);
                    return elWrap('span', 'class="pill"', '[' + (idx === 4 ? 'ULT' : (idx + 1)) + '] ' + esc(sk ? sk.displayName : 'Empty'));
                  }).join(' ');
              }
              renderFull96SkillListAndCrucible();
            } else _liveWorld.pushFeed(r.reason);
          });
        });

        listBox.querySelectorAll('[data-p81-morph]').forEach(function (b) {
          b.addEventListener('click', function () {
            const r = _liveStore.chooseSkillMorphOutOfCombat(cid, b.dataset.p81Morph, b.dataset.mk, _liveWorld.inCombat);
            if (r.ok) {
              _liveWorld.rebuildPartyFromProfile();
              _liveWorld.emitSfx('LEVEL_UP');
              renderFull96SkillListAndCrucible();
            } else _liveWorld.pushFeed(r.reason);
          });
        });
      }

      const acBox = document.getElementById('astral-constellation-box');
      if (acBox) {
        const sum = _liveStore.getCrucibleSummary(cid);
        const oaths = SOVEREIGN_OATHS_BY_CLASS[cid] || [];

        acBox.style.display = 'flex';
        acBox.style.flexDirection = 'column';
        acBox.style.alignItems = 'stretch';
        acBox.style.gap = '7px';
        acBox.style.padding = '8px 10px';
        acBox.style.borderRadius = '8px';
        acBox.style.border = '1px solid rgba(192, 132, 252, 0.45)';
        acBox.style.background = 'rgba(17, 12, 34, 0.86)';

        if ((cp.level || 1) < 50 && sum.rank <= 0) {
          acBox.innerHTML =
            elWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;"',
              elWrap('strong', 'style="color:#e9d5ff;font-size:11.5px;"', 'Astral Crucible & Sovereign Masteries (Unlocks at Lv. 50)') +
              elWrap('span', 'class="pill" style="color:#fde047;"', 'Current Lv.' + cp.level + '/50')
            ) +
            elWrap('div', 'style="font-size:10px;color:#cbd5e1;"',
              'Replaces legacy 0.5% micro-stars with 2 Active Role-Defining Sovereign Oaths per class, Always-On Six Lands Account Masteries (Anchor Gear-Sync at Ranks 30/50), and Rank 61+ Prestige Seals.');
        } else {
          const convBtn = (cp.level >= 50 && cp.unspentSkillPoints > 0)
            ? elWrap('button', 'class="btn primary" id="crucible-conv-sp-btn" style="font-size:10px;padding:3px 8px;"', 'Convert 1 Surplus SP -> +1 Astral Rank')
            : '';
          const respecOathBtn = sum.spentPoints > 0
            ? elWrap('button', 'class="btn" id="crucible-respec-oaths-btn" style="font-size:10px;padding:3px 7px;"', 'Reset Oaths (0g)')
            : '';
          const anchorBtn = sum.rank >= 30
            ? elWrap('button', 'class="btn" id="crucible-anchor-sync-btn" style="font-size:10px;padding:3px 7px;"', 'Run Anchor Gear-Sync')
            : '';

          const headerHtml =
            elWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:6px;"',
              elWrap('div', '',
                elWrap('strong', 'style="color:#e9d5ff;font-size:12px;"',
                  'Astral Crucible Rank ' + sum.rank + (sum.rank >= 60 ? ' (Combat Cap Reached!)' : '/60')) +
                (sum.activePrestigeTitle ? elWrap('span', 'class="pill" style="margin-left:6px;color:#fde047;"', esc(sum.activePrestigeTitle)) : '')
              ) +
              elWrap('div', 'style="font-size:10.5px;color:#fde047;font-weight:800;"',
                'Crucible Pts: ' + sum.availablePoints + '/' + sum.totalPoints +
                ' | Active Oaths: ' + sum.equippedOaths.length + '/2' +
                (sum.totalSealsEarned > 0 ? (' | Seals: ' + sum.availableSeals) : ''))
            ) +
            elWrap('div', 'style="display:flex;gap:5px;flex-wrap:wrap;"', convBtn + anchorBtn + respecOathBtn);

          const oathCardsHtml = oaths.map(function (o) {
            const unlocked = !!sum.unlockedMap[o.oathId];
            const equipped = sum.equippedOaths.indexOf(o.oathId) !== -1;
            const btnHtml = !unlocked
              ? elWrap('button', 'class="btn primary" data-crucible-unlock="' + esc(o.oathId) + '" style="font-size:10px;padding:2px 8px;"', 'Unlock (' + o.cost + ' Pts)')
              : elWrap('button', 'class="btn' + (equipped ? ' primary' : '') + '" data-crucible-equip="' + esc(o.oathId) + '" style="font-size:10px;padding:2px 8px;"', equipped ? 'Equipped (Active)' : 'Equip Oath');
            return elWrap('div', 'class="slot-row" style="flex-direction:column;align-items:stretch;gap:3px;border-color:' + (equipped ? '#facc15' : 'rgba(148,163,184,0.28)') + ';"',
              elWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;gap:6px;"',
                elWrap('strong', 'style="color:' + (equipped ? '#fde047' : '#f8fafc') + ';font-size:11px;"', esc(o.name)) + btnHtml
              ) +
              elWrap('div', 'style="font-size:9.8px;color:#86efac;font-weight:700;"', esc(o.passiveStatDesc)) +
              elWrap('div', 'style="font-size:9.8px;color:#cbd5e1;"', esc(o.desc))
            );
          }).join('');

          const mastHtml = SIX_LANDS_ACCOUNT_MASTERIES.map(function (m) {
            const lit = sum.rank >= m.rankReq;
            return elWrap('div', 'style="font-size:9.8px;padding:3px 6px;border-radius:5px;background:rgba(10,8,20,0.55);color:' + (lit ? '#86efac' : '#94a3b8') + ';"',
              elWrap('strong', 'style="color:' + (lit ? '#fde047' : '#cbd5e1') + ';"', (lit ? '[ACTIVE] ' : '[LOCKED] ') + esc(m.title) + ': ') + esc(m.desc)
            );
          }).join('');

          let sealsHtml = '';
          if (sum.rank >= 60) {
            sealsHtml = elWrap('div', 'style="display:flex;flex-direction:column;gap:4px;border-top:1px solid rgba(212,175,55,0.25);padding-top:5px;"',
              elWrap('strong', 'style="font-size:10.5px;color:#fde047;"', 'Sovereign Seal Prestige Vault (' + sum.availableSeals + ' Seals Available)') +
              SOVEREIGN_SEAL_REWARDS.map(function (rw) {
                const owned = !!sum.unlockedSealRewards[rw.rewardId];
                return elWrap('div', 'class="slot-row" style="padding:3px 6px;"',
                  elWrap('div', 'style="font-size:9.8px;"', elWrap('strong', 'style="color:#e9d5ff;"', esc(rw.title)) + ' -- ' + esc(rw.desc)) +
                  elWrap('button', 'class="btn' + (owned ? '' : ' primary') + '" data-crucible-seal="' + esc(rw.rewardId) + '" style="font-size:9.5px;padding:2px 7px;"',
                    owned ? 'Apply / Claimed' : ('Claim (' + rw.costSeals + ' Seals)'))
                );
              }).join('')
            );
          }

          acBox.innerHTML =
            headerHtml +
            elWrap('div', 'style="display:flex;flex-direction:column;gap:4px;"', oathCardsHtml) +
            elWrap('div', 'style="display:flex;flex-direction:column;gap:3px;margin-top:2px;"',
              elWrap('strong', 'style="font-size:10.5px;color:#93c5fd;"', 'Always-On Six Lands Account Masteries') + mastHtml
            ) +
            sealsHtml;

          const convEl = document.getElementById('crucible-conv-sp-btn');
          if (convEl) {
            convEl.addEventListener('click', function () {
              const r = _liveStore.convertSurplusSkillPointToAstralStar(cid);
              if (r.ok) {
                _liveStore.applyAnchorSlotSync();
                _liveWorld.rebuildLocalStatsAfterLoot(true);
                _liveWorld.emitSfx('LEVEL_UP');
                _liveWorld.pushFeed('Ascended to Astral Crucible Rank ' + r.newAstralRank + '!');
                renderFull96SkillListAndCrucible();
              } else _liveWorld.pushFeed(r.reason);
            });
          }

          const ancEl = document.getElementById('crucible-anchor-sync-btn');
          if (ancEl) {
            ancEl.addEventListener('click', function () {
              const r = _liveStore.applyAnchorSlotSync();
              _liveWorld.rebuildLocalStatsAfterLoot(true);
              _liveWorld.syncAiCompanionsAfterLootOrXp();
              _liveWorld.pushFeed(r.ok ? ('Anchor Slot Sync complete (' + r.syncedCount + ' off-class piece(s) raised to Lv.' + r.maxWeaponAnchor + ')!') : r.reason);
            });
          }

          const rspEl = document.getElementById('crucible-respec-oaths-btn');
          if (rspEl) {
            rspEl.addEventListener('click', function () {
              const r = _liveStore.respecSovereignOathsFree(cid, _liveWorld.inCombat);
              if (r.ok) {
                _liveWorld.rebuildLocalStatsAfterLoot(true);
                _liveWorld.pushFeed('Reset Sovereign Oaths (0g) -- Crucible Points refunded.');
                renderFull96SkillListAndCrucible();
              } else _liveWorld.pushFeed(r.reason);
            });
          }

          acBox.querySelectorAll('[data-crucible-unlock]').forEach(function (b) {
            b.addEventListener('click', function () {
              const r = _liveStore.unlockSovereignOathOutOfCombat(cid, b.dataset.crucibleUnlock, _liveWorld.inCombat);
              if (r.ok) {
                _liveWorld.rebuildLocalStatsAfterLoot(true);
                _liveWorld.emitSfx('LEVEL_UP');
                _liveWorld.pushFeed('Unlocked Sovereign Oath: ' + r.oath.name + '!');
                renderFull96SkillListAndCrucible();
              } else _liveWorld.pushFeed(r.reason);
            });
          });

          acBox.querySelectorAll('[data-crucible-equip]').forEach(function (b) {
            b.addEventListener('click', function () {
              const r = _liveStore.toggleEquipSovereignOathOutOfCombat(cid, b.dataset.crucibleEquip, _liveWorld.inCombat);
              if (r.ok) {
                _liveWorld.rebuildLocalStatsAfterLoot(true);
                _liveWorld.emitSfx('EQUIP_GEAR');
                renderFull96SkillListAndCrucible();
              } else _liveWorld.pushFeed(r.reason);
            });
          });

          acBox.querySelectorAll('[data-crucible-seal]').forEach(function (b) {
            b.addEventListener('click', function () {
              const r = _liveStore.claimSovereignSealReward(b.dataset.crucibleSeal);
              if (r.ok) {
                _liveWorld.emitSfx('LEVEL_UP');
                _liveWorld.pushFeed('Prestige Seal Active: ' + r.reward.title + '!');
                renderFull96SkillListAndCrucible();
              } else _liveWorld.pushFeed(r.reason);
            });
          }
        }
      }
    } finally {
      _renderingTomePatch = false;
    }
  }

  function bindPatchDomHooks() {
    const ctxBtn = document.getElementById('context-action-pill');
    if (ctxBtn) {
      ctxBtn.addEventListener('click', function (ev) {
        if (!_liveWorld || !_liveWorld.getNearestContextInteractable) return;
        const act = _liveWorld.getNearestContextInteractable();
        if (!act) return;
        if (act.id === 'OPEN_GEAR_FORGE') {
          ev.stopImmediatePropagation();
          const armBtn = document.getElementById('armory-open-btn');
          if (armBtn) armBtn.click();
        } else if (act.id === 'OPEN_COOP_LOBBY') {
          ev.stopImmediatePropagation();
          const lobBtn = document.getElementById('lobby-open-btn');
          if (lobBtn) lobBtn.click();
        } else if (act.id === 'OPEN_WORLD_ATLAS') {
          ev.stopImmediatePropagation();
          const setBtn = document.getElementById('settings-open-btn');
          if (setBtn) setBtn.click();
        }
      }, true);
    }

    const skillsModal = document.getElementById('skills-modal');
    if (skillsModal && typeof MutationObserver !== 'undefined') {
      const obs = new MutationObserver(function () {
        if (!_renderingTomePatch && skillsModal.classList.contains('active')) {
          renderFull96SkillListAndCrucible();
        }
      });
      obs.observe(skillsModal, { attributes: true, attributeFilter: ['class'] });
    }
    const listBox = document.getElementById('ab-skill-list');
    if (listBox && typeof MutationObserver !== 'undefined') {
      const obs2 = new MutationObserver(function () {
        if (!_renderingTomePatch && skillsModal && skillsModal.classList.contains('active')) {
          renderFull96SkillListAndCrucible();
        }
      });
      obs2.observe(listBox, { childList: true });
    }
  }

  Eng.version = '3.4.0';
  Eng.engineVersion = '3.4.0';
  Eng.stageVersion = '0.8.1-AstralCrucible-SimFix';
  Eng.SOVEREIGN_OATHS_BY_CLASS = SOVEREIGN_OATHS_BY_CLASS;
  Eng.SIX_LANDS_ACCOUNT_MASTERIES = SIX_LANDS_ACCOUNT_MASTERIES;
  Eng.SOVEREIGN_SEAL_REWARDS = SOVEREIGN_SEAL_REWARDS;

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(bindPatchDomHooks, 40); });
    } else {
      setTimeout(bindPatchDomHooks, 40);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
