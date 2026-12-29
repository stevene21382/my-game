// =====================================================================
//  PATHS OF GALILEE — Main 16-Bit SNES Game Engine & UI Controller
// =====================================================================

import {
  TILE,
  CREATOR_OPTIONS,
} from './sprites.js';
import { bakeDialoguePortraits, drawCustomPlayerPortrait } from './portraits.js';
import { StraightNarrow3D, BattlegroundsPreview3D } from './scene3d.js';
import { MAP_W, MAP_H, T, createWorld, findPath } from './world.js';
import { PERSONAS } from './personas.js';
import { LocalAIEngine, detectScrollTopic } from './ai.js';
import { VoiceManager } from './voice.js';

const STORAGE_KEY = 'paths_of_galilee_player_v1';
const WORLD_PX_W = MAP_W * TILE;
const WORLD_PX_H = MAP_H * TILE;

const DEFAULT_PLAYER_CFG = {
  name: 'Traveler',
  age: 'adult',
  build: 'adult', // 'kid' | 'slim' | 'adult' | 'broad' | 'heavy'
  gender: 'male',
  skin: CREATOR_OPTIONS.skinTones[1].base,
  hairStyle: 'wavy',
  hairColor: CREATOR_OPTIONS.hairColors[1].base,
  matchBrows: true,
  eyebrowColor: CREATOR_OPTIONS.hairColors[1].base,
  sideburns: 'none',
  mustache: 'none',
  beard: 'none',
  tunic: CREATOR_OPTIONS.tunicColors[0].base,
  trim: CREATOR_OPTIONS.trimColors[0].base,
};

function loadPlayerConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PLAYER_CFG };
    const parsed = JSON.parse(raw);
    return { ...DEFAULT_PLAYER_CFG, ...parsed };
  } catch {
    return { ...DEFAULT_PLAYER_CFG };
  }
}

function savePlayerConfig(cfg) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch { /* ignore storage quota errors */ }
}

// ---------------------------------------------------------------------
//  DOM References
// ---------------------------------------------------------------------
const $ = (id) => document.getElementById(id);

const els = {
  hudBar: $('hud-bar'),
  hudPortrait: $('hud-portrait'),
  hudPlayerName: $('hud-player-name'),
  hudBaptizedBadge: $('hud-baptized-badge'),
  hudAiBadge: $('hud-ai-badge'),
  hudAiText: $('hud-ai-text'),
  btnCreatorReopen: $('btn-creator-reopen'),
  btnWeatherToggle: $('btn-weather-toggle'),
  weatherIcon: $('weather-icon'),
  weatherLabel: $('weather-label'),
  btnJournal: $('btn-journal'),
  journalCount: $('journal-count'),
  btnZoomIn: $('btn-zoom-in'),
  btnZoomOut: $('btn-zoom-out'),
  btnZoom: $('btn-zoom'),
  zoomLabel: $('zoom-label'),
  btnAiPanel: $('btn-ai-panel'),
  ttsBackendSelect: $('tts-backend-select'),
  btnVoiceToggle: $('btn-voice-toggle'),
  voiceIcon: $('voice-icon'),
  voiceLabel: $('voice-label'),

  gameStage: $('game-stage'),
  canvas: $('game-canvas'),
  overlayCanvas: $('hud-overlay-canvas'),
  cutsceneTitle: $('cutscene-title'),
  cutsceneSubtitle: $('cutscene-subtitle'),
  cutsceneInlinePrompts: $('cutscene-inline-prompts'),
  btnSkipCutscene: $('btn-skip-cutscene'),
  netHaulOverlay: $('net-haul-overlay'),
  netHaulStatus: $('net-haul-status'),
  netHaulFill: $('net-haul-fill'),
  btnNetPull: $('btn-net-pull'),
  btnNetSkip: $('btn-net-skip'),
  toastBanner: $('toast-banner'),
  journalModal: $('journal-modal'),
  journalList: $('journal-list'),
  btnJournalClose: $('btn-journal-close'),
  btnJournalDone: $('btn-journal-done'),
  btnReplayCutscene: $('btn-replay-cutscene'),
  btnResetCutscenes: $('btn-reset-cutscenes'),
  mapHint: $('map-hint'),
  regionBanner: $('region-banner'),

  dialoguePanel: $('dialogue-panel'),
  speakerPortrait: $('speaker-portrait'),
  speakerName: $('speaker-name'),
  speakerRole: $('speaker-role'),
  dialogueLog: $('dialogue-log'),
  starterRow: $('starter-row'),
  dialogueForm: $('dialogue-form'),
  dialogueInput: $('dialogue-input'),
  btnSend: $('btn-send'),
  btnPanelVoice: $('btn-panel-voice'),
  btnRepeatVoice: $('btn-repeat-voice'),
  btnCloseDialogue: $('btn-close-dialogue'),

  creatorOverlay: $('creator-overlay'),
  titleLogoImg: $('title-logo-img'),
  titleLogoText: $('title-logo-text'),
  previewCanvas: $('preview-canvas'),
  btnPreviewWalk: $('btn-preview-walk'),
  btnPreviewZoomIn: $('btn-preview-zoom-in'),
  btnPreviewZoomOut: $('btn-preview-zoom-out'),
  playerNameInput: $('player-name-input'),
  optBuild: $('opt-build'),
  optGender: $('opt-gender'),
  optSkin: $('opt-skin'),
  optHairStyle: $('opt-hair-style'),
  optHairColor: $('opt-hair-color'),
  chkMatchBrows: $('chk-match-brows'),
  groupEyebrowColor: $('group-eyebrow-color'),
  optEyebrowColor: $('opt-eyebrow-color'),
  optSideburns: $('opt-sideburns'),
  optMustache: $('opt-mustache'),
  optBeard: $('opt-beard'),
  optTunic: $('opt-tunic'),
  optTrim: $('opt-trim'),
  btnCreatorVoice: $('btn-creator-voice'),
  btnRandomize: $('btn-randomize'),
  btnEnterWorld: $('btn-enter-world'),

  aiModal: $('ai-modal'),
  btnAiClose: $('btn-ai-close'),
  webgpuStatusBox: $('webgpu-status-box'),
  modelSelectGroup: $('model-select-group'),
  modelSelect: $('model-select'),
  aiProgressWrap: $('ai-progress-wrap'),
  aiProgressStage: $('ai-progress-stage'),
  aiProgressPct: $('ai-progress-pct'),
  aiProgressFill: $('ai-progress-fill'),
  aiProgressDetail: $('ai-progress-detail'),
  btnStartWebllm: $('btn-start-webllm'),
  btnUseFallback: $('btn-use-fallback'),
  providerSelect: $('provider-select'),
  providerOpenaiFields: $('provider-openai-fields'),
  openaiBaseUrl: $('openai-base-url'),
  openaiModel: $('openai-model'),
  openaiApiKey: $('openai-api-key'),
  providerCloudFields: $('provider-cloud-fields'),
  cloudPreset: $('cloud-preset'),
  cloudBaseUrl: $('cloud-base-url'),
  cloudModel: $('cloud-model'),
  cloudApiKey: $('cloud-api-key'),
  modalTtsBackend: $('modal-tts-backend'),
  ttsNeuralControls: $('tts-neural-controls'),
  btnLoadKokoro: $('btn-load-kokoro'),
  piperUrlInput: $('piper-url-input'),
  ttsStatusText: $('tts-status-text'),
};

const ctx = els.overlayCanvas.getContext('2d');
const hudPortCtx = els.hudPortrait.getContext('2d');
const spkPortCtx = els.speakerPortrait.getContext('2d');

// ---------------------------------------------------------------------
//  Game State
// ---------------------------------------------------------------------
const world = createWorld();
const dialoguePortraits = bakeDialoguePortraits();
const ai = new LocalAIEngine();
const voice = new VoiceManager();

let scene3d = null;
let preview3d = null;
try {
  scene3d = new StraightNarrow3D(els.canvas, world);
} catch (err) {
  console.error('[Straight & Narrow] Three.js WebGL initialization failed:', err);
}
try {
  preview3d = new BattlegroundsPreview3D(els.previewCanvas);
} catch (err) {
  console.error('[Straight & Narrow] 3D Character Preview failed:', err);
}

let playerCfg = loadPlayerConfig();

const player = {
  x: 16 * TILE + 8,
  y: 18 * TILE + 8,
  dir: 'up',
  speed: 62, // brisk pleasant RPG walk speed
  path: [],
  animTime: 0,
  moving: false,
  targetNpcId: null,
  targetLandmarkId: null,
  repathTimer: 0,
  dustTimer: 0,
};

const OVERWORLD_ZOOM_KEY = 'straight_narrow_overworld_zoom_v1';
const PREVIEW_ZOOM_KEY = 'straight_narrow_preview_zoom_v1';

function loadOverworldZoom() {
  try {
    const v = parseFloat(localStorage.getItem(OVERWORLD_ZOOM_KEY));
    return Number.isFinite(v) ? Math.max(0.55, Math.min(3.20, v)) : 1.0;
  } catch { return 1.0; }
}
function saveOverworldZoom(v) {
  try { localStorage.setItem(OVERWORLD_ZOOM_KEY, String(v)); } catch { /* ignore */ }
}
function loadPreviewZoom() {
  try {
    const v = parseFloat(localStorage.getItem(PREVIEW_ZOOM_KEY));
    return Number.isFinite(v) ? Math.max(0.75, Math.min(1.85, v)) : 1.0;
  } catch { return 1.0; }
}
function savePreviewZoom(v) {
  try { localStorage.setItem(PREVIEW_ZOOM_KEY, String(v)); } catch { /* ignore */ }
}

const camera = {
  x: player.x,
  y: player.y,
  zoom: 2.5,
  userZoom: loadOverworldZoom(), // Decoupled overworld zoom [0.55, 3.20]
  overview: false,
};

const state = {
  started: false,
  aiPromptShown: false,
  time: 0,
  lastTs: 0,
  hoverEntity: null,
  clickRipple: null, // { x, y, life }
  currentRegion: '',
  regionTimer: 0,
  activePersonaId: null,
  activeNpcId: null,
  bubble: null, // { npcId, speakerName, text, timer }
  isGenerating: false,
  cutscene: null,
  previewDir: 'down',
  previewWalk: true,
  previewAnim: 0,
  particles: [],
  fireflies: [],
  rainDrops: [],
  rainSplashes: [],
  windLeaves: [],
  weather: (() => {
    try {
      const w = localStorage.getItem('straight_narrow_weather_v1');
      return ['clear', 'rain', 'wind'].includes(w) ? w : 'clear';
    } catch { return 'clear'; }
  })(),
  weatherBlend: { rain: 0, wind: 0 },
  viewW: 800,
  viewH: 500,
  dpr: 1,
};

