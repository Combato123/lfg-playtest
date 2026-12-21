/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 05.8.6 STEP 1: CORE CONTROLS, START MENU
 * CLASS SWITCHING, INERTIA TURNTABLE, FORGED GOLD LOGO & ESO WEAVE CANCELING
 * File: lfg_patch_v086_core.js
 * Architecture: Crash-Safe Modular Overlay (DEC-105 / DEC-108)
 *
 * Fixes & Approved OQs Implemented:
 * 1. Start Menu Class Switching Unblocked (Video 1 & 2):
 *    - Allows unrestricted hero class switching whenever pausedByStartMenu is
 *      active (clearing stale saved DUNGEON/inCombat locks), enforces
 *      pointer-events:none on inner button spans so mobile touch taps never
 *      miss, and immediately refreshes the 3D preview hero, Origin Chronicle,
 *      gender toggle state, and Continue banner.
 * 2. Inverted Virtual Joystick & Camera-Relative Movement Fix (Video 1 & 2):
 *    - Aligns localHero.moveX / localHero.moveZ with the actual Three.js
 *      camera forward (+sin(camYaw), +cos(camYaw)) and screen-right
 *      (-cos(camYaw), +sin(camYaw)) vectors using a substep-safe try/finally
 *      inversion inside CombatWorld.prototype.stepTick so pushing UP walks
 *      forward into the 3D world and Left/Right match screen space.
 * 3. Smooth Touch Drag-Spin & Momentum Inertia on Start Menu Turntable:
 *    - Upgrades #pg-turntable-drag with touch-action:none, pointer capture,
 *      and damped angular velocity directly driving localHero.yaw & prevYaw
 *      (eliminating quaternion slerp snap-back).
 * 4. Forged Medieval Gold Crest & Serif Wordmark Logo (OQ-V86-03):
 *    - Replaces plain yellow title text on #pregame-start-screen with the
 *      forged gold crest & serif wordmark lockup (./assets/LFG_Title_Logo_Gold.svg
 *      with instant inline vector fallback).
 * 5. ESO-Style Auto-Attack Animation-Cancel Weaving (OQ-V86-02 - Weaving Video):
 *    - Detects every auto-attack / restorative pulse swing beat to open a
 *      0.75s Weave Heartbeat Window with a golden pulse ring on the primary
 *      action button.
 *    - Pressing any non-Ultimate skill (Slots 1-4) cancels leftover basic
 *      swing recovery and snaps out in ~0.08s-0.12s (keeping 0.9s+ heroic
 *      cast wind-ups strictly on Slot 5 Ultimates), awards +4 resource sustain
 *      + 15% Weave Surge (strictly 0.0 enemy damage on Sanctum Cleric per
 *      DEC-007, boosting outgoing mend potency instead), and flashes a crisp
 *      golden WEAVE feedback ring.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_PATCH_V086_CORE_APPLIED__) return;
  root.__LFG_PATCH_V086_CORE_APPLIED__ = true;

  var coreState = {
    world: null,
    saveStore: null,
    turntableDragging: false,
    turntablePointerId: null,
    turntableLastX: 0,
    turntableVelYaw: 0,
    turntableIdleUntilMs: 0,
    lastRafMs: 0,
    lastComboStep: 0,
    lastBasicFctMs: 0
  };

  root.LFGPatchV086_Core = {
    version: '0.8.6',
    state: coreState,
    switchPregameHeroClass: switchPregameHeroClass
  };

  function isStartMenuOpen() {
    if (typeof document === 'undefined') return false;
    var pg = document.getElementById('pregame-start-screen');
    if (!pg) return false;
    return !pg.classList.contains('hidden') && pg.style.display !== 'none';
  }

  /* ==========================================================================
   * 1. CSS FOR FORGED GOLD LOGO, TOUCH-SAFE HERO BUTTONS & ESO WEAVE PULSE
   * ========================================================================== */
  function injectCoreV086Styles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v086-core-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v086-core-styles';
    st.textContent = [
      /* Guarantee mobile taps on hero class buttons hit [data-pickclass] directly */
      '#pg-hero-list [data-pickclass] { position: relative; cursor: pointer; touch-action: manipulation; }',
      '#pg-hero-list [data-pickclass] * { pointer-events: none !important; }',
      '#pg-hero-list [data-pickclass].primary {',
      '  border-color: #fde047 !important;',
      '  box-shadow: 0 0 12px rgba(250, 204, 21, 0.35);',
      '}',

      /* Forged Gold Start Menu Logo Lockup */
      '#v086-pg-logo-header {',
      '  display: flex; flex-direction: column; align-items: center; gap: 3px;',
      '  margin: -4px -2px 2px -2px; padding-bottom: 4px;',
      '  border-bottom: 1px solid rgba(212, 175, 55, 0.28);',
      '}',
      '#v086-pg-logo-header svg, #v086-pg-logo-header img {',
      '  width: 100%; max-width: 336px; height: auto; display: block;',
      '}',

      /* Smooth Touch Drag-Spin Surface */
      '#pg-turntable-drag { touch-action: none !important; user-select: none !important; }',

      /* ESO Auto-Attack Weave Heartbeat & Cancel Feedback */
      '@keyframes v086WeaveBeat {',
      '  0% { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0.78); }',
      '  70% { box-shadow: 0 0 0 11px rgba(250, 204, 21, 0); }',
      '  100% { box-shadow: 0 0 0 0 rgba(250, 204, 21, 0); }',
      '}',
      '#primary-action-btn.v086-weave-ready {',
      '  border-color: #fef08a !important;',
      '  animation: v086WeaveBeat 0.62s ease-out;',
      '}',
      '@keyframes v086WeaveSnap {',
      '  0% { transform: scale(1.12); box-shadow: 0 0 18px #fde047, inset 0 0 10px #facc15; }',
      '  100% { transform: scale(1.0); box-shadow: 0 4px 12px rgba(0,0,0,0.55); }',
      '}',
      '.skill-btn.v086-weave-fired {',
      '  border-color: #fef08a !important;',
      '  animation: v086WeaveSnap 0.28s cubic-bezier(0.22, 1, 0.36, 1);',
      '}',
      '#v086-weave-badge {',
      '  position: fixed; right: 74px; bottom: 96px; z-index: 9; pointer-events: none;',
      '  background: linear-gradient(135deg, rgba(161, 98, 7, 0.95), rgba(120, 53, 15, 0.95));',
      '  border: 1.5px solid #fef08a; border-radius: 9px; padding: 2px 8px;',
      '  color: #fffbeb; font-size: 9.5px; font-weight: 900; letter-spacing: 0.5px;',
      '  opacity: 0; transform: translateY(4px); transition: opacity 0.16s ease, transform 0.16s ease;',
      '}',
      'body.desktop-mmo-hud #v086-weave-badge {',
      '  right: auto; left: calc(50% + 190px); bottom: 74px;',
      '}',
      '#v086-weave-badge.active { opacity: 1; transform: translateY(0); }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ==========================================================================
   * 2. FORGED MEDIEVAL GOLD CREST & SERIF WORDMARK LOCKUP (OQ-V86-03)
   * ========================================================================== */
  var INLINE_GOLD_LOGO_SVG = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 560 150\" width=\"560\" height=\"150\" role=\"img\" aria-label=\"Looking for Group - Six Lands Dark-Medieval Co-Op MMORPG\"> <defs> <linearGradient id=\"lfgGoldFace\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"> <stop offset=\"0%\" stop-color=\"#FFFBEB\"/> <stop offset=\"26%\" stop-color=\"#FDE047\"/> <stop offset=\"60%\" stop-color=\"#D97706\"/> <stop offset=\"86%\" stop-color=\"#92400E\"/> <stop offset=\"100%\" stop-color=\"#FACC15\"/> </linearGradient> <linearGradient id=\"lfgGoldRim\" x1=\"0%\" y1=\"0%\" x2=\"100%\" y2=\"100%\"> <stop offset=\"0%\" stop-color=\"#FEF08A\"/> <stop offset=\"50%\" stop-color=\"#CA8A04\"/> <stop offset=\"100%\" stop-color=\"#78350F\"/> </linearGradient> <linearGradient id=\"lfgObsidianPlaque\" x1=\"0%\" y1=\"0%\" x2=\"0%\" y2=\"100%\"> <stop offset=\"0%\" stop-color=\"#1E1B38\"/> <stop offset=\"50%\" stop-color=\"#0D0B1C\"/> <stop offset=\"100%\" stop-color=\"#191530\"/> </linearGradient> <radialGradient id=\"lfgCrestGlow\" cx=\"50%\" cy=\"34%\" r=\"48%\"> <stop offset=\"0%\" stop-color=\"#FACC15\" stop-opacity=\"0.34\"/> <stop offset=\"65%\" stop-color=\"#7C2D12\" stop-opacity=\"0.10\"/> <stop offset=\"100%\" stop-color=\"#090814\" stop-opacity=\"0\"/> </radialGradient> <filter id=\"lfgDropShadow\" x=\"-10%\" y=\"-14%\" width=\"120%\" height=\"132%\"> <feDropShadow dx=\"0\" dy=\"2.8\" stdDeviation=\"2.6\" flood-color=\"#020108\" flood-opacity=\"0.94\"/> </filter> </defs> <ellipse cx=\"280\" cy=\"52\" rx=\"225\" ry=\"50\" fill=\"url(#lfgCrestGlow)\"/> <g filter=\"url(#lfgDropShadow)\"> <path d=\"M88 36 L228 36 L220 41 L104 41 Z\" fill=\"url(#lfgGoldRim)\" opacity=\"0.9\"/> <path d=\"M472 36 L332 36 L340 41 L456 41 Z\" fill=\"url(#lfgGoldRim)\" opacity=\"0.9\"/> <polygon points=\"80,38.5 90,34 95,38.5 90,43\" fill=\"#FDE047\"/> <polygon points=\"480,38.5 470,34 465,38.5 470,43\" fill=\"#FDE047\"/> <path d=\"M244 10 L280 46 M239 15 L251 7\" stroke=\"url(#lfgGoldFace)\" stroke-width=\"3.2\" stroke-linecap=\"round\"/> <path d=\"M316 10 L280 46\" stroke=\"url(#lfgGoldFace)\" stroke-width=\"3.2\" stroke-linecap=\"round\"/> <circle cx=\"318\" cy=\"9.5\" r=\"5.2\" fill=\"#38BDF8\" stroke=\"url(#lfgGoldFace)\" stroke-width=\"2\"/> <path d=\"M280 6 L304 14 V32 C304 47 293 57 280 63 C267 57 256 47 256 32 V14 Z\" fill=\"url(#lfgObsidianPlaque)\" stroke=\"url(#lfgGoldFace)\" stroke-width=\"2.6\"/> <path d=\"M280 11 L298 17 V31 C298 43 290 51 280 56 C270 51 262 43 262 31 V17 Z\" fill=\"none\" stroke=\"#FDE047\" stroke-opacity=\"0.45\" stroke-width=\"1.1\"/> <path d=\"M272 40 V30 A8 8 0 0 1 288 30 V40 L292 44 H268 Z\" fill=\"url(#lfgGoldFace)\"/> <circle cx=\"280\" cy=\"47.5\" r=\"2.4\" fill=\"#FEF08A\"/> <circle cx=\"280\" cy=\"19\" r=\"1.9\" fill=\"#FFF7CC\"/> </g> <g filter=\"url(#lfgDropShadow)\"> <path d=\"M57.8,99.0 L57.8,97.1 L60.7,97.1 L60.7,77.9 L57.8,77.9 L57.8,76.0 L69.6,76.0 L69.6,77.9 L66.6,77.9 L66.6,96.9 L75.7,96.9 L75.7,93.3 L77.7,93.3 L77.7,99.0 L57.8,99.0 Z M95.4,97.6 Q98.3,97.6 99.7,95.1 Q101.2,92.6 101.2,87.5 Q101.2,82.4 99.7,80.0 Q98.3,77.5 95.4,77.5 Q92.4,77.5 91.0,80.0 Q89.6,82.5 89.6,87.5 Q89.6,92.6 91.0,95.1 Q92.4,97.6 95.4,97.6 Z M95.4,99.4 Q89.6,99.4 86.3,96.3 Q83.0,93.1 83.0,87.5 Q83.0,82.0 86.3,78.8 Q89.6,75.6 95.4,75.6 Q101.2,75.6 104.4,78.8 Q107.7,82.0 107.7,87.5 Q107.7,93.1 104.4,96.3 Q101.1,99.4 95.4,99.4 Z M125.4,97.6 Q128.3,97.6 129.7,95.1 Q131.2,92.6 131.2,87.5 Q131.2,82.4 129.7,80.0 Q128.3,77.5 125.4,77.5 Q122.4,77.5 121.0,80.0 Q119.6,82.5 119.6,87.5 Q119.6,92.6 121.0,95.1 Q122.4,97.6 125.4,97.6 Z M125.4,99.4 Q119.6,99.4 116.3,96.3 Q113.0,93.1 113.0,87.5 Q113.0,82.0 116.3,78.8 Q119.6,75.6 125.4,75.6 Q131.2,75.6 134.4,78.8 Q137.7,82.0 137.7,87.5 Q137.7,93.1 134.4,96.3 Q131.1,99.4 125.4,99.4 Z M143.1,99.0 L143.1,97.1 L146.1,97.1 L146.1,77.9 L143.1,77.9 L143.1,76.0 L154.9,76.0 L154.9,77.9 L152.0,77.9 L152.0,86.3 L161.7,77.9 L159.3,77.9 L159.3,76.0 L167.8,76.0 L167.8,77.9 L164.8,77.9 L156.5,85.0 L167.7,97.1 L170.0,97.1 L170.0,99.0 L162.2,99.0 L152.0,87.8 L152.0,97.1 L154.9,97.1 L154.9,99.0 L143.1,99.0 Z M175.4,99.0 L175.4,97.1 L178.3,97.1 L178.3,77.9 L175.4,77.9 L175.4,76.0 L187.2,76.0 L187.2,77.9 L184.2,77.9 L184.2,97.1 L187.2,97.1 L187.2,99.0 L175.4,99.0 Z M192.5,99.0 L192.5,97.1 L195.4,97.1 L195.4,77.9 L192.5,77.9 L192.5,76.0 L199.7,76.0 L213.5,92.3 L213.5,77.9 L210.6,77.9 L210.6,76.0 L218.6,76.0 L218.6,77.9 L215.7,77.9 L215.7,99.0 L211.7,99.0 L197.6,82.4 L197.6,97.1 L200.5,97.1 L200.5,99.0 L192.5,99.0 Z M244.2,83.2 Q243.5,80.2 241.9,78.8 Q240.3,77.5 237.4,77.5 Q233.8,77.5 232.1,79.9 Q230.5,82.3 230.5,87.5 Q230.5,92.7 232.1,95.1 Q233.7,97.6 237.0,97.6 Q238.3,97.6 239.4,97.3 Q240.5,97.0 241.5,96.4 L241.5,90.1 L238.7,90.1 L238.7,88.3 L247.0,88.3 L247.0,97.1 Q244.4,98.3 241.8,98.9 Q239.2,99.4 236.5,99.4 Q230.6,99.4 227.3,96.3 Q223.9,93.1 223.9,87.5 Q223.9,82.0 227.3,78.8 Q230.6,75.6 236.5,75.6 Q239.0,75.6 241.4,76.1 Q243.8,76.6 246.2,77.6 L246.2,83.2 L244.2,83.2 Z M264.6,99.0 L264.6,97.1 L267.6,97.1 L267.6,77.9 L264.6,77.9 L264.6,76.0 L285.1,76.0 L285.1,81.4 L283.0,81.4 L283.0,78.1 L273.5,78.1 L273.5,85.5 L279.3,85.5 L279.3,82.6 L281.4,82.6 L281.4,90.5 L279.3,90.5 L279.3,87.6 L273.5,87.6 L273.5,97.1 L277.1,97.1 L277.1,99.0 L264.6,99.0 Z M302.7,97.6 Q305.6,97.6 307.1,95.1 Q308.5,92.6 308.5,87.5 Q308.5,82.4 307.1,80.0 Q305.6,77.5 302.7,77.5 Q299.8,77.5 298.3,80.0 Q296.9,82.5 296.9,87.5 Q296.9,92.6 298.3,95.1 Q299.8,97.6 302.7,97.6 Z M302.7,99.4 Q296.9,99.4 293.6,96.3 Q290.3,93.1 290.3,87.5 Q290.3,82.0 293.6,78.8 Q296.9,75.6 302.7,75.6 Q308.5,75.6 311.8,78.8 Q315.1,82.0 315.1,87.5 Q315.1,93.1 311.8,96.3 Q308.5,99.4 302.7,99.4 Z M335.7,87.8 Q337.1,88.0 338.0,88.7 Q339.0,89.4 339.6,90.7 L343.0,97.1 L345.4,97.1 L345.4,99.0 L337.8,99.0 L334.1,92.1 Q333.1,89.9 332.3,89.3 Q331.6,88.7 330.3,88.7 L329.3,88.7 L329.3,97.1 L332.3,97.1 L332.3,99.0 L320.5,99.0 L320.5,97.1 L323.4,97.1 L323.4,77.9 L320.5,77.9 L320.5,76.0 L333.6,76.0 Q337.6,76.0 339.7,77.6 Q341.9,79.2 341.9,82.2 Q341.9,84.6 340.4,86.0 Q338.8,87.4 335.7,87.8 Z M329.3,86.9 L331.3,86.9 Q333.5,86.9 334.7,85.7 Q335.8,84.5 335.8,82.4 Q335.8,80.2 334.7,79.1 Q333.5,77.9 331.3,77.9 L329.3,77.9 L329.3,86.9 Z M383.2,83.2 Q382.5,80.2 380.9,78.8 Q379.3,77.5 376.3,77.5 Q372.8,77.5 371.1,79.9 Q369.4,82.3 369.4,87.5 Q369.4,92.7 371.0,95.1 Q372.6,97.6 376.0,97.6 Q377.3,97.6 378.4,97.3 Q379.5,97.0 380.4,96.4 L380.4,90.1 L377.7,90.1 L377.7,88.3 L385.9,88.3 L385.9,97.1 Q383.4,98.3 380.8,98.9 Q378.2,99.4 375.5,99.4 Q369.6,99.4 366.2,96.3 Q362.9,93.1 362.9,87.5 Q362.9,82.0 366.2,78.8 Q369.6,75.6 375.5,75.6 Q378.0,75.6 380.4,76.1 Q382.7,76.6 385.2,77.6 L385.2,83.2 L383.2,83.2 Z M406.6,87.8 Q407.9,88.0 408.9,88.7 Q409.8,89.4 410.5,90.7 L413.9,97.1 L416.2,97.1 L416.2,99.0 L408.7,99.0 L405.0,92.1 Q403.9,89.9 403.2,89.3 Q402.4,88.7 401.1,88.7 L400.2,88.7 L400.2,97.1 L403.1,97.1 L403.1,99.0 L391.3,99.0 L391.3,97.1 L394.3,97.1 L394.3,77.9 L391.3,77.9 L391.3,76.0 L404.4,76.0 Q408.4,76.0 410.6,77.6 Q412.8,79.2 412.8,82.2 Q412.8,84.6 411.2,86.0 Q409.7,87.4 406.6,87.8 Z M400.2,86.9 L402.2,86.9 Q404.4,86.9 405.5,85.7 Q406.7,84.5 406.7,82.4 Q406.7,80.2 405.5,79.1 Q404.4,77.9 402.2,77.9 L400.2,77.9 L400.2,86.9 Z M433.8,97.6 Q436.8,97.6 438.2,95.1 Q439.6,92.6 439.6,87.5 Q439.6,82.4 438.2,80.0 Q436.8,77.5 433.8,77.5 Q430.9,77.5 429.5,80.0 Q428.0,82.5 428.0,87.5 Q428.0,92.6 429.5,95.1 Q430.9,97.6 433.8,97.6 Z M433.8,99.4 Q428.0,99.4 424.7,96.3 Q421.4,93.1 421.4,87.5 Q421.4,82.0 424.7,78.8 Q428.0,75.6 433.8,75.6 Q439.6,75.6 442.9,78.8 Q446.2,82.0 446.2,87.5 Q446.2,93.1 442.9,96.3 Q439.6,99.4 433.8,99.4 Z M454.1,77.9 L451.2,77.9 L451.2,76.0 L463.0,76.0 L463.0,77.9 L460.1,77.9 L460.1,89.4 Q460.1,93.7 461.4,95.4 Q462.7,97.1 466.0,97.1 Q469.2,97.1 470.5,95.4 Q471.8,93.6 471.8,89.4 L471.8,77.9 L468.9,77.9 L468.9,76.0 L476.9,76.0 L476.9,77.9 L474.0,77.9 L474.0,89.7 Q474.0,95.0 471.7,97.2 Q469.4,99.4 464.0,99.4 Q458.7,99.4 456.4,97.2 Q454.1,94.9 454.1,89.7 L454.1,77.9 Z M482.3,99.0 L482.3,97.1 L485.2,97.1 L485.2,77.9 L482.3,77.9 L482.3,76.0 L495.4,76.0 Q499.2,76.0 501.4,77.9 Q503.7,79.7 503.7,82.7 Q503.7,85.8 501.4,87.7 Q499.2,89.5 495.4,89.5 L491.1,89.5 L491.1,97.1 L494.9,97.1 L494.9,99.0 L482.3,99.0 Z M491.1,87.6 L492.9,87.6 Q494.9,87.6 496.1,86.3 Q497.3,85.0 497.3,82.7 Q497.3,80.5 496.1,79.2 Q494.9,77.9 492.9,77.9 L491.1,77.9 L491.1,87.6 Z\" fill=\"#261004\" stroke=\"#3E1603\" stroke-width=\"4.2\" stroke-linejoin=\"round\"/> <path d=\"M57.8,99.0 L57.8,97.1 L60.7,97.1 L60.7,77.9 L57.8,77.9 L57.8,76.0 L69.6,76.0 L69.6,77.9 L66.6,77.9 L66.6,96.9 L75.7,96.9 L75.7,93.3 L77.7,93.3 L77.7,99.0 L57.8,99.0 Z M95.4,97.6 Q98.3,97.6 99.7,95.1 Q101.2,92.6 101.2,87.5 Q101.2,82.4 99.7,80.0 Q98.3,77.5 95.4,77.5 Q92.4,77.5 91.0,80.0 Q89.6,82.5 89.6,87.5 Q89.6,92.6 91.0,95.1 Q92.4,97.6 95.4,97.6 Z M95.4,99.4 Q89.6,99.4 86.3,96.3 Q83.0,93.1 83.0,87.5 Q83.0,82.0 86.3,78.8 Q89.6,75.6 95.4,75.6 Q101.2,75.6 104.4,78.8 Q107.7,82.0 107.7,87.5 Q107.7,93.1 104.4,96.3 Q101.1,99.4 95.4,99.4 Z M125.4,97.6 Q128.3,97.6 129.7,95.1 Q131.2,92.6 131.2,87.5 Q131.2,82.4 129.7,80.0 Q128.3,77.5 125.4,77.5 Q122.4,77.5 121.0,80.0 Q119.6,82.5 119.6,87.5 Q119.6,92.6 121.0,95.1 Q122.4,97.6 125.4,97.6 Z M125.4,99.4 Q119.6,99.4 116.3,96.3 Q113.0,93.1 113.0,87.5 Q113.0,82.0 116.3,78.8 Q119.6,75.6 125.4,75.6 Q131.2,75.6 134.4,78.8 Q137.7,82.0 137.7,87.5 Q137.7,93.1 134.4,96.3 Q131.1,99.4 125.4,99.4 Z M143.1,99.0 L143.1,97.1 L146.1,97.1 L146.1,77.9 L143.1,77.9 L143.1,76.0 L154.9,76.0 L154.9,77.9 L152.0,77.9 L152.0,86.3 L161.7,77.9 L159.3,77.9 L159.3,76.0 L167.8,76.0 L167.8,77.9 L164.8,77.9 L156.5,85.0 L167.7,97.1 L170.0,97.1 L170.0,99.0 L162.2,99.0 L152.0,87.8 L152.0,97.1 L154.9,97.1 L154.9,99.0 L143.1,99.0 Z M175.4,99.0 L175.4,97.1 L178.3,97.1 L178.3,77.9 L175.4,77.9 L175.4,76.0 L187.2,76.0 L187.2,77.9 L184.2,77.9 L184.2,97.1 L187.2,97.1 L187.2,99.0 L175.4,99.0 Z M192.5,99.0 L192.5,97.1 L195.4,97.1 L195.4,77.9 L192.5,77.9 L192.5,76.0 L199.7,76.0 L213.5,92.3 L213.5,77.9 L210.6,77.9 L210.6,76.0 L218.6,76.0 L218.6,77.9 L215.7,77.9 L215.7,99.0 L211.7,99.0 L197.6,82.4 L197.6,97.1 L200.5,97.1 L200.5,99.0 L192.5,99.0 Z M244.2,83.2 Q243.5,80.2 241.9,78.8 Q240.3,77.5 237.4,77.5 Q233.8,77.5 232.1,79.9 Q230.5,82.3 230.5,87.5 Q230.5,92.7 232.1,95.1 Q233.7,97.6 237.0,97.6 Q238.3,97.6 239.4,97.3 Q240.5,97.0 241.5,96.4 L241.5,90.1 L238.7,90.1 L238.7,88.3 L247.0,88.3 L247.0,97.1 Q244.4,98.3 241.8,98.9 Q239.2,99.4 236.5,99.4 Q230.6,99.4 227.3,96.3 Q223.9,93.1 223.9,87.5 Q223.9,82.0 227.3,78.8 Q230.6,75.6 236.5,75.6 Q239.0,75.6 241.4,76.1 Q243.8,76.6 246.2,77.6 L246.2,83.2 L244.2,83.2 Z M264.6,99.0 L264.6,97.1 L267.6,97.1 L267.6,77.9 L264.6,77.9 L264.6,76.0 L285.1,76.0 L285.1,81.4 L283.0,81.4 L283.0,78.1 L273.5,78.1 L273.5,85.5 L279.3,85.5 L279.3,82.6 L281.4,82.6 L281.4,90.5 L279.3,90.5 L279.3,87.6 L273.5,87.6 L273.5,97.1 L277.1,97.1 L277.1,99.0 L264.6,99.0 Z M302.7,97.6 Q305.6,97.6 307.1,95.1 Q308.5,92.6 308.5,87.5 Q308.5,82.4 307.1,80.0 Q305.6,77.5 302.7,77.5 Q299.8,77.5 298.3,80.0 Q296.9,82.5 296.9,87.5 Q296.9,92.6 298.3,95.1 Q299.8,97.6 302.7,97.6 Z M302.7,99.4 Q296.9,99.4 293.6,96.3 Q290.3,93.1 290.3,87.5 Q290.3,82.0 293.6,78.8 Q296.9,75.6 302.7,75.6 Q308.5,75.6 311.8,78.8 Q315.1,82.0 315.1,87.5 Q315.1,93.1 311.8,96.3 Q308.5,99.4 302.7,99.4 Z M335.7,87.8 Q337.1,88.0 338.0,88.7 Q339.0,89.4 339.6,90.7 L343.0,97.1 L345.4,97.1 L345.4,99.0 L337.8,99.0 L334.1,92.1 Q333.1,89.9 332.3,89.3 Q331.6,88.7 330.3,88.7 L329.3,88.7 L329.3,97.1 L332.3,97.1 L332.3,99.0 L320.5,99.0 L320.5,97.1 L323.4,97.1 L323.4,77.9 L320.5,77.9 L320.5,76.0 L333.6,76.0 Q337.6,76.0 339.7,77.6 Q341.9,79.2 341.9,82.2 Q341.9,84.6 340.4,86.0 Q338.8,87.4 335.7,87.8 Z M329.3,86.9 L331.3,86.9 Q333.5,86.9 334.7,85.7 Q335.8,84.5 335.8,82.4 Q335.8,80.2 334.7,79.1 Q333.5,77.9 331.3,77.9 L329.3,77.9 L329.3,86.9 Z M383.2,83.2 Q382.5,80.2 380.9,78.8 Q379.3,77.5 376.3,77.5 Q372.8,77.5 371.1,79.9 Q369.4,82.3 369.4,87.5 Q369.4,92.7 371.0,95.1 Q372.6,97.6 376.0,97.6 Q377.3,97.6 378.4,97.3 Q379.5,97.0 380.4,96.4 L380.4,90.1 L377.7,90.1 L377.7,88.3 L385.9,88.3 L385.9,97.1 Q383.4,98.3 380.8,98.9 Q378.2,99.4 375.5,99.4 Q369.6,99.4 366.2,96.3 Q362.9,93.1 362.9,87.5 Q362.9,82.0 366.2,78.8 Q369.6,75.6 375.5,75.6 Q378.0,75.6 380.4,76.1 Q382.7,76.6 385.2,77.6 L385.2,83.2 L383.2,83.2 Z M406.6,87.8 Q407.9,88.0 408.9,88.7 Q409.8,89.4 410.5,90.7 L413.9,97.1 L416.2,97.1 L416.2,99.0 L408.7,99.0 L405.0,92.1 Q403.9,89.9 403.2,89.3 Q402.4,88.7 401.1,88.7 L400.2,88.7 L400.2,97.1 L403.1,97.1 L403.1,99.0 L391.3,99.0 L391.3,97.1 L394.3,97.1 L394.3,77.9 L391.3,77.9 L391.3,76.0 L404.4,76.0 Q408.4,76.0 410.6,77.6 Q412.8,79.2 412.8,82.2 Q412.8,84.6 411.2,86.0 Q409.7,87.4 406.6,87.8 Z M400.2,86.9 L402.2,86.9 Q404.4,86.9 405.5,85.7 Q406.7,84.5 406.7,82.4 Q406.7,80.2 405.5,79.1 Q404.4,77.9 402.2,77.9 L400.2,77.9 L400.2,86.9 Z M433.8,97.6 Q436.8,97.6 438.2,95.1 Q439.6,92.6 439.6,87.5 Q439.6,82.4 438.2,80.0 Q436.8,77.5 433.8,77.5 Q430.9,77.5 429.5,80.0 Q428.0,82.5 428.0,87.5 Q428.0,92.6 429.5,95.1 Q430.9,97.6 433.8,97.6 Z M433.8,99.4 Q428.0,99.4 424.7,96.3 Q421.4,93.1 421.4,87.5 Q421.4,82.0 424.7,78.8 Q428.0,75.6 433.8,75.6 Q439.6,75.6 442.9,78.8 Q446.2,82.0 446.2,87.5 Q446.2,93.1 442.9,96.3 Q439.6,99.4 433.8,99.4 Z M454.1,77.9 L451.2,77.9 L451.2,76.0 L463.0,76.0 L463.0,77.9 L460.1,77.9 L460.1,89.4 Q460.1,93.7 461.4,95.4 Q462.7,97.1 466.0,97.1 Q469.2,97.1 470.5,95.4 Q471.8,93.6 471.8,89.4 L471.8,77.9 L468.9,77.9 L468.9,76.0 L476.9,76.0 L476.9,77.9 L474.0,77.9 L474.0,89.7 Q474.0,95.0 471.7,97.2 Q469.4,99.4 464.0,99.4 Q458.7,99.4 456.4,97.2 Q454.1,94.9 454.1,89.7 L454.1,77.9 Z M482.3,99.0 L482.3,97.1 L485.2,97.1 L485.2,77.9 L482.3,77.9 L482.3,76.0 L495.4,76.0 Q499.2,76.0 501.4,77.9 Q503.7,79.7 503.7,82.7 Q503.7,85.8 501.4,87.7 Q499.2,89.5 495.4,89.5 L491.1,89.5 L491.1,97.1 L494.9,97.1 L494.9,99.0 L482.3,99.0 Z M491.1,87.6 L492.9,87.6 Q494.9,87.6 496.1,86.3 Q497.3,85.0 497.3,82.7 Q497.3,80.5 496.1,79.2 Q494.9,77.9 492.9,77.9 L491.1,77.9 L491.1,87.6 Z\" fill=\"url(#lfgGoldFace)\" stroke=\"#FEF08A\" stroke-width=\"0.55\" stroke-linejoin=\"round\"/> </g> <g filter=\"url(#lfgDropShadow)\"> <path d=\"M52 115 L68 108 H492 L508 115 L492 136 H68 Z\" fill=\"url(#lfgObsidianPlaque)\" stroke=\"url(#lfgGoldRim)\" stroke-width=\"1.6\"/> <line x1=\"74\" y1=\"111.5\" x2=\"486\" y2=\"111.5\" stroke=\"#FEF08A\" stroke-opacity=\"0.32\" stroke-width=\"0.9\"/> <polygon points=\"64,122 70,118 76,122 70,126\" fill=\"#FACC15\"/> <polygon points=\"496,122 490,118 484,122 490,126\" fill=\"#FACC15\"/> <path d=\"M114.8,121.4 L114.8,123.0 Q114.2,122.8 113.5,122.6 Q112.9,122.5 112.4,122.5 Q111.7,122.5 111.3,122.7 Q111.0,122.9 111.0,123.3 Q111.0,123.6 111.2,123.8 Q111.4,123.9 112.0,124.1 L112.9,124.2 Q114.2,124.5 114.8,125.1 Q115.3,125.6 115.3,126.6 Q115.3,127.9 114.6,128.5 Q113.8,129.2 112.2,129.2 Q111.4,129.2 110.7,129.0 Q109.9,128.9 109.2,128.6 L109.2,126.9 Q109.9,127.3 110.6,127.5 Q111.3,127.7 112.0,127.7 Q112.7,127.7 113.0,127.5 Q113.4,127.2 113.4,126.8 Q113.4,126.5 113.1,126.3 Q112.9,126.1 112.2,125.9 L111.4,125.7 Q110.2,125.5 109.7,124.9 Q109.1,124.4 109.1,123.4 Q109.1,122.2 109.9,121.6 Q110.6,121.0 112.1,121.0 Q112.7,121.0 113.4,121.1 Q114.1,121.2 114.8,121.4 Z M118.4,121.1 L120.4,121.1 L120.4,129.0 L118.4,129.0 L118.4,121.1 Z M127.8,125.0 L130.6,129.0 L128.5,129.0 L126.6,126.3 L124.8,129.0 L122.7,129.0 L125.4,125.0 L122.8,121.1 L124.9,121.1 L126.6,123.7 L128.3,121.1 L130.5,121.1 L127.8,125.0 Z M138.6,121.1 L140.6,121.1 L140.6,127.5 L144.1,127.5 L144.1,129.0 L138.6,129.0 L138.6,121.1 Z M152.0,127.6 L148.8,127.6 L148.3,129.0 L146.3,129.0 L149.2,121.1 L151.6,121.1 L154.5,129.0 L152.5,129.0 L152.0,127.6 Z M149.3,126.1 L151.5,126.1 L150.4,123.0 L149.3,126.1 Z M157.6,121.1 L159.8,121.1 L162.7,126.5 L162.7,121.1 L164.6,121.1 L164.6,129.0 L162.4,129.0 L159.5,123.6 L159.5,129.0 L157.6,129.0 L157.6,121.1 Z M169.7,122.7 L169.7,127.5 L170.4,127.5 Q171.7,127.5 172.3,126.8 Q173.0,126.2 173.0,125.1 Q173.0,123.9 172.3,123.3 Q171.7,122.7 170.4,122.7 L169.7,122.7 Z M167.7,121.1 L169.8,121.1 Q171.6,121.1 172.5,121.4 Q173.4,121.6 174.0,122.2 Q174.5,122.8 174.8,123.5 Q175.1,124.2 175.1,125.1 Q175.1,125.9 174.8,126.6 Q174.5,127.3 174.0,127.9 Q173.4,128.5 172.5,128.7 Q171.6,129.0 169.8,129.0 L167.7,129.0 L167.7,121.1 Z M183.6,121.4 L183.6,123.0 Q183.0,122.8 182.3,122.6 Q181.7,122.5 181.2,122.5 Q180.5,122.5 180.1,122.7 Q179.8,122.9 179.8,123.3 Q179.8,123.6 180.0,123.8 Q180.2,123.9 180.8,124.1 L181.7,124.2 Q183.0,124.5 183.6,125.1 Q184.1,125.6 184.1,126.6 Q184.1,127.9 183.4,128.5 Q182.6,129.2 181.0,129.2 Q180.2,129.2 179.5,129.0 Q178.7,128.9 178.0,128.6 L178.0,126.9 Q178.7,127.3 179.4,127.5 Q180.1,127.7 180.8,127.7 Q181.5,127.7 181.8,127.5 Q182.2,127.2 182.2,126.8 Q182.2,126.5 181.9,126.3 Q181.7,126.1 181.0,125.9 L180.2,125.7 Q179.0,125.5 178.5,124.9 Q177.9,124.4 177.9,123.4 Q177.9,122.2 178.7,121.6 Q179.4,121.0 180.9,121.0 Q181.5,121.0 182.2,121.1 Q182.9,121.2 183.6,121.4 Z M196.6,125.1 L199.9,125.1 L199.9,126.7 L196.6,126.7 L196.6,125.1 Z M214.9,122.7 L214.9,127.5 L215.6,127.5 Q216.8,127.5 217.5,126.8 Q218.1,126.2 218.1,125.1 Q218.1,123.9 217.5,123.3 Q216.8,122.7 215.6,122.7 L214.9,122.7 Z M212.8,121.1 L215.0,121.1 Q216.8,121.1 217.6,121.4 Q218.5,121.6 219.1,122.2 Q219.7,122.8 220.0,123.5 Q220.2,124.2 220.2,125.1 Q220.2,125.9 220.0,126.6 Q219.7,127.3 219.1,127.9 Q218.5,128.5 217.6,128.7 Q216.7,129.0 215.0,129.0 L212.8,129.0 L212.8,121.1 Z M228.1,127.6 L224.9,127.6 L224.4,129.0 L222.3,129.0 L225.3,121.1 L227.7,121.1 L230.6,129.0 L228.6,129.0 L228.1,127.6 Z M225.4,126.1 L227.6,126.1 L226.5,123.0 L225.4,126.1 Z M236.5,124.6 Q237.2,124.6 237.5,124.4 Q237.7,124.1 237.7,123.6 Q237.7,123.1 237.5,122.8 Q237.2,122.6 236.5,122.6 L235.7,122.6 L235.7,124.6 L236.5,124.6 Z M235.7,126.0 L235.7,129.0 L233.7,129.0 L233.7,121.1 L236.8,121.1 Q238.3,121.1 239.0,121.6 Q239.8,122.2 239.8,123.3 Q239.8,124.1 239.4,124.6 Q239.0,125.1 238.2,125.3 Q238.7,125.4 239.0,125.7 Q239.3,126.1 239.7,126.8 L240.8,129.0 L238.6,129.0 L237.6,127.0 Q237.3,126.5 237.0,126.2 Q236.8,126.0 236.3,126.0 L235.7,126.0 Z M243.8,121.1 L245.8,121.1 L245.8,124.0 L248.8,121.1 L251.1,121.1 L247.3,124.9 L251.5,129.0 L249.0,129.0 L245.8,125.9 L245.8,129.0 L243.8,129.0 L243.8,121.1 Z M254.2,125.1 L257.5,125.1 L257.5,126.7 L254.2,126.7 L254.2,125.1 Z M260.5,121.1 L263.1,121.1 L264.9,125.3 L266.7,121.1 L269.3,121.1 L269.3,129.0 L267.4,129.0 L267.4,123.2 L265.6,127.5 L264.3,127.5 L262.4,123.2 L262.4,129.0 L260.5,129.0 L260.5,121.1 Z M272.3,121.1 L277.8,121.1 L277.8,122.7 L274.4,122.7 L274.4,124.1 L277.6,124.1 L277.6,125.7 L274.4,125.7 L274.4,127.5 L277.9,127.5 L277.9,129.0 L272.3,129.0 L272.3,121.1 Z M283.0,122.7 L283.0,127.5 L283.7,127.5 Q285.0,127.5 285.6,126.8 Q286.3,126.2 286.3,125.1 Q286.3,123.9 285.6,123.3 Q285.0,122.7 283.7,122.7 L283.0,122.7 Z M281.0,121.1 L283.1,121.1 Q284.9,121.1 285.8,121.4 Q286.7,121.6 287.3,122.2 Q287.9,122.8 288.1,123.5 Q288.4,124.2 288.4,125.1 Q288.4,125.9 288.1,126.6 Q287.9,127.3 287.3,127.9 Q286.7,128.5 285.8,128.7 Q284.9,129.0 283.1,129.0 L281.0,129.0 L281.0,121.1 Z M291.4,121.1 L293.5,121.1 L293.5,129.0 L291.4,129.0 L291.4,121.1 Z M296.5,121.1 L302.0,121.1 L302.0,122.7 L298.6,122.7 L298.6,124.1 L301.8,124.1 L301.8,125.7 L298.6,125.7 L298.6,127.5 L302.1,127.5 L302.1,129.0 L296.5,129.0 L296.5,121.1 Z M304.2,121.1 L306.3,121.1 L308.4,126.9 L310.4,121.1 L312.5,121.1 L309.6,129.0 L307.1,129.0 L304.2,121.1 Z M320.3,127.6 L317.1,127.6 L316.6,129.0 L314.6,129.0 L317.5,121.1 L319.9,121.1 L322.8,129.0 L320.8,129.0 L320.3,127.6 Z M317.6,126.1 L319.8,126.1 L318.7,123.0 L317.6,126.1 Z M325.9,121.1 L327.9,121.1 L327.9,127.5 L331.5,127.5 L331.5,129.0 L325.9,129.0 L325.9,121.1 Z M345.7,128.6 Q345.2,128.9 344.5,129.0 Q343.9,129.2 343.3,129.2 Q341.3,129.2 340.2,128.1 Q339.0,127.0 339.0,125.1 Q339.0,123.2 340.2,122.1 Q341.3,121.0 343.3,121.0 Q343.9,121.0 344.5,121.1 Q345.2,121.3 345.7,121.6 L345.7,123.2 Q345.1,122.8 344.6,122.6 Q344.1,122.5 343.4,122.5 Q342.4,122.5 341.7,123.2 Q341.1,123.8 341.1,125.1 Q341.1,126.3 341.7,127.0 Q342.4,127.7 343.4,127.7 Q344.1,127.7 344.6,127.5 Q345.1,127.3 345.7,126.9 L345.7,128.6 Z M352.4,122.5 Q351.4,122.5 350.9,123.1 Q350.4,123.8 350.4,125.1 Q350.4,126.3 350.9,127.0 Q351.4,127.7 352.4,127.7 Q353.3,127.7 353.8,127.0 Q354.3,126.3 354.3,125.1 Q354.3,123.8 353.8,123.1 Q353.3,122.5 352.4,122.5 Z M352.4,121.0 Q354.3,121.0 355.3,122.1 Q356.4,123.2 356.4,125.1 Q356.4,127.0 355.3,128.1 Q354.3,129.2 352.4,129.2 Q350.5,129.2 349.4,128.1 Q348.3,127.0 348.3,125.1 Q348.3,123.2 349.4,122.1 Q350.5,121.0 352.4,121.0 Z M359.1,125.1 L362.4,125.1 L362.4,126.7 L359.1,126.7 L359.1,125.1 Z M369.0,122.5 Q368.1,122.5 367.6,123.1 Q367.1,123.8 367.1,125.1 Q367.1,126.3 367.6,127.0 Q368.1,127.7 369.0,127.7 Q370.0,127.7 370.5,127.0 Q371.0,126.3 371.0,125.1 Q371.0,123.8 370.5,123.1 Q370.0,122.5 369.0,122.5 Z M369.0,121.0 Q370.9,121.0 372.0,122.1 Q373.1,123.2 373.1,125.1 Q373.1,127.0 372.0,128.1 Q370.9,129.2 369.0,129.2 Q367.1,129.2 366.0,128.1 Q365.0,127.0 365.0,125.1 Q365.0,123.2 366.0,122.1 Q367.1,121.0 369.0,121.0 Z M376.1,121.1 L379.5,121.1 Q381.0,121.1 381.8,121.8 Q382.6,122.5 382.6,123.7 Q382.6,124.9 381.8,125.6 Q381.0,126.3 379.5,126.3 L378.1,126.3 L378.1,129.0 L376.1,129.0 L376.1,121.1 Z M378.1,122.6 L378.1,124.8 L379.3,124.8 Q379.9,124.8 380.2,124.5 Q380.5,124.2 380.5,123.7 Q380.5,123.2 380.2,122.9 Q379.9,122.6 379.3,122.6 L378.1,122.6 Z M390.6,121.1 L393.2,121.1 L394.9,125.3 L396.8,121.1 L399.3,121.1 L399.3,129.0 L397.4,129.0 L397.4,123.2 L395.6,127.5 L394.3,127.5 L392.5,123.2 L392.5,129.0 L390.6,129.0 L390.6,121.1 Z M402.4,121.1 L405.0,121.1 L406.8,125.3 L408.6,121.1 L411.1,121.1 L411.1,129.0 L409.2,129.0 L409.2,123.2 L407.4,127.5 L406.1,127.5 L404.3,123.2 L404.3,129.0 L402.4,129.0 L402.4,121.1 Z M417.8,122.5 Q416.9,122.5 416.4,123.1 Q415.8,123.8 415.8,125.1 Q415.8,126.3 416.4,127.0 Q416.9,127.7 417.8,127.7 Q418.7,127.7 419.2,127.0 Q419.7,126.3 419.7,125.1 Q419.7,123.8 419.2,123.1 Q418.7,122.5 417.8,122.5 Z M417.8,121.0 Q419.7,121.0 420.8,122.1 Q421.8,123.2 421.8,125.1 Q421.8,127.0 420.8,128.1 Q419.7,129.2 417.8,129.2 Q415.9,129.2 414.8,128.1 Q413.7,127.0 413.7,125.1 Q413.7,123.2 414.8,122.1 Q415.9,121.0 417.8,121.0 Z M427.8,124.6 Q428.4,124.6 428.7,124.4 Q429.0,124.1 429.0,123.6 Q429.0,123.1 428.7,122.8 Q428.4,122.6 427.8,122.6 L426.9,122.6 L426.9,124.6 L427.8,124.6 Z M426.9,126.0 L426.9,129.0 L424.9,129.0 L424.9,121.1 L428.0,121.1 Q429.5,121.1 430.3,121.6 Q431.0,122.2 431.0,123.3 Q431.0,124.1 430.6,124.6 Q430.2,125.1 429.5,125.3 Q429.9,125.4 430.2,125.7 Q430.6,126.1 430.9,126.8 L432.0,129.0 L429.8,129.0 L428.9,127.0 Q428.6,126.5 428.3,126.2 Q428.0,126.0 427.5,126.0 L426.9,126.0 Z M435.1,121.1 L438.4,121.1 Q439.9,121.1 440.7,121.8 Q441.5,122.5 441.5,123.7 Q441.5,124.9 440.7,125.6 Q439.9,126.3 438.4,126.3 L437.1,126.3 L437.1,129.0 L435.1,129.0 L435.1,121.1 Z M437.1,122.6 L437.1,124.8 L438.2,124.8 Q438.8,124.8 439.1,124.5 Q439.4,124.2 439.4,123.7 Q439.4,123.2 439.1,122.9 Q438.8,122.6 438.2,122.6 L437.1,122.6 Z M451.7,128.4 Q450.9,128.8 450.1,129.0 Q449.3,129.2 448.4,129.2 Q446.4,129.2 445.3,128.1 Q444.1,127.0 444.1,125.1 Q444.1,123.2 445.3,122.1 Q446.5,121.0 448.5,121.0 Q449.3,121.0 450.0,121.1 Q450.7,121.3 451.4,121.6 L451.4,123.2 Q450.7,122.8 450.1,122.6 Q449.4,122.5 448.8,122.5 Q447.5,122.5 446.9,123.1 Q446.2,123.8 446.2,125.1 Q446.2,126.3 446.9,127.0 Q447.5,127.7 448.7,127.7 Q449.0,127.7 449.2,127.6 Q449.5,127.6 449.7,127.5 L449.7,126.0 L448.5,126.0 L448.5,124.6 L451.7,124.6 L451.7,128.4 Z\" fill=\"#FEF08A\"/> </g> </svg>";

  function mountStartMenuGoldLogo() {
    if (typeof document === 'undefined') return;
    var pg = document.getElementById('pregame-start-screen');
    if (!pg) return;
    var leftCol = pg.querySelector('.pg-col');
    if (!leftCol || document.getElementById('v086-pg-logo-header')) return;

    var firstRow = leftCol.firstElementChild;
    var statusPill = document.getElementById('pg-glb-status-pill');
    if (statusPill) {
      statusPill.style.display = 'none';
    }

    var logoWrap = document.createElement('div');
    logoWrap.id = 'v086-pg-logo-header';
    logoWrap.innerHTML = INLINE_GOLD_LOGO_SVG;

    if (firstRow) {
      firstRow.style.display = 'none';
      leftCol.insertBefore(logoWrap, firstRow);
    } else {
      leftCol.insertBefore(logoWrap, leftCol.firstChild);
    }
  }

  /* ==========================================================================
   * 3. START MENU UNBLOCKED CLASS SWITCHING + UI SYNC (FIX #1)
   * ========================================================================== */
  function syncPregameCardsAfterSwitch(classId) {
    var Eng = root.LFGEngine;
    var ss = coreState.saveStore;
    var w = coreState.world;
    if (!Eng || !ss || !ss.profile) return;

    var p = ss.profile;
    var cid = classId || p.activeClassId || 'ironclad_vanguard';
    var cls = Eng.CLASS_MAP ? Eng.CLASS_MAP.get(cid) : null;
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
    var gCur = (p.heroGenderByClass && p.heroGenderByClass[cid]) || 'MALE';

    var maleBtn = document.getElementById('pg-gender-male-btn');
    var femBtn = document.getElementById('pg-gender-female-btn');
    if (maleBtn) maleBtn.classList.toggle('primary', gCur !== 'FEMALE');
    if (femBtn) femBtn.classList.toggle('primary', gCur === 'FEMALE');

    var hl = document.getElementById('pg-cont-headline');
    var sl = document.getElementById('pg-cont-subline');
    if (hl && cls) {
      hl.textContent = 'Continue: ' + (p.displayName || 'Jake') + ' -- Lv.' + (cp.level || 1) + ' ' + cls.displayName;
    }
    if (sl && w) {
      var znLabel = w.zone === 'DUNGEON' ? 'Sunken Reliquary' : (w.zone === 'HOME' ? 'Charter Estate' : 'Ashenhold Courtyard');
      sl.textContent = znLabel + ' | ' + (p.gold || 0) + 'g | ' + (p.schmeckles || 0) + ' Schmeckles';
    }

    if (Eng.resolveHeroOriginStory) {
      var orig = Eng.resolveHeroOriginStory(cid, gCur, p.displayName || 'Jake');
      var oTitle = document.getElementById('pg-origin-title');
      var oStory = document.getElementById('pg-origin-story');
      if (orig && oTitle) oTitle.textContent = orig.archetypeTitle + ' (' + orig.raceLabel + ')';
      if (orig && oStory) oStory.textContent = orig.backstory;
    }

    var heroBox = document.getElementById('pg-hero-list');
    if (heroBox) {
      heroBox.querySelectorAll('[data-pickclass]').forEach(function (b) {
        b.classList.toggle('primary', b.dataset.pickclass === cid);
      });
    }
  }

  function switchPregameHeroClass(targetClassId) {
    var Eng = root.LFGEngine;
    var w = coreState.world;
    var ss = coreState.saveStore || (w && w.saveStore);
    if (!targetClassId || !Eng || !Eng.CLASS_MAP || !Eng.CLASS_MAP.has(targetClassId)) return false;
    if (!ss || !ss.profile) return false;

    /* Force clean switch on Start Menu regardless of saved Dungeon or Combat checkpoint state */
    ss.profile.activeClassId = targetClassId;
    if (typeof ss.getClassProgress === 'function') ss.getClassProgress(targetClassId);
    if (typeof ss.save === 'function') ss.save();

    if (w) {
      w.inCombat = false;
      w.isSparring = false;
      w.armedSkillId = null;
      if (typeof w.rebuildPartyFromProfile === 'function') {
        w.rebuildPartyFromProfile();
      }
      var lh = w.getLocalHero ? w.getLocalHero() : null;
      if (lh) {
        lh.yaw = 0;
        lh.prevYaw = 0;
      }
    }

    coreState.turntableVelYaw = 0;
    syncPregameCardsAfterSwitch(targetClassId);
    return true;
  }

  function bindStartMenuClassDelegation() {
    if (typeof document === 'undefined') return;
    var heroBox = document.getElementById('pg-hero-list');
    if (!heroBox || heroBox.__v086ClassDelegated) return;
    heroBox.__v086ClassDelegated = true;

    /* Capture-phase click guarantees immediate switch even if innerHTML badges were polished */
    heroBox.addEventListener('click', function (e) {
      if (!isStartMenuOpen()) return;
      var btn = e.target && e.target.closest ? e.target.closest('[data-pickclass]') : null;
      if (!btn || !btn.dataset.pickclass) return;
      switchPregameHeroClass(btn.dataset.pickclass);
    }, true);
  }

  /* ==========================================================================
   * 4. SMOOTH TOUCH DRAG-SPIN & MOMENTUM INERTIA ON START MENU TURNTABLE
   * ========================================================================== */
  function bindSmoothTurntableInertia() {
    if (typeof document === 'undefined') return;
    var ttEl = document.getElementById('pg-turntable-drag');
    if (!ttEl || ttEl.__v086SmoothDragBound) return;
    ttEl.__v086SmoothDragBound = true;

    /* Disable v085 mesh-only auto-spin offset fighting by keeping v085 autoSpin paused
     * and driving smooth auto-spin + inertia directly on localHero.yaw! */
    if (root.LFGPatchV085_3D && typeof root.LFGPatchV085_3D.pauseTurntableAutoSpin === 'function') {
      root.LFGPatchV085_3D.pauseTurntableAutoSpin(999999999);
    }

    ttEl.addEventListener('pointerdown', function (e) {
      if (!isStartMenuOpen()) return;
      if (e.target && e.target.closest && e.target.closest('button')) return;
      e.stopPropagation();
      coreState.turntableDragging = true;
      coreState.turntablePointerId = e.pointerId;
      coreState.turntableLastX = e.clientX;
      coreState.turntableVelYaw = 0;
      coreState.turntableIdleUntilMs = Date.now() + 4000;
      if (ttEl.setPointerCapture) {
        try { ttEl.setPointerCapture(e.pointerId); } catch (_) {}
      }
    }, true);

    ttEl.addEventListener('pointermove', function (e) {
      if (!coreState.turntableDragging || e.pointerId !== coreState.turntablePointerId) return;
      e.stopPropagation();
      var dx = e.clientX - coreState.turntableLastX;
      coreState.turntableLastX = e.clientX;
      coreState.turntableIdleUntilMs = Date.now() + 4000;

      var deltaYaw = dx * 0.0145;
      coreState.turntableVelYaw = coreState.turntableVelYaw * 0.45 + (deltaYaw / 0.016) * 0.55;
      var w = coreState.world;
      var h = w && w.getLocalHero ? w.getLocalHero() : null;
      if (h) {
        h.yaw = (h.yaw || 0) + deltaYaw;
        h.prevYaw = h.yaw;
      }
    }, true);

    var endSpin = function (e) {
      if (!coreState.turntableDragging) return;
      if (e && e.pointerId !== undefined && e.pointerId !== coreState.turntablePointerId) return;
      coreState.turntableDragging = false;
      coreState.turntablePointerId = null;
      coreState.turntableIdleUntilMs = Date.now() + 3200;
    };
    ttEl.addEventListener('pointerup', endSpin, true);
    ttEl.addEventListener('pointercancel', endSpin, true);

    /* Also wire [< Spin] and [Spin >] buttons into smooth angular momentum! */
    var bindSpinImpulse = function (btnId, impulse) {
      var b = document.getElementById(btnId);
      if (b && !b.__v086ImpulseBound) {
        b.__v086ImpulseBound = true;
        b.addEventListener('click', function (ev) {
          ev.stopPropagation();
          coreState.turntableVelYaw = impulse;
          coreState.turntableIdleUntilMs = Date.now() + 3800;
        }, true);
      }
    };
    bindSpinImpulse('v085-spin-left-btn', -3.6);
    bindSpinImpulse('v085-spin-right-btn', 3.6);
  }

  function stepTurntableInertiaAndWeaveUi() {
    var now = performance.now();
    var dt = coreState.lastRafMs > 0 ? Math.min(0.06, (now - coreState.lastRafMs) * 0.001) : 0.016;
    coreState.lastRafMs = now;

    if (root.LFGPatchV085_3D && root.LFGPatchV085_3D.state) {
      root.LFGPatchV085_3D.state.turntableAutoSpinPausedUntil = Date.now() + 60000;
    }

    if (isStartMenuOpen()) {
      bindSpinButtonsIfMounted();
      var w = coreState.world;
      var h = w && w.getLocalHero ? w.getLocalHero() : null;
      if (h && !coreState.turntableDragging) {
        if (Math.abs(coreState.turntableVelYaw) > 0.02) {
          h.yaw = (h.yaw || 0) + coreState.turntableVelYaw * dt;
          h.prevYaw = h.yaw;
          coreState.turntableVelYaw *= Math.exp(-4.4 * dt);
        } else {
          coreState.turntableVelYaw = 0;
          if (Date.now() > coreState.turntableIdleUntilMs) {
            h.yaw = (h.yaw || 0) + 0.32 * dt;
            h.prevYaw = h.yaw;
          }
        }
      }
    }

    requestAnimationFrame(stepTurntableInertiaAndWeaveUi);
  }

  function bindSpinButtonsIfMounted() {
    var bl = document.getElementById('v085-spin-left-btn');
    var br = document.getElementById('v085-spin-right-btn');
    if (bl && !bl.__v086ImpulseBound) {
      bl.__v086ImpulseBound = true;
      bl.addEventListener('click', function (ev) {
        ev.stopPropagation();
        coreState.turntableVelYaw = -3.6;
        coreState.turntableIdleUntilMs = Date.now() + 3800;
      }, true);
    }
    if (br && !br.__v086ImpulseBound) {
      br.__v086ImpulseBound = true;
      br.addEventListener('click', function (ev) {
        ev.stopPropagation();
        coreState.turntableVelYaw = 3.6;
        coreState.turntableIdleUntilMs = Date.now() + 3800;
      }, true);
    }
  }

  /* ==========================================================================
   * 5. ESO AUTO-ATTACK ANIMATION-CANCEL WEAVING & JOYSTICK ENGINE HOOKS
   * ========================================================================== */
  var weaveBadgeTimer = null;
  function ensureWeaveBadge() {
    if (typeof document === 'undefined' || !document.body) return null;
    var el = document.getElementById('v086-weave-badge');
    if (!el) {
      el = document.createElement('div');
      el.id = 'v086-weave-badge';
      el.textContent = 'WEAVE +15%';
      document.body.appendChild(el);
    }
    return el;
  }

  function pulsePrimaryAttackHeartbeat() {
    if (typeof document === 'undefined') return;
    var pBtn = document.getElementById('primary-action-btn');
    if (!pBtn) return;
    pBtn.classList.remove('v086-weave-ready');
    void pBtn.offsetWidth;
    pBtn.classList.add('v086-weave-ready');
  }

  function flashWeaveCancelFeedback(skillId, isCleric) {
    if (typeof document === 'undefined') return;
    var badge = ensureWeaveBadge();
    if (badge) {
      badge.textContent = isCleric ? 'WEAVE MEND +15%' : 'WEAVE +15%';
      badge.classList.add('active');
      if (weaveBadgeTimer) clearTimeout(weaveBadgeTimer);
      weaveBadgeTimer = setTimeout(function () {
        badge.classList.remove('active');
      }, 680);
    }

    /* Pulse the matching skill slot button on the bar */
    var w = coreState.world;
    var hero = w && w.getLocalHero ? w.getLocalHero() : null;
    var bar = (w && hero && w.getBarSkillIds) ? (w.getBarSkillIds(hero, hero.activeBar) || []) : [];
    var slotIdx = bar.indexOf(skillId);
    if (slotIdx >= 0) {
      var btns = document.querySelectorAll('#skill-buttons-container .skill-btn');
      var targetBtn = btns[slotIdx];
      if (targetBtn) {
        targetBtn.classList.remove('v086-weave-fired');
        void targetBtn.offsetWidth;
        targetBtn.classList.add('v086-weave-fired');
      }
    }
  }

  function openHeroWeaveWindow(hero) {
    if (!hero) return;
    hero.__v086WeaveWindow = 0.78;
    if (hero.isLocal) {
      pulsePrimaryAttackHeartbeat();
    }
  }

  function installCoreEnginePatches() {
    var Eng = root.LFGEngine;
    if (!Eng || !Eng.CombatWorld || !Eng.CombatWorld.prototype || Eng.CombatWorld.prototype.__v086CorePatched) return;
    var CWP = Eng.CombatWorld.prototype;
    CWP.__v086CorePatched = true;

    /* 5A. Unblock Start Menu Class Switching even when restored checkpoint is in DUNGEON/Combat */
    var origSwitchClass = CWP.switchClassOutOfCombat;
    if (typeof origSwitchClass === 'function') {
      CWP.switchClassOutOfCombat = function (nextClassId) {
        coreState.world = this;
        if (this.saveStore) coreState.saveStore = this.saveStore;
        if (this.pausedByStartMenu || isStartMenuOpen()) {
          this.inCombat = false;
          this.isSparring = false;
          var savedZone = this.zone;
          if (savedZone === 'DUNGEON') this.zone = 'CAMP';
          var out;
          try {
            out = origSwitchClass.call(this, nextClassId);
          } finally {
            this.zone = savedZone;
          }
          if (this.saveStore && this.saveStore.profile && this.saveStore.profile.activeClassId !== nextClassId) {
            this.saveStore.profile.activeClassId = nextClassId;
            this.saveStore.save();
            if (typeof this.rebuildPartyFromProfile === 'function') this.rebuildPartyFromProfile();
          }
          var lh = this.getLocalHero ? this.getLocalHero() : null;
          if (lh) { lh.yaw = 0; lh.prevYaw = 0; }
          syncPregameCardsAfterSwitch(nextClassId);
          return out || { ok: true };
        }
        return origSwitchClass.apply(this, arguments);
      };
    }

    /* 5B. Fix Inverted Joystick / Camera-Relative Movement Basis + Track Auto-Attack Weave Beats */
    var origStepTick = CWP.stepTick;
    if (typeof origStepTick === 'function') {
      CWP.stepTick = function (dt) {
        coreState.world = this;
        if (this.saveStore) coreState.saveStore = this.saveStore;

        var local = this.getLocalHero ? this.getLocalHero() : null;
        var prevCombo = local ? (local.comboStep || 0) : 0;
        var prevBasicCd = local ? (local.basicCooldown || local.attackCooldown || local.autoAttackTimer || 0) : 0;

        /* Decay active Weave Window & Weave Surge timers */
        var stepDt = Number(dt) || 0.05;
        if (local) {
          if (local.__v086WeaveWindow > 0) {
            local.__v086WeaveWindow = Math.max(0, local.__v086WeaveWindow - stepDt);
          }
          if (local.__v086WeaveSurgeSec > 0) {
            local.__v086WeaveSurgeSec = Math.max(0, local.__v086WeaveSurgeSec - stepDt);
          }
        }

        /* Substep-safe camera-forward & screen-right movement vector inversion */
        if (local && !local.__v086InvertingMove) {
          var rawMX = local.moveX || 0;
          var rawMZ = local.moveZ || 0;
          local.__v086InvertingMove = true;
          local.moveX = -rawMX;
          local.moveZ = -rawMZ;
          var tickOut;
          try {
            tickOut = origStepTick.apply(this, arguments);
          } finally {
            local.moveX = rawMX;
            local.moveZ = rawMZ;
            local.__v086InvertingMove = false;
          }

          /* Detect automatic in-range basic attack / Cleric triage swing beat! */
          var postCombo = local.comboStep || 0;
          var postBasicCd = local.basicCooldown || local.attackCooldown || local.autoAttackTimer || 0;
          if (postCombo !== prevCombo || (postBasicCd > prevBasicCd + 0.15)) {
            openHeroWeaveWindow(local);
          }
          return tickOut;
        }

        return origStepTick.apply(this, arguments);
      };
    }

    /* 5C. Hook performPrimaryAction so manual ATK / Cleric TRIAGE taps also open the ESO Weave Window */
    var origPrimary = CWP.performPrimaryAction;
    if (typeof origPrimary === 'function') {
      CWP.performPrimaryAction = function (hero, isAuto) {
        coreState.world = this;
        var targetHero = hero || (this.getLocalHero ? this.getLocalHero() : null);
        var res = origPrimary.apply(this, arguments);
        if (targetHero) {
          openHeroWeaveWindow(targetHero);
        }
        return res;
      };
    }

    /* 5D. ESO-Style Auto-Attack Animation-Cancel Weaving on castSkill (OQ-V86-02) */
    var origCastSkill = CWP.castSkill;
    if (typeof origCastSkill === 'function') {
      CWP.castSkill = function (hero, skillId, opts) {
        coreState.world = this;
        var h = hero || (this.getLocalHero ? this.getLocalHero() : null);
        if (!h || !skillId) return origCastSkill.apply(this, arguments);

        var sk = (this.getEffectiveSkillForHero ? this.getEffectiveSkillForHero(h, skillId) : null) ||
          (Eng.SKILL_MAP ? Eng.SKILL_MAP.get(skillId) : null);
        var isUlt = !!(sk && (sk.isUltimate || sk.slotIndex === 4));

        /* 1. Cancel leftover basic-attack swing recovery lock so skill never drops input mid-auto-attack! */
        if (h.actionState && !h.pendingCast) {
          var stKind = String(h.actionState.kind || h.actionState.type || h.actionState.mode || '').toUpperCase();
          if (stKind.indexOf('ULT') === -1 && stKind.indexOf('STUN') === -1) {
            if (typeof h.actionState.timer === 'number') h.actionState.timer = 0;
          }
        }

        var hadWeaveBeat = !isUlt && (
          (h.__v086WeaveWindow !== undefined && h.__v086WeaveWindow > 0) ||
          (h.weaveTimer !== undefined && h.weaveTimer > 0) ||
          (h.weaveWindow !== undefined && h.weaveWindow > 0)
        );

        /*Temporarily boost hero power during active Weave Cancel (+15% Weave Surge;
         * Sanctum Cleric remains strictly 0.0 enemy offensive damage per DEC-007!) */
        var isCleric = (h.classId === 'sanctum_cleric');
        var savedAtk = h.atk;
        var savedHealPower = h.healPower;
        if (hadWeaveBeat) {
          if (!isCleric && typeof h.atk === 'number') {
            h.atk = Math.round(h.atk * 1.15);
          }
          if (typeof h.healPower === 'number') {
            h.healPower = Math.round(h.healPower * 1.15);
          }
        }

        var castRes;
        try {
          castRes = origCastSkill.apply(this, arguments);
        } finally {
          if (hadWeaveBeat) {
            if (savedAtk !== undefined) h.atk = savedAtk;
            if (savedHealPower !== undefined) h.healPower = savedHealPower;
          }
        }

        /* 2. OQ-V86-02: Standard Class & Weapon skills (Slots 1-4) snap out in ~0.08s-0.12s
         *    (canceling basic swing recovery), while Ultimates (Slot 5) keep 0.9s+ wind-ups! */
        if (!isUlt && h.pendingCast && typeof h.pendingCast.remaining === 'number') {
          var snapSec = hadWeaveBeat ? 0.08 : 0.12;
          if (h.pendingCast.remaining > snapSec) {
            h.pendingCast.remaining = snapSec;
            if (typeof h.pendingCast.total === 'number') h.pendingCast.total = snapSec;
            if (typeof h.pendingCast.duration === 'number') h.pendingCast.duration = snapSec;
          }
        }
        if (!isUlt && h.actionState && typeof h.actionState.timer === 'number' && h.actionState.timer > 0.22) {
          h.actionState.timer = 0.20;
        }

        /* 3. Reward ESO Weave Cancel: +4 Resource Sustain + Golden Heartbeat Snap + Clean Next Auto-Attack Beat */
        if (hadWeaveBeat && castRes !== false) {
          h.__v086WeaveWindow = 0;
          h.__v086WeaveSurgeSec = 1.25;
          var maxRes = Number(h.maxResource) || 100;
          h.resource = Math.min(maxRes, (Number(h.resource) || 0) + 4);

          /* Queue next auto-attack swing smoothly ~0.78s after the weaved skill */
          if (typeof h.basicCooldown === 'number') h.basicCooldown = Math.min(h.basicCooldown, 0.78);
          if (typeof h.attackCooldown === 'number') h.attackCooldown = Math.min(h.attackCooldown, 0.78);
          if (typeof h.autoAttackTimer === 'number') h.autoAttackTimer = Math.min(h.autoAttackTimer, 0.78);

          if (h.isLocal) {
            flashWeaveCancelFeedback(skillId, isCleric);
          }
        }

        return castRes;
      };
    }
  }

  function bootV086Core() {
    installCoreEnginePatches();
    injectCoreV086Styles();
    mountStartMenuGoldLogo();
    bindStartMenuClassDelegation();
    bindSmoothTurntableInertia();
    ensureWeaveBadge();
    requestAnimationFrame(stepTurntableInertiaAndWeaveUi);
  }

  installCoreEnginePatches();

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(bootV086Core, 0);
      });
    } else {
      setTimeout(bootV086Core, 0);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
