/* ============================================================================
 * LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 CORE LAUNCH PATCH (?v=247)
 * File: lfg_alpha_v244.js (Loaded automatically by index.html after v243)
 *
 * Authoritative Alpha 1.0.0 Foundation:
 *  1. Launch Badge ("Alpha 1.0.0") & PWA Cache (?v=247) Lock.
 *  2. Dungeon, Cave & Grand Trial Boss Freeze Fix (en.posture = 0 + 4.2s
 *     recovery immunity) + Strict Wave Beat Gate + Debug Text Scrubber.
 *  3. Synchronous Center-Screen FCT Banner Interceptor -> Bottom Toast Stack +
 *     Unified First-Bell Triad -> Oath Synergy + Cleric Staff/Rod Dual Flex.
 *  4. Steady Walking-Staff Carry Pose + 2.25m Polite Town NPC Stand-Back.
 *  5. Clean Gear Drawer Open (Inspector closed until item row OR [Inspect] is
 *     tapped; scrubs fake sub-Lv.48 "Eidolon Sovereign Apex Raid" subtitles).
 *  6. Zero-Lag Inline SVG Artisan Shop Icons + Unified "Guild Tally" Currency
 *     (PayPal.me Treasury & Estates preserved untouched).
 *  7. Vibrant Un-Fogged Sky Dome (mat.fog = false so looking up never turns
 *     solid gray!) + Linear Medieval Horizon Mist (23m -> 47m) + 34.5m Far
 *     Enemy Culling + Seamless Region Music Startup + Full Ally Nameplates.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_ALPHA_V244_APPLIED__) return;
  root.__LFG_ALPHA_V244_APPLIED__ = true;

  root.__v243SwReg = true;
  root.__v242SwRegistered = true;
  root.__v241SwRegistered = true;

  var v244 = {
    svgCache: {},
    svgPrepopulatedCount: 0,
    lastKnownOwnedFurn: null,
    lastTallyBalance: null,
    calloutCooldowns: {},
    lastMajorToastAtMs: 0,
    triadCycleSynergyConsumed: 0,
    gearUserClickedInspect: false,
    skyPatchedScene: null,
    lastSkyPatchMs: 0,
    staffSet: {
      healing_staff: true,
      healing_rod: true,
      fire_staff: true,
      lightning_staff: true,
      defense_iron_rod: true
    },
    horizonColors: {
      REG_01_ASHENHOLD_BASIN: 0x7c9ab4,
      REG_02_QADIRAN_GLASS_WASTES: 0xc98d4a,
      REG_03_STEPPE_SALT_HIGHLANDS: 0x8ea6c2,
      REG_04_REED_FEN_LOWLANDS: 0x456357,
      REG_05_FJORD_SUN_PASS: 0xd4e8fa,
      REG_06_TIDAL_HARBOR_REACH: 0x9cd8d4
    },
    regionTrackMap: {
      REG_01_ASHENHOLD_BASIN: 'WORLD_REG_01',
      REG_02_QADIRAN_GLASS_WASTES: 'WORLD_REG_02',
      REG_03_STEPPE_SALT_HIGHLANDS: 'WORLD_REG_03',
      REG_04_REED_FEN_LOWLANDS: 'WORLD_REG_04',
      REG_05_FJORD_SUN_PASS: 'WORLD_REG_05',
      REG_06_TIDAL_HARBOR_REACH: 'WORLD_REG_06'
    }
  };

  function resolveWorld() {
    return (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.world) ||
           (root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state && root.LFGLaunchFixV241.state.world) ||
           (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world) ||
           (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.world) ||
           (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world) ||
           null;
  }

  function resolveSaveStore() {
    var w = resolveWorld();
    if (w && w.saveStore) return w.saveStore;
    return (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.saveStore) ||
           (root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state && root.LFGLaunchFixV241.state.saveStore) ||
           (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore) ||
           null;
  }

  function resolveWorldMgr() {
    return (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.worldMgr) ||
           (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.worldMgr) ||
           (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr) ||
           null;
  }

  function showBottomCombatToastV244(msg, isMajor) {
    if (typeof document === 'undefined' || !msg) return;
    var nowMs = Date.now();
    if (!isMajor && (nowMs - v244.lastMajorToastAtMs) < 1600) return;
    if (isMajor) v244.lastMajorToastAtMs = nowMs;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  function logToChronicleAndLootLogV244(text, colorHex) {
    if (!text) return;
    var col = colorHex || '#fde047';
    var QN = root.LFGQuestsNpcs;
    if (QN && typeof QN.pushChronicleEntry === 'function') {
      try {
        QN.pushChronicleEntry(text, col);
        return;
      } catch (_) {}
    }
    if (typeof document !== 'undefined') {
      var tList = document.getElementById('v100-ticker-list');
      if (tList) {
        var row = document.createElement('div');
        row.className = 'v100-tick-row';
        row.style.color = col;
        row.style.borderLeft = '3px solid #facc15';
        row.style.paddingLeft = '5px';
        row.textContent = '* ' + text;
        tList.appendChild(row);
        tList.scrollTop = tList.scrollHeight;
      }
    }
  }

  /* ==========================================================================
   * 1. LAUNCH BADGE ("Alpha 1.0.0"), ?v=247 PWA CACHE & MASTER STYLES
   * ========================================================================== */
  function injectAlphaV244Styles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-alpha-v244-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-alpha-v244-styles';
    st.textContent = [
      'html body #v100-top-iron-bar,',
      'html body #v100-hybrid-iron-bar,',
      'html body #v100-telemetry-strip,',
      'html body #v100-debug-strip,',
      'html body .v244-hidden-debug-bar {',
      '  display: none !important; visibility: hidden !important; pointer-events: none !important; height: 0 !important; overflow: hidden !important;',
      '}',
      'html body #gear-drawer:not(.v244-insp-active) #gd-inspector-card {',
      '  display: none !important;',
      '}',
      'html body #gear-drawer[data-v244-tab="GEAR"] #v100-gd-forge-pane,',
      'html body #gear-drawer[data-v244-tab="GEAR"] [data-gdpane="FORGE"],',
      'html body #gear-drawer[data-v244-tab="GEAR"] .v244-forge-only-block {',
      '  display: none !important;',
      '}',
      'html body #gear-drawer > div:first-child {',
      '  background: rgba(12, 10, 24, 0.99) !important; z-index: 6 !important;',
      '}',
      'html body #gear-drawer [id*="rescue-tag"],',
      'html body #gear-drawer .v244-hidden-rescue-bleed {',
      '  display: none !important; visibility: hidden !important;',
      '}',
      'html body #emporium-modal #v085-emp-tile-grid {',
      '  grid-template-columns: repeat(auto-fill, minmax(238px, 1fr)) !important;',
      '}',
      'html body .v242-shop-actions {',
      '  display: flex !important; flex-wrap: nowrap !important; align-items: center !important;',
      '  gap: 4px !important; width: 100% !important;',
      '}',
      'html body .v242-shop-actions > button[data-v242-emp-buy] {',
      '  flex: 1.15 1 0% !important; min-width: 0 !important; padding: 5px 6px !important;',
      '  font-size: 9.3px !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: ellipsis !important;',
      '}',
      'html body .v242-shop-actions > button[data-v242-emp-try] {',
      '  flex: 0.85 1 0% !important; min-width: 0 !important; padding: 5px 5px !important;',
      '  font-size: 9.1px !important; white-space: nowrap !important;',
      '}',
      'html body .v242-shop-actions > button[data-v242-emp-gift] {',
      '  flex: 0 0 auto !important; min-width: 44px !important; width: auto !important;',
      '  padding: 5px 8px !important; font-size: 9.3px !important; white-space: nowrap !important;',
      '  overflow: visible !important; text-overflow: clip !important; text-align: center !important;',
      '}',
      'html body .ally-oh-pill,',
      'html body #ally-overhead-layer > div,',
      'html body #v100-ally-emblem-oh-layer > div {',
      '  min-width: 86px !important; width: max-content !important; max-width: none !important;',
      '  padding: 2px 8px !important; overflow: visible !important; text-overflow: clip !important; white-space: nowrap !important;',
      '}',
      'html body .ally-oh-pill *,',
      'html body #ally-overhead-layer > div *,',
      'html body #v100-ally-emblem-oh-layer > div * {',
      '  max-width: none !important; overflow: visible !important; text-overflow: clip !important; white-space: nowrap !important;',
      '}',
      'html body .ally-oh-pill .bar-track,',
      'html body #ally-overhead-layer .bar-track {',
      '  min-width: 70px !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function lockElementTextV244(el, lockedValue) {
    if (!el) return;
    var desc = null;
    try { desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
    if (!desc || !desc.get || !desc.set) {
      if (el.textContent !== lockedValue) el.textContent = lockedValue;
      return;
    }
    if (el.__v244LockedVal === lockedValue) {
      if (desc.get.call(el) !== lockedValue) desc.set.call(el, lockedValue);
      return;
    }
    el.__v244LockedVal = lockedValue;
    try {
      desc.set.call(el, lockedValue);
      Object.defineProperty(el, 'textContent', {
        configurable: true,
        get: function () { return desc.get.call(this); },
        set: function () {
          if (desc.get.call(this) !== lockedValue) {
            desc.set.call(this, lockedValue);
          }
        }
      });
    } catch (_) {
      el.textContent = lockedValue;
    }
  }

  function enforceAlpha100LaunchBadgesAndSwV244() {
    if (typeof document !== 'undefined') {
      var wantTitle = 'LOOKING FOR GROUP (LFG) -- Alpha 1.0.0';
      if (document.title !== wantTitle) document.title = wantTitle;

      var pgHeader = document.getElementById('v086-pg-logo-header');
      if (pgHeader) {
        var pills = pgHeader.querySelectorAll('.pill');
        for (var i = 0; i < pills.length; i++) {
          var p = pills[i];
          if (p.id === 'pg-glb-status-pill') continue;
          lockElementTextV244(p, 'Alpha 1.0.0');
          break;
        }
      }

      var credBadge = document.getElementById('lfg-credits-version-badge');
      if (credBadge && credBadge.children && credBadge.children.length > 1) {
        lockElementTextV244(
          credBadge.children[1],
          'Alpha 1.0.0 | First-Bell Resonance Triad | Six Lands Dark-Medieval 3D MMORPG | 14-Track Audio'
        );
      }
    }

    if (root.navigator && 'serviceWorker' in root.navigator && root.location) {
      var sw = root.navigator.serviceWorker;
      if (sw && typeof sw.register === 'function' && !sw.__v247RegisterWrapped) {
        var origReg = sw.register.bind(sw);
        sw.register = function (scriptUrl, opts) {
          var cleanUrl = String(scriptUrl || './lfg_sw.js');
          if (cleanUrl.indexOf('lfg_sw.js') >= 0) {
            cleanUrl = './lfg_sw.js?v=247';
          }
          return origReg(cleanUrl, opts);
        };
        sw.register.__v247RegisterWrapped = true;
        sw.__v247RegisterWrapped = true;
      }
      var proto = String(root.location.protocol || '');
      var host = String(root.location.hostname || '');
      if (!root.__v247SwRegistered && (proto === 'https:' || host === 'localhost' || host === '127.0.0.1')) {
        root.__v247SwRegistered = true;
        try { sw.register('./lfg_sw.js?v=247').catch(function () {}); } catch (_) {}
      }
    }
  }

  /* ==========================================================================
   * 2. DUNGEON, CAVE & GRAND TRIAL BOSS FREEZE FIX + WAVE GATE + DEBUG HIDE
   * ========================================================================== */
  var BEAT_PROP_KEYS = ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'];

  function readWorldBeatNumberV244(w) {
    if (!w) return 0;
    for (var i = 0; i < BEAT_PROP_KEYS.length; i++) {
      var v = w[BEAT_PROP_KEYS[i]];
      if (typeof v === 'number' && Number.isFinite(v)) return v;
    }
    return 0;
  }

  function writeWorldBeatNumberV244(w, val) {
    if (!w) return;
    for (var i = 0; i < BEAT_PROP_KEYS.length; i++) {
      var k = BEAT_PROP_KEYS[i];
      if (typeof w[k] === 'number') w[k] = val;
    }
  }

  function isRealLivingCombatEnemyV244(e) {
    return !!(e && e.hp > 0 && !e.isFriendlySparPartner && !e.__v100SparPartner);
  }

  function clearDeadTargetLocksV244(w) {
    if (!w) return;
    var enemies = Array.isArray(w.enemies) ? w.enemies : [];
    var findLiving = function (id) {
      if (!id) return null;
      for (var i = 0; i < enemies.length; i++) {
        if (enemies[i] && enemies[i].id === id && enemies[i].hp > 0) return enemies[i];
      }
      return null;
    };

    if (w.selectedUnitId && !findLiving(w.selectedUnitId)) {
      w.selectedUnitId = null;
    }
    if (w.hardLockedEnemyId && !findLiving(w.hardLockedEnemyId)) {
      w.hardLockedEnemyId = null;
      if (typeof w.clearHardLock === 'function') {
        try { w.clearHardLock(); } catch (_) {}
      }
    }
    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    if (HC && HC.lockedEnemyId && !findLiving(HC.lockedEnemyId)) {
      HC.lockedEnemyId = null;
    }
    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    if (P242 && P242.synergyTargetId && !findLiving(P242.synergyTargetId)) {
      P242.synergyTargetId = '';
    }

    if (Array.isArray(w.party)) {
      var nextAlive = null;
      for (var ei = 0; ei < enemies.length; ei++) {
        var cand = enemies[ei];
        if (isRealLivingCombatEnemyV244(cand) && (w.zone === 'DUNGEON' || cand.__v090Aggroed)) {
          nextAlive = cand;
          break;
        }
      }
      for (var pi = 0; pi < w.party.length; pi++) {
        var m = w.party[pi];
        if (m && m.targetId && !findLiving(m.targetId)) {
          m.targetId = nextAlive ? nextAlive.id : null;
        }
      }
    }
  }

  function sanitizeEnemyPostureAndToppleStateV244(en, nowMs, isPreStep) {
    if (!en || en.hp <= 0) return;

    if (nowMs < (en.__v244PostureImmuneUntilMs || 0)) {
      en.posture = 0;
      if (typeof en.postureDamage === 'number') en.postureDamage = 0;
      if (typeof en.stagger === 'number') en.stagger = 0;
      en.toppledTimer = 0;
      en.__v100ExposedTimer = 0;
      if (en.statuses) {
        delete en.statuses.BOSS_TOPPLED;
        delete en.statuses.TOPPLED;
      }
      en.__v244WasToppled = false;
      return;
    }

    var hasStatusTopple = !!(en.statuses && en.statuses.BOSS_TOPPLED);
    var tTimer = (typeof en.toppledTimer === 'number' && Number.isFinite(en.toppledTimer)) ? en.toppledTimer : 0;
    var stObj = hasStatusTopple && typeof en.statuses.BOSS_TOPPLED === 'object' ? en.statuses.BOSS_TOPPLED : null;
    var stRem = stObj
      ? (typeof stObj.timer === 'number' ? stObj.timer : (typeof stObj.remaining === 'number' ? stObj.remaining : tTimer))
      : tTimer;

    var currentlyToppled = (tTimer > 0.05) || (hasStatusTopple && stRem > 0.05);

    if (currentlyToppled) {
      if (!en.__v244WasToppled) {
        en.__v244WasToppled = true;
        en.__v244ToppleSafetyExpireMs = nowMs + 5800;
      }
      if (en.__v244ToppleSafetyExpireMs && nowMs >= en.__v244ToppleSafetyExpireMs) {
        currentlyToppled = false;
      }
    }

    var justExpired = !currentlyToppled && (
      en.__v244WasToppled ||
      hasStatusTopple ||
      (typeof en.toppledTimer === 'number' && en.toppledTimer > 0 && en.toppledTimer <= 0.05)
    );

    if (justExpired) {
      en.__v244WasToppled = false;
      en.__v244ToppleSafetyExpireMs = 0;
      en.toppledTimer = 0;
      en.__v100ExposedTimer = 0;
      en.stunTimer = 0;
      en.posture = 0;
      if (typeof en.postureDamage === 'number') en.postureDamage = 0;
      if (typeof en.stagger === 'number') en.stagger = 0;
      if (en.statuses) {
        delete en.statuses.BOSS_TOPPLED;
        delete en.statuses.TOPPLED;
        delete en.statuses.EXPOSED;
      }
      en.__v244PostureImmuneUntilMs = nowMs + 4200;
    } else if (!isPreStep && !currentlyToppled && typeof en.posture === 'number') {
      var maxP = Math.max(50, Number(en.maxPosture) || 100);
      if (!Number.isFinite(en.posture) || en.posture < 0) en.posture = 0;
      if (en.posture >= maxP && (en.__v244LastToppleEndMs && (nowMs - en.__v244LastToppleEndMs) < 4200)) {
        en.posture = 0;
      }
    }
  }

  function hideRawDebugHudTextV244() {
    if (typeof document === 'undefined') return;
    var cmpIn = document.getElementById('compass-track-inner');
    if (cmpIn && /\[LFG-D\d*\]|SCHMECKLES:\s*\d+/i.test(cmpIn.textContent || '')) {
      cmpIn.textContent = String(cmpIn.textContent)
        .replace(/\[LFG-D\d*\][^\n|]*/gi, '')
        .replace(/\|?\s*SCHMECKLES:\s*\d+/gi, '')
        .replace(/\s{2,}/g, ' ')
        .trim() || 'Ashenhold Basin';
    }

    var roots = [document.getElementById('hud-root'), document.body];
    for (var ri = 0; ri < roots.length; ri++) {
      var r = roots[ri];
      if (!r || !r.children) continue;
      for (var ci = 0; ci < r.children.length; ci++) {
        var el = r.children[ci];
        if (!el || el.classList.contains('modal-backdrop') || el.id === 'furniture-studio-bar' ||
            el.id === 'gear-drawer' || el.id === 'hud-menu-drawer' || el.id === 'pregame-start-screen') {
          continue;
        }
        if (el.style && el.style.display === 'none') continue;
        var tx = String(el.textContent || '');
        if (tx.indexOf('[LFG-D') >= 0 || (/SCHMECKLES:\s*\d+/i.test(tx) && tx.length < 220)) {
          el.classList.add('v244-hidden-debug-bar');
          el.style.setProperty('display', 'none', 'important');
        }
      }
    }
  }

  /* ==========================================================================
   * 3. SYNCHRONOUS FCT BANNER INTERCEPTION + UNIFIED TRIAD/SYNERGY + CLERIC FLEX
   * ========================================================================== */
  function installSynchronousFctInterceptorV244(w) {
    var world = w || resolveWorld();
    if (!world || !world.callbacks || typeof world.callbacks.onFct !== 'function') return;
    if (world.callbacks.onFct.__v244SyncIntercepted) return;

    var prevOnFct = world.callbacks.onFct;
    var wrappedOnFct = function (xOrEv, y, z, text, color, kind) {
      var isObj = !!(xOrEv && typeof xOrEv === 'object');
      var rawTxt = String(isObj ? (xOrEv.text || '') : (text || '')).trim();

      if (rawTxt && /POSTURE\s*BROKEN|POSTURE\s*BREAK|EXPOSED!|CHOIR\s*ZEAL|OATH\s*SYNERGY|FOE\s*TOPPLED|GUARD\s*TOPPLE|\bWEAVE\b|PERFECT\s*GUARD|SHIELD\s*RIPOSTE|INTERRUPTED!/i.test(rawTxt)) {
        var nowMs = Date.now();
        var bucket = 'OTHER';
        var toastMsg = '';
        var isMajor = true;

        if (/POSTURE\s*BROKEN|POSTURE\s*BREAK|EXPOSED!|FOE\s*TOPPLED|GUARD\s*TOPPLE/i.test(rawTxt)) {
          bucket = 'POSTURE';
          toastMsg = 'POSTURE BREAK! (+35% Party Damage -- 5.5s)';
        } else if (/OATH\s*SYNERGY/i.test(rawTxt)) {
          bucket = 'SYNERGY';
          toastMsg = rawTxt;
        } else if (/CHOIR\s*ZEAL/i.test(rawTxt)) {
          bucket = 'ZEAL';
          toastMsg = 'CHOIR ZEAL! (+15% Squad Power -- 5.5s)';
        } else if (/PERFECT\s*GUARD|SHIELD\s*RIPOSTE/i.test(rawTxt)) {
          bucket = 'GUARD';
          toastMsg = 'PERFECT GUARD! (Riposte Primed -- 1.65x)';
        } else if (/INTERRUPTED!/i.test(rawTxt)) {
          bucket = 'INTERRUPT';
          toastMsg = 'INTERRUPTED!';
        } else if (/\bWEAVE\b/i.test(rawTxt)) {
          bucket = 'WEAVE';
          isMajor = false;
          toastMsg = '';
        }

        var cdMs = bucket === 'POSTURE' ? 2400 : (bucket === 'ZEAL' ? 4500 : 950);
        if (toastMsg && nowMs >= (v244.calloutCooldowns[bucket] || 0)) {
          v244.calloutCooldowns[bucket] = nowMs + cdMs;
          showBottomCombatToastV244(toastMsg, isMajor);
        }
        return undefined;
      }

      return prevOnFct.apply(this, arguments);
    };
    wrappedOnFct.__v244SyncIntercepted = true;
    world.callbacks.onFct = wrappedOnFct;
  }

  function syncUnifiedTriadAndOathSynergyV244(w) {
    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    var L243 = root.LFGLaunchV243 && root.LFGLaunchV243.state;
    if (!P242 || !L243) return;

    var nowMs = Date.now();
    var inCombat = !!(w && w.inCombat && !w.pausedByStartMenu);
    var triadAlive = inCombat && L243.triadBeats > 0 && nowMs <= (L243.triadExpireAtMs || 0);

    if (!triadAlive) {
      P242.synergyReadyUntilMs = 0;
      v244.triadCycleSynergyConsumed = 0;
    } else if (L243.triadBeats < 2) {
      P242.synergyReadyUntilMs = 0;
    } else if (L243.triadBeats === 2) {
      if (v244.triadCycleSynergyConsumed !== L243.triadExpireAtMs && nowMs >= (P242.synergyCooldownUntilMs || 0)) {
        P242.synergyReadyUntilMs = Math.max(L243.triadExpireAtMs, nowMs + 4800);
        if (!P242.synergyTargetId && w) {
          P242.synergyTargetId = w.hardLockedEnemyId || w.selectedUnitId || '';
        }
      }
    }

    if (root.LFGPolishV242 && typeof root.LFGPolishV242.triggerOathSynergyComboNowV242 === 'function' &&
        !root.LFGPolishV242.triggerOathSynergyComboNowV242.__v244TriadLinked) {
      var origTrig = root.LFGPolishV242.triggerOathSynergyComboNowV242;
      var wrappedTrig = function () {
        var worldNow = resolveWorld();
        var lSt = root.LFGLaunchV243 && root.LFGLaunchV243.state;
        if (!lSt || lSt.triadBeats < 2) {
          P242.synergyReadyUntilMs = 0;
          return false;
        }
        v244.triadCycleSynergyConsumed = lSt.triadExpireAtMs;
        var ok = origTrig.apply(this, arguments);
        if (ok && root.LFGLaunchV243 && typeof root.LFGLaunchV243.advanceFirstBellTriadV243 === 'function' && worldNow) {
          var lh = worldNow.getLocalHero ? worldNow.getLocalHero() : null;
          lSt.lastBeatAtMs = 0;
          root.LFGLaunchV243.advanceFirstBellTriadV243(worldNow, lh, 'OATH');
        }
        return ok;
      };
      wrappedTrig.__v244TriadLinked = true;
      root.LFGPolishV242.triggerOathSynergyComboNowV242 = wrappedTrig;
    }

    var btn = typeof document !== 'undefined' ? document.getElementById('v242-oath-synergy-btn') : null;
    if (btn && !btn.__v244Bound) {
      btn.__v244Bound = true;
      btn.addEventListener('click', function (ev) {
        var lSt2 = root.LFGLaunchV243 && root.LFGLaunchV243.state;
        if (!lSt2 || lSt2.triadBeats < 2) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          btn.classList.remove('active');
          return;
        }
        if (root.LFGPolishV242 && root.LFGPolishV242.triggerOathSynergyComboNowV242.__v244TriadLinked) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          root.LFGPolishV242.triggerOathSynergyComboNowV242();
        }
      }, true);
    }
    if (btn && (!L243 || L243.triadBeats < 2)) {
      btn.classList.remove('active');
    }
  }

  function installSanctumClericDualHealingWeaponFlexV244() {
    var Eng = root.LFGEngine;
    if (!Eng) return;

    if (Eng.CLASS_MAP && typeof Eng.CLASS_MAP.get === 'function') {
      var cl = Eng.CLASS_MAP.get('sanctum_cleric');
      if (cl) {
        cl.allowedWeaponTypes = ['healing_staff', 'healing_rod'];
        cl.allowedWeapons = ['healing_staff', 'healing_rod'];
        cl.attacksAllowed = false;
        cl.zeroOffensiveDamage = true;
      }
    }

    if (Eng.SKILL_MAP && typeof Eng.SKILL_MAP.forEach === 'function') {
      Eng.SKILL_MAP.forEach(function (sk) {
        if (!sk) return;
        var wReq = sk.weaponId || sk.requiredWeaponId || '';
        if (sk.classId === 'sanctum_cleric' || wReq === 'healing_staff' || wReq === 'healing_rod') {
          sk.powerMult = 0.0;
          sk.damageMult = 0.0;
          sk.offensiveDamage = 0;
          sk.isClericOffensive = false;
          if (wReq === 'healing_staff' || wReq === 'healing_rod') {
            sk.__v244OrigClericWeaponId = sk.__v244OrigClericWeaponId || wReq;
            sk.allowedWeaponIds = ['healing_staff', 'healing_rod'];
          }
          if (sk.morphs && typeof sk.morphs === 'object') {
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

    var CWP = Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && typeof CWP.castSkill === 'function' && !CWP.__v244ClericFlexHooked) {
      CWP.__v244ClericFlexHooked = true;
      var prevCast = CWP.castSkill;
      CWP.castSkill = function (heroArg, skillId, opts) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var sk = (skillId && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(skillId) : null;
        if (!h || h.classId !== 'sanctum_cleric' || !sk) {
          return prevCast.apply(this, arguments);
        }

        var ss = this.saveStore || resolveSaveStore();
        var eqW = (ss && ss.profile && ss.profile.equippedWeapons && ss.profile.equippedWeapons.sanctum_cleric) || null;
        var curWpn = h.weaponId || (eqW && (eqW.weaponId || eqW.weaponArchetypeId)) || '';
        var isHoldingClericWpn = (curWpn === 'healing_staff' || curWpn === 'healing_rod');

        var savedSkWpn = sk.weaponId;
        var savedReqWpn = sk.requiredWeaponId;
        var patchedSk = false;

        if (isHoldingClericWpn && (savedSkWpn === 'healing_staff' || savedSkWpn === 'healing_rod' ||
            savedReqWpn === 'healing_staff' || savedReqWpn === 'healing_rod')) {
          if (savedSkWpn) sk.weaponId = curWpn;
          if (savedReqWpn) sk.requiredWeaponId = curWpn;
          patchedSk = true;
        }

        var enemyHpSnap = null;
        if (Array.isArray(this.enemies)) {
          enemyHpSnap = [];
          for (var i = 0; i < this.enemies.length; i++) {
            var e = this.enemies[i];
            if (e) enemyHpSnap.push({ e: e, hp: e.hp });
          }
        }

        try {
          sk.powerMult = 0.0;
          sk.damageMult = 0.0;
          sk.offensiveDamage = 0;
          return prevCast.apply(this, arguments);
        } finally {
          if (patchedSk) {
            sk.weaponId = savedSkWpn;
            sk.requiredWeaponId = savedReqWpn;
          }
          if (enemyHpSnap) {
            for (var j = 0; j < enemyHpSnap.length; j++) {
              if (enemyHpSnap[j].e.hp < enemyHpSnap[j].hp) {
                enemyHpSnap[j].e.hp = enemyHpSnap[j].hp;
              }
            }
          }
        }
      };
    }

    if (typeof document !== 'undefined') {
      var ssNow = resolveSaveStore();
      if (ssNow && ssNow.profile && ssNow.profile.activeClassId === 'sanctum_cleric') {
        var eqCl = ssNow.profile.equippedWeapons && ssNow.profile.equippedWeapons.sanctum_cleric;
        var wCl = eqCl && (eqCl.weaponId || eqCl.weaponArchetypeId);
        if (wCl === 'healing_staff' || wCl === 'healing_rod') {
          var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
          for (var bi = 0; bi < btns.length; bi++) {
            btns[bi].classList.remove('wpn-mismatch', 'weapon-locked');
            if (btns[bi].disabled) btns[bi].disabled = false;
          }
        }
      }
    }
  }

  /* ==========================================================================
   * 4. STEADY WALKING-STAFF CARRY POSE & 2.25M POLITE TOWN NPC STAND-BACK
   * ========================================================================== */
  function detectUnitWeaponIdV244(mesh, hero) {
    if (hero) {
      var direct = hero.weaponId || hero.equippedWeaponId || (hero.weaponItem && (hero.weaponItem.weaponId || hero.weaponItem.weaponArchetypeId));
      if (direct && direct !== 'bare_fists') return String(direct);
    }
    var ud = mesh && mesh.userData;
    if (ud && typeof ud.eqSig === 'string') {
      var keys = Object.keys(v244.staffSet);
      for (var i = 0; i < keys.length; i++) {
        if (ud.eqSig.indexOf(keys[i]) >= 0) return keys[i];
      }
    }
    if (hero && !hero.isLocal && (hero.classId === 'sanctum_cleric' || hero.classId === 'arcane_magus')) {
      return hero.classId === 'sanctum_cleric' ? 'healing_staff' : 'fire_staff';
    }
    return (hero && hero.weaponId) || '';
  }

  function applyRootSpaceDeltaV244(T, bone, parentRootQuat, pitchX, yawY, rollZ) {
    if (!T || !bone || !parentRootQuat) return;
    var eul = new T.Euler(pitchX || 0, yawY || 0, rollZ || 0, 'YXZ');
    var qDelta = new T.Quaternion().setFromEuler(eul);
    var qLocal = parentRootQuat.clone().invert().multiply(qDelta).multiply(parentRootQuat);
    bone.quaternion.premultiply(qLocal);
  }

  function captureIdleArmPoseOnceV244(ud) {
    if (!ud || ud.__v244IdleArmQuats || !ud.mixer || !ud.actions || !ud.boneMap) return;
    var B = ud.boneMap;
    if (!B.rightArm) return;
    var acts = ud.actions;
    var wI = acts.idle ? acts.idle.getEffectiveWeight() : 1;
    var wW = (acts.walk && acts.walk !== acts.idle) ? acts.walk.getEffectiveWeight() : 0;
    var wR = (acts.run && acts.run !== acts.walk && acts.run !== acts.idle) ? acts.run.getEffectiveWeight() : 0;

    try {
      if (acts.idle) acts.idle.setEffectiveWeight(1.0);
      if (acts.walk && acts.walk !== acts.idle) acts.walk.setEffectiveWeight(0.0);
      if (acts.run && acts.run !== acts.walk && acts.run !== acts.idle) acts.run.setEffectiveWeight(0.0);
      ud.mixer.update(0);

      ud.__v244IdleArmQuats = {
        rightShoulder: B.rightShoulder ? B.rightShoulder.quaternion.clone() : null,
        rightArm: B.rightArm ? B.rightArm.quaternion.clone() : null,
        rightForeArm: B.rightForeArm ? B.rightForeArm.quaternion.clone() : null,
        rightHand: B.rightHand ? B.rightHand.quaternion.clone() : null
      };
    } catch (_) {
    } finally {
      if (acts.idle) acts.idle.setEffectiveWeight(wI);
      if (acts.walk && acts.walk !== acts.idle) acts.walk.setEffectiveWeight(wW);
      if (acts.run && acts.run !== acts.walk && acts.run !== acts.idle) acts.run.setEffectiveWeight(wR);
      try { ud.mixer.update(0); } catch (_) {}
    }
  }

  function installSteadyWalkingStaffPoseV244() {
    var M = root.LFGModels;
    if (!M || typeof M.animateHero !== 'function' || M.animateHero.__v244StaffPoseWrapped) return;

    var prevAnimHero = M.animateHero;
    var wrappedAnimHero = function (mesh, hero, clockTime, dt) {
      var res = prevAnimHero.apply(this, arguments);
      if (!mesh || !hero) return res;

      var wId = detectUnitWeaponIdV244(mesh, hero);
      if (!v244.staffSet[wId]) return res;

      var act = hero.actionState || {};
      var ws = hero._weaveState || {};
      var busy = !!(
        hero.isBlocking ||
        hero.activeMountId ||
        ((act.timer || 0) > 0.02 && act.mode) ||
        ((ws.skillCastAnimTimer || 0) > 0.02)
      );
      var ud = mesh.userData || {};
      if (busy) {
        if (ud.sockets && ud.sockets.rightHand) {
          ud.sockets.rightHand.position.y = 0;
        }
        return res;
      }

      var spd = Number(ud.__v240HSpd !== undefined ? ud.__v240HSpd : ud.__smoothSpd) ||
                Math.hypot(Number(hero.vx) || 0, Number(hero.vz) || 0);
      var ct = Number(clockTime) || (Date.now() * 0.001);
      var moveFactor = Math.min(1.0, Math.max(0.0, spd / 2.6));
      var bobPhase = ct * 7.4 + (Number(ud.phaseOffset) || 0);
      var subtlePitchBob = Math.sin(bobPhase) * 0.032 * moveFactor;
      var subtleLiftBob = Math.abs(Math.sin(bobPhase)) * 0.018 * moveFactor;

      var T = root.THREE;
      if (ud.__v100Phase2GlbRig && ud.boneMap && T) {
        captureIdleArmPoseOnceV244(ud);
        var B = ud.boneMap;
        var PQ = ud.parentQuats || {};
        var iq = ud.__v244IdleArmQuats;
        if (iq) {
          if (B.rightShoulder && iq.rightShoulder) B.rightShoulder.quaternion.copy(iq.rightShoulder);
          if (B.rightArm && iq.rightArm) B.rightArm.quaternion.copy(iq.rightArm);
          if (B.rightForeArm && iq.rightForeArm) B.rightForeArm.quaternion.copy(iq.rightForeArm);
          if (B.rightHand && iq.rightHand) B.rightHand.quaternion.copy(iq.rightHand);
        }
        applyRootSpaceDeltaV244(T, B.rightArm, PQ.rightArm, -0.34 + subtlePitchBob, -0.06, -0.10);
        applyRootSpaceDeltaV244(T, B.rightForeArm, PQ.rightForeArm, -0.52 - subtlePitchBob * 0.5, 0.04, 0);
        if (ud.sockets && ud.sockets.rightHand) {
          ud.sockets.rightHand.position.y = subtleLiftBob;
        }
      } else if (ud.joints && ud.joints.rightArm) {
        var ra = ud.joints.rightArm;
        if (ra.shoulder) {
          ra.shoulder.rotation.x = -0.36 + subtlePitchBob;
          ra.shoulder.rotation.z = -0.08;
        }
        if (ra.elbow) {
          ra.elbow.rotation.x = -0.52;
        }
      }
      return res;
    };

    wrappedAnimHero.__v244StaffPoseWrapped = true;
    M.animateHero = wrappedAnimHero;
  }

  function enforcePoliteCompanionNpcStandBackV244(w) {
    if (!w || w.zone !== 'CAMP' || w.inCombat || w.pausedByStartMenu || !Array.isArray(w.party)) return;
    var QN = root.LFGQuestsNpcs;
    var OW = root.LFGOpenWorld;
    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    var npcPts = [];
    if (QN && QN.state && Array.isArray(QN.state.liveNpcs) && QN.state.liveNpcs.length > 0) {
      for (var i = 0; i < QN.state.liveNpcs.length; i++) {
        var ln = QN.state.liveNpcs[i];
        var ent = ln && ln.entity;
        if (ent && Number.isFinite(ent.x) && Number.isFinite(ent.z)) {
          npcPts.push({ x: ent.x, z: ent.z });
        }
      }
    } else if (QN && QN.REGION_NPCS && Array.isArray(QN.REGION_NPCS[regId])) {
      var defs = QN.REGION_NPCS[regId];
      for (var di = 0; di < defs.length; di++) {
        if (defs[di] && Number.isFinite(defs[di].x) && Number.isFinite(defs[di].z)) {
          npcPts.push({ x: defs[di].x, z: defs[di].z });
        }
      }
    }
    if (npcPts.length === 0) return;

    var LF = root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state;
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    var minRad = 2.25;

    for (var pi = 0; pi < w.party.length; pi++) {
      var m = w.party[pi];
      if (!m || m.isLocal || m.hp <= 0 || !Number.isFinite(m.x) || !Number.isFinite(m.z)) continue;
      var mx = m.x, mz = m.z;
      var pushed = false;

      for (var ni = 0; ni < npcPts.length; ni++) {
        var np = npcPts[ni];
        var dx = mx - np.x;
        var dz = mz - np.z;
        var dist = Math.hypot(dx, dz);
        if (dist < minRad) {
          var ang = dist > 0.04 ? Math.atan2(dx, dz) : (pi * 1.15 + 0.5);
          mx = np.x + Math.sin(ang) * minRad;
          mz = np.z + Math.cos(ang) * minRad;
          pushed = true;
        }
      }

      if (pushed) {
        if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
          var col = OW.resolveOpenWorldColliders(regId, mx, mz, 0.44);
          mx = col.x; mz = col.z;
        }
        m.x = mx; m.z = mz;
        if (LF && LF.compState && LF.compState[m.id]) {
          LF.compState[m.id].x = mx;
          LF.compState[m.id].z = mz;
        }
        if (P1 && P1.compSmooth && P1.compSmooth[m.id]) {
          P1.compSmooth[m.id].x = mx;
          P1.compSmooth[m.id].z = mz;
        }
      }
    }
  }

  /* ==========================================================================
   * 5. CLEAN GEAR DRAWER OPEN (DEFAULT INSPECTOR CLOSED + WORKS ON [INSPECT])
   * ========================================================================== */
  function lockGearDrawerCleanStateBeforeOpenV244() {
    if (typeof document === 'undefined') return;
    v244.gearUserClickedInspect = false;

    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    var GS52 = root.LFGGearSets52 && root.LFGGearSets52.state;
    if (P242) {
      P242.inspectorHidden = true;
      P242.selectedInspectId = '';
      P242.lastInspectorSig = '';
    }
    if (GS52) {
      GS52.inspectorClosed = true;
      GS52.lastInspectedItemId = '';
      GS52.activeBagSubTab = 'BAG';
      GS52.bagCollapsed = false;
    }

    var gd = document.getElementById('gear-drawer');
    if (!gd) return;
    gd.classList.remove('v244-insp-active');
    gd.setAttribute('data-v244-tab', 'GEAR');

    var insp = document.getElementById('gd-inspector-card');
    if (insp) insp.style.display = 'none';

    var btns = gd.querySelectorAll('button');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      var tx = String(b.textContent || '').trim();
      if (/^My Gear|Gear\s*&\s*Bag/i.test(tx) && !b.__v244SyncingTab) {
        b.__v244SyncingTab = true;
        try { b.click(); } catch (_) {}
        b.__v244SyncingTab = false;
        break;
      }
    }

    scrubGearDrawerRescueTagAndFakeRaidTextV244(gd);
  }

  function scrubGearDrawerRescueTagAndFakeRaidTextV244(gd) {
    if (!gd) return;
    var nodes = gd.querySelectorAll('span, div, small, strong');
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (!n || (n.children && n.children.length > 1)) continue;
      var tx = String(n.textContent || '');
      if (/Rescue\s*Tag/i.test(tx) && tx.length < 80) {
        n.classList.add('v244-hidden-rescue-bleed');
        n.style.setProperty('display', 'none', 'important');
      } else if (n.children.length === 0 && tx.indexOf('Eidolon Sovereign Apex Raid') >= 0) {
        n.textContent = tx.replace(/Eidolon Sovereign Apex Raid[^|]*/gi, 'Sanctuary Class Weapon');
      }
    }
  }

  function activateInspectorForPickedItemV244(gd, pid) {
    v244.gearUserClickedInspect = true;
    gd.classList.add('v244-insp-active');
    var insp = document.getElementById('gd-inspector-card');
    if (insp) insp.style.display = 'flex';

    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    var GS52 = root.LFGGearSets52 && root.LFGGearSets52.state;
    if (P242) {
      P242.inspectorHidden = false;
      if (pid) P242.selectedInspectId = pid;
      P242.lastInspectorSig = '';
    }
    if (GS52) {
      GS52.inspectorClosed = false;
      if (pid) GS52.lastInspectedItemId = pid;
    }
    setTimeout(function () {
      if (root.LFGPolishV242 && typeof root.LFGPolishV242.renderUnifiedSingleGearInspectorV242 === 'function') {
        root.LFGPolishV242.renderUnifiedSingleGearInspectorV242(true);
        if (root.LFGPolishV242.scrollGearDrawerToInspectorV242) {
          root.LFGPolishV242.scrollGearDrawerToInspectorV242();
        }
      }
    }, 20);
  }

  function installCleanGearDrawerHooksV244() {
    if (typeof document === 'undefined' || document.__v244CleanGearBound) return;
    document.__v244CleanGearBound = true;

    lockGearDrawerCleanStateBeforeOpenV244();

    var onPreOpen = function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (t.closest('#armory-open-btn')) {
        lockGearDrawerCleanStateBeforeOpenV244();
        setTimeout(function () {
          if (!v244.gearUserClickedInspect) lockGearDrawerCleanStateBeforeOpenV244();
        }, 18);
        setTimeout(function () {
          if (!v244.gearUserClickedInspect) lockGearDrawerCleanStateBeforeOpenV244();
        }, 72);
      }
    };
    root.addEventListener('pointerdown', onPreOpen, true);
    root.addEventListener('click', onPreOpen, true);

    root.addEventListener('keydown', function (ev) {
      if (!ev || !ev.key) return;
      var tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var ss = resolveSaveStore();
      var kb = (ss && ss.profile && ss.profile.settings && ss.profile.settings.customKeybinds) || {};
      var gearKey = String(kb.GEAR_BAG || 'I').toLowerCase();
      if (ev.key.toLowerCase() === gearKey) {
        var gd = document.getElementById('gear-drawer');
        if (gd && !gd.classList.contains('open')) {
          lockGearDrawerCleanStateBeforeOpenV244();
        }
      }
    }, true);

    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      var gd = document.getElementById('gear-drawer');
      if (!gd || !gd.contains(t)) return;

      var btn = t.closest('button');
      if (btn) {
        var bTxt = String(btn.textContent || '').trim();
        if (/Forge/i.test(bTxt) && !/Forge Missing|Forge Class/i.test(bTxt)) {
          gd.setAttribute('data-v244-tab', 'FORGE');
          return;
        }
        if (/^My Gear|Gear\s*&\s*Bag/i.test(bTxt)) {
          gd.setAttribute('data-v244-tab', 'GEAR');
          return;
        }
        if (btn.id === 'v242-insp-close-btn' || btn.id === 'v13-insp-close-btn' || btn.id === 'gd-close-btn') {
          v244.gearUserClickedInspect = false;
          gd.classList.remove('v244-insp-active');
          return;
        }
        if (/inspect/i.test(bTxt) || btn.hasAttribute('data-v14inspect') ||
            btn.hasAttribute('data-v14quickeq') || btn.hasAttribute('data-equipbag')) {
          var bRow = btn.closest('[data-inspectid], [data-inspectbag], [data-v14inspect]');
          var bPid = (bRow && (bRow.getAttribute('data-inspectbag') || bRow.getAttribute('data-inspectid'))) ||
                     btn.getAttribute('data-v14inspect') ||
                     btn.getAttribute('data-v14quickeq') ||
                     btn.getAttribute('data-equipbag') || '';
          activateInspectorForPickedItemV244(gd, bPid);
        }
        return;
      }

      var row = t.closest('[data-inspectid], [data-inspectbag], [data-v14inspect]');
      if (row) {
        var pid = row.getAttribute('data-inspectbag') || row.getAttribute('data-inspectid') || '';
        activateInspectorForPickedItemV244(gd, pid);
      }
    }, true);
  }

  /* ==========================================================================
   * 6. ZERO-LAG INLINE SVG ARTISAN SHOP THUMBNAILS & UNIFIED "GUILD TALLY"
   * ========================================================================== */
  function buildLightweightSvgDataUriV244(it) {
    var fid = String((it && it.furnId) || 'prop');
    if (v244.svgCache[fid]) return v244.svgCache[fid];

    var tag = (fid + ' ' + String((it && it.label) || '')).toLowerCase();
    var bg1 = '#312e81', bg2 = '#0f0d21', rim = '#c084fc';
    if (it && it.isBundle) { bg1 = '#5c2608'; bg2 = '#140f26'; rim = '#facc15'; }
    else if (it && it.seasonTag === 'SOLSTICE') { bg1 = '#0c4a6e'; bg2 = '#0d1629'; rim = '#7dd3fc'; }
    else if (it && String(it.tier || '').toUpperCase() === 'EARNABLE') { bg1 = '#064e3b'; bg2 = '#0c1926'; rim = '#4ade80'; }

    var glyph = '';
    if (/organ|bell_organ|choir/.test(tag)) {
      glyph = '<rect x="82" y="66" width="76" height="30" rx="3" fill="#451a03" stroke="#facc15" stroke-width="2"/>' +
        '<rect x="92" y="36" width="6" height="30" fill="#fde047"/><rect x="104" y="24" width="6" height="42" fill="#fde047"/>' +
        '<rect x="117" y="16" width="7" height="50" fill="#fef08a"/><rect x="130" y="24" width="6" height="42" fill="#fde047"/>' +
        '<rect x="142" y="36" width="6" height="30" fill="#fde047"/><rect x="96" y="78" width="48" height="5" fill="#f8fafc"/>';
    } else if (/war_map|table|banquet|alchemy|alembic|bench|counter|barrel/.test(tag)) {
      glyph = '<rect x="72" y="56" width="96" height="11" rx="2" fill="#5c2d16" stroke="#facc15" stroke-width="2"/>' +
        '<rect x="82" y="67" width="9" height="29" fill="#451a03"/><rect x="149" y="67" width="9" height="29" fill="#451a03"/>' +
        '<rect x="86" y="51" width="68" height="5" fill="#38bdf8"/><circle cx="106" cy="43" r="7" fill="#4ade80"/>' +
        '<polygon points="132,51 138,34 144,51" fill="#fde047"/>';
    } else if (/anvil|forge|weapon_armory|rack|armor_stand|knight/.test(tag)) {
      glyph = '<polygon points="88,78 152,78 142,96 98,96" fill="#334155" stroke="#94a3b8" stroke-width="2"/>' +
        '<path d="M80 56 H158 L170 64 L152 72 H88 Z" fill="#cbd5e1" stroke="#facc15" stroke-width="2"/>' +
        '<circle cx="120" cy="34" r="10" fill="#fde047"/>';
    } else if (/hearth|brazier|bowl|fire|totem|fulgurite/.test(tag)) {
      var flCol = /storm|fulgurite|aurora|frost|rime/.test(tag) ? '#38bdf8' : '#f97316';
      glyph = '<polygon points="86,70 154,70 142,95 98,95" fill="#334155" stroke="#fb923c" stroke-width="2"/>' +
        '<path d="M102 70 Q120 14 138 70 Z" fill="' + flCol + '"/>' +
        '<path d="M111 70 Q120 34 129 70 Z" fill="#fef08a"/>';
    } else if (/rose|window|stained|arch|bookcase|library/.test(tag)) {
      glyph = '<circle cx="120" cy="54" r="31" fill="#1e1b4b" stroke="#fde047" stroke-width="3"/>' +
        '<circle cx="120" cy="38" r="7" fill="#ef4444"/><circle cx="136" cy="54" r="7" fill="#38bdf8"/>' +
        '<circle cx="120" cy="70" r="7" fill="#10b981"/><circle cx="104" cy="54" r="7" fill="#a855f7"/>' +
        '<circle cx="120" cy="54" r="6" fill="#fef08a"/>';
    } else if (/tree|pine|solstice|bonsai|planter|sapling/.test(tag)) {
      var lfCol = /bonsai|world_tree/.test(tag) ? '#eab308' : '#14b8a6';
      glyph = '<rect x="106" y="78" width="28" height="18" rx="2" fill="#78350f" stroke="#facc15" stroke-width="1.5"/>' +
        '<polygon points="120,18 88,52 152,52" fill="' + lfCol + '"/>' +
        '<polygon points="120,38 82,78 158,78" fill="' + lfCol + '"/>' +
        '<circle cx="120" cy="16" r="5" fill="#fef08a"/>';
    } else if (/aquarium|reef|koi|fountain|pool|basin|globe|astrolabe/.test(tag)) {
      glyph = '<rect x="80" y="50" width="80" height="42" rx="6" fill="#0e7490" stroke="#5eead4" stroke-width="2.2"/>' +
        '<circle cx="108" cy="72" r="9" fill="#f43f5e"/><circle cx="133" cy="66" r="8" fill="#fde047"/>' +
        '<path d="M96 42 Q120 20 144 42" fill="none" stroke="#7dd3fc" stroke-width="2.5"/>';
    } else if (/divan|throne|chair|sofa|bed/.test(tag)) {
      glyph = '<rect x="82" y="70" width="76" height="22" rx="3" fill="#991b1b" stroke="#facc15" stroke-width="2"/>' +
        '<rect x="88" y="38" width="64" height="32" rx="3" fill="#7f1d1d" stroke="#facc15" stroke-width="2"/>' +
        '<polygon points="78,36 120,18 162,36" fill="#d97706" stroke="#fef08a" stroke-width="1.6"/>';
    } else if (/chandelier|lantern|candle/.test(tag)) {
      glyph = '<line x1="120" y1="94" x2="120" y2="30" stroke="#cbd5e1" stroke-width="3"/>' +
        '<line x1="86" y1="48" x2="154" y2="48" stroke="#facc15" stroke-width="2.5"/>' +
        '<circle cx="88" cy="40" r="5" fill="#fef08a"/><circle cx="104" cy="40" r="5" fill="#fef08a"/>' +
        '<circle cx="120" cy="26" r="5.5" fill="#fde047"/><circle cx="136" cy="40" r="5" fill="#fef08a"/>' +
        '<circle cx="152" cy="40" r="5" fill="#fef08a"/>';
    } else if (it && it.isBundle) {
      glyph = '<rect x="82" y="54" width="30" height="36" rx="3" fill="#b45309" stroke="#fef08a" stroke-width="2"/>' +
        '<rect x="106" y="36" width="34" height="54" rx="3" fill="#1d4ed8" stroke="#fef08a" stroke-width="2"/>' +
        '<rect x="134" y="60" width="26" height="30" rx="3" fill="#047857" stroke="#fef08a" stroke-width="2"/>';
    } else {
      glyph = '<polygon points="120,20 146,56 120,90 94,56" fill="' + rim + '" stroke="#fffbeb" stroke-width="2"/>';
    }

    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 128">' +
      '<defs><radialGradient id="g" cx="50%" cy="42%" r="68%">' +
      '<stop offset="0%" stop-color="' + bg1 + '"/><stop offset="100%" stop-color="' + bg2 + '"/></radialGradient></defs>' +
      '<rect width="240" height="128" fill="url(#g)"/>' +
      '<ellipse cx="120" cy="102" rx="64" ry="14" fill="#0f172a" stroke="' + rim + '" stroke-width="2"/>' +
      glyph + '</svg>';

    var uri = 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    v244.svgCache[fid] = uri;
    return uri;
  }

  function prepopulateZeroLagArtisanSvgThumbnailsV244() {
    if (typeof document !== 'undefined') {
      var stgIds = ['v085-emp-3d-canvas', 'v085-emp-canvas-wrap', 'v085-emp-stage-card'];
      for (var si = 0; si < stgIds.length; si++) {
        var node = document.getElementById(stgIds[si]);
        if (node && node.parentNode) node.parentNode.removeChild(node);
      }
    }

    var Eng = root.LFGEngine;
    if (!Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) return;
    if (v244.svgPrepopulatedCount === Eng.ARTISAN_EMPORIUM_CATALOG.length) return;

    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
    var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;

    for (var i = 0; i < Eng.ARTISAN_EMPORIUM_CATALOG.length; i++) {
      var it = Eng.ARTISAN_EMPORIUM_CATALOG[i];
      if (!it || !it.furnId) continue;
      var uri = buildLightweightSvgDataUriV244(it);
      if (P242 && P242.empIllustCache) P242.empIllustCache[it.furnId] = uri;
      if (H85 && H85.empThumbCache) {
        H85.empThumbCache[it.furnId] = uri;
        H85.empThumbCache['__v240Snap_' + it.furnId] = uri;
        H85.empThumbCache['__v100Real_' + it.furnId] = true;
      }
      if (P2 && P2.decorIconCache) P2.decorIconCache[it.furnId] = uri;

      if (typeof it.desc === 'string' && /Wax-Stamp/i.test(it.desc)) {
        it.desc = it.desc.replace(/Regional\s+Furnishing\s+Wax-Stamps?/gi, 'Guild Tally')
                         .replace(/Furnishing\s+Wax-Stamps?/gi, 'Guild Tally')
                         .replace(/Wax-Stamps?/gi, 'Guild Tally');
      }
    }
    v244.svgPrepopulatedCount = Eng.ARTISAN_EMPORIUM_CATALOG.length;
  }

  function syncUnifiedGuildTallyAndChronicleUnlocksV244() {
    var ss = resolveSaveStore();
    if (!ss || !ss.profile) return;
    var p = ss.profile;

    var fields = ['furnishingStamps', 'guildTallies', 'artisanTallies', 'charterStamps'];
    var nums = fields.map(function (k) {
      return Math.max(0, Math.floor(Number(p[k]) || 0));
    });

    var unified = 0;
    if (v244.lastTallyBalance === null) {
      for (var i = 0; i < nums.length; i++) {
        if (nums[i] > unified) unified = nums[i];
      }
    } else {
      unified = v244.lastTallyBalance;
      for (var j = 0; j < nums.length; j++) {
        if (nums[j] !== v244.lastTallyBalance) {
          unified = nums[j];
          break;
        }
      }
    }
    v244.lastTallyBalance = unified;
    for (var fi = 0; fi < fields.length; fi++) {
      if (p[fields[fi]] !== unified) p[fields[fi]] = unified;
    }

    var ownedMap = p.ownedFurnishingCounts || {};
    if (v244.lastKnownOwnedFurn === null) {
      v244.lastKnownOwnedFurn = {};
      Object.keys(ownedMap).forEach(function (k) {
        v244.lastKnownOwnedFurn[k] = Number(ownedMap[k]) || 0;
      });
    } else {
      var Eng = root.LFGEngine;
      var cat = (Eng && Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) ? Eng.ARTISAN_EMPORIUM_CATALOG : [];
      Object.keys(ownedMap).forEach(function (fid) {
        var curCnt = Number(ownedMap[fid]) || 0;
        var prevCnt = Number(v244.lastKnownOwnedFurn[fid]) || 0;
        if (curCnt > prevCnt) {
          v244.lastKnownOwnedFurn[fid] = curCnt;
          var def = cat.find(function (x) { return x && x.furnId === fid; });
          var label = (def && def.label) || fid;
          var tag = (def && String(def.tier || '').toUpperCase() === 'EARNABLE') ? 'Guild Tally Unlock: ' : 'Artisan Unlock: ';
          logToChronicleAndLootLogV244(tag + label + ' (x' + curCnt + ')', '#fde047');
        } else if (curCnt !== prevCnt) {
          v244.lastKnownOwnedFurn[fid] = curCnt;
        }
      });
    }

    if (typeof document !== 'undefined') {
      var balEl = document.getElementById('emp-schmeckle-balance');
      if (balEl) {
        var schm = Math.floor(Number(p.schmeckles) || 0);
        var wantBal = schm + ' Schmeckles | ' + unified + ' Guild ' + (unified === 1 ? 'Tally' : 'Tallies');
        if (balEl.textContent !== wantBal) balEl.textContent = wantBal;
      }

      var dailyCard = document.getElementById('daily-charter-card');
      if (dailyCard && /Wax-Stamp|Furnishing Stamp|Artisan Tally|Charter Stamp/i.test(dailyCard.innerHTML || '')) {
        var leaves = dailyCard.querySelectorAll('span, strong, div, button');
        for (var di = 0; di < leaves.length; di++) {
          var lf = leaves[di];
          if (lf.children && lf.children.length > 0) continue;
          var tx = lf.textContent || '';
          if (/Wax-Stamp|Furnishing Stamp|Artisan Tally|Charter Stamp/i.test(tx)) {
            lf.textContent = tx
              .replace(/Regional\s+Furnishing\s+Wax-Stamps?/gi, 'Guild Tally')
              .replace(/Furnishing\s+Wax-Stamps?/gi, 'Guild Tally')
              .replace(/Wax-Stamps?/gi, 'Guild Tally')
              .replace(/Artisan\s+Tall(?:y|ies)/gi, 'Guild Tally')
              .replace(/Charter\s+Stamps?/gi, 'Guild Tally');
          }
        }
      }
    }
  }

  /* ==========================================================================
   * 7. VIBRANT UN-FOGGED SKY DOME + LINEAR MEDIEVAL HORIZON MIST (23m -> 47m)
   *    + 34.5M DISTANT ENEMY CULL + SEAMLESS REGION MUSIC + FULL NAMEPLATES
   * ========================================================================== */
  function enforceLinearHorizonMistAnd345mCullV244() {
    var OW = root.LFGOpenWorld;
    var wm = resolveWorldMgr();
    var w = resolveWorld();
    var T = root.THREE;

    var PS = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state;
    if (PS) {
      PS.lodHideMeters = 34.5;
    }

    var scene = wm && wm.lastScene;
    if (T && scene && (!w || w.zone === 'CAMP')) {
      var regId = (w && w.currentRegionId) || (OW && OW.state && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
      var wantHex = v244.horizonColors[regId] || 0x7c9ab4;

      /* Sync OW.REGION_SPECS fogHex so v243's 150ms palette check agrees across all 6 regions */
      if (OW && OW.REGION_SPECS && OW.REGION_SPECS[regId]) {
        OW.REGION_SPECS[regId].fogHex = wantHex;
      }

      /* Linear THREE.Fog(hex, 23, 47): crisp 0-23m grass, smooth 23-47m medieval mist, NO FogExp2 gray ceiling! */
      if (!scene.fog || !scene.fog.isFog || scene.fog.near !== 23 || scene.fog.far !== 47) {
        scene.fog = new T.Fog(wantHex, 23, 47);
      } else if (scene.fog.color) {
        scene.fog.color.setHex(wantHex);
      }

      /* Exempt Sky Dome / Sky Sphere / Sun / Moon / Stars from scene fog (throttled to every 2.5s or scene swap) */
      var nowMs = Date.now();
      if (v244.skyPatchedScene !== scene || (nowMs - v244.lastSkyPatchMs) > 2500) {
        v244.skyPatchedScene = scene;
        v244.lastSkyPatchMs = nowMs;
        scene.traverse(function (node) {
          if (!node || !node.isMesh || !node.material) return;
          var nm = String(node.name || '').toLowerCase();
          var gType = String((node.geometry && node.geometry.type) || '');
          var isSkyMesh = (
            nm.indexOf('sky') >= 0 ||
            nm.indexOf('sun') >= 0 ||
            nm.indexOf('moon') >= 0 ||
            nm.indexOf('star') >= 0 ||
            nm.indexOf('aurora') >= 0 ||
            (gType.indexOf('Sphere') >= 0 && (
              (node.geometry.parameters && Number(node.geometry.parameters.radius) >= 80) ||
              (node.scale && Math.max(node.scale.x || 1, node.scale.y || 1) >= 80) ||
              node.material.side === T.BackSide
            ))
          );
          if (isSkyMesh) {
            var mats = Array.isArray(node.material) ? node.material : [node.material];
            for (var mi = 0; mi < mats.length; mi++) {
              if (mats[mi] && mats[mi].fog !== false) {
                mats[mi].fog = false;
                mats[mi].needsUpdate = true;
              }
            }
          }
        });
      }
    }

    /* 34.5m Distant Unaggroed Enemy Mesh & Overhead Plate Culling in CAMP (inside the 23m-47m mist band!) */
    if (w && w.zone === 'CAMP' && !w.pausedByStartMenu && Array.isArray(w.enemies)) {
      var lh = w.getLocalHero ? w.getLocalHero() : null;
      if (!lh) return;
      var hx = Number(lh.x) || 0;
      var hz = Number(lh.z) || 0;

      var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
      var rc = (P1 && P1.renderCoord) || (wm && wm.renderCoord) || v244.capturedRenderCoord || null;
      var monMap = rc && rc.monsterMeshes;
      var culledIds = {};

      for (var i = 0; i < w.enemies.length; i++) {
        var en = w.enemies[i];
        if (!en) continue;
        var dist = Math.hypot((Number(en.x) || 0) - hx, (Number(en.z) || 0) - hz);
        var isEngaged = !!(en.__v090Aggroed || en.id === w.selectedUnitId || en.id === w.hardLockedEnemyId);
        var shouldCull = (!isEngaged && dist > 34.5) || en.hp <= 0;
        if (shouldCull) culledIds[en.id] = true;
        if (monMap && typeof monMap.get === 'function') {
          var mMesh = monMap.get(en.id);
          if (mMesh) mMesh.visible = !shouldCull;
        }
      }

      if (typeof document !== 'undefined') {
        var plateRoot = document.getElementById('v100-enemy-plates-root') || document.getElementById('enemy-plates-layer');
        if (plateRoot && plateRoot.children) {
          for (var pi = 0; pi < plateRoot.children.length; pi++) {
            var pl = plateRoot.children[pi];
            var eid = pl && pl.dataset && pl.dataset.eid;
            if (eid && culledIds[eid] && pl.style.display !== 'none') {
              pl.style.display = 'none';
            }
          }
        }
      }
    }
  }

  function startRegionMatchedMusicNowV244() {
    var aud = root.LFGAudio;
    if (!aud) return;
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var lws = ss && ss.profile && ss.profile.liveWorldState;
    var zone = (w && w.zone) || (lws && lws.zone) || 'CAMP';
    var regId = (w && w.currentRegionId) || (lws && lws.regionId) || 'REG_01_ASHENHOLD_BASIN';

    var trackId = 'WORLD_REG_01';
    if (zone === 'HOME') {
      trackId = 'HUB_SAFE';
    } else if (zone === 'DUNGEON') {
      trackId = 'BOSS_MAJOR_DUNGEON';
    } else {
      trackId = v244.regionTrackMap[regId] || 'WORLD_REG_01';
    }

    if (Number(aud.volume) > 0 && Number(aud.volume) < 0.20) {
      aud.volume = 0.42;
    }

    if (root.LFGPolishV242 && typeof root.LFGPolishV242.forceKickActiveAudioDeckV242 === 'function') {
      aud._activeWorldTrackId = trackId;
      aud.pendingTrackId = null;
      if (!aud.muted && aud.volume > 0.005 && typeof aud.playTrack === 'function') {
        aud.unlocked = true;
        aud.playTrack(trackId, { forceRestart: aud.currentTrackId !== trackId, fadeMs: 380 });
      }
      root.LFGPolishV242.forceKickActiveAudioDeckV242(false);
    } else {
      aud.unlocked = true;
      aud._activeWorldTrackId = trackId;
      if (!aud.muted && typeof aud.playTrack === 'function') {
        aud.playTrack(trackId, { forceRestart: aud.currentTrackId !== trackId, fadeMs: 380 });
      }
      var deck = aud.decks && aud.decks[aud.activeDeckIdx];
      if (deck && !aud.muted && deck.paused) {
        try { deck.play().catch(function () {}); } catch (_) {}
      }
    }
  }

  function syncFullAllyNameplatesAndHideEdgeClippedV244() {
    if (typeof document === 'undefined' || !root.innerWidth || !root.innerHeight) return;
    var vw = root.innerWidth;
    var vh = root.innerHeight;
    var w = resolveWorld();
    var partyNames = ['Garrick', 'Elara', 'Vaelen', 'Kael'];
    if (w && Array.isArray(w.party)) {
      for (var pi = 0; pi < w.party.length; pi++) {
        var pm = w.party[pi];
        if (pm && pm.name && partyNames.indexOf(pm.name) === -1) partyNames.push(pm.name);
      }
    }

    var layers = [
      document.getElementById('ally-overhead-layer'),
      document.getElementById('v100-ally-emblem-oh-layer')
    ];

    for (var li = 0; li < layers.length; li++) {
      var layer = layers[li];
      if (!layer || !layer.children) continue;

      for (var ci = 0; ci < layer.children.length; ci++) {
        var pill = layer.children[ci];
        if (!pill || pill.style.display === 'none') continue;

        var leaves = pill.children && pill.children.length > 0 ? pill.querySelectorAll('span, strong, div') : [pill];
        for (var ni = 0; ni < leaves.length; ni++) {
          var nd = leaves[ni];
          if (nd.children && nd.children.length > 0) continue;
          var tx = nd.textContent || '';
          if (tx.indexOf('...') >= 0) {
            for (var pni = 0; pni < partyNames.length; pni++) {
              var fullNm = partyNames[pni];
              var pfx = fullNm.slice(0, 3);
              if (tx.indexOf(pfx + '...') >= 0) {
                nd.textContent = tx.split(pfx + '...').join(fullNm);
              }
            }
          }
        }

        var px = NaN, py = NaN;
        var tf = pill.style.transform || '';
        var mTf = tf.match(/translate3d\(\s*([-\d.]+)px,\s*([-\d.]+)px/);
        if (mTf) {
          px = parseFloat(mTf[1]);
          py = parseFloat(mTf[2]);
        } else {
          if (pill.style.left) px = parseFloat(pill.style.left);
          if (pill.style.top) py = parseFloat(pill.style.top);
        }

        var edgeClipped = false;
        if (Number.isFinite(px) && Number.isFinite(py)) {
          edgeClipped = (px < 50 || px > (vw - 50) || py < 34 || py > (vh - 30));
        } else {
          var rect = pill.getBoundingClientRect();
          edgeClipped = (rect.left < 6 || rect.right > (vw - 6) || rect.top < 6 || rect.bottom > (vh - 6));
        }

        if (edgeClipped) {
          pill.style.visibility = 'hidden';
          pill.style.pointerEvents = 'none';
        } else if (pill.style.visibility === 'hidden') {
          pill.style.visibility = 'visible';
          pill.style.pointerEvents = '';
        }
      }
    }
  }

  function executeCombatSafeTomeReturnToTitleV244() {
    var w = resolveWorld();
    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;

    if (w && w.zone === 'DUNGEON') {
      if (LF && typeof LF.executeCombatSafeLeaveDungeonV240 === 'function') {
        LF.executeCombatSafeLeaveDungeonV240();
      } else {
        w.inCombat = false;
        w.selectedUnitId = null;
        if (Array.isArray(w.enemies)) w.enemies = [];
        if (typeof w.enterCamp === 'function') w.enterCamp();
      }
    }

    if (LF && typeof LF.exitToMainMenuWithAutoSaveV240 === 'function') {
      return LF.exitToMainMenuWithAutoSaveV240();
    }
    return false;
  }

  /* ==========================================================================
   * 8. OUTERMOST ENGINE, RENDER & GESTURE HOOK INSTALLATION (SINGLE-WRAP GUARD)
   * ========================================================================== */
  function installOutermostStepAndRenderHooksV244() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    var HudMod = root.LFGRenderHud;
    var RC = HudMod && HudMod.RenderCoordinator3D;
    if (RC && RC.prototype && !RC.prototype.__v244RcCaptured) {
      RC.prototype.__v244RcCaptured = true;
      var origSync = RC.prototype.syncAndRender;
      RC.prototype.syncAndRender = function (world, dt, inputState) {
        v244.capturedRenderCoord = this;
        var out = origSync.apply(this, arguments);
        if (world && world.zone === 'CAMP') {
          enforceLinearHorizonMistAnd345mCullV244();
        }
        return out;
      };
    }

    if (CWP && !CWP.__v244WaveMethodsGuarded) {
      CWP.__v244WaveMethodsGuarded = true;
      ['advanceDungeonBeat', 'spawnNextBeat', 'nextDungeonBeat', 'advanceWave', 'spawnDungeonWave'].forEach(function (fnName) {
        if (typeof CWP[fnName] !== 'function') return;
        var origWaveFn = CWP[fnName];
        CWP[fnName] = function () {
          if (this.zone === 'DUNGEON' && Array.isArray(this.enemies) && this.enemies.some(isRealLivingCombatEnemyV244)) {
            return false;
          }
          return origWaveFn.apply(this, arguments);
        };
      });
    }

    /* Strict once-only step wrap AFTER v242 (210ms) and v243 (280ms) have wrapped */
    if (CWP && !CWP.__v244StepWrappedOnce) {
      var curStep = CWP.step || CWP.stepTick;
      if (curStep) {
        CWP.__v244StepWrappedOnce = true;
        var prevStep = curStep;
        var v244AlphaStep = function (dt) {
          installSynchronousFctInterceptorV244(this);
          var nowMs = Date.now();

          var preBeat = (this.zone === 'DUNGEON') ? readWorldBeatNumberV244(this) : 0;
          var preLivingBeatEnemies = null;
          if (Array.isArray(this.enemies)) {
            for (var i = 0; i < this.enemies.length; i++) {
              var e0 = this.enemies[i];
              if (!e0) continue;
              if (this.zone === 'DUNGEON' && e0.__v244BeatTag === undefined) {
                e0.__v244BeatTag = preBeat || 1;
              }
              sanitizeEnemyPostureAndToppleStateV244(e0, nowMs, true);
              if (this.zone === 'DUNGEON' && isRealLivingCombatEnemyV244(e0)) {
                if (!preLivingBeatEnemies) preLivingBeatEnemies = [];
                preLivingBeatEnemies.push(e0);
              }
            }
          }

          clearDeadTargetLocksV244(this);

          var out = prevStep.apply(this, arguments);
          var postNowMs = Date.now();

          if (this.zone === 'DUNGEON' && preBeat > 0 && preLivingBeatEnemies) {
            var stillAliveFromBeatN = preLivingBeatEnemies.some(isRealLivingCombatEnemyV244);
            var postBeat = readWorldBeatNumberV244(this);
            if (stillAliveFromBeatN && postBeat > preBeat) {
              writeWorldBeatNumberV244(this, preBeat);
              if (Array.isArray(this.enemies)) {
                this.enemies = this.enemies.filter(function (en) {
                  return !en || preLivingBeatEnemies.indexOf(en) !== -1 || en.__v244BeatTag === preBeat;
                });
              }
            }
          }

          if (Array.isArray(this.enemies)) {
            var curB = (this.zone === 'DUNGEON') ? readWorldBeatNumberV244(this) : 0;
            for (var k = 0; k < this.enemies.length; k++) {
              var ek = this.enemies[k];
              if (!ek) continue;
              if (this.zone === 'DUNGEON' && ek.__v244BeatTag === undefined) {
                ek.__v244BeatTag = curB || 1;
              }
              sanitizeEnemyPostureAndToppleStateV244(ek, postNowMs, false);
            }
          }

          clearDeadTargetLocksV244(this);
          enforcePoliteCompanionNpcStandBackV244(this);
          syncUnifiedTriadAndOathSynergyV244(this);

          return out;
        };

        v244AlphaStep.__v244IsOutermostAlphaStep = true;
        v244AlphaStep.__v242IsOutermostStep = true;
        v244AlphaStep.__v240IsOutermostMasterStep = true;
        if (CWP.step) CWP.step = v244AlphaStep;
        else CWP.stepTick = v244AlphaStep;
      }
    }

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v244RenderHooked) {
      GWM.prototype.__v244RenderHooked = true;
      var prevRf = GWM.prototype.renderFrame;
      GWM.prototype.renderFrame = function () {
        var out = prevRf.apply(this, arguments);
        syncFullAllyNameplatesAndHideEdgeClippedV244();
        return out;
      };
    }
  }

  function installWindowCaptureButtonsV244() {
    if (typeof document === 'undefined' || root.__v244WindowClicksBound) return;
    root.__v244WindowClicksBound = true;

    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      if (t.closest('#pg-continue-btn')) {
        startRegionMatchedMusicNowV244();
        setTimeout(startRegionMatchedMusicNowV244, 95);
        return;
      }

      if (t.closest('#return-title-btn, #v240-tome-exit-menu-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        executeCombatSafeTomeReturnToTitleV244();
        return;
      }
    }, true);
  }

  function runAlphaV244Tick() {
    injectAlphaV244Styles();
    enforceAlpha100LaunchBadgesAndSwV244();
    installSteadyWalkingStaffPoseV244();
    installSanctumClericDualHealingWeaponFlexV244();
    installOutermostStepAndRenderHooksV244();
    var w = resolveWorld();
    installSynchronousFctInterceptorV244(w);
    prepopulateZeroLagArtisanSvgThumbnailsV244();
    enforceLinearHorizonMistAnd345mCullV244();
    syncUnifiedTriadAndOathSynergyV244(w);

    if (!w || !w.inCombat) {
      syncUnifiedGuildTallyAndChronicleUnlocksV244();
      hideRawDebugHudTextV244();
    }

    if (typeof document !== 'undefined') {
      var gd = document.getElementById('gear-drawer');
      if (gd && gd.classList.contains('open')) {
        scrubGearDrawerRescueTagAndFakeRaidTextV244(gd);
        if (!v244.gearUserClickedInspect) {
          gd.classList.remove('v244-insp-active');
          var insp = document.getElementById('gd-inspector-card');
          if (insp) insp.style.display = 'none';
        }
      }
    }
  }

  function bootAlphaV244() {
    installWindowCaptureButtonsV244();
    installCleanGearDrawerHooksV244();
    runAlphaV244Tick();

    setTimeout(runAlphaV244Tick, 480);
    setTimeout(runAlphaV244Tick, 950);
    setInterval(runAlphaV244Tick, 650);
  }

  root.LFGAlphaV244 = {
    version: 'Alpha-1.0.0-V247',
    state: v244,
    startRegionMatchedMusicNowV244: startRegionMatchedMusicNowV244,
    executeCombatSafeTomeReturnToTitleV244: executeCombatSafeTomeReturnToTitleV244,
    syncUnifiedGuildTallyAndChronicleUnlocksV244: syncUnifiedGuildTallyAndChronicleUnlocksV244,
    buildLightweightSvgDataUriV244: buildLightweightSvgDataUriV244
  };

  if (typeof document !== 'undefined') {
    /* Boot at 315ms strictly AFTER bootPolishV242 (210ms) and bootV243 (280ms) */
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () { setTimeout(bootAlphaV244, 315); });
    } else {
      setTimeout(bootAlphaV244, 315);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
