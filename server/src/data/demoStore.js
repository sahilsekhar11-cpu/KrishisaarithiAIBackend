/**
 * Demo Mode Store — Clearly separated from live external integrations.
 * All data returned from this store is explicitly tagged with isDemo: true.
 */

export const DEMO_USERS = [
  {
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
    createdAt: '2026-01-15T08:30:00.000Z',
  },
  {
    id: 'demo-admin-1',
    fullName: 'Dr. Ananya Sharma',
    email: 'admin@krishisaarthi.in',
    phone: '+91-9811122233',
    role: 'admin',
    state: 'Delhi',
    district: 'New Delhi',
    village: 'Pusa Campus',
    preferredLanguage: 'en',
    mainCrop: 'Research & Advisory',
    soilType: 'Alluvial',
    landArea: 'N/A',
    irrigationAvailability: 'N/A',
    createdAt: '2026-01-01T08:00:00.000Z',
  },
];

export const DEMO_FARMING_TASKS = [
  {
    id: 'task-1',
    userId: 'demo-farmer-1',
    title: 'First top-dressing of Urea (Wheat)',
    titleHi: 'गेहूँ में यूरिया की पहली टॉप-ड्रेसिंग',
    crop: 'Wheat',
    dueDate: '2026-12-04',
    category: 'Fertilizer',
    priority: 'high',
    completed: false,
    notes: 'Apply after CRI stage irrigation when soil has adequate moisture.',
  },
  {
    id: 'task-2',
    userId: 'demo-farmer-1',
    title: 'Crown Root Initiation (CRI) Irrigation',
    titleHi: 'ताज जड़ अवस्था (CRI) सिंचाई',
    crop: 'Wheat',
    dueDate: '2026-12-03',
    category: 'Irrigation',
    priority: 'high',
    completed: true,
    notes: '21 days after sowing — critical stage for wheat tillering.',
  },
  {
    id: 'task-3',
    userId: 'demo-farmer-1',
    title: 'Inspect lower leaves for yellow rust',
    titleHi: 'निचली पत्तियों में पीला रतुआ की जाँच',
    crop: 'Wheat',
    dueDate: '2026-12-07',
    category: 'Crop Health',
    priority: 'medium',
    completed: false,
    notes: 'Check morning dew patches; upload photo to Crop Doctor if spots appear.',
  },
  {
    id: 'task-4',
    userId: 'demo-farmer-1',
    title: 'Soil moisture & chickpea pod check',
    titleHi: 'चने की फली व मिट्टी नमी जाँच',
    crop: 'Chickpea',
    dueDate: '2026-12-10',
    category: 'Inspection',
    priority: 'medium',
    completed: false,
    notes: 'Avoid over-irrigation in chickpea to prevent wilt.',
  },
];

