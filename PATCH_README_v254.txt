LOOKING FOR GROUP (LFG) - ALPHA 1.0.0 CONSOLIDATED HOTFIX (?v=254)
Package: LFG_Alpha_1.0.0_v254_LagFix_Mechanics_HUD_Hotfix.zip
Architecture: Crash-Safe Modular Overlay (Replaces lfg_hotfix_v253.js -> lfg_hotfix_v254.js; Preserves 100% of localStorage & LFG2Z Cloud Cross-Saves)
================================================================================

FILES INCLUDED IN THIS DROP-IN PACKAGE:
1. index.html          - Updated cache-busted script & manifest tags (?v=254) + Early Background Timer Governor (coalesces 150ms/260ms legacy intervals to >=1100ms)
2. lfg_hotfix_v254.js  - Complete Steps 1A-2C consolidated runtime module (210.4 KB, pure 7-bit ASCII)
3. lfg_sw.js           - PWA Service Worker bumped to lfg-six-lands-pwa-v254 (purges ?v=236-?v=253 caches; leaves .mp3 Range streams un-intercepted)
4. manifest.json       - PWA Web App Manifest bumped to start_url ./index.html?v=254
5. PATCH_README_v254.txt - Deployment & verification guide

SUMMARY OF ALL 6 CONSOLIDATED MICRO-STEPS (?v=254):
- [Step 1A] Single Outermost FPS Gate, True Low (Zero-Lag) Mode & Zero-Flicker Lighting:
  * Replaces lfg_hotfix_v253.js with a single outermost RenderCoordinator3D.prototype.syncAndRender governor so skipped 60/120 Hz frames run zero JS, zero DOM queries, and zero Three.js traversals.
  * Adds a 1-tap [Low (Zero-Lag)] preset (30 FPS, 0.85x-1.0x DPR, 160 grass tufts, 135ms HUD tick) alongside [Smooth] and [High], removes mid-combat companion transparent material cloning/toggling (stopping mid-fight WebGL shader recompiles), locks HemisphereLight/Sun/Fill/Exposure property descriptors against brightness flicker, keeps scene.fog = null, and lifts the personal Hero Floor Crest to y + 0.115.
- [Step 1B] Enemy Rubber-Band Fix, Zero-GC Weapon/Staff Socket Stabilizer & Bottom-Center HUD Stack:
  * Neutralizes v243's coordinate-snapping hitstop rollback in favor of visual-only 3D mesh flinch + emissive flash and atomic x/prevX/__v242RoamX knockback updates.
  * Pre-allocates static Three.js scratch Euler/Quaternions once (zero per-frame GC churn) with damped single-arm staff cast pitch and pooled 3D spell bolts, pillars, and Sanctuary beams.
  * Locks the Video Feedback 19 Bottom-Center HUD Stack: Choir Zeal under Left Red HP, Choir Bell [X] under Right Blue Magicka / Green Stamina, Enemy/Boss HP Strip directly above vitals, and Notifications (#combat-toast) right above the Enemy/Boss HP Strip.
- [Step 1C] Sentinel-Locked Gear Drawer, Accurate Weapon Base Pwr vs Bonus Stats, Lv. 5 Ults & Throttled Controller Wake:
  * Guards #gd-equipped-slots and #gd-bag-list with data-v254-owned="1" sentinels (replacing 1s background inventory loops), separates Weapon Base Pwr / Base Mend from +Bonus stats, preserves cross-class weapon ownership for House Vault stashing, keeps cloth armor nouns, auto-slots Lv. 5 Ultimates, kicks first-input music, and polls PS5/Xbox controllers strictly on the throttled HUD tick.
- [Step 2A] Bar-Swap "Set & Detonate" Synergy & Reactive TERA-Style [CHAIN] Pop-Ups:
  * Non-Ult skills stamp a 5.5s 3D Oath Mark (or Grace Mark on Cleric) that detonates when a skill lands from the opposite bar (AoE shockwave + +20 Posture + +10 Resource on DPS/Tank; +18% Party Sanctuary Barrier + +14 Magicka on Cleric; +1 Bell Charge).
  * Arms #tera-chain-btn ([C] / [F]-in-combat / Controller Triangle-Y / Tap) for 3.1s at 0 Resource cost on Telegraph Evade/Perfect Guard (COUNTER-STRIKE!), 3rd-Hit Finisher (FINISHER CHAIN!), and Posture Topple (PUNISH TOPPLE!).
- [Step 2B] Bash/Skill Interrupts, 3D Topple Kneel + Auto-Vacuuming Motes & Role Passives / Set Procs:
  * Block+Attack (Shield/Staff Bash), CC/Pull/Ward skills, and Choir Bell interrupt channeling/telegraph-winding enemies (INTERRUPTED! + +34 Posture + 2.8s Off-Balance +25% DMG; +10% Party Mend on Cleric).
  * Toppled enemies kneel in 3D with a molten-gold [EXPOSED 1.5x!] target bar and drop pooled auto-vacuuming 3D Vitality/Resource Motes (+7% HP & +14 Resource).
  * Adds Vanguard Iron Resolve stacks, Magus Astral Resonance Twin-Star procs, Skirmisher Flank +22% strikes, Cleric Golden Aegis overheal shields + Choir Haste (strict 0.0 enemy dmg), and visible 2pc/3pc/5pc Set Bonus proc badges.
- [Step 2C] Six Lands Friends & Recent Adventurers Roster + PWA ?v=254 Cache Sync:
  * Upgrades #v14-friends-roster-card on Start Screen and mounts #v254-lobby-friends-roster in Co-Op Modal with auto-logged human peers + 4-letter Room Codes, [+ Add] friend bookmarking, 1-tap [CODE] room join, [Invite] (?room=CODE) link copy, and ?room=CODE URL prefill.

DEPLOYMENT TO GITHUB PAGES / STATIC HOST:
Drop index.html, lfg_hotfix_v254.js, lfg_sw.js, and manifest.json into your root game directory (beside lfg_engine.js, lfg_alpha_v245.js, and lfg_hotfix_v252.js) and commit/push to your live branch.
