/* ==========================================================================
 * File: lfg_render_hud.js
 * LOOKING FOR GROUP (LFG) - STAGE 05.8 SECTION 3/3 COMPLETE (v0.8.0)
 * 3D THREE.JS RENDERER COORDINATOR, ADAPTIVE PC/CONTROLLER/MOBILE HUD,
 * MODERN RELIC INSPECTOR + STACKED SIX LANDS RESOURCE TILES + HOUSE VAULT,
 * SOVEREIGN ARTISAN EMPORIUM + PAYPAL.ME TREASURY, ADVANCED 3D HOUSING,
 * CALENDAR SEASONAL WEBAUDIO DSP & LFG2Z GOOGLE DRIVE CLOUD CROSS-SAVE
 * ========================================================================== */
(function (root) {
  'use strict';

  function escHtml(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&' + 'quot;');
  }

  function tagWrap(tag, attrs, inner) {
    return '<' + tag + (attrs ? ' ' + attrs : '') + '>' + inner + '</' + tag + '>';
  }

  function shortestAngleLerp(a, b, t) {
    let diff = ((b - a + Math.PI) % (Math.PI * 2)) - Math.PI;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * Math.min(1, Math.max(0, t));
  }

  /* Browser-native LFG2Z Deflate Compression / Decompression (DEC-100: <4% of Google Sheets 50k cell cap even at 1,200+ items!) */
  function fnv1aHexLocal(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return ('00000000' + h.toString(16)).slice(-8);
  }

  async function compressSaveCodeLfg2z(saveStore) {
    const baseCode = saveStore.exportLeanCloudSaveCode ? saveStore.exportLeanCloudSaveCode() : saveStore.exportSaveCode();
    if (typeof CompressionStream === 'undefined' || typeof Response === 'undefined') return baseCode;
    try {
      const parts = baseCode.split('.');
      const rawJson = decodeURIComponent(escape(atob(parts[1])));
      const enc = new TextEncoder().encode(rawJson);
      const cs = new CompressionStream('deflate');
      const writer = cs.writable.getWriter();
      writer.write(enc);
      writer.close();
      const buf = await new Response(cs.readable).arrayBuffer();
      const bytes = new Uint8Array(buf);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      const b64 = btoa(bin);
      return 'LFG2Z.' + b64 + '.' + fnv1aHexLocal(b64);
    } catch (e) {
      return baseCode;
    }
  }

  async function importAnySaveCodeAsync(saveStore, codeStr) {
    const clean = String(codeStr || '').trim();
    if (clean.indexOf('LFG2Z.') !== 0) {
      return saveStore.importSaveCode(clean);
    }
    const parts = clean.split('.');
    if (parts.length !== 3 || fnv1aHexLocal(parts[1]) !== parts[2].toLowerCase()) {
      throw new Error('LFG2Z compressed save checksum mismatch.');
    }
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('Browser DecompressionStream unavailable for LFG2Z.');
    }
    const bin = atob(parts[1]);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const ds = new DecompressionStream('deflate');
    const writer = ds.writable.getWriter();
    writer.write(bytes);
    writer.close();
    const outBuf = await new Response(ds.readable).arrayBuffer();
    const jsonStr = new TextDecoder().decode(outBuf);
    const b64Plain = btoa(unescape(encodeURIComponent(jsonStr)));
    return saveStore.importSaveCode('LFG2.' + b64Plain + '.' + fnv1aHexLocal(b64Plain));
  }

  /* ========================================================================
   * CALENDAR-DRIVEN SEASONAL WEBAUDIO DSP & FIRST-BELL RESONANCE ENGINE
   * ======================================================================== */
  class ProceduralSfxEngine {
    constructor(saveStore) {
      this.saveStore = saveStore;
      this.ctx = null;
      this.masterBus = null;
      this.eqNode = null;
      this.delayNode = null;
      this.delayFeedback = null;
      this.delayWet = null;
      this.activePreset = 'STANDARD_DRY';
      this._inSubHarmonic = false;
    }
    isEnabled() {
      const st = this.saveStore && this.saveStore.profile && this.saveStore.profile.settings;
      if (!st) return true;
      return st.sfxEnabled !== false && !st.muted && (st.masterVolume === undefined || st.masterVolume > 0.01);
    }
    volScale() {
      const st = (this.saveStore && this.saveStore.profile && this.saveStore.profile.settings) || {};
      const mv = st.masterVolume !== undefined ? Number(st.masterVolume) : 0.9;
      const sv = st.sfxVolume !== undefined ? Number(st.sfxVolume) : 0.9;
      return Math.max(0.05, Math.min(1.3, mv * sv));
    }
    resolveAudioFilterPreset() {
      const st = (this.saveStore && this.saveStore.profile && this.saveStore.profile.settings) || {};
      if (st.seasonalAudioFilterMode === 'OFF' || st.seasonalAudioFilterMode === 'STANDARD') return 'STANDARD_DRY';
      const Eng = root.LFGEngine;
      if (Eng && Eng.resolveSeasonalHoliday) {
        const hol = Eng.resolveSeasonalHoliday(new Date(), st.seasonalThemeMode || 'AUTO');
        return (hol && hol.audioFilterPreset) || 'STANDARD_DRY';
      }
      return 'STANDARD_DRY';
    }
    syncSeasonalDspBus() {
      if (!this.ctx || !this.eqNode) return;
      const preset = this.resolveAudioFilterPreset();
      this.activePreset = preset;
      const now = this.ctx.currentTime;
      if (preset === 'SOLSTICE_CHIME') {
        this.eqNode.type = 'highshelf';
        this.eqNode.frequency.setValueAtTime(2900, now);
        this.eqNode.gain.setValueAtTime(4.2, now);
        this.delayNode.delayTime.setValueAtTime(0.145, now);
        this.delayWet.gain.setValueAtTime(0.24, now);
      } else if (preset === 'PALE_CHOIR_EERIE') {
        this.eqNode.type = 'lowpass';
        this.eqNode.frequency.setValueAtTime(1850, now);
        this.eqNode.Q.setValueAtTime(1.4, now);
        this.delayNode.delayTime.setValueAtTime(0.23, now);
        this.delayWet.gain.setValueAtTime(0.30, now);
      } else if (preset === 'ASTRAL_SHIMMER' || preset === 'SOLAR_BRASS') {
        this.eqNode.type = 'peaking';
        this.eqNode.frequency.setValueAtTime(2200, now);
        this.eqNode.gain.setValueAtTime(3.0, now);
        this.delayNode.delayTime.setValueAtTime(0.12, now);
        this.delayWet.gain.setValueAtTime(0.18, now);
      } else {
        this.eqNode.type = 'peaking';
        this.eqNode.frequency.setValueAtTime(1500, now);
        this.eqNode.gain.setValueAtTime(0.0, now);
        this.delayWet.gain.setValueAtTime(0.04, now);
      }
    }
    unlock() {
      if (!this.isEnabled()) return null;
      if (!this.ctx) {
        const AC = root.AudioContext || root.webkitAudioContext;
        if (!AC) return null;
        try {
          this.ctx = new AC();
          this.masterBus = this.ctx.createGain();
          this.eqNode = this.ctx.createBiquadFilter();
          this.delayNode = this.ctx.createDelay(0.6);
          this.delayFeedback = this.ctx.createGain();
          this.delayWet = this.ctx.createGain();
          this.delayFeedback.gain.value = 0.28;
          this.delayWet.gain.value = 0.08;
          this.masterBus.connect(this.eqNode);
          this.eqNode.connect(this.ctx.destination);
          this.eqNode.connect(this.delayNode);
          this.delayNode.connect(this.delayFeedback);
          this.delayFeedback.connect(this.delayNode);
          this.delayNode.connect(this.delayWet);
          this.delayWet.connect(this.ctx.destination);
          this.syncSeasonalDspBus();
        } catch (e) { return null; }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(function () {});
      this.syncSeasonalDspBus();
      if (root.LFGAudio && root.LFGAudio.connectWebAudioDspBus) { root.LFGAudio.connectWebAudioDspBus(this.ctx, this.masterBus); }
      return this.ctx;
    }
    tone(type, fStart, fEnd, durSec, gainPeak, delaySec) {
      const ctx = this.unlock();
      if (!ctx) return;
      const t0 = ctx.currentTime + (delaySec || 0);
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type || 'triangle';
      const eerieDetune = this.activePreset === 'PALE_CHOIR_EERIE' ? (Math.sin(t0 * 7.0) * 14 - 8) : 0;
      if (osc.detune && eerieDetune) osc.detune.setValueAtTime(eerieDetune, t0);
      osc.frequency.setValueAtTime(Math.max(24, fStart), t0);
      if (fEnd && fEnd !== fStart) osc.frequency.exponentialRampToValueAtTime(Math.max(24, fEnd), t0 + durSec);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime((gainPeak || 0.12) * this.volScale(), t0 + Math.min(0.018, durSec * 0.25));
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + durSec);
      osc.connect(g);
      g.connect(this.masterBus || ctx.destination);
      osc.start(t0);
      osc.stop(t0 + durSec + 0.02);
      if (this.activePreset === 'SOLSTICE_CHIME' && fStart >= 300 && durSec >= 0.10 && !this._inSubHarmonic) {
        this._inSubHarmonic = true;
        this.tone('sine', Math.min(3520, fStart * 2.0), Math.min(3520, (fEnd || fStart) * 2.0), Math.min(0.18, durSec), (gainPeak || 0.1) * 0.34, (delaySec || 0) + 0.025);
        this._inSubHarmonic = false;
      }
    }
    play(cue) {
      if (cue === 'LEVEL_UP') {
        const epic = !(this.saveStore && this.saveStore.profile && this.saveStore.profile.settings && this.saveStore.profile.settings.epicLevelUpSfx === false);
        const notes = epic ? [261.6, 329.6, 392.0, 523.3, 659.3] : [330, 440, 554];
        for (let i = 0; i < notes.length; i++) this.tone(epic ? 'sawtooth' : 'triangle', notes[i], notes[i] * 1.01, 0.34, 0.11, i * 0.075);
      } else if (cue === 'BLOCK_CLANG' || cue === 'PERFECT_BLOCK') {
        this.tone('square', 480, 210, 0.14, 0.14, 0);
        this.tone('sine', 960, 620, 0.18, 0.10, 0.01);
      } else if (cue === 'HEAL_CHIME' || cue === 'HARVEST_CHIME') {
        this.tone('sine', 523.25, 783.99, 0.24, 0.11, 0);
      } else if (cue === 'EQUIP_GEAR') {
        this.tone('triangle', 310, 465, 0.15, 0.11, 0);
      } else {
        this.tone('triangle', 220, 145, 0.11, 0.09, 0);
      }
    }
  }

  /* ========================================================================
   * 3D THREE.JS RENDER COORDINATOR (HEROES, MOUNTS, MONSTERS, VFX & STUDIO)
   * ======================================================================== */
  class RenderCoordinator3D {
    constructor(canvas, saveStore, world) {
      this.canvas = canvas;
      this.saveStore = saveStore;
      this.world = world;
      this.THREE = root.THREE;
      this.Models = root.LFGModels;
      this.WorldMod = root.LFGWorld;
      this.clockTime = 0;
      this.camYaw = 0;
      this.moveRefYaw = 0;
      this.camPitch = 0.24;
      this.camZoom = 1.0;
      this.manualPanCooldown = 0;
      this.pregameTurntableMode = true;
      this.decoratorMode = false;
      this.advancedHousingMode = false;
      this.selectedFurnitureUid = null;
      this.selectedFurnitureValid = true;
      this.heroMeshes = new Map();
      this.enemyMeshes = new Map();
      this.telegraphMeshes = new Map();
      this.zoneMeshes = new Map();
      this.mountMeshes = new Map();
      this.ready = false;

      if (!this.THREE || !this.Models || !this.WorldMod) return;
      const THREE = this.THREE;
      this.renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, powerPreference: 'high-performance' });
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.shadowMap.enabled = true;
      if (THREE.PCFSoftShadowMap) this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if (THREE.ACESFilmicToneMapping) {
        this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
        this.renderer.toneMappingExposure = 1.08;
      }

      this.scene = new THREE.Scene();
      this.camera = new THREE.PerspectiveCamera(54, window.innerWidth / Math.max(1, window.innerHeight), 0.15, 240);
      this.worldGroup = new THREE.Group();
      this.entityGroup = new THREE.Group();
      this.scene.add(this.worldGroup, this.entityGroup);

      this.pbrLib = this.Models.createPbrLibrary(THREE);
      this.worldMgr = new this.WorldMod.GothicWorldManager(THREE, this.renderer, this.pbrLib);
      this.worldMgr.estateSkyMood = saveStore.profile.estateSkyMood || 'SUNLIT_NOON';
      this.worldMgr.attachVfxLayer(this.scene);

      this.aoePreviewRing = new THREE.Mesh(
        new THREE.RingGeometry(0.88, 1.0, 32),
        new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide, transparent: true, opacity: 0.78, depthWrite: false })
      );
      this.aoePreviewRing.rotation.x = -Math.PI / 2;
      this.aoePreviewRing.position.y = 0.06;
      this.aoePreviewRing.visible = false;
      this.scene.add(this.aoePreviewRing);

      this.raycaster = new THREE.Raycaster();
      this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

      if (this.Models.preloadHeroWeaponGlb) {
        this.Models.preloadHeroWeaponGlb(this.THREE, './assets/models/lfg_heroes_weapons.glb').then(() => {
          this.heroMeshes.forEach((m) => { this.entityGroup.remove(m); });
          this.heroMeshes.clear();
          const pill = document.getElementById('pg-glb-status-pill');
          if (pill) pill.textContent = '8 .GLB Heroes Active';
        }).catch(function () {});
      }

      this.rebuildZoneGeometry(world.zone);
      this.ready = true;
      window.addEventListener('resize', () => this.onResize());
    }

    onResize() {
      if (!this.ready) return;
      const w = window.innerWidth, h = Math.max(1, window.innerHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      if (this.worldMgr && this.worldMgr.onResize) this.worldMgr.onResize(w, h);
    }

    rebuildZoneGeometry(zoneMode) {
      if (!this.worldMgr) return;
      const uMnts = Object.keys(this.saveStore.profile.unlockedMounts || {}).filter((k) => this.saveStore.profile.unlockedMounts[k]);
      this.worldMgr.stabledMountId = this.saveStore.profile.activeMountId || uMnts[0] || null;
      this.worldMgr.estateSkyMood = this.saveStore.profile.estateSkyMood || 'SUNLIT_NOON';
      this.worldMgr.buildZone(this.worldGroup, this.scene, zoneMode);
    }

    raycastTap(clientX, clientY) {
      if (!this.ready) return null;
      const THREE = this.THREE;
      const ndc = new THREE.Vector2((clientX / window.innerWidth) * 2 - 1, -(clientY / window.innerHeight) * 2 + 1);
      this.raycaster.setFromCamera(ndc, this.camera);

      if ((this.world.zone === 'CAMP' || this.world.zone === 'HOME') && this.worldMgr && this.worldMgr.furnitureLayerGroup) {
        const fHits = this.raycaster.intersectObjects(this.worldMgr.furnitureLayerGroup.children, true);
        if (fHits.length > 0) {
          let cur = fHits[0].object;
          while (cur && (!cur.userData || !cur.userData.entityId)) cur = cur.parent;
          if (cur && cur.userData && cur.userData.entityId) {
            return { kind: 'FURNITURE', entityId: cur.userData.entityId };
          }
        }
      }

      for (const [eid, em] of this.enemyMeshes.entries()) {
        const hits = this.raycaster.intersectObject(em, true);
        if (hits.length > 0) return { kind: 'ENEMY', entityId: eid };
      }
      for (const [hid, hm] of this.heroMeshes.entries()) {
        const hits = this.raycaster.intersectObject(hm, true);
        if (hits.length > 0) return { kind: 'ALLY', entityId: hid };
      }

      const pt = new THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, pt)) {
        if (!this.world.inCombat && (this.world.zone === 'CAMP' || this.world.zone === 'HOME')) {
          if (Math.hypot(pt.x - (-11.6), pt.z - 6.4) <= 2.25 || Math.hypot(pt.x - 11.6, pt.z - 6.4) <= 2.25) return { kind: 'HARVEST_NODE', nodeKind: 'ORE' };
          if (Math.hypot(pt.x - (-11.8), pt.z - (-8.2)) <= 2.25 || Math.hypot(pt.x - 11.8, pt.z - (-8.2)) <= 2.25) return { kind: 'HARVEST_NODE', nodeKind: 'WOOD' };
        }
        return { kind: 'GROUND', x: pt.x, z: pt.z };
      }
      return null;
    }

    projectToScreen(wx, wy, wz) {
      if (!this.ready) return null;
      const v = new this.THREE.Vector3(wx, wy, wz).project(this.camera);
      if (v.z > 1.0) return null;
      return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
    }

    syncAndRender(world, dt, interpAlpha) {
      if (!this.ready) return;
      const THREE = this.THREE;
      const Models = this.Models;
      const UP_AXIS = new THREE.Vector3(0, 1, 0);
      this.clockTime += dt;
      const alpha = world.pausedByStartMenu ? 1.0 : Math.min(1.0, Math.max(0.0, interpAlpha));
      if (this.manualPanCooldown > 0) this.manualPanCooldown = Math.max(0, this.manualPanCooldown - dt);

      this.worldMgr.updateAtmosphere(this.clockTime, dt);
      if ((world.zone === 'CAMP' || world.zone === 'HOME') && this.worldMgr.syncPlacedFurnishings) {
        this.worldMgr.syncPlacedFurnishings(
          this.worldGroup,
          this.saveStore.profile.placedFurnishings,
          this.selectedFurnitureUid || null,
          this.selectedFurnitureValid !== false,
          world.zone
        );
      }

      /* 1. Sync Heroes (8 Male/Female .GLB + 6 Biome Weapon Alloys + Living Estate Lounge + Mounts!) */
      const activeHeroIds = new Set();
      let localX = 0, localZ = 5.0;
      for (let i = 0; i < world.party.length; i++) {
        const p = world.party[i];
        if (this.pregameTurntableMode && !p.isLocal) continue;
        activeHeroIds.add(p.id);
        const sig = Models.computeEquipmentSignature(p, this.saveStore);
        let mesh = this.heroMeshes.get(p.id);
        if (!mesh || mesh.userData.eqSig !== sig) {
          if (mesh) {
            this.entityGroup.remove(mesh);
            if (Models.disposeHierarchy) Models.disposeHierarchy(mesh);
          }
          mesh = Models.buildHeroRig(THREE, this.pbrLib, p, this.saveStore);
          mesh.userData.eqSig = sig;
          this.entityGroup.add(mesh);
          this.heroMeshes.set(p.id, mesh);
        }
        const px = p.prevX !== undefined ? p.prevX : p.x;
        const pz = p.prevZ !== undefined ? p.prevZ : p.z;
        let rx = px + (p.x - px) * alpha;
        let rz = pz + (p.z - pz) * alpha;
        if (this.pregameTurntableMode && p.isLocal) {
          rx = -9.6; rz = 10.2;
        } else if (world.zone === 'HOME' && !world.inCombat && !p.isLocal) {
          /* DEC-093: Living Estate Alt-Hero Showcase lounging in your Charter Estate! */
          const spots = { ironclad_vanguard: [-4.2, -3.6], sanctum_cleric: [4.2, -3.6], arcane_magus: [-5.4, 2.6], shadow_skirmisher: [5.4, 2.6] };
          const sp = spots[p.classId] || [-3.8, -2.5];
          rx = sp[0]; rz = sp[1];
        }
        p._renderX = rx; p._renderZ = rz;

        const mntId = (p.isLocal && !world.inCombat && (world.zone === 'CAMP' || world.zone === 'HOME') && !this.pregameTurntableMode)
          ? this.saveStore.profile.activeMountId
          : null;
        let mntMesh = this.mountMeshes.get(p.id);
        if (mntId && Models.buildOverlandMountRig) {
          if (!mntMesh || mntMesh.userData.mountId !== mntId) {
            if (mntMesh) this.entityGroup.remove(mntMesh);
            mntMesh = Models.buildOverlandMountRig(THREE, this.pbrLib, mntId);
            mntMesh.userData.mountId = mntId;
            this.entityGroup.add(mntMesh);
            this.mountMeshes.set(p.id, mntMesh);
          }
          mntMesh.position.set(rx, 0, rz);
          mntMesh.rotation.y = p.yaw || 0;
        } else if (mntMesh) {
          this.entityGroup.remove(mntMesh);
          this.mountMeshes.delete(p.id);
        }

        mesh.position.set(rx, mntId ? 0.68 : 0, rz);
        const qPrev = new THREE.Quaternion().setFromAxisAngle(UP_AXIS, p.prevYaw !== undefined ? p.prevYaw : (p.yaw || 0));
        const qCurr = new THREE.Quaternion().setFromAxisAngle(UP_AXIS, p.yaw || 0);
        mesh.quaternion.copy(qPrev.slerp(qCurr, alpha));
        const targetOp = (!p.isLocal && world.inCombat) ? 0.35 : 1.0;
        Models.setHeroRigOpacity(mesh, targetOp, dt, world.inCombat);
        Models.animateHero(mesh, p, this.clockTime, dt);
        if (p.isLocal) { localX = rx; localZ = rz; }
      }
      for (const [hid, m] of this.heroMeshes.entries()) {
        if (!activeHeroIds.has(hid)) {
          this.entityGroup.remove(m);
          this.heroMeshes.delete(hid);
        }
      }

      /* 2. Sync Articulated Monsters & Bosses */
      const activeEnemyIds = new Set();
      for (let i = 0; i < world.enemies.length; i++) {
        const en = world.enemies[i];
        if (en.hp <= 0) continue;
        activeEnemyIds.add(en.id);
        let em = this.enemyMeshes.get(en.id);
        if (!em) {
          em = Models.buildMonsterRig(THREE, this.pbrLib, en);
          this.entityGroup.add(em);
          this.enemyMeshes.set(en.id, em);
        }
        const ex = (en.prevX !== undefined ? en.prevX : en.x) + (en.x - (en.prevX !== undefined ? en.prevX : en.x)) * alpha;
        const ez = (en.prevZ !== undefined ? en.prevZ : en.z) + (en.z - (en.prevZ !== undefined ? en.prevZ : en.z)) * alpha;
        en._renderX = ex; en._renderZ = ez;
        em.position.set(ex, 0, ez);
        em.rotation.y = en.yaw || 0;
        Models.animateMonster(em, en, world.telegraphs, this.clockTime, dt, this.camera);
      }
      for (const [eid, em] of this.enemyMeshes.entries()) {
        if (!activeEnemyIds.has(eid)) {
          this.entityGroup.remove(em);
          if (Models.disposeHierarchy) Models.disposeHierarchy(em);
          this.enemyMeshes.delete(eid);
        }
      }

      /* 3. Sync Hot Crimson-Red (#ff1e2d) GLSL Telegraphs & Ground Zones */
      const activeTelIds = new Set();
      for (let i = 0; i < world.telegraphs.length; i++) {
        const tg = world.telegraphs[i];
        activeTelIds.add(tg.id);
        let tm = this.telegraphMeshes.get(tg.id);
        if (!tm) {
          tm = this.worldMgr.createTelegraphMesh(tg);
          this.scene.add(tm);
          this.telegraphMeshes.set(tg.id, tm);
        }
        this.worldMgr.updateTelegraphUniforms(tm, tg, this.clockTime);
      }
      for (const [tid, tm] of this.telegraphMeshes.entries()) {
        if (!activeTelIds.has(tid)) { this.scene.remove(tm); this.telegraphMeshes.delete(tid); }
      }

      const activeZoneIds = new Set();
      for (let i = 0; i < world.groundZones.length; i++) {
        const gz = world.groundZones[i];
        activeZoneIds.add(gz.id);
        let zm = this.zoneMeshes.get(gz.id);
        if (!zm) {
          zm = this.worldMgr.createGroundZoneMesh(gz);
          this.scene.add(zm);
          this.zoneMeshes.set(gz.id, zm);
        }
        this.worldMgr.updateGroundZoneMesh(zm, gz, this.clockTime);
      }
      for (const [zid, zm] of this.zoneMeshes.entries()) {
        if (!activeZoneIds.has(zid)) { this.scene.remove(zm); this.zoneMeshes.delete(zid); }
      }

      /* 4. Target Lock Chest Bracket */
      const lockedEnemy = world.enemies.find((e) => e.hp > 0 && (e.id === world.hardLockedEnemyId || e.id === world.selectedUnitId));
      this.worldMgr.updateTargetLockBracket(
        lockedEnemy ? { x: lockedEnemy._renderX || lockedEnemy.x, y: 1.15, z: lockedEnemy._renderZ || lockedEnemy.z, scale: lockedEnemy.scale || 1 } : null,
        world.lockMode === 'HARD_LOCK',
        this.clockTime,
        this.camera
      );

      /* 5. Camera Modes: Pregame 3D Turntable vs 38-deg Furniture Studio vs Close Over-the-Shoulder Bless Action Cam */
      if (this.pregameTurntableMode) {
        this.camera.position.set(-9.6, 1.55, 13.3);
        this.camera.lookAt(-9.6, 1.12, 10.2);
      } else if (this.decoratorMode) {
        const pitch38 = 0.663;
        const dist = 11.8 * this.camZoom;
        const cx = localX - Math.sin(this.camYaw) * Math.cos(pitch38) * dist;
        const cy = 1.4 + Math.sin(pitch38) * dist;
        const cz = localZ - Math.cos(this.camYaw) * Math.cos(pitch38) * dist;
        this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), 1 - Math.exp(-10 * dt));
        this.camera.lookAt(localX, 0.6, localZ);
      } else {
        const dist = (world.inCombat ? 5.65 : 4.95) * this.camZoom;
        const shoulderRight = 0.48;
        const cx = localX - Math.sin(this.camYaw) * Math.cos(this.camPitch) * dist + Math.cos(this.camYaw) * shoulderRight;
        const cy = 1.48 + Math.sin(this.camPitch) * dist;
        const cz = localZ - Math.cos(this.camYaw) * Math.cos(this.camPitch) * dist - Math.sin(this.camYaw) * shoulderRight;
        this.camera.position.lerp(new THREE.Vector3(cx, cy, cz), 1 - Math.exp(-14 * dt));
        this.camera.lookAt(localX + Math.sin(this.camYaw) * 2.2, 1.32, localZ + Math.cos(this.camYaw) * 2.2);
      }

      this.worldMgr.renderFrame(this.scene, this.camera);
    }
  }

  /* ========================================================================
   * CLIENT BOOTSTRAP & FULL UI CONTROLLER SUITE
   * ======================================================================== */
  function bootClient() {
    const Engine = root.LFGEngine;
    const Models = root.LFGModels;
    if (!Engine) return;
    const CLASS_MAP = Engine.CLASS_MAP;
    const WEAPON_MAP = Engine.WEAPON_MAP;
    const SKILL_MAP = Engine.SKILL_MAP;

    const saveStore = new Engine.SaveStore();
    const sfx = new ProceduralSfxEngine(saveStore);

    /* URL Query Params (?quickstart=1 & ?sale=SALE.<b64>.<sig>) */
    let quickstartFlag = false;
    try {
      const usp = new URLSearchParams(window.location.search || '');
      quickstartFlag = usp.get('quickstart') === '1';
      const saleParam = usp.get('sale');
      if (saleParam && saveStore.applyCustomSaleCode) saveStore.applyCustomSaleCode(saleParam);
    } catch (e) {}

    let toastTimer = null;
    function pushFeedLine(msg) {
      const el = document.getElementById('combat-toast');
      if (!el || !msg) return;
      el.textContent = msg;
      el.style.display = 'block';
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { el.style.display = 'none'; }, 4200);
    }

    const activeFcts = [];
    function spawnFloatingText(wx, wy, wz, text, colorCss) {
      const layer = document.getElementById('fct-layer');
      if (!layer) return;
      const div = document.createElement('div');
      div.className = 'fct-item';
      div.style.color = colorCss || '#fde047';
      div.textContent = text;
      layer.appendChild(div);
      activeFcts.push({ el: div, wx: wx, wy: wy, wz: wz, life: 1.05, maxLife: 1.05 });
    }

    let pendingUpgradeItem = null;
    let pendingUpgradeTimer = 0;

    const world = new Engine.CombatWorld(saveStore, {
      onFeed: function (msg) { pushFeedLine(msg); },
      onSfx: function (cue) { sfx.play(cue); },
      onFct: function (xOrEv, y, z, text, color, kind) {
        if (xOrEv === undefined || xOrEv === null) return;
        if (typeof xOrEv === 'object') {
          const ev = xOrEv;
          const colMap = {
            PLAYER_CRIT: '#facc15', PLAYER_NORMAL: '#f8fafc',
            ENEMY_HIT_PLAYER: '#ff3b30', HEAL_BURST: '#4ade80',
            SELF_HEAL_LIGHT: '#bbf7d0', STATUS_PROC: '#fb923c'
          };
          spawnFloatingText(ev.x || 0, (ev.y || 1.5) + 0.3, ev.z || 0, ev.text || '', ev.color || colMap[ev.kind] || '#fde047');
          return;
        }
        spawnFloatingText(xOrEv || 0, (y || 1.5) + 0.25, z || 0, text || '', color || '#fde047');
      },
      onSkillVfx: function (ev) {
        if (renderer3d && renderer3d.worldMgr) renderer3d.worldMgr.spawnSkillVfx(ev);
      },
      onZoneChange: function (zn) {
        if (renderer3d) renderer3d.rebuildZoneGeometry(zn);
        triggerAutoCloudPushIfLinked('ZONE_CHANGE');
      },
      onLoot: function (beatOrRes, maybeLootRes) {
        const res = maybeLootRes !== undefined ? maybeLootRes : beatOrRes;
        if (res && res.suggestedUpgrade) {
          pendingUpgradeItem = res.suggestedUpgrade;
          pendingUpgradeTimer = 9.0;
          const tb = document.getElementById('upgrade-equip-toast-btn');
          if (tb) {
            tb.textContent = 'Equip Upgrade: ' + pendingUpgradeItem.itemName;
            tb.style.display = 'inline-flex';
          }
        }
        if (document.getElementById('gear-drawer').classList.contains('open')) refreshGearDrawer();
        triggerAutoCloudPushIfLinked('LOOT_DROP');
      },
      onProgressionChange: function () {
        refreshDailyCharterUi();
      },
      onChat: function (entry) {
        const log = document.getElementById('lobby-chat-log');
        if (log && entry) {
          const line = document.createElement('div');
          line.innerHTML = tagWrap('strong', 'style="color:#fde047;"', escHtml(entry.sender || 'Party') + ': ') + escHtml(entry.text || '');
          log.appendChild(line);
          log.scrollTop = log.scrollHeight;
        }
      },
      onGraceChange: function (active, remSec) {
        const ov = document.getElementById('host-pause-overlay');
        const tm = document.getElementById('grace-timer-readout');
        if (ov) ov.style.display = active ? 'flex' : 'none';
        if (tm) tm.textContent = String(Math.ceil(remSec || 0));
      }
    });

    world.rebuildPartyFromProfile();
    world.restoreLiveWorldFromSave();
    world.pausedByStartMenu = !quickstartFlag;

    const roomClient = new Engine.RoomClient(world, saveStore, {
      onStatus: function (txt) {
        ['net-status-readout', 'pg-coop-status'].forEach(function (id) {
          const el = document.getElementById(id);
          if (el) el.textContent = txt;
        });
      }
    });

    const canvas = document.getElementById('webgl-canvas');
    const renderer3d = new RenderCoordinator3D(canvas, saveStore, world);
    renderer3d.pregameTurntableMode = !quickstartFlag;

    function bindBtn(id, fn) {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', fn);
    }

    function openModal(id) {
      const m = document.getElementById(id);
      if (!m) return;
      m.classList.add('active');
      if (id === 'skills-modal') refreshSkillsModal();
      if (id === 'estate-modal') refreshEstateModal();
      if (id === 'emporium-modal') { syncTreasuryNotePreview(); refreshEmporiumModal(); }
      if (id === 'bestiary-modal') refreshBestiaryModal();
      if (id === 'lobby-modal') refreshLobbyModal();
      if (id === 'settings-modal') {
        if (root.LFGAudio && root.LFGAudio.mountSettingsControls) {
          root.LFGAudio.mountSettingsControls(document.getElementById('settings-audio-slot'));
        }
        refreshAtlasMapPanel();
        refreshDailyCharterUi();
        renderControlsKeybindTable();
        const rTag = document.getElementById('rescue-tag-readout');
        if (rTag) rTag.textContent = 'Rescue Tag: ' + (saveStore.profile.rescueTag || 'WOLF-1000');
        const ct = document.getElementById('cloud-tag-input');
        if (ct && !ct.value) ct.value = saveStore.profile.rescueTag || '';
      }
    }

    document.querySelectorAll('[data-closemodal]').forEach(function (b) {
      b.addEventListener('click', function () {
        const m = document.getElementById(b.dataset.closemodal);
        if (m) m.classList.remove('active');
      });
    });

    /* --- Pregame 3D Turntable Start Menu --- */
    function setPregameVisible(vis) {
      world.pausedByStartMenu = vis;
      renderer3d.pregameTurntableMode = vis;
      document.getElementById('pregame-start-screen').classList.toggle('hidden', !vis);
      if (!vis) {
        sfx.unlock();
        checkTutorialOptInOnFirstStart();
      } else {
        refreshPregameMenu();
      }
    }

    function refreshPregameMenu() {
      const p = saveStore.profile;
      const cid = p.activeClassId;
      const cp = saveStore.getClassProgress(cid);
      const cls = CLASS_MAP.get(cid);
      const gCur = (p.heroGenderByClass && p.heroGenderByClass[cid]) || 'MALE';
      const nameInp = document.getElementById('pg-player-name');
      if (nameInp && document.activeElement !== nameInp) nameInp.value = p.displayName || 'Jake';

      document.getElementById('pg-gender-male-btn').classList.toggle('primary', gCur !== 'FEMALE');
      document.getElementById('pg-gender-female-btn').classList.toggle('primary', gCur === 'FEMALE');

      const hl = document.getElementById('pg-cont-headline');
      const sl = document.getElementById('pg-cont-subline');
      if (hl) hl.textContent = 'Continue: ' + (p.displayName || 'Jake') + ' -- Lv.' + cp.level + ' ' + cls.displayName;
      if (sl) sl.textContent = 'Zone: ' + world.zone + ' | ' + (p.gold || 0) + 'g | ' + (p.schmeckles || 0) + ' Schmeckles';

      const heroBox = document.getElementById('pg-hero-list');
      if (heroBox) {
        heroBox.innerHTML = Array.from(CLASS_MAP.values()).map(function (c) {
          const cProg = saveStore.getClassProgress(c.classId);
          const active = (c.classId === cid);
          return tagWrap('button', 'class="btn' + (active ? ' primary' : '') + '" data-pickclass="' + c.classId + '" style="display:flex;justify-content:space-between;padding:6px 9px;"',
            tagWrap('span', '', escHtml(c.displayName) + ' (' + escHtml(c.combatRole) + ')') +
            tagWrap('span', 'style="color:#fde047;"', 'Lv.' + cProg.level));
        }).join('');
        heroBox.querySelectorAll('[data-pickclass]').forEach(function (b) {
          b.addEventListener('click', function () {
            world.switchClassOutOfCombat(b.dataset.pickclass);
            refreshPregameMenu();
          });
        });
      }

      if (Engine.resolveHeroOriginStory) {
        const orig = Engine.resolveHeroOriginStory(cid, gCur, p.displayName || 'Jake');
        if (orig) {
          document.getElementById('pg-origin-title').textContent = orig.archetypeTitle + ' (' + orig.raceLabel + ')';
          document.getElementById('pg-origin-story').textContent = orig.backstory;
        }
      }

      const surgeCard = document.getElementById('pg-surge-card');
      if (surgeCard && Engine.getActiveAetherSurgeBounty) {
        const sg = Engine.getActiveAetherSurgeBounty(Date.now());
        surgeCard.innerHTML = tagWrap('div', 'style="font-size:10.5px;color:#e9d5ff;font-weight:800;"', 'Active 2h Aether Surge: ' + escHtml(sg.regionName)) +
          tagWrap('div', 'style="font-size:10px;color:#cbd5e1;"', '+25% XP & +1 First-Bell Amber on Clear (' + sg.minutesRemaining + 'm left)');
      }
    }

    if (quickstartFlag) setPregameVisible(false);
    else refreshPregameMenu();

    bindBtn('pg-continue-btn', function () { setPregameVisible(false); });
    bindBtn('pg-direct-dungeon-btn', function () { setPregameVisible(false); world.enterDungeon(1); });
    bindBtn('pg-open-emporium-btn', function () { refreshEmporiumModal(); openModal('emporium-modal'); });
    bindBtn('pg-open-settings-btn', function () { openModal('settings-modal'); });
    bindBtn('pg-gender-male-btn', function () {
      saveStore.setHeroGenderOutOfCombat(saveStore.profile.activeClassId, 'MALE', false);
      world.rebuildPartyFromProfile();
      refreshPregameMenu();
    });
    bindBtn('pg-gender-female-btn', function () {
      saveStore.setHeroGenderOutOfCombat(saveStore.profile.activeClassId, 'FEMALE', false);
      world.rebuildPartyFromProfile();
      refreshPregameMenu();
    });
    const pgNameInp = document.getElementById('pg-player-name');
    if (pgNameInp) {
      pgNameInp.addEventListener('input', function () {
        saveStore.profile.displayName = pgNameInp.value.trim() || 'Jake';
        saveStore.save();
        world.rebuildPartyFromProfile();
        refreshPregameMenu();
      });
    }
    bindBtn('pg-fullscreen-btn', function () {
      if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
    });

    /* Turntable Drag Spin */
    let ttDrag = false, ttLastX = 0;
    const ttEl = document.getElementById('pg-turntable-drag');
    if (ttEl) {
      ttEl.addEventListener('pointerdown', function (e) { ttDrag = true; ttLastX = e.clientX; });
      window.addEventListener('pointermove', function (e) {
        if (!ttDrag || !renderer3d.pregameTurntableMode) return;
        const dx = e.clientX - ttLastX; ttLastX = e.clientX;
        const h = world.getLocalHero();
        if (h) { h.yaw += dx * 0.015; h.prevYaw = h.yaw; }
      });
      window.addEventListener('pointerup', function () { ttDrag = false; });
    }

    /* --- Adventurer's Primer Skippable Tutorial (DEC-051) --- */
    const TUT_STEPS = [
      { bit: 1, step: '1/4', title: 'Six Lands Navigation & Action Cam', body: 'Move with WASD, Left Stick, or Thumbstick. Double-click the 3D view on PC for Mouse Action-Camera, or drag to orbit!' },
      { bit: 2, step: '2/4', title: '3-Hit Weave & Dual 5-Slot Bars', body: 'Chain 1-2-3 Basic Attacks (or Cleric 0-Dmg Smart Triage!) to restore Stamina/Magicka, cast 1-4 + R (Ultimate), and press Tab to swap Class <-> Weapon Bars.' },
      { bit: 4, step: '3/4', title: 'Unlimited Bag, Biome Weapons & House Vault', body: 'Every drop carries Six Lands provenance & biome alloys! Your Carry Bag is unlimited, and spare keepsakes can be stashed in your Primary Estate Relic Armory Chest.' },
      { bit: 8, step: '4/4', title: '38-Deg 3D Estate Studio & Artisan Emporium', body: 'Open Menu -> 38-Deg Furniture Studio or Artisan Emporium to preview 3D props on your floor, stack Y-height, dye colors, and switch Starlit Night skies!' }
    ];
    let tutQueueIdx = 0;
    function checkTutorialOptInOnFirstStart() {
      const ts = saveStore.profile.tutorial || { status: 'UNASKED', seenMask: 0 };
      if (ts.status === 'UNASKED') openModal('tutorial-optin-modal');
    }
    function showNextTutorialCard() {
      const ts = saveStore.profile.tutorial || { status: 'ACTIVE', seenMask: 0 };
      if (ts.status !== 'ACTIVE') return;
      while (tutQueueIdx < TUT_STEPS.length && (ts.seenMask & TUT_STEPS[tutQueueIdx].bit) !== 0) tutQueueIdx++;
      const card = document.getElementById('tutorial-popup-card');
      if (tutQueueIdx >= TUT_STEPS.length) {
        ts.status = 'COMPLETED';
        saveStore.profile.tutorial = ts;
        saveStore.save();
        if (card) card.classList.remove('active');
        return;
      }
      const st = TUT_STEPS[tutQueueIdx];
      document.getElementById('tut-card-title').textContent = st.title;
      document.getElementById('tut-card-step').textContent = st.step;
      document.getElementById('tut-card-body').textContent = st.body;
      if (card) card.classList.add('active');
    }
    bindBtn('tut-optin-yes-btn', function () {
      saveStore.profile.tutorial = { status: 'ACTIVE', seenMask: 0 };
      saveStore.save();
      document.getElementById('tutorial-optin-modal').classList.remove('active');
      tutQueueIdx = 0;
      showNextTutorialCard();
    });
    bindBtn('tut-optin-skip-btn', function () {
      saveStore.profile.tutorial = { status: 'SKIPPED', seenMask: 63 };
      saveStore.save();
      document.getElementById('tutorial-optin-modal').classList.remove('active');
    });
    bindBtn('tut-got-it-btn', function () {
      const ts = saveStore.profile.tutorial || { status: 'ACTIVE', seenMask: 0 };
      if (tutQueueIdx < TUT_STEPS.length) ts.seenMask |= TUT_STEPS[tutQueueIdx].bit;
      saveStore.profile.tutorial = ts;
      saveStore.save();
      tutQueueIdx++;
      showNextTutorialCard();
    });
    bindBtn('tut-skip-all-btn', function () {
      saveStore.profile.tutorial = { status: 'SKIPPED', seenMask: 63 };
      saveStore.save();
      document.getElementById('tutorial-popup-card').classList.remove('active');
    });
    bindBtn('reset-tutorial-btn', function () {
      saveStore.profile.tutorial = { status: 'ACTIVE', seenMask: 0 };
      saveStore.save();
      document.getElementById('settings-modal').classList.remove('active');
      tutQueueIdx = 0;
      showNextTutorialCard();
    });

    /* --- 3D Canvas Pan, Ground AoE Placement & 38-Deg Furniture Drag --- */
    const panZone = document.getElementById('camera-pan-zone');
    let panPid = null, panSX = 0, panSY = 0, panMoved = false, draggingFurnUid = null;

    function setAoeRing(vis, x, z, rad) {
      if (!renderer3d || !renderer3d.aoePreviewRing) return;
      renderer3d.aoePreviewRing.visible = !!vis;
      if (vis) {
        renderer3d.aoePreviewRing.position.set(x || 0, 0.06, z || 0);
        const r = rad || 3.5;
        renderer3d.aoePreviewRing.scale.set(r, r, 1);
      }
    }

    panZone.addEventListener('pointerdown', function (e) {
      if (world.pausedByStartMenu) return;
      sfx.unlock();
      document.getElementById('hud-menu-drawer').classList.remove('open');
      if (renderer3d.decoratorMode && (world.zone === 'CAMP' || world.zone === 'HOME')) {
        const hitF = renderer3d.raycastTap(e.clientX, e.clientY);
        if (hitF && hitF.kind === 'FURNITURE' && hitF.entityId) {
          draggingFurnUid = hitF.entityId;
          renderer3d.selectedFurnitureUid = hitF.entityId;
          renderer3d.selectedFurnitureValid = true;
          if (panZone.setPointerCapture) panZone.setPointerCapture(e.pointerId);
          refreshFurnitureBar();
          return;
        }
      }
      panPid = e.pointerId; panSX = e.clientX; panSY = e.clientY; panMoved = false;
      if (panZone.setPointerCapture) panZone.setPointerCapture(e.pointerId);
    });

    panZone.addEventListener('pointermove', function (e) {
      if (world.pausedByStartMenu) return;
      if (draggingFurnUid && renderer3d.decoratorMode) {
        const gh = renderer3d.raycastTap(e.clientX, e.clientY);
        if (gh && gh.kind === 'GROUND') {
          const mv = world.movePlacedFurniture(draggingFurnUid, gh.x, gh.z, !!renderer3d.advancedHousingMode);
          renderer3d.selectedFurnitureValid = !!(mv && mv.valid);
          refreshFurnitureBar(mv && mv.reason);
        }
        return;
      }
      if (world.armedSkillId) {
        const sk = world.getEffectiveSkillForHero(world.getLocalHero(), world.armedSkillId);
        if (sk && sk.targetingMode === 'GROUND_AOE') {
          const gh = renderer3d.raycastTap(e.clientX, e.clientY);
          if (gh && gh.kind === 'GROUND') setAoeRing(true, gh.x, gh.z, sk.aoeRadius);
        }
      }
      if (e.pointerId !== panPid) return;
      const dx = e.clientX - panSX, dy = e.clientY - panSY;
      if (Math.hypot(dx, dy) > 7) panMoved = true;
      if (panMoved) {
        const sens = (saveStore.profile.settings && saveStore.profile.settings.camSensitivity) || 1.0;
        renderer3d.camYaw -= dx * 0.0055 * sens;
        renderer3d.moveRefYaw = renderer3d.camYaw;
        renderer3d.camPitch = Math.max(-0.21, Math.min(0.66, renderer3d.camPitch + dy * 0.0042 * sens));
        renderer3d.manualPanCooldown = 1.6;
        panSX = e.clientX; panSY = e.clientY;
      }
    });

    panZone.addEventListener('pointerup', function (e) {
      if (draggingFurnUid) {
        world.commitOrRevertPlacedFurniture(draggingFurnUid, !!renderer3d.advancedHousingMode);
        draggingFurnUid = null;
        renderer3d.selectedFurnitureValid = true;
        refreshFurnitureBar();
        return;
      }
      if (e.pointerId === panPid && !panMoved && !world.pausedByStartMenu) {
        const hit = renderer3d.raycastTap(e.clientX, e.clientY);
        if (world.armedSkillId && hit && hit.kind === 'GROUND') {
          const sid = world.armedSkillId;
          world.armedSkillId = null;
          setAoeRing(false);
          world.castSkill(world.getLocalHero(), sid, { groundX: hit.x, groundZ: hit.z, targetPos: { x: hit.x, z: hit.z } });
        } else if (hit && hit.kind === 'ENEMY') {
          if (world.selectedUnitId === hit.entityId) world.setHardLockTarget(hit.entityId);
          else world.selectedUnitId = hit.entityId;
        } else if (hit && hit.kind === 'ALLY') {
          world.selectedUnitId = hit.entityId;
        } else if (!world.inCombat && !renderer3d.decoratorMode && hit && hit.kind === 'FURNITURE') {
          if (hit.entityId === 'RELIC_ARMORY_VAULT_CHEST') {
            openGearDrawerTab('VAULT');
          } else {
            const ir = world.interactWithPlacedFurniture(hit.entityId);
            if (ir && ir.ok) {
              sfx.play('HARVEST_CHIME');
              if (ir.mode === 'OPEN_HOUSE_VAULT') openGearDrawerTab('VAULT');
              else if (ir.mode === 'OPEN_GUEST_LEDGER') openGuestLedgerModal();
              else if (ir.mode === 'MUSIC_JUKEBOX' && root.LFGAudio && root.LFGAudio.cycleJukeboxTrack) {
                const jk = root.LFGAudio.cycleJukeboxTrack();
                pushFeedLine('[FIRST-BELL PIPE ORGAN] Now Playing: ' + jk.label);
              }
            }
          }
        } else if (!world.inCombat && hit && hit.kind === 'HARVEST_NODE') {
          const hr = saveStore.harvestResourceNode(hit.nodeKind, world.currentRegionId, true);
          if (hr && hr.ok) {
            sfx.play('HARVEST_CHIME');
            pushFeedLine('Harvested +' + hr.amountGained + ' ' + hr.nodeLabel + (hr.catalystGained ? ' (+1 First-Bell Amber!)' : '') + '!');
          }
        }
      }
      panPid = null;
    });

    window.addEventListener('wheel', function (e) {
      if (world.pausedByStartMenu) return;
      renderer3d.camZoom = Math.max(0.65, Math.min(1.65, renderer3d.camZoom + (e.deltaY > 0 ? 0.08 : -0.08)));
    }, { passive: true });

    /* --- Mobile Left Virtual Joystick --- */
    const joyZone = document.getElementById('joystick-zone');
    const joyKnob = document.getElementById('joystick-knob');
    const joyVec = { x: 0, y: 0 };
    let joyPid = null;
    joyZone.addEventListener('pointerdown', function (e) {
      joyPid = e.pointerId;
      if (joyZone.setPointerCapture) joyZone.setPointerCapture(e.pointerId);
    });
    joyZone.addEventListener('pointermove', function (e) {
      if (e.pointerId !== joyPid) return;
      const r = joyZone.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const maxR = 46;
      const d = Math.hypot(dx, dy);
      if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
      joyKnob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
      joyVec.x = dx / maxR; joyVec.y = dy / maxR;
    });
    const resetJoy = function (e) {
      if (e && e.pointerId !== joyPid) return;
      joyPid = null; joyVec.x = 0; joyVec.y = 0;
      joyKnob.style.transform = 'translate(0px,0px)';
    };
    joyZone.addEventListener('pointerup', resetJoy);
    joyZone.addEventListener('pointercancel', resetJoy);

    /* --- Combat Action Buttons & 5-Slot Dual Ability Bars --- */
    const skillBtnEls = Array.from(document.querySelectorAll('#skill-buttons-container .skill-btn')).map(function (btn) {
      return { btn: btn, lbl: btn.querySelector('.sk-lbl'), cd: btn.querySelector('.sk-cd') };
    });

    function onSkillTap(slotIdx) {
      const hero = world.getLocalHero();
      if (!hero || hero.hp <= 0) return;
      const bar = world.getBarSkillIds(hero, hero.activeBar);
      const sid = bar ? bar[slotIdx] : null;
      if (!sid) return;
      const sk = world.getEffectiveSkillForHero(hero, sid);
      if (!sk) return;
      if (sk.targetingMode === 'GROUND_AOE' && world.armedSkillId !== sid) {
        const lockEn = world.enemies.find((e) => e.hp > 0 && (e.id === world.hardLockedEnemyId || e.id === world.selectedUnitId));
        if (lockEn && activeInputDevice !== 'TOUCH') {
          world.castSkill(hero, sid, { groundX: lockEn.x, groundZ: lockEn.z, targetPos: { x: lockEn.x, z: lockEn.z } });
          return;
        }
        world.armedSkillId = sid;
        pushFeedLine('Tap floor (or press skill again) to place ' + sk.displayName + '!');
        return;
      }
      setAoeRing(false);
      const fallbackPos = { x: hero.x + Math.sin(hero.yaw || 0) * 4.0, z: hero.z + Math.cos(hero.yaw || 0) * 4.0 };
      world.armedSkillId = null;
      world.castSkill(hero, sid, { groundX: fallbackPos.x, groundZ: fallbackPos.z, targetPos: fallbackPos });
    }

    skillBtnEls.forEach(function (sb, idx) {
      sb.btn.addEventListener('click', function () { onSkillTap(idx); });
    });

    bindBtn('bar-swap-btn', function () { world.swapActiveBar(world.getLocalHero()); });
    bindBtn('primary-action-btn', function () { world.performPrimaryAction(world.getLocalHero(), false); });

    const defBtn = document.getElementById('defensive-btn');
    function releaseBlock() {
      const h = world.getLocalHero();
      if (h && h.isBlocking) world.performDefensiveAction(h, false);
    }
    defBtn.addEventListener('pointerdown', function () { world.performDefensiveAction(world.getLocalHero(), true); });
    defBtn.addEventListener('pointerup', releaseBlock);
    defBtn.addEventListener('pointercancel', releaseBlock);

    bindBtn('tera-chain-btn', function () {
      if (world.activeTeraChain) {
        const cid = world.activeTeraChain.skillId;
        world.activeTeraChain = null;
        world.castSkill(world.getLocalHero(), cid, { isTeraChain: true });
      }
    });

    document.querySelectorAll('[data-squadorder]').forEach(function (b) {
      b.addEventListener('click', function () {
        world.setSquadTacticalOrder(b.dataset.squadorder);
      });
    });

    bindBtn('boss-hardlock-btn', function () {
      const boss = world.enemies.find((e) => e.isBoss && e.hp > 0) || world.enemies.find((e) => e.hp > 0);
      if (!boss) return;
      if (world.lockMode === 'HARD_LOCK' && world.hardLockedEnemyId === boss.id) world.clearHardLock();
      else world.setHardLockTarget(boss.id);
    });

    /* --- Top-Right Utilities & Context Pill --- */
    const ctxPillBtn = document.getElementById('context-action-pill');
    ctxPillBtn.addEventListener('click', function () {
      const act = world.getNearestContextInteractable ? world.getNearestContextInteractable() : null;
      if (!act) return;
      if (act.id === 'ENTER_DUNGEON') world.enterDungeon(1);
      else if (act.id === 'OPEN_HOUSE_VAULT') openGearDrawerTab('VAULT');
      else if (act.id === 'REST_HEARTH') {
        saveStore.profile.restedVigorCharges = 3;
        saveStore.save();
        sfx.play('HARVEST_CHIME');
        pushFeedLine('[ESTATE HEARTH] Rested Vigor Charged (+25% XP across your next 3 Boss/Dungeon Clears)!');
      } else if (act.id === 'OPEN_ARMORY') openGearDrawerTab('BAG');
      else if (act.id === 'HARVEST_ORE') {
        const r = saveStore.harvestResourceNode('ORE', world.currentRegionId, true);
        if (r.ok) { sfx.play('HARVEST_CHIME'); pushFeedLine('Mined +' + r.amountGained + ' Bell-Iron Ingots!'); }
      } else if (act.id === 'HARVEST_WOOD') {
        const r = saveStore.harvestResourceNode('WOOD', world.currentRegionId, true);
        if (r.ok) { sfx.play('HARVEST_CHIME'); pushFeedLine('Harvested +' + r.amountGained + ' Silverwood & Briar-Hide!'); }
      } else world.enterCamp();
    });

    bindBtn('upgrade-equip-toast-btn', function () {
      if (pendingUpgradeItem) {
        saveStore.equipInventoryItemOutOfCombat(pendingUpgradeItem.itemId, world.inCombat);
        world.rebuildLocalStatsAfterLoot(true);
        sfx.play('EQUIP_GEAR');
        pendingUpgradeItem = null;
        document.getElementById('upgrade-equip-toast-btn').style.display = 'none';
      }
    });

    bindBtn('mount-whistle-btn', function () { world.whistleOverlandMount(); });
    bindBtn('dungeon-toggle-btn', function () {
      if (world.zone === 'CAMP' || world.zone === 'HOME') world.enterDungeon(1);
      else world.enterCamp();
    });
    bindBtn('estate-open-btn', function () { openModal('estate-modal'); });
    bindBtn('drawer-estates-btn', function () { document.getElementById('hud-menu-drawer').classList.remove('open'); openModal('estate-modal'); });
    bindBtn('skills-open-btn', function () { openModal('skills-modal'); });
    bindBtn('menu-toggle-btn', function () { document.getElementById('hud-menu-drawer').classList.toggle('open'); });
    bindBtn('lobby-open-btn', function () { document.getElementById('hud-menu-drawer').classList.remove('open'); openModal('lobby-modal'); });
    bindBtn('bestiary-open-btn', function () { document.getElementById('hud-menu-drawer').classList.remove('open'); openModal('bestiary-modal'); });
    bindBtn('settings-open-btn', function () { document.getElementById('hud-menu-drawer').classList.remove('open'); openModal('settings-modal'); });
    bindBtn('spar-duel-btn', function () {
      document.getElementById('hud-menu-drawer').classList.remove('open');
      world.startFriendlySpar();
    });
    bindBtn('unstick-hero-btn', function () {
      document.getElementById('hud-menu-drawer').classList.remove('open');
      if (world.unstickLocalHero) world.unstickLocalHero();
    });
    bindBtn('return-title-btn', function () {
      document.getElementById('hud-menu-drawer').classList.remove('open');
      world.captureLiveWorldCheckpoint(true, renderer3d.camYaw);
      setPregameVisible(true);
    });

    /* ======================================================================
     * MODERNIZED 3D RELIC ARMORY, STACKED SIX LANDS TILES, UNIFIED FORGE &
     * PRIMARY ESTATE HOUSE VAULT DRAWER (DEC-096..DEC-100)
     * ====================================================================== */
    let activeStorageTab = 'BAG'; /* 'BAG' | 'VAULT' */
    let inspectedItemId = null;

    function openGearDrawerTab(tabMode) {
      activeStorageTab = tabMode === 'VAULT' ? 'VAULT' : 'BAG';
      document.getElementById('gear-drawer').classList.add('open');
      refreshGearDrawer();
    }

    bindBtn('armory-open-btn', function () {
      const gd = document.getElementById('gear-drawer');
      if (gd.classList.contains('open')) gd.classList.remove('open');
      else openGearDrawerTab('BAG');
    });
    bindBtn('gd-close-btn', function () { document.getElementById('gear-drawer').classList.remove('open'); });
    bindBtn('gd-tab-bag-btn', function () { openGearDrawerTab('BAG'); });
    bindBtn('gd-tab-vault-btn', function () { openGearDrawerTab('VAULT'); });

    bindBtn('gd-save-l1-btn', function () { saveStore.saveLoadoutBookmark('1'); pushFeedLine('Saved Loadout 1!'); refreshGearDrawer(); });
    bindBtn('gd-load-l1-btn', function () {
      const r = saveStore.applyLoadoutBookmarkOutOfCombat('1', world.inCombat);
      if (r.ok) { world.rebuildLocalStatsAfterLoot(true); sfx.play('EQUIP_GEAR'); refreshGearDrawer(); } else pushFeedLine(r.reason);
    });
    bindBtn('gd-save-l2-btn', function () { saveStore.saveLoadoutBookmark('2'); pushFeedLine('Saved Loadout 2!'); refreshGearDrawer(); });
    bindBtn('gd-load-l2-btn', function () {
      const r = saveStore.applyLoadoutBookmarkOutOfCombat('2', world.inCombat);
      if (r.ok) { world.rebuildLocalStatsAfterLoot(true); sfx.play('EQUIP_GEAR'); refreshGearDrawer(); } else pushFeedLine(r.reason);
    });
    bindBtn('gd-autosalvage-btn', function () {
      const r = saveStore.autoSalvageDuplicates();
      if (r.ok) {
        sfx.play('EQUIP_GEAR');
        pushFeedLine('Salvaged ' + r.salvaged + ' spare drops -> +' + r.fluxGained + ' Crucible Cinder-Ash' + (r.amberGained ? (' & +' + r.amberGained + ' First-Bell Amber') : '') + '!');
        refreshGearDrawer();
      }
    });
    bindBtn('gd-buy-meal-btn', function () {
      const r = saveStore.orderRegionalTavernMeal(world.currentRegionId);
      if (r.ok) { world.rebuildLocalStatsAfterLoot(true); sfx.play('HARVEST_CHIME'); pushFeedLine('Enjoyed ' + r.meal.name + ' (30m Buff Active)!'); refreshGearDrawer(); }
      else pushFeedLine(r.reason);
    });
    bindBtn('gd-buy-crate-btn', function () {
      const r = saveStore.buyArtisanSupplyCrateWithGold();
      if (r.ok) { sfx.play('EQUIP_GEAR'); pushFeedLine('Unpacked Artisan Supply Crate: +4 Bell-Iron, +4 Silverwood & +10 Cinder-Ash!'); refreshGearDrawer(); }
      else pushFeedLine(r.reason);
    });

    const citySel = document.getElementById('gd-city-biome-select');
    if (citySel) {
      citySel.value = saveStore.profile.activeCityId || 'CITY_01_ASHENHOLD';
      citySel.addEventListener('change', function () {
        saveStore.profile.activeCityId = citySel.value;
        saveStore.save();
        refreshGearDrawer();
      });
    }

    bindBtn('gd-forge-armor-btn', function () {
      const tier = (document.getElementById('gd-forge-tier-select') || {}).value || 'DUNGEON';
      const city = (document.getElementById('gd-city-biome-select') || {}).value || 'CITY_01_ASHENHOLD';
      const r = saveStore.forgeMissingClassSetPiece(saveStore.profile.activeClassId, 'CHEST', world.inCombat, city, tier);
      if (r.ok) {
        world.rebuildLocalStatsAfterLoot(true);
        inspectedItemId = r.item.itemId;
        sfx.play('LEVEL_UP');
        pushFeedLine('Forged ' + r.item.itemName + '!');
        refreshGearDrawer();
      } else pushFeedLine(r.reason);
    });

    bindBtn('gd-forge-wpn-btn', function () {
      const tier = (document.getElementById('gd-forge-tier-select') || {}).value || 'DUNGEON';
      const city = (document.getElementById('gd-city-biome-select') || {}).value || 'CITY_01_ASHENHOLD';
      const cid = saveStore.profile.activeClassId;
      const cls = CLASS_MAP.get(cid);
      const wId = (saveStore.profile.equippedWeapons[cid] && saveStore.profile.equippedWeapons[cid].weaponId !== 'bare_fists')
        ? saveStore.profile.equippedWeapons[cid].weaponId
        : (cls.allowedWeaponTypes || cls.allowedWeapons)[0];
      const r = saveStore.forgeMissingClassSetPiece(cid, wId, world.inCombat, city, tier);
      if (r.ok) {
        world.rebuildLocalStatsAfterLoot(true);
        inspectedItemId = r.item.itemId;
        sfx.play('LEVEL_UP');
        pushFeedLine('Forged Biome Weapon: ' + r.item.itemName + '!');
        refreshGearDrawer();
      } else pushFeedLine(r.reason);
    });

    function rarityColorCss(rar) {
      if (rar === 'LEGENDARY_GOLD') return '#facc15';
      if (rar === 'EPIC_PURPLE') return '#c084fc';
      if (rar === 'RARE_BLUE') return '#38bdf8';
      return '#cbd5e1';
    }

    function findAnyItemById(itemId) {
      const p = saveStore.profile;
      const cid = p.activeClassId;
      if (!itemId) return p.equippedWeapons[cid];
      if (p.equippedWeapons[cid] && p.equippedWeapons[cid].itemId === itemId) return p.equippedWeapons[cid];
      for (let i = 0; i < Engine.CANONICAL_ARMOR_SLOTS.length; i++) {
        const sl = Engine.CANONICAL_ARMOR_SLOTS[i];
        if (p.equippedArmor[cid] && p.equippedArmor[cid][sl] && p.equippedArmor[cid][sl].itemId === itemId) return p.equippedArmor[cid][sl];
      }
      const inBag = (p.inventory || []).find((x) => x && x.itemId === itemId);
      if (inBag) return inBag;
      return (p.houseVault || []).find((x) => x && x.itemId === itemId) || p.equippedWeapons[cid];
    }

    function renderModernRelicInspector(it, setStats, heroLv) {
      const card = document.getElementById('gd-inspector-card');
      if (!card || !it) return;
      Engine.hydrateRelicProvenanceText(it);
      const p = saveStore.profile;
      const cid = p.activeClassId;
      const isWpn = (it.kind === 'WEAPON' || it.kind === 'CHASE_WEAPON' || !!it.weaponId);
      const eqComp = isWpn ? p.equippedWeapons[cid] : (p.equippedArmor[cid] && p.equippedArmor[cid][it.slot]);
      const isEquipped = !!(eqComp && eqComp.itemId === it.itemId);

      const primaryVal = isWpn ? ((it.basePower || 100) + (it.atkBonus || 0)) : ((it.defBonus || 0) + Math.round((it.hpBonus || 0) * 0.1));
      const eqVal = eqComp ? (isWpn ? ((eqComp.basePower || 100) + (eqComp.atkBonus || 0)) : ((eqComp.defBonus || 0) + Math.round((eqComp.hpBonus || 0) * 0.1))) : 0;
      const diff = primaryVal - eqVal;
      const deltaBadge = isEquipped
        ? tagWrap('span', 'class="pill" style="color:#86efac;border-color:#4ade80;"', 'EQUIPPED')
        : (diff > 0
          ? tagWrap('span', 'class="pill" style="color:#4ade80;border-color:#4ade80;"', '+' + diff + ' Rating UP')
          : (diff < 0 ? tagWrap('span', 'class="pill" style="color:#fca5a5;"', diff + ' Rating') : ''));

      const tierTag = (it.setTier || 'STARTER').replace('_', ' ');
      const rarCol = rarityColorCss(it.rarity);
      const ladder = ['COMMON_IRON', 'RARE_BLUE', 'EPIC_PURPLE', 'LEGENDARY_GOLD'];
      const rIdx = Math.max(0, ladder.indexOf(it.rarity));
      const temperPips = [0, 1, 2, 3].map((k) => k <= rIdx ? '\u25C6' : '\u25C7').join(' ');

      /* Visual 5-Pip Set Tracker (Highlighting [3/5] Grand Trial Sovereign Slayer / Bastion / Choir-Aegis!) */
      const sDef = (it.setId && Engine.ALL_SETS_BY_ID && Engine.ALL_SETS_BY_ID.get(it.setId)) || setStats.setDef;
      const sCnt = (sDef && setStats.countsBySetId && setStats.countsBySetId[sDef.setId]) || setStats.count || 0;
      let pipsHtml = '';
      if (sDef) {
        for (let k = 1; k <= 5; k++) {
          const isRaid3 = (k === 3 && sDef.setTier === 'GRAND_TRIAL');
          const lit = k <= sCnt;
          pipsHtml += tagWrap('span', 'class="set-pip' + (lit ? (isRaid3 ? ' raid3' : ' lit') : '') + '"', isRaid3 ? '3*' : String(k));
        }
      }

      /* Live "Before -> After" Level-Sync & Temper Rarity Cost/Delta Preview (DEC-097) */
      const upg = Engine.LootRoller.previewItemUpgrade(it, heroLv, 0);
      let upgHtml = '';
      if (upg) {
        const syncBtn = upg.sync.canSync
          ? tagWrap('button', 'class="btn primary" id="insp-sync-btn" style="font-size:10px;"',
              'Sync iLv ' + upg.sync.fromLv + ' -> ' + upg.sync.toLv + ' (+' + (upg.sync.newAtk - (it.atkBonus || 0)) + ' ATK | ' + upg.sync.costLabel + ')')
          : tagWrap('span', 'style="font-size:10px;color:#86efac;"', 'iLv ' + (it.itemLevel || 1) + ' Synced');
        const tempBtn = upg.temper.canTemper
          ? tagWrap('button', 'class="btn primary" id="insp-temper-btn" style="font-size:10px;"',
              'Temper -> ' + upg.temper.toRarity.replace('_', ' ') + ' (+' + (upg.temper.newAtk - (it.atkBonus || 0)) + ' ATK | ' + upg.temper.costLabel + ')')
          : tagWrap('span', 'style="font-size:10px;color:#fde047;"', 'Mythic Gold Max');
        const reforgeBtn = (!it.isRagtag && it.weaponId !== 'bare_fists')
          ? tagWrap('button', 'class="btn" id="insp-reforge-btn" style="font-size:10px;"', 'Reforge City Biome Affix (6 Ash + 1 Amber)')
          : '';
        upgHtml = tagWrap('div', 'style="display:flex;gap:5px;flex-wrap:wrap;margin-top:3px;"', syncBtn + tempBtn + reforgeBtn);
      }

      card.innerHTML =
        tagWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;"',
          tagWrap('span', 'class="pill" style="color:#fde047;border-color:' + rarCol + ';"', escHtml(tierTag) + ' | ' + escHtml(it.originPlace || 'Six Lands')) +
          tagWrap('span', 'style="font-size:10.5px;color:' + rarCol + ';font-weight:900;"', 'iLv ' + (it.itemLevel || 1) + ' ' + temperPips)
        ) +
        tagWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;gap:6px;"',
          tagWrap('strong', 'style="font-size:13px;color:' + rarCol + ';"', escHtml(it.itemName || 'Relic')) + deltaBadge
        ) +
        (it.biomeMaterialLabel ? tagWrap('div', 'style="font-size:10px;color:#7dd3fc;font-weight:700;"', '3D Alloy & Crest: ' + escHtml(it.biomeMaterialLabel)) : '') +
        tagWrap('div', 'style="font-size:11.5px;color:#f8fafc;font-weight:800;"',
          (isWpn ? ('Weapon Power: ' + (it.basePower || 100) + ' | +' + (it.atkBonus || 0) + ' ATK') : ('Armor: +' + (it.defBonus || 0) + ' DEF | +' + (it.hpBonus || 0) + ' Max HP | +' + (it.atkBonus || 0) + ' ATK')) +
          ' -- ' + escHtml(it.affixDesc || '')
        ) +
        (sDef ? tagWrap('div', 'style="display:flex;flex-direction:column;gap:2px;background:rgba(10,8,20,0.65);padding:5px 7px;border-radius:7px;"',
          tagWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;"',
            tagWrap('strong', 'style="font-size:10.5px;color:#fde047;"', escHtml(sDef.displayName) + ' (' + sCnt + '/5)') +
            tagWrap('div', 'style="display:flex;gap:3px;"', pipsHtml)
          ) +
          tagWrap('div', 'style="font-size:9.8px;color:' + (sCnt >= 3 && sDef.setTier === 'GRAND_TRIAL' ? '#e9d5ff;font-weight:800' : '#cbd5e1') + ';"',
            '(3pc) ' + escHtml(sDef.tierBonuses['3'] || '') + ' | (5pc) ' + escHtml(sDef.fivePiece.displayName + ': ' + sDef.fivePiece.desc))
        ) : '') +
        upgHtml +
        tagWrap('div', 'style="font-size:10px;color:#e2e8f0;font-style:italic;border-top:1px solid rgba(212,175,55,0.22);padding-top:4px;line-height:1.35;"',
          '"' + escHtml(it.chronicle || 'Forged in the Six Lands.') + '"');

      bindBtn('insp-sync-btn', function () {
        const r = saveStore.syncItemToHeroLevel(it.itemId, world.inCombat);
        if (r.ok) { world.rebuildLocalStatsAfterLoot(true); sfx.play('LEVEL_UP'); pushFeedLine('Synced ' + it.itemName + ' to Lv.' + r.newLevel + '!'); refreshGearDrawer(); }
        else pushFeedLine(r.reason);
      });
      bindBtn('insp-temper-btn', function () {
        const city = (document.getElementById('gd-city-biome-select') || {}).value || 'CITY_01_ASHENHOLD';
        const r = saveStore.temperUpgradeItemRarity(it.itemId, world.inCombat, city);
        if (r.ok) { world.rebuildLocalStatsAfterLoot(true); sfx.play('LEVEL_UP'); pushFeedLine('Tempered ' + it.itemName + ' -> ' + it.rarity + '!'); refreshGearDrawer(); }
        else pushFeedLine(r.reason);
      });
      bindBtn('insp-reforge-btn', function () {
        const city = (document.getElementById('gd-city-biome-select') || {}).value || 'CITY_01_ASHENHOLD';
        const r = saveStore.reforgeItemAffix(it.itemId, world.inCombat, city);
        if (r.ok) { world.rebuildLocalStatsAfterLoot(true); sfx.play('EQUIP_GEAR'); pushFeedLine('Reforged ' + r.item.itemName + ' with local city biome alloy!'); refreshGearDrawer(); }
        else pushFeedLine(r.reason);
      });
    }

    function refreshGearDrawer() {
      const p = saveStore.profile;
      const cid = p.activeClassId;
      const heroLv = saveStore.getClassProgress(cid).level || 1;
      const eqW = p.equippedWeapons[cid];
      const eqA = p.equippedArmor[cid] || {};
      const setStats = world.computeEntitySetStats(cid, eqA, eqW);

      /* 1. Stacked xN Six Lands Resource Tile Grid (DEC-099) */
      const tileBox = document.getElementById('gd-resource-tiles');
      if (tileBox && saveStore.getStackedResourceTiles) {
        tileBox.innerHTML = saveStore.getStackedResourceTiles().map(function (t) {
          return tagWrap('div', 'class="res-tile" title="' + escHtml(t.desc) + '" style="border-color:' + t.accent + '55;"',
            tagWrap('span', 'class="res-qty-badge" style="color:' + t.accent + ';"', 'x' + t.qty) +
            tagWrap('strong', 'style="font-size:10.5px;color:' + t.accent + ';padding-right:28px;"', escHtml(t.shortLabel)) +
            tagWrap('span', 'style="font-size:9px;color:#94a3b8;"', escHtml(t.name)));
        }).join('');
      }

      document.getElementById('gd-set-count').textContent = (setStats.setDef ? setStats.setDef.displayName : 'Set') + ': ' + setStats.count + '/5';
      document.getElementById('bag-count-readout').textContent = String((p.inventory || []).length);
      document.getElementById('vault-count-readout').textContent = String((p.houseVault || []).length);
      document.getElementById('gd-tab-bag-btn').classList.toggle('primary', activeStorageTab === 'BAG');
      document.getElementById('gd-tab-vault-btn').classList.toggle('primary', activeStorageTab === 'VAULT');

      /* 2. Equipped Slots */
      const eqList = [Object.assign({ _slotLabel: 'WEAPON' }, eqW)];
      Engine.CANONICAL_ARMOR_SLOTS.forEach(function (sl) {
        if (eqA[sl]) eqList.push(Object.assign({ _slotLabel: sl }, eqA[sl]));
      });
      const eqBox = document.getElementById('gd-equipped-slots');
      eqBox.innerHTML = eqList.map(function (it) {
        const col = rarityColorCss(it.rarity);
        return tagWrap('div', 'class="slot-row" data-inspectid="' + escHtml(it.itemId) + '" style="cursor:pointer;border-color:' + (inspectedItemId === it.itemId ? '#facc15' : 'rgba(148,163,184,0.25)') + ';"',
          tagWrap('div', '',
            tagWrap('strong', 'style="color:' + col + ';font-size:11px;"', '[' + escHtml(it._slotLabel) + '] ' + escHtml(it.itemName)) +
            tagWrap('div', 'style="font-size:9.5px;color:#cbd5e1;"', 'iLv ' + (it.itemLevel || 1) + ' | ' + escHtml(it.originPlace || 'Six Lands'))
          ) +
          tagWrap('span', 'style="font-size:10px;color:#fde047;"', 'Inspect')
        );
      }).join('');
      eqBox.querySelectorAll('[data-inspectid]').forEach(function (row) {
        row.addEventListener('click', function () {
          inspectedItemId = row.dataset.inspectid;
          refreshGearDrawer();
        });
      });

      /* 3. Modern Relic Inspector Card */
      const targetInspect = findAnyItemById(inspectedItemId);
      renderModernRelicInspector(targetInspect, setStats, heroLv);

      /* 4. Unlimited Carry Bag OR Primary Estate House Vault List */
      const bagBox = document.getElementById('gd-bag-list');
      const sourceArr = activeStorageTab === 'VAULT' ? (p.houseVault || []) : (p.inventory || []);
      if (sourceArr.length === 0) {
        bagBox.innerHTML = tagWrap('div', 'class="slot-row" style="color:#94a3b8;"',
          activeStorageTab === 'VAULT'
            ? 'Your Primary Estate Relic Armory Vault is empty. Tap [House Vault] on any bag item out of combat to stash keepsakes here!'
            : 'Carry Bag is clean (Unlimited Capacity). Defeat enemies or use the Unified Set-Forge above!');
        return;
      }
      bagBox.innerHTML = sourceArr.slice().reverse().map(function (it) {
        const col = rarityColorCss(it.rarity);
        const canEquip = (it.classId === cid);
        const actionBtns = activeStorageTab === 'VAULT'
          ? (tagWrap('button', 'class="btn primary" data-vaultout="' + escHtml(it.itemId) + '" data-eq="1" style="padding:2px 7px;font-size:10px;"', canEquip ? 'Withdraw & Equip' : 'Withdraw') +
             (canEquip ? tagWrap('button', 'class="btn" data-vaultout="' + escHtml(it.itemId) + '" data-eq="0" style="padding:2px 6px;font-size:10px;"', 'To Bag') : ''))
          : ((canEquip ? tagWrap('button', 'class="btn primary" data-equipbag="' + escHtml(it.itemId) + '" style="padding:2px 7px;font-size:10px;"', 'Equip') : '') +
             tagWrap('button', 'class="btn" data-tovault="' + escHtml(it.itemId) + '" style="padding:2px 7px;font-size:10px;"', 'House Vault') +
             tagWrap('button', 'class="btn" data-lockitem="' + escHtml(it.itemId) + '" style="padding:2px 6px;font-size:10px;"', it.locked ? 'Locked' : 'Lock'));
        return tagWrap('div', 'class="slot-row" data-inspectbag="' + escHtml(it.itemId) + '" style="cursor:pointer;"',
          tagWrap('div', 'style="flex:1;"',
            tagWrap('strong', 'style="color:' + col + ';font-size:11px;"', escHtml(it.itemName)) +
            tagWrap('div', 'style="font-size:9.5px;color:#cbd5e1;"', 'iLv ' + (it.itemLevel || 1) + ' ' + escHtml(it.classId.replace('_', ' ')) + ' | ' + escHtml(it.originPlace || 'Six Lands'))
          ) +
          tagWrap('div', 'style="display:flex;gap:4px;flex-wrap:wrap;"', actionBtns)
        );
      }).join('');

      bagBox.querySelectorAll('[data-inspectbag]').forEach(function (r) {
        r.addEventListener('click', function (ev) {
          if (ev.target && ev.target.tagName === 'BUTTON') return;
          inspectedItemId = r.dataset.inspectbag;
          refreshGearDrawer();
        });
      });
      bagBox.querySelectorAll('[data-equipbag]').forEach(function (b) {
        b.addEventListener('click', function () {
          const r = saveStore.equipInventoryItemOutOfCombat(b.dataset.equipbag, world.inCombat);
          if (r && r.ok !== false) { world.rebuildLocalStatsAfterLoot(true); inspectedItemId = b.dataset.equipbag; sfx.play('EQUIP_GEAR'); refreshGearDrawer(); }
        });
      });
      bagBox.querySelectorAll('[data-tovault]').forEach(function (b) {
        b.addEventListener('click', function () {
          const r = saveStore.sendItemToHouseVault(b.dataset.tovault, world.inCombat);
          if (r.ok) { sfx.play('EQUIP_GEAR'); pushFeedLine('Stashed ' + r.item.itemName + ' in your Primary Estate Relic Armory Chest!'); refreshGearDrawer(); }
          else pushFeedLine(r.reason);
        });
      });
      bagBox.querySelectorAll('[data-vaultout]').forEach(function (b) {
        b.addEventListener('click', function () {
          const eqNow = b.dataset.eq === '1';
          const r = saveStore.withdrawItemFromHouseVault(b.dataset.vaultout, eqNow, world.inCombat);
          if (r.ok) { world.rebuildLocalStatsAfterLoot(true); sfx.play('EQUIP_GEAR'); pushFeedLine('Withdrew ' + r.item.itemName + ' from Primary Estate Vault!'); refreshGearDrawer(); }
          else pushFeedLine(r.reason);
        });
      });
      bagBox.querySelectorAll('[data-lockitem]').forEach(function (b) {
        b.addEventListener('click', function () {
          saveStore.toggleItemLock(b.dataset.lockitem);
          refreshGearDrawer();
        });
      });
    }

    /* ======================================================================
     * SOVEREIGN ARTISAN EMPORIUM, PAYPAL.ME TREASURY & 38-DEG 3D HOUSING
     * ====================================================================== */
    let empCategoryFilter = 'ALL';
    let lastSelectedParentCandidateUid = null;

    function syncSchmeckleReadouts() {
      const bal = saveStore.profile.schmeckles || 0;
      const tallies = saveStore.profile.furnishingStamps || 0;
      const sale = saveStore.getActiveSaleState();
      ['emp-schmeckle-balance', 'treasury-schmeckle-balance', 'furn-schmeckle-pill'].forEach(function (id) {
        const el = document.getElementById(id);
        if (el) el.textContent = bal + ' Schmeckles' + (id === 'emp-schmeckle-balance' ? (' | ' + tallies + ' Guild Tallies') : '');
      });
      const bannerEl = document.getElementById('emp-sale-banner');
      if (bannerEl) {
        bannerEl.textContent = sale.discountPct > 0
          ? (sale.bannerTitle + (sale.endsAtStr ? (' [Ends ' + sale.endsAtStr + ']') : ''))
          : 'Sovereign Artisan Emporium -- Year-Round Six Lands 3D Estate Commissions';
        bannerEl.style.background = sale.discountPct >= 50
          ? 'linear-gradient(90deg, #0c4a6e, #1e3a8a, #7c2d12)'
          : 'rgba(24, 20, 46, 0.92)';
      }
    }

    function refreshFurnitureBar(reasonMsg) {
      const bar = document.getElementById('furniture-studio-bar');
      const active = !!renderer3d.decoratorMode && (world.zone === 'CAMP' || world.zone === 'HOME') && !world.inCombat;
      bar.classList.toggle('active', active);
      const zoneCnt = (saveStore.profile.placedFurnishings || []).filter((f) => f && !f.isPreviewGhost && (!f.zonePlaced || f.zonePlaced === world.zone)).length;
      const capEl = document.getElementById('furn-zone-cap-pill');
      if (capEl) capEl.textContent = zoneCnt + '/60 Props';
      const hasGhost = (saveStore.profile.placedFurnishings || []).some((f) => f && f.isPreviewGhost);
      const commBtn = document.getElementById('furn-commission-preview-btn');
      if (commBtn) commBtn.style.display = hasGhost ? 'inline-flex' : 'none';
      const stLbl = document.getElementById('furn-status-lbl');
      if (stLbl && reasonMsg) stLbl.textContent = reasonMsg;
      syncSchmeckleReadouts();
    }

    bindBtn('furn-edit-toggle-btn', function () {
      document.getElementById('hud-menu-drawer').classList.remove('open');
      if ((world.zone !== 'CAMP' && world.zone !== 'HOME') || world.inCombat) {
        pushFeedLine('Enter Ashenhold Courtyard or your 3D Charter Estate out of combat to decorate!');
        return;
      }
      renderer3d.decoratorMode = !renderer3d.decoratorMode;
      refreshFurnitureBar('38-Deg Top-Down Furniture Studio Active -- Drag props or open Artisan Emporium!');
    });
    bindBtn('furn-rot-left-btn', function () { if (renderer3d.selectedFurnitureUid) world.rotatePlacedFurniture(renderer3d.selectedFurnitureUid, -45); });
    bindBtn('furn-rot-fine-btn', function () { if (renderer3d.selectedFurnitureUid) world.rotatePlacedFurniture(renderer3d.selectedFurnitureUid, 5); });
    bindBtn('furn-rot-right-btn', function () { if (renderer3d.selectedFurnitureUid) world.rotatePlacedFurniture(renderer3d.selectedFurnitureUid, 15); });
    bindBtn('furn-store-btn', function () {
      if (renderer3d.selectedFurnitureUid) {
        world.storePlacedFurniture(renderer3d.selectedFurnitureUid);
        renderer3d.selectedFurnitureUid = null;
        refreshFurnitureBar('Stored prop back into your Estate inventory.');
      }
    });
    bindBtn('furn-done-btn', function () {
      world.clearPreviewGhostFurnishings();
      renderer3d.decoratorMode = false;
      renderer3d.selectedFurnitureUid = null;
      refreshFurnitureBar();
      triggerAutoCloudPushIfLinked('FURNITURE_DONE');
    });

    /* Advanced 3D Placement: Y-Lift, Scale, Parent-Child Linking, 6 Dyes, 4 Sky Moods, Undo, Retrieval List & 2 Blueprints */
    bindBtn('furn-adv-toggle-btn', function () {
      renderer3d.advancedHousingMode = !renderer3d.advancedHousingMode;
      const b = document.getElementById('furn-adv-toggle-btn');
      b.classList.toggle('primary', renderer3d.advancedHousingMode);
      b.textContent = renderer3d.advancedHousingMode ? 'Adv: ON' : 'Adv: OFF';
      document.getElementById('furn-advanced-subbar').style.display = renderer3d.advancedHousingMode ? 'flex' : 'none';
      refreshFurnitureBar(renderer3d.advancedHousingMode ? 'Advanced Freeform Mode ON: Y-Lift, Scale 0.6x-1.8x, Dyes, Sky Moods & Parent Linking!' : 'Basic Grid Mode ON.');
    });
    bindBtn('furn-y-up-btn', function () { if (renderer3d.selectedFurnitureUid) { const r = world.adjustPlacedFurnitureElevation(renderer3d.selectedFurnitureUid, 0.20); if (r.ok) refreshFurnitureBar('Elevation Y = ' + r.y.toFixed(2) + 'm'); } });
    bindBtn('furn-y-down-btn', function () { if (renderer3d.selectedFurnitureUid) { const r = world.adjustPlacedFurnitureElevation(renderer3d.selectedFurnitureUid, -0.20); if (r.ok) refreshFurnitureBar('Elevation Y = ' + r.y.toFixed(2) + 'm'); } });
    bindBtn('furn-scale-up-btn', function () { if (renderer3d.selectedFurnitureUid) { const r = world.adjustPlacedFurnitureScale(renderer3d.selectedFurnitureUid, 0.10); if (r.ok) refreshFurnitureBar('Scale = ' + r.scale.toFixed(2) + 'x'); } });
    bindBtn('furn-scale-down-btn', function () { if (renderer3d.selectedFurnitureUid) { const r = world.adjustPlacedFurnitureScale(renderer3d.selectedFurnitureUid, -0.10); if (r.ok) refreshFurnitureBar('Scale = ' + r.scale.toFixed(2) + 'x'); } });
    bindBtn('furn-set-parent-btn', function () {
      if (renderer3d.selectedFurnitureUid) {
        lastSelectedParentCandidateUid = renderer3d.selectedFurnitureUid;
        refreshFurnitureBar('Parent Anchor set! Tap a child prop and click [Link Child].');
      }
    });
    bindBtn('furn-link-child-btn', function () {
      if (!renderer3d.selectedFurnitureUid || !lastSelectedParentCandidateUid) return;
      const r = world.toggleLinkFurnitureToParent(renderer3d.selectedFurnitureUid, lastSelectedParentCandidateUid);
      refreshFurnitureBar(r.ok ? (r.linked ? ('Linked to ' + r.parentLabel + '!') : 'Unlinked child prop.') : r.reason);
    });
    document.querySelectorAll('[data-furndye]').forEach(function (db) {
      db.addEventListener('click', function () {
        if (!renderer3d.selectedFurnitureUid) return;
        const r = world.setPlacedFurnitureDye(renderer3d.selectedFurnitureUid, db.dataset.furndye);
        if (r.ok) { sfx.play('EQUIP_GEAR'); refreshFurnitureBar('Applied Six Lands Dye: ' + r.label); }
      });
    });
    document.querySelectorAll('[data-skymood]').forEach(function (mb) {
      mb.addEventListener('click', function () {
        saveStore.profile.estateSkyMood = mb.dataset.skymood;
        saveStore.save();
        if (renderer3d.worldMgr && renderer3d.worldMgr.setEstateSkyMood) renderer3d.worldMgr.setEstateSkyMood(mb.dataset.skymood, renderer3d.scene);
        refreshFurnitureBar('Estate Sky Mood: ' + mb.dataset.skymood.replace(/_/g, ' '));
      });
    });
    bindBtn('furn-undo-btn', function () {
      const r = world.undoHousingStep();
      refreshFurnitureBar(r.ok ? ('Undid step (' + r.remainingUndos + ' left).') : r.reason);
    });
    bindBtn('furn-placed-list-btn', function () {
      const dr = document.getElementById('furn-retrieval-drawer');
      const show = dr.style.display !== 'flex';
      dr.style.display = show ? 'flex' : 'none';
      if (show) renderPlacedRetrievalList();
    });
    function renderPlacedRetrievalList() {
      const box = document.getElementById('furn-retrieval-list');
      const h = world.getLocalHero();
      const list = (saveStore.profile.placedFurnishings || []).filter((f) => f && !f.isPreviewGhost && (!f.zonePlaced || f.zonePlaced === world.zone));
      box.innerHTML = list.length === 0
        ? tagWrap('div', 'style="font-size:10px;color:#94a3b8;"', 'No placed props in this zone.')
        : list.map(function (f) {
            const d = h ? Math.round(Math.hypot(f.x - h.x, f.z - h.z)) : 0;
            return tagWrap('div', 'class="slot-row" style="padding:3px 6px;"',
              tagWrap('span', 'style="font-size:10px;"', escHtml(f.label) + ' (' + d + 'm, Y:' + (Number(f.y) || 0).toFixed(1) + 'm)') +
              tagWrap('div', 'style="display:flex;gap:4px;"',
                tagWrap('button', 'class="btn" data-selret="' + escHtml(f.uid) + '" style="padding:1px 6px;font-size:9.5px;"', 'Select') +
                tagWrap('button', 'class="btn" data-storeret="' + escHtml(f.uid) + '" style="padding:1px 6px;font-size:9.5px;"', 'Store'))
            );
          }).join('');
      box.querySelectorAll('[data-selret]').forEach(function (b) { b.addEventListener('click', function () { renderer3d.selectedFurnitureUid = b.dataset.selret; refreshFurnitureBar('Selected from Placed List.'); }); });
      box.querySelectorAll('[data-storeret]').forEach(function (b) { b.addEventListener('click', function () { world.storePlacedFurniture(b.dataset.storeret); renderPlacedRetrievalList(); refreshFurnitureBar(); }); });
    }
    bindBtn('furn-save-bp1-btn', function () { const r = saveStore.saveHousingBlueprint('EVERYDAY', world.zone); if (r.ok) pushFeedLine('Saved Everyday Layout Blueprint (' + r.count + ' props)!'); });
    bindBtn('furn-load-bp1-btn', function () { const r = saveStore.loadHousingBlueprint('EVERYDAY', world.zone); if (r.ok && renderer3d.worldMgr) renderer3d.worldMgr.setEstateSkyMood(r.skyMood, renderer3d.scene); pushFeedLine(r.ok ? 'Loaded Everyday Layout!' : r.reason); });
    bindBtn('furn-save-bp2-btn', function () { const r = saveStore.saveHousingBlueprint('FESTIVAL', world.zone); if (r.ok) pushFeedLine('Saved Festival Layout Blueprint (' + r.count + ' props)!'); });
    bindBtn('furn-load-bp2-btn', function () { const r = saveStore.loadHousingBlueprint('FESTIVAL', world.zone); if (r.ok && renderer3d.worldMgr) renderer3d.worldMgr.setEstateSkyMood(r.skyMood, renderer3d.scene); pushFeedLine(r.ok ? 'Loaded Festival Layout!' : r.reason); });

    bindBtn('furn-commission-preview-btn', function () {
      const ghost = (saveStore.profile.placedFurnishings || []).find((f) => f && f.isPreviewGhost);
      if (!ghost) return;
      const buyId = ghost.bundlePreviewSource || ghost.kind;
      const res = saveStore.purchaseEmporiumFurnishing(buyId, world.inCombat);
      if (res.ok) {
        (saveStore.profile.placedFurnishings || []).forEach(function (f) {
          if (f && f.isPreviewGhost) { f.isPreviewGhost = false; f.bundlePreviewSource = null; }
        });
        saveStore.save();
        sfx.play('LEVEL_UP');
        refreshFurnitureBar('Commissioned & Solidified ' + res.item.label + '!');
        triggerAutoCloudPushIfLinked('PREVIEW_PURCHASED');
      } else {
        pushFeedLine(res.reason);
        openTreasuryTab();
        openModal('emporium-modal');
      }
    });

    function openTreasuryTab() {
      document.querySelectorAll('[data-emptab]').forEach(function (b) { b.classList.toggle('primary', b.dataset.emptab === 'emp-pane-treasury'); });
      document.getElementById('emp-pane-catalog').style.display = 'none';
      document.getElementById('emp-pane-treasury').style.display = 'flex';
      syncSchmeckleReadouts();
    }

    function refreshEmporiumModal() {
      syncSchmeckleReadouts();
      const grid = document.getElementById('emp-catalog-grid');
      if (!grid) return;
      const sale = saveStore.getActiveSaleState();
      const ownedMap = saveStore.profile.ownedFurnishingCounts || {};
      const list = Engine.ARTISAN_EMPORIUM_CATALOG.filter(function (it) {
        if (empCategoryFilter === 'ALL') return true;
        if (empCategoryFilter === 'BUNDLES') return !!it.isBundle;
        if (empCategoryFilter === 'INTERACTIVE') return it.interactiveKind && it.interactiveKind !== 'NONE';
        if (empCategoryFilter === 'EARNABLE') return it.tier === 'EARNABLE';
        return it.seasonTag === empCategoryFilter;
      });
      grid.innerHTML = list.map(function (it) {
        const pr = Engine.computeEmporiumItemPrice(it.furnId, sale);
        const owned = ownedMap[it.furnId] || 0;
        let priceHtml = '';
        if (it.tier === 'EARNABLE') {
          priceHtml = (it.stampCost || 0) > 0
            ? tagWrap('span', 'style="color:#86efac;font-weight:900;"', it.stampCost + ' Guild Tally ( or Tally + 3 Iron/Wood )')
            : tagWrap('span', 'style="color:#86efac;font-weight:900;"', 'INCLUDED BASE PROP');
        } else if (pr.onSale) {
          priceHtml = tagWrap('span', 'style="text-decoration:line-through;color:#94a3b8;margin-right:5px;"', pr.base) +
            tagWrap('span', 'style="color:#fde047;font-weight:900;"', pr.finalPrice + ' Schmeckles (-' + pr.discountPct + '%!)');
        } else {
          priceHtml = tagWrap('span', 'style="color:#fef08a;font-weight:900;"', pr.finalPrice + ' Schmeckles');
        }
        return tagWrap('div', 'class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;border-color:' + (it.isBundle ? '#facc15' : 'rgba(148,163,184,0.28)') + ';"',
          tagWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;"',
            tagWrap('strong', 'style="color:' + (it.isBundle ? '#fde047' : '#f8fafc') + ';font-size:11px;"', (it.isBundle ? '[COMBO] ' : '') + escHtml(it.label)) +
            tagWrap('span', 'style="font-size:9.5px;color:#93c5fd;"', 'Owned: ' + owned)
          ) +
          tagWrap('div', 'style="font-size:10px;color:#cbd5e1;"', escHtml(it.desc)) +
          tagWrap('div', 'style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;margin-top:2px;"',
            tagWrap('div', 'style="font-size:10.5px;"', priceHtml) +
            tagWrap('div', 'style="display:flex;gap:4px;"',
              tagWrap('button', 'class="btn" data-empprev="' + escHtml(it.furnId) + '" style="padding:2px 6px;font-size:9.5px;"', '3D Preview') +
              tagWrap('button', 'class="btn primary" data-empbuy="' + escHtml(it.furnId) + '" style="padding:2px 7px;font-size:9.5px;"', owned > 0 && !it.isBundle ? 'Place / +1' : 'Commission') +
              (it.baseSchmeckles > 0 ? tagWrap('button', 'class="btn" data-empgift="' + escHtml(it.furnId) + '" style="padding:2px 6px;font-size:9.5px;"', 'Gift') : '')
            )
          )
        );
      }).join('');

      grid.querySelectorAll('[data-empprev]').forEach(function (b) {
        b.addEventListener('click', function () {
          if ((world.zone !== 'CAMP' && world.zone !== 'HOME') || world.inCombat) {
            pushFeedLine('Enter Courtyard or your 3D Charter Estate out of combat to preview props on the floor!');
            return;
          }
          world.clearPreviewGhostFurnishings();
          const r = world.spawnNewPlacedFurniture(b.dataset.empprev, true);
          if (r && r.ok) {
            document.getElementById('emporium-modal').classList.remove('active');
            renderer3d.decoratorMode = true;
            renderer3d.selectedFurnitureUid = r.prop.uid;
            refreshFurnitureBar('LIVE 3D GHOST PREVIEW: Drag/Rotate freely -- Click [Commission Preview] to keep!');
          }
        });
      });

      grid.querySelectorAll('[data-empbuy]').forEach(function (b) {
        b.addEventListener('click', function () {
          const fid = b.dataset.empbuy;
          const ownedCnt = (saveStore.profile.ownedFurnishingCounts && saveStore.profile.ownedFurnishingCounts[fid]) || 0;
          const placedCnt = (saveStore.profile.placedFurnishings || []).filter((f) => f && f.kind === fid && !f.isPreviewGhost).length;
          if (ownedCnt > placedCnt && (world.zone === 'CAMP' || world.zone === 'HOME') && !world.inCombat) {
            world.clearPreviewGhostFurnishings();
            const sp = world.spawnNewPlacedFurniture(fid, false);
            if (sp && sp.ok) {
              document.getElementById('emporium-modal').classList.remove('active');
              renderer3d.decoratorMode = true;
              renderer3d.selectedFurnitureUid = sp.prop.uid;
              sfx.play('EQUIP_GEAR');
              refreshFurnitureBar('Placed ' + sp.prop.label + '!');
              return;
            }
          }
          const res = saveStore.purchaseEmporiumFurnishing(fid, world.inCombat);
          if (res.ok) {
            sfx.play('LEVEL_UP');
            pushFeedLine('Commissioned ' + res.item.label + '!');
            if ((world.zone === 'CAMP' || world.zone === 'HOME') && !world.inCombat) {
              world.clearPreviewGhostFurnishings();
              const sp = world.spawnNewPlacedFurniture(fid, false);
              if (sp && sp.ok) {
                document.getElementById('emporium-modal').classList.remove('active');
                renderer3d.decoratorMode = true;
                renderer3d.selectedFurnitureUid = sp.prop.uid;
                refreshFurnitureBar('Placed ' + res.item.label + '!');
              }
            }
            triggerAutoCloudPushIfLinked('EMPORIUM_BUY');
            refreshEmporiumModal();
          } else if (res.needSchmeckles) {
            pushFeedLine(res.reason);
            openTreasuryTab();
          } else {
            /* Try Guild Tally + Bell-Iron + Silverwood Workshop fallback for structural earnables */
            const cr = saveStore.craftStructuralFurnishingWithTallies(fid);
            if (cr.ok) { sfx.play('LEVEL_UP'); pushFeedLine('Crafted ' + fid + ' using 1 Guild Tally + 3 Bell-Iron + 3 Silverwood!'); refreshEmporiumModal(); }
            else pushFeedLine(res.reason);
          }
        });
      });

      grid.querySelectorAll('[data-empgift]').forEach(function (b) {
        b.addEventListener('click', function () {
          const rec = (document.getElementById('emp-gift-recipient') || {}).value || 'Teammate';
          const res = saveStore.wrapFurnishingAsFriendGift(b.dataset.empgift, 'Gift from ' + (saveStore.profile.displayName || 'Friend'), rec);
          const box = document.getElementById('emp-wrapped-gift-box');
          if (res.ok) {
            sfx.play('HARVEST_CHIME');
            box.style.display = 'block'; box.value = res.giftCode; box.select();
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(res.giftCode).catch(function () {});
            pushFeedLine('Wrapped single-use GIFT code (Copied to clipboard)!');
            refreshEmporiumModal();
          } else { pushFeedLine(res.reason); openTreasuryTab(); }
        });
      });
    }

    document.querySelectorAll('[data-emptab]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-emptab]').forEach(function (x) { x.classList.toggle('primary', x === b); });
        document.getElementById('emp-pane-catalog').style.display = b.dataset.emptab === 'emp-pane-catalog' ? 'flex' : 'none';
        document.getElementById('emp-pane-treasury').style.display = b.dataset.emptab === 'emp-pane-treasury' ? 'flex' : 'none';
      });
    });
    document.querySelectorAll('[data-empcat]').forEach(function (b) {
      b.addEventListener('click', function () {
        empCategoryFilter = b.dataset.empcat;
        document.querySelectorAll('[data-empcat]').forEach(function (x) { x.classList.toggle('primary', x === b); });
        refreshEmporiumModal();
      });
    });

    ['emporium-open-btn', 'drawer-emporium-btn', 'furn-open-emporium-btn', 'estate-open-emporium-btn'].forEach(function (id) {
      bindBtn(id, function () { document.getElementById('hud-menu-drawer').classList.remove('open'); openModal('emporium-modal'); });
    });

    /* PayPal.Me Immersive 3-Step Charter Treasury Checkout */
    let selectedPackUsd = 5, selectedPackSchmeckles = 500;
    function syncTreasuryNotePreview() {
      const isGift = !!(document.getElementById('treasury-is-gift-chk') || {}).checked;
      const friendNm = (document.getElementById('treasury-gift-friend-name') || {}).value || '';
      const sender = saveStore.profile.displayName || 'Hero';
      const rTag = saveStore.profile.rescueTag || 'WOLF-1000';
      const note = isGift && friendNm.trim()
        ? ('LFG Charter Gift from ' + sender + ' FOR ' + friendNm.trim() + ' -- ' + selectedPackSchmeckles + ' Schmeckles ($' + selectedPackUsd + ')')
        : ('LFG Charter Support -- ' + sender + ' (Tag: ' + rTag + ') -- ' + selectedPackSchmeckles + ' Schmeckles ($' + selectedPackUsd + ')');
      const nb = document.getElementById('treasury-auto-note-box');
      if (nb) nb.value = note;
      const pb = document.getElementById('treasury-open-paypal-btn');
      if (pb) pb.textContent = 'Open Charter Treasury ($' + selectedPackUsd + ' -> ' + selectedPackSchmeckles + ' Schmeckles)';
    }
    document.querySelectorAll('[data-schmecklepack]').forEach(function (b) {
      b.addEventListener('click', function () {
        selectedPackUsd = Number(b.dataset.usd || 5);
        selectedPackSchmeckles = Number(b.dataset.schmeckles || 500);
        document.querySelectorAll('[data-schmecklepack]').forEach(function (x) { x.classList.toggle('primary', x === b); });
        syncTreasuryNotePreview();
        const nb = document.getElementById('treasury-auto-note-box');
        if (nb && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(nb.value).catch(function () {});
      });
    });
    document.getElementById('treasury-is-gift-chk').addEventListener('change', syncTreasuryNotePreview);
    document.getElementById('treasury-gift-friend-name').addEventListener('input', syncTreasuryNotePreview);

    bindBtn('treasury-open-paypal-btn', function () {
      syncTreasuryNotePreview();
      const nb = document.getElementById('treasury-auto-note-box');
      if (nb && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(nb.value).catch(function () {});
      const base = (Engine.CHARTER_TREASURY_CONFIG && Engine.CHARTER_TREASURY_CONFIG.paypalMeBaseUrl) || 'https://www.paypal.me/JakeMoran300';
      window.open(base + '/' + selectedPackUsd, '_blank', 'noopener,noreferrer');
      pushFeedLine('Copied Charter Note! Paste note & pick [Friends and Family] in PayPal, then unseal your WRIT below.');
    });

    bindBtn('treasury-redeem-writ-btn', function () {
      const inp = document.getElementById('treasury-writ-input');
      const msg = document.getElementById('treasury-writ-msg');
      if (!inp || !inp.value.trim()) return;
      const code = inp.value.trim();
      if (code.indexOf('SALE.') === 0) {
        const sr = saveStore.applyCustomSaleCode(code);
        msg.textContent = sr.ok ? ('Activated Flash Sale: ' + sr.sale.bannerTitle) : sr.reason;
        msg.style.color = sr.ok ? '#4ade80' : '#f87171';
        if (sr.ok) { inp.value = ''; sfx.play('LEVEL_UP'); refreshEmporiumModal(); }
        return;
      }
      const res = saveStore.redeemCharterOrGiftWrit(code);
      if (res.ok) {
        sfx.play('LEVEL_UP');
        inp.value = '';
        msg.textContent = 'UNSEALED: +' + res.schmecklesAdded + ' Schmeckles & ' + res.furnishingsAdded.length + ' Prop(s)! ' + (res.note || '');
        msg.style.color = '#4ade80';
        triggerAutoCloudPushIfLinked('WRIT_REDEEMED');
        refreshEmporiumModal();
      } else {
        msg.textContent = res.reason;
        msg.style.color = '#f87171';
      }
    });

    /* --- Regional Charter 3-Wing Estates & Guest Ledger --- */
    function refreshEstateModal() {
      const listEl = document.getElementById('estate-charter-list');
      const stEl = document.getElementById('estate-writ-status');
      const est = saveStore.profile.estates || { sovereignCharterWritAvailable: true, unlockedEstates: {} };
      const primDef = est.primarySeatEstateId && Engine.WORLD_ATLAS_V070.charterEstates[est.primarySeatEstateId];
      if (stEl) {
        stEl.textContent = 'Sovereign Charter Writ: ' + (est.sovereignCharterWritAvailable ? '1 FREE UNLOCK AVAILABLE' : 'Used') +
          (primDef ? (' | Active Primary Home Boon: ' + primDef.boonName) : '');
      }
      listEl.innerHTML = Object.values(Engine.WORLD_ATLAS_V070.charterEstates).map(function (ed) {
        const unl = est.unlockedEstates && est.unlockedEstates[ed.estateId];
        const isPrim = est.primarySeatEstateId === ed.estateId;
        const wingsCnt = unl && Array.isArray(unl.unlockedWings) ? unl.unlockedWings.length : 0;
        const btns = unl
          ? (tagWrap('button', 'class="btn primary" data-enterest="' + escHtml(ed.estateId) + '" data-reg="' + escHtml(ed.regionId) + '"', 'Enter 3D Estate (' + wingsCnt + '/3 Wings)') +
             (!isPrim ? tagWrap('button', 'class="btn" data-setprim="' + escHtml(ed.estateId) + '"', 'Set Primary Home') : tagWrap('span', 'class="pill" style="color:#4ade80;"', 'Primary Home & Vault')) +
             (wingsCnt < 3 ? tagWrap('button', 'class="btn" data-expwing="' + escHtml(ed.estateId) + '"', 'Expand Next Wing (1500g+)') : ''))
          : tagWrap('button', 'class="btn primary" data-unlockest="' + escHtml(ed.estateId) + '"', est.sovereignCharterWritAvailable ? 'Claim Free (+100 Schmeckles!)' : 'Unlock Estate');
        return tagWrap('div', 'class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;"',
          tagWrap('div', 'style="display:flex;justify-content:space-between;"',
            tagWrap('strong', 'style="color:#fde047;"', escHtml(ed.name)) +
            tagWrap('span', 'style="font-size:10px;color:#86efac;"', escHtml(ed.boonName))
          ) +
          tagWrap('div', 'style="display:flex;gap:5px;flex-wrap:wrap;"', btns)
        );
      }).join('');

      listEl.querySelectorAll('[data-unlockest]').forEach(function (b) {
        b.addEventListener('click', function () {
          const r = saveStore.unlockRegionalEstateOutOfCombat(b.dataset.unlockest, true, world.inCombat);
          if (r.ok) { sfx.play('LEVEL_UP'); pushFeedLine('Unlocked Charter Estate!' + (r.housewarmingGranted ? ' +100 Housewarming Schmeckles!' : '')); refreshEstateModal(); }
          else pushFeedLine(r.reason);
        });
      });
      listEl.querySelectorAll('[data-setprim]').forEach(function (b) {
        b.addEventListener('click', function () {
          const r = saveStore.setPrimaryEstateSeat(b.dataset.setprim);
          if (r.ok) { pushFeedLine('Primary Home & Relic Armory Vault moved!'); refreshEstateModal(); }
          else pushFeedLine(r.reason);
        });
      });
      listEl.querySelectorAll('[data-expwing]').forEach(function (b) {
        b.addEventListener('click', function () {
          const r = saveStore.expandCharterEstateWingWithGold(b.dataset.expwing);
          if (r.ok) { sfx.play('LEVEL_UP'); pushFeedLine('Expanded ' + r.wingUnlocked.replace(/_/g, ' ') + '!'); refreshEstateModal(); }
          else pushFeedLine(r.reason);
        });
      });
      listEl.querySelectorAll('[data-enterest]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (world.inCombat) return;
          document.getElementById('estate-modal').classList.remove('active');
          if (renderer3d.worldMgr) renderer3d.worldMgr.estateThemeRegionId = b.dataset.reg || 'REG_01_ASHENHOLD_BASIN';
          world.zone = 'HOME';
          world.currentInstanceId = b.dataset.enterest;
          world.enemies = [];
          const h = world.getLocalHero();
          if (h) { h.x = 0; h.z = 7.2; h.prevX = 0; h.prevZ = 7.2; }
          renderer3d.rebuildZoneGeometry('HOME');
          pushFeedLine('Entered 3D Regional Charter Estate -- Your 3 Off-Class Heroes, Mount & Relic Armory Chest await!');
        });
      });
    }

    function openGuestLedgerModal() {
      const box = document.getElementById('guest-ledger-list');
      box.innerHTML = (saveStore.profile.guestLedgerEntries || []).slice().reverse().map(function (en) {
        return tagWrap('div', 'class="slot-row"', tagWrap('strong', 'style="color:#fde047;"', escHtml(en.author) + ': ') + tagWrap('span', 'style="flex:1;margin-left:6px;"', escHtml(en.note)));
      }).join('');
      document.getElementById('estate-commend-count').textContent = 'Estate Prestige Commendations: ' + (saveStore.profile.estateCommendations || 1);
      openModal('guest-ledger-modal');
    }
    bindBtn('guest-ledger-sign-btn', function () {
      const inp = document.getElementById('guest-ledger-input');
      if (!inp || !inp.value.trim()) return;
      if (saveStore.signEstateGuestLedger(saveStore.profile.displayName, inp.value).ok) { inp.value = ''; openGuestLedgerModal(); }
    });
    bindBtn('estate-commend-btn', function () {
      const r = saveStore.commendEstatePrestige(roomClient.roomCode || saveStore.profile.rescueTag);
      if (r.ok) { sfx.play('LEVEL_UP'); openGuestLedgerModal(); } else pushFeedLine(r.reason);
    });

    /* --- Skills, Two-Choice Morphs, Attributes, Milestones & Lv.50 Astral Constellations --- */
    function refreshSkillsModal() {
      const cid = saveStore.profile.activeClassId;
      const cp = saveStore.getClassProgress(cid);
      const cls = CLASS_MAP.get(cid);
      document.getElementById('ab-sp-readout').textContent = cp.unspentSkillPoints + ' Skill Pts | ' + cp.unspentAttributePoints + ' Attr Pts';

      const attrBox = document.getElementById('ab-attributes-bar');
      attrBox.innerHTML = tagWrap('strong', 'style="color:#fde047;"', 'Attributes (' + cp.unspentAttributePoints + ' unspent): ') +
        ['health', 'magicka', 'stamina'].map(function (ak) {
          return tagWrap('span', 'style="margin-left:6px;"', ak.toUpperCase() + ': ' + (cp.attributes[ak] || 0) + ' ') +
            (cp.unspentAttributePoints > 0 ? tagWrap('button', 'class="btn primary" data-addattr="' + ak + '" style="padding:1px 6px;"', '+1') : '');
        }).join('');
      attrBox.querySelectorAll('[data-addattr]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (saveStore.allocateAttribute(cid, b.dataset.addattr, 1, world.inCombat)) { world.rebuildLocalStatsAfterLoot(true); refreshSkillsModal(); }
        });
      });

      const msBox = document.getElementById('ab-milestones-list');
      const msArr = (Engine.MILESTONE_LEVELS || [5, 15, 25, 35, 50]).map((lv) => Engine.LEVEL_MILESTONES[lv]).filter(Boolean);
      msBox.innerHTML = msArr.filter((m) => cp.level >= m.level && !(cp.claimedMilestones && cp.claimedMilestones[m.level])).map(function (m) {
        return tagWrap('div', 'class="slot-row" style="border-color:#facc15;"',
          tagWrap('strong', 'style="color:#fde047;"', 'Lv.' + m.level + ' Milestone Ready!') +
          tagWrap('div', 'style="display:flex;gap:5px;"', m.choices.map(function (ch) {
            return tagWrap('button', 'class="btn primary" data-claimms="' + m.level + '" data-chid="' + ch.id + '"', escHtml(ch.label));
          }).join('')));
      }).join('');
      msBox.querySelectorAll('[data-claimms]').forEach(function (b) {
        b.addEventListener('click', function () {
          saveStore.claimLevelMilestone(cid, Number(b.dataset.claimms), b.dataset.chid);
          world.rebuildLocalStatsAfterLoot(true);
          sfx.play('LEVEL_UP');
          refreshSkillsModal();
        });
      });

      const acBox = document.getElementById('astral-constellation-box');
      if (cp.level >= 50) {
        acBox.style.display = 'flex';
        const ac = saveStore.profile.astralConstellations || { rank: 0, stars: { bastion: 0, sanctuary: 0, tempest: 0 } };
        acBox.innerHTML = tagWrap('strong', 'style="color:#e9d5ff;"', 'Lv.50 Astral Rank ' + (ac.rank || 0) + ': ') +
          ['bastion', 'sanctuary', 'tempest'].map(function (sk) {
            return tagWrap('button', 'class="btn" data-addstar="' + sk + '"', sk.toUpperCase() + ' (' + (ac.stars[sk] || 0) + '/30) +1');
          }).join(' ') +
          (cp.unspentSkillPoints > 0 ? tagWrap('button', 'class="btn primary" id="conv-sp-star-btn"', 'Convert 1 Surplus SP -> +1 Astral Rank') : '');
        acBox.querySelectorAll('[data-addstar]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (saveStore.allocateAstralStar(b.dataset.addstar, 1, world.inCombat).ok) { world.rebuildLocalStatsAfterLoot(true); refreshSkillsModal(); }
          });
        });
        bindBtn('conv-sp-star-btn', function () {
          const r = saveStore.convertSurplusSkillPointToAstralStar(cid);
          if (r.ok) { sfx.play('LEVEL_UP'); refreshSkillsModal(); } else pushFeedLine(r.reason);
        });
      } else acBox.style.display = 'none';

      const hero = world.getLocalHero();
      const actBar = hero ? hero.activeBar : 1;
      const barArr = hero ? world.getBarSkillIds(hero, actBar) : (cp.bar1Skills || [null, null, null, null, null]);
      document.getElementById('ab-bar-slots-box').innerHTML = tagWrap('strong', 'style="color:#fde047;"', 'Active Bar ' + actBar + ' Slots: ') +
        barArr.map(function (sid, idx) {
          const sk = sid && SKILL_MAP.get(sid);
          return tagWrap('span', 'class="pill"', '[' + (idx === 4 ? 'ULT' : (idx + 1)) + '] ' + escHtml(sk ? sk.displayName : 'Empty'));
        }).join(' ');

      const eqWpnId = saveStore.profile.equippedWeapons[cid].weaponId;
      const wSkills = (WEAPON_MAP.get(eqWpnId) && WEAPON_MAP.get(eqWpnId).weaponBarSkills) || [];
      const allIds = cls.classBarSkills.concat(wSkills);
      const listBox = document.getElementById('ab-skill-list');
      listBox.innerHTML = allIds.map(function (sid) {
        const baseSk = SKILL_MAP.get(sid);
        if (!baseSk) return '';
        const eff = Engine.resolveEffectiveSkill(sid, cp);
        const unlocked = !!cp.unlockedSkills[sid];
        const rank = cp.abilityRanks[sid] || 1;
        const chosenMorph = cp.selectedMorphs && cp.selectedMorphs[sid];
        let actHtml = '';
        if (!unlocked) {
          actHtml = tagWrap('button', 'class="btn primary" data-unlocksk="' + sid + '"', 'Unlock (1 SP)');
        } else {
          const slotBtns = baseSk.isUltimate
            ? tagWrap('button', 'class="btn" data-slotsk="' + sid + '" data-idx="4"', 'Slot ULT')
            : [0, 1, 2, 3].map((i) => tagWrap('button', 'class="btn" data-slotsk="' + sid + '" data-idx="' + i + '" style="padding:2px 5px;font-size:9.5px;"', 'S' + (i + 1))).join(' ');
          const morphBtns = (rank >= 4 && !chosenMorph && baseSk.morphs)
            ? Object.keys(baseSk.morphs).map((mk) => tagWrap('button', 'class="btn primary" data-morphsk="' + sid + '" data-mk="' + mk + '" style="font-size:9.5px;"', 'Morph: ' + escHtml(baseSk.morphs[mk].displayName))).join(' ')
            : '';
          actHtml = slotBtns + ' ' + morphBtns;
        }
        return tagWrap('div', 'class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;"',
          tagWrap('div', 'style="display:flex;justify-content:space-between;"',
            tagWrap('strong', 'style="color:' + (baseSk.isUltimate ? '#e9d5ff' : '#fde047') + ';"', escHtml(eff.displayName)) +
            tagWrap('span', 'style="font-size:10px;color:#86efac;"', unlocked ? ('Rank ' + rank + '/4') : 'Locked')
          ) +
          tagWrap('div', 'style="font-size:10px;color:#cbd5e1;"', escHtml(eff.desc || '')) +
          tagWrap('div', 'style="display:flex;gap:4px;flex-wrap:wrap;"', actHtml)
        );
      }).join('');

      listBox.querySelectorAll('[data-unlocksk]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (saveStore.unlockSkillOutOfCombat(cid, b.dataset.unlocksk, world.inCombat).ok) { world.rebuildPartyFromProfile(); sfx.play('LEVEL_UP'); refreshSkillsModal(); }
        });
      });
      listBox.querySelectorAll('[data-slotsk]').forEach(function (b) {
        b.addEventListener('click', function () {
          saveStore.assignBarSlotOutOfCombat(cid, actBar, Number(b.dataset.idx), b.dataset.slotsk, world.inCombat);
          world.rebuildPartyFromProfile();
          refreshSkillsModal();
        });
      });
      listBox.querySelectorAll('[data-morphsk]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (saveStore.chooseSkillMorphOutOfCombat(cid, b.dataset.morphsk, b.dataset.mk, world.inCombat).ok) { world.rebuildPartyFromProfile(); sfx.play('LEVEL_UP'); refreshSkillsModal(); }
        });
      });
    }

    bindBtn('shrine-respec-btn', function () {
      const r = saveStore.respecClassFree(saveStore.profile.activeClassId, world.inCombat);
      if (r.ok) { world.rebuildPartyFromProfile(); sfx.play('HARVEST_CHIME'); pushFeedLine('Free Sanctuary Shrine Respec complete!'); refreshSkillsModal(); }
    });

    /* --- Co-Op Room, Bestiary, Settings & World Atlas Map --- */
    function refreshLobbyModal() {
      const box = document.getElementById('lobby-slots-list');
      box.innerHTML = Object.entries(roomClient.slots || {}).map(function (kv) {
        return tagWrap('div', 'class="slot-row"', tagWrap('strong', '', escHtml(kv[0])) + tagWrap('span', 'style="color:#86efac;"', escHtml(kv[1])));
      }).join('');
    }
    bindBtn('create-room-btn', function () { roomClient.createRoom((document.getElementById('relay-url-input') || {}).value, saveStore.profile.displayName); refreshLobbyModal(); });
    bindBtn('join-room-btn', function () { roomClient.joinRoom((document.getElementById('relay-url-input') || {}).value, (document.getElementById('join-code-input') || {}).value, saveStore.profile.displayName); refreshLobbyModal(); });
    bindBtn('pg-host-room-btn', function () { roomClient.createRoom('ws://localhost:8787', saveStore.profile.displayName); });
    bindBtn('pg-join-room-btn', function () { roomClient.joinRoom('ws://localhost:8787', (document.getElementById('pg-join-code') || {}).value, saveStore.profile.displayName); });
    bindBtn('lobby-chat-send-btn', function () {
      const inp = document.getElementById('lobby-chat-input');
      if (inp && inp.value.trim()) {
        roomClient.sendChatMessage(inp.value.trim());
        inp.value = '';
      }
    });

    function refreshBestiaryModal() {
      const box = document.getElementById('bestiary-codex-list');
      const kills = saveStore.profile.bestiaryKills || {};
      box.innerHTML = Object.entries(Engine.DATA_RULES.dungeon.enemies).map(function (kv) {
        const k = kills[kv[0]] || 0;
        return tagWrap('div', 'class="slot-row" style="flex-direction:column;align-items:flex-start;gap:3px;"',
          tagWrap('strong', 'style="color:#fde047;"', escHtml(kv[1].name)) +
          tagWrap('div', 'style="font-size:10px;color:' + (k >= 5 ? '#4ade80' : '#cbd5e1') + ';"', 'Defeated: ' + k + '/5 ' + (k >= 5 ? '(+3% Mastery Active!)' : '')));
      }).join('');
    }

    function refreshAtlasMapPanel() {
      const pill = document.getElementById('atlas-you-are-here-pill');
      const curReg = Engine.WORLD_ATLAS_V070.regions[world.currentRegionId] || Engine.WORLD_ATLAS_V070.regions.REG_01_ASHENHOLD_BASIN;
      if (pill) pill.textContent = 'You Are Here: ' + curReg.name + ' (' + world.zone + ')';
      const vetSel = document.getElementById('veteran-tier-select');
      if (vetSel) vetSel.value = String(saveStore.profile.veteranTier || 0);
      const grid = document.getElementById('atlas-region-detail');
      grid.innerHTML = Object.values(Engine.WORLD_ATLAS_V070.regions).map(function (rg) {
        return tagWrap('div', 'class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;"',
          tagWrap('strong', 'style="color:#fde047;"', escHtml(rg.name) + ' (' + rg.levelBand[0] + '-' + rg.levelBand[1] + ')') +
          tagWrap('div', 'style="font-size:10px;color:#cbd5e1;"', 'Hub: ' + escHtml(rg.cityName) + ' | Meal: ' + escHtml(rg.tavernMeal.name)) +
          tagWrap('button', 'class="btn primary" data-travelreg="' + rg.regionId + '" data-city="' + rg.cityId + '"', 'Travel & Set Forge City'));
      }).join('');
      grid.querySelectorAll('[data-travelreg]').forEach(function (b) {
        b.addEventListener('click', function () {
          world.currentRegionId = b.dataset.travelreg;
          saveStore.profile.activeCityId = b.dataset.city;
          if (saveStore.profile.estates && saveStore.profile.estates.discoveredRegions) saveStore.profile.estates.discoveredRegions[b.dataset.travelreg] = true;
          saveStore.save();
          world.enterCamp();
          document.getElementById('settings-modal').classList.remove('active');
          pushFeedLine('Traveled to ' + b.dataset.travelreg.replace(/_/g, ' ') + '!');
        });
      });
    }
    const vetSelEl = document.getElementById('veteran-tier-select');
    if (vetSelEl) {
      vetSelEl.addEventListener('change', function () {
        saveStore.profile.veteranTier = Number(vetSelEl.value) || 0;
        saveStore.save();
        pushFeedLine('Dungeon Veteran Oath-Seal set to +' + saveStore.profile.veteranTier + '!');
      });
    }

    document.querySelectorAll('[data-settab]').forEach(function (b) {
      b.addEventListener('click', function () {
        document.querySelectorAll('[data-settab]').forEach(function (x) { x.classList.toggle('primary', x === b); });
        ['set-pane-map', 'set-pane-controls', 'set-pane-av', 'set-pane-cloud', 'set-pane-feedback', 'set-pane-credits'].forEach(function (pid) {
          const p = document.getElementById(pid);
          if (p) p.style.display = pid === b.dataset.settab ? 'flex' : 'none';
        });
      });
    });

    /* Status Emblem Legend */
    const legBox = document.getElementById('modal-legend-list');
    if (legBox && Engine.STATUS_EMBLEM_LEGEND) {
      legBox.innerHTML = Engine.STATUS_EMBLEM_LEGEND.map(function (em) {
        return tagWrap('div', 'class="slot-row"', tagWrap('strong', 'style="color:' + escHtml(em.color) + ';"', escHtml(em.short) + ' -- ' + escHtml(em.name)) + tagWrap('span', 'style="font-size:9.5px;color:#cbd5e1;"', escHtml(em.rule)));
      }).join('');
    }

    /* Audio, Seasonal Decor, OOC Fade & Manual Save Export/Import */
    bindBtn('epic-synth-toggle-btn', function () {
      const cur = saveStore.profile.settings.epicLevelUpSfx !== false;
      saveStore.profile.settings.epicLevelUpSfx = !cur;
      saveStore.save();
      document.getElementById('epic-synth-toggle-btn').textContent = !cur ? 'FIRST-BELL RESONANCE' : 'CLASSIC CHIME';
      sfx.play('LEVEL_UP');
    });
    bindBtn('audio-filter-toggle-btn', function () {
      const cur = saveStore.profile.settings.seasonalAudioFilterMode || 'AUTO';
      const nxt = cur === 'AUTO' ? 'STANDARD' : 'AUTO';
      saveStore.profile.settings.seasonalAudioFilterMode = nxt;
      saveStore.save();
      sfx.syncSeasonalDspBus();
      document.getElementById('audio-filter-toggle-btn').textContent = nxt === 'AUTO' ? 'AUTO SEASONAL DSP' : 'STANDARD DRY';
      sfx.play('HARVEST_CHIME');
    });
    const seasSel = document.getElementById('seasonal-theme-select');
    if (seasSel) {
      seasSel.addEventListener('change', function () {
        saveStore.profile.settings.seasonalThemeMode = seasSel.value;
        saveStore.save();
        if (renderer3d.worldMgr) renderer3d.worldMgr.setSeasonalThemeOverride(seasSel.value);
        renderer3d.rebuildZoneGeometry(world.zone);
        sfx.syncSeasonalDspBus();
      });
    }
    bindBtn('ooc-fade-toggle-btn', function () {
      saveStore.profile.settings.oocHudAutoFade = !(saveStore.profile.settings.oocHudAutoFade !== false);
      saveStore.save();
      document.getElementById('ooc-fade-toggle-btn').textContent = saveStore.profile.settings.oocHudAutoFade !== false ? 'ON (30% OOC)' : 'OFF';
    });
    bindBtn('enemy-hp-mode-btn', function () {
      const modes = ['BAR', 'BAR_AND_NUMBERS', 'NUMBERS_ONLY'];
      const cur = saveStore.profile.settings.enemyHpDisplay || 'BAR';
      const nxt = modes[(modes.indexOf(cur) + 1) % modes.length];
      saveStore.profile.settings.enemyHpDisplay = nxt;
      saveStore.save();
      document.getElementById('enemy-hp-mode-btn').textContent = nxt;
    });

    bindBtn('export-save-btn', function () {
      world.captureLiveWorldCheckpoint(true, renderer3d.camYaw);
      compressSaveCodeLfg2z(saveStore).then(function (code) {
        const box = document.getElementById('save-code-box');
        box.value = code;
        box.select();
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(code).catch(function () {});
        document.getElementById('save-status-msg').textContent = 'Exported compressed LFG2Z save (' + code.length + ' chars) & copied!';
      });
    });
    bindBtn('import-save-btn', function () {
      const box = document.getElementById('save-code-box');
      importAnySaveCodeAsync(saveStore, box.value).then(function () {
        world.rebuildPartyFromProfile();
        world.restoreLiveWorldFromSave();
        document.getElementById('save-status-msg').textContent = 'Restored save cleanly!';
        syncSchmeckleReadouts();
      }).catch(function (err) {
        document.getElementById('save-status-msg').textContent = err.message || 'Invalid save code.';
      });
    });
    bindBtn('reset-save-btn', function () {
      saveStore.reset();
      world.rebuildPartyFromProfile();
      world.enterCamp();
      pushFeedLine('Reset profile to fresh Lv.1 Initiate!');
    });

    /* ======================================================================
     * GOOGLE DRIVE FEEDBACK + RESCUE-TAG / 4-DIGIT PIN LFG2Z CROSS-SAVE
     * ====================================================================== */
    let activeInputDevice = 'TOUCH';
    function getCloudVaultUrl() {
      return (saveStore.profile.cloudSync && saveStore.profile.cloudSync.webAppUrl) || Engine.CLOUD_VAULT_DEFAULT_URL;
    }

    bindBtn('fb-submit-btn', function () {
      const liked = (document.getElementById('fb-liked-box') || {}).value || '';
      const disliked = (document.getElementById('fb-disliked-box') || {}).value || '';
      const suggest = (document.getElementById('fb-suggest-box') || {}).value || '';
      const msgEl = document.getElementById('fb-status-msg');
      if (!liked.trim() && !disliked.trim() && !suggest.trim()) {
        msgEl.textContent = 'Write at least one note before submitting.';
        return;
      }
      const cp = saveStore.getClassProgress(saveStore.profile.activeClassId);
      msgEl.textContent = 'Sending feedback to Google Drive Vault...';
      fetch(getCloudVaultUrl(), {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        redirect: 'follow',
        body: JSON.stringify({
          action: 'SUBMIT_FEEDBACK',
          heroName: saveStore.profile.displayName || 'Hero',
          rescueTag: saveStore.profile.rescueTag || 'WOLF-1000',
          classAndLevel: CLASS_MAP.get(saveStore.profile.activeClassId).displayName + ' (Lv.' + cp.level + ')',
          inputDevice: activeInputDevice,
          liked: liked.trim(),
          disliked: disliked.trim(),
          suggestions: suggest.trim()
        })
      }).then((r) => r.json()).then(function (d) {
        if (d && d.ok) {
          msgEl.textContent = 'Feedback logged to Google Drive & Gmail reminder sent! Thank you!';
          msgEl.style.color = '#4ade80';
          ['fb-liked-box', 'fb-disliked-box', 'fb-suggest-box'].forEach(function (id) { document.getElementById(id).value = ''; });
        } else msgEl.textContent = (d && d.reason) || 'Unable to log feedback.';
      }).catch(function () { msgEl.textContent = 'Offline -- try again when connected.'; });
    });

    function pushCloudSaveNow(pinPlain, silent) {
      const cs = saveStore.profile.cloudSync || {};
      const digest = (pinPlain && String(pinPlain).trim().length >= 4)
        ? saveStore.hashPersonalSyncPin(pinPlain)
        : (cs.pinDigest || '');
      if (!digest) {
        if (!silent) pushFeedLine('Enter a 4-Digit Personal Sync PIN first to link Phone <-> PC Cross-Save!');
        return;
      }
      saveStore.profile.cloudSync.pinDigest = digest;
      world.captureLiveWorldCheckpoint(true, renderer3d.camYaw);
      const cp = saveStore.getClassProgress(saveStore.profile.activeClassId);
      const h = world.getLocalHero();
      const msgEl = document.getElementById('cloud-sync-status-msg');
      if (msgEl && !silent) msgEl.textContent = 'Compressing (LFG2Z) & syncing to Google Drive...';
      compressSaveCodeLfg2z(saveStore).then(function (lfg2zCode) {
        return fetch(getCloudVaultUrl(), {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          redirect: 'follow',
          body: JSON.stringify({
            action: 'PUSH_CLOUD_SAVE',
            rescueTag: saveStore.profile.rescueTag,
            pinDigest: digest,
            heroName: saveStore.profile.displayName || 'Jake',
            classAndLevel: CLASS_MAP.get(saveStore.profile.activeClassId).displayName + ' Lv.' + cp.level,
            zoneAndCoords: world.zone + ' (' + Math.round(h ? h.x : 0) + ',' + Math.round(h ? h.z : 5) + ')',
            schmeckles: saveStore.profile.schmeckles || 0,
            savedAtMs: Date.now(),
            lfg2Code: lfg2zCode
          })
        });
      }).then((r) => r.json()).then(function (d) {
        if (d && d.ok) {
          saveStore.profile.cloudSync.lastSyncedAtMs = Date.now();
          saveStore.save();
          if (msgEl) { msgEl.textContent = 'Synced (' + saveStore.profile.rescueTag + ') -- Ready on Phone & PC!'; msgEl.style.color = '#4ade80'; }
          if (!silent) pushFeedLine('[CLOUD SYNCED] Exact position, Unlimited Bag, House Vault & Schmeckles saved!');
        } else if (msgEl && !silent) { msgEl.textContent = (d && d.reason) || 'Sync rejected.'; msgEl.style.color = '#f87171'; }
      }).catch(function () {});
    }

    function pullCloudSaveNow(tagInput, pinPlain, autoBoot) {
      const targetTag = String(tagInput || saveStore.profile.rescueTag || '').trim().toUpperCase();
      let digest = (saveStore.profile.cloudSync && saveStore.profile.cloudSync.pinDigest) || '';
      if (pinPlain && String(pinPlain).trim().length >= 4) {
        digest = Engine.sha256HexAscii('LFG_CLOUD_PIN_v1:' + targetTag + ':' + String(pinPlain).trim()).slice(0, 24);
      }
      if (!targetTag || !digest) return;
      const msgEl = document.getElementById('cloud-sync-status-msg');
      if (msgEl && !autoBoot) msgEl.textContent = 'Pulling Cross-Save for ' + targetTag + '...';
      const url = getCloudVaultUrl() + '?action=PULL_CLOUD_SAVE&rescueTag=' + encodeURIComponent(targetTag) + '&pinDigest=' + encodeURIComponent(digest);
      fetch(url, { method: 'GET', redirect: 'follow' }).then((r) => r.json()).then(function (d) {
        if (d && d.ok && d.lfg2Code) {
          const localMs = (saveStore.profile.liveWorldState && saveStore.profile.liveWorldState.savedAtMs) || 0;
          if (autoBoot && d.savedAtMs <= localMs + 1500) return;
          importAnySaveCodeAsync(saveStore, d.lfg2Code).then(function () {
            saveStore.profile.cloudSync.pinDigest = digest;
            saveStore.save();
            world.rebuildPartyFromProfile();
            world.restoreLiveWorldFromSave();
            renderer3d.rebuildZoneGeometry(world.zone);
            refreshPregameMenu();
            syncSchmeckleReadouts();
            if (msgEl) { msgEl.textContent = 'Restored latest Cloud Save for ' + targetTag + '!'; msgEl.style.color = '#4ade80'; }
            pushFeedLine('[CROSS-SAVE RESTORED] Resumed exact Phone/PC position for ' + targetTag + '!');
            /* BUG-58-09 FIX: Re-lock immediately if Jake had set RESET in Google Sheets! */
            if (d.pinWasReset) pushCloudSaveNow(null, true);
          });
        } else if (msgEl && !autoBoot) {
          msgEl.textContent = (d && d.reason) || 'No cloud save yet for ' + targetTag + ' -- click Push first!';
          msgEl.style.color = '#fbbf24';
        }
      }).catch(function () {});
    }

    function triggerAutoCloudPushIfLinked() {
      const cs = saveStore.profile.cloudSync;
      if (cs && cs.autoSyncEnabled !== false && cs.pinDigest) pushCloudSaveNow(null, true);
    }
    window.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') triggerAutoCloudPushIfLinked();
    });
    setTimeout(function () {
      if (saveStore.profile.cloudSync && saveStore.profile.cloudSync.pinDigest) pullCloudSaveNow(saveStore.profile.rescueTag, null, true);
    }, 850);

    bindBtn('cloud-push-btn', function () {
      const t = (document.getElementById('cloud-tag-input') || {}).value || '';
      const p = (document.getElementById('cloud-pin-input') || {}).value || '';
      if (t.trim()) saveStore.profile.rescueTag = t.trim().toUpperCase();
      pushCloudSaveNow(p, false);
    });
    bindBtn('cloud-pull-btn', function () {
      pullCloudSaveNow((document.getElementById('cloud-tag-input') || {}).value, (document.getElementById('cloud-pin-input') || {}).value, false);
    });

    /* --- Daily Vanguard Charter Card --- */
    function refreshDailyCharterUi() {
      const box = document.getElementById('daily-charter-card');
      if (!box) return;
      const dc = saveStore.recordDailyCharterProgress('CHECK', 0);
      const rested = saveStore.profile.restedVigorCharges || 0;
      const ready = !dc.claimed && (dc.surgeBeatsDone >= 1 && dc.harvestsDone >= 2);
      box.innerHTML = tagWrap('div', '',
        tagWrap('div', 'style="font-weight:900;color:#fde047;font-size:11px;"',
          'Daily Vanguard Charter | Rested Vigor: ' + (rested > 0 ? ('+25% XP (' + rested + ' clears)') : 'Warm at Estate Hearth')) +
        tagWrap('div', 'style="font-size:10px;color:#cbd5e1;"',
          'Beats: ' + (dc.surgeBeatsDone || 0) + '/1 | Courtyard Harvests: ' + (dc.harvestsDone || 0) + '/2 -> +1 First-Bell Amber, +120g & +1 Artisan Guild Tally')
      ) + (dc.claimed
        ? tagWrap('span', 'style="color:#4ade80;font-weight:800;font-size:10.5px;"', 'CLAIMED TODAY')
        : tagWrap('button', 'class="btn' + (ready ? ' primary' : '') + '" id="claim-daily-charter-btn"' + (ready ? '' : ' disabled'), 'Claim Charter'));
      bindBtn('claim-daily-charter-btn', function () {
        const r = saveStore.claimDailyVanguardCharter();
        if (r.ok) { sfx.play('LEVEL_UP'); pushFeedLine('Claimed Daily Charter: +1 First-Bell Amber, +120g & +1 Artisan Guild Tally!'); refreshDailyCharterUi(); }
      });
    }

    /* --- 5-Tap PIN-Locked Stealth Architect Console --- */
    let creditsTaps = 0, creditsTapTimer = null, creatorPinSession = '';
    bindBtn('lfg-credits-version-badge', function () {
      creditsTaps++;
      if (creditsTapTimer) clearTimeout(creditsTapTimer);
      creditsTapTimer = setTimeout(function () { creditsTaps = 0; }, 2200);
      if (creditsTaps >= 5) {
        creditsTaps = 0;
        document.getElementById('settings-modal').classList.remove('active');
        openModal('architect-modal');
      }
    });
    bindBtn('arch-unlock-btn', function () {
      const pin = (document.getElementById('arch-pin-input') || {}).value || '';
      if (Engine.verifyCreatorPin(pin)) {
        creatorPinSession = pin;
        document.getElementById('arch-unlocked-pane').style.display = 'flex';
        document.getElementById('arch-pin-msg').textContent = 'Architect Tools Unlocked.';
      } else document.getElementById('arch-pin-msg').textContent = 'Invalid Creator PIN.';
    });
    bindBtn('qa-starter-boost-btn', function () {
      saveStore.grantXpToSingleClass(saveStore.profile.activeClassId, 950);
      saveStore.profile.gold += 1500;
      saveStore.profile.resources.aetherIronOre += 20;
      saveStore.profile.resources.heartwoodFlax += 20;
      saveStore.profile.resources.temperingFlux += 35;
      saveStore.profile.resources.resonantCatalyst += 6;
      saveStore.save();
      world.rebuildPartyFromProfile();
      sfx.play('LEVEL_UP');
      pushFeedLine('Applied QA Boost (+950 XP, +1500g & Six Lands Crafting Materials)!');
    });
    bindBtn('qa-grant-5pc-btn', function () {
      const cid = saveStore.profile.activeClassId;
      const lv = saveStore.getClassProgress(cid).level || 1;
      ['HEAD', 'SHOULDERS', 'CHEST'].forEach(function (sl) {
        const piece = Engine.LootRoller.generateProceduralArmorItem(cid, sl, 'LEGENDARY_GOLD', Math.random, lv, { setTier: 'GRAND_TRIAL' });
        saveStore.equipInventoryItemOutOfCombat(piece.itemId, false, piece);
      });
      world.rebuildLocalStatsAfterLoot(true);
      sfx.play('LEVEL_UP');
      pushFeedLine('Equipped 3/5 Grand Trial Raid Set (Sovereign Slayer / Bastion / Choir-Aegis Active)!');
    });
    bindBtn('arch-compile-brief-btn', function () {
      document.getElementById('arch-icm-brief-box').value = JSON.stringify({
        version: '0.8.0', engine: Engine.version, world: root.LFGWorld && root.LFGWorld.version,
        zone: world.zone, heroLv: saveStore.getClassProgress(saveStore.profile.activeClassId).level,
        bagCount: (saveStore.profile.inventory || []).length, houseVaultCount: (saveStore.profile.houseVault || []).length,
        schmeckles: saveStore.profile.schmeckles || 0
      }, null, 2);
    });
    bindBtn('arch-forge-writ-btn', function () {
      const res = saveStore.forgeCharterWritCode(creatorPinSession, {
        schmeckles: Number((document.getElementById('arch-writ-schmeckles') || {}).value || 500),
        furnId: ((document.getElementById('arch-writ-furnid') || {}).value || '').trim() || null,
        targetRescueTag: ((document.getElementById('arch-writ-tag') || {}).value || '').trim(),
        note: (document.getElementById('arch-writ-note') || {}).value || ''
      });
      const box = document.getElementById('arch-writ-out-box');
      box.value = res.ok ? res.writCode : res.reason;
      if (res.ok && navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(res.writCode).catch(function () {});
    });
    bindBtn('arch-forge-sale-btn', function () {
      const res = saveStore.forgeCustomSaleCode(creatorPinSession, {
        startDate: (document.getElementById('arch-sale-start') || {}).value || '2026-12-20',
        endDate: (document.getElementById('arch-sale-end') || {}).value || '2026-12-22',
        discountPct: Number((document.getElementById('arch-sale-pct') || {}).value || 40),
        bannerTitle: (document.getElementById('arch-sale-title') || {}).value || 'Birthday Flash Sale!'
      });
      const box = document.getElementById('arch-sale-out-box');
      if (res.ok) {
        const link = window.location.origin + window.location.pathname + '?sale=' + encodeURIComponent(res.saleCode);
        box.value = res.saleCode + '\nShare Link: ' + link;
        syncSchmeckleReadouts();
      } else box.value = res.reason;
    });
    bindBtn('arch-forge-save-btn', function () {
      const res = saveStore.forgeFriendRecoverySaveCode(creatorPinSession, {
        displayName: (document.getElementById('arch-forge-name') || {}).value || 'Friend',
        classId: (document.getElementById('arch-forge-class') || {}).value || 'ironclad_vanguard',
        level: Number((document.getElementById('arch-forge-level') || {}).value || 20)
      });
      document.getElementById('arch-forged-code-box').value = res.ok ? res.saveCode : res.reason;
    });

    /* ======================================================================
     * UNIFIED PC KEYBOARD/MOUSE + PS5 DUALSENSE & XBOX CONTROLLER DISPATCHER
     * (BUG-58-04 & BUG-58-10 CLEAN SINGLE LISTENER -- ZERO DOUBLE-FIRE!)
     * ====================================================================== */
    const keysDown = new Set();
    const prevGpBtns = {};
    const gamepadMoveVec = { x: 0, y: 0 };
    let rebindingActionKey = null;
    let oocFadeIdleSec = 0;
    let banterAccumSec = 14;

    const PS5_GLYPHS = { s1: 'SQ', s2: 'TRI', s3: 'CIR', s4: 'L1', s5: 'L1+R1', s4_b: 'X', s5_b: 'R1' };
    const XBOX_GLYPHS = { s1: 'X', s2: 'Y', s3: 'B', s4: 'LB', s5: 'LB+RB', s4_b: 'A', s5_b: 'RB' };

    function setAdaptiveInputMode(newMode) {
      const forced = (saveStore.profile.settings && saveStore.profile.settings.inputHudMode) || 'AUTO';
      const eff = forced !== 'AUTO' ? forced : newMode;
      activeInputDevice = eff;
      document.body.classList.toggle('desktop-mmo-hud', eff !== 'TOUCH');
      updateActionSlotKeycapBadges();
    }

    function updateActionSlotKeycapBadges() {
      const st = saveStore.profile.settings || {};
      const kb = st.pcKeybinds || { slot1: '1', slot2: '2', slot3: '3', slot4: '4', slot5: 'r', barSwap: 'tab' };
      const gPref = st.controllerGlyphMode || 'AUTO';
      const usePs5 = gPref === 'PS5' || (gPref === 'AUTO' && activeInputDevice === 'GAMEPAD_PS5');
      const gp = usePs5 ? PS5_GLYPHS : XBOX_GLYPHS;
      const isB = (st.gamepadPreset === 'PRESET_B_BUMPER');
      let labels = ['', '', '', '', ''];
      if (activeInputDevice === 'GAMEPAD_PS5' || activeInputDevice === 'GAMEPAD_XBOX') {
        labels = isB ? [gp.s1, gp.s2, gp.s3, gp.s4_b, gp.s5_b] : [gp.s1, gp.s2, gp.s3, gp.s4, gp.s5];
      } else if (activeInputDevice === 'PC_KBM') {
        labels = [kb.slot1 || '1', kb.slot2 || '2', kb.slot3 || '3', kb.slot4 || '4', kb.slot5 || 'r'].map((k) => String(k).toUpperCase());
      }
      for (let i = 0; i < skillBtnEls.length; i++) {
        let badge = skillBtnEls[i].btn.querySelector('.sk-keycap');
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'sk-keycap';
          skillBtnEls[i].btn.appendChild(badge);
        }
        badge.textContent = labels[i];
        badge.style.display = labels[i] ? 'inline-block' : 'none';
      }
      const pill = document.getElementById('active-input-mode-pill');
      if (pill) pill.textContent = activeInputDevice.replace(/_/g, ' ');
    }

    function renderControlsKeybindTable() {
      const box = document.getElementById('pc-keybind-table');
      if (!box) return;
      const kb = (saveStore.profile.settings && saveStore.profile.settings.pcKeybinds) || {};
      const rows = [
        ['slot1', 'Ability Slot 1', kb.slot1 || '1'],
        ['slot2', 'Ability Slot 2', kb.slot2 || '2'],
        ['slot3', 'Ability Slot 3', kb.slot3 || '3'],
        ['slot4', 'Ability Slot 4', kb.slot4 || '4'],
        ['slot5', 'Ultimate (Slot 5)', kb.slot5 || 'r'],
        ['barSwap', 'Swap Class <-> Weapon Bar', kb.barSwap || 'tab'],
        ['interactChain', 'Interact & TERA Chain', kb.interactChain || 'f'],
        ['hardLock', 'Hard-Lock Boss Target', kb.hardLock || 'q'],
        ['mountWhistle', 'Whistle Overland Mount', kb.mountWhistle || 'h']
      ];
      box.innerHTML = rows.map(function (r) {
        const wait = rebindingActionKey === r[0];
        return tagWrap('div', 'class="slot-row" style="padding:4px 7px;"',
          tagWrap('span', '', escHtml(r[1])) +
          tagWrap('button', 'class="btn' + (wait ? ' primary' : '') + '" data-rebind="' + r[0] + '"', wait ? 'Press Key...' : '[' + escHtml(String(r[2]).toUpperCase()) + ']'));
      }).join('');
      box.querySelectorAll('[data-rebind]').forEach(function (b) {
        b.addEventListener('click', function () { rebindingActionKey = b.dataset.rebind; renderControlsKeybindTable(); });
      });
    }

    document.querySelectorAll('[data-hudmode]').forEach(function (b) {
      b.addEventListener('click', function () {
        saveStore.profile.settings.inputHudMode = b.dataset.hudmode;
        saveStore.save();
        document.querySelectorAll('[data-hudmode]').forEach(function (x) { x.classList.toggle('primary', x === b); });
        setAdaptiveInputMode(b.dataset.hudmode === 'AUTO' ? activeInputDevice : b.dataset.hudmode);
      });
    });
    document.querySelectorAll('[data-gppreset]').forEach(function (b) {
      b.addEventListener('click', function () {
        saveStore.profile.settings.gamepadPreset = b.dataset.gppreset;
        saveStore.save();
        document.querySelectorAll('[data-gppreset]').forEach(function (x) { x.classList.toggle('primary', x === b); });
        updateActionSlotKeycapBadges();
      });
    });
    document.querySelectorAll('[data-glyphmode]').forEach(function (b) {
      b.addEventListener('click', function () {
        saveStore.profile.settings.controllerGlyphMode = b.dataset.glyphmode;
        saveStore.save();
        document.querySelectorAll('[data-glyphmode]').forEach(function (x) { x.classList.toggle('primary', x === b); });
        updateActionSlotKeycapBadges();
      });
    });

    /* PC Pointer-Lock Action Camera + Mouse Attack/Block + Touch Auto-Switch */
    canvas.addEventListener('dblclick', function () {
      if (!world.pausedByStartMenu && !renderer3d.decoratorMode && canvas.requestPointerLock) {
        setAdaptiveInputMode('PC_KBM');
        canvas.requestPointerLock();
      }
    });
    window.addEventListener('mousemove', function (e) {
      if (e.movementX || e.movementY) oocFadeIdleSec = 0;
      if (document.pointerLockElement === canvas && !world.pausedByStartMenu) {
        setAdaptiveInputMode('PC_KBM');
        const sens = (saveStore.profile.settings && saveStore.profile.settings.camSensitivity) || 1.0;
        renderer3d.camYaw -= e.movementX * 0.0032 * sens;
        renderer3d.moveRefYaw = renderer3d.camYaw;
        renderer3d.camPitch = Math.max(-0.21, Math.min(0.66, renderer3d.camPitch + e.movementY * 0.0025 * sens));
      }
    });
    window.addEventListener('mousedown', function (e) {
      if (document.pointerLockElement !== canvas || world.pausedByStartMenu) return;
      if (e.button === 0) world.performPrimaryAction(world.getLocalHero(), false);
      else if (e.button === 2) world.performDefensiveAction(world.getLocalHero(), true);
      else if (e.button === 1) { e.preventDefault(); document.getElementById('boss-hardlock-btn').click(); }
    });
    window.addEventListener('mouseup', function (e) {
      if (e.button === 2 && document.pointerLockElement === canvas) releaseBlock();
    });
    window.addEventListener('contextmenu', function (e) { if (document.pointerLockElement === canvas) e.preventDefault(); });
    window.addEventListener('touchstart', function () { oocFadeIdleSec = 0; setAdaptiveInputMode('TOUCH'); }, { passive: true });

    /* Single Clean Keyboard Dispatcher (Zero Double-Fire!) */
    window.addEventListener('keydown', function (e) {
      oocFadeIdleSec = 0;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT')) return;
      const k = e.key.toLowerCase();
      if (rebindingActionKey) {
        e.preventDefault();
        if (!saveStore.profile.settings.pcKeybinds) saveStore.profile.settings.pcKeybinds = {};
        saveStore.profile.settings.pcKeybinds[rebindingActionKey] = k;
        saveStore.save();
        rebindingActionKey = null;
        renderControlsKeybindTable();
        updateActionSlotKeycapBadges();
        return;
      }
      setAdaptiveInputMode('PC_KBM');
      keysDown.add(k);
      if (world.pausedByStartMenu) return;
      const kb = (saveStore.profile.settings && saveStore.profile.settings.pcKeybinds) || {};
      if (k === (kb.slot1 || '1')) onSkillTap(0);
      else if (k === (kb.slot2 || '2')) onSkillTap(1);
      else if (k === (kb.slot3 || '3')) onSkillTap(2);
      else if (k === (kb.slot4 || '4')) onSkillTap(3);
      else if (k === (kb.slot5 || 'r') || k === '5') { e.preventDefault(); onSkillTap(4); }
      else if (k === (kb.barSwap || 'tab') || k === '`') { e.preventDefault(); world.swapActiveBar(world.getLocalHero()); }
      else if (k === ' ' || k === 'shift') { e.preventDefault(); world.performDefensiveAction(world.getLocalHero(), true); }
      else if (k === (kb.hardLock || 'q')) document.getElementById('boss-hardlock-btn').click();
      else if (k === (kb.mountWhistle || 'h')) world.whistleOverlandMount();
      else if (k === (kb.interactChain || 'f') || k === 'e') {
        if (world.activeTeraChain) document.getElementById('tera-chain-btn').click();
        else if (ctxPillBtn.style.display !== 'none') ctxPillBtn.click();
        else world.performPrimaryAction(world.getLocalHero(), false);
      } else if (k === 'i' || k === 'c' || k === 'g') document.getElementById('armory-open-btn').click();
      else if (k === 'k') openModal('skills-modal');
      else if (k === 'm') openModal('settings-modal');
      else if (k === 'p') openModal('emporium-modal');
      else if (k === 'escape' || k === 'alt') {
        world.armedSkillId = null;
        setAoeRing(false);
        if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
      }
    });
    window.addEventListener('keyup', function (e) {
      const k = e.key.toLowerCase();
      keysDown.delete(k);
      if (k === ' ' || k === 'shift') releaseBlock();
    });

    /* W3C Gamepad Polling (Bounds-Checked PS5 DualSense & Xbox One / Series X|S) */
    function pollGamepads(dt) {
      if (!navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      let gp = null;
      for (let i = 0; i < pads.length; i++) { if (pads[i] && pads[i].connected) { gp = pads[i]; break; } }
      if (!gp) { gamepadMoveVec.x = 0; gamepadMoveVec.y = 0; return; }
      const idLow = String(gp.id || '').toLowerCase();
      const isPs5 = idLow.indexOf('dualsense') >= 0 || idLow.indexOf('054c') >= 0 || idLow.indexOf('playstation') >= 0 || idLow.indexOf('wireless controller') >= 0;
      const st = saveStore.profile.settings || {};
      const dz = Number(st.gamepadDeadzone) || 0.14;
      const ax0 = gp.axes && gp.axes.length > 0 ? gp.axes[0] : 0;
      const ax1 = gp.axes && gp.axes.length > 1 ? gp.axes[1] : 0;
      const ax2 = gp.axes && gp.axes.length > 2 ? gp.axes[2] : 0;
      const ax3 = gp.axes && gp.axes.length > 3 ? gp.axes[3] : 0;
      const lx = Math.abs(ax0) > dz ? ax0 : 0, ly = Math.abs(ax1) > dz ? ax1 : 0;
      const rx = Math.abs(ax2) > dz ? ax2 : 0, ry = Math.abs(ax3) > dz ? ax3 : 0;
      const btnPressed = function (idx) {
        return !!(gp.buttons && idx < gp.buttons.length && gp.buttons[idx] && (gp.buttons[idx].pressed || gp.buttons[idx].value > 0.55));
      };
      const bNow = {};
      let anyAct = Math.hypot(lx, ly) > 0.05 || Math.hypot(rx, ry) > 0.05;
      for (let b = 0; b < 17; b++) { bNow[b] = btnPressed(b); if (bNow[b]) anyAct = true; }
      if (anyAct) {
        oocFadeIdleSec = 0;
        setAdaptiveInputMode(isPs5 ? 'GAMEPAD_PS5' : 'GAMEPAD_XBOX');
        const wk = document.getElementById('gamepad-wake-pill');
        if (wk) wk.textContent = 'Connected Controller: ' + gp.id;
      }
      if (world.pausedByStartMenu) {
        if (bNow[0] && !prevGpBtns[0]) setPregameVisible(false);
        Object.assign(prevGpBtns, bNow);
        return;
      }
      gamepadMoveVec.x = lx; gamepadMoveVec.y = ly;
      if (Math.hypot(rx, ry) > 0.02) {
        renderer3d.camYaw -= rx * 2.4 * dt;
        renderer3d.moveRefYaw = renderer3d.camYaw;
        renderer3d.camPitch = Math.max(-0.21, Math.min(0.66, renderer3d.camPitch + ry * 1.6 * dt));
      }
      const just = function (idx) { return !!(bNow[idx] && !prevGpBtns[idx]); };
      if (bNow[7]) world.performPrimaryAction(world.getLocalHero(), false);
      if (just(6)) world.performDefensiveAction(world.getLocalHero(), true);
      else if (!bNow[6] && prevGpBtns[6]) releaseBlock();

      if (st.gamepadPreset === 'PRESET_B_BUMPER') {
        if (just(2)) onSkillTap(0);
        if (just(3)) onSkillTap(1);
        if (just(1)) onSkillTap(2);
        if (just(0)) onSkillTap(3);
        if (just(5)) onSkillTap(4);
        if (just(4)) world.swapActiveBar(world.getLocalHero());
        if (just(13) && ctxPillBtn.style.display !== 'none') ctxPillBtn.click();
      } else {
        if ((bNow[4] && just(5)) || (bNow[5] && just(4))) onSkillTap(4);
        else {
          if (just(2)) onSkillTap(0);
          if (just(3)) onSkillTap(1);
          if (just(1)) onSkillTap(2);
          if (just(4) && !bNow[5]) onSkillTap(3);
        }
        if (just(14) || (just(5) && !bNow[4])) world.swapActiveBar(world.getLocalHero());
        if (just(0)) {
          if (world.activeTeraChain) document.getElementById('tera-chain-btn').click();
          else if (ctxPillBtn.style.display !== 'none') ctxPillBtn.click();
        }
      }
      if (just(11)) document.getElementById('boss-hardlock-btn').click();
      if (just(12)) world.whistleOverlandMount();
      if (just(9)) openModal('settings-modal');
      Object.assign(prevGpBtns, bNow);
    }

    /* ======================================================================
     * HUD DOM THROTTLED SYNC (20 HZ), OVERHEAD PLATES & MAIN 60-120 HZ LOOP
     * ====================================================================== */
    function updateOverheadAndFct(dt) {
      for (let i = activeFcts.length - 1; i >= 0; i--) {
        const f = activeFcts[i];
        f.life -= dt;
        f.wy += dt * 0.95;
        if (f.life <= 0) {
          if (f.el.parentNode) f.el.parentNode.removeChild(f.el);
          activeFcts.splice(i, 1);
          continue;
        }
        const sc = renderer3d.projectToScreen(f.wx, f.wy, f.wz);
        if (!sc) { f.el.style.display = 'none'; }
        else {
          f.el.style.display = 'block';
          f.el.style.left = sc.x.toFixed(1) + 'px';
          f.el.style.top = sc.y.toFixed(1) + 'px';
          f.el.style.opacity = Math.min(1, f.life / 0.35).toFixed(2);
        }
      }

      const allyLayer = document.getElementById('ally-overhead-layer');
      const enemyLayer = document.getElementById('enemy-plates-layer');
      if (world.pausedByStartMenu) { allyLayer.innerHTML = ''; enemyLayer.innerHTML = ''; return; }

      allyLayer.innerHTML = world.party.filter((m) => !m.isLocal).map(function (m) {
        const sc = renderer3d.projectToScreen(m._renderX || m.x, 2.15, m._renderZ || m.z);
        if (!sc) return '';
        const pct = Math.round((m.hp / Math.max(1, m.maxHp)) * 100);
        const crit = pct <= 35;
        return tagWrap('div', 'class="ally-oh-pill' + (crit ? ' crit' : '') + '" data-triageally="' + m.id + '" style="left:' + sc.x.toFixed(1) + 'px;top:' + sc.y.toFixed(1) + 'px;"',
          (crit ? '[RESCUE!] ' : '') + escHtml(m.name) + ' ' + pct + '%');
      }).join('');
      allyLayer.querySelectorAll('[data-triageally]').forEach(function (el) {
        el.addEventListener('click', function () {
          world.selectedUnitId = el.dataset.triageally;
          if (world.getLocalHero().classId === 'sanctum_cleric') world.performPrimaryAction(world.getLocalHero(), false);
        });
      });

      const hpMode = (saveStore.profile.settings && saveStore.profile.settings.enemyHpDisplay) || 'BAR';
      enemyLayer.innerHTML = world.enemies.filter((e) => e.hp > 0 && !e.isBoss).map(function (e) {
        const sc = renderer3d.projectToScreen(e._renderX || e.x, 1.95 * (e.scale || 1), e._renderZ || e.z);
        if (!sc) return '';
        const pct = Math.max(0, Math.round((e.hp / Math.max(1, e.maxHp)) * 100));
        const txt = hpMode === 'BAR' ? (pct + '%') : (Math.round(e.hp) + ' HP');
        return tagWrap('div', 'class="enemy-oh-plate" style="left:' + sc.x.toFixed(1) + 'px;top:' + sc.y.toFixed(1) + 'px;"', escHtml(e.name) + ' ' + txt);
      }).join('');
    }

    function updateCompassRibbon() {
      const el = document.getElementById('compass-track-inner');
      const qEl = document.getElementById('focused-quest-pill');
      const h = world.getLocalHero();
      if (!el || !h) return;
      const deg = (((renderer3d.camYaw * 180) / Math.PI) % 360 + 360) % 360;
      const dir = deg < 45 || deg >= 315 ? 'N' : (deg < 135 ? 'W' : (deg < 225 ? 'S' : 'E'));
      const znName = world.zone === 'HOME' ? '3D Regional Charter Estate' : (world.zone === 'DUNGEON' ? ('D-01 Sunken Reliquary (Beat ' + world.currentBeatIndex + '/8)') : 'Ashenhold Sanctuary Courtyard');
      el.textContent = '[' + dir + '] ' + znName + ' | Schmeckles: ' + (saveStore.profile.schmeckles || 0);
      if (qEl) {
        if (world.zone === 'HOME') qEl.textContent = 'Charter Estate: Warm by Hearth (+25% XP), Stash Gear in Relic Armory Chest, or Open 38-Deg Studio';
        else if (world.zone === 'DUNGEON') qEl.textContent = 'Sunken Reliquary Beat ' + world.currentBeatIndex + '/8 -- Dodge Hot-Crimson Telegraphs & Topple Boss Posture!';
        else qEl.textContent = 'Courtyard: North Portal -> Sunken Reliquary | Harvest Bell-Iron & Silverwood | Open Artisan Emporium';
      }
    }

    function updateHudDomThrottled() {
      const hero = world.getLocalHero();
      if (!hero) return;
      const cid = saveStore.profile.activeClassId;
      const cls = CLASS_MAP.get(cid);
      const cp = saveStore.getClassProgress(cid);

      document.getElementById('player-lv-label').textContent = 'Lv.' + cp.level + ' ' + cls.displayName;
      document.getElementById('gold-readout').textContent = (saveStore.profile.gold || 0) + 'g';
      document.getElementById('player-hp-fill').style.width = Math.max(0, Math.min(100, (hero.hp / Math.max(1, hero.maxHp)) * 100)).toFixed(1) + '%';
      document.getElementById('player-hp-text').textContent = Math.round(hero.hp) + ' / ' + Math.round(hero.maxHp) + ' HP' + (hero.barrier > 0 ? (' (+' + Math.round(hero.barrier) + ')') : '');
      document.getElementById('player-res-fill').style.width = Math.max(0, Math.min(100, (hero.resource / Math.max(1, hero.maxResource)) * 100)).toFixed(1) + '%';
      document.getElementById('player-res-fill').style.background = hero.resourceType === 'MAGICKA' ? '#3b82f6' : '#22c55e';
      document.getElementById('player-res-type-lbl').textContent = hero.resourceType;
      document.getElementById('player-res-text').textContent = Math.round(hero.resource) + ' / ' + Math.round(hero.maxResource);
      const reqXp = Engine.xpRequiredForLevel(cp.level) || 1;
      document.getElementById('player-xp-fill').style.width = (cp.level >= 50 ? 100 : Math.min(100, (cp.xp / reqXp) * 100)).toFixed(1) + '%';

      const castEl = document.getElementById('player-cast-bar');
      if (hero.pendingCast) {
        const castName = (hero.pendingCast.sk && hero.pendingCast.sk.displayName) || (hero.actionState && hero.actionState.skillName) || 'Ability';
        castEl.style.display = 'block';
        castEl.textContent = 'Casting ' + castName + ' (' + Math.max(0, hero.pendingCast.remaining || 0).toFixed(1) + 's)...';
      } else castEl.style.display = 'none';

      const pStrip = document.getElementById('player-status-strip');
      if (pStrip && Engine.AbnormalStatusController) {
        const pEmbs = Engine.AbnormalStatusController.getUnitEmblems(hero, null);
        pStrip.innerHTML = pEmbs.map(function (eb) {
          const lg = (Engine.STATUS_EMBLEM_LEGEND || []).find((x) => x.code === eb.code);
          return tagWrap('span', 'class="pill" style="padding:1px 5px;font-size:9px;color:' + (lg ? lg.color : '#fde047') + ';"',
            escHtml((lg ? lg.short : eb.code) + (eb.stacks > 1 ? (' x' + eb.stacks) : '')));
        }).join('');
      }

      const isCleric = cid === 'sanctum_cleric';
      document.getElementById('prim-label').textContent = isCleric ? 'TRIAGE' : 'ATK';
      document.getElementById('combo-pip-readout').textContent = isCleric ? '0 DMG' : ('Hit ' + (hero.comboStep || 1) + '/3');
      document.getElementById('def-label').textContent = cls.defensiveButton === 'ACTIVE_BLOCK' ? (hero.isBlocking ? 'GUARD!' : 'BLOCK') : 'DODGE';
      document.getElementById('bar-swap-btn').textContent = 'BAR ' + hero.activeBar;
      document.getElementById('dungeon-toggle-btn').textContent = (world.zone === 'CAMP' || world.zone === 'HOME') ? 'Reliquary' : 'Courtyard';

      const eqWpnId = saveStore.profile.equippedWeapons[cid].weaponId;
      const wDefCur = WEAPON_MAP.get(eqWpnId);
      const wSkills = (wDefCur && (wDefCur.weaponSkillPool || wDefCur.weaponBarSkills)) || [];
      const cSkills = cls.classSkillPool || cls.classBarSkills || [];
      const anyLockedSkill = cSkills.concat(wSkills).some((sid) => !cp.unlockedSkills[sid]);
      document.getElementById('skills-alert-badge').textContent = ((cp.unspentSkillPoints > 0 && anyLockedSkill) || cp.unspentAttributePoints > 0) ? '(!)' : '';

      const actBar = world.getBarSkillIds(hero, hero.activeBar) || [null, null, null, null, null];
      for (let i = 0; i < 5; i++) {
        const sid = actBar[i];
        const sk = sid ? world.getEffectiveSkillForHero(hero, sid) : null;
        const sb = skillBtnEls[i];
        sb.lbl.textContent = sk ? sk.displayName.split(' ')[0].slice(0, 7) : '-';
        sb.btn.classList.toggle('armed', world.armedSkillId === sid && !!sid);
        const cdRem = (sid && hero.cooldowns[sid]) || 0;
        if (cdRem > 0.05) {
          sb.cd.style.display = 'flex';
          sb.cd.textContent = cdRem.toFixed(1);
        } else sb.cd.style.display = 'none';
      }

      const tcBtn = document.getElementById('tera-chain-btn');
      if (world.activeTeraChain) {
        const cSk = SKILL_MAP.get(world.activeTeraChain.skillId);
        document.getElementById('tera-chain-name').textContent = cSk ? cSk.displayName : 'Combo';
        tcBtn.style.display = 'inline-flex';
      } else tcBtn.style.display = 'none';

      /* Boss / Target Frame */
      const boss = world.enemies.find((e) => e.isBoss && e.hp > 0) || world.enemies.find((e) => e.id === world.selectedUnitId && e.hp > 0);
      const bossHud = document.getElementById('boss-hud');
      if (boss) {
        bossHud.classList.add('active');
        const bpct = Math.max(0, Math.round((boss.hp / Math.max(1, boss.maxHp)) * 100));
        document.getElementById('boss-name-text').textContent = boss.name;
        document.getElementById('boss-hp-pct').textContent = bpct + '%';
        document.getElementById('boss-hp-fill').style.width = bpct + '%';
        document.getElementById('boss-posture-fill').style.width = (boss.maxPosture > 0 ? Math.min(100, (boss.posture / boss.maxPosture) * 100) : 0) + '%';
        const actTel = world.telegraphs.find((t) => (t.casterId || t.bossId) === boss.id);
        const bc = document.getElementById('boss-cast-bar');
        if (actTel) { bc.style.display = 'block'; bc.textContent = 'TELEGRAPH: ' + (actTel.label || actTel.name || 'Heavy Strike') + '!'; }
        else bc.style.display = 'none';
        const bStrip = document.getElementById('boss-status-strip');
        if (bStrip && Engine.AbnormalStatusController) {
          const tankH = world.getTankHero ? world.getTankHero() : null;
          const bEmbs = Engine.AbnormalStatusController.getUnitEmblems(boss, tankH ? tankH.id : null);
          bStrip.innerHTML = bEmbs.map(function (eb) {
            const lg = (Engine.STATUS_EMBLEM_LEGEND || []).find((x) => x.code === eb.code);
            return tagWrap('span', 'class="pill" style="padding:1px 5px;font-size:9px;color:' + (lg ? lg.color : '#fde047') + ';"',
              escHtml((lg ? lg.short : eb.code) + (eb.stacks > 1 ? (' x' + eb.stacks) : '')));
          }).join('');
        }
      } else bossHud.classList.remove('active');

      /* 4-Hero Party Frames */
      const pfBox = document.getElementById('party-frames');
      pfBox.innerHTML = world.party.map(function (m) {
        const pct = Math.max(0, Math.round((m.hp / Math.max(1, m.maxHp)) * 100));
        const sel = world.selectedUnitId === m.id;
        return tagWrap('div', 'class="party-row' + (sel ? ' selected' : '') + '" data-partyid="' + m.id + '"',
          tagWrap('div', 'style="display:flex;justify-content:space-between;font-weight:800;"',
            tagWrap('span', '', escHtml(m.name)) + tagWrap('span', 'style="color:' + (pct <= 35 ? '#f87171' : '#86efac') + ';"', pct + '%')) +
          tagWrap('div', 'class="bar-track" style="height:5px;"', tagWrap('div', 'class="bar-fill" style="width:' + pct + '%;background:' + (pct <= 35 ? '#ef4444' : '#22c55e') + ';"', '')));
      }).join('');
      pfBox.querySelectorAll('[data-partyid]').forEach(function (r) {
        r.addEventListener('click', function () {
          world.selectedUnitId = r.dataset.partyid;
          if (isCleric) world.performPrimaryAction(hero, false);
        });
      });

      /* Context Action Pill & Undying Momentum */
      const act = (!world.pausedByStartMenu && !renderer3d.decoratorMode && world.getNearestContextInteractable) ? world.getNearestContextInteractable() : null;
      if (act) { ctxPillBtn.textContent = act.label; ctxPillBtn.style.display = 'inline-flex'; }
      else ctxPillBtn.style.display = 'none';

      const momEl = document.getElementById('undying-momentum-pill');
      if (momEl) {
        const stks = world.undyingMomentumStacks || 0;
        momEl.textContent = stks > 0 ? ('Momentum +' + (stks * 5) + '% XP') : '0g Zero-Tax Wipe';
      }
    }

    /* Orientation Guard Bypass */
    bindBtn('bypass-orientation-btn', function () { document.getElementById('orientation-guard').style.display = 'none'; });

    /* Desktop Initial Detection */
    renderControlsKeybindTable();
    syncSchmeckleReadouts();
    refreshDailyCharterUi();
    if (!('ontouchstart' in window) && window.innerWidth >= 900) setAdaptiveInputMode('PC_KBM');
    else updateActionSlotKeycapBadges();

    if (root.LFGAudio) {
      if (root.LFGAudio.bindSaveStore) root.LFGAudio.bindSaveStore(saveStore);
      if (root.LFGAudio.mountSettingsControls) root.LFGAudio.mountSettingsControls(document.getElementById('settings-audio-slot'));
    }

    let lastTime = performance.now();
    let simAccum = 0;
    let hudAccum = 0;
    let bgmSyncAccum = 0.25;

    function mainLoop(now) {
      requestAnimationFrame(mainLoop);
      const dt = Math.min(0.15, (now - lastTime) / 1000);
      lastTime = now;

      pollGamepads(dt);

      if (pendingUpgradeTimer > 0) {
        pendingUpgradeTimer -= dt;
        if (pendingUpgradeTimer <= 0) {
          document.getElementById('upgrade-equip-toast-btn').style.display = 'none';
          pendingUpgradeItem = null;
        }
      }

      /* Dynamic OOC ~30% HUD Auto-Fade & Reactive Soul-Echo Campfire/Estate Banter */
      const allowFade = saveStore.profile.settings.oocHudAutoFade !== false;
      if (!world.inCombat && (world.zone === 'CAMP' || world.zone === 'HOME') && !world.pausedByStartMenu && allowFade) oocFadeIdleSec += dt;
      else oocFadeIdleSec = 0;
      document.body.classList.toggle('ooc-combat-faded', oocFadeIdleSec >= 4.0 && !renderer3d.decoratorMode);

      if (!world.inCombat && (world.zone === 'CAMP' || world.zone === 'HOME') && !world.pausedByStartMenu) {
        banterAccumSec += dt;
        if (banterAccumSec >= 24.0) {
          banterAccumSec = 0;
          const b = world.rollSoulEchoBanterLine();
          if (b && b.line) {
            const sp = world.party.find((m) => m.id === b.speakerId) || world.getLocalHero();
            if (sp) spawnFloatingText(sp.x, 2.35, sp.z, b.speakerName + ': "' + b.line + '"', '#fef08a');
          }
        }
      }

      if (!world.pausedByStartMenu) {
        if (keysDown.has('arrowleft')) { renderer3d.camYaw += 1.9 * dt; renderer3d.moveRefYaw = renderer3d.camYaw; }
        if (keysDown.has('arrowright')) { renderer3d.camYaw -= 1.9 * dt; renderer3d.moveRefYaw = renderer3d.camYaw; }
        if (keysDown.has('arrowup')) renderer3d.camPitch = Math.max(-0.21, renderer3d.camPitch - 1.2 * dt);
        if (keysDown.has('arrowdown')) renderer3d.camPitch = Math.min(0.66, renderer3d.camPitch + 1.2 * dt);

        const hero = world.getLocalHero();
        let ix = joyVec.x + (gamepadMoveVec.x || 0);
        let iy = joyVec.y + (gamepadMoveVec.y || 0);
        if (keysDown.has('w')) iy -= 1;
        if (keysDown.has('s')) iy += 1;
        if (keysDown.has('a')) ix -= 1;
        if (keysDown.has('d')) ix += 1;
        const mag = Math.hypot(ix, iy);
        if (mag > 0.02 && hero) {
          oocFadeIdleSec = 0;
          const cm = Math.min(1.0, mag);
          const nx = (ix / mag) * cm, ny = (iy / mag) * cm;
          renderer3d.moveRefYaw = shortestAngleLerp(renderer3d.moveRefYaw, renderer3d.camYaw, 1.0 - Math.exp(-2.8 * dt));
          const sY = Math.sin(renderer3d.moveRefYaw), cY = Math.cos(renderer3d.moveRefYaw);
          hero.moveX = cY * nx + (-sY) * (-ny);
          hero.moveZ = (-sY) * nx + (-cY) * (-ny);
        } else if (hero) {
          renderer3d.moveRefYaw = renderer3d.camYaw;
          hero.moveX = 0; hero.moveZ = 0;
        }

        simAccum += dt;
        while (simAccum >= 0.05) {
          world.stepTick(0.05);
          roomClient.broadcastSnapshotIfNeeded();
          simAccum -= 0.05;
        }
      }

      renderer3d.syncAndRender(world, dt, simAccum / 0.05);
      updateOverheadAndFct(dt);
      updateCompassRibbon();

      hudAccum += dt;
      if (hudAccum >= 0.05) {
        hudAccum = 0;
        updateHudDomThrottled();
      }

      bgmSyncAccum += dt;
      if (bgmSyncAccum >= 0.25) {
        bgmSyncAccum = 0;
        if (root.LFGAudio) {
          if (root.LFGAudio.mountSettingsControls) {
            const slotEl = document.getElementById('settings-audio-slot');
            if (slotEl && slotEl.dataset.lfgAudioMounted !== '1') root.LFGAudio.mountSettingsControls(slotEl);
          }
          const tutCard = document.getElementById('tutorial-popup-card');
          const tutModal = document.getElementById('tutorial-optin-modal');
          const dlgOpen = Boolean((tutCard && tutCard.classList.contains('active')) || (tutModal && tutModal.classList.contains('active')));
          root.LFGAudio.syncFromGameState({
            isPregameMenu: world.pausedByStartMenu,
            zone: world.zone,
            regionId: world.currentRegionId,
            instanceId: world.currentInstanceId,
            beatIndex: world.currentBeatIndex,
            inCombat: world.inCombat && !world.isSparring,
            enemies: world.enemies,
            dialogueOpen: dlgOpen
          });
        }
      }
    }

    pushFeedLine('Looking for Group v0.8.2 Complete Ready (14-Track Audio + Astral Crucible) -- Six Lands Relics, Biome Weapons, Unlimited Bag + House Vault, Artisan Emporium & PC/Controller Cross-Save Active!');
    requestAnimationFrame(mainLoop);
  }

  root.bootLFGClient = bootClient;
  root.addEventListener('DOMContentLoaded', bootClient);
})(typeof window !== 'undefined' ? window : globalThis);
