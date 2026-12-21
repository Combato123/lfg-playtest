LOOKING FOR GROUP (LFG) - QA HOTFIX PATCH v0.8.3 (BUG-82-01 .. BUG-82-08)
Crash-Safe Modular Overlay Patch (DEC-105)
=========================================================================

HOW IT LOADS AUTOMATICALLY IN live_client_source/ (ZERO index.html REWRITE NEEDED):
1. Drop `lfg_qa_patch_v083.js` and `lfg_audio_manager.js` (v0.8.3) into your
   game root folder (beside `index.html`, `lfg_engine.js`, and `lfg_astral_crucible.js`).
2. `lfg_audio_manager.js` automatically imports `./lfg_qa_patch_v083.js` on boot
   whenever `window.LFGEngine` is present (and stays a clean no-op when testing
   `lfg_soundboard_preview.html` standalone).
   (Optional: you can also load `<script src="lfg_qa_patch_v083.js"></script>`
   directly below `<script src="lfg_astral_crucible.js"></script>` in `index.html`.)

ALL 8 SIMULATED AUDIT BUGS RESOLVED:
- BUG-82-01 (Critical - Set-Forge): Replaces hardcoded 'CHEST' override on
  [Forge Missing Armor] with smart missing-slot detection across HEAD, SHOULDERS,
  CHEST, BREECHES, and SHOES (completing 5/5 Overland, Dungeon, and Grand Trial sets).
- BUG-82-02 (High - HOME Estate Exit & Sparring): Clears leftover telegraphs/ground
  zones on HOME entry, syncs AI companion physics coordinates to their Estate lounge
  spots so Friendly 1v1 Sparring never snaps bots outside the 19.2m cloister wall,
  adds a South Terrace Archway `Return to Ashenhold Courtyard [F]` Context Pill at
  (0, +17.6m), and updates the top-right toggle button label to `Courtyard` in HOME.
- BUG-82-03 (High - Double-Stacked 3D Mounts): Eliminates duplicate unanimated
  `entityGroup` mount mesh and +0.68m mid-air hover offset, hides mount on the
  Pregame 3D Turntable / in combat / inside Dungeons while preserving the HOME
  Stabled Mount Showcase, and auto-dismounts on Dungeon entry (DEC-049).
- BUG-82-04 (Medium - Hearth Rested Vigor): Context Action Pill `REST_HEARTH` now
  honors Astral Crucible Rank 20+ Wayfarer's Stride (4 charges) instead of
  overwriting down to 3 charges.
- BUG-82-05 (Medium - House Vault Off-Class Withdraw): Forces `equipNow = false`
  when withdrawing off-class relics from the Primary Estate House Vault so keepsakes
  move cleanly into the Unlimited Carry Bag.
- BUG-82-06 (Medium - Relic Inspector Armor Upgrade Deltas): Displays `+DEF, +HP`
  stat deltas on `Sync iLv` and `Temper` preview buttons for Armor items instead
  of `+0 ATK` on Ironclad Vanguard and 0.0-damage Sanctum Cleric armor.
- BUG-82-07 (Low - QA Starter Boost): Aligns button label to `+950 XP` and guards
  all `profile.resources` counters against `undefined` / `NaN` arithmetic.
- BUG-82-08 (Low - Furniture & Buttress Keep-Out): Enforces No-Build keep-out rings
  around the HOME Relic Armory Vault Chest (3.2, -5.2), Stabled Mount (6.8, 5.2),
  South Courtyard Exit (0, 17.8), and Spawn Pad (0, 7.2), and nudges the Courtyard
  Watcher NPC 0.40m clear of the Cathedral left buttress.
