import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { AiSaarthiPage } from './pages/AiSaarthiPage';
import { CropDoctorPage } from './pages/CropDoctorPage';
import { CropRecommendationPage } from './pages/CropRecommendationPage';
import { MarketAnalysisPage } from './pages/MarketAnalysisPage';
import { WeatherPage } from './pages/WeatherPage';
import { FarmingCalendarPage } from './pages/FarmingCalendarPage';
import { SchemesPage } from './pages/SchemesPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminPage } from './pages/AdminPage';

const ROUTE_TITLES = {
  '/': 'Krishi Saarthi AI — Your Farm. Your Future. Powered by AI.',
  '/login': 'Login — Krishi Saarthi AI',
  '/register': 'Farmer Registration — Krishi Saarthi AI',
  '/dashboard': 'Farmer Dashboard — Krishi Saarthi AI',
  '/saarthi': 'AI Saarthi — Krishi Saarthi AI',
  '/crop-doctor': 'Crop Doctor — Krishi Saarthi AI',
  '/crop-recommendation': 'Crop Recommendation — Krishi Saarthi AI',
  '/market': 'Market Price Analysis Agent — Krishi Saarthi AI',
  '/weather': 'Weather Insights — Krishi Saarthi AI',
  '/calendar': 'Farming Calendar — Krishi Saarthi AI',
  '/schemes': 'Government Schemes — Krishi Saarthi AI',
  '/profile': 'Farmer Profile — Krishi Saarthi AI',
  '/admin': 'Admin Dashboard — Krishi Saarthi AI',
};

function TitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = ROUTE_TITLES[pathname] || 'Krishi Saarthi AI';
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <TitleSync />
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/saarthi" element={<AiSaarthiPage />} />
          <Route path="/crop-doctor" element={<CropDoctorPage />} />
          <Route path="/crop-recommendation" element={<CropRecommendationPage />} />
          <Route path="/market" element={<MarketAnalysisPage />} />
          <Route path="/weather" element={<WeatherPage />} />
          <Route path="/calendar" element={<FarmingCalendarPage />} />
          <Route path="/schemes" element={<SchemesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
