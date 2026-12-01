import { env } from '../config/env.js';

const DEMO_WEATHER_BY_CITY = {
  sehore: {
    location: 'Sehore, Madhya Pradesh',
    temperatureC: 24,
    feelsLikeC: 23,
    humidityPercent: 54,
    rainProbabilityPercent: 10,
    windSpeedKmh: 9,
    windDirection: 'NW',
    condition: 'Clear & Mild',
    conditionHi: 'साफ और सुहावना मौसम',
    forecast: [
      { day: 'Today', tempMinC: 12, tempMaxC: 25, rainProb: 10, condition: 'Sunny' },
      { day: 'Tomorrow', tempMinC: 13, tempMaxC: 26, rainProb: 15, condition: 'Partly Cloudy' },
      { day: 'Day 3', tempMinC: 13, tempMaxC: 25, rainProb: 20, condition: 'Partly Cloudy' },
      { day: 'Day 4', tempMinC: 12, tempMaxC: 24, rainProb: 5, condition: 'Clear' },
      { day: 'Day 5', tempMinC: 11, tempMaxC: 24, rainProb: 5, condition: 'Clear' },
    ],
  },
};

function decodeWmoCode(code) {
  const c = Number(code);
  if (c === 0) return { en: 'Clear Sky', hi: 'साफ आसमान' };
  if (c === 1 || c === 2) return { en: 'Partly Cloudy', hi: 'आंशिक बादल' };
  if (c === 3) return { en: 'Overcast / Cloudy', hi: 'घने बादल' };
  if (c === 45 || c === 48) return { en: 'Fog / Mist', hi: 'कोहरा / धुंध' };
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(c)) return { en: 'Rain / Showers', hi: 'बारिश / बौछारें' };
  if ([95, 96, 99].includes(c)) return { en: 'Thunderstorm', hi: 'आंधी-तूफान' };
  return { en: 'Fair Weather', hi: 'सामान्य मौसम' };
}

function degToCompass(deg) {
  if (deg === null || deg === undefined || Number.isNaN(Number(deg))) return 'N/A';
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(Number(deg) / 45) % 8];
}

async function fetchFromOpenMeteo(district, state) {
  const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    district.trim()
  )}&count=8&language=en&format=json`;
  const geoRes = await fetch(geoUrl);
  if (!geoRes.ok) return null;

  const geoJson = await geoRes.json();
  const results = Array.isArray(geoJson.results) ? geoJson.results : [];
  if (results.length === 0) return null;

  const stateLower = String(state || '').trim().toLowerCase();
  const match =
    results.find(
      (r) =>
        r.country_code === 'IN' &&
        stateLower &&
        String(r.admin1 || '').toLowerCase().includes(stateLower)
    ) ||
    results.find((r) => r.country_code === 'IN') ||
    results[0];

  const wxUrl =
    `https://api.open-meteo.com/v1/forecast?latitude=${match.latitude}&longitude=${match.longitude}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,weather_code,wind_speed_10m,wind_direction_10m` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
    `&timezone=Asia%2FKolkata&forecast_days=5`;

  const wxRes = await fetch(wxUrl);
  if (!wxRes.ok) return null;
  const wx = await wxRes.json();
  if (!wx.current) return null;

  const cond = decodeWmoCode(wx.current.weather_code);
  const daily = wx.daily || {};
  const forecast = (daily.time || []).map((dateStr, idx) => ({
    day: idx === 0 ? 'Today' : idx === 1 ? 'Tomorrow' : dateStr,
    tempMinC: Math.round(daily.temperature_2m_min?.[idx] ?? 0),
    tempMaxC: Math.round(daily.temperature_2m_max?.[idx] ?? 0),
    rainProb: Math.round(daily.precipitation_probability_max?.[idx] ?? 0),
    condition: decodeWmoCode(daily.weather_code?.[idx]).en,
  }));

  return {
    isDemo: false,
    source: 'Open-Meteo Live Weather API',
    lastUpdated: new Date().toISOString(),
    location: `${match.name || district}${match.admin1 ? `, ${match.admin1}` : state ? `, ${state}` : ''}`,
    temperatureC: Math.round(wx.current.temperature_2m ?? 0),
    feelsLikeC: Math.round(wx.current.apparent_temperature ?? wx.current.temperature_2m ?? 0),
    humidityPercent: Math.round(wx.current.relative_humidity_2m ?? 0),
    rainProbabilityPercent: Math.round(wx.current.precipitation_probability ?? forecast[0]?.rainProb ?? 0),
    windSpeedKmh: Math.round(wx.current.wind_speed_10m ?? 0),
    windDirection: degToCompass(wx.current.wind_direction_10m),
    condition: cond.en,
    conditionHi: cond.hi,
    forecast,
  };
}

export async function fetchWeatherData({ district = 'Sehore', state = 'Madhya Pradesh' }) {
  const queryLocation = `${district}, ${state}`;

  // 1. Try OpenWeatherMap if API key is configured and active
  if (env.openWeatherApiKey) {
    try {
      const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(
        district
      )},IN&units=metric&appid=${encodeURIComponent(env.openWeatherApiKey)}`;
      const res = await fetch(url);
      if (res.ok) {
        const data = await res.json();
        return {
          isDemo: false,
          source: 'OpenWeatherMap Live API',
          lastUpdated: new Date().toISOString(),
          location: `${data.name || district}, ${state}`,
          temperatureC: Math.round(data.main?.temp ?? 0),
          feelsLikeC: Math.round(data.main?.feels_like ?? 0),
          humidityPercent: data.main?.humidity ?? 0,
          rainProbabilityPercent: data.rain ? 70 : 10,
          windSpeedKmh: Math.round((data.wind?.speed ?? 0) * 3.6),
          windDirection: degToCompass(data.wind?.deg),
          condition: data.weather?.[0]?.description || 'Observed',
          conditionHi: data.weather?.[0]?.description || 'वर्तमान मौसम',
          forecast: [],
        };
      }
    } catch {
      // Fall through to Open-Meteo
    }
  }

  // 2. Try Open-Meteo Live Weather API (free, real-time, works across all Indian districts)
  try {
    const liveMeteo = await fetchFromOpenMeteo(district, state);
    if (liveMeteo) return liveMeteo;
  } catch {
    // Fall through to labelled demo fallback if offline
  }

  // 3. Offline Demo Fallback
  const key = district.trim().toLowerCase();
  const base = DEMO_WEATHER_BY_CITY[key] || {
    ...DEMO_WEATHER_BY_CITY.sehore,
    location: queryLocation,
  };

  return {
    ...base,
    isDemo: true,
    source: 'Krishi Saarthi Demo Weather Dataset (Live weather providers unreachable)',
    lastUpdated: new Date().toISOString(),
  };
}
