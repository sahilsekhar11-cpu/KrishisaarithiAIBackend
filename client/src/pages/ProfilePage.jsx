import { useState } from 'react';
import toast from 'react-hot-toast';
import { UserCheck, Save } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { useApp } from '../context/AppContext';

export function ProfilePage() {
  const { activeFarmer, updateProfileLocal } = useApp();
  const [form, setForm] = useState({ ...activeFarmer });

  const update = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = (e) => {
    e.preventDefault();
    updateProfileLocal(form);
    toast.success('Farmer profile updated!');
  };

  return (
    <AppShell
      title="Farmer Profile"
      subtitle="Manage your farm location, soil, irrigation, and preferred language"
    >
      <form onSubmit={handleSave} className="ks-card p-6 max-w-3xl space-y-5">
        <div className="flex items-center gap-2.5 border-b border-[#123D2B]/10 pb-3">
          <UserCheck className="w-5 h-5 text-[#237A4B]" />
          <h2 className="font-bold text-[#123D2B]">Farm & Personal Details</h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <label className="block text-xs font-semibold mb-1">Full Name</label>
            <input
              value={form.fullName || ''}
              onChange={(e) => update('fullName', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">State</label>
            <input
              value={form.state || ''}
              onChange={(e) => update('state', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">District</label>
            <input
              value={form.district || ''}
              onChange={(e) => update('district', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Village</label>
            <input
              value={form.village || ''}
              onChange={(e) => update('village', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Main Crop</label>
            <input
              value={form.mainCrop || ''}
              onChange={(e) => update('mainCrop', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Soil Type</label>
            <input
              value={form.soilType || ''}
              onChange={(e) => update('soilType', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Land Area</label>
            <input
              value={form.landArea || ''}
              onChange={(e) => update('landArea', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Irrigation Availability</label>
            <input
              value={form.irrigationAvailability || ''}
              onChange={(e) => update('irrigationAvailability', e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3]"
            />
          </div>
        </div>

        <button type="submit" className="ks-btn-primary px-6 py-2.5 text-sm inline-flex items-center gap-2">
          <Save className="w-4 h-4" /> Save Profile
        </button>
      </form>
    </AppShell>
  );
}
