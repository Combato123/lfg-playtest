LOOKING FOR GROUP (LFG) - PRODUCER BOOT SPLASH PATCH v0.8.4
Studio Credit: "DEVELOPED BY ANYTING POSSIBLE" (Open Frame & Breakout Prism)
Architecture: Crash-Safe Modular Overlay (DEC-105)
============================================================================

WHY THIS USES THE MODULAR OVERLAY (PROTECTING YOUR 64 KB index.html):
Your live `index.html` (v0.8.2, 64 KB) already loads `./lfg_audio_manager.js`
on startup. Using the exact same DEC-105 modular loader pattern as `v0.8.3`
lets the boot splash and dark prism favicon run automatically without risking
or overwriting any inline v0.8.2 scripts inside `index.html`.

OPTION A - ZERO-EDIT DROP-IN (RECOMMENDED FOR HTTP / LOCAL SERVER / GITHUB PAGES):
1. Keep `lfg_brand_splash.js` in `live_client_source/` (already uploaded to Drive).
2. Replace `lfg_audio_manager.js` in `live_client_source/` with the v0.8.4
   `lfg_audio_manager.js` from `DRAFT_LFG_v0.8.4_Brand_Splash_Patch.zip`.
   - Preserves 100% of your 14-track regional/boss crossfade, Seasonal DSP bus,
     and automatic `./lfg_qa_patch_v083.js` hotfix loader.
   - Automatically mounts the "DEVELOPED BY ANYTING POSSIBLE" animated dark
     boot splash + `./assets/Anyting_Possible_Icon_Mark_Dark.svg` tab icon
     (and stays a no-op when opening `lfg_soundboard_preview.html`).

OPTION B - ONE-LINE index.html TAG (WORKS ON BOTH HTTP AND DOUBLE-CLICK file://):
If you prefer leaving `lfg_audio_manager.js` (v0.8.3) untouched, add this single
line right above `</body>` in your local `index.html`:
  <script src="./lfg_brand_splash.js"></script>

CONTROLS & AUDIO UNLOCK SYNERGY:
- Auto-fades out smoothly after 2.75s into the 3D Pregame Hero Turntable.
- Players can skip after 0.30s via Mobile Touch, Mouse Click, Keyboard
  (Space / Enter / Escape), or PS5 / Xbox Controller (Cross / A / Start).
- Tapping or pressing a key to skip naturally passes through to `window` to
  unlock LFG's WebAudio / 14-track soundtrack right as the menu appears.