// Seed dynamic rain drops & drifting wind leaves across the world
for (let i = 0; i < 110; i++) {
  state.rainDrops.push({
    x: Math.random() * WORLD_PX_W,
    y: Math.random() * WORLD_PX_H,
    speed: 170 + Math.random() * 85,
    len: 7 + Math.random() * 7,
    alpha: 0.25 + Math.random() * 0.35,
  });
}
const LEAF_COLORS = ['#7aa352', '#a8bf68', '#c9a654', '#5c8a47', '#d9be7a'];
for (let i = 0; i < 42; i++) {
  state.windLeaves.push({
    x: Math.random() * WORLD_PX_W,
    y: Math.random() * WORLD_PX_H,
    vx: 46 + Math.random() * 38,
    vy: 6 + Math.random() * 14,
    phase: Math.random() * Math.PI * 2,
    size: 1.5 + Math.random() * 1.4,
    isDust: i % 3 === 0,
    color: LEAF_COLORS[i % LEAF_COLORS.length],
  });
}

// Seed ambient golden fireflies / pollen motes across Galilee
for (let i = 0; i < 34; i++) {
  state.fireflies.push({
    x: Math.random() * WORLD_PX_W,
    y: Math.random() * WORLD_PX_H,
    vx: (Math.random() - 0.5) * 9,
    vy: (Math.random() - 0.5) * 6,
    phase: Math.random() * Math.PI * 2,
    warm: i % 3 !== 0,
  });
}

// Track rendered messages per persona so switching back restores transcript
const uiTranscripts = {};

// ---------------------------------------------------------------------
//  Voice UI Synchronization
// ---------------------------------------------------------------------
function syncVoiceUI() {
  const on = voice.enabled;
  const clsAdd = on ? 'snes-btn-voice-on' : 'snes-btn-voice-off';
  const clsRem = on ? 'snes-btn-voice-off' : 'snes-btn-voice-on';

  els.btnVoiceToggle.classList.remove(clsRem);
  els.btnVoiceToggle.classList.add(clsAdd);
  els.voiceIcon.textContent = on ? '🔊' : '🔇';
  els.voiceLabel.textContent = on ? 'Voice: ON' : 'Voice: OFF';

  els.btnPanelVoice.classList.remove(clsRem);
  els.btnPanelVoice.classList.add(clsAdd);
  els.btnPanelVoice.textContent = on ? '🔊 Read-Aloud: ON' : '🔇 Read-Aloud: OFF';

  els.btnCreatorVoice.classList.remove(clsRem);
  els.btnCreatorVoice.classList.add(clsAdd);
  els.btnCreatorVoice.textContent = on ? '🔊 Voice Read-Aloud: ON' : '🔇 Voice Read-Aloud: OFF';
}

function syncTtsUI() {
  const b = voice.getBackend();
  els.ttsBackendSelect.value = b;
  els.modalTtsBackend.value = b;
  els.piperUrlInput.value = voice.piperUrl || '';
  els.ttsNeuralControls.classList.toggle('hidden', b !== 'neural');
  els.ttsStatusText.textContent = voice.getStatusSummary();
  if (voice.kokoroStatus === 'loading') {
    els.btnLoadKokoro.disabled = true;
    els.btnLoadKokoro.textContent = 'Loading Kokoro…';
  } else if (voice.kokoroStatus === 'ready') {
    els.btnLoadKokoro.disabled = true;
    els.btnLoadKokoro.textContent = '✓ Kokoro Ready';
  } else {
    els.btnLoadKokoro.disabled = false;
    els.btnLoadKokoro.textContent = 'Load Kokoro-82M ONNX';
  }
}

function syncWeatherUI() {
  const w = state.weather;
  els.btnWeatherToggle.classList.remove('weather-clear', 'weather-rain', 'weather-wind');
  els.btnWeatherToggle.classList.add(`weather-${w}`);
  if (w === 'rain') {
    els.weatherIcon.textContent = '🌧';
    els.weatherLabel.textContent = 'Rain';
  } else if (w === 'wind') {
    els.weatherIcon.textContent = '🍃';
    els.weatherLabel.textContent = 'Wind';
  } else {
    els.weatherIcon.textContent = '☀';
    els.weatherLabel.textContent = 'Clear';
  }
}

function cycleWeather() {
  const order = ['clear', 'rain', 'wind'];
  const idx = order.indexOf(state.weather);
  state.weather = order[(idx + 1) % order.length];
  try { localStorage.setItem('straight_narrow_weather_v1', state.weather); } catch { /* ignore */ }
  syncWeatherUI();
}

voice.onStateChange = () => {
  syncVoiceUI();
  syncTtsUI();
};
voice.onVoicesUpdated = () => syncTtsUI();
syncVoiceUI();
syncTtsUI();
syncWeatherUI();

// ---------------------------------------------------------------------
//  Portrait Rendering Helpers (32-Bit Illustrated Bust Portraits!)
// ---------------------------------------------------------------------
function drawPortrait(targetCtx, portraitCanvas, size) {
  targetCtx.clearRect(0, 0, size, size);
  targetCtx.imageSmoothingEnabled = true;
  targetCtx.imageSmoothingQuality = 'high';
  targetCtx.drawImage(portraitCanvas, 0, 0, size, size);
}

function refreshPlayerAppearance() {
  savePlayerConfig(playerCfg);
  els.hudPlayerName.textContent = playerCfg.name || 'Traveler';
  drawCustomPlayerPortrait(hudPortCtx, playerCfg, 48);
  scene3d?.setPlayerCharacter(playerCfg);
  preview3d?.setCharacter(playerCfg);
}

// ---------------------------------------------------------------------
//  Character Creator UI Builder
// ---------------------------------------------------------------------
function buildSwatches(container, options, currentVal, onSelect) {
  container.innerHTML = '';
  for (const opt of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'swatch' + (opt.base === currentVal ? ' active' : '');
    btn.style.background = `linear-gradient(135deg, ${opt.hi} 0%, ${opt.base} 50%, ${opt.shade} 100%)`;
    btn.title = opt.name;
    btn.addEventListener('click', () => {
      onSelect(opt.base);
      Array.from(container.children).forEach((el) => el.classList.remove('active'));
      btn.classList.add('active');
    });
    container.appendChild(btn);
  }
}

function buildStyleButtons(container, options, currentVal, onSelect) {
  container.innerHTML = '';
  for (const opt of options) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'style-btn' + (opt.id === currentVal ? ' active' : '');
    btn.textContent = opt.label;
    btn.addEventListener('click', () => {
      onSelect(opt.id);
      Array.from(container.children).forEach((c) => c.classList.remove('active'));
      btn.classList.add('active');
    });
    container.appendChild(btn);
  }
}

function initCreatorUI() {
  // Normalize legacy saves cleanly
  if (!playerCfg.build) playerCfg.build = playerCfg.age === 'kid' ? 'kid' : 'adult';
  if (typeof playerCfg.matchBrows !== 'boolean') playerCfg.matchBrows = true;
  if (!playerCfg.eyebrowColor) playerCfg.eyebrowColor = playerCfg.hairColor;
  if (!playerCfg.sideburns) playerCfg.sideburns = 'none';
  if (!playerCfg.mustache) playerCfg.mustache = 'none';
  if (!playerCfg.beard) playerCfg.beard = 'none';

  els.playerNameInput.value = playerCfg.name || 'Traveler';
  els.playerNameInput.addEventListener('input', () => {
    playerCfg.name = els.playerNameInput.value.trim() || 'Traveler';
    refreshPlayerAppearance();
  });

  const syncSeg = (container, val) => {
    Array.from(container.querySelectorAll('.seg-btn')).forEach((b) => {
      b.classList.toggle('active', b.dataset.val === val);
    });
  };
  syncSeg(els.optGender, playerCfg.gender);
  els.optGender.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      playerCfg.gender = btn.dataset.val;
      syncSeg(els.optGender, playerCfg.gender);
      refreshPlayerAppearance();
    });
  });

  const rebuildStyleRows = () => {
    buildStyleButtons(els.optBuild, CREATOR_OPTIONS.builds, playerCfg.build, (id) => {
      playerCfg.build = id;
      playerCfg.age = id === 'kid' ? 'kid' : 'adult';
      refreshPlayerAppearance();
    });
    buildStyleButtons(els.optHairStyle, CREATOR_OPTIONS.hairStyles, playerCfg.hairStyle, (id) => {
      playerCfg.hairStyle = id;
      refreshPlayerAppearance();
    });
    buildStyleButtons(els.optSideburns, CREATOR_OPTIONS.sideburns, playerCfg.sideburns, (id) => {
      playerCfg.sideburns = id;
      refreshPlayerAppearance();
    });
    buildStyleButtons(els.optMustache, CREATOR_OPTIONS.mustaches, playerCfg.mustache, (id) => {
      playerCfg.mustache = id;
      refreshPlayerAppearance();
    });
    buildStyleButtons(els.optBeard, CREATOR_OPTIONS.beards, playerCfg.beard, (id) => {
      playerCfg.beard = id;
      refreshPlayerAppearance();
    });
  };
  rebuildStyleRows();

  const syncBrowUI = () => {
    els.chkMatchBrows.checked = playerCfg.matchBrows;
    els.groupEyebrowColor.classList.toggle('hidden', playerCfg.matchBrows);
  };
  els.chkMatchBrows.addEventListener('change', () => {
    playerCfg.matchBrows = els.chkMatchBrows.checked;
    if (playerCfg.matchBrows) playerCfg.eyebrowColor = playerCfg.hairColor;
    syncBrowUI();
    rebuildSwatches();
    refreshPlayerAppearance();
  });

  // Swatches
  const rebuildSwatches = () => {
    buildSwatches(els.optSkin, CREATOR_OPTIONS.skinTones, playerCfg.skin, (v) => {
      playerCfg.skin = v;
      refreshPlayerAppearance();
    });
    buildSwatches(els.optHairColor, CREATOR_OPTIONS.hairColors, playerCfg.hairColor, (v) => {
      playerCfg.hairColor = v;
      if (playerCfg.matchBrows) playerCfg.eyebrowColor = v;
      refreshPlayerAppearance();
    });
    buildSwatches(els.optEyebrowColor, CREATOR_OPTIONS.hairColors, playerCfg.eyebrowColor, (v) => {
      playerCfg.eyebrowColor = v;
      refreshPlayerAppearance();
    });
    buildSwatches(els.optTunic, CREATOR_OPTIONS.tunicColors, playerCfg.tunic, (v) => {
      playerCfg.tunic = v;
      refreshPlayerAppearance();
    });
    buildSwatches(els.optTrim, CREATOR_OPTIONS.trimColors, playerCfg.trim, (v) => {
      playerCfg.trim = v;
      refreshPlayerAppearance();
    });
  };
  rebuildSwatches();
  syncBrowUI();

  // Decoupled Character Creator Preview Zoom controls (never touches overworld camera!)
  let previewZoom = loadPreviewZoom();
  const applyPreviewZoom = (z) => {
    previewZoom = Math.max(0.75, Math.min(1.85, z));
    preview3d?.setZoom(previewZoom);
    savePreviewZoom(previewZoom);
  };
  applyPreviewZoom(previewZoom);
  els.btnPreviewZoomIn.addEventListener('click', () => applyPreviewZoom(previewZoom - 0.14));
  els.btnPreviewZoomOut.addEventListener('click', () => applyPreviewZoom(previewZoom + 0.14));
  els.previewCanvas.addEventListener('wheel', (e) => {
    e.preventDefault();
    applyPreviewZoom(previewZoom + (e.deltaY > 0 ? 0.1 : -0.1));
  }, { passive: false });

  // Preview direction & walk controls
  document.querySelectorAll('.preview-facing-btns [data-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.previewDir = btn.dataset.dir;
      preview3d?.setFacing(state.previewDir);
    });
  });
  els.btnPreviewWalk.addEventListener('click', () => {
    state.previewWalk = !state.previewWalk;
    els.btnPreviewWalk.classList.toggle('active', state.previewWalk);
  });

  // Randomize button
  els.btnRandomize.addEventListener('click', () => {
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const chosenBuild = pick(CREATOR_OPTIONS.builds);
    playerCfg.build = chosenBuild.id;
    playerCfg.age = chosenBuild.age;
    playerCfg.gender = Math.random() < 0.5 ? 'male' : 'female';
    playerCfg.skin = pick(CREATOR_OPTIONS.skinTones).base;
    playerCfg.hairColor = pick(CREATOR_OPTIONS.hairColors).base;
    playerCfg.hairStyle = pick(CREATOR_OPTIONS.hairStyles).id;
    playerCfg.matchBrows = Math.random() < 0.8;
    playerCfg.eyebrowColor = playerCfg.matchBrows ? playerCfg.hairColor : pick(CREATOR_OPTIONS.hairColors).base;
    if (playerCfg.gender === 'male' && playerCfg.age !== 'kid') {
      playerCfg.sideburns = pick(CREATOR_OPTIONS.sideburns).id;
      playerCfg.mustache = pick(CREATOR_OPTIONS.mustaches).id;
      playerCfg.beard = pick(CREATOR_OPTIONS.beards).id;
    } else {
      playerCfg.sideburns = 'none';
      playerCfg.mustache = 'none';
      playerCfg.beard = 'none';
    }
    playerCfg.tunic = pick(CREATOR_OPTIONS.tunicColors).base;
    playerCfg.trim = pick(CREATOR_OPTIONS.trimColors).base;
    syncSeg(els.optGender, playerCfg.gender);
    syncBrowUI();
    rebuildStyleRows();
    rebuildSwatches();
    refreshPlayerAppearance();
  });

  // Voice toggle inside creator
  els.btnCreatorVoice.addEventListener('click', () => voice.toggle());

  // Enter Galilee button
  els.btnEnterWorld.addEventListener('click', () => {
    els.creatorOverlay.classList.add('hidden');
    els.hudBar.classList.remove('hidden');
    els.mapHint.classList.remove('hidden');
    state.started = true;
    resizeCanvas();
    showRegionBanner(world.getRegionAt(player.x, player.y));

    if (!state.aiPromptShown) {
      state.aiPromptShown = true;
      openAIModal();
    }
  });

  // Clean integration for optional saved STRAIGHT & NARROW title image (assets/title.png)
  if (els.titleLogoImg && els.titleLogoText) {
    const showImg = () => {
      els.titleLogoImg.classList.remove('hidden');
      els.titleLogoText.classList.add('hidden');
    };
    const showText = () => {
      els.titleLogoImg.classList.add('hidden');
      els.titleLogoText.classList.remove('hidden');
    };
    els.titleLogoImg.addEventListener('load', showImg);
    els.titleLogoImg.addEventListener('error', showText);
    if (els.titleLogoImg.complete && els.titleLogoImg.naturalWidth > 0) showImg();
  }

  refreshPlayerAppearance();
}

