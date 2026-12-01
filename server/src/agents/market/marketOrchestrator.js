import { z } from 'zod';
import { runMarketDataCollector } from './marketDataCollector.js';
import { runPriceAnalysisAgent } from './priceAnalysisAgent.js';
import { runMarketComparisonAgent } from './marketComparisonAgent.js';
import { runDemandSupplyAgent } from './demandSupplyAgent.js';
import { runMarketAdvisorAgent } from './marketAdvisorAgent.js';
import { logAgentExecution } from '../../data/demoStore.js';

const analyseRequestSchema = z.object({
  commodity: z.string().trim().min(2, 'Commodity is required').max(60),
  state: z.string().trim().max(80).optional().default(''),
  district: z.string().trim().max(80).optional().default(''),
  market: z.string().trim().max(100).optional().default(''),
  days: z.coerce.number().int().min(1).max(180).optional().default(30),
  compareMarkets: z.boolean().optional().default(true),
  language: z.enum(['en', 'hi']).optional().default('en'),
});

/**
 * 11.6 Market Agent Orchestrator
 * Executes specialist market agents in controlled sequence with real execution trace.
 */
export async function runMarketAnalysisOrchestrator(rawRequest) {
  const workflowStart = Date.now();
  const trace = [
    { step: 1, key: 'validate_request', label: 'Validate farmer request', status: 'running', durationMs: 0 },
    { step: 2, key: 'collect_data', label: 'Collecting market records', status: 'pending', durationMs: 0 },
    { step: 3, key: 'validate_records', label: 'Validating available information', status: 'pending', durationMs: 0 },
    { step: 4, key: 'price_analysis', label: 'Calculating price trends', status: 'pending', durationMs: 0 },
    { step: 5, key: 'market_comparison', label: 'Comparing markets', status: 'pending', durationMs: 0 },
    { step: 6, key: 'demand_supply', label: 'Analysing historical patterns', status: 'pending', durationMs: 0 },
    { step: 7, key: 'ai_advisory', label: 'Preparing AI report', status: 'pending', durationMs: 0 },
  ];

  // STEP 1: Validate request
  const step1Start = Date.now();
  const parsed = analyseRequestSchema.safeParse(rawRequest || {});
  if (!parsed.success) {
    trace[0].status = 'failed';
    trace[0].durationMs = Date.now() - step1Start;
    trace[0].error = 'Invalid market analysis parameters.';
    return {
      ok: false,
      status: 400,
      error: 'Invalid market analysis request.',
      details: parsed.error.flatten(),
      trace,
    };
  }
  trace[0].status = 'completed';
  trace[0].durationMs = Date.now() - step1Start;

  const req = parsed.data;

  // STEP 2 & 3: Collect & validate market records
  const step2Start = Date.now();
  trace[1].status = 'running';
  // If user wants comparison across markets, fetch commodity records across markets as well
  const collectorResult = await runMarketDataCollector({
    commodity: req.commodity,
    state: req.state || undefined,
    district: req.district || undefined,
    market: req.compareMarkets ? undefined : req.market || undefined,
    days: req.days,
  });
  trace[1].durationMs = Date.now() - step2Start;

  if (!collectorResult.ok) {
    trace[1].status = 'failed';
    trace[1].error = collectorResult.error;
    trace[2].status = 'failed';
    for (let i = 3; i < trace.length; i++) trace[i].status = 'skipped';
    logAgentExecution({
      agentName: 'MarketOrchestrator',
      status: 'failed',
      durationMs: Date.now() - workflowStart,
      summary: `Market collection failed for ${req.commodity}: ${collectorResult.error}`,
      isDemo: collectorResult.isDemo,
    });
    return {
      ok: false,
      status: 404,
      error: collectorResult.error,
      isDemo: collectorResult.isDemo,
      source: collectorResult.source,
      retrievedAt: collectorResult.retrievedAt,
      trace,
    };
  }

  trace[1].status = 'completed';
  trace[2].status = 'completed';
  trace[2].durationMs = 1;
  trace[2].detail = `${collectorResult.records.length} valid record(s), ${collectorResult.rejectedCount} rejected.`;

  // STEP 4: Price Analysis Agent
  const step4Start = Date.now();
  trace[3].status = 'running';
  const priceAnalysis = runPriceAnalysisAgent(collectorResult.records, req.market || null);
  trace[3].durationMs = Date.now() - step4Start;

  if (!priceAnalysis.ok) {
    trace[3].status = 'failed';
    trace[3].error = priceAnalysis.error;
    for (let i = 4; i < trace.length; i++) trace[i].status = 'skipped';
    return {
      ok: false,
      status: 422,
      error: priceAnalysis.error,
      trace,
    };
  }
  trace[3].status = 'completed';

  // STEP 5: Market Comparison Agent
  const step5Start = Date.now();
  let comparison = null;
  const uniqueMarkets = new Set(collectorResult.records.map((r) => r.market));
  if (req.compareMarkets || uniqueMarkets.size > 1) {
    trace[4].status = 'running';
    comparison = runMarketComparisonAgent(collectorResult.records, collectorResult.source);
    trace[4].durationMs = Date.now() - step5Start;
    trace[4].status = comparison.ok ? 'completed' : 'failed';
    if (!comparison.ok) trace[4].error = comparison.error;
  } else {
    trace[4].status = 'skipped';
    trace[4].detail = 'Single market selected.';
  }

  // STEP 6: Demand & Supply Insight Agent
  const step6Start = Date.now();
  trace[5].status = 'running';
  const demandSupply = runDemandSupplyAgent(priceAnalysis.metrics);
  trace[5].durationMs = Date.now() - step6Start;
  if (demandSupply.ok) {
    trace[5].status = 'completed';
  } else {
    trace[5].status = 'skipped';
    trace[5].detail = demandSupply.error;
  }

  // STEP 7: AI Market Advisory Agent
  const step7Start = Date.now();
  trace[6].status = 'running';
  const advisory = await runMarketAdvisorAgent({
    metrics: priceAnalysis.metrics,
    comparison,
    demandSupply,
    source: collectorResult.source,
    retrievedAt: collectorResult.retrievedAt,
    missingWarnings: collectorResult.missingWarnings,
    isDemo: collectorResult.isDemo,
    language: req.language,
  });
  trace[6].durationMs = Date.now() - step7Start;
  trace[6].status = advisory.ok ? 'completed' : 'failed';

  const totalDurationMs = Date.now() - workflowStart;
  logAgentExecution({
    agentName: 'MarketOrchestrator',
    status: 'completed',
    durationMs: totalDurationMs,
    summary: `Analysed ${req.commodity} (${priceAnalysis.metrics.marketAnalysed}) in ${req.language}`,
    isDemo: collectorResult.isDemo,
  });

  return {
    ok: true,
    isDemo: collectorResult.isDemo,
    aiIsDemo: advisory.aiIsDemo,
    source: collectorResult.source,
    providerNotice: collectorResult.providerNotice || null,
    retrievedAt: collectorResult.retrievedAt,
    missingWarnings: collectorResult.missingWarnings,
    metrics: priceAnalysis.metrics,
    comparison,
    demandSupply,
    report: advisory.report,
    trace,
    durationMs: totalDurationMs,
  };
}
