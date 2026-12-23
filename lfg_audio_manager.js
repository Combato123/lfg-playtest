/**
 * Looking for Group (LFG) - Standalone Background Music, Seasonal DSP & Dynamic Crossfade Manager
 * Module: lfg_audio_manager.js (v1.1.0-STEP11A - 45% Default Startup Volume + Full 14-Track Region/Boss/Jukebox/DSP Sync)
 * Compatible with lfg_engine.js v3.3.0 / v3.4.0, lfg_render_hud.js v0.8.2 & lfg_soundboard_preview.html
 */

export const LFG_AUDIO_CATALOG = {
  HUB_SAFE: {
    id: "HUB_SAFE",
    category: "hub",
    label: "Hearthside Sanctuary",
    file: "Hearthside Sanctuary (a2e68b29).mp3",
    baseGain: 0.85,
    fadeMs: 1400
  },
  WORLD_REG_01: {
    id: "WORLD_REG_01",
    category: "world",
    regionId: "REG_01_ASHENHOLD_BASIN",
    label: "Ashenhold Basin - Overworld Wanderlust",
    file: "Overworld Wanderlust (e44ec79e).mp3",
    baseGain: 0.88,
    fadeMs: 1300
  },
  WORLD_REG_02: {
    id: "WORLD_REG_02",
    category: "world",
    regionId: "REG_02_QADIRAN_GLASS_WASTES",
    label: "Qadiran Glass Wastes - Glass Dunes",
    file: "Glass Dunes (47cfecd6).mp3",
    baseGain: 0.88,
    fadeMs: 1300
  },
  WORLD_REG_03: {
    id: "WORLD_REG_03",
    category: "world",
    regionId: "REG_03_STEPPE_SALT_HIGHLANDS",
    label: "Steppe & Salt Highlands - Highland Ridge",
    file: "Highland Ridge (ebeb3101).mp3",
    baseGain: 0.88,
    fadeMs: 1300
  },
  WORLD_REG_04: {
    id: "WORLD_REG_04",
    category: "world",
    regionId: "REG_04_REED_FEN_LOWLANDS",
    label: "Reed-Fen Lowlands - Sunken Marsh Ziggurat",
    file: "Sunken Marsh Ziggurat (3094fb2d).mp3",
    baseGain: 0.88,
    fadeMs: 1300
  },
  WORLD_REG_05: {
    id: "WORLD_REG_05",
    category: "world",
    regionId: "REG_05_FJORD_SUN_PASS",
    label: "Fjord & Sun-Pass - Glacial Terrace",
    file: "Glacial Terrace (6b140cc7).mp3",
    baseGain: 0.88,
    fadeMs: 1300
  },
  WORLD_REG_06: {
    id: "WORLD_REG_06",
    category: "world",
    regionId: "REG_06_TIDAL_HARBOR_REACH",
    label: "Tidal Harbor Reach - Sunken Shrine",
    file: "Sunken Shrine (575ad702).mp3",
    baseGain: 0.88,
    fadeMs: 1300
  },
  BOSS_SUBBOSS_AMBUSH: {
    id: "BOSS_SUBBOSS_AMBUSH",
    category: "boss",
    label: "Ambush Protocol (Sub-Boss & Cave Delve)",
    file: "Ambush Protocol (06f0191d).mp3",
    baseGain: 0.96,
    fadeMs: 350
  },
  BOSS_CONSTRUCT_HORROR: {
    id: "BOSS_CONSTRUCT_HORROR",
    category: "boss",
    label: "Abyssal Protocol (Construct & Gothic Horror)",
    file: "Abyssal Protocol (43c45560).mp3",
    baseGain: 0.98,
    fadeMs: 350
  },
  BOSS_MAJOR_DUNGEON: {
    id: "BOSS_MAJOR_DUNGEON",
    category: "boss",
    label: "Boss Battle (Cathedral & Reliquary Final Boss)",
    file: "Boss Battle (4fef1620).mp3",
    baseGain: 1.0,
    fadeMs: 320
  },
  BOSS_ELEMENTAL_WARLORD: {
    id: "BOSS_ELEMENTAL_WARLORD",
    category: "boss",
    label: "Warlord Reckoning (Desert, Steppe & Forge Boss)",
    file: "Warlord Reckoning (7133910c).mp3",
    baseGain: 0.98,
    fadeMs: 350
  },
  BOSS_GLACIAL_TIDAL: {
    id: "BOSS_GLACIAL_TIDAL",
    category: "boss",
    label: "Grand Finale (Fjord, Sky-Pass & Tidal Sovereign)",
    file: "Grand Finale (09ce38e8).mp3",
    baseGain: 1.0,
    fadeMs: 320
  },
  BOSS_GRAND_TRIAL: {
    id: "BOSS_GRAND_TRIAL",
    category: "boss",
    label: "Obsidian Sovereign (8-Hero Grand Trial Raid)",
    file: "Obsidian Sovereign (e885689c).mp3",
    baseGain: 1.0,
    fadeMs: 300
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

const REGION_TO_TRACK = {
  REG_01_ASHENHOLD_BASIN: "WORLD_REG_01",
  REG_02_QADIRAN_GLASS_WASTES: "WORLD_REG_02",
  REG_03_STEPPE_SALT_HIGHLANDS: "WORLD_REG_03",
  REG_04_REED_FEN_LOWLANDS: "WORLD_REG_04",
  REG_05_FJORD_SUN_PASS: "WORLD_REG_05",
  REG_06_TIDAL_HARBOR_REACH: "WORLD_REG_06"
};

const INSTANCE_TO_REGION = {
  "D-01": "REG_01_ASHENHOLD_BASIN", "D-03": "REG_01_ASHENHOLD_BASIN", "D-15": "REG_01_ASHENHOLD_BASIN",
  "D-02": "REG_02_QADIRAN_GLASS_WASTES", "D-09": "REG_02_QADIRAN_GLASS_WASTES", "D-14": "REG_02_QADIRAN_GLASS_WASTES",
  "D-04": "REG_03_STEPPE_SALT_HIGHLANDS", "D-05": "REG_03_STEPPE_SALT_HIGHLANDS",
  "D-06": "REG_04_REED_FEN_LOWLANDS", "D-07": "REG_04_REED_FEN_LOWLANDS", "D-08": "REG_04_REED_FEN_LOWLANDS",
  "D-10": "REG_05_FJORD_SUN_PASS", "D-11": "REG_05_FJORD_SUN_PASS",
  "D-12": "REG_06_TIDAL_HARBOR_REACH", "D-13": "REG_06_TIDAL_HARBOR_REACH",
  "C-01": "REG_01_ASHENHOLD_BASIN", "C-07": "REG_01_ASHENHOLD_BASIN",
  "C-02": "REG_02_QADIRAN_GLASS_WASTES", "C-08": "REG_02_QADIRAN_GLASS_WASTES",
  "C-03": "REG_03_STEPPE_SALT_HIGHLANDS", "C-09": "REG_03_STEPPE_SALT_HIGHLANDS",
  "C-04": "REG_04_REED_FEN_LOWLANDS", "C-10": "REG_04_REED_FEN_LOWLANDS",
  "C-05": "REG_05_FJORD_SUN_PASS", "C-11": "REG_05_FJORD_SUN_PASS",
  "C-06": "REG_06_TIDAL_HARBOR_REACH", "C-12": "REG_06_TIDAL_HARBOR_REACH",
  "GT-01": "REG_01_ASHENHOLD_BASIN", "GT-04": "REG_01_ASHENHOLD_BASIN",
  "GT-02": "REG_02_QADIRAN_GLASS_WASTES",
  "GT-03": "REG_05_FJORD_SUN_PASS"
};

const BOSS_TRACK_RULES = [
  { match: ["pale sovereign", "first-bell eidolon", "eidolon", "d-15", "gt-04"], trackId: "BOSS_APEX_SOVEREIGN" },
  { match: ["vael-leviathan", "shahir al-laza", "gt-01", "gt-02"], trackId: "BOSS_GRAND_TRIAL" },
  { match: ["jotun-voss", "torvald", "qhari-sonqo", "pelaros", "tsukiko", "gt-03", "d-10", "d-11", "d-12", "d-13"], trackId: "BOSS_GLACIAL_TIDAL" },
  { match: ["al-miraj", "khagan orin", "kouma-faran", "jabir al-laza", "nahas-zul", "d-02", "d-04", "d-08", "d-09", "d-14"], trackId: "BOSS_ELEMENTAL_WARLORD" },
  { match: ["crucible-cast", "sahlira", "yaromir", "maelis", "breccan", "vorn", "tri-seal", "c-07", "c-08", "d-05", "d-07"], trackId: "BOSS_CONSTRUCT_HORROR" },
  { match: ["malakor", "malakai", "urad-silt", "d-01", "d-03", "d-06"], trackId: "BOSS_MAJOR_DUNGEON" }
];

const JUKEBOX_ORDER = [
  null,
  "HUB_SAFE",
  "WORLD_REG_01",
  "WORLD_REG_02",
  "WORLD_REG_03",
  "WORLD_REG_04",
  "WORLD_REG_05",
  "WORLD_REG_06",
  "BOSS_SUBBOSS_AMBUSH",
  "BOSS_CONSTRUCT_HORROR",
  "BOSS_MAJOR_DUNGEON",
  "BOSS_ELEMENTAL_WARLORD",
  "BOSS_GLACIAL_TIDAL",
  "BOSS_GRAND_TRIAL",
  "BOSS_APEX_SOVEREIGN"
];

const STORAGE_KEY = "lfg_audio_prefs_v1";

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
    this._jukeboxCursor = 0;
    this.savedPositions = {};
    this._listeners = new Set();
    this._dspConnected = false;
    this._boundSaveStore = null;

    this._loadPrefs();

    this.decks = [this._createDeck(), this._createDeck()];
    this.activeDeckIdx = 0;
    this._fadeRaf = null;
    this._unlockHandler = this._handleUserGesture.bind(this);
    this._bindAutoUnlock();
  }

  _createDeck() {
    if (typeof Audio === "undefined") return null;
    const el = new Audio();
    el.loop = true;
    el.preload = "auto";
    el.playsInline = true;
    el.volume = 0;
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
      }
    });
    return el;
  }

  bindSaveStore(saveStore) {
    this._boundSaveStore = saveStore;
    if (saveStore && saveStore.profile && saveStore.profile.settings) {
      const st = saveStore.profile.settings;
      /* STEP 11A: Migrate legacy 0.75 (75%) or 0.50 (50%) default startup volume down to 0.45 (45%) once! */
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
    if (this.pendingTrackId) {
      const target = this.pendingTrackId;
      this.pendingTrackId = null;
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
    this._jukeboxCursor = (this._jukeboxCursor + 1) % JUKEBOX_ORDER.length;
    const nextId = JUKEBOX_ORDER[this._jukeboxCursor];
    this.jukeboxOverrideTrackId = nextId;
    if (nextId) {
      this.playTrack(nextId, { forceRestart: true, fadeMs: 450 });
      const meta = LFG_AUDIO_CATALOG[nextId];
      return { trackId: nextId, label: meta ? meta.label : nextId };
    }
    return { trackId: null, label: "Auto Regional & Sanctuary Sync" };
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
    if (this.currentTrackId === trackId && !opts.forceRestart) return;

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

    if (prevMeta && prevMeta.category !== "boss" && outDeck && outDeck.currentTime > 1) {
      this.savedPositions[prevTrackId] = outDeck.currentTime;
    }

    if (this._fadeRaf) {
      cancelAnimationFrame(this._fadeRaf);
      this._fadeRaf = null;
    }

    this.activeDeckIdx = nextDeckIdx;
    this.currentTrackId = trackId;

    const nextUrl = this.getTrackUrl(trackId);
    if (inDeck.dataset.trackId !== trackId) {
      inDeck.dataset.triedFallback = "0";
      inDeck.src = nextUrl;
      inDeck.dataset.trackId = trackId;
    }

    const resumeTime = (nextMeta.category === "boss" || opts.forceRestart)
      ? 0
      : (this.savedPositions[trackId] || 0);

    const startCrossfade = () => {
      try {
        if (resumeTime > 0 && inDeck.duration && resumeTime < inDeck.duration - 2) {
          inDeck.currentTime = resumeTime;
        } else {
          inDeck.currentTime = 0;
        }
      } catch (_) {}

      inDeck.volume = 0;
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
        inDeck.volume = targetInVol * Math.sin(p * Math.PI * 0.5);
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
    if (!state) return "HUB_SAFE";

    const zone = String(state.zone || state.areaType || "").toLowerCase();
    const regionId = state.regionId || INSTANCE_TO_REGION[state.instanceId] || "REG_01_ASHENHOLD_BASIN";
    const instanceId = String(state.instanceId || "").toUpperCase();
    const beatIndex = Number(state.beatIndex || state.currentBeat || 0);

    if (this.jukeboxOverrideTrackId && zone !== "camp" && zone !== "home" && !state.isPregameMenu) {
      this.jukeboxOverrideTrackId = null;
      this._jukeboxCursor = 0;
    }
    if (this.jukeboxOverrideTrackId && (zone === "camp" || zone === "home") && !state.inCombat) {
      return this.jukeboxOverrideTrackId;
    }

    if (state.isPregameMenu || zone === "home") {
      return "HUB_SAFE";
    }

    if (zone === "camp" || zone === "hub" || zone === "city" || zone === "outpost") {
      if (regionId && regionId !== "REG_01_ASHENHOLD_BASIN" && REGION_TO_TRACK[regionId]) {
        return REGION_TO_TRACK[regionId];
      }
      return "HUB_SAFE";
    }

    const activeEnemies = Array.isArray(state.enemies)
      ? state.enemies.filter((e) => e && e.hp > 0 && !e.dead && !e.isFriendlySparPartner)
      : [];
    const liveBoss = state.activeBoss && state.activeBoss.hp > 0
      ? state.activeBoss
      : activeEnemies.find((e) => e.isBoss || e.isMiniBoss || e.tier === "BOSS" || e.tier === "SUB_BOSS" || e.tier === "RAID_BOSS");

    const isBossEncounter = Boolean(
      state.inCombat !== false && (
        liveBoss ||
        state.isBossFight ||
        (instanceId.startsWith("GT-") && state.inCombat)
      )
    );

    if (isBossEncounter) {
      const bossName = String((liveBoss && (liveBoss.name || liveBoss.title)) || state.bossName || "").toLowerCase();
      const isSubOrCaveBoss = Boolean(
        (liveBoss && (liveBoss.isMiniBoss || liveBoss.tier === "SUB_BOSS")) ||
        instanceId.startsWith("C-") ||
        (instanceId.startsWith("D-") && (beatIndex === 2 || beatIndex === 4 || beatIndex === 6))
      );

      if (bossName.includes("vorn") || bossName.includes("crucible-cast") || bossName.includes("sahlira") || instanceId === "C-07" || instanceId === "C-08") {
        return "BOSS_CONSTRUCT_HORROR";
      }

      if (isSubOrCaveBoss) {
        return "BOSS_SUBBOSS_AMBUSH";
      }

      const lookupText = `${bossName} ${instanceId.toLowerCase()}`;
      for (const rule of BOSS_TRACK_RULES) {
        if (rule.match.some((kw) => lookupText.includes(kw))) {
          return rule.trackId;
        }
      }

      return "BOSS_MAJOR_DUNGEON";
    }

    return REGION_TO_TRACK[regionId] || "WORLD_REG_01";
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
        <strong style="color:#f0c96b;letter-spacing:0.04em;font-size:12px;text-transform:uppercase;">14-Track Six Lands Soundtrack &amp; Crossfade</strong>
        <div style="display:flex;gap:6px;">
          <button type="button" data-lfg-jukebox style="background:#232738;color:#fde047;border:1px solid rgba(240,201,107,0.4);border-radius:6px;padding:4px 9px;font-size:11px;cursor:pointer;min-height:30px;">Preview Next Track</button>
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
      const modePrefix = this.jukeboxOverrideTrackId ? "[Jukebox] " : "[Auto Sync] ";
      nowPlaying.textContent = meta
        ? `${modePrefix}Now Playing: ${meta.label}`
        : (this.pendingTrackId ? "Tap screen to start Six Lands soundtrack" : "Standby");
    };

    btnMute.addEventListener("click", () => this.toggleMute());
    btnJuke.addEventListener("click", () => this.cycleJukeboxTrack());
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
