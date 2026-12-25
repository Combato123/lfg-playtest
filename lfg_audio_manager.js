/**
 * Looking for Group (LFG) - Standalone Background Music, Seasonal DSP, True Randomized Shuffle & Dynamic Crossfade Manager
 * Module: lfg_audio_manager.js (v1.2.0-V242 - True Fisher-Yates World & Boss Shuffle Queues, Random Startup Track & Anti-Dropout Crossfade Guard)
 * Compatible with lfg_engine.js v3.3.0 / v3.4.0, lfg_render_hud.js v0.8.2 & lfg_soundboard_preview.html
 */

export const LFG_AUDIO_CATALOG = {
  HUB_SAFE: {
    id: "HUB_SAFE",
    category: "hub",
    label: "Hearthside Sanctuary",
    file: "Hearthside Sanctuary (a2e68b29).mp3",
    baseGain: 0.85,
    fadeMs: 1200
  },
  WORLD_REG_01: {
    id: "WORLD_REG_01",
    category: "world",
    regionId: "REG_01_ASHENHOLD_BASIN",
    label: "Ashenhold Basin - Overworld Wanderlust",
    file: "Overworld Wanderlust (e44ec79e).mp3",
    baseGain: 0.88,
    fadeMs: 1200
  },
  WORLD_REG_02: {
    id: "WORLD_REG_02",
    category: "world",
    regionId: "REG_02_QADIRAN_GLASS_WASTES",
    label: "Qadiran Glass Wastes - Glass Dunes",
    file: "Glass Dunes (47cfecd6).mp3",
    baseGain: 0.88,
    fadeMs: 1200
  },
  WORLD_REG_03: {
    id: "WORLD_REG_03",
    category: "world",
    regionId: "REG_03_STEPPE_SALT_HIGHLANDS",
    label: "Steppe & Salt Highlands - Highland Ridge",
    file: "Highland Ridge (ebeb3101).mp3",
    baseGain: 0.88,
    fadeMs: 1200
  },
  WORLD_REG_04: {
    id: "WORLD_REG_04",
    category: "world",
    regionId: "REG_04_REED_FEN_LOWLANDS",
    label: "Reed-Fen Lowlands - Sunken Marsh Ziggurat",
    file: "Sunken Marsh Ziggurat (3094fb2d).mp3",
    baseGain: 0.88,
    fadeMs: 1200
  },
  WORLD_REG_05: {
    id: "WORLD_REG_05",
    category: "world",
    regionId: "REG_05_FJORD_SUN_PASS",
    label: "Fjord & Sun-Pass - Glacial Terrace",
    file: "Glacial Terrace (6b140cc7).mp3",
    baseGain: 0.88,
    fadeMs: 1200
  },
  WORLD_REG_06: {
    id: "WORLD_REG_06",
    category: "world",
    regionId: "REG_06_TIDAL_HARBOR_REACH",
    label: "Tidal Harbor Reach - Sunken Shrine",
    file: "Sunken Shrine (575ad702).mp3",
    baseGain: 0.88,
    fadeMs: 1200
  },
  BOSS_SUBBOSS_AMBUSH: {
    id: "BOSS_SUBBOSS_AMBUSH",
    category: "boss",
    label: "Ambush Protocol (Sub-Boss & Cave Delve)",
    file: "Ambush Protocol (06f0191d).mp3",
    baseGain: 0.96,
    fadeMs: 320
  },
  BOSS_CONSTRUCT_HORROR: {
    id: "BOSS_CONSTRUCT_HORROR",
    category: "boss",
    label: "Abyssal Protocol (Construct & Gothic Horror)",
    file: "Abyssal Protocol (43c45560).mp3",
    baseGain: 0.98,
    fadeMs: 320
  },
  BOSS_MAJOR_DUNGEON: {
    id: "BOSS_MAJOR_DUNGEON",
    category: "boss",
    label: "Boss Battle (Cathedral & Reliquary Final Boss)",
    file: "Boss Battle (4fef1620).mp3",
    baseGain: 1.0,
    fadeMs: 300
  },
  BOSS_ELEMENTAL_WARLORD: {
    id: "BOSS_ELEMENTAL_WARLORD",
    category: "boss",
    label: "Warlord Reckoning (Desert, Steppe & Forge Boss)",
    file: "Warlord Reckoning (7133910c).mp3",
    baseGain: 0.98,
    fadeMs: 320
  },
  BOSS_GLACIAL_TIDAL: {
    id: "BOSS_GLACIAL_TIDAL",
    category: "boss",
    label: "Grand Finale (Fjord, Sky-Pass & Tidal Sovereign)",
    file: "Grand Finale (09ce38e8).mp3",
    baseGain: 1.0,
    fadeMs: 300
  },
  BOSS_GRAND_TRIAL: {
    id: "BOSS_GRAND_TRIAL",
    category: "boss",
    label: "Obsidian Sovereign (8-Hero Grand Trial Raid)",
    file: "Obsidian Sovereign (e885689c).mp3",
    baseGain: 1.0,
    fadeMs: 280
  },
  BOSS_APEX_SOVEREIGN: {
    id: "BOSS_APEX_SOVEREIGN",
    category: "boss",
    label: "Final Confrontation (Pale Sovereign & First-Bell Eidolon)",
    file: "Final Confrontation (82b6fd00).mp3",
    baseGain: 1.0,
    fadeMs: 280
  }
};

