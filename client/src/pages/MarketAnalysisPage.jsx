import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  TrendingUp,
  Play,
  RefreshCw,
  Bookmark,
  Printer,
  CheckCircle2,
  XCircle,
  MinusCircle,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export function MarketAnalysisPage() {
  const { language, setLanguage } = useApp();
  const [commodities, setCommodities] = useState(['Wheat', 'Soybean', 'Onion', 'Paddy', 'Chickpea', 'Tomato']);
  const [markets, setMarkets] = useState([]);
  const [filters, setFilters] = useState({
    commodity: 'Wheat',
    state: '',
    district: '',
    market: '',
    days: 30,
    compareMarkets: true,
  });
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [savedReports, setSavedReports] = useState([]);

  useEffect(() => {
    api.getCommodities()
      .then((res) => {
        if (res.commodities?.length) setCommodities(res.commodities);
      })
      .catch(() => {});
    api.getSavedMarketReports()
      .then((res) => setSavedReports(res.reports || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    api.getMarkets(filters.commodity)
      .then((res) => setMarkets(res.markets || []))
      .catch(() => {});
  }, [filters.commodity]);

  const runAnalysis = async (overrideFilters = filters, lang = language) => {
    setLoading(true);
    try {
      const res = await api.analyseMarket({
        ...overrideFilters,
        language: lang,
      });
      setData(res);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runAnalysis(filters, language);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language]);

  const handleSaveReport = async () => {
    if (!data?.ok) return;
    try {
      const res = await api.saveMarketReport({
        commodity: data.metrics.commodity,
        market: data.metrics.marketAnalysed,
        report: data.report,
        metrics: data.metrics,
        source: data.source,
        isDemo: data.isDemo,
      });
      setSavedReports((prev) => [res.savedReport, ...prev]);
      toast.success('Market analysis report saved!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const formatPct = (val) => {
    if (val === null || val === undefined) return 'N/A';
    return `${val > 0 ? '+' : ''}${val}%`;
  };

  const metrics = data?.metrics;

  return (
    <AppShell
      title="Understand Your Crop Market Before You Sell."
      subtitle="AI-powered analysis of agricultural market prices and trends."
    >
      <div className="space-y-6">
        {/* Filters Bar */}
        <div className="ks-card p-5 space-y-4 no-print">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#237A4B]" />
              <span className="font-bold text-[#123D2B] text-sm">Market Analysis Controls</span>
              {data?.isDemo && <DemoBadge label="DEMO DATASET" />}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setLanguage()}
                className="px-3 py-1.5 rounded-xl bg-[#EAF5EC] text-[#123D2B] text-xs font-bold"
              >
                {language === 'en' ? 'Switch to हिंदी' : 'Switch to English'}
              </button>
              <button
                type="button"
                onClick={() => runAnalysis(filters, language)}
                disabled={loading}
                className="px-3 py-1.5 rounded-xl border border-[#123D2B]/15 text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#FAF9F3]"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
              </button>
              {data?.ok && (
                <>
                  <button
                    type="button"
                    onClick={handleSaveReport}
                    className="px-3 py-1.5 rounded-xl border border-[#123D2B]/15 text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#EAF5EC]"
                  >
                    <Bookmark className="w-3.5 h-3.5" /> Save Report
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="px-3 py-1.5 rounded-xl border border-[#123D2B]/15 text-xs font-semibold inline-flex items-center gap-1 hover:bg-[#EAF5EC]"
                  >
                    <Printer className="w-3.5 h-3.5" /> Export PDF
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Crop</label>
              <select
                value={filters.commodity}
                onChange={(e) => setFilters((p) => ({ ...p, commodity: e.target.value, market: '' }))}
                className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
              >
                {commodities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Market / Mandi</label>
              <select
                value={filters.market}
                onChange={(e) => setFilters((p) => ({ ...p, market: e.target.value }))}
                className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
              >
                <option value="">Primary / All Markets</option>
                {markets.map((m) => (
                  <option key={`${m.state}-${m.market}`} value={m.market}>
                    {m.market} ({m.state})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Historical Period</label>
              <select
                value={filters.days}
                onChange={(e) => setFilters((p) => ({ ...p, days: Number(e.target.value) }))}
                className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
              >
                <option value={14}>Last 14 Days</option>
                <option value={30}>Last 30 Days</option>
                <option value={60}>Last 60 Days</option>
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex items-center gap-2 text-xs font-semibold py-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={filters.compareMarkets}
                  onChange={(e) => setFilters((p) => ({ ...p, compareMarkets: e.target.checked }))}
                  className="accent-[#237A4B] w-4 h-4"
                />
                Compare Markets
              </label>
            </div>
            <div className="lg:col-span-2 flex items-end">
              <button
                type="button"
                disabled={loading}
                onClick={() => runAnalysis(filters, language)}
                className="w-full ks-btn-primary py-2.5 px-4 text-sm inline-flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                {loading ? 'Running Multi-Agent Pipeline...' : 'Run Market Analysis'}
              </button>
            </div>
          </div>
        </div>

        {/* Provider Rate-Limit / Notice Banner */}
        {data?.providerNotice && (
          <div className="p-4 rounded-2xl bg-[#F4C95D]/20 border border-[#F4C95D]/60 text-xs text-[#18251E] flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 text-[#123D2B] shrink-0 mt-0.5" />
            <div>
              <strong>Live Mandi Feed Notice:</strong> {data.providerNotice}
            </div>
          </div>
        )}

        {/* Analytics Cards */}
        {metrics && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Latest Modal Price', value: `₹${metrics.latestModalPrice}`, sub: metrics.unit },
              { label: 'Weekly Change', value: formatPct(metrics.weeklyChangePct), sub: 'vs ~7 days ago' },
              { label: 'Monthly Change', value: formatPct(metrics.monthlyChangePct), sub: 'vs ~30 days ago' },
              { label: 'Highest Recorded', value: `₹${metrics.highestRecordedPrice}`, sub: metrics.marketAnalysed },
              { label: 'Lowest Recorded', value: `₹${metrics.lowestRecordedPrice}`, sub: metrics.marketAnalysed },
              { label: 'Observations', value: `${metrics.observationCount}`, sub: `Volatility: ${metrics.volatilityLevel}` },
            ].map((card) => (
              <div key={card.label} className="ks-card p-4 space-y-1">
                <div className="text-[11px] font-semibold text-[#738078]">{card.label}</div>
                <div className="text-xl font-extrabold text-[#123D2B]">{card.value}</div>
                <div className="text-[11px] text-[#738078] truncate">{card.sub}</div>
              </div>
            ))}
          </div>
        )}

        {/* Agent Execution Trace Panel (real backend trace) */}
        {data?.trace && (
          <div className="ks-card p-5 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h2 className="text-sm font-bold text-[#123D2B]">
                Multi-Agent Execution Trace ({data.durationMs} ms)
              </h2>
              <span className="text-xs text-[#738078]">Source: {data.source}</span>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {data.trace.map((t) => (
                <div
                  key={t.key}
                  className="p-3 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 flex items-start gap-2.5 text-xs"
                >
                  {t.status === 'completed' && <CheckCircle2 className="w-4 h-4 text-[#237A4B] shrink-0 mt-0.5" />}
                  {t.status === 'failed' && <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />}
                  {t.status === 'skipped' && <MinusCircle className="w-4 h-4 text-[#738078] shrink-0 mt-0.5" />}
                  <div className="min-w-0">
                    <div className="font-bold text-[#123D2B]">
                      {t.step}. {t.label}
                    </div>
                    <div className="text-[#738078] capitalize">
                      {t.status} • {t.durationMs} ms
                    </div>
                    {t.detail && <div className="text-[11px] text-[#237A4B] truncate">{t.detail}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Charts */}
        {metrics && (
          <div className="grid lg:grid-cols-2 gap-6">
            {/* 1. Historical Price Trend */}
            <div className="ks-card p-5 space-y-3">
              <h3 className="font-bold text-[#123D2B] text-sm">
                1. Historical Modal Price Trend ({metrics.marketAnalysed})
              </h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics.historicalSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="modalPrice" name="Modal (₹/q)" stroke="#237A4B" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. Market Comparison Bar Chart */}
            <div className="ks-card p-5 space-y-3">
              <h3 className="font-bold text-[#123D2B] text-sm">2. Market Comparison (Latest Modal Price)</h3>
              {data?.comparison?.comparisons?.length ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.comparison.comparisons.slice(0, 8)}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="market" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="modalPrice" name="Modal Price (₹/q)" fill="#237A4B" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="minPrice" name="Min Price (₹/q)" fill="#65B96E" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-64 flex items-center justify-center text-xs text-[#738078]">
                  Enable "Compare Markets" to view multi-mandi comparison.
                </div>
              )}
            </div>

            {/* 3. Price Movement Range (Min / Modal / Max) */}
            <div className="ks-card p-5 space-y-3">
              <h3 className="font-bold text-[#123D2B] text-sm">3. Price Movement Band (Min – Modal – Max)</h3>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={metrics.historicalSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="maxPrice" name="Max (₹/q)" stroke="#123D2B" fill="#EAF5EC" />
                    <Area type="monotone" dataKey="minPrice" name="Min (₹/q)" stroke="#F4C95D" fill="#FAF9F3" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 4. Historical Price Table */}
            <div className="ks-card p-5 space-y-3 overflow-x-auto">
              <h3 className="font-bold text-[#123D2B] text-sm">4. Validated Historical Price Records</h3>
              <table className="w-full text-xs text-left">
                <thead className="bg-[#FAF9F3] text-[#738078]">
                  <tr>
                    <th className="p-2.5">Date</th>
                    <th className="p-2.5">Market</th>
                    <th className="p-2.5">Min (₹)</th>
                    <th className="p-2.5">Modal (₹)</th>
                    <th className="p-2.5">Max (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#123D2B]/10">
                  {metrics.historicalSeries.map((r) => (
                    <tr key={`${r.date}-${r.market}`}>
                      <td className="p-2.5 font-medium">{r.date}</td>
                      <td className="p-2.5">{r.market}</td>
                      <td className="p-2.5">₹{r.minPrice}</td>
                      <td className="p-2.5 font-bold text-[#237A4B]">₹{r.modalPrice}</td>
                      <td className="p-2.5">₹{r.maxPrice}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Final AI Advisory Report */}
        {data?.report && (
          <div className="ks-card p-6 space-y-5">
            <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#123D2B]/10 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#123D2B]">AI Market Advisory Report</h2>
                <p className="text-xs text-[#738078]">{data.report.lastUpdatedInfo}</p>
              </div>
              <div className="flex gap-2">
                {data.isDemo && <DemoBadge label="DEMO DATA" />}
                {data.aiIsDemo && <DemoBadge label="DEMO ADVISORY" />}
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-5 text-sm">
              <div className="space-y-3">
                <div>
                  <h3 className="font-bold text-[#123D2B]">Market Situation</h3>
                  <p className="text-xs text-[#18251E] mt-1 leading-relaxed">{data.report.marketSituation}</p>
                </div>
                <div>
                  <h3 className="font-bold text-[#123D2B]">Price Trend Explanation</h3>
                  <p className="text-xs text-[#18251E] mt-1 leading-relaxed">{data.report.priceTrendExplanation}</p>
                </div>
                <div>
                  <h3 className="font-bold text-[#123D2B]">Market Comparison</h3>
                  <p className="text-xs text-[#18251E] mt-1 leading-relaxed">{data.report.marketComparison}</p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="font-bold text-[#123D2B]">Important Observations</h3>
                  <ul className="list-disc pl-5 text-xs space-y-1 mt-1">
                    {data.report.importantObservations.map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3 className="font-bold text-[#123D2B]">Questions to Consider Before Selling</h3>
                  <ul className="list-disc pl-5 text-xs space-y-1 mt-1 text-[#237A4B] font-medium">
                    {data.report.questionsBeforeSelling.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#F4C95D]/20 border border-[#F4C95D]/50 text-xs space-y-1">
                <div className="font-bold text-[#123D2B] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4" /> Potential Risks
                </div>
                <ul className="list-disc pl-4 space-y-1">
                  {data.report.potentialRisks.map((r, i) => (
                    <li key={i}>{r}</li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 text-xs space-y-1">
                <div className="font-bold text-[#123D2B]">Data Limitations & Attribution</div>
                <ul className="list-disc pl-4 space-y-1 text-[#738078]">
                  {data.report.dataLimitations.map((l, i) => (
                    <li key={i}>{l}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {savedReports.length > 0 && (
          <div className="ks-card p-5 space-y-2 no-print">
            <h3 className="text-sm font-bold text-[#123D2B]">Saved Market Reports ({savedReports.length})</h3>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {savedReports.slice(0, 6).map((sr) => (
                <div key={sr.id} className="p-3 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 text-xs">
                  <div className="font-bold text-[#123D2B]">
                    {sr.commodity} — {sr.market}
                  </div>
                  <div className="text-[#738078] mt-0.5">Modal: ₹{sr.metrics?.latestModalPrice}/q • {sr.savedAt.slice(0, 10)}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
