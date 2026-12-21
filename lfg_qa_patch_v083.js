/* ============================================================================
 * LOOKING FOR GROUP (LFG) - QA HOTFIX PATCH v0.8.3 (BUG-82-01 .. BUG-82-08)
 * File: lfg_qa_patch_v083.js
 * Architecture: Crash-Safe Modular Overlay (DEC-105)
 * Runs automatically after lfg_engine.js (v3.3.0), lfg_models_pbr.js (v0.8.2),
 * lfg_world_render.js (v0.8.2), lfg_render_hud.js (v0.8.2), and
 * lfg_astral_crucible.js (v0.8.1 / Engine v3.4.0).
 *
 * Fixes All 8 Simulated Audit Bugs:
 * - BUG-82-01: Smart Missing-Slot Armor Forging (replaces hardcoded 'CHEST'
 *              override so HEAD/SHOULDERS/CHEST/BREECHES/SHOES fill 5/5 sets).
 * - BUG-82-02: Clean HOME Charter Estate entry/exit & Friendly Spar guard
 *              (clears stale telegraphs/zones, syncs AI companion lounge
 *              physics coords so Spar never snaps outside 19.2m wall, adds
 *              South Archway RETURN_COURTYARD Context Pill & 'Courtyard' btn).
 * - BUG-82-03: Fixes Double-Stacked 3D Overland Mount mesh & +0.68m hover,
 *              hides mount on Pregame 3D Turntable / in combat / in Dungeon,
 *              preserves HOME Stabled Mount Showcase, and auto-dismounts on
 *              Dungeon entry (DEC-049).
 * - BUG-82-04: Context Pill REST_HEARTH honors Rank 20+ Wayfarer's Stride
 *              4-charge Rested Vigor instead of downgrading to 3 charges.
 * - BUG-82-05: Safe off-class Primary House Vault withdrawal (forces
 *              equipNow = false when item.classId !== activeClassId).
 * - BUG-82-06: Modern Relic Inspector armor Sync iLv & Temper buttons show
 *              +DEF / +HP gains instead of misleading +0 ATK on Tank/Cleric.
 * - BUG-82-07: Aligns QA Starter Boost label to +950 XP and guards all
 *              profile.resources counters against undefined / NaN arithmetic.
 * - BUG-82-08: Enforces No-Build keep-out rings around HOME Primary Relic
 *              Armory Vault Chest (3.2, -5.2), Stabled Mount (6.8, 5.2),
 *              South Exit Gate (0, 17.8), and Spawn (0, 7.2) + nudges CAMP
 *              Gatekeeper Watcher 0.4m clear of Cathedral left buttress.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_QA_PATCH_V083_APPLIED__) return;

  var ARMOR_SLOTS = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
  var HOME_LOUNGE_SPOTS = {
    ironclad_vanguard: [-4.2, -3.6],
    sanctum_cleric: [4.2, -3.6],
    arcane_magus: [-5.4, 2.6],
    shadow_skirmisher: [5.4, 2.6]
  };
  var HOME_KEEP_OUT_ZONES = [
    { id: 'VAULT_CHEST', x: 3.2, z: -5.2, r: 1.55 },
    { id: 'STABLED_MOUNT', x: 6.8, z: 5.2, r: 1.45 },
    { id: 'SOUTH_COURTYARD_EXIT', x: 0.0, z: 17.8, r: 2.10 },
    { id: 'ESTATE_SPAWN_PAD', x: 0.0, z: 7.2, r: 1.40 }
  ];

  var liveRefs = {
    saveStore: null,
    world: null,
    worldMgr: null
  };

  /* ------------------------------------------------------------------------
   * HELPER: Sanitize all resource counters against undefined / NaN (BUG-82-07)
   * ------------------------------------------------------------------------ */
  function sanitizeProfileResources(profile) {
    if (!profile || typeof profile !== 'object') return;
    if (!profile.resources || typeof profile.resources !== 'object') {
      profile.resources = {};
    }
    var keys = [
      'bellIron', 'silverwood', 'cinderAsh', 'firstBellAmber', 'guildTallies',
      'ore', 'wood', 'flux', 'catalyst', 'stamps'
    ];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      if (profile.resources[k] === undefined && i >= 5) continue;
      var v = Number(profile.resources[k]);
      profile.resources[k] = Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
    }
  }

  /* ------------------------------------------------------------------------
   * HELPER: Detect item tier & find smart missing armor slot (BUG-82-01)
   * ------------------------------------------------------------------------ */
  function inferItemTier(it, Eng) {
    if (!it) return '';
    var raw = String(it.setTier || it.originTier || it.tier || '').toUpperCase();
    if (raw === 'OVERLAND' || raw === 'DUNGEON' || raw === 'GRAND_TRIAL') return raw;
    if (it.setId && Eng && Eng.THREE_TIER_GEAR_SETS && Eng.THREE_TIER_GEAR_SETS[it.setId]) {
      return String(Eng.THREE_TIER_GEAR_SETS[it.setId].tier || '').toUpperCase();
    }
    return '';
  }

  function isStarterOrRagtag(it) {
    if (!it) return true;
    if (it.isStarterRagtag) return true;
    var nm = String(it.name || '').toLowerCase();
    return it.rarity === 'COMMON' && (nm.indexOf('ragtag') !== -1 || !it.setId);
  }

  function resolveMissingArmorSlot(saveStore, classId, requestedTier, Eng) {
    var p = saveStore && saveStore.profile;
    if (!p) return 'CHEST';
    var cid = classId || p.activeClassId || 'ironclad_vanguard';
    var tier = String(requestedTier || 'DUNGEON').toUpperCase();
    var eqMap = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var bag = Array.isArray(p.inventory) ? p.inventory : [];
    var vault = Array.isArray(p.houseVault) ? p.houseVault : [];

    /* 1. Build set of armor slots already owned for (cid, tier) across Equipped + Bag + Vault */
    var ownedTierSlots = {};
    var s, i, it;
    for (i = 0; i < ARMOR_SLOTS.length; i++) {
      s = ARMOR_SLOTS[i];
      it = eqMap[s];
      if (it && !isStarterOrRagtag(it) && (inferItemTier(it, Eng) === tier || (!inferItemTier(it, Eng) && it.setId))) {
        ownedTierSlots[s] = true;
      }
    }
    var pools = [bag, vault];
    for (var pidx = 0; pidx < pools.length; pidx++) {
      var arr = pools[pidx];
      for (i = 0; i < arr.length; i++) {
        it = arr[i];
        if (!it || it.classId !== cid || ARMOR_SLOTS.indexOf(it.slot) === -1) continue;
        if (!isStarterOrRagtag(it) && inferItemTier(it, Eng) === tier) {
          ownedTierSlots[it.slot] = true;
        }
      }
    }

    /* 2. Priority A: Equipped slot still wearing Ragtag / empty AND missing in target tier */
    for (i = 0; i < ARMOR_SLOTS.length; i++) {
      s = ARMOR_SLOTS[i];
      if (!ownedTierSlots[s] && isStarterOrRagtag(eqMap[s])) {
        return s;
      }
    }

    /* 3. Priority B: First unowned slot in target tier (completes 5/5 set!) */
    for (i = 0; i < ARMOR_SLOTS.length; i++) {
      s = ARMOR_SLOTS[i];
      if (!ownedTierSlots[s]) {
        return s;
      }
    }

    /* 4. Priority C: Any remaining Ragtag slot on equipped armor */
    for (i = 0; i < ARMOR_SLOTS.length; i++) {
      s = ARMOR_SLOTS[i];
      if (isStarterOrRagtag(eqMap[s])) {
        return s;
      }
    }

    /* 5. Fallback when all 5/5 tier slots are already owned: upgrade lowest itemLevel slot */
    var weakestSlot = ARMOR_SLOTS[0];
    var weakestLv = 9999;
    for (i = 0; i < ARMOR_SLOTS.length; i++) {
      s = ARMOR_SLOTS[i];
      var eqIt = eqMap[s];
      var lv = eqIt ? Number(eqIt.itemLevel || 1) : 0;
      if (lv < weakestLv) {
        weakestLv = lv;
        weakestSlot = s;
      }
    }
    return weakestSlot;
  }

  /* ------------------------------------------------------------------------
   * HELPER: Nudge furniture outside HOME keep-out circles (BUG-82-08)
   * ------------------------------------------------------------------------ */
  function clampHomeKeepOutCoords(x, z) {
    var nx = Number(x) || 0;
    var nz = Number(z) || 0;
    for (var pass = 0; pass < 2; pass++) {
      for (var i = 0; i < HOME_KEEP_OUT_ZONES.length; i++) {
        var kz = HOME_KEEP_OUT_ZONES[i];
        var dx = nx - kz.x;
        var dz = nz - kz.z;
        var dist = Math.hypot(dx, dz);
        if (dist < kz.r) {
          var ux = dist > 0.001 ? (dx / dist) : 0.0;
          var uz = dist > 0.001 ? (dz / dist) : 1.0;
          var pushR = kz.r + 0.15;
          nx = Math.round((kz.x + ux * pushR) * 4) / 4;
          nz = Math.round((kz.z + uz * pushR) * 4) / 4;
        }
      }
    }
    var rad = Math.hypot(nx, nz);
    if (rad > 18.2) {
      var scale = 18.2 / rad;
      nx = Math.round(nx * scale * 4) / 4;
      nz = Math.round(nz * scale * 4) / 4;
    }
    return { x: nx, z: nz };
  }

  /* ------------------------------------------------------------------------
   * HELPER: Sync HOME physics state for party & clear hazards (BUG-82-02)
   * ------------------------------------------------------------------------ */
  function syncHomeEstatePartyPhysics(world, clearHazards) {
    if (!world || world.zone !== 'HOME') return;
    if (clearHazards) {
      if (Array.isArray(world.telegraphs)) world.telegraphs.length = 0;
      if (Array.isArray(world.groundZones)) world.groundZones.length = 0;
    }
    var party = Array.isArray(world.party) ? world.party : [];
    for (var i = 0; i < party.length; i++) {
      var p = party[i];
      if (!p) continue;
      if (p.isLocal) {
        p.vx = 0;
        p.vz = 0;
        if (Math.hypot(p.x || 0, p.z || 0) > 18.4) {
          p.x = 0;
          p.z = 7.2;
        }
        p.prevX = p.x;
        p.prevZ = p.z;
      } else {
        var sp = HOME_LOUNGE_SPOTS[p.classId] || [3.5, 3.5];
        p.x = sp[0];
        p.z = sp[1];
        p.prevX = sp[0];
        p.prevZ = sp[1];
        p.vx = 0;
        p.vz = 0;
      }
    }
  }

  /* ------------------------------------------------------------------------
   * CORE ENGINE, MODELS & WORLD PROTOTYPE PATCHES
   * ------------------------------------------------------------------------ */
  function applyPrototypePatches() {
    var Eng = root.LFGEngine;
    if (!Eng) return false;
    if (root.__LFG_QA_PATCH_V083_APPLIED__) return true;
    root.__LFG_QA_PATCH_V083_APPLIED__ = true;

    /* 1. SaveStore Patches: BUG-82-01, BUG-82-05, BUG-82-06, BUG-82-07 */
    if (Eng.SaveStore && Eng.SaveStore.prototype) {
      var SP = Eng.SaveStore.prototype;

      var origSave = SP.save;
      if (typeof origSave === 'function') {
        SP.save = function () {
          liveRefs.saveStore = this;
          sanitizeProfileResources(this.profile);
          return origSave.apply(this, arguments);
        };
      }

      var origForge = SP.forgeMissingClassSetPiece;
      if (typeof origForge === 'function') {
        SP.forgeMissingClassSetPiece = function (classId, preferredSlotOrWpn, inCombat, cityId, tier) {
          liveRefs.saveStore = this;
          sanitizeProfileResources(this.profile);
          var slotArg = preferredSlotOrWpn;
          if (slotArg === 'CHEST' || !slotArg) {
            slotArg = resolveMissingArmorSlot(this, classId, tier, Eng);
          }
          return origForge.call(this, classId, slotArg, inCombat, cityId, tier);
        };
      }

      var origWithdraw = SP.withdrawItemFromHouseVault;
      if (typeof origWithdraw === 'function') {
        SP.withdrawItemFromHouseVault = function (itemId, equipNow, inCombat) {
          liveRefs.saveStore = this;
          var safeEquip = !!equipNow;
          if (safeEquip && this.profile && Array.isArray(this.profile.houseVault)) {
            for (var i = 0; i < this.profile.houseVault.length; i++) {
              var it = this.profile.houseVault[i];
              if (it && it.id === itemId) {
                if (it.classId && it.classId !== this.profile.activeClassId) {
                  safeEquip = false;
                }
                break;
              }
            }
          }
          return origWithdraw.call(this, itemId, safeEquip, inCombat);
        };
      }

      var origPreview = SP.previewRelicUpgrade;
      if (typeof origPreview === 'function') {
        SP.previewRelicUpgrade = function (itemId, targetLv) {
          liveRefs.saveStore = this;
          var res = origPreview.apply(this, arguments);
          var found = null;
          var p = this.profile;
          if (p) {
            var cid = p.activeClassId;
            if (p.equippedWeapons && p.equippedWeapons[cid] && p.equippedWeapons[cid].id === itemId) {
              found = p.equippedWeapons[cid];
            }
            if (!found && p.equippedArmor && p.equippedArmor[cid]) {
              for (var s = 0; s < ARMOR_SLOTS.length; s++) {
                var a = p.equippedArmor[cid][ARMOR_SLOTS[s]];
                if (a && a.id === itemId) { found = a; break; }
              }
            }
            if (!found && Array.isArray(p.inventory)) {
              for (var j = 0; j < p.inventory.length; j++) {
                if (p.inventory[j] && p.inventory[j].id === itemId) { found = p.inventory[j]; break; }
              }
            }
            if (!found && Array.isArray(p.houseVault)) {
              for (var k = 0; k < p.houseVault.length; k++) {
                if (p.houseVault[k] && p.houseVault[k].id === itemId) { found = p.houseVault[k]; break; }
              }
            }
          }
          this._v083LastPreviewItem = found;
          this._v083LastPreviewData = res;
          return res;
        };
      }
    }

    /* 2. CombatWorld Patches: BUG-82-02, BUG-82-03 (Dungeon Dismount), BUG-82-08 */
    if (Eng.CombatWorld && Eng.CombatWorld.prototype) {
      var WP = Eng.CombatWorld.prototype;

      var origStep = WP.step;
      if (typeof origStep === 'function') {
        WP.step = function (dt) {
          liveRefs.world = this;
          if (this.saveStore) {
            liveRefs.saveStore = this.saveStore;
            if (!this._v083ResourcesSanitized) {
              sanitizeProfileResources(this.saveStore.profile);
              this._v083ResourcesSanitized = true;
            }
          }
          if (this._v083PrevZone !== this.zone) {
            if (this.zone === 'HOME') {
              syncHomeEstatePartyPhysics(this, true);
            }
            this._v083PrevZone = this.zone;
          }
          return origStep.apply(this, arguments);
        };
      }

      var origEnterDungeon = WP.enterDungeon;
      if (typeof origEnterDungeon === 'function') {
        WP.enterDungeon = function () {
          liveRefs.world = this;
          if (this.saveStore && this.saveStore.profile && this.saveStore.profile.activeMountId) {
            this.saveStore.profile.activeMountId = null;
          }
          return origEnterDungeon.apply(this, arguments);
        };
      }

      var origSpar = WP.startFriendlySpar;
      if (typeof origSpar === 'function') {
        WP.startFriendlySpar = function () {
          liveRefs.world = this;
          if (this.zone === 'HOME') {
            syncHomeEstatePartyPhysics(this, true);
          }
          return origSpar.apply(this, arguments);
        };
      }

      var origCtx = WP.getNearestContextInteractable;
      if (typeof origCtx === 'function') {
        WP.getNearestContextInteractable = function () {
          liveRefs.world = this;
          var baseAct = origCtx.apply(this, arguments);
          if (baseAct) return baseAct;
          if (this.zone === 'HOME' && !this.inCombat) {
            var h = this.getLocalHero ? this.getLocalHero() : null;
            if (h && Math.hypot((h.x || 0) - 0.0, (h.z || 0) - 17.6) <= 3.1) {
              return {
                id: 'RETURN_COURTYARD',
                label: 'Return to Ashenhold Courtyard [F]',
                x: 0.0,
                z: 17.6
              };
            }
          }
          return null;
        };
      }

      var origPlaceFurn = WP.placeFurnitureInZone;
      if (typeof origPlaceFurn === 'function') {
        WP.placeFurnitureInZone = function (furnId, x, z, rotY) {
          liveRefs.world = this;
          if (this.zone === 'HOME') {
            var safe = clampHomeKeepOutCoords(x, z);
            return origPlaceFurn.call(this, furnId, safe.x, safe.z, rotY);
          }
          return origPlaceFurn.apply(this, arguments);
        };
      }

      var origMoveFurn = WP.movePlacedFurniture;
      if (typeof origMoveFurn === 'function') {
        WP.movePlacedFurniture = function (placedId, x, z, rotY) {
          liveRefs.world = this;
          if (this.zone === 'HOME') {
            var safe = clampHomeKeepOutCoords(x, z);
            return origMoveFurn.call(this, placedId, safe.x, safe.z, rotY);
          }
          return origMoveFurn.apply(this, arguments);
        };
      }
    }

    /* 3. LFGModels Patch: BUG-82-03 (Single Grounded Animated Mount, No Duplicate Hover) */
    var Models = root.LFGModels;
    if (Models && typeof Models.animateHero === 'function') {
      var origAnimateHero = Models.animateHero;
      Models.animateHero = function (mesh, entity, dt, elapsed) {
        if (mesh) {
          /* Suppress duplicate unanimated entityGroup mount sibling spawned by syncAndRender */
          if (mesh.parent && Array.isArray(mesh.parent.children)) {
            var sibs = mesh.parent.children;
            for (var i = 0; i < sibs.length; i++) {
              var ch = sibs[i];
              if (ch && ch !== mesh && ch.userData && ch.userData.mountId && !ch.userData.joints) {
                ch.visible = false;
              }
            }
          }
          /* Ground hero + internal animated mountRig at y = 0 instead of +0.68m mid-air offset */
          if (mesh.position && Math.abs(mesh.position.y - 0.68) < 0.002) {
            mesh.position.y = 0;
          }
        }

        var pregameEl = typeof document !== 'undefined' ? document.getElementById('pregame-overlay') : null;
        var pregameOpen = !!(pregameEl && pregameEl.classList && pregameEl.classList.contains('active'));
        var w = liveRefs.world;
        var allowMount = !!(
          entity &&
          entity.isLocal &&
          !pregameOpen &&
          (!w || (!w.inCombat && (w.zone === 'CAMP' || w.zone === 'HOME')))
        );

        /* Keep top-right zone button reading 'Courtyard' while inside HOME (BUG-82-02) */
        if (entity && entity.isLocal && w && w.zone === 'HOME' && typeof document !== 'undefined') {
          var dBtn = document.getElementById('dungeon-toggle-btn');
          if (dBtn && dBtn.textContent !== 'Courtyard') {
            dBtn.textContent = 'Courtyard';
          }
        }

        var ud = mesh && mesh.userData;
        if (ud && ud.mountRig) {
          if (!allowMount) {
            var savedMount = ud.mountRig;
            savedMount.visible = false;
            ud.mountRig = null;
            try {
              return origAnimateHero.call(this, mesh, entity, dt, elapsed);
            } finally {
              ud.mountRig = savedMount;
            }
          } else {
            ud.mountRig.visible = true;
          }
        }
        return origAnimateHero.call(this, mesh, entity, dt, elapsed);
      };
    }

    /* 4. LFGWorld Patch: BUG-82-08 (CAMP Watcher Buttress Clearance) & BUG-82-02 */
    var WorldMod = root.LFGWorld;
    if (WorldMod && WorldMod.WorldSceneManager && WorldMod.WorldSceneManager.prototype) {
      var WMP = WorldMod.WorldSceneManager.prototype;
      var origRebuild = WMP.rebuildZone;
      if (typeof origRebuild === 'function') {
        WMP.rebuildZone = function (zoneType) {
          liveRefs.worldMgr = this;
          var out = origRebuild.apply(this, arguments);
          if (zoneType === 'HOME' && liveRefs.world) {
            syncHomeEstatePartyPhysics(liveRefs.world, true);
          }
          if (zoneType === 'CAMP') {
            /* Nudge Gatekeeper Watcher 0.40m south-west clear of Cathedral left buttress */
            if (this.zoneGroup && Array.isArray(this.zoneGroup.children)) {
              this.zoneGroup.traverse(function (obj) {
                if (obj && obj.position && Math.abs(obj.position.x - (-3.3)) < 0.15 && Math.abs(obj.position.z - (-10.75)) < 0.15) {
                  obj.position.x = -3.55;
                  obj.position.z = -10.35;
                }
              });
            }
            var w = liveRefs.world;
            if (w && Array.isArray(w.colliders)) {
              for (var c = 0; c < w.colliders.length; c++) {
                var col = w.colliders[c];
                if (col && Math.abs((col.x || 0) - (-3.3)) < 0.2 && Math.abs((col.z || 0) - (-10.75)) < 0.2) {
                  col.x = -3.55;
                  col.z = -10.35;
                }
              }
            }
          }
          return out;
        };
      }
    }

    return true;
  }

  /* ------------------------------------------------------------------------
   * DOM & HUD PATCHES: Context Pill, Relic Inspector Armor Deltas & QA Boost
   * ------------------------------------------------------------------------ */
  function formatArmorDeltaLabel(it, targetNode) {
    if (!it || !targetNode) return null;
    var oldDef = Number(it.defBonus || 0);
    var oldHp = Number(it.hpBonus || 0);
    var oldAtk = Number(it.atkBonus || 0);

    var newDef = targetNode.newDef !== undefined ? Number(targetNode.newDef) : null;
    var newHp = targetNode.newHp !== undefined ? Number(targetNode.newHp) : null;
    var newAtk = targetNode.newAtk !== undefined ? Number(targetNode.newAtk) : oldAtk;

    /* Derive scaled DEF/HP preview accurately if engine preview only populated newAtk */
    if (newDef === null || newHp === null) {
      var ratio = 1.0;
      if (oldAtk > 0 && newAtk > oldAtk) {
        ratio = newAtk / oldAtk;
      } else if (targetNode.fromLv && targetNode.toLv && Number(targetNode.toLv) > Number(targetNode.fromLv)) {
        ratio = (1 + (Number(targetNode.toLv) - 1) * 0.085) / Math.max(1, (1 + (Number(targetNode.fromLv) - 1) * 0.085));
      } else if (targetNode.toRarity) {
        ratio = 1.18;
      }
      if (newDef === null) newDef = Math.max(oldDef + 1, Math.round(oldDef * ratio));
      if (newHp === null) newHp = oldHp > 0 ? Math.max(oldHp + 4, Math.round(oldHp * ratio)) : 0;
    }

    var dDef = Math.max(0, Math.round(newDef - oldDef));
    var dHp = Math.max(0, Math.round(newHp - oldHp));
    var dAtk = Math.max(0, Math.round(newAtk - oldAtk));

    var parts = [];
    if (dDef > 0) parts.push('+' + dDef + ' DEF');
    if (dHp > 0) parts.push('+' + dHp + ' HP');
    if (dAtk > 0 && it.classId !== 'sanctum_cleric') parts.push('+' + dAtk + ' ATK');
    if (!parts.length) parts.push('+1 DEF');
    return parts.join(', ');
  }

  function showHudToast(msg) {
    if (typeof document === 'undefined') return;
    var t = document.getElementById('toast-banner');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('active');
    clearTimeout(t._v083Timer);
    t._v083Timer = setTimeout(function () {
      t.classList.remove('active');
    }, 3400);
  }

  function applyDomPatches() {
    if (typeof document === 'undefined' || root.__LFG_QA_PATCH_V083_DOM__) return;
    var ctxBtn = document.getElementById('context-pill-btn');
    if (!ctxBtn) return;
    root.__LFG_QA_PATCH_V083_DOM__ = true;

    /* BUG-82-07: Align QA Starter Boost label & sanitize counters before click */
    var qaBtn = document.getElementById('qa-starter-boost-btn');
    if (qaBtn) {
      qaBtn.textContent = 'QA Boost (+950 XP & Starter Materials)';
      qaBtn.addEventListener('click', function () {
        if (liveRefs.saveStore && liveRefs.saveStore.profile) {
          sanitizeProfileResources(liveRefs.saveStore.profile);
        }
      }, true);
    }

    /* BUG-82-04 & BUG-82-02: Capture Context Pill clicks for REST_HEARTH & RETURN_COURTYARD */
    ctxBtn.addEventListener('click', function (ev) {
      var w = liveRefs.world;
      var s = liveRefs.saveStore;
      if (!w || typeof w.getNearestContextInteractable !== 'function') return;
      var act = w.getNearestContextInteractable();
      if (!act) return;

      if (act.id === 'REST_HEARTH' && s && s.profile) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var p = s.profile;
        var rank = Math.max(
          Number((p.astralCrucible && p.astralCrucible.rank) || 0),
          Number(p.astralRank || 0)
        );
        var maxCharges = rank >= 20 ? 4 : 3;
        if (typeof w.interactWithPlacedFurniture === 'function') {
          w.interactWithPlacedFurniture('HEARTH_VIGOR_BRAZIER');
        }
        p.restedVigorCharges = Math.max(Number(p.restedVigorCharges || 0), maxCharges);
        s.save();
        showHudToast(
          'Estate Hearth Rested Vigor: +25% Bonus XP active across your next ' +
          p.restedVigorCharges + ' Boss/Dungeon Clears!' +
          (rank >= 20 ? ' (Wayfarer\'s Stride)' : '')
        );
      } else if (act.id === 'RETURN_COURTYARD') {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var dBtn = document.getElementById('dungeon-toggle-btn');
        if (dBtn && w.zone === 'HOME') {
          dBtn.click();
          var h = w.getLocalHero ? w.getLocalHero() : null;
          if (h) {
            h.x = 0.0;
            h.z = 14.2;
            h.prevX = 0.0;
            h.prevZ = 14.2;
            h.vx = 0;
            h.vz = 0;
          }
          showHudToast('Returned to Ashenhold Sanctuary Courtyard.');
        }
      }
    }, true);

    /* Also bind keyboard F / E Context Interact for RETURN_COURTYARD in HOME */
    root.addEventListener('keydown', function (ev) {
      if (ev.repeat) return;
      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      var k = String(ev.key || '').toLowerCase();
      if (k === 'f' || k === 'e') {
        var w = liveRefs.world;
        if (w && w.zone === 'HOME' && !w.inCombat && w.getNearestContextInteractable) {
          var act = w.getNearestContextInteractable();
          if (act && (act.id === 'RETURN_COURTYARD' || act.id === 'REST_HEARTH')) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            ctxBtn.click();
          }
        }
      }
    }, true);

    /* BUG-82-06: Modern Relic Inspector Armor +DEF / +HP Upgrade Preview Observer */
    var inspHost = document.getElementById('gear-inspector-host');
    if (inspHost && typeof MutationObserver !== 'undefined') {
      var obs = new MutationObserver(function () {
        var s = liveRefs.saveStore;
        if (!s || !s._v083LastPreviewItem || !s._v083LastPreviewData) return;
        var it = s._v083LastPreviewItem;
        if (!it.slot || it.slot === 'WEAPON') return;
        var upg = s._v083LastPreviewData;

        var syncBtn = document.getElementById('insp-sync-btn');
        if (syncBtn && upg.sync && upg.sync.canSync) {
          var syncDelta = formatArmorDeltaLabel(it, upg.sync);
          var nextSyncTxt = 'Sync iLv ' + upg.sync.fromLv + ' -> ' + upg.sync.toLv +
            ' (' + syncDelta + ' | ' + upg.sync.costLabel + ')';
          if (syncBtn.textContent !== nextSyncTxt) syncBtn.textContent = nextSyncTxt;
        }

        var tempBtn = document.getElementById('insp-temper-btn');
        if (tempBtn && upg.temper && upg.temper.canTemper) {
          var tempDelta = formatArmorDeltaLabel(it, upg.temper);
          var nextTempTxt = 'Temper -> ' + String(upg.temper.toRarity || '').replace(/_/g, ' ') +
            ' (' + tempDelta + ' | ' + upg.temper.costLabel + ')';
          if (tempBtn.textContent !== nextTempTxt) tempBtn.textContent = nextTempTxt;
        }
      });
      obs.observe(inspHost, { childList: true, subtree: true });
    }
  }

  /* Boot safely whether loaded as ES module import or classic script tag */
  applyPrototypePatches();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        applyPrototypePatches();
        applyDomPatches();
      });
    } else {
      applyPrototypePatches();
      setTimeout(applyDomPatches, 0);
      applyDomPatches();
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
