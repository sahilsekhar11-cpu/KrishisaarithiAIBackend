import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Logo } from '../components/Logo';
import { api } from '../services/api';
import { useApp } from '../context/AppContext';

export function RegisterPage() {
  const navigate = useNavigate();
  const { persistSession } = useApp();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: '',
    emailOrPhone: '',
    password: '',
    state: 'Madhya Pradesh',
    district: 'Sehore',
    preferredLanguage: 'en',
    mainCrop: 'Wheat',
    soilType: 'Black (Vertisol)',
    landArea: '3 Acres',
    irrigationAvailability: 'Canal & Borewell',
  });

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.register(form);
      persistSession(res.user, res.token);
      toast.success(res.isDemo ? 'Registered in Demo Mode!' : 'Registration successful!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F3] py-10 px-4 flex flex-col items-center">
      <div className="w-full max-w-2xl space-y-6">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-block">
            <Logo />
          </Link>
          <h1 className="text-2xl font-extrabold text-[#123D2B]">Farmer Registration</h1>
          <p className="text-sm text-[#738078]">
            Personalize AI Saarthi, crop recommendations, and weather alerts for your land.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="ks-card p-6 sm:p-8 space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">Full Name *</label>
              <input
                required
                value={form.fullName}
                onChange={(e) => update('fullName', e.target.value)}
                placeholder="e.g., Suresh Verma"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">Email or Phone *</label>
              <input
                required
                value={form.emailOrPhone}
                onChange={(e) => update('emailOrPhone', e.target.value)}
                placeholder="email@example.com or +91-98..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={form.password}
                onChange={(e) => update('password', e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">Preferred Language</label>
              <select
                value={form.preferredLanguage}
                onChange={(e) => update('preferredLanguage', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              >
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">State *</label>
              <input
                required
                value={form.state}
                onChange={(e) => update('state', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">District *</label>
              <input
                required
                value={form.district}
                onChange={(e) => update('district', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">Main Crop *</label>
              <input
                required
                value={form.mainCrop}
                onChange={(e) => update('mainCrop', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">Soil Type *</label>
              <select
                value={form.soilType}
                onChange={(e) => update('soilType', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              >
                <option>Black (Vertisol)</option>
                <option>Alluvial</option>
                <option>Red & Yellow</option>
                <option>Loamy</option>
                <option>Sandy Loam</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">Land Area *</label>
              <input
                required
                value={form.landArea}
                onChange={(e) => update('landArea', e.target.value)}
                placeholder="e.g., 4 Acres"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#123D2B] mb-1">Irrigation Availability *</label>
              <select
                value={form.irrigationAvailability}
                onChange={(e) => update('irrigationAvailability', e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
              >
                <option>Canal & Borewell</option>
                <option>Drip / Sprinkler</option>
                <option>Tube Well</option>
                <option>Rainfed Only</option>
              </select>
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full ks-btn-primary py-3 text-sm">
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>

          <p className="text-center text-xs text-[#738078]">
            Already registered?{' '}
            <Link to="/login" className="font-bold text-[#237A4B] hover:underline">
              Sign in here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
