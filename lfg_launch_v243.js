/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 FINAL LAUNCH PATCH (?v=243)
 * File: lfg_launch_v243.js (Loads after lfg_launch_fix_v242.js & lfg_polish_v242.js)
 *
 * Authoritative Consolidation of All Launch Fixes + First-Bell Resonance Triad:
 * 1. Deeper Six Lands World Colors & Chiseled Dark Rocks (Zero Faded Grass/Fog)
 * 2. True Flush-Left Party Group in Fullscreen (left: 3px, Zero Cutout Gap)
 * 3. Golden Hero Level + Gold Box Locked Strictly on TOP of Garrick / Party List
 * 4. Clean Bottom-Center HUD Stack:
 *    [Bottom] Player HP & Magicka/Stamina (Duplicate Lv & Gold Removed)
 *    [Above Vitals] Enemy Health & Posture Strip
 *    [Above Enemy Strip] Posture Break & All Notifications (#combat-toast)
 * 5. Clicking Any Teammate Shows Live MAGICKA or STAMINA (Replaces Dup HP%)
 * 6. Right-Side Prompt De-Collision (Never Covers [Map] or [Health x4]),
 *    Full Companion Names (No "Gar..."), [Jump to Bag Upgrades] Pill, &
 *    "Unlocks at Lv. 6" Ultimate Slot Label
 * 7. Deliberate Combat Pacing + Auto-Lock on ATK + Garrick Frontline Sprint
 * 8. NEW: "First-Bell Resonance Triad" (Solo + 4-Player Co-Op Shared 3-Beat
 *    Harmonic Combo -- Zero Lag, Pooled 3D Ring, WebAudio Bell Chord, 50ms
 *    Monster Flinch, +22 Resource Surge & +20 Posture Break; Strict 0-Dmg Cleric)
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_LAUNCH_V243_APPLIED__) return;
  root.__LFG_LAUNCH_V243_APPLIED__ = true;

  var v243 = {
    paletteApplied: false,
    rocksChiseledKey: '',
    selectedAllyId: '',
    triadBeats: 0,
    triadLabels: ['', '', ''],
    triadExpireAtMs: 0,
    triadCooldownUntilMs: 0,
    lastBeatAtMs: 0,
    lastPartyActionSigs: {},
    bellRingMesh: null,
    bellRingScene: null,
    bellRingLife: 0,
    sfxCtx: null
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

  function showBottomToastV243(msg) {
    if (typeof document === 'undefined' || !msg) return;
    var el = document.getElementById('combat-toast');
    if (!el) return;
    el.textContent = msg;
    el.style.display = 'block';
  }

  /* ==========================================================================
   * 1. AUTHORITATIVE HUD CSS: FLUSH-LEFT PARTY (ZERO FULLSCREEN GAP),
   *    GOLDEN BOX STRICTLY ON TOP, BOTTOM-CENTER STACK (VITALS -> ENEMY ->
   *    POSTURE BREAK & NOTIFICATIONS), & NON-OVERLAPPING PROMPTS
   * ========================================================================== */
  function injectV243MasterStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v243-master-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v243-master-styles';
    st.textContent = [
      /* A. True Flush-Left Party Group in Fullscreen (Overrides env(safe-area-inset-left) Gap!) */
      'html body #party-frames-wrap,',
      'html body:not(.desktop-mmo-hud) #party-frames-wrap,',
      'html body.v086-boss-hud-up #party-frames-wrap,',
      'html body.v100-boss-active #party-frames-wrap,',
      'html body.desktop-mmo-hud #party-frames-wrap {',
      '  position: fixed !important;',
      '  top: 6px !important;',
      '  left: 3px !important;',
      '  right: auto !important;',
      '  margin-left: 0 !important;',
      '  padding-left: 0 !important;',
      '  transform: none !important;',
      '  width: 154px !important;',
      '  display: flex !important;',
      '  flex-direction: column !important;',
      '  gap: 4px !important;',
      '  z-index: 15 !important;',
      '}',

      /* B. Golden Hero Level & Gold Box Strictly FIRST Above Garrick */
      'html body #v240-hero-rank-banner {',
      '  order: -99 !important;',
      '  display: flex !important;',
      '  align-items: center !important;',
      '  justify-content: space-between !important;',
      '  width: 100% !important;',
      '  box-sizing: border-box !important;',
      '  padding: 5px 8px !important;',
      '  margin: 0 0 2px 0 !important;',
      '  border-radius: 7px !important;',
      '  background: linear-gradient(135deg, #78350f 0%, #451a03 100%) !important;',
      '  border: 1.5px solid #facc15 !important;',
      '  color: #fde047 !important;',
      '  font-family: "Cinzel", Georgia, serif !important;',
      '  font-size: 10.1px !important;',
      '  font-weight: 900 !important;',
      '  box-shadow: 0 3px 10px rgba(0,0,0,0.92), inset 0 1px 0 rgba(254,240,138,0.34) !important;',
      '}',
      'html body #v100-clean-party-list, html body #party-frames { order: 1 !important; }',
      'html body #party-frames-wrap > .interactive { order: 2 !important; }',

      /* C. Chronicle & Loot Log Tucked Cleanly Beside Flush-Left Party Group (Clears Compass!) */
      'html body #v100-loot-ticker, html body:not(.desktop-mmo-hud) #v100-loot-ticker, html body.desktop-mmo-hud #v100-loot-ticker {',
      '  top: 6px !important;',
      '  left: 162px !important;',
      '  transform: none !important;',
      '  width: clamp(106px, calc(50vw - 388px), 184px) !important;',
      '  max-width: calc(50vw - 224px - 164px) !important;',
      '}',

      /* D. Permanently Remove Duplicate Level & Gold From Above Bottom HP & Magicka/Stamina Bars */
      'html body #player-lv-label,',
      'html body #gold-readout,',
      'html body #player-vitals-card .v100-eso-top-meta,',
      'html body #player-vitals-card .v242-hide-dup-lv-row {',
      '  display: none !important;',
      '  visibility: hidden !important;',
      '  height: 0 !important;',
      '  margin: 0 !important;',
      '  padding: 0 !important;',
      '  overflow: hidden !important;',
      '}',

      /* E. Locked Bottom-Center Stack:
       *    [Bottom] Player HP & Magicka/Stamina
       *    [Above Vitals] Enemy Health Strip
       *    [Above Enemy Strip] Posture Break & All Notifications (#combat-toast) */
      'html body #combat-toast, html body #hud-root #combat-toast {',
      '  position: fixed !important;',
      '  top: auto !important;',
      '  bottom: calc(54px + env(safe-area-inset-bottom, 0px)) !important;',
      '  left: 50% !important;',
      '  right: auto !important;',
      '  transform: translateX(-50%) !important;',
      '  z-index: 10095 !important;',
      '  pointer-events: none !important;',
      '  background: linear-gradient(180deg, rgba(28, 18, 10, 0.97), rgba(12, 10, 22, 0.99)) !important;',
      '  border: 1.5px solid #f59e0b !important;',
      '  border-radius: 9px !important;',
      '  color: #fef3c7 !important;',
      '  font-size: 10.8px !important;',
      '  font-weight: 900 !important;',
      '  padding: 4px 13px !important;',
      '  max-width: min(440px, 82vw) !important;',
      '  white-space: nowrap !important;',
      '  overflow: hidden !important;',
      '  text-overflow: ellipsis !important;',
      '  text-align: center !important;',
      '  box-shadow: 0 6px 20px rgba(0,0,0,0.94) !important;',
      '  transition: bottom 0.12s ease !important;',
      '}',
      'html body.v243-enemy-bar-up #combat-toast, html body.v243-enemy-bar-up #hud-root #combat-toast {',
      '  bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.v243-triad-up #combat-toast, html body.v243-triad-up #hud-root #combat-toast {',
      '  bottom: calc(72px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.v243-enemy-bar-up.v243-triad-up #combat-toast, html body.v243-enemy-bar-up.v243-triad-up #hud-root #combat-toast {',
      '  bottom: calc(102px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.desktop-mmo-hud #combat-toast { bottom: 124px !important; }',
      'html body.desktop-mmo-hud.v243-enemy-bar-up #combat-toast { bottom: 154px !important; }',

      /* F. Slim First-Bell Resonance Triad 3-Rune Bar */
      '#v243-first-bell-triad {',
      '  display: none; align-items: center; justify-content: center; gap: 5px;',
      '  margin: 0 auto 3px auto; padding: 2px 8px; border-radius: 7px;',
      '  background: rgba(14, 11, 24, 0.94); border: 1px solid rgba(217, 119, 6, 0.68);',
      '  font-family: "Cinzel", Georgia, serif; font-size: 8.6px; font-weight: 900;',
      '  color: #cbd5e1; width: max-content; max-width: 320px;',
      '}',
      '#v243-first-bell-triad.active { display: flex; }',
      '.v243-bell-pip {',
      '  display: inline-flex; align-items: center; padding: 1px 6px;',
      '  border-radius: 5px; border: 1px solid rgba(148,163,184,0.35);',
      '  background: rgba(15,23,42,0.85); color: #64748b; transition: all 0.14s ease;',
      '}',
      '.v243-bell-pip.lit {',
      '  border-color: #facc15; background: linear-gradient(135deg, #78350f, #b45309);',
      '  color: #fef08a; box-shadow: 0 0 8px rgba(250,204,21,0.55);',
      '}',

      /* G. Right-Side Prompt De-Collision (Never Covers [Map] or [Health x4] Potion!) */
      'html body:not(.desktop-mmo-hud) #v242-oath-synergy-btn {',
      '  right: 74px !important; bottom: 168px !important; padding: 5px 10px !important; font-size: 9.6px !important;',
      '}',
      'html body:not(.desktop-mmo-hud) #tera-chain-btn {',
      '  right: 74px !important; bottom: 204px !important; padding: 5px 10px !important; font-size: 9.6px !important;',
      '}',

      /* H. Teammate Clicked Resource Bar (MAG / STAM) & Full Overhead Ally Names (No "Gar...") */
      '.v243-ally-res-wrap { display: none; flex-direction: column; gap: 2px; margin-top: 3px; }',
      '.v243-ally-inspected .v243-ally-res-wrap { display: flex; }',
      'html body .ally-oh-pill { max-width: none !important; overflow: visible !important; text-overflow: clip !important; }',

      /* I. Single Unified Gear Inspector Lock */
      'html body #gd-inspector-card > *:not(#v242-unified-inspector-card) { display: none !important; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * 2. DEEPER SIX LANDS WORLD COLORS & CHISELED DARK BASALT BOULDERS
   * ========================================================================== */
  function enforceDeeperWorldAndChiseledRocksV243() {
    var OW = root.LFGOpenWorld;
    var wm = resolveWorldMgr();
    var w = resolveWorld();
    if (!OW || !OW.REGION_SPECS) return;

    if (!v243.paletteApplied) {
      v243.paletteApplied = true;
      var r1 = OW.REGION_SPECS.REG_01_ASHENHOLD_BASIN;
      if (r1) {
        r1.fogHex = 0x7c9ab4;
        r1.fogDensity = 0.0018;
        r1.sunInt = 2.45;
        r1.hemiSky = 0xb8d4f4;
        r1.hemiGround = 0x261d13;
        r1.treeFoliageHex = 0x15571e;
        r1.rockHex = 0x3a3834;
        if (r1.pal) {
          r1.pal.lowGrass = [20, 86, 29];
          r1.pal.highGrass = [35, 114, 41];
          r1.pal.cliffRock = [50, 48, 44];
          r1.pal.roadDirt = [66, 44, 27];
        }
      }
      if (OW.state && OW.state.splatTexCache) {
        Object.keys(OW.state.splatTexCache).forEach(function (k) {
          var tx = OW.state.splatTexCache[k];
          if (tx && tx.dispose) { try { tx.dispose(); } catch (_) {} }
          delete OW.state.splatTexCache[k];
        });
      }
      if (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state) {
        root.LFGPhase2NextGen.state.grassRegionBuilt = null;
      }
      if (wm && wm.lastWorldGroup && wm.lastScene && (!w || w.zone === 'CAMP') && typeof wm.buildZone === 'function') {
        try { wm.buildZone(wm.lastWorldGroup, wm.lastScene, 'CAMP'); } catch (_) {}
      }
    }

    if (wm && wm.renderer && wm.renderer.toneMappingExposure > 1.03) {
      wm.renderer.toneMappingExposure = 1.01;
    }

    var scene = wm && wm.lastScene;
    if (scene && (!w || w.zone === 'CAMP')) {
      var regId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
      var spec = OW.REGION_SPECS[regId] || OW.REGION_SPECS.REG_01_ASHENHOLD_BASIN;
      if (scene.fog && scene.fog.color) {
        scene.fog.density = spec.fogDensity || 0.0018;
        scene.fog.color.setHex(spec.fogHex);
      }
      for (var i = 0; i < scene.children.length; i++) {
        var ch = scene.children[i];
        if (!ch) continue;
        if (ch.isHemisphereLight) {
          ch.intensity = 0.72;
          ch.color.setHex(spec.hemiSky);
          ch.groundColor.setHex(spec.hemiGround);
        } else if (ch.isDirectionalLight) {
          ch.intensity = spec.sunInt || 2.45;
        }
      }

      /* Turn smooth pale-grey marshmallow boulders into chiseled dark faceted medieval rock */
      var rkKey = regId + '_' + (wm.lastWorldGroup ? wm.lastWorldGroup.children.length : 0);
      if (v243.rocksChiseledKey !== rkKey && wm.lastWorldGroup) {
        v243.rocksChiseledKey = rkKey;
        wm.lastWorldGroup.traverse(function (n) {
          if (!n || !n.isMesh || !n.material || !n.geometry) return;
          var gType = String(n.geometry.type || '');
          if ((gType.indexOf('Dodecahedron') >= 0 || gType.indexOf('Icosahedron') >= 0 || gType.indexOf('Sphere') >= 0) &&
              n.material.color && n.scale && n.scale.x >= 0.85 && n.position.y < 3.6) {
            var c = n.material.color;
            if (Math.abs(c.r - c.g) < 0.09 && Math.abs(c.g - c.b) < 0.09 && c.r > 0.24 && c.r < 0.76) {
              n.material = n.material.clone();
              n.material.color.setHex(spec.rockHex || 0x3a3834);
              n.material.roughness = 0.92;
              n.material.metalness = 0.06;
              n.material.flatShading = true;
              n.material.needsUpdate = true;
            }
          }
        });
      }
    }
  }

  /* ==========================================================================
   * 3. FIRST-BELL RESONANCE TRIAD (SOLO + 4-PLAYER CO-OP HARMONIC COMBO)
   *    Zero External Images/Videos, Pooled 3D Ring, WebAudio Cathedral Chord
   * ========================================================================== */
  function ringFirstBellHarmonicSfxV243(beatNum) {
    var AC = root.AudioContext || root.webkitAudioContext;
    var aud = root.LFGAudio;
    if (!AC || (aud && aud.muted)) return;
    try {
      if (!v243.sfxCtx) v243.sfxCtx = new AC();
      if (v243.sfxCtx.state === 'suspended') v243.sfxCtx.resume().catch(function () {});
      var ctx = v243.sfxCtx;
      var t0 = ctx.currentTime;
      var freqs = beatNum >= 3 ? [220.0, 329.63, 440.0, 659.25] : (beatNum === 2 ? [293.66, 440.0] : [246.94]);
      var dur = beatNum >= 3 ? 0.66 : 0.22;
      var peak = beatNum >= 3 ? 0.072 : 0.040;
      for (var i = 0; i < freqs.length; i++) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = (i === 0 && beatNum >= 3) ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freqs[i], t0);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.linearRampToValueAtTime(peak / (1 + i * 0.45), t0 + 0.016);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(t0);
        osc.stop(t0 + dur + 0.02);
      }
    } catch (_) {}
  }

  function triggerPooledBellShockwave3DV243(w, cx, cz) {
    var T = root.THREE;
    var wm = resolveWorldMgr();
    var scene = wm && wm.lastScene;
    if (!T || !scene || !w) return;
    if (!v243.bellRingMesh || v243.bellRingScene !== scene) {
      var grp = new T.Group();
      var darkR = new T.Mesh(
        new T.RingGeometry(0.32, 1.04, 32),
        new T.MeshBasicMaterial({ color: 0x090612, transparent: true, opacity: 0.74, side: T.DoubleSide, depthWrite: false })
      );
      darkR.rotation.x = -Math.PI * 0.5;
      var goldR = new T.Mesh(
        new T.RingGeometry(0.84, 1.02, 32),
        new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.96, side: T.DoubleSide, depthWrite: false })
      );
      goldR.rotation.x = -Math.PI * 0.5;
      grp.add(darkR, goldR);
      grp.visible = false;
      scene.add(grp);
      v243.bellRingMesh = grp;
      v243.bellRingScene = scene;
    }
    var OW = root.LFGOpenWorld;
    var gy = (w.zone === 'CAMP' && OW && OW.getWalkableSurfaceHeight)
      ? OW.getWalkableSurfaceHeight(w.currentRegionId || 'REG_01_ASHENHOLD_BASIN', cx, cz) + 0.19
      : 0.08;
    v243.bellRingMesh.position.set(cx, gy, cz);
    v243.bellRingMesh.scale.set(0.8, 1, 0.8);
    v243.bellRingMesh.visible = true;
    v243.bellRingLife = 0.48;
  }

  function advanceFirstBellTriadV243(w, actor, noteTag) {
    if (!w || !w.inCombat || w.pausedByStartMenu || !actor) return;
    var nowMs = Date.now();
    if (nowMs < v243.triadCooldownUntilMs) return;
    if (nowMs > v243.triadExpireAtMs) {
      v243.triadBeats = 0;
      v243.triadLabels = ['', '', ''];
    }
    if (v243.lastBeatAtMs && (nowMs - v243.lastBeatAtMs) < 320) return;
    v243.lastBeatAtMs = nowMs;

    var idx = Math.min(2, v243.triadBeats);
    v243.triadLabels[idx] = noteTag;
    v243.triadBeats = idx + 1;
    v243.triadExpireAtMs = nowMs + 5200;

    if (v243.triadBeats < 3) {
      ringFirstBellHarmonicSfxV243(v243.triadBeats);
      return;
    }

    /* === BEAT III: FIRST-BELL RESONANCE TOLL (FULL 4-HERO / CO-OP PAYOFF!) === */
    v243.triadCooldownUntilMs = nowMs + 6800;
    v243.triadExpireAtMs = nowMs + 1450;
    ringFirstBellHarmonicSfxV243(3);

    var lh = w.getLocalHero ? w.getLocalHero() : actor;
    var cid = (lh && lh.classId) || 'ironclad_vanguard';

    /* 1. Refill +22 Resource + 12% Sanctuary Ward across all 4 Party Heroes (Solo & Co-Op) */
    if (Array.isArray(w.party)) {
      for (var pi = 0; pi < w.party.length; pi++) {
        var pm = w.party[pi];
        if (!pm || pm.hp <= 0) continue;
        pm.resource = Math.min(pm.maxResource || 100, (Number(pm.resource) || 0) + 22);
        var ward = Math.round((pm.maxHp || 1400) * 0.12);
        pm.shieldHp = Math.max(Number(pm.shieldHp) || 0, ward);
        if (cid === 'sanctum_cleric') {
          pm.hp = Math.min(pm.maxHp || 1400, (Number(pm.hp) || 1) + Math.round((pm.maxHp || 1400) * 0.16));
        }
      }
    }

    /* 2. Target Impact: 50ms Monster-Only Flinch + +20 Posture Break (0.0 Dmg if Cleric per DEC-007!) */
    var en = null;
    if (Array.isArray(w.enemies)) {
      en = w.enemies.find(function (e) { return e && e.hp > 0 && (e.id === w.hardLockedEnemyId || e.id === w.selectedUnitId); }) ||
           w.enemies.find(function (e) { return e && e.hp > 0 && (e.__v090Aggroed || w.zone === 'DUNGEON'); });
    }
    var ringX = en ? (en.x || 0) : ((lh && lh.x) || 0);
    var ringZ = en ? (en.z || 0) : ((lh && lh.z) || 0);
    triggerPooledBellShockwave3DV243(w, ringX, ringZ);

    if (en) {
      en.__v243HitstopSec = 0.05;
      if (typeof en.posture === 'number') {
        en.posture = Math.min(en.maxPosture || 100, en.posture + 20);
      }
      if (cid !== 'sanctum_cleric') {
        var bonusDmg = Math.max(42, Math.round((Number(lh && lh.atk) || 48) * 1.45));
        en.hp = Math.max(0, en.hp - bonusDmg);
        if (w.callbacks && w.callbacks.onFct) {
          w.callbacks.onFct({ x: en.x, y: 1.65, z: en.z, text: bonusDmg + '!', color: '#fde047', kind: 'PLAYER_CRIT', sourceId: lh && lh.id });
        }
      }
    }

    showBottomToastV243(cid === 'sanctum_cleric'
      ? 'FIRST-BELL TRIAD! (+16% Party Mend, +12% Ward & +22 Magicka/Stamina)'
      : 'FIRST-BELL TRIAD! (+20 Posture Break, +12% Ward & +22 Resource)');
  }

  function stepTriadPacingAndGarrickInterceptV243(w, stepDt) {
    if (!w || w.pausedByStartMenu) return;

    if (v243.bellRingMesh && v243.bellRingLife > 0) {
      v243.bellRingLife = Math.max(0, v243.bellRingLife - stepDt);
      var prog = 1.0 - (v243.bellRingLife / 0.48);
      var rad = 0.9 + prog * 5.2;
      v243.bellRingMesh.scale.set(rad, 1, rad);
      v243.bellRingMesh.traverse(function (n) {
        if (n && n.isMesh && n.material) n.material.opacity = Math.max(0, (1.0 - prog) * 0.88);
      });
      if (v243.bellRingLife <= 0) v243.bellRingMesh.visible = false;
    }

    if (!w.inCombat) {
      if (Date.now() > v243.triadExpireAtMs) v243.triadBeats = 0;
      return;
    }

    /* A. Watch all 4 Party Slots (Local Player + Co-Op Friends + AI Soul-Echoes) */
    if (Array.isArray(w.party)) {
      for (var i = 0; i < w.party.length; i++) {
        var m = w.party[i];
        if (!m || m.hp <= 0) continue;
        var actKey = (m.actionState && (m.actionState.skillId || m.actionState.kind || m.actionState.mode)) || '';
        var sig = actKey + '|' + (m.isBlocking ? 'B' : '') + '|' + (m.comboStep || 0);
        var prev = v243.lastPartyActionSigs[m.id] || '';
        if (sig !== prev) {
          v243.lastPartyActionSigs[m.id] = sig;
          if (m.isLocal && (actKey || m.isBlocking || Number(m.comboStep) === 3)) {
            var lbl = m.classId === 'ironclad_vanguard' ? 'IRON' : (m.classId === 'sanctum_cleric' ? 'CHOIR' : 'AETHER');
            advanceFirstBellTriadV243(w, m, lbl);
          } else if (!m.isLocal && v243.triadBeats === 1 && actKey) {
            var allyLbl = m.classId === 'ironclad_vanguard' ? 'IRON' : (m.classId === 'sanctum_cleric' ? 'CHOIR' : 'FLANK');
            advanceFirstBellTriadV243(w, m, allyLbl);
          }
        }
      }
    }

    /* B. Deliberate Enemy Pacing (+12% clearer windup gap) + 50ms Hitstop + Garrick Overland Sprint-Intercept */
    var aiTank = Array.isArray(w.party)
      ? w.party.find(function (p) { return p && !p.isLocal && p.hp > 0 && p.classId === 'ironclad_vanguard'; })
      : null;
    var leadEnemy = null;

    if (Array.isArray(w.enemies)) {
      for (var ei = 0; ei < w.enemies.length; ei++) {
        var en = w.enemies[ei];
        if (!en || en.hp <= 0) continue;
        if (!en.__v243Paced) {
          en.__v243Paced = true;
          if (typeof en.attackInterval === 'number') en.attackInterval *= 1.12;
          if (typeof en.swingCooldown === 'number') en.swingCooldown *= 1.12;
        }
        if ((en.__v243HitstopSec || 0) > 0) {
          en.__v243HitstopSec = Math.max(0, en.__v243HitstopSec - stepDt);
          en.vx = 0; en.vz = 0;
          if (Number.isFinite(en.prevX)) { en.x = en.prevX; en.z = en.prevZ; }
        }
        if ((en.__v090Aggroed || w.zone === 'DUNGEON') && (!leadEnemy || en.id === w.selectedUnitId || en.isBoss)) {
          leadEnemy = en;
        }
      }
    }

    if (w.zone === 'CAMP' && aiTank && leadEnemy) {
      leadEnemy.aggroTargetId = aiTank.id;
      var dxT = (leadEnemy.x || 0) - (aiTank.x || 0);
      var dzT = (leadEnemy.z || 0) - (aiTank.z || 0);
      var dT = Math.hypot(dxT, dzT);
      if (dT > 2.35) {
        var rush = Math.min(dT - 2.15, 7.2 * stepDt);
        aiTank.prevX = aiTank.x; aiTank.prevZ = aiTank.z;
        aiTank.x = (aiTank.x || 0) + (dxT / dT) * rush;
        aiTank.z = (aiTank.z || 0) + (dzT / dT) * rush;
        aiTank.yaw = Math.atan2(dxT, dzT);
      }
    }
  }

  /* ==========================================================================
   * 4. HUD DOM SYNC: FLUSH-LEFT PARTY, GOLDEN BOX ON TOP, BOTTOM POSTURE STACK,
   *    CLICKED TEAMMATE MAGICKA/STAMINA, GEAR JUMP PILL & ULT LV.6 HINT
   * ========================================================================== */
  function syncHudAndBottomPostureStackV243() {
    if (typeof document === 'undefined') return;
    injectV243MasterStyles();

    var w = resolveWorld();
    var ss = resolveSaveStore();

    /* 1. Clear any inline left offset & keep Golden Hero Box strictly at index 0 (above Garrick) */
    var partyWrap = document.getElementById('party-frames-wrap');
    var banner = document.getElementById('v240-hero-rank-banner');
    if (partyWrap) {
      if (partyWrap.style.left && partyWrap.style.left !== '3px') partyWrap.style.left = '3px';
      if (banner && partyWrap.firstElementChild !== banner) {
        partyWrap.insertBefore(banner, partyWrap.firstElementChild);
      }
    }

    /* 2. Remove duplicate bottom #player-lv-label & #gold-readout row */
    var lvLbl = document.getElementById('player-lv-label');
    if (lvLbl && lvLbl.parentElement && lvLbl.parentElement.id !== 'player-vitals-card') {
      lvLbl.parentElement.classList.add('v242-hide-dup-lv-row');
      lvLbl.parentElement.style.display = 'none';
    }

    /* 3. Route ALL Posture Break & System Toasts strictly to Bottom Stack (#combat-toast) */
    var toast = document.getElementById('combat-toast');
    if (toast && document.body && toast.parentElement !== document.body) {
      document.body.appendChild(toast);
    }
    var strip = document.getElementById('v100-compact-enemy-strip');
    var enemyUp = !!(strip && strip.classList.contains('active'));
    var triadActive = !!(w && w.inCombat && v243.triadBeats > 0 && Date.now() <= v243.triadExpireAtMs);
    if (document.body) {
      document.body.classList.toggle('v243-enemy-bar-up', enemyUp);
      document.body.classList.toggle('v243-triad-up', triadActive);
    }

    var fctLayer = document.getElementById('fct-layer');
    if (fctLayer && fctLayer.children) {
      for (var fi = 0; fi < fctLayer.children.length; fi++) {
        var fEl = fctLayer.children[fi];
        if (!fEl || fEl.style.display === 'none') continue;
        var fTxt = String(fEl.textContent || '');
        if (/POSTURE BREAK|FOE TOPPLED|EXPOSED!\s*\(\+/i.test(fTxt)) {
          fEl.style.display = 'none';
          showBottomToastV243('POSTURE BREAK! (+35% Party Damage -- 5.5s)');
        }
      }
    }

    /* 4. Rename CHAIN prompt text (e.g. Combustion Detonate -> Qadiran Cinder Detonation) */
    var chainNm = document.getElementById('tera-chain-name');
    if (chainNm && /Combustion Detonate/i.test(chainNm.textContent || '')) {
      chainNm.textContent = 'Qadiran Cinder Detonation';
    }

    /* 5. Mount & Sync Slim First-Bell Resonance Triad 3-Rune Bar Above Vitals */
    var vitals = document.getElementById('player-vitals-card');
    if (vitals) {
      var tBar = document.getElementById('v243-first-bell-triad');
      if (!tBar) {
        tBar = document.createElement('div');
        tBar.id = 'v243-first-bell-triad';
        vitals.insertBefore(tBar, vitals.firstChild);
      }
      tBar.classList.toggle('active', triadActive);
      if (triadActive) {
        var b = v243.triadBeats;
        var htmlT = '<span style="color:#fde047;">TRIAD</span>' +
          [0, 1, 2].map(function (idx) {
            var lit = idx < b;
            var defLbl = idx === 0 ? 'I' : (idx === 1 ? 'II' : 'BELL');
            var txt = lit ? (v243.triadLabels[idx] || defLbl) : defLbl;
            return '<span class="v243-bell-pip' + (lit ? ' lit' : '') + '">' + txt + '</span>';
          }).join('');
        if (tBar.innerHTML !== htmlT) tBar.innerHTML = htmlT;
      }
    }

    /* 6. Clicked Teammate Shows Live MAGICKA or STAMINA (Replaces Duplicate HP% Readout!) */
    var listRoot = document.getElementById('v100-clean-party-list') || document.getElementById('party-frames');
    if (w && listRoot && Array.isArray(w.party)) {
      var selId = v243.selectedAllyId || '';
      for (var pi = 0; pi < w.party.length; pi++) {
        var pm = w.party[pi];
        var card = listRoot.children[pi];
        if (!pm || !card) continue;
        card.setAttribute('data-v243allyid', pm.id);
        var isMag = (pm.classId === 'sanctum_cleric' || pm.classId === 'arcane_magus');
        var rLbl = isMag ? 'MAG' : 'STAM';
        var rCol = isMag ? '#60a5fa' : '#4ade80';
        var curR = Math.max(0, Math.round(Number(pm.resource !== undefined ? pm.resource : 100)));
        var maxR = Math.max(1, Math.round(Number(pm.maxResource || 100)));
        var pctR = Math.max(0, Math.min(100, Math.round((curR / maxR) * 100)));

        var wrap = card.querySelector('.v243-ally-res-wrap');
        if (!wrap) {
          wrap = document.createElement('div');
          wrap.className = 'v243-ally-res-wrap';
          wrap.innerHTML = '<div class="v243-ally-res-txt" style="font-size:8.6px;font-weight:900;"></div>' +
            '<div style="width:100%;height:3.5px;background:rgba(255,255,255,0.14);border-radius:3px;overflow:hidden;">' +
            '<div class="v243-ally-res-bar" style="height:100%;width:100%;"></div></div>';
          card.appendChild(wrap);
        }
        var on = (selId === pm.id);
        card.classList.toggle('v243-ally-inspected', on);
        if (on) {
          var txNode = wrap.querySelector('.v243-ally-res-txt');
          var brNode = wrap.querySelector('.v243-ally-res-bar');
          var wantS = rLbl + ' ' + curR + ' / ' + maxR + ' (' + pctR + '%)';
          if (txNode && txNode.textContent !== wantS) {
            txNode.textContent = wantS;
            txNode.style.color = rCol;
          }
          if (brNode) {
            brNode.style.width = pctR + '%';
            brNode.style.background = rCol;
          }
        }
      }

      /* Convert left circular ally quick-chip from duplicate HP% -> MAG / STAM% */
      var chips = document.querySelectorAll('#hud-root div, #hud-root button');
      for (var ci = 0; ci < chips.length; ci++) {
        var ch = chips[ci];
        if (!ch || ch.children.length > 3) continue;
        var raw = String(ch.textContent || '').trim();
        var mName = raw.match(/^(Garrick|Elara|Kael|Vaelen)\s+\d+%/i);
        if (mName && raw.indexOf('MAG') === -1 && raw.indexOf('STAM') === -1) {
          var found = w.party.find(function (x) { return x && x.name && x.name.toLowerCase() === mName[1].toLowerCase(); });
          if (found) {
            var isM = (found.classId === 'sanctum_cleric' || found.classId === 'arcane_magus');
            var pVal = Math.round(((Number(found.resource !== undefined ? found.resource : 100)) / Math.max(1, Number(found.maxResource || 100))) * 100);
            ch.textContent = found.name + ' ' + (isM ? 'MAG ' : 'STAM ') + pVal + '%';
          }
        }
      }
    }

    /* 7. Prevent "Gar..." Companion Overhead Name Truncation & Clamp Enemy Plates Clear of Right Skill Rail */
    var allyOh = document.getElementById('ally-overhead-layer');
    if (allyOh && allyOh.children) {
      for (var ai = 0; ai < allyOh.children.length; ai++) {
        var pill = allyOh.children[ai];
        if (pill && pill.textContent && pill.textContent.indexOf('Gar...') >= 0) {
          pill.textContent = pill.textContent.replace('Gar...', 'Garrick');
        }
      }
    }
    var enRoot = document.getElementById('v100-enemy-plates-root') || document.getElementById('enemy-plates-layer');
    if (enRoot && enRoot.children && root.innerWidth) {
      var maxRightX = root.innerWidth - 122;
      for (var ei2 = 0; ei2 < enRoot.children.length; ei2++) {
        var ep = enRoot.children[ei2];
        if (!ep || ep.style.display === 'none') continue;
        var lx = parseFloat(ep.style.left || '0');
        if (lx > maxRightX) ep.style.left = maxRightX + 'px';
      }
    }

    /* 8. Gear Drawer [Jump to Bag Upgrades] Quick-Scroll Pill & Ability Tome "Unlocks at Lv. 6" ULT Label */
    var gd = document.getElementById('gear-drawer');
    if (gd && gd.classList.contains('open')) {
      var LF = root.LFGLaunchFixV241;
      var upgN = (LF && LF.countBagUpgradesForActiveClassV240 && ss) ? LF.countBagUpgradesForActiveClassV240(ss) : 0;
      var jumpBtn = document.getElementById('v243-jump-bag-upg-btn');
      var aeBtn = document.getElementById('v240-autoequip-best-btn');
      if (aeBtn && aeBtn.parentNode && !jumpBtn) {
        jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.id = 'v243-jump-bag-upg-btn';
        jumpBtn.className = 'btn';
        jumpBtn.style.cssText = 'padding:2px 7px;font-size:9.1px;border-color:#4ade80;color:#86efac;display:none;';
        jumpBtn.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var bagTab = document.getElementById('gd-tab-bag-btn');
          if (bagTab) { try { gd.scrollTo({ top: bagTab.offsetTop - 16, behavior: 'smooth' }); } catch (_) { gd.scrollTop = bagTab.offsetTop - 16; } }
        });
        aeBtn.parentNode.insertBefore(jumpBtn, aeBtn);
      }
      if (jumpBtn) {
        jumpBtn.style.display = upgN > 0 ? 'inline-flex' : 'none';
        if (upgN > 0) jumpBtn.textContent = 'View +' + upgN + ' Bag Upgrade' + (upgN > 1 ? 's' : '');
      }
    }

    var skModal = document.getElementById('skills-modal');
    if (skModal && skModal.classList.contains('active') && ss && ss.profile) {
      var cidNow = ss.profile.activeClassId || 'ironclad_vanguard';
      var cpNow = ss.getClassProgress ? ss.getClassProgress(cidNow) : { level: 1 };
      if ((Number(cpNow && cpNow.level) || 1) < 6) {
        var barBox = document.getElementById('ab-bar-slots-box');
        if (barBox && barBox.innerHTML.indexOf('Empty Slot') >= 0) {
          var btns = barBox.querySelectorAll('button, div, span');
          for (var bi = 0; bi < btns.length; bi++) {
            if (btns[bi].children.length === 0 && /Empty Slot/i.test(btns[bi].textContent || '')) {
              btns[bi].textContent = String(btns[bi].textContent).replace(/Empty Slot/gi, 'Unlocks Lv.6');
            }
          }
        }
      }
    }
  }

  /* ==========================================================================
   * 5. RESPONSIVE RANGED AUTO-LOCK, CLICK HOOKS & ?v=243 VERSION / SW SYNC
   * ========================================================================== */
  function installHooksAndOutermostStepV243() {
    if (typeof document !== 'undefined' && !document.__v243ClicksBound) {
      document.__v243ClicksBound = true;
      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        var pRow = t.closest('[data-v243allyid], [data-partyid], #v100-clean-party-list > div');
        if (pRow && t.closest('#party-frames-wrap')) {
          var aid = pRow.getAttribute('data-v243allyid') || pRow.getAttribute('data-partyid') || '';
          if (aid) {
            v243.selectedAllyId = (v243.selectedAllyId === aid) ? '' : aid;
            syncHudAndBottomPostureStackV243();
          }
        }
      }, true);
    }

    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && !CWP.__v243AutoLockHooked && typeof CWP.performPrimaryAction === 'function') {
      CWP.__v243AutoLockHooked = true;
      var prevPrim = CWP.performPrimaryAction;
      CWP.performPrimaryAction = function (heroArg, isAuto) {
        var h = heroArg || (this.getLocalHero ? this.getLocalHero() : null);
        if (!isAuto && h && h.isLocal && Array.isArray(this.enemies) && !this.selectedUnitId) {
          var best = null, bestD = 18.0;
          for (var i = 0; i < this.enemies.length; i++) {
            var e = this.enemies[i];
            if (!e || e.hp <= 0) continue;
            var d = Math.hypot((e.x || 0) - (h.x || 0), (e.z || 0) - (h.z || 0));
            if (d < bestD) { bestD = d; best = e; }
          }
          if (best) this.selectedUnitId = best.id;
        }
        return prevPrim.apply(this, arguments);
      };
    }

    if (CWP && !CWP.__v243OutermostWrapped) {
      var curStep = CWP.step || CWP.stepTick;
      if (curStep) {
        CWP.__v243OutermostWrapped = true;
        var v243Step = function (dt) {
          var out = curStep.apply(this, arguments);
          var stepDt = Math.min(0.08, Math.max(0.016, Number(dt) || 0.05));
          stepTriadPacingAndGarrickInterceptV243(this, stepDt);
          return out;
        };
        v243Step.__v242IsOutermostStep = true;
        v243Step.__v240IsOutermostMasterStep = true;
        if (CWP.step) CWP.step = v243Step;
        else CWP.stepTick = v243Step;
      }
    }

    if (typeof document !== 'undefined') {
      var pgH = document.getElementById('v086-pg-logo-header');
      if (pgH) {
        var pills = pgH.querySelectorAll('.pill');
        for (var k = 0; k < pills.length; k++) {
          var tx = pills[k].textContent || '';
          if (tx.indexOf('?v=23') >= 0 || tx.indexOf('?v=24') >= 0 || tx.indexOf('ALPHA') >= 0 || tx.indexOf('LAUNCH') >= 0) {
            if (pills[k].textContent !== 'v1.0 LAUNCH (?v=243)') {
              pills[k].textContent = 'v1.0 LAUNCH (?v=243)';
            }
          }
        }
      }
      var credBadge = document.getElementById('lfg-credits-version-badge');
      if (credBadge && credBadge.children && credBadge.children.length > 1) {
        var sub = credBadge.children[1];
        var wantSub = 'v1.0 Launch (?v=243) | First-Bell Resonance Triad | Vivid Six Lands | 30/45/60 FPS';
        if (sub && sub.textContent !== wantSub) sub.textContent = wantSub;
      }
    }
    if (!root.__v243SwReg && root.navigator && 'serviceWorker' in root.navigator && root.location &&
        (root.location.protocol === 'https:' || root.location.hostname === 'localhost' || root.location.hostname === '127.0.0.1')) {
      root.__v243SwReg = true;
      root.__v242SwRegistered = true;
      root.__v241SwRegistered = true;
      try { root.navigator.serviceWorker.register('./lfg_sw.js?v=243').catch(function () {}); } catch (_) {}
    }
  }

  function bootV243() {
    injectV243MasterStyles();
    enforceDeeperWorldAndChiseledRocksV243();
    installHooksAndOutermostStepV243();
    syncHudAndBottomPostureStackV243();

    setTimeout(installHooksAndOutermostStepV243, 450);
    setTimeout(installHooksAndOutermostStepV243, 1150);

    setInterval(function () {
      enforceDeeperWorldAndChiseledRocksV243();
      installHooksAndOutermostStepV243();
      syncHudAndBottomPostureStackV243();
    }, 150);
  }

  root.LFGLaunchV243 = {
    version: '1.0.0-LAUNCH-V243',
    state: v243,
    advanceFirstBellTriadV243: advanceFirstBellTriadV243
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () { setTimeout(bootV243, 280); });
    } else {
      setTimeout(bootV243, 280);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
