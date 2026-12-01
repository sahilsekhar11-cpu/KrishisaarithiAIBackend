import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Landmark, Search, ExternalLink, Sparkles } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const CATEGORIES = ['All', 'Income Support', 'Crop Insurance', 'Soil & Advisory', 'Credit & Loans', 'Irrigation & Energy', 'Market Linkage'];

export function SchemesPage() {
  const { language, activeFarmer } = useApp();
  const [schemes, setSchemes] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [question, setQuestion] = useState('');
  const [aiAnswer, setAiAnswer] = useState(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    api.getSchemes(search, category)
      .then((res) => setSchemes(res.schemes || []))
      .catch(() => {});
  }, [search, category]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setAsking(true);
    try {
      const res = await api.askSchemeAssistant({
        query: question,
        state: activeFarmer.state,
        language,
      });
      setAiAnswer(res);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setAsking(false);
    }
  };

  return (
    <AppShell
      title={language === 'hi' ? 'सरकारी योजनाएं सहायक' : 'Government Schemes Assistant'}
      subtitle="Discover farmer welfare, crop insurance, credit, and solar irrigation schemes"
    >
      <div className="space-y-6">
        {/* AI Scheme Assistant Box */}
        <form onSubmit={handleAsk} className="ks-card p-5 space-y-3 bg-[#EAF5EC]/50">
          <div className="flex items-center gap-2 text-sm font-bold text-[#123D2B]">
            <Sparkles className="w-4 h-4 text-[#237A4B]" /> Ask the Scheme Information Assistant
          </div>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="e.g., How do I apply for crop insurance or solar pump subsidy?"
              className="flex-1 px-4 py-2.5 rounded-xl border border-[#123D2B]/15 bg-white text-sm"
            />
            <button type="submit" disabled={asking} className="ks-btn-primary px-5 py-2.5 text-sm">
              {asking ? 'Searching...' : 'Ask Assistant'}
            </button>
          </div>
          {aiAnswer?.result && (
            <div className="p-4 rounded-xl bg-white border border-[#123D2B]/10 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <strong className="text-[#123D2B]">Assistant Summary</strong>
                {aiAnswer.isDemo && <DemoBadge label="DEMO" />}
              </div>
              <p className="text-sm text-[#18251E]">{aiAnswer.result.answer}</p>
              <ul className="list-disc pl-5 text-[#738078]">
                {aiAnswer.result.nextSteps?.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
              <div className="text-[11px] text-[#738078] italic">{aiAnswer.result.verificationNote}</div>
            </div>
          )}
        </form>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#738078] absolute left-3.5 top-3" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search schemes by name or benefit..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#123D2B]/15 bg-white text-sm"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-[#123D2B]/15 bg-white text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Scheme Cards */}
        <div className="grid md:grid-cols-2 gap-5">
          {schemes.map((s) => (
            <div key={s.id} className="ks-card p-5 space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EAF5EC] text-[#237A4B] text-xs font-bold">
                    {s.category}
                  </span>
                  <Landmark className="w-4 h-4 text-[#738078]" />
                </div>
                <h3 className="text-base font-extrabold text-[#123D2B]">
                  {language === 'hi' ? s.nameHi : s.name}
                </h3>
                <p className="text-xs text-[#18251E]">
                  {language === 'hi' ? s.benefitSummaryHi : s.benefitSummary}
                </p>
                <div className="text-xs text-[#738078]">
                  <strong>Eligibility:</strong> {s.eligibility}
                </div>
                <div className="text-xs text-[#738078]">
                  <strong>Documents:</strong> {s.documents.join(', ')}
                </div>
              </div>
              <div className="pt-2 border-t border-[#123D2B]/10 flex items-center justify-between text-xs">
                <span className="text-[#738078]">{s.ministry}</span>
                <a
                  href={s.officialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#237A4B] hover:underline"
                >
                  Official Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
