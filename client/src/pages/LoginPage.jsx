import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Lock, Mail, Sprout, Shield } from 'lucide-react';
import { Logo } from '../components/Logo';
import { DemoBadge } from '../components/DemoBadge';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

export function LoginPage() {
  const [emailOrPhone, setEmailOrPhone] = useState('farmer@krishisaarthi.in');
  const [password, setPassword] = useState('demo1234');
  const [loading, setLoading] = useState(false);
  const { persistSession, loginDemo } = useApp();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.login({ emailOrPhone, password });
      persistSession(res.user, res.token);
      toast.success(res.isDemo ? 'Signed in (Demo Mode)' : 'Welcome back!');
      navigate(res.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async (role) => {
    setLoading(true);
    try {
      const res = await loginDemo(role);
      toast.success(res.notice);
      navigate(role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F3] flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="text-2xl font-extrabold text-[#123D2B]">Sign in to Your Farm</h1>
          <p className="text-sm text-[#738078]">
            Access AI Saarthi, Market Price Analysis, Crop Doctor, and your Planner.
          </p>
        </div>

        <div className="ks-card p-6 sm:p-7 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#738078]">Account Login</span>
            <DemoBadge label="Demo Auth Ready" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1.5">Email or Phone</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#738078] absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm focus:outline-none focus:border-[#237A4B]"
                  placeholder="farmer@krishisaarthi.in"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1.5">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#738078] absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm focus:outline-none focus:border-[#237A4B]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full ks-btn-primary py-3 text-sm"
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div className="border-t border-[#123D2B]/10 pt-4 space-y-2.5">
            <div className="text-xs text-[#738078] text-center">
              Instant Demo Access (No OTP required or simulated)
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemo('farmer')}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#EAF5EC] text-[#123D2B] text-xs font-bold hover:bg-[#65B96E]/30 transition"
              >
                <Sprout className="w-4 h-4 text-[#237A4B]" /> Demo Farmer
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => handleDemo('admin')}
                className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#F4C95D]/25 text-[#123D2B] text-xs font-bold hover:bg-[#F4C95D]/40 transition"
              >
                <Shield className="w-4 h-4 text-[#123D2B]" /> Demo Admin
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-[#738078]">
            New to Krishi Saarthi?{' '}
            <Link to="/register" className="font-bold text-[#237A4B] hover:underline">
              Create Farmer Account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
