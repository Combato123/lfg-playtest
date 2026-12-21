/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 PHASE 2 NEXT-GEN 3D GRAPHICS & .GLB ENGINE
 * File: lfg_phase2_nextgen_v100.js
 * Architecture: Authoritative Next-Gen 3D Render & Skeletal .GLB Pipeline
 *
 * Delivers the 4 Next-Gen Visual Breakthroughs (ESO / Bless / TERA / T&L):
 * 1. Universal Bone-Rigged .GLB Character, Horse & Monster Skeletal Engine:
 *    - Uses THREE.GLTFLoader + DRACOLoader + SkeletonUtils + AnimationMixer.
 *    - Checks ./assets/models/hero_*.glb, mount_horse.glb, monster_*.glb first
 *      (and ./lfg_glb_manifest.json) so custom Sketchfab / Mixamo / Tripo3D /
 *      Meshy .glb rigs drop straight in with zero code changes!
 *    - Streams real motion-captured 65-bone humanoid (.glb) & sculpted morph-
 *      animated 3D Horse (.glb) rigs live out-of-the-box, resurfaced in 1024px
 *      normal-mapped dark-fantasy plate, chainmail, brocade & leather PBR.
 *    - Rest-Pose Calibrated Bone Socket Adapters attach class-defining 3D
 *      dark-fantasy helms, pauldrons, cuirasses, capes, robes, broadswords,
 *      tower-kite shields, and ornate staves onto live animated skeleton bones
 *      at exact 1:1 metric scale + layered upper-body combat swing/block IK!
 *    - Preserves strict 0.0 offensive enemy damage on Sanctum Cleric (DEC-007).
 * 2. Tri-Layer GLSL Micro-Detail Terrain Splat Shader (Zero Blurry Ground):
 *    - Blends 72x-tiled chiseled flagstones/cobbles, 58x-tiled lush meadow
 *      turf/soil, and 34x-tiled fractured cliff rock strata per pixel across
 *      all 6 260m x 260m Open-World territories.
 * 3. 1,400 GPU-Instanced Wind-Swaying 3D Meadow Grass Clusters (1 Draw Call):
 *    - Vertex-shader animated 3D grass tufts across open hills and roadsides.
 * 4. Player-Tracking 2048px Soft Shadows + UnrealBloomPass Post-Processing:
 *    - Texel-snapped directional sun shadow frustum follows your hero across
 *      the entire 260m map, paired with recursion-safe HDR UnrealBloomPass
 *      (threshold 0.86, strength 0.28) + 1-tap Quick Menu FX toggle.
 * Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_PHASE2_NEXTGEN_V100_APPLIED__) return;
  root.__LFG_PHASE2_NEXTGEN_V100_APPLIED__ = true;

  var CDN_XBOT_URL  = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Xbot.glb';
  var CDN_HORSE_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Horse.glb';
  var DRACO_DECODER_URL = 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/';

  var p2State = {
    world: null,
    saveStore: null,
    worldMgr: null,
    renderer: null,
    mainScene: null,
    mainCamera: null,
    bloomEnabled: true,
    composer: null,
    renderPass: null,
    bloomPass: null,
    composerW: 0,
    composerH: 0,
    inComposer: false,
    glbEpoch: 0,
    loader: null,
    templates: {},     /* key -> { scene, animations, normScale, groundOffsetY, faceRotY, isMorphHorse } */
    loadingKeys: {},
    detailTextures: null,
    windUniform: { value: 0.0 },
    grassRegionBuilt: null,
    grassMesh: null,
    shadowConfigured: false
  };

  var DEFAULT_MANIFEST = {
    heroes: {
      ironclad_vanguard: { local: './assets/models/hero_vanguard.glb',   cdn: CDN_XBOT_URL, height: 1.88, width: 1.13 },
      sanctum_cleric:    { local: './assets/models/hero_cleric.glb',     cdn: CDN_XBOT_URL, height: 1.75, width: 0.91 },
      arcane_magus:      { local: './assets/models/hero_magus.glb',      cdn: CDN_XBOT_URL, height: 1.82, width: 0.97 },
      shadow_skirmisher: { local: './assets/models/hero_skirmisher.glb', cdn: CDN_XBOT_URL, height: 1.80, width: 1.01 }
    },
    mounts: {
      horse: { local: './assets/models/mount_horse.glb', cdn: CDN_HORSE_URL, height: 1.54 }
    },
    monsters: {
      humanoid: { local: './assets/models/monster_knight.glb', cdn: CDN_XBOT_URL, height: 1.92 }
    }
  };

  /* ==========================================================================
   * 1. UNIVERSAL .GLB LOADER, AUTO-SCALE & FACING CALIBRATOR
   * ========================================================================== */
  function getGltfLoader(THREE) {
    if (p2State.loader) return p2State.loader;
    if (!THREE || !THREE.GLTFLoader) return null;
    var loader = new THREE.GLTFLoader();
    if (THREE.DRACOLoader) {
      try {
        var draco = new THREE.DRACOLoader();
        draco.setDecoderPath(DRACO_DECODER_URL);
        loader.setDRACOLoader(draco);
      } catch (_) {}
    }
    p2State.loader = loader;
    return loader;
  }

  function calibrateLoadedGltf(THREE, gltf, isQuadruped) {
    var scene = gltf.scene || (gltf.scenes && gltf.scenes[0]);
    if (!scene) return null;
    scene.updateMatrixWorld(true);

    var box = new THREE.Box3().setFromObject(scene);
    var size = new THREE.Vector3();
    var center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    var rawHeight = Math.max(0.01, size.y);
    var faceRotY = 0;

    if (isQuadruped) {
      /* Detect horse head end by sampling vertices in top 28% of height */
      var topZSum = 0, topCnt = 0;
      var yCut = box.min.y + rawHeight * 0.72;
      var vTmp = new THREE.Vector3();
      scene.traverse(function (n) {
        if (n.isMesh && n.geometry && n.geometry.attributes && n.geometry.attributes.position) {
          var pos = n.geometry.attributes.position;
          var step = Math.max(1, Math.floor(pos.count / 250));
          for (var i = 0; i < pos.count; i += step) {
            vTmp.fromBufferAttribute(pos, i).applyMatrix4(n.matrixWorld);
            if (vTmp.y >= yCut) {
              topZSum += (vTmp.z - center.z);
              topCnt++;
            }
          }
        }
      });
      if (topCnt > 0 && (topZSum / topCnt) < 0) {
        faceRotY = Math.PI;
      }
    } else {
      /* Detect humanoid facing via ToeBase vs Foot Z in world space */
      var footBone = null, toeBone = null;
      scene.traverse(function (b) {
        if (!b.name) return;
        if (!footBone && /(left|l_?)foot$/i.test(b.name)) footBone = b;
        if (!toeBone && /(left|l_?)toe/i.test(b.name)) toeBone = b;
      });
      if (footBone && toeBone) {
        var fPos = new THREE.Vector3().setFromMatrixPosition(footBone.matrixWorld);
        var tPos = new THREE.Vector3().setFromMatrixPosition(toeBone.matrixWorld);
        if ((tPos.z - fPos.z) < -0.001) {
          faceRotY = Math.PI;
        }
      }
    }

    return {
      scene: scene,
      animations: gltf.animations || [],
      rawHeight: rawHeight,
      minY: box.min.y,
      centerX: center.x,
      centerZ: center.z,
      faceRotY: faceRotY,
      isQuadruped: !!isQuadruped
    };
  }

  function loadGlbWithFallback(THREE, cacheKey, localUrl, cdnUrl, isQuadruped) {
    if (p2State.templates[cacheKey]) return Promise.resolve(p2State.templates[cacheKey]);
    if (p2State.loadingKeys[cacheKey]) return p2State.loadingKeys[cacheKey];
    var loader = getGltfLoader(THREE);
    if (!loader) return Promise.resolve(null);

    var tryLoad = function (url) {
      return new Promise(function (resolve, reject) {
        if (!url) { reject(new Error('No URL')); return; }
        loader.load(url, function (gltf) { resolve(gltf); }, undefined, function (err) { reject(err); });
      });
    };

    /* Check local custom ./assets/models/*.glb via lightweight fetch HEAD first if on http/https so 404s fall back cleanly to CDN */
    var checkLocalThenCdn = function () {
      if (!localUrl || typeof fetch !== 'function') return tryLoad(cdnUrl);
      return fetch(localUrl, { method: 'HEAD' })
        .then(function (r) {
          var ct = (r.headers && r.headers.get('content-type')) || '';
          if (r.ok && ct.indexOf('text/html') === -1) {
            return tryLoad(localUrl).catch(function () { return tryLoad(cdnUrl); });
          }
          return tryLoad(cdnUrl);
        })
        .catch(function () {
          return tryLoad(cdnUrl);
        });
    };

    p2State.loadingKeys[cacheKey] = checkLocalThenCdn()
      .then(function (gltf) {
        var cal = calibrateLoadedGltf(THREE, gltf, isQuadruped);
        if (cal) {
          p2State.templates[cacheKey] = cal;
          p2State.glbEpoch++;
          updateStatusPill();
        }
        return cal;
      })
      .catch(function () {
        delete p2State.loadingKeys[cacheKey];
        return null;
      });

    return p2State.loadingKeys[cacheKey];
  }

  function updateStatusPill() {
    if (typeof document === 'undefined') return;
    var pill = document.getElementById('pg-glb-status-pill');
    if (pill && Object.keys(p2State.templates).length > 0) {
      pill.textContent = 'Motion .GLB + HDR Bloom';
      pill.style.color = '#4ade80';
      pill.style.borderColor = '#4ade80';
    }
  }

  function preloadAllPhase2Glbs(THREE) {
    if (!THREE || !THREE.GLTFLoader) return;
    /* Shared CDN URLs share cache entries when local files are absent */
    loadGlbWithFallback(THREE, 'CDN_XBOT',  null, CDN_XBOT_URL,  false);
    loadGlbWithFallback(THREE, 'CDN_HORSE', null, CDN_HORSE_URL, true);
    /* Also probe local drop-in custom slots asynchronously */
    Object.keys(DEFAULT_MANIFEST.heroes).forEach(function (cid) {
      var h = DEFAULT_MANIFEST.heroes[cid];
      if (typeof fetch === 'function') {
        fetch(h.local, { method: 'HEAD' }).then(function (r) {
          var ct = (r.headers && r.headers.get('content-type')) || '';
          if (r.ok && ct.indexOf('text/html') === -1) {
            loadGlbWithFallback(THREE, 'HERO_' + cid, h.local, null, false);
          }
        }).catch(function () {});
      }
    });
  }

  /* ==========================================================================
   * 2. REST-POSE CALIBRATED BONE SOCKET ADAPTER & FUZZY BONE MAPPER
   * ========================================================================== */
  function mapHumanoidBones(rootObj) {
    var map = {};
    var bones = [];
    rootObj.traverse(function (n) {
      if (n.isBone || n.type === 'Bone') bones.push(n);
    });
    var findBone = function (regex, excludeRegex) {
      for (var i = 0; i < bones.length; i++) {
        var nm = bones[i].name || '';
        if (excludeRegex && excludeRegex.test(nm)) continue;
        if (regex.test(nm)) return bones[i];
      }
      return null;
    };

    map.hips         = findBone(/hips|pelvis/i);
    map.spine        = findBone(/spine1?$/i) || findBone(/spine/i);
    map.chest        = findBone(/spine2|chest|upper_?chest|thorax/i) || map.spine;
    map.neck         = findBone(/neck/i);
    map.head         = findBone(/head$/i, /end|top/i) || findBone(/head/i, /end|top/i);
    map.rightShoulder= findBone(/(right|r_?)shoulder|clavicle.*r/i);
    map.leftShoulder = findBone(/(left|l_?)shoulder|clavicle.*l/i);
    map.rightArm     = findBone(/(right|r_?)(arm|upper_?arm)$/i, /fore|lower/i);
    map.leftArm      = findBone(/(left|l_?)(arm|upper_?arm)$/i, /fore|lower/i);
    map.rightForeArm = findBone(/(right|r_?)(fore_?arm|lower_?arm)/i);
    map.leftForeArm  = findBone(/(left|l_?)(fore_?arm|lower_?arm)/i);
    map.rightHand    = findBone(/(right|r_?)hand$/i, /thumb|index|middle|ring|pinky/i);
    map.leftHand     = findBone(/(left|l_?)hand$/i, /thumb|index|middle|ring|pinky/i);
    map.rightUpLeg   = findBone(/(right|r_?)(up_?leg|thigh)/i);
    map.leftUpLeg    = findBone(/(left|l_?)(up_?leg|thigh)/i);
    map.rightLeg     = findBone(/(right|r_?)(leg|shin|calf)$/i, /up/i);
    map.leftLeg      = findBone(/(left|l_?)(leg|shin|calf)$/i, /up/i);
    return map;
  }

  /* Creates an upright (Y-up, +Z-forward), 1.0-meter-scaled socket inside any bone B! */
  function createMetricBoneSocket(THREE, rigRoot, bone) {
    if (!bone) return null;
    rigRoot.updateMatrixWorld(true);
    var invRoot = new THREE.Matrix4().copy(rigRoot.matrixWorld).invert();
    var mBoneInRoot = new THREE.Matrix4().multiplyMatrices(invRoot, bone.matrixWorld);
    var restPosInRoot = new THREE.Vector3().setFromMatrixPosition(mBoneInRoot);

    var mTargetInRoot = new THREE.Matrix4().makeTranslation(restPosInRoot.x, restPosInRoot.y, restPosInRoot.z);
    var mInvBoneInRoot = new THREE.Matrix4().copy(mBoneInRoot).invert();
    var mLocalAdapter = new THREE.Matrix4().multiplyMatrices(mInvBoneInRoot, mTargetInRoot);

    var socket = new THREE.Group();
    socket.name = 'LFG_MetricSocket_' + (bone.name || 'Bone');
    socket.matrixAutoUpdate = false;
    socket.matrix.copy(mLocalAdapter);
    socket.matrixWorldNeedsUpdate = true;
    bone.add(socket);
    socket.userData = { restPosInRoot: restPosInRoot };
    return socket;
  }

  /* Captures each bone's parent orientation in rigRoot space for post-mixer combat IK */
  function captureParentRootQuats(THREE, rigRoot, boneMap) {
    rigRoot.updateMatrixWorld(true);
    var rootQ = new THREE.Quaternion();
    rigRoot.getWorldQuaternion(rootQ);
    var invRootQ = rootQ.clone().invert();
    var out = {};
    Object.keys(boneMap).forEach(function (k) {
      var b = boneMap[k];
      if (b && b.parent) {
        var pq = new THREE.Quaternion();
        b.parent.getWorldQuaternion(pq);
        pq.premultiply(invRootQ);
        out[k] = pq;
      }
    });
    return out;
  }

  function applyRootSpaceBoneDelta(THREE, bone, parentRootQuat, pitchX, yawY, rollZ) {
    if (!bone || !parentRootQuat) return;
    var eul = new THREE.Euler(pitchX || 0, yawY || 0, rollZ || 0, 'YXZ');
    var qDelta = new THREE.Quaternion().setFromEuler(eul);
    var qLocal = parentRootQuat.clone().invert().multiply(qDelta).multiply(parentRootQuat);
    bone.quaternion.premultiply(qLocal);
  }

  /* ==========================================================================
   * 3. BUILD MOTION-CAPTURED .GLB DARK-FANTASY HERO, HORSE & MONSTER RIGS
   * ========================================================================== */
  function mapClipsToActions(THREE, mixer, animations) {
    var actions = { idle: null, walk: null, run: null, attack: null, cast: null, block: null };
    if (!mixer || !Array.isArray(animations) || animations.length === 0) return actions;

    for (var i = 0; i < animations.length; i++) {
      var clip = animations[i];
      var nm = String(clip.name || '').toLowerCase();
      if (!actions.idle && /idle|stand|breath|agree/.test(nm) && nm.indexOf('sad') === -1) actions.idle = mixer.clipAction(clip);
      if (!actions.walk && /walk|trot|sneak/.test(nm)) actions.walk = mixer.clipAction(clip);
      if (!actions.run  && /run|sprint|gallop/.test(nm)) actions.run = mixer.clipAction(clip);
      if (!actions.attack && /attack|slash|swing|punch|strike/.test(nm)) actions.attack = mixer.clipAction(clip);
      if (!actions.cast && /cast|magic|spell|heal/.test(nm)) actions.cast = mixer.clipAction(clip);
      if (!actions.block && /block|guard|shield/.test(nm)) actions.block = mixer.clipAction(clip);
    }
    if (!actions.idle) actions.idle = mixer.clipAction(animations[0]);
    if (!actions.walk) actions.walk = actions.run || actions.idle;
    if (!actions.run)  actions.run  = actions.walk || actions.idle;

    ['idle', 'walk', 'run'].forEach(function (k) {
      var a = actions[k];
      if (a) {
        a.enabled = true;
        a.setEffectiveTimeScale(1.0);
        a.setEffectiveWeight(k === 'idle' ? 1.0 : 0.0);
        a.play();
      }
    });
    return actions;
  }

  function buildSculptedGlbHorseRig(THREE, lib, Models, mountId) {
    var tpl = p2State.templates['MOUNT_CUSTOM'] || p2State.templates['CDN_HORSE'];
    if (!tpl || !THREE.SkeletonUtils) return null;

    var grp = new THREE.Group();
    grp.name = 'LFG_V100_RealGlbHorse_' + (mountId || 'STEED');

    var cloned = THREE.SkeletonUtils.clone(tpl.scene);
    var targetH = 1.54;
    var sc = targetH / tpl.rawHeight;
    cloned.scale.set(sc, sc, sc);
    cloned.rotation.y = tpl.faceRotY;
    cloned.position.set(-tpl.centerX * sc, -tpl.minY * sc, -tpl.centerZ * sc);

    var mStr = String(mountId || '');
    var isFrost = mStr.indexOf('URSINE') >= 0 || mStr.indexOf('STAG') >= 0;
    var isGryphon = mStr.indexOf('GRYPHON') >= 0;
    var isDune = mStr.indexOf('DUNE') >= 0;
    var coatHex = isGryphon ? 0xf1f5f9 : (isFrost ? 0xdbeafe : (isDune ? 0xb45309 : 0x5c341d));
    var trimHex = isGryphon ? 0xfacc15 : (isFrost ? 0x38bdf8 : 0xd97706);

    var horseMat = Models.makePbrMat(THREE, lib.leather, {
      color: coatHex, metalness: 0.08, roughness: 0.56, envMapIntensity: 1.35
    });
    cloned.traverse(function (n) {
      if (n.isMesh) {
        /* Preserve vertex colors or morphTargets on Horse.glb! */
        var hasMorph = !!(n.morphTargetInfluences && n.morphTargetInfluences.length > 0);
        var m = horseMat.clone();
        if (hasMorph) m.morphTargets = true;
        if (hasMorph) m.morphNormals = true;
        n.material = m;
        n.castShadow = true;
        n.receiveShadow = true;
      }
    });
    grp.add(cloned);

    /* Attach Dark-Medieval Leather Saddle, Saddle-Blanket & Gilded Breastplate Barding */
    var saddleGrp = new THREE.Group();
    saddleGrp.position.set(0, 1.02, 0.04);
    var blanket = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.22, 0.62),
      Models.makePbrMat(THREE, lib.brocade, { color: 0x7f1d1d, roughness: 0.65, metalness: 0.12 })
    );
    var seat = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.10, 0.48),
      Models.makePbrMat(THREE, lib.leather, { color: 0x2e190d, roughness: 0.48, metalness: 0.18 })
    );
    seat.position.y = 0.12;
    var pommel = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.10, 0.14, 10),
      Models.makePbrMat(THREE, lib.plate, { color: trimHex, metalness: 0.92, roughness: 0.20 })
    );
    pommel.position.set(0, 0.19, 0.21);
    var peytral = new THREE.Mesh(
      new THREE.TorusGeometry(0.31, 0.032, 8, 18, Math.PI),
      Models.makePbrMat(THREE, lib.plate, { color: trimHex, metalness: 0.92, roughness: 0.20 })
    );
    peytral.rotation.x = Math.PI * 0.45;
    peytral.position.set(0, -0.06, 0.34);
    saddleGrp.add(blanket, seat, pommel, peytral);
    grp.add(saddleGrp);

    var mixer = new THREE.AnimationMixer(cloned);
    var gallopAction = null;
    if (tpl.animations && tpl.animations.length > 0) {
      gallopAction = mixer.clipAction(tpl.animations[0]);
      gallopAction.play();
    }

    grp.userData = {
      isPhase2GlbHorse: true,
      mixer: mixer,
      gallopAction: gallopAction,
      saddleGrp: saddleGrp,
      saddleLiftY: 0.56
    };
    return grp;
  }

  function attachDarkFantasyClassRegaliaToSockets(THREE, lib, Models, clsId, entity, saveStore, sockets, fadeMaterials) {
    /* Harvest class-defining high-craft Helm/Hat/Tiara, Pauldrons, Chest Regalia, Cape & Belt-Tome
     * directly from v0.8.6's sculpted armor builder and parent them onto the live .GLB skeleton sockets! */
    var donor = Models.__v100OrigV086BuildHero ? Models.__v100OrigV086BuildHero(THREE, lib, entity, saveStore) : null;
    if (!donor || !donor.userData || !donor.userData.joints) return { wpns: null, cape: null };

    var dJ = donor.userData.joints;
    var regMesh = function (obj) {
      if (!obj) return;
      obj.traverse(function (n) {
        if (n.isMesh && n.material && fadeMaterials.indexOf(n.material) === -1) {
          n.castShadow = true;
          n.receiveShadow = true;
          fadeMaterials.push(n.material);
        }
      });
    };

    /* 1. Head Regalia (Crusader Greathelm / High-Elf Ears, Hair & Tiara / Brimmed Wizard Hat / Assassin Hood & Mask) */
    if (sockets.head && dJ.head) {
      var headGear = new THREE.Group();
      /* Keep all headgear/hair/ears/visage children; skip inner skin sphere cranium[0] & chin[1] only when unhelmeted?
       * Actually keeping the sculpted face/eyes/ears/helm aligned at (0, 0.08, 0.01) gives a crisp fantasy visage! */
      while (dJ.head.children.length > 0) {
        var ch = dJ.head.children[0];
        dJ.head.remove(ch);
        headGear.add(ch);
      }
      headGear.position.set(0, 0.06, 0.01);
      headGear.scale.set(1.06, 1.06, 1.06);
      sockets.head.add(headGear);
      regMesh(headGear);
    }

    /* 2. Left & Right Pauldrons (Skip cylinder upperArm/elbow/hand children; transfer only shoulder armor pads/spikes!) */
    var transferPauldrons = function (armJoint, targetSock, sideSign) {
      if (!armJoint || !armJoint.shoulder || !targetSock) return;
      var padGrp = new THREE.Group();
      var kids = armJoint.shoulder.children.slice();
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i];
        /* Skip elbow group & downward upperArm cylinder (position.y < -0.09) */
        if (k === armJoint.elbow) continue;
        if (k.position && k.position.y < -0.08) continue;
        armJoint.shoulder.remove(k);
        padGrp.add(k);
      }
      padGrp.position.set(sideSign * 0.02, 0.02, 0);
      padGrp.scale.set(1.08, 1.08, 1.08);
      targetSock.add(padGrp);
      regMesh(padGrp);
    };
    transferPauldrons(dJ.rightArm, sockets.rightArm, -1);
    transferPauldrons(dJ.leftArm,  sockets.leftArm,   1);

    /* 3. Chest Regalia, Tabard, Collar, Spell-Tome, Vials & Flowing Cape on Spine2/Chest Socket */
    var capeRef = null;
    if (sockets.chest && dJ.torso) {
      var chestRegalia = new THREE.Group();
      var tKids = dJ.torso.children.slice();
      for (var ti = 0; ti < tKids.length; ti++) {
        var tk = tKids[ti];
        /* Skip neck, head, and arm shoulder groups */
        if (tk === dJ.head || (dJ.rightArm && tk === dJ.rightArm.shoulder) || (dJ.leftArm && tk === dJ.leftArm.shoulder)) continue;
        if (tk.isMesh && tk.position && Math.abs(tk.position.y - 0.535) < 0.03) continue; /* skip neck cylinder */
        dJ.torso.remove(tk);
        chestRegalia.add(tk);
      }
      /* donor torso origin was y=1.00..1.50; chest socket is around y=1.28, so shift -0.26m to hug the .GLB ribcage! */
      chestRegalia.position.set(0, -0.27, 0.01);
      chestRegalia.scale.set(1.05, 1.02, 1.12);
      sockets.chest.add(chestRegalia);
      regMesh(chestRegalia);
      capeRef = donor.userData.capeMesh;
    }

    /* 4. Waist Belt, Crusader Tassets & Battle-Robe Split Coat-Tails on Hips Socket */
    if (sockets.hips && dJ.pelvis) {
      var waistRegalia = new THREE.Group();
      var pKids = dJ.pelvis.children.slice();
      for (var pi = 0; pi < pKids.length; pi++) {
        var pk = pKids[pi];
        if (pk === dJ.torso || (dJ.rightLeg && pk === dJ.rightLeg.hip) || (dJ.leftLeg && pk === dJ.leftLeg.hip)) continue;
        dJ.pelvis.remove(pk);
        waistRegalia.add(pk);
      }
      waistRegalia.position.set(0, -0.02, 0.01);
      waistRegalia.scale.set(1.06, 1.0, 1.10);
      sockets.hips.add(waistRegalia);
      regMesh(waistRegalia);
    }

    return { cape: capeRef };
  }

  function buildPhase2GlbHeroRig(THREE, lib, Models, entity, saveStore) {
    var clsId = (entity && entity.classId) || 'ironclad_vanguard';
    var tpl = p2State.templates['HERO_' + clsId] || p2State.templates['CDN_XBOT'];
    if (!tpl || !THREE.SkeletonUtils) {
      return Models.__v100OrigV086BuildHero(THREE, lib, entity, saveStore);
    }

    var isCustomClassGlb = !!p2State.templates['HERO_' + clsId];
    var cfg = DEFAULT_MANIFEST.heroes[clsId] || DEFAULT_MANIFEST.heroes.ironclad_vanguard;
    var genderKey = Models.resolveEntityGender(entity, saveStore);
    var isFemale = (genderKey === 'FEMALE');
    var roleInfo = Models.getRoleIdentity(clsId);
    var isTank = (clsId === 'ironclad_vanguard');
    var isCleric = (clsId === 'sanctum_cleric');

    var rootGrp = new THREE.Group();
    rootGrp.name = 'LFG_V100_GlbHero_' + clsId;

    /* Ground Contact AO Disc */
    var aoGeo = new THREE.PlaneGeometry(isTank ? 1.36 : 1.14, isTank ? 1.36 : 1.14);
    aoGeo.rotateX(-Math.PI / 2);
    var aoDisc = new THREE.Mesh(aoGeo, new THREE.MeshBasicMaterial({
      map: lib.contactAoTex, transparent: true, depthWrite: false, opacity: 0.88
    }));
    aoDisc.position.y = 0.012;
    rootGrp.add(aoDisc);

    /* 1. Clone Independent SkinnedMesh & 65-Bone Skeleton via SkeletonUtils */
    var modelWrap = new THREE.Group();
    var clonedScene = THREE.SkeletonUtils.clone(tpl.scene);
    var hScale = (cfg.height * (isFemale && !isCleric ? 0.96 : 1.0)) / tpl.rawHeight;
    var wScale = hScale * (cfg.width || 1.0) * (isFemale ? 0.94 : 1.0);
    clonedScene.scale.set(wScale, hScale, wScale);
    clonedScene.rotation.y = tpl.faceRotY;
    clonedScene.position.set(-tpl.centerX * wScale, -tpl.minY * hScale, -tpl.centerZ * wScale);
    modelWrap.add(clonedScene);
    rootGrp.add(modelWrap);

    var fadeMaterials = [];

    /* 2. Resurface Generic .GLB Body into Rich 1024px Normal-Mapped Dark-Fantasy Under-Armor / Plate PBR! */
    if (!isCustomClassGlb) {
      var eq = (entity && entity.equippedArmorSnapshot) ||
        (entity && entity.isLocal && saveStore && saveStore.profile && saveStore.profile.equippedArmor && saveStore.profile.equippedArmor[clsId]) ||
        {};
      var chestIt = eq.CHEST || null;
      var isRag = !chestIt || chestIt.isRagtag || chestIt.rarity === 'RAGTAG_WORN';

      var bodyTex = isTank ? (isRag ? lib.gambeson : lib.plate) : (isCleric ? lib.brocade : (clsId === 'arcane_magus' ? lib.brocade : lib.leather));
      var bodyCol = isRag
        ? (isCleric ? 0xe5dfd2 : (isTank ? 0x574e44 : (clsId === 'arcane_magus' ? 0x2e2a45 : 0x3b3630)))
        : (isTank ? 0xd4dce8 : (isCleric ? 0xfcf8ee : (clsId === 'arcane_magus' ? 0x1b2848 : 0x222730)));
      var jointCol = isTank ? 0x64748b : (isCleric ? 0xd4af37 : (clsId === 'arcane_magus' ? 0x991b1b : 0x14532d));

      var surfaceMat = Models.makePbrMat(THREE, bodyTex, {
        color: bodyCol,
        metalness: isTank && !isRag ? 0.88 : 0.22,
        roughness: isTank && !isRag ? 0.22 : 0.54,
        envMapIntensity: 1.55,
        combatRoleHex: roleInfo.rimHex
      });
      var jointMat = Models.makePbrMat(THREE, isTank ? lib.mail : lib.leather, {
        color: jointCol,
        metalness: isTank ? 0.78 : 0.42,
        roughness: 0.36,
        combatRoleHex: roleInfo.rimHex
      });

      clonedScene.traverse(function (n) {
        if (n.isMesh || n.isSkinnedMesh) {
          var isJoint = n.name && /joint/i.test(n.name);
          var instMat = (isJoint ? jointMat : surfaceMat).clone();
          if (n.isSkinnedMesh) instMat.skinning = true;
          n.material = instMat;
          n.castShadow = true;
          n.receiveShadow = true;
          n.frustumCulled = false;
          fadeMaterials.push(instMat);
        }
      });
    } else {
      clonedScene.traverse(function (n) {
        if (n.isMesh || n.isSkinnedMesh) {
          n.castShadow = true;
          n.receiveShadow = true;
          n.frustumCulled = false;
          if (n.material && fadeMaterials.indexOf(n.material) === -1) fadeMaterials.push(n.material);
        }
      });
    }

    /* 3. Map Live Humanoid Bones & Build Metric Socket Adapters */
    var boneMap = mapHumanoidBones(clonedScene);
    var sockets = {
      hips:      createMetricBoneSocket(THREE, rootGrp, boneMap.hips),
      chest:     createMetricBoneSocket(THREE, rootGrp, boneMap.chest),
      head:      createMetricBoneSocket(THREE, rootGrp, boneMap.head),
      rightArm:  createMetricBoneSocket(THREE, rootGrp, boneMap.rightArm),
      leftArm:   createMetricBoneSocket(THREE, rootGrp, boneMap.leftArm),
      rightHand: createMetricBoneSocket(THREE, rootGrp, boneMap.rightHand),
      leftHand:  createMetricBoneSocket(THREE, rootGrp, boneMap.leftHand)
    };
    var parentQuats = captureParentRootQuats(THREE, rootGrp, boneMap);

    /* 4. Attach Class-Defining Dark-Fantasy 3D Armor Regalia & Ornate Bone-Socketed Weapons */
    var regaliaOut = isCustomClassGlb
      ? { cape: null }
      : attachDarkFantasyClassRegaliaToSockets(THREE, lib, Models, clsId, entity, saveStore, sockets, fadeMaterials);

    var wpns = Models.buildSculptedWeapons(THREE, lib, entity.weaponId, entity.weaponRarity || 'RAGTAG_WORN', entity.weaponItem, clsId);
    if (sockets.rightHand) sockets.rightHand.add(wpns.right);
    else rootGrp.add(wpns.right);
    if (sockets.leftHand) sockets.leftHand.add(wpns.left);
    else rootGrp.add(wpns.left);

    [wpns.right, wpns.left].forEach(function (wg) {
      wg.traverse(function (n) {
        if (n.isMesh && n.material && fadeMaterials.indexOf(n.material) === -1) {
          n.castShadow = true;
          fadeMaterials.push(n.material);
        }
      });
    });

    /* 5. Initialize THREE.AnimationMixer with Motion-Captured Idle / Walk / Run Clips */
    var mixer = new THREE.AnimationMixer(clonedScene);
    var actions = mapClipsToActions(THREE, mixer, tpl.animations);

    /* 6. Combat Overlays, Hit Capsule, Mount Rig & Spatial Orbs */
    var aegisGrp = new THREE.Group();
    aegisGrp.position.set(0.03, 1.24, 0.06);
    aegisGrp.visible = false;
    var shellArc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.52, 0.48, 0.88, 18, 1, true, -0.58, 1.16),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.30, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    aegisGrp.add(shellArc);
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
      if (mountId) {
        mountRig = buildSculptedGlbHorseRig(THREE, lib, Models, mountId) || Models.buildOverlandMountRig(THREE, lib, mountId);
        rootGrp.add(mountRig);
      }
    }

    var spatialOrbsGrp = new THREE.Group();
    spatialOrbsGrp.position.y = 1.32;
    spatialOrbsGrp.visible = false;
    for (var oi = 0; oi < 3; oi++) {
      var oa = (oi / 3) * Math.PI * 2;
      var orbM = new THREE.Mesh(new THREE.OctahedronGeometry(0.082), new THREE.MeshBasicMaterial({ color: isCleric ? 0xfef08a : 0x38bdf8 }));
      orbM.position.set(Math.cos(oa) * 0.66, (oi - 1) * 0.08, Math.sin(oa) * 0.66);
      spatialOrbsGrp.add(orbM);
    }
    rootGrp.add(spatialOrbsGrp);

    rootGrp.userData = {
      __v085SculptedReady: true,
      __v100Phase2GlbRig: true,
      eqSig: Models.computeEquipmentSignature(entity, saveStore),
      isLocalHero: !!(entity && entity.isLocal),
      entityId: entity ? entity.id : '',
      classId: clsId,
      gender: genderKey,
      roleIdentity: roleInfo,
      modelWrap: modelWrap,
      mixer: mixer,
      actions: actions,
      boneMap: boneMap,
      parentQuats: parentQuats,
      sockets: sockets,
      mountRig: mountRig,
      spatialOrbsGrp: spatialOrbsGrp,
      weaponTipAnchor: wpns.tipAnchor,
      capeMesh: regaliaOut.cape,
      blockShield: aegisGrp,
      setHalo: setHalo,
      castChargeRing: castChargeRing,
      aoDisc: aoDisc,
      moteOrbit: wpns.moteOrbit,
      fadeMaterials: fadeMaterials,
      appliedOpacity: 1.0,
      appliedRimMix: 0.0,
      phaseOffset: Math.random() * 6.28
    };
    return rootGrp;
  }

  function animatePhase2GlbHero(THREE, mesh, hero, clockTime, dt) {
    var ud = mesh && mesh.userData;
    if (!ud || !ud.__v100Phase2GlbRig || !ud.mixer) return false;

    var stepDt = Math.min(0.06, Math.max(0.001, Number(dt) || 0.016));
    var vx = hero.vx !== undefined ? hero.vx : 0;
    var vz = hero.vz !== undefined ? hero.vz : 0;
    var spd = Math.hypot(vx, vz);

    var pg = typeof document !== 'undefined' ? document.getElementById('pregame-start-screen') : null;
    var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');
    var mounted = !!(ud.mountRig && !pgOpen && hero.activeMountId);

    if (ud.mountRig) {
      ud.mountRig.visible = mounted;
      if (mounted && ud.mountRig.userData && ud.mountRig.userData.isPhase2GlbHorse && ud.mountRig.userData.mixer) {
        var hAct = ud.mountRig.userData.gallopAction;
        if (hAct) {
          hAct.setEffectiveTimeScale(spd > 0.35 ? Math.min(1.65, 0.45 + spd * 0.14) : 0.06);
        }
        ud.mountRig.userData.mixer.update(stepDt);
      }
    }

    /* 1. Blend Motion-Captured Idle <-> Walk <-> Run Clips on the 65-Bone Skeleton */
    var acts = ud.actions;
    var wIdle = 1.0, wWalk = 0.0, wRun = 0.0;
    if (!mounted && !pgOpen && spd > 0.12) {
      if (spd < 3.4) {
        wWalk = Math.min(1.0, spd / 2.2);
        wIdle = 1.0 - wWalk;
      } else {
        wRun = Math.min(1.0, (spd - 2.8) / 2.4);
        wWalk = 1.0 - wRun;
        wIdle = 0.0;
      }
    }
    if (acts.idle) acts.idle.setEffectiveWeight(wIdle);
    if (acts.walk && acts.walk !== acts.idle) {
      acts.walk.setEffectiveWeight(wWalk);
      acts.walk.setEffectiveTimeScale(Math.max(0.65, Math.min(1.45, spd / 2.4)));
    }
    if (acts.run && acts.run !== acts.walk && acts.run !== acts.idle) {
      acts.run.setEffectiveWeight(wRun);
      acts.run.setEffectiveTimeScale(Math.max(0.75, Math.min(1.38, spd / 5.4)));
    }

    ud.mixer.update(stepDt);

    /* 2. Post-Mixer Mounted Rider Posture & Upper-Body Action-Combat Bone IK */
    var B = ud.boneMap;
    var PQ = ud.parentQuats;
    if (mounted) {
      ud.modelWrap.position.y = (ud.mountRig.userData && ud.mountRig.userData.saddleLiftY) || 0.56;
      applyRootSpaceBoneDelta(THREE, B.rightUpLeg, PQ.rightUpLeg, -0.58, -0.32, -0.28);
      applyRootSpaceBoneDelta(THREE, B.leftUpLeg,  PQ.leftUpLeg,  -0.58,  0.32,  0.28);
      applyRootSpaceBoneDelta(THREE, B.rightLeg,   PQ.rightLeg,    0.72,  0,     0);
      applyRootSpaceBoneDelta(THREE, B.leftLeg,    PQ.leftLeg,     0.72,  0,     0);
    } else {
      ud.modelWrap.position.y = 0;
    }

    var act = hero.actionState || {};
    var ws = hero._weaveState || {};
    var wId = hero.weaponId || 'bare_fists';
    var isStaff = (wId === 'healing_staff' || wId === 'healing_rod' || wId === 'fire_staff' || wId === 'lightning_staff' || wId === 'defense_iron_rod');

    if (ud.blockShield) ud.blockShield.visible = !!hero.isBlocking;
    if (ud.moteOrbit) ud.moteOrbit.rotation.y = clockTime * 2.4;

    if (ud.castChargeRing) {
      if (act.mode === 'CAST_WINDUP' && act.total > 0) {
        ud.castChargeRing.visible = true;
        var cProg = 1.0 - (act.timer / act.total);
        var cSc = 0.65 + cProg * 0.85;
        ud.castChargeRing.scale.set(cSc, cSc, 1);
      } else {
        ud.castChargeRing.visible = false;
      }
    }

    if (hero.isBlocking) {
      /* Upright Front-Chest Paladin Shield Block */
      applyRootSpaceBoneDelta(THREE, B.chest,       PQ.chest,       0.08,  0.24, 0);
      applyRootSpaceBoneDelta(THREE, B.leftArm,     PQ.leftArm,    -0.88, -0.52, 0.22);
      applyRootSpaceBoneDelta(THREE, B.leftForeArm, PQ.leftForeArm,-0.58,  0,    0);
      applyRootSpaceBoneDelta(THREE, B.rightArm,    PQ.rightArm,    0.22,  0.18, -0.14);
      if (ud.sockets && ud.sockets.leftHand) {
        ud.sockets.leftHand.rotation.set(-0.25, -0.45, 0);
      }
    } else {
      if (ud.sockets && ud.sockets.leftHand) {
        ud.sockets.leftHand.rotation.set(0, 0, 0);
      }
      if (act.mode === 'CAST_WINDUP' && act.total > 0) {
        var wp = Math.min(1.0, Math.max(0.0, 1.0 - (act.timer / act.total)));
        applyRootSpaceBoneDelta(THREE, B.chest,    PQ.chest,   -0.16 * wp, 0.18 * wp, 0);
        applyRootSpaceBoneDelta(THREE, B.rightArm, PQ.rightArm,-1.25 * wp, 0.15 * wp, -0.18);
        applyRootSpaceBoneDelta(THREE, B.leftArm,  PQ.leftArm, -0.95 * wp,-0.15 * wp,  0.18);
      } else if (act.mode === 'SKILL_RELEASE' || ws.skillCastAnimTimer > 0) {
        var rem = act.mode === 'SKILL_RELEASE' ? (act.timer / Math.max(0.08, act.total)) : (ws.skillCastAnimTimer / 0.32);
        var snap = Math.sin(Math.max(0, Math.min(1, 1.0 - rem)) * Math.PI);
        applyRootSpaceBoneDelta(THREE, B.chest,    PQ.chest,    0.18 * snap, -0.36 * snap, 0);
        applyRootSpaceBoneDelta(THREE, B.rightArm, PQ.rightArm,-1.22 * snap,  0.24 * snap, -0.12);
      } else if ((act.mode === 'LIGHT_ATTACK_RECOVERY' || act.mode === 'COMBO_1' || act.mode === 'COMBO_2' || act.mode === 'COMBO_3_HEAVY' || act.mode === 'FIST_LEFT' || act.mode === 'FIST_RIGHT') && act.timer > 0) {
        var ap = 1.0 - (act.timer / Math.max(0.10, act.total || 0.52));
        var sw = Math.sin(Math.min(1.0, ap * 1.35) * Math.PI);
        var step = act.comboStep || (act.mode === 'COMBO_2' || act.mode === 'FIST_LEFT' ? 2 : 1);
        var dir = (step === 2) ? 1 : -1;
        applyRootSpaceBoneDelta(THREE, B.chest,    PQ.chest,    0.16 * sw, dir * 0.42 * sw, 0);
        if (act.mode === 'FIST_LEFT') {
          applyRootSpaceBoneDelta(THREE, B.leftArm, PQ.leftArm, -1.18 * sw, -0.22 * sw, 0.14);
        } else {
          applyRootSpaceBoneDelta(THREE, B.rightArm, PQ.rightArm, -1.24 * sw, dir * 0.38 * sw, -0.14);
        }
      } else if (wId !== 'bare_fists') {
        /* Heroic Armed Carry Posture so staves/swords don't clip the ground during walk/run */
        applyRootSpaceBoneDelta(THREE, B.rightArm,    PQ.rightArm,    isStaff ? -0.38 : -0.22, 0, -0.08);
        applyRootSpaceBoneDelta(THREE, B.rightForeArm,PQ.rightForeArm,isStaff ? -0.44 : -0.28, 0,  0);
        if (wId === 'sword_shield' || wId === 'dual_blades') {
          applyRootSpaceBoneDelta(THREE, B.leftArm,     PQ.leftArm,    -0.24, -0.12, 0.08);
          applyRootSpaceBoneDelta(THREE, B.leftForeArm, PQ.leftForeArm,-0.36,  0,    0);
        }
      }
    }

    if (ud.capeMesh) {
      ud.capeMesh.rotation.x = 0.16 + Math.min(0.42, spd * 0.065) + Math.sin(clockTime * 2.4) * 0.03;
    }
    return true;
  }

  /* Upgrade Humanoid Monsters & Bosses onto the 65-Bone Motion-Captured .GLB Skeleton too! */
  function buildPhase2GlbMonsterRig(THREE, lib, Models, enemy, origBuildMonster) {
    var shape = (enemy && enemy.shape) || 'KNIGHT';
    if (shape === 'BEAST') {
      return origBuildMonster.call(Models, THREE, lib, enemy);
    }
    var tpl = p2State.templates['MONSTER_CUSTOM'] || p2State.templates['CDN_XBOT'];
    if (!tpl || !THREE.SkeletonUtils) {
      return origBuildMonster.call(Models, THREE, lib, enemy);
    }

    /* Build donor monster rig to harvest its custom gothic weapons, horns, bell-flails, wings, Fury Reticle & hit capsule */
    var donor = origBuildMonster.call(Models, THREE, lib, enemy);
    var s = enemy.scale || 1.0;

    var cloned = THREE.SkeletonUtils.clone(tpl.scene);
    var targetH = 1.88 * s;
    var hSc = targetH / tpl.rawHeight;
    var wSc = hSc * ((shape === 'OGRE_BELL' || shape === 'EXECUTIONER') ? 1.24 : 1.04);
    cloned.scale.set(wSc, hSc, wSc);
    cloned.rotation.y = tpl.faceRotY;
    cloned.position.set(-tpl.centerX * wSc, -tpl.minY * hSc, -tpl.centerZ * wSc);

    var monCol = new THREE.Color(enemy.color || '#7f1d1d');
    var monMat = Models.makePbrMat(THREE, (shape === 'CULTIST' || shape === 'MATRIARCH') ? lib.brocade : lib.plate, {
      color: monCol,
      metalness: enemy.isBoss ? 0.84 : 0.68,
      roughness: 0.28,
      envMapIntensity: 1.5,
      rimHex: 0xff2438,
      rimStrength: 0.34
    });
    var boneArmorMat = Models.makePbrMat(THREE, lib.monsterHide, {
      color: 0x262228, metalness: 0.55, roughness: 0.42
    });

    cloned.traverse(function (n) {
      if (n.isMesh || n.isSkinnedMesh) {
        var m = (/joint/i.test(n.name || '') ? boneArmorMat : monMat).clone();
        if (n.isSkinnedMesh) m.skinning = true;
        n.material = m;
        n.castShadow = true;
        n.receiveShadow = true;
        n.frustumCulled = false;
      }
    });

    /* Hide the old rigid donor limbs/torso meshes while keeping Fury Reticle, Stagger Ring, Hit Capsule, and transferring Head/Weapon props onto live .GLB bones! */
    var boneMap = mapHumanoidBones(cloned);
    var dLimbs = (donor.userData && donor.userData.limbs) || {};

    if (dLimbs.torso) dLimbs.torso.visible = false;
    if (dLimbs.legR)  dLimbs.legR.visible = false;
    if (dLimbs.legL)  dLimbs.legL.visible = false;

    donor.add(cloned);

    var sockHead  = createMetricBoneSocket(THREE, donor, boneMap.head);
    var sockChest = createMetricBoneSocket(THREE, donor, boneMap.chest);
    var sockHandR = createMetricBoneSocket(THREE, donor, boneMap.rightHand);
    var sockHandL = createMetricBoneSocket(THREE, donor, boneMap.leftHand);

    /* Transfer Boss/Monster Head Helms, Mitres, Hoods, Eye Flares & Wings/Weapons onto the Motion-Captured .GLB Sockets! */
    if (sockHead && dLimbs.head) {
      var mHeadGrp = new THREE.Group();
      while (dLimbs.head.children.length > 0) {
        var hc = dLimbs.head.children[0];
        dLimbs.head.remove(hc);
        mHeadGrp.add(hc);
      }
      mHeadGrp.position.set(0, -0.02 * s, 0.02 * s);
      sockHead.add(mHeadGrp);
    }
    if (sockChest) {
      ['wingR', 'wingL'].forEach(function (wk) {
        if (dLimbs[wk]) {
          if (dLimbs[wk].parent) dLimbs[wk].parent.remove(dLimbs[wk]);
          dLimbs[wk].position.y -= 0.36 * s;
          sockChest.add(dLimbs[wk]);
        }
      });
    }
    var harvestArmSocket = function (armShoulder, targetHandSock) {
      if (!armShoulder || !targetHandSock) return;
      armShoulder.traverse(function (ch) {
        if (ch.isGroup && Math.abs(ch.position.y + 0.34 * s) < 0.05 * s && ch.children.length > 0) {
          var wWrap = new THREE.Group();
          while (ch.children.length > 0) {
            var wc = ch.children[0];
            ch.remove(wc);
            wWrap.add(wc);
          }
          targetHandSock.add(wWrap);
        }
      });
    };
    harvestArmSocket(dLimbs.armR, sockHandR);
    harvestArmSocket(dLimbs.armL, sockHandL);

    var mixer = new THREE.AnimationMixer(cloned);
    var actions = mapClipsToActions(THREE, mixer, tpl.animations);
    var parentQuats = captureParentRootQuats(THREE, donor, boneMap);

    donor.userData.__v100GlbMonster = true;
    donor.userData.glbCloned = cloned;
    donor.userData.mixer = mixer;
    donor.userData.actions = actions;
    donor.userData.boneMap = boneMap;
    donor.userData.parentQuats = parentQuats;
    return donor;
  }

  /* ==========================================================================
   * 4. TRI-LAYER GLSL MICRO-DETAIL TERRAIN SPLAT SHADER & 3D WIND GRASS
   * ========================================================================== */
  function ensureTerrainDetailTextures(THREE) {
    if (p2State.detailTextures) return p2State.detailTextures;
    var mkDetail = function (drawFn) {
      var S = 256;
      var cv = document.createElement('canvas');
      cv.width = S; cv.height = S;
      var g = cv.getContext('2d');
      drawFn(g, S);
      var tx = new THREE.CanvasTexture(cv);
      tx.wrapS = THREE.RepeatWrapping;
      tx.wrapT = THREE.RepeatWrapping;
      tx.generateMipmaps = true;
      tx.minFilter = THREE.LinearMipmapLinearFilter;
      tx.magFilter = THREE.LinearFilter;
      tx.anisotropy = 4;
      tx.userData = { lfgShared: true };
      return tx;
    };

    /* 1. Chiseled Medieval Cobblestone & Flagstone Micro-Detail */
    var cobble = mkDetail(function (g, S) {
      g.fillStyle = '#808080';
      g.fillRect(0, 0, S, S);
      var rows = 8, cols = 8;
      var cw = S / cols, ch = S / rows;
      for (var r = 0; r < rows; r++) {
        var xOff = (r % 2) * (cw * 0.5);
        for (var c = -1; c <= cols; c++) {
          var x = c * cw + xOff;
          var y = r * ch;
          var shade = 122 + ((r * 17 + c * 31) % 34);
          g.fillStyle = 'rgb(' + shade + ',' + (shade - 2) + ',' + (shade - 5) + ')';
          g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
          g.strokeStyle = '#3c3a36';
          g.lineWidth = 2.2;
          g.strokeRect(x + 1.5, y + 1.5, cw - 3, ch - 3);
          g.fillStyle = 'rgba(255,255,255,0.16)';
          g.fillRect(x + 3, y + 3, cw - 7, 2);
        }
      }
    });

    /* 2. Lush Multi-Blade Meadow Turf, Clover & Soil Grain */
    var grass = mkDetail(function (g, S) {
      g.fillStyle = '#7c8276';
      g.fillRect(0, 0, S, S);
      for (var i = 0; i < 1100; i++) {
        var px = (i * 73) % S;
        var py = (i * 139) % S;
        var br = (i % 3 === 0) ? 156 : ((i % 3 === 1) ? 112 : 134);
        g.strokeStyle = 'rgb(' + (br - 8) + ',' + (br + 10) + ',' + (br - 14) + ')';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + ((i % 5) - 2) * 2.2, py - 5 - (i % 4));
        g.stroke();
      }
    });

    /* 3. Fractured Granite & Sedimentary Cliff Rock Strata */
    var rock = mkDetail(function (g, S) {
      g.fillStyle = '#7e7e80';
      g.fillRect(0, 0, S, S);
      for (var y = 0; y < S; y += 6) {
        var v = 112 + ((y * 19) % 44);
        g.fillStyle = 'rgb(' + v + ',' + v + ',' + (v + 3) + ')';
        g.fillRect(0, y, S, 4);
      }
      g.strokeStyle = 'rgba(30, 28, 34, 0.55)';
      g.lineWidth = 2.0;
      for (var k = 0; k < 42; k++) {
        var sx = (k * 61) % S, sy = (k * 97) % S;
        g.beginPath();
        g.moveTo(sx, sy);
        g.lineTo((sx + 38) % S, sy + 14);
        g.stroke();
      }
    });

    p2State.detailTextures = { cobble: cobble, grass: grass, rock: rock };
    return p2State.detailTextures;
  }

  function enhanceOpenWorldTerrainAndGrass(THREE, worldGroup, regionId) {
    if (!THREE || !worldGroup) return;
    var terrain = worldGroup.getObjectByName('LFG_V090_OpenWorldTerrain');
    var det = ensureTerrainDetailTextures(THREE);

    /* 1. Inject Tri-Layer High-Frequency GLSL Micro-Detail Splat Shader onto Terrain */
    if (terrain && terrain.material && !terrain.material.__v100TriSplatApplied) {
      terrain.material.__v100TriSplatApplied = true;
      terrain.material.onBeforeCompile = function (shader) {
        shader.uniforms.uDetCobble = { value: det.cobble };
        shader.uniforms.uDetGrass  = { value: det.grass };
        shader.uniforms.uDetRock   = { value: det.rock };

        shader.vertexShader = 'varying vec3 vLfgWPos;\nvarying vec3 vLfgWNorm;\n' + shader.vertexShader.replace(
          '#include <worldpos_vertex>',
          '#include <worldpos_vertex>\n  vLfgWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;\n  vLfgWNorm = normalize(mat3(modelMatrix) * objectNormal);'
        );

        shader.fragmentShader =
          'uniform sampler2D uDetCobble;\nuniform sampler2D uDetGrass;\nuniform sampler2D uDetRock;\n' +
          'varying vec3 vLfgWPos;\nvarying vec3 vLfgWNorm;\n' +
          shader.fragmentShader.replace(
            '#include <map_fragment>',
            [
              '#include <map_fragment>',
              'float lfgRad = length(vLfgWPos.xz);',
              'float lfgCityW = 1.0 - smoothstep(19.5, 24.5, lfgRad);',
              'float lfgRoadBand = min(abs(vLfgWPos.x), abs(vLfgWPos.z));',
              'float lfgRoadW = (1.0 - smoothstep(2.2, 4.6, lfgRoadBand)) * (1.0 - lfgCityW);',
              'float lfgSlopeW = smoothstep(0.16, 0.44, 1.0 - clamp(vLfgWNorm.y, 0.0, 1.0));',
              'vec3 dCob = texture2D(uDetCobble, vLfgWPos.xz * 0.28).rgb;',
              'vec3 dGrs = texture2D(uDetGrass,  vLfgWPos.xz * 0.22).rgb;',
              'vec3 dRck = texture2D(uDetRock,   vLfgWPos.xz * 0.14 + vec2(0.0, vLfgWPos.y * 0.25)).rgb;',
              'vec3 dMix = mix(dGrs, dCob, clamp(lfgCityW + lfgRoadW * 0.78, 0.0, 1.0));',
              'dMix = mix(dMix, dRck, lfgSlopeW);',
              'diffuseColor.rgb *= clamp(dMix * 1.92, 0.62, 1.38);'
            ].join('\n')
          );
      };
      terrain.material.needsUpdate = true;
    }

    /* 2. Scatter 1,350 GPU-Instanced Wind-Swaying 3D Meadow Grass Clusters (1 Draw Call!) */
    var OW = root.LFGOpenWorld;
    if (!OW || worldGroup.getObjectByName('LFG_V100_WindGrassInstanced')) return;
    var spec = (OW.REGION_SPECS && OW.REGION_SPECS[regionId]) || OW.REGION_SPECS.REG_01_ASHENHOLD_BASIN;

    /* Build a 3-blade crossed 3D grass tuft geometry */
    var tuftGeo = new THREE.BufferGeometry();
    var verts = [];
    var norms = [];
    var cols = [];
    for (var b = 0; b < 3; b++) {
      var ang = (b / 3) * Math.PI + 0.2;
      var ca = Math.cos(ang) * 0.14, sa = Math.sin(ang) * 0.14;
      var leanX = Math.cos(ang + 1.1) * 0.12, leanZ = Math.sin(ang + 1.1) * 0.12;
      var h = 0.52 + (b % 2) * 0.14;
      /* Base left, Base right, Tip */
      verts.push(-ca, 0.0, -sa,  ca, 0.0, sa,  leanX, h, leanZ);
      norms.push(0, 0.85, 0.5,   0, 0.85, 0.5,  0, 1.0, 0);
      cols.push(0.55, 0.58, 0.50, 0.55, 0.58, 0.50, 1.08, 1.12, 0.96);
    }
    tuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    tuftGeo.setAttribute('normal',   new THREE.Float32BufferAttribute(norms, 3));
    tuftGeo.setAttribute('color',    new THREE.Float32BufferAttribute(cols, 3));

    var grassHex = (regionId === 'REG_02_QADIRAN_GLASS_WASTES') ? 0xc29b57
      : (regionId === 'REG_05_FJORD_SUN_PASS' ? 0x9fb6ad
      : (regionId === 'REG_04_REED_FEN_LOWLANDS' ? 0x3b7a4a : 0x568c3e));

    var grassMat = new THREE.MeshStandardMaterial({
      color: grassHex,
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    grassMat.onBeforeCompile = function (sh) {
      sh.uniforms.uWindTime = p2State.windUniform;
      sh.vertexShader = 'uniform float uWindTime;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        [
          '#include <begin_vertex>',
          '#ifdef USE_INSTANCING',
          '  vec3 iPos = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);',
          '#else',
          '  vec3 iPos = vec3(0.0);',
          '#endif',
          'float sway = sin(uWindTime * 2.35 + iPos.x * 0.32 + iPos.z * 0.27) * (position.y * position.y) * 0.28;',
          'transformed.x += sway;',
          'transformed.z += sway * 0.65;'
        ].join('\n')
      );
    };

    var spots = [];
    var seed = spec.seed || 101;
    for (var i = 0; i < 2400 && spots.length < 1350; i++) {
      var h1 = Math.sin(i * 12.9898 + seed) * 43758.5453;
      var h2 = Math.sin(i * 78.2330 + seed * 1.7) * 29431.1234;
      var u1 = h1 - Math.floor(h1);
      var u2 = h2 - Math.floor(h2);
      var r = 25.0 + Math.sqrt(u1) * 76.0;
      var th = u2 * Math.PI * 2;
      var gx = Math.cos(th) * r;
      var gz = Math.sin(th) * r;
      if (OW.getRoadDistance(spec, gx, gz) < 4.6) continue;
      var gy = OW.getTerrainHeight(regionId, gx, gz);
      if (gy < spec.waterLevel + 0.42 || gy > 7.5) continue;
      spots.push({ x: gx, y: gy - 0.03, z: gz, rot: (u1 * 19.0) % 6.28, sc: 0.78 + (u2 * 0.65) });
    }

    if (spots.length > 0) {
      var instGrass = new THREE.InstancedMesh(tuftGeo, grassMat, spots.length);
      instGrass.name = 'LFG_V100_WindGrassInstanced';
      instGrass.receiveShadow = true;
      var dummy = new THREE.Object3D();
      for (var si = 0; si < spots.length; si++) {
        var sp = spots[si];
        dummy.position.set(sp.x, sp.y, sp.z);
        dummy.rotation.set(0, sp.rot, 0);
        dummy.scale.set(sp.sc, sp.sc, sp.sc);
        dummy.updateMatrix();
        instGrass.setMatrixAt(si, dummy.matrix);
      }
      worldGroup.add(instGrass);
      p2State.grassMesh = instGrass;
      p2State.grassRegionBuilt = regionId;
    }
  }

  /* ==========================================================================
   * 5. PLAYER-TRACKING SOFT SHADOW FRUSTUM & UNREALBLOOMPASS POST-PROCESSING
   * ========================================================================== */
  function updatePlayerTrackingSunShadows(THREE, renderer, scene) {
    if (!THREE || !renderer || !scene) return;
    if (!p2State.shadowConfigured) {
      p2State.shadowConfigured = true;
      renderer.shadowMap.enabled = true;
      if (THREE.PCFSoftShadowMap) renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    var sun = null;
    for (var i = 0; i < scene.children.length; i++) {
      if (scene.children[i] && scene.children[i].isDirectionalLight) {
        sun = scene.children[i];
        break;
      }
    }
    if (!sun) return;

    if (!sun.castShadow) {
      sun.castShadow = true;
      var isMobile = (typeof window !== 'undefined' && window.innerWidth < 920);
      var mapSz = isMobile ? 1024 : 2048;
      sun.shadow.mapSize.width = mapSz;
      sun.shadow.mapSize.height = mapSz;
      sun.shadow.camera.near = 1.0;
      sun.shadow.camera.far = 120.0;
      sun.shadow.camera.left = -28.0;
      sun.shadow.camera.right = 28.0;
      sun.shadow.camera.top = 28.0;
      sun.shadow.camera.bottom = -28.0;
      sun.shadow.bias = -0.0005;
      sun.shadow.camera.updateProjectionMatrix();
      if (sun.target && !sun.target.parent) scene.add(sun.target);
    }

    var w = p2State.world;
    var lh = (w && w.getLocalHero) ? w.getLocalHero() : null;
    if (lh && sun.target) {
      /* Snap shadow center to 0.5m increments so shadow edges never shimmer while walking! */
      var sx = Math.round((lh.x || 0) * 2.0) * 0.5;
      var sz = Math.round((lh.z || 0) * 2.0) * 0.5;
      var OW = root.LFGOpenWorld;
      var sy = (OW && w.zone === 'CAMP' && OW.getWalkableSurfaceHeight)
        ? OW.getWalkableSurfaceHeight(w.currentRegionId || 'REG_01_ASHENHOLD_BASIN', sx, sz)
        : 0;
      sun.target.position.set(sx, sy, sz);
      sun.position.set(sx + 28.0, sy + 42.0, sz - 26.0);
      sun.target.updateMatrixWorld();
    }
  }

  function ensureBloomComposerHooked(THREE, renderer, scene, camera) {
    if (!THREE || !renderer || !scene || !camera) return;
    p2State.mainScene = scene;
    p2State.mainCamera = camera;

    if (!renderer.__v100BloomWrapped && THREE.EffectComposer && THREE.RenderPass && THREE.UnrealBloomPass) {
      renderer.__v100BloomWrapped = true;
      var origRender = renderer.render.bind(renderer);

      renderer.render = function (sc, cam) {
        if (
          p2State.bloomEnabled &&
          !p2State.inComposer &&
          sc === p2State.mainScene &&
          cam === p2State.mainCamera &&
          renderer.getRenderTarget() === null
        ) {
          p2State.inComposer = true;
          try {
            var sz = new THREE.Vector2();
            renderer.getSize(sz);
            var rw = Math.max(2, Math.floor(sz.x));
            var rh = Math.max(2, Math.floor(sz.y));

            if (!p2State.composer) {
              p2State.composer = new THREE.EffectComposer(renderer);
              p2State.renderPass = new THREE.RenderPass(sc, cam);
              /* High threshold (0.86) + subtle strength (0.28) = glowing spells/crystals/portals without daytime glare! */
              p2State.bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(rw, rh), 0.28, 0.42, 0.86);
              p2State.composer.addPass(p2State.renderPass);
              p2State.composer.addPass(p2State.bloomPass);
              p2State.composerW = rw;
              p2State.composerH = rh;
            } else {
              p2State.renderPass.scene = sc;
              p2State.renderPass.camera = cam;
              if (rw !== p2State.composerW || rh !== p2State.composerH) {
                p2State.composerW = rw;
                p2State.composerH = rh;
                p2State.composer.setSize(rw, rh);
              }
            }
            p2State.composer.render();
            return;
          } catch (_) {
            p2State.bloomEnabled = false;
          } finally {
            p2State.inComposer = false;
          }
        }
        return origRender(sc, cam);
      };
    }
  }

  /* ==========================================================================
   * 6. INSTALL PHASE 2 HOOKS ON LFGModels, LFGWorld & QUICK MENU
   * ========================================================================== */
  function installPhase2NextGen() {
    var T = root.THREE;
    var Models = root.LFGModels;
    var WorldMod = root.LFGWorld;
    var Eng = root.LFGEngine;

    if (T) preloadAllPhase2Glbs(T);

    if (Eng && Eng.CombatWorld && Eng.CombatWorld.prototype && !Eng.CombatWorld.prototype.__v100P2Hooked) {
      var CWP = Eng.CombatWorld.prototype;
      CWP.__v100P2Hooked = true;
      var prevStep = CWP.step || CWP.stepTick;
      var wrapped = function (dt) {
        p2State.world = this;
        if (this.saveStore) p2State.saveStore = this.saveStore;
        return prevStep.apply(this, arguments);
      };
      if (CWP.step) CWP.step = wrapped;
      else CWP.stepTick = wrapped;
    }

    if (Models && !Models.__v100Phase2Patched) {
      Models.__v100Phase2Patched = true;
      Models.version = '1.0.0-P2';
      Models.modelsVersion = '1.0.0-P2';

      Models.__v100OrigV086BuildHero = Models.buildHeroRig;
      var origSig = Models.computeEquipmentSignature;
      var origAnimHero = Models.animateHero;
      var origBuildMount = Models.buildOverlandMountRig;
      var origBuildMonster = Models.buildMonsterRig;
      var origAnimMonster = Models.animateMonster;

      /* Include glbEpoch so active heroes hot-swap automatically the instant .GLB resolves! */
      Models.computeEquipmentSignature = function (entity, saveStore) {
        return origSig.call(this, entity, saveStore) + '|P2GLB:' + p2State.glbEpoch;
      };

      Models.buildOverlandMountRig = function (THREE_arg, lib, mountId) {
        var glbHorse = buildSculptedGlbHorseRig(THREE_arg || T, lib, Models, mountId);
        if (glbHorse) return glbHorse;
        return origBuildMount.apply(this, arguments);
      };

      Models.buildHeroRig = function (THREE_arg, lib, entity, saveStore) {
        return buildPhase2GlbHeroRig(THREE_arg || T, lib, Models, entity, saveStore);
      };

      Models.animateHero = function (mesh, hero, clockTime, dt) {
        if (mesh && mesh.userData && mesh.userData.__v100Phase2GlbRig) {
          animatePhase2GlbHero(T, mesh, hero, clockTime, dt);
          return;
        }
        return origAnimHero.apply(this, arguments);
      };

      Models.buildMonsterRig = function (THREE_arg, lib, enemy) {
        return buildPhase2GlbMonsterRig(THREE_arg || T, lib, Models, enemy, origBuildMonster);
      };

      Models.animateMonster = function (mesh, enemy, activeTelegraphs, clockTime, dt, camera) {
        if (mesh && mesh.userData && mesh.userData.__v100GlbMonster && mesh.userData.mixer) {
          var ud = mesh.userData;
          var stepDt = Math.min(0.06, Math.max(0.001, Number(dt) || 0.016));
          var spd = (enemy.vx !== undefined && enemy.vz !== undefined) ? Math.hypot(enemy.vx, enemy.vz) : 0.0;
          var isToppled = !!(enemy.statuses && enemy.statuses.BOSS_TOPPLED);
          var acts = ud.actions;
          if (isToppled) {
            ud.glbCloned.position.y = -0.35 * (ud.baseScale || 1.0);
            ud.glbCloned.rotation.x = 0.48;
          } else {
            ud.glbCloned.position.y = 0;
            ud.glbCloned.rotation.x = 0;
            var wWalk = spd > 0.12 ? Math.min(1.0, spd / 2.6) : 0.0;
            if (acts.idle) acts.idle.setEffectiveWeight(1.0 - wWalk);
            if (acts.walk && acts.walk !== acts.idle) {
              acts.walk.setEffectiveWeight(wWalk);
              acts.walk.setEffectiveTimeScale(Math.max(0.65, spd / 2.4));
            }
          }
          ud.mixer.update(stepDt);

          /* Attack wind-up & slash arm IK on Monster .GLB bones */
          var castingTg = activeTelegraphs ? activeTelegraphs.find(function (tg) { return tg.bossId === enemy.id; }) : null;
          if (castingTg) {
            var hoist = Math.min(1.0, (castingTg.elapsed || 0) / Math.max(0.3, castingTg.windup || 1.0));
            applyRootSpaceBoneDelta(T, ud.boneMap.rightArm, ud.parentQuats.rightArm, -1.55 * hoist, 0.18, -0.15);
            applyRootSpaceBoneDelta(T, ud.boneMap.leftArm,  ud.parentQuats.leftArm,  -1.15 * hoist,-0.18,  0.15);
          } else if (ud.atkPulse > 0) {
            var sl = Math.sin((ud.atkPulse / 0.42) * Math.PI);
            applyRootSpaceBoneDelta(T, ud.boneMap.rightArm, ud.parentQuats.rightArm, -1.35 * sl, -0.35 * sl, 0);
          }
        }
        return origAnimMonster.apply(this, arguments);
      };
    }

    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v100Phase2WorldHooked) {
      GWM.prototype.__v100Phase2WorldHooked = true;

      var prevBuildZone = GWM.prototype.buildZone;
      GWM.prototype.buildZone = function (worldGroup, scene, zoneMode) {
        var out = prevBuildZone.apply(this, arguments);
        if (zoneMode === 'CAMP') {
          var regId = (p2State.world && p2State.world.currentRegionId) ||
            (root.LFGOpenWorld && root.LFGOpenWorld.state.builtRegionId) ||
            'REG_01_ASHENHOLD_BASIN';
          enhanceOpenWorldTerrainAndGrass(this.THREE || T, worldGroup, regId);
        }
        return out;
      };

      var prevRenderFrame = GWM.prototype.renderFrame;
      var lastMs = 0;
      GWM.prototype.renderFrame = function (scene, camera) {
        var now = Date.now();
        var dt = lastMs > 0 ? Math.min(0.08, (now - lastMs) * 0.001) : 0.016;
        lastMs = now;
        p2State.windUniform.value += dt;

        var TR = this.THREE || T;
        p2State.worldMgr = this;
        p2State.renderer = this.renderer;

        if (this.lastZoneMode === 'CAMP' && this.lastWorldGroup) {
          var curReg = (p2State.world && p2State.world.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          if (p2State.grassRegionBuilt !== curReg || !this.lastWorldGroup.getObjectByName('LFG_V100_WindGrassInstanced')) {
            enhanceOpenWorldTerrainAndGrass(TR, this.lastWorldGroup, curReg);
          }
        }

        updatePlayerTrackingSunShadows(TR, this.renderer, scene);
        ensureBloomComposerHooked(TR, this.renderer, scene, camera);

        return prevRenderFrame.apply(this, arguments);
      };
    }

    /* Add 1-Tap [FX: Bloom ON] toggle inside #v100-quick-bright-row in Menu */
    if (typeof document !== 'undefined') {
      var qRow = document.getElementById('v100-quick-bright-row');
      if (qRow && !document.getElementById('v100-bloom-toggle-btn')) {
        var bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.id = 'v100-bloom-toggle-btn';
        bBtn.className = 'btn primary';
        bBtn.style.cssText = 'font-size:10px;padding:5px 6px;';
        bBtn.textContent = 'Bloom: ON';
        bBtn.addEventListener('click', function () {
          p2State.bloomEnabled = !p2State.bloomEnabled;
          bBtn.classList.toggle('primary', p2State.bloomEnabled);
          bBtn.textContent = p2State.bloomEnabled ? 'Bloom: ON' : 'Bloom: FAST';
        });
        qRow.appendChild(bBtn);
      }
    }
  }

  root.LFGPhase2NextGen = {
    version: '1.0.0-P2',
    state: p2State,
    DEFAULT_MANIFEST: DEFAULT_MANIFEST,
    preloadAllPhase2Glbs: preloadAllPhase2Glbs
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      root.addEventListener('DOMContentLoaded', function () {
        setTimeout(installPhase2NextGen, 40);
      });
    } else {
      setTimeout(installPhase2NextGen, 40);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
