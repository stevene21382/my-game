// =====================================================================
//  STRAIGHT & NARROW — Multi-Backend TTS Voice Engine
//  Supports:
//    1) 'browser' — Web Speech API (Natural/Enhanced English, clamped pitch)
//    2) 'neural'  — Local Neural/ONNX TTS (Kokoro-JS / optional Piper URL)
//    3) 'clips'   — Pre-rendered audio clips (audio/clips/<persona>/<key>.mp3)
//  Logs all speechSynthesis.getVoices() after voiceschanged.
//  Always falls back cleanly to Browser Speech so audio never breaks.
// =====================================================================

import { PERSONAS } from './personas.js';

const TTS_STORAGE_KEY = 'straight_narrow_tts_settings_v1';
const PITCH_MIN = 0.92;
const PITCH_MAX = 1.06;
const RATE_MIN = 0.86;
const RATE_MAX = 1.06;

const QUALITY_PATTERNS = [
  /natural/i,
  /neural/i,
  /enhanced/i,
  /premium/i,
  /online\s*\(natural\)/i,
  /aria|andrew|brian|christopher|emma|eric|guy|jenny|ryan|sonia|libby|ava|steffan/i,
  /google\s+(uk|us)\s+english/i,
  /samantha|daniel|oliver|arthur|martha|karen|moira|tessa/i,
];

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function scoreVoice(voice, preferredNames = []) {
  const name = voice?.name || '';
  const lang = (voice?.lang || '').toLowerCase();
  let score = 0;

  if (lang === 'en-us' || lang === 'en-gb') score += 30;
  else if (lang.startsWith('en')) score += 20;

  if (/online\s*\(natural\)|natural|neural/i.test(name)) score += 100;
  if (/enhanced|premium/i.test(name)) score += 80;
  if (/google\s+(uk|us)\s+english/i.test(name)) score += 55;

  for (let i = 0; i < QUALITY_PATTERNS.length; i++) {
    if (QUALITY_PATTERNS[i].test(name)) {
      score += 35 - i * 3;
      break;
    }
  }

  for (let i = 0; i < preferredNames.length; i++) {
    if (name.toLowerCase().includes(preferredNames[i].toLowerCase())) {
      score += 24 - Math.min(i * 3, 18);
      break;
    }
  }

  if (/zira|espeak|festival|desktop/i.test(name) && !/natural|neural|enhanced/i.test(name)) {
    score -= 18;
  }
  return score;
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(TTS_STORAGE_KEY);
    if (!raw) return { backend: 'browser', piperUrl: '' };
    const p = JSON.parse(raw);
    return {
      backend: ['browser', 'neural', 'clips'].includes(p.backend) ? p.backend : 'browser',
      piperUrl: typeof p.piperUrl === 'string' ? p.piperUrl : '',
    };
  } catch {
    return { backend: 'browser', piperUrl: '' };
  }
}

function saveSettings(s) {
  try {
    localStorage.setItem(TTS_STORAGE_KEY, JSON.stringify(s));
  } catch { /* ignore */ }
}

/**
 * Sanitize text so ONLY pure spoken dialogue is read aloud by TTS.
 * Strips *actions*, [brackets], (parentheticals), speaker/role labels,
 * tone/appearance cues, and markdown artifacts.
 */
