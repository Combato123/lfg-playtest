/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 05.8.5 STEP 3: START MENU OVERHAUL, 2-PANE
 * VISUAL 3D ARTISAN EMPORIUM, INLINE SVG SKILL EMBLEM ATLAS, 3-ICON MINIMALIST
 * TOP HUD, 2x3 QUICK-AUDIO MENU HUB & 60 FPS POOLED OVERHEAD PLATES
 * File: lfg_patch_v085_hud.js
 * Architecture: Crash-Safe Modular Overlay (DEC-105 / DEC-107)
 *
 * Locked Human QA Decisions Implemented:
 * - Video Fixes #1-#4 (00:40-01:51): Eliminates all "undefined" Origin &
 *   2h Aether Surge fields, replaces empty "( )" class parentheses with inline
 *   SVG role emblems + Role/Level pills, frames the Start Menu 3D turntable
 *   24% closer with [Spin Left] / [Spin Right] touch buttons, and splits the
 *   right column into PLAY & CO-OP vs. HOUSING SHOP & SETTINGS.
 * - OQ-V85-02 (Both - Video 01:52-02:41): Upgrades the Artisan Emporium into
 *   a 2-Pane Visual Storefront with cached 3D prop thumbnails on the left AND
 *   a live interactive 3D Spin Stage + [Try on 3D Floor] ghost-placement flow
 *   on the right (auto-transitions from Start Menu / out-of-combat Dungeon into
 *   Ashenhold Courtyard so 3D floor preview always works visibly).
 * - Video Fix #6 (02:50-03:06): Replaces 60 Hz innerHTML rebuilds on
 *   #ally-overhead-layer & #enemy-plates-layer with a GPU-composited
 *   translate3d DOM pool (10 Hz text throttle) and auto-hides green ally HP
 *   pills above 90% HP unless playing Sanctum Cleric or targeting that ally.
 * - OQ-V85-04 (Pure SVG Emblems - Video 03:40-03:54): Equips all 5 right-rail
 *   skill buttons + ATK/TRIAGE, BLOCK/DODGE & BAR 1/2 with a high-contrast
 *   Dark-Fantasy Inline Vector SVG Emblem Atlas + Radial Cooldown Sweep
 *   (with an optional Settings toggle for 1-word labels; Sanctum Cleric stays
 *   strictly 0.0 enemy damage per DEC-007).
 * - OQ-V85-03 (Option A - Video 03:57-04:46): Condenses top-right HUD from 9
 *   cluttered buttons/pills down to 3 sleek icon pills ([Gear], [Skills],
 *   [Menu], plus [Mount] outdoors OOC only), auto-collapses the Quest chip,
 *   replaces the 9-row menu dropdown with a 2x3 Visual Hub featuring a 1-Tap
 *   Music Mute & Volume Slider bar at the top, and streamlines Settings from
 *   6 wrapping tabs down to 4 clean tabs.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_PATCH_V085_HUD_APPLIED__) return;
  root.__LFG_PATCH_V085_HUD_APPLIED__ = true;

  var hudState = {
    saveStore: null,
    world: null,
    camera: null,
    scene: null,
    pbrLib: null,
    selectedEmpFurnId: null,
    empThumbCache: {},
    empStage: null,
    questCollapsed: false,
    questZoneKey: '',
    questCollapseTimer: null,
    showSkillLabels: false,
    overheadPoolReady: false,
    allyPool: [],
    enemyPool: [],
    lastTextSyncMs: 0,
    lastHudPatchMs: 0,
    scratchVec: null
  };

  root.LFGPatchV085_HUD = {
    version: '0.8.5',
    state: hudState
  };

  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  /* ==========================================================================
   * 1. DARK-FANTASY INLINE VECTOR SVG EMBLEM ATLAS (OQ-V85-04 & HUD ICONS)
   * ========================================================================== */
  var SVG_OPEN = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var SVG_CLOSE = '</svg>';

  var SVG_ATLAS = {
    /* Role & Top-Bar Icons */
    ROLE_TANK: SVG_OPEN + '<path d="M12 2.5L4.5 5.5v6.2c0 5.1 3.2 8.9 7.5 10.3 4.3-1.4 7.5-5.2 7.5-10.3V5.5L12 2.5z" fill="currentColor" fill-opacity="0.18"/><path d="M12 6.5v11M8.2 10.5h7.6"/>' + SVG_CLOSE,
    ROLE_HEALER: SVG_OPEN + '<circle cx="12" cy="12" r="8.5" fill="currentColor" fill-opacity="0.16"/><path d="M12 6.2v11.6M6.2 12h11.6"/><circle cx="12" cy="12" r="2.2"/>' + SVG_CLOSE,
    ROLE_MAG: SVG_OPEN + '<polygon points="12,2.4 15.2,9 21.6,12 15.2,15 12,21.6 8.8,15 2.4,12 8.8,9" fill="currentColor" fill-opacity="0.18"/><circle cx="12" cy="12" r="2.4"/>' + SVG_CLOSE,
    ROLE_STAM: SVG_OPEN + '<path d="M4.5 19.5L18.8 5.2M14.2 4.5h5.3v5.3"/><path d="M19.5 19.5L5.2 5.2M9.8 4.5H4.5v5.3"/>' + SVG_CLOSE,

    UI_GEAR: SVG_OPEN + '<path d="M6.5 4.5h11l2 4.5-3 2v8.5h-9V11l-3-2 2-4.5z" fill="currentColor" fill-opacity="0.18"/><path d="M9.5 4.5a2.5 2.5 0 0 0 5 0M12 10.5v6"/>' + SVG_CLOSE,
    UI_SKILLS: SVG_OPEN + '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16.5H6.5A2.5 2.5 0 0 0 4 22V5.5z" fill="currentColor" fill-opacity="0.16"/><path d="M12.5 7.2l1.3 2.7 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4 1.3-2.7z"/>' + SVG_CLOSE,
    UI_MENU: SVG_OPEN + '<line x1="4" y1="6.5" x2="20" y2="6.5"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17.5" x2="20" y2="17.5"/>' + SVG_CLOSE,
    UI_MOUNT: SVG_OPEN + '<path d="M15.5 4.5l3.5 3-2.5 4.2-3.5 1.8v6h-2.5v-4.8L7.2 16v3.5H4.8v-5.2l3.8-3.8 3.2-1.2 3.7-4.8z" fill="currentColor" fill-opacity="0.18"/>' + SVG_CLOSE,
    UI_SOUND_ON: SVG_OPEN + '<polygon points="11 5 6 9 2.5 9 2.5 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.22"/><path d="M15.2 8.6a4.8 4.8 0 0 1 0 6.8M18.2 5.8a8.8 8.8 0 0 1 0 12.4"/>' + SVG_CLOSE,
    UI_SOUND_OFF: SVG_OPEN + '<polygon points="11 5 6 9 2.5 9 2.5 15 6 15 11 19 11 5" fill="currentColor" fill-opacity="0.15"/><line x1="21.5" y1="9" x2="15.5" y2="15"/><line x1="15.5" y1="9" x2="21.5" y2="15"/>' + SVG_CLOSE,
    UI_SHOP: SVG_OPEN + '<path d="M3.5 9.5L5.5 4h13l2 5.5c0 1.8-1.3 3-3 3s-2.8-1.1-3-2.6c-.2 1.5-1.4 2.6-2.5 2.6s-2.3-1.1-2.5-2.6c-.2 1.5-1.3 2.6-3 2.6s-3-1.2-3-3z" fill="currentColor" fill-opacity="0.18"/><path d="M5.5 12.5V20h13v-7.5"/>' + SVG_CLOSE,
    UI_ESTATE: SVG_OPEN + '<path d="M3 11.2L12 3.5l9 7.7V20h-6v-5.5H9V20H3v-8.8z" fill="currentColor" fill-opacity="0.18"/>' + SVG_CLOSE,
    UI_STUDIO: SVG_OPEN + '<path d="M12 3l8.5 4.8v8.4L12 21l-8.5-4.8V7.8L12 3z" fill="currentColor" fill-opacity="0.16"/><path d="M12 12l8.5-4.2M12 12v9M12 12L3.5 7.8"/>' + SVG_CLOSE,
    UI_COOP: SVG_OPEN + '<circle cx="8.5" cy="8" r="3.2"/><circle cx="16.2" cy="9" r="2.6"/><path d="M3 19c0-3 2.5-5.2 5.5-5.2S14 16 14 19"/><path d="M14.5 18.8c.3-2.1 1.9-3.7 4-3.7 1.5 0 2.6.8 3.2 2.2"/>' + SVG_CLOSE,
    UI_BESTIARY: SVG_OPEN + '<path d="M4.5 4.5h6.5a2.5 2.5 0 0 1 2.5 2.5v13a2 2 0 0 0-2-2H4.5v-13.5z" fill="currentColor" fill-opacity="0.16"/><path d="M19.5 4.5H13a2.5 2.5 0 0 0-2.5 2.5v13a2 2 0 0 1 2-2h7v-13.5z"/>' + SVG_CLOSE,
    UI_SETTINGS: SVG_OPEN + '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.8v2.4M12 18.8v2.4M4.9 4.9l1.7 1.7M17.4 17.4l1.7 1.7M2.8 12h2.4M18.8 12h2.4M4.9 19.1l1.7-1.7M17.4 6.6l1.7-1.7"/>' + SVG_CLOSE,
    UI_DUNGEON: SVG_OPEN + '<path d="M5 20.5V10a7 7 0 0 1 14 0v10.5H5z" fill="currentColor" fill-opacity="0.20"/><path d="M9 20.5v-6.5a3 3 0 0 1 6 0v6.5M3 20.5h18"/>' + SVG_CLOSE,
    UI_SWAP: SVG_OPEN + '<path d="M7 7h11l-3-3M17 17H6l3 3"/>' + SVG_CLOSE,

    /* Combat & Class/Weapon Skill Archetypes */
    SK_SHIELD_AEGIS: SVG_OPEN + '<path d="M12 2.5L4.5 5.5v6.2c0 5.1 3.2 8.9 7.5 10.3 4.3-1.4 7.5-5.2 7.5-10.3V5.5L12 2.5z" fill="currentColor" fill-opacity="0.25"/><circle cx="12" cy="11.2" r="2.8"/><path d="M12 5.2v2.4M12 14.8v2.8M7.2 11.2h2M14.8 11.2h2"/>' + SVG_CLOSE,
    SK_SUNDER_HAMMER: SVG_OPEN + '<path d="M6 5h12l1.5 3.5-1.5 2.5H6L4.5 8.5 6 5z" fill="currentColor" fill-opacity="0.28"/><path d="M12 11v10.5M8.5 21.5h7"/>' + SVG_CLOSE,
    SK_CHAIN_PULL: SVG_OPEN + '<rect x="3.5" y="9" width="6.8" height="6" rx="3"/><rect x="13.7" y="9" width="6.8" height="6" rx="3"/><line x1="8.2" y1="12" x2="15.8" y2="12"/><path d="M17.5 6l3 2.5M17.5 18l3-2.5"/>' + SVG_CLOSE,
    SK_WARHORN: SVG_OPEN + '<path d="M3.5 14.5c4.5 0 8.5-3 12.5-8.5l4.5 4.5c-5.5 4-8.5 8-8.5 10.5l-8.5-6.5z" fill="currentColor" fill-opacity="0.24"/><path d="M18.5 4.5a5 5 0 0 1 2.5 4.5"/>' + SVG_CLOSE,
    SK_FIRST_BELL: SVG_OPEN + '<path d="M6.5 15.5V10a5.5 5.5 0 0 1 11 0v5.5l2 2.2H4.5l2-2.2z" fill="currentColor" fill-opacity="0.28"/><circle cx="12" cy="19.8" r="1.6"/><path d="M12 2.4v2.1M5.2 4.8l1.5 1.5M18.8 4.8l-1.5 1.5"/>' + SVG_CLOSE,
    SK_HEAL_LEAF: SVG_OPEN + '<path d="M19.5 4.5C11.5 4.5 5.5 9.2 5.5 17.2c0 1.2.3 2 .3 2s.8.3 2 .3c8 0 11.7-6 11.7-15z" fill="currentColor" fill-opacity="0.25"/><path d="M5.5 19.5L14.8 10.2"/>' + SVG_CLOSE,
    SK_SANCTUARY_DOME: SVG_OPEN + '<path d="M3.5 18.5a8.5 8.5 0 0 1 17 0H3.5z" fill="currentColor" fill-opacity="0.24"/><path d="M12 4v4.5M9.8 6.2h4.4M2.5 18.5h19"/>' + SVG_CLOSE,
    SK_CHALICE_WAVE: SVG_OPEN + '<path d="M7 4.5h10l-1.5 6.5a3.8 3.8 0 0 1-7 0L7 4.5z" fill="currentColor" fill-opacity="0.25"/><path d="M12 14v5.5M8.5 19.5h7M4 8.5c1.5 0 2-1.5 2-1.5M20 8.5c-1.5 0-2-1.5-2-1.5"/>' + SVG_CLOSE,
    SK_FIRE_PYRE: SVG_OPEN + '<path d="M12 2.5c2.2 3.4 5.8 5.8 5.8 10.6a5.8 5.8 0 0 1-11.6 0c0-2.8 1.5-5.1 3.1-6.7.2 2.1 1.4 3.1 2.4 3.1.4-2.4.1-4.7.3-7z" fill="currentColor" fill-opacity="0.28"/>' + SVG_CLOSE,
    SK_STORM_BOLT: SVG_OPEN + '<polygon points="13.5 2.5 5.5 13.2 11.5 13.2 10.2 21.5 18.5 10.5 12.5 10.5 13.5 2.5" fill="currentColor" fill-opacity="0.28"/>' + SVG_CLOSE,
    SK_FROST_NOVA: SVG_OPEN + '<path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8"/><circle cx="12" cy="12" r="2.6" fill="currentColor" fill-opacity="0.3"/>' + SVG_CLOSE,
    SK_ARCANE_ORB: SVG_OPEN + '<circle cx="12" cy="12" r="5.2" fill="currentColor" fill-opacity="0.26"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(32 12 12)"/><ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(-32 12 12)"/>' + SVG_CLOSE,
    SK_TWIN_BLADES: SVG_OPEN + '<path d="M4 19.5L18.5 5M14.5 4.5h5v5"/><path d="M20 19.5L5.5 5M9.5 4.5h-5v5"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/>' + SVG_CLOSE,
    SK_VENOM_FANG: SVG_OPEN + '<path d="M7.5 4.5c2 3.5 2 8.5-.5 13.5 3.5-2.5 5-6.5 5-11.5 0 5 1.5 9 5 11.5-2.5-5-2.5-10-.5-13.5H7.5z" fill="currentColor" fill-opacity="0.26"/><circle cx="12" cy="19.8" r="1.4" fill="currentColor"/>' + SVG_CLOSE,
    SK_WINGED_SPEAR: SVG_OPEN + '<path d="M12 2.5l3.2 5.8L12 10.2 8.8 8.3 12 2.5z" fill="currentColor" fill-opacity="0.3"/><path d="M12 10.2v11.3M8.8 8.3L4.5 6.8l1.8 4.4 3.5-.5M15.2 8.3l4.3-1.5-1.8 4.4-3.5-.5"/>' + SVG_CLOSE,
    SK_DODGE_WIND: SVG_OPEN + '<path d="M3.5 9.5h12.5a2.5 2.5 0 1 0-2.5-2.5M3.5 13.5h15a2.5 2.5 0 1 1-2.5 2.5M5.5 17.5h8.5"/>' + SVG_CLOSE,
    SK_SWORD_ATK: SVG_OPEN + '<path d="M19.5 4.5l-11 11-3-3 11-11h3v3z" fill="currentColor" fill-opacity="0.28"/><path d="M4.2 19.8l3.3-3.3M5 13l6 6"/>' + SVG_CLOSE
  };

  function resolveSkillEmblemMeta(sk, classId, isUlt) {
    if (!sk) {
      return { svg: isUlt ? SVG_ATLAS.SK_FIRST_BELL : SVG_ATLAS.SK_ARCANE_ORB, accent: '#64748b' };
    }
    var txt = (String(sk.skillId || '') + ' ' + String(sk.displayName || '') + ' ' + String(sk.vfxElement || '') + ' ' + String(sk.desc || '')).toLowerCase();

    if (classId === 'sanctum_cleric' || txt.indexOf('heal') >= 0 || txt.indexOf('triage') >= 0 || txt.indexOf('mending') >= 0) {
      if (isUlt || txt.indexOf('sanctuary') >= 0 || txt.indexOf('dome') >= 0 || txt.indexOf('choir') >= 0) {
        return { svg: SVG_ATLAS.SK_SANCTUARY_DOME, accent: '#fde047' };
      }
      if (txt.indexOf('tree') >= 0 || txt.indexOf('petal') >= 0 || txt.indexOf('grove') >= 0 || txt.indexOf('seed') >= 0 || txt.indexOf('root') >= 0) {
        return { svg: SVG_ATLAS.SK_HEAL_LEAF, accent: '#4ade80' };
      }
      if (txt.indexOf('bell') >= 0 || txt.indexOf('aegis') >= 0 || txt.indexOf('ward') >= 0 || txt.indexOf('shield') >= 0) {
        return { svg: SVG_ATLAS.SK_FIRST_BELL, accent: '#fef08a' };
      }
      return { svg: SVG_ATLAS.SK_CHALICE_WAVE, accent: '#fde047' };
    }

    if (txt.indexOf('chain') >= 0 || txt.indexOf('grapple') >= 0 || txt.indexOf('pull') >= 0 || txt.indexOf('leash') >= 0) {
      return { svg: SVG_ATLAS.SK_CHAIN_PULL, accent: '#fb923c' };
    }
    if (txt.indexOf('bell') >= 0 && isUlt) {
      return { svg: SVG_ATLAS.SK_FIRST_BELL, accent: '#fde047' };
    }
    if (txt.indexOf('horn') >= 0 || txt.indexOf('roar') >= 0 || txt.indexOf('shout') >= 0 || txt.indexOf('taunt') >= 0 || txt.indexOf('oath') >= 0) {
      return { svg: SVG_ATLAS.SK_WARHORN, accent: '#f87171' };
    }
    if (txt.indexOf('sunder') >= 0 || txt.indexOf('slam') >= 0 || txt.indexOf('anvil') >= 0 || txt.indexOf('crush') >= 0 || txt.indexOf('quake') >= 0) {
      return { svg: SVG_ATLAS.SK_SUNDER_HAMMER, accent: '#fb923c' };
    }
    if (txt.indexOf('shield') >= 0 || txt.indexOf('bulwark') >= 0 || txt.indexOf('iron') >= 0 || txt.indexOf('bastion') >= 0 || txt.indexOf('guard') >= 0) {
      return { svg: SVG_ATLAS.SK_SHIELD_AEGIS, accent: '#f87171' };
    }
    if (txt.indexOf('fire') >= 0 || txt.indexOf('pyre') >= 0 || txt.indexOf('flame') >= 0 || txt.indexOf('cinder') >= 0 || txt.indexOf('meteor') >= 0) {
      return { svg: SVG_ATLAS.SK_FIRE_PYRE, accent: '#fb923c' };
    }
    if (txt.indexOf('storm') >= 0 || txt.indexOf('bolt') >= 0 || txt.indexOf('lightning') >= 0 || txt.indexOf('thunder') >= 0 || txt.indexOf('arc') >= 0) {
      return { svg: SVG_ATLAS.SK_STORM_BOLT, accent: '#38bdf8' };
    }
    if (txt.indexOf('frost') >= 0 || txt.indexOf('rime') >= 0 || txt.indexOf('ice') >= 0 || txt.indexOf('glacial') >= 0) {
      return { svg: SVG_ATLAS.SK_FROST_NOVA, accent: '#7dd3fc' };
    }
    if (txt.indexOf('venom') >= 0 || txt.indexOf('poison') >= 0 || txt.indexOf('bleed') >= 0 || txt.indexOf('fang') >= 0 || txt.indexOf('toxin') >= 0) {
      return { svg: SVG_ATLAS.SK_VENOM_FANG, accent: '#4ade80' };
    }
    if (txt.indexOf('spear') >= 0 || txt.indexOf('lance') >= 0 || txt.indexOf('pierce') >= 0 || txt.indexOf('vault') >= 0 || txt.indexOf('impale') >= 0) {
      return { svg: SVG_ATLAS.SK_WINGED_SPEAR, accent: '#86efac' };
    }
    if (txt.indexOf('shadow') >= 0 || txt.indexOf('dash') >= 0 || txt.indexOf('step') >= 0 || txt.indexOf('gale') >= 0) {
      return { svg: SVG_ATLAS.SK_DODGE_WIND, accent: '#a7f3d0' };
    }
    if (classId === 'shadow_skirmisher' || txt.indexOf('blade') >= 0 || txt.indexOf('saber') >= 0 || txt.indexOf('flurry') >= 0 || txt.indexOf('slash') >= 0) {
      return { svg: SVG_ATLAS.SK_TWIN_BLADES, accent: '#4ade80' };
    }
    if (classId === 'ironclad_vanguard') {
      return { svg: isUlt ? SVG_ATLAS.SK_FIRST_BELL : SVG_ATLAS.SK_SHIELD_AEGIS, accent: '#f87171' };
    }
    return { svg: isUlt ? SVG_ATLAS.SK_FIRST_BELL : SVG_ATLAS.SK_ARCANE_ORB, accent: '#60a5fa' };
  }

  /* ==========================================================================
   * 2. ZERO-"UNDEFINED" ENGINE ORIGIN & 2H AETHER SURGE GUARDS (00:40-01:00)
   * ========================================================================== */
  var FALLBACK_ORIGINS = {
    ironclad_vanguard: {
      archetypeTitle: 'First-Bell Bastion Knight',
      raceLabel: 'Ashenhold Highborn',
      backstory: 'Sworn to the Bell-Bronze Ramparts of Ashenhold, standing unyielding between the Pale Choir and the party.'
    },
    sanctum_cleric: {
      archetypeTitle: 'Lumen Choir Votary',
      raceLabel: 'Silverwood High-Elf',
      backstory: 'Channeling pure World-Tree resonance and First-Bell chimes -- sworn to mend allies while dealing zero harm.'
    },
    arcane_magus: {
      archetypeTitle: 'Glass-Spire Aether Savant',
      raceLabel: 'Qadiran Star-Scholar',
      backstory: 'Master of Dragon-Pyre embers, Storm-Caller fulguration, and Astral singularities across the Six Lands.'
    },
    shadow_skirmisher: {
      archetypeTitle: 'Rift-Cloak Outrider',
      raceLabel: 'Thalassan Corsair-Kin',
      backstory: 'Striking from twilight flanks with twin curved sabers and winged spears before vanishing in a gale.'
    }
  };

  var SIX_LANDS_SURGE_REGIONS = [
    'Ashenhold Basin',
    'Qadiran Glass Wastes',
    'Steppe & Salt Highlands',
    'Reed-Fen Lowlands',
    'Fjord & Sun-Pass',
    'Tidal Harbor Reach'
  ];

  var ROLE_SHORT_LABELS = {
    ironclad_vanguard: 'TANK',
    sanctum_cleric: 'HEALER',
    arcane_magus: 'MAG DPS',
    shadow_skirmisher: 'STAM DPS'
  };

  var ROLE_SVG_BY_CLASS = {
    ironclad_vanguard: SVG_ATLAS.ROLE_TANK,
    sanctum_cleric: SVG_ATLAS.ROLE_HEALER,
    arcane_magus: SVG_ATLAS.ROLE_MAG,
    shadow_skirmisher: SVG_ATLAS.ROLE_STAM
  };

  function patchEngineMetadataSchemas() {
    var Eng = root.LFGEngine;
    if (!Eng || Eng.__v085SchemasPatched) return;
    Eng.__v085SchemasPatched = true;

    /* 2A. Populate combatRole on CLASS_MAP so "( )" never renders empty */
    if (Eng.CLASS_MAP && typeof Eng.CLASS_MAP.forEach === 'function') {
      Eng.CLASS_MAP.forEach(function (cls, cid) {
        if (!cls) return;
        var niceRole = ROLE_SHORT_LABELS[cid] || String(cls.role || 'HERO').replace('_', ' ');
        if (!cls.combatRole || cls.combatRole === 'undefined') {
          cls.combatRole = niceRole;
        }
      });
    }

    /* 2B. Normalize resolveHeroOriginStory keys */
    var origResolveOrigin = Eng.resolveHeroOriginStory;
    Eng.resolveHeroOriginStory = function (classId, gender, heroName) {
      var raw = (typeof origResolveOrigin === 'function')
        ? (origResolveOrigin.call(Eng, classId, gender, heroName) || {})
        : {};
      var fb = FALLBACK_ORIGINS[classId] || FALLBACK_ORIGINS.ironclad_vanguard;
      var title = raw.archetypeTitle || raw.title || raw.originTitle || raw.classTitle || fb.archetypeTitle;
      var race = raw.raceLabel || raw.heritage || raw.lineage || raw.race || raw.ancestry || fb.raceLabel;
      var story = raw.backstory || raw.story || raw.lore || raw.chronicle || raw.description || fb.backstory;
      return Object.assign({}, raw, {
        archetypeTitle: String(title),
        title: String(title),
        raceLabel: String(race),
        race: String(race),
        backstory: String(story),
        story: String(story)
      });
    };

    /* 2C. Normalize getActiveAetherSurgeBounty keys */
    var origGetSurge = Eng.getActiveAetherSurgeBounty;
    Eng.getActiveAetherSurgeBounty = function (nowMs) {
      var ts = Number(nowMs) || Date.now();
      var raw = (typeof origGetSurge === 'function')
        ? (origGetSurge.call(Eng, ts) || {})
        : {};
      var twoHourMs = 2 * 60 * 60 * 1000;
      var slotIdx = Math.floor(ts / twoHourMs) % SIX_LANDS_SURGE_REGIONS.length;
      var calcMins = Math.max(1, Math.ceil((twoHourMs - (ts % twoHourMs)) / 60000));

      var regName = raw.regionName || raw.name || raw.label || '';
      if ((!regName || regName === 'undefined') && raw.regionId && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[raw.regionId]) {
        regName = Eng.WORLD_ATLAS_V070.regions[raw.regionId].name;
      }
      if (!regName || regName === 'undefined') {
        regName = SIX_LANDS_SURGE_REGIONS[slotIdx];
      }

      var mins = Number(raw.minutesRemaining !== undefined ? raw.minutesRemaining : (raw.minsLeft !== undefined ? raw.minsLeft : raw.remainingMinutes));
      if (!Number.isFinite(mins) || mins <= 0) mins = calcMins;

      return Object.assign({}, raw, {
        regionName: String(regName),
        minutesRemaining: Math.round(mins)
      });
    };

    /* 2D. Capture live SaveStore & CombatWorld instances cleanly */
    if (Eng.SaveStore && !Eng.SaveStore.__v085Wrapped) {
      var OrigSaveStore = Eng.SaveStore;
      var origSaveFn = OrigSaveStore.prototype && OrigSaveStore.prototype.save;
      if (origSaveFn) {
        OrigSaveStore.prototype.save = function () {
          hudState.saveStore = this;
          return origSaveFn.apply(this, arguments);
        };
      }
      var origGetCp = OrigSaveStore.prototype && OrigSaveStore.prototype.getClassProgress;
      if (origGetCp) {
        OrigSaveStore.prototype.getClassProgress = function () {
          hudState.saveStore = this;
          return origGetCp.apply(this, arguments);
        };
      }
      OrigSaveStore.__v085Wrapped = true;
    }

    if (Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v085HudHooked) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v085HudHooked = true;
      ['rebuildPartyFromProfile', 'getLocalHero', 'stepTick'].forEach(function (fnName) {
        var origFn = CWP[fnName];
        if (typeof origFn === 'function') {
          CWP[fnName] = function () {
            hudState.world = this;
            if (this.saveStore) hudState.saveStore = this.saveStore;
            return origFn.apply(this, arguments);
          };
        }
      });
    }
  }

  /* ==========================================================================
   * 3. CSS INJECTION FOR V0.8.5 MODERN MINIMALIST HUD & 2-PANE 3D EMPORIUM
   * ========================================================================== */
  function injectV085Styles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v085-hud-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v085-hud-styles';
    st.textContent = [
      /* 1. 3-Icon Minimalist Top-Right HUD (OQ-V85-03A) */
      '#undying-momentum-pill, #active-input-mode-pill, #dungeon-toggle-btn, #estate-open-btn, #emporium-open-btn {',
      '  display: none !important;',
      '}',
      '#top-right-utils {',
      '  top: 8px !important; right: 10px !important; gap: 6px !important; flex-wrap: nowrap !important;',
      '}',
      '.v085-top-icon-btn {',
      '  position: relative; display: inline-flex !important; align-items: center; justify-content: center; gap: 5px;',
      '  height: 36px; min-width: 38px; padding: 0 10px !important;',
      '  border-radius: 10px !important; background: rgba(14, 12, 28, 0.90) !important;',
      '  border: 1.5px solid rgba(212, 175, 55, 0.52) !important; color: #f8fafc !important;',
      '  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.45); transition: transform 0.12s ease, border-color 0.15s;',
      '}',
      '.v085-top-icon-btn:active { transform: scale(0.95); }',
      '.v085-top-icon-btn svg { width: 18px; height: 18px; color: #fde047; flex-shrink: 0; }',
      '.v085-top-icon-btn .v085-top-txt { font-size: 10.5px; font-weight: 800; letter-spacing: 0.2px; }',
      '@media (max-width: 780px) {',
      '  .v085-top-icon-btn { padding: 0 8px !important; min-width: 36px; height: 35px; }',
      '  .v085-top-icon-btn .v085-top-txt { display: none; }',
      '  #compass-ribbon { width: min(38vw, 310px) !important; font-size: 10px !important; height: 24px !important; }',
      '}',

      /* 2. Auto-Collapsing Quest Objective Chip */
      '#focused-quest-pill {',
      '  top: 36px !important; max-width: min(56vw, 440px); white-space: nowrap; overflow: hidden; text-overflow: ellipsis;',
      '  cursor: pointer; pointer-events: auto !important; transition: opacity 0.3s ease, max-width 0.28s ease, padding 0.25s ease;',
      '}',
      '#focused-quest-pill.v085-collapsed {',
      '  max-width: 175px; opacity: 0.76; font-size: 9.5px !important; padding: 1px 8px !important;',
      '}',

      /* 3. Pure SVG Skill Emblems & Radial Cooldown Sweep (OQ-V85-04) */
      '#right-vertical-skill-rail .skill-btn {',
      '  width: 54px; height: 54px; border-radius: 13px; overflow: visible;',
      '  background: radial-gradient(circle at 35% 28%, rgba(36, 32, 66, 0.95), rgba(14, 12, 26, 0.96));',
      '  box-shadow: 0 4px 12px rgba(0,0,0,0.55);',
      '}',
      '#right-vertical-skill-rail .skill-btn.ult {',
      '  width: 58px; height: 58px; border-width: 2px; border-color: #e879f9;',
      '  background: radial-gradient(circle at 35% 28%, rgba(76, 29, 149, 0.96), rgba(24, 10, 48, 0.98));',
      '}',
      '.v085-sk-svg { display: flex; align-items: center; justify-content: center; pointer-events: none; }',
      '.v085-sk-svg svg { width: 27px; height: 27px; filter: drop-shadow(0 1px 3px rgba(0,0,0,0.85)); }',
      '.skill-btn.ult .v085-sk-svg svg { width: 30px; height: 30px; }',
      '.skill-btn .sk-lbl { display: none; font-size: 8.5px; font-weight: 800; color: #e2e8f0; margin-top: 1px; max-width: 48px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }',
      'body.v085-show-skill-labels .skill-btn .sk-lbl { display: block; }',
      'body.v085-show-skill-labels .v085-sk-svg svg { width: 22px; height: 22px; }',
      '.skill-btn .sk-cd {',
      '  border-radius: 12px; font-weight: 900; font-size: 13px; text-shadow: 0 1px 4px #000;',
      '}',
      '#primary-action-btn, #defensive-btn, #bar-swap-btn {',
      '  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 1px;',
      '}',
      '.v085-act-svg svg { width: 21px; height: 21px; pointer-events: none; }',
      '#primary-action-btn .v085-act-svg svg { width: 24px; height: 24px; color: #fef08a; }',
      '#defensive-btn .v085-act-svg svg { width: 20px; height: 20px; color: #bae6fd; }',

      /* 4. 2x3 Visual Menu Hub with Top 1-Tap Quick-Audio Bar (#hud-menu-drawer) */
      '#hud-menu-drawer {',
      '  top: 48px !important; right: 10px !important; width: min(312px, 92vw) !important;',
      '  padding: 11px !important; gap: 8px !important; border-radius: 14px !important;',
      '  background: rgba(13, 11, 26, 0.97) !important; box-shadow: 0 12px 32px rgba(0,0,0,0.75);',
      '}',
      '.v085-audio-bar {',
      '  display: flex; flex-direction: column; gap: 5px; padding: 8px 9px;',
      '  background: rgba(24, 21, 46, 0.92); border: 1px solid rgba(250, 204, 21, 0.38); border-radius: 10px;',
      '}',
      '.v085-hub-grid {',
      '  display: grid; grid-template-columns: 1fr 1fr; gap: 6px;',
      '}',
      '.v085-hub-tile {',
      '  display: flex; align-items: center; gap: 7px; padding: 8px 9px;',
      '  background: rgba(26, 23, 49, 0.92); border: 1px solid rgba(212, 175, 55, 0.34);',
      '  border-radius: 10px; color: #f8fafc; font-size: 11px; font-weight: 800; cursor: pointer; text-align: left;',
      '}',
      '.v085-hub-tile:hover, .v085-hub-tile.highlight { border-color: #facc15; background: rgba(52, 38, 22, 0.85); }',
      '.v085-hub-tile svg { width: 18px; height: 18px; color: #fde047; flex-shrink: 0; }',

      /* 5. Start Menu Section Split & Turntable Spin Controls */
      '.v085-pg-section {',
      '  display: flex; flex-direction: column; gap: 6px; padding: 9px 10px;',
      '  background: rgba(18, 16, 36, 0.78); border: 1px solid rgba(212, 175, 55, 0.30); border-radius: 10px;',
      '}',
      '.v085-pg-sec-hdr {',
      '  font-size: 10px; font-weight: 900; letter-spacing: 0.09em; text-transform: uppercase; color: #fde047;',
      '  display: flex; align-items: center; justify-content: space-between;',
      '}',
      '.v085-spin-bar {',
      '  display: flex; align-items: center; gap: 8px; background: rgba(10, 9, 22, 0.86);',
      '  border: 1px solid rgba(250, 204, 21, 0.45); border-radius: 20px; padding: 4px 8px;',
      '}',
      '.v085-spin-btn {',
      '  background: rgba(38, 33, 68, 0.95); color: #fde047; border: 1px solid rgba(250, 204, 21, 0.5);',
      '  border-radius: 14px; padding: 5px 11px; font-size: 11px; font-weight: 900; cursor: pointer; min-height: 30px;',
      '}',

      /* 6. 2-Pane Visual Artisan Emporium & Live 3D Preview Stage (OQ-V85-02) */
      '#v085-emp-two-pane {',
      '  display: grid; grid-template-columns: 1.25fr 0.95fr; gap: 10px; align-items: start;',
      '}',
      '@media (max-width: 680px) {',
      '  #v085-emp-two-pane { grid-template-columns: 1fr; }',
      '}',
      '#v085-emp-tile-grid {',
      '  display: grid; grid-template-columns: repeat(auto-fill, minmax(126px, 1fr)); gap: 7px;',
      '  max-height: 48vh; overflow-y: auto; padding-right: 3px;',
      '}',
      '.v085-emp-tile {',
      '  display: flex; flex-direction: column; gap: 4px; padding: 6px; cursor: pointer;',
      '  background: rgba(21, 18, 40, 0.94); border: 1.5px solid rgba(148, 163, 184, 0.30); border-radius: 10px;',
      '  transition: border-color 0.14s, transform 0.12s;',
      '}',
      '.v085-emp-tile.selected { border-color: #facc15; box-shadow: 0 0 12px rgba(250, 204, 21, 0.32); }',
      '.v085-emp-thumb-wrap {',
      '  position: relative; width: 100%; height: 74px; border-radius: 7px; overflow: hidden;',
      '  background: radial-gradient(circle at 50% 38%, #27224a 0%, #100e20 100%);',
      '  display: flex; align-items: center; justify-content: center;',
      '}',
      '.v085-emp-thumb-wrap img { width: 100%; height: 100%; object-fit: contain; }',
      '#v085-emp-stage-card {',
      '  display: flex; flex-direction: column; gap: 7px; padding: 9px;',
      '  background: linear-gradient(165deg, rgba(24, 21, 46, 0.98), rgba(12, 10, 24, 0.98));',
      '  border: 1.5px solid rgba(250, 204, 21, 0.55); border-radius: 12px;',
      '}',
      '#v085-emp-canvas-wrap {',
      '  position: relative; width: 100%; height: 168px; border-radius: 9px; overflow: hidden;',
      '  background: radial-gradient(circle at 50% 35%, #2e2658 0%, #0d0b1a 78%);',
      '  border: 1px solid rgba(212, 175, 55, 0.32); touch-action: none; cursor: grab;',
      '}',
      '#v085-emp-3d-canvas { width: 100%; height: 100%; display: block; }',

      /* 7. Pooled GPU-Composited Overhead Plates (60 FPS translate3d) */
      '#v085-pooled-overhead-layer {',
      '  position: fixed; inset: 0; pointer-events: none; z-index: 4; overflow: hidden;',
      '}',
      '.v085-pool-pill {',
      '  position: absolute; left: 0; top: 0; will-change: transform;',
      '  display: none; white-space: nowrap;',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * 4. POOLED 60 FPS GPU-COMPOSITED OVERHEAD PLATES (FIX #6 - 02:50-03:06)
   * ========================================================================== */
  function setupPooledOverheadLayer() {
    if (hudState.overheadPoolReady || typeof document === 'undefined' || !document.body) return;
    var origAlly = document.getElementById('ally-overhead-layer');
    var origEnemy = document.getElementById('enemy-plates-layer');
    if (!origAlly || !origEnemy) return;

    /* Neutralize 60 Hz innerHTML string parsing & DOM reflow on legacy layers */
    [origAlly, origEnemy].forEach(function (el) {
      el.innerHTML = '';
      el.style.display = 'none';
      try {
        Object.defineProperty(el, 'innerHTML', {
          configurable: true,
          get: function () { return ''; },
          set: function () { /* No-op: handled by v085 GPU translate3d pool */ }
        });
      } catch (_) {}
    });

    var poolRoot = document.createElement('div');
    poolRoot.id = 'v085-pooled-overhead-layer';
    document.body.appendChild(poolRoot);

    /* Create 4 persistent Ally Triage pills (bound ONCE, zero per-frame listeners) */
    for (var a = 0; a < 4; a++) {
      (function () {
        var pill = document.createElement('div');
        pill.className = 'ally-oh-pill v085-pool-pill';
        pill.dataset.entityId = '';
        pill.addEventListener('click', function () {
          var w = hudState.world;
          var eid = pill.dataset.entityId;
          if (!w || !eid) return;
          w.selectedUnitId = eid;
          var lh = w.getLocalHero ? w.getLocalHero() : null;
          if (lh && lh.classId === 'sanctum_cleric' && typeof w.performPrimaryAction === 'function') {
            w.performPrimaryAction(lh, false);
          }
        });
        poolRoot.appendChild(pill);
        hudState.allyPool.push({ el: pill, lastText: '', lastCrit: false, visible: false });
      })();
    }

    /* Create 12 persistent Enemy Overhead HP plates */
    for (var e = 0; e < 12; e++) {
      var ep = document.createElement('div');
      ep.className = 'enemy-oh-plate v085-pool-pill';
      poolRoot.appendChild(ep);
      hudState.enemyPool.push({ el: ep, lastText: '', visible: false });
    }

    hudState.overheadPoolReady = true;
  }

  function projectWorldToScreenFast(wx, wy, wz) {
    var cam = hudState.camera;
    var T = root.THREE;
    if (!cam || !T) return null;
    if (!hudState.scratchVec) hudState.scratchVec = new T.Vector3();
    var v = hudState.scratchVec.set(wx, wy, wz).project(cam);
    if (v.z > 1.0 || v.z < -1.0) return null;
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight
    };
  }

  function updatePooledOverheadPlates(nowMs) {
    if (!hudState.overheadPoolReady) setupPooledOverheadLayer();
    if (!hudState.overheadPoolReady) return;

    var w = hudState.world;
    if (!w || w.pausedByStartMenu || !hudState.camera) {
      for (var i = 0; i < hudState.allyPool.length; i++) {
        if (hudState.allyPool[i].visible) {
          hudState.allyPool[i].el.style.display = 'none';
          hudState.allyPool[i].visible = false;
        }
      }
      for (var j = 0; j < hudState.enemyPool.length; j++) {
        if (hudState.enemyPool[j].visible) {
          hudState.enemyPool[j].el.style.display = 'none';
          hudState.enemyPool[j].visible = false;
        }
      }
      return;
    }

    var allowTextRefresh = (nowMs - hudState.lastTextSyncMs) >= 95;
    if (allowTextRefresh) hudState.lastTextSyncMs = nowMs;

    var localHero = w.getLocalHero ? w.getLocalHero() : null;
    var isCleric = !!(localHero && localHero.classId === 'sanctum_cleric');

    /* 1. Update Pooled Ally Pills (Hide >=90% HP clutter unless Cleric or Selected!) */
    var aUsed = 0;
    var party = Array.isArray(w.party) ? w.party : [];
    for (var pIdx = 0; pIdx < party.length && aUsed < hudState.allyPool.length; pIdx++) {
      var m = party[pIdx];
      if (!m || m.isLocal || m.hp <= 0) continue;
      var pct = Math.round((m.hp / Math.max(1, m.maxHp)) * 100);
      var isSelected = (w.selectedUnitId === m.id);
      if (pct > 90 && !isCleric && !isSelected) continue;

      var rx = m._renderX !== undefined ? m._renderX : m.x;
      var rz = m._renderZ !== undefined ? m._renderZ : m.z;
      var sc = projectWorldToScreenFast(rx, 2.15, rz);
      if (!sc || sc.x < -60 || sc.x > window.innerWidth + 60 || sc.y < -40 || sc.y > window.innerHeight + 40) continue;

      var slot = hudState.allyPool[aUsed++];
      if (!slot.visible) {
        slot.el.style.display = 'block';
        slot.visible = true;
      }
      slot.el.dataset.entityId = m.id;
      slot.el.style.transform = 'translate3d(' + sc.x.toFixed(1) + 'px,' + sc.y.toFixed(1) + 'px,0) translate(-50%,-100%)';

      var crit = pct <= 35;
      if (crit !== slot.lastCrit) {
        slot.el.classList.toggle('crit', crit);
        slot.lastCrit = crit;
      }
      if (allowTextRefresh || !slot.lastText) {
        var txt = (crit ? '[RESCUE!] ' : '') + (m.name || 'Ally') + ' ' + pct + '%';
        if (txt !== slot.lastText) {
          slot.el.textContent = txt;
          slot.lastText = txt;
        }
      }
    }
    for (var ah = aUsed; ah < hudState.allyPool.length; ah++) {
      if (hudState.allyPool[ah].visible) {
        hudState.allyPool[ah].el.style.display = 'none';
        hudState.allyPool[ah].visible = false;
      }
    }

    /* 2. Update Pooled Enemy Plates */
    var hpMode = (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.settings && hudState.saveStore.profile.settings.enemyHpDisplay) || 'BAR';
    var eUsed = 0;
    var enemies = Array.isArray(w.enemies) ? w.enemies : [];
    for (var eIdx = 0; eIdx < enemies.length && eUsed < hudState.enemyPool.length; eIdx++) {
      var en = enemies[eIdx];
      if (!en || en.hp <= 0 || en.isBoss) continue;
      var ex = en._renderX !== undefined ? en._renderX : en.x;
      var ez = en._renderZ !== undefined ? en._renderZ : en.z;
      var escPos = projectWorldToScreenFast(ex, 1.95 * (en.scale || 1), ez);
      if (!escPos || escPos.x < -80 || escPos.x > window.innerWidth + 80 || escPos.y < -40 || escPos.y > window.innerHeight + 40) continue;

      var eSlot = hudState.enemyPool[eUsed++];
      if (!eSlot.visible) {
        eSlot.el.style.display = 'block';
        eSlot.visible = true;
      }
      eSlot.el.style.transform = 'translate3d(' + escPos.x.toFixed(1) + 'px,' + escPos.y.toFixed(1) + 'px,0) translate(-50%,-100%)';

      if (allowTextRefresh || !eSlot.lastText) {
        var epct = Math.max(0, Math.round((en.hp / Math.max(1, en.maxHp)) * 100));
        var etxt = (en.name || 'Foe') + ' ' + (hpMode === 'BAR' ? (epct + '%') : (Math.round(en.hp) + ' HP'));
        if (etxt !== eSlot.lastText) {
          eSlot.el.textContent = etxt;
          eSlot.lastText = etxt;
        }
      }
    }
    for (var eh = eUsed; eh < hudState.enemyPool.length; eh++) {
      if (hudState.enemyPool[eh].visible) {
        hudState.enemyPool[eh].el.style.display = 'none';
        hudState.enemyPool[eh].visible = false;
      }
    }
  }

  /* ==========================================================================
   * 5. START MENU UPGRADE: ROLE EMBLEMS, SPIN BUTTONS & PLAY vs SHOP SPLIT
   * ========================================================================== */
  function upgradeStartMenuDom() {
    var pg = document.getElementById('pregame-start-screen');
    if (!pg) return;

    /* 5A. Update Badge Pill to reflect High-Craft Sculpted PBR Heroes (OQ-V85-01A) */
    var glbPill = document.getElementById('pg-glb-status-pill');
    if (glbPill && glbPill.textContent.indexOf('Sculpted') === -1) {
      glbPill.textContent = '3D Sculpted PBR';
    }

    /* 5B. Add [Spin Left] / [Spin Right] controls to #pg-turntable-drag */
    var ttDrag = document.getElementById('pg-turntable-drag');
    if (ttDrag && !ttDrag.__v085SpinUpgraded) {
      ttDrag.__v085SpinUpgraded = true;
      ttDrag.innerHTML =
        '<div class="v085-spin-bar">' +
          '<button type="button" id="v085-spin-left-btn" class="v085-spin-btn" aria-label="Spin Hero Left">&lt; Spin</button>' +
          '<span style="font-size:10.5px;color:#fde68a;font-weight:800;padding:0 4px;">Drag or Tap to Spin 3D Hero</span>' +
          '<button type="button" id="v085-spin-right-btn" class="v085-spin-btn" aria-label="Spin Hero Right">Spin &gt;</button>' +
        '</div>';

      var spinHeroBy = function (delta) {
        if (root.LFGPatchV085_3D && typeof root.LFGPatchV085_3D.nudgeTurntableSpin === 'function') {
          root.LFGPatchV085_3D.nudgeTurntableSpin(delta);
        }
        var w = hudState.world;
        var h = w && w.getLocalHero ? w.getLocalHero() : null;
        if (h) {
          h.yaw = (h.yaw || 0) + delta;
          h.prevYaw = h.yaw;
        }
      };

      document.getElementById('v085-spin-left-btn').addEventListener('click', function (e) {
        e.stopPropagation();
        spinHeroBy(-0.68);
      });
      document.getElementById('v085-spin-right-btn').addEventListener('click', function (e) {
        e.stopPropagation();
        spinHeroBy(0.68);
      });
    }

    /* 5C. Split Right Column clearly into PLAY & CO-OP vs HOUSING SHOP & SETTINGS (01:28-01:51) */
    var cols = pg.querySelectorAll('.pg-col');
    var rightCol = cols && cols.length > 1 ? cols[1] : null;
    if (rightCol && !rightCol.__v085SplitDone) {
      var dngBtn = document.getElementById('pg-direct-dungeon-btn');
      var empBtn = document.getElementById('pg-open-emporium-btn');
      var setBtn = document.getElementById('pg-open-settings-btn');
      var fsBtn = document.getElementById('pg-fullscreen-btn');
      var hostBtn = document.getElementById('pg-host-room-btn');
      var joinInp = document.getElementById('pg-join-code');
      var joinBtn = document.getElementById('pg-join-room-btn');
      var coopSt = document.getElementById('pg-coop-status');
      var surgeCard = document.getElementById('pg-surge-card');

      if (dngBtn && empBtn && setBtn && hostBtn) {
        rightCol.__v085SplitDone = true;

        /* Upgrade button visual clarity: Dungeon = Action Primary; Emporium = Distinct Storefront Card */
        dngBtn.className = 'btn primary';
        dngBtn.style.cssText = 'width:100%;display:flex;align-items:center;gap:8px;padding:8px 10px;text-align:left;';
        dngBtn.innerHTML =
          '<span style="color:#fde047;display:flex;">' + SVG_ATLAS.UI_DUNGEON + '</span>' +
          '<span style="display:flex;flex-direction:column;line-height:1.2;">' +
            '<strong style="font-size:12px;color:#fffbeb;">Enter Sunken Reliquary</strong>' +
            '<span style="font-size:9.5px;color:#fde68a;font-weight:600;">4-Hero Action Dungeon Instance</span>' +
          '</span>';

        empBtn.className = 'btn';
        empBtn.style.cssText = 'width:100%;display:flex;align-items:center;gap:8px;padding:8px 10px;text-align:left;background:linear-gradient(135deg,rgba(20,83,45,0.55),rgba(30,27,75,0.88));border-color:#4ade80;';
        empBtn.innerHTML =
          '<span style="color:#86efac;display:flex;">' + SVG_ATLAS.UI_SHOP + '</span>' +
          '<span style="display:flex;flex-direction:column;line-height:1.2;">' +
            '<strong style="font-size:12px;color:#ecfdf5;">Artisan Emporium (3D Shop)</strong>' +
            '<span style="font-size:9.5px;color:#a7f3d0;font-weight:600;">Preview &amp; Collect Cosmetic Estate Decor</span>' +
          '</span>';

        var playSec = document.createElement('div');
        playSec.className = 'v085-pg-section';
        var playHdr = document.createElement('div');
        playHdr.className = 'v085-pg-sec-hdr';
        playHdr.innerHTML = '<span>Play &amp; 4-Hero Co-Op</span><span style="color:#86efac;font-size:9px;">INSTANT JUMP</span>';
        var coopRow = document.createElement('div');
        coopRow.style.cssText = 'display:flex;gap:5px;';
        coopRow.appendChild(hostBtn);
        if (joinInp) coopRow.appendChild(joinInp);
        if (joinBtn) coopRow.appendChild(joinBtn);
        playSec.appendChild(playHdr);
        playSec.appendChild(dngBtn);
        playSec.appendChild(coopRow);
        if (coopSt) playSec.appendChild(coopSt);

        var shopSec = document.createElement('div');
        shopSec.className = 'v085-pg-section';
        shopSec.style.borderColor = 'rgba(74, 222, 128, 0.35)';
        var shopHdr = document.createElement('div');
        shopHdr.className = 'v085-pg-sec-hdr';
        shopHdr.innerHTML = '<span style="color:#86efac;">Housing Store &amp; Settings</span><span style="color:#cbd5e1;font-size:9px;">ZERO P2W</span>';
        var utilRow = document.createElement('div');
        utilRow.style.cssText = 'display:flex;gap:5px;';
        utilRow.appendChild(setBtn);
        if (fsBtn) utilRow.appendChild(fsBtn);
        shopSec.appendChild(shopHdr);
        shopSec.appendChild(empBtn);
        shopSec.appendChild(utilRow);

        var footerCredit = document.createElement('div');
        footerCredit.style.cssText = 'margin-top:auto;padding-top:6px;border-top:1px solid rgba(212,175,55,0.28);text-align:center;font-size:10px;color:#fde68a;font-weight:800;';
        footerCredit.textContent = 'LOOKING FOR GROUP -- Developed by Anyting Possible';

        rightCol.innerHTML = '';
        if (surgeCard) rightCol.appendChild(surgeCard);
        rightCol.appendChild(playSec);
        rightCol.appendChild(shopSec);
        rightCol.appendChild(footerCredit);
      }
    }

    /* 5D. Upgrade Hero List buttons with Role SVG Emblems & Clean Role/Lv Badges */
    polishHeroListButtons();
  }

  function polishHeroListButtons() {
    var heroBox = document.getElementById('pg-hero-list');
    if (!heroBox) return;
    var btns = heroBox.querySelectorAll('[data-pickclass]');
    for (var i = 0; i < btns.length; i++) {
      var b = btns[i];
      if (b.__v085Polished) continue;
      b.__v085Polished = true;
      var cid = b.dataset.pickclass || 'ironclad_vanguard';
      var Eng = root.LFGEngine;
      var cls = Eng && Eng.CLASS_MAP ? Eng.CLASS_MAP.get(cid) : null;
      var cp = (hudState.saveStore && hudState.saveStore.getClassProgress) ? hudState.saveStore.getClassProgress(cid) : { level: 1 };
      var roleLbl = ROLE_SHORT_LABELS[cid] || (cls && cls.combatRole) || 'HERO';
      var roleSvg = ROLE_SVG_BY_CLASS[cid] || SVG_ATLAS.ROLE_TANK;
      var roleColor = cid === 'ironclad_vanguard' ? '#f87171' : (cid === 'sanctum_cleric' ? '#fde047' : (cid === 'arcane_magus' ? '#60a5fa' : '#4ade80'));

      b.style.alignItems = 'center';
      b.style.padding = '7px 9px';
      b.innerHTML =
        '<span style="display:inline-flex;align-items:center;gap:7px;">' +
          '<span style="display:inline-flex;width:18px;height:18px;color:' + roleColor + ';">' + roleSvg + '</span>' +
          '<strong style="font-size:11.5px;color:#f8fafc;">' + esc(cls ? cls.displayName : cid) + '</strong>' +
        '</span>' +
        '<span class="pill" style="font-size:9.5px;padding:2px 7px;color:' + roleColor + ';border-color:' + roleColor + '66;">' +
          esc(roleLbl) + ' &bull; Lv.' + (cp.level || 1) +
        '</span>';
    }

    /* Guarantee Origin & Surge text never show literal "undefined" if early boot ran first */
    var oTitle = document.getElementById('pg-origin-title');
    var oStory = document.getElementById('pg-origin-story');
    if (oTitle && (oTitle.textContent.indexOf('undefined') >= 0 || !oStory.textContent)) {
      var actCid = (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.activeClassId) || 'ironclad_vanguard';
      var fb = FALLBACK_ORIGINS[actCid] || FALLBACK_ORIGINS.ironclad_vanguard;
      oTitle.textContent = fb.archetypeTitle + ' (' + fb.raceLabel + ')';
      if (oStory) oStory.textContent = fb.backstory;
    }
    var sCard = document.getElementById('pg-surge-card');
    if (sCard && sCard.textContent.indexOf('undefined') >= 0 && root.LFGEngine && root.LFGEngine.getActiveAetherSurgeBounty) {
      var sg = root.LFGEngine.getActiveAetherSurgeBounty(Date.now());
      sCard.innerHTML =
        '<div style="font-size:10.5px;color:#e9d5ff;font-weight:800;">Active 2h Aether Surge: ' + esc(sg.regionName) + '</div>' +
        '<div style="font-size:10px;color:#cbd5e1;">+25% XP &amp; +1 First-Bell Amber on Clear (' + sg.minutesRemaining + 'm left)</div>';
    }
  }

  /* ==========================================================================
   * 6. 3-ICON TOP HUD, 2x3 QUICK-AUDIO MENU HUB & 4-TAB SETTINGS (OQ-V85-03A)
   * ========================================================================== */
  function upgradeTopHudAndMenuHub() {
    /* 6A. Top-Right 3 Sleek Icon Pills (+ Outdoor Mount Button) */
    var gearBtn = document.getElementById('armory-open-btn');
    var skBtn = document.getElementById('skills-open-btn');
    var menuBtn = document.getElementById('menu-toggle-btn');
    var mntBtn = document.getElementById('mount-whistle-btn');

    if (gearBtn && !gearBtn.__v085Styled) {
      gearBtn.__v085Styled = true;
      gearBtn.classList.add('v085-top-icon-btn');
      gearBtn.title = 'Relic Armory, Set-Forge & House Vault';
      gearBtn.innerHTML = SVG_ATLAS.UI_GEAR + '<span class="v085-top-txt">Gear</span><span id="gear-alert-badge" style="color:#4ade80;font-size:10px;font-weight:900;"></span>';
    }
    if (skBtn && !skBtn.__v085Styled) {
      skBtn.__v085Styled = true;
      skBtn.classList.add('v085-top-icon-btn');
      skBtn.title = 'Ability Tome, Morphs & Astral Crucible';
      skBtn.innerHTML = SVG_ATLAS.UI_SKILLS + '<span class="v085-top-txt">Skills</span><span id="skills-alert-badge" style="color:#fde047;font-size:10px;font-weight:900;"></span>';
    }
    if (menuBtn && !menuBtn.__v085Styled) {
      menuBtn.__v085Styled = true;
      menuBtn.classList.add('v085-top-icon-btn');
      menuBtn.title = 'Command Hub, Quick Audio Mute, Shop & Map';
      menuBtn.innerHTML = SVG_ATLAS.UI_MENU + '<span class="v085-top-txt">Menu</span>';
    }
    if (mntBtn && !mntBtn.__v085Styled) {
      mntBtn.__v085Styled = true;
      mntBtn.classList.add('v085-top-icon-btn');
      mntBtn.innerHTML = SVG_ATLAS.UI_MOUNT + '<span class="v085-top-txt">Mount</span>';
    }

    /* 6B. Auto-Collapsing Quest Objective Chip (Tap Compass or Quest Pill to Expand) */
    var compassEl = document.getElementById('compass-ribbon');
    var questEl = document.getElementById('focused-quest-pill');
    if (questEl && !questEl.__v085CollapseBound) {
      questEl.__v085CollapseBound = true;
      var toggleQuestExpand = function () {
        hudState.questCollapsed = !hudState.questCollapsed;
        questEl.classList.toggle('v085-collapsed', hudState.questCollapsed);
      };
      questEl.addEventListener('click', toggleQuestExpand);
      if (compassEl) {
        compassEl.style.cursor = 'pointer';
        compassEl.classList.add('interactive');
        compassEl.addEventListener('click', toggleQuestExpand);
      }
    }

    /* 6C. Upgrade #hud-menu-drawer into 2x3 Visual Hub + 1-Tap Quick-Audio Bar */
    var drawer = document.getElementById('hud-menu-drawer');
    if (drawer && !drawer.__v085HubBuilt) {
      var btnStudio = document.getElementById('furn-edit-toggle-btn');
      var btnEmp = document.getElementById('drawer-emporium-btn');
      var btnEst = document.getElementById('drawer-estates-btn');
      var btnCoop = document.getElementById('lobby-open-btn');
      var btnSpar = document.getElementById('spar-duel-btn');
      var btnBest = document.getElementById('bestiary-open-btn');
      var btnSet = document.getElementById('settings-open-btn');
      var btnUnstick = document.getElementById('unstick-hero-btn');
      var btnTitle = document.getElementById('return-title-btn');

      if (btnStudio && btnEmp && btnEst && btnCoop && btnSet) {
        drawer.__v085HubBuilt = true;

        /* Keep original buttons neatly styled inside our 2x3 Grid so 100% of listeners stay intact */
        var styleAsTile = function (btn, svg, label, highlight) {
          if (!btn) return;
          btn.className = 'v085-hub-tile' + (highlight ? ' highlight' : '');
          btn.innerHTML = svg + '<span>' + esc(label) + '</span>';
        };
        styleAsTile(btnEmp, SVG_ATLAS.UI_SHOP, 'Artisan Shop', true);
        styleAsTile(btnEst, SVG_ATLAS.UI_ESTATE, '3D Estates', false);
        styleAsTile(btnStudio, SVG_ATLAS.UI_STUDIO, 'Decor Studio', false);
        styleAsTile(btnCoop, SVG_ATLAS.UI_COOP, 'Co-Op & Chat', false);
        styleAsTile(btnBest, SVG_ATLAS.UI_BESTIARY, 'Bestiary', false);
        styleAsTile(btnSet, SVG_ATLAS.UI_SETTINGS, 'Settings & Map', false);

        /* 1. Header */
        var hdr = document.createElement('div');
        hdr.style.cssText = 'display:flex;justify-content:space-between;align-items:center;';
        hdr.innerHTML =
          '<strong style="color:#fde047;font-size:12px;letter-spacing:0.4px;">SIX LANDS COMMAND HUB</strong>' +
          '<button type="button" id="v085-hub-close-btn" class="btn" style="padding:2px 8px;font-size:10px;">Close</button>';

        /* 2. Top 1-Tap Quick-Audio Bar (Video 04:30-04:46 Fix) */
        var audioBar = document.createElement('div');
        audioBar.className = 'v085-audio-bar';
        audioBar.innerHTML =
          '<div style="display:flex;align-items:center;gap:7px;">' +
            '<button type="button" id="v085-quick-mute-btn" class="btn primary" style="display:inline-flex;align-items:center;gap:5px;padding:4px 9px;min-width:84px;justify-content:center;"></button>' +
            '<input type="range" id="v085-quick-vol-slider" min="0" max="100" step="1" style="flex:1;accent-color:#facc15;cursor:pointer;" />' +
            '<span id="v085-quick-vol-pct" style="font-size:10.5px;font-weight:800;color:#fde047;min-width:34px;text-align:right;">75%</span>' +
          '</div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
            '<span id="v085-quick-track-lbl" style="font-size:9.5px;color:#86efac;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1;">Six Lands Soundtrack</span>' +
            '<button type="button" id="v085-quick-next-track-btn" class="btn" style="padding:1px 7px;font-size:9.5px;">Next Track</button>' +
          '</div>';

        /* 3. Context Zone Travel Button (Exit Dungeon <-> Enter Reliquary) */
        var zoneTravelBtn = document.createElement('button');
        zoneTravelBtn.type = 'button';
        zoneTravelBtn.id = 'v085-hub-zone-btn';
        zoneTravelBtn.className = 'btn primary';
        zoneTravelBtn.style.cssText = 'width:100%;display:flex;align-items:center;justify-content:center;gap:7px;padding:8px 10px;font-size:11.5px;';

        /* 4. 2x3 Tile Grid */
        var grid = document.createElement('div');
        grid.className = 'v085-hub-grid';
        [btnEmp, btnEst, btnStudio, btnCoop, btnBest, btnSet].forEach(function (b) {
          if (b) grid.appendChild(b);
        });

        /* 5. Compact Utility Footer Row */
        var utilRow = document.createElement('div');
        utilRow.style.cssText = 'display:flex;gap:5px;flex-wrap:wrap;padding-top:4px;border-top:1px solid rgba(212,175,55,0.22);';
        if (btnSpar) {
          btnSpar.className = 'btn';
          btnSpar.style.cssText = 'flex:1;padding:5px 6px;font-size:10px;';
          btnSpar.textContent = '1v1 Spar';
          utilRow.appendChild(btnSpar);
        }
        if (btnUnstick) {
          btnUnstick.className = 'btn';
          btnUnstick.style.cssText = 'padding:5px 7px;font-size:10px;';
          btnUnstick.textContent = 'Unstick';
          utilRow.appendChild(btnUnstick);
        }
        if (btnTitle) {
          btnTitle.className = 'btn';
          btnTitle.style.cssText = 'flex:1;padding:5px 6px;font-size:10px;';
          btnTitle.textContent = 'Hero Select';
          utilRow.appendChild(btnTitle);
        }

        drawer.innerHTML = '';
        drawer.appendChild(hdr);
        drawer.appendChild(audioBar);
        drawer.appendChild(zoneTravelBtn);
        drawer.appendChild(grid);
        drawer.appendChild(utilRow);

        document.getElementById('v085-hub-close-btn').addEventListener('click', function () {
          drawer.classList.remove('open');
        });
        zoneTravelBtn.addEventListener('click', function () {
          drawer.classList.remove('open');
          var origDngToggle = document.getElementById('dungeon-toggle-btn');
          if (origDngToggle) origDngToggle.click();
        });

        wireQuickAudioBar();
      }
    }

    /* 6D. Streamline Settings from 6 Wrapping Tabs down to 4 Clean Tabs */
    streamlineSettingsModalTabs();
  }

  function wireQuickAudioBar() {
    var muteBtn = document.getElementById('v085-quick-mute-btn');
    var volSlider = document.getElementById('v085-quick-vol-slider');
    var volPct = document.getElementById('v085-quick-vol-pct');
    var trackLbl = document.getElementById('v085-quick-track-lbl');
    var nextBtn = document.getElementById('v085-quick-next-track-btn');
    if (!muteBtn || !volSlider) return;

    var syncQuickAudioUi = function () {
      var aud = root.LFGAudio;
      var st = (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.settings) || {};
      var isMuted = aud ? !!aud.muted : !!st.muted;
      var vol = aud ? Number(aud.volume) : (st.musicVolume !== undefined ? Number(st.musicVolume) : 0.75);
      var pct = Math.round(Math.max(0, Math.min(1, vol)) * 100);

      volSlider.value = String(pct);
      volPct.textContent = isMuted ? 'OFF' : (pct + '%');
      muteBtn.className = isMuted ? 'btn' : 'btn primary';
      muteBtn.style.borderColor = isMuted ? '#ef4444' : '#fde047';
      muteBtn.innerHTML =
        '<span style="display:inline-flex;width:16px;height:16px;">' + (isMuted ? SVG_ATLAS.UI_SOUND_OFF : SVG_ATLAS.UI_SOUND_ON) + '</span>' +
        '<span>' + (isMuted ? 'Unmute' : 'Sound') + '</span>';

      if (aud && trackLbl) {
        var cat = root.LFG_AUDIO_CATALOG || {};
        var meta = aud.currentTrackId ? cat[aud.currentTrackId] : null;
        trackLbl.textContent = isMuted
          ? 'All Music & SFX Muted (1-Tap to Unmute)'
          : (meta ? meta.label : 'Six Lands Dynamic Soundtrack');
      }
    };

    muteBtn.addEventListener('click', function () {
      var aud = root.LFGAudio;
      var nextMuted = true;
      if (aud && typeof aud.toggleMute === 'function') {
        nextMuted = aud.toggleMute();
      } else if (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.settings) {
        nextMuted = !hudState.saveStore.profile.settings.muted;
      }
      if (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.settings) {
        hudState.saveStore.profile.settings.muted = nextMuted;
        hudState.saveStore.save();
      }
      syncQuickAudioUi();
    });

    volSlider.addEventListener('input', function (e) {
      var v = Math.max(0, Math.min(1, Number(e.target.value) / 100));
      if (root.LFGAudio && typeof root.LFGAudio.setVolume === 'function') {
        root.LFGAudio.setVolume(v);
      }
      if (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.settings) {
        hudState.saveStore.profile.settings.musicVolume = v;
        hudState.saveStore.profile.settings.masterVolume = Math.max(0.1, v);
        if (v > 0) hudState.saveStore.profile.settings.muted = false;
        hudState.saveStore.save();
      }
      syncQuickAudioUi();
    });

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        if (root.LFGAudio && typeof root.LFGAudio.cycleJukeboxTrack === 'function') {
          root.LFGAudio.cycleJukeboxTrack();
          syncQuickAudioUi();
        }
      });
    }

    if (root.LFGAudio && typeof root.LFGAudio.onChange === 'function') {
      root.LFGAudio.onChange(syncQuickAudioUi);
    }
    syncQuickAudioUi();
  }

  function streamlineSettingsModalTabs() {
    var modal = document.getElementById('settings-modal');
    if (!modal || modal.__v085TabsStreamlined) return;
    modal.__v085TabsStreamlined = true;

    var tabMap = modal.querySelector('[data-settab="set-pane-map"]');
    var tabCtrl = modal.querySelector('[data-settab="set-pane-controls"]');
    var tabAv = modal.querySelector('[data-settab="set-pane-av"]');
    var tabCloud = modal.querySelector('[data-settab="set-pane-cloud"]');
    var tabFb = modal.querySelector('[data-settab="set-pane-feedback"]');
    var tabCred = modal.querySelector('[data-settab="set-pane-credits"]');

    if (tabMap) tabMap.textContent = 'World Map';
    if (tabCtrl) tabCtrl.textContent = 'Controls';
    if (tabAv) tabAv.textContent = 'Audio & HUD';
    if (tabCloud) tabCloud.textContent = 'Cloud & Info';
    if (tabFb) tabFb.style.display = 'none';
    if (tabCred) tabCred.style.display = 'none';

    /* When "Cloud & Info" (set-pane-cloud) is clicked, display Cloud + Feedback + Credits stacked cleanly */
    modal.querySelectorAll('[data-settab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var isCloudInfo = (btn.dataset.settab === 'set-pane-cloud');
        var fbPane = document.getElementById('set-pane-feedback');
        var crPane = document.getElementById('set-pane-credits');
        if (fbPane) fbPane.style.display = isCloudInfo ? 'flex' : 'none';
        if (crPane) crPane.style.display = isCloudInfo ? 'flex' : 'none';
      });
    });

    /* Add OQ-V85-04 optional toggle for Skill Button Text Labels inside Audio & HUD tab */
    var avPane = document.getElementById('set-pane-av');
    if (avPane && !document.getElementById('v085-skill-lbl-toggle-btn')) {
      var savedShow = !!(hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.settings && hudState.saveStore.profile.settings.showSkillButtonLabels);
      hudState.showSkillLabels = savedShow;
      document.body.classList.toggle('v085-show-skill-labels', savedShow);

      var row = document.createElement('div');
      row.className = 'slot-row';
      row.innerHTML =
        '<span>Combat Skill Button Labels (SVG Emblems Always Active)</span>' +
        '<button type="button" id="v085-skill-lbl-toggle-btn" class="btn' + (savedShow ? ' primary' : '') + '">' +
          (savedShow ? 'ICONS + LABELS' : 'PURE SVG ICONS') +
        '</button>';
      avPane.appendChild(row);

      document.getElementById('v085-skill-lbl-toggle-btn').addEventListener('click', function (e) {
        hudState.showSkillLabels = !hudState.showSkillLabels;
        document.body.classList.toggle('v085-show-skill-labels', hudState.showSkillLabels);
        e.currentTarget.classList.toggle('primary', hudState.showSkillLabels);
        e.currentTarget.textContent = hudState.showSkillLabels ? 'ICONS + LABELS' : 'PURE SVG ICONS';
        if (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.settings) {
          hudState.saveStore.profile.settings.showSkillButtonLabels = hudState.showSkillLabels;
          hudState.saveStore.save();
        }
      });
    }
  }

  /* ==========================================================================
   * 7. 2-PANE VISUAL ARTISAN EMPORIUM & LIVE 3D SPIN STAGE (OQ-V85-02 BOTH)
   * ========================================================================== */
  function drawFallbackPropCardDataUrl(it) {
    var c = document.createElement('canvas');
    c.width = 160;
    c.height = 110;
    var ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(80, 48, 8, 80, 55, 78);
    var isSol = it.seasonTag === 'SOLSTICE';
    var isBnd = !!it.isBundle;
    g.addColorStop(0, isBnd ? '#583c12' : (isSol ? '#164e63' : '#312e81'));
    g.addColorStop(1, '#0c0a1a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 160, 110);

    /* Isometric pedestal + stylized 3D prop silhouette */
    ctx.strokeStyle = isBnd ? '#facc15' : (isSol ? '#7dd3fc' : '#a78bfa');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(80, 82, 42, 13, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = isBnd ? 'rgba(250,204,21,0.28)' : 'rgba(147,197,253,0.24)';
    ctx.beginPath();
    ctx.moveTo(80, 22);
    ctx.lineTo(110, 40);
    ctx.lineTo(110, 74);
    ctx.lineTo(80, 88);
    ctx.lineTo(50, 74);
    ctx.lineTo(50, 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return c.toDataURL('image/png');
  }

  function ensureEmporium3DStage() {
    if (hudState.empStage) return hudState.empStage;
    var T = root.THREE;
    var WorldMod = root.LFGWorld;
    var Models = root.LFGModels;
    var stageCanvas = document.getElementById('v085-emp-3d-canvas');
    if (!T || !WorldMod || !stageCanvas) return null;

    var GWM = WorldMod.GothicWorldManager || WorldMod.WorldSceneManager;
    if (!GWM) return null;

    try {
      var renderer = new T.WebGLRenderer({
        canvas: stageCanvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      renderer.setSize(260, 168, false);
      if (T.ACESFilmicToneMapping) {
        renderer.toneMapping = T.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.18;
      }

      var scene = new T.Scene();
      var camera = new T.PerspectiveCamera(42, 260 / 168, 0.1, 60);
      camera.position.set(0, 2.05, 3.85);
      camera.lookAt(0, 0.72, 0);

      var amb = new T.HemisphereLight(0xfff5e0, 0x1e1b4b, 1.35);
      var key = new T.DirectionalLight(0xfff0c8, 1.85);
      key.position.set(2.8, 4.4, 3.6);
      var rim = new T.PointLight(0x60a5fa, 1.45, 14);
      rim.position.set(-2.6, 2.6, -2.4);
      scene.add(amb, key, rim);

      /* Gilded Showcase Turntable Disc */
      var discGrp = new T.Group();
      var disc = new T.Mesh(
        new T.CylinderGeometry(1.42, 1.54, 0.08, 32),
        new T.MeshStandardMaterial({ color: 0x1b1730, metalness: 0.48, roughness: 0.38 })
      );
      disc.position.y = -0.04;
      var rimRing = new T.Mesh(
        new T.TorusGeometry(1.44, 0.028, 8, 36),
        new T.MeshStandardMaterial({ color: 0xfacc15, emissive: 0x854d0e, emissiveIntensity: 0.35, metalness: 0.88, roughness: 0.24 })
      );
      rimRing.rotation.x = Math.PI / 2;
      discGrp.add(disc, rimRing);
      scene.add(discGrp);

      var propTurntable = new T.Group();
      scene.add(propTurntable);

      var lib = hudState.pbrLib || (Models && Models.createPbrLibrary ? Models.createPbrLibrary(T) : null);
      var miniWorldMgr = new GWM(T, renderer, lib);

      var stObj = {
        renderer: renderer,
        scene: scene,
        camera: camera,
        discGrp: discGrp,
        propTurntable: propTurntable,
        miniWorldMgr: miniWorldMgr,
        yaw: 0.42,
        pitch: 0.36,
        dist: 3.85,
        dragging: false,
        lastX: 0,
        lastY: 0,
        activeFurnId: null
      };

      /* Bind touch/mouse orbit spin right inside the store preview box */
      var wrap = document.getElementById('v085-emp-canvas-wrap');
      if (wrap) {
        wrap.addEventListener('pointerdown', function (e) {
          stObj.dragging = true;
          stObj.lastX = e.clientX;
          stObj.lastY = e.clientY;
          if (wrap.setPointerCapture) wrap.setPointerCapture(e.pointerId);
        });
        wrap.addEventListener('pointermove', function (e) {
          if (!stObj.dragging) return;
          var dx = e.clientX - stObj.lastX;
          var dy = e.clientY - stObj.lastY;
          stObj.lastX = e.clientX;
          stObj.lastY = e.clientY;
          stObj.yaw += dx * 0.014;
          stObj.pitch = Math.max(0.10, Math.min(0.88, stObj.pitch + dy * 0.008));
        });
        var endDrag = function () { stObj.dragging = false; };
        wrap.addEventListener('pointerup', endDrag);
        wrap.addEventListener('pointercancel', endDrag);
      }

      hudState.empStage = stObj;
      return stObj;
    } catch (_) {
      return null;
    }
  }

  function loadFurnishingInto3DStage(stObj, itemDef) {
    if (!stObj || !itemDef || !root.THREE) return;
    var T = root.THREE;
    while (stObj.propTurntable.children.length > 0) {
      stObj.propTurntable.remove(stObj.propTurntable.children[0]);
    }
    var dummyHost = new T.Group();
    stObj.propTurntable.add(dummyHost);

    var placements = [];
    if (itemDef.isBundle && Array.isArray(itemDef.bundleItems) && itemDef.bundleItems.length > 0) {
      var cnt = Math.min(4, itemDef.bundleItems.length);
      for (var i = 0; i < cnt; i++) {
        var ang = (i / cnt) * Math.PI * 2 + 0.4;
        var rad = cnt === 1 ? 0 : 0.62;
        placements.push({
          uid: 'emp_prev_' + i,
          kind: itemDef.bundleItems[i],
          x: Math.cos(ang) * rad,
          y: 0,
          z: Math.sin(ang) * rad,
          rotDeg: 0,
          scale: 0.78,
          zonePlaced: 'HOME'
        });
      }
    } else {
      placements.push({
        uid: 'emp_prev_0',
        kind: itemDef.furnId,
        x: 0,
        y: 0,
        z: 0,
        rotDeg: 0,
        scale: 1.0,
        zonePlaced: 'HOME'
      });
    }

    if (stObj.miniWorldMgr && typeof stObj.miniWorldMgr.syncPlacedFurnishings === 'function') {
      stObj.miniWorldMgr.syncPlacedFurnishings(dummyHost, placements, null, true, 'HOME');
    }

    /* Auto-fit camera distance to bounding box so huge arches and tiny lanterns both frame cleanly */
    var box = new T.Box3().setFromObject(dummyHost);
    if (!box.isEmpty()) {
      var size = new T.Vector3();
      var center = new T.Vector3();
      box.getSize(size);
      box.getCenter(center);
      dummyHost.position.x = -center.x;
      dummyHost.position.z = -center.z;
      var maxDim = Math.max(1.1, size.x, size.y, size.z);
      stObj.dist = Math.min(7.8, Math.max(2.6, maxDim * 1.62));
      stObj.focusY = Math.max(0.45, Math.min(1.85, size.y * 0.44));
    } else {
      stObj.dist = 3.6;
      stObj.focusY = 0.68;
    }
    stObj.activeFurnId = itemDef.furnId;
  }

  function renderEmporiumThumbSnapshot(itemDef) {
    if (!itemDef) return '';
    if (hudState.empThumbCache[itemDef.furnId]) return hudState.empThumbCache[itemDef.furnId];
    var stObj = ensureEmporium3DStage();
    if (!stObj) {
      var fbUrl = drawFallbackPropCardDataUrl(itemDef);
      hudState.empThumbCache[itemDef.furnId] = fbUrl;
      return fbUrl;
    }
    var prevId = stObj.activeFurnId;
    var prevYaw = stObj.yaw;
    loadFurnishingInto3DStage(stObj, itemDef);
    var fy = stObj.focusY || 0.68;
    stObj.propTurntable.rotation.y = 0.54;
    stObj.camera.position.set(0, fy + stObj.dist * 0.42, stObj.dist * 0.92);
    stObj.camera.lookAt(0, fy * 0.85, 0);
    stObj.renderer.render(stObj.scene, stObj.camera);

    var url = '';
    try {
      url = stObj.renderer.domElement.toDataURL('image/webp', 0.82);
      if (!url || url.indexOf('data:image') !== 0) {
        url = stObj.renderer.domElement.toDataURL('image/png');
      }
    } catch (_) {
      url = drawFallbackPropCardDataUrl(itemDef);
    }
    hudState.empThumbCache[itemDef.furnId] = url;

    /* Restore active selection if one was already loaded */
    if (prevId && prevId !== itemDef.furnId && root.LFGEngine && root.LFGEngine.ARTISAN_EMPORIUM_CATALOG) {
      var prevDef = root.LFGEngine.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x.furnId === prevId; });
      if (prevDef) loadFurnishingInto3DStage(stObj, prevDef);
      stObj.yaw = prevYaw;
    }
    return url;
  }

  function stepEmporium3DStageFrame(dt) {
    var modal = document.getElementById('emporium-modal');
    if (!modal || !modal.classList.contains('active')) return;
    var catPane = document.getElementById('emp-pane-catalog');
    if (catPane && catPane.style.display === 'none') return;

    var stObj = hudState.empStage;
    if (!stObj || !stObj.activeFurnId) return;

    var wrap = document.getElementById('v085-emp-canvas-wrap');
    if (wrap && wrap.clientWidth > 40 && wrap.clientHeight > 40) {
      var cw = wrap.clientWidth;
      var ch = wrap.clientHeight;
      if (stObj.lastW !== cw || stObj.lastH !== ch) {
        stObj.lastW = cw;
        stObj.lastH = ch;
        stObj.camera.aspect = cw / Math.max(1, ch);
        stObj.camera.updateProjectionMatrix();
        stObj.renderer.setSize(cw, ch, false);
      }
    }

    if (!stObj.dragging) {
      stObj.yaw += (dt || 0.016) * 0.65;
    }
    var fy = stObj.focusY || 0.68;
    stObj.propTurntable.rotation.y = stObj.yaw;
    stObj.discGrp.rotation.y = stObj.yaw;
    var cy = fy + Math.sin(stObj.pitch) * stObj.dist;
    var cz = Math.cos(stObj.pitch) * stObj.dist;
    stObj.camera.position.set(0, cy, cz);
    stObj.camera.lookAt(0, fy * 0.85, 0);
    stObj.renderer.render(stObj.scene, stObj.camera);
  }

  function mountVisualTwoPaneEmporium() {
    var catPane = document.getElementById('emp-pane-catalog');
    var origGrid = document.getElementById('emp-catalog-grid');
    if (!catPane || !origGrid || catPane.__v085TwoPaneMounted) return;
    catPane.__v085TwoPaneMounted = true;

    /* Hide legacy dense text grid (kept in DOM so bootClient's [data-empbuy]/[data-empprev]/[data-empgift]
     * buttons continue executing with 100% native closure access!) */
    origGrid.style.display = 'none';

    var twoPane = document.createElement('div');
    twoPane.id = 'v085-emp-two-pane';
    twoPane.innerHTML =
      '<div id="v085-emp-tile-grid"></div>' +
      '<div id="v085-emp-stage-card">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
          '<strong id="v085-emp-sel-title" style="font-size:12.5px;color:#fde047;">Select a Prop</strong>' +
          '<span id="v085-emp-sel-owned" class="pill" style="font-size:9.5px;color:#93c5fd;">Owned: 0</span>' +
        '</div>' +
        '<div id="v085-emp-canvas-wrap">' +
          '<canvas id="v085-emp-3d-canvas"></canvas>' +
          '<div style="position:absolute;bottom:5px;left:7px;right:7px;display:flex;justify-content:space-between;align-items:center;pointer-events:none;">' +
            '<span style="background:rgba(10,8,20,0.78);color:#fde68a;font-size:9px;font-weight:700;padding:2px 6px;border-radius:6px;">Drag 3D Prop to Orbit</span>' +
            '<div style="display:flex;gap:4px;pointer-events:auto;">' +
              '<button type="button" id="v085-emp-rotl" class="btn" style="padding:1px 6px;font-size:9.5px;">&lt;</button>' +
              '<button type="button" id="v085-emp-rotr" class="btn" style="padding:1px 6px;font-size:9.5px;">&gt;</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div id="v085-emp-sel-desc" style="font-size:10.5px;color:#cbd5e1;line-height:1.35;"></div>' +
        '<div id="v085-emp-sel-price" style="font-size:11.5px;font-weight:900;color:#fef08a;"></div>' +
        '<div style="display:flex;gap:5px;flex-wrap:wrap;">' +
          '<button type="button" id="v085-emp-floor-btn" class="btn" style="flex:1;border-color:#38bdf8;color:#bae6fd;">Try on 3D Floor</button>' +
          '<button type="button" id="v085-emp-buy-btn" class="btn primary" style="flex:1.15;">Commission</button>' +
          '<button type="button" id="v085-emp-gift-btn" class="btn" style="padding:5px 8px;">Gift</button>' +
        '</div>' +
      '</div>';

    catPane.appendChild(twoPane);

    document.getElementById('v085-emp-rotl').addEventListener('click', function () {
      if (hudState.empStage) hudState.empStage.yaw -= 0.65;
    });
    document.getElementById('v085-emp-rotr').addEventListener('click', function () {
      if (hudState.empStage) hudState.empStage.yaw += 0.65;
    });

    /* [Try on 3D Floor] -- works seamlessly even if opened from the Start Menu or out-of-combat Dungeon! */
    document.getElementById('v085-emp-floor-btn').addEventListener('click', function () {
      var fid = hudState.selectedEmpFurnId;
      if (!fid) return;
      var w = hudState.world;
      if (w && w.inCombat) {
        var toast = document.getElementById('combat-toast');
        if (toast) {
          toast.textContent = 'Finish active combat first to test-place furnishings on your 3D floor!';
          toast.style.display = 'block';
        }
        return;
      }
      /* If currently paused on Pregame Start Menu, enter live world first so floor preview is visible! */
      if (w && w.pausedByStartMenu) {
        var contBtn = document.getElementById('pg-continue-btn');
        if (contBtn) contBtn.click();
      }
      /* If currently inside DUNGEON out of combat, step out to Ashenhold Courtyard so housing floor is ready */
      if (w && w.zone !== 'CAMP' && w.zone !== 'HOME' && !w.inCombat) {
        var dngToggle = document.getElementById('dungeon-toggle-btn');
        if (dngToggle) dngToggle.click();
      }
      var hiddenPrev = origGrid.querySelector('[data-empprev="' + fid + '"]');
      if (hiddenPrev) hiddenPrev.click();
    });

    document.getElementById('v085-emp-buy-btn').addEventListener('click', function () {
      var fid = hudState.selectedEmpFurnId;
      if (!fid) return;
      var hiddenBuy = origGrid.querySelector('[data-empbuy="' + fid + '"]');
      if (hiddenBuy) hiddenBuy.click();
      setTimeout(rebuildVisualEmporiumFromLegacyGrid, 30);
    });

    document.getElementById('v085-emp-gift-btn').addEventListener('click', function () {
      var fid = hudState.selectedEmpFurnId;
      if (!fid) return;
      var hiddenGift = origGrid.querySelector('[data-empgift="' + fid + '"]');
      if (hiddenGift) hiddenGift.click();
    });

    /* Observe #emp-catalog-grid so whenever refreshEmporiumModal() runs, our visual 2-pane grid syncs immediately */
    var mo = new MutationObserver(function () {
      rebuildVisualEmporiumFromLegacyGrid();
    });
    mo.observe(origGrid, { childList: true });
    rebuildVisualEmporiumFromLegacyGrid();
  }

  function rebuildVisualEmporiumFromLegacyGrid() {
    var origGrid = document.getElementById('emp-catalog-grid');
    var tileGrid = document.getElementById('v085-emp-tile-grid');
    var Eng = root.LFGEngine;
    if (!origGrid || !tileGrid || !Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) return;

    var visibleIds = [];
    origGrid.querySelectorAll('[data-empbuy]').forEach(function (b) {
      if (b.dataset.empbuy) visibleIds.push(b.dataset.empbuy);
    });
    if (visibleIds.length === 0) {
      tileGrid.innerHTML = '<div style="font-size:11px;color:#94a3b8;padding:8px;">No furnishings in this category.</div>';
      return;
    }

    if (!hudState.selectedEmpFurnId || visibleIds.indexOf(hudState.selectedEmpFurnId) === -1) {
      hudState.selectedEmpFurnId = visibleIds[0];
    }

    var sale = (hudState.saveStore && hudState.saveStore.getActiveSaleState)
      ? hudState.saveStore.getActiveSaleState()
      : { discountPct: 0 };
    var ownedMap = (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.ownedFurnishingCounts) || {};

    tileGrid.innerHTML = visibleIds.map(function (fid) {
      var it = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x.furnId === fid; });
      if (!it) return '';
      var pr = Eng.computeEmporiumItemPrice ? Eng.computeEmporiumItemPrice(it.furnId, sale) : { finalPrice: it.baseSchmeckles || 0, onSale: false };
      var owned = ownedMap[it.furnId] || 0;
      var sel = (it.furnId === hudState.selectedEmpFurnId);
      var thumbUrl = renderEmporiumThumbSnapshot(it);

      var priceBadge = it.tier === 'EARNABLE'
        ? ((it.stampCost || 0) > 0 ? ('Free &bull; ' + it.stampCost + ' Tally') : 'Included Base')
        : (pr.finalPrice + ' Schm' + (pr.onSale ? (' (-' + pr.discountPct + '%)') : ''));

      return '<div class="v085-emp-tile' + (sel ? ' selected' : '') + '" data-v085emptile="' + esc(it.furnId) + '">' +
        '<div class="v085-emp-thumb-wrap">' +
          '<img src="' + thumbUrl + '" alt="' + esc(it.label) + '" />' +
          (it.isBundle ? '<span style="position:absolute;top:4px;left:4px;background:#854d0e;color:#fef08a;font-size:8.5px;font-weight:900;padding:1px 5px;border-radius:5px;">COMBO</span>' : '') +
          (owned > 0 ? '<span style="position:absolute;top:4px;right:4px;background:rgba(6,95,70,0.92);color:#a7f3d0;font-size:8.5px;font-weight:900;padding:1px 5px;border-radius:5px;">x' + owned + '</span>' : '') +
        '</div>' +
        '<strong style="font-size:10.5px;color:#f8fafc;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">' + esc(it.label) + '</strong>' +
        '<span style="font-size:9.8px;font-weight:900;color:' + (it.tier === 'EARNABLE' ? '#86efac' : '#fde047') + ';margin-top:auto;">' + priceBadge + '</span>' +
      '</div>';
    }).join('');

    tileGrid.querySelectorAll('[data-v085emptile]').forEach(function (tile) {
      tile.addEventListener('click', function () {
        hudState.selectedEmpFurnId = tile.dataset.v085emptile;
        tileGrid.querySelectorAll('.v085-emp-tile').forEach(function (t) {
          t.classList.toggle('selected', t === tile);
        });
        syncSelectedEmporiumInspector();
      });
    });

    syncSelectedEmporiumInspector();
  }

  function syncSelectedEmporiumInspector() {
    var Eng = root.LFGEngine;
    if (!Eng || !hudState.selectedEmpFurnId) return;
    var it = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x.furnId === hudState.selectedEmpFurnId; });
    if (!it) return;

    var sale = (hudState.saveStore && hudState.saveStore.getActiveSaleState)
      ? hudState.saveStore.getActiveSaleState()
      : { discountPct: 0 };
    var pr = Eng.computeEmporiumItemPrice ? Eng.computeEmporiumItemPrice(it.furnId, sale) : { finalPrice: it.baseSchmeckles || 0, base: it.baseSchmeckles || 0, onSale: false };
    var owned = ((hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.ownedFurnishingCounts) || {})[it.furnId] || 0;

    var titleEl = document.getElementById('v085-emp-sel-title');
    var ownedEl = document.getElementById('v085-emp-sel-owned');
    var descEl = document.getElementById('v085-emp-sel-desc');
    var priceEl = document.getElementById('v085-emp-sel-price');
    var buyBtn = document.getElementById('v085-emp-buy-btn');
    var giftBtn = document.getElementById('v085-emp-gift-btn');

    if (titleEl) titleEl.textContent = (it.isBundle ? '[COMBO] ' : '') + it.label;
    if (ownedEl) ownedEl.textContent = 'Owned: ' + owned;
    if (descEl) descEl.textContent = it.desc || 'Handcrafted Six Lands 3D estate furnishing.';
    if (priceEl) {
      if (it.tier === 'EARNABLE') {
        priceEl.innerHTML = '<span style="color:#86efac;">' + ((it.stampCost || 0) > 0 ? (it.stampCost + ' Guild Tally (or Tally + 3 Iron/Wood)') : 'Included Base Estate Prop') + '</span>';
      } else if (pr.onSale) {
        priceEl.innerHTML = '<span style="text-decoration:line-through;color:#94a3b8;margin-right:6px;">' + pr.base + '</span><span style="color:#fde047;">' + pr.finalPrice + ' Schmeckles (-' + pr.discountPct + '%!)</span>';
      } else {
        priceEl.textContent = pr.finalPrice + ' Schmeckles';
      }
    }
    if (buyBtn) {
      buyBtn.textContent = (owned > 0 && !it.isBundle) ? 'Place / +1' : 'Commission';
    }
    if (giftBtn) {
      giftBtn.style.display = (it.baseSchmeckles > 0) ? 'inline-flex' : 'none';
    }

    var stObj = ensureEmporium3DStage();
    if (stObj) loadFurnishingInto3DStage(stObj, it);
  }

  /* ==========================================================================
   * 8. LIVE HUD EMBLEM & RADIAL COOLDOWN SYNC + TURNTABLE CLOSER FRAMING
   * ========================================================================== */
  function syncSkillAndActionEmblemsLive() {
    var w = hudState.world;
    var Eng = root.LFGEngine;
    if (!w || !Eng) return;
    var hero = w.getLocalHero ? w.getLocalHero() : null;
    if (!hero) return;

    var cid = (hudState.saveStore && hudState.saveStore.profile && hudState.saveStore.profile.activeClassId) || hero.classId || 'ironclad_vanguard';
    var cls = Eng.CLASS_MAP ? Eng.CLASS_MAP.get(cid) : null;

    /* 8A. Outdoor OOC Mount Visibility (DEC-049) & Menu Hub Zone Label */
    var mntBtn = document.getElementById('mount-whistle-btn');
    if (mntBtn) {
      var showMnt = !w.inCombat && (w.zone === 'CAMP' || w.zone === 'HOME');
      mntBtn.style.setProperty('display', showMnt ? 'inline-flex' : 'none', 'important');
    }

    var hubZoneBtn = document.getElementById('v085-hub-zone-btn');
    if (hubZoneBtn) {
      var inOutdoor = (w.zone === 'CAMP' || w.zone === 'HOME');
      var targetTxt = inOutdoor ? 'Enter Sunken Reliquary (4-Hero Dungeon)' : 'Exit Dungeon to Ashenhold Courtyard';
      if (hubZoneBtn.dataset.lastTxt !== targetTxt) {
        hubZoneBtn.dataset.lastTxt = targetTxt;
        hubZoneBtn.innerHTML = '<span style="display:inline-flex;width:17px;height:17px;">' + (inOutdoor ? SVG_ATLAS.UI_DUNGEON : SVG_ATLAS.UI_ESTATE) + '</span><span>' + esc(targetTxt) + '</span>';
      }
    }

    /* 8B. Auto-Collapse Quest Objective Chip 4.5s after Zone Entry */
    var questEl = document.getElementById('focused-quest-pill');
    var qKey = w.zone + ':' + (w.currentBeatIndex || 0);
    if (questEl && qKey !== hudState.questZoneKey) {
      hudState.questZoneKey = qKey;
      hudState.questCollapsed = false;
      questEl.classList.remove('v085-collapsed');
      if (hudState.questCollapseTimer) clearTimeout(hudState.questCollapseTimer);
      hudState.questCollapseTimer = setTimeout(function () {
        hudState.questCollapsed = true;
        if (questEl) questEl.classList.add('v085-collapsed');
      }, 4500);
    }

    /* 8C. Primary ATK/TRIAGE, Defensive BLOCK/DODGE & BAR 1/2 SVG Icons */
    var primBtn = document.getElementById('primary-action-btn');
    if (primBtn) {
      var pIconWrap = primBtn.querySelector('.v085-act-svg');
      if (!pIconWrap) {
        pIconWrap = document.createElement('div');
        pIconWrap.className = 'v085-act-svg';
        primBtn.insertBefore(pIconWrap, primBtn.firstChild);
      }
      var pMode = cid === 'sanctum_cleric' ? 'CLERIC' : 'ATK';
      if (pIconWrap.dataset.mode !== pMode) {
        pIconWrap.dataset.mode = pMode;
        pIconWrap.innerHTML = pMode === 'CLERIC' ? SVG_ATLAS.ROLE_HEALER : SVG_ATLAS.SK_SWORD_ATK;
      }
    }

    var defBtn = document.getElementById('defensive-btn');
    if (defBtn) {
      var dIconWrap = defBtn.querySelector('.v085-act-svg');
      if (!dIconWrap) {
        dIconWrap = document.createElement('div');
        dIconWrap.className = 'v085-act-svg';
        defBtn.insertBefore(dIconWrap, defBtn.firstChild);
      }
      var dMode = (cls && cls.defensiveButton === 'ACTIVE_BLOCK') ? 'BLOCK' : 'DODGE';
      if (dIconWrap.dataset.mode !== dMode) {
        dIconWrap.dataset.mode = dMode;
        dIconWrap.innerHTML = dMode === 'BLOCK' ? SVG_ATLAS.SK_SHIELD_AEGIS : SVG_ATLAS.SK_DODGE_WIND;
      }
    }

    var swapBtn = document.getElementById('bar-swap-btn');
    if (swapBtn) {
      var bNum = hero.activeBar || 1;
      if (swapBtn.dataset.v085Bar !== String(bNum)) {
        swapBtn.dataset.v085Bar = String(bNum);
        swapBtn.innerHTML = '<span style="display:inline-flex;align-items:center;gap:3px;"><span style="display:inline-flex;width:13px;height:13px;">' + SVG_ATLAS.UI_SWAP + '</span><span>BAR ' + bNum + '</span></span>';
      }
    }

    /* 8D. 5-Slot Right-Rail SVG Skill Emblems + Radial Cooldown Sweep */
    var actBar = w.getBarSkillIds ? (w.getBarSkillIds(hero, hero.activeBar) || [null, null, null, null, null]) : [null, null, null, null, null];
    var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
    for (var i = 0; i < btns.length && i < 5; i++) {
      var btn = btns[i];
      var sid = actBar[i];
      var sk = (sid && w.getEffectiveSkillForHero) ? w.getEffectiveSkillForHero(hero, sid) : null;
      var isUlt = (i === 4) || !!(sk && sk.isUltimate);

      var svgBox = btn.querySelector('.v085-sk-svg');
      if (!svgBox) {
        svgBox = document.createElement('div');
        svgBox.className = 'v085-sk-svg';
        btn.insertBefore(svgBox, btn.firstChild);
      }

      var sigKey = (sid || 'EMPTY') + ':' + cid;
      if (svgBox.dataset.sig !== sigKey) {
        svgBox.dataset.sig = sigKey;
        var meta = resolveSkillEmblemMeta(sk, cid, isUlt);
        svgBox.innerHTML = meta.svg;
        svgBox.style.color = meta.accent;
        btn.title = sk ? (sk.displayName + (sk.desc ? (' -- ' + sk.desc) : '')) : 'Empty Ability Slot';
      }

      /* Radial conic-gradient cooldown sweep on .sk-cd */
      var cdEl = btn.querySelector('.sk-cd');
      var cdRem = (sid && hero.cooldowns && hero.cooldowns[sid]) || 0;
      if (cdEl && cdRem > 0.05) {
        var maxCd = Math.max(cdRem, (sk && (sk.cooldownSec || sk.cooldown)) || 8.0);
        var deg = Math.round(Math.max(8, Math.min(360, (cdRem / maxCd) * 360)));
        cdEl.style.background = 'conic-gradient(rgba(5, 4, 14, 0.86) ' + deg + 'deg, rgba(15, 23, 42, 0.25) ' + deg + 'deg)';
      }
    }
  }

  /* ==========================================================================
   * 9. HOOK WORLD RENDER FRAME FOR CAMERA CAPTURE, CLOSER TURNTABLE & LOOP
   * ========================================================================== */
  function hookRenderLoop() {
    var WorldMod = root.LFGWorld;
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (!GWM || !GWM.prototype || GWM.prototype.__v085HudRenderHooked) return;
    GWM.prototype.__v085HudRenderHooked = true;

    var prevRenderFrame = GWM.prototype.renderFrame;
    var lastFrameMs = 0;

    GWM.prototype.renderFrame = function (scene, camera) {
      var nowMs = Date.now();
      var dt = lastFrameMs > 0 ? Math.min(0.08, (nowMs - lastFrameMs) * 0.001) : 0.016;
      lastFrameMs = nowMs;

      hudState.scene = scene;
      hudState.camera = camera;
      if (this.pbrLib) hudState.pbrLib = this.pbrLib;

      /* Pull Start Menu 3D Turntable camera ~24% closer for crisp hero inspection (01:15-01:26) */
      var pg = document.getElementById('pregame-start-screen');
      var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
      if (pgOpen && camera && camera.position) {
        camera.position.set(-9.6, 1.42, 12.45);
        camera.lookAt(-9.6, 1.08, 10.2);
      }

      var res = prevRenderFrame.apply(this, arguments);

      /* 60 FPS Pooled Overhead Plates + Live 3D Emporium Stage + 12 Hz Emblem/Menu Sync */
      updatePooledOverheadPlates(nowMs);
      stepEmporium3DStageFrame(dt);

      if (nowMs - hudState.lastHudPatchMs >= 80) {
        hudState.lastHudPatchMs = nowMs;
        if (pgOpen) polishHeroListButtons();
        else syncSkillAndActionEmblemsLive();
      }

      return res;
    };
  }

  function bootV085HudOverlay() {
    patchEngineMetadataSchemas();
    injectV085Styles();
    hookRenderLoop();
    setupPooledOverheadLayer();
    upgradeStartMenuDom();
    upgradeTopHudAndMenuHub();
    mountVisualTwoPaneEmporium();
    syncSkillAndActionEmblemsLive();
  }

  patchEngineMetadataSchemas();
  hookRenderLoop();

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      /* Registered after lfg_render_hud.js so bootClient() runs first, then our DOM upgrader runs immediately after! */
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootV085HudOverlay, 0);
      });
    } else {
      setTimeout(bootV085HudOverlay, 0);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
