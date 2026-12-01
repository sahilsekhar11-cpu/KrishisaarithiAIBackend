import { z } from 'zod';
import { generateGeminiResponse } from '../services/geminiService.js';
import { logAgentExecution } from '../data/demoStore.js';

const recommendationSchema = z.object({
  state: z.string().trim().min(2).max(80),
  district: z.string().trim().min(2).max(80),
  soilType: z.string().trim().min(2).max(80),
  waterAvailability: z.enum(['High', 'Medium', 'Low']),
  landSize: z.string().trim().min(1).max(40),
  season: z.enum(['Kharif', 'Rabi', 'Zaid']),
  preferredCategory: z.string().trim().max(80).optional().default('Any'),
  language: z.enum(['en', 'hi']).default('en'),
});

function buildDemoRecommendations(input) {
  const { season, soilType, waterAvailability, language } = input;

  const catalog = {
    Rabi: [
      {
        cropName: language === 'hi' ? 'गेहूँ (Wheat)' : 'Wheat',
        suitabilityScore: waterAvailability === 'Low' ? 'Moderate' : 'High',
        suitabilityExplanation:
          language === 'hi'
            ? `${soilType} मिट्टी और रबी मौसम के लिए उपयुक्त, विशेषकर जब सिंचाई उपलब्ध हो।`
            : `Well suited to cool Rabi temperatures and ${soilType} soils when timely irrigation is available.`,
        soilConsiderations: 'Prefers well-drained loam to clay-loam or black cotton soil.',
        waterConsiderations: 'Requires 4–6 irrigations at critical stages (CRI, tillering, flowering).',
        season: 'Rabi (Oct–Mar)',
        approxDuration: '120–145 days',
        risks: 'Terminal heat in March or yellow rust if humid.',
      },
      {
        cropName: language === 'hi' ? 'चना (Chickpea)' : 'Chickpea (Gram)',
        suitabilityScore: waterAvailability === 'Low' ? 'High' : 'High',
        suitabilityExplanation:
          language === 'hi'
            ? 'कम पानी में भी अच्छा प्रदर्शन करने वाली दलहन फसल, मिट्टी की उर्वरता बढ़ाती है।'
            : `Strong fit for ${waterAvailability.toLowerCase()} water availability; fixes atmospheric nitrogen and thrives in ${soilType}.`,
        soilConsiderations: 'Avoid waterlogged or saline soils.',
        waterConsiderations: '1–2 light irrigations (pre-flowering and pod filling).',
        season: 'Rabi (Oct–Mar)',
        approxDuration: '105–125 days',
        risks: 'Wilt disease in poorly drained patches; pod borer.',
      },
      {
        cropName: language === 'hi' ? 'सरसों (Mustard)' : 'Mustard',
        suitabilityScore: 'Moderate–High',
        suitabilityExplanation:
          language === 'hi'
            ? 'कम से मध्यम सिंचाई में उपयुक्त तिलहन फसल।'
            : 'Adaptable oilseed crop with lower water demand than wheat.',
        soilConsiderations: 'Performs well in light to medium-heavy soils.',
        waterConsiderations: '2–3 irrigations at branching and siliqua formation.',
        season: 'Rabi (Oct–Feb)',
        approxDuration: '110–130 days',
        risks: 'Aphid infestation during cloudy February weather.',
      },
    ],
    Kharif: [
      {
        cropName: language === 'hi' ? 'सोयाबीन (Soybean)' : 'Soybean',
        suitabilityScore: 'High',
        suitabilityExplanation:
          language === 'hi'
            ? `${soilType} मिट्टी और मानसून वर्षा के लिए उपयुक्त खरीफ फसल।`
            : `Strong Kharif fit for ${soilType} soils with good drainage during monsoon.`,
        soilConsiderations: 'Requires well-drained soil; sensitive to standing water.',
        waterConsiderations: 'Mostly rainfed; supplemental irrigation during dry spells.',
        season: 'Kharif (Jun–Oct)',
        approxDuration: '95–110 days',
        risks: 'Excessive rain at harvest or girdle beetle.',
      },
      {
        cropName: language === 'hi' ? 'धान (Paddy)' : 'Paddy (Rice)',
        suitabilityScore: waterAvailability === 'High' ? 'High' : 'Low–Moderate',
        suitabilityExplanation:
          language === 'hi'
            ? 'केवल पर्याप्त पानी या अच्छी वर्षा वाले क्षेत्रों के लिए उपयुक्त।'
            : 'Recommended only where water availability is high or reliable canal/rainfed bunding exists.',
        soilConsiderations: 'Clay-loam or heavy soils that hold water.',
        waterConsiderations: 'High water requirement.',
        season: 'Kharif (Jun–Nov)',
        approxDuration: '120–150 days',
        risks: 'Moisture stress if monsoon is erratic.',
      },
      {
        cropName: language === 'hi' ? 'तुअर / अरहर (Pigeon Pea)' : 'Pigeon Pea (Tur/Arhar)',
        suitabilityScore: 'High',
        suitabilityExplanation:
          language === 'hi'
            ? 'कम और मध्यम पानी में टिकाऊ दलहन फसल।'
            : 'Deep-rooted pulse crop resilient to mid-season dry spells.',
        soilConsiderations: 'Well-drained soils.',
        waterConsiderations: 'Low to medium.',
        season: 'Kharif (Jun–Dec)',
        approxDuration: '150–180 days',
        risks: 'Pod borer and frost in late winter.',
      },
    ],
    Zaid: [
      {
        cropName: language === 'hi' ? 'मूंग (Green Gram)' : 'Moong (Green Gram)',
        suitabilityScore: 'High',
        suitabilityExplanation:
          language === 'hi'
            ? 'गर्मी के मौसम की कम अवधि वाली लाभकारी दलहन फसल।'
            : 'Short-duration summer pulse that improves soil nitrogen between Rabi and Kharif.',
        soilConsiderations: 'Well-drained loam/black soil.',
        waterConsiderations: 'Medium (3–4 light irrigations).',
        season: 'Zaid (Mar–Jun)',
        approxDuration: '60–70 days',
        risks: 'Early monsoon rains at pod maturity.',
      },
      {
        cropName: language === 'hi' ? 'तिल (Sesame)' : 'Sesame (Til)',
        suitabilityScore: 'Moderate–High',
        suitabilityExplanation:
          language === 'hi'
            ? 'कम पानी में गर्मी की उपयुक्त तिलहन फसल।'
            : 'Heat-tolerant oilseed suitable for limited summer irrigation.',
        soilConsiderations: 'Light to medium well-drained soils.',
        waterConsiderations: 'Low–Medium.',
        season: 'Zaid (Mar–Jun)',
        approxDuration: '80–90 days',
        risks: 'Waterlogging if early rain occurs.',
      },
    ],
  };

  return {
    suggestedCrops: catalog[season] || catalog.Rabi,
    missingInformation: [
      'Exact soil pH, NPK, and organic carbon values from your Soil Health Card',
      'Local mandi demand and variety availability at your nearest seed centre',
    ],
    disclaimer:
      'Recommendations are based on general agronomic suitability and do not guarantee yield or profit. Verify with your local KVK.',
  };
}

