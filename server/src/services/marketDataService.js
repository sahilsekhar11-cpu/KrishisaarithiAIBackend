import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DISK_CACHE_PATH = path.resolve(__dirname, '../../.cache/agmarknet_live_cache.json');

/**
 * Curated, realistic agricultural commodity demo dataset (unit: INR per Quintal).
 * Used ONLY when DATA_GOV_IN_API_KEY is not configured or live provider is unreachable.
 * Every record preserves explicit source attribution and isDemo: true.
 */
const DEMO_MARKET_RECORDS = {
  Wheat: {
    unit: 'INR/Quintal',
    markets: [
      {
        state: 'Madhya Pradesh',
        district: 'Sehore',
        market: 'Sehore Mandi',
        history: [
          { date: '2026-10-15', minPrice: 2320, maxPrice: 2510, modalPrice: 2425 },
          { date: '2026-10-25', minPrice: 2350, maxPrice: 2540, modalPrice: 2450 },
          { date: '2026-11-01', minPrice: 2360, maxPrice: 2560, modalPrice: 2470 },
          { date: '2026-11-08', minPrice: 2390, maxPrice: 2590, modalPrice: 2500 },
          { date: '2026-11-15', minPrice: 2410, maxPrice: 2620, modalPrice: 2530 },
          { date: '2026-11-22', minPrice: 2430, maxPrice: 2650, modalPrice: 2555 },
          { date: '2026-11-24', minPrice: 2440, maxPrice: 2660, modalPrice: 2560 },
          { date: '2026-11-28', minPrice: 2460, maxPrice: 2690, modalPrice: 2585 },
          { date: '2026-11-30', minPrice: 2475, maxPrice: 2710, modalPrice: 2600 },
        ],
      },
      {
        state: 'Madhya Pradesh',
        district: 'Indore',
        market: 'Indore Mandi',
        history: [
          { date: '2026-11-01', minPrice: 2340, maxPrice: 2580, modalPrice: 2460 },
          { date: '2026-11-15', minPrice: 2380, maxPrice: 2610, modalPrice: 2505 },
          { date: '2026-11-24', minPrice: 2400, maxPrice: 2640, modalPrice: 2530 },
          { date: '2026-11-30', minPrice: 2430, maxPrice: 2670, modalPrice: 2555 },
        ],
      },
      {
        state: 'Punjab',
        district: 'Ludhiana',
        market: 'Ludhiana Grain Market',
        history: [
          { date: '2026-11-01', minPrice: 2290, maxPrice: 2480, modalPrice: 2395 },
          { date: '2026-11-15', minPrice: 2320, maxPrice: 2510, modalPrice: 2425 },
          { date: '2026-11-24', minPrice: 2350, maxPrice: 2530, modalPrice: 2445 },
          { date: '2026-11-30', minPrice: 2370, maxPrice: 2560, modalPrice: 2470 },
        ],
      },
    ],
  },
  Soybean: {
    unit: 'INR/Quintal',
    markets: [
      {
        state: 'Madhya Pradesh',
        district: 'Sehore',
        market: 'Sehore Mandi',
        history: [
          { date: '2026-10-15', minPrice: 4180, maxPrice: 4520, modalPrice: 4380 },
          { date: '2026-10-28', minPrice: 4120, maxPrice: 4480, modalPrice: 4320 },
          { date: '2026-11-05', minPrice: 4150, maxPrice: 4510, modalPrice: 4350 },
          { date: '2026-11-15', minPrice: 4220, maxPrice: 4580, modalPrice: 4420 },
          { date: '2026-11-23', minPrice: 4260, maxPrice: 4630, modalPrice: 4460 },
          { date: '2026-11-30', minPrice: 4290, maxPrice: 4680, modalPrice: 4510 },
        ],
      },
      {
        state: 'Madhya Pradesh',
        district: 'Ujjain',
        market: 'Ujjain Mandi',
        history: [
          { date: '2026-11-01', minPrice: 4160, maxPrice: 4500, modalPrice: 4340 },
          { date: '2026-11-15', minPrice: 4200, maxPrice: 4560, modalPrice: 4400 },
          { date: '2026-11-23', minPrice: 4230, maxPrice: 4600, modalPrice: 4440 },
          { date: '2026-11-30', minPrice: 4250, maxPrice: 4620, modalPrice: 4475 },
        ],
      },
      {
        state: 'Maharashtra',
        district: 'Latur',
        market: 'Latur APMC',
        history: [
          { date: '2026-11-01', minPrice: 4210, maxPrice: 4590, modalPrice: 4420 },
          { date: '2026-11-15', minPrice: 4250, maxPrice: 4640, modalPrice: 4480 },
          { date: '2026-11-30', minPrice: 4310, maxPrice: 4720, modalPrice: 4545 },
        ],
      },
    ],
  },
  Onion: {
    unit: 'INR/Quintal',
    markets: [
      {
        state: 'Maharashtra',
        district: 'Nashik',
        market: 'Lasalgaon APMC',
        history: [
          { date: '2026-10-15', minPrice: 1850, maxPrice: 2800, modalPrice: 2400 },
          { date: '2026-10-28', minPrice: 1950, maxPrice: 2950, modalPrice: 2550 },
          { date: '2026-11-05', minPrice: 2100, maxPrice: 3150, modalPrice: 2720 },
          { date: '2026-11-15', minPrice: 2050, maxPrice: 3050, modalPrice: 2620 },
          { date: '2026-11-23', minPrice: 1900, maxPrice: 2850, modalPrice: 2480 },
          { date: '2026-11-30', minPrice: 1820, maxPrice: 2740, modalPrice: 2360 },
        ],
      },
      {
        state: 'Madhya Pradesh',
        district: 'Indore',
        market: 'Indore Mandi',
        history: [
          { date: '2026-11-01', minPrice: 1750, maxPrice: 2650, modalPrice: 2250 },
          { date: '2026-11-15', minPrice: 1880, maxPrice: 2800, modalPrice: 2390 },
          { date: '2026-11-30', minPrice: 1790, maxPrice: 2620, modalPrice: 2210 },
        ],
      },
    ],
  },
  Paddy: {
    unit: 'INR/Quintal',
    markets: [
      {
        state: 'Punjab',
        district: 'Ludhiana',
        market: 'Ludhiana Grain Market',
        history: [
          { date: '2026-10-20', minPrice: 2200, maxPrice: 2380, modalPrice: 2300 },
          { date: '2026-11-01', minPrice: 2240, maxPrice: 2410, modalPrice: 2320 },
          { date: '2026-11-15', minPrice: 2280, maxPrice: 2450, modalPrice: 2360 },
          { date: '2026-11-24', minPrice: 2300, maxPrice: 2480, modalPrice: 2385 },
          { date: '2026-11-30', minPrice: 2310, maxPrice: 2495, modalPrice: 2400 },
        ],
      },
      {
        state: 'Uttar Pradesh',
        district: 'Varanasi',
        market: 'Varanasi Mandi',
        history: [
          { date: '2026-11-01', minPrice: 2150, maxPrice: 2340, modalPrice: 2245 },
          { date: '2026-11-15', minPrice: 2180, maxPrice: 2360, modalPrice: 2280 },
          { date: '2026-11-30', minPrice: 2210, maxPrice: 2390, modalPrice: 2310 },
        ],
      },
    ],
  },
  Chickpea: {
    unit: 'INR/Quintal',
    markets: [
      {
        state: 'Madhya Pradesh',
        district: 'Sehore',
        market: 'Sehore Mandi',
        history: [
          { date: '2026-11-01', minPrice: 5450, maxPrice: 5900, modalPrice: 5680 },
          { date: '2026-11-15', minPrice: 5520, maxPrice: 5980, modalPrice: 5760 },
          { date: '2026-11-24', minPrice: 5560, maxPrice: 6040, modalPrice: 5810 },
          { date: '2026-11-30', minPrice: 5600, maxPrice: 6100, modalPrice: 5860 },
        ],
      },
      {
        state: 'Rajasthan',
        district: 'Bikaner',
        market: 'Bikaner Mandi',
        history: [
          { date: '2026-11-01', minPrice: 5400, maxPrice: 5850, modalPrice: 5620 },
          { date: '2026-11-15', minPrice: 5480, maxPrice: 5920, modalPrice: 5710 },
          { date: '2026-11-30', minPrice: 5540, maxPrice: 6010, modalPrice: 5790 },
        ],
      },
    ],
  },
  Tomato: {
    unit: 'INR/Quintal',
    markets: [
      {
        state: 'Karnataka',
        district: 'Kolar',
        market: 'Kolar APMC',
        history: [
          { date: '2026-11-01', minPrice: 1200, maxPrice: 2100, modalPrice: 1650 },
          { date: '2026-11-08', minPrice: 1350, maxPrice: 2300, modalPrice: 1820 },
          { date: '2026-11-15', minPrice: 1100, maxPrice: 1950, modalPrice: 1520 },
          { date: '2026-11-23', minPrice: 950, maxPrice: 1750, modalPrice: 1380 },
          { date: '2026-11-30', minPrice: 1050, maxPrice: 1850, modalPrice: 1450 },
        ],
      },
      {
        state: 'Maharashtra',
        district: 'Nashik',
        market: 'Nashik APMC',
        history: [
          { date: '2026-11-01', minPrice: 1250, maxPrice: 2200, modalPrice: 1720 },
          { date: '2026-11-15', minPrice: 1180, maxPrice: 2050, modalPrice: 1610 },
          { date: '2026-11-30', minPrice: 1120, maxPrice: 1940, modalPrice: 1520 },
        ],
      },
    ],
  },
};

