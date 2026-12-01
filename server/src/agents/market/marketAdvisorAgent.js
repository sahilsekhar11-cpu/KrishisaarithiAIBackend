import { z } from 'zod';
import { generateGeminiResponse } from '../../services/geminiService.js';

const advisorReportSchema = z.object({
  marketSituation: z.string(),
  priceTrendExplanation: z.string(),
  marketComparison: z.string(),
  importantObservations: z.array(z.string()).min(1),
  potentialRisks: z.array(z.string()).min(1),
  questionsBeforeSelling: z.array(z.string()).min(1),
  dataLimitations: z.array(z.string()).min(1),
  lastUpdatedInfo: z.string(),
});

function buildDeterministicAdvisorReport({
  metrics,
  comparison,
  demandSupply,
  source,
  retrievedAt,
  missingWarnings,
  isDemo,
  language,
}) {
  const demoTag = isDemo ? (language === 'hi' ? '[डेमो डेटा] ' : '[DEMO DATA] ') : '';
  const weeklyStr =
    metrics.weeklyChangePct !== null
      ? `${metrics.weeklyChangePct > 0 ? '+' : ''}${metrics.weeklyChangePct}%`
      : language === 'hi'
      ? 'उपलब्ध नहीं'
      : 'Unavailable';

  if (language === 'hi') {
    return {
      marketSituation: `${demoTag}${metrics.marketAnalysed} में ${metrics.commodity} का नवीनतम मॉडल भाव ₹${metrics.latestModalPrice} प्रति क्विंटल (${metrics.latestDate}) दर्ज किया गया है। न्यूनतम भाव ₹${metrics.latestMinPrice} और अधिकतम ₹${metrics.latestMaxPrice} रहा।`,
      priceTrendExplanation: `उपलब्ध ${metrics.observationCount} अवलोकनों के आधार पर कीमतों का रुझान "${metrics.trendDirection}" और उतार-चढ़ाव "${metrics.volatilityLevel}" रहा है। साप्ताहिक बदलाव: ${weeklyStr}।`,
      marketComparison: comparison?.ok
        ? `तुलना किए गए ${comparison.summary.marketsCompared} बाजारों में सबसे अधिक मॉडल भाव ${comparison.summary.highestMarket} (₹${comparison.summary.highestModalPrice}) और सबसे कम ${comparison.summary.lowestMarket} (₹${comparison.summary.lowestModalPrice}) में देखा गया (अंतर: ₹${comparison.summary.priceSpread})। परिवहन और मंडी शुल्क का ध्यान रखें।`
        : 'एक से अधिक बाजारों की तुलना के लिए पर्याप्त रिकॉर्ड उपलब्ध नहीं हैं।',
      importantObservations: [
        ...(demandSupply?.observedData || []),
        `औसत मॉडल भाव: ₹${metrics.averageModalPrice}/क्विंटल (उच्चतम: ₹${metrics.highestRecordedPrice}, न्यूनतम: ₹${metrics.lowestRecordedPrice})।`,
      ],
      potentialRisks: [
        'भविष्य के बाजार भावों की कोई गारंटी नहीं है; मौसम, आवक और सरकारी नीतियों से भाव बदल सकते हैं।',
        'उच्च मंडी भाव का अर्थ हमेशा अधिक शुद्ध लाभ नहीं होता — भाड़ा, नमी कटौती और आढ़त शुल्क कुल आय को प्रभावित करते हैं।',
      ],
      questionsBeforeSelling: [
        'दूसरे बाजार में ले जाने का परिवहन खर्च और समय कितना होगा?',
        'क्या आपकी उपज में नमी और गुणवत्ता मानक मंडी के अनुरूप हैं?',
        'क्या आपके पास सुरक्षित भंडारण की सुविधा है यदि आप तुरंत न बेचें?',
      ],
      dataLimitations: [
        ...(missingWarnings || []),
        ...(demandSupply?.unknownInformation || []),
        isDemo ? 'यह रिपोर्ट डेमो डेटासेट पर आधारित है, लाइव मंडी भाव नहीं।' : `स्रोत: ${source}`,
      ],
      lastUpdatedInfo: `डेटा तिथि: ${metrics.latestDate} | रिपोर्ट समय: ${retrievedAt} | स्रोत: ${source}`,
    };
  }

  return {
    marketSituation: `${demoTag}The latest recorded modal price for ${metrics.commodity} at ${metrics.marketAnalysed} is ₹${metrics.latestModalPrice}/Quintal (as of ${metrics.latestDate}), with a range of ₹${metrics.latestMinPrice}–₹${metrics.latestMaxPrice}.`,
    priceTrendExplanation: `Across ${metrics.observationCount} validated observations, the price trend is ${metrics.trendDirection} with ${metrics.volatilityLevel} volatility (CV ${metrics.volatilityCvPercent}%). Weekly change is ${weeklyStr}.`,
    marketComparison: comparison?.ok
      ? `Across ${comparison.summary.marketsCompared} markets compared, the highest recorded modal price is at ${comparison.summary.highestMarket} (₹${comparison.summary.highestModalPrice}) and the lowest at ${comparison.summary.lowestMarket} (₹${comparison.summary.lowestModalPrice}), a spread of ₹${comparison.summary.priceSpread}/Quintal. Higher modal price does not guarantee higher net profit after transport and handling costs.`
      : 'Single market analysed; select or include additional markets to compare price spreads.',
    importantObservations: [
      ...(demandSupply?.observedData || []),
      `Average modal price in period: ₹${metrics.averageModalPrice}/Quintal (High: ₹${metrics.highestRecordedPrice}, Low: ₹${metrics.lowestRecordedPrice}).`,
    ],
    potentialRisks: [
      'Future market prices cannot be guaranteed and may shift with arrivals, weather, or policy changes.',
      'Higher distant mandi prices may be offset by transport charges, loading/unloading, and quality/moisture deductions.',
    ],
    questionsBeforeSelling: [
      'What is your net realization after subtracting transport, mandi fees, and moisture deductions?',
      'Does your produce meet the FAQ/grade standards of the target market?',
      'Do you have safe, dry storage available if you choose to stagger sales?',
    ],
    dataLimitations: [
      ...(missingWarnings || []),
      ...(demandSupply?.unknownInformation || []),
      isDemo ? 'Generated using labelled Demo Dataset — not live mandi prices.' : `Source: ${source}`,
    ],
    lastUpdatedInfo: `Latest Price Date: ${metrics.latestDate} | Retrieved: ${retrievedAt} | Source: ${source}`,
  };
}

