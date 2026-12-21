# Looking for Group — 14-Track Audio Sync Guide (`lfg_audio_manager.js` v0.1)

## 1. Zero-Conflict Architecture
- `lfg_engine.js` remains **100% untouched**.
- All 14 `.mp3` files inside `04_active_work/audio/` keep their **exact downloaded filenames** (zero manual renaming needed).
- Copy the `audio/` folder and `lfg_audio_manager.js` into the root of your playable web build / GitHub Pages repo (`combato123.github.io`) next to `index.html`.

## 2. 3-Step Drop-In Wiring (Once Your Main Stage 05.5 Mechanics Pass Finishes)

### A. Load the Module in `index.html`
Add inside `index.html` before or alongside `lfg_render_hud.js`:
```html
<script type="module" src="./lfg_audio_manager.js?v=0.5.3"></script>
```

### B. Mount the Music Volume & Mute Slider Inside Settings (`lfg_render_hud.js`)
Inside your Settings drawer initialization:
```javascript
if (window.LFGAudio) {
  window.LFGAudio.mountSettingsControls(document.getElementById("settings-audio-slot"));
}
```

### C. Sync Game State Automatically (1 Line in HUD / Frame Loop)
Call once every ~250ms (or whenever zone / beat / combat / dialogue state changes):
```javascript
if (window.LFGAudio) {
  window.LFGAudio.syncFromGameState({
    isPregameMenu: uiState.isStartMenuOpen,
    zone: world.zone,                 // 'camp' | 'dungeon' | 'cave' | 'trial' | 'overland'
    regionId: world.regionId,         // 'REG_01_ASHENHOLD_BASIN' .. 'REG_06_TIDAL_HARBOR_REACH'
    instanceId: world.instanceId,     // 'D-01'..'D-15', 'C-01'..'C-12', 'GT-01'..'GT-04'
    beatIndex: world.beatIndex,       // 1..8 (Beats 2,4,6 -> Ambush Protocol; Beat 8 -> Named Boss Track)
    inCombat: world.inCombat,
    enemies: world.enemies,           // Auto-detects live mini-bosses & final bosses
    dialogueOpen: uiState.dialogueOpen
  });
}
```

## 3. Verified 14-Track Routing Table (`04_active_work/audio/`)
| Track ID | Exact `.mp3` File in `audio/` | Trigger Condition |
| :--- | :--- | :--- |
| `HUB_SAFE` | `Hearthside Sanctuary (a2e68b29).mp3` | Pregame Start Menu, `HUB_ASHENHOLD_CAMP`, `CITY_01..06`, Outposts |
| `WORLD_REG_01` | `Overworld Wanderlust (e44ec79e).mp3` | `REG_01_ASHENHOLD_BASIN` Overland & `D-01`/`D-03`/`D-15` Trash Beats |
| `WORLD_REG_02` | `Glass Dunes (47cfecd6).mp3` | `REG_02_QADIRAN_GLASS_WASTES` Overland & `D-02`/`D-09`/`D-14` Trash Beats |
| `WORLD_REG_03` | `Highland Ridge (ebeb3101).mp3` | `REG_03_STEPPE_SALT_HIGHLANDS` Overland & `D-04`/`D-05` Trash Beats |
| `WORLD_REG_04` | `Sunken Marsh Ziggurat (3094fb2d).mp3` | `REG_04_REED_FEN_LOWLANDS` Overland & `D-06`/`D-07`/`D-08` Trash Beats |
| `WORLD_REG_05` | `Glacial Terrace (6b140cc7).mp3` | `REG_05_FJORD_SUN_PASS` Overland & `D-10`/`D-11` Trash Beats |
| `WORLD_REG_06` | `Sunken Shrine (575ad702).mp3` | `REG_06_TIDAL_HARBOR_REACH` Overland & `D-12`/`D-13` Trash Beats |
| `BOSS_SUBBOSS_AMBUSH` | `Ambush Protocol (06f0191d).mp3` | Cave Mini-Bosses (`C-01`–`C-12`) & Dungeon Sub-Bosses (Beats 2, 4, 6) |
| `BOSS_CONSTRUCT_HORROR` | `Abyssal Protocol (43c45560).mp3` | *Crucible-Cast #4*, *Sahlira*, *Castellan Yaromir*, *Maelis & Breccan* |
| `BOSS_MAJOR_DUNGEON` | `Boss Battle (4fef1620).mp3` | *Arch-Prelate Malakor* (`D-01`), *High Cantor Malakai* (`D-03`), *Urad-Silt* (`D-06`) |
| `BOSS_ELEMENTAL_WARLORD` | `Warlord Reckoning (7133910c).mp3` | *Al-Miraj*, *Khagan Orin*, *Kouma-Faran*, *Jabir al-Laza*, *Nahas-Zul* |
| `BOSS_GLACIAL_TIDAL` | `Grand Finale (09ce38e8).mp3` | *Torvald*, *Qhari-Sonqo*, *Pelaros*, *Tsukiko*, `GT-03` *Jotun-Voss* |
| `BOSS_GRAND_TRIAL` | `Obsidian Sovereign (e885689c).mp3` | `GT-01` *Vael-Leviathan* & `GT-02` *Shahir al-Laza* |
| `BOSS_APEX_SOVEREIGN` | `Final Confrontation (82b6fd00).mp3` | `D-15` *The Pale Sovereign* & `GT-04` *The First-Bell Eidolon* |
