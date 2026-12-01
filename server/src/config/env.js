import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigins: (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-3.8-flash').trim(),
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || '').trim(),
  supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
  dataGovInApiKey: (process.env.DATA_GOV_IN_API_KEY || '').trim(),
  openWeatherApiKey: (process.env.OPENWEATHER_API_KEY || '').trim(),
  brevoApiKey: (process.env.BREVO_API_KEY || '').trim(),
  brevoSenderEmail: (process.env.BREVO_SENDER_EMAIL || '').trim(),
  brevoSenderName: (process.env.BREVO_SENDER_NAME || 'Krishi Saarthi AI').trim(),
  brevoSmsSender: (process.env.BREVO_SMS_SENDER || 'KrishiS').trim(),
};

export function getIntegrationStatus() {
  return {
    geminiConfigured: Boolean(env.geminiApiKey),
    supabaseConfigured: Boolean(env.supabaseUrl && env.supabaseAnonKey),
    marketLiveConfigured: Boolean(env.dataGovInApiKey),
    weatherLiveConfigured: true,
    brevoConfigured: Boolean(env.brevoApiKey),
    demoMode: !env.geminiApiKey,
  };
}
