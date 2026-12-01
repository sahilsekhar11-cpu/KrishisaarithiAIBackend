import { useState } from 'react';
import { Send, Plus, RotateCcw, Sparkles, AlertCircle, User, Bot } from 'lucide-react';
import { AppShell } from '../components/AppShell';
import { DemoBadge } from '../components/DemoBadge';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';

const SUGGESTED_QUESTIONS = {
  en: [
    'Which crop is suitable for my soil?',
    'How can I improve paddy cultivation?',
    'What should I consider before sowing?',
    'How can I reduce irrigation waste?',
    'What are common crop health problems?',
  ],
  hi: [
    'मेरी मिट्टी के लिए कौन सी फसल उपयुक्त है?',
    'धान की खेती कैसे बेहतर कर सकते हैं?',
    'बुवाई से पहले किन बातों का ध्यान रखें?',
    'सिंचाई में पानी की बर्बादी कैसे कम करें?',
    'फसलों में सामान्य रोग और कीट समस्याएं क्या हैं?',
  ],
};

export function AiSaarthiPage() {
  const { activeFarmer, language } = useApp();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [interactionId, setInteractionId] = useState(null);
  const [lastQuery, setLastQuery] = useState('');

  const sendMessage = async (textToSend) => {
    const clean = String(textToSend || input).trim();
    if (!clean || loading) return;

    setError(null);
    setLastQuery(clean);
    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.chatSaarthi({
        message: clean,
        language,
        previousInteractionId: interactionId,
        farmerContext: {
          name: activeFarmer.fullName,
          state: activeFarmer.state,
          district: activeFarmer.district,
          mainCrop: activeFarmer.mainCrop,
          soilType: activeFarmer.soilType,
          irrigationAvailability: activeFarmer.irrigationAvailability,
        },
      });
      if (res.interactionId) setInteractionId(res.interactionId);

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          structured: res.response,
          isDemo: res.isDemo,
          source: res.source,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setInteractionId(null);
    setError(null);
  };

  return (
    <AppShell
      title={language === 'hi' ? 'AI सारथी — कृषि सहायक' : 'AI Saarthi — Agricultural Assistant'}
      subtitle={
        language === 'hi'
          ? 'सरल हिंदी या अंग्रेजी में खेती से जुड़े प्रश्न पूछें'
          : 'Ask practical farming questions in English or Hindi'
      }
    >
      <div className="ks-card flex flex-col h-[calc(100vh-11rem)] min-h-[520px] overflow-hidden">
        {/* Top bar */}
        <div className="px-5 py-3.5 border-b border-[#123D2B]/10 flex items-center justify-between gap-3 bg-[#FAF9F3]">
          <div className="flex items-center gap-2 text-xs text-[#738078]">
            <Sparkles className="w-4 h-4 text-[#237A4B]" />
            <span>
              Context: {activeFarmer.district}, {activeFarmer.state} • {activeFarmer.mainCrop} ({activeFarmer.soilType})
            </span>
          </div>
          <button
            onClick={handleNewChat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#123D2B]/15 text-xs font-semibold text-[#123D2B] hover:bg-[#EAF5EC]"
          >
            <Plus className="w-3.5 h-3.5" /> New Chat
          </button>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.length === 0 && (
            <div className="max-w-2xl mx-auto text-center py-8 space-y-5">
              <div className="w-12 h-12 rounded-2xl bg-[#EAF5EC] text-[#237A4B] flex items-center justify-center mx-auto">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-[#123D2B]">
                  {language === 'hi' ? 'नमस्ते! मैं कृषि सारथी हूँ।' : 'Namaste! I am Krishi Saarthi.'}
                </h2>
                <p className="text-sm text-[#738078] mt-1">
                  {language === 'hi'
                    ? 'नीचे दिए गए प्रश्नों में से चुनें या अपना सवाल लिखें।'
                    : 'Choose a suggested question below or type your own farm query.'}
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTED_QUESTIONS[language].map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="px-3.5 py-2 rounded-xl bg-[#EAF5EC] text-[#123D2B] text-xs font-semibold hover:bg-[#65B96E]/30 transition text-left"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-full bg-[#123D2B] text-white flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 text-sm space-y-3 ${
                  m.role === 'user'
                    ? 'bg-[#237A4B] text-white'
                    : 'bg-[#FAF9F3] border border-[#123D2B]/10 text-[#18251E]'
                }`}
              >
                {m.role === 'user' ? (
                  <p>{m.text}</p>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#237A4B]">
                        AI Saarthi Guidance
                      </span>
                      {m.isDemo && <DemoBadge label="DEMO" />}
                    </div>
                    <div>
                      <div className="font-bold text-[#123D2B]">1. Direct Answer</div>
                      <p className="mt-0.5">{m.structured.directAnswer}</p>
                    </div>
                    <div>
                      <div className="font-bold text-[#123D2B]">2. Explanation</div>
                      <p className="mt-0.5 text-[#18251E]/90">{m.structured.explanation}</p>
                    </div>
                    <div>
                      <div className="font-bold text-[#123D2B]">3. Practical Steps</div>
                      <ul className="list-disc pl-5 mt-1 space-y-1">
                        {m.structured.practicalSteps?.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="p-3 rounded-xl bg-[#F4C95D]/20 border border-[#F4C95D]/50 text-xs">
                      <strong>4. Important Precautions:</strong> {m.structured.precautions}
                    </div>
                    <div className="text-xs text-[#738078]">
                      <strong>5. When to Contact an Expert:</strong> {m.structured.whenToContactExpert}
                    </div>
                  </>
                )}
                <div
                  className={`text-[10px] ${m.role === 'user' ? 'text-white/75 text-right' : 'text-[#738078]'}`}
                >
                  {m.timestamp}
                </div>
              </div>

              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-[#EAF5EC] text-[#123D2B] flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#738078] pl-11">
              <span className="w-2 h-2 rounded-full bg-[#237A4B] animate-bounce" />
              <span className="w-2 h-2 rounded-full bg-[#237A4B] animate-bounce [animation-delay:150ms]" />
              <span className="w-2 h-2 rounded-full bg-[#237A4B] animate-bounce [animation-delay:300ms]" />
              <span>AI Saarthi is thinking...</span>
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center justify-between gap-3">
              <span className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" /> {error}
              </span>
              <button
                onClick={() => sendMessage(lastQuery)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-red-200 font-semibold"
              >
                <RotateCcw className="w-3 h-3" /> Retry
              </button>
            </div>
          )}
        </div>

        {/* Input Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-[#123D2B]/10 bg-white flex gap-2.5"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              language === 'hi' ? 'अपना कृषि प्रश्न यहाँ लिखें...' : 'Ask about soil, irrigation, sowing, or crop care...'
            }
            className="flex-1 px-4 py-3 rounded-xl border border-[#123D2B]/15 bg-[#FAF9F3] text-sm focus:outline-none focus:border-[#237A4B]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="ks-btn-primary px-5 py-3 inline-flex items-center gap-2 text-sm"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">{language === 'hi' ? 'भेजें' : 'Send'}</span>
          </button>
        </form>
      </div>
    </AppShell>
  );
}
