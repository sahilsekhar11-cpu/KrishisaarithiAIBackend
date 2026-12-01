const API_BASE = '/api';

async function request(path, options = {}) {
  const token = localStorage.getItem('ks_token');
  const headers = {
    ...(options.headers || {}),
  };

  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({ ok: false, error: 'Invalid JSON response from server.' }));
  if (!res.ok || data.ok === false) {
    const err = new Error(data.error || `Request failed with status ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  demoLogin: (role = 'farmer') =>
    request('/auth/demo-login', { method: 'POST', body: JSON.stringify({ role }) }),
  login: (payload) =>
    request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),

  // AI Saarthi
  chatSaarthi: (payload) =>
    request('/agents/saarthi/chat', { method: 'POST', body: JSON.stringify(payload) }),

  // Crop Doctor
  analyseCropImage: (formData) =>
    request('/agents/crop-doctor/analyse', { method: 'POST', body: formData }),

  // Crop Recommendation
  recommendCrops: (payload) =>
    request('/agents/crop-recommendation/suggest', { method: 'POST', body: JSON.stringify(payload) }),
  getSavedRecommendations: () => request('/agents/crop-recommendation/saved'),
  saveRecommendation: (payload) =>
    request('/agents/crop-recommendation/saved', { method: 'POST', body: JSON.stringify(payload) }),

  // Market Price Analysis Multi-Agent
  getCommodities: () => request('/market/commodities'),
  getMarkets: (commodity) =>
    request(`/market/markets${commodity ? `?commodity=${encodeURIComponent(commodity)}` : ''}`),
  analyseMarket: (payload) =>
    request('/market/analyse', { method: 'POST', body: JSON.stringify(payload) }),
  compareMarkets: (payload) =>
    request('/market/compare', { method: 'POST', body: JSON.stringify(payload) }),
  getSavedMarketReports: () => request('/market/reports'),
  saveMarketReport: (payload) =>
    request('/market/reports', { method: 'POST', body: JSON.stringify(payload) }),

  // Weather
  getWeatherInsights: ({ district, state, crop, language }) => {
    const params = new URLSearchParams({
      ...(district ? { district } : {}),
      ...(state ? { state } : {}),
      ...(crop ? { crop } : {}),
      ...(language ? { language } : {}),
    });
    return request(`/agents/weather/insights?${params.toString()}`);
  },

  // Planner Tasks & Brevo Reminders
  getTasks: () => request('/tasks'),
  createTask: (payload) => request('/tasks', { method: 'POST', body: JSON.stringify(payload) }),
  toggleTask: (id, completed) =>
    request(`/tasks/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ completed }),
    }),
  deleteTask: (id) => request(`/tasks/${encodeURIComponent(id)}`, { method: 'DELETE' }),
  notifyTask: (id, payload) =>
    request(`/tasks/${encodeURIComponent(id)}/notify`, {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  notifyDueTasks: (payload) =>
    request('/tasks/notify-due', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  saveAutomationContact: (payload) =>
    request('/tasks/automation-settings', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Schemes
  getSchemes: (q = '', category = 'All') => {
    const params = new URLSearchParams();
    if (q) params.set('q', q);
    if (category) params.set('category', category);
    return request(`/agents/schemes?${params.toString()}`);
  },
  askSchemeAssistant: (payload) =>
    request('/agents/schemes/ask', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin
  getAdminOverview: () => request('/admin/overview'),
};
