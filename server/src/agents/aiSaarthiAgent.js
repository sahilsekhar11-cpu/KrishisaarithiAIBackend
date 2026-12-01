import { z } from 'zod';
import { generateGeminiResponse } from '../services/geminiService.js';
import { logAgentExecution } from '../data/demoStore.js';

const saarthiInputSchema = z.object({
  message: z.string().trim().min(2).max(2000),
  language: z.enum(['en', 'hi']).default('en'),
  farmerContext: z
    .object({
      name: z.string().optional(),
      state: z.string().optional(),
      district: z.string().optional(),
      mainCrop: z.string().optional(),
      soilType: z.string().optional(),
      irrigationAvailability: z.string().optional(),
    })
    .optional(),
  previousInteractionId: z.string().nullable().optional(),
});

function buildDemoSaarthiReply({ message, language, farmerContext }) {
  const q = message.toLowerCase();
  const crop = farmerContext?.mainCrop || 'Wheat';
  const soil = farmerContext?.soilType || 'Black (Vertisol)';
  const district = farmerContext?.district || 'your district';

  if (language === 'hi') {
    if (q.includes('सिंच') || q.includes('पानी') || q.includes('irrigat')) {
      return {
        directAnswer: 'फसल की महत्वपूर्ण अवस्थाओं पर ही हल्की और नियंत्रित सिंचाई करने से पानी की बर्बादी कम होती है।',
        explanation: `${soil} मिट्टी में नमी देर तक रुकती है। अधिक पानी देने से जड़ों में ऑक्सीजन कम होती है और रोग का खतरा बढ़ता है।`,
        practicalSteps: [
          'सुबह या शाम के समय सिंचाई करें ताकि वाष्पीकरण कम हो।',
          'सिंचाई से पहले मिट्टी की ऊपरी 5–7 सेमी परत की नमी हाथ से जांचें।',
          'मेड़-नाली या ड्रिप/स्प्रिंकलर विधि का उपयोग करें।',
        ],
        precautions: 'खेत में जलभराव न होने दें; अतिरिक्त पानी की निकासी की व्यवस्था रखें।',
        whenToContactExpert: 'यदि पत्तियाँ पीली पड़ें या मिट्टी में खारापन दिखे तो नजदीकी कृषि विज्ञान केंद्र (KVK) से संपर्क करें।',
      };
    }
    return {
      directAnswer: `${district} की परिस्थितियों में ${crop} और क्षेत्रीय फसलों के लिए मिट्टी की नमी, मौसम और प्रमाणित बीज का चयन सबसे महत्वपूर्ण है।`,
      explanation: `${soil} मिट्टी में बुवाई या देखभाल से पहले मृदा स्वास्थ्य कार्ड के अनुसार पोषक तत्व प्रबंधन करने से अनावश्यक खर्च बचता है।`,
      practicalSteps: [
        'प्रमाणित और रोग-रोधी किस्म के बीज चुनें।',
        'बुवाई से पहले मिट्टी की नमी और मौसम पूर्वानुमान जांचें।',
        'नियमित रूप से निचली पत्तियों पर कीट या रोग के लक्षण देखें।',
      ],
      precautions: 'बिना विशेषज्ञ सलाह के रासायनिक दवाओं की मात्रा न बढ़ाएं। उपज या लाभ की कोई गारंटी नहीं होती।',
      whenToContactExpert: 'लगातार पीलापन, मुरझाना या नए कीट दिखने पर नजदीकी KVK या कृषि अधिकारी से मिलें।',
    };
  }

  if (q.includes('irrigat') || q.includes('water')) {
    return {
      directAnswer: 'Scheduling irrigation around critical crop growth stages and checking soil moisture first reduces water waste.',
      explanation: `${soil} soil retains moisture longer than sandy soils. Over-irrigation can reduce root aeration and increase root-rot risk.`,
      practicalSteps: [
        'Irrigate early morning or late evening to minimize evaporation loss.',
        'Check moisture 5–7 cm below the soil surface before starting a pump.',
        'Maintain field bunds and consider drip or sprinkler systems where feasible.',
      ],
      precautions: 'Avoid waterlogging; ensure drainage channels remain clear during rains.',
      whenToContactExpert: 'Contact your local Krishi Vigyan Kendra (KVK) if salinity crusting or sudden wilting appears.',
    };
  }

  if (q.includes('soil') || q.includes('crop') || q.includes('sow')) {
    return {
      directAnswer: `For ${soil} soil in ${district}, matching crop duration to your irrigation availability and checking your Soil Health Card is the best starting point.`,
      explanation: `Before sowing ${crop} or rotating crops, soil moisture, seed quality, and local weather windows strongly influence germination and early vigor.`,
      practicalSteps: [
        'Use certified, regionally adapted seed varieties.',
        'Test soil pH and organic carbon via a local Soil Health Card lab.',
        'Prepare a fine, level seedbed with proper drainage.',
      ],
      precautions: 'Avoid unverified chemical dosages. Yield and profit depend on weather, management, and market conditions.',
      whenToContactExpert: 'Consult a local KVK agronomist before changing fertilizer schedules or trying unfamiliar varieties.',
    };
  }

  return {
    directAnswer: `Here is practical, cautious guidance for your question regarding ${crop} in ${district}.`,
    explanation: `Good crop management combines timely field observation, soil-appropriate nutrition (${soil}), and local weather awareness.`,
    practicalSteps: [
      'Inspect leaves and root zones weekly for early stress signs.',
      'Follow recommended sowing/irrigation windows for your district.',
      'Keep field records of inputs and dates for better planning.',
    ],
    precautions: 'Do not apply chemical sprays without confirming the exact pest/disease with an agronomist.',
    whenToContactExpert: 'Reach out to your nearest KVK or state agriculture extension officer if symptoms spread rapidly.',
  };
}