export function listSupportedCommodities() {
  return Object.keys(DEMO_MARKET_RECORDS);
}

export function listMarkets({ commodity, state } = {}) {
  const results = [];
  for (const [crop, data] of Object.entries(DEMO_MARKET_RECORDS)) {
    if (commodity && crop.toLowerCase() !== commodity.toLowerCase()) continue;
    for (const m of data.markets) {
      if (state && m.state.toLowerCase() !== state.toLowerCase()) continue;
      results.push({
        commodity: crop,
        state: m.state,
        district: m.district,
        market: m.market,
        unit: data.unit,
      });
    }
  }
  return results;
}

const AGMARKNET_COMMODITY_MATCHERS = {
  wheat: ['wheat'],
  soybean: ['soyabean', 'soybean'],
  onion: ['onion'],
  paddy: ['paddy'],
  chickpea: ['bengal gram', 'gram', 'chickpea'],
  tomato: ['tomato'],
};

let bulkLiveCache = null; // { ts, records, retrievedAt }
let inflightBulkPromise = null;
let lastProviderError = null;
const CACHE_TTL_MS = 30 * 60 * 1000;

function readDiskCache() {
  try {
    if (fs.existsSync(DISK_CACHE_PATH)) {
      const parsed = JSON.parse(fs.readFileSync(DISK_CACHE_PATH, 'utf8'));
      if (Array.isArray(parsed?.records) && parsed.records.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore corrupt cache
  }
  return null;
}

function writeDiskCache(payload) {
  try {
    fs.mkdirSync(path.dirname(DISK_CACHE_PATH), { recursive: true });
    fs.writeFileSync(DISK_CACHE_PATH, JSON.stringify(payload), 'utf8');
  } catch {
    // ignore disk write errors
  }
}

async function fetchBulkAgmarknetRecords() {
  if (bulkLiveCache && Date.now() - bulkLiveCache.ts < CACHE_TTL_MS) {
    return { cache: bulkLiveCache, error: null };
  }
  if (inflightBulkPromise) {
    return inflightBulkPromise;
  }

  inflightBulkPromise = (async () => {
    const resourceId = '9ef84268-d588-465a-a308-a864a43d0070';
    const url = `https://api.data.gov.in/resource/${resourceId}?api-key=${encodeURIComponent(
      env.dataGovInApiKey
    )}&format=json&limit=500`;

    let errReason = null;
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await fetch(url);
        if (response.status === 429 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 1500));
          continue;
        }
        if (!response.ok) {
          errReason =
            response.status === 429
              ? 'data.gov.in returned 429 Rate Limit Exceeded (the shared public sample key is rate-limited; use a personal free key from data.gov.in).'
              : `data.gov.in returned HTTP ${response.status}.`;
          console.warn('AGMARKNET non-OK status:', response.status);
          break;
        }
        const json = await response.json();
        if (Array.isArray(json.records) && json.records.length > 0) {
          const normalized = json.records.map((r) => ({
            commodity: r.commodity || 'Unknown',
            state: r.state || 'Unknown',
            district: r.district || 'Unknown',
            market: r.market || 'Unknown',
            date: r.arrival_date || new Date().toISOString().slice(0, 10),
            minPrice: Number(r.min_price),
            maxPrice: Number(r.max_price),
            modalPrice: Number(r.modal_price),
            unit: 'INR/Quintal',
          }));
          bulkLiveCache = {
            ts: Date.now(),
            retrievedAt: new Date().toISOString(),
            records: normalized,
          };
          writeDiskCache(bulkLiveCache);
          lastProviderError = null;
          return { cache: bulkLiveCache, error: null };
        }
      } catch (err) {
        errReason = `AGMARKNET request failed: ${err?.message || err}`;
        console.warn('AGMARKNET fetch error:', err?.message || err);
      }
    }

    lastProviderError = errReason;
    const disk = bulkLiveCache || readDiskCache();
    return { cache: disk, error: errReason };
  })();

  try {
    return await inflightBulkPromise;
  } finally {
    inflightBulkPromise = null;
  }
}