function renderCreatorPreview(dt) {
  if (els.creatorOverlay.classList.contains('hidden')) return;
  preview3d?.render(dt, state.previewWalk);
}

// ---------------------------------------------------------------------
//  WebLLM Modal & AI Engine Setup
// ---------------------------------------------------------------------
async function openAIModal() {
  els.aiModal.classList.remove('hidden');
  els.webgpuStatusBox.className = 'snes-inset webgpu-box';
  els.webgpuStatusBox.textContent = 'Checking WebGPU support…';

  const check = await ai.detectWebGPU();
  if (check.supported) {
    els.webgpuStatusBox.classList.add('gpu-ok');
    els.webgpuStatusBox.textContent = '✓ ' + check.reason;
    els.btnStartWebllm.disabled = ai.mode === 'loading';
    els.modelSelectGroup.classList.remove('hidden');
  } else {
    els.webgpuStatusBox.classList.add('gpu-no');
    els.webgpuStatusBox.textContent = 'ℹ ' + check.reason + ' You can play right away in Scripture Mode!';
    els.btnStartWebllm.disabled = true;
    els.modelSelectGroup.classList.add('hidden');
  }
}

function syncProviderUI() {
  const cfg = ai.getProviderConfig();
  els.providerSelect.value = cfg.active;
  els.providerOpenaiFields.classList.toggle('hidden', cfg.active !== 'openai_compat');
  els.providerCloudFields.classList.toggle('hidden', cfg.active !== 'byok_cloud');
  els.openaiBaseUrl.value = cfg.openaiBaseUrl;
  els.openaiModel.value = cfg.openaiModel;
  els.openaiApiKey.value = cfg.openaiApiKey;
  els.cloudPreset.value = cfg.cloudPreset;
  els.cloudBaseUrl.value = cfg.cloudBaseUrl;
  els.cloudModel.value = cfg.cloudModel;
  els.cloudApiKey.value = cfg.cloudApiKey;
}

function updateAIBadge() {
  els.hudAiBadge.className = 'ai-badge';
  const cfg = ai.getProviderConfig();
  if (cfg.active === 'openai_compat' || cfg.active === 'byok_cloud') {
    els.hudAiBadge.classList.add('ai-badge-live');
  } else if (ai.mode === 'webllm' && cfg.active === 'webllm') {
    els.hudAiBadge.classList.add('ai-badge-live');
  } else if (ai.mode === 'loading') {
    els.hudAiBadge.classList.add('ai-badge-loading');
  } else {
    els.hudAiBadge.classList.add('ai-badge-fallback');
  }
  els.hudAiText.textContent = ai.getActiveProviderLabel();
}

els.btnAiPanel.addEventListener('click', () => {
  syncProviderUI();
  openAIModal();
});
els.providerSelect.addEventListener('change', (e) => {
  ai.updateProviderConfig({ active: e.target.value });
  syncProviderUI();
  updateAIBadge();
});
for (const [el, key] of [
  [els.openaiBaseUrl, 'openaiBaseUrl'],
  [els.openaiModel, 'openaiModel'],
  [els.openaiApiKey, 'openaiApiKey'],
  [els.cloudBaseUrl, 'cloudBaseUrl'],
  [els.cloudModel, 'cloudModel'],
  [els.cloudApiKey, 'cloudApiKey'],
]) {
  el.addEventListener('change', (e) => {
    ai.updateProviderConfig({ [key]: e.target.value.trim() });
    updateAIBadge();
  });
}
els.cloudPreset.addEventListener('change', (e) => {
  const preset = e.target.value;
  const presets = {
    openai: { cloudBaseUrl: 'https://api.openai.com/v1', cloudModel: 'gpt-4o-mini' },
    openrouter: { cloudBaseUrl: 'https://openrouter.ai/api/v1', cloudModel: 'meta-llama/llama-3.2-3b-instruct:free' },
  };
  ai.updateProviderConfig({ cloudPreset: preset, ...(presets[preset] || {}) });
  syncProviderUI();
  updateAIBadge();
});
els.btnAiClose.addEventListener('click', () => els.aiModal.classList.add('hidden'));
els.btnUseFallback.addEventListener('click', () => {
  ai.useFallback();
  updateAIBadge();
  els.aiModal.classList.add('hidden');
});

els.btnStartWebllm.addEventListener('click', async () => {
  const modelId = els.modelSelect.value;
  els.aiProgressWrap.classList.remove('hidden');
  els.btnStartWebllm.disabled = true;
  els.btnStartWebllm.textContent = 'Downloading…';
  updateAIBadge();

  try {
    await ai.loadModel(modelId, ({ progress, text }) => {
      const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));
      els.aiProgressFill.style.width = pct + '%';
      els.aiProgressPct.textContent = pct + '%';
      els.aiProgressStage.textContent = pct >= 100 ? 'Ready!' : 'Loading local model…';
      els.aiProgressDetail.textContent = text;
    });
    updateAIBadge();
    els.btnStartWebllm.textContent = '✓ Local AI Active';
    setTimeout(() => els.aiModal.classList.add('hidden'), 850);
  } catch (err) {
    console.warn('WebLLM load failed:', err);
    els.aiProgressStage.textContent = 'Fallback Active';
    els.aiProgressDetail.textContent = `Could not start WebGPU model (${err?.message || err}). Scripture Mode is ready!`;
    els.btnStartWebllm.textContent = 'Retry Local AI';
    els.btnStartWebllm.disabled = false;
    updateAIBadge();
  }
});

// ---------------------------------------------------------------------
//  Region Banner & Dialogue Panel
// ---------------------------------------------------------------------
function showRegionBanner(name) {
  if (name === state.currentRegion) return;
  state.currentRegion = name;
  els.regionBanner.textContent = `✦ ${name} ✦`;
  els.regionBanner.classList.remove('hidden');
  els.regionBanner.style.opacity = '1';
  state.regionTimer = 3.2;
}

function appendMessage(personaId, role, text, verse = null, isStreaming = false) {
  if (!uiTranscripts[personaId]) uiTranscripts[personaId] = [];
  const entry = { role, text, verse };
  uiTranscripts[personaId].push(entry);

  const div = document.createElement('div');
  div.className = `msg-entry ${role === 'player' ? 'msg-player' : 'msg-npc'}`;
  const tag = document.createElement('span');
  tag.className = 'msg-tag';
  tag.textContent = role === 'player' ? (playerCfg.name || 'Traveler') : PERSONAS[personaId].name;
  const body = document.createElement('span');
  body.className = 'msg-body';
  body.textContent = text;
  div.appendChild(tag);
  div.appendChild(body);

  let verseEl = null;
  if (verse) {
    verseEl = document.createElement('span');
    verseEl.className = 'msg-verse';
    verseEl.textContent = verse;
    div.appendChild(verseEl);
  }

  els.dialogueLog.appendChild(div);
  els.dialogueLog.scrollTop = els.dialogueLog.scrollHeight;

  return {
    updateText(newText, newVerse = null) {
      entry.text = newText;
      body.textContent = newText;
      if (newVerse) {
        entry.verse = newVerse;
        if (!verseEl) {
          verseEl = document.createElement('span');
          verseEl.className = 'msg-verse';
          div.appendChild(verseEl);
        }
        verseEl.textContent = newVerse;
      }
      els.dialogueLog.scrollTop = els.dialogueLog.scrollHeight;
    },
    isStreaming,
  };
}

