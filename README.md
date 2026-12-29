[index.html](https://github.com/user-attachments/files/36952038/index.html)
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Straight &amp; Narrow — Stylized 3D Biblical RPG</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Crimson+Pro:ital,wght@0,400;0,600;1,400&family=Press+Start+2P&family=VT323&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <!-- Main Game Viewport -->
  <div id="app-shell">
    <!-- Top Compact SNES HUD (visible in-game) -->
    <header id="hud-bar" class="snes-bar hidden">
      <div class="hud-left">
        <button id="btn-creator-reopen" class="snes-btn snes-btn-sm" title="Customize Character">
          <canvas id="hud-portrait" width="48" height="48"></canvas>
          <span id="hud-player-name">Traveler</span>
          <span id="hud-baptized-badge" class="baptized-badge hidden" title="Baptized in the Jordan River">💧</span>
        </button>
        <div id="hud-ai-badge" class="ai-badge ai-badge-fallback" title="AI Engine Status">
          <span class="ai-dot"></span>
          <span id="hud-ai-text">Scripture Mode</span>
        </div>
      </div>

      <nav class="hud-landmarks" aria-label="Travel to landmark">
        <button class="landmark-btn" data-target="jesus" title="Walk to Jesus">
          <span class="lm-icon">✦</span><span>Jesus</span>
        </button>
        <button class="landmark-btn" data-target="prison" title="Walk to Roman Prison (Paul)">
          <span class="lm-icon">⛨</span><span>Prison</span>
        </button>
        <button class="landmark-btn" data-target="forest" title="Walk to Wilderness River (John)">
          <span class="lm-icon">🌲</span><span>River</span>
        </button>
        <button class="landmark-btn" data-target="campfire" title="Walk to Lakeside Campfire (Apostles)">
          <span class="lm-icon">🔥</span><span>Campfire</span>
        </button>
      </nav>

      <div class="hud-right">
        <button id="btn-weather-toggle" class="snes-btn snes-btn-sm weather-btn" title="Cycle Weather (Clear / Rain / Wind)">
          <span id="weather-icon">☀</span>
          <span id="weather-label">Clear</span>
        </button>
        <button id="btn-journal" class="snes-btn snes-btn-sm" title="Open Scripture Journal">
          <span>📜</span><span id="journal-count">0</span>
        </button>
        <div class="zoom-group">
          <button id="btn-zoom-in" class="snes-btn snes-btn-sm zoom-step" title="Zoom In (+)">+</button>
          <button id="btn-zoom-out" class="snes-btn snes-btn-sm zoom-step" title="Zoom Out (−)">−</button>
          <button id="btn-zoom" class="snes-btn snes-btn-sm" title="Toggle Close / Full Map View">
            <span id="zoom-label">Map</span>
          </button>
        </div>
        <button id="btn-ai-panel" class="snes-btn snes-btn-sm" title="AI &amp; Voice Engine Settings">
          <span>AI / TTS</span>
        </button>
        <select id="tts-backend-select" class="tts-select" title="Select Voice / TTS Backend" aria-label="TTS Backend">
          <option value="browser">TTS: Browser</option>
          <option value="neural">TTS: Neural</option>
          <option value="clips">TTS: Clips</option>
        </select>
        <button id="btn-voice-toggle" class="snes-btn snes-btn-sm snes-btn-voice-on" title="Toggle Voice Read-Aloud">
          <span id="voice-icon">🔊</span>
          <span id="voice-label">Voice: ON</span>
        </button>
      </div>
    </header>

    <!-- Game Canvas Stage (Three.js Toon 3D + 2D HUD/Bubble Overlay) -->
    <main id="game-stage">
      <canvas id="game-canvas"></canvas>
      <canvas id="hud-overlay-canvas" aria-hidden="true"></canvas>

      <!-- Subtle Tilt-Shift Depth-of-Field & Warm Sun-Bloom Vignette -->
      <div class="tilt-shift-top" aria-hidden="true"></div>
      <div class="tilt-shift-bottom" aria-hidden="true"></div>
      <div class="hd2d-bloom-vignette" aria-hidden="true"></div>

      <!-- Cinematic Cutscene Letterbox Bars & Skip Button -->
      <div id="cutscene-bar-top" class="cutscene-bar cutscene-bar-top" aria-hidden="true"></div>
      <div id="cutscene-bar-bottom" class="cutscene-bar cutscene-bar-bottom" aria-hidden="true">
        <div class="cutscene-caption">
          <div id="cutscene-title" class="cutscene-title"></div>
          <div id="cutscene-subtitle" class="cutscene-subtitle"></div>
          <div id="cutscene-inline-prompts" class="cutscene-inline-prompts hidden"></div>
        </div>
        <button id="btn-skip-cutscene" class="snes-btn snes-btn-sm snes-btn-gold" type="button">
          Skip (ESC) ►
        </button>
      </div>

      <!-- Net-Hauling Interactive Mini-Beat (Peter & John) -->
      <div id="net-haul-overlay" class="net-haul-overlay hidden" role="dialog" aria-label="Help haul fishing nets">
        <div class="net-haul-card snes-window">
          <div class="net-haul-title">🪢 Help Peter &amp; John Haul the Nets!</div>
          <div id="net-haul-status" class="net-haul-status">The catch is heavy—pull together!</div>
          <div class="snes-progress-track net-haul-track">
            <div id="net-haul-fill" class="snes-progress-fill net-haul-fill" style="width: 0%;"></div>
          </div>
          <div class="net-haul-actions">
            <button type="button" id="btn-net-pull" class="snes-btn snes-btn-gold snes-btn-lg">PULL! (Space)</button>
            <button type="button" id="btn-net-skip" class="snes-btn snes-btn-sm">Skip</button>
          </div>
        </div>
      </div>

      <!-- Subtle Toast Notification -->
      <div id="toast-banner" class="toast-banner hidden" role="status" aria-live="polite"></div>

      <!-- Subtle floating hint when idle on map -->
      <div id="map-hint" class="map-hint hidden">
        Click or tap any character or landmark to walk there
      </div>

      <!-- Current region banner (fades on region change) -->
      <div id="region-banner" class="region-banner hidden"></div>
    </main>

    <!-- Bottom Readable Scrollable Dialogue Panel (SNES Box) -->
    <section id="dialogue-panel" class="snes-window hidden" aria-live="polite">
      <div class="dialogue-header">
        <div class="speaker-identity">
          <div class="portrait-frame">
            <canvas id="speaker-portrait" width="96" height="96"></canvas>
          </div>
          <div class="speaker-meta">
            <div id="speaker-name" class="speaker-name">Jesus</div>
            <div id="speaker-role" class="speaker-role">Teacher &amp; Messiah • Open Roads</div>
          </div>
        </div>
        <div class="dialogue-controls">
          <button id="btn-replay-cutscene" class="snes-btn snes-btn-xs" title="Replay Character Intro Cutscene">
            🎬 Cutscene
          </button>
          <button id="btn-panel-voice" class="snes-btn snes-btn-xs snes-btn-voice-on" title="Toggle Voice Read-Aloud">
            🔊 Read-Aloud: ON
          </button>
          <button id="btn-repeat-voice" class="snes-btn snes-btn-xs" title="Replay last spoken line">
            ↺ Replay
          </button>
          <button id="btn-close-dialogue" class="snes-btn snes-btn-xs" title="Close Dialogue">
            ✕
          </button>
        </div>
      </div>

      <div id="dialogue-log" class="dialogue-log"></div>

      <div id="starter-row" class="starter-row"></div>

      <form id="dialogue-form" class="dialogue-form" autocomplete="off">
        <input
          id="dialogue-input"
          class="snes-input"
          type="text"
          maxlength="400"
          placeholder="Ask a question or share what's on your heart..."
        />
        <button id="btn-send" class="snes-btn snes-btn-gold" type="submit">Speak</button>
      </form>
    </section>
  </div>

  <!-- START SCREEN: Cozy 16-Bit Character Creator -->
  <div id="creator-overlay" class="overlay">
    <div class="creator-card snes-window">
      <div class="title-crest">
        <div class="title-sub">STYLIZED 3D JOURNEY THROUGH SCRIPTURE</div>
        <img id="title-logo-img" class="title-logo-img hidden" src="assets/title.png" alt="STRAIGHT &amp; NARROW" />
        <h1 id="title-logo-text" class="game-title" data-text="STRAIGHT &amp; NARROW">STRAIGHT &amp; NARROW</h1>
      </div>

      <div class="creator-grid">
        <!-- Left: Live Animated Pixel-Art Preview -->
        <div class="preview-column">
          <div class="preview-stage snes-inset">
            <canvas id="preview-canvas" width="200" height="200"></canvas>
            <div class="preview-tilt-mask" aria-hidden="true"></div>
            <div class="preview-facing-btns">
              <button type="button" class="snes-btn snes-btn-xs" data-dir="down" title="Face Front">▼</button>
              <button type="button" class="snes-btn snes-btn-xs" data-dir="left" title="Face Left">◄</button>
              <button type="button" class="snes-btn snes-btn-xs" data-dir="right" title="Face Right">►</button>
              <button type="button" class="snes-btn snes-btn-xs" data-dir="up" title="Face Back">▲</button>
              <button type="button" id="btn-preview-walk" class="snes-btn snes-btn-xs active" title="Toggle Walk Animation">Walk</button>
              <button type="button" id="btn-preview-zoom-in" class="snes-btn snes-btn-xs" title="Zoom Preview In">+</button>
              <button type="button" id="btn-preview-zoom-out" class="snes-btn snes-btn-xs" title="Zoom Preview Out">−</button>
            </div>
          </div>

          <div class="name-row">
            <label for="player-name-input" class="field-label">Traveler Name</label>
            <input
              id="player-name-input"
              class="snes-input"
              type="text"
              maxlength="18"
              placeholder="Traveler"
              value="Traveler"
            />
          </div>
          <p class="save-note">Saved automatically in your browser</p>
        </div>

        <!-- Right: Independent Layered Appearance Options -->
        <div class="options-column">
          <div class="option-group">
            <span class="field-label">Body Size / Build</span>
            <div class="style-row" id="opt-build"></div>
          </div>

          <div class="option-group">
            <span class="field-label">Style / Base</span>
            <div class="segmented" id="opt-gender">
              <button type="button" class="seg-btn active" data-val="male">Male</button>
              <button type="button" class="seg-btn" data-val="female">Female</button>
            </div>
          </div>

          <div class="option-group">
            <span class="field-label">Skin Tone</span>
            <div class="swatch-row" id="opt-skin"></div>
          </div>

          <div class="option-group">
            <span class="field-label">Head / Hair Style</span>
            <div class="style-row" id="opt-hair-style"></div>
          </div>

          <div class="option-group">
            <div class="label-with-toggle">
              <span class="field-label">Hair / Beard Color</span>
              <label class="inline-check">
                <input type="checkbox" id="chk-match-brows" checked />
                <span>Match Brows</span>
              </label>
            </div>
            <div class="swatch-row" id="opt-hair-color"></div>
          </div>

          <div class="option-group hidden" id="group-eyebrow-color">
            <span class="field-label">Eyebrow Color</span>
            <div class="swatch-row" id="opt-eyebrow-color"></div>
          </div>

          <div class="facial-grid">
            <div class="option-group">
              <span class="field-label">Sideburns</span>
              <div class="style-row" id="opt-sideburns"></div>
            </div>

            <div class="option-group">
              <span class="field-label">Mustache</span>
              <div class="style-row" id="opt-mustache"></div>
            </div>

            <div class="option-group">
              <span class="field-label">Beard</span>
              <div class="style-row" id="opt-beard"></div>
            </div>
          </div>

          <div class="option-group">
            <span class="field-label">Tunic / Robe Color</span>
            <div class="swatch-row" id="opt-tunic"></div>
          </div>

          <div class="option-group">
            <span class="field-label">Sash &amp; Trim Color</span>
            <div class="swatch-row" id="opt-trim"></div>
          </div>
        </div>
      </div>

      <div class="creator-footer">
        <div class="creator-voice-row">
          <button type="button" id="btn-creator-voice" class="snes-btn snes-btn-sm snes-btn-voice-on">
            🔊 Voice Read-Aloud: ON
          </button>
          <button type="button" id="btn-randomize" class="snes-btn snes-btn-sm">
            ✦ Randomize
          </button>
        </div>
        <button type="button" id="btn-enter-world" class="snes-btn snes-btn-gold snes-btn-lg">
          Begin Journey ►
        </button>
      </div>
    </div>
  </div>

  <!-- Scripture Journal Modal (Paul's Scrolls saved to localStorage) -->
  <div id="journal-modal" class="overlay hidden">
    <div class="ai-card snes-window journal-card">
      <div class="ai-card-header">
        <h2 class="ai-title">📜 Scripture Journal</h2>
        <button id="btn-journal-close" class="snes-btn snes-btn-xs">✕</button>
      </div>
      <p class="ai-desc">Scrolls received from Paul during your journey — saved locally in your browser.</p>
      <div id="journal-list" class="journal-list snes-inset"></div>
      <div class="ai-card-actions">
        <button id="btn-journal-done" class="snes-btn snes-btn-gold">Close Journal</button>
      </div>
    </div>
  </div>

  <!-- WebLLM In-Browser AI Download Modal -->
  <div id="ai-modal" class="overlay hidden">
    <div class="ai-card snes-window">
      <div class="ai-card-header">
        <h2 class="ai-title">In-Browser AI Engine (WebLLM)</h2>
        <button id="btn-ai-close" class="snes-btn snes-btn-xs">✕</button>
      </div>

      <p class="ai-desc">
        Run a private, unlimited AI storyteller 100% inside your browser using WebGPU —
        <strong>zero servers, zero API keys, zero paywalls.</strong>
        The model downloads once and caches locally for offline-ready play.
      </p>

      <div class="provider-box snes-inset">
        <div class="tts-settings-row">
          <label class="field-label" for="provider-select">Dialogue Provider</label>
          <select id="provider-select" class="snes-input snes-select tts-modal-select">
            <option value="curated">Curated Mode (Default, Instant Fallback)</option>
            <option value="webllm">WebLLM (Local In-Browser WebGPU)</option>
            <option value="openai_compat">OpenAI-Compatible Endpoint (Ollama / LM Studio / Local)</option>
            <option value="byok_cloud">BYOK Cloud Slot (Bring Your Own Key)</option>
          </select>
        </div>

        <div id="provider-openai-fields" class="provider-fields hidden">
          <input id="openai-base-url" class="snes-input provider-input" type="url" placeholder="Base URL (e.g. http://localhost:11434/v1)" />
          <input id="openai-model" class="snes-input provider-input" type="text" placeholder="Model (e.g. llama3.2)" />
          <input id="openai-api-key" class="snes-input provider-input" type="password" placeholder="Optional API Key (stored locally)" />
        </div>

        <div id="provider-cloud-fields" class="provider-fields hidden">
          <select id="cloud-preset" class="snes-input snes-select provider-input">
            <option value="openai">OpenAI (api.openai.com/v1)</option>
            <option value="openrouter">OpenRouter (openrouter.ai/api/v1)</option>
            <option value="custom">Custom Cloud Endpoint</option>
          </select>
          <input id="cloud-base-url" class="snes-input provider-input" type="url" placeholder="Cloud Base URL" />
          <input id="cloud-model" class="snes-input provider-input" type="text" placeholder="Model (e.g. gpt-4o-mini)" />
          <input id="cloud-api-key" class="snes-input provider-input" type="password" placeholder="Your API Key (never leaves your browser except to endpoint)" />
        </div>
      </div>

      <div id="webgpu-status-box" class="snes-inset webgpu-box">
        Checking WebGPU support…
      </div>

      <div class="model-select-group" id="model-select-group">
        <label class="field-label" for="model-select">Choose Local Model</label>
        <select id="model-select" class="snes-input snes-select">
          <option value="Llama-3.2-3B-Instruct-q4f16_1-MLC">Llama 3.2 3B Instruct (~1.7 GB — Recommended, rich wisdom)</option>
          <option value="Gemma-2-2b-it-q4f16_1-MLC">Gemma 2 2B Instruct (~1.5 GB — Warm, articulate)</option>
          <option value="Llama-3.2-1B-Instruct-q4f16_1-MLC">Llama 3.2 1B Instruct (~0.9 GB — Fastest download)</option>
        </select>
      </div>

      <!-- Cozy 32-Bit Progress Bar -->
      <div id="ai-progress-wrap" class="ai-progress-wrap hidden">
        <div class="progress-label-row">
          <span id="ai-progress-stage">Preparing local model…</span>
          <span id="ai-progress-pct">0%</span>
        </div>
        <div class="snes-progress-track">
          <div id="ai-progress-fill" class="snes-progress-fill" style="width: 0%;"></div>
        </div>
        <div id="ai-progress-detail" class="ai-progress-detail">
          One-time browser cache download — stays on your device!
        </div>
      </div>

      <div class="ai-card-actions">
        <button id="btn-start-webllm" class="snes-btn snes-btn-gold">
          ✦ Load Local AI Model
        </button>
        <button id="btn-use-fallback" class="snes-btn">
          Play Now (Scripture Mode)
        </button>
      </div>

      <div class="tts-settings-box snes-inset">
        <div class="tts-settings-row">
          <label class="field-label" for="modal-tts-backend">Voice / TTS Backend</label>
          <select id="modal-tts-backend" class="snes-input snes-select tts-modal-select">
            <option value="browser">Browser Speech (Natural / Enhanced Fallback)</option>
            <option value="neural">Local Neural / ONNX (Kokoro-82M or Piper URL)</option>
            <option value="clips">Pre-rendered Audio Clips (audio/clips/&lt;npc&gt;/&lt;key&gt;.mp3)</option>
          </select>
        </div>
        <div id="tts-neural-controls" class="tts-neural-controls hidden">
          <div class="tts-neural-actions">
            <button type="button" id="btn-load-kokoro" class="snes-btn snes-btn-sm">
              Load Kokoro-82M ONNX
            </button>
            <input
              id="piper-url-input"
              class="snes-input tts-url-input"
              type="url"
              placeholder="Optional local Piper URL (e.g. http://localhost:5000/tts)"
            />
          </div>
        </div>
        <div id="tts-status-text" class="tts-status-text">
          Browser Speech ready (check DevTools console for voiceschanged list).
        </div>
        <div class="cutscene-reset-row">
          <button type="button" id="btn-reset-cutscenes" class="snes-btn snes-btn-xs">
            ↺ Reset Seen Cutscenes
          </button>
        </div>
      </div>

      <p class="ai-footnote">
        No WebGPU or want instant play? Scripture Mode gives rich curated reflections,
        parables, and interactive dialogue choices for every character immediately.
      </p>
    </div>
  </div>

  <script type="module" src="js/game.js"></script>
</body>
</html>
