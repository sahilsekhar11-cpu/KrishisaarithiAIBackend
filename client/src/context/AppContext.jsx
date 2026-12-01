import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';

const AppContext = createContext(null);

const DEFAULT_DEMO_USER = {
  id: 'demo-farmer-1',
  fullName: 'Rameshwar Patel',
  email: 'farmer@krishisaarthi.in',
  phone: '+91-9876543210',
  role: 'farmer',
  state: 'Madhya Pradesh',
  district: 'Sehore',
  village: 'Bilkisganj',
  preferredLanguage: 'en',
  mainCrop: 'Wheat',
  soilType: 'Black (Vertisol)',
  landArea: '4.5 Acres',
  irrigationAvailability: 'Canal & Borewell',
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ks_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [language, setLanguage] = useState(() => localStorage.getItem('ks_lang') || 'en');
  const [integrations, setIntegrations] = useState({ demoMode: true });

  useEffect(() => {
    api.health()
      .then((res) => {
        if (res.integrations) setIntegrations(res.integrations);
      })
      .catch(() => {});
  }, []);

  const persistSession = (nextUser, token) => {
    setUser(nextUser);
    if (nextUser) {
      localStorage.setItem('ks_user', JSON.stringify(nextUser));
    } else {
      localStorage.removeItem('ks_user');
    }
    if (token) {
      localStorage.setItem('ks_token', token);
    } else if (!nextUser) {
      localStorage.removeItem('ks_token');
    }
  };

  const toggleLanguage = (nextLang) => {
    const target = nextLang || (language === 'en' ? 'hi' : 'en');
    setLanguage(target);
    localStorage.setItem('ks_lang', target);
  };

  const loginDemo = async (role = 'farmer') => {
    const res = await api.demoLogin(role);
    persistSession(res.user, res.token);
    return res;
  };

  const logout = () => {
    persistSession(null, null);
  };

  const updateProfileLocal = (updates) => {
    const updated = { ...(user || DEFAULT_DEMO_USER), ...updates };
    persistSession(updated, localStorage.getItem('ks_token'));
  };

  return (
    <AppContext.Provider
      value={{
        user,
        activeFarmer: user || DEFAULT_DEMO_USER,
        isAuthenticated: Boolean(user),
        language,
        setLanguage: toggleLanguage,
        integrations,
        persistSession,
        loginDemo,
        logout,
        updateProfileLocal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
