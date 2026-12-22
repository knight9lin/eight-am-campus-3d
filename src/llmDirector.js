// 8AM Campus 3D — Multi-Provider Free Live LLM Director
// Supports ALL 6 official Larpathon free LLM providers directly from browser memory (zero backend, zero key persistence):
// Gemini (Google AI Studio), Groq, Cerebras, Mistral, OpenRouter, and Local Ollama!

export const FREE_LLM_PROVIDERS = {
  gemini: {
    id: 'gemini',
    name: 'Gemini (Google AI Studio)',
    mode: 'gemini_native',
    endpoint: 'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',
    defaultModel: 'gemini-2.5-flash',
    keyPlaceholder: 'Paste free AI Studio key (AIza…)',
  },
  groq: {
    id: 'groq',
    name: 'Groq (Ultra-Fast Free Tier)',
    mode: 'openai_compat',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    keyPlaceholder: 'Paste free Groq key (gsk_…)',
  },
  cerebras: {
    id: 'cerebras',
    name: 'Cerebras (Instant Free Tier)',
    mode: 'openai_compat',
    endpoint: 'https://api.cerebras.ai/v1/chat/completions',
    defaultModel: 'llama3.1-8b',
    keyPlaceholder: 'Paste free Cerebras key (csk-…)',
  },
  mistral: {
    id: 'mistral',
    name: 'Mistral (Free Experiment Tier)',
    mode: 'openai_compat',
    endpoint: 'https://api.mistral.ai/v1/chat/completions',
    defaultModel: 'mistral-small-latest',
    keyPlaceholder: 'Paste Mistral API key',
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter (Free Models)',
    mode: 'openai_compat',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
    keyPlaceholder: 'Paste OpenRouter key (sk-or-…)',
  },
  ollama: {
    id: 'ollama',
    name: 'Ollama (Local, Zero Key)',
    mode: 'openai_compat',
    endpoint: 'http://localhost:11434/v1/chat/completions',
    defaultModel: 'llama3.2',
    keyPlaceholder: 'No key needed for localhost Ollama',
  },
};

function buildPrompt(gameState) {
  const actLabel = gameState.chapter === 1
    ? 'Act I: Chinese Senior High School (高三 — 05:30 AM wake-up, Head Teacher Death Stare, 23:30 dorm blackout & no bathroom trips, Gaokao mock papers)'
    : 'Act II: Chinese University Life (大学 — ¥300/$42 month-end living budget, 8AM QR roll-calls, shared bikes, 1st Canteen vs $9.50 milk tea, group PPT freeloaders)';

  return `You are the Live AI Game Director inside a 3D Chinese student survival game.
Current stage: ${actLabel}.
Live player state: Day ${gameState.day} (${gameState.clockString}), Wallet $${gameState.wallet.toFixed(2)}, Energy ${Math.round(gameState.energy)}%, Sanity ${Math.round(gameState.sanity)}%, Paper "${gameState.currentAssignmentTitle}" ${Math.round(gameState.assignmentProgress)}% done, Zone: ${gameState.currentZoneId || 'Campus Quad'}.

Generate ONE funny, painfully authentic real-life dilemma card as STRICT JSON (no markdown fences):
{
  "cnBadge": "4-8 Chinese chars tag",
  "title": "<=52 chars punchy English title",
  "prompt": "<=125 chars witty vivid situation",
  "opt1": { "label": "<=34 chars", "walletDelta": -5, "energyDelta": 15, "sanityDelta": 10, "progressDelta": 0, "tag": "discipline" },
  "opt2": { "label": "<=34 chars", "walletDelta": 0, "energyDelta": -10, "sanityDelta": -6, "progressDelta": 18, "tag": "grind" }
}
Keep deltas safe integers: walletDelta in [-8, 12], energyDelta in [-18, 24], sanityDelta in [-16, 24], progressDelta in [0, 22].`;
}

function clampInt(v, min, max) {
  return Math.max(min, Math.min(max, Math.round(Number(v) || 0)));
}

