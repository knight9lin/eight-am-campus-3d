// GAOKAO 05:30 — Optional Multi-Provider Free LLM Co-Director (6 Official Larpathon Free APIs!)
// Works 100% client-side from browser memory (zero backend, zero key storage on disk/GitHub).

export const FREE_LLM_PROVIDERS = {
  gemini: {
    id: 'gemini',
    name: 'Gemini (Google AI Studio · Free)',
    defaultModel: 'gemini-2.5-flash',
    keyPlaceholder: 'Paste free AI Studio key (AIza...)',
    needsKey: true,
  },
  groq: {
    id: 'groq',
    name: 'Groq (Llama 3.3 70B · Free)',
    endpoint: 'https://api.groq.com/openai/v1/chat/completions',
    defaultModel: 'llama-3.3-70b-versatile',
    keyPlaceholder: 'Paste free Groq key (gsk_...)',
    needsKey: true,
  },
  cerebras: {
    id: 'cerebras',
    name: 'Cerebras (Llama 3.1 8B · Free)',
    endpoint: 'https://api.cerebras.ai/v1/chat/completions',
    defaultModel: 'llama3.1-8b',
    keyPlaceholder: 'Paste free Cerebras key (csk-...)',
    needsKey: true,
  },
  mistral: {
    id: 'mistral',
    name: 'Mistral (Small · Free Tier)',
    endpoint: 'https://api.mistral.ai/v1/chat/completions',
    defaultModel: 'mistral-small-latest',
    keyPlaceholder: 'Paste free Mistral key',
    needsKey: true,
  },
  openrouter: {
    id: 'openrouter',
    name: 'OpenRouter (Free Models)',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    defaultModel: 'meta-llama/llama-3.3-70b-instruct:free',
    keyPlaceholder: 'Paste OpenRouter key (sk-or-...)',
    needsKey: true,
  },
  ollama: {
    id: 'ollama',
    name: 'Ollama (Local · Zero Key!)',
    endpoint: 'http://localhost:11434/v1/chat/completions',
    defaultModel: 'llama3.2',
    keyPlaceholder: 'No key needed (run local Ollama with CORS)',
    needsKey: false,
  },
};

function buildPrompt(gameState) {
  return `You are the live AI Head Teacher Director for "GAOKAO 05:30", a 3D survival game about the final 5 days of Chinese Senior High (高三).
Player live state:
- Day ${gameState.day}/${gameState.mode.totalDays}, Clock ${gameState.clockString}
- Conduct: ${Math.round(gameState.conduct)}/100, Energy: ${Math.round(gameState.energy)}%, Sanity: ${Math.round(gameState.sanity)}%
- Gaokao Readiness: ${Math.round(gameState.readiness)}%, Detected Weakness: ${gameState.ai.lastDecision.playerWeakness}

Generate ONE authentic, darkly funny, poignant Chinese Senior High (高三) interactive 2-option dilemma card (e.g., PE teacher "fell sick" again, Head Teacher back-window stare, 23:30 dorm no-bathroom flashlight check, Mom passing hot soup at South Gate, mock exam rankings).
Respond with ONLY strict raw JSON (no markdown fences):
{
  "cnBadge": "4-6 Chinese chars tag",
  "title": "Punchy English title under 55 chars",
  "prompt": "2 vivid sentences describing the real high-school moment.",
  "options": [
    { "label": "Choice 1", "sub": "Short gameplay trade-off summary", "wallet": -8, "energy": 18, "sanity": 15, "progress": 8 },
    { "label": "Choice 2", "sub": "Short gameplay trade-off summary", "wallet": 6, "energy": -12, "sanity": -10, "progress": 16 }
  ]
}`;
}

function parseJsonDilemma(rawText, providerName) {
  const cleaned = String(rawText || '').replace(/```json/gi, '').replace(/```/g, '').trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('Model did not return valid JSON.');
  const obj = JSON.parse(cleaned.slice(start, end + 1));
  if (!obj.title || !Array.isArray(obj.options) || obj.options.length < 2) {
    throw new Error('Incomplete dilemma JSON.');
  }
  const clamp = (n, min, max) => Math.max(min, Math.min(max, Number(n) || 0));
  return {
    id: `llm_${Date.now()}`,
    cnBadge: `${obj.cnBadge || 'AI 实时高三事件'} · ${providerName}`,
    title: String(obj.title).slice(0, 72),
    prompt: String(obj.prompt || '').slice(0, 240),
    options: [
      { key: '1', label: String(obj.options[0].label || 'Take Risk').slice(0, 56), sub: String(obj.options[0].sub || 'Custom AI trade-off').slice(0, 70) },
      { key: '2', label: String(obj.options[1].label || 'Play Safe').slice(0, 56), sub: String(obj.options[1].sub || 'Custom AI trade-off').slice(0, 70) },
    ],
    customEffects: [
      { wallet: clamp(obj.options[0].wallet, -18, 18), energy: clamp(obj.options[0].energy, -25, 32), sanity: clamp(obj.options[0].sanity, -25, 32), progress: clamp(obj.options[0].progress, 0, 22) },
      { wallet: clamp(obj.options[1].wallet, -18, 18), energy: clamp(obj.options[1].energy, -25, 32), sanity: clamp(obj.options[1].sanity, -25, 32), progress: clamp(obj.options[1].progress, 0, 22) },
    ],
  };
}

export async function generateLiveLlmDilemma({ providerId, apiKey, model, gameState }) {
  const provider = FREE_LLM_PROVIDERS[providerId];
  if (!provider) throw new Error('Unknown LLM provider.');
  const key = (apiKey || '').trim();
  if (provider.needsKey && !key) throw new Error(`Paste your free ${provider.name} API key first.`);
  const chosenModel = (model || provider.defaultModel).trim();
  const prompt = buildPrompt(gameState);

  if (providerId === 'gemini') {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(chosenModel)}:generateContent?key=${encodeURIComponent(key)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.9, responseMimeType: 'application/json' },
      }),
    });
    if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
    const data = await res.json();
    return parseJsonDilemma(data?.candidates?.[0]?.content?.parts?.[0]?.text || '', 'Gemini');
  }

  const headers = { 'Content-Type': 'application/json' };
  if (key) headers.Authorization = `Bearer ${key}`;
  if (providerId === 'openrouter') {
    headers['HTTP-Referer'] = window.location.origin || 'https://knight9lin.github.io';
    headers['X-Title'] = 'GAOKAO 05:30 3D';
  }
  const res = await fetch(provider.endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: chosenModel,
      temperature: 0.9,
      messages: [
        { role: 'system', content: 'Return ONLY strict raw JSON for a Chinese Senior High (高三) survival game dilemma.' },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`${provider.name} HTTP ${res.status}`);
  const data = await res.json();
  return parseJsonDilemma(data?.choices?.[0]?.message?.content || '', provider.id.toUpperCase());
}