export function sanitizeForSpeech(rawText) {
  let s = String(rawText || '');

  // Strip *...*, _..._, **...** stage directions & inline action notes
  s = s.replace(/\*\*[^*]*\*\*/g, ' ');
  s = s.replace(/\*[^*]*\*/g, ' ');
  s = s.replace(/_[^_]*_/g, ' ');

  // Strip [stage directions] and (parenthetical tone/appearance cues)
  s = s.replace(/\[[^\]]*\]/g, ' ');
  s = s.replace(/\([^)]*\)/g, ' ');

  // Strip leading speaker/role labels & inline narrative action tags before quotes
  // e.g. "Jesus:", "Peter smiles warmly:", "John glances at the fire: “...”"
  s = s.replace(/^\s*(?:jesus|paul|john(?:\s+the\s+baptist)?|peter|apostles?|peter\s*(?:&|and)\s*john|narrator|teacher|voice)\s*[^.!?:;\n]{0,48}:\s*/i, '');
  s = s.replace(/(^|[.!?]\s+)(?:jesus|paul|john|peter|he|she)\s+(?:smiles|laughs|chuckles|nods|sighs|whispers|pauses|leans|glances|looks|gazes|grins|tosses|watches|lowers|speaks|says|replies|adds|answers|turns|waves|stirs)\b[^:]{0,48}:\s*/gi, '$1');

  // Remove any remaining markdown symbols / angle tags / decorative bullets
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/[*_`#~>•✦]/g, ' ');

  // Strip surrounding quotation marks around dialogue chunks for natural reading
  s = s.replace(/[“”"]/g, '');

  // Clean stray punctuation left behind by stripped cues & collapse spaces
  s = s.replace(/\s+([,.;:!?])/g, '$1');
  s = s.replace(/([,;:]){2,}/g, '$1');
  s = s.replace(/^\s*[,;:.—-]+\s*/, '');
  s = s.replace(/\s+/g, ' ').trim();

  return s;
}

export class VoiceManager {
  constructor() {
    this.supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
    this.enabled = true;
    this.voices = [];
    this.speaking = false;
    this.activePersonaId = null;
    this.lastText = '';
    this.lastVerse = null;
    this.lastClipKey = null;
    this.onStateChange = null;
    this.onVoicesUpdated = null;

    const saved = loadSettings();
    this.backend = saved.backend; // 'browser' | 'neural' | 'clips'
    this.piperUrl = saved.piperUrl; // optional local Piper HTTP server URL

    // Kokoro-JS ONNX lazy runtime state
    this.kokoroTTS = null;
    this.kokoroStatus = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
    this.kokoroError = null;

    // Active audio playback state
    this._audio = null;
    this._audioUrl = null;
    this._queue = [];
    this._queueToken = 0;
    this._pauseTimer = null;
    this._lastLoggedVoiceCount = -1;

    if (this.supported) {
      this._loadVoices(false);
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this._loadVoices(true);
      });
    }
  }

  _loadVoices(fromEvent = false) {
    try {
      this.voices = window.speechSynthesis.getVoices() || [];
    } catch {
      this.voices = [];
    }

    // Log ALL speechSynthesis.getVoices() cleanly once voiceschanged fires
    // (or immediately if voices are already loaded on first call).
    if ((fromEvent || this.voices.length > 0) && this.voices.length !== this._lastLoggedVoiceCount) {
      this._lastLoggedVoiceCount = this.voices.length;
      const rows = this.voices.map((v, i) => ({
        '#': i,
        name: v.name,
        lang: v.lang,
        localService: v.localService,
        default: v.default,
        voiceURI: v.voiceURI,
      }));
      console.groupCollapsed(
        `[Straight & Narrow TTS] speechSynthesis.getVoices() — ${this.voices.length} voice(s) ${fromEvent ? '(voiceschanged)' : '(initial)'}`
      );
      if (console.table) console.table(rows);
      else console.log(rows);
      console.groupEnd();
    }

    this.onVoicesUpdated?.(this.voices);
  }

  getBackend() {
    return this.backend;
  }

  setBackend(backend) {
    if (!['browser', 'neural', 'clips'].includes(backend)) return;
    this.backend = backend;
    saveSettings({ backend: this.backend, piperUrl: this.piperUrl });
    this.stop();
    this._emitState();
  }

  setPiperUrl(url) {
    this.piperUrl = (url || '').trim();
    saveSettings({ backend: this.backend, piperUrl: this.piperUrl });
    this._emitState();
  }

  getStatusSummary() {
    if (this.backend === 'neural') {
      if (this.piperUrl) return `Neural (Piper URL: ${this.piperUrl})`;
      if (this.kokoroStatus === 'ready') return 'Neural (Kokoro-82M ONNX Ready)';
      if (this.kokoroStatus === 'loading') return 'Neural (Loading Kokoro-82M ONNX…)';
      if (this.kokoroStatus === 'error') return `Neural unavailable — using Browser Speech`;
      return 'Neural (Ready to load Kokoro ONNX, falls back to Browser)';
    }
    if (this.backend === 'clips') {
      return 'Pre-rendered clips (audio/clips/<persona>/<key>.mp3, falls back to Browser)';
    }
    const enCount = this.voices.filter((v) => v.lang?.toLowerCase().startsWith('en')).length;
    return `Browser Speech (${enCount} English / ${this.voices.length} total voices detected)`;
  }

  async loadKokoro(onProgress) {
    if (this.kokoroTTS) {
      this.kokoroStatus = 'ready';
      this._emitState();
      return true;
    }
    this.kokoroStatus = 'loading';
    this.kokoroError = null;
    this._emitState();
    onProgress?.('Importing kokoro-js ONNX runtime…');

    try {
      const mod = await import('https://esm.run/kokoro-js');
      const { KokoroTTS } = mod;
      const modelId = 'onnx-community/Kokoro-82M-v1.0-ONNX';
      const hasWebGPU = Boolean(navigator.gpu);
      onProgress?.(`Loading ${modelId} (${hasWebGPU ? 'WebGPU' : 'WASM'})…`);
      this.kokoroTTS = await KokoroTTS.from_pretrained(modelId, {
        dtype: hasWebGPU ? 'fp32' : 'q8',
        device: hasWebGPU ? 'webgpu' : 'wasm',
      });
      this.kokoroStatus = 'ready';
      onProgress?.('Kokoro-82M ONNX voice model ready!');
      this._emitState();
      return true;
    } catch (err) {
      this.kokoroStatus = 'error';
      this.kokoroError = err?.message || String(err);
      onProgress?.(`Kokoro unavailable (${this.kokoroError}). Using Browser Speech fallback.`);
      this._emitState();
      return false;
    }
  }

  _emitState(personaId = this.activePersonaId) {
    this.onStateChange?.({
      enabled: this.enabled,
      speaking: this.speaking,
      personaId,
      backend: this.backend,
      kokoroStatus: this.kokoroStatus,
    });
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (!this.enabled) {
      this.stop();
    }
    this._emitState();
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  stop() {
    this._queueToken++;
    this._queue = [];
    if (this._pauseTimer) {
      clearTimeout(this._pauseTimer);
      this._pauseTimer = null;
    }
    if (this._audio) {
      try {
        this._audio.pause();
        this._audio.src = '';
      } catch { /* ignore */ }
      this._audio = null;
    }
    if (this._audioUrl) {
      try { URL.revokeObjectURL(this._audioUrl); } catch { /* ignore */ }
      this._audioUrl = null;
    }
    if (this.supported) {
      try {
        window.speechSynthesis.cancel();
      } catch { /* ignore */ }
    }
    this.speaking = false;
    this.activePersonaId = null;
    this._emitState(null);
  }

  _pickVoice(personaId, profile) {
    if (!this.voices.length) this._loadVoices(false);
    const enVoices = this.voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
    const pool = enVoices.length ? enVoices : this.voices;
    if (!pool.length) return null;

    const ranked = pool
      .map((voice) => ({ voice, score: scoreVoice(voice, profile.preferredNames || []) }))
      .sort((a, b) => b.score - a.score);

    const bestScore = ranked[0].score;
    const prefMatch = ranked.find(
      (item) =>
        item.score >= bestScore - 18 &&
        (profile.preferredNames || []).some((p) =>
          item.voice.name.toLowerCase().includes(p.toLowerCase())
        )
    );
    if (prefMatch) return prefMatch.voice;

    const topTier = ranked.filter((item) => item.score >= bestScore - 20);
    const slotMap = { jesus: 0, paul: 1, john_baptist: 2, apostles: 3 };
    const slot = slotMap[personaId] ?? 0;

    if (topTier.length > 1) return topTier[slot % topTier.length].voice;
    return ranked[0].voice;
  }

  _splitIntoChunks(rawText) {
    const clean = sanitizeForSpeech(rawText);
    if (!clean) return [];

    const protectedText = clean.replace(/(\d):(\d)/g, '$1\uE000$2');
    const primary = protectedText
      .split(/(?<=[.!?…;])\s+|(?<=—)\s*|(?<=:)\s+(?=[A-Z“"])/)
      .map((s) => s.trim())
      .filter(Boolean);

    const chunks = [];
    for (const part of primary) {
      if (part.length > 145 && part.includes(',')) {
        const sub = part.split(/(?<=,)\s+/);
        let buf = '';
        for (const piece of sub) {
          if (buf && (buf.length + 1 + piece.length) > 130) {
            chunks.push(buf.trim());
            buf = piece;
          } else {
            buf = buf ? `${buf} ${piece}` : piece;
          }
        }
        if (buf.trim()) chunks.push(buf.trim());
      } else {
        chunks.push(part);
      }
    }
    return chunks.map((c) => c.replace(/\uE000/g, ':'));
  }

  _pauseMsAfter(chunk) {
    if (/[.!?…]$/.test(chunk)) return 190;
    if (/[;—:]$/.test(chunk)) return 120;
    if (/,$/.test(chunk)) return 75;
    return 110;
  }

  _playAudioElement(src, token, personaId, isObjectUrl = false) {
    return new Promise((resolve) => {
      if (token !== this._queueToken || !this.enabled) {
        if (isObjectUrl) try { URL.revokeObjectURL(src); } catch { /* ignore */ }
        resolve(false);
        return;
      }
      const audio = new Audio(src);
      this._audio = audio;
      if (isObjectUrl) this._audioUrl = src;

      audio.onplay = () => {
        if (token !== this._queueToken) return;
        this.speaking = true;
        this.activePersonaId = personaId;
        this._emitState(personaId);
      };
      audio.onended = () => {
        if (token === this._queueToken) {
          this.speaking = false;
          this.activePersonaId = null;
          this._emitState(null);
        }
        if (isObjectUrl) try { URL.revokeObjectURL(src); } catch { /* ignore */ }
        resolve(true);
      };
      audio.onerror = () => {
        if (isObjectUrl) try { URL.revokeObjectURL(src); } catch { /* ignore */ }
        resolve(false);
      };

      audio.play().catch(() => {
        if (isObjectUrl) try { URL.revokeObjectURL(src); } catch { /* ignore */ }
        resolve(false);
      });
    });
  }

  async _tryPlayClip(personaId, clipKey, token) {
    if (!clipKey) return false;
    const candidates = [
      `audio/clips/${personaId}/${clipKey}.mp3`,
      `audio/clips/${personaId}/${clipKey}.wav`,
      `audio/clips/${personaId}/${clipKey}.ogg`,
    ];
    for (const url of candidates) {
      if (token !== this._queueToken || !this.enabled) return true;
      try {
        const res = await fetch(url, { method: 'HEAD' });
        if (res.ok) {
          const played = await this._playAudioElement(url, token, personaId, false);
          if (played) return true;
        }
      } catch {
        // Clip not present; continue silently
      }
    }
    return false;
  }

  async _tryPlayNeural(personaId, text, verse, token) {
    const persona = PERSONAS[personaId] || PERSONAS.jesus;
    const profile = persona.voiceProfile || {};
    const cleanBody = sanitizeForSpeech(text);
    const cleanVerse = verse ? sanitizeForSpeech(verse.replace(/—/g, ', ')) : '';
    const spoken = cleanVerse ? `${cleanBody} ${cleanVerse}` : cleanBody;
    if (!spoken) return false;

    // Option A: Optional local Piper HTTP endpoint (POST JSON { text, voice } -> audio blob)
    if (this.piperUrl) {
      try {
        const res = await fetch(this.piperUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: spoken,
            persona: personaId,
            voice: profile.piperVoice || personaId,
          }),
        });
        if (res.ok) {
          const blob = await res.blob();
          const url = URL.createObjectURL(blob);
          const ok = await this._playAudioElement(url, token, personaId, true);
          if (ok) return true;
        }
      } catch (err) {
        console.warn('[TTS] Local Piper endpoint unreachable; falling back:', err?.message || err);
      }
    }

    // Option B: In-browser Kokoro-82M ONNX model (if loaded)
    if (this.kokoroTTS) {
      try {
        const audioOut = await this.kokoroTTS.generate(spoken, {
          voice: profile.kokoroVoice || 'am_michael',
        });
        if (token !== this._queueToken || !this.enabled) return true;
        const blob = typeof audioOut.toBlob === 'function' ? audioOut.toBlob() : null;
        if (blob) {
          const url = URL.createObjectURL(blob);
          const ok = await this._playAudioElement(url, token, personaId, true);
          if (ok) return true;
        }
      } catch (err) {
        console.warn('[TTS] Kokoro ONNX synthesis failed; falling back:', err?.message || err);
      }
    }

    return false;
  }

  _speakBrowser(personaId, text, verse, token) {
    if (!this.supported || !this.enabled || !text) return;
    const persona = PERSONAS[personaId] || PERSONAS.jesus;
    const profile = persona.voiceProfile || {};

    const cleanText = sanitizeForSpeech(text);
    const chunks = this._splitIntoChunks(cleanText);
    if (verse) {
      const cleanVerse = sanitizeForSpeech(verse.replace(/—/g, ', '));
      chunks.push(...this._splitIntoChunks(cleanVerse));
    }
    if (!chunks.length) return;

    const chosen = this._pickVoice(personaId, profile);
    const pitch = clamp(typeof profile.pitch === 'number' ? profile.pitch : 1.0, PITCH_MIN, PITCH_MAX);
    const rate = clamp(typeof profile.rate === 'number' ? profile.rate : 0.96, RATE_MIN, RATE_MAX);
    const volume = clamp(typeof profile.volume === 'number' ? profile.volume : 1.0, 0, 1);

    this._queue = chunks;
    this.speaking = true;
    this.activePersonaId = personaId;
    this._emitState(personaId);

    const speakNext = () => {
      if (token !== this._queueToken || !this.enabled) return;
      const nextChunk = this._queue.shift();
      if (!nextChunk) {
        this.speaking = false;
        this.activePersonaId = null;
        this._emitState(null);
        return;
      }

      const utter = new SpeechSynthesisUtterance(nextChunk);
      if (chosen) utter.voice = chosen;
      utter.lang = chosen?.lang || 'en-US';
      utter.pitch = pitch;
      utter.rate = rate;
      utter.volume = volume;

      utter.onend = () => {
        if (token !== this._queueToken) return;
        const pause = this._queue.length ? this._pauseMsAfter(nextChunk) : 0;
        if (pause > 0) {
          this._pauseTimer = setTimeout(() => {
            this._pauseTimer = null;
            speakNext();
          }, pause);
        } else {
          speakNext();
        }
      };
      utter.onerror = () => {
        if (token !== this._queueToken) return;
        speakNext();
      };

      try {
        window.speechSynthesis.speak(utter);
      } catch {
        this.stop();
      }
    };

    speakNext();
  }

  async speak(personaId, text, verse = null, clipKey = null) {
    this.lastText = text;
    this.lastVerse = verse;
    this.lastClipKey = clipKey;
    this.activePersonaId = personaId;

    if (!this.enabled || !text) return;

    this.stop();
    const token = this._queueToken;

    // 1) Pre-rendered Audio Clips backend (falls back to Browser Speech if missing)
    if (this.backend === 'clips') {
      const ok = await this._tryPlayClip(personaId, clipKey, token);
      if (ok || token !== this._queueToken || !this.enabled) return;
    }

    // 2) Local Neural / ONNX TTS backend (Kokoro-JS / optional Piper URL, falls back to Browser)
    if (this.backend === 'neural') {
      const ok = await this._tryPlayNeural(personaId, text, verse, token);
      if (ok || token !== this._queueToken || !this.enabled) return;
    }

    // 3) Browser Speech Synthesis (primary default & always-available fallback!)
    this._speakBrowser(personaId, text, verse, token);
  }

  replayLast(personaId) {
    if (this.lastText && this.enabled) {
      this.speak(personaId || this.activePersonaId || 'jesus', this.lastText, this.lastVerse, this.lastClipKey);
    }
  }
}
