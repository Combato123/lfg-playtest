/* ============================================================================
 * LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 CONSOLIDATED HOTFIX (?v=253)
 * File: lfg_hotfix_v253.js (Loaded automatically after lfg_hotfix_v252.js)
 *
 * CRASH-SAFE ROLLOUT - ALL STEPS 1-4 OF 4 COMPLETE (?v=253):
 *
 * [STEP 1 - ?v=253a]:
 * 1. Complete 3D Fog Removal (scene.fog locked to null) & Balanced Lighting
 *    (stops v243 vs v245 HemisphereLight tug-of-war; rich emerald grass).
 * 2. True 60 FPS Default Unlock (frameIntervalMs = 0 by default; manual 30/45/60
 *    selector preserved in Tome & Settings).
 * 3. Zero-Flash NPC Talk Prompt & Courtyard Nameplate Anti-Overlap.
 * 4. Post-Inventory / Modal Close Freeze Guard (TouchMe Discord Bug Fix).
 *
 * [STEP 2 - ?v=253b ACTION-COMBAT MECHANICS, HERO IDENTITY & CHOIR BELL DOCK]:
 * 5. Unmistakable Hero Identity & Tactical Companion Spacing / Fade:
 *    - Personal Class-Colored 3D Floor Presence Crest + Cardinal Ticks under
 *      YOUR hero only (Magus Sapphire-Violet, Vanguard Gold-Azure, Skirmisher
 *      Emerald-Gold, Cleric Golden-Ivory -- strictly zero friendly red).
 *    - AI Companion Combat De-Clutter: 2.75m+ flank spacing so teammates stop
 *      dogpiling on top of your character, automatic 50% mesh translucency
 *      when an AI teammate steps within 2.65m of you in combat, and hiding
 *      100% HP ally overhead bars unless hurt (<85% HP) or playing Cleric.
 * 6. Real 3D Ability Projectiles, Arcane/Solar Pillars & Ranged Staff Casts:
 *    - Pooled zero-leak 3D traveling elemental bolts (25 m/s), twin finisher
 *      blasts, 3.8m vertical impact pillars, and Sanctuary golden heal beams.
 *    - Expressive 0.44s-0.70s staff cast & thrust animations for Arcane Magus
 *      & Sanctum Cleric (fixing invisible ranged casts).
 * 7. Weighty Action-Combat Loop (Combo Finisher, Weave, Hitstop & Dodge Crit):
 *    - 3rd-Hit Basic Combo Finisher: +35% Finisher Surge, +12 Resource, +15
 *      Posture Break (0.0 enemy dmg on Cleric -> +6% Party Sanctuary Mend!).
 *    - Crisp 0.85s Golden Weave Window (+15% Skill Power & +5 Resource refund).
 *    - Tactile Hit Impact: 60ms monster micro-hitstop, 140ms white-gold enemy
 *      hit-flash, and 0.35m non-boss physical knockback.
 *    - Dodge-Roll Telegraph Evade: Dodging near an enemy red telegraph grants
 *      +15 Resource & primes EVADE CRIT (next attack/skill = Guaranteed 1.5x!).
 * 8. Bottom-Right "Choir Bell Triad" + "Choir Zeal" Action Cluster:
 *    - Restores the interactive Choir Bell button (0/3 -> 1/3 -> 2/3 -> 3/3
 *      RING CHOIR BELL! [X]) right beside the Choir Zeal (+15% Squad Power)
 *      pill in the bottom-right combat cluster (clear of [Map] & [Health]).
 *
 * [STEP 3 - ?v=253c 1-TAP GEAR EQUIP, CLOTH NOUNS, LV.5 ULTS & INPUT/MUSIC]:
 * 9. Authoritative 1-Tap Gear Equip & Live UI Refresh (Blue & Purple Drops!):
 *    - Fixes the live DOM stale-slot bug where equipping Blue or Purple drops
 *      mutated SaveStore in memory without re-rendering #gd-equipped-slots,
 *      #gd-bag-list, #gd-set-count, or #gd-inspector-card.
 *    - Normalizes off-schema slot aliases (LEGS/PANTS -> BREECHES, BOOTS/FEET
 *      -> SHOES, HELM -> HEAD, PAULDRONS -> SHOULDERS, ROBE/ARMOR -> CHEST),
 *      unlocks Purple/Epic & Blue/Rare swaps cleanly, and hot-swaps 3D armor
 *      and weapon meshes immediately.
 * 10. Class-Authentic Cloth Armor Nouns & Duplicate Bracket Prefix Scrub:
 *    - Renames heavy-plate "Greaves / Cuirass / Sabatons / Pauldrons / Helm"
 *      on cloth Arcane Magus & Sanctum Cleric pieces into authentic cloth
 *      nouns (Trousers / Leggings, Robes / Vestments, Boots / Sandals,
 *      Mantle, Hood / Circlet) and updates slot pill labels to LEGS & BOOTS.
 *    - Strips duplicate bracketed prefixes ([BREECHES], [SHOES], [HEAD], etc.)
 *      when an item card already displays its slot pill.
 * 11. Hero Lv. 5 Ultimate Auto-Unlock & Bar Slotting (Fixes Lv. 6 Gate!):
 *    - Enforces Ultimate #1 unlock at Hero Lv. 5 across all 4 classes and 8
 *      weapons, auto-unlocking and slotting Bar 1 / Bar 2 Ultimate [R] for
 *      any Lv. 5+ hero immediately (and fixing any leftover "Lv. 6" labels).
 * 12. Instant First-Input Music Start & PS5 / Xbox Controller Wake Toast:
 *    - Starts passive exploration music on the very first click, tap, keydown,
 *      or controller button press without waiting for multiple menu clicks.
 *    - Polls navigator.getGamepads() and gamepadconnected to auto-wake PS5
 *      DualSense / Xbox controllers with a crisp Controller Connected toast.
 *
 * [STEP 4 - ?v=253 PWA SERVICE WORKER, MANIFEST & RELEASE SYNC]:
 * 13. Coordinated PWA Cache & Service Worker Invalidation (?v=253):
 *    - Upgrades Service Worker registration to ./lfg_sw.js?v=253
 *      (lfg-six-lands-pwa-v253), superseding v252's register wrapper while
 *      preserving 100% of localStorage & LFG2Z cloud cross-save progress.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_HOTFIX_V253_APPLIED__) return;
  root.__LFG_HOTFIX_V253_APPLIED__ = true;

  var v253 = {
    stepVersion: '253-final',
    sw253Registered: false,
    default60Migrated: false,
    userExplicitlyPickedFps: false,
    lastDrawerOpenSig: '',
    lastNpcDeclutterMs: 0,
    /* Step 2 Combat, Identity, 3D VFX Pool & Choir Bell State */
    heroCrestGrp: null,
    heroCrestScene: null,
    heroCrestOuterMat: null,
    heroCrestInnerMat: null,
    heroCrestTicks: null,
    vfxGroup: null,
    vfxScene: null,
    boltPool: [],
    pillarPool: [],
    beamPool: [],
    flashedMaterials: [],
    choirCharges: 0,
    choirChargeExpireMs: 0,
    lastChoirChargeGainMs: 0,
    choirZealUntilMs: 0,
    evadeCritUntilMs: 0,
    lastEvadeRewardMs: 0,
    lastElaraZealPulseMs: 0,
    lastChoirDockSig: '',
    /* Step 3 Gear Live-Sync, Lv.5 Ultimate, First-Input Music & Controller State */
    lastEquippedDomSig: '',
    lastBagDomSig: '',
    lv5UltSyncedKey: '',
    firstMusicKicked: false,
    announcedGamepads: {},
    activeGamepadConnected: false,
    lastGamepadWakeKickMs: 0
  };

  var CLASS_IDENTITY_COLORS_V253 = {
    ironclad_vanguard: { primary: 0xfacc15, secondary: 0x38bdf8, css: '#facc15', finisherLbl: 'Bastion Anvil Slam' },
    sanctum_cleric:    { primary: 0xfef08a, secondary: 0x4ade80, css: '#4ade80', finisherLbl: 'Sanctuary Choir Miracle' },
    arcane_magus:      { primary: 0x38bdf8, secondary: 0xa855f7, css: '#38bdf8', finisherLbl: 'Astral Star-Nova' },
    shadow_skirmisher: { primary: 0x10b981, secondary: 0xfde047, css: '#34d399', finisherLbl: 'Outrider Cross-Rend' }
  };

  var CANON_CLOTH_NOUNS_V253 = {
    arcane_magus: {
      HEAD: 'Hood',
      SHOULDERS: 'Mantle',
      CHEST: 'Robes',
      BREECHES: 'Trousers',
      SHOES: 'Boots'
    },
    sanctum_cleric: {
      HEAD: 'Circlet',
      SHOULDERS: 'Mantle',
      CHEST: 'Vestments',
      BREECHES: 'Leggings',
      SHOES: 'Sandals'
    },
    shadow_skirmisher: {
      HEAD: 'Hood',
      SHOULDERS: 'Spaulders',
      CHEST: 'Brigandine',
      BREECHES: 'Breeches',
      SHOES: 'Boots'
    },
    ironclad_vanguard: {
      HEAD: 'Greathelm',
      SHOULDERS: 'Pauldrons',
      CHEST: 'Cuirass',
      BREECHES: 'Greaves',
      SHOES: 'Sabatons'
    }
  };

  var FRIENDLY_SLOT_PILL_LABELS_V253 = {
    WEAPON: 'WEAPON',
    HEAD: 'HEAD',
    SHOULDERS: 'SHOULDERS',
    CHEST: 'CHEST',
    BREECHES: 'LEGS',
    SHOES: 'BOOTS'
  };

  function escHtmlV253(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function resolveWorld() {
    return (root.LFGAlphaV245 && root.LFGAlphaV245.state && root.LFGAlphaV245.state.capturedRenderCoord && root.LFGAlphaV245.state.capturedRenderCoord.world) ||
      (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.world) ||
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

  function resolveRenderCoord() {
    var A245 = root.LFGAlphaV245 && root.LFGAlphaV245.state;
    var A244 = root.LFGAlphaV244 && root.LFGAlphaV244.state;
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    var wm = resolveWorldMgr();
    return (A245 && A245.capturedRenderCoord) ||
      (A244 && A244.capturedRenderCoord) ||
      (P1 && P1.renderCoord) ||
      (wm && wm.renderCoord) ||
      null;
  }

  function isPregameMenuOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  function showCombatToastV253(msg) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  function getGroundYAtV253(w, x, z) {
    var OW = root.LFGOpenWorld;
    if (w && w.zone === 'CAMP' && OW && typeof OW.getWalkableSurfaceHeight === 'function') {
      return OW.getWalkableSurfaceHeight(w.currentRegionId || 'REG_01_ASHENHOLD_BASIN', x || 0, z || 0);
    }
    return 0;
  }

  /* ==========================================================================
   * 1. COMPLETE 3D FOG REMOVAL & LIGHTING / GRASS COLOR STABILIZATION (STEP 1)
   * ========================================================================== */
  function lockSceneFogOffAndStabilizeLightingV253(scene) {
    if (!scene || typeof scene !== 'object') return;

    if (!scene.__v253FogRemoved) {
      scene.__v253FogRemoved = true;
      var hadFog = !!scene.fog;
      try {
        scene.fog = null;
        Object.defineProperty(scene, 'fog', {
          configurable: true,
          enumerable: true,
          get: function () { return null; },
          set: function () { /* Fog intentionally disabled in ?v=253 for zero lag & crisp horizon */ }
        });
      } catch (_) {
        scene.fog = null;
      }

      if (hadFog && typeof scene.traverse === 'function') {
        scene.traverse(function (node) {
          if (!node || !node.material) return;
          var mats = Array.isArray(node.material) ? node.material : [node.material];
          for (var i = 0; i < mats.length; i++) {
            var m = mats[i];
            if (m && m.fog) {
              m.fog = false;
              m.needsUpdate = true;
            }
          }
        });
      }
    }

    var w = resolveWorld();
    if (!w || w.zone === 'CAMP' || w.zone === 'HOME') {
      var OW = root.LFGOpenWorld;
      var regId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
      var spec = OW && OW.REGION_SPECS && OW.REGION_SPECS[regId];
      if (spec) {
        spec.fogDensity = 0;
        if (regId === 'REG_01_ASHENHOLD_BASIN' && spec.pal) {
          spec.pal.lowGrass = [22, 94, 32];
          spec.pal.highGrass = [38, 122, 45];
          spec.pal.cliffRock = [48, 46, 42];
        }
      }

      if (Array.isArray(scene.children)) {
        for (var li = 0; li < scene.children.length; li++) {
          var ch = scene.children[li];
          if (!ch) continue;
          if (ch.isHemisphereLight) {
            if (Math.abs((Number(ch.intensity) || 0) - 0.96) > 0.08) {
              ch.intensity = 0.96;
            }
          } else if (ch.isAmbientLight && ch.name === 'LFG_V248_SoftColorBounceLight') {
            if ((Number(ch.intensity) || 0) > 0.28) {
              ch.intensity = 0.26;
            }
          } else if (ch.isDirectionalLight && ch.name === 'LFG_V248_CameraCharacterFillLight') {
            if ((Number(ch.intensity) || 0) > 0.64) {
              ch.intensity = 0.60;
            }
          }
        }
      }
    }

    var wm = resolveWorldMgr();
    if (wm && wm.renderer && typeof wm.renderer.toneMappingExposure === 'number') {
      if (wm.renderer.toneMappingExposure > 1.08 || wm.renderer.toneMappingExposure < 0.98) {
        wm.renderer.toneMappingExposure = 1.04;
      }
    }
  }

  /* ==========================================================================
   * 2. TRUE 60 FPS DEFAULT UNLOCK (STEP 1)
   * ========================================================================== */
  function ensure60FpsDefaultUnlockedV253() {
    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    var perf = LF && LF.perfState;
    if (!perf) return;

    if (typeof document !== 'undefined' && !document.__v253FpsClickTracked) {
      document.__v253FpsClickTracked = true;
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        var btn = t && t.closest && t.closest('[data-v241fps]');
        if (btn) {
          v253.userExplicitlyPickedFps = true;
          var chosen = Number(btn.getAttribute('data-v241fps')) || 60;
          try {
            localStorage.setItem('lfg_v253_user_fps_explicit', String(chosen));
          } catch (_) {}
        }
      }, true);
    }

    if (v253.default60Migrated) return;

    var explicitSaved = 0;
    if (typeof localStorage !== 'undefined') {
      try {
        explicitSaved = Number(localStorage.getItem('lfg_v253_user_fps_explicit')) || 0;
      } catch (_) {}
    }

    var targetFps = (explicitSaved === 30 || explicitSaved === 45 || explicitSaved === 60) ? explicitSaved : 60;
    v253.default60Migrated = true;

    perf.fpsCap = targetFps;
    perf.frameIntervalMs = targetFps >= 60 ? 0 : (targetFps === 45 ? 21.2 : 32.2);
    if (perf.lightingMode !== 'HIGH') {
      perf.lightingMode = 'SMOOTH';
    }

    var ss = resolveSaveStore();
    if (ss && ss.profile) {
      if (!ss.profile.settings) ss.profile.settings = {};
      ss.profile.settings.v241FpsCap = targetFps;
    }
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('lfg_v241_perf_prefs', JSON.stringify({
          v241FpsCap: targetFps,
          v241LightingMode: perf.lightingMode || 'SMOOTH'
        }));
      } catch (_) {}
    }

    if (LF && typeof LF.setFpsAndLightingProfileV241 === 'function') {
      try {
        LF.setFpsAndLightingProfileV241(targetFps, perf.lightingMode || 'SMOOTH', false);
      } catch (_) {}
    }

    if (typeof document !== 'undefined') {
      var fpsBtns = document.querySelectorAll('[data-v241fps]');
      for (var i = 0; i < fpsBtns.length; i++) {
        var val = Number(fpsBtns[i].getAttribute('data-v241fps'));
        fpsBtns[i].classList.toggle('primary', val === targetFps);
      }
    }
  }

  /* ==========================================================================
   * 3. ZERO-FLASH NPC TALK PROMPT, COURTYARD DE-CLUTTER & FREEZE GUARD (STEP 1)
   * ========================================================================== */
  function installZeroFlashNpcContextPillGuardV253() {
    if (typeof document === 'undefined') return;
    var ctxPill = document.getElementById('context-action-pill');
    if (!ctxPill || ctxPill.__v253NpcFlashGuarded) return;
    ctxPill.__v253NpcFlashGuarded = true;

    var prevDesc = Object.getOwnPropertyDescriptor(ctxPill, 'textContent') ||
      Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
    if (!prevDesc || !prevDesc.get || !prevDesc.set) return;

    try {
      Object.defineProperty(ctxPill, 'textContent', {
        configurable: true,
        get: function () {
          return prevDesc.get.call(this);
        },
        set: function (val) {
          var incoming = String(val === undefined || val === null ? '' : val);
          if (/^Quest Active:\s*Go\s+/i.test(incoming)) {
            var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
            var nearNpc = QN && QN.nearNpc;
            if (nearNpc) {
              var ss = resolveSaveStore();
              var qi = (root.LFGQuestsNpcs.getNpcQuestInteraction && ss)
                ? root.LFGQuestsNpcs.getNpcQuestInteraction(nearNpc, ss)
                : null;
              var pfx = (qi && qi.state === 'TURN_IN')
                ? 'Complete Quest: '
                : ((qi && qi.state === 'OFFER') ? 'Quest: Talk to ' : 'Talk to ');
              incoming = pfx + nearNpc.name + ' [F]';
            } else {
              return;
            }
          }
          if (prevDesc.get.call(this) !== incoming) {
            prevDesc.set.call(this, incoming);
          }
        }
      });
    } catch (_) {}
  }

  function declutterOverlappingCourtyardNpcTagsV253() {
    if (typeof document === 'undefined' || isPregameMenuOpen()) return;
    var now = Date.now();
    if (now - v253.lastNpcDeclutterMs < 90) return;
    v253.lastNpcDeclutterMs = now;

    var layer = document.getElementById('v090-npc-overhead-layer');
    if (!layer || !layer.children || layer.children.length === 0) return;

    var w = resolveWorld();
    if (!w || w.zone !== 'CAMP') return;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
    var liveNpcs = (QN && Array.isArray(QN.liveNpcs)) ? QN.liveNpcs : [];
    var nearId = (QN && QN.nearNpc && QN.nearNpc.npcId) || '';

    var vis = [];
    for (var i = 0; i < layer.children.length; i++) {
      var tag = layer.children[i];
      if (!tag || tag.style.display === 'none') continue;
      var nid = tag.dataset.npcid || '';
      var dist = 99;
      for (var j = 0; j < liveNpcs.length; j++) {
        var ln = liveNpcs[j];
        if (ln && ln.def && ln.def.npcId === nid && ln.entity && lh) {
          dist = Math.hypot((lh.x || 0) - (ln.entity.x || 0), (lh.z || 0) - (ln.entity.z || 0));
          break;
        }
      }
      var tf = tag.style.transform || '';
      var m = tf.match(/translate3d\(\s*([-\d.]+)px,\s*([-\d.]+)px/);
      var sx = m ? parseFloat(m[1]) : -999;
      var sy = m ? parseFloat(m[2]) : -999;
      vis.push({ el: tag, nid: nid, dist: dist, sx: sx, sy: sy, isNear: nid === nearId });
    }

    vis.sort(function (a, b) {
      if (a.isNear !== b.isNear) return a.isNear ? -1 : 1;
      return a.dist - b.dist;
    });

    var placedBoxes = [];
    for (var k = 0; k < vis.length; k++) {
      var item = vis[k];
      var el = item.el;

      if (!item.isNear && item.dist > 18.5 && k > 0) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
        continue;
      }

      var overlapsCloser = false;
      for (var p = 0; p < placedBoxes.length; p++) {
        var prev = placedBoxes[p];
        if (Math.abs(item.sx - prev.sx) < 148 && Math.abs(item.sy - prev.sy) < 62) {
          overlapsCloser = true;
          break;
        }
      }

      if (overlapsCloser && !item.isNear) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        el.style.opacity = item.dist > 13.0 && !item.isNear ? '0.72' : '1';
        el.style.pointerEvents = 'auto';
        el.style.zIndex = String(20 - k);
        if (el.children && el.children.length >= 2) {
          var lastChild = el.children[el.children.length - 1];
          if (lastChild && !/MAIN QUEST|SIDE QUEST|QUEST COMPLETE/i.test(lastChild.textContent || '')) {
            var showSub = item.isNear || item.dist <= 8.5;
            lastChild.style.display = showSub ? '' : 'none';
          }
        }
        placedBoxes.push({ sx: item.sx, sy: item.sy });
      }
    }
  }

  function checkAndReleasePostDrawerFreezeV253() {
    if (typeof document === 'undefined') return;
    var gd = document.getElementById('gear-drawer');
    var dr = document.getElementById('hud-menu-drawer');
    var activeModal = document.querySelector('.modal-backdrop.active');

    var gdOpen = !!(gd && gd.classList.contains('open'));
    var drOpen = !!(dr && dr.classList.contains('open'));
    var modOpen = !!activeModal;
    var sig = (gdOpen ? '1' : '0') + (drOpen ? '1' : '0') + (modOpen ? '1' : '0');

    if (sig === v253.lastDrawerOpenSig) return;
    var wasAnyOpen = v253.lastDrawerOpenSig.indexOf('1') >= 0;
    var nowAllClosed = (sig === '000');
    v253.lastDrawerOpenSig = sig;

    if (wasAnyOpen && nowAllClosed && !isPregameMenuOpen()) {
      if (document.activeElement && document.activeElement !== document.body && typeof document.activeElement.blur === 'function') {
        try { document.activeElement.blur(); } catch (_) {}
      }
      var w = resolveWorld();
      if (w) {
        w.pausedByStartMenu = false;
        w.armedSkillId = null;
        var lh = w.getLocalHero ? w.getLocalHero() : null;
        if (lh) {
          if (lh.actionState && (!Number.isFinite(lh.actionState.timer) || lh.actionState.timer <= 0)) {
            lh.actionState = null;
          }
          if (lh.pendingCast && (!Number.isFinite(lh.pendingCast.remaining) || lh.pendingCast.remaining <= 0)) {
            lh.pendingCast = null;
          }
          if (!Number.isFinite(lh.x) || !Number.isFinite(lh.z)) {
            lh.x = 0; lh.z = 6.8;
            lh.prevX = 0; lh.prevZ = 6.8;
          }
        }
      }
      var A245 = root.LFGAlphaV245;
      if (A245 && typeof A245.flushOrphanedJoystickAndPanPointersV250 === 'function') {
        try { A245.flushOrphanedJoystickAndPanPointersV250(false); } catch (_) {}
      }
    }
  }

  /* ==========================================================================
   * 4. STEP 2A: PERSONAL HERO IDENTITY CREST & AI COMPANION SPACING / FADE
   * ========================================================================== */
  function setCompanionMeshOpacityV253(rig, targetOp) {
    if (!rig || typeof rig.traverse !== 'function') return;
    var prevOp = rig.userData && rig.userData.__v253CompOpacity;
    if (prevOp !== undefined && Math.abs(prevOp - targetOp) < 0.04) return;
    if (!rig.userData) rig.userData = {};
    rig.userData.__v253CompOpacity = targetOp;

    rig.traverse(function (n) {
      if (!n || !(n.isMesh || n.isSkinnedMesh) || !n.material) return;
      if (n.userData && n.userData.__lfgIgnoreBounds) return;
      if (!n.__v253MatClonedForFade) {
        n.__v253MatClonedForFade = true;
        if (Array.isArray(n.material)) {
          n.material = n.material.map(function (m) {
            if (!m || typeof m.clone !== 'function') return m;
            var cm = m.clone();
            cm.__v253BaseTransparent = !!m.transparent;
            cm.__v253BaseOpacity = (typeof m.opacity === 'number') ? m.opacity : 1.0;
            return cm;
          });
        } else if (typeof n.material.clone === 'function') {
          var single = n.material.clone();
          single.__v253BaseTransparent = !!n.material.transparent;
          single.__v253BaseOpacity = (typeof n.material.opacity === 'number') ? n.material.opacity : 1.0;
          n.material = single;
        }
      }
      var mats = Array.isArray(n.material) ? n.material : [n.material];
      for (var i = 0; i < mats.length; i++) {
        var m = mats[i];
        if (!m) continue;
        var baseOp = (typeof m.__v253BaseOpacity === 'number') ? m.__v253BaseOpacity : 1.0;
        if (targetOp < 0.96) {
          m.transparent = true;
          m.opacity = baseOp * targetOp;
          m.depthWrite = targetOp > 0.72;
        } else {
          m.transparent = !!m.__v253BaseTransparent;
          m.opacity = baseOp;
          m.depthWrite = true;
        }
      }
    });
  }

  function syncLocalHeroPresenceCrestAndCompanionFadeV253(scene, world, dt) {
    var T = root.THREE;
    if (!T || !scene || !world || isPregameMenuOpen()) {
      if (v253.heroCrestGrp) v253.heroCrestGrp.visible = false;
      return;
    }

    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh || lh.hp <= 0) {
      if (v253.heroCrestGrp) v253.heroCrestGrp.visible = false;
      return;
    }

    if (!v253.heroCrestGrp || v253.heroCrestScene !== scene) {
      var grp = new T.Group();
      grp.name = 'LFG_V253_LocalHeroPresenceCrest';

      var darkBack = new T.Mesh(
        new T.RingGeometry(0.46, 0.86, 32),
        new T.MeshBasicMaterial({ color: 0x05040c, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false })
      );
      darkBack.rotation.x = -Math.PI * 0.5;
      darkBack.geometry.userData = { lfgShared: true };
      darkBack.material.userData = { lfgShared: true };

      var outerMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.92, side: T.DoubleSide, depthWrite: false });
      outerMat.userData = { lfgShared: true };
      var outerRing = new T.Mesh(new T.RingGeometry(0.71, 0.82, 32), outerMat);
      outerRing.rotation.x = -Math.PI * 0.5;
      outerRing.geometry.userData = { lfgShared: true };

      var innerMat = new T.MeshBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.72, side: T.DoubleSide, depthWrite: false });
      innerMat.userData = { lfgShared: true };
      var innerRing = new T.Mesh(new T.RingGeometry(0.49, 0.55, 28), innerMat);
      innerRing.rotation.x = -Math.PI * 0.5;
      innerRing.geometry.userData = { lfgShared: true };

      var ticksGrp = new T.Group();
      var fwdCone = new T.Mesh(new T.ConeGeometry(0.14, 0.28, 4), outerMat);
      fwdCone.rotation.x = Math.PI * 0.5;
      fwdCone.position.set(0, 0.02, 0.92);
      fwdCone.geometry.userData = { lfgShared: true };
      ticksGrp.add(fwdCone);

      for (var ti = 1; ti <= 3; ti++) {
        var ang = (ti * Math.PI) * 0.5;
        var tick = new T.Mesh(new T.RingGeometry(0.03, 0.08, 4), innerMat);
        tick.rotation.x = -Math.PI * 0.5;
        tick.position.set(Math.sin(ang) * 0.77, 0.015, Math.cos(ang) * 0.77);
        tick.geometry.userData = { lfgShared: true };
        ticksGrp.add(tick);
      }

      grp.add(darkBack, outerRing, innerRing, ticksGrp);
      grp.traverse(function (n) {
        if (n && n.isMesh) n.renderOrder = 17;
      });
      scene.add(grp);
      v253.heroCrestGrp = grp;
      v253.heroCrestScene = scene;
      v253.heroCrestOuterMat = outerMat;
      v253.heroCrestInnerMat = innerMat;
      v253.heroCrestTicks = ticksGrp;
    }

    var cid = lh.classId || 'ironclad_vanguard';
    var pal = CLASS_IDENTITY_COLORS_V253[cid] || CLASS_IDENTITY_COLORS_V253.ironclad_vanguard;
    var hx = Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0);
    var hz = Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0);
    var gy = getGroundYAtV253(world, hx, hz);
    var pulse = world.inCombat ? (1.0 + Math.sin(Date.now() * 0.008) * 0.06) : 0.94;

    v253.heroCrestGrp.visible = !lh.activeMountId;
    v253.heroCrestGrp.position.set(hx, gy + 0.055, hz);
    v253.heroCrestGrp.scale.set(pulse, 1, pulse);
    if (v253.heroCrestTicks) {
      v253.heroCrestTicks.rotation.y = Number.isFinite(lh.yaw) ? lh.yaw : 0;
    }
    if (v253.heroCrestOuterMat) {
      v253.heroCrestOuterMat.color.setHex(pal.primary);
      v253.heroCrestOuterMat.opacity = world.inCombat ? 0.95 : 0.62;
    }
    if (v253.heroCrestInnerMat) {
      v253.heroCrestInnerMat.color.setHex(Date.now() < v253.evadeCritUntilMs ? 0xfde047 : pal.secondary);
      v253.heroCrestInnerMat.opacity = world.inCombat ? 0.80 : 0.44;
    }

    var rc = resolveRenderCoord();
    if (rc && rc.heroMeshes && Array.isArray(world.party)) {
      for (var pi = 0; pi < world.party.length; pi++) {
        var pm = world.party[pi];
        if (!pm || pm.isLocal) continue;
        var rig = rc.heroMeshes.get ? rc.heroMeshes.get(pm.id) : null;
        if (!rig) continue;
        if (world.inCombat && pm.hp > 0) {
          var dComp = Math.hypot((Number(pm.x) || 0) - hx, (Number(pm.z) || 0) - hz);
          var wantOp = dComp < 2.65 ? Math.max(0.45, 0.45 + (dComp / 2.65) * 0.40) : 0.92;
          setCompanionMeshOpacityV253(rig, wantOp);
        } else {
          setCompanionMeshOpacityV253(rig, 1.0);
        }
      }
    }

    if (typeof document !== 'undefined' && world.inCombat && cid !== 'sanctum_cleric' && Array.isArray(world.party)) {
      var ohLayers = [
        document.getElementById('ally-overhead-layer'),
        document.getElementById('v100-ally-emblem-oh-layer')
      ];
      for (var li = 0; li < ohLayers.length; li++) {
        var lyr = ohLayers[li];
        if (!lyr || !lyr.children) continue;
        for (var ci = 0; ci < lyr.children.length; ci++) {
          var pill = lyr.children[ci];
          if (!pill || pill.style.display === 'none') continue;
          var txt = pill.textContent || '';
          var hideHealthy = false;
          for (var mi = 0; mi < world.party.length; mi++) {
            var ally = world.party[mi];
            if (!ally || ally.isLocal) continue;
            if (ally.name && txt.indexOf(ally.name) >= 0) {
              var hpRatio = (Number(ally.hp) || 0) / Math.max(1, Number(ally.maxHp) || 1);
              if (hpRatio >= 0.85 && world.healFocusAllyId !== ally.id) {
                hideHealthy = true;
              }
              break;
            }
          }
          if (hideHealthy) {
            pill.style.opacity = '0';
          } else if (pill.style.opacity === '0') {
            pill.style.opacity = '';
          }
        }
      }
    }
  }

  function stepTacticalCompanionCombatSpreadV253(world, stepDt) {
    if (!world || !world.inCombat || world.pausedByStartMenu || !Array.isArray(world.party)) return;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh || lh.hp <= 0) return;

    var OW = root.LFGOpenWorld;
    var regId = world.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    for (var i = 0; i < world.party.length; i++) {
      var m = world.party[i];
      if (!m || m.isLocal || m.hp <= 0) continue;

      if (m.classId === 'sanctum_cleric' && m.actionState && (m.actionState.timer || 0) > 0.08) {
        var nowMs = Date.now();
        if (nowMs - v253.lastElaraZealPulseMs > 7500) {
          v253.lastElaraZealPulseMs = nowMs;
          activateChoirZealSquadBuffV253(world, 5500, false);
        }
      }

      var dx = (Number(m.x) || 0) - (Number(lh.x) || 0);
      var dz = (Number(m.z) || 0) - (Number(lh.z) || 0);
      var d = Math.hypot(dx, dz);
      var minKeepOut = (m.classId === 'ironclad_vanguard') ? 2.25 : 2.75;
      if (d < minKeepOut) {
        var pushAng = d > 0.05 ? Math.atan2(dx, dz) : ((Number(lh.yaw) || 0) + (i % 2 === 0 ? 1.85 : -1.85));
        var pushStep = Math.min(minKeepOut - d, 4.4 * stepDt);
        var nx = (Number(m.x) || 0) + Math.sin(pushAng) * pushStep;
        var nz = (Number(m.z) || 0) + Math.cos(pushAng) * pushStep;
        if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
          var col = OW.resolveOpenWorldColliders(regId, nx, nz, 0.44);
          nx = col.x; nz = col.z;
        } else if (world.zone === 'DUNGEON') {
          nx = Math.max(-6.8, Math.min(6.8, nx));
          nz = Math.max(-9.4, Math.min(7.8, nz));
        }
        m.prevX = m.x; m.prevZ = m.z;
        m.x = nx; m.z = nz;
      }
    }
  }

  /* ==========================================================================
   * 5. STEP 2B: POOLED 3D SPELL PROJECTILES, VERTICAL PILLARS, BEAMS & HIT FLASH
   * ========================================================================== */
  function ensure3dSpellVfxPoolV253(scene) {
    var T = root.THREE;
    if (!T || !scene) return null;
    if (v253.vfxGroup && v253.vfxScene === scene) return v253.vfxGroup;

    var grp = new T.Group();
    grp.name = 'LFG_V253_3DSpellPool';
    scene.add(grp);
    v253.vfxGroup = grp;
    v253.vfxScene = scene;
    v253.boltPool = [];
    v253.pillarPool = [];
    v253.beamPool = [];

    var orbGeo = new T.SphereGeometry(0.24, 10, 8);
    var tailGeo = new T.ConeGeometry(0.20, 1.05, 8);
    tailGeo.rotateX(-Math.PI * 0.5);
    tailGeo.translate(0, 0, -0.52);
    orbGeo.userData = { lfgShared: true };
    tailGeo.userData = { lfgShared: true };

    for (var bi = 0; bi < 8; bi++) {
      var bHolder = new T.Group();
      var coreMat = new T.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.96, depthWrite: false });
      var tailMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.84, blending: T.AdditiveBlending, depthWrite: false });
      coreMat.userData = { lfgShared: true };
      tailMat.userData = { lfgShared: true };
      var coreM = new T.Mesh(orbGeo, coreMat);
      var tailM = new T.Mesh(tailGeo, tailMat);
      bHolder.add(coreM, tailM);
      bHolder.visible = false;
      grp.add(bHolder);
      v253.boltPool.push({
        grp: bHolder, coreMat: coreMat, tailMat: tailMat,
        life: 0, maxLife: 0.35,
        sx: 0, sy: 0, sz: 0, tx: 0, ty: 0, tz: 0,
        targetEnemy: null, spawnPillarOnHit: false, pillarColor: 0x38bdf8, pillarRadius: 1.4
      });
    }

    var cylOuterGeo = new T.CylinderGeometry(0.75, 0.95, 3.8, 16, 1, true);
    cylOuterGeo.translate(0, 1.9, 0);
    var cylCoreGeo = new T.CylinderGeometry(0.28, 0.36, 4.1, 12, 1, true);
    cylCoreGeo.translate(0, 2.05, 0);
    var ringGeo = new T.RingGeometry(0.55, 1.02, 24);
    ringGeo.rotateX(-Math.PI * 0.5);
    cylOuterGeo.userData = { lfgShared: true };
    cylCoreGeo.userData = { lfgShared: true };
    ringGeo.userData = { lfgShared: true };

    for (var pi = 0; pi < 6; pi++) {
      var pHolder = new T.Group();
      var outMat = new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.72, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
      var inMat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
      var rngMat = new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.90, side: T.DoubleSide, depthWrite: false });
      outMat.userData = { lfgShared: true };
      inMat.userData = { lfgShared: true };
      rngMat.userData = { lfgShared: true };
      var mOut = new T.Mesh(cylOuterGeo, outMat);
      var mIn = new T.Mesh(cylCoreGeo, inMat);
      var mRng = new T.Mesh(ringGeo, rngMat);
      mRng.position.y = 0.08;
      pHolder.add(mOut, mIn, mRng);
      pHolder.visible = false;
      grp.add(pHolder);
      v253.pillarPool.push({
        grp: pHolder, outMat: outMat, inMat: inMat, rngMat: rngMat, mRng: mRng, mOut: mOut, mIn: mIn,
        life: 0, maxLife: 0.52, baseRad: 1.0
      });
    }

    var beamGeo = new T.CylinderGeometry(0.09, 0.09, 1.0, 8, 1, true);
    beamGeo.rotateX(Math.PI * 0.5);
    beamGeo.translate(0, 0, 0.5);
    beamGeo.userData = { lfgShared: true };

    for (var ti = 0; ti < 4; ti++) {
      var bmMat = new T.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.88, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false });
      bmMat.userData = { lfgShared: true };
      var bmMesh = new T.Mesh(beamGeo, bmMat);
      bmMesh.visible = false;
      grp.add(bmMesh);
      v253.beamPool.push({ mesh: bmMesh, mat: bmMat, life: 0, maxLife: 0.40 });
    }

    return grp;
  }

  function spawn3dImpactPillarV253(w, x, z, mainHex, coreHex, radiusScale, durSec) {
    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v253.vfxScene;
    if (!ensure3dSpellVfxPoolV253(sc)) return;

    var slot = null;
    for (var i = 0; i < v253.pillarPool.length; i++) {
      if (v253.pillarPool[i].life <= 0) { slot = v253.pillarPool[i]; break; }
    }
    if (!slot) slot = v253.pillarPool[0];

    var gy = getGroundYAtV253(w, x, z);
    var rSc = Math.max(0.65, Math.min(3.4, Number(radiusScale) || 1.25));
    slot.maxLife = durSec || 0.52;
    slot.life = slot.maxLife;
    slot.baseRad = rSc;
    slot.outMat.color.setHex(mainHex || 0x38bdf8);
    slot.inMat.color.setHex(coreHex || 0xfef08a);
    slot.rngMat.color.setHex(mainHex || 0xfacc15);
    slot.grp.position.set(x || 0, gy, z || 0);
    slot.mOut.scale.set(rSc * 0.72, 1.0, rSc * 0.72);
    slot.mIn.scale.set(rSc * 0.55, 1.05, rSc * 0.55);
    slot.mRng.scale.set(rSc * 0.7, rSc * 0.7, 1);
    slot.grp.visible = true;
  }

  function spawn3dTravelingSpellBoltV253(w, hero, targetUnit, mainHex, coreHex, scaleMul, withImpactPillar, lateralOffset) {
    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v253.vfxScene;
    if (!hero || !targetUnit || !ensure3dSpellVfxPoolV253(sc)) return;

    var slot = null;
    for (var i = 0; i < v253.boltPool.length; i++) {
      if (v253.boltPool[i].life <= 0) { slot = v253.boltPool[i]; break; }
    }
    if (!slot) slot = v253.boltPool[0];

    var hy = getGroundYAtV253(w, hero.x, hero.z);
    var ty = getGroundYAtV253(w, targetUnit.x, targetUnit.z);
    var yaw = Math.atan2((targetUnit.x || 0) - (hero.x || 0), (targetUnit.z || 0) - (hero.z || 0));
    var lat = Number(lateralOffset) || 0;
    var sx = (hero.x || 0) + Math.sin(yaw) * 0.65 + Math.cos(yaw) * lat;
    var sz = (hero.z || 0) + Math.cos(yaw) * 0.65 - Math.sin(yaw) * lat;
    var sy = hy + 1.36;
    var tx = targetUnit.x || 0;
    var tz = targetUnit.z || 0;
    var tyChest = ty + (targetUnit.isBoss ? 1.38 : 1.06);

    var dist = Math.max(1.2, Math.hypot(tx - sx, tz - sz));
    var flightSec = Math.max(0.13, Math.min(0.42, dist / 25.0));

    slot.sx = sx; slot.sy = sy; slot.sz = sz;
    slot.tx = tx; slot.ty = tyChest; slot.tz = tz;
    slot.targetEnemy = targetUnit;
    slot.maxLife = flightSec;
    slot.life = flightSec;
    slot.spawnPillarOnHit = !!withImpactPillar;
    slot.pillarColor = mainHex || 0x38bdf8;
    slot.pillarRadius = Math.max(0.9, (scaleMul || 1.0) * 1.15);

    slot.coreMat.color.setHex(coreHex || 0xfef08a);
    slot.tailMat.color.setHex(mainHex || 0x38bdf8);
    slot.grp.position.set(sx, sy, sz);
    slot.grp.lookAt(tx, tyChest, tz);
    slot.grp.scale.setScalar(scaleMul || 1.15);
    slot.grp.visible = true;
  }

  function spawn3dTetherBeamV253(w, fromUnit, toUnit, colorHex, durSec) {
    var wm = resolveWorldMgr();
    var sc = (wm && wm.lastScene) || v253.vfxScene;
    if (!fromUnit || !toUnit || !ensure3dSpellVfxPoolV253(sc)) return;

    var slot = null;
    for (var i = 0; i < v253.beamPool.length; i++) {
      if (v253.beamPool[i].life <= 0) { slot = v253.beamPool[i]; break; }
    }
    if (!slot) slot = v253.beamPool[0];

    var y1 = getGroundYAtV253(w, fromUnit.x, fromUnit.z) + 1.32;
    var y2 = getGroundYAtV253(w, toUnit.x, toUnit.z) + 1.12;
    var dx = (toUnit.x || 0) - (fromUnit.x || 0);
    var dy = y2 - y1;
    var dz = (toUnit.z || 0) - (fromUnit.z || 0);
    var len = Math.max(0.5, Math.hypot(dx, dy, dz));

    slot.maxLife = durSec || 0.38;
    slot.life = slot.maxLife;
    slot.mat.color.setHex(colorHex || 0xfde047);
    slot.mesh.position.set(fromUnit.x || 0, y1, fromUnit.z || 0);
    slot.mesh.lookAt(toUnit.x || 0, y2, toUnit.z || 0);
    slot.mesh.scale.set(1.0, 1.0, len);
    slot.mesh.visible = true;
  }

  function flashMonsterMeshOnHitV253(enemy, isCritOrHeavy) {
    if (!enemy || !enemy.id) return;
    var rc = resolveRenderCoord();
    var mMesh = rc && rc.monsterMeshes && rc.monsterMeshes.get ? rc.monsterMeshes.get(enemy.id) : null;
    if (!mMesh || typeof mMesh.traverse !== 'function') return;

    var expireAt = Date.now() + (isCritOrHeavy ? 140 : 95);
    var flashHex = isCritOrHeavy ? 0xfef08a : 0xffffff;

    mMesh.traverse(function (n) {
      if (!n || !(n.isMesh || n.isSkinnedMesh) || !n.material) return;
      var mats = Array.isArray(n.material) ? n.material : [n.material];
      for (var i = 0; i < mats.length; i++) {
        var m = mats[i];
        if (!m || !m.emissive || typeof m.emissive.getHex !== 'function') continue;
        if (!m.__v253OrigEmissiveSaved) {
          m.__v253OrigEmissiveSaved = true;
          m.__v253OrigEmHex = m.emissive.getHex();
          m.__v253OrigEmInt = Number(m.emissiveIntensity) || 0.25;
        }
        m.emissive.setHex(flashHex);
        m.emissiveIntensity = isCritOrHeavy ? 0.95 : 0.72;
        m.__v253FlashUntilMs = expireAt;
        if (v253.flashedMaterials.indexOf(m) === -1) {
          v253.flashedMaterials.push(m);
        }
      }
    });
  }

  function step3dSpellPoolAndHitFlashesV253(w, dt) {
    var stepDt = Math.min(0.06, Math.max(0.005, Number(dt) || 0.016));

    for (var i = 0; i < v253.boltPool.length; i++) {
      var b = v253.boltPool[i];
      if (b.life <= 0) continue;
      b.life -= stepDt;
      if (b.targetEnemy && b.targetEnemy.hp > 0) {
        b.tx = b.targetEnemy.x || b.tx;
        b.tz = b.targetEnemy.z || b.tz;
      }
      if (b.life <= 0) {
        b.grp.visible = false;
        if (b.spawnPillarOnHit && w) {
          spawn3dImpactPillarV253(w, b.tx, b.tz, b.pillarColor, 0xfef08a, b.pillarRadius, 0.44);
        }
      } else {
        var t = 1.0 - (b.life / b.maxLife);
        var arcY = Math.sin(t * Math.PI) * 0.32;
        var cx = b.sx + (b.tx - b.sx) * t;
        var cy = b.sy + (b.ty - b.sy) * t + arcY;
        var cz = b.sz + (b.tz - b.sz) * t;
        b.grp.position.set(cx, cy, cz);
        b.grp.lookAt(b.tx, b.ty, b.tz);
      }
    }

    for (var j = 0; j < v253.pillarPool.length; j++) {
      var p = v253.pillarPool[j];
      if (p.life <= 0) continue;
      p.life -= stepDt;
      if (p.life <= 0) {
        p.grp.visible = false;
      } else {
        var prog = 1.0 - (p.life / p.maxLife);
        var fade = Math.max(0, 1.0 - prog);
        var expand = p.baseRad * (0.65 + prog * 0.95);
        p.mOut.scale.set(expand * 0.72, 1.0 + prog * 0.25, expand * 0.72);
        p.mIn.scale.set(p.baseRad * 0.45 * fade, 1.05 + prog * 0.3, p.baseRad * 0.45 * fade);
        p.mRng.scale.set(p.baseRad * (0.6 + prog * 1.45), p.baseRad * (0.6 + prog * 1.45), 1);
        p.outMat.opacity = 0.74 * fade;
        p.inMat.opacity = 0.92 * fade;
        p.rngMat.opacity = 0.90 * fade;
      }
    }

    for (var k = 0; k < v253.beamPool.length; k++) {
      var bm = v253.beamPool[k];
      if (bm.life <= 0) continue;
      bm.life -= stepDt;
      if (bm.life <= 0) {
        bm.mesh.visible = false;
      } else {
        bm.mat.opacity = 0.90 * (bm.life / bm.maxLife);
      }
    }

    if (v253.flashedMaterials.length > 0) {
      var now = Date.now();
      for (var mIdx = v253.flashedMaterials.length - 1; mIdx >= 0; mIdx--) {
        var mat = v253.flashedMaterials[mIdx];
        if (!mat || now >= (mat.__v253FlashUntilMs || 0)) {
          if (mat && mat.emissive && mat.__v253OrigEmissiveSaved) {
            mat.emissive.setHex(mat.__v253OrigEmHex);
            mat.emissiveIntensity = mat.__v253OrigEmInt;
          }
          v253.flashedMaterials.splice(mIdx, 1);
        }
      }
    }
  }

  /* ==========================================================================
   * 6. STEP 2C: EXPRESSIVE RANGED STAFF ANIMATIONS + ACTION-COMBAT MECHANICS
   * ========================================================================== */
  function installExpressiveStaffCastAnimationV253() {
    var M = root.LFGModels;
    if (!M || typeof M.animateHero !== 'function' || M.animateHero.__v253StaffCastWrapped) return;

    var prevAnim = M.animateHero;
    var wrapped = function (mesh, hero, clockTime, dt) {
      var out = prevAnim.apply(this, arguments);
      if (!mesh || !hero) return out;
      if (hero.classId !== 'arcane_magus' && hero.classId !== 'sanctum_cleric') return out;

      var act = hero.actionState;
      if (!act || !(Number(act.timer) > 0.01) || !(Number(act.total) > 0.05)) return out;

      var prog = 1.0 - Math.max(0, Math.min(1, Number(act.timer) / Number(act.total)));
      var swingCurve = Math.sin(prog * Math.PI);
      var isSkill = (act.kind === 'SKILL' || act.mode === 'SKILL_RELEASE');
      var pitchLift = isSkill ? (-1.05 * swingCurve) : (-0.76 * swingCurve);
      var elbowExtend = isSkill ? (-0.38 * swingCurve) : (0.34 * swingCurve);

      var ud = mesh.userData || {};
      var T = root.THREE;
      if (ud.__v100Phase2GlbRig && ud.boneMap && T) {
        var B = ud.boneMap;
        var PQ = ud.parentQuats || {};
        var applyDelta = function (bone, pQuat, px, py, pz) {
          if (!bone || !pQuat) return;
          var qD = new T.Quaternion().setFromEuler(new T.Euler(px, py, pz, 'YXZ'));
          var qL = pQuat.clone().invert().multiply(qD).multiply(pQuat);
          bone.quaternion.premultiply(qL);
        };
        applyDelta(B.rightArm, PQ.rightArm, pitchLift, 0.14 * swingCurve, -0.12 * swingCurve);
        applyDelta(B.rightForeArm, PQ.rightForeArm, elbowExtend, 0, 0);
        if (B.spine) {
          applyDelta(B.spine, PQ.spine || new T.Quaternion(), isSkill ? (-0.14 * swingCurve) : (0.16 * swingCurve), 0.18 * swingCurve, 0);
        }
      } else if (ud.joints && ud.joints.rightArm) {
        var ra = ud.joints.rightArm;
        if (ra.shoulder) ra.shoulder.rotation.x = -0.35 + pitchLift;
        if (ra.elbow) ra.elbow.rotation.x = -0.45 + elbowExtend;
      }
      return out;
    };
    wrapped.__v253StaffCastWrapped = true;
    M.animateHero = wrapped;
  }

  function addChoirBellChargeV253(amount, bypassIcd) {
    var now = Date.now();
    if (!bypassIcd && (now - v253.lastChoirChargeGainMs) < 340) return;
    v253.lastChoirChargeGainMs = now;

    if (now > v253.choirChargeExpireMs && v253.choirCharges < 3) {
      v253.choirCharges = 0;
    }
    var prev = v253.choirCharges;
    v253.choirCharges = Math.max(0, Math.min(3, prev + (Number(amount) || 1)));
    v253.choirChargeExpireMs = now + 15000;

    if (v253.choirCharges > prev) {
      var A245 = root.LFGAlphaV245;
      if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function' && v253.choirCharges === 3) {
        A245.playProceduralCombatSfxV251('PERFECT_BLOCK');
      }
    }
  }

  function activateChoirZealSquadBuffV253(world, durationMs, announceToast) {
    if (!world || !Array.isArray(world.party)) return;
    var now = Date.now();
    var dur = Math.max(4500, Number(durationMs) || 6500);
    v253.choirZealUntilMs = Math.max(v253.choirZealUntilMs, now + dur);

    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    if (P242) P242.zealUntilMs = v253.choirZealUntilMs;

    for (var i = 0; i < world.party.length; i++) {
      var m = world.party[i];
      if (!m || m.hp <= 0) continue;
      if (m.classId === 'sanctum_cleric') continue;
      if (!m.__v242BaseAtkSnapshot || m.atk < m.__v242BaseAtkSnapshot * 0.92) {
        m.__v242BaseAtkSnapshot = Math.max(24, Number(m.__v100RawAiAtk || m.atk) || 48);
      }
      m.__v242ZealUntilMs = v253.choirZealUntilMs;
      m.atk = Math.round(m.__v242BaseAtkSnapshot * 1.15);
    }

    if (announceToast) {
      showCombatToastV253('CHOIR ZEAL ACTIVE! (+15% Squad Power -- 6.5s)');
    }
  }

  function applyTactileHitImpactV253(world, attacker, enemy, isHeavyOrSkill, knockMeters) {
    if (!world || !enemy || enemy.hp <= 0) return;
    enemy.__v243HitstopSec = Math.max(Number(enemy.__v243HitstopSec) || 0, isHeavyOrSkill ? 0.060 : 0.038);
    flashMonsterMeshOnHitV253(enemy, isHeavyOrSkill);
    var kd = (!enemy.isBoss && knockMeters > 0) ? Math.min(0.48, knockMeters) : 0;
    if (kd > 0.02 && attacker) {
      var dx = (enemy.x || 0) - (attacker.x || 0);
      var dz = (enemy.z || 0) - (attacker.z || 0);
      var dist = Math.hypot(dx, dz);
      if (dist > 0.05) {
        var nx = (enemy.x || 0) + (dx / dist) * kd;
        var nz = (enemy.z || 0) + (dz / dist) * kd;
        var OW = root.LFGOpenWorld;
        if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
          var col = OW.resolveOpenWorldColliders(world.currentRegionId || 'REG_01_ASHENHOLD_BASIN', nx, nz, 0.50);
          nx = col.x; nz = col.z;
        } else if (world.zone === 'DUNGEON') {
          nx = Math.max(-6.8, Math.min(6.8, nx));
          nz = Math.max(-9.4, Math.min(7.8, nz));
        }
        enemy.prevX = enemy.x;
        enemy.prevZ = enemy.z;
        enemy.x = nx;
        enemy.z = nz;
      }
    }
  }

  function findPrimaryLockedOrNearestEnemyV253(world, hero, maxDist) {
    if (!world || !hero || !Array.isArray(world.enemies)) return null;
    var lim = Number(maxDist) || 18.5;
    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    var lockId = (HC && HC.lockedEnemyId) || world.hardLockedEnemyId || world.selectedUnitId || '';
    if (lockId) {
      for (var i = 0; i < world.enemies.length; i++) {
        var le = world.enemies[i];
        if (le && le.hp > 0 && le.id === lockId) {
          if (Math.hypot((le.x || 0) - (hero.x || 0), (le.z || 0) - (hero.z || 0)) <= lim + 2.0) {
            return le;
          }
        }
      }
    }
    var best = null, bestD = lim;
    for (var j = 0; j < world.enemies.length; j++) {
      var en = world.enemies[j];
      if (!en || en.hp <= 0) continue;
      var d = Math.hypot((en.x || 0) - (hero.x || 0), (en.z || 0) - (hero.z || 0));
      if (d < bestD) { bestD = d; best = en; }
    }
    return best;
  }

  function installActionCombatMechanicsOverhaulV253() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (!CWP || CWP.__v253ActionCombatHooked) return;
    CWP.__v253ActionCombatHooked = true;

    if (root.LFGLaunchV243) {
      root.LFGLaunchV243.advanceFirstBellTriadV243 = function () {
        addChoirBellChargeV253(1, false);
      };
    }

    if (typeof CWP.performPrimaryAction === 'function') {
      var prevPrimary = CWP.performPrimaryAction;
      CWP.performPrimaryAction = function (heroArg, isAuto) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        if (!h || !h.isLocal) {
          return prevPrimary.apply(this, arguments);
        }

        var cid = h.classId || 'ironclad_vanguard';
        var isCleric = (cid === 'sanctum_cleric');
        var isMagus = (cid === 'arcane_magus');
        var tgt = findPrimaryLockedOrNearestEnemyV253(this, h, (isMagus || isCleric) ? 17.5 : 7.0);
        var preHp = tgt ? tgt.hp : 0;
        var preCombo = Number(h.comboStep) || 0;

        var evadeCritActive = (!isAuto && Date.now() < v253.evadeCritUntilMs);
        var savedAtk = h.atk;
        if (evadeCritActive && !isCleric) {
          v253.evadeCritUntilMs = 0;
          h.atk = Math.round((Number(h.atk) || 50) * 1.48);
        }

        var res;
        try {
          res = prevPrimary.apply(this, arguments);
        } finally {
          if (evadeCritActive && !isCleric) h.atk = savedAtk;
        }

        if (res === false) return res;

        var cStep = Math.max(1, Math.min(3, Number(h.comboStep) || ((preCombo % 3) + 1)));
        var isFinisher = (cStep === 3);

        if (!isAuto || this.inCombat) {
          h.__v086WeaveWindow = 0.85;
        }

        if (isMagus || isCleric) {
          var dur = isFinisher ? 0.54 : 0.44;
          h.actionState = {
            mode: isCleric ? 'SKILL_RELEASE' : (isFinisher ? 'COMBO_3_HEAVY' : 'BASIC_SWING'),
            kind: isCleric ? 'HEAL' : 'ATTACK',
            comboStep: cStep,
            timer: dur,
            total: dur
          };
          if (tgt && !isCleric) {
            h.yaw = Math.atan2((tgt.x || 0) - (h.x || 0), (tgt.z || 0) - (h.z || 0));
          }
        }

        if (isMagus && tgt) {
          var wId = h.weaponId || '';
          var isLightning = (wId === 'lightning_staff');
          var bCol = isLightning ? 0x38bdf8 : 0xf97316;
          var cCol = isLightning ? 0xe0f2fe : 0xfef08a;
          if (isFinisher) {
            spawn3dTravelingSpellBoltV253(this, h, tgt, bCol, cCol, 1.35, true, -0.26);
            spawn3dTravelingSpellBoltV253(this, h, tgt, 0xa855f7, cCol, 1.35, false, 0.26);
          } else {
            spawn3dTravelingSpellBoltV253(this, h, tgt, bCol, cCol, 1.05, false, 0);
          }
        }

        if (isCleric && (!isAuto || this.inCombat)) {
          var S120 = root.LFGSkills120;
          var ally = (S120 && typeof S120.resolveFocusedOrSmartTriageAlly === 'function')
            ? S120.resolveFocusedOrSmartTriageAlly(this, h, 18.0)
            : h;
          if (ally && ally !== h) {
            spawn3dTetherBeamV253(this, h, ally, 0xfde047, 0.36);
          }
          if (isFinisher) {
            h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 6);
            if (Array.isArray(this.party)) {
              for (var pi = 0; pi < this.party.length; pi++) {
                var pm = this.party[pi];
                if (pm && pm.hp > 0 && pm.hp < (pm.maxHp || 1200)) {
                  var bonusMend = Math.max(28, Math.round((pm.maxHp || 1200) * (evadeCritActive ? 0.09 : 0.06)));
                  pm.hp = Math.min(pm.maxHp || 1200, pm.hp + bonusMend);
                }
              }
            }
            if (evadeCritActive) v253.evadeCritUntilMs = 0;
            spawn3dImpactPillarV253(this, (ally && ally.x) || h.x, (ally && ally.z) || h.z, 0x4ade80, 0xfef08a, 1.2, 0.45);
            if (this.inCombat) addChoirBellChargeV253(1, false);
          }
          return res;
        }

        if (!isCleric && tgt && tgt.hp < preHp) {
          var dealt = Math.max(1, preHp - tgt.hp);
          if (isFinisher && !isAuto) {
            var extraDmg = Math.max(8, Math.round(dealt * 0.35));
            tgt.hp = Math.max(0, tgt.hp - extraDmg);
            h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 7);
            if (typeof tgt.posture === 'number') {
              tgt.posture = Math.min(tgt.maxPosture || 100, tgt.posture + 15);
            }
            if (this.inCombat) addChoirBellChargeV253(1, false);
            applyTactileHitImpactV253(this, h, tgt, true, 0.32);
            if (tgt.hp <= 0 && !tgt.__v090Overland && typeof this.handleEnemyDefeated === 'function') {
              try { this.handleEnemyDefeated(tgt, h); } catch (_) {}
            }
          } else {
            applyTactileHitImpactV253(this, h, tgt, evadeCritActive, evadeCritActive ? 0.28 : 0.10);
          }
          if (evadeCritActive && this.callbacks && this.callbacks.onFct) {
            this.callbacks.onFct({ x: tgt.x, y: 1.45, z: tgt.z, text: 'EVADE CRIT!', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: h.id });
          }
        }

        return res;
      };
    }

    if (typeof CWP.castSkill === 'function') {
      var prevCast = CWP.castSkill;
      CWP.castSkill = function (heroArg, skillId, opts) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var sk = (skillId && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(skillId) : null;
        if (!h || !h.isLocal || !sk) {
          return prevCast.apply(this, arguments);
        }

        var cid = h.classId || 'ironclad_vanguard';
        var isCleric = (cid === 'sanctum_cleric');
        var isMagus = (cid === 'arcane_magus');
        var wasWeaving = ((Number(h.__v086WeaveWindow) || 0) > 0.02 && !sk.isUltimate);
        var evadeCritActive = (Date.now() < v253.evadeCritUntilMs);

        var preEnemyHps = {};
        if (Array.isArray(this.enemies)) {
          for (var ei = 0; ei < this.enemies.length; ei++) {
            var e0 = this.enemies[ei];
            if (e0 && e0.hp > 0) preEnemyHps[e0.id] = e0.hp;
          }
        }

        var savedAtk = h.atk;
        if (evadeCritActive && !isCleric) {
          v253.evadeCritUntilMs = 0;
          h.atk = Math.round((Number(h.atk) || 52) * 1.50);
        }

        var out;
        try {
          out = prevCast.apply(this, arguments);
        } finally {
          if (evadeCritActive && !isCleric) h.atk = savedAtk;
        }

        if (out === false) return out;

        if (wasWeaving) {
          h.__v086WeaveWindow = 0;
          h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 5);
          if (this.inCombat) addChoirBellChargeV253(1, true);
        } else if (this.inCombat) {
          addChoirBellChargeV253(1, false);
        }

        if (isMagus || isCleric) {
          var animDur = sk.isUltimate ? 0.70 : 0.52;
          h.actionState = {
            mode: 'SKILL_RELEASE',
            kind: 'SKILL',
            skillId: skillId,
            skillName: sk.displayName || skillId,
            timer: animDur,
            total: animDur
          };
          if (h._weaveState) h._weaveState.skillCastAnimTimer = animDur;
        }

        var primaryTgt = findPrimaryLockedOrNearestEnemyV253(this, h, 20.0);
        if (isCleric) {
          activateChoirZealSquadBuffV253(this, 6000, false);
          var S120 = root.LFGSkills120;
          var healTgt = (S120 && typeof S120.resolveFocusedOrSmartTriageAlly === 'function')
            ? S120.resolveFocusedOrSmartTriageAlly(this, h, 18.0)
            : h;
          if (healTgt && healTgt !== h) {
            spawn3dTetherBeamV253(this, h, healTgt, 0x4ade80, 0.48);
          }
          var px = (sk.deliveryMode === 'ALLY_HEAL' && healTgt) ? healTgt.x : h.x;
          var pz = (sk.deliveryMode === 'ALLY_HEAL' && healTgt) ? healTgt.z : h.z;
          spawn3dImpactPillarV253(this, px, pz, 0xfacc15, 0x86efac, sk.isUltimate ? 2.4 : 1.55, 0.58);
          if (evadeCritActive) v253.evadeCritUntilMs = 0;
        } else if (isMagus) {
          var elem = String(sk.vfxElement || '').toUpperCase();
          var mHex = elem === 'FIRE' ? 0xf97316 : (elem === 'LIGHTNING' ? 0x38bdf8 : 0xa855f7);
          if (sk.deliveryMode === 'SELF_SLAM' || sk.targetingMode === 'SELF_AOE') {
            spawn3dImpactPillarV253(this, h.x, h.z, mHex, 0xfef08a, sk.isUltimate ? 2.5 : 1.7, 0.56);
          } else if (primaryTgt) {
            h.yaw = Math.atan2((primaryTgt.x || 0) - (h.x || 0), (primaryTgt.z || 0) - (h.z || 0));
            spawn3dTravelingSpellBoltV253(this, h, primaryTgt, mHex, 0xfef08a, sk.isUltimate ? 1.75 : 1.38, true, 0);
          }
        } else {
          var pCol = (cid === 'ironclad_vanguard') ? 0x38bdf8 : 0x10b981;
          var impX = (primaryTgt && sk.deliveryMode !== 'SELF_SLAM') ? primaryTgt.x : h.x;
          var impZ = (primaryTgt && sk.deliveryMode !== 'SELF_SLAM') ? primaryTgt.z : h.z;
          spawn3dImpactPillarV253(this, impX, impZ, pCol, 0xfde047, sk.isUltimate ? 2.2 : 1.35, 0.46);
          if (/pull|chain|grapple|lodestone/i.test(String(sk.skillId || '') + ' ' + String(sk.displayName || '')) && primaryTgt) {
            spawn3dTetherBeamV253(this, h, primaryTgt, 0xfacc15, 0.42);
          }
        }

        if (!isCleric && Array.isArray(this.enemies)) {
          for (var hi = 0; hi < this.enemies.length; hi++) {
            var en = this.enemies[hi];
            if (en && en.hp > 0 && preEnemyHps[en.id] !== undefined && en.hp < preEnemyHps[en.id]) {
              applyTactileHitImpactV253(this, h, en, true, sk.isUltimate ? 0.48 : 0.35);
            }
          }
        }

        return out;
      };
    }

    if (typeof CWP.performDefensiveAction === 'function') {
      var prevDef = CWP.performDefensiveAction;
      CWP.performDefensiveAction = function (heroArg, pressed) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var isLoc = !!(h && h.isLocal);
        var preDodge = h ? (Number(h.dodgeTimer) || 0) : 0;
        var out = prevDef.apply(this, arguments);

        if (isLoc && pressed && this.inCombat && h) {
          var didDodge = (Number(h.dodgeTimer) || 0) > preDodge + 0.04;
          var now = Date.now();
          if ((didDodge || h.isBlocking) && Array.isArray(this.telegraphs) && this.telegraphs.length > 0 && (now - v253.lastEvadeRewardMs) > 2200) {
            for (var ti = 0; ti < this.telegraphs.length; ti++) {
              var tg = this.telegraphs[ti];
              if (!tg || tg.isFriendly) continue;
              var dTg = Math.hypot((tg.x || 0) - (h.x || 0), (tg.z || 0) - (h.z || 0));
              if (dTg <= Math.max(6.2, (Number(tg.radius) || 4.0) + 2.2)) {
                v253.lastEvadeRewardMs = now;
                h.resource = Math.min(h.maxResource || 100, (Number(h.resource) || 0) + 15);
                addChoirBellChargeV253(1, true);
                if (didDodge) {
                  v253.evadeCritUntilMs = now + 4000;
                  showCombatToastV253('TELEGRAPH EVADED! +15 Resource & Next Hit Guaranteed CRIT!');
                } else {
                  showCombatToastV253('PERFECT GUARD! +15 Stamina & +1 Choir Bell Charge!');
                }
                var A245 = root.LFGAlphaV245;
                if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
                  A245.playProceduralCombatSfxV251('PERFECT_BLOCK');
                }
                break;
              }
            }
          }
        }
        return out;
      };
    }
  }

  /* ==========================================================================
   * 7. STEP 2D: BOTTOM-RIGHT "CHOIR BELL TRIAD" + "CHOIR ZEAL" ACTION CLUSTER
   * ========================================================================== */
  function injectStep2ChoirAndWeaveStylesV253() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v253-step2-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v253-step2-styles';
    st.textContent = [
      'html body #v242-oath-synergy-btn,',
      'html body #v245-vitals-boon-row,',
      'html body #v242-role-buff-pill,',
      'html body #v245-inline-triad-pill,',
      'html body #v243-first-bell-triad {',
      '  display: none !important; visibility: hidden !important; pointer-events: none !important;',
      '}',

      '#v253-choir-bell-dock {',
      '  position: fixed; z-index: 14; pointer-events: none;',
      '  right: calc(148px + env(safe-area-inset-right, 0px));',
      '  bottom: calc(84px + env(safe-area-inset-bottom, 0px));',
      '  display: none; flex-direction: column; align-items: flex-end; gap: 4px;',
      '}',
      '#v253-choir-bell-dock.active { display: flex !important; }',
      'html body.desktop-mmo-hud #v253-choir-bell-dock {',
      '  right: 18px !important; bottom: 18px !important;',
      '}',

      '#v253-choir-row {',
      '  display: flex; align-items: center; gap: 5px; pointer-events: auto;',
      '}',

      '#v253-choir-zeal-pill {',
      '  display: none; align-items: center; gap: 4px;',
      '  padding: 4px 8px; border-radius: 9px;',
      '  background: linear-gradient(135deg, rgba(113, 63, 18, 0.96), rgba(69, 26, 3, 0.98));',
      '  border: 1.5px solid #fde047; color: #fef08a;',
      '  font-family: "Cinzel", Georgia, serif; font-size: 9.2px; font-weight: 900;',
      '  box-shadow: 0 3px 10px rgba(0,0,0,0.88), 0 0 10px rgba(250,204,21,0.38);',
      '  white-space: nowrap; pointer-events: none;',
      '}',
      '#v253-choir-zeal-pill.active { display: inline-flex; }',

      '#v253-choir-bell-btn {',
      '  display: inline-flex; align-items: center; gap: 6px;',
      '  padding: 5px 10px; border-radius: 11px; cursor: pointer; pointer-events: auto;',
      '  background: linear-gradient(160deg, rgba(22, 18, 40, 0.95), rgba(11, 9, 22, 0.98));',
      '  border: 1.5px solid rgba(212, 175, 55, 0.62); color: #e2e8f0;',
      '  font-family: "Cinzel", Georgia, serif; font-size: 9.6px; font-weight: 900;',
      '  box-shadow: 0 4px 12px rgba(0,0,0,0.9); transition: transform 0.12s ease, border-color 0.15s ease;',
      '  white-space: nowrap;',
      '}',
      '#v253-choir-bell-btn.ready {',
      '  background: linear-gradient(135deg, #78350f 0%, #b45309 55%, #ca8a04 100%) !important;',
      '  border: 2px solid #fef08a !important; color: #fffbeb !important;',
      '  animation: v253ChoirReadyPulse 0.85s ease-in-out infinite alternate;',
      '}',
      '#v253-choir-bell-btn:active { transform: scale(0.95); }',
      '@keyframes v253ChoirReadyPulse {',
      '  0% { box-shadow: 0 0 10px rgba(250, 204, 21, 0.55), 0 4px 12px rgba(0,0,0,0.9); }',
      '  100% { box-shadow: 0 0 22px rgba(254, 240, 138, 0.98), 0 5px 16px rgba(0,0,0,0.95); }',
      '}',
      '.v253-bell-pip {',
      '  width: 8px; height: 8px; border-radius: 50%; display: inline-block;',
      '  background: rgba(148, 163, 184, 0.25); border: 1px solid rgba(148, 163, 184, 0.65);',
      '}',
      '.v253-bell-pip.lit {',
      '  background: #facc15; border-color: #fef9c3; box-shadow: 0 0 7px #facc15;',
      '}',

      '.skill-btn.v100-weave-ready {',
      '  border-color: #fef08a !important;',
      '  box-shadow: 0 0 14px rgba(250, 204, 21, 0.88), inset 0 0 6px rgba(254, 240, 138, 0.45) !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function triggerBottomRightChoirBellTollV253() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!w || !w.inCombat || w.pausedByStartMenu) return false;
    if (v253.choirCharges < 2) {
      showCombatToastV253('Choir Bell Charging (' + v253.choirCharges + '/3) -- land a 3-hit combo, Weave skill, or Dodge!');
      return false;
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh || lh.hp <= 0) return false;

    var fullThree = (v253.choirCharges >= 3);
    v253.choirCharges = 0;
    v253.choirChargeExpireMs = 0;

    var cid = (ss && ss.profile && ss.profile.activeClassId) || lh.classId || 'ironclad_vanguard';
    var powerScale = fullThree ? 1.0 : 0.78;

    var A245 = root.LFGAlphaV245;
    if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
      A245.playProceduralCombatSfxV251('ULTIMATE');
    }

    activateChoirZealSquadBuffV253(w, 6500, false);
    if (Array.isArray(w.party)) {
      for (var pi = 0; pi < w.party.length; pi++) {
        var pm = w.party[pi];
        if (!pm || pm.hp <= 0) continue;
        pm.resource = Math.min(pm.maxResource || 100, (Number(pm.resource) || 0) + Math.round(24 * powerScale));
        var wardAmt = Math.round((pm.maxHp || 1400) * 0.16 * powerScale);
        pm.shieldHp = Math.max(Number(pm.shieldHp) || 0, wardAmt);
        if (pm.barrier !== undefined) pm.barrier = Math.max(Number(pm.barrier) || 0, wardAmt);
        if (cid === 'sanctum_cleric') {
          var mendAmt = Math.round((pm.maxHp || 1400) * 0.25 * powerScale);
          pm.hp = Math.min(pm.maxHp || 1400, (Number(pm.hp) || 1) + mendAmt);
        }
      }
    }

    if (cid === 'sanctum_cleric') {
      spawn3dImpactPillarV253(w, lh.x, lh.z, 0xfacc15, 0x4ade80, 2.5, 0.65);
      showCombatToastV253('FIRST-BELL CHOIR MIRACLE! (+25% Party Mend, +16% Ward, +24 Magicka & Choir Zeal!)');
      syncBottomRightChoirBellDockV253();
      return true;
    }

    var tgt = findPrimaryLockedOrNearestEnemyV253(w, lh, 20.0);
    var cx = tgt ? (tgt.x || lh.x) : lh.x;
    var cz = tgt ? (tgt.z || lh.z) : lh.z;
    var pal = CLASS_IDENTITY_COLORS_V253[cid] || CLASS_IDENTITY_COLORS_V253.ironclad_vanguard;

    if (cid === 'arcane_magus' && tgt) {
      spawn3dTravelingSpellBoltV253(w, lh, tgt, 0x38bdf8, 0xfef08a, 1.65, true, -0.30);
      spawn3dTravelingSpellBoltV253(w, lh, tgt, 0xa855f7, 0xfef08a, 1.65, false, 0.30);
    }
    spawn3dImpactPillarV253(w, cx, cz, pal.primary, 0xfef08a, 2.35, 0.62);

    var basePwr = Math.max(36, Number(lh.atk || lh.power) || 56);
    var hitAny = 0;
    if (Array.isArray(w.enemies)) {
      for (var ei = 0; ei < w.enemies.length; ei++) {
        var foe = w.enemies[ei];
        if (!foe || foe.hp <= 0) continue;
        if (Math.hypot((foe.x || 0) - cx, (foe.z || 0) - cz) <= 7.5) {
          var mult = (cid === 'ironclad_vanguard' ? 1.85 : 2.35) * powerScale;
          var dmg = Math.max(55, Math.round(basePwr * mult));
          foe.hp = Math.max(0, foe.hp - dmg);
          if (cid === 'ironclad_vanguard') foe.aggroTargetId = lh.id;
          if (typeof foe.posture === 'number') {
            var pCap = foe.maxPosture || 100;
            foe.posture = Math.min(pCap, foe.posture + Math.round(28 * powerScale));
            if (foe.posture >= pCap && !(foe.toppledTimer > 0)) {
              foe.posture = 0;
              foe.toppledTimer = 5.0;
              foe.__v100ExposedTimer = 5.0;
              if (!foe.statuses) foe.statuses = {};
              foe.statuses.BOSS_TOPPLED = { stacks: 1, timer: 5.0 };
            }
          }
          applyTactileHitImpactV253(w, lh, foe, true, 0.45);
          if (w.callbacks && w.callbacks.onFct) {
            w.callbacks.onFct({ x: foe.x, y: 1.55, z: foe.z, text: dmg + '!', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: lh.id });
          }
          if (foe.hp <= 0 && !foe.__v090Overland && typeof w.handleEnemyDefeated === 'function') {
            try { w.handleEnemyDefeated(foe, lh); } catch (_) {}
          }
          hitAny++;
        }
      }
    }

    showCombatToastV253('CHOIR BELL: ' + pal.finisherLbl.toUpperCase() + '! (+28 Posture, +24 Resource & Choir Zeal +15%!)');
    syncBottomRightChoirBellDockV253();
    return hitAny > 0 || true;
  }

  function syncBottomRightChoirBellDockV253() {
    if (typeof document === 'undefined') return;
    injectStep2ChoirAndWeaveStylesV253();

    var hud = document.getElementById('hud-root');
    if (!hud) return;

    var dock = document.getElementById('v253-choir-bell-dock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'v253-choir-bell-dock';
      dock.innerHTML =
        '<div id="v253-choir-row">' +
          '<div id="v253-choir-zeal-pill"></div>' +
          '<button type="button" id="v253-choir-bell-btn" class="interactive" title="Build 3 Bell Charges via Combos, Weaves & Dodges, then tap or press [X] to Ring the First-Bell!"></button>' +
        '</div>';
      hud.appendChild(dock);

      var bellBtn = document.getElementById('v253-choir-bell-btn');
      if (bellBtn) {
        bellBtn.addEventListener('click', function (ev) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          triggerBottomRightChoirBellTollV253();
        }, true);
      }

      if (!document.__v253ChoirKeysBound) {
        document.__v253ChoirKeysBound = true;
        root.addEventListener('keydown', function (ev) {
          if (!ev || !ev.key || ev.repeat) return;
          var tag = (ev.target && ev.target.tagName) || '';
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
          var k = ev.key.toLowerCase();
          if ((k === 'x' || k === 'g') && v253.choirCharges >= 2) {
            var wNow = resolveWorld();
            if (wNow && wNow.inCombat && !wNow.pausedByStartMenu) {
              ev.stopImmediatePropagation();
              ev.preventDefault();
              triggerBottomRightChoirBellTollV253();
            }
          }
        }, true);
      }
    }

    var w = resolveWorld();
    var ss = resolveSaveStore();
    var now = Date.now();

    if ((!w || !w.inCombat) && now > v253.choirChargeExpireMs) {
      v253.choirCharges = 0;
    }

    var zealRemSec = Math.max(0, Math.ceil((v253.choirZealUntilMs - now) / 1000));
    var evadeRemSec = Math.max(0, Math.ceil((v253.evadeCritUntilMs - now) / 1000));
    var showDock = !!(w && !isPregameMenuOpen() && (w.inCombat || v253.choirCharges > 0 || zealRemSec > 0 || evadeRemSec > 0));

    dock.classList.toggle('active', showDock);
    if (!showDock) return;

    var cid = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
    var charges = v253.choirCharges;
    var isReady = (charges >= 2 && !!(w && w.inCombat));

    var zealPill = document.getElementById('v253-choir-zeal-pill');
    if (zealPill) {
      var showZeal = (zealRemSec > 0 || evadeRemSec > 0);
      zealPill.classList.toggle('active', showZeal);
      if (showZeal) {
        var zTxt = evadeRemSec > 0
          ? ('EVADE CRIT READY (' + evadeRemSec + 's)')
          : ('CHOIR ZEAL +15% (' + zealRemSec + 's)');
        if (zealPill.textContent !== zTxt) zealPill.textContent = zTxt;
      }
    }

    var btn = document.getElementById('v253-choir-bell-btn');
    if (btn) {
      btn.classList.toggle('ready', isReady);
      var sig = cid + '|' + charges + '|' + (isReady ? '1' : '0');
      if (v253.lastChoirDockSig !== sig) {
        v253.lastChoirDockSig = sig;
        var bellSvg = '<svg viewBox="0 0 14 14" width="12" height="12" fill="#fde047" style="flex-shrink:0;"><path d="M7 1.3a3.6 3.6 0 0 1 3.6 3.6v3.3l1.3 1.4H2.1l1.3-1.4V4.9A3.6 3.6 0 0 1 7 1.3z"/><circle cx="7" cy="11.7" r="1.3"/></svg>';
        var pipsHtml = [0, 1, 2].map(function (idx) {
          return '<span class="v253-bell-pip' + (idx < charges ? ' lit' : '') + '"></span>';
        }).join('');
        var lbl = charges >= 3
          ? 'RING CHOIR BELL! [X]'
          : (charges === 2 ? 'CHOIR READY (2/3) [X]' : 'Choir Bell');
        btn.innerHTML = bellSvg + '<span>' + lbl + '</span><span style="display:inline-flex;gap:3px;align-items:center;">' + pipsHtml + '</span>';
      }
    }

    var lh = w && w.getLocalHero ? w.getLocalHero() : null;
    var skCont = document.getElementById('skill-buttons-container');
    if (lh && skCont && w.getBarSkillIds) {
      var weaveOff = !!(ss && ss.profile && ss.profile.settings && ss.profile.settings.weaveHighlightOff);
      var inWeave = !weaveOff && ((Number(lh.__v086WeaveWindow) || 0) > 0.02);
      var barIds = w.getBarSkillIds(lh, lh.activeBar) || [];
      var sBtns = skCont.querySelectorAll('.skill-btn');
      for (var bi = 0; bi < sBtns.length; bi++) {
        var sid = barIds[bi];
        var sk = (sid && root.LFGEngine && root.LFGEngine.SKILL_MAP) ? root.LFGEngine.SKILL_MAP.get(sid) : null;
        var cdRem = (sid && lh.cooldowns) ? (Number(lh.cooldowns[sid]) || 0) : 0;
        var cost = sk ? (sk.isUltimate ? 100 : (Number(sk.cost || sk.resourceCost) || 20)) : 999;
        var canWeave = !!(inWeave && sk && !sk.isUltimate && cdRem <= 0.05 && (Number(lh.resource) || 0) >= cost);
        sBtns[bi].classList.toggle('v100-weave-ready', canWeave);
      }
    }
  }

  /* ==========================================================================
   * 8. STEP 3A & 3B: AUTHORITATIVE 1-TAP GEAR EQUIP (BLUE & PURPLE DROPS),
   *    LIVE #gd-equipped-slots & #gd-bag-list REFRESH, CLOTH ARMOR NOUNS,
   *    AND DUPLICATE BRACKET PREFIX SCRUBBER
   * ========================================================================== */
  function canonicalizeEquipmentSlotKeyV253(it) {
    if (!it || typeof it !== 'object') return 'CHEST';
    var wid = String(it.weaponId || it.weaponArchetypeId || '').toLowerCase();
    var rawSlot = String(it.slot || it.armorSlot || it.kind || '').toUpperCase().trim();
    if ((wid && wid !== 'bare_fists') || rawSlot === 'WEAPON' || it.kind === 'WEAPON') {
      return 'WEAPON';
    }
    if (rawSlot === 'HEAD' || rawSlot === 'HELM' || rawSlot === 'HELMET' || rawSlot === 'HOOD' || rawSlot === 'CROWN') {
      return 'HEAD';
    }
    if (rawSlot === 'SHOULDERS' || rawSlot === 'SHOULDER' || rawSlot === 'PAULDRONS' || rawSlot === 'MANTLE') {
      return 'SHOULDERS';
    }
    if (rawSlot === 'CHEST' || rawSlot === 'BODY' || rawSlot === 'TORSO' || rawSlot === 'ROBE' || rawSlot === 'ROBES' || rawSlot === 'CUIRASS' || rawSlot === 'VESTMENTS') {
      return 'CHEST';
    }
    if (rawSlot === 'BREECHES' || rawSlot === 'LEGS' || rawSlot === 'PANTS' || rawSlot === 'TROUSERS' || rawSlot === 'LEGGINGS' || rawSlot === 'GREAVES') {
      return 'BREECHES';
    }
    if (rawSlot === 'SHOES' || rawSlot === 'BOOTS' || rawSlot === 'FEET' || rawSlot === 'FOOTWEAR' || rawSlot === 'SABATONS' || rawSlot === 'SANDALS') {
      return 'SHOES';
    }
    /* Infer from item name if slot was generic 'ARMOR' */
    var nm = String(it.itemName || it.name || '').toLowerCase();
    if (/helm|hood|circlet|diadem|crown|visage|cowl/.test(nm)) return 'HEAD';
    if (/pauldron|mantle|epaulet|spaulder|shoulder/.test(nm)) return 'SHOULDERS';
    if (/breech|trouser|legging|greave|chausse|tasset|pant/.test(nm)) return 'BREECHES';
    if (/boot|shoe|sabaton|sandal|slipper|tread|strider/.test(nm)) return 'SHOES';
    return 'CHEST';
  }

  function cleanAndClassMatchItemNounV253(it, fallbackCid) {
    if (!it || typeof it !== 'object') return 'Six Lands Relic';
    var cid = it.requiredClassId || it.classId || fallbackCid || 'ironclad_vanguard';
    var slotKey = canonicalizeEquipmentSlotKeyV253(it);
    if (slotKey !== 'WEAPON') {
      it.slot = slotKey;
      it.kind = 'ARMOR';
    } else {
      it.slot = 'WEAPON';
      it.kind = 'WEAPON';
    }

    var GS52 = root.LFGGearSets52;
    var raw = String(it.itemName || it.name || 'Six Lands Relic');
    if (GS52 && typeof GS52.scrubRawInstanceCodes === 'function') {
      raw = GS52.scrubRawInstanceCodes(raw);
    }

    /* 1. Strip any leading or trailing duplicate bracketed slot tags like "[BREECHES] ", "[SHOES] ", "[ARMOR - SHOES]" */
    raw = raw
      .replace(/^\s*\[(?:ARMOR\s*[-:]\s*)?(?:HEAD|HELM|SHOULDERS|CHEST|BREECHES|LEGS|SHOES|BOOTS|WEAPON)\]\s*/gi, '')
      .replace(/\s*\[(?:HEAD|SHOULDERS|CHEST|BREECHES|LEGS|SHOES|BOOTS|WEAPON)\]\s*$/gi, '')
      .replace(/Battle-Cleric/gi, 'Sanctum Cleric')
      .trim();

    /* 2. Replace plate-tank nouns on Cloth Heroes (Arcane Magus & Sanctum Cleric) and Leather Skirmisher! */
    if (slotKey !== 'WEAPON') {
      var nouns = CANON_CLOTH_NOUNS_V253[cid] || CANON_CLOTH_NOUNS_V253.ironclad_vanguard;
      var targetNoun = nouns[slotKey] || 'Relic';

      if (cid === 'arcane_magus' || cid === 'sanctum_cleric') {
        if (slotKey === 'BREECHES') {
          raw = raw.replace(/\b(?:Greaves|Tassets|Chausses|Plate-Legs|Breeches)\b/gi, targetNoun);
        } else if (slotKey === 'CHEST') {
          raw = raw.replace(/\b(?:Cuirass|Brigandine|Chestplate|Hauberk|Breastplate|Mail)\b/gi, targetNoun);
        } else if (slotKey === 'SHOES') {
          raw = raw.replace(/\b(?:Sabatons|Greave-Boots|Slippers)\b/gi, targetNoun);
        } else if (slotKey === 'SHOULDERS') {
          raw = raw.replace(/\b(?:Pauldrons|Spaulders)\b/gi, targetNoun);
        } else if (slotKey === 'HEAD') {
          raw = raw.replace(/\b(?:Greathelm|Helm|Helmet|Barbute)\b/gi, targetNoun);
        }
      } else if (cid === 'shadow_skirmisher') {
        if (slotKey === 'BREECHES') raw = raw.replace(/\b(?:Greaves|Tassets|Chausses)\b/gi, 'Breeches');
        else if (slotKey === 'CHEST') raw = raw.replace(/\b(?:Cuirass|Chestplate|Robes|Vestments)\b/gi, 'Brigandine');
        else if (slotKey === 'SHOES') raw = raw.replace(/\b(?:Sabatons|Sandals|Slippers)\b/gi, 'Boots');
        else if (slotKey === 'HEAD') raw = raw.replace(/\b(?:Greathelm|Barbute|Circlet|Diadem)\b/gi, 'Hood');
      }

      /* Append class-authentic noun if procedural drop lacks an armor piece noun */
      var hasArmNoun = /\b(?:helm|greathelm|circlet|diadem|crown|hood|cowl|mask|visor|pauldron|mantle|epaulet|spaulder|shoulder|cuirass|vestment|vestments|regalia|robe|robes|tunic|brigandine|jerkin|hauberk|armor|plate|mail|coat|greaves|leggings|chausses|breeches|tassets|trousers|sabatons|sandals|slippers|boots|shoes|treads)\b/i.test(raw);
      if (!hasArmNoun) {
        raw = raw.replace(/\s+Cache$/i, '').trim() + ' ' + targetNoun;
      }
    }

    /* Deduplicate accidental repeated words (e.g. "Trousers Trousers") */
    raw = raw.replace(/\b([A-Za-z-]+)\s+\1\b/gi, '$1').replace(/\s{2,}/g, ' ').trim();
    it.name = raw;
    it.itemName = raw;
    if (!it.itemId && it.id) it.itemId = it.id;
    if (!it.id && it.itemId) it.id = it.itemId;
    return raw;
  }

  function sanitizeProfileInventoryAndEquippedV253(ss) {
    if (!ss || !ss.profile) return;
    var p = ss.profile;
    var activeCid = p.activeClassId || 'ironclad_vanguard';

    /* Override v242's CLASS_SLOT_NOUNS & GS52's SLOT_DISPLAY_NAMES if exposed */
    if (root.LFGPolishV242) {
      root.LFGPolishV242.normalizeMedievalItemDisplayNameV242 = cleanAndClassMatchItemNounV253;
    }

    if (p.equippedWeapons) {
      Object.keys(p.equippedWeapons).forEach(function (cid) {
        if (p.equippedWeapons[cid]) cleanAndClassMatchItemNounV253(p.equippedWeapons[cid], cid);
      });
    }
    if (p.equippedArmor) {
      Object.keys(p.equippedArmor).forEach(function (cid) {
        var arm = p.equippedArmor[cid];
        if (!arm || typeof arm !== 'object') return;
        Object.keys(arm).forEach(function (k) {
          var piece = arm[k];
          if (!piece) return;
          var trueSlot = canonicalizeEquipmentSlotKeyV253(piece);
          cleanAndClassMatchItemNounV253(piece, cid);
          if (trueSlot !== 'WEAPON' && trueSlot !== k) {
            if (!arm[trueSlot] || arm[trueSlot].isRagtag || arm[trueSlot].rarity === 'RAGTAG_WORN') {
              arm[trueSlot] = piece;
            } else if (Array.isArray(p.inventory)) {
              p.inventory.unshift(piece);
            }
            delete arm[k];
          }
        });
      });
    }
    if (Array.isArray(p.inventory)) {
      for (var i = 0; i < p.inventory.length; i++) {
        var bIt = p.inventory[i];
        if (!bIt) continue;
        /* If an untagged looted item has no classId or matches active weapon pool, stamp activeCid so Purple/Blue drops never get rejected! */
        if (!bIt.classId && !bIt.requiredClassId) {
          bIt.classId = activeCid;
          bIt.requiredClassId = activeCid;
        }
        /* Clear any bogus requiredLevel > itemLevel blocks on drops already in player's bag */
        var cp = ss.getClassProgress ? ss.getClassProgress(activeCid) : { level: 1 };
        var heroLv = Math.max(1, Number(cp && cp.level) || 1);
        if (Number(bIt.requiredLevel) > heroLv && Number(bIt.itemLevel || 1) <= heroLv + 2) {
          bIt.requiredLevel = heroLv;
        }
        cleanAndClassMatchItemNounV253(bIt, bIt.requiredClassId || bIt.classId || activeCid);
      }
    }
  }

  function isBagItemEquippableByHeroV253(it, cid) {
    if (!it || typeof it !== 'object') return false;
    var Eng = root.LFGEngine;
    var cls = Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get ? Eng.CLASS_MAP.get(cid) : null;
    var allowedWpns = (cls && (cls.allowedWeaponTypes || cls.allowedWeapons)) ||
      (cid === 'ironclad_vanguard' ? ['sword_shield', 'defense_iron_rod']
        : (cid === 'sanctum_cleric' ? ['healing_staff', 'healing_rod']
          : (cid === 'arcane_magus' ? ['fire_staff', 'lightning_staff'] : ['dual_blades', 'spear'])));

    var wid = String(it.weaponId || it.weaponArchetypeId || '');
    if (wid && wid !== 'bare_fists') {
      return allowedWpns.indexOf(wid) >= 0;
    }
    var reqC = it.requiredClassId || it.classId || '';
    if (reqC && reqC !== cid) return false;
    return true;
  }

  function refreshAllGearDrawerPanelsLiveV253(forceRebuild) {
    if (typeof document === 'undefined') return;
    var gd = document.getElementById('gear-drawer');
    if (!gd || !gd.classList.contains('open')) return;

    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!ss || !ss.profile) return;

    sanitizeProfileInventoryAndEquippedV253(ss);

    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var GS52 = root.LFGGearSets52;
    var TU = root.LFGTomeUi11C;

    var rarColors = {
      RAGTAG_WORN: '#94a3b8',
      STARTER: '#94a3b8',
      COMMON_IRON: '#34d399',
      COMMON: '#34d399',
      RARE_BLUE: '#60a5fa',
      EPIC_PURPLE: '#c084fc',
      LEGENDARY_GOLD: '#facc15'
    };

    /* 1. Authoritative Live Render of #gd-equipped-slots (Weapon + 5 Armor Slots) */
    var eqSlotsEl = document.getElementById('gd-equipped-slots');
    if (eqSlotsEl) {
      var slotOrder = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
      var eqSigParts = [cid];
      for (var si = 0; si < slotOrder.length; si++) {
        var sk = slotOrder[si];
        var piece = (sk === 'WEAPON') ? eqW : eqA[sk];
        eqSigParts.push(sk + ':' + (piece ? ((piece.itemId || piece.id || '') + ':' + piece.rarity + ':' + (piece.itemName || '') + ':' + !!piece.locked) : 'EMPTY'));
      }
      var eqSig = eqSigParts.join('|');

      if (forceRebuild || v253.lastEquippedDomSig !== eqSig) {
        v253.lastEquippedDomSig = eqSig;
        var selInspectId = (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.selectedInspectId) ||
          (GS52 && GS52.state && GS52.state.lastInspectedItemId) || '';

        eqSlotsEl.innerHTML = slotOrder.map(function (slotKey) {
          var item = (slotKey === 'WEAPON') ? eqW : eqA[slotKey];
          var pillLbl = FRIENDLY_SLOT_PILL_LABELS_V253[slotKey] || slotKey;
          var nouns = CANON_CLOTH_NOUNS_V253[cid] || CANON_CLOTH_NOUNS_V253.ironclad_vanguard;

          if (!item || (slotKey === 'WEAPON' && item.weaponId === 'bare_fists')) {
            var emptyTitle = (slotKey === 'WEAPON') ? 'Unarmed Traveler Hands' : ('Empty ' + (nouns[slotKey] || slotKey));
            return '<div class="slot-row" data-inspectid="' + slotKey + '" style="border-left:3.5px solid #475569;opacity:0.78;cursor:pointer;">' +
              '<div style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">' +
                '<span class="v12c-item-kind-pill ' + (slotKey === 'WEAPON' ? 'wpn' : 'arm') + '">' + escHtmlV253(pillLbl) + '</span>' +
                '<strong style="color:#94a3b8;font-size:10.4px;">' + escHtmlV253(emptyTitle) + '</strong>' +
              '</div>' +
              '<span style="font-size:8.8px;color:#64748b;">Starter</span>' +
            '</div>';
          }

          var iid = item.itemId || item.id || slotKey;
          var cleanNm = cleanAndClassMatchItemNounV253(item, cid);
          var rCol = rarColors[String(item.rarity || '').toUpperCase()] || '#cbd5e1';
          var artUrl = (TU && typeof TU.getDistinctGearArtworkDataUrl === 'function') ? TU.getDistinctGearArtworkDataUrl(item) : '';
          var lvTxt = (GS52 && typeof GS52.formatItemEffectiveLevelLabel === 'function')
            ? GS52.formatItemEffectiveLevelLabel(item)
            : ('Lv. ' + Math.max(1, Number(item.itemLevel || 1)));
          var atkV = Number(item.atk || item.atkBonus || item.basePower) || 0;
          var defV = Number(item.def || item.defBonus) || 0;
          var hpV = Number(item.hpBonus) || 0;
          var statBits = [];
          if (atkV > 0) statBits.push('+' + atkV + (cid === 'sanctum_cleric' ? ' Mend' : ' Pwr'));
          if (defV > 0) statBits.push('+' + defV + ' Arm');
          if (hpV > 0) statBits.push('+' + hpV + ' HP');
          var isSelected = (selInspectId && (selInspectId === iid || selInspectId === slotKey));

          return '<div class="slot-row v11c-has-art' + (item.locked ? ' v13-item-locked' : '') + (isSelected ? ' v242-insp-selected-row' : '') + '" data-inspectid="' + escHtmlV253(iid) + '" style="border-left:3.5px solid ' + rCol + ';cursor:pointer;">' +
            '<div style="display:flex;align-items:center;min-width:0;flex:1;">' +
              (artUrl ? ('<img class="v11c-gear-art-thumb" src="' + artUrl + '" alt="" />') : '') +
              '<div style="min-width:0;">' +
                '<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">' +
                  '<span class="v12c-item-kind-pill ' + (slotKey === 'WEAPON' ? 'wpn' : 'arm') + '">' + escHtmlV253(pillLbl) + '</span>' +
                  '<strong style="color:' + rCol + ';font-size:10.7px;">' + escHtmlV253(cleanNm) + '</strong>' +
                  (item.locked ? '<span class="v13-lock-badge-red">&#128274; LOCKED</span>' : '') +
                '</div>' +
                '<div style="font-size:8.9px;color:#cbd5e1;">' + escHtmlV253(lvTxt) + (statBits.length ? (' &bull; ' + escHtmlV253(statBits.join(' / '))) : '') + '</div>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="btn" data-v253inspect="' + escHtmlV253(iid) + '" style="padding:3px 7px;font-size:8.9px;">Inspect</button>' +
          '</div>';
        }).join('');
      }
    }

    /* 2. Authoritative Live Render of #gd-bag-list when Carry Bag tab is active */
    var bagList = document.getElementById('gd-bag-list');
    var activeSubTab = (GS52 && GS52.state && GS52.state.activeBagSubTab) || 'BAG';
    var bagCollapsed = !!(GS52 && GS52.state && GS52.state.bagCollapsed);
    var classBag = (p.inventory || []).filter(function (it) { return isBagItemEquippableByHeroV253(it, cid); });

    var bagCountEl = document.getElementById('bag-count-readout');
    if (bagCountEl) bagCountEl.textContent = String(classBag.length);
    var bagTabBtn = document.getElementById('gd-tab-bag-btn');
    if (bagTabBtn && activeSubTab === 'BAG') {
      bagTabBtn.innerHTML = 'Carry Bag (' + classBag.length + ') ' + (bagCollapsed ? '&#9654;' : '&#9660;');
    }

    if (bagList && activeSubTab === 'BAG' && !bagCollapsed) {
      bagList.style.setProperty('display', 'flex', 'important');
      var bagSig = cid + '|' + classBag.map(function (x) {
        return (x.itemId || x.id || '') + ':' + x.rarity + ':' + (x.itemName || '') + ':' + !!x.locked;
      }).join(',');

      if (forceRebuild || v253.lastBagDomSig !== bagSig) {
        v253.lastBagDomSig = bagSig;
        if (classBag.length === 0) {
          bagList.innerHTML = '<div class="v14-empty-bag-note" style="font-size:10px;color:#94a3b8;padding:6px 8px;">Carry Bag has no unequipped gear for this class. Defeat foes, unseal chests, or complete quests!</div>';
        } else {
          bagList.innerHTML = classBag.map(function (it) {
            var iid = it.itemId || it.id || '';
            var slotKey = canonicalizeEquipmentSlotKeyV253(it);
            var pillLbl = FRIENDLY_SLOT_PILL_LABELS_V253[slotKey] || slotKey;
            var cleanNm = cleanAndClassMatchItemNounV253(it, cid);
            var rCol = rarColors[String(it.rarity || '').toUpperCase()] || '#94a3b8';
            var artUrl = (TU && typeof TU.getDistinctGearArtworkDataUrl === 'function') ? TU.getDistinctGearArtworkDataUrl(it) : '';
            var lvTxt = (GS52 && typeof GS52.formatItemEffectiveLevelLabel === 'function')
              ? GS52.formatItemEffectiveLevelLabel(it)
              : ('Lv. ' + Math.max(1, Number(it.itemLevel || 1)));
            var atkV = Number(it.atk || it.atkBonus || it.basePower) || 0;
            var defV = Number(it.def || it.defBonus) || 0;

            return '<div class="slot-row v11c-has-art' + (it.locked ? ' v13-item-locked' : '') + '" data-inspectbag="' + escHtmlV253(iid) + '" style="border-left:3.5px solid ' + rCol + ';cursor:pointer;flex-wrap:wrap;">' +
              '<div style="display:flex;align-items:center;min-width:0;flex:1;">' +
                (artUrl ? ('<img class="v11c-gear-art-thumb" src="' + artUrl + '" alt="" />') : '') +
                '<div style="min-width:0;">' +
                  '<div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap;">' +
                    '<span class="v12c-item-kind-pill ' + (slotKey === 'WEAPON' ? 'wpn' : 'arm') + '">' + escHtmlV253(pillLbl) + '</span>' +
                    '<strong style="color:' + rCol + ';font-size:10.7px;">' + escHtmlV253(cleanNm) + '</strong>' +
                    (it.locked ? '<span class="v13-lock-badge-red">&#128274; LOCKED</span>' : '') +
                  '</div>' +
                  '<div style="font-size:8.9px;color:#cbd5e1;">' + escHtmlV253(lvTxt) + ' &bull; +' + atkV + (cid === 'sanctum_cleric' ? ' Mend' : ' Pwr') + ' / +' + defV + ' Arm</div>' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;gap:4px;align-items:center;">' +
                '<button type="button" class="btn primary" data-v253equip="' + escHtmlV253(iid) + '" style="padding:3px 9px;font-size:9.4px;background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;">Equip</button>' +
                '<button type="button" class="btn" data-v253lock="' + escHtmlV253(iid) + '" style="padding:3px 7px;font-size:9.1px;' + (it.locked ? 'background:#991b1b;border-color:#fca5a5;color:#fff;' : '') + '">' + (it.locked ? 'Unlock' : 'Lock') + '</button>' +
              '</div>' +
            '</div>';
          }).join('');
        }
      }
    }

    /* 3. Sync Set Tracker Count & Unified Inspector Card */
    if (GS52 && typeof GS52.computeActiveHeroSetSummary === 'function') {
      var sum = GS52.computeActiveHeroSetSummary(ss, cid);
      var setCntEl = document.getElementById('gd-set-count');
      if (setCntEl) {
        setCntEl.textContent = (sum.bestSet ? (sum.bestCount + '/5 Armor Set') : '0/5 Armor Set') +
          (sum.weaponRelic ? ' + 2/2 Weapon' : '');
      }
    }
    if (forceRebuild && root.LFGPolishV242 && typeof root.LFGPolishV242.renderUnifiedSingleGearInspectorV242 === 'function') {
      if (root.LFGPolishV242.state) root.LFGPolishV242.state.lastInspectorSig = '';
      root.LFGPolishV242.renderUnifiedSingleGearInspectorV242(true);
    }
  }

  function equipInventoryItemAuthoritativelyV253(itemId) {
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!ss || !ss.profile || !itemId) return false;

    if (w && w.inCombat) {
      showCombatToastV253('Finish active combat before swapping equipped gear!');
      return false;
    }

    sanitizeProfileInventoryAndEquippedV253(ss);
    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var bag = Array.isArray(p.inventory) ? p.inventory : (p.inventory = []);

    var bIdx = -1;
    for (var i = 0; i < bag.length; i++) {
      var cand = bag[i];
      if (cand && (cand.itemId === itemId || cand.id === itemId)) {
        bIdx = i;
        break;
      }
    }
    if (bIdx < 0) return false;

    var picked = bag[bIdx];
    if (!isBagItemEquippableByHeroV253(picked, cid)) {
      showCombatToastV253('That relic belongs to another Hero Class -- store it in your House Vault!');
      return false;
    }

    var slotKey = canonicalizeEquipmentSlotKeyV253(picked);
    cleanAndClassMatchItemNounV253(picked, cid);
    picked.classId = cid;
    picked.requiredClassId = cid;

    /* Remove from Carry Bag & Swap into Equipped Slot */
    bag.splice(bIdx, 1);

    if (slotKey === 'WEAPON') {
      if (!p.equippedWeapons) p.equippedWeapons = {};
      if (!p.equippedWeaponByClass) p.equippedWeaponByClass = {};
      var prevW = p.equippedWeapons[cid];
      p.equippedWeapons[cid] = picked;
      p.equippedWeaponByClass[cid] = picked;
      if (prevW && !prevW.isRagtag && !prevW.isBareFistsPlaceholder && prevW.rarity !== 'RAGTAG_WORN' && prevW.weaponId !== 'bare_fists') {
        cleanAndClassMatchItemNounV253(prevW, cid);
        bag.unshift(prevW);
      }
    } else {
      if (!p.equippedArmor) p.equippedArmor = {};
      if (!p.equippedArmor[cid]) p.equippedArmor[cid] = {};
      var prevA = p.equippedArmor[cid][slotKey];
      p.equippedArmor[cid][slotKey] = picked;
      if (prevA && !prevA.isRagtag && prevA.rarity !== 'RAGTAG_WORN' && prevA.rarity !== 'STARTER') {
        cleanAndClassMatchItemNounV253(prevA, cid);
        bag.unshift(prevA);
      }
    }

    /* Record set discovery in Set Collection Codex if setId present */
    if (picked.setId) {
      if (!p.relicCodex) p.relicCodex = {};
      if (!p.relicCodex[picked.setId]) p.relicCodex[picked.setId] = {};
      p.relicCodex[picked.setId][slotKey] = true;
    }

    if (typeof ss.save === 'function') ss.save();

    /* Rebuild live combat stats & force 3D hero rig hot-swap without teleporting */
    if (w) {
      if (typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
      if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
      var lh = w.getLocalHero ? w.getLocalHero() : null;
      var rc = resolveRenderCoord();
      if (lh && rc && rc.heroMeshes && rc.heroMeshes.get) {
        var hMesh = rc.heroMeshes.get(lh.id);
        if (hMesh && hMesh.userData) hMesh.userData.eqSig = '';
      }
    }

    /* Update Inspector selection to the newly equipped item & force immediate DOM refresh! */
    var eqId = picked.itemId || picked.id || slotKey;
    if (root.LFGPolishV242 && root.LFGPolishV242.state) {
      root.LFGPolishV242.state.selectedInspectId = eqId;
      root.LFGPolishV242.state.lastInspectorSig = '';
    }
    if (root.LFGGearSets52 && root.LFGGearSets52.state) {
      root.LFGGearSets52.state.lastInspectedItemId = eqId;
      root.LFGGearSets52.state.armoryDirty = true;
    }
    if (root.LFGLaunchFixV241 && typeof root.LFGLaunchFixV241.countBagUpgradesForActiveClassV240 === 'function') {
      try { root.LFGLaunchFixV241.countBagUpgradesForActiveClassV240(ss); } catch (_) {}
    }

    v253.lastEquippedDomSig = '';
    v253.lastBagDomSig = '';
    refreshAllGearDrawerPanelsLiveV253(true);
    setTimeout(function () { refreshAllGearDrawerPanelsLiveV253(true); }, 25);

    var A245 = root.LFGAlphaV245;
    if (A245 && typeof A245.playProceduralCombatSfxV251 === 'function') {
      A245.playProceduralCombatSfxV251('PERFECT_BLOCK');
    }
    showCombatToastV253('Equipped [' + (picked.itemName || picked.name) + ']!');
    return true;
  }

  function installAuthoritativeGearEquipInterceptorsV253() {
    /* Wrap SaveStore.prototype.equipInventoryItemOutOfCombat so ALL callers (Loot Ticker, Auto-Equip, Inspector) trigger live UI refresh */
    var Eng = root.LFGEngine;
    var SSP = Eng && Eng.SaveStore && Eng.SaveStore.prototype;
    if (SSP && typeof SSP.equipInventoryItemOutOfCombat === 'function' && !SSP.__v253EquipWrapped) {
      SSP.__v253EquipWrapped = true;
      var origEq = SSP.equipInventoryItemOutOfCombat;
      SSP.equipInventoryItemOutOfCombat = function (itemId, inCombat) {
        if (inCombat) return { ok: false, reason: 'Cannot swap equipment during active combat.' };
        var ok = equipInventoryItemAuthoritativelyV253(itemId);
        if (ok) return { ok: true };
        var res = origEq.apply(this, arguments);
        v253.lastEquippedDomSig = '';
        v253.lastBagDomSig = '';
        setTimeout(function () { refreshAllGearDrawerPanelsLiveV253(true); }, 15);
        return res;
      };
    }

    if (typeof document === 'undefined' || document.__v253GearClicksBound) return;
    document.__v253GearClicksBound = true;

    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      /* 1. Direct 1-Tap [Equip] / [Equip Now] inside Carry Bag, Unified Inspector, or Loot Ticker */
      var eqBtn = t.closest('[data-v253equip], [data-v14quickeq], [data-equipbag], #v242-insp-equip-btn, #v13-insp-equip-btn, [data-tickeq]');
      if (eqBtn) {
        var targetId = eqBtn.getAttribute('data-v253equip') ||
          eqBtn.getAttribute('data-v14quickeq') ||
          eqBtn.getAttribute('data-equipbag') ||
          eqBtn.getAttribute('data-tickeq') || '';

        if (!targetId && (eqBtn.id === 'v242-insp-equip-btn' || eqBtn.id === 'v13-insp-equip-btn')) {
          targetId = (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.selectedInspectId) ||
            (root.LFGGearSets52 && root.LFGGearSets52.state && root.LFGGearSets52.state.lastInspectedItemId) || '';
        }

        if (targetId) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          var didEq = equipInventoryItemAuthoritativelyV253(targetId);
          if (didEq && eqBtn.hasAttribute('data-tickeq')) {
            eqBtn.textContent = 'Equipped!';
            eqBtn.disabled = true;
          }
          return;
        }
      }

      /* 2. [Lock / Unlock] toggle inside Carry Bag row */
      var lockBtn = t.closest('[data-v253lock]');
      if (lockBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var lid = lockBtn.getAttribute('data-v253lock');
        var ss = resolveSaveStore();
        if (ss && ss.profile && Array.isArray(ss.profile.inventory)) {
          var found = ss.profile.inventory.find(function (x) { return x && (x.itemId === lid || x.id === lid); });
          if (found) {
            found.locked = !found.locked;
            ss.save();
            v253.lastBagDomSig = '';
            refreshAllGearDrawerPanelsLiveV253(true);
            showCombatToastV253(found.locked ? 'Item LOCKED (protected from salvage).' : 'Item Unlocked.');
          }
        }
        return;
      }

      /* 3. [Inspect] button on Equipped Slot Row or clicking any Slot/Bag Row */
      var inspBtn = t.closest('[data-v253inspect]');
      if (inspBtn) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var iid = inspBtn.getAttribute('data-v253inspect');
        var gd = document.getElementById('gear-drawer');
        if (gd && iid) {
          if (root.LFGAlphaV244 && root.LFGAlphaV244.state) root.LFGAlphaV244.state.gearUserClickedInspect = true;
          gd.classList.add('v244-insp-active');
          if (root.LFGPolishV242 && root.LFGPolishV242.state) {
            root.LFGPolishV242.state.inspectorHidden = false;
            root.LFGPolishV242.state.selectedInspectId = iid;
            root.LFGPolishV242.state.lastInspectorSig = '';
          }
          if (root.LFGGearSets52 && root.LFGGearSets52.state) {
            root.LFGGearSets52.state.inspectorClosed = false;
            root.LFGGearSets52.state.lastInspectedItemId = iid;
          }
          refreshAllGearDrawerPanelsLiveV253(true);
          if (root.LFGPolishV242 && typeof root.LFGPolishV242.scrollGearDrawerToInspectorV242 === 'function') {
            root.LFGPolishV242.scrollGearDrawerToInspectorV242();
          }
        }
        return;
      }

      /* 4. Refresh live Gear panels whenever Gear Drawer opens or Auto-Equip / Forge / Salvage is clicked */
      if (t.closest('#armory-open-btn, #v240-autoequip-best-btn, #gd-forge-armor-btn, #gd-forge-wpn-btn, #gd-autosalvage-btn, #gd-tab-bag-btn')) {
        v253.lastEquippedDomSig = '';
        v253.lastBagDomSig = '';
        setTimeout(function () { refreshAllGearDrawerPanelsLiveV253(true); }, 25);
        setTimeout(function () { refreshAllGearDrawerPanelsLiveV253(true); }, 95);
      }
    }, true);
  }

  /* ==========================================================================
   * 9. STEP 3C: HERO LV. 5 ULTIMATE AUTO-UNLOCK & BAR SLOTTING (TOUCHME FIX!)
   * ========================================================================== */
  function enforceLevel5UltimateAutoUnlockAndSlottingV253() {
    var Eng = root.LFGEngine;
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!Eng || !Eng.SKILL_MAP || !Eng.CLASS_MAP || !ss || !ss.profile) return;

    /* 1. Ensure the first Ultimate in every Class & Weapon skill pool is gated at Lv. 5 (never Lv. 6!) */
    if (!Eng.__v253Lv5UltNormalized) {
      Eng.__v253Lv5UltNormalized = true;
      var fixPoolFirstUlt = function (ids) {
        if (!Array.isArray(ids)) return;
        for (var i = 0; i < ids.length; i++) {
          var sk = Eng.SKILL_MAP.get(ids[i]);
          if (sk && sk.isUltimate) {
            if (!sk.recUnlockLv || Number(sk.recUnlockLv) === 6 || Number(sk.unlockLevel) === 6 || Number(sk.minLevel) === 6) {
              sk.recUnlockLv = 5;
            }
            if (Number(sk.recUnlockLv) > 5) sk.recUnlockLv = 5;
            sk.unlockLevel = 5;
            sk.minLevel = 5;
            break; /* Only the 1st Ultimate per line unlocks at Lv. 5; 2nd Ultimate stays at Lv. 15 */
          }
        }
      };
      Eng.CLASS_MAP.forEach(function (cls) {
        if (cls) fixPoolFirstUlt(cls.classSkillPool || cls.classBarSkills);
      });
      if (Eng.WEAPON_MAP && typeof Eng.WEAPON_MAP.forEach === 'function') {
        Eng.WEAPON_MAP.forEach(function (wDef) {
          if (wDef) fixPoolFirstUlt(wDef.weaponSkillPool || wDef.weaponBarSkills);
        });
      }
    }

    /* 2. Auto-unlock & slot Ultimate [R] (Slot index 4) for the active hero as soon as they reach Lv. 5+ */
    var cid = ss.profile.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
    if (!cp) return;
    var heroLv = Math.max(1, Number(cp.level) || 1);

    /* Scrub any misleading "Unlocks at Lv. 6" HUD tooltip/label on the Ultimate button */
    if (typeof document !== 'undefined') {
      var ultBtn = document.querySelector('#skill-buttons-container .skill-btn.ult');
      if (ultBtn) {
        if (ultBtn.title && ultBtn.title.indexOf('Lv. 6') >= 0) {
          ultBtn.title = ultBtn.title.replace(/Lv\.\s*6/g, 'Lv. 5');
        }
        var uLbl = ultBtn.querySelector('.sk-lbl');
        if (uLbl && /Lv\.?\s*6/i.test(uLbl.textContent || '')) {
          uLbl.textContent = heroLv >= 5 ? 'ULT' : 'Lv.5';
        }
      }
      var skModal = document.getElementById('skills-modal');
      if (skModal && skModal.classList.contains('active')) {
        var nodes = skModal.querySelectorAll('span, div, button');
        for (var ni = 0; ni < nodes.length; ni++) {
          var nd = nodes[ni];
          if (nd.children && nd.children.length > 0) continue;
          var tx = nd.textContent || '';
          if (/Unlocks\s+(?:at\s+)?Lv\.?\s*6\b/i.test(tx)) {
            nd.textContent = tx.replace(/Unlocks\s+(at\s+)?Lv\.?\s*6\b/gi, 'Unlocks $1Lv. 5');
          }
        }
      }
    }

    if (heroLv < 5) return;

    var eqWObj = ss.profile.equippedWeapons && ss.profile.equippedWeapons[cid];
    var eqWpnId = (eqWObj && (eqWObj.weaponId || eqWObj.weaponArchetypeId)) || '';
    var checkKey = cid + ':' + heroLv + ':' + eqWpnId;
    if (v253.lv5UltSyncedKey === checkKey && cp.bar1Skills && cp.bar1Skills[4]) return;
    v253.lv5UltSyncedKey = checkKey;

    var cls = Eng.CLASS_MAP.get(cid);
    if (!cls) return;
    if (!cp.unlockedSkills) cp.unlockedSkills = {};
    if (!cp.abilityRanks) cp.abilityRanks = {};
    if (!Array.isArray(cp.bar1Skills) || cp.bar1Skills.length < 5) cp.bar1Skills = [null, null, null, null, null];
    if (!Array.isArray(cp.bar2Skills) || cp.bar2Skills.length < 5) cp.bar2Skills = [null, null, null, null, null];

    var findFirstLv5Ult = function (poolIds) {
      if (!Array.isArray(poolIds)) return null;
      for (var i = 0; i < poolIds.length; i++) {
        var s = Eng.SKILL_MAP.get(poolIds[i]);
        if (s && s.isUltimate && Math.max(1, Number(s.recUnlockLv || 5)) <= heroLv) {
          return s.skillId || poolIds[i];
        }
      }
      return null;
    };

    var classUltId = findFirstLv5Ult(cls.classSkillPool || cls.classBarSkills);
    var wDef = (eqWpnId && eqWpnId !== 'bare_fists' && Eng.WEAPON_MAP) ? Eng.WEAPON_MAP.get(eqWpnId) : null;
    var wpnUltId = wDef ? findFirstLv5Ult(wDef.weaponSkillPool || wDef.weaponBarSkills) : null;

    var changed = false;
    if (classUltId && !cp.unlockedSkills[classUltId]) {
      cp.unlockedSkills[classUltId] = true;
      cp.abilityRanks[classUltId] = Math.max(1, Number(cp.abilityRanks[classUltId]) || 1);
      changed = true;
    }
    if (wpnUltId && !cp.unlockedSkills[wpnUltId]) {
      cp.unlockedSkills[wpnUltId] = true;
      cp.abilityRanks[wpnUltId] = Math.max(1, Number(cp.abilityRanks[wpnUltId]) || 1);
      changed = true;
    }
    if (classUltId && !cp.bar1Skills[4]) {
      cp.bar1Skills[4] = classUltId;
      changed = true;
    }
    if ((wpnUltId || classUltId) && !cp.bar2Skills[4]) {
      cp.bar2Skills[4] = wpnUltId || classUltId;
      changed = true;
    }

    if (changed) {
      if (typeof ss.save === 'function') ss.save();
      if (w && !w.inCombat && typeof w.rebuildPartyFromProfile === 'function') {
        w.rebuildPartyFromProfile();
      }
      var ultObj = Eng.SKILL_MAP.get(classUltId || wpnUltId);
      if (ultObj) {
        showCombatToastV253('Level 5 Ultimate Ready: [' + (ultObj.displayName || 'Ultimate') + '] slotted on [R]!');
      }
    }
  }

  /* ==========================================================================
   * 10. STEP 3D: INSTANT FIRST-INPUT PASSIVE MUSIC & CONTROLLER WAKE TOAST
   * ========================================================================== */
  function kickPassiveMusicOnFirstInteractionV253() {
    var aud = root.LFGAudio;
    if (!aud || aud.muted || Number(aud.volume) <= 0.005) return;

    var A245 = root.LFGAlphaV245;
    if (A245 && A245.state) A245.state.audioEverUnlocked = true;
    aud.unlocked = true;

    if (root.LFGPolishV242 && typeof root.LFGPolishV242.forceKickActiveAudioDeckV242 === 'function') {
      root.LFGPolishV242.forceKickActiveAudioDeckV242(false);
    }

    var deck = aud.decks && aud.decks[aud.activeDeckIdx];
    if (!aud.currentTrackId && typeof aud.playTrack === 'function') {
      var w = resolveWorld();
      var isDng = !!(w && (w.zone === 'DUNGEON' || w.zone === 'TRIAL'));
      var startTid = isDng
        ? 'BOSS_MAJOR_DUNGEON'
        : (aud.pendingTrackId || aud._activeWorldTrackId ||
          (typeof aud._popNextWorldTrack === 'function' ? aud._popNextWorldTrack() : 'WORLD_REG_01'));
      aud.pendingTrackId = null;
      aud.playTrack(startTid, { forceRestart: false, fadeMs: 320 });
      deck = aud.decks && aud.decks[aud.activeDeckIdx];
    }

    if (deck && deck.paused) {
      var p = deck.play();
      if (p && typeof p.catch === 'function') {
        p.catch(function () { /* Browser still waiting for trusted click/keydown gesture */ });
      } else {
        v253.firstMusicKicked = true;
      }
    } else if (deck && !deck.paused) {
      v253.firstMusicKicked = true;
    }
  }

  function pollAndAnnounceGamepadWakeV253() {
    if (!root.navigator || typeof root.navigator.getGamepads !== 'function') return;
    var pads = null;
    try { pads = root.navigator.getGamepads(); } catch (_) { return; }
    if (!pads) return;

    for (var i = 0; i < pads.length; i++) {
      var gp = pads[i];
      if (!gp || !gp.connected) continue;

      var gpKey = String(gp.index) + ':' + String(gp.id || 'Controller');
      if (!v253.announcedGamepads[gpKey]) {
        v253.announcedGamepads[gpKey] = true;
        v253.activeGamepadConnected = true;
        var idLow = String(gp.id || '').toLowerCase();
        var brand = /dualsense|dualshock|054c|playstation|wireless controller/i.test(idLow)
          ? 'PS5 / PlayStation Controller'
          : (/xbox|xinput|045e/i.test(idLow) ? 'Xbox Controller' : 'Gamepad Controller');
        showCombatToastV253(brand + ' Connected -- Left Stick Move | Right Stick Camera | R2 Attack!');
        var wakePill = typeof document !== 'undefined' ? document.getElementById('gamepad-wake-pill') : null;
        if (wakePill) {
          wakePill.style.borderColor = '#4ade80';
          wakePill.style.color = '#86efac';
          wakePill.textContent = 'ACTIVE: ' + brand + ' (' + (gp.id || 'Standard Mapping') + ') -- Ready!';
        }
      }

      /* Detect any active button press or stick push on the controller to auto-kick WebAudio & HUD mode */
      var anyPressed = false;
      if (gp.buttons) {
        for (var bi = 0; bi < gp.buttons.length; bi++) {
          var b = gp.buttons[bi];
          if (b && (b.pressed || Number(b.value) > 0.35)) { anyPressed = true; break; }
        }
      }
      if (!anyPressed && gp.axes) {
        for (var ai = 0; ai < Math.min(4, gp.axes.length); ai++) {
          if (Math.abs(Number(gp.axes[ai]) || 0) > 0.32) { anyPressed = true; break; }
        }
      }

      if (anyPressed) {
        var b2 = gp.buttons && gp.buttons[2];
        var b2Down = !!(b2 && (b2.pressed || Number(b2.value) > 0.55));
        if (b2Down && !v253.__prevGpBellBtn && v253.choirCharges >= 2) {
          var wBell = resolveWorld();
          if (wBell && wBell.inCombat && !wBell.pausedByStartMenu) {
            triggerBottomRightChoirBellTollV253();
          }
        }
        v253.__prevGpBellBtn = b2Down;

        var now = Date.now();
        if (now - v253.lastGamepadWakeKickMs > 1200) {
          v253.lastGamepadWakeKickMs = now;
          kickPassiveMusicOnFirstInteractionV253();
          if (typeof document !== 'undefined' && document.body) {
            var ss = resolveSaveStore();
            var stSet = (ss && ss.profile && ss.profile.settings) || {};
            var hudPref = String(stSet.inputHudMode || stSet.hudLayoutMode || 'AUTO').toUpperCase();
            if (hudPref === 'AUTO' || hudPref === 'GAMEPAD_PS5' || hudPref === 'GAMEPAD_XBOX' || hudPref === 'CONTROLLER') {
              document.body.classList.add('desktop-mmo-hud');
              var isPs = /dualsense|dualshock|054c|playstation|wireless controller/i.test(String(gp.id || ''));
              var glyphPref = String(stSet.controllerGlyphMode || 'AUTO').toUpperCase();
              var usePs5 = (glyphPref === 'PS5') || (glyphPref === 'AUTO' && isPs);
              var isPresetB = (stSet.gamepadPreset === 'PRESET_B_BUMPER');
              var labels = usePs5
                ? (isPresetB ? ['SQ', 'TRI', 'CIR', 'X', 'R1'] : ['SQ', 'TRI', 'CIR', 'L1', 'L1+R1'])
                : (isPresetB ? ['X', 'Y', 'B', 'A', 'RB'] : ['X', 'Y', 'B', 'LB', 'LB+RB']);
              var sBtns = document.querySelectorAll('#skill-buttons-container .skill-btn');
              for (var gi = 0; gi < sBtns.length && gi < labels.length; gi++) {
                var badge = sBtns[gi].querySelector('.sk-keycap');
                if (!badge) {
                  badge = document.createElement('span');
                  badge.className = 'sk-keycap';
                  sBtns[gi].appendChild(badge);
                }
                if (badge.textContent !== labels[gi]) badge.textContent = labels[gi];
                badge.style.display = 'inline-block';
              }
            }
          }
        }
      } else {
        v253.__prevGpBellBtn = false;
      }
    }
  }

  function installFirstInputMusicAndControllerListenersV253() {
    if (typeof document === 'undefined' || root.__v253FirstInputBound) return;
    root.__v253FirstInputBound = true;

    var onAnyUserGesture = function () {
      if (!v253.firstMusicKicked) {
        kickPassiveMusicOnFirstInteractionV253();
      } else {
        var aud = root.LFGAudio;
        var deck = aud && aud.decks && aud.decks[aud.activeDeckIdx];
        if (aud && !aud.muted && Number(aud.volume) > 0.01 && (!aud.currentTrackId || (deck && deck.paused && !aud._fadeRaf))) {
          kickPassiveMusicOnFirstInteractionV253();
        }
      }
    };

    root.addEventListener('pointerdown', onAnyUserGesture, { capture: true, passive: true });
    root.addEventListener('click', onAnyUserGesture, { capture: true, passive: true });
    root.addEventListener('touchstart', onAnyUserGesture, { capture: true, passive: true });
    root.addEventListener('keydown', onAnyUserGesture, true);

    root.addEventListener('gamepadconnected', function () {
      pollAndAnnounceGamepadWakeV253();
      onAnyUserGesture();
    });
    root.addEventListener('gamepaddisconnected', function (ev) {
      var gp = ev && ev.gamepad;
      if (gp) {
        var gpKey = String(gp.index) + ':' + String(gp.id || 'Controller');
        delete v253.announcedGamepads[gpKey];
      }
      showCombatToastV253('Controller Disconnected -- Touch / Keyboard & Mouse Active.');
    });
  }

  /* ==========================================================================
   * 11. STEP 4: PWA SERVICE WORKER (?v=253) REGISTRATION & CACHE INVALIDATION
   * ========================================================================== */
  function enforceServiceWorkerV253() {
    if (!root.navigator || !('serviceWorker' in root.navigator) || !root.location) return;
    var sw = root.navigator.serviceWorker;
    if (!sw) return;

    var nativeReg = (root.ServiceWorkerContainer &&
      root.ServiceWorkerContainer.prototype &&
      root.ServiceWorkerContainer.prototype.register) || null;

    if (nativeReg && !sw.__v253RegisterWrapped) {
      sw.__v253RegisterWrapped = true;
      sw.register = function (scriptUrl, opts) {
        var cleanUrl = String(scriptUrl || './lfg_sw.js');
        if (cleanUrl.indexOf('lfg_sw.js') >= 0) {
          cleanUrl = './lfg_sw.js?v=253';
        }
        return nativeReg.call(sw, cleanUrl, opts);
      };
    }

    var proto = String(root.location.protocol || '');
    var host = String(root.location.hostname || '');
    if (!v253.sw253Registered && (proto === 'https:' || host === 'localhost' || host === '127.0.0.1')) {
      v253.sw253Registered = true;
      try {
        if (nativeReg) nativeReg.call(sw, './lfg_sw.js?v=253').catch(function () {});
        else if (typeof sw.register === 'function') sw.register('./lfg_sw.js?v=253').catch(function () {});
      } catch (_) {}
    }
  }

  /* ==========================================================================
   * 12. MASTER RENDER & SIMULATION WIRING (STEPS 1, 2, 3 & 4)
   * ========================================================================== */
  function installAllHooksV253() {
    installExpressiveStaffCastAnimationV253();
    installActionCombatMechanicsOverhaulV253();
    installAuthoritativeGearEquipInterceptorsV253();
    installFirstInputMusicAndControllerListenersV253();

    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && !CWP.__v253Step2WorldStepHooked) {
      var curStep = CWP.step || CWP.stepTick;
      if (curStep) {
        CWP.__v253Step2WorldStepHooked = true;
        var prevStep = curStep;
        var v253WorldStep = function (dt) {
          var out = prevStep.apply(this, arguments);
          var stepDt = Math.min(0.06, Math.max(0.016, Number(dt) || 0.033));
          var lh = this.getLocalHero ? this.getLocalHero() : null;
          if (lh && (Number(lh.__v086WeaveWindow) || 0) > 0) {
            lh.__v086WeaveWindow = Math.max(0, Number(lh.__v086WeaveWindow) - stepDt);
          }
          stepTacticalCompanionCombatSpreadV253(this, stepDt);
          return out;
        };
        if (CWP.step) CWP.step = v253WorldStep;
        else CWP.stepTick = v253WorldStep;
      }
    }

    var HudMod = root.LFGRenderHud;
    var RC = HudMod && HudMod.RenderCoordinator3D;
    if (RC && RC.prototype && !RC.prototype.__v253Step1Hooked) {
      RC.prototype.__v253Step1Hooked = true;
      var prevSync = RC.prototype.syncAndRender;
      RC.prototype.syncAndRender = function (world, dt, interpAlpha) {
        if (this.scene) {
          lockSceneFogOffAndStabilizeLightingV253(this.scene);
        }
        var out = prevSync.apply(this, arguments);
        if (this.scene) {
          syncLocalHeroPresenceCrestAndCompanionFadeV253(this.scene, world, dt);
          step3dSpellPoolAndHitFlashesV253(world, dt);
        }
        syncBottomRightChoirBellDockV253();
        pollAndAnnounceGamepadWakeV253();
        installZeroFlashNpcContextPillGuardV253();
        declutterOverlappingCourtyardNpcTagsV253();
        checkAndReleasePostDrawerFreezeV253();
        return out;
      };
    }

    var wm = resolveWorldMgr();
    if (wm && wm.lastScene) lockSceneFogOffAndStabilizeLightingV253(wm.lastScene);
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    if (P1 && P1.scene) lockSceneFogOffAndStabilizeLightingV253(P1.scene);
    var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
    if (P2 && P2.mainScene) lockSceneFogOffAndStabilizeLightingV253(P2.mainScene);
  }

  function runHotfixV253Tick() {
    enforceServiceWorkerV253();
    injectStep2ChoirAndWeaveStylesV253();
    ensure60FpsDefaultUnlockedV253();
    installAllHooksV253();
    sanitizeProfileInventoryAndEquippedV253(resolveSaveStore());
    refreshAllGearDrawerPanelsLiveV253(false);
    enforceLevel5UltimateAutoUnlockAndSlottingV253();
    pollAndAnnounceGamepadWakeV253();
    syncBottomRightChoirBellDockV253();
    installZeroFlashNpcContextPillGuardV253();
    checkAndReleasePostDrawerFreezeV253();
  }

  function bootHotfixV253() {
    runHotfixV253Tick();
    setTimeout(runHotfixV253Tick, 420);
    setTimeout(runHotfixV253Tick, 1100);
    setInterval(runHotfixV253Tick, 1000);
  }

  root.LFGHotfixV253 = {
    version: 'Alpha-1.0.0-V253',
    state: v253,
    lockSceneFogOffAndStabilizeLightingV253: lockSceneFogOffAndStabilizeLightingV253,
    ensure60FpsDefaultUnlockedV253: ensure60FpsDefaultUnlockedV253,
    checkAndReleasePostDrawerFreezeV253: checkAndReleasePostDrawerFreezeV253,
    triggerBottomRightChoirBellTollV253: triggerBottomRightChoirBellTollV253,
    addChoirBellChargeV253: addChoirBellChargeV253,
    spawn3dTravelingSpellBoltV253: spawn3dTravelingSpellBoltV253,
    spawn3dImpactPillarV253: spawn3dImpactPillarV253,
    equipInventoryItemAuthoritativelyV253: equipInventoryItemAuthoritativelyV253,
    refreshAllGearDrawerPanelsLiveV253: refreshAllGearDrawerPanelsLiveV253,
    cleanAndClassMatchItemNounV253: cleanAndClassMatchItemNounV253,
    enforceLevel5UltimateAutoUnlockAndSlottingV253: enforceLevel5UltimateAutoUnlockAndSlottingV253,
    enforceServiceWorkerV253: enforceServiceWorkerV253
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () { setTimeout(bootHotfixV253, 415); });
    } else {
      setTimeout(bootHotfixV253, 415);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
