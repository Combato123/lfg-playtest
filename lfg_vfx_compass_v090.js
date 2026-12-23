/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STAGE 2A: ESO TOPOGRAPHIC DIRECTIONAL WORLD
 * MAP, LIVE CORNER MINI-MAP RADAR, 360-DEGREE SCROLLING COMPASS & 3D SPELL VFX
 * File: lfg_vfx_compass_v090.js
 * Architecture: Crash-Safe Modular Overlay (DEC-007, DEC-043..048, DEC-105..109)
 *
 * Implements Video Feedback 5 Stage 2 Navigation & Cartography Overhaul:
 * 1. Smooth Realistic High-Craft 3D Spell VFX (Preserved in Full):
 *    - 128px LinearMipmapLinearFilter painted spell textures, 3D volumetric
 *      projectiles + comet wake cones, 3D shockwave rings, terrain-grounded
 *      AoE zones & lock reticles, and strictly restorative golden/emerald
 *      Sanctuary beams & halos for Sanctum Cleric (0.0 enemy damage, DEC-007).
 * 2. Live 360-Degree Scrolling MMORPG Compass Bar (#compass-ribbon):
 *    - Real-time camera-heading degree tape (0..360 deg every 15 deg with
 *      030 / 060 / 120 / 150 / 210 / 240 / 300 / 330 numeric degree ticks and
 *      N, NE, E, SE, S, SW, W, NW cardinal medallions + live center bearing).
 *    - Distinct SVG quest & world pins with meter distances:
 *      * Ornate Gold Solar Crest (#facc15): Main Story Quest (MSQ)
 *      * Cyan Scroll Chevron (#38bdf8): Side Quest (SQ)
 *      * Radiant Emerald Check Crest (#4ade80): Quest Ready for Turn-In
 *      * Azure Waypoint Beacon (#60a5fa): Player Custom Map Waypoint + 3D Pillar
 *      * Wayshrine, Cave, Group Dungeon, Border Gate & Overland Treasure Chests
 * 3. True ESO-Style 2-Tier Cartographic World Map (#v086-world-map-modal):
 *    - Tier 1 (Six Lands Continent Parchment Atlas): Illustrated parchment sea
 *      & continent relief, mountain ridges, rivers, trade highways, Aether
 *      Surge indicators, "YOU ARE HERE" crest, and 1-tap Region Zoom.
 *    - Tier 2 (High-Res 512px Topographic Regional Map): Baked directly from
 *      LFGOpenWorld.getTerrainHeight & getRoadDistance with NW directional
 *      hillshade relief, stepped elevation contour lines, water depth shading,
 *      cobble/dirt S-curve roads, South River stone bridge, octagonal Capital
 *      City walls & 4 open gates, Waystone Shrine, Estate, Caves, Dungeons,
 *      Monster Camps, Treasure Chests, Keen-Eye Harvest Clusters, and Border
 *      Passes.
 *    - Live 60 FPS Overlay Canvas: Rotating Player Direction Arrow + Translucent
 *      Camera Vision Cone, AI Party Teammate role pips, live roaming Bosses,
 *      interactive hover tooltip, wheel/button zoom (1.0x..3.2x) + drag pan,
 *      Right-Click / [Set Waypoint] custom beacon (with 3D world sky-beam!),
 *      and 1-tap Wayshrine / Estate / Dungeon Fast Travel.
 * 4. Connected Overworld Corner Mini-Map Radar (#v100-minimap-widget):
 *    - Docked top-right below utility pills while exploring CAMP; scrolls the
 *      real topographic terrain/road map smoothly around your hero in real time
 *      with your live rotating Player Arrow + Camera Vision Cone, quest pins,
 *      chests, and enemies within 26m. Tap radar to open full World Map or [ _ ]
 *      to collapse.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_VFX_COMPASS_V090_APPLIED__) return;
  root.__LFG_VFX_COMPASS_V090_APPLIED__ = true;

  var WORLD_HALF = 130.0;
  var TOPO_SIZE = 512;

  var vcState = {
    world: null,
    saveStore: null,
    worldMgr: null,
    scene: null,
    camera: null,
    smoothAtlas: null,
    sharedGeos: {},
    compassReady: false,
    lastCompassMs: 0,
    lastMinimapMs: 0,
    /* Stage 2 Cartography & Waypoint State */
    topoCache: {},        /* regionId -> HTMLCanvasElement (512x512) */
    continentCanvas: null,/* HTMLCanvasElement (680x400) */
    mapTier: 'REGION',    /* 'REGION' | 'CONTINENT' */
    mapRegionId: null,
    mapZoom: 1.15,
    mapPanX: 0.0,         /* world meters center X */
    mapPanZ: 12.0,        /* world meters center Z */
    mapDragging: false,
    mapDragMoved: false,
    mapDragStartX: 0,
    mapDragStartY: 0,
    mapPanStartX: 0,
    mapPanStartZ: 0,
    waypointMode: false,
    customWaypoint: null, /* { regionId, x, z } */
    waypoint3dMesh: null,
    hoverPin: null,
    activePins: [],
    filters: { quests: true, shrines: true, delves: true, camps: true, chests: true },
    minimapCollapsed: true,
    minimapZoomMeters: 62.0,
    lastToastText: '',
    toastHideAtMs: 0,
    settingsHoverPin: null,
    settingsPins: []
  };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function getSharedGeo(key, factory) {
    if (!vcState.sharedGeos[key]) {
      var g = factory();
      g.userData = g.userData || {};
      g.userData.lfgShared = true;
      vcState.sharedGeos[key] = g;
    }
    return vcState.sharedGeos[key];
  }

  function resolveWorld() {
    if (vcState.world) return vcState.world;
    var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c2 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    var c3 = root.LFGPatchV086_HudWorld && root.LFGPatchV086_HudWorld.state && root.LFGPatchV086_HudWorld.state.world;
    var c4 = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state && root.LFGQuestsNpcs.state.world;
    var found = c1 || c2 || c3 || c4 || null;
    if (found) {
      vcState.world = found;
      if (found.saveStore && !vcState.saveStore) vcState.saveStore = found.saveStore;
    }
    return found;
  }

  function resolveSaveStore() {
    if (vcState.saveStore) return vcState.saveStore;
    var w = resolveWorld();
    if (w && w.saveStore) {
      vcState.saveStore = w.saveStore;
      return w.saveStore;
    }
    var s1 = root.LFGPatchV086_HudWorld && root.LFGPatchV086_HudWorld.state && root.LFGPatchV086_HudWorld.state.saveStore;
    vcState.saveStore = s1 || null;
    return vcState.saveStore;
  }

  function sampleOpenWorldY(world, x, z) {
    var OW = root.LFGOpenWorld;
    if (OW && world && world.zone === 'CAMP' && typeof OW.getWalkableSurfaceHeight === 'function') {
      var regId = world.currentRegionId || (OW.state && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
      return OW.getWalkableSurfaceHeight(regId, x || 0, z || 0);
    }
    return 0.0;
  }

  /* ==========================================================================
   * 1. 128PX SMOOTH LINEAR-MIPMAP PAINTED SPELL TEXTURE ATLAS (NO PIXEL BLOCKS)
   * ========================================================================== */
  function makeSmoothSpellTex(THREE, size, drawFn) {
    var c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    var g = c.getContext('2d');
    g.clearRect(0, 0, size, size);
    drawFn(g, size);
    var tex = new THREE.CanvasTexture(c);
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = 4;
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    tex.userData = { lfgShared: true };
    return tex;
  }

  function buildRealisticSpellAtlas(THREE) {
    if (vcState.smoothAtlas) return vcState.smoothAtlas;
    var S = 128;

    var flame = makeSmoothSpellTex(THREE, S, function (g) {
      var rg = g.createRadialGradient(64, 70, 4, 64, 66, 56);
      rg.addColorStop(0.0, 'rgba(255, 253, 232, 1.0)');
      rg.addColorStop(0.24, 'rgba(253, 224, 71, 0.95)');
      rg.addColorStop(0.55, 'rgba(249, 115, 22, 0.72)');
      rg.addColorStop(0.82, 'rgba(220, 38, 38, 0.28)');
      rg.addColorStop(1.0, 'rgba(127, 29, 29, 0.0)');
      g.fillStyle = rg;
      g.beginPath();
      g.moveTo(64, 10);
      g.bezierCurveTo(96, 36, 110, 74, 88, 106);
      g.quadraticCurveTo(64, 120, 40, 106);
      g.bezierCurveTo(18, 74, 32, 36, 64, 10);
      g.fill();

      var core = g.createRadialGradient(64, 74, 2, 64, 72, 26);
      core.addColorStop(0.0, 'rgba(255, 255, 255, 0.96)');
      core.addColorStop(0.6, 'rgba(254, 240, 138, 0.55)');
      core.addColorStop(1.0, 'rgba(254, 240, 138, 0.0)');
      g.fillStyle = core;
      g.beginPath();
      g.arc(64, 74, 26, 0, Math.PI * 2);
      g.fill();
    });

    var shield = makeSmoothSpellTex(THREE, S, function (g) {
      var halo = g.createRadialGradient(64, 64, 8, 64, 64, 58);
      halo.addColorStop(0.0, 'rgba(254, 240, 138, 0.65)');
      halo.addColorStop(0.55, 'rgba(245, 158, 11, 0.28)');
      halo.addColorStop(1.0, 'rgba(185, 28, 28, 0.0)');
      g.fillStyle = halo;
      g.fillRect(0, 0, S, S);

      g.beginPath();
      g.moveTo(64, 14);
      g.lineTo(104, 28);
      g.lineTo(104, 64);
      g.quadraticCurveTo(104, 96, 64, 114);
      g.quadraticCurveTo(24, 96, 24, 64);
      g.lineTo(24, 28);
      g.closePath();
      g.fillStyle = 'rgba(239, 68, 68, 0.42)';
      g.fill();
      g.lineWidth = 4.5;
      g.strokeStyle = 'rgba(254, 240, 138, 0.95)';
      g.stroke();

      g.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(64, 30); g.lineTo(64, 96);
      g.moveTo(40, 56); g.lineTo(88, 56);
      g.stroke();
    });

    var spark = makeSmoothSpellTex(THREE, S, function (g) {
      var rg = g.createRadialGradient(64, 64, 2, 64, 64, 56);
      rg.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
      rg.addColorStop(0.28, 'rgba(186, 230, 253, 0.92)');
      rg.addColorStop(0.62, 'rgba(56, 189, 248, 0.45)');
      rg.addColorStop(1.0, 'rgba(2, 132, 199, 0.0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(64, 64, 56, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = 'rgba(240, 249, 255, 0.95)';
      g.lineWidth = 3.0;
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2;
        var len = (i % 2 === 0) ? 54 : 36;
        g.beginPath();
        g.moveTo(64, 64);
        g.lineTo(64 + Math.cos(a + 0.1) * (len * 0.5), 64 + Math.sin(a - 0.1) * (len * 0.5));
        g.lineTo(64 + Math.cos(a) * len, 64 + Math.sin(a) * len);
        g.stroke();
      }
    });

    var healCross = makeSmoothSpellTex(THREE, S, function (g) {
      var rg = g.createRadialGradient(64, 64, 4, 64, 64, 58);
      rg.addColorStop(0.0, 'rgba(254, 249, 195, 0.95)');
      rg.addColorStop(0.45, 'rgba(74, 222, 128, 0.52)');
      rg.addColorStop(1.0, 'rgba(22, 163, 74, 0.0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(64, 64, 58, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = 'rgba(254, 240, 138, 0.92)';
      g.lineWidth = 3.2;
      g.beginPath();
      g.arc(64, 64, 34, 0, Math.PI * 2);
      g.stroke();

      g.fillStyle = 'rgba(255, 255, 255, 0.95)';
      g.fillRect(57, 24, 14, 80);
      g.fillRect(24, 57, 80, 14);
    });

    var healLeaf = makeSmoothSpellTex(THREE, S, function (g) {
      var rg = g.createRadialGradient(64, 64, 4, 64, 64, 50);
      rg.addColorStop(0.0, 'rgba(254, 249, 195, 0.95)');
      rg.addColorStop(0.55, 'rgba(74, 222, 128, 0.72)');
      rg.addColorStop(1.0, 'rgba(21, 128, 61, 0.0)');
      g.fillStyle = rg;
      g.beginPath();
      g.moveTo(98, 26);
      g.quadraticCurveTo(96, 86, 34, 98);
      g.quadraticCurveTo(32, 38, 98, 26);
      g.fill();
      g.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      g.lineWidth = 2.6;
      g.beginPath();
      g.moveTo(36, 96);
      g.lineTo(88, 36);
      g.stroke();
    });

    var arcaneSigil = makeSmoothSpellTex(THREE, S, function (g) {
      var rg = g.createRadialGradient(64, 64, 4, 64, 64, 58);
      rg.addColorStop(0.0, 'rgba(243, 232, 255, 0.96)');
      rg.addColorStop(0.38, 'rgba(167, 139, 250, 0.70)');
      rg.addColorStop(0.75, 'rgba(59, 130, 246, 0.34)');
      rg.addColorStop(1.0, 'rgba(30, 27, 75, 0.0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(64, 64, 58, 0, Math.PI * 2);
      g.fill();

      g.strokeStyle = 'rgba(233, 213, 255, 0.92)';
      g.lineWidth = 2.8;
      g.beginPath();
      g.arc(64, 64, 38, 0, Math.PI * 2);
      g.stroke();
      g.strokeRect(38, 38, 52, 52);
      g.save();
      g.translate(64, 64);
      g.rotate(Math.PI / 4);
      g.strokeRect(-26, -26, 52, 52);
      g.restore();
    });

    var bladeSlash = makeSmoothSpellTex(THREE, S, function (g) {
      var lg = g.createLinearGradient(18, 18, 110, 110);
      lg.addColorStop(0.0, 'rgba(167, 243, 208, 0.0)');
      lg.addColorStop(0.5, 'rgba(255, 255, 255, 0.98)');
      lg.addColorStop(1.0, 'rgba(52, 211, 153, 0.0)');
      g.fillStyle = lg;
      g.beginPath();
      g.arc(54, 74, 46, -Math.PI * 0.65, Math.PI * 0.15, false);
      g.arc(46, 80, 42, Math.PI * 0.15, -Math.PI * 0.65, true);
      g.closePath();
      g.fill();
    });

    var softLockBracket = makeSmoothSpellTex(THREE, S, function (g) {
      g.strokeStyle = 'rgba(254, 240, 138, 0.94)';
      g.lineWidth = 4.2;
      g.lineCap = 'round';
      var corners = [[22, 42, 22, 22, 42, 22], [86, 22, 106, 22, 106, 42], [22, 86, 22, 106, 42, 106], [86, 106, 106, 106, 106, 86]];
      corners.forEach(function (c) {
        g.beginPath();
        g.moveTo(c[0], c[1]); g.lineTo(c[2], c[3]); g.lineTo(c[4], c[5]);
        g.stroke();
      });
      g.beginPath();
      g.arc(64, 64, 5, 0, Math.PI * 2);
      g.fillStyle = 'rgba(255, 255, 255, 0.92)';
      g.fill();
    });

    var hardLockBracket = makeSmoothSpellTex(THREE, S, function (g) {
      g.strokeStyle = 'rgba(255, 30, 45, 0.96)';
      g.lineWidth = 5.0;
      g.beginPath();
      g.arc(64, 64, 42, 0, Math.PI * 2);
      g.stroke();

      g.strokeStyle = 'rgba(253, 224, 71, 0.96)';
      g.lineWidth = 3.5;
      for (var i = 0; i < 4; i++) {
        var a = (i / 4) * Math.PI * 2;
        g.beginPath();
        g.moveTo(64 + Math.cos(a) * 30, 64 + Math.sin(a) * 30);
        g.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
        g.stroke();
      }
      g.fillStyle = 'rgba(255, 30, 45, 0.98)';
      g.beginPath();
      g.arc(64, 64, 6, 0, Math.PI * 2);
      g.fill();
    });

    vcState.smoothAtlas = {
      flame: flame,
      shield: shield,
      spark: spark,
      healCross: healCross,
      healLeaf: healLeaf,
      arcaneSigil: arcaneSigil,
      bladeSlash: bladeSlash,
      softLockBracket: softLockBracket,
      hardLockBracket: hardLockBracket
    };
    return vcState.smoothAtlas;
  }

  /* ==========================================================================
   * 2. VOLUMETRIC 3D SPELL MESH UPGRADES ON PixelSkillVfxSystem
   * ========================================================================== */
  function resolveElemColors(elem, overrideHex) {
    if (overrideHex !== undefined && overrideHex !== null && overrideHex !== 0xffffff) {
      return { core: 0xffffff, mid: overrideHex, rim: overrideHex };
    }
    if (elem === 'FIRE') return { core: 0xfffbeb, mid: 0xf97316, rim: 0xdc2626 };
    if (elem === 'LIGHTNING') return { core: 0xffffff, mid: 0x38bdf8, rim: 0x1d4ed8 };
    if (elem === 'HEAL' || elem === 'LIFE' || elem === 'LEAF' || elem === 'WATER') {
      return { core: 0xfef9c3, mid: 0x4ade80, rim: 0xfacc15 };
    }
    if (elem === 'SHIELD' || elem === 'TANK') return { core: 0xfef08a, mid: 0xf59e0b, rim: 0xef4444 };
    if (elem === 'PHYSICAL' || elem === 'BLEED' || elem === 'VENOM') return { core: 0xecfdf5, mid: 0x34d399, rim: 0x059669 };
    return { core: 0xf5f3ff, mid: 0xa78bfa, rim: 0x6366f1 };
  }

  function installVolumetricVfxPatches() {
    var WorldMod = root.LFGWorld;
    var T = root.THREE;
    if (!WorldMod || !T || WorldMod.__v090VolumetricVfxPatched) return;
    WorldMod.__v090VolumetricVfxPatched = true;

    var smoothAtlas = buildRealisticSpellAtlas(T);
    WorldMod.createPixelVfxAtlas = function (THREE_arg) {
      return buildRealisticSpellAtlas(THREE_arg || T);
    };

    var origCreateTg = WorldMod.createTelegraphMesh;
    if (typeof origCreateTg === 'function') {
      WorldMod.createTelegraphMesh = function (THREE_arg, tg) {
        var grp = origCreateTg.call(this, THREE_arg || T, tg);
        var gy = sampleOpenWorldY(vcState.world, tg && tg.x, tg && tg.z);
        if (gy !== 0 && grp && grp.userData && grp.userData.floorDecal) {
          grp.userData.floorDecal.position.y = gy + 0.045;
        }
        return grp;
      };
    }

    var origCreateGz = WorldMod.createGroundZoneMesh;
    if (typeof origCreateGz === 'function') {
      WorldMod.createGroundZoneMesh = function (THREE_arg, zn, atlasArg) {
        var grp = origCreateGz.call(this, THREE_arg || T, zn, smoothAtlas || atlasArg);
        var gy = sampleOpenWorldY(vcState.world, zn && zn.x, zn && zn.z);
        if (grp && grp.position) grp.position.y = gy + 0.045;
        return grp;
      };
    }

    if (WorldMod.PixelSkillVfxSystem && WorldMod.PixelSkillVfxSystem.prototype) {
      var VP = WorldMod.PixelSkillVfxSystem.prototype;

      var origLockUpdate = VP.updateTargetLockBracket;
      if (typeof origLockUpdate === 'function') {
        VP.updateTargetLockBracket = function (selUnit, isHardLocked, clockTime) {
          this.atlas = smoothAtlas;
          origLockUpdate.call(this, selUnit, isHardLocked, clockTime);
          if (selUnit && selUnit.hp > 0 && this.lockBracketSprite && this.lockRingFloor) {
            var ux = selUnit._renderX !== undefined ? selUnit._renderX : selUnit.x;
            var uz = selUnit._renderZ !== undefined ? selUnit._renderZ : selUnit.z;
            var gy = sampleOpenWorldY(vcState.world, ux, uz);
            if (gy !== 0) {
              this.lockBracketSprite.position.y += gy;
              this.lockRingFloor.position.y = gy + 0.048;
            }
          }
        };
      }

      VP.spawnRangedPixelBlast = function (ev, opScale) {
        var THREE = this.THREE || T;
        this.atlas = smoothAtlas;
        var w = vcState.world;
        var ox = ev.origin ? ev.origin.x : 0;
        var oz = ev.origin ? ev.origin.z : 0;
        var baseOy = sampleOpenWorldY(w, ox, oz);
        var oy = (ev.origin && ev.origin.y !== undefined ? ev.origin.y : 1.32) + baseOy;

        var tx = ev.target ? ev.target.x : ox;
        var tz = ev.target ? ev.target.z : oz - 5.0;
        var baseTy = sampleOpenWorldY(w, tx, tz);
        var ty = (ev.target && ev.target.y !== undefined ? ev.target.y : 1.22) + baseTy;

        var elem = ev.element || 'FIRE';
        var cols = resolveElemColors(elem, ev.colorHex);
        var tex = this._pickAtlasTex(elem);
        var scaleOp = opScale !== undefined ? opScale : 1.0;

        var muzzle = new THREE.Sprite(new THREE.SpriteMaterial({
          map: tex, color: cols.mid, transparent: true, opacity: 0.90 * scaleOp,
          blending: THREE.AdditiveBlending, depthWrite: false
        }));
        muzzle.position.set(ox, oy, oz);
        muzzle.scale.set(0.75, 0.75, 1);
        this.rootGroup.add(muzzle);
        this.activeItems.push({ kind: 'POP_SPRITE', obj: muzzle, life: 0.16, maxLife: 0.16, startSc: 0.5, endSc: 1.25, baseOp: 0.90 * scaleOp, riseY: 0 });

        var boltGrp = new THREE.Group();
        boltGrp.position.set(ox, oy, oz);

        var coreGeo = getSharedGeo('vfx_sphere_core', function () { return new THREE.SphereGeometry(0.16, 12, 10); });
        var shellGeo = getSharedGeo('vfx_sphere_shell', function () { return new THREE.SphereGeometry(0.28, 12, 10); });
        var wakeGeo = getSharedGeo('vfx_wake_cone', function () {
          var g = new THREE.ConeGeometry(0.22, 1.15, 10, 1, true);
          g.rotateX(-Math.PI * 0.5);
          g.translate(0, 0, -0.56);
          return g;
        });

        var coreMesh = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({
          color: cols.core, transparent: true, opacity: 0.96 * scaleOp, blending: THREE.AdditiveBlending, depthWrite: false
        }));
        var shellMesh = new THREE.Mesh(shellGeo, new THREE.MeshBasicMaterial({
          color: cols.mid, transparent: true, opacity: 0.55 * scaleOp, blending: THREE.AdditiveBlending, depthWrite: false
        }));
        var wakeMesh = new THREE.Mesh(wakeGeo, new THREE.MeshBasicMaterial({
          color: cols.mid, transparent: true, opacity: 0.42 * scaleOp, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
        }));
        var haloSp = new THREE.Sprite(new THREE.SpriteMaterial({
          map: tex, color: cols.mid, transparent: true, opacity: 0.85 * scaleOp, blending: THREE.AdditiveBlending, depthWrite: false
        }));
        haloSp.scale.set(0.95, 0.95, 1);

        boltGrp.add(coreMesh, shellMesh, wakeMesh, haloSp);
        boltGrp.lookAt(tx, ty, tz);

        var trailSprites = [];
        for (var i = 1; i <= 3; i++) {
          var tr = new THREE.Sprite(new THREE.SpriteMaterial({
            map: tex, color: cols.rim, transparent: true, opacity: (0.62 - i * 0.14) * scaleOp,
            blending: THREE.AdditiveBlending, depthWrite: false
          }));
          var tsc = 0.72 - i * 0.14;
          tr.scale.set(tsc, tsc, 1);
          boltGrp.add(tr);
          trailSprites.push(tr);
        }

        var dist = Math.max(0.5, Math.hypot(tx - ox, tz - oz));
        var travelDur = Math.min(0.34, Math.max(0.11, dist / 34.0));

        this.rootGroup.add(boltGrp);
        this.activeItems.push({
          kind: 'PROJECTILE',
          obj: boltGrp,
          trail: trailSprites,
          ox: ox, oy: oy, oz: oz,
          tx: tx, ty: ty, tz: tz,
          arcLift: ev.arcLift !== undefined ? ev.arcLift : (elem === 'FIRE' ? 0.36 : 0.12),
          element: elem,
          colorHex: cols.mid,
          opScale: scaleOp,
          life: travelDur,
          maxLife: travelDur
        });
      };

      VP.spawnTargetPixelBurst = function (pt, element, colorHex, opScale, scaleMult) {
        if (!pt) return;
        var THREE = this.THREE || T;
        this.atlas = smoothAtlas;
        var cols = resolveElemColors(element || 'FIRE', colorHex);
        var tex = this._pickAtlasTex(element || 'FIRE');
        var sm = scaleMult || 1.0;
        var scaleOp = opScale !== undefined ? opScale : 1.0;
        var gy = sampleOpenWorldY(vcState.world, pt.x, pt.z);
        var py = (pt.y !== undefined ? pt.y : (1.15 + gy));

        var grp = new THREE.Group();
        grp.position.set(pt.x, py, pt.z);

        var ringGeo = getSharedGeo('vfx_impact_torus', function () { return new THREE.TorusGeometry(0.45, 0.035, 8, 24); });
        var shockRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({
          color: cols.mid, transparent: true, opacity: 0.78 * scaleOp, blending: THREE.AdditiveBlending, depthWrite: false
        }));
        shockRing.rotation.x = Math.PI * 0.5;
        this.rootGroup.add(shockRing);
        shockRing.position.set(pt.x, py, pt.z);
        this.activeItems.push({ kind: 'POP_SPRITE', obj: shockRing, life: 0.24, maxLife: 0.24, startSc: 0.5 * sm, endSc: 2.1 * sm, baseOp: 0.78 * scaleOp, riseY: 0 });

        var burstParts = [];
        var count = (scaleOp < 0.3) ? 3 : 6;
        for (var i = 0; i < count; i++) {
          var ang = (i / count) * Math.PI * 2;
          var sp = new THREE.Sprite(new THREE.SpriteMaterial({
            map: tex, color: i % 2 === 0 ? cols.core : cols.mid, transparent: true, opacity: 0.92 * scaleOp,
            blending: THREE.AdditiveBlending, depthWrite: false
          }));
          var sc = (0.64 + (i % 2) * 0.24) * sm;
          sp.scale.set(sc, sc, 1);
          grp.add(sp);
          burstParts.push({
            sp: sp,
            vx: Math.cos(ang) * (1.9 + (i % 2) * 0.8) * sm,
            vy: (1.4 + (i % 3) * 0.75) * sm,
            vz: Math.sin(ang) * (1.9 + (i % 2) * 0.8) * sm,
            baseSc: sc
          });
        }
        this.rootGroup.add(grp);
        this.activeItems.push({ kind: 'BURST', obj: grp, parts: burstParts, baseOp: 0.92 * scaleOp, life: 0.32, maxLife: 0.32 });
      };

      var origHealTether = VP.spawnHealTetherArc;
      if (typeof origHealTether === 'function') {
        VP.spawnHealTetherArc = function (ev, opScale) {
          this.atlas = smoothAtlas;
          var w = vcState.world;
          var patchedEv = Object.assign({}, ev);
          if (ev.origin) {
            var oyOff = sampleOpenWorldY(w, ev.origin.x, ev.origin.z);
            patchedEv.origin = { x: ev.origin.x, y: (ev.origin.y !== undefined ? ev.origin.y : 1.38) + oyOff, z: ev.origin.z };
          }
          if (ev.target) {
            var tyOff = sampleOpenWorldY(w, ev.target.x, ev.target.z);
            patchedEv.target = { x: ev.target.x, y: (ev.target.y !== undefined ? ev.target.y : 1.18) + tyOff, z: ev.target.z };
          }
          var beforeLen = this.activeItems.length;
          origHealTether.call(this, patchedEv, opScale);
          if (this.activeItems.length > beforeLen && ev.target) {
            var added = this.activeItems[this.activeItems.length - 1];
            if (added && added.ring) {
              added.ring.position.y = sampleOpenWorldY(w, ev.target.x, ev.target.z) + 0.05;
            }
          }
        };
      }

      var origCone = VP.spawnDirectionalPixelCone;
      if (typeof origCone === 'function') {
        VP.spawnDirectionalPixelCone = function (ev, opScale) {
          this.atlas = smoothAtlas;
          var beforeLen = this.activeItems.length;
          origCone.call(this, ev, opScale);
          if (this.activeItems.length > beforeLen && ev && ev.origin) {
            var added = this.activeItems[this.activeItems.length - 1];
            if (added && added.obj) {
              added.obj.position.y = sampleOpenWorldY(vcState.world, ev.origin.x, ev.origin.z) + 0.06;
            }
          }
        };
      }

      var origShield = VP.spawnSelfRadialPixelShield;
      if (typeof origShield === 'function') {
        VP.spawnSelfRadialPixelShield = function (ev, opScale) {
          this.atlas = smoothAtlas;
          var beforeLen = this.activeItems.length;
          origShield.call(this, ev, opScale);
          if (this.activeItems.length > beforeLen && ev && ev.origin) {
            var added = this.activeItems[this.activeItems.length - 1];
            if (added && added.obj) {
              added.obj.position.y = sampleOpenWorldY(vcState.world, ev.origin.x, ev.origin.z) + 0.05;
            }
          }
        };
      }
    }

    var liveMgr = (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr) ||
                  (root.LFGPatchV085_3D && root.LFGPatchV085_3D.state && root.LFGPatchV085_3D.state.worldMgr);
    if (liveMgr && liveMgr.wTex) {
      liveMgr.wTex.pixelAtlas = smoothAtlas;
      if (liveMgr.pixelVfx) liveMgr.pixelVfx.atlas = smoothAtlas;
    }
  }

  /* ==========================================================================
   * 3. STAGE 2 STYLES: 360-DEG COMPASS, TOPOGRAPHIC MAP & CORNER MINI-MAP RADAR
   * ========================================================================== */
  function injectCompassAndMapStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v090-compass-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v090-compass-styles';
    st.textContent = [
      /* 1. Slimmed Cardinal MMORPG Compass Ribbon (Zero Numeric Degree Clutter!) */
      '#compass-ribbon {',
      '  position: fixed !important; top: 6px !important; left: 50% !important; transform: translateX(-50%) !important;',
      '  width: min(42vw, 415px) !important; height: 24px !important;',
      '  background: linear-gradient(180deg, rgba(16,14,26,0.94), rgba(8,7,15,0.88)) !important;',
      '  border: 1.5px solid rgba(212,175,55,0.62) !important; border-radius: 12px !important;',
      '  box-shadow: 0 4px 14px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,248,220,0.16) !important;',
      '  overflow: hidden !important; cursor: pointer; pointer-events: auto !important;',
      '}',
      '#focused-quest-pill {',
      '  top: 33px !important; padding: 2.5px 11px !important; font-size: 10.2px !important;',
      '  box-shadow: 0 3px 10px rgba(0,0,0,0.72) !important; white-space: nowrap; max-width: min(74vw, 520px);',
      '  overflow: hidden; text-overflow: ellipsis;',
      '}',
      /* STEP 9A FIX: Top-Center Target Crest & Non-Overlapping Event Toast (100% Clear of Right Vertical Skill Rail!) */
      'body #boss-hud {',
      '  top: 56px !important; left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
      '  width: min(268px, 42vw) !important; z-index: 8 !important;',
      '}',
      'body #combat-toast {',
      '  top: 58px !important; left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
      '  max-width: min(440px, 64vw) !important; text-align: center !important; z-index: 10 !important;',
      '  background: linear-gradient(180deg, rgba(20,16,32,0.95), rgba(11,9,20,0.96)) !important;',
      '  border: 1.5px solid rgba(212,175,55,0.68) !important; border-radius: 9px !important;',
      '  box-shadow: 0 6px 18px rgba(0,0,0,0.85) !important; padding: 5px 12px !important;',
      '}',
      'body.v100-target-crest-up #combat-toast { top: 124px !important; }',
      'body #upgrade-equip-toast-btn { top: 46px !important; right: 74px !important; }',

      '#v090-compass-overlay {',
      '  position: absolute; inset: 0; pointer-events: none; overflow: hidden;',
      '}',
      '.v100-cmp-deg-minor {',
      '  position: absolute; bottom: 0; width: 1px; height: 4px; background: rgba(148,163,184,0.30); transform: translateX(-50%);',
      '}',
      '.v090-cmp-tick {',
      '  position: absolute; top: 4px; transform: translateX(-50%);',
      '  font-size: 9.8px; font-weight: 900; color: #cbd5e1; letter-spacing: 0.5px;',
      '  font-family: Georgia, serif; text-shadow: 0 1px 3px #000;',
      '}',
      '.v090-cmp-tick.north { color: #fde047; font-size: 11px; text-shadow: 0 0 8px rgba(250,204,21,0.7), 0 1px 3px #000; }',
      '.v090-cmp-pin {',
      '  position: absolute; top: 2px; transform: translateX(-50%);',
      '  display: inline-flex; align-items: center; gap: 3px; white-space: nowrap;',
      '  font-size: 8.5px; font-weight: 900; padding: 1px 5px; border-radius: 6px;',
      '  background: rgba(9, 8, 20, 0.90); border: 1px solid currentColor;',
      '  box-shadow: 0 2px 6px rgba(0,0,0,0.85); z-index: 2;',
      '}',
      '#v090-cmp-center-notch {',
      '  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);',
      '  width: 0; height: 0; border-left: 4.5px solid transparent; border-right: 4.5px solid transparent;',
      '  border-bottom: 5px solid #fde047; z-index: 3;',
      '}',

      /* 2. ESO Cartographic World Map Interactive Viewport */
      '#v086-world-map-modal .modal-card {',
      '  max-width: min(960px, 96vw) !important; padding: 10px 12px !important; gap: 8px !important;',
      '  background: linear-gradient(180deg, rgba(19,16,28,0.98), rgba(11,9,18,0.99)) !important;',
      '  border: 2px solid rgba(212,175,55,0.68) !important;',
      '}',
      '#v100-carto-stage {',
      '  position: relative; width: 100%; height: min(60vh, 480px); min-height: 260px;',
      '  border-radius: 10px; overflow: hidden; background: #0b1420;',
      '  border: 1.5px solid rgba(212,175,55,0.58); box-shadow: inset 0 0 28px rgba(0,0,0,0.85);',
      '  touch-action: none; cursor: grab;',
      '}',
      '#v100-carto-stage.dragging { cursor: grabbing; }',
      '#v100-carto-stage.waypoint-arm { cursor: crosshair; }',
      '#v100-carto-canvas { width: 100%; height: 100%; display: block; }',
      '#v100-carto-controls {',
      '  position: absolute; top: 8px; right: 8px; display: flex; flex-direction: column; gap: 4px; z-index: 3;',
      '}',
      '#v100-carto-controls .btn { padding: 4px 8px; font-size: 11px; min-width: 32px; text-align: center; }',
      '#v100-carto-legend {',
      '  position: absolute; bottom: 7px; left: 8px; display: flex; gap: 4px; flex-wrap: wrap; z-index: 3;',
      '}',
      '.v100-leg-chip {',
      '  background: rgba(11,10,22,0.88); border: 1px solid rgba(212,175,55,0.42); color: #e2e8f0;',
      '  border-radius: 7px; padding: 2px 6px; font-size: 9.5px; font-weight: 800; cursor: pointer;',
      '  display: inline-flex; align-items: center; gap: 4px;',
      '}',
      '.v100-leg-chip.off { opacity: 0.42; border-color: rgba(148,163,184,0.25); }',
      '#v100-carto-tooltip, #v100-settings-map-tooltip {',
      '  position: absolute; pointer-events: none; display: none; z-index: 5;',
      '  background: rgba(12,10,24,0.96); border: 1.5px solid #facc15; border-radius: 8px;',
      '  padding: 5px 8px; font-size: 10.5px; color: #f8fafc; max-width: 248px;',
      '  box-shadow: 0 6px 18px rgba(0,0,0,0.85);',
      '}',

      /* 3. STEP 9A FIX: Upward-Expanding Mini-Map Docked in Column Above [Potion] (Above [DODGE/BLOCK] & [ATK]!) */
      '#v100-minimap-widget {',
      '  position: fixed; top: auto !important; bottom: 128px !important; right: 76px !important;',
      '  width: 126px; height: 126px; z-index: 7;',
      '  border-radius: 12px; overflow: hidden; pointer-events: auto;',
      '  background: rgba(10,12,22,0.94); border: 1.5px solid rgba(212,175,55,0.68);',
      '  box-shadow: 0 6px 18px rgba(0,0,0,0.80);',
      '  transition: width 0.18s ease, height 0.18s ease, opacity 0.2s ease;',
      '}',
      '@media (max-height: 480px) {',
      '  #v100-minimap-widget { width: 112px; height: 112px; bottom: 128px !important; right: 74px !important; }',
      '}',
      'body.desktop-mmo-hud #v100-minimap-widget {',
      '  right: auto !important; left: calc(50% + 264px) !important; bottom: 54px !important;',
      '}',
      '#v100-minimap-widget.collapsed {',
      '  width: 104px !important; height: 27px !important; border-radius: 14px !important; cursor: pointer;',
      '  background: linear-gradient(145deg, rgba(24,20,42,0.95), rgba(12,10,22,0.97)) !important;',
      '  border: 1.5px solid #d4af37 !important;',
      '}',
      '#v100-minimap-canvas { width: 100%; height: 100%; display: block; cursor: pointer; }',
      '#v100-minimap-widget.collapsed #v100-minimap-canvas { display: none; }',
      '#v100-minimap-hdr {',
      '  position: absolute; top: 0; left: 0; right: 0; height: 20px;',
      '  display: flex; justify-content: space-between; align-items: center; padding: 0 6px;',
      '  background: linear-gradient(180deg, rgba(9,8,18,0.88), rgba(9,8,18,0.0)); pointer-events: none;',
      '}',
      '#v100-minimap-widget.collapsed #v100-minimap-hdr {',
      '  height: 27px; justify-content: center; gap: 5px; background: transparent; pointer-events: auto; cursor: pointer;',
      '}',
      '#v100-minimap-coords { font-size: 8.6px; font-weight: 800; color: #fde68a; font-family: Georgia, serif; text-shadow: 0 1px 2px #000; }',
      '#v100-minimap-collapse-btn {',
      '  pointer-events: auto; background: rgba(15,23,42,0.85); color: #fde047;',
      '  border: 1px solid rgba(250,204,21,0.45); border-radius: 4px; font-size: 8.5px;',
      '  font-weight: 900; padding: 0 4px; line-height: 14px; cursor: pointer;',
      '}',
      '#v100-minimap-zoom-row {',
      '  position: absolute; bottom: 3px; right: 4px; display: flex; gap: 2px; z-index: 2;',
      '}',
      '#v100-minimap-widget.collapsed #v100-minimap-zoom-row { display: none; }',
      '#v100-minimap-zoom-row button {',
      '  background: rgba(11,10,22,0.85); color: #e2e8f0; border: 1px solid rgba(212,175,55,0.42);',
      '  border-radius: 4px; font-size: 9px; font-weight: 900; width: 17px; height: 16px; padding: 0; cursor: pointer;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * 4. REAL HEIGHTMAP TOPOGRAPHIC REGIONAL MAP BAKER (512x512 CACHED PER REGION)
   * ========================================================================== */
  function bakeRegionalTopographicCanvas(regionId) {
    if (vcState.topoCache[regionId]) return vcState.topoCache[regionId];
    var OW = root.LFGOpenWorld;
    if (!OW || !OW.REGION_SPECS || typeof OW.getTerrainHeight !== 'function') return null;

    var spec = OW.REGION_SPECS[regionId] || OW.REGION_SPECS.REG_01_ASHENHOLD_BASIN;
    var P = spec.pal;
    var SZ = TOPO_SIZE;
    var cv = document.createElement('canvas');
    cv.width = SZ;
    cv.height = SZ;
    var ctx = cv.getContext('2d');
    var im = ctx.createImageData(SZ, SZ);
    var d = im.data;

    var eps = 1.25;
    var worldSpan = WORLD_HALF * 2.0; /* 260m */

    for (var py = 0; py < SZ; py++) {
      var wz = ((py / (SZ - 1)) - 0.5) * worldSpan;
      for (var px = 0; px < SZ; px++) {
        var wx = ((px / (SZ - 1)) - 0.5) * worldSpan;
        var h  = OW.getTerrainHeight(regionId, wx, wz);
        var hE = OW.getTerrainHeight(regionId, wx + eps, wz);
        var hS = OW.getTerrainHeight(regionId, wx, wz + eps);
        var dx = (hE - h) / eps;
        var dz = (hS - h) / eps;
        var slope = Math.hypot(dx, dz);

        /* NW Cartographic Hillshade (light from upper-left: lx = -0.62, lz = -0.62, ly = 0.48) */
        var nx = -dx * 1.45, ny = 1.0, nz = -dz * 1.45;
        var nInv = 1.0 / Math.hypot(nx, ny, nz);
        nx *= nInv; ny *= nInv; nz *= nInv;
        var shade = nx * (-0.58) + ny * 0.58 + nz * (-0.57);
        shade = Math.max(0.46, Math.min(1.28, shade * 1.16 + 0.24));

        var rad = Math.hypot(wx, wz);
        var roadD = OW.getRoadDistance(spec, wx, wz);

        /* Warm Cartographic Parchment + Biome Tint */
        var cr, cg, cb;
        var underBridge = spec.hasSouthRiver && Math.abs(wx) <= 4.35 && wz >= 19.0 && wz <= 34.6;

        if (h < spec.waterLevel && !underBridge) {
          /* Deep & Shallow Cartographic Water + Coastal Ripple Lines */
          var depth = Math.min(1.0, Math.max(0.0, (spec.waterLevel - h) / 1.4));
          cr = 44 - depth * 20;
          cg = 108 - depth * 36;
          cb = 138 - depth * 28;
          var shoreBand = Math.abs((spec.waterLevel - h) * 7.0 - Math.round((spec.waterLevel - h) * 7.0));
          if (depth < 0.45 && shoreBand < 0.11) {
            cr += 28; cg += 34; cb += 32;
          }
          shade = 1.0;
        } else {
          /* Blend real biome palette with warm ESO map parchment (214, 194, 152) */
          var altT = Math.max(0.0, Math.min(1.0, (h + 0.5) / 6.5));
          var br = P.lowGrass[0] + (P.highGrass[0] - P.lowGrass[0]) * altT;
          var bg = P.lowGrass[1] + (P.highGrass[1] - P.lowGrass[1]) * altT;
          var bb = P.lowGrass[2] + (P.highGrass[2] - P.lowGrass[2]) * altT;

          /* Parchment cartographic wash (42% parchment + 58% biome relief) */
          cr = br * 0.58 + 206 * 0.42;
          cg = bg * 0.58 + 186 * 0.42;
          cb = bb * 0.58 + 146 * 0.42;

          /* Cliff / Mountain Slope Hachure Darkening */
          if (slope > 0.34) {
            var rk = Math.min(1.0, (slope - 0.34) / 0.65);
            cr = cr * (1 - rk) + (P.cliffRock[0] * 0.7 + 44) * rk;
            cg = cg * (1 - rk) + (P.cliffRock[1] * 0.7 + 38) * rk;
            cb = cb * (1 - rk) + (P.cliffRock[2] * 0.7 + 32) * rk;
          }

          /* Stepped Topographic Contour Lines every 1.25m of elevation! */
          if (rad > 23.6 && roadD > 3.6) {
            var cStep = h / 1.25;
            var cDist = Math.abs(cStep - Math.round(cStep));
            var cWidth = Math.max(0.035, Math.min(0.14, slope * 0.19));
            if (cDist < cWidth) {
              var ink = 0.74;
              cr *= ink; cg *= ink; cb *= ink;
            }
          }

          /* Graded Overland Highways & Dark-Brown Cartographic Road Casing */
          if (roadD < 4.3 && rad > 21.2) {
            if (roadD > 3.15) {
              /* Crisp dark road border ink */
              cr = 74; cg = 56; cb = 38;
            } else {
              /* Warm ochre/cobble road surface */
              var centerPav = 1.0 - Math.min(1.0, roadD / 3.15);
              cr = 188 + centerPav * 34;
              cg = 158 + centerPav * 30;
              cb = 112 + centerPav * 24;
            }
            shade = Math.max(0.92, shade);
          }

          /* South Stone Bridge Deck */
          if (underBridge) {
            if (Math.abs(wx) > 2.75) {
              cr = 72; cg = 66; cb = 58;
            } else {
              cr = 216; cg = 204; cb = 178;
            }
            shade = 1.04;
          }

          /* Capital City Sanctuary Stone Plaza (r <= 21.4m) */
          if (rad <= 21.6) {
            var grid = ((Math.floor(wx * 0.65) + Math.floor(wz * 0.65)) % 2 === 0) ? 7 : -5;
            cr = 206 + grid;
            cg = 194 + grid;
            cb = 168 + grid;
            shade = 1.0;
          }
        }

        /* Subtle Map Border Vignette Beyond Playable 123.5m Rim */
        var boxMax = Math.max(Math.abs(wx), Math.abs(wz));
        if (boxMax > 118.0) {
          var vig = 1.0 - Math.min(0.48, ((boxMax - 118.0) / 12.0) * 0.48);
          shade *= vig;
        }

        var idx = (py * SZ + px) * 4;
        d[idx]     = Math.max(0, Math.min(255, Math.round(cr * shade)));
        d[idx + 1] = Math.max(0, Math.min(255, Math.round(cg * shade)));
        d[idx + 2] = Math.max(0, Math.min(255, Math.round(cb * shade)));
        d[idx + 3] = 255;
      }
    }
    ctx.putImageData(im, 0, 0);

    /* Vector Architectural Overlay Baked onto Topographic Map (City Walls, Cathedral, Guildhouses, Outpost, Grid) */
    var w2p = function (val) { return ((val / worldSpan) + 0.5) * SZ; };
    var cx0 = w2p(0), cz0 = w2p(0);
    var wallR = (21.15 / worldSpan) * SZ;

    /* Subtle Cartographic Coordinate Graticule */
    ctx.strokeStyle = 'rgba(42, 32, 20, 0.16)';
    ctx.lineWidth = 1;
    for (var gm = -100; gm <= 100; gm += 50) {
      var gp = w2p(gm);
      ctx.beginPath(); ctx.moveTo(gp, 0); ctx.lineTo(gp, SZ); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, gp); ctx.lineTo(SZ, gp); ctx.stroke();
    }

    /* City Fortification Wall Arcs (leaving 4 cardinal road gates open!) */
    ctx.strokeStyle = '#3b2f22';
    ctx.lineWidth = 4.2;
    var arcSegs = [
      [0.19, 1.38],            /* SE quadrant */
      [1.76, 2.95],            /* SW quadrant */
      [3.33, 4.35],            /* NW quadrant */
      [5.07, 6.09]             /* NE quadrant */
    ];
    for (var ai = 0; ai < arcSegs.length; ai++) {
      ctx.beginPath();
      ctx.arc(cx0, cz0, wallR, arcSegs[ai][0], arcSegs[ai][1]);
      ctx.stroke();
    }

    /* Key Capital City Building Footprints (Cathedral, Guildhouse, Sanctuary, Forge, Hearth) */
    var drawFootprint = function (wx, wz, ww, wh, fillCol) {
      var px = w2p(wx - ww * 0.5), py = w2p(wz - wh * 0.5);
      var pw = (ww / worldSpan) * SZ, ph = (wh / worldSpan) * SZ;
      ctx.fillStyle = fillCol || '#8c785c';
      ctx.strokeStyle = '#2d2318';
      ctx.lineWidth = 1.4;
      ctx.fillRect(px, py, pw, ph);
      ctx.strokeRect(px, py, pw, ph);
    };
    drawFootprint(0, -13.2, 11.6, 4.4, '#7c6548');     /* North Grand Cathedral */
    drawFootprint(-13.8, -3.8, 5.6, 5.6, '#968064');   /* West Tudor Guildhouse */
    drawFootprint(13.8, -3.8, 5.6, 5.6, '#968064');    /* East Sanctuary Pavilion */
    drawFootprint(4.5, -2.5, 3.4, 3.4, '#a16207');     /* Armory Forge */
    drawFootprint(-7.2, 52.0, 4.0, 4.0, '#78644c');    /* Outskirts Roadside Watchtower */

    vcState.topoCache[regionId] = cv;
    return cv;
  }

  /* ==========================================================================
   * 5. COLLECT REGIONAL POIS & DRAW CRISP MMORPG VECTOR PINS + PLAYER CONE
   * ========================================================================== */
  function getCameraForwardYawRad() {
    var cam = vcState.camera || (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera);
    var w = resolveWorld();
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;
    if (cam && cam.matrixWorld && cam.matrixWorld.elements) {
      var me = cam.matrixWorld.elements;
      var fx = -me[8], fz = -me[10];
      if (Math.hypot(fx, fz) > 0.001) {
        /* Compass bearing: North (0, -1) -> 0 rad; East (+1, 0) -> +PI/2; South (0, +1) -> PI */
        return Math.atan2(fx, -fz);
      }
    }
    if (cam && lh) {
      return Math.atan2((lh.x || 0) - cam.position.x, -((lh.z || 0) - cam.position.z));
    }
    return 0;
  }

  function getHeroFacingBearingRad(lh) {
    if (!lh) return getCameraForwardYawRad();
    /* In lfg_engine.js: yaw = 0 faces +Z (South); yaw = PI faces -Z (North); yaw = PI/2 faces +X (East) */
    var vx = lh.vx || 0, vz = lh.vz || 0;
    if (Math.hypot(vx, vz) > 0.25) {
      return Math.atan2(vx, -vz);
    }
    var y = Number(lh.yaw) || 0;
    return Math.atan2(Math.sin(y), -Math.cos(y));
  }

  function collectFullRegionMapPois(regionId) {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var OW = root.LFGOpenWorld;
    var QN = root.LFGQuestsNpcs;
    var OS = root.LFGOverlandSim;
    var P2 = root.LFGPhase2NextGen;
    var Eng = root.LFGEngine;
    var spec = (OW && OW.REGION_SPECS && OW.REGION_SPECS[regionId]) || null;
    var pins = [];

    /* 1. Capital Waystone Shrine */
    if (vcState.filters.shrines) {
      pins.push({
        id: 'shrine_' + regionId,
        kind: 'WAYSHRINE',
        x: -6.2, z: 3.6,
        title: (spec ? spec.cityName : 'Capital') + ' Waystone Shrine',
        sub: 'Click to Fast Travel (0g Out of Combat)',
        color: '#38bdf8',
        fastTravelRegion: regionId,
        prio: 90
      });

      /* Regional 3-Wing Charter Estate */
      if (Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.charterEstates) {
        var estList = Object.values(Eng.WORLD_ATLAS_V070.charterEstates);
        var regEst = estList.find(function (e) { return e && e.regionId === regionId; });
        if (regEst) {
          var estOwned = !!(ss && ss.profile && ss.profile.estates && ss.profile.estates.unlockedEstates && ss.profile.estates.unlockedEstates[regEst.estateId]);
          pins.push({
            id: 'estate_' + regEst.estateId,
            kind: 'ESTATE',
            x: -15.5, z: -10.5,
            title: regEst.name,
            sub: estOwned ? 'Owned 3-Wing Manor -- Click to Enter' : '3-Wing Manor -- Click to Tour in 3D',
            color: '#4ade80',
            estateId: regEst.estateId,
            estateOwned: estOwned,
            prio: 82
          });
        }
      }
    }

    /* 2. Connected Regional Border Gateways */
    if (spec && spec.gates) {
      Object.keys(spec.gates).forEach(function (gk) {
        var gd = spec.gates[gk];
        pins.push({
          id: 'gate_' + gk,
          kind: 'GATE',
          x: gd.x, z: gd.z,
          title: gd.dir + ' Pass -> ' + gd.label,
          sub: gd.recLv + ' -- Connected Overland Border Gate (Click to Zoom Neighbor)',
          color: '#fb923c',
          toRegion: gd.toRegion,
          prio: 75
        });
      });
    }

    /* 3. Physical Cave Delve & Group Dungeon Entrances */
    if (vcState.filters.delves && spec && Array.isArray(spec.worldEntrances)) {
      for (var ei = 0; ei < spec.worldEntrances.length; ei++) {
        var ent = spec.worldEntrances[ei];
        pins.push({
          id: 'ent_' + ent.id,
          kind: ent.kind === 'CAVE' ? 'CAVE' : 'DUNGEON',
          x: ent.x, z: ent.z,
          title: ent.name,
          sub: ent.recLv + (ent.kind === 'CAVE' ? ' -- Overland Cave Delve' : ' -- 4-Hero Group Dungeon'),
          color: ent.kind === 'CAVE' ? '#c084fc' : '#f87171',
          instanceId: ent.instanceId,
          prio: 85
        });
      }
    }

    /* 4. Town & Roadside NPCs (Separate MSQ Gold Solar Crest vs SQ Cyan Scroll vs Turn-In Emerald Check!) */
    if (vcState.filters.quests && QN && QN.REGION_NPCS && Array.isArray(QN.REGION_NPCS[regionId])) {
      var npcs = QN.REGION_NPCS[regionId];
      for (var ni = 0; ni < npcs.length; ni++) {
        var npc = npcs[ni];
        var qi = (QN.getNpcQuestInteraction && ss) ? QN.getNpcQuestInteraction(npc, ss) : null;
        if (qi) {
          var isTurn = (qi.state === 'TURN_IN');
          var isMsq = !!(qi.quest && qi.quest.pinType === 'MSQ');
          pins.push({
            id: 'npc_q_' + npc.npcId,
            kind: isTurn ? 'QUEST_TURNIN' : (isMsq ? 'QUEST_MSQ' : 'QUEST_SQ'),
            x: npc.x, z: npc.z,
            title: (isMsq ? 'Main Quest: ' : 'Side Quest: ') + String(qi.quest ? qi.quest.title : npc.name).replace(/^(?:MSQ|SQ)-\d+:\s*/i, ''),
            sub: (isTurn ? 'Ready to Complete -- Speak to ' : 'Quest Giver: ') + npc.name + ' (' + npc.title + ')',
            color: isTurn ? '#4ade80' : (isMsq ? '#facc15' : '#38bdf8'),
            prio: isTurn ? 118 : (isMsq ? 114 : 88)
          });
        } else if (!npc.patrol) {
          pins.push({
            id: 'npc_' + npc.npcId,
            kind: 'NPC_TOWN',
            x: npc.x, z: npc.z,
            title: npc.name,
            sub: npc.title,
            color: '#e2e8f0',
            prio: 40
          });
        }
      }
    }

    /* 5. Overland Monster Camps & Active Roaming Field Bosses */
    if (vcState.filters.camps) {
      if (w && w.currentRegionId === regionId && Array.isArray(w.enemies)) {
        var campBuckets = {};
        for (var mi = 0; mi < w.enemies.length; mi++) {
          var en = w.enemies[mi];
          if (!en || en.hp <= 0) continue;
          if (en.isBoss) {
            pins.push({
              id: 'boss_' + en.id,
              kind: 'BOSS_SKULL',
              x: en.x || 0, z: en.z || 0,
              title: en.name || 'Regional Field Boss',
              sub: 'Roaming Overland World Boss -- High Relic & XP Bounty',
              color: '#ef4444',
              prio: 92
            });
          } else {
            var bx = Math.round((en.x || 0) / 26.0) * 26;
            var bz = Math.round((en.z || 0) / 26.0) * 26;
            var bk = bx + ':' + bz;
            if (!campBuckets[bk]) {
              campBuckets[bk] = { x: en.x || 0, z: en.z || 0, cnt: 1, nm: en.name || 'Hostile Camp' };
            } else {
              campBuckets[bk].cnt++;
            }
          }
        }
        Object.keys(campBuckets).forEach(function (bk) {
          var cb = campBuckets[bk];
          pins.push({
            id: 'camp_' + bk,
            kind: 'MONSTER_CAMP',
            x: cb.x, z: cb.z,
            title: 'Hostile Camp: ' + cb.nm,
            sub: cb.cnt + ' Active Hostiles in Territory',
            color: '#fb7185',
            prio: 55
          });
        });
      }
    }

    /* 6. Overland Ironbound Treasure Chests (VF6-17: Keep minor harvest rocks off World Map to avoid clutter!) */
    if (vcState.filters.chests) {
      if (P2 && typeof P2.ensureRegionTreasureChests === 'function') {
        var chests = P2.ensureRegionTreasureChests(regionId) || [];
        var nowMs = Date.now();
        for (var ci = 0; ci < chests.length; ci++) {
          var ch = chests[ci];
          if (!ch || nowMs < (ch.respawnAtMs || 0)) continue;
          pins.push({
            id: 'chest_' + ch.id,
            kind: 'CHEST',
            x: ch.x, z: ch.z,
            title: ch.label,
            sub: ch.isGilded ? 'Gilded Coffer -- Guaranteed Epic/Rare Relic + Gold' : 'Overland Treasure Cache -- Unseal with [F]',
            color: '#fbbf24',
            prio: 68
          });
        }
      }
    }

    /* 7. Custom Player Map Waypoint */
    if (vcState.customWaypoint && vcState.customWaypoint.regionId === regionId) {
      pins.push({
        id: 'custom_waypoint',
        kind: 'WAYPOINT',
        x: vcState.customWaypoint.x,
        z: vcState.customWaypoint.z,
        title: 'Custom Adventurer Waypoint',
        sub: 'Tracked on 360 Compass & 3D Sky-Beam (Right-Click Map to Move / Clear)',
        color: '#60a5fa',
        prio: 100
      });
    }

    pins.sort(function (a, b) { return a.prio - b.prio; });
    return pins;
  }

  function drawMapPinSymbol(ctx, kind, px, py, color, scale) {
    var s = scale || 1.0;
    ctx.save();
    ctx.translate(px, py);
    ctx.scale(s, s);

    if (kind === 'QUEST_MSQ') {
      /* Ornate ESO-Inspired Gold Solar Main-Quest Crest (Always Top Layer + High-Visibility Halo!) */
      ctx.fillStyle = 'rgba(250, 204, 21, 0.26)';
      ctx.beginPath(); ctx.arc(0, 0, 14.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      for (var i = 0; i < 8; i++) {
        var a = (i / 8) * Math.PI * 2 - Math.PI * 0.5;
        var rOut = (i % 2 === 0) ? 10.5 : 6.0;
        if (i === 0) ctx.moveTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        else ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, 0, 3.2, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'QUEST_SQ') {
      /* Distinct Sky-Cyan Downward Chevron + Diamond Side-Quest Pin */
      ctx.fillStyle = '#0c192c';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, 9.5); ctx.lineTo(7.5, -2.5); ctx.lineTo(0, 1.5); ctx.lineTo(-7.5, -2.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.arc(0, -5.0, 2.3, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'QUEST_TURNIN') {
      /* Radiant Emerald Turn-In Medallion with Checkmark */
      ctx.fillStyle = '#052e16';
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.arc(0, 0, 8.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#ecfdf5';
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-3.6, 0.2); ctx.lineTo(-0.8, 3.2); ctx.lineTo(4.2, -3.2); ctx.stroke();
    } else if (kind === 'WAYSHRINE') {
      /* ESO Glowing Blue Wayshrine Sanctuary Spire */
      ctx.fillStyle = 'rgba(56,189,248,0.24)';
      ctx.beginPath(); ctx.arc(0, 0, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, -9.5); ctx.lineTo(7.5, 0); ctx.lineTo(0, 9.5); ctx.lineTo(-7.5, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();
    } else if (kind === 'DUNGEON' || kind === 'CAVE') {
      /* Gothic Archway (Crimson Group Dungeon / Violet Cave Delve) */
      ctx.fillStyle = '#140c1c';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(-6.5, 7.5); ctx.lineTo(-6.5, -1.5);
      ctx.arc(0, -1.5, 6.5, Math.PI, 0, false);
      ctx.lineTo(6.5, 7.5); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = color;
      ctx.fillRect(-2.2, 0.5, 4.4, 7.0);
    } else if (kind === 'ESTATE') {
      /* Manor Crest House */
      ctx.fillStyle = '#064e3b';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -8.0); ctx.lineTo(8.0, -1.0); ctx.lineTo(6.0, -1.0);
      ctx.lineTo(6.0, 7.0); ctx.lineTo(-6.0, 7.0); ctx.lineTo(-6.0, -1.0); ctx.lineTo(-8.0, -1.0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else if (kind === 'GATE') {
      /* Twin-Pillar Regional Border Pass */
      ctx.fillStyle = '#1e1610';
      ctx.strokeStyle = '#fb923c';
      ctx.lineWidth = 2.0;
      ctx.fillRect(-7.5, -6.5, 15.0, 13.0);
      ctx.strokeRect(-7.5, -6.5, 15.0, 13.0);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-3.0, -3.5, 6.0, 9.5);
    } else if (kind === 'BOSS_SKULL') {
      /* Field Boss Horned Crimson Emblem */
      ctx.fillStyle = '#450a0a';
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 2.0;
      ctx.beginPath(); ctx.arc(0, 0, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-3.8, -3.8); ctx.lineTo(3.8, 3.8);
      ctx.moveTo(3.8, -3.8); ctx.lineTo(-3.8, 3.8);
      ctx.stroke();
    } else if (kind === 'MONSTER_CAMP') {
      /* Crossed Swords Camp Marker */
      ctx.fillStyle = 'rgba(127,29,29,0.82)';
      ctx.strokeStyle = '#fda4af';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 5.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (kind === 'CHEST') {
      /* Golden Coffer Icon */
      ctx.fillStyle = '#78350f';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-5.2, -3.8, 10.4, 7.6);
      ctx.strokeRect(-5.2, -3.8, 10.4, 7.6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-1.4, -1.2, 2.8, 2.4);
    } else if (kind === 'WAYPOINT') {
      /* Pulsing Azure Adventurer Beacon Diamond */
      ctx.fillStyle = 'rgba(96,165,250,0.32)';
      ctx.beginPath(); ctx.arc(0, 0, 12.0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1d4ed8';
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(0, -9.5); ctx.lineTo(6.5, 0); ctx.lineTo(0, 9.5); ctx.lineTo(-6.5, 0);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = color || '#cbd5e1';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 0, 3.3, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  function drawLiveDirectionalPlayerArrow(ctx, px, py, camBearingRad, heroBearingRad, coneRadiusPx, arrowScale) {
    var sc = arrowScale || 1.0;

    /* 1. Translucent Golden-Cyan Camera Vision Cone (shows where your screen/camera is looking!) */
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(camBearingRad - Math.PI * 0.5);
    var grad = ctx.createRadialGradient(0, 0, 2, 0, 0, coneRadiusPx);
    grad.addColorStop(0.0, 'rgba(253, 224, 71, 0.42)');
    grad.addColorStop(0.65, 'rgba(56, 189, 248, 0.18)');
    grad.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, coneRadiusPx, -0.44, 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    /* 2. Crisp Rotating Hero Direction Chevron Arrow (shows exact walking / facing direction!) */
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(heroBearingRad);
    ctx.scale(sc, sc);

    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#090814';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, -10.5);
    ctx.lineTo(7.4, 7.8);
    ctx.lineTo(0, 3.8);
    ctx.lineTo(-7.4, 7.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -1.5, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  /* ==========================================================================
   * 6. UPGRADED 2-TIER ESO WORLD MAP MODAL (CONTINENT ATLAS + TOPOGRAPHIC ZONE)
   * ========================================================================== */
  var CONTINENT_LAYOUT = {
    REG_01_ASHENHOLD_BASIN:       { x: 482, y: 318, color: '#facc15', short: 'Ashenhold Basin',       sub: 'Ashenhold Sanctuary' },
    REG_02_QADIRAN_GLASS_WASTES:  { x: 804, y: 454, color: '#fb923c', short: 'Qadiran Glass Wastes',  sub: 'Qadira Sun-Spire' },
    REG_03_STEPPE_SALT_HIGHLANDS: { x: 748, y: 214, color: '#38bdf8', short: 'Steppe Highlands',      sub: 'Kurgan Ring' },
    REG_04_REED_FEN_LOWLANDS:     { x: 508, y: 506, color: '#4ade80', short: 'Reed-Fen Lowlands',     sub: 'Reedhaven Foundry' },
    REG_05_FJORD_SUN_PASS:        { x: 416, y: 124, color: '#bae6fd', short: 'Fjord & Sun-Pass',      sub: 'Frostbridge' },
    REG_06_TIDAL_HARBOR_REACH:    { x: 206, y: 412, color: '#2dd4bf', short: 'Tidal Harbor Reach',    sub: 'Thalassa Harbor' }
  };

  var CONTINENT_ROADS = [
    ['REG_01_ASHENHOLD_BASIN', 'REG_05_FJORD_SUN_PASS',       440, 218],
    ['REG_01_ASHENHOLD_BASIN', 'REG_03_STEPPE_SALT_HIGHLANDS', 612, 248],
    ['REG_01_ASHENHOLD_BASIN', 'REG_04_REED_FEN_LOWLANDS',     486, 412],
    ['REG_01_ASHENHOLD_BASIN', 'REG_06_TIDAL_HARBOR_REACH',    336, 356],
    ['REG_03_STEPPE_SALT_HIGHLANDS', 'REG_05_FJORD_SUN_PASS',  586, 146],
    ['REG_03_STEPPE_SALT_HIGHLANDS', 'REG_02_QADIRAN_GLASS_WASTES', 794, 334],
    ['REG_04_REED_FEN_LOWLANDS', 'REG_02_QADIRAN_GLASS_WASTES', 658, 494],
    ['REG_04_REED_FEN_LOWLANDS', 'REG_06_TIDAL_HARBOR_REACH',  344, 482]
  ];

  /* Continent-Wide Dungeons, Delves & 4 Pinnacle Grand Trials (LFG-ENV-001) */
  var CONTINENT_LANDMARKS = [
    { x: 454, y: 268, kind: 'DUNGEON', color: '#f87171', reg: 'REG_01_ASHENHOLD_BASIN', title: 'The Sunken Reliquary (4-Hero Dungeon)', sub: 'Ashenhold Basin -- Lv.5+ Group Dungeon' },
    { x: 398, y: 294, kind: 'CAVE',    color: '#c084fc', reg: 'REG_01_ASHENHOLD_BASIN', title: 'Bell-Crypt Grotto (Overland Cave)',     sub: 'Ashenhold Basin -- Lv.3+ Cave Delve' },
    { x: 548, y: 286, kind: 'DUNGEON', color: '#facc15', reg: 'REG_01_ASHENHOLD_BASIN', title: 'First-Bell Sanctum (Grand Trial I)',    sub: 'Pinnacle 8-Beat Raid -- Ashenhold Heartland' },
    { x: 742, y: 492, kind: 'CAVE',    color: '#c084fc', reg: 'REG_02_QADIRAN_GLASS_WASTES', title: 'Smoked-Copper Delve (Cave)',       sub: 'Qadiran Glass Wastes -- Lv.14+ Delve' },
    { x: 866, y: 404, kind: 'DUNGEON', color: '#facc15', reg: 'REG_02_QADIRAN_GLASS_WASTES', title: 'Solar Astrolabe Spire (Grand Trial II)', sub: 'Pinnacle Raid -- Qadiran Glass Wastes' },
    { x: 822, y: 176, kind: 'DUNGEON', color: '#f87171', reg: 'REG_03_STEPPE_SALT_HIGHLANDS', title: 'Fulgurite Crag Keep (Dungeon)',   sub: 'Steppe & Salt Highlands -- Lv.24+ Dungeon' },
    { x: 682, y: 184, kind: 'CAVE',    color: '#c084fc', reg: 'REG_03_STEPPE_SALT_HIGHLANDS', title: 'Salt-Wind Cavern (Cave)',         sub: 'Steppe & Salt Highlands -- Lv.20+ Delve' },
    { x: 576, y: 542, kind: 'DUNGEON', color: '#f87171', reg: 'REG_04_REED_FEN_LOWLANDS', title: 'Songsmith Iron Ziggurat (Dungeon)',   sub: 'Reed-Fen Lowlands -- Lv.28+ Dungeon' },
    { x: 444, y: 534, kind: 'CAVE',    color: '#c084fc', reg: 'REG_04_REED_FEN_LOWLANDS', title: 'Bog-Lantern Hollow (Cave)',           sub: 'Reed-Fen Lowlands -- Lv.25+ Delve' },
    { x: 348, y: 92,  kind: 'DUNGEON', color: '#facc15', reg: 'REG_05_FJORD_SUN_PASS', title: 'Rime-Titan Bastion (Grand Trial III)',   sub: 'Pinnacle Raid -- Fjord & Sun-Pass' },
    { x: 484, y: 106, kind: 'CAVE',    color: '#c084fc', reg: 'REG_05_FJORD_SUN_PASS', title: 'Hrim-Claw Ice Grotto (Cave)',            sub: 'Fjord & Sun-Pass -- Lv.35+ Delve' },
    { x: 148, y: 356, kind: 'DUNGEON', color: '#facc15', reg: 'REG_06_TIDAL_HARBOR_REACH', title: 'Abyssal Sea-Bell Vault (Grand Trial IV)', sub: 'Pinnacle Raid -- Tidal Harbor Reach' },
    { x: 224, y: 472, kind: 'CAVE',    color: '#c084fc', reg: 'REG_06_TIDAL_HARBOR_REACH', title: 'Corsair Tide-Cave (Cave)',           sub: 'Tidal Harbor Reach -- Lv.38+ Delve' }
  ];

  function ensureContinentBaseCanvas() {
    if (vcState.continentCanvas) return vcState.continentCanvas;
    var W = 1024, H = 640;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var g = cv.getContext('2d');

    /* 1. Aged ESO Parchment Ocean & Nautical Rhumb Grid */
    var seaG = g.createRadialGradient(W * 0.50, H * 0.48, 80, W * 0.50, H * 0.50, W * 0.72);
    seaG.addColorStop(0.0, '#1f4258');
    seaG.addColorStop(0.55, '#132b3c');
    seaG.addColorStop(1.0, '#08131d');
    g.fillStyle = seaG;
    g.fillRect(0, 0, W, H);

    /* Subtle Nautical Rhumb Rays from Southwest Compass Rose */
    var roseX = 106, roseY = 548;
    g.strokeStyle = 'rgba(212, 175, 55, 0.11)';
    g.lineWidth = 1.0;
    for (var ri = 0; ri < 24; ri++) {
      var ra = (ri / 24) * Math.PI * 2;
      g.beginPath();
      g.moveTo(roseX, roseY);
      g.lineTo(roseX + Math.cos(ra) * 1200, roseY + Math.sin(ra) * 1200);
      g.stroke();
    }

    /* 2. Detailed Hand-Carved Six Lands Mainland Coastline + Peninsulas, Bays & Fjords */
    var traceMainland = function () {
      g.beginPath();
      g.moveTo(118, 412);
      g.bezierCurveTo(96, 368, 128, 326, 168, 304);
      g.bezierCurveTo(148, 254, 178, 198, 236, 172);
      g.bezierCurveTo(256, 118, 292, 68, 352, 54);
      g.bezierCurveTo(392, 34, 442, 42, 476, 66);
      g.bezierCurveTo(518, 46, 578, 52, 628, 78);
      g.bezierCurveTo(706, 86, 792, 114, 852, 168);
      g.bezierCurveTo(906, 214, 922, 286, 898, 346);
      g.bezierCurveTo(936, 398, 944, 468, 898, 522);
      g.bezierCurveTo(852, 574, 764, 590, 688, 572);
      g.bezierCurveTo(626, 598, 542, 606, 474, 588);
      g.bezierCurveTo(408, 602, 328, 584, 274, 544);
      g.bezierCurveTo(208, 530, 152, 492, 134, 452);
      g.bezierCurveTo(106, 438, 108, 424, 118, 412);
      g.closePath();
    };

    /* Concentric ESO Shoreline Water-Ripple Rings */
    [18, 11, 5].forEach(function (lw, idx) {
      g.save();
      traceMainland();
      g.strokeStyle = idx === 0 ? 'rgba(94, 176, 204, 0.14)' : (idx === 1 ? 'rgba(125, 211, 252, 0.22)' : 'rgba(224, 242, 254, 0.34)');
      g.lineWidth = lw;
      g.lineJoin = 'round';
      g.stroke();
      g.restore();
    });

    /* Warm ESO Illuminated Parchment Continent Fill */
    g.save();
    traceMainland();
    var landG = g.createRadialGradient(W * 0.49, H * 0.47, 40, W * 0.50, H * 0.50, 470);
    landG.addColorStop(0.0, '#d8c398');
    landG.addColorStop(0.52, '#bda273');
    landG.addColorStop(1.0, '#876f49');
    g.fillStyle = landG;
    g.fill();
    g.clip();

    /* 3. Six Regional Biome Parchment Washes (Clipped Cleanly Inside Coastline!) */
    var washes = [
      { x: 416, y: 112, r: 165, col: 'rgba(219, 234, 254, 0.46)' }, /* Fjord Glacier */
      { x: 482, y: 312, r: 160, col: 'rgba(109, 168, 84, 0.34)' },  /* Ashenhold Green Heartland */
      { x: 756, y: 204, r: 165, col: 'rgba(148, 163, 184, 0.38)' }, /* Steppe Salt Highlands */
      { x: 812, y: 462, r: 175, col: 'rgba(217, 119, 6, 0.38)' },   /* Qadiran Golden Wastes */
      { x: 508, y: 518, r: 155, col: 'rgba(16, 155, 108, 0.34)' },  /* Reed-Fen Marshland */
      { x: 206, y: 412, r: 150, col: 'rgba(20, 184, 166, 0.30)' }   /* Thalassa Coastal Reach */
    ];
    washes.forEach(function (w) {
      var wg = g.createRadialGradient(w.x, w.y, 14, w.x, w.y, w.r);
      wg.addColorStop(0, w.col);
      wg.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = wg;
      g.beginPath(); g.arc(w.x, w.y, w.r, 0, Math.PI * 2); g.fill();
    });

    /* Subtle Parchment Grain Stipple */
    g.fillStyle = 'rgba(58, 42, 22, 0.045)';
    for (var gi = 0; gi < 900; gi++) {
      var gx = (gi * 137) % W;
      var gy = (gi * 251) % H;
      g.fillRect(gx, gy, 2, 2);
    }

    /* 4. Inked ESO Provincial Boundary Borders Dividing the 6 Territories */
    g.save();
    g.strokeStyle = 'rgba(66, 46, 26, 0.58)';
    g.lineWidth = 2.0;
    g.setLineDash([8, 5]);
    var borders = [
      [[240, 206], [372, 212], [534, 198], [620, 82]],     /* Fjord northern border */
      [[534, 198], [602, 298], [628, 392], [898, 346]],    /* Steppe / Qadira border */
      [[602, 298], [596, 422], [654, 576]],                /* Qadira / Reed-Fen border */
      [[346, 302], [392, 420], [362, 568]],                /* Thalassa / Heartland-Fen border */
      [[392, 420], [492, 418], [596, 422]]                 /* Ashenhold / Reed-Fen border */
    ];
    borders.forEach(function (pts) {
      g.beginPath();
      g.moveTo(pts[0][0], pts[0][1]);
      for (var bi = 1; bi < pts.length; bi++) g.lineTo(pts[bi][0], pts[bi][1]);
      g.stroke();
    });
    g.restore();

    /* 5. Great Ashenhold River, Highward Reservoir, Qadiran Oasis & Reed-Fen Delta */
    var drawRiver = function (pts, width) {
      g.lineCap = 'round'; g.lineJoin = 'round';
      g.strokeStyle = 'rgba(32, 68, 92, 0.82)';
      g.lineWidth = width + 2.4;
      g.beginPath(); g.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
      g.stroke();
      g.strokeStyle = '#3b8fb3';
      g.lineWidth = width;
      g.stroke();
    };
    drawRiver([[424, 140], [446, 206], [462, 268], [478, 342], [492, 434], [504, 594]], 5.5);
    drawRiver([[648, 224], [576, 274], [478, 342]], 3.4); /* Eastern Steppe Tributary */
    drawRiver([[492, 434], [452, 514], [428, 590]], 3.2); /* West Fen Delta Branch */
    drawRiver([[492, 434], [546, 520], [568, 594]], 3.0); /* East Fen Delta Branch */
    /* Qadira Turquoise Oasis Basin */
    g.fillStyle = '#1d8fa8';
    g.strokeStyle = '#2c4f5e';
    g.lineWidth = 2.0;
    g.beginPath(); g.ellipse(772, 474, 22, 13, -0.2, 0, Math.PI * 2); g.fill(); g.stroke();

    /* 6. Hand-Inked ESO Cartographic Mountain Ridges (Shaded Left Flank + Sunlit Right Flank) */
    var mountainClusters = [
      /* Northern Sun-Pass Spine */
      [312,92,18],[336,80,22],[362,90,17],[468,84,20],[496,74,23],[524,88,18],[554,98,16],
      /* Eastern Steppe Crags */
      [646,138,17],[672,126,21],[700,138,16],[822,246,18],[846,262,16],
      /* Central Highward & Western Cliffs */
      [352,238,16],[374,226,19],[396,240,15],[606,336,17],[628,324,20],[648,340,15],[254,326,16],[274,340,14]
    ];
    mountainClusters.forEach(function (m) {
      var mx = m[0], my = m[1], mh = m[2];
      g.beginPath();
      g.moveTo(mx - mh * 0.95, my + mh * 0.55);
      g.lineTo(mx, my - mh * 0.65);
      g.lineTo(mx, my + mh * 0.55);
      g.closePath();
      g.fillStyle = 'rgba(72, 54, 36, 0.52)';
      g.fill();

      g.beginPath();
      g.moveTo(mx, my - mh * 0.65);
      g.lineTo(mx + mh * 0.95, my + mh * 0.55);
      g.lineTo(mx, my + mh * 0.55);
      g.closePath();
      g.fillStyle = 'rgba(244, 232, 204, 0.42)';
      g.fill();

      g.strokeStyle = 'rgba(54, 38, 22, 0.78)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(mx - mh * 0.95, my + mh * 0.55);
      g.lineTo(mx, my - mh * 0.65);
      g.lineTo(mx + mh * 0.95, my + mh * 0.55);
      g.stroke();
    });

    /* 7. Double-Cased Imperial Trade Highways Connecting All 6 Cities! */
    CONTINENT_ROADS.forEach(function (r) {
      var a = CONTINENT_LAYOUT[r[0]], b = CONTINENT_LAYOUT[r[1]];
      if (!a || !b) return;
      var cx = r[2], cy = r[3];
      /* Outer Dark Sepia Casing */
      g.strokeStyle = '#382512';
      g.lineWidth = 6.2;
      g.lineCap = 'round';
      g.setLineDash([]);
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(cx, cy, b.x, b.y); g.stroke();
      /* Inner Golden-Ochre Paved Roadbed */
      g.strokeStyle = '#e7c582';
      g.lineWidth = 3.2;
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(cx, cy, b.x, b.y); g.stroke();
      /* Center Dashed Cartographic Wayfarer Stitch */
      g.strokeStyle = 'rgba(92, 58, 24, 0.65)';
      g.lineWidth = 1.2;
      g.setLineDash([5, 5]);
      g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(cx, cy, b.x, b.y); g.stroke();
      g.setLineDash([]);
      /* Mid-Road Border Gate Pass Stone Icon */
      var mx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x;
      var my = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
      g.fillStyle = '#291d12';
      g.strokeStyle = '#fb923c';
      g.lineWidth = 1.4;
      g.fillRect(mx - 5, my - 4, 10, 8);
      g.strokeRect(mx - 5, my - 4, 10, 8);
    });

    g.restore(); /* Release mainland clip */

    /* Crisp Outer Inked Coastline Stroke */
    traceMainland();
    g.strokeStyle = '#332415';
    g.lineWidth = 3.2;
    g.stroke();

    /* Western Thalassa Offshore Islands & Northern Fjord Sea-Stacks */
    var islands = [[74, 386, 18, 11], [62, 424, 13, 9], [96, 476, 15, 9], [284, 46, 18, 8], [666, 62, 16, 8]];
    islands.forEach(function (isl) {
      g.fillStyle = '#ab9165';
      g.strokeStyle = '#332415';
      g.lineWidth = 2.0;
      g.beginPath(); g.ellipse(isl[0], isl[1], isl[2], isl[3], 0.25, 0, Math.PI * 2); g.fill(); g.stroke();
    });

    /* 8. Ornate Southwest Nautical Compass Rose & Top-Left Gilded Cartouche */
    g.save();
    g.translate(roseX, roseY);
    g.fillStyle = 'rgba(12, 18, 28, 0.84)';
    g.strokeStyle = '#d4af37';
    g.lineWidth = 2.0;
    g.beginPath(); g.arc(0, 0, 34, 0, Math.PI * 2); g.fill(); g.stroke();
    for (var cp = 0; cp < 8; cp++) {
      var ca = (cp / 8) * Math.PI * 2 - Math.PI * 0.5;
      var rTip = (cp % 2 === 0) ? 30 : 19;
      g.fillStyle = (cp === 0) ? '#fde047' : (cp % 2 === 0 ? '#e2c58a' : '#94a3b8');
      g.beginPath();
      g.moveTo(Math.cos(ca) * rTip, Math.sin(ca) * rTip);
      g.lineTo(Math.cos(ca + 0.24) * 7, Math.sin(ca + 0.24) * 7);
      g.lineTo(Math.cos(ca - 0.24) * 7, Math.sin(ca - 0.24) * 7);
      g.closePath();
      g.fill();
    }
    g.fillStyle = '#fde047';
    g.font = 'bold 12px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('N', 0, -39);
    g.restore();

    /* Top-Left Parchment Title Cartouche */
    g.fillStyle = 'rgba(14, 12, 22, 0.86)';
    g.strokeStyle = '#d4af37';
    g.lineWidth = 2.0;
    g.fillRect(22, 18, 236, 48);
    g.strokeRect(22, 18, 236, 48);
    g.strokeStyle = 'rgba(253, 224, 71, 0.35)';
    g.lineWidth = 1.0;
    g.strokeRect(26, 22, 228, 40);
    g.fillStyle = '#fde68a';
    g.font = 'bold 15px Georgia, serif';
    g.textAlign = 'center';
    g.fillText('THE SIX LANDS ATLAS', 140, 40);
    g.fillStyle = '#cbd5e1';
    g.font = 'italic 10.5px Georgia, serif';
    g.fillText('Connected Territories & Trade Roads', 140, 55);

    /* Outer Ornate Map Frame Border */
    g.strokeStyle = '#d4af37';
    g.lineWidth = 4.0;
    g.strokeRect(4, 4, W - 8, H - 8);

    vcState.continentCanvas = cv;
    return cv;
  }

  function installCartographicWorldMap() {
    if (typeof document === 'undefined') return;
    var HW = root.LFGPatchV086_HudWorld;
    if (!HW) return;

    /* Ensure base #v086-world-map-modal exists, then upgrade its viewport to interactive 2D Cartographic Stage */
    var modal = document.getElementById('v086-world-map-modal');
    if (!modal && typeof HW.openWorldMapModal === 'function') {
      /* Trigger modal DOM creation without leaving it visible */
      HW.openWorldMapModal(null);
      modal = document.getElementById('v086-world-map-modal');
      if (modal) modal.classList.remove('active');
    }
    if (!modal || modal.__v100CartoInstalled) return;
    modal.__v100CartoInstalled = true;

    var wrap = document.getElementById('v086-world-map-canvas-wrap');
    var backBtn = document.getElementById('v086-map-back-continent-btn');
    if (!wrap) return;

    wrap.innerHTML =
      '<div id="v100-carto-city-tabs" style="display:flex;gap:4px;flex-wrap:wrap;padding:5px 7px;background:rgba(12,10,24,0.94);border-bottom:1px solid rgba(212,175,55,0.36);"></div>' +
      '<div id="v100-carto-stage" style="touch-action:none;">' +
      '  <canvas id="v100-carto-canvas"></canvas>' +
      '  <div id="v100-carto-controls">' +
      '    <button type="button" class="btn primary" id="v100-map-zoom-in" title="Zoom In">+</button>' +
      '    <button type="button" class="btn" id="v100-map-zoom-out" title="Zoom Out / All 6 Cities">-</button>' +
      '    <button type="button" class="btn" id="v100-map-all-cities-btn" title="Zoom Out to All 6 Cities Continent Atlas" style="border-color:#fde047;color:#fef08a;">6 Cities</button>' +
      '    <button type="button" class="btn" id="v100-map-center-me" title="Center on Hero">Me</button>' +
      '    <button type="button" class="btn" id="v100-map-waypoint-btn" title="Place or Clear Custom Waypoint">Pin</button>' +
      '    <button type="button" class="btn" id="v100-map-key-btn" title="Toggle Full Map Symbol Legend">Key ?</button>' +
      '  </div>' +
      '  <div id="v100-carto-symbol-drawer" style="display:none;position:absolute;top:10px;left:10px;z-index:6;width:min(275px,76vw);background:rgba(11,9,22,0.96);border:1.5px solid #d4af37;border-radius:10px;padding:8px 10px;font-size:9.8px;color:#e2e8f0;box-shadow:0 8px 24px rgba(0,0,0,0.88);">' +
      '    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;border-bottom:1px solid rgba(212,175,55,0.3);padding-bottom:3px;"><strong style="color:#fde047;">MAP SYMBOL LEGEND</strong><span style="color:#94a3b8;font-size:8.8px;">Tap Key ? to Hide</span></div>' +
      '    <div style="display:grid;grid-template-columns:1fr;gap:3px;">' +
      '      <div><strong style="color:#fde047;">&#9733; Gold Solar Star:</strong> Main Story Quest (MSQ)</div>' +
      '      <div><strong style="color:#38bdf8;">&#9660; Sky-Cyan Chevron:</strong> Regional Side Quest (SQ)</div>' +
      '      <div><strong style="color:#4ade80;">&#10003; Emerald Circle:</strong> Quest Ready to Turn In</div>' +
      '      <div><strong style="color:#38bdf8;">&#9830; Blue Spire Diamond:</strong> Capital Wayshrine (Fast Travel)</div>' +
      '      <div><strong style="color:#4ade80;">&#8962; Emerald Manor Roof:</strong> 3-Wing Regional Charter Estate</div>' +
      '      <div><strong style="color:#f87171;">&#937; Crimson / Violet Arch:</strong> 4-Hero Dungeon / Cave Delve</div>' +
      '      <div><strong style="color:#fb923c;">&#9635; Amber Twin-Gate:</strong> Overland Border Pass to Next City</div>' +
      '      <div><strong style="color:#ef4444;">&#9760; Crimson Crossed Circle:</strong> Roaming Field Boss / Camp</div>' +
      '      <div><strong style="color:#fbbf24;">&#9632; Gold Coffer:</strong> Overland Treasure Chest (No Rock Clutter)</div>' +
      '      <div><strong style="color:#fde047;">&#10148; Gold Arrow + Cone:</strong> Your Hero &amp; Camera Direction</div>' +
      '    </div>' +
      '  </div>' +
      '  <div id="v100-carto-legend">' +
      '    <button type="button" class="v100-leg-chip" data-mapflt="quests"><span style="color:#facc15;">&#9733;</span>Quests</button>' +
      '    <button type="button" class="v100-leg-chip" data-mapflt="shrines"><span style="color:#38bdf8;">&diams;</span>Shrines &amp; Estates</button>' +
      '    <button type="button" class="v100-leg-chip" data-mapflt="delves"><span style="color:#f87171;">&Omega;</span>Dungeons &amp; Caves</button>' +
      '    <button type="button" class="v100-leg-chip" data-mapflt="camps"><span style="color:#fb7185;">&times;</span>Camps &amp; Bosses</button>' +
      '    <button type="button" class="v100-leg-chip" data-mapflt="chests"><span style="color:#fbbf24;">&#9632;</span>Treasure Chests</button>' +
      '  </div>' +
      '  <div id="v100-carto-tooltip"></div>' +
      '</div>';

    var stage = document.getElementById('v100-carto-stage');
    var canvas = document.getElementById('v100-carto-canvas');

    document.getElementById('v100-map-all-cities-btn').addEventListener('click', function () {
      vcState.mapTier = (vcState.mapTier === 'CONTINENT') ? 'REGION' : 'CONTINENT';
      syncCartographicHeaderAndStrip();
      renderCartographicMapFrame();
    });
    document.getElementById('v100-map-key-btn').addEventListener('click', function () {
      var dr = document.getElementById('v100-carto-symbol-drawer');
      if (dr) dr.style.display = (dr.style.display === 'none') ? 'block' : 'none';
    });

    /* Override HW.openWorldMapModal so opening the map defaults directly to your active Region's detailed ESO zone map! */
    HW.openWorldMapModal = function (zoomRegionId) {
      var w = resolveWorld();
      var curReg = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
      if (zoomRegionId === 'CONTINENT') {
        vcState.mapTier = 'CONTINENT';
      } else {
        vcState.mapTier = 'REGION';
        vcState.mapRegionId = zoomRegionId || curReg;
        var lh = (w && w.getLocalHero && vcState.mapRegionId === curReg) ? w.getLocalHero() : null;
        vcState.mapZoom = 1.32;
        vcState.mapPanX = lh ? Math.max(-95, Math.min(95, lh.x || 0)) : 0;
        vcState.mapPanZ = lh ? Math.max(-95, Math.min(95, lh.z || 0)) : 10;
      }
      modal.classList.add('active');
      syncCartographicHeaderAndStrip();
      renderCartographicMapFrame();
    };

    if (backBtn) {
      var cleanBack = backBtn.cloneNode(true);
      backBtn.parentNode.replaceChild(cleanBack, backBtn);
      cleanBack.addEventListener('click', function () {
        if (vcState.mapTier === 'REGION') {
          vcState.mapTier = 'CONTINENT';
        } else {
          var w = resolveWorld();
          vcState.mapTier = 'REGION';
          vcState.mapRegionId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
        }
        syncCartographicHeaderAndStrip();
        renderCartographicMapFrame();
      });
    }

    document.getElementById('v100-map-zoom-in').addEventListener('click', function () {
      if (vcState.mapTier === 'CONTINENT') {
        var w = resolveWorld();
        vcState.mapTier = 'REGION';
        vcState.mapRegionId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
        vcState.mapZoom = 1.32;
        syncCartographicHeaderAndStrip();
      } else {
        vcState.mapZoom = Math.min(3.5, vcState.mapZoom * 1.28);
      }
      renderCartographicMapFrame();
    });

    document.getElementById('v100-map-zoom-out').addEventListener('click', function () {
      if (vcState.mapTier === 'REGION') {
        if (vcState.mapZoom <= 0.92) {
          vcState.mapTier = 'CONTINENT';
          syncCartographicHeaderAndStrip();
        } else {
          vcState.mapZoom = Math.max(0.88, vcState.mapZoom / 1.28);
        }
        renderCartographicMapFrame();
      }
    });

    document.getElementById('v100-map-center-me').addEventListener('click', function () {
      var w = resolveWorld();
      var lh = w && w.getLocalHero ? w.getLocalHero() : null;
      vcState.mapTier = 'REGION';
      vcState.mapRegionId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
      vcState.mapPanX = lh ? (lh.x || 0) : 0;
      vcState.mapPanZ = lh ? (lh.z || 0) : 0;
      vcState.mapZoom = 1.55;
      syncCartographicHeaderAndStrip();
      renderCartographicMapFrame();
    });

    var wpBtn = document.getElementById('v100-map-waypoint-btn');
    wpBtn.addEventListener('click', function () {
      if (vcState.customWaypoint && !vcState.waypointMode) {
        vcState.customWaypoint = null;
        wpBtn.classList.remove('primary');
        wpBtn.textContent = 'Pin';
        renderCartographicMapFrame();
        return;
      }
      vcState.waypointMode = !vcState.waypointMode;
      stage.classList.toggle('waypoint-arm', vcState.waypointMode);
      wpBtn.classList.toggle('primary', vcState.waypointMode);
      wpBtn.textContent = vcState.waypointMode ? 'Tap Map' : 'Pin';
    });

    wrap.querySelectorAll('[data-mapflt]').forEach(function (chip) {
      chip.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var k = chip.getAttribute('data-mapflt');
        vcState.filters[k] = !vcState.filters[k];
        chip.classList.toggle('off', !vcState.filters[k]);
        renderCartographicMapFrame();
      });
    });

    /* Mouse Wheel Zoom + 2-Finger Mobile Pinch-to-Zoom + Generous Drag-Panning Across Entire Canvas */
    var activeTouches = {};
    var pinchStartDist = 0;
    var pinchStartZoom = 1.32;

    stage.addEventListener('wheel', function (e) {
      e.preventDefault();
      if (vcState.mapTier === 'CONTINENT') {
        if (e.deltaY < 0) {
          var w = resolveWorld();
          vcState.mapTier = 'REGION';
          vcState.mapRegionId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          vcState.mapZoom = 1.32;
          syncCartographicHeaderAndStrip();
        }
      } else {
        var factor = e.deltaY < 0 ? 1.16 : (1 / 1.16);
        vcState.mapZoom = Math.max(0.88, Math.min(3.5, vcState.mapZoom * factor));
      }
      renderCartographicMapFrame();
    }, { passive: false });

    stage.addEventListener('contextmenu', function (e) {
      e.preventDefault();
      if (vcState.mapTier !== 'REGION') return;
      var pt = screenClientToMapWorld(canvas, e.clientX, e.clientY);
      if (!pt) return;
      if (vcState.customWaypoint && Math.hypot(vcState.customWaypoint.x - pt.wx, vcState.customWaypoint.z - pt.wz) < 10.0) {
        vcState.customWaypoint = null;
        wpBtn.textContent = 'Pin';
      } else {
        vcState.customWaypoint = { regionId: vcState.mapRegionId, x: pt.wx, z: pt.wz };
        wpBtn.textContent = 'Clr Pin';
      }
      renderCartographicMapFrame();
    });

    stage.addEventListener('pointerdown', function (e) {
      if (e.target && e.target.closest && e.target.closest('button')) return;
      if (e.button === 2) return;
      activeTouches[e.pointerId] = { x: e.clientX, y: e.clientY };
      var tKeys = Object.keys(activeTouches);
      if (tKeys.length === 2) {
        var pA = activeTouches[tKeys[0]], pB = activeTouches[tKeys[1]];
        pinchStartDist = Math.max(20, Math.hypot(pA.x - pB.x, pA.y - pB.y));
        pinchStartZoom = vcState.mapZoom;
        vcState.mapDragging = false;
        return;
      }
      vcState.mapDragging = true;
      vcState.mapDragMoved = false;
      vcState.mapDragStartX = e.clientX;
      vcState.mapDragStartY = e.clientY;
      vcState.mapPanStartX = vcState.mapPanX;
      vcState.mapPanStartZ = vcState.mapPanZ;
      stage.classList.add('dragging');
      if (stage.setPointerCapture && e.pointerId !== undefined) {
        try { stage.setPointerCapture(e.pointerId); } catch (_) {}
      }
    });

    stage.addEventListener('pointermove', function (e) {
      if (activeTouches[e.pointerId]) {
        activeTouches[e.pointerId].x = e.clientX;
        activeTouches[e.pointerId].y = e.clientY;
      }
      var tKeys = Object.keys(activeTouches);
      if (tKeys.length === 2 && vcState.mapTier === 'REGION' && pinchStartDist > 0) {
        var pA = activeTouches[tKeys[0]], pB = activeTouches[tKeys[1]];
        var curDist = Math.max(20, Math.hypot(pA.x - pB.x, pA.y - pB.y));
        vcState.mapZoom = Math.max(0.88, Math.min(3.5, pinchStartZoom * (curDist / pinchStartDist)));
        vcState.mapDragMoved = true;
        renderCartographicMapFrame();
        return;
      }

      var rect = canvas.getBoundingClientRect();
      var lx = e.clientX - rect.left;
      var ly = e.clientY - rect.top;

      if (vcState.mapDragging && vcState.mapTier === 'REGION') {
        var dx = e.clientX - vcState.mapDragStartX;
        var dy = e.clientY - vcState.mapDragStartY;
        if (Math.hypot(dx, dy) > 4) vcState.mapDragMoved = true;
        var viewMeters = (WORLD_HALF * 2.0) / Math.max(0.88, vcState.mapZoom);
        var mPerPx = viewMeters / Math.max(120, Math.min(rect.width, rect.height));
        /* VF6-17 FIX: Generous pan limit (+/-118m at all zoom levels) so players can pan freely to every corner! */
        var lim = 118.0;
        vcState.mapPanX = Math.max(-lim, Math.min(lim, vcState.mapPanStartX - dx * mPerPx));
        vcState.mapPanZ = Math.max(-lim, Math.min(lim, vcState.mapPanStartZ - dy * mPerPx));
        renderCartographicMapFrame();
        return;
      }

      /* Hit-test hovered pin for instant ESO Landmark Tooltip */
      var hit = findHoveredPinOnCanvas(lx, ly);
      vcState.hoverPin = hit;
      var tt = document.getElementById('v100-carto-tooltip');
      if (tt) {
        if (hit) {
          tt.style.display = 'block';
          tt.style.left = Math.min(rect.width - 235, Math.max(8, lx + 14)) + 'px';
          tt.style.top = Math.min(rect.height - 68, Math.max(8, ly - 10)) + 'px';
          tt.innerHTML = '<strong style="color:' + esc(hit.color || '#fde047') + ';">' + esc(hit.title) + '</strong>' +
            (hit.sub ? ('<div style="font-size:9.5px;color:#cbd5e1;margin-top:2px;">' + esc(hit.sub) + '</div>') : '');
        } else {
          tt.style.display = 'none';
        }
      }
    });

    var finishDrag = function (e) {
      if (e && e.pointerId !== undefined) delete activeTouches[e.pointerId];
      if (Object.keys(activeTouches).length < 2) pinchStartDist = 0;
      if (!vcState.mapDragging) return;
      vcState.mapDragging = false;
      stage.classList.remove('dragging');
      if (vcState.mapDragMoved) return;

      var rect = canvas.getBoundingClientRect();
      var lx = e.clientX - rect.left;
      var ly = e.clientY - rect.top;

      if (vcState.waypointMode && vcState.mapTier === 'REGION') {
        var pt = screenClientToMapWorld(canvas, e.clientX, e.clientY);
        if (pt) {
          vcState.customWaypoint = { regionId: vcState.mapRegionId, x: pt.wx, z: pt.wz };
          vcState.waypointMode = false;
          stage.classList.remove('waypoint-arm');
          wpBtn.classList.remove('primary');
          wpBtn.textContent = 'Clr Pin';
          renderCartographicMapFrame();
        }
        return;
      }

      var hit = findHoveredPinOnCanvas(lx, ly);
      if (!hit) return;

      if (hit.zoomToRegion) {
        vcState.mapTier = 'REGION';
        vcState.mapRegionId = hit.zoomToRegion;
        vcState.mapZoom = 1.25;
        vcState.mapPanX = 0; vcState.mapPanZ = 8;
        syncCartographicHeaderAndStrip();
        renderCartographicMapFrame();
      } else if (hit.toRegion) {
        vcState.mapRegionId = hit.toRegion;
        vcState.mapPanX = 0; vcState.mapPanZ = 0;
        syncCartographicHeaderAndStrip();
        renderCartographicMapFrame();
      } else if (hit.fastTravelRegion) {
        executeMapWaystoneFastTravel(hit.fastTravelRegion);
      } else if (hit.instanceId) {
        var w = resolveWorld();
        var gateInst = checkRegionTravelEligibility(vcState.mapRegionId, resolveSaveStore());
        if (!gateInst.allowed) {
          executeMapWaystoneFastTravel(vcState.mapRegionId);
          return;
        }
        if (root.LFGCheckInstanceLevelGate) {
          var instGate = root.LFGCheckInstanceLevelGate(w, hit.instanceId);
          if (!instGate.allowed) {
            var tLock = document.getElementById('combat-toast');
            if (tLock) {
              tLock.textContent = '[LOCKED -- REQUIRES LV.' + instGate.reqLv + '+] ' + instGate.label + ' unlocks at Hero Lv.' + instGate.reqLv + ' (currently Lv.' + instGate.heroLv + ').';
              tLock.style.display = 'block';
            }
            return;
          }
        }
        if (w && !w.inCombat) {
          w.currentRegionId = vcState.mapRegionId;
          w.currentInstanceId = hit.instanceId;
          modal.classList.remove('active');
          w.enterDungeon(1);
        }
      } else if (hit.estateId) {
        var estBtn = document.getElementById('v100-map-act-estate');
        if (estBtn) estBtn.click();
      }
    };
    stage.addEventListener('pointerup', finishDrag);
    stage.addEventListener('pointercancel', function (e) {
      if (e && e.pointerId !== undefined) delete activeTouches[e.pointerId];
      pinchStartDist = 0;
      vcState.mapDragging = false;
      stage.classList.remove('dragging');
    });
  }

  /* VF6-03 FIX: Earned Regional Progression & Minimum Hero Level Travel Gates */
  var REGION_TRAVEL_MIN_LV = {
    REG_01_ASHENHOLD_BASIN: 1,
    REG_02_QADIRAN_GLASS_WASTES: 10,
    REG_03_STEPPE_SALT_HIGHLANDS: 16,
    REG_04_REED_FEN_LOWLANDS: 20,
    REG_05_FJORD_SUN_PASS: 30,
    REG_06_TIDAL_HARBOR_REACH: 36
  };

  function checkRegionTravelEligibility(regionId, ss) {
    var reqLv = REGION_TRAVEL_MIN_LV[regionId] || 1;
    if (reqLv <= 1 || !ss || !ss.profile) return { allowed: true, reqLv: 1, heroLv: 1 };
    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
    var heroLv = Math.max(1, Number(cp && cp.level) || 1);
    /* VF6.1 FIX: Enforce active Hero Level strictly (even if a prior playtest set discoveredRegions at Lv.1)! */
    return {
      allowed: (heroLv >= reqLv),
      reqLv: reqLv,
      heroLv: heroLv
    };
  }

  function executeMapWaystoneFastTravel(regionId) {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var Eng = root.LFGEngine;
    var HW = root.LFGPatchV086_HudWorld;
    if (!w || !ss || !Eng) return;
    if (w.inCombat) {
      var t = document.getElementById('combat-toast');
      if (t) { t.textContent = 'Cannot Fast Travel during active combat!'; t.style.display = 'block'; }
      return;
    }
    if (HW && typeof HW.endEstateTourIfActive === 'function') HW.endEstateTourIfActive(true);
    var rg = Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[regionId];
    if (!rg) return;

    var gate = checkRegionTravelEligibility(regionId, ss);
    if (!gate.allowed) {
      var lockToast = document.getElementById('combat-toast');
      if (lockToast) {
        lockToast.textContent = '[WAYSHRINE LOCKED] ' + rg.cityName + ' (' + rg.name + ') requires Hero Lv.' + gate.reqLv + '+ (currently Lv.' + gate.heroLv + ') or physical overland discovery!';
        lockToast.style.display = 'block';
      }
      return;
    }

    w.currentRegionId = rg.regionId;
    if (ss.profile) {
      ss.profile.activeCityId = rg.cityId;
      if (ss.profile.estates && ss.profile.estates.discoveredRegions) {
        ss.profile.estates.discoveredRegions[rg.regionId] = true;
      }
    }
    ss.save();
    w.enterCamp();
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (lh) {
      lh.x = -4.8; lh.z = 4.6; lh.prevX = -4.8; lh.prevZ = 4.6;
    }
    var m = document.getElementById('v086-world-map-modal');
    if (m) m.classList.remove('active');
    var sm = document.getElementById('settings-modal');
    if (sm) sm.classList.remove('active');
    var feed = document.getElementById('combat-toast');
    if (feed) {
      feed.textContent = '[WAYSTONE FAST TRAVEL] Arrived at ' + rg.cityName + ' (' + rg.name + ')!';
      feed.style.display = 'block';
    }
  }

  function syncCartographicHeaderAndStrip() {
    var titleEl = document.getElementById('v086-map-title');
    var herePill = document.getElementById('v086-map-here-pill');
    var backBtn = document.getElementById('v086-map-back-continent-btn');
    var strip = document.getElementById('v086-map-action-strip');
    var leg = document.getElementById('v100-carto-legend');
    var Eng = root.LFGEngine;
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!Eng || !Eng.WORLD_ATLAS_V070 || !strip) return;

    var curRegId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var curReg = Eng.WORLD_ATLAS_V070.regions[curRegId] || Eng.WORLD_ATLAS_V070.regions.REG_01_ASHENHOLD_BASIN;
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;

    if (herePill) {
      var coordTxt = (lh && w && w.zone === 'CAMP') ? (' [' + Math.round(lh.x || 0) + 'm, ' + Math.round(lh.z || 0) + 'm]') : '';
      herePill.textContent = 'Here: ' + curReg.cityName + coordTxt;
    }
    if (leg) leg.style.display = (vcState.mapTier === 'REGION') ? 'flex' : 'none';

    var cityTabs = document.getElementById('v100-carto-city-tabs');
    if (cityTabs) {
      var allActive = (vcState.mapTier === 'CONTINENT');
      var tabHtml = [
        '<button type="button" class="btn' + (allActive ? ' primary' : '') + '" data-v100cityview="CONTINENT" style="font-size:9.5px;padding:3px 7px;border-color:#fde047;">&#127758; All 6 Cities</button>'
      ];
      /* Draw Secondary Dungeons, Caves & 4 Pinnacle Grand Trials Across the Continent */
      var ssCont = resolveSaveStore();
      for (var li = 0; li < CONTINENT_LANDMARKS.length; li++) {
        var lm = CONTINENT_LANDMARKS[li];
        var lpx = lm.x * sx, lpy = lm.y * sy;
        var isHovLm = (vcState.hoverPin && vcState.hoverPin.id === ('cont_lm_' + li));
        drawMapPinSymbol(ctx, lm.kind, lpx, lpy, lm.color, isHovLm ? 1.08 : 0.84);
        vcState.activePins.push({
          id: 'cont_lm_' + li,
          cx: lpx, cy: lpy, hitR: 15,
          title: lm.title,
          sub: lm.sub + ' (Click to Zoom Territory)',
          color: lm.color,
          zoomToRegion: lm.reg
        });
      }

      Object.keys(CONTINENT_LAYOUT).forEach(function (rid) {
        var rg = Eng.WORLD_ATLAS_V070.regions[rid];
        if (!rg) return;
        var g = checkRegionTravelEligibility(rid, ss);
        var isSel = (!allActive && vcState.mapRegionId === rid);
        var lockBadge = g.allowed ? ('Lv.' + g.reqLv + '+') : ('&#128274; Lv.' + g.reqLv);
        tabHtml.push(
          '<button type="button" class="btn' + (isSel ? ' primary' : '') + '" data-v100cityview="' + esc(rid) + '" style="font-size:9.2px;padding:3px 6px;' + (!g.allowed ? 'opacity:0.82;' : '') + '">' +
            esc(rg.cityName) + ' <span style="color:' + (g.allowed ? '#86efac' : '#fca5a5') + ';font-size:8.4px;">(' + lockBadge + ')</span>' +
          '</button>'
        );
      });
      cityTabs.innerHTML = tabHtml.join('');
      cityTabs.querySelectorAll('[data-v100cityview]').forEach(function (tb) {
        tb.addEventListener('click', function () {
          var v = tb.getAttribute('data-v100cityview');
          if (v === 'CONTINENT') {
            vcState.mapTier = 'CONTINENT';
          } else {
            vcState.mapTier = 'REGION';
            vcState.mapRegionId = v;
            vcState.mapZoom = 1.25;
            vcState.mapPanX = 0;
            vcState.mapPanZ = 6;
          }
          syncCartographicHeaderAndStrip();
          renderCartographicMapFrame();
        });
      });
    }

    if (vcState.mapTier === 'CONTINENT') {
      if (titleEl) titleEl.textContent = 'Six Lands Continent Atlas -- Click Any Territory to Open Regional Map';
      if (backBtn) {
        backBtn.style.display = 'inline-flex';
        backBtn.textContent = 'Zoom My Region';
      }
      strip.innerHTML =
        '<span style="font-size:10.5px;color:#fde047;font-weight:800;">Wayshrine Fast Travel:</span>' +
        Object.keys(CONTINENT_LAYOUT).map(function (rid) {
          var rg = Eng.WORLD_ATLAS_V070.regions[rid];
          if (!rg) return '';
          var g = checkRegionTravelEligibility(rid, ss);
          return '<button type="button" class="btn' + (rid === curRegId ? ' primary' : '') + '" data-v100shrine="' + esc(rid) + '" style="font-size:9.6px;padding:4px 7px;' + (!g.allowed ? 'opacity:0.65;' : '') + '">' +
            (g.allowed ? '&#9830; ' : '&#128274; ') + esc(rg.cityName) + (g.allowed ? '' : (' (Lv.' + g.reqLv + ')')) + '</button>';
        }).join('');
      strip.querySelectorAll('[data-v100shrine]').forEach(function (b) {
        b.addEventListener('click', function () { executeMapWaystoneFastTravel(b.getAttribute('data-v100shrine')); });
      });
    } else {
      var zRid = vcState.mapRegionId || curRegId;
      var zReg = Eng.WORLD_ATLAS_V070.regions[zRid] || curReg;
      if (titleEl) {
        titleEl.textContent = zReg.name + ' (Lv.' + zReg.levelBand[0] + '-' + zReg.levelBand[1] + ') -- Drag to Pan | Wheel/+ to Zoom | Right-Click Waypoint';
      }
      if (backBtn) {
        backBtn.style.display = 'inline-flex';
        backBtn.textContent = '< Six Lands Continent';
      }
      var estState = (ss && ss.profile && ss.profile.estates) || { unlockedEstates: {} };
      var regEstate = Object.values(Eng.WORLD_ATLAS_V070.charterEstates || {}).find(function (e) { return e.regionId === zRid; });
      var estOwned = !!(regEstate && estState.unlockedEstates && estState.unlockedEstates[regEstate.estateId]);

      strip.innerHTML =
        (function () {
          var g = checkRegionTravelEligibility(zRid, ss);
          return g.allowed
            ? ('<button type="button" class="btn primary" id="v100-map-act-shrine">&#9830; Fast Travel: ' + esc(zReg.cityName) + ' Wayshrine</button>')
            : ('<button type="button" class="btn" id="v100-map-act-shrine" style="border-color:#ef4444;color:#fca5a5;">&#128274; Locked: ' + esc(zReg.cityName) + ' (Requires Lv.' + g.reqLv + '+)</button>');
        })() +
        (regEstate ? ('<button type="button" class="btn" id="v100-map-act-estate" style="border-color:#4ade80;color:#bbf7d0;">' + (estOwned ? 'Enter My 3D Estate' : 'Tour 3D Estate') + '</button>') : '') +
        '<button type="button" class="btn" id="v100-map-act-continent">&#127758; All 6 Cities Atlas</button>' +
        '<span style="margin-left:auto;font-size:10px;color:#cbd5e1;">Yellow Cone = Camera View | Arrow = Hero Direction</span>';

      document.getElementById('v100-map-act-shrine').addEventListener('click', function () {
        executeMapWaystoneFastTravel(zRid);
      });
      document.getElementById('v100-map-act-continent').addEventListener('click', function () {
        vcState.mapTier = 'CONTINENT';
        syncCartographicHeaderAndStrip();
        renderCartographicMapFrame();
      });
      var estBtn = document.getElementById('v100-map-act-estate');
      if (estBtn && regEstate) {
        estBtn.addEventListener('click', function () {
          document.getElementById('v086-world-map-modal').classList.remove('active');
          var em = document.getElementById('estate-open-btn');
          if (em) em.click();
        });
      }
    }
  }

  function computeMapViewportTransform(cw, ch) {
    var viewMeters = (WORLD_HALF * 2.0) / Math.max(0.88, vcState.mapZoom);
    var pxPerMeter = Math.min(cw, ch) / viewMeters;
    return {
      cw: cw,
      ch: ch,
      pxPerMeter: pxPerMeter,
      worldToCanvas: function (wx, wz) {
        return {
          x: cw * 0.5 + (wx - vcState.mapPanX) * pxPerMeter,
          y: ch * 0.5 + (wz - vcState.mapPanZ) * pxPerMeter
        };
      },
      canvasToWorld: function (cx, cy) {
        return {
          wx: Math.max(-123, Math.min(123, vcState.mapPanX + (cx - cw * 0.5) / pxPerMeter)),
          wz: Math.max(-123, Math.min(123, vcState.mapPanZ + (cy - ch * 0.5) / pxPerMeter))
        };
      }
    };
  }

  function screenClientToMapWorld(canvas, clientX, clientY) {
    if (!canvas) return null;
    var rect = canvas.getBoundingClientRect();
    var tf = computeMapViewportTransform(rect.width, rect.height);
    return tf.canvasToWorld(clientX - rect.left, clientY - rect.top);
  }

  function findHoveredPinOnCanvas(lx, ly) {
    var best = null, bestD = 18.0;
    for (var i = vcState.activePins.length - 1; i >= 0; i--) {
      var p = vcState.activePins[i];
      var d = Math.hypot(lx - p.cx, ly - p.cy);
      if (d <= (p.hitR || 14) && d < bestD) {
        bestD = d;
        best = p;
      }
    }
    return best;
  }

  function renderCartographicMapFrame() {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('v086-world-map-modal');
    var canvas = document.getElementById('v100-carto-canvas');
    if (!modal || !modal.classList.contains('active') || !canvas) return;

    var rect = canvas.getBoundingClientRect();
    var cw = Math.max(240, Math.floor(rect.width));
    var ch = Math.max(180, Math.floor(rect.height));
    var dpr = Math.min(root.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.floor(cw * dpr) || canvas.height !== Math.floor(ch * dpr)) {
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    var w = resolveWorld();
    var Eng = root.LFGEngine;
    var curRegId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
    vcState.activePins = [];

    /* ---- TIER 1: FULL SIX LANDS CONTINENT ATLAS ---- */
    if (vcState.mapTier === 'CONTINENT') {
      var baseC = ensureContinentBaseCanvas();
      ctx.drawImage(baseC, 0, 0, cw, ch);
      var sx = cw / baseC.width;
      var sy = ch / baseC.height;

      Object.keys(CONTINENT_LAYOUT).forEach(function (rid) {
        var lay = CONTINENT_LAYOUT[rid];
        var rg = Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[rid];
        var px = lay.x * sx;
        var py = lay.y * sy;
        var isHere = (rid === curRegId);

        if (isHere) {
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.arc(px, py, 20, 0, Math.PI * 2); ctx.stroke();
        }
        drawMapPinSymbol(ctx, 'WAYSHRINE', px, py, lay.color, 1.08);

        /* Territory Nameplate Banner */
        var bw = 134, bh = 28;
        ctx.fillStyle = 'rgba(10, 8, 20, 0.90)';
        ctx.strokeStyle = isHere ? '#fde047' : lay.color;
        ctx.lineWidth = isHere ? 1.8 : 1.1;
        ctx.fillRect(px - bw * 0.5, py + 13, bw, bh);
        ctx.strokeRect(px - bw * 0.5, py + 13, bw, bh);

        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 10.5px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.fillText(lay.short, px, py + 25);
        ctx.fillStyle = lay.color;
        ctx.font = 'bold 8.8px sans-serif';
        var gateC = checkRegionTravelEligibility(rid, ssCont);
        var lvTxt = gateC.allowed ? ('Lv.' + (rg ? rg.levelBand[0] + '-' + rg.levelBand[1] : gateC.reqLv + '+')) : ('LOCKED (Lv.' + gateC.reqLv + '+)');
        ctx.fillStyle = isHere ? '#fde047' : (gateC.allowed ? lay.color : '#fca5a5');
        ctx.fillText(lvTxt + (isHere ? '  * HERE' : ''), px, py + 37);

        vcState.activePins.push({
          cx: px, cy: py + 10, hitR: 38,
          title: lay.short + ' (' + lay.sub + ')',
          sub: 'Click to Zoom into Detailed Topographic Zone Map',
          color: lay.color,
          zoomToRegion: rid
        });
      });
      return;
    }

    /* ---- TIER 2: HIGH-RES TOPOGRAPHIC REGIONAL ZONE MAP ---- */
    var regId = vcState.mapRegionId || curRegId;
    var topo = bakeRegionalTopographicCanvas(regId);
    ctx.fillStyle = '#112233';
    ctx.fillRect(0, 0, cw, ch);
    if (!topo) return;

    var tf = computeMapViewportTransform(cw, ch);
    var tl = tf.worldToCanvas(-WORLD_HALF, -WORLD_HALF);
    var mapPxSize = (WORLD_HALF * 2.0) * tf.pxPerMeter;
    ctx.drawImage(topo, tl.x, tl.y, mapPxSize, mapPxSize);

    /* Subtle Compass Rose in Top-Left Corner of Map */
    ctx.save();
    ctx.translate(28, 30);
    ctx.fillStyle = 'rgba(11,10,22,0.82)';
    ctx.strokeStyle = 'rgba(212,175,55,0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(3.5, 0); ctx.lineTo(-3.5, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(3.5, 0); ctx.lineTo(-3.5, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 8px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', 0, -18);
    ctx.restore();

    /* Place Named Regional District Labels */
    var OW = root.LFGOpenWorld;
    var spec = OW && OW.REGION_SPECS && OW.REGION_SPECS[regId];
    if (spec) {
      var cityPt = tf.worldToCanvas(0, -2.0);
      ctx.fillStyle = 'rgba(255, 248, 220, 0.92)';
      ctx.strokeStyle = 'rgba(15, 12, 8, 0.92)';
      ctx.lineWidth = 3.0;
      ctx.font = 'bold 11.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.strokeText(spec.cityName.toUpperCase(), cityPt.x, cityPt.y - 24);
      ctx.fillText(spec.cityName.toUpperCase(), cityPt.x, cityPt.y - 24);

      if (spec.hasSouthRiver) {
        var brPt = tf.worldToCanvas(0, 26.8);
        ctx.font = 'italic bold 9.5px Georgia, serif';
        ctx.fillStyle = '#bae6fd';
        ctx.strokeText('South Stone Bridge', brPt.x + 48, brPt.y + 3);
        ctx.fillText('South Stone Bridge', brPt.x + 48, brPt.y + 3);
      }
      var outPt = tf.worldToCanvas(-3.0, 56.0);
      ctx.font = 'bold 9.5px Georgia, serif';
      ctx.fillStyle = '#fde68a';
      ctx.strokeText('Outskirts Watchpost', outPt.x, outPt.y + 18);
      ctx.fillText('Outskirts Watchpost', outPt.x, outPt.y + 18);
    }

    /* Draw All Filtered POIs */
    var pins = collectFullRegionMapPois(regId);
    for (var pi = 0; pi < pins.length; pi++) {
      var pin = pins[pi];
      var cPt = tf.worldToCanvas(pin.x, pin.z);
      if (cPt.x < -24 || cPt.x > cw + 24 || cPt.y < -24 || cPt.y > ch + 24) continue;
      var isHover = (vcState.hoverPin && vcState.hoverPin.id === pin.id);
      drawMapPinSymbol(ctx, pin.kind, cPt.x, cPt.y, pin.color, isHover ? 1.24 : 1.0);
      vcState.activePins.push(Object.assign({}, pin, {
        cx: cPt.x,
        cy: cPt.y,
        hitR: (pin.kind === 'HARVEST') ? 9 : 16
      }));
    }

    /* Draw AI Party Companions & Live Directional Player Arrow + Camera Vision Cone! */
    if (w && w.currentRegionId === regId && Array.isArray(w.party)) {
      var roleCols = {
        ironclad_vanguard: '#ef4444',
        sanctum_cleric: '#facc15',
        arcane_magus: '#3b82f6',
        shadow_skirmisher: '#22c55e'
      };
      for (var ai = 0; ai < w.party.length; ai++) {
        var ally = w.party[ai];
        if (!ally || ally.isLocal || ally.hp <= 0) continue;
        var aPt = tf.worldToCanvas(ally.x || 0, ally.z || 0);
        ctx.fillStyle = roleCols[ally.classId] || '#93c5fd';
        ctx.strokeStyle = '#090814';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(aPt.x, aPt.y, 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      var lh = w.getLocalHero ? w.getLocalHero() : null;
      if (lh) {
        var hPt = tf.worldToCanvas(lh.x || 0, lh.z || 0);
        /* Dashed guide line from Hero to Custom Waypoint if set! */
        if (vcState.customWaypoint && vcState.customWaypoint.regionId === regId) {
          var wpPt = tf.worldToCanvas(vcState.customWaypoint.x, vcState.customWaypoint.z);
          ctx.save();
          ctx.strokeStyle = 'rgba(96, 165, 250, 0.72)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 4]);
          ctx.beginPath(); ctx.moveTo(hPt.x, hPt.y); ctx.lineTo(wpPt.x, wpPt.y); ctx.stroke();
          ctx.restore();
        }
        drawLiveDirectionalPlayerArrow(ctx, hPt.x, hPt.y, getCameraForwardYawRad(), getHeroFacingBearingRad(lh), 36, 1.05);
      }
    }
  }

  /* ==========================================================================
   * 7. CONNECTED OVERWORLD CORNER MINI-MAP RADAR + 3D WAYPOINT SKY-BEAM
   * ========================================================================== */
  function ensureCornerMinimapDom() {
    if (typeof document === 'undefined' || !document.body) return null;
    var existing = document.getElementById('v100-minimap-widget');
    if (existing) return existing;

    var el = document.createElement('div');
    el.id = 'v100-minimap-widget';
    if (vcState.minimapCollapsed) el.classList.add('collapsed');
    el.innerHTML =
      '<canvas id="v100-minimap-canvas" width="160" height="160"></canvas>' +
      '<div id="v100-minimap-hdr">' +
      '  <span id="v100-minimap-coords">&#9830; Map</span>' +
      '  <button type="button" id="v100-minimap-collapse-btn" title="Expand or Collapse Mini-Map Radar">' + (vcState.minimapCollapsed ? '&#9650;' : '_') + '</button>' +
      '</div>' +
      '<div id="v100-minimap-zoom-row">' +
      '  <button type="button" id="v100-mm-zin" title="Zoom Radar In">+</button>' +
      '  <button type="button" id="v100-mm-zout" title="Zoom Radar Out">-</button>' +
      '</div>';
    document.body.appendChild(el);

    var toggleMmCollapse = function (e) {
      if (e) e.stopPropagation();
      vcState.minimapCollapsed = !vcState.minimapCollapsed;
      el.classList.toggle('collapsed', vcState.minimapCollapsed);
      var cBtn = document.getElementById('v100-minimap-collapse-btn');
      if (cBtn) cBtn.innerHTML = vcState.minimapCollapsed ? '&#9650;' : '_';
    };

    document.getElementById('v100-minimap-collapse-btn').addEventListener('click', toggleMmCollapse);
    el.addEventListener('click', function (e) {
      if (vcState.minimapCollapsed) {
        toggleMmCollapse(e);
      }
    });

    document.getElementById('v100-mm-zin').addEventListener('click', function (e) {
      e.stopPropagation();
      vcState.minimapZoomMeters = Math.max(36.0, vcState.minimapZoomMeters - 16.0);
    });
    document.getElementById('v100-mm-zout').addEventListener('click', function (e) {
      e.stopPropagation();
      vcState.minimapZoomMeters = Math.min(108.0, vcState.minimapZoomMeters + 16.0);
    });

    document.getElementById('v100-minimap-canvas').addEventListener('click', function () {
      var HW = root.LFGPatchV086_HudWorld;
      var w = resolveWorld();
      if (HW && typeof HW.openWorldMapModal === 'function') {
        HW.openWorldMapModal((w && w.currentRegionId) || null);
      }
    });

    /* Clicking #compass-ribbon also opens the Regional Topographic Map! */
    var rib = document.getElementById('compass-ribbon');
    if (rib && !rib.__v100MapClickBound) {
      rib.__v100MapClickBound = true;
      rib.addEventListener('click', function () {
        var HW = root.LFGPatchV086_HudWorld;
        var w = resolveWorld();
        if (HW && typeof HW.openWorldMapModal === 'function') {
          HW.openWorldMapModal((w && w.currentRegionId) || null);
        }
      });
    }

    return el;
  }

  function updateCornerMinimapAnd3dWaypoint() {
    var w = resolveWorld();
    var widget = ensureCornerMinimapDom();
    if (!widget || !w) return;

    var pg = document.getElementById('pregame-start-screen');
    var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
    var gd = document.getElementById('gear-drawer');
    var drawerOpen = !!(gd && gd.classList.contains('open'));

    if (pgOpen || w.zone !== 'CAMP' || drawerOpen) {
      widget.style.display = 'none';
      if (vcState.waypoint3dMesh) vcState.waypoint3dMesh.visible = false;
      return;
    }
    widget.style.display = 'block';

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return;
    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    /* Update 3D Custom Waypoint Sky-Beam in the Live Open World! */
    var T = root.THREE;
    var sc = vcState.scene;
    if (T && sc) {
      if (vcState.customWaypoint && vcState.customWaypoint.regionId === regId) {
        if (!vcState.waypoint3dMesh || vcState.waypoint3dMesh.parent !== sc) {
          var wpGrp = new T.Group();
          wpGrp.name = 'LFG_V100_CustomWaypointBeam';
          var beam = new T.Mesh(
            new T.CylinderGeometry(0.18, 0.52, 18.0, 14, 1, true),
            new T.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.34, side: T.DoubleSide, blending: T.AdditiveBlending, depthWrite: false })
          );
          beam.position.y = 9.0;
          var ring = new T.Mesh(
            new T.RingGeometry(0.85, 1.15, 24),
            new T.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.78, side: T.DoubleSide, depthWrite: false })
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.y = 0.08;
          wpGrp.add(beam, ring);
          sc.add(wpGrp);
          vcState.waypoint3dMesh = wpGrp;
        }
        var gy = sampleOpenWorldY(w, vcState.customWaypoint.x, vcState.customWaypoint.z);
        vcState.waypoint3dMesh.position.set(vcState.customWaypoint.x, gy, vcState.customWaypoint.z);
        vcState.waypoint3dMesh.visible = true;
        if (Math.hypot((lh.x || 0) - vcState.customWaypoint.x, (lh.z || 0) - vcState.customWaypoint.z) < 4.2) {
          /* Reached custom waypoint! */
          vcState.customWaypoint = null;
          vcState.waypoint3dMesh.visible = false;
        }
      } else if (vcState.waypoint3dMesh) {
        vcState.waypoint3dMesh.visible = false;
      }
    }

    var coordsEl = document.getElementById('v100-minimap-coords');
    if (coordsEl) {
      var OWc = root.LFGOpenWorld;
      var spC = OWc && OWc.REGION_SPECS && OWc.REGION_SPECS[regId];
      var shortPlace = spC ? spC.cityName.split(' ')[0] : 'Ashenhold';
      coordsEl.innerHTML = vcState.minimapCollapsed ? '&#9830; Map' : esc(shortPlace);
    }
    if (vcState.minimapCollapsed) return;

    var cv = document.getElementById('v100-minimap-canvas');
    var topo = bakeRegionalTopographicCanvas(regId);
    if (!cv || !topo) return;

    var S = 160;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#0e1b2a';
    ctx.fillRect(0, 0, S, S);

    /* Crop & scale real topographic map centered on Hero (North-Up ESO Radar) */
    var spanM = vcState.minimapZoomMeters * 2.0;
    var worldTotal = WORLD_HALF * 2.0;
    var pxPerM = S / spanM;
    var mapTotalPx = worldTotal * pxPerM;
    var drawX = S * 0.5 - (((lh.x || 0) + WORLD_HALF) / worldTotal) * mapTotalPx;
    var drawY = S * 0.5 - (((lh.z || 0) + WORLD_HALF) / worldTotal) * mapTotalPx;
    ctx.drawImage(topo, drawX, drawY, mapTotalPx, mapTotalPx);

    /* Nearby Enemies (Red pips within radar span) */
    if (Array.isArray(w.enemies)) {
      for (var ei = 0; ei < w.enemies.length; ei++) {
        var en = w.enemies[ei];
        if (!en || en.hp <= 0) continue;
        var ex = S * 0.5 + ((en.x || 0) - (lh.x || 0)) * pxPerM;
        var ez = S * 0.5 + ((en.z || 0) - (lh.z || 0)) * pxPerM;
        if (ex < 4 || ex > S - 4 || ez < 4 || ez > S - 4) continue;
        ctx.fillStyle = en.isBoss ? '#fde047' : '#ef4444';
        ctx.beginPath(); ctx.arc(ex, ez, en.isBoss ? 3.8 : 2.4, 0, Math.PI * 2); ctx.fill();
      }
    }

    /* Key Quest, Shrine, Delve, Chest & Waypoint Pins on Mini-Map */
    var pins = collectFullRegionMapPois(regId);
    for (var pi = 0; pi < pins.length; pi++) {
      var p = pins[pi];
      if (p.kind === 'HARVEST' || p.kind === 'NPC_TOWN' || p.kind === 'MONSTER_CAMP') continue;
      var dx = (p.x - (lh.x || 0)) * pxPerM;
      var dz = (p.z - (lh.z || 0)) * pxPerM;
      /* Clamp high-priority Main Quest / Waypoint pins onto radar border so you always see direction! */
      if (p.prio >= 95) {
        var rDist = Math.hypot(dx, dz);
        if (rDist > S * 0.43) {
          dx = (dx / rDist) * (S * 0.43);
          dz = (dz / rDist) * (S * 0.43);
        }
      } else if (Math.abs(dx) > S * 0.46 || Math.abs(dz) > S * 0.46) {
        continue;
      }
      drawMapPinSymbol(ctx, p.kind, S * 0.5 + dx, S * 0.5 + dz, p.color, 0.72);
    }

    /* Center Rotating Player Direction Arrow + Camera Vision Cone */
    drawLiveDirectionalPlayerArrow(ctx, S * 0.5, S * 0.5, getCameraForwardYawRad(), getHeroFacingBearingRad(lh), 28, 0.86);

    /* Crisp North 'N' Rim Badge */
    ctx.fillStyle = 'rgba(9,8,18,0.85)';
    ctx.fillRect(S * 0.5 - 7, 19, 14, 11);
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 8.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('N', S * 0.5, 28);
  }

  /* ==========================================================================
   * 8. SCROLLING 360-DEGREE MMORPG COMPASS RIBBON WITH DISTINCT MSQ / SQ ICONS
   * ========================================================================== */
  function ensureCompassOverlayDom() {
    var rib = document.getElementById('compass-ribbon');
    if (!rib) return null;
    var ov = document.getElementById('v090-compass-overlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'v090-compass-overlay';
      rib.appendChild(ov);
    }
    return ov;
  }

  function normAngleRad(a) {
    while (a > Math.PI) a -= Math.PI * 2;
    while (a < -Math.PI) a += Math.PI * 2;
    return a;
  }

  function getCompassPinSvg(kind) {
    if (kind === 'QUEST_MSQ') {
      return '<svg viewBox="0 0 16 16" width="11" height="11" fill="#facc15"><polygon points="8,0.8 10.1,5.6 15.2,8 10.1,10.4 8,15.2 5.9,10.4 0.8,8 5.9,5.6"/></svg>';
    }
    if (kind === 'QUEST_SQ') {
      return '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="#38bdf8" stroke-width="2.2"><polyline points="3,4 8,12 13,4"/><circle cx="8" cy="3" r="1.5" fill="#bae6fd" stroke="none"/></svg>';
    }
    if (kind === 'QUEST_TURNIN') {
      return '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="#4ade80" stroke-width="2.3"><circle cx="8" cy="8" r="6.3"/><polyline points="4.8,8.2 7.1,10.6 11.4,5.4"/></svg>';
    }
    if (kind === 'WAYPOINT') {
      return '<svg viewBox="0 0 16 16" width="10" height="10" fill="#60a5fa" stroke="#e0f2fe" stroke-width="1.3"><polygon points="8,1 13,8 8,15 3,8"/></svg>';
    }
    if (kind === 'WAYSHRINE') {
      return '<svg viewBox="0 0 16 16" width="10" height="10" fill="#38bdf8"><polygon points="8,1.5 13,8 8,14.5 3,8"/></svg>';
    }
    if (kind === 'CHEST') {
      return '<svg viewBox="0 0 16 16" width="10" height="10" fill="#fbbf24"><rect x="2.5" y="4" width="11" height="8.5" rx="1.5"/></svg>';
    }
    return '<svg viewBox="0 0 16 16" width="10" height="10" fill="currentColor"><path d="M3 14V7a5 5 0 0 1 10 0v7H3z"/></svg>';
  }

  function collectCompassRibbonPois(world, saveStore, regionId, hx, hz) {
    var all = collectFullRegionMapPois(regionId);
    var out = [];
    for (var i = 0; i < all.length; i++) {
      var p = all[i];
      if (p.kind === 'HARVEST' || p.kind === 'NPC_TOWN' || p.kind === 'MONSTER_CAMP') continue;
      var d = Math.hypot(p.x - hx, p.z - hz);
      if (p.kind === 'CHEST' && d > 52.0) continue;
      if (p.kind === 'WAYSHRINE' && (d < 4.5 || d > 165.0)) continue;
      if ((p.kind === 'CAVE' || p.kind === 'DUNGEON') && d > 135.0) continue;
      if (p.kind === 'GATE' && d > 145.0) continue;

      var shortTag = Math.round(d) + 'm';
      if (p.kind === 'WAYSHRINE') shortTag = 'Shrine ' + Math.round(d) + 'm';
      else if (p.kind === 'GATE') shortTag = p.title.split(' ')[0] + '-Gate ' + Math.round(d) + 'm';
      else if (p.kind === 'CAVE' || p.kind === 'DUNGEON') shortTag = (p.instanceId || 'Delve') + ' ' + Math.round(d) + 'm';
      else if (p.kind === 'WAYPOINT') shortTag = 'Pin ' + Math.round(d) + 'm';
      else if (p.kind === 'CHEST') shortTag = 'Chest ' + Math.round(d) + 'm';

      out.push({
        x: p.x, z: p.z, dist: d,
        kind: p.kind,
        color: p.color,
        svg: getCompassPinSvg(p.kind),
        tag: shortTag,
        prio: p.prio
      });
    }
    out.sort(function (a, b) { return b.prio - a.prio || a.dist - b.dist; });
    return out.slice(0, 5);
  }

  var DEGREE_TICKS = (function () {
    var arr = [];
    var cardMap = { 0: 'N', 45: 'NE', 90: 'E', 135: 'SE', 180: 'S', 225: 'SW', 270: 'W', 315: 'NW' };
    for (var deg = 0; deg < 360; deg += 15) {
      var rad = (deg * Math.PI) / 180.0;
      if (rad > Math.PI) rad -= Math.PI * 2;
      if (cardMap[deg]) {
        arr.push({ kind: 'CARD', lbl: cardMap[deg], north: deg === 0, rad: rad });
      } else if (deg % 30 === 0) {
        var s = String(deg);
        while (s.length < 3) s = '0' + s;
        arr.push({ kind: 'NUM', lbl: s, rad: rad });
      } else {
        arr.push({ kind: 'MINOR', rad: rad });
      }
    }
    return arr;
  })();

  function updateOpenWorldCompassAndMapGps() {
    var w = resolveWorld();
    if (!w) return;

    var pg = document.getElementById('pregame-start-screen');
    var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
    var ov = ensureCompassOverlayDom();
    var legacyInner = document.getElementById('compass-track-inner');
    if (!ov) return;

    if (pgOpen || w.zone !== 'CAMP') {
      ov.style.display = 'none';
      if (legacyInner) legacyInner.style.opacity = '1';
      return;
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return;

    ov.style.display = 'block';
    if (legacyInner) legacyInner.style.opacity = '0';

    var heading = getCameraForwardYawRad();
    var fovSpan = 1.78;
    var html = [
      '<div id="v090-cmp-center-notch"></div>'
    ];

    /* STEP 8B FIX: Clean Cardinal & Intercardinal Tape (N, NE, E, SE, S, SW, W, NW + subtle ticks -- zero numeric degree clutter!) */
    for (var ti = 0; ti < DEGREE_TICKS.length; ti++) {
      var tk = DEGREE_TICKS[ti];
      var diff = normAngleRad(tk.rad - heading);
      if (Math.abs(diff) <= fovSpan * 0.5) {
        var pct = 50 + (diff / (fovSpan * 0.5)) * 46.5;
        if (tk.kind === 'CARD') {
          html.push('<span class="v090-cmp-tick' + (tk.north ? ' north' : '') + '" style="left:' + pct.toFixed(1) + '%;">' + tk.lbl + '</span>');
        } else {
          html.push('<span class="v100-cmp-deg-minor" style="left:' + pct.toFixed(1) + '%;"></span>');
        }
      }
    }

    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var pois = collectCompassRibbonPois(w, resolveSaveStore(), regId, lh.x || 0, lh.z || 0);
    var usedPinPcts = [];
    for (var pi = 0; pi < pois.length; pi++) {
      var poi = pois[pi];
      var pAng = Math.atan2(poi.x - (lh.x || 0), -(poi.z - (lh.z || 0)));
      var pDiff = normAngleRad(pAng - heading);
      var clampedDiff = (poi.prio >= 95)
        ? Math.max(-fovSpan * 0.46, Math.min(fovSpan * 0.46, pDiff))
        : pDiff;
      if (Math.abs(clampedDiff) <= fovSpan * 0.48) {
        var pPct = 50 + (clampedDiff / (fovSpan * 0.5)) * 46;
        var overlap = false;
        for (var ui = 0; ui < usedPinPcts.length; ui++) {
          if (Math.abs(pPct - usedPinPcts[ui]) < 11.5 && poi.prio < 95) { overlap = true; break; }
        }
        if (overlap) continue;
        usedPinPcts.push(pPct);
        html.push(
          '<span class="v090-cmp-pin" style="left:' + pPct.toFixed(1) + '%;color:' + poi.color + ';">' +
            poi.svg + '<span>' + esc(poi.tag) + '</span>' +
          '</span>'
        );
      }
    }
    ov.innerHTML = html.join('');

    /* Live refresh full World Map if currently open! */
    renderCartographicMapFrame();
  }

  /* ==========================================================================
   * 8B. COMBAT TOP-RIGHT HUD SWAP (MINI-MAP <-> TARGET CREST), AUTO-DISMISS
   *     CENTER TOAST & UNIFIED ESO CONTINENT ATLAS INSIDE SETTINGS -> WORLD MAP
   * ========================================================================== */
  function renderInlineSettingsContinentCanvas() {
    if (typeof document === 'undefined') return;
    var setModal = document.getElementById('settings-modal');
    var atlasBox = document.getElementById('atlas-region-detail');
    if (!setModal || !setModal.classList.contains('active') || !atlasBox) return;

    var stage = document.getElementById('v100-settings-inline-map-stage');
    if (!stage) {
      atlasBox.style.display = 'flex';
      atlasBox.style.flexDirection = 'column';
      atlasBox.style.gap = '8px';
      atlasBox.innerHTML =
        '<div id="v100-settings-inline-map-stage" style="position:relative;width:100%;height:min(46vh,360px);min-height:225px;border-radius:10px;overflow:hidden;border:1.5px solid #d4af37;background:#0a1520;cursor:pointer;">' +
          '<canvas id="v100-settings-inline-canvas" style="width:100%;height:100%;display:block;"></canvas>' +
          '<button type="button" class="btn primary" id="v100-settings-open-full-map" style="position:absolute;top:8px;right:8px;font-size:10px;padding:4px 9px;">Expand Fullscreen Regional &amp; World Map [M]</button>' +
          '<div id="v100-settings-map-tooltip"></div>' +
        '</div>' +
        '<div id="v100-settings-wayshrine-row" style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;"></div>';

      stage = document.getElementById('v100-settings-inline-map-stage');
      var fullBtn = document.getElementById('v100-settings-open-full-map');
      var cvIn = document.getElementById('v100-settings-inline-canvas');

      fullBtn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        setModal.classList.remove('active');
        var HW = root.LFGPatchV086_HudWorld;
        if (HW && typeof HW.openWorldMapModal === 'function') {
          HW.openWorldMapModal('CONTINENT');
        }
      });

      cvIn.addEventListener('pointermove', function (ev) {
        var r = cvIn.getBoundingClientRect();
        var lx = ev.clientX - r.left, ly = ev.clientY - r.top;
        var hit = null, bestD = 26;
        for (var i = vcState.settingsPins.length - 1; i >= 0; i--) {
          var p = vcState.settingsPins[i];
          var d = Math.hypot(lx - p.cx, ly - p.cy);
          if (d <= (p.hitR || 22) && d < bestD) { bestD = d; hit = p; }
        }
        vcState.settingsHoverPin = hit;
        var tt = document.getElementById('v100-settings-map-tooltip');
        if (tt) {
          if (hit) {
            tt.style.display = 'block';
            tt.style.left = Math.min(r.width - 235, Math.max(8, lx + 12)) + 'px';
            tt.style.top = Math.min(r.height - 64, Math.max(8, ly - 10)) + 'px';
            tt.innerHTML = '<strong style="color:' + esc(hit.color || '#fde047') + ';">' + esc(hit.title) + '</strong>' +
              '<div style="font-size:9.5px;color:#cbd5e1;margin-top:2px;">' + esc(hit.sub) + '</div>';
          } else {
            tt.style.display = 'none';
          }
        }
      });

      cvIn.addEventListener('click', function (ev) {
        var r = cvIn.getBoundingClientRect();
        var lx = ev.clientX - r.left, ly = ev.clientY - r.top;
        var hit = null, bestD = 32;
        for (var i = vcState.settingsPins.length - 1; i >= 0; i--) {
          var p = vcState.settingsPins[i];
          var d = Math.hypot(lx - p.cx, ly - p.cy);
          if (d <= (p.hitR || 28) && d < bestD) { bestD = d; hit = p; }
        }
        setModal.classList.remove('active');
        var HW = root.LFGPatchV086_HudWorld;
        if (HW && typeof HW.openWorldMapModal === 'function') {
          HW.openWorldMapModal(hit && hit.regionId ? hit.regionId : 'CONTINENT');
        }
      });
    }

    var cv = document.getElementById('v100-settings-inline-canvas');
    var wsRow = document.getElementById('v100-settings-wayshrine-row');
    if (!cv || cv.clientWidth < 40) return;

    var cw = Math.max(260, Math.floor(cv.clientWidth));
    var ch = Math.max(180, Math.floor(cv.clientHeight));
    var dpr = Math.min(root.devicePixelRatio || 1, 2);
    if (cv.width !== Math.floor(cw * dpr) || cv.height !== Math.floor(ch * dpr)) {
      cv.width = Math.floor(cw * dpr);
      cv.height = Math.floor(ch * dpr);
    }
    var ctx = cv.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var baseC = ensureContinentBaseCanvas();
    ctx.drawImage(baseC, 0, 0, cw, ch);

    var sx = cw / baseC.width;
    var sy = ch / baseC.height;
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var Eng = root.LFGEngine;
    var curRegId = (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
    vcState.settingsPins = [];

    for (var li = 0; li < CONTINENT_LANDMARKS.length; li++) {
      var lm = CONTINENT_LANDMARKS[li];
      var lpx = lm.x * sx, lpy = lm.y * sy;
      drawMapPinSymbol(ctx, lm.kind, lpx, lpy, lm.color, 0.78);
      vcState.settingsPins.push({
        cx: lpx, cy: lpy, hitR: 14,
        title: lm.title, sub: lm.sub, color: lm.color, regionId: lm.reg
      });
    }

    Object.keys(CONTINENT_LAYOUT).forEach(function (rid) {
      var lay = CONTINENT_LAYOUT[rid];
      var rg = Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[rid];
      var px = lay.x * sx, py = lay.y * sy;
      var isHere = (rid === curRegId);
      var gate = checkRegionTravelEligibility(rid, ss);

      if (isHere) {
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.arc(px, py, 18, 0, Math.PI * 2); ctx.stroke();
      }
      drawMapPinSymbol(ctx, 'WAYSHRINE', px, py, lay.color, 1.0);

      var bw = 128, bh = 26;
      ctx.fillStyle = 'rgba(10, 8, 20, 0.90)';
      ctx.strokeStyle = isHere ? '#fde047' : (gate.allowed ? lay.color : '#ef4444');
      ctx.lineWidth = isHere ? 1.8 : 1.1;
      ctx.fillRect(px - bw * 0.5, py + 11, bw, bh);
      ctx.strokeRect(px - bw * 0.5, py + 11, bw, bh);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 10px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(lay.short, px, py + 22);
      ctx.fillStyle = isHere ? '#fde047' : (gate.allowed ? lay.color : '#fca5a5');
      ctx.font = 'bold 8.4px sans-serif';
      var lvStr = gate.allowed ? ('Lv.' + (rg ? rg.levelBand[0] + '-' + rg.levelBand[1] : gate.reqLv + '+')) : ('Locked Lv.' + gate.reqLv + '+');
      ctx.fillText(lvStr + (isHere ? ' * HERE' : ''), px, py + 33);

      vcState.settingsPins.push({
        cx: px, cy: py + 12, hitR: 34,
        title: lay.short + ' (' + lay.sub + ')',
        sub: 'Click to Open Detailed Topographic Zone Map',
        color: lay.color,
        regionId: rid
      });
    });

    if (wsRow) {
      var heroLvKey = (ss && ss.profile && ss.profile.activeClassId) + ':' + curRegId + ':' +
        ((ss && ss.getClassProgress && ss.profile) ? (ss.getClassProgress(ss.profile.activeClassId || 'ironclad_vanguard').level || 1) : 1);
      if (wsRow.dataset.sig !== heroLvKey) {
        wsRow.dataset.sig = heroLvKey;
        wsRow.innerHTML = '<strong style="font-size:10px;color:#fde047;">Wayshrine Fast Travel:</strong>' +
          Object.keys(CONTINENT_LAYOUT).map(function (rid) {
            var rg = Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[rid];
            if (!rg) return '';
            var g = checkRegionTravelEligibility(rid, ss);
            return '<button type="button" class="btn' + (rid === curRegId ? ' primary' : '') + '" data-v100setshrine="' + esc(rid) + '" style="font-size:9.5px;padding:4px 8px;' + (!g.allowed ? 'opacity:0.65;border-color:#ef4444;' : '') + '">' +
              (g.allowed ? '&#9830; ' : '&#128274; ') + esc(rg.cityName) + (g.allowed ? '' : (' (Lv.' + g.reqLv + '+)')) + '</button>';
          }).join('');
        wsRow.querySelectorAll('[data-v100setshrine]').forEach(function (b) {
          b.addEventListener('click', function () {
            executeMapWaystoneFastTravel(b.getAttribute('data-v100setshrine'));
          });
        });
      }
    }
  }

  function syncCombatTopRightHudSwapAndToast() {
    if (typeof document === 'undefined' || !document.body) return;
    var w = resolveWorld();
    var bossHud = document.getElementById('boss-hud');
    var bossShown = !!(bossHud && bossHud.classList.contains('active') && !document.body.classList.contains('v100-suppress-boss-hud'));
    var inFight = !!(w && w.inCombat && !isStartMenuVisible());
    /* Fade out top-right Mini-Map whenever Target Crest is active or player is in active combat */
    document.body.classList.toggle('v100-target-crest-up', (bossShown || (inFight && bossHud && bossHud.classList.contains('active'))));

    /* Auto-dismiss #combat-toast after 4.2s so notifications never linger or clip! */
    var toast = document.getElementById('combat-toast');
    if (toast && toast.style.display !== 'none' && toast.textContent) {
      var now = Date.now();
      if (toast.textContent !== vcState.lastToastText) {
        vcState.lastToastText = toast.textContent;
        vcState.toastHideAtMs = now + 4200;
      } else if (vcState.toastHideAtMs > 0 && now >= vcState.toastHideAtMs) {
        toast.style.display = 'none';
        vcState.lastToastText = '';
        vcState.toastHideAtMs = 0;
      }
    }

    renderInlineSettingsContinentCanvas();
  }

  function isStartMenuVisible() {
    var pg = typeof document !== 'undefined' ? document.getElementById('pregame-start-screen') : null;
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  /* ==========================================================================
   * 9. HOOK RENDER & ENGINE LOOPS
   * ========================================================================== */
  function installStep4VfxAndCompass() {
    injectCompassAndMapStyles();
    installVolumetricVfxPatches();
    installCartographicWorldMap();
    ensureCornerMinimapDom();

    var Eng = root.LFGEngine;
    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v090CompassHooked) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v090CompassHooked = true;
      var prevStep = CWP.step || CWP.stepTick;
      var wrapped = function (dt) {
        vcState.world = this;
        if (this.saveStore) vcState.saveStore = this.saveStore;
        return prevStep.apply(this, arguments);
      };
      if (CWP.step) CWP.step = wrapped;
      else CWP.stepTick = wrapped;
    }

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v090VfxCompassRenderHooked) {
      GWM.prototype.__v090VfxCompassRenderHooked = true;
      var prevRender = GWM.prototype.renderFrame;
      GWM.prototype.renderFrame = function (scene, camera) {
        vcState.worldMgr = this;
        vcState.scene = scene;
        vcState.camera = camera;
        if (this.wTex && vcState.smoothAtlas && this.wTex.pixelAtlas !== vcState.smoothAtlas) {
          this.wTex.pixelAtlas = vcState.smoothAtlas;
          if (this.pixelVfx) this.pixelVfx.atlas = vcState.smoothAtlas;
        }
        if (!document.getElementById('v100-carto-stage')) {
          installCartographicWorldMap();
        }
        var res = prevRender.apply(this, arguments);
        var now = Date.now();
        if (now - vcState.lastCompassMs >= 50) {
          vcState.lastCompassMs = now;
          updateOpenWorldCompassAndMapGps();
        }
        if (now - vcState.lastMinimapMs >= 55) {
          vcState.lastMinimapMs = now;
          updateCornerMinimapAnd3dWaypoint();
          syncCombatTopRightHudSwapAndToast();
        }
        return res;
      };
    }
  }

  root.LFGVfxCompass = {
    version: '1.0.5-STEP9B',
    state: vcState,
    buildRealisticSpellAtlas: buildRealisticSpellAtlas,
    bakeRegionalTopographicCanvas: bakeRegionalTopographicCanvas,
    updateOpenWorldCompassAndMapGps: updateOpenWorldCompassAndMapGps,
    renderCartographicMapFrame: renderCartographicMapFrame
  };

  installStep4VfxAndCompass();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(installStep4VfxAndCompass, 45);
      });
    } else {
      setTimeout(installStep4VfxAndCompass, 45);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
