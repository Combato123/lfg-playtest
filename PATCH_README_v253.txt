LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 CONSOLIDATED HOTFIX (?v=253)
Package: LFG_Alpha_1.0.0_v253_Combat_NoFog_Gear_Hotfix.zip
Architecture: Crash-Safe Modular Overlay (Zero Save Wipe - Preserves localStorage & LFG2Z Cloud Saves)
================================================================================

FILES INCLUDED IN THIS HOTFIX DROP-IN PACKAGE:
1. index.html          - Updated cache-busted script & manifest tags (?v=253)
2. lfg_hotfix_v253.js  - Complete Steps 1-4 consolidated runtime module (122.1 KB, pure 7-bit ASCII)
3. lfg_sw.js           - PWA Service Worker bumped to lfg-six-lands-pwa-v253 (purges ?v=236-?v=252 caches)
4. manifest.json       - PWA Web App Manifest bumped to start_url ./index.html?v=253
5. PATCH_README_v253.txt - Deployment & verification guide

SUMMARY OF ALL 4 CONSOLIDATED STEPS (?v=253):
- [Step 1] Zero-Lag Complete 3D Fog Removal & 60 FPS Default Unlock:
  * Locks scene.fog = null across all regions and balances Hemisphere/Fill lighting + emerald grass palette.
  * Unlocks 60 FPS by default (frameIntervalMs = 0) while preserving manual 30/45/60 selector in Settings.
  * Adds Zero-Flash NPC Talk [F] prompt guard, Courtyard nameplate anti-overlap, and post-drawer/modal freeze release.
- [Step 2] Hero Identity Crest, 3D Spell Projectiles/Pillars, Weighty Combat & Bottom-Right Choir Bell:
  * Personal class-colored 3D Floor Presence Crest + forward chevron under your active hero only, 2.75m AI flank spacing, 45%-50% close-companion translucency in combat, and hidden full-HP ally bars (<85% HP threshold).
  * Pre-allocated 3D spell pool launching traveling elemental bolts (~25 m/s), 3.8m impact pillars, Sanctuary heal/chain beams, and expressive 0.44s-0.70s staff cast animations for Arcane Magus & Sanctum Cleric.
  * 3rd-hit Basic Combo Finisher (+35% surge, +12 Resource, +15 Posture; 0.0 enemy damage on Cleric -> +6% Party Sanctuary Mend), 0.85s Golden Weave Window, 60ms monster hitstop + white-gold hit-flash + knockback, and Telegraph Evade Crit (+15 Resource & 1.5x next attack/skill).
  * Interactive bottom-right Choir Bell button (0/3 -> 3/3 RING CHOIR BELL! [X] / Controller Square/X) + Choir Zeal (+15% Squad Power) pill.
- [Step 3] Authoritative 1-Tap Gear Equip (Blue/Purple), Cloth Nouns, Lv. 5 Ultimates & First-Input Music/Gamepad:
  * Fixes stale-DOM gear equip bug so Green, Blue, Purple, and Gold drops swap cleanly out of combat, hot-swap 3D rigs immediately, and live-refresh #gd-equipped-slots, #gd-bag-list, #gd-set-count, and #gd-inspector-card.
  * Converts heavy plate nouns on Arcane Magus & Sanctum Cleric items to authentic cloth nouns (Hood/Circlet, Mantle, Robes/Vestments, Trousers/Leggings, Boots/Sandals) with clean LEGS/BOOTS pills and no duplicate [BREECHES]/[SHOES] brackets.
  * Enforces Hero Lv. 5 Ultimate unlock & auto-slotting across all 4 classes and 8 weapons (scrubbing stale Lv. 6 labels).
  * Starts shuffled passive world music on first interaction and auto-wakes PS5 DualSense / Xbox controllers with connection toast, #gamepad-wake-pill status, and action-bar controller glyphs.
- [Step 4] Coordinated PWA Service Worker & Manifest Cache Invalidation (?v=253):
  * Enforces ./lfg_sw.js?v=253 registration and purges old PWA caches without touching player saves.

DEPLOYMENT TO GITHUB PAGES / STATIC HOST:
Drop index.html, lfg_hotfix_v253.js, lfg_sw.js, and manifest.json into your root game directory (beside lfg_engine.js, lfg_alpha_v245.js, and lfg_hotfix_v252.js) and push to your live branch.