function renderTranscript(personaId) {
  els.dialogueLog.innerHTML = '';
  const list = uiTranscripts[personaId] || [];
  for (const m of list) {
    const div = document.createElement('div');
    div.className = `msg-entry ${m.role === 'player' ? 'msg-player' : 'msg-npc'}`;
    const tag = document.createElement('span');
    tag.className = 'msg-tag';
    tag.textContent = m.role === 'player' ? (playerCfg.name || 'Traveler') : PERSONAS[personaId].name;
    const body = document.createElement('span');
    body.className = 'msg-body';
    body.textContent = m.text;
    div.appendChild(tag);
    div.appendChild(body);
    if (m.verse) {
      const ve = document.createElement('span');
      ve.className = 'msg-verse';
      ve.textContent = m.verse;
      div.appendChild(ve);
    }
    els.dialogueLog.appendChild(div);
  }
  els.dialogueLog.scrollTop = els.dialogueLog.scrollHeight;
}

function setBubble(npcId, speakerName, text, duration = 12) {
  state.bubble = {
    npcId,
    speakerName,
    text,
    timer: duration,
  };
}

function faceToward(entity, tx, ty) {
  const dx = tx - entity.x;
  const dy = ty - entity.y;
  if (Math.abs(dx) > Math.abs(dy)) {
    entity.dir = dx < 0 ? 'left' : 'right';
  } else {
    entity.dir = dy < 0 ? 'up' : 'down';
  }
}

const JOURNAL_STORAGE_KEY = 'straight_narrow_journal_v1';
const STATUS_STORAGE_KEY = 'straight_narrow_player_status_v1';

// (PAUL_SCROLL_CATALOG / PAUL_DEFAULT_SCROLL are imported from ./ai.js via detectScrollTopic)

function loadJournal() {
  try {
    const raw = localStorage.getItem(JOURNAL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}
function saveJournal(entries) {
  try { localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(entries)); } catch { /* ignore */ }
}
function loadPlayerStatus() {
  try {
    const raw = localStorage.getItem(STATUS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : { baptized: false, netsHauled: 0 };
  } catch { return { baptized: false, netsHauled: 0 }; }
}
function savePlayerStatus(st) {
  try { localStorage.setItem(STATUS_STORAGE_KEY, JSON.stringify(st)); } catch { /* ignore */ }
}

const journalEntries = loadJournal();
const playerStatus = loadPlayerStatus();
let toastTimer = null;
let netPullCount = 0;
let netHaulDoneThisSession = false;
let netHaulPendingNpcId = null;

function showToast(msg, duration = 2800) {
  els.toastBanner.textContent = msg;
  els.toastBanner.classList.remove('hidden');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toastBanner.classList.add('hidden'), duration);
}

function syncStatusUI() {
  els.hudBaptizedBadge.classList.toggle('hidden', !playerStatus.baptized);
  els.journalCount.textContent = String(journalEntries.length);
}

function renderJournalModal() {
  els.journalList.innerHTML = '';
  if (!journalEntries.length) {
    const empty = document.createElement('div');
    empty.className = 'journal-empty';
    empty.textContent = 'No scrolls saved yet. Visit Paul in the Roman Prison and select “Receive Scroll” after talking!';
    els.journalList.appendChild(empty);
    return;
  }
  for (const item of [...journalEntries].reverse()) {
    const card = document.createElement('div');
    card.className = 'journal-entry';
    const head = document.createElement('div');
    head.className = 'journal-entry-head';
    head.innerHTML = `<span>${item.topic}</span><span>${item.date}</span>`;
    const body = document.createElement('div');
    body.className = 'journal-entry-verse';
    body.textContent = item.verse;
    card.appendChild(head);
    card.appendChild(body);
    els.journalList.appendChild(card);
  }
}

function grantPaulScroll() {
  // Uses shared detectScrollTopic() across ALL DialogueProviders!
  const hist = uiTranscripts.paul || [];
  const lastUser = [...hist].reverse().find((m) => m.role === 'player')?.text || '';
  const chosen = lastUser ? detectScrollTopic(lastUser) : ai.getLastTopic('paul');
  const entry = {
    topic: chosen.topic,
    verse: chosen.verse,
    date: new Date().toLocaleDateString(),
  };
  journalEntries.push(entry);
  saveJournal(journalEntries);
  syncStatusUI();
  showToast(`📜 Scroll saved: ${entry.topic}`);
  appendMessage('paul', 'npc', 'Here—take this scroll with you along the road. Keep it close whenever the days grow heavy.', entry.verse);
  voice.speak('paul', 'Take this scroll with you along the road. Keep it close whenever the days grow heavy.', entry.verse);
  renderJournalModal();
  els.journalModal.classList.remove('hidden');
}

function startNetHaulMiniBeat(npcId = 'peter') {
  netPullCount = 0;
  netHaulPendingNpcId = npcId;
  els.dialoguePanel.classList.add('hidden');
  els.netHaulFill.style.width = '0%';
  els.netHaulStatus.textContent = 'The catch is heavy—pull together!';
  els.netHaulOverlay.classList.remove('hidden');
}

function doNetPull() {
  if (els.netHaulOverlay.classList.contains('hidden')) return;
  netPullCount++;
  const pct = Math.min(100, netPullCount * 20);
  els.netHaulFill.style.width = `${pct}%`;
  const lines = [
    'Heave! Keep pulling!',
    'Feel that weight in the net!',
    'Almost over the planks!',
    'One more big tug!',
    'Whoa—the nets are bursting with fish!',
  ];
  els.netHaulStatus.textContent = lines[Math.min(lines.length - 1, netPullCount - 1)];
  if (netPullCount >= 5) {
    netHaulDoneThisSession = true;
    playerStatus.netsHauled = (playerStatus.netsHauled || 0) + 1;
    savePlayerStatus(playerStatus);
    setTimeout(() => {
      els.netHaulOverlay.classList.add('hidden');
      showToast('🐟 Net hauled in! Thank you, friend!');
      openDialogueWith(netHaulPendingNpcId || 'peter', true, true);
    }, 450);
  }
}

const BAPTISM_COORDS = {
  bankStart: { x: 33.2 * TILE, y: 11.5 * TILE },
  baptismSpot: { x: 35.6 * TILE, y: 11.5 * TILE }, // open rushing river channel (south of bridge!)
  johnSpot: { x: 34.4 * TILE, y: 11.3 * TILE },    // John standing beside the player in the current!
  shoreReturnPlayer: { x: 31.4 * TILE, y: 9.0 * TILE },
  shoreReturnJohn: { x: 32.5 * TILE, y: 8.5 * TILE },
};

function startBaptismCutscene() {
  // Pause player & NPC pathfinding/collision completely for cutscene duration!
  player.path = [];
  player.targetNpcId = null;
  player.moving = false;
  player.x = BAPTISM_COORDS.bankStart.x;
  player.y = BAPTISM_COORDS.bankStart.y;
  player.yOffset = 0;
  player.dir = 'right';

  const john = world.npcs.find((n) => n.id === 'john_baptist');
  if (john) {
    john.x = BAPTISM_COORDS.johnSpot.x;
    john.y = BAPTISM_COORDS.johnSpot.y;
    john.yOffset = -0.10;
    john.dir = 'right';
  }
  startCutscene('baptism', 'john_baptist', true);
}

function startOliveGroveWalk() {
  const jesus = world.npcs.find((n) => n.id === 'jesus');
  if (!jesus) return;
  const startWp = world.oliveWalkTrail[0];
  jesus.x = startWp.tx * TILE + 8;
  jesus.y = startWp.ty * TILE + 8;
  jesus.dir = 'down';
  player.x = (startWp.tx - 1) * TILE + 8;
  player.y = startWp.ty * TILE + 8;
  player.dir = 'down';
  player.path = [];

  els.dialoguePanel.classList.add('hidden');
  els.mapHint.classList.add('hidden');
  state.bubble = null;
  voice.stop();

  state.cutscene = {
    id: 'olive_walk',
    npcId: 'jesus',
    elapsed: 0,
    duration: 999, // guided until player returns to free roam / presses ESC
    progress: 0,
    trailIdx: 1,
    active: true,
  };
  els.cutsceneTitle.textContent = 'OLIVE GROVE WALK  •  JESUS';
  els.cutsceneSubtitle.textContent = 'Walking side by side through the warm olive fields.';
  els.btnSkipCutscene.textContent = 'End Walk (ESC)';
  els.cutsceneInlinePrompts.innerHTML = '';
  els.cutsceneInlinePrompts.classList.remove('hidden');

  const prompts = [
    { label: 'What should I lay down?', line: 'Jesus, what feels heaviest that I need to lay down?' },
    { label: 'I love this quiet road.', line: 'This olive grove feels so peaceful.' },
    { label: 'Walk slowly with me.', line: 'Thank you for walking slowly with me today.' },
  ];
  for (const pr of prompts) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'starter-chip special-chip';
    chip.textContent = pr.label;
    chip.addEventListener('click', () => {
      const replyMap = {
        'What should I lay down?': 'Lay down the hurry to fix everything at once. Tomorrow belongs to my Father—just walk faithfully in this hour.',
        'I love this quiet road.': 'Quiet places give tired hearts room to breathe again. I am glad you chose to walk with me here.',
        'Walk slowly with me.': 'Always. I never ask you to sprint ahead of my pace—step by step is enough.',
      };
      const text = replyMap[pr.label] || 'I am right here beside you along the trail.';
      els.cutsceneSubtitle.textContent = text;
      setBubble('jesus', 'Jesus', text, 8);
      voice.speak('jesus', text);
    });
    els.cutsceneInlinePrompts.appendChild(chip);
  }
  els.gameStage.classList.add('cutscene-active');
  resizeCanvas();
}

const CUTSCENE_STORAGE_KEY = 'straight_narrow_cutscenes_v1';
const CUTSCENE_META = {
  jesus: {
    title: 'THE OPEN ROAD  •  JESUS',
    subtitle: 'Walking unhurried along the sunlit olive path, side by side.',
    duration: 4.8,
  },
  paul: {
    title: 'ROMAN FORTRESS  •  PAUL',
    subtitle: 'Warm torchlight flickers across the iron bars where scrolls are written.',
    duration: 5.0,
  },
  john_baptist: {
    title: 'WILDERNESS RIVER  •  JOHN THE BAPTIST',
    subtitle: 'Through forest sunbeams and rushing water, a voice calls out.',
    duration: 5.0,
  },
  apostles: {
    title: 'LAKESIDE CAMPFIRE  •  PETER & JOHN',
    subtitle: 'Embers crackle warmly by the quiet waters of Galilee.',
    duration: 5.2,
  },
  baptism: {
    title: 'JORDAN RIVER BAPTISM',
    subtitle: 'Water ripples outward beneath the sun: “Walk onward in newness of life.”',
    duration: 5.6,
  },
};

