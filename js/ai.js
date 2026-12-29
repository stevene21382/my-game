// =====================================================================
//  STRAIGHT & NARROW — Modular DialogueProvider Adapter
//  Supports 4 selectable providers persisted in localStorage:
//    1) 'curated'       — Curated Mode (instant default fallback)
//    2) 'webllm'        — In-browser WebGPU LLM (@mlc-ai/web-llm)
//    3) 'openai_compat' — OpenAI-compatible HTTP endpoint (Ollama/LMStudio/etc.)
//    4) 'byok_cloud'    — Bring-Your-Own-Key cloud slot (OpenAI/OpenRouter/etc.)
//  ALL replies route through sanitizeForSpeech() and detectScrollTopic().
// =====================================================================

import { PERSONAS, generateFallbackReply } from './personas.js';
import { sanitizeForSpeech } from './voice.js';

const PROVIDER_STORAGE_KEY = 'straight_narrow_provider_cfg_v1';

export const PAUL_SCROLL_CATALOG = [
  {
    keys: ['joy', 'trial', 'hard', 'suffer', 'pain', 'difficult', 'sad', 'grief', 'season', 'content'],
    topic: 'Joy in Trials',
    verse: '“I have learned in whatever situation I am to be content. I can do all things through him who strengthens me.” — Philippians 4:11–13',
  },
  {
    keys: ['weak', 'strength', 'tired', 'burnout', 'quit', 'locked', 'prison', 'chains', 'thorn'],
    topic: 'Strength in Weakness',
    verse: '“My grace is sufficient for you, for my power is made perfect in weakness.” — 2 Corinthians 12:9',
  },
  {
    keys: ['letter', 'scroll', 'write', 'hope', 'alone', 'lonely', 'unbound'],
    topic: 'Unbound Hope',
    verse: '“The word of God is not bound!” — 2 Timothy 2:9',
  },
  {
    keys: ['faith', 'pressure', 'doubt', 'race', 'fight', 'armor', 'steady'],
    topic: 'Steady Faith',
    verse: '“I have fought the good fight, I have finished the race, I have kept the faith.” — 2 Timothy 4:7',
  },
  {
    keys: ['grace', 'mercy', 'past', 'forgive', 'mistake', 'guilt', 'new', 'creation'],
    topic: 'New Creation',
    verse: '“Therefore, if anyone is in Christ, he is a new creation. The old has passed away; behold, the new has come.” — 2 Corinthians 5:17',
  },
];

export const PAUL_DEFAULT_SCROLL = {
  topic: 'Steadfast Love',
  verse: '“If God is for us, who can be against us? Nothing in all creation can separate us from the love of God.” — Romans 8:31, 39',
};

/**
 * Shared topic parser for Paul's Scripture Handoff scrolls across ALL providers.
 */
export function detectScrollTopic(text = '') {
  const q = String(text).toLowerCase();
  let best = null;
  let bestScore = 0;
  for (const item of PAUL_SCROLL_CATALOG) {
    let score = 0;
    for (const k of item.keys) {
      if (q.includes(k)) score += k.length >= 5 ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best || PAUL_DEFAULT_SCROLL;
}

const DEFAULT_PROVIDER_CFG = {
  active: 'curated', // 'curated' | 'webllm' | 'openai_compat' | 'byok_cloud'
  openaiBaseUrl: 'http://localhost:11434/v1',
  openaiModel: 'llama3.2',
  openaiApiKey: '',
  cloudPreset: 'openai',
  cloudBaseUrl: 'https://api.openai.com/v1',
  cloudModel: 'gpt-4o-mini',
  cloudApiKey: '',
};

function loadProviderConfig() {
  try {
    const raw = localStorage.getItem(PROVIDER_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROVIDER_CFG };
    const p = JSON.parse(raw);
    return {
      ...DEFAULT_PROVIDER_CFG,
      ...p,
      active: ['curated', 'webllm', 'openai_compat', 'byok_cloud'].includes(p.active)
        ? p.active
        : 'curated',
    };
  } catch {
    return { ...DEFAULT_PROVIDER_CFG };
  }
}

function saveProviderConfig(cfg) {
  try {
    localStorage.setItem(PROVIDER_STORAGE_KEY, JSON.stringify(cfg));
  } catch { /* ignore */ }
}

/**
 * Shared OpenAI-compatible HTTP chat/completions helper (works with both
 * local endpoints like Ollama/LM Studio/vLLM AND BYOK cloud APIs).
 */
async function callOpenAICompat({ baseUrl, model, apiKey, messages, onChunk }) {
  const cleanBase = String(baseUrl || '').trim().replace(/\/+$/, '');
  if (!cleanBase || !model) {
    throw new Error('Base URL and Model are required.');
  }
  const url = cleanBase.endsWith('/chat/completions')
    ? cleanBase
    : `${cleanBase}/chat/completions`;

  const headers = { 'Content-Type': 'application/json' };
  if (apiKey && String(apiKey).trim()) {
    headers.Authorization = `Bearer ${String(apiKey).trim()}`;
  }

  const res = await fetch(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: String(model).trim(),
      messages,
      temperature: 0.72,
      max_tokens: 180,
      stream: false,
    }),
  });

  if (!res.ok) {
    throw new Error(`Endpoint returned HTTP ${res.status}`);
  }
  const data = await res.json();
  const rawContent = data?.choices?.[0]?.message?.content || '';
  if (!rawContent.trim()) {
    throw new Error('Provider returned an empty response.');
  }

  const cleaned = sanitizeForSpeech(rawContent);
  onChunk?.(cleaned);
  return cleaned;
}

