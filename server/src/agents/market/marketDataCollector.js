import { fetchMarketPriceRecords } from '../../services/marketDataService.js';

const SUPPORTED_UNITS = new Set(['INR/QUINTAL', 'RS/QUINTAL', 'QUINTAL']);

function normalizeDate(rawDate) {
  if (!rawDate) return null;
  const str = String(rawDate).trim();
  // Handle DD/MM/YYYY format from AGMARKNET / data.gov.in
  const ddmmyyyy = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (ddmmyyyy) {
    const [, dd, mm, yyyy] = ddmmyyyy;
    return `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}`;
  }
  const parsed = new Date(str);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
}

function normalizeCommodityName(name) {
  const trimmed = String(name || '').trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1).toLowerCase();
}

export function validateAndNormalizeRecord(record) {
  const errors = [];
  const commodity = normalizeCommodityName(record?.commodity);
  const market = String(record?.market || '').trim();
  const state = String(record?.state || '').trim() || 'Unknown';
  const district = String(record?.district || '').trim() || 'Unknown';
  const date = normalizeDate(record?.date);
  const rawUnit = String(record?.unit || 'INR/Quintal').trim();
  const unitValid = SUPPORTED_UNITS.has(rawUnit.toUpperCase());

  const modalPrice = Number(record?.modalPrice);
  const minPrice = record?.minPrice !== undefined ? Number(record.minPrice) : modalPrice;
  const maxPrice = record?.maxPrice !== undefined ? Number(record.maxPrice) : modalPrice;

  if (!commodity) errors.push('missing_commodity');
  if (!market) errors.push('missing_market');
  if (!date) errors.push('invalid_date');
  if (!unitValid) errors.push(`unsupported_unit:${rawUnit}`);
  if (!Number.isFinite(modalPrice) || modalPrice <= 0) errors.push('invalid_modal_price');
  if (!Number.isFinite(minPrice) || minPrice <= 0) errors.push('invalid_min_price');
  if (!Number.isFinite(maxPrice) || maxPrice <= 0) errors.push('invalid_max_price');
  if (Number.isFinite(minPrice) && Number.isFinite(maxPrice) && minPrice > maxPrice) {
    errors.push('min_exceeds_max');
  }

  if (errors.length > 0) {
    return { valid: false, errors, normalized: null };
  }

  return {
    valid: true,
    errors: [],
    normalized: {
      commodity,
      state,
      district,
      market,
      date,
      minPrice: Math.round(minPrice * 100) / 100,
      maxPrice: Math.round(maxPrice * 100) / 100,
      modalPrice: Math.round(modalPrice * 100) / 100,
      unit: 'INR/Quintal',
    },
  };
}

/**
 * 11.1 Market Data Collector Agent
 */
export async function runMarketDataCollector({ commodity, state, district, market, days = 30 }) {
  const providerResult = await fetchMarketPriceRecords({
    commodity,
    state,
    district,
    market,
    days,
  });

  if (!providerResult.ok) {
    return {
      ok: false,
      isDemo: providerResult.isDemo,
      source: providerResult.source,
      retrievedAt: providerResult.retrievedAt,
      error: providerResult.error || 'Failed to retrieve market records.',
      records: [],
      rejectedCount: 0,
      missingWarnings: ['No valid commodity records returned from data provider.'],
    };
  }

  const validRecords = [];
  const rejectedRecords = [];

  for (const raw of providerResult.records) {
    const check = validateAndNormalizeRecord(raw);
    if (check.valid) {
      validRecords.push(check.normalized);
    } else {
      rejectedRecords.push({ raw, errors: check.errors });
    }
  }

  validRecords.sort((a, b) => a.date.localeCompare(b.date));

  const missingWarnings = [];
  if (validRecords.length === 0) {
    missingWarnings.push('No valid records matched the selected commodity/market filters.');
  } else if (validRecords.length < 3) {
    missingWarnings.push(
      `Only ${validRecords.length} observation(s) available; trend and volatility metrics may be limited.`
    );
  }
  if (rejectedRecords.length > 0) {
    missingWarnings.push(`${rejectedRecords.length} invalid or incomplete record(s) were rejected during validation.`);
  }

  return {
    ok: validRecords.length > 0,
    isDemo: providerResult.isDemo,
    source: providerResult.source,
    providerNotice: providerResult.providerNotice || null,
    retrievedAt: providerResult.retrievedAt,
    error: validRecords.length === 0 ? 'No valid market records found for the selected filters.' : null,
    records: validRecords,
    rejectedCount: rejectedRecords.length,
    missingWarnings,
  };
}
