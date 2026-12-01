/**
 * 11.3 Market Comparison Agent
 */
export function runMarketComparisonAgent(records, source) {
  if (!Array.isArray(records) || records.length === 0) {
    return {
      ok: false,
      error: 'No market records available for comparison.',
      comparisons: [],
      summary: null,
    };
  }

  // Group by market and take the latest observation per market
  const byMarket = new Map();
  for (const r of records) {
    const existing = byMarket.get(r.market);
    if (!existing || r.date > existing.date) {
      byMarket.set(r.market, { latest: r, count: (existing?.count || 0) + 1 });
    } else {
      byMarket.set(r.market, { ...existing, count: existing.count + 1 });
    }
  }

  const marketEntries = [...byMarket.values()].map(({ latest, count }) => ({
    market: latest.market,
    state: latest.state,
    district: latest.district,
    commodity: latest.commodity,
    modalPrice: latest.modalPrice,
    minPrice: latest.minPrice,
    maxPrice: latest.maxPrice,
    priceDate: latest.date,
    unit: latest.unit,
    observationCount: count,
    incomplete: count < 2 || latest.minPrice === latest.maxPrice,
    source,
  }));

  marketEntries.sort((a, b) => b.modalPrice - a.modalPrice);

  const highest = marketEntries[0];
  const lowest = marketEntries[marketEntries.length - 1];
  const priceSpread = Math.round((highest.modalPrice - lowest.modalPrice) * 100) / 100;

  const enriched = marketEntries.map((entry) => ({
    ...entry,
    differenceFromLowest: Math.round((entry.modalPrice - lowest.modalPrice) * 100) / 100,
    differenceFromHighest: Math.round((entry.modalPrice - highest.modalPrice) * 100) / 100,
  }));

  const incompleteMarkets = enriched.filter((m) => m.incomplete).map((m) => m.market);

  return {
    ok: true,
    error: null,
    comparisons: enriched,
    summary: {
      marketsCompared: enriched.length,
      highestMarket: highest.market,
      highestModalPrice: highest.modalPrice,
      lowestMarket: lowest.market,
      lowestModalPrice: lowest.modalPrice,
      priceSpread,
      incompleteMarkets,
      netReturnNote:
        'A higher mandi modal price does not automatically mean higher farmer profit. Transport cost, loading/unloading, mandi fees, moisture deductions, and quality grading affect net realization.',
    },
  };
}
