/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 PHASE 1 MASTER CONSOLIDATION MODULE
 * File: lfg_phase1_master_v100.js
 * Resolves Video Feedback 4 Issues #2-#8 + Unlocks Live 20 Hz Open-World Tick:
 *
 * 1. Exact Camera-MatrixWorld Screen-Aligned Joystick & WASD Movement:
 *    - Projects actual Three.js camera.matrixWorld Screen-Right (+Col 0) and
 *      Screen-Forward (-Col 2) directly onto the ground XZ plane every tick,
 *      eliminating moveRefYaw lag and double-negation conflicts so pushing UP
 *      always moves straight forward into the 3D scene and UP-LEFT moves
 *      diagonally up-left at every camera angle (plus 1-tap Stick Flip safety).
 * 2. Native Touch + Pointer 1:1 Hero Turntable Finger Spin:
 *    - Clones #pg-turntable-drag to purge conflicting legacy listeners, binds
 *      non-passive touchmove + pointermove with smooth inertia coasting, and
 *      locks out background pan-zone / auto-spin fighting.
 * 3. Sunlit Daylight PMREM HDRI Sky Reflections & Floor Brightness Overhaul:
 *    - Generates a real Three.js PMREMGenerator sunlit sky/ground reflection
 *      environment map assigned to scene.environment so metallic armor, stone,
 *      bridges, and dungeon floors reflect warm daylight instead of black void.
 *    - Lifts renderer toneMappingExposure to 1.42 (with a 1-tap Brightness
 *      cycler in Quick Menu), brightens all 6 open-world terrain splats, and
 *      adds warm cathedral/torch fill inside DUNGEON vaults so floors are
 *      always crisp and visible.
 * 4. Anti-Flicker Party Frames & Top-Left Role Emblem Grid + Enemy Readability:
 *    - Stops the 20 Hz vs 13 Hz #party-frames innerHTML tug-of-war, aligns
 *      role icon + hero name + HP% in a non-overlapping CSS Grid, and gives
 *      all hostile monsters a pulsing Crimson Ground Threat Ring + crisp
 *      ESO-style Crimson Overhead Level & Health Bar within 36m.
 * 5. 128x128 HD Classic Medieval ESO-Style Painted Ability & Gear Icon Engine:
 *    - Replaces thin flat vector skill glyphs and plain text gear rows with
 *      richly shaded 128x128 painted medieval canvas artwork (beveled bronze/
 *      iron ESO frames, corner rivets, chiaroscuro lighting, specular steel
 *      highlights, and volumetric spell embers) across all 5 skill bar slots,
 *      Ability Tome cards, Equipped Gear slots, Carry Bag, and Relic Inspector.
 *    - Preserves strict 0.0 offensive enemy damage on Sanctum Cleric (DEC-007).
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_PHASE1_MASTER_V100_APPLIED__) return;
  root.__LFG_PHASE1_MASTER_V100_APPLIED__ = true;

  var p1State = {
    world: null,
    saveStore: null,
    worldMgr: null,
    renderer: null,
    scene: null,
    camera: null,
    envMapTex: null,
    brightnessMode: 'DAYLIGHT', /* 'DAYLIGHT' (1.45) | 'ULTRA_BRIGHT' (1.75) | 'CINEMATIC' (1.22) */
    invertStick: false,
    ttDragging: false,
    ttLastX: 0,
    ttVelYaw: 0,
    ttIdleUntil: 0,
    lastRafMs: 0,
    enemyRingsGrp: null,
    enemyRingPool: {},
    enemyPlatePool: [],
    enemyPlateRoot: null,
    paintedSkillCache: {},
    paintedItemCache: {},
    partyCacheSig: '',
    lastUiTickMs: 0
  };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function fnv32(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function isStartMenuOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  /* ==========================================================================
   * 1. BRIGHTEN ALL 6 OPEN-WORLD REGIONAL TERRAIN PALETTES & FOG DISTANCES
   * ========================================================================== */
  function brightenOpenWorldPalettes() {
    var OW = root.LFGOpenWorld;
    if (!OW || !OW.REGION_SPECS || OW.__v100Brightened) return;
    OW.__v100Brightened = true;

    var boostRgb = function (arr, mul, floorVal) {
      if (!Array.isArray(arr)) return arr;
      return [
        Math.min(250, Math.max(floorVal, Math.round(arr[0] * mul))),
        Math.min(250, Math.max(floorVal, Math.round(arr[1] * mul))),
        Math.min(250, Math.max(floorVal, Math.round(arr[2] * mul)))
      ];
    };

    Object.keys(OW.REGION_SPECS).forEach(function (rid) {
      var sp = OW.REGION_SPECS[rid];
      if (!sp) return;
      sp.fogDensity = Math.min(sp.fogDensity || 0.0045, 0.0020);
      sp.sunInt = Math.max(2.45, (sp.sunInt || 2.0) * 1.22);
      if (sp.pal) {
        sp.pal.cityStone  = boostRgb(sp.pal.cityStone,  1.26, 150);
        sp.pal.roadCobble = boostRgb(sp.pal.roadCobble, 1.32, 140);
        sp.pal.roadDirt   = boostRgb(sp.pal.roadDirt,   1.36, 126);
        sp.pal.lowGrass   = boostRgb(sp.pal.lowGrass,   1.38, 92);
        sp.pal.highGrass  = boostRgb(sp.pal.highGrass,  1.32, 112);
        sp.pal.cliffRock  = boostRgb(sp.pal.cliffRock,  1.34, 108);
        sp.pal.shoreSand  = boostRgb(sp.pal.shoreSand,  1.25, 145);
      }
    });

    /* Clear any dark pre-cached splat textures so the sunlit terrain rebuilds crisp & bright */
    if (OW.state && OW.state.splatTexCache) {
      OW.state.splatTexCache = {};
      OW.state.builtRegionId = null;
    }
  }

  /* ==========================================================================
   * 2. SUNLIT DAYLIGHT PMREM HDRI ENVIRONMENT MAP & DUNGEON FLOOR ILLUMINATION
   * ========================================================================== */
  function ensureDaylightEnvironmentMap(THREE, renderer, scene) {
    if (!THREE || !renderer || !scene) return;
    if (!p1State.envMapTex && THREE.PMREMGenerator) {
      try {
        var pmrem = new THREE.PMREMGenerator(renderer);
        if (pmrem.compileEquirectangularShader) pmrem.compileEquirectangularShader();

        var envScene = new THREE.Scene();
        /* Bright Sunlit Sky Dome + Warm Golden Sandstone Ground Bounce inside PMREM Scene */
        var skyGeo = new THREE.SphereGeometry(20, 24, 16);
        var pos = skyGeo.attributes.position;
        var colors = [];
        for (var i = 0; i < pos.count; i++) {
          var y = pos.getY(i) / 20.0;
          if (y >= 0.15) {
            /* Bright Cerulean-Gold Daylight Sky */
            colors.push(0.68, 0.84, 1.0);
          } else if (y >= -0.10) {
            /* Warm Golden Horizon Bounce */
            colors.push(1.0, 0.92, 0.76);
          } else {
            /* Warm Lit Stone Ground Bounce (never black!) */
            colors.push(0.58, 0.52, 0.44);
          }
        }
        skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
        var envMesh = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }));
        envScene.add(envMesh);

        var sunCard = new THREE.Mesh(
          new THREE.SphereGeometry(3.2, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0xfffbeb })
        );
        sunCard.position.set(10, 12, -8);
        envScene.add(sunCard);

        var rt = pmrem.fromScene(envScene, 0.04);
        p1State.envMapTex = rt.texture;
        pmrem.dispose();
      } catch (_) {}
    }

    if (p1State.envMapTex && scene.environment !== p1State.envMapTex) {
      scene.environment = p1State.envMapTex;
    }

    /* Apply Clean Sunlit Exposure */
    var targetExp = p1State.brightnessMode === 'ULTRA_BRIGHT' ? 1.76 : (p1State.brightnessMode === 'CINEMATIC' ? 1.24 : 1.46);
    if (renderer.toneMappingExposure !== targetExp) {
      renderer.toneMappingExposure = targetExp;
    }

    /* Ensure Scene Has Strong Daylight Fill + Dungeon Floor Visibility Light */
    var w = p1State.world;
    var isDungeon = !!(w && w.zone === 'DUNGEON');
    var fillLight = scene.getObjectByName('LFG_V100_DaylightFill');
    if (!fillLight) {
      fillLight = new THREE.HemisphereLight(0xf0f9ff, 0x9c886e, 1.55);
      fillLight.name = 'LFG_V100_DaylightFill';
      scene.add(fillLight);
    }
    if (isDungeon) {
      /* Lift crushed black Sunken Reliquary floor so stone tiles & telegraphs are 100% readable */
      fillLight.color.setHex(0xcbd5e1);
      fillLight.groundColor.setHex(0x64748b);
      fillLight.intensity = p1State.brightnessMode === 'ULTRA_BRIGHT' ? 1.95 : 1.55;
      if (scene.fog && scene.fog.density > 0.014) {
        scene.fog.density = 0.012;
        scene.fog.color.setHex(0x1e2436);
      }
      if (scene.background && scene.background.isColor) {
        scene.background.setHex(0x161b2b);
      }
    } else {
      fillLight.color.setHex(0xf0f9ff);
      fillLight.groundColor.setHex(0xa38f73);
      fillLight.intensity = p1State.brightnessMode === 'ULTRA_BRIGHT' ? 1.65 : 1.25;
    }
  }

  /* ==========================================================================
   * 3. EXACT CAMERA-MATRIXWORLD JOYSTICK & WASD FIX (VIDEO 4 FIX #4)
   * ========================================================================== */
  function installJoystickAndTurntableFixes() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    /* 3A. Neutralize v0.8.6's stepTick double-negation & compute true camera-screen movement! */
    if (CWP && !CWP.__v100TrueJoystickInstalled) {
      CWP.__v100TrueJoystickInstalled = true;

      /* Track raw screen-space stick vector directly from #joystick-zone + Keyboard WASD + Gamepad */
      var rawScreenInput = { right: 0, up: 0, active: false, joyPid: null };
      var keysPressed = {};

      if (typeof document !== 'undefined') {
        var jZone = document.getElementById('joystick-zone');
        var jKnob = document.getElementById('joystick-knob');
        if (jZone) {
          var updateStickFromEvent = function (clientX, clientY) {
            var r = jZone.getBoundingClientRect();
            var cx = r.left + r.width * 0.5;
            var cy = r.top + r.height * 0.5;
            var dx = clientX - cx;
            var dy = clientY - cy;
            var maxR = Math.max(36, r.width * 0.32);
            var dist = Math.hypot(dx, dy);
            if (dist > maxR) {
              dx = (dx / dist) * maxR;
              dy = (dy / dist) * maxR;
            }
            if (jKnob) {
              jKnob.style.transform = 'translate(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px)';
            }
            /* Screen Right = +dx, Screen Up = -dy! */
            rawScreenInput.right = dx / maxR;
            rawScreenInput.up = -dy / maxR;
            rawScreenInput.active = (Math.hypot(rawScreenInput.right, rawScreenInput.up) > 0.04);
          };

          jZone.addEventListener('pointerdown', function (e) {
            rawScreenInput.joyPid = e.pointerId;
            updateStickFromEvent(e.clientX, e.clientY);
          }, true);
          root.addEventListener('pointermove', function (e) {
            if (rawScreenInput.joyPid !== null && e.pointerId === rawScreenInput.joyPid) {
              updateStickFromEvent(e.clientX, e.clientY);
            }
          }, true);
          var clearStick = function (e) {
            if (rawScreenInput.joyPid !== null && (!e || e.pointerId === undefined || e.pointerId === rawScreenInput.joyPid)) {
              rawScreenInput.joyPid = null;
              rawScreenInput.right = 0;
              rawScreenInput.up = 0;
              rawScreenInput.active = false;
              if (jKnob) jKnob.style.transform = 'translate(0px,0px)';
            }
          };
          root.addEventListener('pointerup', clearStick, true);
          root.addEventListener('pointercancel', clearStick, true);
        }

        root.addEventListener('keydown', function (e) {
          if (!e || !e.key) return;
          if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
          keysPressed[e.key.toLowerCase()] = true;
        }, true);
        root.addEventListener('keyup', function (e) {
          if (e && e.key) delete keysPressed[e.key.toLowerCase()];
        }, true);
        root.addEventListener('blur', function () { keysPressed = {}; });
      }

      /* Wrap base step / stepTick so hero.moveX & hero.moveZ ALWAYS match Camera MatrixWorld! */
      var prevStepFn = CWP.step || CWP.stepTick;
      var wrappedStep = function (dt) {
        p1State.world = this;
        if (this.saveStore) p1State.saveStore = this.saveStore;

        var lh = this.getLocalHero ? this.getLocalHero() : null;
        var cam = p1State.camera;
        if (lh && cam && cam.matrixWorld && !this.pausedByStartMenu) {
          /* Lock out v086's legacy -moveX/-moveZ flip so ONLY our exact camera.matrixWorld projection runs! */
          lh.__v086InvertingMove = true;

          var sRight = rawScreenInput.right;
          var sUp = rawScreenInput.up;
          if (keysPressed['w']) sUp += 1;
          if (keysPressed['s']) sUp -= 1;
          if (keysPressed['d']) sRight += 1;
          if (keysPressed['a']) sRight -= 1;

          /* Also poll Gamepad Left Stick if active */
          if (typeof navigator !== 'undefined' && navigator.getGamepads && Math.hypot(sRight, sUp) < 0.05) {
            var pads = navigator.getGamepads();
            for (var gi = 0; gi < pads.length; gi++) {
              var gp = pads[gi];
              if (gp && gp.connected && gp.axes && gp.axes.length >= 2) {
                if (Math.hypot(gp.axes[0], gp.axes[1]) > 0.15) {
                  sRight = gp.axes[0];
                  sUp = -gp.axes[1];
                  break;
                }
              }
            }
          }

          var mag = Math.hypot(sRight, sUp);
          if (mag > 0.04) {
            var clamped = Math.min(1.0, mag);
            var nr = (sRight / mag) * clamped;
            var nu = (sUp / mag) * clamped;
            if (p1State.invertStick) { nr = -nr; nu = -nu; }

            cam.updateMatrixWorld();
            var e = cam.matrixWorld.elements;
            /* Column 0 = Exact Camera Screen-Right in World XZ; -Column 2 = Exact Camera Screen-Forward in World XZ */
            var rx = e[0], rz = e[2];
            var rLen = Math.hypot(rx, rz) || 1.0;
            rx /= rLen; rz /= rLen;

            var fx = -e[8], fz = -e[10];
            var fLen = Math.hypot(fx, fz) || 1.0;
            fx /= fLen; fz /= fLen;

            lh.moveX = rx * nr + fx * nu;
            lh.moveZ = rz * nr + fz * nu;
          } else {
            lh.moveX = 0;
            lh.moveZ = 0;
          }
        }

        return prevStepFn.apply(this, arguments);
      };

      if (CWP.step) CWP.step = wrappedStep;
      else CWP.stepTick = wrappedStep;
    }

    /* 3B. Replace #pg-turntable-drag with Clean 1:1 Native Touch + Pointer Turntable Stage (Video 4 Fix #3) */
    if (typeof document !== 'undefined') {
      var oldTt = document.getElementById('pg-turntable-drag');
      if (oldTt && !oldTt.__v100CleanTurntable) {
        var freshTt = oldTt.cloneNode(true);
        freshTt.__v100CleanTurntable = true;
        freshTt.style.touchAction = 'none';
        freshTt.style.webkitUserSelect = 'none';
        freshTt.style.userSelect = 'none';
        oldTt.parentNode.replaceChild(freshTt, oldTt);

        var startSpin = function (clientX) {
          p1State.ttDragging = true;
          p1State.ttLastX = clientX;
          p1State.ttVelYaw = 0;
          p1State.ttIdleUntil = Date.now() + 5000;
        };
        var moveSpin = function (clientX) {
          if (!p1State.ttDragging || !isStartMenuOpen()) return;
          var dx = clientX - p1State.ttLastX;
          p1State.ttLastX = clientX;
          p1State.ttIdleUntil = Date.now() + 5000;
          var dYaw = dx * 0.0165;
          p1State.ttVelYaw = p1State.ttVelYaw * 0.4 + (dYaw / 0.016) * 0.6;
          var w = p1State.world;
          var h = w && w.getLocalHero ? w.getLocalHero() : null;
          if (h) {
            h.yaw = (h.yaw || 0) + dYaw;
            h.prevYaw = h.yaw;
          }
        };
        var endSpin = function () {
          p1State.ttDragging = false;
          p1State.ttIdleUntil = Date.now() + 3500;
        };

        /* Dedicated Touch Events with passive:false prevent Android Chrome swipe-hijacking! */
        freshTt.addEventListener('touchstart', function (e) {
          if (!isStartMenuOpen()) return;
          if (e.target && e.target.closest && e.target.closest('button')) return;
          if (e.touches && e.touches.length === 1) {
            e.preventDefault();
            e.stopPropagation();
            startSpin(e.touches[0].clientX);
          }
        }, { passive: false });

        freshTt.addEventListener('touchmove', function (e) {
          if (!p1State.ttDragging) return;
          if (e.touches && e.touches.length >= 1) {
            e.preventDefault();
            e.stopPropagation();
            moveSpin(e.touches[0].clientX);
          }
        }, { passive: false });

        freshTt.addEventListener('touchend', endSpin, { passive: true });
        freshTt.addEventListener('touchcancel', endSpin, { passive: true });

        /* Desktop Mouse Drag Support */
        freshTt.addEventListener('mousedown', function (e) {
          if (!isStartMenuOpen()) return;
          if (e.target && e.target.closest && e.target.closest('button')) return;
          e.preventDefault();
          startSpin(e.clientX);
        });
        root.addEventListener('mousemove', function (e) {
          if (p1State.ttDragging) moveSpin(e.clientX);
        });
        root.addEventListener('mouseup', function () {
          if (p1State.ttDragging) endSpin();
        });
      }
    }
  }

  /* ==========================================================================
   * 4. 128x128 HD CLASSIC MEDIEVAL ESO-STYLE PAINTED ABILITY & ITEM ICON ENGINE
   * ========================================================================== */
  var ESO_PALETTES = {
    TANK_CRIMSON:   { bg0: '#160607', bg1: '#591216', glow: '#f97316', rim: '#d97706', metal: '#f8fafc', acc: '#fde047' },
    TANK_BRONZE:    { bg0: '#170d06', bg1: '#6b3410', glow: '#fbbf24', rim: '#eab308', metal: '#e2e8f0', acc: '#fef08a' },
    CLERIC_GOLD:    { bg0: '#171205', bg1: '#694e0c', glow: '#fef08a', rim: '#facc15', metal: '#fffbeb', acc: '#4ade80' },
    CLERIC_LIFE:    { bg0: '#041a10', bg1: '#0f5c36', glow: '#4ade80', rim: '#d4af37', metal: '#ecfdf5', acc: '#fef08a' },
    CLERIC_WATER:   { bg0: '#051824', bg1: '#0e5270', glow: '#38bdf8', rim: '#eab308', metal: '#e0f2fe', acc: '#fde047' },
    MAGUS_PYRE:     { bg0: '#1c0804', bg1: '#7c240c', glow: '#fb923c', rim: '#d97706', metal: '#fff7ed', acc: '#fde047' },
    MAGUS_STORM:    { bg0: '#070f26', bg1: '#1d3b8a', glow: '#60a5fa', rim: '#93c5fd', metal: '#eff6ff', acc: '#e0f2fe' },
    MAGUS_ARCANE:   { bg0: '#150826', bg1: '#4c1d95', glow: '#c084fc', rim: '#d4af37', metal: '#f5f3ff', acc: '#38bdf8' },
    SKIRM_VENOM:    { bg0: '#051a12', bg1: '#115e3b', glow: '#34d399', rim: '#a3b18a', metal: '#ecfdf5', acc: '#a7f3d0' },
    SKIRM_STEEL:    { bg0: '#12151e', bg1: '#374151', glow: '#f87171', rim: '#d97706', metal: '#f8fafc', acc: '#fca5a5' },
    ULTIMATE_SOV:   { bg0: '#1f0826', bg1: '#701a75', glow: '#fde047', rim: '#fde047', metal: '#fffbeb', acc: '#f0abfc' }
  };

  function paintEsoFrameAndBackdrop(g, S, pal, isUlt) {
    /* 1. Deep Chiaroscuro Oil-Painted Background */
    var bgGrad = g.createRadialGradient(S * 0.48, S * 0.44, S * 0.06, S * 0.5, S * 0.5, S * 0.72);
    bgGrad.addColorStop(0.0, pal.glow);
    bgGrad.addColorStop(0.34, pal.bg1);
    bgGrad.addColorStop(0.88, pal.bg0);
    bgGrad.addColorStop(1.0, '#040308');
    g.fillStyle = bgGrad;
    g.fillRect(0, 0, S, S);

    /* 2. Subtle Painted Diagonal Light Rays */
    g.save();
    var rayG = g.createLinearGradient(0, 0, S, S);
    rayG.addColorStop(0, 'rgba(255,255,255,0.16)');
    rayG.addColorStop(0.5, 'rgba(255,255,255,0.0)');
    rayG.addColorStop(1, 'rgba(0,0,0,0.42)');
    g.fillStyle = rayG;
    g.fillRect(6, 6, S - 12, S - 12);
    g.restore();

    /* 3. Inner Vignette Shadow */
    g.strokeStyle = 'rgba(0,0,0,0.72)';
    g.lineWidth = 10;
    g.strokeRect(5, 5, S - 10, S - 10);

    /* 4. Beveled Forged-Bronze / Iron Medieval ESO Border Frame + Corner Rivets */
    var frameG = g.createLinearGradient(0, 0, 0, S);
    if (isUlt) {
      frameG.addColorStop(0.0, '#fffbeb');
      frameG.addColorStop(0.3, '#facc15');
      frameG.addColorStop(0.7, '#b45309');
      frameG.addColorStop(1.0, '#fde047');
    } else {
      frameG.addColorStop(0.0, '#fef08a');
      frameG.addColorStop(0.25, '#b48234');
      frameG.addColorStop(0.75, '#4a3519');
      frameG.addColorStop(1.0, '#8c6223');
    }
    g.lineWidth = 7;
    g.strokeStyle = frameG;
    g.strokeRect(3.5, 3.5, S - 7, S - 7);

    g.lineWidth = 1.5;
    g.strokeStyle = 'rgba(255, 248, 220, 0.55)';
    g.strokeRect(8.5, 8.5, S - 17, S - 17);

    /* 4 Corner Forged Rivets */
    var corners = [[9, 9], [S - 9, 9], [9, S - 9], [S - 9, S - 9]];
    for (var i = 0; i < corners.length; i++) {
      var cx = corners[i][0], cy = corners[i][1];
      g.fillStyle = '#291d0e';
      g.beginPath(); g.arc(cx, cy, 5.2, 0, Math.PI * 2); g.fill();
      g.fillStyle = isUlt ? '#fef08a' : '#d6a856';
      g.beginPath(); g.arc(cx - 0.6, cy - 0.6, 3.3, 0, Math.PI * 2); g.fill();
    }
  }

  function paintMetallicStroke(g) {
    var sg = g.createLinearGradient(20, 18, 108, 110);
    sg.addColorStop(0.0, '#ffffff');
    sg.addColorStop(0.35, '#cbd5e1');
    sg.addColorStop(0.7, '#64748b');
    sg.addColorStop(1.0, '#e2e8f0');
    return sg;
  }

  function paintGoldStroke(g) {
    var gg = g.createLinearGradient(20, 18, 108, 110);
    gg.addColorStop(0.0, '#fffbeb');
    gg.addColorStop(0.4, '#facc15');
    gg.addColorStop(0.8, '#92400e');
    gg.addColorStop(1.0, '#fde047');
    return gg;
  }

  function paintEsoSkillMotif(g, motifIdx, pal, hashVal) {
    var steel = paintMetallicStroke(g);
    var gold = paintGoldStroke(g);
    g.save();
    g.shadowColor = pal.glow;
    g.shadowBlur = 14;

    /* Ambient Ember / Arcane Sparks around the Painted Subject */
    for (var sp = 0; sp < 9; sp++) {
      var ang = ((hashVal % 97) + sp * 41) * 0.064;
      var rad = 34 + (sp % 3) * 9;
      var sx = 64 + Math.cos(ang) * rad;
      var sy = 64 + Math.sin(ang) * rad;
      g.fillStyle = sp % 2 === 0 ? '#ffffff' : pal.acc;
      g.globalAlpha = 0.72;
      g.beginPath();
      g.arc(sx, sy, 1.5 + (sp % 2) * 1.3, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1.0;

    if (motifIdx === 0) {
      /* Painted Crusader Kite Shield + Glowing Sun-Cross */
      g.beginPath();
      g.moveTo(64, 20); g.lineTo(98, 32); g.lineTo(96, 68);
      g.quadraticCurveTo(92, 96, 64, 109);
      g.quadraticCurveTo(36, 96, 32, 68);
      g.lineTo(30, 32); g.closePath();
      g.fillStyle = steel; g.fill();
      g.lineWidth = 4.5; g.strokeStyle = gold; g.stroke();
      g.fillStyle = pal.bg1;
      g.beginPath();
      g.moveTo(64, 28); g.lineTo(88, 37); g.lineTo(86, 66);
      g.quadraticCurveTo(83, 88, 64, 99);
      g.quadraticCurveTo(45, 88, 42, 66);
      g.lineTo(40, 37); g.closePath(); g.fill();
      g.fillStyle = gold;
      g.fillRect(60, 34, 8, 56);
      g.fillRect(45, 54, 38, 8);
    } else if (motifIdx === 1) {
      /* Forged War-Hammer / Anvil Sunder Shockwave */
      g.strokeStyle = gold; g.lineWidth = 6;
      g.beginPath(); g.moveTo(64, 48); g.lineTo(64, 106); g.stroke();
      g.fillStyle = steel;
      g.beginPath();
      g.moveTo(30, 28); g.lineTo(98, 28); g.lineTo(104, 44); g.lineTo(96, 56);
      g.lineTo(32, 56); g.lineTo(24, 44); g.closePath();
      g.fill(); g.lineWidth = 3.5; g.strokeStyle = gold; g.stroke();
      /* Ground Sunder Cracks */
      g.strokeStyle = '#fef08a'; g.lineWidth = 2.8;
      g.beginPath(); g.moveTo(26, 96); g.lineTo(48, 86); g.lineTo(64, 98); g.lineTo(82, 85); g.lineTo(102, 96); g.stroke();
    } else if (motifIdx === 2) {
      /* Glowing Forged Grapple Chains */
      g.strokeStyle = steel; g.lineWidth = 6.5;
      for (var cl = 0; cl < 3; cl++) {
        g.save();
        g.translate(38 + cl * 25, 88 - cl * 24);
        g.rotate(-0.78);
        g.beginPath(); g.roundRect ? g.roundRect(-14, -8, 28, 16, 7) : g.rect(-14, -8, 28, 16);
        g.stroke();
        g.restore();
      }
      g.fillStyle = gold;
      g.beginPath(); g.moveTo(104, 22); g.lineTo(84, 28); g.lineTo(98, 42); g.closePath(); g.fill();
    } else if (motifIdx === 3) {
      /* Golden War-Horn / Bastion Roar Waves */
      g.fillStyle = gold;
      g.beginPath();
      g.moveTo(28, 82); g.quadraticCurveTo(58, 84, 88, 34);
      g.lineTo(102, 48); g.quadraticCurveTo(68, 98, 34, 94); g.closePath();
      g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = '#fef08a'; g.lineWidth = 3;
      g.beginPath(); g.arc(90, 38, 16, -0.9, 0.7); g.stroke();
      g.beginPath(); g.arc(90, 38, 25, -0.9, 0.7); g.stroke();
    } else if (motifIdx === 4) {
      /* Broadsword Blazing Cleave Arc */
      g.save(); g.translate(64, 64); g.rotate(-0.68);
      g.fillStyle = steel;
      g.beginPath(); g.moveTo(0, -48); g.lineTo(8, -28); g.lineTo(6, 22); g.lineTo(-6, 22); g.lineTo(-8, -28); g.closePath();
      g.fill();
      g.fillStyle = gold;
      g.fillRect(-18, 20, 36, 6);
      g.fillRect(-4, 26, 8, 18);
      g.restore();
      g.strokeStyle = pal.acc; g.lineWidth = 5;
      g.beginPath(); g.arc(64, 64, 40, -2.2, -0.2); g.stroke();
    } else if (motifIdx === 5) {
      /* Sanctum Cleric: Radiant First-Bell / Sunlit Sanctuary */
      g.fillStyle = gold;
      g.beginPath();
      g.arc(64, 52, 22, Math.PI, 0);
      g.lineTo(92, 84); g.lineTo(36, 84); g.closePath();
      g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 2.5; g.stroke();
      g.beginPath(); g.arc(64, 91, 7, 0, Math.PI * 2); g.fillStyle = '#fffbeb'; g.fill();
      g.strokeStyle = '#fef08a'; g.lineWidth = 2.5;
      g.beginPath(); g.arc(64, 58, 38, -2.6, -0.54); g.stroke();
    } else if (motifIdx === 6) {
      /* Sanctum Cleric: Luminous World-Tree Golden-Emerald Leaf & Chalice */
      var leafG = g.createLinearGradient(32, 96, 96, 24);
      leafG.addColorStop(0, '#15803d'); leafG.addColorStop(0.55, '#4ade80'); leafG.addColorStop(1, '#fef08a');
      g.fillStyle = leafG;
      g.beginPath();
      g.moveTo(96, 24); g.quadraticCurveTo(98, 86, 34, 98); g.quadraticCurveTo(30, 38, 96, 24);
      g.fill(); g.strokeStyle = gold; g.lineWidth = 2.8; g.stroke();
      g.strokeStyle = '#fffbeb'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(36, 96); g.lineTo(88, 34); g.stroke();
    } else if (motifIdx === 7) {
      /* Sanctum Cleric: Cathedral Sanctuary Dome & Triple Lumen Orbs */
      g.fillStyle = 'rgba(125, 211, 252, 0.34)';
      g.beginPath(); g.arc(64, 84, 36, Math.PI, 0); g.closePath(); g.fill();
      g.strokeStyle = gold; g.lineWidth = 3.5; g.stroke();
      var orbPts = [[64, 34], [42, 66], [86, 66]];
      for (var oi = 0; oi < 3; oi++) {
        var og = g.createRadialGradient(orbPts[oi][0], orbPts[oi][1], 1, orbPts[oi][0], orbPts[oi][1], 11);
        og.addColorStop(0, '#ffffff'); og.addColorStop(0.5, '#fef08a'); og.addColorStop(1, 'rgba(250,204,21,0)');
        g.fillStyle = og;
        g.beginPath(); g.arc(orbPts[oi][0], orbPts[oi][1], 11, 0, Math.PI * 2); g.fill();
      }
    } else if (motifIdx === 8) {
      /* Arcane Magus: Blazing Dragon-Pyre Fireball / Meteor */
      var fg = g.createRadialGradient(58, 68, 4, 64, 62, 42);
      fg.addColorStop(0, '#ffffff'); fg.addColorStop(0.28, '#fde047'); fg.addColorStop(0.65, '#f97316'); fg.addColorStop(1, 'rgba(185,28,28,0)');
      g.fillStyle = fg;
      g.beginPath();
      g.moveTo(68, 18); g.bezierCurveTo(104, 42, 106, 86, 78, 104);
      g.quadraticCurveTo(56, 112, 38, 96);
      g.bezierCurveTo(20, 74, 38, 38, 68, 18); g.fill();
      g.fillStyle = '#fffbeb';
      g.beginPath(); g.arc(60, 72, 13, 0, Math.PI * 2); g.fill();
    } else if (motifIdx === 9) {
      /* Arcane Magus: Forked High-Voltage Fulmination Lightning */
      g.strokeStyle = '#60a5fa'; g.lineWidth = 8; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(74, 18); g.lineTo(44, 62); g.lineTo(68, 62); g.lineTo(48, 108); g.stroke();
      g.strokeStyle = '#ffffff'; g.lineWidth = 3.5;
      g.beginPath(); g.moveTo(74, 18); g.lineTo(44, 62); g.lineTo(68, 62); g.lineTo(48, 108); g.stroke();
      g.strokeStyle = '#bae6fd'; g.lineWidth = 2.2;
      g.beginPath(); g.moveTo(56, 46); g.lineTo(88, 54); g.lineTo(98, 76); g.stroke();
    } else if (motifIdx === 10) {
      /* Arcane Magus: Astral Singularity Gyro & Runic Crystal */
      g.strokeStyle = gold; g.lineWidth = 3;
      g.save(); g.translate(64, 64); g.rotate(0.55);
      g.beginPath(); g.ellipse(0, 0, 42, 16, 0, 0, Math.PI * 2); g.stroke();
      g.rotate(-1.1);
      g.strokeStyle = '#c084fc';
      g.beginPath(); g.ellipse(0, 0, 42, 16, 0, 0, Math.PI * 2); g.stroke();
      g.restore();
      g.fillStyle = '#f3e8ff';
      g.beginPath(); g.moveTo(64, 38); g.lineTo(80, 64); g.lineTo(64, 90); g.lineTo(48, 64); g.closePath(); g.fill();
    } else if (motifIdx === 11) {
      /* Shadow Skirmisher: Crossed Damascus Curved Sabers / Venom Fangs */
      [-1, 1].forEach(function (sgn) {
        g.save(); g.translate(64, 66); g.scale(sgn, 1); g.rotate(-0.55);
        g.fillStyle = steel;
        g.beginPath();
        g.moveTo(-4, 18); g.quadraticCurveTo(-14, -18, 8, -48);
        g.quadraticCurveTo(4, -12, 5, 18); g.closePath();
        g.fill(); g.strokeStyle = '#34d399'; g.lineWidth = 1.8; g.stroke();
        g.fillStyle = gold; g.fillRect(-12, 18, 24, 5);
        g.fillStyle = '#78350f'; g.fillRect(-3.5, 23, 7, 16);
        g.restore();
      });
    } else {
      /* Shadow Skirmisher: Winged Dragoon Halberd-Spear / Sky-Vault */
      g.strokeStyle = '#92400e'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(26, 102); g.lineTo(84, 44); g.stroke();
      g.save(); g.translate(86, 42); g.rotate(0.78);
      g.fillStyle = steel;
      g.beginPath(); g.moveTo(0, -28); g.lineTo(10, 4); g.lineTo(0, 12); g.lineTo(-10, 4); g.closePath(); g.fill();
      g.fillStyle = gold;
      g.beginPath(); g.moveTo(-10, 2); g.lineTo(-26, -6); g.lineTo(-18, 12); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(10, 2); g.lineTo(26, -6); g.lineTo(18, 12); g.closePath(); g.fill();
      g.restore();
    }

    g.restore();
  }

  function getPaintedSkillIconUrl(sk, classId, slotIdx) {
    var sid = sk ? String(sk.skillId || sk.displayName || ('slot_' + slotIdx)) : ('EMPTY_' + slotIdx);
    var isUlt = (slotIdx === 4) || !!(sk && sk.isUltimate);
    var cacheKey = sid + ':' + classId + ':' + (isUlt ? 'U' : 'S');
    if (p1State.paintedSkillCache[cacheKey]) return p1State.paintedSkillCache[cacheKey];

    var S = 128;
    var cv = document.createElement('canvas');
    cv.width = S; cv.height = S;
    var g = cv.getContext('2d');

    if (!sk) {
      paintEsoFrameAndBackdrop(g, S, ESO_PALETTES.SKIRM_STEEL, false);
      g.strokeStyle = 'rgba(148,163,184,0.35)';
      g.lineWidth = 3;
      g.beginPath(); g.arc(64, 64, 22, 0, Math.PI * 2); g.stroke();
      var emptyUrl = cv.toDataURL('image/png');
      p1State.paintedSkillCache[cacheKey] = emptyUrl;
      return emptyUrl;
    }

    var h = fnv32(cacheKey);
    var txt = (sid + ' ' + String(sk.displayName || '') + ' ' + String(sk.vfxElement || '') + ' ' + String(sk.desc || '')).toLowerCase();
    var pal = ESO_PALETTES.TANK_CRIMSON;
    var motif = 0;

    if (classId === 'sanctum_cleric') {
      pal = isUlt ? ESO_PALETTES.CLERIC_GOLD : ([ESO_PALETTES.CLERIC_GOLD, ESO_PALETTES.CLERIC_LIFE, ESO_PALETTES.CLERIC_WATER][h % 3]);
      if (txt.indexOf('dome') >= 0 || txt.indexOf('orb') >= 0 || txt.indexOf('lumen') >= 0) motif = 7;
      else if (txt.indexOf('tree') >= 0 || txt.indexOf('leaf') >= 0 || txt.indexOf('mend') >= 0 || txt.indexOf('water') >= 0) motif = 6;
      else motif = 5;
    } else if (classId === 'ironclad_vanguard') {
      pal = isUlt ? ESO_PALETTES.ULTIMATE_SOV : ((h % 2 === 0) ? ESO_PALETTES.TANK_CRIMSON : ESO_PALETTES.TANK_BRONZE);
      if (txt.indexOf('chain') >= 0 || txt.indexOf('grapple') >= 0 || txt.indexOf('pull') >= 0) motif = 2;
      else if (txt.indexOf('horn') >= 0 || txt.indexOf('roar') >= 0 || txt.indexOf('shout') >= 0 || txt.indexOf('taunt') >= 0) motif = 3;
      else if (txt.indexOf('sunder') >= 0 || txt.indexOf('hammer') >= 0 || txt.indexOf('leap') >= 0 || txt.indexOf('crater') >= 0) motif = 1;
      else if (txt.indexOf('slash') >= 0 || txt.indexOf('strike') >= 0 || txt.indexOf('cleave') >= 0) motif = 4;
      else motif = 0;
    } else if (classId === 'arcane_magus') {
      if (txt.indexOf('fire') >= 0 || txt.indexOf('pyre') >= 0 || txt.indexOf('meteor') >= 0 || txt.indexOf('flame') >= 0) {
        pal = ESO_PALETTES.MAGUS_PYRE; motif = 8;
      } else if (txt.indexOf('storm') >= 0 || txt.indexOf('lightning') >= 0 || txt.indexOf('bolt') >= 0 || txt.indexOf('arc') >= 0) {
        pal = ESO_PALETTES.MAGUS_STORM; motif = 9;
      } else {
        pal = isUlt ? ESO_PALETTES.ULTIMATE_SOV : ESO_PALETTES.MAGUS_ARCANE; motif = 10;
      }
    } else {
      pal = isUlt ? ESO_PALETTES.ULTIMATE_SOV : ((txt.indexOf('venom') >= 0 || txt.indexOf('poison') >= 0) ? ESO_PALETTES.SKIRM_VENOM : ESO_PALETTES.SKIRM_STEEL);
      if (txt.indexOf('spear') >= 0 || txt.indexOf('lance') >= 0 || txt.indexOf('vault') >= 0 || txt.indexOf('plunge') >= 0) motif = 12;
      else if (txt.indexOf('slash') >= 0 || txt.indexOf('whirl') >= 0) motif = 4;
      else motif = 11;
    }

    paintEsoFrameAndBackdrop(g, S, pal, isUlt);
    paintEsoSkillMotif(g, motif, pal, h);

    var url = cv.toDataURL('image/png');
    p1State.paintedSkillCache[cacheKey] = url;
    return url;
  }

  function getPaintedGearItemIconUrl(item) {
    if (!item) return '';
    var slot = String(item.slot || item._slotLabel || (item.weaponId ? 'WEAPON' : 'CHEST')).toUpperCase();
    var wId = String(item.weaponId || item.weaponArchetypeId || '').toLowerCase();
    var rar = String(item.rarity || 'COMMON_IRON');
    var key = slot + ':' + wId + ':' + rar;
    if (p1State.paintedItemCache[key]) return p1State.paintedItemCache[key];

    var S = 96;
    var cv = document.createElement('canvas');
    cv.width = S; cv.height = S;
    var g = cv.getContext('2d');

    var rarPals = {
      LEGENDARY_GOLD: { bg0: '#1c1204', bg1: '#854d0e', glow: '#fde047', rim: '#facc15', acc: '#fffbeb' },
      EPIC_PURPLE:    { bg0: '#170726', bg1: '#6b21a8', glow: '#c084fc', rim: '#c084fc', acc: '#f3e8ff' },
      RARE_BLUE:      { bg0: '#061529', bg1: '#1d4ed8', glow: '#60a5fa', rim: '#38bdf8', acc: '#e0f2fe' },
      COMMON_IRON:    { bg0: '#11131a', bg1: '#334155', glow: '#94a3b8', rim: '#94a3b8', acc: '#e2e8f0' }
    };
    var pal = rarPals[rar] || rarPals.COMMON_IRON;
    paintEsoFrameAndBackdrop(g, S, pal, rar === 'LEGENDARY_GOLD');

    var steel = paintMetallicStroke(g);
    var gold = paintGoldStroke(g);
    g.save();
    g.scale(S / 128, S / 128);
    g.shadowColor = pal.glow;
    g.shadowBlur = 10;

    if (slot === 'WEAPON') {
      if (wId.indexOf('healing') >= 0) paintEsoSkillMotif(g, 6, pal, 11);
      else if (wId.indexOf('fire') >= 0) paintEsoSkillMotif(g, 8, pal, 13);
      else if (wId.indexOf('lightning') >= 0) paintEsoSkillMotif(g, 9, pal, 17);
      else if (wId.indexOf('dual') >= 0) paintEsoSkillMotif(g, 11, pal, 19);
      else if (wId.indexOf('spear') >= 0) paintEsoSkillMotif(g, 12, pal, 23);
      else paintEsoSkillMotif(g, 0, pal, 29);
    } else if (slot === 'HEAD') {
      /* Painted Visored Knight Greathelm */
      g.fillStyle = steel;
      g.beginPath(); g.arc(64, 54, 26, Math.PI, 0); g.lineTo(90, 96); g.lineTo(64, 104); g.lineTo(38, 96); g.closePath();
      g.fill(); g.strokeStyle = gold; g.lineWidth = 3.5; g.stroke();
      g.fillStyle = '#090814'; g.fillRect(45, 58, 38, 8);
      g.fillStyle = gold; g.fillRect(61, 36, 6, 62);
    } else if (slot === 'SHOULDERS') {
      /* Layered Pauldrons */
      g.fillStyle = steel;
      g.beginPath(); g.arc(46, 64, 24, Math.PI * 0.9, Math.PI * 2.1); g.closePath(); g.fill(); g.strokeStyle = gold; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.arc(82, 64, 24, Math.PI * 0.9, Math.PI * 2.1); g.closePath(); g.fill(); g.stroke();
    } else if (slot === 'CHEST') {
      /* Sculpted Breastplate Cuirass */
      g.fillStyle = steel;
      g.beginPath();
      g.moveTo(42, 26); g.lineTo(86, 26); g.lineTo(98, 46); g.lineTo(86, 98); g.lineTo(64, 106); g.lineTo(42, 98); g.lineTo(30, 46); g.closePath();
      g.fill(); g.strokeStyle = gold; g.lineWidth = 3.5; g.stroke();
      g.fillStyle = gold; g.beginPath(); g.moveTo(64, 42); g.lineTo(74, 62); g.lineTo(64, 84); g.lineTo(54, 62); g.closePath(); g.fill();
    } else if (slot === 'BREECHES') {
      /* Armored Tassets & Greaves */
      g.fillStyle = steel;
      g.beginPath(); g.moveTo(40, 26); g.lineTo(88, 26); g.lineTo(90, 100); g.lineTo(70, 100); g.lineTo(64, 58); g.lineTo(58, 100); g.lineTo(38, 100); g.closePath();
      g.fill(); g.strokeStyle = gold; g.lineWidth = 3; g.stroke();
    } else {
      /* Armored Sabaton Boots */
      g.fillStyle = steel;
      g.beginPath(); g.moveTo(46, 28); g.lineTo(74, 28); g.lineTo(74, 76); g.lineTo(96, 90); g.lineTo(96, 100); g.lineTo(40, 100); g.closePath();
      g.fill(); g.strokeStyle = gold; g.lineWidth = 3; g.stroke();
    }
    g.restore();

    var outUrl = cv.toDataURL('image/png');
    p1State.paintedItemCache[key] = outUrl;
    return outUrl;
  }

  /* ==========================================================================
   * 5. ANTI-FLICKER PARTY FRAMES, ENEMY THREAT RINGS & PAINTED HUD SYNC
   * ========================================================================== */
  var ROLE_BADGE_META = {
    ironclad_vanguard: { color: '#ef4444', grad: 'linear-gradient(90deg,#b91c1c,#ef4444)', svg: '<svg viewBox="0 0 20 20" width="14" height="14" fill="#ef4444"><path d="M10 1.8L3.5 4.4v5.2c0 4.3 2.8 7.5 6.5 8.7 3.7-1.2 6.5-4.4 6.5-8.7V4.4L10 1.8z"/></svg>' },
    sanctum_cleric:    { color: '#facc15', grad: 'linear-gradient(90deg,#ca8a04,#facc15)', svg: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="#facc15" stroke-width="2.3"><circle cx="10" cy="10" r="7"/><path d="M10 5.5v9M5.5 10h9"/></svg>' },
    arcane_magus:      { color: '#3b82f6', grad: 'linear-gradient(90deg,#1d4ed8,#3b82f6)', svg: '<svg viewBox="0 0 20 20" width="14" height="14" fill="#3b82f6"><polygon points="10,1.5 12.6,7.4 18.5,10 12.6,12.6 10,18.5 7.4,12.6 1.5,10 7.4,7.4"/></svg>' },
    shadow_skirmisher: { color: '#22c55e', grad: 'linear-gradient(90deg,#15803d,#22c55e)', svg: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="#22c55e" stroke-width="2.1"><path d="M3.5 16.5L16 4M12 3.5h4.5V8M16.5 16.5L4 4M8 3.5H3.5V8"/></svg>' }
  };

  function injectPhase1Styles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-phase1-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v100-phase1-styles';
    st.textContent = [
      /* 1. Hide legacy conflicting #party-frames & #enemy-plates-layer overwrites; use our non-flickering Phase 1 containers! */
      '#party-frames { display: none !important; }',
      '#enemy-plates-layer { display: none !important; }',
      '#party-frames-wrap { top: 44px !important; left: 10px !important; width: 172px !important; z-index: 8 !important; }',
      'body.v086-boss-hud-up #party-frames-wrap { top: 94px !important; }',
      '#v100-clean-party-list { display: flex; flex-direction: column; gap: 4px; pointer-events: auto; }',
      '.v100-party-card {',
      '  background: rgba(11, 10, 22, 0.90); border: 1px solid rgba(148,163,184,0.35); border-radius: 7px;',
      '  padding: 3px 6px; cursor: pointer;',
      '}',
      '.v100-party-card.selected { border-color: #fde047 !important; box-shadow: 0 0 9px rgba(250,204,21,0.45); }',
      '.v100-party-grid {',
      '  display: grid; grid-template-columns: 16px minmax(0, 1fr) 32px; align-items: center; gap: 4px;',
      '}',

      /* 2. HD Painted Medieval ESO-Style Skill Buttons */
      '#skill-buttons-container .skill-btn {',
      '  width: 54px !important; height: 54px !important; padding: 0 !important; overflow: hidden;',
      '  border-radius: 8px !important; border: 1.5px solid #b48234 !important;',
      '  background-size: cover !important; background-position: center !important;',
      '  box-shadow: 0 4px 12px rgba(0,0,0,0.75), inset 0 0 8px rgba(0,0,0,0.55) !important;',
      '}',
      '#skill-buttons-container .skill-btn.ult { border-color: #fde047 !important; }',
      '#skill-buttons-container .skill-btn .v085-sk-svg { display: none !important; }',
      '#skill-buttons-container .skill-btn .sk-lbl {',
      '  position: absolute; bottom: 1px; left: 2px; right: 2px; text-align: center;',
      '  font-size: 8.5px !important; font-weight: 900; color: #fffbeb;',
      '  text-shadow: 0 1px 3px #000, 0 0 5px #000; background: rgba(6,5,14,0.62); border-radius: 3px;',
      '  pointer-events: none;',
      '}',

      /* 3. Crisp ESO-Style Crimson Overhead Enemy Health & Level Plates */
      '#v100-enemy-plates-root { position: fixed; inset: 0; pointer-events: none; z-index: 5; overflow: hidden; }',
      '.v100-enemy-plate {',
      '  position: absolute; left: 0; top: 0; display: none; width: 136px;',
      '  background: rgba(12, 8, 16, 0.90); border: 1.5px solid #ef4444; border-radius: 6px;',
      '  padding: 2px 5px; box-shadow: 0 3px 10px rgba(0,0,0,0.85); pointer-events: auto; cursor: pointer;',
      '}',
      '.v100-enemy-plate.boss { width: 164px; border-color: #fde047; }',
      '.v100-en-hdr { display: flex; justify-content: space-between; align-items: center; gap: 4px; font-size: 9.5px; font-weight: 900; color: #fef2f2; }',
      '.v100-en-bar { width: 100%; height: 6px; background: rgba(255,255,255,0.14); border-radius: 3px; overflow: hidden; margin-top: 2px; }',
      '.v100-en-fill { height: 100%; background: linear-gradient(90deg, #991b1b, #ef4444, #f87171); }',

      /* 4. Painted Gear Item Thumbnails */
      '.v100-item-thumb {',
      '  width: 34px; height: 34px; border-radius: 6px; flex-shrink: 0;',
      '  border: 1px solid rgba(250,204,21,0.5); box-shadow: 0 2px 6px rgba(0,0,0,0.65);',
      '  object-fit: cover; margin-right: 7px;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function syncCleanPartyAndPaintedSkills() {
    var w = p1State.world;
    var ss = p1State.saveStore || (w && w.saveStore);
    if (!w || !ss) return;

    var hero = w.getLocalHero ? w.getLocalHero() : null;
    var cid = (ss.profile && ss.profile.activeClassId) || (hero && hero.classId) || 'ironclad_vanguard';

    /* 5A. Non-Flickering CSS-Grid Party List (Fixes Top-Left Name / Emblem Glitch!) */
    var wrap = document.getElementById('party-frames-wrap');
    if (wrap && Array.isArray(w.party)) {
      var cleanList = document.getElementById('v100-clean-party-list');
      if (!cleanList) {
        cleanList = document.createElement('div');
        cleanList.id = 'v100-clean-party-list';
        wrap.insertBefore(cleanList, wrap.firstChild);
      }
      var sigArr = [];
      for (var pi = 0; pi < w.party.length; pi++) {
        var pm = w.party[pi];
        var pp = Math.max(0, Math.round((pm.hp / Math.max(1, pm.maxHp)) * 100));
        sigArr.push(pm.id + ':' + pm.classId + ':' + pm.name + ':' + pp + ':' + (w.selectedUnitId === pm.id ? '1' : '0'));
      }
      var nextSig = sigArr.join('|');
      if (nextSig !== p1State.partyCacheSig) {
        p1State.partyCacheSig = nextSig;
        cleanList.innerHTML = w.party.map(function (m) {
          var rm = ROLE_BADGE_META[m.classId] || ROLE_BADGE_META.ironclad_vanguard;
          var pct = Math.max(0, Math.round((m.hp / Math.max(1, m.maxHp)) * 100));
          var crit = pct <= 35;
          var sel = (w.selectedUnitId === m.id);
          return '<div class="v100-party-card' + (sel ? ' selected' : '') + '" data-v100pid="' + esc(m.id) + '" style="border-left:3.5px solid ' + rm.color + ';">' +
            '<div class="v100-party-grid">' +
              '<span style="display:inline-flex;align-items:center;justify-content:center;">' + rm.svg + '</span>' +
              '<strong style="font-size:10px;color:#f8fafc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(m.name) + '</strong>' +
              '<span style="font-size:9.5px;font-weight:900;text-align:right;color:' + (crit ? '#fca5a5' : '#fde68a') + ';">' + pct + '%</span>' +
            '</div>' +
            '<div class="bar-track" style="height:4px;margin-top:2px;">' +
              '<div class="bar-fill" style="width:' + pct + '%;background:' + (crit ? '#ef4444' : rm.grad) + ';"></div>' +
            '</div>' +
          '</div>';
        }).join('');
        cleanList.querySelectorAll('[data-v100pid]').forEach(function (card) {
          card.addEventListener('click', function () {
            w.selectedUnitId = card.dataset.v100pid;
            if (cid === 'sanctum_cleric' && hero && typeof w.performPrimaryAction === 'function') {
              w.performPrimaryAction(hero, false);
            }
          });
        });
      }
    }

    /* 5B. Paint 128x128 HD Medieval ESO Icons onto All 5 Skill Bar Slots */
    if (hero) {
      var actBar = w.getBarSkillIds ? (w.getBarSkillIds(hero, hero.activeBar) || [null, null, null, null, null]) : [null, null, null, null, null];
      var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
      for (var i = 0; i < btns.length && i < 5; i++) {
        var btn = btns[i];
        var sid = actBar[i];
        var sk = (sid && w.getEffectiveSkillForHero) ? w.getEffectiveSkillForHero(hero, sid) : null;
        var pKey = (sid || 'EMPTY') + ':' + cid + ':s' + i;
        if (btn.dataset.v100PaintKey !== pKey) {
          btn.dataset.v100PaintKey = pKey;
          var iconUrl = getPaintedSkillIconUrl(sk, cid, i);
          btn.style.backgroundImage = 'url("' + iconUrl + '")';
        }
      }
    }

    /* 5C. Paint HD Medieval Icons onto Ability Tome (#ab-skill-list) & Gear Drawer (#gd-equipped-slots / #gd-bag-list) */
    var abModal = document.getElementById('skills-modal');
    if (abModal && abModal.classList.contains('active')) {
      var Eng = root.LFGEngine;
      var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
      var cards = document.querySelectorAll('#ab-skill-list .slot-row');
      for (var ai = 0; ai < cards.length; ai++) {
        var c = cards[ai];
        var sBtn = c.querySelector('[data-slotsk]') || c.querySelector('[data-unlocksk]') || c.querySelector('[data-morphsk]');
        if (!sBtn) continue;
        var tSid = sBtn.dataset.slotsk || sBtn.dataset.unlocksk || sBtn.dataset.morphsk;
        if (!tSid || c.dataset.v100Painted === tSid) continue;
        c.dataset.v100Painted = tSid;
        var tSk = (cp && Eng && Eng.resolveEffectiveSkill) ? Eng.resolveEffectiveSkill(tSid, cp) : (Eng && Eng.SKILL_MAP && Eng.SKILL_MAP.get(tSid));
        if (!tSk) continue;
        var tUrl = getPaintedSkillIconUrl(tSk, cid, tSk.isUltimate ? 4 : (ai % 4));
        var oldBadge = c.querySelector('.v086-tome-medallion');
        if (oldBadge) {
          oldBadge.innerHTML = '';
          oldBadge.style.backgroundImage = 'url("' + tUrl + '")';
          oldBadge.style.backgroundSize = 'cover';
          oldBadge.style.width = '36px';
          oldBadge.style.height = '36px';
        }
      }
    }

    var gd = document.getElementById('gear-drawer');
    if (gd && gd.classList.contains('open') && ss.profile) {
      var p = ss.profile;
      var findIt = function (iid) {
        if (!iid) return null;
        if (p.equippedWeapons && p.equippedWeapons[cid] && (p.equippedWeapons[cid].itemId === iid || p.equippedWeapons[cid].id === iid)) return p.equippedWeapons[cid];
        var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
        var aKeys = Object.keys(eqA);
        for (var k = 0; k < aKeys.length; k++) {
          if (eqA[aKeys[k]] && (eqA[aKeys[k]].itemId === iid || eqA[aKeys[k]].id === iid)) return eqA[aKeys[k]];
        }
        var inB = (p.inventory || []).find(function (x) { return x && (x.itemId === iid || x.id === iid); });
        if (inB) return inB;
        return (p.houseVault || []).find(function (x) { return x && (x.itemId === iid || x.id === iid); }) || null;
      };

      var rows = gd.querySelectorAll('[data-inspectid], [data-inspectbag]');
      for (var ri = 0; ri < rows.length; ri++) {
        var rEl = rows[ri];
        if (rEl.querySelector('.v100-item-thumb')) continue;
        var iid = rEl.dataset.inspectid || rEl.dataset.inspectbag;
        var itObj = findIt(iid);
        if (!itObj) continue;
        var img = document.createElement('img');
        img.className = 'v100-item-thumb';
        img.src = getPaintedGearItemIconUrl(itObj);
        img.alt = '';
        rEl.insertBefore(img, rEl.firstChild);
      }
    }
  }

  /* 5D. High-Contrast 3D Enemy Crimson Ground Threat Rings + ESO Overhead Enemy Bars (Video 4 Fix #7) */
  function updateEnemyReadabilityRingsAndPlates(THREE, scene, camera, clockSec) {
    var w = p1State.world;
    if (!THREE || !scene || !camera) return;

    if (!p1State.enemyPlateRoot && typeof document !== 'undefined' && document.body) {
      var rootDiv = document.createElement('div');
      rootDiv.id = 'v100-enemy-plates-root';
      document.body.appendChild(rootDiv);
      p1State.enemyPlateRoot = rootDiv;

      for (var pi = 0; pi < 14; pi++) {
        (function () {
          var pl = document.createElement('div');
          pl.className = 'v100-enemy-plate';
          pl.innerHTML = '<div class="v100-en-hdr"><span class="en-nm"></span><span class="en-pct" style="color:#fde047;"></span></div>' +
                         '<div class="v100-en-bar"><div class="v100-en-fill" style="width:100%;"></div></div>';
          pl.addEventListener('click', function () {
            if (p1State.world && pl.dataset.eid) {
              p1State.world.selectedUnitId = pl.dataset.eid;
            }
          });
          rootDiv.appendChild(pl);
          p1State.enemyPlatePool.push(pl);
        })();
      }
    }

    if (!p1State.enemyRingsGrp || p1State.enemyRingsGrp.parent !== scene) {
      p1State.enemyRingsGrp = new THREE.Group();
      p1State.enemyRingsGrp.name = 'LFG_V100_EnemyThreatRings';
      p1State.enemyRingPool = {};
      scene.add(p1State.enemyRingsGrp);
    }

    if (!w || isStartMenuOpen() || !Array.isArray(w.enemies)) {
      p1State.enemyRingsGrp.visible = false;
      for (var hi = 0; hi < p1State.enemyPlatePool.length; hi++) p1State.enemyPlatePool[hi].style.display = 'none';
      return;
    }

    p1State.enemyRingsGrp.visible = true;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var OW = root.LFGOpenWorld;
    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var seenRings = {};
    var usedPlates = 0;
    var proj = new THREE.Vector3();

    for (var i = 0; i < w.enemies.length; i++) {
      var en = w.enemies[i];
      if (!en || en.hp <= 0) continue;
      var ex = en._renderX !== undefined ? en._renderX : (en.x || 0);
      var ez = en._renderZ !== undefined ? en._renderZ : (en.z || 0);
      var dHero = lh ? Math.hypot(ex - (lh.x || 0), ez - (lh.z || 0)) : 0;
      if (dHero > 40.0) continue;

      seenRings[en.id] = true;
      var ring = p1State.enemyRingPool[en.id];
      if (!ring) {
        var rRad = en.isBoss ? 1.35 : 0.78;
        ring = new THREE.Mesh(
          new THREE.RingGeometry(rRad * 0.84, rRad, 28),
          new THREE.MeshBasicMaterial({ color: 0xff2438, transparent: true, opacity: 0.78, side: THREE.DoubleSide, depthWrite: false })
        );
        ring.rotation.x = -Math.PI / 2;
        p1State.enemyRingsGrp.add(ring);
        p1State.enemyRingPool[en.id] = ring;
      }
      var gy = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, ex, ez) : 0;
      ring.position.set(ex, gy + 0.055, ez);
      var pulse = 1.0 + Math.sin(clockSec * 4.2 + i) * 0.06;
      ring.scale.set(pulse, pulse, 1);
      ring.material.color.setHex((w.selectedUnitId === en.id || w.hardLockedEnemyId === en.id) ? 0xfacc15 : 0xff2438);
      ring.visible = true;

      /* Overhead Crimson Enemy Name, Level & HP Bar within 34m */
      if (dHero <= 34.0 && usedPlates < p1State.enemyPlatePool.length) {
        var headH = gy + (en.isBoss ? 2.65 : 2.05) * (en.scale || 1.0);
        proj.set(ex, headH, ez).project(camera);
        if (proj.z >= -1.0 && proj.z <= 1.0) {
          var sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
          var sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
          if (sx > -90 && sx < window.innerWidth + 90 && sy > -30 && sy < window.innerHeight + 30) {
            var plEl = p1State.enemyPlatePool[usedPlates++];
            plEl.dataset.eid = en.id;
            plEl.classList.toggle('boss', !!en.isBoss);
            plEl.style.display = 'block';
            plEl.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%)';
            var pct = Math.max(0, Math.round((en.hp / Math.max(1, en.maxHp)) * 100));
            var nmSpan = plEl.querySelector('.en-nm');
            var pcSpan = plEl.querySelector('.en-pct');
            var flDiv = plEl.querySelector('.v100-en-fill');
            var cleanNm = String(en.name || 'Hostile');
            if (nmSpan.textContent !== cleanNm) nmSpan.textContent = cleanNm;
            var pctStr = pct + '%';
            if (pcSpan.textContent !== pctStr) pcSpan.textContent = pctStr;
            flDiv.style.width = pctStr;
          }
        }
      }
    }

    Object.keys(p1State.enemyRingPool).forEach(function (k) {
      if (!seenRings[k]) p1State.enemyRingPool[k].visible = false;
    });
    for (var u = usedPlates; u < p1State.enemyPlatePool.length; u++) {
      p1State.enemyPlatePool[u].style.display = 'none';
    }
  }

  /* ==========================================================================
   * 6. QUICK BRIGHTNESS & STICK-FLIP CONTROLS IN MENU HUB + RENDER LOOP HOOK
   * ========================================================================== */
  function mountQuickBrightnessAndStickControls() {
    if (typeof document === 'undefined') return;
    var drawer = document.getElementById('hud-menu-drawer');
    if (drawer && !document.getElementById('v100-quick-bright-row')) {
      var row = document.createElement('div');
      row.id = 'v100-quick-bright-row';
      row.style.cssText = 'display:flex;gap:5px;margin-top:2px;';
      row.innerHTML =
        '<button type="button" id="v100-bright-cycle-btn" class="btn primary" style="flex:1;font-size:10px;padding:5px 6px;">Light: Bright Daylight</button>' +
        '<button type="button" id="v100-stick-flip-btn" class="btn" style="font-size:10px;padding:5px 6px;">Flip Stick: OFF</button>';
      drawer.appendChild(row);

      document.getElementById('v100-bright-cycle-btn').addEventListener('click', function (bEv) {
        var order = ['DAYLIGHT', 'ULTRA_BRIGHT', 'CINEMATIC'];
        var labels = { DAYLIGHT: 'Light: Bright Daylight', ULTRA_BRIGHT: 'Light: Vivid Ultra+', CINEMATIC: 'Light: Warm Dusk' };
        p1State.brightnessMode = order[(order.indexOf(p1State.brightnessMode) + 1) % order.length];
        bEv.currentTarget.textContent = labels[p1State.brightnessMode];
      });
      document.getElementById('v100-stick-flip-btn').addEventListener('click', function (sEv) {
        p1State.invertStick = !p1State.invertStick;
        sEv.currentTarget.classList.toggle('primary', p1State.invertStick);
        sEv.currentTarget.textContent = p1State.invertStick ? 'Flip Stick: ON' : 'Flip Stick: OFF';
      });
    }
  }

  function stepTurntableCoastLoop(now) {
    var dt = p1State.lastRafMs > 0 ? Math.min(0.06, (now - p1State.lastRafMs) * 0.001) : 0.016;
    p1State.lastRafMs = now;

    if (root.LFGPatchV085_3D && root.LFGPatchV085_3D.state) {
      root.LFGPatchV085_3D.state.turntableAutoSpinPausedUntil = Date.now() + 120000;
    }

    if (isStartMenuOpen() && !p1State.ttDragging) {
      var w = p1State.world;
      var h = w && w.getLocalHero ? w.getLocalHero() : null;
      if (h) {
        if (Math.abs(p1State.ttVelYaw) > 0.02) {
          h.yaw = (h.yaw || 0) + p1State.ttVelYaw * dt;
          h.prevYaw = h.yaw;
          p1State.ttVelYaw *= Math.exp(-4.2 * dt);
        } else {
          p1State.ttVelYaw = 0;
          if (Date.now() > p1State.ttIdleUntil) {
            h.yaw = (h.yaw || 0) + 0.28 * dt;
            h.prevYaw = h.yaw;
          }
        }
      }
    }
    requestAnimationFrame(stepTurntableCoastLoop);
  }

  function hookWorldRenderLoop() {
    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v100MasterRenderHooked) {
      GWM.prototype.__v100MasterRenderHooked = true;
      var prevRender = GWM.prototype.renderFrame;
      var clockSec = 0;
      var lastMs = 0;

      GWM.prototype.renderFrame = function (scene, camera) {
        var now = Date.now();
        var dt = lastMs > 0 ? Math.min(0.08, (now - lastMs) * 0.001) : 0.016;
        lastMs = now;
        clockSec += dt;

        p1State.worldMgr = this;
        p1State.renderer = this.renderer;
        p1State.scene = scene;
        p1State.camera = camera;

        ensureDaylightEnvironmentMap(this.THREE || root.THREE, this.renderer, scene);
        updateEnemyReadabilityRingsAndPlates(this.THREE || root.THREE, scene, camera, clockSec);

        var out = prevRender.apply(this, arguments);

        if (now - p1State.lastUiTickMs >= 80) {
          p1State.lastUiTickMs = now;
          syncCleanPartyAndPaintedSkills();
        }
        return out;
      };
    }
  }

  function bootPhase1Master() {
    injectPhase1Styles();
    brightenOpenWorldPalettes();
    installJoystickAndTurntableFixes();
    mountQuickBrightnessAndStickControls();
    hookWorldRenderLoop();
    /* Force rebuild of CAMP terrain if it already rendered dark before palette boost */
    var wm = p1State.worldMgr || (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr);
    if (wm && wm.lastZoneMode === 'CAMP' && wm.lastWorldGroup && wm.lastScene) {
      wm.buildZone(wm.lastWorldGroup, wm.lastScene, 'CAMP');
    }
    requestAnimationFrame(stepTurntableCoastLoop);
  }

  brightenOpenWorldPalettes();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootPhase1Master, 35);
      });
    } else {
      setTimeout(bootPhase1Master, 35);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
