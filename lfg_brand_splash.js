/* ============================================================================
 * LOOKING FOR GROUP (LFG) - PRODUCER BOOT SPLASH & FAVICON MODULE (v1.0 Phase 2.1)
 * File: lfg_brand_splash.js
 * Studio Identity: DEVELOPED BY ANYTING POSSIBLE (Open Frame & Breakout Prism)
 * Architecture: Crash-Safe Modular Overlay (DEC-105)
 * - Fixed quadratic Bezier path on letter 'O' in POSSIBLE so full circular arc renders.
 * - Extended holdDurationMs from 4750ms to 6750ms (+2.0 extra seconds per Video
 *   Feedback 4 follow-up) so viewers can comfortably read the studio credit & lockup.
 * - Supports Touch, Mouse Click, Keyboard (Space / Enter / Escape), and
 *   PS5 DualSense / Xbox Controller (Cross / A / Options / Start) skip after 0.8s.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_BRAND_SPLASH_APPLIED__) return;
  root.__LFG_BRAND_SPLASH_APPLIED__ = true;

  var ICON_PATH = './assets/Anyting_Possible_Icon_Mark_Dark.svg';

  function injectBrandFavicon() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.querySelector('link[data-ap-brand-icon="1"]')) return;

    var iconLink = document.createElement('link');
    iconLink.rel = 'icon';
    iconLink.type = 'image/svg+xml';
    iconLink.href = ICON_PATH;
    iconLink.setAttribute('data-ap-brand-icon', '1');
    document.head.appendChild(iconLink);

    var touchLink = document.createElement('link');
    touchLink.rel = 'apple-touch-icon';
    touchLink.href = ICON_PATH;
    touchLink.setAttribute('data-ap-brand-icon', '1');
    document.head.appendChild(touchLink);
  }

  function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('ap-boot-splash-styles')) return;

    var st = document.createElement('style');
    st.id = 'ap-boot-splash-styles';
    st.textContent = [
      '#ap-boot-splash {',
      '  position: fixed; inset: 0; z-index: 99999;',
      '  display: flex; flex-direction: column; align-items: center; justify-content: center;',
      '  background: radial-gradient(circle at 50% 50%, #101722 0%, #0A0E16 55%, #06080D 100%);',
      '  user-select: none; -webkit-user-select: none; cursor: pointer;',
      '  opacity: 1; transition: opacity 0.68s cubic-bezier(0.22, 1, 0.36, 1);',
      '  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;',
      '}',
      '#ap-boot-splash.ap-fade-out { opacity: 0; pointer-events: none; }',
      '.ap-splash-inner {',
      '  display: flex; flex-direction: column; align-items: center;',
      '  width: min(84vw, 540px); padding: 24px;',
      '}',
      '.ap-credit-row {',
      '  display: flex; align-items: center; gap: 14px; margin-bottom: 20px;',
      '  opacity: 0; transform: translateY(6px);',
      '  animation: apFadeUp 0.56s cubic-bezier(0.22, 1, 0.36, 1) 0.16s forwards;',
      '}',
      '.ap-credit-rule { width: 28px; height: 1px; background: #263040; }',
      '.ap-credit-label {',
      '  color: #94A3B8; font-size: clamp(10px, 1.35vw, 12.5px); font-weight: 700;',
      '  letter-spacing: 0.34em; text-transform: uppercase; padding-left: 0.34em;',
      '}',
      '.ap-logo-svg { width: 100%; height: auto; overflow: visible; }',
      '.ap-anim-frame { opacity: 0; animation: apSimpleFade 0.60s ease-out 0.28s forwards; }',
      '.ap-anim-prism {',
      '  opacity: 0; transform: translate(-10px, 16px);',
      '  animation: apPrismBreakout 0.72s cubic-bezier(0.16, 1, 0.3, 1) 0.42s forwards;',
      '}',
      '.ap-anim-divider { opacity: 0; animation: apSimpleFade 0.52s ease-out 0.50s forwards; }',
      '.ap-anim-wordmark {',
      '  opacity: 0; transform: translateX(-6px);',
      '  animation: apWordmarkReveal 0.66s cubic-bezier(0.22, 1, 0.36, 1) 0.54s forwards;',
      '}',
      '.ap-skip-hint {',
      '  position: absolute;',
      '  bottom: max(20px, env(safe-area-inset-bottom, 20px));',
      '  right: max(24px, env(safe-area-inset-right, 24px));',
      '  color: #64748B; font-size: 10.5px; font-weight: 600;',
      '  letter-spacing: 0.16em; text-transform: uppercase;',
      '  opacity: 0; animation: apSimpleFade 0.5s ease-out 1.25s forwards;',
      '}',
      '@keyframes apFadeUp { to { opacity: 1; transform: translateY(0); } }',
      '@keyframes apSimpleFade { to { opacity: 1; } }',
      '@keyframes apPrismBreakout { to { opacity: 1; transform: translate(0, 0); } }',
      '@keyframes apWordmarkReveal { to { opacity: 1; transform: translateX(0); } }',
      '@media (prefers-reduced-motion: reduce) {',
      '  .ap-credit-row, .ap-anim-frame, .ap-anim-prism, .ap-anim-divider, .ap-anim-wordmark {',
      '    animation: none !important; opacity: 1 !important; transform: none !important;',
      '  }',
      '}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function mountProducerSplash(options) {
    if (typeof document === 'undefined' || !document.body) return;
    if (document.getElementById('ap-boot-splash')) return;

    var opts = options || {};
    /* +2.0 additional seconds added per Video Feedback 4 (4750ms -> 6750ms) */
    var holdDurationMs = typeof opts.durationMs === 'number' ? opts.durationMs : 6750;
    var minSkipDelayMs = 800;

    injectBrandFavicon();
    injectStyles();

    var overlay = document.createElement('div');
    overlay.id = 'ap-boot-splash';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-label', 'Developed by Anyting Possible');

    overlay.innerHTML = [
      '<div class="ap-splash-inner">',
      '  <div class="ap-credit-row">',
      '    <span class="ap-credit-rule"></span>',
      '    <span class="ap-credit-label">Developed By</span>',
      '    <span class="ap-credit-rule"></span>',
      '  </div>',
      '  <svg class="ap-logo-svg" xmlns="http://www.w3.org/2000/svg" viewBox="36 38 407 104" aria-hidden="true">',
      '    <g transform="translate(40, 47.78)">',
      '      <path class="ap-anim-frame" fill="#F8FAFC" d="M 0.00,12.00 L 40.10,12.00 L 33.01,23.50 L 11.50,23.50 L 11.50,72.50 L 60.50,72.50 L 60.50,40.54 L 72.00,21.89 L 72.00,84.00 L 0.00,84.00 Z"/>',
      '      <path class="ap-anim-prism" fill="#2DD4BF" d="M 57.00,0.00 L 76.00,0.00 L 39.00,60.00 L 20.00,60.00 Z"/>',
      '    </g>',
      '    <line class="ap-anim-divider" x1="146" y1="47.7" x2="146" y2="131.8" stroke="#263040" stroke-width="1.5"/>',
      '    <g class="ap-anim-wordmark">',
      '      <path fill="#2DD4BF" d="M211.80 87.50L204.72 87.50Q203.53 87.50 202.81 86.95Q202.08 86.39 201.70 85.53L199.38 78.67L184.42 78.67L182.10 85.53Q181.80 86.28 181.03 86.89Q180.26 87.50 179.13 87.50L172.00 87.50L187.23 48.16L196.57 48.16L211.80 87.50ZM186.52 72.46L197.27 72.46L193.65 61.69Q193.25 60.66 192.78 59.28Q192.33 57.88 191.87 56.26Q191.44 57.91 190.99 59.32Q190.55 60.72 190.14 61.74L186.52 72.46Z"/><path fill="#F8FAFC" d="M219.11 48.16Q219.70 48.16 220.10 48.21Q220.51 48.27 220.83 48.42Q221.16 48.57 221.45 48.84Q221.75 49.11 222.13 49.56L240.82 73.19Q240.71 72.06 240.65 71.00Q240.60 69.92 240.60 68.98L240.60 48.16L248.65 48.16L248.65 87.50L243.89 87.50Q242.84 87.50 242.13 87.16Q241.41 86.83 240.71 85.99L222.15 62.55Q222.24 63.58 222.29 64.57Q222.35 65.55 222.35 66.41L222.35 87.50L214.30 87.50L214.30 48.16L219.11 48.16L219.11 48.16Z"/><path fill="#F8FAFC" d="M278.41 72.54L278.41 87.50L269.28 87.50L269.28 72.54L255.03 48.16L263.07 48.16Q264.26 48.16 264.94 48.72Q265.63 49.27 266.10 50.13L271.66 61.58Q272.36 62.93 272.91 64.10Q273.46 65.28 273.89 66.41Q274.30 65.25 274.84 64.08Q275.38 62.90 276.09 61.58L281.59 50.13Q281.78 49.78 282.05 49.43Q282.32 49.08 282.68 48.80Q283.05 48.51 283.52 48.34Q283.99 48.16 284.56 48.16L292.66 48.16L278.41 72.54Z"/><path fill="#F8FAFC" d="M326.31 48.16L326.31 55.40L315.24 55.40L315.24 87.50L306.11 87.50L306.11 55.40L295.04 55.40L295.04 48.16L326.31 48.16Z"/><path fill="#2DD4BF" d="M343.90 87.50L334.72 87.50L334.72 48.16L343.90 48.16L343.90 87.50Z"/><path fill="#F8FAFC" d="M360.53 48.16Q361.12 48.16 361.52 48.21Q361.93 48.27 362.25 48.42Q362.58 48.57 362.87 48.84Q363.17 49.11 363.55 49.56L382.24 73.19Q382.13 72.06 382.07 71.00Q382.02 69.92 382.02 68.98L382.02 48.16L390.07 48.16L390.07 87.50L385.31 87.50Q384.26 87.50 383.54 87.16Q382.83 86.83 382.13 85.99L363.57 62.55Q363.66 63.58 363.71 64.57Q363.77 65.55 363.77 66.41L363.77 87.50L355.72 87.50L355.72 48.16L360.53 48.16L360.53 48.16Z"/><path fill="#F8FAFC" d="M434.77 83.72Q431.74 85.93 428.32 86.93Q424.91 87.93 421.18 87.93Q416.32 87.93 412.34 86.41Q408.36 84.88 405.52 82.20Q402.69 79.51 401.14 75.82Q399.61 72.14 399.61 67.82Q399.61 63.42 401.07 59.73Q402.53 56.05 405.23 53.37Q407.95 50.70 411.80 49.21Q415.65 47.73 420.40 47.73Q422.86 47.73 425.02 48.13Q427.18 48.54 429.00 49.24Q430.82 49.94 432.34 50.91Q433.85 51.89 435.04 53.02L432.39 57.04Q431.77 57.99 430.78 58.20Q429.80 58.42 428.66 57.72Q427.58 57.07 426.62 56.60Q425.66 56.13 424.67 55.83Q423.67 55.53 422.56 55.40Q421.45 55.26 420.08 55.26Q417.51 55.26 415.46 56.17Q413.41 57.07 411.96 58.72Q410.52 60.36 409.73 62.68Q408.95 64.98 408.95 67.82Q408.95 70.95 409.82 73.38Q410.68 75.81 412.25 77.48Q413.84 79.16 416.03 80.03Q418.24 80.91 420.91 80.91Q422.56 80.91 423.89 80.59Q425.23 80.26 426.50 79.72L426.50 73.76L422.62 73.76Q421.75 73.76 421.26 73.30Q420.78 72.84 420.78 72.14L420.78 67.11L434.77 67.11L434.77 83.72L434.77 83.72Z"/>',
      '      <path fill="#F8FAFC" d="M177.58 120.94L177.58 131.50L172.00 131.50L172.00 101.50L181.75 101.50Q184.76 101.50 186.96 102.20Q189.16 102.90 190.59 104.17Q192.02 105.44 192.72 107.20Q193.42 108.97 193.42 111.06Q193.42 113.24 192.69 115.06Q191.97 116.87 190.51 118.18Q189.06 119.48 186.87 120.21Q184.68 120.94 181.75 120.94L177.58 120.94ZM177.58 116.58L181.75 116.58Q183.29 116.58 184.43 116.20Q185.57 115.81 186.33 115.10Q187.09 114.38 187.46 113.36Q187.83 112.33 187.83 111.06Q187.83 109.86 187.46 108.88Q187.09 107.91 186.34 107.22Q185.59 106.54 184.45 106.17Q183.31 105.81 181.75 105.81L177.58 105.81L177.58 116.58Z"/><path fill="#F8FAFC" d="M234.99 116.50Q234.99 119.80 233.90 122.61Q232.81 125.42 230.82 127.47Q228.83 129.53 226.02 130.68Q223.22 131.83 219.80 131.83Q216.39 131.83 213.59 130.68Q210.79 129.53 208.79 127.47Q206.78 125.42 205.68 122.61Q204.59 119.80 204.59 116.50Q204.59 113.20 205.68 110.39Q206.78 107.57 208.79 105.52Q210.79 103.47 213.59 102.32Q216.39 101.17 219.80 101.17Q222.08 101.17 224.09 101.70Q226.10 102.22 227.78 103.19Q229.47 104.15 230.80 105.53Q232.15 106.91 233.08 108.62Q234.01 110.32 234.50 112.31Q234.99 114.30 234.99 116.50ZM229.28 116.50Q229.28 114.03 228.61 112.07Q227.95 110.11 226.72 108.74Q225.51 107.37 223.75 106.64Q222.00 105.91 219.80 105.91Q217.59 105.91 215.84 106.64Q214.09 107.37 212.85 108.74Q211.62 110.11 210.95 112.07Q210.29 114.03 210.29 116.50Q210.29 118.97 210.95 120.93Q211.62 122.89 212.85 124.25Q214.09 125.61 215.84 126.33Q217.59 127.06 219.80 127.06Q222.00 127.06 223.75 126.33Q225.51 125.61 226.72 124.25Q227.95 122.89 228.61 120.93Q229.28 118.97 229.28 116.50Z"/><path fill="#F8FAFC" d="M266.96 106.95Q266.71 107.39 266.43 107.59Q266.15 107.78 265.74 107.78Q265.30 107.78 264.79 107.46Q264.28 107.14 263.58 106.75Q262.88 106.35 261.93 106.03Q260.99 105.71 259.70 105.71Q258.54 105.71 257.66 105.99Q256.79 106.27 256.20 106.77Q255.61 107.26 255.32 107.96Q255.03 108.66 255.03 109.49Q255.03 110.54 255.62 111.25Q256.22 111.96 257.19 112.46Q258.16 112.95 259.41 113.34Q260.65 113.74 261.96 114.19Q263.27 114.63 264.52 115.22Q265.76 115.81 266.73 116.72Q267.71 117.62 268.30 118.93Q268.89 120.23 268.89 122.10Q268.89 124.13 268.19 125.91Q267.50 127.68 266.16 129.00Q264.83 130.32 262.89 131.08Q260.96 131.83 258.47 131.83Q257.05 131.83 255.65 131.55Q254.26 131.27 252.99 130.75Q251.71 130.24 250.59 129.51Q249.47 128.78 248.60 127.89L250.24 125.21Q250.44 124.92 250.78 124.73Q251.11 124.53 251.48 124.53Q252.00 124.53 252.60 124.96Q253.21 125.38 254.04 125.90Q254.87 126.42 255.98 126.84Q257.08 127.27 258.64 127.27Q261.03 127.27 262.33 126.14Q263.64 125.00 263.64 122.89Q263.64 121.71 263.05 120.96Q262.46 120.21 261.48 119.70Q260.51 119.19 259.26 118.84Q258.02 118.49 256.73 118.08Q255.44 117.66 254.20 117.08Q252.95 116.50 251.98 115.56Q251.00 114.63 250.41 113.23Q249.82 111.83 249.82 109.78Q249.82 108.14 250.48 106.58Q251.13 105.02 252.38 103.82Q253.62 102.62 255.44 101.89Q257.27 101.17 259.64 101.17Q262.29 101.17 264.53 102.00Q266.77 102.83 268.35 104.32L266.96 106.95Z"/><path fill="#F8FAFC" d="M301.40 106.95Q301.16 107.39 300.87 107.59Q300.59 107.78 300.18 107.78Q299.74 107.78 299.23 107.46Q298.73 107.14 298.02 106.75Q297.32 106.35 296.37 106.03Q295.43 105.71 294.14 105.71Q292.98 105.71 292.11 105.99Q291.24 106.27 290.65 106.77Q290.06 107.26 289.77 107.96Q289.47 108.66 289.47 109.49Q289.47 110.54 290.06 111.25Q290.66 111.96 291.63 112.46Q292.61 112.95 293.85 113.34Q295.10 113.74 296.41 114.19Q297.72 114.63 298.96 115.22Q300.21 115.81 301.18 116.72Q302.15 117.62 302.74 118.93Q303.34 120.23 303.34 122.10Q303.34 124.13 302.64 125.91Q301.94 127.68 300.61 129.00Q299.27 130.32 297.34 131.08Q295.41 131.83 292.92 131.83Q291.49 131.83 290.10 131.55Q288.71 131.27 287.43 130.75Q286.15 130.24 285.03 129.51Q283.92 128.78 283.04 127.89L284.68 125.21Q284.89 124.92 285.22 124.73Q285.55 124.53 285.93 124.53Q286.45 124.53 287.05 124.96Q287.65 125.38 288.48 125.90Q289.31 126.42 290.42 126.84Q291.53 127.27 293.09 127.27Q295.47 127.27 296.77 126.14Q298.08 125.00 298.08 122.89Q298.08 121.71 297.49 120.96Q296.90 120.21 295.93 119.70Q294.95 119.19 293.71 118.84Q292.46 118.49 291.17 118.08Q289.89 117.66 288.64 117.08Q287.40 116.50 286.42 115.56Q285.45 114.63 284.86 113.23Q284.27 111.83 284.27 109.78Q284.27 108.14 284.92 106.58Q285.58 105.02 286.82 103.82Q288.07 102.62 289.89 101.89Q291.72 101.17 294.08 101.17Q296.74 101.17 298.97 102.00Q301.22 102.83 302.80 104.32L301.40 106.95Z"/><path fill="#F8FAFC" d="M325.47 131.50L319.87 131.50L319.87 101.50L325.47 101.50L325.47 131.50Z"/><path fill="#F8FAFC" d="M343.86 131.50L343.86 101.50L354.19 101.50Q357.14 101.50 359.23 102.06Q361.33 102.62 362.67 103.66Q364.00 104.69 364.63 106.17Q365.25 107.64 365.25 109.49Q365.25 110.54 364.94 111.51Q364.63 112.47 363.97 113.32Q363.32 114.15 362.31 114.84Q361.31 115.52 359.92 116.00Q366.11 117.39 366.11 122.68Q366.11 124.59 365.38 126.21Q364.65 127.83 363.26 129.00Q361.87 130.17 359.83 130.84Q357.81 131.50 355.19 131.50L343.86 131.50ZM349.44 118.34L349.44 127.14L355.08 127.14Q356.64 127.14 357.70 126.77Q358.76 126.40 359.39 125.77Q360.02 125.15 360.30 124.32Q360.58 123.49 360.58 122.56Q360.58 121.58 360.27 120.80Q359.96 120.02 359.30 119.48Q358.64 118.93 357.58 118.64Q356.53 118.34 355.06 118.34L349.44 118.34ZM349.44 114.48L353.88 114.48Q356.74 114.48 358.21 113.45Q359.67 112.41 359.67 110.15Q359.67 107.81 358.34 106.81Q357.01 105.81 354.19 105.81L349.44 105.81L349.44 114.48Z"/><path fill="#F8FAFC" d="M388.45 126.90L400.45 126.90L400.45 131.50L382.87 131.50L382.87 101.50L388.45 101.50L388.45 126.90Z"/><path fill="#F8FAFC" d="M435.04 101.50L435.04 105.94L421.71 105.94L421.71 114.26L432.21 114.26L432.21 118.55L421.71 118.55L421.71 127.04L435.04 127.04L435.04 131.50L416.11 131.50L416.11 101.50L435.04 101.50Z"/>',
      '    </g>',
      '  </svg>',
      '</div>',
      '<div class="ap-skip-hint">Tap / Space / A to Skip</div>'
    ].join('');

    document.body.appendChild(overlay);

    var finished = false;
    var startTime = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    var rafId = null;
    var timerId = null;

    function nowMs() {
      return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    }

    function dismissSplash() {
      if (finished) return;
      finished = true;
      if (rafId) cancelAnimationFrame(rafId);
      if (timerId) clearTimeout(timerId);
      root.removeEventListener('keydown', onKey);
      overlay.removeEventListener('pointerdown', onPointer);
      overlay.removeEventListener('touchstart', onPointer);
      overlay.classList.add('ap-fade-out');
      setTimeout(function () {
        if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
        if (typeof opts.onComplete === 'function') opts.onComplete();
      }, 680);
    }

    function trySkip() {
      if (nowMs() - startTime >= minSkipDelayMs) dismissSplash();
    }

    function onPointer() {
      trySkip();
    }

    function onKey(e) {
      if (!e) return;
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape') {
        trySkip();
      }
    }

    function pollGamepad() {
      if (finished) return;
      if (typeof navigator !== 'undefined' && navigator.getGamepads) {
        var pads = navigator.getGamepads();
        for (var i = 0; i < pads.length; i++) {
          var p = pads[i];
          if (!p || !p.buttons) continue;
          if ((p.buttons[0] && p.buttons[0].pressed) || (p.buttons[9] && p.buttons[9].pressed)) {
            trySkip();
            return;
          }
        }
      }
      rafId = requestAnimationFrame(pollGamepad);
    }

    overlay.addEventListener('pointerdown', onPointer, { passive: true });
    overlay.addEventListener('touchstart', onPointer, { passive: true });
    root.addEventListener('keydown', onKey);
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(pollGamepad);
    }
    timerId = setTimeout(dismissSplash, holdDurationMs);
  }

  root.runAnytingBootSplash = mountProducerSplash;

  function autoBootIfGamePage() {
    if (typeof document === 'undefined') return;
    var isGameDom = Boolean(
      document.getElementById('webgl-canvas') ||
      document.getElementById('pregame-start-screen') ||
      root.LFGEngine
    );
    if (isGameDom) {
      mountProducerSplash();
    }
  }

  if (typeof document !== 'undefined') {
    if (document.body && (document.getElementById('webgl-canvas') || document.getElementById('pregame-start-screen'))) {
      autoBootIfGamePage();
    } else if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', autoBootIfGamePage, { once: true });
    } else {
      autoBootIfGamePage();
    }
  }
})(typeof window !== 'undefined' ? window : this);
