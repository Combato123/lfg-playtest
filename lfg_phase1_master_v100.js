/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STAGE 3B GOTHIC TARGET CREST, SKILLS BAR TABS + RESPEC, GOLD & UPGRADE UX
 * File: lfg_phase1_master_v100.js
 * Architecture: Crash-Safe Modular Consolidation (DEC-105)
 *
 * Video Feedback 4 Fixes Integrated (Step 3 of 3):
 * 1. Instant 1:1 Start Menu Hero Turntable Finger / Mouse Drag-Spin:
 * - Resolves active world & 3D preview mesh directly from the Three.js scene
 * even while world.pausedByStartMenu is true (before the first gameplay
 * tick runs).
 * - Preserves #pg-turntable-drag DOM children (so [Spin Left] & [Spin Right]
 * buttons stay live), neutralizes conflicting v085/v086 auto-spin loops,
 * and drives smooth 1:1 touch/mouse drag + momentum coasting directly on
 * both localHero.yaw and the live preview mesh rotation.y.
 * 2. Restores All 96+ Unique Per-Ability Custom SVG Emblems:
 * - Removes the .v085-sk-svg { display:none !important } override and
 * generic 13-motif background overwrite so every class & weapon skill on
 * the 5-slot Action Rail and in the Ability Tome displays its own unique
 * custom SVG emblem from lfg_patch_v086_hud_world.js.
 * - Retains painted medieval item thumbnails (.v100-item-thumb) inside the
 * Gear & Vault drawer.
 * 3. Balanced Dark-Medieval Exposure (1.08) & Anti-Glare Lighting:
 * - Calibrates default toneMappingExposure from 1.46 down to 1.08 (with
 * Balanced 1.08 / Vivid 1.24 / Dusk 0.96 quick toggle in Menu), softens
 * open-world HemisphereLight fill to 0.78 (1.18 inside Sunken Reliquary
 * dungeons), and uses natural medieval stone/grass palette contrast.
 * 4. Decluttered Priority Enemy Overhead Health Bars & Companion Formation Sync:
 * - Shows overhead crimson enemy plates ONLY for your current target,
 * bosses within 22m, or actively engaged/damaged enemies within 16m
 * (max 4 plates, sorted by priority with vertical anti-overlap spacing).
 * - Keeps your 3 AI teammates (Elara, Vaelen, Kael) visibly grouped in a
 * clean 2.5m flank formation beside you when entering gameplay.
 * 5. Exact Camera-MatrixWorld Screen-Aligned Joystick, WASD & Gamepad Movement.
 * - Preserves strict 0.0 offensive enemy damage on Sanctum Cleric (DEC-007).
 * - Pure 7-bit ASCII.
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
 brightnessMode: 'DAYLIGHT', /* 'DAYLIGHT' (1.08) | 'ULTRA_BRIGHT' (1.24) | 'CINEMATIC' (0.96) */
 invertStick: false,
 ttDragging: false,
 ttPointerId: null,
 ttLastX: 0,
 ttYaw: 0,
 ttYawInitialized: false,
 ttLastClassId: '',
 ttVelYaw: 0,
 ttIdleUntil: 0,
 wasStartMenuOpen: true,
 lastRafMs: 0,
 enemyRingsGrp: null,
 enemyRingPool: {},
 enemyPlatePool: [],
 enemyPlateRoot: null,
 paintedItemCache: {},
 partyCacheSig: '',
 lastUiTickMs: 0,
 appliedCamLiftY: 0,
 outskirtsCamAligned: false,
 allyProjVec: null,
 ttUpVec: null,
 compSmooth: {},
 squadHeadingYaw: null,
 fctLaneSeq: 0,
 weaveHudEl: null,
 weaveArcPath: null,
 weaveLblEl: null,
 bossCrestSig: '',
 skillsObserverReady: false,
 inSkillsDecorate: false,
 stickyTargetId: null,
 stickyTargetUntilMs: 0,
 plateSmoothYByEid: {}
 };

 function esc(s) {
 return String(s === undefined || s === null ? '' : s)
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .split('"').join('&quot;');
 }

 function isStartMenuOpen() {
 if (typeof document === 'undefined') return false;
 var pg = document.getElementById('pregame-start-screen');
 return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
 }

 /* Resolve live CombatWorld & SaveStore even while paused on the Start Menu */
 function resolveActiveWorld() {
 if (p1State.world) return p1State.world;
 var c1 = root.LFGPatchV086_Core && root.LFGPatchV086_Core.state && root.LFGPatchV086_Core.state.world;
 var c2 = root.LFGPatchV086_HudWorld && root.LFGPatchV086_HudWorld.state && root.LFGPatchV086_HudWorld.state.world;
 var c3 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.world;
 var c4 = root.LFGPatchV085_3D && root.LFGPatchV085_3D.state && root.LFGPatchV085_3D.state.world;
 var c5 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
 var c6 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
 var c7 = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state && root.LFGQuestsNpcs.state.world;
 var found = c1 || c2 || c3 || c4 || c5 || c6 || c7 || null;
 if (found) {
 p1State.world = found;
 if (found.saveStore && !p1State.saveStore) p1State.saveStore = found.saveStore;
 }
 return found;
 }

 function resolveActiveSaveStore() {
 if (p1State.saveStore) return p1State.saveStore;
 var w = resolveActiveWorld();
 if (w && w.saveStore) {
 p1State.saveStore = w.saveStore;
 return w.saveStore;
 }
 var s1 = root.LFGPatchV086_Core && root.LFGPatchV086_Core.state && root.LFGPatchV086_Core.state.saveStore;
 var s2 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.saveStore;
 p1State.saveStore = s1 || s2 || null;
 return p1State.saveStore;
 }

 function findLocalPreviewMeshInScene(scene) {
 if (!scene || !Array.isArray(scene.children)) return null;
 var fallbackMesh = null;
 for (var i = 0; i < scene.children.length; i++) {
 var topObj = scene.children[i];
 if (!topObj) continue;
 var list = (topObj.userData && topObj.userData.classId) ? [topObj] : (topObj.children || []);
 for (var k = 0; k < list.length; k++) {
 var m = list[k];
 if (!m || !m.userData || !m.userData.classId || !m.visible) continue;
 if (m.userData.isLocalHero) return m;
 if (!fallbackMesh) fallbackMesh = m;
 }
 }
 return fallbackMesh;
 }

 /* ==========================================================================
 * 1. NATURAL DARK-MEDIEVAL REGIONAL TERRAIN PALETTES & FOG DISTANCES
 * ========================================================================== */
 function calibrateOpenWorldPalettes() {
 var OW = root.LFGOpenWorld;
 if (!OW || !OW.REGION_SPECS || OW.__v100Brightened) return;
 OW.__v100Brightened = true;

 var tuneRgb = function (arr, mul, floorVal, ceilVal) {
 if (!Array.isArray(arr)) return arr;
 var hi = ceilVal || 205;
 return [
 Math.min(hi, Math.max(floorVal, Math.round(arr[0] * mul))),
 Math.min(hi, Math.max(floorVal, Math.round(arr[1] * mul))),
 Math.min(hi, Math.max(floorVal, Math.round(arr[2] * mul)))
 ];
 };

 Object.keys(OW.REGION_SPECS).forEach(function (rid) {
 var sp = OW.REGION_SPECS[rid];
 if (!sp) return;
 sp.fogDensity = Math.min(sp.fogDensity || 0.0042, 0.0026);
 sp.sunInt = Math.min(2.05, Math.max(1.55, (sp.sunInt || 1.75) * 1.02));
 if (sp.pal) {
 sp.pal.cityStone = tuneRgb(sp.pal.cityStone, 1.06, 96, 188);
 sp.pal.roadCobble = tuneRgb(sp.pal.roadCobble, 1.08, 88, 178);
 sp.pal.roadDirt = tuneRgb(sp.pal.roadDirt, 1.08, 78, 168);
 sp.pal.lowGrass = tuneRgb(sp.pal.lowGrass, 1.10, 58, 156);
 sp.pal.highGrass = tuneRgb(sp.pal.highGrass, 1.08, 68, 164);
 sp.pal.cliffRock = tuneRgb(sp.pal.cliffRock, 1.08, 68, 166);
 sp.pal.shoreSand = tuneRgb(sp.pal.shoreSand, 1.05, 96, 186);
 }
 });

 if (OW.state && OW.state.splatTexCache) {
 OW.state.splatTexCache = {};
 OW.state.builtRegionId = null;
 }
 }

 /* ==========================================================================
 * 2. BALANCED PMREM ENVIRONMENT MAP, 1.08 EXPOSURE & DUNGEON FLOOR LIGHT
 * ========================================================================== */
 function ensureBalancedEnvironmentAndLighting(THREE, renderer, scene) {
 if (!THREE || !renderer || !scene) return;
 if (!p1State.envMapTex && THREE.PMREMGenerator) {
 try {
 var pmrem = new THREE.PMREMGenerator(renderer);
 if (pmrem.compileEquirectangularShader) pmrem.compileEquirectangularShader();

 var envScene = new THREE.Scene();
 /* Soft Medieval Sky & Ground Bounce (toned down so PBR metal/skin never blows out to white) */
 var skyGeo = new THREE.SphereGeometry(20, 24, 16);
 var pos = skyGeo.attributes.position;
 var colors = [];
 for (var i = 0; i < pos.count; i++) {
 var y = pos.getY(i) / 20.0;
 if (y >= 0.15) {
 colors.push(0.46, 0.56, 0.72);
 } else if (y >= -0.10) {
 colors.push(0.66, 0.60, 0.50);
 } else {
 colors.push(0.32, 0.28, 0.24);
 }
 }
 skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
 var envMesh = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }));
 envScene.add(envMesh);

 var sunCard = new THREE.Mesh(
 new THREE.SphereGeometry(2.4, 12, 12),
 new THREE.MeshBasicMaterial({ color: 0xfef3c7 })
 );
 sunCard.position.set(10, 13, -8);
 envScene.add(sunCard);

 var rt = pmrem.fromScene(envScene, 0.04);
 p1State.envMapTex = rt.texture;
 pmrem.dispose();
 } catch (_) {}
 }

 if (p1State.envMapTex && scene.environment !== p1State.envMapTex) {
 scene.environment = p1State.envMapTex;
 }

 /* Balanced Dark-Medieval Exposure (1.08 default; prevents white/red glare washout) */
 var targetExp = p1State.brightnessMode === 'ULTRA_BRIGHT'
 ? 1.24
 : (p1State.brightnessMode === 'CINEMATIC' ? 0.96 : 1.08);
 if (renderer.toneMappingExposure !== targetExp) {
 renderer.toneMappingExposure = targetExp;
 }

 var w = resolveActiveWorld();
 var isDungeon = !!(w && w.zone === 'DUNGEON');
 var fillLight = scene.getObjectByName('LFG_V100_DaylightFill');
 if (!fillLight) {
 fillLight = new THREE.HemisphereLight(0xdbeafe, 0x6b5b47, 0.78);
 fillLight.name = 'LFG_V100_DaylightFill';
 scene.add(fillLight);
 }
 if (isDungeon) {
 fillLight.color.setHex(0xcbd5e1);
 fillLight.groundColor.setHex(0x475569);
 fillLight.intensity = p1State.brightnessMode === 'ULTRA_BRIGHT' ? 1.38 : 1.16;
 if (scene.fog && scene.fog.density > 0.014) {
 scene.fog.density = 0.012;
 scene.fog.color.setHex(0x161b2b);
 }
 if (scene.background && scene.background.isColor) {
 scene.background.setHex(0x111524);
 }
 } else {
 fillLight.color.setHex(0xe0f2fe);
 fillLight.groundColor.setHex(0x786854);
 fillLight.intensity = p1State.brightnessMode === 'ULTRA_BRIGHT' ? 0.98 : 0.78;
 }
 }

 /* ==========================================================================
 * 3. CAMERA-MATRIXWORLD JOYSTICK/WASD + UNIFIED 1:1 HERO TURNTABLE SPIN
 * ========================================================================== */
 function extractFullCircleYawFromMesh(pm) {
  if (!pm) return 0;
  if (pm.quaternion) {
   var q = pm.quaternion;
   var sinyCosp = 2.0 * (q.w * q.y + q.x * q.z);
   var cosyCosp = 1.0 - 2.0 * (q.y * q.y + q.z * q.z);
   var yAngle = Math.atan2(sinyCosp, cosyCosp);
   if (Number.isFinite(yAngle)) return yAngle;
  }
  return (pm.rotation && Number.isFinite(pm.rotation.y)) ? pm.rotation.y : 0;
 }

 function applyAuthoritativeTurntableQuaternion(pm, yawRad) {
  if (!pm || !Number.isFinite(yawRad)) return;
  var T = (p1State.worldMgr && p1State.worldMgr.THREE) || root.THREE;
  if (T && pm.quaternion && typeof pm.quaternion.setFromAxisAngle === 'function') {
   if (!p1State.ttUpVec) p1State.ttUpVec = new T.Vector3(0, 1, 0);
   pm.quaternion.setFromAxisAngle(p1State.ttUpVec, yawRad);
  } else if (pm.rotation && typeof pm.rotation.set === 'function') {
   pm.rotation.set(0, yawRad, 0);
  }
 }

 function applyTurntableYawDelta(dYaw) {
  if (!Number.isFinite(dYaw)) return;
  p1State.ttYaw += dYaw;
  var w = resolveActiveWorld();
  var h = w && w.getLocalHero ? w.getLocalHero() : null;
  if (h) {
   h.yaw = p1State.ttYaw;
   h.prevYaw = p1State.ttYaw;
  }
  var previewMesh = findLocalPreviewMeshInScene(p1State.scene);
  if (previewMesh) {
   applyAuthoritativeTurntableQuaternion(previewMesh, p1State.ttYaw);
  }
 }

 function ensurePartyGroupedNearHero(w) {
 if (!w || !Array.isArray(w.party) || w.party.length < 2) return;
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (!lh || !Number.isFinite(lh.x) || !Number.isFinite(lh.z)) return;
 var hYaw = Number.isFinite(lh.yaw) ? lh.yaw : 0;
 var fwdX = Math.sin(hYaw), fwdZ = Math.cos(hYaw);
 var rightX = Math.cos(hYaw), rightZ = -Math.sin(hYaw);
 var slots = [
 { lat: -2.25, back: 1.85 },
 { lat: 2.25, back: 1.85 },
 { lat: 0.00, back: 2.95 }
 ];
 var sIdx = 0;
 for (var i = 0; i < w.party.length; i++) {
 var p = w.party[i];
 if (!p || p.isLocal || p.hp <= 0) continue;
 var sl = slots[sIdx % slots.length];
 sIdx++;
 var dist = Math.hypot((p.x || 0) - lh.x, (p.z || 0) - lh.z);
 /* Snap any companion that spawned far away (> 14m) or dead-on-top (< 0.45m) into visible formation */
 if (!Number.isFinite(dist) || dist > 14.0 || dist < 0.45) {
 p.x = lh.x + rightX * sl.lat - fwdX * sl.back;
 p.z = lh.z + rightZ * sl.lat - fwdZ * sl.back;
 p.prevX = p.x;
 p.prevZ = p.z;
 p._renderX = p.x;
 p._renderZ = p.z;
 }
 }
 }

 function installJoystickAndTurntableFixes() {
 var Eng = root.LFGEngine;
 var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

 /* Capture CombatWorld reference immediately whenever getLocalHero() is queried (including on Start Menu!) */
 if (CWP && typeof CWP.getLocalHero === 'function' && !CWP.__v100CaptureWorldHooked) {
 CWP.__v100CaptureWorldHooked = true;
 var origGetLocal = CWP.getLocalHero;
 CWP.getLocalHero = function () {
 if (!p1State.world) p1State.world = this;
 if (this.saveStore && !p1State.saveStore) p1State.saveStore = this.saveStore;
 return origGetLocal.apply(this, arguments);
 };
 }

 /* 3A. Exact Camera-MatrixWorld Screen-Aligned Movement */
 if (CWP && !CWP.__v100TrueJoystickInstalled) {
 CWP.__v100TrueJoystickInstalled = true;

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
 rawScreenInput.right = dx / maxR;
 rawScreenInput.up = -dy / maxR;
 rawScreenInput.active = (Math.hypot(rawScreenInput.right, rawScreenInput.up) > 0.04);
 };

 jZone.addEventListener('pointerdown', function (e) {
 e.stopImmediatePropagation();
 e.preventDefault();
 rawScreenInput.joyPid = e.pointerId;
 if (jZone.setPointerCapture && e.pointerId !== undefined) {
  try { jZone.setPointerCapture(e.pointerId); } catch (_) {}
 }
 updateStickFromEvent(e.clientX, e.clientY);
 }, true);
 jZone.addEventListener('touchstart', function (e) {
  e.stopImmediatePropagation();
 }, { capture: true, passive: true });
 root.addEventListener('pointermove', function (e) {
 if (rawScreenInput.joyPid !== null && e.pointerId === rawScreenInput.joyPid) {
 e.stopImmediatePropagation();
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

 var prevStepFn = CWP.step || CWP.stepTick;
 var wrappedStep = function (dt) {
 p1State.world = this;
 if (this.saveStore) p1State.saveStore = this.saveStore;
 ensureTerrainGroundedFctCallback(this);

 var lh = this.getLocalHero ? this.getLocalHero() : null;
 var cam = p1State.camera;
 if (lh && cam && cam.matrixWorld && !this.pausedByStartMenu) {
 lh.__v086InvertingMove = true;

 var sRight = rawScreenInput.right;
 var sUp = rawScreenInput.up;
 if (keysPressed['w'] || keysPressed['arrowup']) sUp += 1;
 if (keysPressed['s'] || keysPressed['arrowdown']) sUp -= 1;
 if (keysPressed['d'] || keysPressed['arrowright']) sRight += 1;
 if (keysPressed['a'] || keysPressed['arrowleft']) sRight -= 1;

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
 var rx = e[0], rz = e[2];
 var rLen = Math.hypot(rx, rz) || 1.0;
 rx /= rLen; rz /= rLen;

 var fx = -e[8], fz = -e[10];
 var fLen = Math.hypot(fx, fz) || 1.0;
 fx /= fLen; fz /= fLen;

 lh.moveX = rx * nr + fx * nu;
 lh.moveZ = rz * nr + fz * nu;
 lh.__v100InputMoveMag = clamped;
 } else {
 lh.moveX = 0;
 lh.moveZ = 0;
 lh.__v100InputMoveMag = 0;
 }
 }

 var stepOut = prevStepFn.apply(this, arguments);
 stabilizeSquadFormationAndDetection(this, dt);
 return stepOut;
 };

 if (CWP.step) CWP.step = wrappedStep;
 else CWP.stepTick = wrappedStep;
 }

 /* 3B. Unified Start Menu 3D Hero Turntable Spin (No cloneNode -> keeps Spin Left/Right buttons alive!) */
 if (typeof document !== 'undefined') {
 var ttEl = document.getElementById('pg-turntable-drag');
 if (ttEl && !ttEl.__v100UnifiedTurntable) {
 ttEl.__v100UnifiedTurntable = true;
 ttEl.style.touchAction = 'none';
 ttEl.style.webkitUserSelect = 'none';
 ttEl.style.userSelect = 'none';
 ttEl.style.cursor = 'grab';

 var syncInitialTurntableYaw = function () {
  if (p1State.ttYawInitialized) return;
  var w = resolveActiveWorld();
  var h = w && w.getLocalHero ? w.getLocalHero() : null;
  var pm = findLocalPreviewMeshInScene(p1State.scene);
  if (h && Number.isFinite(h.yaw)) {
   p1State.ttYaw = h.yaw;
   p1State.ttYawInitialized = true;
  } else if (pm) {
   p1State.ttYaw = extractFullCircleYawFromMesh(pm);
   p1State.ttYawInitialized = true;
  }
 };

 var startSpin = function (clientX, pointerId) {
 syncInitialTurntableYaw();
 p1State.ttDragging = true;
 p1State.ttPointerId = pointerId !== undefined ? pointerId : null;
 p1State.ttLastX = clientX;
 p1State.ttVelYaw = 0;
 p1State.ttIdleUntil = Date.now() + 6000;
 ttEl.style.cursor = 'grabbing';
 if (root.LFGPatchV086_Core && root.LFGPatchV086_Core.state) {
 root.LFGPatchV086_Core.state.turntableDragging = false;
 root.LFGPatchV086_Core.state.turntableVelYaw = 0;
 root.LFGPatchV086_Core.state.turntableIdleUntilMs = Date.now() + 120000;
 }
 };

 var moveSpin = function (clientX) {
 if (!p1State.ttDragging || !isStartMenuOpen()) return;
 var dx = clientX - p1State.ttLastX;
 p1State.ttLastX = clientX;
 p1State.ttIdleUntil = Date.now() + 6000;
 var dYaw = dx * 0.0175;
 p1State.ttVelYaw = p1State.ttVelYaw * 0.38 + (dYaw / 0.016) * 0.62;
 applyTurntableYawDelta(dYaw);
 };

 var endSpin = function () {
 if (!p1State.ttDragging) return;
 p1State.ttDragging = false;
 p1State.ttPointerId = null;
 p1State.ttIdleUntil = Date.now() + 4500;
 ttEl.style.cursor = 'grab';
 };

 /* Capture-phase Pointer Events cover Mouse, Pen, and Modern Mobile Touch across the whole center stage */
 var pgScreenEl = document.getElementById('pregame-start-screen') || ttEl;
 pgScreenEl.addEventListener('pointerdown', function (e) {
  if (!isStartMenuOpen()) return;
  if (e.target && e.target.closest && e.target.closest('button, input, select, textarea, a, .pg-col')) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  startSpin(e.clientX, e.pointerId);
  if (ttEl.setPointerCapture && e.pointerId !== undefined) {
   try { ttEl.setPointerCapture(e.pointerId); } catch (_) {}
  }
 }, true);

 root.addEventListener('pointermove', function (e) {
 if (!p1State.ttDragging) return;
 if (p1State.ttPointerId !== null && e.pointerId !== undefined && e.pointerId !== p1State.ttPointerId) return;
 e.preventDefault();
 moveSpin(e.clientX);
 }, { capture: true, passive: false });

 var onPtrEnd = function (e) {
 if (!p1State.ttDragging) return;
 if (p1State.ttPointerId !== null && e && e.pointerId !== undefined && e.pointerId !== p1State.ttPointerId) return;
 endSpin();
 };
 root.addEventListener('pointerup', onPtrEnd, true);
 root.addEventListener('pointercancel', onPtrEnd, true);

 /* Fallback Touch Events for older WebViews where PointerEvents may not fire */
 ttEl.addEventListener('touchstart', function (e) {
 if (!isStartMenuOpen() || p1State.ttDragging) return;
 if (e.target && e.target.closest && e.target.closest('button, input, select, a')) return;
 if (e.touches && e.touches.length === 1) {
 e.preventDefault();
 e.stopPropagation();
 startSpin(e.touches[0].clientX, null);
 }
 }, { capture: true, passive: false });

 ttEl.addEventListener('touchmove', function (e) {
 if (!p1State.ttDragging || p1State.ttPointerId !== null) return;
 if (e.touches && e.touches.length >= 1) {
 e.preventDefault();
 e.stopPropagation();
 moveSpin(e.touches[0].clientX);
 }
 }, { capture: true, passive: false });

 ttEl.addEventListener('touchend', function () {
 if (p1State.ttPointerId === null) endSpin();
 }, true);
 }

 /* Reset preview yaw facing camera whenever user picks a different hero class on Start Menu */
 var heroListEl = document.getElementById('pg-hero-list');
 if (heroListEl && !heroListEl.__v100YawResetBound) {
 heroListEl.__v100YawResetBound = true;
 heroListEl.addEventListener('click', function (e) {
 var b = e.target && e.target.closest ? e.target.closest('[data-pickclass]') : null;
 if (!b) return;
 p1State.ttYaw = 0;
 p1State.ttVelYaw = 0;
 p1State.ttYawInitialized = true;
 p1State.ttIdleUntil = Date.now() + 3500;
 }, false);
 }
 }
 }

 function wireTurntableSpinButtonsIfPresent() {
 if (typeof document === 'undefined') return;
 var bindBtn = function (id, impulse) {
 var b = document.getElementById(id);
 if (!b || b.__v100SpinWired) return;
 b.__v100SpinWired = true;
 b.addEventListener('click', function (ev) {
 ev.preventDefault();
 ev.stopImmediatePropagation();
 p1State.ttYawInitialized = true;
 p1State.ttVelYaw = impulse;
 p1State.ttIdleUntil = Date.now() + 4500;
 }, true);
 };
 bindBtn('v085-spin-left-btn', -3.8);
 bindBtn('v085-spin-right-btn', 3.8);
 }

 /* ==========================================================================
 * 4. PAINTED MEDIEVAL GEAR ITEM THUMBNAIL GENERATOR (GEAR & VAULT DRAWER)
 * ========================================================================== */
 function paintGearFrameAndBackdrop(g, S, pal, isLegendary) {
 var bgGrad = g.createRadialGradient(S * 0.48, S * 0.44, S * 0.06, S * 0.5, S * 0.5, S * 0.72);
 bgGrad.addColorStop(0.0, pal.glow);
 bgGrad.addColorStop(0.36, pal.bg1);
 bgGrad.addColorStop(0.90, pal.bg0);
 bgGrad.addColorStop(1.0, '#040308');
 g.fillStyle = bgGrad;
 g.fillRect(0, 0, S, S);

 g.strokeStyle = 'rgba(0,0,0,0.72)';
 g.lineWidth = 8;
 g.strokeRect(4, 4, S - 8, S - 8);

 var frameG = g.createLinearGradient(0, 0, 0, S);
 if (isLegendary) {
 frameG.addColorStop(0.0, '#fffbeb');
 frameG.addColorStop(0.35, '#facc15');
 frameG.addColorStop(0.75, '#b45309');
 frameG.addColorStop(1.0, '#fde047');
 } else {
 frameG.addColorStop(0.0, '#fef08a');
 frameG.addColorStop(0.28, '#b48234');
 frameG.addColorStop(0.76, '#4a3519');
 frameG.addColorStop(1.0, '#8c6223');
 }
 g.lineWidth = 5.5;
 g.strokeStyle = frameG;
 g.strokeRect(3, 3, S - 6, S - 6);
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
 EPIC_PURPLE: { bg0: '#170726', bg1: '#6b21a8', glow: '#c084fc', rim: '#c084fc', acc: '#f3e8ff' },
 RARE_BLUE: { bg0: '#061529', bg1: '#1d4ed8', glow: '#60a5fa', rim: '#38bdf8', acc: '#e0f2fe' },
 COMMON_IRON: { bg0: '#11131a', bg1: '#334155', glow: '#94a3b8', rim: '#94a3b8', acc: '#e2e8f0' }
 };
 var pal = rarPals[rar] || rarPals.COMMON_IRON;
 paintGearFrameAndBackdrop(g, S, pal, rar === 'LEGENDARY_GOLD');

 var steel = g.createLinearGradient(18, 16, 82, 84);
 steel.addColorStop(0.0, '#ffffff');
 steel.addColorStop(0.4, '#cbd5e1');
 steel.addColorStop(0.75, '#64748b');
 steel.addColorStop(1.0, '#e2e8f0');

 var gold = g.createLinearGradient(18, 16, 82, 84);
 gold.addColorStop(0.0, '#fffbeb');
 gold.addColorStop(0.45, '#facc15');
 gold.addColorStop(0.85, '#92400e');
 gold.addColorStop(1.0, '#fde047');

 g.save();
 g.scale(S / 128, S / 128);
 g.shadowColor = pal.glow;
 g.shadowBlur = 10;

 if (slot === 'WEAPON') {
 if (wId.indexOf('healing') >= 0) {
 g.strokeStyle = gold; g.lineWidth = 6;
 g.beginPath(); g.moveTo(34, 98); g.lineTo(86, 36); g.stroke();
 g.fillStyle = '#4ade80';
 g.beginPath(); g.arc(90, 32, 14, 0, Math.PI * 2); g.fill();
 } else if (wId.indexOf('fire') >= 0 || wId.indexOf('lightning') >= 0) {
 g.strokeStyle = steel; g.lineWidth = 6;
 g.beginPath(); g.moveTo(32, 100); g.lineTo(84, 38); g.stroke();
 g.fillStyle = wId.indexOf('fire') >= 0 ? '#fb923c' : '#60a5fa';
 g.beginPath(); g.moveTo(92, 20); g.lineTo(104, 36); g.lineTo(90, 48); g.lineTo(78, 34); g.closePath(); g.fill();
 } else if (wId.indexOf('dual') >= 0) {
 [-1, 1].forEach(function (sgn) {
 g.save(); g.translate(64, 66); g.scale(sgn, 1); g.rotate(-0.55);
 g.fillStyle = steel;
 g.beginPath(); g.moveTo(-4, 18); g.quadraticCurveTo(-14, -18, 8, -46); g.quadraticCurveTo(4, -12, 5, 18); g.closePath(); g.fill();
 g.fillStyle = gold; g.fillRect(-11, 18, 22, 5);
 g.restore();
 });
 } else {
 g.save(); g.translate(64, 64); g.rotate(-0.68);
 g.fillStyle = steel;
 g.beginPath(); g.moveTo(0, -46); g.lineTo(8, -26); g.lineTo(6, 22); g.lineTo(-6, 22); g.lineTo(-8, -26); g.closePath(); g.fill();
 g.fillStyle = gold; g.fillRect(-18, 20, 36, 6); g.fillRect(-4, 26, 8, 16);
 g.restore();
 }
 } else if (slot === 'HEAD') {
 g.fillStyle = steel;
 g.beginPath(); g.arc(64, 54, 26, Math.PI, 0); g.lineTo(90, 96); g.lineTo(64, 104); g.lineTo(38, 96); g.closePath();
 g.fill(); g.strokeStyle = gold; g.lineWidth = 3.5; g.stroke();
 g.fillStyle = '#090814'; g.fillRect(45, 58, 38, 8);
 g.fillStyle = gold; g.fillRect(61, 36, 6, 62);
 } else if (slot === 'SHOULDERS') {
 g.fillStyle = steel;
 g.beginPath(); g.arc(46, 64, 24, Math.PI * 0.9, Math.PI * 2.1); g.closePath(); g.fill(); g.strokeStyle = gold; g.lineWidth = 3; g.stroke();
 g.beginPath(); g.arc(82, 64, 24, Math.PI * 0.9, Math.PI * 2.1); g.closePath(); g.fill(); g.stroke();
 } else if (slot === 'CHEST') {
 g.fillStyle = steel;
 g.beginPath();
 g.moveTo(42, 26); g.lineTo(86, 26); g.lineTo(98, 46); g.lineTo(86, 98); g.lineTo(64, 106); g.lineTo(42, 98); g.lineTo(30, 46); g.closePath();
 g.fill(); g.strokeStyle = gold; g.lineWidth = 3.5; g.stroke();
 g.fillStyle = gold; g.beginPath(); g.moveTo(64, 42); g.lineTo(74, 62); g.lineTo(64, 84); g.lineTo(54, 62); g.closePath(); g.fill();
 } else if (slot === 'BREECHES') {
 g.fillStyle = steel;
 g.beginPath(); g.moveTo(40, 26); g.lineTo(88, 26); g.lineTo(90, 100); g.lineTo(70, 100); g.lineTo(64, 58); g.lineTo(58, 100); g.lineTo(38, 100); g.closePath();
 g.fill(); g.strokeStyle = gold; g.lineWidth = 3; g.stroke();
 } else {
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
 * 5. PARTY FRAMES, UNIQUE SKILL EMBLEM PRESERVATION & DECLUTTERED ENEMY BARS
 * ========================================================================== */
 var ROLE_BADGE_META = {
 ironclad_vanguard: { color: '#ef4444', grad: 'linear-gradient(90deg,#b91c1c,#ef4444)', svg: '<svg viewBox="0 0 20 20" width="14" height="14" fill="#ef4444"><path d="M10 1.8L3.5 4.4v5.2c0 4.3 2.8 7.5 6.5 8.7 3.7-1.2 6.5-4.4 6.5-8.7V4.4L10 1.8z"/></svg>' },
 sanctum_cleric: { color: '#facc15', grad: 'linear-gradient(90deg,#ca8a04,#facc15)', svg: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="#facc15" stroke-width="2.3"><circle cx="10" cy="10" r="7"/><path d="M10 5.5v9M5.5 10h9"/></svg>' },
 arcane_magus: { color: '#3b82f6', grad: 'linear-gradient(90deg,#1d4ed8,#3b82f6)', svg: '<svg viewBox="0 0 20 20" width="14" height="14" fill="#3b82f6"><polygon points="10,1.5 12.6,7.4 18.5,10 12.6,12.6 10,18.5 7.4,12.6 1.5,10 7.4,7.4"/></svg>' },
 shadow_skirmisher: { color: '#22c55e', grad: 'linear-gradient(90deg,#15803d,#22c55e)', svg: '<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="#22c55e" stroke-width="2.1"><path d="M3.5 16.5L16 4M12 3.5h4.5V8M16.5 16.5L4 4M8 3.5H3.5V8"/></svg>' }
 };

 function injectPhase1Styles() {
 if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-phase1-styles')) return;
 var st = document.createElement('style');
 st.id = 'lfg-v100-phase1-styles';
 st.textContent = [
 /* 1. Anti-Flicker Party Frames */
 '#pg-glb-status-pill { display: inline-block !important; }',
 '#pregame-start-screen .pg-col { overflow-x: hidden !important; overscroll-behavior-x: none !important; touch-action: pan-y !important; max-width: 100%; }',
 '#pregame-start-screen .pg-col * { max-width: 100%; box-sizing: border-box; }',
 '#pg-hero-list .btn, #pg-origin-box { white-space: normal !important; word-break: break-word !important; overflow-x: hidden !important; }',
 '#pg-player-name { min-width: 0 !important; }',
 '#party-frames { display: none !important; }',
 '#v086-weave-badge, #ally-overhead-layer, #v085-pooled-overhead-layer .ally-oh-pill { display: none !important; }',
 'body.v100-suppress-boss-hud #boss-hud { display: none !important; }',
 '#enemy-plates-layer, #v085-pooled-overhead-layer .enemy-oh-plate { display: none !important; }',
 '@media (max-width: 960px) {',
 '  #pregame-start-screen { padding: 8px 10px !important; gap: 8px !important; }',
 '  #pregame-start-screen .pg-col { width: min(276px, 33.5vw) !important; padding: 8px 9px !important; }',
 '}',
 '@media (max-width: 720px) {',
 '  #pregame-start-screen .pg-col { width: min(236px, 34vw) !important; padding: 7px !important; }',
 '}',
 /* VF6-14 FIX: Keep #party-frames-wrap locked high at top:42px well above 144px bottom-left #joystick-zone! */
 '#party-frames-wrap { top: 42px !important; left: 10px !important; width: 156px !important; z-index: 8 !important; }',
 'body.v086-boss-hud-up #party-frames-wrap, body.v100-boss-active #party-frames-wrap { top: 42px !important; }',
 '#v100-clean-party-list { display: flex; flex-direction: column; gap: 3px; pointer-events: auto; }',
 '.v100-party-card {',
 ' background: rgba(11, 10, 22, 0.90); border: 1px solid rgba(148,163,184,0.35); border-radius: 7px;',
 ' padding: 2px 5px; cursor: pointer;',
 '}',
 '.v100-party-card.selected { border-color: #fde047 !important; box-shadow: 0 0 9px rgba(250,204,21,0.45); }',
 '.v100-party-grid {',
 ' display: grid; grid-template-columns: 16px minmax(0, 1fr) 32px; align-items: center; gap: 4px;',
 '}',

 /* 2. Preserve & Showcase All 96+ Unique Per-Skill Custom SVG Emblems (.v085-sk-svg)! */
 '#skill-buttons-container .skill-btn {',
 ' width: 54px !important; height: 54px !important; padding: 0 !important; overflow: hidden;',
 ' border-radius: 10px !important; border-width: 2px !important; border-style: solid !important;',
 ' box-shadow: 0 4px 12px rgba(0,0,0,0.78), inset 0 1px 0 rgba(255,255,255,0.18), inset 0 0 10px rgba(0,0,0,0.48) !important;',
 '}',
 '#skill-buttons-container .skill-btn .v085-sk-svg {',
 ' display: flex !important; align-items: center; justify-content: center;',
 ' width: 100%; height: 100%; padding-bottom: 5px; pointer-events: none;',
 ' filter: drop-shadow(0 1px 3px rgba(0,0,0,0.92));',
 '}',
 '#skill-buttons-container .skill-btn .v085-sk-svg svg {',
 ' width: 30px !important; height: 30px !important; display: block;',
 '}',
 '#skill-buttons-container .skill-btn .sk-lbl {',
 ' position: absolute; bottom: 1px; left: 2px; right: 2px; text-align: center;',
 ' font-size: 8px !important; font-weight: 900; color: #fffbeb;',
 ' text-shadow: 0 1px 3px #000, 0 0 5px #000; background: rgba(6,5,14,0.68); border-radius: 3px;',
 ' pointer-events: none; line-height: 1.25;',
 '}',

 /* 3. Compact, Decluttered Priority Enemy Overhead Health Plates */
 '#v100-enemy-plates-root { position: fixed; inset: 0; pointer-events: none; z-index: 5; overflow: hidden; }',
 '.v100-enemy-plate {',
 ' position: absolute; left: 0; top: 0; display: none; width: 114px;',
 ' background: rgba(12, 8, 16, 0.88); border: 1px solid rgba(239, 68, 68, 0.78); border-radius: 5px;',
 ' padding: 2px 5px; box-shadow: 0 2px 8px rgba(0,0,0,0.82); pointer-events: auto; cursor: pointer;',
 '}',
 '.v100-enemy-plate.targeted { width: 132px; border: 1.5px solid #fde047; box-shadow: 0 0 10px rgba(250,204,21,0.45); z-index: 2; }',
 '.v100-enemy-plate.boss { width: 152px; border: 1.5px solid #fde047; }',
 '.v100-en-hdr { display: flex; justify-content: space-between; align-items: center; gap: 4px; font-size: 9px; font-weight: 800; color: #fef2f2; }',
 '.v100-en-hdr .en-nm { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
 '.v100-en-bar { width: 100%; height: 5px; background: rgba(255,255,255,0.14); border-radius: 3px; overflow: hidden; margin-top: 2px; }',
 '.v100-en-fill { height: 100%; background: linear-gradient(90deg, #991b1b, #ef4444, #f87171); }',

 /* 4. Stage 1B Flank-Fanning Combat Numbers & Curved Gold ESO Weave Rhythm Arc */
 '.fct-item.v100-fct-crit {',
 ' font-size: 16.5px !important; letter-spacing: 0.4px; color: #fde047 !important;',
 ' text-shadow: 0 0 10px rgba(250,204,21,0.85), 0 2px 5px #000 !important;',
 '}',
 '.fct-item.v100-fct-heal {',
 ' font-size: 14px !important; color: #4ade80 !important;',
 ' text-shadow: 0 0 8px rgba(74,222,128,0.7), 0 2px 4px #000 !important;',
 '}',
 '.fct-item.v100-fct-hit {',
 ' font-size: 13.5px !important; color: #ff4d4f !important;',
 ' text-shadow: 0 0 8px rgba(239,68,68,0.75), 0 2px 4px #000 !important;',
 '}',
 '#v100-weave-rhythm-hud {',
 ' position: fixed; left: calc(50% + 44px); top: 50%; transform: translateY(-50%);',
 ' width: 88px; height: 112px; pointer-events: none; z-index: 8;',
 ' opacity: 0; transition: opacity 0.14s ease;',
 ' display: flex; align-items: center; justify-content: flex-start;',
 '}',
 '@media (max-width: 900px) {',
 ' #v100-weave-rhythm-hud { left: calc(50% + 28px); top: 48%; transform: translateY(-50%) scale(0.92); }',
 '}',
 '#v100-weave-rhythm-hud.active { opacity: 1; }',
 '#v100-weave-rhythm-hud .v100-wv-lbl {',
 ' position: absolute; left: 30px; top: 50%; transform: translateY(-50%);',
 ' font-size: 9px; font-weight: 900; letter-spacing: 0.45px; white-space: nowrap;',
 ' color: #fef08a; text-shadow: 0 1px 4px #000, 0 0 8px rgba(250,204,21,0.65);',
 ' background: rgba(10, 8, 20, 0.76); border: 1px solid rgba(250,204,21,0.55);',
 ' border-radius: 6px; padding: 2px 5px;',
 '}',
 '#v100-weave-rhythm-hud.surge .v100-wv-lbl {',
 ' color: #bbf7d0; border-color: #4ade80; box-shadow: 0 0 10px rgba(74,222,128,0.55);',
 '}',

 /* 5. VF6-14 FIX: Top-Center Docked Gothic Target/Boss Crest (Zero Collision with Left Party Frames & Thumbstick!) */
 '#boss-hud {',
 ' top: 62px !important; left: 50% !important; transform: translateX(-50%) !important;',
 ' width: min(286px, 38vw) !important; padding: 5px 10px 6px 11px !important;',
 ' background: linear-gradient(175deg, #211b17 0%, #14111d 55%, #1d1613 100%) !important;',
 ' border: 1.5px solid #c9a24b !important; border-radius: 10px !important;',
 ' box-shadow: 0 6px 20px rgba(0,0,0,0.86), inset 0 1px 0 rgba(255,248,220,0.20), inset 0 0 14px rgba(153,27,27,0.28) !important;',
 '}',
 '#skill-buttons-container .skill-btn.v100-weave-ready-pulse {',
 ' border-color: #fde047 !important; box-shadow: 0 0 14px rgba(250,204,21,0.92), inset 0 0 8px rgba(250,204,21,0.45) !important;',
 '}',
 '#boss-hud::before {',
 ' content: ""; position: absolute; inset: 2px; border: 1px solid rgba(250,204,21,0.26);',
 ' border-radius: 8px; pointer-events: none;',
 '}',
 '#v100-boss-crest-top {',
 ' display: flex; align-items: center; gap: 8px; margin-bottom: 4px; position: relative; z-index: 1;',
 '}',
 '.v100-boss-lv-diamond {',
 ' width: 25px; height: 25px; transform: rotate(45deg); flex-shrink: 0;',
 ' background: linear-gradient(135deg, #7f1d1d, #3b0613); border: 1.5px solid #fde047;',
 ' display: flex; align-items: center; justify-content: center; box-shadow: 0 2px 6px rgba(0,0,0,0.8);',
 '}',
 '.v100-boss-lv-diamond span {',
 ' transform: rotate(-45deg); font-size: 9.5px; font-weight: 900; color: #fef08a;',
 '}',
 '#v100-boss-archetype-sub {',
 ' font-size: 8.8px; font-weight: 800; color: #d6c5a3; letter-spacing: 0.45px; text-transform: uppercase;',
 '}',
 '#boss-hud #boss-hp-fill {',
 ' background: linear-gradient(90deg, #7f1d1d 0%, #dc2626 55%, #f87171 100%) !important;',
 ' box-shadow: inset 0 1px 0 rgba(255,255,255,0.32);',
 '}',
 '#boss-hud .bar-track {',
 ' height: 10px !important; border: 1px solid rgba(212,175,55,0.36); background: rgba(6,5,12,0.85) !important;',
 ' position: relative;',
 '}',

 /* 6. Stage 3B Skills Tome Dual-Bar Switcher & Visual 5-Slot Loadout Strip */
 '.v100-sk-bar-tabs {',
 ' display: flex; gap: 6px; width: 100%; margin-bottom: 6px; flex-wrap: wrap;',
 '}',
 '.v100-sk-bar-tab {',
 ' flex: 1; min-width: 155px; padding: 7px 10px !important; font-size: 11px !important;',
 ' display: flex; align-items: center; justify-content: space-between; border-radius: 9px !important;',
 '}',
 '.v100-sk-5slot-grid {',
 ' display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; width: 100%;',
 '}',
 '@media (max-width: 600px) {',
 ' .v100-sk-5slot-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
 '}',
 '.v100-sk-slot-card {',
 ' background: rgba(13, 12, 26, 0.92); border: 1px solid rgba(212,175,55,0.42); border-radius: 8px;',
 ' padding: 5px 6px; display: flex; flex-direction: column; gap: 2px; min-width: 0;',
 '}',
 '.v100-sk-slot-card.ult { border-color: #c084fc; background: rgba(38, 14, 78, 0.72); }',
 '.v100-sk-sec-banner {',
 ' grid-column: 1 / -1; padding: 5px 9px; border-radius: 7px; font-size: 10.5px; font-weight: 900;',
 ' letter-spacing: 0.5px; background: linear-gradient(90deg, rgba(120,53,15,0.45), rgba(15,23,42,0.85));',
 ' border-left: 3.5px solid #facc15; color: #fef08a; margin-top: 2px;',
 '}',
 '.v100-upg-badge {',
 ' display: inline-flex; align-items: center; gap: 2px; padding: 1px 5px; border-radius: 5px;',
 ' background: rgba(6, 95, 70, 0.90); border: 1px solid #4ade80; color: #bbf7d0;',
 ' font-size: 8.8px; font-weight: 900; margin-left: 5px; white-space: nowrap;',
 '}',
 '#v100-gd-wallet-bar {',
 ' display: flex; justify-content: space-between; align-items: center; gap: 6px; flex-wrap: wrap;',
 ' padding: 6px 9px; border-radius: 9px; background: linear-gradient(90deg, rgba(66,32,6,0.48), rgba(15,23,42,0.92));',
 ' border: 1px solid rgba(250,204,21,0.52); font-size: 10.5px; font-weight: 800;',
 '}',

 /* 7. Painted Gear Item Thumbnails */
 '.v100-item-thumb {',
 ' width: 34px; height: 34px; border-radius: 6px; flex-shrink: 0;',
 ' border: 1px solid rgba(250,204,21,0.5); box-shadow: 0 2px 6px rgba(0,0,0,0.65);',
 ' object-fit: cover; margin-right: 7px;',
 '}'
 ].join('\n');
 document.head.appendChild(st);
 }

 function syncCleanPartyAndGearThumbnails() {
 var w = resolveActiveWorld();
 var ss = resolveActiveSaveStore();
 if (!w || !ss) return;

 var hero = w.getLocalHero ? w.getLocalHero() : null;
 var cid = (ss.profile && ss.profile.activeClassId) || (hero && hero.classId) || 'ironclad_vanguard';

 /* 5A. STEP 9B FIX: Zero-Flicker Persistent In-Place DOM Party Cards (Never Rebuilds innerHTML on HP Tick!) */
 var wrap = document.getElementById('party-frames-wrap');
 if (wrap && Array.isArray(w.party)) {
  var legacyPartyFrames = document.getElementById('party-frames');
  if (legacyPartyFrames && legacyPartyFrames.style.display !== 'none') legacyPartyFrames.style.display = 'none';
  var cleanList = document.getElementById('v100-clean-party-list');
  if (!cleanList) {
   cleanList = document.createElement('div');
   cleanList.id = 'v100-clean-party-list';
   wrap.insertBefore(cleanList, wrap.firstChild);
  }
  var stSettings = (ss.profile && ss.profile.settings) || {};
  var localHpMode = stSettings.vf6HpReadoutMode || 'BOTH';
  var tmHpMode = stSettings.vf6TeammateHpMode || 'BOTH';
  var fmtPartyHp = function (cHp, mHp, modeStr) {
   var cV = Math.max(0, Math.round(Number(cHp) || 0));
   var mV = Math.max(1, Math.round(Number(mHp) || 1));
   var pV = Math.max(0, Math.min(100, Math.round((cV / mV) * 100)));
   if (modeStr === 'NONE') return '';
   if (modeStr === 'NUM_ONLY') return cV.toLocaleString();
   if (modeStr === 'PCT_ONLY') return pV + '%';
   return cV.toLocaleString() + ' (' + pV + '%)';
  };

  /* Mount or trim card elements ONLY when party roster IDs change */
  var rosterSig = w.party.map(function (pm) { return pm ? (pm.id + ':' + pm.classId) : ''; }).join('|');
  if (p1State.partyRosterSig !== rosterSig || cleanList.children.length !== w.party.length) {
   p1State.partyRosterSig = rosterSig;
   cleanList.innerHTML = '';
   w.party.forEach(function (m) {
    if (!m) return;
    var rm = ROLE_BADGE_META[m.classId] || ROLE_BADGE_META.ironclad_vanguard;
    var card = document.createElement('div');
    card.className = 'v100-party-card';
    card.setAttribute('data-v100pid', m.id);
    card.style.borderLeft = '3.5px solid ' + rm.color;
    card.innerHTML =
     '<div class="v100-party-grid" style="grid-template-columns:15px minmax(0,1fr) auto;">' +
      '<span class="vp-ico" style="display:inline-flex;align-items:center;justify-content:center;">' + rm.svg + '</span>' +
      '<strong class="vp-nm" style="font-size:10px;color:#f8fafc;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></strong>' +
      '<span class="vp-hp" style="font-size:9.2px;font-weight:900;text-align:right;color:#fde68a;"></span>' +
     '</div>' +
     '<div class="bar-track" style="height:4px;margin-top:2px;">' +
      '<div class="bar-fill vp-fill" style="width:100%;background:' + rm.grad + ';"></div>' +
     '</div>';
    card.addEventListener('click', function () {
     var wLive = resolveActiveWorld();
     if (!wLive) return;
     wLive.selectedUnitId = m.id;
     var hLive = wLive.getLocalHero ? wLive.getLocalHero() : null;
     var ssLive = resolveActiveSaveStore();
     var cLive = (ssLive && ssLive.profile && ssLive.profile.activeClassId) || (hLive && hLive.classId);
     if (cLive === 'sanctum_cleric' && hLive && typeof wLive.performPrimaryAction === 'function') {
      wLive.performPrimaryAction(hLive, false);
     }
    });
    cleanList.appendChild(card);
   });
  }

  /* Update text & bar widths strictly in-place when changed! */
  for (var pi = 0; pi < w.party.length; pi++) {
   var mCur = w.party[pi];
   var cardEl = cleanList.children[pi];
   if (!mCur || !cardEl) continue;
   var rmCur = ROLE_BADGE_META[mCur.classId] || ROLE_BADGE_META.ironclad_vanguard;
   var pctCur = Math.max(0, Math.min(100, Math.round((mCur.hp / Math.max(1, mCur.maxHp)) * 100)));
   var isCrit = pctCur <= 35;
   var isSel = (w.selectedUnitId === mCur.id);
   cardEl.classList.toggle('selected', isSel);

   var nmNode = cardEl.querySelector('.vp-nm');
   if (nmNode) {
    var wantNm = String(mCur.name || 'Hero');
    if (cardEl.dataset.lastNm !== wantNm) {
     cardEl.dataset.lastNm = wantNm;
     nmNode.innerHTML = esc(wantNm) + '<span class="v100-role-check" title="Holy Trinity Role Verified"> &#10003;</span>';
    }
   }
   var hpNode = cardEl.querySelector('.vp-hp');
   if (hpNode) {
    var wantHpTxt = fmtPartyHp(mCur.hp, mCur.maxHp, mCur.isLocal ? localHpMode : tmHpMode);
    if (hpNode.textContent !== wantHpTxt) hpNode.textContent = wantHpTxt;
    var wantCol = isCrit ? '#fca5a5' : '#fde68a';
    if (cardEl.dataset.lastHpCol !== wantCol) {
     cardEl.dataset.lastHpCol = wantCol;
     hpNode.style.color = wantCol;
    }
   }
   var fillNode = cardEl.querySelector('.vp-fill');
   if (fillNode) {
    var wantW = pctCur + '%';
    if (cardEl.dataset.lastW !== wantW) {
     cardEl.dataset.lastW = wantW;
     fillNode.style.width = wantW;
    }
    var wantBg = isCrit ? '#ef4444' : rmCur.grad;
    if (cardEl.dataset.lastBg !== wantBg) {
     cardEl.dataset.lastBg = wantBg;
     fillNode.style.background = wantBg;
    }
   }
  }
 }

 /* 5B. Ensure no stale Phase 1 backgroundImage masks v086's 96+ unique custom SVG medallions */
 var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
 for (var bi = 0; bi < btns.length; bi++) {
 if (btns[bi].dataset.v100PaintKey) {
 delete btns[bi].dataset.v100PaintKey;
 btns[bi].style.backgroundImage = '';
 }
 }

 applyCustomCompanionNamesToParty(w, ss);
 upgradeGothicBossTargetHud();
 syncGearDrawerGoldWalletAndUpgradeBadges();
 ensureCustomSquadNamingBarOnStartMenu();

 /* 5C. Paint Gear Item Thumbnails inside Gear & Vault Drawer */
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

 /* 5D. Priority-Filtered, Non-Overlapping Overhead Enemy Health Plates */
 function updateEnemyReadabilityRingsAndPlates(THREE, scene, camera, clockSec) {
 var w = resolveActiveWorld();
 if (!THREE || !scene || !camera) return;

 if (!p1State.enemyPlateRoot && typeof document !== 'undefined' && document.body) {
 var rootDiv = document.createElement('div');
 rootDiv.id = 'v100-enemy-plates-root';
 document.body.appendChild(rootDiv);
 p1State.enemyPlateRoot = rootDiv;

 for (var pi = 0; pi < 6; pi++) {
 (function () {
 var pl = document.createElement('div');
 pl.className = 'v100-enemy-plate';
 pl.innerHTML = '<div class="v100-en-hdr"><span class="en-nm"></span><span class="en-pct" style="color:#fde047;"></span></div>' +
 '<div class="v100-en-bar"><div class="v100-en-fill" style="width:100%;"></div></div>';
 pl.addEventListener('click', function () {
 var curW = resolveActiveWorld();
 if (curW && pl.dataset.eid) {
 curW.selectedUnitId = pl.dataset.eid;
 p1State.stickyTargetId = pl.dataset.eid;
 p1State.stickyTargetUntilMs = Date.now() + 2600;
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
 p1State.enemyRingPool = [];
 var sharedRingGeo = new THREE.RingGeometry(0.85, 1.0, 28);
 for (var rpi = 0; rpi < 16; rpi++) {
  var rMesh = new THREE.Mesh(
   sharedRingGeo,
   new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false })
  );
  rMesh.rotation.x = -Math.PI / 2;
  rMesh.visible = false;
  p1State.enemyRingsGrp.add(rMesh);
  p1State.enemyRingPool.push(rMesh);
 }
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
 var usedRings = 0;
 var plateCandidates = [];
 var proj = new THREE.Vector3();

 for (var i = 0; i < w.enemies.length; i++) {
 var en = w.enemies[i];
 if (!en || en.hp <= 0) continue;
 var ex = en._renderX !== undefined ? en._renderX : (en.x || 0);
 var ez = en._renderZ !== undefined ? en._renderZ : (en.z || 0);
 var dHero = lh ? Math.hypot(ex - (lh.x || 0), ez - (lh.z || 0)) : 0;
 var isTargeted = (w.selectedUnitId === en.id || w.hardLockedEnemyId === en.id);

 /* BUG-SIM-01 FIX: Fixed 16-mesh threat ring recycler (zero long-session geometry allocations!) */
 if (dHero <= (isTargeted || en.isBoss ? 28.0 : 22.0)) {
 var gy = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, ex, ez) : 0;
 if (usedRings < p1State.enemyRingPool.length) {
  var ring = p1State.enemyRingPool[usedRings++];
  var rRad = en.isBoss ? 1.32 : 0.72;
  ring.position.set(ex, gy + 0.05, ez);
  var pulse = (1.0 + Math.sin(clockSec * 3.8 + i) * 0.045) * rRad;
  ring.scale.set(pulse, pulse, 1);
  ring.material.color.setHex(isTargeted ? 0xfacc15 : 0xef4444);
  ring.material.opacity = isTargeted ? 0.82 : 0.46;
  ring.visible = true;
 }

 /* Only show overhead HP bar for: Active Target (<=28m), Boss (<=22m), Damaged enemy (<=18m), or Engaged combat enemy (<=14.5m) */
 var isDamaged = (en.maxHp > 0 && en.hp < en.maxHp * 0.995);
 var showPlate = (isTargeted && dHero <= 28.0) ||
 (en.isBoss && dHero <= 22.0) ||
 (isDamaged && dHero <= 18.0) ||
 (w.inCombat && dHero <= 14.5);
 if (showPlate) {
 var prio = (isTargeted ? 1000 : 0) + (en.isBoss ? 500 : 0) + (isDamaged ? 200 : 0) - dHero;
 plateCandidates.push({ en: en, ex: ex, ez: ez, gy: gy, dHero: dHero, isTargeted: isTargeted, prio: prio });
 }
 }
 }

 /* STEP 8A FIX: Persistent Enemy->Plate Slot Binding + Smoothed Screen-Space Y Separation
  * Eliminates rapid enemy name swapping and vertical plate jitter in multi-mob packs! */
 if (Object.keys(p1State.plateSmoothYByEid).length > 160) {
  p1State.plateSmoothYByEid = {};
 }
 plateCandidates.sort(function (a, b) { return b.prio - a.prio; });
 var topShown = [];
 var placedCoords = [];

 /* Build quick O(1) rendered 3D enemy mesh lookup so plates lock 1:1 to rendered mesh matrices (zero sub-tick vibration!) */
 var renderedMeshByEid = {};
 if (scene && Array.isArray(scene.children)) {
  for (var sci = 0; sci < scene.children.length; sci++) {
   var sTop = scene.children[sci];
   var sKids = (sTop && sTop.children) || [];
   for (var skj = 0; skj < sKids.length; skj++) {
    var sCh = sKids[skj];
    var udE = sCh && sCh.userData;
    var eidKey = udE && (udE.entityId || udE.enemyId || udE.unitId);
    if (eidKey && sCh.visible) renderedMeshByEid[eidKey] = sCh;
   }
  }
 }
 if (!p1State.plateSmoothXByEid || Object.keys(p1State.plateSmoothXByEid).length > 160) {
  p1State.plateSmoothXByEid = {};
 }

 for (var ci = 0; ci < plateCandidates.length && topShown.length < 4; ci++) {
  var c = plateCandidates[ci];
  var eObj = c.en;
  var rMesh = renderedMeshByEid[eObj.id];
  var worldEx = rMesh ? rMesh.position.x : c.ex;
  var worldEz = rMesh ? rMesh.position.z : c.ez;
  var worldGy = (rMesh && Math.abs(rMesh.position.y) > 0.001) ? rMesh.position.y : c.gy;
  var sFactor = Math.max(0.8, Math.min(1.55, Number(eObj.scale) || 1.0));
  var headH = worldGy + (eObj.isBoss ? 2.35 : 1.98) * sFactor;
  proj.set(worldEx, headH, worldEz).project(camera);
  if (proj.z < -1.0 || proj.z > 1.0) continue;

  var rawSx = (proj.x * 0.5 + 0.5) * window.innerWidth;
  var rawSy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
  if (rawSx < -60 || rawSx > window.innerWidth + 60 || rawSy < 16 || rawSy > window.innerHeight - 16) continue;

  var prevSmX = p1State.plateSmoothXByEid[eObj.id];
  var sx = (prevSmX !== undefined && Math.abs(rawSx - prevSmX) < 110)
   ? (Math.abs(rawSx - prevSmX) < 1.6 ? prevSmX : (prevSmX + (rawSx - prevSmX) * 0.34))
   : rawSx;
  p1State.plateSmoothXByEid[eObj.id] = sx;

  /* Stack overlapping plates cleanly upward by 27px instead of flickering display:none on/off! */
  var targetSy = rawSy;
  for (var pk = 0; pk < placedCoords.length; pk++) {
   if (Math.abs(sx - placedCoords[pk].x) < 104 && Math.abs(targetSy - placedCoords[pk].y) < 26) {
    targetSy = placedCoords[pk].y - 27;
   }
  }
  targetSy = Math.max(18, targetSy);
  var prevSmY = p1State.plateSmoothYByEid[eObj.id];
  var sy = (prevSmY !== undefined && Math.abs(targetSy - prevSmY) < 90)
   ? (Math.abs(targetSy - prevSmY) < 1.6 ? prevSmY : (prevSmY + (targetSy - prevSmY) * 0.30))
   : targetSy;
  p1State.plateSmoothYByEid[eObj.id] = sy;
  placedCoords.push({ x: sx, y: sy });
  topShown.push({ c: c, eObj: eObj, sx: sx, sy: sy });
 }

 /* Match existing DOM plate slots by enemy.id first so text nodes never swap across DOM elements */
 var pool = p1State.enemyPlatePool;
 var claimedSlot = {};
 var assignedSlotForIdx = {};

 for (var ti = 0; ti < topShown.length; ti++) {
  var wantEid = topShown[ti].eObj.id;
  for (var psi = 0; psi < pool.length; psi++) {
   if (!claimedSlot[psi] && pool[psi].dataset.eid === wantEid) {
    claimedSlot[psi] = true;
    assignedSlotForIdx[ti] = psi;
    break;
   }
  }
 }
 for (var ti2 = 0; ti2 < topShown.length; ti2++) {
  if (assignedSlotForIdx[ti2] !== undefined) continue;
  for (var psi2 = 0; psi2 < pool.length; psi2++) {
   if (!claimedSlot[psi2]) {
    claimedSlot[psi2] = true;
    assignedSlotForIdx[ti2] = psi2;
    break;
   }
  }
 }

 for (var ti3 = 0; ti3 < topShown.length; ti3++) {
  var slotIdx = assignedSlotForIdx[ti3];
  if (slotIdx === undefined) continue;
  var item = topShown[ti3];
  var eRender = item.eObj;
  var cMeta = item.c;
  var distScale = cMeta.isTargeted ? 1.0 : Math.max(0.84, Math.min(0.96, 1.04 - cMeta.dHero * 0.01));
  var plEl = pool[slotIdx];
  plEl.dataset.eid = eRender.id;
  plEl.classList.toggle('boss', !!eRender.isBoss);
  plEl.classList.toggle('targeted', !!cMeta.isTargeted);
  plEl.style.display = 'block';
  var qx = Math.round(item.sx), qy = Math.round(item.sy), qsc = distScale.toFixed(2);
  var prevQx = Number(plEl.dataset.qx || -9999), prevQy = Number(plEl.dataset.qy || -9999);
  if (Math.hypot(qx - prevQx, qy - prevQy) >= 1.8 || plEl.dataset.qsc !== qsc) {
   plEl.dataset.qx = String(qx);
   plEl.dataset.qy = String(qy);
   plEl.dataset.qsc = qsc;
   plEl.style.transform = 'translate3d(' + qx + 'px,' + qy + 'px,0) translate(-50%,-100%) scale(' + qsc + ')';
  }
  var pct = Math.max(0, Math.min(100, Math.round((eRender.hp / Math.max(1, eRender.maxHp)) * 100)));
  var nmSpan = plEl.querySelector('.en-nm');
  var pcSpan = plEl.querySelector('.en-pct');
  var flDiv = plEl.querySelector('.v100-en-fill');
  var cleanNm = String(eRender.name || 'Hostile');
  if (nmSpan.textContent !== cleanNm) nmSpan.textContent = cleanNm;
  var ssPlate = resolveActiveSaveStore();
  var enHpMode = (ssPlate && ssPlate.profile && ssPlate.profile.settings && ssPlate.profile.settings.vf6HpReadoutMode) || 'BOTH';
  var cHpE = Math.max(0, Math.round(Number(eRender.hp) || 0));
  var pctStr = pct + '%';
  var dispHpStr = enHpMode === 'NONE' ? '' : (enHpMode === 'NUM_ONLY' ? cHpE.toLocaleString() : (enHpMode === 'PCT_ONLY' ? pctStr : (cHpE.toLocaleString() + ' (' + pctStr + ')')));
  if (pcSpan.textContent !== dispHpStr) pcSpan.textContent = dispHpStr;
  if (flDiv.style.width !== pctStr) flDiv.style.width = pctStr;
 }

 for (var ri = usedRings; ri < p1State.enemyRingPool.length; ri++) {
  p1State.enemyRingPool[ri].visible = false;
 }
 for (var u = 0; u < pool.length; u++) {
  if (!claimedSlot[u]) pool[u].style.display = 'none';
 }
 }

 /* ==========================================================================
 * 6. QUICK BRIGHTNESS & STICK-FLIP CONTROLS + RENDER LOOP INTEGRATION
 * ========================================================================== */
 function mountQuickBrightnessAndStickControls() {
 if (typeof document === 'undefined') return;
 var drawer = document.getElementById('hud-menu-drawer');
 if (drawer && !document.getElementById('v100-quick-bright-row')) {
 var row = document.createElement('div');
 row.id = 'v100-quick-bright-row';
 row.style.cssText = 'display:flex;gap:5px;margin-top:2px;flex-wrap:wrap;';
 row.innerHTML =
 '<button type="button" id="v100-bright-cycle-btn" class="btn primary" style="flex:1;font-size:10px;padding:5px 6px;">Light: Balanced (1.08)</button>' +
 '<button type="button" id="v100-stick-flip-btn" class="btn" style="font-size:10px;padding:5px 6px;">Flip Stick: OFF</button>';
 drawer.appendChild(row);

 document.getElementById('v100-bright-cycle-btn').addEventListener('click', function (bEv) {
 var order = ['DAYLIGHT', 'ULTRA_BRIGHT', 'CINEMATIC'];
 var labels = {
 DAYLIGHT: 'Light: Balanced (1.08)',
 ULTRA_BRIGHT: 'Light: Bright (1.24)',
 CINEMATIC: 'Light: Dark Dusk (0.96)'
 };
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

 /* Pause legacy v085_3d & v086_core auto-spin loops so ONLY our unified turntable controller drives yaw */
 if (root.LFGPatchV085_3D && root.LFGPatchV085_3D.state) {
 root.LFGPatchV085_3D.state.turntableAutoSpinPausedUntil = Date.now() + 120000;
 root.LFGPatchV085_3D.state.turntableAngleOffset = 0;
 }
 if (root.LFGPatchV086_Core && root.LFGPatchV086_Core.state) {
 root.LFGPatchV086_Core.state.turntableIdleUntilMs = Date.now() + 120000;
 if (p1State.ttDragging) root.LFGPatchV086_Core.state.turntableVelYaw = 0;
 }

 var menuOpen = isStartMenuOpen();
 if (menuOpen) {
 wireTurntableSpinButtonsIfPresent();
 if (!p1State.ttDragging) {
 if (Math.abs(p1State.ttVelYaw) > 0.015) {
 applyTurntableYawDelta(p1State.ttVelYaw * dt);
 p1State.ttVelYaw *= Math.exp(-4.2 * dt);
 } else {
 p1State.ttVelYaw = 0;
 if (Date.now() > p1State.ttIdleUntil) {
 applyTurntableYawDelta(0.28 * dt);
 }
 }
 }
 } else if (p1State.wasStartMenuOpen) {
 /* Just transitioned from Start Menu into Live World -> group your 3 AI teammates beside you! */
 var activeW = resolveActiveWorld();
 ensurePartyGroupedNearHero(activeW);
 alignCameraNorthOnOutskirtsSpawnIfNeeded(activeW, false);
 }
 p1State.wasStartMenuOpen = menuOpen;

 requestAnimationFrame(stepTurntableCoastLoop);
 }

 function hookWorldRenderLoop() {
 var WorldMod = root.LFGWorld;
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (GWM && GWM.prototype && !GWM.prototype.__v100MasterRenderHooked) {
  GWM.prototype.__v100MasterRenderHooked = true;

  /* BUG-VF4-08 FIX: Undo previous frame's terrain camera Y lift at the top of syncAndRender
   * (inside updateAtmosphere) BEFORE RenderCoordinator3D runs camera.position.lerp & lookAt(1.32)! */
  if (typeof GWM.prototype.updateAtmosphere === 'function' && !GWM.prototype.__v100AtmosCamLiftGuarded) {
   GWM.prototype.__v100AtmosCamLiftGuarded = true;
   var prevUpdateAtmos = GWM.prototype.updateAtmosphere;
   GWM.prototype.updateAtmosphere = function (clockTime, dt) {
    if (this === p1State.worldMgr && p1State.camera && p1State.camera.position && p1State.appliedCamLiftY !== 0) {
     if (!isStartMenuOpen()) {
      p1State.camera.position.y -= p1State.appliedCamLiftY;
     }
     p1State.appliedCamLiftY = 0;
    }
    return prevUpdateAtmos.apply(this, arguments);
   };
  }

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

   var menuOpen = isStartMenuOpen();

   /* Apply unclamped 360-deg Quaternion Turntable yaw directly to preview mesh & localHero right before WebGL render! */
   if (menuOpen && scene) {
    var pm = findLocalPreviewMeshInScene(scene);
    if (pm) {
     var curCls = pm.userData && pm.userData.classId ? String(pm.userData.classId) : '';
     if (curCls && p1State.ttLastClassId && curCls !== p1State.ttLastClassId) {
      p1State.ttYaw = 0;
      p1State.ttVelYaw = 0;
     }
     if (curCls) p1State.ttLastClassId = curCls;
     if (!p1State.ttYawInitialized) {
      p1State.ttYaw = extractFullCircleYawFromMesh(pm);
      p1State.ttYawInitialized = true;
     }
     var wMenu = resolveActiveWorld();
     var hMenu = wMenu && wMenu.getLocalHero ? wMenu.getLocalHero() : null;
     if (hMenu) { hMenu.yaw = p1State.ttYaw; hMenu.prevYaw = p1State.ttYaw; }
     applyAuthoritativeTurntableQuaternion(pm, p1State.ttYaw);
    }
   }

   ensureBalancedEnvironmentAndLighting(this.THREE || root.THREE, this.renderer, scene);

   var preLiftCamY = (camera && camera.position) ? camera.position.y : 0;
   var out = prevRender.apply(this, arguments);

   /* Record exact terrain camera lift applied by lfg_world_open_v090.js so updateAtmosphere removes it before next lerp */
   var wCur = resolveActiveWorld();
   if (!menuOpen && wCur && wCur.zone === 'CAMP' && camera && camera.position) {
    var deltaLift = camera.position.y - preLiftCamY;
    p1State.appliedCamLiftY = Number.isFinite(deltaLift) ? deltaLift : 0;
   } else {
    p1State.appliedCamLiftY = 0;
   }

   /* Project enemy plates & terrain-ground ally rescue pills AFTER prevRender so camera is at final terrain height! */
   updateEnemyReadabilityRingsAndPlates(this.THREE || root.THREE, scene, camera, clockSec);
   reprojectAllyPillsToTerrainHeight(this.THREE || root.THREE, camera);

   /* Re-assert unclamped 360-deg quaternion yaw after prevRender + step Flank FCT & ESO Weave Arc */
   if (menuOpen && scene && p1State.ttYawInitialized) {
    var pmPost = findLocalPreviewMeshInScene(scene);
    if (pmPost) {
     applyAuthoritativeTurntableQuaternion(pmPost, p1State.ttYaw);
    }
   }
   stepFlankFanningFctAndWeaveArc(now);
   suppressDistantOverlandBossHud();
   applyCameraNearSphereGuardToNonLocalRigs(scene, camera);

   if (now - p1State.lastUiTickMs >= 80) {
    p1State.lastUiTickMs = now;
    syncCleanPartyAndGearThumbnails();
    installQuestDialogueBgmDucking();
   }
   return out;
  };
 }
}

 /* ==========================================================================
  * 7. BUG-VF4-03 DIRECT 3D NPC BODY TAP RAYCAST & BUG-VF4-05 QUEST BGM DUCKING
  * ========================================================================== */
 function isQuestOrTutorialDialogueOpen() {
  if (typeof document === 'undefined') return false;
  var qm = document.getElementById('v090-quest-modal');
  if (qm && qm.classList.contains('active')) return true;
  var tp = document.getElementById('tutorial-popup-card');
  if (tp && tp.classList.contains('active')) return true;
  var to = document.getElementById('tutorial-optin-modal');
  if (to && to.classList.contains('active')) return true;
  return false;
 }

 function installQuestDialogueBgmDucking() {
  var aud = root.LFGAudio;
  if (!aud) return;
  if (!aud.__v100QuestDuckHooked && typeof aud.syncFromGameState === 'function') {
   aud.__v100QuestDuckHooked = true;
   var origSync = aud.syncFromGameState.bind(aud);
   aud.syncFromGameState = function (state) {
    if (state && typeof state === 'object') {
     state.dialogueOpen = Boolean(state.dialogueOpen || isQuestOrTutorialDialogueOpen());
    }
    return origSync(state);
   };
  }
  if (typeof aud.setDialogueDucking === 'function') {
   aud.setDialogueDucking(isQuestOrTutorialDialogueOpen());
  }
 }

 function tryRaycast3dNpcTap(clientX, clientY) {
  var T = root.THREE;
  var QN = root.LFGQuestsNpcs;
  var w = resolveActiveWorld();
  var cam = p1State.camera;
  var sc = p1State.scene;
  if (!T || !QN || typeof QN.openNpcDialogueModal !== 'function') return false;
  if (!w || w.zone !== 'CAMP' || isStartMenuOpen() || !cam || !sc) return false;
  var qm = typeof document !== 'undefined' ? document.getElementById('v090-quest-modal') : null;
  if (qm && qm.classList.contains('active')) return false;

  var liveNpcs = (QN.state && Array.isArray(QN.state.liveNpcs)) ? QN.state.liveNpcs : [];
  var npcGroup = (QN.state && QN.state.npcGroup) || (sc.getObjectByName && sc.getObjectByName('LFG_V090_RegionNpcsGroup'));
  if (!npcGroup && liveNpcs.length === 0) return false;

  var vw = Math.max(1, root.innerWidth || 1);
  var vh = Math.max(1, root.innerHeight || 1);
  var ndc = new T.Vector2((clientX / vw) * 2 - 1, -(clientY / vh) * 2 + 1);
  var raycaster = new T.Raycaster();
  raycaster.setFromCamera(ndc, cam);

  var lh = w.getLocalHero ? w.getLocalHero() : null;
  var maxTapDistFromHero = 28.0;
  var hitNpcDef = null;

  /* Pass 1: Direct Three.js Raycast against NPC Hit Capsules, Quest Pins & Meshes */
  if (npcGroup) {
   var hits = raycaster.intersectObject(npcGroup, true);
   for (var hi = 0; hi < hits.length; hi++) {
    var obj = hits[hi].object;
    var foundId = '';
    var cur = obj;
    while (cur && cur !== sc) {
     if (cur.userData && cur.userData.npcId) {
      foundId = cur.userData.npcId;
      break;
     }
     for (var li = 0; li < liveNpcs.length; li++) {
      if (liveNpcs[li] && liveNpcs[li].mesh === cur && liveNpcs[li].def) {
       foundId = liveNpcs[li].def.npcId;
       break;
      }
     }
     if (foundId) break;
     cur = cur.parent;
    }
    if (foundId) {
     var matched = liveNpcs.find(function (n) { return n && n.def && n.def.npcId === foundId; });
     if (matched && matched.def) {
      var dHero = lh ? Math.hypot((matched.entity.x || 0) - (lh.x || 0), (matched.entity.z || 0) - (lh.z || 0)) : 0;
      if (dHero <= maxTapDistFromHero) {
       hitNpcDef = matched.def;
       break;
      }
     }
    }
   }
  }

  /* Pass 2: Analytical Ray-to-Capsule Fallback (catches animated SkinnedMesh silhouette taps) */
  if (!hitNpcDef && liveNpcs.length > 0 && raycaster.ray) {
   var bestRayT = Infinity;
   var rOrig = raycaster.ray.origin;
   var rDir = raycaster.ray.direction;
   for (var ni = 0; ni < liveNpcs.length; ni++) {
    var n = liveNpcs[ni];
    if (!n || !n.def || !n.mesh || !n.mesh.visible) continue;
    var nx = n.mesh.position.x;
    var ny = n.mesh.position.y;
    var nz = n.mesh.position.z;
    var dh = lh ? Math.hypot(nx - (lh.x || 0), nz - (lh.z || 0)) : 0;
    if (dh > maxTapDistFromHero) continue;

    var cx = nx - rOrig.x;
    var cy = (ny + 1.05) - rOrig.y;
    var cz = nz - rOrig.z;
    var tProj = cx * rDir.x + cy * rDir.y + cz * rDir.z;
    if (tProj <= 0.2) continue;
    var px = rOrig.x + rDir.x * tProj;
    var py = rOrig.y + rDir.y * tProj;
    var pz = rOrig.z + rDir.z * tProj;
    var horizErr = Math.hypot(px - nx, pz - nz);
    if (horizErr <= 0.88 && py >= (ny - 0.15) && py <= (ny + 2.55) && tProj < bestRayT) {
     bestRayT = tProj;
     hitNpcDef = n.def;
    }
   }
  }

  if (hitNpcDef) {
   QN.openNpcDialogueModal(hitNpcDef);
   installQuestDialogueBgmDucking();
   return true;
  }
  return false;
 }

 function installDirect3dNpcTapRaycaster() {
  if (typeof document === 'undefined' || root.__v100NpcTapRaycasterBound) return;
  var panEl = document.getElementById('camera-pan-zone') || document.getElementById('webgl-canvas');
  if (!panEl) return;
  root.__v100NpcTapRaycasterBound = true;

  var tapDown = null;
  panEl.addEventListener('pointerdown', function (e) {
   if (e.button !== undefined && e.button !== 0) return;
   tapDown = { id: e.pointerId, x: e.clientX, y: e.clientY, t: Date.now() };
  }, true);

  panEl.addEventListener('pointerup', function (e) {
   if (!tapDown) return;
   if (tapDown.id !== undefined && e.pointerId !== undefined && tapDown.id !== e.pointerId) return;
   var moved = Math.hypot(e.clientX - tapDown.x, e.clientY - tapDown.y);
   var elapsed = Date.now() - tapDown.t;
   tapDown = null;
   if (moved <= 13 && elapsed <= 450) {
    if (tryRaycast3dNpcTap(e.clientX, e.clientY)) {
     e.stopImmediatePropagation();
     e.preventDefault();
    }
   }
  }, true);
 }

 
 /* ==========================================================================
  * 8. BUG-VF4-06..10 UNIFIED CONTEXT PILL, QUEST/BAR GUARD, NORTH CAM & FCT Y
  * ========================================================================== */
 function shortestAngleStep(fromRad, toRad, t) {
  var diff = ((toRad - fromRad + Math.PI) % (Math.PI * 2));
  if (diff < 0) diff += Math.PI * 2;
  diff -= Math.PI;
  return fromRad + diff * Math.min(1.0, Math.max(0.0, t));
 }

 function getHeroOverlandLockRange(lh) {
  var wId = (lh && lh.weaponId) ? String(lh.weaponId) : '';
  var isRanged = (wId.indexOf('staff') >= 0 || wId.indexOf('rod') >= 0 || wId.indexOf('bow') >= 0);
  return isRanged ? 22.5 : 18.0;
 }

 function pickBestEnemyInDetectionCone(w, lh, maxRange) {
  if (!w || !lh || !Array.isArray(w.enemies)) return null;
  var nowMs = Date.now();
  /* 1. Hard-Lock always wins unconditionally while alive & within extended leash */
  if (w.hardLockedEnemyId) {
   for (var hi = 0; hi < w.enemies.length; hi++) {
    var hen = w.enemies[hi];
    if (hen && hen.id === w.hardLockedEnemyId && hen.hp > 0) {
     if (Math.hypot((hen.x || 0) - (lh.x || 0), (hen.z || 0) - (lh.z || 0)) <= maxRange + 8.0) {
      return hen;
     }
    }
   }
  }

  var cam = p1State.camera;
  var fx = Math.sin(lh.yaw || 0), fz = Math.cos(lh.yaw || 0);
  if (cam && cam.matrixWorld && cam.matrixWorld.elements) {
   var me = cam.matrixWorld.elements;
   var cfx = -me[8], cfz = -me[10];
   var cLen = Math.hypot(cfx, cfz);
   if (cLen > 0.001) { fx = cfx / cLen; fz = cfz / cLen; }
  }

  /* 2. STEP 8A FIX: 1.8s Sticky Target Hysteresis!
   *    If we already have a live sticky/selected target inside range and within a generous
   *    ~58-deg camera cone (dot >= 0.52) or close 4.5m melee brawl, keep it locked during
   *    the 1.8s sticky window so target names NEVER flicker back-and-forth! */
  var curStickId = p1State.stickyTargetId || w.selectedUnitId || null;
  if (curStickId && nowMs < p1State.stickyTargetUntilMs) {
   for (var si = 0; si < w.enemies.length; si++) {
    var sen = w.enemies[si];
    if (sen && sen.id === curStickId && sen.hp > 0) {
     var sdx = (sen.x || 0) - (lh.x || 0);
     var sdz = (sen.z || 0) - (lh.z || 0);
     var sDist = Math.hypot(sdx, sdz);
     var sLim = (sen.maxHp > 0 && sen.hp < sen.maxHp * 0.995) ? Math.max(maxRange, 25.0) : maxRange;
     var sDot = sDist > 0.05 ? ((sdx / sDist) * fx + (sdz / sDist) * fz) : 1.0;
     if (sDist <= sLim && (sDot >= 0.48 || sDist <= 4.6)) {
      return sen;
     }
     break;
    }
   }
  }

  var best = null;
  var bestScore = -1e9;
  for (var i = 0; i < w.enemies.length; i++) {
   var en = w.enemies[i];
   if (!en || en.hp <= 0) continue;
   var dx = (en.x || 0) - (lh.x || 0);
   var dz = (en.z || 0) - (lh.z || 0);
   var dist = Math.hypot(dx, dz);
   var lim = (en.maxHp > 0 && en.hp < en.maxHp * 0.995) ? Math.max(maxRange, 25.0) : maxRange;
   if (dist > lim) continue;
   var dot = dist > 0.05 ? ((dx / dist) * fx + (dz / dist) * fz) : 1.0;
   if (dot < -0.25 && dist > 5.5) continue;
   /* Strong +7.2 retention bonus for currently selected target prevents borderline oscillations */
   var retainBonus = (curStickId && en.id === curStickId) ? 7.2 : 0.0;
   var damagedBonus = (en.maxHp > 0 && en.hp < en.maxHp * 0.995) ? 2.2 : 0.0;
   var score = dot * 12.0 - dist * 0.65 + (en.isBoss ? 3.5 : 0) + retainBonus + damagedBonus;
   if (score > bestScore) {
    bestScore = score;
    best = en;
   }
  }
  if (best && (!curStickId || best.id !== curStickId || nowMs >= p1State.stickyTargetUntilMs)) {
   p1State.stickyTargetId = best.id;
   p1State.stickyTargetUntilMs = nowMs + 1800;
  }
  return best;
 }

 function suppressDistantOverlandBossHud() {
  if (typeof document === 'undefined' || !document.body) return;
  var w = resolveActiveWorld();
  if (!w || w.zone !== 'CAMP') {
   document.body.classList.remove('v100-suppress-boss-hud');
   return;
  }
  var lh = w.getLocalHero ? w.getLocalHero() : null;
  if (!lh || !Array.isArray(w.enemies)) {
   document.body.classList.add('v100-suppress-boss-hud');
   return;
  }

  var shown = null;
  var tid = w.hardLockedEnemyId || w.selectedUnitId;
  if (tid) {
   for (var j = 0; j < w.enemies.length; j++) {
    if (w.enemies[j] && w.enemies[j].id === tid && w.enemies[j].hp > 0) { shown = w.enemies[j]; break; }
   }
  }
  if (!shown) {
   for (var i = 0; i < w.enemies.length; i++) {
    if (w.enemies[i] && w.enemies[i].isBoss && w.enemies[i].hp > 0) { shown = w.enemies[i]; break; }
   }
  }
  if (!shown) {
   document.body.classList.add('v100-suppress-boss-hud');
   var bh0 = document.getElementById('boss-hud');
   if (bh0) bh0.classList.remove('active');
   return;
  }
  var d = Math.hypot((shown.x || 0) - (lh.x || 0), (shown.z || 0) - (lh.z || 0));
  var damaged = (shown.maxHp > 0 && shown.hp < shown.maxHp * 0.995);
  var explicitlyTargeted = (w.hardLockedEnemyId === shown.id || w.selectedUnitId === shown.id);
  var engaged = !!(shown.__v090Aggroed || damaged || explicitlyTargeted);
  var shouldHide = (!engaged || d > (damaged ? 28.0 : 21.5));
  document.body.classList.toggle('v100-suppress-boss-hud', shouldHide);
  if (shouldHide) {
   var bh = document.getElementById('boss-hud');
   if (bh) bh.classList.remove('active');
  }
 }

 function installOverlandDetectionLockGuards() {
  var Eng = root.LFGEngine;
  var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
  if (!CWP || CWP.__v100DetectionConeInstalled) return;
  CWP.__v100DetectionConeInstalled = true;

  if (typeof CWP.setHardLockTarget === 'function') {
   var origHardLock = CWP.setHardLockTarget;
   CWP.setHardLockTarget = function (enemyId) {
    if (this.zone === 'CAMP' && Array.isArray(this.enemies)) {
     var lh = this.getLocalHero ? this.getLocalHero() : null;
     if (lh) {
      var maxR = getHeroOverlandLockRange(lh) + 2.5;
      var cand = null;
      for (var i = 0; i < this.enemies.length; i++) {
       if (this.enemies[i] && this.enemies[i].id === enemyId) { cand = this.enemies[i]; break; }
      }
      if (cand && Math.hypot((cand.x || 0) - (lh.x || 0), (cand.z || 0) - (lh.z || 0)) > maxR) {
       var near = pickBestEnemyInDetectionCone(this, lh, maxR);
       if (!near) return false;
       enemyId = near.id;
      }
     }
    }
    return origHardLock.call(this, enemyId);
   };
  }

  if (typeof CWP.performPrimaryAction === 'function') {
   var origPrimaryAct = CWP.performPrimaryAction;
   CWP.performPrimaryAction = function (hero, isAuto) {
    var lh = hero || (this.getLocalHero ? this.getLocalHero() : null);
    /* STEP 8A FIX: Prevent background isAuto melee closing/dashing tugs while player is actively steering!
     * Manual [ATK] presses always fire; background isAuto only swings if target is already within melee/staff reach,
     * and never overwrites lh.x / lh.z position when thumbstick/WASD is held (> 0.32). */
    var isSteering = !!(lh && lh.isLocal && (lh.__v100InputMoveMag || 0) > 0.32);
    var savedX = lh ? lh.x : 0, savedZ = lh ? lh.z : 0;
    var savedPrevX = lh ? lh.prevX : 0, savedPrevZ = lh ? lh.prevZ : 0;

    if (this.zone === 'CAMP' && lh && lh.isLocal && lh.classId !== 'sanctum_cleric' && Array.isArray(this.enemies)) {
     if (isAuto && !this.inCombat) {
      /* Never auto-pull peaceful roadside mobs just from walking past them! */
      return false;
     }
     var maxR = getHeroOverlandLockRange(lh);
     var curSel = null;
     for (var i = 0; i < this.enemies.length; i++) {
      var e = this.enemies[i];
      if (e && e.hp > 0 && (e.id === this.hardLockedEnemyId || e.id === this.selectedUnitId)) { curSel = e; break; }
     }
     if (curSel) {
      var dCur = Math.hypot((curSel.x || 0) - (lh.x || 0), (curSel.z || 0) - (lh.z || 0));
      var allowD = (curSel.maxHp > 0 && curSel.hp < curSel.maxHp * 0.995) ? 26.5 : maxR;
      if (dCur > allowD) {
       if (this.hardLockedEnemyId === curSel.id && typeof this.clearHardLock === 'function') this.clearHardLock();
       if (this.selectedUnitId === curSel.id) this.selectedUnitId = null;
       if (p1State.stickyTargetId === curSel.id) p1State.stickyTargetId = null;
       curSel = null;
      } else {
       /* Keep sticky lock alive while actively fighting current target */
       p1State.stickyTargetId = curSel.id;
       if (p1State.stickyTargetUntilMs < Date.now() + 900) {
        p1State.stickyTargetUntilMs = Date.now() + 1400;
       }
      }
     }
     if (!curSel) {
      var conePick = pickBestEnemyInDetectionCone(this, lh, maxR);
      if (conePick) {
       this.selectedUnitId = conePick.id;
       p1State.stickyTargetId = conePick.id;
       p1State.stickyTargetUntilMs = Date.now() + 1800;
       curSel = conePick;
      } else {
       var savedEnemies = this.enemies;
       this.enemies = savedEnemies.filter(function (en) {
        return en && en.hp > 0 && Math.hypot((en.x || 0) - (lh.x || 0), (en.z || 0) - (lh.z || 0)) <= maxR;
       });
       try {
        return origPrimaryAct.apply(this, arguments);
       } finally {
        this.enemies = savedEnemies;
        if (isSteering) { lh.x = savedX; lh.z = savedZ; lh.prevX = savedPrevX; lh.prevZ = savedPrevZ; }
       }
      }
     }
     /* STEP 10A FIX: Allow upper-body basic attacks smoothly WHILE circling/strafing within weapon reach!
      * Only skip background auto-swing when out of reach so the engine never lunges your feet while steering. */
     if (isAuto && isSteering && curSel) {
      var wId = String(lh.weaponId || '');
      var isRng = (wId.indexOf('staff') >= 0 || wId.indexOf('rod') >= 0 || wId.indexOf('bow') >= 0);
      var reach = isRng ? 18.2 : 4.25;
      if (Math.hypot((curSel.x || 0) - (lh.x || 0), (curSel.z || 0) - (lh.z || 0)) > reach) {
       return false;
      }
     }
    }

    /* Deliberate MMORPG swing tempo + Snapshot enemy HP to trigger 70ms player-hit emissive flash! */
    var preHpById = null;
    if (lh && lh.isLocal && lh.classId !== 'sanctum_cleric' && Array.isArray(this.enemies)) {
     preHpById = {};
     for (var phi = 0; phi < this.enemies.length; phi++) {
      var pen = this.enemies[phi];
      if (pen && pen.hp > 0) preHpById[pen.id] = pen.hp;
     }
    }

    var actOut = origPrimaryAct.apply(this, arguments);

    if (preHpById && Array.isArray(this.enemies)) {
     var nowHitMs = Date.now();
     for (var ahi = 0; ahi < this.enemies.length; ahi++) {
      var aen = this.enemies[ahi];
      if (!aen || preHpById[aen.id] === undefined) continue;
      var lost = preHpById[aen.id] - (aen.hp || 0);
      if (lost > 0) {
       aen.__v100PlayerHitFlashUntilMs = nowHitMs + 75;
       /* +35% bonus damage if target is currently in 4s EXPOSED Interrupt Window! */
       if ((aen.__v100ExposedTimer || 0) > 0 && aen.hp > 0) {
        var expBonus = Math.max(4, Math.round(lost * 0.35));
        aen.hp = Math.max(0, aen.hp - expBonus);
       }
      }
     }
    }
    /* Delicate combo pacing (~16% weightier swing interval so basic attacks feel deliberate, never frantic auto-blur) */
    if (actOut && lh && lh.isLocal && typeof lh.attackTimer === 'number' && lh.attackTimer > 0.15 && lh.attackTimer < 0.62) {
     lh.attackTimer = Math.min(0.72, lh.attackTimer * 1.16);
    }
    /* Keep player feet 100% under player thumbstick/WASD control while circling! */
    if (isSteering && lh && Math.hypot((lh.x || 0) - savedX, (lh.z || 0) - savedZ) > 0.04) {
     lh.x = savedX;
     lh.z = savedZ;
     lh.prevX = savedPrevX;
     lh.prevZ = savedPrevZ;
    }
    return actOut;
   };
  }
 }

 function stabilizeSquadFormationAndDetection(w, rawDt) {
  if (!w || w.pausedByStartMenu) return;
  var lh = w.getLocalHero ? w.getLocalHero() : null;
  if (!lh) return;
  var stepDt = Math.min(0.08, Math.max(0.016, Number(rawDt) || 0.05));

  /* 1. Enforce 18m-22.5m Overland Enemy Detection & Release Distant Stale Locks */
  if (w.zone === 'CAMP' && Array.isArray(w.enemies)) {
   var maxR = getHeroOverlandLockRange(lh);
   var anyNearbyThreat = false;
   for (var ei = 0; ei < w.enemies.length; ei++) {
    var en = w.enemies[ei];
    if (!en || en.hp <= 0) continue;
    var dEn = Math.hypot((en.x || 0) - (lh.x || 0), (en.z || 0) - (lh.z || 0));
    var engagedLim = (en.maxHp > 0 && en.hp < en.maxHp * 0.995) ? 26.5 : maxR;
    if (dEn <= engagedLim) anyNearbyThreat = true;
    if (dEn > engagedLim) {
     if (w.hardLockedEnemyId === en.id && typeof w.clearHardLock === 'function') w.clearHardLock();
     if (w.selectedUnitId === en.id) w.selectedUnitId = null;
    }
   }
   if (w.inCombat && !w.isSparring && !anyNearbyThreat) {
    w.inCombat = false;
   }
  }

  /* 2. Smooth Velocity-Damped AI Companion Formation & Anti-Scatter Combat Leash in CAMP */
  if (w.zone !== 'CAMP' || !Array.isArray(w.party) || w.party.length < 2) return;
  var OW = root.LFGOpenWorld;
  var limit = (OW && OW.PLAYABLE_LIMIT) || 123.5;
  var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

  var heroMoveSpd = Math.hypot(lh.vx || 0, lh.vz || 0);
  if (p1State.squadHeadingYaw === null || !Number.isFinite(p1State.squadHeadingYaw)) {
   p1State.squadHeadingYaw = lh.yaw || 0;
  } else if (heroMoveSpd > 0.35) {
   var travelHeading = Math.atan2(lh.vx || 0, lh.vz || 0);
   p1State.squadHeadingYaw = shortestAngleStep(p1State.squadHeadingYaw, travelHeading, Math.min(1.0, stepDt * 4.2));
  }

  var formYaw = p1State.squadHeadingYaw;
  var backX = -Math.sin(formYaw), backZ = -Math.cos(formYaw);
  var rightX = Math.cos(formYaw), rightZ = -Math.sin(formYaw);
  /* VF6-09 FIX: Widen left-flank AI companion outside close left-shoulder camera cone */
  var flankLat = [-2.85, 2.35, 0.0];
  var flankBack = [3.25, 2.55, 3.85];
  var sIdx = 0;

  for (var pi = 0; pi < w.party.length; pi++) {
   var m = w.party[pi];
   if (!m || m.isLocal || m.hp <= 0) continue;
   var cs = p1State.compSmooth[m.id];
   if (!cs || !Number.isFinite(cs.x) || !Number.isFinite(cs.z)) {
    cs = { x: m.x || lh.x || 0, z: m.z || lh.z || 0, vx: 0, vz: 0, yaw: m.yaw || formYaw };
    p1State.compSmooth[m.id] = cs;
   }

   var lat = flankLat[sIdx % 3];
   var bDist = flankBack[sIdx % 3];
   sIdx++;

   if (!w.inCombat) {
    var gx = Math.max(-limit, Math.min(limit, (lh.x || 0) + backX * bDist + rightX * lat));
    var gz = Math.max(-limit, Math.min(limit, (lh.z || 0) + backZ * bDist + rightZ * lat));
    var dx = gx - cs.x;
    var dz = gz - cs.z;
    var dGoal = Math.hypot(dx, dz);

    m.prevX = cs.x;
    m.prevZ = cs.z;
    m.prevYaw = cs.yaw;

    if (dGoal > 22.0) {
     cs.x = gx; cs.z = gz; cs.vx = 0; cs.vz = 0; cs.yaw = lh.yaw || formYaw;
    } else if (dGoal > 0.32) {
     var maxFollowSpd = lh.activeMountId ? 9.4 : 6.0;
     var desiredSpd = Math.min(maxFollowSpd, dGoal * 3.1);
     var tvx = (dx / dGoal) * desiredSpd;
     var tvz = (dz / dGoal) * desiredSpd;
     var accel = Math.min(1.0, stepDt * 9.5);
     cs.vx += (tvx - cs.vx) * accel;
     cs.vz += (tvz - cs.vz) * accel;
     cs.x += cs.vx * stepDt;
     cs.z += cs.vz * stepDt;
     var curSpd = Math.hypot(cs.vx, cs.vz);
     if (curSpd > 0.22) {
      var wantYaw = Math.atan2(cs.vx, cs.vz);
      cs.yaw = shortestAngleStep(cs.yaw, wantYaw, Math.min(1.0, stepDt * 10.0));
     }
    } else {
     cs.vx *= Math.exp(-10.0 * stepDt);
     cs.vz *= Math.exp(-10.0 * stepDt);
     if (Math.hypot(cs.vx, cs.vz) < 0.05) { cs.vx = 0; cs.vz = 0; }
     cs.x += cs.vx * stepDt;
     cs.z += cs.vz * stepDt;
     cs.yaw = shortestAngleStep(cs.yaw, lh.yaw || formYaw, Math.min(1.0, stepDt * 5.5));
    }

    if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
     var colOut = OW.resolveOpenWorldColliders(regId, cs.x, cs.z, 0.42);
     cs.x = colOut.x;
     cs.z = colOut.z;
    }
    m.x = cs.x;
    m.z = cs.z;
    m.vx = cs.vx;
    m.vz = cs.vz;
    m.yaw = cs.yaw;
   } else {
    /* In Combat: Tether AI companions within 14.5m of player so nobody scatters across the 260m map! */
    var dFromHero = Math.hypot((m.x || 0) - (lh.x || 0), (m.z || 0) - (lh.z || 0));
    if (dFromHero > 14.5) {
     var pullRatio = 13.2 / dFromHero;
     m.prevX = m.x;
     m.prevZ = m.z;
     m.x = (lh.x || 0) + ((m.x || 0) - (lh.x || 0)) * pullRatio;
     m.z = (lh.z || 0) + ((m.z || 0) - (lh.z || 0)) * pullRatio;
     var nearHostile = pickBestEnemyInDetectionCone(w, lh, 18.5);
     if (nearHostile) m.targetId = nearHostile.id;
    }
    m.prevYaw = cs.yaw;
    cs.yaw = shortestAngleStep(cs.yaw, Number.isFinite(m.yaw) ? m.yaw : cs.yaw, Math.min(1.0, stepDt * 11.0));
    m.yaw = cs.yaw;
    cs.x = m.x;
    cs.z = m.z;
    cs.vx = m.vx || 0;
    cs.vz = m.vz || 0;
   }
  }
 }

 function ensureTerrainGroundedFctCallback(w) {
  if (!w || !w.callbacks || w.callbacks.__v100TerrainFctWrapped) return;
  if (typeof w.callbacks.onFct !== 'function') return;
  w.callbacks.__v100TerrainFctWrapped = true;
  var prevOnFct = w.callbacks.onFct;

  w.callbacks.onFct = function (xOrEv, y, z, text, color, kind) {
   var OW = root.LFGOpenWorld;
   var isObj = !!(xOrEv && typeof xOrEv === 'object');
   var evKind = isObj ? String(xOrEv.kind || '') : String(kind || '');
   var evText = isObj ? String(xOrEv.text || '') : String(text || '');
   var evCol  = isObj ? String(xOrEv.color || '') : String(color || '');

   var isDialogue = evText.indexOf(': "') >= 0;
   var isEnemyHit = (evKind === 'ENEMY_HIT_PLAYER' || evCol === '#ff3b30');
   var isHeal     = (evKind === 'HEAL_BURST' || evKind === 'SELF_HEAL_LIGHT' || evCol === '#4ade80' || evCol === '#bbf7d0');
   var isCrit     = (evKind === 'PLAYER_CRIT' || evText.indexOf('!') >= 0 || evText.indexOf('CRIT') >= 0);

   p1State.fctLaneSeq = (p1State.fctLaneSeq + 1) % 6;
   var flankDir = isEnemyHit ? -1 : ((p1State.fctLaneSeq % 2 === 0) ? 1 : -1);
   var laneIdx  = p1State.fctLaneSeq % 3;

   /* Slight world-space camera-right flank nudge so numbers spawn beside the silhouette, not over the chest */
   var camRightX = 1, camRightZ = 0;
   if (p1State.camera && p1State.camera.matrixWorld && p1State.camera.matrixWorld.elements) {
    var me = p1State.camera.matrixWorld.elements;
    var rl = Math.hypot(me[0], me[2]) || 1;
    camRightX = me[0] / rl;
    camRightZ = me[2] / rl;
   }
   var worldNudge = isDialogue ? 0 : (flankDir * (0.38 + laneIdx * 0.14));

   var gy = 0;
   if (w.zone === 'CAMP' && OW && typeof OW.getWalkableSurfaceHeight === 'function') {
    var regId = w.currentRegionId || (OW.state && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var offX = (OW.state && OW.state.inShiftedStep) ? (OW.state.shiftOffX || 0) : 0;
    var offZ = (OW.state && OW.state.inShiftedStep) ? (OW.state.shiftOffZ || 0) : 0;
    var wx0 = isObj ? (Number(xOrEv.x) || 0) : (Number(xOrEv) || 0);
    var wz0 = isObj ? (Number(xOrEv.z) || 0) : (Number(z) || 0);
    var gSample = OW.getWalkableSurfaceHeight(regId, wx0 + offX, wz0 + offZ);
    if (Number.isFinite(gSample)) gy = gSample;
   }

   var out;
   if (isObj) {
    var clonedEv = Object.assign({}, xOrEv, {
     x: (Number(xOrEv.x) || 0) + camRightX * worldNudge,
     y: (xOrEv.y !== undefined ? Number(xOrEv.y) : 1.5) + (xOrEv.__v100Yifted ? 0 : gy),
     z: (Number(xOrEv.z) || 0) + camRightZ * worldNudge,
     __v100Yifted: true
    });
    out = prevOnFct.call(this, clonedEv, y, z, text, color, kind);
   } else if (typeof xOrEv === 'number') {
    out = prevOnFct.call(
     this,
     xOrEv + camRightX * worldNudge,
     (y !== undefined ? Number(y) : 1.5) + gy,
     (Number(z) || 0) + camRightZ * worldNudge,
     text, color, kind
    );
   } else {
    out = prevOnFct.apply(this, arguments);
   }

   if (!isDialogue && typeof document !== 'undefined') {
    var layer = document.getElementById('fct-layer');
    var lastEl = layer && layer.lastElementChild;
    if (lastEl && !lastEl.__v100FlankMeta) {
     lastEl.__v100FlankMeta = {
      bornMs: Date.now(),
      dir: flankDir,
      lane: laneIdx,
      isCrit: isCrit && !isEnemyHit && !isHeal,
      isHeal: isHeal,
      isEnemyHit: isEnemyHit
     };
     if (isCrit && !isEnemyHit && !isHeal) lastEl.classList.add('v100-fct-crit');
     else if (isHeal) lastEl.classList.add('v100-fct-heal');
     else if (isEnemyHit) lastEl.classList.add('v100-fct-hit');
    }
   }
   return out;
  };
 }

 function ensureWeaveRhythmArcDom() {
  if (p1State.weaveHudEl || typeof document === 'undefined') return p1State.weaveHudEl;
  var hudRoot = document.getElementById('hud-root') || document.body;
  if (!hudRoot) return null;

  var wrap = document.createElement('div');
  wrap.id = 'v100-weave-rhythm-hud';
  wrap.innerHTML =
   '<svg viewBox="0 0 64 108" width="64" height="108" style="overflow:visible;">' +
   ' <path d="M 14 14 A 44 44 0 0 1 14 94" fill="none" stroke="rgba(15,23,42,0.72)" stroke-width="6.5" stroke-linecap="round"/>' +
   ' <path id="v100-weave-arc-fill" d="M 14 14 A 44 44 0 0 1 14 94" fill="none" stroke="#facc15" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="104" stroke-dashoffset="104" style="filter:drop-shadow(0 0 6px rgba(250,204,21,0.85));"/>' +
   '</svg>' +
   '<div class="v100-wv-lbl" id="v100-weave-arc-lbl">WEAVE [1-4]</div>';
  hudRoot.appendChild(wrap);
  p1State.weaveHudEl = wrap;
  p1State.weaveArcPath = document.getElementById('v100-weave-arc-fill');
  p1State.weaveLblEl = document.getElementById('v100-weave-arc-lbl');
  return wrap;
 }

 function stepFlankFanningFctAndWeaveArc(nowMs) {
  if (typeof document === 'undefined') return;

  /* 1. Animate Parabolic Left/Right Flank-Fanning Combat Numbers */
  var fctLayer = document.getElementById('fct-layer');
  if (fctLayer && fctLayer.children && fctLayer.children.length > 0) {
   var kids = fctLayer.children;
   for (var i = 0; i < kids.length; i++) {
    var el = kids[i];
    var m = el && el.__v100FlankMeta;
    if (!m) continue;
    var t = Math.min(1.0, Math.max(0.0, (nowMs - m.bornMs) / 1050.0));
    var dx, dy, sc = 1.0;
    if (m.isEnemyHit) {
     dx = -54 - m.lane * 14 - t * 30;
     dy = 16 + m.lane * 11 + t * 26;
    } else if (m.isHeal) {
     dx = m.dir * (38 + m.lane * 14 + t * 34);
     dy = -12 - Math.sin(t * Math.PI * 0.78) * 28;
    } else {
     dx = m.dir * (48 + m.lane * 18 + Math.pow(t, 0.72) * 58);
     dy = (m.lane - 1) * 12 - Math.sin(t * Math.PI * 0.82) * 32;
     if (m.isCrit) {
      sc = t < 0.18 ? (1.0 + (t / 0.18) * 0.32) : Math.max(1.04, 1.32 - (t - 0.18) * 0.35);
     }
    }
    el.style.transform = 'translate(calc(-50% + ' + dx.toFixed(1) + 'px), calc(-50% + ' + dy.toFixed(1) + 'px)) scale(' + sc.toFixed(2) + ')';
   }
  }

  /* 2. VF6-18 FIX: Non-Flickering Ready-Skill Weave Highlight (Zero Lv.1 Empty-Bar Flashing!) */
  var w = resolveActiveWorld();
  var hud = ensureWeaveRhythmArcDom();
  if (!hud || !p1State.weaveArcPath || !p1State.weaveLblEl) return;
  var skBtns = document.querySelectorAll('#skill-buttons-container .skill-btn');
  var clearBtnPulse = function () {
   for (var bi = 0; bi < skBtns.length; bi++) skBtns[bi].classList.remove('v100-weave-ready-pulse');
  };
  if (!w || isStartMenuOpen()) {
   hud.classList.remove('active', 'surge');
   clearBtnPulse();
   return;
  }
  var lh = w.getLocalHero ? w.getLocalHero() : null;
  var wvWin = (lh && Number(lh.__v086WeaveWindow)) || 0;
  var wvSurge = (lh && Number(lh.__v086WeaveSurgeSec)) || 0;
  var isCleric = !!(lh && lh.classId === 'sanctum_cleric');

  /* Count how many non-Ultimate skills (Slots 0..3) are actually slotted & off cooldown */
  var barIds = (lh && w.getBarSkillIds) ? (w.getBarSkillIds(lh, lh.activeBar || 1) || []) : [];
  var cds = (lh && lh.cooldowns) || {};
  var readySlotCount = 0;
  for (var si = 0; si < 4; si++) {
   var sid = barIds[si];
   var isReady = !!(sid && !(Number(cds[sid]) > 0.05));
   if (isReady) readySlotCount++;
   if (skBtns[si]) skBtns[si].classList.toggle('v100-weave-ready-pulse', isReady && wvWin > 0.04);
  }

  if (wvSurge > 0.65) {
   hud.classList.add('active', 'surge');
   p1State.weaveArcPath.setAttribute('stroke', '#4ade80');
   p1State.weaveArcPath.setAttribute('stroke-dashoffset', '0');
   var sTxt = isCleric ? 'WEAVE MEND +15%' : 'PERFECT WEAVE +15%';
   if (p1State.weaveLblEl.textContent !== sTxt) p1State.weaveLblEl.textContent = sTxt;
  } else {
   /* Keep center screen clean during normal auto-attacks; ready Skill Buttons 1-4 glow gold instead! */
   hud.classList.remove('active', 'surge');
  }
 }

 function reprojectAllyPillsToTerrainHeight(THREE, camera) {
  var w = resolveActiveWorld();
  var OW = root.LFGOpenWorld;
  var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
  if (!THREE || !camera || !w || w.zone !== 'CAMP' || isStartMenuOpen() || !OW || !H85) return;
  if (typeof OW.getWalkableSurfaceHeight !== 'function' || !Array.isArray(H85.allyPool) || !Array.isArray(w.party)) return;

  var regId = w.currentRegionId || (OW.state && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
  if (!p1State.allyProjVec) p1State.allyProjVec = new THREE.Vector3();

  for (var i = 0; i < H85.allyPool.length; i++) {
   var slot = H85.allyPool[i];
   if (!slot || !slot.visible || !slot.el) continue;
   var eid = slot.el.dataset.entityId;
   if (!eid) continue;
   var ally = null;
   for (var pi = 0; pi < w.party.length; pi++) {
    if (w.party[pi] && w.party[pi].id === eid) { ally = w.party[pi]; break; }
   }
   if (!ally) continue;
   var rx = ally._renderX !== undefined ? ally._renderX : (ally.x || 0);
   var rz = ally._renderZ !== undefined ? ally._renderZ : (ally.z || 0);
   var gy = OW.getWalkableSurfaceHeight(regId, rx, rz);
   if (!Number.isFinite(gy) || Math.abs(gy) < 0.03) continue;

   var v = p1State.allyProjVec.set(rx, gy + 2.15, rz).project(camera);
   if (v.z < -1.0 || v.z > 1.0) {
    slot.el.style.display = 'none';
    slot.visible = false;
    continue;
   }
   var sx = (v.x * 0.5 + 0.5) * root.innerWidth;
   var sy = (-v.y * 0.5 + 0.5) * root.innerHeight;
   slot.el.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%)';
  }
 }

 function alignCameraNorthOnOutskirtsSpawnIfNeeded(w, forceAlign) {
  if (typeof document === 'undefined' || typeof PointerEvent === 'undefined') return;
  if (!w || w.zone !== 'CAMP' || w.pausedByStartMenu || w.armedSkillId) return;
  if (p1State.outskirtsCamAligned && !forceAlign) return;
  var lh = w.getLocalHero ? w.getLocalHero() : null;
  if (!lh || !(lh.z > 46.0)) return;
  var yawDiffFromPi = Math.abs(Math.abs(lh.yaw || 0) - Math.PI);
  if (yawDiffFromPi > 0.45 && !forceAlign) return;

  var panZone = document.getElementById('camera-pan-zone');
  if (!panZone) return;
  p1State.outskirtsCamAligned = true;

  /* Measure current camera horizontal heading from matrixWorld so we rotate cleanly to due North (PI) */
  var curCamYaw = 0;
  if (p1State.camera && p1State.camera.matrixWorld && p1State.camera.matrixWorld.elements) {
   p1State.camera.updateMatrixWorld();
   var me = p1State.camera.matrixWorld.elements;
   curCamYaw = Math.atan2(-me[8], -me[10]);
  }
  var deltaToNorth = Math.PI - curCamYaw;
  while (deltaToNorth > Math.PI) deltaToNorth -= Math.PI * 2;
  while (deltaToNorth < -Math.PI) deltaToNorth += Math.PI * 2;
  if (Math.abs(deltaToNorth) < 0.12) return;

  var ss = resolveActiveSaveStore();
  var sens = (ss && ss.profile && ss.profile.settings && Number(ss.profile.settings.camSensitivity)) || 1.0;
  var dx = -(deltaToNorth / (0.0055 * sens));
  if (Math.abs(dx) <= 8) return;

  try {
   panZone.dispatchEvent(new PointerEvent('pointerdown', { pointerId: 9991, clientX: 200, clientY: 200, button: 0, bubbles: true }));
   panZone.dispatchEvent(new PointerEvent('pointermove', { pointerId: 9991, clientX: 200 + dx, clientY: 200, button: 0, bubbles: true }));
   panZone.dispatchEvent(new PointerEvent('pointerup',   { pointerId: 9991, clientX: 200 + dx, clientY: 200, button: 0, bubbles: true }));
  } catch (_) {}
 }

 function resolveV100OpenWorldContextInteractable(w, origFn) {
  if (!w || w.pausedByStartMenu) return null;
  var lh = w.getLocalHero ? w.getLocalHero() : null;
  var ss = w.saveStore || resolveActiveSaveStore();
  var ctxBtn = typeof document !== 'undefined' ? document.getElementById('context-action-pill') : null;

  if (lh && !w.inCombat && w.zone === 'CAMP') {
   var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

   /* 1. Nearby 3D Town / Roadside NPC (e.g. Watch-Captain Vane on Outskirts Trail) */
   var QN = root.LFGQuestsNpcs;
   if (QN && QN.state) {
    var nearNpc = QN.state.nearNpc;
    if (!nearNpc && Array.isArray(QN.state.liveNpcs)) {
     var bestNpcDist = 3.35;
     for (var ni = 0; ni < QN.state.liveNpcs.length; ni++) {
      var n = QN.state.liveNpcs[ni];
      if (!n || !n.def || !n.entity) continue;
      var dn = Math.hypot((lh.x || 0) - (n.entity.x || 0), (lh.z || 0) - (n.entity.z || 0));
      if (dn < bestNpcDist) { bestNpcDist = dn; nearNpc = n.def; }
     }
     if (nearNpc) QN.state.nearNpc = nearNpc;
    }
    if (nearNpc) {
     var qi = (typeof QN.getNpcQuestInteraction === 'function' && ss) ? QN.getNpcQuestInteraction(nearNpc, ss) : null;
     var pfx = (qi && qi.state === 'TURN_IN') ? 'Complete Quest: ' : ((qi && qi.state === 'OFFER') ? 'Quest: Talk to ' : 'Talk to ');
     if (ctxBtn) ctxBtn.dataset.v090Npc = nearNpc.npcId;
     return { id: 'V100_TALK_NPC', label: pfx + nearNpc.name + ' [F]', npcDef: nearNpc };
    }
   }

   /* 2. Nearby Field Harvest Node (Bell-Iron Vein, Briar-Flax, Fallen Silverwood) */
   var OS = root.LFGOverlandSim;
   if (OS && OS.state) {
    var nearNode = OS.state.nearFieldNode;
    if (!nearNode && typeof OS.ensureRegionFieldNodes === 'function') {
     var nodes = OS.ensureRegionFieldNodes(regId) || [];
     var nowMs = Date.now();
     var bestNdDist = 3.25;
     for (var fi = 0; fi < nodes.length; fi++) {
      var nd = nodes[fi];
      if (!nd || nowMs < (nd.respawnAtMs || 0)) continue;
      var df = Math.hypot((lh.x || 0) - nd.x, (lh.z || 0) - nd.z);
      if (df < bestNdDist) { bestNdDist = df; nearNode = nd; }
     }
     if (nearNode) OS.state.nearFieldNode = nearNode;
    }
    if (nearNode && Date.now() >= (nearNode.respawnAtMs || 0)) {
     var verb = nearNode.kind === 'ORE' ? 'Mine ' : (nearNode.kind === 'WOOD' ? 'Chop ' : 'Harvest ');
     if (ctxBtn) ctxBtn.dataset.v090FieldNode = nearNode.id;
     return { id: 'V100_FIELD_NODE', label: verb + nearNode.label + ' [F]', node: nearNode };
    }
   }

   /* 3. Capital Courtyard Waystone Shrine (-6.2, 3.6) */
   if (Math.hypot((lh.x || 0) - (-6.2), (lh.z || 0) - 3.6) <= 2.75) {
    if (ctxBtn) ctxBtn.dataset.v086WaystoneNear = '1';
    return { id: 'V100_WAYSTONE', label: 'Waystone Shrine: World Map & Fast Travel [F]' };
   }

   /* 4. Physical Cave & Dungeon World Entrances */
   var OW = root.LFGOpenWorld;
   if (OW && OW.REGION_SPECS) {
    var spec = OW.REGION_SPECS[regId] || OW.REGION_SPECS.REG_01_ASHENHOLD_BASIN;
    var foundEnt = (OW.state && OW.state.nearPortalAction) || null;
    if (!foundEnt && spec && Array.isArray(spec.worldEntrances)) {
     for (var ei = 0; ei < spec.worldEntrances.length; ei++) {
      var ent = spec.worldEntrances[ei];
      if (Math.hypot((lh.x || 0) - ent.x, (lh.z || 0) - ent.z) <= 5.0) { foundEnt = ent; break; }
     }
     if (foundEnt && OW.state) OW.state.nearPortalAction = foundEnt;
    }
    if (foundEnt) {
     if (ctxBtn) ctxBtn.dataset.v090WorldEntrance = foundEnt.instanceId;
     return { id: 'V100_WORLD_ENTRANCE', label: 'Enter ' + foundEnt.name + ' (' + foundEnt.recLv + ') [F]', entrance: foundEnt };
    }
   }
  }

  /* 5. HOME Charter Estate South Archway Courtyard Exit */
  if (lh && !w.inCombat && w.zone === 'HOME' && Math.abs(lh.x || 0) < 4.5 && (lh.z || 0) > 12.6) {
   return { id: 'V100_HOME_EXIT', label: 'Return to Open World Courtyard [F]' };
  }

  return typeof origFn === 'function' ? origFn.call(w) : null;
 }

 function installUnifiedContextAndHudProtection() {
  var Eng = root.LFGEngine;
  var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

  /* 8A. Bridge CombatWorld.prototype.getNearestContextInteractable so updateHudDomThrottled never wipes v0.9.0 pills */
  if (CWP && !CWP.__v100ContextBridged) {
   CWP.__v100ContextBridged = true;
   var origGetCtx = CWP.getNearestContextInteractable;
   CWP.getNearestContextInteractable = function () {
    return resolveV100OpenWorldContextInteractable(this, origGetCtx);
   };
  }

  if (typeof document === 'undefined') return;

  /* 8B. Safety Capture Listener on #context-action-pill (prevents fallthrough to legacy else world.enterCamp()) */
  var ctxBtn = document.getElementById('context-action-pill');
  if (ctxBtn && !ctxBtn.__v100CtxFallbackBound) {
   ctxBtn.__v100CtxFallbackBound = true;
   ctxBtn.addEventListener('click', function (e) {
    var w = resolveActiveWorld();
    if (!w || w.inCombat) return;
    var act = w.getNearestContextInteractable ? w.getNearestContextInteractable() : null;
    if (!act || !act.id || act.id.indexOf('V100_') !== 0) return;
    e.stopImmediatePropagation();
    e.preventDefault();
    if (act.id === 'V100_TALK_NPC' && act.npcDef && root.LFGQuestsNpcs && typeof root.LFGQuestsNpcs.openNpcDialogueModal === 'function') {
     root.LFGQuestsNpcs.openNpcDialogueModal(act.npcDef);
     installQuestDialogueBgmDucking();
    } else if (act.id === 'V100_WAYSTONE' && root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.openWorldMapModal === 'function') {
     root.LFGPatchV086_HudWorld.openWorldMapModal(null);
    } else if (act.id === 'V100_WORLD_ENTRANCE' && act.entrance) {
     w.currentInstanceId = act.entrance.instanceId;
     w.enterDungeon(1);
    } else if (act.id === 'V100_HOME_EXIT') {
     if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.endEstateTourIfActive === 'function') {
      root.LFGPatchV086_HudWorld.endEstateTourIfActive(true);
     }
     w.enterCamp();
    }
   }, true);
  }

  var textDesc = (typeof Node !== 'undefined' && Node.prototype)
   ? Object.getOwnPropertyDescriptor(Node.prototype, 'textContent')
   : null;

  /* 8C. Guard #focused-quest-pill against 60 Hz legacy 'Courtyard: North Portal...' overwrite in CAMP */
  var qPill = document.getElementById('focused-quest-pill');
  if (qPill && textDesc && textDesc.set && textDesc.get && !qPill.__v100QuestTextGuarded) {
   qPill.__v100QuestTextGuarded = true;
   try {
    Object.defineProperty(qPill, 'textContent', {
     configurable: true,
     get: function () { return textDesc.get.call(this); },
     set: function (val) {
      var s = String(val === undefined || val === null ? '' : val);
      if (s.indexOf('Courtyard: North Portal') === 0) {
       var cur = textDesc.get.call(this);
       if (cur && cur.indexOf('Courtyard: North Portal') !== 0) return;
      }
      textDesc.set.call(this, s);
     }
    });
   } catch (_) {}
  }

  /* 8D. Guard #bar-swap-btn against 20 Hz 'BAR 1 / BAR 2' overwrite so 'CLASS / WEAPON' never flickers */
  var swapBtn = document.getElementById('bar-swap-btn');
  if (swapBtn && textDesc && textDesc.set && textDesc.get && !swapBtn.__v100BarSwapGuarded) {
   swapBtn.__v100BarSwapGuarded = true;
   try {
    Object.defineProperty(swapBtn, 'textContent', {
     configurable: true,
     get: function () { return textDesc.get.call(this); },
     set: function (val) {
      var s = String(val === undefined || val === null ? '' : val);
      if (s === 'BAR 1' || s === 'BAR 2') {
       var kind = (s === 'BAR 1') ? 'CLASS' : 'WEAPON';
       this.dataset.v085Bar = (s === 'BAR 1') ? '1' : '2';
       this.dataset.barKind = kind;
       var innerSpans = this.querySelectorAll('span');
       if (innerSpans && innerSpans.length >= 2) {
        textDesc.set.call(innerSpans[innerSpans.length - 1], kind);
        return;
       }
       textDesc.set.call(this, kind);
       return;
      }
      textDesc.set.call(this, s);
     }
    });
   } catch (_) {}
  }

  /* 8E. Re-align camera North if player clicks [Reset Fresh Lv.1] in Settings */
  var rstBtn = document.getElementById('reset-save-btn');
  if (rstBtn && !rstBtn.__v100NorthCamHooked) {
   rstBtn.__v100NorthCamHooked = true;
   rstBtn.addEventListener('click', function () {
    p1State.outskirtsCamAligned = false;
    setTimeout(function () {
     alignCameraNorthOnOutskirtsSpawnIfNeeded(resolveActiveWorld(), true);
    }, 110);
   });
  }
 }

 
 /* ==========================================================================
  * 9. STAGE 3B: GOTHIC TARGET CREST, SKILLS BAR TABS + RESPEC, GOLD & SQUAD UX
  * ========================================================================== */
 /* VF6-14 FIX: Crisp single-word squad names so party cards stay compact & readable */
 var SQUAD_LORE_POOL = {
  ironclad_vanguard: ['Garrick', 'Bram', 'Torin', 'Astrid', 'Haldor'],
  sanctum_cleric:    ['Elara', 'Lyra', 'Solon', 'Miriam', 'Sera'],
  arcane_magus:      ['Vaelen', 'Caelum', 'Nadia', 'Orion', 'Soren'],
  shadow_skirmisher: ['Kael', 'Riven', 'Nyx', 'Zev', 'Aylin']
 };

 var DEFAULT_SHORT_COMP_NAMES = {
  ironclad_vanguard: 'Garrick',
  sanctum_cleric: 'Elara',
  arcane_magus: 'Vaelen',
  shadow_skirmisher: 'Kael'
 };

 function applyCustomCompanionNamesToParty(w, ss) {
  if (!w || !Array.isArray(w.party)) return;
  var map = (ss && ss.profile && ss.profile.customCompanionNames) || {};
  for (var i = 0; i < w.party.length; i++) {
   var m = w.party[i];
   if (!m || m.isLocal) continue;
   var custom = map[m.classId] ? String(map[m.classId]).trim() : '';
   var targetNm = custom || DEFAULT_SHORT_COMP_NAMES[m.classId] || String(m.name || 'Ally').split(' ')[0];
   if (targetNm && m.name !== targetNm) {
    m.name = targetNm;
   }
  }
 }

 function ensureCustomSquadNamingBarOnStartMenu() {
  if (typeof document === 'undefined') return;
  var coopStatus = document.getElementById('pg-coop-status');
  if (!coopStatus || document.getElementById('v100-squad-names-box')) return;

  var box = document.createElement('div');
  box.id = 'v100-squad-names-box';
  box.className = 'slot-row';
  box.style.cssText = 'flex-direction:column;align-items:stretch;gap:5px;padding:7px 8px;';
  box.innerHTML =
   '<div style="display:flex;justify-content:space-between;align-items:center;">' +
    '<strong style="font-size:10.5px;color:#fde047;">Your 3 AI Soul-Echo Squad Names</strong>' +
    '<button type="button" class="btn" id="v100-roll-squad-names-btn" style="padding:2px 7px;font-size:9.5px;">Roll Unique Names</button>' +
   '</div>' +
   '<div id="v100-squad-inputs-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:4px;"></div>';
  coopStatus.parentNode.insertBefore(box, coopStatus.nextSibling);

  var renderInputs = function () {
   var ss = resolveActiveSaveStore();
   if (!ss || !ss.profile) return;
   if (!ss.profile.customCompanionNames) ss.profile.customCompanionNames = {};
   var activeCid = ss.profile.activeClassId || 'ironclad_vanguard';
   var grid = document.getElementById('v100-squad-inputs-grid');
   if (!grid) return;

   var defaults = {
    ironclad_vanguard: 'Garrick',
    sanctum_cleric: 'Elara',
    arcane_magus: 'Vaelen',
    shadow_skirmisher: 'Kael'
   };
   var roleLabels = {
    ironclad_vanguard: 'Tank',
    sanctum_cleric: 'Healer',
    arcane_magus: 'Magus',
    shadow_skirmisher: 'Skirmisher'
   };

   var offClasses = ['ironclad_vanguard', 'sanctum_cleric', 'arcane_magus', 'shadow_skirmisher'].filter(function (c) { return c !== activeCid; });
   grid.innerHTML = offClasses.map(function (cid) {
    var val = ss.profile.customCompanionNames[cid] || defaults[cid];
    return '<label style="display:flex;align-items:center;gap:4px;font-size:9.5px;color:#cbd5e1;">' +
     '<span style="width:48px;color:#fde68a;font-weight:800;">' + roleLabels[cid] + ':</span>' +
     '<input type="text" maxlength="16" data-v100compcid="' + cid + '" value="' + esc(val) + '" ' +
      'style="flex:1;min-width:0;background:#0f172a;color:#f8fafc;border:1px solid #475569;border-radius:5px;padding:2px 5px;font-size:10px;" />' +
    '</label>';
   }).join('');

   grid.querySelectorAll('[data-v100compcid]').forEach(function (inp) {
    inp.addEventListener('change', function () {
     var curSs = resolveActiveSaveStore();
     var curW = resolveActiveWorld();
     if (!curSs || !curSs.profile) return;
     if (!curSs.profile.customCompanionNames) curSs.profile.customCompanionNames = {};
     var v = String(inp.value || '').trim();
     var k = inp.getAttribute('data-v100compcid');
     if (v) curSs.profile.customCompanionNames[k] = v;
     curSs.save();
     applyCustomCompanionNamesToParty(curW, curSs);
    });
   });
  };

  document.getElementById('v100-roll-squad-names-btn').addEventListener('click', function () {
   var ss = resolveActiveSaveStore();
   var w = resolveActiveWorld();
   if (!ss || !ss.profile) return;
   if (!ss.profile.customCompanionNames) ss.profile.customCompanionNames = {};
   Object.keys(SQUAD_LORE_POOL).forEach(function (cid) {
    var pool = SQUAD_LORE_POOL[cid];
    ss.profile.customCompanionNames[cid] = pool[Math.floor(Math.random() * pool.length)];
   });
   ss.save();
   applyCustomCompanionNamesToParty(w, ss);
   renderInputs();
  });

  var heroList = document.getElementById('pg-hero-list');
  if (heroList) {
   heroList.addEventListener('click', function () { setTimeout(renderInputs, 40); });
  }
  setTimeout(renderInputs, 120);
 }

 function upgradeGothicBossTargetHud() {
  if (typeof document === 'undefined') return;
  var bossHud = document.getElementById('boss-hud');
  if (!bossHud) return;

  var nameEl = document.getElementById('boss-name-text');
  var pctEl  = document.getElementById('boss-hp-pct');
  if (!nameEl || !pctEl) return;

  /* 9A. Inject Gothic Cathedral Crest Header Wrapper once while keeping #boss-name-text & #boss-hp-pct IDs intact! */
  if (!document.getElementById('v100-boss-crest-top')) {
   var origRow = nameEl.parentElement;
   var crestTop = document.createElement('div');
   crestTop.id = 'v100-boss-crest-top';
   crestTop.innerHTML =
    '<div class="v100-boss-lv-diamond"><span id="v100-boss-lv-num">1</span></div>' +
    '<div style="flex:1;min-width:0;display:flex;flex-direction:column;">' +
     '<div id="v100-boss-title-slot" style="display:flex;justify-content:space-between;align-items:center;gap:6px;"></div>' +
     '<div id="v100-boss-archetype-sub">OVERLAND HOSTILE</div>' +
    '</div>';
   bossHud.insertBefore(crestTop, origRow);
   var slot = document.getElementById('v100-boss-title-slot');
   slot.appendChild(nameEl);
   slot.appendChild(pctEl);
   if (origRow && origRow.children.length === 0) origRow.style.display = 'none';
   nameEl.style.fontFamily = 'Georgia, "Times New Roman", serif';
   nameEl.style.fontSize = '12.5px';
   nameEl.style.color = '#fffbeb';
  }

  if (!bossHud.classList.contains('active')) return;
  var w = resolveActiveWorld();
  if (!w || !Array.isArray(w.enemies)) return;

  var target = null;
  if (w.hardLockedEnemyId || w.selectedUnitId) {
   var tid = w.hardLockedEnemyId || w.selectedUnitId;
   for (var i = 0; i < w.enemies.length; i++) {
    if (w.enemies[i] && w.enemies[i].id === tid && w.enemies[i].hp > 0) { target = w.enemies[i]; break; }
   }
  }
  if (!target) {
   for (var j = 0; j < w.enemies.length; j++) {
    if (w.enemies[j] && w.enemies[j].isBoss && w.enemies[j].hp > 0) { target = w.enemies[j]; break; }
   }
  }
  if (!target) return;

  var rawNm = String(target.name || nameEl.textContent || 'Hostile');
  var lvMatch = rawNm.match(/^Lv\.(\d+)\s+(.+)$/i);
  var lvVal = lvMatch ? lvMatch[1] : String(target.level || 1);
  var cleanNm = lvMatch ? lvMatch[2] : rawNm;

  var lvSpan = document.getElementById('v100-boss-lv-num');
  var subEl  = document.getElementById('v100-boss-archetype-sub');
  if (lvSpan && lvSpan.textContent !== lvVal) lvSpan.textContent = lvVal;
  if (nameEl.textContent !== cleanNm) nameEl.textContent = cleanNm;

  if (subEl) {
   var sh = String(target.shape || 'KNIGHT').replace(/_/g, ' ');
   var rankTxt = target.isBoss
    ? (w.zone === 'DUNGEON' ? 'DUNGEON SOVEREIGN BOSS' : 'REGIONAL FIELD BOSS')
    : ('HOSTILE ' + sh);
   if (subEl.textContent !== rankTxt) subEl.textContent = rankTxt;
   subEl.style.color = target.isBoss ? '#fde047' : '#d6c5a3';
  }
 }

 function computeEffectiveItemPowerScore(it, isCleric) {
  if (!it || it.isRagtag || it.rarity === 'RAGTAG_WORN') return 0;
  var rarBonus = { COMMON_IRON: 4, RARE_BLUE: 14, EPIC_PURPLE: 28, LEGENDARY_GOLD: 46 }[it.rarity] || 4;
  var lvScore = (Number(it.itemLevel) || 1) * 18; /* Item Level is primary MMORPG scaling floor! */
  var bp = Number(it.basePower) || 0;
  var atk = Number(it.atk !== undefined ? it.atk : it.atkBonus) || 0;
  var df = Number(it.def !== undefined ? it.def : it.defBonus) || 0;
  var hp = Number(it.hpBonus) || 0;
  return lvScore + rarBonus + bp + (isCleric ? atk * 1.4 : atk * 1.5) + df * 1.2 + Math.round(hp * 0.12);
 }

 function syncGearDrawerGoldWalletAndUpgradeBadges() {
  if (typeof document === 'undefined') return;
  var gd = document.getElementById('gear-drawer');
  if (!gd || !gd.classList.contains('open')) return;
  var ss = resolveActiveSaveStore();
  if (!ss || !ss.profile) return;

  var p = ss.profile;
  var cid = p.activeClassId || 'ironclad_vanguard';
  var isCleric = (cid === 'sanctum_cleric');

  /* 9B. Live Gold, Schmeckles & Salvage Materials Wallet Bar right at the top of Gear & Forge Drawer! */
  var wallet = document.getElementById('v100-gd-wallet-bar');
  if (!wallet) {
   wallet = document.createElement('div');
   wallet.id = 'v100-gd-wallet-bar';
   var modeTabs = document.getElementById('v086-gd-mode-tabs');
   if (modeTabs && modeTabs.parentNode === gd) {
    gd.insertBefore(wallet, modeTabs);
   } else if (gd.children.length > 1) {
    gd.insertBefore(wallet, gd.children[1]);
   } else {
    gd.appendChild(wallet);
   }
  }
  var goldAmt = Math.floor(Number(p.gold) || 0);
  var oreAmt  = Math.floor(Number(p.aetherIronOre) || 0);
  var ashAmt  = Math.floor(Number(p.temperingFlux) || 0);
  var talAmt  = Math.floor(Number(p.artisanTallies) || 0);
  var wSig = goldAmt + ':' + oreAmt + ':' + ashAmt + ':' + talAmt;
  if (wallet.dataset.sig !== wSig) {
   wallet.dataset.sig = wSig;
   wallet.innerHTML =
    '<span style="color:#fde047;">Purse: <strong>' + goldAmt + 'g</strong></span>' +
    '<span style="color:#cbd5e1;font-size:9.8px;">Bell-Iron: <strong style="color:#fbbf24;">' + oreAmt + '</strong> | Cinder-Ash: <strong style="color:#fb923c;">' + ashAmt + '</strong> | Tallies: <strong style="color:#4ade80;">' + talAmt + '</strong></span>';
  }

  /* Clarify Tavern Meal & Supply Crate spend labels with affordability cue */
  var mealBtn = document.getElementById('gd-buy-meal-btn');
  if (mealBtn) {
   var mTxt = 'Spend 150g: Tavern Meal (+8% Combat Buff)';
   if (mealBtn.textContent !== mTxt) mealBtn.textContent = mTxt;
   mealBtn.disabled = (goldAmt < 150);
  }
  var crateBtn = document.getElementById('gd-buy-crate-btn');
  if (crateBtn) {
   var cTxt = 'Spend 450g: Forge Supply Crate (+Iron & Ash)';
   if (crateBtn.textContent !== cTxt) crateBtn.textContent = cTxt;
   crateBtn.disabled = (goldAmt < 450);
  }

  /* 9C. Annotate Bag / Vault Items with Green [+Power Upgrade] Badges vs Currently Equipped Slot! */
  var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
  var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
  var bagList = document.getElementById('gd-bag-list');
  if (!bagList) return;

  var bagRows = bagList.querySelectorAll('[data-inspectbag]');
  for (var i = 0; i < bagRows.length; i++) {
   var row = bagRows[i];
   if (row.querySelector('.v100-upg-badge')) continue;
   var iid = row.getAttribute('data-inspectbag');
   var item = (p.inventory || []).find(function (x) { return x && (x.itemId === iid || x.id === iid); }) ||
              (p.houseVault || []).find(function (x) { return x && (x.itemId === iid || x.id === iid); });
   if (!item) continue;
   if (item.classId && item.classId !== cid) continue;
   if (item.requiredClassId && item.requiredClassId !== cid) continue;

   var slotKey = String(item.slot || (item.weaponId ? 'WEAPON' : 'CHEST')).toUpperCase();
   var curEq = (slotKey === 'WEAPON') ? eqW : (eqA[slotKey] || null);
   var candScore = computeEffectiveItemPowerScore(item, isCleric);
   var curScore  = computeEffectiveItemPowerScore(curEq, isCleric);
   var diff = Math.round(candScore - curScore);
   if (diff > 0) {
    var strongEl = row.querySelector('strong');
    if (strongEl) {
     var b = document.createElement('span');
     b.className = 'v100-upg-badge';
     b.textContent = 'UPGRADE +' + diff;
     strongEl.appendChild(b);
    }
   }
  }
 }

 function installSkillsTomeBarSwitcherAndFullRespec() {
  if (typeof document === 'undefined') return;
  var Eng = root.LFGEngine;

  /* 9D. Patch SaveStore.respecClassFree so Free Shrine Respec (0g) ALSO refunds ALL Health/Magicka/Stamina Attribute Points! */
  var patchSaveStoreRespec = function (ss) {
   if (!ss || ss.__v100FullAttrRespecPatched || typeof ss.respecClassFree !== 'function') return;
   ss.__v100FullAttrRespecPatched = true;
   var origRespec = ss.respecClassFree.bind(ss);
   ss.respecClassFree = function (classId, inCombat) {
    var cid = classId || (ss.profile && ss.profile.activeClassId) || 'ironclad_vanguard';
    var cpBefore = ss.getClassProgress ? ss.getClassProgress(cid) : null;
    var spentAttr = 0;
    if (cpBefore && cpBefore.attributes) {
     spentAttr = (Number(cpBefore.attributes.health) || 0) +
                 (Number(cpBefore.attributes.magicka) || 0) +
                 (Number(cpBefore.attributes.stamina) || 0);
    }
    var r = origRespec(cid, inCombat);
    if (r && r.ok !== false && !inCombat) {
     var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
     if (cp) {
      var expectedAttrTotal = Math.max((Number(cp.unspentAttributePoints) || 0) + spentAttr, Math.max(0, ((Number(cp.level) || 1) - 1)));
      cp.attributes = { health: 0, magicka: 0, stamina: 0 };
      cp.unspentAttributePoints = expectedAttrTotal;
      ss.save();
     }
     var w = resolveActiveWorld();
     if (w) {
      if (typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
      if (typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
     }
    }
    return r;
   };
  };

  var ssNow = resolveActiveSaveStore();
  if (ssNow) patchSaveStoreRespec(ssNow);

  /* 9E. VF6.1 ZERO-FREEZE SKILLS TOME BAR SWITCHER (Zero MutationObserver / Zero childList edits on #ab-skill-list!)
   * Eliminates cross-script MutationObserver ping-pong with lfg_astral_crucible.js! */
  var slotsBox = document.getElementById('ab-bar-slots-box');
  var listBox  = document.getElementById('ab-skill-list');
  if (!slotsBox || !listBox || p1State.skillsObserverReady) return;
  p1State.skillsObserverReady = true;

  var decorateSkillsModal = function () {
   if (p1State.inSkillsDecorate) return;
   var skModal = document.getElementById('skills-modal');
   if (skModal && !skModal.classList.contains('active')) return;
   var w = resolveActiveWorld();
   var ss = resolveActiveSaveStore();
   if (ss) patchSaveStoreRespec(ss);
   if (!w || !ss || !ss.profile || !Eng) return;

   var hero = w.getLocalHero ? w.getLocalHero() : null;
   var cid = ss.profile.activeClassId || (hero && hero.classId) || 'ironclad_vanguard';
   var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
   var cls = Eng.CLASS_MAP ? Eng.CLASS_MAP.get(cid) : null;
   if (!cp || !cls) return;

   p1State.inSkillsDecorate = true;
   try {
    var actBar = (hero && hero.activeBar) ? hero.activeBar : 1;
    var eqWpnObj = (ss.profile.equippedWeapons && ss.profile.equippedWeapons[cid]) || null;
    var eqWpnId = (eqWpnObj && eqWpnObj.weaponId) || (hero && hero.weaponId) || 'bare_fists';
    var wpnDef = Eng.WEAPON_MAP ? Eng.WEAPON_MAP.get(eqWpnId) : null;
    var wpnLabel = (wpnDef && wpnDef.displayName) || eqWpnId.replace(/_/g, ' ').toUpperCase();
    var barArr = (hero && w.getBarSkillIds) ? (w.getBarSkillIds(hero, actBar) || [null,null,null,null,null]) : [null,null,null,null,null];
    var isCleric = (cid === 'sanctum_cleric');

    slotsBox.style.flexDirection = 'column';
    slotsBox.style.alignItems = 'stretch';
    slotsBox.innerHTML =
     '<div class="v100-sk-bar-tabs">' +
      '<button type="button" class="btn v100-sk-bar-tab' + (actBar === 1 ? ' primary' : '') + '" data-v100pickbar="1">' +
       '<span><strong>Bar 1: Class Skills</strong> (' + esc(cls.displayName || cid) + ')</span>' +
       '<span class="pill" style="font-size:8.8px;">' + (actBar === 1 ? 'EDITING' : 'Switch') + '</span>' +
      '</button>' +
      '<button type="button" class="btn v100-sk-bar-tab' + (actBar === 2 ? ' primary' : '') + '" data-v100pickbar="2">' +
       '<span><strong>Bar 2: Weapon Skills</strong> (' + esc(wpnLabel) + ')</span>' +
       '<span class="pill" style="font-size:8.8px;">' + (actBar === 2 ? 'EDITING' : 'Switch') + '</span>' +
      '</button>' +
     '</div>' +
     '<div style="font-size:9.6px;color:#fde68a;background:rgba(120,53,15,0.32);border:1px solid rgba(250,204,21,0.42);border-radius:7px;padding:4px 8px;margin-bottom:5px;">' +
      '<strong>How Skill Weaving Works:</strong> Press a gold-glowing Skill (Slots 1-4) right as a basic attack lands to cancel swing recovery for <strong>' + (isCleric ? '+15% bonus healing (0.0 enemy dmg)' : '+15% bonus skill power') + ' &amp; +4 resource</strong>!' +
     '</div>' +
     '<div style="font-size:10px;color:#93c5fd;margin-bottom:4px;">Editing <strong>' + (actBar === 1 ? 'Bar 1 (Class Bar)' : 'Bar 2 (Weapon Bar)') + '</strong> -- tap <strong>Slot 1-4</strong> or <strong>Put in Ultimate</strong> on any unlocked ability below:</div>' +
     '<div class="v100-sk-5slot-grid">' +
      [0, 1, 2, 3, 4].map(function (idx) {
       var sid = barArr[idx];
       var sk = (sid && Eng.resolveEffectiveSkill) ? Eng.resolveEffectiveSkill(sid, cp) : (sid && Eng.SKILL_MAP ? Eng.SKILL_MAP.get(sid) : null);
       var isUlt = (idx === 4);
       return '<div class="v100-sk-slot-card' + (isUlt ? ' ult' : '') + '">' +
        '<span style="font-size:8.8px;font-weight:900;color:' + (isUlt ? '#e9d5ff' : '#fde047') + ';">' + (isUlt ? 'ULTIMATE [R / 5]' : ('SLOT ' + (idx + 1) + ' [Key ' + (idx + 1) + ']')) + '</span>' +
        '<strong style="font-size:10.5px;color:' + (sk ? '#f8fafc' : '#64748b') + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sk ? sk.displayName : 'Empty Slot') + '</strong>' +
       '</div>';
      }).join('') +
     '</div>';

    slotsBox.querySelectorAll('[data-v100pickbar]').forEach(function (tabBtn) {
     tabBtn.addEventListener('click', function () {
      var targetBar = Number(tabBtn.getAttribute('data-v100pickbar')) || 1;
      var curW = resolveActiveWorld();
      var lh = curW && curW.getLocalHero ? curW.getLocalHero() : null;
      if (lh && lh.activeBar !== targetBar) {
       if (typeof curW.swapActiveBar === 'function') {
        curW.swapActiveBar(lh);
        if (lh.activeBar !== targetBar) lh.activeBar = targetBar;
       } else if (typeof curW.swapHeroBar === 'function') {
        curW.swapHeroBar(lh);
        if (lh.activeBar !== targetBar) lh.activeBar = targetBar;
       } else {
        lh.activeBar = targetBar;
       }
      }
      setTimeout(decorateSkillsModal, 25);
     });
    });

    /* Update button labels in-place WITHOUT adding/removing any child elements on #ab-skill-list! */
    var classSet = {};
    (cls.classBarSkills || []).forEach(function (id) { classSet[id] = true; });
    var cards = listBox.querySelectorAll('.slot-row');
    for (var ci = 0; ci < cards.length; ci++) {
     var card = cards[ci];
     var anyBtn = card.querySelector('[data-slotsk], [data-unlocksk], [data-morphsk]');
     var sidCard = anyBtn && (anyBtn.getAttribute('data-slotsk') || anyBtn.getAttribute('data-unlocksk') || anyBtn.getAttribute('data-morphsk'));
     if (sidCard) {
      card.style.borderLeft = classSet[sidCard] ? '3.5px solid #facc15' : '3.5px solid #38bdf8';
     }
     var sBtns = card.querySelectorAll('[data-slotsk]');
     for (var bi = 0; bi < sBtns.length; bi++) {
      var sb = sBtns[bi];
      var sIdx = Number(sb.getAttribute('data-idx'));
      var skId = sb.getAttribute('data-slotsk');
      var isEquippedHere = (barArr[sIdx] === skId);
      var wantLbl = (sIdx === 4)
       ? (isEquippedHere ? 'Slotted: Ultimate' : 'Put in Ultimate')
       : (isEquippedHere ? ('In Slot ' + (sIdx + 1)) : ('Slot ' + (sIdx + 1)));
      if (sb.textContent !== wantLbl) sb.textContent = wantLbl;
      sb.classList.toggle('primary', isEquippedHere);
      sb.style.padding = '3px 7px';
     }
    }
   } finally {
    p1State.inSkillsDecorate = false;
   }
  };

  var skBtn = document.getElementById('skills-open-btn');
  if (skBtn) {
   skBtn.addEventListener('click', function () {
    setTimeout(decorateSkillsModal, 30);
    setTimeout(decorateSkillsModal, 120);
   });
  }
  var skModalEl = document.getElementById('skills-modal');
  if (skModalEl) {
   skModalEl.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t && t.closest && t.closest('button')) {
     setTimeout(decorateSkillsModal, 35);
    }
   });
  }
 }

 /* ==========================================================================
  * 10. VF6-09 / VF6-12 / VF6-13: DODGE-ROLL FLOATING-ORIGIN SHIFT, SINGLE-SOLVER
  *     OVERLAND PATROL GUARD, 28M SANCTUARY LEASH & CAMERA <1.45M NEAR-FADE
  * ========================================================================== */
 function installVf6DodgePatrolAndCameraGuards() {
  var Eng = root.LFGEngine;
  var OW = root.LFGOpenWorld;
  var OS = root.LFGOverlandSim;
  var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
  if (!CWP || CWP.__v100Vf6DodgeAndLeashInstalled) return;
  CWP.__v100Vf6DodgeAndLeashInstalled = true;

  /* 10A. Reduce Gargant Road-Warden oversized scale (1.32 -> 1.15) so he fits camera cleanly */
  if (OS && OS.state && OS.state.campsByRegion) {
   /* Also tone down live spawned Gargant Road-Warden if already in world.enemies */
  }

  /* 10B. VF6-12 CRITICAL FIX: Wrap out-of-tick performDefensiveAction (Dodge-Roll / Block)
   * & castSkill (Leap/Movement skills) in the exact Floating-Origin coordinate shift +
   * Open-World collider solver so tapping [DODGE] at z=55m NEVER clamps you back to z=20.5m! */
  var runInFloatingOriginFrame = function (world, actionFn, args) {
   if (!world || world.zone !== 'CAMP' || world.pausedByStartMenu || (OW && OW.state && OW.state.inShiftedStep)) {
    return actionFn.apply(world, args);
   }
   var local = world.getLocalHero ? world.getLocalHero() : null;
   if (!local || !Number.isFinite(local.x) || !Number.isFinite(local.z)) {
    return actionFn.apply(world, args);
   }
   var ox = local.x;
   var oz = local.z;
   if (Math.hypot(ox, oz) <= 2.0) {
    return actionFn.apply(world, args);
   }

   var regId = world.currentRegionId || (OW && OW.state && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
   var savedColliders = world.colliders;
   var stashedUnaggroed = [];
   if (OW && OW.state) {
    OW.state.inShiftedStep = true;
    OW.state.shiftOffX = ox;
    OW.state.shiftOffZ = oz;
   }
   world.colliders = [];

   if (Array.isArray(world.party)) {
    for (var pi = 0; pi < world.party.length; pi++) {
     var p = world.party[pi];
     if (!p) continue;
     p.x -= ox; p.z -= oz;
     if (typeof p.prevX === 'number') p.prevX -= ox;
     if (typeof p.prevZ === 'number') p.prevZ -= oz;
    }
   }
   if (Array.isArray(world.enemies)) {
    var activeNear = [];
    for (var ei = 0; ei < world.enemies.length; ei++) {
     var en = world.enemies[ei];
     if (!en) continue;
     var isEngaged = !en.__v090Overland || !!en.__v090Aggroed || (en.maxHp > 0 && en.hp < en.maxHp);
     if (isEngaged && Math.hypot((en.x || 0) - ox, (en.z || 0) - oz) <= 20.0) {
      en.x -= ox; en.z -= oz;
      if (typeof en.prevX === 'number') en.prevX -= ox;
      if (typeof en.prevZ === 'number') en.prevZ -= oz;
      activeNear.push(en);
     } else {
      stashedUnaggroed.push(en);
     }
    }
    world.enemies = activeNear;
   }
   if (Array.isArray(world.telegraphs)) {
    for (var ti = 0; ti < world.telegraphs.length; ti++) {
     var tg = world.telegraphs[ti];
     if (!tg) continue;
     tg.x -= ox; tg.z -= oz;
     if (typeof tg.originX === 'number') tg.originX -= ox;
     if (typeof tg.originZ === 'number') tg.originZ -= oz;
    }
   }

   try {
    return actionFn.apply(world, args);
   } finally {
    world.colliders = savedColliders;
    if (Array.isArray(world.party)) {
     for (var rpi = 0; rpi < world.party.length; rpi++) {
      var rp = world.party[rpi];
      if (!rp) continue;
      rp.x += ox; rp.z += oz;
      if (typeof rp.prevX === 'number') rp.prevX += ox;
      if (typeof rp.prevZ === 'number') rp.prevZ += oz;
      if (OW && typeof OW.resolveOpenWorldColliders === 'function' && rp.hp > 0) {
       var cPos = OW.resolveOpenWorldColliders(regId, rp.x, rp.z, 0.45);
       rp.x = cPos.x;
       rp.z = cPos.z;
      }
     }
    }
    if (Array.isArray(world.enemies)) {
     for (var rei = 0; rei < world.enemies.length; rei++) {
      var ren = world.enemies[rei];
      if (!ren) continue;
      ren.x += ox; ren.z += oz;
      if (typeof ren.prevX === 'number') ren.prevX += ox;
      if (typeof ren.prevZ === 'number') ren.prevZ += oz;
     }
     for (var sfi = 0; sfi < stashedUnaggroed.length; sfi++) {
      world.enemies.push(stashedUnaggroed[sfi]);
     }
    }
    if (Array.isArray(world.telegraphs)) {
     for (var rti = 0; rti < world.telegraphs.length; rti++) {
      var rtg = world.telegraphs[rti];
      if (!rtg) continue;
      rtg.x += ox; rtg.z += oz;
      if (typeof rtg.originX === 'number') rtg.originX += ox;
      if (typeof rtg.originZ === 'number') rtg.originZ += oz;
     }
    }
    if (OW && OW.state) {
     OW.state.inShiftedStep = false;
    }
   }
  };

  var wrapOutermostDefensiveAndSkillActions = function () {
   if (typeof CWP.performDefensiveAction === 'function' && !CWP.performDefensiveAction.__v100Vf61OuterWrapped) {
    var prevDefAct = CWP.performDefensiveAction;
    var wrappedDef = function () {
     var lhPre = (this.zone === 'CAMP' && this.getLocalHero) ? this.getLocalHero() : null;
     var px0 = lhPre ? lhPre.x : NaN, pz0 = lhPre ? lhPre.z : NaN, pyaw0 = lhPre ? (lhPre.yaw || 0) : 0;
     var out = runInFloatingOriginFrame(this, prevDefAct, arguments);
     if (lhPre && this.zone === 'CAMP' && Number.isFinite(px0) && Number.isFinite(pz0)) {
      var preRad = Math.hypot(px0, pz0);
      var postRad = Math.hypot(lhPre.x || 0, lhPre.z || 0);
      var jmp = Math.hypot((lhPre.x || 0) - px0, (lhPre.z || 0) - pz0);
      if (preRad > 12.0 && jmp > 7.5 && postRad < preRad - 4.5) {
       var regId = this.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
       var rx = px0 + Math.sin(pyaw0) * 3.8;
       var rz = pz0 + Math.cos(pyaw0) * 3.8;
       if (OW && typeof OW.resolveOpenWorldColliders === 'function') {
        var col = OW.resolveOpenWorldColliders(regId, rx, rz, 0.45);
        rx = col.x; rz = col.z;
       }
       lhPre.x = rx; lhPre.z = rz;
       lhPre.prevX = rx; lhPre.prevZ = rz;
      }
     }
     return out;
    };
    wrappedDef.__v100Vf61OuterWrapped = true;
    CWP.performDefensiveAction = wrappedDef;
   }

   if (typeof CWP.castSkill === 'function' && !CWP.castSkill.__v100Vf61OuterWrapped) {
    var prevCastAct = CWP.castSkill;
    var wrappedCast = function () {
     return runInFloatingOriginFrame(this, prevCastAct, arguments);
    };
    wrappedCast.__v100Vf61OuterWrapped = true;
    CWP.castSkill = wrappedCast;
   }
  };

  wrapOutermostDefensiveAndSkillActions();
  /* Re-verify at 110ms after lfg_hybrid_eso_v100.js (55ms) finishes installing its hooks! */
  setTimeout(wrapOutermostDefensiveAndSkillActions, 110);

  /* 10C. VF6.1 SANCTUARY 28.5M KEEP-OUT & LEASH RESET (Leaves peaceful this.enemies visible to
   * lfg_overland_sim_v090.js so figure-8 patrols run & zero duplicate 55s packs spawn, while
   * index.html's inner coreStepTick stashes peaceful mobs from base dungeon chase AI!) */
  var prevStepTop = CWP.step || CWP.stepTick;
  var sanctuaryLeashStep = function (dt) {
   wrapOutermostDefensiveAndSkillActions();
   if (this.zone === 'CAMP' && !this.pausedByStartMenu && Array.isArray(this.enemies)) {
    var safeRad = (OW && OW.CITY_SAFE_RADIUS) || 25.5;
    var lh = this.getLocalHero ? this.getLocalHero() : null;
    var heroInSanctuary = !!(lh && Math.hypot(lh.x || 0, lh.z || 0) <= safeRad + 1.0);

    for (var i = 0; i < this.enemies.length; i++) {
     var en = this.enemies[i];
     if (!en) continue;
     if (en.name && en.name.indexOf('Gargant Road-Warden') >= 0 && en.scale > 1.16) {
      en.scale = 1.15;
     }
     if (en.__v090Overland && en.hp > 0) {
      var dCenter = Math.hypot(en.x || 0, en.z || 0);
      var dHome = Math.hypot((en.x || 0) - (en.__v090HomeX || 0), (en.z || 0) - (en.__v090HomeZ || 0));
      if ((en.__v090Aggroed && heroInSanctuary) || dCenter <= safeRad + 2.2 || dHome > 30.5) {
       if (en.__v090Aggroed) {
        en.__v090Aggroed = false;
        en.__v090EvadeReturning = true;
        en.hp = en.maxHp;
        en.threat = {};
        en.threatTable = {};
       }
       /* STEP 10A FIX: Smooth radial slide (never a sudden coordinate teleport!) if a mob brushes the 25.5m city perimeter */
       if (dCenter > 0.1 && dCenter < safeRad + 2.2) {
        var slideStep = Math.min(0.35, (safeRad + 2.4) - dCenter);
        var rux = (en.x || 0) / dCenter, ruz = (en.z || 0) / dCenter;
        en.x += rux * slideStep;
        en.z += ruz * slideStep;
        if (typeof en.prevX === 'number') en.prevX += rux * slideStep;
        if (typeof en.prevZ === 'number') en.prevZ += ruz * slideStep;
       }
      } else if (en.__v090Aggroed && lh && (en.toppledTimer || 0) <= 0) {
       /* STEP 10A DELIBERATE COMBAT TEMPO: Readable enemy attack cadence (2.45s Boss / 2.65s Mob),
        * brisk 3.85 m/s pursuit, and prevX/prevZ-synced pack-flank spacing so mobs never vibrate! */
       var wantInterval = en.isBoss ? 2.45 : 2.68;
       if (!en.attackInterval || Math.abs(en.attackInterval - wantInterval) > 0.4) en.attackInterval = wantInterval;
       var wantSpd = en.isBoss ? 3.45 : 3.88;
       if (!en.moveSpeed || en.moveSpeed < wantSpd) { en.moveSpeed = wantSpd; en.speed = wantSpd; }
       if (!en.isBoss) {
        var stepSec = Math.min(0.08, Math.max(0.016, Number(dt) || 0.05));
        for (var oi = i + 1; oi < this.enemies.length; oi++) {
         var oEn = this.enemies[oi];
         if (!oEn || !oEn.__v090Overland || !oEn.__v090Aggroed || oEn.hp <= 0) continue;
         var sepX = (en.x || 0) - (oEn.x || 0);
         var sepZ = (en.z || 0) - (oEn.z || 0);
         var sepD = Math.hypot(sepX, sepZ);
         if (sepD > 0.02 && sepD < 1.55) {
          var push = (1.55 - sepD) * 2.1 * stepSec;
          var ux = sepX / sepD, uz = sepZ / sepD;
          en.x += ux * push; en.z += uz * push;
          if (typeof en.prevX === 'number') { en.prevX += ux * push; en.prevZ += uz * push; }
          oEn.x -= ux * push; oEn.z -= uz * push;
          if (typeof oEn.prevX === 'number') { oEn.prevX -= ux * push; oEn.prevZ -= uz * push; }
         }
        }
       }
      }
     }
    }
   }
   return prevStepTop.apply(this, arguments);
  };

  var step10aCombatAndCompanionMaster = function (dt) {
   var stepDt = Math.min(0.08, Math.max(0.016, Number(dt) || 0.05));
   var ss = this.saveStore || resolveActiveSaveStore();
   var lh = this.getLocalHero ? this.getLocalHero() : null;

   /* 1. Automatic Resource Fuel Growth: 100 base at Lv.1 + 3 Max Stamina/Magicka per Hero Level (+ Attributes/Gear) */
   if (lh && ss && ss.profile && !this.pausedByStartMenu) {
    var cid = ss.profile.activeClassId || lh.classId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;
    var hLv = Math.max(1, Number(cp && cp.level) || 1);
    var attrPts = (cp && cp.attributes) ? (Number(lh.resourceType === 'MAGICKA' ? cp.attributes.magicka : cp.attributes.stamina) || 0) : 0;
    var minMaxRes = 100 + (hLv - 1) * 3 + attrPts * 6;
    if (!lh.maxResource || lh.maxResource < minMaxRes) {
     var diffR = minMaxRes - (lh.maxResource || 100);
     lh.maxResource = minMaxRes;
     if (!this.inCombat) lh.resource = Math.min(lh.maxResource, (lh.resource || 0) + diffR);
    }

    /* 2. AI Companion Support-Role Balance (Tank holds aggro, Cleric heals at 0.0 dmg, AI DPS deals ~38% support chip so YOU own the kill!) */
    if (Array.isArray(this.party)) {
     for (var pai = 0; pai < this.party.length; pai++) {
      var ally = this.party[pai];
      if (!ally || ally.isLocal || ally.isRemoteHuman || ally.isHuman) continue;
      if (ally.classId === 'sanctum_cleric') {
       /* DEC-007: Strictly 0.0 offensive damage; keep healPower intact */
       continue;
      }
      if (!ally.__v100RawAiAtk) ally.__v100RawAiAtk = Math.max(18, Number(ally.atk) || 40);
      var supportRatio = (ally.classId === 'ironclad_vanguard') ? 0.34 : 0.42;
      ally.atk = Math.max(12, Math.round(ally.__v100RawAiAtk * supportRatio));
     }
    }
   }

   /* Snapshot enemy toppled state & pre-step HP so we detect Posture Topple / Interrupts & Player Hit-Flashes */
   var preToppled = {};
   var preEnHp = {};
   if (Array.isArray(this.enemies)) {
    for (var pei = 0; pei < this.enemies.length; pei++) {
     var pe = this.enemies[pei];
     if (!pe || pe.hp <= 0) continue;
     preToppled[pe.id] = (pe.toppledTimer || 0) > 0;
     preEnHp[pe.id] = pe.hp;
    }
   }

   var out = sanctuaryLeashStep.apply(this, arguments);

   /* 3. Authoritative Post-Step Companion Position Lock (Overrides lfg_qa_grind_fix_v091.js's old [-2.2, 2.2] tug-of-war!) */
   if (this.zone === 'CAMP' && !this.pausedByStartMenu && !this.inCombat && Array.isArray(this.party)) {
    for (var cmi = 0; cmi < this.party.length; cmi++) {
     var cm = this.party[cmi];
     if (!cm || cm.isLocal || cm.hp <= 0) continue;
     var cs = p1State.compSmooth[cm.id];
     if (cs && Number.isFinite(cs.x) && Number.isFinite(cs.z)) {
      cm.x = cs.x;
      cm.z = cs.z;
      cm.vx = cs.vx;
      cm.vz = cs.vz;
      cm.yaw = cs.yaw;
     }
    }
   }

   /* 4. 4-Second "EXPOSED (+35% DMG)" Interrupt Window & 3rd-Hit Combo +5 Resource Sustain */
   if (lh && !this.pausedByStartMenu) {
    if (Array.isArray(this.enemies)) {
     var nowE = Date.now();
     for (var eei = 0; eei < this.enemies.length; eei++) {
      var ee = this.enemies[eei];
      if (!ee || ee.hp <= 0) continue;
      if ((ee.__v100ExposedTimer || 0) > 0) {
       ee.__v100ExposedTimer = Math.max(0, ee.__v100ExposedTimer - stepDt);
      }
      var justToppled = !preToppled[ee.id] && ((ee.toppledTimer || 0) > 0 || (ee.statuses && ee.statuses.BOSS_TOPPLED));
      if (justToppled && (ee.__v100ExposedTimer || 0) <= 0.2) {
       ee.__v100ExposedTimer = 4.0;
       ee.__v100PlayerHitFlashUntilMs = nowE + 140;
       if (this.callbacks && this.callbacks.onSfx) this.callbacks.onSfx('PERFECT_BLOCK');
       if (this.callbacks && this.callbacks.onFct) {
        this.callbacks.onFct({ x: ee.x, y: 1.35, z: ee.z, text: 'EXPOSED! (+35% DMG 4s)', color: '#fde047', kind: 'PLAYER_CRIT' });
       }
      } else if (preEnHp[ee.id] !== undefined && ee.hp < preEnHp[ee.id]) {
       /* Flash warm-white for 70ms when local hero is actively swinging or releasing a skill */
       var hAct = lh.actionState && String(lh.actionState.mode || '');
       if (hAct && (lh.actionState.timer || 0) > 0) {
        ee.__v100PlayerHitFlashUntilMs = nowE + 72;
       }
      }
     }
    }

    /* +5 Resource refund on 3rd-hit basic combo finisher so active weaving sustains multi-bar rotations */
    var curCombo = Number(lh.comboStep) || 0;
    if (curCombo === 3 && p1State.__lastHeroComboStep !== 3 && this.inCombat) {
     lh.resource = Math.min(lh.maxResource || 100, (lh.resource || 0) + 5);
    }
    p1State.__lastHeroComboStep = curCombo;

    /* 5. Rapid Out-of-Combat Recovery (2.5s after combat ends, ramp HP & Resource recovery so zero downtime between pulls!) */
    if (this.inCombat) {
     p1State.__oocSinceMs = 0;
     /* Steady in-combat base resource trickle (+2.2/s extra -> ~6-7/s total with engine base) */
     lh.resource = Math.min(lh.maxResource || 100, (lh.resource || 0) + 2.2 * stepDt);
    } else {
     if (!p1State.__oocSinceMs) p1State.__oocSinceMs = Date.now();
     if (Date.now() - p1State.__oocSinceMs >= 2500) {
      if (Array.isArray(this.party)) {
       for (var rhi = 0; rhi < this.party.length; rhi++) {
        var rHero = this.party[rhi];
        if (!rHero || rHero.hp <= 0) continue;
        if (rHero.hp < rHero.maxHp) {
         rHero.hp = Math.min(rHero.maxHp, rHero.hp + rHero.maxHp * 0.14 * stepDt);
        }
        if ((rHero.resource || 0) < (rHero.maxResource || 100)) {
         rHero.resource = Math.min(rHero.maxResource || 100, (rHero.resource || 0) + (rHero.maxResource || 100) * 0.22 * stepDt);
        }
       }
      }
     }
    }
   }
   return out;
  };

  /* Re-assert outermost step wrapper after v091 & hybrid (55ms) finish installing their hooks! */
  var installOutermostStep10A = function () {
   if (CWP.__v100OutermostStep10aInstalled) return;
   var curTop = CWP.step || CWP.stepTick;
   if (curTop === step10aCombatAndCompanionMaster) return;
   CWP.__v100OutermostStep10aInstalled = true;
   var prevOuter = curTop;
   var masterOuter = function (dt) {
    /* Temporarily bind sanctuaryLeashStep's downstream target if needed, or run post-outer */
    var r = prevOuter.apply(this, arguments);
    if (this.zone === 'CAMP' && !this.pausedByStartMenu && !this.inCombat && Array.isArray(this.party)) {
     for (var ci = 0; ci < this.party.length; ci++) {
      var cm = this.party[ci];
      if (!cm || cm.isLocal || cm.hp <= 0) continue;
      var cs = p1State.compSmooth[cm.id];
      if (cs && Number.isFinite(cs.x) && Number.isFinite(cs.z)) {
       cm.x = cs.x; cm.z = cs.z; cm.vx = cs.vx; cm.vz = cs.vz; cm.yaw = cs.yaw;
      }
     }
    }
    return r;
   };
   if (CWP.step) CWP.step = masterOuter;
   else CWP.stepTick = masterOuter;
  };

  if (CWP.step) CWP.step = step10aCombatAndCompanionMaster;
  else CWP.stepTick = step10aCombatAndCompanionMaster;
  setTimeout(installOutermostStep10A, 130);

  /* 10E. STEP 9B: STEEPER LV. 2-50 FARMING XP CURVE & AUTHORITATIVE DUNGEON / CAVE LEVEL GATES
   * - Lv.1 -> 2 stays brisk (100 XP) for Watch-Captain Vane's opening tutorial.
   * - Lv.2 -> 50 scales ~3.2x steeper so leveling across the Six Lands takes real roadside/quest/delve farming!
   * - Enforces strict Hero Level locks on Bell-Crypt Grotto (Lv.3+), The Sunken Reliquary (Lv.5+),
   *   Chantry of Silent Bells (Lv.8+), and all regional Caves/Dungeons/Grand Trials! */
  var INSTANCE_MIN_LV_MAP = {
   C_01_BELL_CRYPT_GROTTO: 3, 'C-01': 3,
   D_01_SUNKEN_RELIQUARY: 5,  'D-01': 5,
   D_03_CHANTRY_SILENT_BELLS: 8, 'D-03': 8,
   C_07_ASH_SLUICE_VAULT: 10, 'C-07': 10,
   C_02_SMOKED_COPPER_DELVE: 12, 'C-02': 12,
   D_02_SOLAR_CISTERN: 14, 'D-02': 14,
   C_08_GLASS_KILN_HOLLOW: 16, 'C-08': 16,
   C_03_SALT_WIND_CAVERN: 18, 'C-03': 18,
   D_04_FULGURITE_CRAG_KEEP: 20, 'D-04': 20,
   D_05_KURGAN_STORM_BARROW: 22, 'D-05': 22,
   C_04_BOG_LANTERN_HOLLOW: 24, 'C-04': 24,
   GT_01_FIRST_BELL_SANCTUM: 25, 'GT-01': 25,
   D_06_SONGSMITH_FOUNDRY: 26, 'D-06': 26,
   D_07_SUNKEN_ZIGGURAT: 28, 'D-07': 28,
   C_05_HRIM_CLAW_GROTTO: 32, 'C-05': 32,
   D_10_GLACIAL_BASTION: 34, 'D-10': 34,
   C_06_CORSAIR_TIDE_CAVE: 38, 'C-06': 38,
   D_12_ABYSSAL_SEA_VAULT: 40, 'D-12': 40,
   GT_03_RIME_TITAN_BASTION: 42, 'GT-03': 42,
   D_14_SMOKED_COPPER_CITADEL: 45, 'D-14': 45,
   GT_02_SOLAR_ASTROLABE: 48, 'GT-02': 48,
   D_15_FIRST_BELL_CATHEDRAL: 50, 'D-15': 50,
   GT_04_EIDOLON_APEX: 50, 'GT-04': 50
  };
  var INSTANCE_LABELS_MAP = {
   C_01_BELL_CRYPT_GROTTO: 'Bell-Crypt Grotto (Cave Delve)',
   D_01_SUNKEN_RELIQUARY: 'The Sunken Reliquary (4-Hero Dungeon)',
   D_03_CHANTRY_SILENT_BELLS: 'Chantry of Silent Bells (4-Hero Dungeon)',
   C_02_SMOKED_COPPER_DELVE: 'Smoked-Copper Delve (Cave)',
   D_02_SOLAR_CISTERN: 'Qadiran Solar Cistern (4-Hero Dungeon)',
   C_03_SALT_WIND_CAVERN: 'Salt-Wind Cavern (Cave)',
   D_04_FULGURITE_CRAG_KEEP: 'Fulgurite Crag Keep (4-Hero Dungeon)',
   C_04_BOG_LANTERN_HOLLOW: 'Bog-Lantern Hollow (Cave)',
   D_06_SONGSMITH_FOUNDRY: 'Songsmith Living-Iron Foundry (4-Hero Dungeon)',
   C_05_HRIM_CLAW_GROTTO: 'Hrim-Claw Ice Grotto (Cave)',
   D_10_GLACIAL_BASTION: 'Frostbridge Glacial Bastion (4-Hero Dungeon)',
   C_06_CORSAIR_TIDE_CAVE: 'Corsair Tide-Cave (Cave)',
   D_12_ABYSSAL_SEA_VAULT: 'Abyssal Sea-Bell Vault (4-Hero Dungeon)'
  };

  function computeSteeperXpRequired(lvNum) {
   var lv = Math.max(1, Math.min(50, Math.floor(Number(lvNum) || 1)));
   if (lv >= 50) return 999999;
   if (lv === 1) return 100;
   var d = lv - 2;
   return Math.round(360 + 275 * d + 28 * d * d);
  }
  Eng.xpRequiredForNextLevel = computeSteeperXpRequired;
  Eng.xpRequiredForLevel = computeSteeperXpRequired;

  /* Patch SaveStore XP grant methods so internal closures respect our steeper Lv.2-50 farming curve 1:1! */
  if (Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v100Step9bXpPatched) {
   var SSP = Eng.SaveStore.prototype;
   SSP.__v100Step9bXpPatched = true;
   var legacyOrigXpFn = function (lv) {
    var l = Math.max(1, Math.floor(Number(lv) || 1));
    if (l === 1) return 60;
    if (l === 2) return 150;
    return Math.round(180 + 55 * (l - 1) + 8.5 * (l - 1) * (l - 1));
   };
   /* Note: SaveStore's internal grantClassXp uses its own local closure xpRequired(lv).
    * By scaling incoming raw XP by (legacyOrigXpFn(curLv) / computeSteeperXpRequired(curLv)) AND exposing
    * getDisplayFarmingXp(cp) on SaveStore, actual level-up pacing AND the Purple XP Bar match 100%! */
   SSP.getFarmingXpProgress = function (classId) {
    var cid = classId || (this.profile && this.profile.activeClassId) || 'ironclad_vanguard';
    var cp = this.getClassProgress ? this.getClassProgress(cid) : { level: 1, xp: 0 };
    var lv = Math.max(1, Number(cp && cp.level) || 1);
    if (lv >= 50) return { level: 50, curXp: 0, reqXp: 0, pct: 100 };
    var internalReq = Math.max(1, legacyOrigXpFn(lv));
    var displayReq = computeSteeperXpRequired(lv);
    var ratio = Math.max(0, Math.min(0.999, (Number(cp && cp.xp) || 0) / internalReq));
    return {
     level: lv,
     curXp: Math.floor(ratio * displayReq),
     reqXp: displayReq,
     pct: Math.max(0, Math.min(100, Math.round(ratio * 100)))
    };
   };

   ['grantClassXp', 'grantXpToSingleClass'].forEach(function (fnName) {
    if (typeof SSP[fnName] === 'function' && !SSP[fnName].__v100Scaled) {
     var origGrant = SSP[fnName];
     var scaledGrant = function (classId, rawAmount) {
      var amt = Number(rawAmount) || 0;
      if (amt > 0 && !root.__v100InPartyXpFanout) {
       var cid = classId || (this.profile && this.profile.activeClassId) || 'ironclad_vanguard';
       var cp = this.getClassProgress ? this.getClassProgress(cid) : { level: 1 };
       var lv = Math.max(1, Number(cp && cp.level) || 1);
       if (lv < 50) {
        var scaleRatio = legacyOrigXpFn(lv) / Math.max(1, computeSteeperXpRequired(lv));
        amt = Math.max(1, Math.round(amt * scaleRatio));
       }
      }
      var wasFanout = root.__v100InPartyXpFanout;
      if (fnName === 'grantClassXp') root.__v100InPartyXpFanout = true;
      try {
       return origGrant.call(this, classId, amt);
      } finally {
       if (fnName === 'grantClassXp') root.__v100InPartyXpFanout = wasFanout;
      }
     };
     scaledGrant.__v100Scaled = true;
     SSP[fnName] = scaledGrant;
    }
   });
  }

  root.LFGCheckInstanceLevelGate = function (worldArg, instanceIdArg) {
   var wNow = worldArg || resolveActiveWorld();
   var ssNow = (wNow && wNow.saveStore) || resolveActiveSaveStore();
   var instId = String(instanceIdArg || (wNow && wNow.currentInstanceId) || 'D_01_SUNKEN_RELIQUARY');
   var reqLv = INSTANCE_MIN_LV_MAP[instId];
   if (!reqLv) {
    var upper = instId.toUpperCase();
    if (upper.indexOf('C_01') === 0 || upper.indexOf('C-01') === 0) reqLv = 3;
    else if (upper.indexOf('D_01') === 0 || upper.indexOf('D-01') === 0) reqLv = 5;
    else if (upper.indexOf('D_') === 0 || upper.indexOf('D-') === 0) reqLv = 5;
    else if (upper.indexOf('C_') === 0 || upper.indexOf('C-') === 0) reqLv = 3;
    else if (upper.indexOf('GT_') === 0 || upper.indexOf('GT-') === 0) reqLv = 25;
    else reqLv = 5;
   }
   var cid = (ssNow && ssNow.profile && ssNow.profile.activeClassId) || 'ironclad_vanguard';
   var cp = (ssNow && ssNow.getClassProgress) ? ssNow.getClassProgress(cid) : { level: 1 };
   var heroLv = Math.max(1, Number(cp && cp.level) || 1);
   var label = INSTANCE_LABELS_MAP[instId] || instId.replace(/^[CD]_\d+_/, '').replace(/_/g, ' ');
   return {
    allowed: heroLv >= reqLv,
    heroLv: heroLv,
    reqLv: reqLv,
    instanceId: instId,
    label: label
   };
  };

  if (typeof CWP.enterDungeon === 'function' && !CWP.enterDungeon.__v100LevelGated) {
   var origEnterDng = CWP.enterDungeon;
   var gatedEnterDng = function (beatIdx) {
    var instCheck = root.LFGCheckInstanceLevelGate(this, this.currentInstanceId || 'D_01_SUNKEN_RELIQUARY');
    if (!instCheck.allowed) {
     var lockMsg = '[LOCKED -- REQUIRES LV.' + instCheck.reqLv + '+] ' + instCheck.label + ' unlocks at Hero Lv.' + instCheck.reqLv + ' (you are Lv.' + instCheck.heroLv + '). Farm roadside packs & quests first!';
     var tEl = typeof document !== 'undefined' ? document.getElementById('combat-toast') : null;
     if (tEl) {
      tEl.textContent = lockMsg;
      tEl.style.display = 'block';
     }
     var pgStatus = typeof document !== 'undefined' ? document.getElementById('pg-coop-status') : null;
     if (pgStatus && isStartMenuOpen()) {
      pgStatus.textContent = lockMsg;
      pgStatus.style.color = '#fca5a5';
     }
     return false;
    }
    return origEnterDng.apply(this, arguments);
   };
   gatedEnterDng.__v100LevelGated = true;
   CWP.enterDungeon = gatedEnterDng;
  }

  /* Update Start Menu Direct Sunken Reliquary Button label with Lv.5+ badge */
  if (typeof document !== 'undefined') {
   var pgDngBtn = document.getElementById('pg-direct-dungeon-btn');
   if (pgDngBtn && pgDngBtn.textContent.indexOf('Lv.5') === -1) {
    pgDngBtn.textContent = 'Sunken Reliquary (Lv.5+)';
   }
  }
 }

 /* 10D. VF6-09 FIX: Camera Near-Sphere (<1.45m Hide / 1.45m..2.75m Smooth Fade) on Non-Local Rigs */
 function applyCameraNearSphereGuardToNonLocalRigs(scene, camera) {
  if (!scene || !camera || !camera.position || isStartMenuOpen()) return;
  var cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;

  /* STEP 10A: 70ms Warm-White Emissive Hit-Flash on Enemy Rigs When YOUR Attacks Land! */
  var wFlash = resolveActiveWorld();
  var flashById = {};
  var nowFlMs = Date.now();
  if (wFlash && Array.isArray(wFlash.enemies)) {
   for (var fei = 0; fei < wFlash.enemies.length; fei++) {
    var fen = wFlash.enemies[fei];
    if (fen && (fen.__v100PlayerHitFlashUntilMs || 0) > nowFlMs) {
     flashById[fen.id] = true;
    }
   }
  }

  for (var i = 0; i < scene.children.length; i++) {
   var top = scene.children[i];
   if (!top) continue;
   var list = (top.userData && (top.userData.classId || top.userData.isEnemy || top.userData.monsterId || top.userData.__v100GlbMonster))
    ? [top]
    : (top.children || []);
   for (var k = 0; k < list.length; k++) {
    var rig = list[k];
    if (!rig || !rig.position || !rig.userData) continue;
    if (rig.userData.isLocalHero) continue;
    var isCharRig = !!(rig.userData.classId || rig.userData.isEnemy || rig.userData.unitType === 'ENEMY' || rig.userData.unitType === 'NPC' || rig.userData.__v100GlbMonster || rig.userData.__v100Phase2GlbRig);
    if (!isCharRig) continue;

    /* Apply or restore 70ms Player-Hit Emissive Flash on Enemy Meshes */
    var rigEid = rig.userData.entityId || rig.userData.enemyId || rig.userData.id || '';
    var wantFlash = !!(rigEid && flashById[rigEid]);
    if (wantFlash || rig.userData.__v100HitFlashing) {
     rig.userData.__v100HitFlashing = wantFlash;
     rig.traverse(function (node) {
      if (!node || !node.isMesh || !node.material) return;
      var mats = Array.isArray(node.material) ? node.material : [node.material];
      for (var mfi = 0; mfi < mats.length; mfi++) {
       var mt = mats[mfi];
       if (!mt || !mt.emissive) continue;
       if (wantFlash) {
        if (mt.__v100SavedEmHex === undefined) {
         mt.__v100SavedEmHex = mt.emissive.getHex();
         mt.__v100SavedEmInt = (mt.emissiveIntensity !== undefined) ? mt.emissiveIntensity : 1.0;
        }
        mt.emissive.setHex(0xfff1c2);
        mt.emissiveIntensity = 0.85;
       } else if (mt.__v100SavedEmHex !== undefined) {
        mt.emissive.setHex(mt.__v100SavedEmHex);
        mt.emissiveIntensity = mt.__v100SavedEmInt;
       }
      }
     });
    }

    /* Skip rigs intentionally hidden by death or zone logic */
    if (!rig.visible && !rig.userData.__v100HiddenByNearCam) continue;

    var dCam = Math.hypot(rig.position.x - cx, (rig.position.y + 1.05) - cy, rig.position.z - cz);
    if (dCam < 1.55) {
     rig.visible = false;
     rig.userData.__v100HiddenByNearCam = true;
    } else {
     if (rig.userData.__v100HiddenByNearCam) {
      rig.visible = true;
      rig.userData.__v100HiddenByNearCam = false;
     }
     var fMats = rig.userData.fadeMaterials;
     if (Array.isArray(fMats) && fMats.length > 0) {
      var nearAlpha = dCam < 2.85 ? Math.max(0.18, (dCam - 1.55) / 1.30) : 1.0;
      var wasNearFaded = !!rig.userData.__v100NearFaded;
      if (nearAlpha < 0.99 || wasNearFaded) {
       rig.userData.__v100NearFaded = (nearAlpha < 0.99);
       var w = resolveActiveWorld();
       var combatCap = (w && w.inCombat && rig.userData.classId && !rig.userData.isLocalHero) ? 0.35 : 1.0;
       var finalOp = Math.min(combatCap, nearAlpha);
       for (var mi = 0; mi < fMats.length; mi++) {
        var mat = fMats[mi];
        if (!mat) continue;
        var needTrans = finalOp < 0.99;
        if (mat.transparent !== needTrans) { mat.transparent = needTrans; mat.needsUpdate = true; }
        mat.opacity = finalOp;
       }
      }
     }
    }
   }
  }
 }

 function bootPhase1Master() {
 injectPhase1Styles();
 calibrateOpenWorldPalettes();
 installJoystickAndTurntableFixes();
 wireTurntableSpinButtonsIfPresent();
 mountQuickBrightnessAndStickControls();
 installDirect3dNpcTapRaycaster();
 installQuestDialogueBgmDucking();
 installUnifiedContextAndHudProtection();
 installOverlandDetectionLockGuards();
 installVf6DodgePatrolAndCameraGuards();
 installSkillsTomeBarSwitcherAndFullRespec();
 ensureCustomSquadNamingBarOnStartMenu();
 hookWorldRenderLoop();
 var wm = p1State.worldMgr || (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr);
 if (wm && wm.lastZoneMode === 'CAMP' && wm.lastWorldGroup && wm.lastScene) {
 wm.buildZone(wm.lastWorldGroup, wm.lastScene, 'CAMP');
 }
 requestAnimationFrame(stepTurntableCoastLoop);
 }

 root.LFGPhase1Master = {
  version: '1.0.6-STEP10A',
  state: p1State,
  tryRaycast3dNpcTap: tryRaycast3dNpcTap
 };

 calibrateOpenWorldPalettes();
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
