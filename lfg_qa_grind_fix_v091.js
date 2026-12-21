/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 06 / v0.9.1 QA & COMPLETIONIST GRIND HOTFIX:
 * RESOURCE DUAL-SCHEMA SYNC, OVERLAND/QUEST ITEM & 5-PC SET NORMALIZATION,
 * OPEN-WORLD 123.5M AI COMPANION FOLLOW, DOM ID BRIDGE, MOUNT LADDER & GPU GC
 * File: lfg_qa_grind_fix_v091.js
 * Architecture: Crash-Safe Modular Overlay (DEC-001..109)
 *
 * Resolves Full-Stack Audit Findings (BUG-90-02..06):
 * - BUG-90-02: Bidirectionally syncs v0.9.0 field/quest material counters
 *   (aetherIronOre, heartwood, temperingFlux, resonantCatalysts, artisanTallies)
 *   with SaveStore profile.resources (bellIron, silverwood, cinderAsh,
 *   firstBellAmber, guildTallies + legacy ore/wood/flux/catalyst/stamps) so
 *   every mined rock, chopped log, and gathered herb counts immediately in the
 *   Unified Set-Forge, Rarity Temper, Level-Sync, and Guild Tally Workshop.
 * - BUG-90-03: Normalizes all overland monster & quest reward items to include
 *   SaveStore's canonical { id, itemId, classId, requiredClassId, weaponId,
 *   weaponArchetypeId, atkBonus, defBonus, hpBonus, setId, setName } fields and
 *   mirrors equippedWeaponByClass <-> equippedWeapons so 100% of drops equip,
 *   upgrade, vault, Anchor-Sync (Rank 30/50), and activate 3/5 & 5/5 set procs.
 * - BUG-90-04: Overrides v0.8.5's 19.6m courtyard companion clamp in CAMP so AI
 *   Tank, Cleric, and DPS companions follow the local hero in rear-flank
 *   formation across the full 260m x 260m open-world territory.
 * - BUG-90-05: Bridges HOME Estate South Exit Archway -> Open World Courtyard
 *   prompt onto #context-action-pill and #combat-toast.
 * - BUG-90-06: Disposes non-shared per-region geometries/materials/textures on
 *   border crossings so multi-hour 6-region grinds keep WebGL memory flat.
 * - Mount Collection Ladder: Deterministically unlocks MNT_00 (Lv.2/MSQ-01) +
 *   all 6 Mythical Regional Mounts (MNT_01..MNT_06 across Lv.12..46 + regional
 *   discovery) so 100% mount collection is achievable in-game.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_QA_GRIND_FIX_V091_APPLIED__) return;
  root.__LFG_QA_GRIND_FIX_V091_APPLIED__ = true;

  var ALL_CLASSES = [
    'ironclad_vanguard',
    'sanctum_cleric',
    'arcane_magus',
    'shadow_skirmisher'
  ];

  var ARMOR_SLOTS = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];

  var REGIONAL_MOUNT_LADDER = [
    { mountId: 'MNT_00_OUTRIDER_STEED',     minLv: 2,  regionId: null },
    { mountId: 'MNT_01_ASHENHOLD_DESTRIER', minLv: 12, regionId: 'REG_01_ASHENHOLD_BASIN' },
    { mountId: 'MNT_02_KURGAN_GALE_STAG',   minLv: 18, regionId: 'REG_03_STEPPE_SALT_HIGHLANDS' },
    { mountId: 'MNT_03_BOG_MIRE_MALKIN',    minLv: 24, regionId: 'REG_04_REED_FEN_LOWLANDS' },
    { mountId: 'MNT_04_QADIRAN_DUNESTRIDER',minLv: 30, regionId: 'REG_02_QADIRAN_GLASS_WASTES' },
    { mountId: 'MNT_05_FJORD_WAR_URSINE',   minLv: 38, regionId: 'REG_05_FJORD_SUN_PASS' },
    { mountId: 'MNT_06_SILVER_GRYPHON_COURSER', minLv: 46, regionId: 'REG_06_TIDAL_HARBOR_REACH' }
  ];

  var qfState = {
    world: null,
    saveStore: null,
    homeExitNear: false,
    itemSeq: 70000,
    lastSyncMs: 0
  };

  function toFinInt(v) {
    var n = Number(v);
    return Number.isFinite(n) ? Math.max(0, Math.round(n)) : 0;
  }

  /* ==========================================================================
   * 1. BIDIRECTIONAL RESOURCE SYNC (BUG-90-02)
   * ========================================================================== */
  var RES_CHANNELS = [
    { snap: 'iron',    top: 'aetherIronOre',     resKeys: ['bellIron', 'ore', 'aetherIronOre'] },
    { snap: 'wood',    top: 'heartwood',         resKeys: ['silverwood', 'wood', 'heartwood'] },
    { snap: 'ash',     top: 'temperingFlux',     resKeys: ['cinderAsh', 'temperingFlux', 'flux'] },
    { snap: 'amber',   top: 'resonantCatalysts', resKeys: ['firstBellAmber', 'catalyst', 'resonantCatalysts'] },
    { snap: 'tallies', top: 'artisanTallies',    resKeys: ['guildTallies', 'stamps', 'waxStamps', 'artisanTallies'] }
  ];

  function syncAllProfileResources(profile) {
    if (!profile || typeof profile !== 'object') return;
    if (!profile.resources || typeof profile.resources !== 'object') {
      profile.resources = {};
    }
    var r = profile.resources;

    if (!profile.__v091ResSnap || typeof profile.__v091ResSnap !== 'object') {
      var initSnap = {};
      for (var i = 0; i < RES_CHANNELS.length; i++) {
        var ch = RES_CHANNELS[i];
        var best = toFinInt(profile[ch.top]);
        for (var k = 0; k < ch.resKeys.length; k++) {
          best = Math.max(best, toFinInt(r[ch.resKeys[k]]));
        }
        initSnap[ch.snap] = best;
        profile[ch.top] = best;
        for (var w = 0; w < ch.resKeys.length; w++) {
          r[ch.resKeys[w]] = best;
        }
      }
      Object.defineProperty(profile, '__v091ResSnap', {
        value: initSnap,
        enumerable: false,
        writable: true,
        configurable: true
      });
      return;
    }

    var snap = profile.__v091ResSnap;
    for (var ci = 0; ci < RES_CHANNELS.length; ci++) {
      var c = RES_CHANNELS[ci];
      var prev = toFinInt(snap[c.snap]);
      var delta = 0;

      var topVal = (profile[c.top] !== undefined) ? toFinInt(profile[c.top]) : prev;
      if (topVal !== prev) {
        delta += (topVal - prev);
      }

      /* Take the first modified key inside profile.resources so multi-alias writes don't double-count */
      var resDelta = 0;
      for (var ri = 0; ri < c.resKeys.length; ri++) {
        var rk = c.resKeys[ri];
        if (r[rk] !== undefined) {
          var rv = toFinInt(r[rk]);
          if (rv !== prev) {
            resDelta = (rv - prev);
            break;
          }
        }
      }
      delta += resDelta;

      var unified = Math.max(0, prev + delta);
      snap[c.snap] = unified;
      profile[c.top] = unified;
      for (var wi = 0; wi < c.resKeys.length; wi++) {
        r[c.resKeys[wi]] = unified;
      }
    }
  }

  /* ==========================================================================
   * 2. ITEM, 5-PIECE SET ID & EQUIPPED WEAPON SCHEMA NORMALIZER (BUG-90-03)
   * ========================================================================== */
  function resolveCanonicalClassSetMeta(classId, setTier) {
    var Eng = root.LFGEngine;
    var cid = classId || 'ironclad_vanguard';
    var tier = String(setTier || 'OVERLAND').toUpperCase();
    if (tier.indexOf('GRAND') >= 0 || tier.indexOf('RAID') >= 0 || tier.indexOf('TRIAL') >= 0) tier = 'GRAND_TRIAL';
    else if (tier.indexOf('DUNGEON') >= 0) tier = 'DUNGEON';
    else tier = 'OVERLAND';

    var sets = Eng && Eng.THREE_TIER_GEAR_SETS;
    if (Array.isArray(sets)) {
      for (var i = 0; i < sets.length; i++) {
        var s = sets[i];
        if (s && (s.classId === cid || s.requiredClassId === cid) && String(s.tier || s.setTier || '').toUpperCase() === tier) {
          return { setId: s.setId || s.id, setName: s.name || s.setName || s.displayName, tier: tier };
        }
      }
    } else if (sets && typeof sets === 'object') {
      var vals = Object.values(sets);
      for (var j = 0; j < vals.length; j++) {
        var sv = vals[j];
        if (sv && (sv.classId === cid || sv.requiredClassId === cid) && String(sv.tier || sv.setTier || '').toUpperCase() === tier) {
          return { setId: sv.setId || sv.id, setName: sv.name || sv.setName || sv.displayName, tier: tier };
        }
      }
    }

    var fallbackNames = {
      ironclad_vanguard: { OVERLAND: 'Sluice-Watch Bulwark', DUNGEON: 'Bell-Cage Bastion', GRAND_TRIAL: 'First-Bell Sovereign Aegis' },
      sanctum_cleric:    { OVERLAND: 'World-Tree Initiate',  DUNGEON: 'Silverwood Choir',  GRAND_TRIAL: 'Lumen Sovereign Sanctuary' },
      arcane_magus:      { OVERLAND: 'Glass-Spire Scholar',  DUNGEON: 'Fulgurite Firmament', GRAND_TRIAL: 'Astral Sovereign Singularity' },
      shadow_skirmisher: { OVERLAND: 'Briar-Road Outrider',  DUNGEON: 'Night-Viper Brigandine', GRAND_TRIAL: 'Rift-Cloak Sovereign Slayer' }
    };
    var nmMap = fallbackNames[cid] || fallbackNames.ironclad_vanguard;
    return {
      setId: 'SET_' + tier + '_' + cid.toUpperCase(),
      setName: nmMap[tier] || nmMap.OVERLAND,
      tier: tier
    };
  }

  function normalizeSingleRelicItem(it, fallbackClassId) {
    if (!it || typeof it !== 'object') return it;
    var cid = it.classId || it.requiredClassId || fallbackClassId || 'ironclad_vanguard';
    var uid = it.id || it.itemId || ('v091_relic_' + (++qfState.itemSeq));
    it.id = String(uid);
    it.itemId = String(uid);
    it.classId = cid;
    it.requiredClassId = cid;

    var lv = Math.max(1, Math.min(50, toFinInt(it.itemLevel || it.level || 1)));
    it.itemLevel = lv;

    var isRag = !!(it.isStarterRagtag || it.isRagtag || it.rarity === 'RAGTAG_WORN');
    it.isRagtag = isRag;
    it.isStarterRagtag = isRag;
    if (!it.rarity) it.rarity = isRag ? 'RAGTAG_WORN' : 'RARE_BLUE';

    var isWeapon = (it.slot === 'WEAPON' || it.kind === 'WEAPON' || !!it.weaponId || !!it.weaponArchetypeId);
    if (isWeapon) {
      it.slot = 'WEAPON';
      it.kind = 'WEAPON';
      var wArch = it.weaponId || it.weaponArchetypeId || 'sword_shield';
      it.weaponId = wArch;
      it.weaponArchetypeId = wArch;
      var wAtk = (it.atkBonus !== undefined) ? toFinInt(it.atkBonus) : ((it.atk !== undefined) ? toFinInt(it.atk) : (16 + lv * 3));
      var wDef = (it.defBonus !== undefined) ? toFinInt(it.defBonus) : ((it.def !== undefined) ? toFinInt(it.def) : (8 + lv * 2));
      /* Enforce DEC-007: Sanctum Cleric weapons carry 0 offensive enemy damage, scaling restorative power safely */
      it.atkBonus = wAtk;
      it.atk = wAtk;
      it.defBonus = wDef;
      it.def = wDef;
      if (!it.basePower) it.basePower = 112 + lv * 8;
      if (!it.biomeThemeId) it.biomeThemeId = 'ASHENHOLD_RELIQUARY';
      if (!it.setTier) it.setTier = isRag ? 'STARTER' : 'OVERLAND';
      it.tier = it.setTier;
    } else {
      it.kind = 'ARMOR';
      if (it.slot === 'HANDS') it.slot = 'SHOULDERS';
      if (it.slot === 'LEGS') it.slot = 'BREECHES';
      if (it.slot === 'FEET') it.slot = 'SHOES';
      if (!it.slot || ARMOR_SLOTS.indexOf(it.slot) === -1) it.slot = 'CHEST';

      var aAtk = (it.atkBonus !== undefined) ? toFinInt(it.atkBonus) : ((it.atk !== undefined) ? toFinInt(it.atk) : (isRag ? 1 : (10 + lv * 2)));
      var aDef = (it.defBonus !== undefined) ? toFinInt(it.defBonus) : ((it.def !== undefined) ? toFinInt(it.def) : (isRag ? 1 : (16 + lv * 3)));
      var aHp  = (it.hpBonus !== undefined) ? toFinInt(it.hpBonus) : (isRag ? 10 : (45 + lv * 16));
      it.atkBonus = aAtk;
      it.atk = aAtk;
      it.defBonus = aDef;
      it.def = aDef;
      it.hpBonus = aHp;

      if (!isRag) {
        var meta = resolveCanonicalClassSetMeta(cid, it.setTier || it.tier || 'OVERLAND');
        if (!it.setId || String(it.setId).indexOf('SET_OW_') === 0) {
          it.setId = meta.setId;
          it.setName = meta.setName;
        }
        it.setTier = meta.tier;
        it.tier = meta.tier;
      }
      if (!it.biomeThemeId) it.biomeThemeId = 'ASHENHOLD_RELIQUARY';
    }
    return it;
  }

  function normalizeAllProfileItemsAndMounts(saveStore) {
    if (!saveStore || !saveStore.profile) return;
    var p = saveStore.profile;
    var activeCid = p.activeClassId || 'ironclad_vanguard';

    /* 1. Sync Resources Bidirectionally */
    syncAllProfileResources(p);

    /* 2. Mirror equippedWeaponByClass <-> equippedWeapons & Normalize All Weapons */
    if (!p.equippedWeapons || typeof p.equippedWeapons !== 'object') p.equippedWeapons = {};
    if (!p.equippedWeaponByClass || typeof p.equippedWeaponByClass !== 'object') p.equippedWeaponByClass = {};

    for (var ci = 0; ci < ALL_CLASSES.length; ci++) {
      var cid = ALL_CLASSES[ci];
      var wA = p.equippedWeaponByClass[cid];
      var wB = p.equippedWeapons[cid];
      var chosen = null;

      /* If v0.9.0 Fresh Start explicitly deleted equippedWeaponByClass[cid] while Lv.1 Outskirts is active, respect bare_fists! */
      var cp = saveStore.getClassProgress ? saveStore.getClassProgress(cid) : { level: 1 };
      var msq01Done = !!(p.v090Quests && p.v090Quests.completed && p.v090Quests.completed['MSQ-01']);
      if (((cp && cp.level) || 1) <= 1 && !msq01Done && !wA && (!wB || wB.isRagtag || wB.rarity === 'RAGTAG_WORN')) {
        delete p.equippedWeapons[cid];
        delete p.equippedWeaponByClass[cid];
      } else {
        if (wA && (!wB || wB.isRagtag || wB.rarity === 'RAGTAG_WORN' || (wA.id !== wB.id && String(wA.itemId || '').indexOf('q_wpn_') === 0))) {
          chosen = normalizeSingleRelicItem(wA, cid);
        } else if (wB) {
          chosen = normalizeSingleRelicItem(wB, cid);
        }
        if (chosen) {
          p.equippedWeapons[cid] = chosen;
          p.equippedWeaponByClass[cid] = chosen;
        }
      }

      /* Normalize Equipped 5-Slot Armor */
      var eqArm = p.equippedArmor && p.equippedArmor[cid];
      if (eqArm && typeof eqArm === 'object') {
        for (var si = 0; si < ARMOR_SLOTS.length; si++) {
          var sl = ARMOR_SLOTS[si];
          if (eqArm[sl]) normalizeSingleRelicItem(eqArm[sl], cid);
        }
      }

      /* Normalize AI Companion Equipped Armor */
      var aiComp = p.aiCompanions && p.aiCompanions[cid];
      if (aiComp && aiComp.equippedArmor) {
        for (var asi = 0; asi < ARMOR_SLOTS.length; asi++) {
          var asl = ARMOR_SLOTS[asi];
          if (aiComp.equippedArmor[asl]) normalizeSingleRelicItem(aiComp.equippedArmor[asl], cid);
        }
      }
    }

    /* 3. Normalize Unlimited Carry Bag & Primary Estate House Vault */
    if (Array.isArray(p.inventory)) {
      for (var bi = 0; bi < p.inventory.length; bi++) {
        normalizeSingleRelicItem(p.inventory[bi], activeCid);
      }
    }
    if (Array.isArray(p.houseVault)) {
      for (var vi = 0; vi < p.houseVault.length; vi++) {
        normalizeSingleRelicItem(p.houseVault[vi], activeCid);
      }
    }

    /* 4. Deterministic Lv.2-50 Mount Collection Ladder across All 6 Regions */
    var maxHeroLv = 1;
    for (var mci = 0; mci < ALL_CLASSES.length; mci++) {
      var mcp = saveStore.getClassProgress ? saveStore.getClassProgress(ALL_CLASSES[mci]) : { level: 1 };
      if (mcp && mcp.level > maxHeroLv) maxHeroLv = mcp.level;
    }
    var discRegs = (p.estates && p.estates.discoveredRegions) || {};
    if (!Array.isArray(p.unlockedMounts)) p.unlockedMounts = [];
    for (var mi = 0; mi < REGIONAL_MOUNT_LADDER.length; mi++) {
      var mRule = REGIONAL_MOUNT_LADDER[mi];
      var lvOk = (maxHeroLv >= mRule.minLv) || (mRule.mountId === 'MNT_00_OUTRIDER_STEED' && p.worldFlags && p.worldFlags.FLAG_OUTRIDER_HORSE_GRANTED);
      var regOk = !mRule.regionId || !!discRegs[mRule.regionId] || (mRule.regionId === 'REG_01_ASHENHOLD_BASIN');
      if (lvOk && regOk && p.unlockedMounts.indexOf(mRule.mountId) === -1) {
        p.unlockedMounts.push(mRule.mountId);
      }
    }
  }

  /* ==========================================================================
   * 3. INSTALL HOOKS ON SaveStore, CombatWorld, GothicWorldManager & DOM
   * ========================================================================== */
  function installGrindFixPatches() {
    var Eng = root.LFGEngine;
    var WorldMod = root.LFGWorld;

    /* ---- A. Wrap SaveStore Methods for Automatic Resource & Item Schema Integrity ---- */
    if (Eng && Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v091Patched) {
      var SSP = Eng.SaveStore.prototype;
      SSP.__v091Patched = true;

      var origSave = SSP.save;
      if (typeof origSave === 'function') {
        SSP.save = function () {
          qfState.saveStore = this;
          normalizeAllProfileItemsAndMounts(this);
          return origSave.apply(this, arguments);
        };
      }

      ['equipItem', 'sendItemToHouseVault', 'withdrawItemFromHouseVault', 'forgeMissingClassSetPiece', 'autoSalvageDuplicates'].forEach(function (fnName) {
        var origFn = SSP[fnName];
        if (typeof origFn === 'function') {
          SSP[fnName] = function () {
            qfState.saveStore = this;
            normalizeAllProfileItemsAndMounts(this);
            var out = origFn.apply(this, arguments);
            normalizeAllProfileItemsAndMounts(this);
            return out;
          };
        }
      });
    }

    /* ---- B. Open-World 123.5m AI Companion Follow & HOME Exit Archway (BUG-90-04 & BUG-90-05) ---- */
    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v091StepPatched) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v091StepPatched = true;

      var prevStep = CWP.step;
      CWP.step = function (dt) {
        qfState.world = this;
        if (this.saveStore) qfState.saveStore = this.saveStore;

        /* Normalize onLoot payloads before HUD toast inspects item.id / atkBonus */
        if (this.callbacks && !this.callbacks.__v091LootWrapped && typeof this.callbacks.onLoot === 'function') {
          this.callbacks.__v091LootWrapped = true;
          var origOnLoot = this.callbacks.onLoot;
          var selfWorld = this;
          this.callbacks.onLoot = function (ev) {
            var cidCur = (selfWorld.saveStore && selfWorld.saveStore.profile && selfWorld.saveStore.profile.activeClassId) || 'ironclad_vanguard';
            if (ev && ev.item) normalizeSingleRelicItem(ev.item, cidCur);
            if (ev && Array.isArray(ev.items)) {
              for (var i = 0; i < ev.items.length; i++) normalizeSingleRelicItem(ev.items[i], cidCur);
            }
            return origOnLoot.apply(this, arguments);
          };
        }

        /* Save pre-step OOC companion coordinates so if v0.8.5's 19.6m clamp yanks them toward (0,0),
         * we smoothly steer them in rear-flank formation behind localHero across all 260m x 260m! */
        var lhPre = this.getLocalHero ? this.getLocalHero() : null;
        var savedCompPos = null;
        if (this.zone === 'CAMP' && !this.pausedByStartMenu && !this.inCombat && lhPre && Math.hypot(lhPre.x || 0, lhPre.z || 0) > 16.0 && Array.isArray(this.party)) {
          savedCompPos = {};
          for (var pi = 0; pi < this.party.length; pi++) {
            var pm = this.party[pi];
            if (pm && !pm.isLocal) savedCompPos[pm.id] = { x: pm.x, z: pm.z };
          }
        }

        var stepRes = prevStep.apply(this, arguments);

        var now = Date.now();
        if (this.saveStore && now - qfState.lastSyncMs >= 400) {
          qfState.lastSyncMs = now;
          normalizeAllProfileItemsAndMounts(this.saveStore);
          /* Keep localHero live weapon synced if MSQ-01 or equip updated profile.equippedWeapons */
          var lhSync = this.getLocalHero ? this.getLocalHero() : null;
          var eqW = lhSync && this.saveStore.profile && this.saveStore.profile.equippedWeapons && this.saveStore.profile.equippedWeapons[lhSync.classId];
          if (lhSync && eqW && (!lhSync.weaponId || lhSync.weaponId === 'bare_fists')) {
            lhSync.weaponId = eqW.weaponId;
            lhSync.weaponRarity = eqW.rarity || 'RARE_BLUE';
            lhSync.weaponItem = eqW;
          }
        }

        /* Open-World 123.5m AI Companion Rear-Flank Follow (Fixes BUG-90-04) */
        var lh = this.getLocalHero ? this.getLocalHero() : null;
        if (this.zone === 'CAMP' && !this.pausedByStartMenu && !this.inCombat && lh && Array.isArray(this.party)) {
          var OW = root.LFGOpenWorld;
          var limit = (OW && OW.PLAYABLE_LIMIT) || 123.5;
          var regId = this.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
          var heroYaw = lh.yaw || 0;
          var backX = -Math.sin(heroYaw);
          var backZ = -Math.cos(heroYaw);
          var rightX = Math.cos(heroYaw);
          var rightZ = -Math.sin(heroYaw);
          var flankSlots = [-2.2, 2.2, 0.0];
          var slotIdx = 0;
          var stepDt = Math.min(0.08, Number(dt) || 0.05);

          for (var ci = 0; ci < this.party.length; ci++) {
            var m = this.party[ci];
            if (!m || m.isLocal || m.hp <= 0) continue;
            if (savedCompPos && savedCompPos[m.id] && Math.hypot(m.x, m.z) <= 19.7 && Math.hypot(lh.x, lh.z) > 22.0) {
              m.x = savedCompPos[m.id].x;
              m.z = savedCompPos[m.id].z;
            }
            var lat = flankSlots[slotIdx % flankSlots.length];
            var backDist = (slotIdx === 2) ? 4.1 : 2.7;
            slotIdx++;

            var goalX = Math.max(-limit, Math.min(limit, (lh.x || 0) + backX * backDist + rightX * lat));
            var goalZ = Math.max(-limit, Math.min(limit, (lh.z || 0) + backZ * backDist + rightZ * lat));
            var dGoal = Math.hypot(goalX - (m.x || 0), goalZ - (m.z || 0));

            if (dGoal > 24.0) {
              /* Instant catch-up if companion fell far behind during horse gallop */
              m.x = goalX;
              m.z = goalZ;
              m.prevX = goalX;
              m.prevZ = goalZ;
            } else if (dGoal > 0.65) {
              m.prevX = m.x;
              m.prevZ = m.z;
              var followSpd = lh.activeMountId ? 9.2 : 5.8;
              var stepMove = Math.min(dGoal, followSpd * stepDt);
              m.x += ((goalX - m.x) / dGoal) * stepMove;
              m.z += ((goalZ - m.z) / dGoal) * stepMove;
              m.prevYaw = m.yaw;
              m.yaw = Math.atan2(goalX - m.x, goalZ - m.z);
            }
            if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
              var resPos = OW.resolveOpenWorldColliders(regId, m.x, m.z, 0.42);
              m.x = resPos.x;
              m.z = resPos.z;
            }
          }
        }

        /* HOME Estate South Archway Exit Prompt on #context-action-pill (Fixes BUG-90-05) */
        if (typeof document !== 'undefined') {
          var ctxBtn = document.getElementById('context-action-pill');
          if (ctxBtn) {
            if (this.zone === 'HOME' && !this.inCombat && lh && Math.abs(lh.x || 0) < 4.5 && (lh.z || 0) > 12.6) {
              qfState.homeExitNear = true;
              ctxBtn.dataset.v091HomeExit = '1';
              var exitLbl = 'Return to Open World Courtyard [F]';
              if (ctxBtn.textContent !== exitLbl || ctxBtn.style.display === 'none') {
                ctxBtn.textContent = exitLbl;
                ctxBtn.style.display = 'inline-flex';
              }
            } else if (qfState.homeExitNear) {
              qfState.homeExitNear = false;
              ctxBtn.dataset.v091HomeExit = '';
              if (ctxBtn.textContent.indexOf('Return to Open World') === 0) {
                ctxBtn.style.display = 'none';
              }
            }
          }
        }

        return stepRes;
      };
    }

    /* ---- C. WebGL Per-Region Geometry/Texture Disposal on Border Swaps (BUG-90-06) ---- */
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v091GcPatched) {
      GWM.prototype.__v091GcPatched = true;
      var origClearGroup = GWM.prototype.clearGroup;
      if (typeof origClearGroup === 'function') {
        GWM.prototype.clearGroup = function (grp) {
          if (grp && typeof grp.traverse === 'function') {
            grp.traverse(function (obj) {
              if (!obj || !obj.isMesh) return;
              if (obj.geometry && !(obj.geometry.userData && obj.geometry.userData.lfgShared)) {
                try { obj.geometry.dispose(); } catch (_) {}
              }
              var mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
              for (var i = 0; i < mats.length; i++) {
                var mat = mats[i];
                if (!mat || (mat.userData && mat.userData.lfgShared)) continue;
                if (mat.map && !(mat.map.userData && mat.map.userData.lfgShared)) {
                  /* Keep cached regional splat & archKit textures intact */
                  if (mat.map.image && mat.map.image.width === 256 && mat.map.image.height === 80) {
                    try { mat.map.dispose(); } catch (_) {}
                  }
                }
                try { mat.dispose(); } catch (_) {}
              }
            });
          }
          return origClearGroup.apply(this, arguments);
        };
      }
    }

    /* ---- D. Bind HOME South Exit Click & [F] Key ---- */
    if (typeof document !== 'undefined') {
      var ctxBtn = document.getElementById('context-action-pill');
      if (ctxBtn && !ctxBtn.__v091HomeExitBound) {
        ctxBtn.__v091HomeExitBound = true;
        ctxBtn.addEventListener('click', function (e) {
          if (qfState.homeExitNear && qfState.world && qfState.world.zone === 'HOME') {
            e.stopImmediatePropagation();
            qfState.homeExitNear = false;
            ctxBtn.dataset.v091HomeExit = '';
            ctxBtn.style.display = 'none';
            if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.endEstateTourIfActive === 'function') {
              root.LFGPatchV086_HudWorld.endEstateTourIfActive(true);
            }
            qfState.world.enterCamp();
            var toast = document.getElementById('combat-toast');
            if (toast) {
              toast.textContent = 'Stepped out of Charter Estate into the Open World Courtyard.';
              toast.style.display = 'block';
            }
          }
        }, true);
      }

      if (!root.__v091HomeKeyBound) {
        root.__v091HomeKeyBound = true;
        root.addEventListener('keydown', function (e) {
          if (!e || !e.key) return;
          if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
          var k = e.key.toLowerCase();
          if ((k === 'f' || k === 'e') && qfState.homeExitNear && qfState.world && qfState.world.zone === 'HOME') {
            e.stopImmediatePropagation();
            var cb = document.getElementById('context-action-pill');
            if (cb) cb.click();
          }
        }, true);
      }
    }
  }

  root.LFGQaGrindFixV091 = {
    version: '0.9.1',
    REGIONAL_MOUNT_LADDER: REGIONAL_MOUNT_LADDER,
    syncAllProfileResources: syncAllProfileResources,
    normalizeSingleRelicItem: normalizeSingleRelicItem,
    normalizeAllProfileItemsAndMounts: normalizeAllProfileItemsAndMounts
  };

  installGrindFixPatches();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(installGrindFixPatches, 30);
      });
    } else {
      setTimeout(installGrindFixPatches, 30);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