const EXPLORATION_POOL = [
  "HUB_SAFE",
  "WORLD_REG_01",
  "WORLD_REG_02",
  "WORLD_REG_03",
  "WORLD_REG_04",
  "WORLD_REG_05",
  "WORLD_REG_06"
];

const BOSS_POOL = [
  "BOSS_SUBBOSS_AMBUSH",
  "BOSS_CONSTRUCT_HORROR",
  "BOSS_MAJOR_DUNGEON",
  "BOSS_ELEMENTAL_WARLORD",
  "BOSS_GLACIAL_TIDAL",
  "BOSS_GRAND_TRIAL",
  "BOSS_APEX_SOVEREIGN"
];

const STORAGE_KEY = "lfg_audio_prefs_v1";
const LAST_START_KEY = "lfg_audio_last_start_v242";
const LAST_BOSS_KEY = "lfg_audio_last_boss_v242";

function fisherYatesShuffle(list, avoidFirstId) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const r = Math.floor(Math.random() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[r];
    arr[r] = tmp;
  }
  if (avoidFirstId && arr.length > 1 && arr[0] === avoidFirstId) {
    const swapIdx = 1 + Math.floor(Math.random() * (arr.length - 1));
    const t = arr[0];
    arr[0] = arr[swapIdx];
    arr[swapIdx] = t;
  }
  return arr;
}

export class LFGAudioManager {
  constructor(options = {}) {
    this.basePath = (options.basePath || "./audio").replace(/\/+$/, "");
    this.fallbackBasePath = "../audio";
    this.volume = 0.45;
    this.muted = false;
    this._v222Default45Migrated = false;
    this.dialogueDucked = false;
    this.unlocked = false;
    this.currentTrackId = null;
    this.pendingTrackId = null;
    this.jukeboxOverrideTrackId = null;
    this.savedPositions = {};
    this._listeners = new Set();
    this._dspConnected = false;
    this._boundSaveStore = null;

    /* V242 True Non-Repeating Shuffle Decks (Exploration & Boss) */
    let prevStart = "";
    let prevBoss = "";
    try {
      if (typeof localStorage !== "undefined") {
        prevStart = localStorage.getItem(LAST_START_KEY) || "";
        prevBoss = localStorage.getItem(LAST_BOSS_KEY) || "";
      }
    } catch (_) {}

    this._worldShuffleDeck = fisherYatesShuffle(EXPLORATION_POOL, prevStart);
    this._bossShuffleDeck = fisherYatesShuffle(BOSS_POOL, prevBoss);
    this._jukeboxDeck = fisherYatesShuffle(EXPLORATION_POOL.concat(BOSS_POOL), prevStart);

    this._activeWorldTrackId = this._popNextWorldTrack(prevStart);
    try {
      if (typeof localStorage !== "undefined" && this._activeWorldTrackId) {
        localStorage.setItem(LAST_START_KEY, this._activeWorldTrackId);
      }
    } catch (_) {}

    this._activeBossEncounterKey = "";
    this._activeBossTrackId = null;
    this._bossExitHoldUntilMs = 0;
    this._lastWorldZoneSig = "";

    this._loadPrefs();

    this.decks = [this._createDeck(0), this._createDeck(1)];
    this.activeDeckIdx = 0;
    this._fadeRaf = null;
    this._unlockHandler = this._handleUserGesture.bind(this);
    this._bindAutoUnlock();
    this._installPlaybackWatchdog();

    /* Queue random startup song immediately for instant playback on first tap/gesture */
    this.pendingTrackId = this._activeWorldTrackId;
  }