/**
 * 11.5 AI Market Advisory Agent
 */
export async function runMarketAdvisorAgent({
  metrics,
  comparison,
  demandSupply,
  source,
  retrievedAt,
  missingWarnings,
  isDemo,
  language = 'en',
}) {
  const langLabel = language === 'hi' ? 'Hindi (Devanagari)' : 'English';

  const systemInstruction = `You are the Krishi Saarthi AI Market Advisory Agent.
Respond in ${langLabel}.
CRITICAL RULES:
- Use ONLY the provided validated numbers. Never invent or recalculate prices.
- Never guarantee future market prices or profits.
- Never instruct the farmer to sell or hold as a certain outcome; frame decisions as questions and trade-offs.
- Clearly state data limitations and whether the dataset is DEMO DATA.
Return JSON matching the exact schema.`;

  const responseSchema = {
    type: 'object',
    properties: {
      marketSituation: { type: 'string' },
      priceTrendExplanation: { type: 'string' },
      marketComparison: { type: 'string' },
      importantObservations: { type: 'array', items: { type: 'string' } },
      potentialRisks: { type: 'array', items: { type: 'string' } },
      questionsBeforeSelling: { type: 'array', items: { type: 'string' } },
      dataLimitations: { type: 'array', items: { type: 'string' } },
      lastUpdatedInfo: { type: 'string' },
    },
    required: [
      'marketSituation',
      'priceTrendExplanation',
      'marketComparison',
      'importantObservations',
      'potentialRisks',
      'questionsBeforeSelling',
      'dataLimitations',
      'lastUpdatedInfo',
    ],
  };

  const aiRes = await generateGeminiResponse({
    input: JSON.stringify({
      isDemoDataset: isDemo,
      source,
      retrievedAt,
      metrics: {
        ...metrics,
        historicalSeries: undefined,
      },
      comparisonSummary: comparison?.summary || null,
      demandSupply: demandSupply?.ok
        ? {
            observedData: demandSupply.observedData,
            inferredPattern: demandSupply.inferredPattern,
            unknownInformation: demandSupply.unknownInformation,
          }
        : null,
      missingWarnings,
    }),
    systemInstruction,
    responseSchema,
  });

  if (aiRes.ok && aiRes.json) {
    const validated = advisorReportSchema.safeParse(aiRes.json);
    if (validated.success) {
      return {
        ok: true,
        aiIsDemo: false,
        report: validated.data,
      };
    }
  }

  return {
    ok: true,
    aiIsDemo: true,
    report: buildDeterministicAdvisorReport({
      metrics,
      comparison,
      demandSupply,
      source,
      retrievedAt,
      missingWarnings,
      isDemo,
      language,
    }),
  };
}
