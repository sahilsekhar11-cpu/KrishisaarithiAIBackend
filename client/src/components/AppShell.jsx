import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquareText,
  ScanLine,
  Sprout,
  TrendingUp,
  CloudSun,
  CalendarDays,
  Landmark,
  UserCheck,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  Languages,
} from 'lucide-react';
import { Logo } from './Logo';
import { DemoBadge } from './DemoBadge';
import { useApp } from '../context/AppContext';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', labelHi: 'डैशबोर्ड', icon: LayoutDashboard },
  { to: '/saarthi', label: 'AI Saarthi', labelHi: 'AI सारथी', icon: MessageSquareText },
  { to: '/crop-doctor', label: 'Crop Doctor', labelHi: 'फसल डॉक्टर', icon: ScanLine },
  { to: '/crop-recommendation', label: 'Crop Advisor', labelHi: 'फसल सलाह', icon: Sprout },
  { to: '/market', label: 'Market Prices', labelHi: 'मंडी विश्लेषण', icon: TrendingUp },
  { to: '/weather', label: 'Weather Insights', labelHi: 'मौसम जानकारी', icon: CloudSun },
  { to: '/calendar', label: 'Farming Planner', labelHi: 'खेती कैलेंडर', icon: CalendarDays },
  { to: '/schemes', label: 'Govt Schemes', labelHi: 'सरकारी योजनाएं', icon: Landmark },
  { to: '/profile', label: 'Farmer Profile', labelHi: 'किसान प्रोफाइल', icon: UserCheck },
  { to: '/admin', label: 'Admin', labelHi: 'एडमिन', icon: ShieldCheck },
];

export function AppShell({ title, subtitle, children }) {
  const { activeFarmer, isAuthenticated, language, setLanguage, integrations, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen flex bg-[#FAF9F3] text-[#18251E]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 bg-[#123D2B] text-white shrink-0 no-print">
        <div className="p-5 border-b border-white/10">
          <Link to="/">
            <Logo light />
          </Link>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#237A4B] text-white shadow-sm'
                      : 'text-[#EAF5EC]/80 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{language === 'hi' ? item.labelHi : item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 space-y-3">
          <div className="bg-white/10 rounded-xl p-3 text-xs">
            <div className="font-semibold truncate">{activeFarmer.fullName}</div>
            <div className="text-[#EAF5EC]/75 truncate">
              {activeFarmer.district}, {activeFarmer.state}
            </div>
          </div>
          {isAuthenticated ? (
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              {language === 'hi' ? 'लॉग आउट' : 'Sign Out'}
            </button>
          ) : (
            <Link
              to="/login"
              className="w-full block text-center py-2 rounded-xl bg-[#F4C95D] text-[#123D2B] font-semibold text-xs hover:bg-[#f6d378]"
            >
              {language === 'hi' ? 'लॉगिन / डेमो' : 'Login / Demo'}
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <div className="relative w-68 max-w-xs bg-[#123D2B] text-white flex flex-col h-full z-10">
            <div className="p-4 flex items-center justify-between border-b border-white/10">
              <Logo light />
              <button onClick={() => setMobileOpen(false)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        isActive ? 'bg-[#237A4B] text-white' : 'text-[#EAF5EC]/80 hover:bg-white/10'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" />
                    <span>{language === 'hi' ? item.labelHi : item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-[#123D2B]/10 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-[#123D2B]/15 text-[#123D2B]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-[#123D2B] truncate">{title}</h1>
              {subtitle && <p className="text-xs sm:text-sm text-[#738078] truncate">{subtitle}</p>}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {integrations?.geminiConfigured ? (
              <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#EAF5EC] text-[#123D2B] border border-[#65B96E]/50">
                <span className="w-2 h-2 rounded-full bg-[#237A4B]" />
                AI LIVE
              </span>
            ) : (
              <DemoBadge label="DEMO MODE" className="hidden sm:inline-flex" />
            )}
            <button
              onClick={() => setLanguage()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-[#237A4B]/25 bg-[#EAF5EC] text-[#123D2B] text-xs font-semibold hover:bg-[#65B96E]/25 transition"
            >
              <Languages className="w-3.5 h-3.5" />
              {language === 'en' ? 'हिंदी / EN' : 'EN / हिंदी'}
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