  _popNextWorldTrack(avoidId) {
    if (!Array.isArray(this._worldShuffleDeck) || this._worldShuffleDeck.length === 0) {
      this._worldShuffleDeck = fisherYatesShuffle(EXPLORATION_POOL, avoidId || this._activeWorldTrackId);
    }
    if (avoidId && this._worldShuffleDeck.length > 1 && this._worldShuffleDeck[0] === avoidId) {
      const first = this._worldShuffleDeck.shift();
      this._worldShuffleDeck.push(first);
    }
    const picked = this._worldShuffleDeck.shift() || EXPLORATION_POOL[0];
    this._activeWorldTrackId = picked;
    return picked;
  }

  _popNextBossTrack(avoidId) {
    if (!Array.isArray(this._bossShuffleDeck) || this._bossShuffleDeck.length === 0) {
      this._bossShuffleDeck = fisherYatesShuffle(BOSS_POOL, avoidId || this._activeBossTrackId);
    }
    if (avoidId && this._bossShuffleDeck.length > 1 && this._bossShuffleDeck[0] === avoidId) {
      const first = this._bossShuffleDeck.shift();
      this._bossShuffleDeck.push(first);
    }
    const picked = this._bossShuffleDeck.shift() || BOSS_POOL[0];
    this._activeBossTrackId = picked;
    try {
      if (typeof localStorage !== "undefined" && picked) {
        localStorage.setItem(LAST_BOSS_KEY, picked);
      }
    } catch (_) {}
    return picked;
  }

  _createDeck(deckIndex) {
    if (typeof Audio === "undefined") return null;
    const el = new Audio();
    /* V242: Disable single-song loop so finished songs advance into the next shuffled track! */
    el.loop = false;
    el.preload = "auto";
    el.playsInline = true;
    el.volume = 0;

    el.addEventListener("ended", () => {
      if (this.activeDeckIdx !== deckIndex) return;
      const finishedId = el.dataset.trackId || this.currentTrackId;
      if (finishedId) delete this.savedPositions[finishedId];

      if (this.jukeboxOverrideTrackId) {
        this.cycleJukeboxTrack();
        return;
      }
      const meta = finishedId ? LFG_AUDIO_CATALOG[finishedId] : null;
      if (meta && meta.category === "boss" && this._activeBossEncounterKey) {
        const nextBoss = this._popNextBossTrack(finishedId);
        this.playTrack(nextBoss, { forceRestart: true, fadeMs: 320 });
      } else {
        const nextWorld = this._popNextWorldTrack(finishedId);
        this.playTrack(nextWorld, { forceRestart: true, fadeMs: 1100 });
      }
    });

    el.addEventListener("error", () => {
      const tid = el.dataset.trackId;
      if (tid && el.dataset.triedFallback !== "1") {
        el.dataset.triedFallback = "1";
        const meta = LFG_AUDIO_CATALOG[tid];
        if (meta) {
          el.src = `${this.fallbackBasePath}/${encodeURIComponent(meta.file)}`;
          el.load();
          if (this.unlocked && this.currentTrackId === tid) {
            el.play().catch(() => {});
          }
        }
      } else if (this.activeDeckIdx === deckIndex && this.unlocked) {
        /* Skip gracefully to next shuffled track if an asset ever fails */
        const nextFallback = this._popNextWorldTrack(tid);
        this.playTrack(nextFallback, { forceRestart: true, fadeMs: 500 });
      }
    });
    return el;
  }

