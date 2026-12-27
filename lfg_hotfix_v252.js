/* ============================================================================
 * LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 LIVE HOTFIX (?v=252)
 * File: lfg_hotfix_v252.js (Video Feedback 18 - Strictly Scoped 3-Issue Fix)
 *
 * Fixes ONLY the 3 Live Playtest Issues from Video Feedback 18 (Zero Save Wipe):
 * 1. Melee Combat Range Clarity, Gap-Step & Readable Swing Animations:
 *    - Prevents fake far-away melee attacks: beyond 6.85m, melee basic swings
 *      and close-range melee skills do not phantom-hit or burn cooldowns;
 *      between 2.05m and 6.85m, melee strikes smoothly lunge/step into contact
 *      range facing the target so hits visibly connect.
 *    - Extends melee basic attack (0.46s-0.56s) and melee skill release
 *      (0.54s-0.72s) animations so swings aren't instant/invisible, adding
 *      clear torso/arm follow-through and a crisp 3D hit-spark ring on contact.
 *    - Strictly preserves DEC-007 (Sanctum Cleric = 0.0 offensive damage).
 * 2. Nonstop Passive World Music (Battle Music ONLY in Dungeons & Trials):
 *    - Keeps exploration/world music playing nonstop across all Open-World
 *      (CAMP) and Estate (HOME) gameplay--even when fighting overland packs
 *      or roaming Field Bosses--and triggers Battle/Boss music exclusively
 *      inside Dungeons and 8-Hero Grand Trials.
 * 3. 3m20s Progressive Frame-Rate Drop / Memory Leak Elimination:
 *    - Moves the 30/45/60 FPS frame-pacing gate up to RenderCoordinator3D's
 *      outermost syncAndRender() so off-budget 60/120 Hz frames skip skeletal
 *      AnimationMixer updates, matrix traversals, and DOM projections cleanly.
 *    - Disposes WebGL geometries/materials when telegraphMeshes, zoneMeshes,
 *      and enemyMeshes despawn, and caps weapon slash VFX to 6 meshes.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_HOTFIX_V252_APPLIED__) return;
  root.__LFG_HOTFIX_V252_APPLIED__ = true;

  var v252 = {
    lastSyncPerfMs: 0,
    lastRangeToastMs: 0,
    hitConfirmPool: [],
    hitConfirmGroup: null,
    hitConfirmScene: null,
    sw252Registered: false
  };

  function resolveWorld() {
    return (root.LFGAlphaV245 && root.LFGAlphaV245.state && root.LFGAlphaV245.state.capturedRenderCoord && root.LFGAlphaV245.state.capturedRenderCoord.world) ||
      (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.world) ||
      (root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state && root.LFGLaunchFixV241.state.world) ||
      (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world) ||
      (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.world) ||
      (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world) ||
      null;
  }

  function isMeleeHeroClass(cid) {
    return cid === 'shadow_skirmisher' || cid === 'ironclad_vanguard';
  }

  function showRangeHintToastV252(distM) {
    var now = Date.now();
    if (now - v252.lastRangeToastMs < 950 || typeof document === 'undefined') return;
    v252.lastRangeToastMs = now;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = 'Target out of melee reach (' + distM.toFixed(1) + 'm) -- move closer!';
    el.style.display = 'block';
  }

  /* ==========================================================================
   * 1. GPU DISPOSAL & 3m20s PROGRESSIVE LAG ELIMINATION
   * ========================================================================== */
  function disposeThreeObjectV252(obj) {
    if (!obj) return;
    var cleanNode = function (n) {
      if (!n) return;
      if (n.geometry && !(n.geometry.userData && n.geometry.userData.lfgShared)) {
        if (typeof n.geometry.dispose === 'function') {
          try { n.geometry.dispose(); } catch (_) {}
        }
      }
      if (n.material) {
        var mats = Array.isArray(n.material) ? n.material : [n.material];
        for (var i = 0; i < mats.length; i++) {
          var m = mats[i];
          if (m && !(m.userData && m.userData.lfgShared) && typeof m.dispose === 'function') {
            try { m.dispose(); } catch (_) {}
          }
        }
      }
    };
    if (typeof obj.traverse === 'function') obj.traverse(cleanNode);
    else cleanNode(obj);
  }

  function installOutermostSyncGateAndMapDisposersV252() {
    var HudMod = root.LFGRenderHud;
    var RC = HudMod && HudMod.RenderCoordinator3D;
    if (!RC || !RC.prototype || RC.prototype.__v252SyncGated) return;
    RC.prototype.__v252SyncGated = true;

    var prevSyncAndRender = RC.prototype.syncAndRender;
    RC.prototype.syncAndRender = function (world, dt, interpAlpha) {
      var pg = typeof document !== 'undefined' ? document.getElementById('pregame-start-screen') : null;
      var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');

      /* Gate entire syncAndRender (mixers, bone skinning, telegraph uniforms & renderFrame)
       * at the active 30/45/60 FPS budget so off-budget frames do ZERO heavy JS/GPU work! */
      var perfSt = root.LFGLaunchFixV241 && root.LFGLaunchFixV241.perfState;
      var intervalMs = (!pgOpen && perfSt && Number(perfSt.frameIntervalMs) > 0) ? Number(perfSt.frameIntervalMs) : 0;
      var nowPerf = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

      if (intervalMs > 0 && v252.lastSyncPerfMs > 0) {
        var elapsed = nowPerf - v252.lastSyncPerfMs;
        if (elapsed < intervalMs) {
          return undefined;
        }
        v252.lastSyncPerfMs = nowPerf - (elapsed % intervalMs);
        dt = Math.min(0.065, elapsed * 0.001);
      } else {
        v252.lastSyncPerfMs = nowPerf;
      }

      /* Wrap telegraphMeshes, zoneMeshes & enemyMeshes .delete() once to dispose WebGL buffers on despawn */
      var patchDeleteDispose = function (mapInst) {
        if (!mapInst || mapInst.__v252DisposePatched || typeof mapInst.delete !== 'function') return;
        mapInst.__v252DisposePatched = true;
        var origDel = mapInst.delete.bind(mapInst);
        mapInst.delete = function (key) {
          var mesh = mapInst.get(key);
          if (mesh) disposeThreeObjectV252(mesh);
          return origDel(key);
        };
      };
      patchDeleteDispose(this.telegraphMeshes);
      patchDeleteDispose(this.zoneMeshes);
      patchDeleteDispose(this.enemyMeshes);

      /* Trim Phase-2 weapon slash pool so rapid melee combos never accumulate meshes */
      var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
      if (P2 && Array.isArray(P2.slashPool) && P2.slashPool.length > 6) {
        while (P2.slashPool.length > 6) {
          var oldSlash = P2.slashPool.shift();
          if (oldSlash && oldSlash.mesh) {
            if (oldSlash.mesh.parent) oldSlash.mesh.parent.remove(oldSlash.mesh);
            disposeThreeObjectV252(oldSlash.mesh);
          }
        }
      }

      stepHitConfirmRingsV252(this.scene, dt);

      /* Temporarily zero inner frameIntervalMs during drawn frame so inner wrappers don't double-skip */
      var savedInterval = perfSt ? perfSt.frameIntervalMs : 0;
      var A245 = root.LFGAlphaV245 && root.LFGAlphaV245.state;
      if (perfSt) perfSt.frameIntervalMs = 0;
      if (A245) A245.outerLastRenderPerfMs = 0;
      try {
        return prevSyncAndRender.call(this, world, dt, interpAlpha);
      } finally {
        if (perfSt) perfSt.frameIntervalMs = savedInterval;
      }
    };
  }

  /* ==========================================================================
   * 2. NONSTOP PASSIVE WORLD MUSIC (BATTLE MUSIC ONLY IN DUNGEONS & TRIALS)
   * ========================================================================== */
  function installNonstopPassiveWorldMusicV252() {
    var aud = root.LFGAudio;
    if (!aud) return;

    if (!aud.__v252PassiveWorldLocked && typeof aud.resolveTrackForState === 'function') {
      aud.__v252PassiveWorldLocked = true;
      var origResolve = aud.resolveTrackForState.bind(aud);

      aud.resolveTrackForState = function (state) {
        var st = state || {};
        var zone = String(st.zone || st.areaType || 'CAMP').toUpperCase();
        var inst = String(st.instanceId || '').toUpperCase();
        var isDungeonOrTrial = (zone === 'DUNGEON' || zone === 'TRIAL' || zone === 'GRAND_TRIAL' || inst.indexOf('D-') === 0 || inst.indexOf('GT-') === 0);

        /* Outside Dungeons & Grand Trials, NEVER switch to battle/boss music! */
        if (!isDungeonOrTrial) {
          this._activeBossEncounterKey = '';
          this._activeBossTrackId = null;
          this._bossExitHoldUntilMs = 0;
          if (this.jukeboxOverrideTrackId) {
            return this.jukeboxOverrideTrackId;
          }
          var curMeta = this.currentTrackId && root.LFG_AUDIO_CATALOG ? root.LFG_AUDIO_CATALOG[this.currentTrackId] : null;
          if (curMeta && curMeta.category !== 'boss') {
            this._activeWorldTrackId = this.currentTrackId;
            return this.currentTrackId;
          }
          if (!this._activeWorldTrackId || (root.LFG_AUDIO_CATALOG && root.LFG_AUDIO_CATALOG[this._activeWorldTrackId] && root.LFG_AUDIO_CATALOG[this._activeWorldTrackId].category === 'boss')) {
            this._activeWorldTrackId = (typeof this._popNextWorldTrack === 'function') ? this._popNextWorldTrack() : 'WORLD_REG_01';
          }
          return this._activeWorldTrackId;
        }

        /* Inside Dungeons & Grand Trials: always use thrilling Battle/Boss music! */
        var patchedState = Object.assign({}, st, {
          inCombat: true,
          isBossFight: true
        });
        return origResolve(patchedState);
      };
    }

    /* Keep active passive world deck alive & non-ducked during overland combat */
    var w = resolveWorld();
    var zoneNow = String((w && w.zone) || 'CAMP').toUpperCase();
    if (zoneNow !== 'DUNGEON' && aud.unlocked && !aud.muted && Number(aud.volume) > 0.01) {
      var deck = aud.decks && aud.decks[aud.activeDeckIdx];
      if (deck) {
        deck.loop = false;
        var curMeta2 = aud.currentTrackId && root.LFG_AUDIO_CATALOG ? root.LFG_AUDIO_CATALOG[aud.currentTrackId] : null;
        if (curMeta2 && curMeta2.category === 'boss') {
          var nextPassive = (typeof aud._popNextWorldTrack === 'function') ? aud._popNextWorldTrack() : 'WORLD_REG_01';
          aud.playTrack(nextPassive, { forceRestart: true, fadeMs: 650 });
        } else if (deck.ended) {
          var nextWorld = (typeof aud._popNextWorldTrack === 'function') ? aud._popNextWorldTrack(aud.currentTrackId) : 'WORLD_REG_01';
          aud.playTrack(nextWorld, { forceRestart: true, fadeMs: 800 });
        } else if (deck.paused && !aud._fadeRaf && deck.readyState >= 2) {
          try { deck.play().catch(function () {}); } catch (_) {}
        }
      }
    }
  }

  /* ==========================================================================
   * 3. MELEE RANGE CLARITY, AUTO-STEP GAP CLOSER & READABLE SWING ANIMATIONS
   * ========================================================================== */
  function spawnHitConfirmRingV252(enemy, isSkill, clsId) {
    var T = root.THREE;
    var wm = (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.worldMgr) ||
      (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.worldMgr);
    var sc = wm && wm.lastScene;
    if (!T || !sc || !enemy) return;

    if (!v252.hitConfirmGroup || v252.hitConfirmScene !== sc) {
      v252.hitConfirmGroup = new T.Group();
      v252.hitConfirmGroup.name = 'LFG_V252_MeleeHitConfirmPool';
      sc.add(v252.hitConfirmGroup);
      v252.hitConfirmScene = sc;
      v252.hitConfirmPool = [];
    }

    var rec = null;
    for (var i = 0; i < v252.hitConfirmPool.length; i++) {
      if (v252.hitConfirmPool[i].life <= 0) {
        rec = v252.hitConfirmPool[i];
        break;
      }
    }
    if (!rec && v252.hitConfirmPool.length < 6) {
      var geo = new T.RingGeometry(0.28, 0.54, 18);
      geo.rotateX(-Math.PI * 0.5);
      var mat = new T.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.9,
        side: T.DoubleSide,
        depthWrite: false
      });
      geo.userData = { lfgShared: true };
      mat.userData = { lfgShared: true };
      var mesh = new T.Mesh(geo, mat);
      mesh.visible = false;
      v252.hitConfirmGroup.add(mesh);
      rec = { mesh: mesh, life: 0, maxLife: 0.28 };
      v252.hitConfirmPool.push(rec);
    }
    if (!rec) return;

    var w = resolveWorld();
    var OW = root.LFGOpenWorld;
    var gy = (w && w.zone === 'CAMP' && OW && typeof OW.getWalkableSurfaceHeight === 'function')
      ? OW.getWalkableSurfaceHeight(w.currentRegionId || 'REG_01_ASHENHOLD_BASIN', enemy.x || 0, enemy.z || 0)
      : 0;

    rec.maxLife = isSkill ? 0.34 : 0.26;
    rec.life = rec.maxLife;
    rec.mesh.material.color.setHex(isSkill ? 0xfb923c : (clsId === 'shadow_skirmisher' ? 0x4ade80 : 0xfde047));
    rec.mesh.position.set(enemy.x || 0, gy + 1.02, enemy.z || 0);
    rec.mesh.scale.setScalar(0.55);
    rec.mesh.visible = true;
  }

  function stepHitConfirmRingsV252(scene, dt) {
    if (!v252.hitConfirmPool || v252.hitConfirmPool.length === 0) return;
    var stepDt = Math.min(0.06, Math.max(0.005, Number(dt) || 0.016));
    for (var i = 0; i < v252.hitConfirmPool.length; i++) {
      var r = v252.hitConfirmPool[i];
      if (r.life <= 0) continue;
      r.life -= stepDt;
      if (r.life <= 0) {
        r.mesh.visible = false;
      } else {
        var p = 1.0 - (r.life / r.maxLife);
        r.mesh.scale.setScalar(0.55 + p * 1.45);
        r.mesh.material.opacity = 0.92 * (1.0 - p);
      }
    }
  }

  function findBestMeleeTargetV252(world, hero, maxAcquireDist) {
    if (!world || !hero || !Array.isArray(world.enemies)) return null;
    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    var lockId = (HC && HC.lockedEnemyId) || world.hardLockedEnemyId || world.selectedUnitId || '';

    if (lockId) {
      for (var i = 0; i < world.enemies.length; i++) {
        var le = world.enemies[i];
        if (le && le.hp > 0 && le.id === lockId) {
          return {
            enemy: le,
            dist: Math.hypot((le.x || 0) - (hero.x || 0), (le.z || 0) - (hero.z || 0))
          };
        }
      }
    }

    var best = null;
    var bestDist = maxAcquireDist || 14.0;
    for (var j = 0; j < world.enemies.length; j++) {
      var en = world.enemies[j];
      if (!en || en.hp <= 0) continue;
      var d = Math.hypot((en.x || 0) - (hero.x || 0), (en.z || 0) - (hero.z || 0));
      if (d < bestDist) {
        bestDist = d;
        best = en;
      }
    }
    return best ? { enemy: best, dist: bestDist } : null;
  }

  function stepHeroIntoMeleeContactV252(world, hero, enemy, desiredStandoffM) {
    if (!world || !hero || !enemy) return;
    var dx = (enemy.x || 0) - (hero.x || 0);
    var dz = (enemy.z || 0) - (hero.z || 0);
    var dist = Math.hypot(dx, dz);
    if (dist > 0.05) {
      hero.yaw = Math.atan2(dx, dz);
      hero.prevYaw = hero.yaw;
    }
    var standoff = Math.max(1.55, Number(desiredStandoffM) || 2.15);
    if (dist > standoff && dist <= 6.85) {
      var moveIn = Math.min(dist - standoff, 2.85);
      var nx = (hero.x || 0) + (dx / dist) * moveIn;
      var nz = (hero.z || 0) + (dz / dist) * moveIn;
      var OW = root.LFGOpenWorld;
      if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
        var col = OW.resolveOpenWorldColliders(world.currentRegionId || 'REG_01_ASHENHOLD_BASIN', nx, nz, 0.45);
        nx = col.x;
        nz = col.z;
      }
      var A245 = root.LFGAlphaV245 && root.LFGAlphaV245.state;
      if (A245) A245.combatLungeGraceUntilMs = Date.now() + 550;
      hero.prevX = hero.x;
      hero.prevZ = hero.z;
      hero.x = nx;
      hero.z = nz;
    }
  }

  function installMeleeCombatFeelAndAnimationFixesV252() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (!CWP || CWP.__v252MeleeFeelHooked) return;
    CWP.__v252MeleeFeelHooked = true;

    /* 3A. Basic Attack Range Gate, Melee Gap-Step & Weighted 0.46s-0.56s Swing Animation */
    if (typeof CWP.performPrimaryAction === 'function') {
      var prevPrimary = CWP.performPrimaryAction;
      CWP.performPrimaryAction = function (heroArg, isAuto) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        if (!h || !h.isLocal || h.classId === 'sanctum_cleric') {
          return prevPrimary.apply(this, arguments);
        }

        if (isMeleeHeroClass(h.classId)) {
          var found = findBestMeleeTargetV252(this, h, 18.0);
          if (!found) {
            if (!isAuto) {
              var stepOnly = ((Number(h.comboStep) || 0) % 3) + 1;
              h.comboStep = stepOnly;
              var airDur = stepOnly === 3 ? 0.54 : 0.46;
              h.actionState = { mode: stepOnly === 2 ? 'COMBO_2' : (stepOnly === 3 ? 'COMBO_3_HEAVY' : 'COMBO_1'), comboStep: stepOnly, timer: airDur, total: airDur };
            }
            return false;
          }
          /* Block phantom far-away melee hits (> 6.85m) */
          if (found.dist > 6.85) {
            if (!isAuto) showRangeHintToastV252(found.dist);
            return false;
          }
          /* Auto-step into crisp melee contact range when within 6.85m */
          this.selectedUnitId = found.enemy.id;
          stepHeroIntoMeleeContactV252(this, h, found.enemy, found.enemy.isBoss ? 2.45 : 2.05);
          var preHp = found.enemy.hp;

          var res = prevPrimary.apply(this, arguments);

          /* Give the 3D swing animation enough duration (0.46s - 0.56s) to clearly see and enjoy! */
          var cStep = Math.max(1, Math.min(3, Number(h.comboStep) || 1));
          var swingDur = (cStep === 3) ? 0.56 : 0.46;
          h.actionState = {
            mode: cStep === 2 ? 'COMBO_2' : (cStep === 3 ? 'COMBO_3_HEAVY' : 'COMBO_1'),
            kind: 'ATTACK',
            comboStep: cStep,
            timer: swingDur,
            total: swingDur
          };

          if (found.enemy.hp < preHp) {
            found.enemy.__v100HitFlashUntilMs = Date.now() + 145;
            spawnHitConfirmRingV252(found.enemy, false, h.classId);
          }
          return res;
        }

        return prevPrimary.apply(this, arguments);
      };
    }

    /* 3B. Melee Skill Range Check (No Far-Away Ghost Casts!) & Readable 0.54s-0.72s Skill Animations */
    if (typeof CWP.castSkill === 'function') {
      var prevCast = CWP.castSkill;
      CWP.castSkill = function (heroArg, skillId, opts) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var sk = (skillId && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(skillId) : null;

        if (h && h.isLocal && sk && isMeleeHeroClass(h.classId)) {
          var eff = (this.getEffectiveSkillForHero ? this.getEffectiveSkillForHero(h, skillId) : null) || sk;
          var dm = String(eff.deliveryMode || sk.deliveryMode || '');
          var isSelfBuff = (
            sk.customExec === 'SELF_WARD_AGGRO_PULSE' ||
            sk.customExec === 'PARTY_BARRIER_AND_TAUNT' ||
            (Number(eff.selfBarrierPct) > 0 && Number(eff.powerMult || 0) < 1.25)
          );
          var maxSkillReach = (dm === 'GAP_CLOSER' || dm === 'RANGED_BLAST')
            ? Math.max(10.5, Number(eff.rangeM || eff.range) || 12.5)
            : Math.max(5.8, (Number(eff.rangeM || eff.range || eff.radiusM || eff.aoeRadius) || 4.8) + 1.6);

          var foundTgt = findBestMeleeTargetV252(this, h, 24.0);
          if (!isSelfBuff && foundTgt && foundTgt.dist > maxSkillReach + (foundTgt.enemy.isBoss ? 1.2 : 0.5)) {
            showRangeHintToastV252(foundTgt.dist);
            return false;
          }

          if (foundTgt && foundTgt.dist <= maxSkillReach + 1.2 && dm !== 'RANGED_BLAST') {
            this.selectedUnitId = foundTgt.enemy.id;
            if (dm !== 'GAP_CLOSER' && foundTgt.dist <= 6.85) {
              stepHeroIntoMeleeContactV252(this, h, foundTgt.enemy, foundTgt.enemy.isBoss ? 2.5 : 2.1);
            }
          }

          var preEnemyHp = foundTgt ? foundTgt.enemy.hp : 0;
          var castOut = prevCast.apply(this, arguments);

          if (castOut !== false) {
            /* Override v086's 0.08s instant cancel clip so melee skills play a full readable 0.54s-0.72s motion! */
            var animDur = sk.isUltimate ? 0.72 : 0.54;
            if (h.pendingCast) {
              h.pendingCast.remaining = Math.min(Number(h.pendingCast.remaining) || 0.16, 0.18);
            }
            h.actionState = {
              mode: 'SKILL_RELEASE',
              kind: 'SKILL',
              skillId: skillId,
              skillName: eff.displayName || sk.displayName,
              timer: animDur,
              total: animDur
            };
            if (h._weaveState) {
              h._weaveState.skillCastAnimTimer = animDur;
            }
            if (foundTgt && foundTgt.enemy.hp < preEnemyHp) {
              foundTgt.enemy.__v100HitFlashUntilMs = Date.now() + 170;
              spawnHitConfirmRingV252(foundTgt.enemy, true, h.classId);
            }
          }
          return castOut;
        }

        return prevCast.apply(this, arguments);
      };
    }
  }

  function enforceServiceWorkerV252() {
    if (!root.navigator || !('serviceWorker' in root.navigator) || !root.location) return;
    var sw = root.navigator.serviceWorker;
    if (!sw) return;

    var nativeReg = (root.ServiceWorkerContainer &&
      root.ServiceWorkerContainer.prototype &&
      root.ServiceWorkerContainer.prototype.register) || null;

    if (nativeReg && !sw.__v252RegisterWrapped) {
      sw.__v252RegisterWrapped = true;
      sw.register = function (scriptUrl, opts) {
        var cleanUrl = String(scriptUrl || './lfg_sw.js');
        if (cleanUrl.indexOf('lfg_sw.js') >= 0) {
          cleanUrl = './lfg_sw.js?v=252';
        }
        return nativeReg.call(sw, cleanUrl, opts);
      };
    }

    var proto = String(root.location.protocol || '');
    var host = String(root.location.hostname || '');
    if (!v252.sw252Registered && (proto === 'https:' || host === 'localhost' || host === '127.0.0.1')) {
      v252.sw252Registered = true;
      try {
        if (nativeReg) nativeReg.call(sw, './lfg_sw.js?v=252').catch(function () {});
        else if (typeof sw.register === 'function') sw.register('./lfg_sw.js?v=252').catch(function () {});
      } catch (_) {}
    }
  }

  function runHotfixV252Tick() {
    enforceServiceWorkerV252();
    installOutermostSyncGateAndMapDisposersV252();
    installNonstopPassiveWorldMusicV252();
    installMeleeCombatFeelAndAnimationFixesV252();
  }

  function bootHotfixV252() {
    runHotfixV252Tick();
    setTimeout(runHotfixV252Tick, 420);
    setTimeout(runHotfixV252Tick, 980);
    setInterval(runHotfixV252Tick, 1200);
  }

  root.LFGHotfixV252 = {
    version: 'Alpha-1.0.0-V252',
    state: v252,
    disposeThreeObjectV252: disposeThreeObjectV252
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () { setTimeout(bootHotfixV252, 375); });
    } else {
      setTimeout(bootHotfixV252, 375);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
