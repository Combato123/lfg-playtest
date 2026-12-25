/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 ALPHA GAMEPLAY, UI & AUDIO POLISH (?v=242)
 * File: lfg_polish_v242.js (Modular Overlay Loaded After lfg_launch_fix_v241.js)
 * Architecture: Crash-Safe 4-Micro-Step Verified Rollout (Pure 7-bit ASCII)
 *
 * MICRO-STEP 1 OF 4:
 * - 1A. Smooth Continuous Overland Roaming (44m Full-Rate Animation LOD +
 *       Damped Accel/Decel Patrol Velocity & Yaw Slerp -- Zero 15 Hz Hopping)
 * - 1B. MMORPG Passive Roam & Intentional Pulls:
 *       * Sight aggro tightened from 12.0m -> 4.0m on foot (3.0m on horseback;
 *         5.6m / 4.4m for Field Mini-Bosses) so you can ride past calm packs.
 *       * 6.8m Caution Awareness: Roamers display a subtle "[!]" prefix on
 *         their overhead plate while you are close without force-dismounting.
 *       * Instant Engage on Attack, Offensive Skill, or Squad [Focus] Command
 *         (orders Garrick / AI Tank to charge & taunt your chosen pack!).
 * - 1C. Bulletproof Music & [Next Track] Gesture Recovery:
 *       * Synchronously unlocks LFGAudio, resumes any suspended WebAudio DSP
 *         AudioContext, clears stale dialogueDucked, and forces deck.play()
 *         inside the user's [Next Track] / [Sound] tap + 1.5s stall watchdog.
 *
 * MICRO-STEP 2 OF 4:
 * - 2A. Single Unified Gear Inspector Card (#gd-inspector-card):
 *       * Eliminates the two-stacked-inspectors bug where lfg_render_hud.js's
 *         bottom legacy weapon/Raid Set card stayed stuck on "Chalice-Rod..."
 *         underneath lfg_gear_sets_52_v100.js's #v13-insp-master-header!
 *       * Hides legacy duplicate children & renders ONE clean, authoritative
 *         #v242-unified-inspector-card with 96x96 artwork, item stats,
 *         equipped delta comparison, true tier badge (Overland / 4-Hero
 *         Dungeon / 2/2 Weapon Relic / Lv.50 Grand Trial -- ZERO fake Lv.6
 *         "Raid Set | Eidolon..." tags!), Temper/Sync/Reroll buttons, and an
 *         always-responsive out-of-combat [Equip Now] button.
 * - 2B. Auto-Scroll + Gold Highlight Pulse on [Inspect]:
 *       * Tapping any Equipped Gear row or Carry Bag item smoothly scrolls
 *         #gear-drawer straight to #gd-inspector-card and flashes a crisp
 *         gilded highlight ring so you never miss the updated inspector.
 * - 2C. Full Medieval Slot Nouns, Deduplicated "Sanctuary" Suffixes &
 *       "Sanctum Cleric" Badge Standardization:
 *       * Replaces leftover "Battle-Cleric" role badges/text with
 *         "Sanctum Cleric", deduplicates repeated "Sanctuary ... Sanctuary"
 *         weapon suffixes, and appends class-authentic medieval armor nouns
 *         (Circlet/Mantle/Vestments/Leggings/Sandals for Cleric & Magus;
 *         Greathelm/Pauldrons/Cuirass/Greaves/Sabatons for Vanguard;
 *         Hood/Spaulders/Brigandine/Breeches/Boots for Skirmisher) whenever
 *         procedural items drop with truncated names like "World-Tree Initiate".
 * - 2D. Flush-Left Party List (left: 2px) & Chronicle/Loot Log Clearance:
 *       * Docks #party-frames-wrap flush to the left screen edge (2px, compact
 *         146px width) and tucks #v100-loot-ticker right beside it (152px,
 *         max right edge strictly left of 28vw - 12px) so CHRONICLE & LOOT LOG
 *         NEVER overlaps the top-center Compass Ribbon or Main Quest Pill!
 *
 * MICRO-STEP 3 OF 4:
 * - 3A. Skill Morph A / Morph B Definition Preview Panel Before Spending SP:
 *       * Intercepts [Morph A] & [Morph B] clicks in #v100-ab-skill-list-120
 *         so tapping a morph opens a rich inline Morph Definition & Stat
 *         Comparison Panel ([Preview Morph A] | [Preview Morph B] | [Back])
 *         with an explicit [Confirm Morph (Spend 1 SP)] button -- letting
 *         players read and compare both morphs freely (even at 0 SP!) before
 *         committing a Skill Point.
 * - 3B. 120-Skill & 240-Morph Copyright-Safe Dark-Medieval Rename Pass:
 *       * Sweeps all ESO-derived ability and morph names across lfg_engine.js
 *         and lfg_skills_120_v100.js into original, logical Six Lands
 *         dark-medieval titles & matching descriptions while keeping internal
 *         skillId keys untouched so existing saves & loadouts stay 100% safe.
 * - 3C. Full-Width Artisan Shop (Right-Side 3D House Pane Removed) + 12 New
 *       Six Lands Furnishings & Combo Bundles:
 *       * Permanently removes #v085-emp-stage-card (no stuck white Estate
 *         house column!), expands #v085-emp-tile-grid across the full modal
 *         width with bespoke 2D illustrated prop art + direct on-card
 *         [Commission / Place +1], [Try in Estate], and [Gift] buttons, and
 *         registers +12 new distinct 3D furnishings & combo sets.
 *
 * MICRO-STEP 4 OF 4:
 * - 4A. Sanctum Cleric "Choir Zeal" Squad Empowerment (+15% Squad Power for
 *       5.5s & +6 Resource on Mends/Wards; Strict DEC-007 0.0 Cleric Damage).
 * - 4B. Interactive 4-Hero [OATH SYNERGY] Combo Prompt (#v242-oath-synergy-btn
 *       / Key [X] or [G]) -- Free Role-Authentic Party Combos (Cleric Resonant
 *       Choir Bell 0-Dmg Party Mend + Ward, Vanguard Bastion Anvil Shockwave,
 *       Magus Astral Convergence Nova, Skirmisher Outrider Cross-Slash).
 * - 4C. Tactical Positioning & Active Defense Mini-Games:
 *       * Magus & Skirmisher +14% Flanking Bonus when striking foes held by
 *         Vanguard Tank from flank/rear (+4 Resource refund).
 *       * Vanguard Perfect Guard Riposte when blocking enemy red telegraphs
 *         (+28 Boss Posture break + 1.65x next swing).
 *       * 4-Hero Synchronized Boss Topple Burn (+20% AI Squad Focus on Topple).
 * - 4D. Authoritative ?v=242 Alpha Badge & PWA Service Worker Sync.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_POLISH_V242_APPLIED__) return;
  root.__LFG_POLISH_V242_APPLIED__ = true;

  var v242 = {
    world: null,
    saveStore: null,
    lastAudioCheckMs: 0,
    lastTrackTimeSample: -1,
    lastTrackIdSample: '',
    stallCount: 0,
    knownAudioContexts: [],
    selectedInspectId: '',
    inspectorHidden: false,
    lastInspectorSig: '',
    morphPreviews: {},
    skillsRenamedCount: 0,
    empCatalogExpanded: false,
    empIllustCache: {},
    lastEmpGridSig: '',
    zealUntilMs: 0,
    lastZealCalloutMs: 0,
    synergyReadyUntilMs: 0,
    synergyCooldownUntilMs: 0,
    synergyTargetId: '',
    riposteReadyUntilMs: 0,
    lastPerfectGuardMs: 0,
    lastFlankCalloutMs: 0,
    lastToppleSyncId: ''
  };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function resolveWorld() {
    if (v242.world) return v242.world;
    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    if (LF && LF.state && LF.state.world) {
      v242.world = LF.state.world;
      return v242.world;
    }
    var c1 = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state && root.LFGPerfSpar11A.state.world;
    var c2 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c3 = root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.world;
    var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    v242.world = c1 || c2 || c3 || c4 || null;
    return v242.world;
  }

  function resolveSaveStore() {
    if (v242.saveStore) return v242.saveStore;
    var w = resolveWorld();
    if (w && w.saveStore) {
      v242.saveStore = w.saveStore;
      return v242.saveStore;
    }
    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    if (LF && LF.state && LF.state.saveStore) {
      v242.saveStore = LF.state.saveStore;
      return v242.saveStore;
    }
    var s1 = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state && root.LFGPerfSpar11A.state.saveStore;
    v242.saveStore = s1 || null;
    return v242.saveStore;
  }

  function shortestAngleDelta(fromRad, toRad) {
    var d = ((toRad - fromRad + Math.PI) % (Math.PI * 2));
    if (d < 0) d += Math.PI * 2;
    return d - Math.PI;
  }

  function shortestAngleStep(fromRad, toRad, alpha) {
    if (!Number.isFinite(fromRad)) return Number(toRad) || 0;
    if (!Number.isFinite(toRad)) return fromRad;
    return fromRad + shortestAngleDelta(fromRad, toRad) * Math.max(0, Math.min(1, alpha));
  }

  function showToastV242(msg) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  /* ==========================================================================
   * STEP 1A & 1B: SMOOTH PASSIVE OVERLAND ROAMING & INTENTIONAL AGGRO SYSTEM
   * ========================================================================== */
  function keepVisibleRoamersAtFullFrameRateV242() {
    /* Prevents 22m-40m 15 Hz LOD frame-skipping from making visible roaming mobs hop! */
    var PS = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state;
    if (PS) {
      if ((Number(PS.lodNearMeters) || 0) < 44.0) PS.lodNearMeters = 44.0;
      if ((Number(PS.lodMidMeters) || 0) < 68.0) PS.lodMidMeters = 68.0;
      PS.midStepIntervalSec = 0.032;
    }
  }

  function engageOverlandPackCleanlyV242(world, triggerEnemy, reasonToast) {
    if (!world || !triggerEnemy || triggerEnemy.hp <= 0) return;
    triggerEnemy.__v090Aggroed = true;
    triggerEnemy.__v090EvadeReturning = false;
    triggerEnemy.__v242LockedInCombat = true;

    /* Wake pack-mates from the same camp so pulls feel like cohesive MMO packs */
    var cid = triggerEnemy.__v090CampId;
    if (cid && Array.isArray(world.enemies)) {
      for (var i = 0; i < world.enemies.length; i++) {
        var mate = world.enemies[i];
        if (mate && mate.hp > 0 && mate.__v090Overland && mate.__v090CampId === cid) {
          mate.__v090Aggroed = true;
          mate.__v090EvadeReturning = false;
          mate.__v242LockedInCombat = true;
        }
      }
    }

    world.inCombat = true;
    if (!world.selectedUnitId) world.selectedUnitId = triggerEnemy.id;

    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (lh && lh.activeMountId && root.LFGOverlandSim && typeof root.LFGOverlandSim.dismountOverlandSteed === 'function') {
      root.LFGOverlandSim.dismountOverlandSteed(world, null);
    }

    /* Direct AI Vanguard Tank (Garrick) onto the engaged enemy immediately */
    if (Array.isArray(world.party)) {
      for (var pi = 0; pi < world.party.length; pi++) {
        var ally = world.party[pi];
        if (!ally || ally.isLocal || ally.hp <= 0) continue;
        ally.targetId = triggerEnemy.id;
        if (ally.classId === 'ironclad_vanguard') {
          triggerEnemy.aggroTargetId = ally.id;
          if (triggerEnemy.threat) triggerEnemy.threat[ally.id] = Math.max(250, Number(triggerEnemy.threat[ally.id]) || 0);
        }
      }
    }
    if (reasonToast) showToastV242(reasonToast);
  }

  function findNearestAttackableOverlandMobV242(world, maxRangeM) {
    if (!world || world.zone !== 'CAMP' || !Array.isArray(world.enemies)) return null;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh) return null;
    var lim = Number(maxRangeM) || 16.5;

    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    var prefId = (HC && HC.lockedEnemyId) || world.hardLockedEnemyId || world.selectedUnitId || '';
    if (prefId) {
      for (var i = 0; i < world.enemies.length; i++) {
        var pe = world.enemies[i];
        if (pe && pe.hp > 0 && pe.id === prefId) {
          var pd = Math.hypot((pe.x || 0) - (lh.x || 0), (pe.z || 0) - (lh.z || 0));
          if (pd <= lim + 3.0) return pe;
        }
      }
    }

    var best = null, bestScore = 9999;
    var hYaw = Number.isFinite(lh.yaw) ? lh.yaw : 0;
    var fx = Math.sin(hYaw), fz = Math.cos(hYaw);

    for (var j = 0; j < world.enemies.length; j++) {
      var en = world.enemies[j];
      if (!en || en.hp <= 0 || !en.__v090Overland) continue;
      var dx = (en.x || 0) - (lh.x || 0);
      var dz = (en.z || 0) - (lh.z || 0);
      var dist = Math.hypot(dx, dz);
      if (dist > lim) continue;
      var dot = dist > 0.1 ? ((dx / dist) * fx + (dz / dist) * fz) : 1.0;
      var score = dist - dot * 2.4;
      if (score < bestScore) {
        bestScore = score;
        best = en;
      }
    }
    return best;
  }

  function stepSmoothPassiveOverlandRoamersV242(world, stepDt) {
    if (!world || world.zone !== 'CAMP' || world.pausedByStartMenu || !Array.isArray(world.enemies)) return;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh) return;

    var OW = root.LFGOpenWorld;
    var safeRad = (OW && OW.CITY_SAFE_RADIUS) || 25.5;
    var regId = world.currentRegionId || (OW && OW.state && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var heroInSafe = (Math.hypot(lh.x || 0, lh.z || 0) <= safeRad);
    var isMounted = !!(lh.activeMountId);
    var anyHostileAggro = false;

    for (var i = 0; i < world.enemies.length; i++) {
      var en = world.enemies[i];
      if (!en || !en.__v090Overland || en.hp <= 0) continue;

      var wasDamaged = (en.hp < (en.maxHp || en.hp) - 0.5) || !!en.__v242Provoked;
      var dHero = Math.hypot((en.x || 0) - (lh.x || 0), (en.z || 0) - (lh.z || 0));
      var dHome = Math.hypot((en.x || 0) - (en.__v090HomeX || 0), (en.z || 0) - (en.__v090HomeZ || 0));
      var dCenter = Math.hypot(en.x || 0, en.z || 0);

      var personalAggroRad = en.isBoss
        ? (isMounted ? 4.4 : 5.6)
        : (isMounted ? 3.6 : 7.2);

      if (en.__v090Aggroed && !wasDamaged && !en.__v242LockedInCombat) {
        if (dHero > personalAggroRad || heroInSafe) {
          en.__v090Aggroed = false;
        } else {
          en.__v242LockedInCombat = true;
        }
      }

      if (!en.__v090EvadeReturning && !heroInSafe && dHome <= 28.5 && dCenter > safeRad + 1.8) {
        if (wasDamaged || dHero <= personalAggroRad) {
          en.__v090Aggroed = true;
          en.__v242LockedInCombat = true;
        }
      }

      if (en.__v090EvadeReturning || heroInSafe) {
        en.__v242LockedInCombat = false;
        en.__v242Provoked = false;
      }

      var baseTitle = en.__v242CleanName || (en.__v242CleanName = String(en.name || 'Foe').replace(/^\[\!\]\s*/, ''));
      var inCaution = (!en.__v090Aggroed && !en.__v090EvadeReturning && !heroInSafe && dHero <= (personalAggroRad + 2.8));
      en.name = inCaution ? ('[!] ' + baseTitle) : baseTitle;

      if (en.__v090Aggroed) {
        anyHostileAggro = true;
        continue;
      }

      if (en.__v242RoamX === undefined || !Number.isFinite(en.__v242RoamX)) {
        en.__v242RoamX = Number(en.x) || en.__v090HomeX || 0;
        en.__v242RoamZ = Number(en.z) || en.__v090HomeZ || 0;
        en.__v242RoamSpd = 0;
        en.__v242RoamYaw = Number(en.yaw) || 0;
        en.__v242OrbitT = Number(en.__v090RoamPhase) || (i * 1.57);
      }

      var curX = en.__v242RoamX;
      var curZ = en.__v242RoamZ;
      var curYaw = en.__v242RoamYaw;

      var roamRad = en.isBoss ? 3.2 : 4.3;
      var angularRate = en.isBoss ? 0.34 : 0.42;
      en.__v242OrbitT += stepDt * angularRate;

      var goalX, goalZ, wantSpd;
      if (en.__v090EvadeReturning) {
        goalX = Number(en.__v090HomeX) || 0;
        goalZ = Number(en.__v090HomeZ) || 0;
        wantSpd = 4.6;
        if (Math.hypot(goalX - curX, goalZ - curZ) <= 0.75) {
          en.__v090EvadeReturning = false;
        }
      } else if (inCaution && !isMounted) {
        goalX = curX;
        goalZ = curZ;
        wantSpd = 0;
        var watchYaw = Math.atan2((lh.x || 0) - curX, (lh.z || 0) - curZ);
        curYaw = shortestAngleStep(curYaw, watchYaw, Math.min(1.0, stepDt * 5.5));
      } else {
        var tOrb = en.__v242OrbitT;
        goalX = (Number(en.__v090HomeX) || 0) + Math.cos(tOrb) * roamRad;
        goalZ = (Number(en.__v090HomeZ) || 0) + Math.sin(tOrb * 0.85) * (roamRad * 0.88);
        var gR = Math.hypot(goalX, goalZ);
        if (gR < safeRad + 4.6) {
          var push = (safeRad + 4.6) / Math.max(0.5, gR);
          goalX *= push; goalZ *= push;
        }
        wantSpd = en.isBoss ? 1.65 : 1.92;
      }

      var dx = goalX - curX;
      var dz = goalZ - curZ;
      var dist = Math.hypot(dx, dz);
      if (dist < 0.18 && !en.__v090EvadeReturning) wantSpd = 0;

      var curSpd = Number(en.__v242RoamSpd) || 0;
      curSpd += (wantSpd - curSpd) * Math.min(1.0, stepDt * 4.8);
      if (curSpd < 0.04 && wantSpd === 0) curSpd = 0;
      en.__v242RoamSpd = curSpd;

      var nx = curX, nz = curZ;
      if (curSpd > 0.02 && dist > 0.04) {
        var stepMove = Math.min(dist, curSpd * stepDt);
        nx = curX + (dx / dist) * stepMove;
        nz = curZ + (dz / dist) * stepMove;
        if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
          var col = OW.resolveOpenWorldColliders(regId, nx, nz, en.isBoss ? 0.86 : 0.50);
          nx = col.x; nz = col.z;
        }
        var moveYaw = Math.atan2(nx - curX, nz - curZ);
        if (Math.hypot(nx - curX, nz - curZ) > 0.004) {
          curYaw = shortestAngleStep(curYaw, moveYaw, Math.min(1.0, stepDt * 6.5));
        }
      }

      en.__v242RoamX = nx;
      en.__v242RoamZ = nz;
      en.__v242RoamYaw = curYaw;

      en.prevX = curX;
      en.prevZ = curZ;
      en.prevYaw = Number.isFinite(en.yaw) ? en.yaw : curYaw;
      en.x = nx;
      en.z = nz;
      en._renderX = undefined;
      en._renderZ = undefined;
      en.vx = (nx - curX) / stepDt;
      en.vz = (nz - curZ) / stepDt;
      en.yaw = curYaw;
    }

    var sparAlive = !!(world.isSparring && world.enemies.some(function (se) {
      return se && (se.isFriendlySparPartner || se.__v100SparPartner) && se.hp > 0;
    }));
    world.inCombat = anyHostileAggro || sparAlive;
  }

  function installAttackAndFocusEngageHooksV242() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (!CWP) return;

    if (typeof CWP.performPrimaryAction === 'function' && !CWP.__v242EngagePrimHooked) {
      CWP.__v242EngagePrimHooked = true;
      var prevPrim = CWP.performPrimaryAction;
      CWP.performPrimaryAction = function (heroArg, isAuto) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        if (!isAuto && h && h.isLocal && this.zone === 'CAMP' && !this.inCombat) {
          var range = (h.classId === 'arcane_magus' || h.classId === 'sanctum_cleric') ? 16.5 : 8.5;
          var tgt = findNearestAttackableOverlandMobV242(this, range);
          if (tgt) {
            tgt.__v242Provoked = true;
            engageOverlandPackCleanlyV242(this, tgt, null);
          }
        }
        return prevPrim.apply(this, arguments);
      };
    }

    if (typeof CWP.castSkill === 'function' && !CWP.__v242EngageCastHooked) {
      CWP.__v242EngageCastHooked = true;
      var prevCast = CWP.castSkill;
      CWP.castSkill = function (heroArg, skillId, opts) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var sk = (skillId && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(skillId) : null;
        if (h && h.isLocal && this.zone === 'CAMP' && !this.inCombat && sk) {
          var isPureSelfOrAllyHeal = (
            h.classId === 'sanctum_cleric' ||
            sk.weaponId === 'healing_staff' ||
            sk.weaponId === 'healing_rod' ||
            sk.deliveryMode === 'ALLY_HEAL' ||
            sk.deliveryMode === 'PARTY_AURA'
          );
          if (!isPureSelfOrAllyHeal) {
            var tgt = findNearestAttackableOverlandMobV242(this, Math.max(12.0, Number(sk.range || sk.rangeM) || 15.0));
            if (tgt) {
              tgt.__v242Provoked = true;
              engageOverlandPackCleanlyV242(this, tgt, null);
            }
          }
        }
        return prevCast.apply(this, arguments);
      };
    }

    if (typeof document !== 'undefined' && !document.__v242FocusPullBound) {
      document.__v242FocusPullBound = true;
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest('[data-squadorder="FOCUS_TARGET"]')) {
          var w = resolveWorld();
          if (w && w.zone === 'CAMP' && !w.inCombat) {
            var packMob = findNearestAttackableOverlandMobV242(w, 20.0);
            if (packMob) {
              packMob.__v242Provoked = true;
              engageOverlandPackCleanlyV242(w, packMob, 'Squad Order: Vanguard pulling target pack!');
            }
          }
        }
      }, true);
    }

    var curStep = CWP.step || CWP.stepTick;
    if (curStep && !curStep.__v242IsOutermostStep) {
      var prevStepFn = curStep;
      var v242OutermostStep = function (dt) {
        keepVisibleRoamersAtFullFrameRateV242();
        var out = prevStepFn.apply(this, arguments);
        var stepDt = Math.min(0.08, Math.max(0.016, Number(dt) || 0.05));
        stepSmoothPassiveOverlandRoamersV242(this, stepDt);
        stepSquadSynergyAndRoleMiniGamesV242(this, stepDt);
        return out;
      };
      v242OutermostStep.__v242IsOutermostStep = true;
      v242OutermostStep.__v240IsOutermostMasterStep = true;
      if (CWP.step) CWP.step = v242OutermostStep;
      else CWP.stepTick = v242OutermostStep;
    }
  }

  /* ==========================================================================
   * STEP 1C: BULLETPROOF MUSIC STALL WATCHDOG & [NEXT TRACK] GESTURE UNLOCK
   * ========================================================================== */
  function hookAudioContextRegistryV242() {
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC || AC.__v242Tracked) return;
    var OrigAC = AC;
    var TrackedAC = function () {
      var inst = new OrigAC();
      v242.knownAudioContexts.push(inst);
      return inst;
    };
    TrackedAC.prototype = OrigAC.prototype;
    TrackedAC.__v242Tracked = true;
    if (root.AudioContext) root.AudioContext = TrackedAC;
    if (root.webkitAudioContext) root.webkitAudioContext = TrackedAC;
  }

  function resumeAllWebAudioContextsV242() {
    var aud = root.LFGAudio;
    if (aud && aud._mediaNodes && aud._mediaNodes[0] && aud._mediaNodes[0].context) {
      var ctx0 = aud._mediaNodes[0].context;
      if (ctx0.state === 'suspended' && typeof ctx0.resume === 'function') {
        try { ctx0.resume(); } catch (_) {}
      }
    }
    for (var i = 0; i < v242.knownAudioContexts.length; i++) {
      var c = v242.knownAudioContexts[i];
      if (c && c.state === 'suspended' && typeof c.resume === 'function') {
        try { c.resume(); } catch (_) {}
      }
    }
  }

  function syncQuickAudioTrackLabelV242() {
    if (typeof document === 'undefined') return;
    var aud = root.LFGAudio;
    var lbl = document.getElementById('v085-quick-track-lbl');
    var cat = root.LFG_AUDIO_CATALOG || {};
    if (aud && lbl) {
      var meta = aud.currentTrackId ? cat[aud.currentTrackId] : null;
      if (aud.muted) {
        lbl.textContent = 'All Music & SFX Muted (1-Tap to Unmute)';
      } else if (meta && meta.label) {
        lbl.textContent = meta.label;
      }
    }
  }

  function forceKickActiveAudioDeckV242(forceNewTrack) {
    var aud = root.LFGAudio;
    if (!aud) return;
    resumeAllWebAudioContextsV242();

    aud.unlocked = true;
    if (aud.dialogueDucked) {
      var q1 = typeof document !== 'undefined' ? document.getElementById('v090-quest-modal') : null;
      if (!q1 || !q1.classList.contains('active')) {
        if (typeof aud.setDialogueDucking === 'function') aud.setDialogueDucking(false);
        else aud.dialogueDucked = false;
      }
    }

    if (forceNewTrack) {
      if (aud.muted) aud.setMuted(false);
      if (aud.volume <= 0.01) aud.setVolume(0.40);
      if (typeof aud.shuffleNextTrackNow === 'function') {
        aud.shuffleNextTrackNow();
      } else if (typeof aud.cycleJukeboxTrack === 'function') {
        aud.cycleJukeboxTrack();
      }
    }

    var tid = aud.currentTrackId || aud.pendingTrackId || aud._activeWorldTrackId || 'WORLD_REG_01';
    if (!aud.currentTrackId && typeof aud.playTrack === 'function') {
      aud.pendingTrackId = null;
      aud.playTrack(tid, { forceRestart: !!forceNewTrack, fadeMs: 360 });
    }

    var deck = aud.decks && aud.decks[aud.activeDeckIdx];
    if (deck && !aud.muted && aud.volume > 0.005) {
      var targetVol = (typeof aud.getEffectiveVolume === 'function')
        ? aud.getEffectiveVolume(aud.currentTrackId || tid)
        : Math.max(0.15, aud.volume * 0.88);
      if (!aud._fadeRaf || deck.volume < 0.02) {
        deck.volume = targetVol;
      }
      if (deck.paused || deck.ended) {
        if (deck.ended) {
          try { deck.currentTime = 0; } catch (_) {}
        }
        var p = deck.play();
        if (p && typeof p.catch === 'function') {
          p.catch(function () {
            try {
              deck.load();
              deck.volume = targetVol;
              deck.play().catch(function () {});
            } catch (_) {}
          });
        }
      }
    }
    syncQuickAudioTrackLabelV242();
  }

  function installMusicGestureAndStallWatchdogV242() {
    hookAudioContextRegistryV242();
    if (typeof document === 'undefined' || document.__v242AudioWatchdogBound) return;
    document.__v242AudioWatchdogBound = true;

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      if (t.closest('#v085-quick-next-track-btn, [data-lfg-jukebox]')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        forceKickActiveAudioDeckV242(true);
        return;
      }

      var aud = root.LFGAudio;
      if (aud && !aud.muted && aud.volume > 0.005) {
        resumeAllWebAudioContextsV242();
        var deck = aud.decks && aud.decks[aud.activeDeckIdx];
        if (!aud.unlocked || !aud.currentTrackId || (deck && deck.paused)) {
          setTimeout(function () { forceKickActiveAudioDeckV242(false); }, 0);
        }
      }
    }, true);

    document.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t && (t.id === 'v085-quick-vol-slider' || t.hasAttribute('data-lfg-vol-slider'))) {
        setTimeout(function () { forceKickActiveAudioDeckV242(false); }, 0);
      }
    }, true);
  }

  function tickAudioStallWatchdogV242(nowMs) {
    if (nowMs - v242.lastAudioCheckMs < 1500) return;
    v242.lastAudioCheckMs = nowMs;
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;

    var aud = root.LFGAudio;
    if (!aud || !aud.unlocked || aud.muted || aud.volume <= 0.005) {
      v242.stallCount = 0;
      return;
    }

    resumeAllWebAudioContextsV242();
    var deck = aud.decks && aud.decks[aud.activeDeckIdx];
    if (!deck) return;

    if (!aud.currentTrackId) {
      forceKickActiveAudioDeckV242(false);
      return;
    }

    var curT = Number(deck.currentTime) || 0;
    var dur = Number(deck.duration) || 0;
    if (dur > 0 && curT >= dur - 0.25) {
      forceKickActiveAudioDeckV242(true);
      v242.stallCount = 0;
      return;
    }

    if (deck.paused && deck.readyState >= 2) {
      forceKickActiveAudioDeckV242(false);
      return;
    }

    if (v242.lastTrackIdSample === aud.currentTrackId && Math.abs(curT - v242.lastTrackTimeSample) < 0.02 && !deck.paused) {
      v242.stallCount++;
      if (v242.stallCount >= 2) {
        v242.stallCount = 0;
        try {
          deck.load();
          deck.currentTime = curT;
          deck.volume = aud.getEffectiveVolume ? aud.getEffectiveVolume(aud.currentTrackId) : 0.36;
          deck.play().catch(function () {});
        } catch (_) {}
      }
    } else {
      v242.stallCount = 0;
    }

    v242.lastTrackIdSample = aud.currentTrackId;
    v242.lastTrackTimeSample = curT;
  }

  /* ==========================================================================
   * MICRO-STEP 2 OF 4: SINGLE UNIFIED GEAR INSPECTOR, AUTO-SCROLL ON [INSPECT],
   * MEDIEVAL SLOT NOUNS + "SANCTUM CLERIC" STANDARDIZATION, AND FLUSH-LEFT
   * PARTY LIST (left: 2px) SO CHRONICLE & LOOT LOG NEVER OVERLAPS COMPASS/QUEST
   * ========================================================================== */
  var CLASS_ROLE_META_V242 = {
    ironclad_vanguard: { label: 'Ironclad Vanguard', short: 'Vanguard Tank', color: '#f87171', bg: 'rgba(127,29,29,0.88)' },
    sanctum_cleric:    { label: 'Sanctum Cleric',    short: 'Sanctum Cleric', color: '#4ade80', bg: 'rgba(6,95,70,0.88)' },
    arcane_magus:      { label: 'Arcane Magus',      short: 'Arcane Magus', color: '#60a5fa', bg: 'rgba(30,58,138,0.88)' },
    shadow_skirmisher: { label: 'Shadow Skirmisher', short: 'Shadow Skirmisher', color: '#34d399', bg: 'rgba(6,78,59,0.88)' }
  };

  var CLASS_SLOT_NOUNS_V242 = {
    ironclad_vanguard: { HEAD: 'Greathelm', SHOULDERS: 'Pauldrons', CHEST: 'Cuirass', BREECHES: 'Tassets', SHOES: 'Sabatons' },
    sanctum_cleric:    { HEAD: 'Circlet',   SHOULDERS: 'Mantle',    CHEST: 'Vestments', BREECHES: 'Leggings', SHOES: 'Sandals' },
    arcane_magus:      { HEAD: 'Diadem',    SHOULDERS: 'Epaulets',  CHEST: 'Regalia',   BREECHES: 'Chausses', SHOES: 'Slippers' },
    shadow_skirmisher: { HEAD: 'Hood',      SHOULDERS: 'Spaulders', CHEST: 'Brigandine', BREECHES: 'Breeches', SHOES: 'Boots' }
  };

  var WEAPON_NOUNS_V242 = {
    sword_shield:     'Bastion Blade & Kite-Shield',
    defense_iron_rod: 'Bell-Pillar Great-Rod',
    healing_staff:    'World-Bough Healing Staff',
    healing_rod:      'Sanctuary Chalice Scepter',
    fire_staff:       'Solar-Kiln Pyre Staff',
    lightning_staff:  'Fulgurite Storm Staff',
    dual_blades:      'Twin Curved Sabers',
    spear:            'Dragoon Halberd-Spear'
  };

  function injectStep2V242GearAndLeftRailStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v242-step2-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v242-step2-styles';
    st.textContent = [
      /* 2D. Dock Party List Flush to Left Edge (2px) & Shift Chronicle/Loot Log Left of Compass & Quest Bar! */
      'html body #party-frames-wrap,',
      'html body.v086-boss-hud-up #party-frames-wrap,',
      'html body.v100-boss-active #party-frames-wrap,',
      'html body.desktop-mmo-hud #party-frames-wrap {',
      '  top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
      '  left: max(2px, env(safe-area-inset-left, 2px)) !important;',
      '  width: min(145px, 20.5vw) !important;',
      '}',
      'html body #v100-loot-ticker {',
      '  top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
      '  left: calc(max(2px, env(safe-area-inset-left, 2px)) + min(145px, 20.5vw) + 5px) !important;',
      '  width: clamp(104px, calc(50vw - min(21vw, 205px) - min(145px, 20.5vw) - 14px), 178px) !important;',
      '  max-width: calc(50vw - min(21vw, 205px) - min(145px, 20.5vw) - 12px) !important;',
      '}',

      /* 2A. Hide ALL Legacy Children Inside #gd-inspector-card So ONLY #v242-unified-inspector-card Renders! */
      'html body #gd-inspector-card > *:not(#v242-unified-inspector-card) {',
      '  display: none !important;',
      '}',
      '#v242-unified-inspector-card {',
      '  display: flex; flex-direction: column; gap: 7px; width: 100%;',
      '}',
      '@keyframes v242InspPulse {',
      '  0%   { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0.92), 0 0 22px rgba(250, 204, 21, 0.72); border-color: #fef08a; }',
      '  100% { box-shadow: 0 0 0 7px rgba(250, 204, 21, 0), 0 4px 14px rgba(0, 0, 0, 0.75); }',
      '}',
      'html body #gd-inspector-card.v242-insp-flash {',
      '  animation: v242InspPulse 0.85s ease-out 1;',
      '}',
      '.v242-insp-selected-row {',
      '  border-color: #facc15 !important;',
      '  box-shadow: inset 0 0 0 1px rgba(250, 204, 21, 0.52), 0 2px 10px rgba(250, 204, 21, 0.25) !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* 2C. Normalize Item Names (Deduplicate "Sanctuary", Append Medieval Slot Nouns & Scrub "Battle-Cleric") */
  function normalizeMedievalItemDisplayNameV242(it, defaultCid) {
    if (!it || typeof it !== 'object') return 'Six Lands Relic';
    var GS52 = root.LFGGearSets52;
    var cid = it.requiredClassId || it.classId || defaultCid || 'ironclad_vanguard';
    var raw = String(it.itemName || it.name || 'Relic');
    if (GS52 && typeof GS52.scrubRawInstanceCodes === 'function') {
      raw = GS52.scrubRawInstanceCodes(raw);
    }

    /* 1. Replace any "Battle-Cleric" text inside item names/descriptions */
    raw = raw.replace(/Battle-Cleric/gi, 'Sanctum Cleric');

    /* 2. Deduplicate repeated "Sanctuary" / "of First-Bell Sanctuary" biome suffix collisions */
    var sanctMatches = raw.match(/Sanctuary/gi);
    if (sanctMatches && sanctMatches.length >= 2) {
      raw = raw.replace(/\s+of\s+(?:the\s+)?First-Bell\s+Sanctuary$/i, '')
               .replace(/\s+of\s+Ashenhold\s+Sanctuary$/i, '');
    }
    /* Deduplicate adjacent identical words (e.g. "Vestments Vestments") */
    raw = raw.replace(/\b([A-Za-z-]+)\s+\1\b/gi, '$1').replace(/\s{2,}/g, ' ').trim();

    /* 3. Ensure every Armor & Weapon drop has a clear medieval piece noun (fixes "World-Tree Initiate" / "Outrider Cache") */
    var isWpn = !!(it.weaponId || it.weaponArchetypeId || it.kind === 'WEAPON' || String(it.slot || '').toUpperCase() === 'WEAPON');
    if (isWpn) {
      var wArch = String(it.weaponId || it.weaponArchetypeId || '');
      if (wArch === 'fire_staff' && /fulgurite|storm-weaver|lightning/i.test(raw)) {
        raw = raw.replace(/Fulgurite\s+Storm-Weaver/gi, 'Solar-Kiln Pyre').replace(/Storm-Weaver/gi, 'Ember-Weaver').replace(/Fulgurite/gi, 'Smoked-Copper');
      } else if (wArch === 'lightning_staff' && /pyre|solar-kiln|fire\s+staff/i.test(raw)) {
        raw = raw.replace(/Solar-Kiln\s+Pyre/gi, 'Fulgurite Storm').replace(/Fire\s+Staff/gi, 'Storm Staff');
      }
      if (wArch && wArch !== 'bare_fists') {
        var hasWpnNoun = /sword|blade|saber|shield|rod|scepter|staff|greatstaff|spear|halberd|glaive|lance|pike|bow|dagger/i.test(raw);
        if (!hasWpnNoun && WEAPON_NOUNS_V242[wArch]) {
          raw = raw + ' ' + WEAPON_NOUNS_V242[wArch];
        }
      }
    } else {
      var sl = String(it.slot || 'CHEST').toUpperCase();
      var hasArmNoun = /helm|greathelm|circlet|diadem|crown|hood|cowl|mask|visor|pauldron|mantle|epaulet|spaulder|shoulder|cuirass|vestment|regalia|robe|tunic|brigandine|jerkin|hauberk|armor|plate|mail|chest|coat|greave|legging|chausse|breech|tasset|trouser|guard|sabaton|sandal|slipper|boot|shoe|tread/i.test(raw);
      if (!hasArmNoun) {
        var nounTable = CLASS_SLOT_NOUNS_V242[cid] || CLASS_SLOT_NOUNS_V242.ironclad_vanguard;
        var slotNoun = nounTable[sl] || 'Relic';
        /* Replace generic "Cache" suffix if a chest drop was named "Outrider Cache" */
        raw = raw.replace(/\s+Cache$/i, '');
        raw = raw + ' ' + slotNoun;
      }
    }

    it.name = raw;
    it.itemName = raw;
    return raw;
  }

  function sanitizeAllProfileItemsAndRoleLabelsV242(ss) {
    if (!ss || !ss.profile) return;
    var p = ss.profile;
    var activeCid = p.activeClassId || 'ironclad_vanguard';

    /* Fix POT_MAGICKA description in LFGGearSets52 if present */
    var GS52 = root.LFGGearSets52;
    if (GS52 && GS52.COLLECTIBLE_POTIONS_CATALOG && GS52.COLLECTIBLE_POTIONS_CATALOG.POT_MAGICKA) {
      var pm = GS52.COLLECTIBLE_POTIONS_CATALOG.POT_MAGICKA;
      if (pm.desc && pm.desc.indexOf('Battle-Cleric') >= 0) {
        pm.desc = pm.desc.replace(/Battle-Cleric/g, 'Sanctum Cleric');
      }
    }

    var fixItem = function (it, fallbackCid) {
      if (!it || typeof it !== 'object') return;
      normalizeMedievalItemDisplayNameV242(it, fallbackCid);
      /* Strip bogus GRAND_TRIAL tier from any item below Hero Lv.50 so Lv.6 weapons NEVER claim to be Raid drops! */
      var iLv = Math.max(1, Number(it.itemLevel || it.level) || 1);
      if (it.setTier === 'GRAND_TRIAL' && iLv < 48) {
        var sDef = (it.setId && GS52 && GS52.SETS_52_MAP) ? GS52.SETS_52_MAP.get(it.setId) : null;
        if (!sDef || sDef.setTier !== 'GRAND_TRIAL') {
          it.setTier = /reliquary|chantry|cistern|citadel|barrow|ziggurat|bastion|dungeon/i.test(String(it.originPlace || '')) ? 'DUNGEON' : 'OVERLAND';
        }
      }
    };

    if (p.equippedWeapons) {
      Object.keys(p.equippedWeapons).forEach(function (k) { fixItem(p.equippedWeapons[k], k); });
    }
    if (p.equippedArmor) {
      Object.keys(p.equippedArmor).forEach(function (k) {
        var arm = p.equippedArmor[k] || {};
        Object.keys(arm).forEach(function (sl) { fixItem(arm[sl], k); });
      });
    }
    if (Array.isArray(p.inventory)) {
      for (var i = 0; i < p.inventory.length; i++) fixItem(p.inventory[i], activeCid);
    }
    if (Array.isArray(p.houseVault)) {
      for (var j = 0; j < p.houseVault.length; j++) fixItem(p.houseVault[j], activeCid);
    }

    /* Replace any rendered "Battle-Cleric" text inside open Gear Drawer pills */
    if (typeof document !== 'undefined') {
      var gd = document.getElementById('gear-drawer');
      if (gd && gd.classList.contains('open')) {
        var nodes = gd.querySelectorAll('.v13-role-emblem-pill, span, strong, div');
        for (var ni = 0; ni < nodes.length; ni++) {
          var nd = nodes[ni];
          if (nd.children && nd.children.length === 0 && nd.textContent && nd.textContent.indexOf('Battle-Cleric') >= 0) {
            nd.textContent = nd.textContent.replace(/Battle-Cleric/g, 'Sanctum Cleric');
          } else if (nd.classList && nd.classList.contains('v13-role-emblem-pill') && nd.innerHTML.indexOf('Battle-Cleric') >= 0) {
            nd.innerHTML = nd.innerHTML.replace(/Battle-Cleric/g, 'Sanctum Cleric');
          }
        }
      }
    }
  }

  /* 2A & 2B: Single Unified Gear Inspector + Smooth Scroll Into View on [Inspect] */
  function resolveInspectedTargetItemV242(ss, cid) {
    if (!ss || !ss.profile) return { item: null, inBag: false, isEquipped: false };
    var p = ss.profile;
    var GS52 = root.LFGGearSets52;
    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var bag = Array.isArray(p.inventory) ? p.inventory : [];
    var vault = Array.isArray(p.houseVault) ? p.houseVault : [];

    var wantId = v242.selectedInspectId || (GS52 && GS52.state && GS52.state.lastInspectedItemId) || '';

    var matchId = function (it, idStr) {
      return !!(it && idStr && (it.itemId === idStr || it.id === idStr));
    };

    if (wantId) {
      for (var bi = 0; bi < bag.length; bi++) {
        if (matchId(bag[bi], wantId)) return { item: bag[bi], inBag: true, isEquipped: false };
      }
      if (wantId === 'WEAPON' && eqW) return { item: eqW, inBag: false, isEquipped: true };
      if (matchId(eqW, wantId)) return { item: eqW, inBag: false, isEquipped: true };
      var slots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
      for (var si = 0; si < slots.length; si++) {
        var sl = slots[si];
        if (wantId === sl && eqA[sl]) return { item: eqA[sl], inBag: false, isEquipped: true };
        if (matchId(eqA[sl], wantId)) return { item: eqA[sl], inBag: false, isEquipped: true };
      }
      for (var vi = 0; vi < vault.length; vi++) {
        if (matchId(vault[vi], wantId)) return { item: vault[vi], inBag: false, isEquipped: false, inVault: true };
      }
    }

    /* Default fallback when opening Gear Drawer fresh: first active-class bag upgrade or equipped weapon */
    var classBag = bag.filter(function (x) {
      return x && (!GS52 || !GS52.isItemForHeroClass || GS52.isItemForHeroClass(x, cid));
    });
    if (classBag[0]) {
      v242.selectedInspectId = classBag[0].itemId || classBag[0].id || '';
      return { item: classBag[0], inBag: true, isEquipped: false };
    }
    if (eqW) {
      v242.selectedInspectId = eqW.itemId || eqW.id || 'WEAPON';
      return { item: eqW, inBag: false, isEquipped: true };
    }
    return { item: eqA.CHEST || null, inBag: false, isEquipped: !!eqA.CHEST };
  }

  function resolveAccurateSourceTierBadgeV242(it, sDef, wRelSpec, isWpn) {
    var heroLvReq = Math.max(1, Number(it && (it.itemLevel || it.level)) || 1);
    if (isWpn && wRelSpec && (it.isWeaponRelic2pc || it.weaponRelicId)) {
      return { label: '2/2 Weapon Relic', color: '#facc15' };
    }
    var trueTier = sDef ? sDef.setTier : String((it && it.setTier) || 'OVERLAND').toUpperCase();
    if (trueTier === 'GRAND_TRIAL' && heroLvReq >= 48) {
      return { label: 'Weekly Grand Trial Raid Set', color: '#facc15' };
    }
    var originLow = String((it && it.originPlace) || '').toLowerCase();
    if (trueTier === 'DUNGEON' || /reliquary|chantry|cistern|citadel|crag|barrow|ziggurat|foundry|bastion|watchkeep|vault|cathedral|dungeon/.test(originLow)) {
      return { label: isWpn ? '4-Hero Dungeon Weapon' : '4-Hero Dungeon Set', color: '#c084fc' };
    }
    if (/grotto|delve|cavern|hollow|cave/.test(originLow)) {
      return { label: 'Cave Mini-Boss Set', color: '#38bdf8' };
    }
    if (it && (it.isRagtag || it.rarity === 'RAGTAG_WORN' || it.rarity === 'STARTER')) {
      return { label: 'Initiate Starter Gear', color: '#94a3b8' };
    }
    return { label: isWpn ? 'Overland Class Weapon' : 'Overland 5-Piece Set', color: '#34d399' };
  }

  function equipBagItemAuthoritativelyV242(ss, w, bagItem, cid) {
    if (!ss || !ss.profile || !bagItem) return false;
    if (w && w.inCombat) {
      showToastV242('Finish active combat before swapping equipped gear!');
      return false;
    }
    var p = ss.profile;
    var targetId = bagItem.itemId || bagItem.id;
    var isWpn = !!(bagItem.weaponId || bagItem.weaponArchetypeId || bagItem.kind === 'WEAPON' || String(bagItem.slot || '').toUpperCase() === 'WEAPON');

    var r = (typeof ss.equipInventoryItemOutOfCombat === 'function')
      ? ss.equipInventoryItemOutOfCombat(targetId, false)
      : null;

    var stillInBag = (p.inventory || []).some(function (x) { return x && (x.itemId === targetId || x.id === targetId); });
    if ((!r || r.ok === false) || stillInBag) {
      var idx = (p.inventory || []).findIndex(function (x) { return x && (x.itemId === targetId || x.id === targetId); });
      if (idx >= 0) {
        var picked = p.inventory.splice(idx, 1)[0];
        if (isWpn) {
          if (!p.equippedWeapons) p.equippedWeapons = {};
          var prevW = p.equippedWeapons[cid];
          p.equippedWeapons[cid] = picked;
          if (!p.equippedWeaponByClass) p.equippedWeaponByClass = {};
          p.equippedWeaponByClass[cid] = picked;
          if (prevW && !prevW.isRagtag && prevW.rarity !== 'RAGTAG_WORN' && prevW.weaponId !== 'bare_fists') {
            p.inventory.push(prevW);
          }
        } else {
          var slKey = String(picked.slot || 'CHEST').toUpperCase();
          if (!p.equippedArmor) p.equippedArmor = {};
          if (!p.equippedArmor[cid]) p.equippedArmor[cid] = {};
          var prevA = p.equippedArmor[cid][slKey];
          p.equippedArmor[cid][slKey] = picked;
          if (prevA && !prevA.isRagtag && prevA.rarity !== 'RAGTAG_WORN') {
            p.inventory.push(prevA);
          }
        }
        ss.save();
      }
    }

    if (w && typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
    if (w && typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
    showToastV242('Equipped [' + normalizeMedievalItemDisplayNameV242(bagItem, cid) + ']!');
    return true;
  }

  function renderUnifiedSingleGearInspectorV242(forceRebuild) {
    if (typeof document === 'undefined') return;
    injectStep2V242GearAndLeftRailStyles();

    var gd = document.getElementById('gear-drawer');
    var insp = document.getElementById('gd-inspector-card');
    if (!gd || !gd.classList.contains('open') || !insp) return;

    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!ss || !ss.profile) return;

    sanitizeAllProfileItemsAndRoleLabelsV242(ss);

    if (v242.inspectorHidden) {
      insp.style.display = 'none';
      return;
    }

    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
    var heroLv = Math.max(1, Number(cp && cp.level) || 1);
    var GS52 = root.LFGGearSets52;
    var Eng = root.LFGEngine;
    var TU = root.LFGTomeUi11C;

    var resolved = resolveInspectedTargetItemV242(ss, cid);
    var it = resolved.item;
    if (!it) {
      insp.style.display = 'none';
      return;
    }

    insp.style.display = 'flex';
    var itemId = it.itemId || it.id || '';
    var itemTitle = normalizeMedievalItemDisplayNameV242(it, cid);

    /* Highlight the currently inspected row in Equipped Slots & Carry Bag */
    var allRows = gd.querySelectorAll('[data-inspectid], [data-inspectbag]');
    for (var ri = 0; ri < allRows.length; ri++) {
      var rid = allRows[ri].getAttribute('data-inspectbag') || allRows[ri].getAttribute('data-inspectid') || '';
      var isMatch = !!(rid && (rid === itemId || (rid === 'WEAPON' && resolved.isEquipped && it.weaponId)));
      allRows[ri].classList.toggle('v242-insp-selected-row', isMatch);
    }

    var isWpn = !!(it.weaponId || it.weaponArchetypeId || it.kind === 'WEAPON' || String(it.slot || '').toUpperCase() === 'WEAPON');
    var slotKey = isWpn ? 'WEAPON' : String(it.slot || 'CHEST').toUpperCase();
    var wArch = String(it.weaponId || it.weaponArchetypeId || '');
    var wRelSpec = (isWpn && GS52 && GS52.WEAPON_2PC_RELIC_CATALOG) ? GS52.WEAPON_2PC_RELIC_CATALOG[wArch] : null;
    var sDef = (!isWpn && it.setId && GS52 && GS52.SETS_52_MAP) ? GS52.SETS_52_MAP.get(it.setId) : null;

    var rarColors = {
      RAGTAG_WORN: '#94a3b8',
      STARTER: '#94a3b8',
      COMMON_IRON: '#34d399',
      RARE_BLUE: '#38bdf8',
      EPIC_PURPLE: '#c084fc',
      LEGENDARY_GOLD: '#facc15'
    };
    var rarLabels = {
      RAGTAG_WORN: 'Initiate Worn',
      STARTER: 'Initiate Starter',
      COMMON_IRON: 'Common (Bell-Iron)',
      RARE_BLUE: 'Rare (Sapphire)',
      EPIC_PURPLE: 'Epic (Amethyst)',
      LEGENDARY_GOLD: 'Legendary (Sovereign Gold)'
    };
    var rarKey = String(it.rarity || 'COMMON_IRON').toUpperCase();
    var rarCol = rarColors[rarKey] || '#cbd5e1';
    var rarLbl = rarLabels[rarKey] || rarKey;

    var tierBadge = resolveAccurateSourceTierBadgeV242(it, sDef, wRelSpec, isWpn);
    var roleMeta = CLASS_ROLE_META_V242[it.requiredClassId || it.classId || cid] || CLASS_ROLE_META_V242[cid];
    var lvLabel = (GS52 && GS52.formatItemEffectiveLevelLabel)
      ? GS52.formatItemEffectiveLevelLabel(it)
      : ('Lv. ' + Math.max(1, Number(it.itemLevel || it.level) || 1));

    /* Compute transparent stat line & rating comparison vs currently equipped piece in that slot */
    var eqComp = isWpn
      ? ((p.equippedWeapons && p.equippedWeapons[cid]) || null)
      : ((p.equippedArmor && p.equippedArmor[cid] && p.equippedArmor[cid][slotKey]) || null);

    var atkVal = Number(it.atk || it.atkBonus) || 0;
    var defVal = Number(it.def || it.defBonus) || 0;
    var hpVal  = Number(it.hpBonus) || 0;
    var resVal = Number(it.resBonus) || 0;
    var basePwr = isWpn ? (Number(it.basePower) || 100) : 0;

    var scorePiece = function (piece) {
      if (!piece || piece.isRagtag || piece.rarity === 'RAGTAG_WORN') return 0;
      var pW = !!(piece.weaponId || piece.weaponArchetypeId || piece.kind === 'WEAPON');
      return (pW ? (Number(piece.basePower) || 100) : 0) +
             (Number(piece.atk || piece.atkBonus) || 0) * 1.5 +
             (Number(piece.def || piece.defBonus) || 0) * 1.2 +
             (Number(piece.hpBonus) || 0) * 0.12;
    };
    var diffScore = Math.round(scorePiece(it) - scorePiece(eqComp));

    var isClassValid = !GS52 || !GS52.isItemForHeroClass || GS52.isItemForHeroClass(it, cid);
    var canEquipNow = !!(resolved.inBag && isClassValid && (!w || !w.inCombat));

    var sig = [
      itemId, itemTitle, rarKey, !!it.locked, resolved.inBag, resolved.isEquipped,
      heroLv, atkVal, defVal, hpVal, basePwr, p.gold, p.aetherIronOre, p.temperingFlux,
      p.resonantCatalysts, p.sovereignTemperingSeals, !!(w && w.inCombat)
    ].join('|');

    var box = document.getElementById('v242-unified-inspector-card');
    if (!box) {
      box = document.createElement('div');
      box.id = 'v242-unified-inspector-card';
      insp.appendChild(box);
    } else if (!forceRebuild && v242.lastInspectorSig === sig) {
      return;
    }
    v242.lastInspectorSig = sig;
    insp.classList.toggle('v13-item-locked', !!it.locked);

    var artUrl = (TU && typeof TU.getDistinctGearArtworkDataUrl === 'function')
      ? TU.getDistinctGearArtworkDataUrl(it)
      : '';

    /* Count how many pieces of this 5-piece armor set are currently worn */
    var wornSetCnt = 0;
    if (sDef && p.equippedArmor && p.equippedArmor[cid]) {
      var armMap = p.equippedArmor[cid];
      ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'].forEach(function (sk) {
        if (armMap[sk] && armMap[sk].setId === sDef.setId) wornSetCnt++;
      });
    }

    var pwrWord = (cid === 'sanctum_cleric') ? 'Healing Power' : (cid === 'arcane_magus' ? 'Magic Power' : 'Weapon Power');
    var statChips = [];
    if (isWpn && basePwr > 0) statChips.push('Base ' + pwrWord + ': ' + basePwr);
    if (atkVal > 0) statChips.push('+' + atkVal + ' ' + (cid === 'sanctum_cleric' ? 'Mend Pwr' : 'Power'));
    if (defVal > 0) statChips.push('+' + defVal + ' Armor');
    if (hpVal > 0)  statChips.push('+' + hpVal + ' Max HP');
    if (resVal > 0) statChips.push('+' + resVal + ' ' + (cid === 'sanctum_cleric' || cid === 'arcane_magus' ? 'Magicka' : 'Stamina'));
    if (it.affixDesc) statChips.push(String(it.affixDesc).replace(/Battle-Cleric/gi, 'Sanctum Cleric'));

    /* Upgrade / Sync / Reroll action buttons (cleanly wired to SaveStore) */
    var iLvCur = Math.max(1, Number(it.itemLevel || it.level) || 1);
    var canSyncLv = (!it.isRagtag && rarKey !== 'RAGTAG_WORN' && iLvCur < heroLv);
    var isOverlandTemperable = (!it.isRagtag && rarKey !== 'RAGTAG_WORN' && rarKey !== 'LEGENDARY_GOLD' &&
                                (!sDef || sDef.setTier === 'OVERLAND') && !it.rarityLockedByContent);
    var temperGateLv = rarKey === 'COMMON_IRON' ? 15 : (rarKey === 'RARE_BLUE' ? 35 : 50);
    var canSealAscend = (!isOverlandTemperable && rarKey === 'EPIC_PURPLE' && heroLv >= 50 && (Number(p.sovereignTemperingSeals) || 0) >= 1);

    var originClean = it.originPlace ? ((GS52 && GS52.scrubRawInstanceCodes) ? GS52.scrubRawInstanceCodes(it.originPlace) : it.originPlace) : 'Six Lands';

    box.innerHTML =
      /* Row 1: Artwork + Item Name + Slot/Tier/Role Badges + Action Buttons */
      '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:9px;flex-wrap:wrap;">' +
        '<div style="display:flex;align-items:center;gap:9px;min-width:0;flex:1;">' +
          (artUrl ? ('<img src="' + artUrl + '" alt="" style="width:48px;height:48px;border-radius:8px;border:1.5px solid ' + rarCol + ';flex-shrink:0;background:#090814;" />') : '') +
          '<div style="min-width:0;flex:1;">' +
            '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;">' +
              '<span class="pill" style="padding:1px 6px;font-size:8.5px;border-color:' + tierBadge.color + ';color:' + tierBadge.color + ';">' + esc(tierBadge.label) + '</span>' +
              '<span class="pill" style="padding:1px 6px;font-size:8.5px;color:#fde68a;">' + esc(isWpn ? 'WEAPON' : ('ARMOR: ' + slotKey)) + '</span>' +
              '<span class="pill" style="padding:1px 6px;font-size:8.5px;background:' + roleMeta.bg + ';border-color:' + roleMeta.color + ';color:#fffbeb;">' + esc(roleMeta.short) + '</span>' +
              (it.locked ? '<span class="v13-lock-badge-red">&#128274; LOCKED</span>' : '') +
            '</div>' +
            '<div style="font-size:13px;font-weight:900;color:' + rarCol + ';margin-top:3px;line-height:1.22;">' + esc(itemTitle) + '</div>' +
            '<div style="font-size:9.3px;color:#cbd5e1;margin-top:2px;">' +
              '<strong>' + esc(lvLabel) + '</strong> &bull; <span style="color:' + rarCol + ';">' + esc(rarLbl) + '</span> &bull; <span style="color:#94a3b8;">Source: ' + esc(originClean) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">' +
          (resolved.inBag
            ? ('<button type="button" class="btn primary" id="v242-insp-equip-btn"' + (!canEquipNow ? ' disabled' : '') +
               ' style="background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;padding:5px 11px;font-size:10.2px;">&#9876; Equip Now</button>')
            : (resolved.isEquipped
                ? '<span class="pill" style="color:#4ade80;border-color:#4ade80;font-size:9px;">EQUIPPED</span>'
                : '')) +
          (!resolved.isEquipped && diffScore !== 0
            ? ('<span class="pill" style="font-size:8.8px;color:' + (diffScore > 0 ? '#4ade80;border-color:#4ade80' : '#fca5a5;border-color:#f87171') + ';">' +
               (diffScore > 0 ? ('+' + diffScore + ' UP') : (diffScore + ' Rating')) + '</span>')
            : '') +
          '<button type="button" class="btn" id="v242-insp-lock-btn" style="padding:4px 8px;font-size:9.3px;' +
            (it.locked ? 'background:#991b1b;border-color:#fca5a5;color:#fff;' : '') + '">' +
            (it.locked ? '&#128274; Unlock' : '&#128275; Lock') + '</button>' +
          '<button type="button" class="btn v100-red-close-btn" id="v242-insp-close-btn" title="Hide Inspector" style="padding:3px 7px;font-size:9.5px;">&#10005;</button>' +
        '</div>' +
      '</div>' +

      /* Row 2: Clean Single-Block Item Stats */
      '<div style="font-size:10.6px;font-weight:800;color:#f8fafc;background:rgba(15,23,42,0.82);border:1px solid rgba(148,163,184,0.28);border-radius:7px;padding:5px 8px;">' +
        esc(statChips.length > 0 ? statChips.join('  |  ') : 'Traveler Starter Gear') +
      '</div>' +

      /* Row 3: Authentic Set Bonus OR 2/2 Weapon Relic Block (NEVER shows fake Raid set!) */
      (sDef
        ? ('<div style="font-size:9.3px;color:#cbd5e1;background:rgba(12,18,34,0.88);border-left:3px solid ' + tierBadge.color + ';border-radius:6px;padding:5px 8px;line-height:1.38;">' +
             '<div style="display:flex;justify-content:space-between;align-items:center;">' +
               '<strong style="color:#fde047;font-size:10.2px;">' + esc(sDef.displayName) + ' (' + wornSetCnt + '/5 Equipped)</strong>' +
               '<span style="font-size:8.6px;color:#93c5fd;">5-Piece Armor Set</span>' +
             '</div>' +
             '<div style="color:' + (wornSetCnt >= 3 ? '#86efac' : '#cbd5e1') + ';margin-top:2px;"><strong>(3/5 Bonus):</strong> ' + esc(sDef.threePiece.desc) + '</div>' +
             '<div style="color:' + (wornSetCnt >= 5 ? '#fde047' : '#94a3b8') + ';"><strong>(5/5 Proc):</strong> ' + esc(sDef.fivePiece.displayName + ' -- ' + sDef.fivePiece.desc) + '</div>' +
           '</div>')
        : (wRelSpec
            ? ('<div style="font-size:9.3px;color:#bbf7d0;background:rgba(12,18,34,0.88);border-left:3px solid #facc15;border-radius:6px;padding:5px 8px;line-height:1.36;">' +
                 '<div style="color:#fde047;font-weight:900;">' + esc(wRelSpec.displayName) + '</div>' +
                 '<div><strong>' + esc(wRelSpec.bonusTitle) + ':</strong> ' + esc(wRelSpec.bonusDesc) + '</div>' +
               '</div>')
            : '')) +

      /* Row 4: Upgrade / Level-Sync / Reroll Perk Controls */
      (!it.isRagtag && rarKey !== 'RAGTAG_WORN'
        ? ('<div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;padding-top:2px;">' +
             (canSyncLv
               ? ('<button type="button" class="btn primary" id="v242-insp-sync-btn" style="font-size:9.4px;padding:3px 8px;">Sync Lv.' + iLvCur + ' &rarr; Lv.' + heroLv + '</button>')
               : ('<span class="pill" style="font-size:8.6px;color:#86efac;">Synced (' + esc(lvLabel) + ')</span>')) +
             (isOverlandTemperable
               ? ('<button type="button" class="btn' + (heroLv >= temperGateLv ? ' primary' : '') + '" id="v242-insp-temper-btn" style="font-size:9.4px;padding:3px 8px;">' +
                  (heroLv >= temperGateLv ? 'Upgrade Rarity (Cinder-Ash)' : ('Upgrade Rarity (Unlocks Lv.' + temperGateLv + '+)')) + '</button>')
               : (canSealAscend
                   ? '<button type="button" class="btn primary" id="v242-insp-seal-btn" style="font-size:9.4px;padding:3px 8px;">Spend 1 Sovereign Seal &rarr; Gold</button>'
                   : (rarKey === 'LEGENDARY_GOLD'
                       ? '<span class="pill" style="font-size:8.6px;color:#fde047;">Max Legendary Gold</span>'
                       : '<span style="font-size:8.6px;color:#94a3b8;">Dungeon Tier Rarity (Vet = Purple, Vet+5 = Gold)</span>'))) +
             (it.weaponId !== 'bare_fists'
               ? '<button type="button" class="btn" id="v242-insp-reroll-btn" style="font-size:9.3px;padding:3px 8px;">Reroll Bonus Perk (6 Ash + 1 Amber)</button>'
               : '') +
           '</div>')
        : '');

    /* Bind Unified Inspector Action Buttons */
    var eqBtn = document.getElementById('v242-insp-equip-btn');
    if (eqBtn && resolved.inBag) {
      eqBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        if (equipBagItemAuthoritativelyV242(ss, w, it, cid)) {
          v242.lastInspectorSig = '';
          if (GS52 && GS52.state) GS52.state.armoryDirty = true;
          renderUnifiedSingleGearInspectorV242(true);
        }
      });
    }

    var lkBtn = document.getElementById('v242-insp-lock-btn');
    if (lkBtn) {
      lkBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        it.locked = !it.locked;
        ss.save();
        showToastV242(it.locked ? 'Item LOCKED (protected from salvage & deconstruction).' : 'Item Unlocked.');
        v242.lastInspectorSig = '';
        renderUnifiedSingleGearInspectorV242(true);
      });
    }

    var clBtn = document.getElementById('v242-insp-close-btn');
    if (clBtn) {
      clBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        v242.inspectorHidden = true;
        if (GS52 && GS52.state) GS52.state.inspectorClosed = true;
        insp.style.display = 'none';
      });
    }

    var syBtn = document.getElementById('v242-insp-sync-btn');
    if (syBtn && typeof ss.syncItemToHeroLevel === 'function') {
      syBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var sr = ss.syncItemToHeroLevel(itemId, !!(w && w.inCombat));
        if (sr && sr.ok) {
          if (w && w.rebuildLocalStatsAfterLoot) w.rebuildLocalStatsAfterLoot(true);
          showToastV242('Synced ' + itemTitle + ' to Lv.' + sr.newLevel + '!');
          v242.lastInspectorSig = '';
          renderUnifiedSingleGearInspectorV242(true);
        } else if (sr && sr.reason) showToastV242(sr.reason);
      });
    }

    var tmBtn = document.getElementById('v242-insp-temper-btn');
    if (tmBtn && typeof ss.temperUpgradeItemRarity === 'function') {
      tmBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var city = (document.getElementById('gd-city-biome-select') || {}).value || 'CITY_01_ASHENHOLD';
        var tr = ss.temperUpgradeItemRarity(itemId, !!(w && w.inCombat), city);
        if (tr && tr.ok) {
          if (w && w.rebuildLocalStatsAfterLoot) w.rebuildLocalStatsAfterLoot(true);
          showToastV242('Upgraded ' + normalizeMedievalItemDisplayNameV242(it, cid) + ' -> ' + (rarLabels[it.rarity] || it.rarity) + '!');
          v242.lastInspectorSig = '';
          renderUnifiedSingleGearInspectorV242(true);
        } else if (tr && tr.reason) showToastV242(tr.reason);
      });
    }

    var slBtn = document.getElementById('v242-insp-seal-btn');
    if (slBtn && GS52 && typeof GS52.upgradeDungeonPurpleWithSovereignSeal === 'function') {
      slBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var sr2 = GS52.upgradeDungeonPurpleWithSovereignSeal(ss, itemId, !!(w && w.inCombat));
        showToastV242(sr2.ok ? ('Ascended ' + itemTitle + ' to Legendary Gold!') : sr2.reason);
        v242.lastInspectorSig = '';
        renderUnifiedSingleGearInspectorV242(true);
      });
    }

    var rfBtn = document.getElementById('v242-insp-reroll-btn');
    if (rfBtn && typeof ss.reforgeItemAffix === 'function') {
      rfBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var city = (document.getElementById('gd-city-biome-select') || {}).value || 'CITY_01_ASHENHOLD';
        var rr = ss.reforgeItemAffix(itemId, !!(w && w.inCombat), city);
        if (rr && rr.ok) {
          normalizeMedievalItemDisplayNameV242(it, cid);
          if (w && w.rebuildLocalStatsAfterLoot) w.rebuildLocalStatsAfterLoot(true);
          showToastV242('Rerolled bonus stat perk on ' + it.itemName + '!');
          v242.lastInspectorSig = '';
          renderUnifiedSingleGearInspectorV242(true);
        } else if (rr && rr.reason) showToastV242(rr.reason);
      });
    }
  }

  function scrollGearDrawerToInspectorV242() {
    if (typeof document === 'undefined') return;
    var gd = document.getElementById('gear-drawer');
    var insp = document.getElementById('gd-inspector-card');
    if (!gd || !insp || insp.style.display === 'none') return;

    var gdRect = gd.getBoundingClientRect();
    var inRect = insp.getBoundingClientRect();
    /* Scroll smoothly whenever Inspector top is scrolled out of the visible upper area of #gear-drawer */
    if (inRect.top < gdRect.top + 36 || inRect.bottom > gdRect.bottom - 24) {
      var targetTop = Math.max(0, gd.scrollTop + (inRect.top - gdRect.top) - 44);
      try {
        gd.scrollTo({ top: targetTop, behavior: 'smooth' });
      } catch (_) {
        gd.scrollTop = targetTop;
      }
    }
    insp.classList.remove('v242-insp-flash');
    void insp.offsetWidth;
    insp.classList.add('v242-insp-flash');
  }

  function installGearInspectAutoScrollAndHooksV242() {
    injectStep2V242GearAndLeftRailStyles();
    if (typeof document === 'undefined' || document.__v242GearHooksBound) return;
    document.__v242GearHooksBound = true;

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      if (t.closest('#armory-open-btn')) {
        v242.inspectorHidden = false;
        v242.lastInspectorSig = '';
        setTimeout(function () { renderUnifiedSingleGearInspectorV242(true); }, 15);
        setTimeout(function () { renderUnifiedSingleGearInspectorV242(true); }, 65);
        return;
      }

      /* Direct 1-tap [Equip] buttons inside Carry Bag rows */
      var quickEq = t.closest('[data-v14quickeq], [data-equipbag]');
      if (quickEq && t.closest('#gear-drawer')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var eqId = quickEq.getAttribute('data-v14quickeq') || quickEq.getAttribute('data-equipbag') || '';
        var ss = resolveSaveStore();
        var w = resolveWorld();
        if (ss && ss.profile && eqId) {
          var cid = ss.profile.activeClassId || 'ironclad_vanguard';
          var bagIt = (ss.profile.inventory || []).find(function (x) { return x && (x.itemId === eqId || x.id === eqId); });
          if (bagIt && equipBagItemAuthoritativelyV242(ss, w, bagIt, cid)) {
            v242.selectedInspectId = eqId;
            v242.inspectorHidden = false;
            if (root.LFGGearSets52 && root.LFGGearSets52.state) {
              root.LFGGearSets52.state.lastInspectedItemId = eqId;
              root.LFGGearSets52.state.inspectorClosed = false;
            }
            v242.lastInspectorSig = '';
            setTimeout(function () { renderUnifiedSingleGearInspectorV242(true); }, 20);
          }
        }
        return;
      }

      /* Clicking any Equipped Row or Carry Bag Row to Inspect -> Update Single Inspector & Smooth-Scroll Up! */
      var inspRow = t.closest('[data-inspectid], [data-inspectbag]');
      if (inspRow && t.closest('#gear-drawer')) {
        /* Ignore clicks on Lock / Vault / Withdraw sub-buttons inside the row */
        if (t.closest('button')) return;
        var pickedId = inspRow.getAttribute('data-inspectbag') || inspRow.getAttribute('data-inspectid') || '';
        if (pickedId) {
          v242.selectedInspectId = pickedId;
          v242.inspectorHidden = false;
          v242.lastInspectorSig = '';
          if (root.LFGGearSets52 && root.LFGGearSets52.state) {
            root.LFGGearSets52.state.lastInspectedItemId = pickedId;
            root.LFGGearSets52.state.inspectorClosed = false;
          }
          setTimeout(function () {
            renderUnifiedSingleGearInspectorV242(true);
            scrollGearDrawerToInspectorV242();
          }, 24);
        }
      }
    }, true);
  }

  /* ==========================================================================
   * MICRO-STEP 3 OF 4:
   * - 3A. SKILL MORPH A / MORPH B DEFINITION PREVIEW BEFORE SPENDING 1 SP
   * - 3B. 120-SKILL & 240-MORPH COPYRIGHT-SAFE DARK-MEDIEVAL RENAME PASS
   * - 3C. FULL-WIDTH ARTISAN SHOP (RIGHT-SIDE 3D HOUSE PANE REMOVED) +
   *       12 NEW DISTINCT SIX LANDS 3D FURNISHINGS & COMBO BUNDLES
   * ========================================================================== */

  function fnvHashV242(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  /* --------------------------------------------------------------------------
   * 3B. COPYRIGHT-SAFE DARK-MEDIEVAL ABILITY & MORPH RENAME CATALOG
   *     Replaces Elder Scrolls Online ability/morph names & phrases across all
   *     120 skills and 240 morphs while preserving internal skillId keys!
   * -------------------------------------------------------------------------- */
  var EXACT_SKILL_NAME_REMAP_V242 = {
    'arcane missile': 'Astral Prism Volley',
    'crushing force pulse': 'Prismatic Convergence Ray',
    'astral funnel': 'Siphoning Star-Conduit',
    'astral empower': 'High-Spire Resonance',
    'pyre bolt': 'Solar-Kiln Pyre Bolt',
    'wall of cinders': 'Rampart of Solar Embers',
    'void singularity': 'Abyssal Singularity',
    'aether blink': 'Fulgurite Flash-Step',
    'combustion detonate': 'Qadiran Cinder Detonation',
    /* Sanctum Cleric / Healing Staff / Healing Rod */
    'breath of life': 'Choir\'s Twin Benediction',
    'rushed ceremony': 'Urgent Votive Rite',
    'honor the dead': 'Mercy of the Fallen',
    'mending touch': 'Votive Laying of Hands',
    'healing springs': 'Wellspring of the Canopy',
    'healing springs of the world-tree': 'Wellspring of the Canopy',
    'grand healing': 'Sovereign Canopy Wellspring',
    'illustrious healing': 'Luminous Bough Wellspring',
    'combat prayer': 'Vanguard\'s Battle-Blessing',
    'blessing of protection': 'Belfry Ward-Benediction',
    'mutagen': 'Vital Sap Renewal',
    'rapid regeneration': 'Swift Bough-Mending',
    'radiating regeneration': 'Cascading Bough-Mending',
    'regeneration': 'Living-Root Renewal',
    'steadfast ward': 'Aegis of the Votary',
    'healing ward': 'Sanctuary Life-Cocoon',
    'ward ally': 'Votary\'s Protective Mantle',
    'cleansing ritual': 'Consecrated Bell-Circle',
    'extended ritual': 'Enduring Cloister Rite',
    'purifying ritual': 'Hallowed Cloister Rite',
    'rite of passage': 'Hymn of the Unbroken Sanctuary',
    'practiced incantation': 'Sustained Sanctuary Chant',
    'remembrance': 'Choir of Eternal Grace',
    'rune focus': 'Sigil of Stone-Vigil',
    'channeled focus': 'Channeled Belfry Sigil',
    'restoring focus': 'Resonant Votive Sigil',
    'sun shield': 'Aureole Bastion Ward',
    'radiant ward': 'Luminous Bell-Aegis',
    'blazing shield': 'Dawn-Rim Sanctuary Ward',
    'spear shards': 'Hallowed Sun-Pillar',
    'luminous shards': 'Resonant Choir Beacon',
    'blazing spear': 'Dawnfire Bell-Beacon',
    'solar smite': 'First-Bell Dawn Pillar',
    'solar smite of the first-bell': 'First-Bell Dawn Pillar',
    'sunfire judgment pillar': 'Zenith Chime Pillar',
    'radiant destruction': 'First-Bell Zenith Ray',
    'radiant glory': 'Sovereign Dawn-Ray',
    'radiant oppression': 'Blinding Belfry Ray',
    'force siphon': 'Chalice Font Binding',
    'siphon spirit': 'Font of Shared Grace',
    'quick siphon': 'Fleet Chalice Stream',
    'panacea': 'Miracle of the World-Tree',
    'life giver': 'Bough-Mother\'s Miracle',
    'light\'s champion': 'Herald of the First-Bell',

    /* Ironclad Vanguard / Sword & Shield / Defense Iron Rod */
    'puncture': 'Sundering Shield-Thrust',
    'pierce armor': 'Breaching Guard-Strike',
    'ransack': 'Bastion Armor-Crack',
    'low slash': 'Hamstring Guard-Cleave',
    'heroic slash': 'Valiant Broadsword Cleave',
    'heroic tendon slash': 'Valiant Tendon Cleave',
    'deep slash': 'Sweeping Kite-Blade Arc',
    'deep heroic cleave': 'Sweeping Bastion Cleave',
    'crippling slash': 'Maiming Guard-Slash',
    'shield charge': 'Paladin Bastion Rush',
    'shielded assault': 'Aegis Ramming Charge',
    'invasion': 'Vaulting Kite-Slam',
    'defensive posture': 'Ironclad Bulwark Stance',
    'defensive stance': 'Braced Rampart Stance',
    'absorb missile': 'Spell-Drinking Kite Guard',
    'absorb magic': 'Aether-Drinking Shield',
    'spell wall': 'Aegis Mirror Bulwark',
    'unbreakable spellwall': 'Aegis Mirror Bulwark',
    'shield wall': 'Phalanx Iron Rampart',
    'shield discipline': 'Unbroken Watch Phalanx',
    'power bash': 'Bell-Rim Shield Slam',
    'power slam': 'Heavy Anvil Bash',
    'reverberating bash': 'Resonant Kite-Bash',
    'fiery grip': 'Iron-Chain Reckoning',
    'unrelenting grip': 'Shackles of the Belfry',
    'unrelenting iron grasp': 'Inexorable Lodestone Grasp',
    'chains of devastation': 'Grappling Rampart Hook',
    'spiked armor': 'Forged Bell-Plate',
    'hardened armor': 'Tempered Rampart Mail',
    'volatile armor': 'Shattering Iron Mail',
    'dark talons': 'Iron-Root Pin',
    'burning talons': 'Cinder-Shackle Pin',
    'choking talons': 'Crushing Rampart Snare',
    'dragon blood': 'Heart of the Iron Oath',
    'green dragon blood': 'Second-Wind Bastion Vigor',
    'coagulating blood': 'Stalwart Sentinel Pulse',
    'magma armor': 'Citadel Forge-Aegis',
    'magma shell': 'Crucible Bastion Shell',
    'corrosive armor': 'Sundering Forge-Plate',
    'dragon leap': 'Highward Crater Vault',
    'take flight': 'Soaring Bastion Crash',
    'ferocious leap': 'Iron-Comet Rampart Crash',
    'dragonknight standard': 'Banner of the Iron Vanguard',
    'standard of might': 'Sovereign Rampart Standard',
    'shifting standard': 'Marching Watch Standard',
    'igneous shield': 'Basalt Rampart Ward',
    'obsidian shield': 'Ashlar Mantle Barrier',
    'fragmented shield': 'Splintering Stone Aegis',
    'war horn': 'Clarion of the Watch',
    'aggressive horn': 'Vanguard\'s Battle-Clarion',
    'sturdy horn': 'Fortified Belfry Clarion',

    /* Arcane Magus / Fire Staff / Lightning Staff */
    'crystal shard': 'Astral Prism Bolt',
    'crystal fragments': 'Astral Shard Volley',
    'crystal blast': 'Shattering Star-Prism',
    'crystal weapon': 'Aether-Imbued Conduit',
    'mages\' fury': 'Savant\'s Fulmination',
    'mage\'s fury': 'Savant\'s Fulmination',
    'mages\' wrath': 'High-Spire Sky-Wrath',
    'mage\'s wrath': 'High-Spire Sky-Wrath',
    'endless fury': 'Relentless Tempest Bolt',
    'endless storm-fury': 'Relentless Tempest Arc',
    'lightning flood': 'Fulgurite Storm-Basin',
    'liquid lightning': 'Tempest Deluge Field',
    'liquid lightning tempest': 'Fulgurite Deluge Field',
    'lightning splash': 'Arc-Spire Downpour',
    'streak': 'Thunderstep Arc-Dash',
    'ball of lightning': 'Static Ward-Sphere',
    'ball-lightning surge': 'Static Ward-Sphere',
    'bolt escape': 'Fulgurite Flash-Step',
    'bound armor': 'Woven Aether Mantle',
    'bound aegis': 'Star-Spire Aegis',
    'bound armaments': 'Orbiting Aether Spikes',
    'surge': 'Aetherial Resonance',
    'power surge': 'High-Spire Resonance',
    'critical surge': 'Tempest Savant\'s Surge',
    'conjured ward': 'Prismatic Glass Barrier',
    'hardened ward': 'Tempered Aether Dome',
    'empowered ward': 'Resonant Spire Barrier',
    'wall of elements': 'Rampart of Solar Embers',
    'wall of fire': 'Rampart of Solar Embers',
    'wall of storms': 'Rampart of Fulgurite Arcs',
    'wall of solar cinders': 'Rampart of Solar Embers',
    'unstable wall of elements': 'Shattering Kiln-Rampart',
    'unstable wall of fire': 'Shattering Kiln-Rampart',
    'unstable magma wall': 'Shattering Kiln-Rampart',
    'elemental blockade': 'Smoked-Copper Pyre Line',
    'blockade of fire': 'Smoked-Copper Pyre Line',
    'blockade of storms': 'Kurgan Fulgurite Line',
    'blockade of smoked copper': 'Smoked-Copper Pyre Line',
    'force shock': 'Tri-Spire Aether Ray',
    'force pulse': 'Prismatic Convergence Ray',
    'crushing shock': 'Interrupting Prism Beam',
    'destructive touch': 'Searing Staff-Burst',
    'destructive clench': 'Qadiran Cinder Detonation',
    'destructive reach': 'Far-Spire Ember Lance',
    'lava whip': 'Cinder-Pyre Scourge',
    'flame lash': 'Cinder-Pyre Scourge',
    'dragon-pyre flame lash': 'Cinder-Pyre Scourge',
    'molten whip': 'Molten Ash-Flail',
    'molten power lash': 'Molten Ash-Flail',
    'impulse': 'Aetherial Shock-Ring',
    'elemental ring': 'Solar-Glass Shock-Ring',
    'pulsar': 'Collapsing Star-Ring',
    'elemental storm': 'Cataclysm of the Glass Wastes',
    'fiery rage': 'Solar-Kiln Cataclysm',
    'thunderous rage': 'Maelstrom of Kurgan Sky',
    'eye of the storm': 'Roaming Fulgurite Maelstrom',
    'negate magic': 'Null-Aether Sanctuary Sphere',
    'suppression field': 'Spell-Shatter Singularity',
    'overload': 'Sovereign Storm-Ascendance',
    'energy overload': 'Aether-Font Ascendance',
    'power overload': 'Apex Fulmination Stance',
    'daedric curse': 'Doom-Sigil of the Wastes',
    'haunting curse': 'Echoing Mirage Hex',
    'velocious curse': 'Swift Sand-Glass Hex',
    'meteor': 'Falling Star of Qadira',
    'ice comet': 'Frostbridge Rime-Comet',
    'shooting star': 'Astral Zenith Meteor',

    /* Shadow Skirmisher / Dual Blades / Spear */
    'flurry': 'Corsair Twin-Saber Flurry',
    'rapid strikes': 'Relentless Saber Tempo',
    'bloodthirst': 'Crimson Riposte Cuts',
    'bloodthirst dragoon sweep': 'Siphoning Halberd Sweep',
    'twin slashes': 'Cross-Saber Bleed Carve',
    'rending slashes': 'Serrated Artery Rend',
    'blood craze': 'Lifedrinker Saber Cuts',
    'whirlwind': 'Razor-Gale Maelstrom',
    'whirling blades': 'Reaver\'s Iron Cyclone',
    'whirling blades of ruin': 'Reaver\'s Iron Cyclone',
    'steel tornado': 'Razor-Gale Maelstrom',
    'whirling steel cyclone': 'Razor-Gale Maelstrom',
    'blade cloak': 'Orbiting Saber Shroud',
    'deadly cloak': 'Orbiting Saber Shroud',
    'deadly saber cloak': 'Orbiting Saber Shroud',
    'quick cloak': 'Wind-Dancer\'s Steel Veil',
    'quick cloak of gales': 'Wind-Dancer\'s Steel Veil',
    'hidden blade': 'Thalassan Throwing Dirk',
    'flying blade': 'Shadow-Mark Throwing Dirk',
    'shrouded daggers': 'Ricochet Corsair Knives',
    'teleport strike': 'Night-Veil Flank Lunge',
    'ambush': 'Outrider\'s Flank Pounce',
    'shadow-step ambush': 'Night-Veil Flank Lunge',
    'lotus fan': 'Briar-Petal Dagger Fan',
    'lotus fan teleport': 'Briar-Petal Dagger Fan',
    'veiled strike': 'Cutthroat\'s Blindside Slash',
    'surprise attack': 'Sundering Blindside Cut',
    'concealed weapon': 'Silent Gambeson Piercer',
    'assassin\'s blade': 'Mercy-Stroke Finisher',
    'killer\'s blade': 'Crimson Coup Finisher',
    'impale': 'Far-Reach Shadow Skewer',
    'shadow cloak': 'Twilight Outrider Mantle',
    'shadowy disguise': 'Umbral Outrider Veil',
    'dark cloak': 'Mending Dusk Shroud',
    'grim focus': 'Outrider\'s Predator Sight',
    'relentless focus': 'Unblinking Falcon Vow',
    'merciless resolve': 'Lethal Phantom Arrow',
    'siphoning strikes': 'Vitality-Reaver Tempo',
    'leeching strikes': 'Blood-Tide Blade Rhythm',
    'siphoning attacks': 'Fleet Reaver Sustain',
    'death stroke': 'Sovereign Executioner\'s Verdict',
    'incapacitating strike': 'Reaper\'s Dusk Verdict',
    'soul harvest': 'Shadow-Reaper\'s Harvest',
    'soul shred': 'Twilight Chain Tempest',
    'soul tether': 'Binding Dusk-Chain',
    'soul siphon': 'Restorative Dusk-Pulse',
    'puncturing strikes': 'Phalanx Pike Flurry',
    'puncturing sweep': 'Siphoning Pike Sweep',
    'biting jabs': 'Phalanx Pike Flurry',
    'puncturing jabs': 'Phalanx Pike Flurry',
    'rapid dragoon jabs': 'Phalanx Pike Flurry',
    'piercing javelin': 'Gale-Piercing Harpoon',
    'aurora javelin': 'Long-Flight War-Javelin',
    'binding javelin': 'Pinning Gale-Harpoon',
    'binding storm-javelin': 'Pinning Gale-Harpoon'
  };

  var ESO_PHRASE_FALLBACK_RULES_V242 = [
    [/\bDragonknight\b/gi, 'Iron Vanguard'],
    [/\bDragon-Pyre\b/gi, 'Cinder-Pyre'],
    [/\bDaedric\b/gi, 'Abyssal'],
    [/\bAedric\b/gi, 'First-Bell'],
    [/\bTemplar\b/gi, 'Sanctum'],
    [/\bNightblade\b/gi, 'Outrider'],
    [/\bBreath of Life\b/gi, 'Choir\'s Twin Benediction'],
    [/\bHealing Springs\b/gi, 'Wellspring of the Canopy'],
    [/\bCombat Prayer\b/gi, 'Vanguard\'s Battle-Blessing'],
    [/\bHeroic Slash\b/gi, 'Valiant Broadsword Cleave'],
    [/\bSpellwall\b/gi, 'Aegis Mirror-Wall'],
    [/\bUnrelenting Grip\b/gi, 'Inexorable Lodestone Grasp'],
    [/\bFiery Grip\b/gi, 'Iron-Chain Reckoning'],
    [/\bFlame Lash\b/gi, 'Cinder-Pyre Scourge'],
    [/\bMolten Whip\b/gi, 'Molten Ash-Flail'],
    [/\bWall of Elements\b/gi, 'Rampart of Solar Embers'],
    [/\bLiquid Lightning\b/gi, 'Fulgurite Deluge'],
    [/\bLightning Flood\b/gi, 'Fulgurite Storm-Basin'],
    [/\bEndless Fury\b/gi, 'Relentless Tempest Bolt'],
    [/\bCrystal Fragments\b/gi, 'Astral Shard Volley'],
    [/\bSteel Tornado\b/gi, 'Razor-Gale Maelstrom'],
    [/\bWhirling Blades\b/gi, 'Reaver\'s Iron Cyclone'],
    [/\bLotus Fan\b/gi, 'Briar-Petal Dagger Fan'],
    [/\bDeadly Cloak\b/gi, 'Orbiting Saber Shroud'],
    [/\bQuick Cloak\b/gi, 'Wind-Dancer\'s Steel Veil'],
    [/\bPuncturing Jabs\b/gi, 'Phalanx Pike Flurry'],
    [/\bBiting Jabs\b/gi, 'Phalanx Pike Flurry'],
    [/\bBinding Javelin\b/gi, 'Pinning Gale-Harpoon']
  ];

  function remapSingleMedievalTitleV242(rawName) {
    var clean = String(rawName || '').trim();
    if (!clean) return clean;
    var key = clean.toLowerCase();
    if (EXACT_SKILL_NAME_REMAP_V242[key]) {
      return EXACT_SKILL_NAME_REMAP_V242[key];
    }
    var out = clean;
    for (var i = 0; i < ESO_PHRASE_FALLBACK_RULES_V242.length; i++) {
      out = out.replace(ESO_PHRASE_FALLBACK_RULES_V242[i][0], ESO_PHRASE_FALLBACK_RULES_V242[i][1]);
    }
    return out;
  }

  function scrubEsoTermsInSkillDescriptionV242(rawDesc, oldTitle, newTitle) {
    var s = String(rawDesc || '');
    if (!s) return s;
    if (oldTitle && newTitle && oldTitle !== newTitle) {
      s = s.split(oldTitle).join(newTitle);
    }
    for (var i = 0; i < ESO_PHRASE_FALLBACK_RULES_V242.length; i++) {
      s = s.replace(ESO_PHRASE_FALLBACK_RULES_V242[i][0], ESO_PHRASE_FALLBACK_RULES_V242[i][1]);
    }
    return s;
  }

  function applyCopyrightSafeMedievalSkillRenamesV242() {
    var Eng = root.LFGEngine;
    if (!Eng || !Eng.SKILL_MAP || typeof Eng.SKILL_MAP.forEach !== 'function') return;

    var renamed = 0;
    Eng.SKILL_MAP.forEach(function (sk) {
      if (!sk) return;
      var oldBase = String(sk.displayName || sk.name || '');
      var newBase = remapSingleMedievalTitleV242(oldBase);
      if (newBase && newBase !== oldBase) {
        sk.displayName = newBase;
        sk.name = newBase;
        renamed++;
      }
      if (sk.desc || sk.description) {
        var cleanD = scrubEsoTermsInSkillDescriptionV242(sk.desc || sk.description, oldBase, newBase || oldBase);
        sk.desc = cleanD;
        sk.description = cleanD;
      }

      if (sk.morphs && typeof sk.morphs === 'object') {
        Object.keys(sk.morphs).forEach(function (mk) {
          var m = sk.morphs[mk];
          if (!m) return;
          var oldM = String(m.displayName || m.name || '');
          var newM = remapSingleMedievalTitleV242(oldM);
          if (newM && newM !== oldM) {
            m.displayName = newM;
            m.name = newM;
            renamed++;
          }
          if (m.desc || m.description) {
            var cleanMD = scrubEsoTermsInSkillDescriptionV242(m.desc || m.description, oldBase, newBase || oldBase);
            cleanMD = scrubEsoTermsInSkillDescriptionV242(cleanMD, oldM, newM || oldM);
            m.desc = cleanMD;
            m.description = cleanMD;
          }
        });
      }
    });

    if (renamed > 0) {
      v242.skillsRenamedCount += renamed;
      /* Clear memo key on Skills Tome list so updated medieval names render immediately */
      if (typeof document !== 'undefined') {
        var lb = document.getElementById('v100-ab-skill-list-120');
        if (lb) delete lb.dataset.v14MemoKey;
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 3A. MORPH A / MORPH B PREVIEW & DEFINITION PANEL BEFORE SPENDING 1 SP
   * -------------------------------------------------------------------------- */
  function injectStep3V242MorphAndShopStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v242-step3-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v242-step3-styles';
    st.textContent = [
      /* 3A. Inline Morph Definition & Comparison Preview Panel */
      '.v242-morph-preview-panel {',
      '  margin-top: 6px; padding: 9px 10px; border-radius: 9px; width: 100%;',
      '  background: linear-gradient(170deg, rgba(20, 32, 58, 0.97), rgba(10, 14, 28, 0.99));',
      '  border: 1.5px solid #facc15; box-shadow: 0 6px 18px rgba(0,0,0,0.85);',
      '  display: flex; flex-direction: column; gap: 6px;',
      '}',
      '.v242-morph-tab-row { display: flex; gap: 5px; flex-wrap: wrap; align-items: center; }',
      '.v242-morph-stat-chips { display: flex; gap: 5px; flex-wrap: wrap; }',
      '.v242-morph-chip {',
      '  display: inline-block; padding: 1px 7px; border-radius: 6px; font-size: 8.7px; font-weight: 900;',
      '  background: rgba(6, 78, 59, 0.72); border: 1px solid #34d399; color: #a7f3d0;',
      '}',
      'button[data-v9cmorph].v242-morph-previewing {',
      '  border-color: #fde047 !important; box-shadow: 0 0 10px rgba(250, 204, 21, 0.45) !important;',
      '}',

      /* 3C. Full-Width Artisan Shop Grid (Permanently Hides Broken Right-Side 3D House Stage!) */
      'html body #v085-emp-stage-card, html body #v085-emp-canvas-wrap, html body #v085-emp-3d-canvas {',
      '  display: none !important; visibility: hidden !important; width: 0 !important; height: 0 !important; pointer-events: none !important;',
      '}',
      'html body #v085-emp-two-pane {',
      '  display: block !important; grid-template-columns: 1fr !important; width: 100% !important;',
      '}',
      'html body #emporium-modal #v085-emp-tile-grid {',
      '  display: grid !important; grid-template-columns: repeat(auto-fill, minmax(224px, 1fr)) !important;',
      '  gap: 9px !important; width: 100% !important; max-height: 62dvh !important;',
      '  overflow-y: auto !important; padding: 2px 4px 10px 2px !important;',
      '}',
      'html body .v085-emp-tile.v242-shop-card {',
      '  display: flex !important; flex-direction: column !important; gap: 6px !important;',
      '  padding: 9px !important; cursor: default !important;',
      '  background: linear-gradient(170deg, rgba(24, 20, 46, 0.96), rgba(12, 10, 24, 0.98)) !important;',
      '  border: 1.5px solid rgba(212, 175, 55, 0.42) !important; border-radius: 11px !important;',
      '}',
      'html body .v085-emp-tile.v242-shop-card:hover { border-color: #facc15 !important; }',
      'html body .v242-shop-card .v085-emp-thumb-wrap {',
      '  height: 104px !important; border: 1px solid rgba(255,255,255,0.12) !important;',
      '}',
      '.v242-shop-actions { display: flex; gap: 5px; flex-wrap: wrap; margin-top: auto; padding-top: 3px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function buildMorphUpgradeHighlightsV242(baseSk, mDef, cid) {
    var chips = [];
    if (!baseSk || !mDef) return chips;
    var isCleric = (cid === 'sanctum_cleric' || baseSk.classId === 'sanctum_cleric');

    if (!isCleric && Number(mDef.powerMult) > Number(baseSk.powerMult || 0) + 0.02) {
      var pctUp = Math.round(((Number(mDef.powerMult) / Math.max(0.5, Number(baseSk.powerMult) || 1.4)) - 1) * 100);
      if (pctUp > 0) chips.push('+' + pctUp + '% Skill Power');
    }
    if (Number(mDef.partyHealScale) > Number(baseSk.partyHealScale || 0) + 0.02) {
      chips.push('Party Mend x' + Number(mDef.partyHealScale).toFixed(2));
    }
    if (Number(mDef.singleHealScale) > Number(baseSk.singleHealScale || 0) + 0.02) {
      chips.push('Direct Mend x' + Number(mDef.singleHealScale).toFixed(2));
    }
    if (Number(mDef.aoeRadius) > 0 && Number(mDef.aoeRadius) !== Number(baseSk.aoeRadius || baseSk.radiusM || 0)) {
      chips.push('Radius: ' + Number(mDef.aoeRadius).toFixed(1) + 'm');
    }
    if (Number(mDef.partyBarrierPct) > 0) {
      chips.push('Party Ward: ' + Math.round(Number(mDef.partyBarrierPct) * 100) + '% Max HP');
    } else if (Number(mDef.singleBarrierPct) > 0) {
      chips.push('Ally Ward: ' + Math.round(Number(mDef.singleBarrierPct) * 100) + '% Max HP');
    } else if (Number(mDef.selfBarrierPct) > 0) {
      chips.push('Self Ward: ' + Math.round(Number(mDef.selfBarrierPct) * 100) + '% Max HP');
    }
    if (Number(mDef.postureDmg) > 0 && !isCleric) {
      chips.push('+' + Number(mDef.postureDmg) + ' Posture Break');
    }
    if (Number(mDef.partyResourceGrant) > 0) {
      chips.push('+' + Number(mDef.partyResourceGrant) + ' Squad Resource');
    } else if (Number(mDef.refundResource) > 0) {
      chips.push('+' + Number(mDef.refundResource) + ' Sustain Refund');
    }
    if (mDef.cleanseParty || mDef.cleanseSelf) {
      chips.push('Purifies Afflictions');
    }
    if (mDef.executeBelowPct) {
      chips.push('Execute <' + Math.round(Number(mDef.executeBelowPct) * 100) + '% HP');
    }
    if (mDef.statusCode && !isCleric) {
      chips.push('Applies ' + String(mDef.statusCode).replace(/_/g, ' '));
    }
    if (Number(mDef.cdTrimSec) > 0) {
      chips.push('-' + Number(mDef.cdTrimSec).toFixed(1) + 's Cooldowns');
    }
    return chips;
  }

  function decorateSkillsTomeMorphPreviewButtonsV242() {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('skills-modal');
    var listBox = document.getElementById('v100-ab-skill-list-120');
    var Eng = root.LFGEngine;
    if (!modal || !modal.classList.contains('active') || !listBox || !Eng || !Eng.SKILL_MAP) return;

    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!ss || !ss.profile) return;
    var cid = ss.profile.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
    var spAvail = Number(cp && cp.unspentSkillPoints) || 0;
    var inCombat = !!(w && w.inCombat);

    /* 1. Unlock [data-v9cmorph] buttons so players can ALWAYS tap to preview definitions (even at 0 SP!) */
    var mBtns = listBox.querySelectorAll('button[data-v9cmorph]');
    for (var i = 0; i < mBtns.length; i++) {
      var btn = mBtns[i];
      var sid = btn.getAttribute('data-v9cmorph') || '';
      var mk = btn.getAttribute('data-mk') || 'A';
      var sk = Eng.SKILL_MAP.get(sid);
      var mDef = sk && sk.morphs && sk.morphs[mk];
      if (!mDef) continue;

      if (btn.disabled) btn.disabled = false;
      var wantLbl = 'Preview Morph ' + mk + ': ' + (mDef.displayName || ('Morph ' + mk));
      if (btn.textContent !== wantLbl) btn.textContent = wantLbl;
      btn.classList.toggle('v242-morph-previewing', v242.morphPreviews[sid] === mk);
    }

    /* 2. Render or update open .v242-morph-preview-panel cards */
    var cards = listBox.querySelectorAll('.slot-row');
    for (var ci = 0; ci < cards.length; ci++) {
      var card = cards[ci];
      var firstMBtn = card.querySelector('button[data-v9cmorph]');
      var existingPanel = card.querySelector('.v242-morph-preview-panel');
      if (!firstMBtn) {
        if (existingPanel && existingPanel.parentNode) existingPanel.parentNode.removeChild(existingPanel);
        continue;
      }
      var cardSid = firstMBtn.getAttribute('data-v9cmorph') || '';
      var activeMk = v242.morphPreviews[cardSid] || '';
      if (!activeMk) {
        if (existingPanel && existingPanel.parentNode) existingPanel.parentNode.removeChild(existingPanel);
        continue;
      }

      var baseSk = Eng.SKILL_MAP.get(cardSid);
      var selM = baseSk && baseSk.morphs && baseSk.morphs[activeMk];
      if (!baseSk || !selM) continue;

      var panelSig = [cardSid, activeMk, spAvail, inCombat, selM.displayName].join('|');
      if (existingPanel && existingPanel.dataset.v242Sig === panelSig) continue;

      if (!existingPanel) {
        existingPanel = document.createElement('div');
        existingPanel.className = 'v242-morph-preview-panel';
        card.appendChild(existingPanel);
      }
      existingPanel.dataset.v242Sig = panelSig;

      var otherMk = (activeMk === 'A') ? 'B' : 'A';
      var otherM = baseSk.morphs && baseSk.morphs[otherMk];
      var chips = buildMorphUpgradeHighlightsV242(baseSk, selM, cid);
      var canConfirm = (spAvail >= 1 && !inCombat);
      var mDesc = selM.desc || selM.description || 'Specializes this ability at Rank IV.';

      existingPanel.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<span style="font-size:9.2px;font-weight:900;color:#93c5fd;letter-spacing:0.35px;">MORPH ' + esc(activeMk) + ' DEFINITION PREVIEW</span>' +
          '<div class="v242-morph-tab-row">' +
            (otherM
              ? ('<button type="button" class="btn" data-v242-switch-morph="' + esc(cardSid) + '" data-mk="' + esc(otherMk) + '" style="padding:2px 7px;font-size:8.9px;">Compare Morph ' + esc(otherMk) + '</button>')
              : '') +
            '<button type="button" class="btn" data-v242-close-morph="' + esc(cardSid) + '" style="padding:2px 8px;font-size:8.9px;">&larr; Back</button>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:12px;font-weight:900;color:#fde047;">' + esc(selM.displayName) + '</div>' +
        (chips.length > 0
          ? ('<div class="v242-morph-stat-chips">' +
               chips.map(function (c) { return '<span class="v242-morph-chip">' + esc(c) + '</span>'; }).join('') +
             '</div>')
          : '') +
        '<div style="font-size:10.1px;color:#f1f5f9;line-height:1.42;background:rgba(9,8,20,0.65);border-radius:6px;padding:6px 8px;border:1px solid rgba(148,163,184,0.22);">' +
          esc(mDesc) +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;padding-top:2px;">' +
          '<span style="font-size:9px;color:' + (spAvail >= 1 ? '#86efac' : '#fca5a5') + ';font-weight:800;">' +
            (inCombat ? 'Exit combat to confirm morph' : ('Available Morph Points: ' + spAvail + ' SP')) +
          '</span>' +
          '<div style="display:flex;gap:5px;">' +
            '<button type="button" class="btn" data-v242-close-morph="' + esc(cardSid) + '" style="padding:4px 9px;font-size:9.5px;">Back</button>' +
            '<button type="button" class="btn primary" data-v242-confirm-morph="' + esc(cardSid) + '" data-mk="' + esc(activeMk) + '"' +
              (!canConfirm ? ' disabled' : '') +
              ' style="padding:4px 11px;font-size:9.6px;background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;">' +
              (spAvail >= 1 ? ('Confirm Morph ' + esc(activeMk) + ' (1 SP)') : 'Need 1 Morph SP') +
            '</button>' +
          '</div>' +
        '</div>';
    }
  }

  function installMorphPreviewClickInterceptorV242() {
    injectStep3V242MorphAndShopStyles();
    if (typeof document === 'undefined' || document.__v242MorphPreviewBound) return;
    document.__v242MorphPreviewBound = true;

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      /* 1. Intercept first tap on [data-v9cmorph] -> Open/Toggle Preview instead of spending SP! */
      var rawMorphBtn = t.closest('button[data-v9cmorph]');
      if (rawMorphBtn && t.closest('#skills-modal')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var sid = rawMorphBtn.getAttribute('data-v9cmorph') || '';
        var mk = rawMorphBtn.getAttribute('data-mk') || 'A';
        if (sid) {
          v242.morphPreviews[sid] = (v242.morphPreviews[sid] === mk) ? '' : mk;
          decorateSkillsTomeMorphPreviewButtonsV242();
        }
        return;
      }

      /* 2. Switch between Morph A <-> Morph B inside the preview card */
      var swBtn = t.closest('button[data-v242-switch-morph]');
      if (swBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var sidSw = swBtn.getAttribute('data-v242-switch-morph') || '';
        var mkSw = swBtn.getAttribute('data-mk') || 'A';
        if (sidSw) {
          v242.morphPreviews[sidSw] = mkSw;
          decorateSkillsTomeMorphPreviewButtonsV242();
        }
        return;
      }

      /* 3. [Back] button closes the Morph Preview without spending any SP */
      var backBtn = t.closest('button[data-v242-close-morph]');
      if (backBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var sidCl = backBtn.getAttribute('data-v242-close-morph') || '';
        if (sidCl) {
          delete v242.morphPreviews[sidCl];
          decorateSkillsTomeMorphPreviewButtonsV242();
        }
        return;
      }

      /* 4. Explicit [Confirm Morph (1 SP)] -> Commit Morph choice in SaveStore & refresh Tome! */
      var cfmBtn = t.closest('button[data-v242-confirm-morph]');
      if (cfmBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var sidCf = cfmBtn.getAttribute('data-v242-confirm-morph') || '';
        var mkCf = cfmBtn.getAttribute('data-mk') || 'A';
        var ss = resolveSaveStore();
        var w = resolveWorld();
        var Eng = root.LFGEngine;
        if (!ss || !ss.profile || !sidCf) return;
        var cid = ss.profile.activeClassId || 'ironclad_vanguard';
        var res = ss.chooseSkillMorphOutOfCombat
          ? ss.chooseSkillMorphOutOfCombat(cid, sidCf, mkCf, !!(w && w.inCombat))
          : { ok: false, reason: 'Morph system unavailable.' };

        if (res && res.ok) {
          delete v242.morphPreviews[sidCf];
          if (w && typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
          var skObj = Eng && Eng.SKILL_MAP ? Eng.SKILL_MAP.get(sidCf) : null;
          var mTitle = (skObj && skObj.morphs && skObj.morphs[mkCf] && skObj.morphs[mkCf].displayName) || ('Morph ' + mkCf);
          showToastV242('Specialized into [' + mTitle + '] (-1 Morph SP)!');
          var lb = document.getElementById('v100-ab-skill-list-120');
          if (lb) delete lb.dataset.v14MemoKey;
          if (root.LFGSkills120 && typeof root.LFGSkills120.renderFull20SkillAbilityTome === 'function') {
            root.LFGSkills120.renderFull20SkillAbilityTome();
          }
          setTimeout(decorateSkillsTomeMorphPreviewButtonsV242, 20);
        } else if (res && res.reason) {
          showToastV242(res.reason);
        }
        return;
      }

      /* Re-decorate whenever Skills Tome opens or switches filters */
      if (t.closest('#skills-open-btn, [data-v9ccat], [data-v9cpickbar], #shrine-respec-btn')) {
        setTimeout(decorateSkillsTomeMorphPreviewButtonsV242, 35);
      }
    }, true);
  }

  /* --------------------------------------------------------------------------
   * 3C. FULL-WIDTH ARTISAN SHOP (RIGHT-SIDE 3D HOUSE PREVIEW REMOVED) +
   *     +12 NEW DISTINCT SIX LANDS FURNISHINGS & COMBO BUNDLES
   * -------------------------------------------------------------------------- */
  var NEW_ARTISAN_FURNISHINGS_V242 = [
    {
      furnId: 'furn_ashenhold_war_map_table',
      label: 'Ashenhold Brass Tactical War-Table',
      tier: 'PREMIUM',
      isInteractive: true,
      baseSchmeckles: 250,
      stampCost: 0,
      hx: 1.05, hz: 0.72,
      desc: 'Carved dark-oak command table inlaid with a glowing brass relief map of the Six Lands and miniature citadel markers.'
    },
    {
      furnId: 'furn_qadiran_silk_canopy_divan',
      label: 'Qadiran Saffron Silk Canopy Lounge',
      tier: 'PREMIUM',
      isInteractive: false,
      baseSchmeckles: 280,
      stampCost: 0,
      hx: 1.15, hz: 0.80,
      desc: 'Plush crimson-and-saffron merchant divan shaded beneath four gilded smoked-copper canopy posts and tasseled drapes.'
    },
    {
      furnId: 'furn_kurgan_thunder_brazier_pair',
      label: 'Kurgan Fulgurite Storm-Brazier',
      tier: 'PREMIUM',
      isInteractive: true,
      baseSchmeckles: 240,
      stampCost: 0,
      hx: 0.65, hz: 0.65,
      desc: 'Wrought-iron highland tripod brazier cradling crackling sky-blue fulgurite embers that cast stormlight across your hall.'
    },
    {
      furnId: 'furn_reedhaven_jade_koi_bridge',
      label: 'Reedhaven Jade-Lantern Koi Basin',
      tier: 'PREMIUM',
      isInteractive: true,
      baseSchmeckles: 320,
      stampCost: 0,
      hx: 1.25, hz: 1.05,
      desc: 'Tranquil Songsmith lotus basin spanned by an arched jade-stone footbridge and twin bioluminescent canal lanterns.'
    },
    {
      furnId: 'furn_frostbridge_aurora_hearth',
      label: 'Frostbridge Borealis Rime-Hearth',
      tier: 'PREMIUM',
      seasonTag: 'SOLSTICE',
      isInteractive: true,
      baseSchmeckles: 300,
      stampCost: 0,
      hx: 1.15, hz: 0.65,
      desc: 'Crenellated Fjord basalt fireplace crowned with diamond ice-crystals and a roaring aurora-tinted solstice hearth.'
    },
    {
      furnId: 'furn_thalassa_coral_aquarium',
      label: 'Thalassa Luminous Reef Reliquary',
      tier: 'PREMIUM',
      isInteractive: true,
      baseSchmeckles: 340,
      stampCost: 0,
      hx: 1.05, hz: 0.58,
      desc: 'Corsair-bronze and crystal-glass marine cabinet housing glowing turquoise sea-fans, pearl shells, and drifting reef light.'
    },
    {
      furnId: 'furn_first_bell_grand_chandelier',
      label: 'First-Bell Gilded 12-Candle Chandelier',
      tier: 'PREMIUM',
      seasonTag: 'SOLSTICE',
      isInteractive: true,
      baseSchmeckles: 220,
      stampCost: 0,
      hx: 0.75, hz: 0.75,
      desc: 'Tiered cathedral wrought-iron & gold-leaf candelabrum stand bearing twelve warm beeswax tapers.'
    },
    {
      furnId: 'furn_world_tree_bonsai_shrine',
      label: 'Silverwood Golden-Bough Bonsai Shrine',
      tier: 'EARNABLE',
      isInteractive: false,
      baseSchmeckles: 0,
      stampCost: 2,
      hx: 0.62, hz: 0.62,
      desc: 'Handcrafted Guild Tally reward: miniature living World-Tree sapling with golden leaves set in an inscribed marble basin.'
    },
    {
      furnId: 'furn_apothecary_alembic_rack',
      label: 'High-Spire Alchemist Alembic Bench',
      tier: 'EARNABLE',
      isInteractive: true,
      baseSchmeckles: 0,
      stampCost: 3,
      hx: 0.95, hz: 0.55,
      desc: 'Handcrafted Guild Tally reward: scholar\'s oak distillation table stocked with emerald retorts, amber phials, and grimoires.'
    },
    {
      furnId: 'furn_knightly_armor_stand_trio',
      label: 'Hall of Orders Gilded Armor Stand',
      tier: 'EARNABLE',
      isInteractive: false,
      baseSchmeckles: 0,
      stampCost: 2,
      hx: 0.58, hz: 0.58,
      desc: 'Handcrafted Guild Tally reward: ceremonial First-Bell plate armor, crested kite-shield, and halberd displayed on an ashlar plinth.'
    },
    {
      furnId: 'furn_solstice_feast_hearth_combo',
      label: 'Rime-Bell Solstice Hearth & Chandelier Set',
      tier: 'PREMIUM',
      seasonTag: 'SOLSTICE',
      isBundle: true,
      bundleItems: ['furn_frostbridge_aurora_hearth', 'furn_first_bell_grand_chandelier', 'furn_world_tree_bonsai_shrine'],
      baseSchmeckles: 460,
      stampCost: 0,
      hx: 1.2, hz: 1.2,
      desc: '3-Piece Solstice Combo: Frostbridge Borealis Rime-Hearth, First-Bell 12-Candle Chandelier, and Silverwood Golden-Bough Shrine.'
    },
    {
      furnId: 'furn_sovereign_council_combo',
      label: 'Sovereign War-Council & Oasis Lounge Set',
      tier: 'PREMIUM',
      isBundle: true,
      bundleItems: ['furn_ashenhold_war_map_table', 'furn_qadiran_silk_canopy_divan', 'furn_kurgan_thunder_brazier_pair'],
      baseSchmeckles: 640,
      stampCost: 0,
      hx: 1.2, hz: 1.2,
      desc: '3-Piece Command Combo: Ashenhold Brass Tactical War-Table, Qadiran Saffron Canopy Lounge, and Kurgan Fulgurite Storm-Brazier.'
    }
  ];

  function registerExpandedArtisanCatalogAnd3dMeshesV242() {
    var Eng = root.LFGEngine;
    if (!Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) return;

    if (!v242.empCatalogExpanded) {
      v242.empCatalogExpanded = true;
      for (var i = 0; i < NEW_ARTISAN_FURNISHINGS_V242.length; i++) {
        var item = NEW_ARTISAN_FURNISHINGS_V242[i];
        var exists = Eng.ARTISAN_EMPORIUM_CATALOG.some(function (x) { return x && x.furnId === item.furnId; });
        if (!exists) {
          Eng.ARTISAN_EMPORIUM_CATALOG.push(Object.assign({
            id: item.furnId,
            category: item.isBundle ? 'BUNDLES' : (item.tier === 'EARNABLE' ? 'EARNABLE' : (item.seasonTag === 'SOLSTICE' ? 'SOLSTICE' : 'INTERACTIVE'))
          }, item));
        }
        if (Eng.EMPORIUM_ITEM_MAP && typeof Eng.EMPORIUM_ITEM_MAP.set === 'function' && !Eng.EMPORIUM_ITEM_MAP.has(item.furnId)) {
          Eng.EMPORIUM_ITEM_MAP.set(item.furnId, item);
        }
      }
    }

    /* Disable legacy 45ms offscreen house/turntable blitter in v241 & v085 so zero GPU cycles are wasted */
    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    if (LF && !LF.__v242StageDisabled) {
      LF.__v242StageDisabled = true;
      LF.renderSelectedEmporiumItemDirect3DV240 = function () {};
    }
    var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
    if (H85 && H85.empStage) {
      H85.empStage.activeFurnId = null;
    }

    /* Extend GWM.prototype.buildEmporiumFurnitureMesh for our new bespoke 3D props when placed in Estates */
    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    var T = root.THREE;
    if (GWM && GWM.prototype && T && !GWM.prototype.__v242NewFurnMeshesHooked) {
      GWM.prototype.__v242NewFurnMeshesHooked = true;
      var prevBuildMesh = GWM.prototype.buildEmporiumFurnitureMesh;
      GWM.prototype.buildEmporiumFurnitureMesh = function (furnId, uid) {
        var fid = String(furnId || '');
        var TH = this.THREE || T;
        var mkMat = function (c, r, m, ec, ei) {
          var o = { color: c, roughness: r !== undefined ? r : 0.45, metalness: m !== undefined ? m : 0.25 };
          if (ec !== undefined) { o.emissive = ec; o.emissiveIntensity = ei !== undefined ? ei : 0.7; }
          return new TH.MeshStandardMaterial(o);
        };

        if (fid === 'furn_ashenhold_war_map_table') {
          var g1 = new TH.Group();
          var top = new TH.Mesh(new TH.BoxGeometry(1.9, 0.14, 1.24), mkMat(0x3b1d0e, 0.6, 0.15));
          top.position.y = 0.82;
          var mapInlay = new TH.Mesh(new TH.BoxGeometry(1.62, 0.04, 0.98), mkMat(0x1e3a8a, 0.3, 0.4, 0x0284c7, 0.35));
          mapInlay.position.y = 0.90;
          var rim = new TH.Mesh(new TH.BoxGeometry(1.96, 0.08, 1.30), mkMat(0xd4af37, 0.25, 0.88));
          rim.position.y = 0.85;
          g1.add(rim, top, mapInlay);
          [[-0.8, -0.48], [0.8, -0.48], [-0.8, 0.48], [0.8, 0.48]].forEach(function (pt) {
            var leg = new TH.Mesh(new TH.CylinderGeometry(0.08, 0.06, 0.82, 8), mkMat(0x291509, 0.7, 0.1));
            leg.position.set(pt[0], 0.41, pt[1]);
            g1.add(leg);
          });
          [[-0.4, 0.1, 0xfacc15], [0.35, -0.18, 0xf97316], [0.1, 0.24, 0x4ade80]].forEach(function (mk) {
            var pin = new TH.Mesh(new TH.ConeGeometry(0.07, 0.20, 6), mkMat(mk[2], 0.2, 0.8, mk[2], 0.6));
            pin.position.set(mk[0], 1.01, mk[1]);
            g1.add(pin);
          });
          return g1;
        }
        if (fid === 'furn_qadiran_silk_canopy_divan') {
          var g2 = new TH.Group();
          var base = new TH.Mesh(new TH.BoxGeometry(1.95, 0.38, 1.15), mkMat(0x991b1b, 0.68, 0.08));
          base.position.y = 0.22;
          var back = new TH.Mesh(new TH.BoxGeometry(1.95, 0.55, 0.22), mkMat(0xb45309, 0.62, 0.12));
          back.position.set(0, 0.58, -0.46);
          var canopy = new TH.Mesh(new TH.ConeGeometry(1.38, 0.48, 4), mkMat(0xd97706, 0.55, 0.18));
          canopy.position.y = 2.08; canopy.rotation.y = Math.PI * 0.25;
          g2.add(base, back, canopy);
          [[-0.88, -0.48], [0.88, -0.48], [-0.88, 0.48], [0.88, 0.48]].forEach(function (pt) {
            var post = new TH.Mesh(new TH.CylinderGeometry(0.04, 0.04, 1.88, 8), mkMat(0xd4af37, 0.24, 0.9));
            post.position.set(pt[0], 0.96, pt[1]);
            g2.add(post);
          });
          return g2;
        }
        if (fid === 'furn_thalassa_coral_aquarium') {
          var g3 = new TH.Group();
          var stand = new TH.Mesh(new TH.BoxGeometry(1.72, 0.56, 0.74), mkMat(0x1e293b, 0.5, 0.65));
          stand.position.y = 0.28;
          var tank = new TH.Mesh(new TH.BoxGeometry(1.62, 0.88, 0.64), mkMat(0x0891b2, 0.12, 0.2, 0x06b6d4, 0.55));
          tank.position.y = 1.00;
          var cap = new TH.Mesh(new TH.BoxGeometry(1.74, 0.10, 0.76), mkMat(0xd4af37, 0.25, 0.88));
          cap.position.y = 1.48;
          var coral1 = new TH.Mesh(new TH.DodecahedronGeometry(0.20, 0), mkMat(0xf43f5e, 0.3, 0.1, 0xf43f5e, 0.8));
          coral1.position.set(-0.36, 0.82, 0);
          var coral2 = new TH.Mesh(new TH.ConeGeometry(0.16, 0.48, 7), mkMat(0x2dd4bf, 0.2, 0.1, 0x2dd4bf, 0.85));
          coral2.position.set(0.32, 0.88, 0.05);
          g3.add(stand, tank, cap, coral1, coral2);
          return g3;
        }
        if (fid === 'furn_knightly_armor_stand_trio') {
          var g4 = new TH.Group();
          var pl = new TH.Mesh(new TH.CylinderGeometry(0.46, 0.54, 0.18, 12), mkMat(0x334155, 0.6, 0.2));
          pl.position.y = 0.09;
          var pole = new TH.Mesh(new TH.CylinderGeometry(0.05, 0.05, 1.75, 8), mkMat(0x451a03, 0.7, 0.1));
          pole.position.y = 0.96;
          var cuirass = new TH.Mesh(new TH.CylinderGeometry(0.28, 0.22, 0.62, 10), mkMat(0xcbd5e1, 0.25, 0.88));
          cuirass.position.y = 1.22;
          var helm = new TH.Mesh(new TH.SphereGeometry(0.17, 10, 10), mkMat(0xd4af37, 0.22, 0.92));
          helm.position.y = 1.72;
          var shield = new TH.Mesh(new TH.BoxGeometry(0.46, 0.68, 0.08), mkMat(0x991b1b, 0.4, 0.5));
          shield.position.set(0.30, 1.12, 0.18); shield.rotation.y = -0.35;
          g4.add(pl, pole, cuirass, helm, shield);
          return g4;
        }
        return typeof prevBuildMesh === 'function' ? prevBuildMesh.apply(this, arguments) : new TH.Group();
      };
    }
  }

  function getArtisanCardIllustrationUrlV242(it) {
    if (!it || typeof document === 'undefined') return '';
    var fid = String(it.furnId || 'prop');
    if (v242.empIllustCache[fid]) return v242.empIllustCache[fid];

    var cv = document.createElement('canvas');
    cv.width = 240; cv.height = 128;
    var ctx = cv.getContext('2d');
    if (!ctx) return '';

    var tag = (fid + ' ' + String(it.label || '')).toLowerCase();
    var h = fnvHashV242(fid);

    /* Rich regional dark-medieval backdrop gradient */
    var bgPal = it.isBundle
      ? ['#451a03', '#161129', '#facc15']
      : (it.seasonTag === 'SOLSTICE'
          ? ['#0c4a6e', '#0f172a', '#7dd3fc']
          : (it.tier === 'EARNABLE'
              ? ['#064e3b', '#0f172a', '#4ade80']
              : ['#312e81', '#110e24', '#c084fc']));

    var grd = ctx.createRadialGradient(120, 52, 8, 120, 64, 130);
    grd.addColorStop(0, bgPal[0]);
    grd.addColorStop(1, bgPal[1]);
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, 240, 128);

    /* Gilded showroom floor plinth */
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = bgPal[2];
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(120, 102, 64, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    /* Bespoke Vector Silhouette Illustration Per Prop Archetype */
    ctx.save();
    ctx.translate(120, 96);
    if (/organ|bell_organ|choir/.test(tag)) {
      ctx.fillStyle = '#451a03'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.6;
      ctx.fillRect(-38, -32, 76, 30); ctx.strokeRect(-38, -32, 76, 30);
      var phs = [26, 38, 50, 62, 50, 38, 26];
      ctx.fillStyle = '#fde047';
      for (var pi = 0; pi < phs.length; pi++) {
        ctx.fillRect(-27 + pi * 8, -32 - phs[pi], 5.5, phs[pi]);
      }
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(-24, -18, 48, 5);
    } else if (/war_map|table|banquet|alchemy|alembic|bench|forge|anvil/.test(tag)) {
      ctx.fillStyle = '#5c2d16'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.8;
      ctx.fillRect(-48, -38, 96, 10); ctx.strokeRect(-48, -38, 96, 10);
      ctx.fillRect(-38, -28, 8, 28); ctx.fillRect(30, -28, 8, 28);
      if (/war_map/.test(tag)) {
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(-36, -42, 72, 4);
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.moveTo(-14, -42); ctx.lineTo(-9, -56); ctx.lineTo(-4, -42); ctx.fill();
        ctx.beginPath(); ctx.moveTo(12, -42); ctx.lineTo(17, -54); ctx.lineTo(22, -42); ctx.fill();
      } else {
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(-16, -48, 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15'; ctx.fillRect(10, -56, 11, 18);
      }
    } else if (/hearth|brazier|bowl|fire/.test(tag)) {
      ctx.fillStyle = '#334155'; ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-34, -26); ctx.lineTo(34, -26); ctx.lineTo(22, -4); ctx.lineTo(-22, -4); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = /storm|fulgurite|aurora|frost/.test(tag) ? '#38bdf8' : '#f97316';
      ctx.beginPath(); ctx.moveTo(-18, -26); ctx.quadraticCurveTo(0, -78, 18, -26); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.moveTo(-9, -26); ctx.quadraticCurveTo(0, -58, 9, -26); ctx.fill();
    } else if (/rose|window|stained|arch/.test(tag)) {
      ctx.strokeStyle = '#fde047'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -44, 32, 0, Math.PI * 2); ctx.stroke();
      var gCols = ['#ef4444', '#3b82f6', '#a855f7', '#10b981', '#f59e0b', '#ec4899'];
      for (var gi = 0; gi < 6; gi++) {
        var ga = (gi / 6) * Math.PI * 2;
        ctx.fillStyle = gCols[gi];
        ctx.beginPath(); ctx.arc(Math.cos(ga) * 16, -44 + Math.sin(ga) * 16, 7.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (/tree|pine|solstice|bonsai|planter|sapling/.test(tag)) {
      ctx.fillStyle = '#78350f'; ctx.fillRect(-14, -18, 28, 18);
      ctx.fillStyle = /bonsai|world_tree/.test(tag) ? '#eab308' : '#0d9488';
      ctx.beginPath(); ctx.moveTo(0, -78); ctx.lineTo(-32, -44); ctx.lineTo(32, -44); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -58); ctx.lineTo(-38, -18); ctx.lineTo(38, -18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(0, -81, 5, 0, Math.PI * 2); ctx.fill();
    } else if (/aquarium|reef|koi|fountain|pool|basin/.test(tag)) {
      ctx.fillStyle = '#0e7490'; ctx.strokeStyle = '#5eead4'; ctx.lineWidth = 2;
      ctx.fillRect(-40, -46, 80, 42); ctx.strokeRect(-40, -46, 80, 42);
      ctx.fillStyle = '#f43f5e'; ctx.beginPath(); ctx.arc(-14, -22, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(14, -28, 8, 0, Math.PI * 2); ctx.fill();
    } else if (/divan|throne|chair|sofa/.test(tag)) {
      ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2;
      ctx.fillRect(-38, -26, 76, 22); ctx.strokeRect(-38, -26, 76, 22);
      ctx.fillRect(-32, -58, 64, 32); ctx.strokeRect(-32, -58, 64, 32);
      if (/canopy/.test(tag)) {
        ctx.beginPath(); ctx.moveTo(-42, -62); ctx.lineTo(0, -80); ctx.lineTo(42, -62); ctx.closePath();
        ctx.fillStyle = '#d97706'; ctx.fill(); ctx.stroke();
      }
    } else if (/chandelier|lantern|candle/.test(tag)) {
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(0, -64); ctx.moveTo(-34, -48); ctx.lineTo(34, -48); ctx.stroke();
      [-32, -16, 0, 16, 32].forEach(function (cx) {
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(cx, -56, 4.5, 0, Math.PI * 2); ctx.fill();
      });
    } else if (/armor_stand|knight/.test(tag)) {
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#facc15'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, -66, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(-16, -54, 32, 30); ctx.strokeRect(-16, -54, 32, 30);
      ctx.fillStyle = '#991b1b'; ctx.fillRect(14, -50, 18, 28); ctx.strokeRect(14, -50, 18, 28);
    } else if (it.isBundle) {
      ctx.fillStyle = '#b45309'; ctx.strokeStyle = '#fef08a'; ctx.lineWidth = 2;
      ctx.fillRect(-38, -42, 32, 36); ctx.strokeRect(-38, -42, 32, 36);
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(-10, -58, 34, 52); ctx.strokeRect(-10, -58, 34, 52);
      ctx.fillStyle = '#047857'; ctx.fillRect(16, -36, 26, 30); ctx.strokeRect(16, -36, 26, 30);
    } else {
      var pCols = ['#38bdf8', '#c084fc', '#34d399', '#fb923c', '#facc15'];
      var cPick = pCols[h % pCols.length];
      ctx.fillStyle = cPick; ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(0, -74); ctx.lineTo(24, -36); ctx.lineTo(0, -8); ctx.lineTo(-24, -36); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    var outUrl = cv.toDataURL('image/png');
    v242.empIllustCache[fid] = outUrl;
    return outUrl;
  }

  function executeDirectEmporiumCommissionOrPlaceV242(furnId) {
    var Eng = root.LFGEngine;
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!Eng || !ss || !ss.profile || !furnId) return;

    /* 1. Delegate to native hidden [data-empbuy] button if bootClient rendered it */
    var origGrid = typeof document !== 'undefined' ? document.getElementById('emp-catalog-grid') : null;
    var nativeBuy = origGrid ? origGrid.querySelector('[data-empbuy="' + furnId + '"]') : null;
    if (nativeBuy) {
      nativeBuy.click();
      v242.lastEmpGridSig = '';
      setTimeout(function () { renderFullWidthArtisanShopGridV242(true); }, 25);
      return;
    }

    /* 2. Direct Authoritative Commission / Place Fallback for newly added v242 Catalog Items! */
    var itemDef = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === furnId; });
    if (!itemDef) return;
    var p = ss.profile;
    if (!p.ownedFurnishingCounts) p.ownedFurnishingCounts = {};
    var owned = Number(p.ownedFurnishingCounts[furnId]) || 0;

    /* If player already owns >= 1 of a non-bundle prop and is inside HOME, place +1 directly! */
    if (owned > 0 && !itemDef.isBundle && w && w.zone === 'HOME' && typeof w.spawnNewPlacedFurniture === 'function') {
      var spRes = w.spawnNewPlacedFurniture(furnId, false);
      if (spRes && spRes.ok) {
        showToastV242('Placed [' + itemDef.label + '] 2.8m in front of you!');
      }
      v242.lastEmpGridSig = '';
      renderFullWidthArtisanShopGridV242(true);
      return;
    }

    if (itemDef.tier === 'EARNABLE') {
      var needTally = Math.max(0, Number(itemDef.stampCost) || 0);
      var haveTally = Math.floor(Number(p.guildTallies || p.charterStamps || p.dailyStamps) || 0);
      if (needTally > 0 && haveTally < needTally) {
        /* Also allow crafting with 450g if player hasn't accumulated Guild Tallies yet */
        if (Math.floor(Number(p.gold) || 0) >= needTally * 200) {
          p.gold = Math.floor(Number(p.gold) || 0) - needTally * 200;
        } else {
          showToastV242('Requires ' + needTally + ' Guild Tally (or ' + (needTally * 200) + 'g Workshop Fee) to craft ' + itemDef.label + '.');
          return;
        }
      } else if (needTally > 0) {
        if (p.guildTallies !== undefined) p.guildTallies = Math.max(0, haveTally - needTally);
        else if (p.charterStamps !== undefined) p.charterStamps = Math.max(0, haveTally - needTally);
      }
      p.ownedFurnishingCounts[furnId] = owned + 1;
      ss.save();
      showToastV242('Crafted & Unlocked [' + itemDef.label + '] (Owned: x' + (owned + 1) + ')!');
    } else {
      var sale = ss.getActiveSaleState ? ss.getActiveSaleState() : { discountPct: 0 };
      var pr = Eng.computeEmporiumItemPrice
        ? Eng.computeEmporiumItemPrice(furnId, sale)
        : { finalPrice: Number(itemDef.baseSchmeckles) || 200 };
      var costSchm = Math.max(0, Number(pr.finalPrice !== undefined ? pr.finalPrice : itemDef.baseSchmeckles) || 0);
      var haveSchm = Math.floor(Number(p.schmeckles) || 0);
      if (haveSchm < costSchm) {
        showToastV242('Need ' + costSchm + ' Schmeckles for [' + itemDef.label + '] (You have ' + haveSchm + ' Schm). Open Charter Treasury tab to top up!');
        return;
      }
      p.schmeckles = haveSchm - costSchm;
      if (itemDef.isBundle && Array.isArray(itemDef.bundleItems)) {
        p.ownedFurnishingCounts[furnId] = owned + 1;
        for (var bi = 0; bi < itemDef.bundleItems.length; bi++) {
          var subId = itemDef.bundleItems[bi];
          p.ownedFurnishingCounts[subId] = (Number(p.ownedFurnishingCounts[subId]) || 0) + 1;
        }
        showToastV242('Commissioned Combo [' + itemDef.label + '] -- all ' + itemDef.bundleItems.length + ' props added to your Estate inventory!');
      } else {
        p.ownedFurnishingCounts[furnId] = owned + 1;
        showToastV242('Commissioned [' + itemDef.label + '] (Owned: x' + (owned + 1) + ')!');
      }
      ss.save();
    }

    var balEl = document.getElementById('emp-schmeckle-balance');
    if (balEl) balEl.textContent = Math.floor(Number(p.schmeckles) || 0) + ' Schmeckles';
    v242.lastEmpGridSig = '';
    renderFullWidthArtisanShopGridV242(true);
  }

  function executeDirectFloorPreviewInEstateV242(furnId) {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var E18 = root.LFGEstates18;
    if (!w || !ss || !ss.profile || !furnId) return;
    if (w.inCombat) {
      showToastV242('Finish active combat before previewing furnishings in your 3D Estate!');
      return;
    }

    if (w.zone !== 'HOME' && E18) {
      var est = ss.profile.estates || {};
      var unlockedMap = est.unlockedEstates || {};
      var homeId = est.primarySeatEstateId || Object.keys(unlockedMap)[0] || '';
      if (!homeId) {
        var empM = document.getElementById('emporium-modal');
        if (empM) empM.classList.remove('active');
        showToastV242('Claim your Free Starter City Estate (+100 Schmeckles!) first to place 3D furnishings!');
        var estM = document.getElementById('estate-modal');
        if (estM) estM.classList.add('active');
        if (typeof E18.render18EstatesModal === 'function') E18.render18EstatesModal();
        return;
      }
      E18.enter3dEstateInstance(homeId);
    }

    var empModal = document.getElementById('emporium-modal');
    if (empModal) empModal.classList.remove('active');

    var owned = ((ss.profile.ownedFurnishingCounts || {})[furnId]) || 0;
    if (typeof w.spawnNewPlacedFurniture === 'function') {
      w.spawnNewPlacedFurniture(furnId, owned <= 0);
    }
    if (E18 && typeof E18.openHomeOnlySimpleDecorStudio === 'function') {
      setTimeout(function () { E18.openHomeOnlySimpleDecorStudio(); }, 45);
    }
    showToastV242(owned > 0 ? 'Placed prop 2.8m ahead in your Estate!' : 'Previewing prop on your 3D Estate floor -- tap floor to move!');
  }

  function renderFullWidthArtisanShopGridV242(forceRebuild) {
    if (typeof document === 'undefined') return;
    registerExpandedArtisanCatalogAnd3dMeshesV242();

    var modal = document.getElementById('emporium-modal');
    var tileGrid = document.getElementById('v085-emp-tile-grid');
    var catPane = document.getElementById('emp-pane-catalog');
    var Eng = root.LFGEngine;
    if (!modal || !modal.classList.contains('active') || !tileGrid || !Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) return;
    if (catPane && catPane.style.display === 'none') return;

    var ss = resolveSaveStore();
    var p = (ss && ss.profile) || {};
    var activeCatBtn = modal.querySelector('[data-empcat].primary');
    var activeCat = (activeCatBtn && activeCatBtn.getAttribute('data-empcat')) || 'ALL';

    var items = Eng.ARTISAN_EMPORIUM_CATALOG.filter(function (it) {
      if (!it || !it.furnId) return false;
      if (activeCat === 'BUNDLES') return !!it.isBundle;
      if (activeCat === 'SOLSTICE') return it.seasonTag === 'SOLSTICE';
      if (activeCat === 'INTERACTIVE') return !!it.isInteractive;
      if (activeCat === 'EARNABLE') return it.tier === 'EARNABLE';
      return true;
    });

    var ownedMap = p.ownedFurnishingCounts || {};
    var schmNow = Math.floor(Number(p.schmeckles) || 0);
    var sig = activeCat + '|' + items.length + '|' + schmNow + '|' + JSON.stringify(ownedMap);
    if (!forceRebuild && v242.lastEmpGridSig === sig && tileGrid.querySelector('.v242-shop-card')) {
      return;
    }
    v242.lastEmpGridSig = sig;

    var balEl = document.getElementById('emp-schmeckle-balance');
    if (balEl) balEl.textContent = schmNow + ' Schmeckles';

    var sale = (ss && ss.getActiveSaleState) ? ss.getActiveSaleState() : { discountPct: 0 };

    tileGrid.innerHTML = items.map(function (it) {
      var fid = it.furnId;
      var owned = Number(ownedMap[fid]) || 0;
      var thumbUrl = getArtisanCardIllustrationUrlV242(it);
      var pr = Eng.computeEmporiumItemPrice
        ? Eng.computeEmporiumItemPrice(fid, sale)
        : { finalPrice: Number(it.baseSchmeckles) || 0, base: Number(it.baseSchmeckles) || 0, onSale: false };
      var finalSchm = (pr && pr.finalPrice !== undefined) ? pr.finalPrice : (Number(it.baseSchmeckles) || 0);

      var priceHtml;
      if (it.tier === 'EARNABLE') {
        priceHtml = '<span style="color:#86efac;">' + ((Number(it.stampCost) || 0) > 0 ? ('Free Workshop &bull; ' + it.stampCost + ' Guild Tally') : 'Included Starter Decor') + '</span>';
      } else if (pr && pr.onSale) {
        priceHtml = '<span style="text-decoration:line-through;color:#94a3b8;margin-right:5px;">' + pr.base + '</span><span style="color:#fde047;">' + finalSchm + ' Schmeckles (-' + pr.discountPct + '%)</span>';
      } else {
        priceHtml = '<span style="color:#fde047;">' + finalSchm + ' Schmeckles</span>';
      }

      var primaryBtnLbl = (owned > 0 && !it.isBundle)
        ? 'Place in Estate'
        : (it.tier === 'EARNABLE' ? 'Craft / Claim' : ('Commission (' + finalSchm + ')'));
      var primaryBtnStyle = (owned > 0 && !it.isBundle)
        ? 'background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;'
        : '';

      return '<div class="v085-emp-tile v242-shop-card" data-v242-shopcard="' + esc(fid) + '">' +
        '<div class="v085-emp-thumb-wrap">' +
          '<img src="' + thumbUrl + '" alt="' + esc(it.label) + '" />' +
          (it.isBundle ? '<span style="position:absolute;top:5px;left:6px;background:#854d0e;border:1px solid #fde047;color:#fef08a;font-size:8.5px;font-weight:900;padding:1px 6px;border-radius:5px;">COMBO SET</span>' : '') +
          (!it.isBundle && it.isInteractive ? '<span style="position:absolute;top:5px;left:6px;background:rgba(14,116,144,0.92);border:1px solid #7dd3fc;color:#e0f2fe;font-size:8.2px;font-weight:900;padding:1px 5px;border-radius:5px;">INTERACTIVE</span>' : '') +
          (owned > 0 ? '<span style="position:absolute;top:5px;right:6px;background:rgba(6,95,70,0.95);border:1px solid #6ee7b7;color:#ecfdf5;font-size:8.6px;font-weight:900;padding:1px 6px;border-radius:5px;">Owned x' + owned + '</span>' : '') +
        '</div>' +
        '<strong style="font-size:11.6px;color:#fffbeb;line-height:1.24;">' + esc(it.label) + '</strong>' +
        '<div style="font-size:9.6px;color:#cbd5e1;line-height:1.34;">' + esc(it.desc || 'Handcrafted Six Lands 3D estate furnishing.') + '</div>' +
        '<div style="font-size:10.4px;font-weight:900;margin-top:2px;">' + priceHtml + '</div>' +
        '<div class="v242-shop-actions">' +
          '<button type="button" class="btn primary" data-v242-emp-buy="' + esc(fid) + '" style="flex:1.2;padding:5px 8px;font-size:9.8px;' + primaryBtnStyle + '">' + esc(primaryBtnLbl) + '</button>' +
          '<button type="button" class="btn" data-v242-emp-try="' + esc(fid) + '" style="flex:1;padding:5px 7px;font-size:9.5px;border-color:#38bdf8;color:#bae6fd;">Try Floor</button>' +
          ((Number(it.baseSchmeckles) || 0) > 0
            ? ('<button type="button" class="btn" data-v242-emp-gift="' + esc(fid) + '" style="padding:5px 7px;font-size:9.4px;">Gift</button>')
            : '') +
        '</div>' +
      '</div>';
    }).join('');
  }

  function installFullWidthArtisanShopHooksV242() {
    injectStep3V242MorphAndShopStyles();
    registerExpandedArtisanCatalogAnd3dMeshesV242();
    if (typeof document === 'undefined' || document.__v242ShopHooksBound) return;
    document.__v242ShopHooksBound = true;

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      var buyBtn = t.closest('button[data-v242-emp-buy]');
      if (buyBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var fid = buyBtn.getAttribute('data-v242-emp-buy') || '';
        var ss = resolveSaveStore();
        var w = resolveWorld();
        var Eng = root.LFGEngine;
        var it = (Eng && Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG))
          ? Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === fid; })
          : null;
        var owned = (ss && ss.profile && ss.profile.ownedFurnishingCounts && ss.profile.ownedFurnishingCounts[fid]) || 0;
        if (owned > 0 && it && !it.isBundle) {
          executeDirectFloorPreviewInEstateV242(fid);
        } else {
          executeDirectEmporiumCommissionOrPlaceV242(fid);
        }
        return;
      }

      var tryBtn = t.closest('button[data-v242-emp-try]');
      if (tryBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        executeDirectFloorPreviewInEstateV242(tryBtn.getAttribute('data-v242-emp-try') || '');
        return;
      }

      var giftBtn = t.closest('button[data-v242-emp-gift]');
      if (giftBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var gFid = giftBtn.getAttribute('data-v242-emp-gift') || '';
        var origGrid = document.getElementById('emp-catalog-grid');
        var nativeGift = origGrid ? origGrid.querySelector('[data-empgift="' + gFid + '"]') : null;
        if (nativeGift) {
          nativeGift.click();
        } else {
          var recInp = document.getElementById('emp-gift-recipient');
          var recName = (recInp && recInp.value || '').trim();
          if (!recName) {
            showToastV242('Enter a Friend Hero Name in the Gift box above first!');
            if (recInp) recInp.focus();
          } else {
            showToastV242('Select Charter Treasury tab to mint a gift writ for ' + recName + '!');
          }
        }
        return;
      }

      if (t.closest('#drawer-emporium-btn, #pg-open-emporium-btn, #estate-open-emporium-btn, #furn-open-emporium-btn, #emporium-open-btn, [data-empcat], [data-emptab]')) {
        v242.lastEmpGridSig = '';
        setTimeout(function () { renderFullWidthArtisanShopGridV242(true); }, 20);
        setTimeout(function () { renderFullWidthArtisanShopGridV242(true); }, 75);
      }
    }, true);
  }

  /* ==========================================================================
   * MICRO-STEP 4 OF 4: MMORPG SQUAD SYNERGY COMBAT MECHANICS, ROLE MINI-GAMES
   * (CHOIR ZEAL, [OATH SYNERGY] COMBOS, +14% FLANKING, PERFECT GUARD RIPOSTE,
   * SYNCHRONIZED BOSS TOPPLE BURN) & ?v=242 ALPHA VERSION / SW SYNC
   * ========================================================================== */
  function injectStep4V242SynergyAndBadgeStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v242-step4-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v242-step4-styles';
    st.textContent = [
      '#v242-oath-synergy-btn {',
      '  position: fixed; z-index: 16; pointer-events: auto; cursor: pointer;',
      '  right: 142px; bottom: 96px;',
      '  display: none; align-items: center; gap: 6px;',
      '  padding: 7px 13px; border-radius: 16px;',
      '  background: linear-gradient(135deg, #581c87 0%, #b45309 55%, #ca8a04 100%);',
      '  border: 2px solid #fef08a; color: #fffbeb;',
      '  font-family: "Cinzel", Georgia, serif; font-size: 10.6px; font-weight: 900;',
      '  letter-spacing: 0.4px; text-shadow: 0 1px 3px #000;',
      '  box-shadow: 0 0 18px rgba(250, 204, 21, 0.72), 0 5px 16px rgba(0, 0, 0, 0.9);',
      '  animation: v242SynergyPulse 0.9s ease-in-out infinite alternate;',
      '}',
      'html body.desktop-mmo-hud #v242-oath-synergy-btn {',
      '  right: auto; left: 50%; transform: translateX(-50%); bottom: 118px;',
      '}',
      '#v242-oath-synergy-btn.active { display: inline-flex; }',
      '@keyframes v242SynergyPulse {',
      '  0%   { filter: brightness(1.0); box-shadow: 0 0 12px rgba(250, 204, 21, 0.55), 0 4px 12px rgba(0,0,0,0.88); }',
      '  100% { filter: brightness(1.18); box-shadow: 0 0 22px rgba(253, 224, 71, 0.95), 0 6px 18px rgba(0,0,0,0.94); }',
      '}',
      '#v242-role-buff-pill {',
      '  display: none; align-items: center; gap: 4px; margin-top: 3px;',
      '  padding: 1px 7px; border-radius: 7px; width: max-content;',
      '  background: rgba(120, 53, 15, 0.78); border: 1px solid #fde047;',
      '  color: #fef08a; font-size: 8.9px; font-weight: 900;',
      '}',
      '#v242-role-buff-pill.active { display: inline-flex; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function emitCleanSynergyFctV242(w, x, y, z, text, colorHex) {
    if (!w || !w.callbacks || typeof w.callbacks.onFct !== 'function') return;
    try {
      w.callbacks.onFct({
        x: Number(x) || 0,
        y: Number(y) || 1.75,
        z: Number(z) || 0,
        text: text,
        color: colorHex || '#fde047',
        kind: 'SKILL_SYNERGY'
      });
    } catch (_) {}
  }

  function emitCleanSynergyVfxV242(w, grammar, element, origin, target, radius) {
    if (!w || !w.callbacks || typeof w.callbacks.onSkillVfx !== 'function') return;
    try {
      w.callbacks.onSkillVfx({
        grammar: grammar || 'SELF_RADIAL',
        element: element || 'HEAL',
        origin: { x: (origin && origin.x) || 0, y: 1.25, z: (origin && origin.z) || 0 },
        target: { x: (target && target.x) || 0, y: 1.15, z: (target && target.z) || 0 },
        radius: radius || 4.0
      });
    } catch (_) {}
  }

  /* 4A. Sanctum Cleric Choir Zeal (+15% Non-Cleric Squad Power on Heals/Shields; 0.0 Cleric Enemy Dmg!) */
  function grantClericChoirZealToSquadV242(world, casterHero, grantBarrierPct) {
    if (!world || !Array.isArray(world.party)) return;
    var nowMs = Date.now();
    v242.zealUntilMs = Math.max(v242.zealUntilMs || 0, nowMs + 5500);

    for (var i = 0; i < world.party.length; i++) {
      var m = world.party[i];
      if (!m || m.hp <= 0) continue;

      /* Optional Purified Grace protective ward on wounded teammates */
      if (grantBarrierPct > 0) {
        var maxH = Math.max(500, Number(m.maxHp) || 1200);
        var addShield = Math.round(maxH * grantBarrierPct);
        m.shieldHp = Math.max(Number(m.shieldHp) || 0, addShield);
        if (m.barrier !== undefined) m.barrier = Math.max(Number(m.barrier) || 0, addShield);
      }

      /* Strictly preserve DEC-007: Sanctum Cleric NEVER gains offensive enemy damage! */
      if (m.classId === 'sanctum_cleric') continue;

      if (!m.__v242BaseAtkSnapshot || m.atk < m.__v242BaseAtkSnapshot * 0.92) {
        m.__v242BaseAtkSnapshot = Math.max(24, Number(m.__v100RawAiAtk || m.atk) || 48);
      }
      m.__v242ZealUntilMs = v242.zealUntilMs;
      m.atk = Math.round(m.__v242BaseAtkSnapshot * 1.15);
      m.resource = Math.min(m.maxResource || 100, (Number(m.resource) || 0) + 5);
    }

    if (world.inCombat && casterHero && nowMs - (v242.lastZealCalloutMs || 0) > 6800) {
      v242.lastZealCalloutMs = nowMs;
      emitCleanSynergyFctV242(world, casterHero.x, 1.92, casterHero.z, 'CHOIR ZEAL! +15% SQUAD POWER', '#fde047');
    }
  }

  /* 4B. Role-Authentic 4-Hero [OATH SYNERGY] Combo Execution */
  function getSynergyLabelForClassV242(cid) {
    if (cid === 'sanctum_cleric') return 'SYNERGY: Choir Sanctuary Bell [X]';
    if (cid === 'ironclad_vanguard') return 'SYNERGY: Bastion Anvil Slam [X]';
    if (cid === 'arcane_magus') return 'SYNERGY: Astral Star-Nova [X]';
    return 'SYNERGY: Outrider Cross-Rend [X]';
  }

  function primeOathSynergyWindowV242(world, targetEnemy) {
    if (!world || !world.inCombat || world.pausedByStartMenu) return;
    var nowMs = Date.now();
    if (nowMs < (v242.synergyCooldownUntilMs || 0)) return;
    if (nowMs < (v242.synergyReadyUntilMs || 0)) return;
    v242.synergyReadyUntilMs = nowMs + 5400;
    v242.synergyTargetId = (targetEnemy && targetEnemy.id) || world.selectedUnitId || '';
  }

  function triggerOathSynergyComboNowV242() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!w || !w.inCombat || w.pausedByStartMenu) return false;
    var nowMs = Date.now();
    if (nowMs > (v242.synergyReadyUntilMs || 0)) return false;

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh || lh.hp <= 0) return false;
    var cid = (ss && ss.profile && ss.profile.activeClassId) || lh.classId || 'ironclad_vanguard';

    v242.synergyReadyUntilMs = 0;
    v242.synergyCooldownUntilMs = nowMs + 9500;
    syncOathSynergyDomButtonV242();

    /* Find primary engaged target for Tank/DPS synergies */
    var en = null;
    if (Array.isArray(w.enemies)) {
      en = w.enemies.find(function (e) { return e && e.hp > 0 && e.id === v242.synergyTargetId; }) ||
           w.enemies.find(function (e) { return e && e.hp > 0 && e.id === w.selectedUnitId; }) ||
           w.enemies.find(function (e) { return e && e.hp > 0 && (e.__v090Aggroed || w.zone === 'DUNGEON'); });
    }

    /* 1. PURE NON-ATTACKING SANCTUM CLERIC (DEC-007: 0.0 Enemy Damage! Squad Heal + 18% Barrier + +18 Magicka + Zeal) */
    if (cid === 'sanctum_cleric') {
      if (Array.isArray(w.party)) {
        for (var pi = 0; pi < w.party.length; pi++) {
          var ally = w.party[pi];
          if (!ally || ally.hp <= 0) continue;
          var maxH = Math.max(600, Number(ally.maxHp) || 1400);
          var mendAmt = Math.round(maxH * 0.22);
          ally.hp = Math.min(maxH, (Number(ally.hp) || 1) + mendAmt);
        }
      }
      lh.resource = Math.min(lh.maxResource || 100, (Number(lh.resource) || 0) + 18);
      lh.ultimateCharge = Math.min(100, (Number(lh.ultimateCharge) || 0) + 8);
      grantClericChoirZealToSquadV242(w, lh, 0.18);
      emitCleanSynergyVfxV242(w, 'SELF_RADIAL', 'HEAL', lh, lh, 9.0);
      emitCleanSynergyFctV242(w, lh.x, 2.0, lh.z, 'OATH SYNERGY: CHOIR BELL (+22% MEND & WARD)', '#4ade80');
      if (w.callbacks && w.callbacks.onSfx) { try { w.callbacks.onSfx('HEAL_CHIME'); } catch (_) {} }
      return true;
    }

    if (!en) return false;
    var basePwr = Math.max(32, Number(lh.atk || lh.power) || 56);

    /* 2. IRONCLAD VANGUARD (Bastion Anvil Slam: AoE Taunt + +32 Posture Break + 16% Party Iron Aegis) */
    if (cid === 'ironclad_vanguard') {
      var hitCount = 0;
      for (var vi = 0; vi < w.enemies.length; vi++) {
        var foe = w.enemies[vi];
        if (!foe || foe.hp <= 0) continue;
        if (Math.hypot((foe.x || 0) - (lh.x || 0), (foe.z || 0) - (lh.z || 0)) <= 9.5) {
          var vDmg = Math.max(45, Math.round(basePwr * 1.65));
          foe.hp = Math.max(0, foe.hp - vDmg);
          foe.aggroTargetId = lh.id;
          if (typeof foe.posture === 'number') {
            foe.posture = Math.min(foe.maxPosture || 100, foe.posture + 32);
          }
          emitCleanSynergyFctV242(w, foe.x, 1.62, foe.z, vDmg + '!', '#fde047');
          hitCount++;
        }
      }
      if (Array.isArray(w.party)) {
        for (var ai = 0; ai < w.party.length; ai++) {
          var pm = w.party[ai];
          if (pm && pm.hp > 0) pm.shieldHp = Math.max(Number(pm.shieldHp) || 0, Math.round((pm.maxHp || 1400) * 0.16));
        }
      }
      lh.resource = Math.min(lh.maxResource || 100, (Number(lh.resource) || 0) + 15);
      emitCleanSynergyVfxV242(w, 'SELF_RADIAL', 'EARTH', lh, en, 6.5);
      emitCleanSynergyFctV242(w, lh.x, 2.0, lh.z, 'OATH SYNERGY: BASTION ANVIL (' + Math.max(1, hitCount) + ' TAUNTED)', '#fde047');
      return true;
    }

    /* 3. ARCANE MAGUS (Astral Star-Nova: 7m AoE Prismatic Burst + +26 Posture + +16 Magicka) */
    if (cid === 'arcane_magus') {
      for (var mi = 0; mi < w.enemies.length; mi++) {
        var mFoe = w.enemies[mi];
        if (!mFoe || mFoe.hp <= 0) continue;
        if (Math.hypot((mFoe.x || 0) - (en.x || 0), (mFoe.z || 0) - (en.z || 0)) <= 7.2) {
          var mDmg = Math.max(68, Math.round(basePwr * 2.25));
          mFoe.hp = Math.max(0, mFoe.hp - mDmg);
          if (typeof mFoe.posture === 'number') mFoe.posture = Math.min(mFoe.maxPosture || 100, mFoe.posture + 26);
          emitCleanSynergyFctV242(w, mFoe.x, 1.65, mFoe.z, mDmg + '!', '#fde047');
        }
      }
      lh.resource = Math.min(lh.maxResource || 100, (Number(lh.resource) || 0) + 16);
      emitCleanSynergyVfxV242(w, 'SELF_RADIAL', 'LIGHTNING', en, en, 6.2);
      emitCleanSynergyFctV242(w, en.x, 2.05, en.z, 'OATH SYNERGY: ASTRAL NOVA!', '#7dd3fc');
      return true;
    }

    /* 4. SHADOW SKIRMISHER (Outrider Cross-Rend: High-Crit Flank/Execute Burst + +16 Stamina) */
    var hpRatio = (Number(en.hp) || 1) / Math.max(1, Number(en.maxHp) || 1000);
    var execMult = hpRatio <= 0.40 ? 1.35 : 1.0;
    var sDmg = Math.max(76, Math.round(basePwr * 2.40 * execMult));
    en.hp = Math.max(0, en.hp - sDmg);
    if (typeof en.posture === 'number') en.posture = Math.min(en.maxPosture || 100, en.posture + 24);
    lh.resource = Math.min(lh.maxResource || 100, (Number(lh.resource) || 0) + 16);
    emitCleanSynergyVfxV242(w, 'RANGED_BLAST', 'SHADOW', lh, en, 3.8);
    emitCleanSynergyFctV242(w, en.x, 1.68, en.z, sDmg + '!', '#fde047');
    emitCleanSynergyFctV242(w, en.x, 2.08, en.z, hpRatio <= 0.40 ? 'OATH SYNERGY: EXECUTE REND!' : 'OATH SYNERGY: CROSS-REND!', '#4ade80');
    return true;
  }

  function syncOathSynergyDomButtonV242() {
    if (typeof document === 'undefined') return;
    injectStep4V242SynergyAndBadgeStyles();

    var hud = document.getElementById('hud-root');
    if (!hud) return;

    var btn = document.getElementById('v242-oath-synergy-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button';
      btn.id = 'v242-oath-synergy-btn';
      btn.className = 'interactive';
      btn.addEventListener('click', function (ev) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        triggerOathSynergyComboNowV242();
      }, true);
      hud.appendChild(btn);
    }

    var vitals = document.getElementById('player-vitals-card');
    var buffPill = document.getElementById('v242-role-buff-pill');
    if (vitals && !buffPill) {
      buffPill = document.createElement('div');
      buffPill.id = 'v242-role-buff-pill';
      vitals.appendChild(buffPill);
    }

    var w = resolveWorld();
    var ss = resolveSaveStore();
    var nowMs = Date.now();
    var cid = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
    var showSyn = !!(w && w.inCombat && !w.pausedByStartMenu && nowMs < (v242.synergyReadyUntilMs || 0));

    btn.classList.toggle('active', showSyn);
    if (showSyn) {
      var rem = Math.max(1, Math.ceil(((v242.synergyReadyUntilMs || 0) - nowMs) / 1000));
      var wantTxt = getSynergyLabelForClassV242(cid) + ' (' + rem + 's)';
      if (btn.textContent !== wantTxt) btn.textContent = wantTxt;
    }

    if (buffPill) {
      var zealOn = (nowMs < (v242.zealUntilMs || 0));
      var ripOn = (cid === 'ironclad_vanguard' && nowMs < (v242.riposteReadyUntilMs || 0));
      buffPill.classList.toggle('active', zealOn || ripOn);
      if (ripOn) {
        buffPill.textContent = 'RIPOSTE READY (1.65x Next Swing)';
      } else if (zealOn) {
        var zSec = Math.max(1, Math.ceil(((v242.zealUntilMs || 0) - nowMs) / 1000));
        buffPill.textContent = 'CHOIR ZEAL (+15% Squad Power ' + zSec + 's)';
      }
    }
  }

  /* 4C. Combat Tick & Action Hooks: Flanking (+14%), Perfect Guard Riposte & Toppled Boss Burn */
  function stepSquadSynergyAndRoleMiniGamesV242(world, stepDt) {
    if (!world || world.pausedByStartMenu) return;
    var nowMs = Date.now();

    /* Expire Choir Zeal cleanly when timer ends */
    if (Array.isArray(world.party) && nowMs >= (v242.zealUntilMs || 0) && (v242.zealUntilMs || 0) > 0) {
      v242.zealUntilMs = 0;
      for (var pi = 0; pi < world.party.length; pi++) {
        var m = world.party[pi];
        if (m && m.classId !== 'sanctum_cleric' && m.__v242BaseAtkSnapshot) {
          m.atk = m.__v242BaseAtkSnapshot;
        }
      }
    }

    if (!world.inCombat || !Array.isArray(world.enemies)) return;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh || lh.hp <= 0) return;

    /* 1. Vanguard Perfect Guard Riposte when actively blocking near an enemy telegraph wind-up */
    if (lh.classId === 'ironclad_vanguard' && lh.isBlocking && Array.isArray(world.telegraphs) && world.telegraphs.length > 0) {
      if (nowMs - (v242.lastPerfectGuardMs || 0) > 3600) {
        for (var ti = 0; ti < world.telegraphs.length; ti++) {
          var tg = world.telegraphs[ti];
          if (!tg || tg.isFriendly) continue;
          var dTg = Math.hypot((tg.x || 0) - (lh.x || 0), (tg.z || 0) - (lh.z || 0));
          if (dTg <= Math.max(5.5, (Number(tg.radius) || 4.0) + 1.5)) {
            v242.lastPerfectGuardMs = nowMs;
            v242.riposteReadyUntilMs = nowMs + 4500;
            lh.resource = Math.min(lh.maxResource || 100, (Number(lh.resource) || 0) + 12);
            lh.shieldHp = Math.max(Number(lh.shieldHp) || 0, Math.round((lh.maxHp || 1800) * 0.12));
            var nearFoe = world.enemies.find(function (e) { return e && e.hp > 0 && Math.hypot((e.x || 0) - (lh.x || 0), (e.z || 0) - (lh.z || 0)) <= 7.0; });
            if (nearFoe && typeof nearFoe.posture === 'number') {
              nearFoe.posture = Math.min(nearFoe.maxPosture || 100, nearFoe.posture + 28);
            }
            primeOathSynergyWindowV242(world, nearFoe);
            emitCleanSynergyFctV242(world, lh.x, 1.95, lh.z, 'PERFECT GUARD! RIPOSTE PRIMED', '#fde047');
            break;
          }
        }
      }
    }

    /* 2. Auto-prime [OATH SYNERGY] whenever AI Vanguard Tank holds >=1 engaged foe in combat */
    var aiTank = Array.isArray(world.party)
      ? world.party.find(function (p) { return p && !p.isLocal && p.hp > 0 && p.classId === 'ironclad_vanguard'; })
      : null;
    for (var ei = 0; ei < world.enemies.length; ei++) {
      var en = world.enemies[ei];
      if (!en || en.hp <= 0) continue;

      if (aiTank && en.aggroTargetId === aiTank.id) {
        primeOathSynergyWindowV242(world, en);
      }

      /* 3. Synchronized 4-Hero Boss Topple Burn Window! */
      if (en.statuses && en.statuses.BOSS_TOPPLED && v242.lastToppleSyncId !== (en.id + '_' + Math.floor(nowMs / 6000))) {
        v242.lastToppleSyncId = en.id + '_' + Math.floor(nowMs / 6000);
        primeOathSynergyWindowV242(world, en);
        if (Array.isArray(world.party)) {
          for (var si = 0; si < world.party.length; si++) {
            var sm = world.party[si];
            if (sm && !sm.isLocal && sm.hp > 0) {
              sm.targetId = en.id;
              sm.resource = Math.min(sm.maxResource || 100, (Number(sm.resource) || 0) + 25);
            }
          }
        }
        emitCleanSynergyFctV242(world, en.x, 2.2, en.z, 'FOE TOPPLED! SQUAD ALL-OUT BURN!', '#fde047');
      }
    }
  }

  function installRoleSynergyActionHooksV242() {
    injectStep4V242SynergyAndBadgeStyles();
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (!CWP) return;

    if (!CWP.__v242SynergyPrimHooked && typeof CWP.performPrimaryAction === 'function') {
      CWP.__v242SynergyPrimHooked = true;
      var prevPrim = CWP.performPrimaryAction;
      CWP.performPrimaryAction = function (heroArg, isAuto) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var nowMs = Date.now();
        var savedAtk = h ? h.atk : 0;
        var boosted = false;
        var flankedEnemy = null;

        if (h && h.isLocal && this.inCombat) {
          /* Sanctum Cleric MEND pulse empowers squad with Choir Zeal (0.0 Cleric offensive dmg!) */
          if (h.classId === 'sanctum_cleric') {
            grantClericChoirZealToSquadV242(this, h, 0);
            if (!isAuto && Number(h.comboStep) === 2) primeOathSynergyWindowV242(this, null);
          } else if (h.classId === 'ironclad_vanguard' && nowMs < (v242.riposteReadyUntilMs || 0)) {
            v242.riposteReadyUntilMs = 0;
            h.atk = Math.round((Number(h.atk) || 45) * 1.65);
            boosted = true;
            emitCleanSynergyFctV242(this, h.x, 1.88, h.z, 'SHIELD RIPOSTE! (1.65x)', '#fde047');
          } else if (h.classId === 'arcane_magus' || h.classId === 'shadow_skirmisher') {
            /* +14% Flanking bonus when attacking from flank/behind while Vanguard holds frontal aggro */
            var tgt = Array.isArray(this.enemies)
              ? this.enemies.find(function (e) { return e && e.hp > 0 && e.id === this.selectedUnitId; }, this)
              : null;
            if (tgt && tgt.aggroTargetId && tgt.aggroTargetId !== h.id && Number.isFinite(tgt.yaw)) {
              var dx = (h.x || 0) - (tgt.x || 0);
              var dz = (h.z || 0) - (tgt.z || 0);
              var d = Math.hypot(dx, dz) || 1;
              var faceX = Math.sin(tgt.yaw), faceZ = Math.cos(tgt.yaw);
              var dot = (dx / d) * faceX + (dz / d) * faceZ;
              if (dot < 0.25) {
                h.atk = Math.round((Number(h.atk) || 50) * 1.14);
                boosted = true;
                flankedEnemy = tgt;
                h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 3);
              }
            }
          }
        }

        try {
          var res = prevPrim.apply(this, arguments);
          if (flankedEnemy && nowMs - (v242.lastFlankCalloutMs || 0) > 4200) {
            v242.lastFlankCalloutMs = nowMs;
            emitCleanSynergyFctV242(this, flankedEnemy.x, 1.98, flankedEnemy.z, 'FLANKING +14%', '#fdba74');
          }
          if (h && h.isLocal && this.inCombat && !isAuto && Number(h.comboStep) === 3) {
            primeOathSynergyWindowV242(this, flankedEnemy);
          }
          return res;
        } finally {
          if (boosted && h) h.atk = savedAtk;
        }
      };
    }

    if (!CWP.__v242SynergySkillHooked && typeof CWP.castSkill === 'function') {
      CWP.__v242SynergySkillHooked = true;
      var prevCast = CWP.castSkill;
      CWP.castSkill = function (heroArg, skillId, opts) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var sk = (skillId && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(skillId) : null;
        var out = prevCast.apply(this, arguments);
        if (h && sk && (h.classId === 'sanctum_cleric' || sk.weaponId === 'healing_staff' || sk.weaponId === 'healing_rod')) {
          var giveWard = (sk.cleanseParty || sk.cleanseSelf) ? 0.12 : 0;
          grantClericChoirZealToSquadV242(this, h, giveWard);
          if (this.inCombat) primeOathSynergyWindowV242(this, null);
        }
        return out;
      };
    }

    if (typeof document !== 'undefined' && !document.__v242SynergyKeyBound) {
      document.__v242SynergyKeyBound = true;
      root.addEventListener('keydown', function (ev) {
        if (!ev || !ev.key) return;
        var tag = (ev.target && ev.target.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
        var k = ev.key.toLowerCase();
        if ((k === 'x' || k === 'g') && Date.now() < (v242.synergyReadyUntilMs || 0)) {
          triggerOathSynergyComboNowV242();
        }
      }, false);
    }
  }

  /* 4D. Lock Version Badges to "v1.0 ALPHA (?v=242)" & Register ./lfg_sw.js?v=243 */
  function syncV242VersionBadgesAndServiceWorker() {
    if (typeof document !== 'undefined') {
      var pgHeader = document.getElementById('v086-pg-logo-header');
      if (pgHeader) {
        var pills = pgHeader.querySelectorAll('.pill');
        for (var i = 0; i < pills.length; i++) {
          var tx = pills[i].textContent || '';
          if (tx.indexOf('?v=23') >= 0 || tx.indexOf('?v=24') >= 0 || tx.indexOf('OPEN BETA') >= 0 || tx.indexOf('ALPHA') >= 0 || tx.indexOf('BUILD v1.0') >= 0) {
            if (pills[i].textContent !== 'v1.0 LAUNCH (?v=243)') {
              pills[i].textContent = 'v1.0 LAUNCH (?v=243)';
            }
          }
        }
      }
      var credBadge = document.getElementById('lfg-credits-version-badge');
      if (credBadge && credBadge.children && credBadge.children.length > 1) {
        var sub = credBadge.children[1];
        var wantSub = 'v1.0 Launch (?v=243) | 30/45/60 FPS Smooth Engine | Passive Roam + Oath Synergies | 14-Track Audio';
        if (sub && sub.textContent !== wantSub) sub.textContent = wantSub;
      }
    }

    if (!root.__v242SwRegistered && root.navigator && 'serviceWorker' in root.navigator && root.location) {
      var proto = String(root.location.protocol || '');
      var host = String(root.location.hostname || '');
      if (proto === 'https:' || host === 'localhost' || host === '127.0.0.1') {
        root.__v242SwRegistered = true;
        root.__v241SwRegistered = true;
        try { root.navigator.serviceWorker.register('./lfg_sw.js?v=243').catch(function () {}); } catch (_) {}
      }
    }
  }

  function bootPolishV242() {
    keepVisibleRoamersAtFullFrameRateV242();
    installAttackAndFocusEngageHooksV242();
    installRoleSynergyActionHooksV242();
    installMusicGestureAndStallWatchdogV242();
    installGearInspectAutoScrollAndHooksV242();
    sanitizeAllProfileItemsAndRoleLabelsV242(resolveSaveStore());
    applyCopyrightSafeMedievalSkillRenamesV242();
    installMorphPreviewClickInterceptorV242();
    installFullWidthArtisanShopHooksV242();
    syncOathSynergyDomButtonV242();
    syncV242VersionBadgesAndServiceWorker();

    setTimeout(function () {
      installAttackAndFocusEngageHooksV242();
      installRoleSynergyActionHooksV242();
      applyCopyrightSafeMedievalSkillRenamesV242();
      registerExpandedArtisanCatalogAnd3dMeshesV242();
      syncV242VersionBadgesAndServiceWorker();
    }, 240);
    setTimeout(function () {
      installAttackAndFocusEngageHooksV242();
      installRoleSynergyActionHooksV242();
      applyCopyrightSafeMedievalSkillRenamesV242();
      syncV242VersionBadgesAndServiceWorker();
    }, 680);
    setTimeout(function () {
      installAttackAndFocusEngageHooksV242();
      installRoleSynergyActionHooksV242();
      applyCopyrightSafeMedievalSkillRenamesV242();
      syncV242VersionBadgesAndServiceWorker();
    }, 1050);

    setInterval(function () {
      keepVisibleRoamersAtFullFrameRateV242();
      installAttackAndFocusEngageHooksV242();
      installRoleSynergyActionHooksV242();
      tickAudioStallWatchdogV242(Date.now());
      renderUnifiedSingleGearInspectorV242(false);
      decorateSkillsTomeMorphPreviewButtonsV242();
      renderFullWidthArtisanShopGridV242(false);
      syncOathSynergyDomButtonV242();
      syncV242VersionBadgesAndServiceWorker();
    }, 300);
  }

  root.LFGPolishV242 = {
    version: '1.0.0-ALPHA-V242',
    state: v242,
    engageOverlandPackCleanlyV242: engageOverlandPackCleanlyV242,
    forceKickActiveAudioDeckV242: forceKickActiveAudioDeckV242,
    normalizeMedievalItemDisplayNameV242: normalizeMedievalItemDisplayNameV242,
    renderUnifiedSingleGearInspectorV242: renderUnifiedSingleGearInspectorV242,
    scrollGearDrawerToInspectorV242: scrollGearDrawerToInspectorV242,
    applyCopyrightSafeMedievalSkillRenamesV242: applyCopyrightSafeMedievalSkillRenamesV242,
    decorateSkillsTomeMorphPreviewButtonsV242: decorateSkillsTomeMorphPreviewButtonsV242,
    renderFullWidthArtisanShopGridV242: renderFullWidthArtisanShopGridV242,
    triggerOathSynergyComboNowV242: triggerOathSynergyComboNowV242
  };

  hookAudioContextRegistryV242();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootPolishV242, 210);
      });
    } else {
      setTimeout(bootPolishV242, 210);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
