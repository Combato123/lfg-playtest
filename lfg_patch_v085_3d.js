/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 05.8.5 STEP 2: 3D MODELS, SHIELD KINEMATICS,
 * TURNTABLE STUDIO LIGHTING, CAMERA-PROXIMITY FADE & DUNGEON BREADCRUMBS
 * File: lfg_patch_v085_3d.js
 * Architecture: Crash-Safe Modular Overlay (DEC-105 / DEC-107)
 *
 * Locked Human QA Decisions Implemented:
 * - OQ-V85-01 (Option A): Defaults all heroes & weapons to High-Craft Curved
 *   Sculpted PBR Rigs (LatheGeometry / ExtrudeGeometry curved cuirasses,
 *   visored knight helms, High-Elf Cleric ears/locks/circlet, layered
 *   pauldrons, curved kite shields, World-Tree & Dragon-Pyre staves) with full
 *   Mount, Spatial Lumen Orbs, and Male/Female silhouette support -- bypassing
 *   coarse box-primitive .glb limb swaps (Video 03:17-03:24).
 * - Video Fix #8 (03:26-03:37): Solved 3D Euler kinematics for Active Block
 *   (isBlocking) so the Paladin kite shield raises upright (+Y = 0.998) and
 *   squared straight forward (+Z = 0.998) across the Vanguard's chest & chin
 *   instead of sticking out flat horizontally, and replaces wide side-floating
 *   red shield sprites with a compact forward Golden-Crimson Aegis Ward Arc.
 * - Video Fix #3 (01:15-01:26) & Fix #7 (03:17-03:24): Adds a 3-Point Studio
 *   Spotlight Rig + Rotating Gilded Astral Pedestal on the Start Menu 3D
 *   Turntable, plus a subtle Camera-Linked Hero/Boss Fill & Rim Light inside
 *   dark Sunken Reliquary dungeon vaults.
 * - Video Fix #6 (02:50-03:06): Smoothly fades AI/Co-Op companions within
 *   3.15m of the camera lens (or inside the camera-to-player sightline) down
 *   to 16% opacity both in and out of combat, widens OOC AI companion follow
 *   spacing to a 2.65m-3.55m rear-flank V-formation, and caps mobile touch DPR
 *   at 1.5 for steady 60 FPS frame pacing.
 * - Video Fix #10 (04:18): Projects 4 pulsing Golden First-Bell Floor-Wisp
 *   Breadcrumbs pointing toward the next Dungeon Beat in The Sunken Reliquary.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_PATCH_V085_3D_APPLIED__) return;
  root.__LFG_PATCH_V085_3D_APPLIED__ = true;

  var state = {
    world: null,
    saveStore: null,
    worldMgr: null,
    cameraPos: { x: 0, y: 8, z: 14, valid: false },
    localHeroPos: { x: 0, y: 0, z: 0, yaw: 0, valid: false },
    turntableAutoSpinPausedUntil: 0,
    turntableAngleOffset: 0,
    dprCapped: false,
    studioRig: null,
    studioScene: null,
    clockAccum: 0,
    lastRenderTs: 0
  };

  /* Expose lightweight hooks so Step 3 (lfg_patch_v085_hud.js) can spin the
   * pregame turntable via [Spin Left] / [Spin Right] buttons cleanly */
  root.LFGPatchV085_3D = {
    version: '0.8.5',
    state: state,
    nudgeTurntableSpin: function (deltaRad) {
      state.turntableAngleOffset += (Number(deltaRad) || 0);
      state.turntableAutoSpinPausedUntil = Date.now() + 4500;
    },
    pauseTurntableAutoSpin: function (ms) {
      state.turntableAutoSpinPausedUntil = Date.now() + (Number(ms) || 3500);
    }
  };

  function isPregameTurntableOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    if (pg) {
      if (pg.classList && pg.classList.contains('hidden')) return false;
      if (pg.style && pg.style.display === 'none') return false;
      return true;
    }
    var legacyPg = document.getElementById('pg-pregame-start');
    if (legacyPg && (!legacyPg.style || legacyPg.style.display !== 'none')) return true;
    return false;
  }

  /* ==========================================================================
   * 1. OQ-V85-01A: HIGH-CRAFT CURVED SCULPTED PBR HEROES + AEGIS WARD ARC
   * ========================================================================== */
  function upgradeHeroRigForV085(THREE, lib, rootGrp, entity, saveStore, Models) {
    if (!rootGrp || !rootGrp.userData || rootGrp.userData.__v085SculptedReady) return rootGrp;
    var ud = rootGrp.userData;
    ud.__v085SculptedReady = true;
    ud.isLocalHero = !!(entity && entity.isLocal);
    ud.entityId = entity ? entity.id : '';

    var clsId = (entity && entity.classId) || ud.classId || 'ironclad_vanguard';
    var genderKey = (Models && typeof Models.resolveEntityGender === 'function')
      ? Models.resolveEntityGender(entity, saveStore)
      : ((clsId === 'sanctum_cleric' || clsId === 'shadow_skirmisher') ? 'FEMALE' : 'MALE');
    ud.gender = genderKey;

    /* 1A. Attach Overland Mount Rig if missing on sculpted fallback rig */
    var mountId = null;
    if (entity && entity.isLocal) {
      mountId = entity.activeMountId ||
        (saveStore && saveStore.profile && saveStore.profile.activeMountId) ||
        null;
    }
    if (mountId && !ud.mountRig && Models && typeof Models.buildOverlandMountRig === 'function') {
      var mRig = Models.buildOverlandMountRig(THREE, lib, mountId);
      rootGrp.add(mRig);
      ud.mountRig = mRig;
    }

    /* 1B. Attach 3 Hovering Spatial Lumen Orbs (DEC-054) if missing */
    if (!ud.spatialOrbsGrp) {
      var spatialOrbsGrp = new THREE.Group();
      spatialOrbsGrp.position.y = 1.32;
      spatialOrbsGrp.visible = false;
      var orbHex = clsId === 'sanctum_cleric' ? 0xfef08a : 0x38bdf8;
      for (var oi = 0; oi < 3; oi++) {
        var oa = (oi / 3) * Math.PI * 2;
        var orbM = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.082),
          new THREE.MeshBasicMaterial({ color: orbHex })
        );
        orbM.position.set(Math.cos(oa) * 0.66, (oi - 1) * 0.08, Math.sin(oa) * 0.66);
        spatialOrbsGrp.add(orbM);
      }
      rootGrp.add(spatialOrbsGrp);
      ud.spatialOrbsGrp = spatialOrbsGrp;
    }

    /* 1C. Gender-Aware Sculpted Hair Braid / Ponytail Accent on Head Joint */
    if (ud.joints && ud.joints.head && !ud.joints.head.userData.__v085GenderStyled) {
      ud.joints.head.userData.__v085GenderStyled = true;
      if (genderKey === 'FEMALE' && clsId !== 'sanctum_cleric') {
        var ponyCol = clsId === 'arcane_magus' ? 0x1e1b4b : (clsId === 'ironclad_vanguard' ? 0x5c2d16 : 0x1f2937);
        var ponyMat = new THREE.MeshStandardMaterial({ color: ponyCol, roughness: 0.58, metalness: 0.08 });
        var pony = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.30, 8), ponyMat);
        pony.position.set(0, -0.04, -0.135);
        pony.rotation.x = 0.42;
        ud.joints.head.add(pony);
        if (Array.isArray(ud.fadeMaterials)) ud.fadeMaterials.push(ponyMat);
      }
    }

    /* 1D. Replace wide 1.02m red cylinder blockShield with a crisp Forward-Curved
     * Golden-Crimson Aegis Ward Arc right in front of the raised chest shield */
    if (ud.blockShield) {
      var oldBs = ud.blockShield;
      rootGrp.remove(oldBs);
      if (oldBs.geometry) oldBs.geometry.dispose();
      if (oldBs.material) oldBs.material.dispose();

      var aegisGrp = new THREE.Group();
      aegisGrp.position.set(0.03, 1.24, 0.06);
      aegisGrp.visible = false;

      var shellMat = new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.30,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      var shellArc = new THREE.Mesh(
        new THREE.CylinderGeometry(0.52, 0.48, 0.88, 18, 1, true, -0.58, 1.16),
        shellMat
      );

      var crestRimMat = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.68,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      var crestRim = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.018, 8, 22),
        crestRimMat
      );
      crestRim.position.set(0.02, 0.02, 0.50);

      aegisGrp.add(shellArc, crestRim);
      aegisGrp.userData = { shellMat: shellMat, crestRimMat: crestRimMat, crestRim: crestRim };
      rootGrp.add(aegisGrp);
      ud.blockShield = aegisGrp;
    }

    return rootGrp;
  }

  /* ==========================================================================
   * 2. CAMERA-PROXIMITY TEAMMATE ALPHA SOLVER (02:50-03:06 FIX)
   * ========================================================================== */
  function computeCameraProximityAlphaCap(mesh) {
    if (!mesh || !mesh.userData || mesh.userData.isLocalHero) return 1.0;
    if (isPregameTurntableOpen()) return 1.0;
    if (!state.cameraPos.valid) return 1.0;

    var mx = mesh.position ? mesh.position.x : 0;
    var my = (mesh.position ? mesh.position.y : 0) + 1.15;
    var mz = mesh.position ? mesh.position.z : 0;

    var dx = mx - state.cameraPos.x;
    var dy = my - state.cameraPos.y;
    var dz = mz - state.cameraPos.z;
    var dist3d = Math.hypot(dx, dy, dz);
    var distXZ = Math.hypot(dx, dz);
    var effDist = Math.min(dist3d, distXZ * 1.06);

    var alphaCap = 1.0;
    /* Fade smoothly between 3.30m (1.0) down to 1.85m (0.15) from camera lens */
    if (effDist < 3.30) {
      var t = (effDist - 1.85) / (3.30 - 1.85);
      t = Math.max(0.0, Math.min(1.0, t));
      alphaCap = 0.15 + 0.85 * (t * t);
    }

    /* Also check if teammate stands directly inside the camera -> localHero sightline */
    if (state.localHeroPos.valid) {
      var ldx = state.localHeroPos.x - state.cameraPos.x;
      var ldz = state.localHeroPos.z - state.cameraPos.z;
      var rayLen = Math.hypot(ldx, ldz);
      if (rayLen > 1.2) {
        var ux = ldx / rayLen;
        var uz = ldz / rayLen;
        var proj = dx * ux + dz * uz;
        if (proj > 0.45 && proj < rayLen - 0.35) {
          var perp = Math.abs(dx * (-uz) + dz * ux);
          if (perp < 0.95) {
            var coneT = perp / 0.95;
            var coneAlpha = 0.18 + 0.82 * (coneT * coneT);
            if (coneAlpha < alphaCap) alphaCap = coneAlpha;
          }
        }
      }
    }

    return alphaCap;
  }

  /* ==========================================================================
   * 3. 3-POINT TURNTABLE STUDIO RIG, DUNGEON HERO FILL & FLOOR BREADCRUMBS
   * ========================================================================== */
  function ensureLightingAndGuideRig(THREE, scene) {
    if (state.studioRig && state.studioScene === scene) return state.studioRig;

    var rootRig = new THREE.Group();
    rootRig.name = 'LFG_V085_StudioAndDungeonRig';

    /* A. Pregame 3-Point Turntable Studio Group */
    var studioGrp = new THREE.Group();
    var keyLight = new THREE.PointLight(0xfff1d0, 0.0, 12.5);
    var rimLight = new THREE.PointLight(0x60a5fa, 0.0, 11.0);
    var fillUplight = new THREE.PointLight(0xfacc15, 0.0, 6.5);
    studioGrp.add(keyLight, rimLight, fillUplight);

    /* Sculpted Obsidian & Gilded First-Bell Rune Turntable Pedestal */
    var pedestalGrp = new THREE.Group();
    var plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1a172b,
      metalness: 0.55,
      roughness: 0.36
    });
    var goldMat = new THREE.MeshStandardMaterial({
      color: 0xeab308,
      emissive: 0x854d0e,
      emissiveIntensity: 0.38,
      metalness: 0.90,
      roughness: 0.22
    });
    var plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.28, 0.11, 32), plinthMat);
    plinth.position.y = -0.045;
    var bezel = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.032, 10, 36), goldMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.y = 0.012;

    var runeRingOuter = new THREE.Mesh(
      new THREE.RingGeometry(0.86, 0.98, 32),
      new THREE.MeshBasicMaterial({
        color: 0xfde047,
        transparent: true,
        opacity: 0.62,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    runeRingOuter.rotation.x = -Math.PI / 2;
    runeRingOuter.position.y = 0.018;

    var runeRingInner = new THREE.Mesh(
      new THREE.RingGeometry(0.46, 0.52, 24),
      new THREE.MeshBasicMaterial({
        color: 0x93c5fd,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    runeRingInner.rotation.x = -Math.PI / 2;
    runeRingInner.position.y = 0.020;

    pedestalGrp.add(plinth, bezel, runeRingOuter, runeRingInner);
    studioGrp.add(pedestalGrp);

    /* B. Dungeon Hero & Boss Camera-Linked Fill + Rim Lights (03:17-03:24) */
    var dungeonFillLight = new THREE.PointLight(0xffead0, 0.0, 17.5);
    var dungeonRimLight = new THREE.PointLight(0x93c5fd, 0.0, 9.5);
    rootRig.add(studioGrp, dungeonFillLight, dungeonRimLight);

    /* C. 4 Golden First-Bell Dungeon Beat Floor-Wisp Breadcrumbs (04:18) */
    var breadcrumbGrp = new THREE.Group();
    var wisps = [];
    var chevGeo = new THREE.ConeGeometry(0.15, 0.34, 4);
    chevGeo.rotateX(Math.PI * 0.5);
    chevGeo.userData = { lfgShared: true };

    for (var i = 0; i < 4; i++) {
      var wMat = new THREE.MeshBasicMaterial({
        color: i === 0 ? 0xfef08a : 0xfacc15,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      var wMesh = new THREE.Mesh(chevGeo, wMat);
      wMesh.visible = false;
      breadcrumbGrp.add(wMesh);
      wisps.push(wMesh);
    }
    rootRig.add(breadcrumbGrp);

    scene.add(rootRig);
    state.studioScene = scene;
    state.studioRig = {
      rootRig: rootRig,
      studioGrp: studioGrp,
      keyLight: keyLight,
      rimLight: rimLight,
      fillUplight: fillUplight,
      pedestalGrp: pedestalGrp,
      runeRingOuter: runeRingOuter,
      runeRingInner: runeRingInner,
      dungeonFillLight: dungeonFillLight,
      dungeonRimLight: dungeonRimLight,
      breadcrumbGrp: breadcrumbGrp,
      wisps: wisps
    };
    return state.studioRig;
  }

  function resolveDungeonBeatTarget(world, hx, hz) {
    if (!world || world.zone !== 'DUNGEON') return null;
    var enemies = Array.isArray(world.enemies) ? world.enemies : [];
    var bestTrash = null;
    var bestTrashDist = 9999;
    var bossTarget = null;
    var bossDist = 9999;

    for (var i = 0; i < enemies.length; i++) {
      var e = enemies[i];
      if (!e || e.hp <= 0) continue;
      var d = Math.hypot((e.x || 0) - hx, (e.z || 0) - hz);
      if (e.isBoss) {
        if (d < bossDist) {
          bossDist = d;
          bossTarget = e;
        }
      } else if (d < bestTrashDist) {
        bestTrashDist = d;
        bestTrash = e;
      }
    }

    if (bestTrash && bestTrashDist <= 28.0) {
      return { x: bestTrash.x || 0, z: bestTrash.z || 0, dist: bestTrashDist };
    }
    if (bossTarget) {
      return { x: bossTarget.x || 0, z: bossTarget.z || 0, dist: bossDist };
    }
    /* All packs & boss cleared -> guide toward North High Altar / Exit */
    var altarDist = Math.hypot(0 - hx, -13.8 - hz);
    if (altarDist > 3.2) {
      return { x: 0, z: -13.8, dist: altarDist };
    }
    return null;
  }

  /* ==========================================================================
   * 4. APPLY PATCHES TO LFGModels, LFGWorld & LFGEngine
   * ========================================================================== */
  function installPatches() {
    var THREE = root.THREE;
    var Models = root.LFGModels;
    var WorldMod = root.LFGWorld;
    var Eng = root.LFGEngine;

    /* ---- A. Patch LFGModels (OQ-V85-01A + Upright Chest Block Kinematics) ---- */
    if (Models && !Models.__v085Patched) {
      Models.__v085Patched = true;
      Models.version = '0.8.5';
      Models.modelsVersion = '0.8.5';

      /* 1. Bypass coarse box-primitive .glb limb preload & enforce curved sculpted PBR */
      Models.preloadHeroWeaponGlb = function () {
        return Promise.resolve(null);
      };
      Models.parseHeroesWeaponsGlbBuffer = function () {
        return null;
      };
      Models.isGlbReady = function () {
        return true;
      };

      var origBuildHeroRig = Models.buildHeroRig;
      if (typeof origBuildHeroRig === 'function') {
        Models.buildHeroRig = function (THREE_arg, lib, entity, saveStore) {
          var rig = origBuildHeroRig.call(this, THREE_arg || THREE, lib, entity, saveStore);
          return upgradeHeroRigForV085(THREE_arg || THREE, lib, rig, entity, saveStore, Models);
        };
      }

      /* 2. Camera-proximity fade inside setHeroRigOpacity */
      var origSetOpacity = Models.setHeroRigOpacity;
      if (typeof origSetOpacity === 'function') {
        Models.setHeroRigOpacity = function (mesh, targetAlpha, dt, inCombatFlag) {
          var camCap = computeCameraProximityAlphaCap(mesh);
          var finalAlpha = Math.min(Number(targetAlpha !== undefined ? targetAlpha : 1.0), camCap);
          return origSetOpacity.call(this, mesh, finalAlpha, dt, inCombatFlag);
        };
      }

      /* 3. Exact Upright Front-Chest Shield Guard Kinematics (Video 03:26-03:37) */
      var origAnimateHero = Models.animateHero;
      if (typeof origAnimateHero === 'function') {
        Models.animateHero = function (mesh, hero, clockTime, dt) {
          var ud = mesh && mesh.userData;
          if (ud && hero) {
            ud.isLocalHero = !!hero.isLocal;
            if (hero.isLocal && mesh.position) {
              state.localHeroPos.x = mesh.position.x;
              state.localHeroPos.y = mesh.position.y;
              state.localHeroPos.z = mesh.position.z;
              state.localHeroPos.yaw = mesh.rotation ? mesh.rotation.y : (hero.yaw || 0);
              state.localHeroPos.valid = true;
            }
          }

          /* Reset forearm y/z and wrist socket rotations before base kinematics
           * so normal stances never inherit block wrist compensation */
          var J = ud && ud.joints;
          if (J) {
            if (J.leftArm) {
              if (J.leftArm.elbow && J.leftArm.elbow.rotation) {
                J.leftArm.elbow.rotation.y = 0;
                J.leftArm.elbow.rotation.z = 0;
              }
              if (J.leftArm.socket && J.leftArm.socket.rotation) {
                J.leftArm.socket.rotation.set(0, 0, 0);
              }
            }
            if (J.rightArm) {
              if (J.rightArm.elbow && J.rightArm.elbow.rotation) {
                J.rightArm.elbow.rotation.y = 0;
                J.rightArm.elbow.rotation.z = 0;
              }
              if (J.rightArm.socket && J.rightArm.socket.rotation) {
                J.rightArm.socket.rotation.set(0, 0, 0);
              }
            }
          }

          var res = origAnimateHero.call(this, mesh, hero, clockTime, dt);

          /* Override Active Block pose with solved Upright Front-Chest Guard */
          if (J && hero && hero.isBlocking) {
            var wId = hero.weaponId || 'bare_fists';
            var bracePulse = Math.sin((clockTime || 0) * 6.5) * 0.012;

            if (wId === 'sword_shield' || hero.classId === 'ironclad_vanguard' && wId !== 'defense_iron_rod') {
              /* Forearm sweeps across chest; Paladin kite shield stands 99.8% vertical (+Y)
               * and faces 99.8% straight forward (+Z) directly in front of chest & chin */
              if (J.torso && J.torso.rotation) {
                J.torso.rotation.set(0.07, 0.14, 0.0);
              }
              if (J.leftArm && J.leftArm.shoulder && J.leftArm.elbow) {
                J.leftArm.shoulder.rotation.set(-0.74 + bracePulse, -0.10, -0.18);
                J.leftArm.elbow.rotation.set(-0.66, 0.0, -0.80);
                if (J.leftArm.socket && J.leftArm.socket.rotation) {
                  J.leftArm.socket.rotation.set(1.0889, 0.1996, 0.2924);
                }
              }
              if (J.rightArm && J.rightArm.shoulder && J.rightArm.elbow) {
                /* Broadsword poised at right hip/rib ready for counter-thrust */
                J.rightArm.shoulder.rotation.set(0.22, 0.18, -0.18);
                J.rightArm.elbow.rotation.set(-0.58, 0.0, 0.0);
              }
            } else {
              /* Cross-Body Two-Handed Staff / Iron Rod / Spear / Dual-Blade Parry Guard */
              if (J.torso && J.torso.rotation) {
                J.torso.rotation.set(0.08, -0.16, 0.0);
              }
              if (J.rightArm && J.rightArm.shoulder && J.rightArm.elbow) {
                J.rightArm.shoulder.rotation.set(-0.82 + bracePulse, 0.26, -0.38);
                J.rightArm.elbow.rotation.set(-0.68, 0.0, 0.44);
              }
              if (J.leftArm && J.leftArm.shoulder && J.leftArm.elbow) {
                J.leftArm.shoulder.rotation.set(-0.76 + bracePulse, -0.24, 0.30);
                J.leftArm.elbow.rotation.set(-0.64, 0.0, -0.32);
              }
            }

            if (ud.blockShield && ud.blockShield.userData && ud.blockShield.userData.shellMat) {
              ud.blockShield.visible = true;
              var pulse = 0.5 + 0.5 * Math.sin((clockTime || 0) * 8.0);
              ud.blockShield.userData.shellMat.opacity = 0.24 + 0.12 * pulse;
              ud.blockShield.userData.crestRimMat.opacity = 0.52 + 0.24 * pulse;
              if (ud.blockShield.userData.crestRim) {
                ud.blockShield.userData.crestRim.rotation.z = (clockTime || 0) * 1.4;
              }
            }
          }

          return res;
        };
      }
    }

    /* ---- B. Patch LFGWorld (Aegis VFX, 3-Point Turntable, Dungeon Fill & Breadcrumbs) ---- */
    if (WorldMod && !WorldMod.__v085Patched) {
      WorldMod.__v085Patched = true;
      WorldMod.version = '0.8.5';
      WorldMod.worldVersion = '0.8.5';

      /* 1. Replace side-floating 1.18m red shield sprites with a tight front Aegis pulse */
      if (WorldMod.PixelSkillVfxSystem && WorldMod.PixelSkillVfxSystem.prototype) {
        var VP = WorldMod.PixelSkillVfxSystem.prototype;
        var origRadialShield = VP.spawnSelfRadialPixelShield;
        if (typeof origRadialShield === 'function') {
          VP.spawnSelfRadialPixelShield = function (ev, opScale) {
            var isShield = !!(ev && (ev.element === 'SHIELD' || ev.element === 'TANK'));
            if (!isShield || !this.THREE) {
              return origRadialShield.apply(this, arguments);
            }
            var T = this.THREE;
            var ox = ev.origin ? ev.origin.x : 0;
            var oz = ev.origin ? ev.origin.z : 0;
            var rad = Math.min(ev.radius || 3.2, 3.6);
            var scaleOp = opScale !== undefined ? opScale : 1.0;
            var yaw = ev.yaw !== undefined ? ev.yaw : (state.localHeroPos.valid ? state.localHeroPos.yaw : 0);

            var grp = new T.Group();
            grp.position.set(ox, 0.04, oz);

            var ring = new T.Mesh(
              new T.RingGeometry(Math.max(0.28, rad * 0.42), rad * 0.72, 28),
              new T.MeshBasicMaterial({
                color: 0xf59e0b,
                transparent: true,
                opacity: 0.46 * scaleOp,
                side: T.DoubleSide,
                depthWrite: false
              })
            );
            ring.rotation.x = -Math.PI / 2;
            grp.add(ring);

            /* Single forward-centered Aegis crest sprite right in front of chest shield */
            var crest = new T.Sprite(
              new T.SpriteMaterial({
                map: this.atlas.shield,
                color: 0xfef08a,
                transparent: true,
                opacity: 0.88 * scaleOp,
                blending: T.AdditiveBlending,
                depthWrite: false
              })
            );
            crest.scale.set(0.62, 0.62, 1);
            crest.position.set(Math.sin(yaw) * 0.48, 1.22, Math.cos(yaw) * 0.48);
            grp.add(crest);

            this.rootGroup.add(grp);
            this.activeItems.push({
              kind: 'FADE_GROUP',
              obj: grp,
              life: 0.44,
              maxLife: 0.44,
              baseOp: 0.75 * scaleOp
            });
          };
        }
      }

      /* 2. Hook GothicWorldManager.prototype.renderFrame for Studio Lights, Dungeon Fill,
       *    Mobile DPR Cap, Live Camera-Proximity Companion Fade, and Floor Breadcrumbs */
      var GWM = WorldMod.GothicWorldManager || WorldMod.WorldSceneManager;
      if (GWM && GWM.prototype) {
        var GP = GWM.prototype;
        var origRenderFrame = GP.renderFrame;
        if (typeof origRenderFrame === 'function') {
          GP.renderFrame = function (scene, camera) {
            state.worldMgr = this;
            var nowMs = Date.now();
            var dt = state.lastRenderTs > 0 ? Math.min(0.08, (nowMs - state.lastRenderTs) * 0.001) : 0.016;
            state.lastRenderTs = nowMs;
            state.clockAccum += dt;

            /* Cap mobile touch pixel ratio to <= 1.5 once to prevent fill-rate stutter */
            if (!state.dprCapped && this.renderer && typeof this.renderer.setPixelRatio === 'function') {
              var isMobileViewport = (typeof window !== 'undefined') &&
                ((window.innerWidth <= 1024 && ('ontouchstart' in window || navigator.maxTouchPoints > 0)));
              if (isMobileViewport) {
                var curPr = typeof this.renderer.getPixelRatio === 'function' ? this.renderer.getPixelRatio() : 2;
                var safePr = Math.min(window.devicePixelRatio || 1, 1.5);
                if (curPr > safePr) {
                  this.renderer.setPixelRatio(safePr);
                }
              }
              state.dprCapped = true;
            }

            if (camera && camera.position) {
              state.cameraPos.x = camera.position.x;
              state.cameraPos.y = camera.position.y;
              state.cameraPos.z = camera.position.z;
              state.cameraPos.valid = true;
            }

            var T = this.THREE || root.THREE;
            if (T && scene && camera) {
              var rig = ensureLightingAndGuideRig(T, scene);
              var pregameOpen = isPregameTurntableOpen();

              /* Locate local hero mesh & update OOC camera-proximity fade on companions */
              var localMesh = null;
              for (var cIdx = 0; cIdx < scene.children.length; cIdx++) {
                var topObj = scene.children[cIdx];
                if (!topObj) continue;
                /* Check direct or 1-level entity group children without heavy full-scene recursion */
                var candidates = (topObj.userData && topObj.userData.classId) ? [topObj] : (topObj.children || []);
                for (var k = 0; k < candidates.length; k++) {
                  var m = candidates[k];
                  if (!m || !m.userData || !m.userData.classId || !m.visible) continue;
                  if (m.userData.isLocalHero || !localMesh) {
                    if (m.userData.isLocalHero) localMesh = m;
                    else if (!localMesh && pregameOpen) localMesh = m;
                  }
                  if (!m.userData.isLocalHero && !pregameOpen && root.LFGModels && root.LFGModels.setHeroRigOpacity) {
                    var inCmb = !!(state.world && state.world.inCombat);
                    var baseTarget = inCmb ? 0.35 : 1.0;
                    root.LFGModels.setHeroRigOpacity(m, baseTarget, dt, inCmb);
                  }
                }
              }

              if (localMesh && localMesh.position) {
                state.localHeroPos.x = localMesh.position.x;
                state.localHeroPos.y = localMesh.position.y;
                state.localHeroPos.z = localMesh.position.z;
                state.localHeroPos.valid = true;
              }

              var hx = state.localHeroPos.valid ? state.localHeroPos.x : -9.6;
              var hy = state.localHeroPos.valid ? state.localHeroPos.y : 0.0;
              var hz = state.localHeroPos.valid ? state.localHeroPos.z : 10.2;

              var camDx = camera.position.x - hx;
              var camDz = camera.position.z - hz;
              var camHoriz = Math.max(0.01, Math.hypot(camDx, camDz));
              var fwdToCamX = camDx / camHoriz;
              var fwdToCamZ = camDz / camHoriz;
              var rightOfCamX = -fwdToCamZ;
              var rightOfCamZ = fwdToCamX;

              if (pregameOpen) {
                /* 3-Point Pregame Turntable Studio Spotlight + Rotating Rune Pedestal */
                rig.studioGrp.visible = true;
                rig.pedestalGrp.position.set(hx, hy, hz);
                rig.runeRingOuter.rotation.z = state.clockAccum * 0.45;
                rig.runeRingInner.rotation.z = -state.clockAccum * 0.72;

                rig.keyLight.position.set(
                  hx + fwdToCamX * 2.35 + rightOfCamX * 1.15,
                  hy + 2.38,
                  hz + fwdToCamZ * 2.35 + rightOfCamZ * 1.15
                );
                rig.keyLight.intensity = 3.45;

                rig.rimLight.position.set(
                  hx - fwdToCamX * 2.05 - rightOfCamX * 1.25,
                  hy + 2.52,
                  hz - fwdToCamZ * 2.05 - rightOfCamZ * 1.25
                );
                rig.rimLight.intensity = 2.30;

                rig.fillUplight.position.set(
                  hx + fwdToCamX * 1.15,
                  hy + 0.36,
                  hz + fwdToCamZ * 1.15
                );
                rig.fillUplight.intensity = 1.25;

                /* Gentle showcase auto-spin + [Spin Left]/[Spin Right] offset */
                if (localMesh && localMesh.rotation) {
                  if (nowMs > state.turntableAutoSpinPausedUntil) {
                    localMesh.rotation.y += 0.34 * dt;
                  }
                  if (Math.abs(state.turntableAngleOffset) > 0.001) {
                    var stepAng = state.turntableAngleOffset * Math.min(1.0, dt * 11.0);
                    localMesh.rotation.y += stepAng;
                    state.turntableAngleOffset -= stepAng;
                  }
                }

                rig.dungeonFillLight.intensity = 0.0;
                rig.dungeonRimLight.intensity = 0.0;
                rig.breadcrumbGrp.visible = false;
              } else {
                /* Live Gameplay Mode */
                rig.studioGrp.visible = false;
                rig.keyLight.intensity = 0.0;
                rig.rimLight.intensity = 0.0;
                rig.fillUplight.intensity = 0.0;

                var isDarkZone = (this.lastZoneMode === 'DUNGEON') ||
                  (state.world && state.world.zone === 'DUNGEON');

                if (isDarkZone) {
                  /* Camera-linked Hero & Boss Fill + Sanctuary Rim Light in Sunken Reliquary */
                  rig.dungeonFillLight.position.set(
                    hx + fwdToCamX * 2.45 + rightOfCamX * 0.75,
                    hy + 2.55,
                    hz + fwdToCamZ * 2.45 + rightOfCamZ * 0.75
                  );
                  rig.dungeonFillLight.intensity = 1.52;

                  rig.dungeonRimLight.position.set(
                    hx - fwdToCamX * 1.45,
                    hy + 2.75,
                    hz - fwdToCamZ * 1.45
                  );
                  rig.dungeonRimLight.intensity = 1.10;
                } else {
                  rig.dungeonFillLight.intensity = 0.0;
                  rig.dungeonRimLight.intensity = 0.0;
                }

                /* Golden Dungeon Beat Floor-Wisp Breadcrumbs (04:18) */
                var beat = isDarkZone ? resolveDungeonBeatTarget(state.world, hx, hz) : null;
                var showBreadcrumbs = !!(beat && beat.dist > 5.2 && !(state.world && state.world.inCombat && beat.dist < 8.5));
                rig.breadcrumbGrp.visible = showBreadcrumbs;

                if (showBreadcrumbs) {
                  var bdx = beat.x - hx;
                  var bdz = beat.z - hz;
                  var bLen = Math.max(0.01, Math.hypot(bdx, bdz));
                  var bux = bdx / bLen;
                  var buz = bdz / bLen;
                  var bYaw = Math.atan2(bux, buz);

                  for (var wi = 0; wi < rig.wisps.length; wi++) {
                    var wm = rig.wisps[wi];
                    var stepDist = 1.85 + wi * 1.35;
                    if (stepDist >= beat.dist - 1.1) {
                      wm.visible = false;
                      continue;
                    }
                    wm.visible = true;
                    var wave = Math.sin(state.clockAccum * 4.2 - wi * 0.85);
                    wm.position.set(
                      hx + bux * stepDist,
                      0.11 + 0.035 * wave,
                      hz + buz * stepDist
                    );
                    wm.rotation.y = bYaw;
                    wm.material.opacity = (0.48 - wi * 0.08) + 0.18 * Math.max(0, wave);
                  }
                }
              }
            }

            return origRenderFrame.apply(this, arguments);
          };
        }
      }
    }

    /* ---- C. Patch CombatWorld OOC AI Companion Rear-Flank Spacing ---- */
    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v085SpacingPatched) {
      var WP = Eng.CombatWorld.prototype;
      WP.__v085SpacingPatched = true;
      var origStep = WP.step;
      var FLANK_SLOTS = [
        { lat: -2.35, back: 2.05 },
        { lat: 2.35, back: 2.05 },
        { lat: 0.0, back: 3.15 }
      ];

      if (typeof origStep === 'function') {
        WP.step = function (dt) {
          state.world = this;
          if (this.saveStore) state.saveStore = this.saveStore;
          var out = origStep.apply(this, arguments);

          /* Gently widen out-of-combat AI companion spacing in CAMP/DUNGEON so
           * companions flank beside/behind the player instead of walking into the camera */
          if (!this.inCombat && (this.zone === 'CAMP' || this.zone === 'DUNGEON') && Array.isArray(this.party)) {
            var local = this.getLocalHero ? this.getLocalHero() : null;
            if (local && Number.isFinite(local.x) && Number.isFinite(local.z)) {
              var hYaw = Number.isFinite(local.yaw) ? local.yaw : 0;
              var fwdX = Math.sin(hYaw);
              var fwdZ = Math.cos(hYaw);
              var rightX = Math.cos(hYaw);
              var rightZ = -Math.sin(hYaw);
              var arenaCap = this.zone === 'CAMP' ? 19.6 : 21.8;
              var slotIdx = 0;
              var pushRate = Math.min(1.0, (Number(dt) || 0.016) * 3.8);

              for (var i = 0; i < this.party.length; i++) {
                var p = this.party[i];
                if (!p || p.isLocal || p.hp <= 0) continue;
                var slot = FLANK_SLOTS[slotIdx % FLANK_SLOTS.length];
                slotIdx++;

                var dx = (p.x || 0) - local.x;
                var dz = (p.z || 0) - local.z;
                var dist = Math.hypot(dx, dz);

                /* If companion crowds < 2.25m of player or steps directly between camera and player */
                var tooCloseToCam = false;
                if (state.cameraPos.valid) {
                  var dCam = Math.hypot((p.x || 0) - state.cameraPos.x, (p.z || 0) - state.cameraPos.z);
                  if (dCam < 2.55) tooCloseToCam = true;
                }

                if (dist < 2.25 || tooCloseToCam) {
                  var goalX = local.x + rightX * slot.lat - fwdX * slot.back;
                  var goalZ = local.z + rightZ * slot.lat - fwdZ * slot.back;
                  var gRad = Math.hypot(goalX, goalZ);
                  if (gRad > arenaCap) {
                    goalX *= (arenaCap / gRad);
                    goalZ *= (arenaCap / gRad);
                  }
                  p.x = (p.x || 0) + (goalX - (p.x || 0)) * pushRate;
                  p.z = (p.z || 0) + (goalZ - (p.z || 0)) * pushRate;
                }
              }
            }
          }

          return out;
        };
      }
    }
  }

  /* Pause turntable auto-spin whenever user drags the center turntable area */
  function bindTurntableDragPause() {
    if (typeof document === 'undefined') return;
    var dragZone = document.getElementById('pg-turntable-drag');
    if (dragZone && !dragZone.__v085DragBound) {
      dragZone.__v085DragBound = true;
      ['pointerdown', 'touchstart', 'mousedown'].forEach(function (evName) {
        dragZone.addEventListener(evName, function () {
          state.turntableAutoSpinPausedUntil = Date.now() + 4500;
        }, { passive: true });
      });
    }
  }

  installPatches();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () {
        installPatches();
        bindTurntableDragPause();
      });
    } else {
      bindTurntableDragPause();
      setTimeout(function () {
        installPatches();
        bindTurntableDragPause();
      }, 0);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
