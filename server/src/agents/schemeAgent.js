import { z } from 'zod';
import { GOVERNMENT_SCHEMES, logAgentExecution } from '../data/demoStore.js';
import { generateGeminiResponse } from '../services/geminiService.js';

const schemeQuerySchema = z.object({
  query: z.string().trim().min(2).max(500),
  state: z.string().trim().max(80).optional(),
  language: z.enum(['en', 'hi']).default('en'),
});

export async function runSchemeAssistantAgent(rawInput) {
  const started = Date.now();
  const parsed = schemeQuerySchema.safeParse(rawInput || {});
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: 'Please enter a valid scheme question.',
      details: parsed.error.flatten(),
    };
  }

  const { query, state, language } = parsed.data;
  const responseSchema = {
    type: 'object',
    properties: {
      answer: { type: 'string' },
      relevantSchemeIds: { type: 'array', items: { type: 'string' } },
      nextSteps: { type: 'array', items: { type: 'string' } },
      verificationNote: { type: 'string' },
    },
    required: ['answer', 'relevantSchemeIds', 'nextSteps', 'verificationNote'],
  };

  const aiRes = await generateGeminiResponse({
    input: `Farmer question: "${query}". State: ${state || 'India'}. Language: ${language}. Available reference schemes: ${JSON.stringify(
      GOVERNMENT_SCHEMES.map((s) => ({
        id: s.id,
        name: s.name,
        category: s.category,
        benefitSummary: s.benefitSummary,
        eligibility: s.eligibility,
      }))
    )}`,
    systemInstruction:
      'You are a Government Scheme Information Assistant for Indian farmers. Only cite schemes from the provided reference list or clearly state that state-level rules must be verified on official portals. Never invent subsidy amounts.',
    responseSchema,
  });

  const durationMs = Date.now() - started;

  if (aiRes.ok && aiRes.json) {
    logAgentExecution({
      agentName: 'GovernmentSchemeAssistant',
      status: 'completed',
      durationMs,
      summary: `Answered scheme query via Gemini`,
      isDemo: false,
    });
    return {
      ok: true,
      isDemo: false,
      result: aiRes.json,
      durationMs,
    };
  }

  const q = query.toLowerCase();
  const matched = GOVERNMENT_SCHEMES.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q) ||
      s.benefitSummary.toLowerCase().includes(q)
  );
  const top = matched.length ? matched : GOVERNMENT_SCHEMES.slice(0, 3);

  logAgentExecution({
    agentName: 'GovernmentSchemeAssistant',
    status: 'completed',
    durationMs,
    summary: `Answered scheme query in Demo Mode`,
    isDemo: true,
  });

  return {
    ok: true,
    isDemo: true,
    result: {
      answer:
        language === 'hi'
          ? `आपके प्रश्न से संबंधित प्रमुख योजनाएँ: ${top.map((s) => s.nameHi).join(', ')}। पात्रता और आवेदन की पुष्टि आधिकारिक पोर्टल या CSC केंद्र पर करें।`
          : `Relevant schemes based on your query: ${top.map((s) => s.name).join(', ')}. Please verify state-specific eligibility on official government portals or at your nearest CSC.`,
      relevantSchemeIds: top.map((s) => s.id),
      nextSteps: [
        'Keep Aadhaar, land records (Khatauni), and bank passbook ready.',
        'Visit your nearest Common Service Centre (CSC) or official scheme portal.',
      ],
      verificationNote: 'Demo reference summary — verify latest notifications on official .gov.in portals.',
    },
    durationMs,
  };
}