function loadSeenCutscenes() {
  try {
    const raw = localStorage.getItem(CUTSCENE_STORAGE_KEY);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

function saveSeenCutscenes(set) {
  try {
    localStorage.setItem(CUTSCENE_STORAGE_KEY, JSON.stringify([...set]));
  } catch { /* ignore */ }
}

const seenCutscenes = loadSeenCutscenes();

function startCutscene(personaId, pendingNpcId, force = false) {
  const meta = CUTSCENE_META[personaId];
  if (!meta) {
    openDialogueWith(pendingNpcId, true);
    return;
  }
  if (!force && seenCutscenes.has(personaId)) {
    openDialogueWith(pendingNpcId, true);
    return;
  }

  seenCutscenes.add(personaId);
  saveSeenCutscenes(seenCutscenes);

  // Temporarily hide dialogue panel & speech bubble during cinematic shot
  els.dialoguePanel.classList.add('hidden');
  els.mapHint.classList.add('hidden');
  state.bubble = null;
  voice.stop();

  state.cutscene = {
    id: personaId,
    npcId: pendingNpcId,
    elapsed: 0,
    duration: meta.duration,
    progress: 0,
  };
  els.cutsceneTitle.textContent = meta.title;
  els.cutsceneSubtitle.textContent = meta.subtitle;
  els.btnSkipCutscene.textContent = 'Skip (ESC) ►';
  els.cutsceneInlinePrompts.classList.add('hidden');
  els.cutsceneInlinePrompts.innerHTML = '';
  els.gameStage.classList.add('cutscene-active');
  resizeCanvas();
}

function finishCutscene() {
  if (!state.cutscene) return;
  const { id, npcId } = state.cutscene;
  state.cutscene = null;
  els.gameStage.classList.remove('cutscene-active');
  els.cutsceneInlinePrompts.classList.add('hidden');
  els.btnSkipCutscene.textContent = 'Skip (ESC) ►';
  resizeCanvas();

  if (id === 'baptism') {
    // Restore normal shoreline coordinates & vertical offset + save baptized flag!
    player.x = BAPTISM_COORDS.shoreReturnPlayer.x;
    player.y = BAPTISM_COORDS.shoreReturnPlayer.y;
    player.yOffset = 0;
    player.dir = 'right';
    const john = world.npcs.find((n) => n.id === 'john_baptist');
    if (john) {
      john.x = BAPTISM_COORDS.shoreReturnJohn.x;
      john.y = BAPTISM_COORDS.shoreReturnJohn.y;
      john.yOffset = 0;
      john.dir = 'left';
    }
    playerStatus.baptized = true;
    savePlayerStatus(playerStatus);
    syncStatusUI();
    showToast('💧 Baptized in the Jordan River!');
    voice.speak('john_baptist', 'Rise up in peace, traveler. Walk the straight and narrow path with a clean heart.');
  }

  if (npcId) openDialogueWith(npcId, true, true);
}

function openDialogueWith(npcId, skipCutsceneCheck = false, skipNetHaul = false) {
  const npc = world.npcs.find((n) => n.id === npcId);
  if (!npc) return;

  // Trigger skippable first-time intro cutscene on arrival!
  if (!skipCutsceneCheck && !seenCutscenes.has(npc.personaId)) {
    startCutscene(npc.personaId, npc.id, false);
    return;
  }

  // Peter & John sometimes ask for help hauling fishing nets before campfire dialogue!
  if (!skipNetHaul && npc.personaId === 'apostles' && !netHaulDoneThisSession && Math.random() < 0.6) {
    startNetHaulMiniBeat(npc.id);
    return;
  }

  // Un-talk previous NPCs
  for (const n of world.npcs) n.talking = false;
  npc.talking = true;
  if (npc.personaId === 'apostles') {
    world.npcs.filter((n) => n.personaId === 'apostles').forEach((n) => {
      n.talking = true;
      faceToward(n, player.x, player.y);
    });
  } else {
    faceToward(npc, player.x, player.y);
  }
  faceToward(player, npc.x, npc.y);

  const persona = PERSONAS[npc.personaId];
  state.activePersonaId = persona.id;
  state.activeNpcId = npc.id;

  // Update panel header & 32-bit painted bust portrait!
  els.speakerName.textContent = persona.name;
  els.speakerRole.textContent = persona.role;
  const pCanvas = dialoguePortraits[persona.id] || dialoguePortraits.jesus;
  drawPortrait(spkPortCtx, pCanvas, 96);

  // Dynamic quick-reply starter buttons + special RPG story actions!
  els.starterRow.innerHTML = '';
  if (persona.id === 'paul') {
    const scrollBtn = document.createElement('button');
    scrollBtn.type = 'button';
    scrollBtn.className = 'starter-chip special-chip';
    scrollBtn.textContent = '📜 Receive Scroll';
    scrollBtn.addEventListener('click', grantPaulScroll);
    els.starterRow.appendChild(scrollBtn);
  } else if (persona.id === 'john_baptist') {
    const bapBtn = document.createElement('button');
    bapBtn.type = 'button';
    bapBtn.className = 'starter-chip special-chip';
    bapBtn.textContent = playerStatus.baptized ? '💧 Baptized (Replay)' : '💧 Ask to be baptized';
    bapBtn.addEventListener('click', startBaptismCutscene);
    els.starterRow.appendChild(bapBtn);
  } else if (persona.id === 'apostles') {
    const netBtn = document.createElement('button');
    netBtn.type = 'button';
    netBtn.className = 'starter-chip special-chip';
    netBtn.textContent = '🪢 Help haul nets';
    netBtn.addEventListener('click', () => startNetHaulMiniBeat(npc.id));
    els.starterRow.appendChild(netBtn);
  } else if (persona.id === 'jesus') {
    const walkBtn = document.createElement('button');
    walkBtn.type = 'button';
    walkBtn.className = 'starter-chip special-chip';
    walkBtn.textContent = '🌿 Walk in the Olive Grove';
    walkBtn.addEventListener('click', startOliveGroveWalk);
    els.starterRow.appendChild(walkBtn);
  }
  for (const starter of persona.starters) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'starter-chip';
    chip.textContent = starter;
    chip.addEventListener('click', () => sendDialogueMessage(starter));
    els.starterRow.appendChild(chip);
  }

  // Highlight active landmark button in HUD
  document.querySelectorAll('.landmark-btn').forEach((btn) => {
    const t = btn.dataset.target;
    const isMatch =
      (t === 'jesus' && persona.id === 'jesus') ||
      (t === 'prison' && persona.id === 'paul') ||
      (t === 'forest' && persona.id === 'john_baptist') ||
      (t === 'campfire' && persona.id === 'apostles');
    btn.classList.toggle('active-lm', isMatch);
  });

  els.mapHint.classList.add('hidden');
  els.dialoguePanel.classList.remove('hidden');
  resizeCanvas();

  // First time greeting or restore history
  if (!uiTranscripts[persona.id] || uiTranscripts[persona.id].length === 0) {
    uiTranscripts[persona.id] = [];
    renderTranscript(persona.id);
    appendMessage(persona.id, 'npc', persona.greeting.text, persona.greeting.verse);
    setBubble(npc.id, persona.name, persona.greeting.text, 16);
    voice.speak(persona.id, persona.greeting.text, persona.greeting.verse, persona.greeting.audioKey || 'greeting');
  } else {
    renderTranscript(persona.id);
    const lastNpc = [...uiTranscripts[persona.id]].reverse().find((m) => m.role === 'npc');
    if (lastNpc) {
      setBubble(npc.id, persona.name, lastNpc.text, 14);
    }
  }
}

function closeDialogue() {
  els.dialoguePanel.classList.add('hidden');
  state.activePersonaId = null;
  state.activeNpcId = null;
  state.bubble = null;
  voice.stop();
  for (const n of world.npcs) n.talking = false;
  document.querySelectorAll('.landmark-btn').forEach((b) => b.classList.remove('active-lm'));
  resizeCanvas();
}

async function sendDialogueMessage(text) {
  const clean = (text || '').trim();
  if (!clean || !state.activePersonaId || state.isGenerating) return;

  const personaId = state.activePersonaId;
  const npcId = state.activeNpcId;
  const persona = PERSONAS[personaId];

  state.isGenerating = true;
  els.btnSend.disabled = true;
  els.dialogueInput.value = '';
  voice.stop();

  appendMessage(personaId, 'player', clean);
  const bubbleTarget = npcId;
  const liveHandle = appendMessage(personaId, 'npc', '…', null, true);
  setBubble(bubbleTarget, persona.name, '…', 20);

  try {
    const result = await ai.reply(personaId, clean, playerCfg.name || 'Traveler', (partial) => {
      liveHandle.updateText(partial);
      setBubble(bubbleTarget, persona.name, partial, 24);
    });
    liveHandle.updateText(result.text, result.verse);
    setBubble(bubbleTarget, persona.name, result.text, 22);
    voice.speak(personaId, result.text, result.verse, result.audioKey || null);
  } catch (err) {
    console.warn('Reply error:', err);
    liveHandle.updateText('Peace be with you, traveler. Ask again whenever you wish.');
  } finally {
    state.isGenerating = false;
    els.btnSend.disabled = false;
    els.dialogueInput.focus();
  }
}

// ---------------------------------------------------------------------
//  Auto-Movement & Clicking Landmarks / NPCs
// ---------------------------------------------------------------------
function walkToTile(tx, ty, targetNpcId = null, targetLandmarkId = null) {
  const startTx = Math.floor(player.x / TILE);
  const startTy = Math.floor(player.y / TILE);
  player.targetNpcId = targetNpcId;
  player.targetLandmarkId = targetLandmarkId;
  player.repathTimer = 0.25;
  player.path = findPath(world, startTx, startTy, tx, ty);

  // If already right next to target NPC, open dialogue immediately!
  if (player.path.length === 0 && targetNpcId) {
    openDialogueWith(targetNpcId);
    player.targetNpcId = null;
  }
}

function goToTarget(key) {
  if (key === 'jesus') {
    const jesus = world.npcs.find((n) => n.id === 'jesus');
    if (jesus) {
      const tx = Math.floor(jesus.x / TILE);
      const ty = Math.floor(jesus.y / TILE);
      state.clickRipple = { x: jesus.x, y: jesus.y, life: 0.7 };
      walkToTile(tx, ty, 'jesus', null);
    }
  } else if (world.landmarks[key]) {
    const lm = world.landmarks[key];
    state.clickRipple = { x: lm.tx * TILE + 8, y: lm.ty * TILE + 8, life: 0.7 };
    walkToTile(lm.tx, lm.ty, lm.npcId === 'apostles' ? 'peter' : lm.npcId, lm.id);
  }
}

function screenToWorld(clientX, clientY) {
  if (scene3d) {
    const hit = scene3d.screenToWorld2D(clientX, clientY);
    if (hit) return { ...hit, sx: clientX, sy: clientY };
  }
  const rect = els.canvas.getBoundingClientRect();
  const sx = clientX - rect.left;
  const sy = clientY - rect.top;
  const wx = (sx - state.viewW / 2) / camera.zoom + camera.x;
  const wy = (sy - state.viewH / 2) / camera.zoom + camera.y;
  return { wx, wy, sx, sy };
}

function findEntityAtWorld(wx, wy) {
  // Check NPCs first with generous tap radius (great for touch & mouse!)
  let best = null;
  let bestD = 26;
  for (const npc of world.npcs) {
    const d = Math.hypot(wx - npc.x, wy - (npc.y - 6));
    if (d < bestD) {
      bestD = d;
      best = { kind: 'npc', npc };
    }
  }
  if (best) return best;

  // Check clicking the campfire itself to visit Peter & John
  const fireDist = Math.hypot(wx - (28 * TILE + 8), wy - (23 * TILE + 8));
  if (fireDist < 28) {
    return { kind: 'npc', npc: world.npcs.find((n) => n.id === 'peter') };
  }

  // Check clicking inside Roman Prison cell area to talk to Paul
  if (wx >= 4 * TILE && wx <= 12 * TILE && wy >= 3 * TILE && wy <= 7 * TILE) {
    return { kind: 'npc', npc: world.npcs.find((n) => n.id === 'paul') };
  }

  // Check clicking landmark label banners when in Overview mode
  if (camera.overview) {
    for (const lm of Object.values(world.landmarks)) {
      if (Math.abs(wx - lm.labelX) < 58 && Math.abs(wy - lm.labelY) < 16) {
        const targetId = lm.npcId === 'apostles' ? 'peter' : lm.npcId;
        return { kind: 'npc', npc: world.npcs.find((n) => n.id === targetId) };
      }
    }
  }

  return null;
}

function handleCanvasPointerDown(e) {
  if (!state.started || state.cutscene) return;
  const { wx, wy } = screenToWorld(e.clientX, e.clientY);
  if (wx < 0 || wx >= WORLD_PX_W || wy < 0 || wy >= WORLD_PX_H) return;

  const hit = findEntityAtWorld(wx, wy);
  if (hit && hit.kind === 'npc') {
    const npc = hit.npc;
    state.clickRipple = { x: npc.x, y: npc.y, life: 0.7 };
    if (npc.talkTile) {
      walkToTile(npc.talkTile.tx, npc.talkTile.ty, npc.id, null);
    } else {
      walkToTile(Math.floor(npc.x / TILE), Math.floor(npc.y / TILE), npc.id, null);
    }
    els.mapHint.classList.add('hidden');
    return;
  }

  // Clicked open terrain — stroll there smoothly!
  const tx = Math.floor(wx / TILE);
  const ty = Math.floor(wy / TILE);
  state.clickRipple = { x: tx * TILE + 8, y: ty * TILE + 8, life: 0.55 };
  els.mapHint.classList.add('hidden');
  walkToTile(tx, ty, null, null);
}

function handleCanvasPointerMove(e) {
  if (!state.started) return;
  const { wx, wy } = screenToWorld(e.clientX, e.clientY);
  state.hoverEntity = findEntityAtWorld(wx, wy);
  els.gameStage.style.cursor = state.hoverEntity ? 'pointer' : 'crosshair';
}

// ---------------------------------------------------------------------
//  UI Event Wiring
// ---------------------------------------------------------------------
els.canvas.addEventListener('pointerdown', handleCanvasPointerDown);
els.canvas.addEventListener('pointermove', handleCanvasPointerMove);

document.querySelectorAll('.landmark-btn').forEach((btn) => {
  btn.addEventListener('click', () => goToTarget(btn.dataset.target));
});

els.btnCreatorReopen.addEventListener('click', () => {
  els.creatorOverlay.classList.remove('hidden');
});

els.btnWeatherToggle.addEventListener('click', cycleWeather);
els.btnZoomIn.addEventListener('click', () => {
  camera.userZoom = Math.max(0.55, camera.userZoom - 0.22);
  saveOverworldZoom(camera.userZoom);
});
els.btnZoomOut.addEventListener('click', () => {
  camera.userZoom = Math.min(3.20, camera.userZoom + 0.22);
  saveOverworldZoom(camera.userZoom);
});
els.canvas.addEventListener('wheel', (e) => {
  if (!state.started) return;
  e.preventDefault();
  const delta = e.deltaY > 0 ? 0.16 : -0.16;
  camera.userZoom = Math.max(0.55, Math.min(3.20, camera.userZoom + delta));
  saveOverworldZoom(camera.userZoom);
}, { passive: false });

els.btnJournal.addEventListener('click', () => {
  renderJournalModal();
  els.journalModal.classList.remove('hidden');
});
els.btnJournalClose.addEventListener('click', () => els.journalModal.classList.add('hidden'));
els.btnJournalDone.addEventListener('click', () => els.journalModal.classList.add('hidden'));

els.btnNetPull.addEventListener('click', doNetPull);
els.btnNetSkip.addEventListener('click', () => {
  els.netHaulOverlay.classList.add('hidden');
  netHaulDoneThisSession = true;
  openDialogueWith(netHaulPendingNpcId || 'peter', true, true);
});

els.btnZoom.addEventListener('click', () => {
  camera.overview = !camera.overview;
  els.zoomLabel.textContent = camera.overview ? 'Close' : 'Map';
});

els.btnVoiceToggle.addEventListener('click', () => voice.toggle());
els.btnPanelVoice.addEventListener('click', () => voice.toggle());
els.btnRepeatVoice.addEventListener('click', () => voice.replayLast(state.activePersonaId));
els.btnCloseDialogue.addEventListener('click', closeDialogue);
els.btnSkipCutscene.addEventListener('click', finishCutscene);
els.btnReplayCutscene.addEventListener('click', () => {
  if (state.activePersonaId && state.activeNpcId) {
    startCutscene(state.activePersonaId, state.activeNpcId, true);
  }
});
els.btnResetCutscenes.addEventListener('click', () => {
  seenCutscenes.clear();
  saveSeenCutscenes(seenCutscenes);
  els.btnResetCutscenes.textContent = '✓ Cutscenes Reset!';
  setTimeout(() => { els.btnResetCutscenes.textContent = '↺ Reset Seen Cutscenes'; }, 1800);
});
window.addEventListener('keydown', (e) => {
  const typing = document.activeElement?.tagName === 'INPUT' || document.activeElement?.tagName === 'TEXTAREA';
  if (e.key === 'Escape' && state.cutscene) {
    e.preventDefault();
    finishCutscene();
  } else if (e.code === 'Space' && !els.netHaulOverlay.classList.contains('hidden')) {
    e.preventDefault();
    doNetPull();
  } else if (!typing && state.started) {
    if (e.key === '+' || e.key === '=') {
      camera.userZoom = Math.max(0.55, camera.userZoom - 0.18);
      saveOverworldZoom(camera.userZoom);
    } else if (e.key === '-' || e.key === '_') {
      camera.userZoom = Math.min(3.20, camera.userZoom + 0.18);
      saveOverworldZoom(camera.userZoom);
    }
  }
});

els.ttsBackendSelect.addEventListener('change', (e) => {
  voice.setBackend(e.target.value);
  syncTtsUI();
});
els.modalTtsBackend.addEventListener('change', (e) => {
  voice.setBackend(e.target.value);
  syncTtsUI();
});
els.piperUrlInput.addEventListener('change', (e) => {
  voice.setPiperUrl(e.target.value);
  syncTtsUI();
});
els.btnLoadKokoro.addEventListener('click', async () => {
  await voice.loadKokoro((msg) => {
    els.ttsStatusText.textContent = msg;
  });
  syncTtsUI();
});

els.dialogueForm.addEventListener('submit', (e) => {
  e.preventDefault();
  sendDialogueMessage(els.dialogueInput.value);
});

// ---------------------------------------------------------------------
//  Resize Handling (Sharp HiDPI pixel art)
// ---------------------------------------------------------------------
function resizeCanvas() {
  const rect = els.gameStage.getBoundingClientRect();
  state.viewW = Math.max(240, Math.floor(rect.width));
  state.viewH = Math.max(180, Math.floor(rect.height));
  state.dpr = Math.min(window.devicePixelRatio || 1, 2);
  els.overlayCanvas.width = Math.floor(state.viewW * state.dpr);
  els.overlayCanvas.height = Math.floor(state.viewH * state.dpr);
  scene3d?.resize(state.viewW, state.viewH);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// ---------------------------------------------------------------------
//  Simulation Update
// ---------------------------------------------------------------------
function updateWorld(dt) {
  state.time += dt;

  // Advance active cinematic cutscene OR guided Olive Grove Walk!
  if (state.cutscene) {
    if (state.cutscene.id === 'olive_walk') {
      const jesus = world.npcs.find((n) => n.id === 'jesus');
      const trail = world.oliveWalkTrail;
      if (jesus && trail?.length) {
        const tgt = trail[state.cutscene.trailIdx % trail.length];
        const tx = tgt.tx * TILE + 8;
        const ty = tgt.ty * TILE + 8;
        const dx = tx - jesus.x;
        const dy = ty - jesus.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 3) {
          state.cutscene.trailIdx = (state.cutscene.trailIdx + 1) % trail.length;
        } else {
          const step = Math.min(dist, 22 * dt);
          jesus.x += (dx / dist) * step;
          jesus.y += (dy / dist) * step;
          faceToward(jesus, tx, ty);
          // Guide player warmly side-by-side beside Jesus!
          const pxTarget = jesus.x - 16;
          const pyTarget = jesus.y + 2;
          player.x += (pxTarget - player.x) * Math.min(1, dt * 4);
          player.y += (pyTarget - player.y) * Math.min(1, dt * 4);
          player.dir = jesus.dir;
          player.moving = true;
          jesus.animTime += dt * 4;
        }
      }
    } else {
      state.cutscene.elapsed += dt;
      state.cutscene.progress = Math.min(1, state.cutscene.elapsed / state.cutscene.duration);

      // Baptism Choreography: smoothly wade/lerp player from bank to baptismSpot & lower yOffset!
      if (state.cutscene.id === 'baptism') {
        const p = state.cutscene.progress;
        const wadeT = Math.min(1, p / 0.32);
        const easeWade = wadeT * wadeT * (3 - 2 * wadeT);
        player.x = BAPTISM_COORDS.bankStart.x + (BAPTISM_COORDS.baptismSpot.x - BAPTISM_COORDS.bankStart.x) * easeWade;
        player.y = BAPTISM_COORDS.bankStart.y + (BAPTISM_COORDS.baptismSpot.y - BAPTISM_COORDS.bankStart.y) * easeWade;
        player.moving = p < 0.32;
        if (p < 0.32) {
          player.yOffset = -0.10 * easeWade;
        } else if (p < 0.72) {
          const dip = Math.sin(((p - 0.32) / 0.40) * Math.PI);
          player.yOffset = -0.10 - dip * 0.36; // submerge smoothly!
        } else {
          const riseT = (p - 0.72) / 0.28;
          player.yOffset = -0.10 * (1 - riseT);
        }
      }

      if (state.cutscene.progress >= 1) {
        finishCutscene();
      }
    }
  }

  // Region banner fade
  if (state.regionTimer > 0) {
    state.regionTimer -= dt;
    if (state.regionTimer <= 0.5) {
      els.regionBanner.style.opacity = Math.max(0, state.regionTimer * 2).toString();
    }
    if (state.regionTimer <= 0) {
      els.regionBanner.classList.add('hidden');
    }
  }

  // Click ripple decay
  if (state.clickRipple) {
    state.clickRipple.life -= dt;
    if (state.clickRipple.life <= 0) state.clickRipple = null;
  }

  // Update weighted random roaming NPCs (pause completely during any cutscene or dialogue!)
  for (const npc of world.npcs) {
    if (npc.talking || state.cutscene) {
      npc.animTime += dt * 1.4;
      continue;
    }

    if (npc.wanders && npc.waypoints?.length) {
      if (npc.pauseTimer > 0) {
        npc.pauseTimer -= dt;
        npc.animTime = 0;
        continue;
      }

      if (!npc.roamPath || npc.roamPath.length === 0) {
        const nextIdx = world.pickNextJesusWaypoint(npc.currentWpIdx);
        const wp = npc.waypoints[nextIdx];
        npc.targetWpIdx = nextIdx;
        npc.roamPath = findPath(
          world,
          Math.floor(npc.x / TILE),
          Math.floor(npc.y / TILE),
          wp.tx,
          wp.ty
        );
        if (!npc.roamPath.length) {
          npc.currentWpIdx = nextIdx;
          npc.pauseTimer = 2.0;
          continue;
        }
      }

      const nextNode = npc.roamPath[0];
      const dx = nextNode.x - npc.x;
      const dy = nextNode.y - npc.y;
      const dist = Math.hypot(dx, dy);

      if (dist < 2.2) {
        npc.x = nextNode.x;
        npc.y = nextNode.y;
        npc.roamPath.shift();
        if (npc.roamPath.length === 0) {
          npc.currentWpIdx = npc.targetWpIdx;
          npc.pauseTimer = 2.2 + Math.random() * 2.6; // peaceful idle pause!
          npc.animTime = 0;
        }
      } else {
        const step = Math.min(dist, npc.speed * dt);
        npc.x += (dx / dist) * step;
        npc.y += (dy / dist) * step;
        faceToward(npc, nextNode.x, nextNode.y);
        npc.animTime += dt * 4.2;
      }
    } else {
      npc.animTime += dt * 1.2;
    }
  }

  // Dynamic interception if player is chasing wandering Jesus!
  if (player.targetNpcId === 'jesus') {
    const jesus = world.npcs.find((n) => n.id === 'jesus');
    if (jesus) {
      const dist = Math.hypot(jesus.x - player.x, jesus.y - player.y);
      if (dist <= 34) {
        player.path = [];
        player.targetNpcId = null;
        openDialogueWith('jesus');
      } else {
        player.repathTimer -= dt;
        if (player.repathTimer <= 0) {
          player.repathTimer = 0.45;
          player.path = findPath(
            world,
            Math.floor(player.x / TILE),
            Math.floor(player.y / TILE),
            Math.floor(jesus.x / TILE),
            Math.floor(jesus.y / TILE)
          );
        }
      }
    }
  }

  // Smooth weather intensity blending (no jarring visual snaps!)
  const targetRain = state.weather === 'rain' ? 1 : 0;
  const targetWind = state.weather === 'wind' ? 1 : 0;
  state.weatherBlend.rain += (targetRain - state.weatherBlend.rain) * Math.min(1, dt * 2.8);
  state.weatherBlend.wind += (targetWind - state.weatherBlend.wind) * Math.min(1, dt * 2.8);

  // Move Player along A* path (weather gently affects stride!)
  if (player.path.length > 0) {
    player.moving = true;
    const next = player.path[0];
    const dx = next.x - player.x;
    const dy = next.y - player.y;
    const dist = Math.hypot(dx, dy);
    let weatherSpeed = 1.0;
    if (state.weather === 'rain') weatherSpeed = 0.88; // unhurried rainy pace
    else if (state.weather === 'wind' && dist > 0.1) {
      // Gentle tailwind going east, subtle headwind going west
      weatherSpeed = 1.0 + (dx / dist) * 0.08;
    }
    const step = player.speed * weatherSpeed * dt;

    if (dist <= step) {
      player.x = next.x;
      player.y = next.y;
      player.path.shift();
    } else {
      player.x += (dx / dist) * step;
      player.y += (dy / dist) * step;
      faceToward(player, next.x, next.y);
    }

    player.animTime += dt * 7.2;

    // Gentle footstep dust puff
    player.dustTimer -= dt;
    if (player.dustTimer <= 0) {
      player.dustTimer = 0.22;
      state.particles.push({
        x: player.x + (Math.random() - 0.5) * 4,
        y: player.y + 4,
        vx: (Math.random() - 0.5) * 8,
        vy: -5 - Math.random() * 6,
        life: 0.45,
        maxLife: 0.45,
        size: 2,
        color: 'rgba(235, 222, 188, 0.7)',
      });
    }

    // Update region banner as player travels
    if (state.started) {
      const reg = world.getRegionAt(player.x, player.y);
      if (reg !== state.currentRegion) showRegionBanner(reg);
    }

    // Arrival check!
    if (player.path.length === 0 && player.targetNpcId) {
      const npcId = player.targetNpcId;
      player.targetNpcId = null;
      openDialogueWith(npcId);
    }
  } else {
    player.moving = false;
    player.animTime = 0;
  }

  // Spawn ambient campfire embers & smoke
  if (Math.random() < dt * 8) {
    state.particles.push({
      x: 28 * TILE + 6 + (Math.random() - 0.5) * 8,
      y: 23 * TILE + 2,
      vx: (Math.random() - 0.5) * 8 + 2,
      vy: -14 - Math.random() * 14,
      life: 1.0 + Math.random() * 0.6,
      maxLife: 1.6,
      size: Math.random() < 0.4 ? 2 : 1,
      color: Math.random() < 0.7 ? '#ffd263' : '#ff8c38',
    });
  }
  // Chimney smoke on village cottages
  if (Math.random() < dt * 2.5) {
    const cx = Math.random() < 0.5 ? 21 * TILE + 40 : 27 * TILE + 40;
    const cy = Math.random() < 0.5 ? 16 * TILE - 38 : 15 * TILE - 38;
    state.particles.push({
      x: cx,
      y: cy,
      vx: 5 + Math.random() * 4,
      vy: -9 - Math.random() * 5,
      life: 2.2,
      maxLife: 2.2,
      size: 3,
      color: 'rgba(240, 238, 228, 0.35)',
    });
  }

  // Update particles
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }

  // Update rain drops & spawn splashes when rain is active
  if (state.weatherBlend.rain > 0.04) {
    for (const d of state.rainDrops) {
      d.x -= d.speed * 0.22 * dt;
      d.y += d.speed * dt;
      if (d.y > WORLD_PX_H || d.x < -12) {
        if (Math.random() < 0.45 && state.rainSplashes.length < 48 && d.y > 0 && d.x > 0 && d.x < WORLD_PX_W) {
          state.rainSplashes.push({
            x: d.x,
            y: Math.min(WORLD_PX_H - 4, d.y),
            life: 0.34,
            maxLife: 0.34,
          });
        }
        d.x = Math.random() * (WORLD_PX_W + 60);
        d.y = -Math.random() * 40;
      }
    }
  }
  for (let i = state.rainSplashes.length - 1; i >= 0; i--) {
    state.rainSplashes[i].life -= dt;
    if (state.rainSplashes[i].life <= 0) state.rainSplashes.splice(i, 1);
  }

  // Update drifting leaves & dust streaks during wind
  if (state.weatherBlend.wind > 0.04) {
    for (const lf of state.windLeaves) {
      lf.phase += dt * 4.2;
      lf.x += (lf.vx + Math.sin(lf.phase) * 14) * dt;
      lf.y += (lf.vy + Math.cos(lf.phase * 1.3) * 11) * dt;
      if (lf.x > WORLD_PX_W + 18) {
        lf.x = -14;
        lf.y = Math.random() * WORLD_PX_H;
      }
      if (lf.y > WORLD_PX_H + 14) lf.y = -8;
    }
  }

  // Update drifting fireflies
  for (const ff of state.fireflies) {
    ff.phase += dt * 2.5;
    const windPush = state.weatherBlend.wind * 18;
    ff.x += (ff.vx + windPush + Math.sin(ff.phase * 0.6) * 4) * dt;
    ff.y += (ff.vy + Math.cos(ff.phase * 0.5) * 3) * dt;
    if (ff.x < 8) ff.x = WORLD_PX_W - 8;
    if (ff.x > WORLD_PX_W - 8) ff.x = 8;
    if (ff.y < 8) ff.y = WORLD_PX_H - 8;
    if (ff.y > WORLD_PX_H - 8) ff.y = 8;
  }

  // Smooth Camera & Zoom
  const fitZoom = Math.min(state.viewW / WORLD_PX_W, state.viewH / WORLD_PX_H);
  const targetZoom = camera.overview
    ? Math.max(1.0, fitZoom)
    : Math.max(fitZoom * 1.45, Math.min(3.2, state.viewW < 640 ? 2.1 : 2.75));
  camera.zoom += (targetZoom - camera.zoom) * Math.min(1, dt * 6);

  if (camera.overview) {
    camera.x += (WORLD_PX_W / 2 - camera.x) * Math.min(1, dt * 6);
    camera.y += (WORLD_PX_H / 2 - camera.y) * Math.min(1, dt * 6);
  } else {
    // Frame slightly toward active speaker during conversation!
    let focusX = player.x;
    let focusY = player.y;
    if (state.activeNpcId) {
      const npc = world.npcs.find((n) => n.id === state.activeNpcId);
      if (npc) {
        focusX = player.x * 0.55 + npc.x * 0.45;
        focusY = player.y * 0.55 + npc.y * 0.45 - 12;
      }
    }
    const halfW = state.viewW / (2 * camera.zoom);
    const halfH = state.viewH / (2 * camera.zoom);
    if (WORLD_PX_W > halfW * 2) {
      focusX = Math.max(halfW, Math.min(WORLD_PX_W - halfW, focusX));
    } else {
      focusX = WORLD_PX_W / 2;
    }
    if (WORLD_PX_H > halfH * 2) {
      focusY = Math.max(halfH, Math.min(WORLD_PX_H - halfH, focusY));
    } else {
      focusY = WORLD_PX_H / 2;
    }
    camera.x += (focusX - camera.x) * Math.min(1, dt * 5.2);
    camera.y += (focusY - camera.y) * Math.min(1, dt * 5.2);
  }

  // Bubble timer
  if (state.bubble && !voice.speaking && !state.isGenerating) {
    state.bubble.timer -= dt;
    if (state.bubble.timer <= 0) state.bubble = null;
  }
}

