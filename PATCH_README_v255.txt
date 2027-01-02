LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 CONSOLIDATED OVERHAUL (?v=255)
Produced by Anyting Possible (Jake Moran & Gemini)
Date: January 1, 2027
============================================================================

DROP-IN DEPLOYMENT FILES (100% SAVE-SAFE -- ZERO PLAYER WIPE):
1. index.html          (?v=255 asset query strings & <head> root loop governor)
2. lfg_hotfix_v255.js  (All 5 Phases 1A-2C consolidated runtime overhaul)
3. lfg_sw.js           (LFG_CACHE_NAME = 'lfg-six-lands-pwa-v255')
4. manifest.json       (start_url = './index.html?v=255')

SUMMARY OF ALL 5 PHASES INCLUDED IN ?v=255:
- Phase 1A (Root Loop Pacing, Low LOD Lock & Single-Deck Audio Mutex):
  * Root <head> requestAnimationFrame governor + background setInterval coalescer.
  * Descriptor-locked Low (14.5m/24.5m) skeletal LOD, distant roamer culling, and
    zero-GC scratch Vector3 screen projection.
  * Strict Single-Deck Audio Mutex preventing overlapping exploration/turntable tracks.
- Phase 1B (DOM De-Thrashing, 250ms Input Queue, Combat Cam & Radial Action-Bar):
  * No-op guards on retired hidden legacy DOM containers + dirty-checked status strips.
  * 250ms ability/attack input queue + 1.8m magnetic melee auto-step.
  * Smooth 3D combat camera pull-back (5.65m -> 6.85m) and conic radial cooldown sweep.
- Phase 2A (Visceral Combat Hit-Feel, Dark-Crimson Crests, Hold-ATK & Death Collapse):
  * Pooled dark-crimson 3D enemy threat crests, directional hit stagger, 3D slash sparks,
    camera micro-punch, and procedural WebAudio impact thump/crunch SFX.
  * 0.42s Hold-ATK Charged Guard-Break (+55% DMG, +32 Posture, +16 Resource; strict
    0.0 offensive enemy damage preserved on Sanctum Cleric -> +12% Party Mend).
  * 0.45s 3D Death Collapse pool (6 zero-leak husks).
- Phase 2B (Two-Shop Tome Split & 18-Estate Sticky Filter Bar):
  * Cleanly splits free in-game Artisan Workshop (Guild Tallies & Gold, +6 new 3D props)
    from optional cosmetic Sovereign Treasury (Schmeckles, Bundles & Charter Writs).
  * Pins a sticky [All] | [Owned] | [Tier] | [By Region] filter bar atop #estate-modal.
- Phase 2C (30-Monster Bestiary Chronicle, ??? Discovery Lock, COMPLETED Cap & PWA ?v=255):
  * Handcrafted multi-paragraph dark-medieval lore, tactics, spoils & SVG portraits
    for all 30 Six Lands monsters inside a clickable Illuminated Chronicle Modal.
  * Shrouds unseen monsters behind "???" until sighted or defeated, caps completed
    milestones cleanly at [COMPLETED], and bumps PWA cache to lfg-six-lands-pwa-v255.
