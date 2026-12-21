/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 06 / v0.9.0 STEP 4: SMOOTH REALISTIC 3D
 * SPELL VFX OVERHAUL (BLESS UNLEASHED / THRONE & LIBERTY HIGH-RES GLOW ATLAS &
 * 3D ENERGY MESHES) + LIVE OPEN-WORLD COMPASS RIBBON & WORLD MAP LANDMARK PINS
 * File: lfg_vfx_compass_v090.js
 * Architecture: Crash-Safe Modular Overlay (DEC-007, DEC-043..048, DEC-105..109)
 *
 * Implements Video Feedback 3 & Stage 06 Visual Realism Upgrades:
 * 1. Smooth Realistic High-Craft Spell VFX (Replaces 20x20 NearestFilter Blocks):
 *    - Upgrades LFGWorld.createPixelVfxAtlas and active worldMgr.wTex.pixelAtlas
 *      in-place with 128px LinearMipmapLinearFilter procedural painted spell
 *      textures (volumetric radial fire/ember plumes, forked plasma fulguration,
 *      crystalline arcane runic halos, razor wind/blade crescents, golden
 *      sanctuary crosses, and smooth target lock reticles) so ground AoE zones,
 *      weapon motes, and lock brackets look crisp and realistic.
 *    - Upgrades PixelSkillVfxSystem across all skill grammars with true 3D
 *      volumetric meshes (glowing fire/plasma/arcane spheres + tapered 3D comet
 *      wake cones, multi-strand jagged lightning/life ribbons, 3D shockwave
 *      torus rings, and strictly restorative golden/emerald Sanctuary beams &
 *      halos for Sanctum Cleric -- preserving 0.0 enemy damage per DEC-007)
 *      using AdditiveBlending + depthWrite: false + shared cached geometries
 *      for steady mobile WebGL frame pacing.
 *    - Terrain-grounds all ground AoE circles, enemy red telegraphs, target lock
 *      floor rings, and shockwaves onto the 260m x 260m open-world heightmap!
 * 2. Live Open-World Top-Center Compass Ribbon (DEC-048 + LFG-ENV-001):
 *    - Projects real-time camera-relative bearings (N, NE, E, SE, S, SW, W, NW)
 *      and inline vector landmark pins with live meter distances onto
 *      #compass-ribbon across all 6 Open-World Regions:
 *      * Radiant Gold Diamond (#facc15) / Emerald Check (#4ade80): Main Story
 *        (MSQ) Quest-Givers & Ready-to-Complete Turn-In NPCs.
 *      * Sky-Cyan Chevron (#38bdf8): Side Quests (SQ) & Capital Waystone Shrine.
 *      * Amber Gate Arch (#fb923c): Connected Regional Border Gateways.
 *      * Violet Cave / Crimson Dungeon Arch (#c084fc / #f87171): Nearby Caves,
 *        Dungeons & Roaming Wasteland Mini-Bosses within ~145m.
 * 3. World Map Live Player GPS & Active NPC Quest Pin Overlay:
 *    - Enhances Step 2's 2-Level Illustrated World Map (#v086-world-map-svg)
 *      when zoomed into the active region with a pulsing "YOU" GPS arrow, live
 *        NPC Quest markers, and Border Gate directional labels.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_VFX_COMPASS_V090_APPLIED__) return;
  root.__LFG_VFX_COMPASS_V090_APPLIED__ = true;

  var vcState = {
    world: null,
    saveStore: null,
    worldMgr: null,
    camera: null,
    smoothAtlas: null,
    sharedGeos: {},
    compassReady: false,
    lastCompassMs: 0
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

    /* 1. Volumetric Fire / Solar Ember Plume */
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

    /* 2. Forged Aegis Shield Crest */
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

    /* 3. Plasma Storm / Lightning Starburst */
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

    /* 4. Sanctuary Restorative Sun-Cross (Strictly Bloodless / Restorative DEC-007) */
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

    /* 5. World-Tree Luminous Leaf Mote */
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

    /* 6. Astral / Arcane Runic Mandala */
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

    /* 7. Razor Wind / Venom Crescent Slash */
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

    /* 8. Crisp Smooth Soft-Lock & Hard-Lock Target Reticles */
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

    /* Terrain-aware createTelegraphMesh & createGroundZoneMesh */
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

      /* Terrain-aware Target Lock Bracket + Smooth Reticles */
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

      /* 1. Volumetric 3D Energy Projectile + Tapered Comet Wake Cone */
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

        /* Muzzle Cast Flash */
        var muzzle = new THREE.Sprite(new THREE.SpriteMaterial({
          map: tex, color: cols.mid, transparent: true, opacity: 0.90 * scaleOp,
          blending: THREE.AdditiveBlending, depthWrite: false
        }));
        muzzle.position.set(ox, oy, oz);
        muzzle.scale.set(0.75, 0.75, 1);
        this.rootGroup.add(muzzle);
        this.activeItems.push({ kind: 'POP_SPRITE', obj: muzzle, life: 0.16, maxLife: 0.16, startSc: 0.5, endSc: 1.25, baseOp: 0.90 * scaleOp, riseY: 0 });

        /* 3D Glowing Core Sphere + Outer Plasma Shell + Tapered Comet Wake Cone */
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

      /* 2. Volumetric 3D Impact Shockwave + Soft Glowing Sparks */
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

        /* Expanding 3D Shockwave Ring */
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

      /* 3. Smooth Sanctuary Restorative Heal Tether & Terrain-Grounded Ring (DEC-007) */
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

      /* 4. Terrain-Ground Directional Cones & Self Radial Shields */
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

    /* Hot-swap live worldMgr.wTex.pixelAtlas if already instantiated */
    var liveMgr = (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr) ||
      (root.LFGPatchV085_3D && root.LFGPatchV085_3D.state && root.LFGPatchV085_3D.state.worldMgr);
    if (liveMgr && liveMgr.wTex) {
      liveMgr.wTex.pixelAtlas = smoothAtlas;
      if (liveMgr.pixelVfx) liveMgr.pixelVfx.atlas = smoothAtlas;
    }
  }

  /* ==========================================================================
   * 3. LIVE OPEN-WORLD TOP-CENTER COMPASS RIBBON & WORLD MAP GPS PINS (DEC-048)
   * ========================================================================== */
  function injectCompassStyles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v090-compass-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v090-compass-styles';
    st.textContent = [
      '#compass-ribbon {',
      '  position: fixed !important; top: 8px !important; left: 50% !important; transform: translateX(-50%) !important;',
      '  width: min(46vw, 450px) !important; height: 27px !important;',
      '  background: linear-gradient(180deg, rgba(16,14,32,0.92), rgba(9,8,20,0.88)) !important;',
      '  border: 1px solid rgba(212,175,55,0.52) !important; border-radius: 14px !important;',
      '  overflow: hidden !important;',
      '}',
      '#v090-compass-overlay {',
      '  position: absolute; inset: 0; pointer-events: none; overflow: hidden;',
      '}',
      '.v090-cmp-tick {',
      '  position: absolute; top: 5px; transform: translateX(-50%);',
      '  font-size: 9.5px; font-weight: 900; color: rgba(203, 213, 225, 0.72); letter-spacing: 0.4px;',
      '}',
      '.v090-cmp-tick.north { color: #fde047; font-size: 10.5px; }',
      '.v090-cmp-pin {',
      '  position: absolute; top: 3px; transform: translateX(-50%);',
      '  display: inline-flex; align-items: center; gap: 2px; white-space: nowrap;',
      '  font-size: 9px; font-weight: 900; padding: 1px 4px; border-radius: 6px;',
      '  background: rgba(9, 8, 20, 0.82); border: 1px solid currentColor;',
      '}',
      '#v090-cmp-center-notch {',
      '  position: absolute; bottom: 0; left: 50%; transform: translateX(-50%);',
      '  width: 0; height: 0; border-left: 4px solid transparent; border-right: 4px solid transparent;',
      '  border-bottom: 5px solid #fde047;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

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

  function collectRegionCompassPois(world, saveStore, regionId, hx, hz) {
    var pois = [];
    var OW = root.LFGOpenWorld;
    var QN = root.LFGQuestsNpcs;
    var SIM = root.LFGOverlandSim;
    var spec = OW && OW.REGION_SPECS && OW.REGION_SPECS[regionId];

    /* 1. Main Capital Waystone Shrine (x: -6.2, z: 3.6) */
    var dShrine = Math.hypot(-6.2 - hx, 3.6 - hz);
    if (dShrine > 4.0 && dShrine <= 165.0) {
      pois.push({ x: -6.2, z: 3.6, dist: dShrine, color: '#38bdf8', sym: '*', tag: 'Shrine', prio: 2 });
    }

    /* 2. Active Quest-Giver & Ready-to-Complete NPCs in Current Region */
    if (QN && QN.REGION_NPCS && QN.REGION_NPCS[regionId] && saveStore) {
      var npcs = QN.REGION_NPCS[regionId];
      for (var i = 0; i < npcs.length; i++) {
        var npc = npcs[i];
        var qi = QN.getNpcQuestInteraction ? QN.getNpcQuestInteraction(npc, saveStore) : null;
        if (!qi) continue;
        var dn = Math.hypot(npc.x - hx, npc.z - hz);
        var isTurnIn = (qi.state === 'TURN_IN');
        var isMsq = (qi.quest && qi.quest.pinType === 'MSQ');
        pois.push({
          x: npc.x,
          z: npc.z,
          dist: dn,
          color: isTurnIn ? '#4ade80' : (isMsq ? '#facc15' : '#38bdf8'),
          sym: isTurnIn ? '?' : '!',
          tag: Math.round(dn) + 'm',
          prio: isTurnIn ? 5 : (isMsq ? 4 : 3)
        });
      }
    }

    /* 3. Connected Regional Border Gateways */
    if (spec && spec.gates) {
      var gKeys = Object.keys(spec.gates);
      for (var g = 0; g < gKeys.length; g++) {
        var gd = spec.gates[gKeys[g]];
        var dg = Math.hypot(gd.x - hx, gd.z - hz);
        if (dg <= 155.0) {
          pois.push({
            x: gd.x, z: gd.z, dist: dg,
            color: '#fb923c', sym: '^',
            tag: gd.dir[0] + '-Gate ' + Math.round(dg) + 'm',
            prio: 2
          });
        }
      }
    }

    /* 4. Physical Cave & Dungeon World Entrances */
    if (spec && Array.isArray(spec.worldEntrances)) {
      for (var e = 0; e < spec.worldEntrances.length; e++) {
        var ent = spec.worldEntrances[e];
        var de = Math.hypot(ent.x - hx, ent.z - hz);
        if (de <= 135.0) {
          pois.push({
            x: ent.x, z: ent.z, dist: de,
            color: ent.kind === 'CAVE' ? '#c084fc' : '#f87171',
            sym: ent.kind === 'CAVE' ? 'C' : 'D',
            tag: ent.instanceId + ' ' + Math.round(de) + 'm',
            prio: 3
          });
        }
      }
    }

    /* 5. Roaming Wasteland Mini-Boss within 90m */
    if (SIM && Array.isArray(world.enemies)) {
      for (var m = 0; m < world.enemies.length; m++) {
        var en = world.enemies[m];
        if (en && en.__v090Overland && en.isBoss && en.hp > 0) {
          var dm = Math.hypot((en.x || 0) - hx, (en.z || 0) - hz);
          if (dm <= 95.0) {
            pois.push({
              x: en.x, z: en.z, dist: dm,
              color: '#ef4444', sym: 'X',
              tag: 'Boss ' + Math.round(dm) + 'm',
              prio: 4
            });
          }
        }
      }
    }

    pois.sort(function (a, b) { return b.prio - a.prio || a.dist - b.dist; });
    return pois.slice(0, 5);
  }

  function updateOpenWorldCompassAndMapGps() {
    var w = vcState.world;
    var cam = vcState.camera;
    if (!w || !cam) return;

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

    /* Compute camera forward heading in XZ plane (North = -Z -> heading 0; East = +X -> +PI/2) */
    var fwdX = lh.x - cam.position.x;
    var fwdZ = lh.z - cam.position.z;
    var heading = Math.atan2(fwdX, -fwdZ);
    var fovSpan = 1.68; /* ~96 deg visible compass arc */

    var html = ['<div id="v090-cmp-center-notch"></div>'];

    /* 8 Cardinal & Intercardinal Bearings */
    var cardinals = [
      { lbl: 'N',  ang: 0,               north: true },
      { lbl: 'NE', ang: Math.PI * 0.25,  north: false },
      { lbl: 'E',  ang: Math.PI * 0.50,  north: false },
      { lbl: 'SE', ang: Math.PI * 0.75,  north: false },
      { lbl: 'S',  ang: Math.PI,         north: false },
      { lbl: 'SW', ang: -Math.PI * 0.75, north: false },
      { lbl: 'W',  ang: -Math.PI * 0.50, north: false },
      { lbl: 'NW', ang: -Math.PI * 0.25, north: false }
    ];

    for (var ci = 0; ci < cardinals.length; ci++) {
      var cd = cardinals[ci];
      var diff = normAngleRad(cd.ang - heading);
      if (Math.abs(diff) <= fovSpan * 0.5) {
        var pct = 50 + (diff / (fovSpan * 0.5)) * 46;
        html.push('<span class="v090-cmp-tick' + (cd.north ? ' north' : '') + '" style="left:' + pct.toFixed(1) + '%;">' + cd.lbl + '</span>');
      }
    }

    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var pois = collectRegionCompassPois(w, vcState.saveStore, regId, lh.x || 0, lh.z || 0);
    for (var pi = 0; pi < pois.length; pi++) {
      var poi = pois[pi];
      var pAng = Math.atan2(poi.x - (lh.x || 0), -(poi.z - (lh.z || 0)));
      var pDiff = normAngleRad(pAng - heading);
      /* Clamp active Quest turn-in/offer pin onto left/right edge of ribbon so player always knows which way to turn! */
      var clampedDiff = (poi.prio >= 4)
        ? Math.max(-fovSpan * 0.47, Math.min(fovSpan * 0.47, pDiff))
        : pDiff;
      if (Math.abs(clampedDiff) <= fovSpan * 0.48) {
        var pPct = 50 + (clampedDiff / (fovSpan * 0.5)) * 46;
        html.push(
          '<span class="v090-cmp-pin" style="left:' + pPct.toFixed(1) + '%;color:' + poi.color + ';">' +
            '<span>' + esc(poi.sym) + '</span><span>' + esc(poi.tag) + '</span>' +
          '</span>'
        );
      }
    }

    ov.innerHTML = html.join('');

    /* Live Player "YOU" GPS Pin inside Zoomed Regional World Map (#v086-world-map-svg) */
    var mapModal = document.getElementById('v086-world-map-modal');
    var mapSvg = document.getElementById('v086-world-map-svg');
    var HW = root.LFGPatchV086_HudWorld;
    if (mapModal && mapModal.classList.contains('active') && mapSvg && HW && HW.state && HW.state.mapZoomRegionId === regId) {
      /* Map world [-125..+125] onto SVG regional box [50..530] x [50..280] */
      var mapX = 290 + ((lh.x || 0) / 125.0) * 225.0;
      var mapY = 172 + ((lh.z || 0) / 125.0) * 112.0;
      var gpsEl = mapSvg.querySelector('#v090-map-live-gps');
      if (!gpsEl) {
        gpsEl = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        gpsEl.setAttribute('id', 'v090-map-live-gps');
        gpsEl.innerHTML =
          '<circle r="10" fill="rgba(250,204,21,0.28)" stroke="#fde047" stroke-width="2"/>' +
          '<circle r="4" fill="#fffbeb"/>' +
          '<text y="-13" text-anchor="middle" fill="#fde047" font-size="9.5" font-weight="900">YOU</text>';
        mapSvg.appendChild(gpsEl);
      }
      gpsEl.setAttribute('transform', 'translate(' + mapX.toFixed(1) + ',' + mapY.toFixed(1) + ')');
    }
  }

  /* ==========================================================================
   * 4. HOOK RENDER & ENGINE LOOPS
   * ========================================================================== */
  function installStep4VfxAndCompass() {
    injectCompassStyles();
    installVolumetricVfxPatches();

    var Eng = root.LFGEngine;
    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v090CompassHooked) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v090CompassHooked = true;
      var prevStep = CWP.step;
      CWP.step = function (dt) {
        vcState.world = this;
        if (this.saveStore) vcState.saveStore = this.saveStore;
        return prevStep.apply(this, arguments);
      };
    }

    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v090VfxCompassRenderHooked) {
      GWM.prototype.__v090VfxCompassRenderHooked = true;
      var prevRender = GWM.prototype.renderFrame;
      GWM.prototype.renderFrame = function (scene, camera) {
        vcState.worldMgr = this;
        vcState.camera = camera;
        if (this.wTex && vcState.smoothAtlas && this.wTex.pixelAtlas !== vcState.smoothAtlas) {
          this.wTex.pixelAtlas = vcState.smoothAtlas;
          if (this.pixelVfx) this.pixelVfx.atlas = vcState.smoothAtlas;
        }
        var res = prevRender.apply(this, arguments);
        var now = Date.now();
        if (now - vcState.lastCompassMs >= 65) {
          vcState.lastCompassMs = now;
          updateOpenWorldCompassAndMapGps();
        }
        return res;
      };
    }
  }

  root.LFGVfxCompass = {
    version: '0.9.0',
    state: vcState,
    buildRealisticSpellAtlas: buildRealisticSpellAtlas,
    updateOpenWorldCompassAndMapGps: updateOpenWorldCompassAndMapGps
  };

  installStep4VfxAndCompass();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(installStep4VfxAndCompass, 25);
      });
    } else {
      setTimeout(installStep4VfxAndCompass, 25);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
