/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 UNIFIED OPEN BETA LAUNCH PATCH (?v=240)
 * Architecture: Crash-Safe 4-Step Verified Rollout (PB-GAME-POLISH-001, DEC-105)
 *
 * STEP 1 OF 4 (CORE STABILITY, BACKGROUND-TAB WEBGL RECOVERY, DUNGEON FREEZE
 *              GUARD, CENTER-ARENA AI TANK & CLEAN TOME FOOTER + AUTO-SAVE):
 * - 1A. Background-Tab Black Screen Auto-Recovery: Auto-saves live checkpoint
 *       on visibilitychange(hidden)/pagehide; on foreground return, purges dead
 *       PMREM envMap / offscreen RenderTargets, triggers context restore, and
 *       hot-swaps a fresh #webgl-canvas + WebGLRenderer in-place if Android
 *       Chrome refuses to restore the evicted GPU context within 850ms.
 * - 1B. Dungeon Beat 2 Freeze Guard & NaN Ground-Zone Fix: Normalizes 2-arg vs.
 *       3-arg updateGroundZoneMesh(grp, gz, clockTime) calls so sprites never
 *       compute NaN transforms, and crash-isolates PixelSkillVfxSystem.update.
 * - 1C. Authoritative [Unstick] (DUNGEON + HOME + CAMP) & Combat-Safe [Leave
 *       Dungeon]: Unlocks instant dungeon exit even mid-combat or mid-freeze,
 *       and adds a dedicated center-nave DUNGEON unstick safe-spot (0, 6.8).
 * - 1D. Dungeon AI Tank Center-Arena Pull: Guides AI Ironclad Vanguard toward
 *       center nave (x = 0, z = -1.6) and leashes drifting bosses/packs inward.
 * - 1E. Clean Top-Right HUD & Tome Bottom Row: Permanently removes floating
 *       top-right [UNSTICK | EXIT MENU] & Sparring buttons so modal headers
 *       and location plates are never covered; mounts compact [Unstick] |
 *       [Hero Select] | [Exit Menu] at the bottom of Tome with guaranteed save.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_LAUNCH_FIX_V242_APPLIED__) return;
  root.__LFG_LAUNCH_FIX_V242_APPLIED__ = true;
  root.__LFG_LAUNCH_FIX_V241_APPLIED__ = true;
  root.__LFG_LAUNCH_FIX_V240_APPLIED__ = true;
  root.__LFG_LAUNCH_FIX_V239_APPLIED__ = true;
  root.__LFG_LAUNCH_FIX_V238_APPLIED__ = true;
  root.__LFG_LAUNCH_FIX_V237_APPLIED__ = true;

  /* Capture native WebGLRenderer reference before or through single-context wrapper */
  var OrigWebGLRendererRef = (root.THREE && root.THREE.WebGLRenderer) || null;

  var v240 = {
    world: null,
    saveStore: null,
    listeningActionKey: null,
    activeCodexChapter: 'FIRST_BELL',
    selectedFurnUid: null,
    tapStart: null,
    toastTimer: null,
    compState: {},
    squadYaw: null,
    contZoom: 1.0,
    contPanX: 0.0,
    contPanY: 0.0,
    contDragging: false,
    contMoved: false,
    contStartX: 0,
    contStartY: 0,
    contPanStartX: 0,
    contPanStartY: 0,
    contTouches: {},
    contPinchDist: 0,
    contPinchZoom: 1.0,
    recoveringContext: false,
    hotSwapCount: 0,
    lastFgCheckMs: 0,
    lastUiSyncMs: 0,
    empCustomStage: null,
    snapRT: null,
    snapBuf: null,
    snapCv: null,
    thumbsPurged: false,
    npcSlotById: {},
    raycaster: null,
    ndcVec: null,
    floorPlane: null,
    hitVec: null
  };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function fnvHash(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function shortestAngleDelta(fromRad, toRad) {
    var d = ((toRad - fromRad + Math.PI) % (Math.PI * 2));
    if (d < 0) d += Math.PI * 2;
    return d - Math.PI;
  }

  function shortestAngleStep(fromRad, toRad, t) {
    return fromRad + shortestAngleDelta(fromRad, toRad) * Math.min(1.0, Math.max(0.0, t));
  }

  function isStartMenuOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  function resolveWorld() {
    if (v240.world) return v240.world;
    var c1 = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state && root.LFGPerfSpar11A.state.world;
    var c2 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c3 = root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.world;
    var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    var c5 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.world;
    v240.world = c1 || c2 || c3 || c4 || c5 || null;
    if (v240.world && v240.world.saveStore && !v240.saveStore) {
      v240.saveStore = v240.world.saveStore;
    }
    return v240.world;
  }

  function resolveSaveStore() {
    if (v240.saveStore) return v240.saveStore;
    var w = resolveWorld();
    if (w && w.saveStore) {
      v240.saveStore = w.saveStore;
      return v240.saveStore;
    }
    var s1 = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state && root.LFGPerfSpar11A.state.saveStore;
    var s2 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
    var s3 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.saveStore;
    v240.saveStore = s1 || s2 || s3 || null;
    return v240.saveStore;
  }

  function resolveWorldMgr() {
    return (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.worldMgr) ||
      (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.worldMgr) ||
      (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr) ||
      (root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.worldMgr) ||
      (root.LFGPatchV085_3D && root.LFGPatchV085_3D.state && root.LFGPatchV085_3D.state.worldMgr) ||
      null;
  }

  function getActiveHeroLevel(ss) {
    var store = ss || resolveSaveStore();
    if (!store || !store.profile) return 1;
    var cid = store.profile.activeClassId || 'ironclad_vanguard';
    var cp = store.getClassProgress ? store.getClassProgress(cid) : { level: 1 };
    return Math.max(1, Number(cp && cp.level) || 1);
  }

  function showToast(msg) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  function saveAllProgressNow(silent) {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    try {
      if (w && typeof w.captureLiveWorldCheckpoint === 'function') {
        var cam = (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera) ||
                  (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.camera);
        var yaw = 0;
        if (cam && cam.matrixWorld && cam.matrixWorld.elements) {
          yaw = Math.atan2(-cam.matrixWorld.elements[8], -cam.matrixWorld.elements[10]);
        }
        w.captureLiveWorldCheckpoint(true, yaw);
      }
    } catch (_) {}
    try {
      if (ss && typeof ss.save === 'function') ss.save();
    } catch (_) {}
    if (!silent) showToast('Progress Saved!');
  }

  /* ==========================================================================
   * STEP 1A: BACKGROUND-TAB BLACK SCREEN RECOVERY & IN-PLACE WEBGL HOT-SWAP
   * ========================================================================== */
  function markTexturesAndMaterialsForGpuReupload(scene, wm) {
    var touchTex = function (tx) {
      if (tx && typeof tx === 'object' && (tx.isTexture || tx.image || tx.mipmaps)) {
        tx.needsUpdate = true;
      }
    };
    var scanDict = function (obj) {
      if (!obj || typeof obj !== 'object') return;
      Object.keys(obj).forEach(function (k) {
        var v = obj[k];
        if (!v) return;
        touchTex(v);
        if (typeof v === 'object') {
          touchTex(v.map);
          touchTex(v.normalMap);
          touchTex(v.roughnessMap);
          touchTex(v.aoMap);
          touchTex(v.emissiveMap);
        }
      });
    };
    if (wm) {
      scanDict(wm.wTex);
      scanDict(wm.pbrLib);
      if (wm.pbrLib) wm.pbrLib.envMap = null;
    }
    if (root.LFGOpenWorld && root.LFGOpenWorld.state) {
      scanDict(root.LFGOpenWorld.state.splatTexCache);
      scanDict(root.LFGOpenWorld.state.microDetailMaps);
    }
    if (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state) {
      scanDict(root.LFGPhase2NextGen.state.detailTextures);
    }
    if (root.LFGVfxCompass && root.LFGVfxCompass.state) {
      scanDict(root.LFGVfxCompass.state.smoothAtlas);
    }
    if (scene && typeof scene.traverse === 'function') {
      scene.traverse(function (n) {
        if (!n || !n.material) return;
        var mats = Array.isArray(n.material) ? n.material : [n.material];
        for (var i = 0; i < mats.length; i++) {
          var m = mats[i];
          if (!m) continue;
          m.needsUpdate = true;
          touchTex(m.map);
          touchTex(m.normalMap);
          touchTex(m.roughnessMap);
          touchTex(m.emissiveMap);
        }
      });
    }
  }

  function rebuildGpuStateAfterRestore() {
    var wm = resolveWorldMgr();
    var w = resolveWorld();
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
    var PS = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state;

    /* Purge invalidated offscreen WebGLRenderTargets (prevents black PBR surfaces on mobile resume) */
    if (P1) P1.envMapTex = null;
    if (PS) {
      PS.sharedThumbRT = null;
      PS.sharedThumbBuf = null;
    }
    if (v240.empCustomStage && v240.empCustomStage.rt) {
      v240.empCustomStage.rt = null;
    }
    v240.snapRT = null;
    if (P2) {
      P2.composer = null;
      P2.renderPass = null;
      P2.bloomPass = null;
      P2.bloomEnabled = false;
      P2.shadowConfigured = false;
      P2.grassRegionBuilt = null;
      P2.chestsBuiltRegion = null;
      P2.glbEpoch = (Number(P2.glbEpoch) || 0) + 1;
    }
    if (root.LFGQuestsNpcs && root.LFGQuestsNpcs.state) {
      root.LFGQuestsNpcs.state.npcBuiltRegion = null;
    }
    if (root.LFGOverlandSim && root.LFGOverlandSim.state) {
      root.LFGOverlandSim.state.nodesBuiltForRegion = null;
    }
    s10dDoorResetIfNeeded();

    var scene = (wm && wm.lastScene) || (P1 && P1.scene) || (P2 && P2.mainScene) || null;
    if (scene) {
      scene.environment = null;
    }
    markTexturesAndMaterialsForGpuReupload(scene, wm);

    if (wm && wm.renderer) {
      wm.renderer.shadowMap.enabled = true;
      wm.renderer.shadowMap.needsUpdate = true;
      var vw = Math.max(320, Number(root.innerWidth) || 800);
      var vh = Math.max(240, Number(root.innerHeight) || 450);
      var isMob = !!(root.LFGPerfSpar11A && root.LFGPerfSpar11A.isMobileOrTouchViewport && root.LFGPerfSpar11A.isMobileOrTouchViewport());
      var dpr = isMob ? Math.min(Number(root.devicePixelRatio) || 1, 1.35) : Math.min(Number(root.devicePixelRatio) || 1, 2);
      if (typeof wm.renderer.setPixelRatio === 'function') wm.renderer.setPixelRatio(dpr);
      if (typeof wm.renderer.setSize === 'function') wm.renderer.setSize(vw, vh);
    }

    if (wm && wm.lastWorldGroup && wm.lastScene && typeof wm.buildZone === 'function') {
      try { wm.buildZone(wm.lastWorldGroup, wm.lastScene, (w && w.zone) || 'CAMP'); } catch (_) {}
    }
    try { root.dispatchEvent(new Event('resize')); } catch (_) {}
  }

  function s10dDoorResetIfNeeded() {
    if (root.LFGEstates18 && root.LFGEstates18.state) {
      root.LFGEstates18.state.builtCityDoorsRegion = null;
    }
  }

  function hotSwapFreshWebglCanvasAndRenderer() {
    if (typeof document === 'undefined' || !root.THREE) return false;
    var T = root.THREE;
    var wm = resolveWorldMgr();
    if (!wm || v240.hotSwapCount >= 5) return false;

    var oldCanvas = document.getElementById('webgl-canvas');
    if (!oldCanvas || !oldCanvas.parentNode) return false;

    var newCanvas = document.createElement('canvas');
    newCanvas.id = 'webgl-canvas';
    newCanvas.style.cssText = oldCanvas.style.cssText;
    oldCanvas.parentNode.replaceChild(newCanvas, oldCanvas);

    var Ctor = T.WebGLRenderer || OrigWebGLRendererRef;
    var newGl = null;
    try {
      newGl = new Ctor({ canvas: newCanvas, antialias: true, powerPreference: 'high-performance' });
    } catch (_) {
      return false;
    }

    v240.hotSwapCount++;
    v240.recoveringContext = false;

    var isMob = !!(root.LFGPerfSpar11A && root.LFGPerfSpar11A.isMobileOrTouchViewport && root.LFGPerfSpar11A.isMobileOrTouchViewport());
    var dpr = isMob ? Math.min(Number(root.devicePixelRatio) || 1, 1.35) : Math.min(Number(root.devicePixelRatio) || 1, 2);
    if (typeof newGl.setPixelRatio === 'function') newGl.setPixelRatio(dpr);
    if (typeof newGl.setSize === 'function') newGl.setSize(Math.max(320, root.innerWidth || 800), Math.max(240, root.innerHeight || 450));
    if (newGl.shadowMap) {
      newGl.shadowMap.enabled = true;
      if (T.PCFSoftShadowMap) newGl.shadowMap.type = T.PCFSoftShadowMap;
    }
    if (T.ACESFilmicToneMapping) {
      newGl.toneMapping = T.ACESFilmicToneMapping;
      newGl.toneMappingExposure = 1.08;
    }

    wm.renderer = newGl;
    if (root.LFGPhase1Master && root.LFGPhase1Master.state) root.LFGPhase1Master.state.renderer = newGl;
    if (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state) root.LFGPhase2NextGen.state.renderer = newGl;
    if (root.LFGHybridEso && root.LFGHybridEso.state) root.LFGHybridEso.state.renderer = newGl;
    if (root.LFGPerfSpar11A && root.LFGPerfSpar11A.state) root.LFGPerfSpar11A.state.mainWebglRenderer = newGl;

    bindCanvasContextEvents(newCanvas);
    rebuildGpuStateAfterRestore();
    showToast('3D View Restored Seamlessly!');
    return true;
  }

  function checkAndRecoverLostWebglOnForeground() {
    if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
    var wm = resolveWorldMgr();
    var renderer = (wm && wm.renderer) || (root.LFGPerfSpar11A && root.LFGPerfSpar11A.state && root.LFGPerfSpar11A.state.mainWebglRenderer);
    if (!renderer || typeof renderer.getContext !== 'function') return;

    var gl = null;
    try { gl = renderer.getContext(); } catch (_) {}
    var isLost = !gl || (typeof gl.isContextLost === 'function' && gl.isContextLost());
    if (!isLost) return;

    if (!v240.recoveringContext) {
      v240.recoveringContext = true;
      try {
        var ext = gl && gl.getExtension && gl.getExtension('WEBGL_lose_context');
        if (ext && typeof ext.restoreContext === 'function') ext.restoreContext();
      } catch (_) {}

      setTimeout(function () {
        if (typeof document !== 'undefined' && document.visibilityState === 'hidden') {
          v240.recoveringContext = false;
          return;
        }
        var wm2 = resolveWorldMgr();
        var r2 = (wm2 && wm2.renderer) || (root.LFGPerfSpar11A && root.LFGPerfSpar11A.state && root.LFGPerfSpar11A.state.mainWebglRenderer);
        var g2 = (r2 && typeof r2.getContext === 'function') ? r2.getContext() : null;
        if (!g2 || (typeof g2.isContextLost === 'function' && g2.isContextLost())) {
          hotSwapFreshWebglCanvasAndRenderer();
        } else {
          v240.recoveringContext = false;
          rebuildGpuStateAfterRestore();
        }
      }, 850);
    }
  }

  function bindCanvasContextEvents(cv) {
    if (!cv || cv.__v240CtxBound) return;
    cv.__v240CtxBound = true;
    cv.addEventListener('webglcontextlost', function (ev) {
      ev.preventDefault();
      saveAllProgressNow(true);
    }, false);
    cv.addEventListener('webglcontextrestored', function () {
      v240.recoveringContext = false;
      setTimeout(rebuildGpuStateAfterRestore, 60);
    }, false);
  }

  function installBackgroundTabAndContextRecovery() {
    if (typeof document === 'undefined') return;
    var cv = document.getElementById('webgl-canvas');
    if (cv) bindCanvasContextEvents(cv);

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        saveAllProgressNow(true);
      } else {
        setTimeout(checkAndRecoverLostWebglOnForeground, 120);
        setTimeout(checkAndRecoverLostWebglOnForeground, 980);
      }
    });
    root.addEventListener('pagehide', function () { saveAllProgressNow(true); });
    root.addEventListener('pageshow', function () { setTimeout(checkAndRecoverLostWebglOnForeground, 140); });
    root.addEventListener('focus', function () { setTimeout(checkAndRecoverLostWebglOnForeground, 180); });
  }

  /* ==========================================================================
   * STEP 1B & 1C: DUNGEON FREEZE GUARD, AUTHORITATIVE [UNSTICK] (ALL ZONES),
   *               COMBAT-SAFE [LEAVE DUNGEON] & GUARANTEED-SAVE [EXIT MENU]
   * ========================================================================== */
  function installDungeonGroundZoneAndVfxCrashGuards() {
    var WorldMod = root.LFGWorld;
    if (!WorldMod || WorldMod.__v240GzSafe) return;
    WorldMod.__v240GzSafe = true;

    /* Handles both (grp, clockTime) AND (grp, gzObj, clockTime) so cyc is NEVER NaN! */
    var safeUpdateGz = function (grp, gzOrClock, maybeClock) {
      if (!grp || !grp.userData || !Array.isArray(grp.userData.animatedSprites)) return;
      var ct = (typeof maybeClock === 'number' && Number.isFinite(maybeClock))
        ? maybeClock
        : ((typeof gzOrClock === 'number' && Number.isFinite(gzOrClock)) ? gzOrClock : (Date.now() * 0.001));
      var arr = grp.userData.animatedSprites;
      for (var i = 0; i < arr.length; i++) {
        var it = arr[i];
        if (!it || !it.sprite) continue;
        var cyc = ((ct * 1.45 + (it.phase || 0)) % 1.0);
        if (cyc < 0) cyc += 1.0;
        it.sprite.position.y = 0.26 + cyc * (it.maxH || 1.35);
        it.sprite.position.x = (it.baseX || 0) + Math.sin(ct * 3.8 + (it.phase || 0)) * 0.14;
        it.sprite.position.z = (it.baseZ || 0) + Math.cos(ct * 3.2 + (it.phase || 0)) * 0.14;
        var fade = Math.sin(cyc * Math.PI);
        if (it.sprite.material) it.sprite.material.opacity = (it.baseOp || 0.85) * (0.28 + 0.72 * fade);
        var sc = (it.baseSc || 0.85) * (0.78 + 0.36 * fade);
        it.sprite.scale.set(sc, sc * 1.12, 1);
      }
    };
    WorldMod.updateGroundZoneMesh = safeUpdateGz;
    var GWM = WorldMod.GothicWorldManager || WorldMod.WorldSceneManager;
    if (GWM && GWM.prototype) GWM.prototype.updateGroundZoneMesh = safeUpdateGz;

    if (WorldMod.PixelSkillVfxSystem && WorldMod.PixelSkillVfxSystem.prototype) {
      var VP = WorldMod.PixelSkillVfxSystem.prototype;
      var origVfxUpd = VP.update;
      VP.update = function (dt) {
        try {
          return origVfxUpd.call(this, Math.min(0.08, Math.max(0.001, Number(dt) || 0.016)));
        } catch (_) {}
      };
    }
  }

  function performFullFreezeRecoveryAndUnstickV240(silent) {
    var w = resolveWorld();
    if (!w) return false;

    w.pausedByStartMenu = false;
    w.armedSkillId = null;
    if (w.isSparring) w.isSparring = false;

    if (typeof document !== 'undefined') {
      if (document.pointerLockElement && document.exitPointerLock) {
        try { document.exitPointerLock(); } catch (_) {}
      }
      var furnBar = document.getElementById('furniture-studio-bar');
      if (furnBar && furnBar.classList.contains('active')) {
        var dn = document.getElementById('v100-s10d-done-btn') || document.getElementById('furn-done-btn');
        if (dn) { try { dn.click(); } catch (_) {} }
        furnBar.classList.remove('active');
      }
      if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.endEstateTourIfActive === 'function') {
        root.LFGPatchV086_HudWorld.endEstateTourIfActive(true);
      }
      ['hud-menu-drawer', 'gear-drawer'].forEach(function (did) {
        var d = document.getElementById(did);
        if (d) d.classList.remove('open');
      });
      var modals = document.querySelectorAll('.modal-backdrop.active');
      for (var mi = 0; mi < modals.length; mi++) modals[mi].classList.remove('active');
      var hostP = document.getElementById('host-pause-overlay');
      if (hostP) hostP.style.display = 'none';
      var orientG = document.getElementById('orientation-guard');
      if (orientG) orientG.style.display = 'none';

      if (typeof PointerEvent === 'function') {
        [root, document.getElementById('joystick-zone'), document.getElementById('camera-pan-zone')].forEach(function (el) {
          if (!el || !el.dispatchEvent) return;
          for (var pid = 0; pid <= 6; pid++) {
            try { el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: pid, bubbles: true })); } catch (_) {}
          }
        });
      }
      var knob = document.getElementById('joystick-knob');
      if (knob) knob.style.transform = 'translate(0px,0px)';
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return false;

    if (lh.isBlocking && typeof w.performDefensiveAction === 'function') {
      try { w.performDefensiveAction(lh, false); } catch (_) {}
    }
    lh.isBlocking = false;
    lh.actionState = null;
    lh.pendingCast = null;
    lh.dodgeTimer = 0;
    lh.stunTimer = 0;
    lh.moveX = 0; lh.moveZ = 0;
    lh.vx = 0; lh.vz = 0;
    if (lh.hp <= 0) lh.hp = Math.max(1, Math.round((lh.maxHp || 1200) * 0.5));

    if (!silent) {
      var OW = root.LFGOpenWorld;
      var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
      var nx = Number.isFinite(lh.x) ? lh.x : 0.0;
      var nz = Number.isFinite(lh.z) ? lh.z : 8.0;

      if (w.zone === 'DUNGEON') {
        nx = 0.0;
        nz = 6.8;
        if (Array.isArray(w.enemies) && w.enemies.some(function (e) {
          return e && e.hp > 0 && Math.hypot((e.x || 0) - nx, (e.z || 0) - nz) < 2.5;
        })) {
          nx = 0.0;
          nz = 11.2;
        }
      } else if (w.zone === 'HOME') {
        nx = 0.0;
        nz = 5.8;
      } else {
        if (nz > 30.0 && nz < 74.0 && Math.abs(nx) < 20.0) {
          nx = 0.0; nz = 55.0;
        } else if (Math.hypot(nx, nz) <= 32.0) {
          nx = 0.0; nz = 8.0;
        } else {
          var dC = Math.hypot(nx, nz) || 1;
          nx -= (nx / dC) * 3.5;
          nz -= (nz / dC) * 3.5;
          if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
            var cPos = OW.resolveOpenWorldColliders(regId, nx, nz, 0.60);
            nx = cPos.x; nz = cPos.z;
          }
        }
      }

      lh.x = nx; lh.z = nz;
      lh.prevX = nx; lh.prevZ = nz;
      lh._renderX = nx; lh._renderZ = nz;

      var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
      var hYaw = Number.isFinite(lh.yaw) ? lh.yaw : 0;
      var backX = -Math.sin(hYaw), backZ = -Math.cos(hYaw);
      var rightX = Math.cos(hYaw), rightZ = -Math.sin(hYaw);
      var lats = [-2.4, 2.4, 0.0], backs = [2.6, 2.6, 3.6];
      var sIdx = 0;
      if (Array.isArray(w.party)) {
        for (var i = 0; i < w.party.length; i++) {
          var m = w.party[i];
          if (!m || m.isLocal || m.hp <= 0) continue;
          var gx = nx + backX * backs[sIdx % 3] + rightX * lats[sIdx % 3];
          var gz = nz + backZ * backs[sIdx % 3] + rightZ * lats[sIdx % 3];
          sIdx++;
          if (w.zone === 'DUNGEON') {
            var rD = Math.hypot(gx, gz);
            if (rD > 16.5) { gx *= (16.5 / rD); gz *= (16.5 / rD); }
          } else if (w.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
            var mc = OW.resolveOpenWorldColliders(regId, gx, gz, 0.48);
            gx = mc.x; gz = mc.z;
          }
          m.x = gx; m.z = gz;
          m.prevX = gx; m.prevZ = gz;
          m._renderX = gx; m._renderZ = gz;
          m.vx = 0; m.vz = 0;
          if (P1 && P1.compSmooth) P1.compSmooth[m.id] = { x: gx, z: gz, vx: 0, vz: 0, yaw: hYaw };
        }
      }
      v240.compState = {};
      checkAndRecoverLostWebglOnForeground();
      saveAllProgressNow(true);
      showToast('Unstuck to Clear Ground & Saved!');
    }
    return true;
  }

  function executeCombatSafeLeaveDungeonV240() {
    var w = resolveWorld();
    if (!w) return false;
    w.inCombat = false;
    w.isSparring = false;
    w.armedSkillId = null;
    w.selectedUnitId = null;
    if (typeof w.clearHardLock === 'function') w.clearHardLock();
    if (Array.isArray(w.enemies)) w.enemies = [];
    if (Array.isArray(w.telegraphs)) w.telegraphs = [];
    if (Array.isArray(w.groundZones)) w.groundZones = [];

    if (typeof w.enterCamp === 'function') {
      w.enterCamp();
    } else {
      w.zone = 'CAMP';
      if (w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
        w.callbacks.onZoneChange('CAMP');
      }
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (lh) {
      lh.actionState = null;
      lh.pendingCast = null;
      lh.x = 0.0; lh.z = 6.8;
      lh.prevX = 0.0; lh.prevZ = 6.8;
      lh._renderX = 0.0; lh._renderZ = 6.8;
      lh.hp = lh.maxHp || lh.hp;
    }
    v240.compState = {};

    if (typeof document !== 'undefined') {
      var dr = document.getElementById('hud-menu-drawer');
      if (dr) dr.classList.remove('open');
      var qm = document.getElementById('v100-lfg-queue-modal');
      if (qm) qm.classList.remove('active');
    }
    checkAndRecoverLostWebglOnForeground();
    saveAllProgressNow(true);
    showToast('Left Dungeon & Saved Progress -- Back in Sanctuary Courtyard!');
    return true;
  }

  function exitToMainMenuWithAutoSaveV240() {
    performFullFreezeRecoveryAndUnstickV240(true);
    var w = resolveWorld();
    if (w) {
      if (w.zone === 'DUNGEON' && w.inCombat) {
        executeCombatSafeLeaveDungeonV240();
      } else if (w.inCombat) {
        w.inCombat = false;
        w.selectedUnitId = null;
        if (typeof w.clearHardLock === 'function') w.clearHardLock();
        if (Array.isArray(w.enemies)) {
          for (var i = 0; i < w.enemies.length; i++) {
            if (w.enemies[i] && w.enemies[i].__v090Overland) w.enemies[i].__v090Aggroed = false;
          }
        }
      }
      w.pausedByStartMenu = true;
    }

    saveAllProgressNow(true);

    if (root.LFGPerfSpar11A && root.LFGPerfSpar11A.state) {
      root.LFGPerfSpar11A.state.userDismissedStartMenu = false;
    }
    if (typeof document !== 'undefined') {
      if (document.body) document.body.classList.add('v234-pregame-active');
      var pg = document.getElementById('pregame-start-screen');
      if (pg) {
        pg.style.display = '';
        pg.classList.remove('hidden');
      }
    }
    showToast('Progress Saved -- Returned to Main Menu!');
    return true;
  }

  /* ==========================================================================
   * STEP 1D: DUNGEON AI VANGUARD TANK CENTER-ARENA PULL HELPER
   * ========================================================================== */
  function stepDungeonAiTankCenterPull(world, stepDt) {
    if (!world || world.zone !== 'DUNGEON' || !world.inCombat || world.pausedByStartMenu) return;
    if (!Array.isArray(world.party) || !Array.isArray(world.enemies)) return;

    var aiTank = null;
    for (var ti = 0; ti < world.party.length; ti++) {
      var tm = world.party[ti];
      if (tm && !tm.isLocal && tm.hp > 0 && tm.classId === 'ironclad_vanguard') {
        aiTank = tm;
        break;
      }
    }
    if (!aiTank) return;

    /* Guide AI Tank smoothly toward center-nave anchor (x = 0.0, z = -1.6) */
    var dxT = 0.0 - (aiTank.x || 0);
    var dzT = -1.6 - (aiTank.z || 0);
    var dT = Math.hypot(dxT, dzT);
    if (dT > 3.0) {
      var pullT = Math.min(dT - 3.0, 3.6 * stepDt);
      aiTank.x = (aiTank.x || 0) + (dxT / dT) * pullT;
      aiTank.z = (aiTank.z || 0) + (dzT / dT) * pullT;
      if (Number.isFinite(aiTank.prevX)) aiTank.prevX += (dxT / dT) * pullT;
      if (Number.isFinite(aiTank.prevZ)) aiTank.prevZ += (dzT / dT) * pullT;
    }

    /* Leash drifting dungeon enemies/bosses toward the central fighting floor */
    for (var ei = 0; ei < world.enemies.length; ei++) {
      var en = world.enemies[ei];
      if (!en || en.hp <= 0) continue;
      en.aggroTargetId = aiTank.id;
      var ex = Number(en.x) || 0;
      var ez = Number(en.z) || 0;
      if (Math.abs(ex) > 4.2 || Math.hypot(ex, ez + 2.0) > 7.2) {
        var gxE = ex * 0.85;
        var gzE = Math.max(-7.5, Math.min(4.5, ez));
        var cdx = gxE - ex, cdz = gzE - ez;
        var cl = Math.hypot(cdx, cdz);
        if (cl > 0.05) {
          var nd = Math.min(cl, 3.2 * stepDt);
          en.x = ex + (cdx / cl) * nd;
          en.z = ez + (cdz / cl) * nd;
        }
      }
    }
  }

  /* ==========================================================================
   * STEP 1E: REMOVE FLOATING TOP-RIGHT UNSTICK/EXIT CLUTTER & MOUNT TOME FOOTER
   * ========================================================================== */
  function syncTomeFooterAndRemoveTopRightClutter() {
    if (typeof document === 'undefined') return;

    /* Physically remove floating top-right Unstick/Exit bars & retired Sparring elements */
    ['v238-hud-escape-bar', 'v237-zone-exit-hud-btn', 'spar-duel-btn', 'v100-end-spar-banner'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el && el.parentNode) el.parentNode.removeChild(el);
    });

    var drawer = document.getElementById('hud-menu-drawer');
    if (!drawer) return;

    var unstickBtn = document.getElementById('unstick-hero-btn');
    var heroSelBtn = document.getElementById('return-title-btn');
    var footer = document.getElementById('v240-tome-footer-row');

    if (!footer) {
      var oldF = document.getElementById('v239-tome-footer-row');
      if (oldF && oldF.parentNode) oldF.parentNode.removeChild(oldF);

      footer = document.createElement('div');
      footer.id = 'v240-tome-footer-row';

      if (!unstickBtn) {
        unstickBtn = document.createElement('button');
        unstickBtn.type = 'button';
        unstickBtn.id = 'unstick-hero-btn';
      }
      unstickBtn.className = 'btn';
      unstickBtn.textContent = 'Unstick';

      if (!heroSelBtn) {
        heroSelBtn = document.createElement('button');
        heroSelBtn.type = 'button';
        heroSelBtn.id = 'return-title-btn';
      }
      heroSelBtn.className = 'btn';
      heroSelBtn.textContent = 'Hero Select';

      var exitBtn = document.createElement('button');
      exitBtn.type = 'button';
      exitBtn.id = 'v240-tome-exit-menu-btn';
      exitBtn.className = 'btn primary';
      exitBtn.style.cssText = 'background:linear-gradient(135deg,#7f1d1d,#b91c1c);border-color:#fca5a5;color:#fff;';
      exitBtn.textContent = 'Exit Menu';
      exitBtn.title = 'Saves your exact progress & returns to the Main Menu';
      exitBtn.addEventListener('click', function (ev) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        exitToMainMenuWithAutoSaveV240();
      }, true);

      footer.appendChild(unstickBtn);
      footer.appendChild(heroSelBtn);
      footer.appendChild(exitBtn);
      drawer.appendChild(footer);
    } else {
      if (unstickBtn && unstickBtn.textContent !== 'Unstick') unstickBtn.textContent = 'Unstick';
      if (heroSelBtn && heroSelBtn.textContent !== 'Hero Select') heroSelBtn.textContent = 'Hero Select';
      if (drawer.lastElementChild !== footer) drawer.appendChild(footer);
    }
  }
  /* ==========================================================================
   * STEP 2 OF 4 (UNIFIED KINEMATICS, TERRAIN-DRAPED 3D ABILITIES, PURE 0-DMG
   *              SANCTUM CLERIC DEC-007, STRICT LV.1 GEAR BADGE, BELOW-QUEST
   *              NOTIFICATIONS & ZERO-STROBE OVERHEAD NAMEPLATES):
   * - 2A. Single-Solver Outermost Kinematics (Hero Run Blend, Damped Companion
   *       Flank Follow, True Enemy Displacement Velocity & Votary Elara Patrol)
   * - 2B. Hill-Conforming 3D Ability Rings, Cones & Ground Zones (Exact Terrain
   *       Heightfield Elevation Without Double-Y Offset)
   * - 2C. Pure Non-Attacking Sanctum Cleric (DEC-007): Primary Button = MEND
   *       (0 DMG), 0.0 Enemy Damage on All Cleric/Healing Staff/Healing Rod
   *       Skills & Morphs, +6/+9 Magicka Soothing Pulse & 1.0x AI Squad DPS
   * - 2D. Strict Lv.1 [Gear] & [Skills] Corner Badges (0 Baseline Floor, Active
   *       Class Signature Weapon & Non-Ragtag Filter) + Dark-Golden Hero Banner
   * - 2E. Below-Quest Notifications (#combat-toast at top: 70px, 3.5s Auto-Hide)
   *       & Zero-Strobe Enemy / Persistent NPC Overhead Nameplates
   * ========================================================================== */
  function injectStep2HudAndNotificationStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v240-step2-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v240-step2-styles';
    st.textContent = [
      /* 2A. Top-Right Pixel-Locked [Gear] | [Skills] | [Tome] & Clean Sub-Zone Plate */
      'html body #v238-hud-escape-bar, html body #v237-zone-exit-hud-btn,',
      'html body #spar-duel-btn, html body #v100-end-spar-banner, html body #v100-hybrid-compass-strip {',
      '  display: none !important; pointer-events: none !important; visibility: hidden !important;',
      '}',
      'html body #top-right-utils {',
      '  position: fixed !important; top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
      '  right: max(10px, env(safe-area-inset-right, 10px)) !important;',
      '  display: flex !important; gap: 6px !important; align-items: center !important;',
      '  flex-wrap: nowrap !important; transform: translateZ(0) !important; z-index: 20 !important;',
      '}',
      'html body #top-right-utils .v100-tr-medallion {',
      '  position: relative !important; box-sizing: border-box !important;',
      '  height: 30px !important; min-height: 30px !important; max-height: 30px !important;',
      '  justify-content: center !important; padding: 4px 10px !important; flex: 0 0 auto !important;',
      '}',
      'html body #top-right-utils #armory-open-btn { width: 70px !important; min-width: 70px !important; max-width: 70px !important; }',
      'html body #top-right-utils #skills-open-btn { width: 74px !important; min-width: 74px !important; max-width: 74px !important; }',
      'html body #top-right-utils #menu-toggle-btn { width: 72px !important; min-width: 72px !important; max-width: 72px !important; }',
      'html body #gear-alert-badge, html body #skills-alert-badge {',
      '  display: none !important; width: 0 !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important;',
      '}',
      '.v240-corner-pill {',
      '  position: absolute; top: -5px; right: -5px; min-width: 16px; height: 16px;',
      '  padding: 0 4px; border-radius: 8px; font-family: -apple-system, BlinkMacSystemFont, sans-serif;',
      '  font-size: 9px; font-weight: 900; line-height: 14px; text-align: center;',
      '  background: #0f172a; border: 1.5px solid #facc15; color: #fef08a;',
      '  box-shadow: 0 2px 5px rgba(0,0,0,0.88); pointer-events: none; display: none; z-index: 3;',
      '}',
      '.v240-corner-pill.gear { border-color: #4ade80; color: #86efac; }',
      '.v240-corner-pill.active { display: inline-block; }',
      'html body #v11b-subzone-location-plate, html body:not(.desktop-mmo-hud) #v11b-subzone-location-plate, html body.desktop-mmo-hud #v11b-subzone-location-plate {',
      '  top: calc(42px + env(safe-area-inset-top, 0px)) !important;',
      '  right: max(10px, env(safe-area-inset-right, 10px)) !important;',
      '  width: max-content !important; max-width: min(395px, 54vw) !important;',
      '  padding: 3px 10px !important; z-index: 7 !important;',
      '}',
      'html body #v11b-sz-region, html body #v11b-sz-landmark {',
      '  white-space: nowrap !important; overflow: visible !important; text-overflow: clip !important; max-width: none !important;',
      '}',

      /* 2B. #combat-toast smart bottom-center stack managed by V242-C */
      'html body #v100-heraldic-lock-banner {',
      '  top: calc(106px + env(safe-area-inset-top, 0px)) !important; z-index: 10060 !important;',
      '}',

      /* 2C. Dark-Golden Hero Rank Banner, Top-Left Non-Overlap & Tome Bottom Row */
      '#v240-hero-rank-banner {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 6px;',
      '  padding: 4px 8px; margin-bottom: 3px; border-radius: 7px;',
      '  background: linear-gradient(135deg, rgba(84, 34, 5, 0.97), rgba(45, 19, 6, 0.99));',
      '  border: 1.5px solid #d97706; color: #fbbf24;',
      '  font-family: "Cinzel", Georgia, serif; font-size: 10.2px; font-weight: 900;',
      '  text-shadow: 0 1px 2px #000; box-shadow: 0 3px 10px rgba(0,0,0,0.88); pointer-events: none;',
      '}',
      'html body #player-lv-label {',
      '  color: #fbbf24 !important; background: rgba(120, 53, 15, 0.55) !important;',
      '  border: 1px solid rgba(217, 119, 6, 0.75) !important; border-radius: 5px !important;',
      '  padding: 1px 5px !important; text-shadow: 0 1px 2px #000 !important;',
      '}',
      'html body #party-frames-wrap, html body.v086-boss-hud-up #party-frames-wrap,',
      'html body.v100-boss-active #party-frames-wrap, html body.desktop-mmo-hud #party-frames-wrap {',
      '  top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
      '  left: max(8px, env(safe-area-inset-left, 8px)) !important; width: min(162px, 23vw) !important;',
      '}',
      'html body #v100-loot-ticker {',
      '  top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
      '  left: calc(max(8px, env(safe-area-inset-left, 8px)) + min(162px, 23vw) + 8px) !important;',
      '  width: clamp(116px, calc(50vw - min(22vw, 215px) - min(162px, 23vw) - 20px), 225px) !important;',
      '}',
      'html body #hud-menu-drawer {',
      '  max-height: calc(100dvh - 56px) !important; overflow-y: auto !important;',
      '  -webkit-overflow-scrolling: touch !important; touch-action: pan-y !important;',
      '}',
      '#v240-tome-footer-row {',
      '  display: grid !important; grid-template-columns: auto 1fr 1fr !important;',
      '  gap: 5px !important; width: 100% !important; padding-top: 6px !important;',
      '  margin-top: 3px !important; border-top: 1px solid rgba(212, 175, 55, 0.30) !important;',
      '}',
      '#v240-tome-footer-row .btn {',
      '  padding: 5px 7px !important; font-size: 9.6px !important; font-weight: 800 !important;',
      '  white-space: nowrap !important; text-align: center !important; justify-content: center !important;',
      '}',
      '#fct-layer .fct-item { max-width: min(320px, 72vw); overflow: hidden; text-overflow: ellipsis; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * STEP 2A: UNIFIED KINEMATICS (HERO RUN, COMPANION FLANK FOLLOW, ENEMY CHASE
   *          DISPLACEMENT VELOCITY & VOTARY ELARA COLLIDER-SAFE PATROL)
   * ========================================================================== */
  function isWalkOverFloorPropV240(f) {
    if (!f) return true;
    var s = (String(f.kind || '') + ' ' + String(f.label || '')).toLowerCase();
    return /rug|carpet|mat|mosaic|runner|petal|decal|tile|circle/.test(s);
  }

  function resolveHomeEstateWallsAndFurnitureCollidersV240(world) {
    if (!world || world.zone !== 'HOME' || world.pausedByStartMenu) return;
    var ss = world.saveStore || resolveSaveStore();
    var E18 = root.LFGEstates18;
    var spec = (E18 && typeof E18.getActiveEstateSpec === 'function') ? E18.getActiveEstateSpec(world, ss) : null;
    var tier = (spec && spec.tier) || 'STARTER';
    var hallR = (spec && Number(spec.hallRadius)) || 16.0;
    var units = Array.isArray(world.party) ? world.party : [];
    var props = (ss && ss.profile && Array.isArray(ss.profile.placedFurnishings)) ? ss.profile.placedFurnishings : [];
    var studioBar = typeof document !== 'undefined' ? document.getElementById('furniture-studio-bar') : null;
    var editingDecor = !!(studioBar && studioBar.classList.contains('active'));

    for (var ui = 0; ui < units.length; ui++) {
      var u = units[ui];
      if (!u || u.hp <= 0 || !Number.isFinite(u.x) || !Number.isFinite(u.z)) continue;
      var ux = u.x, uz = u.z;
      if (tier === 'STARTER') {
        ux = Math.max(-7.85, Math.min(7.85, ux));
        uz = Math.max(-6.95, Math.min(8.15, uz));
      } else if (tier === 'MANOR') {
        var maxX = (uz >= -6.4 && uz <= 4.0) ? 12.4 : 8.75;
        ux = Math.max(-maxX, Math.min(maxX, ux));
        uz = Math.max(-10.7, Math.min(10.7, uz));
      } else {
        var rNow = Math.hypot(ux, uz);
        var limR = Math.max(14.0, hallR - 1.35);
        if (rNow > limR) { ux *= (limR / rNow); uz *= (limR / rNow); }
      }
      if (!editingDecor) {
        for (var pi = 0; pi < props.length; pi++) {
          var pr = props[pi];
          if (!pr || pr.isPreviewGhost || (pr.zonePlaced && pr.zonePlaced !== 'HOME')) continue;
          if (Number(pr.y || 0) > 1.35 || isWalkOverFloorPropV240(pr)) continue;
          var sc = Math.max(0.45, Math.min(2.15, Number(pr.scale) || 0.85));
          var hx = Math.max(0.38, Math.min(2.4, (Number(pr.hx) || 0.72) * sc)) + 0.34;
          var hz = Math.max(0.38, Math.min(2.4, (Number(pr.hz) || 0.72) * sc)) + 0.34;
          var dx = ux - (Number(pr.x) || 0), dz = uz - (Number(pr.z) || 0);
          if (Math.abs(dx) > hx + 1.2 || Math.abs(dz) > hz + 1.2) continue;
          var yaw = Number(pr.yaw) || ((Number(pr.rotDeg) || 0) * Math.PI / 180);
          var c = Math.cos(-yaw), s = Math.sin(-yaw);
          var lx = dx * c - dz * s, lz = dx * s + dz * c;
          if (Math.abs(lx) < hx && Math.abs(lz) < hz) {
            if ((hx - Math.abs(lx)) < (hz - Math.abs(lz))) lx = (lx >= 0 ? hx : -hx);
            else lz = (lz >= 0 ? hz : -hz);
            var c2 = Math.cos(yaw), s2 = Math.sin(yaw);
            ux = (Number(pr.x) || 0) + (lx * c2 - lz * s2);
            uz = (Number(pr.z) || 0) + (lx * s2 + lz * c2);
          }
        }
      }
      if (Math.abs(ux - u.x) > 0.0005 || Math.abs(uz - u.z) > 0.0005) {
        var dX = ux - u.x, dZ = uz - u.z;
        u.x = ux; u.z = uz;
        if (Number.isFinite(u.prevX)) u.prevX += dX;
        if (Number.isFinite(u.prevZ)) u.prevZ += dZ;
      }
    }
  }

  function installUnifiedKinematicsAndMasterStep() {
    if (root.LFGPerfSpar11A) {
      if (root.LFGPerfSpar11A.state) {
        root.LFGPerfSpar11A.state.lodNearMeters = 24.0;
        root.LFGPerfSpar11A.state.lodMidMeters = 44.0;
      }
      root.LFGPerfSpar11A.performAuthoritativeHeroUnstick = function () {
        return performFullFreezeRecoveryAndUnstickV240(false);
      };
      root.LFGPerfSpar11A.reopenHeroSelectCleanly = exitToMainMenuWithAutoSaveV240;
    }

    var Models = root.LFGModels;
    if (Models && !Models.__v240KinematicsWrapped) {
      Models.__v240KinematicsWrapped = true;

      /* Measure true world displacement on Monsters BEFORE lfg_perf_spar_v100 zeroes __prevWorldX */
      if (typeof Models.animateMonster === 'function') {
        var prevAnimMon = Models.animateMonster;
        Models.animateMonster = function (mesh, enemy, activeTelegraphs, clockTime, dt, camera) {
          if (!mesh || !enemy) return;
          var ud = mesh.userData || (mesh.userData = {});
          var stepDt = Math.min(0.06, Math.max(0.004, Number(dt) || 0.016));
          var ex = Number.isFinite(enemy._renderX) ? enemy._renderX : (Number(enemy.x) || mesh.position.x || 0);
          var ez = Number.isFinite(enemy._renderZ) ? enemy._renderZ : (Number(enemy.z) || mesh.position.z || 0);
          var dispSpd = 0;
          if (Number.isFinite(ud.__v240Ex) && Number.isFinite(ud.__v240Ez)) {
            var dm = Math.hypot(ex - ud.__v240Ex, ez - ud.__v240Ez);
            if (dm > 0.0015 && dm < 3.8) dispSpd = dm / stepDt;
          }
          ud.__v240Ex = ex; ud.__v240Ez = ez;

          var physSpd = Math.hypot(Number(enemy.vx) || 0, Number(enemy.vz) || 0);
          var trueSpd = Math.max(physSpd, dispSpd);
          ud.__v240MonSpd = (Number(ud.__v240MonSpd) || 0) + (trueSpd - (Number(ud.__v240MonSpd) || 0)) * Math.min(1.0, stepDt * 13.0);
          if (ud.__v240MonSpd < 0.06) ud.__v240MonSpd = 0;

          var restoreZero = false;
          if (physSpd < 0.05 && ud.__v240MonSpd > 0.12) {
            var yw = Number.isFinite(enemy.yaw) ? enemy.yaw : mesh.rotation.y;
            enemy.vx = Math.sin(yw) * ud.__v240MonSpd;
            enemy.vz = Math.cos(yw) * ud.__v240MonSpd;
            restoreZero = true;
          }
          ud.__smoothSpd = ud.__v240MonSpd;
          sanitizeGlbMonsterIdleAndProceduralBounceV241(mesh, enemy);
          try {
            var monOut = prevAnimMon.call(this, mesh, enemy, activeTelegraphs, clockTime, stepDt, camera);
            sanitizeGlbMonsterIdleAndProceduralBounceV241(mesh, enemy);
            return monOut;
          } catch (_) {
          } finally {
            if (restoreZero) { enemy.vx = 0; enemy.vz = 0; }
          }
        };
      }

      /* Smooth Hero / Companion / NPC walk-to-run blending & companion catch-up protection */
      if (typeof Models.animateHero === 'function') {
        var prevAnimHero = Models.animateHero;
        Models.animateHero = function (mesh, hero, clockTime, dt) {
          if (!mesh || !hero) return;
          var ud = mesh.userData || (mesh.userData = {});
          var stepDt = Math.min(0.06, Math.max(0.004, Number(dt) || 0.016));
          var w = resolveWorld();
          var lh = w && w.getLocalHero ? w.getLocalHero() : null;
          var isComp = !!(w && !hero.isLocal && Array.isArray(w.party) && w.party.indexOf(hero) !== -1);

          var rx = Number.isFinite(hero._renderX) ? hero._renderX : (Number(hero.x) || mesh.position.x || 0);
          var rz = Number.isFinite(hero._renderZ) ? hero._renderZ : (Number(hero.z) || mesh.position.z || 0);
          var dispSpd = 0;
          if (Number.isFinite(ud.__v240Hx) && Number.isFinite(ud.__v240Hz)) {
            var dh = Math.hypot(rx - ud.__v240Hx, rz - ud.__v240Hz);
            if (dh > 0.002 && dh < 3.8) dispSpd = dh / stepDt;
          }
          ud.__v240Hx = rx; ud.__v240Hz = rz;

          var velSpd = Math.hypot(Number(hero.vx) || 0, Number(hero.vz) || 0);
          var inMag = Math.hypot(Number(hero.moveX) || 0, Number(hero.moveZ) || 0);
          var rawSpd = Math.max(velSpd, dispSpd, hero.isLocal && inMag > 0.12 ? (inMag * (hero.activeMountId ? 8.6 : 5.1)) : 0);

          var rate = rawSpd > (Number(ud.__v240HSpd) || 0) ? 15.0 : 10.5;
          ud.__v240HSpd = (Number(ud.__v240HSpd) || 0) + (rawSpd - (Number(ud.__v240HSpd) || 0)) * Math.min(1.0, stepDt * rate);
          if (ud.__v240HSpd < 0.08 && inMag < 0.05) ud.__v240HSpd = 0;

          var savedVx = hero.vx, savedVz = hero.vz;
          var patchedVel = false;
          if (velSpd < 0.18 && ud.__v240HSpd >= 0.22) {
            var hy = Number.isFinite(hero.yaw) ? hero.yaw : (mesh.rotation ? mesh.rotation.y : 0);
            hero.vx = Math.sin(hy) * ud.__v240HSpd;
            hero.vz = Math.cos(hy) * ud.__v240HSpd;
            patchedVel = true;
          }
          /* Shield AI companions from v235's lhStill statue-freeze while they are still walking into flank spot */
          var savedLhVx = lh ? lh.vx : 0;
          var nudgedLh = false;
          if (isComp && w && !w.inCombat && ud.__v240HSpd > 0.24 && lh && Math.hypot(Number(lh.vx) || 0, Number(lh.vz) || 0) < 0.18) {
            lh.vx = 0.25;
            nudgedLh = true;
          }
          ud.__smoothSpd = ud.__v240HSpd;

          try {
            var out = prevAnimHero.call(this, mesh, hero, clockTime, stepDt);
            if (ud.__v100Phase2GlbRig && ud.actions && !hero.activeMountId && !isStartMenuOpen()) {
              var sNow = ud.__v240HSpd;
              var acts = ud.actions;
              if (sNow >= 2.45 && acts.run && acts.walk && acts.run !== acts.walk) {
                var tRun = Math.min(1.0, (sNow - 2.45) / 1.55);
                var wRun = tRun * tRun * (3.0 - 2.0 * tRun);
                if (acts.idle) acts.idle.setEffectiveWeight(0.0);
                acts.walk.setEffectiveWeight(1.0 - wRun);
                acts.run.setEffectiveWeight(wRun);
                acts.run.setEffectiveTimeScale(Math.max(0.84, Math.min(1.22, sNow / 4.75)));
              }
            }
            return out;
          } catch (_) {
          } finally {
            if (patchedVel) { hero.vx = savedVx; hero.vz = savedVz; }
            if (nudgedLh && lh) lh.vx = savedLhVx;
          }
        };
      }
    }

    /* Relocate Votary Elara onto clear courtyard cobblestones & replace wall-clipping ellipse patrol */
    var QN = root.LFGQuestsNpcs;
    if (QN && QN.REGION_NPCS && !QN.__v240ElaraFixed) {
      QN.__v240ElaraFixed = true;
      Object.keys(QN.REGION_NPCS).forEach(function (rid) {
        (QN.REGION_NPCS[rid] || []).forEach(function (d) {
          if (!d) return;
          if (d.npcId === 'npc_sister_elara') { d.x = 6.2; d.z = 3.6; }
          if (d.patrol) {
            d.__v240Patrol = { radius: Math.min(3.1, Number(d.patrol.radius) || 3.0), phase: Number(d.patrol.phase) || 0 };
            d.patrol = null;
          }
        });
      });
      if (QN.state) QN.state.npcBuiltRegion = null;
    }

    /* Anchor Outermost CombatWorld.prototype.step (Re-verified after 240ms step235 timer!) */
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (!CWP) return;
    CWP.startFriendlySpar = function () { return { ok: false, removed: true }; };

    var curTop = CWP.step || CWP.stepTick;
    if (!curTop || curTop.__v240IsOutermostMasterStep) return;

    var prevStepFn = curTop;
    var v240MasterStep = function (dt) {
      var stepDt = Math.min(0.08, Math.max(0.016, Number(dt) || 0.05));
      var preEn = {};
      if (Array.isArray(this.enemies)) {
        for (var ei = 0; ei < this.enemies.length; ei++) {
          var e0 = this.enemies[ei];
          if (e0 && e0.hp > 0 && Number.isFinite(e0.x) && Number.isFinite(e0.z)) {
            preEn[e0.id] = { x: e0.x, z: e0.z, yaw: e0.yaw };
          }
        }
      }

      var ss = this.saveStore || resolveSaveStore();
      var actCid = (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
      var out = prevStepFn.apply(this, arguments);

      /* 1. Restore full 1.0x AI Tank/DPS damage when local hero is 0.0-Dmg Sanctum Cleric */
      if (actCid === 'sanctum_cleric' && Array.isArray(this.party)) {
        for (var pi = 0; pi < this.party.length; pi++) {
          var pal = this.party[pi];
          if (pal && !pal.isLocal && pal.classId !== 'sanctum_cleric' && pal.__v100RawAiAtk) {
            pal.atk = Math.max(24, Math.round(pal.__v100RawAiAtk));
          }
        }
      }

      /* 2. Dungeon AI Vanguard Center-Nave Pull + Wave-2 Movement Unfreeze Watchdog */
      stepDungeonAiTankCenterPull(this, stepDt);
      stepHeroMovementUnfreezeWatchdogV241(this, stepDt);
      stepSmoothEnemyPullsAndToppleCleanupV241(this, preEn, stepDt);

      /* 3. Sync True Tick Velocity & Interpolation Endpoints on All Living Enemies */
      if (!this.pausedByStartMenu && Array.isArray(this.enemies)) {
        for (var k = 0; k < this.enemies.length; k++) {
          var en = this.enemies[k];
          if (!en || en.hp <= 0) continue;
          var pre = preEn[en.id];
          if (pre) {
            var edx = (Number(en.x) || 0) - pre.x;
            var edz = (Number(en.z) || 0) - pre.z;
            var ej = Math.hypot(edx, edz);
            if (ej < 6.0) {
              en.prevX = pre.x; en.prevZ = pre.z;
              en.vx = edx / stepDt; en.vz = edz / stepDt;
              if (ej > 0.022 && (en.__v090Aggroed || this.inCombat)) {
                en.prevYaw = Number.isFinite(pre.yaw) ? pre.yaw : en.yaw;
                en.yaw = shortestAngleStep(en.prevYaw || 0, Math.atan2(edx, edz), Math.min(1.0, stepDt * 12.0));
              }
            } else {
              en.prevX = en.x; en.prevZ = en.z; en.vx = 0; en.vz = 0;
            }
          }
        }
      }

      /* 4. Single Authoritative Damped Companion Formation Solver Out of Combat */
      if (this.zone === 'CAMP' && !this.pausedByStartMenu && !this.inCombat && Array.isArray(this.party)) {
        var lh = this.getLocalHero ? this.getLocalHero() : null;
        if (lh && Number.isFinite(lh.x) && Number.isFinite(lh.z)) {
          var OW = root.LFGOpenWorld;
          var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
          var regId = this.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
          var limit = (OW && OW.PLAYABLE_LIMIT) || 123.5;

          var lhSpd = Math.hypot(Number(lh.vx) || 0, Number(lh.vz) || 0);
          if (!Number.isFinite(v240.squadYaw)) v240.squadYaw = Number(lh.yaw) || 0;
          else if (lhSpd > 0.28) v240.squadYaw = shortestAngleStep(v240.squadYaw, Math.atan2(lh.vx || 0, lh.vz || 0), Math.min(1.0, stepDt * 4.5));

          var fy = v240.squadYaw;
          var backX = -Math.sin(fy), backZ = -Math.cos(fy);
          var rightX = Math.cos(fy), rightZ = -Math.sin(fy);
          var lats = [-2.55, 2.45, 0.0], backs = [2.85, 2.85, 3.95];
          var sIdx = 0;

          for (var ci = 0; ci < this.party.length; ci++) {
            var m = this.party[ci];
            if (!m || m.isLocal || m.hp <= 0) continue;
            m.__v235LockX = NaN; m.__v235LockZ = NaN;
            m.__v232SettleX = NaN; m.__v232SettleZ = NaN;

            var gx = Math.max(-limit, Math.min(limit, lh.x + backX * backs[sIdx % 3] + rightX * lats[sIdx % 3]));
            var gz = Math.max(-limit, Math.min(limit, lh.z + backZ * backs[sIdx % 3] + rightZ * lats[sIdx % 3]));
            sIdx++;
            if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
              var gs = OW.resolveOpenWorldColliders(regId, gx, gz, 0.48);
              gx = gs.x; gz = gs.z;
            }

            var cs = v240.compState[m.id];
            if (!cs || !Number.isFinite(cs.x) || Math.hypot(gx - cs.x, gz - cs.z) > 22.0) {
              cs = { x: gx, z: gz, vx: 0, vz: 0, yaw: Number(lh.yaw) || fy };
              v240.compState[m.id] = cs;
            }
            var sx = cs.x, sz = cs.z, sy = cs.yaw;
            var dx = gx - sx, dz = gz - sz, dist = Math.hypot(dx, dz);

            if (dist > 0.16) {
              var maxSpd = lh.activeMountId ? 9.5 : 6.15;
              var wantSpd = dist > 1.75 ? maxSpd : Math.max(1.25, dist * 3.3);
              var mv = Math.min(dist, wantSpd * stepDt);
              var nx = sx + (dx / dist) * mv, nz = sz + (dz / dist) * mv;
              if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
                var cr = OW.resolveOpenWorldColliders(regId, nx, nz, 0.44);
                nx = cr.x; nz = cr.z;
              }
              cs.x = nx; cs.z = nz;
              cs.vx = (nx - sx) / stepDt; cs.vz = (nz - sz) / stepDt;
              if (Math.hypot(cs.vx, cs.vz) > 0.20) cs.yaw = shortestAngleStep(sy, Math.atan2(dx, dz), Math.min(1.0, stepDt * 10.5));
            } else {
              cs.vx = 0; cs.vz = 0;
              cs.yaw = shortestAngleStep(sy, Number(lh.yaw) || fy, Math.min(1.0, stepDt * 6.0));
            }

            m.prevX = sx; m.prevZ = sz; m.prevYaw = sy;
            m.x = cs.x; m.z = cs.z;
            m._renderX = undefined; m._renderZ = undefined;
            m.vx = cs.vx; m.vz = cs.vz; m.yaw = cs.yaw;
            if (P1 && P1.compSmooth) P1.compSmooth[m.id] = { x: cs.x, z: cs.z, vx: cs.vx, vz: cs.vz, yaw: cs.yaw };
          }
        }
      } else if (this.inCombat) {
        v240.compState = {};
      }

      /* 5. HOME Estate Room Wall & Non-Rug Furniture Colliders */
      if (this.zone === 'HOME' && !this.pausedByStartMenu) {
        resolveHomeEstateWallsAndFurnitureCollidersV240(this);
      }

      return out;
    };

    v240MasterStep.__v240IsOutermostMasterStep = true;
    if (CWP.step) CWP.step = v240MasterStep;
    else CWP.stepTick = v240MasterStep;
  }

  function stepColliderSafeNpcPatrolV240(dt) {
    var QN = root.LFGQuestsNpcs;
    var w = resolveWorld();
    var OW = root.LFGOpenWorld;
    if (!QN || !QN.state || !Array.isArray(QN.state.liveNpcs) || !w || w.zone !== 'CAMP' || isStartMenuOpen()) return;
    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var stepDt = Math.min(0.06, Math.max(0.005, Number(dt) || 0.016));

    for (var i = 0; i < QN.state.liveNpcs.length; i++) {
      var n = QN.state.liveNpcs[i];
      if (!n || !n.def || !n.entity || !n.mesh || !n.def.__v240Patrol) continue;
      var spec = n.def.__v240Patrol;
      if (n.def.npcId === 'npc_sister_elara' && Math.abs(n.homeX - 10.5) < 0.2) {
        n.homeX = 6.2; n.homeZ = 3.6; n.entity.x = 6.2; n.entity.z = 3.6;
      }
      if (!Array.isArray(n.__v240Wps)) {
        var r = spec.radius, a0 = spec.phase;
        n.__v240Wps = [
          { x: n.homeX + Math.cos(a0) * r, z: n.homeZ + Math.sin(a0) * r },
          { x: n.homeX + Math.cos(a0 + 2.094) * r, z: n.homeZ + Math.sin(a0 + 2.094) * r },
          { x: n.homeX + Math.cos(a0 + 4.188) * r, z: n.homeZ + Math.sin(a0 + 4.188) * r }
        ].map(function (pt) {
          return (OW && OW.resolveOpenWorldColliders) ? OW.resolveOpenWorldColliders(regId, pt.x, pt.z, 0.58) : pt;
        });
        n.__v240WpIdx = 0; n.__v240Pause = 0.8;
      }
      var ent = n.entity;
      if (lh && Math.hypot((lh.x || 0) - ent.x, (lh.z || 0) - ent.z) < 3.2) {
        ent.vx = 0; ent.vz = 0;
        ent.yaw = shortestAngleStep(Number(ent.yaw) || 0, Math.atan2((lh.x || 0) - ent.x, (lh.z || 0) - ent.z), Math.min(1.0, stepDt * 7.5));
        n.mesh.rotation.y = ent.yaw;
        continue;
      }
      if ((n.__v240Pause || 0) > 0) {
        n.__v240Pause = Math.max(0, n.__v240Pause - stepDt);
        ent.vx = 0; ent.vz = 0;
        continue;
      }
      var wp = n.__v240Wps[n.__v240WpIdx % n.__v240Wps.length];
      var dx = wp.x - ent.x, dz = wp.z - ent.z, dist = Math.hypot(dx, dz);
      if (dist <= 0.28) {
        n.__v240WpIdx = (n.__v240WpIdx + 1) % n.__v240Wps.length;
        n.__v240Pause = 1.5;
        ent.vx = 0; ent.vz = 0;
        continue;
      }
      var mv = Math.min(dist, 1.75 * stepDt);
      var nx = ent.x + (dx / dist) * mv, nz = ent.z + (dz / dist) * mv;
      if (OW && OW.resolveOpenWorldColliders) {
        var cOut = OW.resolveOpenWorldColliders(regId, nx, nz, 0.52);
        nx = cOut.x; nz = cOut.z;
      }
      ent.vx = (nx - ent.x) / stepDt; ent.vz = (nz - ent.z) / stepDt;
      ent.x = nx; ent.z = nz; ent._renderX = nx; ent._renderZ = nz;
      ent.yaw = shortestAngleStep(Number(ent.yaw) || 0, Math.atan2(dx, dz), Math.min(1.0, stepDt * 8.5));
      var gy = (OW && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, nx, nz) : 0;
      n.mesh.position.set(nx, gy, nz);
      n.mesh.rotation.y = ent.yaw;
    }
  }

  /* ==========================================================================
   * STEP 2B: HILL-CONFORMING 3D ABILITY RINGS, CONES & GROUND ZONES (NO DOUBLE-Y)
   * ========================================================================== */
  function drapeHorizontalMeshOverTerrainExact(obj3d, w, originX, originZ, clearanceY) {
    var OW = root.LFGOpenWorld;
    if (!obj3d || !w || w.zone !== 'CAMP' || !OW || typeof OW.getWalkableSurfaceHeight !== 'function') return;
    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var lift = Number(clearanceY) || 0.16;
    var baseCenterY = OW.getWalkableSurfaceHeight(regId, originX || 0, originZ || 0);

    /* Anchor group Y strictly to baseCenterY so v090's +gy offset never double-stacks on hills */
    obj3d.position.y = baseCenterY;

    obj3d.traverse(function (n) {
      if (!n || !n.isMesh || !n.geometry || !n.geometry.attributes || !n.geometry.attributes.position) return;
      if (n.geometry.userData && n.geometry.userData.lfgShared) {
        n.geometry = n.geometry.clone();
        n.geometry.userData = {};
      }
      var pos = n.geometry.attributes.position;
      if (pos.count > 260) return;
      var isRotatedFlat = Math.abs(Math.abs(n.rotation.x) - Math.PI * 0.5) < 0.15;
      var cosY = Math.cos(n.rotation.y || 0), sinY = Math.sin(n.rotation.y || 0);
      var scX = (n.scale && n.scale.x) || 1, scZ = (n.scale && n.scale.z) || 1;
      n.position.y = 0;

      for (var vi = 0; vi < pos.count; vi++) {
        var lx = pos.getX(vi), ly = pos.getY(vi), lz = pos.getZ(vi);
        var flatX = lx * scX;
        var flatZ = (isRotatedFlat ? -ly : lz) * scZ;
        var wx = originX + (flatX * cosY + flatZ * sinY);
        var wz = originZ + (-flatX * sinY + flatZ * cosY);
        var relY = (OW.getWalkableSurfaceHeight(regId, wx, wz) - baseCenterY) + lift;
        if (isRotatedFlat) pos.setZ(vi, n.rotation.x < 0 ? relY : -relY);
        else pos.setY(vi, relY);
      }
      pos.needsUpdate = true;
      if (n.material) {
        n.material.polygonOffset = true;
        n.material.polygonOffsetFactor = -3;
        n.material.polygonOffsetUnits = -3;
        n.renderOrder = Math.max(n.renderOrder || 0, 16);
      }
    });
  }

  function installTerrainVisibleAbilityVfxV240() {
    var WorldMod = root.LFGWorld;
    if (!WorldMod || !WorldMod.PixelSkillVfxSystem || WorldMod.PixelSkillVfxSystem.prototype.__v240TerrainPatched) return;
    var VP = WorldMod.PixelSkillVfxSystem.prototype;
    VP.__v240TerrainPatched = true;

    var origSpawn = VP.spawnSkillEvent;
    VP.spawnSkillEvent = function (ev) {
      if (!ev) return;
      var g = String(ev.grammar || 'RANGED_BLAST');
      if (g === 'SELF_RADIAL') ev = Object.assign({}, ev, { grammar: 'SELF_RADIAL_SHIELD' });
      else if (g === 'PROJECTILE_BOLT') ev = Object.assign({}, ev, { grammar: 'RANGED_BLAST' });
      else if (g === 'TARGET_ZONE') {
        var opS = (ev.ownerIsLocal === false) ? 0.22 : 1.0;
        var tgt = ev.target || ev.origin || { x: 0, z: 0 };
        this.spawnSelfRadialPixelShield({ origin: tgt, element: ev.element || 'FIRE', radius: ev.radius || 4.5, colorHex: ev.colorHex }, opS);
        this.spawnTargetPixelBurst(tgt, ev.element || 'FIRE', ev.colorHex, opS, 1.25);
        return;
      }
      var preLen = this.activeItems ? this.activeItems.length : 0;
      var res = origSpawn.call(this, ev);
      var w = resolveWorld();
      if (w && w.zone === 'CAMP' && this.activeItems && this.activeItems.length > preLen) {
        for (var i = preLen; i < this.activeItems.length; i++) {
          var ad = this.activeItems[i];
          if (ad && ad.obj && (ad.kind === 'CONE_WAVE' || ad.kind === 'RADIAL_ORBIT' || ad.kind === 'FADE_GROUP')) {
            var ox = (ev.origin && Number.isFinite(ev.origin.x)) ? ev.origin.x : (ad.obj.position.x || 0);
            var oz = (ev.origin && Number.isFinite(ev.origin.z)) ? ev.origin.z : (ad.obj.position.z || 0);
            drapeHorizontalMeshOverTerrainExact(ad.obj, w, ox, oz, 0.16);
          } else if (ad && ad.kind === 'HEAL_ARC' && ad.ring && ev.target && root.LFGOpenWorld && root.LFGOpenWorld.getWalkableSurfaceHeight) {
            var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
            ad.ring.position.y = root.LFGOpenWorld.getWalkableSurfaceHeight(regId, ev.target.x || 0, ev.target.z || 0) + 0.16;
          }
        }
      }
      return res;
    };

    var origCreateGz = WorldMod.createGroundZoneMesh;
    if (typeof origCreateGz === 'function' && !WorldMod.__v240CreateGzDraped) {
      WorldMod.__v240CreateGzDraped = true;
      WorldMod.createGroundZoneMesh = function (THREE_arg, zn, atlasArg) {
        var grp = origCreateGz.apply(this, arguments);
        var w = resolveWorld();
        if (grp && zn && w && w.zone === 'CAMP') {
          drapeHorizontalMeshOverTerrainExact(grp, w, zn.x || 0, zn.z || 0, 0.15);
        }
        return grp;
      };
    }
  }

  /* ==========================================================================
   * STEP 2C: STRICT DEC-007 PURE NON-ATTACKING SANCTUM CLERIC (MEND / 0 DMG)
   * ========================================================================== */
  function enforcePureNonAttackingSanctumClericV240() {
    var Eng = root.LFGEngine;
    if (Eng && Eng.CLASS_MAP && typeof Eng.CLASS_MAP.get === 'function') {
      var cl = Eng.CLASS_MAP.get('sanctum_cleric');
      if (cl) {
        cl.attacksAllowed = false;
        cl.zeroOffensiveDamage = true;
        cl.roleSummary = 'Pure Sanctuary Healer (Party Heals, Shields, Cleanses & Buffs -- 0.0 Enemy Dmg)';
      }
    }

    if (Eng && Eng.SKILL_MAP && typeof Eng.SKILL_MAP.forEach === 'function') {
      Eng.SKILL_MAP.forEach(function (sk) {
        if (!sk) return;
        var isClericSk = (
          sk.classId === 'sanctum_cleric' ||
          sk.weaponId === 'healing_staff' ||
          sk.weaponId === 'healing_rod' ||
          sk.requiredWeaponId === 'healing_staff' ||
          sk.requiredWeaponId === 'healing_rod'
        );
        if (!isClericSk) return;

        var wasOff = !!(sk.isClericOffensive || Number(sk.powerMult) > 0 || Number(sk.damageMult) > 0);
        sk.isClericOffensive = false;
        sk.powerMult = 0.0;
        sk.damageMult = 0.0;
        sk.offensiveDamage = 0;

        if (wasOff || sk.customExec === 'CLERIC_HOLY_SMITE_ATONEMENT') {
          if (sk.skillId === 'wpn_hst_healing_springs') {
            sk.displayName = 'Healing Springs of the World-Tree';
            sk.name = sk.displayName;
            sk.archetypeTag = 'PARTY SPRING MEND + CLEANSE';
            sk.customExec = 'CLERIC_PARTY_HEAL_WARD';
            sk.targetingMode = 'SELF_AOE';
            sk.deliveryMode = 'PARTY_AURA';
            sk.vfxElement = 'HEAL';
            sk.vfxGrammar = 'SELF_RADIAL';
            sk.aoeRadius = 9.5; sk.radiusM = 9.5;
            sk.partyHealScale = 1.52;
            sk.partyBarrierPct = 0.14;
            sk.cleanseParty = true;
            sk.desc = 'Unfurl a 9.5m spring of World-Tree light around your party, restoring Health, purifying 1 affliction, and wrapping allies in a 14% Sanctuary Ward.';
            sk.description = sk.desc;
          } else if (sk.skillId === 'wpn_hrd_chalice_tether') {
            sk.displayName = 'Overflowing Chalice Stream';
            sk.name = sk.displayName;
            sk.archetypeTag = 'SINGLE TRIAGE + BARRIER';
            sk.customExec = 'CLERIC_CLUTCH_SINGLE_RESCUE';
            sk.targetingMode = 'ALLY_SMART';
            sk.deliveryMode = 'ALLY_HEAL';
            sk.vfxElement = 'WATER';
            sk.vfxGrammar = 'HEAL_TETHER';
            sk.range = 16.0; sk.rangeM = 16.0;
            sk.singleHealScale = 1.72;
            sk.singleBarrierPct = 0.20;
            sk.desc = 'Stream pure Fountain of Youth water up to 16.0m into your [HEAL FOCUS] or most injured teammate for a heavy mend and 20% Max HP barrier.';
            sk.description = sk.desc;
          } else {
            sk.displayName = /smite/i.test(sk.displayName || '') ? 'Sanctuary Sun-Well' : (/judgment/i.test(sk.displayName || '') ? 'Choir Sanctuary Grace' : sk.displayName);
            sk.name = sk.displayName;
            sk.archetypeTag = 'SANCTUARY PARTY MEND';
            sk.customExec = 'CLERIC_PARTY_HEAL_WARD';
            sk.targetingMode = 'SELF_AOE';
            sk.deliveryMode = 'PARTY_AURA';
            sk.vfxElement = 'HEAL';
            sk.vfxGrammar = 'SELF_RADIAL';
            sk.aoeRadius = 9.0; sk.radiusM = 9.0;
            sk.partyHealScale = 1.48;
            sk.partyBarrierPct = 0.15;
            sk.desc = 'Bathe all allies within 9.0m in warm First-Bell sanctuary light, restoring Health and granting a 15% Max HP protective ward.';
            sk.description = sk.desc;
          }
          if (sk.morphs && typeof sk.morphs === 'object') {
            Object.keys(sk.morphs).forEach(function (mk) {
              var m = sk.morphs[mk];
              if (!m) return;
              m.powerMult = 0.0;
              m.damageMult = 0.0;
              m.partyHealScale = Math.max(1.35, Number(m.partyHealScale) || 1.55);
              m.desc = 'Enhances ' + sk.displayName + ' with stronger restorative mending and Sanctuary Ward shielding.';
              m.description = m.desc;
            });
          }
        }
      });
    }

    var pureClericMendPulse = function (world, hero, isAuto) {
      if (!world || !hero) return false;
      var nowMs = Date.now();
      if (nowMs < (Number(hero.__v240NextMendMs) || 0)) return true;

      if (!isAuto && Array.isArray(world.enemies)) {
        var nearEn = null, bestD = 15.5;
        for (var i = 0; i < world.enemies.length; i++) {
          var e = world.enemies[i];
          if (e && e.hp > 0) {
            var d = Math.hypot((e.x || 0) - (hero.x || 0), (e.z || 0) - (hero.z || 0));
            if (d < bestD) { bestD = d; nearEn = e; }
          }
        }
        if (nearEn) {
          if (nearEn.__v090Overland) nearEn.__v090Aggroed = true;
          world.inCombat = true;
          world.selectedUnitId = nearEn.id;
          if (Array.isArray(world.party)) {
            for (var pi = 0; pi < world.party.length; pi++) {
              if (world.party[pi] && !world.party[pi].isLocal && world.party[pi].hp > 0) {
                world.party[pi].targetId = nearEn.id;
              }
            }
          }
        }
      }

      var S120 = root.LFGSkills120;
      var ally = (S120 && typeof S120.resolveFocusedOrSmartTriageAlly === 'function')
        ? S120.resolveFocusedOrSmartTriageAlly(world, hero, 18.0)
        : hero;
      if (!ally) ally = hero;
      if (isAuto && !world.inCombat && ally.hp >= (ally.maxHp || 1200) * 0.99) return true;

      hero.__v240NextMendMs = nowMs + 740;
      var step = ((Number(hero.comboStep) || 0) % 3) + 1;
      hero.comboStep = step;
      hero.__v086WeaveWindow = 0.52;
      hero.actionState = { mode: 'SKILL_RELEASE', kind: 'HEAL', timer: 0.24, total: 0.24 };

      var pwr = Math.max(24, Number(hero.atk || hero.healPower || hero.power) || 50);
      var mendAmt = Math.max(32, Math.round((52 + pwr * 1.18) * (step === 3 ? 1.28 : 1.0)));
      var wasHurt = ally.hp < (ally.maxHp || 1200);
      ally.hp = Math.min(ally.maxHp || 1200, (Number(ally.hp) || 1) + mendAmt);
      hero.resource = Math.min(hero.maxResource || 100, (Number(hero.resource) || 0) + (step === 3 ? 9 : 6));
      if (world.inCombat) hero.ultimateCharge = Math.min(100, (Number(hero.ultimateCharge) || 0) + (step === 3 ? 5 : 3));

      if (world.callbacks && world.callbacks.onSkillVfx) {
        world.callbacks.onSkillVfx({
          grammar: ally.id === hero.id ? 'SELF_RADIAL' : 'HEAL_TETHER',
          element: 'HEAL',
          origin: { x: hero.x, y: 1.32, z: hero.z },
          target: { x: ally.x, y: 1.15, z: ally.z },
          radius: 2.2
        });
      }
      if ((wasHurt || !isAuto) && world.callbacks && world.callbacks.onFct) {
        world.callbacks.onFct({
          x: ally.x, y: 1.65, z: ally.z,
          text: '+' + mendAmt + ' Mend',
          color: '#4ade80', kind: 'HEAL_BURST', sourceId: hero.id
        });
      }
      if (!isAuto && world.callbacks && world.callbacks.onSfx) {
        world.callbacks.onSfx('HEAL_CHIME');
      }
      return true;
    };

    if (root.LFGSkills120) root.LFGSkills120.executeBattleClericRadiantSunBolt = pureClericMendPulse;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && typeof CWP.performPrimaryAction === 'function' && !CWP.__v240ClericGuarded) {
      CWP.__v240ClericGuarded = true;
      var prevPrim = CWP.performPrimaryAction;
      CWP.performPrimaryAction = function (heroArg, isAuto) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        if (h && h.classId === 'sanctum_cleric') return pureClericMendPulse(this, h, !!isAuto);
        return prevPrim.apply(this, arguments);
      };
    }

    if (typeof document !== 'undefined') {
      var txtDesc = null;
      try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
      var primLbl = document.getElementById('prim-label');
      var pipLbl = document.getElementById('combo-pip-readout');
      var ss = resolveSaveStore();
      var isCleric = ((ss && ss.profile && ss.profile.activeClassId) === 'sanctum_cleric');

      if (primLbl && txtDesc && txtDesc.set) {
        if (!primLbl.__v240ClericLblSetter) {
          primLbl.__v240ClericLblSetter = true;
          Object.defineProperty(primLbl, 'textContent', {
            configurable: true,
            get: function () { return txtDesc.get.call(this); },
            set: function () {
              var ssNow = resolveSaveStore();
              var cNow = (ssNow && ssNow.profile && ssNow.profile.activeClassId) || 'ironclad_vanguard';
              txtDesc.set.call(this, cNow === 'sanctum_cleric' ? 'MEND' : 'ATK');
            }
          });
        }
        txtDesc.set.call(primLbl, isCleric ? 'MEND' : 'ATK');
      }
      if (pipLbl && txtDesc && txtDesc.set) {
        if (!pipLbl.__v240ClericPipSetter) {
          pipLbl.__v240ClericPipSetter = true;
          Object.defineProperty(pipLbl, 'textContent', {
            configurable: true,
            get: function () { return txtDesc.get.call(this); },
            set: function (val) {
              var ssNow = resolveSaveStore();
              var cNow = (ssNow && ssNow.profile && ssNow.profile.activeClassId) || 'ironclad_vanguard';
              txtDesc.set.call(this, cNow === 'sanctum_cleric' ? '0 DMG' : String(val || '1-2-3'));
            }
          });
        }
        if (isCleric) txtDesc.set.call(pipLbl, '0 DMG');
      }
    }
  }

  /* ==========================================================================
   * STEP 2D & 2E: STRICT LV.1 [GEAR]/[SKILLS] BADGES, DARK-GOLDEN HERO BANNER,
   *               3.5s TOAST AUTO-DISMISS & ZERO-STROBE OVERHEAD NAMEPLATES
   * ========================================================================== */
  function isRealEquippableClassRelicV240(it, cid, heroLv) {
    if (!it || typeof it !== 'object') return false;
    if (it.isBareFistsPlaceholder || it.isRagtag || it.isStarterRagtag) return false;
    var rar = String(it.rarity || '').toUpperCase();
    if (!rar || rar === 'RAGTAG_WORN' || rar === 'STARTER') return false;
    var nm = String(it.name || it.itemName || '').toLowerCase();
    if (nm.indexOf('ragtag') !== -1 || nm.indexOf('bare wraps') !== -1) return false;
    var wid = String(it.weaponId || it.weaponArchetypeId || '');
    if (wid === 'bare_fists') return false;

    var GS52 = root.LFGGearSets52;
    if (GS52 && typeof GS52.isItemForHeroClass === 'function' && !GS52.isItemForHeroClass(it, cid)) {
      return false;
    }
    var reqC = it.requiredClassId || it.classId || '';
    if (!reqC || reqC !== cid) return false;
    if (Number(it.requiredLevel || it.minLevel || 1) > heroLv) return false;

    var Eng = root.LFGEngine;
    var cls = Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get ? Eng.CLASS_MAP.get(cid) : null;
    var isWpn = (it.slot === 'WEAPON' || it.kind === 'WEAPON' || !!wid);
    if (isWpn) {
      if (!wid) return false;
      var allowed = (cls && (cls.allowedWeaponTypes || cls.allowedWeapons)) || null;
      if (Array.isArray(allowed) && allowed.length > 0 && allowed.indexOf(wid) === -1) return false;
      return true;
    }
    var sl = String(it.slot || '').toUpperCase();
    return (sl === 'HEAD' || sl === 'SHOULDERS' || sl === 'CHEST' || sl === 'BREECHES' || sl === 'SHOES');
  }

  function scoreItemPowerStrictV240(it, cid) {
    if (!it || typeof it !== 'object') return 0;
    if (it.isBareFistsPlaceholder || it.weaponId === 'bare_fists' || it.isRagtag || it.isStarterRagtag) return 0;
    var rar = String(it.rarity || '').toUpperCase();
    if (!rar || rar === 'RAGTAG_WORN' || rar === 'STARTER') return 0;
    var reqC = it.requiredClassId || it.classId;
    if (reqC && reqC !== cid) return 0;
    var rw = { COMMON_IRON: 25, COMMON: 22, RARE_BLUE: 55, EPIC_PURPLE: 90, LEGENDARY_GOLD: 135 }[rar] || 20;
    var lv = Math.max(1, Number(it.itemLevel || it.level) || 1);
    var stats = (Number(it.atkBonus || it.atk) || 0) * 1.5 + (Number(it.defBonus || it.def) || 0) * 1.2 + (Number(it.hpBonus) || 0) * 0.12;
    return rw + lv * 6 + stats;
  }

  function countBagUpgradesForActiveClassV240(ss) {
    if (!ss || !ss.profile) return 0;
    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var heroLv = getActiveHeroLevel(ss);
    var bag = Array.isArray(p.inventory) ? p.inventory : [];
    if (bag.length === 0) return 0;

    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var baseBySlot = {
      WEAPON: Math.max(0, scoreItemPowerStrictV240(eqW, cid)),
      HEAD: Math.max(0, scoreItemPowerStrictV240(eqA.HEAD, cid)),
      SHOULDERS: Math.max(0, scoreItemPowerStrictV240(eqA.SHOULDERS, cid)),
      CHEST: Math.max(0, scoreItemPowerStrictV240(eqA.CHEST, cid)),
      BREECHES: Math.max(0, scoreItemPowerStrictV240(eqA.BREECHES, cid)),
      SHOES: Math.max(0, scoreItemPowerStrictV240(eqA.SHOES, cid))
    };

    var upgrades = {};
    for (var i = 0; i < bag.length; i++) {
      var it = bag[i];
      if (!isRealEquippableClassRelicV240(it, cid, heroLv)) continue;
      var sl = (it.slot === 'WEAPON' || it.kind === 'WEAPON' || it.weaponId || it.weaponArchetypeId)
        ? 'WEAPON'
        : String(it.slot || '').toUpperCase();
      if (baseBySlot[sl] === undefined) continue;
      if (scoreItemPowerStrictV240(it, cid) > baseBySlot[sl] + 1.5) {
        upgrades[sl] = true;
      }
    }
    return Object.keys(upgrades).length;
  }

  function autoEquipBestGearFromBagV240() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!ss || !ss.profile) return;
    if (w && w.inCombat) {
      showToast('Finish active combat before swapping equipped gear!');
      return;
    }
    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var heroLv = getActiveHeroLevel(ss);
    var bag = Array.isArray(p.inventory) ? p.inventory : [];
    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var slots = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
    var equippedCount = 0;

    for (var si = 0; si < slots.length; si++) {
      var sl = slots[si];
      var curItem = (sl === 'WEAPON') ? eqW : eqA[sl];
      var bestScore = Math.max(0, scoreItemPowerStrictV240(curItem, cid));
      var bestCand = null;
      for (var bi = 0; bi < bag.length; bi++) {
        var cand = bag[bi];
        if (!isRealEquippableClassRelicV240(cand, cid, heroLv)) continue;
        var cSlot = (cand.slot === 'WEAPON' || cand.kind === 'WEAPON' || cand.weaponId || cand.weaponArchetypeId) ? 'WEAPON' : String(cand.slot || '').toUpperCase();
        if (cSlot !== sl) continue;
        var cScore = scoreItemPowerStrictV240(cand, cid);
        if (cScore > bestScore + 1.5) {
          bestScore = cScore;
          bestCand = cand;
        }
      }
      if (bestCand) {
        var iid = bestCand.itemId || bestCand.id;
        var eqFn = ss.equipInventoryItemOutOfCombat || ss.equipItem;
        if (typeof eqFn === 'function') {
          var r = eqFn.call(ss, iid, false);
          if (!r || r.ok !== false) equippedCount++;
        }
        bag = Array.isArray(p.inventory) ? p.inventory : [];
      }
    }
    if (equippedCount > 0) {
      ss.save();
      if (w && typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
      if (w && typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
      showToast('Auto-Equipped ' + equippedCount + ' stronger relic' + (equippedCount === 1 ? '' : 's') + ' from Carry Bag!');
    } else {
      showToast('You already have your strongest Carry Bag relics equipped!');
    }
    syncBadgesBannerAndToastHookV240();
  }

  function syncBadgesBannerAndToastHookV240() {
    if (typeof document === 'undefined') return;
    var txtDesc = null;
    try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}

    ['gear-alert-badge', 'skills-alert-badge'].forEach(function (bid) {
      var sp = document.getElementById(bid);
      if (sp && !sp.__v240LockedEmpty) {
        sp.__v240LockedEmpty = true;
        try {
          if (txtDesc && txtDesc.set) txtDesc.set.call(sp, '');
          Object.defineProperty(sp, 'textContent', {
            configurable: true,
            get: function () { return ''; },
            set: function () {}
          });
        } catch (_) {}
      }
    });

    ['v237-gear-corner-pill', 'v237-skills-corner-pill', 'v238-gear-corner-pill', 'v238-skills-corner-pill'].forEach(function (oid) {
      var o = document.getElementById(oid);
      if (o && o.parentNode) o.parentNode.removeChild(o);
    });

    var armBtn = document.getElementById('armory-open-btn');
    var skBtn = document.getElementById('skills-open-btn');
    if (armBtn && skBtn) {
      var gearPill = document.getElementById('v240-gear-corner-pill');
      if (!gearPill) {
        gearPill = document.createElement('span');
        gearPill.id = 'v240-gear-corner-pill';
        gearPill.className = 'v240-corner-pill gear';
        armBtn.appendChild(gearPill);
      }
      var skPill = document.getElementById('v240-skills-corner-pill');
      if (!skPill) {
        skPill = document.createElement('span');
        skPill.id = 'v240-skills-corner-pill';
        skPill.className = 'v240-corner-pill';
        skBtn.appendChild(skPill);
      }

      var ss = resolveSaveStore();
      if (ss && ss.profile) {
        var cid = ss.profile.activeClassId || 'ironclad_vanguard';
        var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
        var spPts = cp ? ((Number(cp.unspentSkillPoints) || 0) + (Number(cp.unspentAttributePoints) || 0)) : 0;
        var wantSk = spPts > 0 ? String(spPts) : '';
        if (skPill.dataset.v240Val !== wantSk) {
          skPill.dataset.v240Val = wantSk;
          skPill.textContent = wantSk;
          skPill.classList.toggle('active', spPts > 0);
        }
        var upgCnt = countBagUpgradesForActiveClassV240(ss);
        var wantGr = upgCnt > 0 ? ('+' + upgCnt) : '';
        if (gearPill.dataset.v240Val !== wantGr) {
          gearPill.dataset.v240Val = wantGr;
          gearPill.textContent = wantGr;
          gearPill.classList.toggle('active', upgCnt > 0);
        }

        /* Dark-Golden Hero Rank Banner above Top-Left Party List */
        var partyWrap = document.getElementById('party-frames-wrap');
        var Eng = root.LFGEngine;
        if (partyWrap) {
          var oldB = document.getElementById('v238-hero-rank-banner');
          if (oldB && oldB.parentNode) oldB.parentNode.removeChild(oldB);
          var banner = document.getElementById('v240-hero-rank-banner');
          if (!banner) {
            banner = document.createElement('div');
            banner.id = 'v240-hero-rank-banner';
            partyWrap.insertBefore(banner, partyWrap.firstChild);
          }
          var lv = getActiveHeroLevel(ss);
          var cls = (Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get) ? Eng.CLASS_MAP.get(cid) : null;
          var clsNm = (cls && cls.displayName) || cid.replace(/_/g, ' ');
          var goldVal = Math.floor(Number(ss.profile.gold) || 0);
          var sig = 'Lv.' + lv + ' ' + clsNm + ':' + goldVal;
          if (banner.dataset.v240Sig !== sig) {
            banner.dataset.v240Sig = sig;
            banner.innerHTML = '<span>' + esc('Lv.' + lv + ' ' + clsNm) + '</span><span style="color:#fde68a;font-size:9px;">' + goldVal + 'g</span>';
          }
        }
      }
    }

    /* Mount [Auto-Equip Best] inside Gear Drawer */
    var salvageBtn = document.getElementById('gd-autosalvage-btn');
    if (salvageBtn && salvageBtn.parentNode && !document.getElementById('v240-autoequip-best-btn') &&
        !document.getElementById('v238-autoequip-best-btn') && !document.getElementById('v237-autoequip-best-btn')) {
      var aeBtn = document.createElement('button');
      aeBtn.type = 'button';
      aeBtn.id = 'v240-autoequip-best-btn';
      aeBtn.className = 'btn primary';
      aeBtn.style.cssText = 'padding:2px 7px;font-size:9.2px;';
      aeBtn.textContent = 'Auto-Equip Best';
      aeBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        autoEquipBestGearFromBagV240();
      });
      salvageBtn.parentNode.insertBefore(aeBtn, salvageBtn);
    }

    /* Global 3.5s Auto-Dismiss on #combat-toast */
    var toast = document.getElementById('combat-toast');
    if (toast && !toast.__v240ToastHooked && txtDesc && txtDesc.get && txtDesc.set) {
      toast.__v240ToastHooked = true;
      Object.defineProperty(toast, 'textContent', {
        configurable: true,
        get: function () { return txtDesc.get.call(this); },
        set: function (val) {
          var s = String(val === undefined || val === null ? '' : val).trim();
          txtDesc.set.call(this, s);
          if (v240.toastTimer) {
            clearTimeout(v240.toastTimer);
            v240.toastTimer = null;
          }
          if (s) {
            var self = this;
            v240.toastTimer = setTimeout(function () {
              self.style.display = 'none';
              self.classList.remove('active');
              txtDesc.set.call(self, '');
            }, 3500);
          }
        }
      });
    }

    /* Clean #compass-track-inner text in HOME & DUNGEON so compass never garbles */
    var inner = document.getElementById('compass-track-inner');
    var w = resolveWorld();
    if (inner && w && !isStartMenuOpen() && w.zone !== 'CAMP') {
      var ss2 = resolveSaveStore();
      var HC = root.LFGHudCombat10B;
      var loc = (HC && HC.resolveHeroSubZoneLabel) ? HC.resolveHeroSubZoneLabel(w, ss2) : null;
      var cleanTxt = loc ? (loc.region + ' -- ' + loc.landmark) : (w.zone === 'HOME' ? 'Private City Estate' : 'Dungeon Instance');
      if (inner.textContent !== cleanTxt) inner.textContent = cleanTxt;
    }
  }

  function stabilizeEnemyAndNpcNameplatesV240() {
    if (typeof document === 'undefined' || isStartMenuOpen()) return;

    /* 1. Synchronously suppress duplicate 3D overhead plate on locked target EVERY frame (eliminates 15 Hz strobe) */
    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    var w = resolveWorld();
    var lockedEid = (HC && HC.lockedEnemyId) || (w && (w.hardLockedEnemyId || (w.inCombat && w.selectedUnitId))) || '';
    var strip = document.getElementById('v100-compact-enemy-strip');
    var stripShown = !!(strip && strip.classList.contains('active'));
    var plateRoot = document.getElementById('v100-enemy-plates-root');

    if (plateRoot && plateRoot.children) {
      for (var i = 0; i < plateRoot.children.length; i++) {
        var pl = plateRoot.children[i];
        if (pl && stripShown && lockedEid && pl.dataset.eid === lockedEid && pl.style.display !== 'none') {
          pl.style.display = 'none';
        }
      }
    }

    /* 2. Bind NPC Overhead Nameplates persistently by npcId + 3.2px deadband */
    var npcLayer = document.getElementById('v090-npc-overhead-layer');
    if (npcLayer && npcLayer.children) {
      for (var ni = 0; ni < npcLayer.children.length; ni++) {
        var tag = npcLayer.children[ni];
        if (!tag || tag.style.display === 'none') continue;
        var nid = tag.dataset.npcid || ('slot_' + ni);
        var tf = tag.style.transform || '';
        var m = tf.match(/translate3d\(\s*([-\d.]+)px,\s*([-\d.]+)px/);
        if (m) {
          var nx = parseFloat(m[1]), ny = parseFloat(m[2]);
          var rec = v240.npcSlotById[nid];
          if (rec && Math.hypot(nx - rec.x, ny - rec.y) < 3.2) {
            nx = rec.x; ny = rec.y;
          } else {
            nx = Math.round(nx); ny = Math.round(ny);
            v240.npcSlotById[nid] = { x: nx, y: ny };
          }
          var lockedTf = 'translate3d(' + nx + 'px,' + ny + 'px,0) translate(-50%,-100%)';
          if (tag.style.transform !== lockedTf) tag.style.transform = lockedTf;
        }
      }
    }

    /* 3. Clamp top-screen banter FCT so text never clips half off-screen at y = 0 */
    var fctLayer = document.getElementById('fct-layer');
    if (fctLayer && fctLayer.children) {
      for (var fi = 0; fi < fctLayer.children.length; fi++) {
        var fEl = fctLayer.children[fi];
        if (!fEl || fEl.style.display === 'none') continue;
        var topPx = parseFloat(fEl.style.top || '99');
        if (Number.isFinite(topPx) && topPx < 22) {
          fEl.style.top = '22px';
        }
      }
    }
  }
  /* ==========================================================================
   * STEP 3 OF 4 (STRICT SAME-NPC QUEST TURN-IN + EMERALD-GREEN COMPLETED PILL,
   *              SCROLLABLE ASPECT-FIT WORLD MAP & SIX LANDS CONTINENT ATLAS
   *              WITH TITLE PLAQUE + CROSS-REGION MSQ BEACON, AND DECOUPLED
   *              ARTISAN SHOP LIVE 3D PROP TURNTABLE + DISTINCT 3D MODELS):
   * - 3A. Strict Same-NPC Quest Turn-In & Emerald-Green Completed Quest Pill:
   *       Removes altTurnInNpcId across QUEST_CATALOG so quests ONLY complete
   *       at the exact NPC who gave them, and turns #focused-quest-pill bright
   *       emerald green (\u2713 Complete! Return to [NPC]) when ready.
   * - 3B. Unclipped Scrollable World Map & Interactive Continent Atlas:
   *       Unlocks vertical modal touch scrolling, forces #v100-carto-stage to
   *       min-height: 256px (no crushed 88px landscape slit), renders the
   *       Six Lands Continent in 1:1 aspect-fit with Drag-Pan + +/- Zoom,
   *       mounts a permanent "THE SIX LANDS ATLAS" gold title plaque, shows
   *       all 6 Cities + LOCKED Lv.10+/16+/20+/30+/36+ badges, projects a
   *       Cross-Region Main Quest Beacon (e.g. Scholar Nabil -> Qadira Lv.10+)
   *       on both the 360 Compass and Regional Map, and supports <=22px mobile
   *       touch [Pin] placement.
   * - 3C. Decoupled Artisan Shop Live 3D Prop Turntable & 100% Distinct 3D
   *       Furniture Sculptures: Replaces duplicate brown hearth-bowl / cyan-orb
   *       fallbacks with custom multi-part 3D models & palettes (9-Pipe Cathedral
   *       Organ, Tripod Smoked-Copper Hearth Bowl, Multi-Jewel Stained-Glass
   *       Rose Window, Frosted Solstice Pine, 3-Ring Brass Orrery, Cascading
   *       Marble Fountain, Fulgurite Crystal Cluster, Velvet Sovereign Throne,
   *       Oak Alchemy Bench, Wrought-Iron Chandelier, Heraldic Banners & Rugs),
   *       flushes stale thumbnail caches, and blits the selected 3D prop
   *       directly onto #v085-emp-3d-canvas (zero stuck white Estate House!).
   * ========================================================================== */
  var REGION_MIN_LVS_V240 = {
    REG_01_ASHENHOLD_BASIN: 1,
    REG_02_QADIRAN_GLASS_WASTES: 10,
    REG_03_STEPPE_SALT_HIGHLANDS: 16,
    REG_04_REED_FEN_LOWLANDS: 20,
    REG_05_FJORD_SUN_PASS: 30,
    REG_06_TIDAL_HARBOR_REACH: 36
  };

  var CONTINENT_CITIES_V240 = {
    REG_01_ASHENHOLD_BASIN:       { x: 482, y: 318, color: '#facc15', short: 'Ashenhold Basin',      city: 'Ashenhold Sanctuary', band: '1-14' },
    REG_02_QADIRAN_GLASS_WASTES:  { x: 804, y: 454, color: '#fb923c', short: 'Qadiran Glass Wastes', city: 'Qadira Sun-Spire',    band: '10-20' },
    REG_03_STEPPE_SALT_HIGHLANDS: { x: 748, y: 214, color: '#38bdf8', short: 'Steppe Highlands',     city: 'Kurgan Ring',         band: '16-28' },
    REG_04_REED_FEN_LOWLANDS:     { x: 508, y: 506, color: '#4ade80', short: 'Reed-Fen Lowlands',    city: 'Reedhaven Foundry',   band: '20-34' },
    REG_05_FJORD_SUN_PASS:        { x: 416, y: 124, color: '#bae6fd', short: 'Fjord & Sun-Pass',     city: 'Frostbridge',         band: '30-42' },
    REG_06_TIDAL_HARBOR_REACH:    { x: 206, y: 412, color: '#2dd4bf', short: 'Tidal Harbor Reach',   city: 'Thalassa Harbor',     band: '36-50' }
  };

  function injectStep3MapQuestAndEmporiumStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v240-step3-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v240-step3-styles';
    st.textContent = [
      /* 3A. Emerald-Green Completed Quest Tracker Pill */
      'html body #focused-quest-pill.v240-quest-ready {',
      '  background: linear-gradient(180deg, rgba(6, 78, 59, 0.96) 0%, rgba(4, 47, 36, 0.98) 100%) !important;',
      '  border: 1.5px solid #4ade80 !important; border-left: 4.5px solid #22c55e !important;',
      '  color: #ecfdf5 !important; box-shadow: 0 0 14px rgba(74, 222, 128, 0.48), 0 4px 14px rgba(0,0,0,0.86) !important;',
      '}',
      'html body #focused-quest-pill.v240-quest-ready::before { content: "\\2713 " !important; color: #4ade80 !important; }',
      'html body #focused-quest-pill.v240-quest-side:not(.v240-quest-ready) {',
      '  border-color: #38bdf8 !important; border-left: 4px solid #0ea5e9 !important;',
      '}',

      /* 3B. Unclipped Scrollable World Map Modal & Tall Responsive Map Canvas */
      'html body #v086-world-map-modal {',
      '  overflow-y: auto !important; -webkit-overflow-scrolling: touch !important; touch-action: pan-y !important;',
      '}',
      'html body #v086-world-map-modal .modal-card {',
      '  display: block !important; max-height: calc(100dvh - 16px) !important;',
      '  overflow-y: auto !important; overflow-x: hidden !important;',
      '  -webkit-overflow-scrolling: touch !important; touch-action: pan-y !important;',
      '  padding: 8px 11px 14px 11px !important;',
      '}',
      'html body #v086-world-map-modal #v086-world-map-canvas-wrap {',
      '  display: block !important; height: auto !important; min-height: 0 !important;',
      '  flex-shrink: 0 !important; overflow: visible !important;',
      '}',
      'html body #v100-carto-city-tabs {',
      '  display: flex !important; flex-wrap: nowrap !important; overflow-x: auto !important;',
      '  -webkit-overflow-scrolling: touch !important; touch-action: pan-x !important;',
      '  gap: 5px !important; padding: 4px 6px !important; scrollbar-width: thin;',
      '}',
      'html body #v100-carto-city-tabs .btn { flex: 0 0 auto !important; white-space: nowrap !important; }',
      'html body #v100-carto-stage {',
      '  position: relative !important; width: 100% !important;',
      '  height: clamp(258px, 64dvh, 450px) !important; min-height: 258px !important;',
      '  flex-shrink: 0 !important; margin: 5px 0 !important; touch-action: none !important;',
      '}',
      '#v240-atlas-title-plaque {',
      '  position: absolute; top: 8px; left: 10px; z-index: 4; pointer-events: none;',
      '  background: linear-gradient(180deg, rgba(16, 13, 28, 0.96), rgba(9, 8, 18, 0.96));',
      '  border: 1.5px solid #d4af37; border-radius: 8px; padding: 4px 10px;',
      '  box-shadow: 0 4px 14px rgba(0,0,0,0.85);',
      '}',
      '#v240-atlas-title-plaque .t-main {',
      '  font-family: "Cinzel", Georgia, serif; font-size: 11.5px; font-weight: 900;',
      '  color: #fde047; letter-spacing: 0.5px; line-height: 1.15;',
      '}',
      '#v240-atlas-title-plaque .t-sub {',
      '  font-size: 8.8px; font-weight: 700; color: #cbd5e1; margin-top: 1px;',
      '}',

      /* 3C. Artisan Shop Modal Scroll & Sticky Right-Hand Live 3D Prop Stage */
      'html body #emporium-modal { overflow-y: auto !important; touch-action: pan-y !important; }',
      'html body #emporium-modal .modal-card { max-height: calc(100dvh - 16px) !important; overflow-y: auto !important; }',
      'html body #v085-emp-stage-card { position: sticky; top: 38px; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * STEP 3A: STRICT SAME-NPC QUEST TURN-IN & EMERALD-GREEN QUEST TRACKER PILL
   * ========================================================================== */
  function enforceStrictSameNpcQuestTurnInV240() {
    var QN = root.LFGQuestsNpcs;
    if (!QN || !Array.isArray(QN.QUEST_CATALOG)) return;
    for (var qi = 0; qi < QN.QUEST_CATALOG.length; qi++) {
      var q = QN.QUEST_CATALOG[qi];
      if (q && q.giverNpcId) {
        q.turnInNpcId = q.giverNpcId;
        delete q.altTurnInNpcId;
      }
    }
  }

  function findActiveOrNextQuestAndMsqTargetV240(w, ss) {
    var QN = root.LFGQuestsNpcs;
    if (!QN || !Array.isArray(QN.QUEST_CATALOG) || !ss) return null;
    var qr = QN.getQuestRecord ? QN.getQuestRecord(ss) : null;
    if (!qr) return null;

    var findNpc = function (npcId) {
      var found = null, foundReg = '';
      Object.keys(QN.REGION_NPCS || {}).forEach(function (rid) {
        (QN.REGION_NPCS[rid] || []).forEach(function (n) {
          if (n && n.npcId === npcId) { found = n; foundReg = rid; }
        });
      });
      return found ? { npc: found, regionId: foundReg } : null;
    };

    var isReady = function (qDef, prog) {
      if (!qDef || !prog) return false;
      var kNeed = (qDef.goals && qDef.goals.kills) || 0;
      var hNeed = (qDef.goals && qDef.goals.harvests) || 0;
      return (prog.kills || 0) >= kNeed && (prog.harvests || 0) >= hNeed;
    };

    /* 1. Sync #focused-quest-pill Emerald-Green Ready State vs Gold/Cyan Active State */
    var pill = typeof document !== 'undefined' ? document.getElementById('focused-quest-pill') : null;
    var activeIds = Object.keys(qr.active || {});
    var readyId = activeIds.find(function (id) {
      var qd = QN.QUEST_CATALOG.find(function (x) { return x.questId === id; });
      return qd && !qr.completed[id] && isReady(qd, qr.active[id]);
    });
    var trackedId = readyId || ((qr.trackedId && qr.active[qr.trackedId]) ? qr.trackedId : (activeIds[0] || qr.trackedId));
    var trackedQ = QN.QUEST_CATALOG.find(function (x) { return x.questId === trackedId; }) ||
      QN.QUEST_CATALOG.find(function (c) { return !qr.completed[c.questId] && (!c.prevQuestId || qr.completed[c.prevQuestId]); });

    if (pill && trackedQ && (!w || w.zone === 'CAMP')) {
      var progT = qr.active[trackedQ.questId];
      var readyNow = !!(progT && isReady(trackedQ, progT));
      var isSide = (trackedQ.pinType !== 'MSQ');
      pill.classList.toggle('v240-quest-ready', readyNow);
      pill.classList.toggle('v240-quest-side', isSide && !readyNow);
      pill.classList.remove('v085-collapsed');

      var pfx = isSide ? 'Side Quest: ' : 'Main Quest: ';
      var giverInfo = findNpc(trackedQ.giverNpcId);
      var npcNm = (giverInfo && giverInfo.npc && giverInfo.npc.name) || 'Quest Giver';
      var regReq = REGION_MIN_LVS_V240[trackedQ.regionId] || 1;
      var heroLv = getActiveHeroLevel(ss);
      var lvHint = (!progT && regReq > heroLv) ? (' [Unlocks at Lv.' + regReq + ']') : '';

      var wantTxt;
      if (!progT) {
        wantTxt = pfx + trackedQ.title + ' -- Speak to ' + npcNm + lvHint;
      } else if (readyNow) {
        wantTxt = 'Complete! Return to ' + npcNm + ' (' + trackedQ.title + ')';
      } else {
        var bits = [];
        if (trackedQ.goals.kills > 0) bits.push('Foes ' + Math.min(progT.kills || 0, trackedQ.goals.kills) + '/' + trackedQ.goals.kills);
        if (trackedQ.goals.harvests > 0) bits.push('Gather ' + Math.min(progT.harvests || 0, trackedQ.goals.harvests) + '/' + trackedQ.goals.harvests);
        wantTxt = pfx + trackedQ.title + ' (' + bits.join(' | ') + ')';
      }
      if (pill.textContent !== wantTxt) {
        pill.__v241AllowAuthWrite = true;
        try { pill.textContent = wantTxt; } finally { pill.__v241AllowAuthWrite = false; }
      }
    } else if (pill && w && w.zone !== 'CAMP') {
      pill.classList.remove('v240-quest-ready', 'v240-quest-side');
    }

    /* 2. Resolve Authoritative Main Quest Coordinates for World Map & 360 Compass */
    var msq = QN.QUEST_CATALOG.find(function (q) {
      return q.pinType === 'MSQ' && !qr.completed[q.questId] && (qr.active[q.questId] || !q.prevQuestId || qr.completed[q.prevQuestId]);
    }) || trackedQ;
    if (!msq) return null;

    var mProg = qr.active[msq.questId];
    var mReady = !!(mProg && isReady(msq, mProg));
    var npcData = findNpc(msq.giverNpcId);
    var targetReg = msq.regionId || (npcData && npcData.regionId) || 'REG_01_ASHENHOLD_BASIN';
    var wx = (npcData && npcData.npc) ? npcData.npc.x : 0;
    var wz = (npcData && npcData.npc) ? npcData.npc.z : 0;
    var npcName = (npcData && npcData.npc && npcData.npc.name) || 'Quest Giver';
    var reqLvM = REGION_MIN_LVS_V240[targetReg] || 1;
    var label = msq.title;

    if (mProg && !mReady) {
      if (msq.questId === 'MSQ-01') {
        var needK = (mProg.kills || 0) < 1;
        wx = needK ? 4.8 : 5.4;
        wz = needK ? 44.5 : 49.5;
        label = needK ? 'Main Quest: Defeat Outskirts Scavenger' : 'Main Quest: Gather Roadside Resource';
      } else if (msq.questId === 'MSQ-02') {
        wx = 0.0; wz = -11.9;
        label = 'Main Quest: Sunken Reliquary / Basin Foes';
      } else {
        wx = 18.0; wz = 36.0;
        label = 'Main Quest: ' + msq.title;
      }
    } else if (mReady) {
      label = 'RETURN MAIN QUEST: ' + npcName;
    } else {
      var cityShort = (CONTINENT_CITIES_V240[targetReg] && CONTINENT_CITIES_V240[targetReg].city.split(' ')[0]) || '';
      label = 'MAIN QUEST: ' + npcName + (reqLvM > 1 ? (' (' + cityShort + ' Lv.' + reqLvM + '+)') : '');
    }

    return { quest: msq, regionId: targetReg, x: wx, z: wz, ready: mReady, label: label, reqLv: reqLvM };
  }

  /* ==========================================================================
   * STEP 3B: UNCLIPPED SCROLLABLE WORLD MAP & INTERACTIVE CONTINENT ATLAS
   * ========================================================================== */
  function checkRegionLockV240(regionId, ss) {
    var reqLv = REGION_MIN_LVS_V240[regionId] || 1;
    var heroLv = getActiveHeroLevel(ss);
    return { allowed: heroLv >= reqLv, reqLv: reqLv, heroLv: heroLv };
  }

  function ensureAtlasTitlePlaqueDomV240() {
    if (typeof document === 'undefined') return null;
    var stage = document.getElementById('v100-carto-stage');
    if (!stage) return null;
    var pl = document.getElementById('v240-atlas-title-plaque');
    if (!pl) {
      pl = document.createElement('div');
      pl.id = 'v240-atlas-title-plaque';
      pl.innerHTML = '<div class="t-main" id="v240-plaque-main">THE SIX LANDS ATLAS</div>' +
                     '<div class="t-sub" id="v240-plaque-sub">Drag to Pan | +/- to Zoom | Tap Any City Crest</div>';
      stage.appendChild(pl);
    }
    return pl;
  }

  function computeContinentTransformV240(cw, ch) {
    var baseW = 1024.0, baseH = 640.0;
    var fitScale = Math.min(cw / baseW, ch / baseH);
    var scale = fitScale * Math.max(1.0, Math.min(2.6, v240.contZoom || 1.0));
    var drawW = baseW * scale;
    var drawH = baseH * scale;
    var maxPanX = Math.max(95, (drawW - cw) * 0.5 + 90);
    var maxPanY = Math.max(95, (drawH - ch) * 0.5 + 90);
    v240.contPanX = Math.max(-maxPanX, Math.min(maxPanX, v240.contPanX || 0));
    v240.contPanY = Math.max(-maxPanY, Math.min(maxPanY, v240.contPanY || 0));
    var ox = (cw - drawW) * 0.5 - v240.contPanX;
    var oy = (ch - drawH) * 0.5 - v240.contPanY;
    return { ox: ox, oy: oy, drawW: drawW, drawH: drawH, scale: scale };
  }

  function syncWorldMapHeaderAndActionStripV240() {
    if (typeof document === 'undefined') return;
    var VC = root.LFGVfxCompass;
    var st = VC && VC.state;
    var Eng = root.LFGEngine;
    if (!st || !Eng || !Eng.WORLD_ATLAS_V070) return;

    var w = resolveWorld();
    var ss = resolveSaveStore();
    var curRegId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var curMeta = CONTINENT_CITIES_V240[curRegId] || CONTINENT_CITIES_V240.REG_01_ASHENHOLD_BASIN;
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;

    var titleEl = document.getElementById('v086-map-title');
    var herePill = document.getElementById('v086-map-here-pill');
    var backBtn = document.getElementById('v086-map-back-continent-btn');
    var strip = document.getElementById('v086-map-action-strip');
    var leg = document.getElementById('v100-carto-legend');
    var cityTabs = document.getElementById('v100-carto-city-tabs');
    var allCitiesBtn = document.getElementById('v100-map-all-cities-btn');

    if (herePill) {
      var coordTxt = (lh && w && w.zone === 'CAMP') ? (' [' + Math.round(lh.x || 0) + 'm, ' + Math.round(lh.z || 0) + 'm]') : '';
      herePill.textContent = 'Here: ' + curMeta.city + coordTxt;
    }
    if (leg) leg.style.display = (st.mapTier === 'REGION') ? 'flex' : 'none';
    if (allCitiesBtn) allCitiesBtn.textContent = (st.mapTier === 'CONTINENT') ? 'My Zone' : '6 Cities';

    var plaque = ensureAtlasTitlePlaqueDomV240();
    if (plaque) {
      var pm = document.getElementById('v240-plaque-main');
      var ps = document.getElementById('v240-plaque-sub');
      if (st.mapTier === 'CONTINENT') {
        if (pm) pm.textContent = 'THE SIX LANDS ATLAS';
        if (ps) ps.textContent = 'Drag to Pan | +/- to Zoom | Tap Any City Crest';
      } else {
        var rMeta = CONTINENT_CITIES_V240[st.mapRegionId || curRegId] || curMeta;
        var rGate = checkRegionLockV240(st.mapRegionId || curRegId, ss);
        if (pm) pm.textContent = rMeta.short.toUpperCase();
        if (ps) ps.textContent = rGate.allowed ? ('Unlocked Territory (Lv.' + rMeta.band + ')') : ('LOCKED -- Requires Hero Lv.' + rGate.reqLv + '+');
      }
    }

    if (cityTabs) {
      var isCont = (st.mapTier === 'CONTINENT');
      var tabs = [
        '<button type="button" class="btn' + (isCont ? ' primary' : '') + '" data-v240city="CONTINENT" style="font-size:9.5px;padding:3px 9px;border-color:#fde047;">All 6 Cities Atlas</button>'
      ];
      Object.keys(CONTINENT_CITIES_V240).forEach(function (rid) {
        var meta = CONTINENT_CITIES_V240[rid];
        var g = checkRegionLockV240(rid, ss);
        var sel = (!isCont && st.mapRegionId === rid);
        var badge = g.allowed ? ('Lv.' + meta.band) : ('LOCKED Lv.' + g.reqLv + '+');
        tabs.push(
          '<button type="button" class="btn' + (sel ? ' primary' : '') + '" data-v240city="' + rid + '" style="font-size:9.2px;padding:3px 7px;' + (!g.allowed ? 'border-color:rgba(239,68,68,0.55);' : '') + '">' +
          esc(meta.city.split(' ')[0]) + ' <span style="color:' + (g.allowed ? '#86efac' : '#fca5a5') + ';font-size:8.4px;font-weight:900;">(' + badge + ')</span></button>'
        );
      });
      cityTabs.innerHTML = tabs.join('');
      cityTabs.querySelectorAll('[data-v240city]').forEach(function (b) {
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var pick = b.getAttribute('data-v240city');
          if (pick === 'CONTINENT') {
            st.mapTier = 'CONTINENT';
            v240.contZoom = 1.0; v240.contPanX = 0; v240.contPanY = 0;
          } else {
            st.mapTier = 'REGION';
            st.mapRegionId = pick;
            st.mapZoom = 1.25;
            st.mapPanX = 0; st.mapPanZ = 6;
          }
          syncWorldMapHeaderAndActionStripV240();
          renderWorldMapAuthoritativeV240();
        });
      });
    }

    if (st.mapTier === 'CONTINENT') {
      if (titleEl) titleEl.textContent = 'The Six Lands World Atlas -- All 6 Cities & Level Requirements';
      if (backBtn) {
        backBtn.style.display = 'inline-flex';
        backBtn.textContent = 'Zoom Current Zone';
      }
      if (strip) {
        strip.innerHTML = '<span style="font-size:10px;color:#fde047;font-weight:800;">Wayshrine Travel:</span>' +
          Object.keys(CONTINENT_CITIES_V240).map(function (rid) {
            var meta = CONTINENT_CITIES_V240[rid];
            var g = checkRegionLockV240(rid, ss);
            return '<button type="button" class="btn' + (rid === curRegId ? ' primary' : '') + '" data-v240ft="' + rid + '" style="font-size:9.3px;padding:3px 7px;' + (!g.allowed ? 'opacity:0.80;border-color:#ef4444;color:#fecaca;' : '') + '">' +
              (g.allowed ? '' : '[Locked Lv.' + g.reqLv + '+] ') + esc(meta.city.split(' ')[0]) + '</button>';
          }).join('');
        strip.querySelectorAll('[data-v240ft]').forEach(function (b) {
          b.addEventListener('click', function () {
            var rid = b.getAttribute('data-v240ft');
            var g = checkRegionLockV240(rid, ss);
            if (!g.allowed) {
              showToast('[LOCKED] ' + CONTINENT_CITIES_V240[rid].city + ' requires Hero Lv.' + g.reqLv + '+ (currently Lv.' + g.heroLv + ').');
              return;
            }
            if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.fastTravelToCapitalShrine === 'function') {
              root.LFGPatchV086_HudWorld.fastTravelToCapitalShrine(rid);
            }
          });
        });
      }
    } else {
      var zRid = st.mapRegionId || curRegId;
      var zMeta = CONTINENT_CITIES_V240[zRid] || curMeta;
      var zGate = checkRegionLockV240(zRid, ss);
      if (titleEl) {
        titleEl.textContent = zMeta.short + ' (' + (zGate.allowed ? ('Lv.' + zMeta.band) : ('LOCKED -- Requires Lv.' + zGate.reqLv + '+')) + ') -- Drag to Pan | Tap [Pin] to Mark';
      }
      if (backBtn) {
        backBtn.style.display = 'inline-flex';
        backBtn.textContent = '< All 6 Cities Atlas';
      }
      if (strip) {
        strip.innerHTML =
          '<button type="button" class="btn' + (zGate.allowed ? ' primary' : '') + '" id="v240-map-ft-btn" style="' + (!zGate.allowed ? 'border-color:#ef4444;color:#fca5a5;' : '') + '">' +
            (zGate.allowed ? ('Fast Travel: ' + esc(zMeta.city)) : ('Locked: Requires Hero Lv.' + zGate.reqLv + '+ (Now Lv.' + zGate.heroLv + ')')) +
          '</button>' +
          '<button type="button" class="btn" id="v240-map-cont-btn" style="border-color:#fde047;color:#fef08a;">View All 6 Cities Continent</button>';
        document.getElementById('v240-map-ft-btn').addEventListener('click', function () {
          if (!zGate.allowed) {
            showToast('[LOCKED] ' + zMeta.city + ' unlocks at Hero Lv.' + zGate.reqLv + '+ (currently Lv.' + zGate.heroLv + ').');
            return;
          }
          if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.fastTravelToCapitalShrine === 'function') {
            root.LFGPatchV086_HudWorld.fastTravelToCapitalShrine(zRid);
          }
        });
        document.getElementById('v240-map-cont-btn').addEventListener('click', function () {
          st.mapTier = 'CONTINENT';
          v240.contZoom = 1.0; v240.contPanX = 0; v240.contPanY = 0;
          syncWorldMapHeaderAndActionStripV240();
          renderWorldMapAuthoritativeV240();
        });
      }
    }
  }

  function renderWorldMapAuthoritativeV240() {
    if (typeof document === 'undefined') return;
    var VC = root.LFGVfxCompass;
    var st = VC && VC.state;
    var modal = document.getElementById('v086-world-map-modal');
    var canvas = document.getElementById('v100-carto-canvas');
    if (!st || !modal || !modal.classList.contains('active') || !canvas) return;

    ensureAtlasTitlePlaqueDomV240();
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var msqObj = findActiveOrNextQuestAndMsqTargetV240(w, ss);

    var rect = canvas.getBoundingClientRect();
    var cw = Math.max(260, Math.floor(rect.width));
    var ch = Math.max(240, Math.floor(rect.height));
    var dpr = Math.min(root.devicePixelRatio || 1, 2);

    if (st.mapTier === 'CONTINENT') {
      if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
        canvas.width = Math.floor(cw * dpr);
        canvas.height = Math.floor(ch * dpr);
      }
      var ctx = canvas.getContext('2d');
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      var seaBg = ctx.createRadialGradient(cw * 0.5, ch * 0.5, 40, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.75);
      seaBg.addColorStop(0, '#18364a');
      seaBg.addColorStop(1, '#08131d');
      ctx.fillStyle = seaBg;
      ctx.fillRect(0, 0, cw, ch);

      if (!st.continentCanvas && VC.__v240OrigRender) {
        try { VC.__v240OrigRender.call(VC); } catch (_) {}
      }
      var tf = computeContinentTransformV240(cw, ch);
      if (st.continentCanvas) {
        if (!st.continentCanvas.__v240BakedTitleCleared && st.continentCanvas.getContext) {
          st.continentCanvas.__v240BakedTitleCleared = true;
          var bc = st.continentCanvas.getContext('2d');
          if (bc) { bc.fillStyle = '#132b3c'; bc.fillRect(18, 14, 248, 56); }
        }
        ctx.drawImage(st.continentCanvas, tf.ox, tf.oy, tf.drawW, tf.drawH);
      }

      var curRegId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
      st.activePins = [];

      /* Draw subtle golden trade-road routes connecting the 6 Capital Cities */
      var roadPairs = [
        ['REG_01_ASHENHOLD_BASIN', 'REG_02_QADIRAN_GLASS_WASTES'],
        ['REG_01_ASHENHOLD_BASIN', 'REG_03_STEPPE_SALT_HIGHLANDS'],
        ['REG_01_ASHENHOLD_BASIN', 'REG_04_REED_FEN_LOWLANDS'],
        ['REG_01_ASHENHOLD_BASIN', 'REG_05_FJORD_SUN_PASS'],
        ['REG_01_ASHENHOLD_BASIN', 'REG_06_TIDAL_HARBOR_REACH'],
        ['REG_02_QADIRAN_GLASS_WASTES', 'REG_03_STEPPE_SALT_HIGHLANDS'],
        ['REG_04_REED_FEN_LOWLANDS', 'REG_06_TIDAL_HARBOR_REACH']
      ];
      ctx.save();
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.34)';
      ctx.lineWidth = 1.8;
      if (ctx.setLineDash) ctx.setLineDash([5, 5]);
      for (var rpi = 0; rpi < roadPairs.length; rpi++) {
        var cA = CONTINENT_CITIES_V240[roadPairs[rpi][0]];
        var cB = CONTINENT_CITIES_V240[roadPairs[rpi][1]];
        if (cA && cB) {
          ctx.beginPath();
          ctx.moveTo(tf.ox + cA.x * tf.scale, tf.oy + cA.y * tf.scale);
          ctx.lineTo(tf.ox + cB.x * tf.scale, tf.oy + cB.y * tf.scale);
          ctx.stroke();
        }
      }
      ctx.restore();

      Object.keys(CONTINENT_CITIES_V240).forEach(function (rid) {
        var lay = CONTINENT_CITIES_V240[rid];
        var px = tf.ox + lay.x * tf.scale;
        var py = tf.oy + lay.y * tf.scale;
        var isHere = (rid === curRegId);
        var gate = checkRegionLockV240(rid, ss);
        drawContinentCityEmblemAndPlaqueV241(ctx, rid, lay, px, py, isHere, gate, tf.scale, st);
      });

      if (msqObj && CONTINENT_CITIES_V240[msqObj.regionId]) {
        var mc = CONTINENT_CITIES_V240[msqObj.regionId];
        var mqx = tf.ox + mc.x * tf.scale;
        var mqy = tf.oy + mc.y * tf.scale;
        var pulse = 0.5 + 0.5 * Math.sin(Date.now() * 0.008);
        var mCol = msqObj.ready ? '#4ade80' : '#fde047';
        ctx.strokeStyle = mCol;
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.arc(mqx, mqy, 13 + pulse * 7, 0, Math.PI * 2); ctx.stroke();
      }

      ctx.restore();
      return;
    }

    /* REGION Tier: Render topographic base, then overlay Main Quest Objective Beacon */
    if (VC.__v240OrigRender) {
      VC.__v240OrigRender.call(VC);
    }
    if (msqObj) {
      var rCtx = canvas.getContext('2d');
      var viewReg = st.mapRegionId || (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
      var viewMeters = 260.0 / Math.max(0.88, Number(st.mapZoom) || 1.25);
      var pxPerM = Math.min(cw, ch) / viewMeters;
      var tx = msqObj.x, tz = msqObj.z, tag = msqObj.label;
      if (viewReg !== msqObj.regionId) {
        tx = -6.2; tz = 3.6;
        tag = msqObj.label + ' -> Travel at Wayshrine';
      }
      var qx = Math.max(20, Math.min(cw - 20, cw * 0.5 + (tx - (Number(st.mapPanX) || 0)) * pxPerM));
      var qy = Math.max(24, Math.min(ch - 24, ch * 0.5 + (tz - (Number(st.mapPanZ) || 0)) * pxPerM));
      var col = msqObj.ready ? '#4ade80' : '#fde047';

      rCtx.save();
      rCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var pls = 0.5 + 0.5 * Math.sin(Date.now() * 0.008);
      rCtx.strokeStyle = col;
      rCtx.lineWidth = 2.6;
      rCtx.beginPath(); rCtx.arc(qx, qy, 12 + pls * 6, 0, Math.PI * 2); rCtx.stroke();
      rCtx.font = 'bold 9.4px sans-serif';
      var sTag = tag.slice(0, 44);
      var tw = Math.min(cw - 16, Math.max(136, rCtx.measureText(sTag).width + 16));
      var lx = Math.max(8, Math.min(cw - tw - 8, qx - tw * 0.5));
      var ly = (qy > 56) ? (qy - 31) : (qy + 17);
      rCtx.fillStyle = 'rgba(10, 12, 24, 0.95)';
      rCtx.strokeStyle = col;
      rCtx.lineWidth = 1.6;
      rCtx.fillRect(lx, ly, tw, 19);
      rCtx.strokeRect(lx, ly, tw, 19);
      rCtx.fillStyle = col;
      rCtx.textAlign = 'center';
      rCtx.fillText(sTag, lx + tw * 0.5, ly + 13);
      rCtx.restore();
    }
  }

  function installWorldMapAndCompassHooksV240() {
    var VC = root.LFGVfxCompass;
    if (!VC || !VC.state) return;

    if (!VC.__v240MapHooked) {
      VC.__v240MapHooked = true;
      VC.__v240OrigRender = VC.renderCartographicMapFrame;
      VC.renderCartographicMapFrame = renderWorldMapAuthoritativeV240;

      var origUpdCmp = VC.updateOpenWorldCompassAndMapGps;
      if (typeof origUpdCmp === 'function') {
        VC.updateOpenWorldCompassAndMapGps = function () {
          var res;
          try {
            res = origUpdCmp.apply(this, arguments);
          } catch (_) {}
          var w = resolveWorld();
          var ss = resolveSaveStore();
          var msqObj = findActiveOrNextQuestAndMsqTargetV240(w, ss);

          if (msqObj && w && w.zone === 'CAMP' && msqObj.regionId !== (w.currentRegionId || 'REG_01_ASHENHOLD_BASIN')) {
            var ov = document.getElementById('v090-compass-overlay');
            var lh = w.getLocalHero ? w.getLocalHero() : null;
            var cam = VC.state.camera || (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera);
            if (ov && lh && cam && cam.matrixWorld && !ov.querySelector('.v240-crossreg-msq')) {
              var me = cam.matrixWorld.elements;
              var heading = Math.atan2(-me[8], me[10]);
              var pAng = Math.atan2(-6.2 - (lh.x || 0), -(3.6 - (lh.z || 0)));
              var diff = shortestAngleDelta(heading, pAng);
              var clamped = Math.max(-0.82, Math.min(0.82, diff));
              var pct = 50 + (clamped / 0.89) * 46;
              var badge = document.createElement('span');
              badge.className = 'v090-cmp-pin v240-crossreg-msq';
              badge.style.cssText = 'left:' + pct.toFixed(1) + '%;color:#facc15;';
              badge.innerHTML = '&#9733; <span>MSQ Lv.' + msqObj.reqLv + '+</span>';
              ov.appendChild(badge);
            }
          }
          renderWorldMapAuthoritativeV240();
          return res;
        };
      }
    }

    var HW = root.LFGPatchV086_HudWorld;
    if (HW && typeof HW.openWorldMapModal === 'function' && !HW.__v240OpenMapPatched) {
      HW.__v240OpenMapPatched = true;
      var origOpenM = HW.openWorldMapModal;
      HW.openWorldMapModal = function (zoomReg) {
        var r = origOpenM.apply(this, arguments);
        if (zoomReg === 'CONTINENT') {
          v240.contZoom = 1.0; v240.contPanX = 0; v240.contPanY = 0;
        }
        syncWorldMapHeaderAndActionStripV240();
        renderWorldMapAuthoritativeV240();
        return r;
      };
    }

    if (typeof document !== 'undefined' && !document.__v240MapControlsBound) {
      document.__v240MapControlsBound = true;

      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var st = VC.state;

        if (t.closest('#v100-map-all-cities-btn')) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          st.mapTier = (st.mapTier === 'CONTINENT') ? 'REGION' : 'CONTINENT';
          if (st.mapTier === 'CONTINENT') {
            v240.contZoom = 1.0; v240.contPanX = 0; v240.contPanY = 0;
          } else if (!st.mapRegionId) {
            var w = resolveWorld();
            st.mapRegionId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          }
          syncWorldMapHeaderAndActionStripV240();
          renderWorldMapAuthoritativeV240();
          return;
        }
        if (t.closest('#v086-map-back-continent-btn')) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          if (st.mapTier === 'REGION') {
            st.mapTier = 'CONTINENT';
            v240.contZoom = 1.0; v240.contPanX = 0; v240.contPanY = 0;
          } else {
            var w2 = resolveWorld();
            st.mapTier = 'REGION';
            st.mapRegionId = (w2 && w2.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          }
          syncWorldMapHeaderAndActionStripV240();
          renderWorldMapAuthoritativeV240();
          return;
        }
        if (t.closest('#v100-map-zoom-in') && st.mapTier === 'CONTINENT') {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          v240.contZoom = Math.min(2.6, (v240.contZoom || 1.0) * 1.28);
          renderWorldMapAuthoritativeV240();
          return;
        }
        if (t.closest('#v100-map-zoom-out') && st.mapTier === 'CONTINENT') {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          v240.contZoom = Math.max(1.0, (v240.contZoom || 1.0) / 1.28);
          if (v240.contZoom <= 1.02) { v240.contPanX = 0; v240.contPanY = 0; }
          renderWorldMapAuthoritativeV240();
          return;
        }
        if (t.closest('#v100-map-center-me') && st.mapTier === 'CONTINENT') {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          v240.contZoom = 1.0; v240.contPanX = 0; v240.contPanY = 0;
          renderWorldMapAuthoritativeV240();
          return;
        }
        if (t.closest('#v100-map-center-me, #v11c-hub-map-tile, #compass-ribbon, #v100-minimap-canvas, #v11c-open-world-map-from-set')) {
          setTimeout(function () {
            syncWorldMapHeaderAndActionStripV240();
            renderWorldMapAuthoritativeV240();
          }, 25);
        }
      }, true);

      /* Interactive Drag-Panning + Pinch/Wheel Zoom on CONTINENT Tier + Mobile Touch [Pin] */
      document.addEventListener('wheel', function (ev) {
        var stage = document.getElementById('v100-carto-stage');
        if (!stage || !ev.target || !stage.contains(ev.target)) return;
        var st = VC.state;
        if (st && st.mapTier === 'CONTINENT') {
          ev.preventDefault();
          var factor = ev.deltaY < 0 ? 1.16 : (1 / 1.16);
          v240.contZoom = Math.max(1.0, Math.min(2.6, (v240.contZoom || 1.0) * factor));
          if (v240.contZoom <= 1.02) { v240.contPanX = 0; v240.contPanY = 0; }
          renderWorldMapAuthoritativeV240();
        }
      }, { passive: false, capture: true });

      document.addEventListener('pointerdown', function (ev) {
        var stage = document.getElementById('v100-carto-stage');
        if (!stage || !ev.target || !stage.contains(ev.target)) return;
        if (ev.target.closest && ev.target.closest('button')) return;
        v240.contTouches[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
        var keys = Object.keys(v240.contTouches);
        if (keys.length === 2) {
          var pA = v240.contTouches[keys[0]], pB = v240.contTouches[keys[1]];
          v240.contPinchDist = Math.max(20, Math.hypot(pA.x - pB.x, pA.y - pB.y));
          v240.contPinchZoom = v240.contZoom || 1.0;
          v240.contMoved = true;
          return;
        }
        v240.contDragging = true;
        v240.contMoved = false;
        v240.contStartX = ev.clientX;
        v240.contStartY = ev.clientY;
        v240.contPanStartX = v240.contPanX || 0;
        v240.contPanStartY = v240.contPanY || 0;
      }, true);

      document.addEventListener('pointermove', function (ev) {
        var st = VC.state;
        if (v240.contTouches[ev.pointerId]) {
          v240.contTouches[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
        }
        var keys = Object.keys(v240.contTouches);
        if (keys.length === 2 && st && st.mapTier === 'CONTINENT' && v240.contPinchDist > 0) {
          var pA = v240.contTouches[keys[0]], pB = v240.contTouches[keys[1]];
          var curD = Math.max(20, Math.hypot(pA.x - pB.x, pA.y - pB.y));
          v240.contZoom = Math.max(1.0, Math.min(2.6, v240.contPinchZoom * (curD / v240.contPinchDist)));
          renderWorldMapAuthoritativeV240();
          return;
        }
        if (!v240.contDragging) return;
        var dx = ev.clientX - v240.contStartX;
        var dy = ev.clientY - v240.contStartY;
        if (Math.hypot(dx, dy) > 8) v240.contMoved = true;
        if (st && st.mapTier === 'CONTINENT' && v240.contMoved) {
          v240.contPanX = v240.contPanStartX - dx;
          v240.contPanY = v240.contPanStartY - dy;
          renderWorldMapAuthoritativeV240();
        }
      }, true);

      var endContPtr = function (ev) {
        delete v240.contTouches[ev.pointerId];
        if (Object.keys(v240.contTouches).length < 2) v240.contPinchDist = 0;
        if (!v240.contDragging) return;
        var moved = Math.hypot(ev.clientX - v240.contStartX, ev.clientY - v240.contStartY);
        v240.contDragging = false;
        var st = VC.state;
        var canvas = document.getElementById('v100-carto-canvas');
        var stage = document.getElementById('v100-carto-stage');
        if (!st || !canvas || !stage || moved > 22) return;

        if (st.mapTier === 'CONTINENT') {
          var rC = canvas.getBoundingClientRect();
          var lx = ev.clientX - rC.left, ly = ev.clientY - rC.top;
          var pins = st.activePins || [];
          for (var i = pins.length - 1; i >= 0; i--) {
            if (Math.hypot(lx - pins[i].cx, ly - pins[i].cy) <= (pins[i].hitR || 44) && pins[i].zoomToRegion) {
              ev.stopImmediatePropagation();
              st.mapTier = 'REGION';
              st.mapRegionId = pins[i].zoomToRegion;
              st.mapZoom = 1.25;
              st.mapPanX = 0; st.mapPanZ = 6;
              syncWorldMapHeaderAndActionStripV240();
              renderWorldMapAuthoritativeV240();
              return;
            }
          }
          return;
        }

        if (st.waypointMode && st.mapTier === 'REGION') {
          ev.stopImmediatePropagation();
          var rect = canvas.getBoundingClientRect();
          var viewMeters = 260.0 / Math.max(0.88, st.mapZoom || 1.25);
          var pxPerM = Math.min(rect.width, rect.height) / viewMeters;
          var wx = Math.max(-123, Math.min(123, (st.mapPanX || 0) + ((ev.clientX - rect.left) - rect.width * 0.5) / pxPerM));
          var wz = Math.max(-123, Math.min(123, (st.mapPanZ || 0) + ((ev.clientY - rect.top) - rect.height * 0.5) / pxPerM));
          var w = resolveWorld();
          var regId = st.mapRegionId || (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          st.customWaypoint = { regionId: regId, x: wx, z: wz };
          st.waypointMode = false;
          stage.classList.remove('waypoint-arm');
          var wpBtn = document.getElementById('v100-map-waypoint-btn');
          if (wpBtn) { wpBtn.classList.remove('primary'); wpBtn.textContent = 'Clr Pin'; }
          renderWorldMapAuthoritativeV240();
          showToast('Map Pin Placed at [' + Math.round(wx) + 'm, ' + Math.round(wz) + 'm] -- Tracked on Compass & Sky-Beam!');
        }
      };
      document.addEventListener('pointerup', endContPtr, true);
      document.addEventListener('pointercancel', endContPtr, true);
    }
  }

  /* ==========================================================================
   * STEP 3C: BESPOKE 3D FURNITURE SCULPTURES & DECOUPLED LIVE 3D PROP PREVIEW
   * ========================================================================== */
  function buildDistinctBespokeEmporiumProp3DV240(T, furnId, labelStr) {
    var id = String(furnId || '').toLowerCase();
    var lbl = String(labelStr || '').toLowerCase();
    var tag = id + ' ' + lbl;
    var grp = new T.Group();
    grp.name = 'LFG_V240_Furn_' + id;

    var mat = function (hex, rough, metal, emHex, emInt) {
      var opts = { color: hex, roughness: rough !== undefined ? rough : 0.45, metalness: metal !== undefined ? metal : 0.25 };
      if (emHex !== undefined) {
        opts.emissive = emHex;
        opts.emissiveIntensity = emInt !== undefined ? emInt : 0.65;
      }
      return new T.MeshStandardMaterial(opts);
    };

    /* 1. FIRST-BELL RESONANT PIPE ORGAN (Mahogany Console + 9 Gilded Cathedral Pipes + Ivory Keys) */
    if (/organ|jukebox|choir_console|bell_organ/.test(tag)) {
      var woodM = mat(0x3b1d0e, 0.55, 0.12);
      var trimM = mat(0xd4af37, 0.25, 0.88);
      var brassM = mat(0xfacc15, 0.22, 0.92, 0x854d0e, 0.22);
      var ivoryM = mat(0xf8fafc, 0.30, 0.05);
      var glowM = mat(0x38bdf8, 0.15, 0.20, 0x38bdf8, 0.85);

      var base = new T.Mesh(new T.BoxGeometry(1.75, 0.92, 0.78), woodM);
      base.position.y = 0.46;
      var upper = new T.Mesh(new T.BoxGeometry(1.62, 0.68, 0.52), woodM);
      upper.position.set(0, 1.18, -0.10);
      var keyBed = new T.Mesh(new T.BoxGeometry(1.18, 0.09, 0.28), ivoryM);
      keyBed.position.set(0, 0.86, 0.30);
      var crown = new T.Mesh(new T.BoxGeometry(1.72, 0.12, 0.60), trimM);
      crown.position.set(0, 1.54, -0.10);
      grp.add(base, upper, keyBed, crown);

      var pipeHeights = [0.75, 1.02, 1.32, 1.62, 1.92, 1.62, 1.32, 1.02, 0.75];
      for (var pi = 0; pi < pipeHeights.length; pi++) {
        var ph = pipeHeights[pi];
        var px = (pi - 4) * 0.17;
        var rad = pi === 4 ? 0.072 : (Math.abs(pi - 4) <= 1 ? 0.060 : 0.048);
        var pipe = new T.Mesh(new T.CylinderGeometry(rad, rad * 0.92, ph, 14), brassM);
        pipe.position.set(px, 1.48 + ph * 0.5, -0.12);
        var tip = new T.Mesh(new T.ConeGeometry(rad * 1.18, 0.14, 14), trimM);
        tip.position.set(px, 1.48 + ph + 0.07, -0.12);
        grp.add(pipe, tip);
      }
      var roseOrb = new T.Mesh(new T.OctahedronGeometry(0.16, 1), glowM);
      roseOrb.position.set(0, 1.24, 0.19);
      grp.add(roseOrb);
      return grp;
    }

    /* 2. QADIRAN SMOKED-COPPER HEARTH BOWL / BRAZIER (Tripod Legs + Copper Basin + Coals + Twin-Tone Flame) */
    if (/hearth|brazier|bowl|firepit|pyre|censer/.test(tag)) {
      var ironM = mat(0x1e293b, 0.58, 0.75);
      var copperM = mat(0xb45309, 0.30, 0.86);
      var coalM = mat(0x7f1d1d, 0.80, 0.10, 0xdc2626, 0.65);
      var flameOuterM = new T.MeshBasicMaterial({ color: 0xf97316 });
      var flameCoreM = new T.MeshBasicMaterial({ color: 0xfef08a });

      for (var li = 0; li < 3; li++) {
        var la = (li / 3) * Math.PI * 2;
        var leg = new T.Mesh(new T.CylinderGeometry(0.05, 0.035, 0.62, 8), ironM);
        leg.position.set(Math.cos(la) * 0.42, 0.28, Math.sin(la) * 0.42);
        leg.rotation.z = -Math.cos(la) * 0.24;
        leg.rotation.x = Math.sin(la) * 0.24;
        grp.add(leg);
      }
      var bowl = new T.Mesh(new T.CylinderGeometry(0.66, 0.38, 0.34, 20), copperM);
      bowl.position.y = 0.56;
      var rim = new T.Mesh(new T.TorusGeometry(0.66, 0.045, 10, 24), mat(0xf59e0b, 0.25, 0.90));
      rim.rotation.x = Math.PI * 0.5;
      rim.position.y = 0.73;
      var coals = new T.Mesh(new T.CylinderGeometry(0.56, 0.50, 0.10, 16), coalM);
      coals.position.y = 0.70;
      var fl1 = new T.Mesh(new T.ConeGeometry(0.28, 0.72, 9), flameOuterM);
      fl1.position.y = 1.08;
      var fl2 = new T.Mesh(new T.ConeGeometry(0.16, 0.52, 8), flameCoreM);
      fl2.position.set(0.08, 1.02, 0.06);
      var fl3 = new T.Mesh(new T.ConeGeometry(0.15, 0.46, 8), flameOuterM);
      fl3.position.set(-0.12, 0.96, -0.05);
      grp.add(bowl, rim, coals, fl1, fl2, fl3);
      return grp;
    }

    /* 3. ILLUMINATED ROSE-WINDOW RELIQUARY (Carved Stone Pedestal + Stained-Glass Multi-Jewel Wheel) */
    if (/rose|window|stained|lancet|reliquary/.test(tag)) {
      var stoneM = mat(0xcbd5e1, 0.62, 0.10);
      var leadM = mat(0x1e1b4b, 0.40, 0.65);
      var goldM = mat(0xfacc15, 0.24, 0.88);
      var ped = new T.Mesh(new T.BoxGeometry(1.36, 0.36, 0.52), stoneM);
      ped.position.y = 0.18;
      var ringFrame = new T.Mesh(new T.TorusGeometry(0.68, 0.09, 12, 28), stoneM);
      ringFrame.position.y = 1.08;
      var innerGold = new T.Mesh(new T.TorusGeometry(0.58, 0.035, 10, 28), goldM);
      innerGold.position.y = 1.08;
      grp.add(ped, ringFrame, innerGold);

      var glassCols = [0xef4444, 0x3b82f6, 0xa855f7, 0xf59e0b, 0x10b981, 0xec4899, 0x38bdf8, 0xfacc15];
      for (var gi = 0; gi < 8; gi++) {
        var ga = (gi / 8) * Math.PI * 2;
        var petal = new T.Mesh(
          new T.CylinderGeometry(0.16, 0.05, 0.06, 8),
          mat(glassCols[gi], 0.15, 0.10, glassCols[gi], 0.85)
        );
        petal.rotation.x = Math.PI * 0.5;
        petal.position.set(Math.cos(ga) * 0.33, 1.08 + Math.sin(ga) * 0.33, 0);
        var spoke = new T.Mesh(new T.BoxGeometry(0.035, 1.14, 0.07), leadM);
        spoke.position.y = 1.08;
        spoke.rotation.z = ga;
        grp.add(petal, spoke);
      }
      var hub = new T.Mesh(new T.CylinderGeometry(0.15, 0.15, 0.08, 16), mat(0xfef08a, 0.15, 0.30, 0xfacc15, 0.90));
      hub.rotation.x = Math.PI * 0.5;
      hub.position.y = 1.08;
      grp.add(hub);
      return grp;
    }

    /* 4. RIME-BELL SOLSTICE TREE / WORLD-TREE SAPLING */
    if (/solstice|pine|evergreen|tree|bough|sapling|wreath/.test(tag)) {
      var isFrost = /rime|solstice|frost|glacial|ice/.test(tag);
      var trunk = new T.Mesh(new T.CylinderGeometry(0.14, 0.20, 0.58, 10), mat(0x4a2c16, 0.78, 0.05));
      trunk.position.y = 0.29;
      var pot = new T.Mesh(new T.CylinderGeometry(0.36, 0.28, 0.26, 14), mat(0x78350f, 0.55, 0.35));
      pot.position.y = 0.13;
      grp.add(pot, trunk);

      var leafHex = isFrost ? 0x0f766e : 0x15803d;
      var radii = [0.78, 0.58, 0.38], heights = [0.85, 0.74, 0.62], ys = [0.86, 1.38, 1.84];
      for (var ti = 0; ti < 3; ti++) {
        var cone = new T.Mesh(new T.ConeGeometry(radii[ti], heights[ti], 12), mat(leafHex, 0.62, 0.08));
        cone.position.y = ys[ti];
        grp.add(cone);
      }
      var ornCols = [0xfacc15, 0xef4444, 0x38bdf8, 0xe879f9];
      for (var oi = 0; oi < 8; oi++) {
        var oa = (oi / 8) * Math.PI * 2;
        var orad = 0.52 - (oi % 3) * 0.12;
        var orb = new T.Mesh(new T.SphereGeometry(0.065, 10, 8), mat(ornCols[oi % 4], 0.20, 0.70, ornCols[oi % 4], 0.60));
        orb.position.set(Math.cos(oa) * orad, 0.72 + (oi % 3) * 0.42, Math.sin(oa) * orad);
        grp.add(orb);
      }
      var star = new T.Mesh(new T.OctahedronGeometry(0.16, 0), mat(0xfef08a, 0.15, 0.80, 0xfacc15, 1.0));
      star.position.y = 2.24;
      grp.add(star);
      return grp;
    }

    /* 5. CELESTIAL ASTROLABE / ORRERY */
    if (/astrolabe|orrery|celestial|astral|globe|compass/.test(tag)) {
      var brass = mat(0xd97706, 0.24, 0.90);
      var pedA = new T.Mesh(new T.CylinderGeometry(0.24, 0.44, 0.64, 14), mat(0x1e293b, 0.50, 0.60));
      pedA.position.y = 0.32;
      var sun = new T.Mesh(new T.SphereGeometry(0.20, 14, 12), mat(0xfef08a, 0.15, 0.30, 0xf59e0b, 1.0));
      sun.position.y = 1.18;
      grp.add(pedA, sun);
      var tilts = [[0.35, 0.0, 0.62], [-0.45, 0.6, 0.50], [0.85, -0.5, 0.38]];
      for (var ri = 0; ri < tilts.length; ri++) {
        var rMesh = new T.Mesh(new T.TorusGeometry(tilts[ri][2], 0.025, 8, 28), brass);
        rMesh.position.y = 1.18;
        rMesh.rotation.set(tilts[ri][0], tilts[ri][1], ri * 0.4);
        grp.add(rMesh);
      }
      return grp;
    }

    /* 6. FOUNTAIN / WATER BASIN / KOI POOL */
    if (/fountain|pool|basin|water|well|oasis|lotus|koi/.test(tag)) {
      var marble = mat(0xe2e8f0, 0.35, 0.10);
      var water = mat(0x06b6d4, 0.12, 0.25, 0x0891b2, 0.45);
      var b1 = new T.Mesh(new T.CylinderGeometry(0.92, 0.84, 0.28, 20), marble);
      b1.position.y = 0.14;
      var w1 = new T.Mesh(new T.CylinderGeometry(0.84, 0.84, 0.06, 20), water);
      w1.position.y = 0.27;
      var col = new T.Mesh(new T.CylinderGeometry(0.18, 0.24, 0.72, 12), marble);
      col.position.y = 0.56;
      var b2 = new T.Mesh(new T.CylinderGeometry(0.48, 0.32, 0.18, 16), marble);
      b2.position.y = 0.94;
      var plume = new T.Mesh(new T.ConeGeometry(0.16, 0.42, 10), mat(0xbae6fd, 0.10, 0.10, 0x38bdf8, 0.75));
      plume.position.y = 1.22;
      grp.add(b1, w1, col, b2, plume);
      return grp;
    }

    /* 7. CRYSTAL / FULGURITE MONOLITH / WARD STONE (Distinct Hash-Varied Colors & Multi-Prism Angles!) */
    if (/crystal|monolith|fulgurite|rime|ice|shard|obelisk|pillar|beacon|ward/.test(tag)) {
      var h = fnvHash(id);
      var palette = [0x38bdf8, 0xa855f7, 0x34d399, 0xf43f5e, 0xfacc15, 0xfb923c];
      var mainCol = palette[h % palette.length];
      var secCol = palette[(h + 2) % palette.length];
      var plinth = new T.Mesh(new T.CylinderGeometry(0.58, 0.68, 0.22, 6 + (h % 4)), mat(0x334155, 0.68, 0.25));
      plinth.position.y = 0.11;
      var c1 = new T.Mesh(new T.ConeGeometry(0.28, 1.52, 5 + (h % 3)), mat(mainCol, 0.18, 0.35, mainCol, 0.65));
      c1.position.y = 0.92;
      var c2 = new T.Mesh(new T.ConeGeometry(0.18, 0.98, 6), mat(secCol, 0.15, 0.25, secCol, 0.85));
      c2.position.set(0.26, 0.62, 0.14);
      c2.rotation.z = -0.24;
      var c3 = new T.Mesh(new T.ConeGeometry(0.16, 0.86, 6), mat(mainCol, 0.20, 0.30, mainCol, 0.55));
      c3.position.set(-0.24, 0.56, -0.12);
      c3.rotation.z = 0.28;
      grp.add(plinth, c1, c2, c3);
      return grp;
    }

    /* 8. THRONE / CHAIR / BENCH / DIVAN */
    if (/throne|chair|seat|bench|divan/.test(tag)) {
      var velvet = mat(0x991b1b, 0.68, 0.08);
      var gild = mat(0xd4af37, 0.26, 0.88);
      var seat = new T.Mesh(new T.BoxGeometry(0.88, 0.42, 0.78), velvet);
      seat.position.y = 0.26;
      var back = new T.Mesh(new T.BoxGeometry(0.86, 1.48, 0.16), velvet);
      back.position.set(0, 0.96, -0.32);
      var crest = new T.Mesh(new T.OctahedronGeometry(0.18, 0), gild);
      crest.position.set(0, 1.78, -0.32);
      var armL = new T.Mesh(new T.BoxGeometry(0.14, 0.34, 0.76), gild);
      armL.position.set(-0.46, 0.54, 0);
      var armR = armL.clone(); armR.position.x = 0.46;
      grp.add(seat, back, crest, armL, armR);
      return grp;
    }

    /* 9. TABLE / BANQUET / ALCHEMY BENCH / BOOKSHELF / FORGE */
    if (/table|banquet|feast|desk|workbench|alchemy|shelf|bookcase|anvil|forge/.test(tag)) {
      var oak = mat(0x451a03, 0.65, 0.12);
      var top = new T.Mesh(new T.BoxGeometry(1.72, 0.14, 0.94), oak);
      top.position.y = 0.78;
      grp.add(top);
      [[-0.72, -0.36], [0.72, -0.36], [-0.72, 0.36], [0.72, 0.36]].forEach(function (p) {
        var lg = new T.Mesh(new T.BoxGeometry(0.12, 0.76, 0.12), oak);
        lg.position.set(p[0], 0.38, p[1]);
        grp.add(lg);
      });
      var flask1 = new T.Mesh(new T.SphereGeometry(0.12, 10, 8), mat(0x22c55e, 0.15, 0.20, 0x22c55e, 0.80));
      flask1.position.set(-0.36, 0.96, 0);
      var goblet = new T.Mesh(new T.CylinderGeometry(0.09, 0.06, 0.22, 10), mat(0xfacc15, 0.22, 0.90));
      goblet.position.set(0.32, 0.96, 0.08);
      grp.add(flask1, goblet);
      return grp;
    }

    /* 10. CHANDELIER / LANTERN / CANDELABRA */
    if (/chandelier|lantern|lamp|candle|candelabra|light/.test(tag)) {
      var wrought = mat(0x1e293b, 0.45, 0.82);
      var post = new T.Mesh(new T.CylinderGeometry(0.05, 0.14, 1.38, 10), wrought);
      post.position.y = 0.69;
      var wheel = new T.Mesh(new T.TorusGeometry(0.54, 0.04, 8, 20), wrought);
      wheel.rotation.x = Math.PI * 0.5;
      wheel.position.y = 1.24;
      grp.add(post, wheel);
      for (var ci = 0; ci < 6; ci++) {
        var ca = (ci / 6) * Math.PI * 2;
        var cup = new T.Mesh(new T.CylinderGeometry(0.05, 0.04, 0.16, 8), mat(0xfef3c7, 0.40, 0.10));
        cup.position.set(Math.cos(ca) * 0.54, 1.34, Math.sin(ca) * 0.54);
        var fl = new T.Mesh(new T.SphereGeometry(0.055, 8, 8), mat(0xfef08a, 0.10, 0.10, 0xf59e0b, 1.0));
        fl.position.set(Math.cos(ca) * 0.54, 1.46, Math.sin(ca) * 0.54);
        grp.add(cup, fl);
      }
      return grp;
    }

    /* 11. RUG / CARPET / HERALDIC BANNER */
    if (/rug|carpet|runner|mat|mosaic/.test(tag)) {
      var hR = fnvHash(id);
      var rugCols = [0x991b1b, 0x1e3a8a, 0x065f46, 0x6b21a8, 0x92400e];
      var rug = new T.Mesh(new T.BoxGeometry(1.85, 0.05, 1.28), mat(rugCols[hR % rugCols.length], 0.82, 0.04));
      rug.position.y = 0.03;
      var border = new T.Mesh(new T.BoxGeometry(1.94, 0.035, 1.36), mat(0xd4af37, 0.45, 0.65));
      border.position.y = 0.018;
      grp.add(border, rug);
      return grp;
    }
    if (/banner|tapestry|standard|flag|crest/.test(tag)) {
      var hB = fnvHash(id);
      var banCols = [0xb91c1c, 0x1d4ed8, 0x047857, 0x7e22ce];
      var pole = new T.Mesh(new T.CylinderGeometry(0.04, 0.05, 1.92, 10), mat(0xd4af37, 0.28, 0.88));
      pole.position.y = 0.96;
      var bar = new T.Mesh(new T.CylinderGeometry(0.035, 0.035, 0.96, 10), mat(0xd4af37, 0.28, 0.88));
      bar.rotation.z = Math.PI * 0.5;
      bar.position.y = 1.82;
      var cloth = new T.Mesh(new T.BoxGeometry(0.78, 1.28, 0.04), mat(banCols[hB % banCols.length], 0.72, 0.08));
      cloth.position.set(0, 1.16, 0.04);
      grp.add(pole, bar, cloth);
      return grp;
    }

    /* 12. HASH-VARIED RELIC SCULPTURE (Guarantees Distinct Geometry & Palette Per ID) */
    var hv = fnvHash(id || lbl || 'prop');
    var bodyCols = [0x38bdf8, 0xf59e0b, 0x34d399, 0xe879f9, 0xf87171, 0x60a5fa];
    var metalCols = [0xd4af37, 0xcbd5e1, 0xfb923c, 0x2dd4bf];
    var cMain = bodyCols[hv % bodyCols.length];
    var cTrim = metalCols[(hv >>> 3) % metalCols.length];

    var pedS = new T.Mesh(new T.CylinderGeometry(0.46, 0.56, 0.30, 6 + (hv % 7)), mat(0x334155, 0.55, 0.35));
    pedS.position.y = 0.15;
    var ringS = new T.Mesh(new T.TorusGeometry(0.44, 0.045, 8, 22), mat(cTrim, 0.24, 0.88));
    ringS.position.y = 0.95;
    ringS.rotation.y = (hv % 5) * 0.4;
    var shapeIdx = (hv >>> 5) % 4;
    var jewelGeo = shapeIdx === 0 ? new T.OctahedronGeometry(0.32, 0)
      : (shapeIdx === 1 ? new T.DodecahedronGeometry(0.30, 0)
      : (shapeIdx === 2 ? new T.TorusKnotGeometry(0.22, 0.065, 36, 8)
      : new T.ConeGeometry(0.30, 0.78, 5)));
    var jewel = new T.Mesh(jewelGeo, mat(cMain, 0.18, 0.45, cMain, 0.60));
    jewel.position.y = 0.95;
    grp.add(pedS, ringS, jewel);
    return grp;
  }

  function installArtisanShopDistinctPropsAndFlushThumbsV240() {
    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    var T = root.THREE;
    if (!GWM || !GWM.prototype || !T) return;

    if (!GWM.prototype.__v240DistinctPropsInstalled) {
      GWM.prototype.__v240DistinctPropsInstalled = true;
      var origBuildFurn = GWM.prototype.buildEmporiumFurnitureMesh;
      var NATIVE_UNIQUE_IDS = {
        furn_banquet_table: true,
        furn_velvet_divan: true,
        furn_world_tree_planter: true,
        furn_stained_arch: true,
        furn_guild_anvil_stand: true
      };

      GWM.prototype.buildEmporiumFurnitureMesh = function (furnId, uid) {
        var fid = String(furnId || '');
        if (NATIVE_UNIQUE_IDS[fid] && typeof origBuildFurn === 'function') {
          return origBuildFurn.apply(this, arguments);
        }
        var Eng = root.LFGEngine;
        var def = (Eng && Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG))
          ? Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === fid; })
          : null;
        return buildDistinctBespokeEmporiumProp3DV240(this.THREE || T, fid, def && def.label);
      };
    }

    var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
    if (H85 && !v240.thumbsPurged) {
      v240.thumbsPurged = true;
      H85.empThumbCache = {};
      if (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state) {
        root.LFGPhase2NextGen.state.decorIconCache = {};
      }
      if (typeof document !== 'undefined') {
        var staleImgs = document.querySelectorAll('.v085-emp-tile img');
        for (var i = 0; i < staleImgs.length; i++) {
          delete staleImgs[i].dataset.v100Accurate1to1;
          delete staleImgs[i].dataset.v240DistinctSnap;
        }
      }
    }
  }

  function snapshotDistinctPropDataUrlV240(furnId, mainGl) {
    var T = root.THREE;
    var Eng = root.LFGEngine;
    var wm = resolveWorldMgr();
    if (!T || !Eng || !mainGl) return '';
    var def = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === furnId; });
    if (!def) return '';

    var snapScn = new T.Scene();
    snapScn.add(new T.HemisphereLight(0xfff7e6, 0x1e1b4b, 1.5));
    var kl = new T.DirectionalLight(0xfff0c8, 2.0);
    kl.position.set(2.6, 4.4, 3.6);
    snapScn.add(kl);

    var ped = new T.Mesh(
      new T.CylinderGeometry(1.25, 1.36, 0.08, 24),
      new T.MeshStandardMaterial({ color: 0x1b1730, metalness: 0.45, roughness: 0.38 })
    );
    ped.position.y = -0.04;
    var rim = new T.Mesh(
      new T.TorusGeometry(1.26, 0.03, 8, 28),
      new T.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.88, roughness: 0.24 })
    );
    rim.rotation.x = Math.PI * 0.5;
    snapScn.add(ped, rim);

    var grp = new T.Group();
    var fids = (def.isBundle && Array.isArray(def.bundleItems) && def.bundleItems.length > 0)
      ? def.bundleItems.slice(0, 4)
      : [def.furnId];
    for (var i = 0; i < fids.length; i++) {
      var m = (wm && typeof wm.buildEmporiumFurnitureMesh === 'function')
        ? wm.buildEmporiumFurnitureMesh(fids[i], 'snap240_' + i)
        : buildDistinctBespokeEmporiumProp3DV240(T, fids[i], def.label);
      if (fids.length > 1) {
        var a = (i / fids.length) * Math.PI * 2 + 0.4;
        m.position.set(Math.cos(a) * 0.58, 0, Math.sin(a) * 0.58);
        m.scale.setScalar(0.76);
      }
      grp.add(m);
    }
    grp.rotation.y = 0.55;
    snapScn.add(grp);

    var box = new T.Box3().setFromObject(grp);
    var dist = 3.3, fy = 0.68;
    if (!box.isEmpty()) {
      var sz = new T.Vector3(), ctr = new T.Vector3();
      box.getSize(sz); box.getCenter(ctr);
      grp.position.x = -ctr.x; grp.position.z = -ctr.z;
      dist = Math.min(6.8, Math.max(2.3, Math.max(1.0, sz.x, sz.y, sz.z) * 1.56));
      fy = Math.max(0.36, Math.min(1.7, sz.y * 0.46));
    }

    var tw = 160, th = 112;
    if (!v240.snapRT) {
      v240.snapRT = new T.WebGLRenderTarget(tw, th, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
      v240.snapBuf = new Uint8Array(tw * th * 4);
      v240.snapCv = document.createElement('canvas');
      v240.snapCv.width = tw; v240.snapCv.height = th;
    }
    var cam = new T.PerspectiveCamera(40, tw / th, 0.1, 40);
    cam.position.set(0, fy + dist * 0.42, dist * 0.92);
    cam.lookAt(0, fy * 0.85, 0);

    var prevTarget = mainGl.getRenderTarget ? mainGl.getRenderTarget() : null;
    var prevCol = new T.Color();
    if (mainGl.getClearColor) mainGl.getClearColor(prevCol);
    var prevAlpha = mainGl.getClearAlpha ? mainGl.getClearAlpha() : 1;
    mainGl.setRenderTarget(v240.snapRT);
    mainGl.setClearColor(0x16122c, 1);
    mainGl.clear(true, true, false);
    mainGl.render(snapScn, cam);
    mainGl.readRenderTargetPixels(v240.snapRT, 0, 0, tw, th, v240.snapBuf);
    mainGl.setRenderTarget(prevTarget);
    mainGl.setClearColor(prevCol, prevAlpha);

    var ctx = v240.snapCv.getContext('2d');
    var imgD = ctx.createImageData(tw, th);
    var rowB = tw * 4;
    for (var y = 0; y < th; y++) {
      imgD.data.set(v240.snapBuf.subarray((th - 1 - y) * rowB, (th - y) * rowB), y * rowB);
    }
    ctx.putImageData(imgD, 0, 0);
    return v240.snapCv.toDataURL('image/png');
  }

  function renderSelectedEmporiumItemDirect3DV240(forceImmediate) {
    if (typeof document === 'undefined' || !root.THREE) return;
    var modal = document.getElementById('emporium-modal');
    if (!modal || !modal.classList.contains('active')) return;
    var catPane = document.getElementById('emp-pane-catalog');
    if (catPane && catPane.style.display === 'none') return;

    var stageCv = document.getElementById('v085-emp-3d-canvas');
    var wrap = document.getElementById('v085-emp-canvas-wrap');
    var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
    var Eng = root.LFGEngine;
    var WorldMod = root.LFGWorld;
    var T = root.THREE;
    if (!stageCv || !wrap || !H85 || !Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) return;

    /* Replace #v085-emp-3d-canvas ONCE with a clean dedicated 2D canvas node so neither Estate
     * Diorama nor WebGL context locks can EVER block getContext('2d') or draw the white house! */
    if (!stageCv.__v240Dedicated2dStage && stageCv.parentNode) {
      var fresh2d = document.createElement('canvas');
      fresh2d.id = 'v085-emp-3d-canvas';
      fresh2d.className = stageCv.className || '';
      fresh2d.style.cssText = stageCv.style.cssText || 'width:100%;height:100%;display:block;';
      fresh2d.__v240Dedicated2dStage = true;
      stageCv.parentNode.replaceChild(fresh2d, stageCv);
      stageCv = fresh2d;
    }

    var selTile = document.querySelector('#v085-emp-tile-grid .v085-emp-tile.selected[data-v085emptile]');
    var fid = (selTile && selTile.getAttribute('data-v085emptile')) || H85.selectedEmpFurnId || '';
    if (!fid && Eng.ARTISAN_EMPORIUM_CATALOG[0]) {
      fid = Eng.ARTISAN_EMPORIUM_CATALOG[0].furnId;
    }
    if (!fid) return;
    H85.selectedEmpFurnId = fid;

    var itemDef = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === fid; });
    if (!itemDef) return;

    if (!v240.empCustomStage) {
      var scn = new T.Scene();
      var cam = new T.PerspectiveCamera(40, 260 / 168, 0.1, 50);
      scn.add(new T.HemisphereLight(0xfff7e6, 0x1e1b4b, 1.45));
      var keyL = new T.DirectionalLight(0xfff0c8, 2.05);
      keyL.position.set(2.8, 4.6, 3.8);
      var rimL = new T.PointLight(0x38bdf8, 1.5, 14);
      rimL.position.set(-2.8, 2.6, -2.5);
      scn.add(keyL, rimL);

      var pedGrp = new T.Group();
      var disc = new T.Mesh(
        new T.CylinderGeometry(1.38, 1.50, 0.08, 32),
        new T.MeshStandardMaterial({ color: 0x19152e, metalness: 0.45, roughness: 0.36 })
      );
      disc.position.y = -0.04;
      var goldRim = new T.Mesh(
        new T.TorusGeometry(1.40, 0.03, 8, 36),
        new T.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.35, metalness: 0.88, roughness: 0.22 })
      );
      goldRim.rotation.x = Math.PI * 0.5;
      pedGrp.add(disc, goldRim);
      scn.add(pedGrp);

      var propRoot = new T.Group();
      scn.add(propRoot);

      var st = {
        scene: scn,
        camera: cam,
        pedGrp: pedGrp,
        propRoot: propRoot,
        loadedFurnId: '',
        yaw: 0.48,
        pitch: 0.34,
        dist: 3.5,
        focusY: 0.72,
        dragging: false,
        lx: 0,
        ly: 0,
        rt: null,
        buf: null,
        scratchCv: null
      };

      wrap.addEventListener('pointerdown', function (e) {
        if (e.target && e.target.closest && e.target.closest('button')) return;
        st.dragging = true;
        st.lx = e.clientX; st.ly = e.clientY;
      }, true);
      wrap.addEventListener('pointermove', function (e) {
        if (!st.dragging) return;
        st.yaw += (e.clientX - st.lx) * 0.015;
        st.pitch = Math.max(0.08, Math.min(0.85, st.pitch + (e.clientY - st.ly) * 0.008));
        st.lx = e.clientX; st.ly = e.clientY;
      }, true);
      var stopD = function () { st.dragging = false; };
      wrap.addEventListener('pointerup', stopD, true);
      wrap.addEventListener('pointercancel', stopD, true);

      var rotL = document.getElementById('v085-emp-rotl');
      var rotR = document.getElementById('v085-emp-rotr');
      if (rotL) rotL.addEventListener('click', function () { st.yaw -= 0.65; });
      if (rotR) rotR.addEventListener('click', function () { st.yaw += 0.65; });

      v240.empCustomStage = st;
    }

    var stg = v240.empCustomStage;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    var wm = resolveWorldMgr();

    if (stg.loadedFurnId !== fid) {
      while (stg.propRoot.children.length > 0) {
        stg.propRoot.remove(stg.propRoot.children[0]);
      }
      var holder = new T.Group();
      var fids = (itemDef.isBundle && Array.isArray(itemDef.bundleItems) && itemDef.bundleItems.length > 0)
        ? itemDef.bundleItems.slice(0, 4)
        : [itemDef.furnId];

      for (var i = 0; i < fids.length; i++) {
        var mesh = (wm && typeof wm.buildEmporiumFurnitureMesh === 'function')
          ? wm.buildEmporiumFurnitureMesh(fids[i], 'emp_live_' + i)
          : ((GWM && GWM.prototype && GWM.prototype.buildEmporiumFurnitureMesh)
              ? GWM.prototype.buildEmporiumFurnitureMesh.call({ THREE: T }, fids[i], 'emp_live_' + i)
              : buildDistinctBespokeEmporiumProp3DV240(T, fids[i], itemDef.label));
        if (fids.length > 1) {
          var a = (i / fids.length) * Math.PI * 2 + 0.4;
          mesh.position.set(Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62);
          mesh.scale.setScalar(0.76);
        }
        holder.add(mesh);
      }
      stg.propRoot.add(holder);

      var box = new T.Box3().setFromObject(holder);
      if (!box.isEmpty()) {
        var sz = new T.Vector3(), ctr = new T.Vector3();
        box.getSize(sz); box.getCenter(ctr);
        holder.position.x = -ctr.x;
        holder.position.z = -ctr.z;
        var maxD = Math.max(1.05, sz.x, sz.y, sz.z);
        stg.dist = Math.min(7.2, Math.max(2.35, maxD * 1.58));
        stg.focusY = Math.max(0.38, Math.min(1.75, sz.y * 0.46));
      } else {
        stg.dist = 3.4;
        stg.focusY = 0.68;
      }
      stg.loadedFurnId = fid;
      forceImmediate = true;
    }

    if (!stg.dragging) stg.yaw += 0.015;
    stg.propRoot.rotation.y = stg.yaw;
    stg.pedGrp.rotation.y = stg.yaw;

    var cw = Math.max(180, Math.min(360, Math.round(wrap.clientWidth || 260)));
    var ch = Math.max(120, Math.min(240, Math.round(wrap.clientHeight || 168)));
    stg.camera.aspect = cw / Math.max(1, ch);
    stg.camera.updateProjectionMatrix();
    stg.camera.position.set(0, stg.focusY + Math.sin(stg.pitch) * stg.dist, Math.cos(stg.pitch) * stg.dist);
    stg.camera.lookAt(0, stg.focusY * 0.86, 0);

    var mainGl = (wm && wm.renderer) || (root.LFGPerfSpar11A && root.LFGPerfSpar11A.state && root.LFGPerfSpar11A.state.mainWebglRenderer);
    if (!mainGl || typeof mainGl.setRenderTarget !== 'function' || typeof mainGl.readRenderTargetPixels !== 'function') return;

    if (H85.empStage) {
      H85.empStage.activeFurnId = null;
    }

    if (!stg.rt || stg.rt.width !== cw || stg.rt.height !== ch) {
      if (stg.rt && stg.rt.dispose) stg.rt.dispose();
      stg.rt = new T.WebGLRenderTarget(cw, ch, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
      stg.buf = new Uint8Array(cw * ch * 4);
      stg.scratchCv = document.createElement('canvas');
      stg.scratchCv.width = cw;
      stg.scratchCv.height = ch;
    }
    if (stageCv.width !== cw || stageCv.height !== ch) {
      stageCv.width = cw;
      stageCv.height = ch;
    }

    try {
      var prevTarget = mainGl.getRenderTarget ? mainGl.getRenderTarget() : null;
      var prevCol = new T.Color();
      if (mainGl.getClearColor) mainGl.getClearColor(prevCol);
      var prevAlpha = mainGl.getClearAlpha ? mainGl.getClearAlpha() : 1;
      var prevAuto = mainGl.autoClear;

      mainGl.autoClear = true;
      mainGl.setRenderTarget(stg.rt);
      mainGl.setClearColor(0x141028, 1);
      mainGl.clear(true, true, false);
      mainGl.render(stg.scene, stg.camera);
      mainGl.readRenderTargetPixels(stg.rt, 0, 0, cw, ch, stg.buf);

      mainGl.setRenderTarget(prevTarget);
      mainGl.setClearColor(prevCol, prevAlpha);
      mainGl.autoClear = prevAuto;

      var sCtx = stg.scratchCv.getContext('2d');
      var dCtx = stageCv.getContext('2d');
      if (sCtx && dCtx) {
        var imgD = sCtx.createImageData(cw, ch);
        var dst = imgD.data, src = stg.buf, rowB = cw * 4;
        for (var y = 0; y < ch; y++) {
          var sOff = (ch - 1 - y) * rowB;
          dst.set(src.subarray(sOff, sOff + rowB), y * rowB);
        }
        sCtx.putImageData(imgD, 0, 0);
        dCtx.clearRect(0, 0, cw, ch);
        dCtx.drawImage(stg.scratchCv, 0, 0, cw, ch);
      }

      /* Backfill distinct 1:1 card thumbnails progressively (bypassing GuardedRenderer 42ms throttle!) */
      var tileImgs = modal.querySelectorAll('#v085-emp-tile-grid .v085-emp-tile[data-v085emptile] img');
      var bakedThisTick = 0;
      for (var ti = 0; ti < tileImgs.length; ti++) {
        var tNode = tileImgs[ti].closest('[data-v085emptile]');
        var tfid = tNode && tNode.getAttribute('data-v085emptile');
        if (tfid && !tileImgs[ti].dataset.v240DistinctSnap) {
          var cached = H85.empThumbCache['__v240Snap_' + tfid];
          var snapUrl = cached || snapshotDistinctPropDataUrlV240(tfid, mainGl);
          if (snapUrl) {
            H85.empThumbCache['__v240Snap_' + tfid] = snapUrl;
            H85.empThumbCache[tfid] = snapUrl;
            H85.empThumbCache['__v100Real_' + tfid] = true;
            tileImgs[ti].src = snapUrl;
            tileImgs[ti].dataset.v240DistinctSnap = '1';
            tileImgs[ti].dataset.v100Accurate1to1 = '1';
            bakedThisTick++;
          }
          if (!forceImmediate && bakedThisTick >= 2) break;
        }
      }
    } catch (_) {}
  }
  /* ==========================================================================
   * STEP 4 OF 4 (PRESERVED V237 FEATURES -- LORE CODEX, PC/CONTROLLER KEYBIND
   *              REMAPPER, ESTATE EXIT DE-FLICKER & TAP-TO-PLACE DECORATOR --
   *              PLUS MASTER BOOT/RENDER WIRING & ?v=240 PWA SYNC):
   * - 4A. Estate Exit Context-Pill De-Flicker & 3D Floor Tap-to-Place Decorator
   * - 4B. Six Lands Lore Codex & Adventurer's Tutorial Modal + Tome Button
   * - 4C. Interactive PC/Controller Keybind Remapper & Camera Sensitivity Slider
   * - 4D. Global Event Interceptors, Post-240ms Step Anchor, Master Render Loop
   *       & ?v=240 Version Badges / Service Worker Registration
   * ========================================================================== */
  var DEFAULT_KEYBINDS_V240 = {
    MOVE_FORWARD: 'W', MOVE_LEFT: 'A', MOVE_BACK: 'S', MOVE_RIGHT: 'D',
    SKILL_1: '1', SKILL_2: '2', SKILL_3: '3', SKILL_4: '4',
    ULTIMATE: 'R', BAR_SWAP: 'Tab', INTERACT: 'F', MOUNT: 'H',
    WORLD_MAP: 'M', GEAR_BAG: 'I', SKILLS_TOME: 'K'
  };

  var KEYBIND_LABELS_V240 = [
    { id: 'MOVE_FORWARD', lbl: 'Move Forward' },
    { id: 'MOVE_LEFT',    lbl: 'Strafe Left' },
    { id: 'MOVE_BACK',    lbl: 'Move Backward' },
    { id: 'MOVE_RIGHT',   lbl: 'Strafe Right' },
    { id: 'SKILL_1',      lbl: 'Ability Slot 1' },
    { id: 'SKILL_2',      lbl: 'Ability Slot 2' },
    { id: 'SKILL_3',      lbl: 'Ability Slot 3' },
    { id: 'SKILL_4',      lbl: 'Ability Slot 4' },
    { id: 'ULTIMATE',     lbl: 'Ultimate Ability' },
    { id: 'BAR_SWAP',     lbl: 'Swap Bar 1 / Bar 2' },
    { id: 'INTERACT',     lbl: 'Context Interact' },
    { id: 'MOUNT',        lbl: 'Summon Riding Mount' },
    { id: 'WORLD_MAP',    lbl: 'Open World Map' },
    { id: 'GEAR_BAG',     lbl: 'Open Gear & Vault' },
    { id: 'SKILLS_TOME',  lbl: 'Open Skills Tome' }
  ];

  var SIX_LANDS_LORE_CODEX_V240 = [
    {
      id: 'FIRST_BELL',
      title: 'I. The Fracture of the First-Bell',
      subtitle: 'Ashenhold Basin & Sunken Reliquary Chronicle',
      body: 'Three centuries before the Lantern Watch stood guard on the South Stone Bridge, the First-Bell hung silent beneath Ashenhold Cathedral. Forged from meteoric Bell-Iron and tuned to hold back the Pale-Choir tide, its lower bronze rim cracked when unknown saboteurs pried open the Sunken Reliquary sluice-bolts. Every resonant chime since has awakened dormant relics across the Six Lands.'
    },
    {
      id: 'HOLY_TRINITY',
      title: 'II. Oath of the Four Orders & Weaving',
      subtitle: 'Strict Holy Trinity (Tank, Pure Non-Attacking Cleric & DPS)',
      body: 'Ironclad Vanguards anchor the frontline with Opening Taunts, center-nave pulls, and converging Purple-to-Gold Fury-Blocks. Sanctum Clerics vow strictly zero offensive harm (0.0 enemy damage) -- channeling MEND soothing pulses (+6/+9 Magicka), Sanctuary Wards, and party cleanses while locking [HEAL FOCUS] on wounded allies. Arcane Magi and Shadow Skirmishers exploit Toppled Boss Posture (+35% Exposed damage) and weave gold-lit skills after basic attacks for +15% Power.'
    },
    {
      id: 'SIX_REGIONS',
      title: 'III. Atlas of the Six Lands',
      subtitle: 'Ashenhold, Qadira, Kurgan Ring, Reedhaven, Frostbridge & Thalassa',
      body: 'Beyond Ashenhold Basin (Lv. 1-14) lie five connected territories gated by Hero Level: Qadiran Glass Wastes (Lv. 10+), Steppe & Salt Highlands (Lv. 16+), Reed-Fen Lowlands (Lv. 20+), Frostbridge & Sun-Pass (Lv. 30+), and Tidal Harbor Reach (Lv. 36-50).'
    },
    {
      id: 'RELICS_AND_ESTATES',
      title: 'IV. 52 Relic Sets, Estates & Sovereign Seals',
      subtitle: 'Progression from Ragtag Outrider to Lv. 50 Astral Sovereign',
      body: 'Complete Watch-Captain Vane\'s opening patrol south of the Stone Bridge to earn your first dedicated class weapon and Outrider Riding Steed. Collect 52 hand-crafted 5-piece armor sets across Overland delves, 6 Regional Dungeons, and 4 Weekly Grand Trials, and decorate 18 Regional City Estates.'
    }
  ];

  function injectStep4CodexAndModalSafeStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v240-step4-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v240-step4-styles';
    st.textContent = [
      'html body .modal-backdrop {',
      '  padding-top: max(10px, env(safe-area-inset-top, 10px)) !important;',
      '  padding-bottom: max(10px, env(safe-area-inset-bottom, 10px)) !important;',
      '}',
      'html body .modal-backdrop .modal-card {',
      '  max-height: calc(100dvh - 20px) !important; margin-top: 0 !important;',
      '}',
      'html body .modal-backdrop .modal-card > div:first-child, html body #gear-drawer > div:first-child {',
      '  top: 0px !important; padding-top: 6px !important;',
      '}',
      '#v240-codex-lore-modal .v240-codex-tabs { display: flex; gap: 5px; flex-wrap: wrap; }',
      '#v240-codex-lore-modal .v240-parchment {',
      '  background: linear-gradient(170deg, rgba(28, 23, 44, 0.96), rgba(14, 12, 26, 0.98));',
      '  border: 1.5px solid rgba(212, 175, 55, 0.52); border-radius: 10px; padding: 11px 13px;',
      '  color: #e2e8f0; font-size: 11px; line-height: 1.52;',
      '}',
      '.v240-kb-btn.listening { border-color: #4ade80 !important; color: #86efac !important; box-shadow: 0 0 10px rgba(74,222,128,0.45); }'
    ].join('\n');
    document.head.appendChild(st);
  }

  function installContextPillDeFlickerAndEstateTapMoveV240() {
    if (typeof document === 'undefined') return;
    var ctxPill = document.getElementById('context-action-pill');
    if (ctxPill && !ctxPill.__v240DeFlickered) {
      ctxPill.__v240DeFlickered = true;
      var txtDesc = null;
      try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
      if (txtDesc && txtDesc.get && txtDesc.set) {
        Object.defineProperty(ctxPill, 'textContent', {
          configurable: true,
          get: function () { return txtDesc.get.call(this); },
          set: function (val) {
            var s = String(val === undefined || val === null ? '' : val);
            var w = resolveWorld();
            if (w && w.zone === 'HOME' && (/Return to Open World Courtyard/i.test(s) || /Exit .*Estate to Courtyard/i.test(s))) {
              var spec = (root.LFGEstates18 && root.LFGEstates18.getActiveEstateSpec)
                ? root.LFGEstates18.getActiveEstateSpec(w, w.saveStore)
                : null;
              s = 'Exit ' + ((spec && spec.cityName) ? (spec.cityName + ' ') : '') + 'Estate to Courtyard [F]';
            }
            if (txtDesc.get.call(this) !== s) txtDesc.set.call(this, s);
          }
        });
      }
    }

    if (!document.__v240DecorTapBound) {
      document.__v240DecorTapBound = true;
      var panZone = document.getElementById('camera-pan-zone') || document.getElementById('webgl-canvas');
      if (panZone) {
        panZone.addEventListener('pointerdown', function (ev) {
          v240.tapStart = { x: ev.clientX, y: ev.clientY, t: Date.now() };
        }, false);
        panZone.addEventListener('pointerup', function (ev) {
          if (!v240.tapStart) return;
          var moved = Math.hypot(ev.clientX - v240.tapStart.x, ev.clientY - v240.tapStart.y);
          var dtMs = Date.now() - v240.tapStart.t;
          v240.tapStart = null;
          if (moved > 14 || dtMs > 420) return;
          var bar = document.getElementById('furniture-studio-bar');
          var w = resolveWorld();
          var ss = resolveSaveStore();
          var T = root.THREE;
          if (!bar || !bar.classList.contains('active') || !w || w.zone !== 'HOME' || !ss || !ss.profile || !T) return;
          var cam = (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.camera) ||
                    (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.camera) ||
                    (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera);
          if (!cam) return;
          if (!v240.raycaster) {
            v240.raycaster = new T.Raycaster();
            v240.ndcVec = new T.Vector2();
            v240.floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
            v240.hitVec = new T.Vector3();
          }
          v240.ndcVec.set((ev.clientX / Math.max(320, root.innerWidth || 800)) * 2 - 1, -(ev.clientY / Math.max(240, root.innerHeight || 450)) * 2 + 1);
          v240.raycaster.setFromCamera(v240.ndcVec, cam);
          var hit = v240.raycaster.ray.intersectPlane(v240.floorPlane, v240.hitVec);
          if (!hit) return;
          var props = (ss.profile.placedFurnishings || []).filter(function (f) { return f && (!f.zonePlaced || f.zonePlaced === 'HOME'); });
          if (props.length === 0) return;
          var nearProp = null, bestD = 1.38;
          for (var i = 0; i < props.length; i++) {
            var d = Math.hypot((props[i].x || 0) - hit.x, (props[i].z || 0) - hit.z);
            if (d < bestD) { bestD = d; nearProp = props[i]; }
          }
          if (nearProp && nearProp.uid !== v240.selectedFurnUid) {
            v240.selectedFurnUid = nearProp.uid;
            w.selectedFurnitureUid = nearProp.uid;
            showToast('Selected ' + (nearProp.label || 'Furnishing') + ' -- tap any floor spot to relocate!');
            return;
          }
          var activeProp = props.find(function (f) { return f.uid === (v240.selectedFurnUid || w.selectedFurnitureUid); }) ||
                           props.find(function (f) { return f.isPreviewGhost; }) ||
                           props[props.length - 1];
          if (!activeProp) return;
          var spec = (root.LFGEstates18 && root.LFGEstates18.getActiveEstateSpec) ? root.LFGEstates18.getActiveEstateSpec(w, ss) : null;
          var maxR = Math.max(7.4, ((spec && spec.hallRadius) || 16.0) - 1.8);
          var tx = Math.round(hit.x * 4) / 4, tz = Math.round(hit.z * 4) / 4;
          if (spec && spec.tier === 'STARTER') {
            tx = Math.max(-7.3, Math.min(7.3, tx));
            tz = Math.max(-6.4, Math.min(7.5, tz));
          } else if (Math.hypot(tx, tz) > maxR) {
            var hr = Math.hypot(tx, tz);
            tx *= (maxR / hr); tz *= (maxR / hr);
          }
          activeProp.x = tx; activeProp.z = tz;
          v240.selectedFurnUid = activeProp.uid;
          w.selectedFurnitureUid = activeProp.uid;
          ss.save();
        }, false);
      }
    }
  }

  function openCodexLoreAndTutorialModalV240() {
    if (typeof document === 'undefined' || !document.body) return;
    var modal = document.getElementById('v240-codex-lore-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'v240-codex-lore-modal';
      modal.className = 'modal-backdrop';
      modal.innerHTML =
        '<div class="modal-card" style="max-width:680px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
            '<strong style="color:#fde047;font-size:14px;">Six Lands Lore Codex &amp; Adventurer\'s Tutorial</strong>' +
            '<button type="button" class="btn v100-red-close-btn" id="v240-codex-close-btn">Close</button>' +
          '</div>' +
          '<div id="v240-codex-body" style="display:flex;flex-direction:column;gap:8px;"></div>' +
        '</div>';
      document.body.appendChild(modal);
      document.getElementById('v240-codex-close-btn').addEventListener('click', function () {
        modal.classList.remove('active');
      });
    }
    var renderBody = function () {
      var body = document.getElementById('v240-codex-body');
      if (!body) return;
      var chap = SIX_LANDS_LORE_CODEX_V240.find(function (c) { return c.id === v240.activeCodexChapter; }) || SIX_LANDS_LORE_CODEX_V240[0];
      body.innerHTML =
        '<div class="v240-codex-tabs">' +
          SIX_LANDS_LORE_CODEX_V240.map(function (c) {
            return '<button type="button" class="btn' + (c.id === chap.id ? ' primary' : '') + '" data-v240chap="' + c.id + '" style="font-size:9.8px;padding:4px 9px;">' + esc(c.title) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="v240-parchment">' +
          '<div style="color:#fde047;font-weight:900;font-size:12.5px;margin-bottom:2px;">' + esc(chap.title) + '</div>' +
          '<div style="color:#93c5fd;font-size:9.6px;font-weight:800;margin-bottom:6px;">' + esc(chap.subtitle) + '</div>' +
          '<div>' + esc(chap.body) + '</div>' +
        '</div>';
      body.querySelectorAll('[data-v240chap]').forEach(function (b) {
        b.addEventListener('click', function () {
          v240.activeCodexChapter = b.getAttribute('data-v240chap');
          renderBody();
        });
      });
    };
    renderBody();
    var dr = document.getElementById('hud-menu-drawer');
    if (dr) dr.classList.remove('open');
    modal.classList.add('active');
  }

  function mountLoreCodexButtonInTomeV240() {
    if (typeof document === 'undefined') return;
    var drawer = document.getElementById('hud-menu-drawer');
    var footer = document.getElementById('v240-tome-footer-row');
    if (!drawer || !footer) return;
    if (document.getElementById('v240-open-codex-tut-btn') ||
        document.getElementById('v238-open-codex-tut-btn') ||
        document.getElementById('v237-open-codex-tut-btn')) {
      return;
    }
    var cBtn = document.createElement('button');
    cBtn.type = 'button';
    cBtn.id = 'v240-open-codex-tut-btn';
    cBtn.className = 'btn';
    cBtn.style.cssText = 'padding:5px 8px;font-size:9.8px;border-color:rgba(250,204,21,0.55);color:#fef08a;width:100%;';
    cBtn.textContent = 'Six Lands Lore Codex & Tutorial';
    cBtn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      openCodexLoreAndTutorialModalV240();
    });
    drawer.insertBefore(cBtn, footer);
  }

  function hydrateInteractiveControlsAndKeybindsV240() {
    if (typeof document === 'undefined') return;
    var kbTable = document.getElementById('pc-keybind-table');
    var pane = document.getElementById('set-pane-controls');
    var ss = resolveSaveStore();
    if (!kbTable || !pane || !ss || !ss.profile) return;
    if (!ss.profile.settings) ss.profile.settings = {};
    if (!ss.profile.settings.customKeybinds) {
      ss.profile.settings.customKeybinds = Object.assign({}, DEFAULT_KEYBINDS_V240);
    }

    if (!document.getElementById('v240-cam-sens-row') && !document.getElementById('v238-cam-sens-row')) {
      var sensRow = document.createElement('div');
      sensRow.id = 'v240-cam-sens-row';
      sensRow.className = 'slot-row';
      sensRow.style.flexWrap = 'wrap';
      var curSens = Number(ss.profile.settings.camSensitivity || ss.profile.settings.cameraSensitivity || 1.0);
      sensRow.innerHTML =
        '<span>Camera Look &amp; Orbit Sensitivity: <strong id="v240-sens-val" style="color:#fde047;">' + Math.round(curSens * 100) + '%</strong></span>' +
        '<div style="display:flex;align-items:center;gap:8px;">' +
          '<input id="v240-sens-slider" type="range" min="50" max="180" step="5" value="' + Math.round(curSens * 100) + '" style="width:130px;accent-color:#facc15;" />' +
          '<button type="button" class="btn" id="v240-reset-kb-btn" style="font-size:9.5px;padding:3px 8px;">Reset Defaults</button>' +
        '</div>';
      pane.insertBefore(sensRow, kbTable);
      var slider = document.getElementById('v240-sens-slider');
      slider.addEventListener('input', function () {
        var pct = Math.max(50, Math.min(180, Number(slider.value) || 100));
        var lbl = document.getElementById('v240-sens-val');
        if (lbl) lbl.textContent = pct + '%';
        ss.profile.settings.camSensitivity = pct / 100;
        ss.profile.settings.cameraSensitivity = pct / 100;
        ss.save();
      });
      document.getElementById('v240-reset-kb-btn').addEventListener('click', function () {
        ss.profile.settings.customKeybinds = Object.assign({}, DEFAULT_KEYBINDS_V240);
        ss.profile.settings.camSensitivity = 1.0;
        ss.profile.settings.cameraSensitivity = 1.0;
        slider.value = '100';
        var lbl = document.getElementById('v240-sens-val');
        if (lbl) lbl.textContent = '100%';
        v240.listeningActionKey = null;
        ss.save();
        renderKeybindButtonsV240();
        showToast('Controls & Keybinds restored to defaults.');
      });
    }

    function renderKeybindButtonsV240() {
      var binds = ss.profile.settings.customKeybinds;
      kbTable.innerHTML = KEYBIND_LABELS_V240.map(function (row) {
        var curKey = binds[row.id] || DEFAULT_KEYBINDS_V240[row.id] || '?';
        var isWait = (v240.listeningActionKey === row.id);
        return '<div class="slot-row" style="padding:5px 8px;">' +
          '<span style="font-size:10px;color:#e2e8f0;">' + esc(row.lbl) + '</span>' +
          '<button type="button" class="btn v240-kb-btn' + (isWait ? ' listening primary' : '') + '" data-v240rebind="' + row.id + '" style="min-width:66px;padding:3px 8px;font-size:10px;">' +
            esc(isWait ? 'Press Key...' : curKey) +
          '</button>' +
        '</div>';
      }).join('');
      kbTable.querySelectorAll('[data-v240rebind]').forEach(function (b) {
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var actId = b.getAttribute('data-v240rebind');
          v240.listeningActionKey = (v240.listeningActionKey === actId) ? null : actId;
          renderKeybindButtonsV240();
        });
      });
    }
    if (!kbTable.dataset.v240Hydrated || v240.listeningActionKey) {
      kbTable.dataset.v240Hydrated = '1';
      renderKeybindButtonsV240();
    }
    v240.renderKeybindButtons = renderKeybindButtonsV240;
  }

  function syncV240VersionBadgesAndServiceWorker() {
    if (typeof document !== 'undefined') {
      var pgHeader = document.getElementById('v086-pg-logo-header');
      if (pgHeader) {
        var pills = pgHeader.querySelectorAll('.pill');
        for (var i = 0; i < pills.length; i++) {
          var tx = pills[i].textContent || '';
          if (tx.indexOf('?v=23') >= 0 || tx.indexOf('?v=24') >= 0 || tx.indexOf('OPEN BETA') >= 0 || tx.indexOf('ALPHA') >= 0 || tx.indexOf('BUILD v1.0') >= 0) {
            if (pills[i].textContent !== 'v1.0 LAUNCH (?v=242)') {
              pills[i].textContent = 'v1.0 LAUNCH (?v=242)';
            }
          }
        }
      }
      var credBadge = document.getElementById('lfg-credits-version-badge');
      if (credBadge && credBadge.children && credBadge.children.length > 1) {
        var sub = credBadge.children[1];
        var wantSub = 'v1.0 Launch (?v=242) | Vivid Six Lands | 4-Hero Power VFX | Shuffled 14-Track Audio';
        if (sub && sub.textContent !== wantSub) sub.textContent = wantSub;
      }
    }

    if (!root.__v241SwRegistered && root.navigator && 'serviceWorker' in root.navigator && root.location) {
      var proto = String(root.location.protocol || '');
      var host = String(root.location.hostname || '');
      if (proto === 'https:' || host === 'localhost' || host === '127.0.0.1') {
        root.__v241SwRegistered = true;
        try { root.navigator.serviceWorker.register('./lfg_sw.js?v=242').catch(function () {}); } catch (_) {}
      }
    }
  }

  function installGlobalClicksAndKeybindsV240() {
    if (typeof document === 'undefined' || document.__v240GlobalClicksBound) return;
    document.__v240GlobalClicksBound = true;

    document.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      if (t.closest('#unstick-hero-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        performFullFreezeRecoveryAndUnstickV240(false);
        return;
      }
      if (t.closest('#return-title-btn, #v240-tome-exit-menu-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        exitToMainMenuWithAutoSaveV240();
        return;
      }
      if (t.closest('#v236-qm-leave-dng') || (t.closest('#v100-hub-queue-tile') && resolveWorld() && resolveWorld().zone === 'DUNGEON')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        executeCombatSafeLeaveDungeonV240();
        return;
      }
      if (t.closest('#reset-tutorial-btn')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        var setM = document.getElementById('settings-modal');
        if (setM) setM.classList.remove('active');
        openCodexLoreAndTutorialModalV240();
        return;
      }
      if (t.closest('[data-pickclass], #pg-continue-btn')) {
        setTimeout(function () {
          enforcePureNonAttackingSanctumClericV240();
          syncBadgesBannerAndToastHookV240();
          syncTomeFooterAndRemoveTopRightClutter();
        }, 25);
      }
      if (t.closest('[data-settab="set-pane-controls"], #settings-open-btn, #pg-open-settings-btn')) {
        setTimeout(hydrateInteractiveControlsAndKeybindsV240, 25);
      }

      /* Instant Artisan Shop 3D Preview Render on Any Shop Opener or Tile Click */
      var empNode = t.closest('[data-v085emptile], #drawer-emporium-btn, #pg-open-emporium-btn, #estate-open-emporium-btn, #furn-open-emporium-btn, #emporium-open-btn');
      if (empNode) {
        var clickedId = empNode.getAttribute && empNode.getAttribute('data-v085emptile');
        if (clickedId && root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state) {
          root.LFGPatchV085_HUD.state.selectedEmpFurnId = clickedId;
        }
        setTimeout(function () { renderSelectedEmporiumItemDirect3DV240(true); }, 16);
        setTimeout(function () { renderSelectedEmporiumItemDirect3DV240(true); }, 85);
      }
    }, true);

    root.addEventListener('keydown', function (ev) {
      if (!ev || !ev.key) return;
      if (v240.listeningActionKey) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        if (ev.key !== 'Escape') {
          var ss = resolveSaveStore();
          if (ss && ss.profile && ss.profile.settings && ss.profile.settings.customKeybinds) {
            var pretty = ev.key.length === 1 ? ev.key.toUpperCase() : ev.key;
            ss.profile.settings.customKeybinds[v240.listeningActionKey] = pretty;
            ss.save();
            showToast('Bound ' + v240.listeningActionKey.replace(/_/g, ' ') + ' to [' + pretty + ']');
          }
        }
        v240.listeningActionKey = null;
        if (typeof v240.renderKeybindButtons === 'function') v240.renderKeybindButtons();
      }
    }, true);
  }

  function runPeriodicV240Sync() {
    installDungeonGroundZoneAndVfxCrashGuards();
    installArtisanShopDistinctPropsAndFlushThumbsV240();
    installUnifiedKinematicsAndMasterStep();
    installTerrainVisibleAbilityVfxV240();
    enforceStrictSameNpcQuestTurnInV240();
    enforcePureNonAttackingSanctumClericV240();
    installWorldMapAndCompassHooksV240();
    syncTomeFooterAndRemoveTopRightClutter();
    mountLoreCodexButtonInTomeV240();
    syncBadgesBannerAndToastHookV240();
    findActiveOrNextQuestAndMsqTargetV240(resolveWorld(), resolveSaveStore());
    syncV240VersionBadgesAndServiceWorker();
  }


  /* ==========================================================================
   * ?v=241 ALPHA STEP 1 OF 3: 30/45/60 FPS DEFAULT-30 GOVERNOR, UX LIGHTING
   * & GPU/CPU DE-LAG OPTIMIZATION, UX DOM DIRTY-CHECK & DUNGEON WAVE-2 FREEZE FIX
   * ==========================================================================
   * 1A. Default 30 FPS Frame-Pacing Governor + [30 FPS | 45 FPS | 60 FPS] &
   *     [Smooth | High] Lighting Selector in Settings (Video) & Tome Drawer:
   *     - Starts every player at a steady 30 FPS (33.3ms budget) by default so
   *       phones never thermal-throttle or judder, while letting laptop/PC
   *       players switch to 45 FPS or 60 FPS anytime (persisted in profile).
   * 1B. Dungeon Wave-2 Freeze & Stuck Movement Fix:
   *     - Multi-touch Self-Healing Joystick Watchdog: Re-binds or clears stuck
   *       joyPid whenever a second finger taps skills/dodge or a Wave-2 banner
   *       steals pointerup, and wires fallback touchstart/touchmove/touchend
   *       directly to hero.moveX / hero.moveZ so left-thumb movement NEVER dies.
   *     - Hard Max-Duration Watchdog (1.75s max) on hero.actionState,
   *       hero.pendingCast, hero.stunTimer, and CC locks during wave transitions.
   *     - Per-Entity Fault-Isolated RenderCoordinator3D.prototype.syncAndRender
   *       + Staggered Wave-2 Monster Rig Spawning (max 2 new rigs built per
   *       frame) so Wave-2 caster/brute spawns never spike or abort 3D frames.
   * 1C. UX Lighting, Shadow, Resolution & Grass GPU De-Lag:
   *     - Smooth Lighting Mode (default at 30 FPS): 1.0x native DPR, bypasses
   *       expensive per-frame 1024px PCFSoftShadowMap double-renders and extra
   *       flickering dungeon/courtyard PointLights while keeping Hemisphere +
   *       Directional PBR armor sheen, additive brazier/portal glow sprites,
   *       and grounded character Contact-AO shadow discs.
   *     - High Lighting Mode (optional for 60 FPS laptops): 1.25x-1.4x DPR +
   *       throttled static shadow-map caching (refreshes every 4 frames) so
   *       even 60 FPS mode avoids redundant shadow passes.
   *     - Trims mobile wind-grass instance count from 1,350 -> 360 unshadowed
   *       tufts (720 on High) and tightens distant monster bone-skinning LOD
   *       from 68m/98m -> 24m/44m (culling >58m).
   * 1D. UX DOM Reflow & GC Spike Elimination:
   *     - Eliminates duplicate 280ms + 420ms full-catalog scan loops (runs
   *       heavy 120-skill / quest catalog patches ONCE at boot + class change,
   *       and runs lightweight HUD badge/footer checks at 650ms).
   *     - Throttles #party-frames, #player-status-strip, #boss-status-strip,
   *       and overhead plates via signature dirty-checking + CSS containment
   *       so combat stops destroying/recreating dozens of DOM nodes 20x/sec.
   * ========================================================================== */
  var v241Perf = {
    fpsCap: 30,
    frameIntervalMs: 32.2,
    lastRenderAtMs: 0,
    lightingMode: 'SMOOTH',
    oneTimeCatalogsPatched: false,
    joyActiveTouchId: null,
    joyCenterX: 0,
    joyCenterY: 0,
    joyVecX: 0,
    joyVecZ: 0,
    joyLastEventMs: 0,
    actionStuckElapsed: 0,
    lastActionRef: null,
    pendingStuckElapsed: 0,
    lastPendingRef: null,
    shadowTickCounter: 0,
    lastLightAuditMs: 0,
    lastGrassTrimRegion: ''
  };

  function loadSavedPerfPrefsV241() {
    var ss = resolveSaveStore();
    var prof = ss && ss.profile;
    var cfg = (prof && prof.settings) || null;
    if (!cfg && typeof localStorage !== 'undefined') {
      try {
        var raw = localStorage.getItem('lfg_v241_perf_prefs');
        if (raw) cfg = JSON.parse(raw);
      } catch (_) {}
    }
    var savedFps = Number(cfg && cfg.v241FpsCap);
    if (savedFps !== 30 && savedFps !== 45 && savedFps !== 60) {
      savedFps = 30; /* Default everyone to rock-solid 30 FPS as requested! */
    }
    var savedLight = String((cfg && cfg.v241LightingMode) || '');
    if (savedLight !== 'SMOOTH' && savedLight !== 'HIGH') {
      savedLight = (savedFps >= 60) ? 'HIGH' : 'SMOOTH';
    }
    v241Perf.fpsCap = savedFps;
    v241Perf.frameIntervalMs = savedFps >= 60 ? 0 : (savedFps === 45 ? 21.2 : 32.2);
    v241Perf.lightingMode = savedLight;
  }

  function persistPerfPrefsV241() {
    var ss = resolveSaveStore();
    if (ss && ss.profile) {
      if (!ss.profile.settings) ss.profile.settings = {};
      ss.profile.settings.v241FpsCap = v241Perf.fpsCap;
      ss.profile.settings.v241LightingMode = v241Perf.lightingMode;
      try { ss.save(); } catch (_) {}
    }
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem('lfg_v241_perf_prefs', JSON.stringify({
          v241FpsCap: v241Perf.fpsCap,
          v241LightingMode: v241Perf.lightingMode
        }));
      } catch (_) {}
    }
  }

  function setFpsAndLightingProfileV241(newFps, newLighting, announce) {
    if (newFps === 30 || newFps === 45 || newFps === 60) {
      v241Perf.fpsCap = newFps;
      v241Perf.frameIntervalMs = newFps >= 60 ? 0 : (newFps === 45 ? 21.2 : 32.2);
    }
    if (newLighting === 'SMOOTH' || newLighting === 'HIGH') {
      v241Perf.lightingMode = newLighting;
    }
    persistPerfPrefsV241();
    applyGpuLightingAndDprProfileV241(true);
    syncPerfSelectorButtonsV241();
    if (announce) {
      showToast('Performance Mode: ' + v241Perf.fpsCap + ' FPS | Lighting: ' +
        (v241Perf.lightingMode === 'SMOOTH' ? 'Smooth (Low-Lag)' : 'High (Laptop/PC)'));
    }
  }

  /* --------------------------------------------------------------------------
   * 1C. GPU LIGHTING, SHADOW, DPR & WIND-GRASS OPTIMIZER
   * -------------------------------------------------------------------------- */
  function applyGpuLightingAndDprProfileV241(forceResize) {
    var wm = resolveWorldMgr();
    var w = resolveWorld();
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
    var PS = root.LFGPerfSpar11A && root.LFGPerfSpar11A.state;
    var isSmooth = (v241Perf.lightingMode !== 'HIGH');

    /* 1. Tighten off-screen skeletal mixer distances so distant mobs don't skin 65 bones/frame */
    if (PS) {
      PS.lodNearMeters = isSmooth ? 22.0 : 30.0;
      PS.lodMidMeters = isSmooth ? 40.0 : 52.0;
    }

    /* 2. Resolution / DPR scaling: 1.0x native in Smooth mode cuts fragment fill cost nearly in half */
    var gl = (wm && wm.renderer) || (PS && PS.mainWebglRenderer) || null;
    if (gl) {
      var rawDpr = Number(root.devicePixelRatio) || 1;
      var targetDpr = isSmooth ? 1.0 : Math.min(rawDpr, 1.4);
      if (typeof gl.getPixelRatio === 'function' && Math.abs(gl.getPixelRatio() - targetDpr) > 0.04) {
        gl.setPixelRatio(targetDpr);
        forceResize = true;
      }
      if (forceResize && typeof gl.setSize === 'function') {
        gl.setSize(Math.max(320, Number(root.innerWidth) || 800), Math.max(240, Number(root.innerHeight) || 450));
      }

      /* 3. Shadow-Map Governor: Disable expensive double-render shadow pass in Smooth mode
       *    (all characters & monsters keep their grounded Contact-AO discs!); on High mode,
       *    disable every-frame autoUpdate and refresh shadow map every 4th rendered frame. */
      if (gl.shadowMap) {
        if (isSmooth) {
          gl.shadowMap.enabled = false;
          gl.shadowMap.autoUpdate = false;
        } else {
          gl.shadowMap.enabled = true;
          gl.shadowMap.autoUpdate = false;
          gl.shadowMap.needsUpdate = true;
        }
      }
    }

    /* Disable post-processing UnrealBloom composer pass in Smooth mode */
    if (P2 && isSmooth) {
      P2.bloomEnabled = false;
    }

    /* 4. Scene Light & Wind-Grass Pruning (Preserves Hemisphere + Key Sun + Glow Sprites!) */
    var scene = (wm && wm.lastScene) || (P1 && P1.scene) || (P2 && P2.mainScene) || null;
    if (scene && typeof scene.traverse === 'function') {
      var pointLightIdx = 0;
      scene.traverse(function (node) {
        if (!node) return;
        if (node.isDirectionalLight) {
          node.castShadow = !isSmooth;
        } else if (node.isPointLight) {
          pointLightIdx++;
          if (node.__v241OrigIntensity === undefined) {
            node.__v241OrigIntensity = Number(node.intensity) || 1.0;
          }
          /* In Smooth mode, disable secondary/flickering dynamic PointLights so PBR shaders
           * evaluate only Hemisphere + 1 Directional Sun light (huge fragment shader speedup!) */
          if (isSmooth) {
            node.visible = false;
            node.intensity = 0;
          } else {
            node.visible = true;
            node.intensity = pointLightIdx <= 2 ? node.__v241OrigIntensity : (node.__v241OrigIntensity * 0.65);
          }
        } else if (node.isInstancedMesh && node.name === 'LFG_V100_WindGrassInstanced') {
          if (!node.__v241MaxCount) node.__v241MaxCount = node.count || 1350;
          node.count = isSmooth ? Math.min(node.__v241MaxCount, 360) : Math.min(node.__v241MaxCount, 760);
          node.receiveShadow = false;
          node.castShadow = false;
        }
      });
    }

    /* Freeze dungeon dynamic light flicker & drifting mist sprite math in Smooth mode */
    if (wm && isSmooth && w && w.zone === 'DUNGEON') {
      if (wm.sanctumLight) wm.sanctumLight.visible = false;
      if (wm.warmNaveLight) wm.warmNaveLight.visible = false;
    }
  }

  /* --------------------------------------------------------------------------
   * 1B. DUNGEON WAVE-2 MOVEMENT FREEZE FIX:
   *     - Multi-Touch Self-Healing Virtual Joystick + Direct Touch Fallback
   *     - Hard 1.75s Watchdog on hero.actionState / pendingCast / stunTimer
   *     - Per-Entity Fault-Isolated syncAndRender + Staggered Wave Rig Builder
   * -------------------------------------------------------------------------- */
  function installSelfHealingJoystickAndWave2FreezeGuardV241() {
    if (typeof document !== 'undefined' && !document.__v241JoyWatchdogInstalled) {
      document.__v241JoyWatchdogInstalled = true;
      var jz = document.getElementById('joystick-zone');
      var jk = document.getElementById('joystick-knob');

      if (jz) {
        var maxR = 46;
        var updateFallbackJoy = function (clientX, clientY) {
          var rect = jz.getBoundingClientRect();
          var cx = rect.left + rect.width * 0.5;
          var cy = rect.top + rect.height * 0.5;
          var dx = clientX - cx;
          var dy = clientY - cy;
          var len = Math.hypot(dx, dy);
          if (len > maxR && len > 0) {
            dx = (dx / len) * maxR;
            dy = (dy / len) * maxR;
          }
          if (jk) jk.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
          v241Perf.joyVecX = dx / maxR;
          v241Perf.joyVecZ = dy / maxR;
          v241Perf.joyLastEventMs = Date.now();
        };

        var clearFallbackJoy = function () {
          v241Perf.joyActiveTouchId = null;
          v241Perf.joyVecX = 0;
          v241Perf.joyVecZ = 0;
          if (jk) jk.style.transform = 'translate3d(0px,0px,0)';
        };

        /* Independent multi-touch TouchEvents listener on #joystick-zone:
         * Even if lfg_render_hud.js's single pointerId (joyPid) gets orphaned during a
         * Wave-2 enemy spawn + skill-button tap, TouchEvents tracks changedTouches by
         * identifier and feeds camera-relative movement directly to the local hero! */
        jz.addEventListener('touchstart', function (ev) {
          if (!ev.changedTouches || ev.changedTouches.length === 0) return;
          /* Cancel any stale pointer lock inside lfg_render_hud.js before starting fresh touch */
          if (v241Perf.joyActiveTouchId !== null && typeof PointerEvent === 'function') {
            for (var pid = 0; pid <= 5; pid++) {
              try { jz.dispatchEvent(new PointerEvent('pointercancel', { pointerId: pid, bubbles: true })); } catch (_) {}
            }
          }
          var t = ev.changedTouches[0];
          v241Perf.joyActiveTouchId = t.identifier;
          updateFallbackJoy(t.clientX, t.clientY);
        }, { passive: true });

        jz.addEventListener('touchmove', function (ev) {
          if (v241Perf.joyActiveTouchId === null || !ev.touches) return;
          for (var i = 0; i < ev.touches.length; i++) {
            if (ev.touches[i].identifier === v241Perf.joyActiveTouchId) {
              updateFallbackJoy(ev.touches[i].clientX, ev.touches[i].clientY);
              return;
            }
          }
        }, { passive: true });

        var onTouchFinish = function (ev) {
          if (v241Perf.joyActiveTouchId === null) return;
          var stillDown = false;
          if (ev.touches) {
            for (var i = 0; i < ev.touches.length; i++) {
              if (ev.touches[i].identifier === v241Perf.joyActiveTouchId) {
                stillDown = true;
                break;
              }
            }
          }
          if (!stillDown) clearFallbackJoy();
        };
        jz.addEventListener('touchend', onTouchFinish, { passive: true });
        jz.addEventListener('touchcancel', clearFallbackJoy, { passive: true });
      }
    }

    /* Fault-Isolate RenderCoordinator3D.prototype.syncAndRender + Stagger Wave-2 Monster Spawns */
    var HudMod = root.LFGRenderHud;
    var RC = HudMod && HudMod.RenderCoordinator3D;
    if (RC && RC.prototype && !RC.prototype.__v241Wave2SafeSync) {
      RC.prototype.__v241Wave2SafeSync = true;
      var origSyncAndRender = RC.prototype.syncAndRender;

      RC.prototype.syncAndRender = function (world, dt, inputState) {
        /* 1. Stagger brand-new monster rig construction to max 2 new rigs per rendered frame
         *    so Wave 2 spawning 3-4 new casters/brutes simultaneously never causes a 140ms spike! */
        var stashedUnbuilt = null;
        if (world && world.zone === 'DUNGEON' && Array.isArray(world.enemies) && this.monsterMeshes) {
          var newBuiltBudget = 2;
          var keepEnemies = [];
          for (var i = 0; i < world.enemies.length; i++) {
            var en = world.enemies[i];
            if (!en) continue;
            var alreadyHasMesh = this.monsterMeshes.has(en.id);
            if (!alreadyHasMesh && en.hp > 0) {
              if (newBuiltBudget > 0) {
                newBuiltBudget--;
                keepEnemies.push(en);
              } else {
                if (!stashedUnbuilt) stashedUnbuilt = [];
                stashedUnbuilt.push(en);
              }
            } else {
              keepEnemies.push(en);
            }
          }
          if (stashedUnbuilt) world.enemies = keepEnemies;
        }

        try {
          return origSyncAndRender.call(this, world, dt, inputState);
        } catch (_) {
          /* If any single telegraph, groundZone, or monster mesh threw mid-wave, recover camera + render! */
          try {
            if (this.worldMgr && this.scene && this.camera) {
              this.worldMgr.renderFrame(this.scene, this.camera);
            }
          } catch (__) {}
        } finally {
          if (stashedUnbuilt && world && Array.isArray(world.enemies)) {
            for (var si = 0; si < stashedUnbuilt.length; si++) {
              world.enemies.push(stashedUnbuilt[si]);
            }
          }
        }
      };
    }
  }

  /* Runs every simulation tick (20 Hz) to guarantee the local hero can NEVER stay movement-locked */
  function stepHeroMovementUnfreezeWatchdogV241(world, stepDt) {
    if (!world || world.pausedByStartMenu) return;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh || lh.hp <= 0) return;

    /* 1. Cap stuck actionState (e.g. interrupted skill windup during Wave-2 transition) at 1.75s */
    if (lh.actionState) {
      if (lh.actionState === v241Perf.lastActionRef) {
        v241Perf.actionStuckElapsed += stepDt;
        if (v241Perf.actionStuckElapsed > 1.75 || !Number.isFinite(lh.actionState.timer)) {
          lh.actionState = null;
          v241Perf.actionStuckElapsed = 0;
        }
      } else {
        v241Perf.lastActionRef = lh.actionState;
        v241Perf.actionStuckElapsed = 0;
      }
    } else {
      v241Perf.lastActionRef = null;
      v241Perf.actionStuckElapsed = 0;
    }

    /* 2. Cap stuck pendingCast at 1.85s */
    if (lh.pendingCast) {
      if (lh.pendingCast === v241Perf.lastPendingRef) {
        v241Perf.pendingStuckElapsed += stepDt;
        if (v241Perf.pendingStuckElapsed > 1.85) {
          lh.pendingCast = null;
          v241Perf.pendingStuckElapsed = 0;
        }
      } else {
        v241Perf.lastPendingRef = lh.pendingCast;
        v241Perf.pendingStuckElapsed = 0;
      }
    } else {
      v241Perf.lastPendingRef = null;
      v241Perf.pendingStuckElapsed = 0;
    }

    /* 3. Sanitize NaN coordinates or stuck stun/dodge timers */
    if (Number(lh.stunTimer) > 2.2 || !Number.isFinite(Number(lh.stunTimer) || 0)) lh.stunTimer = 0;
    if (Number(lh.dodgeTimer) > 1.1 || !Number.isFinite(Number(lh.dodgeTimer) || 0)) lh.dodgeTimer = 0;
    if (!Number.isFinite(lh.x) || !Number.isFinite(lh.z)) {
      lh.x = 0.0;
      lh.z = (world.zone === 'DUNGEON') ? 6.8 : 8.0;
      lh.prevX = lh.x; lh.prevZ = lh.z;
    }

    /* 4. If primary PointerEvents joystick dropped out while thumb is still on fallback Touch joystick,
     *    inject camera-relative movement vector directly so the hero keeps moving smoothly! */
    if (v241Perf.joyActiveTouchId !== null) {
      if (Date.now() - v241Perf.joyLastEventMs > 4000 && Math.hypot(v241Perf.joyVecX, v241Perf.joyVecZ) < 0.08) {
        v241Perf.joyActiveTouchId = null;
      } else if (Math.hypot(Number(lh.moveX) || 0, Number(lh.moveZ) || 0) < 0.05 &&
                 Math.hypot(v241Perf.joyVecX, v241Perf.joyVecZ) > 0.10) {
        var cam = (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera) ||
                  (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.camera);
        var camYaw = 0;
        if (cam && cam.matrixWorld && cam.matrixWorld.elements) {
          var me = cam.matrixWorld.elements;
          camYaw = Math.atan2(me[8], me[10]);
        }
        var jx = v241Perf.joyVecX, jz = v241Perf.joyVecZ;
        var cosY = Math.cos(camYaw), sinY = Math.sin(camYaw);
        lh.moveX = jx * cosY + jz * sinY;
        lh.moveZ = -jx * sinY + jz * cosY;
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 1D. UX DOM REFLOW & INNERHTML THRASHING GUARD + SETTINGS/TOME FPS UI
   * -------------------------------------------------------------------------- */
  function installUxDomAntiThrashAndPerfControlsV241() {
    if (typeof document === 'undefined') return;

    /* Inject CSS layout/paint containment on HUD layers so FCT & bars don't trigger full-body reflows */
    if (document.head && !document.getElementById('lfg-v241-perf-styles')) {
      var st = document.createElement('style');
      st.id = 'lfg-v241-perf-styles';
      st.textContent = [
        '#fct-layer, #enemy-plates-layer, #ally-overhead-layer, #v090-npc-overhead-layer {',
        '  contain: layout style paint; will-change: contents;',
        '}',
        '#party-frames-wrap, #player-vitals-card, #boss-hud { contain: layout style; }',
        '.v241-perf-strip {',
        '  display: flex; align-items: center; justify-content: space-between; gap: 4px;',
        '  flex-wrap: wrap; padding: 5px 7px; border-radius: 8px;',
        '  background: rgba(15, 23, 42, 0.92); border: 1px solid rgba(56, 189, 248, 0.45);',
        '  font-size: 9.6px; color: #e2e8f0;',
        '}',
        '.v241-perf-strip .btn { padding: 3px 6px !important; font-size: 9.1px !important; }'
      ].join('\n');
      document.head.appendChild(st);
    }

    /* Guard high-frequency innerHTML targets so identical markup strings are NEVER re-parsed 20x/sec! */
    var htmlDesc = null;
    try { htmlDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML'); } catch (_) {}
    if (htmlDesc && htmlDesc.get && htmlDesc.set) {
      ['player-status-strip', 'boss-status-strip', 'ally-overhead-layer', 'enemy-plates-layer'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el && !el.__v241DirtyGuarded) {
          el.__v241DirtyGuarded = true;
          var lastHtml = null;
          try {
            Object.defineProperty(el, 'innerHTML', {
              configurable: true,
              get: function () { return htmlDesc.get.call(this); },
              set: function (val) {
                var s = String(val === undefined || val === null ? '' : val);
                if (s === lastHtml) return;
                lastHtml = s;
                htmlDesc.set.call(this, s);
              }
            });
          } catch (_) {}
        }
      });
    }

    /* Mount [30 FPS | 45 FPS | 60 FPS] & [Smooth | High] Lighting controls in Settings -> Video */
    var avPane = document.getElementById('set-pane-av');
    if (avPane && !document.getElementById('v241-av-fps-row')) {
      var fpsRow = document.createElement('div');
      fpsRow.id = 'v241-av-fps-row';
      fpsRow.className = 'slot-row';
      fpsRow.style.flexWrap = 'wrap';
      fpsRow.style.borderColor = '#38bdf8';
      fpsRow.innerHTML =
        '<div><strong style="color:#7dd3fc;">Frame Rate Cap (30 FPS Recommended Default)</strong>' +
        '<div style="font-size:9.8px;color:#94a3b8;">30 FPS keeps phones cool &amp; steady; switch to 60 FPS on fast laptops/PCs.</div></div>' +
        '<div style="display:flex;gap:4px;flex-wrap:wrap;">' +
          '<button type="button" class="btn" data-v241fps="30">30 FPS (Smooth)</button>' +
          '<button type="button" class="btn" data-v241fps="45">45 FPS</button>' +
          '<button type="button" class="btn" data-v241fps="60">60 FPS (Laptop/PC)</button>' +
        '</div>';

      var lightRow = document.createElement('div');
      lightRow.id = 'v241-av-light-row';
      lightRow.className = 'slot-row';
      lightRow.style.flexWrap = 'wrap';
      lightRow.innerHTML =
        '<div><strong style="color:#fde047;">3D Lighting &amp; Shadow Quality</strong>' +
        '<div style="font-size:9.8px;color:#94a3b8;">Smooth uses baked glow sprites + Contact AO discs with zero shadow-pass lag.</div></div>' +
        '<div style="display:flex;gap:4px;">' +
          '<button type="button" class="btn" data-v241light="SMOOTH">Smooth (Low-Lag)</button>' +
          '<button type="button" class="btn" data-v241light="HIGH">High (PC Shadows)</button>' +
        '</div>';

      avPane.insertBefore(lightRow, avPane.firstChild);
      avPane.insertBefore(fpsRow, avPane.firstChild);
    }

    /* Mount compact 1-tap FPS & Lighting quick-strip inside Tome Drawer right above Lore Codex */
    var drawer = document.getElementById('hud-menu-drawer');
    var anchor = document.getElementById('v240-open-codex-tut-btn') || document.getElementById('v240-tome-footer-row');
    if (drawer && anchor && !document.getElementById('v241-tome-perf-strip')) {
      var strip = document.createElement('div');
      strip.id = 'v241-tome-perf-strip';
      strip.className = 'v241-perf-strip';
      strip.innerHTML =
        '<span style="font-weight:800;color:#7dd3fc;">FPS / Light:</span>' +
        '<div style="display:flex;gap:3px;">' +
          '<button type="button" class="btn" data-v241fps="30">30</button>' +
          '<button type="button" class="btn" data-v241fps="45">45</button>' +
          '<button type="button" class="btn" data-v241fps="60">60</button>' +
          '<button type="button" class="btn" data-v241light-toggle="1" id="v241-tome-light-btn">Smooth</button>' +
        '</div>';
      drawer.insertBefore(strip, anchor);
    }

    if (!document.__v241PerfClicksBound) {
      document.__v241PerfClicksBound = true;
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var fpsBtn = t.closest('[data-v241fps]');
        if (fpsBtn) {
          ev.stopPropagation();
          var pickFps = Number(fpsBtn.getAttribute('data-v241fps')) || 30;
          /* Auto-pair 30 FPS with Smooth lighting unless user explicitly toggles High */
          var autoLight = (pickFps === 30) ? 'SMOOTH' : v241Perf.lightingMode;
          setFpsAndLightingProfileV241(pickFps, autoLight, true);
          return;
        }
        var lBtn = t.closest('[data-v241light]');
        if (lBtn) {
          ev.stopPropagation();
          setFpsAndLightingProfileV241(v241Perf.fpsCap, lBtn.getAttribute('data-v241light'), true);
          return;
        }
        if (t.closest('[data-v241light-toggle]')) {
          ev.stopPropagation();
          var nextL = (v241Perf.lightingMode === 'SMOOTH') ? 'HIGH' : 'SMOOTH';
          setFpsAndLightingProfileV241(v241Perf.fpsCap, nextL, true);
        }
      }, true);
    }

    syncPerfSelectorButtonsV241();
  }

  function syncPerfSelectorButtonsV241() {
    if (typeof document === 'undefined') return;
    var fpsBtns = document.querySelectorAll('[data-v241fps]');
    for (var i = 0; i < fpsBtns.length; i++) {
      var f = Number(fpsBtns[i].getAttribute('data-v241fps'));
      fpsBtns[i].classList.toggle('primary', f === v241Perf.fpsCap);
    }
    var lBtns = document.querySelectorAll('[data-v241light]');
    for (var j = 0; j < lBtns.length; j++) {
      var lm = lBtns[j].getAttribute('data-v241light');
      lBtns[j].classList.toggle('primary', lm === v241Perf.lightingMode);
    }
    var tBtn = document.getElementById('v241-tome-light-btn');
    if (tBtn) {
      tBtn.textContent = (v241Perf.lightingMode === 'SMOOTH') ? 'Light: Smooth' : 'Light: High';
      tBtn.classList.toggle('primary', v241Perf.lightingMode === 'HIGH');
    }
  }

  /* Lightweight 650ms UI tick (replaces heavy 280ms + 420ms double-scanning of 120 skills!) */
  function runLightweightUiTickV241() {
    installGlobalSsContCrashGuardV241();
    injectStep2V241CombatAndFctStyles();
    if (!v241Perf.oneTimeCatalogsPatched) {
      installDungeonGroundZoneAndVfxCrashGuards();
      installArtisanShopDistinctPropsAndFlushThumbsV240();
      installTerrainVisibleAbilityVfxV240();
      enforceStrictSameNpcQuestTurnInV240();
      enforcePureNonAttackingSanctumClericV240();
      enforceOneTapGroundAoeSmartCastV241();
      installWorldMapAndCompassHooksV240();
      if (root.LFGEngine && root.LFGEngine.SKILL_MAP && root.LFGQuestsNpcs) {
        v241Perf.oneTimeCatalogsPatched = true;
      }
    }
    installUnifiedKinematicsAndMasterStep();
    installSelfHealingJoystickAndWave2FreezeGuardV241();
    installBigReadableSquadAndHeroFctV241();
    lockQuestTrackerPillAndClericMendHudV241();
    syncTomeFooterAndRemoveTopRightClutter();
    mountLoreCodexButtonInTomeV240();
    installUxDomAntiThrashAndPerfControlsV241();
    syncBadgesBannerAndToastHookV240();
    findActiveOrNextQuestAndMsqTargetV240(resolveWorld(), resolveSaveStore());
    syncV240VersionBadgesAndServiceWorker();
  }

  /* ==========================================================================
   * ?v=241 ALPHA STEP 2 OF 3: SMOOTH REELED TANK PULLS, GLB MONSTER IDLE &
   * TOPPLE CLEANUP, BOLD 20-27PX SQUAD+HERO DAMAGE NUMBERS, LOCKED ZERO-FLICKER
   * GREEN QUEST BAR, 1-TAP GROUND_AOE SMART-CAST & LOCKED CLERIC MEND BUTTON
   * ========================================================================== */
  function injectStep2V241CombatAndFctStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v241-step2-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v241-step2-styles';
    st.textContent = [
      /* Bold, High-Contrast 20px-27px Combat Damage Numbers (Overrides 11.6px-16.8px Step 10B) */
      'html body #fct-layer .fct-item {',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif !important;',
      '  font-weight: 900 !important; font-variant-numeric: tabular-nums !important;',
      '  -webkit-text-stroke: 1.8px #020106 !important; paint-order: stroke fill !important;',
      '  text-shadow: -2px -2px 0 #020106, 2px -2px 0 #020106, -2px 2px 0 #020106, 2px 2px 0 #020106,',
      '               0 -2.2px 0 #020106, 0 2.2px 0 #020106, -2.2px 0 0 #020106, 2.2px 0 0 #020106,',
      '               0 4px 10px rgba(0,0,0,0.96) !important;',
      '  letter-spacing: 0.35px !important; z-index: 12 !important;',
      '}',
      'html body #fct-layer .fct-item.v100-fct-swing { color: #ffffff !important; font-size: 20px !important; }',
      'html body #fct-layer .fct-item.v100-fct-skill { color: #fdba74 !important; font-size: 23px !important; }',
      'html body #fct-layer .fct-item.v100-fct-dot   { color: #fb923c !important; font-size: 18px !important; }',
      'html body #fct-layer .fct-item.v100-fct-crit  { color: #fde047 !important; font-size: 27px !important; }',
      'html body #fct-layer .fct-item.v241-fct-ally  { color: #bae6fd !important; font-size: 19.5px !important; }',
      'html body #fct-layer .fct-item.v100-fct-heal  { color: #4ade80 !important; font-size: 20px !important; }',
      'html body #fct-layer .fct-item.v100-fct-hit   { color: #f87171 !important; font-size: 20px !important; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* 2A. Show Squad + Personal Damage Numbers at Bold 20px-27px Scale */
  function installBigReadableSquadAndHeroFctV241() {
    var w = resolveWorld();
    if (!w || !w.callbacks || typeof w.callbacks.onFct !== 'function') return;
    if (w.callbacks.__v241BigSquadFctInstalled) return;
    w.callbacks.__v241BigSquadFctInstalled = true;

    var prevOnFct = w.callbacks.onFct;
    w.callbacks.onFct = function (xOrEv, y, z, text, color, kind) {
      var isObj = !!(xOrEv && typeof xOrEv === 'object');
      var rawTxt = String(isObj ? (xOrEv.text || '') : (text || '')).trim();
      var rawCol = String(isObj ? (xOrEv.color || '') : (color || '')).toLowerCase();
      var rawKind = String(isObj ? (xOrEv.kind || '') : (kind || ''));
      var origSrc = isObj ? (xOrEv.sourceId || xOrEv.attackerId || xOrEv.casterId || '') : '';

      var lh = w.getLocalHero ? w.getLocalHero() : null;
      var localId = (lh && lh.id) || '';

      var isDialogue = rawTxt.indexOf(': "') >= 0;
      var isHeal = (rawKind.indexOf('HEAL') >= 0 || rawTxt.charAt(0) === '+' || rawCol === '#4ade80' || rawCol === '#86efac');
      var isEnemyHitPlayer = (rawKind === 'ENEMY_HIT_PLAYER' || rawCol === '#ff3b30' || rawCol === '#ef4444' || rawCol === '#f87171' || rawTxt.charAt(0) === '-');
      var isSystem = /EXPOSED|TOPPLED|INTERRUPTED|EVADED|BLOCKED|XP|LEVEL|WEAVE|TAUNT/i.test(rawTxt);
      var isNumericHit = !isDialogue && !isHeal && !isEnemyHitPlayer && !isSystem && /^\d[\d,]*!?$/.test(rawTxt);

      var isAllyCompanionHit = false;
      if (isNumericHit && lh) {
        var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
        var inLocalWin = !!(HC && (HC.__inLocalSwingCall || HC.__inLocalSkillCall || Date.now() <= (HC.localDamageWinUntilMs || 0)));
        if ((origSrc && localId && origSrc !== localId) || (!origSrc && !inLocalWin)) {
          isAllyCompanionHit = true;
        }
        /* Open a 45ms pass-through window & stamp localId so Step 10B never drops AI squad hits! */
        if (isAllyCompanionHit && HC) {
          HC.localDamageWinUntilMs = Math.max(HC.localDamageWinUntilMs || 0, Date.now() + 45);
        }
      }

      var liftY = isNumericHit ? 1.52 : (isObj ? (Number(xOrEv.y) || 1.55) : (Number(y) || 1.55));
      var res;
      if (isObj) {
        var patched = Object.assign({}, xOrEv, { y: liftY });
        if (isAllyCompanionHit && localId) patched.sourceId = localId;
        res = prevOnFct.call(this, patched, liftY, z, text, color, kind);
      } else {
        res = prevOnFct.call(this, xOrEv, liftY, z, text, color, kind);
      }

      if (isNumericHit && typeof document !== 'undefined') {
        var layer = document.getElementById('fct-layer');
        var lastEl = layer && layer.lastElementChild;
        if (lastEl && isAllyCompanionHit && rawTxt.indexOf('!') === -1) {
          lastEl.classList.remove('v100-fct-swing', 'v100-fct-dot');
          lastEl.classList.add('v241-fct-ally');
          lastEl.style.color = '#bae6fd';
        }
      }
      return res;
    };
  }

  /* 2B. Convert All 2-Tap GROUND_AOE Skills (e.g. Verdant Grove) to Instant 1-Tap Smart-Cast */
  function enforceOneTapGroundAoeSmartCastV241() {
    var Eng = root.LFGEngine;
    if (Eng && Eng.SKILL_MAP && typeof Eng.SKILL_MAP.forEach === 'function') {
      Eng.SKILL_MAP.forEach(function (sk) {
        if (!sk) return;
        if (sk.targetingMode === 'GROUND_AOE') {
          var isHealSk = (sk.classId === 'sanctum_cleric' || sk.weaponId === 'healing_staff' || sk.weaponId === 'healing_rod');
          sk.targetingMode = isHealSk ? 'SELF_AOE' : 'ENEMY_OR_FORWARD';
          sk.__v241WasGroundAoe = true;
        }
      });
    }
    var w = resolveWorld();
    if (w && w.armedSkillId) {
      w.armedSkillId = null;
    }

    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && typeof CWP.castSkill === 'function' && !CWP.__v241SmartGroundHooked) {
      CWP.__v241SmartGroundHooked = true;
      var prevCast = CWP.castSkill;
      CWP.castSkill = function (heroArg, skillId, opts) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        var sk = (skillId && Eng.SKILL_MAP) ? Eng.SKILL_MAP.get(skillId) : null;
        this.armedSkillId = null;
        if (h && sk && sk.__v241WasGroundAoe) {
          var gx = h.x || 0, gz = h.z || 0;
          var isHealSk = (sk.classId === 'sanctum_cleric' || sk.weaponId === 'healing_staff' || sk.weaponId === 'healing_rod');
          if (isHealSk && root.LFGSkills120 && typeof root.LFGSkills120.resolveFocusedOrSmartTriageAlly === 'function') {
            var ally = root.LFGSkills120.resolveFocusedOrSmartTriageAlly(this, h, 16.0);
            if (ally) { gx = ally.x || gx; gz = ally.z || gz; }
          } else if (!isHealSk && Array.isArray(this.enemies)) {
            var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
            var lid = (HC && HC.lockedEnemyId) || this.hardLockedEnemyId || this.selectedUnitId;
            var en = this.enemies.find(function (e) { return e && e.hp > 0 && e.id === lid; }) ||
                     this.enemies.find(function (e) { return e && e.hp > 0 && Math.hypot((e.x || 0) - gx, (e.z || 0) - gz) <= 16.0; });
            if (en) { gx = en.x || gx; gz = en.z || gz; }
          }
          opts = Object.assign({}, opts || {}, { groundX: gx, groundZ: gz, targetPos: { x: gx, z: gz } });
        }
        return prevCast.call(this, heroArg, skillId, opts);
      };
    }
  }

  /* 2C. Smooth 14.5 m/s Reeled Tank Chain-Pulls & Expired BOSS_TOPPLED Status Cleanup */
  function stepSmoothEnemyPullsAndToppleCleanupV241(world, preEnMap, stepDt) {
    if (!world || world.pausedByStartMenu || !Array.isArray(world.enemies)) return;
    var OW = root.LFGOpenWorld;
    var regId = world.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    for (var i = 0; i < world.enemies.length; i++) {
      var en = world.enemies[i];
      if (!en || en.hp <= 0) continue;

      /* 1. Clear expired BOSS_TOPPLED status so enemies never stay bent forward at 27.5 deg! */
      if (en.statuses && en.statuses.BOSS_TOPPLED) {
        if (typeof en.toppledTimer === 'number') {
          if (en.toppledTimer <= 0.05) {
            delete en.statuses.BOSS_TOPPLED;
            en.toppledTimer = 0;
          }
        } else {
          en.statuses.BOSS_TOPPLED.timer = (Number(en.statuses.BOSS_TOPPLED.timer) || 0) - stepDt;
          if (en.statuses.BOSS_TOPPLED.timer <= 0) delete en.statuses.BOSS_TOPPLED;
        }
      }

      /* 2. Intercept instant 2.35m-13.8m Tank vacuum-pull snaps & reel enemy smoothly at 14.5 m/s */
      var pre = preEnMap && preEnMap[en.id];
      if (pre && world.inCombat && !en.__v241PullGoal) {
        var jumpD = Math.hypot((Number(en.x) || 0) - pre.x, (Number(en.z) || 0) - pre.z);
        if (jumpD > 2.35 && jumpD < 13.8) {
          en.__v241PullGoal = { x: Number(en.x) || 0, z: Number(en.z) || 0, remSec: 0.42 };
          en.x = pre.x;
          en.z = pre.z;
        }
      }

      if (en.__v241PullGoal) {
        var g = en.__v241PullGoal;
        g.remSec -= stepDt;
        var dx = g.x - (Number(en.x) || 0);
        var dz = g.z - (Number(en.z) || 0);
        var dist = Math.hypot(dx, dz);
        if (dist <= 0.28 || g.remSec <= 0) {
          en.x = g.x; en.z = g.z;
          en.__v241PullGoal = null;
        } else {
          var stepPull = Math.min(dist, 14.5 * stepDt);
          var nx = (Number(en.x) || 0) + (dx / dist) * stepPull;
          var nz = (Number(en.z) || 0) + (dz / dist) * stepPull;
          if (world.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
            var col = OW.resolveOpenWorldColliders(regId, nx, nz, 0.48);
            nx = col.x; nz = col.z;
          }
          en.x = nx; en.z = nz;
        }
      }
    }
  }

  /* 2D. Fix .GLB Monster "Agree" Head-Nod Idle Clip & Reset Upright Posture */
  function sanitizeGlbMonsterIdleAndProceduralBounceV241(mesh, enemy) {
    if (!mesh || !mesh.userData) return;
    var ud = mesh.userData;
    if (!ud.__v100GlbMonster || !ud.mixer) return;

    if (!ud.__v241IdleClipChecked) {
      ud.__v241IdleClipChecked = true;
      var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
      var tpl = P2 && P2.templates && (P2.templates[ud.__v100MonsterTplKey] || P2.templates.CDN_XBOT);
      var anims = (tpl && tpl.animations) || [];
      for (var i = 0; i < anims.length; i++) {
        var nm = String(anims[i].name || '').toLowerCase();
        if (nm === 'idle' || (nm.indexOf('idle') >= 0 && nm.indexOf('sad') === -1 && nm.indexOf('agree') === -1)) {
          var trueIdle = ud.mixer.clipAction(anims[i]);
          if (ud.actions && ud.actions.idle && ud.actions.idle !== trueIdle) {
            ud.actions.idle.stop();
            trueIdle.enabled = true;
            trueIdle.play();
            ud.actions.idle = trueIdle;
          }
          break;
        }
      }
    }

    if (ud.glbCloned && !(enemy && enemy.statuses && enemy.statuses.BOSS_TOPPLED)) {
      ud.glbCloned.position.y = 0;
      ud.glbCloned.rotation.x = 0;
    }
  }

  /* 2E. Zero-Flicker Lock on #focused-quest-pill, MSQ-02 Dialogue & Cleric MEND Button */
  function lockQuestTrackerPillAndClericMendHudV241() {
    var QN = root.LFGQuestsNpcs;
    if (QN && Array.isArray(QN.QUEST_CATALOG)) {
      for (var i = 0; i < QN.QUEST_CATALOG.length; i++) {
        var q = QN.QUEST_CATALOG[i];
        if (q && q.questId === 'MSQ-02' && typeof q.progressDialogue === 'string' && q.progressDialogue.indexOf('Quartermaster Hale') >= 0) {
          q.progressDialogue = 'Recover evidence from 3 hostile raiders in Ashenhold Basin or inside The Sunken Reliquary portal to the north, then return directly to Warden Mara Voss.';
        }
      }
    }

    if (typeof document === 'undefined') return;
    var txtDesc = null, htmlDesc = null;
    try {
      txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
      htmlDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
    } catch (_) {}
    if (!txtDesc || !txtDesc.get || !txtDesc.set) return;

    var qPill = document.getElementById('focused-quest-pill');
    if (qPill && !qPill.__v241QuestPillLocked) {
      qPill.__v241QuestPillLocked = true;
      Object.defineProperty(qPill, 'textContent', {
        configurable: true,
        get: function () { return txtDesc.get.call(this); },
        set: function (val) {
          var w = resolveWorld();
          if (w && w.zone === 'CAMP' && !qPill.__v241AllowAuthWrite) {
            return;
          }
          var s = String(val === undefined || val === null ? '' : val);
          if (txtDesc.get.call(this) !== s) txtDesc.set.call(this, s);
        }
      });
    }

    var primLbl = document.getElementById('prim-label');
    var pipLbl = document.getElementById('combo-pip-readout');
    var ss = resolveSaveStore();
    var isClericNow = ((ss && ss.profile && ss.profile.activeClassId) === 'sanctum_cleric');

    if (primLbl && !primLbl.__v241HardLocked) {
      primLbl.__v241HardLocked = true;
      primLbl.__v12bTextGuarded = true;
      var syncPrimFn = function () {
        var sNow = resolveSaveStore();
        var cNow = (sNow && sNow.profile && ssNowSafeClass(sNow)) || 'ironclad_vanguard';
        var want = (cNow === 'sanctum_cleric') ? 'MEND' : 'ATK';
        if (txtDesc.get.call(primLbl) !== want) txtDesc.set.call(primLbl, want);
      };
      try {
        Object.defineProperty(primLbl, 'textContent', {
          configurable: true,
          get: function () { return txtDesc.get.call(this); },
          set: function () { syncPrimFn(); }
        });
        if (htmlDesc && htmlDesc.set && htmlDesc.get) {
          Object.defineProperty(primLbl, 'innerHTML', {
            configurable: true,
            get: function () { return htmlDesc.get.call(this); },
            set: function () { syncPrimFn(); }
          });
        }
      } catch (_) {}
      syncPrimFn();
    } else if (primLbl) {
      primLbl.textContent = isClericNow ? 'MEND' : 'ATK';
    }

    if (pipLbl && !pipLbl.__v241HardLocked) {
      pipLbl.__v241HardLocked = true;
      pipLbl.__v12bTextGuarded = true;
      var syncPipFn = function (incoming) {
        var sNow = resolveSaveStore();
        var cNow = (sNow && sNow.profile && ssNowSafeClass(sNow)) || 'ironclad_vanguard';
        var want = (cNow === 'sanctum_cleric') ? '0 DMG' : String(incoming || '1-2-3');
        if (cNow !== 'sanctum_cleric' && want === '0 DMG') want = 'Hit 1/3';
        if (txtDesc.get.call(pipLbl) !== want) txtDesc.set.call(pipLbl, want);
      };
      try {
        Object.defineProperty(pipLbl, 'textContent', {
          configurable: true,
          get: function () { return txtDesc.get.call(this); },
          set: function (v) { syncPipFn(v); }
        });
        if (htmlDesc && htmlDesc.set && htmlDesc.get) {
          Object.defineProperty(pipLbl, 'innerHTML', {
            configurable: true,
            get: function () { return htmlDesc.get.call(this); },
            set: function (v) { syncPipFn(v); }
          });
        }
      } catch (_) {}
      syncPipFn(isClericNow ? '0 DMG' : 'Hit 1/3');
    }
  }

  function ssNowSafeClass(sNow) {
    return (sNow && sNow.profile && sNow.profile.activeClassId) || 'ironclad_vanguard';
  }

  /* ==========================================================================
   * ?v=241 ALPHA STEP 3 OF 3: SIX LANDS CONTINENT ATLAS `ssCont` CRASH FIX +
   * ILLUSTRATED 6-CITY SKYLINE EMBLEMS, VECTOR RED PADLOCKS & CITY PLAQUES
   * ========================================================================== */
  function installGlobalSsContCrashGuardV241() {
    if (root.__v241SsContDefined) return;
    root.__v241SsContDefined = true;
    /* Prevents ReferenceError: ssCont is not defined inside lfg_vfx_compass_v090's 50ms closure! */
    try {
      Object.defineProperty(root, 'ssCont', {
        configurable: true,
        get: function () { return resolveSaveStore(); },
        set: function () {}
      });
    } catch (_) {
      root.ssCont = resolveSaveStore();
    }
  }

  function drawVectorPadlockBadgeV241(ctx, cx, cy, scaleMul) {
    var s = Math.max(0.85, Math.min(1.25, scaleMul || 1.0));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    /* Red Crimson Circle Backing */
    ctx.fillStyle = '#450a0a';
    ctx.strokeStyle = '#f87171';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    /* Padlock Shackle */
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, -1.6, 3.1, Math.PI, 0, false);
    ctx.stroke();
    /* Padlock Body */
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.1;
    ctx.fillRect(-4.2, -1.2, 8.4, 6.4);
    ctx.strokeRect(-4.2, -1.2, 8.4, 6.4);
    /* Keyhole dot */
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(0, 1.8, 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawMiniCitySkylineGlyphV241(ctx, rid, px, py, strokeCol, fillCol) {
    ctx.save();
    ctx.translate(px, py);
    ctx.fillStyle = fillCol;
    ctx.strokeStyle = strokeCol;
    ctx.lineWidth = 1.4;

    if (rid === 'REG_01_ASHENHOLD_BASIN') {
      /* Ashenhold Belfry Cathedral & Twin Battlements */
      ctx.fillRect(-9, -2, 18, 8); ctx.strokeRect(-9, -2, 18, 8);
      ctx.fillRect(-3.5, -10, 7, 16); ctx.strokeRect(-3.5, -10, 7, 16);
      ctx.beginPath(); ctx.moveTo(-4.5, -10); ctx.lineTo(0, -15); ctx.lineTo(4.5, -10); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (rid === 'REG_02_QADIRAN_GLASS_WASTES') {
      /* Qadira Sun-Spire Dome & Minarets */
      ctx.fillRect(-9, 0, 18, 6); ctx.strokeRect(-9, 0, 18, 6);
      ctx.beginPath(); ctx.arc(0, 0, 6.2, Math.PI, 0, false); ctx.fill(); ctx.stroke();
      ctx.fillRect(-10.5, -9, 2.8, 15); ctx.fillRect(7.7, -9, 2.8, 15);
      ctx.beginPath(); ctx.arc(0, -9.5, 2.2, 0, Math.PI * 2); ctx.fill();
    } else if (rid === 'REG_03_STEPPE_SALT_HIGHLANDS') {
      /* Kurgan Ring Horned Citadel & Storm Obelisk */
      ctx.beginPath(); ctx.moveTo(-10, 6); ctx.lineTo(-6, -4); ctx.lineTo(6, -4); ctx.lineTo(10, 6); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-2.5, -4); ctx.lineTo(0, -14); ctx.lineTo(2.5, -4); ctx.closePath(); ctx.fill(); ctx.stroke();
    } else if (rid === 'REG_04_REED_FEN_LOWLANDS') {
      /* Reedhaven Songsmith Living-Iron Foundry & Waterwheel */
      ctx.fillRect(-9, -4, 12, 10); ctx.strokeRect(-9, -4, 12, 10);
      ctx.fillRect(-7, -11, 3.5, 7); ctx.strokeRect(-7, -11, 3.5, 7);
      ctx.beginPath(); ctx.arc(5.5, 1, 5.2, 0, Math.PI * 2); ctx.stroke();
    } else if (rid === 'REG_05_FJORD_SUN_PASS') {
      /* Frostbridge Glacial Twin-Spires & Arch Bridge */
      ctx.fillRect(-9.5, -9, 5, 15); ctx.strokeRect(-9.5, -9, 5, 15);
      ctx.fillRect(4.5, -9, 5, 15); ctx.strokeRect(4.5, -9, 5, 15);
      ctx.fillRect(-4.5, -3, 9, 4); ctx.strokeRect(-4.5, -3, 9, 4);
      ctx.beginPath(); ctx.moveTo(-10, -9); ctx.lineTo(-7, -15); ctx.lineTo(-4, -9); ctx.fill();
      ctx.beginPath(); ctx.moveTo(4, -9); ctx.lineTo(7, -15); ctx.lineTo(10, -9); ctx.fill();
    } else {
      /* Thalassa Harbor Lighthouse & Harbor Bastion */
      ctx.fillRect(-9, 1, 18, 5); ctx.strokeRect(-9, 1, 18, 5);
      ctx.beginPath(); ctx.moveTo(-3.5, 1); ctx.lineTo(-2, -11); ctx.lineTo(2, -11); ctx.lineTo(3.5, 1); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, -13, 2.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawContinentCityEmblemAndPlaqueV241(ctx, rid, lay, px, py, isHere, gate, scale, st) {
    if (!gate.allowed) {
      var fg = ctx.createRadialGradient(px, py, 6, px, py, Math.max(38, 54 * scale));
      fg.addColorStop(0, 'rgba(24, 10, 12, 0.56)');
      fg.addColorStop(1, 'rgba(24, 10, 12, 0.0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(38, 54 * scale), 0, Math.PI * 2);
      ctx.fill();
    }

    /* Circular Heraldic Medallion Behind City Skyline */
    var medR = isHere ? 17.5 : 15.5;
    ctx.fillStyle = gate.allowed ? 'rgba(15, 23, 42, 0.95)' : 'rgba(38, 12, 16, 0.95)';
    ctx.strokeStyle = isHere ? '#fde047' : (gate.allowed ? lay.color : '#ef4444');
    ctx.lineWidth = isHere ? 2.8 : 2.0;
    ctx.beginPath();
    ctx.arc(px, py - 3, medR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (isHere) {
      var pulseHere = 0.5 + 0.5 * Math.sin(Date.now() * 0.007);
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(px, py - 3, medR + 3 + pulseHere * 4, 0, Math.PI * 2);
      ctx.stroke();
    }

    /* Draw Bespoke City Skyline Silhouette Inside Medallion */
    drawMiniCitySkylineGlyphV241(
      ctx,
      rid,
      px,
      py + 1,
      isHere ? '#fef08a' : (gate.allowed ? lay.color : '#fca5a5'),
      gate.allowed ? '#1e293b' : '#450a0a'
    );

    /* Corner Lock Badge (Locked Cities) or Green Check / Gold Star (Unlocked Cities) */
    if (!gate.allowed) {
      drawVectorPadlockBadgeV241(ctx, px + medR - 2, py - medR + 1, 0.95);
    } else if (isHere) {
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#090814';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(px + medR - 2, py - medR + 1, 6.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    /* Two-Line Crisp City & Level/Lock Plaque */
    var bw = 152, bh = 31;
    var bx = px - bw * 0.5;
    var by = py + medR - 1;
    ctx.fillStyle = 'rgba(10, 9, 22, 0.95)';
    ctx.strokeStyle = isHere ? '#fde047' : (gate.allowed ? lay.color : '#ef4444');
    ctx.lineWidth = isHere ? 2.1 : 1.45;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeRect(bx, by, bw, bh);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 9.8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(lay.city, px, by + 12);

    ctx.fillStyle = isHere ? '#fde047' : (gate.allowed ? '#86efac' : '#fca5a5');
    ctx.font = 'bold 8.5px sans-serif';
    var subLine = gate.allowed
      ? (lay.short + ' (Lv.' + lay.band + (isHere ? ' * HERE)' : ')'))
      : ('LOCKED -- REQ. LV.' + gate.reqLv + '+');
    ctx.fillText(subLine, px, by + 24.5);

    st.activePins.push({
      cx: px,
      cy: py + 12,
      hitR: 48,
      title: lay.city + ' -- ' + lay.short,
      sub: gate.allowed ? ('Unlocked (Lv.' + lay.band + ') -- Tap to Zoom Zone Map') : ('LOCKED -- Requires Hero Lv.' + gate.reqLv + '+ (Tap to Preview Map)'),
      color: gate.allowed ? lay.color : '#fca5a5',
      zoomToRegion: rid
    });
  }

  function bootLaunchFixV240() {
    loadSavedPerfPrefsV241();
    injectStep2HudAndNotificationStyles();
    injectStep3MapQuestAndEmporiumStyles();
    injectStep4CodexAndModalSafeStyles();
    installBackgroundTabAndContextRecovery();
    installContextPillDeFlickerAndEstateTapMoveV240();
    installGlobalClicksAndKeybindsV240();
    hydrateInteractiveControlsAndKeybindsV240();
    runLightweightUiTickV241();
    applyGpuLightingAndDprProfileV241(true);

    /* Re-anchor outermost step AFTER step235's 240ms timeout in lfg_perf_spar_v100.js */
    setTimeout(installUnifiedKinematicsAndMasterStep, 120);
    setTimeout(function () {
      installUnifiedKinematicsAndMasterStep();
      applyGpuLightingAndDprProfileV241(false);
    }, 340);
    setTimeout(function () {
      installUnifiedKinematicsAndMasterStep();
      runLightweightUiTickV241();
      applyGpuLightingAndDprProfileV241(false);
    }, 750);

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v241RenderHooked) {
      GWM.prototype.__v241RenderHooked = true;
      var prevRenderFrame = GWM.prototype.renderFrame;
      var lastFrameMs = 0;
      var lastEmpRenderMs = 0;

      GWM.prototype.renderFrame = function (scene, camera) {
        var now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        var wallNow = Date.now();

        /* 1. Default-30 FPS / 45 FPS / 60 FPS Frame-Pacing Governor:
         *    Skips redundant WebGL draws when inside frame budget (unless Start Menu turntable
         *    or Artisan Shop 3D preview is actively dragging), keeping GPU cool & frame times steady! */
        if (v241Perf.frameIntervalMs > 0 && v241Perf.lastRenderAtMs > 0) {
          var elapsedMs = now - v241Perf.lastRenderAtMs;
          if (elapsedMs < v241Perf.frameIntervalMs) {
            return undefined;
          }
          v241Perf.lastRenderAtMs = now - (elapsedMs % v241Perf.frameIntervalMs);
        } else {
          v241Perf.lastRenderAtMs = now;
        }

        var dt = lastFrameMs > 0 ? Math.min(0.065, (now - lastFrameMs) * 0.001) : 0.033;
        lastFrameMs = now;

        /* 2. On High Lighting mode, refresh cached shadow map every 4th rendered frame */
        if (v241Perf.lightingMode === 'HIGH' && this.renderer && this.renderer.shadowMap) {
          v241Perf.shadowTickCounter = (v241Perf.shadowTickCounter + 1) % 4;
          if (v241Perf.shadowTickCounter === 0) {
            this.renderer.shadowMap.needsUpdate = true;
          }
        }

        stepColliderSafeNpcPatrolV240(dt);

        var out;
        try {
          out = prevRenderFrame.apply(this, arguments);
        } catch (_) {
          if (this.renderer && scene && camera) {
            try { this.renderer.render(scene, camera); } catch (__) {}
          }
        }

        stabilizeEnemyAndNpcNameplatesV240();

        if (wallNow - lastEmpRenderMs >= 45) {
          lastEmpRenderMs = wallNow;
          renderSelectedEmporiumItemDirect3DV240(false);
        }
        /* Re-verify lighting/grass profile once every 2.2s in case player changed zones */
        if (wallNow - v241Perf.lastLightAuditMs >= 2200) {
          v241Perf.lastLightAuditMs = wallNow;
          applyGpuLightingAndDprProfileV241(false);
        }
        if (wallNow - v240.lastUiSyncMs >= 650) {
          v240.lastUiSyncMs = wallNow;
          runLightweightUiTickV241();
        }
        if (wallNow - v240.lastFgCheckMs >= 1400) {
          v240.lastFgCheckMs = wallNow;
          checkAndRecoverLostWebglOnForeground();
        }
        return out;
      };
    }
  }

  root.LFGLaunchFixV241 = root.LFGLaunchFixV240 = {
    version: '1.0.0-LAUNCH-V242',
    perfState: v241Perf,
    setFpsAndLightingProfileV241: setFpsAndLightingProfileV241,
    state: v240,
    saveAllProgressNow: saveAllProgressNow,
    performFullFreezeRecoveryAndUnstickV240: performFullFreezeRecoveryAndUnstickV240,
    executeCombatSafeLeaveDungeonV240: executeCombatSafeLeaveDungeonV240,
    exitToMainMenuWithAutoSaveV240: exitToMainMenuWithAutoSaveV240,
    autoEquipBestGearFromBagV240: autoEquipBestGearFromBagV240,
    countBagUpgradesForActiveClassV240: countBagUpgradesForActiveClassV240,
    enforcePureNonAttackingSanctumClericV240: enforcePureNonAttackingSanctumClericV240,
    renderSelectedEmporiumItemDirect3DV240: renderSelectedEmporiumItemDirect3DV240,
    renderWorldMapAuthoritativeV240: renderWorldMapAuthoritativeV240,
    syncWorldMapHeaderAndActionStripV240: syncWorldMapHeaderAndActionStripV240,
    openCodexLoreAndTutorialModalV240: openCodexLoreAndTutorialModalV240,
    checkAndRecoverLostWebglOnForeground: checkAndRecoverLostWebglOnForeground
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootLaunchFixV240, 175);
      });
    } else {
      setTimeout(bootLaunchFixV240, 175);
    }
  }

  /* ==========================================================================
   * ?v=242 FINAL LAUNCH POLISH OVERHAUL (VIDEO FEEDBACK 18A & 18B):
   * - V242-A: Six Lands High-Contrast Color Grading & Crisp Grass Micro-Detail
   * - V242-B: All-4-Class Active-Hero (isLocal) Dark-Cored Power VFX
   * - V242-C: Top-Left Golden Hero Box Priority, Duplicate Bottom Label Removal,
   *           Context-Aware Bottom-Center Toast/Posture Stack & SVG Debuff Icons
   * - V242-D: Authoritative Weapon & 2/2 Relic Equip Fix (Fixes q_wpn_ Reset),
   *           Green [Equipped] State, Slot-Name Scrub, Equipped-Row Inspect Fix
   *           & Anti-Courtyard-Teleport Coordinate Lock
   * - V242-E: Beat 8/8 -> 99/8 Malakor Crash Guard, Planted Frontline Shield
   *           Tank ("Garrick") & Meaningful Party Triage Incoming Damage
   * Pure 7-bit ASCII.
   * ========================================================================== */
  var v242 = {
    paletteApplied: false,
    zoneRebuiltForPalette: false,
    localCastUntilMs: 0,
    localCastClassId: '',
    lastBossAuraPulseMs: 0,
    beat8ClearedHandled: false,
    lastDungeonInstKey: ''
  };

  /* --------------------------------------------------------------------------
   * V242-A: SIX LANDS HIGH-CONTRAST COLOR GRADING & CRISP GRASS MICRO-DETAIL
   * -------------------------------------------------------------------------- */
  var VIVID_REGION_PALETTES_V242 = {
    REG_01_ASHENHOLD_BASIN: {
      skyZenith: [0.09, 0.28, 0.68],
      skyMid: [0.30, 0.58, 0.86],
      skyHorizon: [0.88, 0.74, 0.50],
      fogHex: 0x9ab6cc,
      fogDensity: 0.0022,
      sunHex: 0xfff2d6,
      sunInt: 2.38,
      hemiSky: 0xcbe3ff,
      hemiGround: 0x3b3022,
      treeFoliageHex: 0x1f6e28,
      treeTrunkHex: 0x3d2616,
      rockHex: 0x4f4d48,
      archWallHex: 0xded4be,
      archRoofHex: 0x1e355e,
      archTrimHex: 0xeab308,
      pal: {
        cityStone:  [144, 137, 125],
        roadCobble: [112, 102, 88],
        roadDirt:   [76, 52, 34],
        lowGrass:   [28, 108, 38],
        highGrass:  [48, 138, 52],
        cliffRock:  [62, 60, 56],
        peakCap:    [218, 226, 234],
        shoreSand:  [158, 134, 94]
      }
    },
    REG_02_QADIRAN_GLASS_WASTES: {
      skyZenith: [0.14, 0.26, 0.62],
      skyMid: [0.72, 0.48, 0.26],
      skyHorizon: [0.98, 0.72, 0.36],
      fogHex: 0xdca464,
      fogDensity: 0.0023,
      sunHex: 0xffe09e,
      sunInt: 2.52,
      hemiSky: 0xfde68a,
      hemiGround: 0x6b3818,
      treeFoliageHex: 0x2f7a28,
      treeTrunkHex: 0x5c3a1e,
      rockHex: 0x68351c,
      archWallHex: 0xe4b980,
      archRoofHex: 0x9a3412,
      archTrimHex: 0xf59e0b,
      pal: {
        cityStone:  [198, 154, 98],
        roadCobble: [162, 116, 70],
        roadDirt:   [142, 92, 46],
        lowGrass:   [230, 166, 68],
        highGrass:  [206, 134, 48],
        cliffRock:  [96, 46, 24],
        peakCap:    [52, 40, 54],
        shoreSand:  [242, 194, 108]
      }
    },
    REG_03_STEPPE_SALT_HIGHLANDS: {
      skyZenith: [0.07, 0.18, 0.42],
      skyMid: [0.24, 0.42, 0.66],
      skyHorizon: [0.76, 0.84, 0.92],
      fogHex: 0x8ea6c2,
      fogDensity: 0.0023,
      sunHex: 0xe0f2fe,
      sunInt: 2.22,
      hemiSky: 0xbae6fd,
      hemiGround: 0x33363d,
      treeFoliageHex: 0x224c29,
      treeTrunkHex: 0x3a281b,
      rockHex: 0x333c4a,
      pal: {
        cityStone:  [136, 146, 160],
        roadCobble: [102, 110, 124],
        roadDirt:   [108, 92, 68],
        lowGrass:   [88, 112, 58],
        highGrass:  [238, 245, 252],
        cliffRock:  [44, 52, 66],
        peakCap:    [248, 252, 255],
        shoreSand:  [226, 234, 242]
      }
    },
    REG_04_REED_FEN_LOWLANDS: {
      skyZenith: [0.05, 0.15, 0.20],
      skyMid: [0.14, 0.34, 0.32],
      skyHorizon: [0.42, 0.62, 0.52],
      fogHex: 0x527366,
      fogDensity: 0.0029,
      sunHex: 0xd9f99d,
      sunInt: 1.96,
      hemiSky: 0x6ee7b7,
      hemiGround: 0x1a261e,
      treeFoliageHex: 0x1b6339,
      treeTrunkHex: 0x291f18,
      rockHex: 0x2b3833,
      pal: {
        cityStone:  [96, 114, 104],
        roadCobble: [74, 88, 78],
        roadDirt:   [56, 46, 34],
        lowGrass:   [22, 84, 44],
        highGrass:  [40, 108, 54],
        cliffRock:  [42, 52, 48],
        peakCap:    [78, 96, 84],
        shoreSand:  [68, 62, 46]
      }
    },
    REG_05_FJORD_SUN_PASS: {
      skyZenith: [0.06, 0.18, 0.48],
      skyMid: [0.26, 0.54, 0.86],
      skyHorizon: [0.88, 0.94, 1.00],
      fogHex: 0xd4e8fa,
      fogDensity: 0.0022,
      sunHex: 0xf8fcff,
      sunInt: 2.32,
      hemiSky: 0xe0f2fe,
      hemiGround: 0x3b495e,
      treeFoliageHex: 0x14472c,
      treeTrunkHex: 0x332116,
      rockHex: 0x334155,
      archWallHex: 0xeaf2fb,
      archRoofHex: 0x172554,
      archTrimHex: 0x38bdf8,
      pal: {
        cityStone:  [168, 182, 198],
        roadCobble: [112, 126, 144],
        roadDirt:   [126, 140, 158],
        lowGrass:   [238, 246, 254],
        highGrass:  [250, 253, 255],
        cliffRock:  [36, 46, 62],
        peakCap:    [253, 254, 255],
        shoreSand:  [196, 214, 232]
      }
    },
    REG_06_TIDAL_HARBOR_REACH: {
      skyZenith: [0.06, 0.34, 0.72],
      skyMid: [0.22, 0.64, 0.86],
      skyHorizon: [0.88, 0.92, 0.78],
      fogHex: 0x9cd8d4,
      fogDensity: 0.0021,
      sunHex: 0xfff7d6,
      sunInt: 2.42,
      hemiSky: 0x99f6e4,
      hemiGround: 0x374740,
      treeFoliageHex: 0x1d7a4e,
      treeTrunkHex: 0x4d3522,
      rockHex: 0x3b5059,
      pal: {
        cityStone:  [222, 226, 220],
        roadCobble: [146, 156, 152],
        roadDirt:   [128, 112, 86],
        lowGrass:   [32, 118, 56],
        highGrass:  [54, 142, 72],
        cliffRock:  [52, 66, 74],
        peakCap:    [216, 226, 228],
        shoreSand:  [236, 202, 138]
      }
    }
  };

  function applyVividSceneMaterialGradingV242(scene) {
    var w = resolveWorld();
    var OW = root.LFGOpenWorld;
    if (!scene || !OW || !OW.REGION_SPECS) return;
    var regId = (w && w.currentRegionId) || (OW.state && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var spec = OW.REGION_SPECS[regId] || OW.REGION_SPECS.REG_01_ASHENHOLD_BASIN;

    if (w && w.zone === 'CAMP') {
      if (scene.fog && scene.fog.isFogExp2) {
        scene.fog.density = spec.fogDensity || 0.0023;
        if (scene.fog.color) scene.fog.color.setHex(spec.fogHex);
      }
      for (var i = 0; i < scene.children.length; i++) {
        var ch = scene.children[i];
        if (!ch) continue;
        if (ch.isHemisphereLight) {
          ch.intensity = 0.84; /* Prevents milky sky-grey shadow wash! */
          ch.color.setHex(spec.hemiSky);
          ch.groundColor.setHex(spec.hemiGround);
        } else if (ch.isDirectionalLight) {
          ch.intensity = spec.sunInt || 2.38;
          ch.color.setHex(spec.sunHex);
        }
      }
      var terrain = scene.getObjectByName && scene.getObjectByName('LFG_V090_OpenWorldTerrain');
      if (terrain && terrain.material) {
        terrain.material.envMapIntensity = 0.44;
        terrain.material.roughness = 0.90;
        if (terrain.material.normalScale && terrain.material.normalScale.set) {
          terrain.material.normalScale.set(1.12, 1.12);
        }
        if (terrain.material.normalMap && terrain.material.normalMap.repeat) {
          terrain.material.normalMap.repeat.set(48, 48);
        }
        if (terrain.material.roughnessMap && terrain.material.roughnessMap.repeat) {
          terrain.material.roughnessMap.repeat.set(48, 48);
        }
      }
    }
  }

  function installSixLandsRichColorGradingV242() {
    var OW = root.LFGOpenWorld;
    if (!OW || !OW.REGION_SPECS) return;

    if (!v242.paletteApplied) {
      v242.paletteApplied = true;
      Object.keys(VIVID_REGION_PALETTES_V242).forEach(function (rid) {
        var dst = OW.REGION_SPECS[rid];
        var src = VIVID_REGION_PALETTES_V242[rid];
        if (!dst || !src) return;
        Object.keys(src).forEach(function (k) {
          if (k === 'pal') {
            dst.pal = Object.assign({}, dst.pal || {}, src.pal);
          } else {
            dst[k] = src[k];
          }
        });
      });

      /* Purge cached faded splat & topographic canvases so fresh rich colors bake immediately */
      if (OW.state && OW.state.splatTexCache) {
        Object.keys(OW.state.splatTexCache).forEach(function (k) {
          var tx = OW.state.splatTexCache[k];
          if (tx && typeof tx.dispose === 'function') { try { tx.dispose(); } catch (_) {} }
          delete OW.state.splatTexCache[k];
        });
      }
      if (root.LFGVfxCompass && root.LFGVfxCompass.state && root.LFGVfxCompass.state.topoCache) {
        root.LFGVfxCompass.state.topoCache = {};
      }
      if (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state) {
        root.LFGPhase2NextGen.state.grassRegionBuilt = null;
      }
    }

    var wm = resolveWorldMgr();
    var w = resolveWorld();
    if (!v242.zoneRebuiltForPalette && wm && wm.lastWorldGroup && wm.lastScene && typeof wm.buildZone === 'function') {
      if (!w || w.zone === 'CAMP') {
        v242.zoneRebuiltForPalette = true;
        try {
          wm.buildZone(wm.lastWorldGroup, wm.lastScene, 'CAMP');
          applyVividSceneMaterialGradingV242(wm.lastScene);
        } catch (_) {}
      }
    } else if (wm && wm.lastScene) {
      applyVividSceneMaterialGradingV242(wm.lastScene);
    }
  }

  /* --------------------------------------------------------------------------
   * V242-B: ALL-4-CLASS ACTIVE-HERO (isLocal) DARK-CORED POWER VFX
   *         (Tank, Healer, Magicka DPS & Stamina DPS All Stand Out Powerfully!)
   * -------------------------------------------------------------------------- */
  var HERO_POWER_SIGNATURES_V242 = {
    ironclad_vanguard: {
      obsidianHex: 0x070b16,
      darkCoreHex: 0x1e3a8a,
      crestHex:    0xf59e0b,
      brightHex:   0xfef08a,
      elemDefault: 'SHIELD'
    },
    sanctum_cleric: {
      obsidianHex: 0x06100c,
      darkCoreHex: 0xb45309,
      secondCore:  0x065f46,
      crestHex:    0xfacc15,
      brightHex:   0x4ade80,
      elemDefault: 'HEAL'
    },
    arcane_magus: {
      obsidianHex: 0x090518,
      darkCoreHex: 0x3b0764,
      crestHex:    0x2563eb,
      brightHex:   0x38bdf8,
      elemDefault: 'LIGHTNING'
    },
    shadow_skirmisher: {
      obsidianHex: 0x050a09,
      darkCoreHex: 0x064e3b,
      crestHex:    0x10b981,
      brightHex:   0xf59e0b,
      elemDefault: 'PHYSICAL'
    }
  };

  function getActiveHeroSignatureV242(classIdHint) {
    var ss = resolveSaveStore();
    var w = resolveWorld();
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;
    var cid = classIdHint || (lh && lh.classId) || (ss && ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
    return HERO_POWER_SIGNATURES_V242[cid] || HERO_POWER_SIGNATURES_V242.ironclad_vanguard;
  }

  function spawnHeroObsidianContrastDiscV242(vfxSys, originPt, radiusM, sig, w) {
    var T = root.THREE;
    if (!T || !vfxSys || !vfxSys.rootGroup || !vfxSys.activeItems || !originPt) return;
    var ox = Number(originPt.x) || 0;
    var oz = Number(originPt.z) || 0;
    var OW = root.LFGOpenWorld;
    var gy = (OW && w && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight)
      ? OW.getWalkableSurfaceHeight(w.currentRegionId || 'REG_01_ASHENHOLD_BASIN', ox, oz)
      : 0.0;
    var rUse = Math.max(1.85, Math.min(8.5, Number(radiusM) || 3.4));

    var holder = new T.Group();
    holder.position.set(ox, gy, oz);

    /* 1. Dark Obsidian Outer Contrast Framing Ring (cuts through bright grass, sand & snow!) */
    var obsDisc = new T.Mesh(
      new T.RingGeometry(rUse * 0.14, rUse * 1.04, 28),
      new T.MeshBasicMaterial({
        color: sig.obsidianHex,
        transparent: true,
        opacity: 0.76,
        side: T.DoubleSide,
        depthWrite: false
      })
    );
    obsDisc.rotation.x = -Math.PI * 0.5;

    /* 2. Deep Saturated Class Core Fill Ring (NormalBlending so colors look rich & dark, never washed-out white!) */
    var coreRing = new T.Mesh(
      new T.RingGeometry(rUse * 0.24, rUse * 0.94, 28),
      new T.MeshBasicMaterial({
        color: sig.darkCoreHex,
        transparent: true,
        opacity: 0.72,
        side: T.DoubleSide,
        depthWrite: false
      })
    );
    coreRing.rotation.x = -Math.PI * 0.5;

    /* 3. Sharp High-Authority Outer Crest Rim */
    var crestRim = new T.Mesh(
      new T.RingGeometry(rUse * 0.88, rUse * 1.01, 28),
      new T.MeshBasicMaterial({
        color: sig.crestHex,
        transparent: true,
        opacity: 0.94,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    crestRim.rotation.x = -Math.PI * 0.5;

    /* 4. Inner Sanctum / Runic Cross-Crest */
    var innerRim = new T.Mesh(
      new T.RingGeometry(rUse * 0.42, rUse * 0.50, 24),
      new T.MeshBasicMaterial({
        color: sig.brightHex,
        transparent: true,
        opacity: 0.88,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    innerRim.rotation.x = -Math.PI * 0.5;

    holder.add(obsDisc, coreRing, crestRim, innerRim);
    if (w && w.zone === 'CAMP') {
      drapeHorizontalMeshOverTerrainExact(holder, w, ox, oz, 0.17);
    } else {
      holder.position.y = 0.065;
    }
    holder.traverse(function (n) {
      if (n && n.isMesh && n.material) {
        n.material.polygonOffset = true;
        n.material.polygonOffsetFactor = -4;
        n.material.polygonOffsetUnits = -4;
        n.renderOrder = 15;
      }
    });

    vfxSys.rootGroup.add(holder);
    vfxSys.activeItems.push({
      kind: 'POP_SPRITE',
      obj: holder,
      life: 0.56,
      maxLife: 0.56,
      startSc: 0.72,
      endSc: 1.14,
      baseOp: 0.82,
      riseY: 0
    });
  }

  function installFourClassHeroPowerVfxV242() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    /* Stamp active local-hero vs AI companion cast ownership on CombatWorld */
    if (CWP && !CWP.__v242HeroVfxOwnershipHooked) {
      CWP.__v242HeroVfxOwnershipHooked = true;

      if (typeof CWP.castSkill === 'function') {
        var prevCastVfx = CWP.castSkill;
        CWP.castSkill = function (heroArg, skillId, opts) {
          var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
          var isLoc = !!(h && h.isLocal);
          v242.__curVfxIsLocal = isLoc;
          v242.__curVfxClassId = (h && h.classId) || '';
          if (isLoc) {
            v242.localCastUntilMs = Date.now() + 340;
            v242.localCastClassId = v242.__curVfxClassId;
          }
          try {
            return prevCastVfx.apply(this, arguments);
          } finally {
            v242.__curVfxIsLocal = undefined;
          }
        };
      }

      if (typeof CWP.performPrimaryAction === 'function') {
        var prevPrimVfx = CWP.performPrimaryAction;
        CWP.performPrimaryAction = function (heroArg, isAuto) {
          var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
          var isLoc = !!(h && h.isLocal);
          v242.__curVfxIsLocal = isLoc;
          v242.__curVfxClassId = (h && h.classId) || '';
          if (isLoc) {
            v242.localCastUntilMs = Date.now() + 140;
            v242.localCastClassId = v242.__curVfxClassId;
          }
          try {
            return prevPrimVfx.apply(this, arguments);
          } finally {
            v242.__curVfxIsLocal = undefined;
          }
        };
      }
    }

    var WorldMod = root.LFGWorld;
    if (!WorldMod || !WorldMod.PixelSkillVfxSystem || WorldMod.PixelSkillVfxSystem.prototype.__v242PowerVfxPatched) return;
    var VP = WorldMod.PixelSkillVfxSystem.prototype;
    VP.__v242PowerVfxPatched = true;

    var prevSpawnSkill = VP.spawnSkillEvent;
    VP.spawnSkillEvent = function (ev) {
      if (!ev) return;
      var w = resolveWorld();
      var lh = w && w.getLocalHero ? w.getLocalHero() : null;

      /* Determine accurately if THIS ability came from the player's hero (all 4 classes) vs AI teammate */
      var isLocalCast = false;
      if (typeof ev.ownerIsLocal === 'boolean') {
        isLocalCast = ev.ownerIsLocal;
      } else if (ev.casterId && lh) {
        isLocalCast = (ev.casterId === lh.id);
      } else if (typeof v242.__curVfxIsLocal === 'boolean') {
        isLocalCast = v242.__curVfxIsLocal;
      } else if (lh && ev.origin && Number.isFinite(ev.origin.x) && Number.isFinite(ev.origin.z)) {
        var dLh = Math.hypot(ev.origin.x - (lh.x || 0), ev.origin.z - (lh.z || 0));
        isLocalCast = (dLh < 0.85) || (Date.now() <= v242.localCastUntilMs && dLh < 2.2);
      } else {
        isLocalCast = (Date.now() <= v242.localCastUntilMs);
      }

      var patchedEv = Object.assign({}, ev, { ownerIsLocal: isLocalCast });

      if (!isLocalCast) {
        /* Teammates stay clean and readable at muted 36% support intensity */
        patchedEv.opScale = 0.36;
        if (patchedEv.radius) patchedEv.radius = Number(patchedEv.radius) * 0.90;
        return prevSpawnSkill.call(this, patchedEv);
      }

      /* ACTIVE PLAYER HERO POWER PASS (Tank, Healer, Magicka DPS, Stamina DPS): */
      var heroCid = ev.casterClassId || v242.__curVfxClassId || (lh && lh.classId) || v242.localCastClassId;
      var sig = getActiveHeroSignatureV242(heroCid);
      patchedEv.opScale = 1.0;
      patchedEv.radius = Math.max(2.6, (Number(patchedEv.radius) || 3.2) * 1.32);
      /* Override washed-out pale colors with rich saturated class crest hues (keeping Tank non-red!) */
      if (!patchedEv.colorHex || heroCid === 'sanctum_cleric' || heroCid === 'ironclad_vanguard') {
        patchedEv.colorHex = sig.crestHex;
      }

      var g = String(patchedEv.grammar || 'RANGED_BLAST');
      var groundAnchor = (g === 'TARGET_ZONE' || g === 'HEAL_TETHER')
        ? (patchedEv.target || patchedEv.origin)
        : (patchedEv.origin || patchedEv.target);

      if (groundAnchor && (g === 'SELF_RADIAL' || g === 'SELF_RADIAL_SHIELD' || g === 'CONE_WAVE' || g === 'DIRECTIONAL_CONE' || g === 'TARGET_ZONE' || g === 'HEAL_TETHER')) {
        var discR = (g === 'HEAL_TETHER') ? 1.95 : (g === 'CONE_WAVE' || g === 'DIRECTIONAL_CONE' ? 2.65 : patchedEv.radius * 0.88);
        spawnHeroObsidianContrastDiscV242(this, groundAnchor, discR, sig, w);
      }

      var preCount = this.activeItems ? this.activeItems.length : 0;
      var out = prevSpawnSkill.call(this, patchedEv);

      /* Boost newly spawned local-player 3D projectiles, cones, beams & bursts by 1.34x + elevated terrain clearance */
      if (this.activeItems && this.activeItems.length > preCount) {
        for (var i = preCount; i < this.activeItems.length; i++) {
          var item = this.activeItems[i];
          if (!item || !item.obj) continue;
          if (item.kind === 'PROJECTILE') {
            item.obj.scale.multiplyScalar(1.36);
            /* Add dark-core contrast aura sprite inside player projectile so bolts pop against bright skies/grass */
            var T = root.THREE;
            if (T && this.atlas) {
              var darkShell = new T.Mesh(
                new T.SphereGeometry(0.33, 10, 8),
                new T.MeshBasicMaterial({ color: sig.darkCoreHex, transparent: true, opacity: 0.72, depthWrite: false })
              );
              item.obj.add(darkShell);
            }
          } else if (item.kind === 'CONE_WAVE' || item.kind === 'RADIAL_ORBIT' || item.kind === 'FADE_GROUP') {
            item.obj.scale.multiplyScalar(1.24);
            if (w && w.zone === 'CAMP') {
              var ax = (patchedEv.origin && Number.isFinite(patchedEv.origin.x)) ? patchedEv.origin.x : (item.obj.position.x || 0);
              var az = (patchedEv.origin && Number.isFinite(patchedEv.origin.z)) ? patchedEv.origin.z : (item.obj.position.z || 0);
              drapeHorizontalMeshOverTerrainExact(item.obj, w, ax, az, 0.20);
            }
          } else if (item.kind === 'HEAL_ARC') {
            if (item.obj && item.obj.material && item.obj.material.color) {
              item.obj.material.color.setHex(sig.crestHex);
              item.obj.material.opacity = 0.96;
            }
            if (item.ring && item.ring.scale) {
              item.ring.scale.multiplyScalar(1.35);
            }
          }
        }
      }

      /* Extra punchy target impact burst on local hero ranged/melee hits */
      if (patchedEv.target && (g === 'RANGED_BLAST' || g === 'PROJECTILE_BOLT' || g === 'MELEE_ARC')) {
        try {
          this.spawnTargetPixelBurst(patchedEv.target, patchedEv.element || sig.elemDefault, sig.darkCoreHex, 0.95, 1.32);
        } catch (_) {}
      }
      return out;
    };

    /* Upgrade persistent player Ground Zones (Sanctuary Domes, Elemental Wards, Groves) with Dark Obsidian Contrast Rim */
    var prevGz = WorldMod.createGroundZoneMesh;
    if (typeof prevGz === 'function' && !WorldMod.__v242PowerGzWrapped) {
      WorldMod.__v242PowerGzWrapped = true;
      WorldMod.createGroundZoneMesh = function (THREE_arg, zn, atlasArg) {
        var grp = prevGz.apply(this, arguments);
        var T = THREE_arg || root.THREE;
        var w = resolveWorld();
        var lh = w && w.getLocalHero ? w.getLocalHero() : null;
        var isEnemyZone = !!(zn && (zn.isEnemy || zn.hostile || zn.team === 'ENEMY'));
        var isLocalZone = !isEnemyZone && !!(zn && (!zn.ownerId || !lh || zn.ownerId === lh.id));
        if (grp && T && isLocalZone) {
          var sig = getActiveHeroSignatureV242(lh && lh.classId);
          var zr = Math.max(2.2, Number(zn.radius) || 3.8);
          var darkBase = new T.Mesh(
            new T.RingGeometry(0.15, zr * 1.03, 32),
            new T.MeshBasicMaterial({ color: sig.obsidianHex, transparent: true, opacity: 0.62, side: T.DoubleSide, depthWrite: false })
          );
          darkBase.rotation.x = -Math.PI * 0.5;
          var richBand = new T.Mesh(
            new T.RingGeometry(zr * 0.78, zr * 0.99, 32),
            new T.MeshBasicMaterial({ color: sig.darkCoreHex, transparent: true, opacity: 0.74, side: T.DoubleSide, depthWrite: false })
          );
          richBand.rotation.x = -Math.PI * 0.5;
          grp.add(darkBase, richBand);
          if (w && w.zone === 'CAMP') {
            drapeHorizontalMeshOverTerrainExact(grp, w, zn.x || 0, zn.z || 0, 0.19);
          }
        }
        return grp;
      };
    }
  }

  /* --------------------------------------------------------------------------
   * V242-C: TOP-LEFT GOLDEN HERO HEADER PRIORITY, DUPLICATE BOTTOM REMOVAL,
   *         CONTEXT-AWARE BOTTOM-CENTER TOAST/POSTURE STACK & SVG DEBUFF EMBLEMS
   * -------------------------------------------------------------------------- */
  var STATUS_SVG_EMBLEMS_V242 = {
    TAUNTED: {
      col: '#fca5a5', bg: 'rgba(153,27,27,0.95)', bdr: '#f87171',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7 1L2 3v3.8c0 3.1 2.1 5.5 5 6.4 2.9-.9 5-3.3 5-6.4V3L7 1z"/></svg>'
    },
    EXPOSED: {
      col: '#fde047', bg: 'rgba(120,53,15,0.96)', bdr: '#facc15',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><polygon points="7,0.8 9,5 13.2,7 9,9 7,13.2 5,9 0.8,7 5,5"/></svg>'
    },
    BURNING: {
      col: '#fdba74', bg: 'rgba(124,45,18,0.94)', bdr: '#f97316',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7.4 1.2C9.8 4 11 6.4 9.8 9.4 9 11.4 7.4 12.6 5.6 12.4 3.6 12.1 2.4 10.2 3 8c.4-1.4 1.5-2.3 2-3.5.7 1 .9 1.7 1.5 2-.3-1.8.1-3.6.9-5.3z"/></svg>'
    },
    BLEED: {
      col: '#fda4af', bg: 'rgba(136,19,55,0.94)', bdr: '#fb7185',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7 1.4C7 1.4 2.8 6.2 2.8 9a4.2 4.2 0 0 0 8.4 0C11.2 6.2 7 1.4 7 1.4z"/></svg>'
    },
    VENOM: {
      col: '#86efac', bg: 'rgba(6,78,59,0.94)', bdr: '#34d399',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><circle cx="7" cy="6" r="4.4"/><rect x="5" y="9.4" width="4" height="2.6" rx="0.8"/></svg>'
    },
    SHOCKED: {
      col: '#7dd3fc', bg: 'rgba(12,74,110,0.94)', bdr: '#38bdf8',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><polygon points="8.4,1 3.2,7.6 6.8,7.6 5.4,13 10.8,6.2 7.2,6.2"/></svg>'
    },
    ARMOR_BROKEN: {
      col: '#cbd5e1', bg: 'rgba(30,41,59,0.95)', bdr: '#94a3b8',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 1.5L2.4 3.4v3.4c0 2.9 2 5.1 4.6 5.9 2.6-.8 4.6-3 4.6-5.9V3.4L7 1.5z"/><path d="M4.5 3.5l4.8 7"/></svg>'
    },
    WEAKENED: {
      col: '#d8b4fe', bg: 'rgba(76,29,149,0.94)', bdr: '#c084fc',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 2v10M3.5 8.5L7 12l3.5-3.5"/></svg>'
    },
    ROOTED: {
      col: '#fde68a', bg: 'rgba(69,26,3,0.94)', bdr: '#d97706',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="7" cy="7" r="4.8"/><path d="M3 7h8"/></svg>'
    }
  };

  function renderCompactSvgEnemyStatusesV242(entity) {
    if (!entity) return '';
    var HC = root.LFGHudCombat10B;
    var pills = [];
    var tauntRem = (HC && typeof HC.getEnemyTauntRemainingSec === 'function') ? HC.getEnemyTauntRemainingSec(entity) : 0;
    if (tauntRem > 0) {
      var ts = Math.max(1, Math.ceil(tauntRem));
      var emT = STATUS_SVG_EMBLEMS_V242.TAUNTED;
      pills.push('<span class="v242-st-emblem" title="Taunted (' + ts + 's)" style="background:' + emT.bg + ';border-color:' + (tauntRem < 1.8 ? '#fde047' : emT.bdr) + ';color:' + emT.col + ';">' + emT.svg + '<span>' + ts + 's</span></span>');
    }
    if ((entity.__v100ExposedTimer || 0) > 0 || (entity.toppledTimer || 0) > 0) {
      var emE = STATUS_SVG_EMBLEMS_V242.EXPOSED;
      var exS = Math.max(1, Math.ceil(Math.max(Number(entity.__v100ExposedTimer) || 0, Number(entity.toppledTimer) || 0)));
      pills.push('<span class="v242-st-emblem" title="Posture Broken (+35% DMG)" style="background:' + emE.bg + ';border-color:' + emE.bdr + ';color:' + emE.col + ';">' + emE.svg + '<span>' + exS + 's</span></span>');
    }
    var st = entity.statuses || entity.abnormalStatuses;
    if (st && typeof st === 'object') {
      var keys = Array.isArray(st) ? st.map(function (x) { return x && (x.code || x.id || x); }) : Object.keys(st);
      for (var i = 0; i < keys.length && pills.length < 5; i++) {
        var rawK = keys[i];
        var k = String(rawK || '').toUpperCase();
        if (!k || k === 'TAUNTED' || k === 'BOSS_TOPPLED') continue;
        if (k === 'SUNDER' || k === 'SUNDERED') k = 'ARMOR_BROKEN';
        if (k === 'BURN') k = 'BURNING';
        if (k === 'SHOCK') k = 'SHOCKED';
        if (k === 'POISON') k = 'VENOM';
        var val = Array.isArray(st) ? null : st[rawK];
        if (val && typeof val === 'object' && val.remaining !== undefined && val.remaining <= 0) continue;
        var spec = STATUS_SVG_EMBLEMS_V242[k] || STATUS_SVG_EMBLEMS_V242.WEAKENED;
        var stacks = (val && Number(val.stacks) > 1) ? ('x' + Math.min(9, Math.floor(Number(val.stacks)))) : '';
        pills.push('<span class="v242-st-emblem" title="' + esc(k) + '" style="background:' + spec.bg + ';border-color:' + spec.bdr + ';color:' + spec.col + ';">' + spec.svg + (stacks ? ('<span>' + stacks + '</span>') : '') + '</span>');
      }
    }
    return pills.join('');
  }

  function condenseCombatNotificationTextV242(rawMsg) {
    var s = String(rawMsg === undefined || rawMsg === null ? '' : rawMsg).trim();
    if (!s) return '';
    /* Condense verbose Posture Break banners so they never repeat the boss name right above the boss bar! */
    if (/\[POSTURE BREAK\]|TOPPLED to one knee/i.test(s)) {
      var durM = s.match(/(\d+(?:\.\d+)?)s/);
      var pctM = s.match(/\+(\d+)%/);
      var durTxt = durM ? (durM[1] + 's') : '5.5s';
      var pctTxt = pctM ? ('+' + pctM[1] + '% Party DMG') : '+35% Party DMG';
      return 'POSTURE BREAK! (' + pctTxt + ' -- ' + durTxt + ')';
    }
    s = s.replace(/\bBEAT\s+99\s*\/\s*8\b/gi, 'VICTORY! (8/8)');
    return s;
  }

  function injectHudAndNotificationStylesV242() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v242-hud-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v242-hud-styles';
    st.textContent = [
      /* 1. Top-Left Golden Hero Level & Gold Box Locked on TOP + Zero Overlap with Chronicle & Loot Log */
      'html body #party-frames-wrap, html body.v086-boss-hud-up #party-frames-wrap,',
      'html body.v100-boss-active #party-frames-wrap, html body.desktop-mmo-hud #party-frames-wrap {',
      '  top: calc(6px + env(safe-area-inset-top, 0px)) !important;',
      '  left: max(6px, env(safe-area-inset-left, 6px)) !important;',
      '  width: min(168px, 23.5vw) !important;',
      '}',
      '#v240-hero-rank-banner {',
      '  order: -10 !important; width: 100% !important; box-sizing: border-box !important;',
      '  background: linear-gradient(135deg, #6b2c06 0%, #3b1704 100%) !important;',
      '  border: 1.5px solid #f59e0b !important; color: #fde047 !important;',
      '  padding: 4px 7px !important; margin-bottom: 4px !important; border-radius: 7px !important;',
      '  box-shadow: 0 3px 10px rgba(0,0,0,0.92), inset 0 1px 0 rgba(254,240,138,0.28) !important;',
      '}',
      'html body #v100-loot-ticker, html body:not(.desktop-mmo-hud) #v100-loot-ticker, html body.desktop-mmo-hud #v100-loot-ticker {',
      '  top: calc(6px + env(safe-area-inset-top, 0px)) !important;',
      '  left: calc(max(6px, env(safe-area-inset-left, 6px)) + min(168px, 23.5vw) + 10px) !important;',
      '  width: clamp(114px, calc(50vw - min(15vw, 156px) - max(6px, env(safe-area-inset-left, 6px)) - min(168px, 23.5vw) - 20px), 214px) !important;',
      '}',

      /* 2. Permanently Remove Duplicate Bottom-Center Class/Level & Gold Row Above Vitals */
      'html body #player-lv-label, html body #gold-readout,',
      'html body #player-vitals-card .v100-eso-top-meta,',
      'html body #player-vitals-card .v242-hide-dup-lv-row {',
      '  display: none !important; height: 0 !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important;',
      '}',

      /* 3. Wider Quest Objective Pill So Instructions Never Truncate at "S..." */
      'html body #focused-quest-pill {',
      '  max-width: min(54vw, 480px) !important; padding: 3px 12px !important;',
      '}',

      /* 4. Context-Aware Bottom-Center Notification & Posture-Break Slot (Above Vitals OOC, Above Target Strip in Combat, Front-Most Over Open Menus!) */
      'html body #combat-toast, html body #hud-root #combat-toast {',
      '  position: fixed !important; top: auto !important;',
      '  bottom: calc(54px + env(safe-area-inset-bottom, 0px)) !important;',
      '  left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
      '  z-index: 10095 !important; pointer-events: none !important;',
      '  background: linear-gradient(180deg, rgba(28, 18, 10, 0.97), rgba(12, 10, 22, 0.99)) !important;',
      '  border: 1.5px solid #f59e0b !important; border-radius: 9px !important;',
      '  color: #fef3c7 !important; font-size: 11px !important; font-weight: 900 !important;',
      '  padding: 5px 13px !important; max-width: min(440px, 84vw) !important; text-align: center !important;',
      '  box-shadow: 0 8px 24px rgba(0,0,0,0.95), 0 0 12px rgba(245,158,11,0.36) !important;',
      '  transition: bottom 0.14s ease !important;',
      '}',
      'html body.v242-enemy-strip-up #combat-toast, html body.v242-enemy-strip-up #hud-root #combat-toast {',
      '  bottom: calc(82px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.desktop-mmo-hud #combat-toast, html body.desktop-mmo-hud #hud-root #combat-toast {',
      '  bottom: calc(124px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.desktop-mmo-hud.v242-enemy-strip-up #combat-toast, html body.desktop-mmo-hud.v242-enemy-strip-up #hud-root #combat-toast {',
      '  bottom: calc(152px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',

      /* 5. Compact Enemy Debuff Emblem Chips + Emerald-Green [Equipped] Gear Buttons */
      '.v242-st-emblem {',
      '  display: inline-flex; align-items: center; gap: 2px; height: 14px; padding: 0 3.5px;',
      '  border-radius: 4px; border: 1px solid currentColor; font-size: 8.2px; font-weight: 900;',
      '  line-height: 1; box-shadow: 0 1px 3px rgba(0,0,0,0.85);',
      '}',
      '.v242-equipped-green-pill {',
      '  display: inline-flex !important; align-items: center !important; gap: 3px !important;',
      '  background: linear-gradient(135deg, #065f46, #059669) !important;',
      '  border: 1.5px solid #4ade80 !important; color: #ecfdf5 !important;',
      '  border-radius: 6px !important; padding: 3px 8px !important; font-size: 9.2px !important;',
      '  font-weight: 900 !important; box-shadow: 0 0 8px rgba(74,222,128,0.35) !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function syncHudHierarchyAndBottomToastV242() {
    if (typeof document === 'undefined') return;
    injectHudAndNotificationStylesV242();

    /* 1. Hide any parent row inside #player-vitals-card that holds #player-lv-label / #gold-readout */
    var lvLbl = document.getElementById('player-lv-label');
    if (lvLbl && lvLbl.parentElement && lvLbl.parentElement.id !== 'player-vitals-card') {
      lvLbl.parentElement.classList.add('v242-hide-dup-lv-row');
    }

    /* 2. Ensure #combat-toast lives directly on document.body so #hud-root stacking contexts NEVER tuck it behind #gear-drawer! */
    var toast = document.getElementById('combat-toast');
    if (toast) {
      if (toast.parentElement !== document.body && document.body) {
        document.body.appendChild(toast);
      }
      if (!toast.__v242CondenseHooked) {
        toast.__v242CondenseHooked = true;
        var curDesc = Object.getOwnPropertyDescriptor(toast, 'textContent') ||
                      Object.getOwnPropertyDescriptor(Node.prototype, 'textContent');
        if (curDesc && curDesc.get && curDesc.set) {
          Object.defineProperty(toast, 'textContent', {
            configurable: true,
            get: function () { return curDesc.get.call(this); },
            set: function (val) {
              var clean = condenseCombatNotificationTextV242(val);
              curDesc.set.call(this, clean);
              if (v240.toastTimer) {
                clearTimeout(v240.toastTimer);
                v240.toastTimer = null;
              }
              if (clean) {
                var self = this;
                v240.toastTimer = setTimeout(function () {
                  self.style.display = 'none';
                  self.classList.remove('active');
                }, 3400);
              }
            }
          });
        }
      }
    }

    /* 3. Toggle body.v242-enemy-strip-up & render compact SVG status emblems on active locked target */
    var strip = document.getElementById('v100-compact-enemy-strip');
    var stripActive = !!(strip && strip.classList.contains('active') && !isStartMenuOpen());
    if (document.body) {
      document.body.classList.toggle('v242-enemy-strip-up', stripActive);
    }
    if (stripActive) {
      var w = resolveWorld();
      var HC = root.LFGHudCombat10B;
      var lh = w && w.getLocalHero ? w.getLocalHero() : null;
      var tgt = (HC && typeof HC.resolveUntilDeathLockedEnemy === 'function' && lh)
        ? HC.resolveUntilDeathLockedEnemy(w, lh)
        : null;
      var stEl = document.getElementById('v100-ces-statuses');
      if (tgt && stEl) {
        var svgHtml = renderCompactSvgEnemyStatusesV242(tgt);
        if (stEl.innerHTML !== svgHtml) stEl.innerHTML = svgHtml;
      }
    }

    /* 4. Scrub any BEAT 99/8 sentinel text on #compass-track-inner */
    var cmpIn = document.getElementById('compass-track-inner');
    if (cmpIn && /BEAT\s+(?:99|[9]\d|\d{2,})\s*\/\s*8/i.test(cmpIn.textContent || '')) {
      cmpIn.textContent = String(cmpIn.textContent).replace(/BEAT\s+\d+\s*\/\s*8/gi, 'VICTORY! (8/8 CLEARED)');
    }
  }

  /* --------------------------------------------------------------------------
   * V242-D: AUTHORITATIVE GEAR & 2/2 WEAPON RELIC EQUIP, GREEN [EQUIPPED] STATE,
   *         EQUIPPED-ROW INSPECT FIX, SLOT-NAME SCRUB & ANTI-TELEPORT GUARD
   * -------------------------------------------------------------------------- */
  function scrubDuplicateSlotLabelsV242(rawTitle) {
    if (!rawTitle) return '';
    var s = String(rawTitle);
    /* Strip leading [SHOES] / [HEAD] / [WEAPON] and trailing (SHOES) / (HEAD) / (WEAPON) */
    s = s.replace(/^\s*\[(?:WEAPON|HEAD|SHOULDERS|CHEST|BREECHES|SHOES|ARMOR)\]\s*/gi, '');
    s = s.replace(/\s*\((?:WEAPON|HEAD|SHOULDERS|CHEST|BREECHES|SHOES)\)\s*$/gi, '');
    s = s.replace(/\s*--\s*/g, ' - ');
    return s.replace(/\s{2,}/g, ' ').trim();
  }

  function snapshotPartyWorldPositionsV242(w) {
    if (!w) return null;
    var snap = {
      zone: w.zone,
      regionId: w.currentRegionId,
      inCombat: w.inCombat,
      members: {}
    };
    if (Array.isArray(w.party)) {
      for (var i = 0; i < w.party.length; i++) {
        var m = w.party[i];
        if (!m) continue;
        var key = m.isLocal ? 'LOCAL' : (m.classId || m.id || ('idx_' + i));
        snap.members[key] = {
          x: m.x, z: m.z,
          prevX: m.prevX, prevZ: m.prevZ,
          renderX: m._renderX, renderZ: m._renderZ,
          yaw: m.yaw, prevYaw: m.prevYaw,
          mountId: m.activeMountId,
          hpPct: (m.maxHp > 0) ? Math.min(1, Math.max(0.15, (m.hp || m.maxHp) / m.maxHp)) : 1
        };
      }
    }
    return snap;
  }

  function restorePartyWorldPositionsV242(w, snap) {
    if (!w || !snap) return;
    if (snap.zone) w.zone = snap.zone;
    if (snap.regionId) w.currentRegionId = snap.regionId;
    if (Array.isArray(w.party)) {
      for (var i = 0; i < w.party.length; i++) {
        var m = w.party[i];
        if (!m) continue;
        var key = m.isLocal ? 'LOCAL' : (m.classId || m.id || ('idx_' + i));
        var rec = snap.members[key];
        if (rec && Number.isFinite(rec.x) && Number.isFinite(rec.z)) {
          m.x = rec.x; m.z = rec.z;
          m.prevX = Number.isFinite(rec.prevX) ? rec.prevX : rec.x;
          m.prevZ = Number.isFinite(rec.prevZ) ? rec.prevZ : rec.z;
          m._renderX = Number.isFinite(rec.renderX) ? rec.renderX : rec.x;
          m._renderZ = Number.isFinite(rec.renderZ) ? rec.renderZ : rec.z;
          if (Number.isFinite(rec.yaw)) { m.yaw = rec.yaw; m.prevYaw = rec.yaw; }
          if (m.isLocal && rec.mountId) m.activeMountId = rec.mountId;
          if (m.maxHp > 0 && rec.hpPct) m.hp = Math.max(1, Math.round(m.maxHp * rec.hpPct));
        }
      }
    }
    var ss = w.saveStore || resolveSaveStore();
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (ss && ss.profile && ss.profile.liveWorldState && lh && w.zone === 'CAMP') {
      ss.profile.liveWorldState.x = lh.x;
      ss.profile.liveWorldState.z = lh.z;
      ss.profile.liveWorldState.regionId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    }
  }

  function authoritativeEquipBagItemV242(ss, w, itemId) {
    if (!ss || !ss.profile || !itemId) return { ok: false, reason: 'Item unavailable.' };
    if (w && w.inCombat) return { ok: false, reason: 'Finish active combat before swapping gear!' };

    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var bag = Array.isArray(p.inventory) ? p.inventory : (p.inventory = []);
    var idx = -1;
    for (var i = 0; i < bag.length; i++) {
      if (bag[i] && (bag[i].itemId === itemId || bag[i].id === itemId)) {
        idx = i;
        break;
      }
    }
    if (idx < 0) {
      /* Check if already equipped! */
      var curW = p.equippedWeapons && p.equippedWeapons[cid];
      if (curW && (curW.itemId === itemId || curW.id === itemId)) {
        return { ok: true, alreadyEquipped: true, item: curW };
      }
      var curA = (p.equippedArmor && p.equippedArmor[cid]) || {};
      var aSlots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
      for (var s = 0; s < aSlots.length; s++) {
        var eqIt = curA[aSlots[s]];
        if (eqIt && (eqIt.itemId === itemId || eqIt.id === itemId)) {
          return { ok: true, alreadyEquipped: true, item: eqIt };
        }
      }
      return { ok: false, reason: 'Item not found in Carry Bag.' };
    }

    var cand = bag[idx];
    var GS52 = root.LFGGearSets52;
    if (GS52 && typeof GS52.isItemForHeroClass === 'function' && !GS52.isItemForHeroClass(cand, cid)) {
      return { ok: false, reason: 'That relic belongs to another hero class.' };
    }
    var reqC = cand.requiredClassId || cand.classId || '';
    if (reqC && reqC !== cid) {
      return { ok: false, reason: 'That relic belongs to another hero class.' };
    }

    var wid = String(cand.weaponId || cand.weaponArchetypeId || '');
    var isWpn = !!(wid && wid !== 'bare_fists') || cand.kind === 'WEAPON' || String(cand.slot || '').toUpperCase() === 'WEAPON';
    if (isWpn) {
      var Eng = root.LFGEngine;
      var cls = Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get ? Eng.CLASS_MAP.get(cid) : null;
      var allowed = (cls && (cls.allowedWeaponTypes || cls.allowedWeapons)) || null;
      if (Array.isArray(allowed) && allowed.length > 0 && wid && allowed.indexOf(wid) === -1) {
        return { ok: false, reason: 'Weapon type is not compatible with your active class.' };
      }
    }

    /* Splice candidate out of Carry Bag and equip authoritatively */
    var picked = bag.splice(idx, 1)[0];
    picked.name = scrubDuplicateSlotLabelsV242(picked.itemName || picked.name || 'Relic');
    picked.itemName = picked.name;

    if (isWpn) {
      picked.slot = 'WEAPON';
      picked.kind = 'WEAPON';
      picked.weaponId = wid || picked.weaponId;
      picked.weaponArchetypeId = picked.weaponId;
      if (!p.equippedWeapons || typeof p.equippedWeapons !== 'object') p.equippedWeapons = {};
      if (!p.equippedWeaponByClass || typeof p.equippedWeaponByClass !== 'object') p.equippedWeaponByClass = {};

      var prevW = p.equippedWeapons[cid];
      /* CRITICAL V242 FIX: Update BOTH equippedWeapons[cid] AND equippedWeaponByClass[cid]
       * so lfg_qa_grind_fix_v091.js NEVER reverts equippedWeapons back to Vane's q_wpn_ staff! */
      p.equippedWeapons[cid] = picked;
      p.equippedWeaponByClass[cid] = picked;

      if (prevW && !prevW.isRagtag && !prevW.isStarterRagtag && !prevW.isBareFistsPlaceholder &&
          prevW.rarity !== 'RAGTAG_WORN' && prevW.weaponId !== 'bare_fists' &&
          (prevW.itemId || prevW.id) !== (picked.itemId || picked.id)) {
        bag.push(prevW);
      }
    } else {
      var sl = String(picked.slot || 'CHEST').toUpperCase();
      if (['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'].indexOf(sl) === -1) sl = 'CHEST';
      picked.slot = sl;
      picked.kind = 'ARMOR';
      if (!p.equippedArmor || typeof p.equippedArmor !== 'object') p.equippedArmor = {};
      if (!p.equippedArmor[cid] || typeof p.equippedArmor[cid] !== 'object') p.equippedArmor[cid] = {};
      var prevA = p.equippedArmor[cid][sl];
      p.equippedArmor[cid][sl] = picked;
      if (prevA && !prevA.isRagtag && !prevA.isStarterRagtag && prevA.rarity !== 'RAGTAG_WORN' &&
          (prevA.itemId || prevA.id) !== (picked.itemId || picked.id)) {
        bag.push(prevA);
      }
    }

    /* Rebuild hero stats & 3D weapon rig WITHOUT resetting open-world/dungeon coordinates! */
    var posSnap = snapshotPartyWorldPositionsV242(w);
    try { ss.save(); } catch (_) {}
    if (w) {
      var lh0 = w.getLocalHero ? w.getLocalHero() : null;
      if (lh0 && isWpn) {
        lh0.weaponId = picked.weaponId;
        lh0.weaponRarity = picked.rarity || 'RARE_BLUE';
        lh0.weaponItem = picked;
      }
      if (typeof w.rebuildLocalStatsAfterLoot === 'function') {
        try { w.rebuildLocalStatsAfterLoot(true); } catch (_) {}
      }
      if (typeof w.rebuildPartyFromProfile === 'function') {
        try { w.rebuildPartyFromProfile(); } catch (_) {}
      }
      restorePartyWorldPositionsV242(w, posSnap);
      var lh1 = w.getLocalHero ? w.getLocalHero() : null;
      if (lh1 && isWpn) {
        lh1.weaponId = picked.weaponId;
        lh1.weaponRarity = picked.rarity || 'RARE_BLUE';
        lh1.weaponItem = picked;
      }
    }

    return { ok: true, item: picked, slot: isWpn ? 'WEAPON' : picked.slot };
  }

  function polishGearDrawerDomV242() {
    if (typeof document === 'undefined') return;
    var gd = document.getElementById('gear-drawer');
    if (!gd || !gd.classList.contains('open')) return;
    var ss = resolveSaveStore();
    if (!ss || !ss.profile) return;

    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
    var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var GS52 = root.LFGGearSets52;

    /* 1. Stamp exact slot keys & clean triple [SLOT]/(SLOT) names on #gd-equipped-slots + Green [Equipped] pills */
    var eqContainer = document.getElementById('gd-equipped-slots');
    var slotOrder = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
    if (eqContainer && eqContainer.children) {
      for (var i = 0; i < eqContainer.children.length; i++) {
        var row = eqContainer.children[i];
        if (!row) continue;
        var slotKey = slotOrder[i] || '';
        var rowTxt = String(row.textContent || '');
        if (!slotKey) {
          for (var sk = 0; sk < slotOrder.length; sk++) {
            if (rowTxt.indexOf(slotOrder[sk]) >= 0) { slotKey = slotOrder[sk]; break; }
          }
        }
        if (!slotKey) continue;
        var eqItem = (slotKey === 'WEAPON') ? eqW : eqA[slotKey];
        var realId = (eqItem && (eqItem.itemId || eqItem.id)) || slotKey;

        row.setAttribute('data-v242eqslot', slotKey);
        row.setAttribute('data-inspectid', realId);
        row.style.cursor = 'pointer';

        /* Scrub [SHOES] ... (SHOES) triple slot repetition */
        var strongs = row.querySelectorAll('strong');
        for (var si = 0; si < strongs.length; si++) {
          var stg = strongs[si];
          var rawT = stg.textContent || '';
          var cleanT = scrubDuplicateSlotLabelsV242(rawT);
          if (eqItem && !eqItem.isBareFistsPlaceholder && !eqItem.isRagtag && eqItem.rarity !== 'RAGTAG_WORN') {
            var authNm = scrubDuplicateSlotLabelsV242(eqItem.itemName || eqItem.name || cleanT);
            if (authNm && stg.textContent !== authNm) stg.textContent = authNm;
          } else if (cleanT && cleanT !== rawT) {
            stg.textContent = cleanT;
          }
        }

        /* Upgrade Inspect / status button on active real equipped relics with Emerald-Green [Equipped] indicator */
        var isRealWorn = !!(eqItem && !eqItem.isBareFistsPlaceholder && !eqItem.isRagtag && eqItem.rarity !== 'RAGTAG_WORN' && eqItem.weaponId !== 'bare_fists');
        var btns = row.querySelectorAll('button');
        for (var bi = 0; bi < btns.length; bi++) {
          var b = btns[bi];
          var bt = String(b.textContent || '').trim();
          if (/^Inspect$/i.test(bt) || /^Equipped$/i.test(bt) || bt.indexOf('Equipped') >= 0) {
            b.setAttribute('data-v242eqslot', slotKey);
            if (isRealWorn) {
              var isSelNow = !!(GS52 && GS52.state && !GS52.state.inspectorClosed &&
                (GS52.state.lastInspectedItemId === realId || GS52.state.lastInspectedItemId === slotKey));
              b.className = 'btn v242-equipped-green-pill';
              var wantBtnTxt = isSelNow ? '\u2713 Inspecting' : '\u2713 Equipped';
              if (b.textContent !== wantBtnTxt) b.textContent = wantBtnTxt;
            }
          }
        }
      }
    }

    /* 2. Clean duplicate [SLOT]/(SLOT) strings inside Carry Bag rows */
    var bagList = document.getElementById('gd-bag-list');
    if (bagList) {
      var bagStrongs = bagList.querySelectorAll('strong');
      for (var bsi = 0; bsi < bagStrongs.length; bsi++) {
        var bs = bagStrongs[bsi];
        var bt0 = bs.textContent || '';
        var btClean = scrubDuplicateSlotLabelsV242(bt0);
        if (btClean && btClean !== bt0) bs.textContent = btClean;
      }
    }

    /* 3. Fix Top Inspector Card (#gd-inspector-card): Replace "Traveler Armor Piece" fallback & highlight green [Equipped] */
    var insp = document.getElementById('gd-inspector-card');
    if (insp && insp.style.display !== 'none') {
      var selId = (GS52 && GS52.state && GS52.state.lastInspectedItemId) || '';
      var targetIt = null;
      var isEquippedTarget = false;

      if (selId === 'WEAPON' || (eqW && (eqW.itemId === selId || eqW.id === selId))) {
        targetIt = eqW;
        isEquippedTarget = true;
      } else if (eqA[selId]) {
        targetIt = eqA[selId];
        isEquippedTarget = true;
      } else {
        slotOrder.forEach(function (sl) {
          if (sl !== 'WEAPON' && eqA[sl] && (eqA[sl].itemId === selId || eqA[sl].id === selId)) {
            targetIt = eqA[sl];
            isEquippedTarget = true;
          }
        });
      }
      if (!targetIt && Array.isArray(p.inventory)) {
        targetIt = p.inventory.find(function (x) { return x && (x.itemId === selId || x.id === selId); }) || null;
      }

      if (targetIt) {
        var realTitle = scrubDuplicateSlotLabelsV242(targetIt.itemName || targetIt.name || targetIt.setName || '');
        var allInspNodes = insp.querySelectorAll('div, strong, span');
        for (var ni = 0; ni < allInspNodes.length; ni++) {
          var nd = allInspNodes[ni];
          if (nd.children && nd.children.length > 0) continue;
          var nt = String(nd.textContent || '');
          if (realTitle && (/Traveler Armor Piece/i.test(nt) || /Dedicated Class Weapon/i.test(nt))) {
            nd.textContent = '\u2726 ' + realTitle;
          } else if (/\[(?:HEAD|SHOULDERS|CHEST|BREECHES|SHOES|WEAPON)\]|\((?:HEAD|SHOULDERS|CHEST|BREECHES|SHOES)\)/i.test(nt)) {
            nd.textContent = scrubDuplicateSlotLabelsV242(nt);
          }
          if (isEquippedTarget && /^Equipped$/i.test(nt.trim())) {
            nd.className = 'v242-equipped-green-pill';
            nd.textContent = '\u2713 Equipped';
          }
        }
      }
    }
  }

  function installAuthoritativeGearAndRelicFixesV242() {
    var Eng = root.LFGEngine;
    var SSP = Eng && Eng.SaveStore && Eng.SaveStore.prototype;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    /* 1. Lock Party Coordinates Across rebuildPartyFromProfile & rebuildLocalStatsAfterLoot (Stops Courtyard Teleport!) */
    if (CWP && !CWP.__v242AntiTeleportWrapped) {
      CWP.__v242AntiTeleportWrapped = true;
      ['rebuildPartyFromProfile', 'rebuildLocalStatsAfterLoot'].forEach(function (fnNm) {
        if (typeof CWP[fnNm] !== 'function') return;
        var origFn = CWP[fnNm];
        CWP[fnNm] = function () {
          var snap = (!this.pausedByStartMenu) ? snapshotPartyWorldPositionsV242(this) : null;
          var res = origFn.apply(this, arguments);
          if (snap) restorePartyWorldPositionsV242(this, snap);
          return res;
        };
      });
    }

    /* 2. Patch LFGQaGrindFixV091 so equippedWeapons[cid] is NEVER reverted back to Vane's q_wpn_ staff! */
    var QF = root.LFGQaGrindFixV091;
    if (QF && typeof QF.normalizeAllProfileItemsAndMounts === 'function' && !QF.__v242WeaponSyncFixed) {
      QF.__v242WeaponSyncFixed = true;
      var origNorm = QF.normalizeAllProfileItemsAndMounts;
      QF.normalizeAllProfileItemsAndMounts = function (ssArg) {
        var ss = ssArg || resolveSaveStore();
        if (ss && ss.profile && ss.profile.equippedWeapons) {
          if (!ss.profile.equippedWeaponByClass || typeof ss.profile.equippedWeaponByClass !== 'object') {
            ss.profile.equippedWeaponByClass = {};
          }
          ['ironclad_vanguard', 'sanctum_cleric', 'arcane_magus', 'shadow_skirmisher'].forEach(function (cid) {
            var ew = ss.profile.equippedWeapons[cid];
            if (ew && !ew.isBareFistsPlaceholder && !ew.isRagtag && ew.rarity !== 'RAGTAG_WORN' && ew.weaponId && ew.weaponId !== 'bare_fists') {
              ss.profile.equippedWeaponByClass[cid] = ew;
            }
          });
        }
        return origNorm.apply(this, arguments);
      };
    }

    /* 3. Wrap SaveStore equip & salvage methods so ALL weapons, 52-sets & 2/2 Weapon Relics equip reliably & never melt by accident */
    if (SSP && !SSP.__v242EquipAndSalvageFixed) {
      SSP.__v242EquipAndSalvageFixed = true;

      ['equipInventoryItemOutOfCombat', 'equipItem'].forEach(function (eqName) {
        var origEq = SSP[eqName];
        SSP[eqName] = function (itemId, inCombatFlag) {
          var w = resolveWorld();
          if (inCombatFlag || (w && w.inCombat)) {
            return { ok: false, reason: 'Cannot swap equipment during active combat!' };
          }
          var authRes = authoritativeEquipBagItemV242(this, w, itemId);
          if (authRes && authRes.ok) return authRes;
          if (typeof origEq === 'function') {
            var snap = snapshotPartyWorldPositionsV242(w);
            var fallbackRes = origEq.apply(this, arguments);
            restorePartyWorldPositionsV242(w, snap);
            return fallbackRes;
          }
          return authRes;
        };
      });

      /* Protect 2/2 Weapon Relics from Melt Duplicates / Auto-Salvage */
      ['autoSalvageDuplicates', 'autoSalvageUnmarkedBagItems', 'autoSalvageUnmarked'].forEach(function (sName) {
        if (typeof SSP[sName] !== 'function') return;
        var origSalv = SSP[sName];
        SSP[sName] = function () {
          var p = this.profile;
          var tempLocked = [];
          if (p && Array.isArray(p.inventory)) {
            for (var i = 0; i < p.inventory.length; i++) {
              var it = p.inventory[i];
              if (it && it.isWeaponRelic2pc && !it.locked) {
                it.locked = true;
                tempLocked.push(it);
              }
            }
          }
          try {
            return origSalv.apply(this, arguments);
          } finally {
            for (var j = 0; j < tempLocked.length; j++) {
              tempLocked[j].locked = true; /* Keep excavated 2/2 Weapon Relics safely locked until manually unlocked! */
            }
          }
        };
      });
    }

    /* 4. Wrap GS52.excavateWeaponRelic2pcLead so excavated 2/2 Weapon Relics auto-equip immediately if stronger (or lock safely) */
    var GS52 = root.LFGGearSets52;
    if (GS52 && typeof GS52.excavateWeaponRelic2pcLead === 'function' && !GS52.__v242ExcavateHooked) {
      GS52.__v242ExcavateHooked = true;
      var origExcavate = GS52.excavateWeaponRelic2pcLead;
      GS52.excavateWeaponRelic2pcLead = function (ssArg, wArg, relicId) {
        var ss = ssArg || resolveSaveStore();
        var w = wArg || resolveWorld();
        var ok = origExcavate.call(this, ss, w, relicId);
        if (ok && ss && ss.profile && Array.isArray(ss.profile.inventory) && ss.profile.inventory[0]) {
          var newest = ss.profile.inventory[0];
          if (newest.isWeaponRelic2pc) {
            newest.locked = true;
            var cid = ss.profile.activeClassId || 'ironclad_vanguard';
            var curW = ss.profile.equippedWeapons && ss.profile.equippedWeapons[cid];
            if (scoreItemPowerStrictV240(newest, cid) >= scoreItemPowerStrictV240(curW, cid)) {
              var eqRes = authoritativeEquipBagItemV242(ss, w, newest.itemId || newest.id);
              if (eqRes && eqRes.ok) {
                if (GS52.state) {
                  GS52.state.lastInspectedItemId = newest.itemId || newest.id;
                  GS52.state.inspectorClosed = false;
                }
                showToast('\u2713 Excavated & Equipped 2/2 Weapon Relic: ' + newest.name + '!');
              }
            }
          }
        }
        setTimeout(polishGearDrawerDomV242, 30);
        return ok;
      };
    }

    /* 5. Override Auto-Equip Best so it uses authoritativeEquipBagItemV242 across WEAPON + 5 Armor Slots */
    autoEquipBestGearFromBagV240 = function () {
      var w = resolveWorld();
      var ss = resolveSaveStore();
      if (!ss || !ss.profile) return;
      if (w && w.inCombat) {
        showToast('Finish active combat before swapping equipped gear!');
        return;
      }
      var p = ss.profile;
      var cid = p.activeClassId || 'ironclad_vanguard';
      var heroLv = getActiveHeroLevel(ss);
      var slots = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
      var equippedNames = [];

      for (var si = 0; si < slots.length; si++) {
        var sl = slots[si];
        var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
        var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
        var curItem = (sl === 'WEAPON') ? eqW : eqA[sl];
        var bestScore = Math.max(0, scoreItemPowerStrictV240(curItem, cid));
        var bestCand = null;
        var bag = Array.isArray(p.inventory) ? p.inventory : [];

        for (var bi = 0; bi < bag.length; bi++) {
          var cand = bag[bi];
          if (!isRealEquippableClassRelicV240(cand, cid, heroLv)) continue;
          var cSlot = (cand.slot === 'WEAPON' || cand.kind === 'WEAPON' || cand.weaponId || cand.weaponArchetypeId)
            ? 'WEAPON'
            : String(cand.slot || '').toUpperCase();
          if (cSlot !== sl) continue;
          var cScore = scoreItemPowerStrictV240(cand, cid);
          if (cScore > bestScore + 1.0) {
            bestScore = cScore;
            bestCand = cand;
          }
        }
        if (bestCand) {
          var r = authoritativeEquipBagItemV242(ss, w, bestCand.itemId || bestCand.id);
          if (r && r.ok && !r.alreadyEquipped) {
            equippedNames.push(r.item.name || sl);
          }
        }
      }

      if (equippedNames.length > 0) {
        showToast('\u2713 Auto-Equipped (' + equippedNames.length + '): ' + equippedNames.slice(0, 2).join(', ') + (equippedNames.length > 2 ? '...' : ''));
      } else {
        showToast('\u2713 Strongest Carry Bag gear & weapon already equipped!');
      }
      syncBadgesBannerAndToastHookV240();
      setTimeout(polishGearDrawerDomV242, 25);
    };
    if (root.LFGLaunchFixV241) root.LFGLaunchFixV241.autoEquipBestGearFromBagV240 = autoEquipBestGearFromBagV240;

    /* 6. Capture-phase Gear Drawer Click Interceptor:
     *    - Fixes #gd-equipped-slots Inspect clicks (WEAPON row always opens equipped WEAPON, never SHOULDERS!)
     *    - Routes Carry Bag [Equip] & Inspector [Equip Now] through authoritativeEquipBagItemV242 with verified green feedback
     *    - Blocks all pointer/click events inside #gear-drawer from leaking to world triggers underneath */
    if (typeof document !== 'undefined' && !document.__v242GearClicksBound) {
      document.__v242GearClicksBound = true;

      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var inGear = t.closest('#gear-drawer');
        if (!inGear) return;

        var ss = resolveSaveStore();
        var w = resolveWorld();
        var GS = root.LFGGearSets52;
        if (!ss || !ss.profile) return;
        var p = ss.profile;
        var cid = p.activeClassId || 'ironclad_vanguard';

        /* A. Direct Bag [Equip] or Inspector [Equip Now] button */
        var quickEq = t.closest('[data-v14quickeq], [data-equipbag], #v13-insp-equip-btn');
        if (quickEq) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          var itemId = quickEq.getAttribute('data-v14quickeq') ||
                       quickEq.getAttribute('data-equipbag') ||
                       (GS && GS.state && GS.state.lastInspectedItemId) || '';
          var res = authoritativeEquipBagItemV242(ss, w, itemId);
          if (res && res.ok && res.item) {
            if (GS && GS.state) {
              GS.state.lastInspectedItemId = res.item.itemId || res.item.id || res.slot || '';
              GS.state.inspectorClosed = false;
              GS.state.__lastArmoryDomSig = '';
            }
            showToast('\u2713 Equipped ' + scrubDuplicateSlotLabelsV242(res.item.itemName || res.item.name) + '!');
            syncBadgesBannerAndToastHookV240();
            setTimeout(polishGearDrawerDomV242, 20);
            setTimeout(polishGearDrawerDomV242, 80);
          } else if (res && res.reason) {
            showToast(res.reason);
          }
          return;
        }

        /* B. Auto-Equip Best button (covers v237/v238/v240 IDs) */
        if (t.closest('#v240-autoequip-best-btn, #v238-autoequip-best-btn, #v237-autoequip-best-btn')) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          autoEquipBestGearFromBagV240();
          return;
        }

        /* C. Equipped Slot Row or its [Inspect / Equipped] button */
        var eqRow = t.closest('#gd-equipped-slots .slot-row, #gd-equipped-slots [data-v242eqslot]');
        if (eqRow && !t.closest('[data-lockid], [data-togglelock]')) {
          var eqBox = document.getElementById('gd-equipped-slots');
          var topRow = eqRow.classList.contains('slot-row') ? eqRow : eqRow.closest('.slot-row');
          var idx = (eqBox && topRow) ? Array.prototype.indexOf.call(eqBox.children, topRow) : -1;
          var slotOrder = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
          var slKey = (topRow && topRow.getAttribute('data-v242eqslot')) || slotOrder[idx] || '';
          if (slKey) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            var eqItem = (slKey === 'WEAPON')
              ? (p.equippedWeapons && p.equippedWeapons[cid])
              : (p.equippedArmor && p.equippedArmor[cid] && p.equippedArmor[cid][slKey]);
            var targetId = (eqItem && (eqItem.itemId || eqItem.id)) || slKey;
            if (GS && GS.state) {
              GS.state.lastInspectedItemId = targetId;
              GS.state.inspectorClosed = false;
              GS.state.__lastArmoryDomSig = '';
            }
            /* Trigger native inspect listener if present on a matching hidden/inner attribute without mis-indexing */
            setTimeout(polishGearDrawerDomV242, 15);
            setTimeout(polishGearDrawerDomV242, 65);
            return;
          }
        }
      }, true);
    }
  }

  /* --------------------------------------------------------------------------
   * V242-E: MALAKOR BEAT 8/8 -> 99/8 CRASH FIX, PLANTED SHIELD-GUARD AI TANK
   *         ("GARRICK") & MEANINGFUL INCOMING PARTY DAMAGE FOR CLERIC TRIAGE
   * -------------------------------------------------------------------------- */
  function installDungeonBossCrashTankAndBalanceFixesV242() {
    var WorldMod = root.LFGWorld;
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    /* 1. Fault-Isolate 3D Telegraph Creation & Updates (Prevents Malakor <30% HP Phase Freeze!) */
    if (WorldMod && !WorldMod.__v242TelegraphCrashGuarded) {
      WorldMod.__v242TelegraphCrashGuarded = true;
      if (typeof WorldMod.createTelegraphMesh === 'function') {
        var origCreateTg = WorldMod.createTelegraphMesh;
        WorldMod.createTelegraphMesh = function (THREE_arg, tg) {
          try {
            if (!tg || !Number.isFinite(Number(tg.x)) || !Number.isFinite(Number(tg.z))) {
              if (tg) { tg.x = Number(tg.x) || 0; tg.z = Number(tg.z) || 0; }
            }
            if (tg && (!Number.isFinite(Number(tg.radius)) || Number(tg.radius) <= 0)) tg.radius = 3.5;
            return origCreateTg.apply(this, arguments);
          } catch (_) {
            var T = THREE_arg || root.THREE;
            return T ? new T.Group() : null;
          }
        };
      }
      if (typeof WorldMod.updateTelegraphMesh === 'function') {
        var origUpdTg = WorldMod.updateTelegraphMesh;
        WorldMod.updateTelegraphMesh = function () {
          try { return origUpdTg.apply(this, arguments); } catch (_) {}
        };
      }
    }

    /* 2. Clean Transition Guard on CombatWorld.prototype.enterCamp (Clears Frozen Boss UI & Stale Meshes After Beat 8/8!) */
    if (CWP && typeof CWP.enterCamp === 'function' && !CWP.__v242EnterCampCleaned) {
      CWP.__v242EnterCampCleaned = true;
      var origEnterCamp = CWP.enterCamp;
      CWP.enterCamp = function () {
        this.inCombat = false;
        this.selectedUnitId = null;
        this.hardLockedEnemyId = null;
        if (Array.isArray(this.telegraphs)) this.telegraphs.length = 0;
        if (Array.isArray(this.groundZones)) this.groundZones.length = 0;
        if (root.LFGHudCombat10B && root.LFGHudCombat10B.state) {
          root.LFGHudCombat10B.state.lockedEnemyId = null;
        }
        var strip = typeof document !== 'undefined' ? document.getElementById('v100-compact-enemy-strip') : null;
        if (strip) strip.classList.remove('active', 'hard-locked');
        var res = origEnterCamp.apply(this, arguments);
        var wm = resolveWorldMgr();
        if (wm && wm.lastWorldGroup && wm.lastScene && typeof wm.buildZone === 'function') {
          try {
            wm.buildZone(wm.lastWorldGroup, wm.lastScene, 'CAMP');
            applyVividSceneMaterialGradingV242(wm.lastScene);
          } catch (_) {}
        }
        return res;
      };
    }

    /* 3. Override stepDungeonAiTankCenterPull with Planted Frontline Shield-Guard AI Tank + Combat Triage Pressure! */
    stepDungeonAiTankCenterPull = function (world, stepDt) {
      if (!world || world.pausedByStartMenu) return;

      /* Clamp runaway Beat 99/8 sentinel cleanly & guard Beat 8 Victory state */
      if (world.zone === 'DUNGEON') {
        var bKeys = ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat'];
        for (var bk = 0; bk < bKeys.length; bk++) {
          var k = bKeys[bk];
          if (typeof world[k] === 'number' && world[k] > 8) {
            world[k] = 8;
            world.__v242DungeonVictory = true;
          }
        }
      } else {
        world.__v242DungeonVictory = false;
      }

      if (!world.inCombat || !Array.isArray(world.party) || !Array.isArray(world.enemies)) return;

      /* A. Boost Incoming Enemy & Boss Attack Power Once Per Spawned Enemy So Party Actually Needs Cleric Triage! */
      var aliveBoss = null;
      var primaryEnemy = null;
      for (var ei = 0; ei < world.enemies.length; ei++) {
        var en = world.enemies[ei];
        if (!en || en.hp <= 0 || en.isFriendlySparPartner || en.__v100SparPartner) continue;
        if (!Number.isFinite(en.x) || !Number.isFinite(en.z)) { en.x = 0; en.z = -3.0; }

        if (!en.__v242UrgencyTuned) {
          en.__v242UrgencyTuned = true;
          var isDng = (world.zone === 'DUNGEON');
          var atkMult = en.isBoss ? (isDng ? 1.72 : 1.52) : (isDng ? 1.55 : 1.38);
          var baseAtk = Math.max(22, Number(en.atk || en.attackPower) || 28);
          en.atk = Math.round(baseAtk * atkMult);
          en.attackPower = en.atk;
        }
        if (en.isBoss && !aliveBoss) aliveBoss = en;
        if (!primaryEnemy || en.isBoss) primaryEnemy = en;
      }

      /* Periodic Boss Resonant Shockwave Pressure in Dungeons (every 4.6s) so party HP moves into 60%-85% healing range! */
      var nowMs = Date.now();
      if (world.zone === 'DUNGEON' && aliveBoss && (nowMs - v242.lastBossAuraPulseMs) >= 4600) {
        v242.lastBossAuraPulseMs = nowMs;
        for (var pi = 0; pi < world.party.length; pi++) {
          var pm = world.party[pi];
          if (!pm || pm.hp <= 0) continue;
          var maxH = Math.max(600, Number(pm.maxHp) || 1400);
          var isTankRole = (pm.classId === 'ironclad_vanguard');
          var pulseDmg = Math.round(maxH * (isTankRole ? (pm.isBlocking ? 0.038 : 0.058) : 0.078));
          /* Never cheap-kill below 22% HP from ambient boss aura alone */
          var safeFloor = Math.round(maxH * 0.22);
          if (pm.hp > safeFloor) {
            var bar = Number(pm.barrier) || 0;
            if (bar >= pulseDmg) {
              pm.barrier = bar - pulseDmg;
            } else {
              pm.barrier = 0;
              pm.hp = Math.max(safeFloor, pm.hp - (pulseDmg - bar));
            }
          }
        }
      }

      /* B. Planted Frontline AI Vanguard Tank ("Garrick"): Shield Raised, Zero Orbiting or Hitbox Clipping! */
      var aiTank = null;
      for (var ti = 0; ti < world.party.length; ti++) {
        var tm = world.party[ti];
        if (tm && !tm.isLocal && tm.hp > 0 && tm.classId === 'ironclad_vanguard') {
          aiTank = tm;
          break;
        }
      }
      if (!aiTank || !primaryEnemy) return;

      /* Keep primary boss/enemies anchored near central nave floor in Dungeons */
      if (world.zone === 'DUNGEON') {
        for (var di = 0; di < world.enemies.length; di++) {
          var den = world.enemies[di];
          if (!den || den.hp <= 0) continue;
          den.aggroTargetId = aiTank.id;
          var ex = Number(den.x) || 0, ez = Number(den.z) || 0;
          if (Math.abs(ex) > 4.4 || ez < -8.2 || ez > 4.8) {
            var gxE = Math.max(-3.6, Math.min(3.6, ex * 0.88));
            var gzE = Math.max(-7.2, Math.min(3.8, ez));
            var cdx = gxE - ex, cdz = gzE - ez, cl = Math.hypot(cdx, cdz);
            if (cl > 0.05) {
              var stepE = Math.min(cl, 3.0 * stepDt);
              den.x = ex + (cdx / cl) * stepE;
              den.z = ez + (cdz / cl) * stepE;
            }
          }
        }
      }

      /* Position Garrick cleanly at 2.55m frontline standoff in front of primaryEnemy (+Z player-ward side in Dungeon) */
      var bx = Number(primaryEnemy.x) || 0;
      var bz = Number(primaryEnemy.z) || 0;
      var standoffM = primaryEnemy.isBoss ? 2.65 : 2.25;
      var anchorX, anchorZ;
      if (world.zone === 'DUNGEON') {
        anchorX = bx;
        anchorZ = Math.min(5.6, bz + standoffM);
      } else {
        var angTB = Math.atan2((aiTank.x || 0) - bx, (aiTank.z || 0) - bz);
        anchorX = bx + Math.sin(angTB) * standoffM;
        anchorZ = bz + Math.cos(angTB) * standoffM;
      }

      var dxA = anchorX - (aiTank.x || 0);
      var dzA = anchorZ - (aiTank.z || 0);
      var distAnchor = Math.hypot(dxA, dzA);

      if (distAnchor > 0.42) {
        var stepT = Math.min(distAnchor, 4.4 * stepDt);
        var ntx = (aiTank.x || 0) + (dxA / distAnchor) * stepT;
        var ntz = (aiTank.z || 0) + (dzA / distAnchor) * stepT;
        aiTank.prevX = aiTank.x;
        aiTank.prevZ = aiTank.z;
        aiTank.x = ntx;
        aiTank.z = ntz;
      } else {
        /* PLANT FEET FIRMLY: Zero lateral jitter/sliding while tanking! */
        aiTank.vx = 0;
        aiTank.vz = 0;
        aiTank.moveX = 0;
        aiTank.moveZ = 0;
        aiTank.prevX = aiTank.x;
        aiTank.prevZ = aiTank.z;
      }

      /* Hard minimum separation push so boss & AI Tank NEVER clip inside each other's geometry */
      var sepDx = (aiTank.x || 0) - bx;
      var sepDz = (aiTank.z || 0) - bz;
      var sepD = Math.hypot(sepDx, sepDz);
      var minSep = primaryEnemy.isBoss ? 2.32 : 1.85;
      if (sepD < minSep) {
        var ux = sepD > 0.01 ? (sepDx / sepD) : 0;
        var uz = sepD > 0.01 ? (sepDz / sepD) : 1;
        aiTank.x = bx + ux * minSep;
        aiTank.z = bz + uz * minSep;
        aiTank.prevX = aiTank.x;
        aiTank.prevZ = aiTank.z;
      }

      /* Face boss squarely & hold Paladin Kite-Shield raised in Tank Guard Stance! */
      var faceBossYaw = Math.atan2(bx - (aiTank.x || 0), bz - (aiTank.z || 0));
      aiTank.yaw = faceBossYaw;
      aiTank.prevYaw = faceBossYaw;
      primaryEnemy.yaw = Math.atan2((aiTank.x || 0) - bx, (aiTank.z || 0) - bz);

      var bossWindupActive = Array.isArray(world.telegraphs) && world.telegraphs.length > 0;
      var midSwing = !!(aiTank.actionState && (aiTank.actionState.timer || 0) > 0.06);
      aiTank.isBlocking = bossWindupActive || !midSwing;
      if (aiTank.isBlocking && (Number(aiTank.resource) || 0) < 28) {
        aiTank.resource = Math.min(aiTank.maxResource || 100, (Number(aiTank.resource) || 0) + 14 * stepDt);
      }
    };
  }

  function bootFinalPolishV242() {
    injectHudAndNotificationStylesV242();
    installSixLandsRichColorGradingV242();
    installFourClassHeroPowerVfxV242();
    installAuthoritativeGearAndRelicFixesV242();
    installDungeonBossCrashTankAndBalanceFixesV242();
    syncHudHierarchyAndBottomToastV242();

    setTimeout(function () {
      installSixLandsRichColorGradingV242();
      installFourClassHeroPowerVfxV242();
      installAuthoritativeGearAndRelicFixesV242();
      installDungeonBossCrashTankAndBalanceFixesV242();
      syncHudHierarchyAndBottomToastV242();
    }, 380);

    setInterval(function () {
      installSixLandsRichColorGradingV242();
      syncHudHierarchyAndBottomToastV242();
      polishGearDrawerDomV242();
    }, 240);
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootFinalPolishV242, 210);
      });
    } else {
      setTimeout(bootFinalPolishV242, 210);
    }
  }


})(typeof window !== 'undefined' ? window : globalThis);
