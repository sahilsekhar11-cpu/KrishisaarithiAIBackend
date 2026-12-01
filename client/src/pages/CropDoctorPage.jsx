import { useState } from 'react';
import toast from 'react-hot-toast';
import { Upload, X, ScanLine, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const CROPS = ['Wheat', 'Paddy', 'Soybean', 'Cotton', 'Tomato', 'Onion', 'Chickpea', 'Potato', 'Maize'];

export function CropDoctorPage() {
  const { language } = useApp();
  const [file, setFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [crop, setCrop] = useState('Wheat');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  const handleFile = (selected) => {
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      toast.error('Please upload a JPG, PNG, or WEBP image.');
      return;
    }
    if (selected.size > 5 * 1024 * 1024) {
      toast.error('Image must be under 5 MB.');
      return;
    }
    setFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
    setAnalysis(null);
  };

  const removeImage = () => {
    setFile(null);
    setPreviewUrl('');
    setAnalysis(null);
  };

  const handleAnalyse = async (e) => {
    e.preventDefault();
    if (!file) {
      toast.error('Please upload a crop image first.');
      return;
    }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('crop', crop);
      fd.append('description', description);
      fd.append('language', language);
      const res = await api.analyseCropImage(fd);
      setAnalysis(res);
      toast.success(res.isDemo ? 'Demo screening generated' : 'Crop image analysed');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppShell
      title={language === 'hi' ? 'फसल डॉक्टर — छवि आधारित जाँच' : 'Crop Doctor — Image-Based Health Screening'}
      subtitle="Upload a clear leaf or plant photo for cautious visual observations and next steps"
    >
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Upload Form */}
        <form onSubmit={handleAnalyse} className="lg:col-span-5 ks-card p-6 space-y-5">
          <div>
            <label className="block text-xs font-bold text-[#123D2B] mb-2">Upload Crop / Leaf Photo *</label>
            {!previewUrl ? (
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFile(e.dataTransfer.files?.[0]);
                }}
                className="flex flex-col items-center justify-center h-52 rounded-2xl border-2 border-dashed border-[#237A4B]/35 bg-[#EAF5EC]/50 cursor-pointer hover:bg-[#EAF5EC] transition p-4 text-center"
              >
                <Upload className="w-8 h-8 text-[#237A4B] mb-2" />
                <span className="text-sm font-bold text-[#123D2B]">Click to upload or drag & drop</span>
                <span className="text-xs text-[#738078] mt-1">JPG, PNG, or WEBP up to 5 MB</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleFile(e.target.files?.[0])}
                />
              </label>
            ) : (
              <div className="relative rounded-2xl overflow-hidden border border-[#123D2B]/15">
                <img src={previewUrl} alt="Crop preview" className="w-full h-52 object-cover" />
                <button
                  type="button"
                  onClick={removeImage}
                  className="absolute top-2.5 right-2.5 p-1.5 rounded-full bg-white/90 text-[#123D2B] shadow hover:bg-red-50"
                  aria-label="Remove image"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#123D2B] mb-1.5">Select Crop *</label>
            <select
              value={crop}
              onChange={(e) => setCrop(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
            >
              {CROPS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#123D2B] mb-1.5">Describe Observed Issue (Optional)</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g., Yellow stripes on lower leaves noticed after morning fog..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm"
            />
          </div>

          <button type="submit" disabled={loading} className="w-full ks-btn-primary py-3 text-sm inline-flex items-center justify-center gap-2">
            <ScanLine className="w-4 h-4" />
            {loading ? 'Analysing Image...' : 'Analyse Crop Health'}
          </button>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-7 ks-card p-6">
          {!analysis ? (
            <div className="h-full min-h-[320px] flex flex-col items-center justify-center text-center text-[#738078] space-y-2">
              <ScanLine className="w-10 h-10 text-[#237A4B]/50" />
              <div className="font-bold text-[#123D2B]">Visual Screening Results Appear Here</div>
              <p className="text-xs max-w-md">
                Upload a clear photo of the affected leaf or plant. Uncertain visual findings are never presented as a confirmed diagnosis.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="flex items-center justify-between flex-wrap gap-2 border-b border-[#123D2B]/10 pb-3">
                <div>
                  <div className="text-xs font-bold uppercase text-[#237A4B]">Screening Report • {analysis.crop}</div>
                  <h2 className="text-lg font-extrabold text-[#123D2B]">{analysis.result.possibleIssue}</h2>
                </div>
                {analysis.isDemo && <DemoBadge label="DEMO RESULT" />}
              </div>

              <div className="p-3 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 text-xs">
                <strong>Confidence / Certainty:</strong> {analysis.result.confidence}
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#123D2B] mb-1.5">Visible Observations</h3>
                <ul className="list-disc pl-5 text-sm space-y-1 text-[#18251E]">
                  {analysis.result.visibleObservations.map((v, i) => (
                    <li key={i}>{v}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-sm font-bold text-[#123D2B] mb-1.5">Possible Contributing Factors</h3>
                <ul className="list-disc pl-5 text-sm space-y-1 text-[#738078]">
                  {analysis.result.possibleContributingFactors.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#EAF5EC]/70 border border-[#65B96E]/30 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase text-[#123D2B] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#237A4B]" /> Recommended Next Steps
                  </h4>
                  <ul className="list-disc pl-4 text-xs space-y-1">
                    {analysis.result.recommendedNextSteps.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[#FAF9F3] border border-[#123D2B]/10 space-y-1.5">
                  <h4 className="text-xs font-bold uppercase text-[#123D2B]">Prevention</h4>
                  <ul className="list-disc pl-4 text-xs space-y-1 text-[#738078]">
                    {analysis.result.prevention.map((p, i) => (
                      <li key={i}>{p}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#F4C95D]/20 border border-[#F4C95D]/50 text-xs flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#123D2B] shrink-0 mt-0.5" />
                <div>
                  <strong>Expert Consultation Guidance:</strong> {analysis.result.expertConsultationGuidance}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