export async function runAiSaarthiAgent(rawInput) {
  const started = Date.now();
  const parsed = saarthiInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: 'Invalid chat request.',
      details: parsed.error.flatten(),
    };
  }

  const { message, language, farmerContext, previousInteractionId } = parsed.data;
  const langLabel = language === 'hi' ? 'Hindi (Devanagari script, simple farmer-friendly Hindi)' : 'English (simple, clear language)';

  const systemInstruction = `You are Krishi Saarthi, a helpful, honest agricultural assistant for Indian farmers.
Respond in ${langLabel}.
Farmer context: ${JSON.stringify(farmerContext || {})}.
Rules:
- Use simple, respectful language.
- Never invent facts, statistics, or chemical dosages.
- Never guarantee crop yield or profit.
- Explicitly state uncertainty or ask for missing context when needed.
Return JSON matching the exact schema.`;

  const responseSchema = {
    type: 'object',
    properties: {
      directAnswer: { type: 'string' },
      explanation: { type: 'string' },
      practicalSteps: { type: 'array', items: { type: 'string' } },
      precautions: { type: 'string' },
      whenToContactExpert: { type: 'string' },
    },
    required: ['directAnswer', 'explanation', 'practicalSteps', 'precautions', 'whenToContactExpert'],
  };

  const aiRes = await generateGeminiResponse({
    input: message,
    systemInstruction,
    responseSchema,
    previousInteractionId: previousInteractionId || null,
  });

  const durationMs = Date.now() - started;

  if (aiRes.ok && aiRes.json) {
    logAgentExecution({
      agentName: 'AgriculturalAssistantAgent',
      status: 'completed',
      durationMs,
      summary: `Answered farmer query in ${language} via Gemini`,
      isDemo: false,
    });
    return {
      ok: true,
      isDemo: false,
      source: `Gemini AI (${aiRes.model})`,
      interactionId: aiRes.interactionId,
      language,
      response: aiRes.json,
      durationMs,
    };
  }

  const demoReply = buildDemoSaarthiReply({ message, language, farmerContext });
  logAgentExecution({
    agentName: 'AgriculturalAssistantAgent',
    status: 'completed',
    durationMs,
    summary: `Answered farmer query in ${language} (Demo Fallback)`,
    isDemo: true,
  });

  return {
    ok: true,
    isDemo: true,
    source: 'Krishi Saarthi Demo Advisory (Gemini API key not configured or unavailable)',
    interactionId: null,
    language,
    response: demoReply,
    notice: aiRes.error,
    durationMs,
  };
}
