import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { CloudSun, Droplets, Wind, CloudRain, RefreshCw } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export function WeatherPage() {
  const { activeFarmer, language } = useApp();
  const [district, setDistrict] = useState(activeFarmer.district || 'Sehore');
  const [stateName, setStateName] = useState(activeFarmer.state || 'Madhya Pradesh');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  const loadWeather = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.getWeatherInsights({
        district,
        state: stateName,
        crop: activeFarmer.mainCrop,
        language,
      });
      setData(res);
    } catch (err) {
      setError(err.message || 'Unable to load weather data.');
      toast.error(err.message || 'Unable to load weather data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const w = data?.weather;
  const ins = data?.insights;

  return (
    <AppShell
      title={language === 'hi' ? 'मौसम जानकारी और कृषि सलाह' : 'Weather Insights'}
      subtitle="Weather observations and cautious field-level implications"
    >
      <div className="space-y-6">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadWeather();
          }}
          className="ks-card p-5 flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs font-semibold mb-1">District</label>
            <input
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
            />
          </div>
          <div className="flex-1 min-w-[160px]">
            <label className="block text-xs font-semibold mb-1">State</label>
            <input
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
            />
          </div>
          <button type="submit" disabled={loading} className="ks-btn-primary px-5 py-2.5 text-sm inline-flex items-center gap-2">
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Update Weather
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">
            {error}
          </div>
        )}

        {w && (
          <>
            <div className="ks-card p-6 space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <h2 className="text-xl font-extrabold text-[#123D2B]">{w.location}</h2>
                  <p className="text-xs text-[#738078]">
                    Source: {w.source} • Updated: {new Date(w.lastUpdated).toLocaleString()}
                  </p>
                </div>
                {w.isDemo && <DemoBadge label="DEMO WEATHER" />}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 rounded-2xl bg-[#EAF5EC] space-y-1">
                  <div className="text-xs text-[#738078] flex items-center gap-1">
                    <CloudSun className="w-4 h-4 text-[#237A4B]" /> Temperature
                  </div>
                  <div className="text-2xl font-extrabold text-[#123D2B]">{w.temperatureC}°C</div>
                  <div className="text-xs text-[#738078]">{language === 'hi' ? w.conditionHi : w.condition}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#FAF9F3] space-y-1">
                  <div className="text-xs text-[#738078] flex items-center gap-1">
                    <Droplets className="w-4 h-4 text-[#237A4B]" /> Humidity
                  </div>
                  <div className="text-2xl font-extrabold text-[#123D2B]">{w.humidityPercent}%</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#FAF9F3] space-y-1">
                  <div className="text-xs text-[#738078] flex items-center gap-1">
                    <CloudRain className="w-4 h-4 text-[#237A4B]" /> Rain Probability
                  </div>
                  <div className="text-2xl font-extrabold text-[#123D2B]">{w.rainProbabilityPercent}%</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#FAF9F3] space-y-1">
                  <div className="text-xs text-[#738078] flex items-center gap-1">
                    <Wind className="w-4 h-4 text-[#237A4B]" /> Wind
                  </div>
                  <div className="text-2xl font-extrabold text-[#123D2B]">{w.windSpeedKmh} km/h</div>
                  <div className="text-xs text-[#738078]">Dir: {w.windDirection}</div>
                </div>
              </div>

              {w.forecast?.length > 0 && (
                <div>
                  <h3 className="text-sm font-bold text-[#123D2B] mb-2">5-Day Outlook</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {w.forecast.map((f) => (
                      <div key={f.day} className="p-3 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 text-xs space-y-1">
                        <div className="font-bold text-[#123D2B]">{f.day}</div>
                        <div className="text-[#237A4B] font-semibold">
                          {f.tempMinC}° – {f.tempMaxC}°C
                        </div>
                        <div className="text-[#738078]">{f.condition}</div>
                        <div className="text-[#738078]">Rain: {f.rainProb}%</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {ins && (
              <div className="ks-card p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-[#123D2B]">Farming Implications ({activeFarmer.mainCrop})</h3>
                  {data.aiIsDemo && <DemoBadge label="DEMO INSIGHT" />}
                </div>
                <p className="text-sm text-[#18251E]">{ins.summary}</p>
                <ul className="list-disc pl-5 text-sm space-y-1">
                  {ins.farmingImplications.map((imp, i) => (
                    <li key={i}>{imp}</li>
                  ))}
                </ul>
                <p className="text-xs text-[#738078] italic">{ins.cautions}</p>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