function parseDilemmaJson(rawText) {
  const match = String(rawText || '').match(/\{[\s\S]*\}/);
  if (!match) throw new Error('LLM did not return parseable JSON.');
  const obj = JSON.parse(match[0]);

  const makeOpt = (src, key, fallbackLabel) => {
    const w = clampInt(src?.walletDelta, -8, 12);
    const e = clampInt(src?.energyDelta, -18, 24);
    const s = clampInt(src?.sanityDelta, -16, 24);
    const p = clampInt(src?.progressDelta, 0, 22);
    const parts = [];
    if (w !== 0) parts.push(`${w > 0 ? '+' : '-'}$${Math.abs(w)}`);
    if (p > 0) parts.push(`+${p}% Paper`);
    if (e !== 0) parts.push(`${e > 0 ? '+' : ''}${e} Energy`);
    if (s !== 0) parts.push(`${s > 0 ? '+' : ''}${s} Sanity`);
    return {
      key,
      label: String(src?.label || fallbackLabel).slice(0, 44),
      sub: parts.join(' · ') || 'Live AI Outcome',
      tag: ['discipline', 'impulse', 'grind', 'hustle'].includes(src?.tag) ? src.tag : 'grind',
      apply: (g) => {
        g.wallet = Number(Math.max(0, g.wallet + w).toFixed(2));
        g.energy = Math.max(4, Math.min(100, g.energy + e));
        g.sanity = Math.max(4, Math.min(100, g.sanity + s));
        if (p > 0) g.assignmentProgress = Math.min(100, g.assignmentProgress + p);
        g.score += 95;
        g.addFloater(`LIVE AI: ${String(src?.label || 'TWIST').slice(0, 20)}!`, '#c084fc');
      },
    };
  };

  return {
    id: `llm_${Date.now()}`,
    cnBadge: String(obj.cnBadge || 'AI实时剧情').slice(0, 14),
    title: String(obj.title || 'Live AI Campus Twist').slice(0, 68),
    prompt: String(obj.prompt || 'Your live LLM director crafted a custom campus predicament.').slice(0, 180),
    options: [
      makeOpt(obj.opt1, '1', 'Play It Safe'),
      makeOpt(obj.opt2, '2', 'Risk Everything & Grind'),
    ],
  };
}

export async function generateLiveLlmDilemma(
  { providerId = 'gemini', endpoint, apiKey, model, gameState },
  fetchImpl = globalThis.fetch
) {
  const preset = FREE_LLM_PROVIDERS[providerId] || FREE_LLM_PROVIDERS.groq;
  const chosenModel = String(model || preset.defaultModel).trim();
  const key = String(apiKey || '').trim();
  const prompt = buildPrompt(gameState);

  if (preset.mode === 'gemini_native') {
    if (!key) throw new Error('Paste a free Google AI Studio Gemini API key first.');
    const url = preset.endpoint.replace('{model}', encodeURIComponent(chosenModel)) + `?key=${encodeURIComponent(key)}`;
    const resp = await fetchImpl(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.8, responseMimeType: 'application/json' },
      }),
    });
    if (!resp.ok) {
      const t = await resp.text();
      throw new Error(`Gemini HTTP ${resp.status}: ${t.slice(0, 120)}`);
    }
    const data = await resp.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    return parseDilemmaJson(raw);
  }

  // OpenAI-compatible (Groq / Cerebras / Mistral / OpenRouter / Local Ollama)
  const url = String(endpoint || preset.endpoint).trim();
  if (!key && !url.includes('localhost') && !url.includes('127.0.0.1')) {
    throw new Error(`Paste your free ${preset.name} key or switch provider to Local Ollama.`);
  }
  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;

  const resp = await fetchImpl(url, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: chosenModel,
      temperature: 0.8,
      messages: [
        { role: 'system', content: 'You are a witty live AI game director. Return strict JSON only.' },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!resp.ok) {
    const t = await resp.text();
    throw new Error(`${preset.name} HTTP ${resp.status}: ${t.slice(0, 120)}`);
  }
  const data = await resp.json();
  const raw = data?.choices?.[0]?.message?.content || '';
  return parseDilemmaJson(raw);
}
