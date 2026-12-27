/* ============================================================================
 * LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 CONSOLIDATED LAUNCH PATCH (?v=251)
 * File: lfg_alpha_v245.js (Loaded automatically by index.html right after v244)
 *
 * Includes ALL Working Gameplay Upgrades + ?v=248-?v=251 Live Hotfixes:
 * 1. Strictly Locks "Alpha 1.0.0" Badge Everywhere (Zero Alpha 1.0.1 Flip!).
 * 2. Restores ESO Cartographic World Map (#v086-world-map-modal).
 * 3. Full-Width 100% Deduplicated 18-Estates Gallery & Tome Merge.
 * 4. Preserves Teammate Click Resource Toggle, Guarded Top Compass, Inline
 *    3-Pip Bell Triad, Pure SVG Status Emblems + Glossary, Beat 8/8 Malakor
 *    <25% HP Freeze Guard + Clean Dungeon Exit, and 3D Golden Quest Chevron.
 * 5. (?v=248): Vibrant Character & Enemy Color / Fill-Light Boost + Hide stray
 *    legacy #party-frames strip behind #v100-clean-party-list.
 * 6. (?v=249): Shadow Skirmisher Forward-Facing (+Z) Calibration & Hot-Swap.
 * 7. (?v=250): Primary Estate South Exit Doorway, Walk-Through & 1-Tap HUD
 *    Exit, World Map Fast Travel Wiring, and Virtual-Thumbstick Freeze Guard.
 * 8. NEW HOTFIX (?v=251): 5-Minute Lag Elimination, Bridge/Melee Anti-Teleport,
 *    Non-Repeating Exploration Music Shuffle & Layered Combat Attack/Skill SFX:
 *    - 8A. Lossless Runtime Compression (Fixes 5-Min Progressive Lag):
 *      * Outermost 30/45/60 FPS Render Gate at the very top of renderFrame so
 *        skipped frames on 60/120 Hz screens execute ZERO outer JS/DOM work.
 *      * Automatic WebGL Geometry/Material Disposer on expired spell VFX rings,
 *        projectiles & cloned terrain meshes (stops VRAM/buffer accumulation)
 *        + 26-item active VFX cap & 18-node #fct-layer / loot-ticker DOM cap.
 *      * Throttles rig material audit to 950ms (new rigs brighten on build)
 *        and dirty-checks 360-deg compass innerHTML updates.
 *    - 8B. Bridge & Attack-Lunge Anti-Teleport Fix:
 *      * Exempts combat melee lunges, gap-closer skills, and active combat
 *        steps from lfg_world_open_v090's backwardsSnap rollback and v245's
 *        2.5m jump clamp, and smooths South Stone Bridge mouth approach aprons
 *        so attacking near the bridge never snaps you backward behind it.
 *    - 8C. True Non-Repeating Exploration & Boss Music Shuffle (Zero Dropouts):
 *      * Removes the 600ms single-song region override & deck.loop=true lock
 *        that fought LFGAudioManager, letting all 7 exploration songs shuffle
 *        end-to-end without repeats (and boss tracks shuffle on bosses), while
 *        guarding unlocked state against crossfade AbortErrors.
 *    - 8D. Unified Zero-Allocation WebAudio Combat & Ability SFX Engine:
 *      * Auto-resuming shared AudioContext + pre-baked noise buffer delivering
 *        crisp basic-attack combo hits (1-2-3), elemental/class ability casts,
 *        shield blocks/parries, dodges, and Sanctuary mend chimes + SFX slider.
 *    - Upgrades Service Worker registration to ./lfg_sw.js?v=251 (Zero Wipe).
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_ALPHA_V245_APPLIED__) return;
  root.__LFG_ALPHA_V245_APPLIED__ = true;

  var v245 = {
    openAllyResIds: {},
    selectedEstateId: 'EST_01_STARTER_QUARTERS',
    lastEstateDefSig: '',
    estatesDeduped: false,
    lastLegendHydrated: false,
    lastKnownZone: '',
    rebuiltForCurrentCampVisit: false,
    homeEnteredAtMs: 0,
    homePortalEstateId: '',
    homeExitInProgress: false,
    lastModalOverlayOpen: false,
    trackedPointerIds: [],
    activeRenderCamera: null,
    bossInvulnStartMs: {},
    questChevronGrp: null,
    questChevronScene: null,
    charFillLight: null,
    charFillTarget: null,
    charFillScene: null,
    ambientFillLight: null,
    lastRigBrightSweepMs: 0,
    outerLastRenderPerfMs: 0,
    lastCompassYaw: 999,
    lastCompassHx: 99999,
    lastCompassHz: 99999,
    lastCompassBuildMs: 0,
    combatLungeGraceUntilMs: 0,
    skirmisherFacingPatched: false,
    sw251Registered: false,
    audioEverUnlocked: false,
    lastMusicWatchdogMs: 0,
    userSavedVolume: 0.42,
    userSetVolumeExplicitly: false,
    inUserSliderInput: false,
    sfxCtx: null,
    sfxNoiseBuf: null,
    sfxVolume: 0.62,
    sfxMuted: false,
    sfxLastByBucket: {},
    activeSfxVoices: 0,
    canonNamesByClass: {
      ironclad_vanguard: 'Garrick',
      sanctum_cleric: 'Elara',
      arcane_magus: 'Vaelen',
      shadow_skirmisher: 'Kael'
    },
    regionMinLevels: {
      REG_01_ASHENHOLD_BASIN: 1,
      REG_02_QADIRAN_GLASS_WASTES: 10,
      REG_03_STEPPE_SALT_HIGHLANDS: 16,
      REG_04_REED_FEN_LOWLANDS: 20,
      REG_05_FJORD_SUN_PASS: 30,
      REG_06_TIDAL_HARBOR_REACH: 36
    }
  };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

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

  function resolveRenderCoord() {
    var wm = resolveWorldMgr();
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    var A244 = root.LFGAlphaV244 && root.LFGAlphaV244.state;
    return (A244 && A244.capturedRenderCoord) ||
      (P1 && P1.renderCoord) ||
      (wm && wm.renderCoord) ||
      v245.capturedRenderCoord ||
      null;
  }

  function resolveLiveCamera() {
    return v245.activeRenderCamera ||
      (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.camera) ||
      (root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.camera) ||
      (root.LFGPatchV086_HudWorld && root.LFGPatchV086_HudWorld.state && root.LFGPatchV086_HudWorld.state.camera) ||
      (root.LFGVfxCompass && root.LFGVfxCompass.state && root.LFGVfxCompass.state.camera) ||
      (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera) ||
      (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.camera) ||
      null;
  }

  function isStartMenuOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  function getActiveHeroLevelV250(ss) {
    var store = ss || resolveSaveStore();
    if (!store || !store.profile) return 1;
    var cid = store.profile.activeClassId || 'ironclad_vanguard';
    var cp = store.getClassProgress ? store.getClassProgress(cid) : { level: 1 };
    return Math.max(1, Number(cp && cp.level) || 1);
  }

  /* ==========================================================================
   * (?v=249 + ?v=251): SHADOW SKIRMISHER FORWARD-FACING CALIBRATION & SW v251
   * ========================================================================== */
  function fixShadowSkirmisherFacingV249() {
    var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
    if (!P2 || !P2.templates) return;
    var tpl = P2.templates.HERO_shadow_skirmisher;
    if (!tpl || !tpl.isCustomLocal) return;

    if (!tpl.__v249SkirmisherFacingFixed) {
      tpl.__v249SkirmisherFacingFixed = true;
      var prevRot = Number(tpl.faceRotY) || 0;
      tpl.faceRotY = (Math.abs(prevRot - Math.PI) < 0.25) ? 0 : Math.PI;
      P2.glbEpoch = (Number(P2.glbEpoch) || 0) + 1;
      v245.skirmisherFacingPatched = true;
    }

    var targetRot = Number(tpl.faceRotY) || 0;
    var rc = resolveRenderCoord();
    if (rc && rc.heroMeshes && typeof rc.heroMeshes.forEach === 'function') {
      rc.heroMeshes.forEach(function (hMesh) {
        var ud = hMesh && hMesh.userData;
        if (ud && ud.__v100HeroTplKey === 'HERO_shadow_skirmisher' &&
            Math.abs((Number(ud.faceRotY) || 0) - targetRot) > 0.25) {
          ud.eqSig = '';
        }
      });
    }

    var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
    if (QN && Array.isArray(QN.liveNpcs)) {
      for (var ni = 0; ni < QN.liveNpcs.length; ni++) {
        var npc = QN.liveNpcs[ni];
        var nud = npc && npc.mesh && npc.mesh.userData;
        if (nud && nud.__v100HeroTplKey === 'HERO_shadow_skirmisher' &&
            Math.abs((Number(nud.faceRotY) || 0) - targetRot) > 0.25) {
          nud.__v100HeroTplKey = 'PROCEDURAL';
        }
      }
    }
  }

  function enforceServiceWorkerV251() {
    if (!root.navigator || !('serviceWorker' in root.navigator) || !root.location) return;
    var sw = root.navigator.serviceWorker;
    if (!sw) return;

    var nativeReg = (root.ServiceWorkerContainer &&
      root.ServiceWorkerContainer.prototype &&
      root.ServiceWorkerContainer.prototype.register) || null;

    if (nativeReg && !sw.__v251RegisterWrapped) {
      sw.__v251RegisterWrapped = true;
      sw.__v250RegisterWrapped = true;
      sw.__v249RegisterWrapped = true;
      sw.register = function (scriptUrl, opts) {
        var cleanUrl = String(scriptUrl || './lfg_sw.js');
        if (cleanUrl.indexOf('lfg_sw.js') >= 0) {
          cleanUrl = './lfg_sw.js?v=251';
        }
        return nativeReg.call(sw, cleanUrl, opts);
      };
    }

    var proto = String(root.location.protocol || '');
    var host = String(root.location.hostname || '');
    if (!v245.sw251Registered && (proto === 'https:' || host === 'localhost' || host === '127.0.0.1')) {
      v245.sw251Registered = true;
      try {
        if (nativeReg) nativeReg.call(sw, './lfg_sw.js?v=251').catch(function () {});
        else if (typeof sw.register === 'function') sw.register('./lfg_sw.js?v=251').catch(function () {});
      } catch (_) {}
    }
  }

  /* ==========================================================================
   * NEW (?v=251): LOSSLESS RUNTIME COMPRESSION (5-MINUTE LAG & VRAM LEAK FIX)
   * ========================================================================== */
  function disposeExpiredVfxObjectTreeV251(obj3d) {
    if (!obj3d) return;
    var visit = function (node) {
      if (!node) return;
      if (node.geometry && !(node.geometry.userData && node.geometry.userData.lfgShared)) {
        if (typeof node.geometry.dispose === 'function') {
          try { node.geometry.dispose(); } catch (_) {}
        }
      }
      if (node.material) {
        var mats = Array.isArray(node.material) ? node.material : [node.material];
        for (var i = 0; i < mats.length; i++) {
          var m = mats[i];
          if (m && !(m.userData && m.userData.lfgShared)) {
            /* Do NOT dispose m.map because smoothAtlas textures are shared across all spells! */
            if (typeof m.dispose === 'function') {
              try { m.dispose(); } catch (_) {}
            }
          }
        }
      }
    };
    if (typeof obj3d.traverse === 'function') {
      obj3d.traverse(visit);
    } else {
      visit(obj3d);
    }
  }

  function disposeVfxItemRecordV251(it) {
    if (!it || it.__v251Disposed) return;
    it.__v251Disposed = true;
    if (it.obj) {
      if (it.obj.parent) {
        try { it.obj.parent.remove(it.obj); } catch (_) {}
      }
      disposeExpiredVfxObjectTreeV251(it.obj);
    }
    if (it.ring && it.ring !== it.obj) {
      if (it.ring.parent) {
        try { it.ring.parent.remove(it.ring); } catch (_) {}
      }
      disposeExpiredVfxObjectTreeV251(it.ring);
    }
    if (Array.isArray(it.trail)) {
      for (var i = 0; i < it.trail.length; i++) {
        disposeExpiredVfxObjectTreeV251(it.trail[i]);
      }
    }
    if (Array.isArray(it.parts)) {
      for (var j = 0; j < it.parts.length; j++) {
        if (it.parts[j] && it.parts[j].sp) disposeExpiredVfxObjectTreeV251(it.parts[j].sp);
      }
    }
  }

  function installVfxGpuMemoryScrubberAndCompassDirtyCheckV251() {
    var WorldMod = root.LFGWorld;
    var VP = WorldMod && WorldMod.PixelSkillVfxSystem && WorldMod.PixelSkillVfxSystem.prototype;
    if (VP && !VP.__v251GpuScrubberInstalled) {
      VP.__v251GpuScrubberInstalled = true;

      if (typeof VP.update === 'function') {
        var prevVfxUpdate = VP.update;
        VP.update = function (dt) {
          var arr = this.activeItems;
          /* Cap concurrent active spell particle groups at 26 so multi-pack AoEs stay 100% smooth */
          if (Array.isArray(arr) && arr.length > 26) {
            while (arr.length > 26) {
              var oldest = arr.shift();
              disposeVfxItemRecordV251(oldest);
            }
          }
          var before = Array.isArray(arr) ? arr.slice() : null;
          var out = prevVfxUpdate.apply(this, arguments);
          var after = this.activeItems;
          if (before && before.length > 0 && Array.isArray(after)) {
            for (var i = 0; i < before.length; i++) {
              if (after.indexOf(before[i]) === -1) {
                disposeVfxItemRecordV251(before[i]);
              }
            }
          }
          return out;
        };
      }

      if (typeof VP.clearAll === 'function') {
        var prevClearAll = VP.clearAll;
        VP.clearAll = function () {
          if (Array.isArray(this.activeItems)) {
            for (var i = 0; i < this.activeItems.length; i++) {
              disposeVfxItemRecordV251(this.activeItems[i]);
            }
          }
          return prevClearAll.apply(this, arguments);
        };
      }
    }

    /* Dirty-check 360-deg compass rebuilds so #v090-compass-overlay innerHTML isn't re-parsed 20x/sec when still */
    var VC = root.LFGVfxCompass;
    if (VC && typeof VC.updateOpenWorldCompassAndMapGps === 'function' && !VC.__v251CompassDirtyChecked) {
      VC.__v251CompassDirtyChecked = true;
      var origUpdCompass = VC.updateOpenWorldCompassAndMapGps;
      VC.updateOpenWorldCompassAndMapGps = function () {
        if (typeof document !== 'undefined') {
          var mapM = document.getElementById('v086-world-map-modal');
          var mapOpen = !!(mapM && mapM.classList.contains('active'));
          if (!mapOpen) {
            var w = resolveWorld();
            var lh = w && w.getLocalHero ? w.getLocalHero() : null;
            var cam = resolveLiveCamera();
            if (w && w.zone === 'CAMP' && lh && cam && cam.matrixWorld && cam.matrixWorld.elements) {
              var me = cam.matrixWorld.elements;
              var yaw = Math.atan2(-me[8], -me[10]);
              var hx = Number(lh.x) || 0;
              var hz = Number(lh.z) || 0;
              var nowMs = Date.now();
              if (Math.abs(yaw - v245.lastCompassYaw) < 0.0065 &&
                  Math.hypot(hx - v245.lastCompassHx, hz - v245.lastCompassHz) < 0.24 &&
                  (nowMs - v245.lastCompassBuildMs) < 260) {
                return;
              }
              v245.lastCompassYaw = yaw;
              v245.lastCompassHx = hx;
              v245.lastCompassHz = hz;
              v245.lastCompassBuildMs = nowMs;
            }
          }
        }
        return origUpdCompass.apply(this, arguments);
      };
    }

    /* Smooth South Stone Bridge Mouth Colliders so fighting near bridge corners never snaps Z behind river */
    var OW = root.LFGOpenWorld;
    if (OW && typeof OW.resolveOpenWorldColliders === 'function' && !OW.__v251BridgeSmoothWrapped) {
      OW.__v251BridgeSmoothWrapped = true;
      var origResolveCol = OW.resolveOpenWorldColliders;
      OW.resolveOpenWorldColliders = function (regionId, px, pz, radius) {
        var res = origResolveCol.call(this, regionId, px, pz, radius);
        var spec = OW.REGION_SPECS && OW.REGION_SPECS[regionId];
        if (spec && spec.hasSouthRiver && Number.isFinite(px) && Number.isFinite(pz)) {
          var jumpZ = Math.abs(res.z - pz);
          /* If player was near the bridge mouth/apron (|x| < 6.5, z in 17..36) and riverbank pushed Z > 0.32m, damp smoothly */
          if (Math.abs(px) < 6.5 && pz >= 17.0 && pz <= 36.5 && jumpZ > 0.28) {
            res.z = pz + (res.z > pz ? 0.22 : -0.22);
          }
        }
        return res;
      };
    }
  }

  function trimExcessHudDomNodesV251() {
    if (typeof document === 'undefined') return;
    var fct = document.getElementById('fct-layer');
    if (fct && fct.children && fct.children.length > 18) {
      while (fct.children.length > 18) {
        fct.removeChild(fct.firstElementChild);
      }
    }
    var tList = document.getElementById('v100-ticker-list');
    if (tList && tList.children && tList.children.length > 18) {
      while (tList.children.length > 18) {
        tList.removeChild(tList.firstElementChild);
      }
    }
  }

  /* ==========================================================================
   * NEW (?v=251): UNIFIED ZERO-ALLOCATION WEBAUDIO COMBAT & ABILITY SFX ENGINE
   * ========================================================================== */
  function loadSavedSfxPrefsV251() {
    if (typeof localStorage === 'undefined') return;
    try {
      var raw = localStorage.getItem('lfg_v251_sfx_prefs');
      if (raw) {
        var p = JSON.parse(raw);
        if (typeof p.volume === 'number' && Number.isFinite(p.volume)) {
          v245.sfxVolume = Math.max(0, Math.min(1, p.volume));
        }
        if (typeof p.muted === 'boolean') {
          v245.sfxMuted = p.muted;
        }
      }
    } catch (_) {}
  }

  function saveSfxPrefsV251() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem('lfg_v251_sfx_prefs', JSON.stringify({
        volume: v245.sfxVolume,
        muted: v245.sfxMuted
      }));
    } catch (_) {}
  }

  function ensureCombatSfxAudioContextV251(fromUserGesture) {
    var AC = root.AudioContext || root.webkitAudioContext;
    if (!AC) return null;
    if (!v245.sfxCtx) {
      try { v245.sfxCtx = new AC(); } catch (_) { return null; }
    }
    var ctx = v245.sfxCtx;
    if (ctx.state === 'suspended' && fromUserGesture) {
      try { ctx.resume().catch(function () {}); } catch (_) {}
    }
    if (!v245.sfxNoiseBuf && ctx.sampleRate) {
      try {
        var len = Math.floor(ctx.sampleRate * 0.34);
        var buf = ctx.createBuffer(1, len, ctx.sampleRate);
        var data = buf.getChannelData(0);
        var b0 = 0, b1 = 0, b2 = 0;
        for (var i = 0; i < len; i++) {
          var white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.950 * b2 + white * 0.048;
          data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.24) * 1.35));
        }
        v245.sfxNoiseBuf = buf;
      } catch (_) {}
    }
    return ctx;
  }

  function canPlayCombatSfxBucketV251(bucket, minGapMs) {
    var aud = root.LFGAudio;
    if (v245.sfxMuted || v245.sfxVolume <= 0.01) return false;
    if (aud && aud.muted) return false;
    if (v245.activeSfxVoices >= 7) return false;
    var now = Date.now();
    var prev = v245.sfxLastByBucket[bucket] || 0;
    if (now - prev < (minGapMs || 55)) return false;
    v245.sfxLastByBucket[bucket] = now;
    return true;
  }

  function playProceduralCombatSfxV251(kind, meta) {
    var k = String(kind || 'SWING_BLADE').toUpperCase();
    var gap = (k.indexOf('SKILL') === 0 || k === 'ULTIMATE') ? 75 : 52;
    if (!canPlayCombatSfxBucketV251(k, gap)) return;

    var ctx = ensureCombatSfxAudioContextV251(false);
    if (!ctx || ctx.state !== 'running') return;

    var now = ctx.currentTime;
    var vol = Math.max(0.02, Math.min(0.95, v245.sfxVolume * 0.44));
    var step = (meta && Number(meta.comboStep)) || 1;
    var pitchFinisher = (step === 3) ? 1.14 : (step === 2 ? 1.05 : 1.0);

    var trackVoice = function (oscOrSrc, durSec) {
      v245.activeSfxVoices++;
      setTimeout(function () {
        v245.activeSfxVoices = Math.max(0, v245.activeSfxVoices - 1);
      }, Math.ceil((durSec || 0.25) * 1000) + 30);
      if (oscOrSrc && typeof oscOrSrc.onended !== 'undefined') {
        oscOrSrc.onended = function () {
          try { oscOrSrc.disconnect(); } catch (_) {}
        };
      }
    };

    var fireNoiseSwish = function (filterType, freqStart, freqEnd, qVal, gainPeak, dur) {
      if (!v245.sfxNoiseBuf) return;
      var src = ctx.createBufferSource();
      src.buffer = v245.sfxNoiseBuf;
      var flt = ctx.createBiquadFilter();
      flt.type = filterType || 'bandpass';
      flt.Q.setValueAtTime(qVal || 2.2, now);
      flt.frequency.setValueAtTime(freqStart, now);
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + dur);
      var gn = ctx.createGain();
      gn.gain.setValueAtTime(0.001, now);
      gn.gain.linearRampToValueAtTime(gainPeak, now + Math.min(0.018, dur * 0.22));
      gn.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      src.connect(flt);
      flt.connect(gn);
      gn.connect(ctx.destination);
      src.start(now);
      src.stop(now + dur + 0.01);
      trackVoice(src, dur);
    };

    var fireTone = function (waveType, fStart, fEnd, gainPeak, dur, delaySec) {
      var t0 = now + (delaySec || 0);
      var osc = ctx.createOscillator();
      osc.type = waveType || 'triangle';
      osc.frequency.setValueAtTime(Math.max(30, fStart), t0);
      if (fEnd && fEnd !== fStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(28, fEnd), t0 + dur);
      }
      var gn = ctx.createGain();
      gn.gain.setValueAtTime(0.001, t0);
      gn.gain.linearRampToValueAtTime(gainPeak, t0 + Math.min(0.014, dur * 0.2));
      gn.gain.exponentialRampToValueAtTime(0.0008, t0 + dur);
      osc.connect(gn);
      gn.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.01);
      trackVoice(osc, dur + (delaySec || 0));
    };

    try {
      if (k === 'SWING_SPEAR' || k === 'SWING_BLADE') {
        /* Crisp steel slash + low body thud + metallic ring on 3rd combo hit */
        fireNoiseSwish('bandpass', 1850 * pitchFinisher, 540, 2.4, vol * 0.72, 0.12);
        fireTone('triangle', 210 * pitchFinisher, 68, vol * 0.62, 0.11, 0);
        fireTone('sine', (step === 3 ? 1120 : 860) * pitchFinisher, 410, vol * 0.24, 0.09, 0.01);
      } else if (k === 'SWING_HEAVY_SWORD') {
        /* Heavy Vanguard broadsword / iron rod cleave */
        fireNoiseSwish('bandpass', 1320 * pitchFinisher, 380, 1.9, vol * 0.76, 0.15);
        fireTone('sawtooth', 165 * pitchFinisher, 54, vol * 0.56, 0.14, 0);
        fireTone('triangle', 620, 290, vol * 0.26, 0.11, 0.01);
      } else if (k === 'SWING_ARCANE') {
        /* Magus elemental staff bolt snap */
        fireNoiseSwish('bandpass', 2400 * pitchFinisher, 780, 3.2, vol * 0.54, 0.13);
        fireTone('sine', 680 * pitchFinisher, 220, vol * 0.58, 0.14, 0);
        fireTone('triangle', 1020 * pitchFinisher, 460, vol * 0.25, 0.11, 0.015);
      } else if (k === 'HEAL_CHIME' || k === 'SKILL_HEAL') {
        /* Restorative Sanctuary golden chime */
        fireTone('sine', 523.25, 528, vol * 0.44, 0.24, 0);
        fireTone('triangle', 659.25, 664, vol * 0.36, 0.26, 0.035);
        if (k === 'SKILL_HEAL') {
          fireTone('sine', 783.99, 790, vol * 0.32, 0.30, 0.07);
        }
      } else if (k === 'SKILL_FIRE') {
        /* Dragon-Pyre ignition burst + low ember roar */
        fireNoiseSwish('lowpass', 1450, 240, 1.1, vol * 0.88, 0.26);
        fireTone('sawtooth', 145, 46, vol * 0.64, 0.24, 0);
        fireTone('triangle', 420, 130, vol * 0.34, 0.18, 0.02);
      } else if (k === 'SKILL_LIGHTNING') {
        /* Fulgurite thunder snap + electric crackle */
        fireNoiseSwish('highpass', 1800, 620, 3.6, vol * 0.78, 0.19);
        fireTone('sawtooth', 920, 140, vol * 0.55, 0.16, 0);
        fireTone('square', 480, 190, vol * 0.22, 0.12, 0.03);
      } else if (k === 'SKILL_TANK') {
        /* Vanguard Shield Slam / War-Horn Bastion */
        fireNoiseSwish('bandpass', 980, 280, 2.0, vol * 0.75, 0.20);
        fireTone('sawtooth', 138, 52, vol * 0.70, 0.22, 0);
        fireTone('triangle', 392, 330, vol * 0.38, 0.21, 0.015);
      } else if (k === 'SKILL_PHYSICAL') {
        /* Skirmisher Twin-Fang / Dragoon Spear ability */
        fireNoiseSwish('bandpass', 2250, 640, 2.8, vol * 0.82, 0.16);
        fireTone('sawtooth', 290, 78, vol * 0.62, 0.15, 0);
        fireTone('sine', 1240, 520, vol * 0.30, 0.12, 0.025);
      } else if (k === 'ULTIMATE') {
        /* First-Bell Resonance Cathedral Toll + Sub-Impact */
        fireNoiseSwish('lowpass', 1200, 190, 1.2, vol * 0.86, 0.32);
        fireTone('triangle', 220, 110, vol * 0.72, 0.34, 0);
        fireTone('sine', 440, 436, vol * 0.48, 0.34, 0.01);
        fireTone('sine', 659.25, 654, vol * 0.34, 0.32, 0.04);
      } else if (k === 'PERFECT_BLOCK' || k === 'BLOCK_GUARD') {
        /* Crisp metallic shield clang (+ golden bell overtone on Perfect Fury-Block) */
        fireNoiseSwish('bandpass', 1650, 720, 4.0, vol * 0.66, 0.11);
        fireTone('triangle', 540, 280, vol * 0.54, 0.13, 0);
        if (k === 'PERFECT_BLOCK') {
          fireTone('sine', 880, 884, vol * 0.48, 0.24, 0.015);
          fireTone('sine', 1318.5, 1320, vol * 0.32, 0.22, 0.04);
        }
      } else if (k === 'DODGE_ROLL') {
        fireNoiseSwish('lowpass', 920, 210, 0.9, vol * 0.62, 0.15);
      }
    } catch (_) {}
  }

  function mountSfxVolumeControlInSettingsV251() {
    if (typeof document === 'undefined') return;
    var avPane = document.getElementById('set-pane-av');
    if (!avPane || document.getElementById('v251-sfx-vol-row')) return;

    var row = document.createElement('div');
    row.id = 'v251-sfx-vol-row';
    row.className = 'slot-row';
    row.style.flexWrap = 'wrap';
    row.style.borderColor = 'rgba(250, 204, 21, 0.48)';
    var pct = Math.round(v245.sfxVolume * 100);
    row.innerHTML =
      '<span><strong style="color:#fde047;">Attack &amp; Ability Sound Effects (SFX)</strong>: ' +
      '<strong id="v251-sfx-vol-lbl" style="color:#86efac;">' + (v245.sfxMuted ? 'MUTED' : (pct + '%')) + '</strong></span>' +
      '<div style="display:flex;align-items:center;gap:6px;">' +
        '<input id="v251-sfx-vol-slider" type="range" min="0" max="100" step="2" value="' + pct + '" style="width:128px;accent-color:#facc15;cursor:pointer;" />' +
        '<button type="button" id="v251-sfx-test-btn" class="btn" style="padding:3px 8px;font-size:9.5px;">Test SFX</button>' +
      '</div>';

    var audioSlot = document.getElementById('settings-audio-slot');
    if (audioSlot && audioSlot.parentNode === avPane) {
      avPane.insertBefore(row, audioSlot.nextSibling);
    } else {
      avPane.insertBefore(row, avPane.firstChild);
    }

    var slider = document.getElementById('v251-sfx-vol-slider');
    var lbl = document.getElementById('v251-sfx-vol-lbl');
    slider.addEventListener('input', function () {
      var v = Math.max(0, Math.min(100, Number(slider.value) || 0));
      v245.sfxVolume = v / 100;
      v245.sfxMuted = (v === 0);
      if (lbl) lbl.textContent = v245.sfxMuted ? 'MUTED' : (v + '%');
      saveSfxPrefsV251();
    });
    document.getElementById('v251-sfx-test-btn').addEventListener('click', function () {
      ensureCombatSfxAudioContextV251(true);
      playProceduralCombatSfxV251('SWING_SPEAR', { comboStep: 3 });
    });
  }

  function installCombatAttackAndSkillSfxHooksV251(w) {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    if (CWP && !CWP.__v251CombatSfxHooked) {
      CWP.__v251CombatSfxHooked = true;

      if (typeof CWP.performPrimaryAction === 'function') {
        var prevPrimSfx = CWP.performPrimaryAction;
        CWP.performPrimaryAction = function (heroArg, isAuto) {
          var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
          var isLoc = !!(h && h.isLocal);
          var preCombo = h ? (Number(h.comboStep) || 0) : 0;
          var preMend = h ? (Number(h.__v240NextMendMs) || 0) : 0;
          if (isLoc && !isAuto) {
            v245.combatLungeGraceUntilMs = Date.now() + 480;
          }
          var res = prevPrimSfx.apply(this, arguments);
          if (isLoc && h && !this.pausedByStartMenu) {
            var postCombo = Number(h.comboStep) || 0;
            var swung = (res !== false) && (!isAuto || this.inCombat || postCombo !== preCombo);
            if (h.classId === 'sanctum_cleric') {
              if ((Number(h.__v240NextMendMs) || 0) !== preMend) {
                playProceduralCombatSfxV251('HEAL_CHIME', { comboStep: postCombo || 1 });
              }
            } else if (swung) {
              var sfxKind = h.classId === 'ironclad_vanguard'
                ? 'SWING_HEAVY_SWORD'
                : (h.classId === 'arcane_magus' ? 'SWING_ARCANE' : 'SWING_SPEAR');
              playProceduralCombatSfxV251(sfxKind, { comboStep: postCombo || 1 });
            }
          }
          return res;
        };
      }

      if (typeof CWP.castSkill === 'function') {
        var prevCastSfx = CWP.castSkill;
        CWP.castSkill = function (heroArg, skillId, opts) {
          var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
          var isLoc = !!(h && h.isLocal);
          if (isLoc) {
            v245.combatLungeGraceUntilMs = Date.now() + 650;
          }
          var res = prevCastSfx.apply(this, arguments);
          if (isLoc && res !== false && h && !this.pausedByStartMenu) {
            var sk = (skillId && Eng.SKILL_MAP && Eng.SKILL_MAP.get) ? Eng.SKILL_MAP.get(skillId) : null;
            if (sk && sk.isUltimate) {
              playProceduralCombatSfxV251('ULTIMATE');
            } else if (h.classId === 'sanctum_cleric' || (sk && (sk.vfxElement === 'HEAL' || sk.vfxElement === 'WATER' || sk.vfxElement === 'LIFE'))) {
              playProceduralCombatSfxV251('SKILL_HEAL');
            } else if (sk && sk.vfxElement === 'LIGHTNING') {
              playProceduralCombatSfxV251('SKILL_LIGHTNING');
            } else if (sk && sk.vfxElement === 'FIRE') {
              playProceduralCombatSfxV251('SKILL_FIRE');
            } else if (h.classId === 'ironclad_vanguard') {
              playProceduralCombatSfxV251('SKILL_TANK');
            } else if (h.classId === 'arcane_magus') {
              playProceduralCombatSfxV251('SKILL_FIRE');
            } else {
              playProceduralCombatSfxV251('SKILL_PHYSICAL');
            }
          }
          return res;
        };
      }

      if (typeof CWP.performDefensiveAction === 'function') {
        var prevDefSfx = CWP.performDefensiveAction;
        CWP.performDefensiveAction = function (heroArg, pressed) {
          var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
          var isLoc = !!(h && h.isLocal);
          var preDodge = h ? (Number(h.dodgeTimer) || 0) : 0;
          if (isLoc && pressed) {
            v245.combatLungeGraceUntilMs = Date.now() + 550;
          }
          var res = prevDefSfx.apply(this, arguments);
          if (isLoc && pressed && h && !this.pausedByStartMenu) {
            if ((Number(h.dodgeTimer) || 0) > preDodge + 0.05) {
              playProceduralCombatSfxV251('DODGE_ROLL');
            } else if (h.isBlocking) {
              playProceduralCombatSfxV251('BLOCK_GUARD');
            }
          }
          return res;
        };
      }
    }

    /* Bridge world.callbacks.onSfx so PERFECT_BLOCK, HEAL_CHIME & engine events always sound crisp */
    var world = w || resolveWorld();
    if (world && world.callbacks && !world.callbacks.__v251OnSfxWrapped) {
      world.callbacks.__v251OnSfxWrapped = true;
      var origOnSfx = world.callbacks.onSfx;
      world.callbacks.onSfx = function (sfxCode) {
        var code = String(sfxCode || '').toUpperCase();
        if (code.indexOf('PERFECT') >= 0) playProceduralCombatSfxV251('PERFECT_BLOCK');
        else if (code.indexOf('HEAL') >= 0 || code.indexOf('CHIME') >= 0) playProceduralCombatSfxV251('HEAL_CHIME');
        else if (code.indexOf('DODGE') >= 0) playProceduralCombatSfxV251('DODGE_ROLL');
        else if (code.indexOf('BLOCK') >= 0) playProceduralCombatSfxV251('BLOCK_GUARD');
        if (typeof origOnSfx === 'function') {
          try { return origOnSfx.apply(this, arguments); } catch (_) {}
        }
      };
    }
  }

  /* ==========================================================================
   * (?v=250): ESTATE EXIT PORTAL, MAP FAST TRAVEL & FREEZE GUARD
   * ========================================================================== */
  function getEstateDoorThresholdsV250(spec) {
    var tier = (spec && spec.tier) || 'STARTER';
    var hallR = (spec && Number(spec.hallRadius)) || 16.0;
    if (tier === 'STARTER') {
      return {
        tier: 'STARTER',
        doorMeshZ: 8.54,
        matZ: 7.72,
        promptZ: 6.45,
        walkExitZ: 7.82,
        spawnZ: 4.85,
        halfWidth: 2.35
      };
    }
    if (tier === 'MANOR') {
      return {
        tier: 'MANOR',
        doorMeshZ: 11.12,
        matZ: 10.15,
        promptZ: 8.65,
        walkExitZ: 10.32,
        spawnZ: 6.60,
        halfWidth: 2.75
      };
    }
    var limR = Math.max(14.0, hallR - 1.35);
    return {
      tier: 'PALACE',
      doorMeshZ: limR + 0.55,
      matZ: limR - 0.75,
      promptZ: limR - 2.35,
      walkExitZ: limR - 0.38,
      spawnZ: Math.min(12.5, hallR * 0.44),
      halfWidth: 3.15
    };
  }

  function flushOrphanedJoystickAndPanPointersV250(preserveActiveTouch) {
    if (typeof document === 'undefined') return;
    var perf = root.LFGLaunchFixV241 && root.LFGLaunchFixV241.perfState;
    if (!preserveActiveTouch && perf) {
      perf.joyActiveTouchId = null;
      perf.joyVecX = 0;
      perf.joyVecZ = 0;
    }

    var jz = document.getElementById('joystick-zone');
    var cz = document.getElementById('camera-pan-zone');
    var jk = document.getElementById('joystick-knob');

    if (typeof PointerEvent === 'function') {
      var pids = [0, 1, 2, 3, 4, 5, 6, 7, 8];
      for (var ti = 0; ti < v245.trackedPointerIds.length; ti++) {
        var tPid = v245.trackedPointerIds[ti];
        if (pids.indexOf(tPid) === -1) pids.push(tPid);
      }
      var targets = [jz, cz, root];
      for (var elIdx = 0; elIdx < targets.length; elIdx++) {
        var el = targets[elIdx];
        if (!el || typeof el.dispatchEvent !== 'function') continue;
        for (var pi = 0; pi < pids.length; pi++) {
          try {
            el.dispatchEvent(new PointerEvent('pointercancel', { pointerId: pids[pi], bubbles: true }));
          } catch (_) {}
        }
      }
    }

    if (!preserveActiveTouch) {
      v245.trackedPointerIds.length = 0;
      if (jk) jk.style.transform = 'translate3d(0px,0px,0)';
      var w = resolveWorld();
      var lh = w && w.getLocalHero ? w.getLocalHero() : null;
      if (lh) {
        lh.moveX = 0;
        lh.moveZ = 0;
      }
    }
  }

  function installTouchAndModalFreezeGuardsV250() {
    if (typeof document === 'undefined' || root.__v250FreezeGuardsInstalled) return;
    root.__v250FreezeGuardsInstalled = true;

    var wakeAudioOnGesture = function () {
      v245.audioEverUnlocked = true;
      ensureCombatSfxAudioContextV251(true);
      var aud = root.LFGAudio;
      if (aud && !aud.unlocked) {
        aud.unlocked = true;
      }
    };

    root.addEventListener('pointerdown', function (ev) {
      wakeAudioOnGesture();
      if (ev && typeof ev.pointerId === 'number') {
        if (v245.trackedPointerIds.indexOf(ev.pointerId) === -1) {
          v245.trackedPointerIds.push(ev.pointerId);
          if (v245.trackedPointerIds.length > 10) v245.trackedPointerIds.shift();
        }
      }
    }, true);

    root.addEventListener('touchstart', wakeAudioOnGesture, { capture: true, passive: true });
    root.addEventListener('keydown', wakeAudioOnGesture, true);

    root.addEventListener('blur', function () {
      flushOrphanedJoystickAndPanPointersV250(false);
    });

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        flushOrphanedJoystickAndPanPointersV250(false);
      }
    });

    var jz = document.getElementById('joystick-zone');
    if (jz && !jz.__v250TouchResetBound) {
      jz.__v250TouchResetBound = true;
      jz.addEventListener('touchstart', function (ev) {
        if (ev && ev.touches && ev.touches.length === 1) {
          flushOrphanedJoystickAndPanPointersV250(true);
        }
      }, { capture: true, passive: true });
    }
  }

  function injectFallbackJoystickMovementWithLiveCameraV250(world) {
    if (!world || world.pausedByStartMenu) return;
    var perf = root.LFGLaunchFixV241 && root.LFGLaunchFixV241.perfState;
    if (!perf || perf.joyActiveTouchId === null) return;
    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh || lh.hp <= 0) return;

    if (Date.now() - (perf.joyLastEventMs || 0) > 4000 && Math.hypot(perf.joyVecX || 0, perf.joyVecZ || 0) < 0.08) {
      perf.joyActiveTouchId = null;
      return;
    }

    if (Math.hypot(Number(lh.moveX) || 0, Number(lh.moveZ) || 0) < 0.05 &&
        Math.hypot(perf.joyVecX || 0, perf.joyVecZ || 0) > 0.10) {
      var cam = resolveLiveCamera();
      var camYaw = 0;
      if (cam && cam.matrixWorld && cam.matrixWorld.elements) {
        var me = cam.matrixWorld.elements;
        camYaw = Math.atan2(me[8], me[10]);
      }
      var jx = perf.joyVecX || 0;
      var jz = perf.joyVecZ || 0;
      var cosY = Math.cos(camYaw);
      var sinY = Math.sin(camYaw);
      lh.moveX = jx * cosY + jz * sinY;
      lh.moveZ = -jx * sinY + jz * cosY;
    }
  }

  function syncHomeSanctumPropsAnd3dExitDoorV250() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var wm = resolveWorldMgr();
    var T = root.THREE;
    if (!w || w.zone !== 'HOME' || !wm || !wm.lastWorldGroup || !T) return;

    var wg = wm.lastWorldGroup;
    var E18 = root.LFGEstates18;
    var spec = (E18 && typeof E18.getActiveEstateSpec === 'function') ? E18.getActiveEstateSpec(w, ss) : null;
    var th = getEstateDoorThresholdsV250(spec);
    var pal = (spec && spec.palette) || ['#1e3a8a', '#d4af37', '#334155'];
    var estKey = ((spec && spec.estateId) || 'EST_01_STARTER_QUARTERS') + ':' + th.tier;

    var sanctumGrp = wg.getObjectByName('LFG_V100_GothicSanctumAmenities');
    if (sanctumGrp && Array.isArray(sanctumGrp.children)) {
      if (th.tier === 'STARTER') {
        for (var si = 0; si < sanctumGrp.children.length; si++) {
          var sch = sanctumGrp.children[si];
          if (!sch) continue;
          if (sch.isInstancedMesh) {
            sch.visible = false;
          } else if (sch.isGroup && Math.abs(sch.position.x - (-4.4)) < 0.2 && Math.abs(sch.position.z - 8.4) < 0.3) {
            sch.position.set(-5.8, 0, 0.8);
          } else if (sch.isMesh && Math.abs(sch.position.z - (-8.6)) < 0.25) {
            sch.position.z = -6.55;
            if (Math.abs(sch.position.x) > 6.8) {
              sch.position.x = sch.position.x * 0.82;
            }
          }
        }
      } else {
        for (var mi = 0; mi < sanctumGrp.children.length; mi++) {
          if (sanctumGrp.children[mi] && sanctumGrp.children[mi].isInstancedMesh) {
            sanctumGrp.children[mi].visible = true;
          }
        }
      }
    }

    var existingPortal = wg.getObjectByName('LFG_V250_EstateExitPortal');
    if (existingPortal && existingPortal.userData && existingPortal.userData.estKey === estKey) {
      return;
    }
    if (existingPortal) {
      wg.remove(existingPortal);
    }

    var portal = new T.Group();
    portal.name = 'LFG_V250_EstateExitPortal';
    portal.userData = { estKey: estKey };

    var stoneMat = new T.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.56, metalness: 0.12 });
    var woodDoorMat = new T.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.62, metalness: 0.14 });
    var goldTrimMat = new T.MeshStandardMaterial({
      color: new T.Color(pal[1] || '#d4af37'),
      emissive: new T.Color('#78350f'),
      emissiveIntensity: 0.28,
      roughness: 0.26,
      metalness: 0.86
    });

    var doorFrame = new T.Group();
    doorFrame.position.set(0, 0, th.doorMeshZ);

    var jambL = new T.Mesh(new T.BoxGeometry(0.46, 3.45, 0.58), stoneMat);
    jambL.position.set(-1.95, 1.725, 0);
    var jambR = jambL.clone();
    jambR.position.x = 1.95;

    var lintel = new T.Mesh(new T.BoxGeometry(4.55, 0.48, 0.66), stoneMat);
    lintel.position.set(0, 3.62, 0);
    var lintelGold = new T.Mesh(new T.BoxGeometry(4.62, 0.12, 0.70), goldTrimMat);
    lintelGold.position.set(0, 3.36, 0);

    var leafL = new T.Mesh(new T.BoxGeometry(1.68, 3.28, 0.20), woodDoorMat);
    leafL.position.set(-0.86, 1.64, 0.04);
    var leafR = leafL.clone();
    leafR.position.x = 0.86;

    var seamGold = new T.Mesh(new T.BoxGeometry(0.08, 3.28, 0.24), goldTrimMat);
    seamGold.position.set(0, 1.64, 0.04);
    var ringL = new T.Mesh(new T.TorusGeometry(0.13, 0.03, 8, 18), goldTrimMat);
    ringL.position.set(-0.26, 1.48, -0.10);
    var ringR = ringL.clone();
    ringR.position.x = 0.26;

    doorFrame.add(jambL, jambR, lintel, lintelGold, leafL, leafR, seamGold, ringL, ringR);

    if (typeof document !== 'undefined') {
      var cv = document.createElement('canvas');
      cv.width = 256;
      cv.height = 64;
      var g = cv.getContext('2d');
      if (g) {
        g.fillStyle = 'rgba(14, 11, 26, 0.95)';
        g.fillRect(3, 3, 250, 58);
        g.strokeStyle = '#facc15';
        g.lineWidth = 4;
        g.strokeRect(5, 5, 246, 54);
        g.fillStyle = '#fde047';
        g.font = 'bold 17px Georgia, serif';
        g.textAlign = 'center';
        g.fillText('EXIT TO COURTYARD', 128, 28);
        g.fillStyle = '#86efac';
        g.font = 'bold 13px sans-serif';
        g.fillText('Walk Through or Press [F]', 128, 48);
      }
      var signTex = new T.CanvasTexture(cv);
      var signMesh = new T.Mesh(
        new T.PlaneGeometry(2.65, 0.66),
        new T.MeshBasicMaterial({ map: signTex, transparent: true, side: T.DoubleSide })
      );
      signMesh.rotation.y = Math.PI;
      signMesh.position.set(0, 2.78, -0.34);
      doorFrame.add(signMesh);
    }

    var matGlow = new T.Mesh(
      new T.PlaneGeometry(3.4, 1.35),
      new T.MeshBasicMaterial({
        color: 0xfacc15,
        transparent: true,
        opacity: 0.26,
        side: T.DoubleSide,
        depthWrite: false
      })
    );
    matGlow.rotation.x = -Math.PI * 0.5;
    matGlow.position.set(0, 0.035, th.matZ);

    var matBorder = new T.Mesh(
      new T.RingGeometry(0.72, 0.90, 24),
      new T.MeshBasicMaterial({
        color: 0x4ade80,
        transparent: true,
        opacity: 0.72,
        side: T.DoubleSide,
        depthWrite: false
      })
    );
    matBorder.rotation.x = -Math.PI * 0.5;
    matBorder.position.set(0, 0.042, th.matZ);

    portal.add(doorFrame, matGlow, matBorder);
    wg.add(portal);
    v245.homePortalEstateId = estKey;
  }

  function positionPartyInCourtyardV250(w, spawnX, spawnZ, faceYaw) {
    if (!w) return;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (lh) {
      lh.isBlocking = false;
      lh.actionState = null;
      lh.pendingCast = null;
      lh.moveX = 0; lh.moveZ = 0;
      lh.vx = 0; lh.vz = 0;
      lh.x = spawnX; lh.z = spawnZ;
      lh.prevX = spawnX; lh.prevZ = spawnZ;
      lh._renderX = spawnX; lh._renderZ = spawnZ;
      if (Number.isFinite(faceYaw)) {
        lh.yaw = faceYaw;
        lh.prevYaw = faceYaw;
      }
    }
    if (Array.isArray(w.party)) {
      var offs = [[-2.0, 2.0], [2.0, 2.0], [0.0, 3.0]];
      var oi = 0;
      for (var i = 0; i < w.party.length; i++) {
        var m = w.party[i];
        if (!m || m.isLocal) continue;
        var pt = offs[oi % offs.length];
        oi++;
        var gx = spawnX + pt[0];
        var gz = spawnZ + pt[1];
        m.x = gx; m.z = gz;
        m.prevX = gx; m.prevZ = gz;
        m._renderX = gx; m._renderZ = gz;
        m.vx = 0; m.vz = 0;
      }
    }
    var LF = root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state;
    if (LF) LF.compState = {};
  }

  function exitHomeEstateToCourtyardV250(viaFastTravelRegionId) {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!w || v245.homeExitInProgress) return false;
    v245.homeExitInProgress = true;

    try {
      flushOrphanedJoystickAndPanPointersV250(false);

      if (typeof document !== 'undefined') {
        var furnBar = document.getElementById('furniture-studio-bar');
        if (furnBar && furnBar.classList.contains('active')) {
          var dn = document.getElementById('v100-s10d-done-btn') || document.getElementById('furn-done-btn');
          if (dn) { try { dn.click(); } catch (_) {} }
          furnBar.classList.remove('active');
        }
        var ctxBtn = document.getElementById('context-action-pill');
        if (ctxBtn) {
          ctxBtn.dataset.v250HomeExit = '';
          ctxBtn.dataset.v091HomeExit = '';
          ctxBtn.style.display = 'none';
        }
        ['v086-world-map-modal', 'estate-modal', 'settings-modal'].forEach(function (mid) {
          var m = document.getElementById(mid);
          if (m) m.classList.remove('active');
        });
        var dr = document.getElementById('hud-menu-drawer');
        if (dr) dr.classList.remove('open');
      }

      if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.endEstateTourIfActive === 'function') {
        root.LFGPatchV086_HudWorld.endEstateTourIfActive(true);
      }

      var E18 = root.LFGEstates18;
      var spec = (E18 && typeof E18.getActiveEstateSpec === 'function') ? E18.getActiveEstateSpec(w, ss) : null;
      var destRegId = viaFastTravelRegionId || (spec && spec.regionId) || w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

      var Eng = root.LFGEngine;
      var rg = Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[destRegId];
      w.currentRegionId = destRegId;
      if (ss && ss.profile) {
        if (rg && rg.cityId) ss.profile.activeCityId = rg.cityId;
        if (ss.profile.estates && ss.profile.estates.discoveredRegions) {
          ss.profile.estates.discoveredRegions[destRegId] = true;
        }
      }

      w.inCombat = false;
      w.enemies = [];
      if (Array.isArray(w.telegraphs)) w.telegraphs.length = 0;

      if (typeof w.enterCamp === 'function') {
        w.enterCamp();
      } else {
        w.zone = 'CAMP';
        if (w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
          w.callbacks.onZoneChange('CAMP');
        }
      }

      var spawnX = -4.8;
      var spawnZ = 4.6;
      var faceYaw = 0;
      if (!viaFastTravelRegionId && spec && spec.doorPos && spec.regionId === destRegId) {
        var dLen = Math.hypot(spec.doorPos.x, spec.doorPos.z) || 1;
        spawnX = spec.doorPos.x - (spec.doorPos.x / dLen) * 2.4;
        spawnZ = spec.doorPos.z - (spec.doorPos.z / dLen) * 2.4;
        faceYaw = Math.atan2(-spec.doorPos.x, -spec.doorPos.z);
      }

      positionPartyInCourtyardV250(w, spawnX, spawnZ, faceYaw);
      v245.lastKnownZone = 'CAMP';
      v245.rebuiltForCurrentCampVisit = true;
      forceRebuildCampCourtyardAndNpcsV245();
      deduplicateEstatesAndSyncHomeZoneV245();

      var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
      if (LF && typeof LF.saveAllProgressNow === 'function') {
        LF.saveAllProgressNow(true);
      } else if (ss && typeof ss.save === 'function') {
        ss.save();
      }

      if (typeof document !== 'undefined') {
        var cityLbl = (rg && rg.cityName) || (spec && spec.cityName) || 'Ashenhold Sanctuary';
        var toast = document.getElementById('combat-toast');
        if (toast) {
          toast.textContent = viaFastTravelRegionId
            ? ('[WAYSTONE FAST TRAVEL] Arrived at ' + cityLbl + '!')
            : ('Stepped out of ' + ((spec && spec.name) || 'Charter Estate') + ' into ' + cityLbl + ' Courtyard.');
          toast.style.display = 'block';
        }
      }
      return true;
    } finally {
      v245.homeExitInProgress = false;
    }
  }

  function executeAuthoritativeFastTravelV250(regionId) {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var Eng = root.LFGEngine;
    if (!w || !ss) return false;

    var targetReg = regionId || w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    if (w.inCombat) {
      var tCombat = typeof document !== 'undefined' ? document.getElementById('combat-toast') : null;
      if (tCombat) {
        tCombat.textContent = 'Cannot Fast Travel during active combat!';
        tCombat.style.display = 'block';
      }
      return false;
    }

    var reqLv = v245.regionMinLevels[targetReg] || 1;
    var heroLv = getActiveHeroLevelV250(ss);
    var rg = Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[targetReg];
    var cityTitle = (rg && rg.cityName) || 'Capital Sanctuary';

    if (heroLv < reqLv) {
      var tLock = typeof document !== 'undefined' ? document.getElementById('combat-toast') : null;
      if (tLock) {
        tLock.textContent = '[LOCKED] ' + cityTitle + ' unlocks at Hero Lv.' + reqLv + '+ (currently Lv.' + heroLv + ').';
        tLock.style.display = 'block';
      }
      return false;
    }

    if (w.zone === 'HOME') {
      return exitHomeEstateToCourtyardV250(targetReg);
    }

    if (w.zone === 'DUNGEON') {
      w.inCombat = false;
      if (Array.isArray(w.enemies)) w.enemies = [];
      purgeAllDungeonMeshesAndTargetHudV245(w);
    }

    flushOrphanedJoystickAndPanPointersV250(false);
    if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.endEstateTourIfActive === 'function') {
      root.LFGPatchV086_HudWorld.endEstateTourIfActive(true);
    }

    w.currentRegionId = targetReg;
    if (ss.profile) {
      if (rg && rg.cityId) ss.profile.activeCityId = rg.cityId;
      if (ss.profile.estates && ss.profile.estates.discoveredRegions) {
        ss.profile.estates.discoveredRegions[targetReg] = true;
      }
    }

    if (typeof w.enterCamp === 'function') {
      w.enterCamp();
    } else {
      w.zone = 'CAMP';
      if (w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
        w.callbacks.onZoneChange('CAMP');
      }
    }

    positionPartyInCourtyardV250(w, -4.8, 4.6, 0);
    v245.lastKnownZone = 'CAMP';
    v245.rebuiltForCurrentCampVisit = true;
    forceRebuildCampCourtyardAndNpcsV245();

    if (typeof document !== 'undefined') {
      ['v086-world-map-modal', 'settings-modal', 'estate-modal'].forEach(function (mid) {
        var m = document.getElementById(mid);
        if (m) m.classList.remove('active');
      });
      var dr = document.getElementById('hud-menu-drawer');
      if (dr) dr.classList.remove('open');
      var toast = document.getElementById('combat-toast');
      if (toast) {
        toast.textContent = '[WAYSTONE FAST TRAVEL] Arrived at ' + cityTitle + '!';
        toast.style.display = 'block';
      }
    }

    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    if (LF && typeof LF.saveAllProgressNow === 'function') {
      LF.saveAllProgressNow(true);
    } else if (typeof ss.save === 'function') {
      ss.save();
    }
    return true;
  }

  function syncHomeExitHudPillAndWalkTriggerV250() {
    if (typeof document === 'undefined') return;
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var inHome = !!(w && w.zone === 'HOME' && !isStartMenuOpen());

    var leaveBtn = document.getElementById('v250-leave-estate-hud-btn');
    if (!leaveBtn && document.body) {
      leaveBtn = document.createElement('button');
      leaveBtn.type = 'button';
      leaveBtn.id = 'v250-leave-estate-hud-btn';
      leaveBtn.className = 'btn primary';
      leaveBtn.innerHTML = '&#10140; Exit Estate to Courtyard';
      leaveBtn.addEventListener('click', function (ev) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        exitHomeEstateToCourtyardV250(null);
      }, true);
      document.body.appendChild(leaveBtn);
    }
    if (leaveBtn) {
      leaveBtn.classList.toggle('active', inHome);
    }

    if (!inHome) return;

    syncHomeSanctumPropsAnd3dExitDoorV250();

    var E18 = root.LFGEstates18;
    var spec = (E18 && typeof E18.getActiveEstateSpec === 'function') ? E18.getActiveEstateSpec(w, ss) : null;
    var th = getEstateDoorThresholdsV250(spec);
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return;

    var qPill = document.getElementById('focused-quest-pill');
    if (qPill) {
      var homeTip = 'Primary Estate: Walk Out South Door or Tap [Exit Estate] | Hearth (+25% XP)';
      if (qPill.textContent !== homeTip) {
        qPill.__v241AllowAuthWrite = true;
        try { qPill.textContent = homeTip; } finally { qPill.__v241AllowAuthWrite = false; }
      }
    }

    var furnBar = document.getElementById('furniture-studio-bar');
    var editingDecor = !!(furnBar && furnBar.classList.contains('active'));
    var nearDoor = (!editingDecor && Math.abs(lh.x || 0) <= th.halfWidth + 1.15 && (lh.z || 0) >= th.promptZ);

    var ctxBtn = document.getElementById('context-action-pill');
    if (ctxBtn) {
      if (nearDoor) {
        var cityNm = (spec && spec.cityName) ? (spec.cityName + ' ') : '';
        var exitLbl = 'Exit ' + cityNm + 'Estate to Courtyard [F]';
        ctxBtn.dataset.v250HomeExit = '1';
        if (ctxBtn.textContent !== exitLbl) ctxBtn.textContent = exitLbl;
        if (ctxBtn.style.display === 'none') ctxBtn.style.display = 'inline-flex';
      } else if (ctxBtn.dataset.v250HomeExit === '1') {
        ctxBtn.dataset.v250HomeExit = '';
        if (/Exit .*Estate to Courtyard/i.test(ctxBtn.textContent || '')) {
          ctxBtn.style.display = 'none';
        }
      }
    }

    var modalOpen = !!document.querySelector('.modal-backdrop.active');
    if (!editingDecor && !modalOpen && (Date.now() - (v245.homeEnteredAtMs || 0)) > 1650) {
      var pushingSouth = ((Number(lh.moveZ) || 0) > 0.12) || ((Number(lh.vz) || 0) > 0.12);
      if (Math.abs(lh.x || 0) <= th.halfWidth && (lh.z || 0) >= th.walkExitZ && pushingSouth) {
        exitHomeEstateToCourtyardV250(null);
      }
    }
  }

  function installEstateAndWorldMapPatchesV250() {
    var HW = root.LFGPatchV086_HudWorld;
    if (HW && HW.fastTravelToCapitalShrine !== executeAuthoritativeFastTravelV250) {
      HW.fastTravelToCapitalShrine = executeAuthoritativeFastTravelV250;
    }

    var QN = root.LFGQuestsNpcs;
    if (QN && QN.state && !QN.state.__v250NoDupMapQuest) {
      QN.state.__v250NoDupMapQuest = true;
      QN.state.npcs = [{ x: 0, z: 0, regionId: '__V250_SUPPRESS_DUP_MAP_MARKER__' }];
    }

    var E18 = root.LFGEstates18;
    if (E18 && typeof E18.enter3dEstateInstance === 'function' && !E18.__v250EnterWrapped) {
      E18.__v250EnterWrapped = true;
      var origEnterEst = E18.enter3dEstateInstance;
      E18.enter3dEstateInstance = function (estateId) {
        flushOrphanedJoystickAndPanPointersV250(false);
        var ok = origEnterEst.apply(this, arguments);
        if (ok) {
          v245.homeEnteredAtMs = Date.now();
          v245.lastKnownZone = 'HOME';
          var w = resolveWorld();
          var ss = resolveSaveStore();
          var spec = E18.getActiveEstateSpec ? E18.getActiveEstateSpec(w, ss) : null;
          var th = getEstateDoorThresholdsV250(spec);
          var lh = w && w.getLocalHero ? w.getLocalHero() : null;
          if (lh) {
            lh.x = 0; lh.z = th.spawnZ;
            lh.prevX = 0; lh.prevZ = th.spawnZ;
            lh._renderX = 0; lh._renderZ = th.spawnZ;
            lh.yaw = Math.PI; lh.prevYaw = Math.PI;
          }
          syncHomeSanctumPropsAnd3dExitDoorV250();
        }
        return ok;
      };
    }

    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && typeof CWP.getNearestContextInteractable === 'function' && !CWP.__v250HomeExitCtxWrapped) {
      CWP.__v250HomeExitCtxWrapped = true;
      var prevGetCtx = CWP.getNearestContextInteractable;
      CWP.getNearestContextInteractable = function () {
        if (this.zone === 'HOME' && !this.pausedByStartMenu && !this.inCombat) {
          var lh = this.getLocalHero ? this.getLocalHero() : null;
          if (lh) {
            var spec = (E18 && E18.getActiveEstateSpec) ? E18.getActiveEstateSpec(this, this.saveStore) : null;
            var th = getEstateDoorThresholdsV250(spec);
            if (Math.abs(lh.x || 0) <= th.halfWidth + 1.15 && (lh.z || 0) >= th.promptZ) {
              return {
                id: 'V250_HOME_EXIT',
                label: 'Exit ' + ((spec && spec.cityName) ? (spec.cityName + ' ') : '') + 'Estate to Courtyard [F]'
              };
            }
          }
        }
        return prevGetCtx.apply(this, arguments);
      };
    }

    if (typeof document !== 'undefined') {
      var mapModal = document.getElementById('v086-world-map-modal');
      if (mapModal && mapModal.classList.contains('active')) {
        var wNow = resolveWorld();
        var ssNow = resolveSaveStore();
        if (wNow && wNow.zone === 'HOME') {
          var specNow = (E18 && E18.getActiveEstateSpec) ? E18.getActiveEstateSpec(wNow, ssNow) : null;
          var herePill = document.getElementById('v086-map-here-pill');
          if (herePill) {
            var wantHere = 'Here: ' + ((specNow && specNow.name) || 'Primary Estate') + ' (Inside Estate)';
            if (herePill.textContent !== wantHere) herePill.textContent = wantHere;
          }
          var strip = document.getElementById('v086-map-action-strip');
          if (strip && !document.getElementById('v250-map-leave-estate-btn')) {
            var exitMapBtn = document.createElement('button');
            exitMapBtn.type = 'button';
            exitMapBtn.id = 'v250-map-leave-estate-btn';
            exitMapBtn.className = 'btn primary';
            exitMapBtn.style.cssText = 'border-color:#4ade80;background:linear-gradient(135deg,#065f46,#059669);';
            exitMapBtn.textContent = 'Exit Estate to Courtyard';
            exitMapBtn.addEventListener('click', function (ev) {
              ev.stopImmediatePropagation();
              ev.preventDefault();
              exitHomeEstateToCourtyardV250(null);
            }, true);
            strip.insertBefore(exitMapBtn, strip.firstChild);
          }
        }
      }
    }
  }

  /* ==========================================================================
   * CANONICAL 12-EMBLEM STATUS SVG CATALOG (1:1 HUD & SETTINGS GLOSSARY)
   * ========================================================================== */
  var STATUS_EMBLEM_CATALOG_V245 = [
    {
      key: 'TAUNTED', code: 'AGGRO', aliases: ['TAUNTED', 'TAUNT', 'TNT', 'AGGRO'],
      title: 'Taunted (Vanguard Aggro Lock)', col: '#fca5a5', bg: 'rgba(153, 27, 27, 0.95)', bdr: '#f87171',
      desc: 'Compels the enemy to focus attacks onto the Ironclad Vanguard Tank while active.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7 1L2 3v3.8c0 3.1 2.1 5.5 5 6.4 2.9-.9 5-3.3 5-6.4V3L7 1z"/></svg>'
    },
    {
      key: 'EXPOSED', code: 'EXP', aliases: ['EXPOSED', 'POSTURE_BROKEN', 'BOSS_TOPPLED', 'TOPPLED', 'STUN'],
      title: 'Posture Broken / Exposed (+35% DMG)', col: '#fde047', bg: 'rgba(120, 53, 15, 0.96)', bdr: '#facc15',
      desc: 'Foe posture is shattered and toppled, increasing all incoming party damage by +35%.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><polygon points="7,0.8 9,5 13.2,7 9,9 7,13.2 5,9 0.8,7 5,5"/></svg>'
    },
    {
      key: 'ARMOR_BROKEN', code: 'BRK', aliases: ['ARMOR_BROKEN', 'SUNDER', 'SUNDERED', 'SUND', 'SNDR', 'BRK', 'BREACH'],
      title: 'Armor Sundered (Breach)', col: '#e2e8f0', bg: 'rgba(30, 41, 59, 0.96)', bdr: '#94a3b8',
      desc: 'Cracks physical and elemental armor resistance, amplifying direct hit damage.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 1.4L2.4 3.3v3.5c0 2.9 2 5.1 4.6 5.9 2.6-.8 4.6-3 4.6-5.9V3.3L7 1.4z"/><path d="M4.3 3.4l5.2 7.2"/></svg>'
    },
    {
      key: 'BURNING', code: 'BRN', aliases: ['BURNING', 'BURN', 'BRN', 'PYRE', 'CINDER'],
      title: 'Burning (Solar / Pyre DoT)', col: '#fdba74', bg: 'rgba(124, 45, 18, 0.95)', bdr: '#f97316',
      desc: 'Sears the target with periodic Fire damage over time (stacks up to x3).',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7.4 1.2C9.8 4 11 6.4 9.8 9.4 9 11.4 7.4 12.6 5.6 12.4 3.6 12.1 2.4 10.2 3 8c.4-1.4 1.5-2.3 2-3.5.7 1 .9 1.7 1.5 2-.3-1.8.1-3.6.9-5.3z"/></svg>'
    },
    {
      key: 'BLEED', code: 'BLD', aliases: ['BLEED', 'BLEEDING', 'BLD', 'REND'],
      title: 'Bleeding (Serrated Wound DoT)', col: '#fda4af', bg: 'rgba(136, 19, 55, 0.95)', bdr: '#fb7185',
      desc: 'Inflicts rapid Physical bleed damage ticks over time (stacks up to x3).',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7 1.4C7 1.4 2.8 6.2 2.8 9a4.2 4.2 0 0 0 8.4 0C11.2 6.2 7 1.4 7 1.4z"/></svg>'
    },
    {
      key: 'VENOM', code: 'PSN', aliases: ['VENOM', 'POISON', 'POISONED', 'VNM', 'PSN', 'TOXIN'],
      title: 'Venom / Poison (Mire Toxin DoT)', col: '#86efac', bg: 'rgba(6, 78, 59, 0.95)', bdr: '#34d399',
      desc: 'Corrosive marsh venom dealing periodic Nature damage and dulling target recovery.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><circle cx="7" cy="5.8" r="4.3"/><rect x="5" y="9.3" width="4" height="2.7" rx="0.8"/></svg>'
    },
    {
      key: 'SHOCKED', code: 'SHK', aliases: ['SHOCKED', 'SHOCK', 'SHK', 'CONCUSSED', 'FULGURITE'],
      title: 'Shocked (Fulgurite Concussion)', col: '#7dd3fc', bg: 'rgba(12, 74, 110, 0.95)', bdr: '#38bdf8',
      desc: 'Arc-lightning concussion increasing critical strike vulnerability and static splash.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><polygon points="8.4,1 3.2,7.6 6.8,7.6 5.4,13 10.8,6.2 7.2,6.2"/></svg>'
    },
    {
      key: 'WEAKENED', code: 'WKN', aliases: ['WEAKENED', 'WEAK', 'WKN', 'MAIMED', 'CHILLED'],
      title: 'Weakened (Maimed Power)', col: '#d8b4fe', bg: 'rgba(76, 29, 149, 0.95)', bdr: '#c084fc',
      desc: 'Reduces the afflicted target\'s outgoing physical and magical attack damage.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 2v10M3.5 8.5L7 12l3.5-3.5"/></svg>'
    },
    {
      key: 'ROOTED', code: 'ROT', aliases: ['ROOTED', 'ROOT', 'ROT', 'SNARED', 'PINNED'],
      title: 'Rooted / Pinned (Movement Lock)', col: '#fde68a', bg: 'rgba(69, 26, 3, 0.95)', bdr: '#d97706',
      desc: 'Pins the target in place or heavily snares stride speed for a short window.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="7" cy="7" r="4.8"/><path d="M3 7h8"/></svg>'
    },
    {
      key: 'WARD', code: 'WRD', aliases: ['WARD', 'WRD', 'SHIELD', 'BARRIER', 'AEGIS'],
      title: 'Sanctuary Ward (Damage Barrier)', col: '#5eead4', bg: 'rgba(19, 78, 74, 0.95)', bdr: '#2dd4bf',
      desc: 'Protective barrier absorbing incoming damage before Health is lost.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 1.3L2.2 3.5v3.4c0 3.1 2.1 5.3 4.8 6.1 2.7-.8 4.8-3 4.8-6.1V3.5L7 1.3z"/><circle cx="7" cy="6.8" r="1.9" fill="currentColor"/></svg>'
    },
    {
      key: 'ZEAL', code: 'ZEAL', aliases: ['ZEAL', 'CHOIR_ZEAL', 'EMPOWER', 'BLESSED'],
      title: 'Choir Zeal (+15% Squad Power)', col: '#fef08a', bg: 'rgba(113, 63, 18, 0.95)', bdr: '#facc15',
      desc: 'Sanctum Cleric empowerment granting +15% Squad Power and bonus sustain for 5.5s.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7 1.5a3.5 3.5 0 0 1 3.5 3.5v3.2l1.2 1.4H2.3l1.2-1.4V5A3.5 3.5 0 0 1 7 1.5z"/><circle cx="7" cy="11.6" r="1.3"/></svg>'
    },
    {
      key: 'CRIT_STEALTH', code: 'CRT / STH', aliases: ['CRT', 'CRIT', 'SURGE', 'STH', 'STEALTH', 'VEIL', 'CLOAK'],
      title: 'Critical Surge & Shadow Veil', col: '#a7f3d0', bg: 'rgba(6, 95, 70, 0.95)', bdr: '#4ade80',
      desc: 'Elevates critical hit rating or cloaks the Outrider for a +14% flanking ambush.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2.5 11.5L11.5 2.5M8 2.5h3.5V6"/><path d="M2.5 7.5l4 4"/></svg>'
    }
  ];

  var STATUS_BY_ALIAS_V245 = {};
  for (var si0 = 0; si0 < STATUS_EMBLEM_CATALOG_V245.length; si0++) {
    var entry0 = STATUS_EMBLEM_CATALOG_V245[si0];
    STATUS_BY_ALIAS_V245[entry0.key] = entry0;
    STATUS_BY_ALIAS_V245[entry0.code] = entry0;
    for (var ai0 = 0; ai0 < entry0.aliases.length; ai0++) {
      STATUS_BY_ALIAS_V245[entry0.aliases[ai0]] = entry0;
    }
  }

  /* ==========================================================================
   * MASTER CSS: FULL-WIDTH ESTATES, TOME MERGE, COMPASS, INLINE TRIAD & EMBLEMS
   * ========================================================================== */
  function injectAlphaV245Styles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-alpha-v245-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-alpha-v245-styles';
    st.textContent = [
      'html body .v245-ally-res-drawer {',
      '  display: none; flex-direction: column; gap: 2px; margin-top: 3px; width: 100%;',
      '}',
      'html body .v245-ally-res-open > .v245-ally-res-drawer,',
      'html body .v245-ally-res-open .v245-ally-res-drawer {',
      '  display: flex !important;',
      '}',
      'html body .v243-ally-res-wrap { display: none !important; }',

      'html body #v100-clean-party-list ~ #party-frames,',
      'html body #party-frames-wrap:has(#v100-clean-party-list) #party-frames {',
      '  display: none !important; visibility: hidden !important; pointer-events: none !important;',
      '}',

      'html body #compass-ribbon {',
      '  top: max(10px, calc(8px + env(safe-area-inset-top, 0px))) !important;',
      '  height: 28px !important; min-height: 28px !important;',
      '  padding: 0 14px !important; line-height: 1.18 !important;',
      '  display: flex !important; align-items: center !important; justify-content: center !important;',
      '  overflow: hidden !important;',
      '}',
      'html body #compass-track-inner {',
      '  display: inline-flex !important; align-items: center !important; justify-content: center !important;',
      '  line-height: 1.18 !important; padding-top: 1px !important; white-space: nowrap !important;',
      '  max-width: 100% !important; overflow: hidden !important; text-overflow: ellipsis !important;',
      '}',
      'html body #focused-quest-pill {',
      '  top: max(43px, calc(41px + env(safe-area-inset-top, 0px))) !important;',
      '  max-width: min(62vw, 540px) !important; white-space: nowrap !important;',
      '  overflow: hidden !important; text-overflow: ellipsis !important;',
      '}',

      '#v250-leave-estate-hud-btn {',
      '  position: fixed; top: calc(82px + env(safe-area-inset-top, 0px));',
      '  right: max(10px, env(safe-area-inset-right, 10px)); z-index: 12;',
      '  display: none; align-items: center; gap: 5px;',
      '  padding: 5px 11px !important; border-radius: 9px !important;',
      '  background: linear-gradient(135deg, #065f46, #047857) !important;',
      '  border: 1.5px solid #fde047 !important; color: #fffbeb !important;',
      '  font-family: "Cinzel", Georgia, serif !important; font-size: 10px !important; font-weight: 900 !important;',
      '  box-shadow: 0 4px 14px rgba(0,0,0,0.86) !important; pointer-events: auto !important; cursor: pointer !important;',
      '}',
      '#v250-leave-estate-hud-btn.active { display: inline-flex !important; }',
      'body:not(.desktop-mmo-hud) #v250-leave-estate-hud-btn {',
      '  right: calc(70px + env(safe-area-inset-right, 0px)) !important;',
      '}',

      'html body #v243-first-bell-triad {',
      '  display: none !important; visibility: hidden !important; height: 0 !important;',
      '  margin: 0 !important; padding: 0 !important; border: none !important; overflow: hidden !important;',
      '}',
      'html body.v243-triad-up #combat-toast, html body.v243-triad-up #hud-root #combat-toast {',
      '  bottom: calc(54px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.v243-enemy-bar-up.v243-triad-up #combat-toast, html body.v243-enemy-bar-up #combat-toast {',
      '  bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      '#v245-vitals-boon-row {',
      '  display: flex; align-items: center; justify-content: center; gap: 6px;',
      '  flex-wrap: nowrap; margin-top: 3px; width: 100%; pointer-events: none;',
      '}',
      'html body #v242-role-buff-pill { margin-top: 0 !important; }',
      '#v245-inline-triad-pill {',
      '  display: none; align-items: center; gap: 4px;',
      '  padding: 1px 7px; border-radius: 7px; width: max-content;',
      '  background: rgba(20, 15, 34, 0.90); border: 1px solid rgba(250, 204, 21, 0.72);',
      '  color: #fef08a; font-size: 8.8px; font-weight: 900; white-space: nowrap;',
      '}',
      '#v245-inline-triad-pill.active { display: inline-flex; }',
      '.v245-triad-dot {',
      '  width: 7px; height: 7px; border-radius: 50%; display: inline-block;',
      '  background: rgba(148, 163, 184, 0.28); border: 1px solid rgba(148, 163, 184, 0.65);',
      '}',
      '.v245-triad-dot.lit {',
      '  background: #facc15; border-color: #fef08a; box-shadow: 0 0 6px rgba(250, 204, 21, 0.85);',
      '}',

      '.v245-emblem-pill {',
      '  display: inline-flex; align-items: center; gap: 2px;',
      '  height: 14px; padding: 0 4px; border-radius: 4px;',
      '  border: 1px solid currentColor; font-size: 8.3px; font-weight: 900;',
      '  line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap;',
      '  box-shadow: 0 1px 3px rgba(0,0,0,0.85);',
      '}',
      '.v245-emblem-pill svg { width: 9.5px; height: 9.5px; flex-shrink: 0; display: block; }',
      'html body #v100-ces-statuses { display: inline-flex !important; align-items: center !important; gap: 3px !important; }',

      'html body #estate-modal .modal-card { width: min(920px, 96vw) !important; }',
      'html body #estate-modal #v086-est-two-pane,',
      'html body #estate-modal #v086-est-stage-col,',
      'html body #estate-modal #v085-est-stage-card,',
      'html body #estate-modal #v085-est-canvas-wrap,',
      'html body #estate-modal #v085-est-3d-canvas,',
      'html body #estate-modal [id*="est-stage"],',
      'html body #estate-modal [id*="estate-stage"],',
      'html body #estate-modal [id*="manor-stage"],',
      'html body #estate-modal .v245-hidden-3d-manor-box {',
      '  display: none !important; visibility: hidden !important; width: 0 !important; height: 0 !important;',
      '  margin: 0 !important; padding: 0 !important; border: none !important; pointer-events: none !important;',
      '}',
      'html body #estate-modal #v085-est-two-pane {',
      '  display: flex !important; flex-direction: column !important; grid-template-columns: 1fr !important; width: 100% !important;',
      '}',
      'html body #estate-modal #estate-charter-list {',
      '  display: flex !important; flex-direction: column !important; width: 100% !important; gap: 8px !important;',
      '}',
      'html body #estate-charter-list #v100-s10d-gallery-grid {',
      '  display: grid !important;',
      '  grid-template-columns: repeat(auto-fill, minmax(238px, 1fr)) !important;',
      '  gap: 9px !important; width: 100% !important;',
      '}',
      '#v245-estate-def-panel {',
      '  display: flex; flex-direction: column; gap: 5px; padding: 10px 12px;',
      '  border-radius: 10px; background: linear-gradient(170deg, rgba(24, 20, 44, 0.97), rgba(11, 9, 22, 0.99));',
      '  border: 1.5px solid #facc15; box-shadow: 0 4px 14px rgba(0,0,0,0.75); margin-bottom: 4px;',
      '}',
      'html body .v100-est18-card { cursor: pointer; }',
      'html body .v100-est18-card.v245-est-selected {',
      '  border-color: #fde047 !important; box-shadow: 0 0 12px rgba(250, 204, 21, 0.38) !important;',
      '}',

      'html body:not(.v246-in-home-zone) #hud-menu-drawer #furn-edit-toggle-btn,',
      'html body:not(.v246-in-home-zone) #hud-menu-drawer [data-tometile="decor"],',
      'html body:not(.v246-in-home-zone) #v11c-hub-decor-tile {',
      '  display: none !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * (?v=248 + ?v=251 THROTTLED SWEEP): VIBRANT CHARACTER & CAMERA FILL-LIGHT
   * ========================================================================== */
  var ROLE_VIBRANT_TINTS_V248 = {
    ironclad_vanguard: { liftHex: 0xdbeafe, emHex: 0x3b4d6b, emInt: 0.24 },
    sanctum_cleric:    { liftHex: 0xfef3c7, emHex: 0x6b5322, emInt: 0.26 },
    arcane_magus:      { liftHex: 0xc7d2fe, emHex: 0x3b2f78, emInt: 0.28 },
    shadow_skirmisher: { liftHex: 0xd1fae5, emHex: 0x1f5c42, emInt: 0.26 },
    npc_default:       { liftHex: 0xfef3c7, emHex: 0x57452a, emInt: 0.24 },
    enemy_default:     { liftHex: 0xfecaca, emHex: 0x6e2020, emInt: 0.30 }
  };

  function brightenSingleCharacterMaterialV248(T, mat, tintCfg, isEnemy) {
    if (!T || !mat || mat.__v248Brightened) return;
    if (mat.isShaderMaterial || mat.isMeshBasicMaterial) {
      mat.__v248Brightened = true;
      return;
    }
    mat.__v248Brightened = true;

    if (typeof mat.metalness === 'number') {
      mat.metalness = Math.min(mat.metalness, isEnemy ? 0.20 : 0.16);
    }
    if (typeof mat.roughness === 'number') {
      mat.roughness = Math.max(0.42, Math.min(0.76, mat.roughness));
    }
    if (typeof mat.envMapIntensity === 'number') {
      mat.envMapIntensity = Math.max(mat.envMapIntensity, 1.05);
    }

    if (mat.map && T.sRGBEncoding && mat.map.encoding !== T.sRGBEncoding) {
      mat.map.encoding = T.sRGBEncoding;
      mat.map.needsUpdate = true;
    }

    if (mat.color && typeof mat.color.lerp === 'function') {
      var liftCol = new T.Color(tintCfg.liftHex);
      var lum = mat.color.r * 0.299 + mat.color.g * 0.587 + mat.color.b * 0.114;
      if (mat.map) {
        if (lum < 0.75) {
          mat.color.lerp(liftCol, 0.55);
        }
        mat.color.r = Math.min(1.32, Math.max(0.88, mat.color.r * 1.18));
        mat.color.g = Math.min(1.32, Math.max(0.88, mat.color.g * 1.18));
        mat.color.b = Math.min(1.32, Math.max(0.88, mat.color.b * 1.18));
      } else {
        if (lum < 0.36) {
          mat.color.lerp(liftCol, isEnemy ? 0.42 : 0.36);
        } else {
          mat.color.lerp(liftCol, 0.16);
        }
      }
    }

    if (mat.emissive && typeof mat.emissive.setHex === 'function') {
      var curEmLum = mat.emissive.r + mat.emissive.g + mat.emissive.b;
      if (curEmLum < 0.08) {
        if (mat.map && !mat.emissiveMap) {
          mat.emissiveMap = mat.map;
          mat.emissive.setHex(0xffffff);
          mat.emissiveIntensity = isEnemy ? 0.26 : 0.24;
        } else {
          mat.emissive.setHex(tintCfg.emHex);
          mat.emissiveIntensity = Math.max(Number(mat.emissiveIntensity) || 0, tintCfg.emInt);
        }
      }
    }
    mat.needsUpdate = true;
  }

  function brightenRigTreeV248(T, rigRoot, clsId, isEnemy, enemyHex) {
    if (!T || !rigRoot || rigRoot.__v248TreeBrightened) return;
    var ud = rigRoot.userData || {};
    var tplTag = (ud.__v100HeroTplKey || '') + '|' + (ud.__v100MonsterTplKey || '') + '|' + (ud.eqSig || '');
    if (rigRoot.__v248BrightSig === tplTag) return;
    rigRoot.__v248BrightSig = tplTag;

    var tintCfg = isEnemy
      ? ROLE_VIBRANT_TINTS_V248.enemy_default
      : (ROLE_VIBRANT_TINTS_V248[clsId] || ROLE_VIBRANT_TINTS_V248.npc_default);

    if (isEnemy && enemyHex) {
      var eCol = new T.Color(enemyHex);
      var brightLift = eCol.clone().lerp(new T.Color(0xffffff), 0.45);
      tintCfg = {
        liftHex: brightLift.getHex(),
        emHex: eCol.getHex(),
        emInt: 0.32
      };
    }

    rigRoot.traverse(function (node) {
      if (!node || !(node.isMesh || node.isSkinnedMesh) || !node.material) return;
      if (node.userData && node.userData.__lfgIgnoreBounds && node.name && node.name.indexOf('Ring') >= 0) return;
      if (node === ud.aoDisc || node === ud.castChargeRing || node === ud.setHalo) return;

      var mats = Array.isArray(node.material) ? node.material : [node.material];
      for (var i = 0; i < mats.length; i++) {
        brightenSingleCharacterMaterialV248(T, mats[i], tintCfg, isEnemy);
      }
    });
  }

  function syncCharacterCameraFillLightAndRigColorsV248(scene, camera, forceSweep) {
    var T = root.THREE;
    var wm = resolveWorldMgr();
    var sc = scene || (wm && wm.lastScene);
    var cam = camera || resolveLiveCamera();
    if (camera) v245.activeRenderCamera = camera;
    if (!T || !sc) return;

    if (!v245.charFillLight || v245.charFillScene !== sc) {
      v245.charFillScene = sc;
      forceSweep = true;

      var fill = new T.DirectionalLight(0xfff5e4, 0.92);
      fill.name = 'LFG_V248_CameraCharacterFillLight';
      fill.castShadow = false;
      var fillTgt = new T.Object3D();
      fillTgt.name = 'LFG_V248_CameraCharacterFillTarget';
      sc.add(fill);
      sc.add(fillTgt);
      fill.target = fillTgt;
      v245.charFillLight = fill;
      v245.charFillTarget = fillTgt;

      var amb = new T.AmbientLight(0xf8fafc, 0.44);
      amb.name = 'LFG_V248_SoftColorBounceLight';
      sc.add(amb);
      v245.ambientFillLight = amb;

      for (var li = 0; li < sc.children.length; li++) {
        var lch = sc.children[li];
        if (lch && lch.isHemisphereLight) {
          lch.intensity = Math.max(Number(lch.intensity) || 1.32, 1.58);
        }
      }
    }

    var w = resolveWorld();
    var lh = (w && w.getLocalHero) ? w.getLocalHero() : null;
    if (v245.charFillLight && v245.charFillTarget) {
      var tx = lh && Number.isFinite(lh.x) ? lh.x : 0;
      var tz = lh && Number.isFinite(lh.z) ? lh.z : 0;
      v245.charFillTarget.position.set(tx, 1.2, tz);
      if (cam && cam.position) {
        v245.charFillLight.position.set(cam.position.x, cam.position.y + 3.2, cam.position.z);
      } else {
        v245.charFillLight.position.set(tx, 7.5, tz + 12.0);
      }
      v245.charFillTarget.updateMatrixWorld();
    }

    /* ?v=251 Perf Fix: Sweep rig maps at most once every 950ms (newly spawned rigs brighten immediately via build hooks!) */
    var nowMs = Date.now();
    if (!forceSweep && (nowMs - v245.lastRigBrightSweepMs) < 950) {
      return;
    }
    v245.lastRigBrightSweepMs = nowMs;

    var rc = resolveRenderCoord();
    if (rc) {
      if (rc.heroMeshes && typeof rc.heroMeshes.forEach === 'function') {
        rc.heroMeshes.forEach(function (hMesh) {
          if (hMesh) {
            var cid = (hMesh.userData && hMesh.userData.classId) || 'ironclad_vanguard';
            brightenRigTreeV248(T, hMesh, cid, false, null);
          }
        });
      }
      if (rc.monsterMeshes && typeof rc.monsterMeshes.forEach === 'function') {
        var enemyMap = {};
        if (w && Array.isArray(w.enemies)) {
          for (var ei = 0; ei < w.enemies.length; ei++) {
            var en = w.enemies[ei];
            if (en && en.id) enemyMap[en.id] = en;
          }
        }
        rc.monsterMeshes.forEach(function (mMesh, eid) {
          if (mMesh) {
            var enObj = enemyMap[eid];
            var eHex = (enObj && enObj.color) || (enObj && enObj.isBoss ? '#f59e0b' : '#dc2626');
            brightenRigTreeV248(T, mMesh, '', true, eHex);
          }
        });
      }
    }

    var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
    if (QN && Array.isArray(QN.liveNpcs)) {
      for (var ni = 0; ni < QN.liveNpcs.length; ni++) {
        var npc = QN.liveNpcs[ni];
        if (npc && npc.mesh) {
          var nCls = (npc.entity && npc.entity.classId) || (npc.mesh.userData && npc.mesh.userData.classId) || 'npc_default';
          brightenRigTreeV248(T, npc.mesh, nCls, false, null);
        }
      }
    }
  }

  function installModelBuildBrightenerHooksV248() {
    var Models = root.LFGModels;
    var T = root.THREE;
    if (!Models || !T || Models.__v248BrightHooksInstalled) return;
    Models.__v248BrightHooksInstalled = true;

    if (typeof Models.buildHeroRig === 'function') {
      var prevBuildHero = Models.buildHeroRig;
      Models.buildHeroRig = function (THREE_arg, lib, entity, saveStore) {
        fixShadowSkirmisherFacingV249();
        var rig = prevBuildHero.apply(this, arguments);
        if (rig) {
          brightenRigTreeV248(THREE_arg || T, rig, (entity && entity.classId) || 'ironclad_vanguard', false, null);
        }
        return rig;
      };
    }

    if (typeof Models.buildMonsterRig === 'function') {
      var prevBuildMon = Models.buildMonsterRig;
      Models.buildMonsterRig = function (THREE_arg, lib, enemy) {
        var rig = prevBuildMon.apply(this, arguments);
        if (rig) {
          var eHex = (enemy && enemy.color) || (enemy && enemy.isBoss ? '#f59e0b' : '#dc2626');
          brightenRigTreeV248(THREE_arg || T, rig, '', true, eHex);
        }
        return rig;
      };
    }
  }

  /* ==========================================================================
   * 0. STRICT "Alpha 1.0.0" VERSION LOCK (NEVER FLIPS TO ALPHA 1.0.1!)
   * ========================================================================== */
  function lockNodeTextV245(el, lockedText) {
    if (!el) return;
    var desc = null;
    try { desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
    if (!desc || !desc.get || !desc.set) {
      if (el.textContent !== lockedText) el.textContent = lockedText;
      return;
    }
    if (el.__v245LockedVal === lockedText) {
      if (desc.get.call(el) !== lockedText) desc.set.call(el, lockedText);
      return;
    }
    el.__v245LockedVal = lockedText;
    el.__v244LockedVal = lockedText;
    try {
      desc.set.call(el, lockedText);
      Object.defineProperty(el, 'textContent', {
        configurable: true,
        get: function () { return desc.get.call(this); },
        set: function () {
          if (desc.get.call(this) !== lockedText) desc.set.call(this, lockedText);
        }
      });
    } catch (_) {
      el.textContent = lockedText;
    }
  }

  function enforceAlpha100VersionLockV245() {
    if (typeof document !== 'undefined') {
      var wantTitle = 'LOOKING FOR GROUP (LFG) -- Alpha 1.0.0';
      if (document.title !== wantTitle) document.title = wantTitle;

      var pgHeader = document.getElementById('v086-pg-logo-header');
      if (pgHeader) {
        var pills = pgHeader.querySelectorAll('.pill');
        for (var i = 0; i < pills.length; i++) {
          if (pills[i].id === 'pg-glb-status-pill') continue;
          lockNodeTextV245(pills[i], 'Alpha 1.0.0');
          break;
        }
      }
      var credBadge = document.getElementById('lfg-credits-version-badge');
      if (credBadge && credBadge.children && credBadge.children.length > 1) {
        lockNodeTextV245(
          credBadge.children[1],
          'Alpha 1.0.0 | First-Bell Resonance Triad | Six Lands Dark-Medieval 3D MMORPG | 14-Track Audio'
        );
      }
    }
    enforceServiceWorkerV251();
  }

  /* ==========================================================================
   * FIX A: RESTORE ESO CARTOGRAPHIC WORLD MAP (#v086-world-map-modal)
   * ========================================================================== */
  function ensureCartoStageMountedInModalV245() {
    if (typeof document === 'undefined') return;
    var VC = root.LFGVfxCompass;
    var modal = document.getElementById('v086-world-map-modal');
    var wrap = document.getElementById('v086-world-map-canvas-wrap');
    if (!VC || !modal || !wrap) return;

    if (!document.getElementById('v100-carto-canvas') || document.getElementById('v086-world-map-svg')) {
      modal.__v100CartoInstalled = false;
      if (typeof VC.installCartographicWorldMap === 'function') {
        VC.installCartographicWorldMap();
      }
      var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
      if (LF && typeof LF.syncWorldMapHeaderAndActionStripV240 === 'function') {
        LF.syncWorldMapHeaderAndActionStripV240();
      }
      if (typeof VC.renderCartographicMapFrame === 'function') {
        VC.renderCartographicMapFrame();
      }
    }
  }

  function restoreCartographicWorldMapV245() {
    var VC = root.LFGVfxCompass;
    var HW = root.LFGPatchV086_HudWorld;
    if (!VC) return;

    if (HW && !HW.__v246SvgMapDisabled) {
      HW.__v246SvgMapDisabled = true;
      HW.renderIllustratedWorldMap = function () {
        ensureCartoStageMountedInModalV245();
        if (typeof VC.renderCartographicMapFrame === 'function') {
          VC.renderCartographicMapFrame();
        }
      };
    }
    ensureCartoStageMountedInModalV245();
    installEstateAndWorldMapPatchesV250();
  }

  /* ==========================================================================
   * FIX B (?v=251): SHUFFLED EXPLORATION & BOSS MUSIC WITHOUT MID-SONG DROPOUTS
   * ========================================================================== */
  function protectShuffledMusicAndAntiDropoutV251() {
    var aud = root.LFGAudio;
    if (!aud) return;

    /* Neutralize v244's single-region song override on Continue Adventure so shuffle stays seamless */
    if (root.LFGAlphaV244 && !root.LFGAlphaV244.__v251ShufflePreserved) {
      root.LFGAlphaV244.__v251ShufflePreserved = true;
      root.LFGAlphaV244.startRegionMatchedMusicNowV244 = function () {
        v245.audioEverUnlocked = true;
        aud.unlocked = true;
        if (!aud.muted && aud.volume > 0.005) {
          var target = aud.currentTrackId || aud.pendingTrackId || aud._activeWorldTrackId ||
            (typeof aud._popNextWorldTrack === 'function' ? aud._popNextWorldTrack() : 'WORLD_REG_01');
          aud.pendingTrackId = null;
          if (typeof aud.playTrack === 'function') {
            aud.playTrack(target, { forceRestart: false, fadeMs: 380 });
          }
        }
      };
    }

    if (!aud.__v246VolProtected && typeof aud.setVolume === 'function') {
      aud.__v246VolProtected = true;
      if (Number(aud.volume) >= 0.22) {
        v245.userSavedVolume = Number(aud.volume);
      } else {
        v245.userSavedVolume = 0.42;
        aud.volume = 0.42;
      }
      var origSetVol = aud.setVolume;
      aud.setVolume = function (val) {
        var num = Number(val);
        if (Number.isFinite(num) && num > 0.01 && num < 0.18 && !v245.inUserSliderInput) {
          num = Math.max(0.35, v245.userSavedVolume || 0.42);
        } else if (Number.isFinite(num) && v245.inUserSliderInput) {
          v245.userSavedVolume = num;
          v245.userSetVolumeExplicitly = true;
        }
        return origSetVol.call(this, num);
      };
    }

    /* Guard playTrack so a mid-crossfade AbortError NEVER locks aud.unlocked = false or drops currentTrackId! */
    if (!aud.__v251PlayTrackGuarded && typeof aud.playTrack === 'function') {
      aud.__v251PlayTrackGuarded = true;
      var origPlayTrack = aud.playTrack;
      aud.playTrack = function (trackId, opts) {
        if (aud.unlocked) v245.audioEverUnlocked = true;
        var res = origPlayTrack.apply(this, arguments);
        if (v245.audioEverUnlocked && !aud.unlocked) {
          aud.unlocked = true;
        }
        /* Keep deck.loop = false on both decks so finished songs advance into the next shuffled track! */
        if (Array.isArray(aud.decks)) {
          for (var di = 0; di < aud.decks.length; di++) {
            if (aud.decks[di] && aud.decks[di].loop !== false) {
              aud.decks[di].loop = false;
            }
          }
        }
        setTimeout(function () {
          if (v245.audioEverUnlocked && !aud.unlocked) {
            aud.unlocked = true;
            if (!aud.currentTrackId && trackId) {
              aud.currentTrackId = trackId;
            }
          }
        }, 90);
        return res;
      };
    }

    if (typeof document !== 'undefined') {
      var qModal = document.getElementById('v090-quest-modal');
      var questOpen = !!(qModal && qModal.classList.contains('active'));
      if (!questOpen && aud.dialogueDucked) {
        if (typeof aud.setDialogueDucking === 'function') aud.setDialogueDucking(false);
        else aud.dialogueDucked = false;
      }

      if (!aud.muted && !v245.userSetVolumeExplicitly && Number(aud.volume) > 0 && Number(aud.volume) < 0.20) {
        aud.volume = Math.max(0.40, v245.userSavedVolume || 0.42);
        var qSlider = document.getElementById('v085-quick-vol-slider');
        if (qSlider) qSlider.value = String(Math.round(aud.volume * 100));
        var qPct = document.getElementById('v085-quick-vol-pct');
        if (qPct) qPct.textContent = Math.round(aud.volume * 100) + '%';
      }

      if (v245.audioEverUnlocked && !aud.unlocked) {
        aud.unlocked = true;
      }

      /* Gentle 1.8s Anti-Dropout Watchdog: resumes stalled decks & advances finished shuffled songs */
      var nowMs = Date.now();
      if (aud.unlocked && !aud.muted && Number(aud.volume) > 0.01 &&
          document.visibilityState !== 'hidden' && (nowMs - v245.lastMusicWatchdogMs) >= 1800) {
        v245.lastMusicWatchdogMs = nowMs;

        var w = resolveWorld();
        if (w && typeof aud.syncFromGameState === 'function') {
          var liveEnemies = Array.isArray(w.enemies) ? w.enemies : [];
          aud.syncFromGameState({
            zone: w.zone || 'CAMP',
            regionId: w.currentRegionId || 'REG_01_ASHENHOLD_BASIN',
            instanceId: w.currentInstanceId || '',
            inCombat: !!w.inCombat,
            enemies: liveEnemies,
            isPregameMenu: isStartMenuOpen(),
            dialogueOpen: questOpen
          });
        }

        var deck = aud.decks && aud.decks[aud.activeDeckIdx];
        if (deck) {
          deck.loop = false;
          var hasDur = Number.isFinite(deck.duration) && deck.duration > 1;
          var nearEndStall = hasDur && (deck.currentTime >= deck.duration - 0.18) && deck.paused;
          if (deck.ended || nearEndStall) {
            if (typeof aud.shuffleNextTrackNow === 'function') {
              aud.shuffleNextTrackNow();
            }
          } else if (deck.paused && !aud._fadeRaf) {
            if (!aud.currentTrackId) {
              var startTid = aud.pendingTrackId || aud._activeWorldTrackId ||
                (typeof aud._popNextWorldTrack === 'function' ? aud._popNextWorldTrack() : 'WORLD_REG_01');
              aud.playTrack(startTid, { forceRestart: false, fadeMs: 380 });
            } else if (deck.readyState >= 2) {
              try { deck.play().catch(function () {}); } catch (_) {}
            }
          }
          if (!aud._fadeRaf && aud.currentTrackId && !questOpen) {
            var wantVol = typeof aud.getEffectiveVolume === 'function'
              ? aud.getEffectiveVolume(aud.currentTrackId)
              : Math.max(0.28, Number(aud.volume) * 0.88);
            if (Math.abs(deck.volume - wantVol) > 0.05) {
              deck.volume = wantVol;
            }
          }
        }
      }
    }
  }

  /* ==========================================================================
   * FIX 1: WINDOW-CAPTURE TEAMMATE CLICK -> LIVE MAGICKA / STAMINA BAR TOGGLE
   * ========================================================================== */
  function syncPartyFramesResourceBarsAndCanonNamesV245() {
    var w = resolveWorld();
    if (!w || !Array.isArray(w.party)) return;

    for (var pi = 0; pi < w.party.length; pi++) {
      var pm = w.party[pi];
      if (!pm || pm.isLocal) continue;
      var curNm = String(pm.name || '').trim();
      if (!curNm || /^AI(?:\s|$|\d|[-_:])/i.test(curNm)) {
        var canon = v245.canonNamesByClass[pm.classId] || (pi === 1 ? 'Garrick' : (pi === 2 ? 'Vaelen' : 'Kael'));
        pm.name = canon;
        pm.displayName = canon;
      }
    }

    if (typeof document === 'undefined') return;

    var cleanList = document.getElementById('v100-clean-party-list');
    var legacyFrames = document.getElementById('party-frames');
    if (cleanList && legacyFrames && legacyFrames.style.display !== 'none') {
      legacyFrames.style.setProperty('display', 'none', 'important');
    }

    var listRoot = cleanList || legacyFrames;
    if (!listRoot || !listRoot.children) return;

    for (var i = 0; i < w.party.length; i++) {
      var member = w.party[i];
      var card = listRoot.children[i];
      if (!member || !card) continue;

      card.setAttribute('data-heroid', member.id);
      card.setAttribute('data-v243allyid', member.id);
      card.setAttribute('data-v245allyidx', String(i));
      card.style.cursor = 'pointer';
      card.style.pointerEvents = 'auto';

      var nameSpans = card.querySelectorAll('strong, span, div');
      for (var si = 0; si < nameSpans.length; si++) {
        var sp = nameSpans[si];
        if (sp.children && sp.children.length > 0) continue;
        if (!member.isLocal && /^AI(?:\s|$)/i.test(String(sp.textContent || '').trim())) {
          sp.textContent = String(sp.textContent).replace(/^\s*AI\b/i, member.name);
        }
      }

      var isOpen = !!v245.openAllyResIds[member.id];
      card.classList.toggle('v245-ally-res-open', isOpen);

      var drawer = card.querySelector('.v245-ally-res-drawer');
      if (!drawer) {
        drawer = document.createElement('div');
        drawer.className = 'v245-ally-res-drawer';
        drawer.innerHTML =
          '<div class="v245-ally-res-lbl" style="display:flex;justify-content:space-between;font-size:8.6px;font-weight:900;line-height:1.15;"></div>' +
          '<div style="width:100%;height:4px;background:rgba(15,23,42,0.88);border-radius:3px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);">' +
          '<div class="v245-ally-res-fill" style="height:100%;width:100%;transition:width 0.1s linear;"></div></div>';
        card.appendChild(drawer);
      }

      if (isOpen) {
        var isMag = (member.classId === 'sanctum_cleric' || member.classId === 'arcane_magus' ||
                     String(member.resourceType || '').toUpperCase() === 'MAGICKA');
        var rName = isMag ? 'Magicka' : 'Stamina';
        var rCol = isMag ? '#60a5fa' : '#4ade80';
        var curR = Math.max(0, Math.round(Number(member.resource !== undefined ? member.resource : 100)));
        var maxR = Math.max(1, Math.round(Number(member.maxResource || 100)));
        var pctR = Math.max(0, Math.min(100, Math.round((curR / maxR) * 100)));

        var lblNode = drawer.querySelector('.v245-ally-res-lbl');
        var fillNode = drawer.querySelector('.v245-ally-res-fill');
        var wantHtml = '<span>' + rName + '</span><span>' + curR + ' / ' + maxR + ' (' + pctR + '%)</span>';
        if (lblNode && lblNode.innerHTML !== wantHtml) {
          lblNode.innerHTML = wantHtml;
          lblNode.style.color = rCol;
        }
        if (fillNode) {
          fillNode.style.width = pctR + '%';
          fillNode.style.background = rCol;
        }
      }
    }
  }

  function installWindowCapturePartyClickV245() {
    if (typeof document === 'undefined' || root.__v245PartyCaptureBound) return;
    root.__v245PartyCaptureBound = true;

    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (!t.closest('#party-frames-wrap')) return;
      if (t.closest('[data-squadorder]')) return;

      var card = t.closest('#v100-clean-party-list > div, #party-frames > div, .party-row, [data-heroid], [data-v243allyid]');
      if (!card) return;

      var w = resolveWorld();
      if (!w || !Array.isArray(w.party)) return;

      var parent = card.parentElement;
      var idx = Number(card.getAttribute('data-v245allyidx'));
      if (!Number.isFinite(idx) && parent) {
        idx = Array.prototype.indexOf.call(parent.children, card);
      }
      var aid = card.getAttribute('data-v243allyid') ||
        card.getAttribute('data-heroid') ||
        card.getAttribute('data-partyid') ||
        (w.party[idx] && w.party[idx].id) ||
        '';
      if (!aid) return;

      ev.stopImmediatePropagation();
      ev.preventDefault();

      v245.openAllyResIds[aid] = !v245.openAllyResIds[aid];

      var L243 = root.LFGLaunchV243 && root.LFGLaunchV243.state;
      if (L243) {
        L243.selectedAllyId = v245.openAllyResIds[aid] ? aid : '';
      }

      var lh = w.getLocalHero ? w.getLocalHero() : null;
      if (lh && lh.classId === 'sanctum_cleric') {
        w.healFocusAllyId = (w.healFocusAllyId === aid) ? null : aid;
      }
      var HC = root.LFGHudCombat10B;
      if (HC && HC.state && HC.state.lockedEnemyId) {
        w.selectedUnitId = HC.state.lockedEnemyId;
      }
      if (HC && typeof HC.syncLeftPartyBannerHealFocusDom === 'function') {
        try { HC.syncLeftPartyBannerHealFocusDom(); } catch (_) {}
      }
      syncPartyFramesResourceBarsAndCanonNamesV245();
    }, true);
  }

  /* ==========================================================================
   * FIX 2: GUARDED COMPASS & FULL SCRUBBER ([LFG-SANCTUM], SCHMECKLES)
   * ========================================================================== */
  function cleanCompassStringV245(rawStr, w, ss) {
    var s = String(rawStr || '');
    if (w && w.zone === 'HOME') {
      var E18 = root.LFGEstates18;
      var spec = (E18 && typeof E18.getActiveEstateSpec === 'function') ? E18.getActiveEstateSpec(w, ss) : null;
      if (spec) {
        return spec.cityName + ' ' + spec.tierLabel + ' -- ' + spec.name;
      }
      return 'Private Charter Estate';
    }
    if (!s) return s;
    var cleaned = s
      .replace(/\[LFG-[A-Z0-9_-]*\]\s*/gi, '')
      .replace(/\[(?:LFG-)?(?:D|C|GT|SANCTUM)-?\d*\]\s*/gi, '')
      .replace(/\[\+\d+\]\s*/g, '')
      .replace(/\|?\s*3D\s+REGIONAL\s+CHARTER\s+ESTATE\s*/gi, '')
      .replace(/\|?\s*SCHMECKLES:\s*[\d,]+/gi, '')
      .replace(/\bBEAT\s+(?:99|[9]\d|\d{2,})\s*\/\s*8\b/gi, '8/8 CLEARED')
      .replace(/^\s*\|\s*|\s*\|\s*$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (w && w.zone !== 'DUNGEON' && (/\bBEAT\s+\d+\s*\/\s*\d+|\bRELIQUARY\b/i.test(cleaned) || !cleaned)) {
      var HC = root.LFGHudCombat10B;
      var loc = (HC && typeof HC.resolveHeroSubZoneLabel === 'function') ? HC.resolveHeroSubZoneLabel(w, ss) : null;
      return loc ? (loc.region + ' -- ' + loc.landmark) : 'Ashenhold Sanctuary Courtyard';
    }
    return cleaned;
  }

  function scrubTopCompassAndTelemetryLeaksV245() {
    if (typeof document === 'undefined') return;
    var w = resolveWorld();
    var ss = resolveSaveStore();

    var cmpInner = document.getElementById('compass-track-inner');
    if (cmpInner) {
      if (!cmpInner.__v250CompassGuarded) {
        var txtDesc = null;
        try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
        if (txtDesc && txtDesc.get && txtDesc.set) {
          cmpInner.__v250CompassGuarded = true;
          try {
            Object.defineProperty(cmpInner, 'textContent', {
              configurable: true,
              get: function () { return txtDesc.get.call(this); },
              set: function (val) {
                var cleanVal = cleanCompassStringV245(val, resolveWorld(), resolveSaveStore());
                if (txtDesc.get.call(this) !== cleanVal) {
                  txtDesc.set.call(this, cleanVal);
                }
              }
            });
          } catch (_) {}
        }
      }
      var cur = cmpInner.textContent || '';
      var nxt = cleanCompassStringV245(cur, w, ss);
      if (nxt && nxt !== cur) cmpInner.textContent = nxt;
    }

    var cmpRibbon = document.getElementById('compass-ribbon');
    if (cmpRibbon) {
      var leaves = cmpRibbon.querySelectorAll('span, div, strong');
      for (var i = 0; i < leaves.length; i++) {
        var lf = leaves[i];
        if (lf.children && lf.children.length > 0) continue;
        var t0 = lf.textContent || '';
        if (/SCHMECKLES:|\[LFG-|\[(?:LFG-)?(?:D|C|GT)-?\d*\]|\[\+\d+\]|BEAT\s+99/i.test(t0) ||
            (w && w.zone !== 'DUNGEON' && /\bBEAT\s+\d+\/\d+/i.test(t0))) {
          lf.textContent = cleanCompassStringV245(t0, w, ss);
        }
      }
    }
  }

  /* ==========================================================================
   * FIX 3: INLINE COMPACT 3-PIP BELL TRIAD NEXT TO CHOIR ZEAL (BELOW VITALS)
   * ========================================================================== */
  function syncInlineZealAndBellTriadRowV245() {
    if (typeof document === 'undefined') return;
    var vitals = document.getElementById('player-vitals-card');
    if (!vitals) return;

    var oldTriad = document.getElementById('v243-first-bell-triad');
    if (oldTriad) {
      oldTriad.classList.remove('active');
      oldTriad.style.display = 'none';
    }
    if (document.body && document.body.classList.contains('v243-triad-up')) {
      document.body.classList.remove('v243-triad-up');
    }

    var row = document.getElementById('v245-vitals-boon-row');
    if (!row) {
      row = document.createElement('div');
      row.id = 'v245-vitals-boon-row';
      vitals.appendChild(row);
    } else if (vitals.lastElementChild !== row) {
      vitals.appendChild(row);
    }

    var zealPill = document.getElementById('v242-role-buff-pill');
    if (zealPill && zealPill.parentElement !== row) {
      row.insertBefore(zealPill, row.firstChild);
    }

    var triadPill = document.getElementById('v245-inline-triad-pill');
    if (!triadPill) {
      triadPill = document.createElement('div');
      triadPill.id = 'v245-inline-triad-pill';
      row.appendChild(triadPill);
    }

    var w = resolveWorld();
    var L243 = root.LFGLaunchV243 && root.LFGLaunchV243.state;
    var nowMs = Date.now();
    var triadOn = !!(w && w.inCombat && !w.pausedByStartMenu && L243 && L243.triadBeats > 0 && nowMs <= (L243.triadExpireAtMs || 0));

    triadPill.classList.toggle('active', triadOn);
    if (triadOn) {
      var beats = Math.max(0, Math.min(3, Number(L243.triadBeats) || 0));
      var statusNote = beats >= 3 ? 'Resonance!' : (beats === 2 ? 'Synergy Ready!' : (beats + '/3'));
      var dotsHtml = [0, 1, 2].map(function (idx) {
        return '<span class="v245-triad-dot' + (idx < beats ? ' lit' : '') + '"></span>';
      }).join('');
      var wantHtml =
        STATUS_EMBLEM_CATALOG_V245[10].svg +
        '<span>Bell Triad</span>' +
        dotsHtml +
        '<span style="color:' + (beats >= 2 ? '#4ade80' : '#cbd5e1') + ';">' + statusNote + '</span>';
      if (triadPill.innerHTML !== wantHtml) {
        triadPill.innerHTML = wantHtml;
      }
    }
  }

  /* ==========================================================================
   * FIX 4: PURE SVG STATUS EMBLEMS ONLY + BUFFS & DEBUFFS GLOSSARY IN SETTINGS
   * ========================================================================== */
  function buildPureSvgEmblemHtmlForEntityV245(entity) {
    if (!entity || entity.hp <= 0) return '';
    var HC = root.LFGHudCombat10B;
    var out = [];
    var seenKeys = {};

    var pushBadge = function (spec, badgeTxt, borderOverride) {
      if (!spec || seenKeys[spec.key] || out.length >= 5) return;
      seenKeys[spec.key] = true;
      var bdr = borderOverride || spec.bdr;
      out.push(
        '<span class="v245-emblem-pill" title="' + esc(spec.title) + '" style="background:' + spec.bg + ';border-color:' + bdr + ';color:' + spec.col + ';">' +
        spec.svg +
        (badgeTxt ? ('<span>' + esc(badgeTxt) + '</span>') : '') +
        '</span>'
      );
    };

    var tauntRem = (HC && typeof HC.getEnemyTauntRemainingSec === 'function') ? HC.getEnemyTauntRemainingSec(entity) : 0;
    if (tauntRem > 0) {
      var ts = Math.max(1, Math.ceil(tauntRem));
      pushBadge(STATUS_BY_ALIAS_V245.TAUNTED, ts + 's', tauntRem < 1.8 ? '#fde047' : null);
    }

    var expRem = Math.max(Number(entity.__v100ExposedTimer) || 0, Number(entity.toppledTimer) || 0);
    if (expRem > 0.05 || (entity.statuses && entity.statuses.BOSS_TOPPLED)) {
      var es = Math.max(1, Math.ceil(expRem || 3));
      pushBadge(STATUS_BY_ALIAS_V245.EXPOSED, es + 's', null);
    }

    if ((Number(entity.shieldHp) || 0) > 1 || (Number(entity.barrier) || 0) > 1) {
      pushBadge(STATUS_BY_ALIAS_V245.WARD, '', null);
    }

    var st = entity.statuses || entity.abnormalStatuses;
    if (st && typeof st === 'object') {
      var rawEntries = Array.isArray(st)
        ? st.map(function (x) { return { k: x && (x.code || x.id || x), v: x }; })
        : Object.keys(st).map(function (k) { return { k: k, v: st[k] }; });

      for (var i = 0; i < rawEntries.length && out.length < 5; i++) {
        var code = String(rawEntries[i].k || '').toUpperCase().trim();
        if (!code || code === 'TAUNTED' || code === 'BOSS_TOPPLED' || code === 'TOPPLED') continue;
        var val = rawEntries[i].v;
        if (val && typeof val === 'object' && val.remaining !== undefined && Number(val.remaining) <= 0) continue;

        var spec = STATUS_BY_ALIAS_V245[code] || STATUS_BY_ALIAS_V245.WEAKENED;
        var stacks = (val && typeof val === 'object' && Number(val.stacks) > 1)
          ? ('x' + Math.min(9, Math.floor(Number(val.stacks))))
          : ((val && typeof val === 'object' && Number(val.remaining) > 0)
            ? (Math.max(1, Math.ceil(Number(val.remaining))) + 's')
            : '');
        pushBadge(spec, stacks, null);
      }
    }
    return out.join('');
  }

  function convertFallbackStatusTextToEmblemsV245(rawHtml) {
    var s = String(rawHtml || '');
    if (!s || s.indexOf('v245-emblem-pill') >= 0) return s;
    if (s.indexOf('v242-st-emblem') >= 0 && !/\[TAUNT|\[EXPOSED|BURN|SNDR|SUND\b|BLD\b/i.test(s)) {
      return s.split('v242-st-emblem').join('v245-emblem-pill');
    }
    var out = [];
    var seen = {};
    var addSpec = function (alias, suffix) {
      var sp = STATUS_BY_ALIAS_V245[alias];
      if (!sp || seen[sp.key]) return;
      seen[sp.key] = true;
      out.push(
        '<span class="v245-emblem-pill" title="' + esc(sp.title) + '" style="background:' + sp.bg + ';border-color:' + sp.bdr + ';color:' + sp.col + ';">' +
        sp.svg + (suffix ? ('<span>' + esc(suffix) + '</span>') : '') + '</span>'
      );
    };
    var mTaunt = s.match(/TAUNT(?:ED)?\s*(\d+s)?/i);
    if (mTaunt) addSpec('TAUNTED', mTaunt[1] || '');
    if (/EXPOSED/i.test(s)) addSpec('EXPOSED', '');
    if (/\b(?:BURN|BRN)\b/i.test(s)) addSpec('BURNING', '');
    if (/\b(?:SNDR|SUND|BRK)\b/i.test(s)) addSpec('ARMOR_BROKEN', '');
    if (/\b(?:BLD|BLEED)\b/i.test(s)) addSpec('BLEED', '');
    if (/\b(?:VNM|PSN|VENOM)\b/i.test(s)) addSpec('VENOM', '');
    if (/\b(?:SHK|SHOCK)\b/i.test(s)) addSpec('SHOCKED', '');
    if (/\b(?:WKN|WEAK)\b/i.test(s)) addSpec('WEAKENED', '');
    if (/\b(?:ROOT|ROT)\b/i.test(s)) addSpec('ROOTED', '');
    if (/\b(?:WRD|WARD)\b/i.test(s)) addSpec('WARD', '');
    return out.join('');
  }

  function installEnemyAndPlayerEmblemGuardsV245() {
    if (typeof document === 'undefined') return;
    var htmlDesc = null;
    try { htmlDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML'); } catch (_) {}

    var stEl = document.getElementById('v100-ces-statuses');
    if (stEl && htmlDesc && htmlDesc.get && htmlDesc.set && !stEl.__v245EmblemGuarded) {
      stEl.__v245EmblemGuarded = true;
      var lastRendered = '';
      try {
        Object.defineProperty(stEl, 'innerHTML', {
          configurable: true,
          get: function () { return htmlDesc.get.call(this); },
          set: function (incoming) {
            var w = resolveWorld();
            var HC = root.LFGHudCombat10B;
            var lh = w && w.getLocalHero ? w.getLocalHero() : null;
            var tgt = (HC && typeof HC.resolveUntilDeathLockedEnemy === 'function' && lh)
              ? HC.resolveUntilDeathLockedEnemy(w, lh)
              : null;
            var pureSvg = tgt
              ? buildPureSvgEmblemHtmlForEntityV245(tgt)
              : convertFallbackStatusTextToEmblemsV245(incoming);
            if (pureSvg === lastRendered) return;
            lastRendered = pureSvg;
            htmlDesc.set.call(this, pureSvg);
          }
        });
      } catch (_) {}
    }

    var plateRoot = document.getElementById('v100-enemy-plates-root');
    if (plateRoot && plateRoot.children) {
      var tSpec = STATUS_BY_ALIAS_V245.TAUNTED;
      for (var i = 0; i < plateRoot.children.length; i++) {
        var pl = plateRoot.children[i];
        var tb = pl && pl.querySelector && pl.querySelector('.v11b-plate-taunt');
        if (tb && tb.style.display !== 'none') {
          var rawT = tb.textContent || '';
          if (/TAUNT/i.test(rawT)) {
            var secM = rawT.match(/(\d+s)/i);
            tb.innerHTML = tSpec.svg + (secM ? ('<span style="margin-left:2px;">' + secM[1] + '</span>') : '');
            tb.style.display = 'inline-flex';
            tb.style.alignItems = 'center';
          }
        }
      }
    }
  }

  function hydrateSettingsBuffsAndDebuffsLegendV245(force) {
    if (typeof document === 'undefined') return;
    var legendEl = document.getElementById('modal-legend-list');
    if (!legendEl) return;

    var curHtml = legendEl.innerHTML || '';
    var needsHydrate = force || !v245.lastLegendHydrated ||
      curHtml.indexOf('v245-legend-card') === -1 ||
      /\bAGGRO\s*--\s*</i.test(curHtml) ||
      curHtml.trim().length < 80;
    if (!needsHydrate) return;

    v245.lastLegendHydrated = true;
    legendEl.style.display = 'grid';
    legendEl.style.gridTemplateColumns = 'repeat(auto-fill, minmax(248px, 1fr))';
    legendEl.style.gap = '7px';

    legendEl.innerHTML = STATUS_EMBLEM_CATALOG_V245.map(function (sp) {
      return '<div class="slot-row v245-legend-card" style="flex-direction:column;align-items:flex-start;gap:4px;padding:7px 9px;border-left:3px solid ' + sp.bdr + ';">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:6px;">' +
          '<div style="display:flex;align-items:center;gap:6px;min-width:0;">' +
            '<span class="v245-emblem-pill" style="height:18px;padding:0 6px;background:' + sp.bg + ';border-color:' + sp.bdr + ';color:' + sp.col + ';">' +
              sp.svg + '<span>' + esc(sp.code) + '</span>' +
            '</span>' +
            '<strong style="font-size:10.6px;color:#fffbeb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sp.title) + '</strong>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:9.5px;color:#cbd5e1;line-height:1.36;">' + esc(sp.desc) + '</div>' +
      '</div>';
    }).join('');
  }

  /* ==========================================================================
   * FIX 5: BEAT 8/8 MALAKOR <25% HP FREEZE GUARD & CLEAN DUNGEON EXIT
   * ========================================================================== */
  var EXTRA_FCT_SPAM_RE_V245 = /GUARD\s*TAUNT|TAUNT\s*\+[\d.]+s?|WEAVE\s*MEND|MEND\s*\+\d+%|SHIELD\s*TAUNT|GUARD\s*BLOCK|\bWEAVE\b/i;

  function installExtraFctBannerSuppressorV245(w) {
    var world = w || resolveWorld();
    if (!world || !world.callbacks || typeof world.callbacks.onFct !== 'function') return;
    if (world.callbacks.onFct.__v245SpamWrapped) return;

    var prevOnFct = world.callbacks.onFct;
    var wrapped = function (xOrEv, y, z, text, color, kind) {
      var isObj = !!(xOrEv && typeof xOrEv === 'object');
      var rawTxt = String(isObj ? (xOrEv.text || '') : (text || '')).trim();
      if (rawTxt && EXTRA_FCT_SPAM_RE_V245.test(rawTxt)) {
        return undefined;
      }
      return prevOnFct.apply(this, arguments);
    };
    wrapped.__v245SpamWrapped = true;
    wrapped.__v244SyncIntercepted = true;
    world.callbacks.onFct = wrapped;
  }

  function sanitizeDungeonBossAndAddsV245(world, stepDt) {
    if (!world || !Array.isArray(world.enemies)) return;
    var nowMs = Date.now();
    var inDungeon = (world.zone === 'DUNGEON');

    var livingAdds = 0;
    for (var ai = 0; ai < world.enemies.length; ai++) {
      var ae = world.enemies[ai];
      if (ae && ae.hp > 0 && !ae.isBoss && !ae.isFriendlySparPartner && !ae.__v100SparPartner) {
        livingAdds++;
      }
    }

    for (var i = 0; i < world.enemies.length; i++) {
      var en = world.enemies[i];
      if (!en) continue;

      if (!Number.isFinite(en.maxHp) || en.maxHp <= 0) en.maxHp = en.isBoss ? 100000 : 12000;
      if (!Number.isFinite(en.hp)) en.hp = Math.max(1, Math.round(en.maxHp * 0.2));
      if (en.hp <= 0) continue;

      if (!Number.isFinite(en.x)) en.x = 0;
      if (!Number.isFinite(en.z)) en.z = -3.2;
      if (!Number.isFinite(en.vx)) en.vx = 0;
      if (!Number.isFinite(en.vz)) en.vz = 0;
      if (!Number.isFinite(en.yaw)) en.yaw = 0;
      if (en.shieldHp !== undefined && (!Number.isFinite(en.shieldHp) || en.shieldHp < 0)) en.shieldHp = 0;
      if (en.barrier !== undefined && (!Number.isFinite(en.barrier) || en.barrier < 0)) en.barrier = 0;
      if (en.posture !== undefined && (!Number.isFinite(en.posture) || en.posture < 0)) en.posture = 0;

      var hasInvulnFlag = !!(
        en.invulnerable || en.isInvulnerable || en.immune || en.isImmune ||
        en.phaseShield || en.phaseLocked || en.untargetable ||
        (Number(en.invulnTimer) || 0) > 0 ||
        (Number(en.damageTakenMult) !== 0 && Number(en.damageTakenMult) < 0.05 && en.damageTakenMult !== undefined) ||
        en.damageTakenMult === 0
      );

      if (hasInvulnFlag) {
        if (!v245.bossInvulnStartMs[en.id]) {
          v245.bossInvulnStartMs[en.id] = nowMs;
        }
        if (livingAdds === 0 || (nowMs - v245.bossInvulnStartMs[en.id]) > 3000) {
          en.invulnerable = false;
          en.isInvulnerable = false;
          en.immune = false;
          en.isImmune = false;
          en.phaseShield = false;
          en.phaseLocked = false;
          en.untargetable = false;
          en.invulnTimer = 0;
          if (typeof en.damageTakenMult === 'number' && en.damageTakenMult < 0.25) en.damageTakenMult = 1.0;
          if ((Number(en.shieldHp) || 0) > en.maxHp * 0.25) en.shieldHp = 0;
          delete v245.bossInvulnStartMs[en.id];
        }
      } else if (v245.bossInvulnStartMs[en.id]) {
        delete v245.bossInvulnStartMs[en.id];
      }

      if (typeof en.damageReduction === 'number' && en.damageReduction > 0.75) {
        en.damageReduction = 0.35;
      }

      if (inDungeon) {
        en.__v241PullGoal = null;
        if (Number.isFinite(en.__v245LastDngX) && Number.isFinite(en.__v245LastDngZ)) {
          var stepJump = Math.hypot(en.x - en.__v245LastDngX, en.z - en.__v245LastDngZ);
          var maxStep = Math.max(0.42, 6.2 * stepDt);
          if (stepJump > maxStep && stepJump < 16.0) {
            en.x = en.__v245LastDngX + ((en.x - en.__v245LastDngX) / stepJump) * maxStep;
            en.z = en.__v245LastDngZ + ((en.z - en.__v245LastDngZ) / stepJump) * maxStep;
          }
        }
        en.x = Math.max(-6.8, Math.min(6.8, en.x));
        en.z = Math.max(-9.6, Math.min(7.8, en.z));
      }
    }

    if (inDungeon && world.enemies.length > 1) {
      for (var a = 0; a < world.enemies.length; a++) {
        var ea = world.enemies[a];
        if (!ea || ea.hp <= 0) continue;
        for (var b = a + 1; b < world.enemies.length; b++) {
          var eb = world.enemies[b];
          if (!eb || eb.hp <= 0) continue;
          var dx = eb.x - ea.x;
          var dz = eb.z - ea.z;
          var d = Math.hypot(dx, dz);
          var minSep = (ea.isBoss || eb.isBoss) ? 1.85 : 1.38;
          if (d < minSep) {
            var ang = d > 0.03 ? Math.atan2(dx, dz) : (a * 1.7 + b * 0.9);
            var push = Math.min(0.18, (minSep - d) * 0.5);
            if (!ea.isBoss) { ea.x -= Math.sin(ang) * push; ea.z -= Math.cos(ang) * push; }
            if (!eb.isBoss) { eb.x += Math.sin(ang) * push; eb.z += Math.cos(ang) * push; }
          }
        }
        ea.__v245LastDngX = ea.x;
        ea.__v245LastDngZ = ea.z;
      }
    }
  }

  function purgeAllDungeonMeshesAndTargetHudV245(w) {
    var world = w || resolveWorld();
    if (world) {
      world.inCombat = false;
      world.isSparring = false;
      world.armedSkillId = null;
      world.selectedUnitId = null;
      world.hardLockedEnemyId = null;
      world.__v242DungeonVictory = false;
      if (typeof world.clearHardLock === 'function') {
        try { world.clearHardLock(); } catch (_) {}
      }
      ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'].forEach(function (k) {
        if (typeof world[k] === 'number') world[k] = 0;
      });
      if (Array.isArray(world.telegraphs)) world.telegraphs.length = 0;
      if (Array.isArray(world.groundZones)) world.groundZones.length = 0;
      if (world.zone !== 'DUNGEON' && Array.isArray(world.enemies)) {
        world.enemies = world.enemies.filter(function (e) {
          return !!(e && e.__v090Overland);
        });
      }
    }

    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    if (HC) {
      HC.lockedEnemyId = null;
      HC.lastTapEnemyId = null;
      if (HC.targetReticleEl) HC.targetReticleEl.style.display = 'none';
    }
    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    if (P242) {
      P242.synergyTargetId = '';
      P242.synergyReadyUntilMs = 0;
    }
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    if (P1) {
      P1.stickyTargetId = null;
      P1.stickyTargetUntilMs = 0;
    }
    var L243 = root.LFGLaunchV243 && root.LFGLaunchV243.state;
    if (L243) {
      L243.triadBeats = 0;
      L243.triadExpireAtMs = 0;
    }

    var rc = resolveRenderCoord();
    var clearMeshMap = function (mapObj) {
      if (!mapObj || typeof mapObj.forEach !== 'function') return;
      mapObj.forEach(function (mesh) {
        if (mesh) {
          mesh.visible = false;
          if (mesh.parent) {
            try { mesh.parent.remove(mesh); } catch (_) {}
          }
          disposeExpiredVfxObjectTreeV251(mesh);
        }
      });
      if (typeof mapObj.clear === 'function') mapObj.clear();
    };
    if (rc) {
      clearMeshMap(rc.monsterMeshes);
      clearMeshMap(rc.telegraphMeshes);
      clearMeshMap(rc.groundZoneMeshes);
    }

    if (typeof document !== 'undefined') {
      var strip = document.getElementById('v100-compact-enemy-strip');
      if (strip) strip.classList.remove('active', 'hard-locked');
      var castP = document.getElementById('v100-ces-cast-pill');
      if (castP) castP.style.display = 'none';
      var bossHud = document.getElementById('boss-hud');
      if (bossHud) bossHud.classList.remove('active');
      var ret = document.getElementById('v100-amber-lock-reticle');
      if (ret) ret.style.display = 'none';
      var plateRoot = document.getElementById('v100-enemy-plates-root') || document.getElementById('enemy-plates-layer');
      if (plateRoot && plateRoot.children) {
        for (var pi = 0; pi < plateRoot.children.length; pi++) {
          plateRoot.children[pi].style.display = 'none';
        }
      }
      if (document.body) {
        document.body.classList.remove('v243-enemy-bar-up', 'v243-triad-up', 'v086-boss-hud-up', 'v100-boss-active');
      }
    }
  }

  function forceRebuildCampCourtyardAndNpcsV245() {
    var w = resolveWorld();
    var wm = resolveWorldMgr();
    if (!w || w.zone !== 'CAMP' || !wm || !wm.lastWorldGroup || !wm.lastScene) return;

    var OW = root.LFGOpenWorld;
    if (OW && OW.state) OW.state.builtRegionId = null;
    var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
    if (P2) {
      P2.grassRegionBuilt = null;
      P2.chestsBuiltRegion = null;
    }
    var E18 = root.LFGEstates18 && root.LFGEstates18.state;
    if (E18) E18.builtCityDoorsRegion = null;
    var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
    if (QN) QN.npcBuiltRegion = null;

    if (typeof wm.buildZone === 'function') {
      try { wm.buildZone(wm.lastWorldGroup, wm.lastScene, 'CAMP'); } catch (_) {}
    }
    if (QN && QN.npcGroup && QN.npcGroup.parent !== wm.lastWorldGroup) {
      try { wm.lastWorldGroup.add(QN.npcGroup); } catch (_) {}
    }
    syncPartyFramesResourceBarsAndCanonNamesV245();
    scrubTopCompassAndTelemetryLeaksV245();
  }

  function executeAuthoritativeLeaveDungeonV245() {
    var w = resolveWorld();
    if (!w) return false;

    flushOrphanedJoystickAndPanPointersV250(false);
    w.inCombat = false;
    w.isSparring = false;
    w.armedSkillId = null;
    w.selectedUnitId = null;
    w.hardLockedEnemyId = null;
    if (Array.isArray(w.enemies)) w.enemies = [];
    if (Array.isArray(w.telegraphs)) w.telegraphs = [];
    if (Array.isArray(w.groundZones)) w.groundZones = [];
    ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'].forEach(function (k) {
      if (typeof w[k] === 'number') w[k] = 0;
    });

    purgeAllDungeonMeshesAndTargetHudV245(w);

    if (typeof w.enterCamp === 'function') {
      w.enterCamp();
    } else {
      w.zone = 'CAMP';
      if (w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
        w.callbacks.onZoneChange('CAMP');
      }
    }

    ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'].forEach(function (k) {
      if (typeof w[k] === 'number') w[k] = 0;
    });

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (lh) {
      lh.actionState = null;
      lh.pendingCast = null;
      lh.x = 0.0; lh.z = 2.4;
      lh.prevX = 0.0; lh.prevZ = 2.4;
      lh._renderX = 0.0; lh._renderZ = 2.4;
      lh.yaw = Math.atan2(-3.6 - 0.0, -7.8 - 2.4);
      lh.prevYaw = lh.yaw;
      lh.hp = lh.maxHp || lh.hp;
    }

    if (Array.isArray(w.party)) {
      var offs = [[-2.2, 4.6], [2.2, 4.6], [0.0, 5.6]];
      var oi = 0;
      for (var pi = 0; pi < w.party.length; pi++) {
        var m = w.party[pi];
        if (!m || m.isLocal) continue;
        var pt = offs[oi % offs.length];
        oi++;
        m.x = pt[0]; m.z = pt[1];
        m.prevX = pt[0]; m.prevZ = pt[1];
        m._renderX = pt[0]; m._renderZ = pt[1];
        m.vx = 0; m.vz = 0;
        m.hp = m.maxHp || m.hp;
      }
    }

    purgeAllDungeonMeshesAndTargetHudV245(w);
    v245.rebuiltForCurrentCampVisit = true;
    forceRebuildCampCourtyardAndNpcsV245();

    if (typeof document !== 'undefined') {
      var dr = document.getElementById('hud-menu-drawer');
      if (dr) dr.classList.remove('open');
      var qm = document.getElementById('v100-lfg-queue-modal');
      if (qm) qm.classList.remove('active');
    }

    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    if (LF && typeof LF.saveAllProgressNow === 'function') {
      LF.saveAllProgressNow(true);
    }
    var toast = document.getElementById('combat-toast');
    if (toast) {
      toast.textContent = 'Returned to Sanctuary Courtyard -- Progress Saved!';
      toast.style.display = 'block';
    }
    return true;
  }

  /* ==========================================================================
   * FIX 6: FULL-WIDTH DEDUPLICATED 18-ESTATES GALLERY & TOME MERGE
   * ========================================================================== */
  function deduplicateEstatesAndSyncHomeZoneV245() {
    var Eng = root.LFGEngine;
    var E18 = root.LFGEstates18;
    if (!v245.estatesDeduped && Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.charterEstates && E18 && E18.ESTATES_18_MAP) {
      var mapObj = Eng.WORLD_ATLAS_V070.charterEstates;
      Object.keys(mapObj).forEach(function (k) {
        if (!E18.ESTATES_18_MAP.has(k)) {
          delete mapObj[k];
        }
      });
      v245.estatesDeduped = true;
    }

    if (typeof document !== 'undefined' && document.body) {
      var w = resolveWorld();
      document.body.classList.toggle('v246-in-home-zone', !!(w && w.zone === 'HOME'));
    }
  }

  function scrubEstatesBroken3dPreviewAndRenderDefV245(forceDef) {
    deduplicateEstatesAndSyncHomeZoneV245();
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('estate-modal');
    if (!modal || !modal.classList.contains('active')) return;

    var v086Pane = document.getElementById('v086-est-two-pane');
    if (v086Pane) v086Pane.style.setProperty('display', 'none', 'important');

    var canvases = modal.querySelectorAll('canvas');
    for (var ci = 0; ci < canvases.length; ci++) {
      var cv = canvases[ci];
      var stageCard = cv.closest('.slot-row, [id*="stage"], [class*="stage"]') || cv.parentElement;
      if (stageCard && stageCard !== modal && !stageCard.contains(document.getElementById('estate-charter-list'))) {
        stageCard.classList.add('v245-hidden-3d-manor-box');
        if (stageCard.parentNode) stageCard.parentNode.removeChild(stageCard);
      } else if (cv.parentNode) {
        cv.parentNode.removeChild(cv);
      }
    }

    var E18 = root.LFGEstates18;
    var listEl = document.getElementById('estate-charter-list');
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!E18 || !Array.isArray(E18.ESTATES_18_CATALOG) || !listEl || !ss || !ss.profile) return;

    listEl.style.setProperty('display', 'flex', 'important');
    listEl.style.setProperty('width', '100%', 'important');

    if (!document.getElementById('v100-s10d-gallery-grid') && typeof E18.render18EstatesModal === 'function') {
      E18.render18EstatesModal();
    }

    var estState = (ss.profile.estates && ss.profile.estates.unlockedEstates) ? ss.profile.estates : {
      sovereignCharterWritAvailable: true,
      unlockedEstates: {},
      primarySeatEstateId: ''
    };
    var pickId = v245.selectedEstateId || estState.primarySeatEstateId || Object.keys(estState.unlockedEstates)[0] || 'EST_01_STARTER_QUARTERS';
    var ed = (E18.ESTATES_18_BY_ID && E18.ESTATES_18_BY_ID[pickId]) || E18.ESTATES_18_CATALOG[0];
    if (!ed) return;
    v245.selectedEstateId = ed.estateId;

    var cards = listEl.querySelectorAll('.v100-est18-card');
    for (var ki = 0; ki < cards.length; ki++) {
      var cEl = cards[ki];
      var actionNode = cEl.querySelector('[data-s10denter], [data-s10dbuy], [data-s10ddecor], [data-s10dprim]');
      var cid = actionNode
        ? (actionNode.getAttribute('data-s10denter') || actionNode.getAttribute('data-s10dbuy') ||
           actionNode.getAttribute('data-s10ddecor') || actionNode.getAttribute('data-s10dprim'))
        : '';
      if (cid) {
        cEl.setAttribute('data-v245estcard', cid);
        cEl.classList.toggle('v245-est-selected', cid === ed.estateId);
      }
    }

    var isOwned = !!estState.unlockedEstates[ed.estateId];
    var isPrimary = (estState.primarySeatEstateId === ed.estateId);
    var inThisHomeNow = !!(w && w.zone === 'HOME' && w.currentInstanceId === ed.estateId);
    var sig = [ed.estateId, isOwned, isPrimary, inThisHomeNow, estState.sovereignCharterWritAvailable, ss.profile.gold, ss.profile.schmeckles].join('|');

    var panel = document.getElementById('v245-estate-def-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'v245-estate-def-panel';
      listEl.insertBefore(panel, listEl.firstChild);
    } else if (!forceDef && v245.lastEstateDefSig === sig) {
      return;
    }
    v245.lastEstateDefSig = sig;

    var wingsSummary = ed.tier === 'PALACE'
      ? '3 Full Sovereign Wings (Grand Astral Rotunda, Forge Court & Trophy Sanctum -- ' + (ed.hallRadius * 2).toFixed(0) + 'm Hall)'
      : (ed.tier === 'MANOR'
        ? 'Cruciform 3-Wing Noble Atrium (Main Hall, East/West Alcove Wings & Reflecting Pool -- ' + (ed.hallRadius * 2).toFixed(0) + 'm Hall)'
        : 'Enclosed Timber-Beam & Stone Hearth Quarters (' + (ed.hallRadius * 2).toFixed(0) + 'm Private Sanctuary Loft)');

    var reqSummary = isOwned
      ? (isPrimary ? 'Owned & Active Primary Home (House Vault Linked)' : 'Owned Charter Deed (Ready to Enter or Set as Primary Home)')
      : (ed.tier === 'PALACE'
        ? ('Store / Writ Charter: ' + ed.schmeckleCost + ' Schmeckles or Signed Sovereign WRIT (Cosmetic Housing Only)')
        : (ed.tier === 'STARTER' && estState.sovereignCharterWritAvailable
          ? 'Eligible for 1 FREE Starter Charter Claim (+100 Housewarming Schmeckles!)'
          : ('Earned Deed Requirement: ' + ed.goldCost.toLocaleString() + 'g' + (ed.minLevel > 1 ? (' & Hero Lv.' + ed.minLevel + '+') : ''))));

    var tierCol = ed.tier === 'PALACE' ? '#facc15' : (ed.tier === 'MANOR' ? '#c084fc' : '#38bdf8');

    panel.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<div>' +
          '<span style="font-size:9px;font-weight:900;color:' + tierCol + ';letter-spacing:0.5px;">SELECTED ESTATE CHARTER DEFINITION &bull; ' + esc(ed.cityName.toUpperCase() + ' (' + ed.tierLabel.toUpperCase() + ')') + '</span>' +
          '<div style="font-size:13.5px;font-weight:900;color:#fffbeb;font-family:Cinzel,Georgia,serif;">' + esc(ed.name) + '</div>' +
        '</div>' +
        '<span class="pill" style="color:#fde68a;border-color:' + tierCol + ';font-size:9.5px;">Decor Capacity: ' + ed.propCap + ' Props</span>' +
      '</div>' +
      '<div style="font-size:10.4px;color:#e2e8f0;line-height:1.42;">' + esc(ed.vistaDesc) + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:5px;font-size:9.6px;">' +
        '<div style="background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.28);border-radius:6px;padding:4px 8px;color:#cbd5e1;"><strong style="color:#93c5fd;">Architecture:</strong> ' + esc(wingsSummary) + '</div>' +
        '<div style="background:rgba(15,23,42,0.85);border:1px solid rgba(74,222,128,0.32);border-radius:6px;padding:4px 8px;color:#86efac;"><strong>Sanctuary Boon:</strong> ' + esc(ed.boonName) + '</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:2px;">' +
        '<span style="font-size:9.6px;font-weight:800;color:' + (isOwned ? '#4ade80' : '#fde047') + ';">' + esc(reqSummary) + '</span>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
          (isOwned
            ? ((w && w.zone === 'HOME'
                ? '<button type="button" class="btn primary" data-v250est-exit="1" style="border-color:#4ade80;">Exit Estate to Courtyard</button>'
                : '') +
               (!inThisHomeNow
                 ? '<button type="button" class="btn primary" data-v245est-enter="' + esc(ed.estateId) + '">Enter 3D Estate</button>'
                 : '') +
               '<button type="button" class="btn" data-v245est-decor="' + esc(ed.estateId) + '">Decorate</button>' +
               (!isPrimary ? '<button type="button" class="btn" data-v245est-prim="' + esc(ed.estateId) + '">Set Primary Home</button>' : ''))
            : ('<button type="button" class="btn primary" data-v245est-buy="' + esc(ed.estateId) + '">' +
               (ed.tier === 'STARTER' && estState.sovereignCharterWritAvailable
                 ? 'Claim Free Starter (+100 Schm!)'
                 : (ed.tier === 'PALACE' ? ('Commission (' + ed.schmeckleCost + ' Schm)') : ('Purchase Deed (' + ed.goldCost.toLocaleString() + 'g)'))) +
               '</button>')) +
        '</div>' +
      '</div>';

    var bindAct = function (attr, handler) {
      var b = panel.querySelector('[' + attr + ']');
      if (b) b.addEventListener('click', function (ev) { ev.stopPropagation(); handler(b.getAttribute(attr)); });
    };
    bindAct('data-v250est-exit', function () { exitHomeEstateToCourtyardV250(null); });
    bindAct('data-v245est-enter', function (id) { E18.enter3dEstateInstance(id); });
    bindAct('data-v245est-decor', function (id) {
      if (E18.enter3dEstateInstance(id)) {
        setTimeout(function () { E18.openHomeOnlySimpleDecorStudio(); }, 60);
      }
    });
    bindAct('data-v245est-prim', function (id) {
      estState.primarySeatEstateId = id;
      if (typeof ss.setPrimaryEstateSeat === 'function') ss.setPrimaryEstateSeat(id);
      ss.save();
      v245.lastEstateDefSig = '';
      E18.render18EstatesModal();
      setTimeout(function () { scrubEstatesBroken3dPreviewAndRenderDefV245(true); }, 15);
    });
    bindAct('data-v245est-buy', function (id) {
      var r = E18.unlock18RegionalEstate(id, !!(w && w.inCombat));
      if (r && r.ok) {
        v245.lastEstateDefSig = '';
        E18.render18EstatesModal();
        setTimeout(function () { scrubEstatesBroken3dPreviewAndRenderDefV245(true); }, 15);
      } else if (r && r.reason) {
        var toast = document.getElementById('combat-toast');
        if (toast) { toast.textContent = r.reason; toast.style.display = 'block'; }
      }
    });
  }

  /* ==========================================================================
   * FIX 7: ONE-SHOT DUNGEON/HOME->CAMP COURTYARD REBUILD & LIVE QUEST CHEVRON
   * ========================================================================== */
  function compassDirFromDeltaV245(dx, dz) {
    var deg = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
    var dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function checkCampSceneAndNpcVisibilityIntegrityV245() {
    var w = resolveWorld();
    var wm = resolveWorldMgr();
    if (!w || isStartMenuOpen()) return;

    if (w.zone !== 'CAMP') {
      if (w.zone === 'HOME' && v245.lastKnownZone !== 'HOME') {
        v245.homeEnteredAtMs = Date.now();
        flushOrphanedJoystickAndPanPointersV250(false);
      }
      v245.rebuiltForCurrentCampVisit = false;
      v245.lastKnownZone = w.zone || '';
      return;
    }

    if ((v245.lastKnownZone === 'DUNGEON' || v245.lastKnownZone === 'HOME') && w.zone === 'CAMP') {
      var cameFromDng = (v245.lastKnownZone === 'DUNGEON');
      v245.lastKnownZone = 'CAMP';
      v245.rebuiltForCurrentCampVisit = true;
      if (cameFromDng) purgeAllDungeonMeshesAndTargetHudV245(w);
      forceRebuildCampCourtyardAndNpcsV245();
      return;
    }
    v245.lastKnownZone = 'CAMP';

    if (w.inCombat || !wm || !wm.lastWorldGroup || !wm.lastScene) return;
    var wg = wm.lastWorldGroup;
    var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;

    if (!v245.rebuiltForCurrentCampVisit && (!wg.children || wg.children.length < 2)) {
      v245.rebuiltForCurrentCampVisit = true;
      forceRebuildCampCourtyardAndNpcsV245();
    } else if (QN && Array.isArray(QN.liveNpcs)) {
      for (var i = 0; i < QN.liveNpcs.length; i++) {
        var ln = QN.liveNpcs[i];
        if (ln && ln.mesh && !ln.mesh.visible) {
          ln.mesh.visible = true;
        }
      }
    }
  }

  function resolveLiveQuestGuidanceTargetV245(w, ss) {
    var QN = root.LFGQuestsNpcs;
    if (!w || w.zone !== 'CAMP' || !ss || !QN || !Array.isArray(QN.QUEST_CATALOG)) return null;
    var qr = QN.getQuestRecord ? QN.getQuestRecord(ss) : null;
    if (!qr) return null;
    var curReg = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    var findNpc = function (npcId) {
      var list = (QN.REGION_NPCS && QN.REGION_NPCS[curReg]) || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].npcId === npcId) return list[i];
      }
      if (QN.state && Array.isArray(QN.state.liveNpcs)) {
        var live = QN.state.liveNpcs.find(function (n) { return n && n.def && n.def.npcId === npcId; });
        if (live && live.entity) return { name: live.def.name, x: live.entity.x, z: live.entity.z, npcId: npcId };
      }
      return null;
    };

    var isReady = function (qDef, prog) {
      if (!qDef || !prog) return false;
      return (prog.kills || 0) >= ((qDef.goals && qDef.goals.kills) || 0) &&
             (prog.harvests || 0) >= ((qDef.goals && qDef.goals.harvests) || 0);
    };

    var activeIds = Object.keys(qr.active || {});
    var qId = (qr.trackedId && qr.active[qr.trackedId]) ? qr.trackedId : (activeIds[0] || qr.trackedId);
    var q = QN.QUEST_CATALOG.find(function (x) { return x && x.questId === qId; }) ||
            QN.QUEST_CATALOG.find(function (c) { return c && !qr.completed[c.questId] && (!c.prevQuestId || qr.completed[c.prevQuestId]); });
    if (!q || q.regionId !== curReg) return null;

    var prog = qr.active[q.questId];
    var npc = findNpc(q.giverNpcId);
    var pfx = q.pinType === 'MSQ' ? 'Main Quest: ' : 'Side Quest: ';

    if (!prog) {
      if (!npc) return null;
      return {
        mode: 'OFFER', quest: q, npcId: npc.npcId, x: npc.x, z: npc.z,
        colorHex: q.pinType === 'MSQ' ? 0xfacc15 : 0x38bdf8,
        baseText: pfx + q.title + ' -- Speak to ' + npc.name
      };
    }

    if (isReady(q, prog)) {
      if (!npc) return null;
      return {
        mode: 'TURN_IN', quest: q, npcId: npc.npcId, x: npc.x, z: npc.z,
        colorHex: 0x4ade80,
        baseText: 'Complete! Return to ' + npc.name + ' (' + q.title + ')'
      };
    }

    var needKills = (q.goals.kills || 0) > (prog.kills || 0);
    var parts = [];
    if (q.goals.kills > 0) parts.push('Foes ' + Math.min(prog.kills || 0, q.goals.kills) + '/' + q.goals.kills);
    if (q.goals.harvests > 0) parts.push('Gather ' + Math.min(prog.harvests || 0, q.goals.harvests) + '/' + q.goals.harvests);

    var tx = 0.0, tz = 46.0, whereHint = 'Outside City Gates';
    if (q.questId === 'MSQ-01') {
      tx = needKills ? 4.8 : 5.4;
      tz = needKills ? 44.5 : 49.5;
      whereHint = needKills ? 'Outskirts Trail' : 'Roadside Vein';
    } else if (q.questId === 'MSQ-02') {
      var lh = w.getLocalHero ? w.getLocalHero() : null;
      if (lh && (lh.z || 0) > 22.0) {
        tx = 4.5; tz = 46.0;
        whereHint = 'Ashenhold Outskirts Hostiles';
      } else {
        tx = 0.0; tz = -12.2;
        whereHint = 'North Portal: Sunken Reliquary (or South Bridge)';
      }
    } else if (q.questId === 'SQ-01') {
      tx = 8.0; tz = 44.0;
      whereHint = 'South Bridge Basin Nodes';
    } else {
      tx = 4.0; tz = 44.0;
      whereHint = needKills ? 'Regional Hostiles Outside Gates' : 'Field Resource Nodes';
    }

    return {
      mode: 'OBJECTIVE', quest: q, npcId: npc ? npc.npcId : '', x: tx, z: tz,
      colorHex: 0xf59e0b, whereHint: whereHint,
      baseText: pfx + q.title + ' (' + parts.join(' | ') + ') -> ' + whereHint
    };
  }

  function syncQuestWaypointHudAnd3dChevronV245() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var wm = resolveWorldMgr();
    var T = root.THREE;
    var scene = wm && wm.lastScene;

    if (!w || !ss || isStartMenuOpen() || w.zone !== 'CAMP' || w.inCombat) {
      if (v245.questChevronGrp) v245.questChevronGrp.visible = false;
      return;
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var guide = resolveLiveQuestGuidanceTargetV245(w, ss);
    if (!lh || !guide) {
      if (v245.questChevronGrp) v245.questChevronGrp.visible = false;
      return;
    }

    var dx = guide.x - (lh.x || 0);
    var dz = guide.z - (lh.z || 0);
    var dist = Math.hypot(dx, dz);
    var dirStr = compassDirFromDeltaV245(dx, dz);
    var distLbl = dist < 2.6 ? 'HERE' : (Math.round(dist) + 'm ' + dirStr);

    if (typeof document !== 'undefined') {
      var pill = document.getElementById('focused-quest-pill');
      if (pill) {
        var wantPill = guide.baseText + ' [' + distLbl + ']';
        if (pill.textContent !== wantPill) {
          pill.__v241AllowAuthWrite = true;
          try { pill.textContent = wantPill; } finally { pill.__v241AllowAuthWrite = false; }
        }
      }

      var ctxPill = document.getElementById('context-action-pill');
      if (ctxPill && ctxPill.style.display !== 'none' && guide.mode === 'OBJECTIVE' && guide.npcId &&
          ctxPill.dataset.v090Npc === guide.npcId) {
        var clearPrompt = 'Quest Active: Go ' + dirStr + ' (' + Math.round(dist) + 'm) to ' + guide.whereHint + ' [F: Talk]';
        if (ctxPill.textContent !== clearPrompt) {
          ctxPill.textContent = clearPrompt;
        }
      }
    }

    if (!T || !scene) return;
    if (!v245.questChevronGrp || v245.questChevronScene !== scene) {
      var grp = new T.Group();
      grp.name = 'LFG_V245_QuestGuideChevron';
      var ringMat = new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.86, side: T.DoubleSide, depthWrite: false });
      var arrowBody = new T.Mesh(new T.ConeGeometry(0.28, 0.62, 4), ringMat);
      arrowBody.rotation.x = Math.PI * 0.5;
      arrowBody.position.z = 0.16;
      var tailRing = new T.Mesh(new T.RingGeometry(0.18, 0.28, 18), ringMat);
      tailRing.rotation.x = -Math.PI * 0.5;
      tailRing.position.z = -0.22;
      grp.add(arrowBody, tailRing);
      scene.add(grp);
      v245.questChevronGrp = grp;
      v245.questChevronScene = scene;
    }

    if (dist < 2.2) {
      v245.questChevronGrp.visible = false;
      return;
    }

    var ang = Math.atan2(dx, dz);
    var stepR = Math.min(2.15, dist * 0.55);
    var gx = (lh.x || 0) + Math.sin(ang) * stepR;
    var gz = (lh.z || 0) + Math.cos(ang) * stepR;
    var OW = root.LFGOpenWorld;
    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var gy = (OW && typeof OW.getWalkableSurfaceHeight === 'function')
      ? OW.getWalkableSurfaceHeight(regId, gx, gz) + 0.18
      : 0.18;

    v245.questChevronGrp.visible = true;
    v245.questChevronGrp.position.set(gx, gy + Math.sin(Date.now() * 0.005) * 0.05, gz);
    v245.questChevronGrp.rotation.y = ang;
    v245.questChevronGrp.traverse(function (n) {
      if (n && n.isMesh && n.material && n.material.color) {
        n.material.color.setHex(guide.colorHex || 0xfacc15);
      }
    });
  }

  /* ==========================================================================
   * 8. OUTERMOST ENGINE, ANTI-TELEPORT & OUTER FPS GATE WIRING (ONCE-ONLY)
   * ========================================================================== */
  function installOutermostEngineAndExitHooksV245() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    if (LF && LF.executeCombatSafeLeaveDungeonV240 !== executeAuthoritativeLeaveDungeonV245) {
      LF.executeCombatSafeLeaveDungeonV240 = executeAuthoritativeLeaveDungeonV245;
    }

    var HudMod = root.LFGRenderHud;
    var RC = HudMod && HudMod.RenderCoordinator3D;
    if (RC && RC.prototype && !RC.prototype.__v245RcWrapped) {
      RC.prototype.__v245RcWrapped = true;
      var prevSync = RC.prototype.syncAndRender;
      RC.prototype.syncAndRender = function (world, dt, inputState) {
        v245.capturedRenderCoord = this;
        if (this.camera) v245.activeRenderCamera = this.camera;
        fixShadowSkirmisherFacingV249();
        return prevSync.apply(this, arguments);
      };
    }

    if (CWP && typeof CWP.enterCamp === 'function' && !CWP.__v245EnterCampWrapped) {
      CWP.__v245EnterCampWrapped = true;
      var origEnterCamp = CWP.enterCamp;
      CWP.enterCamp = function () {
        var prevZone = this.zone;
        var wasDng = (prevZone === 'DUNGEON');
        var wasHome = (prevZone === 'HOME');
        if (wasDng || wasHome) {
          this.inCombat = false;
          this.selectedUnitId = null;
          this.hardLockedEnemyId = null;
          if (Array.isArray(this.enemies)) this.enemies = [];
        }
        var out = origEnterCamp.apply(this, arguments);
        ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'].forEach(function (k) {
          if (typeof this[k] === 'number') this[k] = 0;
        }, this);
        if (wasDng) purgeAllDungeonMeshesAndTargetHudV245(this);
        if (wasDng || wasHome) {
          v245.rebuiltForCurrentCampVisit = true;
          setTimeout(forceRebuildCampCourtyardAndNpcsV245, 0);
        }
        return out;
      };
    }

    if (CWP && !CWP.__v245StepWrappedOnce) {
      var curStep = CWP.step || CWP.stepTick;
      if (curStep) {
        CWP.__v245StepWrappedOnce = true;
        var prevStep = curStep;
        var v245Step = function (dt) {
          var safeDt = Math.min(0.05, Math.max(0.016, Number(dt) || 0.033));
          installExtraFctBannerSuppressorV245(this);
          installCombatAttackAndSkillSfxHooksV251(this);

          if (this.pausedByStartMenu && !isStartMenuOpen()) {
            this.pausedByStartMenu = false;
          }

          injectFallbackJoystickMovementWithLiveCameraV250(this);
          sanitizeDungeonBossAndAddsV245(this, safeDt);

          var stashedEffigyTgs = null;
          if (this.zone === 'HOME' && Array.isArray(this.telegraphs) && this.telegraphs.length > 0) {
            var keepTgs = [];
            for (var ti = 0; ti < this.telegraphs.length; ti++) {
              var tg = this.telegraphs[ti];
              if (tg && (tg.__v100EffigyParseTg || tg.casterId === 'SANCTUM_EFFIGY')) {
                if ((Number(tg.elapsed) || 0) < (Number(tg.windup) || 1.35)) {
                  if (!stashedEffigyTgs) stashedEffigyTgs = [];
                  stashedEffigyTgs.push(tg);
                }
              } else if (tg) {
                keepTgs.push(tg);
              }
            }
            if (stashedEffigyTgs) this.telegraphs = keepTgs;
          }

          var isCampActive = (this.zone === 'CAMP' && !this.pausedByStartMenu);
          var lh = (!this.pausedByStartMenu && this.getLocalHero) ? this.getLocalHero() : null;
          var preX = (lh && isCampActive) ? lh.x : NaN;
          var preZ = (lh && isCampActive) ? lh.z : NaN;

          /* ?v=251 Anti-Teleport Fix: Exempt melee attack lunges, skills, dodges & active combat from
           * lfg_world_open_v090's backwardsSnap rollback while keeping engine auto-unstick timers zeroed! */
          if (isCampActive && lh) {
            this._stuckTimer = 0;
            this.stuckTimer = 0;
            this.autoUnstickTimer = 0;
            lh.stuckTimer = 0;
            lh._stuckTimer = 0;
          }
          var inCombatLunge = !!(
            isCampActive && lh && (
              this.inCombat ||
              lh.actionState ||
              lh.pendingCast ||
              (Number(lh.dodgeTimer) || 0) > 0 ||
              Date.now() < v245.combatLungeGraceUntilMs
            )
          );
          var prevUnstickBypass = !!root.__LFG_MANUAL_UNSTICK_ACTIVE__;
          if (inCombatLunge) {
            root.__LFG_MANUAL_UNSTICK_ACTIVE__ = true;
          }

          var aiTank = (isCampActive && this.inCombat && Array.isArray(this.party))
            ? this.party.find(function (p) { return p && !p.isLocal && p.hp > 0 && p.classId === 'ironclad_vanguard'; })
            : null;
          var tankPreX = aiTank ? aiTank.x : NaN;
          var tankPreZ = aiTank ? aiTank.z : NaN;

          var out;
          try {
            out = prevStep.call(this, safeDt);
          } catch (_) {
          } finally {
            if (inCombatLunge && !prevUnstickBypass) {
              root.__LFG_MANUAL_UNSTICK_ACTIVE__ = false;
            }
            if (stashedEffigyTgs && Array.isArray(this.telegraphs)) {
              for (var si = 0; si < stashedEffigyTgs.length; si++) {
                this.telegraphs.push(stashedEffigyTgs[si]);
              }
            }
          }

          if (this.zone === 'HOME' && lh) {
            if (!Number.isFinite(lh.x) || !Number.isFinite(lh.z)) {
              lh.x = 0; lh.z = 4.85;
              lh.prevX = 0; lh.prevZ = 4.85;
            }
            if (!Number.isFinite(lh.vx)) lh.vx = 0;
            if (!Number.isFinite(lh.vz)) lh.vz = 0;
          }

          /* Only guard against NaN or corrupted >28m single-tick coordinate explosions (never clamp 2.5m-14m melee/skill lunges!) */
          if (lh && isCampActive && Number.isFinite(preX) && Number.isFinite(preZ)) {
            if (!Number.isFinite(lh.x) || !Number.isFinite(lh.z)) {
              lh.x = preX;
              lh.z = preZ;
            }
          }

          if (aiTank && Number.isFinite(tankPreX) && Number.isFinite(tankPreZ)) {
            var tDx = (aiTank.x || 0) - tankPreX;
            var tDz = (aiTank.z || 0) - tankPreZ;
            var tDist = Math.hypot(tDx, tDz);
            var maxTankStep = 6.2 * safeDt;
            if (tDist > maxTankStep && tDist < 18.0) {
              aiTank.prevX = tankPreX;
              aiTank.prevZ = tankPreZ;
              aiTank.x = tankPreX + (tDx / tDist) * maxTankStep;
              aiTank.z = tankPreZ + (tDz / tDist) * maxTankStep;
              aiTank.vx = (aiTank.x - tankPreX) / safeDt;
              aiTank.vz = (aiTank.z - tankPreZ) / safeDt;
            }
          }

          sanitizeDungeonBossAndAddsV245(this, safeDt);

          if (this.zone !== 'DUNGEON') {
            ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat'].forEach(function (k) {
              if (typeof this[k] === 'number' && this[k] >= 90) this[k] = 0;
            }, this);
          }
          return out;
        };
        v245Step.__v245IsOutermostStep = true;
        v245Step.__v244IsOutermostAlphaStep = true;
        v245Step.__v242IsOutermostStep = true;
        v245Step.__v240IsOutermostMasterStep = true;
        if (CWP.step) CWP.step = v245Step;
        else CWP.stepTick = v245Step;
      }
    }

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v245RenderHooked) {
      GWM.prototype.__v245RenderHooked = true;
      var prevRf = GWM.prototype.renderFrame;
      GWM.prototype.renderFrame = function (scene, camera) {
        if (camera) v245.activeRenderCamera = camera;

        /* ?v=251 TRUE OUTERMOST 30/45/60 FPS FRAME GATE:
         * Skips ALL 13 inner renderFrame wrappers + DOM scans + Three.js traversals on off-budget
         * 60/120 Hz frames while delegating inner frameIntervalMs=0 during drawn frames so v241 never double-skips! */
        var perfSt = root.LFGLaunchFixV241 && root.LFGLaunchFixV241.perfState;
        var targetInterval = (perfSt && Number(perfSt.frameIntervalMs) > 0) ? Number(perfSt.frameIntervalMs) : 0;
        var nowPerf = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
        if (targetInterval > 0 && v245.outerLastRenderPerfMs > 0) {
          var elapsedPerf = nowPerf - v245.outerLastRenderPerfMs;
          if (elapsedPerf < targetInterval) {
            return undefined;
          }
          v245.outerLastRenderPerfMs = nowPerf - (elapsedPerf % targetInterval);
        } else {
          v245.outerLastRenderPerfMs = nowPerf;
        }

        fixShadowSkirmisherFacingV249();
        syncCharacterCameraFillLightAndRigColorsV248(scene, camera, false);

        if (typeof document !== 'undefined') {
          var overlayNow = !!(
            document.querySelector('.modal-backdrop.active') ||
            (document.getElementById('gear-drawer') && document.getElementById('gear-drawer').classList.contains('open')) ||
            (document.getElementById('hud-menu-drawer') && document.getElementById('hud-menu-drawer').classList.contains('open'))
          );
          if (overlayNow !== v245.lastModalOverlayOpen) {
            v245.lastModalOverlayOpen = overlayNow;
            flushOrphanedJoystickAndPanPointersV250(false);
          }
        }

        var savedInnerInterval = perfSt ? perfSt.frameIntervalMs : 0;
        if (perfSt) perfSt.frameIntervalMs = 0;
        var out;
        try {
          out = prevRf.apply(this, arguments);
        } finally {
          if (perfSt) perfSt.frameIntervalMs = savedInnerInterval;
        }

        scrubTopCompassAndTelemetryLeaksV245();
        syncHomeExitHudPillAndWalkTriggerV250();
        installEnemyAndPlayerEmblemGuardsV245();
        syncInlineZealAndBellTriadRowV245();
        syncQuestWaypointHudAnd3dChevronV245();
        return out;
      };
    }
  }

  function installWindowUiInterceptorsV245() {
    if (typeof document === 'undefined' || root.__v245UiClicksBound) return;
    root.__v245UiClicksBound = true;

    document.addEventListener('input', function (ev) {
      var t = ev.target;
      if (t && (t.id === 'v085-quick-vol-slider' || t.hasAttribute('data-lfg-vol-slider'))) {
        v245.inUserSliderInput = true;
        setTimeout(function () { v245.inUserSliderInput = false; }, 140);
      }
    }, true);

    root.addEventListener('keydown', function (ev) {
      if (!ev || !ev.key || ev.repeat) return;
      var tag = (ev.target && ev.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      var k = ev.key.toLowerCase();
      if (k === 'f' || k === 'e') {
        var w = resolveWorld();
        if (w && w.zone === 'HOME' && !w.inCombat && !isStartMenuOpen()) {
          var act = w.getNearestContextInteractable ? w.getNearestContextInteractable() : null;
          if (act && (act.id === 'V250_HOME_EXIT' || act.id === 'V100_HOME_EXIT')) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            exitHomeEstateToCourtyardV250(null);
          }
        }
      }
    }, true);

    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      if (t.closest('#context-action-pill')) {
        var wCtx = resolveWorld();
        if (wCtx && wCtx.zone === 'HOME' && !wCtx.inCombat) {
          var ctxEl = document.getElementById('context-action-pill');
          var act = wCtx.getNearestContextInteractable ? wCtx.getNearestContextInteractable() : null;
          if ((ctxEl && ctxEl.dataset.v250HomeExit === '1') ||
              (act && (act.id === 'V250_HOME_EXIT' || act.id === 'V100_HOME_EXIT')) ||
              (ctxEl && /Exit .*Estate to Courtyard|Return to Open World Courtyard/i.test(ctxEl.textContent || ''))) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            exitHomeEstateToCourtyardV250(null);
            return;
          }
        }
      }

      var ftAttrBtn = t.closest('[data-v240ft], [data-v100shrine], [data-fastshrine], [data-v100setshrine]');
      if (ftAttrBtn) {
        var ftRid = ftAttrBtn.getAttribute('data-v240ft') ||
          ftAttrBtn.getAttribute('data-v100shrine') ||
          ftAttrBtn.getAttribute('data-fastshrine') ||
          ftAttrBtn.getAttribute('data-v100setshrine');
        if (ftRid) {
          ev.stopImmediatePropagation();
          ev.preventDefault();
          executeAuthoritativeFastTravelV250(ftRid);
          return;
        }
      }
      if (t.closest('#v240-map-ft-btn, #v100-map-act-shrine')) {
        var VC = root.LFGVfxCompass;
        var wMap = resolveWorld();
        var zRid = (VC && VC.state && VC.state.mapRegionId) || (wMap && wMap.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
        ev.stopImmediatePropagation();
        ev.preventDefault();
        executeAuthoritativeFastTravelV250(zRid);
        return;
      }

      if (t.closest('#v236-qm-leave-dng') ||
          (t.closest('#v100-hub-queue-tile') && resolveWorld() && resolveWorld().zone === 'DUNGEON')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        executeAuthoritativeLeaveDungeonV245();
        return;
      }

      if (t.closest('#compass-ribbon, #v100-minimap-canvas, #v11c-hub-map-tile, #v11c-open-world-map-from-set, [data-openmap]')) {
        setTimeout(restoreCartographicWorldMapV245, 10);
        setTimeout(restoreCartographicWorldMapV245, 70);
      }

      if (t.closest('#settings-open-btn, #pg-open-settings-btn, [data-settab="set-pane-credits"], [data-settab="set-pane-av"]')) {
        setTimeout(function () {
          hydrateSettingsBuffsAndDebuffsLegendV245(true);
          mountSfxVolumeControlInSettingsV251();
        }, 18);
      }

      var estCard = t.closest('#estate-modal [data-v245estcard]');
      if (estCard && !t.closest('button')) {
        var pickedEst = estCard.getAttribute('data-v245estcard');
        if (pickedEst) {
          v245.selectedEstateId = pickedEst;
          v245.lastEstateDefSig = '';
          scrubEstatesBroken3dPreviewAndRenderDefV245(true);
        }
      }
      if (t.closest('#drawer-estates-btn, #estate-open-btn, #v236-qm-estates-btn, #v11c-hub-estates-tile, #estate-modal [data-s10dcity], #estate-modal [data-s10dtier]')) {
        deduplicateEstatesAndSyncHomeZoneV245();
        setTimeout(function () {
          if (root.LFGEstates18 && typeof root.LFGEstates18.render18EstatesModal === 'function') {
            root.LFGEstates18.render18EstatesModal();
          }
          scrubEstatesBroken3dPreviewAndRenderDefV245(true);
        }, 18);
        setTimeout(function () { scrubEstatesBroken3dPreviewAndRenderDefV245(true); }, 85);
      }

      if (t.closest('#v090-qm-accept-btn, #v090-qm-complete-btn, [data-v234acceptq]')) {
        setTimeout(syncQuestWaypointHudAnd3dChevronV245, 20);
      }
    }, true);
  }

  function runAlphaV245Tick() {
    injectAlphaV245Styles();
    enforceAlpha100VersionLockV245();
    installTouchAndModalFreezeGuardsV250();
    installVfxGpuMemoryScrubberAndCompassDirtyCheckV251();
    installEstateAndWorldMapPatchesV250();
    fixShadowSkirmisherFacingV249();
    installModelBuildBrightenerHooksV248();
    installWindowCapturePartyClickV245();
    installOutermostEngineAndExitHooksV245();
    var w = resolveWorld();
    installExtraFctBannerSuppressorV245(w);
    installCombatAttackAndSkillSfxHooksV251(w);
    protectShuffledMusicAndAntiDropoutV251();
    syncPartyFramesResourceBarsAndCanonNamesV245();
    syncInlineZealAndBellTriadRowV245();
    checkCampSceneAndNpcVisibilityIntegrityV245();
    syncHomeExitHudPillAndWalkTriggerV250();
    syncCharacterCameraFillLightAndRigColorsV248(null, null, false);
    trimExcessHudDomNodesV251();

    if (!w || !w.inCombat) {
      mountSfxVolumeControlInSettingsV251();
      restoreCartographicWorldMapV245();
      scrubTopCompassAndTelemetryLeaksV245();
      hydrateSettingsBuffsAndDebuffsLegendV245(false);
      scrubEstatesBroken3dPreviewAndRenderDefV245(false);
    }
  }

  function bootAlphaV245() {
    loadSavedSfxPrefsV251();
    installWindowUiInterceptorsV245();
    installWindowCapturePartyClickV245();
    installTouchAndModalFreezeGuardsV250();
    runAlphaV245Tick();

    setTimeout(runAlphaV245Tick, 520);
    setTimeout(runAlphaV245Tick, 990);
    setInterval(runAlphaV245Tick, 720);
  }

  root.LFGAlphaV245 = {
    version: 'Alpha-1.0.0-V251',
    state: v245,
    STATUS_EMBLEM_CATALOG_V245: STATUS_EMBLEM_CATALOG_V245,
    fixShadowSkirmisherFacingV249: fixShadowSkirmisherFacingV249,
    exitHomeEstateToCourtyardV250: exitHomeEstateToCourtyardV250,
    executeAuthoritativeFastTravelV250: executeAuthoritativeFastTravelV250,
    flushOrphanedJoystickAndPanPointersV250: flushOrphanedJoystickAndPanPointersV250,
    playProceduralCombatSfxV251: playProceduralCombatSfxV251,
    disposeExpiredVfxObjectTreeV251: disposeExpiredVfxObjectTreeV251,
    executeAuthoritativeLeaveDungeonV245: executeAuthoritativeLeaveDungeonV245,
    forceRebuildCampCourtyardAndNpcsV245: forceRebuildCampCourtyardAndNpcsV245,
    hydrateSettingsBuffsAndDebuffsLegendV245: hydrateSettingsBuffsAndDebuffsLegendV245,
    scrubEstatesBroken3dPreviewAndRenderDefV245: scrubEstatesBroken3dPreviewAndRenderDefV245,
    syncCharacterCameraFillLightAndRigColorsV248: syncCharacterCameraFillLightAndRigColorsV248
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () { setTimeout(bootAlphaV245, 345); });
    } else {
      setTimeout(bootAlphaV245, 345);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