export class LocalAIEngine {
  constructor() {
    this.engine = null;
    this.mode = 'fallback'; // 'fallback' | 'loading' | 'webllm'
    this.modelId = null;
    this.hasWebGPU = false;
    this.histories = {};
    this.lastTopics = {}; // personaId -> detected topic metadata
    this.webllmModule = null;
    this.providerCfg = loadProviderConfig();
  }

  getProviderConfig() {
    return { ...this.providerCfg };
  }

  updateProviderConfig(patch = {}) {
    this.providerCfg = { ...this.providerCfg, ...patch };
    if (!['curated', 'webllm', 'openai_compat', 'byok_cloud'].includes(this.providerCfg.active)) {
      this.providerCfg.active = 'curated';
    }
    saveProviderConfig(this.providerCfg);
    return this.getProviderConfig();
  }

  getActiveProviderLabel() {
    const a = this.providerCfg.active;
    if (a === 'webllm') {
      if (this.mode === 'loading') return 'WebLLM Loading…';
      return this.mode === 'webllm' ? 'WebLLM Live' : 'Curated (WebLLM Idle)';
    }
    if (a === 'openai_compat') return `Endpoint: ${this.providerCfg.openaiModel || 'Custom'}`;
    if (a === 'byok_cloud') return `BYOK: ${this.providerCfg.cloudModel || 'Cloud'}`;
    return 'Curated Mode';
  }

  async detectWebGPU() {
    try {
      if (!navigator.gpu) {
        this.hasWebGPU = false;
        return { supported: false, reason: 'This browser does not expose WebGPU (try latest Chrome/Edge/Arc).' };
      }
      const adapter = await navigator.gpu.requestAdapter();
      if (!adapter) {
        this.hasWebGPU = false;
        return { supported: false, reason: 'No compatible WebGPU graphics adapter detected on this device.' };
      }
      this.hasWebGPU = true;
      return { supported: true, reason: 'WebGPU ready! Your device can run local AI completely offline in-browser.' };
    } catch {
      this.hasWebGPU = false;
      return { supported: false, reason: 'WebGPU check unavailable; Curated Mode is ready to play immediately.' };
    }
  }

  async loadModel(modelId, onProgress) {
    if (!this.hasWebGPU) {
      const check = await this.detectWebGPU();
      if (!check.supported) throw new Error(check.reason);
    }

    this.mode = 'loading';
    this.modelId = modelId;
    this.updateProviderConfig({ active: 'webllm' });
    onProgress?.({ progress: 0.02, text: 'Connecting to @mlc-ai/web-llm module…' });

    try {
      if (!this.webllmModule) {
        this.webllmModule = await import('https://esm.run/@mlc-ai/web-llm');
      }
      const { CreateMLCEngine } = this.webllmModule;
      this.engine = await CreateMLCEngine(modelId, {
        initProgressCallback: (report) => {
          onProgress?.({
            progress: typeof report.progress === 'number' ? report.progress : 0,
            text: report.text || 'Loading model weights…',
          });
        },
      });
      this.mode = 'webllm';
      onProgress?.({ progress: 1, text: 'Local AI model ready for unlimited offline play!' });
      return true;
    } catch (err) {
      this.mode = 'fallback';
      this.engine = null;
      throw err;
    }
  }

  useFallback() {
    this.updateProviderConfig({ active: 'curated' });
    if (this.mode !== 'webllm') this.mode = 'fallback';
  }

  getHistory(personaId) {
    if (!this.histories[personaId]) this.histories[personaId] = [];
    return this.histories[personaId];
  }

