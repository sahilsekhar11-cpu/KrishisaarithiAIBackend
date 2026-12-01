import { Router } from 'express';
import multer from 'multer';
import { runAiSaarthiAgent } from '../agents/aiSaarthiAgent.js';
import { runCropDoctorAgent } from '../agents/cropDoctorAgent.js';
import { runCropRecommendationAgent } from '../agents/cropRecommendationAgent.js';
import { runWeatherInsightAgent } from '../agents/weatherAgent.js';
import { runSchemeAssistantAgent } from '../agents/schemeAgent.js';
import { GOVERNMENT_SCHEMES, savedRecommendationsStore } from '../data/demoStore.js';

const router = Router();

const ALLOWED_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES.has(file.mimetype)) {
      return cb(new Error('Only JPG, PNG, and WEBP images are allowed.'));
    }
    cb(null, true);
  },
});

router.post('/saarthi/chat', async (req, res) => {
  const result = await runAiSaarthiAgent(req.body);
  return res.status(result.ok ? 200 : result.status || 400).json(result);
});

router.post('/crop-doctor/analyse', (req, res) => {
  upload.single('image')(req, res, async (err) => {
    if (err) {
      return res.status(400).json({ ok: false, error: err.message || 'Image upload failed.' });
    }
    const result = await runCropDoctorAgent({ file: req.file, body: req.body });
    return res.status(result.ok ? 200 : result.status || 400).json(result);
  });
});

router.post('/crop-recommendation/suggest', async (req, res) => {
  const result = await runCropRecommendationAgent(req.body);
  return res.status(result.ok ? 200 : result.status || 400).json(result);
});

router.get('/crop-recommendation/saved', (_req, res) => {
  res.json({ ok: true, items: savedRecommendationsStore });
});

router.post('/crop-recommendation/saved', (req, res) => {
  const { input, recommendation, isDemo } = req.body || {};
  if (!input || !recommendation) {
    return res.status(400).json({ ok: false, error: 'Missing recommendation payload.' });
  }
  const item = {
    id: `rec-${Date.now()}`,
    input,
    recommendation,
    isDemo: Boolean(isDemo),
    savedAt: new Date().toISOString(),
  };
  savedRecommendationsStore.unshift(item);
  return res.status(201).json({ ok: true, saved: item });
});

router.get('/weather/insights', async (req, res) => {
  const result = await runWeatherInsightAgent({
    district: req.query.district ? String(req.query.district) : undefined,
    state: req.query.state ? String(req.query.state) : undefined,
    crop: req.query.crop ? String(req.query.crop) : undefined,
    language: req.query.language === 'hi' ? 'hi' : 'en',
  });
  return res.status(result.ok ? 200 : result.status || 400).json(result);
});

router.get('/schemes', (req, res) => {
  const category = req.query.category ? String(req.query.category) : '';
  const search = req.query.q ? String(req.query.q).toLowerCase() : '';
  const filtered = GOVERNMENT_SCHEMES.filter((s) => {
    if (category && category !== 'All' && s.category !== category) return false;
    if (
      search &&
      !s.name.toLowerCase().includes(search) &&
      !s.benefitSummary.toLowerCase().includes(search)
    ) {
      return false;
    }
    return true;
  });
  res.json({ ok: true, schemes: filtered });
});

router.post('/schemes/ask', async (req, res) => {
  const result = await runSchemeAssistantAgent(req.body);
  return res.status(result.ok ? 200 : result.status || 400).json(result);
});

export default router;
