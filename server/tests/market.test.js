import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../src/index.js';
import { calculatePercentageChange, runPriceAnalysisAgent } from '../src/agents/market/priceAnalysisAgent.js';
import { validateAndNormalizeRecord, runMarketDataCollector } from '../src/agents/market/marketDataCollector.js';
import { runMarketComparisonAgent } from '../src/agents/market/marketComparisonAgent.js';
import { runDemandSupplyAgent } from '../src/agents/market/demandSupplyAgent.js';
import { runMarketAnalysisOrchestrator } from '../src/agents/market/marketOrchestrator.js';

test('Percentage change calculation handles valid values and zero/missing previous price', () => {
  assert.equal(calculatePercentageChange(2600, 2500), 4);
  assert.equal(calculatePercentageChange(2400, 2500), -4);
  assert.equal(calculatePercentageChange(2500, 0), null);
  assert.equal(calculatePercentageChange(2500, -10), null);
  assert.equal(calculatePercentageChange(2500, null), null);
});

test('Market Data Collector validates units, dates, and rejects invalid records', () => {
  const valid = validateAndNormalizeRecord({
    commodity: 'wheat',
    state: 'Madhya Pradesh',
    district: 'Sehore',
    market: 'Sehore Mandi',
    date: '2026-11-30',
    minPrice: 2450,
    maxPrice: 2700,
    modalPrice: 2600,
    unit: 'INR/Quintal',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.normalized.commodity, 'Wheat');

  const badUnit = validateAndNormalizeRecord({
    commodity: 'Wheat',
    market: 'Sehore Mandi',
    date: '2026-11-30',
    modalPrice: 2600,
    unit: 'USD/Ton',
  });
  assert.equal(badUnit.valid, false);
  assert.ok(badUnit.errors.some((e) => e.startsWith('unsupported_unit')));

  const badRange = validateAndNormalizeRecord({
    commodity: 'Wheat',
    market: 'Sehore Mandi',
    date: '2026-11-30',
    minPrice: 3000,
    maxPrice: 2500,
    modalPrice: 2600,
    unit: 'INR/Quintal',
  });
  assert.equal(badRange.valid, false);
  assert.ok(badRange.errors.includes('min_exceeds_max'));
});

test('Market Data Collector handles valid vs invalid commodity & missing market', async () => {
  const validRes = await runMarketDataCollector({ commodity: 'Wheat', market: 'Sehore Mandi' });
  assert.equal(validRes.ok, true);
  assert.equal(validRes.isDemo, true);
  assert.ok(validRes.source.includes('Demo'));
  assert.ok(validRes.records.length >= 3);

  const invalidCommodity = await runMarketDataCollector({ commodity: 'UnicornFruit' });
  assert.equal(invalidCommodity.ok, false);

  const missingMarket = await runMarketDataCollector({ commodity: 'Wheat', market: 'NonExistentMandi' });
  assert.equal(missingMarket.ok, false);
});

test('Price Analysis & Demand/Supply handle missing historical data gracefully', () => {
  const singleRecord = [
    {
      commodity: 'Wheat',
      state: 'MP',
      district: 'Sehore',
      market: 'Sehore Mandi',
      date: '2026-11-30',
      minPrice: 2450,
      maxPrice: 2700,
      modalPrice: 2600,
      unit: 'INR/Quintal',
    },
  ];
  const priceRes = runPriceAnalysisAgent(singleRecord);
  assert.equal(priceRes.ok, true);
  assert.equal(priceRes.metrics.dailyChangePct, null);
  assert.equal(priceRes.metrics.trendDirection, 'insufficient_data');

  const dsRes = runDemandSupplyAgent(priceRes.metrics);
  assert.equal(dsRes.ok, false);
  assert.ok(dsRes.unknownInformation.length > 0);
});

test('Market Comparison Agent flags incomplete markets and includes net-return caution', () => {
  const records = [
    {
      commodity: 'Wheat',
      state: 'MP',
      district: 'Sehore',
      market: 'Sehore Mandi',
      date: '2026-11-30',
      minPrice: 2450,
      maxPrice: 2700,
      modalPrice: 2600,
      unit: 'INR/Quintal',
    },
    {
      commodity: 'Wheat',
      state: 'MP',
      district: 'Indore',
      market: 'Indore Mandi',
      date: '2026-11-30',
      minPrice: 2500,
      maxPrice: 2500,
      modalPrice: 2500,
      unit: 'INR/Quintal',
    },
  ];
  const comp = runMarketComparisonAgent(records, 'Demo Source');
  assert.equal(comp.ok, true);
  assert.equal(comp.summary.highestMarket, 'Sehore Mandi');
  assert.equal(comp.summary.priceSpread, 100);
  assert.ok(comp.summary.incompleteMarkets.includes('Indore Mandi'));
  assert.ok(comp.summary.netReturnNote.includes('Transport'));
});

test('Market Orchestrator runs full pipeline in English and Hindi with Demo attribution', async () => {
  const enRes = await runMarketAnalysisOrchestrator({
    commodity: 'Wheat',
    market: 'Sehore Mandi',
    compareMarkets: true,
    language: 'en',
  });
  assert.equal(enRes.ok, true);
  assert.equal(enRes.isDemo, true);
  assert.ok(enRes.report.marketSituation.includes('[DEMO DATA]'));
  assert.equal(enRes.trace.length, 7);
  assert.equal(enRes.trace.every((t) => t.status === 'completed'), true);

  const hiRes = await runMarketAnalysisOrchestrator({
    commodity: 'Soybean',
    compareMarkets: true,
    language: 'hi',
  });
  assert.equal(hiRes.ok, true);
  assert.ok(hiRes.report.marketSituation.includes('डेमो डेटा'));
});

test('Express API endpoints respond accurately for health, market analyse, and saved reports', async () => {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const health = await fetch(`${baseUrl}/api/health`).then((r) => r.json());
    assert.equal(health.ok, true);

    const commodities = await fetch(`${baseUrl}/api/market/commodities`).then((r) => r.json());
    assert.equal(commodities.ok, true);
    assert.ok(commodities.commodities.includes('Wheat'));

    const analyseRes = await fetch(`${baseUrl}/api/market/analyse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commodity: 'Onion', language: 'en' }),
    });
    assert.equal(analyseRes.status, 200);
    const analyseJson = await analyseRes.json();
    assert.equal(analyseJson.ok, true);

    const saveRes = await fetch(`${baseUrl}/api/market/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        commodity: 'Onion',
        market: 'Lasalgaon APMC',
        report: analyseJson.report,
        metrics: analyseJson.metrics,
        source: analyseJson.source,
        isDemo: analyseJson.isDemo,
      }),
    });
    assert.equal(saveRes.status, 201);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
