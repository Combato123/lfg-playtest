/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.1 STEP 11A: 60 FPS SKINNED-MESH & SHADOW
 * DISTANCE LOD, SMOOTH 60 FPS ENEMY WALK & YAW INTERPOLATION, DOM DE-THRASH &
 * COMPLETE 1V1 FRIENDLY SPAR LIFECYCLE FIX (VIDEO FEEDBACK 10)
 * File: lfg_perf_spar_v100.js
 * Architecture: Crash-Safe Modular Overlay (PB-GAME-POLISH-001, DEC-007, DEC-070)
 *
 * Implements All Step 11A Directives:
 * 1. Massive WebGL & CPU Frame-Time De-Lag (Animation & Shadow Distance LOD):
 *    - Near Band (<= 28m or actively aggroed): Full 60 FPS Mixamo AnimationMixer
 *      + dynamic castShadow = true.
 *    - Mid Band (28m - 54m): Stepped at ~15 Hz (accumulated dt) with
 *      castShadow = false (cuts off-screen shadow-map skinning passes drastically).
 *    - Far Band (> 54m & peaceful): AnimationMixer paused (0 CPU bone-matrix
 *      cost!) and mesh hidden beyond 88m until player approaches.
 *    - Applies matching distance LOD to distant non-party Town/Roadside NPCs.
 *    - Caches Compass heading + Hero coordinates so #v090-compass-overlay skips
 *      redundant 20 Hz innerHTML rebuilds when camera & hero are stationary, and
 *      prevents hidden #party-frames DOM rebuilds.
 * 2. Silky-Smooth 60 FPS Enemy Walk Stride & Shortest-Angle Yaw Slerp:
 *    - Eliminates the 3rd-frame `eDisp / stepDt` velocity spike on 20 Hz physics
 *      ticks by driving Mixamo walk timeScale purely from damped physics speed
 *      (`Math.hypot(enemy.vx, enemy.vz)`), keeping leg stride steady at 1.0x!
 *    - Interpolates `mesh.rotation.y` smoothly at 60 FPS via shortest-angle
 *      damping instead of raw 20 Hz `em.rotation.y = en.yaw` snapping.
 * 3. Complete `1v1 Spar` Lifecycle & Hero-Switch Unblock (DEC-070, DEC-007):
 *    - Spawns the Friendly Spar Champion 3.4m directly in front of your hero's
 *      current open-world or Estate position (never stranded back at (0, -3.5)).
 *    - Mounts a prominent top-center `[End 1v1 Spar]` HUD button while sparring.
 *    - Auto-clears `isSparring` cleanly on `[End 1v1 Spar]`, walking >22m away,
 *      1 HP duel victory, zone transitions, Return to Title, or Hero Switching
 *      (`switchClassOutOfCombat`), preserving DEC-007 0.0-damage Cleric Triage!
 * 4. Front-Layer Toast Z-Index (`z-index: 35`) so notifications never hide
 *    behind `#gear-drawer` or modals.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_PERF_SPAR_V100_APPLIED__) return;
  root.__LFG_PERF_SPAR_V100_APPLIED__ = true;

  var s11a = {
    world: null,
    saveStore: null,
    lodNearMeters: 28.0,
    lodMidMeters: 54.0,
    lodHideMeters: 88.0,
    midStepIntervalSec: 0.066, /* ~15 Hz animation tick for mid-distance peaceful mobs */
    lastCompassKey: '',
    sparBannerEl: null,
    stats: {
      monstersFull60: 0,
      monstersMid15: 0,
      monstersCulled: 0
    }
  };

  function resolveWorld() {
    if (s11a.world) return s11a.world;
    var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
    var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
    var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    s11a.world = c1 || c2 || c3 || c4 || null;
    if (s11a.world && s11a.world.saveStore && !s11a.saveStore) {
      s11a.saveStore = s11a.world.saveStore;
    }
    return s11a.world;
  }

  function resolveSaveStore() {
    if (s11a.saveStore) return s11a.saveStore;
    var w = resolveWorld();
    if (w && w.saveStore) {
      s11a.saveStore = w.saveStore;
      return s11a.saveStore;
    }
    var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
    s11a.saveStore = s1 || null;
    return s11a.saveStore;
  }

  function showToast(msg) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  function shortestAngleDelta(fromRad, toRad) {
    var d = ((toRad - fromRad + Math.PI) % (Math.PI * 2));
    if (d < 0) d += Math.PI * 2;
    return d - Math.PI;
  }

  function shortestAngleLerp(fromRad, toRad, alpha) {
    if (!Number.isFinite(fromRad)) return Number(toRad) || 0;
    if (!Number.isFinite(toRad)) return fromRad;
    return fromRad + shortestAngleDelta(fromRad, toRad) * Math.max(0, Math.min(1, alpha));
  }

  function setRigShadowCasting(rigRoot, wantShadow) {
    if (!rigRoot || !rigRoot.userData) return;
    var flag = !!wantShadow;
    if (rigRoot.userData.__v110ShadowEnabled === flag) return;
    rigRoot.userData.__v110ShadowEnabled = flag;
    if (typeof rigRoot.traverse === 'function') {
      rigRoot.traverse(function (n) {
        if (n && (n.isMesh || n.isSkinnedMesh) && !(n.userData && n.userData.__lfgIgnoreBounds)) {
          n.castShadow = flag;
        }
      });
    }
  }

  /* ==========================================================================
   * 1. 60 FPS SMOOTH ENEMY WALK + YAW SLERP + DISTANCE ANIMATION/SHADOW LOD
   * ========================================================================== */
  function installMonsterAndNpcAnimationLod() {
    var Models = root.LFGModels;
    if (!Models || Models.__v110AnimLodPatched) return;
    Models.__v110AnimLodPatched = true;

    var prevAnimMonster = Models.animateMonster;
    var prevAnimHero = Models.animateHero;

    if (typeof prevAnimMonster === 'function') {
      Models.animateMonster = function (mesh, enemy, activeTelegraphs, clockTime, dt, camera) {
        if (!mesh || !enemy) return prevAnimMonster.apply(this, arguments);
        var ud = mesh.userData || (mesh.userData = {});
        var stepDt = Math.min(0.06, Math.max(0.001, Number(dt) || 0.016));
        var w = resolveWorld();
        var lh = (w && w.getLocalHero) ? w.getLocalHero() : null;

        var ex = Number.isFinite(enemy._renderX) ? enemy._renderX : (Number(enemy.x) || mesh.position.x || 0);
        var ez = Number.isFinite(enemy._renderZ) ? enemy._renderZ : (Number(enemy.z) || mesh.position.z || 0);
        var hx = lh ? (Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0)) : 0;
        var hz = lh ? (Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0)) : 0;
        var distHero = Math.hypot(ex - hx, ez - hz);

        var isUrgent = !!(
          enemy.__v090Aggroed ||
          enemy.isFriendlySparPartner ||
          enemy.__v100SparPartner ||
          (w && w.zone === 'DUNGEON') ||
          (w && (w.selectedUnitId === enemy.id || w.hardLockedEnemyId === enemy.id))
        );

        /* FAR BAND (> 54m & peaceful): Pause skeletal mixer & hide beyond 88m! */
        if (!isUrgent && distHero > s11a.lodMidMeters) {
          s11a.stats.monstersCulled++;
          setRigShadowCasting(mesh, false);
          mesh.visible = (distHero <= s11a.lodHideMeters);
          return;
        }
        if (!mesh.visible && enemy.hp > 0) mesh.visible = true;

        /* 1A. Smooth 60 FPS Enemy Yaw Interpolation (fixes raw 20 Hz em.rotation.y snapping!) */
        var targetYaw = Number.isFinite(enemy.yaw) ? enemy.yaw : mesh.rotation.y;
        if (!Number.isFinite(ud.__v110SmoothYaw) || Math.abs(shortestAngleDelta(ud.__v110SmoothYaw, targetYaw)) > 2.6) {
          ud.__v110SmoothYaw = Number.isFinite(enemy.prevYaw) ? enemy.prevYaw : targetYaw;
        } else {
          ud.__v110SmoothYaw = shortestAngleLerp(ud.__v110SmoothYaw, targetYaw, Math.min(1.0, stepDt * 13.5));
        }
        mesh.rotation.y = ud.__v110SmoothYaw;

        /* 1B. Lock __prevWorldX / __prevWorldZ BEFORE Phase 2 runs so Phase 2 NEVER computes
         * a 3rd-frame `eDisp = dStep / stepDt` 3x velocity spike on 20 Hz physics ticks! */
        var hasPhysicsVel = (enemy.vx !== undefined && enemy.vz !== undefined && Number.isFinite(enemy.vx) && Number.isFinite(enemy.vz));
        var truePhysSpd = hasPhysicsVel ? Math.hypot(enemy.vx, enemy.vz) : 0;
        if (hasPhysicsVel) {
          ud.__prevWorldX = ex;
          ud.__prevWorldZ = ez;
          if (!Number.isFinite(ud.__smoothSpd)) ud.__smoothSpd = truePhysSpd;
          else {
            var rate = truePhysSpd > ud.__smoothSpd ? 12.0 : 9.0;
            ud.__smoothSpd += (truePhysSpd - ud.__smoothSpd) * Math.min(1.0, stepDt * rate);
            if (ud.__smoothSpd < 0.06) ud.__smoothSpd = 0;
          }
        }

        /* MID BAND (28m - 54m & peaceful): Disable shadow casting & step mixer at ~15 Hz */
        if (!isUrgent && distHero > s11a.lodNearMeters) {
          s11a.stats.monstersMid15++;
          setRigShadowCasting(mesh, false);
          ud.__v110MidAccumDt = (ud.__v110MidAccumDt || 0) + stepDt;
          if (ud.__v110MidAccumDt < s11a.midStepIntervalSec) {
            return;
          }
          var batchedDt = Math.min(0.09, ud.__v110MidAccumDt);
          ud.__v110MidAccumDt = 0;
          var outMid = prevAnimMonster.call(this, mesh, enemy, activeTelegraphs, clockTime, batchedDt, camera);
          mesh.rotation.y = ud.__v110SmoothYaw;
          return outMid;
        }

        /* NEAR BAND (<= 28m or aggroed): Full 60 FPS animation + dynamic shadows! */
        s11a.stats.monstersFull60++;
        ud.__v110MidAccumDt = 0;
        setRigShadowCasting(mesh, distHero <= 24.0 || !!enemy.isBoss);
        var outNear = prevAnimMonster.apply(this, arguments);
        mesh.rotation.y = ud.__v110SmoothYaw;
        return outNear;
      };
    }

    /* 1C. Distance LOD for Non-Party Town & Roadside NPCs (skip off-screen NPC skeletal updates > 46m) */
    if (typeof prevAnimHero === 'function') {
      Models.animateHero = function (mesh, hero, clockTime, dt) {
        if (mesh && hero && !hero.isLocal) {
          var w = resolveWorld();
          var isPartyMember = !!(w && Array.isArray(w.party) && w.party.indexOf(hero) >= 0);
          if (!isPartyMember && w && w.zone === 'CAMP') {
            var lh = w.getLocalHero ? w.getLocalHero() : null;
            if (lh) {
              var dNpc = Math.hypot((hero.x || mesh.position.x || 0) - (lh.x || 0), (hero.z || mesh.position.z || 0) - (lh.z || 0));
              setRigShadowCasting(mesh, dNpc <= 22.0);
              if (dNpc > 46.0) {
                var udN = mesh.userData || (mesh.userData = {});
                udN.__v110NpcSkip = ((udN.__v110NpcSkip || 0) + 1) % 6;
                if (udN.__v110NpcSkip !== 0) return;
              }
            }
          }
        }
        return prevAnimHero.apply(this, arguments);
      };
    }
  }

  /* ==========================================================================
   * 2. COMPASS & HIDDEN DOM DE-THRASH + FRONT-LAYER TOAST Z-INDEX (35)
   * ========================================================================== */
  function installCompassAndDomDeThrash() {
    if (typeof document !== 'undefined' && document.head && !document.getElementById('lfg-v110-step11a-styles')) {
      var st = document.createElement('style');
      st.id = 'lfg-v110-step11a-styles';
      st.textContent = [
        /* Front-layer toast above Gear Drawer (18) & Modals (24) */
        'body #combat-toast { z-index: 35 !important; pointer-events: none !important; }',
        /* Floating 1v1 Spar Control Banner below Top-Center Target Crest */
        '#v100-end-spar-banner {',
        '  position: fixed; top: 118px; left: 50%; transform: translateX(-50%);',
        '  z-index: 16; display: none; align-items: center; gap: 8px;',
        '  background: linear-gradient(180deg, rgba(30,16,38,0.96), rgba(14,10,24,0.98));',
        '  border: 1.5px solid #facc15; border-radius: 12px; padding: 5px 12px;',
        '  box-shadow: 0 6px 20px rgba(0,0,0,0.85); pointer-events: auto;',
        '}',
        '#v100-end-spar-banner.active { display: inline-flex; }'
      ].join('\n');
      document.head.appendChild(st);
    }

    /* Skip redundant 20 Hz #v090-compass-overlay.innerHTML rebuilds when camera & hero haven't moved */
    var VC = root.LFGVfxCompass;
    if (VC && typeof VC.updateOpenWorldCompassAndMapGps === 'function' && !VC.__v110CompassMemoPatched) {
      VC.__v110CompassMemoPatched = true;
      var origUpdateCompass = VC.updateOpenWorldCompassAndMapGps;
      var lastForceMs = 0;
      VC.updateOpenWorldCompassAndMapGps = function () {
        var w = resolveWorld();
        var lh = w && w.getLocalHero ? w.getLocalHero() : null;
        var cam = VC.state && VC.state.camera;
        var mapModal = typeof document !== 'undefined' ? document.getElementById('v086-world-map-modal') : null;
        var mapOpen = !!(mapModal && mapModal.classList.contains('active'));
        var now = Date.now();

        if (lh && cam && cam.matrixWorld && !mapOpen && now - lastForceMs < 420) {
          var me = cam.matrixWorld.elements;
          var yawBucket = Math.round(Math.atan2(-me[8], me[10]) * 180);
          var xBucket = Math.round((lh.x || 0) * 2);
          var zBucket = Math.round((lh.z || 0) * 2);
          var key = (w.zone || '') + ':' + (w.currentRegionId || '') + ':' + yawBucket + ':' + xBucket + ':' + zBucket;
          if (key === s11a.lastCompassKey) return;
          s11a.lastCompassKey = key;
        } else {
          lastForceMs = now;
        }
        return origUpdateCompass.apply(this, arguments);
      };
    }

    /* Prevent hidden legacy #party-frames from parsing innerHTML 20 times/sec while #v100-clean-party-list is active */
    if (typeof document !== 'undefined') {
      var legacyPf = document.getElementById('party-frames');
      if (legacyPf && !legacyPf.__v110NoopGuarded) {
        legacyPf.__v110NoopGuarded = true;
        try {
          var protoDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
          if (protoDesc && protoDesc.set && protoDesc.get) {
            var lastBlockedLen = -1;
            Object.defineProperty(legacyPf, 'innerHTML', {
              configurable: true,
              get: function () { return protoDesc.get.call(this); },
              set: function (val) {
                if (document.getElementById('v100-clean-party-list')) {
                  if (lastBlockedLen !== 0) {
                    protoDesc.set.call(this, '');
                    lastBlockedLen = 0;
                  }
                  return;
                }
                lastBlockedLen = -1;
                protoDesc.set.call(this, val);
              }
            });
          }
        } catch (_) {}
      }
    }
  }

  /* ==========================================================================
   * 3. COMPLETE 1V1 FRIENDLY SPAR FIX + [END 1V1 SPAR] BANNER + HERO-SWITCH UNBLOCK
   * ========================================================================== */
  function ensureEndSparBannerDom() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (s11a.sparBannerEl) return s11a.sparBannerEl;
    var el = document.createElement('div');
    el.id = 'v100-end-spar-banner';
    el.innerHTML =
      '<span id="v100-spar-banner-lbl" style="font-size:10.5px;font-weight:800;color:#fde047;">&#9876; Friendly 1v1 Spar Active (Safe 1 HP Floor)</span>' +
      '<button type="button" id="v100-end-spar-btn" class="btn primary" style="padding:3px 10px;font-size:10px;background:linear-gradient(135deg,#991b1b,#dc2626);border-color:#fca5a5;">End 1v1 Spar</button>';
    document.body.appendChild(el);
    var btn = document.getElementById('v100-end-spar-btn');
    if (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var w = resolveWorld();
        if (w && typeof w.endFriendlySpar === 'function') {
          w.endFriendlySpar('Friendly 1v1 Spar concluded -- vitals restored!');
        }
      });
    }
    s11a.sparBannerEl = el;
    return el;
  }

  function endFriendlySparCleanly(world, reasonMsg) {
    if (!world) return false;
    var wasSparring = !!world.isSparring;
    world.isSparring = false;
    if (Array.isArray(world.enemies)) {
      world.enemies = world.enemies.filter(function (e) {
        return e && !e.isFriendlySparPartner && !e.__v100SparPartner;
      });
    }
    var anyHostile = Array.isArray(world.enemies) && world.enemies.some(function (e) {
      return e && e.hp > 0 && (!e.__v090Overland || e.__v090Aggroed);
    });
    world.inCombat = !!anyHostile;
    if (!anyHostile) {
      if (typeof world.clearHardLock === 'function') world.clearHardLock();
      world.selectedUnitId = null;
      var lh = world.getLocalHero ? world.getLocalHero() : null;
      if (lh && lh.maxHp > 0) {
        lh.hp = lh.maxHp;
        lh.resource = lh.maxResource || 100;
      }
    }
    var banner = ensureEndSparBannerDom();
    if (banner) banner.classList.remove('active');
    if (wasSparring && reasonMsg) showToast(reasonMsg);
    return wasSparring;
  }

  function installFriendlySparAndHeroSwitchFixes() {
    var Eng = root.LFGEngine;
    if (!Eng) return;

    /* 3A. Ensure SaveStore.switchClassOutOfCombat automatically ends any active Friendly Spar
     * instead of trapping the player out of switching heroes! */
    if (Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v110SparSwitchPatched) {
      var SSP = Eng.SaveStore.prototype;
      SSP.__v110SparSwitchPatched = true;
      if (typeof SSP.switchClassOutOfCombat === 'function') {
        var origSwitch = SSP.switchClassOutOfCombat;
        SSP.switchClassOutOfCombat = function (newClassId, inCombatFlag) {
          var w = resolveWorld();
          if (w && w.isSparring) {
            endFriendlySparCleanly(w, null);
            inCombatFlag = !!w.inCombat;
          }
          return origSwitch.call(this, newClassId, inCombatFlag);
        };
      }
    }

    /* 3B. Upgrade CombatWorld.prototype.startFriendlySpar & endFriendlySpar */
    if (Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v110SparWorldPatched) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v110SparWorldPatched = true;

      CWP.endFriendlySpar = function (reasonMsg) {
        return endFriendlySparCleanly(this, reasonMsg);
      };

      var origStartSpar = CWP.startFriendlySpar;
      CWP.startFriendlySpar = function () {
        /* Toggle off cleanly if already sparring! */
        if (this.isSparring) {
          endFriendlySparCleanly(this, 'Friendly 1v1 Spar ended.');
          return { ok: true, ended: true };
        }
        if (this.zone !== 'CAMP' && this.zone !== 'HOME') {
          showToast('Friendly 1v1 Sparring is available in City Courtyards, Open Roads & Estates!');
          return { ok: false, reason: 'Wrong zone' };
        }
        var realHostile = Array.isArray(this.enemies) && this.enemies.some(function (e) {
          return e && e.hp > 0 && !e.isFriendlySparPartner && !e.__v100SparPartner && (!e.__v090Overland || e.__v090Aggroed);
        });
        if (realHostile) {
          showToast('Defeat nearby hostile monsters before starting a Friendly 1v1 Spar!');
          return { ok: false, reason: 'In hostile combat' };
        }

        var lh = this.getLocalHero ? this.getLocalHero() : null;
        if (!lh) return { ok: false, reason: 'No local hero' };
        if (lh.activeMountId) lh.activeMountId = null;

        var ss = this.saveStore || resolveSaveStore();
        var cid = (ss && ss.profile && ss.profile.activeClassId) || lh.classId || 'ironclad_vanguard';
        var isCleric = (cid === 'sanctum_cleric');
        var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : { level: 1 };
        var lv = Math.max(1, Number(cp && cp.level) || 1);

        /* Call native startFriendlySpar if present, then reposition & tag partner 3.4m directly in front of Hero! */
        var nativeRes = null;
        if (typeof origStartSpar === 'function') {
          try { nativeRes = origStartSpar.apply(this, arguments); } catch (_) {}
        }

        if (!Array.isArray(this.enemies)) this.enemies = [];
        var partner = this.enemies.find(function (e) { return e && (e.isFriendlySparPartner || e.__v100SparPartner) && e.hp > 0; });

        var yaw = Number.isFinite(lh.yaw) ? lh.yaw : 0;
        var sx = (lh.x || 0) + Math.sin(yaw) * 3.4;
        var sz = (lh.z || 0) + Math.cos(yaw) * 3.4;
        var OW = root.LFGOpenWorld;
        if (this.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
          var cPos = OW.resolveOpenWorldColliders(this.currentRegionId || 'REG_01_ASHENHOLD_BASIN', sx, sz, 0.58);
          sx = cPos.x; sz = cPos.z;
        }
        var faceHeroYaw = Math.atan2((lh.x || 0) - sx, (lh.z || 0) - sz);

        if (!partner) {
          var sparHp = Math.round(1450 + (lv - 1) * 260);
          var sparAtk = Math.round(22 + (lv - 1) * 5.2);
          partner = {
            id: 'spar_champion_' + Date.now(),
            unitType: 'ENEMY',
            isEnemy: true,
            isFriendlySparPartner: true,
            __v100SparPartner: true,
            archetypeId: 'reliquary_acolyte',
            monsterId: 'reliquary_acolyte',
            shape: 'KNIGHT',
            name: isCleric ? ('Lv.' + lv + ' Wounded Sparring Squire (Heal Trial)') : ('Lv.' + lv + ' Ashenhold Sparring Champion'),
            level: lv,
            isBoss: false,
            scale: 1.04,
            radius: 0.68,
            x: sx, z: sz, prevX: sx, prevZ: sz,
            vx: 0, vz: 0,
            yaw: faceHeroYaw, prevYaw: faceHeroYaw,
            hp: sparHp, maxHp: sparHp,
            atk: sparAtk, attackPower: sparAtk,
            armor: Math.round(45 + lv * 10),
            moveSpeed: 3.4, speed: 3.4,
            attackRange: 2.5,
            attackInterval: 2.5,
            attackTimer: 1.2,
            posture: 0, maxPosture: 80, postureCap: 80,
            toppledTimer: 0,
            threat: {}, threatTable: {},
            statuses: [], abnormalStatuses: {}
          };
          this.enemies.push(partner);
        } else {
          partner.isFriendlySparPartner = true;
          partner.__v100SparPartner = true;
          partner.x = sx; partner.z = sz;
          partner.prevX = sx; partner.prevZ = sz;
          partner.yaw = faceHeroYaw; partner.prevYaw = faceHeroYaw;
        }

        this.isSparring = true;
        this.inCombat = true;
        this.selectedUnitId = partner.id;

        var banner = ensureEndSparBannerDom();
        if (banner) {
          var lbl = document.getElementById('v100-spar-banner-lbl');
          if (lbl) {
            lbl.textContent = isCleric
              ? 'Cleric Survival Triage Spar Active (0.0 Enemy Dmg -- Outlast & Mend!)'
              : 'Friendly 1v1 Spar Active (Safe 1 HP Floor -- 0g Repair)';
          }
          banner.classList.add('active');
        }
        showToast(isCleric
          ? 'Cleric Triage Trial started! Heal through incoming strikes (0.0 offensive damage) or tap [End 1v1 Spar].'
          : 'Friendly 1v1 Spar started right in front of you! Tap [End 1v1 Spar] anytime to stop.');
        return nativeRes || { ok: true, partner: partner };
      };

      /* Step Monitor: Enforce non-lethal 1 HP safety floor, 22m walk-away exit & victory wrap-up */
      var prevStep = CWP.step || CWP.stepTick;
      var sparStepWrapper = function (dt) {
        if (this.isSparring) {
          if (this.pausedByStartMenu || (this.zone !== 'CAMP' && this.zone !== 'HOME')) {
            endFriendlySparCleanly(this, null);
          }
        }
        var out = prevStep.apply(this, arguments);

        if (this.isSparring) {
          var lh = this.getLocalHero ? this.getLocalHero() : null;
          if (lh && lh.hp < 1) lh.hp = 1;
          var partner = Array.isArray(this.enemies)
            ? this.enemies.find(function (e) { return e && (e.isFriendlySparPartner || e.__v100SparPartner); })
            : null;
          if (!partner) {
            endFriendlySparCleanly(this, 'Friendly 1v1 Spar victorious! Vitals restored.');
          } else if (partner.hp <= Math.max(2, Math.round((partner.maxHp || 1000) * 0.02))) {
            endFriendlySparCleanly(this, 'Victory! Sparring Champion yields at 1 HP -- vitals restored!');
          } else if (lh && Math.hypot((partner.x || 0) - (lh.x || 0), (partner.z || 0) - (lh.z || 0)) > 22.5) {
            endFriendlySparCleanly(this, 'Stepped out of the 22m sparring ring -- 1v1 Spar ended.');
          } else {
            this.inCombat = true;
            var banner = ensureEndSparBannerDom();
            if (banner && !banner.classList.contains('active')) banner.classList.add('active');
          }
        } else if (s11a.sparBannerEl && s11a.sparBannerEl.classList.contains('active')) {
          s11a.sparBannerEl.classList.remove('active');
        }
        return out;
      };

      if (CWP.step) CWP.step = sparStepWrapper;
      else CWP.stepTick = sparStepWrapper;
    }

    /* 3C. DOM Listeners: Clear Spar on Return to Title / Hero Select clicks & close Tome drawer on #spar-duel-btn */
    if (typeof document !== 'undefined' && !document.__v110SparDomBound) {
      document.__v110SparDomBound = true;
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest('#return-title-btn, [data-pickclass]')) {
          var w = resolveWorld();
          if (w && w.isSparring) endFriendlySparCleanly(w, null);
        }
        if (t.closest('#spar-duel-btn')) {
          var dr = document.getElementById('hud-menu-drawer');
          if (dr) dr.classList.remove('open');
        }
      }, true);
    }
  }

  function bootStep11aPerfAndSpar() {
    installMonsterAndNpcAnimationLod();
    installCompassAndDomDeThrash();
    installFriendlySparAndHeroSwitchFixes();

    /* Reset per-frame LOD counters on each renderFrame for diagnostics */
    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v110Step11aRenderHooked) {
      GWM.prototype.__v110Step11aRenderHooked = true;
      var prevRf = GWM.prototype.renderFrame;
      GWM.prototype.renderFrame = function () {
        s11a.stats.monstersFull60 = 0;
        s11a.stats.monstersMid15 = 0;
        s11a.stats.monstersCulled = 0;
        installMonsterAndNpcAnimationLod();
        return prevRf.apply(this, arguments);
      };
    }
  }

  root.LFGPerfSpar11A = {
    version: '1.1.0-STEP11A',
    state: s11a,
    shortestAngleDelta: shortestAngleDelta,
    shortestAngleLerp: shortestAngleLerp,
    endFriendlySparCleanly: endFriendlySparCleanly
  };

  installMonsterAndNpcAnimationLod();
  installFriendlySparAndHeroSwitchFixes();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootStep11aPerfAndSpar, 110);
      });
    } else {
      setTimeout(bootStep11aPerfAndSpar, 110);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