  getLastTopic(personaId) {
    return this.lastTopics[personaId] || PAUL_DEFAULT_SCROLL;
  }

  _buildMessages(personaId, userMessage, playerName) {
    const persona = PERSONAS[personaId] || PERSONAS.jesus;
    const history = this.getHistory(personaId);
    const systemContent = `${persona.systemPrompt}\nThe traveler speaking to you is named "${playerName}". Output ONLY spoken dialogue in 2 to 3 short conversational sentences—never include asterisks (*...*), brackets ([...]), parentheses ((...)), speaker labels, tone cues, or physical descriptions. Do NOT add a Bible verse unless the traveler asks for one or it fits naturally later in the chat.`;
    return [
      { role: 'system', content: systemContent },
      ...history.slice(-10),
      { role: 'user', content: userMessage },
    ];
  }

  _finalize(personaId, userMessage, text, verse, audioKey, source) {
    const cleanText = sanitizeForSpeech(text);
    const history = this.getHistory(personaId);
    history.push({ role: 'user', content: userMessage });
    history.push({ role: 'assistant', content: cleanText });

    // Shared topic parser feeds Paul's Scripture Handoff scroll across ALL providers!
    const topicMeta = detectScrollTopic(`${userMessage} ${cleanText}`);
    this.lastTopics[personaId] = topicMeta;

    return {
      text: cleanText,
      verse: verse || null,
      audioKey: audioKey || null,
      topic: topicMeta,
      source,
    };
  }

  /**
   * Unified DialogueProvider dispatch. Routes Curated, WebLLM, OpenAI-Compatible,
   * and BYOK Cloud through sanitizeForSpeech() and detectScrollTopic().
   */
  async reply(personaId, userMessage, playerName, onChunk) {
    const active = this.providerCfg.active;
    const messages = this._buildMessages(personaId, userMessage, playerName);

    // 1) OpenAI-Compatible Endpoint adapter
    if (active === 'openai_compat') {
      try {
        const text = await callOpenAICompat({
          baseUrl: this.providerCfg.openaiBaseUrl,
          model: this.providerCfg.openaiModel,
          apiKey: this.providerCfg.openaiApiKey,
          messages,
          onChunk,
        });
        return this._finalize(personaId, userMessage, text, null, null, 'openai_compat');
      } catch (err) {
        console.warn('[DialogueProvider] OpenAI-compatible endpoint failed; falling back to Curated:', err);
      }
    }

    // 2) BYOK Cloud Slot adapter
    if (active === 'byok_cloud') {
      try {
        const text = await callOpenAICompat({
          baseUrl: this.providerCfg.cloudBaseUrl,
          model: this.providerCfg.cloudModel,
          apiKey: this.providerCfg.cloudApiKey,
          messages,
          onChunk,
        });
        return this._finalize(personaId, userMessage, text, null, null, 'byok_cloud');
      } catch (err) {
        console.warn('[DialogueProvider] BYOK Cloud slot failed; falling back to Curated:', err);
      }
    }

    // 3) Local WebLLM adapter
    if (active === 'webllm' && this.mode === 'webllm' && this.engine) {
      try {
        const chunks = await this.engine.chat.completions.create({
          messages,
          stream: true,
          temperature: 0.72,
          max_tokens: 180,
        });
        let fullText = '';
        for await (const chunk of chunks) {
          const delta = chunk.choices?.[0]?.delta?.content || '';
          if (delta) {
            fullText += delta;
            const liveClean = sanitizeForSpeech(fullText);
            if (liveClean) onChunk?.(liveClean);
          }
        }
        fullText = sanitizeForSpeech(fullText);
        if (!fullText) throw new Error('Empty response from local model.');
        return this._finalize(personaId, userMessage, fullText, null, null, 'webllm');
      } catch (err) {
        console.warn('[DialogueProvider] WebLLM inference failed; falling back to Curated:', err);
      }
    }

    // 4) Curated Mode (default & always-available fallback!)
    const history = this.getHistory(personaId);
    const assistantTurns = history.filter((m) => m.role === 'assistant').length;
    const fb = generateFallbackReply(personaId, userMessage, assistantTurns);
    const cleanFb = sanitizeForSpeech(fb.text);

    const words = cleanFb.split(' ');
    let built = '';
    for (let i = 0; i < words.length; i++) {
      built += (i === 0 ? '' : ' ') + words[i];
      onChunk?.(built);
      await new Promise((r) => setTimeout(r, 24));
    }

    return this._finalize(personaId, userMessage, cleanFb, fb.verse, fb.audioKey, 'curated');
  }
}
