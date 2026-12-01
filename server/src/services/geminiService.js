import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';

let cachedClient = null;

export function isGeminiConfigured() {
  return Boolean(env.geminiApiKey);
}

function getClient() {
  if (!env.geminiApiKey) {
    return null;
  }
  if (!cachedClient) {
    cachedClient = new GoogleGenAI({ apiKey: env.geminiApiKey, apiVersion: 'v1beta' });
  }
  return cachedClient;
}

/**
 * Extract text safely from an Interactions API response.
 */
function extractOutputText(interaction) {
  if (!interaction) return '';
  if (typeof interaction.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text.trim();
  }
  if (Array.isArray(interaction.outputs)) {
    const texts = interaction.outputs
      .filter((o) => o?.type === 'text' && typeof o.text === 'string')
      .map((o) => o.text);
    if (texts.length) return texts.join('\n').trim();
  }
  if (Array.isArray(interaction.steps)) {
    const texts = [];
    for (const step of interaction.steps) {
      if (step?.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item?.type === 'text' && typeof item.text === 'string') {
            texts.push(item.text);
          }
        }
      }
    }
    if (texts.length) return texts.join('\n').trim();
  }
  return '';
}

/**
 * Generate a text or structured JSON response using @google/genai Interactions API.
 * Returns { ok, text, json, isDemo, model, error }.
 */
export async function generateGeminiResponse({
  input,
  systemInstruction,
  responseSchema = null,
  previousInteractionId = null,
  model = env.geminiModel,
}) {
  const client = getClient();
  if (!client) {
    return {
      ok: false,
      isDemo: true,
      text: null,
      json: null,
      model: 'demo-fallback',
      error: 'GEMINI_API_KEY is not configured. Running in labelled Demo Mode.',
    };
  }

  try {
    const payload = {
      model,
      input,
    };

    if (systemInstruction) {
      payload.system_instruction = systemInstruction;
    }

    if (previousInteractionId) {
      payload.previous_interaction_id = previousInteractionId;
    }

    if (responseSchema) {
      payload.response_format = {
        type: 'text',
        mime_type: 'application/json',
        schema: responseSchema,
      };
    }

    let usedModel = model;
    let interaction;
    try {
      interaction = await client.interactions.create(payload);
    } catch (primaryErr) {
      const msg = String(primaryErr?.message || '');
      if (msg.includes('503') || msg.includes('429')) {
        const fallbackModel = model === 'gemini-3.5-flash-lite' ? 'gemini-3.1-flash-lite' : 'gemini-3.5-flash-lite';
        usedModel = fallbackModel;
        interaction = await client.interactions.create({ ...payload, model: usedModel });
      } else {
        throw primaryErr;
      }
    }
    const text = extractOutputText(interaction);

    if (!text) {
      return {
        ok: false,
        isDemo: false,
        text: null,
        json: null,
        model: usedModel,
        error: 'Empty response received from Gemini API.',
      };
    }

    let parsedJson = null;
    if (responseSchema) {
      try {
        parsedJson = JSON.parse(text);
      } catch {
        const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        try {
          parsedJson = JSON.parse(cleaned);
        } catch (parseErr) {
          return {
            ok: false,
            isDemo: false,
            text,
            json: null,
            model: usedModel,
            error: `Structured JSON parse failed: ${parseErr.message}`,
          };
        }
      }
    }

    return {
      ok: true,
      isDemo: false,
      text,
      json: parsedJson,
      interactionId: interaction.id || null,
      model: usedModel,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      isDemo: false,
      text: null,
      json: null,
      model,
      error: err?.message || 'Gemini API request failed.',
    };
  }
}
