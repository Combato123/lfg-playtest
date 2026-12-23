/* ============================================================================
 * LOOKING FOR GROUP (LFG) - v1.0 STAGE 4 OVERLAND CAMPS & TELEGRAPHS, 6 3D ESTATES, 12 EMPORIUM PROPS & DECOR DOCK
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
    shadowConfigured: false,
    slashPool: [],
    slashGroup: null,
    chestsByRegion: {},
    chestsGroup: null,
    chestsBuiltRegion: null,
    nearChest: null,
    keenEyeBeacons: [],
    overlandTgSeq: 4000,
    estateAnimNodes: [],
    lastDecorDockSig: '',
    decorIconCache: {},
    hitstopUntilMs: 0,
    hitFlashTargets: []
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

  /*Stage 1A: Zero-Drift In-Place Root-Motion Stripper for Mixamo / Custom .GLB Clips
   * Projects Hips / Pelvis / Root / Armature .position tracks onto world-Up (+Y) in
   * parent-bone space so 100% of vertical stride bob is preserved while 100% of
   * horizontal X/Z forward root-motion snap-back drift is eliminated! */
  function stripHorizontalRootMotionFromClips(THREE, scene, animations, isQuadruped) {
    if (!THREE || !scene || !Array.isArray(animations) || animations.length === 0) return;
    scene.updateMatrixWorld(true);

    var boneLookup = {};
    var hipsNode = null;
    scene.traverse(function (n) {
      if (!n || !n.name) return;
      boneLookup[n.name] = n;
      var bare = n.name.replace(/^.*[:|]/, '');
      if (!boneLookup[bare]) boneLookup[bare] = n;
      if (!hipsNode && /(hips|pelvis)$/i.test(bare)) hipsNode = n;
    });

    var worldUp = new THREE.Vector3(0, 1, 0);
    var parentQuat = new THREE.Quaternion();
    var upInParent = new THREE.Vector3();

    for (var ci = 0; ci < animations.length; ci++) {
      var clip = animations[ci];
      if (!clip || !Array.isArray(clip.tracks) || clip.__lfgRootMotionStripped) continue;
      clip.__lfgRootMotionStripped = true;

      for (var ti = 0; ti < clip.tracks.length; ti++) {
        var tr = clip.tracks[ti];
        if (!tr || !tr.name || !tr.values || tr.values.length < 6) continue;
        if (tr.name.slice(-9) !== '.position') continue;

        var rawTarget = tr.name.slice(0, -9);
        var cleanTarget = rawTarget.replace(/^.*[|/]/, '');
        var cleanBare = cleanTarget.replace(/^.*:/, '');
        var isRootTrack = /(hips|pelvis|root|armature|character|mixamo)/i.test(cleanBare);
        if (!isRootTrack && !isQuadruped) continue;

        var targetObj = boneLookup[rawTarget] || boneLookup[cleanTarget] || boneLookup[cleanBare] || hipsNode || scene;
        if (targetObj && targetObj.parent) {
          targetObj.parent.getWorldQuaternion(parentQuat);
          upInParent.copy(worldUp).applyQuaternion(parentQuat.invert()).normalize();
        } else {
          upInParent.set(0, 1, 0);
        }

        var vals = tr.values;
        var itemSize = (typeof tr.getValueSize === 'function') ? tr.getValueSize() : 3;
        if (itemSize !== 3) continue;

        /* For quadrupeds, only strip if horizontal drift exceeds 0.30 units across clip */
        var x0 = vals[0], y0 = vals[1], z0 = vals[2];
        if (isQuadruped) {
          var maxHorizSq = 0;
          for (var qk = 3; qk < vals.length; qk += 3) {
            var qdx = vals[qk] - x0, qdy = vals[qk + 1] - y0, qdz = vals[qk + 2] - z0;
            var qv = qdx * upInParent.x + qdy * upInParent.y + qdz * upInParent.z;
            var qhx = qdx - upInParent.x * qv;
            var qhy = qdy - upInParent.y * qv;
            var qhz = qdz - upInParent.z * qv;
            var hSq = qhx * qhx + qhy * qhy + qhz * qhz;
            if (hSq > maxHorizSq) maxHorizSq = hSq;
          }
          if (maxHorizSq < 0.09) continue;
        }

        for (var k = 3; k < vals.length; k += 3) {
          var dx = vals[k] - x0;
          var dy = vals[k + 1] - y0;
          var dz = vals[k + 2] - z0;
          var vertComp = dx * upInParent.x + dy * upInParent.y + dz * upInParent.z;
          vals[k]     = x0 + upInParent.x * vertComp;
          vals[k + 1] = y0 + upInParent.y * vertComp;
          vals[k + 2] = z0 + upInParent.z * vertComp;
        }
      }
    }
  }

  /* Smart Expanded-Sphere Frustum Culling for Non-Local Rigs (Monsters, NPCs, Companions) */
  function configureRigFrustumCulling(THREE, rigRoot, clonedScene, keepAlwaysUnculled) {
    if (!THREE || !clonedScene) return;
    rigRoot.updateMatrixWorld(true);
    var vScale = new THREE.Vector3();
    clonedScene.traverse(function (n) {
      if (!(n.isMesh || n.isSkinnedMesh)) return;
      if (keepAlwaysUnculled) {
        n.frustumCulled = false;
        return;
      }
      n.getWorldScale(vScale);
      var minAxisScale = Math.max(0.0001, Math.min(Math.abs(vScale.x) || 1, Math.abs(vScale.y) || 1, Math.abs(vScale.z) || 1));
      var safeLocalRad = 3.6 / minAxisScale;
      if (n.geometry) {
        if (!n.geometry.boundingSphere) {
          n.geometry.computeBoundingSphere();
        }
        if (n.geometry.boundingSphere && n.geometry.boundingSphere.radius < safeLocalRad) {
          n.geometry.boundingSphere = new THREE.Sphere(
            n.geometry.boundingSphere.center ? n.geometry.boundingSphere.center.clone() : new THREE.Vector3(0, safeLocalRad * 0.25, 0),
            safeLocalRad
          );
        }
      }
      n.frustumCulled = true;
    });
  }

  function calibrateLoadedGltf(THREE, gltf, isQuadruped, isCustomLocal) {
    var scene = gltf.scene || (gltf.scenes && gltf.scenes[0]);
    if (!scene) return null;

    var animations = gltf.animations || [];
    stripHorizontalRootMotionFromClips(THREE, scene, animations, isQuadruped);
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
      phaseOffset: Math.random() * 6.28,
      __prevWorldX: (entity && Number.isFinite(entity.x)) ? entity.x : NaN,
      __prevWorldZ: (entity && Number.isFinite(entity.z)) ? entity.z : NaN,
      __smoothSpd: 0.0,
      __lastComboTrig: '',
      __mountSmoothY: NaN
    };
    configureRigFrustumCulling(THREE, rootGrp, clonedScene, !!(entity && entity.isLocal));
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
    var velSpd = Math.hypot(vx, vz);
    var curWX = hero._renderX !== undefined ? hero._renderX : (hero.x !== undefined ? hero.x : mesh.position.x);
    var curWZ = hero._renderZ !== undefined ? hero._renderZ : (hero.z !== undefined ? hero.z : mesh.position.z);
    var dispSpd = 0;
    if (Number.isFinite(ud.__prevWorldX) && Number.isFinite(ud.__prevWorldZ) && Number.isFinite(curWX) && Number.isFinite(curWZ)) {
      var stepMove = Math.hypot(curWX - ud.__prevWorldX, curWZ - ud.__prevWorldZ);
      if (stepMove < 3.5) {
        dispSpd = stepMove / stepDt;
      }
    }
    ud.__prevWorldX = curWX;
    ud.__prevWorldZ = curWZ;
    var rawSpd = Math.max(velSpd, dispSpd);
    if (!Number.isFinite(ud.__smoothSpd)) ud.__smoothSpd = 0;
    var dampRate = rawSpd > ud.__smoothSpd ? 14.0 : 9.5;
    ud.__smoothSpd += (rawSpd - ud.__smoothSpd) * Math.min(1.0, stepDt * dampRate);
    if (ud.__smoothSpd < 0.05) ud.__smoothSpd = 0;
    var spd = ud.__smoothSpd;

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
      if (mounted) {
        if (ud.mountRig.userData && ud.mountRig.userData.isPhase2GlbHorse && ud.mountRig.userData.mixer) {
          var hAct = ud.mountRig.userData.gallopAction;
          if (hAct) {
            hAct.setEffectiveTimeScale(spd > 0.30 ? Math.min(1.55, 0.48 + spd * 0.115) : 0.05);
          }
          ud.mountRig.userData.mixer.update(stepDt);
        }
        /* Smooth horse terrain slope pitch so galloping over hills feels grounded & fluid */
        var OWm = root.LFGOpenWorld;
        if (OWm && w && w.zone === 'CAMP' && typeof OWm.getWalkableSurfaceHeight === 'function') {
          var mReg = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
          var hYaw = hero.yaw || 0;
          var aheadY = OWm.getWalkableSurfaceHeight(mReg, curWX + Math.sin(hYaw) * 0.9, curWZ + Math.cos(hYaw) * 0.9);
          var behindY = OWm.getWalkableSurfaceHeight(mReg, curWX - Math.sin(hYaw) * 0.9, curWZ - Math.cos(hYaw) * 0.9);
          var targetPitch = Math.max(-0.32, Math.min(0.32, -Math.atan2(aheadY - behindY, 1.8) * 0.72));
          ud.mountRig.rotation.x += (targetPitch - (ud.mountRig.rotation.x || 0)) * Math.min(1.0, stepDt * 9.0);
        }
      } else {
        ud.mountRig.rotation.x = 0;
      }
    }

    /* STEP 8A FIX: Natural Slow-Walk Stride Weight & Ground-Matched TimeScale!
     * Brings walk pose weight to full 1.0 stride by 0.55 m/s (eliminating half-idle
     * stiff-knee tiptoeing) and scales walk playback down to 0.28x at slow thumbstick speeds. */
    var acts = ud.actions;
    var wIdle = 1.0, wWalk = 0.0, wRun = 0.0;
    if (!mounted && !pgOpen && spd > 0.07) {
      if (spd < 0.55) {
        var tSlow = (spd - 0.07) / 0.48;
        wWalk = tSlow * tSlow * (3.0 - 2.0 * tSlow);
        wIdle = 1.0 - wWalk;
      } else if (spd < 3.05) {
        wWalk = 1.0;
        wIdle = 0.0;
      } else {
        var tRun = Math.min(1.0, (spd - 3.05) / 1.95);
        wRun = tRun * tRun * (3.0 - 2.0 * tRun);
        wWalk = 1.0 - wRun;
        wIdle = 0.0;
      }
    }
    if (acts.idle) acts.idle.setEffectiveWeight(wIdle);
    if (acts.walk && acts.walk !== acts.idle) {
      acts.walk.setEffectiveWeight(wWalk);
      acts.walk.setEffectiveTimeScale(Math.max(0.28, Math.min(1.34, spd / 2.15)));
    }
    if (acts.run && acts.run !== acts.walk && acts.run !== acts.idle) {
      acts.run.setEffectiveWeight(wRun);
      acts.run.setEffectiveTimeScale(Math.max(0.72, Math.min(1.35, spd / 5.25)));
    }

    var inHitstop = !!(hero && hero.isLocal && Date.now() < p2State.hitstopUntilMs);
    ud.mixer.update(inHitstop ? (stepDt * 0.08) : stepDt);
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
        var trigKey = act.mode + ':' + step;
        if (ap < 0.36 && ud.__lastComboTrig !== trigKey) {
          ud.__lastComboTrig = trigKey;
          spawnWeaponSwingSlashVfx(THREE, mesh, hero, ud.classId, wId, step, dir);
        }
        applyRootSpaceBoneDelta(THREE, B.chest, PQ.chest, 0.16 * sw, dir * 0.42 * sw, 0);
        if (act.mode === 'FIST_LEFT') {
          applyRootSpaceBoneDelta(THREE, B.leftArm, PQ.leftArm, -1.18 * sw, -0.22 * sw, 0.14);
        } else {
          applyRootSpaceBoneDelta(THREE, B.rightArm, PQ.rightArm, -1.24 * sw, dir * 0.38 * sw, -0.14);
        }
        if (ap > 0.72) ud.__lastComboTrig = '';
      } else {
        ud.__lastComboTrig = '';
      }
      if (!hero.isBlocking && !(act.timer > 0) && wId !== 'bare_fists') {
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
    donor.userData.__prevWorldX = (enemy && Number.isFinite(enemy.x)) ? enemy.x : NaN;
    donor.userData.__prevWorldZ = (enemy && Number.isFinite(enemy.z)) ? enemy.z : NaN;
    donor.userData.__smoothSpd = 0.0;
    configureRigFrustumCulling(THREE, donor, cloned, false);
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
   * 6B. STAGE 1A: 3D WEAPON SLASH ARCS, ESO KEEN-EYE HARVEST PLUMES & 3D CHESTS
   * ========================================================================== */
  function spawnWeaponSwingSlashVfx(THREE, heroMesh, hero, clsId, weaponId, comboStep, dirSign) {
    var sc = p2State.mainScene;
    if (!THREE || !sc || !heroMesh) return;
    if (!p2State.slashGroup || p2State.slashGroup.parent !== sc) {
      p2State.slashGroup = new THREE.Group();
      p2State.slashGroup.name = 'LFG_V100_WeaponSlashGroup';
      sc.add(p2State.slashGroup);
    }

    var isCleric = (clsId === 'sanctum_cleric');
    var isLocal = !!(hero && hero.isLocal);
    if (!isLocal && p2State.slashPool.length > 10) return;

    var hx = heroMesh.position.x;
    var hy = heroMesh.position.y;
    var hz = heroMesh.position.z;
    var yaw = (hero && Number.isFinite(hero.yaw)) ? hero.yaw : heroMesh.rotation.y;

    if (isCleric) {
      /* DEC-007: Sanctum Cleric emits a purely restorative golden-emerald Sanctuary pulse (0.0 enemy dmg) */
      var haloGeo = new THREE.RingGeometry(0.45, 0.78, 28);
      haloGeo.rotateX(-Math.PI / 2);
      var haloMat = new THREE.MeshBasicMaterial({
        color: 0xfde047, transparent: true, opacity: 0.72,
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
      });
      var halo = new THREE.Mesh(haloGeo, haloMat);
      halo.position.set(hx, hy + 0.14, hz);
      p2State.slashGroup.add(halo);
      p2State.slashPool.push({ mesh: halo, age: 0, dur: 0.36, kind: 'CLERIC_RIPPLE' });
      return;
    }

    var hexMain = 0xfef08a;
    if (clsId === 'shadow_skirmisher') hexMain = (comboStep === 3) ? 0x4ade80 : 0x86efac;
    else if (clsId === 'arcane_magus') hexMain = (String(weaponId).indexOf('lightning') >= 0) ? 0x38bdf8 : 0xf97316;
    else hexMain = (comboStep === 3) ? 0xfacc15 : 0xfde68a;

    /* STEP 8A GAME-FEEL JUICE: 40ms Micro-Hitstop + Crimson/Gold Rim Flash on 3rd-Hit Combo Finishers!
     * (Strictly non-Cleric branch -- Sanctum Cleric returned above at 0.0 enemy damage per DEC-007.) */
    if (isLocal && comboStep === 3) {
      var wHit = resolveLiveWorld();
      if (wHit && Array.isArray(wHit.enemies)) {
        for (var hi = 0; hi < wHit.enemies.length; hi++) {
          var hen = wHit.enemies[hi];
          if (hen && hen.hp > 0 && Math.hypot((hen.x || 0) - hx, (hen.z || 0) - hz) <= 4.6) {
            p2State.hitstopUntilMs = Date.now() + 42;
            hen.__v100HitFlashUntilMs = Date.now() + 135;
            break;
          }
        }
      }
    }

    var radius = (comboStep === 3) ? 1.58 : 1.28;
    var arcSweep = (comboStep === 3) ? Math.PI * 1.18 : Math.PI * 0.88;
    var arcGeo = new THREE.RingGeometry(radius * 0.62, radius, 22, 1, -arcSweep * 0.5, arcSweep);
    arcGeo.rotateX(-Math.PI / 2);

    var arcMat = new THREE.MeshBasicMaterial({
      color: hexMain, transparent: true, opacity: isLocal ? 0.86 : 0.48,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    var slash = new THREE.Mesh(arcGeo, arcMat);
    slash.position.set(hx + Math.sin(yaw) * 0.42, hy + 1.06, hz + Math.cos(yaw) * 0.42);
    /* Rotate +Z forward and tilt slash plane dynamically by combo step */
    slash.rotation.order = 'YXZ';
    slash.rotation.y = yaw - Math.PI * 0.5;
    slash.rotation.z = (comboStep === 3) ? 0.08 : (dirSign * 0.34);
    slash.rotation.x = (comboStep === 2) ? -0.18 : 0.18;

    p2State.slashGroup.add(slash);
    p2State.slashPool.push({ mesh: slash, age: 0, dur: (comboStep === 3) ? 0.28 : 0.21, kind: 'SLASH', dir: dirSign });
  }

  function stepWeaponSlashPool(dt) {
    if (!p2State.slashGroup || p2State.slashPool.length === 0) return;
    for (var i = p2State.slashPool.length - 1; i >= 0; i--) {
      var s = p2State.slashPool[i];
      s.age += dt;
      var t = s.age / Math.max(0.05, s.dur);
      if (t >= 1.0) {
        p2State.slashGroup.remove(s.mesh);
        if (s.mesh.geometry) s.mesh.geometry.dispose();
        if (s.mesh.material) s.mesh.material.dispose();
        p2State.slashPool.splice(i, 1);
      } else if (s.kind === 'CLERIC_RIPPLE') {
        var sc = 1.0 + t * 2.1;
        s.mesh.scale.set(sc, 1, sc);
        s.mesh.material.opacity = 0.72 * (1.0 - t);
      } else {
        var grow = 0.88 + t * 0.38;
        s.mesh.scale.set(grow, 1, grow);
        s.mesh.rotation.y += (s.dir || 1) * dt * 4.8;
        s.mesh.material.opacity = 0.85 * (1.0 - t * t);
      }
    }
  }

  function hashChest(a, b, seed) {
    var n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041);
    n = (n ^ (n >>> 13)) >>> 0;
    n = Math.imul(n, 1274126177) >>> 0;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295.0;
  }

  function ensureRegionTreasureChests(regionId) {
    if (p2State.chestsByRegion[regionId]) return p2State.chestsByRegion[regionId];
    var OW = root.LFGOpenWorld;
    var spec = (OW && OW.REGION_SPECS && OW.REGION_SPECS[regionId]) || null;
    var seed = spec ? spec.seed : 101;
    var waterLv = spec ? spec.waterLevel : -1.35;
    var list = [];

    /* Chest 0: Guaranteed Roadside Outrider Cache near South Outskirts / Stone Bridge (-6.4, 39.0) */
    list.push({
      id: regionId + '_chest_0',
      label: 'Ironbound Outrider Chest',
      x: -6.4,
      z: 39.0,
      respawnAtMs: 0,
      openedAnim: 0,
      mesh: null,
      lidPivot: null,
      beacon: null
    });

    var angles = [0.72, 1.84, 2.96, 4.12, 5.24];
    for (var i = 0; i < angles.length; i++) {
      var ang = angles[i] + (hashChest(i, 31, seed) - 0.5) * 0.25;
      var rad = 36.0 + (i % 3) * 23.0 + hashChest(i, 32, seed) * 9.0;
      var cx = Math.cos(ang) * rad;
      var cz = Math.sin(ang) * rad;
      if (OW && spec) {
        var gy = OW.getTerrainHeight(regionId, cx, cz);
        if (gy < waterLv + 0.45) { cx *= 1.14; cz *= 1.14; }
      }
      list.push({
        id: regionId + '_chest_' + (i + 1),
        label: (i === 4) ? 'Gilded Reliquary Coffer' : 'Ironbound Treasure Chest',
        isGilded: (i === 4),
        x: cx,
        z: cz,
        respawnAtMs: 0,
        openedAnim: 0,
        mesh: null,
        lidPivot: null,
        beacon: null
      });
    }
    p2State.chestsByRegion[regionId] = list;
    return list;
  }

  function enhanceKeenEyeHarvestAndChests3D(THREE, worldGroup, regionId) {
    if (!THREE || !worldGroup) return;

    /* 1. Attach ESO Keen-Eye Shimmering Vertical Plumes + Floating Gems to Field Harvest Nodes */
    var nodesGrp = worldGroup.getObjectByName('LFG_V090_FieldHarvestNodes');
    if (nodesGrp && !nodesGrp.userData.__v100KeenEyeEnhanced) {
      nodesGrp.userData.__v100KeenEyeEnhanced = true;
      p2State.keenEyeBeacons = [];

      var OS = root.LFGOverlandSim;
      var nodeList = (OS && typeof OS.ensureRegionFieldNodes === 'function') ? OS.ensureRegionFieldNodes(regionId) : [];

      for (var ni = 0; ni < nodesGrp.children.length; ni++) {
        var nMesh = nodesGrp.children[ni];
        var ndMeta = nodeList[ni] || {};
        var kind = ndMeta.kind || (ni % 3 === 0 ? 'ORE' : (ni % 3 === 1 ? 'PLANT' : 'WOOD'));
        var glowHex = (kind === 'ORE') ? 0xf59e0b : ((kind === 'PLANT') ? 0x2dd4bf : 0xa3e635);

        var plume = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.34, 2.55, 12, 1, true),
          new THREE.MeshBasicMaterial({
            color: glowHex, transparent: true, opacity: 0.28,
            side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
          })
        );
        plume.position.y = 1.32;

        var ring = new THREE.Mesh(
          new THREE.RingGeometry(0.56, 0.72, 22),
          new THREE.MeshBasicMaterial({
            color: glowHex, transparent: true, opacity: 0.52,
            side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
          })
        );
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.05;

        var spark = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.14, 0),
          new THREE.MeshBasicMaterial({ color: glowHex })
        );
        spark.position.y = 1.65;

        nMesh.add(plume, ring, spark);
        p2State.keenEyeBeacons.push({ nMesh: nMesh, plume: plume, spark: spark, phase: ni * 1.1 });
      }
    }

    /* 2. Build 6 Interactive 3D Ironbound Overland Treasure Chests */
    if (!worldGroup.getObjectByName('LFG_V100_OverlandChestsGroup')) {
      var OW = root.LFGOpenWorld;
      var chests = ensureRegionTreasureChests(regionId);
      var cGrp = new THREE.Group();
      cGrp.name = 'LFG_V100_OverlandChestsGroup';

      var oakMat = new THREE.MeshStandardMaterial({ color: 0x4a2c16, roughness: 0.72, metalness: 0.10 });
      var ironMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.38, metalness: 0.82 });
      var goldMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, emissive: 0xb45309, emissiveIntensity: 0.35, roughness: 0.25, metalness: 0.88 });

      for (var ci = 0; ci < chests.length; ci++) {
        var ch = chests[ci];
        var gy = (OW && typeof OW.getWalkableSurfaceHeight === 'function')
          ? OW.getWalkableSurfaceHeight(regionId, ch.x, ch.z)
          : 0;
        var rootC = new THREE.Group();
        rootC.position.set(ch.x, gy, ch.z);
        rootC.rotation.y = Math.atan2(-ch.x, -ch.z);

        var box = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.50, 0.60), oakMat);
        box.position.y = 0.25;
        box.castShadow = true;
        box.receiveShadow = true;

        var bandL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.52, 0.64), ch.isGilded ? goldMat : ironMat);
        bandL.position.set(-0.28, 0.26, 0);
        var bandR = bandL.clone();
        bandR.position.x = 0.28;
        var lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.20, 0.06), goldMat);
        lockPlate.position.set(0, 0.34, 0.31);

        var lidPivot = new THREE.Group();
        lidPivot.position.set(0, 0.50, -0.28);
        var lidBox = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.22, 0.62), oakMat);
        lidBox.position.set(0, 0.11, 0.28);
        lidBox.castShadow = true;
        var lidTrim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.06, 0.64), ch.isGilded ? goldMat : ironMat);
        lidTrim.position.set(0, 0.03, 0.28);
        lidPivot.add(lidBox, lidTrim);

        var beacon = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.44, 3.1, 14, 1, true),
          new THREE.MeshBasicMaterial({
            color: ch.isGilded ? 0xfde047 : 0xfbbf24, transparent: true, opacity: 0.34,
            side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
          })
        );
        beacon.position.y = 1.65;

        rootC.add(box, bandL, bandR, lockPlate, lidPivot, beacon);
        ch.mesh = rootC;
        ch.lidPivot = lidPivot;
        ch.beacon = beacon;
        cGrp.add(rootC);
      }

      worldGroup.add(cGrp);
      p2State.chestsGroup = cGrp;
      p2State.chestsBuiltRegion = regionId;
    }
  }

  function unsealOverlandTreasureChest(chest) {
    var w = resolveLiveWorld();
    var ss = (w && w.saveStore) || p2State.saveStore;
    if (!chest || !w || !ss || !ss.profile) return false;
    var nowMs = Date.now();
    if (nowMs < (chest.respawnAtMs || 0)) return false;

    chest.respawnAtMs = nowMs + 120000; /* 2-minute chest respawn */
    chest.openedAnim = 1.0;

    var p = ss.profile;
    var cid = p.activeClassId || 'ironclad_vanguard';
    var cp = ss.getClassProgress ? ss.getClassProgress(cid) : { level: 1 };
    var lv = Math.max(1, (cp && cp.level) || 1);
    var goldAmt = (chest.isGilded ? 65 : 35) + lv * 8;
    var xpAmt = (chest.isGilded ? 85 : 48) + lv * 6;

    p.gold = (Number(p.gold) || 0) + goldAmt;
    p.aetherIronOre = (Number(p.aetherIronOre) || 0) + 2;
    p.resonantCatalysts = (Number(p.resonantCatalysts) || 0) + 1;
    if (typeof ss.grantClassXp === 'function') ss.grantClassXp(cid, xpAmt);

    var slots = ['HEAD', 'SHOULDERS', 'CHEST', 'BREECHES', 'SHOES'];
    var eqMap = (p.equippedArmor && p.equippedArmor[cid]) || {};
    var missing = slots.filter(function (sl) { return !eqMap[sl] || eqMap[sl].isRagtag || eqMap[sl].rarity === 'RAGTAG_WORN'; });
    var pickSl = missing.length > 0 ? missing[Math.floor(Math.random() * missing.length)] : slots[Math.floor(Math.random() * slots.length)];
    var rar = (chest.isGilded || Math.random() < 0.35) ? 'EPIC_PURPLE' : 'RARE_BLUE';
    var slotTitles = { HEAD: 'Greathelm', SHOULDERS: 'Pauldrons', CHEST: 'Brigandine', BREECHES: 'Greaves', SHOES: 'Sabatons' };
    var itemTitle = (chest.isGilded ? 'Sovereign Coffer ' : 'Outrider Cache ') + slotTitles[pickSl];

    var dropItem = {
      id: 'chest_arm_' + nowMs + '_' + Math.floor(Math.random() * 999),
      itemId: 'chest_arm_' + nowMs + '_' + Math.floor(Math.random() * 999),
      slot: pickSl,
      kind: 'ARMOR',
      classId: cid,
      requiredClassId: cid,
      setTier: 'OVERLAND',
      tier: 'OVERLAND',
      biomeThemeId: 'ASHENHOLD_RELIQUARY',
      name: itemTitle,
      itemName: itemTitle,
      rarity: rar,
      itemLevel: lv,
      atk: (rar === 'EPIC_PURPLE' ? 16 : 12) + lv * 2,
      atkBonus: (rar === 'EPIC_PURPLE' ? 16 : 12) + lv * 2,
      def: (rar === 'EPIC_PURPLE' ? 24 : 18) + lv * 3,
      defBonus: (rar === 'EPIC_PURPLE' ? 24 : 18) + lv * 3,
      hpBonus: (rar === 'EPIC_PURPLE' ? 65 : 48) + lv * 16
    };
    if (root.LFGQaGrindFixV091 && typeof root.LFGQaGrindFixV091.normalizeSingleRelicItem === 'function') {
      root.LFGQaGrindFixV091.normalizeSingleRelicItem(dropItem, cid);
    }
    if (!Array.isArray(p.inventory)) p.inventory = [];
    p.inventory.unshift(dropItem);

    if (w.callbacks && typeof w.callbacks.onLoot === 'function') {
      try { w.callbacks.onLoot({ item: dropItem, items: [dropItem] }); } catch (_) {}
    }
    if (w.callbacks && typeof w.callbacks.onFct === 'function') {
      w.callbacks.onFct({ x: chest.x, y: 1.5, z: chest.z, text: '+' + goldAmt + 'g  [' + itemTitle + ' Lv.' + lv + ']', color: '#fde047' });
    }
    ss.save();

    if (typeof document !== 'undefined') {
      var toast = document.getElementById('combat-toast');
      if (toast) {
        toast.textContent = 'Unsealed ' + chest.label + ': [' + itemTitle + ' Lv.' + lv + '] +' + goldAmt + 'g +' + xpAmt + ' XP!';
        toast.style.display = 'block';
      }
    }
    return true;
  }

  function stepKeenEyeAndTreasureChests(dt, clockSec) {
    var w = resolveLiveWorld();
    if (!w || w.zone !== 'CAMP' || w.pausedByStartMenu) {
      p2State.nearChest = null;
      return;
    }
    var lh = w.getLocalHero ? w.getLocalHero() : null;
    var hx = lh ? (lh.x || 0) : 0;
    var hz = lh ? (lh.z || 0) : 0;

    /* Animate Keen-Eye Harvest Plumes (fade cleanly beyond 38m so distant skyline stays crisp) */
    for (var bi = 0; bi < p2State.keenEyeBeacons.length; bi++) {
      var kb = p2State.keenEyeBeacons[bi];
      if (!kb || !kb.nMesh || !kb.nMesh.visible) continue;
      var distN = Math.hypot(kb.nMesh.position.x - hx, kb.nMesh.position.z - hz);
      var vis = distN <= 40.0;
      kb.plume.visible = vis;
      kb.spark.visible = vis;
      if (vis) {
        var fade = Math.max(0.08, 1.0 - (distN / 40.0));
        kb.plume.material.opacity = (0.20 + Math.sin(clockSec * 3.1 + kb.phase) * 0.08) * fade;
        kb.spark.position.y = 1.45 + Math.sin(clockSec * 2.6 + kb.phase) * 0.22;
        kb.spark.rotation.y = clockSec * 2.2;
      }
    }

    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    var chests = p2State.chestsByRegion[regId] || [];
    var nowMs = Date.now();
    var bestChest = null;
    var bestDist = 3.35;

    for (var ci = 0; ci < chests.length; ci++) {
      var ch = chests[ci];
      if (!ch || !ch.mesh) continue;
      var ready = (nowMs >= (ch.respawnAtMs || 0));
      if (ready) {
        ch.mesh.visible = true;
        if (ch.lidPivot) ch.lidPivot.rotation.x = 0;
        if (ch.beacon) {
          var dc = Math.hypot(ch.x - hx, ch.z - hz);
          ch.beacon.visible = (dc <= 48.0);
          if (ch.beacon.visible) {
            ch.beacon.material.opacity = (0.26 + Math.sin(clockSec * 3.6 + ci) * 0.09) * Math.max(0.15, 1.0 - dc / 48.0);
          }
          if (!w.inCombat && dc < bestDist) {
            bestDist = dc;
            bestChest = ch;
          }
        }
      } else {
        if (ch.beacon) ch.beacon.visible = false;
        if (ch.lidPivot) {
          ch.lidPivot.rotation.x += (-1.18 - ch.lidPivot.rotation.x) * Math.min(1.0, dt * 8.5);
        }
        /* Hide empty chest 6s after opening until respawn completes */
        ch.mesh.visible = ((ch.respawnAtMs - nowMs) > 114000);
      }
    }
    p2State.nearChest = bestChest;
  }

  /* ==========================================================================
   * 7. INSTALL PHASE 2.2 HOOKS ON LFGModels, LFGWorld & QUICK MENU
   * ========================================================================== */
  
  /* ==========================================================================
   * 8. STAGE 4: DENSE OVERLAND CAMPS & TELEGRAPHS, 6 DISTINCT 3D REGIONAL
   *    ESTATES, +12 ARTISAN EMPORIUM PROPS & VISUAL OWNED DECOR DOCK
   * ========================================================================== */
  var STAGE4_NEW_FURNISHINGS = [
    {
      furnId: 'BLACKSMITH_RUNE_ANVIL',
      label: 'Songsmith Master Rune-Anvil',
      desc: 'Heavy horned living-iron anvil set upon an oak block with a glowing ingot and smithing hammer.',
      tier: 'EARNABLE', stampCost: 1, baseSchmeckles: 0, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 0.75, hz: 0.55
    },
    {
      furnId: 'WEAPON_ARMORY_RACK',
      label: 'Watch-Captain Steel Weapon Rack',
      desc: 'Carved oak military rack displaying polished broadswords, a winged halberd, and an Ashenhold kite shield.',
      tier: 'EARNABLE', stampCost: 1, baseSchmeckles: 0, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 0.95, hz: 0.48
    },
    {
      furnId: 'OAK_TAVERN_BARREL_COUNTER',
      label: 'Ashenhold Hearth-Mead Bar & Casks',
      desc: 'Sturdy tavern counter stocked with iron-hooped mead casks and brass tankards for party celebrations.',
      tier: 'EARNABLE', stampCost: 1, baseSchmeckles: 0, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 1.25, hz: 0.65
    },
    {
      furnId: 'ROYAL_FOUR_POSTER_BED',
      label: 'Sovereign Canopy Four-Poster Bed',
      desc: 'Monumental carved walnut four-poster bed draped in crimson velvet curtains and gold-leaf bolsters.',
      tier: 'SIGNATURE', stampCost: 0, baseSchmeckles: 180, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 1.25, hz: 1.45
    },
    {
      furnId: 'GRAND_LIBRARY_BOOKCASE',
      label: 'Qamarid Illuminated Tome Bookcase',
      desc: 'Tall arched scholar bookcase filled with gilded Six Lands chronicles, scrolls, and a brass reading candle.',
      tier: 'ARTISAN', stampCost: 0, baseSchmeckles: 140, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 1.05, hz: 0.45
    },
    {
      furnId: 'ALCHEMY_APOTHECARY_BENCH',
      label: 'Reedhaven Alembic Alchemy Table',
      desc: 'Botanist workbench bubbling with emerald and cerulean glass retorts, mortar, and glowing Briar-Flax phials.',
      tier: 'ARTISAN', stampCost: 0, baseSchmeckles: 150, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 1.10, hz: 0.62
    },
    {
      furnId: 'GILDED_THRONE_DAIS',
      label: 'Highward Sovereign Throne & Dais',
      desc: 'Stepped marble dais crowned with a high-backed gilded cathedral throne and crimson velvet runner.',
      tier: 'MASTERPIECE', stampCost: 0, baseSchmeckles: 220, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 1.10, hz: 1.10
    },
    {
      furnId: 'CELESTIAL_GLOBE_STAND',
      label: 'Thalassa Navigator Celestial Globe',
      desc: 'Polished brass meridian cradle housing a rotating sapphire globe of the Six Lands and outer seas.',
      tier: 'SIGNATURE', stampCost: 0, baseSchmeckles: 160, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 0.68, hz: 0.68
    },
    {
      furnId: 'QADIRAN_FOUNTAIN_BASIN',
      label: 'Oasis Mosaic Tiered Fountain',
      desc: 'Octagonal saffron-and-turquoise mosaic courtyard fountain with three cascading water bowls.',
      tier: 'MASTERPIECE', stampCost: 0, baseSchmeckles: 200, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 1.28, hz: 1.28
    },
    {
      furnId: 'FROSTBRIDGE_AURORA_CHANDELIER',
      label: 'Rime-Crystal Standing Chandelier',
      desc: 'Arched wrought-iron candelabra tree suspending five glowing Frostbridge aurora ice-prisms.',
      tier: 'SIGNATURE', stampCost: 0, baseSchmeckles: 190, seasonTag: 'SOLSTICE', interactiveKind: 'NONE', isBundle: false, hx: 0.78, hz: 0.78
    },
    {
      furnId: 'STEPPE_FULGURITE_TOTEM',
      label: 'Kurgan Storm-Coil Obelisk',
      desc: 'Carved Ward-Salt obelisk encircled by levitating copper fulgurite rings crackling with storm light.',
      tier: 'MASTERPIECE', stampCost: 0, baseSchmeckles: 210, seasonTag: 'YEAR_ROUND', interactiveKind: 'REST_HEARTH', isBundle: false, hx: 0.76, hz: 0.76
    },
    {
      furnId: 'WORLD_TREE_BONSAI_SHRINE',
      label: 'Silverwood Zen Bonsai Pedestal',
      desc: 'Sculpted goldenwood bonsai shrine with luminous emerald foliage and a tranquil stone lantern.',
      tier: 'SIGNATURE', stampCost: 0, baseSchmeckles: 170, seasonTag: 'YEAR_ROUND', interactiveKind: 'NONE', isBundle: false, hx: 0.82, hz: 0.82
    }
  ];

  function escS4(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .split('"').join('&quot;');
  }

  function injectStage4Styles() {
    if (typeof document === 'undefined' || !document.head || document.getElementById('lfg-v100-stage4-styles')) return;
    var st = document.createElement('style');
    st.id = 'lfg-v100-stage4-styles';
    st.textContent = [
      '#furniture-studio-bar {',
      '  width: min(860px, 96vw) !important; padding: 8px 11px !important; gap: 6px !important;',
      '  background: linear-gradient(180deg, rgba(16,14,30,0.96), rgba(10,8,20,0.98)) !important;',
      '  box-shadow: 0 10px 28px rgba(0,0,0,0.85) !important;',
      '}',
      '#v100-furn-owned-dock {',
      '  display: flex; flex-direction: column; gap: 4px;',
      '  padding-bottom: 6px; border-bottom: 1px solid rgba(212,175,55,0.28);',
      '}',
      '#v100-furn-dock-ribbon {',
      '  display: flex; gap: 6px; overflow-x: auto; padding: 2px 2px 4px 2px;',
      '  scrollbar-width: thin;',
      '}',
      '.v100-dock-card {',
      '  flex: 0 0 auto; width: 142px; display: flex; align-items: center; gap: 6px;',
      '  background: rgba(22, 19, 42, 0.94); border: 1px solid rgba(212,175,55,0.42);',
      '  border-radius: 8px; padding: 4px 6px;',
      '}',
      '.v100-dock-card.depleted { opacity: 0.52; border-color: rgba(148,163,184,0.25); }',
      '.v100-dock-thumb {',
      '  width: 32px; height: 32px; border-radius: 6px; object-fit: cover; flex-shrink: 0;',
      '  background: radial-gradient(circle, #2e2658, #0f0d1e); border: 1px solid rgba(250,204,21,0.45);',
      '}',
      '.v100-dock-place-btn {',
      '  background: linear-gradient(135deg, #065f46, #047857); color: #ecfdf5;',
      '  border: 1px solid #6ee7b7; border-radius: 5px; padding: 2px 6px;',
      '  font-size: 8.8px; font-weight: 900; cursor: pointer; margin-top: 2px;',
      '}',
      '.v100-dock-place-btn:disabled { opacity: 0.4; cursor: not-allowed; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* --------------------------------------------------------------------------
   * 8A. EXPANDED OVERLAND MONSTER CAMPS (15 CAMPS + 2 FIELD BOSSES / 55S) &
   *     TERRAIN-GROUNDED HEAVY-ATTACK CRIMSON TELEGRAPHS
   * -------------------------------------------------------------------------- */
  function installDenseOverlandCampsAndTelegraphs() {
    var OS = root.LFGOverlandSim;
    var Eng = root.LFGEngine;

    if (OS && typeof OS.ensureRegionMonsterCamps === 'function' && !OS.__v100DenseCampsPatched) {
      OS.__v100DenseCampsPatched = true;
      /* Clear initial 9-camp cache so all 6 regions immediately populate 17 lively encounter sites! */
      if (OS.state && OS.state.campsByRegion) {
        OS.state.campsByRegion = {};
      }
      var origEnsureCamps = OS.ensureRegionMonsterCamps;
      OS.ensureRegionMonsterCamps = function (regionId) {
        var camps = origEnsureCamps.call(this, regionId);
        if (!Array.isArray(camps) || camps.__v100Expanded) return camps;
        camps.__v100Expanded = true;

        var OW = root.LFGOpenWorld;
        var spec = (OW && OW.REGION_SPECS && OW.REGION_SPECS[regionId]) || null;
        var seed = spec ? spec.seed : 101;
        var waterLv = spec ? spec.waterLevel : -1.35;

        /* Upgrade existing camps to 2-3 monsters so packs feel fuller */
        for (var c0 = 1; c0 < camps.length; c0++) {
          if (!camps[c0].isMiniBoss && camps[c0].packSize < 3 && (c0 % 2 === 1)) {
            camps[c0].packSize = 3;
          }
        }

        /* Add 7 Additional Outer-Field, Ridge, Ruin & Riverbank Monster Camps (Camps 9..15) */
        var extraAngles = [0.18, 0.84, 1.62, 2.38, 3.24, 4.06, 4.92, 5.76];
        for (var i = 0; i < extraAngles.length && camps.length < 16; i++) {
          var ang = extraAngles[i] + (hashChest(i + 31, 41, seed) - 0.5) * 0.22;
          var rad = (i % 2 === 0) ? (52.0 + hashChest(i, 43, seed) * 18.0) : (82.0 + hashChest(i, 47, seed) * 24.0);
          var cx = Math.cos(ang) * rad;
          var cz = Math.sin(ang) * rad;
          if (OW && spec) {
            if (OW.getRoadDistance(spec, cx, cz) < 5.0) {
              cx += Math.cos(ang + 1.57) * 8.5;
              cz += Math.sin(ang + 1.57) * 8.5;
            }
            var hy = OW.getTerrainHeight(regionId, cx, cz);
            if (hy < waterLv + 0.55) continue;
          }
          if (Math.hypot(cx, cz) < 35.0) continue; /* Strictly outside 25.5m Capital Sanctuary */
          camps.push({
            idx: camps.length,
            campId: regionId + '_camp_s4_' + camps.length,
            cx: Math.max(-112, Math.min(112, cx)),
            cz: Math.max(-112, Math.min(112, cz)),
            packSize: (i % 3 === 0) ? 4 : 3,
            isStarterPack: false,
            isMiniBoss: false,
            respawnAtMs: 0,
            spawnedIds: []
          });
        }

        /* Add a 2nd Roaming Territory Field Boss in the Southeast / East Wilds! */
        var b2x = 64.0, b2z = 36.0;
        if (OW && spec && OW.getTerrainHeight(regionId, b2x, b2z) < waterLv + 0.5) {
          b2x = 58.0; b2z = -48.0;
        }
        camps.push({
          idx: camps.length,
          campId: regionId + '_camp_miniboss_east',
          cx: b2x,
          cz: b2z,
          packSize: 1,
          isStarterPack: false,
          isMiniBoss: true,
          respawnAtMs: 0,
          spawnedIds: []
        });

        return camps;
      };
    }

    /* Hook CombatWorld.prototype.step for 55s Camp Respawns & Overland Heavy Attack Crimson Telegraphs! */
    var CWP = Eng && Eng.CombatWorld && Eng.CombatWorld.prototype;
    if (CWP && !CWP.__v100Stage4TelegraphsHooked) {
      CWP.__v100Stage4TelegraphsHooked = true;
      var prevStep = CWP.step || CWP.stepTick;
      var wrappedStep = function (dt) {
        var res = prevStep.apply(this, arguments);
        stepOverlandCampCadenceAndTelegraphs(this, dt);
        return res;
      };
      if (CWP.step) CWP.step = wrappedStep;
      else CWP.stepTick = wrappedStep;
    }
  }

  function stepOverlandCampCadenceAndTelegraphs(world, rawDt) {
    if (!world || world.pausedByStartMenu) return;
    if (world.zone !== 'CAMP') {
      /* Clean up any overland telegraphs if player transitioned into Dungeon or Home */
      if (Array.isArray(world.telegraphs)) {
        world.telegraphs = world.telegraphs.filter(function (t) { return !t.__v100OverlandTg; });
      }
      return;
    }

    var dt = Math.min(0.08, Math.max(0.016, Number(rawDt) || 0.05));
    var nowMs = Date.now();
    var regId = world.currentRegionId || 'REG_01_ASHENHOLD_BASIN';

    /* 1. Tighten depleted Overland Camp Respawn Timers from 90s -> 55s */
    var OS = root.LFGOverlandSim;
    if (OS && OS.state && OS.state.campsByRegion && Array.isArray(OS.state.campsByRegion[regId])) {
      var camps = OS.state.campsByRegion[regId];
      for (var ci = 0; ci < camps.length; ci++) {
        if (camps[ci].respawnAtMs > nowMs + 55000) {
          camps[ci].respawnAtMs = nowMs + 55000;
        }
      }
    }

    var lh = world.getLocalHero ? world.getLocalHero() : null;
    if (!lh || lh.hp <= 0 || !Array.isArray(world.enemies)) return;
    if (!Array.isArray(world.telegraphs)) world.telegraphs = [];

    /* 2. Spawn Periodic Overland Heavy-Attack Crimson Telegraphs on Aggroed Monsters & Field Bosses */
    var activeOwTgs = 0;
    var casterHasTg = {};
    for (var ti = 0; ti < world.telegraphs.length; ti++) {
      var ct = world.telegraphs[ti];
      if (ct && ct.__v100OverlandTg) {
        activeOwTgs++;
        if (ct.casterId) casterHasTg[ct.casterId] = true;
      }
    }

    for (var ei = 0; ei < world.enemies.length; ei++) {
      var en = world.enemies[ei];
      if (!en || !en.__v090Overland || !en.__v090Aggroed || en.hp <= 0) continue;
      if ((en.toppledTimer || 0) > 0) continue;

      if (en.__v100HeavyCd === undefined) {
        en.__v100HeavyCd = en.isBoss ? 1.85 : (2.15 + (ei % 3) * 0.95);
      }
      en.__v100HeavyCd -= dt;
      if (en.__v100HeavyCd > 0 || casterHasTg[en.id] || activeOwTgs >= 3) continue;

      var dx = (lh.x || 0) - (en.x || 0);
      var dz = (lh.z || 0) - (en.z || 0);
      var dist = Math.hypot(dx, dz);
      var triggerRange = en.isBoss ? 8.8 : 6.6;
      if (dist > triggerRange) continue;

      en.__v100HeavyCd = en.isBoss ? 5.25 : 6.35;
      var aimYaw = Math.atan2(dx, dz);
      en.yaw = aimYaw;

      var arch = String(en.archetypeId || '');
      var tgObj;
      if (en.isBoss) {
        var useDonut = ((en.__v100BossCycle = (en.__v100BossCycle || 0) + 1) % 2 === 0);
        tgObj = useDonut ? {
          id: 'ow_tg_' + (++p2State.overlandTgSeq),
          casterId: en.id,
          bossId: en.id,
          label: 'Ring of Ruin (Step Inside Green Eye!)',
          shape: 'SAFE_INNER_DONUT',
          x: en.x || 0, z: en.z || 0,
          innerRadius: 2.8, outerRadius: 7.8,
          windup: 1.65, elapsed: 0,
          requiresBlock: true, interruptible: false,
          __v100OverlandTg: true
        } : {
          id: 'ow_tg_' + (++p2State.overlandTgSeq),
          casterId: en.id,
          bossId: en.id,
          label: 'Sovereign Earthshatter Slam',
          shape: 'CIRCLE',
          x: en.x || 0, z: en.z || 0,
          radius: 5.4,
          windup: 1.50, elapsed: 0,
          requiresBlock: true, interruptible: true,
          __v100OverlandTg: true
        };
      } else if (arch.indexOf('cultist') >= 0 || arch.indexOf('vespera') >= 0) {
        tgObj = {
          id: 'ow_tg_' + (++p2State.overlandTgSeq),
          casterId: en.id,
          label: 'Aether Cinder Burst',
          shape: 'CIRCLE',
          x: lh.x || 0, z: lh.z || 0,
          originX: en.x || 0, originZ: en.z || 0,
          isProjectileLob: true,
          radius: 3.4,
          windup: 1.40, elapsed: 0,
          requiresBlock: false, interruptible: true,
          __v100OverlandTg: true
        };
      } else {
        tgObj = {
          id: 'ow_tg_' + (++p2State.overlandTgSeq),
          casterId: en.id,
          label: 'Heavy Raider Cleave',
          shape: 'CONE',
          x: en.x || 0, z: en.z || 0,
          yaw: aimYaw,
          range: 5.2, angleDeg: 74,
          windup: 1.32, elapsed: 0,
          requiresBlock: true, interruptible: true,
          __v100OverlandTg: true
        };
      }

      world.telegraphs.push(tgObj);
      activeOwTgs++;
      casterHasTg[en.id] = true;
    }

    /* 3. Advance & Resolve Overland Heavy Telegraphs (Dodge / Active Block / Posture Stagger Counterplay!) */
    for (var k = world.telegraphs.length - 1; k >= 0; k--) {
      var tg = world.telegraphs[k];
      if (!tg || !tg.__v100OverlandTg) continue;

      var caster = null;
      for (var m = 0; m < world.enemies.length; m++) {
        if (world.enemies[m] && world.enemies[m].id === tg.casterId) { caster = world.enemies[m]; break; }
      }
      if (!caster || caster.hp <= 0 || (caster.toppledTimer || 0) > 0) {
        if (caster && caster.hp > 0 && (caster.toppledTimer || 0) > 0 && world.callbacks && world.callbacks.onFct) {
          world.callbacks.onFct({ x: caster.x, y: 1.8, z: caster.z, text: 'INTERRUPTED!', color: '#fde047' });
        }
        world.telegraphs.splice(k, 1);
        continue;
      }

      tg.elapsed += dt;
      if (tg.elapsed < tg.windup) continue;

      /* Detonate Telegraph */
      world.telegraphs.splice(k, 1);
      var hdx = (lh.x || 0) - tg.x;
      var hdz = (lh.z || 0) - tg.z;
      var hDist = Math.hypot(hdx, hdz);
      var inZone = false;

      if (tg.shape === 'CIRCLE') {
        inZone = (hDist <= (tg.radius || 4.0));
      } else if (tg.shape === 'SAFE_INNER_DONUT') {
        inZone = (hDist >= (tg.innerRadius || 2.8) && hDist <= (tg.outerRadius || 7.8));
      } else if (tg.shape === 'CONE') {
        if (hDist <= (tg.range || 5.2)) {
          var fx = Math.sin(tg.yaw || 0), fz = Math.cos(tg.yaw || 0);
          var dot = hDist > 0.05 ? ((hdx / hDist) * fx + (hdz / hDist) * fz) : 1.0;
          var minCos = Math.cos((((tg.angleDeg || 74) * 0.5) * Math.PI) / 180.0);
          inZone = (dot >= minCos);
        }
      }

      var isDodging = !!((lh.dodgeTimer && lh.dodgeTimer > 0) || (lh.invulnTimer && lh.invulnTimer > 0) || (lh.rollTimer && lh.rollTimer > 0));
      if (!inZone || isDodging) {
        caster.posture = Math.min(caster.maxPosture || 100, (caster.posture || 0) + 16);
        if (world.callbacks && world.callbacks.onFct) {
          world.callbacks.onFct({ x: lh.x, y: 1.55, z: lh.z, text: 'EVADED!', color: '#86efac' });
        }
      } else if (lh.isBlocking) {
        /* Active Block Parries Heavy Telegraph & Builds Massive Boss Posture! */
        var rawBlk = Math.max(12, Math.round((caster.atk || 30) * 0.25));
        lh.hp = Math.max(1, (lh.hp || 100) - rawBlk);
        caster.posture = (caster.posture || 0) + 28;
        if (world.callbacks && world.callbacks.onSfx) world.callbacks.onSfx('PERFECT_BLOCK');
        if (caster.posture >= (caster.maxPosture || 100)) {
          caster.posture = 0;
          caster.toppledTimer = 4.0;
          if (world.callbacks && world.callbacks.onFct) {
            world.callbacks.onFct({ x: caster.x, y: 2.0, z: caster.z, text: 'GUARD TOPPLE! (4s)', color: '#facc15', kind: 'PLAYER_CRIT' });
          }
        } else if (world.callbacks && world.callbacks.onFct) {
          world.callbacks.onFct({ x: lh.x, y: 1.6, z: lh.z, text: 'BLOCKED! +28 Posture', color: '#93c5fd' });
        }
      } else {
        var mult = caster.isBoss ? 1.48 : 1.18;
        var armorMit = 100 / (100 + Math.max(0, Number(lh.def || lh.armor) || 40) * 0.35);
        var dmg = Math.max(18, Math.round((caster.atk || 32) * mult * armorMit));
        if ((lh.barrier || 0) > 0) {
          var abs = Math.min(lh.barrier, dmg);
          lh.barrier -= abs;
          dmg -= abs;
        }
        lh.hp = Math.max(1, (lh.hp || 100) - dmg);
        if (world.callbacks && world.callbacks.onFct) {
          world.callbacks.onFct({ x: lh.x, y: 1.5, z: lh.z, text: '-' + dmg + ' (' + (tg.label || 'Heavy') + ')', color: '#ff3b30', kind: 'ENEMY_HIT_PLAYER' });
        }
      }
    }
  }

  function groundOverlandTelegraphMeshesToTerrain(scene) {
    var w = resolveLiveWorld();
    var OW = root.LFGOpenWorld;
    if (!scene || !w || w.zone !== 'CAMP' || !OW || typeof OW.getWalkableSurfaceHeight !== 'function') return;
    if (!Array.isArray(w.telegraphs) || w.telegraphs.length === 0) return;

    var regId = w.currentRegionId || 'REG_01_ASHENHOLD_BASIN';
    for (var i = 0; i < scene.children.length; i++) {
      var ch = scene.children[i];
      if (!ch || !ch.userData || !ch.userData.floorDecal) continue;
      var dec = ch.userData.floorDecal;
      var gy = OW.getWalkableSurfaceHeight(regId, dec.position.x, dec.position.z);
      if (Number.isFinite(gy)) {
        dec.position.y = gy + 0.055;
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 8B. 6 DISTINCT 3D REGIONAL CHARTER ESTATE ARCHITECTURES ('HOME')
   * -------------------------------------------------------------------------- */
  function resolveActiveEstateRegionId(worldMgr) {
    var w = resolveLiveWorld();
    var Eng = root.LFGEngine;
    if (w && w.zone === 'HOME' && w.currentInstanceId && Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.charterEstates) {
      var ed = Eng.WORLD_ATLAS_V070.charterEstates[w.currentInstanceId];
      if (ed && ed.regionId) {
        if (worldMgr) worldMgr.estateThemeRegionId = ed.regionId;
        return ed.regionId;
      }
    }
    return (worldMgr && worldMgr.estateThemeRegionId) || (w && w.currentRegionId) || 'REG_01_ASHENHOLD_BASIN';
  }

  function buildRegionalEstateBespokeArchitecture3D(THREE, worldMgr, worldGroup, regId) {
    var archGrp = new THREE.Group();
    archGrp.name = 'LFG_V100_RegionalEstateArchitecture';
    p2State.estateAnimNodes = [];

    var goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.90, roughness: 0.22 });
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.72, metalness: 0.08 });
    var darkIronMat = new THREE.MeshStandardMaterial({ color: 0x27303f, metalness: 0.85, roughness: 0.34 });

    if (regId === 'REG_02_QADIRAN_GLASS_WASTES') {
      /* QADIRA SUN-SPIRE OASIS RIAD: Recessed Turquoise Reflecting Pool, 3 Smoked-Copper Onion Domes & Oasis Date-Palms */
      var sandstoneMat = new THREE.MeshStandardMaterial({ color: 0xe6b88a, roughness: 0.62, metalness: 0.08 });
      var copperDomeMat = new THREE.MeshStandardMaterial({ color: 0xb45309, emissive: 0x78350f, emissiveIntensity: 0.18, metalness: 0.86, roughness: 0.26 });
      var poolWaterMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0284c7, emissiveIntensity: 0.28, roughness: 0.12, metalness: 0.25, transparent: true, opacity: 0.88 });
      var palmLeafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.62 });

      /* Central Octagonal Qanat Reflecting Pool & 4 Marble Water Channels */
      var poolRim = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 4.05, 0.22, 8), sandstoneMat);
      poolRim.position.set(0, 0.09, 0.4);
      var poolWater = new THREE.Mesh(new THREE.CylinderGeometry(3.48, 3.48, 0.25, 8), poolWaterMat);
      poolWater.position.set(0, 0.10, 0.4);
      var qanatNS = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 15.5), poolWaterMat);
      qanatNS.position.set(0, 0.06, -1.2);
      archGrp.add(poolRim, poolWater, qanatNS);

      /* Grand North Riad Palace & 3 Smoked-Copper Bulbous Domes + Crescent Spires */
      var palaceBody = new THREE.Mesh(new THREE.BoxGeometry(13.5, 5.4, 3.6), sandstoneMat);
      palaceBody.position.set(0, 2.7, -14.8);
      archGrp.add(palaceBody);
      var domeSpecs = [[0, 6.2, -14.8, 3.1], [-10.8, 4.8, -2.5, 2.2], [10.8, 4.8, -2.5, 2.2]];
      for (var di = 0; di < domeSpecs.length; di++) {
        var ds = domeSpecs[di];
        var dome = new THREE.Mesh(new THREE.SphereGeometry(ds[3], 20, 14), copperDomeMat);
        dome.scale.set(1.0, 1.18, 1.0);
        dome.position.set(ds[0], ds[1], ds[2]);
        var finial = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.35, 8), goldMat);
        finial.position.set(ds[0], ds[1] + ds[3] * 1.25, ds[2]);
        var crescent = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.06, 8, 18, Math.PI * 1.35), goldMat);
        crescent.position.set(ds[0], ds[1] + ds[3] * 1.25 + 0.78, ds[2]);
        crescent.rotation.z = Math.PI * 0.82;
        archGrp.add(dome, finial, crescent);
      }

      /* 4 Courtyard Oasis Date-Palm Trees */
      var palmCoords = [[-7.2, 6.2], [7.2, 6.2], [-7.6, -7.8], [7.6, -7.8]];
      palmCoords.forEach(function (pc) {
        var pGrp = new THREE.Group();
        pGrp.position.set(pc[0], 0, pc[1]);
        var trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.30, 4.6, 8), woodMat);
        trunk.position.y = 2.3;
        trunk.rotation.z = pc[0] < 0 ? 0.08 : -0.08;
        pGrp.add(trunk);
        for (var f = 0; f < 6; f++) {
          var fa = (f / 6) * Math.PI * 2;
          var frond = new THREE.Mesh(new THREE.ConeGeometry(0.36, 2.2, 5), palmLeafMat);
          frond.position.set(Math.cos(fa) * 0.9, 4.45, Math.sin(fa) * 0.9);
          frond.rotation.x = Math.sin(fa) * 1.05;
          frond.rotation.z = -Math.cos(fa) * 1.05;
          pGrp.add(frond);
        }
        archGrp.add(pGrp);
      });
    } else if (regId === 'REG_03_STEPPE_SALT_HIGHLANDS') {
      /* KURGAN RING STORM-TIMBER GREAT HALL: Steep Nordic A-Frame Timber Longhouse, Fulgurite Lightning Coils & Ward-Salt Monoliths */
      var slateRoofMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.52, metalness: 0.25 });
      var saltStoneMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.45, metalness: 0.15 });
      var stormGlowMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

      /* Steep A-Frame Great Hall & Crossed Dragon-Prow Ridge Beams */
      var hallBase = new THREE.Mesh(new THREE.BoxGeometry(12.6, 3.8, 4.8), woodMat);
      hallBase.position.set(0, 1.9, -14.6);
      var roofPrism = new THREE.Mesh(new THREE.ConeGeometry(8.8, 5.4, 4), slateRoofMat);
      roofPrism.rotation.y = Math.PI / 4;
      roofPrism.scale.set(1.15, 1.0, 0.55);
      roofPrism.position.set(0, 6.4, -14.6);
      var prowL = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.14, 3.6, 6), goldMat);
      prowL.position.set(-0.7, 8.9, -13.0); prowL.rotation.z = -0.52;
      var prowR = prowL.clone();
      prowR.position.x = 0.7; prowR.rotation.z = 0.52;
      archGrp.add(hallBase, roofPrism, prowL, prowR);

      /* 4 Crackling Fulgurite Storm-Conductor Spires */
      var coilCoords = [[-8.6, -9.6], [8.6, -9.6], [-12.4, 5.4], [12.4, 5.4]];
      coilCoords.forEach(function (cc, idx) {
        var cGrp = new THREE.Group();
        cGrp.position.set(cc[0], 0, cc[1]);
        var mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 5.6, 8), darkIronMat);
        mast.position.y = 2.8;
        var orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), stormGlowMat);
        orb.position.y = 5.95;
        var ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 8, 22), goldMat);
        ring1.position.y = 5.95;
        cGrp.add(mast, orb, ring1);
        archGrp.add(cGrp);
        p2State.estateAnimNodes.push({ kind: 'SPIN_RING', mesh: ring1, speed: 1.8 + idx * 0.3 });
      });

      /* Standing Ward-Salt Runestones */
      for (var rs = 0; rs < 6; rs++) {
        var ra = (rs / 6) * Math.PI - Math.PI * 0.5;
        var mono = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), saltStoneMat);
        mono.scale.set(0.75, 2.4, 0.52);
        mono.position.set(Math.sin(ra) * 16.5, 1.0, -Math.cos(ra) * 16.5);
        archGrp.add(mono);
      }
    } else if (regId === 'REG_04_REED_FEN_LOWLANDS') {
      /* REEDHAVEN LIVING-IRON CONSERVATORY: Stepped Bronze-Jade Ziggurat, Bioluminescent Marsh Canals & Turning Waterwheel */
      var jadeStoneMat = new THREE.MeshStandardMaterial({ color: 0x284b3e, roughness: 0.58, metalness: 0.18 });
      var bronzeMat = new THREE.MeshStandardMaterial({ color: 0x92400e, metalness: 0.85, roughness: 0.28 });
      var bioWaterMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.42, roughness: 0.15, transparent: true, opacity: 0.86 });

      /* 3-Tier Stepped Songsmith Ziggurat */
      for (var zt = 0; zt < 3; zt++) {
        var zw = 13.5 - zt * 3.4;
        var stepBox = new THREE.Mesh(new THREE.BoxGeometry(zw, 2.1, 4.4 - zt * 0.8), jadeStoneMat);
        stepBox.position.set(0, 1.05 + zt * 2.1, -15.2);
        var trimRim = new THREE.Mesh(new THREE.BoxGeometry(zw + 0.3, 0.22, 4.6 - zt * 0.8), bronzeMat);
        trimRim.position.set(0, 2.1 + zt * 2.1, -15.2);
        archGrp.add(stepBox, trimRim);
      }

      /* Twin Bioluminescent Marsh-Lantern Canals */
      [-7.8, 7.8].forEach(function (cx) {
        var canal = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.12, 16.0), bioWaterMat);
        canal.position.set(cx, 0.05, 0.5);
        var bridge = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.24, 2.2), bronzeMat);
        bridge.position.set(cx, 0.16, 0.5);
        archGrp.add(canal, bridge);
      });

      /* Turning 3D Living-Iron Foundry Waterwheel */
      var wheelGrp = new THREE.Group();
      wheelGrp.position.set(13.8, 3.2, -5.8);
      wheelGrp.rotation.y = -0.45;
      var wheelRim = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.18, 10, 24), bronzeMat);
      wheelGrp.add(wheelRim);
      for (var sp = 0; sp < 6; sp++) {
        var spoke = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.14, 0.28), woodMat);
        spoke.rotation.z = (sp / 6) * Math.PI;
        wheelGrp.add(spoke);
      }
      archGrp.add(wheelGrp);
      p2State.estateAnimNodes.push({ kind: 'WATERWHEEL', mesh: wheelGrp, speed: 0.65 });
    } else if (regId === 'REG_05_FJORD_SUN_PASS') {
      /* FROSTBRIDGE GLACIAL RIME-BASTION: Crenellated Norse Basalt Keep, Giant Ice-Crystal Clusters & Overhead Aurora Ribbons */
      var basaltMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.64, metalness: 0.22 });
      var glacierMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.35, roughness: 0.14, metalness: 0.25, transparent: true, opacity: 0.90 });

      /* Twin Crenellated Bastion Watchtowers & Mead-Hall Gatehouse */
      var keepWall = new THREE.Mesh(new THREE.BoxGeometry(13.0, 5.8, 3.6), basaltMat);
      keepWall.position.set(0, 2.9, -15.0);
      archGrp.add(keepWall);
      [-7.2, 7.2].forEach(function (tx) {
        var tower = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 8.2, 10), basaltMat);
        tower.position.set(tx, 4.1, -14.5);
        var spire = new THREE.Mesh(new THREE.ConeGeometry(2.3, 3.2, 10), glacierMat);
        spire.position.set(tx, 9.8, -14.5);
        archGrp.add(tower, spire);
      });

      /* Soaring Glacial Rime-Crystal Formations */
      var iceSpots = [[-13.6, -7.8, 1.25], [13.6, -7.8, 1.25], [-14.5, 6.2, 0.95], [14.5, 6.2, 0.95]];
      iceSpots.forEach(function (ic) {
        var cGrp = new THREE.Group();
        cGrp.position.set(ic[0], 0, ic[1]);
        for (var s = 0; s < 3; s++) {
          var shard = new THREE.Mesh(new THREE.ConeGeometry(0.62 - s * 0.1, 3.8 - s * 0.6, 6), glacierMat);
          shard.position.set((s - 1) * 0.55, 1.6, (s % 2) * 0.35);
          shard.rotation.z = (s - 1) * 0.24;
          cGrp.add(shard);
        }
        cGrp.scale.setScalar(ic[2]);
        archGrp.add(cGrp);
      });

      /* Shimmering Overhead Aurora Borealis Sky-Ribbons */
      var auroraCols = [0x34d399, 0x38bdf8, 0xa855f7];
      for (var ar = 0; ar < 3; ar++) {
        var aurMat = new THREE.MeshBasicMaterial({
          color: auroraCols[ar], transparent: true, opacity: 0.22,
          side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
        });
        var ribbon = new THREE.Mesh(new THREE.CylinderGeometry(26 + ar * 3, 28 + ar * 3, 6.5, 28, 1, true, 0, Math.PI * 1.15), aurMat);
        ribbon.position.set(0, 17.5 + ar * 2.4, -6.0);
        ribbon.rotation.y = 2.5 + ar * 0.25;
        archGrp.add(ribbon);
        p2State.estateAnimNodes.push({ kind: 'AURORA', mesh: ribbon, speed: 0.22 + ar * 0.08, baseY: ribbon.position.y });
      }
    } else if (regId === 'REG_06_TIDAL_HARBOR_REACH') {
      /* THALASSA CLIFFSIDE SEA-VILLA: Surrounded by Turquoise Harbor Cove Water, Teal-Domed Marble Rotunda & Brass Lighthouse */
      var marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.38, metalness: 0.08 });
      var tealDomeMat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.36, metalness: 0.32 });
      var coveWaterMat = new THREE.MeshStandardMaterial({ color: 0x0891b2, emissive: 0x0e7490, emissiveIntensity: 0.25, roughness: 0.14, metalness: 0.28, transparent: true, opacity: 0.88 });

      /* Outer Turquoise Sea-Cove Ring Surrounding the Cliffside Terrace */
      var seaRing = new THREE.Mesh(new THREE.RingGeometry(20.1, 78.0, 48), coveWaterMat);
      seaRing.rotation.x = -Math.PI / 2;
      seaRing.position.y = -0.55;
      archGrp.add(seaRing);

      /* Whitewashed Marble Belvedere Rotunda & Teal Dome */
      var rotundaBase = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.5, 0.5, 16), marbleMat);
      rotundaBase.position.set(0, 0.25, -14.2);
      for (var col = 0; col < 8; col++) {
        var ca = (col / 8) * Math.PI * 2;
        var pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 4.4, 10), marbleMat);
        pillar.position.set(Math.cos(ca) * 4.4, 2.6, -14.2 + Math.sin(ca) * 4.4);
        archGrp.add(pillar);
      }
      var seaDome = new THREE.Mesh(new THREE.SphereGeometry(4.7, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), tealDomeMat);
      seaDome.position.set(0, 4.8, -14.2);
      archGrp.add(rotundaBase, seaDome);

      /* Corsair Brass Lighthouse Beacon Tower on East Cliff */
      var lhGrp = new THREE.Group();
      lhGrp.position.set(15.2, 0, -10.8);
      var lhTower = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.55, 8.6, 12), marbleMat);
      lhTower.position.y = 4.3;
      var lhLantern = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 1.3, 10), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      lhLantern.position.y = 9.1;
      var lhCap = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.2, 12), tealDomeMat);
      lhCap.position.y = 10.2;
      lhGrp.add(lhTower, lhLantern, lhCap);
      archGrp.add(lhGrp);
    } else {
      /* REG_01_ASHENHOLD_BASIN: Grand Gothic Basilica Belfry, First-Bell Chime Tower & Royal Blue Heraldic Banners */
      var ashlarMat = new THREE.MeshStandardMaterial({ color: 0xe7dfd1, roughness: 0.58, metalness: 0.08 });
      var royalClothMat = new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.65, side: THREE.DoubleSide });

      if (worldMgr && typeof worldMgr._placeKitSingle === 'function' && worldMgr.archKitLoaded) {
        worldMgr._placeKitSingle(archGrp, 'Arch_Grand_Cathedral_Facade', 0, 0, -15.6, 0, 0.92, true);
      } else {
        var belfry = new THREE.Mesh(new THREE.BoxGeometry(8.6, 7.8, 3.2), ashlarMat);
        belfry.position.set(0, 3.9, -15.6);
        archGrp.add(belfry);
      }
      /* Suspended Golden First-Bell & Royal Heraldic Standards */
      var bellCrown = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.15, 14), goldMat);
      bellCrown.position.set(0, 6.4, -13.8);
      archGrp.add(bellCrown);
      [[-6.8, -11.5], [6.8, -11.5], [-13.5, 4.5], [13.5, 4.5]].forEach(function (bc) {
        var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 8), goldMat);
        pole.position.set(bc[0], 2.1, bc[1]);
        var flag = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 2.1), royalClothMat);
        flag.position.set(bc[0], 2.8, bc[1] + 0.08);
        archGrp.add(pole, flag);
      });
    }

    worldGroup.add(archGrp);
  }

  function stepRegionalEstateAnimations(dt, clockSec) {
    if (!p2State.estateAnimNodes || p2State.estateAnimNodes.length === 0) return;
    for (var i = 0; i < p2State.estateAnimNodes.length; i++) {
      var n = p2State.estateAnimNodes[i];
      if (!n || !n.mesh) continue;
      if (n.kind === 'WATERWHEEL') {
        n.mesh.rotation.z += dt * (n.speed || 0.65);
      } else if (n.kind === 'SPIN_RING') {
        n.mesh.rotation.y += dt * (n.speed || 1.8);
        n.mesh.rotation.x = Math.sin(clockSec * 1.6 + i) * 0.45;
      } else if (n.kind === 'AURORA') {
        n.mesh.rotation.y += dt * 0.05;
        n.mesh.position.y = n.baseY + Math.sin(clockSec * 0.9 + i) * 0.55;
      }
    }
  }

  /* --------------------------------------------------------------------------
   * 8C. EXPANDED ARTISAN EMPORIUM CATALOG (+12 SCULPTED 3D FURNISHINGS)
   * -------------------------------------------------------------------------- */
  function registerExpandedEmporiumCatalogAndMeshes() {
    var Eng = root.LFGEngine;
    var WorldMod = root.LFGWorld;

    /* 1. Inject 12 New Furnishings into LFGEngine.ARTISAN_EMPORIUM_CATALOG & any lookup Maps */
    if (Eng && Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG) && !Eng.__v100Stage4CatalogExpanded) {
      Eng.__v100Stage4CatalogExpanded = true;
      var cat = Eng.ARTISAN_EMPORIUM_CATALOG;
      var sample = cat.find(function (x) { return x && !x.isBundle && x.tier !== 'EARNABLE'; }) || cat[0] || {};
      var sampleEarn = cat.find(function (x) { return x && x.tier === 'EARNABLE' && (x.stampCost || 0) > 0; }) || sample;

      var existingIds = {};
      cat.forEach(function (it) { if (it && it.furnId) existingIds[it.furnId] = true; });

      /* Detect any Map or plain-object dictionary on LFGEngine keyed by furnId */
      var sampleFid = sample && sample.furnId;
      var furnMaps = [];
      var furnDicts = [];
      if (sampleFid) {
        Object.keys(Eng).forEach(function (ek) {
          var val = Eng[ek];
          if (!val) return;
          if (typeof Map !== 'undefined' && val instanceof Map && val.has(sampleFid)) {
            furnMaps.push(val);
          } else if (typeof val === 'object' && !Array.isArray(val) && val[sampleFid] === sample) {
            furnDicts.push(val);
          }
        });
      }

      for (var i = 0; i < STAGE4_NEW_FURNISHINGS.length; i++) {
        var rawDef = STAGE4_NEW_FURNISHINGS[i];
        if (existingIds[rawDef.furnId]) continue;
        var baseTpl = rawDef.tier === 'EARNABLE' ? sampleEarn : sample;
        var fullDef = Object.assign({}, baseTpl, rawDef, {
          bundleItems: null,
          isBundle: false
        });
        cat.push(fullDef);
        furnMaps.forEach(function (mp) { mp.set(fullDef.furnId, fullDef); });
        furnDicts.forEach(function (dc) { dc[fullDef.furnId] = fullDef; });
      }
    }

    /* 2. Patch GothicWorldManager.prototype.buildCharterEstateZone & buildEmporiumFurnitureMesh */
    var GWM = WorldMod && (WorldMod.GothicWorldManager || WorldMod.WorldSceneManager);
    if (GWM && GWM.prototype && !GWM.prototype.__v100Stage4HousingPatched) {
      GWM.prototype.__v100Stage4HousingPatched = true;

      var origBuildEstate = GWM.prototype.buildCharterEstateZone;
      if (typeof origBuildEstate === 'function') {
        GWM.prototype.buildCharterEstateZone = function (worldGroup, sunlitPaverMat, sunlitLimestoneMat, goldTrimMat) {
          var regId = resolveActiveEstateRegionId(this);
          this.estateThemeRegionId = regId;
          var res = origBuildEstate.call(this, worldGroup, sunlitPaverMat, sunlitLimestoneMat, goldTrimMat);
          buildRegionalEstateBespokeArchitecture3D(this.THREE || root.THREE, this, worldGroup, regId);
          return res;
        };
      }

      var origBuildFurn = GWM.prototype.buildEmporiumFurnitureMesh;
      if (typeof origBuildFurn === 'function') {
        GWM.prototype.buildEmporiumFurnitureMesh = function (kindKey, uid) {
          var THREE = this.THREE || root.THREE;
          var custom = buildStage4CustomFurnishingMesh(THREE, kindKey, uid);
          if (custom) return custom;
          return origBuildFurn.call(this, kindKey, uid);
        };
      }
    }
  }

  function buildStage4CustomFurnishingMesh(THREE, kindKey, uid) {
    if (!THREE) return null;
    var isStage4Prop = STAGE4_NEW_FURNISHINGS.some(function (x) { return x.furnId === kindKey; });
    if (!isStage4Prop) return null;

    var grp = new THREE.Group();
    var woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.65, metalness: 0.08 });
    var goldMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.24, metalness: 0.90 });
    var ironMat = new THREE.MeshStandardMaterial({ color: 0x2c323f, roughness: 0.34, metalness: 0.88 });
    var stoneMat = new THREE.MeshStandardMaterial({ color: 0xd6d3cb, roughness: 0.58, metalness: 0.12 });
    var velvetMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.70 });
    var iceMat = new THREE.MeshStandardMaterial({ color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.38, roughness: 0.16, metalness: 0.25, transparent: true, opacity: 0.92 });
    var copperMat = new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.28, metalness: 0.86 });

    if (kindKey === 'BLACKSMITH_RUNE_ANVIL') {
      var stump = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.52, 12), woodMat);
      stump.position.y = 0.26;
      var anvilBase = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.28, 0.38), ironMat);
      anvilBase.position.y = 0.66;
      var anvilTop = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.42), ironMat);
      anvilTop.position.y = 0.88;
      var horn = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 10), ironMat);
      horn.rotation.z = -Math.PI / 2;
      horn.position.set(0.62, 0.88, 0);
      var hotIngot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.14), new THREE.MeshBasicMaterial({ color: 0xf97316 }));
      hotIngot.position.set(-0.08, 1.03, 0.04);
      grp.add(stump, anvilBase, anvilTop, horn, hotIngot);
    } else if (kindKey === 'WEAPON_ARMORY_RACK') {
      var base = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.12, 0.66), woodMat);
      base.position.y = 0.06;
      var postL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.75, 0.14), woodMat);
      postL.position.set(-0.74, 0.92, -0.16);
      var postR = postL.clone(); postR.position.x = 0.74;
      var bar = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.12, 0.16), woodMat);
      bar.position.set(0, 1.48, -0.16);
      grp.add(base, postL, postR, bar);
      for (var s = -2; s <= 2; s++) {
        var blade = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.42, 0.03), s === 0 ? goldMat : ironMat);
        blade.position.set(s * 0.28, 0.86, -0.04);
        var guard = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.06), goldMat);
        guard.position.set(s * 0.28, 0.42, -0.04);
        grp.add(blade, guard);
      }
      var shield = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.08, 6), goldMat);
      shield.rotation.x = Math.PI / 2;
      shield.position.set(0, 1.08, 0.10);
      grp.add(shield);
    } else if (kindKey === 'OAK_TAVERN_BARREL_COUNTER') {
      var counter = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.04, 0.78), woodMat);
      counter.position.y = 0.52;
      var topSlab = new THREE.Mesh(new THREE.BoxGeometry(2.48, 0.10, 0.90), woodMat);
      topSlab.position.y = 1.07;
      var cask1 = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.64, 12), copperMat);
      cask1.rotation.x = Math.PI / 2;
      cask1.position.set(-0.68, 1.38, -0.05);
      var mug1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.20, 10), goldMat);
      mug1.position.set(0.45, 1.22, 0.12);
      var mug2 = mug1.clone(); mug2.position.set(0.72, 1.22, -0.04);
      grp.add(counter, topSlab, cask1, mug1, mug2);
    } else if (kindKey === 'ROYAL_FOUR_POSTER_BED') {
      var frame = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.42, 2.65), woodMat);
      frame.position.y = 0.32;
      var mattress = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.26, 2.46), velvetMat);
      mattress.position.y = 0.62;
      var pillow = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 0.45), goldMat);
      pillow.position.set(0, 0.80, -0.92);
      var canopy = new THREE.Mesh(new THREE.BoxGeometry(2.32, 0.18, 2.72), velvetMat);
      canopy.position.y = 2.38;
      var trim = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.08, 2.78), goldMat);
      trim.position.y = 2.48;
      grp.add(frame, mattress, pillow, canopy, trim);
      [[-1.04, -1.24], [1.04, -1.24], [-1.04, 1.24], [1.04, 1.24]].forEach(function (p) {
        var post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.10, 2.42, 10), woodMat);
        post.position.set(p[0], 1.21, p[1]);
        grp.add(post);
      });
    } else if (kindKey === 'GRAND_LIBRARY_BOOKCASE') {
      var caseBox = new THREE.Mesh(new THREE.BoxGeometry(1.95, 2.55, 0.62), woodMat);
      caseBox.position.y = 1.28;
      var crown = new THREE.Mesh(new THREE.BoxGeometry(2.10, 0.18, 0.72), goldMat);
      crown.position.y = 2.62;
      grp.add(caseBox, crown);
      var bookCols = [0x991b1b, 0x1e3a8a, 0x065f46, 0x6b21a8, 0xb45309];
      for (var row = 0; row < 3; row++) {
        for (var bk = -4; bk <= 4; bk++) {
          var bMat = new THREE.MeshStandardMaterial({ color: bookCols[(row + bk + 8) % bookCols.length], roughness: 0.55 });
          var tome = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.22), bMat);
          tome.position.set(bk * 0.18, 0.62 + row * 0.68, 0.24);
          grp.add(tome);
        }
      }
    } else if (kindKey === 'ALCHEMY_APOTHECARY_BENCH') {
      var table = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 0.96), woodMat);
      table.position.y = 0.86;
      grp.add(table);
      [[-0.86, -0.38], [0.86, -0.38], [-0.86, 0.38], [0.86, 0.38]].forEach(function (lg) {
        var leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.84, 0.12), woodMat);
        leg.position.set(lg[0], 0.42, lg[1]);
        grp.add(leg);
      });
      var flask1 = new THREE.Mesh(new THREE.SphereGeometry(0.20, 12, 10), new THREE.MeshBasicMaterial({ color: 0x4ade80 }));
      flask1.position.set(-0.48, 1.12, 0.05);
      var flask2 = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      flask2.position.set(0.08, 1.14, -0.10);
      var burner = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.24, 10), copperMat);
      burner.position.set(0.54, 1.05, 0.08);
      grp.add(flask1, flask2, burner);
    } else if (kindKey === 'GILDED_THRONE_DAIS') {
      var dais1 = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.18, 8), stoneMat);
      dais1.position.y = 0.09;
      var dais2 = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.04, 0.18, 8), stoneMat);
      dais2.position.y = 0.27;
      var seat = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.48, 0.86), velvetMat);
      seat.position.set(0, 0.60, 0);
      var back = new THREE.Mesh(new THREE.BoxGeometry(0.98, 1.68, 0.18), goldMat);
      back.position.set(0, 1.38, -0.36);
      var crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
      crest.position.set(0, 2.34, -0.36);
      grp.add(dais1, dais2, seat, back, crest);
    } else if (kindKey === 'CELESTIAL_GLOBE_STAND') {
      var ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.48, 0.78, 12), woodMat);
      ped.position.y = 0.39;
      var meridian = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.04, 8, 24), goldMat);
      meridian.position.y = 1.38;
      var globe = new THREE.Mesh(new THREE.SphereGeometry(0.46, 16, 14), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, emissive: 0x1e3a8a, emissiveIntensity: 0.25, roughness: 0.25, metalness: 0.35 }));
      globe.position.y = 1.38;
      var eqRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.03, 8, 24), copperMat);
      eqRing.rotation.x = Math.PI / 2;
      eqRing.position.y = 1.38;
      grp.add(ped, meridian, globe, eqRing);
    } else if (kindKey === 'QADIRAN_FOUNTAIN_BASIN') {
      var b1 = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.12, 0.36, 8), stoneMat);
      b1.position.y = 0.18;
      var w1 = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.12, 0.08, 8), new THREE.MeshBasicMaterial({ color: 0x06b6d4 }));
      w1.position.y = 0.35;
      var col = new THREE.Mesh(new THREE.CylinderGeometry(0.20, 0.26, 1.45, 10), copperMat);
      col.position.y = 0.92;
      var b2 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.42, 0.24, 8), goldMat);
      b2.position.y = 1.24;
      var jet = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), iceMat);
      jet.position.y = 1.78;
      grp.add(b1, w1, col, b2, jet);
    } else if (kindKey === 'FROSTBRIDGE_AURORA_CHANDELIER') {
      var foot = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 0.18, 10), ironMat);
      foot.position.y = 0.09;
      var stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.10, 2.55, 10), ironMat);
      stem.position.y = 1.35;
      var wheel = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 8, 20), goldMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.y = 2.42;
      grp.add(foot, stem, wheel);
      for (var c = 0; c < 5; c++) {
        var ca = (c / 5) * Math.PI * 2;
        var drop = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), iceMat);
        drop.scale.set(0.75, 1.45, 0.75);
        drop.position.set(Math.cos(ca) * 0.68, 2.18, Math.sin(ca) * 0.68);
        grp.add(drop);
      }
    } else if (kindKey === 'STEPPE_FULGURITE_TOTEM') {
      var plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.64, 0.30, 8), stoneMat);
      plinth.position.y = 0.15;
      var obelisk = new THREE.Mesh(new THREE.ConeGeometry(0.34, 2.45, 4), stoneMat);
      obelisk.position.y = 1.52;
      var rA = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.04, 8, 20), copperMat);
      rA.position.y = 1.45; rA.rotation.x = 0.5;
      var rB = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.035, 8, 20), goldMat);
      rB.position.y = 1.85; rB.rotation.x = -0.5;
      var sparkOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
      sparkOrb.position.y = 2.86;
      grp.add(plinth, obelisk, rA, rB, sparkOrb);
    } else if (kindKey === 'WORLD_TREE_BONSAI_SHRINE') {
      var stand = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.64, 0.48, 12), stoneMat);
      stand.position.y = 0.24;
      var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.38, 0.22, 12), goldMat);
      pot.position.y = 0.58;
      var bTrunk = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.18, 0.95, 8), woodMat);
      bTrunk.position.set(-0.06, 1.05, 0);
      bTrunk.rotation.z = -0.22;
      var leafM = new THREE.MeshStandardMaterial({ color: 0x4ade80, emissive: 0x16a34a, emissiveIntensity: 0.28, roughness: 0.45 });
      var c1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), leafM);
      c1.scale.set(1.3, 0.68, 1.1); c1.position.set(0.12, 1.52, 0);
      var c2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), leafM);
      c2.scale.set(1.2, 0.65, 1.0); c2.position.set(-0.28, 1.28, 0.12);
      grp.add(stand, pot, bTrunk, c1, c2);
    }

    grp.traverse(function (n) {
      if (n.isMesh) {
        n.userData = { unitType: 'FURNITURE', entityId: uid, furnKind: kindKey };
        n.castShadow = true;
        n.receiveShadow = true;
      }
    });
    grp.userData = { unitType: 'FURNITURE', entityId: uid, furnKind: kindKey };
    return grp;
  }

  /* --------------------------------------------------------------------------
   * 8D. VISUAL OWNED DECOR PLACEMENT DOCK INSIDE #furniture-studio-bar
   * -------------------------------------------------------------------------- */
  function getPaintedDecorThumbDataUrl(itemDef) {
    if (!itemDef) return '';
    var fid = itemDef.furnId;
    var H85 = root.LFGPatchV085_HUD && root.LFGPatchV085_HUD.state;
    if (H85 && H85.empThumbCache && H85.empThumbCache[fid]) {
      return H85.empThumbCache[fid];
    }
    if (p2State.decorIconCache[fid]) return p2State.decorIconCache[fid];

    var c = document.createElement('canvas');
    c.width = 72; c.height = 72;
    var g = c.getContext('2d');
    var bg = g.createRadialGradient(36, 30, 4, 36, 36, 46);
    var isEarn = (itemDef.tier === 'EARNABLE');
    var isSol = (itemDef.seasonTag === 'SOLSTICE');
    bg.addColorStop(0, isEarn ? '#065f46' : (isSol ? '#155e75' : '#4c1d95'));
    bg.addColorStop(1, '#090814');
    g.fillStyle = bg;
    g.fillRect(0, 0, 72, 72);
    g.strokeStyle = isEarn ? '#4ade80' : '#facc15';
    g.lineWidth = 3;
    g.strokeRect(2, 2, 68, 68);

    g.fillStyle = '#fef08a';
    g.beginPath();
    g.moveTo(36, 15); g.lineTo(52, 28); g.lineTo(52, 49); g.lineTo(36, 58); g.lineTo(20, 49); g.lineTo(20, 28);
    g.closePath();
    g.fillStyle = 'rgba(250,204,21,0.28)';
    g.fill();
    g.stroke();

    var url = c.toDataURL('image/png');
    p2State.decorIconCache[fid] = url;
    return url;
  }

  function placeOwnedFurnishingDirectlyFromDock(furnId) {
    var w = resolveLiveWorld();
    var ss = w && w.saveStore;
    var Eng = root.LFGEngine;
    if (!w || !ss || !ss.profile || w.inCombat) return;
    if (w.zone !== 'CAMP' && w.zone !== 'HOME') return;

    if (typeof w.clearPreviewGhostFurnishings === 'function') {
      w.clearPreviewGhostFurnishings();
    }

    var spawned = null;
    if (typeof w.spawnNewPlacedFurniture === 'function') {
      var res = w.spawnNewPlacedFurniture(furnId, false);
      if (res && res.ok && res.prop) spawned = res.prop;
    }

    /* BUG-SIM-03 FIX: Enforce 60/60 per-zone prop cap (DEC-099) & Sanctum keep-out corridors on fallback placement */
    var existingZoneCnt = (ss.profile.placedFurnishings || []).filter(function (f) {
      return f && !f.isPreviewGhost && (!f.zonePlaced || f.zonePlaced === w.zone);
    }).length;
    if (!spawned && existingZoneCnt >= 60) {
      var capLbl = document.getElementById('furn-status-lbl');
      if (capLbl) capLbl.textContent = 'Zone limit reached (60/60 Props). Store an existing prop before placing more!';
      return;
    }
    if (!spawned && Eng && Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) {
      var def = Eng.ARTISAN_EMPORIUM_CATALOG.find(function (x) { return x && x.furnId === furnId; });
      if (def) {
        var lh = w.getLocalHero ? w.getLocalHero() : null;
        var yaw = (lh && Number(lh.yaw)) || 0;
        var px = Math.round(((lh ? (lh.x || 0) : 0) + Math.sin(yaw) * 2.3) * 4) / 4;
        var pz = Math.round(((lh ? (lh.z || 0) : 4.0) + Math.cos(yaw) * 2.3) * 4) / 4;
        if (w.zone === 'HOME') {
          var keepOuts = [[0, 7.2, 2.2], [0, 13.5, 2.6], [-4.4, 8.4, 2.1], [5.8, 5.2, 2.1], [-5.8, 5.2, 2.1]];
          for (var ki = 0; ki < keepOuts.length; ki++) {
            var ko = keepOuts[ki];
            var kd = Math.hypot(px - ko[0], pz - ko[1]);
            if (kd < ko[2]) {
              var angK = Math.atan2(px - ko[0], pz - ko[1]) || 0.78;
              px = ko[0] + Math.sin(angK) * (ko[2] + 0.35);
              pz = ko[1] + Math.cos(angK) * (ko[2] + 0.35);
            }
          }
        }
        var maxRad = (w.zone === 'HOME') ? 16.8 : 19.0;
        var rNow = Math.hypot(px, pz);
        if (rNow > maxRad) { px *= (maxRad / rNow); pz *= (maxRad / rNow); }
        spawned = {
          uid: 'furn_' + Date.now() + '_' + Math.floor(Math.random() * 999),
          kind: def.furnId,
          label: def.label,
          x: px, y: 0, z: pz,
          yaw: yaw + Math.PI,
          rotDeg: 0,
          scale: 1.0,
          hx: def.hx || 0.85,
          hz: def.hz || 0.85,
          zonePlaced: w.zone,
          isPreviewGhost: false
        };
        if (!Array.isArray(ss.profile.placedFurnishings)) ss.profile.placedFurnishings = [];
        ss.profile.placedFurnishings.push(spawned);
        ss.save();
      }
    }

    if (spawned) {
      p2State.lastDecorDockSig = '';
      var zoneCnt = (ss.profile.placedFurnishings || []).filter(function (f) {
        return f && !f.isPreviewGhost && (!f.zonePlaced || f.zonePlaced === w.zone);
      }).length;
      var capEl = document.getElementById('furn-zone-cap-pill');
      if (capEl) capEl.textContent = zoneCnt + '/60 Props';
      var stLbl = document.getElementById('furn-status-lbl');
      if (stLbl) stLbl.textContent = 'Placed ' + spawned.label + ' -- Drag on floor to position or use Rotate/Scale/Dyes!';
      syncOwnedDecorPlacementDock();
    }
  }

  function syncOwnedDecorPlacementDock() {
    if (typeof document === 'undefined') return;
    var bar = document.getElementById('furniture-studio-bar');
    if (!bar || !bar.classList.contains('active')) return;

    var w = resolveLiveWorld();
    var ss = w && w.saveStore;
    var Eng = root.LFGEngine;
    if (!w || !ss || !ss.profile || !Eng || !Array.isArray(Eng.ARTISAN_EMPORIUM_CATALOG)) return;

    var dock = document.getElementById('v100-furn-owned-dock');
    if (!dock) {
      dock = document.createElement('div');
      dock.id = 'v100-furn-owned-dock';
      dock.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">' +
          '<strong style="font-size:10.5px;color:#fde047;">MY OWNED ESTATE DECOR -- TAP [+ PLACE] TO DROP ON FLOOR</strong>' +
          '<span id="v100-dock-summary" style="font-size:9.5px;color:#86efac;font-weight:800;"></span>' +
        '</div>' +
        '<div id="v100-furn-dock-ribbon"></div>';
      bar.insertBefore(dock, bar.firstChild);
    }

    var ownedMap = ss.profile.ownedFurnishingCounts || {};
    var placedArr = ss.profile.placedFurnishings || [];
    var placedCountByKind = {};
    for (var pi = 0; pi < placedArr.length; pi++) {
      var pf = placedArr[pi];
      if (pf && !pf.isPreviewGhost && pf.kind) {
        placedCountByKind[pf.kind] = (placedCountByKind[pf.kind] || 0) + 1;
      }
    }

    var ownedItems = [];
    var sigParts = [w.zone];
    for (var ci = 0; ci < Eng.ARTISAN_EMPORIUM_CATALOG.length; ci++) {
      var it = Eng.ARTISAN_EMPORIUM_CATALOG[ci];
      if (!it || it.isBundle) continue;
      var baseFree = (it.tier === 'EARNABLE' && (it.stampCost || 0) === 0) ? 2 : 0;
      var totOwned = Math.max(Number(ownedMap[it.furnId]) || 0, baseFree);
      if (totOwned <= 0) continue;
      var placed = placedCountByKind[it.furnId] || 0;
      var avail = Math.max(0, totOwned - placed);
      ownedItems.push({ def: it, owned: totOwned, placed: placed, avail: avail });
      sigParts.push(it.furnId + ':' + avail + '/' + totOwned);
    }

    var nextSig = sigParts.join('|');
    if (nextSig === p2State.lastDecorDockSig) return;
    p2State.lastDecorDockSig = nextSig;

    var sumEl = document.getElementById('v100-dock-summary');
    var ribbon = document.getElementById('v100-furn-dock-ribbon');
    if (!ribbon) return;

    var totalAvail = ownedItems.reduce(function (acc, x) { return acc + x.avail; }, 0);
    if (sumEl) sumEl.textContent = totalAvail + ' Available to Place';

    if (ownedItems.length === 0) {
      ribbon.innerHTML =
        '<div style="font-size:10px;color:#cbd5e1;padding:4px 6px;">No unplaced decor yet -- open <strong>Artisan Emporium</strong> to claim Guild Tally props or Schmeckle commissions!</div>';
      return;
    }

    /* Sort available items first so ready-to-place props appear on the left */
    ownedItems.sort(function (a, b) { return (b.avail > 0 ? 1 : 0) - (a.avail > 0 ? 1 : 0) || b.avail - a.avail; });

    ribbon.innerHTML = ownedItems.map(function (entry) {
      var d = entry.def;
      var thumb = getPaintedDecorThumbDataUrl(d);
      return '<div class="v100-dock-card' + (entry.avail <= 0 ? ' depleted' : '') + '">' +
        '<img class="v100-dock-thumb" src="' + thumb + '" alt="" />' +
        '<div style="min-width:0;flex:1;display:flex;flex-direction:column;">' +
          '<strong style="font-size:9.5px;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" title="' + escS4(d.label) + '">' + escS4(d.label) + '</strong>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">' +
            '<span style="font-size:8.5px;font-weight:800;color:' + (entry.avail > 0 ? '#86efac' : '#94a3b8') + ';">' + entry.avail + '/' + entry.owned + ' free</span>' +
            '<button type="button" class="v100-dock-place-btn" data-v100dockplace="' + escS4(d.furnId) + '"' + (entry.avail <= 0 ? ' disabled' : '') + '>+ Place</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join('');

    ribbon.querySelectorAll('[data-v100dockplace]').forEach(function (btn) {
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        placeOwnedFurnishingDirectlyFromDock(btn.getAttribute('data-v100dockplace'));
      });
    });
  }

  function installStage4Systems() {
    injectStage4Styles();
    installDenseOverlandCampsAndTelegraphs();
    registerExpandedEmporiumCatalogAndMeshes();
  }

  function installPhase2NextGen() {
    installStage4Systems();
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

      if (!CWP.__v100ChestCtxBridged) {
        CWP.__v100ChestCtxBridged = true;
        var prevGetCtxP2 = CWP.getNearestContextInteractable;
        CWP.getNearestContextInteractable = function () {
          if (!this.pausedByStartMenu && !this.inCombat && this.zone === 'CAMP' && p2State.nearChest && Date.now() >= (p2State.nearChest.respawnAtMs || 0)) {
            return { id: 'V100_OPEN_CHEST', label: 'Unseal ' + p2State.nearChest.label + ' [F]', chest: p2State.nearChest };
          }
          return typeof prevGetCtxP2 === 'function' ? prevGetCtxP2.apply(this, arguments) : null;
        };
      }
    }

    if (typeof document !== 'undefined') {
      var ctxPillEl = document.getElementById('context-action-pill');
      if (ctxPillEl && !ctxPillEl.__v100ChestClickBound) {
        ctxPillEl.__v100ChestClickBound = true;
        ctxPillEl.addEventListener('click', function (ev) {
          var wNow = resolveLiveWorld();
          if (wNow && wNow.zone === 'CAMP' && !wNow.inCombat && p2State.nearChest && Date.now() >= (p2State.nearChest.respawnAtMs || 0)) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            var c = p2State.nearChest;
            p2State.nearChest = null;
            unsealOverlandTreasureChest(c);
          }
        }, true);
      }
      if (!root.__v100ChestKeyBound) {
        root.__v100ChestKeyBound = true;
        root.addEventListener('keydown', function (ev) {
          if (!ev || !ev.key || ev.repeat) return;
          if (ev.target && (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA' || ev.target.tagName === 'SELECT')) return;
          var k = ev.key.toLowerCase();
          var wNow = resolveLiveWorld();
          if ((k === 'f' || k === 'e') && wNow && wNow.zone === 'CAMP' && !wNow.pausedByStartMenu && !wNow.inCombat && p2State.nearChest && Date.now() >= (p2State.nearChest.respawnAtMs || 0)) {
            ev.stopImmediatePropagation();
            var c = p2State.nearChest;
            p2State.nearChest = null;
            unsealOverlandTreasureChest(c);
          }
        }, true);
      }
    }

    if (Models && !Models.__v100Phase2Patched) {
      Models.__v100Phase2Patched = true;
      Models.version = '1.0.0-S1A';
      Models.modelsVersion = '1.0.0-S1A';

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
          var velSpd = (enemy.vx !== undefined && enemy.vz !== undefined) ? Math.hypot(enemy.vx, enemy.vz) : 0.0;
          var eWX = enemy._renderX !== undefined ? enemy._renderX : (enemy.x !== undefined ? enemy.x : mesh.position.x);
          var eWZ = enemy._renderZ !== undefined ? enemy._renderZ : (enemy.z !== undefined ? enemy.z : mesh.position.z);
          var eDisp = 0;
          if (Number.isFinite(ud.__prevWorldX) && Number.isFinite(ud.__prevWorldZ)) {
            var dStep = Math.hypot(eWX - ud.__prevWorldX, eWZ - ud.__prevWorldZ);
            if (dStep < 3.5) eDisp = dStep / stepDt;
          }
          ud.__prevWorldX = eWX;
          ud.__prevWorldZ = eWZ;
          var eRaw = Math.max(velSpd, eDisp);
          if (!Number.isFinite(ud.__smoothSpd)) ud.__smoothSpd = 0;
          ud.__smoothSpd += (eRaw - ud.__smoothSpd) * Math.min(1.0, stepDt * 11.0);
          if (ud.__smoothSpd < 0.05) ud.__smoothSpd = 0;
          var spd = ud.__smoothSpd;
          var isToppled = !!(enemy.statuses && enemy.statuses.BOSS_TOPPLED);
          var acts = ud.actions;
          if (isToppled) {
            ud.glbCloned.position.y = -0.35 * (ud.baseScale || 1.0);
            ud.glbCloned.rotation.x = 0.48;
          } else {
            ud.glbCloned.position.y = 0;
            ud.glbCloned.rotation.x = 0;
            var wWalk = spd > 0.08 ? Math.min(1.0, (spd - 0.08) / 0.52) : 0.0;
            if (acts.idle) acts.idle.setEffectiveWeight(1.0 - wWalk);
            if (acts.walk && acts.walk !== acts.idle) {
              acts.walk.setEffectiveWeight(wWalk);
              acts.walk.setEffectiveTimeScale(Math.max(0.32, Math.min(1.36, spd / 2.15)));
            }
          }
          var monFlashing = !!(enemy && enemy.__v100HitFlashUntilMs && Date.now() < enemy.__v100HitFlashUntilMs);
          ud.mixer.update(monFlashing ? (stepDt * 0.12) : stepDt);
          if (ud.glbCloned && ud.glbCloned.scale) {
            if (monFlashing && !ud.__v100BaseWrapSc) {
              ud.__v100BaseWrapSc = ud.glbCloned.scale.x || 1.0;
              ud.glbCloned.scale.setScalar(ud.__v100BaseWrapSc * 1.045);
            } else if (!monFlashing && ud.__v100BaseWrapSc) {
              ud.glbCloned.scale.setScalar(ud.__v100BaseWrapSc);
              ud.__v100BaseWrapSc = 0;
            }
          }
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
          enhanceKeenEyeHarvestAndChests3D(this.THREE || T, worldGroup, regId);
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
          if (p2State.chestsBuiltRegion !== curReg || !this.lastWorldGroup.getObjectByName('LFG_V100_OverlandChestsGroup')) {
            enhanceKeenEyeHarvestAndChests3D(TR, this.lastWorldGroup, curReg);
          }
          var fNodes = this.lastWorldGroup.getObjectByName('LFG_V090_FieldHarvestNodes');
          if (fNodes && !fNodes.userData.__v100KeenEyeEnhanced) {
            enhanceKeenEyeHarvestAndChests3D(TR, this.lastWorldGroup, curReg);
          }
        }

        stepWeaponSlashPool(dt);
        stepKeenEyeAndTreasureChests(dt, p2State.windUniform.value);
        groundOverlandTelegraphMeshesToTerrain(scene);
        stepRegionalEstateAnimations(dt, p2State.windUniform.value);
        syncOwnedDecorPlacementDock();
        syncVf6SetForgeDropdownAndRecipePills();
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

  
  /* ==========================================================================
   * 8. VF6 SUB-STEP 3 (VF6-03, VF6-07, VF6-08): IMMERSIVE SET-FORGE TIER NAMES,
   *    FARMING-BALANCED SET-FORGE RECIPES + VISUAL HAVE/NEED COST PILLS & LEVEL GATES
   * ========================================================================== */
  var VF6_FORGE_RECIPES = {
    OVERLAND: {
      label: "Wayfarer's Gear (Open World)",
      ore: 28,
      woodFlax: 20,
      ash: 10,
      amber: 0,
      gold: 250
    },
    DUNGEON: {
      label: "Delver's Battle Gear (Dungeons)",
      ore: 65,
      woodFlax: 45,
      ash: 28,
      amber: 4,
      gold: 650
    },
    GRAND_TRIAL: {
      label: "Sovereign Relic Gear (Grand Trials)",
      ore: 130,
      woodFlax: 90,
      ash: 65,
      amber: 12,
      gold: 1500
    }
  };

  var VF6_REGION_MIN_LV = {
    REG_01_ASHENHOLD_BASIN: 1,
    REG_02_QADIRAN_GLASS_WASTES: 10,
    REG_03_STEPPE_SALT_HIGHLANDS: 16,
    REG_04_REED_FEN_LOWLANDS: 20,
    REG_05_FJORD_SUN_PASS: 30,
    REG_06_TIDAL_HARBOR_REACH: 36
  };

  function getCombinedWoodFlaxCount(p) {
    if (!p) return 0;
    return Math.floor(
      (Number(p.silverwoodTimber) || 0) +
      (Number(p.briarFlaxFiber) || 0) +
      (Number(p.fieldMaterials) || 0) +
      Math.floor((Number(p.aetherIronOre) || 0) * 0.35)
    );
  }

  function deductCombinedWoodFlax(p, needed) {
    if (!p || needed <= 0) return;
    var rem = needed;
    var take = function (key) {
      if (rem <= 0 || typeof p[key] !== 'number') return;
      var used = Math.min(p[key], rem);
      p[key] -= used;
      rem -= used;
    };
    take('silverwoodTimber');
    take('briarFlaxFiber');
    take('fieldMaterials');
  }

  function installVf6SetForgeEconomyAndRegionGates() {
    var w = resolveLiveWorld();
    var ss = (w && w.saveStore) || (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore);

    /* 1. Patch SaveStore.forgeMissingClassSetPiece so guaranteed Set-Forge crafting requires real farming (> RNG dungeon clear time!) */
    if (ss && !ss.__v100Vf6ForgeEconomyPatched && typeof ss.forgeMissingClassSetPiece === 'function') {
      ss.__v100Vf6ForgeEconomyPatched = true;
      var origForge = ss.forgeMissingClassSetPiece.bind(ss);
      ss.forgeMissingClassSetPiece = function (classId, weaponArchetypeOrNull, inCombat, cityId, setTier) {
        if (inCombat) return { ok: false, reason: 'Cannot forge relics during active combat.' };
        var p = ss.profile;
        var tierKey = String(setTier || 'DUNGEON').toUpperCase();
        var rec = VF6_FORGE_RECIPES[tierKey] || VF6_FORGE_RECIPES.DUNGEON;

        var haveOre   = Math.floor(Number(p.aetherIronOre) || 0);
        var haveWood  = getCombinedWoodFlaxCount(p);
        var haveAsh   = Math.floor(Number(p.temperingFlux) || 0);
        var haveAmber = Math.floor(Number(p.resonantCatalysts) || 0);
        var haveGold  = Math.floor(Number(p.gold) || 0);

        var missing = [];
        if (haveOre < rec.ore) missing.push((rec.ore - haveOre) + ' Bell-Iron');
        if (haveWood < rec.woodFlax) missing.push((rec.woodFlax - haveWood) + ' Wood/Flax');
        if (haveAsh < rec.ash) missing.push((rec.ash - haveAsh) + ' Cinder-Ash');
        if (rec.amber > 0 && haveAmber < rec.amber) missing.push((rec.amber - haveAmber) + ' First-Bell Amber');
        if (haveGold < rec.gold) missing.push((rec.gold - haveGold) + 'g');

        if (missing.length > 0) {
          var msg = '[SET-FORGE] Farm ' + missing.join(', ') + ' more to craft guaranteed ' + rec.label + ' (or run Dungeons for random drops)!';
          var toast = typeof document !== 'undefined' ? document.getElementById('combat-toast') : null;
          if (toast) { toast.textContent = msg; toast.style.display = 'block'; }
          return { ok: false, reason: msg };
        }

        /* Temporarily top up base resources so origForge succeeds cleanly, then deduct authoritative VF6 farming recipe! */
        var preOre = haveOre, preAsh = haveAsh, preAmber = haveAmber, preGold = haveGold;
        p.aetherIronOre = preOre + 200;
        p.temperingFlux = preAsh + 200;
        p.resonantCatalysts = preAmber + 50;
        p.gold = preGold + 5000;

        var res = origForge(classId, weaponArchetypeOrNull, inCombat, cityId, tierKey);
        if (!res || !res.ok) {
          p.aetherIronOre = preOre;
          p.temperingFlux = preAsh;
          p.resonantCatalysts = preAmber;
          p.gold = preGold;
          return res;
        }

        p.aetherIronOre = Math.max(0, preOre - rec.ore);
        p.temperingFlux = Math.max(0, preAsh - rec.ash);
        p.resonantCatalysts = Math.max(0, preAmber - rec.amber);
        p.gold = Math.max(0, preGold - rec.gold);
        deductCombinedWoodFlax(p, rec.woodFlax);
        ss.save();
        return res;
      };
    }

    /* 2. VF6.1 STRICT LEVEL GATE ACROSS ALL 3 TRAVEL PATHS:
     *    (a) LFGPatchV086_HudWorld.fastTravelToCapitalShrine
     *    (b) Physical Overland Border Gateways (LFGOpenWorld.transitionThroughBorderGate)
     *    (c) Settings -> World Map & Veteran (#atlas-region-detail [data-travelreg]) */
    var getHeroLvNow = function (storeRef) {
      var sRef = storeRef || ss;
      if (!sRef || !sRef.profile) return 1;
      var cid = sRef.profile.activeClassId || 'ironclad_vanguard';
      var cp = sRef.getClassProgress ? sRef.getClassProgress(cid) : { level: 1 };
      return Math.max(1, Number(cp && cp.level) || 1);
    };

    var showRegionLockToast = function (regionId, reqLv, heroLv, viaLabel) {
      var Eng = root.LFGEngine;
      var rg = Eng && Eng.WORLD_ATLAS_V070 && Eng.WORLD_ATLAS_V070.regions && Eng.WORLD_ATLAS_V070.regions[regionId];
      var rName = rg ? (rg.cityName + ' (' + rg.name + ')') : regionId;
      var t = typeof document !== 'undefined' ? document.getElementById('combat-toast') : null;
      if (t) {
        t.textContent = '[' + (viaLabel || 'TERRITORY') + ' LOCKED] ' + rName + ' requires Hero Lv.' + reqLv + '+ (currently Lv.' + heroLv + ') -- level up in Ashenhold Basin first!';
        t.style.display = 'block';
      }
    };

    var HW = root.LFGPatchV086_HudWorld;
    if (HW && typeof HW.fastTravelToCapitalShrine === 'function' && !HW.__v100Vf6TravelGated) {
      HW.__v100Vf6TravelGated = true;
      var origFt = HW.fastTravelToCapitalShrine.bind(HW);
      HW.fastTravelToCapitalShrine = function (regionId) {
        var curW = resolveLiveWorld();
        var curSs = (curW && curW.saveStore) || ss;
        var reqLv = VF6_REGION_MIN_LV[regionId] || 1;
        var heroLv = getHeroLvNow(curSs);
        if (reqLv > 1 && heroLv < reqLv) {
          showRegionLockToast(regionId, reqLv, heroLv, 'WAYSHRINE');
          return false;
        }
        return origFt(regionId);
      };
    }

    var OW = root.LFGOpenWorld;
    if (OW && typeof OW.transitionThroughBorderGate === 'function' && !OW.__v100Vf6BorderGated) {
      OW.__v100Vf6BorderGated = true;
      var origBorder = OW.transitionThroughBorderGate.bind(OW);
      OW.transitionThroughBorderGate = function (world, gateKey, gateDef) {
        var destReg = gateDef && gateDef.toRegion;
        var reqLv = VF6_REGION_MIN_LV[destReg] || 1;
        var curSs = (world && world.saveStore) || ss;
        var heroLv = getHeroLvNow(curSs);
        if (destReg && reqLv > 1 && heroLv < reqLv) {
          /* Gently nudge hero 4.5m back inside the current border road so toast doesn't spam */
          var lh = world && world.getLocalHero ? world.getLocalHero() : null;
          if (lh) {
            if (gateKey === 'NORTH') lh.z = Math.max(-108.5, (lh.z || 0) + 4.5);
            else if (gateKey === 'SOUTH') lh.z = Math.min(108.5, (lh.z || 0) - 4.5);
            else if (gateKey === 'EAST') lh.x = Math.min(108.5, (lh.x || 0) - 4.5);
            else if (gateKey === 'WEST') lh.x = Math.max(-108.5, (lh.x || 0) + 4.5);
            lh.prevX = lh.x; lh.prevZ = lh.z;
          }
          showRegionLockToast(destReg, reqLv, heroLv, 'BORDER GATE');
          return false;
        }
        return origBorder(world, gateKey, gateDef);
      };
    }

    if (typeof document !== 'undefined') {
      var atlasPane = document.getElementById('atlas-region-detail');
      if (atlasPane && !atlasPane.__v100Vf6SettingsTravelGated) {
        atlasPane.__v100Vf6SettingsTravelGated = true;
        atlasPane.addEventListener('click', function (ev) {
          var btn = ev.target && ev.target.closest ? ev.target.closest('[data-travelreg]') : null;
          if (!btn) return;
          var rid = btn.getAttribute('data-travelreg');
          var reqLv = VF6_REGION_MIN_LV[rid] || 1;
          var curW = resolveLiveWorld();
          var curSs = (curW && curW.saveStore) || ss;
          var heroLv = getHeroLvNow(curSs);
          if (reqLv > 1 && heroLv < reqLv) {
            ev.stopImmediatePropagation();
            ev.preventDefault();
            showRegionLockToast(rid, reqLv, heroLv, 'ATLAS TRAVEL');
          }
        }, true);
      }

      /* Decorate Settings -> World Map travel buttons with Lock status when open */
      var setModal = document.getElementById('settings-modal');
      if (setModal && setModal.classList.contains('active') && atlasPane) {
        var heroLvUi = getHeroLvNow(ss);
        var tBtns = atlasPane.querySelectorAll('[data-travelreg]');
        for (var bi = 0; bi < tBtns.length; bi++) {
          var tb = tBtns[bi];
          var ridB = tb.getAttribute('data-travelreg');
          var reqB = VF6_REGION_MIN_LV[ridB] || 1;
          if (reqB > 1 && heroLvUi < reqB) {
            var lockTxt = 'Locked (Requires Lv.' + reqB + '+)';
            if (tb.textContent !== lockTxt) tb.textContent = lockTxt;
            tb.style.opacity = '0.62';
            tb.style.borderColor = '#ef4444';
          }
        }
      }
    }
  }

  function syncVf6SetForgeDropdownAndRecipePills() {
    if (typeof document === 'undefined') return;
    installVf6SetForgeEconomyAndRegionGates();

    var sel = document.getElementById('gd-forge-tier-select');
    if (!sel) return;

    /* VF6-07 FIX: Rename Set-Forge dropdown options to grounded RPG titles & remove 3pc Raid bonus spoiler! */
    if (!sel.__v100Vf6Renamed) {
      sel.__v100Vf6Renamed = true;
      var optOver = sel.querySelector('option[value="OVERLAND"]');
      var optDng  = sel.querySelector('option[value="DUNGEON"]');
      var optGt   = sel.querySelector('option[value="GRAND_TRIAL"]');
      if (optOver) optOver.textContent = VF6_FORGE_RECIPES.OVERLAND.label;
      if (optDng)  optDng.textContent  = VF6_FORGE_RECIPES.DUNGEON.label;
      if (optGt)   optGt.textContent   = VF6_FORGE_RECIPES.GRAND_TRIAL.label;
      sel.addEventListener('change', syncVf6SetForgeDropdownAndRecipePills);
    }

    var gd = document.getElementById('gear-drawer');
    if (!gd || !gd.classList.contains('open')) return;
    var w = resolveLiveWorld();
    var ss = (w && w.saveStore) || (root.LFGPhase1Master && root.LFGPhase1Master.state && root.LFGPhase1Master.state.saveStore);
    if (!ss || !ss.profile) return;

    var p = ss.profile;
    var tierKey = String(sel.value || 'DUNGEON').toUpperCase();
    var rec = VF6_FORGE_RECIPES[tierKey] || VF6_FORGE_RECIPES.DUNGEON;

    var haveOre   = Math.floor(Number(p.aetherIronOre) || 0);
    var haveWood  = getCombinedWoodFlaxCount(p);
    var haveAsh   = Math.floor(Number(p.temperingFlux) || 0);
    var haveAmber = Math.floor(Number(p.resonantCatalysts) || 0);
    var haveGold  = Math.floor(Number(p.gold) || 0);

    var pillBox = document.getElementById('v100-forge-recipe-pills');
    if (!pillBox) {
      pillBox = document.createElement('div');
      pillBox.id = 'v100-forge-recipe-pills';
      pillBox.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;padding-top:4px;border-top:1px solid rgba(212,175,55,0.22);font-size:9.2px;';
      var forgeRow = sel.parentElement && sel.parentElement.parentElement;
      if (forgeRow) forgeRow.appendChild(pillBox);
    }

    var mkPill = function (lbl, have, need) {
      if (need <= 0) return '';
      var ok = have >= need;
      var col = ok ? '#86efac' : '#fca5a5';
      var bdr = ok ? 'rgba(74,222,128,0.55)' : 'rgba(248,113,113,0.55)';
      return '<span style="padding:2px 6px;border-radius:6px;background:rgba(12,10,24,0.92);border:1px solid ' + bdr + ';color:' + col + ';font-weight:800;">' +
        lbl + ': ' + have + '/' + need + '</span>';
    };

    var canAfford = (haveOre >= rec.ore && haveWood >= rec.woodFlax && haveAsh >= rec.ash && haveAmber >= rec.amber && haveGold >= rec.gold);
    var html =
      '<span style="width:100%;color:#93c5fd;font-size:8.8px;font-weight:800;">Guaranteed Non-Duplicate Forge Recipe (Have / Need):</span>' +
      mkPill('Bell-Iron', haveOre, rec.ore) +
      mkPill('Wood/Flax', haveWood, rec.woodFlax) +
      mkPill('Cinder-Ash', haveAsh, rec.ash) +
      mkPill('Bell-Amber', haveAmber, rec.amber) +
      mkPill('Gold', haveGold, rec.gold);

    if (pillBox.dataset.sig !== html) {
      pillBox.dataset.sig = html;
      pillBox.innerHTML = html;
    }

    var armBtn = document.getElementById('gd-forge-armor-btn');
    var wpnBtn = document.getElementById('gd-forge-wpn-btn');
    if (armBtn) armBtn.style.opacity = canAfford ? '1' : '0.62';
    if (wpnBtn) wpnBtn.style.opacity = canAfford ? '1' : '0.62';
  }

  root.LFGPhase2NextGen = {
    version: '1.0.5-STEP9B',
    STAGE4_NEW_FURNISHINGS: STAGE4_NEW_FURNISHINGS,
    state: p2State,
    DEFAULT_MANIFEST: DEFAULT_MANIFEST,
    preloadAllPhase2Glbs: preloadAllPhase2Glbs,
    computeTrueRenderedBounds: computeTrueRenderedBounds,
    ensureRegionTreasureChests: ensureRegionTreasureChests,
    unsealOverlandTreasureChest: unsealOverlandTreasureChest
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