  _installPlaybackWatchdog() {
    if (typeof window === "undefined") return;
    /* Recovers silently from mobile Chrome mid-song audio stalls, stuck dialogue ducking, or background resume */
    setInterval(() => {
      if (!this.unlocked || this.muted || this.volume <= 0.005) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") return;

      /* Auto-clear stuck dialogueDucked if no quest dialogue modal is actually open on screen */
      if (this.dialogueDucked && typeof document !== "undefined") {
        const qm1 = document.getElementById("v090-quest-modal");
        const qm2 = document.getElementById("v100-quest-journal-modal");
        const anyDiagOpen = Boolean(
          (qm1 && qm1.classList.contains("active") && qm1.style.display !== "none") ||
          (qm2 && qm2.classList.contains("active") && qm2.style.display !== "none")
        );
        if (!anyDiagOpen) {
          this.setDialogueDucking(false);
        }
      }

      const deck = this.decks[this.activeDeckIdx];
      if (!deck || !this.currentTrackId) return;
      if (deck.ended) return;

      if (deck.paused && deck.readyState >= 2) {
        deck.play().catch(() => {});
      }
      if (!this._fadeRaf) {
        const wantVol = this.getEffectiveVolume(this.currentTrackId);
        if (Math.abs(deck.volume - wantVol) > 0.04) {
          deck.volume = wantVol;
        }
      }
    }, 1800);

    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible" && this.unlocked && !this.muted && this.currentTrackId) {
          const deck = this.decks[this.activeDeckIdx];
          if (deck && deck.paused && !deck.ended) {
            deck.play().catch(() => {});
          }
        }
      });
    }
  }

  bindSaveStore(saveStore) {
    this._boundSaveStore = saveStore;
    if (saveStore && saveStore.profile && saveStore.profile.settings) {
      const st = saveStore.profile.settings;
      if (!st.v222Vol45Migrated) {
        st.v222Vol45Migrated = true;
        st.v215Vol50Migrated = true;
        const curV = Number(st.musicVolume);
        if (st.musicVolume === undefined || !Number.isFinite(curV) || curV >= 0.495) {
          st.musicVolume = 0.45;
        }
      }
      if (typeof st.musicVolume === "number") this.volume = Math.max(0, Math.min(1, st.musicVolume));
      else { this.volume = 0.45; st.musicVolume = 0.45; }
      if (typeof st.muted === "boolean") this.muted = st.muted;
      this._v222Default45Migrated = true;
      this._savePrefs();
      this._applyImmediateGain();
      this._emit();
    }
  }

  connectWebAudioDspBus(audioCtx, destinationNode) {
    if (this._dspConnected || !audioCtx || !destinationNode) return false;
    if (typeof window !== "undefined" && window.location && window.location.protocol === "file:") {
      return false;
    }
    try {
      this._mediaNodes = [];
      for (let i = 0; i < this.decks.length; i++) {
        const d = this.decks[i];
        if (d) {
          const srcNode = audioCtx.createMediaElementSource(d);
          srcNode.connect(destinationNode);
          this._mediaNodes.push(srcNode);
        }
      }
      this._dspConnected = true;
      return true;
    } catch (_) {
      return false;
    }
  }

  _loadPrefs() {
    try {
      const raw = typeof localStorage !== "undefined" ? localStorage.getItem(STORAGE_KEY) : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.volume === "number") {
          if (!parsed.v222Default45 && parsed.volume >= 0.495) {
            this.volume = 0.45;
          } else {
            this.volume = Math.max(0, Math.min(1, parsed.volume));
          }
        }
        if (typeof parsed.muted === "boolean") this.muted = parsed.muted;
        this._v222Default45Migrated = true;
      }
    } catch (_) {}
  }

  _savePrefs() {
    try {
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          volume: this.volume,
          muted: this.muted,
          v215Default50: true,
          v222Default45: true
        }));
      }
      if (this._boundSaveStore && this._boundSaveStore.profile && this._boundSaveStore.profile.settings) {
        this._boundSaveStore.profile.settings.musicVolume = this.volume;
        this._boundSaveStore.profile.settings.muted = this.muted;
        this._boundSaveStore.profile.settings.v215Vol50Migrated = true;
        this._boundSaveStore.profile.settings.v222Vol45Migrated = true;
      }
    } catch (_) {}
  }

  _bindAutoUnlock() {
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") return;
    ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
      window.addEventListener(evt, this._unlockHandler, { passive: true, capture: true });
    });
  }

  _handleUserGesture() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (typeof window !== "undefined" && typeof window.removeEventListener === "function") {
      ["pointerdown", "touchstart", "click", "keydown"].forEach((evt) => {
        window.removeEventListener(evt, this._unlockHandler, { capture: true });
      });
    }
    const target = this.pendingTrackId || this._activeWorldTrackId;
    this.pendingTrackId = null;
    if (target) {
      this.playTrack(target, { forceRestart: false });
    }
    this._emit();
  }

  getTrackUrl(trackId) {
    const meta = LFG_AUDIO_CATALOG[trackId];
    if (!meta) return "";
    return `${this.basePath}/${encodeURIComponent(meta.file)}`;
  }

  getEffectiveVolume(trackId = this.currentTrackId) {
    if (this.muted) return 0;
    const meta = LFG_AUDIO_CATALOG[trackId] || { baseGain: 0.9 };
    const duckMult = this.dialogueDucked ? 0.42 : 1.0;
    return Math.max(0, Math.min(1, this.volume * meta.baseGain * duckMult));
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, Number(val) || 0));
    if (this.volume > 0 && this.muted) this.muted = false;
    this._savePrefs();
    this._applyImmediateGain();
    this._emit();
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    this._savePrefs();
    this._applyImmediateGain();
    this._emit();
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setDialogueDucking(isActive) {
    const next = Boolean(isActive);
    if (this.dialogueDucked === next) return;
    this.dialogueDucked = next;
    this._applyImmediateGain();
    this._emit();
  }

  cycleJukeboxTrack() {
    if (!Array.isArray(this._jukeboxDeck) || this._jukeboxDeck.length === 0) {
      this._jukeboxDeck = fisherYatesShuffle(EXPLORATION_POOL.concat(BOSS_POOL), this.currentTrackId);
    }
    const nextId = this._jukeboxDeck.shift();
    this.jukeboxOverrideTrackId = nextId;
    if (nextId) {
      this.playTrack(nextId, { forceRestart: true, fadeMs: 420 });
      const meta = LFG_AUDIO_CATALOG[nextId];
      return { trackId: nextId, label: meta ? meta.label : nextId };
    }
    return { trackId: null, label: "Shuffled Six Lands Soundtrack" };
  }

  shuffleNextTrackNow() {
    this.jukeboxOverrideTrackId = null;
    const curMeta = this.currentTrackId ? LFG_AUDIO_CATALOG[this.currentTrackId] : null;
    if (curMeta && curMeta.category === "boss" && this._activeBossEncounterKey) {
      const nb = this._popNextBossTrack(this.currentTrackId);
      this.playTrack(nb, { forceRestart: true, fadeMs: 320 });
      return nb;
    }
    const nw = this._popNextWorldTrack(this.currentTrackId);
    this.playTrack(nw, { forceRestart: true, fadeMs: 520 });
    return nw;
  }

  _applyImmediateGain() {
    const deck = this.decks[this.activeDeckIdx];
    if (deck && !this._fadeRaf && this.currentTrackId) {
      deck.volume = this.getEffectiveVolume(this.currentTrackId);
    }
  }

  playTrack(trackId, opts = {}) {
    const nextMeta = LFG_AUDIO_CATALOG[trackId];
    if (!nextMeta) return;
    if (this.currentTrackId === trackId && !opts.forceRestart) {
      const curDeck = this.decks[this.activeDeckIdx];
      if (curDeck && curDeck.paused && this.unlocked && !this.muted && !curDeck.ended) {
        curDeck.play().catch(() => {});
      }
      return;
    }

    if (!this.unlocked) {
      this.pendingTrackId = trackId;
      this._emit();
      return;
    }

    const prevTrackId = this.currentTrackId;
    const prevMeta = prevTrackId ? LFG_AUDIO_CATALOG[prevTrackId] : null;
    const outDeck = this.decks[this.activeDeckIdx];
    const nextDeckIdx = (this.activeDeckIdx + 1) % 2;
    const inDeck = this.decks[nextDeckIdx];
    if (!inDeck) return;

    /* V242 ANTI-DROPOUT GUARD:
     * If inDeck is ALREADY loaded & playing this exact track from a brief crossfade reversal,
     * preserve its current volume & currentTime instead of snapping volume = 0 and creating silence! */
    const alreadyWarmSameTrack = (
      inDeck.dataset.trackId === trackId &&
      !opts.forceRestart &&
      !inDeck.paused &&
      inDeck.currentTime > 0.15
    );

    if (prevMeta && prevMeta.category !== "boss" && outDeck && outDeck.currentTime > 1 && !outDeck.ended) {
      this.savedPositions[prevTrackId] = outDeck.currentTime;
    }

    if (this._fadeRaf) {
      cancelAnimationFrame(this._fadeRaf);
      this._fadeRaf = null;
    }

    this.activeDeckIdx = nextDeckIdx;
    this.currentTrackId = trackId;

    const nextUrl = this.getTrackUrl(trackId);
    const trackChangedOnDeck = (inDeck.dataset.trackId !== trackId);
    if (trackChangedOnDeck) {
      inDeck.dataset.triedFallback = "0";
      inDeck.src = nextUrl;
      inDeck.dataset.trackId = trackId;
    }

    const resumeTime = (nextMeta.category === "boss" || opts.forceRestart)
      ? 0
      : (this.savedPositions[trackId] || 0);

    const startCrossfade = () => {
      const startInVol = alreadyWarmSameTrack ? inDeck.volume : 0;
      if (!alreadyWarmSameTrack) {
        try {
          if (resumeTime > 0 && inDeck.duration && resumeTime < inDeck.duration - 3) {
            inDeck.currentTime = resumeTime;
          } else if (trackChangedOnDeck || opts.forceRestart || inDeck.ended) {
            inDeck.currentTime = 0;
          }
        } catch (_) {}
        inDeck.volume = 0;
      }

      const playPromise = inDeck.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(() => {
          this.unlocked = false;
          this.pendingTrackId = trackId;
          this.currentTrackId = null;
          this._bindAutoUnlock();
        });
      }

      const fadeDuration = typeof opts.fadeMs === "number" ? opts.fadeMs : nextMeta.fadeMs;
      const startOutVol = outDeck ? outDeck.volume : 0;
      const t0 = performance.now();

      const step = (now) => {
        const p = Math.min(1, (now - t0) / Math.max(80, fadeDuration));
        const targetInVol = this.getEffectiveVolume(trackId);
        const curveIn = Math.sin(p * Math.PI * 0.5);
        inDeck.volume = startInVol + (targetInVol - startInVol) * curveIn;
        if (outDeck && outDeck !== inDeck) {
          outDeck.volume = startOutVol * Math.cos(p * Math.PI * 0.5);
        }
        if (p < 1) {
          this._fadeRaf = requestAnimationFrame(step);
        } else {
          this._fadeRaf = null;
          inDeck.volume = this.getEffectiveVolume(trackId);
          if (outDeck && outDeck !== inDeck) {
            outDeck.pause();
            outDeck.volume = 0;
          }
        }
      };

      this._fadeRaf = requestAnimationFrame(step);
      this._emit();
    };

    if (inDeck.readyState >= 1) {
      startCrossfade();
    } else {
      inDeck.addEventListener("loadedmetadata", startCrossfade, { once: true });
      inDeck.load();
    }
  }

  resolveTrackForState(state = {}) {
    if (!state) return this._activeWorldTrackId || this._popNextWorldTrack();

    const zone = String(state.zone || state.areaType || "").toLowerCase();
    const regionId = String(state.regionId || "REG_01_ASHENHOLD_BASIN");
    const instanceId = String(state.instanceId || "").toUpperCase();
    const beatIndex = Number(state.beatIndex || state.currentBeat || 0);
    const nowMs = Date.now();

    if (this.jukeboxOverrideTrackId && zone !== "camp" && zone !== "home" && !state.isPregameMenu) {
      this.jukeboxOverrideTrackId = null;
    }
    if (this.jukeboxOverrideTrackId && (zone === "camp" || zone === "home" || state.isPregameMenu) && !state.inCombat) {
      return this.jukeboxOverrideTrackId;
    }

    const activeEnemies = Array.isArray(state.enemies)
      ? state.enemies.filter((e) => e && e.hp > 0 && !e.dead && !e.isFriendlySparPartner && !e.__v100SparPartner)
      : [];
    const liveBoss = state.activeBoss && state.activeBoss.hp > 0
      ? state.activeBoss
      : activeEnemies.find((e) => e.isBoss || e.isMiniBoss || e.tier === "BOSS" || e.tier === "SUB_BOSS" || e.tier === "RAID_BOSS");

    const isBossEncounter = Boolean(
      !state.isPregameMenu &&
      state.inCombat !== false && (
        liveBoss ||
        state.isBossFight ||
        (instanceId.startsWith("GT-") && state.inCombat)
      )
    );

    if (isBossEncounter) {
      this._bossExitHoldUntilMs = nowMs + 1850;
      const bossIdent = String(
        (liveBoss && (liveBoss.id || liveBoss.name || liveBoss.title)) ||
        state.bossName ||
        `${instanceId}:beat${beatIndex}`
      );
      const encKey = `${zone}:${instanceId}:${bossIdent}`;
      if (this._activeBossEncounterKey !== encKey || !this._activeBossTrackId) {
        this._activeBossEncounterKey = encKey;
        this._activeBossTrackId = this._popNextBossTrack(this._activeBossTrackId);
      }
      return this._activeBossTrackId;
    }

    /* 1.85s debounce when boss/combat flickers so brief wave gaps NEVER cut out the music mid-song! */
    if (this._activeBossEncounterKey && this._activeBossTrackId) {
      if (state.inCombat && zone === "dungeon" && nowMs < this._bossExitHoldUntilMs) {
        return this._activeBossTrackId;
      }
      this._activeBossEncounterKey = "";
      this._activeBossTrackId = null;
      /* Deal a fresh shuffled exploration track after completing a boss encounter */
      this._popNextWorldTrack(this._activeWorldTrackId);
    }

    /* Advance to a fresh shuffled exploration track when traveling across major Regions */
    const zoneSig = state.isPregameMenu ? "PREGAME" : `${zone}:${regionId}`;
    if (this._lastWorldZoneSig && this._lastWorldZoneSig !== zoneSig) {
      const wasPregame = (this._lastWorldZoneSig === "PREGAME");
      this._lastWorldZoneSig = zoneSig;
      if (!wasPregame) {
        this._popNextWorldTrack(this._activeWorldTrackId);
      }
    } else if (!this._lastWorldZoneSig) {
      this._lastWorldZoneSig = zoneSig;
    }

    return this._activeWorldTrackId || this._popNextWorldTrack();
  }

  syncFromGameState(state = {}) {
    if (typeof state.dialogueOpen === "boolean") {
      this.setDialogueDucking(state.dialogueOpen);
    }
    const targetTrack = this.resolveTrackForState(state);
    this.playTrack(targetTrack);
    return targetTrack;
  }

  onChange(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _emit() {
    const snap = {
      currentTrackId: this.currentTrackId,
      track: this.currentTrackId ? LFG_AUDIO_CATALOG[this.currentTrackId] : null,
      volume: this.volume,
      muted: this.muted,
      dialogueDucked: this.dialogueDucked,
      jukeboxOverrideTrackId: this.jukeboxOverrideTrackId,
      unlocked: this.unlocked
    };
    this._listeners.forEach((fn) => {
      try { fn(snap); } catch (_) {}
    });
  }

  mountSettingsControls(containerEl) {
    if (!containerEl || containerEl.dataset.lfgAudioMounted === "1") return null;
    containerEl.dataset.lfgAudioMounted = "1";
    const wrap = document.createElement("div");
    wrap.className = "lfg-audio-settings-card";
    wrap.style.cssText = [
      "background:rgba(14,16,24,0.92)",
      "border:1px solid rgba(212,175,95,0.45)",
      "border-radius:10px",
      "padding:10px 12px",
      "color:#e9e4d8",
      "font-family:system-ui,-apple-system,sans-serif",
      "font-size:13px",
      "display:flex",
      "flex-direction:column",
      "gap:8px"
    ].join(";");

    wrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <strong style="color:#f0c96b;letter-spacing:0.04em;font-size:12px;text-transform:uppercase;">14-Track Shuffled Soundtrack &amp; Crossfade</strong>
        <div style="display:flex;gap:6px;">
          <button type="button" data-lfg-jukebox style="background:#232738;color:#fde047;border:1px solid rgba(240,201,107,0.4);border-radius:6px;padding:4px 9px;font-size:11px;cursor:pointer;min-height:30px;">Shuffle Next Track</button>
          <button type="button" data-lfg-mute style="background:#232738;color:#f3efe6;border:1px solid rgba(240,201,107,0.4);border-radius:6px;padding:4px 10px;font-size:12px;cursor:pointer;min-height:30px;"></button>
        </div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <span style="font-size:12px;opacity:0.85;min-width:42px;font-weight:700;" data-lfg-vol-label></span>
        <input type="range" min="0" max="100" step="1" data-lfg-vol-slider style="flex:1;accent-color:#d4af5f;cursor:pointer;" />
      </div>
      <div style="font-size:11px;color:#86efac;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" data-lfg-now-playing></div>
    `;

    const btnMute = wrap.querySelector("[data-lfg-mute]");
    const btnJuke = wrap.querySelector("[data-lfg-jukebox]");
    const slider = wrap.querySelector("[data-lfg-vol-slider]");
    const volLabel = wrap.querySelector("[data-lfg-vol-label]");
    const nowPlaying = wrap.querySelector("[data-lfg-now-playing]");

    const refreshUI = () => {
      const pct = Math.round(this.volume * 100);
      slider.value = String(pct);
      volLabel.textContent = this.muted ? "MUTE" : `${pct}%`;
      btnMute.textContent = this.muted ? "Unmute" : "Mute";
      const meta = this.currentTrackId ? LFG_AUDIO_CATALOG[this.currentTrackId] : null;
      const modePrefix = this.jukeboxOverrideTrackId ? "[Shuffle Pick] " : "[Auto Shuffle] ";
      nowPlaying.textContent = meta
        ? `${modePrefix}Now Playing: ${meta.label}`
        : (this.pendingTrackId ? "Tap screen to start random Six Lands track" : "Standby");
    };

    btnMute.addEventListener("click", () => this.toggleMute());
    btnJuke.addEventListener("click", () => this.shuffleNextTrackNow());
    slider.addEventListener("input", (e) => this.setVolume(Number(e.target.value) / 100));

    this.onChange(refreshUI);
    refreshUI();
    containerEl.appendChild(wrap);
    return wrap;
  }
}

export const LFGAudio = new LFGAudioManager({ basePath: "./audio" });
if (typeof window !== "undefined") {
  window.LFGAudio = LFGAudio;
  window.LFG_AUDIO_CATALOG = LFG_AUDIO_CATALOG;

  const maybeBootBrandSplash = () => {
    if (window.__LFG_BRAND_SPLASH_APPLIED__) return;
    if (typeof document !== "undefined" && (document.getElementById("webgl-canvas") || document.getElementById("pregame-start-screen") || window.LFGEngine)) {
      import("./lfg_brand_splash.js").catch(() => {});
    }
  };
  maybeBootBrandSplash();

  if (window.LFGEngine && !window.__LFG_QA_PATCH_V083_APPLIED__) {
    import("./lfg_qa_patch_v083.js").catch(() => {});
  } else if (typeof document !== "undefined") {
    document.addEventListener("DOMContentLoaded", () => {
      maybeBootBrandSplash();
      if (window.LFGEngine && !window.__LFG_QA_PATCH_V083_APPLIED__) {
        import("./lfg_qa_patch_v083.js").catch(() => {});
      }
    }, { once: true });
  }
}
export default LFGAudio;