// ---------------------------------------------------------------------
//  World Rendering — Crisp 16-Bit SNES Layer Stack
// ---------------------------------------------------------------------
// (Terrain rendering is handled by StraightNarrow3D in scene3d.js)

function drawSpeechBubble(npc, speakerName, text) {
  const proj = scene3d
    ? scene3d.world2DToScreen(npc.x, npc.y, 2.35)
    : {
        sx: (npc.x - camera.x) * camera.zoom + state.viewW / 2,
        sy: (npc.y - 26 - camera.y) * camera.zoom + state.viewH / 2,
        visible: true,
      };
  if (!proj.visible) return;
  const headX = proj.sx;
  const headY = proj.sy;

  ctx.save();
  ctx.font = '16px "Crimson Pro", "Georgia", serif';

  const maxWidth = Math.min(300, state.viewW - 44);
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxWidth - 26 && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);

  const displayLines = lines.length > 4
    ? [...lines.slice(0, 3), lines[3].slice(0, Math.max(0, lines[3].length - 3)) + '…']
    : lines;

  ctx.font = '700 12px "Cinzel", "Georgia", serif';
  let widest = ctx.measureText(speakerName + ' ♫').width + 24;
  ctx.font = '16px "Crimson Pro", "Georgia", serif';
  for (const l of displayLines) {
    widest = Math.max(widest, ctx.measureText(l).width + 26);
  }
  const bw = Math.min(maxWidth, Math.max(138, Math.ceil(widest)));
  const lineH = 19;
  const headerH = 22;
  const bh = headerH + displayLines.length * lineH + 11;

  let bx = Math.round(headX - bw / 2);
  let by = Math.round(headY - bh - 12);

  bx = Math.max(10, Math.min(state.viewW - bw - 10, bx));
  by = Math.max(8, Math.min(state.viewH - bh - 14, by));

  // Soft painterly drop shadow
  ctx.save();
  ctx.shadowColor = 'rgba(8, 12, 24, 0.42)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  const grad = ctx.createLinearGradient(0, by, 0, by + bh);
  grad.addColorStop(0, '#fffdf5');
  grad.addColorStop(1, '#f0e2be');
  ctx.fillStyle = grad;
  roundRect(ctx, bx, by, bw, bh, 11);
  ctx.fill();
  ctx.restore();

  // Gilded border
  ctx.strokeStyle = '#c9a145';
  ctx.lineWidth = 2.0;
  roundRect(ctx, bx, by, bw, bh, 11);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(65, 42, 16, 0.35)';
  ctx.lineWidth = 1.0;
  roundRect(ctx, bx + 2.5, by + 2.5, bw - 5, bh - 5, 9);
  ctx.stroke();

  // Smooth comic tail pointing toward speaker
  const tailX = Math.max(bx + 18, Math.min(bx + bw - 18, headX));
  ctx.fillStyle = '#f0e2be';
  ctx.beginPath();
  ctx.moveTo(tailX - 7, by + bh - 1);
  ctx.quadraticCurveTo(tailX - 1, by + bh + 9, tailX, by + bh + 11);
  ctx.quadraticCurveTo(tailX + 2, by + bh + 8, tailX + 7, by + bh - 1);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#c9a145';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(tailX - 7, by + bh);
  ctx.lineTo(tailX, by + bh + 10);
  ctx.lineTo(tailX + 7, by + bh);
  ctx.stroke();

  // Speaker header ribbon (crisp pixel-art gold-sepia lettering!)
  ctx.fillStyle = '#6f4216';
  ctx.font = '9px "Press Start 2P", monospace';
  ctx.fillText(speakerName + (voice.speaking ? ' ♫' : ''), bx + 12, by + 17);

  // Body lines
  ctx.fillStyle = '#261c12';
  ctx.font = '16px "Crimson Pro", "Georgia", serif';
  for (let i = 0; i < displayLines.length; i++) {
    ctx.fillText(displayLines[i], bx + 12, by + headerH + 15 + i * lineH);
  }

  ctx.restore();
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.lineTo(x + w - r, y);
  c.quadraticCurveTo(x + w, y, x + w, y + r);
  c.lineTo(x + w, y + h - r);
  c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  c.lineTo(x + r, y + h);
  c.quadraticCurveTo(x, y + h, x, y + h - r);
  c.lineTo(x, y + r);
  c.quadraticCurveTo(x, y, x + r, y);
  c.closePath();
}

