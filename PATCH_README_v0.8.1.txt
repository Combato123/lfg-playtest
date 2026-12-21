LOOKING FOR GROUP (LFG) - PATCH v0.8.1 (ENGINE v3.4.0)
Astral Crucible & Sovereign Masteries (DEC-101..103) + Simulation Audit Hotfix Pack (DEC-104)
=============================================================================================

HOW TO APPLY ON TOP OF DRAFT_LFG_Complete_Playable_v0.8.0.zip:
1. Unzip DRAFT_LFG_Complete_Playable_v0.8.0.zip into your game folder.
2. Drop lfg_astral_crucible.js from this patch zip into that same root folder (beside index.html and lfg_render_hud.js).
3. In index.html, add one script tag immediately below <script src="lfg_render_hud.js"></script>:
   <script src="lfg_astral_crucible.js"></script>
4. Run your local static server (e.g. npx serve . or VS Code Live Server) or push to GitHub Pages.

WHAT THIS PATCH ADDS & FIXES:
- DEC-101..103 Astral Crucible & Sovereign Masteries (Champion System 3.0):
  * Account-Wide Lv. 50+ Astral Ranks (Ranks 1-60 Combat Cap; Ranks 61+ award Sovereign Prestige Seals).
  * 12 Role-Defining Sovereign Oaths (3 per class, equip up to 2 out of combat; Sanctum Cleric strictly 0.0 enemy damage).
  * 6 Always-On Six Lands Account Masteries including Rank 30 Anchor Weapon Sync & Rank 50 Anchor Full 5-Slot Armory Sync.
- DEC-104 Cross-Module Simulation & Gear/Skill Contradiction Fixes (BUG-81-01..11):
  * BUG-81-01: Exposes all 96 skills (10 Class + 7 Weapon per line), restores blank skill descriptions, and fixes Ultimate slotting in the Ability Tome.
  * BUG-81-02: Fixes TypeError crash on [Forge Class Weapon] when Bare Fists are equipped (cls.allowedWeapons) and Start Menu role labels.
  * BUG-81-03: Wires all 12 Three-Tier 5-Piece Gear Set procs (Overland, Dungeon, and Grand Trial) via activeFivePieceProcs so Overland sets no longer trigger Dungeon procs.
  * BUG-81-04: Fixes positional vs object callback signature on floating combat text (onFct) and 1-Tap [Equip Upgrade] loot toast (onLoot).
  * BUG-81-06..11: Fixes 3D .glb hero preload arity, teammate combat translucency fade arity, Boss Telegraph Warning Cast Bar (casterId/label), Pregame Origin & 2h Aether Surge cards, Settings Status Emblem Legend, Level-Sync toast readout, RoomClient status sync, and Courtyard 3D Vein Context Action Pill routing.
