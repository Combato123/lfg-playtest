/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 OPEN BETA LAUNCH FIX (?v=237):
 * 1. TOP-RIGHT GEAR & SKILLS PIXEL-LOCKED ANTI-JITTER (LOCKS 50ms/140ms BADGE
 *    TOGGLE WAR INTO FIXED-WIDTH CORNER PILLS + SYNCED ?v=237 BADGES & SW)
 * 2. 40 HZ HOME EXIT PILL DE-FLICKER + DEDICATED 1-TAP ZONE EXIT HUD BUTTON
 *    ([Exit Estate] / [End Spar] / [Leave Dungeon] BELOW GEAR | SKILLS | TOME)
 * 3. ESTATE PROPORTIONAL FURNITURE SCALING, SOLID WALKING COLLIDERS &
 *    3D FLOOR TAP-TO-SELECT / TAP-TO-RELOCATE IN DECOR STUDIO
 * 4. SELF-CONTAINED SINGLE-ROOM SPARRING DOJO ARENA + LIVE 5-STEP ADVENTURER
 *    TUTORIAL TRACKER & SIX LANDS CODEX LORE READER
 * 5. INTERACTIVE PC KEYBIND REMAPPING + CAMERA SENSITIVITY SLIDER & 1-TAP
 *    [AUTO-EQUIP BEST] GEAR UPGRADE BUTTON IN #gear-drawer
 * File: lfg_launch_fix_v237.js
 * Architecture: Crash-Safe Modular Overlay (PB-GAME-POLISH-001, DEC-007, DEC-124)
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_LAUNCH_FIX_V237_APPLIED__) return;
 root.__LFG_LAUNCH_FIX_V237_APPLIED__ = true;

 var v237 = {
  world: null,
  saveStore: null,
  listeningActionKey: null,
  activeCodexChapter: 'FIRST_BELL',
  selectedFurnUid: null,
  tapStart: null,
  lastBadgeSyncMs: 0,
  lastUiSyncMs: 0,
  dojoPrevZone: 'CAMP',
  dojoPrevPos: null,
  inDojoArena: false,
  raycaster: null,
  ndcVec: null,
  floorPlane: null,
  hitVec: null
 };

 var DEFAULT_KEYBINDS = {
  MOVE_FORWARD: 'W',
  MOVE_LEFT: 'A',
  MOVE_BACK: 'S',
  MOVE_RIGHT: 'D',
  SKILL_1: '1',
  SKILL_2: '2',
  SKILL_3: '3',
  SKILL_4: '4',
  ULTIMATE: 'R',
  BAR_SWAP: 'Tab',
  INTERACT: 'F',
  MOUNT: 'H',
  WORLD_MAP: 'M',
  GEAR_BAG: 'I',
  SKILLS_TOME: 'K'
 };

 var KEYBIND_LABELS = [
  { id: 'MOVE_FORWARD', lbl: 'Move Forward' },
  { id: 'MOVE_LEFT', lbl: 'Strafe Left' },
  { id: 'MOVE_BACK', lbl: 'Move Backward' },
  { id: 'MOVE_RIGHT', lbl: 'Strafe Right' },
  { id: 'SKILL_1', lbl: 'Ability Slot 1' },
  { id: 'SKILL_2', lbl: 'Ability Slot 2' },
  { id: 'SKILL_3', lbl: 'Ability Slot 3' },
  { id: 'SKILL_4', lbl: 'Ability Slot 4' },
  { id: 'ULTIMATE', lbl: 'Ultimate Ability' },
  { id: 'BAR_SWAP', lbl: 'Swap Bar 1 / Bar 2' },
  { id: 'INTERACT', lbl: 'Context Interact' },
  { id: 'MOUNT', lbl: 'Summon Riding Mount' },
  { id: 'WORLD_MAP', lbl: 'Open World Map' },
  { id: 'GEAR_BAG', lbl: 'Open Gear & Vault' },
  { id: 'SKILLS_TOME', lbl: 'Open Skills Tome' }
 ];

 var SIX_LANDS_LORE_CODEX = [
  {
   id: 'FIRST_BELL',
   title: 'I. The Fracture of the First-Bell',
   subtitle: 'Ashenhold Basin & Sunken Reliquary Chronicle',
   body: 'Three centuries before the Lantern Watch stood guard on the South Stone Bridge, the First-Bell hung silent beneath Ashenhold Cathedral. Forged from meteoric Bell-Iron and tuned to hold back the Pale-Choir tide, its lower bronze rim cracked when unknown saboteurs pried open the Sunken Reliquary sluice-bolts. Every resonant chime since has awakened dormant relics across the Six Lands -- calling Vanguards, Sanctum Clerics, Arcane Magi, and Shadow Skirmishers to the Basin.'
  },
  {
   id: 'HOLY_TRINITY',
   title: 'II. Oath of the Four Orders & Weaving',
   subtitle: 'Tactical Combat Primer (Tank, Battle-Cleric & DPS)',
   body: 'No company survives the deep vaults alone. Ironclad Vanguards anchor the frontline with 6-second Opening Taunts and converging Purple-to-Gold Fury-Blocks (+2.5s Guard Taunt refresh). Sanctum Clerics weave Radiant Sun-Bolts (+6 Magicka) and Sanctuary Wards while locking [HEAL FOCUS] on wounded allies. Arcane Magi and Shadow Skirmishers exploit Toppled Boss Posture (+35% Exposed damage) and press gold-lit skills right after basic swings for +15% Weave Power.'
  },
  {
   id: 'SIX_REGIONS',
   title: 'III. Atlas of the Six Lands',
   subtitle: 'Ashenhold, Qadira, Kurgan Ring, Reedhaven, Frostbridge & Thalassa',
   body: 'Beyond Ashenhold Basin (Lv. 1-14) lie five connected territories gated by Hero Level: the Smoked-Copper kilns of the Qadiran Glass Wastes (Lv. 10+), the fulgurite monoliths of the Steppe & Salt Highlands (Lv. 16+), the living-iron canals of the Reed-Fen Lowlands (Lv. 20+), the rime-steel passes of Frostbridge & Sun-Pass (Lv. 30+), and the Sea-Bell promontories of Tidal Harbor Reach (Lv. 36-50).'
  },
  {
   id: 'RELICS_AND_ESTATES',
   title: 'IV. 52 Relic Sets, Estates & Sovereign Seals',
   subtitle: 'Progression from Ragtag Outrider to Lv. 50 Astral Sovereign',
   body: 'Every hero begins bare-fisted on the southern outskirts road. Completing Watch-Captain Vane\'s opening patrol grants your first dedicated class weapon and Outrider Riding Steed. Collect 52 hand-crafted 5-piece sets across Overland delves, 6 Regional Dungeons, and 4 Weekly 8-Hero Grand Trials, while claiming up to 18 Regional City Estates (Starter Quarters, Earned Luxury Manors, and Sovereign Crown Palaces).'
  }
 ];

 function esc(s) {
  return String(s === undefined || s === null ? '' : s)
   .replace(/&/g, '&amp;')
   .replace(/</g, '&lt;')
   .replace(/>/g, '&gt;')
   .split('"').join('&quot;');
 }

 function resolveWorld() {
  if (v237.world) return v237.world;
  var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
  var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
  var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
  var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
  var c5 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.world;
  v237.world = c1 || c2 || c3 || c4 || c5 || null;
  if (v237.world && v237.world.saveStore && !v237.saveStore) {
   v237.saveStore = v237.world.saveStore;
  }
  return v237.world;
 }

 function resolveSaveStore() {
  if (v237.saveStore) return v237.saveStore;
  var w = resolveWorld();
  if (w && w.saveStore) {
   v237.saveStore = w.saveStore;
   return v237.saveStore;
  }
  var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
  var s2 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state && root.LFGPatchV085_HUD.state.saveStore;
  v237.saveStore = s1 || s2 || null;
  return v237.saveStore;
 }

 function showToast(msg) {
  if (typeof document === 'undefined' || !msg) return;
  var el = document.getElementById('combat-toast');
  if (!el) return;
  el.textContent = msg;
  el.style.display = 'block';
 }

 function getActiveHeroLevel(ss) {
  var store = ss || resolveSaveStore();
  if (!store || !store.profile) return 1;
  var cid = store.profile.activeClassId || 'ironclad_vanguard';
  var cp = store.getClassProgress ? store.getClassProgress(cid) : { level: 1 };
  return Math.max(1, Number(cp && cp.level) || 1);
 }

 /* ==========================================================================
  * 1. STYLES & PIXEL-LOCKED TOP-RIGHT [GEAR] | [SKILLS] | [TOME] ANTI-JITTER
  * ========================================================================== */
 function injectV237Styles() {
  if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v237-launch-fix-styles')) return;
  var st = document.createElement('style');
  st.id = 'lfg-v237-launch-fix-styles';
  st.textContent = [
   /* Lock top-right medallion dimensions & remove inline badge flow width changes! */
   'html body #top-right-utils {',
   ' position: fixed !important; top: calc(7px + env(safe-area-inset-top, 0px)) !important;',
   ' right: max(10px, env(safe-area-inset-right, 10px)) !important;',
   ' display: flex !important; gap: 6px !important; align-items: center !important;',
   ' flex-wrap: nowrap !important; transform: translateZ(0) !important; will-change: auto !important;',
   '}',
   'html body #top-right-utils .v100-tr-medallion {',
   ' position: relative !important; box-sizing: border-box !important;',
   ' height: 30px !important; min-height: 30px !important; max-height: 30px !important;',
   ' justify-content: center !important; padding: 4px 10px !important;',
   ' transition: border-color 0.15s ease, color 0.15s ease !important;',
   ' flex: 0 0 auto !important;',
   '}',
   'html body #top-right-utils #armory-open-btn { width: 70px !important; min-width: 70px !important; max-width: 70px !important; }',
   'html body #top-right-utils #skills-open-btn { width: 74px !important; min-width: 74px !important; max-width: 74px !important; }',
   'html body #top-right-utils #menu-toggle-btn { width: 72px !important; min-width: 72px !important; max-width: 72px !important; }',
   'html body #gear-alert-badge, html body #skills-alert-badge {',
   ' display: none !important; width: 0 !important; margin: 0 !important; padding: 0 !important; overflow: hidden !important;',
   '}',
   '.v237-corner-pill {',
   ' position: absolute; top: -5px; right: -5px; min-width: 16px; height: 16px;',
   ' padding: 0 4px; border-radius: 8px; font-family: -apple-system, BlinkMacSystemFont, sans-serif;',
   ' font-size: 9px; font-weight: 900; line-height: 14px; text-align: center;',
   ' background: #0f172a; border: 1.5px solid #facc15; color: #fef08a;',
   ' box-shadow: 0 2px 5px rgba(0,0,0,0.88); pointer-events: none; display: none; z-index: 3;',
   '}',
   '.v237-corner-pill.gear { border-color: #4ade80; color: #86efac; }',
   '.v237-corner-pill.active { display: inline-block; }',

   /* Persistent 1-Tap Zone Exit HUD Button right below Gear | Skills | Tome */
   '#v237-zone-exit-hud-btn {',
   ' position: fixed; top: calc(42px + env(safe-area-inset-top, 0px));',
   ' right: max(10px, env(safe-area-inset-right, 10px)); z-index: 10;',
   ' display: none; align-items: center; gap: 5px; padding: 5px 11px;',
   ' border-radius: 9px; font-family: "Cinzel", Georgia, serif; font-size: 10px; font-weight: 900;',
   ' background: linear-gradient(135deg, rgba(127, 29, 29, 0.95), rgba(69, 10, 10, 0.98));',
   ' border: 1.5px solid #fca5a5; color: #fef2f2; cursor: pointer; pointer-events: auto;',
   ' box-shadow: 0 4px 12px rgba(0,0,0,0.82); white-space: nowrap;',
   '}',
   '#v237-zone-exit-hud-btn:hover { border-color: #fde047; color: #fef08a; }',
   'body.v234-pregame-active #v237-zone-exit-hud-btn { display: none !important; }',

   /* Selected Decor Prop Highlight Pill & Codex Modal */
   '#v237-codex-lore-modal .v237-codex-tabs { display: flex; gap: 5px; flex-wrap: wrap; }',
   '#v237-codex-lore-modal .v237-parchment {',
   ' background: linear-gradient(170deg, rgba(28, 23, 44, 0.96), rgba(14, 12, 26, 0.98));',
   ' border: 1.5px solid rgba(212, 175, 55, 0.52); border-radius: 10px; padding: 11px 13px;',
   ' color: #e2e8f0; font-size: 11px; line-height: 1.52;',
   '}',
   '.v237-tut-step-row {',
   ' display: flex; align-items: center; justify-content: space-between; gap: 8px;',
   ' padding: 6px 9px; border-radius: 8px; background: rgba(15, 23, 42, 0.86);',
   ' border: 1px solid rgba(148, 163, 184, 0.28); font-size: 10.2px;',
   '}',
   '.v237-tut-step-row.done { border-color: rgba(74, 222, 128, 0.55); background: rgba(6, 78, 59, 0.28); }',
   '.v237-kb-btn.listening { border-color: #4ade80 !important; color: #86efac !important; box-shadow: 0 0 10px rgba(74,222,128,0.45); }'
  ].join('\n');
  document.head.appendChild(st);
 }

 function lockLegacyBadgeSpansAndSyncCornerPills() {
  if (typeof document === 'undefined') return;
  var txtDesc = null;
  try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}

  /* Neutralize 50ms lfg_render_hud.js & 140ms lfg_skills_120_v100.js writes to #skills-alert-badge / #gear-alert-badge */
  ['gear-alert-badge', 'skills-alert-badge'].forEach(function (bid) {
   var sp = document.getElementById(bid);
   if (sp && !sp.__v237LockedEmpty) {
    sp.__v237LockedEmpty = true;
    try {
     if (txtDesc && txtDesc.set) txtDesc.set.call(sp, '');
     Object.defineProperty(sp, 'textContent', {
      configurable: true,
      get: function () { return ''; },
      set: function () { /* Locked by v237 anti-jitter corner pill */ }
     });
    } catch (_) {}
   }
  });

  var armBtn = document.getElementById('armory-open-btn');
  var skBtn = document.getElementById('skills-open-btn');
  if (!armBtn || !skBtn) return;

  var gearPill = document.getElementById('v237-gear-corner-pill');
  if (!gearPill) {
   gearPill = document.createElement('span');
   gearPill.id = 'v237-gear-corner-pill';
   gearPill.className = 'v237-corner-pill gear';
   armBtn.appendChild(gearPill);
  }
  var skPill = document.getElementById('v237-skills-corner-pill');
  if (!skPill) {
   skPill = document.createElement('span');
   skPill.id = 'v237-skills-corner-pill';
   skPill.className = 'v237-corner-pill';
   skBtn.appendChild(skPill);
  }

  var ss = resolveSaveStore();
  if (!ss || !ss.profile) return;
  var p = ss.profile;
  var cid = p.activeClassId || 'ironclad_vanguard';
  var cp = ss.getClassProgress ? ss.getClassProgress(cid) : null;

  var spPts = cp ? ((Number(cp.unspentSkillPoints) || 0) + (Number(cp.unspentAttributePoints) || 0)) : 0;
  var wantSkTxt = spPts > 0 ? String(spPts) : '';
  if (skPill.dataset.v237Val !== wantSkTxt) {
   skPill.dataset.v237Val = wantSkTxt;
   skPill.textContent = wantSkTxt;
   skPill.classList.toggle('active', spPts > 0);
  }

  var upgCnt = countBagUpgradesForActiveClass(ss);
  var wantGearTxt = upgCnt > 0 ? ('+' + upgCnt) : '';
  if (gearPill.dataset.v237Val !== wantGearTxt) {
   gearPill.dataset.v237Val = wantGearTxt;
   gearPill.textContent = wantGearTxt;
   gearPill.classList.toggle('active', upgCnt > 0);
  }
 }

 /* ==========================================================================
  * 2. 40 HZ HOME EXIT PILL DE-FLICKER & 1-TAP DEDICATED ZONE EXIT HUD BUTTON
  * ========================================================================== */
 function exitCurrentInstancedZoneCleanly() {
  var w = resolveWorld();
  if (!w) return;
  if (v237.inDojoArena || w.isSparring) {
   leaveSingleRoomSparringDojo();
   return;
  }
  if (w.zone === 'HOME') {
   if (w.inCombat) {
    showToast('Finish active combat before exiting your Estate!');
    return;
   }
   var bar = typeof document !== 'undefined' ? document.getElementById('furniture-studio-bar') : null;
   if (bar && bar.classList.contains('active')) {
    var dn = document.getElementById('v100-s10d-done-btn') || document.getElementById('furn-done-btn');
    if (dn) dn.click();
    bar.classList.remove('active');
   }
   if (root.LFGPatchV086_HudWorld && typeof root.LFGPatchV086_HudWorld.endEstateTourIfActive === 'function') {
    root.LFGPatchV086_HudWorld.endEstateTourIfActive(true);
   }
   if (typeof w.enterCamp === 'function') {
    w.enterCamp();
   }
   showToast('Exited Estate to Open-World Sanctuary Courtyard.');
   return;
  }
  if (w.zone === 'DUNGEON') {
   if (typeof w.enterCamp === 'function') {
    w.inCombat = false;
    w.enterCamp();
    showToast('Left Dungeon -- returned to Open-World Sanctuary Courtyard.');
   }
  }
 }

 function installContextPillDeFlickerAndZoneExitHudBtn() {
  if (typeof document === 'undefined') return;

  /* Mount persistent 1-tap Zone Exit button right below top-right medallions */
  if (!document.getElementById('v237-zone-exit-hud-btn') && document.body) {
   var btn = document.createElement('button');
   btn.type = 'button';
   btn.id = 'v237-zone-exit-hud-btn';
   btn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    exitCurrentInstancedZoneCleanly();
   });
   document.body.appendChild(btn);
  }

  /* Unify HOME exit label across lfg_qa_grind_fix_v091.js & lfg_estates_18_v100.js so #context-action-pill never flickers at 40 Hz! */
  var ctxPill = document.getElementById('context-action-pill');
  if (ctxPill && !ctxPill.__v237DeFlickered) {
   ctxPill.__v237DeFlickered = true;
   var txtDesc = null;
   try { txtDesc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
   if (txtDesc && txtDesc.get && txtDesc.set) {
    Object.defineProperty(ctxPill, 'textContent', {
     configurable: true,
     get: function () { return txtDesc.get.call(this); },
     set: function (val) {
      var s = String(val === undefined || val === null ? '' : val);
      var w = resolveWorld();
      if (w && w.zone === 'HOME' && (/Return to Open World Courtyard/i.test(s) || /Exit .*Estate to Courtyard/i.test(s))) {
       var spec = (root.LFGEstates18 && root.LFGEstates18.getActiveEstateSpec)
        ? root.LFGEstates18.getActiveEstateSpec(w, w.saveStore)
        : null;
       s = 'Exit ' + ((spec && spec.cityName) ? (spec.cityName + ' ') : '') + 'Estate to Courtyard [F]';
      }
      if (txtDesc.get.call(this) !== s) {
       txtDesc.set.call(this, s);
      }
     }
    });
   }
  }
 }

 function syncZoneExitHudButtonState() {
  if (typeof document === 'undefined') return;
  var btn = document.getElementById('v237-zone-exit-hud-btn');
  if (!btn) return;
  var w = resolveWorld();
  if (!w || w.pausedByStartMenu) {
   if (btn.style.display !== 'none') btn.style.display = 'none';
   return;
  }
  var wantLbl = '';
  if (v237.inDojoArena || w.isSparring) {
   wantLbl = '\u21A9 Leave Sparring Dojo';
  } else if (w.zone === 'HOME') {
   wantLbl = '\u21A9 Exit Estate';
  } else if (w.zone === 'DUNGEON') {
   wantLbl = '\u21A9 Leave Dungeon';
  }
  if (!wantLbl) {
   if (btn.style.display !== 'none') btn.style.display = 'none';
  } else {
   if (btn.textContent !== wantLbl) btn.textContent = wantLbl;
   if (btn.style.display !== 'inline-flex') btn.style.display = 'inline-flex';
  }
 }

 /* ==========================================================================
  * 3. ESTATE PROPORTIONAL FURNITURE SCALING, SOLID WALKING COLLIDERS &
  *    3D FLOOR TAP-TO-SELECT / TAP-TO-RELOCATE IN DECOR STUDIO
  * ========================================================================== */
 function isWalkOverFloorProp(f) {
  if (!f) return true;
  var s = (String(f.kind || '') + ' ' + String(f.label || '')).toLowerCase();
  return /rug|carpet|mat|mosaic|runner|petal|decal|tile|circle/.test(s);
 }

 function computeNormalizedPropScale(f) {
  var userMul = Number(f && f.__v237UserScale);
  if (!Number.isFinite(userMul) || userMul <= 0) {
   var rawS = Number(f && f.scale) || 1.0;
   userMul = (rawS > 0.3 && rawS < 2.6) ? rawS : 1.0;
   if (f) f.__v237UserScale = userMul;
  }
  var k = (String((f && f.kind) || '') + ' ' + String((f && f.label) || '')).toLowerCase();
  /* Proportional 1.8m Hero-Relative Estate Scale (prevents oversized props dwarfing Starter/Manor rooms) */
  var baseFactor = 0.84;
  if (/tree|fountain|statue|throne|canopy|arch|pillar|hearth|forge|chandelier|gazebo/.test(k)) {
   baseFactor = 0.76;
  } else if (/rug|carpet|table|banquet|bed|bookshelf|wardrobe|altar/.test(k)) {
   baseFactor = 0.82;
  } else if (/lantern|candle|chalice|trophy|vase|scroll|cushion/.test(k)) {
   baseFactor = 0.92;
  }
  return Math.max(0.45, Math.min(2.15, userMul * baseFactor));
 }

 function resolveHomeEstateWallsAndFurnitureColliders(world) {
  if (!world || world.zone !== 'HOME' || world.pausedByStartMenu) return;
  var ss = world.saveStore || resolveSaveStore();
  var E18 = root.LFGEstates18;
  var spec = (E18 && typeof E18.getActiveEstateSpec === 'function') ? E18.getActiveEstateSpec(world, ss) : null;
  var tier = (spec && spec.tier) || 'STARTER';
  var hallR = (spec && Number(spec.hallRadius)) || 16.0;

  var units = Array.isArray(world.party) ? world.party : [];
  var props = (ss && ss.profile && Array.isArray(ss.profile.placedFurnishings)) ? ss.profile.placedFurnishings : [];
  var studioBar = typeof document !== 'undefined' ? document.getElementById('furniture-studio-bar') : null;
  var editingDecor = !!(studioBar && studioBar.classList.contains('active'));

  for (var ui = 0; ui < units.length; ui++) {
   var u = units[ui];
   if (!u || u.hp <= 0 || !Number.isFinite(u.x) || !Number.isFinite(u.z)) continue;
   var ux = u.x, uz = u.z;

   /* 1. Tier-Accurate Outer Room Wall Clamp so heroes never walk off the floor into void */
   if (tier === 'STARTER') {
    ux = Math.max(-7.85, Math.min(7.85, ux));
    uz = Math.max(-6.95, Math.min(8.15, uz));
   } else if (tier === 'MANOR') {
    var inCrossWing = (uz >= -6.4 && uz <= 4.0);
    var maxX = inCrossWing ? 12.4 : 8.75;
    ux = Math.max(-maxX, Math.min(maxX, ux));
    uz = Math.max(-10.7, Math.min(10.7, uz));
   } else {
    var rNow = Math.hypot(ux, uz);
    var limR = Math.max(14.0, hallR - 1.35);
    if (rNow > limR) {
     ux *= (limR / rNow);
     uz *= (limR / rNow);
    }
   }

   /* 2. Solid 2D Oriented-Box / Radius Collision against Placed Non-Rug Furnishings */
   if (!editingDecor) {
    for (var pi = 0; pi < props.length; pi++) {
     var pr = props[pi];
     if (!pr || pr.isPreviewGhost || (pr.zonePlaced && pr.zonePlaced !== 'HOME')) continue;
     if (Number(pr.y || 0) > 1.35 || isWalkOverFloorProp(pr)) continue;
     var sc = computeNormalizedPropScale(pr);
     var hx = Math.max(0.38, Math.min(2.4, (Number(pr.hx) || 0.72) * sc)) + 0.34;
     var hz = Math.max(0.38, Math.min(2.4, (Number(pr.hz) || 0.72) * sc)) + 0.34;
     var dx = ux - (Number(pr.x) || 0);
     var dz = uz - (Number(pr.z) || 0);
     if (Math.abs(dx) > hx + 1.2 || Math.abs(dz) > hz + 1.2) continue;

     var yaw = Number(pr.yaw) || ((Number(pr.rotDeg) || 0) * Math.PI / 180);
     var c = Math.cos(-yaw), s = Math.sin(-yaw);
     var lx = dx * c - dz * s;
     var lz = dx * s + dz * c;
     if (Math.abs(lx) < hx && Math.abs(lz) < hz) {
      var penX = hx - Math.abs(lx);
      var penZ = hz - Math.abs(lz);
      if (penX < penZ) {
       lx = (lx >= 0 ? hx : -hx);
      } else {
       lz = (lz >= 0 ? hz : -hz);
      }
      var c2 = Math.cos(yaw), s2 = Math.sin(yaw);
      ux = (Number(pr.x) || 0) + (lx * c2 - lz * s2);
      uz = (Number(pr.z) || 0) + (lx * s2 + lz * c2);
     }
    }
   }

   if (Math.abs(ux - u.x) > 0.0005 || Math.abs(uz - u.z) > 0.0005) {
    var dltX = ux - u.x, dltZ = uz - u.z;
    u.x = ux; u.z = uz;
    if (Number.isFinite(u.prevX)) u.prevX += dltX;
    if (Number.isFinite(u.prevZ)) u.prevZ += dltZ;
   }
  }
 }

 function syncEstateFurnitureMeshProportions(worldGroup) {
  var w = resolveWorld();
  var ss = resolveSaveStore();
  if (!w || w.zone !== 'HOME' || !worldGroup || !ss || !ss.profile) return;
  var props = ss.profile.placedFurnishings;
  if (!Array.isArray(props) || props.length === 0) return;

  var byUid = {};
  for (var i = 0; i < props.length; i++) {
   var p = props[i];
   if (p && p.uid) byUid[p.uid] = p;
  }

  worldGroup.traverse(function (obj) {
   if (!obj || !obj.userData) return;
   var uid = obj.userData.furnUid || obj.userData.uid || obj.userData.placedUid;
   if (uid && byUid[uid]) {
    var wantSc = computeNormalizedPropScale(byUid[uid]);
    if (Math.abs((obj.scale.x || 1) - wantSc) > 0.015) {
     obj.scale.setScalar(wantSc);
    }
   }
  });
 }

 function installDecorStudioTapToSelectAndMove() {
  if (typeof document === 'undefined' || document.__v237DecorTapBound) return;
  document.__v237DecorTapBound = true;

  var panZone = document.getElementById('camera-pan-zone') || document.getElementById('webgl-canvas');
  if (!panZone) return;

  panZone.addEventListener('pointerdown', function (ev) {
   v237.tapStart = { x: ev.clientX, y: ev.clientY, t: Date.now() };
  }, false);

  panZone.addEventListener('pointerup', function (ev) {
   if (!v237.tapStart) return;
   var moved = Math.hypot(ev.clientX - v237.tapStart.x, ev.clientY - v237.tapStart.y);
   var dtMs = Date.now() - v237.tapStart.t;
   v237.tapStart = null;
   if (moved > 14 || dtMs > 420) return;

   var bar = document.getElementById('furniture-studio-bar');
   var w = resolveWorld();
   var ss = resolveSaveStore();
   var T = root.THREE;
   if (!bar || !bar.classList.contains('active') || !w || w.zone !== 'HOME' || !ss || !ss.profile || !T) return;

   var cam = (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.camera) ||
    (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.camera) ||
    (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.camera);
   if (!cam) return;

   if (!v237.raycaster) {
    v237.raycaster = new T.Raycaster();
    v237.ndcVec = new T.Vector2();
    v237.floorPlane = new T.Plane(new T.Vector3(0, 1, 0), 0);
    v237.hitVec = new T.Vector3();
   }

   var vw = Math.max(320, Number(root.innerWidth) || 800);
   var vh = Math.max(240, Number(root.innerHeight) || 450);
   v237.ndcVec.set((ev.clientX / vw) * 2 - 1, -(ev.clientY / vh) * 2 + 1);
   v237.raycaster.setFromCamera(v237.ndcVec, cam);
   var hit = v237.raycaster.ray.intersectPlane(v237.floorPlane, v237.hitVec);
   if (!hit) return;

   var props = (ss.profile.placedFurnishings || []).filter(function (f) {
    return f && (!f.zonePlaced || f.zonePlaced === 'HOME');
   });
   if (props.length === 0) return;

   /* 1. Check if user tapped directly on an existing prop (within 1.35m) to select it */
   var nearProp = null, bestD = 1.38;
   for (var i = 0; i < props.length; i++) {
    var d = Math.hypot((props[i].x || 0) - hit.x, (props[i].z || 0) - hit.z);
    if (d < bestD) { bestD = d; nearProp = props[i]; }
   }

   var statusLbl = document.getElementById('furn-status-lbl');
   if (nearProp && nearProp.uid !== v237.selectedFurnUid) {
    v237.selectedFurnUid = nearProp.uid;
    w.selectedFurnitureUid = nearProp.uid;
    if (statusLbl) {
     statusLbl.textContent = 'Selected: ' + (nearProp.label || nearProp.kind) + ' -- Tap anywhere on floor to relocate, or tap Rotate / Store.';
    }
    showToast('Selected ' + (nearProp.label || 'Furnishing') + ' -- tap any floor spot to move it there!');
    return;
   }

   /* 2. Relocate active/last prop to tapped floor coordinate (clamped inside room bounds) */
   var activeProp = props.find(function (f) { return f.uid === (v237.selectedFurnUid || w.selectedFurnitureUid); }) ||
    props.find(function (f) { return f.isPreviewGhost; }) ||
    props[props.length - 1];
   if (!activeProp) return;

   var E18 = root.LFGEstates18;
   var spec = (E18 && E18.getActiveEstateSpec) ? E18.getActiveEstateSpec(w, ss) : null;
   var maxR = Math.max(7.4, ((spec && spec.hallRadius) || 16.0) - 1.8);
   var tx = Math.round(hit.x * 4) / 4;
   var tz = Math.round(hit.z * 4) / 4;
   if (spec && spec.tier === 'STARTER') {
    tx = Math.max(-7.3, Math.min(7.3, tx));
    tz = Math.max(-6.4, Math.min(7.5, tz));
   } else {
    var hr = Math.hypot(tx, tz);
    if (hr > maxR) { tx *= (maxR / hr); tz *= (maxR / hr); }
   }

   activeProp.x = tx;
   activeProp.z = tz;
   v237.selectedFurnUid = activeProp.uid;
   w.selectedFurnitureUid = activeProp.uid;
   ss.save();

   var p2Mgr = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.worldMgr;
   var owMgr = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr;
   var mgr = p2Mgr || owMgr;
   if (mgr && typeof mgr.rebuildPlacedFurnishings === 'function') {
    try { mgr.rebuildPlacedFurnishings(); } catch (_) {}
   } else if (mgr && mgr.lastWorldGroup && mgr.lastScene && typeof mgr.buildZone === 'function') {
    try { mgr.buildZone(mgr.lastWorldGroup, mgr.lastScene, 'HOME'); } catch (_) {}
   }
   if (statusLbl) {
    statusLbl.textContent = 'Moved ' + (activeProp.label || activeProp.kind) + ' to (' + tx.toFixed(1) + 'm, ' + tz.toFixed(1) + 'm).';
   }
  }, false);

  /* Track Scale +/- clicks onto __v237UserScale so user scaling works smoothly on top of proportional base scale */
  document.addEventListener('click', function (ev) {
   var t = ev.target;
   if (!t || !t.closest) return;
   if (t.closest('#furn-scale-up-btn, #furn-scale-down-btn')) {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    if (!w || !ss || !ss.profile) return;
    var uid = v237.selectedFurnUid || w.selectedFurnitureUid;
    var list = ss.profile.placedFurnishings || [];
    var pr = list.find(function (f) { return f && f.uid === uid; }) || list[list.length - 1];
    if (pr) {
     var delta = t.closest('#furn-scale-up-btn') ? 0.12 : -0.12;
     pr.__v237UserScale = Math.max(0.55, Math.min(1.85, (Number(pr.__v237UserScale) || 1.0) + delta));
     ss.save();
    }
   }
  }, false);
 }

 /* ==========================================================================
  * 4. SELF-CONTAINED SINGLE-ROOM SPARRING DOJO ARENA (ZERO TRASH / PORTALS)
  * ========================================================================== */
 function enterSingleRoomSparringDojo() {
  var w = resolveWorld();
  var ss = resolveSaveStore();
  if (!w || !ss || !ss.profile) return;
  if (v237.inDojoArena || w.isSparring) {
   leaveSingleRoomSparringDojo();
   return;
  }
  var realHostile = Array.isArray(w.enemies) && w.enemies.some(function (e) {
   return e && e.hp > 0 && !e.isFriendlySparPartner && !e.__v100SparPartner && (!e.__v090Overland || e.__v090Aggroed);
  });
  if (realHostile) {
   showToast('Defeat nearby hostile monsters before entering the Sparring Dojo!');
   return;
  }

  var lh = w.getLocalHero ? w.getLocalHero() : null;
  if (!lh) return;

  v237.dojoPrevZone = w.zone || 'CAMP';
  v237.dojoPrevInstanceId = w.currentInstanceId || '';
  v237.dojoPrevPos = { x: Number(lh.x) || 0, z: Number(lh.z) || 8, yaw: Number(lh.yaw) || 0 };
  v237.inDojoArena = true;

  var dr = typeof document !== 'undefined' ? document.getElementById('hud-menu-drawer') : null;
  if (dr) dr.classList.remove('open');

  /* Use clean enclosed HOME Sanctuary Hall as a dedicated single-room Sparring Dojo (zero roaming mobs or multi-room dungeon portals!) */
  if (w.zone !== 'HOME') {
   w.zone = 'HOME';
   w.currentInstanceId = 'SPAR_DOJO_ARENA';
   if (w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
    w.callbacks.onZoneChange('HOME');
   }
  }
  w.enemies = [];
  lh.activeMountId = null;
  lh.x = 0; lh.z = 5.4;
  lh.prevX = 0; lh.prevZ = 5.4;
  lh.yaw = Math.PI; lh.prevYaw = Math.PI;

  /* Position AI teammates calmly along the south-east gallery so 1v1 Dojo duel stays clutter-free */
  if (Array.isArray(w.party)) {
   var idx = 0;
   for (var i = 0; i < w.party.length; i++) {
    var m = w.party[i];
    if (!m || m.isLocal) continue;
    var ax = -4.5 + idx * 4.5;
    m.x = ax; m.z = 8.0;
    m.prevX = ax; m.prevZ = 8.0;
    m.yaw = Math.PI;
    idx++;
   }
  }

  if (typeof w.startFriendlySpar === 'function') {
   w.startFriendlySpar();
  }
  /* Pin Grandmaster squarely at center of the Dojo ring (0, 1.4) */
  var partner = Array.isArray(w.enemies) ? w.enemies.find(function (e) { return e && (e.isFriendlySparPartner || e.__v100SparPartner); }) : null;
  if (partner) {
   partner.x = 0; partner.z = 1.4;
   partner.prevX = 0; partner.prevZ = 1.4;
   partner.yaw = 0; partner.prevYaw = 0;
   partner.name = 'Lv.' + getActiveHeroLevel(ss) + ' Dojo Grandmaster';
  }
  showToast('Entered Single-Room Sparring Dojo! Toggle [Active Duelist / Target Dummy] or tap [Leave Sparring Dojo] anytime.');
 }

 function leaveSingleRoomSparringDojo() {
  var w = resolveWorld();
  if (!w) return;
  var wasInDojo = v237.inDojoArena;
  v237.inDojoArena = false;
  if (typeof w.endFriendlySpar === 'function') {
   w.endFriendlySpar(null);
  }
  if (wasInDojo) {
   var prevZ = v237.dojoPrevZone || 'CAMP';
   var prevPos = v237.dojoPrevPos;
   if (prevZ === 'HOME' && v237.dojoPrevInstanceId && v237.dojoPrevInstanceId !== 'SPAR_DOJO_ARENA' && root.LFGEstates18) {
    root.LFGEstates18.enter3dEstateInstance(v237.dojoPrevInstanceId);
   } else {
    if (typeof w.enterCamp === 'function') w.enterCamp();
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (lh && prevPos) {
     lh.x = prevPos.x; lh.z = prevPos.z;
     lh.prevX = prevPos.x; lh.prevZ = prevPos.z;
     lh.yaw = prevPos.yaw; lh.prevYaw = prevPos.yaw;
    }
   }
   showToast('Left Sparring Dojo -- vitals restored to 100%!');
  }
 }

 /* ==========================================================================
  * 5. SIX LANDS CODEX LORE READER & LIVE 5-STEP ADVENTURER TUTORIAL MODAL
  * ========================================================================== */
 function computeLiveTutorialChecklist(ss, w) {
  var p = (ss && ss.profile) || {};
  var cid = p.activeClassId || 'ironclad_vanguard';
  var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : { level: 1 };
  var msq1 = !!(p.v090Quests && p.v090Quests.completed && p.v090Quests.completed['MSQ-01']);
  var eqW = p.equippedWeapons && p.equippedWeapons[cid];
  var hasRealWpn = !!(eqW && eqW.weaponId && eqW.weaponId !== 'bare_fists' && !eqW.isBareFistsPlaceholder);
  var bar1 = (cp && cp.bar1Skills) || [];
  var bar2 = (cp && cp.bar2Skills) || [];
  var slottedCnt = bar1.concat(bar2).filter(Boolean).length;
  var estOwned = !!(p.estates && p.estates.unlockedEstates && Object.keys(p.estates.unlockedEstates).length > 0);
  var heroLv = Math.max(1, Number(cp && cp.level) || 1);

  return [
   { done: msq1 || hasRealWpn, title: 'Step 1: Speak to Watch-Captain Vane (Outskirts Road)', detail: 'Complete "Road to Ashenhold" south of the Stone Bridge to claim your first Class Weapon & Outrider Riding Steed.' },
   { done: hasRealWpn, title: 'Step 2: Equip Relics in Gear & Vault [I]', detail: 'Open [Gear] in the top-right rail (or tap [Auto-Equip Best]) to wear class armor & build 3/5 and 5/5 Set Bonuses.' },
   { done: slottedCnt >= 3, title: 'Step 3: Customize Bar 1 & Bar 2 in Skills [K]', detail: 'Mix Class & Weapon skills across Bar 1 and Bar 2. Weave a gold-lit skill right after basic ATK for +15% Power!' },
   { done: estOwned, title: 'Step 4: Claim Your Free Starter City Estate (+100 Schmeckles)', detail: 'Open Tome -> Estates to claim your free Starter Quarter Writ and place 3D furnishings in Decor Studio.' },
   { done: heroLv >= 5, title: 'Step 5: Conquer The Sunken Reliquary (Lv. 5+ Dungeon)', detail: 'Reach Hero Lv. 5+ and deploy your 1T / 1H / 2DPS squad via Tome -> Dungeons & Trials.' }
  ];
 }

 function openCodexLoreAndTutorialModal() {
  if (typeof document === 'undefined' || !document.body) return;
  var modal = document.getElementById('v237-codex-lore-modal');
  if (!modal) {
   modal = document.createElement('div');
   modal.id = 'v237-codex-lore-modal';
   modal.className = 'modal-backdrop';
   modal.innerHTML =
    '<div class="modal-card" style="max-width:680px;">' +
     '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
      '<strong style="color:#fde047;font-size:14px;">Six Lands Lore Codex &amp; Adventurer\'s Tutorial</strong>' +
      '<button type="button" class="btn" id="v237-codex-close-btn">Close</button>' +
     '</div>' +
     '<div id="v237-codex-body" style="display:flex;flex-direction:column;gap:8px;"></div>' +
    '</div>';
   document.body.appendChild(modal);
   document.getElementById('v237-codex-close-btn').addEventListener('click', function () {
    modal.classList.remove('active');
   });
  }

  var renderBody = function () {
   var body = document.getElementById('v237-codex-body');
   if (!body) return;
   var ss = resolveSaveStore();
   var w = resolveWorld();
   var chap = SIX_LANDS_LORE_CODEX.find(function (c) { return c.id === v237.activeCodexChapter; }) || SIX_LANDS_LORE_CODEX[0];
   var steps = computeLiveTutorialChecklist(ss, w);
   var doneCnt = steps.filter(function (s) { return s.done; }).length;

   body.innerHTML =
    '<div class="v237-codex-tabs">' +
     SIX_LANDS_LORE_CODEX.map(function (c) {
      var act = (c.id === chap.id);
      return '<button type="button" class="btn' + (act ? ' primary' : '') + '" data-v237chap="' + c.id + '" style="font-size:9.8px;padding:4px 9px;">' + esc(c.title) + '</button>';
     }).join('') +
    '</div>' +
    '<div class="v237-parchment">' +
     '<div style="color:#fde047;font-weight:900;font-size:12.5px;margin-bottom:2px;">' + esc(chap.title) + '</div>' +
     '<div style="color:#93c5fd;font-size:9.6px;font-weight:800;margin-bottom:6px;">' + esc(chap.subtitle) + '</div>' +
     '<div>' + esc(chap.body) + '</div>' +
    '</div>' +
    '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:2px;">' +
     '<strong style="color:#fde047;font-size:11.5px;">Live Adventurer\'s Primer Checklist (' + doneCnt + '/5 Completed)</strong>' +
     '<button type="button" class="btn" id="v237-launch-popup-tut-btn" style="font-size:9.5px;padding:3px 9px;">Show In-World Tip Card</button>' +
    '</div>' +
    '<div style="display:flex;flex-direction:column;gap:5px;">' +
     steps.map(function (s) {
      return '<div class="v237-tut-step-row' + (s.done ? ' done' : '') + '">' +
       '<div style="display:flex;flex-direction:column;gap:1px;">' +
        '<strong style="color:' + (s.done ? '#86efac' : '#fef08a') + ';">' + (s.done ? '\u2713 ' : '\u25CB ') + esc(s.title) + '</strong>' +
        '<span style="color:#cbd5e1;font-size:9.3px;">' + esc(s.detail) + '</span>' +
       '</div>' +
       '<span class="pill" style="flex-shrink:0;color:' + (s.done ? '#4ade80' : '#fde68a') + ';border-color:' + (s.done ? '#4ade80' : 'rgba(250,204,21,0.45)') + ';">' + (s.done ? 'DONE' : 'ACTIVE') + '</span>' +
      '</div>';
     }).join('') +
    '</div>';

   body.querySelectorAll('[data-v237chap]').forEach(function (b) {
    b.addEventListener('click', function () {
     v237.activeCodexChapter = b.getAttribute('data-v237chap');
     renderBody();
    });
   });
   var popBtn = document.getElementById('v237-launch-popup-tut-btn');
   if (popBtn) {
    popBtn.addEventListener('click', function () {
     modal.classList.remove('active');
     var nextStep = steps.find(function (s) { return !s.done; }) || steps[0];
     var card = document.getElementById('tutorial-popup-card');
     var tTitle = document.getElementById('tut-card-title');
     var tBody = document.getElementById('tut-card-body');
     var tStep = document.getElementById('tut-card-step');
     if (card && tTitle && tBody) {
      tTitle.textContent = nextStep.title;
      tBody.textContent = nextStep.detail;
      if (tStep) tStep.textContent = (doneCnt + 1 > 5 ? 5 : doneCnt + 1) + '/5';
      card.classList.add('active');
      card.style.display = 'flex';
     } else {
      showToast(nextStep.title + ' -- ' + nextStep.detail);
     }
    });
   }
  };

  renderBody();
  var dr = document.getElementById('hud-menu-drawer');
  if (dr) dr.classList.remove('open');
  modal.classList.add('active');
  if (root.LFGTomeUi11C && typeof root.LFGTomeUi11C.syncTomeBackButtonsOnActiveModals === 'function') {
   root.LFGTomeUi11C.syncTomeBackButtonsOnActiveModals();
  }
 }

 /* ==========================================================================
  * 6. INTERACTIVE PC KEYBIND REMAPPING + CAMERA SENSITIVITY & [AUTO-EQUIP BEST]
  * ========================================================================== */
 function getProfileKeybinds(ss) {
  var p = (ss && ss.profile) || {};
  if (!p.settings) p.settings = {};
  if (!p.settings.customKeybinds || typeof p.settings.customKeybinds !== 'object') {
   p.settings.customKeybinds = Object.assign({}, DEFAULT_KEYBINDS);
  }
  return p.settings.customKeybinds;
 }

 function hydrateInteractiveControlsAndKeybinds() {
  if (typeof document === 'undefined') return;
  var kbTable = document.getElementById('pc-keybind-table');
  var pane = document.getElementById('set-pane-controls');
  var ss = resolveSaveStore();
  if (!kbTable || !pane || !ss || !ss.profile) return;

  /* Add Camera Sensitivity Slider + Reset Keybinds row once */
  if (!document.getElementById('v237-cam-sens-row')) {
   var sensRow = document.createElement('div');
   sensRow.id = 'v237-cam-sens-row';
   sensRow.className = 'slot-row';
   sensRow.style.flexWrap = 'wrap';
   var curSens = Number((ss.profile.settings && ss.profile.settings.cameraSensitivity) || 1.0);
   sensRow.innerHTML =
    '<span>Camera Look &amp; Orbit Sensitivity: <strong id="v237-sens-val" style="color:#fde047;">' + Math.round(curSens * 100) + '%</strong></span>' +
    '<div style="display:flex;align-items:center;gap:8px;">' +
     '<input id="v237-sens-slider" type="range" min="50" max="180" step="5" value="' + Math.round(curSens * 100) + '" style="width:130px;accent-color:#facc15;" />' +
     '<button type="button" class="btn" id="v237-reset-kb-btn" style="font-size:9.5px;padding:3px 8px;">Reset Defaults</button>' +
    '</div>';
   pane.insertBefore(sensRow, kbTable);

   var slider = document.getElementById('v237-sens-slider');
   slider.addEventListener('input', function () {
    var pct = Math.max(50, Math.min(180, Number(slider.value) || 100));
    var lbl = document.getElementById('v237-sens-val');
    if (lbl) lbl.textContent = pct + '%';
    if (!ss.profile.settings) ss.profile.settings = {};
    ss.profile.settings.cameraSensitivity = pct / 100;
    ss.save();
   });
   document.getElementById('v237-reset-kb-btn').addEventListener('click', function () {
    ss.profile.settings.customKeybinds = Object.assign({}, DEFAULT_KEYBINDS);
    ss.profile.settings.cameraSensitivity = 1.0;
    slider.value = '100';
    var lbl = document.getElementById('v237-sens-val');
    if (lbl) lbl.textContent = '100%';
    v237.listeningActionKey = null;
    ss.save();
    renderKeybindButtons();
    showToast('Controls & Keybinds restored to defaults.');
   });
  }

  function renderKeybindButtons() {
   var binds = getProfileKeybinds(ss);
   kbTable.innerHTML = KEYBIND_LABELS.map(function (row) {
    var curKey = binds[row.id] || DEFAULT_KEYBINDS[row.id] || '?';
    var isWait = (v237.listeningActionKey === row.id);
    return '<div class="slot-row" style="padding:5px 8px;">' +
     '<span style="font-size:10px;color:#e2e8f0;">' + esc(row.lbl) + '</span>' +
     '<button type="button" class="btn v237-kb-btn' + (isWait ? ' listening primary' : '') + '" data-v237rebind="' + row.id + '" style="min-width:66px;padding:3px 8px;font-size:10px;">' +
      esc(isWait ? 'Press Key...' : curKey) +
     '</button>' +
    '</div>';
   }).join('');

   kbTable.querySelectorAll('[data-v237rebind]').forEach(function (b) {
    b.addEventListener('click', function (ev) {
     ev.stopPropagation();
     var actId = b.getAttribute('data-v237rebind');
     v237.listeningActionKey = (v237.listeningActionKey === actId) ? null : actId;
     renderKeybindButtons();
    });
   });
  }

  if (!kbTable.dataset.v237Hydrated || v237.listeningActionKey) {
   kbTable.dataset.v237Hydrated = '1';
   renderKeybindButtons();
  }
  v237.renderKeybindButtons = renderKeybindButtons;
 }

 function scoreItemPowerForClass(it, cid) {
  if (!it || typeof it !== 'object') return -1;
  if (it.isBareFistsPlaceholder || it.weaponId === 'bare_fists') return 0;
  var reqC = it.classId || it.requiredClassId;
  if (reqC && reqC !== cid) return -1;
  var rarWeight = { RAGTAG_WORN: 5, COMMON_IRON: 25, RARE_BLUE: 55, EPIC_PURPLE: 90, LEGENDARY_GOLD: 135 };
  var rw = rarWeight[String(it.rarity || '').toUpperCase()] || 20;
  var lv = Math.max(1, Number(it.itemLevel || it.level) || 1);
  var stats = (Number(it.atkBonus || it.atk) || 0) * 1.5 + (Number(it.defBonus || it.def) || 0) * 1.2 + (Number(it.hpBonus) || 0) * 0.12;
  return rw + lv * 6 + stats;
 }

 function countBagUpgradesForActiveClass(ss) {
  if (!ss || !ss.profile) return 0;
  var p = ss.profile;
  var cid = p.activeClassId || 'ironclad_vanguard';
  var bag = Array.isArray(p.inventory) ? p.inventory : [];
  if (bag.length === 0) return 0;

  var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
  var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
  var bestBySlot = {
   WEAPON: scoreItemPowerForClass(eqW, cid),
   HEAD: scoreItemPowerForClass(eqA.HEAD, cid),
   SHOULDERS: scoreItemPowerForClass(eqA.SHOULDERS, cid),
   CHEST: scoreItemPowerForClass(eqA.CHEST, cid),
   BREECHES: scoreItemPowerForClass(eqA.BREECHES, cid),
   SHOES: scoreItemPowerForClass(eqA.SHOES, cid)
  };
  var upgrades = {};
  for (var i = 0; i < bag.length; i++) {
   var it = bag[i];
   if (!it) continue;
   var sl = (it.slot === 'WEAPON' || it.kind === 'WEAPON' || it.weaponId) ? 'WEAPON' : String(it.slot || '').toUpperCase();
   if (bestBySlot[sl] === undefined) continue;
   var sc = scoreItemPowerForClass(it, cid);
   if (sc > bestBySlot[sl] + 1.5) {
    upgrades[sl] = true;
   }
  }
  return Object.keys(upgrades).length;
 }

 function autoEquipBestGearFromBag() {
  var w = resolveWorld();
  var ss = resolveSaveStore();
  if (!ss || !ss.profile) return;
  if (w && w.inCombat && !w.isSparring) {
   showToast('Finish active combat before swapping equipped gear!');
   return;
  }
  var p = ss.profile;
  var cid = p.activeClassId || 'ironclad_vanguard';
  var bag = Array.isArray(p.inventory) ? p.inventory : [];
  var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
  var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
  var slots = ['WEAPON', 'HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
  var equippedCount = 0;

  for (var si = 0; si < slots.length; si++) {
   var sl = slots[si];
   var curItem = (sl === 'WEAPON') ? eqW : eqA[sl];
   var bestScore = scoreItemPowerForClass(curItem, cid);
   var bestCand = null;
   for (var bi = 0; bi < bag.length; bi++) {
    var cand = bag[bi];
    if (!cand) continue;
    var cSlot = (cand.slot === 'WEAPON' || cand.kind === 'WEAPON' || cand.weaponId) ? 'WEAPON' : String(cand.slot || '').toUpperCase();
    if (cSlot !== sl) continue;
    var cScore = scoreItemPowerForClass(cand, cid);
    if (cScore > bestScore + 0.5) {
     bestScore = cScore;
     bestCand = cand;
    }
   }
   if (bestCand) {
    var iid = bestCand.itemId || bestCand.id;
    var eqFn = ss.equipInventoryItemOutOfCombat || ss.equipItem;
    if (typeof eqFn === 'function') {
     var r = eqFn.call(ss, iid, false);
     if (!r || r.ok !== false) equippedCount++;
    }
    bag = Array.isArray(p.inventory) ? p.inventory : [];
   }
  }

  if (equippedCount > 0) {
   ss.save();
   if (w && typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
   if (w && typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
   if (root.LFGGearSets52 && root.LFGGearSets52.state) root.LFGGearSets52.state.armoryDirty = true;
   var armBtn = document.getElementById('armory-open-btn');
   if (armBtn && document.getElementById('gear-drawer') && document.getElementById('gear-drawer').classList.contains('open')) {
    setTimeout(function () {
     if (root.LFGTomeUi11C && root.LFGTomeUi11C.syncDistinctGearArtworkInArmory) {
      root.LFGTomeUi11C.syncDistinctGearArtworkInArmory();
     }
    }, 30);
   }
   showToast('Auto-Equipped ' + equippedCount + ' stronger relic' + (equippedCount === 1 ? '' : 's') + ' from Carry Bag!');
  } else {
   showToast('You already have your strongest Carry Bag relics equipped!');
  }
  lockLegacyBadgeSpansAndSyncCornerPills();
 }

 function mountAutoEquipButtonAndTomeCodexTile() {
  if (typeof document === 'undefined') return;
  /* 1. Inject 1-Tap [Auto-Equip Best] inside #gear-drawer bookmark bar */
  var salvageBtn = document.getElementById('gd-autosalvage-btn');
  if (salvageBtn && salvageBtn.parentNode && !document.getElementById('v237-autoequip-best-btn')) {
   var aeBtn = document.createElement('button');
   aeBtn.type = 'button';
   aeBtn.id = 'v237-autoequip-best-btn';
   aeBtn.className = 'btn primary';
   aeBtn.style.cssText = 'padding:2px 7px;font-size:9.2px;';
   aeBtn.textContent = '\u2694 Auto-Equip Best';
   aeBtn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    autoEquipBestGearFromBag();
   });
   salvageBtn.parentNode.insertBefore(aeBtn, salvageBtn);
  }

  /* 2. Add [Lore & Tutorial] button neatly inside #hud-menu-drawer bottom utility row */
  var drawer = document.getElementById('hud-menu-drawer');
  var unstickBtn = document.getElementById('unstick-hero-btn');
  if (drawer && unstickBtn && unstickBtn.parentNode && !document.getElementById('v237-open-codex-tut-btn')) {
   var cBtn = document.createElement('button');
   cBtn.type = 'button';
   cBtn.id = 'v237-open-codex-tut-btn';
   cBtn.className = 'btn';
   cBtn.style.cssText = 'padding:3px 7px;font-size:9.4px;min-height:24px;border-color:#facc15;color:#fef08a;';
   cBtn.textContent = '\u2726 Lore & Tutorial';
   cBtn.addEventListener('click', function (ev) {
    ev.stopPropagation();
    openCodexLoreAndTutorialModal();
   });
   unstickBtn.parentNode.insertBefore(cBtn, unstickBtn);
  }
 }

 /* ==========================================================================
  * 7. VERSION ?v=237 BADGE & PWA SERVICE WORKER SYNC + CUSTOM KEY DISPATCH
  * ========================================================================== */
 function syncV237VersionBadgesAndServiceWorker() {
  if (typeof document !== 'undefined') {
   var pgHeader = document.getElementById('v086-pg-logo-header');
   if (pgHeader) {
    var pills = pgHeader.querySelectorAll('.pill');
    for (var i = 0; i < pills.length; i++) {
     var tx = pills[i].textContent || '';
     if (tx.indexOf('?v=23') >= 0 || tx.indexOf('OPEN BETA') >= 0 || tx.indexOf('BUILD v1.0') >= 0) {
      if (pills[i].textContent !== 'v1.0 OPEN BETA (?v=237)') {
       pills[i].textContent = 'v1.0 OPEN BETA (?v=237)';
      }
     }
    }
   }
   var credBadge = document.getElementById('lfg-credits-version-badge');
   if (credBadge && credBadge.children && credBadge.children.length > 1) {
    var sub = credBadge.children[1];
    var wantSub = 'v1.0 Open Beta (?v=237) | Mixamo .GLB + Tri-Splat Terrain + Medieval Crest | Engine v3.4.0 | 14-Track Audio';
    if (sub && sub.textContent !== wantSub) sub.textContent = wantSub;
   }
  }

  if (!root.__v237SwRegistered && root.navigator && 'serviceWorker' in root.navigator && root.location) {
   var proto = String(root.location.protocol || '');
   var host = String(root.location.hostname || '');
   if (proto === 'https:' || host === 'localhost' || host === '127.0.0.1') {
    root.__v237SwRegistered = true;
    try { root.navigator.serviceWorker.register('./lfg_sw.js?v=237').catch(function () {}); } catch (_) {}
   }
  }
 }

 function installGlobalCustomKeybindAndDojoInterceptors() {
  if (typeof document === 'undefined' || document.__v237GlobalBound) return;
  document.__v237GlobalBound = true;

  /* Intercept #spar-duel-btn & #reset-tutorial-btn in capture phase */
  document.addEventListener('click', function (ev) {
   var t = ev.target;
   if (!t || !t.closest) return;
   if (t.closest('#spar-duel-btn')) {
    ev.stopImmediatePropagation();
    ev.preventDefault();
    enterSingleRoomSparringDojo();
    return;
   }
   if (t.closest('#v100-end-spar-btn')) {
    if (v237.inDojoArena) {
     ev.stopImmediatePropagation();
     ev.preventDefault();
     leaveSingleRoomSparringDojo();
     return;
    }
   }
   if (t.closest('#reset-tutorial-btn')) {
    ev.stopImmediatePropagation();
    ev.preventDefault();
    var setM = document.getElementById('settings-modal');
    if (setM) setM.classList.remove('active');
    openCodexLoreAndTutorialModal();
    return;
   }
   if (t.closest('[data-settab="set-pane-controls"], #settings-open-btn, #pg-open-settings-btn')) {
    setTimeout(hydrateInteractiveControlsAndKeybinds, 25);
   }
  }, true);

  /* Capture keydown for live Keybind Remapping + Custom Rebound Action Execution */
  root.addEventListener('keydown', function (ev) {
   if (!ev || !ev.key) return;
   if (v237.listeningActionKey) {
    ev.stopImmediatePropagation();
    ev.preventDefault();
    if (ev.key !== 'Escape') {
     var ss = resolveSaveStore();
     if (ss && ss.profile) {
      var binds = getProfileKeybinds(ss);
      var prettyKey = ev.key.length === 1 ? ev.key.toUpperCase() : ev.key;
      binds[v237.listeningActionKey] = prettyKey;
      ss.save();
      showToast('Bound ' + v237.listeningActionKey.replace(/_/g, ' ') + ' to [' + prettyKey + ']');
     }
    }
    v237.listeningActionKey = null;
    if (typeof v237.renderKeybindButtons === 'function') v237.renderKeybindButtons();
    return;
   }

   if (ev.repeat) return;
   if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA' || ev.target.tagName === 'SELECT')) return;
   var ssNow = resolveSaveStore();
   if (!ssNow || !ssNow.profile || !ssNow.profile.settings || !ssNow.profile.settings.customKeybinds) return;
   var bMap = ssNow.profile.settings.customKeybinds;
   var pressed = ev.key.length === 1 ? ev.key.toUpperCase() : ev.key;

   var clickIfRebound = function (actId, defKey, selector) {
    var bound = bMap[actId];
    if (bound && bound !== defKey && bound.toUpperCase() === pressed.toUpperCase()) {
     var el = document.querySelector(selector);
     if (el) {
      ev.stopImmediatePropagation();
      ev.preventDefault();
      el.click();
     }
    }
   };
   clickIfRebound('SKILL_1', '1', '.skill-btn[data-slot="0"]');
   clickIfRebound('SKILL_2', '2', '.skill-btn[data-slot="1"]');
   clickIfRebound('SKILL_3', '3', '.skill-btn[data-slot="2"]');
   clickIfRebound('SKILL_4', '4', '.skill-btn[data-slot="3"]');
   clickIfRebound('ULTIMATE', 'R', '.skill-btn[data-slot="4"]');
   clickIfRebound('BAR_SWAP', 'Tab', '#bar-swap-btn');
   clickIfRebound('GEAR_BAG', 'I', '#armory-open-btn');
   clickIfRebound('SKILLS_TOME', 'K', '#skills-open-btn');
   clickIfRebound('WORLD_MAP', 'M', '#v11c-hub-map-tile');
  }, true);
 }

 /* ==========================================================================
  * 8. ENGINE & RENDER-LOOP INTEGRATION
  * ========================================================================== */
 function bootLaunchFixV237() {
  injectV237Styles();
  lockLegacyBadgeSpansAndSyncCornerPills();
  installContextPillDeFlickerAndZoneExitHudBtn();
  installDecorStudioTapToSelectAndMove();
  installGlobalCustomKeybindAndDojoInterceptors();
  mountAutoEquipButtonAndTomeCodexTile();
  hydrateInteractiveControlsAndKeybinds();
  syncV237VersionBadgesAndServiceWorker();

  /* Hook CombatWorld.step for solid HOME room & furniture colliders */
  var hookWorldStep = function () {
   var Eng = root.LFGEngine;
   var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
   if (CWP && !CWP.__v237EstateCollidersHooked) {
    CWP.__v237EstateCollidersHooked = true;
    var prevStep = CWP.step || CWP.stepTick;
    if (typeof prevStep === 'function') {
     var wrappedStep = function (dt) {
      var out = prevStep.apply(this, arguments);
      if (this.zone === 'HOME') {
       resolveHomeEstateWallsAndFurnitureColliders(this);
      } else if (v237.inDojoArena && !this.isSparring) {
       v237.inDojoArena = false;
      }
      return out;
     };
     if (CWP.step) CWP.step = wrappedStep;
     else CWP.stepTick = wrappedStep;
    }
   }
  };
  hookWorldStep();
  setTimeout(hookWorldStep, 260);

  /* Hook GothicWorldManager.renderFrame for proportional furniture mesh scaling & low-overhead UI sync */
  var WorldMod = root.LFGWorld;
  var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
  if (GWM && GWM.prototype && !GWM.prototype.__v237RenderHooked) {
   GWM.prototype.__v237RenderHooked = true;
   var prevRf = GWM.prototype.renderFrame;
   GWM.prototype.renderFrame = function (scene, camera) {
    var out = prevRf.apply(this, arguments);
    var now = Date.now();
    if (now - v237.lastUiSyncMs >= 260) {
     v237.lastUiSyncMs = now;
     lockLegacyBadgeSpansAndSyncCornerPills();
     syncZoneExitHudButtonState();
     mountAutoEquipButtonAndTomeCodexTile();
     syncV237VersionBadgesAndServiceWorker();
     if (this.lastWorldGroup) {
      syncEstateFurnitureMeshProportions(this.lastWorldGroup);
     }
    }
    return out;
   };
  }

  setInterval(function () {
   lockLegacyBadgeSpansAndSyncCornerPills();
   syncZoneExitHudButtonState();
   mountAutoEquipButtonAndTomeCodexTile();
   syncV237VersionBadgesAndServiceWorker();
  }, 420);
 }

 root.LFGLaunchFixV237 = {
  version: '1.0.0-OPEN-BETA-V237',
  state: v237,
  lockLegacyBadgeSpansAndSyncCornerPills: lockLegacyBadgeSpansAndSyncCornerPills,
  exitCurrentInstancedZoneCleanly: exitCurrentInstancedZoneCleanly,
  enterSingleRoomSparringDojo: enterSingleRoomSparringDojo,
  leaveSingleRoomSparringDojo: leaveSingleRoomSparringDojo,
  openCodexLoreAndTutorialModal: openCodexLoreAndTutorialModal,
  autoEquipBestGearFromBag: autoEquipBestGearFromBag,
  hydrateInteractiveControlsAndKeybinds: hydrateInteractiveControlsAndKeybinds
 };

 if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
   root.addEventListener('DOMContentLoaded', function () {
    setTimeout(bootLaunchFixV237, 175);
   });
  } else {
   setTimeout(bootLaunchFixV237, 175);
  }
 }
})(typeof window !== 'undefined' ? window : globalThis);
