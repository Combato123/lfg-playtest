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
 /* STEP 13: Front-Most Toast & Lock Banners (Above ALL Drawers z:18 & Modals z:24!) */
'html body #combat-toast, html body #hud-root #combat-toast {',
'  position: fixed !important; top: max(12px, env(safe-area-inset-top, 12px)) !important;',
'  left: 50% !important; right: auto !important; transform: translateX(-50%) !important;',
'  z-index: 10050 !important; pointer-events: none !important;',
'  background: linear-gradient(180deg, rgba(36, 14, 22, 0.98), rgba(16, 12, 28, 0.99)) !important;',
'  border: 1.5px solid #facc15 !important; color: #fef9c3 !important; font-weight: 800 !important;',
'  box-shadow: 0 8px 26px rgba(0,0,0,0.92), 0 0 14px rgba(250,204,21,0.32) !important;',
'  max-width: min(460px, 88vw) !important; text-align: center !important;',
'}',
'html body #v100-heraldic-lock-banner { z-index: 10045 !important; }',
/* STEP 13: Fullscreen-Safe Sticky Modal Headers (Title & [X Close] NEVER Cut Off!) */
'html body .modal-backdrop {',
'  align-items: flex-start !important; justify-content: center !important;',
'  padding: max(8px, env(safe-area-inset-top, 8px)) 10px max(8px, env(safe-area-inset-bottom, 8px)) 10px !important;',
'  overflow-y: auto !important;',
'}',
'html body .modal-backdrop .modal-card {',
'  margin: auto !important; max-height: calc(100dvh - 18px) !important;',
'  overflow-y: auto !important; overflow-x: hidden !important; -webkit-overflow-scrolling: touch !important;',
'}',
'html body .modal-backdrop .modal-card > div:first-child, html body #gear-drawer > div:first-child {',
'  position: sticky !important; top: -2px !important; z-index: 12 !important;',
'  background: rgba(15, 13, 29, 0.98) !important; padding: 6px 4px 8px 4px !important;',
'  border-bottom: 1px solid rgba(212, 175, 55, 0.35) !important;',
'}',
/* STEP 14A: Compact 2x2 AI Squad Name Grid + Friends & Adventurers Roster Card */
'#v100-squad-names-card { padding: 6px 8px !important; gap: 4px !important; }',
'#v100-squad-names-card #v100-squad-inputs-grid {',
'  display: grid !important; grid-template-columns: repeat(2, minmax(0, 1fr)) !important; gap: 4px 6px !important; width: 100% !important;',
'}',
'#v100-squad-names-card #v100-squad-inputs-grid label {',
'  display: flex !important; align-items: center !important; gap: 4px !important; width: 100% !important; min-width: 0 !important;',
'}',
'#v100-squad-names-card #v100-squad-inputs-grid label span {',
'  width: 38px !important; font-size: 9.2px !important; flex-shrink: 0 !important; white-space: nowrap !important; overflow: hidden !important; text-overflow: clip !important;',
'}',
'#v100-squad-names-card #v100-squad-inputs-grid input {',
'  flex: 1 1 auto !important; min-width: 0 !important; width: 100% !important; padding: 2px 5px !important; font-size: 10px !important;',
'}',
'#v14-friends-roster-card {',
'  display: flex; flex-direction: column; gap: 4px; padding: 7px 9px; border-radius: 9px;',
'  background: linear-gradient(170deg, rgba(20, 24, 46, 0.94), rgba(11, 13, 26, 0.96));',
'  border: 1px solid rgba(125, 211, 252, 0.42); width: 100%;',
'}',
'.v14-roster-grid {',
'  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 3px 6px; width: 100%;',
'}',
'.v14-roster-chip {',
'  display: flex; align-items: center; justify-content: space-between; gap: 4px;',
'  padding: 2px 6px; border-radius: 5px; background: rgba(15, 23, 42, 0.88);',
'  border: 1px solid rgba(148, 163, 184, 0.28); font-size: 9.2px; min-width: 0;',
'}',
'.v14-roster-chip.active { border-color: #facc15; background: rgba(120, 53, 15, 0.42); }',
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
 formatStartMenuAiSquadLabelsCleanly();
 installStep13OverlandChestContextAnd3dTapFix();
 if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
 var heroBox = document.getElementById('pg-hero-list');
 if (heroBox && !heroBox.__v12aHeroCardObserver) {
 heroBox.__v12aHeroCardObserver = true;
 var obs = new MutationObserver(function () {
 formatStartMenuHeroCardsAndButtons();
 formatStartMenuAiSquadLabelsCleanly();
 installStep14GenderDebounceAndAntiVibration();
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
 el.style.cssText = 'top:72px;flex-wrap:wrap;justify-content:center;max-width:min(540px,92vw);z-index:10040;';
 el.innerHTML =
 '<span id="v100-spar-banner-lbl" style="font-size:10.2px;font-weight:800;color:#fde047;">&#9876; Sparring Trial (1 HP Safe Floor)</span>' +
 '<span id="v14-spar-parse-pill" class="pill" style="font-size:9.3px;color:#86efac;border-color:#4ade80;">0 DPS | 0 Blocks</span>' +
 '<button type="button" id="v14-spar-mode-btn" class="btn" style="padding:2px 8px;font-size:9.4px;border-color:#93c5fd;color:#e0f2fe;">Mode: Active Duelist</button>' +
 '<button type="button" id="v100-end-spar-btn" class="btn primary" style="padding:3px 10px;font-size:9.8px;background:linear-gradient(135deg,#991b1b,#dc2626);border-color:#fca5a5;">End Spar</button>';
 document.body.appendChild(el);
 var modeBtn = document.getElementById('v14-spar-mode-btn');
 if (modeBtn) {
 modeBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 s11a.sparDummyMode = !s11a.sparDummyMode;
 modeBtn.textContent = s11a.sparDummyMode ? 'Mode: Target Dummy' : 'Mode: Active Duelist';
 var w = resolveWorld();
 var p = w && Array.isArray(w.enemies) ? w.enemies.find(function (e) { return e && (e.isFriendlySparPartner || e.__v100SparPartner); }) : null;
 if (p) {
 p.atk = s11a.sparDummyMode ? 0 : (p.__v14BaseAtk || 26);
 p.attackPower = p.atk;
 p.moveSpeed = s11a.sparDummyMode ? 0 : 3.2;
 p.speed = p.moveSpeed;
 }
 showToast(s11a.sparDummyMode ? 'Target Dummy Mode: Grandmaster holds still with 0 attack for pure DPS/Weave parsing!' : 'Active Duelist Mode: Grandmaster fights back so Tanks & Clerics can test blocks & heals!');
 });
 }
 var btn = document.getElementById('v100-end-spar-btn');
 if (btn) {
 btn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var w = resolveWorld();
 if (w && typeof w.endFriendlySpar === 'function') {
 w.endFriendlySpar('Sparring Trial concluded -- vitals restored!');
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

 s11a.sparStartedAtMs = Date.now();
 s11a.sparGraceUntilMs = Date.now() + 2400;
 s11a.sparTotalDmgDealt = 0;
 s11a.sparBlockCount = 0;
 s11a.sparDummyMode = false;
 var mBtn0 = typeof document !== 'undefined' ? document.getElementById('v14-spar-mode-btn') : null;
 if (mBtn0) mBtn0.textContent = 'Mode: Active Duelist';
 if (!partner) {
 var sparHp = Math.round(18500 + (lv - 1) * 1650);
 var sparAtk = Math.round(24 + (lv - 1) * 5.4);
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
 statuses: [], abnormalStatuses: {},
 __v14BaseAtk: sparAtk,
 __v14LastHp: sparHp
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
 var nowSp = Date.now();
 if (!partner) {
 if (nowSp > (s11a.sparGraceUntilMs || 0)) {
 endFriendlySparCleanly(this, 'Sparring Trial complete! Vitals restored.');
 }
 } else {
 if (s11a.sparDummyMode) {
 partner.atk = 0; partner.attackPower = 0;
 partner.vx = 0; partner.vz = 0;
 partner.attackTimer = 9.9;
 }
 var prevP = Number.isFinite(partner.__v14LastHp) ? partner.__v14LastHp : partner.maxHp;
 if (partner.hp < prevP) {
 s11a.sparTotalDmgDealt = (s11a.sparTotalDmgDealt || 0) + (prevP - partner.hp);
 }
 if (lh && lh.isBlocking && partner.attackTimer < 0.12) {
 s11a.sparBlockCount = (s11a.sparBlockCount || 0) + 1;
 }
 if (partner.hp <= Math.max(50, Math.round((partner.maxHp || 18500) * 0.015))) {
 /* Refill Grandmaster Training Bar instead of insta-closing so player can parse continuously! */
 partner.hp = partner.maxHp;
 showToast('Grandmaster Bar Cleared! Refilled to 100% -- tap [End Spar] anytime to finish.');
 }
 partner.__v14LastHp = partner.hp;
 if (lh && nowSp > (s11a.sparGraceUntilMs || 0) && Math.hypot((partner.x || 0) - (lh.x || 0), (partner.z || 0) - (lh.z || 0)) > 26.0) {
 endFriendlySparCleanly(this, 'Stepped out of the 26m sparring ring -- Sparring Trial ended.');
 } else {
 this.inCombat = true;
 this.selectedUnitId = this.selectedUnitId || partner.id;
 var banner = ensureEndSparBannerDom();
 if (banner) {
 if (!banner.classList.contains('active')) banner.classList.add('active');
 if (nowSp - (s11a.lastSparMeterMs || 0) >= 280) {
 s11a.lastSparMeterMs = nowSp;
 var elapsedSec = Math.max(1, (nowSp - (s11a.sparStartedAtMs || nowSp)) / 1000);
 var dpsVal = Math.round((s11a.sparTotalDmgDealt || 0) / elapsedSec);
 var pPill = document.getElementById('v14-spar-parse-pill');
 if (pPill) pPill.textContent = dpsVal.toLocaleString() + ' DPS | ' + Math.round(s11a.sparTotalDmgDealt || 0).toLocaleString() + ' Dmg';
 }
 }
 }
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


  /* ==========================================================================
   * 4. STEP 13 HARDENING: WEBGL BLACKOUT GUARD (SINGLE CONTEXT + CONTEXT-LOST
   *    RECOVERY + NAN CAMERA SANITIZER + FULLSCREEN RESIZE + OVERLAND CHEST
   *    UNSEAL PRIORITY & 3D TAP + <1.45M CAMERA NEAR-SPHERE COMPANION HIDE)
   * ========================================================================== */
  function installStep13WebglBlackoutAndFullscreenGuards() {
    if (root.__v13WebglBlackoutGuarded) return;
    root.__v13WebglBlackoutGuarded = true;

    /* 4A. Prevent Secondary WebGLRenderer Contexts on Mobile (Stops Chrome GPU Context Eviction Blackout!) */
    var T = root.THREE;
    if (T && typeof T.WebGLRenderer === 'function' && !T.WebGLRenderer.__v13SingleCtxGuarded) {
      var OrigWebGLRenderer = T.WebGLRenderer;
      var mainCanvas = typeof document !== 'undefined' ? document.getElementById('webgl-canvas') : null;
      var GuardedRenderer = function (params) {
        var c = params && params.canvas;
        var isMain = !!(c && (c.id === 'webgl-canvas' || c === mainCanvas));
        if (isMain) {
          var mainInst = new OrigWebGLRenderer(params);
          s11a.mainWebglRenderer = mainInst;
          return mainInst;
        }
        if (!isMain && isMobileOrTouchViewport()) {
          /* STEP 14A: Single-Context Offscreen WebGLRenderTarget Blitter!
           * Renders REAL 3D Artisan Shop thumbnails & Spin-Stage previews through the main WebGLRenderer
           * so zero secondary WebGL contexts are created and every furniture item shows its real 3D model! */
          var auxCv = c || (typeof document !== 'undefined' ? document.createElement('canvas') : {});
          var clearColHex = 0x131026;
          var lastLiveBlitMs = 0;
          return {
            domElement: auxCv,
            shadowMap: { enabled: false },
            setPixelRatio: function () {},
            setSize: function (w, h) {
              if (auxCv && w > 0 && h > 0) {
                auxCv.width = Math.min(320, Math.round(w));
                auxCv.height = Math.min(240, Math.round(h));
              }
            },
            setClearColor: function (col) {
              if (typeof col === 'number') clearColHex = col;
            },
            clear: function () {},
            dispose: function () {},
            render: function (auxScene, auxCamera) {
              try {
                if (!auxScene || !auxCamera || !auxCv || !auxCv.getContext) return;
                var isSpinCanvas = (auxCv.id === 'v085-emp-spin-canvas');
                var nowMs = Date.now();
                if (isSpinCanvas && (nowMs - lastLiveBlitMs) < 42) return;
                lastLiveBlitMs = nowMs;
                var OW = root.LFGOpenWorld;
                var mainGl = s11a.mainWebglRenderer || (OW && OW.state && OW.state.worldMgr && OW.state.worldMgr.renderer);
                if (!mainGl || typeof mainGl.setRenderTarget !== 'function' || typeof mainGl.readRenderTargetPixels !== 'function') return;
                var rtW = 208, rtH = 148;
                if (!s11a.sharedThumbRT) {
                  s11a.sharedThumbRT = new T.WebGLRenderTarget(rtW, rtH, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: true });
                  s11a.sharedThumbBuf = new Uint8Array(rtW * rtH * 4);
                  s11a.sharedScratchCv = document.createElement('canvas');
                  s11a.sharedScratchCv.width = rtW;
                  s11a.sharedScratchCv.height = rtH;
                }
                var prevTarget = mainGl.getRenderTarget ? mainGl.getRenderTarget() : null;
                var prevCol = new T.Color();
                if (mainGl.getClearColor) mainGl.getClearColor(prevCol);
                var prevAlpha = mainGl.getClearAlpha ? mainGl.getClearAlpha() : 1;
                var prevAutoClear = mainGl.autoClear;
                mainGl.autoClear = true;
                mainGl.setRenderTarget(s11a.sharedThumbRT);
                mainGl.setClearColor(clearColHex, 1);
                mainGl.clear(true, true, false);
                if (auxCamera.isPerspectiveCamera) {
                  auxCamera.aspect = (auxCv.width || rtW) / Math.max(1, auxCv.height || rtH);
                  auxCamera.updateProjectionMatrix();
                }
                mainGl.render(auxScene, auxCamera);
                mainGl.readRenderTargetPixels(s11a.sharedThumbRT, 0, 0, rtW, rtH, s11a.sharedThumbBuf);
                mainGl.setRenderTarget(prevTarget);
                mainGl.setClearColor(prevCol, prevAlpha);
                mainGl.autoClear = prevAutoClear;

                var scCtx = s11a.sharedScratchCv.getContext('2d');
                var g2 = auxCv.getContext('2d');
                if (scCtx && g2) {
                  var imgD = scCtx.createImageData(rtW, rtH);
                  var dst = imgD.data, src = s11a.sharedThumbBuf, rowBytes = rtW * 4;
                  for (var y = 0; y < rtH; y++) {
                    var srcOff = (rtH - 1 - y) * rowBytes;
                    var dstOff = y * rowBytes;
                    dst.set(src.subarray(srcOff, srcOff + rowBytes), dstOff);
                  }
                  scCtx.putImageData(imgD, 0, 0);
                  g2.clearRect(0, 0, auxCv.width || rtW, auxCv.height || rtH);
                  g2.drawImage(s11a.sharedScratchCv, 0, 0, auxCv.width || rtW, auxCv.height || rtH);
                }
              } catch (_) {}
            }
          };
        }
        return new OrigWebGLRenderer(params);
      };
      GuardedRenderer.prototype = OrigWebGLRenderer.prototype;
      GuardedRenderer.__v13SingleCtxGuarded = true;
      T.WebGLRenderer = GuardedRenderer;
    }

    /* 4B. Main #webgl-canvas Context-Lost & Context-Restored Recovery + Fullscreen Viewport Sync */
    if (typeof document !== 'undefined') {
      var glCanvas = document.getElementById('webgl-canvas');
      if (glCanvas && !glCanvas.__v13CtxRecoveryBound) {
        glCanvas.__v13CtxRecoveryBound = true;
        glCanvas.addEventListener('webglcontextlost', function (ev) {
          ev.preventDefault();
          s11a.stats.contextLostCount = (s11a.stats.contextLostCount || 0) + 1;
          showToast('Recovering 3D Graphics Context...');
        }, false);
        glCanvas.addEventListener('webglcontextrestored', function () {
          var OW = root.LFGOpenWorld;
          var wm = OW && OW.state && OW.state.worldMgr;
          var w = resolveWorld();
          if (wm && wm.lastWorldGroup && wm.lastScene) {
            try { wm.buildZone(wm.lastWorldGroup, wm.lastScene, (w && w.zone) || 'CAMP'); } catch (_) {}
          }
          showToast('3D Graphics Restored!');
        }, false);
      }

      var syncViewportOnFullscreen = function () {
        var vw = Math.max(320, Number(root.innerWidth) || 800);
        var vh = Math.max(240, Number(root.innerHeight) || 450);
        var OW = root.LFGOpenWorld;
        var wm = OW && OW.state && OW.state.worldMgr;
        var cam = (OW && OW.state && OW.state.camera) || (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.camera);
        if (cam && cam.isPerspectiveCamera) {
          cam.aspect = vw / vh;
          if (typeof cam.updateProjectionMatrix === 'function') cam.updateProjectionMatrix();
        }
        if (wm && wm.renderer && typeof wm.renderer.setSize === 'function') {
          var dpr = isMobileOrTouchViewport() ? Math.min(Number(root.devicePixelRatio) || 1, 1.35) : Math.min(Number(root.devicePixelRatio) || 1, 2);
          if (typeof wm.renderer.setPixelRatio === 'function') wm.renderer.setPixelRatio(dpr);
          wm.renderer.setSize(vw, vh);
        }
        /* Preserve active modal scroll position on resize */
      };

      ['fullscreenchange', 'webkitfullscreenchange', 'resize', 'orientationchange'].forEach(function (evNm) {
        (evNm.indexOf('fullscreen') === 0 ? document : root).addEventListener(evNm, function () {
          syncViewportOnFullscreen();
          setTimeout(syncViewportOnFullscreen, 90);
          setTimeout(syncViewportOnFullscreen, 260);
        });
      });
    }
  }

  function sanitizeCameraAndCompanionNearFade(scene, camera) {
    var w = resolveWorld();
    var lh = w && w.getLocalHero ? w.getLocalHero() : null;
    if (lh) {
      if (!Number.isFinite(lh.x)) lh.x = 0;
      if (!Number.isFinite(lh.z)) lh.z = 18;
      if (!Number.isFinite(lh.prevX)) lh.prevX = lh.x;
      if (!Number.isFinite(lh.prevZ)) lh.prevZ = lh.z;
      if (!Number.isFinite(lh.yaw)) lh.yaw = 0;
    }
    var OW = root.LFGOpenWorld;
    if (OW && OW.state && !Number.isFinite(OW.state.smoothedCamLiftY)) {
      OW.state.smoothedCamLiftY = 0;
    }
    if (camera && camera.position) {
      if (!Number.isFinite(camera.position.x) || !Number.isFinite(camera.position.y) || !Number.isFinite(camera.position.z)) {
        var hx = lh ? (lh.x || 0) : 0;
        var hz = lh ? (lh.z || 18) : 18;
        camera.position.set(hx, 3.2, hz + 5.2);
        if (typeof camera.lookAt === 'function') camera.lookAt(hx, 1.2, hz);
      }
      if (scene && scene.children && !isStartMenuOpenSafe()) {
        var cx = camera.position.x, cy = camera.position.y, cz = camera.position.z;
        for (var i = 0; i < scene.children.length; i++) {
          var top = scene.children[i];
          var list = (top && top.userData && (top.userData.classId || top.userData.unitType === 'NPC')) ? [top] : ((top && top.children) || []);
          for (var k = 0; k < list.length; k++) {
            var m = list[k];
            if (!m || !m.userData || m.userData.isLocalHero) continue;
            if (!m.userData.classId && m.userData.unitType !== 'NPC') continue;
            var dCam = Math.hypot((m.position.x || 0) - cx, (m.position.y || 0) + 1.1 - cy, (m.position.z || 0) - cz);
            if (dCam < 1.45) {
              m.visible = false;
              m.userData.__v13NearHidden = true;
            } else if (m.userData.__v13NearHidden) {
              m.visible = true;
              m.userData.__v13NearHidden = false;
            }
          }
        }
      }
    }
  }

  function isStartMenuOpenSafe() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  function findReadyOverlandChestNearHero(w) {
    var P2 = root.LFGPhase2NextGen;
    if (!w || w.zone !== 'CAMP' || w.inCombat || !P2 || !P2.state) return null;
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (!lh) return null;
    var now = Date.now();
    if (P2.state.nearChest && now >= (P2.state.nearChest.respawnAtMs || 0)) {
      var d0 = Math.hypot((lh.x || 0) - (P2.state.nearChest.x || 0), (lh.z || 0) - (P2.state.nearChest.z || 0));
      if (d0 <= 4.1) return P2.state.nearChest;
    }
    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var chests = (typeof P2.ensureRegionTreasureChests === 'function')
      ? P2.ensureRegionTreasureChests(regId)
      : ((P2.state.chestsByRegion && P2.state.chestsByRegion[regId]) || []);
    var best = null, bestD = 3.95;
    for (var i = 0; i < chests.length; i++) {
      var c = chests[i];
      if (!c || now < (c.respawnAtMs || 0)) continue;
      var d = Math.hypot((lh.x || 0) - c.x, (lh.z || 0) - c.z);
      if (d < bestD) { bestD = d; best = c; }
    }
    if (best) P2.state.nearChest = best;
    return best;
  }

  function installStep13OverlandChestContextAnd3dTapFix() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && !CWP.__v13ChestContextFixed) {
      CWP.__v13ChestContextFixed = true;
      var prevCtx = CWP.getNearestContextInteractable;
      CWP.getNearestContextInteractable = function () {
        var nearC = findReadyOverlandChestNearHero(this);
        if (nearC) {
          var lbl = 'Open ' + (nearC.label || 'Treasure Chest') + ' [F]';
          return { kind: 'TREASURE_CHEST', id: nearC.id, label: lbl, prompt: lbl, chest: nearC };
        }
        return typeof prevCtx === 'function' ? prevCtx.apply(this, arguments) : null;
      };
      var prevExecCtx = CWP.executeContextInteraction;
      CWP.executeContextInteraction = function () {
        var nearC = findReadyOverlandChestNearHero(this);
        var P2 = root.LFGPhase2NextGen;
        if (nearC && P2 && typeof P2.unsealOverlandTreasureChest === 'function') {
          if (P2.state) P2.state.nearChest = null;
          P2.unsealOverlandTreasureChest(nearC);
          return { ok: true, kind: 'TREASURE_CHEST' };
        }
        return typeof prevExecCtx === 'function' ? prevExecCtx.apply(this, arguments) : false;
      };
    }

    if (typeof document !== 'undefined' && !document.__v13Chest3dTapBound) {
      document.__v13Chest3dTapBound = true;
      var panZone = document.getElementById('camera-pan-zone') || document.getElementById('webgl-canvas');
      if (panZone) {
        var tapStart = null;
        panZone.addEventListener('pointerdown', function (e) {
          tapStart = { x: e.clientX, y: e.clientY, t: Date.now() };
        }, false);
        panZone.addEventListener('pointerup', function (e) {
          if (!tapStart || isStartMenuOpenSafe()) return;
          var moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y);
          var dtMs = Date.now() - tapStart.t;
          tapStart = null;
          if (moved > 16 || dtMs > 450) return;
          var w = resolveWorld();
          var P2 = root.LFGPhase2NextGen;
          var T = root.THREE;
          var cam = (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.camera) || (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.camera);
          if (!w || w.zone !== 'CAMP' || w.inCombat || !P2 || !T || !cam) return;
          var lh = w.getLocalHero ? w.getLocalHero() : null;
          if (!lh) return;
          var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
          var chests = (typeof P2.ensureRegionTreasureChests === 'function') ? P2.ensureRegionTreasureChests(regId) : [];
          var OW = root.LFGOpenWorld;
          var now = Date.now();
          var v = new T.Vector3();
          var hitChest = null, bestPx = 58.0;
          for (var i = 0; i < chests.length; i++) {
            var c = chests[i];
            if (!c || now < (c.respawnAtMs || 0)) continue;
            var dHero = Math.hypot((lh.x || 0) - c.x, (lh.z || 0) - c.z);
            if (dHero > 5.6) continue;
            var gy = (OW && OW.getTerrainHeight) ? OW.getTerrainHeight(regId, c.x, c.z) : 0;
            v.set(c.x, gy + 0.55, c.z).project(cam);
            if (v.z < -1 || v.z > 1) continue;
            var sx = (v.x * 0.5 + 0.5) * (root.innerWidth || 800);
            var sy = (-v.y * 0.5 + 0.5) * (root.innerHeight || 450);
            var dPx = Math.hypot(e.clientX - sx, e.clientY - sy);
            if (dPx < bestPx) { bestPx = dPx; hitChest = c; }
          }
          if (hitChest && typeof P2.unsealOverlandTreasureChest === 'function') {
            if (P2.state) P2.state.nearChest = null;
            P2.unsealOverlandTreasureChest(hitChest);
          }
        }, false);
      }
    }
  }

  function formatStartMenuAiSquadLabelsCleanly() {
    if (typeof document === 'undefined') return;
    var grid = document.getElementById('v100-squad-inputs-grid');
    if (grid) {
      var shortRoleMap = {
        'Vanguard:': 'Tank:',
        'Tank:': 'Tank:',
        'Cleric:': 'Heal:',
        'Healer:': 'Heal:',
        'Magus:': 'Mage:',
        'Skirmisher:': 'Skirm:'
      };
      var spans = grid.querySelectorAll('label span');
      for (var i = 0; i < spans.length; i++) {
        var tx = String(spans[i].textContent || '').trim();
        if (shortRoleMap[tx] && spans[i].textContent !== shortRoleMap[tx]) {
          spans[i].textContent = shortRoleMap[tx];
        }
      }
    }
    syncStartMenuFriendsAndHeroesRosterCard();
    mountStartMenuPreviewActionBtn();
  }

  /* ==========================================================================
   * 5. STEP 14A: COLD-BOOT HERO SELECT MENU GATE, ANDROID BACK-SWIPE GUARD,
   *    NON-BLOCKING MALE/FEMALE SILHOUETTES, ANTI-VIBRATION HYSTERESIS &
   *    START MENU FRIENDS / ADVENTURERS ROSTER CARD
   * ========================================================================== */
  function installStep14BootMenuGateAndBackGesture() {
    if (typeof document === 'undefined' || root.__v14BootMenuGated) return;
    root.__v14BootMenuGated = true;

    var searchStr = String((root.location && root.location.search) || '');
    var isQuickStart = (searchStr.indexOf('quickstart=1') >= 0);

    if (!isQuickStart) {
      var enforceStartMenuOpenOnColdBoot = function () {
        if (s11a.userDismissedStartMenu) return;
        var pg = document.getElementById('pregame-start-screen');
        if (pg) {
          pg.classList.remove('hidden');
          pg.style.display = 'flex';
        }
        var w = resolveWorld();
        if (w) {
          w.pausedByStartMenu = true;
          if (w.isSparring) endFriendlySparCleanly(w, null);
        }
      };
      enforceStartMenuOpenOnColdBoot();
      setTimeout(enforceStartMenuOpenOnColdBoot, 40);
      setTimeout(enforceStartMenuOpenOnColdBoot, 160);
      setTimeout(enforceStartMenuOpenOnColdBoot, 380);

      document.addEventListener('click', function (ev) {
        var t = ev.target;
        if (!t || !t.closest) return;
        if (t.closest('#pg-continue-btn, #pg-direct-dungeon-btn, #pg-host-room-btn, #pg-join-room-btn')) {
          s11a.userDismissedStartMenu = true;
          pushBackGuardStateOnce();
        }
        if (t.closest('#return-title-btn')) {
          s11a.userDismissedStartMenu = false;
        }
      }, true);
    } else {
      s11a.userDismissedStartMenu = true;
    }

    /* Android / Browser System Back-Swipe Guard: Pop open modals or return to Hero Select instead of exiting tab! */
    var pushBackGuardStateOnce = function () {
      if (!root.history || typeof root.history.pushState !== 'function') return;
      try {
        if (!root.history.state || !root.history.state.lfgBackGuard) {
          root.history.pushState({ lfgBackGuard: 1 }, '');
        }
      } catch (_) {}
    };

    document.addEventListener('pointerdown', function () {
      if (!s11a.backGuardArmed) {
        s11a.backGuardArmed = true;
        pushBackGuardStateOnce();
      }
    }, { once: true, passive: true });

    root.addEventListener('popstate', function () {
      var MS = root.LFGModalStack;
      if (MS && typeof MS.handleSystemBack === 'function' && MS.handleSystemBack()) {
        pushBackGuardStateOnce();
        return;
      }
      var gd = document.getElementById('gear-drawer');
      if (gd && gd.classList.contains('open')) {
        gd.classList.remove('open');
        pushBackGuardStateOnce();
        return;
      }
      var dr = document.getElementById('hud-menu-drawer');
      if (dr && dr.classList.contains('open')) {
        dr.classList.remove('open');
        pushBackGuardStateOnce();
        return;
      }
      var activeModals = document.querySelectorAll('.modal-backdrop.active');
      if (activeModals.length > 0) {
        activeModals[activeModals.length - 1].classList.remove('active');
        pushBackGuardStateOnce();
        return;
      }
      var pg = document.getElementById('pregame-start-screen');
      var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
      if (!pgOpen) {
        var w = resolveWorld();
        if (w && w.inCombat && !w.isSparring) {
          showToast('Finish active combat before returning to Hero Select!');
        } else {
          if (w && w.isSparring) endFriendlySparCleanly(w, null);
          var retBtn = document.getElementById('return-title-btn');
          if (retBtn) retBtn.click();
          else if (pg) {
            pg.classList.remove('hidden');
            pg.style.display = 'flex';
            if (w) w.pausedByStartMenu = true;
          }
        }
        pushBackGuardStateOnce();
      }
    });
  }

  function applyDistinctGenderSilhouetteAndRegalia(mesh, cid, rawGender) {
    var T = root.THREE;
    if (!mesh || !T) return;
    var gender = String(rawGender || (mesh.userData && mesh.userData.gender) || 'MALE').toUpperCase() === 'FEMALE' ? 'FEMALE' : 'MALE';
    var ud = mesh.userData || (mesh.userData = {});
    ud.gender = gender;
    if (ud.__v14AppliedGender === gender + ':' + cid) return;
    ud.__v14AppliedGender = gender + ':' + cid;

    /* 1. Proportional Male vs. Female Silhouette Differentiation (Safe non-accumulating base scale!) */
    var rigTarget = ud.glbRoot || mesh.children[0] || mesh;
    if (rigTarget && rigTarget.scale) {
      if (!rigTarget.userData) rigTarget.userData = {};
      if (!rigTarget.userData.__v14BaseScale) {
        rigTarget.userData.__v14BaseScale = { x: rigTarget.scale.x || 1, y: rigTarget.scale.y || 1, z: rigTarget.scale.z || 1 };
      }
      var bs = rigTarget.userData.__v14BaseScale;
      if (gender === 'FEMALE') {
        rigTarget.scale.set(bs.x * 0.88, bs.y * 0.965, bs.z * 0.90);
      } else {
        rigTarget.scale.set(bs.x * 1.075, bs.y * 1.025, bs.z * 1.055);
      }
    }

    /* 2. Attach Distinct Male vs. Female Head & Torso Regalia onto Head/Spine Sockets (or top group fallback) */
    var oldReg = mesh.getObjectByName('LFG_V14_GenderRegalia');
    if (oldReg && oldReg.parent) oldReg.parent.remove(oldReg);

    var headBone = (ud.sockets && (ud.sockets.head || ud.sockets.Head)) || null;
    if (!headBone && typeof mesh.traverse === 'function') {
      mesh.traverse(function (n) {
        if (!headBone && n && n.isBone && /head/i.test(n.name || '')) headBone = n;
      });
    }

    var palByClass = {
      ironclad_vanguard: { hair: 0x3b2416, trim: 0xd4af37, cloth: 0x991b1b },
      sanctum_cleric:    { hair: 0xfef08a, trim: 0xfacc15, cloth: 0x15803d },
      arcane_magus:      { hair: 0x1e1b4b, trim: 0x38bdf8, cloth: 0x1d4ed8 },
      shadow_skirmisher: { hair: 0x1c1917, trim: 0x34d399, cloth: 0x065f46 }
    };
    var pal = palByClass[cid] || palByClass.ironclad_vanguard;
    var hairMat = new T.MeshStandardMaterial({ color: pal.hair, roughness: 0.65 });
    var trimMat = new T.MeshStandardMaterial({ color: pal.trim, metalness: 0.86, roughness: 0.24 });

    var regGrp = new T.Group();
    regGrp.name = 'LFG_V14_GenderRegalia';
    regGrp.traverse = regGrp.traverse || function () {};
    regGrp.userData = { __lfgIgnoreBounds: true };

    if (headBone) {
      /* Bone-local coordinates (Mixamo cm or normalized m auto-detected via bone world scale) */
      var wSc = new T.Vector3();
      headBone.getWorldScale(wSc);
      var u = (wSc.y < 0.05) ? 100.0 : 1.0;
      if (gender === 'FEMALE') {
        /* Flowing long back hair tresses + gilded star-diadem */
        var diadem = new T.Mesh(new T.TorusGeometry(0.11 * u, 0.014 * u, 6, 16, Math.PI * 1.2), trimMat);
        diadem.rotation.x = Math.PI * 0.48;
        diadem.position.set(0, 0.13 * u, 0.02 * u);
        var tressC = new T.Mesh(new T.ConeGeometry(0.095 * u, 0.42 * u, 8), hairMat);
        tressC.rotation.x = Math.PI * 0.88;
        tressC.position.set(0, -0.08 * u, -0.11 * u);
        var tressL = new T.Mesh(new T.ConeGeometry(0.055 * u, 0.34 * u, 7), hairMat);
        tressL.rotation.x = Math.PI * 0.92;
        tressL.position.set(-0.075 * u, -0.06 * u, -0.08 * u);
        var tressR = tressL.clone();
        tressR.position.x = 0.075 * u;
        regGrp.add(diadem, tressC, tressL, tressR);
      } else {
        /* Sculpted heroic jaw-beard / chin-guard & short war-crest */
        var beard = new T.Mesh(new T.ConeGeometry(0.072 * u, 0.16 * u, 7), hairMat);
        beard.rotation.x = Math.PI * 1.06;
        beard.position.set(0, -0.045 * u, 0.095 * u);
        var browBand = new T.Mesh(new T.TorusGeometry(0.115 * u, 0.016 * u, 6, 14), trimMat);
        browBand.rotation.x = Math.PI * 0.5;
        browBand.position.set(0, 0.125 * u, 0);
        regGrp.add(beard, browBand);
      }
      regGrp.traverse(function (n) { if (n.userData) n.userData.__lfgIgnoreBounds = true; });
      headBone.add(regGrp);
    }
  }

  function installStep14GenderDebounceAndAntiVibration() {
    var Models = root.LFGModels;
    if (Models && typeof Models.createHeroMesh === 'function' && !Models.__v14GenderWrapped) {
      Models.__v14GenderWrapped = true;
      var prevCreateHero = Models.createHeroMesh;
      Models.createHeroMesh = function (classId, opts) {
        var ss = resolveSaveStore();
        var p = ss && ss.profile;
        var cid = classId || (p && p.activeClassId) || 'ironclad_vanguard';
        var gen = (opts && opts.gender) || (p && p.genderByClass && p.genderByClass[cid]) || (p && p.heroGender) || 'MALE';
        var nextOpts = Object.assign({}, opts || {}, { gender: gen });
        var mesh = prevCreateHero.call(this, cid, nextOpts);
        if (mesh) applyDistinctGenderSilhouetteAndRegalia(mesh, cid, gen);
        return mesh;
      };
    }

    if (Models && typeof Models.animateHero === 'function' && !Models.__v14IdleAntiVibWrapped) {
      Models.__v14IdleAntiVibWrapped = true;
      var prevAnimH = Models.animateHero;
      Models.animateHero = function (mesh, hero, clockTime, dt) {
        if (mesh && hero) {
          var ud = mesh.userData || (mesh.userData = {});
          var ss = resolveSaveStore();
          var p = ss && ss.profile;
          var cid = hero.classId || ud.classId || 'ironclad_vanguard';
          var wantGen = hero.gender || (hero.isLocal && p && ((p.genderByClass && p.genderByClass[cid]) || p.heroGender)) || ud.gender || 'MALE';
          if (ud.__v14AppliedGender !== String(wantGen).toUpperCase() + ':' + cid) {
            applyDistinctGenderSilhouetteAndRegalia(mesh, cid, wantGen);
          }
          /* STEP 14A ANTI-VIBRATION LOCK: Clamp micro-displacements (< 0.014m) when velocity & input are idle! */
          var velSpd = Math.hypot(Number(hero.vx) || 0, Number(hero.vz) || 0);
          var inMag = Math.hypot(Number(hero.moveX) || 0, Number(hero.moveZ) || 0);
          var rx = Number.isFinite(hero._renderX) ? hero._renderX : (Number(hero.x) || mesh.position.x || 0);
          var rz = Number.isFinite(hero._renderZ) ? hero._renderZ : (Number(hero.z) || mesh.position.z || 0);
          var frameMove = (Number.isFinite(ud.__prevWorldX) && Number.isFinite(ud.__prevWorldZ))
            ? Math.hypot(rx - ud.__prevWorldX, rz - ud.__prevWorldZ)
            : 0;
          if (velSpd < 0.16 && inMag < 0.06 && frameMove < 0.045) {
            ud.__prevWorldX = rx;
            ud.__prevWorldZ = rz;
            ud.__smoothSpd = 0;
            hero.vx = 0;
            hero.vz = 0;
          }
        }
        return prevAnimH.apply(this, arguments);
      };
    }

    /* Formation Settle/Wake Hysteresis on AI Companions Out of Combat */
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && !CWP.__v14CompanionHysteresisHooked) {
      CWP.__v14CompanionHysteresisHooked = true;
      var prevStepH = CWP.step || CWP.stepTick;
      var hystStep = function (dt) {
        var out = prevStepH.apply(this, arguments);
        if (!this.inCombat && !this.pausedByStartMenu && Array.isArray(this.party)) {
          var lh = this.getLocalHero ? this.getLocalHero() : null;
          var lhMoving = lh && (Math.hypot(lh.vx || 0, lh.vz || 0) > 0.25 || Math.hypot(lh.moveX || 0, lh.moveZ || 0) > 0.08);
          for (var i = 0; i < this.party.length; i++) {
            var m = this.party[i];
            if (!m || m.isLocal || m.hp <= 0) continue;
            var mSpd = Math.hypot(m.vx || 0, m.vz || 0);
            if (!lhMoving && mSpd < 0.85) {
              if (!Number.isFinite(m.__v14AnchorX)) {
                m.__v14AnchorX = m.x; m.__v14AnchorZ = m.z;
              } else if (Math.hypot((m.x || 0) - m.__v14AnchorX, (m.z || 0) - m.__v14AnchorZ) < 0.52) {
                m.x = m.__v14AnchorX; m.z = m.__v14AnchorZ;
                m.prevX = m.x; m.prevZ = m.z;
                m.vx = 0; m.vz = 0;
              } else {
                m.__v14AnchorX = m.x; m.__v14AnchorZ = m.z;
              }
            } else {
              m.__v14AnchorX = NaN; m.__v14AnchorZ = NaN;
            }
          }
        }
        return out;
      };
      if (CWP.step) CWP.step = hystStep;
      else CWP.stepTick = hystStep;
    }

    /* Debounce Male / Female buttons (115ms) so rapid taps never stall the main thread */
    if (typeof document !== 'undefined' && !document.__v14GenderClickDebounced) {
      document.__v14GenderClickDebounced = true;
      var lastGenderTapMs = 0;
      ['pg-gender-male-btn', 'pg-gender-female-btn'].forEach(function (bid) {
        var b = document.getElementById(bid);
        if (!b) return;
        b.addEventListener('click', function (ev) {
          var now = Date.now();
          if (now - lastGenderTapMs < 120) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            return;
          }
          lastGenderTapMs = now;
          var wantG = (bid === 'pg-gender-female-btn') ? 'FEMALE' : 'MALE';
          var ss = resolveSaveStore();
          if (ss && ss.profile) {
            var cid = ss.profile.activeClassId || 'ironclad_vanguard';
            if (!ss.profile.genderByClass) ss.profile.genderByClass = {};
            ss.profile.genderByClass[cid] = wantG;
            ss.profile.heroGender = wantG;
          }
          var mBtn = document.getElementById('pg-gender-male-btn');
          var fBtn = document.getElementById('pg-gender-female-btn');
          if (mBtn) mBtn.classList.toggle('primary', wantG === 'MALE');
          if (fBtn) fBtn.classList.toggle('primary', wantG === 'FEMALE');
        }, true);
      });
    }
  }

  function mountStartMenuPreviewActionBtn() {
    if (typeof document === 'undefined' || document.getElementById('v14-pg-preview-action-btn')) return;
    var dragZone = document.getElementById('pg-turntable-drag');
    if (!dragZone) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'v14-pg-preview-action-btn';
    btn.className = 'btn primary';
    btn.style.cssText = 'margin-bottom:7px;padding:5px 14px;font-size:10.5px;border-radius:14px;box-shadow:0 4px 14px rgba(0,0,0,0.8);';
    btn.innerHTML = '&#9876; Preview Class Action';
    btn.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var w = resolveWorld();
      var lh = w && w.getLocalHero ? w.getLocalHero() : null;
      if (!lh) return;
      lh.comboStep = ((Number(lh.comboStep) || 0) % 3) + 1;
      lh.actionState = { mode: 'SKILL_RELEASE', kind: 'SKILL', timer: 0.48, total: 0.48 };
      if (w.callbacks && w.callbacks.onSfx) {
        w.callbacks.onSfx(lh.classId === 'sanctum_cleric' ? 'HEAL_CHIME' : 'ATTACK_SWING');
      }
    });
    dragZone.insertBefore(btn, dragZone.firstChild);
  }

  function syncStartMenuFriendsAndHeroesRosterCard() {
    if (typeof document === 'undefined') return;
    var pg = document.getElementById('pregame-start-screen');
    if (!pg || pg.classList.contains('hidden')) return;
    var ss = resolveSaveStore();
    if (!ss || !ss.profile) return;
    var p = ss.profile;

    var cols = pg.querySelectorAll('.pg-col');
    var rightCol = cols[cols.length - 1];
    if (!rightCol) return;

    var card = document.getElementById('v14-friends-roster-card');
    if (!card) {
      card = document.createElement('div');
      card.id = 'v14-friends-roster-card';
      var anchor = document.getElementById('v100-squad-names-card') || document.getElementById('pg-coop-status');
      if (anchor && anchor.parentNode === rightCol) {
        rightCol.insertBefore(card, anchor.nextSibling);
      } else {
        rightCol.insertBefore(card, rightCol.firstChild);
      }
    }

    var roleList = [
      { id: 'ironclad_vanguard', short: 'Vanguard', col: '#f87171' },
      { id: 'sanctum_cleric', short: 'Battle-Cleric', col: '#4ade80' },
      { id: 'arcane_magus', short: 'Magus', col: '#60a5fa' },
      { id: 'shadow_skirmisher', short: 'Skirmisher', col: '#34d399' }
    ];
    var actCid = p.activeClassId || 'ironclad_vanguard';
    var myGrid = roleList.map(function (r) {
      var cp = ss.getClassProgress ? ss.getClassProgress(r.id) : { level: 1 };
      var lv = Math.max(1, Number(cp && cp.level) || 1);
      return '<div class="v14-roster-chip' + (actCid === r.id ? ' active' : '') + '">' +
        '<span style="color:' + r.col + ';font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + r.short + '</span>' +
        '<strong style="color:#fde047;flex-shrink:0;">Lv.' + lv + '</strong>' +
      '</div>';
    }).join('');

    /* Collect cached Co-Op Soul-Echo friends & live room peers */
    var friends = [];
    var seenNames = {};
    var w = resolveWorld();
    if (w && w.roomClient && w.roomClient.peers && typeof w.roomClient.peers === 'object') {
      var pKeys = Object.keys(w.roomClient.peers);
      for (var pi = 0; pi < pKeys.length; pi++) {
        var pr = w.roomClient.peers[pKeys[pi]];
        if (pr && pr.name && !seenNames[pr.name]) {
          seenNames[pr.name] = true;
          friends.push({ name: pr.name, cls: pr.classId || 'ironclad_vanguard', lv: pr.level || 1, live: true });
        }
      }
    }
    var rawEchoes = p.soulEchoFriends || p.cachedFriendEchoes || p.friendRoster || {};
    var eList = Array.isArray(rawEchoes) ? rawEchoes : Object.keys(rawEchoes).map(function (k) { return rawEchoes[k]; });
    for (var ei = 0; ei < eList.length; ei++) {
      var ef = eList[ei];
      var fnm = ef && (ef.heroName || ef.name);
      if (fnm && !seenNames[fnm]) {
        seenNames[fnm] = true;
        friends.push({ name: fnm, cls: ef.classId || 'ironclad_vanguard', lv: Math.max(1, Number(ef.level) || 1), live: false });
      }
    }

    var clsShort = { ironclad_vanguard: 'Tank', sanctum_cleric: 'Cleric', arcane_magus: 'Magus', shadow_skirmisher: 'Skirm' };
    var friendsHtml = friends.length > 0
      ? ('<div class="v14-roster-grid">' + friends.slice(0, 6).map(function (f) {
          var escNm = String(f.name).replace(/&/g, '&amp;').replace(/</g, '&lt;');
          return '<div class="v14-roster-chip">' +
            '<span style="color:' + (f.live ? '#4ade80' : '#e2e8f0') + ';font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + (f.live ? '&#9679; ' : '') + escNm + '</span>' +
            '<span style="color:#93c5fd;font-weight:800;flex-shrink:0;">' + (clsShort[f.cls] || 'Hero') + ' Lv.' + f.lv + '</span>' +
          '</div>';
        }).join('') + '</div>')
      : '<div style="font-size:8.9px;color:#94a3b8;">Join a 4-Letter Co-Op Room with friends to sync their Heroes, Classes &amp; Levels here for Soul-Echo runs.</div>';

    var sig = actCid + ':' + myGrid.length + ':' + friends.map(function (x) { return x.name + x.lv + x.live; }).join(',');
    if (card.dataset.v14Sig !== sig) {
      card.dataset.v14Sig = sig;
      card.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;">' +
          '<strong style="font-size:10.3px;color:#7dd3fc;">&#9876; Your Heroes &amp; Friends Roster</strong>' +
          '<span style="font-size:8.5px;color:#fde68a;font-weight:800;">' + (friends.length > 0 ? (friends.length + ' Friends Synced') : '4 Classes') + '</span>' +
        '</div>' +
        '<div class="v14-roster-grid">' + myGrid + '</div>' +
        '<div style="font-size:8.8px;font-weight:800;color:#fde047;margin-top:2px;">Co-Op &amp; Soul-Echo Friends:</div>' +
        friendsHtml;
    }
  }

 function bootStep12aPerfAndSpar() {
 installStep14BootMenuGateAndBackGesture();
 installStep13WebglBlackoutAndFullscreenGuards();
 installStep14GenderDebounceAndAntiVibration();
 installStep13OverlandChestContextAnd3dTapFix();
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
 GWM.prototype.renderFrame = function (scene, camera) {
 sanitizeCameraAndCompanionNearFade(scene, camera);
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
 version: '1.4.0-STEP14',
 state: s11a,
 isMobileOrTouchViewport: isMobileOrTouchViewport,
 shortestAngleDelta: shortestAngleDelta,
 shortestAngleLerp: shortestAngleLerp,
 endFriendlySparCleanly: endFriendlySparCleanly,
 sanitizeSavedSparStateOnWorld: sanitizeSavedSparStateOnWorld,
 formatStartMenuHeroCardsAndButtons: formatStartMenuHeroCardsAndButtons,
 syncMobileGpuAndEstateDoorColliders: syncMobileGpuAndEstateDoorColliders,
 findReadyOverlandChestNearHero: findReadyOverlandChestNearHero,
 sanitizeCameraAndCompanionNearFade: sanitizeCameraAndCompanionNearFade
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
