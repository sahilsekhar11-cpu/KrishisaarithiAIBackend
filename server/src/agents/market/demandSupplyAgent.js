import { calculatePercentageChange } from './priceAnalysisAgent.js';

/**
 * 11.4 Demand and Supply Insight Agent
 * Explicitly separates observedData, inferredPattern, and unknownInformation.
 */
export function runDemandSupplyAgent(metrics) {
  if (!metrics || !Array.isArray(metrics.historicalSeries) || metrics.historicalSeries.length < 3) {
    return {
      ok: false,
      error: 'Insufficient historical observations (minimum 3 required) for pattern analysis.',
      observedData: [],
      inferredPattern: [],
      unknownInformation: [
        'Actual mandi arrival volume (tonnes)',
        'Buyer/trader demand orders and export demand',
        'Warehouse stock levels',
      ],
    };
  }

  const series = metrics.historicalSeries;
  const stepChanges = [];
  for (let i = 1; i < series.length; i++) {
    const pct = calculatePercentageChange(series[i].modalPrice, series[i - 1].modalPrice);
    if (pct !== null) {
      stepChanges.push({
        fromDate: series[i - 1].date,
        toDate: series[i].date,
        pctChange: pct,
      });
    }
  }

  const increasingPeriods = stepChanges.filter((s) => s.pctChange > 1.0);
  const decreasingPeriods = stepChanges.filter((s) => s.pctChange < -1.0);
  const stablePeriods = stepChanges.filter((s) => Math.abs(s.pctChange) <= 1.0);
  const unusualMovements = stepChanges.filter((s) => Math.abs(s.pctChange) >= 5.0);

  const observedData = [
    `${series.length} price observations analysed for ${metrics.commodity} at ${metrics.marketAnalysed} (${series[0].date} to ${metrics.latestDate}).`,
    `Overall trend direction: ${metrics.trendDirection} with ${metrics.volatilityLevel} price volatility (CV: ${metrics.volatilityCvPercent}%).`,
    `Intervals observed: ${increasingPeriods.length} increasing (>1%), ${decreasingPeriods.length} decreasing (<-1%), ${stablePeriods.length} relatively stable.`,
  ];

  if (unusualMovements.length > 0) {
    observedData.push(
      `Unusual single-interval price move (>=5%) detected on ${unusualMovements
        .map((u) => `${u.toDate} (${u.pctChange > 0 ? '+' : ''}${u.pctChange}%)`)
        .join(', ')}.`
    );
  }

  const inferredPattern = [];
  if (metrics.trendDirection === 'upward') {
    inferredPattern.push(
      'Prices have gradually firmed over the observed window; this pattern is consistent with either steadier buyer interest or slower mandi arrivals, though actual arrivals are not measured here.'
    );
  } else if (metrics.trendDirection === 'downward') {
    inferredPattern.push(
      'Prices have softened over the observed window; this pattern may reflect higher local arrivals or muted buyer off-take, which cannot be confirmed from price records alone.'
    );
  } else {
    inferredPattern.push(
      'Prices have remained range-bound across recent observations, suggesting balanced short-term trading in the observed records.'
    );
  }

  if (series.length < 12) {
    inferredPattern.push(
      'Multi-year seasonal pattern cannot be reliably inferred because fewer than 12 historical points are present.'
    );
  }

  const unknownInformation = [
    'Actual mandi arrival quantities (quintals/tonnes) are not included in this dataset.',
    'Direct buyer demand, mill procurement volume, and storage stock levels are unknown.',
    'Moisture content, grade mix, and private contract trades outside mandi reporting are unknown.',
  ];

  return {
    ok: true,
    error: null,
    patternClassification: metrics.trendDirection,
    unusualMovements,
    observedData,
    inferredPattern,
    unknownInformation,
  };
}
