import { z } from 'zod';
import { generateGeminiResponse } from '../services/geminiService.js';
import { uploadCropImageAndSaveAnalysis } from '../services/supabaseService.js';
import { logAgentExecution } from '../data/demoStore.js';

const cropDoctorSchema = z.object({
  crop: z.string().trim().min(2).max(80),
  description: z.string().trim().max(1000).optional().default(''),
  language: z.enum(['en', 'hi']).default('en'),
});

function buildDemoCropDoctorResult({ crop, description, language }) {
  if (language === 'hi') {
    return {
      possibleIssue: `${crop} में संभावित पत्ती धब्बा या पोषक तत्व तनाव (डेमो विश्लेषण — प्रयोगशाला पुष्टि आवश्यक)`,
      visibleObservations: [
        'यह एक डेमो विश्लेषण है क्योंकि लाइव Gemini Vision API कुंजी कॉन्फ़िगर नहीं है।',
        description ? `किसान द्वारा बताया गया विवरण: "${description}"` : 'फसल की पत्तियों के रंग व धब्बों की प्रारंभिक जांच की गई।',
      ],
      confidence: 'कम / डेमो मोड (केवल उदाहरण)',
      possibleContributingFactors: [
        'अधिक नमी या सुबह की ओस का लंबे समय तक पत्तियों पर रहना',
        'नाइट्रोजन या सूक्ष्म पोषक तत्वों (जैसे जिंक/आयरन) का असंतुलन',
        'हवा या सिंचाई के माध्यम से फफूंद का फैलाव',
      ],
      recommendedNextSteps: [
        'प्रभावित पत्तियों को नजदीक से जांचें (ऊपरी और निचली दोनों सतह)।',
        'खेत में जलभराव न होने दें और संतुलित सिंचाई बनाए रखें।',
        'किसी भी रासायनिक छिड़काव से पहले नजदीकी KVK विशेषज्ञ को नमूना दिखाएं।',
      ],
      prevention: [
        'प्रमाणित और रोग-रोधी बीज का उपयोग करें।',
        'फसल चक्र अपनाएं और खेत के अवशेष साफ रखें।',
      ],
      expertConsultationGuidance: 'यह केवल प्रारंभिक डेमो संकेत है, पक्का निदान नहीं। सटीक उपचार के लिए KVK या कृषि अधिकारी से संपर्क करें।',
    };
  }

  return {
    possibleIssue: `Possible foliar stress or leaf spot pattern in ${crop} (Demo Result — not a confirmed diagnosis)`,
    visibleObservations: [
      'Running in Demo Mode because Gemini API key is not configured.',
      description
        ? `Farmer-reported observation: "${description}"`
        : 'Initial visual review placeholder based on uploaded image metadata.',
    ],
    confidence: 'Low / Demo Mode Placeholder (visual confirmation required)',
    possibleContributingFactors: [
      'Prolonged leaf wetness or high canopy humidity',
      'Possible nutrient imbalance (e.g., nitrogen or micronutrient stress)',
      'Early fungal or pest pressure common during humid weather',
    ],
    recommendedNextSteps: [
      'Inspect both upper and lower leaf surfaces across multiple plants in the field.',
      'Check soil moisture and avoid over-irrigation if drainage is slow.',
      'Take a fresh sample or clear photo to your nearest Krishi Vigyan Kendra (KVK) before spraying.',
    ],
    prevention: [
      'Use certified disease-tolerant seed varieties in the next cycle.',
      'Maintain recommended plant spacing for airflow and follow crop rotation.',
    ],
    expertConsultationGuidance:
      'Visual AI screening cannot replace lab or agronomist diagnosis. Consult a local KVK plant pathologist before applying chemical treatments.',
  };
}

export async function runCropDoctorAgent({ file, body }) {
  const started = Date.now();
  const parsed = cropDoctorSchema.safeParse(body || {});
  if (!parsed.success) {
    return {
      ok: false,
      status: 400,
      error: 'Please select a crop name before analysing.',
      details: parsed.error.flatten(),
    };
  }

  if (!file) {
    return {
      ok: false,
      status: 400,
      error: 'Please upload a crop image (JPG, PNG, or WEBP).',
    };
  }

  const { crop, description, language } = parsed.data;
  const base64Image = file.buffer.toString('base64');
  const mimeType = file.mimetype;

  const langLabel = language === 'hi' ? 'Hindi (Devanagari)' : 'English';
  const systemInstruction = `You are a cautious agricultural plant-health screening assistant.
Respond in ${langLabel}.
CRITICAL RULES:
- Never present a visual assessment as a confirmed diagnosis.
- Use cautious words like "possible", "appears consistent with", "may indicate".
- Never prescribe exact chemical pesticide dosages.
- If the image is unclear or not a plant, state that clearly in visibleObservations and confidence.
Return JSON matching the schema.`;

  const responseSchema = {
    type: 'object',
    properties: {
      possibleIssue: { type: 'string' },
      visibleObservations: { type: 'array', items: { type: 'string' } },
      confidence: { type: 'string' },
      possibleContributingFactors: { type: 'array', items: { type: 'string' } },
      recommendedNextSteps: { type: 'array', items: { type: 'string' } },
      prevention: { type: 'array', items: { type: 'string' } },
      expertConsultationGuidance: { type: 'string' },
    },
    required: [
      'possibleIssue',
      'visibleObservations',
      'confidence',
      'possibleContributingFactors',
      'recommendedNextSteps',
      'prevention',
      'expertConsultationGuidance',
    ],
  };

  const aiRes = await generateGeminiResponse({
    input: [
      {
        type: 'text',
        text: `Crop: ${crop}. Farmer description: ${description || 'None provided'}. Please provide a cautious visual screening.`,
      },
      {
        type: 'image',
        data: base64Image,
        mime_type: mimeType,
      },
    ],
    systemInstruction,
    responseSchema,
  });

  const durationMs = Date.now() - started;

  if (aiRes.ok && aiRes.json) {
    const storage = await uploadCropImageAndSaveAnalysis({
      file,
      crop,
      description,
      result: aiRes.json,
      isDemo: false,
    });
    logAgentExecution({
      agentName: 'CropHealthAnalysisAgent',
      status: 'completed',
      durationMs,
      summary: `Analysed ${crop} image (${file.originalname}) via Gemini Vision`,
      isDemo: false,
    });
    return {
      ok: true,
      isDemo: false,
      source: `Gemini Vision (${aiRes.model})`,
      crop,
      imageInfo: {
        originalName: file.originalname,
        mimeType: file.mimetype,
        sizeBytes: file.size,
      },
      storage,
      result: aiRes.json,
      durationMs,
    };
  }

  const demoResult = buildDemoCropDoctorResult({ crop, description, language });
  const storage = await uploadCropImageAndSaveAnalysis({
    file,
    crop,
    description,
    result: demoResult,
    isDemo: true,
  });
  logAgentExecution({
    agentName: 'CropHealthAnalysisAgent',
    status: 'completed',
    durationMs,
    summary: `Analysed ${crop} image in Demo Mode`,
    isDemo: true,
  });

  return {
    ok: true,
    isDemo: true,
    source: 'Krishi Saarthi Demo Crop Doctor (Gemini API key not configured or unavailable)',
    crop,
    imageInfo: {
      originalName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
    },
    storage,
    result: demoResult,
    notice: aiRes.error,
    durationMs,
  };
}