export async function runCropRecommendationAgent(rawInput) {
  const started = Date.now();
  const parsed = recommendationSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid crop recommendation parameters.',
      details: parsed.error.flatten(),
    };
  }

  const input = parsed.data;
  const langLabel = input.language === 'hi' ? 'Hindi (Devanagari)' : 'English';

  const systemInstruction = `You are an agronomic Crop Recommendation Agent for Indian farmers.
Respond in ${langLabel}.
Use evidence-based reasoning based on state, district, soil type, water availability, land size, season, and preferred category.
Never guarantee yield or profitability.
List any missing information (e.g., soil test NPK/pH) honestly.
Return JSON matching the schema.`;

  const responseSchema = {
    type: 'object',
    properties: {
      suggestedCrops: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            cropName: { type: 'string' },
            suitabilityScore: { type: 'string' },
            suitabilityExplanation: { type: 'string' },
            soilConsiderations: { type: 'string' },
            waterConsiderations: { type: 'string' },
            season: { type: 'string' },
            approxDuration: { type: 'string' },
            risks: { type: 'string' },
          },
          required: [
            'cropName',
            'suitabilityScore',
            'suitabilityExplanation',
            'soilConsiderations',
            'waterConsiderations',
            'season',
            'approxDuration',
            'risks',
          ],
        },
      },
      missingInformation: { type: 'array', items: { type: 'string' } },
      disclaimer: { type: 'string' },
    },
    required: ['suggestedCrops', 'missingInformation', 'disclaimer'],
  };

  const aiRes = await generateGeminiResponse({
    input: `Recommend suitable crops for: ${JSON.stringify(input)}`,
    systemInstruction,
    responseSchema,
  });

  const durationMs = Date.now() - started;

  if (aiRes.ok && aiRes.json) {
    logAgentExecution({
      agentName: 'CropRecommendationAgent',
      status: 'completed',
      durationMs,
      summary: `Generated ${input.season} recommendations for ${input.district}, ${input.state}`,
      isDemo: false,
    });
    return {
      ok: true,
      isDemo: false,
      source: `Gemini Agronomic Advisor (${aiRes.model})`,
      input,
      recommendation: aiRes.json,
      durationMs,
    };
  }

  const demoRec = buildDemoRecommendations(input);
  logAgentExecution({
    agentName: 'CropRecommendationAgent',
    status: 'completed',
    durationMs,
    summary: `Generated ${input.season} recommendations in Demo Mode`,
    isDemo: true,
  });

  return {
    ok: true,
    isDemo: true,
    source: 'Krishi Saarthi Demo Agronomic Ruleset (Gemini API key not configured)',
    input,
    recommendation: demoRec,
    notice: aiRes.error,
    durationMs,
  };
}