/**
 * Retrieve raw market records for a commodity + optional filters.
 * Never silently substitutes demo data as live data.
 */
export async function fetchMarketPriceRecords({ commodity, state, district, market, days = 30 }) {
  const retrievedAt = new Date().toISOString();

  // If live data.gov.in AGMARKNET API key is configured, use cached single-flight bulk live fetch
  if (env.dataGovInApiKey) {
    const { cache: bulk, error: providerErr } = await fetchBulkAgmarknetRecords();
    if (bulk && bulk.records.length > 0) {
      const cropLower = String(commodity || '').trim().toLowerCase();
      const matchers = AGMARKNET_COMMODITY_MATCHERS[cropLower] || [cropLower];

      let matched = bulk.records.filter((r) =>
        matchers.some((m) => r.commodity.toLowerCase().includes(m))
      );

      if (state) {
        matched = matched.filter((r) => r.state.toLowerCase().includes(state.toLowerCase()));
      }
      if (district) {
        matched = matched.filter((r) => r.district.toLowerCase().includes(district.toLowerCase()));
      }
      if (market) {
        matched = matched.filter((r) => r.market.toLowerCase().includes(market.toLowerCase()));
      }

      if (matched.length > 0) {
        return {
          ok: true,
          isDemo: false,
          source: 'AGMARKNET / data.gov.in Live API',
          retrievedAt: bulk.retrievedAt,
          providerNotice: providerErr || null,
          records: matched.slice(0, 30),
        };
      }
    }

    // Targeted commodity fetch if not present in the first 500 bulk records
    try {
      const resourceId = '9ef84268-d588-465a-a308-a864a43d0070';
      const targetName =
        AGMARKNET_COMMODITY_MATCHERS[String(commodity || '').trim().toLowerCase()]?.[0] || commodity;
      const formattedName = targetName.charAt(0).toUpperCase() + targetName.slice(1);
      const params = new URLSearchParams({
        'api-key': env.dataGovInApiKey,
        format: 'json',
        limit: '25',
        'filters[commodity]': formattedName,
      });
      if (state) params.set('filters[state]', state);
      if (district) params.set('filters[district]', district);
      if (market) params.set('filters[market]', market);

      const response = await fetch(`https://api.data.gov.in/resource/${resourceId}?${params.toString()}`);
      if (response.ok) {
        const json = await response.json();
        if (Array.isArray(json.records) && json.records.length > 0) {
          const normalized = json.records.map((r) => ({
            commodity: r.commodity || commodity,
            state: r.state || state || 'Unknown',
            district: r.district || district || 'Unknown',
            market: r.market || market || 'Unknown',
            date: r.arrival_date || retrievedAt.slice(0, 10),
            minPrice: Number(r.min_price),
            maxPrice: Number(r.max_price),
            modalPrice: Number(r.modal_price),
            unit: 'INR/Quintal',
          }));
          if (bulkLiveCache) {
            bulkLiveCache.records.push(...normalized);
            writeDiskCache(bulkLiveCache);
          }
          return {
            ok: true,
            isDemo: false,
            source: 'AGMARKNET / data.gov.in Live API',
            retrievedAt,
            providerNotice: null,
            records: normalized,
          };
        }
      }
    } catch {
      // fall through
    }

    if (providerErr) {
      lastProviderError = providerErr;
    }
  }

  // Demo Dataset Lookup
  const cropKey = Object.keys(DEMO_MARKET_RECORDS).find(
    (k) => k.toLowerCase() === String(commodity || '').trim().toLowerCase()
  );

  if (!cropKey) {
    return {
      ok: false,
      isDemo: true,
      source: 'Krishi Saarthi Demo Agricultural Market Dataset',
      retrievedAt,
      error: `Commodity "${commodity}" is not available in the configured dataset.`,
      records: [],
    };
  }

  const cropEntry = DEMO_MARKET_RECORDS[cropKey];
  let matchedMarkets = cropEntry.markets;

  if (state) {
    matchedMarkets = matchedMarkets.filter((m) => m.state.toLowerCase() === state.toLowerCase());
  }
  if (district) {
    matchedMarkets = matchedMarkets.filter((m) => m.district.toLowerCase() === district.toLowerCase());
  }
  if (market) {
    matchedMarkets = matchedMarkets.filter((m) => m.market.toLowerCase() === market.toLowerCase());
  }

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - Math.min(Math.max(Number(days) || 30, 1), 180));

  const records = [];
  for (const m of matchedMarkets) {
    for (const h of m.history) {
      records.push({
        commodity: cropKey,
        state: m.state,
        district: m.district,
        market: m.market,
        date: h.date,
        minPrice: h.minPrice,
        maxPrice: h.maxPrice,
        modalPrice: h.modalPrice,
        unit: cropEntry.unit,
      });
    }
  }

  return {
    ok: true,
    isDemo: true,
    source: 'Krishi Saarthi Demo Agricultural Market Dataset (Simulated for Demonstration)',
    providerNotice: lastProviderError,
    retrievedAt,
    records,
  };
}
