import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Sprout, BookmarkCheck, RotateCcw, AlertCircle } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

export function CropRecommendationPage() {
  const { activeFarmer, language } = useApp();
  const [form, setForm] = useState({
    state: activeFarmer.state || 'Madhya Pradesh',
    district: activeFarmer.district || 'Sehore',
    soilType: activeFarmer.soilType || 'Black (Vertisol)',
    waterAvailability: 'Medium',
    landSize: activeFarmer.landArea || '4 Acres',
    season: 'Rabi',
    preferredCategory: 'Any',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [savedList, setSavedList] = useState([]);

  useEffect(() => {
    api.getSavedRecommendations()
      .then((res) => setSavedList(res.items || []))
      .catch(() => {});
  }, []);

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.recommendCrops({ ...form, language });
      setResult(res);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!result) return;
    try {
      const res = await api.saveRecommendation({
        input: result.input,
        recommendation: result.recommendation,
        isDemo: result.isDemo,
      });
      setSavedList((prev) => [res.saved, ...prev]);
      toast.success('Recommendation saved!');
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <AppShell
      title={language === 'hi' ? 'स्मार्ट फसल सलाह' : 'Smart Crop Recommendation'}
      subtitle="Explainable crop suitability based on your soil, water, season, and region"
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <form onSubmit={handleSubmit} className="lg:col-span-4 ks-card p-6 space-y-4 h-fit">
          <h2 className="font-bold text-[#123D2B]">Farm Conditions</h2>
          <div className="space-y-3 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">State</label>
              <input
                required
                value={form.state}
                onChange={(e) => update('state', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">District</label>
              <input
                required
                value={form.district}
                onChange={(e) => update('district', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Soil Type</label>
              <select
                value={form.soilType}
                onChange={(e) => update('soilType', e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
              >
                <option>Black (Vertisol)</option>
                <option>Alluvial</option>
                <option>Red & Yellow</option>
                <option>Loamy</option>
                <option>Sandy Loam</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Water Availability</label>
                <select
                  value={form.waterAvailability}
                  onChange={(e) => update('waterAvailability', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
                >
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Season</label>
                <select
                  value={form.season}
                  onChange={(e) => update('season', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
                >
                  <option>Rabi</option>
                  <option>Kharif</option>
                  <option>Zaid</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Land Size</label>
                <input
                  required
                  value={form.landSize}
                  onChange={(e) => update('landSize', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Category</label>
                <select
                  value={form.preferredCategory}
                  onChange={(e) => update('preferredCategory', e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
                >
                  <option>Any</option>
                  <option>Cereals</option>
                  <option>Pulses</option>
                  <option>Oilseeds</option>
                  <option>Vegetables</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={loading} className="flex-1 ks-btn-primary py-2.5 text-sm">
              {loading ? 'Analysing...' : 'Get Recommendations'}
            </button>
            {result && (
              <button
                type="button"
                onClick={() => setResult(null)}
                className="px-3 py-2.5 rounded-xl border border-[#123D2B]/15 text-xs font-semibold hover:bg-[#EAF5EC]"
                title="Start again"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </form>

        <div className="lg:col-span-8 space-y-6">
          {!result ? (
            <div className="ks-card p-10 text-center space-y-2 text-[#738078]">
              <Sprout className="w-10 h-10 text-[#237A4B]/50 mx-auto" />
              <div className="font-bold text-[#123D2B]">Explainable Crop Suitability</div>
              <p className="text-xs max-w-md mx-auto">
                Submit your land and season details to compare suitable crops, water needs, growing durations, and risks.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-[#123D2B]">
                    Suggested Crops ({result.input.season} • {result.input.district})
                  </h2>
                  {result.isDemo && <DemoBadge label="DEMO DATA" />}
                </div>
                <button
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EAF5EC] text-[#123D2B] text-xs font-bold hover:bg-[#65B96E]/30"
                >
                  <BookmarkCheck className="w-4 h-4" /> Save Recommendation
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                {result.recommendation.suggestedCrops.map((c) => (
                  <div key={c.cropName} className="ks-card p-5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-base font-extrabold text-[#123D2B]">{c.cropName}</h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#EAF5EC] text-[#237A4B]">
                        Suitability: {c.suitabilityScore}
                      </span>
                    </div>
                    <p className="text-xs text-[#18251E]">{c.suitabilityExplanation}</p>
                    <div className="text-xs text-[#738078] space-y-1 pt-1 border-t border-[#123D2B]/10">
                      <div><strong>Soil:</strong> {c.soilConsiderations}</div>
                      <div><strong>Water:</strong> {c.waterConsiderations}</div>
                      <div><strong>Duration:</strong> {c.approxDuration} ({c.season})</div>
                      <div className="text-amber-800"><strong>Risks:</strong> {c.risks}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="ks-card p-4 bg-[#FAF9F3] text-xs space-y-2">
                <div className="font-bold text-[#123D2B] flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-[#F4C95D]" /> Missing Information & Disclaimer
                </div>
                <ul className="list-disc pl-5 text-[#738078]">
                  {result.recommendation.missingInformation?.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
                <p className="text-[#738078] italic">{result.recommendation.disclaimer}</p>
              </div>
            </div>
          )}

          {savedList.length > 0 && (
            <div className="ks-card p-5 space-y-3">
              <h3 className="text-sm font-bold text-[#123D2B]">Saved Recommendations ({savedList.length})</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                {savedList.slice(0, 4).map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 text-xs">
                    <div className="font-bold text-[#123D2B]">
                      {item.input.season} • {item.input.district} ({item.input.soilType})
                    </div>
                    <div className="text-[#738078] mt-0.5">
                      Top: {item.recommendation.suggestedCrops.map((c) => c.cropName).join(', ')}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
