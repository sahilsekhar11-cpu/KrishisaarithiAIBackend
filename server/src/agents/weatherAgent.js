import { z } from 'zod';
import { fetchWeatherData } from '../services/weatherService.js';
import { generateGeminiResponse } from '../services/geminiService.js';
import { logAgentExecution } from '../data/demoStore.js';

const weatherInputSchema = z.object({
  district: z.string().trim().min(2).max(80).default('Sehore'),
  state: z.string().trim().min(2).max(80).default('Madhya Pradesh'),
  crop: z.string().trim().max(80).optional().default('Wheat'),
  language: z.enum(['en', 'hi']).default('en'),
});

function buildDemoWeatherInsights({ weather, crop, language }) {
  if (language === 'hi') {
    return {
      summary: `${weather.location} में तापमान ${weather.temperatureC}°C और आर्द्रता ${weather.humidityPercent}% है।`,
      farmingImplications: [
        weather.rainProbabilityPercent >= 40
          ? 'बारिश की संभावना अधिक है — कटाई और रासायनिक छिड़काव टालें।'
          : 'कम वर्षा संभावना के कारण सिंचाई और खेत निरीक्षण के लिए समय अनुकूल है।',
        `${crop} में नमी और हवा की गति (${weather.windSpeedKmh} किमी/घंटा) को ध्यान में रखकर छिड़काव करें।`,
      ],
      cautions: 'मौसम पूर्वानुमान में बदलाव संभव है; बड़े कृषि निर्णय से पहले स्थानीय अपडेट जांचें।',
    };
  }

  return {
    summary: `Current conditions in ${weather.location}: ${weather.temperatureC}°C, ${weather.humidityPercent}% humidity, ${weather.rainProbabilityPercent}% rain probability.`,
    farmingImplications: [
      weather.rainProbabilityPercent >= 40
        ? 'Elevated rain chance — avoid spraying and protect harvested produce.'
        : 'Low rain probability provides a favourable window for field inspection and scheduled irrigation.',
      `Wind speed is ${weather.windSpeedKmh} km/h; keep spray drift in mind when managing ${crop}.`,
    ],
    cautions: 'Forecasts carry uncertainty; verify local IMD alerts before harvesting or spraying.',
  };
}

export async function runWeatherInsightAgent(rawInput) {
  const started = Date.now();
  const parsed = weatherInputSchema.safeParse(rawInput || {});
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid weather query parameters.',
      details: parsed.error.flatten(),
    };
  }

  const { district, state, crop, language } = parsed.data;
  const weather = await fetchWeatherData({ district, state });

  const responseSchema = {
    type: 'object',
    properties: {
      summary: { type: 'string' },
      farmingImplications: { type: 'array', items: { type: 'string' } },
      cautions: { type: 'string' },
    },
    required: ['summary', 'farmingImplications', 'cautions'],
  };

  const aiRes = await generateGeminiResponse({
    input: `Observed weather data: ${JSON.stringify(weather)}. Farmer crop: ${crop}. Language: ${language}. Explain practical farming implications without inventing any weather numbers.`,
    systemInstruction:
      'You are an agricultural weather insight agent. Base all statements strictly on the provided weather numbers. Never invent weather observations.',
    responseSchema,
  });

  const durationMs = Date.now() - started;
  const insights =
    aiRes.ok && aiRes.json ? aiRes.json : buildDemoWeatherInsights({ weather, crop, language });

  logAgentExecution({
    agentName: 'WeatherInsightAgent',
    status: 'completed',
    durationMs,
    summary: `Weather insights for ${weather.location}`,
    isDemo: weather.isDemo || !aiRes.ok,
  });

  return {
    ok: true,
    isDemo: weather.isDemo,
    aiIsDemo: !aiRes.ok,
    weather,
    insights,
    durationMs,
  };
}
