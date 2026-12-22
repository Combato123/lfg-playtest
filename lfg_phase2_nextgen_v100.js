/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 PHASE 2.3 NEXT-GEN 3D GRAPHICS & .GLB ENGINE
 * File: lfg_phase2_nextgen_v100.js
 * Architecture: Authoritative Next-Gen 3D Render & Skeletal .GLB Pipeline
 *
 * Video Feedback 4 + QA Simulation Hotfixes Integrated (Patch Step B-1):
 * 1. Three.js r128 Terrain Shader Compile Crash Fix:
 *    - Moves vLfgWPos and vLfgWNorm vertex varying assignments from
 *      #include <worldpos_vertex> (conditionally compiled behind USE_ENVMAP /
 *      USE_SHADOWMAP in Three.js r128) to unconditional #include <begin_vertex>
 *      and #include <beginnormal_vertex> chunks.
 * 2. BUG-VF4-02 Single Grounded Horse Mount & Double-Lift Fix:
 *    - Suppresses syncAndRender's duplicate unanimated entityGroup mount sibling,
 *      resets syncAndRender's +0.68m hover offset to y = 0 so saddleLiftY (0.56m)
 *      never double-stacks to 1.24m, includes activeMountId in equipment
 *      signature so whistling a horse at Lv.2+ attaches immediately, and hides
 *      the mount automatically in combat, in dungeons, and on the Turntable.
 * 3. True GPU-Skinned Bounding-Box Normalizer for Mixamo / Custom .GLB Rigs:
 *    - Evaluates 4-bone GPU skinning across SkinnedMesh vertices after stepping
 *      AnimationMixer(0.001) to lock heroes, AI party companions (Elara, Vaelen,
 *      Kael), NPCs, monsters, and mounts to exact metric height (1.75m - 1.92m).
 * 4. Preloads All 5 Custom .GLB Assets & Preserves Textured Mixamo Materials.
 * 5. Defaults Direct MSAA + Native ACESFilmicToneMapping (Bloom OFF by default).
 * - Preserves strict 0.0 offensive enemy damage on Sanctum Cleric (DEC-007).
 * - Pure 7-bit ASCII.
 * ============================================================================ */
