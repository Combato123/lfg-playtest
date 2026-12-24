/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STEP 10C: 52 HAND-CRAFTED 5-PIECE ROLE GEAR
 * SETS (13 PER HERO), LV.50 ASTRAL-60 SCALING, BALANCED 8% LOOT / 3X SHARDS,
 * SOVEREIGN TEMPERING SEALS, 7-DAY PERSONAL WEEKLY GRAND TRIAL LOCKOUTS &
 * PLAIN-ENGLISH ARMORY UX (VIDEO FEEDBACK 09)
 * File: lfg_gear_sets_52_v100.js
 * Architecture: Crash-Safe Modular Overlay (PB-GAME-POLISH-001, DEC-007, DEC-120)
 *
 * Implements All Step 10C Directives:
 * 1. 52 Iconic 5-Piece Role Gear Sets (13 Sets x 4 Heroes = 52 Total):
 * - 12 Overland & Cave Delve Sets (3 x 4 Heroes)
 * - 24 Regional 3-Dungeon Cluster Sets (6 Regional Clusters x 4 Heroes)
 * - 16 Pinnacle Weekly Grand Trial Raid Sets (4 Grand Trials x 4 Heroes),
 * each carrying an exclusive (3pc) Sovereign Raid Bonus + (5pc) Raid Proc!
 * - Strictly enforces DEC-007: ALL 13 Sanctum Cleric sets deal 0.0 offensive
 * enemy damage (100% restorative healing, barriers, cleanses, haste & sustain).
 * - Scales flat (3pc) & (5pc) values cleanly from Lv. 1 -> Lv. 50 ->
 * Lv. 50 * Astral 60 (Sovereign Cap).
 * 2. Earned Rarity Ladder, ~8% Overland Drop Rate, 3x Shards & Sovereign Seals:
 * - ~8% overland gear drop rate (strictly for your active hero class!) paired
 * with 3x Relic Shard deconstruct yields (+75 Green/Blue, +105 Epic Purple)
 * and 3x salvage materials/gold so crafting & Set Collection stay balanced.
 * - Overland Gear Only can be rarity-upgraded with standard Forge materials,
 * gated by Hero Level (Lv.15+ Blue, Lv.35+ Purple, Lv.50 Gold).
 * - Dungeon & Trial Boss Drops lock rarity to content difficulty:
 * * Normal Dungeon (Tier 0): Guaranteed Blue (Rare)
 * * Veteran Dungeon (Vet +1..+4): Guaranteed Purple (Epic)
 * * Apex Dungeon (Tier 3: Vet +5): Guaranteed Gold (Legendary) Armor or
 * Class Weapon + 1 Sovereign Tempering Seal (tempers Lv.50 Purple
 * Dungeon gear to Gold!)
 * * 4 Weekly Grand Trials (GT-01..GT-04): Personal 7-day lockout resetting
 * Monday 00:00 UTC -- 100% guaranteed Gold Raid Piece + 1 Sovereign Seal
 * on first weekly clear, and 25% Friend-Assist Gold chance + materials
 * when helping friends later that week!
 * 3. Plain-English Armory UX, Top Inspector [Equip] Button & Global Raw ID Scrub:
 * - Injects a direct [Equip Now] button (+ [Sovereign Seal -> Gold] button)
 * right inside the top #gd-inspector-card.
 * - Displays transparent 3-way Character Stats: Base + Item Stats + Set Bonus.
 * - Rewrites "3D Alloy & Crest" and "Reforge City Biome Affix" into plain
 * RPG English, and scrubs raw D-12 / D-01 / C-01 / GT-01 codes globally.
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
 'use strict';

 if (!root || root.__LFG_GEAR_SETS_52_V100_APPLIED__) return;
 root.__LFG_GEAR_SETS_52_V100_APPLIED__ = true;

 var s10c = {
 world: null,
 saveStore: null,
 setsRegistered: false,
 codexTierFilter: 'ALL', /* 'ALL' | 'OVERLAND' | 'DUNGEON' | 'GRAND_TRIAL' */
 codexRoleFilter: 'ACTIVE',
 lastInspectedItemId: '',
 bagCollapsed: true,
 activeBagSubTab: 'BAG',
 armoryDirty: true,
 potionCdUntilMs: 0,
 procCooldowns: {} /* heroId:setId -> nextReadyMs */
 };

 /* STEP 14B: 5 Collectible, Rare Class-Filtered Tactical Potions (Replaces Infinite Flask!) */
 var COLLECTIBLE_POTIONS_CATALOG = {
 POT_HEALTH: {
   potId: 'POT_HEALTH',
   name: 'Crimson Draught of Health',
   shortLbl: 'Health',
   rarity: 'COMMON_IRON',
   color: '#f87171',
   resourceFilter: 'ALL',
   goldPrice: 95,
   bossOnly: false,
   hpBase: 500, hpPerLv: 22, resGain: 0, regenSec: 0, buffPct: 0,
   desc: 'Restores +500 Base HP (+22/Lv). Usable by all 4 Heroes.'
 },
 POT_STAMINA: {
   potId: 'POT_STAMINA',
   name: 'Emerald Draught of Stamina',
   shortLbl: 'Stamina',
   rarity: 'RARE_BLUE',
   color: '#4ade80',
   resourceFilter: 'STAMINA',
   goldPrice: 135,
   bossOnly: false,
   hpBase: 0, hpPerLv: 0, resGain: 55, regenSec: 6, buffPct: 0,
   desc: 'Restores +55 Stamina + 6s Stamina Regen Surge (Vanguard & Skirmisher Only).'
 },
 POT_MAGICKA: {
   potId: 'POT_MAGICKA',
   name: 'Sapphire Draught of Magicka',
   shortLbl: 'Magicka',
   rarity: 'RARE_BLUE',
   color: '#60a5fa',
   resourceFilter: 'MAGICKA',
   goldPrice: 135,
   bossOnly: false,
   hpBase: 0, hpPerLv: 0, resGain: 55, regenSec: 6, buffPct: 0,
   desc: 'Restores +55 Magicka + 6s Magicka Regen Surge (Battle-Cleric & Magus Only).'
 },
 ELIXIR_VIGOR: {
   potId: 'ELIXIR_VIGOR',
   name: 'Sovereign Elixir of Vigor',
   shortLbl: 'Vigor Elixir',
   rarity: 'LEGENDARY_GOLD',
   color: '#facc15',
   resourceFilter: 'STAMINA',
   goldPrice: 0,
   bossOnly: true,
   hpBase: 375, hpPerLv: 18, resGain: 40, regenSec: 8, buffPct: 8,
   desc: 'Super-Rare Boss Hybrid: +375 HP (+18/Lv), +40 Stamina & +8% Power/Armor for 10s (Stamina Heroes & Co-Op Shareable).'
 },
 ELIXIR_RADIANCE: {
   potId: 'ELIXIR_RADIANCE',
   name: 'Sovereign Elixir of Radiance',
   shortLbl: 'Radiance Elixir',
   rarity: 'LEGENDARY_GOLD',
   color: '#fde047',
   resourceFilter: 'MAGICKA',
   goldPrice: 0,
   bossOnly: true,
   hpBase: 375, hpPerLv: 18, resGain: 40, regenSec: 8, buffPct: 8,
   desc: 'Super-Rare Boss Hybrid: +375 HP (+18/Lv), +40 Magicka & +8% Power/Ward for 10s (Magicka Heroes & Co-Op Shareable).'
 }
 };

 function isMagickaHeroClass(cid) {
   return cid === 'sanctum_cleric' || cid === 'arcane_magus';
 }

 function getAllowedPotionsForClass(cid) {
   var wantRes = isMagickaHeroClass(cid) ? 'MAGICKA' : 'STAMINA';
   return Object.keys(COLLECTIBLE_POTIONS_CATALOG)
     .map(function (k) { return COLLECTIBLE_POTIONS_CATALOG[k]; })
     .filter(function (pt) { return pt.resourceFilter === 'ALL' || pt.resourceFilter === wantRes; });
 }

 function ensurePotionPouchState(p, cid) {
   if (!p) return null;
   if (!p.potionCounts || typeof p.potionCounts !== 'object') {
     /* Starter kit: 3x Crimson Health Draughts + 1x Class Resource Draught */
     p.potionCounts = {
       POT_HEALTH: 3,
       POT_STAMINA: 1,
       POT_MAGICKA: 1,
       ELIXIR_VIGOR: 0,
       ELIXIR_RADIANCE: 0
     };
   }
   Object.keys(COLLECTIBLE_POTIONS_CATALOG).forEach(function (k) {
     if (!Number.isFinite(p.potionCounts[k]) || p.potionCounts[k] < 0) p.potionCounts[k] = 0;
   });
   if (!p.selectedPotionByClass || typeof p.selectedPotionByClass !== 'object') {
     p.selectedPotionByClass = {};
   }
   var allowed = getAllowedPotionsForClass(cid || p.activeClassId || 'ironclad_vanguard');
   var curSel = p.selectedPotionByClass[cid];
   var isValid = allowed.some(function (pt) { return pt.potId === curSel; });
   if (!isValid) {
     curSel = 'POT_HEALTH';
     p.selectedPotionByClass[cid] = curSel;
   }
   /* Auto-fallback to another owned allowed potion if current slot has 0 and another has > 0 */
   if ((p.potionCounts[curSel] || 0) <= 0) {
     var fallback = allowed.find(function (pt) { return (p.potionCounts[pt.potId] || 0) > 0; });
     if (fallback) p.selectedPotionByClass[cid] = fallback.potId;
   }
   return p.potionCounts;
 }

 function grantCollectiblePotionDrop(ss, cid, sourceTier) {
   if (!ss || !ss.profile) return null;
   var p = ss.profile;
   var actCid = cid || p.activeClassId || 'ironclad_vanguard';
   ensurePotionPouchState(p, actCid);
   var isMag = isMagickaHeroClass(actCid);
   var resPot = isMag ? 'POT_MAGICKA' : 'POT_STAMINA';
   var hybPot = isMag ? 'ELIXIR_RADIANCE' : 'ELIXIR_VIGOR';
   var grantedId = null;

   if (sourceTier === 'GRAND_TRIAL' || sourceTier === 'APEX_BOSS') {
     grantedId = hybPot;
   } else if (sourceTier === 'DUNGEON_BOSS' || sourceTier === 'GILDED_CHEST') {
     grantedId = (Math.random() < 0.48) ? hybPot : resPot;
   } else if (sourceTier === 'FIELD_BOSS') {
     grantedId = (Math.random() < 0.55) ? resPot : 'POT_HEALTH';
   } else {
     grantedId = (Math.random() < 0.38) ? resPot : 'POT_HEALTH';
   }
   p.potionCounts[grantedId] = (Number(p.potionCounts[grantedId]) || 0) + 1;
   s10c.armoryDirty = true;
   ss.save();
   return COLLECTIBLE_POTIONS_CATALOG[grantedId] || null;
 }

 function consumeActiveClassPotion(w, ss) {
   var world = w || resolveWorld();
   var store = ss || resolveSaveStore();
   if (!world || !store || !store.profile) return { ok: false, reason: 'Unavailable' };
   var p = store.profile;
   var lh = world.getLocalHero ? world.getLocalHero() : null;
   var cid = p.activeClassId || (lh && lh.classId) || 'ironclad_vanguard';
   ensurePotionPouchState(p, cid);

   var now = Date.now();
   if (now < (s10c.potionCdUntilMs || 0)) {
     var remS = Math.ceil((s10c.potionCdUntilMs - now) / 1000);
     showToast('Potion Cooldown (' + remS + 's remaining)!');
     return { ok: false, reason: 'Cooldown' };
   }
   var potId = p.selectedPotionByClass[cid] || 'POT_HEALTH';
   var spec = COLLECTIBLE_POTIONS_CATALOG[potId] || COLLECTIBLE_POTIONS_CATALOG.POT_HEALTH;
   var qty = Number(p.potionCounts[spec.potId]) || 0;
   if (qty <= 0) {
     showToast('Out of ' + spec.name + ' (x0)! Loot chests/bosses or restock Draughts in [Gear].');
     return { ok: false, reason: 'Empty' };
   }

   var cp = store.getClassProgress ? store.getClassProgress(cid) : { level: 1 };
   var lv = Math.max(1, Number(cp && cp.level) || 1);
   p.potionCounts[spec.potId] = Math.max(0, qty - 1);
   s10c.potionCdUntilMs = now + 15000;

   if (lh) {
     var hpGain = spec.hpBase > 0 ? Math.round(spec.hpBase + (lv - 1) * spec.hpPerLv) : 0;
     if (hpGain > 0) {
       lh.hp = Math.min(lh.maxHp || 1500, (Number(lh.hp) || 1) + hpGain);
     }
     if (spec.resGain > 0) {
       lh.resource = Math.min(lh.maxResource || 100, (Number(lh.resource) || 0) + spec.resGain);
     }
     if (spec.regenSec > 0) {
       lh.__v14PotionRegenUntilMs = now + spec.regenSec * 1000;
     }
     if (spec.buffPct > 0) {
       lh.__v14ElixirBuffUntilMs = now + 10000;
       var wardAmt = Math.round((lh.maxHp || 1400) * 0.14);
       lh.barrier = Math.max(Number(lh.barrier) || 0, wardAmt);
     }
     if (world.callbacks && world.callbacks.onFct) {
       var fctMsg = (hpGain > 0 ? ('+' + hpGain + ' HP ') : '') + (spec.resGain > 0 ? ('+' + spec.resGain + ' ' + (isMagickaHeroClass(cid) ? 'MAG' : 'STAM')) : '');
       world.callbacks.onFct({ x: lh.x, y: 1.82, z: lh.z, text: fctMsg.trim(), color: spec.color, kind: 'HEAL_BURST', sourceId: lh.id });
     }
     if (world.callbacks && world.callbacks.onSfx) world.callbacks.onSfx('HEAL_CHIME');
   }
   ensurePotionPouchState(p, cid);
   s10c.armoryDirty = true;
   store.save();
   syncHudPotionQuickslotButton();
   showToast('Drank ' + spec.name + ' (' + (p.potionCounts[spec.potId] || 0) + ' left)!');
   return { ok: true, potion: spec, remaining: p.potionCounts[spec.potId] || 0 };
 }

 function syncHudPotionQuickslotButton() {
   if (typeof document === 'undefined') return;
   var ss = resolveSaveStore();
   if (!ss || !ss.profile) return;
   var p = ss.profile;
   var cid = p.activeClassId || 'ironclad_vanguard';
   ensurePotionPouchState(p, cid);
   var potId = p.selectedPotionByClass[cid] || 'POT_HEALTH';
   var spec = COLLECTIBLE_POTIONS_CATALOG[potId] || COLLECTIBLE_POTIONS_CATALOG.POT_HEALTH;
   var qty = Number(p.potionCounts[spec.potId]) || 0;
   var remCd = Math.max(0, Math.ceil(((s10c.potionCdUntilMs || 0) - Date.now()) / 1000));

   var qBtn = document.getElementById('v100-quickslot-trigger-btn');
   if (qBtn) {
     if (!qBtn.__v14PotionBound) {
       qBtn.__v14PotionBound = true;
       var downAt = 0;
       qBtn.addEventListener('pointerdown', function () { downAt = Date.now(); }, true);
       qBtn.addEventListener('click', function (ev) {
         var heldMs = downAt ? (Date.now() - downAt) : 0;
         /* Short tap drinks the active collectible potion; long-press (>380ms) still opens Radial Quick-Wheel if desired */
         if (heldMs < 380) {
           ev.stopImmediatePropagation();
           ev.preventDefault();
           consumeActiveClassPotion(resolveWorld(), resolveSaveStore());
         }
       }, true);
     }
     var wantHtml = '<span style="font-size:8.6px;font-weight:900;color:' + (qty > 0 ? spec.color : '#94a3b8') + ';line-height:1.1;text-align:center;">' +
       (remCd > 0 ? (remCd + 's') : esc(spec.shortLbl)) +
       '<br><strong style="color:' + (qty > 0 ? '#fffbeb' : '#fca5a5') + ';font-size:9.8px;">x' + qty + '</strong></span>';
     if (qBtn.dataset.v14Html !== wantHtml) {
       qBtn.dataset.v14Html = wantHtml;
       qBtn.innerHTML = wantHtml;
       qBtn.style.opacity = qty > 0 ? '1' : '0.62';
       qBtn.title = spec.name + ' (x' + qty + ') -- Tap to Drink, Open [Gear] to switch potion';
     }
   }
 }

 /* Clean Lore Names for Raw Instance / Dungeon / Cave / Trial Codes */
 var CLEAN_PLACE_NAMES = {
 'C-01': 'Bell-Crypt Grotto',
 'C_01_BELL_CRYPT_GROTTO': 'Bell-Crypt Grotto',
 'C-02': 'Smoked-Copper Delve',
 'C_02_SMOKED_COPPER_DELVE': 'Smoked-Copper Delve',
 'C-03': 'Salt-Wind Cavern',
 'C_03_SALT_WIND_CAVERN': 'Salt-Wind Cavern',
 'C-04': 'Bog-Lantern Hollow',
 'C_04_BOG_LANTERN_HOLLOW': 'Bog-Lantern Hollow',
 'C-05': 'Hrim-Claw Ice Grotto',
 'C_05_HRIM_CLAW_GROTTO': 'Hrim-Claw Ice Grotto',
 'C-06': 'Corsair Tide-Cave',
 'C_06_CORSAIR_TIDE_CAVE': 'Corsair Tide-Cave',
 'C-07': 'Ash-Sluice Vault',
 'C-08': 'Glass-Kiln Hollow',
 'D-01': 'The Sunken Reliquary',
 'D_01_SUNKEN_RELIQUARY': 'The Sunken Reliquary',
 'D-02': 'Glass-Mirage Cistern',
 'D_02_SOLAR_CISTERN': 'Glass-Mirage Cistern',
 'D-03': 'Chantry of Silent Bells',
 'D_03_CHANTRY_SILENT_BELLS': 'Chantry of Silent Bells',
 'D-04': 'Fulgurite Crag Keep',
 'D_04_FULGURITE_CRAG_KEEP': 'Fulgurite Crag Keep',
 'D-05': 'Kurgan Storm Barrow',
 'D_05_KURGAN_STORM_BARROW': 'Kurgan Storm Barrow',
 'D-06': 'Songsmith Iron Ziggurat',
 'D_06_SONGSMITH_FOUNDRY': 'Songsmith Iron Ziggurat',
 'D-07': 'Sunken Fen Ziggurat',
 'D-08': 'Bell-Tower Catacombs',
 'D-09': 'Sun-Spire Undercroft',
 'D-10': 'Rime-Titan Bastion',
 'D_10_GLACIAL_BASTION': 'Frostbridge Glacial Bastion',
 'D-11': 'Pale-Pass Watchkeep',
 'D-12': 'Abyssal Sea-Bell Vault',
 'D_12_ABYSSAL_SEA_VAULT': 'Abyssal Sea-Bell Vault',
 'D-13': 'Tidal Reef Bastion',
 'D-14': 'Smoked-Copper Citadel',
 'D-15': 'First-Bell Cathedral',
 'GT-01': 'First-Bell Sanctum Raid',
 'GT_01_FIRST_BELL_SANCTUM': 'First-Bell Sanctum Raid',
 'GT-02': 'Qadiran Solar Astrolabe Raid',
 'GT_02_SOLAR_ASTROLABE': 'Qadiran Solar Astrolabe Raid',
 'GT-03': 'Rime-Titan Citadel Raid',
 'GT_03_RIME_TITAN_BASTION': 'Rime-Titan Citadel Raid',
 'GT-04': 'Eidolon Sovereign Apex Raid',
 'GT_04_EIDOLON_APEX': 'Eidolon Sovereign Apex Raid'
 };

 function scrubRawInstanceCodes(str) {
 if (!str) return '';
 var out = String(str);
 /* Replace known full tokens first */
 Object.keys(CLEAN_PLACE_NAMES).forEach(function (code) {
 if (out.indexOf(code) >= 0) {
 var escCode = code.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&');
 var rx = new RegExp('\\b' + escCode + '\\b\\s*[:\\-]?\\s*', 'g');
 var cleanLbl = CLEAN_PLACE_NAMES[code];
 out = out.replace(rx, function () {
 return out.toLowerCase().indexOf(cleanLbl.toLowerCase()) >= 0 ? '' : (cleanLbl + ' ');
 });
 }
 });
 /* Scrub any leftover bare D-12 / D12 / C-01 / GT-01 prefixes */
 out = out.replace(/\b(?:GT|D|C)-?\d{1,2}\b\s*[:\-]?\s*/g, '');
 return out.replace(/\s{2,}/g, ' ').trim();
 }

 function esc(s) {
 return String(s === undefined || s === null ? '' : s)
 .replace(/&/g, '&amp;')
 .replace(/</g, '&lt;')
 .replace(/>/g, '&gt;')
 .split('"').join('&quot;');
 }

 function resolveWorld() {
 if (s10c.world) return s10c.world;
 var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
 var c2 = root.LFGHybridEso && root.LFGHybridEso.state && root.LFGHybridEso.state.world;
 var c3 = root.LFGPhase2NextGen && root.LFGPhase2NextGen.state && root.LFGPhase2NextGen.state.world;
 var c4 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
 s10c.world = c1 || c2 || c3 || c4 || null;
 if (s10c.world && s10c.world.saveStore && !s10c.saveStore) {
 s10c.saveStore = s10c.world.saveStore;
 }
 return s10c.world;
 }

 function resolveSaveStore() {
 if (s10c.saveStore) return s10c.saveStore;
 var w = resolveWorld();
 if (w && w.saveStore) {
 s10c.saveStore = w.saveStore;
 return s10c.saveStore;
 }
 var s1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore;
 s10c.saveStore = s1 || null;
 return s10c.saveStore;
 }

 function showToast(msg) {
 if (typeof document === 'undefined' || !msg) return;
 var el = document.getElementById('combat-toast');
 if (!el) return;
 el.textContent = scrubRawInstanceCodes(msg);
 el.style.display = 'block';
 }

 function ensureStep10cProfileFields(ss) {
 if (!ss || !ss.profile) return null;
 var p = ss.profile;
 if (typeof p.sovereignTemperingSeals !== 'number' || !Number.isFinite(p.sovereignTemperingSeals)) {
 p.sovereignTemperingSeals = 0;
 }
 if (!p.weeklyTrialLockouts || typeof p.weeklyTrialLockouts !== 'object') {
 p.weeklyTrialLockouts = {}; /* trialKey -> mondayUtcEpochKey */
 }
 if (!p.relicCodex || typeof p.relicCodex !== 'object') {
 p.relicCodex = {};
 }
 if (typeof p.relicShards !== 'number' || !Number.isFinite(p.relicShards)) {
 p.relicShards = 75;
 }
 return p;
 }

 /* ==========================================================================
 * 1. CANONICAL 52 HAND-CRAFTED 5-PIECE ROLE GEAR SETS (13 PER HERO X 4)
 * 12 Overland/Cave + 24 Regional 3-Dungeon Clusters + 16 Grand Trials
 * Strictly 0.0 Offensive Enemy Damage on ALL 13 Sanctum Cleric Sets!
 * ========================================================================== */
 function mkSet(id, cls, tier, sourceName, regionKey, name, b3, p5) {
 var isCleric = (cls === 'sanctum_cleric');
 return {
 setId: id,
 classId: cls,
 setTier: tier, /* 'OVERLAND' | 'DUNGEON' | 'GRAND_TRIAL' */
 sourceLabel: sourceName,
 regionKey: regionKey,
 displayName: name,
 offensiveDamage: 0,
 threePiece: {
 displayName: b3.title,
 desc: b3.desc,
 hp: b3.hp || 0,
 atk: b3.atk || 0,
 def: b3.def || 0,
 res: b3.res || 0,
 regen: b3.regen || 0,
 critPct: b3.critPct || 0,
 raidBonusPct: tier === 'GRAND_TRIAL' ? (b3.raidPct || 8) : 0
 },
 fivePiece: {
 displayName: p5.title,
 desc: p5.desc,
 procKind: isCleric ? (p5.procKind || 'CLERIC_WARD_MEND') : (p5.procKind || 'ROLE_PROC'),
 cdSec: p5.cdSec || 7,
 scaleVal: p5.val || 18,
 offensiveDamage: 0
 }
 };
 }

 var ALL_52_ROLE_SETS = [
 /* ================= A. 12 OVERLAND & CAVE DELVE SETS (3 x 4) ================= */
 /* Ironclad Vanguard (Tank - 3 Overland/Cave) */
 mkSet('SET_OW_VG_01', 'ironclad_vanguard', 'OVERLAND', 'Ashenhold & Reed-Fen Overland', 'REG_01_ASHENHOLD_BASIN',
 'Sluice-Watch Iron Bulwark',
 { title: 'Warden Stone-Plate', desc: '+260 Max Health & +55 Armor', hp: 260, def: 55 },
 { title: 'Sluice-Gate Brace', desc: 'Blocking or taking melee hits wraps you in an Aegis Ward absorbing 12% Max HP (8s CD).', procKind: 'TANK_SELF_WARD', val: 12, cdSec: 8 }),
 mkSet('SET_OW_VG_02', 'ironclad_vanguard', 'OVERLAND', 'Steppe & Fjord Overland', 'REG_03_STEPPE_SALT_HIGHLANDS',
 'Halite-Crag Vanguard Aegis',
 { title: 'Salt-Forged Stamina', desc: '+24 Max Stamina & +60 Armor', res: 24, def: 60 },
 { title: 'Lodestone Stand', desc: 'Taunting or shield-slamming fractures +20 bonus Enemy Posture and refunds +10 Stamina (6s CD).', procKind: 'TANK_POSTURE_SUSTAIN', val: 20, cdSec: 6 }),
 mkSet('SET_OW_VG_03', 'ironclad_vanguard', 'OVERLAND', 'Six Lands Mini-Boss Caves', 'CAVE_DELVES',
 'Bell-Crypt Bastion Harness',
 { title: 'Crypt-Iron Vitality', desc: '+240 Max Health & +18 Physical Power', hp: 240, atk: 18 },
 { title: 'First-Bell Guard Ring', desc: 'Dropping below 65% Health pulses a 6m guard aura granting +14% Block Mitigation for 6s (10s CD).', procKind: 'TANK_PARTY_WARD', val: 14, cdSec: 10 }),

 /* Sanctum Cleric (Healer - 3 Overland/Cave | 0.0 Enemy Damage DEC-007!) */
 mkSet('SET_OW_CL_01', 'sanctum_cleric', 'OVERLAND', 'Ashenhold & Reed-Fen Overland', 'REG_01_ASHENHOLD_BASIN',
 'Silverwood Dew-Choir Vestments',
 { title: 'Canopy Grace', desc: '+24 Healing Power & +24 Max Magicka (0.0 Enemy Dmg)', atk: 24, res: 24 },
 { title: 'Dew-Leaf Cocoon', desc: 'Casting a heal wraps your lowest-HP teammate in a 12% Max HP Sanctuary barrier (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 12, cdSec: 7 }),
 mkSet('SET_OW_CL_02', 'sanctum_cleric', 'OVERLAND', 'Qadira & Thalassa Overland', 'REG_02_QADIRAN_GLASS_WASTES',
 'Oasis Sun-Aloe Sanctuary',
 { title: 'Purewater Recovery', desc: '+22 Healing Power & +16 Magicka Recovery (0.0 Enemy Dmg)', atk: 22, regen: 16 },
 { title: 'Aloe Font Renewal', desc: 'Direct triage heals restore +10 Stamina/Magicka to healed allies (0.0 Enemy Dmg, 6s CD).', procKind: 'CLERIC_ALLY_SUSTAIN', val: 10, cdSec: 6 }),
 mkSet('SET_OW_CL_03', 'sanctum_cleric', 'OVERLAND', 'Six Lands Mini-Boss Caves', 'CAVE_DELVES',
 'Lumen-Grotto Votive Robes',
 { title: 'Votive Resilience', desc: '+220 Max Health & +25 Healing Power (0.0 Enemy Dmg)', hp: 220, atk: 25 },
 { title: 'First-Candle Haste', desc: 'Shielding or cleansing allies trims your active healing cooldowns by 0.9s (0.0 Enemy Dmg, 8s CD).', procKind: 'CLERIC_CD_TRIM', val: 9, cdSec: 8 }),

 /* Arcane Magus (Magicka DPS - 3 Overland/Cave) */
 mkSet('SET_OW_MG_01', 'arcane_magus', 'OVERLAND', 'Qadira & Ashenhold Overland', 'REG_02_QADIRAN_GLASS_WASTES',
 'Glass-Mirage Solar Silk',
 { title: 'Qadiran Focus', desc: '+26 Magic Power & +26 Max Magicka', atk: 26, res: 26 },
 { title: 'Solar Mirage Flare', desc: 'Fire & Arcane skills ignite a solar cinder dealing +18% bonus Burning damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 18, cdSec: 6 }),
 mkSet('SET_OW_MG_02', 'arcane_magus', 'OVERLAND', 'Steppe & Fjord Overland', 'REG_03_STEPPE_SALT_HIGHLANDS',
 'Fulgurite Storm-Weaver',
 { title: 'Static Acuity', desc: '+4% Crit Chance & +22 Magic Power', critPct: 4, atk: 22 },
 { title: 'Salt-Lightning Arc', desc: 'Direct staff or spell hits arc static shock to nearby foes and refund +9 Magicka (6s CD).', procKind: 'DPS_RESOURCE_ARC', val: 16, cdSec: 6 }),
 mkSet('SET_OW_MG_03', 'arcane_magus', 'OVERLAND', 'Six Lands Mini-Boss Caves', 'CAVE_DELVES',
 'Smoked-Copper Kiln Regalia',
 { title: 'Kiln-Forged Will', desc: '+28 Magic Power & +14 Magicka Recovery', atk: 28, regen: 14 },
 { title: 'Molten Execute Surge', desc: 'Damaging a foe below 45% HP surges your Magic Power by +12% for 5s (8s CD).', procKind: 'DPS_EXEC_SURGE', val: 22, cdSec: 8 }),

 /* Shadow Skirmisher (Stamina DPS - 3 Overland/Cave) */
 mkSet('SET_OW_SK_01', 'shadow_skirmisher', 'OVERLAND', 'Ashenhold & Reed-Fen Overland', 'REG_01_ASHENHOLD_BASIN',
 'Briar-Road Outrider Leather',
 { title: 'Outrider Ferocity', desc: '+26 Physical Power & +26 Max Stamina', atk: 26, res: 26 },
 { title: 'Briar-Thorn Gouge', desc: 'Melee & javelin skills gouge deep Bleed stacks dealing +18% bonus physical damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 18, cdSec: 6 }),
 mkSet('SET_OW_SK_02', 'shadow_skirmisher', 'OVERLAND', 'Thalassa & Qadira Overland', 'REG_06_TIDAL_HARBOR_REACH',
 'Tide-Corsair Saboteur',
 { title: 'Corsair Precision', desc: '+4% Crit Chance & +15 Stamina Recovery', critPct: 4, regen: 15 },
 { title: 'Riposte of the Reach', desc: 'Roll-Dodging or gap-closing grants guaranteed Crit on your next strike and +10 Stamina (7s CD).', procKind: 'DPS_RESOURCE_ARC', val: 17, cdSec: 7 }),
 mkSet('SET_OW_SK_03', 'shadow_skirmisher', 'OVERLAND', 'Six Lands Mini-Boss Caves', 'CAVE_DELVES',
 'Bog-Lantern Viper Harness',
 { title: 'Fen-Stalker Edge', desc: '+28 Physical Power & +180 Max Health', atk: 28, hp: 180 },
 { title: 'Briar-Venom Leech', desc: 'Striking bleeding or poisoned foes mends 6% Max HP and sunders target armor (7s CD).', procKind: 'DPS_LIFESTEAL', val: 19, cdSec: 7 }),

 /* ================= B. 24 REGIONAL 3-DUNGEON CLUSTER SETS (6 x 4) ================= */
 /* Cluster 1: Ashenhold Reliquary Sanctums (The Sunken Reliquary, Chantry of Silent Bells, Bell-Tower Catacombs) */
 mkSet('SET_DNG_C1_VG', 'ironclad_vanguard', 'DUNGEON', 'Ashenhold Dungeons (Sunken Reliquary & Chantry)', 'CLUSTER_01_ASHENHOLD',
 'Reliquary Bell-warden Plate',
 { title: 'Sanctum Anvil', desc: '+340 Max Health & +75 Armor', hp: 340, def: 75 },
 { title: 'Toll of the Iron Bell', desc: 'Perfect Fury-Blocks & Taunts shockwave +28 Posture break and shield allies for 14% Max HP (8s CD).', procKind: 'TANK_PARTY_WARD', val: 14, cdSec: 8 }),
 mkSet('SET_DNG_C1_CL', 'sanctum_cleric', 'DUNGEON', 'Ashenhold Dungeons (Sunken Reliquary & Chantry)', 'CLUSTER_01_ASHENHOLD',
 'Silent-Chantry Seraph Vestments',
 { title: 'Chantry Benediction', desc: '+34 Healing Power & +32 Max Magicka (0.0 Enemy Dmg)', atk: 34, res: 32 },
 { title: 'Hymn of the Sunken Bell', desc: 'Party heals bloom a 8m golden sanctuary mending +18% bonus HP and purifying 1 debuff (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 18, cdSec: 7 }),
 mkSet('SET_DNG_C1_MG', 'arcane_magus', 'DUNGEON', 'Ashenhold Dungeons (Sunken Reliquary & Chantry)', 'CLUSTER_01_ASHENHOLD',
 'Chantry Astral Flame-Caller',
 { title: 'Reliquary Conduit', desc: '+36 Magic Power & +4% Crit Chance', atk: 36, critPct: 4 },
 { title: 'Resonant Bell-Pyre', desc: 'Weaving a skill after a basic attack erupts a sacred flame burst for +24% Magic damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 24, cdSec: 6 }),
 mkSet('SET_DNG_C1_SK', 'shadow_skirmisher', 'DUNGEON', 'Ashenhold Dungeons (Sunken Reliquary & Chantry)', 'CLUSTER_01_ASHENHOLD',
 'Reliquary Shadow-Stalker',
 { title: 'Catacomb Edge', desc: '+36 Physical Power & +4% Crit Chance', atk: 36, critPct: 4 },
 { title: 'Phantom Bell-Strike', desc: 'Weaving a skill after a basic swing triggers a shadow twin-strike for +24% Physical damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 24, cdSec: 6 }),

 /* Cluster 2: Qadiran Solar Vaults (Glass-Mirage Cistern, Smoked-Copper Citadel, Sun-Spire Undercroft) */
 mkSet('SET_DNG_C2_VG', 'ironclad_vanguard', 'DUNGEON', 'Qadiran Dungeons (Glass-Mirage Cistern & Citadel)', 'CLUSTER_02_QADIRA',
 'Smoked-Copper Bastion Mail',
 { title: 'Sun-Forged Carapace', desc: '+360 Max Health & +70 Armor', hp: 360, def: 70 },
 { title: 'Furnace Bulwark', desc: 'Taking heavy hits grants a 18% Max HP copper heat-shield and Weakens attackers by 12% (8s CD).', procKind: 'TANK_SELF_WARD', val: 18, cdSec: 8 }),
 mkSet('SET_DNG_C2_CL', 'sanctum_cleric', 'DUNGEON', 'Qadiran Dungeons (Glass-Mirage Cistern & Citadel)', 'CLUSTER_02_QADIRA',
 'Sun-Spire Chalice Regalia',
 { title: 'Solar Oasis Grace', desc: '+36 Healing Power & +20 Magicka Recovery (0.0 Enemy Dmg)', atk: 36, regen: 20 },
 { title: 'Overflowing Sun-Chalice', desc: 'Overhealing any ally converts into a 22% Max HP golden Mirage Barrier (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 22, cdSec: 7 }),
 mkSet('SET_DNG_C2_MG', 'arcane_magus', 'DUNGEON', 'Qadiran Dungeons (Glass-Mirage Cistern & Citadel)', 'CLUSTER_02_QADIRA',
 'Qadiran Sun-King Pyromancer',
 { title: 'Solar Inferno', desc: '+38 Magic Power & +34 Max Magicka', atk: 38, res: 34 },
 { title: 'Crown of Liquid Glass', desc: 'Fire & execute skills detonate a solar flare for +26% fire damage and +12 Magicka (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 26, cdSec: 6 }),
 mkSet('SET_DNG_C2_SK', 'shadow_skirmisher', 'DUNGEON', 'Qadiran Dungeons (Glass-Mirage Cistern & Citadel)', 'CLUSTER_02_QADIRA',
 'Dune-Viper Executioner',
 { title: 'Glass-Blade Lethality', desc: '+38 Physical Power & +34 Max Stamina', atk: 38, res: 34 },
 { title: 'Scorpion Finisher', desc: 'Striking enemies below 50% HP deals +26% venom-bleed execute damage and restores +12 Stamina (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 26, cdSec: 6 }),

 /* Cluster 3: Kurgan Storm Keeps (Fulgurite Crag Keep, Kurgan Storm Barrow, Halite Wind-Fortress) */
 mkSet('SET_DNG_C3_VG', 'ironclad_vanguard', 'DUNGEON', 'Steppe Dungeons (Fulgurite Crag Keep & Storm Barrow)', 'CLUSTER_03_STEPPE',
 'Thunder-Crag Monolith Plate',
 { title: 'Kurgan Granite', desc: '+350 Max Health & +22 Stamina Recovery', hp: 350, regen: 22 },
 { title: 'Magnetic Crag Pull', desc: 'Pulling or staggering enemies grants +20% Armor for 6s and +30 Boss Posture break (8s CD).', procKind: 'TANK_POSTURE_SUSTAIN', val: 30, cdSec: 8 }),
 mkSet('SET_DNG_C3_CL', 'sanctum_cleric', 'DUNGEON', 'Steppe Dungeons (Fulgurite Crag Keep & Storm Barrow)', 'CLUSTER_03_STEPPE',
 'Sky-Choir Wind-Mender',
 { title: 'Zephyr Serenity', desc: '+35 Healing Power & +35 Max Magicka (0.0 Enemy Dmg)', atk: 35, res: 35 },
 { title: 'Tailwind Benediction', desc: 'Group heals grant all 4 party members +14 Resource and +12% movement stride for 5s (0.0 Enemy Dmg, 8s CD).', procKind: 'CLERIC_ALLY_SUSTAIN', val: 14, cdSec: 8 }),
 mkSet('SET_DNG_C3_MG', 'arcane_magus', 'DUNGEON', 'Steppe Dungeons (Fulgurite Crag Keep & Storm Barrow)', 'CLUSTER_03_STEPPE',
 'Kurgan Tempest Archmage',
 { title: 'Stormlord Precision', desc: '+5% Crit Chance & +35 Magic Power', critPct: 5, atk: 35 },
 { title: 'Fulgurite Sky-Bolt', desc: 'Critical spell hits call down a Steppe thunderbolt for +25% AoE Shock damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 25, cdSec: 6 }),
 mkSet('SET_DNG_C3_SK', 'shadow_skirmisher', 'DUNGEON', 'Steppe Dungeons (Fulgurite Crag Keep & Storm Barrow)', 'CLUSTER_03_STEPPE',
 'Gale-Dragoon Lancer',
 { title: 'Sky-Spear Velocity', desc: '+5% Crit Chance & +35 Physical Power', critPct: 5, atk: 35 },
 { title: 'Sonic Lance Impact', desc: 'Gap-closers & spear/saber crits unleash a wind-shear wave for +25% AoE Physical damage (6s CD).', procKind: 'DPS_BONUS_BURST', val: 25, cdSec: 6 }),

 /* Cluster 4: Reedhaven Living-Iron Ziggurats (Songsmith Iron Ziggurat, Sunken Fen Foundry, Spore-Mire Ossuary) */
 mkSet('SET_DNG_C4_VG', 'ironclad_vanguard', 'DUNGEON', 'Reed-Fen Dungeons (Songsmith Iron Ziggurat & Foundry)', 'CLUSTER_04_REEDFEN',
 'Songsmith Living-Iron Aegis',
 { title: 'Self-Mending Alloy', desc: '+380 Max Health & +72 Armor', hp: 380, def: 72 },
 { title: 'Living-Iron Regrowth', desc: 'Blocking or casting a ward heals you for 10% Max HP and cleanses 1 affliction (7s CD).', procKind: 'TANK_SELF_WARD', val: 16, cdSec: 7 }),
 mkSet('SET_DNG_C4_CL', 'sanctum_cleric', 'DUNGEON', 'Reed-Fen Dungeons (Songsmith Iron Ziggurat & Foundry)', 'CLUSTER_04_REEDFEN',
 'World-Root Lifebinder',
 { title: 'Living-Root Bloom', desc: '+38 Healing Power & +260 Max Health (0.0 Enemy Dmg)', atk: 38, hp: 260 },
 { title: 'Grove of Undying Sap', desc: 'Sanctuary skills pulse a 20% Max HP bark-ward and mend allies over 5s (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 20, cdSec: 7 }),
 mkSet('SET_DNG_C4_MG', 'arcane_magus', 'DUNGEON', 'Reed-Fen Dungeons (Songsmith Iron Ziggurat & Foundry)', 'CLUSTER_04_REEDFEN',
 'Songsmith Resonance Magus',
 { title: 'Harmonic Resonance', desc: '+38 Magic Power & +20 Magicka Recovery', atk: 38, regen: 20 },
 { title: 'Ziggurat Arc-Pulse', desc: 'Every 3rd ability cast refunds +16 Magicka and boosts spell damage by +22% (6s CD).', procKind: 'DPS_RESOURCE_ARC', val: 22, cdSec: 6 }),
 mkSet('SET_DNG_C4_SK', 'shadow_skirmisher', 'DUNGEON', 'Reed-Fen Dungeons (Songsmith Iron Ziggurat & Foundry)', 'CLUSTER_04_REEDFEN',
 'Fen-Shadow Venomancer',
 { title: 'Nightshade Fang', desc: '+38 Physical Power & +20 Stamina Recovery', atk: 38, regen: 20 },
 { title: 'Mire-Lotus Detonation', desc: 'Applying Bleed or Venom triggers a toxic spore pop for +24% damage and +8% HP lifesteal (6s CD).', procKind: 'DPS_LIFESTEAL', val: 24, cdSec: 6 }),

 /* Cluster 5: Frostbridge Glacial Bastions (Frostbridge Glacial Bastion, Rime-Claw Vault, Pale-Pass Watchkeep) */
 mkSet('SET_DNG_C5_VG', 'ironclad_vanguard', 'DUNGEON', 'Fjord Dungeons (Frostbridge Glacial Bastion & Watchkeep)', 'CLUSTER_05_FJORD',
 'Frostbridge Rime-Steel Bulwark',
 { title: 'Glacial Bastion', desc: '+400 Max Health & +82 Armor', hp: 400, def: 82 },
 { title: 'Permafrost Wall', desc: 'Raising a shield coats the squad in Rime-Armor (+16% Max HP barrier & roots nearby flankers, 8s CD).', procKind: 'TANK_PARTY_WARD', val: 16, cdSec: 8 }),
 mkSet('SET_DNG_C5_CL', 'sanctum_cleric', 'DUNGEON', 'Fjord Dungeons (Frostbridge Glacial Bastion & Watchkeep)', 'CLUSTER_05_FJORD',
 'Aurora Bell-Choir Vestments',
 { title: 'Northern Starlight', desc: '+40 Healing Power & +36 Max Magicka (0.0 Enemy Dmg)', atk: 40, res: 36 },
 { title: 'Aurora Sanctuary Veil', desc: 'Clutch heals grant +24% Max HP crystalline barrier and trim party skill cooldowns by 1.0s (0.0 Enemy Dmg, 8s CD).', procKind: 'CLERIC_CD_TRIM', val: 24, cdSec: 8 }),
 mkSet('SET_DNG_C5_MG', 'arcane_magus', 'DUNGEON', 'Fjord Dungeons (Frostbridge Glacial Bastion & Watchkeep)', 'CLUSTER_05_FJORD',
 'Pale-Pass Astral Sovereign',
 { title: 'Rime-Star Potency', desc: '+40 Magic Power & +5% Crit Chance', atk: 40, critPct: 5 },
 { title: 'Comet of Sun-Pass', desc: 'Direct spells shatter enemy wards for +26% elemental burst and +24 Posture stagger (6s CD).', procKind: 'DPS_BONUS_BURST', val: 26, cdSec: 6 }),
 mkSet('SET_DNG_C5_SK', 'shadow_skirmisher', 'DUNGEON', 'Fjord Dungeons (Frostbridge Glacial Bastion & Watchkeep)', 'CLUSTER_05_FJORD',
 'Hrim-Fang Winter Stalker',
 { title: 'White-Fang Savagery', desc: '+40 Physical Power & +5% Crit Chance', atk: 40, critPct: 5 },
 { title: 'Avalanche Flurry', desc: 'Multi-hit flurries & cyclones shred armor and deal +26% bonus physical burst (6s CD).', procKind: 'DPS_BONUS_BURST', val: 26, cdSec: 6 }),

 /* Cluster 6: Thalassa Abyssal Sea-Vaults (Abyssal Sea-Bell Vault, Tidal Reef Bastion, First-Bell Cathedral) */
 mkSet('SET_DNG_C6_VG', 'ironclad_vanguard', 'DUNGEON', 'Thalassa Dungeons (Abyssal Sea-Bell Vault & Cathedral)', 'CLUSTER_06_THALASSA',
 'Abyssal Sea-Bell Dreadnought',
 { title: 'Tidal Leviathan', desc: '+420 Max Health & +86 Armor', hp: 420, def: 86 },
 { title: 'Depth-Bell Anchor', desc: 'Taunts & ground slams reel foes inward, grant a 20% Max HP barrier, and shatter +32 Posture (8s CD).', procKind: 'TANK_POSTURE_SUSTAIN', val: 32, cdSec: 8 }),
 mkSet('SET_DNG_C6_CL', 'sanctum_cleric', 'DUNGEON', 'Thalassa Dungeons (Abyssal Sea-Bell Vault & Cathedral)', 'CLUSTER_06_THALASSA',
 'Thalassa Pearl-Chalice Regalia',
 { title: 'Tidal Choir Mastery', desc: '+42 Healing Power & +24 Magicka Recovery (0.0 Enemy Dmg)', atk: 42, regen: 24 },
 { title: 'Sanctuary of the High Tide', desc: 'Party heals restore +16 Magicka/Stamina to all allies and wrap them in a 22% HP Pearl-Ward (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_ALLY_SUSTAIN', val: 22, cdSec: 7 }),
 mkSet('SET_DNG_C6_MG', 'arcane_magus', 'DUNGEON', 'Thalassa Dungeons (Abyssal Sea-Bell Vault & Cathedral)', 'CLUSTER_06_THALASSA',
 'Abyssal Storm-Siren Arcana',
 { title: 'Maelstrom Sorcery', desc: '+42 Magic Power & +38 Max Magicka', atk: 42, res: 38 },
 { title: 'Tempest of the Sea-Bell', desc: 'Elemental skills unleash a maelstrom surge for +28% spell burst and +14 Magicka refund (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 28, cdSec: 6 }),
 mkSet('SET_DNG_C6_SK', 'shadow_skirmisher', 'DUNGEON', 'Thalassa Dungeons (Abyssal Sea-Bell Vault & Cathedral)', 'CLUSTER_06_THALASSA',
 'Corsair-King Reaver Battlegear',
 { title: 'Harbor-Master Edge', desc: '+42 Physical Power & +38 Max Stamina', atk: 42, res: 38 },
 { title: 'Phantom Boarding Strike', desc: 'Gap-closers & executes strike twice in a tidal razor flash for +28% physical burst (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 28, cdSec: 6 }),

 /* ================= C. 16 PINNACLE GRAND TRIAL RAID SETS (4 TRIALS x 4) ================= */
 /* Grand Trial 1: First-Bell Sanctum Raid (GT-01) */
 mkSet('SET_GT01_VG', 'ironclad_vanguard', 'GRAND_TRIAL', 'Weekly Grand Trial: First-Bell Sanctum', 'GT_01_FIRST_BELL_SANCTUM',
 'Sovereign First-Bell Bastion',
 { title: 'Minor Aegis (+8% Raid DR)', desc: '+480 Max Health, +98 Armor & -8% Boss/Dungeon Damage Taken', hp: 480, def: 98, raidPct: 8 },
 { title: 'Cathedral Anvil Decree', desc: 'Blocking or Ulting domes the whole squad in a 26% Max HP Sovereign Aegis and shatters +40 Boss Posture (8s CD).', procKind: 'TANK_PARTY_WARD', val: 26, cdSec: 8 }),
 mkSet('SET_GT01_CL', 'sanctum_cleric', 'GRAND_TRIAL', 'Weekly Grand Trial: First-Bell Sanctum', 'GT_01_FIRST_BELL_SANCTUM',
 'Choir-Sovereign First-Bell Vestments',
 { title: 'Choir Aegis (+10% Raid Mend)', desc: '+50 Healing Power, +44 Max Magicka & +10% Party Healing Done (0.0 Enemy Dmg)', atk: 50, res: 44, raidPct: 10 },
 { title: 'Miracle of the First-Bell', desc: 'Party heals grant all allies a 28% Max HP Golden Cathedral Shield and +18 Resource (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_WARD_MEND', val: 28, cdSec: 7 }),
 mkSet('SET_GT01_MG', 'arcane_magus', 'GRAND_TRIAL', 'Weekly Grand Trial: First-Bell Sanctum', 'GT_01_FIRST_BELL_SANCTUM',
 'First-Bell Astral Archon',
 { title: 'Minor Slayer (+8% Boss Dmg)', desc: '+52 Magic Power, +6% Crit Chance & +8% Damage vs. Dungeon/Trial Monsters', atk: 52, critPct: 6, raidPct: 8 },
 { title: 'Judgment of the First-Bell', desc: 'Skills & Ultimates resonate a golden astral blast for +34% elemental damage and +18 Magicka (6s CD).', procKind: 'DPS_BONUS_BURST', val: 34, cdSec: 6 }),
 mkSet('SET_GT01_SK', 'shadow_skirmisher', 'GRAND_TRIAL', 'Weekly Grand Trial: First-Bell Sanctum', 'GT_01_FIRST_BELL_SANCTUM',
 'First-Bell Sovereign Blademaster',
 { title: 'Minor Slayer (+8% Boss Dmg)', desc: '+52 Physical Power, +6% Crit Chance & +8% Damage vs. Dungeon/Trial Monsters', atk: 52, critPct: 6, raidPct: 8 },
 { title: 'Executioner of the First-Bell', desc: 'Flanking strikes & Ultimates cleave with sovereign steel for +34% physical burst and +18 Stamina (6s CD).', procKind: 'DPS_BONUS_BURST', val: 34, cdSec: 6 }),

 /* Grand Trial 2: Qadiran Solar Astrolabe Raid (GT-02) */
 mkSet('SET_GT02_VG', 'ironclad_vanguard', 'GRAND_TRIAL', 'Weekly Grand Trial: Qadiran Solar Astrolabe', 'GT_02_SOLAR_ASTROLABE',
 'Astrolabe Sun-forged Colossus',
 { title: 'Solar Aegis (+8% Raid DR)', desc: '+500 Max Health, +95 Armor & -8% Boss/Dungeon Damage Taken', hp: 500, def: 95, raidPct: 8 },
 { title: 'Eclipse Ward-Pillar', desc: 'Taunts & shield counters radiate a solar aura granting +24% Max HP Ward and +20 Stamina to the party (8s CD).', procKind: 'TANK_PARTY_WARD', val: 24, cdSec: 8 }),
 mkSet('SET_GT02_CL', 'sanctum_cleric', 'GRAND_TRIAL', 'Weekly Grand Trial: Qadiran Solar Astrolabe', 'GT_02_SOLAR_ASTROLABE',
 'Astrolabe Luminary Hierophant',
 { title: 'Solar Mending (+10% Raid Mend)', desc: '+52 Healing Power, +28 Magicka Recovery & +10% Party Healing (0.0 Enemy Dmg)', atk: 52, regen: 28, raidPct: 10 },
 { title: 'Zenith of the Twin Suns', desc: 'Triage & dome heals purify all party afflictions and restore +22 Resource across the squad (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_ALLY_SUSTAIN', val: 26, cdSec: 7 }),
 mkSet('SET_GT02_MG', 'arcane_magus', 'GRAND_TRIAL', 'Weekly Grand Trial: Qadiran Solar Astrolabe', 'GT_02_SOLAR_ASTROLABE',
 'Astrolabe Supernova Savant',
 { title: 'Solar Slayer (+8% Boss Dmg)', desc: '+54 Magic Power, +45 Max Magicka & +8% Damage vs. Dungeon/Trial Monsters', atk: 54, res: 45, raidPct: 8 },
 { title: 'Celestial Supernova', desc: 'Fire & Lightning skills collapse an astrolabe star on targets for +36% elemental execute burst (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 36, cdSec: 6 }),
 mkSet('SET_GT02_SK', 'shadow_skirmisher', 'GRAND_TRIAL', 'Weekly Grand Trial: Qadiran Solar Astrolabe', 'GT_02_SOLAR_ASTROLABE',
 'Astrolabe Mirage-Dancer',
 { title: 'Solar Slayer (+8% Boss Dmg)', desc: '+54 Physical Power, +45 Max Stamina & +8% Damage vs. Dungeon/Trial Monsters', atk: 54, res: 45, raidPct: 8 },
 { title: 'Starlight Saber Flurry', desc: 'Rapid jabs & cyclones ignite mirage after-images for +36% physical burst and +12% Crit Chance (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 36, cdSec: 6 }),

 /* Grand Trial 3: Rime-Titan Citadel Raid (GT-03) */
 mkSet('SET_GT03_VG', 'ironclad_vanguard', 'GRAND_TRIAL', 'Weekly Grand Trial: Rime-Titan Citadel', 'GT_03_RIME_TITAN_BASTION',
 'Rime-Titan Immortal Monolith',
 { title: 'Glacial Aegis (+8% Raid DR)', desc: '+520 Max Health, +104 Armor & -8% Boss/Dungeon Damage Taken', hp: 520, def: 104, raidPct: 8 },
 { title: 'Heart of the Rime-Titan', desc: 'Fury-Blocks & wards grant unbreakable frost-iron (+28% Max HP shield & +42 Boss Posture break, 8s CD).', procKind: 'TANK_POSTURE_SUSTAIN', val: 42, cdSec: 8 }),
 mkSet('SET_GT03_CL', 'sanctum_cleric', 'GRAND_TRIAL', 'Weekly Grand Trial: Rime-Titan Citadel', 'GT_03_RIME_TITAN_BASTION',
 'Rime-Bell Seraphic Oracle',
 { title: 'Aurora Grace (+10% Raid Mend)', desc: '+54 Healing Power, +340 Max Health & +10% Party Healing (0.0 Enemy Dmg)', atk: 54, hp: 340, raidPct: 10 },
 { title: 'Crystalline Cathedral Cocoon', desc: 'Any ally dropping below 55% HP receives an instant 32% Max HP Aurora Cocoon and burst mend (0.0 Enemy Dmg, 8s CD).', procKind: 'CLERIC_WARD_MEND', val: 32, cdSec: 8 }),
 mkSet('SET_GT03_MG', 'arcane_magus', 'GRAND_TRIAL', 'Weekly Grand Trial: Rime-Titan Citadel', 'GT_03_RIME_TITAN_BASTION',
 'Rime-Titan Storm-Sovereign',
 { title: 'Titan Slayer (+8% Boss Dmg)', desc: '+55 Magic Power, +7% Crit Chance & +8% Damage vs. Dungeon/Trial Monsters', atk: 55, critPct: 7, raidPct: 8 },
 { title: 'Fulgurite Glacier Shatter', desc: 'Hitting Exposed or Burning/Shocked bosses triggers a +38% titan-arc detonation (6s CD).', procKind: 'DPS_BONUS_BURST', val: 38, cdSec: 6 }),
 mkSet('SET_GT03_SK', 'shadow_skirmisher', 'GRAND_TRIAL', 'Weekly Grand Trial: Rime-Titan Citadel', 'GT_03_RIME_TITAN_BASTION',
 'Rime-Titan Dragoon Sovereign',
 { title: 'Titan Slayer (+8% Boss Dmg)', desc: '+55 Physical Power, +7% Crit Chance & +8% Damage vs. Dungeon/Trial Monsters', atk: 55, critPct: 7, raidPct: 8 },
 { title: 'Skysplitter Titan-Fang', desc: 'Vaults, ambushes & executes pierce 20% armor and detonate for +38% physical burst (6s CD).', procKind: 'DPS_BONUS_BURST', val: 38, cdSec: 6 }),

 /* Grand Trial 4: Eidolon Sovereign Apex Raid (GT-04) */
 mkSet('SET_GT04_VG', 'ironclad_vanguard', 'GRAND_TRIAL', 'Weekly Grand Trial: Eidolon Sovereign Apex', 'GT_04_EIDOLON_APEX',
 'Eidolon Sovereign World-Aegis',
 { title: 'Sovereign Aegis (+9% Raid DR)', desc: '+550 Max Health, +110 Armor & -9% Boss/Dungeon Damage Taken', hp: 550, def: 110, raidPct: 9 },
 { title: 'Unconquered Six-Lands Bastion', desc: 'Wards & Ultimates grant the entire squad 30% Max HP Sovereign Shields and +15% Posture Topple power (8s CD).', procKind: 'TANK_PARTY_WARD', val: 30, cdSec: 8 }),
 mkSet('SET_GT04_CL', 'sanctum_cleric', 'GRAND_TRIAL', 'Weekly Grand Trial: Eidolon Sovereign Apex', 'GT_04_EIDOLON_APEX',
 'Eidolon World-Tree High Seraph',
 { title: 'Sovereign Choir (+12% Raid Mend)', desc: '+58 Healing Power, +50 Max Magicka & +12% Party Healing (0.0 Enemy Dmg)', atk: 58, res: 50, raidPct: 12 },
 { title: 'overeign Symphony of Life', desc: 'Party heals weave a 30% Max HP Sanctuary Dome, +20 Resource, and -1.2s skill cooldowns (0.0 Enemy Dmg, 7s CD).', procKind: 'CLERIC_CD_TRIM', val: 30, cdSec: 7 }),
 mkSet('SET_GT04_MG', 'arcane_magus', 'GRAND_TRIAL', 'Weekly Grand Trial: Eidolon Sovereign Apex', 'GT_04_EIDOLON_APEX',
 'Eidolon Astral Omnimancer',
 { title: 'Sovereign Slayer (+9% Boss Dmg)', desc: '+58 Magic Power, +7% Crit Chance & +9% Damage vs. Dungeon/Trial Monsters', atk: 58, critPct: 7, raidPct: 9 },
 { title: 'Convergence of Six Stars', desc: 'Weaved skills & Ultimates call down an astral convergence for +40% spell damage and +20 Magicka (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 40, cdSec: 6 }),
 mkSet('SET_GT04_SK', 'shadow_skirmisher', 'GRAND_TRIAL', 'Weekly Grand Trial: Eidolon Sovereign Apex', 'GT_04_EIDOLON_APEX',
 'Eidolon Phantom Sovereign',
 { title: 'Sovereign Slayer (+9% Boss Dmg)', desc: '+58 Physical Power, +7% Crit Chance & +9% Damage vs. Dungeon/Trial Monsters', atk: 58, critPct: 7, raidPct: 9 },
 { title: 'Six-Fold Phantom Finisher', desc: 'Weaved skills & Ultimates unleash a six-blade phantom flurry for +40% physical damage and +20 Stamina (6s CD).', procKind: 'DPS_EXEC_SURGE', val: 40, cdSec: 6 })
 ];
 /* Fix minor typo in SET_GT04_CL fivePiece title */
 ALL_52_ROLE_SETS.forEach(function (s) {
 if (s.fivePiece && s.fivePiece.displayName === 'overeign Symphony of Life') {
 s.fivePiece.displayName = 'Sovereign Symphony of Life';
 }
 });

 var SETS_52_MAP = new Map();
 ALL_52_ROLE_SETS.forEach(function (s) { SETS_52_MAP.set(s.setId, s); });

 /* ==========================================================================
 * 2. LV. 50 * ASTRAL 60 SCALING & EFFECTIVE LEVEL FORMATTER
 * ========================================================================== */
 function getCurrentHeroAstralCapRank(ss) {
 var ac = ss && ss.profile && ss.profile.astralCrucible;
 var rawRank = Math.max(0, Math.floor(Number(ac && ac.rank) || 0));
 return Math.min(60, rawRank); /* Vertical combat gear cap = Astral 60! */
 }

 function formatItemEffectiveLevelLabel(item) {
 if (!item) return 'Lv. 1';
 var lv = Math.max(1, Math.floor(Number(item.itemLevel) || 1));
 var ast = Math.max(0, Math.min(60, Math.floor(Number(item.astralRank) || 0)));
 if (lv >= 50 && ast > 0) {
 return 'Lv. 50 - Astral ' + ast + (ast >= 60 ? ' (Cap)' : '');
 }
 return 'Lv. ' + lv;
 }

 function computeAstralTierMultiplier(heroLv, astralRank, rarity) {
 var lv = Math.max(1, Math.min(50, Number(heroLv) || 1));
 var ast = (lv >= 50) ? Math.max(0, Math.min(60, Number(astralRank) || 0)) : 0;
 var rarMult = {
 COMMON_IRON: 0.86,
 RARE_BLUE: 1.00,
 EPIC_PURPLE: 1.18,
 LEGENDARY_GOLD: 1.38
 }[rarity] || 1.0;
 /* Scales smoothly from 0.45x at Lv.1 -> 1.00x at Lv.50 -> 1.48x at Lv.50 Astral 60 */
 var progMult = (0.45 + (lv - 1) * (0.55 / 49)) + (ast / 60) * 0.48;
 return progMult * rarMult;
 }

 /* ==========================================================================
 * 3. REGISTER ALL 52 SETS INTO LFGENGINE & COMPUTE LIVE 3PC / 5PC SET STATS
 * ========================================================================== */
 function registerAll52SetsInEngine() {
 var Eng = root.LFGEngine;
 if (!Eng || s10c.setsRegistered) return;
 s10c.setsRegistered = true;

 if (!Eng.ALL_SETS_BY_ID || typeof Eng.ALL_SETS_BY_ID.set !== 'function') {
 Eng.ALL_SETS_BY_ID = new Map();
 } else {
 Eng.ALL_SETS_BY_ID.clear();
 }
 ALL_52_ROLE_SETS.forEach(function (s) {
 /* DEC-007 Hard Assertion on every Sanctum Cleric set */
 if (s.classId === 'sanctum_cleric') {
 s.offensiveDamage = 0;
 if (s.fivePiece) s.fivePiece.offensiveDamage = 0;
 }
 Eng.ALL_SETS_BY_ID.set(s.setId, s);
 });

 Eng.ALL_GEAR_SETS = ALL_52_ROLE_SETS.slice();
 Eng.THREE_TIER_GEAR_SETS = {
 OVERLAND: ALL_52_ROLE_SETS.filter(function (s) { return s.setTier === 'OVERLAND'; }),
 DUNGEON: ALL_52_ROLE_SETS.filter(function (s) { return s.setTier === 'DUNGEON'; }),
 GRAND_TRIAL: ALL_52_ROLE_SETS.filter(function (s) { return s.setTier === 'GRAND_TRIAL'; })
 };
 }

 /* 8 Iconic 2-Piece (2/2) Weapon Relic Sets (1 per Dedicated Weapon Archetype -- Sword+Shield, Dual Blades & 2H Rods/Staves/Spears ALL grant 2/2!) */
 var WEAPON_2PC_RELIC_CATALOG = {
 sword_shield: {
 relicId: 'WREL_01_AEGIS_OATH',
 weaponId: 'sword_shield',
 classId: 'ironclad_vanguard',
 displayName: 'Oathkeeper Bastion Sword & Kite-Shield (2/2)',
 leadLore: 'Inscribed in the First-Bell Abbey Guard-Captain Ledger beneath Ashenhold Bridge.',
 bonusTitle: '(2/2) Paladin Kite-Wall',
 bonusDesc: '+140 Max Health, +38 Armor & Blocking restores +6 Stamina (2s ICD).',
 atk: 12, def: 38, hp: 140
 },
 defense_iron_rod: {
 relicId: 'WREL_02_LODESTONE_PILLAR',
 weaponId: 'defense_iron_rod',
 classId: 'ironclad_vanguard',
 displayName: 'Lodestone Bell-Pillar Great-Rod (2/2)',
 leadLore: 'Charted on a Songsmith magnet-stone rubbing from the Sluice-Watch floodgates.',
 bonusTitle: '(2/2) Two-Handed Monolith Stance',
 bonusDesc: '+165 Max Health, +32 Armor & +18% Posture Break on Slams & Pulls.',
 atk: 15, def: 32, hp: 165
 },
 healing_staff: {
 relicId: 'WREL_03_WORLD_TREE_BOUGH',
 weaponId: 'healing_staff',
 classId: 'sanctum_cleric',
 displayName: 'Silverwood World-Bough Greatstaff (2/2)',
 leadLore: 'Preserved in a Silverwood choir scroll left at the First-Bell Sanctuary altar.',
 bonusTitle: '(2/2) Two-Handed Canopy Grace',
 bonusDesc: '+24 Healing & Holy Power, +110 Max Health & Radiant Sun-Bolt restores +2 bonus Magicka.',
 atk: 24, def: 14, hp: 110
 },
 healing_rod: {
 relicId: 'WREL_04_SERAPH_CHALICE_ROD',
 weaponId: 'healing_rod',
 classId: 'sanctum_cleric',
 displayName: 'Winged Chalice Scepter of Youth (2/2)',
 leadLore: 'Traced from Qadiran oasis fountain tablets carried by silent bell-pilgrims.',
 bonusTitle: '(2/2) Sanctuary Chalice Overflow',
 bonusDesc: '+22 Healing & Holy Power, +18 Armor & Single-Target Triage shields +6% Max HP.',
 atk: 22, def: 18, hp: 120
 },
 fire_staff: {
 relicId: 'WREL_05_DRAGON_PYRE_SPIRE',
 weaponId: 'fire_staff',
 classId: 'arcane_magus',
 displayName: 'Qadiran Solar-Kiln Pyre Greatstaff (2/2)',
 leadLore: 'Recovered from a Smoked-Copper astrolabe parchment in the Glass Wastes.',
 bonusTitle: '(2/2) Two-Handed Solar Ignition',
 bonusDesc: '+28 Magic Power, +90 Max Health & +10% Burning & Execute potency.',
 atk: 28, def: 10, hp: 90
 },
 lightning_staff: {
 relicId: 'WREL_06_FULGURITE_TEMPEST',
 weaponId: 'lightning_staff',
 classId: 'arcane_magus',
 displayName: 'Kurgan Fulgurite Sky-Fork Staff (2/2)',
 leadLore: 'Etched onto a vitrified lightning-glass shard from Kurgan Storm-Crag.',
 bonusTitle: '(2/2) Two-Handed Fulgurite Conduit',
 bonusDesc: '+26 Magic Power, +3% Crit Chance & Chain shocks refund +4 Magicka.',
 atk: 26, def: 12, hp: 95
 },
 dual_blades: {
 relicId: 'WREL_07_TWIN_VIPER_SABERS',
 weaponId: 'dual_blades',
 classId: 'shadow_skirmisher',
 displayName: 'Briar-Fang Twin Curved Sabers (2/2)',
 leadLore: 'Marked on a Corsair harbor map hidden beneath Thalassa cliffside docks.',
 bonusTitle: '(2/2) Twin-Fang Flurry',
 bonusDesc: '+28 Physical Power, +3% Crit Chance & Dual-wield strikes stack Bleed faster.',
 atk: 28, def: 12, hp: 95
 },
 spear: {
 relicId: 'WREL_08_GALE_DRAGOON_GLAIVE',
 weaponId: 'spear',
 classId: 'shadow_skirmisher',
 displayName: 'Frostbridge Sky-Dragoon Halberd-Spear (2/2)',
 leadLore: 'Recorded in a Pale-Pass Dragoon watch-journal overlooking Frostbridge.',
 bonusTitle: '(2/2) Two-Handed Phalanx Reach',
 bonusDesc: '+26 Physical Power, +115 Max Health & +15% Posture Break on Jabs & Vaults.',
 atk: 26, def: 16, hp: 115
 }
 };

 var ROLE_BADGE_META = {
 ironclad_vanguard: {
 short: 'Vanguard Tank',
 color: '#f87171',
 bg: 'rgba(127,29,29,0.85)',
 svg: '<svg viewBox="0 0 16 16" width="12" height="12" style="vertical-align:-2px;margin-right:3px;"><path d="M8 1.4L2.6 3.5v4.3c0 3.5 2.3 6.1 5.4 7.1 3.1-1 5.4-3.6 5.4-7.1V3.5L8 1.4z" fill="#dc2626" stroke="#fecaca" stroke-width="1.3"/></svg>'
 },
 sanctum_cleric: {
 short: 'Battle-Cleric',
 color: '#4ade80',
 bg: 'rgba(6,95,70,0.85)',
 svg: '<svg viewBox="0 0 16 16" width="12" height="12" style="vertical-align:-2px;margin-right:3px;"><circle cx="8" cy="8" r="6" fill="#15803d" stroke="#bbf7d0" stroke-width="1.2"/><path d="M8 4.2v7.6M4.2 8h7.6" stroke="#fef08a" stroke-width="1.8"/></svg>'
 },
 arcane_magus: {
 short: 'Arcane Magus',
 color: '#60a5fa',
 bg: 'rgba(30,58,138,0.85)',
 svg: '<svg viewBox="0 0 16 16" width="12" height="12" style="vertical-align:-2px;margin-right:3px;"><polygon points="8,1.5 13.8,8 8,14.5 2.2,8" fill="#2563eb" stroke="#bfdbfe" stroke-width="1.2"/></svg>'
 },
 shadow_skirmisher: {
 short: 'Skirmisher',
 color: '#34d399',
 bg: 'rgba(6,78,59,0.85)',
 svg: '<svg viewBox="0 0 16 16" width="12" height="12" style="vertical-align:-2px;margin-right:3px;"><path d="M3 13L13 3M10 3h3v3M3 3l10 10" stroke="#6ee7b7" stroke-width="1.6" stroke-linecap="round"/></svg>'
 }
 };

 function getRoleShieldBadgeHtml(cid) {
 var m = ROLE_BADGE_META[cid] || ROLE_BADGE_META.ironclad_vanguard;
 return '<span class="v13-role-emblem-pill" style="display:inline-flex;align-items:center;padding:1px 6px;border-radius:5px;background:' + m.bg + ';border:1px solid ' + m.color + ';color:#fffbeb;font-size:8.6px;font-weight:900;">' + m.svg + esc(m.short) + '</span>';
 }

 function computeActiveHeroSetSummary(ss, cid) {
 var p = ss && ss.profile;
 if (!p) return { bestSet: null, bestCount: 0, allWornSets: [], weaponRelic: null, bonusAtk: 0, bonusDef: 0, bonusHp: 0, bonusRes: 0, bonusCritPct: 0, has3pc: false, has5pc: false };
 var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
 var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
 var counts = {};
 var setMeta = {};
 var rarRank = { COMMON_IRON: 1, RARE_BLUE: 2, EPIC_PURPLE: 3, LEGENDARY_GOLD: 4 };

 /* STEP 13 RULE: 5-Piece Armor Sets count STRICTLY across the 5 Armor Slots (HEAD, SHOULDERS, CHEST, BREECHES, SHOES)! */
 ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'].forEach(function (sl) {
 var it = eqA[sl];
 if (!it || it.isRagtag || it.rarity === 'RAGTAG_WORN' || !it.setId) return;
 if ((it.classId && it.classId !== cid) || (it.requiredClassId && it.requiredClassId !== cid)) return;
 var sDef = SETS_52_MAP.get(it.setId) || (root.LFGEngine && root.LFGEngine.ALL_SETS_BY_ID && root.LFGEngine.ALL_SETS_BY_ID.get(it.setId));
 if (!sDef || (sDef.classId && sDef.classId !== cid)) return;
 counts[it.setId] = (counts[it.setId] || 0) + 1;
 if (!setMeta[it.setId]) setMeta[it.setId] = { sDef: sDef, sumLv: 0, sumAst: 0, n: 0, bestRar: 'COMMON_IRON' };
 var sm = setMeta[it.setId];
 sm.sumLv += Math.max(1, Number(it.itemLevel) || 1);
 sm.sumAst += Math.max(0, Math.min(60, Number(it.astralRank) || 0));
 sm.n += 1;
 if ((rarRank[it.rarity] || 0) > (rarRank[sm.bestRar] || 0)) sm.bestRar = it.rarity;
 });

 var allWornSets = Object.keys(counts).map(function (sid) {
 var c = Math.min(5, counts[sid]);
 var sm = setMeta[sid];
 return {
 setId: sid,
 setDef: sm.sDef,
 count: c,
 meanLv: Math.round(sm.sumLv / Math.max(1, sm.n)),
 meanAst: Math.round(sm.sumAst / Math.max(1, sm.n)),
 bestRar: sm.bestRar
 };
 }).sort(function (a, b) { return b.count - a.count; });

 var totalAtk = 0, totalDef = 0, totalHp = 0, totalRes = 0, totalRegen = 0, totalCrit = 0, totalRaid = 0;
 var bestEntry = allWornSets[0] || null;

 for (var i = 0; i < allWornSets.length; i++) {
 var entry = allWornSets[i];
 if (entry.count >= 2) {
 var tMult = computeAstralTierMultiplier(entry.meanLv, entry.meanAst, entry.bestRar);
 var b3 = entry.setDef.threePiece || {};
 var scale = entry.count === 2 ? 0.45 : (entry.count === 3 ? 1.0 : (entry.count === 4 ? 1.22 : 1.45));
 totalAtk += Math.round((b3.atk || 0) * tMult * scale);
 totalDef += Math.round((b3.def || 0) * tMult * scale);
 totalHp += Math.round((b3.hp || 0) * tMult * scale);
 totalRes += Math.round((b3.res || 0) * tMult * scale);
 totalRegen += Math.round((b3.regen || 0) * tMult * scale);
 if (entry.count >= 3) {
 totalCrit += (b3.critPct || 0);
 totalRaid = Math.max(totalRaid, b3.raidBonusPct || 0);
 }
 }
 }

 /* Separate 2-Piece (2/2) Weapon Relic Bonus (Sword+Shield, Dual Blades & 2H Rods/Staves/Spears ALL count as 2/2 when equipped!) */
 var wRelic = null;
 if (eqW && eqW.weaponId && eqW.weaponId !== 'bare_fists' && !eqW.isRagtag && eqW.rarity !== 'RAGTAG_WORN') {
 var wArch = String(eqW.weaponId || eqW.weaponArchetypeId || '');
 var relSpec = WEAPON_2PC_RELIC_CATALOG[wArch] || null;
 var unlockedRelics = (p.unlockedWeaponRelics && typeof p.unlockedWeaponRelics === 'object') ? p.unlockedWeaponRelics : {};
 var isRelicWeapon = !!(eqW.isWeaponRelic2pc || (relSpec && unlockedRelics[relSpec.relicId]) || eqW.rarity === 'EPIC_PURPLE' || eqW.rarity === 'LEGENDARY_GOLD');
 if (relSpec && isRelicWeapon) {
 var wMult = computeAstralTierMultiplier(Math.max(1, Number(eqW.itemLevel) || 1), Number(eqW.astralRank) || 0, eqW.rarity || 'RARE_BLUE');
 wRelic = {
 spec: relSpec,
 pieces: 2,
 atk: Math.round(relSpec.atk * wMult),
 def: Math.round(relSpec.def * wMult),
 hp: Math.round(relSpec.hp * wMult)
 };
 totalAtk += wRelic.atk;
 totalDef += wRelic.def;
 totalHp += wRelic.hp;
 }
 }

 return {
 bestSet: bestEntry ? bestEntry.setDef : null,
 bestCount: bestEntry ? bestEntry.count : 0,
 allWornSets: allWornSets,
 weaponRelic: wRelic,
 has3pc: !!(bestEntry && bestEntry.count >= 3),
 has5pc: !!(bestEntry && bestEntry.count >= 5),
 bonusAtk: totalAtk,
 bonusDef: totalDef,
 bonusHp: totalHp,
 bonusRes: totalRes,
 bonusRegen: totalRegen,
 bonusCritPct: totalCrit,
 raidBonusPct: totalRaid
 };
 }

/* ==========================================================================
 * 4. BUILD PROCEDURAL SET ITEM + WEEKLY TRIAL LOCKOUTS + BOSS RARITY LADDER
 * ========================================================================== */
 var SLOT_DISPLAY_NAMES = {
 HEAD: 'Helm',
 SHOULDERS: 'Pauldrons',
 CHEST: 'Cuirass',
 BREECHES: 'Greaves',
 SHOES: 'Sabatons'
 };

 function getCurrentMondayUtcWeekKey(nowDate) {
 var d = nowDate ? new Date(nowDate) : new Date();
 var day = d.getUTCDay(); /* 0 = Sun, 1 = Mon .. 6 = Sat */
 var diffToMonday = (day === 0 ? -6 : (1 - day));
 var mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + diffToMonday, 0, 0, 0));
 return mon.toISOString().slice(0, 10); /* e.g. '2026-12-21' */
 }

 function getNextMondayResetCountdownText(nowDate) {
 var d = nowDate ? new Date(nowDate) : new Date();
 var day = d.getUTCDay();
 var daysUntilMon = (day === 0 ? 1 : (8 - day));
 var nextMon = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + daysUntilMon, 0, 0, 0);
 var remMs = Math.max(0, nextMon - d.getTime());
 var remDays = Math.floor(remMs / 86400000);
 var remHrs = Math.floor((remMs % 86400000) / 3600000);
 return remDays + 'd ' + remHrs + 'h';
 }

 function buildRoleSetPieceItem(ss, cid, sDef, slotOrWeapon, rarity, originLabel) {
 var Eng = root.LFGEngine;
 var cp = (ss && ss.getClassProgress) ? ss.getClassProgress(cid) : { level: 1 };
 var heroLv = Math.max(1, Math.min(50, Math.floor(Number(cp && cp.level) || 1)));
 var astRank = (heroLv >= 50) ? getCurrentHeroAstralCapRank(ss) : 0;
 var tMult = computeAstralTierMultiplier(heroLv, astRank, rarity);

 var cls = Eng && Eng.CLASS_MAP && Eng.CLASS_MAP.get(cid);
 var allowedWpns = (cls && (cls.allowedWeaponTypes || cls.allowedWeapons)) ||
 (cid === 'ironclad_vanguard' ? ['sword_shield', 'defense_iron_rod']
 : (cid === 'sanctum_cleric' ? ['healing_staff', 'healing_rod']
 : (cid === 'arcane_magus' ? ['fire_staff', 'lightning_staff'] : ['dual_blades', 'spear'])));

 var isWeapon = (slotOrWeapon === 'WEAPON');
 var uid = 's10c_' + (isWeapon ? 'wpn_' : 'arm_') + Date.now() + '_' + Math.floor(Math.random() * 9999);
 var cleanOrigin = scrubRawInstanceCodes(originLabel || sDef.sourceLabel || 'Six Lands');

 var item;
 if (isWeapon) {
 var wArch = allowedWpns[Math.floor(Math.random() * allowedWpns.length)] || allowedWpns[0];
 var wDef = Eng && Eng.WEAPON_MAP && Eng.WEAPON_MAP.get(wArch);
 var wBaseNm = (wDef && wDef.displayName) || wArch.replace(/_/g, ' ');
 var fullWName = sDef.displayName + ' ' + wBaseNm;
 item = {
 id: uid,
 itemId: uid,
 kind: 'WEAPON',
 slot: 'WEAPON',
 classId: cid,
 requiredClassId: cid,
 weaponId: wArch,
 weaponArchetypeId: wArch,
 setId: sDef.setId,
 setName: sDef.displayName,
 setTier: sDef.setTier,
 rarity: rarity,
 rarityLockedByContent: (sDef.setTier !== 'OVERLAND'),
 itemLevel: heroLv,
 astralRank: astRank,
 levelDisplay: (heroLv >= 50 && astRank > 0) ? ('Lv.50 Astral ' + astRank) : ('Lv.' + heroLv),
 originPlace: cleanOrigin,
 name: fullWName,
 itemName: fullWName,
 basePower: Math.round(108 + heroLv * 5.2 + astRank * 1.8),
 atk: Math.round(20 * tMult),
 atkBonus: Math.round(20 * tMult),
 def: Math.round(12 * tMult),
 defBonus: Math.round(12 * tMult),
 hpBonus: Math.round(90 * tMult)
 };
 } else {
 var sl = slotOrWeapon || 'CHEST';
 var fullAName = sDef.displayName + ' ' + (SLOT_DISPLAY_NAMES[sl] || sl);
 item = {
 id: uid,
 itemId: uid,
 kind: 'ARMOR',
 slot: sl,
 classId: cid,
 requiredClassId: cid,
 setId: sDef.setId,
 setName: sDef.displayName,
 setTier: sDef.setTier,
 rarity: rarity,
 rarityLockedByContent: (sDef.setTier !== 'OVERLAND'),
 itemLevel: heroLv,
 astralRank: astRank,
 levelDisplay: (heroLv >= 50 && astRank > 0) ? ('Lv.50 Astral ' + astRank) : ('Lv.' + heroLv),
 originPlace: cleanOrigin,
 name: fullAName,
 itemName: fullAName,
 atk: Math.round(14 * tMult),
 atkBonus: Math.round(14 * tMult),
 def: Math.round(24 * tMult),
 defBonus: Math.round(24 * tMult),
 hpBonus: Math.round(125 * tMult),
 resBonus: Math.round(12 * tMult)
 };
 }
 return item;
 }

 function pickSmartUncollectedSlot(ss, cid, sDef, allowWeapon) {
 var p = ensureStep10cProfileFields(ss);
 var rec = (p && p.relicCodex && p.relicCodex[sDef.setId]) || {};
 var pool = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
 if (allowWeapon) pool.push('WEAPON');
 var uncollected = pool.filter(function (sl) { return !rec[sl]; });
 if (uncollected.length > 0) {
 return uncollected[Math.floor(Math.random() * uncollected.length)];
 }
 return pool[Math.floor(Math.random() * pool.length)];
 }

 function rollOverlandDropForActiveClass(world, ss, cid, deadEnemy, needsFirstWeapon, rarity) {
 registerAll52SetsInEngine();
 var p = ensureStep10cProfileFields(ss);
 var activeCid = (p && p.activeClassId) || cid || 'ironclad_vanguard';
 var regId = (world && world.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
 var owSets = ALL_52_ROLE_SETS.filter(function (s) {
 return s.classId === activeCid && s.setTier === 'OVERLAND';
 });
 var regionalMatch = owSets.find(function (s) { return s.regionKey === regId; });
 var pickedSet = (regionalMatch && Math.random() < 0.65)
 ? regionalMatch
 : owSets[Math.floor(Math.random() * owSets.length)];
 if (!pickedSet) return null;

 var slotChoice = needsFirstWeapon ? 'WEAPON' : pickSmartUncollectedSlot(ss, activeCid, pickedSet, Math.random() < 0.22);
 var rarUse = needsFirstWeapon ? 'COMMON_IRON' : (rarity || 'COMMON_IRON');
 var built = buildRoleSetPieceItem(ss, activeCid, pickedSet, slotChoice, rarUse, pickedSet.sourceLabel);
 if (p && p.relicCodex) {
 if (!p.relicCodex[pickedSet.setId]) p.relicCodex[pickedSet.setId] = {};
 p.relicCodex[pickedSet.setId][built.slot] = true;
 }
 return built;
 }

 /* Authoritative Dungeon, Veteran, Apex (Vet +5) & Weekly Grand Trial Boss Drop Resolver! */
 function rollBossInstanceLootForActiveClass(world, ss, instanceIdArg, opts) {
 registerAll52SetsInEngine();
 var p = ensureStep10cProfileFields(ss);
 if (!p) return { ok: false, reason: 'Profile unavailable.' };
 var cid = p.activeClassId || 'ironclad_vanguard';
 var instRaw = String(instanceIdArg || (world && world.currentInstanceId) || 'D_01_SUNKEN_RELIQUARY').toUpperCase();
 var vetTier = Math.max(0, Number((opts && opts.veteranTier !== undefined) ? opts.veteranTier : p.veteranTier) || 0);
 var isGrandTrial = (instRaw.indexOf('GT_') === 0 || instRaw.indexOf('GT-') === 0);
 var isCaveDelve = (instRaw.indexOf('C_') === 0 || instRaw.indexOf('C-') === 0);

 /* 1. Cave Mini-Boss -> Guaranteed Blue Overland/Cave Set Piece */
 if (isCaveDelve) {
 var caveSet = ALL_52_ROLE_SETS.find(function (s) { return s.classId === cid && s.regionKey === 'CAVE_DELVES'; }) ||
 ALL_52_ROLE_SETS.find(function (s) { return s.classId === cid && s.setTier === 'OVERLAND'; });
 var cSlot = pickSmartUncollectedSlot(ss, cid, caveSet, true);
 var cItem = buildRoleSetPieceItem(ss, cid, caveSet, cSlot, 'RARE_BLUE', CLEAN_PLACE_NAMES[instRaw] || 'Cave Delve');
 p.inventory.unshift(cItem);
 if (!p.relicCodex[caveSet.setId]) p.relicCodex[caveSet.setId] = {};
 p.relicCodex[caveSet.setId][cItem.slot] = true;
 ss.save();
 return { ok: true, tier: 'CAVE', rarity: 'RARE_BLUE', item: cItem, sealGranted: 0 };
 }

 /* 2. Weekly Pinnacle Grand Trial (GT-01..GT-04): Personal 7-Day Lockout + 25% Friend-Assist Roll! */
 if (isGrandTrial) {
 var gtKey = 'GT_01_FIRST_BELL_SANCTUM';
 if (instRaw.indexOf('02') >= 0 || instRaw.indexOf('SOLAR') >= 0) gtKey = 'GT_02_SOLAR_ASTROLABE';
 else if (instRaw.indexOf('03') >= 0 || instRaw.indexOf('RIME') >= 0) gtKey = 'GT_03_RIME_TITAN_BASTION';
 else if (instRaw.indexOf('04') >= 0 || instRaw.indexOf('EIDOLON') >= 0) gtKey = 'GT_04_EIDOLON_APEX';

 var weekKey = getCurrentMondayUtcWeekKey(opts && opts.nowDate);
 var alreadyClaimedThisWeek = (p.weeklyTrialLockouts[gtKey] === weekKey);
 var gtSet = ALL_52_ROLE_SETS.find(function (s) { return s.classId === cid && s.regionKey === gtKey; }) ||
 ALL_52_ROLE_SETS.find(function (s) { return s.classId === cid && s.setTier === 'GRAND_TRIAL'; });

 if (!alreadyClaimedThisWeek) {
 /* First personal clear of this Grand Trial this week: 100% Guaranteed 1 Legendary Raid Piece + 1 Sovereign Tempering Seal! */
 p.weeklyTrialLockouts[gtKey] = weekKey;
 p.sovereignTemperingSeals = (Number(p.sovereignTemperingSeals) || 0) + 1;
 var gSlot = pickSmartUncollectedSlot(ss, cid, gtSet, true);
 var gItem = buildRoleSetPieceItem(ss, cid, gtSet, gSlot, 'LEGENDARY_GOLD', CLEAN_PLACE_NAMES[gtKey] || gtSet.sourceLabel);
 p.inventory.unshift(gItem);
 if (!p.relicCodex[gtSet.setId]) p.relicCodex[gtSet.setId] = {};
 p.relicCodex[gtSet.setId][gItem.slot] = true;
 ss.save();
 return {
 ok: true,
 tier: 'GRAND_TRIAL',
 weeklyFirstClear: true,
 rarity: 'LEGENDARY_GOLD',
 item: gItem,
 sealGranted: 1,
 resetsIn: getNextMondayResetCountdownText(opts && opts.nowDate)
 };
 }

 /* Friend-Assist Re-Run while locked out this week: 25% Bonus Legendary Roll + Guaranteed Gold & Forge Materials! */
 p.gold = (Number(p.gold) || 0) + 180;
 p.aetherIronOre = (Number(p.aetherIronOre) || 0) + 6;
 p.temperingFlux = (Number(p.temperingFlux) || 0) + 4;
 var assistRoll = (opts && typeof opts.fixedRoll === 'number') ? opts.fixedRoll : Math.random();
 if (assistRoll < 0.25) {
 var aSlot = pickSmartUncollectedSlot(ss, cid, gtSet, true);
 var aItem = buildRoleSetPieceItem(ss, cid, gtSet, aSlot, 'LEGENDARY_GOLD', (CLEAN_PLACE_NAMES[gtKey] || gtSet.sourceLabel) + ' (Co-Op Assist)');
 p.inventory.unshift(aItem);
 if (!p.relicCodex[gtSet.setId]) p.relicCodex[gtSet.setId] = {};
 p.relicCodex[gtSet.setId][aItem.slot] = true;
 ss.save();
 return { ok: true, tier: 'GRAND_TRIAL', weeklyFirstClear: false, assistWon: true, rarity: 'LEGENDARY_GOLD', item: aItem, sealGranted: 0 };
 }
 ss.save();
 return {
 ok: true,
 tier: 'GRAND_TRIAL',
 weeklyFirstClear: false,
 assistWon: false,
 item: null,
 consolation: '+180g, +6 Bell-Iron & +4 Cinder-Ash (Weekly Coffer resets in ' + getNextMondayResetCountdownText(opts && opts.nowDate) + ')'
 };
 }

 /* 3. 4-Hero Dungeon Bosses:
 * - Normal (vetTier === 0): Guaranteed Blue (RARE_BLUE)
 * - Veteran +1..+4: Guaranteed Purple (EPIC_PURPLE)
 * - Apex Tier 3 (Veteran +5): Guaranteed Gold (LEGENDARY_GOLD) Armor or Weapon + 1 Sovereign Tempering Seal! */
 var dngSets = ALL_52_ROLE_SETS.filter(function (s) { return s.classId === cid && s.setTier === 'DUNGEON'; });
 var clusterIdx = 0;
 if (/02|14|09|SOLAR|COPPER/.test(instRaw)) clusterIdx = 1;
 else if (/04|05|CRAG|KURGAN/.test(instRaw)) clusterIdx = 2;
 else if (/06|07|SONGSMITH|ZIGGURAT/.test(instRaw)) clusterIdx = 3;
 else if (/10|11|GLACIAL|RIME/.test(instRaw)) clusterIdx = 4;
 else if (/12|13|15|ABYSSAL|CATHEDRAL/.test(instRaw)) clusterIdx = 5;

 var dSet = dngSets[clusterIdx % Math.max(1, dngSets.length)] || dngSets[0];
 var dRarity = (vetTier >= 5) ? 'LEGENDARY_GOLD' : (vetTier >= 1 ? 'EPIC_PURPLE' : 'RARE_BLUE');
 var seals = (vetTier >= 5) ? 1 : 0;
 if (seals > 0) {
 p.sovereignTemperingSeals = (Number(p.sovereignTemperingSeals) || 0) + seals;
 }

 var dSlot = pickSmartUncollectedSlot(ss, cid, dSet, true);
 var dItem = buildRoleSetPieceItem(ss, cid, dSet, dSlot, dRarity, CLEAN_PLACE_NAMES[instRaw] || dSet.sourceLabel);
 p.inventory.unshift(dItem);
 if (!p.relicCodex[dSet.setId]) p.relicCodex[dSet.setId] = {};
 p.relicCodex[dSet.setId][dItem.slot] = true;
 ss.save();
 return { ok: true, tier: 'DUNGEON', veteranTier: vetTier, rarity: dRarity, item: dItem, sealGranted: seals };
 }

 /* ==========================================================================
 * 5. OVERLAND LEVEL-GATED UPGRADING, SOVEREIGN TEMPERING SEALS & 3X SHARDS
 * ========================================================================== */
 function upgradeDungeonPurpleWithSovereignSeal(ss, itemId, inCombat) {
 if (inCombat) return { ok: false, reason: 'Cannot temper relics during active combat.' };
 var p = ensureStep10cProfileFields(ss);
 if (!p) return { ok: false, reason: 'Profile unavailable.' };
 var cid = p.activeClassId || 'ironclad_vanguard';
 var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
 var heroLv = Math.max(1, Number(cp && cp.level) || 1);
 if (heroLv < 50) {
 return { ok: false, reason: 'Requires Hero Lv. 50 to invoke a Sovereign Tempering Seal.' };
 }
 if ((Number(p.sovereignTemperingSeals) || 0) < 1) {
 return { ok: false, reason: 'Need 1 Sovereign Tempering Seal (earned from Apex Veteran +5 Dungeons or Weekly Grand Trials).' };
 }

 /* Locate item in Equipped Weapons, Equipped Armor, or Carry Bag */
 var target = null;
 var eqW = p.equippedWeapons && p.equippedWeapons[cid];
 if (eqW && (eqW.itemId === itemId || eqW.id === itemId)) target = eqW;
 var eqA = (p.equippedArmor && p.equippedArmor[cid]) || {};
 if (!target) {
 Object.keys(eqA).forEach(function (sl) {
 if (eqA[sl] && (eqA[sl].itemId === itemId || eqA[sl].id === itemId)) target = eqA[sl];
 });
 }
 if (!target && Array.isArray(p.inventory)) {
 target = p.inventory.find(function (it) { return it && (it.itemId === itemId || it.id === itemId); }) || null;
 }
 if (!target) return { ok: false, reason: 'Relic not found.' };
 if (target.rarity === 'LEGENDARY_GOLD') return { ok: false, reason: 'Already at maximum Legendary Gold quality.' };
 if (target.rarity !== 'EPIC_PURPLE') return { ok: false, reason: 'Sovereign Tempering Seals upgrade Purple (Epic) Dungeon relics to Gold (Legendary).' };

 p.sovereignTemperingSeals -= 1;
 target.rarity = 'LEGENDARY_GOLD';
 target.itemLevel = 50;
 target.astralRank = getCurrentHeroAstralCapRank(ss);
 target.atk = Math.round((Number(target.atk || target.atkBonus) || 18) * 1.18);
 target.atkBonus = target.atk;
 target.def = Math.round((Number(target.def || target.defBonus) || 24) * 1.18);
 target.defBonus = target.def;
 if (target.basePower) target.basePower = Math.round(target.basePower * 1.14);
 ss.save();

 var w = resolveWorld();
 if (w && typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
 return { ok: true, item: target, remainingSeals: p.sovereignTemperingSeals };
 }

 function installEconomyAndSaveStoreHooks() {
 var Eng = root.LFGEngine;
 var Hyb = root.LFGHybridEso;
 registerAll52SetsInEngine();

 /* 5A. Upgrade Relic Shard Deconstruction to 3x Yield (+75 Shards Green/Blue, +105 Shards Purple Epic!) */
 if (Hyb && !Hyb.__v100Step10cDeconPatched) {
 Hyb.__v100Step10cDeconPatched = true;
 Hyb.deconstructBagItemForRelicShards = function (itemId) {
 var w = resolveWorld();
 var ss = resolveSaveStore();
 if (!w || !ss || !ss.profile || w.inCombat) {
 return { ok: false, reason: 'Cannot deconstruct during active combat.' };
 }
 var p = ensureStep10cProfileFields(ss);
 var bag = p.inventory || [];
 var idx = -1;
 for (var i = 0; i < bag.length; i++) {
 if (bag[i] && (bag[i].itemId === itemId || bag[i].id === itemId)) { idx = i; break; }
 }
 if (idx < 0) return { ok: false, reason: 'Item not found in Carry Bag.' };
 var it = bag[idx];
 if (it.locked) return { ok: false, reason: 'Item is locked -- unlock it before deconstructing.' };
 if (it.rarity === 'LEGENDARY_GOLD' || it.isMythic) {
 return { ok: false, reason: 'Legendary Gold / Mythic relics are protected from Shard deconstruction.' };
 }
 if (it.isRagtag || it.rarity === 'RAGTAG_WORN') {
 return { ok: false, reason: 'Traveler ragtag linen yields 0 Relic Shards.' };
 }

 /* Log into Set Collection before deconstructing */
 if (it.setId) {
 if (!p.relicCodex[it.setId]) p.relicCodex[it.setId] = {};
 var sl = String(it.slot || (it.weaponId ? 'WEAPON' : 'CHEST')).toUpperCase();
 p.relicCodex[it.setId][sl] = true;
 }
 var shardYield = (it.rarity === 'EPIC_PURPLE') ? 105 : 75;
 /* Also grant 3x salvage crafting materials & gold! */
 p.aetherIronOre = (Number(p.aetherIronOre) || 0) + 3;
 p.temperingFlux = (Number(p.temperingFlux) || 0) + (it.rarity === 'EPIC_PURPLE' ? 4 : 2);
 p.gold = (Number(p.gold) || 0) + (it.rarity === 'EPIC_PURPLE' ? 45 : 24);
 bag.splice(idx, 1);
 p.relicShards = (Number(p.relicShards) || 0) + shardYield;
 ss.save();
 return {
 ok: true,
 refunded: shardYield,
 totalShards: p.relicShards,
 itemName: scrubRawInstanceCodes(it.itemName || it.name || 'Relic')
 };
 };
 }

 /* 5B. Hook SaveStore: Overland-Only Standard Rarity Tempering (Level Gated Lv.15 / Lv.35 / Lv.50) + 3x Auto-Salvage! */
 if (Eng && Eng.SaveStore && Eng.SaveStore.prototype && !Eng.SaveStore.prototype.__v100Step10cSavePatched) {
 var SSP = Eng.SaveStore.prototype;
 SSP.__v100Step10cSavePatched = true;

 var wrapTemperFn = function (fnName) {
 if (typeof SSP[fnName] !== 'function') return;
 var origTemper = SSP[fnName];
 SSP[fnName] = function (itemId, inCombat) {
 if (inCombat) return { ok: false, reason: 'Cannot upgrade gear during active combat.' };
 var p = ensureStep10cProfileFields(this);
 var cid = (p && p.activeClassId) || 'ironclad_vanguard';
 var cp = this.getClassProgress ? this.getClassProgress(cid) : { level: 1 };
 var heroLv = Math.max(1, Number(cp && cp.level) || 1);

 var findItem = function () {
 if (!p) return null;
 var wpn = p.equippedWeapons && p.equippedWeapons[cid];
 if (wpn && (wpn.itemId === itemId || wpn.id === itemId)) return wpn;
 var arm = (p.equippedArmor && p.equippedArmor[cid]) || {};
 var k = Object.keys(arm);
 for (var i = 0; i < k.length; i++) {
 if (arm[k[i]] && (arm[k[i]].itemId === itemId || arm[k[i]].id === itemId)) return arm[k[i]];
 }
 return (p.inventory || []).find(function (x) { return x && (x.itemId === itemId || x.id === itemId); }) || null;
 };

 var it = findItem();
 if (it) {
 var tier = String(it.setTier || 'OVERLAND').toUpperCase();
 if (tier === 'DUNGEON' || tier === 'GRAND_TRIAL' || it.rarityLockedByContent) {
 if (tier === 'DUNGEON' && it.rarity === 'EPIC_PURPLE') {
 return upgradeDungeonPurpleWithSovereignSeal(this, itemId, inCombat);
 }
 return {
 ok: false,
 reason: tier === 'GRAND_TRIAL'
 ? 'Grand Trial relics already drop at Legendary Gold from Weekly Grand Trials.'
 : 'Dungeon set rarity is earned by clearing harder tiers (Normal = Blue, Veteran = Purple, Vet +5 Apex = Gold + Sovereign Tempering Seal).'
 };
 }
 /* Overland Rarity Level Gates: Green -> Blue (Lv.15+), Blue -> Purple (Lv.35+), Purple -> Gold (Lv.50)! */
 if (it.rarity === 'COMMON_IRON' && heroLv < 15) {
 var m15 = 'Upgrade Locked: Requires Hero Lv. 15+ (currently Lv.' + heroLv + ') to upgrade Green gear to Blue [Rare].'; showToast(m15); return { ok: false, reason: m15 };
 }
 if (it.rarity === 'RARE_BLUE' && heroLv < 35) {
 var m35 = 'Upgrade Locked: Requires Hero Lv. 35+ (currently Lv.' + heroLv + ') + 8 Cinder-Ash & 1 First-Bell Amber for Purple [Epic].'; showToast(m35); return { ok: false, reason: m35 };
 }
 if (it.rarity === 'EPIC_PURPLE' && heroLv < 50) {
 var m50 = 'Upgrade Locked: Requires Hero Lv. 50 (currently Lv.' + heroLv + ') to ascend gear to Legendary Gold.'; showToast(m50); return { ok: false, reason: m50 };
 }
 }
 var tres = origTemper.apply(this, arguments); if (tres && tres.ok === false && tres.reason) showToast(tres.reason); return tres;
 };
 };
 ['temperUpgradeItemRarity', 'temperItemOutOfCombat', 'upgradeItemRarityOutOfCombat'].forEach(wrapTemperFn);

 /* Boost Auto-Salvage / Single Salvage yields by 3x so 8% drop rate produces abundant Forge materials! */
 ['salvageInventoryItemOutOfCombat', 'autoSalvageUnmarkedBagItems', 'autoSalvageUnmarked'].forEach(function (sFn) {
 if (typeof SSP[sFn] !== 'function') return;
 var origSalv = SSP[sFn];
 SSP[sFn] = function () {
 var p = ensureStep10cProfileFields(this);
 var preOre = Number(p && p.aetherIronOre) || 0;
 var preAsh = Number(p && p.temperingFlux) || 0;
 var preGold = Number(p && p.gold) || 0;
 var preShards = Number(p && p.relicShards) || 0;
 var preBagLen = (p && Array.isArray(p.inventory)) ? p.inventory.length : 0;

 var res = origSalv.apply(this, arguments);

 if (p) {
 var postBagLen = Array.isArray(p.inventory) ? p.inventory.length : 0;
 var salvagedCnt = Math.max(0, preBagLen - postBagLen);
 if (salvagedCnt > 0) {
 var dOre = Math.max(1, (Number(p.aetherIronOre) || 0) - preOre);
 var dAsh = Math.max(1, (Number(p.temperingFlux) || 0) - preAsh);
 var dGold = Math.max(5, (Number(p.gold) || 0) - preGold);
 p.aetherIronOre = preOre + dOre * 3;
 p.temperingFlux = preAsh + dAsh * 3;
 p.gold = preGold + dGold * 3;
 p.relicShards = Math.max(Number(p.relicShards) || 0, preShards + salvagedCnt * 45);
 this.save();
 }
 }
 return res;
 };
 });
 }

 /* 5C. Hook CombatWorld: Apply Active 3pc/5pc Set Bonuses + Boss Defeat Rarity Ladder + Active-Class Bag Sanitizer! */
 if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v100Step10cWorldPatched) {
 var CWP = Eng.CombatWorld.prototype;
 CWP.__v100Step10cWorldPatched = true;

 var prevStep = CWP.step || CWP.stepTick;
 var step10cWrapper = function (dt) {
 var ss = this.saveStore || resolveSaveStore();
 var p = ensureStep10cProfileFields(ss);

 /* Ensure off-class random drops in Carry Bag are converted or hidden from active equip friction */
 if (p && Array.isArray(p.inventory) && p.activeClassId) {
 var actCid = p.activeClassId;
 for (var bi = 0; bi < p.inventory.length; bi++) {
 var bIt = p.inventory[bi];
 if (bIt && bIt.originPlace) bIt.originPlace = scrubRawInstanceCodes(bIt.originPlace);
 if (bIt && bIt.name) bIt.name = scrubRawInstanceCodes(bIt.name);
 if (bIt && bIt.itemName) bIt.itemName = scrubRawInstanceCodes(bIt.itemName);
 }
 }

 /* Track Dungeon Beat 8 / Boss kills to award authoritative Tier-Locked Dungeon/Trial Set Drop! */
 var wasDungeonBossAlive = false;
 if (this.zone === 'DUNGEON' && Array.isArray(this.enemies)) {
 for (var ei = 0; ei < this.enemies.length; ei++) {
 if (this.enemies[ei] && this.enemies[ei].isBoss && this.enemies[ei].hp > 0) {
 wasDungeonBossAlive = true;
 break;
 }
 }
 }

 var out = prevStep.apply(this, arguments);

 if (wasDungeonBossAlive && this.zone === 'DUNGEON' && Array.isArray(this.enemies)) {
 var bossNowDead = !this.enemies.some(function (e) { return e && e.isBoss && e.hp > 0; });
 if (bossNowDead && ss) {
 var lootRes = rollBossInstanceLootForActiveClass(this, ss, this.currentInstanceId);
 if (lootRes && lootRes.ok && lootRes.item) {
 var potDrop = null;
 if (p) {
 ensureStep13ArmoryProfileFields(p);
 p.relicLeadScrolls = (Number(p.relicLeadScrolls) || 0) + 1;
 potDrop = grantCollectiblePotionDrop(ss, p.activeClassId, lootRes.tier === 'GRAND_TRIAL' ? 'GRAND_TRIAL' : ((lootRes.veteranTier || 0) >= 5 ? 'APEX_BOSS' : 'DUNGEON_BOSS'));
 ss.save();
 }
 showToast('Boss Coffer [' + lootRes.rarity.replace('_', ' ') + ']: Looted ' + lootRes.item.name + (potDrop ? (' + 1 ' + potDrop.name) : '') + (lootRes.sealGranted ? ' + 1 Sovereign Seal!' : '!'));
 } else if (lootRes && lootRes.consolation) {
 showToast('Weekly Raid Assist Reward: ' + lootRes.consolation);
 }
 }
 }

 /* Apply Live (3pc) Stat Delta & (5pc) Combat Procs on Local Hero (0.0 Enemy Dmg on Cleric!) */
 var lh = this.getLocalHero ? this.getLocalHero() : null;
 if (lh && ss && !this.pausedByStartMenu) {
 var cidNow = (p && p.activeClassId) || lh.classId || 'ironclad_vanguard';
 var sum = computeActiveHeroSetSummary(ss, cidNow);

 var prevSetAtk = Number(lh.__v100SetBonusAtk) || 0;
 var prevSetDef = Number(lh.__v100SetBonusDef) || 0;
 var prevSetHp = Number(lh.__v100SetBonusHp) || 0;
 lh.atk = Math.max(12, (Number(lh.atk) || 48) - prevSetAtk + sum.bonusAtk);
 lh.def = Math.max(15, (Number(lh.def || lh.armor) || 80) - prevSetDef + sum.bonusDef);
 lh.armor = lh.def;
 lh.maxHp = Math.max(400, (Number(lh.maxHp) || 1200) - prevSetHp + sum.bonusHp);
 if (lh.hp > lh.maxHp) lh.hp = lh.maxHp;
 lh.__v100SetBonusAtk = sum.bonusAtk;
 lh.__v100SetBonusDef = sum.bonusDef;
 lh.__v100SetBonusHp = sum.bonusHp;

 if ((Number(lh.__v14PotionRegenUntilMs) || 0) > Date.now()) {
 var pDt = Math.min(0.1, Math.max(0.016, Number(dt) || 0.05));
 lh.resource = Math.min(lh.maxResource || 100, (Number(lh.resource) || 0) + 6.5 * pDt);
 }
 if (sum.has5pc && sum.bestSet && this.inCombat) {
 triggerFivePieceCombatProcIfReady(this, lh, sum.bestSet);
 }
 }
 return out;
 };

 if (CWP.step) CWP.step = step10cWrapper;
 else CWP.stepTick = step10cWrapper;
 }
 }

 function triggerFivePieceCombatProcIfReady(world, hero, sDef) {
 if (!world || !hero || !sDef || !sDef.fivePiece) return;
 var p5 = sDef.fivePiece;
 var cdKey = hero.id + ':' + sDef.setId;
 var now = Date.now();
 if (now < (s10c.procCooldowns[cdKey] || 0)) return;

 var hAct = hero.actionState && String(hero.actionState.mode || '');
 var isActing = !!(hAct && (hero.actionState.timer || 0) > 0.04);
 var isLowHp = hero.maxHp > 0 && (hero.hp / hero.maxHp) <= 0.65;
 if (!isActing && !hero.isBlocking && !isLowHp) return;

 s10c.procCooldowns[cdKey] = now + Math.max(4, Number(p5.cdSec) || 7) * 1000;
 var isCleric = (hero.classId === 'sanctum_cleric' || sDef.classId === 'sanctum_cleric');

 /* DEC-007: Sanctum Cleric 5-Piece Procs are 100% restorative (0.0 enemy damage!) */
 if (isCleric) {
 var party = Array.isArray(world.party) ? world.party.filter(function (m) { return m && m.hp > 0; }) : [hero];
 var pctWard = Math.max(0.10, Math.min(0.34, (Number(p5.scaleVal) || 18) / 100));
 party.forEach(function (ally) {
 var barAmt = Math.round((ally.maxHp || 1200) * pctWard);
 ally.barrier = Math.max(Number(ally.barrier) || 0, barAmt);
 var mend = Math.round((ally.maxHp || 1200) * 0.08);
 ally.hp = Math.min(ally.maxHp || 1200, (ally.hp || 1) + mend);
 if (p5.procKind === 'CLERIC_ALLY_SUSTAIN') {
 ally.resource = Math.min(ally.maxResource || 100, (ally.resource || 0) + 12);
 }
 });
 if (p5.procKind === 'CLERIC_CD_TRIM' && hero.cooldowns) {
 Object.keys(hero.cooldowns).forEach(function (k) {
 if (hero.cooldowns[k] > 0) hero.cooldowns[k] = Math.max(0, hero.cooldowns[k] - 1.0);
 });
 }
 return;
 }

 if (hero.classId === 'ironclad_vanguard') {
 var wPct = Math.max(0.12, Math.min(0.30, (Number(p5.scaleVal) || 16) / 100));
 hero.barrier = Math.max(Number(hero.barrier) || 0, Math.round((hero.maxHp || 1500) * wPct));
 if (p5.procKind === 'TANK_PARTY_WARD' && Array.isArray(world.party)) {
 world.party.forEach(function (m) {
 if (m && m.hp > 0) m.barrier = Math.max(Number(m.barrier) || 0, Math.round((m.maxHp || 1200) * (wPct * 0.75)));
 });
 }
 if (p5.procKind === 'TANK_POSTURE_SUSTAIN') {
 hero.resource = Math.min(hero.maxResource || 100, (hero.resource || 0) + 10);
 }
 return;
 }

 /* Magicka / Stamina DPS 5-Piece Procs */
 var tid = world.hardLockedEnemyId || world.selectedUnitId;
 var tgt = Array.isArray(world.enemies)
 ? (world.enemies.find(function (e) { return e && e.hp > 0 && e.id === tid; }) ||
 world.enemies.find(function (e) { return e && e.hp > 0 && Math.hypot((e.x || 0) - (hero.x || 0), (e.z || 0) - (hero.z || 0)) <= 16; }))
 : null;
 if (tgt) {
 var procDmg = Math.max(18, Math.round((Number(hero.atk) || 60) * ((Number(p5.scaleVal) || 22) / 18)));
 tgt.hp = Math.max(0, tgt.hp - procDmg);
 if (p5.procKind === 'DPS_RESOURCE_ARC') {
 hero.resource = Math.min(hero.maxResource || 100, (hero.resource || 0) + 12);
 } else if (p5.procKind === 'DPS_LIFESTEAL') {
 hero.hp = Math.min(hero.maxHp || 1200, (hero.hp || 1) + Math.round((hero.maxHp || 1200) * 0.06));
 }
 if (world.callbacks && world.callbacks.onFct) {
 world.callbacks.onFct({
 x: tgt.x, y: 1.04, z: tgt.z,
 text: String(procDmg),
 color: '#ea580c',
 kind: 'PLAYER_DOT',
 sourceId: hero.id
 });
 }
 }
 }

 /* ==========================================================================
 * 6. UPGRADED 52-SET RELIC CODEX UI, TOP INSPECTOR [EQUIP], 3-WAY STATS,
 * PLAIN-ENGLISH LABELS & GLOBAL D-12 / C-01 / GT-01 SCRUB
 * ========================================================================== */
 function scrubOpenWorldEntranceNames() {
 var OW = root.LFGOpenWorld;
 if (!OW || !OW.REGION_SPECS || OW.__v100EntrancesScrubbed) return;
 OW.__v100EntrancesScrubbed = true;
 Object.keys(OW.REGION_SPECS).forEach(function (rk) {
 var sp = OW.REGION_SPECS[rk];
 if (sp && Array.isArray(sp.worldEntrances)) {
 sp.worldEntrances.forEach(function (ent) {
 if (ent && ent.name) ent.name = scrubRawInstanceCodes(ent.name);
 });
 }
 });
 }

 function render52SetRelicCodexModal() {
 if (typeof document === 'undefined') return;
 var modal = document.getElementById('v100-relic-codex-modal');
 if (!modal) return;
 var ss = resolveSaveStore();
 var w = resolveWorld();
 if (!ss || !ss.profile) return;
 registerAll52SetsInEngine();
 var p = ensureStep10cProfileFields(ss);

 var shardPill = document.getElementById('v100-codex-shard-pill');
 var tabsBox = document.getElementById('v100-codex-class-tabs');
 var grid = document.getElementById('v100-codex-sets-grid');
 var deconBox = document.getElementById('v100-codex-decon-list');
 if (!tabsBox || !grid || !deconBox) return;

 if (shardPill) {
 shardPill.textContent = (p.relicShards || 0) + ' Relic Shards | ' + (p.sovereignTemperingSeals || 0) + ' Sovereign Seals';
 }

 var activeCid = p.activeClassId || 'ironclad_vanguard';
 var roleCid = (s10c.codexRoleFilter === 'ACTIVE') ? activeCid : s10c.codexRoleFilter;

 var roleTabs = [
 { id: 'ACTIVE', label: 'Current Role (13)' },
 { id: 'ALL', label: 'All 52 Sets' },
 { id: 'ironclad_vanguard', label: 'Tank (13)' },
 { id: 'sanctum_cleric', label: 'Healer (13)' },
 { id: 'arcane_magus', label: 'Magus (13)' },
 { id: 'shadow_skirmisher', label: 'Skirmisher (13)' }
 ];
 var tierTabs = [
 { id: 'ALL', label: 'All Tiers' },
 { id: 'OVERLAND', label: 'Overland & Caves (12)' },
 { id: 'DUNGEON', label: 'Regional Dungeons (24)' },
 { id: 'GRAND_TRIAL', label: 'Weekly Grand Trials (16)' }
 ];

 tabsBox.innerHTML =
 '<div style="display:flex;gap:4px;flex-wrap:wrap;width:100%;">' +
 roleTabs.map(function (t) {
 return '<button type="button" class="btn' + (s10c.codexRoleFilter === t.id ? ' primary' : '') + '" data-s10crole="' + t.id + '" style="padding:3px 8px;font-size:9.6px;">' + esc(t.label) + '</button>';
 }).join('') +
 '</div>' +
 '<div style="display:flex;gap:4px;flex-wrap:wrap;width:100%;margin-top:3px;">' +
 tierTabs.map(function (t) {
 return '<button type="button" class="btn' + (s10c.codexTierFilter === t.id ? ' primary' : '') + '" data-s10ctier="' + t.id + '" style="padding:2px 8px;font-size:9px;">' + esc(t.label) + '</button>';
 }).join('') +
 '</div>';

 tabsBox.querySelectorAll('[data-s10crole]').forEach(function (b) {
 b.addEventListener('click', function () {
 s10c.codexRoleFilter = b.getAttribute('data-s10crole');
 render52SetRelicCodexModal();
 });
 });
 tabsBox.querySelectorAll('[data-s10ctier]').forEach(function (b) {
 b.addEventListener('click', function () {
 s10c.codexTierFilter = b.getAttribute('data-s10ctier');
 render52SetRelicCodexModal();
 });
 });

 var filteredSets = ALL_52_ROLE_SETS.filter(function (s) {
 if (roleCid !== 'ALL' && s.classId !== roleCid) return false;
 if (s10c.codexTierFilter !== 'ALL' && s.setTier !== s10c.codexTierFilter) return false;
 return true;
 });

 var slots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
 var weekKey = getCurrentMondayUtcWeekKey();

 grid.innerHTML = filteredSets.map(function (s) {
 var rec = p.relicCodex[s.setId] || {};
 var discCnt = slots.filter(function (sl) { return !!rec[sl]; }).length;
 var cost = Math.round(75 - ((Math.max(1, discCnt) - 1) / 4) * 50);
 var tierCol = s.setTier === 'GRAND_TRIAL' ? '#facc15' : (s.setTier === 'DUNGEON' ? '#c084fc' : '#38bdf8');
 var weeklyLocked = (s.setTier === 'GRAND_TRIAL' && p.weeklyTrialLockouts[s.regionKey] === weekKey);

 var slotBtns = slots.concat(['WEAPON']).map(function (sl) {
 var known = !!rec[sl];
 return '<button type="button" class="btn' + (known ? ' primary' : '') + '" data-s10crecon="' + esc(s.setId) + '" data-sl="' + sl + '"' + (!known || (w && w.inCombat) ? ' disabled' : '') + ' style="padding:2px 6px;font-size:8.8px;">' +
 (known ? '&#10003; ' : '&#128274; ') + sl.slice(0, 4) + (known ? (' (' + cost + ')') : '') +
 '</button>';
 }).join('');

 return '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;border-left:3.5px solid ' + tierCol + ';">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
 '<strong style="color:' + tierCol + ';font-size:11.1px;">' + esc(s.displayName) + '</strong>' +
 '<span class="pill" style="font-size:8.6px;color:#fde68a;">' + discCnt + '/5 | ' + cost + ' Shards</span>' +
 '</div>' +
 '<div style="font-size:8.8px;color:#93c5fd;font-weight:700;">Source: ' + esc(s.sourceLabel) +
 (weeklyLocked ? (' <span style="color:#fca5a5;">(Weekly Coffer Claimed -- 25% Friend-Assist Active | Resets ' + getNextMondayResetCountdownText() + ')</span>') : '') +
 '</div>' +
 '<div style="font-size:9.3px;color:#bbf7d0;"><strong>(3pc) ' + esc(s.threePiece.displayName) + ':</strong> ' + esc(s.threePiece.desc) + '</div>' +
 '<div style="font-size:9.3px;color:#cbd5e1;"><strong>(5pc) ' + esc(s.fivePiece.displayName) + ':</strong> ' + esc(s.fivePiece.desc) + '</div>' +
 '<div style="display:flex;gap:3px;flex-wrap:wrap;margin-top:2px;">' + slotBtns + '</div>' +
 '</div>';
 }).join('');

 grid.querySelectorAll('[data-s10crecon]').forEach(function (b) {
 b.addEventListener('click', function () {
 var Hyb = root.LFGHybridEso;
 if (Hyb && typeof Hyb.reconstructItemFromRelicCodex === 'function') {
 var res = Hyb.reconstructItemFromRelicCodex(b.getAttribute('data-s10crecon'), b.getAttribute('data-sl'));
 if (res && res.ok && res.item) {
 res.item.astralRank = getCurrentHeroAstralCapRank(ss);
 res.item.originPlace = 'Set Collection Reconstruction';
 ss.save();
 showToast('Reconstructed [' + (res.item.itemName || res.item.name) + '] (-' + res.cost + ' Relic Shards)!');
 render52SetRelicCodexModal();
 } else if (res) {
 showToast(res.reason);
 }
 }
 });
 });

 /* Deconstruct List (Strictly Active-Role or Unmarked Green/Blue/Purple, 3x Shards: +75 / +105!) */
 var deconHdr = deconBox.previousElementSibling;
 if (deconHdr && deconHdr.tagName === 'STRONG') {
 deconHdr.textContent = 'Deconstruct Spare Bag Relics (+75 Shards Green/Blue, +105 Shards Purple + 3x Forge Materials)';
 }
 var deconItems = (p.inventory || []).filter(function (it) {
 return it && !it.locked && !it.isRagtag && it.rarity !== 'RAGTAG_WORN' && it.rarity !== 'LEGENDARY_GOLD';
 });
 if (deconItems.length === 0) {
 deconBox.innerHTML = '<div style="font-size:10px;color:#94a3b8;">No unlocked Green/Blue/Purple relics in Carry Bag (Gold Legendary items are protected).</div>';
 } else {
 deconBox.innerHTML = deconItems.slice(0, 20).map(function (it) {
 var iid = it.itemId || it.id;
 var shAmt = (it.rarity === 'EPIC_PURPLE') ? 105 : 75;
 return '<div style="display:flex;justify-content:space-between;align-items:center;padding:3px 6px;background:rgba(15,13,28,0.85);border-radius:6px;font-size:9.8px;">' +
 '<span><strong>' + esc(scrubRawInstanceCodes(it.itemName || it.name)) + '</strong> (' + esc(formatItemEffectiveLevelLabel(it)) + ')</span>' +
 '<button type="button" class="btn primary" data-s10cdecon="' + esc(iid) + '" style="padding:2px 8px;font-size:9px;">Deconstruct (+' + shAmt + ' Shards)</button>' +
 '</div>';
 }).join('');
 deconBox.querySelectorAll('[data-s10cdecon]').forEach(function (b) {
 b.addEventListener('click', function () {
 var Hyb = root.LFGHybridEso;
 var r = Hyb.deconstructBagItemForRelicShards(b.getAttribute('data-s10cdecon'));
 if (r && r.ok) {
 showToast('Deconstructed ' + r.itemName + ' -> +' + r.refunded + ' Relic Shards & +3x Forge Materials!');
 render52SetRelicCodexModal();
 } else if (r) {
 showToast(r.reason);
 }
 });
 });
 }

 modal.classList.add('active');
 }

 function ensureStep13ArmoryProfileFields(p) {
 if (!p) return;
 if (!p.unlockedWeaponRelics || typeof p.unlockedWeaponRelics !== 'object') {
 p.unlockedWeaponRelics = {};
 }
 if (typeof p.relicLeadScrolls !== 'number' || !Number.isFinite(p.relicLeadScrolls)) {
 /* Start every adventurer with 1 Sealed First-Bell Relic Lead Scroll so they can excavate their first 2/2 Weapon Relic immediately, +1 more each Daily Charter! */
 p.relicLeadScrolls = 1;
 }
 if (!p.lastDailyLeadDate) p.lastDailyLeadDate = '';
 var todayKey = new Date().toISOString().slice(0, 10);
 if (p.dailyCharter && p.dailyCharter.claimedDate === todayKey && p.lastDailyLeadDate !== todayKey) {
 p.lastDailyLeadDate = todayKey;
 p.relicLeadScrolls += 1;
 }
 }

 function injectStep13ArmoryStyles() {
 if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v130-armory-styles')) return;
 var st = document.createElement('style');
 st.id = 'lfg-v130-armory-styles';
 st.textContent = [
 '/* STEP 13: Crimson-Red LOCKED Item Border & Pill */',
 '.v13-item-locked {',
 '  border-color: #ef4444 !important;',
 '  box-shadow: inset 0 0 0 1px rgba(239, 68, 68, 0.55), 0 2px 8px rgba(153, 27, 27, 0.35) !important;',
 '}',
 '.v13-lock-badge-red {',
 '  display: inline-flex; align-items: center; gap: 3px; padding: 1px 6px; border-radius: 5px;',
 '  background: linear-gradient(135deg, #991b1b, #dc2626); border: 1px solid #fca5a5;',
 '  color: #ffffff; font-size: 8.4px; font-weight: 900; margin-left: 5px;',
 '}',
 '/* Standout Gold-Rimmed Gear & Weapon Set Book Banner */',
 '#v13-prominent-setbook-banner {',
 '  display: flex; align-items: center; justify-content: space-between; gap: 8px; width: 100%;',
 '  padding: 8px 11px; border-radius: 10px; cursor: pointer;',
 '  background: linear-gradient(135deg, rgba(120, 53, 15, 0.88), rgba(46, 16, 101, 0.90));',
 '  border: 2px solid #facc15; color: #fffbeb;',
 '  box-shadow: 0 4px 14px rgba(0,0,0,0.75), inset 0 1px 0 rgba(255,248,220,0.3);',
 '}',
 '#v13-prominent-setbook-banner:hover { border-color: #ffffff; filter: brightness(1.08); }',
 '/* Hide legacy duplicate Set Book cards so ONLY #v13-prominent-setbook-banner renders once! */',
 '#gear-drawer #v100-card-open-codex, #gear-drawer #v100-gear-codex-quickcard, #gear-drawer #v100-gd-open-codex-btn { display: none !important; }',
 '/* Tap-to-Explain Stat Row Styling */',
 '#v100-char-stats-panel [data-v13statkey] { cursor: pointer; border-radius: 5px; transition: background 0.14s ease; }',
 '#v100-char-stats-panel [data-v13statkey]:hover { background: rgba(250, 204, 21, 0.14); }'
 ].join('\n');
 document.head.appendChild(st);
 }

 function isItemForHeroClass(it, cid) {
 if (!it) return false;
 var reqC = it.requiredClassId || it.classId || '';
 if (reqC && reqC !== cid) return false;
 var wid = String(it.weaponId || it.weaponArchetypeId || '');
 if (wid && wid !== 'bare_fists' && WEAPON_2PC_RELIC_CATALOG[wid]) {
 if (WEAPON_2PC_RELIC_CATALOG[wid].classId !== cid) return false;
 }
 return true;
 }

 function computeUpgradePreviewForInspector(it, p, heroLv) {
 if (!it) return null;
 var rar = String(it.rarity || 'COMMON_IRON').toUpperCase();
 var tier = String(it.setTier || 'OVERLAND').toUpperCase();
 if (rar === 'LEGENDARY_GOLD') {
 return { maxed: true, line: 'Maximum Legendary Gold Quality Reached!' };
 }
 if (tier === 'GRAND_TRIAL') {
 return { maxed: true, line: 'Weekly Grand Trial Relic (Drops at Legendary Gold).' };
 }
 if (tier === 'DUNGEON' || it.rarityLockedByContent) {
 if (rar === 'EPIC_PURPLE') {
 var seals = Number(p.sovereignTemperingSeals) || 0;
 return {
 canDo: heroLv >= 50 && seals >= 1,
 isSeal: true,
 title: 'Ascend Purple [Epic] -> Gold [Legendary] (+18% All Stats)',
 costLine: 'Spend: 1 Sovereign Tempering Seal (Have ' + seals + ') | Requires Hero Lv. 50 (Now Lv.' + heroLv + ')'
 };
 }
 return {
 lockedByTier: true,
 line: 'Dungeon Set Rarity is earned by Dungeon Difficulty: Normal = Blue, Veteran = Purple, Vet +5 Apex = Gold + Sovereign Seal.'
 };
 }
 /* Overland Upgrade Preview: Spend -> Get */
 var ore = Number(p.aetherIronOre) || 0;
 var ash = Number(p.temperingFlux) || 0;
 var amb = Number(p.resonantCatalysts) || 0;
 if (rar === 'COMMON_IRON') {
 return {
 canDo: heroLv >= 15 && ash >= 4,
 reqLv: 15,
 title: 'Upgrade Green [Common] -> Blue [Rare] (+16% Power, Armor & HP)',
 costLine: 'You Spend: Cinder-Ash (' + ash + ' owned) & Bell-Iron (' + ore + ' owned) | Unlocks at Hero Lv. 15+ (Now Lv.' + heroLv + ')'
 };
 }
 if (rar === 'RARE_BLUE') {
 return {
 canDo: heroLv >= 35 && ash >= 8 && amb >= 1,
 reqLv: 35,
 title: 'Upgrade Blue [Rare] -> Purple [Epic] (+18% Power, Armor & HP)',
 costLine: 'You Spend: 8 Cinder-Ash (' + ash + ' owned) + 1 First-Bell Amber (' + amb + ' owned) | Unlocks at Hero Lv. 35+ (Now Lv.' + heroLv + ')'
 };
 }
 return {
 canDo: heroLv >= 50 && ash >= 12 && amb >= 2,
 reqLv: 50,
 title: 'Upgrade Purple [Epic] -> Gold [Legendary] (+18% Power, Armor & HP)',
 costLine: 'You Spend: 12 Cinder-Ash (' + ash + ' owned) + 2 First-Bell Amber (' + amb + ' owned) | Unlocks at Hero Lv. 50 (Now Lv.' + heroLv + ')'
 };
 }

 function excavateWeaponRelic2pcLead(ss, w, relicId) {
 if (w && w.inCombat) {
 showToast('Finish active combat before excavating a Weapon Relic Lead!');
 return false;
 }
 var p = ensureStep10cProfileFields(ss);
 ensureStep13ArmoryProfileFields(p);
 var cid = p.activeClassId || 'ironclad_vanguard';
 var spec = null;
 Object.keys(WEAPON_2PC_RELIC_CATALOG).forEach(function (k) {
 if (WEAPON_2PC_RELIC_CATALOG[k].relicId === relicId) spec = WEAPON_2PC_RELIC_CATALOG[k];
 });
 if (!spec) return false;

 var alreadyOwned = !!p.unlockedWeaponRelics[spec.relicId];
 if (!alreadyOwned && (Number(p.relicLeadScrolls) || 0) < 1) {
 showToast('Need 1 Sealed Relic Lead Scroll -- Complete your Daily Charter in Settings or defeat a Dungeon Boss to earn a new Lead!');
 return false;
 }
 if (!alreadyOwned) {
 p.relicLeadScrolls = Math.max(0, (Number(p.relicLeadScrolls) || 0) - 1);
 p.unlockedWeaponRelics[spec.relicId] = true;
 }

 /* Forge / deliver a level-matched Rare/Epic 2/2 Weapon Relic directly into the hero's Carry Bag (or attune equipped weapon)! */
 var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
 var heroLv = Math.max(1, Math.min(50, Number(cp && cp.level) || 1));
 var astRank = (heroLv >= 50) ? getCurrentHeroAstralCapRank(ss) : 0;
 var rar = heroLv >= 35 ? 'EPIC_PURPLE' : 'RARE_BLUE';
 var tMult = computeAstralTierMultiplier(heroLv, astRank, rar);
 var uid = 'wrel2_' + spec.weaponId + '_' + Date.now();
 var relicItem = {
 id: uid,
 itemId: uid,
 kind: 'WEAPON',
 slot: 'WEAPON',
 classId: cid,
 requiredClassId: cid,
 weaponId: spec.weaponId,
 weaponArchetypeId: spec.weaponId,
 isWeaponRelic2pc: true,
 weaponRelicId: spec.relicId,
 setName: spec.displayName,
 setTier: 'OVERLAND',
 rarity: rar,
 itemLevel: heroLv,
 astralRank: astRank,
 originPlace: 'Excavated Relic Lead',
 name: spec.displayName.replace(/\s*\(2\/2\)$/, ''),
 itemName: spec.displayName.replace(/\s*\(2\/2\)$/, ''),
 basePower: Math.round(114 + heroLv * 5.4 + astRank * 1.9),
 atk: Math.round((22 + spec.atk * 0.4) * tMult),
 atkBonus: Math.round((22 + spec.atk * 0.4) * tMult),
 def: Math.round((14 + spec.def * 0.35) * tMult),
 defBonus: Math.round((14 + spec.def * 0.35) * tMult),
 hpBonus: Math.round((95 + spec.hp * 0.4) * tMult)
 };
 if (!Array.isArray(p.inventory)) p.inventory = [];
 p.inventory.unshift(relicItem);
 s10c.lastInspectedItemId = uid;
 s10c.inspectorClosed = false;
 ss.save();
 showToast('Excavated 2/2 Weapon Relic: [' + relicItem.name + ']! Tap [Equip Now] in your Inspector to wield it.');
 return true;
 }

 function renderWeaponRelicsLeadsPane(paneEl, ss, w, cid) {
 if (!paneEl || !ss || !ss.profile) return;
 var p = ss.profile;
 ensureStep13ArmoryProfileFields(p);
 var specs = Object.keys(WEAPON_2PC_RELIC_CATALOG)
 .map(function (k) { return WEAPON_2PC_RELIC_CATALOG[k]; })
 .filter(function (s) { return s.classId === cid; });

 var eqW = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
 var eqArch = eqW ? String(eqW.weaponId || eqW.weaponArchetypeId || '') : '';

 paneEl.innerHTML =
 '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:4px;border-color:#facc15;background:rgba(30,22,48,0.92);">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:4px;">' +
 '<strong style="color:#fde047;font-size:11.2px;">2-Piece (2/2) Weapon Relics &amp; Lore Leads</strong>' +
 '<span class="pill" style="color:#4ade80;border-color:#4ade80;">Relic Lead Scrolls: ' + (p.relicLeadScrolls || 0) + '</span>' +
 '</div>' +
 '<div style="font-size:9.5px;color:#cbd5e1;line-height:1.35;">Armor sets use your <strong>5 Armor Slots (5/5)</strong>. Weapons grant their own separate <strong>2-Piece (2/2) Weapon Relic Bonus</strong> -- Sword &amp; Shield, Dual Blades, and Two-Handed Staves/Rods/Spears all count as a full <strong>2/2</strong>! Complete your Daily Charter or clear Dungeons to earn Relic Lead Scrolls.</div>' +
 '</div>' +
 specs.map(function (sp) {
 var unl = !!p.unlockedWeaponRelics[sp.relicId];
 var activeNow = unl && (eqArch === sp.weaponId);
 return '<div class="slot-row" style="flex-direction:column;align-items:stretch;gap:5px;border-left:3.5px solid ' + (activeNow ? '#4ade80' : '#facc15') + ';">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
 '<strong style="color:#fef08a;font-size:11px;">' + esc(sp.displayName) + '</strong>' +
 '<span class="pill" style="font-size:8.6px;color:' + (activeNow ? '#4ade80' : (unl ? '#fde68a' : '#93c5fd')) + ';">' + (activeNow ? 'ACTIVE (2/2)' : (unl ? 'DISCOVERED' : '1 LEAD SCROLL')) + '</span>' +
 '</div>' +
 '<div style="font-size:9.1px;color:#93c5fd;font-style:italic;">Lead: ' + esc(sp.leadLore) + '</div>' +
 '<div style="font-size:9.6px;color:#bbf7d0;"><strong>' + esc(sp.bonusTitle) + ':</strong> ' + esc(sp.bonusDesc) + '</div>' +
 '<div style="display:flex;justify-content:flex-end;">' +
 '<button type="button" class="btn primary" data-v13claimwrel="' + esc(sp.relicId) + '">' +
 (unl ? 'Re-Claim Level-Matched Copy (Free)' : 'Excavate Weapon Relic (Spend 1 Lead)') +
 '</button>' +
 '</div>' +
 '</div>';
 }).join('');

 paneEl.querySelectorAll('[data-v13claimwrel]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var rid = b.getAttribute('data-v13claimwrel');
 if (excavateWeaponRelic2pcLead(ss, w, rid)) {
 s10c.activeBagSubTab = 'BAG';
 s10c.bagCollapsed = false;
 var tabBag = document.getElementById('gd-tab-bag-btn');
 if (tabBag) tabBag.click();
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 25);
 }
 });
 });
 }

 function wireTapToExplainCharacterStats(statsPanel, cid) {
 if (!statsPanel) return;
 var isMag = (cid === 'arcane_magus' || cid === 'sanctum_cleric');
 var pwrType = isMag ? 'Magic & Holy Power' : 'Physical Weapon Power';
 var resType = isMag ? 'Max Magicka' : 'Max Stamina';

 var STAT_DEFINITIONS = {
 POWER: pwrType + ': Increases BOTH your Basic Attack (ATK) damage and all 5-bar Ability / Healing output for ' + ((ROLE_BADGE_META[cid] && ROLE_BADGE_META[cid].short) || 'your class') + '.',
 ABILITY: 'Ability Potency Bonus: Extra multiplier applied specifically to your 5-bar Class & Weapon Skills and Ultimates (weave a skill right after ATK for +15% more!).',
 ARMOR: 'Armor & Mitigation: Reduces all incoming enemy Physical and Elemental hit damage. Tanks also gain extra block mitigation while holding BLOCK.',
 HEALTH: 'Max Health (HP): Your total life pool before falling. Barrier shields (blue/gold wards) absorb hits on top of Max Health.',
 RESOURCE: resType + ': Fuels your active bar skills (20-26 per cast) and Dodge/Block. Basic ATK hits restore +5 to +9 ' + (isMag ? 'Magicka' : 'Stamina') + '!',
 CRIT: 'Critical Strike Chance: Your chance on any attack, DoT, or heal to land a Critical (1.48x golden "!" output).'
 };

 var tipBox = document.getElementById('v13-stat-tap-tooltip');
 if (!tipBox) {
 tipBox = document.createElement('div');
 tipBox.id = 'v13-stat-tap-tooltip';
 tipBox.style.cssText = 'font-size:9.3px;color:#fef9c3;background:rgba(120,53,15,0.42);border:1px solid rgba(250,204,21,0.55);border-radius:7px;padding:5px 8px;margin-top:3px;line-height:1.35;';
 tipBox.textContent = 'Tip: Tap any Character Stat above (Power, Armor, Health, Crit, or ' + resType + ') to see exactly what it boosts!';
 statsPanel.insertBefore(tipBox, statsPanel.lastElementChild || null);
 }

 var kids = statsPanel.querySelectorAll('div, span');
 for (var i = 0; i < kids.length; i++) {
 var el = kids[i];
 if (el.id === 'v13-stat-tap-tooltip' || el.id === 'v100-step10c-stat-explain' || el.dataset.v13statBound === '1') continue;
 var tx = String(el.textContent || '').toLowerCase();
 if (!tx || tx.length > 90) continue;
 var key = '';
 if (/crit/.test(tx)) key = 'CRIT';
 else if (/ability|skill dmg|spell bonus/.test(tx)) key = 'ABILITY';
 else if (/power|atk|damage|healing pwr/.test(tx) && !/active set/.test(tx)) key = 'POWER';
 else if (/armor|def|mitig/.test(tx) && !/active set/.test(tx)) key = 'ARMOR';
 else if (/health|\bhp\b/.test(tx) && !/active set/.test(tx)) key = 'HEALTH';
 else if (/stamina|magicka|resource/.test(tx)) key = 'RESOURCE';
 if (key && el.children.length <= 3) {
 el.dataset.v13statBound = '1';
 el.setAttribute('data-v13statkey', key);
 (function (kName) {
 el.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var msg = STAT_DEFINITIONS[kName];
 if (tipBox) tipBox.textContent = msg;
 });
 })(key);
 }
 }
 }

 function enhanceArmoryInspectorStatsAndPlainEnglish() {
 if (typeof document === 'undefined') return;
 injectStep13ArmoryStyles();
 var gd = document.getElementById('gear-drawer');
 if (!gd || !gd.classList.contains('open')) return;
 var ss = resolveSaveStore();
 var w = resolveWorld();
 if (!ss || !ss.profile) return;
 var p = ensureStep10cProfileFields(ss);
 ensureStep13ArmoryProfileFields(p);
 var cid = p.activeClassId || 'ironclad_vanguard';
 var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
 var heroLv = Math.max(1, Number(cp && cp.level) || 1);
 var roleBadgeHtml = getRoleShieldBadgeHtml(cid);

 /* 6A. Standout Gold-Rimmed [Gear & Weapon Set Book] Banner + Sanctuary Potion Belt Card inside Gear Drawer! */
 var resTiles = document.getElementById('gd-resource-tiles');
 if (resTiles && resTiles.parentNode && !document.getElementById('v13-prominent-setbook-banner')) {
 var sbBtn = document.createElement('button');
 sbBtn.type = 'button';
 sbBtn.id = 'v13-prominent-setbook-banner';
 sbBtn.innerHTML =
 '<span style="display:flex;flex-direction:column;text-align:left;gap:1px;">' +
 '<strong style="font-size:11.6px;color:#fde047;">&#128214; Open Gear &amp; Weapon Set Book (52 Sets)</strong>' +
 '<span style="font-size:9.1px;color:#e2e8f0;">View all 5-Piece Armor Sets, 2-Piece Weapon Relics &amp; reconstruct discovered pieces with Shards</span>' +
 '</span>' +
 '<span class="pill" style="background:#854d0e;border-color:#fde047;color:#fffbeb;flex-shrink:0;">View Sets &rarr;</span>';
 sbBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 render52SetRelicCodexModal();
 });
 resTiles.parentNode.insertBefore(sbBtn, resTiles);

 /* Sanctuary Potion Belt & Active Meal Status Card right below supplies! */
 var potCard = document.createElement('div');
 potCard.id = 'v13-potion-belt-card';
 potCard.className = 'slot-row';
 potCard.style.cssText = 'justify-content:space-between;align-items:center;gap:8px;border-color:rgba(74,222,128,0.45);background:rgba(12,26,24,0.88);';
 var mealRow = document.getElementById('gd-buy-meal-btn') && document.getElementById('gd-buy-meal-btn').parentNode;
 if (mealRow && mealRow.parentNode) {
 mealRow.parentNode.insertBefore(potCard, mealRow.nextSibling);
 } else {
 resTiles.parentNode.insertBefore(potCard, resTiles.nextSibling);
 }
 }

 var potEl = document.getElementById('v13-potion-belt-card');
 if (potEl) {
 ensurePotionPouchState(p, cid);
 var allowedPots = getAllowedPotionsForClass(cid);
 var curPotId = p.selectedPotionByClass[cid] || 'POT_HEALTH';
 var potSig = cid + ':' + curPotId + ':' + Math.floor(p.gold || 0) + ':' + allowedPots.map(function (pt) { return pt.potId + '=' + (p.potionCounts[pt.potId] || 0); }).join(',');
 if (potEl.dataset.v14PotSig !== potSig) {
 potEl.dataset.v14PotSig = potSig;
 potEl.style.flexDirection = 'column';
 potEl.style.alignItems = 'stretch';
 potEl.innerHTML =
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap;">' +
 '<strong style="color:#86efac;font-size:10.6px;">&#9879; Class Apothecary Quick-Belt (Tap to Slot on HUD)</strong>' +
 '<span style="font-size:8.8px;color:#fde68a;">15s Combat CD &bull; Filtered for ' + esc((ROLE_BADGE_META[cid] && ROLE_BADGE_META[cid].short) || 'Hero') + '</span>' +
 '</div>' +
 '<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:3px;">' +
 allowedPots.map(function (pt) {
 var cnt = Number(p.potionCounts[pt.potId]) || 0;
 var isSel = (curPotId === pt.potId);
 return '<div data-v14pickpot="' + pt.potId + '" style="display:flex;flex-direction:column;gap:3px;padding:5px 6px;border-radius:7px;cursor:pointer;background:' + (isSel ? 'rgba(6,78,59,0.55)' : 'rgba(15,23,42,0.9)') + ';border:1.5px solid ' + (isSel ? '#4ade80' : (pt.bossOnly ? '#facc15' : 'rgba(148,163,184,0.35)')) + ';">' +
 '<div style="display:flex;justify-content:space-between;align-items:center;gap:3px;">' +
 '<strong style="font-size:9.3px;color:' + pt.color + ';overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + esc(pt.shortLbl) + '</strong>' +
 '<span class="pill" style="padding:0 5px;font-size:8.8px;color:' + (cnt > 0 ? '#fffbeb' : '#fca5a5') + ';">x' + cnt + '</span>' +
 '</div>' +
 '<div style="font-size:8.1px;color:#cbd5e1;line-height:1.25;">' + esc(pt.bossOnly ? '+375 HP, +40 Res & +8% Stats' : (pt.hpBase > 0 ? ('+' + (pt.hpBase + (heroLv - 1) * pt.hpPerLv) + ' HP') : ('+' + pt.resGain + ' Res + Surge'))) + '</div>' +
 '<div style="display:flex;gap:3px;margin-top:auto;">' +
 (pt.goldPrice > 0
   ? ('<button type="button" class="btn" data-v14buypot="' + pt.potId + '" style="width:100%;padding:2px 4px;font-size:8.2px;">Buy +1 (' + pt.goldPrice + 'g)</button>')
   : (cnt > 0
      ? ('<button type="button" class="btn" data-v14sharepot="' + pt.potId + '" style="width:100%;padding:2px 4px;font-size:8.1px;border-color:#fde047;color:#fef08a;">Share Co-Op</button>')
      : '<span style="font-size:7.9px;color:#fde68a;font-weight:700;">Boss / Coffer Drop</span>')) +
 '</div>' +
 '</div>';
 }).join('') +
 '</div>';

 potEl.querySelectorAll('[data-v14pickpot]').forEach(function (el) {
 el.addEventListener('click', function (ev) {
 if (ev.target && ev.target.closest && ev.target.closest('button')) return;
 ev.stopPropagation();
 var pid = el.getAttribute('data-v14pickpot');
 p.selectedPotionByClass[cid] = pid;
 ss.save();
 potEl.dataset.v14PotSig = '';
 syncHudPotionQuickslotButton();
 enhanceArmoryInspectorStatsAndPlainEnglish();
 showToast('Slotted ' + COLLECTIBLE_POTIONS_CATALOG[pid].name + ' on HUD Potion Button!');
 });
 });
 potEl.querySelectorAll('[data-v14buypot]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var pid = b.getAttribute('data-v14buypot');
 var spec = COLLECTIBLE_POTIONS_CATALOG[pid];
 if (!spec || !spec.goldPrice) return;
 if ((Number(p.gold) || 0) < spec.goldPrice) {
 showToast('Need ' + spec.goldPrice + 'g to buy ' + spec.name + '!');
 return;
 }
 p.gold = Math.floor(Number(p.gold) || 0) - spec.goldPrice;
 p.potionCounts[pid] = (Number(p.potionCounts[pid]) || 0) + 1;
 p.selectedPotionByClass[cid] = pid;
 ss.save();
 potEl.dataset.v14PotSig = '';
 syncHudPotionQuickslotButton();
 enhanceArmoryInspectorStatsAndPlainEnglish();
 showToast('Purchased +1 ' + spec.name + ' (x' + p.potionCounts[pid] + ')!');
 });
 });
 potEl.querySelectorAll('[data-v14sharepot]').forEach(function (b) {
 b.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var pid = b.getAttribute('data-v14sharepot');
 var spec = COLLECTIBLE_POTIONS_CATALOG[pid];
 if (!spec || (p.potionCounts[pid] || 0) < 1) return;
 p.potionCounts[pid] -= 1;
 ss.save();
 potEl.dataset.v14PotSig = '';
 syncHudPotionQuickslotButton();
 enhanceArmoryInspectorStatsAndPlainEnglish();
 var shareCode = 'BREW.' + pid + '.' + ((Date.now() % 8999) + 1000);
 if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
 try { root.navigator.clipboard.writeText(shareCode); } catch (_) {}
 }
 showToast('Shared 1 ' + spec.name + ' with Co-Op Squad! (Gift Code copied: ' + shareCode + ')');
 });
 });
 }
 }

 /* 6B. Plain-English Forge & Perk Rewrites + Replace raw class IDs ("ironclad_vanguard") with Role Shield Emblem! */
 var classIdRegex = /\b(ironclad[_\s]vanguard|sanctum[_\s]cleric|arcane[_\s]magus|shadow[_\s]skirmisher)\b/gi;
 var textNodes = gd.querySelectorAll('strong, span, button, option, div');
 for (var i = 0; i < textNodes.length; i++) {
 var el = textNodes[i];
 if (el.children && el.children.length > 0) continue;
 var tx = el.textContent || '';
 if (!tx) continue;
 if (tx.indexOf('3D Alloy & Crest') >= 0 || tx.indexOf('3D Alloy') >= 0) {
 el.textContent = tx.replace(/3D Alloy\s*&\s*Crest/gi, 'Weapon Metal & Glow Theme');
 } else if (tx.indexOf('Reforge City Biome Affix') >= 0 || tx.indexOf('Reroll Bonus Stat Perk') >= 0) {
 el.textContent = 'Reroll Bonus Stat Perk (+HP / +Crit / +Regen)';
 el.title = 'Swaps this item\'s bonus city stat perk (such as +Max HP, +Crit Chance, or +Resource Regen) for a fresh roll.';
 } else if (tx.indexOf('Unified Set-Forge & City Biome Anvil') >= 0) {
 el.textContent = 'Blacksmith Set-Forge & City Weapon Theme';
 } else if (classIdRegex.test(tx)) {
 var cleanedTx = scrubRawInstanceCodes(tx.replace(classIdRegex, '').replace(/\s{2,}/g, ' ').trim());
 el.innerHTML = esc(cleanedTx) + ' ' + roleBadgeHtml;
 } else if (/\b(?:D|C|GT)-\d{1,2}\b/.test(tx)) {
 el.textContent = scrubRawInstanceCodes(tx);
 }
 }

 /* 6C. Strict Per-Class Carry Bag Filtering, Red LOCKED Highlights, Collapsible Carry Bag [v/^] & [Weapon Relics (2/2)] Tab! */
 var bagBtn = document.getElementById('gd-tab-bag-btn');
 var vaultBtn = document.getElementById('gd-tab-vault-btn');
 var bagList = document.getElementById('gd-bag-list');
 if (!s10c.activeBagSubTab) s10c.activeBagSubTab = 'BAG';

 if (bagBtn && vaultBtn && bagBtn.parentNode && !document.getElementById('v13-tab-wrelics-btn')) {
 var wrelBtn = document.createElement('button');
 wrelBtn.type = 'button';
 wrelBtn.id = 'v13-tab-wrelics-btn';
 wrelBtn.className = 'btn';
 wrelBtn.style.cssText = 'flex:1;border-color:#facc15;color:#fef08a;';
 bagBtn.parentNode.appendChild(wrelBtn);

 var wrelPane = document.createElement('div');
 wrelPane.id = 'v13-wrelics-pane';
 wrelPane.style.cssText = 'display:none;flex-direction:column;gap:6px;';
 if (bagList && bagList.parentNode) {
 bagList.parentNode.insertBefore(wrelPane, bagList.nextSibling);
 }

 bagBtn.addEventListener('click', function (ev) {
 if (s10c.activeBagSubTab === 'BAG') {
 /* Toggle Collapse / Expand cleanly without racing base tab click */
 s10c.bagCollapsed = !s10c.bagCollapsed;
 if (s10c.bagCollapsed) {
 ev.stopImmediatePropagation();
 ev.preventDefault();
 }
 } else {
 s10c.activeBagSubTab = 'BAG';
 s10c.bagCollapsed = false;
 }
 s10c.armoryDirty = true;
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 18);
 }, true);
 vaultBtn.addEventListener('click', function () {
 s10c.activeBagSubTab = 'VAULT';
 s10c.bagCollapsed = false;
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 15);
 });
 wrelBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 s10c.activeBagSubTab = 'WRELICS';
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 10);
 });
 }

 var activeClassBagItems = (p.inventory || []).filter(function (it) { return isItemForHeroClass(it, cid); });
 var wrelTabBtn = document.getElementById('v13-tab-wrelics-btn');
 var wrelPaneEl = document.getElementById('v13-wrelics-pane');
 if (wrelTabBtn) {
 wrelTabBtn.innerHTML = 'Weapon Relics (' + (p.relicLeadScrolls || 0) + ' Leads)';
 wrelTabBtn.classList.toggle('primary', s10c.activeBagSubTab === 'WRELICS');
 }
 if (bagBtn) {
 bagBtn.classList.toggle('primary', s10c.activeBagSubTab === 'BAG');
 bagBtn.innerHTML = 'Carry Bag (' + activeClassBagItems.length + ') ' + (s10c.activeBagSubTab === 'BAG' ? (s10c.bagCollapsed ? '&#9654;' : '&#9660;') : '');
 bagBtn.title = 'Tap to Collapse / Expand Carry Bag';
 }
 if (vaultBtn) {
 vaultBtn.classList.toggle('primary', s10c.activeBagSubTab === 'VAULT');
 }

 if (s10c.activeBagSubTab === 'WRELICS') {
 if (bagList) bagList.style.display = 'none';
 if (wrelPaneEl) {
 wrelPaneEl.style.display = 'flex';
 renderWeaponRelicsLeadsPane(wrelPaneEl, ss, w, cid);
 }
 } else {
 if (wrelPaneEl) wrelPaneEl.style.display = 'none';
 if (bagList) {
 bagList.style.display = (s10c.activeBagSubTab === 'BAG' && s10c.bagCollapsed) ? 'none' : 'flex';
 }
 }

 /* Strictly hide off-class rows in Carry Bag + highlight LOCKED items in Crimson Red + add direct 1-tap [Equip] on bag rows! */
 var markLockedAndClassRows = function (container, isBag) {
 if (!container) return;
 var rows = container.querySelectorAll('[data-inspectbag], [data-inspectid], .slot-row');
 for (var ri = 0; ri < rows.length; ri++) {
 var row = rows[ri];
 var iid = row.getAttribute('data-inspectbag') || row.getAttribute('data-inspectid') || '';
 if (!iid) continue;
 var itObj = (p.inventory || []).find(function (x) { return x && (x.itemId === iid || x.id === iid); });
 if (!itObj) {
 var eqW0 = p.equippedWeapons && p.equippedWeapons[cid];
 if (eqW0 && (eqW0.itemId === iid || eqW0.id === iid || iid === 'WEAPON')) itObj = eqW0;
 var eqA0 = (p.equippedArmor && p.equippedArmor[cid]) || {};
 if (!itObj && eqA0[iid]) itObj = eqA0[iid];
 if (!itObj) {
 Object.keys(eqA0).forEach(function (sl) {
 if (eqA0[sl] && (eqA0[sl].itemId === iid || eqA0[sl].id === iid)) itObj = eqA0[sl];
 });
 }
 }
 if (!itObj) continue;

 if (isBag && s10c.activeBagSubTab === 'BAG' && !isItemForHeroClass(itObj, cid)) {
 row.style.setProperty('display', 'none', 'important');
 continue;
 }

 var isLocked = !!itObj.locked;
 row.classList.toggle('v13-item-locked', isLocked);
 var existingBadge = row.querySelector('.v13-lock-badge-red');
 if (isLocked && !existingBadge) {
 var stg = row.querySelector('strong');
 if (stg && stg.parentNode) {
 var lb = document.createElement('span');
 lb.className = 'v13-lock-badge-red';
 lb.innerHTML = '&#128274; LOCKED';
 stg.parentNode.insertBefore(lb, stg.nextSibling);
 }
 } else if (!isLocked && existingBadge) {
 existingBadge.remove();
 }
 }
 };
 markLockedAndClassRows(document.getElementById('gd-equipped-slots'), false);
 markLockedAndClassRows(bagList, true);

 /* STEP 14B GUARANTEE: If Carry Bag is expanded (s10c.activeBagSubTab === 'BAG' && !s10c.bagCollapsed)
  * and visible rows inside #gd-bag-list don't match activeClassBagItems.length, render authoritative rows directly! */
 if (bagList && s10c.activeBagSubTab === 'BAG' && !s10c.bagCollapsed) {
   bagList.style.setProperty('display', 'flex', 'important');
   var visRows = Array.prototype.filter.call(bagList.children || [], function (ch) {
     return ch && ch.style && ch.style.display !== 'none';
   });
   if (activeClassBagItems.length === 0) {
     if (!bagList.querySelector('.v14-empty-bag-note')) {
       bagList.innerHTML = '<div class="v14-empty-bag-note" style="font-size:10px;color:#94a3b8;padding:6px 8px;">Carry Bag is empty for ' + esc((ROLE_BADGE_META[cid] && ROLE_BADGE_META[cid].short) || 'this class') + '. Defeat monsters, unseal chests, or excavate a Weapon Relic Lead!</div>';
     }
   } else if (visRows.length !== activeClassBagItems.length || bagList.querySelector('.v14-empty-bag-note')) {
     var rarColors = { COMMON_IRON: '#34d399', RARE_BLUE: '#60a5fa', EPIC_PURPLE: '#c084fc', LEGENDARY_GOLD: '#facc15' };
     var TU = root.LFGTomeUi11C;
     bagList.innerHTML = activeClassBagItems.map(function (it) {
       var iid = it.itemId || it.id || '';
       var isW = !!(it.weaponId || it.kind === 'WEAPON' || String(it.slot || '').toUpperCase() === 'WEAPON');
       var kindLbl = isW ? 'WEAPON' : ('ARMOR - ' + String(it.slot || 'CHEST').toUpperCase());
       var rCol = rarColors[it.rarity] || '#94a3b8';
       var artUrl = (TU && TU.getDistinctGearArtworkDataUrl) ? TU.getDistinctGearArtworkDataUrl(it) : '';
       return '<div class="slot-row v11c-has-art' + (it.locked ? ' v13-item-locked' : '') + '" data-inspectbag="' + esc(iid) + '" style="border-left:3.5px solid ' + rCol + ';cursor:pointer;flex-wrap:wrap;">' +
         '<div style="display:flex;align-items:center;min-width:0;flex:1;">' +
           (artUrl ? ('<img class="v11c-gear-art-thumb" src="' + artUrl + '" alt="" />') : '') +
           '<div style="min-width:0;">' +
             '<div><span class="v12c-item-kind-pill ' + (isW ? 'wpn' : 'arm') + '">' + esc(kindLbl) + '</span>' +
             '<strong style="color:' + rCol + ';font-size:10.8px;">' + esc(scrubRawInstanceCodes(it.itemName || it.name || 'Relic')) + '</strong>' +
             (it.locked ? '<span class="v13-lock-badge-red">&#128274; LOCKED</span>' : '') + '</div>' +
             '<div style="font-size:9px;color:#cbd5e1;">' + esc(formatItemEffectiveLevelLabel(it)) + ' &bull; +' + (it.atk || it.atkBonus || 0) + ' Pwr / +' + (it.def || it.defBonus || 0) + ' Arm</div>' +
           '</div>' +
         '</div>' +
         '<div style="display:flex;gap:4px;align-items:center;">' +
           '<button type="button" class="btn primary" data-v14quickeq="' + esc(iid) + '" style="padding:3px 8px;font-size:9.4px;">Equip</button>' +
           '<button type="button" class="btn" data-v14quicklock="' + esc(iid) + '" style="padding:3px 7px;font-size:9.2px;' + (it.locked ? 'background:#991b1b;border-color:#fca5a5;color:#fff;' : '') + '">' + (it.locked ? 'Unlock' : 'Lock') + '</button>' +
         '</div>' +
       '</div>';
     }).join('');

     bagList.querySelectorAll('[data-v14quicklock]').forEach(function (lb) {
       lb.addEventListener('click', function (ev) {
         ev.stopImmediatePropagation();
         ev.preventDefault();
         var lid = lb.getAttribute('data-v14quicklock');
         var target = (p.inventory || []).find(function (x) { return x && (x.itemId === lid || x.id === lid); });
         if (target) {
           target.locked = !target.locked;
           ss.save();
           s10c.armoryDirty = true;
           enhanceArmoryInspectorStatsAndPlainEnglish();
         }
       }, true);
     });
     bagList.querySelectorAll('[data-v14quickeq]').forEach(function (eb) {
       eb.addEventListener('click', function (ev) {
         ev.stopImmediatePropagation();
         ev.preventDefault();
         var eid = eb.getAttribute('data-v14quickeq');
         s10c.lastInspectedItemId = eid;
         s10c.inspectorClosed = false;
         enhanceArmoryInspectorStatsAndPlainEnglish();
         var eqBtn = document.getElementById('v13-insp-equip-btn');
         if (eqBtn) eqBtn.click();
       }, true);
     });
   }
 }

 /* 6D. Always-Live Inspector Card (#gd-inspector-card):
 *     - Collapses cleanly when `[X Stop Inspecting]` is tapped (`s10c.inspectorClosed`)
 *     - Always updates for the currently clicked item (never sticks to a previous item!)
 *     - Shows Bold Gold SET NAME at top, Role Shield Emblem, Red LOCKED state,
 *       direct `[Equip Now]` button, and clear `You Spend -> You Get` Upgrade & Reroll previews! */
 var insp = document.getElementById('gd-inspector-card');
 if (insp) {
 if (s10c.inspectorClosed) {
 insp.style.display = 'none';
 } else {
 var eqWCur = (p.equippedWeapons && p.equippedWeapons[cid]) || null;
 var eqACur = (p.equippedArmor && p.equippedArmor[cid]) || {};
 var bagItem = s10c.lastInspectedItemId
 ? activeClassBagItems.find(function (x) { return x && (x.itemId === s10c.lastInspectedItemId || x.id === s10c.lastInspectedItemId); })
 : null;

 var inspectedItem = bagItem;
 if (!inspectedItem && s10c.lastInspectedItemId) {
 if (eqWCur && (eqWCur.itemId === s10c.lastInspectedItemId || eqWCur.id === s10c.lastInspectedItemId || s10c.lastInspectedItemId === 'WEAPON')) {
 inspectedItem = eqWCur;
 } else if (eqACur[s10c.lastInspectedItemId]) {
 inspectedItem = eqACur[s10c.lastInspectedItemId];
 } else {
 Object.keys(eqACur).forEach(function (sl) {
 if (eqACur[sl] && (eqACur[sl].itemId === s10c.lastInspectedItemId || eqACur[sl].id === s10c.lastInspectedItemId)) {
 inspectedItem = eqACur[sl];
 }
 });
 }
 }
 if (!inspectedItem) {
 inspectedItem = activeClassBagItems[0] || eqWCur || eqACur.CHEST || null;
 if (inspectedItem) {
 s10c.lastInspectedItemId = inspectedItem.itemId || inspectedItem.id || '';
 bagItem = activeClassBagItems.find(function (x) { return x === inspectedItem; }) || null;
 }
 }

 if (!inspectedItem) {
 insp.style.display = 'none';
 } else {
 insp.style.display = 'flex';
 insp.classList.toggle('v13-item-locked', !!inspectedItem.locked);

 var oldBar10 = insp.querySelector('#v100-insp-step10c-bar');
 if (oldBar10) oldBar10.remove();

 var masterBox = insp.querySelector('#v13-insp-master-header');
 if (!masterBox) {
 masterBox = document.createElement('div');
 masterBox.id = 'v13-insp-master-header';
 masterBox.style.cssText = 'display:flex;flex-direction:column;gap:5px;padding-bottom:6px;margin-bottom:4px;border-bottom:1px solid rgba(212,175,55,0.38);';
 insp.insertBefore(masterBox, insp.firstChild);
 }

 var isWpnInsp = !!(inspectedItem.weaponId || inspectedItem.kind === 'WEAPON' || String(inspectedItem.slot || '').toUpperCase() === 'WEAPON');
 var wArchInsp = String(inspectedItem.weaponId || inspectedItem.weaponArchetypeId || '');
 var wRelSpec = isWpnInsp ? WEAPON_2PC_RELIC_CATALOG[wArchInsp] : null;
 var sDefInsp = (!isWpnInsp && inspectedItem.setId) ? SETS_52_MAP.get(inspectedItem.setId) : null;

 var setHeadline = isWpnInsp
 ? (wRelSpec ? wRelSpec.displayName : 'Dedicated Class Weapon')
 : (sDefInsp ? (sDefInsp.displayName + ' (5-Piece Armor Set)') : (inspectedItem.setName || 'Traveler Armor Piece'));

 var upg = computeUpgradePreviewForInspector(inspectedItem, p, heroLv);
 var realId = inspectedItem.itemId || inspectedItem.id || '';
 var canEqNow = !!(bagItem && isItemForHeroClass(bagItem, cid) && (!w || !w.inCombat));

 var masterSig = [realId, inspectedItem.rarity, !!inspectedItem.locked, !!bagItem, heroLv, p.aetherIronOre, p.temperingFlux, p.resonantCatalysts, p.sovereignTemperingSeals].join(':');
 if (masterBox.dataset.v13Sig !== masterSig) {
 masterBox.dataset.v13Sig = masterSig;
 masterBox.innerHTML =
 '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">' +
 '<div style="min-width:0;flex:1;">' +
 '<div style="font-size:11.8px;font-weight:900;color:#fde047;letter-spacing:0.25px;">&#10022; ' + esc(setHeadline) + '</div>' +
 '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;margin-top:2px;">' +
 roleBadgeHtml +
 '<span style="font-size:9.3px;color:#cbd5e1;font-weight:800;">' + esc(formatItemEffectiveLevelLabel(inspectedItem)) + '</span>' +
 (inspectedItem.locked ? '<span class="v13-lock-badge-red">&#128274; LOCKED</span>' : '') +
 (inspectedItem.originPlace ? ('<span style="font-size:8.7px;color:#94a3b8;">Found in: ' + esc(scrubRawInstanceCodes(inspectedItem.originPlace)) + '</span>') : '') +
 '</div>' +
 '</div>' +
 '<div style="display:flex;gap:4px;align-items:center;flex-shrink:0;">' +
 (bagItem
 ? ('<button type="button" class="btn primary" id="v13-insp-equip-btn"' + (!canEqNow ? ' disabled' : '') + ' style="background:linear-gradient(135deg,#065f46,#059669);border-color:#6ee7b7;padding:4px 10px;font-size:10px;">&#9876; Equip Now</button>')
 : '<span class="pill" style="color:#4ade80;border-color:#4ade80;font-size:8.8px;">Equipped</span>') +
 '<button type="button" class="btn" id="v13-insp-lock-toggle-btn" style="padding:4px 7px;font-size:9.2px;' + (inspectedItem.locked ? 'background:#991b1b;border-color:#fca5a5;color:#fff;' : '') + '">' + (inspectedItem.locked ? '&#128274; Unlock' : '&#128275; Lock') + '</button>' +
 '<button type="button" class="btn v100-red-close-btn" id="v13-insp-close-btn" title="Stop Inspecting" style="padding:3px 7px;font-size:9.5px;">&#10005;</button>' +
 '</div>' +
 '</div>' +
 (sDefInsp
 ? ('<div style="font-size:9.1px;color:#cbd5e1;background:rgba(15,23,42,0.75);border-radius:6px;padding:4px 7px;line-height:1.34;">' +
 '<div style="color:#bbf7d0;"><strong>(3/5 Armor):</strong> ' + esc(sDefInsp.threePiece.desc) + '</div>' +
 '<div><strong>(5/5 Armor):</strong> ' + esc(sDefInsp.fivePiece.desc) + '</div></div>')
 : (wRelSpec
 ? ('<div style="font-size:9.1px;color:#bbf7d0;background:rgba(15,23,42,0.75);border-radius:6px;padding:4px 7px;line-height:1.34;">' +
 '<strong>' + esc(wRelSpec.bonusTitle) + ':</strong> ' + esc(wRelSpec.bonusDesc) + '</div>')
 : '')) +
 (upg
 ? ('<div style="font-size:8.9px;color:#fef3c7;background:rgba(69,26,3,0.45);border:1px solid rgba(251,191,36,0.38);border-radius:6px;padding:4px 7px;line-height:1.34;">' +
 (upg.title ? ('<div><strong>' + esc(upg.title) + '</strong></div><div style="color:#cbd5e1;">' + esc(upg.costLine) + '</div>') : esc(upg.line)) +
 '<div style="color:#93c5fd;margin-top:2px;"><strong>Reroll Bonus Stat Perk:</strong> Swaps this item\'s city bonus perk (+Max HP, +Crit, or +Resource Regen) for a fresh stat perk.</div>' +
 (upg.isSeal && upg.canDo ? '<button type="button" class="btn primary" id="v13-insp-spend-seal-btn" style="margin-top:4px;font-size:9.3px;">Spend 1 Sovereign Seal &rarr; Ascend to Gold</button>' : '') +
 '</div>')
 : '');

 var closeInspBtn = document.getElementById('v13-insp-close-btn');
 if (closeInspBtn) {
 closeInspBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 s10c.inspectorClosed = true;
 insp.style.display = 'none';
 });
 }
 var lockBtn = document.getElementById('v13-insp-lock-toggle-btn');
 if (lockBtn) {
 lockBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 inspectedItem.locked = !inspectedItem.locked;
 ss.save();
 showToast(inspectedItem.locked ? 'Item LOCKED (crimson border -- protected from salvage & deconstruction).' : 'Item Unlocked.');
 masterBox.dataset.v13Sig = '';
 enhanceArmoryInspectorStatsAndPlainEnglish();
 });
 }
 var eqNowBtn = document.getElementById('v13-insp-equip-btn');
 if (eqNowBtn && bagItem) {
 eqNowBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 if (w && w.inCombat) {
 showToast('Cannot swap equipment during active combat!');
 return;
 }
 var targetId = bagItem.itemId || bagItem.id;
 var r = (typeof ss.equipInventoryItemOutOfCombat === 'function')
 ? ss.equipInventoryItemOutOfCombat(targetId, false)
 : null;
 /* Direct authoritative fallback if base SaveStore rejected a custom slot/weapon relic ID! */
 var stillInBag = (p.inventory || []).some(function (x) { return x && (x.itemId === targetId || x.id === targetId); });
 if ((!r || r.ok === false) || stillInBag) {
 var bIdx = (p.inventory || []).findIndex(function (x) { return x && (x.itemId === targetId || x.id === targetId); });
 if (bIdx >= 0) {
 var toEq = p.inventory.splice(bIdx, 1)[0];
 if (isWpnInsp) {
 if (!p.equippedWeapons) p.equippedWeapons = {};
 var prevW = p.equippedWeapons[cid];
 p.equippedWeapons[cid] = toEq;
 if (prevW && !prevW.isRagtag && prevW.rarity !== 'RAGTAG_WORN' && prevW.weaponId !== 'bare_fists') {
 p.inventory.push(prevW);
 }
 } else {
 var slKey = String(toEq.slot || 'CHEST').toUpperCase();
 if (!p.equippedArmor) p.equippedArmor = {};
 if (!p.equippedArmor[cid]) p.equippedArmor[cid] = {};
 var prevA = p.equippedArmor[cid][slKey];
 p.equippedArmor[cid][slKey] = toEq;
 if (prevA && !prevA.isRagtag && prevA.rarity !== 'RAGTAG_WORN') {
 p.inventory.push(prevA);
 }
 }
 ss.save();
 }
 }
 if (w && typeof w.rebuildLocalStatsAfterLoot === 'function') w.rebuildLocalStatsAfterLoot(true);
 if (w && typeof w.rebuildPartyFromProfile === 'function') w.rebuildPartyFromProfile();
 showToast('Equipped [' + scrubRawInstanceCodes(bagItem.itemName || bagItem.name) + ']!');
 masterBox.dataset.v13Sig = '';
 var tb = document.getElementById('gd-tab-bag-btn');
 if (tb && s10c.activeBagSubTab !== 'BAG') { s10c.activeBagSubTab = 'BAG'; }
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 20);
 });
 }
 var sealAscBtn = document.getElementById('v13-insp-spend-seal-btn');
 if (sealAscBtn) {
 sealAscBtn.addEventListener('click', function (ev) {
 ev.stopPropagation();
 var sr = upgradeDungeonPurpleWithSovereignSeal(ss, realId, w && w.inCombat);
 showToast(sr.ok ? ('Ascended [' + scrubRawInstanceCodes(sr.item.name) + '] to Legendary Gold!') : sr.reason);
 masterBox.dataset.v13Sig = '';
 enhanceArmoryInspectorStatsAndPlainEnglish();
 });
 }
 }
 }
 }
 }

 /* 6E. List ALL Worn 5-Piece Armor Sets (1/5..5/5) + Separate 2/2 Weapon Relic + Tap-to-Explain Stats! */
 var sum = computeActiveHeroSetSummary(ss, cid);
 var setCountTop = document.getElementById('gd-set-count');
 if (setCountTop) {
 var topSetTxt = (sum.bestSet ? (sum.bestCount + '/5 Armor Set') : '0/5 Armor Set') +
 (sum.weaponRelic ? ' + 2/2 Weapon' : '');
 if (setCountTop.textContent !== topSetTxt) setCountTop.textContent = topSetTxt;
 }

 var statsPanel = document.getElementById('v100-char-stats-panel');
 if (statsPanel) {
 wireTapToExplainCharacterStats(statsPanel, cid);
 var explain = document.getElementById('v100-step10c-stat-explain');
 if (!explain) {
 explain = document.createElement('div');
 explain.id = 'v100-step10c-stat-explain';
 explain.style.cssText = 'font-size:9.1px;color:#cbd5e1;background:rgba(15,23,42,0.90);border:1px solid rgba(125,211,252,0.34);border-radius:7px;padding:5px 8px;margin-top:3px;display:flex;flex-direction:column;gap:2px;';
 statsPanel.appendChild(explain);
 }
 var setLinesHtml = '';
 if (sum.allWornSets.length === 0) {
 setLinesHtml = '<div>Armor Sets (5 Slots): <span style="color:#94a3b8;">0/5 Set Pieces Equipped</span></div>';
 } else {
 setLinesHtml = sum.allWornSets.map(function (ws) {
 var activeCol = ws.count >= 5 ? '#fde047' : (ws.count >= 3 ? '#4ade80' : '#93c5fd');
 var statusNote = ws.count >= 5 ? '(3pc &amp; 5pc ACTIVE!)' : (ws.count >= 3 ? '(3pc ACTIVE!)' : '(' + (3 - ws.count) + ' more for 3pc)');
 return '<div>Armor Set: <strong style="color:' + activeCol + ';">' + esc(ws.setDef.displayName) + ' (' + ws.count + '/5)</strong> <span style="color:#cbd5e1;">' + statusNote + '</span></div>';
 }).join('');
 }
 var wRelHtml = sum.weaponRelic
 ? ('<div>Weapon Relic: <strong style="color:#facc15;">' + esc(sum.weaponRelic.spec.displayName) + '</strong> <span style="color:#86efac;">ACTIVE (+' + sum.weaponRelic.atk + ' Pwr, +' + sum.weaponRelic.hp + ' HP)</span></div>')
 : '<div>Weapon Relic: <span style="color:#94a3b8;">None Active -- Check [Weapon Relics] tab below (' + (p.relicLeadScrolls || 0) + ' Leads)</span></div>';
 var sealHtml = '<div style="color:#cbd5e1;">Sovereign Tempering Seals: <strong style="color:#c084fc;">' + (p.sovereignTemperingSeals || 0) + '</strong> &bull; Relic Lead Scrolls: <strong style="color:#4ade80;">' + (p.relicLeadScrolls || 0) + '</strong></div>';
 var fullHtml = setLinesHtml + wRelHtml + sealHtml;
 if (explain.innerHTML !== fullHtml) explain.innerHTML = fullHtml;
 }
 }

function bootStep10cGearSets52() {
 registerAll52SetsInEngine();
 scrubOpenWorldEntranceNames();
 installEconomyAndSaveStoreHooks();

 /* Override Hybrid's 12-set Set Collection modal opener with our 52-Set Codex modal! */
 if (root.LFGHybridEso) {
 root.LFGHybridEso.openRelicCodexModal = render52SetRelicCodexModal;
 }

 var OS = root.LFGOverlandSim;
 if (OS && typeof OS.onMonsterKill === 'function' && !OS.__v14PotionDropsHooked) {
 OS.__v14PotionDropsHooked = true;
 OS.onMonsterKill(function (deadEnemy) {
 var ssNow = resolveSaveStore();
 if (!ssNow || !ssNow.profile || !deadEnemy) return;
 var chance = deadEnemy.isBoss ? 0.70 : 0.10;
 if (Math.random() < chance) {
 var dropped = grantCollectiblePotionDrop(ssNow, ssNow.profile.activeClassId, deadEnemy.isBoss ? 'FIELD_BOSS' : 'OVERLAND');
 if (dropped) {
 syncHudPotionQuickslotButton();
 showToast('Looted +1 ' + dropped.name + ' (x' + (ssNow.profile.potionCounts[dropped.potId] || 1) + ')!');
 }
 }
 });
 }

 if (typeof document !== 'undefined') {
 /* Support [Q] / [V] keyboard shortcut for Collectible Class Potion */
 root.addEventListener('keydown', function (ev) {
 if (!ev || !ev.key || ev.repeat) return;
 if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA' || ev.target.tagName === 'SELECT')) return;
 var k = ev.key.toLowerCase();
 if (k === 'v') {
 var wNow = resolveWorld();
 if (wNow && !wNow.pausedByStartMenu) {
 ev.stopImmediatePropagation();
 consumeActiveClassPotion(wNow, resolveSaveStore());
 }
 }
 }, true);

 document.addEventListener('click', function (ev) {
 var t = ev.target;
 if (!t || !t.closest) return;
 if (t.closest('#armory-open-btn')) {
 s10c.armoryDirty = true;
 /* Synchronous pre-open pass eliminates 220ms Gear Drawer reparenting pop-in! */
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 0);
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 35);
 return;
 }
 /* Prevent native Lock button clicks inside bag/equipped rows from bubbling into [data-inspectbag] race! */
 var nativeLockBtn = t.closest('[data-lockid], [data-togglelock], button[title*="Lock"], button[title*="lock"]');
 if (nativeLockBtn && t.closest('#gear-drawer') && nativeLockBtn.id !== 'v13-insp-lock-toggle-btn') {
 ev.stopPropagation();
 s10c.armoryDirty = true;
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 20);
 return;
 }
 var inspRow = t.closest('[data-inspectbag], [data-inspectid]');
 if (inspRow) {
 s10c.lastInspectedItemId = inspRow.getAttribute('data-inspectbag') || inspRow.getAttribute('data-inspectid') || '';
 s10c.inspectorClosed = false;
 s10c.armoryDirty = true;
 setTimeout(enhanceArmoryInspectorStatsAndPlainEnglish, 16);
 }
 if (t.closest('#v100-card-open-codex, #v100-gear-codex-quickcard, #v100-gd-open-codex-btn, [data-tomechap="CODEX"], #v100-hub-codex-tile')) {
 setTimeout(render52SetRelicCodexModal, 20);
 }
 }, true);
 }

 var WorldMod = root.LFGWorld;
 var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
 if (GWM && GWM.prototype && !GWM.prototype.__v100Step10cRenderHooked) {
 GWM.prototype.__v100Step10cRenderHooked = true;
 var prevRf = GWM.prototype.renderFrame;
 var lastCheck = 0;
 GWM.prototype.renderFrame = function () {
 var out = prevRf.apply(this, arguments);
 var now = Date.now();
 if (now - lastCheck >= 250) {
 lastCheck = now;
 syncHudPotionQuickslotButton();
 if (!s10c.__entrancesScrubbedOnce) {
 s10c.__entrancesScrubbedOnce = true;
 scrubOpenWorldEntranceNames();
 }
 var gdEl = typeof document !== 'undefined' ? document.getElementById('gear-drawer') : null;
 if (gdEl && gdEl.classList.contains('open')) {
 var eqBox = document.getElementById('gd-equipped-slots');
 var bgBox = document.getElementById('gd-bag-list');
 var inBox = document.getElementById('gd-inspector-card');
 var armSig = [
 s10c.lastInspectedItemId || '',
 eqBox ? eqBox.children.length : 0,
 bgBox ? bgBox.children.length : 0,
 inBox ? (inBox.textContent || '').slice(0, 64) : ''
 ].join('|');
 if (armSig !== s10c.__lastArmoryDomSig) {
 s10c.__lastArmoryDomSig = armSig;
 enhanceArmoryInspectorStatsAndPlainEnglish();
 }
 }
 /* Scrub any raw D-12 / C-01 / GT-01 text on #context-action-pill or #compass-track-inner */
 if (typeof document !== 'undefined') {
 ['context-action-pill', 'compass-track-inner', 'focused-quest-pill'].forEach(function (id) {
 var el = document.getElementById(id);
 if (el && /\b(?:D|C|GT)-\d{1,2}\b/.test(el.textContent || '')) {
 el.textContent = scrubRawInstanceCodes(el.textContent);
 }
 });
 }
 }
 return out;
 };
 }
 }

 root.LFGGearSets52 = {
 version: '1.4.0-STEP14',
 COLLECTIBLE_POTIONS_CATALOG: COLLECTIBLE_POTIONS_CATALOG,
 getAllowedPotionsForClass: getAllowedPotionsForClass,
 consumeActiveClassPotion: consumeActiveClassPotion,
 grantCollectiblePotionDrop: grantCollectiblePotionDrop,
 syncHudPotionQuickslotButton: syncHudPotionQuickslotButton,
 ALL_52_ROLE_SETS: ALL_52_ROLE_SETS,
 SETS_52_MAP: SETS_52_MAP,
 CLEAN_PLACE_NAMES: CLEAN_PLACE_NAMES,
 state: s10c,
 scrubRawInstanceCodes: scrubRawInstanceCodes,
 formatItemEffectiveLevelLabel: formatItemEffectiveLevelLabel,
 computeAstralTierMultiplier: computeAstralTierMultiplier,
 computeActiveHeroSetSummary: computeActiveHeroSetSummary,
 getCurrentMondayUtcWeekKey: getCurrentMondayUtcWeekKey,
 getNextMondayResetCountdownText: getNextMondayResetCountdownText,
 rollOverlandDropForActiveClass: rollOverlandDropForActiveClass,
 rollBossInstanceLootForActiveClass: rollBossInstanceLootForActiveClass,
 upgradeDungeonPurpleWithSovereignSeal: upgradeDungeonPurpleWithSovereignSeal,
 render52SetRelicCodexModal: render52SetRelicCodexModal,
 WEAPON_2PC_RELIC_CATALOG: WEAPON_2PC_RELIC_CATALOG,
 excavateWeaponRelic2pcLead: excavateWeaponRelic2pcLead,
 isItemForHeroClass: isItemForHeroClass
 };

 registerAll52SetsInEngine();
 installEconomyAndSaveStoreHooks();
 if (typeof document !== 'undefined') {
 if (document.readyState === 'loading') {
 root.addEventListener('DOMContentLoaded', function () {
 setTimeout(bootStep10cGearSets52, 95);
 });
 } else {
 setTimeout(bootStep10cGearSets52, 95);
 }
 }
})(typeof window !== 'undefined' ? window : globalThis);
