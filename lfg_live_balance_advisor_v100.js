/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 TRACK B: IN-GAME GEMINI LIVE-BALANCE ADVISOR
 * File: lfg_live_balance_advisor_v100.js
 * Playbook: PB-GAME-POLISH-001 Sec. 3 (DEC-055, DEC-074, DEC-007)
 * Architecture: Decoupled Telemetry Ring-Buffer & Sandbox Multiplier Module
 *
 * Capabilities:
 * 1. Zero-PII 5-Stream (+ 7-Stream ICM) Combat Telemetry Ring-Buffer:
 *    - Stream 1: Incoming Spike Ratio (damageTaken / maxHp) separating
 *      un-telegraphed basic enemy swipes from heavy crimson telegraphs.
 *    - Stream 2: Heavy Telegraph Counterplay Rate (Dodge-Roll & Fury-Block %).
 *    - Stream 3: Time-to-Kill (TTK) across Add Packs, Mini-Bosses & Bosses +
 *      Skill/Weave Uptime %.
 *    - Stream 4: Party Survival Floor (lowest party HP %), Wipe Cadence &
 *      Healer HPS (strictly asserting 0.0 offensive enemy damage on Sanctum
 *      Cleric per DEC-007).
 *    - Stream 5: Resource Starvation Rate (dry-tap skill presses/min vs.
 *      Heavy-Attack / Draught resource restores).
 * 2. Automated PB-GAME-POLISH-001 Sec. 3.2 Threshold Diagnosis & Prescriptions:
 *    - Overtuned Enemy Swipe ("Swiping Us"): >32% Tank HP or >48% DPS/Healer HP
 *    - Undertuned / "Too Easy": <6s Add Pack or <18s Mini-Boss, >=92% HP floor,
 *      0 blocks/dodges
 *    - Damage-Sponge Slog: >28s Add Pack or >110s Mini-Boss at >=75% skill/weave
 *    - Resource Starvation: >4 dry-taps/min
 * 3. Safe Sandbox Live-Tuning Preview & Optional Session-Only "Hi Gemini" Call:
 *    - Mounted strictly inside PIN-gated #arch-unlocked-pane (100% invisible to
 *      normal players; zero hardcoded API keys or plaintext PINs in repo).
 *    - Non-destructively previews enemyAtkMul, enemyHpMul, telegraphWindupSec,
 *      telegraphCdDeltaSec, skillCostRefundPct & resourceRestoreBonus with
 *      1-tap Reset to 1.0x Baseline and Decision-Log JSON Export.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_LIVE_BALANCE_ADVISOR_V100_APPLIED__) return;
  root.__LFG_LIVE_BALANCE_ADVISOR_V100_APPLIED__ = true;

  var RING_CAP = 180;
  var SESSION_KEY_STORAGE = 'lfg_trackb_gemini_key_session';

  var tbState = {
    world: null,
    saveStore: null,
    sessionStartMs: Date.now(),
    activeCombatSec: 0.0,
    /* Bounded Ring Buffers (O(1) memory cap across 180-day play) */
    basicSwipes: [],       /* { pct, dmg, maxHp, isTank, archetype, zone } */
    telegraphHits: [],     /* { pct, dmg, label } */
    ttkAddPacks: [],       /* seconds */
    ttkMiniBosses: [],     /* seconds */
    ttkFinalBosses: [],    /* seconds */
    pullFloorPcts: [],     /* lowest party HP % per completed pull */
    /* Running Counters */
    maxBasicSwipePct: 0.0,
    maxBasicSwipeArchetype: 'None',
    maxBasicSwipeRoleIsTank: true,
    telegraphsTotal: 0,
    telegraphsEvadedOrBlocked: 0,
    blocksUsedCount: 0,
    dodgesUsedCount: 0,
    wipesCount: 0,
    pullsCount: 0,
    lowestPartyHpFloorPct: 100.0,
    dryTapCount: 0,
    lastDryTapSkill: '',
    heavyRestoreCount: 0,
    activeSkillOrWeaveTicks: 0,
    totalCombatTicks: 0,
    healerOffensiveViolations: 0,
    /* Per-Tick Tracking State */
    prevHeroVitals: null,  /* { hpPlusBarrier, resource, wasAlive } */
    lastTelegraphDetonatedMs: 0,
    seenTelegraphMap: {},
    enemyEngageMap: {},    /* enemyId -> { startMs, isBoss, isFinal, name, maxHp } */
    pullState: {
      active: false,
      startMs: 0,
      tier: 'ADD_PACK',
      minPartyPct: 100.0,
      hadKill: false
    },
    /* Non-Destructive Sandbox Tuning Multipliers (1.0 = Canonical Baseline) */
    sandbox: {
      active: false,
      enemyAtkMul: 1.00,
      enemyHpMul: 1.00,
      telegraphWindupDeltaSec: 0.00,
      telegraphCdDeltaSec: 0.00,
      skillCostRefundPct: 0.00,
      resourceRestoreBonus: 0,
      toppleVulnBonusPct: 0
    },
    lastAiAdviceText: '',
    lastDiagnosis: null,
    uiMounted: false,
    lastUiRefreshMs: 0
  };

  function pushBounded(arr, item, maxLen) {
    arr.push(item);
    var cap = maxLen || RING_CAP;
    if (arr.length > cap) {
      arr.splice(0, arr.length - cap);
    }
  }

  function avgOf(arr) {
    if (!Array.isArray(arr) || arr.length === 0) return 0;
    var sum = 0;
    for (var i = 0; i < arr.length; i++) sum += (Number(arr[i]) || 0);
    return sum / arr.length;
  }

  function clampNum(val, lo, hi, fallback) {
    var n = Number(val);
    if (!Number.isFinite(n)) return fallback;
    return Math.max(lo, Math.min(hi, n));
  }

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function resolveLiveWorld() {
    if (tbState.world) return tbState.world;
    var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
    var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
    var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    tbState.world = c1 || c2 || c3 || c4 || null;
    if (tbState.world && tbState.world.saveStore && !tbState.saveStore) {
      tbState.saveStore = tbState.world.saveStore;
    }
    return tbState.world;
  }

  function resolveSaveStore() {
    if (tbState.saveStore) return tbState.saveStore;
    var w = resolveLiveWorld();
    return (w && w.saveStore) ? w.saveStore : null;
  }

  function isArchitectUnlocked() {
    if (typeof document === 'undefined') return false;
    var modal = document.getElementById('architect-modal');
    var pane = document.getElementById('arch-unlocked-pane');
    if (!modal || !pane) return false;
    return modal.classList.contains('active') && pane.style.display !== 'none';
  }

  /* ==========================================================================
   * 1. NON-DESTRUCTIVE SANDBOX MULTIPLIER APPLICATION & RESET
   * ========================================================================== */
  function applySandboxTuningToEntities(world) {
    if (!world) return;
    var sb = tbState.sandbox;
    var isTuned = (
      Math.abs(sb.enemyAtkMul - 1.0) > 0.004 ||
      Math.abs(sb.enemyHpMul - 1.0) > 0.004 ||
      Math.abs(sb.telegraphWindupDeltaSec) > 0.004 ||
      Math.abs(sb.telegraphCdDeltaSec) > 0.004 ||
      sb.skillCostRefundPct > 0.004 ||
      sb.resourceRestoreBonus > 0 ||
      sb.toppleVulnBonusPct > 0
    );
    sb.active = isTuned;

    if (Array.isArray(world.enemies)) {
      for (var i = 0; i < world.enemies.length; i++) {
        var en = world.enemies[i];
        if (!en || en.hp <= 0) continue;

        if (!Number.isFinite(en.__v100TrackBBaseMaxHp) || en.__v100TrackBBaseMaxHp <= 0) {
          en.__v100TrackBBaseMaxHp = Math.max(10, Number(en.maxHp) || 100);
          en.__v100TrackBAppliedHpMul = 1.0;
        }
        if (!Number.isFinite(en.__v100TrackBBaseAtk) || en.__v100TrackBBaseAtk <= 0) {
          en.__v100TrackBBaseAtk = Math.max(2, Number(en.atk) || 20);
          en.__v100TrackBAppliedAtkMul = 1.0;
        }

        if (Math.abs((en.__v100TrackBAppliedHpMul || 1.0) - sb.enemyHpMul) > 0.002) {
          var ratio = en.maxHp > 0 ? Math.min(1.0, Math.max(0.01, en.hp / en.maxHp)) : 1.0;
          var nextMax = Math.max(10, Math.round(en.__v100TrackBBaseMaxHp * sb.enemyHpMul));
          en.maxHp = nextMax;
          en.hp = Math.max(1, Math.round(nextMax * ratio));
          en.__v100TrackBAppliedHpMul = sb.enemyHpMul;
        }

        var topplePenalty = ((en.toppledTimer || 0) > 0 && sb.toppleVulnBonusPct > 0) ? 0.92 : 1.0;
        var wantAtkMul = sb.enemyAtkMul * topplePenalty;
        if (Math.abs((en.__v100TrackBAppliedAtkMul || 1.0) - wantAtkMul) > 0.002) {
          en.atk = Math.max(2, Math.round(en.__v100TrackBBaseAtk * wantAtkMul));
          en.__v100TrackBAppliedAtkMul = wantAtkMul;
        }

        /* Apply heavy-telegraph cooldown delta once whenever overland heavy CD resets above 5.5s */
        if (sb.telegraphCdDeltaSec !== 0 && typeof en.__v100HeavyCd === 'number' && en.__v100HeavyCd > 5.4 && !en.__v100CdShiftedCycle) {
          en.__v100CdShiftedCycle = true;
          en.__v100HeavyCd = Math.max(3.2, en.__v100HeavyCd + sb.telegraphCdDeltaSec);
        } else if (typeof en.__v100HeavyCd === 'number' && en.__v100HeavyCd <= 1.2) {
          en.__v100CdShiftedCycle = false;
        }
      }
    }

    if (Array.isArray(world.telegraphs) && Math.abs(sb.telegraphWindupDeltaSec) > 0.004) {
      for (var ti = 0; ti < world.telegraphs.length; ti++) {
        var tg = world.telegraphs[ti];
        if (!tg || !(tg.windup > 0) || tg.__v100TrackBWindupApplied) continue;
        tg.__v100TrackBBaseWindup = tg.windup;
        tg.windup = Math.max(0.85, Number((tg.windup + sb.telegraphWindupDeltaSec).toFixed(2)));
        tg.__v100TrackBWindupApplied = true;
      }
    }
  }

  function setSandboxMultipliers(patch) {
    if (!patch || typeof patch !== 'object') return tbState.sandbox;
    var sb = tbState.sandbox;
    if (patch.enemyAtkMul !== undefined) sb.enemyAtkMul = clampNum(patch.enemyAtkMul, 0.50, 1.65, 1.0);
    if (patch.enemyHpMul !== undefined) sb.enemyHpMul = clampNum(patch.enemyHpMul, 0.50, 1.85, 1.0);
    if (patch.telegraphWindupDeltaSec !== undefined) sb.telegraphWindupDeltaSec = clampNum(patch.telegraphWindupDeltaSec, -0.35, 0.65, 0.0);
    if (patch.telegraphCdDeltaSec !== undefined) sb.telegraphCdDeltaSec = clampNum(patch.telegraphCdDeltaSec, -2.20, 2.20, 0.0);
    if (patch.skillCostRefundPct !== undefined) sb.skillCostRefundPct = clampNum(patch.skillCostRefundPct, 0.0, 0.30, 0.0);
    if (patch.resourceRestoreBonus !== undefined) sb.resourceRestoreBonus = Math.round(clampNum(patch.resourceRestoreBonus, 0, 16, 0));
    if (patch.toppleVulnBonusPct !== undefined) sb.toppleVulnBonusPct = Math.round(clampNum(patch.toppleVulnBonusPct, 0, 35, 0));

    var w = resolveLiveWorld();
    if (w) applySandboxTuningToEntities(w);
    refreshTrackBDashboardDom(true);
    return sb;
  }

  function resetSandboxMultipliers() {
    return setSandboxMultipliers({
      enemyAtkMul: 1.00,
      enemyHpMul: 1.00,
      telegraphWindupDeltaSec: 0.00,
      telegraphCdDeltaSec: 0.00,
      skillCostRefundPct: 0.00,
      resourceRestoreBonus: 0,
      toppleVulnBonusPct: 0
    });
  }

  function resetSessionTelemetry() {
    tbState.sessionStartMs = Date.now();
    tbState.activeCombatSec = 0.0;
    tbState.basicSwipes = [];
    tbState.telegraphHits = [];
    tbState.ttkAddPacks = [];
    tbState.ttkMiniBosses = [];
    tbState.ttkFinalBosses = [];
    tbState.pullFloorPcts = [];
    tbState.maxBasicSwipePct = 0.0;
    tbState.maxBasicSwipeArchetype = 'None';
    tbState.telegraphsTotal = 0;
    tbState.telegraphsEvadedOrBlocked = 0;
    tbState.blocksUsedCount = 0;
    tbState.dodgesUsedCount = 0;
    tbState.wipesCount = 0;
    tbState.pullsCount = 0;
    tbState.lowestPartyHpFloorPct = 100.0;
    tbState.dryTapCount = 0;
    tbState.lastDryTapSkill = '';
    tbState.heavyRestoreCount = 0;
    tbState.activeSkillOrWeaveTicks = 0;
    tbState.totalCombatTicks = 0;
    tbState.seenTelegraphMap = {};
    tbState.enemyEngageMap = {};
    tbState.lastAiAdviceText = '';
    refreshTrackBDashboardDom(true);
  }

  /* ==========================================================================
   * 2. PASSIVE 20 HZ COMBAT TELEMETRY SAMPLER (BOUNDED & ZERO-PII)
   * ========================================================================== */
  function findNearestHostileToHero(world, lh) {
    if (!world || !lh || !Array.isArray(world.enemies)) return null;
    var best = null, bestD = 24.0;
    for (var i = 0; i < world.enemies.length; i++) {
      var en = world.enemies[i];
      if (!en || en.hp <= 0) continue;
      var d = Math.hypot((en.x || 0) - (lh.x || 0), (en.z || 0) - (lh.z || 0));
      if (d < bestD) { bestD = d; best = en; }
    }
    return best;
  }

  function stepLiveBalanceTelemetry(world, rawDt) {
    if (!world || world.pausedByStartMenu) return;
    var dt = Math.min(0.10, Math.max(0.016, Number(rawDt) || 0.05));
    var now = Date.now();

    applySandboxTuningToEntities(world);

    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh) return;

    var isTank = (lh.classId === 'ironclad_vanguard');
    var isCleric = (lh.classId === 'sanctum_cleric');
    var maxHp = Math.max(1, Number(lh.maxHp) || 1000);
    var curEffectiveHp = Math.max(0, Number(lh.hp) || 0) + Math.max(0, Number(lh.barrier) || 0);
    var curRes = Math.max(0, Number(lh.resource) || 0);

    /* Cap auxiliary maps so 180-day continuous sessions stay strictly O(1) memory */
    if (Object.keys(tbState.seenTelegraphMap).length > 360) tbState.seenTelegraphMap = {};
    if (Object.keys(tbState.enemyEngageMap).length > 320) tbState.enemyEngageMap = {};

    /* 1. Track Active Telegraphs & Counterplay Compliance */
    if (Array.isArray(world.telegraphs)) {
      for (var ti = 0; ti < world.telegraphs.length; ti++) {
        var tg = world.telegraphs[ti];
        if (!tg || !tg.id || !(tg.windup > 0)) continue;
        var prog = (tg.elapsed || 0) / tg.windup;
        var dTg = Math.hypot((tg.x || 0) - (lh.x || 0), (tg.z || 0) - (lh.z || 0));
        if (dTg <= 13.0 && prog >= 0.88 && !tbState.seenTelegraphMap[tg.id]) {
          tbState.seenTelegraphMap[tg.id] = true;
          tbState.lastTelegraphDetonatedMs = now;
          tbState.telegraphsTotal++;
          var isDodging = !!((lh.dodgeTimer && lh.dodgeTimer > 0) || (lh.invulnTimer && lh.invulnTimer > 0) || (lh.rollTimer && lh.rollTimer > 0));
          var safeRad = (tg.shape === 'SAFE_INNER_DONUT')
            ? (dTg < (tg.innerRadius || 2.8) || dTg > (tg.outerRadius || 7.8))
            : (dTg > (tg.radius || tg.range || 4.8));
          if (lh.isBlocking || isDodging || safeRad) {
            tbState.telegraphsEvadedOrBlocked++;
          }
        }
      }
    }

    /* 2. Track Incoming Spike Ratio (Basic Swipe vs. Heavy Telegraph) & Heavy Resource Restores */
    if (tbState.prevHeroVitals) {
      var hpDrop = tbState.prevHeroVitals.hpPlusBarrier - curEffectiveHp;
      if (hpDrop > 2 && world.inCombat) {
        var spikePct = Number(((hpDrop / maxHp) * 100).toFixed(1));
        var isTgHit = (now - tbState.lastTelegraphDetonatedMs) <= 260;
        var attacker = findNearestHostileToHero(world, lh);
        var archName = attacker ? String(attacker.name || attacker.archetypeId || 'Hostile') : 'Hostile';
        if (isTgHit) {
          pushBounded(tbState.telegraphHits, { pct: spikePct, dmg: Math.round(hpDrop), archetype: archName });
        } else {
          pushBounded(tbState.basicSwipes, {
            pct: spikePct,
            dmg: Math.round(hpDrop),
            maxHp: Math.round(maxHp),
            isTank: isTank,
            archetype: archName,
            zone: world.zone
          });
          if (spikePct > tbState.maxBasicSwipePct) {
            tbState.maxBasicSwipePct = spikePct;
            tbState.maxBasicSwipeArchetype = archName;
            tbState.maxBasicSwipeRoleIsTank = isTank;
          }
        }
      }

      var resGain = curRes - tbState.prevHeroVitals.resource;
      if (world.inCombat && resGain >= 14) {
        tbState.heavyRestoreCount++;
        if (tbState.sandbox.resourceRestoreBonus > 0) {
          lh.resource = Math.min(lh.maxResource || 100, curRes + tbState.sandbox.resourceRestoreBonus);
          curRes = lh.resource;
        }
      }

      if (tbState.prevHeroVitals.wasAlive && lh.hp <= 0) {
        tbState.wipesCount++;
      }
    }
    tbState.prevHeroVitals = {
      hpPlusBarrier: curEffectiveHp,
      resource: curRes,
      wasAlive: (lh.hp > 0)
    };

    /* 3. Track Active Combat Time, Skill/Weave Uptime, Party Floor & Enemy TTK */
    var engagedEnemies = 0;
    var hasBossEngaged = false;
    var hasFinalBossEngaged = false;

    if (Array.isArray(world.enemies)) {
      for (var ei = 0; ei < world.enemies.length; ei++) {
        var en = world.enemies[ei];
        if (!en || !en.id) continue;
        var isDamaged = (en.maxHp > 0 && en.hp < en.maxHp * 0.995);
        var isAggro = !en.__v090Overland ? !!world.inCombat : (!!en.__v090Aggroed || isDamaged);

        if (en.hp > 0 && isAggro) {
          engagedEnemies++;
          var isFin = !!(en.isBoss && ((world.zone === 'DUNGEON' && (Number(world.currentBeatIndex) || 1) >= 8) || (en.maxHp >= 18000)));
          if (en.isBoss) hasBossEngaged = true;
          if (isFin) hasFinalBossEngaged = true;
          if (!tbState.enemyEngageMap[en.id] && isDamaged) {
            tbState.enemyEngageMap[en.id] = {
              startMs: now,
              isBoss: !!en.isBoss,
              isFinal: isFin,
              name: en.name || 'Enemy'
            };
          }
        } else if (en.hp <= 0 && tbState.enemyEngageMap[en.id]) {
          var rec = tbState.enemyEngageMap[en.id];
          delete tbState.enemyEngageMap[en.id];
          var killSec = Math.max(0.5, (now - rec.startMs) / 1000.0);
          tbState.pullState.hadKill = true;
          if (rec.isFinal) pushBounded(tbState.ttkFinalBosses, Number(killSec.toFixed(1)), 60);
          else if (rec.isBoss) pushBounded(tbState.ttkMiniBosses, Number(killSec.toFixed(1)), 60);
        }
      }
    }

    if (world.inCombat && engagedEnemies > 0) {
      tbState.activeCombatSec += dt;
      tbState.totalCombatTicks++;
      var act = lh.actionState || {};
      var weavingNow = !!(act.timer > 0 || (lh.__v086WeaveSurgeSec && lh.__v086WeaveSurgeSec > 0) || (lh._weaveState && lh._weaveState.skillCastAnimTimer > 0));
      if (weavingNow) tbState.activeSkillOrWeaveTicks++;
      if (lh.isBlocking) tbState.blocksUsedCount++;
      if ((lh.dodgeTimer && lh.dodgeTimer > 0) || (lh.rollTimer && lh.rollTimer > 0)) tbState.dodgesUsedCount++;

      if (!tbState.pullState.active) {
        tbState.pullState.active = true;
        tbState.pullState.startMs = now;
        tbState.pullState.minPartyPct = 100.0;
        tbState.pullState.hadKill = false;
        tbState.pullState.tier = hasFinalBossEngaged ? 'FINAL_BOSS' : (hasBossEngaged ? 'MINI_BOSS' : 'ADD_PACK');
        tbState.pullsCount++;
      } else {
        if (hasFinalBossEngaged) tbState.pullState.tier = 'FINAL_BOSS';
        else if (hasBossEngaged && tbState.pullState.tier === 'ADD_PACK') tbState.pullState.tier = 'MINI_BOSS';
      }

      if (Array.isArray(world.party)) {
        for (var pi = 0; pi < world.party.length; pi++) {
          var pm = world.party[pi];
          if (!pm || pm.hp <= 0) continue;
          var pp = (pm.hp / Math.max(1, pm.maxHp)) * 100.0;
          if (pp < tbState.pullState.minPartyPct) tbState.pullState.minPartyPct = pp;
          if (pp < tbState.lowestPartyHpFloorPct) tbState.lowestPartyHpFloorPct = Number(pp.toFixed(1));
        }
      }
    } else if (tbState.pullState.active) {
      var pullDurSec = Math.max(0.5, (now - tbState.pullState.startMs) / 1000.0);
      if (tbState.pullState.hadKill || pullDurSec >= 2.0) {
        pushBounded(tbState.pullFloorPcts, Number(tbState.pullState.minPartyPct.toFixed(1)), 80);
        if (tbState.pullState.tier === 'ADD_PACK' && tbState.pullState.hadKill) {
          pushBounded(tbState.ttkAddPacks, Number(pullDurSec.toFixed(1)), 80);
        } else if (tbState.pullState.tier === 'MINI_BOSS' && tbState.pullState.hadKill && tbState.ttkMiniBosses.length === 0) {
          pushBounded(tbState.ttkMiniBosses, Number(pullDurSec.toFixed(1)), 60);
        }
      }
      tbState.pullState.active = false;
    }

    /* DEC-007 Runtime Invariant Verification: Sanctum Cleric must maintain 0.0 offensive enemy damage */
    if (isCleric && root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.healerAttackViolations > 0) {
      tbState.healerOffensiveViolations = root.LFGHybridEso.state.healerAttackViolations;
    }
  }

  /* ==========================================================================
   * 3. AUTOMATED PB-GAME-POLISH-001 SEC. 3.2 DIAGNOSTIC ENGINE
   * ========================================================================== */
  function compileLiveTelemetryMetrics() {
    var w = resolveLiveWorld();
    var ss = resolveSaveStore();
    var cid = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
    var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : { level: 1 };
    var isTank = (cid === 'ironclad_vanguard');

    var hyTel = (root.LFGHybridEso && typeof root.LFGHybridEso.getTelemetryHealthSnapshot === 'function')
      ? root.LFGHybridEso.getTelemetryHealthSnapshot()
      : null;

    var swipePcts = tbState.basicSwipes.map(function (s) { return s.pct; });
    var avgSwipePct = Number(avgOf(swipePcts).toFixed(1));
    var maxSwipePct = Number(tbState.maxBasicSwipePct.toFixed(1));

    var counterplayPct = tbState.telegraphsTotal > 0
      ? Math.round((tbState.telegraphsEvadedOrBlocked / tbState.telegraphsTotal) * 100)
      : (hyTel ? hyTel.dodgeAndFuryBlockPct : 100);

    var avgAddTtk = Number(avgOf(tbState.ttkAddPacks).toFixed(1));
    var avgMiniTtk = Number(avgOf(tbState.ttkMiniBosses).toFixed(1));
    var avgFinalTtk = Number(avgOf(tbState.ttkFinalBosses).toFixed(1));

    var combatMin = Math.max(0.25, tbState.activeCombatSec / 60.0);
    var dryTapsPerMin = tbState.activeCombatSec >= 10
      ? Number((tbState.dryTapCount / combatMin).toFixed(1))
      : Number(tbState.dryTapCount.toFixed(1));

    var skillWeaveUptimePct = tbState.totalCombatTicks > 0
      ? Math.round((tbState.activeSkillOrWeaveTicks / tbState.totalCombatTicks) * 100)
      : 0;

    return {
      heroClassId: cid,
      heroLevel: Math.max(1, Number(cp && cp.level) || 1),
      isTankRole: isTank,
      regionId: (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN',
      zone: (w && w.zone) || 'CAMP',
      activeCombatSec: Math.round(tbState.activeCombatSec),
      pullsCount: tbState.pullsCount,
      wipesCount: tbState.wipesCount,
      maxBasicSwipePct: maxSwipePct,
      maxBasicSwipeArchetype: tbState.maxBasicSwipeArchetype,
      maxBasicSwipeRoleIsTank: tbState.maxBasicSwipeRoleIsTank,
      avgBasicSwipePct: avgSwipePct,
      basicSwipeSamples: tbState.basicSwipes.length,
      telegraphCounterplayPct: counterplayPct,
      telegraphsTotal: tbState.telegraphsTotal,
      blocksAndDodgesTotal: tbState.blocksUsedCount + tbState.dodgesUsedCount,
      avgAddPackTtkSec: avgAddTtk,
      avgMiniBossTtkSec: avgMiniTtk,
      avgFinalBossTtkSec: avgFinalTtk,
      lowestPartyHpFloorPct: Number(tbState.lowestPartyHpFloorPct.toFixed(1)),
      dryTapsTotal: tbState.dryTapCount,
      dryTapsPerMin: dryTapsPerMin,
      heavyRestoresTotal: tbState.heavyRestoreCount,
      skillWeaveUptimePct: skillWeaveUptimePct,
      fps: hyTel ? hyTel.fps : 60,
      triangles: hyTel ? hyTel.triangles : 18400,
      drawCalls: hyTel ? hyTel.drawCalls : 28,
      tankAggroPct: hyTel ? hyTel.tankAggroRetentionPct : 100,
      healerRestorativeTotal: hyTel ? hyTel.healerRestorativeTotal : 0,
      clericZeroEnemyDamageVerified: (tbState.healerOffensiveViolations === 0),
      activeSandboxMultipliers: Object.assign({}, tbState.sandbox)
    };
  }

  function evaluatePlaybookBalanceRules(metrics) {
    var m = metrics || compileLiveTelemetryMetrics();
    var findings = [];
    var recPatch = {
      enemyAtkMul: 1.00,
      enemyHpMul: 1.00,
      telegraphWindupDeltaSec: 0.00,
      telegraphCdDeltaSec: 0.00,
      skillCostRefundPct: 0.00,
      resourceRestoreBonus: 0,
      toppleVulnBonusPct: 0
    };

    /* 1. Overtuned Enemy Swipe ("Swiping Us"): >32% Tank HP or >48% DPS/Healer HP */
    var swipeLimit = m.maxBasicSwipeRoleIsTank ? 32.0 : 48.0;
    if (m.maxBasicSwipePct > swipeLimit) {
      var trimPct = m.maxBasicSwipePct > (swipeLimit * 1.35) ? 0.76 : 0.82;
      recPatch.enemyAtkMul = trimPct;
      recPatch.telegraphWindupDeltaSec = 0.15;
      findings.push({
        code: 'OVERTUNED_SWIPE',
        severity: 'HIGH',
        title: 'Overtuned Enemy Swipe ("Swiping Us")',
        detail: m.maxBasicSwipeArchetype + ' dealt ' + m.maxBasicSwipePct + '% Max HP in one un-telegraphed basic swing (Playbook limit: ' + swipeLimit + '%).',
        prescription: 'Reduce enemy baseAtk by ' + Math.round((1 - trimPct) * 100) + '% (enemyAtkMul ' + trimPct.toFixed(2) + 'x) & add +0.15s crimson telegraph wind-up.'
      });
    }

    /* 2. Undertuned / "Too Easy" Sponge Check: <6s Add Pack or <18s Mini-Boss, >=92% HP floor, 0 blocks/dodges */
    var fastAdds = (m.avgAddPackTtkSec > 0 && m.avgAddPackTtkSec < 6.0);
    var fastMini = (m.avgMiniBossTtkSec > 0 && m.avgMiniBossTtkSec < 18.0);
    if ((fastAdds || fastMini) && m.lowestPartyHpFloorPct >= 92.0 && m.blocksAndDodgesTotal === 0) {
      recPatch.enemyHpMul = 1.28;
      recPatch.telegraphCdDeltaSec = -1.20;
      findings.push({
        code: 'UNDERTUNED_TOO_EASY',
        severity: 'MEDIUM',
        title: 'Undertuned / "Too Easy" Encounter Pace',
        detail: (fastAdds ? ('Add packs melt in ' + m.avgAddPackTtkSec + 's (<6s)') : ('Mini-Bosses fall in ' + m.avgMiniBossTtkSec + 's (<18s)')) +
          ' while party HP stayed >= ' + m.lowestPartyHpFloorPct + '% with 0 blocks/dodges.',
        prescription: 'Increase enemy HP by +28% (enemyHpMul 1.28x) & shorten heavy-telegraph cooldown by 1.2s.'
      });
    }

    /* 3. Damage-Sponge Slog: >28s Add Pack or >110s Mini-Boss with >=75% skill/weave uptime */
    var slogAdds = (m.avgAddPackTtkSec > 28.0);
    var slogMini = (m.avgMiniBossTtkSec > 110.0);
    if ((slogAdds || slogMini) && m.skillWeaveUptimePct >= 75) {
      recPatch.enemyHpMul = 0.80;
      recPatch.toppleVulnBonusPct = 20;
      findings.push({
        code: 'DAMAGE_SPONGE_SLOG',
        severity: 'MEDIUM',
        title: 'Damage-Sponge Slog Detected',
        detail: (slogAdds ? ('Add pack TTK is ' + m.avgAddPackTtkSec + 's (>28s)') : ('Mini-Boss TTK is ' + m.avgMiniBossTtkSec + 's (>110s)')) +
          ' despite ' + m.skillWeaveUptimePct + '% active skill/weave uptime.',
        prescription: 'Trim enemy HP by -20% (enemyHpMul 0.80x) & boost Posture Topple vulnerability window (+20%).'
      });
    }

    /* 4. Resource Starvation: >4 dry-taps/min (with >=3 total dry-taps) */
    if (m.dryTapsPerMin > 4.0 && m.dryTapsTotal >= 3) {
      recPatch.skillCostRefundPct = 0.12;
      recPatch.resourceRestoreBonus = 5;
      findings.push({
        code: 'RESOURCE_STARVATION',
        severity: 'MEDIUM',
        title: 'Resource Starvation (Dry-Tap Frequency)',
        detail: m.dryTapsPerMin + ' failed dry-tap skill casts/min (' + m.dryTapsTotal + ' total) outpacing weave/heavy recovery.',
        prescription: 'Refund 12% standard skill cost & add +5 resource on Heavy-Attack / Sanctuary Channel restores.'
      });
    }

    var healthy = (findings.length === 0);
    var headline = healthy
      ? (m.activeCombatSec < 12
          ? 'Awaiting Live Combat Sample (Fight 1-2 Packs or Bosses to Diagnose)'
          : 'Combat Balance Healthy -- All 4 Playbook Thresholds Within Target Band')
      : (findings.length + ' Live-Balance Prescription' + (findings.length > 1 ? 's' : '') + ' Ready for Sandbox Preview');

    var result = {
      healthy: healthy,
      headline: headline,
      findings: findings,
      recommendedMultipliers: recPatch,
      metrics: m
    };
    tbState.lastDiagnosis = result;
    return result;
  }

  function formatIcm7StreamBriefText(diag) {
    var d = diag || evaluatePlaybookBalanceRules();
    var m = d.metrics;
    var lines = [
      '=== LFG TRACK B: 7-STREAM ZERO-PII ICM TELEMETRY & LIVE-BALANCE BRIEF ===',
      'Role / Lv / Zone : ' + m.heroClassId + ' (Lv.' + m.heroLevel + ') @ ' + m.regionId + ' [' + m.zone + ']',
      '1. Outgoing TTK  : Add Pack ' + (m.avgAddPackTtkSec || 0) + 's | Mini-Boss ' + (m.avgMiniBossTtkSec || 0) + 's | Final Boss ' + (m.avgFinalBossTtkSec || 0) + 's | Weave/Skill Uptime ' + m.skillWeaveUptimePct + '%',
      '2. Incoming Spike: Max Basic Swipe ' + m.maxBasicSwipePct + '% HP (' + m.maxBasicSwipeArchetype + ') | Avg Swipe ' + m.avgBasicSwipePct + '% (' + m.basicSwipeSamples + ' hits)',
      '3. Counterplay   : Telegraph Evade/Fury-Block ' + m.telegraphCounterplayPct + '% (' + m.telegraphsTotal + ' TGs) | Blocks+Dodges ' + m.blocksAndDodgesTotal,
      '4. Party Survival: Lowest HP Floor ' + m.lowestPartyHpFloorPct + '% | Pulls ' + m.pullsCount + ' | Wipes ' + m.wipesCount + ' | Tank Aggro ' + m.tankAggroPct + '%',
      '5. Resource Econ : Dry-Taps ' + m.dryTapsPerMin + '/min (' + m.dryTapsTotal + ' total) | Heavy/Draught Restores ' + m.heavyRestoresTotal,
      '6. Cleric DEC-007: Restorative Heal ' + m.healerRestorativeTotal + ' | 0.0 Enemy Damage Verified: ' + (m.clericZeroEnemyDamageVerified ? 'YES' : 'VIOLATION'),
      '7. WebGL Budget  : ' + m.fps + ' FPS | ' + m.triangles + '/65,000 Tris | ' + m.drawCalls + '/60 Draw Calls',
      'Diagnosis        : ' + d.headline
    ];
    for (var i = 0; i < d.findings.length; i++) {
      var f = d.findings[i];
      lines.push('  * [' + f.code + '] ' + f.detail + ' -> ' + f.prescription);
    }
    lines.push('Recommended JSON : ' + JSON.stringify(d.recommendedMultipliers));
    if (tbState.lastAiAdviceText) {
      lines.push('Gemini Live Note : ' + tbState.lastAiAdviceText);
    }
    return lines.join('\n');
  }

  /* ==========================================================================
   * 4. OPTIONAL SESSION-ONLY LOCAL-KEY "HI GEMINI" LIVE ADVISOR QUERY
   * ========================================================================== */
  function queryOptionalGeminiLiveAdvisor(apiKey, onDone) {
    var cleanKey = String(apiKey || '').trim();
    if (!cleanKey) {
      onDone({ ok: false, reason: 'No local API key entered -- using built-in Offline Playbook Rule Engine.' });
      return;
    }
    if (typeof fetch !== 'function') {
      onDone({ ok: false, reason: 'Browser fetch unavailable.' });
      return;
    }

    var diag = evaluatePlaybookBalanceRules();
    var sysPrompt = [
      'You are the Lead Finishing Game Designer & Live-Balance QA Advisor for Looking for Group (LFG), a 4-role dark-medieval 3D co-op action MMORPG.',
      'Hard Guardrails: Sanctum Cleric must ALWAYS deal strictly 0.0 offensive enemy damage (DEC-007). Never suggest P2W items or cross-role weapons.',
      'Analyze the zero-PII combat telemetry JSON under PB-GAME-POLISH-001 thresholds (>32% Tank or >48% DPS basic swipe = overtuned; <6s add pack or <18s mini-boss with >=92% HP floor = undertuned; >28s add pack or >110s mini-boss = sponge; >4 dry-taps/min = resource starvation).',
      'Respond ONLY with raw JSON matching: {"diagnosis":"2 concise sentences","enemyAtkMul":1.0,"enemyHpMul":1.0,"telegraphWindupDeltaSec":0.0,"resourceRestoreBonus":0,"skillCostRefundPct":0.0}'
    ].join(' ');

    var url = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(cleanKey);
    var bodyObj = {
      contents: [{
        role: 'user',
        parts: [{ text: sysPrompt + '\nTELEMETRY_JSON:\n' + JSON.stringify(diag.metrics) }]
      }],
      generationConfig: {
        temperature: 0.2,
        responseMimeType: 'application/json'
      }
    };

    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(bodyObj)
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.error) {
          onDone({ ok: false, reason: 'Gemini API: ' + (data.error.message || 'Request failed') });
          return;
        }
        var txt = data && data.candidates && data.candidates[0] && data.candidates[0].content &&
                  data.candidates[0].content.parts && data.candidates[0].content.parts[0] &&
                  data.candidates[0].content.parts[0].text;
        if (!txt) {
          onDone({ ok: false, reason: 'Empty response from Gemini endpoint.' });
          return;
        }
        var parsed = JSON.parse(String(txt).replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim());
        tbState.lastAiAdviceText = String(parsed.diagnosis || 'Live prescription received.');
        onDone({
          ok: true,
          diagnosis: tbState.lastAiAdviceText,
          proposed: {
            enemyAtkMul: clampNum(parsed.enemyAtkMul, 0.55, 1.55, diag.recommendedMultipliers.enemyAtkMul),
            enemyHpMul: clampNum(parsed.enemyHpMul, 0.55, 1.75, diag.recommendedMultipliers.enemyHpMul),
            telegraphWindupDeltaSec: clampNum(parsed.telegraphWindupDeltaSec, -0.30, 0.55, diag.recommendedMultipliers.telegraphWindupDeltaSec),
            resourceRestoreBonus: Math.round(clampNum(parsed.resourceRestoreBonus, 0, 15, diag.recommendedMultipliers.resourceRestoreBonus)),
            skillCostRefundPct: clampNum(parsed.skillCostRefundPct, 0.0, 0.25, diag.recommendedMultipliers.skillCostRefundPct)
          }
        });
      })
      .catch(function (err) {
        onDone({ ok: false, reason: 'Network/Parse Error: ' + (err && err.message ? err.message : String(err)) });
      });
  }

  /* ==========================================================================
   * 5. PIN-GATED STEALTH ARCHITECT CONSOLE UI (#arch-unlocked-pane ONLY)
   * ========================================================================== */
  function ensureTrackBConsoleCardMounted() {
    if (typeof document === 'undefined') return;
    var pane = document.getElementById('arch-unlocked-pane');
    if (!pane || document.getElementById('v100-trackb-advisor-card')) return;
    tbState.uiMounted = true;

    var savedKey = '';
    try { savedKey = root.sessionStorage ? (root.sessionStorage.getItem(SESSION_KEY_STORAGE) || '') : ''; } catch (_) {}

    var card = document.createElement('div');
    card.id = 'v100-trackb-advisor-card';
    card.className = 'slot-row';
    card.style.cssText = 'flex-direction:column;align-items:stretch;gap:7px;border:1.5px solid #38bdf8;background:linear-gradient(165deg,rgba(14,25,45,0.96),rgba(10,12,26,0.98));padding:9px 10px;';
    card.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
        '<strong style="color:#7dd3fc;font-size:12px;">Track B: Live-Balance Telemetry Advisor (PB-GAME-POLISH-001)</strong>' +
        '<span id="v100-tb-status-pill" class="pill" style="color:#86efac;border-color:#4ade80;font-size:9px;">1.00x Canonical Baseline</span>' +
      '</div>' +

      '<div id="v100-tb-metrics-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:5px;font-size:9.6px;"></div>' +

      '<div id="v100-tb-diagnosis-box" style="background:rgba(9,13,26,0.92);border:1px solid rgba(125,211,252,0.35);border-radius:7px;padding:6px 8px;font-size:9.8px;color:#e2e8f0;line-height:1.38;"></div>' +

      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:6px;font-size:9.5px;background:rgba(15,23,42,0.75);padding:6px 8px;border-radius:7px;">' +
        '<label style="display:flex;flex-direction:column;gap:2px;">' +
          '<span style="color:#fde047;font-weight:800;">Enemy ATK Multiplier: <strong id="v100-tb-lbl-atk">1.00x</strong></span>' +
          '<input id="v100-tb-rng-atk" type="range" min="0.55" max="1.55" step="0.02" value="1.00" />' +
        '</label>' +
        '<label style="display:flex;flex-direction:column;gap:2px;">' +
          '<span style="color:#fca5a5;font-weight:800;">Enemy HP Multiplier: <strong id="v100-tb-lbl-hp">1.00x</strong></span>' +
          '<input id="v100-tb-rng-hp" type="range" min="0.55" max="1.75" step="0.02" value="1.00" />' +
        '</label>' +
        '<label style="display:flex;flex-direction:column;gap:2px;">' +
          '<span style="color:#c084fc;font-weight:800;">Telegraph Wind-Up: <strong id="v100-tb-lbl-tg">+0.00s</strong></span>' +
          '<input id="v100-tb-rng-tg" type="range" min="-0.25" max="0.50" step="0.05" value="0.00" />' +
        '</label>' +
        '<label style="display:flex;flex-direction:column;gap:2px;">' +
          '<span style="color:#4ade80;font-weight:800;">Heavy Restore Bonus: <strong id="v100-tb-lbl-res">+0</strong></span>' +
          '<input id="v100-tb-rng-res" type="range" min="0" max="14" step="1" value="0" />' +
        '</label>' +
      '</div>' +

      '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
        '<button type="button" class="btn primary" id="v100-tb-apply-rec-btn" style="font-size:9.8px;">Apply Playbook Prescription</button>' +
        '<button type="button" class="btn" id="v100-tb-reset-mul-btn" style="font-size:9.8px;">Reset 1.0x Baseline</button>' +
        '<button type="button" class="btn" id="v100-tb-export-dec-btn" style="font-size:9.8px;border-color:#fde047;color:#fef08a;">Copy DEC-Log &amp; JSON</button>' +
        '<button type="button" class="btn" id="v100-tb-clear-tel-btn" style="font-size:9.8px;margin-left:auto;">Reset Session Sample</button>' +
      '</div>' +

      '<div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;padding-top:4px;border-top:1px solid rgba(148,163,184,0.2);">' +
        '<input id="v100-tb-gemini-key" type="password" autocomplete="off" placeholder="Optional Local Gemini API Key (Session-Only -- Never Saved to Repo)" value="' + esc(savedKey) + '" style="flex:1;min-width:180px;background:#090814;color:#e2e8f0;border:1px solid #475569;border-radius:5px;padding:4px 7px;font-size:9.8px;" />' +
        '<button type="button" class="btn primary" id="v100-tb-ask-gemini-btn" style="font-size:9.8px;">Ask "Hi Gemini" Advisor</button>' +
        '<button type="button" class="btn" id="v100-tb-clear-key-btn" style="font-size:9.5px;">Clear Key</button>' +
      '</div>';

    var briefBox = document.getElementById('arch-icm-brief-box');
    if (briefBox && briefBox.parentNode === pane) {
      pane.insertBefore(card, briefBox);
    } else {
      pane.appendChild(card);
    }

    var bindSlider = function (id, key) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', function () {
        var patch = {};
        patch[key] = Number(el.value);
        setSandboxMultipliers(patch);
      });
    };
    bindSlider('v100-tb-rng-atk', 'enemyAtkMul');
    bindSlider('v100-tb-rng-hp', 'enemyHpMul');
    bindSlider('v100-tb-rng-tg', 'telegraphWindupDeltaSec');
    bindSlider('v100-tb-rng-res', 'resourceRestoreBonus');

    document.getElementById('v100-tb-apply-rec-btn').addEventListener('click', function () {
      var d = evaluatePlaybookBalanceRules();
      setSandboxMultipliers(d.recommendedMultipliers);
      writeBriefAndToast('Applied Playbook Sandbox Multipliers: ATK ' + tbState.sandbox.enemyAtkMul.toFixed(2) + 'x, HP ' + tbState.sandbox.enemyHpMul.toFixed(2) + 'x.');
    });

    document.getElementById('v100-tb-reset-mul-btn').addEventListener('click', function () {
      resetSandboxMultipliers();
      writeBriefAndToast('Reset all enemies & telegraphs to 1.00x canonical baseline.');
    });

    document.getElementById('v100-tb-clear-tel-btn').addEventListener('click', function () {
      resetSessionTelemetry();
      writeBriefAndToast('Cleared combat telemetry ring-buffers for fresh encounter sample.');
    });

    document.getElementById('v100-tb-export-dec-btn').addEventListener('click', function () {
      var d = evaluatePlaybookBalanceRules();
      var txt = formatIcm7StreamBriefText(d);
      var box = document.getElementById('arch-icm-brief-box');
      if (box) box.value = txt;
      if (typeof navigator !== 'undefined' && navigator.clipboard && navigator.clipboard.writeText) {
        try { navigator.clipboard.writeText(txt); } catch (_) {}
      }
    });

    var keyInp = document.getElementById('v100-tb-gemini-key');
    keyInp.addEventListener('change', function () {
      try {
        if (root.sessionStorage) {
          if (keyInp.value.trim()) root.sessionStorage.setItem(SESSION_KEY_STORAGE, keyInp.value.trim());
          else root.sessionStorage.removeItem(SESSION_KEY_STORAGE);
        }
      } catch (_) {}
    });

    document.getElementById('v100-tb-clear-key-btn').addEventListener('click', function () {
      keyInp.value = '';
      try { if (root.sessionStorage) root.sessionStorage.removeItem(SESSION_KEY_STORAGE); } catch (_) {}
    });

    document.getElementById('v100-tb-ask-gemini-btn').addEventListener('click', function (ev) {
      var btn = ev.currentTarget;
      var k = keyInp.value.trim();
      try { if (k && root.sessionStorage) root.sessionStorage.setItem(SESSION_KEY_STORAGE, k); } catch (_) {}
      btn.disabled = true;
      btn.textContent = 'Analyzing...';
      queryOptionalGeminiLiveAdvisor(k, function (res) {
        btn.disabled = false;
        btn.textContent = 'Ask "Hi Gemini" Advisor';
        if (res.ok && res.proposed) {
          setSandboxMultipliers(res.proposed);
          writeBriefAndToast('Gemini Live Advisor applied sandbox preview: ' + res.diagnosis);
        } else {
          tbState.lastAiAdviceText = res.reason || 'Used offline rule engine.';
          refreshTrackBDashboardDom(true);
        }
      });
    });

    /* Upgrade existing #arch-compile-brief-btn to also populate our full 7-Stream Track B Brief */
    var compileBtn = document.getElementById('arch-compile-brief-btn');
    if (compileBtn && !compileBtn.__v100TrackBBound) {
      compileBtn.__v100TrackBBound = true;
      compileBtn.addEventListener('click', function () {
        setTimeout(function () {
          var d = evaluatePlaybookBalanceRules();
          var box = document.getElementById('arch-icm-brief-box');
          if (box) box.value = formatIcm7StreamBriefText(d);
          refreshTrackBDashboardDom(true);
        }, 25);
      });
    }
  }

  function writeBriefAndToast(msg) {
    var d = evaluatePlaybookBalanceRules();
    var box = document.getElementById('arch-icm-brief-box');
    if (box) box.value = formatIcm7StreamBriefText(d);
    var toast = typeof document !== 'undefined' ? document.getElementById('combat-toast') : null;
    if (toast && msg) {
      toast.textContent = '[TRACK B LIVE-BALANCE] ' + msg;
      toast.style.display = 'block';
    }
  }

  function refreshTrackBDashboardDom(force) {
    if (typeof document === 'undefined') return;
    ensureTrackBConsoleCardMounted();
    if (!force && !isArchitectUnlocked()) return;

    var grid = document.getElementById('v100-tb-metrics-grid');
    var diagBox = document.getElementById('v100-tb-diagnosis-box');
    var statusPill = document.getElementById('v100-tb-status-pill');
    if (!grid || !diagBox || !statusPill) return;

    var d = evaluatePlaybookBalanceRules();
    var m = d.metrics;
    var sb = tbState.sandbox;

    statusPill.textContent = sb.active
      ? ('SANDBOX ACTIVE: ATK ' + sb.enemyAtkMul.toFixed(2) + 'x | HP ' + sb.enemyHpMul.toFixed(2) + 'x')
      : '1.00x Canonical Baseline';
    statusPill.style.color = sb.active ? '#fde047' : '#86efac';
    statusPill.style.borderColor = sb.active ? '#facc15' : '#4ade80';

    var swipeLimit = m.maxBasicSwipeRoleIsTank ? 32 : 48;
    var swipeCol = m.maxBasicSwipePct > swipeLimit ? '#fca5a5' : '#86efac';

    grid.innerHTML =
      '<div class="pill">Max Basic Swipe: <strong style="color:' + swipeCol + ';">' + m.maxBasicSwipePct + '% HP</strong></div>' +
      '<div class="pill">Dodge/Fury-Block: <strong style="color:#fde047;">' + m.telegraphCounterplayPct + '%</strong></div>' +
      '<div class="pill">Add Pack TTK: <strong style="color:#7dd3fc;">' + (m.avgAddPackTtkSec > 0 ? (m.avgAddPackTtkSec + 's') : '--') + '</strong></div>' +
      '<div class="pill">Mini-Boss TTK: <strong style="color:#c084fc;">' + (m.avgMiniBossTtkSec > 0 ? (m.avgMiniBossTtkSec + 's') : '--') + '</strong></div>' +
      '<div class="pill">Party HP Floor: <strong style="color:' + (m.lowestPartyHpFloorPct < 35 ? '#fca5a5' : '#86efac') + ';">' + m.lowestPartyHpFloorPct + '%</strong> (' + m.wipesCount + ' Wipes)</div>' +
      '<div class="pill">Dry-Taps / Min: <strong style="color:' + (m.dryTapsPerMin > 4 ? '#fca5a5' : '#86efac') + ';">' + m.dryTapsPerMin + '/m</strong></div>' +
      '<div class="pill">Weave Uptime: <strong style="color:#fde68a;">' + m.skillWeaveUptimePct + '%</strong> (' + m.activeCombatSec + 's)</div>' +
      '<div class="pill">Cleric 0-Dmg: <strong style="color:#4ade80;">' + (m.clericZeroEnemyDamageVerified ? '0.0 Verified' : 'Check!') + '</strong></div>';

    var diagHtml = '<div style="font-weight:900;color:' + (d.healthy ? '#86efac' : '#fde047') + ';margin-bottom:3px;">' + esc(d.headline) + '</div>';
    if (d.findings.length > 0) {
      diagHtml += d.findings.map(function (f) {
        return '<div style="margin-top:3px;"><strong style="color:#fca5a5;">[' + esc(f.title) + ']</strong> ' +
          esc(f.detail) + ' <span style="color:#86efac;font-weight:800;">&rarr; ' + esc(f.prescription) + '</span></div>';
      }).join('');
    } else {
      diagHtml += '<div style="color:#94a3b8;"> thresholds monitored: Basic Swipe (&le;32% Tank / &le;48% DPS), Add TTK (6s-28s), Mini-Boss TTK (18s-110s), Dry-Taps (&le;4/min).</div>';
    }
    if (tbState.lastAiAdviceText) {
      diagHtml += '<div style="margin-top:4px;padding-top:3px;border-top:1px solid rgba(125,211,252,0.22);color:#bae6fd;"><strong>Gemini Note:</strong> ' + esc(tbState.lastAiAdviceText) + '</div>';
    }
    diagBox.innerHTML = diagHtml;

    var syncSlider = function (rngId, lblId, val, fmt) {
      var r = document.getElementById(rngId);
      var l = document.getElementById(lblId);
      if (r && document.activeElement !== r) r.value = String(val);
      if (l) l.textContent = fmt;
    };
    syncSlider('v100-tb-rng-atk', 'v100-tb-lbl-atk', sb.enemyAtkMul, sb.enemyAtkMul.toFixed(2) + 'x');
    syncSlider('v100-tb-rng-hp', 'v100-tb-lbl-hp', sb.enemyHpMul, sb.enemyHpMul.toFixed(2) + 'x');
    syncSlider('v100-tb-rng-tg', 'v100-tb-lbl-tg', sb.telegraphWindupDeltaSec, (sb.telegraphWindupDeltaSec >= 0 ? '+' : '') + sb.telegraphWindupDeltaSec.toFixed(2) + 's');
    syncSlider('v100-tb-rng-res', 'v100-tb-lbl-res', sb.resourceRestoreBonus, '+' + sb.resourceRestoreBonus);
  }

  /* ==========================================================================
   * 6. HOOK COMBATWORLD STEP & SKILL DRY-TAP / REFUND LISTENERS
   * ========================================================================== */
  function installTrackBLiveBalanceAdvisor() {
    ensureTrackBConsoleCardMounted();
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    if (CWP && !CWP.__v100TrackBInstalled) {
      CWP.__v100TrackBInstalled = true;

      /* Hook castSkill for Dry-Tap Starvation Detection & Sandbox Skill-Cost Refund */
      if (typeof CWP.castSkill === 'function') {
        var prevCast = CWP.castSkill;
        CWP.castSkill = function (hero, skillId, opts) {
          var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
          var isLocal = !!(h && h.isLocal);
          var preRes = isLocal ? (Number(h.resource) || 0) : 0;

          if (isLocal && skillId && this.inCombat) {
            var sk = (Eng.SKILL_MAP && typeof Eng.SKILL_MAP.get === 'function') ? Eng.SKILL_MAP.get(skillId) : null;
            var cdLeft = (h.cooldowns && Number(h.cooldowns[skillId])) || 0;
            var cost = Number(sk && (sk.cost !== undefined ? sk.cost : sk.resourceCost)) || 18;
            var isUlt = !!(sk && (sk.isUltimate || sk.slotType === 'ULTIMATE' || sk.kind === 'ULTIMATE'));
            if (!isUlt && cdLeft <= 0.05 && preRes < cost) {
              tbState.dryTapCount++;
              tbState.lastDryTapSkill = skillId;
            }
          }

          var res = prevCast.apply(this, arguments);

          if (res && isLocal && tbState.sandbox.skillCostRefundPct > 0.005) {
            var postRes = Number(h.resource) || 0;
            var spent = preRes - postRes;
            if (spent > 2) {
              var refund = Math.round(spent * tbState.sandbox.skillCostRefundPct);
              h.resource = Math.min(h.maxResource || 100, postRes + refund);
            }
          }
          return res;
        };
      }

      /* Hook 20 Hz step for Passive Ring-Buffer Sampling */
      var prevStep = CWP.step || CWP.stepTick;
      var wrappedStep = function (dt) {
        tbState.world = this;
        if (this.saveStore) tbState.saveStore = this.saveStore;
        var out = prevStep.apply(this, arguments);
        stepLiveBalanceTelemetry(this, dt);
        var now = Date.now();
        if (now - tbState.lastUiRefreshMs >= 450) {
          tbState.lastUiRefreshMs = now;
          if (isArchitectUnlocked()) refreshTrackBDashboardDom(true);
        }
        return out;
      };
      if (CWP.step) CWP.step = wrappedStep;
      else CWP.stepTick = wrappedStep;
    }

    if (typeof document !== 'undefined') {
      var unlockBtn = document.getElementById('arch-unlock-btn');
      if (unlockBtn && !unlockBtn.__v100TrackBUiHooked) {
        unlockBtn.__v100TrackBUiHooked = true;
        unlockBtn.addEventListener('click', function () {
          setTimeout(function () { refreshTrackBDashboardDom(true); }, 60);
        });
      }
    }
  }

  root.LFGLiveBalanceAdvisor = {
    version: '1.0.3-TRACKB',
    state: tbState,
    compileLiveTelemetryMetrics: compileLiveTelemetryMetrics,
    evaluatePlaybookBalanceRules: evaluatePlaybookBalanceRules,
    formatIcm7StreamBriefText: formatIcm7StreamBriefText,
    setSandboxMultipliers: setSandboxMultipliers,
    resetSandboxMultipliers: resetSandboxMultipliers,
    resetSessionTelemetry: resetSessionTelemetry
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(installTrackBLiveBalanceAdvisor, 75);
      });
    } else {
      setTimeout(installTrackBLiveBalanceAdvisor, 75);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