(function (root) {
  'use strict';

  if (!root || root.__LFG_PHASE2_NEXTGEN_V100_APPLIED__) return;
  root.__LFG_PHASE2_NEXTGEN_V100_APPLIED__ = true;

  var CDN_XBOT_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Xbot.glb';
  var CDN_HORSE_URL = 'https://cdn.jsdelivr.net/gh/mrdoob/three.js@r128/examples/models/gltf/Horse.glb';
  var DRACO_DECODER_URL = 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/';

  var p2State = {
    world: null,
    saveStore: null,
    worldMgr: null,
    renderer: null,
    mainScene: null,
    mainCamera: null,
    /* Default false so Three.js r128 keeps native ACESFilmicToneMapping + MSAA without offscreen RT whiteout */
    bloomEnabled: false,
    composer: null,
    renderPass: null,
    bloomPass: null,
    composerW: 0,
    composerH: 0,
    inComposer: false,
    glbEpoch: 0,
    lastPbrLib: null,
    loader: null,
    templates: {}, /* key -> { scene, animations, rawHeight, faceRotY, isQuadruped, isCustomLocal } */
    loadingKeys: {},
    detailTextures: null,
    windUniform: { value: 0.0 },
    grassRegionBuilt: null,
    grassMesh: null,
    shadowConfigured: false
  };

  var DEFAULT_MANIFEST = {
    heroes: {
      ironclad_vanguard: { local: './assets/models/hero_vanguard.glb',   cdn: CDN_XBOT_URL, height: 1.88, width: 1.06 },
      sanctum_cleric:    { local: './assets/models/hero_cleric.glb',     cdn: CDN_XBOT_URL, height: 1.75, width: 0.96 },
      arcane_magus:      { local: './assets/models/hero_magus.glb',      cdn: CDN_XBOT_URL, height: 1.82, width: 0.98 },
      shadow_skirmisher: { local: './assets/models/hero_skirmisher.glb', cdn: CDN_XBOT_URL, height: 1.80, width: 1.00 }
    },
    mounts: {
      horse: { local: './assets/models/mount_horse.glb', cdn: CDN_HORSE_URL, height: 1.54 }
    },
    monsters: {
      humanoid: { local: './assets/models/monster_knight.glb', cdn: CDN_XBOT_URL, height: 1.92 }
    }
  };

  function resolveLiveWorld() {
    if (p2State.world) return p2State.world;
    var c1 = root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.world;
    var c2 = root.LFGOpenWorld && root.LFGOpenWorld.state && root.LFGOpenWorld.state.world;
    var c3 = root.LFGQuestsNpcs && root.LFGQuestsNpcs.state && root.LFGQuestsNpcs.state.world;
    var c4 = root.LFGPatchV086_Core && root.LFGPatchV086_Core.state && root.LFGPatchV086_Core.state.world;
    var found = c1 || c2 || c3 || c4 || null;
    if (found) p2State.world = found;
    return found;
  }

  /* ==========================================================================
   * 1. TRUE GPU-SKINNED VERTEX BOUNDING BOX & MIXAMO SCALE NORMALIZER
   * ========================================================================== */
  function computeTrueRenderedBounds(THREE, targetRoot) {
    var empty = {
      minX: -0.45, minY: 0.0, minZ: -0.45,
      maxX: 0.45,  maxY: 1.8, maxZ: 0.45,
      sizeX: 0.9,  sizeY: 1.8, sizeZ: 0.9,
      centerX: 0.0, centerY: 0.9, centerZ: 0.0,
      valid: false
    };
    if (!THREE || !targetRoot) return empty;

    targetRoot.updateMatrixWorld(true);
    var invRoot = new THREE.Matrix4().copy(targetRoot.matrixWorld).invert();

    var minX = Infinity, minY = Infinity, minZ = Infinity;
    var maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
    var sampleCount = 0;

    var vLocal = new THREE.Vector3();
    var vAcc = new THREE.Vector3();
    var vTmp = new THREE.Vector3();
    var mTmp = new THREE.Matrix4();
    var mMeshToRoot = new THREE.Matrix4();
    var mDetachedPrefix = new THREE.Matrix4();

    var expandPt = function (x, y, z) {
      if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return;
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (z < minZ) minZ = z;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
      if (z > maxZ) maxZ = z;
      sampleCount++;
    };

    targetRoot.traverse(function (node) {
      if (!node || node.visible === false) return;
      if (node.userData && node.userData.__lfgIgnoreBounds) return;
      if (!(node.isMesh || node.isSkinnedMesh)) return;
      var geo = node.geometry;
      if (!geo || !geo.attributes || !geo.attributes.position) return;
      var posAttr = geo.attributes.position;
      if (!posAttr.count) return;

      if (
        node.isSkinnedMesh &&
        node.skeleton &&
        Array.isArray(node.skeleton.bones) &&
        node.skeleton.bones.length > 0 &&
        geo.attributes.skinIndex &&
        geo.attributes.skinWeight
      ) {
        var skel = node.skeleton;
        var bones = skel.bones;
        var binv = skel.boneInverses || [];
        var bindMat = node.bindMatrix || new THREE.Matrix4();
        var isDetached = (node.bindMode === 'detached');

        if (isDetached) {
          mDetachedPrefix.multiplyMatrices(invRoot, node.matrixWorld);
          if (node.bindMatrixInverse) {
            mDetachedPrefix.multiply(node.bindMatrixInverse);
          }
        }

        var boneMats = new Array(bones.length);
        for (var b = 0; b < bones.length; b++) {
          var bone = bones[b];
          var bm = new THREE.Matrix4();
          if (bone && binv[b]) {
            bone.updateMatrixWorld(true);
            if (isDetached) {
              bm.copy(mDetachedPrefix).multiply(bone.matrixWorld).multiply(binv[b]).multiply(bindMat);
            } else {
              bm.copy(invRoot).multiply(bone.matrixWorld).multiply(binv[b]).multiply(bindMat);
            }
          } else {
            bm.multiplyMatrices(invRoot, node.matrixWorld);
          }
          boneMats[b] = bm;
        }

        var skIdx = geo.attributes.skinIndex;
        var skWgt = geo.attributes.skinWeight;
        var step = Math.max(1, Math.floor(posAttr.count / 550));
        mMeshToRoot.multiplyMatrices(invRoot, node.matrixWorld);

        for (var i = 0; i < posAttr.count; i += step) {
          vLocal.fromBufferAttribute(posAttr, i);
          var w0 = skWgt.getX(i), w1 = skWgt.getY(i), w2 = skWgt.getZ(i), w3 = skWgt.getW(i);
          var wSum = w0 + w1 + w2 + w3;
          if (wSum > 0.0001) {
            var invW = 1.0 / wSum;
            vAcc.set(0, 0, 0);
            if (w0 > 0.0001) {
              var i0 = skIdx.getX(i);
              vTmp.copy(vLocal).applyMatrix4(boneMats[i0] || mMeshToRoot);
              vAcc.addScaledVector(vTmp, w0 * invW);
            }
            if (w1 > 0.0001) {
              var i1 = skIdx.getY(i);
              vTmp.copy(vLocal).applyMatrix4(boneMats[i1] || mMeshToRoot);
              vAcc.addScaledVector(vTmp, w1 * invW);
            }
            if (w2 > 0.0001) {
              var i2 = skIdx.getZ(i);
              vTmp.copy(vLocal).applyMatrix4(boneMats[i2] || mMeshToRoot);
              vAcc.addScaledVector(vTmp, w2 * invW);
            }
            if (w3 > 0.0001) {
              var i3 = skIdx.getW(i);
              vTmp.copy(vLocal).applyMatrix4(boneMats[i3] || mMeshToRoot);
              vAcc.addScaledVector(vTmp, w3 * invW);
            }
            expandPt(vAcc.x, vAcc.y, vAcc.z);
          } else {
            vTmp.copy(vLocal).applyMatrix4(mMeshToRoot);
            expandPt(vTmp.x, vTmp.y, vTmp.z);
          }
        }
      } else {
        mTmp.multiplyMatrices(invRoot, node.matrixWorld);
        var mStep = Math.max(1, Math.floor(posAttr.count / 400));
        for (var j = 0; j < posAttr.count; j += mStep) {
          vTmp.fromBufferAttribute(posAttr, j).applyMatrix4(mTmp);
          expandPt(vTmp.x, vTmp.y, vTmp.z);
        }
      }
    });

    if (sampleCount < 4) {
      targetRoot.traverse(function (b) {
        if (b && (b.isBone || b.type === 'Bone')) {
          vTmp.setFromMatrixPosition(b.matrixWorld).applyMatrix4(invRoot);
          expandPt(vTmp.x, vTmp.y, vTmp.z);
        }
      });
    }

    if (sampleCount === 0 || !Number.isFinite(minY) || !Number.isFinite(maxY)) {
      return empty;
    }

    var sx = Math.max(0.0001, maxX - minX);
    var sy = Math.max(0.0001, maxY - minY);
    var sz = Math.max(0.0001, maxZ - minZ);
    return {
      minX: minX, minY: minY, minZ: minZ,
      maxX: maxX, maxY: maxY, maxZ: maxZ,
      sizeX: sx,  sizeY: sy,  sizeZ: sz,
      centerX: (minX + maxX) * 0.5,
      centerY: (minY + maxY) * 0.5,
      centerZ: (minZ + maxZ) * 0.5,
      valid: true
    };
  }

  function fitClonedGlbToMetricHeight(THREE, parentWrap, clonedScene, targetHeight, widthMul, faceRotY) {
    if (!THREE || !parentWrap || !clonedScene) return 1.0;
    var goalH = Math.max(0.4, Number(targetHeight) || 1.80);
    var wFactor = Math.max(0.6, Math.min(1.5, Number(widthMul) || 1.0));

    clonedScene.position.set(0, 0, 0);
    clonedScene.rotation.set(0, Number(faceRotY) || 0, 0);
    clonedScene.scale.set(1, 1, 1);
    parentWrap.updateMatrixWorld(true);

    var b1 = computeTrueRenderedBounds(THREE, parentWrap);
    var rawH = Math.max(0.0001, b1.sizeY);
    var scY = goalH / rawH;
    var scXZ = scY * wFactor;

    var maxHoriz = Math.max(b1.sizeX * scXZ, b1.sizeZ * scXZ);
    var maxAllowedSpan = goalH * 2.05;
    if (maxHoriz > maxAllowedSpan && maxHoriz > 0.0001) {
      var clampRatio = maxAllowedSpan / maxHoriz;
      scY *= clampRatio;
      scXZ *= clampRatio;
    }

    clonedScene.scale.set(scXZ, scY, scXZ);
    parentWrap.updateMatrixWorld(true);

    var b2 = computeTrueRenderedBounds(THREE, parentWrap);
    if (b2.valid) {
      clonedScene.position.set(-b2.centerX, -b2.minY, -b2.centerZ);
      parentWrap.updateMatrixWorld(true);
    }
    return scY;
  }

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

  function calibrateLoadedGltf(THREE, gltf, isQuadruped, isCustomLocal) {
    var scene = gltf.scene || (gltf.scenes && gltf.scenes[0]);
    if (!scene) return null;

    var animations = gltf.animations || [];
    if (animations.length > 0 && THREE.AnimationMixer) {
      try {
        var tmpMixer = new THREE.AnimationMixer(scene);
        var tmpAct = tmpMixer.clipAction(animations[0]);
        tmpAct.play();
        tmpMixer.update(0.001);
        tmpMixer.stopAllAction();
      } catch (_) {}
    }
    scene.updateMatrixWorld(true);

    var bounds = computeTrueRenderedBounds(THREE, scene);
    var rawHeight = Math.max(0.01, bounds.sizeY);
    var faceRotY = 0;

    if (isQuadruped) {
      var topZSum = 0, topCnt = 0;
      var yCut = bounds.minY + rawHeight * 0.72;
      var vTmp = new THREE.Vector3();
      var invRoot = new THREE.Matrix4().copy(scene.matrixWorld).invert();
      var mToRoot = new THREE.Matrix4();
      scene.traverse(function (n) {
        if (n.isMesh && n.geometry && n.geometry.attributes && n.geometry.attributes.position) {
          var pos = n.geometry.attributes.position;
          var step = Math.max(1, Math.floor(pos.count / 250));
          mToRoot.multiplyMatrices(invRoot, n.matrixWorld);
          for (var i = 0; i < pos.count; i += step) {
            vTmp.fromBufferAttribute(pos, i).applyMatrix4(mToRoot);
            if (vTmp.y >= yCut) {
              topZSum += (vTmp.z - bounds.centerZ);
              topCnt++;
            }
          }
        }
      });
      if (topCnt > 0 && (topZSum / topCnt) < 0) {
        faceRotY = Math.PI;
      }
    } else {
      var footBone = null, toeBone = null;
      scene.traverse(function (b) {
        if (!b.name) return;
        if (!footBone && /(left|l_?)foot$/i.test(b.name)) footBone = b;
        if (!toeBone && /(left|l_?)toe/i.test(b.name)) toeBone = b;
      });
      if (footBone && toeBone) {
        var invR = new THREE.Matrix4().copy(scene.matrixWorld).invert();
        var fPos = new THREE.Vector3().setFromMatrixPosition(footBone.matrixWorld).applyMatrix4(invR);
        var tPos = new THREE.Vector3().setFromMatrixPosition(toeBone.matrixWorld).applyMatrix4(invR);
        if ((tPos.z - fPos.z) < -0.0005) {
          faceRotY = Math.PI;
        }
      }
    }

    return {
      scene: scene,
      animations: animations,
      rawHeight: rawHeight,
      minY: bounds.minY,
      centerX: bounds.centerX,
      centerZ: bounds.centerZ,
      faceRotY: faceRotY,
      isQuadruped: !!isQuadruped,
      isCustomLocal: !!isCustomLocal
    };
  }

  function loadGlbWithFallback(THREE, cacheKey, localUrl, cdnUrl, isQuadruped) {
    if (p2State.templates[cacheKey]) return Promise.resolve(p2State.templates[cacheKey]);
    if (p2State.loadingKeys[cacheKey]) return p2State.loadingKeys[cacheKey];
    var loader = getGltfLoader(THREE);
    if (!loader) return Promise.resolve(null);

    var tryLoad = function (url, isLocalFlag) {
      return new Promise(function (resolve, reject) {
        if (!url) { reject(new Error('No URL')); return; }
        loader.load(
          url,
          function (gltf) { resolve({ gltf: gltf, isLocal: !!isLocalFlag }); },
          undefined,
          function (err) { reject(err); }
        );
      });
    };

    var checkLocalThenCdn = function () {
      if (!localUrl || typeof fetch !== 'function') return tryLoad(cdnUrl, false);
      return fetch(localUrl, { method: 'HEAD' })
        .then(function (r) {
          var ct = (r.headers && r.headers.get('content-type')) || '';
          if (r.ok && ct.indexOf('text/html') === -1) {
            return tryLoad(localUrl, true).catch(function () {
              return cdnUrl ? tryLoad(cdnUrl, false) : Promise.reject(new Error('Local GLB parse failed'));
            });
          }
          return cdnUrl ? tryLoad(cdnUrl, false) : Promise.reject(new Error('Local GLB 404'));
        })
        .catch(function () {
          return cdnUrl ? tryLoad(cdnUrl, false) : Promise.reject(new Error('No fallback'));
        });
    };

    p2State.loadingKeys[cacheKey] = checkLocalThenCdn()
      .then(function (res) {
        var cal = calibrateLoadedGltf(THREE, res.gltf, isQuadruped, res.isLocal);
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
    if (!pill) return;
    pill.style.display = 'inline-block';
    var keys = Object.keys(p2State.templates);
    var customCnt = 0;
    for (var i = 0; i < keys.length; i++) {
      if (p2State.templates[keys[i]] && p2State.templates[keys[i]].isCustomLocal) customCnt++;
    }
    if (customCnt > 0) {
      pill.textContent = customCnt + ' Custom Mixamo .GLBs Live';
      pill.style.color = '#4ade80';
      pill.style.borderColor = '#4ade80';
    } else if (keys.length > 0) {
      pill.textContent = 'Motion .GLB Active';
      pill.style.color = '#e7d3a1';
    }
  }

  function applyManifestJsonOverrides(json) {
    if (!json || typeof json !== 'object') return;
    if (json.heroes && typeof json.heroes === 'object') {
      Object.keys(DEFAULT_MANIFEST.heroes).forEach(function (cid) {
        var src = json.heroes[cid];
        var dst = DEFAULT_MANIFEST.heroes[cid];
        if (!src || !dst) return;
        if (src.localPath) dst.local = src.localPath;
        if (Number(src.targetHeightM) > 0.4) dst.height = Number(src.targetHeightM);
        if (Number(src.widthScale) > 0.4) dst.width = Number(src.widthScale);
      });
    }
    if (json.monsters && json.monsters.humanoid_default) {
      var mSrc = json.monsters.humanoid_default;
      if (mSrc.localPath) DEFAULT_MANIFEST.monsters.humanoid.local = mSrc.localPath;
      if (Number(mSrc.targetHeightM) > 0.4) DEFAULT_MANIFEST.monsters.humanoid.height = Number(mSrc.targetHeightM);
    }
    if (json.mounts && json.mounts.default_horse) {
      var hSrc = json.mounts.default_horse;
      if (hSrc.localPath) DEFAULT_MANIFEST.mounts.horse.local = hSrc.localPath;
      if (Number(hSrc.targetHeightM) > 0.4) DEFAULT_MANIFEST.mounts.horse.height = Number(hSrc.targetHeightM);
    }
  }

  function probeAndLoadAllCustomSlots(THREE) {
    Object.keys(DEFAULT_MANIFEST.heroes).forEach(function (cid) {
      var h = DEFAULT_MANIFEST.heroes[cid];
      loadGlbWithFallback(THREE, 'HERO_' + cid, h.local, null, false);
    });
    if (DEFAULT_MANIFEST.monsters && DEFAULT_MANIFEST.monsters.humanoid) {
      loadGlbWithFallback(THREE, 'MONSTER_CUSTOM', DEFAULT_MANIFEST.monsters.humanoid.local, null, false);
    }
    if (DEFAULT_MANIFEST.mounts && DEFAULT_MANIFEST.mounts.horse) {
      loadGlbWithFallback(THREE, 'MOUNT_CUSTOM', DEFAULT_MANIFEST.mounts.horse.local, null, true);
    }
  }

  function preloadAllPhase2Glbs(THREE) {
    if (!THREE || !THREE.GLTFLoader) return;
    loadGlbWithFallback(THREE, 'CDN_XBOT', null, CDN_XBOT_URL, false);
    loadGlbWithFallback(THREE, 'CDN_HORSE', null, CDN_HORSE_URL, true);

    if (typeof fetch === 'function') {
      fetch('./lfg_glb_manifest.json')
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          applyManifestJsonOverrides(data);
          probeAndLoadAllCustomSlots(THREE);
        })
        .catch(function () {
          probeAndLoadAllCustomSlots(THREE);
        });
    } else {
      probeAndLoadAllCustomSlots(THREE);
    }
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

    map.hips          = findBone(/hips|pelvis/i);
    map.spine         = findBone(/spine1?$/i) || findBone(/spine/i);
    map.chest         = findBone(/spine2|chest|upper_?chest|thorax/i) || map.spine;
    map.neck          = findBone(/neck/i);
    map.head          = findBone(/head$/i, /end|top/i) || findBone(/head/i, /end|top/i);
    map.rightShoulder = findBone(/(right|r_?)shoulder|clavicle.*r/i);
    map.leftShoulder  = findBone(/(left|l_?)shoulder|clavicle.*l/i);
    map.rightArm      = findBone(/(right|r_?)(arm|upper_?arm)$/i, /fore|lower/i);
    map.leftArm       = findBone(/(left|l_?)(arm|upper_?arm)$/i, /fore|lower/i);
    map.rightForeArm  = findBone(/(right|r_?)(fore_?arm|lower_?arm)/i);
    map.leftForeArm   = findBone(/(left|l_?)(fore_?arm|lower_?arm)/i);
    map.rightHand     = findBone(/(right|r_?)hand$/i, /thumb|index|middle|ring|pinky/i);
    map.leftHand      = findBone(/(left|l_?)hand$/i, /thumb|index|middle|ring|pinky/i);
    map.rightUpLeg    = findBone(/(right|r_?)(up_?leg|thigh)/i);
    map.leftUpLeg     = findBone(/(left|l_?)(up_?leg|thigh)/i);
    map.rightLeg      = findBone(/(right|r_?)(leg|shin|calf)$/i, /up/i);
    map.leftLeg       = findBone(/(left|l_?)(leg|shin|calf)$/i, /up/i);
    return map;
  }

  function computeSocketAdapterMatrix(THREE, rigRoot, bone) {
    rigRoot.updateMatrixWorld(true);
    var invRoot = new THREE.Matrix4().copy(rigRoot.matrixWorld).invert();
    var mBoneInRoot = new THREE.Matrix4().multiplyMatrices(invRoot, bone.matrixWorld);
    var restPosInRoot = new THREE.Vector3().setFromMatrixPosition(mBoneInRoot);
    var mTargetInRoot = new THREE.Matrix4().makeTranslation(restPosInRoot.x, restPosInRoot.y, restPosInRoot.z);
    var mInvBoneInRoot = new THREE.Matrix4().copy(mBoneInRoot).invert();
    return new THREE.Matrix4().multiplyMatrices(mInvBoneInRoot, mTargetInRoot);
  }

  function createMetricBoneSocket(THREE, rigRoot, bone) {
    if (!bone) return null;
    var adapter = new THREE.Group();
    adapter.name = 'LFG_MetricAdapter_' + (bone.name || 'Bone');
    adapter.matrixAutoUpdate = false;
    adapter.matrix.copy(computeSocketAdapterMatrix(THREE, rigRoot, bone));
    adapter.matrixWorldNeedsUpdate = true;
    bone.add(adapter);

    var pivot = new THREE.Group();
    pivot.name = 'LFG_MetricSocket_' + (bone.name || 'Bone');
    pivot.userData = {
      __lfgIgnoreBounds: true,
      adapter: adapter,
      bone: bone,
      refreshMetricScale: function () {
        adapter.matrix.copy(computeSocketAdapterMatrix(THREE, rigRoot, bone));
        adapter.matrixWorldNeedsUpdate = true;
      }
    };
    adapter.add(pivot);
    return pivot;
  }

  function refreshAllSockets(sockets) {
    if (!sockets) return;
    Object.keys(sockets).forEach(function (k) {
      var s = sockets[k];
      if (s && s.userData && typeof s.userData.refreshMetricScale === 'function') {
        s.userData.refreshMetricScale();
      }
    });
  }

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
   * 3. PER-INSTANCE MATERIAL CLONING & ANTI-WASHOUT MIXAMO PBR CALIBRATOR
   * ========================================================================== */
  function prepareCustomGlbMaterials(THREE, lib, Models, clonedScene, fallbackOpts, fadeMaterials) {
    var fbTex = fallbackOpts.tex || lib.leather;
    var fbCol = fallbackOpts.color !== undefined ? fallbackOpts.color : 0x475569;
    var fbMetal = fallbackOpts.metalness !== undefined ? fallbackOpts.metalness : 0.28;
    var fbRough = fallbackOpts.roughness !== undefined ? fallbackOpts.roughness : 0.56;
    var rimHex = fallbackOpts.rimHex;

    var tuneSingleMaterial = function (srcMat, isSkinned) {
      if (!srcMat) return srcMat;
      var hasColorMap = !!(srcMat.map || srcMat.emissiveMap || srcMat.vertexColors);
      var isPureWhiteUntextured = false;
      if (!hasColorMap && srcMat.color) {
        if (srcMat.color.r > 0.86 && srcMat.color.g > 0.86 && srcMat.color.b > 0.86) {
          isPureWhiteUntextured = true;
        }
      }

      var m;
      if (isPureWhiteUntextured && Models && typeof Models.makePbrMat === 'function') {
        m = Models.makePbrMat(THREE, fbTex, {
          color: fbCol,
          metalness: fbMetal,
          roughness: fbRough,
          envMapIntensity: 0.65,
          combatRoleHex: rimHex
        }).clone();
      } else {
        m = srcMat.clone();
        if (m.envMapIntensity === undefined || m.envMapIntensity > 0.62) {
          m.envMapIntensity = 0.52;
        }
        if (!m.roughnessMap && typeof m.roughness === 'number' && m.roughness < 0.30) {
          m.roughness = 0.38;
        }
        if (!m.metalnessMap && typeof m.metalness === 'number' && m.metalness > 0.82) {
          m.metalness = 0.72;
        }
      }

      if (isSkinned) m.skinning = true;
      if (fadeMaterials && fadeMaterials.indexOf(m) === -1) {
        fadeMaterials.push(m);
      }
      return m;
    };

    clonedScene.traverse(function (n) {
      if (!(n.isMesh || n.isSkinnedMesh)) return;
      n.castShadow = true;
      n.receiveShadow = true;
      n.frustumCulled = false;

      if (Array.isArray(n.material)) {
        n.material = n.material.map(function (subMat) {
          return tuneSingleMaterial(subMat, !!n.isSkinnedMesh);
        });
      } else if (n.material) {
        n.material = tuneSingleMaterial(n.material, !!n.isSkinnedMesh);
      }
    });
  }

  /* ==========================================================================
   * 4. BUILD MOTION-CAPTURED .GLB DARK-FANTASY HERO, HORSE & MONSTER RIGS
   * ========================================================================== */
  function mapClipsToActions(THREE, mixer, animations) {
    var actions = { idle: null, walk: null, run: null, attack: null, cast: null, block: null };
    if (!mixer || !Array.isArray(animations) || animations.length === 0) return actions;

    for (var i = 0; i < animations.length; i++) {
      var clip = animations[i];
      var nm = String(clip.name || '').toLowerCase();
      if (!actions.idle && /idle|stand|breath|agree|ready/.test(nm) && nm.indexOf('sad') === -1) actions.idle = mixer.clipAction(clip);
      if (!actions.walk && /walk|trot|sneak|strut/.test(nm)) actions.walk = mixer.clipAction(clip);
      if (!actions.run && /run|sprint|gallop|jog/.test(nm)) actions.run = mixer.clipAction(clip);
      if (!actions.attack && /attack|slash|swing|punch|strike|combo/.test(nm)) actions.attack = mixer.clipAction(clip);
      if (!actions.cast && /cast|magic|spell|heal/.test(nm)) actions.cast = mixer.clipAction(clip);
      if (!actions.block && /block|guard|shield/.test(nm)) actions.block = mixer.clipAction(clip);
    }
    if (!actions.idle) actions.idle = mixer.clipAction(animations[0]);
    if (!actions.walk) actions.walk = actions.run || actions.idle;
    if (!actions.run) actions.run = actions.walk || actions.idle;

    ['idle', 'walk', 'run'].forEach(function (k) {
      var a = actions[k];
      if (a) {
        a.enabled = true;
        a.setEffectiveTimeScale(1.0);
        a.setEffectiveWeight(k === 'idle' ? 1.0 : 0.0);
        a.play();
      }
    });
    mixer.update(0.001);
    return actions;
  }

  function buildSculptedGlbHorseRig(THREE, lib, Models, mountId) {
    var tpl = p2State.templates['MOUNT_CUSTOM'] || p2State.templates['CDN_HORSE'];
    if (!tpl || !THREE.SkeletonUtils) return null;

    var grp = new THREE.Group();
    grp.name = 'LFG_V100_RealGlbHorse_' + (mountId || 'STEED');

    var horseWrap = new THREE.Group();
    var cloned = THREE.SkeletonUtils.clone(tpl.scene);
    horseWrap.add(cloned);
    grp.add(horseWrap);

    var mixer = new THREE.AnimationMixer(cloned);
    var gallopAction = null;
    if (tpl.animations && tpl.animations.length > 0) {
      gallopAction = mixer.clipAction(tpl.animations[0]);
      gallopAction.play();
      mixer.update(0.001);
    }

    var targetH = (DEFAULT_MANIFEST.mounts && DEFAULT_MANIFEST.mounts.horse && DEFAULT_MANIFEST.mounts.horse.height) || 1.54;
    fitClonedGlbToMetricHeight(THREE, horseWrap, cloned, targetH, 1.0, tpl.faceRotY);

    var mStr = String(mountId || '');
    var isFrost = mStr.indexOf('URSINE') >= 0 || mStr.indexOf('STAG') >= 0;
    var isGryphon = mStr.indexOf('GRYPHON') >= 0;
    var isDune = mStr.indexOf('DUNE') >= 0;
    var coatHex = isGryphon ? 0xf1f5f9 : (isFrost ? 0xdbeafe : (isDune ? 0xb45309 : 0x5c341d));
    var trimHex = isGryphon ? 0xfacc15 : (isFrost ? 0x38bdf8 : 0xd97706);

    if (!tpl.isCustomLocal) {
      var horseMat = Models.makePbrMat(THREE, lib.leather, {
        color: coatHex, metalness: 0.08, roughness: 0.58, envMapIntensity: 0.72
      });
      cloned.traverse(function (n) {
        if (n.isMesh) {
          var hasMorph = !!(n.morphTargetInfluences && n.morphTargetInfluences.length > 0);
          var m = horseMat.clone();
          if (hasMorph) m.morphTargets = true;
          if (hasMorph) m.morphNormals = true;
          n.material = m;
          n.castShadow = true;
          n.receiveShadow = true;
        }
      });
    } else {
      prepareCustomGlbMaterials(THREE, lib, Models, cloned, {
        tex: lib.leather, color: coatHex, metalness: 0.10, roughness: 0.58
      }, null);
    }

    var saddleGrp = new THREE.Group();
    saddleGrp.userData = { __lfgIgnoreBounds: true };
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
      Models.makePbrMat(THREE, lib.plate, { color: trimHex, metalness: 0.85, roughness: 0.26 })
    );
    pommel.position.set(0, 0.19, 0.21);
    var peytral = new THREE.Mesh(
      new THREE.TorusGeometry(0.31, 0.032, 8, 18, Math.PI),
      Models.makePbrMat(THREE, lib.plate, { color: trimHex, metalness: 0.85, roughness: 0.26 })
    );
    peytral.rotation.x = Math.PI * 0.45;
    peytral.position.set(0, -0.06, 0.34);
    saddleGrp.add(blanket, seat, pommel, peytral);
    grp.add(saddleGrp);

    grp.userData = {
      __lfgIgnoreBounds: true,
      isPhase2GlbHorse: true,
      mixer: mixer,
      gallopAction: gallopAction,
      saddleGrp: saddleGrp,
      saddleLiftY: 0.56
    };
    return grp;
  }

  function attachDarkFantasyClassRegaliaToSockets(THREE, lib, Models, clsId, entity, saveStore, sockets, fadeMaterials) {
    var donor = Models.__v100OrigV086BuildHero ? Models.__v100OrigV086BuildHero(THREE, lib, entity, saveStore) : null;
    if (!donor || !donor.userData || !donor.userData.joints) return { wpns: null, cape: null };

    var dJ = donor.userData.joints;
    var regMesh = function (obj) {
      if (!obj) return;
      obj.userData = obj.userData || {};
      obj.userData.__lfgIgnoreBounds = true;
      obj.traverse(function (n) {
        n.userData = n.userData || {};
        n.userData.__lfgIgnoreBounds = true;
        if (n.isMesh && n.material && fadeMaterials.indexOf(n.material) === -1) {
          n.castShadow = true;
          n.receiveShadow = true;
          fadeMaterials.push(n.material);
        }
      });
    };

    if (sockets.head && dJ.head) {
      var headGear = new THREE.Group();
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

    var transferPauldrons = function (armJoint, targetSock, sideSign) {
      if (!armJoint || !armJoint.shoulder || !targetSock) return;
      var padGrp = new THREE.Group();
      var kids = armJoint.shoulder.children.slice();
      for (var i = 0; i < kids.length; i++) {
        var k = kids[i];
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
    transferPauldrons(dJ.leftArm, sockets.leftArm, 1);

    var capeRef = null;
    if (sockets.chest && dJ.torso) {
      var chestRegalia = new THREE.Group();
      var tKids = dJ.torso.children.slice();
      for (var ti = 0; ti < tKids.length; ti++) {
        var tk = tKids[ti];
        if (tk === dJ.head || (dJ.rightArm && tk === dJ.rightArm.shoulder) || (dJ.leftArm && tk === dJ.leftArm.shoulder)) continue;
        if (tk.isMesh && tk.position && Math.abs(tk.position.y - 0.535) < 0.03) continue;
        dJ.torso.remove(tk);
        chestRegalia.add(tk);
      }
      chestRegalia.position.set(0, -0.27, 0.01);
      chestRegalia.scale.set(1.05, 1.02, 1.12);
      sockets.chest.add(chestRegalia);
      regMesh(chestRegalia);
      capeRef = donor.userData.capeMesh;
    }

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

  function resolveDesiredHeroTplKey(clsId) {
    var kCustom = 'HERO_' + (clsId || 'ironclad_vanguard');
    if (p2State.templates[kCustom]) return kCustom;
    if (p2State.templates['CDN_XBOT']) return 'CDN_XBOT';
    return 'PROCEDURAL';
  }

  function resolveDesiredMonsterTplKey(shape) {
    if (shape === 'BEAST') return 'BEAST';
    if (p2State.templates['MONSTER_CUSTOM']) return 'MONSTER_CUSTOM';
    if (p2State.templates['CDN_XBOT']) return 'CDN_XBOT';
    return 'PROCEDURAL';
  }

  function buildPhase2GlbHeroRig(THREE, lib, Models, entity, saveStore) {
    if (lib) p2State.lastPbrLib = lib;
    var clsId = (entity && entity.classId) || 'ironclad_vanguard';
    var heroTplKey = resolveDesiredHeroTplKey(clsId);
    var tpl = heroTplKey !== 'PROCEDURAL' ? p2State.templates[heroTplKey] : null;
    if (!tpl || !THREE.SkeletonUtils) {
      var fbHero = Models.__v100OrigV086BuildHero(THREE, lib, entity, saveStore);
      if (fbHero) {
        fbHero.userData = fbHero.userData || {};
        fbHero.userData.__v100HeroTplKey = 'PROCEDURAL';
        fbHero.userData.pbrLibRef = lib || p2State.lastPbrLib;
      }
      return fbHero;
    }

    var isCustomClassGlb = !!tpl.isCustomLocal;
    var cfg = DEFAULT_MANIFEST.heroes[clsId] || DEFAULT_MANIFEST.heroes.ironclad_vanguard;
    var genderKey = Models.resolveEntityGender(entity, saveStore);
    var isFemale = (genderKey === 'FEMALE');
    var roleInfo = Models.getRoleIdentity(clsId);
    var isTank = (clsId === 'ironclad_vanguard');
    var isCleric = (clsId === 'sanctum_cleric');

    var rootGrp = new THREE.Group();
    rootGrp.name = 'LFG_V100_GlbHero_' + clsId;

    var aoGeo = new THREE.PlaneGeometry(isTank ? 1.32 : 1.12, isTank ? 1.32 : 1.12);
    aoGeo.rotateX(-Math.PI / 2);
    var aoDisc = new THREE.Mesh(aoGeo, new THREE.MeshBasicMaterial({
      map: lib.contactAoTex, transparent: true, depthWrite: false, opacity: 0.84
    }));
    aoDisc.position.y = 0.012;
    aoDisc.userData = { __lfgIgnoreBounds: true };
    rootGrp.add(aoDisc);

    var modelWrap = new THREE.Group();
    var clonedScene = THREE.SkeletonUtils.clone(tpl.scene);
    modelWrap.add(clonedScene);
    rootGrp.add(modelWrap);

    var mixer = new THREE.AnimationMixer(clonedScene);
    var actions = mapClipsToActions(THREE, mixer, tpl.animations);

    var targetHeight = cfg.height * (isFemale && !isCleric && !isCustomClassGlb ? 0.96 : 1.0);
    var widthMul = (isCustomClassGlb ? 1.0 : (cfg.width || 1.0)) * (isFemale && !isCustomClassGlb ? 0.94 : 1.0);
    fitClonedGlbToMetricHeight(THREE, modelWrap, clonedScene, targetHeight, widthMul, tpl.faceRotY);

    var fadeMaterials = [];
    var eq = (entity && entity.equippedArmorSnapshot) ||
             (entity && entity.isLocal && saveStore && saveStore.profile && saveStore.profile.equippedArmor && saveStore.profile.equippedArmor[clsId]) ||
             {};
    var chestIt = eq.CHEST || null;
    var isRag = !chestIt || chestIt.isRagtag || chestIt.rarity === 'RAGTAG_WORN';
    var bodyTex = isTank ? (isRag ? lib.gambeson : lib.plate) : (isCleric ? lib.brocade : (clsId === 'arcane_magus' ? lib.brocade : lib.leather));
    var bodyCol = isRag
      ? (isCleric ? 0xe5dfd2 : (isTank ? 0x574e44 : (clsId === 'arcane_magus' ? 0x2e2a45 : 0x3b3630)))
      : (isTank ? 0xcbd5e1 : (isCleric ? 0xf5efe0 : (clsId === 'arcane_magus' ? 0x1e2942 : 0x242933)));

    if (!isCustomClassGlb) {
      var jointCol = isTank ? 0x64748b : (isCleric ? 0xd4af37 : (clsId === 'arcane_magus' ? 0x991b1b : 0x14532d));
      var surfaceMat = Models.makePbrMat(THREE, bodyTex, {
        color: bodyCol,
        metalness: isTank && !isRag ? 0.76 : 0.20,
        roughness: isTank && !isRag ? 0.28 : 0.56,
        envMapIntensity: 0.72,
        combatRoleHex: roleInfo.rimHex
      });
      var jointMat = Models.makePbrMat(THREE, isTank ? lib.mail : lib.leather, {
        color: jointCol,
        metalness: isTank ? 0.68 : 0.36,
        roughness: 0.42,
        envMapIntensity: 0.65,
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
      prepareCustomGlbMaterials(THREE, lib, Models, clonedScene, {
        tex: bodyTex,
        color: bodyCol,
        metalness: isTank ? 0.58 : 0.22,
        roughness: isTank ? 0.36 : 0.56,
        rimHex: roleInfo.rimHex
      }, fadeMaterials);
    }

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

    var regaliaOut = isCustomClassGlb
      ? { cape: null }
      : attachDarkFantasyClassRegaliaToSockets(THREE, lib, Models, clsId, entity, saveStore, sockets, fadeMaterials);

    var wpns = Models.buildSculptedWeapons(THREE, lib, entity.weaponId, entity.weaponRarity || 'RAGTAG_WORN', entity.weaponItem, clsId);
    [wpns.right, wpns.left].forEach(function (wg) {
      if (!wg) return;
      wg.userData = wg.userData || {};
      wg.userData.__lfgIgnoreBounds = true;
      wg.traverse(function (n) {
        n.userData = n.userData || {};
        n.userData.__lfgIgnoreBounds = true;
        if (n.isMesh && n.material) {
          n.castShadow = true;
          if (n.material.envMapIntensity > 0.75) n.material.envMapIntensity = 0.72;
          if (fadeMaterials.indexOf(n.material) === -1) fadeMaterials.push(n.material);
        }
      });
    });
    if (sockets.rightHand) sockets.rightHand.add(wpns.right);
    else rootGrp.add(wpns.right);
    if (sockets.leftHand) sockets.leftHand.add(wpns.left);
    else rootGrp.add(wpns.left);

    var aegisGrp = new THREE.Group();
    aegisGrp.position.set(0.03, 1.24, 0.06);
    aegisGrp.visible = false;
    aegisGrp.userData = { __lfgIgnoreBounds: true };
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
    setHalo.userData = { __lfgIgnoreBounds: true };
    rootGrp.add(setHalo);

    var castChargeRing = new THREE.Mesh(
      new THREE.RingGeometry(0.54, 0.72, 28),
      new THREE.MeshBasicMaterial({ color: roleInfo.rimHex, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })
    );
    castChargeRing.rotation.x = -Math.PI / 2;
    castChargeRing.position.y = 0.035;
    castChargeRing.visible = false;
    castChargeRing.userData = { __lfgIgnoreBounds: true };
    rootGrp.add(castChargeRing);

    var hitRad = (entity && entity.isLocal) ? 0.72 : 1.35;
    var hitCap = new THREE.Mesh(new THREE.CylinderGeometry(hitRad, hitRad, 2.35, 8), new THREE.MeshBasicMaterial({ visible: false }));
    hitCap.position.y = 1.15;
    hitCap.userData = { __lfgIgnoreBounds: true, unitType: 'ALLY', entityId: entity ? entity.id : '', classId: clsId };
    rootGrp.add(hitCap);

    var mountRig = null;
    var mountId = null;
    if (entity && entity.isLocal) {
      mountId = entity.activeMountId || (saveStore && saveStore.profile && saveStore.profile.activeMountId) || null;
      if (mountId) {
        mountRig = buildSculptedGlbHorseRig(THREE, lib, Models, mountId) || Models.buildOverlandMountRig(THREE, lib, mountId);
        if (mountRig) {
          mountRig.userData = mountRig.userData || {};
          mountRig.userData.__lfgIgnoreBounds = true;
          rootGrp.add(mountRig);
        }
      }
    }

    var spatialOrbsGrp = new THREE.Group();
    spatialOrbsGrp.position.y = 1.32;
    spatialOrbsGrp.visible = false;
    spatialOrbsGrp.userData = { __lfgIgnoreBounds: true };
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
      __v100HeroTplKey: heroTplKey,
      __liveScaleChecks: 0,
      targetHeight: targetHeight,
      widthMul: widthMul,
      faceRotY: tpl.faceRotY,
      clonedScene: clonedScene,
      pbrLibRef: lib,
      builtMountId: mountId || '',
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

  function verifyLiveRigScaleIfNeeded(THREE, rootGrp, ud) {
    if (!THREE || !ud || !ud.modelWrap || !ud.clonedScene) return;
    if (ud.__liveScaleChecks >= 2) return;
    ud.__liveScaleChecks++;

    var b = computeTrueRenderedBounds(THREE, ud.modelWrap);
    if (!b.valid) return;
    var goal = ud.targetHeight || 1.80;
    if (b.sizeY > goal * 1.38 || b.sizeY < goal * 0.65 || Math.abs(b.minY) > 0.22 || Math.max(b.sizeX, b.sizeZ) > goal * 2.15) {
      fitClonedGlbToMetricHeight(THREE, ud.modelWrap, ud.clonedScene, goal, ud.widthMul || 1.0, ud.faceRotY || 0);
      refreshAllSockets(ud.sockets);
      ud.parentQuats = captureParentRootQuats(THREE, rootGrp, ud.boneMap);
    }
  }

  function animatePhase2GlbHero(THREE, mesh, hero, clockTime, dt) {
    var ud = mesh && mesh.userData;
    if (!ud || !ud.__v100Phase2GlbRig || !ud.mixer) return false;

    /* BUG-VF4-02 FIX: Suppress duplicate unanimated entityGroup mount sibling & +0.68m double-lift! */
    if (mesh.parent && Array.isArray(mesh.parent.children)) {
      var sibs = mesh.parent.children;
      for (var si = 0; si < sibs.length; si++) {
        var ch = sibs[si];
        if (ch && ch !== mesh && ch.userData && ch.userData.mountId && !ch.userData.joints && !ch.userData.__v100Phase2GlbRig) {
          ch.visible = false;
        }
      }
    }
    if (mesh.position && Math.abs(mesh.position.y - 0.68) < 0.006) {
      mesh.position.y = 0;
    }

    var w = resolveLiveWorld();
    if (hero && hero.isLocal && w && w.zone === 'HOME' && typeof document !== 'undefined') {
      var dBtn = document.getElementById('dungeon-toggle-btn');
      if (dBtn && dBtn.textContent !== 'Courtyard') {
        dBtn.textContent = 'Courtyard';
      }
    }

    var stepDt = Math.min(0.06, Math.max(0.001, Number(dt) || 0.016));
    var vx = hero.vx !== undefined ? hero.vx : 0;
    var vz = hero.vz !== undefined ? hero.vz : 0;
    var spd = Math.hypot(vx, vz);

    var pg = typeof document !== 'undefined' ? document.getElementById('pregame-start-screen') : null;
    var pgOpen = !!(pg && !pg.classList.contains('hidden') && pg.style.display !== 'none');

    /* Lazily attach or swap mountRig on-demand if hero whistled a horse after rig creation */
    var wantMountId = (hero && hero.isLocal && hero.activeMountId) ? String(hero.activeMountId) : '';
    if (wantMountId && ud.builtMountId !== wantMountId && root.LFGModels && ud.pbrLibRef) {
      if (ud.mountRig && ud.mountRig.parent) ud.mountRig.parent.remove(ud.mountRig);
      var nextMnt = buildSculptedGlbHorseRig(THREE, ud.pbrLibRef, root.LFGModels, wantMountId) ||
                    root.LFGModels.buildOverlandMountRig(THREE, ud.pbrLibRef, wantMountId);
      if (nextMnt) {
        nextMnt.userData = nextMnt.userData || {};
        nextMnt.userData.__lfgIgnoreBounds = true;
        mesh.add(nextMnt);
      }
      ud.mountRig = nextMnt || null;
      ud.builtMountId = wantMountId;
    }

    var allowMountZone = !w || (!w.inCombat && (w.zone === 'CAMP' || w.zone === 'HOME'));
    var mounted = !!(ud.mountRig && !pgOpen && wantMountId && allowMountZone);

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
    verifyLiveRigScaleIfNeeded(THREE, mesh, ud);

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
      applyRootSpaceBoneDelta(THREE, B.chest,       PQ.chest,       0.08,  0.24,  0);
      applyRootSpaceBoneDelta(THREE, B.leftArm,     PQ.leftArm,    -0.88, -0.52,  0.22);
      applyRootSpaceBoneDelta(THREE, B.leftForeArm, PQ.leftForeArm,-0.58,  0,     0);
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
        applyRootSpaceBoneDelta(THREE, B.chest,    PQ.chest,    -0.16 * wp,  0.18 * wp,  0);
        applyRootSpaceBoneDelta(THREE, B.rightArm, PQ.rightArm, -1.25 * wp,  0.15 * wp, -0.18);
        applyRootSpaceBoneDelta(THREE, B.leftArm,  PQ.leftArm,  -0.95 * wp, -0.15 * wp,  0.18);
      } else if (act.mode === 'SKILL_RELEASE' || ws.skillCastAnimTimer > 0) {
        var rem = act.mode === 'SKILL_RELEASE' ? (act.timer / Math.max(0.08, act.total)) : (ws.skillCastAnimTimer / 0.32);
        var snap = Math.sin(Math.max(0, Math.min(1, 1.0 - rem)) * Math.PI);
        applyRootSpaceBoneDelta(THREE, B.chest,    PQ.chest,     0.18 * snap, -0.36 * snap,  0);
        applyRootSpaceBoneDelta(THREE, B.rightArm, PQ.rightArm, -1.22 * snap,  0.24 * snap, -0.12);
      } else if ((act.mode === 'LIGHT_ATTACK_RECOVERY' || act.mode === 'COMBO_1' || act.mode === 'COMBO_2' || act.mode === 'COMBO_3_HEAVY' || act.mode === 'FIST_LEFT' || act.mode === 'FIST_RIGHT') && act.timer > 0) {
        var ap = 1.0 - (act.timer / Math.max(0.10, act.total || 0.52));
        var sw = Math.sin(Math.min(1.0, ap * 1.35) * Math.PI);
        var step = act.comboStep || (act.mode === 'COMBO_2' || act.mode === 'FIST_LEFT' ? 2 : 1);
        var dir = (step === 2) ? 1 : -1;
        applyRootSpaceBoneDelta(THREE, B.chest, PQ.chest, 0.16 * sw, dir * 0.42 * sw, 0);
        if (act.mode === 'FIST_LEFT') {
          applyRootSpaceBoneDelta(THREE, B.leftArm, PQ.leftArm, -1.18 * sw, -0.22 * sw, 0.14);
        } else {
          applyRootSpaceBoneDelta(THREE, B.rightArm, PQ.rightArm, -1.24 * sw, dir * 0.38 * sw, -0.14);
        }
      } else if (wId !== 'bare_fists') {
        applyRootSpaceBoneDelta(THREE, B.rightArm,     PQ.rightArm,     isStaff ? -0.38 : -0.22, 0, -0.08);
        applyRootSpaceBoneDelta(THREE, B.rightForeArm, PQ.rightForeArm, isStaff ? -0.44 : -0.28, 0,  0);
        if (wId === 'sword_shield' || wId === 'dual_blades') {
          applyRootSpaceBoneDelta(THREE, B.leftArm,     PQ.leftArm,     -0.24, -0.12, 0.08);
          applyRootSpaceBoneDelta(THREE, B.leftForeArm, PQ.leftForeArm, -0.36,  0,    0);
        }
      }
    }

    if (ud.capeMesh) {
      ud.capeMesh.rotation.x = 0.16 + Math.min(0.42, spd * 0.065) + Math.sin(clockTime * 2.4) * 0.03;
    }
    return true;
  }

  function buildPhase2GlbMonsterRig(THREE, lib, Models, enemy, origBuildMonster) {
    if (lib) p2State.lastPbrLib = lib;
    var shape = (enemy && enemy.shape) || 'KNIGHT';
    if (shape === 'BEAST') {
      var beastOut = origBuildMonster.call(Models, THREE, lib, enemy);
      if (beastOut) {
        beastOut.userData = beastOut.userData || {};
        beastOut.userData.__v100MonsterTplKey = 'BEAST';
        beastOut.userData.pbrLibRef = lib || p2State.lastPbrLib;
      }
      return beastOut;
    }
    var monTplKey = resolveDesiredMonsterTplKey(shape);
    var tpl = monTplKey !== 'PROCEDURAL' ? p2State.templates[monTplKey] : null;
    if (!tpl || !THREE.SkeletonUtils) {
      var fbMon = origBuildMonster.call(Models, THREE, lib, enemy);
      if (fbMon) {
        fbMon.userData = fbMon.userData || {};
        fbMon.userData.__v100MonsterTplKey = 'PROCEDURAL';
        fbMon.userData.pbrLibRef = lib || p2State.lastPbrLib;
      }
      return fbMon;
    }

    var isCustomMonsterGlb = !!tpl.isCustomLocal;
    var donor = origBuildMonster.call(Models, THREE, lib, enemy);
    var s = Math.max(0.75, Math.min(1.65, Number(enemy && enemy.scale) || 1.0));
    var baseH = (DEFAULT_MANIFEST.monsters && DEFAULT_MANIFEST.monsters.humanoid && DEFAULT_MANIFEST.monsters.humanoid.height) || 1.92;
    var targetH = baseH * s;
    var widthMul = isCustomMonsterGlb ? 1.0 : ((shape === 'OGRE_BELL' || shape === 'EXECUTIONER') ? 1.20 : 1.04);

    var dLimbs = (donor.userData && donor.userData.limbs) || {};
    if (dLimbs.torso) dLimbs.torso.visible = false;
    if (dLimbs.legR) dLimbs.legR.visible = false;
    if (dLimbs.legL) dLimbs.legL.visible = false;
    if (dLimbs.armR) dLimbs.armR.visible = false;
    if (dLimbs.armL) dLimbs.armL.visible = false;
    if (dLimbs.head) dLimbs.head.visible = false;

    var monWrap = new THREE.Group();
    var cloned = THREE.SkeletonUtils.clone(tpl.scene);
    monWrap.add(cloned);
    donor.add(monWrap);

    var mixer = new THREE.AnimationMixer(cloned);
    var actions = mapClipsToActions(THREE, mixer, tpl.animations);
    fitClonedGlbToMetricHeight(THREE, monWrap, cloned, targetH, widthMul, tpl.faceRotY);

    var monCol = new THREE.Color((enemy && enemy.color) || '#7f1d1d');
    if (!isCustomMonsterGlb) {
      var monMat = Models.makePbrMat(THREE, (shape === 'CULTIST' || shape === 'MATRIARCH') ? lib.brocade : lib.plate, {
        color: monCol,
        metalness: (enemy && enemy.isBoss) ? 0.74 : 0.58,
        roughness: 0.34,
        envMapIntensity: 0.68,
        rimHex: 0xdc2626,
        rimStrength: 0.22
      });
      var boneArmorMat = Models.makePbrMat(THREE, lib.monsterHide, {
        color: 0x262228, metalness: 0.45, roughness: 0.48, envMapIntensity: 0.55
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
    } else {
      prepareCustomGlbMaterials(THREE, lib, Models, cloned, {
        tex: lib.plate,
        color: monCol,
        metalness: 0.58,
        roughness: 0.38
      }, null);
    }

    var boneMap = mapHumanoidBones(cloned);
    var sockHead  = createMetricBoneSocket(THREE, donor, boneMap.head);
    var sockChest = createMetricBoneSocket(THREE, donor, boneMap.chest);
    var sockHandR = createMetricBoneSocket(THREE, donor, boneMap.rightHand);
    var sockHandL = createMetricBoneSocket(THREE, donor, boneMap.leftHand);

    if (!isCustomMonsterGlb && sockHead && dLimbs.head) {
      var mHeadGrp = new THREE.Group();
      mHeadGrp.userData = { __lfgIgnoreBounds: true };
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
          dLimbs[wk].userData = dLimbs[wk].userData || {};
          dLimbs[wk].userData.__lfgIgnoreBounds = true;
          sockChest.add(dLimbs[wk]);
        }
      });
    }
    var harvestArmSocket = function (armShoulder, targetHandSock) {
      if (!armShoulder || !targetHandSock) return;
      armShoulder.traverse(function (ch) {
        if (ch.isGroup && Math.abs(ch.position.y + 0.34 * s) < 0.05 * s && ch.children.length > 0) {
          var wWrap = new THREE.Group();
          wWrap.userData = { __lfgIgnoreBounds: true };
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

    var parentQuats = captureParentRootQuats(THREE, donor, boneMap);

    donor.userData.__v100GlbMonster = true;
    donor.userData.__v100MonsterTplKey = monTplKey;
    donor.userData.pbrLibRef = lib || p2State.lastPbrLib;
    donor.userData.__liveScaleChecks = 0;
    donor.userData.targetHeight = targetH;
    donor.userData.widthMul = widthMul;
    donor.userData.faceRotY = tpl.faceRotY;
    donor.userData.modelWrap = monWrap;
    donor.userData.clonedScene = cloned;
    donor.userData.glbCloned = monWrap;
    donor.userData.mixer = mixer;
    donor.userData.actions = actions;
    donor.userData.boneMap = boneMap;
    donor.userData.sockets = { head: sockHead, chest: sockChest, rightHand: sockHandR, leftHand: sockHandL };
    donor.userData.parentQuats = parentQuats;
    return donor;
  }

  /* ==========================================================================
   * 5. TRI-LAYER GLSL MICRO-DETAIL TERRAIN SPLAT SHADER & 3D WIND GRASS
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
          var shade = 118 + ((r * 17 + c * 31) % 30);
          g.fillStyle = 'rgb(' + shade + ',' + (shade - 2) + ',' + (shade - 5) + ')';
          g.fillRect(x + 2, y + 2, cw - 4, ch - 4);
          g.strokeStyle = '#3c3a36';
          g.lineWidth = 2.2;
          g.strokeRect(x + 1.5, y + 1.5, cw - 3, ch - 3);
          g.fillStyle = 'rgba(255,255,255,0.12)';
          g.fillRect(x + 3, y + 3, cw - 7, 2);
        }
      }
    });

    var grass = mkDetail(function (g, S) {
      g.fillStyle = '#7c8276';
      g.fillRect(0, 0, S, S);
      for (var i = 0; i < 1100; i++) {
        var px = (i * 73) % S;
        var py = (i * 139) % S;
        var br = (i % 3 === 0) ? 148 : ((i % 3 === 1) ? 110 : 128);
        g.strokeStyle = 'rgb(' + (br - 8) + ',' + (br + 10) + ',' + (br - 14) + ')';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px + ((i % 5) - 2) * 2.2, py - 5 - (i % 4));
        g.stroke();
      }
    });

    var rock = mkDetail(function (g, S) {
      g.fillStyle = '#7e7e80';
      g.fillRect(0, 0, S, S);
      for (var y = 0; y < S; y += 6) {
        var v = 108 + ((y * 19) % 40);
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

    if (terrain && terrain.material && !terrain.material.__v100TriSplatApplied) {
      terrain.material.__v100TriSplatApplied = true;
      terrain.material.onBeforeCompile = function (shader) {
        shader.uniforms.uDetCobble = { value: det.cobble };
        shader.uniforms.uDetGrass  = { value: det.grass };
        shader.uniforms.uDetRock   = { value: det.rock };

        /* Unconditional Three.js r128 MeshStandardMaterial vertex chunks (never gated by USE_ENVMAP/SHADOWMAP) */
        shader.vertexShader =
          'varying vec3 vLfgWPos;\nvarying vec3 vLfgWNorm;\n' +
          shader.vertexShader
            .replace(
              '#include <beginnormal_vertex>',
              '#include <beginnormal_vertex>\n  vLfgWNorm = normalize(mat3(modelMatrix) * objectNormal);'
            )
            .replace(
              '#include <begin_vertex>',
              '#include <begin_vertex>\n  vLfgWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;'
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
              'diffuseColor.rgb *= clamp(dMix * 1.48, 0.58, 1.12);'
            ].join('\n')
          );
      };
      terrain.material.needsUpdate = true;
    }

    var OW = root.LFGOpenWorld;
    if (!OW || worldGroup.getObjectByName('LFG_V100_WindGrassInstanced')) return;
    var spec = (OW.REGION_SPECS && OW.REGION_SPECS[regionId]) || OW.REGION_SPECS.REG_01_ASHENHOLD_BASIN;

    var tuftGeo = new THREE.BufferGeometry();
    var verts = [];
    var norms = [];
    var cols = [];
    for (var b = 0; b < 3; b++) {
      var ang = (b / 3) * Math.PI + 0.2;
      var ca = Math.cos(ang) * 0.14, sa = Math.sin(ang) * 0.14;
      var leanX = Math.cos(ang + 1.1) * 0.12, leanZ = Math.sin(ang + 1.1) * 0.12;
      var h = 0.52 + (b % 2) * 0.14;
      verts.push(-ca, 0.0, -sa,  ca, 0.0, sa,  leanX, h, leanZ);
      norms.push(0, 0.85, 0.5,  0, 0.85, 0.5,  0, 1.0, 0);
      cols.push(0.50, 0.54, 0.46,  0.50, 0.54, 0.46,  0.94, 0.98, 0.84);
    }
    tuftGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    tuftGeo.setAttribute('normal',   new THREE.Float32BufferAttribute(norms, 3));
    tuftGeo.setAttribute('color',    new THREE.Float32BufferAttribute(cols, 3));

    var grassHex = (regionId === 'REG_02_QADIRAN_GLASS_WASTES') ? 0xb58f4d
                 : (regionId === 'REG_05_FJORD_SUN_PASS' ? 0x8fa69d
                 : (regionId === 'REG_04_REED_FEN_LOWLANDS' ? 0x366e42 : 0x4c7d36));

    var grassMat = new THREE.MeshStandardMaterial({
      color: grassHex,
      vertexColors: true,
      roughness: 0.84,
      metalness: 0.02,
      envMapIntensity: 0.45,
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
   * 6. PLAYER-TRACKING SOFT SHADOW FRUSTUM & OPTIONAL SUBTLE BLOOM COMPOSER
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

    var w = resolveLiveWorld();
    var lh = (w && w.getLocalHero) ? w.getLocalHero() : null;
    if (lh && sun.target) {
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
              p2State.bloomPass = new THREE.UnrealBloomPass(new THREE.Vector2(rw, rh), 0.14, 0.35, 0.95);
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
   * 7. INSTALL PHASE 2.2 HOOKS ON LFGModels, LFGWorld & QUICK MENU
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
      Models.version = '1.0.0-P2.3';
      Models.modelsVersion = '1.0.0-P2.3';

      Models.__v100OrigV086BuildHero = Models.buildHeroRig;
      var origSig = Models.computeEquipmentSignature;
      var origAnimHero = Models.animateHero;
      var origBuildMount = Models.buildOverlandMountRig;
      var origBuildMonster = Models.buildMonsterRig;
      var origAnimMonster = Models.animateMonster;

      Models.computeEquipmentSignature = function (entity, saveStore) {
        var mntKey = (entity && entity.isLocal) ? (entity.activeMountId || (saveStore && saveStore.profile && saveStore.profile.activeMountId) || '') : '';
        return origSig.call(this, entity, saveStore) + '|P2GLB:' + p2State.glbEpoch + '|MNT:' + mntKey;
      };

      Models.buildOverlandMountRig = function (THREE_arg, lib, mountId) {
        var glbHorse = buildSculptedGlbHorseRig(THREE_arg || T, lib, Models, mountId);
        if (glbHorse) return glbHorse;
        return origBuildMount.apply(this, arguments);
      };

      Models.buildHeroRig = function (THREE_arg, lib, entity, saveStore) {
        return buildPhase2GlbHeroRig(THREE_arg || T, lib, Models, entity, saveStore);
      };

      /* BUG-VF4-10 FIX: In-place hot-swap for 3D Town/Roadside NPCs & active enemyMeshes
       * spawned before custom Mixamo .GLBs (hero_*.glb / monster_knight.glb) finish downloading! */
      function maybeHotSwapNpcRigInPlace(mesh, hero) {
        if (!T || !mesh || !hero || hero.isLocal) return;
        var clsId = hero.classId || 'ironclad_vanguard';
        var wantKey = resolveDesiredHeroTplKey(clsId);
        if (wantKey === 'PROCEDURAL') return;
        var curKey = (mesh.userData && mesh.userData.__v100HeroTplKey) || 'PROCEDURAL';
        if (curKey === wantKey) return;

        /* Only hot-swap non-party NPC rigs in-place (party rigs hot-swap via eqSig in syncAndRender) */
        var isNpcRig = false;
        var savedPins = [];
        var npcIdTag = hero.id || '';
        mesh.traverse(function (ch) {
          if (ch && ch.userData && ch.userData.unitType === 'NPC') {
            isNpcRig = true;
            if (ch.userData.npcId) npcIdTag = ch.userData.npcId;
          }
        });
        if (!isNpcRig) return;

        var libRef = (mesh.userData && mesh.userData.pbrLibRef) || p2State.lastPbrLib;
        if (!libRef) return;

        for (var ci = 0; ci < mesh.children.length; ci++) {
          var kid = mesh.children[ci];
          if (kid && kid.isMesh && kid.geometry && kid.geometry.type === 'OctahedronGeometry') {
            savedPins.push(kid);
          }
        }

        var fresh = buildPhase2GlbHeroRig(T, libRef, Models, hero, p2State.saveStore);
        if (!fresh || !fresh.userData || !fresh.userData.__v100Phase2GlbRig) return;

        while (mesh.children.length > 0) {
          mesh.remove(mesh.children[0]);
        }
        while (fresh.children.length > 0) {
          mesh.add(fresh.children[0]);
        }
        for (var pi = 0; pi < savedPins.length; pi++) {
          mesh.add(savedPins[pi]);
        }
        mesh.traverse(function (ch) {
          if (ch && ch.userData && ch.userData.unitType === 'ALLY') {
            ch.userData.unitType = 'NPC';
            ch.userData.npcId = npcIdTag;
          }
        });
        mesh.userData = fresh.userData;
      }

      function maybeHotSwapMonsterRigInPlace(mesh, enemy) {
        if (!T || !mesh || !enemy) return;
        var shape = enemy.shape || 'KNIGHT';
        if (shape === 'BEAST') return;
        var wantKey = resolveDesiredMonsterTplKey(shape);
        if (wantKey === 'PROCEDURAL') return;
        var curKey = (mesh.userData && mesh.userData.__v100MonsterTplKey) || 'PROCEDURAL';
        if (curKey === wantKey) return;

        var libRef = (mesh.userData && mesh.userData.pbrLibRef) || p2State.lastPbrLib;
        if (!libRef) return;

        var fresh = buildPhase2GlbMonsterRig(T, libRef, Models, enemy, origBuildMonster);
        if (!fresh || !fresh.userData || !fresh.userData.__v100GlbMonster) return;

        while (mesh.children.length > 0) {
          mesh.remove(mesh.children[0]);
        }
        while (fresh.children.length > 0) {
          mesh.add(fresh.children[0]);
        }
        mesh.userData = fresh.userData;
      }

      Models.animateHero = function (mesh, hero, clockTime, dt) {
        maybeHotSwapNpcRigInPlace(mesh, hero);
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
        maybeHotSwapMonsterRigInPlace(mesh, enemy);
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
          verifyLiveRigScaleIfNeeded(T, mesh, ud);

          var castingTg = activeTelegraphs ? activeTelegraphs.find(function (tg) { return tg.bossId === enemy.id; }) : null;
          if (castingTg) {
            var hoist = Math.min(1.0, (castingTg.elapsed || 0) / Math.max(0.3, castingTg.windup || 1.0));
            applyRootSpaceBoneDelta(T, ud.boneMap.rightArm, ud.parentQuats.rightArm, -1.55 * hoist,  0.18, -0.15);
            applyRootSpaceBoneDelta(T, ud.boneMap.leftArm,  ud.parentQuats.leftArm,  -1.15 * hoist, -0.18,  0.15);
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
          var wCur = resolveLiveWorld();
          var regId = (wCur && wCur.currentRegionId) ||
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
          var wCur = resolveLiveWorld();
          var curReg = (wCur && wCur.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
          if (p2State.grassRegionBuilt !== curReg || !this.lastWorldGroup.getObjectByName('LFG_V100_WindGrassInstanced')) {
            enhanceOpenWorldTerrainAndGrass(TR, this.lastWorldGroup, curReg);
          }
        }

        updatePlayerTrackingSunShadows(TR, this.renderer, scene);
        ensureBloomComposerHooked(TR, this.renderer, scene, camera);

        return prevRenderFrame.apply(this, arguments);
      };
    }

    if (typeof document !== 'undefined') {
      var qRow = document.getElementById('v100-quick-bright-row');
      if (qRow && !document.getElementById('v100-bloom-toggle-btn')) {
        var bBtn = document.createElement('button');
        bBtn.type = 'button';
        bBtn.id = 'v100-bloom-toggle-btn';
        bBtn.className = 'btn';
        bBtn.style.cssText = 'font-size:10px;padding:5px 6px;';
        bBtn.textContent = 'Bloom: OFF (Crisp)';
        bBtn.addEventListener('click', function () {
          p2State.bloomEnabled = !p2State.bloomEnabled;
          bBtn.classList.toggle('primary', p2State.bloomEnabled);
          bBtn.textContent = p2State.bloomEnabled ? 'Bloom: SOFT' : 'Bloom: OFF (Crisp)';
        });
        qRow.appendChild(bBtn);
      }
    }
  }

  root.LFGPhase2NextGen = {
    version: '1.0.0-P2.3',
    state: p2State,
    DEFAULT_MANIFEST: DEFAULT_MANIFEST,
    preloadAllPhase2Glbs: preloadAllPhase2Glbs,
    computeTrueRenderedBounds: computeTrueRenderedBounds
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