function renderWorld(dt = 0.016) {
  // 1) Render Stylized Three.js Toon-Shaded 3D Scene (with zoom clamp!)
  if (scene3d) {
    scene3d.syncAndRender(dt, state.time, player, world, state, camera.overview, state.activeNpcId, state.cutscene, camera.userZoom);
  }

  // 2) Render crisp 2D Screen-Space HUD Overlay (Speech Bubbles, Nameplates, Overview Labels)
  ctx.save();
  ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  ctx.clearRect(0, 0, state.viewW, state.viewH);

  if (state.started) {
    ctx.save();
    ctx.font = '8px "Press Start 2P", monospace';
    ctx.textAlign = 'center';

    // Overview landmark labels
    if (camera.overview) {
      for (const lm of Object.values(world.landmarks)) {
        const proj = scene3d
          ? scene3d.world2DToScreen(lm.labelX, lm.labelY, 1.4)
          : { sx: state.viewW / 2, sy: state.viewH / 2, visible: false };
        if (!proj.visible) continue;
        const tw = ctx.measureText(lm.name).width + 18;
        ctx.fillStyle = 'rgba(12, 20, 38, 0.88)';
        roundRect(ctx, proj.sx - tw / 2, proj.sy - 11, tw, 22, 6);
        ctx.fill();
        ctx.strokeStyle = '#e6c465';
        ctx.lineWidth = 1.5;
        roundRect(ctx, proj.sx - tw / 2, proj.sy - 11, tw, 22, 6);
        ctx.stroke();
        ctx.fillStyle = '#fff5d1';
        ctx.fillText(lm.name, proj.sx, proj.sy + 3);
      }
    }

    // Hover nameplate above any 3D NPC
    if (state.hoverEntity?.npc && (!state.bubble || state.bubble.npcId !== state.hoverEntity.npc.id)) {
      const npc = state.hoverEntity.npc;
      const proj = scene3d
        ? scene3d.world2DToScreen(npc.x, npc.y, 2.25)
        : { sx: state.viewW / 2, sy: state.viewH / 2, visible: false };
      if (proj.visible) {
        const label = npc.name === 'Peter' || npc.name === 'John' ? 'Peter & John' : npc.name;
        const tw = ctx.measureText(label).width + 18;
        ctx.fillStyle = 'rgba(12, 22, 46, 0.9)';
        roundRect(ctx, proj.sx - tw / 2, proj.sy - 13, tw, 22, 6);
        ctx.fill();
        ctx.strokeStyle = '#f5d061';
        ctx.lineWidth = 1.5;
        roundRect(ctx, proj.sx - tw / 2, proj.sy - 13, tw, 22, 6);
        ctx.stroke();
        ctx.fillStyle = '#ffe999';
        ctx.fillText(label, proj.sx, proj.sy + 2);
      }
    }

    // Floating golden indicator over wandering Jesus + subtle edge compass ping when off-screen!
    if (!state.activeNpcId && !state.cutscene) {
      const jesus = world.npcs.find((n) => n.id === 'jesus');
      if (jesus && scene3d) {
        const proj = scene3d.world2DToScreen(jesus.x, jesus.y, 2.5);
        const pad = 28;
        const onScreen = proj.visible && proj.sx >= pad && proj.sx <= state.viewW - pad && proj.sy >= pad && proj.sy <= state.viewH - pad;
        if (onScreen) {
          const bob = Math.sin(state.time * 4.5) * 4;
          ctx.fillStyle = '#ffe37a';
          ctx.strokeStyle = '#1b110d';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(proj.sx, proj.sy + bob + 5);
          ctx.lineTo(proj.sx - 6, proj.sy + bob - 4);
          ctx.lineTo(proj.sx + 6, proj.sy + bob - 4);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          // Subtle compass ping anchored cleanly to viewport edge pointing toward Jesus!
          const cx = state.viewW / 2;
          const cy = state.viewH / 2;
          const ang = Math.atan2(proj.sy - cy, proj.sx - cx);
          const rx = cx - 38;
          const ry = cy - 38;
          const ex = Math.max(36, Math.min(state.viewW - 36, cx + Math.cos(ang) * rx));
          const ey = Math.max(46, Math.min(state.viewH - 46, cy + Math.sin(ang) * ry));
          const pulse = 0.72 + Math.sin(state.time * 4) * 0.25;
          ctx.save();
          ctx.translate(ex, ey);
          ctx.globalAlpha = pulse;
          ctx.fillStyle = 'rgba(18, 28, 48, 0.85)';
          ctx.strokeStyle = '#f5d061';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.rotate(ang);
          ctx.fillStyle = '#ffe582';
          ctx.beginPath();
          ctx.moveTo(9, 0);
          ctx.lineTo(-4, -5);
          ctx.lineTo(-2, 0);
          ctx.lineTo(-4, 5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }
    }
    ctx.restore();

    // Overhead Parchment Speech Bubble projected straight above the 3D speaker!
    if (state.bubble) {
      const npc = world.npcs.find((n) => n.id === state.bubble.npcId);
      if (npc) drawSpeechBubble(npc, state.bubble.speakerName, state.bubble.text);
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------
//  Main Animation Loop
// ---------------------------------------------------------------------
function frame(ts) {
  if (!state.lastTs) state.lastTs = ts;
  const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
  state.lastTs = ts;

  updateWorld(dt);
  renderWorld(dt);
  renderCreatorPreview(dt);

  requestAnimationFrame(frame);
}

initCreatorUI();
syncProviderUI();
updateAIBadge();
syncStatusUI();
requestAnimationFrame(frame);
