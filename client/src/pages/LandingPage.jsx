import { Link } from 'react-router-dom';
import {
  ArrowRight,
  MessageSquareText,
  ScanLine,
  Sprout,
  TrendingUp,
  CloudSun,
  CalendarDays,
  Landmark,
  ShieldCheck,
  CheckCircle2,
  Languages,
} from 'lucide-react';
import { Logo } from '../components/Logo';
import { useApp } from '../context/AppContext';

export function LandingPage() {
  const { language, setLanguage } = useApp();

  const featureBlocks = [
    {
      id: 'saarthi',
      title: 'AI Saarthi — Your 24/7 Agricultural Companion',
      desc: 'Ask questions in English or simple Hindi about sowing, irrigation, soil care, and crop management. Every answer follows a clear 5-part structure with practical steps and safety precautions.',
      cta: 'Talk to AI Saarthi',
      to: '/saarthi',
      icon: MessageSquareText,
    },
    {
      id: 'crop-doctor',
      title: 'Crop Doctor — Visual Plant Health Screening',
      desc: 'Upload a photo of a leaf or crop patch. Our Gemini Vision screening highlights visible observations, possible contributing factors, and when to consult your nearest Krishi Vigyan Kendra (KVK).',
      cta: 'Analyse Crop Photo',
      to: '/crop-doctor',
      icon: ScanLine,
    },
    {
      id: 'recommendations',
      title: 'Smart Crop Recommendations — Explainable & Honest',
      desc: 'Get crop suitability insights tailored to your district, soil type, water availability, and season — with clear risks and missing soil-test notes, never fake yield promises.',
      cta: 'Explore Crop Advisor',
      to: '/crop-recommendation',
      icon: Sprout,
    },
    {
      id: 'market',
      title: 'Multi-Agent Market Price Analysis',
      desc: '6 specialist agents collect records, validate units, compute deterministic price trends, compare mandis, analyse historical patterns, and prepare an honest pre-sale advisory report.',
      cta: 'Open Market Intelligence',
      to: '/market',
      icon: TrendingUp,
    },
    {
      id: 'weather',
      title: 'Weather Intelligence for Field Decisions',
      desc: 'View current temperature, humidity, rain probability, and 5-day outlooks translated into practical irrigation, spraying, and harvest cautions.',
      cta: 'Check Weather Insights',
      to: '/weather',
      icon: CloudSun,
    },
    {
      id: 'planner',
      title: 'Farming Planner & Calendar',
      desc: 'Organize critical crop stages like CRI irrigation, top-dressing, and leaf inspections with clear reminders.',
      cta: 'Open Farming Planner',
      to: '/calendar',
      icon: CalendarDays,
    },
    {
      id: 'schemes',
      title: 'Government Scheme Assistant',
      desc: 'Discover PM-KISAN, PMFBY, Soil Health Card, KCC, PM-KUSUM, and e-NAM with required document checklists and official portal links.',
      cta: 'Explore Schemes',
      to: '/schemes',
      icon: Landmark,
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF9F3] text-[#18251E]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF9F3]/95 backdrop-blur border-b border-[#123D2B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
          <Link to="/">
            <Logo />
          </Link>
          <div className="hidden md:flex items-center gap-6 text-sm font-medium text-[#18251E]/80">
            <a href="#benefits" className="hover:text-[#237A4B]">Benefits</a>
            <a href="#how-it-works" className="hover:text-[#237A4B]">How It Works</a>
            <Link to="/market" className="hover:text-[#237A4B]">Market Agent</Link>
            <Link to="/saarthi" className="hover:text-[#237A4B]">AI Saarthi</Link>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setLanguage()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#123D2B]/15 bg-white text-xs font-semibold text-[#123D2B] hover:bg-[#EAF5EC]"
            >
              <Languages className="w-3.5 h-3.5" />
              {language === 'en' ? 'हिंदी' : 'EN'}
            </button>
            <Link
              to="/login"
              className="px-4 py-2 rounded-xl text-sm font-semibold text-[#123D2B] hover:bg-[#EAF5EC]"
            >
              Login
            </Link>
            <Link
              to="/dashboard"
              className="ks-btn-primary px-4 py-2 text-sm inline-flex items-center gap-1.5"
            >
              Explore My Farm <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* 1. Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-10 pb-16 lg:py-20">
        <div className="grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EAF5EC] border border-[#65B96E]/40 text-[#123D2B] text-xs font-bold">
              <Sprout className="w-4 h-4 text-[#237A4B]" />
              English & हिंदी • Built for Indian Farmers
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-extrabold tracking-tight text-[#123D2B] leading-[1.1]">
              Your Farm. Your Future. Powered by AI.
            </h1>
            <p className="text-base sm:text-lg text-[#738078] leading-relaxed max-w-xl">
              Make smarter farming decisions with AI-powered guidance, crop insights, market analysis and weather intelligence.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-1">
              <Link
                to="/dashboard"
                className="ks-btn-primary px-6 py-3.5 text-base inline-flex items-center gap-2 shadow-sm"
              >
                Explore My Farm <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/saarthi"
                className="px-6 py-3.5 rounded-xl bg-white border border-[#123D2B]/20 text-[#123D2B] font-semibold text-base hover:bg-[#EAF5EC] inline-flex items-center gap-2 transition"
              >
                <MessageSquareText className="w-4 h-4 text-[#237A4B]" />
                Talk to AI Saarthi
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#123D2B]/10 max-w-lg">
              <div>
                <div className="text-lg font-extrabold text-[#123D2B]">6 Agents</div>
                <div className="text-xs text-[#738078]">Market Intelligence</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-[#123D2B]">EN / हिंदी</div>
                <div className="text-xs text-[#738078]">Bilingual Guidance</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-[#123D2B]">Transparent</div>
                <div className="text-xs text-[#738078]">Clear Data Sources</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-3xl overflow-hidden shadow-xl border border-[#123D2B]/10 bg-[#EAF5EC]">
              <img
                src="/hero-farmer.jpg"
                alt="Indian farmer using a smartphone in a green agricultural field"
                className="w-full h-[360px] sm:h-[440px] object-cover"
              />
              <div className="absolute bottom-4 left-4 right-4 bg-white/95 backdrop-blur rounded-2xl p-4 border border-[#123D2B]/10 flex items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-bold text-[#237A4B] uppercase tracking-wide">
                    Live Multi-Agent Advisory
                  </div>
                  <div className="text-sm font-bold text-[#123D2B]">
                    Crop Health • Mandi Trends • Weather • Schemes
                  </div>
                </div>
                <Link
                  to="/market"
                  className="shrink-0 px-3.5 py-2 rounded-xl bg-[#123D2B] text-white text-xs font-semibold hover:bg-[#237A4B]"
                >
                  Try Market Agent
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Product Benefits */}
      <section id="benefits" className="bg-white py-16 border-y border-[#123D2B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl mb-10">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123D2B]">
              Designed for Clarity, Trust, and Real Field Utility
            </h2>
            <p className="text-[#738078] mt-2">
              Every module separates verified calculations from AI explanations and clearly labels demo data when external feeds are offline.
            </p>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Simple & Accessible',
                desc: 'Clean layout in English and Hindi built for farmers, students, and extension workers.',
              },
              {
                title: 'Deterministic Math',
                desc: 'Market price trends and percentage changes are computed in code — never guessed by AI.',
              },
              {
                title: 'Honest Uncertainty',
                desc: 'Clear cautions on visual crop screening, net mandi profits, and missing soil data.',
              },
              {
                title: 'All-in-One Farm Hub',
                desc: 'From sowing advice and weather to mandi comparisons and government schemes.',
              },
            ].map((b) => (
              <div key={b.title} className="p-5 rounded-2xl bg-[#FAF9F3] border border-[#123D2B]/10 space-y-2">
                <CheckCircle2 className="w-5 h-5 text-[#237A4B]" />
                <h3 className="font-bold text-[#123D2B]">{b.title}</h3>
                <p className="text-sm text-[#738078] leading-relaxed">{b.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. How It Works */}
      <section id="how-it-works" className="py-16 max-w-7xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123D2B]">How Krishi Saarthi Works</h2>
          <p className="text-[#738078] mt-2">Three simple steps from your farm profile to actionable insights.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '01',
              title: 'Set Your Farm Profile',
              desc: 'Enter your state, district, soil type, irrigation source, and primary crop (or start instantly in Demo Mode).',
            },
            {
              step: '02',
              title: 'Run Specialist AI Agents',
              desc: 'Ask AI Saarthi, upload a leaf photo to Crop Doctor, or launch the 6-step Market Price Analysis workflow.',
            },
            {
              step: '03',
              title: 'Act With Full Context',
              desc: 'Review transparent numbers, limitations, and KVK expert guidance before making field or selling decisions.',
            },
          ].map((s) => (
            <div key={s.step} className="ks-card p-6 space-y-3">
              <span className="inline-block px-3 py-1 rounded-lg bg-[#EAF5EC] text-[#237A4B] font-extrabold text-sm">
                Step {s.step}
              </span>
              <h3 className="text-lg font-bold text-[#123D2B]">{s.title}</h3>
              <p className="text-sm text-[#738078] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4–10. Core Platform Capabilities */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
        <div className="mb-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#123D2B]">
            Complete Agricultural Intelligence Suite
          </h2>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {featureBlocks.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.id} className="ks-card p-6 flex flex-col justify-between gap-5">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-xl bg-[#EAF5EC] text-[#237A4B] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-xl font-bold text-[#123D2B]">{f.title}</h3>
                  <p className="text-sm text-[#738078] leading-relaxed">{f.desc}</p>
                </div>
                <div>
                  <Link
                    to={f.to}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#237A4B] hover:text-[#123D2B]"
                  >
                    {f.cta} <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 11. Final CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="rounded-3xl bg-[#123D2B] text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Ready to Explore Your Farm With Krishi Saarthi AI?
            </h2>
            <p className="text-[#EAF5EC]/80 text-sm sm:text-base">
              Launch the farmer dashboard immediately in Demo Mode or register your own farm profile.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/register"
              className="px-6 py-3.5 rounded-xl bg-[#F4C95D] text-[#123D2B] font-bold text-sm hover:bg-[#f6d378]"
            >
              Register Your Farm
            </Link>
            <Link
              to="/market"
              className="px-6 py-3.5 rounded-xl bg-[#237A4B] text-white font-bold text-sm hover:bg-[#65B96E] hover:text-[#123D2B] transition"
            >
              Run Market Analysis
            </Link>
          </div>
        </div>
      </section>

      {/* 12. Footer */}
      <footer className="bg-white border-t border-[#123D2B]/10 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <Logo />
          <div className="flex flex-wrap gap-5 text-sm text-[#738078]">
            <Link to="/dashboard" className="hover:text-[#123D2B]">Dashboard</Link>
            <Link to="/saarthi" className="hover:text-[#123D2B]">AI Saarthi</Link>
            <Link to="/crop-doctor" className="hover:text-[#123D2B]">Crop Doctor</Link>
            <Link to="/market" className="hover:text-[#123D2B]">Market Agent</Link>
            <Link to="/schemes" className="hover:text-[#123D2B]">Schemes</Link>
            <Link to="/admin" className="hover:text-[#123D2B] inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Admin
            </Link>
          </div>
          <p className="text-xs text-[#738078]">
            Krishi Saarthi AI • Built for Indian Agriculture. Always verify critical decisions with local KVK experts.
          </p>
        </div>
      </footer>
    </div>
  );
}