export const GOVERNMENT_SCHEMES = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    nameHi: 'पीएम-किसान सम्मान निधि योजना',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Income Support',
    benefitSummary: 'Financial benefit of ₹6,000 per year in three equal installments of ₹2,000.',
    benefitSummaryHi: 'पात्र किसान परिवारों को ₹2,000 की तीन समान किस्तों में प्रति वर्ष ₹6,000 की सहायता।',
    eligibility: 'Landholding farmer families subject to scheme exclusion criteria and e-KYC completion.',
    documents: ['Aadhaar Card', 'Landholding Papers (Khatauni)', 'Bank Account linked with Aadhaar'],
    officialUrl: 'https://pmkisan.gov.in/',
    states: ['All India'],
  },
  {
    id: 'pmfby',
    name: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    nameHi: 'प्रधानमंत्री फसल बीमा योजना',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    category: 'Crop Insurance',
    benefitSummary: 'Crop insurance against natural calamities, pests, and diseases at subsidized farmer premiums (2% Kharif, 1.5% Rabi).',
    benefitSummaryHi: 'प्राकृतिक आपदाओं, कीटों और रोगों से फसल नुकसान पर बीमा सुरक्षा (खरीफ 2%, रबी 1.5% प्रीमियम)।',
    eligibility: 'Loanee and non-loanee farmers growing notified crops in notified areas.',
    documents: ['Aadhaar Card', 'Land Records / Tenancy Agreement', 'Sowing Certificate', 'Bank Passbook'],
    officialUrl: 'https://pmfby.gov.in/',
    states: ['All India'],
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card Scheme',
    nameHi: 'मृदा स्वास्थ्य कार्ड योजना',
    ministry: 'Department of Agriculture & Cooperation',
    category: 'Soil & Advisory',
    benefitSummary: 'Periodic soil testing for 12 parameters and crop-wise nutrient recommendations.',
    benefitSummaryHi: 'मिट्टी के 12 मानकों की जाँच और फसल के अनुसार उर्वरक सलाह।',
    eligibility: 'All farmers across India via local Krishi Vigyan Kendra (KVK) or state agriculture department.',
    documents: ['Farmer ID / Aadhaar', 'Soil sample from farm'],
    officialUrl: 'https://soilhealth.dac.gov.in/',
    states: ['All India'],
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    nameHi: 'किसान क्रेडिट कार्ड (KCC)',
    ministry: 'Ministry of Finance & NABARD',
    category: 'Credit & Loans',
    benefitSummary: 'Timely short-term crop credit with interest subvention for prompt repayment.',
    benefitSummaryHi: 'फसल उत्पादन के लिए समय पर सस्ता कृषि ऋण और समय पर भुगतान पर ब्याज छूट।',
    eligibility: 'Individual farmers, tenant farmers, sharecroppers, and SHGs.',
    documents: ['Identity Proof', 'Address Proof', 'Landholding / Cultivation Proof', 'Passport Photos'],
    officialUrl: 'https://www.myscheme.gov.in/',
    states: ['All India'],
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM (Solar Pump & Grid Solar)',
    nameHi: 'पीएम-कुसुम सोलर पंप योजना',
    ministry: 'Ministry of New and Renewable Energy',
    category: 'Irrigation & Energy',
    benefitSummary: 'Subsidy support for standalone solar agricultural water pumps and solarization of grid-connected pumps.',
    benefitSummaryHi: 'सोलर कृषि पंप लगाने और ग्रिड पंपों के सौरीकरण पर सरकारी सब्सिडी।',
    eligibility: 'Farmers, cooperatives, and panchayats as per state nodal agency guidelines.',
    documents: ['Aadhaar Card', 'Land Records', 'Bank Details', 'Water Source Declaration'],
    officialUrl: 'https://pmkusum.mnre.gov.in/',
    states: ['All India'],
  },
  {
    id: 'enam',
    name: 'e-NAM (National Agriculture Market)',
    nameHi: 'ई-नाम (राष्ट्रीय कृषि बाजार)',
    ministry: 'SFAC / Ministry of Agriculture',
    category: 'Market Linkage',
    benefitSummary: 'Pan-India electronic trading portal linking APMC mandis for transparent price discovery.',
    benefitSummaryHi: 'पारदर्शी मूल्य खोज और ऑनलाइन मंडी व्यापार के लिए राष्ट्रीय ई-मंडी पोर्टल।',
    eligibility: 'Farmers registered at e-NAM integrated mandis.',
    documents: ['Aadhaar Card', 'Bank Account Details', 'Mandi Registration'],
    officialUrl: 'https://www.enam.gov.in/',
    states: ['All India'],
  },
];

export const activityLogs = [];

export function logAgentExecution({ agentName, status, durationMs, summary, isDemo = false }) {
  activityLogs.unshift({
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    agentName,
    status,
    durationMs,
    summary,
    isDemo,
    timestamp: new Date().toISOString(),
  });
  if (activityLogs.length > 100) {
    activityLogs.length = 100;
  }
}

export const savedReportsStore = [];
export const savedRecommendationsStore = [];
