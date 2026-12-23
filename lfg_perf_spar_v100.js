/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.2 STEP 12A: PIXEL 9 PRO 60 FPS GPU & DOM
 * DE-LAG, START MENU SCROLL & HERO CARD FIX, BOOT 1V1 SPAR SANITIZER,
 * COURTYARD COLLIDER HARDENING & OOC RETICLE CLEANUP (VIDEO FEEDBACK 11)
 * File: lfg_perf_spar_v100.js
 * Architecture: Crash-Safe Modular Overlay (PB-GAME-POLISH-001, DEC-070, DEC-122)
 *
 * Implements All Step 11A + Step 12A Launch Performance & Bugfix Directives:
 * 1. Pixel 9 Pro 60 FPS Single-Pass GPU & DOM De-Lag:
 * - Bypasses multi-pass EffectComposer + UnrealBloomPass on mobile/touch
 * devices (and whenever graphicsPreset !== 'ULTRA'), rendering directly via
 * single-pass WebGLRenderer and capping mobile DPR at <= 1.35.
 * - Blocks hidden 60 Hz innerHTML thrashing on #enemy-plates-layer and
 * #ally-overhead-layer (eliminates ~2,400 hidden DOM div parses/sec in
 * lfg_render_hud.js!) alongside #party-frames.
 * - Sleeps closed-menu background polling (stops 10 Hz Relic Codex profile
 * rescans, stops Hybrid's 95ms Tome tile re-insertion fight, and skips 2D
 * Mini-Map canvas redraws while the Mini-Map is collapsed in combat).
 * - 3-Band Monster & Town NPC SkinnedMesh + Shadow Distance LOD + Smooth
 * 60 FPS Enemy Walk Speed & Shortest-Angle Yaw Slerp.
 * 2. Start Menu Scroll Unlock, "Arcane Magus" Card Fit & Single Full Screen Btn:
 * - Applies flex-shrink: 0 to all .pg-col cards so Flexbox never squishes
 * #pg-origin-box instead of overflowing into smooth vertical touch-scroll.
 * - Formats #pg-hero-list class buttons as clean, non-clipping cards so
 * "Arcane Magus" and role badges never wrap off-screen.
 * - Hides the duplicate bottom #pg-fullscreen-btn when the top button exists.
 * 3. Boot & Checkpoint 1v1 Spar Sanitizer + Complete 1v1 Spar Lifecycle:
 * - Strips any saved spar_champion_* / isFriendlySparPartner entities during
 * restoreLiveWorldFromSave, boot, and captureLiveWorldCheckpoint so a
 * reload NEVER spawns the player trapped inside a stale 1v1 duel!
 * 4. Courtyard Collider Verification & Out-of-Combat Lock Bracket Cleanup:
 * - Ensures physical City Estate Doors & Courtyard structures stay solid and
 * suppresses legacy 3D lockBracketSprite / lockRingFloor out of combat.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_PERF_SPAR_V100_APPLIED__) return;
 root.__LFG_PERF_SPAR_V100_APPLIED__ = true;

 var s11a = {
 world: null,
 saveStore: null,
 lodNearMeters: 28.0,
 lodMidMeters: 52.0,
 lodHideMeters: 84.0,
 midStepIntervalSec: 0.068,
 lastCompassKey: '',
 sparBannerEl: null,
 bootSparSanitized: false,
 estateCollidersSyncedForReg: '',
 stats: {
 monstersFull60: 0,
 monstersMid15: 0,
 monstersCulled: 0,
 bloomBypassed: false
 }
 };

 function isMobileOrTouchViewport() {
 if (!root) return false;
 var hasTouch = ('ontouchstart' in root) || (root.navigator && Number(root.navigator.maxTouchPoints) > 0);
 var smallSide = Math.min(Number(root.innerWidth) || 1920, Number(root.innerHeight) || 1080);
 return !!(hasTouch && smallSide <= 1120);
 }

 function resolveWorld() {
 if (s11a.world) return s11a.world;
 var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
 var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
 var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
 var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
 s11a.world = c1 || c2 || c3 || c4 || null;
 if (s11a.world && s11a.world.saveStore && !s11a.saveStore) {
 s11a.saveStore = s11a.world.saveStore;
 }
 return s11a.world;
 }

 function resolveSaveStore() {
 if (s11a.saveStore) return s11a.saveStore;
 var w = resolveWorld();
 if (w && w.saveStore) {
 s11a.saveStore = w.saveStore;
 return s11a.saveStore;
 }
 var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
 s11a.saveStore = s1 || null;
 return s11a.saveStore;
 }

 function showToast(msg) {
 if (typeof document === 'undefined' || !msg) return;
 var el = document.getElementById('combat-toast');
 if (!el) return;
 el.textContent = msg;
 el.style.display = 'block';
 }

 function shortestAngleDelta(fromRad, toRad) {
 var d = ((toRad - fromRad + Math.PI) % (Math.PI * 2));
 if (d < 0) d += Math.PI * 2;
 return d - Math.PI;
 }

 function shortestAngleLerp(fromRad, toRad, alpha) {
 if (!Number.isFinite(fromRad)) return Number(toRad) || 0;
 if (!Number.isFinite(toRad)) return fromRad;
 return fromRad + shortestAngleDelta(fromRad, toRad) * Math.max(0, Math.min(1, alpha));
 }

 function setRigShadowCasting(rigRoot, wantShadow) {
 if (!rigRoot || !rigRoot.userData) return;
 var flag = !!wantShadow;
 if (rigRoot.userData.__v110ShadowEnabled === flag) return;
 rigRoot.userData.__v110ShadowEnabled = flag;
 if (typeof rigRoot.traverse === 'function') {
 rigRoot.traverse(function (n) {
 if (n && (n.isMesh || n.isSkinnedMesh) && !(n.userData && n.userData.__lfgIgnoreBounds)) {
 n.castShadow = flag;
 }
 });
 }
 }

 /* ==========================================================================
 * 1. 60 FPS SMOOTH ENEMY WALK + YAW SLERP + DISTANCE ANIMATION/SHADOW LOD
 * ========================================================================== */
 function installMonsterAndNpcAnimationLod() {
 var Models = root.LFGModels;
 if (!Models || Models.__v110AnimLodPatched) return;
 Models.__v110AnimLodPatched = true;

 var prevAnimMonster = Models.animateMonster;
 var prevAnimHero = Models.animateHero;

 if (typeof prevAnimMonster === 'function') {
 Models.animateMonster = function (mesh, enemy, activeTelegraphs, clockTime, dt, camera) {
 if (!mesh || !enemy) return prevAnimMonster.apply(this, arguments);
 var ud = mesh.userData || (mesh.userData = {});
 var stepDt = Math.min(0.06, Math.max(0.001, Number(dt) || 0.016));
 var w = resolveWorld();
 var lh = (w && w.getLocalHero) ? w.getLocalHero() : null;

 var ex = Number.isFinite(enemy._renderX) ? enemy._renderX : (Number(enemy.x) || mesh.position.x || 0);
 var ez = Number.isFinite(enemy._renderZ) ? enemy._renderZ : (Number(enemy.z) || mesh.position.z || 0);
 var hx = lh ? (Number.isFinite(lh._renderX) ? lh._renderX : (Number(lh.x) || 0)) : 0;
 var hz = lh ? (Number.isFinite(lh._renderZ) ? lh._renderZ : (Number(lh.z) || 0)) : 0;
 var distHero = Math.hypot(ex - hx, ez - hz);

 var isUrgent = !!(
 enemy.__v090Aggroed ||
 enemy.isFriendlySparPartner ||
 enemy.__v100SparPartner ||
 (w && w.zone === 'DUNGEON') ||
 (w && w.inCombat && (w.selectedUnitId === enemy.id || w.hardLockedEnemyId === enemy.id))
 );

 if (!isUrgent && distHero > s11a.lodMidMeters) {
 s11a.stats.monstersCulled++;
 setRigShadowCasting(mesh, false);
 mesh.visible = (distHero <= s11a.lodHideMeters);
 return;
 }
 if (!mesh.visible && enemy.hp > 0) mesh.visible = true;

 var targetYaw = Number.isFinite(enemy.yaw) ? enemy.yaw : mesh.rotation.y;
 if (!Number.isFinite(ud.__v110SmoothYaw) || Math.abs(shortestAngleDelta(ud.__v110SmoothYaw, targetYaw)) > 2.6) {
 ud.__v110SmoothYaw = Number.isFinite(enemy.prevYaw) ? enemy.prevYaw : targetYaw;
 } else {
 ud.__v110SmoothYaw = shortestAngleLerp(ud.__v110SmoothYaw, targetYaw, Math.min(1.0, stepDt * 13.5));
 }
 mesh.rotation.y = ud.__v110SmoothYaw;

 var hasPhysicsVel = (enemy.vx !== undefined && enemy.vz !== undefined && Number.isFinite(enemy.vx) && Number.isFinite(enemy.vz));
 var truePhysSpd = hasPhysicsVel ? Math.hypot(enemy.vx, enemy.vz) : 0;
 if (hasPhysicsVel) {
 ud.__prevWorldX = ex;
 ud.__prevWorldZ = ez;
 if (!Number.isFinite(ud.__smoothSpd)) ud.__smoothSpd = truePhysSpd;
 else {
 var rate = truePhysSpd > ud.__smoothSpd ? 12.0 : 9.0;
 ud.__smoothSpd += (truePhysSpd - ud.__smoothSpd) * Math.min(1.0, stepDt * rate);
 if (ud.__smoothSpd < 0.06) ud.__smoothSpd = 0;
 }
 }

 if (!isUrgent && distHero > s11a.lodNearMeters) {
 s11a.stats.monstersMid15++;
 setRigShadowCasting(mesh, false);
 ud.__v110MidAccumDt = (ud.__v110MidAccumDt || 0) + stepDt;
 if (ud.__v110MidAccumDt < s11a.midStepIntervalSec) {
 return;
 }
 var batchedDt = Math.min(0.09, ud.__v110MidAccumDt);
 ud.__v110MidAccumDt = 0;
 var outMid = prevAnimMonster.call(this, mesh, enemy, activeTelegraphs, clockTime, batchedDt, camera);
 mesh.rotation.y = ud.__v110SmoothYaw;
 return outMid;
 }

 s11a.stats.monstersFull60++;
 ud.__v110MidAccumDt = 0;
 setRigShadowCasting(mesh, distHero <= 22.0 || !!enemy.isBoss);
 var outNear = prevAnimMonster.apply(this, arguments);
 mesh.rotation.y = ud.__v110SmoothYaw;
 return outNear;
 };
 }

 if (typeof prevAnimHero === 'function') {
 Models.animateHero = function (mesh, hero, clockTime, dt) {
 if (mesh && hero && !hero.isLocal) {
 var w = resolveWorld();
 var isPartyMember = !!(w && Array.isArray(w.party) && w.party.indexOf(hero) >= 0);
 if (!isPartyMember && w && w.zone === 'CAMP') {
 var lh = w.getLocalHero ? w.getLocalHero() : null;
 if (lh) {
 var dNpc = Math.hypot((hero.x || mesh.position.x || 0) - (lh.x || 0), (hero.z || mesh.position.z || 0) - (lh.z || 0));
 setRigShadowCasting(mesh, dNpc <= 20.0);
 if (dNpc > 42.0) {
 var udN = mesh.userData || (mesh.userData = {});
 udN.__v110NpcSkip = ((udN.__v110NpcSkip || 0) + 1) % 6;
 if (udN.__v110NpcSkip !== 0) return;
 }
 }
 }
 }
 return prevAnimHero.apply(this, arguments);
 };
 }
 }

 /* ==========================================================================
 * 2. PIXEL 9 PRO SINGLE-PASS GPU BLOOM BYPASS, HIDDEN 60 HZ DOM WRITE BLOCKER,
 * START MENU SCROLL + "ARCANE MAGUS" FIT & SINGLE FULL-SCREEN BUTTON
 * ========================================================================== */
 function guardHiddenLegacyContainerInnerHtml(elId, activeReplacementCheckFn) {
 if (typeof document === 'undefined') return;
 var el = document.getElementById(elId);
 if (!el || el.__v12aNoopGuarded) return;
 el.__v12aNoopGuarded = true;
 try {
 var protoDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML');
 if (protoDesc && protoDesc.set && protoDesc.get) {
 var clearedOnce = false;
 Object.defineProperty(el, 'innerHTML', {
 configurable: true,
 get: function () { return protoDesc.get.call(this); },
 set: function (val) {
 if (!activeReplacementCheckFn || activeReplacementCheckFn()) {
 if (!clearedOnce) {
 protoDesc.set.call(this, '');
 clearedOnce = true;
 }
 return;
 }
 clearedOnce = false;
 protoDesc.set.call(this, val);
 }
 });
 }
 } catch (_) {}
 }

 function formatStartMenuHeroCardsAndButtons() {
 if (typeof document === 'undefined') return;
 /* 1. Hide duplicate bottom #pg-fullscreen-btn when top #v100-pg-top-fs-btn is mounted */
 var topFs = document.getElementById('v100-pg-top-fs-btn');
 var botFs = document.getElementById('pg-fullscreen-btn');
 if (topFs && botFs && botFs.style.display !== 'none') {
 botFs.style.display = 'none';
 }

 /* 2. Format #pg-hero-list buttons so "Arcane Magus" & role tags never clip or overflow on narrow phone columns! */
 var heroBox = document.getElementById('pg-hero-list');
 if (!heroBox) return;
 var btns = heroBox.querySelectorAll('[data-pickclass]');
 for (var i = 0; i < btns.length; i++) {
 var b = btns[i];
 if (b.dataset.v12aFormatted === '1') continue;
 var spans = b.querySelectorAll('span');
 if (spans.length >= 2) {
 var rawTitle = String(spans[0].textContent || '').trim();
 var lvTxt = String(spans[spans.length - 1].textContent || 'Lv.1').trim();
 var m = rawTitle.match(/^(.+?)\s*\((.+)\)$/);
 b.dataset.v12aFormatted = '1';
 b.style.cssText = 'display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px;width:100%;min-width:0;text-align:left;';
 if (m) {
 var clsNm = m[1].trim();
 var roleNm = m[2].trim();
 b.innerHTML =
 '<span style="display:flex;flex-direction:column;min-width:0;flex:1;line-height:1.2;">' +
 '<strong style="font-size:11.2px;color:#fffbeb;white-space:normal;word-break:normal;overflow-wrap:anywhere;">' + clsNm.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</strong>' +
 '<span style="font-size:9.1px;color:#93c5fd;font-weight:700;">' + roleNm.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>' +
 '</span>' +
 '<span class="pill" style="flex-shrink:0;color:#fde047;border-color:rgba(250,204,21,0.45);font-size:9.5px;padding:2px 6px;">' + lvTxt.replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</span>';
 }
 }
 }
 }

 function installStep12aStylesAndDomDeThrash() {
 if (typeof document !== 'undefined' && document.head && !document.getElementById('lfg-v120-step12a-styles')) {
 var st = document.createElement('style');
 st.id = 'lfg-v120-step12a-styles';
 st.textContent = [
 'body #combat-toast { z-index: 35 !important; pointer-events: none !important; }',
 '#v100-end-spar-banner {',
 ' position: fixed; top: 118px; left: 50%; transform: translateX(-50%);',
 ' z-index: 16; display: none; align-items: center; gap: 8px;',
 ' background: linear-gradient(180deg, rgba(30,16,38,0.96), rgba(14,10,24,0.98));',
 ' border: 1.5px solid #facc15; border-radius: 12px; padding: 5px 12px;',
 ' box-shadow: 0 6px 20px rgba(0,0,0,0.85); pointer-events: auto;',
 '}',
 '#v100-end-spar-banner.active { display: inline-flex; }',

 /* STEP 12A START MENU FIX: Prevent Flexbox from squishing #pg-origin-box & unlock smooth vertical touch scroll! */
 '#pregame-start-screen {',
 ' height: 100dvh !important; max-height: 100dvh !important; align-items: stretch !important;',
 ' padding: max(8px, env(safe-area-inset-top, 8px)) max(10px, env(safe-area-inset-right, 10px)) max(8px, env(safe-area-inset-bottom, 8px)) max(10px, env(safe-area-inset-left, 10px)) !important;',
 '}',
 '#pregame-start-screen .pg-col {',
 ' display: flex !important; flex-direction: column !important;',
 ' height: calc(100dvh - 18px) !important; max-height: calc(100dvh - 18px) !important;',
 ' overflow-y: auto !important; overflow-x: hidden !important;',
 ' -webkit-overflow-scrolling: touch !important; touch-action: pan-y !important;',
 ' overscroll-behavior-y: contain !important;',
 '}',
 '#pregame-start-screen .pg-col > * {',
 ' flex-shrink: 0 !important; min-width: 0 !important;',
 '}',
 '#pregame-start-screen #pg-hero-list { display: flex !important; flex-direction: column !important; gap: 5px !important; flex-shrink: 0 !important; }',
 '#pregame-start-screen #pg-origin-box {',
 ' flex-shrink: 0 !important; height: auto !important; min-height: fit-content !important;',
 ' margin-bottom: 10px !important;',
 '}',
 '#pregame-start-screen #pg-origin-story {',
 ' white-space: normal !important; overflow: visible !important; display: block !important; line-height: 1.42 !important;',
 '}',
 '@media (max-width: 960px) {',
 ' #pregame-start-screen .pg-col { width: min(296px, 36.5vw) !important; padding: 9px 10px !important; }',
 '}',
 '@media (max-width: 740px) {',
 ' #pregame-start-screen .pg-col { width: min(266px, 38vw) !important; padding: 8px 9px !important; }',
 '}'
 ].join('\n');
 document.head.appendChild(st);
 }

 /* Block ALL 3 hidden legacy 20-60 Hz DOM rebuild sinks (#party-frames, #enemy-plates-layer, #ally-overhead-layer)! */
 guardHiddenLegacyContainerInnerHtml('party-frames', function () {
 return !!document.getElementById('v100-clean-party-list');
 });
 guardHiddenLegacyContainerInnerHtml('enemy-plates-layer', function () {
 return true; /* Always superseded by pooled #v100-enemy-plates-root */
 });
 guardHiddenLegacyContainerInnerHtml('ally-overhead-layer', function () {
 return true; /* Always superseded by pooled #v100-ally-emblem-oh-layer */
 });

 /* Memoize Compass updates AND skip 2D Minimap Canvas redraws while Minimap is collapsed in combat! */
 var VC = root.LFGVfxCompass;
 if (VC && typeof VC.updateOpenWorldCompassAndMapGps === 'function' && !VC.__v110CompassMemoPatched) {
 VC.__v110CompassMemoPatched = true;
 var origUpdateCompass = VC.updateOpenWorldCompassAndMapGps;
 var lastForceMs = 0;
 VC.updateOpenWorldCompassAndMapGps = function () {
 var w = resolveWorld();
 var lh = w && w.getLocalHero ? w.getLocalHero() : null;
 var cam = VC.state && VC.state.camera;
 var mapModal = typeof document !== 'undefined' ? document.getElementById('v086-world-map-modal') : null;
 var mapOpen = !!(mapModal && mapModal.classList.contains('active'));
 var now = Date.now();

 if (lh && cam && cam.matrixWorld && !mapOpen && now - lastForceMs < 420) {
 var me = cam.matrixWorld.elements;
 var yawBucket = Math.round(Math.atan2(-me[8], me[10]) * 180);
 var xBucket = Math.round((lh.x || 0) * 2);
 var zBucket = Math.round((lh.z || 0) * 2);
 var key = (w.zone || '') + ':' + (w.currentRegionId || '') + ':' + yawBucket + ':' + xBucket + ':' + zBucket;
 if (key === s11a.lastCompassKey) return;
 s11a.lastCompassKey = key;
 } else {
 lastForceMs = now;
 }
 return origUpdateCompass.apply(this, arguments);
 };
 }

 if (VC && typeof VC.renderMinimapCanvas === 'function' && !VC.__v12aMinimapCollapsedSkip) {
 VC.__v12aMinimapCollapsedSkip = true;
 var origRenderMm = VC.renderMinimapCanvas;
 VC.renderMinimapCanvas = function () {
 var mm = typeof document !== 'undefined' ? document.getElementById('v100-minimap-widget') : null;
 if (mm && mm.classList.contains('collapsed')) return;
 return origRenderMm.apply(this, arguments);
 };
 }

 formatStartMenuHeroCardsAndButtons();
 if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
 var heroBox = document.getElementById('pg-hero-list');
 if (heroBox && !heroBox.__v12aHeroCardObserver) {
 heroBox.__v12aHeroCardObserver = true;
 var obs = new MutationObserver(function () {
 formatStartMenuHeroCardsAndButtons();
 });
 obs.observe(heroBox, { childList: true });
 }
 }
 }

 function installSinglePassMobileGpuAndWorldHooks() {
 var WorldMod = root.LFGWorld;
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (!GWM || !GWM.prototype) return;

 /* 2A. Suppress 3D lockBracketSprite & lockRingFloor out of combat (stops stray golden/orange chest diamond!) */
 if (typeof GWM.prototype.updateTargetLockBracket === 'function' && !GWM.prototype.__v12aOocBracketGuarded) {
 GWM.prototype.__v12aOocBracketGuarded = true;
 var origBracket = GWM.prototype.updateTargetLockBracket;
 GWM.prototype.updateTargetLockBracket = function (selUnit, isHardLocked, clockTime, camera) {
 var w = resolveWorld();
 if (w && !w.inCombat && !w.isSparring && !isHardLocked) {
 return origBracket.call(this, null, false, clockTime, camera);
 }
 return origBracket.apply(this, arguments);
 };
 }

 /* 2B. Bypass multi-pass EffectComposer + UnrealBloomPass on mobile/touch & Balanced presets (Huge Pixel 9 Pro FPS win!) */
 if (typeof GWM.prototype.setupOptionalBloom === 'function' && !GWM.prototype.__v12aBloomGuarded) {
 GWM.prototype.__v12aBloomGuarded = true;
 var origSetupBloom = GWM.prototype.setupOptionalBloom;
 GWM.prototype.setupOptionalBloom = function () {
 var ss = resolveSaveStore();
 var preset = String((ss && ss.profile && ss.profile.settings && ss.profile.settings.graphicsPreset) || 'BALANCED').toUpperCase();
 if (isMobileOrTouchViewport() || preset !== 'ULTRA') {
 this.composer = null;
 this.bloomEnabled = false;
 s11a.stats.bloomBypassed = true;
 return false;
 }
 return origSetupBloom.apply(this, arguments);
 };
 }
 }

 function syncMobileGpuAndEstateDoorColliders(worldMgrInstance) {
 /* Turn off live bloomEnabled on mobile / non-ULTRA even if setupOptionalBloom ran before Step 12A booted */
 if (worldMgrInstance) {
 var ss = resolveSaveStore();
 var preset = String((ss && ss.profile && ss.profile.settings && ss.profile.settings.graphicsPreset) || 'BALANCED').toUpperCase();
 var wantBloom = (!isMobileOrTouchViewport() && preset === 'ULTRA');
 if (!wantBloom && worldMgrInstance.bloomEnabled) {
 worldMgrInstance.bloomEnabled = false;
 s11a.stats.bloomBypassed = true;
 }
 if (worldMgrInstance.renderer && isMobileOrTouchViewport() && !worldMgrInstance.renderer.__v12aMobileDprCapped) {
 worldMgrInstance.renderer.__v12aMobileDprCapped = true;
 var capDpr = Math.min(Number(root.devicePixelRatio) || 1, 1.35);
 if (typeof worldMgrInstance.renderer.setPixelRatio === 'function') {
 worldMgrInstance.renderer.setPixelRatio(capDpr);
 if (typeof worldMgrInstance.renderer.setSize === 'function' && root.innerWidth && root.innerHeight) {
 worldMgrInstance.renderer.setSize(root.innerWidth, root.innerHeight);
 }
 }
 }
 }

 /* Guarantee City Estate Door colliders exist in collidersByRegion[regId] even if Estates initialized after World */
 var w = resolveWorld();
 var OW = root.LFGOpenWorld;
 var E18 = root.LFGEstates18;
 if (w && w.zone === 'CAMP' && OW && OW.state && OW.state.collidersByRegion && E18 && Array.isArray(E18.ESTATES_18_CATALOG)) {
 var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
 var cols = OW.state.collidersByRegion[regId];
 if (Array.isArray(cols) && !cols.__v12aEstateDoorsAdded) {
 cols.__v12aEstateDoorsAdded = true;
 var doors = E18.ESTATES_18_CATALOG.filter(function (e) { return e && e.regionId === regId && e.doorPos; });
 for (var i = 0; i < doors.length; i++) {
 var dp = doors[i].doorPos;
 var exists = cols.some(function (c) { return c.kind === 'CIRCLE' && Math.hypot((c.x || 0) - dp.x, (c.z || 0) - dp.z) < 0.4; });
 if (!exists) {
 cols.push({ kind: 'CIRCLE', x: dp.x, z: dp.z, r: 1.05 });
 }
 }
 }
 }
 }

 /* ==========================================================================
 * 3. BOOT / CHECKPOINT 1V1 SPAR SANITIZER + COMPLETE 1V1 SPAR LIFECYCLE
 * ========================================================================== */
 function sanitizeSavedSparStateOnWorld(world, saveStore) {
 var w = world || resolveWorld();
 var ss = saveStore || (w && w.saveStore) || resolveSaveStore();
 var cleaned = false;

 if (ss && ss.profile && ss.profile.liveWorldState && typeof ss.profile.liveWorldState === 'object') {
 var lws = ss.profile.liveWorldState;
 if (lws.isSparring) {
 lws.isSparring = false;
 lws.inCombat = false;
 cleaned = true;
 }
 if (Array.isArray(lws.enemies)) {
 var beforeLen = lws.enemies.length;
 lws.enemies = lws.enemies.filter(function (e) {
 if (!e) return false;
 var eid = String(e.id || '');
 var enm = String(e.name || '');
 return !(e.isFriendlySparPartner || e.__v100SparPartner || eid.indexOf('spar_') === 0 || enm.indexOf('Sparring ') >= 0);
 });
 if (lws.enemies.length !== beforeLen) cleaned = true;
 }
 }

 if (w) {
 if (w.isSparring) {
 w.isSparring = false;
 cleaned = true;
 }
 if (Array.isArray(w.enemies)) {
 var preE = w.enemies.length;
 w.enemies = w.enemies.filter(function (e) {
 if (!e) return false;
 var eid = String(e.id || '');
 var enm = String(e.name || '');
 return !(e.isFriendlySparPartner || e.__v100SparPartner || eid.indexOf('spar_') === 0 || enm.indexOf('Sparring ') >= 0);
 });
 if (w.enemies.length !== preE) cleaned = true;
 }
 if (cleaned) {
 var anyHostile = Array.isArray(w.enemies) && w.enemies.some(function (e) {
 return e && e.hp > 0 && (!e.__v090Overland || e.__v090Aggroed);
 });
 w.inCombat = !!anyHostile;
 if (!anyHostile) w.selectedUnitId = null;
 if (s11a.sparBannerEl) s11a.sparBannerEl.classList.remove('active');
 }
 }
 if (cleaned && ss && typeof ss.save === 'function') {
 try { ss.save(); } catch (_) {}
 }
 return cleaned;
 }

 function ensureEndSparBannerDom() {
 if (typeof document === 'undefined' || !document.body) return null;
 if (s11a.sparBannerEl) return s11a.sparBannerEl;
 var el = document.createElement('div');
 el.id = 'v100-end-spar-banner';
 el.innerHTML =
 '<span id="v100-spar-banner-lbl" style="font-size:10.5px;font-weight:800;color:#fde047;">&#9876; Friendly 1v1 Spar Active (Safe 1 HP Floor)</span>' +
 '<button type="button" id="v100-end-spar-btn" class="btn primary" style="padding:3px 10px;font-size:10px;background:linear-gradient(135deg,#991b1b,#dc2626);border-color:#fca5a5;">End 1v1 Spar</button>';
 document.body.appendChild(el);
 var btn = document.getElementById('v100-end-spar-btn');
 if (btn) {
 btn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var w = resolveWorld();
 if (w && typeof w.endFriendlySpar === 'function') {
 w.endFriendlySpar('Friendly 1v1 Spar concluded -- vitals restored!');
 }
 });
 }
 s11a.sparBannerEl = el;
 return el;
 }

 function endFriendlySparCleanly(world, reasonMsg) {
 if (!world) return false;
 var wasSparring = !!world.isSparring;
 world.isSparring = false;
 if (Array.isArray(world.enemies)) {
 world.enemies = world.enemies.filter(function (e) {
 if (!e) return false;
 var eid = String(e.id || '');
 return !e.isFriendlySparPartner && !e.__v100SparPartner && eid.indexOf('spar_') !== 0;
 });
 }
 var anyHostile = Array.isArray(world.enemies) && world.enemies.some(function (e) {
 return e && e.hp > 0 && (!e.__v090Overland || e.__v090Aggroed);
 });
 world.inCombat = !!anyHostile;
 if (!anyHostile) {
 if (typeof world.clearHardLock === 'function') world.clearHardLock();
 world.selectedUnitId = null;
 var lh = world.getLocalHero ? world.getLocalHero() : null;
 if (lh && lh.maxHp > 0) {
 lh.hp = lh.maxHp;
 lh.resource = lh.maxResource || 100;
 }
 }
 var banner = ensureEndSparBannerDom();
 if (banner) banner.classList.remove('active');
 if (wasSparring && reasonMsg) showToast(reasonMsg);
 return wasSparring;
 }

 function installFriendlySparAndHeroSwitchFixes() {
 var Eng = root.LFGEngine;
 if (!Eng) return;

 if (Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v110SparSwitchPatched) {
 var SSP = Eng.SaveStore.prototype;
 SSP.__v110SparSwitchPatched = true;
 if (typeof SSP.switchClassOutOfCombat === 'function') {
 var origSwitch = SSP.switchClassOutOfCombat;
 SSP.switchClassOutOfCombat = function (newClassId, inCombatFlag) {
 var w = resolveWorld();
 if (w && w.isSparring) {
 endFriendlySparCleanly(w, null);
 inCombatFlag = !!w.inCombat;
 }
 return origSwitch.call(this, newClassId, inCombatFlag);
 };
 }
 }

 if (Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v110SparWorldPatched) {
 var CWP = Eng.CombatWorld.prototype;
 CWP.__v110SparWorldPatched = true;

 CWP.endFriendlySpar = function (reasonMsg) {
 return endFriendlySparCleanly(this, reasonMsg);
 };

 /* STEP 12A FIX: Sanitize restored saves & checkpoints so 1v1 Spar NEVER persists across reloads! */
 if (typeof CWP.restoreLiveWorldFromSave === 'function') {
 var origRestore = CWP.restoreLiveWorldFromSave;
 CWP.restoreLiveWorldFromSave = function () {
 sanitizeSavedSparStateOnWorld(this, this.saveStore);
 var r = origRestore.apply(this, arguments);
 sanitizeSavedSparStateOnWorld(this, this.saveStore);
 return r;
 };
 }
 if (typeof CWP.captureLiveWorldCheckpoint === 'function') {
 var origCapture = CWP.captureLiveWorldCheckpoint;
 CWP.captureLiveWorldCheckpoint = function () {
 var wasSpar = !!this.isSparring;
 if (wasSpar) endFriendlySparCleanly(this, null);
 var outC = origCapture.apply(this, arguments);
 sanitizeSavedSparStateOnWorld(null, this.saveStore);
 return outC;
 };
 }

 var origStartSpar = CWP.startFriendlySpar;
 CWP.startFriendlySpar = function () {
 if (this.isSparring) {
 endFriendlySparCleanly(this, 'Friendly 1v1 Spar ended.');
 return { ok: true, ended: true };
 }
 if (this.zone !== 'CAMP' && this.zone !== 'HOME') {
 showToast('Friendly 1v1 Sparring is available in City Courtyards, Open Roads & Estates!');
 return { ok: false, reason: 'Wrong zone' };
 }
 var realHostile = Array.isArray(this.enemies) && this.enemies.some(function (e) {
 return e && e.hp > 0 && !e.isFriendlySparPartner && !e.__v100SparPartner && (!e.__v090Overland || e.__v090Aggroed);
 });
 if (realHostile) {
 showToast('Defeat nearby hostile monsters before starting a Friendly 1v1 Spar!');
 return { ok: false, reason: 'In hostile combat' };
 }

 var lh = this.getLocalHero ? this.getLocalHero() : null;
 if (!lh) return { ok: false, reason: 'No local hero' };
 if (lh.activeMountId) lh.activeMountId = null;

 var ss = this.saveStore || resolveSaveStore();
 var cid = (ss && ss.profile && ss.profile.activeClassId) || lh.classId || 'ironclad_vanguard';
 var isCleric = (cid === 'sanctum_cleric');
 var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : { level: 1 };
 var lv = Math.max(1, Number(cp && cp.level) || 1);

 var nativeRes = null;
 if (typeof origStartSpar === 'function') {
 try { nativeRes = origStartSpar.apply(this, arguments); } catch (_) {}
 }

 if (!Array.isArray(this.enemies)) this.enemies = [];
 var partner = this.enemies.find(function (e) { return e && (e.isFriendlySparPartner || e.__v100SparPartner) && e.hp > 0; });

 var yaw = Number.isFinite(lh.yaw) ? lh.yaw : 0;
 var sx = (lh.x || 0) + Math.sin(yaw) * 3.4;
 var sz = (lh.z || 0) + Math.cos(yaw) * 3.4;
 var OW = root.LFGOpenWorld;
 if (this.zone === 'CAMP' && OW && typeof OW.resolveOpenWorldColliders === 'function') {
 var cPos = OW.resolveOpenWorldColliders(this.currentRegionId || 'REG_01_ASHENHOLD_BASIN', sx, sz, 0.58);
 sx = cPos.x; sz = cPos.z;
 }
 var faceHeroYaw = Math.atan2((lh.x || 0) - sx, (lh.z || 0) - sz);

 if (!partner) {
 var sparHp = Math.round(1450 + (lv - 1) * 260);
 var sparAtk = Math.round(22 + (lv - 1) * 5.2);
 partner = {
 id: 'spar_champion_' + Date.now(),
 unitType: 'ENEMY',
 isEnemy: true,
 isFriendlySparPartner: true,
 __v100SparPartner: true,
 archetypeId: 'reliquary_acolyte',
 monsterId: 'reliquary_acolyte',
 shape: 'KNIGHT',
 name: 'Lv.' + lv + ' Ashenhold Sparring Champion',
 level: lv,
 isBoss: false,
 scale: 1.04,
 radius: 0.68,
 x: sx, z: sz, prevX: sx, prevZ: sz,
 vx: 0, vz: 0,
 yaw: faceHeroYaw, prevYaw: faceHeroYaw,
 hp: sparHp, maxHp: sparHp,
 atk: sparAtk, attackPower: sparAtk,
 armor: Math.round(45 + lv * 10),
 moveSpeed: 3.3, speed: 3.3,
 attackRange: 2.5,
 attackInterval: 2.8,
 attackTimer: 1.3,
 posture: 0, maxPosture: 80, postureCap: 80,
 toppledTimer: 0,
 threat: {}, threatTable: {},
 statuses: [], abnormalStatuses: {}
 };
 this.enemies.push(partner);
 } else {
 partner.isFriendlySparPartner = true;
 partner.__v100SparPartner = true;
 partner.x = sx; partner.z = sz;
 partner.prevX = sx; partner.prevZ = sz;
 partner.yaw = faceHeroYaw; partner.prevYaw = faceHeroYaw;
 }

 this.isSparring = true;
 this.inCombat = true;
 this.selectedUnitId = partner.id;

 var banner = ensureEndSparBannerDom();
 if (banner) {
 var lbl = document.getElementById('v100-spar-banner-lbl');
 if (lbl) {
 lbl.textContent = isCleric
 ? 'Battle-Cleric 1v1 Spar Active (Safe 1 HP Floor -- Smite & Mend!)'
 : 'Friendly 1v1 Spar Active (Safe 1 HP Floor -- 0g Repair)';
 }
 banner.classList.add('active');
 }
 showToast('Friendly 1v1 Spar started right in front of you! Tap [End 1v1 Spar] anytime to stop.');
 return nativeRes || { ok: true, partner: partner };
 };

 var prevStep = CWP.step || CWP.stepTick;
 var sparStepWrapper = function (dt) {
 if (!s11a.bootSparSanitized) {
 s11a.bootSparSanitized = true;
 sanitizeSavedSparStateOnWorld(this, this.saveStore);
 }
 if (this.isSparring) {
 if (this.pausedByStartMenu || (this.zone !== 'CAMP' && this.zone !== 'HOME')) {
 endFriendlySparCleanly(this, null);
 }
 }
 var out = prevStep.apply(this, arguments);

 if (this.isSparring) {
 var lh = this.getLocalHero ? this.getLocalHero() : null;
 if (lh && lh.hp < 1) lh.hp = 1;
 var partner = Array.isArray(this.enemies)
 ? this.enemies.find(function (e) { return e && (e.isFriendlySparPartner || e.__v100SparPartner); })
 : null;
 if (!partner) {
 endFriendlySparCleanly(this, 'Friendly 1v1 Spar victorious! Vitals restored.');
 } else if (partner.hp <= Math.max(2, Math.round((partner.maxHp || 1000) * 0.02))) {
 endFriendlySparCleanly(this, 'Victory! Sparring Champion yields at 1 HP -- vitals restored!');
 } else if (lh && Math.hypot((partner.x || 0) - (lh.x || 0), (partner.z || 0) - (lh.z || 0)) > 22.5) {
 endFriendlySparCleanly(this, 'Stepped out of the 22m sparring ring -- 1v1 Spar ended.');
 } else {
 this.inCombat = true;
 var banner = ensureEndSparBannerDom();
 if (banner && !banner.classList.contains('active')) banner.classList.add('active');
 }
 } else if (s11a.sparBannerEl && s11a.sparBannerEl.classList.contains('active')) {
 s11a.sparBannerEl.classList.remove('active');
 }
 return out;
 };

 if (CWP.step) CWP.step = sparStepWrapper;
 else CWP.stepTick = sparStepWrapper;
 }

 if (typeof document !== 'undefined' && !document.__v110SparDomBound) {
 document.__v110SparDomBound = true;
 document.addEventListener('click', function (ev) {
 var t = ev.target;
 if (!t || !t.closest) return;
 if (t.closest('#return-title-btn, [data-pickclass], #pg-continue-btn')) {
 var w = resolveWorld();
 if (w && w.isSparring) endFriendlySparCleanly(w, null);
 setTimeout(formatStartMenuHeroCardsAndButtons, 20);
 }
 if (t.closest('#spar-duel-btn')) {
 var dr = document.getElementById('hud-menu-drawer');
 if (dr) dr.classList.remove('open');
 }
 }, true);
 }
 }

 function bootStep12aPerfAndSpar() {
 installMonsterAndNpcAnimationLod();
 installSinglePassMobileGpuAndWorldHooks();
 installStep12aStylesAndDomDeThrash();
 installFriendlySparAndHeroSwitchFixes();

 /* Immediately sanitize any saved 1v1 Spar entity from prior session if world already booted */
 var wNow = resolveWorld();
 if (wNow && !s11a.bootSparSanitized) {
 s11a.bootSparSanitized = true;
 sanitizeSavedSparStateOnWorld(wNow, wNow.saveStore);
 }

 var WorldMod = root.LFGWorld;
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (GWM && GWM.prototype && !GWM.prototype.__v110Step11aRenderHooked) {
 GWM.prototype.__v110Step11aRenderHooked = true;
 var prevRf = GWM.prototype.renderFrame;
 var lastSlowSync = 0;
 GWM.prototype.renderFrame = function () {
 s11a.stats.monstersFull60 = 0;
 s11a.stats.monstersMid15 = 0;
 s11a.stats.monstersCulled = 0;
 installMonsterAndNpcAnimationLod();
 var now = Date.now();
 if (now - lastSlowSync >= 420) {
 lastSlowSync = now;
 syncMobileGpuAndEstateDoorColliders(this);
 formatStartMenuHeroCardsAndButtons();
 }
 return prevRf.apply(this, arguments);
 };
 }
 }

 root.LFGPerfSpar11A = {
 version: '1.2.0-STEP12A',
 state: s11a,
 isMobileOrTouchViewport: isMobileOrTouchViewport,
 shortestAngleDelta: shortestAngleDelta,
 shortestAngleLerp: shortestAngleLerp,
 endFriendlySparCleanly: endFriendlySparCleanly,
 sanitizeSavedSparStateOnWorld: sanitizeSavedSparStateOnWorld,
 formatStartMenuHeroCardsAndButtons: formatStartMenuHeroCardsAndButtons,
 syncMobileGpuAndEstateDoorColliders: syncMobileGpuAndEstateDoorColliders
 };

 installMonsterAndNpcAnimationLod();
 installSinglePassMobileGpuAndWorldHooks();
 installFriendlySparAndHeroSwitchFixes();
 if (typeof document !== 'undefined') {
 if (document.readyState === 'loading') {
 root.addEventListener('DOMContentLoaded', function () {
 setTimeout(bootStep12aPerfAndSpar, 90);
 });
 } else {
 setTimeout(bootStep12aPerfAndSpar, 90);
 }
 }
})(typeof window !== 'undefined' ? window : globalThis);
