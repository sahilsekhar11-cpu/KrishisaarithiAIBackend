# Krishi Saarthi AI

**Your Farm. Your Future. Powered by AI.**

- **Live Backend (Render):** https://krishisaarithiaibackend.onrender.com
- **Health Check:** https://krishisaarithiaibackend.onrender.com/api/health

Krishi Saarthi AI is a full-stack Indian AgriTech platform featuring bilingual (English & Hindi) AI guidance, multimodal Crop Doctor screening, explainable Crop Recommendations, Weather Insights, a Farming Planner, Government Scheme Discovery, and a 6-agent **Market Price Analysis System**.

## Architecture

- **Frontend (`client/`)**: React, Vite, Tailwind CSS v4, React Router DOM, Recharts, Lucide React, React Hot Toast.
- **Backend (`server/`)**: Node.js, Express.js, `@google/genai` (Interactions API), Zod validation, Multer, Helmet, CORS, Rate Limiting, optional Supabase Auth & DB.
- **Multi-Agent Market System (`server/src/agents/market/`)**:
  1. `marketDataCollector.js` — fetches & validates/normalizes commodity records (`INR/Quintal`, ISO dates).
  2. `priceAnalysisAgent.js` — deterministic JS calculations for modal/min/max/avg, daily/weekly/monthly % change, and volatility.
  3. `marketComparisonAgent.js` — cross-mandi spread & incomplete-record flagging with net-return cautions.
  4. `demandSupplyAgent.js` — separates `observedData`, `inferredPattern`, and `unknownInformation`.
  5. `marketAdvisorAgent.js` — bilingual (EN/HI) Gemini or deterministic advisory report with cautious, evidence-based language.
  6. `marketOrchestrator.js` — sequential orchestration with real execution trace & timings.

## Running Locally

1. Install dependencies:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
2. Configure `server/.env` (optional — runs in **labelled Demo Mode** out of the box without any API keys):
   - `GEMINI_API_KEY` (optional, for live Gemini 3.8 Flash responses)
   - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (optional)
   - `DATA_GOV_IN_API_KEY`, `OPENWEATHER_API_KEY` (optional)
3. Start backend & frontend:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
4. Run backend acceptance tests:
   ```bash
   npm test
   ```
