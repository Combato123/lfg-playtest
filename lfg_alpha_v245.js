/* ============================================================================
 * LOOKING FOR GROUP (LFG) - ALPHA 1.0.1 VIDEO FEEDBACK PATCH (?v=245)
 * File: lfg_alpha_v245.js (Loads after lfg_launch_v243.js & lfg_alpha_v244.js)
 *
 * Implements All 7 Video Feedback Fixes (00:00 - 04:53):
 * 1. Teammate Click Resource Bar Toggle (00:33 - 00:40):
 *    - Intercepts #party-frames-wrap clicks on window capture phase BEFORE
 *      lfg_hud_combat_v100.js's document capture stopImmediatePropagation(),
 *      allowing 1-tap toggle of live STAM / MAG bars on Garrick, Vaelen,
 *      Kael, and Elara while preserving Cleric [HEAL FOCUS] & enemy target lock.
 * 2. Unclipped Top Compass & Full Debug Scrubber (00:40 - 00:52):
 *    - Adds vertical top clearance & centered flex height to #compass-ribbon
 *      and scrubs "[D-1]", "[+1]", "| SCHMECKLES: 0", and "BEAT 99/8" across
 *      all compass & top-HUD nodes (restoring clean Courtyard name out of dungeons).
 * 3. Relocated Compact 3-Pip Bell Triad Inline Next to CHOIR ZEAL (01:00 - 02:32):
 *    - Removes the 4-box "TRIAD | CHOIR | FLANK | IRON | BELL" strip from above
 *      the enemy HP bar and docks a clean 3-pip Bell Resonance indicator right
 *      next to CHOIR ZEAL below your bottom-center vitals bars.
 * 4. Pure SVG Status Emblems Only (Zero Jittering Words) + Full Buffs & Debuffs
 *    Glossary in Settings (01:35 - 02:08):
 *    - Synchronously intercepts lfg_hud_combat_v100.js's 65ms raw-word writer
 *      ("[TAUNTED 4s] [EXPOSED] BURN SUND BLD") via innerHTML setter guard on
 *      #v100-ces-statuses so ONLY crisp SVG emblems + stack/timer numbers render.
 *    - Populates Settings -> Buffs & Debuffs (#modal-legend-list) with all 12
 *      matching SVG emblems and plain-English gameplay descriptions.
 * 5. Beat 8/8 Arch-Prelate Malakor Add Pathing, 22% HP Freeze Guard, Center
 *    FCT Spam Suppression & Hard-Cleanse Leave Dungeon (02:45 - 03:49):
 *    - Fault-isolates CombatWorld.prototype.step, clears stuck boss invulnerability
 *      / phase locks / NaN shields (<25% HP), stops dungeon add rubber-banding,
 *      suppresses "GUARD TAUNT" & "WEAVE MEND" center banners, and hard-resets
 *      locked targets, Beat 99/8, enemy HUD bars, and 3D boss meshes on exit.
 * 6. Clean 2D Estates Modal (Broken 3D Manor Black Box Removed) (03:52 - 04:30):
 *    - Strips the broken right-side 3D Manor Preview canvas ("Drag 3D Manor to
 *      Orbit" + Noon/Sunset/Night black box) and mounts a crisp text-only
 *      Selected Estate Charter Definition & Details panel above the 2D gallery.
 * 7. Full Courtyard & Visible 3D NPC Rebuild After Dungeon Exit + Canon Companion
 *    Names (Garrick/Vaelen/Kael) + Live Quest Waypoint Guidance (04:32 - 04:53):
 *    - Forces full CAMP terrain/courtyard + 3D NPC rebuild when exiting dungeons
 *      so Warden Mara Voss is never invisible on a flat grey floor, restores
 *      canon companion names (never "AI"), and projects live meter/compass
 *      direction + a 3D golden ground guide chevron that switches immediately to
 *      the hostile objective once [Accept Quest] is clicked.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_ALPHA_V245_APPLIED__) return;
  root.__LFG_ALPHA_V245_APPLIED__ = true;

  var v245 = {
    openAllyResIds: {},
    selectedEstateId: 'EST_01_STARTER_QUARTERS',
    lastEstateDefSig: '',
    lastLegendHydrated: false,
    lastKnownZone: '',
    bossInvulnStartMs: {},
    questChevronGrp: null,
    questChevronScene: null,
    lastCampIntegrityCheckMs: 0,
    canonNamesByClass: {
      ironclad_vanguard: 'Garrick',
      sanctum_cleric: 'Elara',
      arcane_magus: 'Vaelen',
      shadow_skirmisher: 'Kael'
    }
  };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function resolveWorld() {
    return (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.world) ||
      (root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state && root.LFGLaunchFixV241.state.world) ||
      (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world) ||
      (root.LFGHudCombat10B && root.LFGHudCombat10B.state && root.LFGHudCombat10B.state.world) ||
      (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world) ||
      null;
  }

  function resolveSaveStore() {
    var w = resolveWorld();
    if (w && w.saveStore) return w.saveStore;
    return (root.LFGPolishV242 && root.LFGPolishV242.state && root.LFGPolishV242.state.saveStore) ||
      (root.LFGLaunchFixV241 && root.LFGLaunchFixV241.state && root.LFGLaunchFixV241.state.saveStore) ||
      (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore) ||
      null;
  }

  function resolveWorldMgr() {
    return (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.worldMgr) ||
      (root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.worldMgr) ||
      (root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.worldMgr) ||
      null;
  }

  function resolveRenderCoord() {
    var wm = resolveWorldMgr();
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    var A244 = root.LFGAlphaV244 && root.LFGAlphaV244.state;
    return (A244 && A244.capturedRenderCoord) ||
      (P1 && P1.renderCoord) ||
      (wm && wm.renderCoord) ||
      v245.capturedRenderCoord ||
      null;
  }

  function isStartMenuOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    return !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
  }

  /* ==========================================================================
   * CANONICAL 12-EMBLEM STATUS SVG CATALOG (SHARED BY ENEMY BAR, PLAYER BAR &
   * SETTINGS -> BUFFS & DEBUFFS GLOSSARY SO ICONS MATCH 1:1!)
   * ========================================================================== */
  var STATUS_EMBLEM_CATALOG_V245 = [
    {
      key: 'TAUNTED',
      code: 'AGGRO',
      aliases: ['TAUNTED', 'TAUNT', 'TNT', 'AGGRO'],
      title: 'Taunted (Vanguard Aggro Lock)',
      col: '#fca5a5',
      bg: 'rgba(153, 27, 27, 0.95)',
      bdr: '#f87171',
      desc: 'Compels the enemy to focus attacks onto the Ironclad Vanguard Tank while active.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7 1L2 3v3.8c0 3.1 2.1 5.5 5 6.4 2.9-.9 5-3.3 5-6.4V3L7 1z"/></svg>'
    },
    {
      key: 'EXPOSED',
      code: 'EXP',
      aliases: ['EXPOSED', 'POSTURE_BROKEN', 'BOSS_TOPPLED', 'TOPPLED', 'STUN'],
      title: 'Posture Broken / Exposed (+35% DMG)',
      col: '#fde047',
      bg: 'rgba(120, 53, 15, 0.96)',
      bdr: '#facc15',
      desc: 'Foe posture is shattered and toppled, increasing all incoming party damage by +35%.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><polygon points="7,0.8 9,5 13.2,7 9,9 7,13.2 5,9 0.8,7 5,5"/></svg>'
    },
    {
      key: 'ARMOR_BROKEN',
      code: 'BRK',
      aliases: ['ARMOR_BROKEN', 'SUNDER', 'SUNDERED', 'SUND', 'SNDR', 'BRK', 'BREACH'],
      title: 'Armor Sundered (Breach)',
      col: '#e2e8f0',
      bg: 'rgba(30, 41, 59, 0.96)',
      bdr: '#94a3b8',
      desc: 'Cracks physical and elemental armor resistance, amplifying direct hit damage.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 1.4L2.4 3.3v3.5c0 2.9 2 5.1 4.6 5.9 2.6-.8 4.6-3 4.6-5.9V3.3L7 1.4z"/><path d="M4.3 3.4l5.2 7.2"/></svg>'
    },
    {
      key: 'BURNING',
      code: 'BRN',
      aliases: ['BURNING', 'BURN', 'BRN', 'PYRE', 'CINDER'],
      title: 'Burning (Solar / Pyre DoT)',
      col: '#fdba74',
      bg: 'rgba(124, 45, 18, 0.95)',
      bdr: '#f97316',
      desc: 'Sears the target with periodic Fire damage over time (stacks up to x3).',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7.4 1.2C9.8 4 11 6.4 9.8 9.4 9 11.4 7.4 12.6 5.6 12.4 3.6 12.1 2.4 10.2 3 8c.4-1.4 1.5-2.3 2-3.5.7 1 .9 1.7 1.5 2-.3-1.8.1-3.6.9-5.3z"/></svg>'
    },
    {
      key: 'BLEED',
      code: 'BLD',
      aliases: ['BLEED', 'BLEEDING', 'BLD', 'REND'],
      title: 'Bleeding (Serrated Wound DoT)',
      col: '#fda4af',
      bg: 'rgba(136, 19, 55, 0.95)',
      bdr: '#fb7185',
      desc: 'Inflicts rapid Physical bleed damage ticks over time (stacks up to x3).',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7 1.4C7 1.4 2.8 6.2 2.8 9a4.2 4.2 0 0 0 8.4 0C11.2 6.2 7 1.4 7 1.4z"/></svg>'
    },
    {
      key: 'VENOM',
      code: 'PSN',
      aliases: ['VENOM', 'POISON', 'POISONED', 'VNM', 'PSN', 'TOXIN'],
      title: 'Venom / Poison (Mire Toxin DoT)',
      col: '#86efac',
      bg: 'rgba(6, 78, 59, 0.95)',
      bdr: '#34d399',
      desc: 'Corrosive marsh venom dealing periodic Nature damage and dulling target recovery.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><circle cx="7" cy="5.8" r="4.3"/><rect x="5" y="9.3" width="4" height="2.7" rx="0.8"/></svg>'
    },
    {
      key: 'SHOCKED',
      code: 'SHK',
      aliases: ['SHOCKED', 'SHOCK', 'SHK', 'CONCUSSED', 'FULGURITE'],
      title: 'Shocked (Fulgurite Concussion)',
      col: '#7dd3fc',
      bg: 'rgba(12, 74, 110, 0.95)',
      bdr: '#38bdf8',
      desc: 'Arc-lightning concussion increasing critical strike vulnerability and static splash.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><polygon points="8.4,1 3.2,7.6 6.8,7.6 5.4,13 10.8,6.2 7.2,6.2"/></svg>'
    },
    {
      key: 'WEAKENED',
      code: 'WKN',
      aliases: ['WEAKENED', 'WEAK', 'WKN', 'MAIMED', 'CHILLED'],
      title: 'Weakened (Maimed Power)',
      col: '#d8b4fe',
      bg: 'rgba(76, 29, 149, 0.95)',
      bdr: '#c084fc',
      desc: 'Reduces the afflicted target\'s outgoing physical and magical attack damage.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M7 2v10M3.5 8.5L7 12l3.5-3.5"/></svg>'
    },
    {
      key: 'ROOTED',
      code: 'ROT',
      aliases: ['ROOTED', 'ROOT', 'ROT', 'SNARED', 'PINNED'],
      title: 'Rooted / Pinned (Movement Lock)',
      col: '#fde68a',
      bg: 'rgba(69, 26, 3, 0.95)',
      bdr: '#d97706',
      desc: 'Pins the target in place or heavily snares stride speed for a short window.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="7" cy="7" r="4.8"/><path d="M3 7h8"/></svg>'
    },
    {
      key: 'WARD',
      code: 'WRD',
      aliases: ['WARD', 'WRD', 'SHIELD', 'BARRIER', 'AEGIS'],
      title: 'Sanctuary Ward (Damage Barrier)',
      col: '#5eead4',
      bg: 'rgba(19, 78, 74, 0.95)',
      bdr: '#2dd4bf',
      desc: 'Protective barrier absorbing incoming damage before Health is lost.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M7 1.3L2.2 3.5v3.4c0 3.1 2.1 5.3 4.8 6.1 2.7-.8 4.8-3 4.8-6.1V3.5L7 1.3z"/><circle cx="7" cy="6.8" r="1.9" fill="currentColor"/></svg>'
    },
    {
      key: 'ZEAL',
      code: 'ZEAL',
      aliases: ['ZEAL', 'CHOIR_ZEAL', 'EMPOWER', 'BLESSED'],
      title: 'Choir Zeal (+15% Squad Power)',
      col: '#fef08a',
      bg: 'rgba(113, 63, 18, 0.95)',
      bdr: '#facc15',
      desc: 'Sanctum Cleric empowerment granting +15% Squad Power and bonus sustain for 5.5s.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="currentColor"><path d="M7 1.5a3.5 3.5 0 0 1 3.5 3.5v3.2l1.2 1.4H2.3l1.2-1.4V5A3.5 3.5 0 0 1 7 1.5z"/><circle cx="7" cy="11.6" r="1.3"/></svg>'
    },
    {
      key: 'CRIT_STEALTH',
      code: 'CRT / STH',
      aliases: ['CRT', 'CRIT', 'SURGE', 'STH', 'STEALTH', 'VEIL', 'CLOAK'],
      title: 'Critical Surge & Shadow Veil',
      col: '#a7f3d0',
      bg: 'rgba(6, 95, 70, 0.95)',
      bdr: '#4ade80',
      desc: 'Elevates critical hit rating or cloaks the Outrider for a +14% flanking ambush.',
      svg: '<svg viewBox="0 0 14 14" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2.5 11.5L11.5 2.5M8 2.5h3.5V6"/><path d="M2.5 7.5l4 4"/></svg>'
    }
  ];

  var STATUS_BY_ALIAS_V245 = {};
  for (var si0 = 0; si0 < STATUS_EMBLEM_CATALOG_V245.length; si0++) {
    var entry0 = STATUS_EMBLEM_CATALOG_V245[si0];
    STATUS_BY_ALIAS_V245[entry0.key] = entry0;
    STATUS_BY_ALIAS_V245[entry0.code] = entry0;
    for (var ai0 = 0; ai0 < entry0.aliases.length; ai0++) {
      STATUS_BY_ALIAS_V245[entry0.aliases[ai0]] = entry0;
    }
  }

  /* ==========================================================================
   * MASTER CSS: UNCLIPPED COMPASS, INLINE ZEAL+TRIAD ROW, EMBLEM PILLS,
   *TEAMMATE RESOURCE DRAWER & CLEAN 2D ESTATES MODAL (NO 3D BLACK BOX!)
   * ========================================================================== */
  function injectAlphaV245Styles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-alpha-v245-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-alpha-v245-styles';
    st.textContent = [
      /* 1. Teammate Clicked Resource Bar (Works smoothly per-ally!) */
      'html body .v245-ally-res-drawer {',
      '  display: none; flex-direction: column; gap: 2px; margin-top: 3px; width: 100%;',
      '}',
      'html body .v245-ally-res-open > .v245-ally-res-drawer,',
      'html body .v245-ally-res-open .v245-ally-res-drawer {',
      '  display: flex !important;',
      '}',
      'html body .v243-ally-res-wrap { display: none !important; }',

      /* 2. Unclipped Top-Center Compass Ribbon & Clean Quest Plaque Spacing */
      'html body #compass-ribbon {',
      '  top: max(10px, calc(8px + env(safe-area-inset-top, 0px))) !important;',
      '  height: 28px !important; min-height: 28px !important;',
      '  padding: 0 14px !important; line-height: 1.18 !important;',
      '  display: flex !important; align-items: center !important; justify-content: center !important;',
      '  overflow: hidden !important;',
      '}',
      'html body #compass-track-inner {',
      '  display: inline-flex !important; align-items: center !important; justify-content: center !important;',
      '  line-height: 1.18 !important; padding-top: 1px !important; white-space: nowrap !important;',
      '}',
      'html body #focused-quest-pill {',
      '  top: max(43px, calc(41px + env(safe-area-inset-top, 0px))) !important;',
      '  max-width: min(58vw, 520px) !important; white-space: nowrap !important;',
      '  overflow: hidden !important; text-overflow: ellipsis !important;',
      '}',

      /* 3. Remove 4-Box TRIAD Strip From Above Enemy HP Bar & Dock Inline Next to CHOIR ZEAL */
      'html body #v243-first-bell-triad {',
      '  display: none !important; visibility: hidden !important; height: 0 !important;',
      '  margin: 0 !important; padding: 0 !important; border: none !important; overflow: hidden !important;',
      '}',
      'html body.v243-triad-up #combat-toast, html body.v243-triad-up #hud-root #combat-toast {',
      '  bottom: calc(54px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      'html body.v243-enemy-bar-up.v243-triad-up #combat-toast, html body.v243-enemy-bar-up #combat-toast {',
      '  bottom: calc(84px + env(safe-area-inset-bottom, 0px)) !important;',
      '}',
      '#v245-vitals-boon-row {',
      '  display: flex; align-items: center; justify-content: center; gap: 6px;',
      '  flex-wrap: nowrap; margin-top: 3px; width: 100%; pointer-events: none;',
      '}',
      'html body #v242-role-buff-pill { margin-top: 0 !important; }',
      '#v245-inline-triad-pill {',
      '  display: none; align-items: center; gap: 4px;',
      '  padding: 1px 7px; border-radius: 7px; width: max-content;',
      '  background: rgba(20, 15, 34, 0.90); border: 1px solid rgba(250, 204, 21, 0.72);',
      '  color: #fef08a; font-size: 8.8px; font-weight: 900; white-space: nowrap;',
      '}',
      '#v245-inline-triad-pill.active { display: inline-flex; }',
      '.v245-triad-dot {',
      '  width: 7px; height: 7px; border-radius: 50%; display: inline-block;',
      '  background: rgba(148, 163, 184, 0.28); border: 1px solid rgba(148, 163, 184, 0.65);',
      '}',
      '.v245-triad-dot.lit {',
      '  background: #facc15; border-color: #fef08a; box-shadow: 0 0 6px rgba(250, 204, 21, 0.85);',
      '}',

      /* 4. Pure SVG Status Emblem Badges (Fixed Compact Geometry = Zero Text Jitter!) */
      '.v245-emblem-pill {',
      '  display: inline-flex; align-items: center; gap: 2px;',
      '  height: 14px; padding: 0 4px; border-radius: 4px;',
      '  border: 1px solid currentColor; font-size: 8.3px; font-weight: 900;',
      '  line-height: 1; font-variant-numeric: tabular-nums; white-space: nowrap;',
      '  box-shadow: 0 1px 3px rgba(0,0,0,0.85);',
      '}',
      '.v245-emblem-pill svg { width: 9.5px; height: 9.5px; flex-shrink: 0; display: block; }',
      'html body #v100-ces-statuses { display: inline-flex !important; align-items: center !important; gap: 3px !important; }',

      /* 6. Permanently Strip Broken 3D Manor Preview Black Box in Estates Modal */
      'html body #estate-modal #v085-est-stage-card,',
      'html body #estate-modal #v085-est-canvas-wrap,',
      'html body #estate-modal #v085-est-3d-canvas,',
      'html body #estate-modal [id*="est-stage"],',
      'html body #estate-modal [id*="estate-stage"],',
      'html body #estate-modal [id*="manor-stage"],',
      'html body #estate-modal .v245-hidden-3d-manor-box {',
      '  display: none !important; visibility: hidden !important; width: 0 !important; height: 0 !important;',
      '  margin: 0 !important; padding: 0 !important; border: none !important; pointer-events: none !important;',
      '}',
      'html body #estate-modal #v085-est-two-pane {',
      '  display: flex !important; flex-direction: column !important; grid-template-columns: 1fr !important; width: 100% !important;',
      '}',
      'html body #estate-modal #estate-charter-list { width: 100% !important; }',
      '#v245-estate-def-panel {',
      '  display: flex; flex-direction: column; gap: 5px; padding: 10px 12px;',
      '  border-radius: 10px; background: linear-gradient(170deg, rgba(24, 20, 44, 0.97), rgba(11, 9, 22, 0.99));',
      '  border: 1.5px solid #facc15; box-shadow: 0 4px 14px rgba(0,0,0,0.75); margin-bottom: 4px;',
      '}',
      'html body .v100-est18-card { cursor: pointer; }',
      'html body .v100-est18-card.v245-est-selected {',
      '  border-color: #fde047 !important; box-shadow: 0 0 12px rgba(250, 204, 21, 0.38) !important;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * 0. ALPHA 1.0.1 (?v=245) VERSION BADGES & SERVICE WORKER LOCK
   * ========================================================================== */
  function lockNodeTextV245(el, lockedText) {
    if (!el) return;
    var desc = null;
    try { desc = Object.getOwnPropertyDescriptor(Node.prototype, 'textContent'); } catch (_) {}
    if (!desc || !desc.get || !desc.set) {
      if (el.textContent !== lockedText) el.textContent = lockedText;
      return;
    }
    if (el.__v245LockedVal === lockedText) {
      if (desc.get.call(el) !== lockedText) desc.set.call(el, lockedText);
      return;
    }
    el.__v245LockedVal = lockedText;
    el.__v244LockedVal = lockedText;
    try {
      desc.set.call(el, lockedText);
      Object.defineProperty(el, 'textContent', {
        configurable: true,
        get: function () { return desc.get.call(this); },
        set: function () {
          if (desc.get.call(this) !== lockedText) desc.set.call(this, lockedText);
        }
      });
    } catch (_) {
      el.textContent = lockedText;
    }
  }

  function enforceAlpha101VersionAndSwV245() {
    if (typeof document !== 'undefined') {
      var wantTitle = 'LOOKING FOR GROUP (LFG) -- Alpha 1.0.1';
      if (document.title !== wantTitle) document.title = wantTitle;

      var pgHeader = document.getElementById('v086-pg-logo-header');
      if (pgHeader) {
        var pills = pgHeader.querySelectorAll('.pill');
        for (var i = 0; i < pills.length; i++) {
          if (pills[i].id === 'pg-glb-status-pill') continue;
          lockNodeTextV245(pills[i], 'Alpha 1.0.1');
          break;
        }
      }
      var credBadge = document.getElementById('lfg-credits-version-badge');
      if (credBadge && credBadge.children && credBadge.children.length > 1) {
        lockNodeTextV245(
          credBadge.children[1],
          'Alpha 1.0.1 | First-Bell Resonance Triad | Six Lands Dark-Medieval 3D MMORPG | 14-Track Audio'
        );
      }
    }

    if (root.navigator && 'serviceWorker' in root.navigator && root.location) {
      var sw = root.navigator.serviceWorker;
      var protoReg = (typeof ServiceWorkerContainer !== 'undefined' && ServiceWorkerContainer.prototype && ServiceWorkerContainer.prototype.register)
        ? ServiceWorkerContainer.prototype.register.bind(sw)
        : (sw && sw.register ? sw.register.bind(sw) : null);
      if (sw && protoReg && !sw.__v245RegisterWrapped) {
        sw.register = function (scriptUrl, opts) {
          var cleanUrl = String(scriptUrl || './lfg_sw.js');
          if (cleanUrl.indexOf('lfg_sw.js') >= 0) cleanUrl = './lfg_sw.js?v=245';
          return protoReg(cleanUrl, opts);
        };
        sw.__v245RegisterWrapped = true;
      }
      var proto = String(root.location.protocol || '');
      var host = String(root.location.hostname || '');
      if (!root.__v245SwRegistered && protoReg && (proto === 'https:' || host === 'localhost' || host === '127.0.0.1')) {
        root.__v245SwRegistered = true;
        try { protoReg('./lfg_sw.js?v=245').catch(function () {}); } catch (_) {}
      }
    }
  }

  /* ==========================================================================
   * FIX 1: WINDOW-CAPTURE TEAMMATE CLICK -> LIVE MAGICKA / STAMINA BAR TOGGLE
   * ========================================================================== */
  function syncPartyFramesResourceBarsAndCanonNamesV245() {
    var w = resolveWorld();
    if (!w || !Array.isArray(w.party)) return;

    /* 1A. Always restore canonical companion names ("Garrick", "Elara", "Vaelen", "Kael") if reset to "AI" */
    for (var pi = 0; pi < w.party.length; pi++) {
      var pm = w.party[pi];
      if (!pm || pm.isLocal) continue;
      var curNm = String(pm.name || '').trim();
      if (!curNm || /^AI(?:\s|$|\d|[-_:])/i.test(curNm)) {
        var canon = v245.canonNamesByClass[pm.classId] || (pi === 1 ? 'Garrick' : (pi === 2 ? 'Vaelen' : 'Kael'));
        pm.name = canon;
        pm.displayName = canon;
      }
    }

    if (typeof document === 'undefined') return;

    /* Scrub any lingering "AI " text on 3D overhead ally pills */
    var ohLayers = [document.getElementById('ally-overhead-layer'), document.getElementById('v100-ally-emblem-oh-layer')];
    for (var li = 0; li < ohLayers.length; li++) {
      var lyr = ohLayers[li];
      if (!lyr || !lyr.children) continue;
      for (var ci = 0; ci < lyr.children.length; ci++) {
        var pill = lyr.children[ci];
        if (!pill || pill.style.display === 'none') continue;
        var allyRef = w.party[ci + 1] || w.party[ci];
        var wantName = (allyRef && !allyRef.isLocal && allyRef.name) ? allyRef.name : '';
        if (!wantName) continue;
        var nodes = pill.querySelectorAll('span, strong, div');
        var list = nodes.length > 0 ? nodes : [pill];
        for (var ni = 0; ni < list.length; ni++) {
          var nd = list[ni];
          if (nd.children && nd.children.length > 0) continue;
          var tx = String(nd.textContent || '');
          if (/^AI(?:\s|$|\d)/i.test(tx.trim())) {
            nd.textContent = tx.replace(/^(\s*)AI\b/i, '$1' + wantName);
          }
        }
      }
    }

    /* 1B. Render per-teammate toggled STAM / MAG resource bars in left party frame */
    var listRoot = document.getElementById('v100-clean-party-list') || document.getElementById('party-frames');
    if (!listRoot || !listRoot.children) return;

    for (var i = 0; i < w.party.length; i++) {
      var member = w.party[i];
      var card = listRoot.children[i];
      if (!member || !card) continue;

      card.setAttribute('data-heroid', member.id);
      card.setAttribute('data-v243allyid', member.id);
      card.setAttribute('data-v245allyidx', String(i));
      card.style.cursor = 'pointer';
      card.style.pointerEvents = 'auto';

      /* Fix any "AI" label inside left party list */
      var nameSpans = card.querySelectorAll('strong, span, div');
      for (var si = 0; si < nameSpans.length; si++) {
        var sp = nameSpans[si];
        if (sp.children && sp.children.length > 0) continue;
        if (!member.isLocal && /^AI(?:\s|$)/i.test(String(sp.textContent || '').trim())) {
          sp.textContent = String(sp.textContent).replace(/^\s*AI\b/i, member.name);
        }
      }

      var isOpen = !!v245.openAllyResIds[member.id];
      card.classList.toggle('v245-ally-res-open', isOpen);

      var drawer = card.querySelector('.v245-ally-res-drawer');
      if (!drawer) {
        drawer = document.createElement('div');
        drawer.className = 'v245-ally-res-drawer';
        drawer.innerHTML =
          '<div class="v245-ally-res-lbl" style="display:flex;justify-content:space-between;font-size:8.6px;font-weight:900;line-height:1.15;"></div>' +
          '<div style="width:100%;height:4px;background:rgba(15,23,42,0.88);border-radius:3px;overflow:hidden;border:1px solid rgba(255,255,255,0.12);">' +
          '<div class="v245-ally-res-fill" style="height:100%;width:100%;transition:width 0.1s linear;"></div></div>';
        card.appendChild(drawer);
      }

      if (isOpen) {
        var isMag = (member.classId === 'sanctum_cleric' || member.classId === 'arcane_magus' ||
          String(member.resourceType || '').toUpperCase() === 'MAGICKA');
        var rName = isMag ? 'Magicka' : 'Stamina';
        var rCol = isMag ? '#60a5fa' : '#4ade80';
        var curR = Math.max(0, Math.round(Number(member.resource !== undefined ? member.resource : 100)));
        var maxR = Math.max(1, Math.round(Number(member.maxResource || 100)));
        var pctR = Math.max(0, Math.min(100, Math.round((curR / maxR) * 100)));

        var lblNode = drawer.querySelector('.v245-ally-res-lbl');
        var fillNode = drawer.querySelector('.v245-ally-res-fill');
        var wantHtml = '<span>' + rName + '</span><span>' + curR + ' / ' + maxR + ' (' + pctR + '%)</span>';
        if (lblNode && lblNode.innerHTML !== wantHtml) {
          lblNode.innerHTML = wantHtml;
          lblNode.style.color = rCol;
        }
        if (fillNode) {
          fillNode.style.width = pctR + '%';
          fillNode.style.background = rCol;
        }
      }
    }
  }

  function installWindowCapturePartyClickV245() {
    if (typeof document === 'undefined' || root.__v245PartyCaptureBound) return;
    root.__v245PartyCaptureBound = true;

    /* Runs on window (root) capture phase -> fires BEFORE document capture in lfg_hud_combat_v100.js! */
    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;
      if (!t.closest('#party-frames-wrap')) return;
      if (t.closest('[data-squadorder]')) return;

      var card = t.closest('#v100-clean-party-list > div, #party-frames > div, .party-row, [data-heroid], [data-v243allyid]');
      if (!card) return;

      var w = resolveWorld();
      if (!w || !Array.isArray(w.party)) return;

      var parent = card.parentElement;
      var idx = Number(card.getAttribute('data-v245allyidx'));
      if (!Number.isFinite(idx) && parent) {
        idx = Array.prototype.indexOf.call(parent.children, card);
      }
      var aid = card.getAttribute('data-v243allyid') ||
        card.getAttribute('data-heroid') ||
        card.getAttribute('data-partyid') ||
        (w.party[idx] && w.party[idx].id) ||
        '';
      if (!aid) return;

      ev.stopImmediatePropagation();
      ev.preventDefault();

      /* Toggle clicked teammate's live Stamina / Magicka bar */
      v245.openAllyResIds[aid] = !v245.openAllyResIds[aid];

      var L243 = root.LFGLaunchV243 && root.LFGLaunchV243.state;
      if (L243) {
        L243.selectedAllyId = v245.openAllyResIds[aid] ? aid : '';
      }

      /* Preserve Sanctum Cleric 1-tap [HEAL FOCUS] without dropping active enemy target lock! */
      var lh = w.getLocalHero ? w.getLocalHero() : null;
      if (lh && lh.classId === 'sanctum_cleric') {
        w.healFocusAllyId = (w.healFocusAllyId === aid) ? null : aid;
      }
      var HC = root.LFGHudCombat10B;
      if (HC && HC.state && HC.state.lockedEnemyId) {
        w.selectedUnitId = HC.state.lockedEnemyId;
      }
      if (HC && typeof HC.syncLeftPartyBannerHealFocusDom === 'function') {
        try { HC.syncLeftPartyBannerHealFocusDom(); } catch (_) {}
      }
      syncPartyFramesResourceBarsAndCanonNamesV245();
    }, true);
  }

  /* ==========================================================================
   * FIX 2: UNCLIPPED COMPASS & FULL SCRUBBER ([D-1], [+1], SCHMECKLES: 0, 99/8)
   * ========================================================================== */
  function cleanCompassStringV245(rawStr, w, ss) {
    var s = String(rawStr || '');
    if (!s) return s;
    var cleaned = s
      .replace(/\[(?:LFG-)?(?:D|C|GT)-?\d*\]\s*/gi, '')
      .replace(/\[\+\d+\]\s*/g, '')
      .replace(/\|?\s*SCHMECKLES:\s*[\d,]+/gi, '')
      .replace(/\bBEAT\s+(?:99|[9]\d|\d{2,})\s*\/\s*8\b/gi, '8/8 CLEARED')
      .replace(/^\s*\|\s*|\s*\|\s*$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    /* If we are NOT in a Dungeon anymore, never show stale "SUNKEN RELIQUARY (BEAT X/8)"! */
    if (w && w.zone !== 'DUNGEON' && /\bBEAT\s+\d+\s*\/\s*\d+|\bRELIQUARY\b/i.test(cleaned)) {
      var HC = root.LFGHudCombat10B;
      var loc = (HC && typeof HC.resolveHeroSubZoneLabel === 'function') ? HC.resolveHeroSubZoneLabel(w, ss) : null;
      return loc ? (loc.region + ' -- ' + loc.landmark) : 'Ashenhold Sanctuary Courtyard';
    }
    return cleaned;
  }

  function scrubTopCompassAndTelemetryLeaksV245() {
    if (typeof document === 'undefined') return;
    var w = resolveWorld();
    var ss = resolveSaveStore();

    var cmpInner = document.getElementById('compass-track-inner');
    if (cmpInner) {
      var cur = cmpInner.textContent || '';
      var nxt = cleanCompassStringV245(cur, w, ss);
      if (nxt && nxt !== cur) cmpInner.textContent = nxt;
    }

    var cmpRibbon = document.getElementById('compass-ribbon');
    if (cmpRibbon) {
      var leaves = cmpRibbon.querySelectorAll('span, div, strong');
      for (var i = 0; i < leaves.length; i++) {
        var lf = leaves[i];
        if (lf.children && lf.children.length > 0) continue;
        var t0 = lf.textContent || '';
        if (/SCHMECKLES:|\[(?:LFG-)?(?:D|C|GT)-?\d*\]|\[\+\d+\]|BEAT\s+99/i.test(t0) ||
            (w && w.zone !== 'DUNGEON' && /\bBEAT\s+\d+\/\d+/i.test(t0))) {
          lf.textContent = cleanCompassStringV245(t0, w, ss);
        }
      }
    }

    /* Also sweep any top-of-screen bar created by v086/v100 hybrid overlays */
    var roots = [document.getElementById('hud-root'), document.body];
    for (var ri = 0; ri < roots.length; ri++) {
      var r = roots[ri];
      if (!r || !r.children) continue;
      for (var ci = 0; ci < r.children.length; ci++) {
        var el = r.children[ci];
        if (!el || el === cmpRibbon || el.classList.contains('modal-backdrop') ||
            el.id === 'emporium-modal' || el.id === 'estate-modal' ||
            el.id === 'furniture-studio-bar' || el.id === 'pregame-start-screen' ||
            el.id === 'gear-drawer' || el.id === 'hud-menu-drawer') {
          continue;
        }
        if (el.style && el.style.display === 'none') continue;
        var rawTx = String(el.textContent || '');
        if (/SCHMECKLES:\s*[\d,]+/i.test(rawTx) && rawTx.length < 240) {
          /* Scrub text nodes inside or hide raw debug strip */
          var subLeaves = el.querySelectorAll('span, div, strong');
          var scrubbedAny = false;
          for (var si = 0; si < subLeaves.length; si++) {
            var sl = subLeaves[si];
            if (sl.children && sl.children.length > 0) continue;
            if (/SCHMECKLES:|\[(?:LFG-)?(?:D|C|GT)-?\d*\]|\[\+\d+\]|BEAT\s+99/i.test(sl.textContent || '')) {
              sl.textContent = cleanCompassStringV245(sl.textContent, w, ss);
              scrubbedAny = true;
            }
          }
          if (!scrubbedAny) {
            el.style.setProperty('display', 'none', 'important');
          }
        }
      }
    }
  }

  /* ==========================================================================
   * FIX 3: INLINE COMPACT 3-PIP BELL TRIAD NEXT TO CHOIR ZEAL (BELOW VITALS)
   * ========================================================================== */
  function syncInlineZealAndBellTriadRowV245() {
    if (typeof document === 'undefined') return;
    var vitals = document.getElementById('player-vitals-card');
    if (!vitals) return;

    /* Ensure #v243-first-bell-triad above enemy strip stays hidden */
    var oldTriad = document.getElementById('v243-first-bell-triad');
    if (oldTriad) {
      oldTriad.classList.remove('active');
      oldTriad.style.display = 'none';
    }
    if (document.body && document.body.classList.contains('v243-triad-up')) {
      document.body.classList.remove('v243-triad-up');
    }

    var row = document.getElementById('v245-vitals-boon-row');
    if (!row) {
      row = document.createElement('div');
      row.id = 'v245-vitals-boon-row';
      vitals.appendChild(row);
    } else if (vitals.lastElementChild !== row) {
      vitals.appendChild(row);
    }

    var zealPill = document.getElementById('v242-role-buff-pill');
    if (zealPill && zealPill.parentElement !== row) {
      row.insertBefore(zealPill, row.firstChild);
    }

    var triadPill = document.getElementById('v245-inline-triad-pill');
    if (!triadPill) {
      triadPill = document.createElement('div');
      triadPill.id = 'v245-inline-triad-pill';
      row.appendChild(triadPill);
    }

    var w = resolveWorld();
    var L243 = root.LFGLaunchV243 && root.LFGLaunchV243.state;
    var nowMs = Date.now();
    var triadOn = !!(w && w.inCombat && !w.pausedByStartMenu && L243 && L243.triadBeats > 0 && nowMs <= (L243.triadExpireAtMs || 0));

    triadPill.classList.toggle('active', triadOn);
    if (triadOn) {
      var beats = Math.max(0, Math.min(3, Number(L243.triadBeats) || 0));
      var statusNote = beats >= 3 ? 'Resonance!' : (beats === 2 ? 'Synergy Ready!' : (beats + '/3'));
      var dotsHtml = [0, 1, 2].map(function (idx) {
        return '<span class="v245-triad-dot' + (idx < beats ? ' lit' : '') + '"></span>';
      }).join('');
      var wantHtml =
        STATUS_EMBLEM_CATALOG_V245[10].svg +
        '<span>Bell Triad</span>' +
        dotsHtml +
        '<span style="color:' + (beats >= 2 ? '#4ade80' : '#cbd5e1') + ';">' + statusNote + '</span>';
      if (triadPill.innerHTML !== wantHtml) {
        triadPill.innerHTML = wantHtml;
      }
    }
  }

  /* ==========================================================================
   * FIX 4: PURE SVG STATUS EMBLEMS ONLY (ZERO JITTERING WORDS) + POPULATED
   * SETTINGS -> BUFFS & DEBUFFS GLOSSARY (#modal-legend-list)
   * ========================================================================== */
  function buildPureSvgEmblemHtmlForEntityV245(entity) {
    if (!entity || entity.hp <= 0) return '';
    var HC = root.LFGHudCombat10B;
    var out = [];
    var seenKeys = {};

    var pushBadge = function (spec, badgeTxt, borderOverride) {
      if (!spec || seenKeys[spec.key] || out.length >= 5) return;
      seenKeys[spec.key] = true;
      var bdr = borderOverride || spec.bdr;
      out.push(
        '<span class="v245-emblem-pill" title="' + esc(spec.title) + '" style="background:' + spec.bg + ';border-color:' + bdr + ';color:' + spec.col + ';">' +
        spec.svg +
        (badgeTxt ? ('<span>' + esc(badgeTxt) + '</span>') : '') +
        '</span>'
      );
    };

    var tauntRem = (HC && typeof HC.getEnemyTauntRemainingSec === 'function') ? HC.getEnemyTauntRemainingSec(entity) : 0;
    if (tauntRem > 0) {
      var ts = Math.max(1, Math.ceil(tauntRem));
      pushBadge(STATUS_BY_ALIAS_V245.TAUNTED, ts + 's', tauntRem < 1.8 ? '#fde047' : null);
    }

    var expRem = Math.max(Number(entity.__v100ExposedTimer) || 0, Number(entity.toppledTimer) || 0);
    if (expRem > 0.05 || (entity.statuses && entity.statuses.BOSS_TOPPLED)) {
      var es = Math.max(1, Math.ceil(expRem || 3));
      pushBadge(STATUS_BY_ALIAS_V245.EXPOSED, es + 's', null);
    }

    if ((Number(entity.shieldHp) || 0) > 1 || (Number(entity.barrier) || 0) > 1) {
      pushBadge(STATUS_BY_ALIAS_V245.WARD, '', null);
    }

    var st = entity.statuses || entity.abnormalStatuses;
    if (st && typeof st === 'object') {
      var rawEntries = Array.isArray(st)
        ? st.map(function (x) { return { k: x && (x.code || x.id || x), v: x }; })
        : Object.keys(st).map(function (k) { return { k: k, v: st[k] }; });

      for (var i = 0; i < rawEntries.length && out.length < 5; i++) {
        var code = String(rawEntries[i].k || '').toUpperCase().trim();
        if (!code || code === 'TAUNTED' || code === 'BOSS_TOPPLED' || code === 'TOPPLED') continue;
        var val = rawEntries[i].v;
        if (val && typeof val === 'object' && val.remaining !== undefined && Number(val.remaining) <= 0) continue;

        var spec = STATUS_BY_ALIAS_V245[code] || STATUS_BY_ALIAS_V245.WEAKENED;
        var stacks = (val && typeof val === 'object' && Number(val.stacks) > 1)
          ? ('x' + Math.min(9, Math.floor(Number(val.stacks))))
          : ((val && typeof val === 'object' && Number(val.remaining) > 0)
            ? (Math.max(1, Math.ceil(Number(val.remaining))) + 's')
            : '');
        pushBadge(spec, stacks, null);
      }
    }
    return out.join('');
  }

  function convertFallbackStatusTextToEmblemsV245(rawHtml) {
    var s = String(rawHtml || '');
    if (!s || s.indexOf('v245-emblem-pill') >= 0) return s;
    /* If already pure v242 SVG emblems without raw words, upgrade class cleanly */
    if (s.indexOf('v242-st-emblem') >= 0 && !/\[TAUNT|\[EXPOSED|BURN|SNDR|SUND\b|BLD\b/i.test(s)) {
      return s.split('v242-st-emblem').join('v245-emblem-pill');
    }
    /* Parse any raw words written by lfg_hud_combat_v100.js and convert to pure SVG emblems */
    var out = [];
    var seen = {};
    var addSpec = function (alias, suffix) {
      var sp = STATUS_BY_ALIAS_V245[alias];
      if (!sp || seen[sp.key]) return;
      seen[sp.key] = true;
      out.push(
        '<span class="v245-emblem-pill" title="' + esc(sp.title) + '" style="background:' + sp.bg + ';border-color:' + sp.bdr + ';color:' + sp.col + ';">' +
        sp.svg + (suffix ? ('<span>' + esc(suffix) + '</span>') : '') + '</span>'
      );
    };
    var mTaunt = s.match(/TAUNT(?:ED)?\s*(\d+s)?/i);
    if (mTaunt) addSpec('TAUNTED', mTaunt[1] || '');
    if (/EXPOSED/i.test(s)) addSpec('EXPOSED', '');
    if (/\b(?:BURN|BRN)\b/i.test(s)) addSpec('BURNING', '');
    if (/\b(?:SNDR|SUND|BRK)\b/i.test(s)) addSpec('ARMOR_BROKEN', '');
    if (/\b(?:BLD|BLEED)\b/i.test(s)) addSpec('BLEED', '');
    if (/\b(?:VNM|PSN|VENOM)\b/i.test(s)) addSpec('VENOM', '');
    if (/\b(?:SHK|SHOCK)\b/i.test(s)) addSpec('SHOCKED', '');
    if (/\b(?:WKN|WEAK)\b/i.test(s)) addSpec('WEAKENED', '');
    if (/\b(?:ROOT|ROT)\b/i.test(s)) addSpec('ROOTED', '');
    if (/\b(?:WRD|WARD)\b/i.test(s)) addSpec('WARD', '');
    return out.join('');
  }

  function installEnemyAndPlayerEmblemGuardsV245() {
    if (typeof document === 'undefined') return;
    var htmlDesc = null;
    try { htmlDesc = Object.getOwnPropertyDescriptor(Element.prototype, 'innerHTML'); } catch (_) {}

    var stEl = document.getElementById('v100-ces-statuses');
    if (stEl && htmlDesc && htmlDesc.get && htmlDesc.set && !stEl.__v245EmblemGuarded) {
      stEl.__v245EmblemGuarded = true;
      var lastRendered = '';
      try {
        Object.defineProperty(stEl, 'innerHTML', {
          configurable: true,
          get: function () { return htmlDesc.get.call(this); },
          set: function (incoming) {
            var w = resolveWorld();
            var HC = root.LFGHudCombat10B;
            var lh = w && w.getLocalHero ? w.getLocalHero() : null;
            var tgt = (HC && typeof HC.resolveUntilDeathLockedEnemy === 'function' && lh)
              ? HC.resolveUntilDeathLockedEnemy(w, lh)
              : null;
            var pureSvg = tgt
              ? buildPureSvgEmblemHtmlForEntityV245(tgt)
              : convertFallbackStatusTextToEmblemsV245(incoming);
            if (pureSvg === lastRendered) return;
            lastRendered = pureSvg;
            htmlDesc.set.call(this, pureSvg);
          }
        });
      } catch (_) {}
    }

    /* Convert any 3D enemy overhead plate ".v11b-plate-taunt" text ("TAUNTED 4s") into shield emblem + 4s */
    var plateRoot = document.getElementById('v100-enemy-plates-root');
    if (plateRoot && plateRoot.children) {
      var tSpec = STATUS_BY_ALIAS_V245.TAUNTED;
      for (var i = 0; i < plateRoot.children.length; i++) {
        var pl = plateRoot.children[i];
        var tb = pl && pl.querySelector && pl.querySelector('.v11b-plate-taunt');
        if (tb && tb.style.display !== 'none') {
          var rawT = tb.textContent || '';
          if (/TAUNT/i.test(rawT)) {
            var secM = rawT.match(/(\d+s)/i);
            tb.innerHTML = tSpec.svg + (secM ? ('<span style="margin-left:2px;">' + secM[1] + '</span>') : '');
            tb.style.display = 'inline-flex';
            tb.style.alignItems = 'center';
          }
        }
      }
    }

    /* Convert any raw text tags on #player-status-strip into matching SVG emblems */
    var pStrip = document.getElementById('player-status-strip');
    if (pStrip && pStrip.children && pStrip.children.length > 0) {
      for (var pi = 0; pi < pStrip.children.length; pi++) {
        var ch = pStrip.children[pi];
        if (!ch || ch.dataset.v245EmblemDone === '1') continue;
        var rawP = String(ch.textContent || '').trim().toUpperCase();
        if (!rawP) continue;
        var token = rawP.split(/[\s(x+\d]/)[0];
        var pSpec = STATUS_BY_ALIAS_V245[token];
        if (pSpec) {
          var numM = rawP.match(/(x\d+|\d+s)/i);
          ch.innerHTML = pSpec.svg + (numM ? ('<span style="margin-left:2px;">' + numM[1] + '</span>') : '');
          ch.style.display = 'inline-flex';
          ch.style.alignItems = 'center';
          ch.style.gap = '2px';
          ch.style.color = pSpec.col;
          ch.style.borderColor = pSpec.bdr;
          ch.style.background = pSpec.bg;
          ch.title = pSpec.title;
          ch.dataset.v245EmblemDone = '1';
        }
      }
    }
  }

  function hydrateSettingsBuffsAndDebuffsLegendV245(force) {
    if (typeof document === 'undefined') return;
    var legendEl = document.getElementById('modal-legend-list');
    if (!legendEl) return;

    var curHtml = legendEl.innerHTML || '';
    var needsHydrate = force || !v245.lastLegendHydrated ||
      curHtml.indexOf('v245-legend-card') === -1 ||
      /\bAGGRO\s*--\s*</i.test(curHtml) ||
      curHtml.trim().length < 80;
    if (!needsHydrate) return;

    v245.lastLegendHydrated = true;
    legendEl.style.display = 'grid';
    legendEl.style.gridTemplateColumns = 'repeat(auto-fill, minmax(248px, 1fr))';
    legendEl.style.gap = '7px';

    legendEl.innerHTML = STATUS_EMBLEM_CATALOG_V245.map(function (sp) {
      return '<div class="slot-row v245-legend-card" style="flex-direction:column;align-items:flex-start;gap:4px;padding:7px 9px;border-left:3px solid ' + sp.bdr + ';">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:6px;">' +
          '<div style="display:flex;align-items:center;gap:6px;min-width:0;">' +
            '<span class="v245-emblem-pill" style="height:18px;padding:0 6px;background:' + sp.bg + ';border-color:' + sp.bdr + ';color:' + sp.col + ';">' +
              sp.svg + '<span>' + esc(sp.code) + '</span>' +
            '</span>' +
            '<strong style="font-size:10.6px;color:#fffbeb;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(sp.title) + '</strong>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:9.5px;color:#cbd5e1;line-height:1.36;">' + esc(sp.desc) + '</div>' +
      '</div>';
    }).join('');
  }

  /* ==========================================================================
   * FIX 5: BEAT 8/8 ARCH-PRELATE MALAKOR ADD PATHING, 22% HP FREEZE GUARD,
   * "GUARD TAUNT" / "WEAVE MEND" SUPPRESSION & HARD-CLEANSE DUNGEON EXIT
   * ========================================================================== */
  var EXTRA_FCT_SPAM_RE_V245 = /GUARD\s*TAUNT|TAUNT\s*\+[\d.]+s?|WEAVE\s*MEND|MEND\s*\+\d+%|SHIELD\s*TAUNT|GUARD\s*BLOCK|\bWEAVE\b/i;

  function installExtraFctBannerSuppressorV245(w) {
    var world = w || resolveWorld();
    if (!world || !world.callbacks || typeof world.callbacks.onFct !== 'function') return;
    if (world.callbacks.onFct.__v245SpamWrapped) return;

    var prevOnFct = world.callbacks.onFct;
    var wrapped = function (xOrEv, y, z, text, color, kind) {
      var isObj = !!(xOrEv && typeof xOrEv === 'object');
      var rawTxt = String(isObj ? (xOrEv.text || '') : (text || '')).trim();
      if (rawTxt && EXTRA_FCT_SPAM_RE_V245.test(rawTxt)) {
        return undefined;
      }
      return prevOnFct.apply(this, arguments);
    };
    wrapped.__v245SpamWrapped = true;
    wrapped.__v244SyncIntercepted = true;
    world.callbacks.onFct = wrapped;
  }

  function sanitizeDungeonBossAndAddsV245(world, stepDt) {
    if (!world || !Array.isArray(world.enemies)) return;
    var nowMs = Date.now();
    var inDungeon = (world.zone === 'DUNGEON');

    /* Count living non-boss adds so tether-shielded bosses unlock immediately when adds die */
    var livingAdds = 0;
    for (var ai = 0; ai < world.enemies.length; ai++) {
      var ae = world.enemies[ai];
      if (ae && ae.hp > 0 && !ae.isBoss && !ae.isFriendlySparPartner && !ae.__v100SparPartner) {
        livingAdds++;
      }
    }

    for (var i = 0; i < world.enemies.length; i++) {
      var en = world.enemies[i];
      if (!en) continue;

      /* 1. Repair any NaN / corrupted numeric fields that can freeze Malakor at ~22% HP */
      if (!Number.isFinite(en.maxHp) || en.maxHp <= 0) en.maxHp = en.isBoss ? 100000 : 12000;
      if (!Number.isFinite(en.hp)) en.hp = Math.max(1, Math.round(en.maxHp * 0.2));
      if (en.hp <= 0) continue;

      if (!Number.isFinite(en.x)) en.x = 0;
      if (!Number.isFinite(en.z)) en.z = -3.2;
      if (!Number.isFinite(en.vx)) en.vx = 0;
      if (!Number.isFinite(en.vz)) en.vz = 0;
      if (!Number.isFinite(en.yaw)) en.yaw = 0;
      if (en.shieldHp !== undefined && (!Number.isFinite(en.shieldHp) || en.shieldHp < 0)) en.shieldHp = 0;
      if (en.barrier !== undefined && (!Number.isFinite(en.barrier) || en.barrier < 0)) en.barrier = 0;
      if (en.posture !== undefined && (!Number.isFinite(en.posture) || en.posture < 0)) en.posture = 0;

      /* 2. Prevent stuck invulnerability / phase-lock / 100% damage reduction on Malakor & bosses */
      var hasInvulnFlag = !!(
        en.invulnerable || en.isInvulnerable || en.immune || en.isImmune ||
        en.phaseShield || en.phaseLocked || en.untargetable ||
        (Number(en.invulnTimer) || 0) > 0 ||
        (Number(en.damageTakenMult) !== 0 && Number(en.damageTakenMult) < 0.05 && en.damageTakenMult !== undefined) ||
        en.damageTakenMult === 0
      );

      if (hasInvulnFlag) {
        if (!v245.bossInvulnStartMs[en.id]) {
          v245.bossInvulnStartMs[en.id] = nowMs;
        }
        /* Unlock immediately if all adds are dead OR if invuln lasted > 3.0s */
        if (livingAdds === 0 || (nowMs - v245.bossInvulnStartMs[en.id]) > 3000) {
          en.invulnerable = false;
          en.isInvulnerable = false;
          en.immune = false;
          en.isImmune = false;
          en.phaseShield = false;
          en.phaseLocked = false;
          en.untargetable = false;
          en.invulnTimer = 0;
          if (typeof en.damageTakenMult === 'number' && en.damageTakenMult < 0.25) en.damageTakenMult = 1.0;
          if ((Number(en.shieldHp) || 0) > en.maxHp * 0.25) en.shieldHp = 0;
          delete v245.bossInvulnStartMs[en.id];
        }
      } else if (v245.bossInvulnStartMs[en.id]) {
        delete v245.bossInvulnStartMs[en.id];
      }

      if (typeof en.damageReduction === 'number' && en.damageReduction > 0.75) {
        en.damageReduction = 0.35;
      }

      /* 3. Stop Beat 8/8 Blood-Sworn Add Rubber-Banding & Pillar Teleport Jitter inside DUNGEON */
      if (inDungeon) {
        /* Never let v241's overland chain-pull reeler fight dungeon nave pathing */
        en.__v241PullGoal = null;

        /* Clamp single-frame position jumps & keep enemies inside central cathedral nave */
        if (Number.isFinite(en.__v245LastDngX) && Number.isFinite(en.__v245LastDngZ)) {
          var stepJump = Math.hypot(en.x - en.__v245LastDngX, en.z - en.__v245LastDngZ);
          var maxStep = Math.max(0.42, 6.2 * stepDt);
          if (stepJump > maxStep && stepJump < 16.0) {
            en.x = en.__v245LastDngX + ((en.x - en.__v245LastDngX) / stepJump) * maxStep;
            en.z = en.__v245LastDngZ + ((en.z - en.__v245LastDngZ) / stepJump) * maxStep;
          }
        }
        en.x = Math.max(-6.8, Math.min(6.8, en.x));
        en.z = Math.max(-9.6, Math.min(7.8, en.z));
      }
    }

    /* 4. Gentle 1.4m pairwise separation on dungeon adds so Blood-Sworn nameplates & meshes don't stack/jitter */
    if (inDungeon && world.enemies.length > 1) {
      for (var a = 0; a < world.enemies.length; a++) {
        var ea = world.enemies[a];
        if (!ea || ea.hp <= 0) continue;
        for (var b = a + 1; b < world.enemies.length; b++) {
          var eb = world.enemies[b];
          if (!eb || eb.hp <= 0) continue;
          var dx = eb.x - ea.x;
          var dz = eb.z - ea.z;
          var d = Math.hypot(dx, dz);
          var minSep = (ea.isBoss || eb.isBoss) ? 1.85 : 1.38;
          if (d < minSep) {
            var ang = d > 0.03 ? Math.atan2(dx, dz) : (a * 1.7 + b * 0.9);
            var push = Math.min(0.18, (minSep - d) * 0.5);
            if (!ea.isBoss) { ea.x -= Math.sin(ang) * push; ea.z -= Math.cos(ang) * push; }
            if (!eb.isBoss) { eb.x += Math.sin(ang) * push; eb.z += Math.cos(ang) * push; }
          }
        }
        ea.__v245LastDngX = ea.x;
        ea.__v245LastDngZ = ea.z;
      }
    }

    /* 5. Sanitize 3D Boss Mesh Scale/Rotation so Malakor's red mesh never splays or freezes giant */
    var rc = resolveRenderCoord();
    if (rc && rc.monsterMeshes && typeof rc.monsterMeshes.forEach === 'function') {
      rc.monsterMeshes.forEach(function (mMesh, eid) {
        if (!mMesh) return;
        var matchEn = world.enemies.find(function (x) { return x && x.id === eid && x.hp > 0; });
        if (!matchEn) {
          mMesh.visible = false;
          return;
        }
        if (!Number.isFinite(mMesh.position.x) || !Number.isFinite(mMesh.position.z)) {
          mMesh.position.set(matchEn.x || 0, 0, matchEn.z || 0);
        }
        if (mMesh.scale && (!Number.isFinite(mMesh.scale.x) || mMesh.scale.x > 2.8 || mMesh.scale.x <= 0.05)) {
          var safeSc = matchEn.isBoss ? 1.45 : 1.0;
          mMesh.scale.set(safeSc, safeSc, safeSc);
        }
      });
    }
  }

  function purgeAllDungeonMeshesAndTargetHudV245(w) {
    var world = w || resolveWorld();
    if (world) {
      world.inCombat = false;
      world.isSparring = false;
      world.armedSkillId = null;
      world.selectedUnitId = null;
      world.hardLockedEnemyId = null;
      world.__v242DungeonVictory = false;
      if (typeof world.clearHardLock === 'function') {
        try { world.clearHardLock(); } catch (_) {}
      }
      ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'].forEach(function (k) {
        if (typeof world[k] === 'number') world[k] = 0;
      });
      if (Array.isArray(world.telegraphs)) world.telegraphs.length = 0;
      if (Array.isArray(world.groundZones)) world.groundZones.length = 0;
      if (world.zone !== 'DUNGEON' && Array.isArray(world.enemies)) {
        /* Remove any non-overland dungeon enemies that lingered in world.enemies */
        world.enemies = world.enemies.filter(function (e) {
          return !!(e && e.__v090Overland);
        });
      }
    }

    var HC = root.LFGHudCombat10B && root.LFGHudCombat10B.state;
    if (HC) {
      HC.lockedEnemyId = null;
      HC.lastTapEnemyId = null;
      if (HC.targetReticleEl) HC.targetReticleEl.style.display = 'none';
    }
    var P242 = root.LFGPolishV242 && root.LFGPolishV242.state;
    if (P242) {
      P242.synergyTargetId = '';
      P242.synergyReadyUntilMs = 0;
    }
    var P1 = root.LFGPhase1Master && root.LFGPhase1Master.state;
    if (P1) {
      P1.stickyTargetId = null;
      P1.stickyTargetUntilMs = 0;
    }
    var L243 = root.LFGLaunchV243 && root.LFGLaunchV243.state;
    if (L243) {
      L243.triadBeats = 0;
      L243.triadExpireAtMs = 0;
    }

    /* Physically remove & clear stale 3D monster, telegraph & groundZone meshes from RenderCoordinator3D */
    var rc = resolveRenderCoord();
    var clearMeshMap = function (mapObj) {
      if (!mapObj || typeof mapObj.forEach !== 'function') return;
      mapObj.forEach(function (mesh) {
        if (mesh) {
          mesh.visible = false;
          if (mesh.parent) {
            try { mesh.parent.remove(mesh); } catch (_) {}
          }
        }
      });
      if (typeof mapObj.clear === 'function') mapObj.clear();
    };
    if (rc) {
      clearMeshMap(rc.monsterMeshes);
      clearMeshMap(rc.telegraphMeshes);
      clearMeshMap(rc.groundZoneMeshes);
    }

    if (typeof document !== 'undefined') {
      var strip = document.getElementById('v100-compact-enemy-strip');
      if (strip) strip.classList.remove('active', 'hard-locked');
      var castP = document.getElementById('v100-ces-cast-pill');
      if (castP) castP.style.display = 'none';
      var bossHud = document.getElementById('boss-hud');
      if (bossHud) bossHud.classList.remove('active');
      var ret = document.getElementById('v100-amber-lock-reticle');
      if (ret) ret.style.display = 'none';
      var plateRoot = document.getElementById('v100-enemy-plates-root') || document.getElementById('enemy-plates-layer');
      if (plateRoot && plateRoot.children) {
        for (var pi = 0; pi < plateRoot.children.length; pi++) {
          plateRoot.children[pi].style.display = 'none';
        }
      }
      if (document.body) {
        document.body.classList.remove('v243-enemy-bar-up', 'v243-triad-up', 'v086-boss-hud-up', 'v100-boss-active');
      }
    }
  }

  function forceRebuildCampCourtyardAndNpcsV245() {
    var w = resolveWorld();
    var wm = resolveWorldMgr();
    if (!w || w.zone !== 'CAMP' || !wm || !wm.lastWorldGroup || !wm.lastScene) return;

    /* Reset cached region-built flags so buildZone('CAMP') NEVER skips rebuilding terrain, buildings & NPCs! */
    var OW = root.LFGOpenWorld;
    if (OW && OW.state) {
      OW.state.builtRegionId = null;
    }
    var P2 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state;
    if (P2) {
      P2.grassRegionBuilt = null;
      P2.chestsBuiltRegion = null;
    }
    var E18 = root.LFGEstates18 && root.LFGEstates18.state;
    if (E18) {
      E18.builtCityDoorsRegion = null;
    }
    var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;
    if (QN) {
      QN.npcBuiltRegion = null;
    }

    if (typeof wm.buildZone === 'function') {
      try { wm.buildZone(wm.lastWorldGroup, wm.lastScene, 'CAMP'); } catch (_) {}
    }

    /* GuaranteeRegionNpcs3D is attached inside wm.lastWorldGroup */
    if (QN && QN.npcGroup && QN.npcGroup.parent !== wm.lastWorldGroup) {
      try { wm.lastWorldGroup.add(QN.npcGroup); } catch (_) {}
    }
    syncPartyFramesResourceBarsAndCanonNamesV245();
    scrubTopCompassAndTelemetryLeaksV245();
  }

  function executeAuthoritativeLeaveDungeonV245() {
    var w = resolveWorld();
    if (!w) return false;

    w.inCombat = false;
    w.isSparring = false;
    w.armedSkillId = null;
    w.selectedUnitId = null;
    w.hardLockedEnemyId = null;
    if (Array.isArray(w.enemies)) w.enemies = [];
    if (Array.isArray(w.telegraphs)) w.telegraphs = [];
    if (Array.isArray(w.groundZones)) w.groundZones = [];
    ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'].forEach(function (k) {
      if (typeof w[k] === 'number') w[k] = 0;
    });

    purgeAllDungeonMeshesAndTargetHudV245(w);

    if (typeof w.enterCamp === 'function') {
      w.enterCamp();
    } else {
      w.zone = 'CAMP';
      if (w.callbacks && typeof w.callbacks.onZoneChange === 'function') {
        w.callbacks.onZoneChange('CAMP');
      }
    }

    /* Re-zero beat counters in case enterCamp() stamped 99! */
    ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'].forEach(function (k) {
      if (typeof w[k] === 'number') w[k] = 0;
    });

    /* Place hero cleanly in Ashenhold Sanctuary Courtyard facing Warden Mara Voss (-3.6, -7.8) */
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    if (lh) {
      lh.actionState = null;
      lh.pendingCast = null;
      lh.x = 0.0;
      lh.z = 2.4;
      lh.prevX = 0.0;
      lh.prevZ = 2.4;
      lh._renderX = 0.0;
      lh._renderZ = 2.4;
      lh.yaw = Math.atan2(-3.6 - 0.0, -7.8 - 2.4);
      lh.prevYaw = lh.yaw;
      lh.hp = lh.maxHp || lh.hp;
    }

    if (Array.isArray(w.party)) {
      var offs = [[-2.2, 4.6], [2.2, 4.6], [0.0, 5.6]];
      var oi = 0;
      for (var pi = 0; pi < w.party.length; pi++) {
        var m = w.party[pi];
        if (!m || m.isLocal) continue;
        var pt = offs[oi % offs.length];
        oi++;
        m.x = pt[0]; m.z = pt[1];
        m.prevX = pt[0]; m.prevZ = pt[1];
        m._renderX = pt[0]; m._renderZ = pt[1];
        m.vx = 0; m.vz = 0;
        m.hp = m.maxHp || m.hp;
      }
    }

    purgeAllDungeonMeshesAndTargetHudV245(w);
    forceRebuildCampCourtyardAndNpcsV245();

    if (typeof document !== 'undefined') {
      var dr = document.getElementById('hud-menu-drawer');
      if (dr) dr.classList.remove('open');
      var qm = document.getElementById('v100-lfg-queue-modal');
      if (qm) qm.classList.remove('active');
    }

    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    if (LF && typeof LF.saveAllProgressNow === 'function') {
      LF.saveAllProgressNow(true);
    }
    var toast = document.getElementById('combat-toast');
    if (toast) {
      toast.textContent = 'Returned to Sanctuary Courtyard -- Progress Saved!';
      toast.style.display = 'block';
    }
    return true;
  }

  /* ==========================================================================
   * FIX 6: REMOVE BROKEN 3D MANOR BLACK BOX IN ESTATES & ADD CLEAN 2D CHARTER
   * DEFINITION & DETAILS PANEL
   * ========================================================================== */
  function scrubEstatesBroken3dPreviewAndRenderDefV245(forceDef) {
    if (typeof document === 'undefined') return;
    var modal = document.getElementById('estate-modal');
    if (!modal) return;

    /* 1. Permanently hide/remove any 3D Manor Orbit canvas / Noon-Sunset-Night black box inside #estate-modal */
    var canvases = modal.querySelectorAll('canvas');
    for (var ci = 0; ci < canvases.length; ci++) {
      var cv = canvases[ci];
      var stageCard = cv.closest('.slot-row, [id*="stage"], [class*="stage"]') || cv.parentElement;
      if (stageCard && stageCard !== modal && !stageCard.contains(document.getElementById('estate-charter-list'))) {
        stageCard.classList.add('v245-hidden-3d-manor-box');
        if (stageCard.parentNode) stageCard.parentNode.removeChild(stageCard);
      } else if (cv.parentNode) {
        cv.parentNode.removeChild(cv);
      }
    }

    var blocks = modal.querySelectorAll('div, section, aside');
    for (var bi = 0; bi < blocks.length; bi++) {
      var blk = blocks[bi];
      if (!blk || blk.id === 'estate-charter-list' || blk.classList.contains('modal-card')) continue;
      if (blk.contains(document.getElementById('estate-charter-list'))) {
        /* Make any 2-column wrapper full-width 1-column! */
        blk.style.display = 'flex';
        blk.style.flexDirection = 'column';
        blk.style.width = '100%';
        continue;
      }
      var bTx = String(blk.textContent || '');
      if (/Drag\s+3D\s+Manor\s+to\s+Orbit/i.test(bTx) && bTx.length < 340) {
        blk.classList.add('v245-hidden-3d-manor-box');
        if (blk.parentNode) blk.parentNode.removeChild(blk);
      }
    }

    if (!modal.classList.contains('active')) return;

    /* 2. Mount crisp text-only Selected Estate Charter Definition Card above the 2D Estate grid */
    var E18 = root.LFGEstates18;
    var listEl = document.getElementById('estate-charter-list');
    var ss = resolveSaveStore();
    var w = resolveWorld();
    if (!E18 || !Array.isArray(E18.ESTATES_18_CATALOG) || !listEl || !ss || !ss.profile) return;

    var estState = (ss.profile.estates && ss.profile.estates.unlockedEstates) ? ss.profile.estates : {
      sovereignCharterWritAvailable: true,
      unlockedEstates: {},
      primarySeatEstateId: ''
    };
    var pickId = v245.selectedEstateId || estState.primarySeatEstateId || Object.keys(estState.unlockedEstates)[0] || 'EST_01_STARTER_QUARTERS';
    var ed = (E18.ESTATES_18_BY_ID && E18.ESTATES_18_BY_ID[pickId]) || E18.ESTATES_18_CATALOG[0];
    if (!ed) return;
    v245.selectedEstateId = ed.estateId;

    /* Tag cards with data-v245estcard so tapping any card updates the text-only Definition Panel */
    var cards = listEl.querySelectorAll('.v100-est18-card');
    for (var ki = 0; ki < cards.length; ki++) {
      var cEl = cards[ki];
      var actionNode = cEl.querySelector('[data-s10denter], [data-s10dbuy], [data-s10ddecor], [data-s10dprim]');
      var cid = actionNode
        ? (actionNode.getAttribute('data-s10denter') || actionNode.getAttribute('data-s10dbuy') ||
           actionNode.getAttribute('data-s10ddecor') || actionNode.getAttribute('data-s10dprim'))
        : '';
      if (cid) {
        cEl.setAttribute('data-v245estcard', cid);
        cEl.classList.toggle('v245-est-selected', cid === ed.estateId);
      }
    }

    var isOwned = !!estState.unlockedEstates[ed.estateId];
    var isPrimary = (estState.primarySeatEstateId === ed.estateId);
    var sig = [ed.estateId, isOwned, isPrimary, estState.sovereignCharterWritAvailable, ss.profile.gold, ss.profile.schmeckles].join('|');

    var panel = document.getElementById('v245-estate-def-panel');
    if (!panel) {
      panel = document.createElement('div');
      panel.id = 'v245-estate-def-panel';
      listEl.insertBefore(panel, listEl.firstChild);
    } else if (!forceDef && v245.lastEstateDefSig === sig) {
      return;
    }
    v245.lastEstateDefSig = sig;

    var wingsSummary = ed.tier === 'PALACE'
      ? '3 Full Sovereign Wings (Grand Astral Rotunda, Forge Court & Trophy Sanctum -- ' + (ed.hallRadius * 2).toFixed(0) + 'm Hall)'
      : (ed.tier === 'MANOR'
        ? 'Cruciform 3-Wing Noble Atrium (Main Hall, East/West Alcove Wings & Reflecting Pool -- ' + (ed.hallRadius * 2).toFixed(0) + 'm Hall)'
        : 'Enclosed Timber-Beam & Stone Hearth Quarters (' + (ed.hallRadius * 2).toFixed(0) + 'm Private Sanctuary Loft)');

    var reqSummary = isOwned
      ? (isPrimary ? 'Owned & Active Primary Home (House Vault Linked)' : 'Owned Charter Deed (Ready to Enter or Set as Primary Home)')
      : (ed.tier === 'PALACE'
        ? ('Store / Writ Charter: ' + ed.schmeckleCost + ' Schmeckles or Signed Sovereign WRIT (Cosmetic Housing Only)')
        : (ed.tier === 'STARTER' && estState.sovereignCharterWritAvailable
          ? 'Eligible for 1 FREE Starter Charter Claim (+100 Housewarming Schmeckles!)'
          : ('Earned Deed Requirement: ' + ed.goldCost.toLocaleString() + 'g' + (ed.minLevel > 1 ? (' & Hero Lv.' + ed.minLevel + '+') : ''))));

    var tierCol = ed.tier === 'PALACE' ? '#facc15' : (ed.tier === 'MANOR' ? '#c084fc' : '#38bdf8');

    panel.innerHTML =
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">' +
        '<div>' +
          '<span style="font-size:9px;font-weight:900;color:' + tierCol + ';letter-spacing:0.5px;">SELECTED ESTATE CHARTER DEFINITION &bull; ' + esc(ed.cityName.toUpperCase() + ' (' + ed.tierLabel.toUpperCase() + ')') + '</span>' +
          '<div style="font-size:13.5px;font-weight:900;color:#fffbeb;font-family:Cinzel,Georgia,serif;">' + esc(ed.name) + '</div>' +
        '</div>' +
        '<span class="pill" style="color:#fde68a;border-color:' + tierCol + ';font-size:9.5px;">Decor Capacity: ' + ed.propCap + ' Props</span>' +
      '</div>' +
      '<div style="font-size:10.4px;color:#e2e8f0;line-height:1.42;">' + esc(ed.vistaDesc) + '</div>' +
      '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:5px;font-size:9.6px;">' +
        '<div style="background:rgba(15,23,42,0.85);border:1px solid rgba(148,163,184,0.28);border-radius:6px;padding:4px 8px;color:#cbd5e1;"><strong style="color:#93c5fd;">Architecture:</strong> ' + esc(wingsSummary) + '</div>' +
        '<div style="background:rgba(15,23,42,0.85);border:1px solid rgba(74,222,128,0.32);border-radius:6px;padding:4px 8px;color:#86efac;"><strong>Sanctuary Boon:</strong> ' + esc(ed.boonName) + '</div>' +
      '</div>' +
      '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding-top:2px;">' +
        '<span style="font-size:9.6px;font-weight:800;color:' + (isOwned ? '#4ade80' : '#fde047') + ';">' + esc(reqSummary) + '</span>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
          (isOwned
            ? ('<button type="button" class="btn primary" data-v245est-enter="' + esc(ed.estateId) + '">Enter 3D Estate</button>' +
               '<button type="button" class="btn" data-v245est-decor="' + esc(ed.estateId) + '">Decorate</button>' +
               (!isPrimary ? '<button type="button" class="btn" data-v245est-prim="' + esc(ed.estateId) + '">Set Primary Home</button>' : ''))
            : ('<button type="button" class="btn primary" data-v245est-buy="' + esc(ed.estateId) + '">' +
               (ed.tier === 'STARTER' && estState.sovereignCharterWritAvailable
                 ? 'Claim Free Starter (+100 Schm!)'
                 : (ed.tier === 'PALACE' ? ('Commission (' + ed.schmeckleCost + ' Schm)') : ('Purchase Deed (' + ed.goldCost.toLocaleString() + 'g)'))) +
               '</button>')) +
        '</div>' +
      '</div>';

    var bindAct = function (attr, handler) {
      var b = panel.querySelector('[' + attr + ']');
      if (b) b.addEventListener('click', function (ev) { ev.stopPropagation(); handler(b.getAttribute(attr)); });
    };
    bindAct('data-v245est-enter', function (id) { E18.enter3dEstateInstance(id); });
    bindAct('data-v245est-decor', function (id) {
      if (E18.enter3dEstateInstance(id)) {
        setTimeout(function () { E18.openHomeOnlySimpleDecorStudio(); }, 60);
      }
    });
    bindAct('data-v245est-prim', function (id) {
      estState.primarySeatEstateId = id;
      if (typeof ss.setPrimaryEstateSeat === 'function') ss.setPrimaryEstateSeat(id);
      ss.save();
      v245.lastEstateDefSig = '';
      E18.render18EstatesModal();
      setTimeout(function () { scrubEstatesBroken3dPreviewAndRenderDefV245(true); }, 15);
    });
    bindAct('data-v245est-buy', function (id) {
      var r = E18.unlock18RegionalEstate(id, !!(w && w.inCombat));
      if (r && r.ok) {
        v245.lastEstateDefSig = '';
        E18.render18EstatesModal();
        setTimeout(function () { scrubEstatesBroken3dPreviewAndRenderDefV245(true); }, 15);
      } else if (r && r.reason) {
        var toast = document.getElementById('combat-toast');
        if (toast) { toast.textContent = r.reason; toast.style.display = 'block'; }
      }
    });
  }

  /* ==========================================================================
   * FIX 7: COURTYARD & VISIBLE 3D NPC INTEGRITY WATCHDOG + LIVE QUEST WAYPOINT
   * DIRECTION/DISTANCE & 3D GOLDEN GROUND GUIDE CHEVRON
   * ========================================================================== */
  function compassDirFromDeltaV245(dx, dz) {
    /* World coords: -Z is North (Sunken Reliquary portal is at z = -12, South Bridge is at z = +48) */
    var deg = (Math.atan2(dx, -dz) * 180 / Math.PI + 360) % 360;
    var dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    return dirs[Math.round(deg / 45) % 8];
  }

  function checkCampSceneAndNpcVisibilityIntegrityV245() {
    var w = resolveWorld();
    var wm = resolveWorldMgr();
    if (!w || isStartMenuOpen()) return;

    /* Detect DUNGEON -> CAMP transition even if triggered by internal engine code */
    if (v245.lastKnownZone === 'DUNGEON' && w.zone === 'CAMP') {
      purgeAllDungeonMeshesAndTargetHudV245(w);
      forceRebuildCampCourtyardAndNpcsV245();
    }
    v245.lastKnownZone = w.zone || '';

    if (w.zone !== 'CAMP' || !wm || !wm.lastWorldGroup || !wm.lastScene) return;
    var nowMs = Date.now();
    if (nowMs - v245.lastCampIntegrityCheckMs < 900) return;
    v245.lastCampIntegrityCheckMs = nowMs;

    var wg = wm.lastWorldGroup;
    var hasTerrain = !!(wg.getObjectByName && wg.getObjectByName('LFG_V090_OpenWorldTerrain'));
    var npcGrp = wg.getObjectByName ? wg.getObjectByName('LFG_V090_RegionNpcsGroup') : null;
    var QN = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state;

    if (!hasTerrain || !npcGrp || (QN && Array.isArray(QN.liveNpcs) && QN.liveNpcs.length === 0)) {
      forceRebuildCampCourtyardAndNpcsV245();
    } else if (QN && Array.isArray(QN.liveNpcs)) {
      for (var i = 0; i < QN.liveNpcs.length; i++) {
        var ln = QN.liveNpcs[i];
        if (ln && ln.mesh) {
          ln.mesh.visible = true;
          if (!ln.mesh.parent) npcGrp.add(ln.mesh);
        }
      }
    }
  }

  function resolveLiveQuestGuidanceTargetV245(w, ss) {
    var QN = root.LFGQuestsNpcs;
    if (!w || w.zone !== 'CAMP' || !ss || !QN || !Array.isArray(QN.QUEST_CATALOG)) return null;
    var qr = QN.getQuestRecord ? QN.getQuestRecord(ss) : null;
    if (!qr) return null;
    var curReg = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    var findNpc = function (npcId) {
      var list = (QN.REGION_NPCS && QN.REGION_NPCS[curReg]) || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].npcId === npcId) return list[i];
      }
      if (QN.state && Array.isArray(QN.state.liveNpcs)) {
        var live = QN.state.liveNpcs.find(function (n) { return n && n.def && n.def.npcId === npcId; });
        if (live && live.entity) return { name: live.def.name, x: live.entity.x, z: live.entity.z, npcId: npcId };
      }
      return null;
    };

    var isReady = function (qDef, prog) {
      if (!qDef || !prog) return false;
      return (prog.kills || 0) >= ((qDef.goals && qDef.goals.kills) || 0) &&
             (prog.harvests || 0) >= ((qDef.goals && qDef.goals.harvests) || 0);
    };

    var activeIds = Object.keys(qr.active || {});
    var qId = (qr.trackedId && qr.active[qr.trackedId]) ? qr.trackedId : (activeIds[0] || qr.trackedId);
    var q = QN.QUEST_CATALOG.find(function (x) { return x && x.questId === qId; }) ||
      QN.QUEST_CATALOG.find(function (c) { return c && !qr.completed[c.questId] && (!c.prevQuestId || qr.completed[c.prevQuestId]); });
    if (!q || q.regionId !== curReg) return null;

    var prog = qr.active[q.questId];
    var npc = findNpc(q.giverNpcId);
    var pfx = q.pinType === 'MSQ' ? 'Main Quest: ' : 'Side Quest: ';

    /* Case A: Quest Not Accepted Yet -> Guide straight to Quest Giver (e.g. Warden Mara Voss)! */
    if (!prog) {
      if (!npc) return null;
      return {
        mode: 'OFFER',
        quest: q,
        npcId: npc.npcId,
        x: npc.x,
        z: npc.z,
        colorHex: q.pinType === 'MSQ' ? 0xfacc15 : 0x38bdf8,
        baseText: pfx + q.title + ' -- Speak to ' + npc.name
      };
    }

    /* Case B: Quest Objectives Complete -> Guide back to Same NPC to Turn In! */
    if (isReady(q, prog)) {
      if (!npc) return null;
      return {
        mode: 'TURN_IN',
        quest: q,
        npcId: npc.npcId,
        x: npc.x,
        z: npc.z,
        colorHex: 0x4ade80,
        baseText: 'Complete! Return to ' + npc.name + ' (' + q.title + ')'
      };
    }

    /* Case C: Quest Accepted & In Progress -> Immediately point AWAY from NPC toward the combat/gather objective! */
    var needKills = (q.goals.kills || 0) > (prog.kills || 0);
    var parts = [];
    if (q.goals.kills > 0) parts.push('Foes ' + Math.min(prog.kills || 0, q.goals.kills) + '/' + q.goals.kills);
    if (q.goals.harvests > 0) parts.push('Gather ' + Math.min(prog.harvests || 0, q.goals.harvests) + '/' + q.goals.harvests);

    var tx = 0.0, tz = 46.0, whereHint = 'Outside City Gates';
    if (q.questId === 'MSQ-01') {
      tx = needKills ? 4.8 : 5.4;
      tz = needKills ? 44.5 : 49.5;
      whereHint = needKills ? 'Outskirts Trail' : 'Roadside Vein';
    } else if (q.questId === 'MSQ-02') {
      /* Point north to Sunken Reliquary Portal (0, -12.2) inside Courtyard, or Basin Outskirts if already south */
      var lh = w.getLocalHero ? w.getLocalHero() : null;
      if (lh && (lh.z || 0) > 22.0) {
        tx = 4.5; tz = 46.0;
        whereHint = 'Ashenhold Outskirts Hostiles';
      } else {
        tx = 0.0; tz = -12.2;
        whereHint = 'North Portal: Sunken Reliquary (or South Bridge)';
      }
    } else if (q.questId === 'SQ-01') {
      tx = 8.0; tz = 44.0;
      whereHint = 'South Bridge Basin Nodes';
    } else {
      tx = 4.0; tz = 44.0;
      whereHint = needKills ? 'Regional Hostiles Outside Gates' : 'Field Resource Nodes';
    }

    return {
      mode: 'OBJECTIVE',
      quest: q,
      npcId: npc ? npc.npcId : '',
      x: tx,
      z: tz,
      colorHex: 0xf59e0b,
      whereHint: whereHint,
      baseText: pfx + q.title + ' (' + parts.join(' | ') + ') -> ' + whereHint
    };
  }

  function syncQuestWaypointHudAnd3dChevronV245() {
    var w = resolveWorld();
    var ss = resolveSaveStore();
    var wm = resolveWorldMgr();
    var T = root.THREE;
    var scene = wm && wm.lastScene;

    if (!w || !ss || isStartMenuOpen() || w.zone !== 'CAMP' || w.inCombat) {
      if (v245.questChevronGrp) v245.questChevronGrp.visible = false;
      return;
    }

    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var guide = resolveLiveQuestGuidanceTargetV245(w, ss);
    if (!lh || !guide) {
      if (v245.questChevronGrp) v245.questChevronGrp.visible = false;
      return;
    }

    var dx = guide.x - (lh.x || 0);
    var dz = guide.z - (lh.z || 0);
    var dist = Math.hypot(dx, dz);
    var dirStr = compassDirFromDeltaV245(dx, dz);
    var distLbl = dist < 2.6 ? 'HERE' : (Math.round(dist) + 'm ' + dirStr);

    /* 1. Update #focused-quest-pill with exact live distance & compass bearing! */
    if (typeof document !== 'undefined') {
      var pill = document.getElementById('focused-quest-pill');
      if (pill) {
        var wantPill = guide.baseText + ' [' + distLbl + ']';
        if (pill.textContent !== wantPill) {
          pill.__v241AllowAuthWrite = true;
          try { pill.textContent = wantPill; } finally { pill.__v241AllowAuthWrite = false; }
        }
      }

      /* Clarify #context-action-pill when standing next to an NPC whose quest was ALREADY accepted (0/3) */
      var ctxPill = document.getElementById('context-action-pill');
      if (ctxPill && ctxPill.style.display !== 'none' && guide.mode === 'OBJECTIVE' && guide.npcId &&
          ctxPill.dataset.v090Npc === guide.npcId) {
        var clearPrompt = 'Quest Active: Go ' + dirStr + ' (' + Math.round(dist) + 'm) to ' + guide.whereHint + ' [F: Talk]';
        if (ctxPill.textContent !== clearPrompt) {
          ctxPill.textContent = clearPrompt;
        }
      }
    }

    /* 2. Project 3D Golden Ground Guide Chevron 2.0m ahead of Hero pointing directly to Warden Mara Voss / Objective! */
    if (!T || !scene) return;
    if (!v245.questChevronGrp || v245.questChevronScene !== scene) {
      var grp = new T.Group();
      grp.name = 'LFG_V245_QuestGuideChevron';
      var ringMat = new T.MeshBasicMaterial({ color: 0xfacc15, transparent: true, opacity: 0.86, side: T.DoubleSide, depthWrite: false });
      var arrowBody = new T.Mesh(new T.ConeGeometry(0.28, 0.62, 4), ringMat);
      arrowBody.rotation.x = Math.PI * 0.5;
      arrowBody.position.z = 0.16;
      var tailRing = new T.Mesh(new T.RingGeometry(0.18, 0.28, 18), ringMat);
      tailRing.rotation.x = -Math.PI * 0.5;
      tailRing.position.z = -0.22;
      grp.add(arrowBody, tailRing);
      scene.add(grp);
      v245.questChevronGrp = grp;
      v245.questChevronScene = scene;
    }

    if (dist < 2.2) {
      v245.questChevronGrp.visible = false;
      return;
    }

    var ang = Math.atan2(dx, dz);
    var stepR = Math.min(2.15, dist * 0.55);
    var gx = (lh.x || 0) + Math.sin(ang) * stepR;
    var gz = (lh.z || 0) + Math.cos(ang) * stepR;
    var OW = root.LFGOpenWorld;
    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var gy = (OW && typeof OW.getWalkableSurfaceHeight === 'function')
      ? OW.getWalkableSurfaceHeight(regId, gx, gz) + 0.18
      : 0.18;

    v245.questChevronGrp.visible = true;
    v245.questChevronGrp.position.set(gx, gy + Math.sin(Date.now() * 0.005) * 0.05, gz);
    v245.questChevronGrp.rotation.y = ang;
    v245.questChevronGrp.traverse(function (n) {
      if (n && n.isMesh && n.material && n.material.color) {
        n.material.color.setHex(guide.colorHex || 0xfacc15);
      }
    });
  }

  /* ==========================================================================
   * 8. OUTERMOST ENGINE, RENDER & UI HOOK WIRING
   * ========================================================================== */
  function installOutermostEngineAndExitHooksV245() {
    var Eng = root.LFGEngine;
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;

    /* Override v240/v241 dungeon exit helper so EVERY Leave Dungeon path runs our full purge + Courtyard rebuild */
    var LF = root.LFGLaunchFixV241 || root.LFGLaunchFixV240;
    if (LF && LF.executeCombatSafeLeaveDungeonV240 !== executeAuthoritativeLeaveDungeonV245) {
      LF.executeCombatSafeLeaveDungeonV240 = executeAuthoritativeLeaveDungeonV245;
    }

    /* Capture RenderCoordinator3D instance */
    var HudMod = root.LFGRenderHud;
    var RC = HudMod && HudMod.RenderCoordinator3D;
    if (RC && RC.prototype && !RC.prototype.__v245RcWrapped) {
      RC.prototype.__v245RcWrapped = true;
      var prevSync = RC.prototype.syncAndRender;
      RC.prototype.syncAndRender = function (world, dt, inputState) {
        v245.capturedRenderCoord = this;
        return prevSync.apply(this, arguments);
      };
    }

    /* Hook CombatWorld.prototype.enterCamp so internal dungeon completions/exits also purge Beat 99/8 & boss meshes */
    if (CWP && typeof CWP.enterCamp === 'function' && !CWP.__v245EnterCampWrapped) {
      CWP.__v245EnterCampWrapped = true;
      var origEnterCamp = CWP.enterCamp;
      CWP.enterCamp = function () {
        var wasDng = (this.zone === 'DUNGEON');
        if (wasDng) {
          this.inCombat = false;
          this.selectedUnitId = null;
          this.hardLockedEnemyId = null;
          if (Array.isArray(this.enemies)) this.enemies = [];
        }
        var out = origEnterCamp.apply(this, arguments);
        ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat', 'waveIndex', 'currentWave'].forEach(function (k) {
          if (typeof this[k] === 'number') this[k] = 0;
        }, this);
        purgeAllDungeonMeshesAndTargetHudV245(this);
        if (wasDng) {
          setTimeout(forceRebuildCampCourtyardAndNpcsV245, 0);
        }
        return out;
      };
    }

    /* Fault-isolated Outermost CombatWorld.prototype.step above v244 */
    if (CWP) {
      var curStep = CWP.step || CWP.stepTick;
      if (curStep && !curStep.__v245IsOutermostStep) {
        var prevStep = curStep;
        var v245Step = function (dt) {
          var stepDt = Math.min(0.08, Math.max(0.016, Number(dt) || 0.05));
          installExtraFctBannerSuppressorV245(this);
          sanitizeDungeonBossAndAddsV245(this, stepDt);

          var out;
          try {
            out = prevStep.apply(this, arguments);
          } catch (_) {
            /* Fault-isolation: prevent any Beat 8/8 boss phase error from freezing combat at 22% HP! */
          }

          sanitizeDungeonBossAndAddsV245(this, stepDt);

          if (this.zone !== 'DUNGEON') {
            ['dungeonBeat', 'beatIndex', 'currentBeat', 'beat'].forEach(function (k) {
              if (typeof this[k] === 'number' && this[k] >= 90) this[k] = 0;
            }, this);
          }
          return out;
        };
        v245Step.__v245IsOutermostStep = true;
        v245Step.__v244IsOutermostAlphaStep = true;
        v245Step.__v242IsOutermostStep = true;
        v245Step.__v240IsOutermostMasterStep = true;
        if (CWP.step) CWP.step = v245Step;
        else CWP.stepTick = v245Step;
      }
    }

    /* Post-render frame hook for zero-flicker emblems, compass, triad row & quest chevron */
    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v245RenderHooked) {
      GWM.prototype.__v245RenderHooked = true;
      var prevRf = GWM.prototype.renderFrame;
      GWM.prototype.renderFrame = function () {
        var out = prevRf.apply(this, arguments);
        installEnemyAndPlayerEmblemGuardsV245();
        syncInlineZealAndBellTriadRowV245();
        syncQuestWaypointHudAnd3dChevronV245();
        return out;
      };
    }
  }

  function installWindowUiInterceptorsV245() {
    if (typeof document === 'undefined' || root.__v245UiClicksBound) return;
    root.__v245UiClicksBound = true;

    root.addEventListener('click', function (ev) {
      var t = ev.target;
      if (!t || !t.closest) return;

      /* 1. Intercept Leave Dungeon buttons anywhere (in-combat or out-of-combat!) */
      if (t.closest('#v236-qm-leave-dng') ||
          (t.closest('#v100-hub-queue-tile') && resolveWorld() && resolveWorld().zone === 'DUNGEON')) {
        ev.stopImmediatePropagation();
        ev.preventDefault();
        executeAuthoritativeLeaveDungeonV245();
        return;
      }

      /* 2. Settings -> Buffs & Debuffs tab hydration */
      if (t.closest('#settings-open-btn, #pg-open-settings-btn, [data-settab="set-pane-credits"]')) {
        setTimeout(function () { hydrateSettingsBuffsAndDebuffsLegendV245(true); }, 18);
      }

      /* 3. Estates Modal: card selection updates text-only Definition Card; openers scrub 3D black box */
      var estCard = t.closest('#estate-modal [data-v245estcard]');
      if (estCard && !t.closest('button')) {
        var pickedEst = estCard.getAttribute('data-v245estcard');
        if (pickedEst) {
          v245.selectedEstateId = pickedEst;
          v245.lastEstateDefSig = '';
          scrubEstatesBroken3dPreviewAndRenderDefV245(true);
        }
      }
      if (t.closest('#drawer-estates-btn, #estate-open-btn, #v236-qm-estates-btn, #estate-modal [data-s10dcity], #estate-modal [data-s10dtier]')) {
        setTimeout(function () { scrubEstatesBroken3dPreviewAndRenderDefV245(true); }, 20);
        setTimeout(function () { scrubEstatesBroken3dPreviewAndRenderDefV245(true); }, 80);
      }

      /* 4. Immediate Quest Waypoint refresh right after clicking [Accept Quest] or [Complete Quest] */
      if (t.closest('#v090-qm-accept-btn, #v090-qm-complete-btn, [data-v234acceptq]')) {
        setTimeout(syncQuestWaypointHudAnd3dChevronV245, 20);
      }
    }, true);
  }

  function runAlphaV245Tick() {
    injectAlphaV245Styles();
    enforceAlpha101VersionAndSwV245();
    installWindowCapturePartyClickV245();
    installOutermostEngineAndExitHooksV245();
    installExtraFctBannerSuppressorV245(resolveWorld());
    installEnemyAndPlayerEmblemGuardsV245();
    syncPartyFramesResourceBarsAndCanonNamesV245();
    scrubTopCompassAndTelemetryLeaksV245();
    syncInlineZealAndBellTriadRowV245();
    hydrateSettingsBuffsAndDebuffsLegendV245(false);
    scrubEstatesBroken3dPreviewAndRenderDefV245(false);
    checkCampSceneAndNpcVisibilityIntegrityV245();
    syncQuestWaypointHudAnd3dChevronV245();

    /* Backup sweep on #fct-layer in case any legacy direct DOM append bypassed onFct */
    if (typeof document !== 'undefined') {
      var fctLayer = document.getElementById('fct-layer');
      if (fctLayer && fctLayer.children) {
        for (var i = 0; i < fctLayer.children.length; i++) {
          var fEl = fctLayer.children[i];
          if (fEl && fEl.style.display !== 'none' && EXTRA_FCT_SPAM_RE_V245.test(fEl.textContent || '')) {
            fEl.style.display = 'none';
          }
        }
      }
    }
  }

  function bootAlphaV245() {
    installWindowUiInterceptorsV245();
    installWindowCapturePartyClickV245();
    runAlphaV245Tick();

    setTimeout(runAlphaV245Tick, 360);
    setTimeout(runAlphaV245Tick, 880);
    setTimeout(runAlphaV245Tick, 1450);

    setInterval(runAlphaV245Tick, 160);
  }

  root.LFGAlphaV245 = {
    version: 'Alpha-1.0.1-V245',
    state: v245,
    STATUS_EMBLEM_CATALOG_V245: STATUS_EMBLEM_CATALOG_V245,
    executeAuthoritativeLeaveDungeonV245: executeAuthoritativeLeaveDungeonV245,
    forceRebuildCampCourtyardAndNpcsV245: forceRebuildCampCourtyardAndNpcsV245,
    hydrateSettingsBuffsAndDebuffsLegendV245: hydrateSettingsBuffsAndDebuffsLegendV245,
    scrubEstatesBroken3dPreviewAndRenderDefV245: scrubEstatesBroken3dPreviewAndRenderDefV245
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () { setTimeout(bootAlphaV245, 345); });
    } else {
      setTimeout(bootAlphaV245, 345);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
