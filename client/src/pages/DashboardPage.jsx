import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquareText,
  ScanLine,
  Sprout,
  TrendingUp,
  CloudSun,
  Landmark,
  CalendarDays,
  AlertTriangle,
  ArrowRight,
  Droplets,
  Thermometer,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from 'recharts';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export function DashboardPage() {
  const { activeFarmer, isAuthenticated, language } = useApp();
  const isDemoProfile = !isAuthenticated || String(activeFarmer.id || '').startsWith('demo-');
  const [weather, setWeather] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [marketPreview, setMarketPreview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.allSettled([
      api.getWeatherInsights({
        district: activeFarmer.district,
        state: activeFarmer.state,
        crop: activeFarmer.mainCrop,
        language,
      }),
      api.getTasks(),
      api.analyseMarket({ commodity: activeFarmer.mainCrop || 'Wheat', language, compareMarkets: true }),
    ])
      .then(([wRes, tRes, mRes]) => {
        if (!active) return;
        if (wRes.status === 'fulfilled') setWeather(wRes.value.weather);
        if (tRes.status === 'fulfilled') setTasks(tRes.value.tasks || []);
        if (mRes.status === 'fulfilled') setMarketPreview(mRes.value);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeFarmer.district, activeFarmer.state, activeFarmer.mainCrop, language]);

  const quickActions = [
    { label: language === 'hi' ? 'AI सारथी से पूछें' : 'Ask AI Saarthi', to: '/saarthi', icon: MessageSquareText },
    { label: language === 'hi' ? 'फसल जाँच' : 'Analyse Crop', to: '/crop-doctor', icon: ScanLine },
    { label: language === 'hi' ? 'फसल सलाह' : 'Crop Recommendations', to: '/crop-recommendation', icon: Sprout },
    { label: language === 'hi' ? 'मंडी विश्लेषण' : 'Analyse Market Prices', to: '/market', icon: TrendingUp },
    { label: language === 'hi' ? 'मौसम देखें' : 'Check Weather', to: '/weather', icon: CloudSun },
    { label: language === 'hi' ? 'सरकारी योजनाएं' : 'Explore Schemes', to: '/schemes', icon: Landmark },
  ];

  return (
    <AppShell
      title={language === 'hi' ? 'नमस्ते! आपके खेत में स्वागत है।' : 'Namaste! Welcome to your farm.'}
      subtitle={`${activeFarmer.fullName} • ${activeFarmer.village || activeFarmer.district}, ${activeFarmer.state}`}
    >
      <div className="space-y-6">
        {/* Farmer Summary Banner */}
        <div className="rounded-2xl bg-[#123D2B] text-white p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F4C95D]">
                {language === 'hi' ? 'किसान डैशबोर्ड' : 'Farmer Overview'}
              </span>
              {isDemoProfile ? (
                <DemoBadge label="DEMO DATA" />
              ) : (
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#237A4B] text-white border border-[#65B96E]/50">
                  FARMER PROFILE
                </span>
              )}
            </div>
            <h2 className="text-2xl font-extrabold">{activeFarmer.fullName}</h2>
            <p className="text-sm text-[#EAF5EC]/80">
              {activeFarmer.district}, {activeFarmer.state} • Main Crop: <strong>{activeFarmer.mainCrop}</strong> • Soil:{' '}
              {activeFarmer.soilType} • Area: {activeFarmer.landArea}
            </p>
          </div>
          <Link
            to="/profile"
            className="shrink-0 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-bold transition"
          >
            Edit Farm Profile
          </Link>
        </div>

        {/* Quick Actions */}
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-[#738078] mb-3">
            {language === 'hi' ? 'त्वरित कार्य' : 'Quick Actions'}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {quickActions.map((qa) => {
              const Icon = qa.icon;
              return (
                <Link
                  key={qa.to}
                  to={qa.to}
                  className="ks-card p-4 flex flex-col items-start gap-2.5 hover:border-[#237A4B]/40 hover:-translate-y-0.5 transition"
                >
                  <div className="w-9 h-9 rounded-xl bg-[#EAF5EC] text-[#237A4B] flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-bold text-[#123D2B]">{qa.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Weather + Market Trend */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Weather Widget */}
          <div className="lg:col-span-4 ks-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#123D2B] flex items-center gap-2">
                <CloudSun className="w-5 h-5 text-[#237A4B]" />
                Weather Summary
              </h3>
              {weather?.isDemo && <DemoBadge label="DEMO" />}
            </div>
            {loading || !weather ? (
              <div className="h-32 flex items-center justify-center text-sm text-[#738078]">Loading weather...</div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-end justify-between">
                  <div>
                    <div className="text-3xl font-extrabold text-[#123D2B]">{weather.temperatureC}°C</div>
                    <div className="text-xs text-[#738078]">{weather.condition}</div>
                  </div>
                  <div className="text-right text-xs text-[#738078]">
                    <div>{weather.location}</div>
                    <div>Rain Prob: {weather.rainProbabilityPercent}%</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#FAF9F3] flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-[#237A4B]" />
                    Humidity: {weather.humidityPercent}%
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#FAF9F3] flex items-center gap-2">
                    <Thermometer className="w-4 h-4 text-[#237A4B]" />
                    Wind: {weather.windSpeedKmh} km/h
                  </div>
                </div>
                <Link to="/weather" className="text-xs font-bold text-[#237A4B] inline-flex items-center gap-1">
                  Full 5-Day Insights <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Market Price Summary */}
          <div className="lg:col-span-8 ks-card p-5 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h3 className="font-bold text-[#123D2B] flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-[#237A4B]" />
                  Market Price Summary ({marketPreview?.metrics?.commodity || activeFarmer.mainCrop})
                </h3>
                <p className="text-xs text-[#738078]">
                  {marketPreview?.metrics?.marketAnalysed || 'Primary Mandi'} • Latest Modal: ₹
                  {marketPreview?.metrics?.latestModalPrice ?? '—'}/Quintal
                </p>
              </div>
              <div className="flex items-center gap-2">
                {marketPreview?.isDemo && <DemoBadge label="DEMO DATA" />}
                <Link
                  to="/market"
                  className="px-3 py-1.5 rounded-xl bg-[#EAF5EC] text-[#123D2B] text-xs font-bold hover:bg-[#65B96E]/30"
                >
                  Open Multi-Agent Report
                </Link>
              </div>
            </div>

            {marketPreview?.metrics?.historicalSeries ? (
              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={marketPreview.metrics.historicalSeries}>
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="modalPrice"
                      stroke="#237A4B"
                      fill="#EAF5EC"
                      strokeWidth={2.5}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-sm text-[#738078]">
                Loading market chart...
              </div>
            )}
          </div>
        </div>

        {/* Upcoming Tasks + Crop Health Reminders */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="ks-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#123D2B] flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-[#237A4B]" />
                Upcoming Farming Activities
              </h3>
              <Link to="/calendar" className="text-xs font-bold text-[#237A4B]">
                Manage All
              </Link>
            </div>
            <div className="space-y-2.5">
              {tasks.slice(0, 4).map((t) => (
                <div
                  key={t.id}
                  className="p-3 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className={`text-sm font-semibold ${t.completed ? 'line-through text-[#738078]' : 'text-[#123D2B]'}`}>
                      {language === 'hi' ? t.titleHi || t.title : t.title}
                    </div>
                    <div className="text-xs text-[#738078]">
                      {t.crop} • Due {t.dueDate}
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EAF5EC] text-[#123D2B]">
                    {t.category}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="ks-card p-5 space-y-4">
            <h3 className="font-bold text-[#123D2B] flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-[#F4C95D]" />
              Crop-Health & Advisory Reminders
            </h3>
            <div className="space-y-3 text-sm">
              <div className="p-3.5 rounded-xl bg-[#EAF5EC]/70 border border-[#65B96E]/30">
                <div className="font-bold text-[#123D2B]">Weekly Leaf Inspection</div>
                <p className="text-xs text-[#738078] mt-1">
                  Inspect lower leaves of {activeFarmer.mainCrop} in morning light. Upload clear photos to Crop Doctor if spots appear.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10">
                <div className="font-bold text-[#123D2B]">Pre-Sale Mandi Check</div>
                <p className="text-xs text-[#738078] mt-1">
                  Compare nearby mandis and factor transport & moisture deductions before selling.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
