/* ============================================================================
 * LOOKING FOR GROUP (LFG) - STAGE 05.8.6 STEP 3: HIGH-FANTASY SCULPTED HERO
 * PROPORTIONS, PER-SET & 3-TIER ARMOR SILHOUETTE EVOLUTION (OVERLAND ->
 * DUNGEON -> GRAND_TRIAL + BOSS TROPHIES) & ORNATE MMO STAVES / WEAPONS
 * File: lfg_patch_v086_models.js
 * Architecture: Crash-Safe Modular Overlay (DEC-105 / DEC-108)
 *
 * Delivers Feedback #10 + 9 Reference Sheets (ESO / TERA / Throne & Liberty / WoW):
 * 1. Extended Equipment Signature (computeEquipmentSignature):
 *    - Encodes setId, setTier (STARTER / OVERLAND / DUNGEON / GRAND_TRIAL),
 *      biomeThemeId, rarity, affixId, and isBossTrophy across all 5 armor slots
 *      (HEAD, SHOULDERS, CHEST, BREECHES, SHOES) + WEAPON so equipping any
 *      new armor set or tier hot-swaps 3D geometry live.
 * 2. Contoured High-Fantasy Hero Proportions & Per-Set Armor Geometry:
 *    - Replaces boxy primitives with smooth multi-segment LatheGeometry /
 *      ExtrudeGeometry anatomical silhouettes, articulated joints, 6 regional
 *      biome colorways, and unmistakable 3-tier armor silhouette evolution:
 *      * Ironclad Vanguard (Tank): Broad Crusader/Juggernaut plate -> Fluted
 *        Cathedral Barbute/Greathelm & Tassets (DUNGEON) -> Horned/Winged
 *        Sovereign Raid Plate & Heraldic Tower-Kite Shield (GRAND_TRIAL).
 *      * Sanctum Cleric (Healer): Ivory, Crimson & Gold Sanctuary Vestments ->
 *        Embroidered Cathedral Hood/Mitre-Circlet & Gilded Mantle (DUNGEON) ->
 *        Radiant Seraphim Wing-Halo & Split Sovereign Regalia (GRAND_TRIAL).
 *        (Strictly restorative/bloodless visuals & 0.0 enemy damage per DEC-007.)
 *      * Arcane Magus (Magicka DPS): Tailored Battle-Mage Longcoat -> Pointed
 *        Wizard Hat / Astral Hood, Epaulets & Runic Tome (DUNGEON) -> Floating
 *        Arcane Back-Astrolabe & High-Collar Archmage Regalia (GRAND_TRIAL).
 *      * Shadow Skirmisher (Stamina DPS): Sleek Nightblade/Arcanist Assassin
 *        Brigandine -> Hooded Masked Cowl, Angular Spiked Pauldrons & Bandolier
 *        (DUNGEON) -> Sovereign Twin-Fang Mantle & Venom/Crimson Aura Edges
 *        (GRAND_TRIAL).
 * 3. Oversized Ornate Sculptural Staves & Weapons (T&L / TERA / ESO / WoW):
 *    - Healing Staff: Asymmetric Staff-of-Magnus / TERA crescent cradle +
 *      filigree side-wings suspending a levitating restorative prism & leaves.
 *    - Healing Rod: Ornate TERA Medallion Halo Scepter with twin cherub wings.
 *    - Fire Staff: Throne & Liberty Coiled Dragon-Crest / Crimson Crystal Cage
 *      finial with glowing magma core & tiered side-wings.
 *    - Lightning Staff: ESO / WoW Multi-Stage Astral Storm-Fork Spire with
 *      suspended fulgurite crystal & arcing gyro rings.
 *    - Broadsword & Tower-Kite Shield, Defense Iron Pillar-Mace, Curved
 *      Nightblade Twin Sabers, and Winged Dragoon Halberd-Spear all scale
 *      finials and crests upward across OVERLAND -> DUNGEON -> GRAND_TRIAL.
 * 4. Mobile WebGL Budget Discipline:
 *    - Caches shared unit primitives so all 4 party heroes stay lightweight
 *      with zero geometry memory leaks on gear swaps.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_PATCH_V086_MODELS_APPLIED__) return;
  root.__LFG_PATCH_V086_MODELS_APPLIED__ = true;

  var geoCache = {};

  function fnv32(str) {
    var h = 2166136261;
    var s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function getSharedGeo(key, factoryFn) {
    if (!geoCache[key]) {
      var g = factoryFn();
      g.userData = g.userData || {};
      g.userData.lfgShared = true;
      geoCache[key] = g;
    }
    return geoCache[key];
  }

  /* ==========================================================================
   * 1. ARMOR SET TIER & SIX LANDS BIOME PROVENANCE RESOLVER
   * ========================================================================== */
  var BIOME_ARMOR_PALETTES = {
    ASHENHOLD: {
      plate: 0xd6dde8, darkPlate: 0x334155, cloth: 0x881337, clericCloth: 0xfffbeb,
      clericAccent: 0xb91c1c, magusCoat: 0x1e293b, magusAccent: 0x991b1b,
      skirmCoat: 0x1f242d, skirmAccent: 0x991b1b, trim: 0xeab308, glow: 0xfacc15
    },
    QADIRA: {
      plate: 0xe6c29f, darkPlate: 0x451a03, cloth: 0x9a3412, clericCloth: 0xfef3c7,
      clericAccent: 0xd97706, magusCoat: 0x4c1d24, magusAccent: 0xf59e0b,
      skirmCoat: 0x3b1d14, skirmAccent: 0xf97316, trim: 0xf59e0b, glow: 0xfb923c
    },
    STEPPE: {
      plate: 0xcbd5e1, darkPlate: 0x1e293b, cloth: 0x0369a1, clericCloth: 0xf0f9ff,
      clericAccent: 0x0284c7, magusCoat: 0x172554, magusAccent: 0x38bdf8,
      skirmCoat: 0x1e293b, skirmAccent: 0x38bdf8, trim: 0x7dd3fc, glow: 0x38bdf8
    },
    REEDFEN: {
      plate: 0xa7bca8, darkPlate: 0x143326, cloth: 0x166534, clericCloth: 0xf0fdf4,
      clericAccent: 0x15803d, magusCoat: 0x132a24, magusAccent: 0x34d399,
      skirmCoat: 0x14261c, skirmAccent: 0x22c55e, trim: 0xd97706, glow: 0x4ade80
    },
    FJORD: {
      plate: 0xe2e8f0, darkPlate: 0x1e3a5f, cloth: 0x1d4ed8, clericCloth: 0xf8fafc,
      clericAccent: 0x2563eb, magusCoat: 0x1e1b4b, magusAccent: 0x93c5fd,
      skirmCoat: 0x1e293b, skirmAccent: 0x60a5fa, trim: 0xbae6fd, glow: 0x7dd3fc
    },
    THALASSA: {
      plate: 0xb2d8d8, darkPlate: 0x134e4a, cloth: 0x0f766e, clericCloth: 0xf0fdfa,
      clericAccent: 0x0d9488, magusCoat: 0x112240, magusAccent: 0x2dd4bf,
      skirmCoat: 0x132c33, skirmAccent: 0x14b8a6, trim: 0xfacc15, glow: 0x2dd4bf
    }
  };

  function resolveItemSetTierRank(item) {
    if (!item || item.isRagtag || item.rarity === 'RAGTAG_WORN') return 0; /* Tier 0: Ragtag Lv.1 */
    if (item.isBossTrophy) return 3;
    var st = String(item.setTier || item.tier || item.sourceTier || '').toUpperCase();
    var nm = String(item.setId || item.name || '').toUpperCase();
    if (st.indexOf('GRAND') >= 0 || st.indexOf('TRIAL') >= 0 || st.indexOf('RAID') >= 0 ||
        nm.indexOf('SOVEREIGN') >= 0 || nm.indexOf('EIDOLON') >= 0 || nm.indexOf('LEVIATHAN') >= 0 ||
        nm.indexOf('FIRST-BELL') >= 0 || nm.indexOf('JOTUN') >= 0) {
      return 3; /* Tier 3: Pinnacle Grand Trial Raid Regalia */
    }
    if (st.indexOf('DUNGEON') >= 0 || item.rarity === 'EPIC_PURPLE' || item.rarity === 'LEGENDARY_GOLD' ||
        nm.indexOf('RELIQUARY') >= 0 || nm.indexOf('BELL-CAGE') >= 0 || nm.indexOf('CHOIR') >= 0 ||
        nm.indexOf('SONGSMITH') >= 0 || nm.indexOf('RIME-TITAN') >= 0) {
      return 2; /* Tier 2: Dedicated 4-Hero Dungeon Battle-Gear */
    }
    return 1; /* Tier 1: Overland / Territory Scout & Initiate Set */
  }

  function resolveItemBiomeKey(item) {
    if (!item) return 'ASHENHOLD';
    var raw = String(item.biomeThemeId || item.setId || item.regionId || item.name || '').toUpperCase();
    if (raw.indexOf('QADIR') >= 0 || raw.indexOf('SOLAR') >= 0 || raw.indexOf('COPPER') >= 0 || raw.indexOf('OASIS') >= 0 || raw.indexOf('LAZAR') >= 0) return 'QADIRA';
    if (raw.indexOf('STEPPE') >= 0 || raw.indexOf('KURGAN') >= 0 || raw.indexOf('STORM') >= 0 || raw.indexOf('FULGUR') >= 0 || raw.indexOf('SALT') >= 0) return 'STEPPE';
    if (raw.indexOf('REED') >= 0 || raw.indexOf('BOG') >= 0 || raw.indexOf('SILVERWOOD') >= 0 || raw.indexOf('SONGSMITH') >= 0 || raw.indexOf('BRIAR') >= 0) return 'REEDFEN';
    if (raw.indexOf('FJORD') >= 0 || raw.indexOf('FROST') >= 0 || raw.indexOf('RIME') >= 0 || raw.indexOf('GLACIAL') >= 0 || raw.indexOf('HRIM') >= 0) return 'FJORD';
    if (raw.indexOf('THALASS') >= 0 || raw.indexOf('TIDAL') >= 0 || raw.indexOf('CORSAIR') >= 0 || raw.indexOf('SEA') >= 0 || raw.indexOf('VAEL') >= 0) return 'THALASSA';
    return 'ASHENHOLD';
  }

  function resolveItemVariantIdx(item) {
    if (!item || item.isRagtag) return 0;
    return fnv32(String(item.setId || item.affixId || item.name || 'base')) % 3;
  }

  function getArmorRecord(entity, saveStore) {
    if (entity && entity.equippedArmorSnapshot && typeof entity.equippedArmorSnapshot === 'object') {
      return entity.equippedArmorSnapshot;
    }
    if (entity && entity.isLocal && saveStore && saveStore.profile && saveStore.profile.equippedArmor) {
      return saveStore.profile.equippedArmor[entity.classId] || {};
    }
    if (entity && !entity.isLocal && saveStore && saveStore.profile && saveStore.profile.aiCompanions && saveStore.profile.aiCompanions[entity.classId]) {
      return saveStore.profile.aiCompanions[entity.classId].equippedArmor || {};
    }
    return {};
  }

  function pickSlot(eq, slot) {
    if (!eq) return null;
    if (eq[slot]) return eq[slot];
    if (slot === 'SHOULDERS' && eq.HANDS) return eq.HANDS;
    if (slot === 'BREECHES' && eq.LEGS) return eq.LEGS;
    if (slot === 'SHOES' && eq.FEET) return eq.FEET;
    return null;
  }

  function makeSetPbrBundle(THREE, lib, Models, clsId, item, roleHex) {
    var tierRank = resolveItemSetTierRank(item);
    var biomeKey = resolveItemBiomeKey(item);
    var pal = BIOME_ARMOR_PALETTES[biomeKey] || BIOME_ARMOR_PALETTES.ASHENHOLD;
    var rar = (item && item.rarity) || 'RAGTAG_WORN';
    var isGold = (rar === 'LEGENDARY_GOLD' || tierRank >= 3);
    var isEpic = (rar === 'EPIC_PURPLE' || tierRank === 2);
    var mk = Models.makePbrMat;

    if (tierRank === 0) {
      var ragBase = clsId === 'sanctum_cleric' ? 0xe7e2d4 : (clsId === 'arcane_magus' ? 0x2d2a42 : (clsId === 'ironclad_vanguard' ? 0x5c5348 : 0x3a3630));
      var ragTrim = clsId === 'sanctum_cleric' ? 0xc4a462 : 0x73685c;
      return {
        tierRank: 0,
        biomeKey: biomeKey,
        variant: 0,
        glowHex: pal.glow,
        primary: mk(THREE, clsId === 'sanctum_cleric' ? lib.brocade : lib.gambeson, {
          color: ragBase, metalness: clsId === 'ironclad_vanguard' ? 0.28 : 0.10, roughness: 0.78, combatRoleHex: roleHex
        }),
        secondary: mk(THREE, lib.leather, {
          color: 0x3f3226, metalness: 0.16, roughness: 0.68, side: THREE.DoubleSide, combatRoleHex: roleHex
        }),
        trim: mk(THREE, lib.plate, {
          color: ragTrim, metalness: 0.58, roughness: 0.42, combatRoleHex: roleHex
        }),
        under: mk(THREE, clsId === 'ironclad_vanguard' ? lib.mail : lib.gambeson, {
          color: clsId === 'sanctum_cleric' ? 0xd6d3cd : 0x292524, metalness: clsId === 'ironclad_vanguard' ? 0.65 : 0.08, roughness: 0.75, combatRoleHex: roleHex
        }),
        gem: new THREE.MeshStandardMaterial({ color: pal.glow, emissive: pal.glow, emissiveIntensity: 0.45, roughness: 0.2 })
      };
    }

    var primaryTex = clsId === 'ironclad_vanguard' ? lib.plate : (clsId === 'shadow_skirmisher' ? lib.leather : lib.brocade);
    var primaryCol = clsId === 'ironclad_vanguard'
      ? (isGold ? 0xf5e1a4 : pal.plate)
      : (clsId === 'sanctum_cleric' ? pal.clericCloth : (clsId === 'arcane_magus' ? pal.magusCoat : pal.skirmCoat));
    var secCol = clsId === 'ironclad_vanguard'
      ? pal.cloth
      : (clsId === 'sanctum_cleric' ? pal.clericAccent : (clsId === 'arcane_magus' ? pal.magusAccent : pal.skirmAccent));
    var trimCol = isGold ? 0xfacc15 : pal.trim;

    return {
      tierRank: tierRank,
      biomeKey: biomeKey,
      variant: resolveItemVariantIdx(item),
      isBossTrophy: !!(item && item.isBossTrophy),
      glowHex: pal.glow,
      primary: mk(THREE, primaryTex, {
        color: primaryCol,
        metalness: clsId === 'ironclad_vanguard' ? 0.92 : (clsId === 'shadow_skirmisher' ? 0.34 : 0.18),
        roughness: clsId === 'ironclad_vanguard' ? 0.18 : 0.48,
        envMapIntensity: isGold ? 1.85 : 1.45,
        rimHex: pal.glow,
        combatRoleHex: roleHex,
        rimStrength: 0.22 + tierRank * 0.04
      }),
      secondary: mk(THREE, clsId === 'shadow_skirmisher' ? lib.leather : lib.brocade, {
        color: secCol,
        metalness: 0.16,
        roughness: 0.54,
        side: THREE.DoubleSide,
        combatRoleHex: roleHex
      }),
      trim: mk(THREE, lib.plate, {
        color: trimCol,
        metalness: 0.94,
        roughness: 0.17,
        envMapIntensity: 1.8,
        emissive: isGold || isEpic ? trimCol : 0x000000,
        emissiveIntensity: isGold ? 0.24 : (isEpic ? 0.12 : 0.0),
        combatRoleHex: roleHex
      }),
      under: mk(THREE, clsId === 'ironclad_vanguard' || clsId === 'shadow_skirmisher' ? lib.mail : lib.leather, {
        color: pal.darkPlate,
        metalness: clsId === 'ironclad_vanguard' ? 0.80 : 0.26,
        roughness: 0.38,
        combatRoleHex: roleHex
      }),
      gem: new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: clsId === 'sanctum_cleric' ? 0xfef08a : pal.glow,
        emissiveIntensity: 0.85 + tierRank * 0.25,
        roughness: 0.12,
        metalness: 0.15
      })
    };
  }

  /* ==========================================================================
   * 2. ORNATE HIGH-FANTASY WEAPONS & STAVES (T&L / TERA / ESO / WoW FINIALS)
   * ========================================================================== */
  function buildOrnateWeaponsV086(THREE, lib, Models, weaponId, rarity, weaponItem, classId) {
    var right = new THREE.Group();
    var left = new THREE.Group();
    var tipAnchor = new THREE.Object3D();
    var roleHex = Models.getRoleIdentity(classId).rimHex;
    var wId = weaponId || 'bare_fists';
    var wTier = resolveItemSetTierRank(weaponItem) || (rarity === 'LEGENDARY_GOLD' ? 3 : (rarity === 'EPIC_PURPLE' ? 2 : (rarity === 'RARE_BLUE' ? 1 : 0)));
    var bPal = Models.resolveWeaponBiomePalette(wId, rarity, weaponItem);
    var glowHex = (classId === 'sanctum_cleric') ? (rarity === 'LEGENDARY_GOLD' ? 0xfde047 : 0x4ade80) : bPal.glowHex;
    var mk = Models.makePbrMat;

    if (wId === 'bare_fists') {
      var wrapMat = mk(THREE, lib.leather, { color: 0x475569, roughness: 0.65, metalness: 0.2, combatRoleHex: roleHex });
      var cestusMat = mk(THREE, lib.plate, { color: bPal.trimHex, roughness: 0.24, metalness: 0.88, combatRoleHex: roleHex });
      [-1, 1].forEach(function (s) {
        var g = new THREE.Group();
        var cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.046, 0.13, 12), wrapMat);
        var guard = new THREE.Mesh(new THREE.TorusGeometry(0.050, 0.012, 6, 12, Math.PI), cestusMat);
        guard.position.set(0, -0.02, 0.02);
        g.add(cuff, guard);
        if (s > 0) right.add(g); else left.add(g);
      });
      tipAnchor.position.set(0, -0.04, 0.09);
      right.add(tipAnchor);
      return { right: right, left: left, moteOrbit: null, tipAnchor: tipAnchor };
    }

    var alloyMat = mk(THREE, lib.plate, {
      color: bPal.alloyHex, metalness: 0.94, roughness: 0.15, envMapIntensity: 1.85, combatRoleHex: roleHex
    });
    var obsidianMat = mk(THREE, lib.plate, {
      color: 0x1e2230, metalness: 0.88, roughness: 0.26, combatRoleHex: roleHex
    });
    var goldFiligree = mk(THREE, lib.plate, {
      color: bPal.trimHex, metalness: 0.94, roughness: 0.16, emissive: bPal.trimHex, emissiveIntensity: 0.16 + wTier * 0.08, combatRoleHex: roleHex
    });
    var woodShaftMat = mk(THREE, lib.leather, {
      color: 0x4a2e1b, metalness: 0.14, roughness: 0.62, combatRoleHex: roleHex
    });
    var coreGlowMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: glowHex, emissiveIntensity: 1.15 + wTier * 0.25, roughness: 0.10
    });

    var isCasterStaff = (wId === 'healing_staff' || wId === 'healing_rod' || wId === 'fire_staff' || wId === 'lightning_staff' || wId === 'defense_iron_rod');
    right.rotation.x = isCasterStaff ? (Math.PI * 0.20) : (Math.PI * 0.42);
    left.rotation.x = Math.PI * 0.34;

    if (wId === 'sword_shield') {
      /* Ornate Broadsword + Tall Sculpted Crusader/Paladin Tower-Kite Shield */
      var bShape = new THREE.Shape();
      bShape.moveTo(0, 0);
      bShape.lineTo(0.052, 0.05);
      bShape.lineTo(0.040, 0.86);
      bShape.lineTo(0, 1.08);
      bShape.lineTo(-0.040, 0.86);
      bShape.lineTo(-0.052, 0.05);
      bShape.closePath();
      var blade = new THREE.Mesh(
        new THREE.ExtrudeGeometry(bShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.007, bevelSize: 0.007, bevelSegments: 2 }),
        alloyMat
      );
      blade.position.set(0, 0.13, -0.009);
      var fuller = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.72, 0.025), goldFiligree);
      fuller.position.set(0, 0.50, 0);
      /* Swept Winged Crossguard + Gemmed Pommel */
      var crossC = new THREE.Mesh(new THREE.OctahedronGeometry(0.048), coreGlowMat);
      crossC.position.y = 0.125;
      [-1, 1].forEach(function (sgn) {
        var wingG = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.20, 6), goldFiligree);
        wingG.rotation.z = -sgn * Math.PI * 0.44;
        wingG.position.set(sgn * 0.11, 0.135, 0);
        right.add(wingG);
      });
      var grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.025, 0.22, 12), woodShaftMat);
      var pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.042), goldFiligree);
      pommel.position.y = -0.13;
      tipAnchor.position.set(0, 1.18, 0);
      right.add(blade, fuller, crossC, grip, pommel, tipAnchor);

      /* Tall High-Fantasy Paladin Tower-Kite Shield (Ref 1000032904.png) */
      var sH = wTier >= 2 ? 0.58 : 0.52;
      var sW = wTier >= 2 ? 0.36 : 0.32;
      var ksh = new THREE.Shape();
      ksh.moveTo(0, -sH);
      ksh.quadraticCurveTo(sW * 1.04, -sH * 0.46, sW, sH * 0.54);
      ksh.lineTo(sW * 0.58, sH * 0.80);
      ksh.lineTo(0, sH * 0.72);
      ksh.lineTo(-sW * 0.58, sH * 0.80);
      ksh.lineTo(-sW, sH * 0.54);
      ksh.quadraticCurveTo(-sW * 1.04, -sH * 0.46, 0, -sH);

      var shieldPlate = new THREE.Mesh(
        new THREE.ExtrudeGeometry(ksh, { depth: 0.034, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 2 }),
        obsidianMat
      );
      var innerFace = new THREE.Mesh(
        new THREE.ExtrudeGeometry(ksh, { depth: 0.012, bevelEnabled: false }),
        alloyMat
      );
      innerFace.scale.set(0.86, 0.88, 1.0);
      innerFace.position.z = 0.032;

      var crossV = new THREE.Mesh(new THREE.BoxGeometry(0.052, sH * 1.48, 0.024), goldFiligree);
      crossV.position.set(0, -0.04, 0.048);
      var crossH = new THREE.Mesh(new THREE.BoxGeometry(sW * 1.52, 0.052, 0.024), goldFiligree);
      crossH.position.set(0, 0.10, 0.048);
      var lionGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.072), coreGlowMat);
      lionGem.scale.set(1.0, 1.25, 0.55);
      lionGem.position.set(0, 0.10, 0.064);

      /* Keep exact local shield transform so v0.8.5 Upright Chest Block Euler stays 99.8% vertical! */
      left.rotation.set(0.22, 0.58, 0.05);
      left.position.set(0.07, 0.06, 0.07);
      left.add(shieldPlate, innerFace, crossV, crossH, lionGem);
      if (wTier >= 3) {
        [-1, 1].forEach(function (sgn) {
          var crestWing = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.28, 5), goldFiligree);
          crestWing.position.set(sgn * (sW * 0.88), sH * 0.66, 0.03);
          crestWing.rotation.z = -sgn * 0.36;
          left.add(crestWing);
        });
      }
    } else if (wId === 'defense_iron_rod') {
      /* Heavy Cathedral Pillar Great-Mace / Bulwark Staff */
      var rShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.88, 12), obsidianMat);
      rShaft.position.y = 0.36;
      var lanternCage = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.38, 6), goldFiligree);
      lanternCage.position.y = 1.28;
      for (var fi = 0; fi < 4; fi++) {
        var fin = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.024), alloyMat);
        fin.position.y = 1.28;
        fin.rotation.y = (fi / 4) * Math.PI;
        right.add(fin);
      }
      var maceCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), coreGlowMat);
      maceCore.position.y = 1.50;
      tipAnchor.position.set(0, 1.56, 0);
      right.add(rShaft, lanternCage, maceCore, tipAnchor);
    } else if (wId === 'healing_staff') {
      /* ESO Staff of Magnus + TERA Filigree Crescent Cradle Staff (Refs 1000032909 & 1000032911) */
      var hShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.036, 1.72, 12), woodShaftMat);
      hShaft.position.y = 0.24;
      for (var sp = 0; sp < 4; sp++) {
        var ringWrap = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.009, 6, 14), goldFiligree);
        ringWrap.rotation.x = Math.PI / 2;
        ringWrap.position.y = 0.35 + sp * 0.24;
        right.add(ringWrap);
      }
      var neckCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.038, 0.16, 12), goldFiligree);
      neckCollar.position.y = 1.12;

      /* Asymmetric Sculpted Crescent Moon Cradle + Inner Filigree Halo */
      var outerCrescent = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.030, 10, 28, Math.PI * 1.52), goldFiligree);
      outerCrescent.position.set(0.02, 1.42, 0);
      outerCrescent.rotation.z = -0.52;

      var innerHalo = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.014, 8, 24), alloyMat);
      innerHalo.position.set(0.0, 1.42, 0);

      /* Suspended Levitating Sanctuary Sphere + Prism Core */
      var lifeOrb = new THREE.Mesh(new THREE.SphereGeometry(0.088, 16, 14), coreGlowMat);
      lifeOrb.position.set(0.0, 1.42, 0);

      /* Tier Evolution: Dungeon & Grand Trial add sweeping TERA filigree wings & floating petals */
      if (wTier >= 1) {
        [-1, 1].forEach(function (sgn) {
          var feather = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.28 + wTier * 0.05, 6), sgn > 0 ? goldFiligree : alloyMat);
          feather.scale.set(0.45, 1.0, 1.0);
          feather.position.set(sgn * 0.25, 1.40, 0);
          feather.rotation.z = -sgn * 0.62;
          right.add(feather);
        });
      }
      if (wTier >= 3) {
        var crownSpire = new THREE.Mesh(new THREE.OctahedronGeometry(0.065), coreGlowMat);
        crownSpire.scale.set(0.7, 1.8, 0.7);
        crownSpire.position.set(0, 1.74, 0);
        right.add(crownSpire);
      }

      var buttFerrule = new THREE.Mesh(new THREE.ConeGeometry(0.044, 0.18, 10), goldFiligree);
      buttFerrule.rotation.x = Math.PI;
      buttFerrule.position.y = -0.66;

      tipAnchor.position.set(0, 1.52, 0);
      right.add(hShaft, neckCollar, outerCrescent, innerHalo, lifeOrb, buttFerrule, tipAnchor);
    } else if (wId === 'healing_rod') {
      /* TERA Sunburst Medallion & Cherub-Wing Ceremonial Scepter (Ref 1000032911) */
      var sRod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.030, 1.24, 12), alloyMat);
      sRod.position.y = 0.24;
      var medallionRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.024, 10, 26), goldFiligree);
      medallionRing.position.y = 1.02;
      [-1, 1].forEach(function (sgn) {
        for (var w = 0; w < 2; w++) {
          var pinion = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.26 - w * 0.06, 6), w === 0 ? goldFiligree : alloyMat);
          pinion.scale.set(0.42, 1.0, 1.0);
          pinion.position.set(sgn * (0.19 + w * 0.05), 1.04 - w * 0.07, 0);
          pinion.rotation.z = -sgn * (0.58 + w * 0.28);
          right.add(pinion);
        }
      });
      var chaliceGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.088), coreGlowMat);
      chaliceGem.scale.set(0.9, 1.3, 0.9);
      chaliceGem.position.y = 1.02;
      tipAnchor.position.set(0, 1.16, 0);
      right.add(sRod, medallionRing, chaliceGem, tipAnchor);
    } else if (wId === 'fire_staff') {
      /* Throne & Liberty Coiled Dragon-Crest & Twisted Crimson-Crystal Cage Staff (Ref 1000032912) */
      var fShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.038, 1.74, 10), obsidianMat);
      fShaft.position.y = 0.26;
      /* S-Curved Dragon-Spine Neck + Ribbed Cage Bars around Crimson Flame Core */
      var collarF = new THREE.Mesh(new THREE.CylinderGeometry(0.076, 0.042, 0.16, 8), goldFiligree);
      collarF.position.y = 1.14;

      /* Twisted Spiral Cage Ribs enclosing the Acolyte/Dragon Crimson Crystal */
      for (var rib = 0; rib < 4; rib++) {
        var ang = (rib / 4) * Math.PI * 2;
        var ribArc = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.020, 8, 18, Math.PI * 0.95), rib % 2 === 0 ? obsidianMat : goldFiligree);
        ribArc.position.set(Math.cos(ang) * 0.03, 1.40, Math.sin(ang) * 0.03);
        ribArc.rotation.y = ang + 0.4;
        ribArc.rotation.z = -Math.PI * 0.48;
        right.add(ribArc);
      }

      /* Sweeping Dragon-Crest Dorsal Spines (Top-Right Ref 1000032912) */
      for (var cr = 0; cr < 4 + Math.min(2, wTier); cr++) {
        var spine = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.22 + cr * 0.03, 5), cr % 2 === 0 ? coreGlowMat : goldFiligree);
        spine.position.set(0.13 + cr * 0.015, 1.28 + cr * 0.075, 0);
        spine.rotation.z = -0.78 + cr * 0.12;
        right.add(spine);
      }

      var dragonCrestJaw = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.26, 6), obsidianMat);
      dragonCrestJaw.position.set(-0.04, 1.62, 0);
      dragonCrestJaw.rotation.z = 0.55;

      var crimsonHeart = new THREE.Mesh(new THREE.OctahedronGeometry(0.105), coreGlowMat);
      crimsonHeart.scale.set(0.88, 1.55, 0.88);
      crimsonHeart.position.set(0, 1.42, 0);

      tipAnchor.position.set(0, 1.68, 0);
      right.add(fShaft, collarF, dragonCrestJaw, crimsonHeart, tipAnchor);
    } else if (wId === 'lightning_staff') {
      /* WoW / ESO Astral Crystal-Fork Spire Staff (Refs 1000032908 & 1000032909) */
      var lShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.035, 1.74, 10), obsidianMat);
      lShaft.position.y = 0.26;
      var chaliceBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.045, 0.16, 8), goldFiligree);
      chaliceBase.position.y = 1.16;

      /* Twin Swept Crescent Horns + Central Levitating Fulgurite Crystal Spear */
      [-1, 1].forEach(function (sgn) {
        var horn = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.024, 8, 18, Math.PI * 0.82), alloyMat);
        horn.position.set(sgn * 0.05, 1.38, 0);
        horn.rotation.z = sgn > 0 ? -0.35 : (Math.PI - 1.2);
        var shard = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.26, 4), coreGlowMat);
        shard.position.set(sgn * 0.22, 1.48, 0);
        shard.rotation.z = -sgn * 0.38;
        right.add(horn, shard);
      });

      var stormPrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.115), coreGlowMat);
      stormPrism.scale.set(0.75, 1.95, 0.75);
      stormPrism.position.y = 1.48;

      if (wTier >= 2) {
        var gyro = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.012, 8, 26), goldFiligree);
        gyro.position.y = 1.44;
        gyro.rotation.x = 0.55;
        right.add(gyro);
      }

      tipAnchor.position.set(0, 1.72, 0);
      right.add(lShaft, chaliceBase, stormPrism, tipAnchor);
    } else if (wId === 'dual_blades') {
      /* ESO Nightblade / Arcanist Twin Curved Sabers with Glowing Venom/Crimson Fuller (Ref 1000032907) */
      var mkOrnateSaber = function () {
        var g = new THREE.Group();
        var sh = new THREE.Shape();
        sh.moveTo(0, 0);
        sh.lineTo(0.044, 0.05);
        sh.quadraticCurveTo(0.082, 0.44, 0.016, 0.82);
        sh.lineTo(-0.028, 0.50);
        sh.closePath();
        var bl = new THREE.Mesh(
          new THREE.ExtrudeGeometry(sh, { depth: 0.014, bevelEnabled: true, bevelThickness: 0.005, bevelSize: 0.005, bevelSegments: 2 }),
          alloyMat
        );
        bl.position.set(0, 0.09, -0.007);
        var runeFuller = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.60, 0.019), coreGlowMat);
        runeFuller.position.set(0.028, 0.40, 0);
        var guard = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.014, 6, 14, Math.PI * 0.9), goldFiligree);
        guard.position.set(0.01, 0.08, 0);
        var grip = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.022, 0.18, 10), woodShaftMat);
        g.add(bl, runeFuller, guard, grip);
        return g;
      };
      right.add(mkOrnateSaber());
      left.add(mkOrnateSaber());
      tipAnchor.position.set(0, 0.86, 0);
      right.add(tipAnchor);
    } else if (wId === 'spear') {
      /* Winged Dragoon Halberd-Glaive */
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 2.16, 12), woodShaftMat);
      pole.position.y = 0.44;
      var collarS = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.036, 0.20, 10), goldFiligree);
      collarS.position.y = 1.48;
      var spShape = new THREE.Shape();
      spShape.moveTo(0, 0);
      spShape.lineTo(0.068, 0.10);
      spShape.lineTo(0.032, 0.28);
      spShape.lineTo(0, 0.58);
      spShape.lineTo(-0.032, 0.28);
      spShape.lineTo(-0.068, 0.10);
      spShape.closePath();
      var spearHead = new THREE.Mesh(
        new THREE.ExtrudeGeometry(spShape, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 }),
        alloyMat
      );
      spearHead.position.set(0, 1.54, -0.009);
      [-1, 1].forEach(function (sgn) {
        var halberdWing = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 5), sgn > 0 ? goldFiligree : coreGlowMat);
        halberdWing.scale.set(0.35, 1.0, 1.0);
        halberdWing.position.set(sgn * 0.12, 1.56, 0);
        halberdWing.rotation.z = -sgn * 0.72;
        right.add(halberdWing);
      });
      tipAnchor.position.set(0, 2.10, 0);
      right.add(pole, collarS, spearHead, tipAnchor);
    }

    /* Orbiting Elemental / Restorative Motes for Epic, Legendary & Biome Relics */
    var moteOrbit = null;
    if (wTier >= 2 || rarity === 'LEGENDARY_GOLD' || rarity === 'EPIC_PURPLE') {
      moteOrbit = new THREE.Group();
      moteOrbit.position.y = isCasterStaff ? 1.40 : 0.62;
      var mCnt = wTier >= 3 ? 3 : 2;
      for (var mi = 0; mi < mCnt; mi++) {
        var ma = (mi / mCnt) * Math.PI * 2;
        var spM = new THREE.Sprite(new THREE.SpriteMaterial({
          map: lib.flareTex, color: glowHex, transparent: true, opacity: 0.82,
          blending: THREE.AdditiveBlending, depthWrite: false
        }));
        spM.scale.set(0.20, 0.20, 1);
        spM.position.set(Math.cos(ma) * 0.22, (mi - 0.5) * 0.08, Math.sin(ma) * 0.22);
        moteOrbit.add(spM);
      }
      right.add(moteOrbit);
    }

    return { right: right, left: left, moteOrbit: moteOrbit, tipAnchor: tipAnchor };
  }

  /* ==========================================================================
   * 3. HIGH-FANTASY SCULPTED HERO BUILDER WITH PER-SET 3-TIER ARMOR EVOLUTION
   * ========================================================================== */
  function buildHighFantasyHeroRigV086(THREE, lib, Models, entity, saveStore) {
    var rootGrp = new THREE.Group();
    var clsId = (entity && entity.classId) || 'ironclad_vanguard';
    var isTank = (clsId === 'ironclad_vanguard');
    var isCleric = (clsId === 'sanctum_cleric');
    var isMagus = (clsId === 'arcane_magus');
    var isSkirm = (clsId === 'shadow_skirmisher');
    var genderKey = Models.resolveEntityGender(entity, saveStore);
    var isFemale = (genderKey === 'FEMALE');
    var roleInfo = Models.getRoleIdentity(clsId);
    var mk = Models.makePbrMat;

    var eq = getArmorRecord(entity, saveStore);
    var itHead = pickSlot(eq, 'HEAD');
    var itShoulders = pickSlot(eq, 'SHOULDERS');
    var itChest = pickSlot(eq, 'CHEST');
    var itBreeches = pickSlot(eq, 'BREECHES');
    var itShoes = pickSlot(eq, 'SHOES');

    var bHead = makeSetPbrBundle(THREE, lib, Models, clsId, itHead, roleInfo.rimHex);
    var bShoulders = makeSetPbrBundle(THREE, lib, Models, clsId, itShoulders, roleInfo.rimHex);
    var bChest = makeSetPbrBundle(THREE, lib, Models, clsId, itChest, roleInfo.rimHex);
    var bBreeches = makeSetPbrBundle(THREE, lib, Models, clsId, itBreeches, roleInfo.rimHex);
    var bShoes = makeSetPbrBundle(THREE, lib, Models, clsId, itShoes, roleInfo.rimHex);

    /* Contact AO Ground Shadow Disc */
    var aoGeo = getSharedGeo('ao_' + clsId, function () {
      var g = new THREE.PlaneGeometry(isTank ? 1.38 : 1.14, isTank ? 1.38 : 1.14);
      g.rotateX(-Math.PI / 2);
      return g;
    });
    var aoDisc = new THREE.Mesh(aoGeo, new THREE.MeshBasicMaterial({
      map: lib.contactAoTex, transparent: true, depthWrite: false, opacity: 0.88
    }));
    aoDisc.position.y = 0.012;
    rootGrp.add(aoDisc);

    var skinMat = mk(THREE, null, {
      color: isCleric ? 0xf6dac6 : (isSkirm ? 0xd4ad92 : 0xdfb99e),
      roughness: 0.44, metalness: 0.03, combatRoleHex: roleInfo.rimHex
    });
    var hairCol = isCleric ? 0xf7e5ab : (isMagus ? (isFemale ? 0xe2e8f0 : 0x1e1b2e) : (isTank ? 0x3b2314 : 0x1c1917));
    var hairMat = mk(THREE, null, {
      color: hairCol, roughness: 0.42, metalness: 0.12, combatRoleHex: roleInfo.rimHex
    });

    /* ---------------- PELVIS & SCULPTED ANATOMICAL TORSO ---------------- */
    var pelvis = new THREE.Group();
    var restHipsY = isTank ? 0.95 : (isCleric ? 0.96 : 0.94);
    pelvis.position.set(0, restHipsY, 0);
    rootGrp.add(pelvis);

    var torso = new THREE.Group();
    torso.position.set(0, 0.06, 0);
    pelvis.add(torso);

    /* Smooth 24-Segment Contoured Lathe Torso Silhouette per Class, Gender & Set Tier */
    var torsoKey = 'torso_' + clsId + '_' + genderKey + '_t' + bChest.tierRank;
    var cuirassGeo = getSharedGeo(torsoKey, function () {
      var pts;
      var bulk = 1.0 + bChest.tierRank * (isTank ? 0.065 : 0.025);
      if (isTank) {
        pts = isFemale
          ? [[0.02, 0.01], [0.165, 0.05], [0.158, 0.16], [0.238 * bulk, 0.31], [0.255 * bulk, 0.43], [0.168, 0.51]]
          : [[0.02, 0.01], [0.186, 0.05], [0.205, 0.16], [0.272 * bulk, 0.31], [0.296 * bulk, 0.43], [0.184, 0.51]];
      } else if (isCleric) {
        pts = isFemale
          ? [[0.02, 0.01], [0.142, 0.04], [0.118, 0.16], [0.182 * bulk, 0.31], [0.172 * bulk, 0.41], [0.122, 0.49]]
          : [[0.02, 0.01], [0.162, 0.04], [0.152, 0.16], [0.208 * bulk, 0.31], [0.218 * bulk, 0.42], [0.144, 0.50]];
      } else if (isMagus) {
        pts = isFemale
          ? [[0.02, 0.01], [0.146, 0.04], [0.124, 0.16], [0.186 * bulk, 0.31], [0.178 * bulk, 0.41], [0.128, 0.49]]
          : [[0.02, 0.01], [0.166, 0.04], [0.156, 0.16], [0.214 * bulk, 0.31], [0.226 * bulk, 0.42], [0.148, 0.50]];
      } else {
        /* Shadow Skirmisher athletic V-taper assassin build */
        pts = isFemale
          ? [[0.02, 0.01], [0.144, 0.04], [0.122, 0.16], [0.184 * bulk, 0.31], [0.180 * bulk, 0.41], [0.126, 0.49]]
          : [[0.02, 0.01], [0.160, 0.04], [0.148, 0.16], [0.216 * bulk, 0.31], [0.232 * bulk, 0.42], [0.150, 0.50]];
      }
      return new THREE.LatheGeometry(pts.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 24);
    });
    var cuirass = new THREE.Mesh(cuirassGeo, bChest.primary);
    cuirass.scale.set(isTank ? 1.12 : 1.05, 1.0, isTank ? 0.80 : 0.75);
    torso.add(cuirass);

    /* Per-Tier & Per-Class Chest Overlays (Tabards, Plackarts, Stoles, Bandoliers, Raid Halos) */
    if (bChest.tierRank >= 1) {
      var gorget = new THREE.Mesh(new THREE.TorusGeometry(isTank ? 0.155 : 0.126, 0.022, 8, 20), bChest.trim);
      gorget.rotation.x = Math.PI / 2;
      gorget.scale.set(1.08, 0.84, 1.0);
      gorget.position.y = 0.49;
      torso.add(gorget);
    }

    if (isTank && bChest.tierRank >= 1) {
      /* Sculpted Breastplate Ridge & Plackart */
      var keel = new THREE.Mesh(new THREE.OctahedronGeometry(0.088 + bChest.tierRank * 0.012), bChest.trim);
      keel.scale.set(1.15, 1.85, 0.48);
      keel.position.set(0, 0.33, 0.215);
      torso.add(keel);
      if (bChest.tierRank >= 2) {
        var chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.042), bChest.gem);
        chestGem.position.set(0, 0.35, 0.245);
        torso.add(chestGem);
      }
    } else if (isCleric) {
      /* White/Crimson/Gold Embroidered Sanctuary Tabard & Twin Stoles (Ref 1000032905.png) */
      var frontTabard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.46, 0.022), bChest.secondary);
      frontTabard.position.set(0, 0.24, 0.146);
      var goldBorderL = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.47, 0.026), bChest.trim);
      goldBorderL.position.set(-0.082, 0.24, 0.148);
      var goldBorderR = goldBorderL.clone();
      goldBorderR.position.x = 0.082;
      var sanctumStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.044), bChest.gem);
      sanctumStar.position.set(0, 0.36, 0.162);
      torso.add(frontTabard, goldBorderL, goldBorderR, sanctumStar);
    } else if (isMagus && bChest.tierRank >= 1) {
      /* Battle-Mage High Arcane Collar, Lapels & Belt Spell-Tome (Ref 1000032906.png) */
      var highCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.195, 0.145, 0.18 + bChest.tierRank * 0.03, 16, 1, true, 0.72, 4.84), bChest.secondary);
      highCollar.position.y = 0.54;
      var lapelL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.42, 0.024), bChest.trim);
      lapelL.position.set(-0.075, 0.26, 0.155);
      lapelL.rotation.z = 0.12;
      var lapelR = lapelL.clone();
      lapelR.position.x = 0.075;
      lapelR.rotation.z = -0.12;
      var tome = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.20, 0.15), bChest.secondary);
      tome.position.set(-0.21, 0.04, 0.08);
      tome.rotation.z = 0.22;
      var tomeSpine = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.21, 0.03), bChest.trim);
      tomeSpine.position.copy(tome.position);
      tomeSpine.rotation.z = 0.22;
      torso.add(highCollar, lapelL, lapelR, tome, tomeSpine);
    } else if (isSkirm && bChest.tierRank >= 1) {
      /* ESO Nightblade / Arcanist Crossed Brigandine Harness & Glowing Alchemical Vials (Ref 1000032907.png) */
      [-1, 1].forEach(function (sgn) {
        var strap = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.50, 0.025), bChest.trim);
        strap.position.set(0, 0.26, 0.152);
        strap.rotation.z = sgn * 0.48;
        torso.add(strap);
      });
      if (bChest.tierRank >= 2) {
        for (var vi = -1; vi <= 1; vi++) {
          var vial = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.072, 8), bChest.gem);
          vial.position.set(vi * 0.058, 0.27 - vi * 0.05, 0.172);
          torso.add(vial);
        }
      }
    }

    /* Flowing Cloaks & Tier 3 Sovereign Raid Back-Attachments */
    var capePivot = null;
    if (bChest.tierRank >= 1 || isCleric) {
      capePivot = new THREE.Group();
      capePivot.position.set(0, 0.47, -0.155);
      capePivot.rotation.x = 0.16;
      var cW = 0.46 + bChest.tierRank * 0.06;
      var cH = 0.78 + bChest.tierRank * 0.11;
      var capeGeo = new THREE.PlaneGeometry(cW, cH, 4, 6);
      capeGeo.translate(0, -cH * 0.5, 0);
      var capeMesh = new THREE.Mesh(capeGeo, isCleric && bChest.tierRank >= 2 ? bChest.primary : bChest.secondary);
      capePivot.add(capeMesh);
      torso.add(capePivot);
    }

    /* Tier 3 GRAND_TRIAL Pinnacle Raid Back Signatures */
    if (bChest.tierRank >= 3) {
      if (isCleric) {
        /* Seraphim Radiant Golden Wing-Arcs (Ref 1000032905.png Top-Right) */
        [-1, 1].forEach(function (sgn) {
          for (var f = 0; f < 3; f++) {
            var ray = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.52 - f * 0.08, 5), f === 1 ? bChest.gem : bChest.trim);
            ray.scale.set(0.35, 1.0, 1.0);
            ray.position.set(sgn * (0.24 + f * 0.08), 0.46 - f * 0.07, -0.19);
            ray.rotation.z = -sgn * (0.52 + f * 0.24);
            torso.add(ray);
          }
        });
      } else if (isMagus) {
        /* Floating Archmage Astral Astrolabe Halo Behind Shoulders */
        var astroRing = new THREE.Mesh(new THREE.TorusGeometry(0.30, 0.014, 8, 28), bChest.trim);
        astroRing.position.set(0, 0.54, -0.22);
        torso.add(astroRing);
      } else if (isTank) {
        /* Iron Dorsal Standards */
        [-1, 1].forEach(function (sgn) {
          var finT = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.34, 5), bChest.trim);
          finT.position.set(sgn * 0.16, 0.58, -0.18);
          finT.rotation.x = -0.25;
          torso.add(finT);
        });
      }
    }

    /* ---------------- NECK & SCULPTED HEAD / HELM EVOLUTION ---------------- */
    var neck = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.054 : 0.068, isFemale ? 0.066 : 0.084, 0.13, 14),
      (isTank && bHead.tierRank >= 2) ? bChest.under : skinMat
    );
    neck.position.y = 0.535;
    torso.add(neck);

    var headPivot = new THREE.Group();
    headPivot.position.set(0, 0.64, 0);
    torso.add(headPivot);

    /* Smooth Sculpted Cranium + Contoured Jawline (No boxy blocks!) */
    var cranium = new THREE.Mesh(
      new THREE.SphereGeometry(isFemale ? 0.110 : 0.116, 20, 16),
      (isTank && bHead.tierRank >= 2) ? bHead.under : skinMat
    );
    cranium.scale.set(0.91, 1.07, 0.96);
    var chin = new THREE.Mesh(new THREE.SphereGeometry(isFemale ? 0.076 : 0.084, 14, 12), skinMat);
    chin.scale.set(0.88, 0.95, 0.92);
    chin.position.set(0, -0.042, 0.024);
    headPivot.add(cranium, chin);

    var eyeHex = isCleric ? 0x34d399 : (isMagus ? 0x38bdf8 : (isSkirm ? 0x4ade80 : 0x93c5fd));
    var eyeMat = new THREE.MeshBasicMaterial({ color: eyeHex });
    [-1, 1].forEach(function (sgn) {
      var eye = new THREE.Mesh(new THREE.SphereGeometry(0.0155, 8, 8), eyeMat);
      eye.scale.set(1.25, 0.82, 0.75);
      eye.position.set(sgn * 0.038, 0.014, 0.103);
      headPivot.add(eye);
    });

    /* Per-Slot HEAD Geometry by Tier & Set Variant! */
    if (isTank) {
      if (bHead.tierRank === 0) {
        var hairCapT = new THREE.Mesh(new THREE.SphereGeometry(0.120, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
        hairCapT.rotation.x = -0.22;
        var ironBand = new THREE.Mesh(new THREE.TorusGeometry(0.116, 0.014, 8, 18), bHead.trim);
        ironBand.rotation.x = Math.PI / 2;
        ironBand.position.y = 0.04;
        headPivot.add(hairCapT, ironBand);
      } else if (bHead.tierRank === 1) {
        /* Tier 1 Overland: Open-Face Norman Nasal Sallet Helm */
        var sallet = new THREE.Mesh(new THREE.SphereGeometry(0.130, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), bHead.primary);
        sallet.position.y = 0.025;
        var nasal = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.11, 0.035), bHead.trim);
        nasal.position.set(0, 0.01, 0.122);
        headPivot.add(sallet, nasal);
      } else {
        /* Tier 2 Dungeon (Crusader Greathelm) & Tier 3 Grand Trial (Horned/Winged Sovereign Helm - Ref 1000032904) */
        var gDome = new THREE.Mesh(new THREE.SphereGeometry(0.136, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.64), bHead.primary);
        gDome.position.y = 0.03;
        var gCyl = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.142, 0.185, 18), bHead.primary);
        gCyl.position.y = -0.012;
        var crossFaceV = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.18, 0.03), bHead.trim);
        crossFaceV.position.set(0, -0.01, 0.134);
        var visorBrow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.028, 0.08), bHead.trim);
        visorBrow.position.set(0, 0.032, 0.105);
        var visorGlow = new THREE.Mesh(new THREE.BoxGeometry(0.138, 0.016, 0.04), bHead.gem);
        visorGlow.position.set(0, 0.016, 0.136);
        headPivot.add(gDome, gCyl, crossFaceV, visorBrow, visorGlow);

        if (bHead.tierRank >= 3 || bHead.isBossTrophy) {
          /* Horned / Crowned Sovereign Juggernaut Crest (Ref 1000032904 Top-Right & Bottom-Left) */
          [-1, 1].forEach(function (sgn) {
            var horn = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.026, 8, 14, Math.PI * 0.78), bHead.trim);
            horn.position.set(sgn * 0.11, 0.09, 0.01);
            horn.rotation.z = sgn > 0 ? -0.35 : (Math.PI + 0.35);
            headPivot.add(horn);
          });
          var crownPlume = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 6), bHead.secondary);
          crownPlume.position.set(0, 0.22, -0.03);
          crownPlume.rotation.x = -0.35;
          headPivot.add(crownPlume);
        } else {
          var crest = new THREE.Mesh(new THREE.BoxGeometry(0.030, 0.09, 0.24), bHead.trim);
          crest.position.set(0, 0.145, -0.01);
          headPivot.add(crest);
        }
      }
    } else if (isCleric) {
      /* High-Elf Pointed Ears + Flowing Locks */
      [-1, 1].forEach(function (sgn) {
        var ear = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.115, 6), skinMat);
        ear.position.set(sgn * 0.122, 0.022, -0.01);
        ear.rotation.z = -sgn * 1.12;
        ear.rotation.x = -0.32;
        var lock = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.009, 0.27, 8), hairMat);
        lock.position.set(sgn * 0.088, -0.075, 0.048);
        headPivot.add(ear, lock);
      });
      if (bHead.tierRank >= 2 && bHead.variant === 1) {
        /* White & Gold Embroidered Cleric Cowl Hood (Ref 1000032905 Top-Left & Mid-Right) */
        var clericHood = new THREE.Mesh(new THREE.SphereGeometry(0.142, 16, 14, 0, Math.PI * 2, 0, Math.PI * 0.68), bHead.primary);
        clericHood.rotation.x = -0.32;
        clericHood.position.set(0, 0.022, -0.015);
        var hoodTrim = new THREE.Mesh(new THREE.TorusGeometry(0.128, 0.014, 8, 20), bHead.trim);
        hoodTrim.rotation.x = 0.35;
        hoodTrim.position.set(0, 0.02, 0.055);
        headPivot.add(clericHood, hoodTrim);
      } else {
        var hairTop = new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.60), hairMat);
        hairTop.rotation.x = -0.18;
        var hairBack = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.46, 12), hairMat);
        hairBack.scale.set(0.95, 1.0, 0.45);
        hairBack.position.set(0, -0.14, -0.09);
        hairBack.rotation.x = 0.16;
        var circlet = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.013, 8, 22), bHead.trim);
        circlet.rotation.x = Math.PI * 0.46;
        circlet.position.y = 0.06;
        var starGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028 + bHead.tierRank * 0.005), bHead.gem);
        starGem.position.set(0, 0.078, 0.116);
        headPivot.add(hairTop, hairBack, circlet, starGem);
      }
      if (bHead.tierRank >= 3 || bHead.isBossTrophy) {
        var sunHalo = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.015, 8, 28), bHead.gem);
        sunHalo.position.set(0, 0.16, -0.07);
        headPivot.add(sunHalo);
      }
    } else if (isMagus) {
      if (bHead.tierRank === 0) {
        var mHair = new THREE.Mesh(new THREE.SphereGeometry(0.120, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), hairMat);
        mHair.rotation.x = -0.22;
        headPivot.add(mHair);
      } else if (bHead.tierRank >= 2 && bHead.variant !== 2) {
        /* Iconic Pointed Brimmed Wizard / Red-Mage Hat (Ref 1000032906 Right & Bottom-Right!) */
        var brim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.018, 22), bHead.primary);
        brim.position.set(0, 0.082, 0);
        brim.rotation.x = -0.08;
        var hatBand = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.138, 0.042, 18), bHead.trim);
        hatBand.position.set(0, 0.105, 0);
        var coneLow = new THREE.Mesh(new THREE.ConeGeometry(0.132, 0.26, 18), bHead.primary);
        coneLow.position.set(0, 0.22, -0.01);
        coneLow.rotation.x = -0.14;
        var coneTip = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.20, 14), bHead.primary);
        coneTip.position.set(0, 0.36, -0.06);
        coneTip.rotation.x = -0.45;
        headPivot.add(brim, hatBand, coneLow, coneTip);
        if (bHead.tierRank >= 3) {
          var hatGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.032), bHead.gem);
          hatGem.position.set(0, 0.11, 0.138);
          headPivot.add(hatGem);
        }
      } else {
        /* Hooded Battlemage Cowl + Star Diadem */
        var mHood = new THREE.Mesh(new THREE.ConeGeometry(0.168, 0.34, 16), bHead.primary);
        mHood.position.set(0, 0.12, -0.02);
        mHood.rotation.x = -0.22;
        var mDiadem = new THREE.Mesh(new THREE.TorusGeometry(0.122, 0.014, 8, 18), bHead.trim);
        mDiadem.rotation.x = Math.PI / 2;
        mDiadem.position.y = 0.055;
        headPivot.add(mHood, mDiadem);
      }
    } else {
      /* Shadow Skirmisher: Rogue Bandana (T0) -> Masked Nightblade Hood (T1/T2) -> Horned Arcanist Visor (T3 - Ref 1000032907 Top-Right) */
      if (bHead.tierRank === 0) {
        var sHair = new THREE.Mesh(new THREE.SphereGeometry(0.119, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), hairMat);
        sHair.rotation.x = -0.22;
        var halfMask = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.092, 0.095, 12), bHead.secondary);
        halfMask.position.set(0, -0.048, 0.022);
        headPivot.add(sHair, halfMask);
      } else {
        var aHood = new THREE.Mesh(new THREE.SphereGeometry(0.138, 16, 14), bHead.primary);
        aHood.position.set(0, 0.022, -0.014);
        var hoodPeak = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 8), bHead.primary);
        hoodPeak.position.set(0, 0.11, 0.04);
        hoodPeak.rotation.x = 0.55;
        var faceMask = new THREE.Mesh(new THREE.CylinderGeometry(0.112, 0.098, 0.11, 12), bHead.under);
        faceMask.position.set(0, -0.046, 0.026);
        headPivot.add(aHood, hoodPeak, faceMask);
        if (bHead.tierRank >= 3 || bHead.isBossTrophy) {
          [-1, 1].forEach(function (sgn) {
            var browBlade = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.18, 5), bHead.trim);
            browBlade.position.set(sgn * 0.105, 0.11, 0.04);
            browBlade.rotation.z = -sgn * 0.42;
            browBlade.rotation.x = 0.25;
            headPivot.add(browBlade);
          });
        }
      }
    }

    /* ---------------- SHOULDERS & SCULPTED ARTICULATED ARMS ---------------- */
    var buildArmV086 = function (isRight) {
      var sgn = isRight ? -1 : 1;
      var shoulder = new THREE.Group();
      /* Keep Vanguard shoulder anchor compatible with v0.8.5 solved shield kinematics */
      var shX = isTank ? 0.268 : (isCleric ? 0.204 : 0.236);
      shoulder.position.set(sgn * shX, 0.44, 0);
      torso.add(shoulder);

      /* Tier-Specific Pauldron Silhouette Evolution (T0 -> T1 -> T2 -> T3) */
      if (bShoulders.tierRank === 0) {
        if (isRight || isTank || isCleric) {
          var simpleCap = new THREE.Mesh(new THREE.SphereGeometry(0.084, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), bShoulders.secondary);
          simpleCap.rotation.z = -sgn * 0.30;
          shoulder.add(simpleCap);
        }
      } else if (isTank) {
        var layers = Math.min(3, bShoulders.tierRank + 1);
        for (var l = 0; l < layers; l++) {
          var rad = (0.142 + bShoulders.tierRank * 0.012) - l * 0.018;
          var plateCop = new THREE.Mesh(
            new THREE.SphereGeometry(rad, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
            l === 0 ? bShoulders.primary : bShoulders.trim
          );
          plateCop.position.set(sgn * (0.024 + l * 0.012), 0.042 - l * 0.046, 0);
          plateCop.rotation.z = -sgn * (0.32 + l * 0.11);
          shoulder.add(plateCop);
        }
        if (bShoulders.tierRank >= 2) {
          var guardRim = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.11, 0.19), bShoulders.trim);
          guardRim.position.set(-sgn * 0.035, 0.085, 0);
          guardRim.rotation.z = sgn * 0.18;
          shoulder.add(guardRim);
        }
        if (bShoulders.tierRank >= 3) {
          var raidSpike = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.18, 6), bShoulders.trim);
          raidSpike.position.set(sgn * 0.09, 0.14, 0);
          raidSpike.rotation.z = -sgn * 0.42;
          shoulder.add(raidSpike);
        }
      } else if (isCleric) {
        /* Golden Sanctuary Mantle + Swept Seraphim Wing-Pauldrons (Ref 1000032905 Top-Left & Mid-Right) */
        var mantle = new THREE.Mesh(new THREE.SphereGeometry(0.106 + bShoulders.tierRank * 0.008, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54), bShoulders.primary);
        mantle.rotation.z = -sgn * 0.30;
        var goldTrimArc = new THREE.Mesh(new THREE.TorusGeometry(0.104, 0.014, 8, 18), bShoulders.trim);
        goldTrimArc.rotation.x = Math.PI / 2;
        goldTrimArc.rotation.y = -sgn * 0.30;
        shoulder.add(mantle, goldTrimArc);
        if (bShoulders.tierRank >= 2) {
          var wingFin = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.22 + bShoulders.tierRank * 0.04, 6), bShoulders.trim);
          wingFin.scale.set(0.45, 1.0, 1.0);
          wingFin.position.set(sgn * 0.055, 0.08, -0.01);
          wingFin.rotation.z = -sgn * 0.58;
          shoulder.add(wingFin);
        }
      } else if (isMagus) {
        /* Layered Battlemage Epaulets + Floating Crystal Focus on Raid Tier (Ref 1000032906) */
        var epBase = new THREE.Mesh(new THREE.SphereGeometry(0.108, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), bShoulders.primary);
        epBase.rotation.z = -sgn * 0.32;
        var epGold = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.20, 6), bShoulders.trim);
        epGold.scale.set(0.55, 1.0, 1.0);
        epGold.position.set(sgn * 0.048, 0.05, 0);
        epGold.rotation.z = -sgn * 0.62;
        shoulder.add(epBase, epGold);
        if (bShoulders.tierRank >= 3) {
          var floatGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036), bShoulders.gem);
          floatGem.position.set(sgn * 0.09, 0.16, 0);
          shoulder.add(floatGem);
        }
      } else {
        /* Shadow Skirmisher Angular Spiked Assassin / Arcanist Pauldrons (Ref 1000032907 Top-Right) */
        var assPad = new THREE.Mesh(new THREE.ConeGeometry(0.112 + bShoulders.tierRank * 0.01, 0.22, 5), bShoulders.primary);
        assPad.position.set(sgn * 0.04, 0.045, 0);
        assPad.rotation.z = -sgn * 0.58;
        shoulder.add(assPad);
        if (bShoulders.tierRank >= 2) {
          var edgeFin = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.20 + bShoulders.tierRank * 0.04, 4), bShoulders.tierRank >= 3 ? bShoulders.gem : bShoulders.trim);
          edgeFin.position.set(sgn * 0.085, 0.11, 0);
          edgeFin.rotation.z = -sgn * 0.48;
          shoulder.add(edgeFin);
        }
      }

      var armSc = isTank ? 1.10 : (isFemale ? 0.86 : 0.96);
      var shoulderBall = new THREE.Mesh(new THREE.SphereGeometry(0.064 * armSc, 12, 10), bChest.under);
      var upperArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.064 * armSc, 0.053 * armSc, 0.27, 14),
        isCleric && bChest.tierRank <= 1 ? bChest.primary : bChest.under
      );
      upperArm.position.y = -0.135;
      shoulder.add(shoulderBall, upperArm);

      var elbow = new THREE.Group();
      elbow.position.y = -0.275;
      shoulder.add(elbow);

      var elbowJoint = new THREE.Mesh(
        new THREE.SphereGeometry(0.052 * armSc, 12, 10),
        bShoulders.tierRank >= 1 ? bShoulders.trim : bChest.under
      );
      var foreArm = new THREE.Mesh(
        new THREE.CylinderGeometry(0.060 * armSc, 0.046 * armSc, 0.245, 14),
        bChest.tierRank >= 1 ? bChest.primary : bChest.under
      );
      foreArm.position.y = -0.125;
      /* Flared Gauntlet Cuff */
      if (bChest.tierRank >= 1) {
        var cuffRing = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * armSc, 0.062 * armSc, 0.055, 14), bChest.trim);
        cuffRing.position.y = -0.045;
        elbow.add(cuffRing);
      }
      var hand = new THREE.Mesh(
        new THREE.SphereGeometry(0.045 * armSc, 12, 10),
        (isTank && bChest.tierRank >= 1) ? bChest.primary : skinMat
      );
      hand.scale.set(0.88, 1.16, 0.74);
      hand.position.y = -0.265;
      elbow.add(elbowJoint, foreArm, hand);

      var weaponSocket = new THREE.Group();
      weaponSocket.position.set(0, -0.275, 0.03);
      elbow.add(weaponSocket);

      return { shoulder: shoulder, elbow: elbow, socket: weaponSocket };
    };

    var rightArm = buildArmV086(true);
    var leftArm = buildArmV086(false);

    /* ---------------- WAIST, BREECHES / ROBE TAILS & GREAVES ---------------- */
    var belt = new THREE.Mesh(
      new THREE.CylinderGeometry(isFemale ? 0.152 : 0.184, isFemale ? 0.164 : 0.194, 0.084, 18),
      bBreeches.under
    );
    belt.scale.set(1.06, 1.0, 0.78);
    belt.position.y = 0.035;
    var buckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.052), bBreeches.tierRank >= 2 ? bBreeches.gem : bBreeches.trim);
    buckle.scale.set(1.25, 1.15, 0.45);
    buckle.position.set(0, 0.035, isFemale ? 0.136 : 0.156);
    pelvis.add(belt, buckle);

    if (isTank && bBreeches.tierRank >= 1) {
      /* Layered Crusader Hip Tassets & Center Chain/Cloth Banner */
      var tabardDrop = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.46 + bBreeches.tierRank * 0.05, 0.022), bBreeches.secondary);
      tabardDrop.position.set(0, -0.22, 0.152);
      pelvis.add(tabardDrop);
      [-1, 1].forEach(function (sgn) {
        var tCnt = Math.min(3, bBreeches.tierRank + 1);
        for (var tl = 0; tl < tCnt; tl++) {
          var tas = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.115, 0.22), tl === tCnt - 1 ? bBreeches.trim : bBreeches.primary);
          tas.position.set(sgn * 0.205, -0.07 - tl * 0.092, 0.01);
          tas.rotation.z = -sgn * 0.16;
          pelvis.add(tas);
        }
      });
    } else if (isCleric || (isMagus && bBreeches.tierRank >= 1)) {
      /* Sculpted Split-Front Battle-Robe / Longcoat Skirts (Refs 1000032905 & 1000032906) */
      var rLen = -0.58 - bBreeches.tierRank * 0.07;
      var skirtKey = 'robe_' + clsId + '_t' + bBreeches.tierRank;
      var robeGeo = getSharedGeo(skirtKey, function () {
        var sPts = [new THREE.Vector2(0.165, 0.02), new THREE.Vector2(0.235, rLen * 0.48), new THREE.Vector2(0.305, rLen)];
        return new THREE.LatheGeometry(sPts, 20, -Math.PI * 0.74, Math.PI * 1.48);
      });
      var robeMesh = new THREE.Mesh(robeGeo, bBreeches.primary);
      robeMesh.rotation.y = Math.PI;
      robeMesh.scale.set(1.05, 1.0, 0.82);
      var frontApron = new THREE.Mesh(new THREE.BoxGeometry(0.145, Math.abs(rLen) * 0.88, 0.020), bBreeches.secondary);
      frontApron.position.set(0, rLen * 0.44, 0.148);
      pelvis.add(robeMesh, frontApron);
    } else if (isSkirm && bBreeches.tierRank >= 1) {
      /* Nightblade Split Assassin Coat-Tails (Ref 1000032907 Bottom-Left) */
      [-1, 1].forEach(function (sgn) {
        var tailCoat = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.44 + bBreeches.tierRank * 0.05, 0.19), bBreeches.secondary);
        tailCoat.position.set(sgn * 0.165, -0.22, -0.02);
        tailCoat.rotation.z = -sgn * 0.12;
        pelvis.add(tailCoat);
      });
    }

    var buildLegV086 = function (isRight) {
      var sgn = isRight ? -1 : 1;
      var legSc = isTank ? 1.10 : (isFemale ? 0.88 : 0.96);
      var hip = new THREE.Group();
      hip.position.set(sgn * (isFemale ? 0.094 : 0.108), -0.02, 0);
      pelvis.add(hip);

      var thigh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.088 * legSc, 0.068 * legSc, 0.42, 14),
        isCleric ? bBreeches.under : bBreeches.primary
      );
      thigh.position.y = -0.21;
      hip.add(thigh);

      var knee = new THREE.Group();
      knee.position.y = -0.42;
      hip.add(knee);

      var kneeCap = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.064 * legSc),
        bShoes.tierRank >= 1 ? bShoes.trim : bBreeches.under
      );
      kneeCap.scale.set(1.0, 1.15, 0.65);
      kneeCap.position.set(0, 0.01, 0.048);

      var shin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.074 * legSc, 0.053 * legSc, 0.41, 14),
        bShoes.tierRank >= 1 ? bShoes.primary : bShoes.under
      );
      shin.position.y = -0.205;
      knee.add(kneeCap, shin);

      if (bShoes.tierRank >= 2) {
        var greaveCuff = new THREE.Mesh(new THREE.TorusGeometry(0.074 * legSc, 0.013, 8, 16), bShoes.trim);
        greaveCuff.rotation.x = Math.PI / 2;
        greaveCuff.position.y = -0.06;
        knee.add(greaveCuff);
      }

      /* Sculpted Contoured Sabaton / Boot (Smooth rounded instep + tapered toe) */
      var bootGrp = new THREE.Group();
      bootGrp.position.set(0, -0.445, 0.02);
      var heel = new THREE.Mesh(
        new THREE.CylinderGeometry(0.054 * legSc, 0.058 * legSc, 0.09, 12),
        bShoes.tierRank >= 1 ? bShoes.primary : bShoes.under
      );
      var vamp = new THREE.Mesh(
        new THREE.SphereGeometry(0.058 * legSc, 12, 10),
        bShoes.tierRank >= 1 ? bShoes.trim : bShoes.under
      );
      vamp.scale.set(0.92, 0.72, 1.75);
      vamp.position.set(0, -0.01, 0.065);
      bootGrp.add(heel, vamp);
      knee.add(bootGrp);

      return { hip: hip, knee: knee };
    };

    var rightLeg = buildLegV086(true);
    var leftLeg = buildLegV086(false);

    /* ---------------- ATTACH ORNATE WEAPONS ---------------- */
    var wpns = buildOrnateWeaponsV086(THREE, lib, Models, entity.weaponId, entity.weaponRarity || 'RAGTAG_WORN', entity.weaponItem, clsId);
    rightArm.socket.add(wpns.right);
    leftArm.socket.add(wpns.left);

    /* ---------------- COMBAT OVERLAYS, MOUNT & SPATIAL ORBS ---------------- */
    var aegisGrp = new THREE.Group();
    aegisGrp.position.set(0.03, 1.24, 0.06);
    aegisGrp.visible = false;
    var shellMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b, transparent: true, opacity: 0.30, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    var shellArc = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.48, 0.88, 18, 1, true, -0.58, 1.16), shellMat);
    var crestRimMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a, transparent: true, opacity: 0.68, side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    var crestRim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 8, 22), crestRimMat);
    crestRim.position.set(0.02, 0.02, 0.50);
    aegisGrp.add(shellArc, crestRim);
    aegisGrp.userData = { shellMat: shellMat, crestRimMat: crestRimMat, crestRim: crestRim };
    rootGrp.add(aegisGrp);

    var setHalo = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.022, 8, 28), new THREE.MeshBasicMaterial({ color: 0xfbbf24 }));
    setHalo.rotation.x = Math.PI / 2;
    setHalo.position.y = 0.03;
    setHalo.visible = false;
    rootGrp.add(setHalo);

    var castChargeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.54, 0.72, 28),
      new THREE.MeshBasicMaterial({ color: roleInfo.rimHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
    );
    castChargeRing.rotation.x = -Math.PI / 2;
    castChargeRing.position.y = 0.035;
    castChargeRing.visible = false;
    rootGrp.add(castChargeRing);

    var hitRad = (entity && entity.isLocal) ? 0.72 : 1.35;
    var hitCap = new THREE.Mesh(new THREE.CylinderGeometry(hitRad, hitRad, 2.35, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hitCap.position.y = 1.15;
    hitCap.userData = { unitType: 'ALLY', entityId: entity ? entity.id : '', classId: clsId };
    rootGrp.add(hitCap);

    var mountRig = null;
    if (entity && entity.isLocal) {
      var mountId = entity.activeMountId || (saveStore && saveStore.profile && saveStore.profile.activeMountId) || null;
      if (mountId && typeof Models.buildOverlandMountRig === 'function') {
        mountRig = Models.buildOverlandMountRig(THREE, lib, mountId);
        rootGrp.add(mountRig);
      }
    }

    var spatialOrbsGrp = new THREE.Group();
    spatialOrbsGrp.position.y = 1.32;
    spatialOrbsGrp.visible = false;
    var orbHex = isCleric ? 0xfef08a : 0x38bdf8;
    for (var oi = 0; oi < 3; oi++) {
      var oa = (oi / 3) * Math.PI * 2;
      var orbM = new THREE.Mesh(new THREE.OctahedronGeometry(0.082), new THREE.MeshBasicMaterial({ color: orbHex }));
      orbM.position.set(Math.cos(oa) * 0.66, (oi - 1) * 0.08, Math.sin(oa) * 0.66);
      spatialOrbsGrp.add(orbM);
    }
    rootGrp.add(spatialOrbsGrp);

    var fadeMaterials = [];
    var seenMat = new Set();
    rootGrp.traverse(function (o) {
      if (o.isMesh && o !== aoDisc && o !== shellArc && o !== crestRim && o !== setHalo && o !== castChargeRing && o !== hitCap) {
        if (o.material && o.material.visible !== false) {
          o.castShadow = true;
          o.receiveShadow = true;
          if (!seenMat.has(o.material)) {
            seenMat.add(o.material);
            fadeMaterials.push(o.material);
          }
        }
      }
    });

    rootGrp.userData = {
      __v085SculptedReady: true,
      __v086HighFantasyRig: true,
      eqSig: Models.computeEquipmentSignature(entity, saveStore),
      isLocalHero: !!(entity && entity.isLocal),
      entityId: entity ? entity.id : '',
      classId: clsId,
      gender: genderKey,
      restHipsY: restHipsY,
      roleIdentity: roleInfo,
      mountRig: mountRig,
      spatialOrbsGrp: spatialOrbsGrp,
      joints: {
        pelvis: pelvis,
        torso: torso,
        head: headPivot,
        rightArm: rightArm,
        leftArm: leftArm,
        rightLeg: rightLeg,
        leftLeg: leftLeg
      },
      weaponTipAnchor: wpns.tipAnchor,
      capeMesh: capePivot,
      blockShield: aegisGrp,
      setHalo: setHalo,
      castChargeRing: castChargeRing,
      aoDisc: aoDisc,
      moteOrbit: wpns.moteOrbit,
      fadeMaterials: fadeMaterials,
      appliedOpacity: 1.0,
      appliedRimMix: 0.0,
      prevX: entity ? entity.x : 0,
      prevZ: entity ? entity.z : 0,
      phaseOffset: Math.random() * 6.28
    };
    return rootGrp;
  }

  /* ==========================================================================
   * 4. INSTALL PATCHES ONTO window.LFGModels
   * ========================================================================== */
  function installV086ModelPatches() {
    var Models = root.LFGModels;
    if (!Models || Models.__v086ModelsPatched) return;
    Models.__v086ModelsPatched = true;
    Models.version = '0.8.6';
    Models.modelsVersion = '0.8.6';

    /* 4A. Upgrade computeEquipmentSignature so per-set, per-tier & per-biome armor swaps rebuild 3D silhouettes immediately! */
    Models.computeEquipmentSignature = function (entity, saveStore) {
      if (!entity) return 'NONE';
      var clsId = entity.classId || 'ironclad_vanguard';
      var eq = getArmorRecord(entity, saveStore);
      var genderKey = Models.resolveEntityGender(entity, saveStore);
      var mountId = (entity.isLocal && (entity.activeMountId || (saveStore && saveStore.profile && saveStore.profile.activeMountId))) || 'NONE';

      var slotSig = function (sl) {
        var it = pickSlot(eq, sl);
        if (!it || it.isRagtag || it.rarity === 'RAGTAG_WORN') return 'T0';
        var tr = resolveItemSetTierRank(it);
        var bm = resolveItemBiomeKey(it);
        return 'T' + tr + ':' + bm + ':' + (it.rarity || '') + ':' + (it.setId || it.affixId || it.name || '') + (it.isBossTrophy ? ':BT' : '');
      };

      var wItem = entity.weaponItem || {};
      var wTr = resolveItemSetTierRank(wItem);
      return [
        'V86',
        clsId,
        'G:' + genderKey,
        'MNT:' + mountId,
        'H:' + slotSig('HEAD'),
        'S:' + slotSig('SHOULDERS'),
        'C:' + slotSig('CHEST'),
        'B:' + slotSig('BREECHES'),
        'F:' + slotSig('SHOES'),
        'W:' + (entity.weaponId || 'bare_fists') + ':T' + wTr + ':' + (entity.weaponRarity || 'RAGTAG_WORN') + ':' + (wItem.affixId || '') + ':' + (wItem.biomeThemeId || 'ASHENHOLD_RELIQUARY')
      ].join('|');
    };

    /* 4B. Route buildSculptedWeapons & buildHeroRig to High-Fantasy v0.8.6 Builders */
    Models.buildSculptedWeapons = function (THREE_arg, lib, weaponId, rarity, weaponItem, classId) {
      return buildOrnateWeaponsV086(THREE_arg || root.THREE, lib, Models, weaponId, rarity, weaponItem, classId);
    };

    Models.buildHeroRig = function (THREE_arg, lib, entity, saveStore) {
      return buildHighFantasyHeroRigV086(THREE_arg || root.THREE, lib, Models, entity, saveStore);
    };
  }

  installV086ModelPatches();
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', installV086ModelPatches);
    } else {
      setTimeout(installV086ModelPatches, 0);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
