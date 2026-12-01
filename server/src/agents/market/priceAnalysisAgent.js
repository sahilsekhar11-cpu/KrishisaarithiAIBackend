/**
 * Calculate percentage change: ((Current - Previous) / Previous) * 100
 * Returns null if previous is missing, non-finite, or <= 0 (prevents division by zero).
 */
export function calculatePercentageChange(currentPrice, previousPrice) {
  const curr = Number(currentPrice);
  const prev = Number(previousPrice);
  if (!Number.isFinite(curr) || !Number.isFinite(prev) || prev <= 0) {
    return null;
  }
  return Math.round(((curr - prev) / prev) * 10000) / 100;
}

function findClosestRecordByDaysAgo(sortedRecords, latestDateStr, targetDaysAgo) {
  if (sortedRecords.length < 2) return null;
  const latestMs = new Date(latestDateStr).getTime();
  const targetMs = latestMs - targetDaysAgo * 24 * 60 * 60 * 1000;

  let best = null;
  let bestDiff = Infinity;

  for (let i = 0; i < sortedRecords.length - 1; i++) {
    const rec = sortedRecords[i];
    const recMs = new Date(rec.date).getTime();
    const diff = Math.abs(recMs - targetMs);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = rec;
    }
  }
  return best;
}

/**
 * 11.2 Price Analysis Agent (Deterministic JS calculations only)
 */
export function runPriceAnalysisAgent(records, targetMarket = null) {
  if (!Array.isArray(records) || records.length === 0) {
    return {
      ok: false,
      error: 'No market records available for price analysis.',
      metrics: null,
    };
  }

  let series = records;
  if (targetMarket) {
    const filtered = records.filter((r) => r.market.toLowerCase() === targetMarket.toLowerCase());
    if (filtered.length > 0) {
      series = filtered;
    }
  } else {
    // Default to the primary market with the most observations
    const counts = new Map();
    for (const r of records) {
      counts.set(r.market, (counts.get(r.market) || 0) + 1);
    }
    const primaryMarket = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (primaryMarket) {
      series = records.filter((r) => r.market === primaryMarket);
    }
  }

  const sorted = [...series].sort((a, b) => a.date.localeCompare(b.date));
  const n = sorted.length;
  const latest = sorted[n - 1];
  const previous = n >= 2 ? sorted[n - 2] : null;

  const modalPrices = sorted.map((r) => r.modalPrice);
  const minPrices = sorted.map((r) => r.minPrice);
  const maxPrices = sorted.map((r) => r.maxPrice);

  const avgModal = modalPrices.reduce((sum, p) => sum + p, 0) / n;
  const highestRecorded = Math.max(...maxPrices);
  const lowestRecorded = Math.min(...minPrices);

  // Standard deviation & coefficient of variation for volatility
  const variance = modalPrices.reduce((sum, p) => sum + (p - avgModal) ** 2, 0) / n;
  const stdDev = Math.sqrt(variance);
  const coeffOfVariation = avgModal > 0 ? Math.round((stdDev / avgModal) * 10000) / 100 : 0;

  const dailyChangePct = previous ? calculatePercentageChange(latest.modalPrice, previous.modalPrice) : null;
  const weeklyRef = findClosestRecordByDaysAgo(sorted, latest.date, 7);
  const monthlyRef = findClosestRecordByDaysAgo(sorted, latest.date, 30);

  const weeklyChangePct = weeklyRef ? calculatePercentageChange(latest.modalPrice, weeklyRef.modalPrice) : null;
  const monthlyChangePct = monthlyRef ? calculatePercentageChange(latest.modalPrice, monthlyRef.modalPrice) : null;

  let trendDirection = 'insufficient_data';
  if (n >= 2) {
    const overallPct = calculatePercentageChange(latest.modalPrice, sorted[0].modalPrice);
    if (overallPct === null) trendDirection = 'insufficient_data';
    else if (overallPct > 1.5) trendDirection = 'upward';
    else if (overallPct < -1.5) trendDirection = 'downward';
    else trendDirection = 'stable';
  }

  let volatilityLevel = 'insufficient_data';
  if (n >= 3) {
    if (coeffOfVariation < 2) volatilityLevel = 'low';
    else if (coeffOfVariation <= 5) volatilityLevel = 'moderate';
    else volatilityLevel = 'high';
  }

  return {
    ok: true,
    error: null,
    metrics: {
      marketAnalysed: latest.market,
      commodity: latest.commodity,
      unit: latest.unit,
      latestDate: latest.date,
      latestModalPrice: latest.modalPrice,
      latestMinPrice: latest.minPrice,
      latestMaxPrice: latest.maxPrice,
      averageModalPrice: Math.round(avgModal * 100) / 100,
      highestRecordedPrice: highestRecorded,
      lowestRecordedPrice: lowestRecorded,
      dailyChangePct,
      weeklyChangePct,
      monthlyChangePct,
      trendDirection,
      volatilityLevel,
      volatilityCvPercent: coeffOfVariation,
      observationCount: n,
      historicalSeries: sorted,
    },
  };
}
