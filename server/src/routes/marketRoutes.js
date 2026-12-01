import { Router } from 'express';
import { z } from 'zod';
import { listMarkets, listSupportedCommodities, fetchMarketPriceRecords } from '../services/marketDataService.js';
import { runMarketAnalysisOrchestrator } from '../agents/market/marketOrchestrator.js';
import { runMarketComparisonAgent } from '../agents/market/marketComparisonAgent.js';
import { runMarketDataCollector } from '../agents/market/marketDataCollector.js';
import { savedReportsStore } from '../data/demoStore.js';

const router = Router();

router.get('/commodities', (_req, res) => {
  res.json({
    ok: true,
    commodities: listSupportedCommodities(),
  });
});

router.get('/markets', (req, res) => {
  const commodity = req.query.commodity ? String(req.query.commodity) : undefined;
  const state = req.query.state ? String(req.query.state) : undefined;
  res.json({
    ok: true,
    markets: listMarkets({ commodity, state }),
  });
});

router.get('/prices', async (req, res) => {
  const commodity = String(req.query.commodity || '').trim();
  if (!commodity) {
    return res.status(400).json({ ok: false, error: 'Query parameter "commodity" is required.' });
  }
  const days = Math.min(Math.max(Number(req.query.days) || 30, 1), 180);
  const result = await fetchMarketPriceRecords({
    commodity,
    state: req.query.state ? String(req.query.state) : undefined,
    district: req.query.district ? String(req.query.district) : undefined,
    market: req.query.market ? String(req.query.market) : undefined,
    days,
  });
  return res.status(result.ok ? 200 : 404).json(result);
});

router.post('/analyse', async (req, res) => {
  const result = await runMarketAnalysisOrchestrator(req.body);
  return res.status(result.ok ? 200 : result.status || 400).json(result);
});

const compareSchema = z.object({
  commodity: z.string().trim().min(2).max(60),
  markets: z.array(z.string().trim().min(2)).optional(),
  days: z.coerce.number().int().min(1).max(180).optional().default(30),
});

router.post('/compare', async (req, res) => {
  const parsed = compareSchema.safeParse(req.body || {});
  if (!parsed.success) {
    return res.status(400).json({ ok: false, error: 'Invalid compare request.', details: parsed.error.flatten() });
  }
  const { commodity, markets, days } = parsed.data;
  const collected = await runMarketDataCollector({ commodity, days });
  if (!collected.ok) {
    return res.status(404).json(collected);
  }
  const filteredRecords =
    markets && markets.length > 0
      ? collected.records.filter((r) => markets.some((m) => m.toLowerCase() === r.market.toLowerCase()))
      : collected.records;

  const comparison = runMarketComparisonAgent(filteredRecords, collected.source);
  return res.status(comparison.ok ? 200 : 404).json({
    ok: comparison.ok,
    isDemo: collected.isDemo,
    source: collected.source,
    retrievedAt: collected.retrievedAt,
    ...comparison,
  });
});

router.get('/reports', (_req, res) => {
  res.json({ ok: true, reports: savedReportsStore });
});

router.post('/reports', (req, res) => {
  const { commodity, market, report, metrics, source, isDemo } = req.body || {};
  if (!commodity || !report) {
    return res.status(400).json({ ok: false, error: 'Commodity and report payload are required to save.' });
  }
  const entry = {
    id: `rep-${Date.now()}`,
    commodity,
    market: market || 'All Markets',
    report,
    metrics,
    source,
    isDemo: Boolean(isDemo),
    savedAt: new Date().toISOString(),
  };
  savedReportsStore.unshift(entry);
  return res.status(201).json({ ok: true, savedReport: entry });
});

export default router;
