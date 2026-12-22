/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 PHASE 2.3 MASTER CONTROLS, LIGHTING, CAMERA, CONTEXT & HUD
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
 allyProjVec: null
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
 if (previewMesh && previewMesh.rotation) {
 previewMesh.rotation.y = p1State.ttYaw;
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
 var pm = findLocalPreviewMeshInScene(p1State.scene);
 var w = resolveActiveWorld();
 var h = w && w.getLocalHero ? w.getLocalHero() : null;
 if (pm && pm.rotation) {
 p1State.ttYaw = pm.rotation.y || 0;
 p1State.ttYawInitialized = true;
 } else if (h) {
 p1State.ttYaw = h.yaw || 0;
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

 /* Capture-phase Pointer Events cover Mouse, Pen, and Modern Mobile Touch */
 ttEl.addEventListener('pointerdown', function (e) {
 if (!isStartMenuOpen()) return;
 if (e.target && e.target.closest && e.target.closest('button, input, select, a')) return;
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
 '#party-frames { display: none !important; }',
 '#enemy-plates-layer, #v085-pooled-overhead-layer .enemy-oh-plate { display: none !important; }',
 '@media (max-width: 960px) {',
 '  #pregame-start-screen { padding: 8px 10px !important; gap: 8px !important; }',
 '  #pregame-start-screen .pg-col { width: min(276px, 33.5vw) !important; padding: 8px 9px !important; }',
 '}',
 '@media (max-width: 720px) {',
 '  #pregame-start-screen .pg-col { width: min(236px, 34vw) !important; padding: 7px !important; }',
 '}',
 '#party-frames-wrap { top: 44px !important; left: 10px !important; width: 170px !important; z-index: 8 !important; }',
 'body.v086-boss-hud-up #party-frames-wrap { top: 94px !important; }',
 '#v100-clean-party-list { display: flex; flex-direction: column; gap: 4px; pointer-events: auto; }',
 '.v100-party-card {',
 ' background: rgba(11, 10, 22, 0.90); border: 1px solid rgba(148,163,184,0.35); border-radius: 7px;',
 ' padding: 3px 6px; cursor: pointer;',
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

 /* 4. Painted Gear Item Thumbnails */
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

 /* 5A. Non-Flickering CSS-Grid Party List */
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

 /* 5B. Ensure no stale Phase 1 backgroundImage masks v086's 96+ unique custom SVG medallions */
 var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
 for (var bi = 0; bi < btns.length; bi++) {
 if (btns[bi].dataset.v100PaintKey) {
 delete btns[bi].dataset.v100PaintKey;
 btns[bi].style.backgroundImage = '';
 }
 }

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
 var plateCandidates = [];
 var proj = new THREE.Vector3();

 for (var i = 0; i < w.enemies.length; i++) {
 var en = w.enemies[i];
 if (!en || en.hp <= 0) continue;
 var ex = en._renderX !== undefined ? en._renderX : (en.x || 0);
 var ez = en._renderZ !== undefined ? en._renderZ : (en.z || 0);
 var dHero = lh ? Math.hypot(ex - (lh.x || 0), ez - (lh.z || 0)) : 0;
 var isTargeted = (w.selectedUnitId === en.id || w.hardLockedEnemyId === en.id);

 /* Subtle ground threat ring within 22m (or 28m if targeted/boss) */
 if (dHero <= (isTargeted || en.isBoss ? 28.0 : 22.0)) {
 seenRings[en.id] = true;
 var ring = p1State.enemyRingPool[en.id];
 if (!ring) {
 var rRad = en.isBoss ? 1.32 : 0.72;
 ring = new THREE.Mesh(
 new THREE.RingGeometry(rRad * 0.85, rRad, 28),
 new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false })
 );
 ring.rotation.x = -Math.PI / 2;
 p1State.enemyRingsGrp.add(ring);
 p1State.enemyRingPool[en.id] = ring;
 }
 var gy = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight) ? OW.getWalkableSurfaceHeight(regId, ex, ez) : 0;
 ring.position.set(ex, gy + 0.05, ez);
 var pulse = 1.0 + Math.sin(clockSec * 3.8 + i) * 0.045;
 ring.scale.set(pulse, pulse, 1);
 ring.material.color.setHex(isTargeted ? 0xfacc15 : 0xef4444);
 ring.material.opacity = isTargeted ? 0.82 : 0.46;
 ring.visible = true;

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

 /* Sort by priority and display at most 4 plates with screen-space anti-overlap spacing */
 plateCandidates.sort(function (a, b) { return b.prio - a.prio; });
 var usedPlates = 0;
 var placedCoords = [];

 for (var ci = 0; ci < plateCandidates.length && usedPlates < 4 && usedPlates < p1State.enemyPlatePool.length; ci++) {
 var c = plateCandidates[ci];
 var eObj = c.en;
 var sFactor = Math.max(0.8, Math.min(1.55, Number(eObj.scale) || 1.0));
 var headH = c.gy + (eObj.isBoss ? 2.35 : 1.98) * sFactor;
 proj.set(c.ex, headH, c.ez).project(camera);
 if (proj.z < -1.0 || proj.z > 1.0) continue;

 var sx = (proj.x * 0.5 + 0.5) * window.innerWidth;
 var sy = (-proj.y * 0.5 + 0.5) * window.innerHeight;
 if (sx < -60 || sx > window.innerWidth + 60 || sy < 16 || sy > window.innerHeight - 16) continue;

 /* Prevent stacked red wall: nudge or skip overlapping background plates */
 var skipOverlap = false;
 for (var pk = 0; pk < placedCoords.length; pk++) {
 if (Math.abs(sx - placedCoords[pk].x) < 108 && Math.abs(sy - placedCoords[pk].y) < 28) {
 if (c.isTargeted || eObj.isBoss) {
 sy = placedCoords[pk].y - 30;
 } else {
 skipOverlap = true;
 break;
 }
 }
 }
 if (skipOverlap) continue;
 placedCoords.push({ x: sx, y: sy });

 var distScale = c.isTargeted ? 1.0 : Math.max(0.82, Math.min(0.96, 1.04 - c.dHero * 0.01));
 var plEl = p1State.enemyPlatePool[usedPlates++];
 plEl.dataset.eid = eObj.id;
 plEl.classList.toggle('boss', !!eObj.isBoss);
 plEl.classList.toggle('targeted', !!c.isTargeted);
 plEl.style.display = 'block';
 plEl.style.transform = 'translate3d(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px,0) translate(-50%,-100%) scale(' + distScale.toFixed(2) + ')';
 var pct = Math.max(0, Math.round((eObj.hp / Math.max(1, eObj.maxHp)) * 100));
 var nmSpan = plEl.querySelector('.en-nm');
 var pcSpan = plEl.querySelector('.en-pct');
 var flDiv = plEl.querySelector('.v100-en-fill');
 var cleanNm = String(eObj.name || 'Hostile');
 if (nmSpan.textContent !== cleanNm) nmSpan.textContent = cleanNm;
 var pctStr = pct + '%';
 if (pcSpan.textContent !== pctStr) pcSpan.textContent = pctStr;
 flDiv.style.width = pctStr;
 }

 Object.keys(p1State.enemyRingPool).forEach(function (k) {
 if (!seenRings[k]) p1State.enemyRingPool[k].visible = false;
 });
 for (var u = usedPlates; u < p1State.enemyPlatePool.length; u++) {
 p1State.enemyPlatePool[u].style.display = 'none';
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

   /* Apply authoritative Start Menu Turntable yaw directly to preview mesh right before WebGL render! */
   if (menuOpen && scene) {
    var pm = findLocalPreviewMeshInScene(scene);
    if (pm && pm.rotation) {
     var curCls = pm.userData && pm.userData.classId ? String(pm.userData.classId) : '';
     if (curCls && p1State.ttLastClassId && curCls !== p1State.ttLastClassId) {
      p1State.ttYaw = 0;
      p1State.ttVelYaw = 0;
     }
     if (curCls) p1State.ttLastClassId = curCls;
     if (!p1State.ttYawInitialized) {
      p1State.ttYaw = pm.rotation.y || 0;
      p1State.ttYawInitialized = true;
     }
     pm.rotation.y = p1State.ttYaw;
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

   /* Re-assert preview mesh yaw after prevRender in case an inner render hook overwrote mesh.rotation.y */
   if (menuOpen && scene && p1State.ttYawInitialized) {
    var pmPost = findLocalPreviewMeshInScene(scene);
    if (pmPost && pmPost.rotation) {
     pmPost.rotation.y = p1State.ttYaw;
    }
   }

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
 function ensureTerrainGroundedFctCallback(w) {
  if (!w || !w.callbacks || w.callbacks.__v100TerrainFctWrapped) return;
  if (typeof w.callbacks.onFct !== 'function') return;
  w.callbacks.__v100TerrainFctWrapped = true;
  var prevOnFct = w.callbacks.onFct;
  w.callbacks.onFct = function (xOrEv, y, z, text, color, kind) {
   var OW = root.LFGOpenWorld;
   if (w.zone === 'CAMP' && OW && typeof OW.getWalkableSurfaceHeight === 'function') {
    var regId = w.currentRegionId || (OW.state && OW.state.activeRegionId) || 'REG_01_ASHENHOLD_BASIN';
    var offX = (OW.state && OW.state.inShiftedStep) ? (OW.state.shiftOffX || 0) : 0;
    var offZ = (OW.state && OW.state.inShiftedStep) ? (OW.state.shiftOffZ || 0) : 0;
    if (xOrEv && typeof xOrEv === 'object') {
     var tx = (Number(xOrEv.x) || 0) + offX;
     var tz = (Number(xOrEv.z) || 0) + offZ;
     var gy = OW.getWalkableSurfaceHeight(regId, tx, tz);
     if (Number.isFinite(gy) && !xOrEv.__v100Yifted) {
      var clonedEv = Object.assign({}, xOrEv, {
       y: (xOrEv.y !== undefined ? Number(xOrEv.y) : 1.5) + gy,
       __v100Yifted: true
      });
      return prevOnFct.call(this, clonedEv, y, z, text, color, kind);
     }
    } else if (typeof xOrEv === 'number') {
     var gyNum = OW.getWalkableSurfaceHeight(regId, xOrEv + offX, (Number(z) || 0) + offZ);
     if (Number.isFinite(gyNum)) {
      return prevOnFct.call(this, xOrEv, (y !== undefined ? Number(y) : 1.5) + gyNum, z, text, color, kind);
     }
    }
   }
   return prevOnFct.apply(this, arguments);
  };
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

 function bootPhase1Master() {
 injectPhase1Styles();
 calibrateOpenWorldPalettes();
 installJoystickAndTurntableFixes();
 wireTurntableSpinButtonsIfPresent();
 mountQuickBrightnessAndStickControls();
  installDirect3dNpcTapRaycaster();
  installQuestDialogueBgmDucking();
 installUnifiedContextAndHudProtection();
 hookWorldRenderLoop();
 var wm = p1State.worldMgr || (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr);
 if (wm && wm.lastZoneMode === 'CAMP' && wm.lastWorldGroup && wm.lastScene) {
 wm.buildZone(wm.lastWorldGroup, wm.lastScene, 'CAMP');
 }
 requestAnimationFrame(stepTurntableCoastLoop);
 }

 root.LFGPhase1Master = {
  version: '1.0.0-P2.3',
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
